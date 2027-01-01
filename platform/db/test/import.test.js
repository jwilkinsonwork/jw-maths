// Build step 2: the importer, run against a made-up export (test/fixtures/export.js) into a fresh database.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb, catalog, count } from "./helpers.js";
import { runImport, WRITE_ORDER } from "../import/importer.js";
import { reportText } from "../import/report.js";
import { TABS } from "../import/codegs.js";
import { baseTabs, changedTabs, asSchool, zipTabs, propsBuf, propsObject, handinLogBuf, ID, NAMES, FILLERS } from "./fixtures/export.js";

let db, cat;
const C = "testc";
before(async () => {
  db = await setupDb();
  cat = await catalog(db.admin);
});
after(async () => db && db.teardown());

const run = (o = {}) => runImport({
  app: db.app, company: db.company, school: o.school || C,
  exportBuf: o.exportBuf || zipTabs(o.tabs || baseTabs()),
  propertiesBuf: o.propertiesBuf === undefined ? propsBuf() : o.propertiesBuf,
  handinLogBuf: o.handinLogBuf === undefined ? handinLogBuf() : o.handinLogBuf,
  config: o.config || {}, newSchoolName: o.newSchoolName || null, dryRun: !!o.dryRun, brakeOverride: o.brakeOverride === undefined ? null : o.brakeOverride,
});
const one = async (sql, params = []) => (await db.admin.query(sql, params)).rows[0];
const all = async (sql, params = []) => (await db.admin.query(sql, params)).rows;
// every school table's rows per school, as the admin sees them
async function snapshot(school) {
  const o = {};
  for (const t of cat.schoolTables) o[t] = await count(db.admin, `select count(*) as n from ${t} where school_id = $1`, [school]);
  return o;
}

