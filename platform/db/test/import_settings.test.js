// Build step 2: a student's two independent levels, and the retire list (an open decision, as a setting), each on its own made-up school.
// The fixture: Bea Students Level 2 + Gap target 1; Eli Level 3 + target 0; Cal no Level + target 2.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb, count } from "./helpers.js";
import { runImport } from "../import/importer.js";
import { baseTabs, asSchool, zipTabs, propsBuf, propsObject, handinLogBuf } from "./fixtures/export.js";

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
  "select student_id as id, level, gap_level from student_levels where school_id = $1 and student_id = any($2)", [`test${x}`, [1, 2, 4].map((n) => `s${x}000000${n}`)])).rows
  .map((s) => [{ 1: "bea", 2: "cal", 4: "eli" }[s.id.slice(-1)], [s.level, s.gap_level]]));

test("permissions page never saved: J's school gets today's defaults for teachers, as Code.gs gives them; other schools get none", async () => {
  // perms: what properties.json has for PERMS (undefined: not in it). null: no properties.json at all
  const go = (school, x, perms) => runImport({ app: db.app, company: db.company, school, exportBuf: zipTabs(asSchool(baseTabs(), x)),
    propertiesBuf: perms === null ? null : propsBuf({ ...propsObject(), PERMS: perms.is }), handinLogBuf: handinLogBuf(), config: {}, newSchoolName: "Test School" });
  const has = async (school) => (await db.admin.query("select coalesce(role, 'person') as who, permission, allowed from permissions where school_id = $1 and permission <> 'set:completion' order by 1, 2", [school])).rows.map((p) => `${p.who} ${p.permission} ${p.allowed}`);
  const DEFAULTS = ["teacher set:gap true", "teacher students true"], said = (r) => r.notes.some((n) => /no saved permissions/.test(n));
  let r = await go("s1", "k", null);
  assert.equal(r.outcome, "saved", r.stop);
  assert.deepEqual([await has("s1"), said(r)], [[], false], "with no properties.json there's no telling, so nothing is assumed");
  for (const never of [undefined, null, "null", ""]) {
    r = await go("s1", "k", { is: never });
    assert.equal(r.outcome, "saved", r.stop);
    assert.deepEqual([await has("s1"), said(r)], [DEFAULTS, true], JSON.stringify(never));
  }
  assert.equal(r.tables.permissions.new, 0, "a second run adds nothing");
  // once it's been saved, it's exactly what was saved
  r = await go("s1", "k", { is: { roles: { teacher: { students: 0 }, leader: { "set:pmark": 1 } }, people: { teacherc: { "set:gap": 1 } } } });
  assert.deepEqual([await has("s1"), said(r)], [["leader set:pmark true", "person set:gap true", "teacher students false"], false]);
  r = await go("s1", "k", { is: { roles: { teacher: {}, leader: {} }, people: {} } });
  assert.deepEqual([await has("s1"), said(r)], [[], false], "saved with everything off");
  r = await go("s1", "k", { is: "{not readable" });
  assert.deepEqual([await has("s1"), said(r)], [DEFAULTS, true], "unreadable: Code.gs uses its defaults too");
  assert.ok(r.rejected.some((x) => x.tab === "properties.json" && x.row === "PERMS"), "and the report says so");
  r = await go("testm", "m", { is: undefined });
  assert.equal(r.outcome, "saved", r.stop);
  assert.deepEqual([await has("testm"), said(r)], [[], false]);
});

test("level 0 is kept as 0 (Not set); cells that aren't valid are listed as warnings and read as Code.gs reads them", async () => {
  const tabs = asSchool(baseTabs(), "e");
  tabs.Students[1][5] = 0; // Eli: Level 0
  tabs.Students[2][5] = 4; // Cal: Level 4 (not 0-3)
  tabs["Gap targets"][0][2] = ""; // Bea: blank Target (Code.gs reads 0)
  tabs["Gap targets"][2][2] = 7; // Cal: Target 7 (Code.gs reads 2)
  const r = await run("e", {}, { tabs });
  assert.equal(r.outcome, "saved", r.stop);
  assert.deepEqual(await levels("e"), { bea: [2, 1], cal: [null, 3], eli: [0, 1] }, "[level, gap_level]");
  const w = r.warnings.filter((x) => ["Students", "Gap targets"].includes(x.tab)).map((x) => `${x.tab} ${x.row}: ${x.what}`);
  assert.deepEqual(w, ["Students 4: Level isn't a whole number from 0 to 3: not imported",
    "Gap targets 2: Target isn't 0, 1 or 2: read as Code.gs reads it (0)", "Gap targets 4: Target isn't 0, 1 or 2: read as Code.gs reads it (2)"]);
});

test("a later run changes each setting on its own", async () => {
  const tabs = asSchool(baseTabs(), "e");
  tabs["Gap targets"][0][2] = 2; // Bea: Target 2 -> gap_level 3; her Level stays 2
  tabs["Gap targets"].splice(1, 1); // Eli's Gap targets row gone: back to Expected
  const r = await run("e", {}, { tabs });
  assert.equal(r.outcome, "saved", r.stop);
  assert.deepEqual(await levels("e"), { bea: [2, 3], cal: [null, 3], eli: [3, 2] }, "[level, gap_level]");
  const eli = (await db.admin.query("select gap_level_set_by_staff_id, gap_level_set_by_label, gap_level_set_at from student_levels where student_id = 'se0000004'")).rows[0];
  assert.deepEqual(eli, { gap_level_set_by_staff_id: null, gap_level_set_by_label: null, gap_level_set_at: null });
});

test("levelRule and levelMap are gone: a config with either stops before touching anything", async () => {
  for (const config of [{ levelRule: "list" }, { levelMap: { 1: 0 } }]) {
    const r = await run("e", config);
    assert.equal(r.outcome, "stopped");
    assert.match(r.stop, /no longer exist: level and gap_level are two independent settings/);
  }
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
  const r = await run("e", { retire: ["book-questions"] });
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
