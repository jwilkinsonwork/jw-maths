// Runs one school's import against the database.
//   app:     a login in platform_app. Writes the school's rows, with the school set for the transaction (the step 1 rules apply).
//   company: a login in platform_company. Creates a new school, opens the school once per run (logged in company_access),
//            and writes Company actions and one entry for the run into company_log.
// All of the school's rows are written in one transaction: if any check fails, nothing is saved.
import { readExport, readProperties, readHandinLog } from "./read.js";
import { plan, checkConfig, StopError } from "./plan.js";

// the order rows are written in (each after the rows it points at)
export const WRITE_ORDER = ["staff", "classes", "students", "student_codes", "student_groups", "enrolments", "permissions", "class_staff", "settings",
  "set_lessons", "handins", "unit_tests", "do_now_sets", "do_now_cycle", "taught", "not_counted", "excused", "marks", "question_feedback", "redo", "tags",
  "stuck", "notes", "note_replies", "book_questions", "mastery_evidence", "mastery", "gap", "revision", "sign_ins", "leaving_lessons", "errors", "archive"];
const NEVER_REMOVED = new Set(["staff", "classes", "students"]); // listed instead (J, 21 Dec 2026; staff: to confirm)
const NO_DELETE_RIGHT = new Set(["errors"]); // server code can't delete errors; the 90-day rule clears them
const FROM_PROPERTIES = new Set(["permissions", "class_staff", "settings"]);
export const BRAKE = 0.05; // a run may not remove more than 5% of any table's rows for the school (J, 21 Dec 2026)
const V5 = "substr(id::text, 15, 1) = '5'"; // ids the import makes
const OPENING_REASON = "Import from today's export";

const q = (s) => `"${s}"`;

async function upsertBatch(c, table, rows, { onConflict = "update" } = {}) {
  if (!rows.length) return { new: 0, changed: 0 };
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const list = cols.map(q).join(", ");
  const rest = cols.filter((x) => x !== "id");
  const action = onConflict === "nothing" ? "do nothing"
    : `do update set ${rest.map((x) => `${q(x)} = excluded.${q(x)}`).join(", ")} where (${rest.map((x) => `t.${q(x)}`).join(", ")}) is distinct from (${rest.map((x) => `excluded.${q(x)}`).join(", ")})`;
  const out = { new: 0, changed: 0 };
  for (let i = 0; i < rows.length; i += 200) {
    const part = rows.slice(i, i + 200);
    const r = await c.query(`insert into ${q(table)} as t (${list}) select ${list} from jsonb_populate_recordset(null::${q(table)}, $1::jsonb)
      on conflict (id) ${action} returning (xmax = 0) as inserted`, [JSON.stringify(part)]);
    for (const x of r.rows) x.inserted ? out.new++ : out.changed++;
  }
  return out;
}

// one row at a time, each in its own savepoint: a Student ID or code already used by another school fails that row only
async function upsertOne(c, table, row) {
  await c.query("savepoint one");
  try {
    const r = await upsertBatch(c, table, [row]);
    await c.query("release savepoint one");
    return { ok: true, ...r };
  } catch (e) {
    await c.query("rollback to savepoint one");
    if (e.code === "23505" || e.code === "42501") return { ok: false, error: e };
    throw e;
  }
}

async function counts(c, table) {
  const r = await c.query(`select count(*)::int as n, count(*) filter (where ${V5})::int as v5 from ${q(table)}`);
  return r.rows[0];
}

