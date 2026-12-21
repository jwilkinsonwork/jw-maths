// Build step 2: the importer's two open decisions as settings (level rule, retire list), each on its own made-up school.
// The fixture's levels: Bea Students Level 2 + Gap target 1; Eli Level 3 + target 0; Cal no Level + target 2.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb, count } from "./helpers.js";
import { runImport } from "../import/importer.js";
import { baseTabs, asSchool, zipTabs, propsBuf, handinLogBuf } from "./fixtures/export.js";

let db;
before(async () => { db = await setupDb(); });
after(async () => db && db.teardown());

// school "test<x>" gets the fixture with its own Student IDs (s<x>0000001 ...)
const run = (x, config, o = {}) => runImport({
  app: db.app, company: db.company, school: `test${x}`, exportBuf: zipTabs(o.tabs || asSchool(baseTabs(), x)),
  propertiesBuf: propsBuf(), handinLogBuf: handinLogBuf(), config, newSchoolName: `Test School ${x.toUpperCase()}`,
  brakeOverride: o.brakeOverride === undefined ? null : o.brakeOverride,
});
const levels = async (x) => Object.fromEntries((await db.admin.query(
  "select id, level from students where school_id = $1 and id = any($2)", [`test${x}`, [1, 2, 4].map((n) => `s${x}000000${n}`)])).rows
  .map((s) => [{ 1: "bea", 2: "cal", 4: "eli" }[s.id.slice(-1)], s.level]));
const listed = (r) => r.level.listed.map((l) => `${l.student_id.slice(-1)} ${l.why}`).sort();
const gapArchived = (x) => count(db.admin, "select count(*) as n from archive where school_id = $1 and source = 'Gap targets'", [`test${x}`]);
const MAP = { 1: 0, 2: 1, 3: 2 }; // an example only: J hasn't agreed which Level each Gap target means

test("level, list (the default) with a levelMap: what agrees is imported, the rest is listed and left blank", async () => {
  const r = await run("e", { levelMap: MAP });
  assert.equal(r.outcome, "saved", r.stop);
  assert.deepEqual(await levels("e"), { bea: 2, cal: 3, eli: null });
  assert.deepEqual(listed(r), ["4 Level and Gap target disagree"]);
  assert.equal(await gapArchived("e"), 1, "only Eli's Gap target row is kept in archive");
  const cal = (await db.admin.query("select level_set_by_label, s.username from students left join staff s on s.id = level_set_by_staff_id where students.id = 'se0000002'")).rows[0];
  assert.equal(cal.username, "teacherc", "a level from the Gap target keeps who set it");
});

test("level, students: the Students Level wins; a Gap target alone is still listed without a levelMap", async () => {
  const r = await run("f", { levelRule: "students" });
  assert.equal(r.outcome, "saved", r.stop);
  assert.deepEqual(await levels("f"), { bea: 2, cal: null, eli: 3 });
  assert.deepEqual(listed(r), ["2 Gap target only; no levelMap"]);
  assert.equal(await gapArchived("f"), 3, "every Gap target row is kept in archive");
});

test("level, gap: the Gap target wins, through the levelMap", async () => {
  const r = await run("g", { levelRule: "gap", levelMap: MAP });
  assert.equal(r.outcome, "saved", r.stop);
  assert.deepEqual(await levels("g"), { bea: 2, cal: 3, eli: 1 });
  assert.deepEqual(listed(r), []);
  assert.equal(await gapArchived("g"), 0);
});

test("level: Students Level values are stored as they are (0-3), never relabelled", async () => {
  const tabs = asSchool(baseTabs(), "h");
  tabs.Students[1][5] = 0; // Eli: Level 0
  const r = await run("h", { levelRule: "students" }, { tabs });
  assert.equal(r.outcome, "saved", r.stop);
  assert.equal((await levels("h")).eli, 0);
});

test("retire list: a retired feature's rows go to archive; Excused, Taught and other feedback stay", async () => {
  const all = ["fix-my-mistakes", "skip-requests", "daily-auto-set", "outstanding-work", "book-questions", "practise-a-lesson"];
  const r = await run("i", { retire: all });
  assert.equal(r.outcome, "saved", r.stop);
  const n = (t) => count(db.admin, `select count(*) as n from ${t} where school_id = 'testi'`);
  assert.equal(await n("question_feedback"), 2, "fb and its reply stay; fix, fixans, fixmark and skip go");
  assert.equal(await n("redo"), 1, "the teacher's redo stays; the two auto-set ones go");
  assert.equal(await n("not_counted"), 0);
  assert.equal(await n("book_questions"), 0);
  assert.equal(await n("excused"), 2, "Excused stays: \"what you must do\" uses it");
  assert.ok(await n("taught") > 0, "Taught stays");
  const by = {};
  for (const a of r.archived.filter((a) => a.reason.startsWith("retired:"))) by[a.reason] = (by[a.reason] || 0) + 1;
  assert.deepEqual(by, { "retired: book-questions": 1, "retired: daily-auto-set": 2, "retired: fix-my-mistakes": 3, "retired: outstanding-work": 1, "retired: skip-requests": 1 });
  assert.equal(await count(db.admin, "select count(*) as n from archive where school_id = 'testi' and source in ('Question feedback', 'Redo', 'Not counted', 'Book questions')"), 8, "the report's archived rows are in archive");
  assert.ok(Object.values(r.retire).every((x) => x.retired));
  for (const [tab, c] of Object.entries(r.tabs)) assert.equal(c.imported + c.archived + c.rejected, c.source, tab);
});

test("retiring a feature after an earlier import: its rows move to archive (a few rows go through the brake)", async () => {
  const r = await run("e", { levelMap: MAP, retire: ["book-questions"] });
  assert.equal(r.outcome, "saved", r.stop);
  assert.equal(r.tables.book_questions.removed, 1);
  assert.deepEqual(r.kept, [], "moved to archive, so not kept");
  assert.equal(await count(db.admin, "select count(*) as n from archive where school_id = 'teste' and source = 'Book questions'"), 1);
});

test("retiring a feature with many rows needs the brake override, and its reason is recorded", async () => {
  const tabs = asSchool(baseTabs(), "j");
  for (let i = 0; i < 25; i++) tabs["Question feedback"].push(["2026-12-05T10:00:00.000Z", "8A1", "Brackenridge, Cal", "U5-L1", "ch3", `s${i}`, "skip", "gave 3", "", "Brackenridge, Cal", `qfs${i}`, "asked", "", ""]);
  const n = () => count(db.admin, "select count(*) as n from question_feedback where school_id = 'testj'");
  assert.equal((await run("j", {}, { tabs })).outcome, "saved");
  assert.equal(await n(), 31);
  let r = await run("j", { retire: ["skip-requests"] }, { tabs });
  assert.equal(r.outcome, "stopped");
  assert.deepEqual(r.brake.map((b) => [b.table, b.wouldRemove, b.rows]), [["question_feedback", 26, 31]]);
  assert.equal(await n(), 31, "nothing saved");
  r = await run("j", { retire: ["skip-requests"] }, { tabs, brakeOverride: "Retiring skip requests (test)" });
  assert.equal(r.outcome, "saved", r.stop);
  assert.equal(await n(), 5);
  assert.equal(await count(db.admin, "select count(*) as n from archive where school_id = 'testj' and source = 'Question feedback'"), 26);
  const last = (await db.admin.query("select brake_override from import_runs where school_id = 'testj' order by ran_at desc limit 1")).rows[0];
  assert.equal(last.brake_override, "Retiring skip requests (test)");
});
