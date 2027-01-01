// From today's export to database rows, without touching the database.
// Every data row of every tab gets exactly one outcome: imported (into which table), archived, or rejected (why).
// Ids are made from the school, the table, the tab and the row's own key, so the same source row always
// becomes the same database row (re-runs update, never duplicate). Those ids are version-5 UUIDs; nothing else makes them.
import { createHash } from "node:crypto";
import { TABS, HANDIN_LOG, LOAD_CLASS, GAP_LV, FIRST_SCHOOL, FIRST_SCHOOL_PERMS, clean, cleanCls, cleanName, nameKey, cleanUser, clsYear, STUDENT_ID } from "./codegs.js";
import { gapRow, noteTeacherMarks } from "./gap.js";
import { newNames } from "./names.js";
import { readNames } from "../scripts/names.js";
import { dayOf } from "../../auth/src/london.js";

const SUBJECT = "maths"; // everything on today's platform (J, 27 Dec 2026)
// a year's key stage, for today's classes only: new ones are told theirs
const keyStage = (year) => (year >= 7 && year <= 9 ? 3 : year === 10 || year === 11 ? 4 : year === 12 || year === 13 ? 5 : null);
export const DEFAULT_CONFIG = {
  retire: [], // features whose rows go to archive (open decision: J)
  academicYear: 2026, // today's classes go in 2026/27 (DECISIONS.md, 21 Dec 2026)
  yearStart: "2026-09-01T00:00:00.000Z", // an academic year starts on 1 September
};

// The retire list's features and their rows (agreed with J, 21 Dec 2026). Excused and Taught are never retired, and nor is Not counted:
// a lesson marked "Don't count it" comes over dismissed, and the report lists each one (J, 1 Jan 2027).
export const RETIRE_FEATURES = {
  "fix-my-mistakes": "Question feedback rows of kind fix, fixans, fixmark",
  "skip-requests": "Question feedback rows of kind skip",
  "daily-auto-set": "Redo rows set by auto or auto:wrong",
  "outstanding-work": "no rows of its own now: what it used is imported (Excused, and Not counted since 1 Jan 2027)",
  "book-questions": "Book questions rows",
  "practise-a-lesson": "no rows of its own",
};

// The properties.json entries the importer reads.
export const PROPERTY_KEYS = ["ACCOUNTS", "OWNER_USER", "PERMS", "CLASS_OWNERS", "SETTINGS", "CLASS_RULES", "HOLIDAYS", "LESSON_LINKS"];

export class StopError extends Error {}

// Tables whose rows can be removed by a later run get an import_sources row: the fingerprint of the sheet row each came from.
export const NOT_SOURCED = new Set(["staff", "classes", "students", "student_levels", "errors", "import_sources"]);
// A rejection that means another row took this one's place (not "this row can't be imported now").
const SUPERSEDED = /^(replaced by row|older in-progress copy|same row as row|Student ID already on row)/;

// The cells that identify a sheet row (the ones Code.gs finds and updates it by). Other tabs: the whole row.
const SOURCE_KEY = {
  "Classes": (v) => (v["Student ID"].trim() ? ["id", v["Student ID"].trim()] : [cleanCls(v.Class), nameKey(v.Name)]),
  "Books": (v) => (v.File ? [v.File] : null),
  "Students": (v) => [cleanCls(v.Class), nameKey(v.Name)],
  "Gap targets": (v) => [cleanCls(v.Class), nameKey(v.Name)],
  "Student history": (v) => [v["Student ID"].trim(), cleanCls(v.Class), nameKey(v.Name), v.From],
  "Results": (v) => [cleanCls(v.Class), nameKey(v.Name), v.Lesson.toUpperCase()],
  "Excused": (v) => [cleanCls(v.Class), nameKey(v.Name), v.Lesson.toUpperCase()],
  "Marks": (v) => [cleanCls(v.Class), nameKey(v.Name), v.Lesson.toUpperCase(), v.Question],
  "Revision": (v) => [cleanCls(v.Class), nameKey(v.Student), v.Lesson.toUpperCase(), v.Question],
  "Note replies": (v) => [v["Note ID"], cleanCls(v.Class), nameKey(v.Name)],
  "Do Now sets": (v) => [cleanCls(v.Class), v.Lesson.toUpperCase()],
  "Do Now cycle": (v) => [cleanCls(v.Class), v.Question],
  "Mastery": (v) => [v["Student ID"].trim().toLowerCase(), v.Objective],
  "Gap": (v) => [v["Student ID"].trim().toLowerCase(), v.Objective],
  "Tags": (v) => (v.Id ? [v.Id] : null),
  "Question feedback": (v) => (v.Id ? [v.Id] : null),
};
for (const tab of ["Set lessons", "Redo", "Stuck", "Notes", "Book questions", "Unit tests", "Test voids"]) SOURCE_KEY[tab] = (v) => (v.ID ? [v.ID] : null);
const hash = (x) => createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 32);
export function sourceOf(tab, v, cells = Object.values(v)) {
  const k = v && SOURCE_KEY[tab] ? SOURCE_KEY[tab](v) : null;
  return hash(k ? [tab, "key", ...k] : [tab, "row", ...cells]);
}