export async function runImport({ app, company, school, exportBuf, propertiesBuf = null, handinLogBuf = null, config = {}, newSchoolName = null, companyUser = null, dryRun = false }) {
  const report = {
    school, mode: dryRun ? "dry run" : "import", startedAt: new Date().toISOString(), outcome: null, stop: null,
    export: null, properties: null, handinLog: null, config: null,
    tabs: {}, propertiesEntries: null, tables: {}, rejected: [], archived: [], warnings: [], notes: [], level: null, retire: null,
    earlyRows: {}, notInExport: {}, brake: [], checks: [], companyLog: null, accessId: null,
  };
  const stop = (why) => { report.outcome = "stopped"; report.stop = why; return report; };

  // ----- read and plan (nothing touched yet) -----
  let exp, props = null, hl = null, cfg;
  try {
    exp = readExport(exportBuf);
    if (propertiesBuf) props = readProperties(propertiesBuf);
    if (handinLogBuf) hl = readHandinLog(handinLogBuf);
    cfg = checkConfig(config);
  } catch (e) { return stop(e.message); }
  report.export = { sha256: exp.sha256, tabs: Object.keys(exp.tabs).length };
  report.properties = props ? { sha256: props.sha256 } : "not given";
  report.handinLog = hl ? { sha256: hl.sha256, rows: hl.rows.length } : "not given";
  report.config = cfg;
  const doPlan = (blocked) => plan({ school, exp, props: props && props.props, handinLog: hl, config: cfg, blocked });
  let p;
  try { p = doPlan(new Map()); } catch (e) { if (e instanceof StopError) return stop(e.message); throw e; }

  // ----- the school and the company user -----
  const sch = (await company.query("select id, status from schools where id = $1", [school])).rows[0];
  if (!sch) {
    if (!newSchoolName) return stop(`No school "${school}" in the database. To add it, give its name (--new-school-name).`);
    if (dryRun) return stop(`No school "${school}" yet: a dry run can't add it. Run without --dry-run to add it and import.`);
    await company.query("insert into schools (id, name) values ($1, $2)", [school, newSchoolName]);
    report.notes.push(`School "${school}" added.`);
  } else if (sch.status === "deleted") return stop(`School "${school}" is deleted.`);
  let coUser = null;
  if (!dryRun) {
    const users = (await company.query("select id, email from company_users")).rows;
    coUser = companyUser ? users.find((u) => u.id === companyUser || (u.email && u.email.toLowerCase() === String(companyUser).toLowerCase())) : users.length === 1 ? users[0] : null;
    if (!coUser) return stop(companyUser ? "No company user matches --company-user." : "Say which company user runs the import (--company-user).");
    // the one logged opening for this run
    await company.query("begin");
    report.accessId = (await company.query("select open_school($1, $2, $3) as id", [school, coUser.id, OPENING_REASON])).rows[0].id;
    await company.query("commit");
  }

  // ----- the school's rows: one transaction as platform_app -----
  const before = {};
  let saved = false;
  await app.query("begin");
  try {
    await app.query("select set_config('app.school_id', $1, true)", [school]);
    if ((await app.query("select count(*)::int as n from schools")).rows[0].n !== 1) throw new StopError("The app login can't see this school.");
    for (const t of [...WRITE_ORDER, "import_runs"]) before[t] = await counts(app, t);

    const written = {};
    const add = (t, r) => { const w = written[t] || (written[t] = { new: 0, changed: 0 }); w.new += r.new; w.changed += r.changed; };
    const rowsOf = (t) => [...((p.tables[t] && p.tables[t].values()) || [])];
    for (const t of ["staff", "classes"]) add(t, await upsertBatch(app, t, rowsOf(t)));

    // students, then codes, one at a time: a Student ID or code used by another school is listed, not fatal
    const blocked = new Map();
    for (const s of rowsOf("students")) {
      const r = await upsertOne(app, "students", s);
      if (r.ok) add("students", r); else blocked.set(s.id, "its Student ID is already used by another school");
    }
    if (blocked.size) p = doPlan(blocked);
    const codeWarnings = [];
    for (const code of rowsOf("student_codes")) {
      let r = await upsertOne(app, "student_codes", code);
      if (!r.ok && /parent_code/.test(r.error.constraint || "")) {
        p.tables.student_codes.set(code.id, { ...code, parent_code: null });
        codeWarnings.push({ tab: "Students", row: null, what: `parent code of ${code.student_id} is already used by another school: not kept` });
        r = await upsertOne(app, "student_codes", { ...code, parent_code: null });
      }
      if (!r.ok) {
        p.tables.student_codes.delete(code.id);
        codeWarnings.push({ tab: "Classes", row: null, what: `book code of ${code.student_id} is already used by another school: not kept` });
      } else add("student_codes", r);
    }
    p.warnings.push(...codeWarnings);
    for (const t of WRITE_ORDER) {
      if (["staff", "classes", "students", "student_codes"].includes(t)) continue;
      add(t, await upsertBatch(app, t, rowsOf(t), { onConflict: NO_DELETE_RIGHT.has(t) ? "nothing" : "update" }));
    }

    // ----- rows gone from the sheet since the last run (never students, classes or staff), with the brake -----
    const archiveSources = [...Object.keys(exp.tabs), ...(hl ? ["Hand-in log"] : [])];
    const removals = {};
    for (const t of WRITE_ORDER) {
      if (NEVER_REMOVED.has(t) || NO_DELETE_RIGHT.has(t)) continue;
      if (FROM_PROPERTIES.has(t) && !props) continue; // no properties.json this time: those rows are left as they are
      const ids = rowsOf(t).map((r) => r.id);
      const extra = t === "archive" ? " and source = any($2::text[])" : "";
      const params = t === "archive" ? [ids, archiveSources] : [ids];
      const gone = (await app.query(`select id from ${q(t)} where ${V5} and not (id = any($1::uuid[]))${extra}`, params)).rows.map((r) => r.id);
      if (!gone.length) continue;
      removals[t] = gone;
      if (gone.length > BRAKE * before[t].n) report.brake.push({ table: t, rows: before[t].n, wouldRemove: gone.length, percent: Math.round((1000 * gone.length) / before[t].n) / 10 });
    }
    if (report.brake.length) throw new StopError(`Brake: this run would remove more than ${BRAKE * 100}% of a table's rows for the school (${report.brake.map((b) => `${b.table}: ${b.wouldRemove} of ${b.rows}`).join("; ")}). Nothing saved.`);
    for (const t of [...WRITE_ORDER].reverse()) {
      if (!removals[t]) continue;
      const r = await app.query(`delete from ${q(t)} where id = any($1::uuid[])`, [removals[t]]);
      (written[t] || (written[t] = { new: 0, changed: 0 })).removed = r.rowCount;
    }

    // ----- checks: what's in the database is what the import says it wrote -----
    for (const t of WRITE_ORDER) {
      const ids = rowsOf(t).map((r) => r.id);
      const present = (await app.query(`select count(*)::int as n from ${q(t)} where id = any($1::${t === "students" ? "text" : "uuid"}[])`, [ids])).rows[0].n;
      const after = await counts(app, t);
      const ok = present === ids.length;
      report.checks.push({ check: `${t}: every row the import wrote is there`, ok, expected: ids.length, found: present });
      if (!ok) throw new StopError(`Check failed: ${t} should hold ${ids.length} imported rows but holds ${present}. Nothing saved.`);
      if (t !== "students") {
        const extra = t === "archive" ? (await app.query(`select count(*)::int as n from archive where ${V5} and source = any($1::text[])`, [archiveSources])).rows[0].n : after.v5;
        const keeps = NEVER_REMOVED.has(t) || NO_DELETE_RIGHT.has(t) || (FROM_PROPERTIES.has(t) && !props);
        const ok2 = keeps ? extra >= ids.length : extra === ids.length;
        report.checks.push({ check: `${t}: no rows the import made are left over`, ok: ok2, expected: ids.length, found: extra, kept: keeps || undefined });
        if (!ok2) throw new StopError(`Check failed: ${t} holds ${extra} rows from imports but this import wrote ${ids.length}. Nothing saved.`);
      }
      report.tables[t] = { before: before[t].n, written: ids.length, new: (written[t] || {}).new || 0, changed: (written[t] || {}).changed || 0, removed: (written[t] || {}).removed || 0, after: after.n };
    }
    // in the database but not in this export: listed, never deleted
    const plannedStudents = new Set(rowsOf("students").map((r) => r.id));
    report.notInExport.students = (await app.query("select id from students order by id")).rows.map((r) => r.id).filter((id) => !plannedStudents.has(id));
    const plannedClasses = new Set(rowsOf("classes").map((r) => r.id));
    report.notInExport.classes = (await app.query(`select id, name from classes where ${V5} order by name`)).rows.filter((r) => !plannedClasses.has(r.id)).map((r) => r.name);
    if (props) {
      const plannedStaff = new Set(rowsOf("staff").map((r) => r.id));
      report.notInExport.staff = (await app.query(`select id, username from staff where ${V5} order by username`)).rows.filter((r) => !plannedStaff.has(r.id)).map((r) => r.username);
    }
    const ev5 = (await app.query(`select count(*)::int as n from errors where ${V5}`)).rows[0].n;
    if (ev5 > rowsOf("errors").length) report.notes.push(`${ev5 - rowsOf("errors").length} error row(s) cleared in today's sheet are kept here (server code can't delete errors; the 90-day rule clears them).`);

    fillPlanReport(report, p);
    if (!dryRun) {
      await app.query("insert into import_runs (school_id, export_sha256, properties_sha256, config, counts) values ($1, $2, $3, $4, $5)",
        [school, exp.sha256, props ? props.sha256 : null, JSON.stringify(cfg), JSON.stringify({ tabs: report.tabs, properties: report.propertiesEntries, tables: report.tables })]);
      await app.query("commit");
      saved = true;
      report.outcome = "saved";
    } else {
      await app.query("rollback");
      report.outcome = "dry run: nothing saved";
    }
  } catch (e) {
    await app.query("rollback");
    if (!(e instanceof StopError)) { report.outcome = "stopped"; report.stop = `Error: ${e.message}`; fillPlanReport(report, p); await logRun(company, report, p, coUser, false, dryRun); throw Object.assign(e, { report }); }
    fillPlanReport(report, p);
    report.outcome = "stopped";
    report.stop = e.message;
  }
  await logRun(company, report, p, coUser, saved, dryRun);
  return report;
}

