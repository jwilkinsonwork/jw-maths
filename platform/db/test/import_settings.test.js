// Build step 2: a student's two independent levels, the retire list (a setting), and lessons marked "Don't count it", each on its own
// made-up school.
// The fixture: Bea Students Level 2 + Gap target 1; Eli Level 3 + target 0; Cal no Level + target 2.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb, count } from "./helpers.js";
import { runImport } from "../import/importer.js";
import { reportText } from "../import/report.js";
import { COUNTS } from "../../auth/src/due.js";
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

test("retire list: a retired feature's rows go to archive; Excused, Taught, Not counted and other feedback stay", async () => {
  const all = ["fix-my-mistakes", "skip-requests", "daily-auto-set", "outstanding-work", "book-questions", "practise-a-lesson"];
  const r = await run("i", { retire: all });
  assert.equal(r.outcome, "saved", r.stop);
  const n = (t) => count(db.admin, `select count(*) as n from ${t} where school_id = 'testi'`);
  assert.equal(await n("question_feedback"), 2, "fb and its reply stay; fix, fixans, fixmark and skip go");
  assert.equal(await n("redo"), 1, "the teacher's redo stays; the two auto-set ones go");
  assert.equal(await n("not_counted"), 1, "imported as dismissed (J, 1 Jan 2027)");
  assert.equal(await n("book_questions"), 0);
  assert.equal(await n("excused"), 2, "Excused stays: \"what you must do\" uses it");
  assert.ok(await n("taught") > 0, "Taught stays");
  const by = {};
  for (const a of r.archived.filter((a) => a.reason.startsWith("retired:"))) by[a.reason] = (by[a.reason] || 0) + 1;
  assert.deepEqual(by, { "retired: book-questions": 1, "retired: daily-auto-set": 2, "retired: fix-my-mistakes": 3, "retired: skip-requests": 1 });
  assert.equal(await count(db.admin, "select count(*) as n from archive where school_id = 'testi' and source in ('Question feedback', 'Redo', 'Not counted', 'Book questions')"), 7, "the report's archived rows are in archive");
  assert.ok(Object.values(r.retire).every((x) => x.retired));
  for (const [tab, c] of Object.entries(r.tabs)) assert.equal(c.imported + c.archived + c.rejected, c.source, tab);
});