export function uid(...parts) {
  const b = Buffer.from(createHash("sha256").update(JSON.stringify(parts)).digest().subarray(0, 16));
  b[6] = (b[6] & 0x0f) | 0x50; // version 5
  b[8] = (b[8] & 0x3f) | 0x80;
  const x = b.toString("hex");
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`;
}

export function checkConfig(c) {
  const cfg = { ...DEFAULT_CONFIG, ...(c || {}) };
  const gone = Object.keys(c || {}).filter((k) => k === "levelRule" || k === "levelMap");
  if (gone.length) throw new StopError(`${gone.join(" and ")} no longer exist: level and gap_level are two independent settings, so there is nothing to choose between (J, 21 Dec 2026). Take ${gone.length > 1 ? "them" : "it"} out of the config.`);
  const unknown = Object.keys(c || {}).filter((k) => !(k in DEFAULT_CONFIG));
  if (unknown.length) throw new StopError(`Unknown setting(s) in the config: ${unknown.join(", ")}`);
  if (!Array.isArray(cfg.retire)) throw new StopError("retire must be a list");
  const bad = cfg.retire.filter((f) => !(f in RETIRE_FEATURES));
  if (bad.length) throw new StopError(`Unknown feature(s) in retire: ${bad.join(", ")}. Known: ${Object.keys(RETIRE_FEATURES).join(", ")}`);
  if (!Number.isInteger(cfg.academicYear)) throw new StopError("academicYear must be a year, e.g. 2026");
  return cfg;
}

// ----- cell values -----
const ISO = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:?\d{2})?)?$/;
const BAD = Symbol("unreadable");

function txt(v) { return v === "" ? null : v; }
function when(v) {
  if (v === "") return null;
  if (!ISO.test(v)) return BAD;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? BAD : d.toISOString();
}
function num(v) {
  if (v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : BAD;
}
function yes(v) {
  const s = v.trim().toLowerCase();
  if (s === "yes" || s === "true") return true;
  if (s === "no" || s === "false" || s === "") return false;
  return BAD;
}

// The lesson version and what was seen, once today's lessons send them inside the results (stats.version and stats.seen:
// { tabs, questions, slides }). Hand-ins from before then have neither: no version, nothing seen recorded.
const VERSION = /^[A-Za-z0-9][A-Za-z0-9.-]{0,63}$/;
function handedInFrom(stats) {
  const version = typeof stats?.version === "string" && VERSION.test(stats.version) ? stats.version : null;
  const names = (x) => (Array.isArray(x) ? [...new Set(x.filter((n) => typeof n === "string" && n && n.length <= 80))].slice(0, 1000) : []);
  const saw = stats?.seen;
  return { version, seen: saw && typeof saw === "object" ? { [version || "unknown"]: { tabs: names(saw.tabs), questions: names(saw.questions), slides: names(saw.slides) } } : {} };
}

export function plan({ school, exp, props = null, handinLog = null, config, blocked = new Map(), gapTopics = new Set(), names = readNames() }) {
  const cfg = checkConfig(config), lessons = newNames(names); // every lesson and unit goes in under its id here (J, 27 Dec 2026)
  const yearStart = cfg.yearStart;
  const tables = {}; // table -> Map(id -> row)
  const companyLog = new Map();
  const recs = []; // every source row's outcome
  const warnings = []; // { tab, row, what }
  const notes = []; // things to tell J that aren't about one row
  const archiveSources = new Set();
  const retireCounts = Object.fromEntries(Object.keys(RETIRE_FEATURES).map((f) => [f, 0]));
  const T = (t) => tables[t] || (tables[t] = new Map());
  const warn = (rec, what) => warnings.push({ tab: rec.tab, row: rec.row, what });
  const owner = new Map(); // table:id -> rec that wrote it (for "a later row replaces it")

  // ----- outcomes -----
  function reject(rec, reason) { rec.outcome = "rejected"; rec.table = null; rec.reason = reason; }
  function put(rec, table, keyParts, row, { lastWins = true } = {}) {
    const id = table === "students" ? row.id : uid(school, table, rec.tab, ...keyParts);
    const m = T(table);
    if (m.has(id)) {
      const prev = owner.get(`${table}:${id}`);
      if (!lastWins) { reject(rec, `same row as row ${prev ? prev.row : "?"} (kept)`); return null; }
      if (prev) reject(prev, `replaced by row ${rec.row} (a later row for the same thing)`);
    }
    const full = { id, school_id: school, ...row };
    m.set(id, full);
    owner.set(`${table}:${id}`, rec);
    rec.outcome = "imported"; rec.table = table; rec.reason = null;
    return full;
  }
  function archive(rec, keyParts, { student_id = null, class_id = null, cells }, why) {
    const id = uid(school, "archive", rec.tab, ...keyParts);
    T("archive").set(id, { id, school_id: school, source: rec.tab, student_id, class_id, row: cells });
    archiveSources.add(rec.tab);
    owner.set(`archive:${id}`, rec);
    rec.outcome = "archived"; rec.table = "archive"; rec.reason = why;
  }

  // ----- classes: every class named anywhere, all in the agreed academic year -----
  const classIds = new Map();
  function classId(name) {
    const c = cleanCls(name);
    if (!c) return null;
    if (!classIds.has(c)) {
      const id = uid(school, "classes", cfg.academicYear, c);
      classIds.set(c, id);
      const year = clsYear(c);
      T("classes").set(id, { id, school_id: school, name: c, subject: SUBJECT, year_group: year, key_stage: keyStage(year), academic_year: cfg.academicYear });
    }
    return classIds.get(c);
  }

  // ----- staff ("by" columns) -----
  const staffIds = new Map();
  function by(text) {
    const s = String(text ?? "");
    const u = cleanUser(s);
    if (u && staffIds.has(u)) return { staff: staffIds.get(u), label: null };
    return { staff: null, label: s === "" ? null : s };
  }

  // ----- reading a tab -----
  const seenTabs = new Set();
  function rowsOf(tab) {
    const t = exp.tabs[tab];
    if (!t) return [];
    seenTabs.add(tab);
    const head = TABS[tab];
    let header = t.header.slice();
    while (header.length && header[header.length - 1] === "") header.pop();
    if (header.length !== head.length || header.some((h, i) => h !== head[i])) {
      throw new StopError(`The "${tab}" tab's columns aren't the ones Code.gs writes.\n  Found:    ${header.join(" | ")}\n  Expected: ${head.join(" | ")}`);
    }
    const out = [];
    t.rows.forEach((cells, i) => {
      const rec = { tab, row: i + 2, outcome: null, table: null, reason: null, at: null, src: sourceOf(tab, null, cells) };
      recs.push(rec);
      if (cells.every((c) => c === "")) return reject(rec, "blank row");
      if (cells.slice(head.length).some((c) => c !== "")) return reject(rec, "values beyond Code.gs's columns");
      const v = {};
      head.forEach((h, j) => { v[h] = cells[j] ?? ""; });
      rec.src = sourceOf(tab, v);
      if (v[head[0]] === "") return reject(rec, `"${head[0]}" is empty (Code.gs ignores these rows)`);
      rec.called = v.Lesson; // what today's sheet calls it
      lessons.rename(rec, v); // after the row's fingerprint, which is of the sheet as it is
      out.push({ rec, v, cells: v });
    });
    return out;
  }
  // a required date: rejects the row when it's missing or unreadable
  function need(rec, v, col) {
    const d = when(v[col]);
    if (d === null || d === BAD) { reject(rec, `no readable "${col}" date`); return null; }
    return d;
  }
  function opt(rec, v, col) {
    const d = when(v[col]);
    if (d === BAD) { warn(rec, `"${col}" isn't a readable date: left empty`); return null; }
    return d;
  }
  function n(rec, v, col, whole = false) {
    let x = num(v[col]);
    if (x === BAD) { warn(rec, `"${col}" isn't a number: left empty`); return null; }
    if (whole && x !== null && !Number.isInteger(x)) { warn(rec, `"${col}" isn't a whole number: rounded`); x = Math.round(x); }
    return x;
  }
  function flag(rec, v, col) {
    const x = yes(v[col]);
    if (x === BAD) { warn(rec, `"${col}" isn't yes/no: left empty`); return null; }
    return x;
  }
  function json(rec, v, col) {
    if (v[col] === "") return null;
    let x;
    try { x = JSON.parse(v[col]); } catch { warn(rec, `"${col}" isn't readable JSON (cut short in the sheet?): kept as text`); return v[col]; }
    return lessons.inside(rec, v, col, x);
  }
  const drive = (id) => (id === "" ? null : `drive:${id}`);
  const U = (s) => String(s).toUpperCase();
  const content = (cells) => createHash("sha256").update(JSON.stringify(Object.values(cells))).digest("hex").slice(0, 32);
  const occ = new Map();
  function contentKey(tab, cells) { // the whole row plus how many times the same row came before
    const h = content(cells), k = `${tab}:${h}`, n0 = occ.get(k) || 0;
    occ.set(k, n0 + 1);
    return [h, n0];
  }
  function badClass(rec, cls, required = true) {
    if (cls === LOAD_CLASS) { reject(rec, `load-test class (${LOAD_CLASS})`); return true; }
    if (required && !cls) { reject(rec, "no class"); return true; }
    return false;
  }

  // =============== properties.json ===============
  const propRecs = [];
  const propRec = (entry) => { const r = { tab: "properties.json", row: entry, outcome: null, table: null, reason: null, src: hash(["properties.json", entry]) }; propRecs.push(r); return r; };
  let ownerUser = "";
  const propsGiven = !!props;
  if (props) {
    for (const k of Object.keys(props)) if (!PROPERTY_KEYS.includes(k)) reject(propRec(k), "not a property the platform imports");
    const accounts = Array.isArray(props.ACCOUNTS) ? props.ACCOUNTS : [];
    if (props.ACCOUNTS !== undefined && !Array.isArray(props.ACCOUNTS)) reject(propRec("ACCOUNTS"), "not a list");
    accounts.forEach((a, i) => {
      const r = propRec(`ACCOUNTS[${i}]`), u = cleanUser(a && a.u);
      if (!u) return reject(r, "no username");
      if (staffIds.has(u)) return reject(r, `username ${u} is already in the list`);
      const id = uid(school, "staff", "properties.json", u);
      staffIds.set(u, id);
      T("staff").set(id, { id, school_id: school, username: u, name: clean(a.name, 60) || u, email: String(a.e || "").trim().toLowerCase() || null,
        role: a.role === "teacher" ? "teacher" : a.role === "admin" ? "admin" : "leader" });
      r.outcome = "imported"; r.table = "staff";
    });
    if (props.OWNER_USER !== undefined) {
      const r = propRec("OWNER_USER"), u = cleanUser(props.OWNER_USER);
      ownerUser = u;
      if (!u) reject(r, "empty");
      else if (staffIds.has(u)) reject(r, "also in ACCOUNTS (Code.gs doesn't allow that)");
      else {
        const id = uid(school, "staff", "properties.json", u);
        staffIds.set(u, id);
        T("staff").set(id, { id, school_id: school, username: u, name: "Owner", email: null, role: "admin" }); // Code.gs's own name for the owner
        r.outcome = "imported"; r.table = "staff";
      }
    }
    // never saved, or unreadable: Code.gs uses its defaults, so those are brought in as if they had been saved (J, 23 Dec 2026)
    let P = props.PERMS;
    if (!P || typeof P !== "object") {
      if (P) reject(propRec("PERMS"), "couldn't be read (today's platform then acts as if the permissions page was never saved)");
      P = school === FIRST_SCHOOL ? FIRST_SCHOOL_PERMS : null;
      if (P) notes.push("properties.json has no saved permissions, so teachers get today's defaults for this school: \"students\" and \"set:gap\". If the permissions page has been saved, PERMS is missing from the file.");
    }
    if (P) {
      for (const [role, perms] of Object.entries(P.roles || {})) {
        for (const [perm, val] of Object.entries(perms || {})) {
          const r = propRec(`PERMS.roles.${role}.${perm}`);
          if (!["teacher", "leader"].includes(role)) { reject(r, "only teacher and leader roles take permissions"); continue; }
          put(r, "permissions", ["role", role, perm], { role, staff_id: null, permission: perm, allowed: !!val });
        }
      }
      for (const [user, perms] of Object.entries(P.people || {})) {
        for (const [perm, val] of Object.entries(perms || {})) {
          const r = propRec(`PERMS.people.${user}.${perm}`), sid = staffIds.get(cleanUser(user));
          if (!sid) { reject(r, "no staff account with that username"); continue; }
          put(r, "permissions", ["person", cleanUser(user), perm], { role: null, staff_id: sid, permission: perm, allowed: !!val });
        }
      }
    }
    for (const [cls, user] of Object.entries(props.CLASS_OWNERS || {})) {
      const r = propRec(`CLASS_OWNERS.${cls}`), sid = staffIds.get(cleanUser(user)), c = cleanCls(cls);
      if (!sid) { reject(r, "no staff account with that username"); continue; }
      if (!exp.tabs.Classes || !exp.tabs.Classes.rows.some((x) => cleanCls(x[0]) === c)) { reject(r, "class not in the Classes tab"); continue; }
      put(r, "class_staff", [c, cleanUser(user)], { class_id: classId(c), staff_id: sid });
    }
    const dropped = "\"70% answered\" is no longer used: the set number for each colour does that job (J, 24 Dec 2026)";
    for (const [key, value] of Object.entries(props.SETTINGS || {})) {
      if (key === "gapD") { reject(propRec(`SETTINGS.${key}`), dropped); continue; }
      put(propRec(`SETTINGS.${key}`), "settings", ["school", "", key], { scope: "school", class_id: null, staff_id: null, key, value });
    }
    for (const [cls, rules] of Object.entries(props.CLASS_RULES || {})) {
      const c = cleanCls(cls);
      for (const [key, value] of Object.entries(rules || {})) {
        const r = propRec(`CLASS_RULES.${cls}.${key}`);
        if (!c || c === LOAD_CLASS) { reject(r, "no class (or the load-test class)"); continue; }
        if (key === "gapD") { reject(r, dropped); continue; }
        put(r, "settings", ["class", c, key], { scope: "class", class_id: classId(c), staff_id: null, key, value });
      }
    }
    if (props.HOLIDAYS !== undefined) {
      put(propRec("HOLIDAYS"), "settings", ["school", "", "holidays"], { scope: "school", class_id: null, staff_id: null, key: "holidays", value: props.HOLIDAYS });
    }
    // the lessons on students' pages, which are also what their unit tests are made from (all its pieces joined into one list)
    if (props.LESSON_LINKS === undefined) notes.push("properties.json has no lesson list (LESSON_LINKS), so students have no unit tests until it does.");
    else if (!Array.isArray(props.LESSON_LINKS)) reject(propRec("LESSON_LINKS"), "not a list");
    else {
      const r = propRec("LESSON_LINKS"), value = props.LESSON_LINKS.map((x) => (x && typeof x === "object" ? { ...x, id: lessons.lesson(r, x.id) } : x));
      put(r, "settings", ["school", "", "lessons"], { scope: "school", class_id: null, staff_id: null, key: "lessons", value });
    }
  }

  // =============== students: Classes + Student history ===============
  const pairs = new Map(); // "CLS|namekey" -> [{ id, from, until }]
  const addPair = (cls, name, id, from, until) => {
    const k = `${cleanCls(cls)}|${nameKey(name)}`;
    const list = pairs.get(k) || [];
    list.push({ id, from, until });
    pairs.set(k, list);
  };
  const known = new Set();
  const classesRows = rowsOf("Classes");
  const histRows = rowsOf("Student history");
  // first pass: which Student IDs exist, and every class + name each has had
  for (const { v } of histRows) {
    const id = v["Student ID"].trim();
    if (!STUDENT_ID.test(id) || !v.Class || !v.Name) continue;
    known.add(id);
    const f = when(v.From), u = when(v.Until);
    addPair(v.Class, v.Name, id, f && f !== BAD ? f : null, u && u !== BAD ? u : null);
  }
  const currentIds = new Map(); // id -> { rec, cls, name, code }
  for (const { rec, v } of classesRows) {
    const cls = cleanCls(v.Class), name = cleanName(v.Name), id = v["Student ID"].trim();
    if (!v.Name || !cls || !name) { reject(rec, "class or name empty (Code.gs ignores these rows)"); continue; }
    if (badClass(rec, cls)) continue;
    if (!id) { reject(rec, "no Student ID yet (Code.gs gives one the next time the class lists are read)"); continue; }
    if (!STUDENT_ID.test(id)) { reject(rec, "Student ID isn't in Code.gs's format (s + 8 letters or numbers)"); continue; }
    if (currentIds.has(id)) { reject(rec, `Student ID already on row ${currentIds.get(id).rec.row}`); continue; }
    currentIds.set(id, { rec, cls, name, code: v["Book code"].trim().toLowerCase() });
    known.add(id);
    addPair(cls, name, id, null, null);
  }

  function resolve(cls, name, at) {
    const c = cleanCls(cls);
    if (!c || !cleanName(name)) return { reason: "no class or name" };
    let ids = [...new Set((pairs.get(`${c}|${nameKey(name)}`) || []).map((p) => p.id))];
    if (ids.length > 1 && at) {
      const fits = (pairs.get(`${c}|${nameKey(name)}`) || []).filter((p) => (!p.from || p.from <= at) && (!p.until || at <= p.until)).map((p) => p.id);
      const u = [...new Set(fits)];
      if (u.length === 1) ids = u;
    }
    if (!ids.length) return { reason: "student not found (no student has had this class and name)" };
    if (ids.length > 1) return { reason: "two students have had this class and name; can't tell which" };
    if (blocked.has(ids[0])) return { reason: `student not imported: ${blocked.get(ids[0])}` };
    return { id: ids[0] };
  }
  // tabs that also carry a Student ID (Mastery, Mastery evidence, Gap); Mastery writes "CLASS|name" when there was none
  function resolveWithId(v, at) {
    const id = v["Student ID"].trim();
    if (STUDENT_ID.test(id)) {
      if (!known.has(id)) return { reason: "Student ID not found" };
      if (blocked.has(id)) return { reason: `student not imported: ${blocked.get(id)}` };
      const p = resolve(v.Class, v.Name, at);
      if (p.id && p.id !== id) return { reason: "Student ID and class + name point to different students" };
      return { id };
    }
    return resolve(v.Class, v.Name, at);
  }
  // the student for a row, or rejects it
  function student(rec, cls, name, at) {
    const r = resolve(cls, name, at);
    if (!r.id) { reject(rec, r.reason); return null; }
    return r.id;
  }

  // students rows: current (Classes) and left (only in Student history)
  const codeOwner = new Map(); // a code may belong to one student only
  for (const [id, x] of currentIds) {
    if (blocked.has(id)) { reject(x.rec, `student not imported: ${blocked.get(id)}`); continue; }
    put(x.rec, "students", [], { id, name: x.name, email: null, left_at: null });
    if (x.code && codeOwner.has(x.code)) { warn(x.rec, `book code already used on row ${codeOwner.get(x.code)}: not kept for this student`); x.code = ""; }
    if (x.code) codeOwner.set(x.code, x.rec.row);
    if (x.code) {
      T("student_codes").set(uid(school, "student_codes", id), { id: uid(school, "student_codes", id), school_id: school, student_id: id, sign_in_code: x.code, parent_code: null });
      owner.set(`student_codes:${uid(school, "student_codes", id)}`, x.rec);
    }
    else warn(x.rec, "no book code: the student can't sign in until one is made");
  }
  const histByStudent = new Map();
  for (const { rec, v } of histRows) {
    const id = v["Student ID"].trim(), cls = cleanCls(v.Class), name = cleanName(v.Name);
    if (!STUDENT_ID.test(id)) { reject(rec, "Student ID isn't in Code.gs's format"); continue; }
    if (!cls || !name) { reject(rec, "class or name empty"); continue; }
    if (badClass(rec, cls)) continue;
    if (blocked.has(id)) { reject(rec, `student not imported: ${blocked.get(id)}`); continue; }
    const from = need(rec, v, "From");
    if (!from) continue;
    const until = opt(rec, v, "Until");
    if (until && until < from) { reject(rec, "Until is before From"); continue; }
    rec.at = from;
    put(rec, "enrolments", [id, cls, nameKey(name), from], { student_id: id, class_id: classId(cls), name_then: name, from_at: from, until_at: until });
    const list = histByStudent.get(id) || [];
    list.push({ rec, cls, name, from, until });
    histByStudent.set(id, list);
  }
  for (const [id, x] of currentIds) { // a current class with no open Student history row: enrolled from the start of the year
    if (blocked.has(id)) continue;
    const open = (histByStudent.get(id) || []).some((h) => h.cls === x.cls && nameKey(h.name) === nameKey(x.name) && !h.until);
    if (!open) {
      const eid = uid(school, "enrolments", "Classes", id, x.cls);
      T("enrolments").set(eid, { id: eid, school_id: school, student_id: id, class_id: classId(x.cls), name_then: x.name, from_at: yearStart, until_at: null });
      owner.set(`enrolments:${eid}`, x.rec);
      warn(x.rec, "no open Student history row for this class: enrolled from 1 September");
    }
  }
  for (const [id, list] of histByStudent) { // students who have left: only in Student history
    if (currentIds.has(id)) continue;
    const last = list.slice().sort((a, b) => (a.from < b.from ? -1 : 1)).pop();
    const leftAt = list.map((h) => h.until || h.from).sort().pop();
    if (list.some((h) => !h.until)) warn(last.rec, "student isn't in Classes but has an open Student history row: marked as left");
    T("students").set(id, { id, school_id: school, name: last.name, email: null, left_at: leftAt });
  }
  const studentRow = (id) => T("students").get(id);

  // =============== Students tab and Gap targets: groups, parent code, email, level, gap_level ===============
  const extras = new Map();
  for (const { rec, v } of rowsOf("Students")) {
    const cls = cleanCls(v.Class);
    if (!v.Name) { reject(rec, "class or name empty (Code.gs ignores these rows)"); continue; }
    if (badClass(rec, cls)) continue;
    const id = student(rec, v.Class, v.Name, null);
    if (!id) continue;
    if (extras.has(id)) reject(extras.get(id).rec, `replaced by row ${rec.row} (a later row for the same student)`);
    let level = null;
    if (v.Level !== "" && !Number.isNaN(+v.Level)) {
      const x = +v.Level;
      if (Number.isInteger(x) && x >= 0 && x <= 3) level = x;
      else warn(rec, "Level isn't a whole number from 0 to 3: not imported");
    }
    extras.set(id, { rec, groups: v.Groups.split(",").map((g) => clean(g, 20)).filter(Boolean), pcode: v["Parent code"].trim().toLowerCase(), email: v.Email.trim().toLowerCase(), level });
    rec.outcome = "imported"; rec.table = "students"; rec.reason = null;
  }
  for (const [id, x] of extras) {
    const s = studentRow(id);
    s.email = x.email || null;
    for (const g of [...new Set(x.groups)]) {
      const gid = uid(school, "student_groups", id, g);
      T("student_groups").set(gid, { id: gid, school_id: school, student_id: id, group_name: g, set_by_staff_id: null, set_by_label: null });
      owner.set(`student_groups:${gid}`, x.rec);
    }
    if (x.pcode && codeOwner.has(x.pcode)) { warn(x.rec, "parent code is already another code: not kept"); x.pcode = ""; }
    if (x.pcode) {
      codeOwner.set(x.pcode, `Students row ${x.rec.row}`);
      const code = T("student_codes").get(uid(school, "student_codes", id));
      if (code) code.parent_code = x.pcode;
      else warn(x.rec, "parent code not kept: the student has no book code");
    }
  }
  const targets = new Map();
  for (const { rec, v } of rowsOf("Gap targets")) {
    const cls = cleanCls(v.Class);
    if (badClass(rec, cls)) continue;
    const id = student(rec, v.Class, v.Name, null);
    if (!id) continue;
    if (targets.has(id)) reject(targets.get(id).rec, `replaced by row ${rec.row} (a later row for the same student)`);
    let t = Math.max(0, Math.min(2, +v.Target || 0)); // as Code.gs reads it
    if (!["0", "1", "2"].includes(v.Target.trim())) { t = Math.round(t); warn(rec, `Target isn't 0, 1 or 2: read as Code.gs reads it (${t})`); }
    targets.set(id, { rec, v, target: t, at: opt(rec, v, "Updated"), by: by(v.By) });
  }

  // two independent settings per student (J, 21 Dec 2026), for maths; they never conflict. Every student gets a row, so one
  // that's blank again in a later export is blank here too
  //   level (0-3): the Students tab "Level", as stored; blank = the class's level (left empty)
  //   gap_level (0-3): Gap targets "Target" + 1; no row = 2 (Expected)
  const levels = { level: { set: 0, classLevel: 0 }, gapLevel: { fromTargets: 0, expectedByDefault: 0 } };
  const levelsOf = new Map();
  for (const s of T("students").values()) {
    const row = { id: uid(school, "student_levels", s.id, SUBJECT), school_id: school, student_id: s.id, subject: SUBJECT, level: extras.get(s.id)?.level ?? null, level_set_by_staff_id: null, level_set_by_label: null, level_set_at: null,
      gap_level: 2, gap_level_set_by_staff_id: null, gap_level_set_by_label: null, gap_level_set_at: null };
    T("student_levels").set(row.id, row);
    levelsOf.set(s.id, row);
  }
  for (const [id, g] of targets) {
    Object.assign(levelsOf.get(id), { gap_level: g.target + 1, gap_level_set_by_staff_id: g.by.staff, gap_level_set_by_label: g.by.label, gap_level_set_at: g.at });
    g.rec.outcome = "imported"; g.rec.table = "student_levels"; g.rec.reason = null;
  }
  for (const s of levelsOf.values()) {
    s.level === null ? levels.level.classLevel++ : levels.level.set++;
    targets.has(s.student_id) ? levels.gapLevel.fromTargets++ : levels.gapLevel.expectedByDefault++;
  }

  // =============== everything else ===============
  const retire = new Set(cfg.retire);
  // a row of a feature on the retire list: counted always; archived when the feature is retired
  function putOrRetire(rec, feature, table, key, row, link) {
    retireCounts[feature]++;
    if (retire.has(feature)) return archive(rec, key, link, `retired: ${feature}`);
    return put(rec, table, key, row);
  }
  const studentRowsCommon = (rec, v, nameCol, at) => { // class + student for a row about a student
    const cls = cleanCls(v.Class);
    if (badClass(rec, cls)) return null;
    const id = student(rec, v.Class, v[nameCol], at);
    if (!id) return null;
    return { id, cls, class_id: classId(cls) };
  };

  // Books -> handins
  const drafts = new Map();
  for (const { rec, v } of rowsOf("Books")) {
    const at = need(rec, v, "Handed in"); if (!at) continue; rec.at = at;
    if (!v.File) { reject(rec, "no File (Code.gs ignores these rows)"); continue; }
    if (!v.Lesson) { reject(rec, "no lesson"); continue; }
    const s = studentRowsCommon(rec, v, "Name", at); if (!s) continue;
    const draft = /^In progress/.test(v.Summary);
    const stats = json(rec, v, "Progress"), from = handedInFrom(stats);
    const row = put(rec, "handins", [v.File], { student_id: s.id, class_id: s.class_id, lesson_id: v.Lesson, unit: txt(v.Unit), unit_title: txt(v["Unit title"]),
      lesson_title: txt(v["Lesson title"]), draft, summary: txt(v.Summary), stats, results: null, book_path: drive(v.File), handed_in_at: at, version: from.version, page_version: from.version, seen: from.seen });
    if (draft && row) {
      const k = `${s.id}|${U(v.Lesson)}`, was = drafts.get(k);
      if (was && was.row.id === row.id) drafts.set(k, { rec, row }); // the same file twice: the later row already replaced it
      else if (was) {
        const [keep, drop] = was.row.handed_in_at >= at ? [was, { rec, row }] : [{ rec, row }, was];
        T("handins").delete(drop.row.id);
        reject(drop.rec, `older in-progress copy of the same lesson (row ${keep.rec.row} is kept)`);
        drafts.set(k, keep);
      } else drafts.set(k, { rec, row });
    }
  }
  // Results -> the latest hand-in's results; no hand-in -> archive
  const latest = new Map();
  for (const h of T("handins").values()) {
    if (h.draft) continue;
    const k = `${h.student_id}|${U(h.lesson_id)}`;
    if (!latest.has(k) || latest.get(k).handed_in_at < h.handed_in_at) latest.set(k, h);
  }
  const resultsSeen = new Map();
  for (const { rec, v } of rowsOf("Results")) {
    const at = need(rec, v, "Time"); if (!at) continue; rec.at = at;
    if (!v.Lesson) { reject(rec, "no lesson"); continue; }
    const s = studentRowsCommon(rec, v, "Name", at); if (!s) continue;
    const k = `${s.id}|${U(v.Lesson)}`;
    if (resultsSeen.has(k)) {
      const p = resultsSeen.get(k);
      reject(p, `replaced by row ${rec.row} (a later row for the same thing)`);
      if (p.outcome === "rejected" && T("archive").has(uid(school, "archive", "Results", k))) T("archive").delete(uid(school, "archive", "Results", k));
    }
    resultsSeen.set(k, rec);
    const data = json(rec, v, "Data"), h = latest.get(k);
    if (h) { h.results = data; rec.outcome = "imported"; rec.table = "handins"; rec.reason = null; }
    else archive(rec, [k], { student_id: s.id, class_id: s.class_id, cells: v }, "no hand-in to attach it to");
  }

  for (const { rec, v } of rowsOf("Set lessons")) {
    const at = need(rec, v, "Set"); if (!at) continue; rec.at = at;
    const cls = cleanCls(v.Class); if (badClass(rec, cls)) continue;
    if (!v.Lesson) { reject(rec, "no lesson"); continue; }
    const b = by(v["Set by"]);
    put(rec, "set_lessons", [v.ID], { class_id: classId(cls), lesson_id: v.Lesson, lesson_title: txt(v["Lesson title"]), unit: txt(v.Unit), due: opt(rec, v, "Due"),
      set_by_staff_id: b.staff, set_by_label: b.label, set_at: at });
  }
  for (const { rec, v } of rowsOf("Excused")) {
    const at = need(rec, v, "At"); if (!at) continue; rec.at = at;
    if (!v.Lesson) { reject(rec, "no lesson"); continue; }
    const s = studentRowsCommon(rec, v, "Name", at); if (!s) continue;
    const b = by(v.By);
    put(rec, "excused", [s.id, U(v.Lesson)], { student_id: s.id, lesson_id: v.Lesson, by_staff_id: b.staff, by_label: b.label, at });
  }
  for (const { rec, v } of rowsOf("Marks")) {
    const at = need(rec, v, "At"); if (!at) continue; rec.at = at;
    if (!v.Lesson || !v.Question) { reject(rec, "no lesson or question"); continue; }
    const verdict = num(v.Verdict);
    if (verdict !== 0 && verdict !== 1) { reject(rec, "Verdict isn't 1 or 0"); continue; }
    const s = studentRowsCommon(rec, v, "Name", at); if (!s) continue;
    const b = by(v.By);
    put(rec, "marks", [s.id, U(v.Lesson), v.Question], { student_id: s.id, class_id: s.class_id, lesson_id: v.Lesson, question: v.Question, verdict, by_staff_id: b.staff, by_label: b.label, at });
  }
  for (const { rec, v } of rowsOf("Taught")) {
    const at = need(rec, v, "Time"); if (!at) continue; rec.at = at;
    const cls = cleanCls(v.Class); if (badClass(rec, cls)) continue;
    if (!v.Lesson) { reject(rec, "no lesson"); continue; }
    put(rec, "taught", contentKey(rec.tab, v), { class_id: classId(cls), lesson_id: v.Lesson, at });
  }
  // lessons marked "Don't count it" (unsetLesson in Code.gs, for a lesson that counted by itself). The report lists each one for J to
  // check: some may have been pressed for a lesson that really was taught (J, 1 Jan 2027)
  const dismissed = [];
  for (const { rec, v } of rowsOf("Not counted")) {
    const at = need(rec, v, "Time"); if (!at) continue; rec.at = at;
    const cls = cleanCls(v.Class); if (badClass(rec, cls)) continue;
    if (!v.Lesson) { reject(rec, "no lesson"); continue; }
    const b = by(v.By), row = put(rec, "not_counted", contentKey(rec.tab, v), { class_id: classId(cls), lesson_id: v.Lesson, by_staff_id: b.staff, by_label: b.label, at });
    dismissed.push({ row: rec.row, id: row.id, cls, lesson: v.Lesson, called: rec.called, at: new Date(at).toISOString(), by: b.staff ? cleanUser(v.By) : b.label });
  }
  // set for the class as well: before it was pressed, pressing it did nothing; since then, it's a set lesson that hasn't been taught yet
  // until something says so (due.js in platform/auth). Noticed live since counts on a later day, or any time after it was set (J, 1 Jan 2027, sixth round)
  for (const x of dismissed) {
    const times = (table, when) => [...(tables[table]?.values() || [])].filter((y) => y.class_id === classId(x.cls) && y.lesson_id === x.lesson).map((y) => new Date(y[when]).toISOString()).sort();
    const sets = times("set_lessons", "set_at"), day = (at) => dayOf(Date.parse(at));
    x.setBefore = sets.findLast((at) => at <= x.at) || null; x.setSince = sets.find((at) => at > x.at) || null;
    x.noticedSince = times("taught", "at").find((at) => day(at) > day(x.at) || (x.setSince && at >= x.setSince)) || null;
  }
  for (const { rec, v } of rowsOf("Redo")) {
    const at = need(rec, v, "Set"); if (!at) continue; rec.at = at;
    if (!v.Lesson) { reject(rec, "no lesson"); continue; }
    const s = studentRowsCommon(rec, v, "Name", at); if (!s) continue;
    const b = by(v["Set by"]);
    const row = { student_id: s.id, class_id: s.class_id, lesson_id: v.Lesson, lesson_title: txt(v["Lesson title"]), parts: String(v.Parts || "all").split(",").filter(Boolean),
      question_names: json(rec, v, "Question names"), note: txt(v.Note), status: txt(v.Status), set_by_staff_id: b.staff, set_by_label: b.label, set_at: at, done_at: opt(rec, v, "Done") };
    if (v["Set by"] === "auto" || v["Set by"] === "auto:wrong") putOrRetire(rec, "daily-auto-set", "redo", [v.ID], row, { student_id: s.id, class_id: s.class_id, cells: v });
    else put(rec, "redo", [v.ID], row);
  }
  for (const { rec, v } of rowsOf("Tags")) {
    const at = need(rec, v, "When"); if (!at) continue; rec.at = at;
    if (!v.Lesson) { reject(rec, "no lesson"); continue; }
    const s = studentRowsCommon(rec, v, "Student", at); if (!s) continue;
    const b = by(v.By);
    put(rec, "tags", v.Id ? [v.Id] : ["no id", ...contentKey(rec.tab, v)], { student_id: s.id, class_id: s.class_id, lesson_id: v.Lesson, question: txt(v.Question), answer: txt(v.Answer),
      misconception: txt(v.Misconception), why: txt(v.Why), status: txt(v.Status), by_staff_id: b.staff, by_label: b.label, at, done_at: opt(rec, v, "Done") });
  }
  for (const { rec, v } of rowsOf("Question feedback")) {
    const at = need(rec, v, "Time"); if (!at) continue; rec.at = at;
    if (!v.Lesson || !v.Kind) { reject(rec, "no lesson or kind"); continue; }
    const s = studentRowsCommon(rec, v, "Name", at); if (!s) continue;
    const b = by(v.By), key = v.Id ? [v.Id] : ["no id", ...contentKey(rec.tab, v)];
    const row = { student_id: s.id, class_id: s.class_id, lesson_id: v.Lesson, chapter: txt(v.Chapter), question_key: txt(v.Key), kind: v.Kind, text: txt(v.Text), ink: txt(v.Ink),
      status: txt(v.Status), question: txt(v.Question), answer: txt(v.Answer), by_staff_id: b.staff, by_label: b.label, at };
    const link = { student_id: s.id, class_id: s.class_id, cells: v };
    if (["fix", "fixans", "fixmark"].includes(v.Kind)) putOrRetire(rec, "fix-my-mistakes", "question_feedback", key, row, link);
    else if (v.Kind === "skip") putOrRetire(rec, "skip-requests", "question_feedback", key, row, link);
    else put(rec, "question_feedback", key, row);
  }
  for (const { rec, v } of rowsOf("Stuck")) {
    const at = need(rec, v, "Flagged"); if (!at) continue; rec.at = at;
    if (!v.Lesson) { reject(rec, "no lesson"); continue; }
    const s = studentRowsCommon(rec, v, "Name", at); if (!s) continue;
    put(rec, "stuck", [v.ID], { student_id: s.id, class_id: s.class_id, lesson_id: v.Lesson, question: txt(v.Question), question_key: txt(v["Question key"]),
      wrong_in_a_row: n(rec, v, "Wrong in a row", true), status: txt(v.Status), flagged_at: at, seen_at: opt(rec, v, "Seen") });
  }
  const noteIds = new Map();
  for (const { rec, v } of rowsOf("Notes")) {
    const at = need(rec, v, "Sent"); if (!at) continue; rec.at = at;
    const cls = cleanCls(v.Class); if (badClass(rec, cls)) continue;
    if (!v.Note) { reject(rec, "empty note"); continue; }
    const who = v["Name (empty = whole class)"];
    let sid = null;
    if (who) { sid = student(rec, v.Class, who, at); if (!sid) continue; }
    const row = put(rec, "notes", [v.ID], { class_id: classId(cls), student_id: sid, lesson_id: txt(v.Lesson), text: v.Note, needs_answer: !!flag(rec, v, "Needs an answer"),
      sent_by_staff_id: null, sent_by_label: null, sent_at: at });
    if (row) noteIds.set(v.ID, row.id);
  }
  for (const { rec, v } of rowsOf("Note replies")) {
    const nid = noteIds.get(v["Note ID"]);
    if (!nid) { reject(rec, "its note isn't in the Notes tab (deleted in today's app)"); continue; }
    const s = studentRowsCommon(rec, v, "Name", null); if (!s) continue;
    rec.at = opt(rec, v, "Answered") || opt(rec, v, "Seen");
    put(rec, "note_replies", [nid, s.id], { note_id: nid, student_id: s.id, answer: txt(v.Answer), answered_at: opt(rec, v, "Answered"), seen_at: opt(rec, v, "Seen"),
      opened_before: opt(rec, v, "Answered") }); // it counts as already opened (J, 31 Dec 2026)
  }
  for (const { rec, v } of rowsOf("Book questions")) {
    const at = need(rec, v, "Submitted"); if (!at) continue; rec.at = at;
    if (!v.Lesson) { reject(rec, "no lesson"); continue; }
    const s = studentRowsCommon(rec, v, "Name", at); if (!s) continue;
    putOrRetire(rec, "book-questions", "book_questions", [v.ID], { student_id: s.id, class_id: s.class_id, lesson_id: v.Lesson, attempt: n(rec, v, "Attempt", true),
      question_id: txt(v["Question ID"]), question: txt(v.Question), model_answer: txt(v["Model answer"]), final_answer: txt(v["Final answer"]), auto_check: txt(v["Auto check"]),
      handwriting_path: drive(v["Handwriting file"]), status: txt(v.Status), feedback: txt(v.Feedback), marked_at: opt(rec, v, "Marked"), submitted_at: at },
    { student_id: s.id, class_id: s.class_id, cells: v });
  }
  for (const { rec, v } of rowsOf("Revision")) {
    const at = need(rec, v, "When"); if (!at) continue; rec.at = at;
    if (!v.Lesson || !v.Question) { reject(rec, "no lesson or question"); continue; }
    const s = studentRowsCommon(rec, v, "Student", at); if (!s) continue;
    put(rec, "revision", [s.id, U(v.Lesson), v.Question], { student_id: s.id, class_id: s.class_id, unit: txt(v.Unit), lesson_id: v.Lesson, question: v.Question, status: txt(v.Status), at });
  }
  for (const { rec, v } of rowsOf("Do Now sets")) {
    const at = need(rec, v, "Made"); if (!at) continue; rec.at = at;
    const cls = cleanCls(v.Class); if (badClass(rec, cls)) continue;
    if (!v.Lesson) { reject(rec, "no lesson"); continue; }
    if (v.Mode && !["spaced", "mistakes", "mix"].includes(v.Mode)) { reject(rec, "unknown kind of Do Now"); continue; }
    const questions = json(rec, v, "Questions"); // cut short: the lesson's own four, as today
    put(rec, "do_now_sets", [cls, U(v.Lesson)], { class_id: classId(cls), lesson_id: U(v.Lesson), mode: v.Mode || "spaced", questions: Array.isArray(questions) ? questions : [], made_at: at, checked_at: opt(rec, v, "Checked") });
  }
  for (const { rec, v } of rowsOf("Do Now cycle")) {
    const cls = cleanCls(v.Class); if (badClass(rec, cls)) continue;
    if (!v.Question) { reject(rec, "no question"); continue; }
    if (v.Status && !["Showing", "Checking", "Resting", "Secured", "Done", "Reteach"].includes(v.Status)) { reject(rec, "unknown status"); continue; }
    rec.at = opt(rec, v, "Updated");
    put(rec, "do_now_cycle", [cls, v.Question], { class_id: classId(cls), question: v.Question, lesson_title: txt(v["Lesson title"]), which_question: txt(v["Which question"]),
      status: txt(v.Status), times_shown: n(rec, v, "Times shown", true) ?? 0, last_shown: opt(rec, v, "Last shown"), last_pct_wrong: n(rec, v, "Last % wrong first time"),
      next_check: opt(rec, v, "Next check"), updated_at: rec.at });
  }
  for (const { rec, v } of rowsOf("Errors")) {
    const at = need(rec, v, "Time"); if (!at) continue; rec.at = at;
    let staff_id = null;
    if (v.Who) {
      const u = cleanUser(v.Who);
      if (staffIds.has(u)) staff_id = staffIds.get(u);
      else warn(rec, "\"Who\" matches no staff account: kept with no link (the text isn't kept)");
    }
    put(rec, "errors", contentKey(rec.tab, v), { place: txt(v.Where), version: txt(v.Version), message: txt(v.Message), detail: txt(v.Detail), student_id: null, staff_id, device: txt(v.Device), at });
  }
  for (const [tab, outcome] of [["Unit tests", "finished"], ["Test voids", "stopped"]]) {
    for (const { rec, v } of rowsOf(tab)) {
      const end = need(rec, v, outcome === "finished" ? "Finished" : "Stopped"); if (!end) continue; rec.at = end;
      if (!v.Unit) { reject(rec, "no unit"); continue; }
      const s = studentRowsCommon(rec, v, "Name", end); if (!s) continue;
      const common = { student_id: s.id, class_id: s.class_id, unit: U(v.Unit), unit_name: txt(v["Unit name"]), outcome, seconds: n(rec, v, "Seconds", true), ended_at: end };
      if (outcome === "finished") {
        put(rec, "unit_tests", [v.ID], { ...common, attempt: n(rec, v, "Attempt", true), score: n(rec, v, "Score"), out_of: n(rec, v, "Out of"),
          score_at_time_limit: n(rec, v, "Score at the time limit"), calculator: flag(rec, v, "Calculator"), details: json(rec, v, "Details"), steps: json(rec, v, "Steps"),
          why_stopped: null, reached: null, answered: null, started_at: null });
      } else {
        put(rec, "unit_tests", [v.ID], { ...common, attempt: null, score: null, out_of: null, score_at_time_limit: null, calculator: null,
          details: v.Questions === "" ? null : { questions: n(rec, v, "Questions", true) }, steps: null,
          why_stopped: txt(v.Why), reached: n(rec, v, "Got to question", true), answered: n(rec, v, "Answered", true), started_at: opt(rec, v, "Started") });
      }
    }
  }
  for (const { rec, v } of rowsOf("Sign-ins")) {
    const at = need(rec, v, "When"); if (!at) continue; rec.at = at;
    const s = studentRowsCommon(rec, v, "Name", at); if (!s) continue;
    put(rec, "sign_ins", contentKey(rec.tab, v), { student_id: s.id, class_id: s.class_id, what: txt(v.What), lesson_id: txt(v.Lesson), minutes: n(rec, v, "Minutes", true), at });
  }
  for (const { rec, v } of rowsOf("Leaving lessons")) {
    const at = need(rec, v, "Left"); if (!at) continue; rec.at = at;
    const s = studentRowsCommon(rec, v, "Name", at); if (!s) continue;
    put(rec, "leaving_lessons", contentKey(rec.tab, v), { student_id: s.id, class_id: s.class_id, lesson_id: txt(v.Lesson), section: txt(v.Section), kind: txt(v.Kind),
      seconds: n(rec, v, "Seconds", true), question: txt(v.Question), window_narrowed: flag(rec, v, "Window narrowed"), left_at: at, back_at: opt(rec, v, "Back") });
  }
  const idTab = (rec, v, at) => {
    const cls = cleanCls(v.Class);
    if (cls === LOAD_CLASS) { reject(rec, `load-test class (${LOAD_CLASS})`); return null; }
    const r = resolveWithId(v, at);
    if (!r.id) { reject(rec, r.reason); return null; }
    return { id: r.id, class_id: cls ? classId(cls) : null };
  };
  const marked = new Map(); // the exit tickets a teacher marked
  for (const { rec, v } of rowsOf("Mastery evidence")) {
    const at = need(rec, v, "When"); if (!at) continue; rec.at = at;
    if (!v.Objective) { reject(rec, "no objective"); continue; }
    const s = idTab(rec, v, at); if (!s) continue;
    const b = by(v.By);
    if (/^Marked by the teacher/.test(v.Detail)) {
      const k = `${s.id}|${v.Objective}|${v.Ref}`;
      marked.set(k, [...(marked.get(k) || []), Date.parse(at)]);
    }
    put(rec, "mastery_evidence", contentKey(rec.tab, v), { student_id: s.id, class_id: s.class_id, objective: v.Objective, source: txt(v.Source), got_right: n(rec, v, "Right"),
      out_of: n(rec, v, "Out of"), ref: txt(v.Ref), detail: txt(v.Detail), by_staff_id: b.staff, by_label: b.label, at });
  }
  for (const { rec, v } of rowsOf("Mastery")) {
    if (!v.Objective) { reject(rec, "no objective"); continue; }
    rec.at = opt(rec, v, "Updated");
    const s = idTab(rec, v, rec.at); if (!s) continue;
    put(rec, "mastery", [s.id, v.Objective], { student_id: s.id, objective: v.Objective, title: txt(v.Title), status: txt(v.Status), score: n(rec, v, "Score"),
      flagged_at: opt(rec, v, "Flagged"), due: opt(rec, v, "Due"), state: noteTeacherMarks(json(rec, v, "State"), s.id, v.Objective, marked), updated_at: rec.at });
  }
  const noYear = [...T("classes").values()].filter((c) => !c.year_group).map((c) => c.name).sort();
  if (noYear.length) notes.push(`${noYear.length} class(es) have no year in their name, so their year group and key stage are left empty. Fill them in after the import: ${noYear.join(", ")}.`);
  let hidden = 0, unfinished = 0;
  for (const { rec, v } of rowsOf("Gap")) {
    if (!v.Objective) { reject(rec, "no objective"); continue; }
    rec.at = opt(rec, v, "Updated");
    const s = idTab(rec, v, rec.at); if (!s) continue;
    if (v.Level !== "" && !GAP_LV.includes(v.Level)) warn(rec, "Level isn't Emerging, Expected or Exceeding: left empty");
    const gapLevel = levelsOf.get(s.id)?.gap_level ?? 2, listed = flag(rec, v, "In");
    const row = gapRow({ listed, level: v.Level, reasons: v.Reasons, state: json(rec, v, "State"), updated: rec.at ? Date.parse(rec.at) : null }, { gapLevel, hasQuestions: gapTopics.has(v.Objective) });
    if (row.waiting) hidden++;
    if (listed && gapLevel && !row.cleared_at && n(rec, v, "Reached", true) >= gapLevel) unfinished++;
    put(rec, "gap", [s.id, v.Objective], { student_id: s.id, objective: v.Objective, ...row, updated_at: rec.at });
  }
  if (hidden) notes.push(`${hidden} Mind the Gap topic(s) have no questions in the database yet, so students won't see them. Load them with scripts/gap_banks.js.`);
  if (unfinished) notes.push(`${unfinished} Mind the Gap topic(s) counted as reached without 5 in a row. They now need finishing: tell students at the switch-over (J, 25 Dec 2026).`);

  // Company actions -> company_log (written under the run's company opening); a student named in the details is linked
  for (const { rec, v } of rowsOf("Company actions")) {
    const at = need(rec, v, "When"); if (!at) continue; rec.at = at;
    if (!v.Request) { reject(rec, "no request"); continue; }
    let student_id = null;
    const bits = Object.fromEntries(v.Details.split("; ").map((b) => { const i = b.indexOf(": "); return i < 0 ? [b, ""] : [b.slice(0, i), b.slice(i + 2)]; }));
    if (bits.name) {
      const r = resolve(bits.cls || "", bits.name, at);
      if (r.id) student_id = r.id;
      else warn(rec, "names a student who can't be linked: the entry won't be removed if that student is deleted");
    }
    const id = uid(school, "company_log", rec.tab, ...contentKey(rec.tab, v));
    companyLog.set(id, { id, school_id: school, company_user_id: null, access_id: null, student_id, table_name: null, row_id: null, action: v.Request, details: txt(v.Details), result: txt(v.Result), at });
    rec.outcome = "imported"; rec.table = "company_log";
  }

  // the older Hand-in log (optional, its own file) -> archive
  if (handinLog) {
    let header = handinLog.header.slice();
    while (header.length && header[header.length - 1] === "") header.pop();
    if (header.join("|") !== HANDIN_LOG.join("|")) throw new StopError(`The Hand-in log's columns aren't the ones Code.gs writes.\n  Found:    ${header.join(" | ")}\n  Expected: ${HANDIN_LOG.join(" | ")}`);
    handinLog.rows.forEach((cells, i) => {
      const rec = { tab: "Hand-in log", row: i + 2, outcome: null, table: null, reason: null, at: null, src: sourceOf("Hand-in log", null, cells) };
      recs.push(rec);
      if (cells.every((c) => c === "")) return reject(rec, "blank row");
      const v = Object.fromEntries(HANDIN_LOG.map((h, j) => [h, cells[j] ?? ""]));
      lessons.rename(rec, v);
      const at = need(rec, v, "Time"); if (!at) return; rec.at = at;
      const cls = cleanCls(v.Class); if (badClass(rec, cls)) return;
      const id = student(rec, v.Class, v.Name, at); if (!id) return;
      archive(rec, contentKey(rec.tab, v), { student_id: id, class_id: classId(cls), cells: v }, "the older Hand-in log has no table of its own");
    });
  }

  // tabs Code.gs doesn't write: every row listed
  for (const [tab, t] of Object.entries(exp.tabs)) {
    if (TABS[tab]) continue;
    t.rows.forEach((cells, i) => {
      const rec = { tab, row: i + 2, outcome: null, table: null, reason: null, at: null, src: sourceOf(tab, null, cells) };
      recs.push(rec);
      reject(rec, cells.every((c) => c === "") ? "blank row" : "not a tab Code.gs writes");
    });
    notes.push(`"${tab}" isn't a tab Code.gs writes: its ${t.rows.length} row(s) are listed as rejected.`);
  }

  const why = lessons.stop();
  if (why) throw new StopError(why);

  // ----- the counts must add up -----
  const allRecs = [...recs, ...propRecs];
  const missing = allRecs.filter((r) => !r.outcome);
  if (missing.length) throw new StopError(`Internal check failed: ${missing.length} row(s) have no outcome (first: ${missing[0].tab} row ${missing[0].row})`);
  const tabCounts = {};
  for (const r of recs) {
    const t = tabCounts[r.tab] || (tabCounts[r.tab] = { source: 0, imported: 0, archived: 0, rejected: 0, into: {} });
    t.source++;
    t[r.outcome]++;
    if (r.outcome === "imported") t.into[r.table] = (t.into[r.table] || 0) + 1;
  }
  for (const [tab, t] of Object.entries(exp.tabs)) {
    const c = tabCounts[tab] || (tabCounts[tab] = { source: 0, imported: 0, archived: 0, rejected: 0, into: {} });
    if (c.source !== t.rows.length) throw new StopError(`"${tab}": ${t.rows.length} rows in the export but ${c.source} accounted for`);
    if (c.imported + c.archived + c.rejected !== c.source) throw new StopError(`"${tab}": imported + archived + rejected doesn't add up`);
  }
  if (handinLog && tabCounts["Hand-in log"] && tabCounts["Hand-in log"].source !== handinLog.rows.length) throw new StopError("Hand-in log: rows don't add up");
  for (const tab of Object.keys(TABS)) if (!exp.tabs[tab]) tabCounts[tab] = { source: 0, imported: 0, archived: 0, rejected: 0, into: {}, notInExport: true };
  const propCounts = { entries: propRecs.length, imported: propRecs.filter((r) => r.outcome === "imported").length, rejected: propRecs.filter((r) => r.outcome === "rejected").length };

  // where each row came from: an earlier import's row whose sheet row is still here but rejected is kept (J, 21 Dec 2026)
  for (const [t, m] of Object.entries(tables)) {
    if (NOT_SOURCED.has(t)) continue;
    for (const [id, row] of m) {
      const rec = owner.get(`${t}:${id}`);
      if (!rec || !rec.src) throw new StopError(`Internal check failed: ${t} row ${id} has no source row`);
      const sid = uid(school, "import_sources", t, id);
      T("import_sources").set(sid, { id: sid, school_id: school, table_name: t, row_id: id, source: rec.src, student_id: row.student_id || null });
    }
  }
  const landed = new Set(allRecs.filter((r) => r.outcome !== "rejected" || SUPERSEDED.test(r.reason)).map((r) => r.src));
  const keepSources = new Map(); // source -> the rejected sheet rows it stands for
  for (const r of allRecs) {
    if (r.outcome !== "rejected" || SUPERSEDED.test(r.reason) || landed.has(r.src)) continue;
    (keepSources.get(r.src) || keepSources.set(r.src, []).get(r.src)).push({ tab: r.tab, row: r.row, reason: r.reason });
  }

  // rows dated before the academic year (classes are put in it)
  const early = {};
  for (const r of recs) if (r.outcome !== "rejected" && r.at && r.at < yearStart) early[r.tab] = (early[r.tab] || 0) + 1;

  return {
    config: cfg, tables, companyLog, recs, propRecs, tabCounts, propCounts, warnings, notes, levels, retireCounts, dismissed,
    archiveSources: [...archiveSources], propsGiven, handinLogGiven: !!handinLog, early, ownerUser, keepSources,
    rejected: allRecs.filter((r) => r.outcome === "rejected").map((r) => ({ tab: r.tab, row: r.row, reason: r.reason })),
    archived: allRecs.filter((r) => r.outcome === "archived").map((r) => ({ tab: r.tab, row: r.row, reason: r.reason || "no table of its own" })),
  };
}