// Company actions into company_log, and one entry for the run, under the run's opening
async function logRun(company, report, p, coUser, saved, dryRun) {
  if (dryRun || !report.accessId) {
    report.companyLog = { planned: p.companyLog.size, written: 0, note: dryRun ? "dry run: not written" : "no opening" };
    return;
  }
  await company.query("begin");
  try {
    await company.query("select set_config('app.company_access', $1, true)", [report.accessId]);
    let written = 0;
    if (saved) {
      const rows = [...p.companyLog.values()];
      const r = await upsertBatch(company, "company_log", rows, { onConflict: "nothing" });
      written = r.new;
      const present = (await company.query("select count(*)::int as n from company_log where id = any($1::uuid[])", [rows.map((x) => x.id)])).rows[0].n;
      report.checks.push({ check: "company_log: every Company actions row is there", ok: present === rows.length, expected: rows.length, found: present });
      if (present !== rows.length) report.notes.push("Company actions: not every row reached company_log. The next run adds the missing ones.");
    }
    const t = Object.values(report.tabs).reduce((a, x) => ({ i: a.i + x.imported, a: a.a + x.archived, r: a.r + x.rejected }), { i: 0, a: 0, r: 0 });
    await company.query(`insert into company_log (school_id, company_user_id, access_id, action, details, result) values ($1, $2, $3, 'import', $4, $5)`,
      [report.school, coUser.id, report.accessId, `Import from today's export: ${t.i} rows imported, ${t.a} archived, ${t.r} rejected.`, saved ? "saved" : `stopped: ${String(report.stop).slice(0, 300)}`]);
    await company.query("commit");
    report.companyLog = { planned: p.companyLog.size, new: written };
  } catch (e) {
    await company.query("rollback");
    report.notes.push(`The company log entries couldn't be written: ${e.message}`);
  }
}

const filled = new WeakSet();
function fillPlanReport(report, p) {
  if (filled.has(report)) return;
  filled.add(report);
  report.tabs = p.tabCounts;
  report.propertiesEntries = p.propsGiven ? p.propCounts : "not given";
  report.rejected = p.rejected;
  report.archived = p.archived;
  report.warnings = p.warnings;
  report.notes.push(...p.notes);
  report.level = { rule: p.config.levelRule, levelMap: p.config.levelMap, listed: p.levelList };
  report.retire = Object.fromEntries(Object.entries(p.retireCounts).map(([f, n]) => [f, { rows: n, retired: p.config.retire.includes(f) }]));
  report.earlyRows = p.early;
}