// J, 1 Jan 2027, fifth round, 1
test("\"Don't count it\": every one comes over as dismissed, whatever is retired, and the report lists each for J to check", async () => {
  const tabs = asSchool(baseTabs(), "n"), at = (d) => new Date(`2026-12-${d}:00Z`), config = { retire: ["outstanding-work", "book-questions"] };
  tabs["Not counted"].push(
    [at("07T09:05"), "8A2", "U5-L1", "owner"], // 8A2 had it set on the 1st: pressing it did nothing
    [at("04T14:30"), "8A1", "U9-L1", "somebody who's left"],
    [at("08T10:00"), "8A1", "U5-L3", ""],
    [at("10T10:00"), "8A2", "U5-L3", "teacherc"],
    [at("08T11:00"), "8A2", "U5-L4", "teacherc"],
    ["", "8A1", "U5-L2", "teacherc"]); // no date: nothing to check it by
  tabs["Set lessons"].push(["setn", at("09T09:00"), "8A1", "U5-L3", "Lesson three", "U5", "", "teacherc"], ["setn2", at("09T09:00"), "8A2", "U5-L4", "Lesson four", "U5", "", "teacherc"]); // set after they were dismissed
  tabs.Taught.push([at("02T09:00"), "8A1", "U5-L4"], [at("09T09:00"), "8A2", "U5-L1"],
    [at("04T14:45"), "8A1", "U9-L1"], [at("11T09:30"), "8A2", "U5-L3"], [at("09T09:10"), "8A2", "U5-L4"]); // noticed live since: that same day, the next day, and once it had been set
  const r = await run("n", config, { tabs });
  assert.equal(r.outcome, "saved", r.stop);
  assert.deepEqual(r.dismissed.map((x) => [x.row, x.cls, x.called, x.lesson, x.at, x.by, x.setBefore, x.setSince, x.noticedSince]), [
    [2, "8A1", "U5-L4", "MA-Y8-U5-L4", "2026-12-03T09:00:00.000Z", "teacherc", null, null, null],
    [3, "8A2", "U5-L1", "MA-Y8-U5-L1", "2026-12-07T09:05:00.000Z", "owner", "2026-12-01T09:00:00.000Z", null, "2026-12-09T09:00:00.000Z"],
    [4, "8A1", "U9-L1", "MA-Y8-U9-L1", "2026-12-04T14:30:00.000Z", "somebody who's left", null, null, null],
    [5, "8A1", "U5-L3", "MA-Y8-U5-L3", "2026-12-08T10:00:00.000Z", null, null, "2026-12-09T09:00:00.000Z", null],
    [6, "8A2", "U5-L3", "MA-Y8-U5-L3", "2026-12-10T10:00:00.000Z", "teacherc", null, null, "2026-12-11T09:30:00.000Z"],
    [7, "8A2", "U5-L4", "MA-Y8-U5-L4", "2026-12-08T11:00:00.000Z", "teacherc", null, "2026-12-09T09:00:00.000Z", "2026-12-09T09:10:00.000Z"]]);
  const text = reportText(r);
  assert.ok(text.includes(`
Lessons marked "Don't count it" (6). Each comes over dismissed, so it doesn't count as taught. Check each one: was the lesson really not taught, then or since?
  8A1  U5-L4 (Year 8, Unit 5, Lesson 4)  pressed Thu, 3 Dec 2026, 09:00 by teacherc  (row 2)
  8A1  U9-L1 (Year 8, Unit 9, Lesson 1)  pressed Fri, 4 Dec 2026, 14:30 by somebody who's left  (row 4)
  8A1  U5-L3 (Year 8, Unit 5, Lesson 3)  pressed Tue, 8 Dec 2026, 10:00 by nobody named; set since, on Wed, 9 Dec 2026, 09:00, so it counts as set, and not taught yet  (row 5)
  8A2  U5-L1 (Year 8, Unit 5, Lesson 1)  pressed Mon, 7 Dec 2026, 09:05 by owner; already set on Tue, 1 Dec 2026, 09:00, so it still counts  (row 3)
  8A2  U5-L4 (Year 8, Unit 5, Lesson 4)  pressed Tue, 8 Dec 2026, 11:00 by teacherc; set since, on Wed, 9 Dec 2026, 09:00, and noticed live on Wed, 9 Dec 2026, 09:10, so it counts as taught from then  (row 7)
  8A2  U5-L3 (Year 8, Unit 5, Lesson 3)  pressed Thu, 10 Dec 2026, 10:00 by teacherc; noticed live since, on Fri, 11 Dec 2026, 09:30, so it counts as taught from then  (row 6)
`), text);
  assert.match(text, /Not counted: [^\n]*Time[^\n]* {2}\(row 8\)/, "the one with no date is with the rejected rows");
  assert.deepEqual(r.checks.find((c) => /Don't count it/.test(c.check)), { check: "not_counted: every \"Don't count it\" is there as the report lists it", ok: true, expected: 6, found: 6 });
  // and the platform treats it as dismissed: what said 8A1 had been taught these is passed over. 8A2's count, just as the report says
  const counts = (await db.admin.query(`select c.name || ' ' || y.lesson_id as x, ${COUNTS("y")} as counts from taught y join classes c on c.id = y.class_id where y.school_id = 'testn'`)).rows;
  assert.deepEqual([...new Map(counts.map((x) => [x.x, x.counts]))].sort(), [["8A1 MA-Y8-U5-L1", true], ["8A1 MA-Y8-U5-L4", false], ["8A1 MA-Y8-U9-L1", false], ["8A2 MA-Y8-U5-L1", true], ["8A2 MA-Y8-U5-L3", true], ["8A2 MA-Y8-U5-L4", true]]);

  // the same again changes nothing; one taken out of the sheet goes; and with none there, the report says so
  const again = await run("n", config, { tabs }); assert.deepEqual([again.tables.not_counted.new, again.tables.not_counted.changed, again.tables.not_counted.removed, again.dismissed], [0, 0, 0, r.dismissed]);
  tabs["Not counted"].splice(0, 7);
  const none = await run("n", config, { tabs }); assert.deepEqual([none.outcome, none.tables.not_counted.removed, none.dismissed], ["saved", 6, []], none.stop);
  assert.match(reportText(none), /\nLessons marked "Don't count it" \(0\): none\.\n/);
});

test("\"Don't count it\": one that isn't in the database just as the report lists it stops the import, and nothing is saved", async () => {
  await db.admin.query(`create function late() returns trigger language plpgsql as $$ begin new.at := new.at + interval '1 minute'; return new; end $$; create trigger late before insert on not_counted for each row execute function late()`);
  try {
    const r = await run("q", {});
    assert.equal(r.outcome, "stopped"); assert.match(r.stop, /the "Don't count it" from Not counted row 2 isn't in the database as the report lists it\. Nothing saved\./);
    assert.equal(await count(db.admin, "select count(*) as n from not_counted where school_id = 'testq'"), 0);
  } finally { await db.admin.query("drop trigger late on not_counted; drop function late()"); }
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