test("a dry run can't add a school; nothing is touched", async () => {
  const r = await run({ dryRun: true, newSchoolName: "Test School C" });
  assert.equal(r.outcome, "stopped");
  assert.match(r.stop, /dry run can't add it/);
  assert.equal(await count(db.admin, "select count(*) as n from schools where id = $1", [C]), 0);
  assert.equal(await count(db.admin, "select count(*) as n from company_access where school_id = $1", [C]), 0);
});

let first, aBefore, bBefore;
test("first import: every source row is imported, archived or rejected, and the counts add up", async () => {
  aBefore = await snapshot("testa");
  bBefore = await snapshot("testb");
  first = await run({ newSchoolName: "Test School C" });
  assert.equal(first.outcome, "saved", first.stop);
  const tabs = baseTabs();
  for (const tab of Object.keys(TABS)) {
    const c = first.tabs[tab];
    assert.equal(c.source, tabs[tab].length, `${tab}: every row in the export is counted`);
    assert.equal(c.imported + c.archived + c.rejected, c.source, `${tab}: imported + archived + rejected = rows`);
  }
  assert.equal(first.tabs["My notes"].rejected, 2, "a tab Code.gs doesn't write: its rows are listed as rejected");
  assert.equal(first.tabs["Hand-in log"].source, 2);
  assert.deepEqual(first.propertiesEntries, { entries: 20, imported: 14, rejected: 6 });
  assert.ok(first.checks.length > 60 && first.checks.every((c) => c.ok), "every after-write check passes");
  // what the report says it wrote is what is in the database
  for (const t of WRITE_ORDER) assert.equal(first.tables[t].after, await count(db.admin, `select count(*) as n from ${t} where school_id = $1`, [C]), t);
  assert.equal(await count(db.admin, "select count(*) as n from import_runs where school_id = $1", [C]), 1);
});

test("the report lists rejected rows by tab and row, with a reason, and never names a student", () => {
  const why = (tab, row) => (first.rejected.find((x) => x.tab === tab && x.row === row) || {}).reason;
  assert.match(why("Classes", 9), /no Student ID yet/);
  assert.match(why("Classes", 10), /load-test class/);
  assert.match(why("Marks", 5), /two students have had this class and name/);
  assert.match(why("Marks", 6), /Verdict/);
  assert.match(why("Books", 6), /student not found/);
  assert.match(why("Note replies", 4), /note isn't in the Notes tab/);
  assert.match(why("Mastery", 5), /Student ID not found/);
  assert.match(why("Mastery evidence", 4), /point to different students/);
  assert.match(why("Sign-ins", 4), /blank row/);
  const text = reportText(first) + JSON.stringify(first.rejected) + JSON.stringify(first.warnings) + JSON.stringify(first.levels);
  for (const n of [...NAMES, ...FILLERS.map((f) => f.name)]) for (const part of n.split(", ")) assert.ok(!text.includes(part), `the report mentions "${part}"`);
});

test("replies to notes count as already opened: today's system never recorded who had read one", async () => {
  const replies = await all("select answer, answered_at, opened_before from note_replies where school_id = $1 order by answered_at", [C]);
  assert.deepEqual(replies.map((r) => [r.answer, r.opened_before?.toISOString() ?? null]), [["Thank you", "2026-12-05T13:00:00.000Z"], [null, null]], "the second only says the note was seen");
  assert.ok(replies.every((r) => +r.opened_before === +r.answered_at));
});

test("students are matched by Code.gs's rules: renamed, moved, flipped names, CLASS|name and left students", async () => {
  // Marks: "Bea Applewick" = "Applewick, Bea"; a mark given to "Cinderford, Dorothy" in 8A2 before she moved and was renamed
  const marks = await all("select student_id, question from marks where school_id = $1 order by student_id, question", [C]);
  assert.deepEqual(marks.map((m) => `${m.student_id} ${m.question}`), [`${ID.bea} exA1`, `${ID.bea} exA2`, `${ID.dot} exA1`]);
  const dot = await one("select h.student_id, c.name as cls from handins h join classes c on c.id = h.class_id where h.book_path = 'drive:fileDot1'");
  assert.deepEqual(dot, { student_id: ID.dot, cls: "8A2" }, "the hand-in keeps the class it was handed in from");
  // Mastery keyed "8A2|foxhollow, gus" (no Student ID at the time)
  assert.equal((await one("select student_id from mastery where school_id = $1 and student_id = $2", [C, ID.gus])).student_id, ID.gus);
  // a student who left: in Student history only
  const ivy = await one("select name, left_at from students where id = $1", [ID.ivy]);
  assert.equal(ivy.left_at.toISOString(), "2026-07-20T15:00:00.000Z");
  assert.equal(await count(db.admin, "select count(*) as n from student_codes where student_id = $1", [ID.ivy]), 0);
  // enrolments: Dot's two classes, with the name she had in each
  const enr = await all("select c.name as cls, e.name_then, e.until_at from enrolments e join classes c on c.id = e.class_id where e.student_id = $1 order by e.from_at", [ID.dot]);
  assert.deepEqual(enr.map((e) => [e.cls, e.name_then, !!e.until_at]), [["8A2", "Cinderford, Dorothy", true], ["8A1", "Cinderford, Dot", false]]);
  // classes all in 2026/27
  assert.deepEqual((await all("select name, academic_year, year_group from classes where school_id = $1 order by name", [C])).map((c) => `${c.name} ${c.academic_year} ${c.year_group}`),
    ["7A1 2026 7", "8A1 2026 8", "8A2 2026 8", "8A3 2026 8"]);
});

test("Students tab, codes, groups; staff, permissions, settings from properties.json; 'by' columns", async () => {
  const bea = await one("select s.email, c.sign_in_code, c.parent_code from students s join student_codes c on c.student_id = s.id where s.id = $1", [ID.bea]);
  assert.deepEqual(bea, { email: "bea.c@example.invalid", sign_in_code: "c1code0001", parent_code: "p-c1parent01" });
  assert.deepEqual((await all("select group_name from student_groups where student_id = $1 order by group_name", [ID.bea])).map((g) => g.group_name), ["PP", "SEND"]);
  assert.deepEqual((await all("select username, role from staff where school_id = $1 order by username", [C])).map((s) => `${s.username} ${s.role}`),
    ["adminc admin", "leaderc leader", "teacherc teacher"]);
  const t = await one("select id from staff where school_id = $1 and username = 'teacherc'", [C]);
  const set = await all("select set_by_staff_id, set_by_label from set_lessons where school_id = $1 order by set_at, set_by_label nulls first", [C]);
  assert.ok(set.some((s) => s.set_by_staff_id === t.id), "\"teacherc\" becomes a staff link");
  assert.ok(set.some((s) => s.set_by_staff_id === null && s.set_by_label === "owner"), "text that matches no staff account is kept as a label");
  assert.equal(await count(db.admin, "select count(*) as n from class_staff where school_id = $1", [C]), 1);
  assert.equal(await count(db.admin, "select count(*) as n from permissions where school_id = $1", [C]), 3);
  const keys = (await all("select scope, key from settings where school_id = $1 order by scope, key", [C])).map((s) => `${s.scope} ${s.key}`);
  assert.deepEqual(keys, ["class dnMode", "class level", "school gapF", "school holidays", "school hours", "school lessons", "school offtab"]);
  assert.deepEqual((await one("select value from settings where school_id = $1 and key = 'lessons'", [C])).value.map((l) => l.id), ["MA-Y8-U5-L1", "MA-Y8-U5-L2"], "the lessons on students' pages, which unit tests are made from");
  const err = await all("select staff_id is not null as linked, student_id from errors where school_id = $1 order by at", [C]);
  assert.deepEqual(err.map((e) => e.linked), [false, true, false]);
});

test("hand-ins: in-progress copies, Results merged into the latest hand-in, JSON cut short kept as text, files as Drive pointers", async () => {
  const drafts = await all("select book_path from handins where school_id = $1 and draft", [C]);
  assert.deepEqual(drafts.map((d) => d.book_path), ["drive:fileBea2draftB"], "only the latest in-progress copy of a lesson");
  const l1 = await one("select results from handins where book_path = 'drive:fileBea1'");
  // the lesson version and what was seen, when the hand-in carries them; nothing made up when it doesn't
  const v = await all("select book_path, version, seen, handin_key from handins where school_id = $1 and book_path in ('drive:fileBea1', 'drive:fileDot1') order by book_path", [C]);
  assert.deepEqual(v, [
    { book_path: "drive:fileBea1", version: "abc123def456", seen: { abc123def456: { tabs: ["donow", "p1"], questions: ["a1"], slides: ["s1", "s2"] } }, handin_key: null },
    { book_path: "drive:fileDot1", version: null, seen: {}, handin_key: null },
  ]);
  assert.deepEqual(l1.results, { rf: 8, tot: 9 }, "the later Results row wins");
  const cut = await one("select jsonb_typeof(stats) as t from handins where book_path = 'drive:fileDot1'");
  assert.equal(cut.t, "string");
  const arch = await all("select source, student_id from archive where school_id = $1 order by source, student_id", [C]);
  assert.deepEqual(arch.map((a) => `${a.source} ${a.student_id}`), ["Hand-in log sc0000001", "Results sc0000002"]);
  assert.equal((await one("select handwriting_path from book_questions where school_id = $1", [C])).handwriting_path, "drive:driveHw1");
});

test("Mind the Gap: levels go from 0-2 to 1-3, only 5 in a row counts as reached, and no question means hidden (J, 24-25 Dec 2026)", async () => {
  const gaps = Object.fromEntries((await all("select * from gap where school_id = $1", [C])).map((g) => [`${g.student_id} ${g.objective}`, g]));
  assert.equal(Object.keys(gaps).length, 4);
  // Eli's Mind the Gap level is Emerging. Today a wrong exit ticket counts Emerging as reached; from here on they need the 5
  const eli = gaps[`${ID.eli} MA-Y8-U5-L1#1`];
  assert.deepEqual([eli.in_list, eli.level, eli.reached, eli.cleared_at, eli.waiting], [true, 2, 0, null, true]);
  assert.deepEqual(eli.reasons, { "exit-wrong": { lesson: "MA-Y8-U5-L1", at: 1796119200000 } });
  assert.deepEqual(eli.state, { prov: 1, tries: 1, run: 2, typ: { "2:0": [2, 1], "1:3": [0, 2] }, up: ["t:0"], seen: ["q1", "q2"], n: 4, ok: 2, last: null, cleared: false, hist: [[1796119200000, "in", "exit-wrong", 2]] });
  // Cal's is Exceeding, with 5 in a row at Expected and then Exceeding: cleared, and still there to remove
  const cal = gaps[`${ID.cal} MA-Y8-U5-L2#1`];
  assert.deepEqual([cal.in_list, cal.level, cal.reached, cal.cleared_level, cal.cleared_at.getTime(), cal.state.cleared], [true, 3, 3, 3, 1796126400000, true]);
  assert.deepEqual(Object.keys(cal.reasons), ["donow:MA-Y8-U5-L4"]);
  // Dot's went back to Emerging and off the list, removed by the student
  const dot = gaps[`${ID.dot} MA-Y8-U5-L1#1`];
  assert.deepEqual([dot.in_list, dot.level, dot.reached, dot.reasons, dot.waiting, dot.removed_at.getTime()], [false, 1, 1, {}, false, 1796205600000]);
  // Bea's state was cut short: the columns are used, and nothing is made up
  const bea = gaps[`${ID.bea} MA-Y8-U5-L1#2`];
  assert.deepEqual([bea.in_list, bea.level, bea.reached, Object.keys(bea.reasons).sort(), bea.added_at.toISOString()], [true, 2, 0, ["exit-wrong", "test"], "2026-12-01T10:00:00.000Z"]);
  assert.ok(first.notes.some((n) => /^3 Mind the Gap topic\(s\) have no questions/.test(n)));
  assert.ok(first.notes.some((n) => /^1 Mind the Gap topic\(s\) counted as reached without 5 in a row/.test(n)));
  // "70% answered" is dropped, and said so; "70% right first time" is kept
  assert.equal(await count(db.admin, "select count(*) as n from settings where school_id = $1 and key = 'gapD'", [C]), 0);
  assert.equal(first.rejected.filter((r) => /70% answered/.test(r.reason)).length, 2);
});

test("Do Now: each class's Do Nows and the questions in its cycle come across, in the names the new server uses (step 4, part 6)", async () => {
  const sets = await all("select lesson_id, mode, questions, checked_at from do_now_sets where school_id = $1 order by lesson_id", [C]);
  assert.deepEqual(sets.map((s) => [s.lesson_id, s.mode, s.questions.map((q) => q && q.src), s.checked_at]), [["MA-Y8-U5-L2", "mistakes", ["MA-Y8-U5-L1|a0-green-1", null, null, null], null], ["MA-Y8-U5-L3", "mix", [], null]], "one cut short is the lesson's own four, as today");
  const cycle = await all("select question, status, times_shown, last_pct_wrong from do_now_cycle where school_id = $1 order by question", [C]);
  assert.deepEqual(cycle.map((q) => [q.question, q.status, q.times_shown, Number(q.last_pct_wrong)]), [["MA-Y8-U5-L1|a0-green-1", "Showing", 1, 40], ["MA-Y8-U5-L1|a0-red-1", null, 0, 55]]);
  assert.deepEqual(first.rejected.filter((r) => /^Do Now/.test(r.tab)).map((r) => [r.tab, r.row, r.reason]), [["Do Now sets", 4, "unknown kind of Do Now"], ["Do Now cycle", 4, "unknown status"]]);
});

test("strengths: imported statuses stay as they are, and an exit ticket a teacher marked can still confirm one", async () => {
  const m = await one("select status, score, state from mastery where school_id = $1 and student_id = $2", [C, ID.eli]);
  assert.deepEqual([m.status, Number(m.score), m.state.st, m.state.hist.length], ["improving", 0.8, "improving", 1]);
  assert.deepEqual(Object.values(m.state.act).map((e) => e[4]), [undefined, 1, undefined], "only the one the teacher marked");
});

test("two independent settings: level from the Students tab as stored, gap_level = Gap target + 1 (no row: 2)", async () => {
  const st = await all(`select s.student_id as id, s.subject, s.level, s.gap_level, s.gap_level_set_at, f.username as gap_by, s.level_set_by_staff_id
    from student_levels s left join staff f on f.id = s.gap_level_set_by_staff_id where s.student_id = any($1) order by s.student_id`, [[ID.bea, ID.cal, ID.dot, ID.eli]]);
  // Bea: Level 2, Target 1. Cal: no Level (the class's level), Target 2. Dot: neither. Eli: Level 3, Target 0 (Exceeding in lessons, Emerging in the Gap).
  assert.deepEqual(st.map((s) => [s.id, s.level, s.gap_level, s.gap_by]), [
    [ID.bea, 2, 2, "teacherc"], [ID.cal, null, 3, "teacherc"], [ID.dot, null, 2, null], [ID.eli, 3, 1, "teacherc"]]);
  assert.ok(st.every((s) => s.subject === "maths"));
  assert.equal(st[0].gap_level_set_at.toISOString(), "2026-11-01T10:00:00.000Z", "when and by whom the Gap target was set");
  assert.ok(st.every((s) => s.level_set_by_staff_id === null), "the Students tab doesn't say who set the level");
  assert.deepEqual([first.tabs["Gap targets"].imported, first.tabs["Gap targets"].archived], [3, 0], "every Gap targets row is imported: nothing to choose between");
  assert.equal(first.level, undefined, "no conflict list");
  assert.deepEqual(first.levels, { level: { set: 2, classLevel: 26 }, gapLevel: { fromTargets: 3, expectedByDefault: 25 } });
  assert.match(reportText(first), /gap_level \(the Gap\): 3 from Gap targets/);
});

test("retire list (open decision): nothing retired by default; each feature's rows are counted", async () => {
  assert.deepEqual(Object.fromEntries(Object.entries(first.retire).map(([f, x]) => [f, x.rows])),
    { "fix-my-mistakes": 3, "skip-requests": 1, "daily-auto-set": 2, "outstanding-work": 0, "book-questions": 1, "practise-a-lesson": 0 });
  assert.ok(Object.values(first.retire).every((x) => !x.retired));
  assert.equal(await count(db.admin, "select count(*) as n from question_feedback where school_id = $1", [C]), 6);
});

test("Company actions go to company_log under one logged opening per run, plus one entry for the run", async () => {
  const opens = await all("select reason from company_access where school_id = $1", [C]);
  assert.deepEqual(opens.map((o) => o.reason), ["Import from today's export"]);
  const log = await all("select action, student_id, access_id, result from company_log where school_id = $1 order by at", [C]);
  assert.equal(log.length, 3);
  assert.deepEqual(log.filter((l) => l.action === "rename").map((l) => l.student_id), [ID.bea], "a student named in the details is linked");
  const runEntry = log.find((l) => l.action === "import");
  assert.equal(runEntry.result, "saved");
  assert.equal(runEntry.access_id, first.accessId);
  assert.equal(log.filter((l) => !["rename", "settings", "import"].includes(l.action)).length, 0, "no row-by-row change entries");
});

test("the other schools' rows are untouched", async () => {
  assert.deepEqual(await snapshot("testa"), aBefore);
  assert.deepEqual(await snapshot("testb"), bBefore);
});

test("running it again adds nothing and changes nothing", async () => {
  const before = await snapshot(C);
  const r = await run();
  assert.equal(r.outcome, "saved", r.stop);
  for (const t of WRITE_ORDER) assert.deepEqual([r.tables[t].new, r.tables[t].changed, r.tables[t].removed], [0, 0, 0], t);
  const now = await snapshot(C);
  assert.equal(now.import_runs, before.import_runs + 1);
  assert.equal(now.company_access, before.company_access + 1, "one more opening");
  assert.equal(now.company_log, before.company_log + 1, "only the run's own entry");
  for (const t of WRITE_ORDER) assert.equal(now[t], before[t], t);
});

test("a changed row is updated, a deleted row is deleted, never a student or class", async () => {
  const gone = FILLERS[0].id; // gone from Classes and Student history
  const r = await run({ tabs: changedTabs() });
  assert.equal(r.outcome, "saved", r.stop);
  assert.equal(r.tables.marks.changed, 1);
  assert.equal(r.tables.sign_ins.removed, 1);
  assert.equal(await count(db.admin, "select count(*) as n from sign_ins where school_id = $1", [C]), 42);
  assert.equal((await one("select verdict from marks where student_id = $1 and question = 'exA2'", [ID.bea])).verdict, 1);
  assert.equal(await count(db.admin, "select count(*) as n from students where id = $1", [gone]), 1, "a student is never deleted by the import");
  assert.deepEqual(r.notInExport.students, [gone], "but is listed");
  assert.equal(r.tables.student_codes.removed, 1, "their code goes with the class row");
  assert.equal(r.tables.enrolments.removed, 1, "and their class history with the history row");
  const removed = Object.entries(r.tables).filter(([, x]) => x.removed).map(([t]) => t).sort();
  assert.deepEqual(removed, ["enrolments", "import_sources", "sign_ins", "student_codes"]);
  assert.equal(r.tables.import_sources.removed, 3, "each removed row's source record goes with it");
  assert.deepEqual(r.kept, []);
});

test("brake: more than 5% of a table but no more than 20 rows goes through", async () => {
  const tabs = changedTabs();
  tabs["Sign-ins"].splice(5, 3); // 3 more of 42 (7.1%)
  tabs.Excused.pop(); // 1 of 2 (50%)
  const r = await run({ tabs });
  assert.equal(r.outcome, "saved", r.stop);
  assert.deepEqual([r.tables.sign_ins.removed, r.tables.excused.removed], [3, 1]);
  assert.deepEqual(r.brake, []);
});

test("brake: more than 5% and more than 20 rows stops, saves nothing and says why", async () => {
  const before = await snapshot(C);
  const tabs = changedTabs();
  tabs["Sign-ins"].splice(5, 28); // 25 more of 39 (64%)
  const r = await run({ tabs });
  assert.equal(r.outcome, "stopped");
  assert.match(r.stop, /Brake/);
  assert.deepEqual(r.brake.map((b) => [b.table, b.wouldRemove, b.rows]), [["sign_ins", 25, 39]]);
  const now = await snapshot(C);
  for (const t of WRITE_ORDER) assert.equal(now[t], before[t], `${t}: nothing saved`);
  assert.equal(now.import_runs, before.import_runs);
  const entry = await one("select result from company_log where school_id = $1 and action = 'import' order by at desc limit 1", [C]);
  assert.match(entry.result, /^stopped: Brake/);
});

test("brake override: needs a reason; with one, the run goes through and the reason is recorded", async () => {
  const opens = await count(db.admin, "select count(*) as n from company_access where school_id = $1", [C]);
  const tabs = changedTabs();
  tabs["Sign-ins"].splice(5, 28);
  let r = await run({ tabs, brakeOverride: "  " });
  assert.equal(r.outcome, "stopped");
  assert.match(r.stop, /needs a reason/);
  assert.equal(await count(db.admin, "select count(*) as n from company_access where school_id = $1", [C]), opens, "stopped before touching anything");
  r = await run({ tabs, brakeOverride: "Test: removing sign-ins on purpose" });
  assert.equal(r.outcome, "saved", r.stop);
  assert.equal(r.tables.sign_ins.removed, 25);
  assert.deepEqual(r.brake.map((b) => b.table), ["sign_ins"]);
  assert.match(reportText(r), /Brake overridden \("Test: removing sign-ins on purpose"\)/);
  const run1 = await one("select brake_override, counts -> 'brake' as brake from import_runs where school_id = $1 order by ran_at desc, created_at desc limit 1", [C]);
  assert.equal(run1.brake_override, "Test: removing sign-ins on purpose");
  assert.equal(run1.brake[0].table, "sign_ins");
  const entry = await one("select result from company_log where school_id = $1 and action = 'import' order by at desc limit 1", [C]);
  assert.equal(entry.result, "saved past the brake: Test: removing sign-ins on purpose");
  // an override that isn't needed is still recorded, and said
  r = await run({ tabs, brakeOverride: "Test: not needed" });
  assert.equal(r.outcome, "saved", r.stop);
  assert.ok(r.notes.includes("A brake override was given but not needed."));
  assert.equal((await one("select brake_override from import_runs where school_id = $1 order by ran_at desc, created_at desc limit 1", [C])).brake_override, "Test: not needed");
  assert.equal((await one("select count(*)::int as n from import_runs where school_id = $1 and brake_override is null order by 1", [C])).n > 0, true, "runs without one record nothing");
});

test("rows from properties.json are left alone when a run doesn't include it", async () => {
  const r = await run({ tabs: changedTabs(), propertiesBuf: null });
  assert.equal(r.outcome, "saved", r.stop);
  for (const t of ["permissions", "class_staff", "settings"]) assert.equal(r.tables[t].removed, 0, t);
});

test("stops before touching anything: wrong columns, staff key hashes, bad settings", async () => {
  const opens = await count(db.admin, "select count(*) as n from company_access where school_id = $1", [C]);
  const bad = { ...TABS, Marks: ["Class", "Name", "Lesson", "Question", "Mark", "By", "At"] };
  let r = await run({ exportBuf: zipTabs(baseTabs(), { headers: bad }) });
  assert.equal(r.outcome, "stopped");
  assert.match(r.stop, /"Marks" tab's columns/);
  const p = propsObject();
  p.ACCOUNTS[0].s = "salt";
  p.ACCOUNTS[0].h = "hash";
  r = await run({ propertiesBuf: propsBuf(p) });
  assert.match(r.stop, /key hashes/);
  r = await run({ propertiesBuf: propsBuf({ ...propsObject(), TEACHER_KEY: "made-up" }) });
  assert.match(r.stop, /holds TEACHER_KEY/);
  assert.ok(!JSON.stringify(r).includes("made-up"), "the value is never in the report");
  r = await run({ config: { levelRule: "gap" } });
  assert.match(r.stop, /levelRule no longer exist/);
  r = await run({ config: { retire: ["excused"] } });
  assert.match(r.stop, /Unknown feature/);
  assert.equal(await count(db.admin, "select count(*) as n from company_access where school_id = $1", [C]), opens, "no opening for a run that stops before the database");
});

test("a Student ID already used by another school: that student and their rows are listed, the rest is imported", async () => {
  const base = baseTabs();
  // Bea's Student ID is Test School A's student's; the rest get School D's own IDs and codes
  for (const t of ["Classes", "Student history"]) for (const r of base[t]) if (r.includes(ID.bea)) r[r.indexOf(ID.bea)] = "satest001";
  for (const r of base["Mastery evidence"]) if (r[1] === ID.bea) r[1] = "satest001";
  for (const r of base.Mastery) if (r[0] === ID.bea) r[0] = "satest001";
  for (const r of base.Gap) if (r[0] === ID.bea) r[0] = "satest001";
  const tabs = asSchool(base, "d");
  const r = await run({ school: "testd", tabs, newSchoolName: "Test School D" });
  assert.equal(r.outcome, "saved", r.stop);
  assert.match(r.rejected.find((x) => x.tab === "Classes" && x.row === 2).reason, /already used by another school/);
  assert.ok(r.rejected.filter((x) => /already used by another school/.test(x.reason)).length > 10, "their rows are listed too");
  assert.equal((await one("select school_id from students where id = 'satest001'")).school_id, "testa", "Test School A's student is untouched");
  assert.equal(await count(db.admin, "select count(*) as n from students where school_id = 'testd'"), 7 + FILLERS.length, "every other student is imported");
  assert.equal(await count(db.admin, "select count(*) as n from marks where school_id = 'testd'"), 1, "Bea's marks are listed; Dot's is imported");
  for (const tab of Object.keys(TABS)) assert.equal(r.tabs[tab].imported + r.tabs[tab].archived + r.tabs[tab].rejected, r.tabs[tab].source, tab);
});

test("a row still in the sheet but no longer matching a student (or now rejected) is kept and listed; only rows gone from the sheet are removed", async () => {
  const tabs = changedTabs();
  tabs.Classes = tabs.Classes.filter((r) => r[3] !== ID.gus); // off the class list, no history row: "8A2|foxhollow, gus" no longer matches
  tabs.Marks[0][4] = 2; // Bea's exA1: Verdict now unreadable
  const r = await run({ tabs });
  assert.equal(r.outcome, "saved", r.stop);
  assert.equal(r.tables.student_codes.removed, 1, "his Classes row is gone: his code goes");
  assert.equal(r.tables.enrolments.removed, 1, "and the class history made from it");
  assert.deepEqual(r.kept.map((k) => `${k.table} | ${k.tab} row ${k.row}`).sort(),
    ["marks | Marks row 2", "mastery | Mastery row 3", "mastery_evidence | Mastery evidence row 3"]);
  assert.match(r.kept.find((k) => k.table === "mastery").reason, /student not found/);
  assert.match(r.kept.find((k) => k.table === "marks").reason, /Verdict/);
  assert.equal(await count(db.admin, "select count(*) as n from mastery where student_id = $1", [ID.gus]), 1, "kept");
  assert.equal(await count(db.admin, "select count(*) as n from mastery_evidence where student_id = $1", [ID.gus]), 1, "kept");
  assert.equal((await one("select verdict from marks where student_id = $1 and question = 'exA1'", [ID.bea])).verdict, 1, "kept as it was");
  assert.match(reportText(r), /Kept, not removed \(3\)/);
  assert.ok(r.checks.every((c) => c.ok));

  const again = await run({ tabs });
  assert.equal(again.outcome, "saved", again.stop);
  for (const t of WRITE_ORDER) assert.equal(again.tables[t].removed, 0, t);
  assert.equal(again.kept.length, 3, "listed again each run while the sheet row stays");

  const back = await run({ tabs: changedTabs() }); // back on the class list, mark fixed
  assert.equal(back.outcome, "saved", back.stop);
  assert.deepEqual(back.kept, []);
  for (const t of ["mastery", "mastery_evidence", "marks"]) assert.deepEqual([back.tables[t].new, back.tables[t].removed], [0, 0], `${t}: matched to the same rows again`);
  assert.equal(back.tables.student_codes.new, 1, "his code is back");
});
