// The new lesson ids (J, 27 Dec 2026): the fixed list of today's names, the import changing every one of them wherever it
// is, and stopping, with nothing saved, at one that isn't on the list.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { setupDb, catalog, count, rejects } from "./helpers.js";
import { readNames, saveListed } from "../scripts/names.js";
import { readUnits, sortPages } from "../scripts/units.js";
import { publishedBank } from "../scripts/do_now_bank.js";
import { runImport } from "../import/importer.js";
import { plan } from "../import/plan.js";
import { readExport } from "../import/read.js";
import { lessonName, LESSON, UNIT, TOPIC } from "../../auth/src/lessonIds.js";
import { baseTabs, zipTabs, propsBuf, propsObject, handinLogBuf, handinLogRows, ID } from "./fixtures/export.js";

const file = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), "utf8"));
const names = readNames(), LIST = file("../lesson_ids.json"), published = Object.keys(file("../../../dist/manifest.json").files), pages = sortPages(published);
const OLD = /(?<![A-Za-z0-9-])(Y\d+[- ]?)?U\d+[- ]?L\d+/i; // any of today's names, however it's written

let db, cat;
before(async () => { db = await setupDb(); cat = await catalog(db.admin); });
after(async () => db && db.teardown());

// an export where everything that can hold a lesson's name does, in today's names
const EARLY = "L9"; // the early Unit 4 lessons were saved like this, in a unit called "Unit"
function everyPlace() {
  const t = baseTabs(), [, bea] = t.Classes.find((r) => r[3] === ID.bea), at = new Date("2026-11-03T10:00:00Z"), add = (tab, ...rows) => t[tab].push(...rows);
  add("Books", [at, "Unit", "Year 8 · Linear graphs", "8A1", bea, EARLY, "Parallel and perpendicular lines", "fileEarly", "4 of 9", JSON.stringify({ v: 5, qs: [{ k: "a0-green-0", r: 1 }], dn: [
    { topic: "U5 L1 Rounding", when: "OUR MISTAKES", res: 1, src: "U5-L1|a0-green-1" }, { topic: "Y7 U6 L5 Forming equations", when: "LAST YEAR", res: 2 }, { topic: "U4 L1 Coordinate grids", when: "LAST MONTH", res: 1, o: "U4-L1#1", gt: 2 }, { topic: "Fractions of amounts", when: "WARM UP", res: 3 }] })]);
  add("Results", [at, "8A1", bea, EARLY, "{}"]);
  add("Set lessons", ["set9", at, "8A1", "u5 l2", "Lesson two", "U5", "", "teacherc"]);
  add("Do Now sets", ["8A1", "U5-L7", at, "mix", JSON.stringify([{ src: "Y7-U6-L5|a0-red-0", why: "mistake", ver: 0, tag: "LAST YEAR · Y7 U6 L5 Forming equations", was: {} }, { src: "U5-L6|exA0", why: "check", ver: 0, tag: "LAST WEEK · U5 L6", was: {} }, null, null]), ""]);
  add("Unit tests", ["ut9", at, "8A1", bea, "u5", "Accuracy", 2, 3, 5, 3, 900, "no", JSON.stringify([{ l: "U5-L1", o: 1, s: "0-green-2", m: 2, got: 2 }, { l: "X", o: 0, s: "xt-graph-bounds", m: 3, got: 1 }]), JSON.stringify([["easy", "s", 1, "", "U5-L1|0-green-2"], ["hard", "p", 0, "round", "X|xt-graph-bounds"]])]);
  const ref = (r) => [at, ID.bea, "8A1", bea, "U5-L1#1", "exit", 1, 1, r, "", "teacherc"];
  add("Mastery evidence", ...["M:U5-L1:exA0", "L:U5-L1:a1", "R:U5-L1:a1", "F:U5-L1:a1", "H:U5-L1#1", "J:U5-L1#1", "C:U5-L1#1:1790000000000", "T:abc123:U5-L1#1", ""].map(ref));
  return t;
}
const withLog = () => handinLogBuf([...handinLogRows(), [new Date("2026-11-01T11:00:00Z"), "u5-l3", "8A1", "Applewick, Bea", 7, "x"]]);
const run = (tabs = everyPlace(), o = {}) => runImport({ app: db.app, company: db.company, school: "testc", newSchoolName: "Test School C", exportBuf: zipTabs(tabs), propertiesBuf: propsBuf(), handinLogBuf: withLog(), ...o });
const rows = async (table, order = "id") => (await db.admin.query(`select * from ${table} where school_id = 'testc' order by ${order}`)).rows;

test("the list: every page, bank and Do Now question published today has an id, in one form, and no two lessons share one", () => {
  const { units } = readUnits();
  assert.deepEqual(pages.unknown, []);
  assert.equal(pages.lessons.length, published.filter((p) => /u\d+-l\d+$/.test(p)).length);
  for (const { page, unit, place } of pages.lessons) {
    const id = names.lesson(page);
    assert.match(id, LESSON);
    assert.equal(id, `${unit}-L${place}`, `${page}: the unit and number it has today`);
    const of = units.find((u) => u.id === unit);
    assert.deepEqual(names.about(id), { unit, unitPlace: of.place, year: of.yearGroup, place });
  }
  for (const { unit } of [...pages.gap, ...pages.test]) assert.match(unit, UNIT);
  assert.ok(publishedBank().every((q) => LESSON.test(q.lesson_id)));
  // two of today's names for one lesson: only the four early ones
  const by = Map.groupBy(Object.entries(LIST.lessons), ([, id]) => id), twice = [...by].filter(([, x]) => x.length > 1).map(([id, x]) => [id, x.map(([old]) => old)]);
  assert.deepEqual(twice, [9, 10, 11, 12].map((n) => [`MA-Y8-U4-L${n}`, [`L${n}`, `U4-L${n}`]]));
  assert.equal(new Set(Object.values(LIST.units)).size, Object.keys(LIST.units).length);
  assert.ok(Object.keys(LIST.lessons).every((old) => old.startsWith("Y7-") === names.lesson(old).startsWith("MA-Y7-")), "a Year 7 lesson never takes a Year 8 one's id");
});

test("a name is found however today's records write it, and never guessed", () => {
  for (const x of ["U5-L1", "u5-l1", "U5 L1", " U5-L1 ", "Y8-U5-L1", "y8 u5 l1", "MA-Y8-U5-L1"]) assert.equal(names.lesson(x), "MA-Y8-U5-L1", x);
  for (const x of ["Y7-U6-L1", "Y7 U6 L1", "y7-u6-l1"]) assert.equal(names.lesson(x), "MA-Y7-U6-L1", x);
  assert.deepEqual([names.lesson("L9"), names.unit("u5"), names.unit("Y7-U6")], ["MA-Y8-U4-L9", "MA-Y8-U5", "MA-Y7-U6"]);
  for (const x of ["U5-L9", "U99-L1", "Y9-U5-L1", "Y7-U5-L1", "L1", "SCI-Y7-U6-L1", "MA-Y8-U5-L99", "constructor", "", null, undefined]) assert.equal(names.lesson(x), null, String(x));
  assert.deepEqual(["Unit", "U99", "toString"].map(names.unit), [null, null, null]);
});

test("a list that can't be right is refused: a clash, a bad id, or a unit that isn't in units.json", () => {
  const ok = { units: { U5: "MA-Y8-U5" }, lessons: { "U5-L1": "MA-Y8-U5-L1" } }, bad = (lessons, why, units = ok.units) => assert.throws(() => readNames({ units, lessons }), why);
  assert.equal(readNames(ok).lesson("U5-L1"), "MA-Y8-U5-L1");
  bad({ ...ok.lessons, "U5-L2": "MA-Y8-U5-L1" }, /U5-L2: MA-Y8-U5-L1 is another lesson's/);
  bad({ "U5-L1": "U5-L1" }, /isn't a lesson's id/);
  bad({ "u5-l1": "MA-Y8-U5-L1" }, /in capitals/);
  bad({ L9: "MA-Y8-U4-L9" }, /L9: no unit in units.json has MA-Y8-U4-L9/);
  bad(ok.lessons, /MA-Y9-U5 isn't in units.json/, { U5: "MA-Y9-U5" });
});

test("what people see: Unit 5, Lesson 1 and the title, with the year only when it isn't the class's own", () => {
  const u5 = { unitPlace: 5, place: 1, year: 8 }, y7 = { unitPlace: 6, place: 1, year: 7 };
  assert.equal(lessonName(u5, 8, "Rounding"), "Unit 5, Lesson 1: Rounding");
  assert.equal(lessonName(y7, 8, "Angles"), "Year 7, Unit 6, Lesson 1: Angles");
  assert.equal(lessonName(y7, 7, ""), "Unit 6, Lesson 1");
  assert.equal(lessonName(y7, null, "Angles"), "Year 7, Unit 6, Lesson 1: Angles", "a class with no year of its own");
  assert.equal(lessonName(null, 8, "Angles"), "Angles", "a lesson nobody knows: its title, never an id");
});

test("one name that isn't on the list stops the import, wherever it is, and nothing is saved", async () => {
  const before = Object.fromEntries(await Promise.all(["schools", "company_access", ...cat.schoolTables].map(async (t) => [t, await count(db.admin, `select count(*) as n from ${t}`)])));
  const BAD = "U99-L1", put = (tab, row, col, v) => { const t = everyPlace(); t[tab][row] = [...t[tab][row]]; t[tab][row][col] = v; return t; };
  const J = JSON.stringify;
  const places = [
    ...[["Books", 0, 5], ["Results", 0, 3], ["Set lessons", 0, 3], ["Excused", 0, 2], ["Marks", 0, 2], ["Taught", 0, 2], ["Not counted", 0, 2], ["Redo", 0, 4], ["Tags", 0, 1], ["Question feedback", 0, 3], ["Stuck", 0, 4], ["Notes", 1, 6],
      ["Book questions", 0, 4], ["Revision", 0, 4], ["Do Now sets", 0, 1], ["Sign-ins", 1, 4], ["Leaving lessons", 0, 3]].map(([tab, row, col]) => [tab, row, col, BAD]),
    ["Mastery", 0, 3, `${BAD}#1`], ["Mastery evidence", 0, 4, `${BAD}#1`], ["Mastery evidence", 0, 8, `E:${BAD}:exA0`], ["Mastery evidence", 0, 8, `T:t1:${BAD}#1`], ["Mastery evidence", 0, 8, `H:${BAD}#1`], ["Gap", 0, 3, `${BAD}#1`],
    ["Do Now cycle", 0, 1, `${BAD}|a0-green-1`], ["Do Now sets", 0, 4, J([{ src: `${BAD}|a0-green-1`, tag: "x" }])], ["Books", 0, 9, J({ dn: [{ src: `${BAD}|exA0` }] })], ["Books", 0, 9, J({ dn: [{ o: `${BAD}#1` }] })],
    ["Unit tests", 0, 12, J([{ l: BAD }])], ["Unit tests", 0, 13, J([["easy", "", 1, "", `${BAD}|0-green-0`]])], ["Mastery", 2, 10, J({ act: { [`E:${BAD}:exA0`]: [1, "exit", 1, 1] } })], ["Gap", 2, 9, J({ in: 1, why: { dn: BAD } })],
  ];
  for (const [tab, row, col, v] of places) {
    const r = await run(put(tab, row, col, v));
    assert.equal(r.outcome, "stopped", `${tab}, column ${col + 1}`);
    assert.match(r.stop, new RegExp(`Nothing was imported: 1 name.*lesson_ids\\.json[\\s\\S]*lesson ${BAD}: ${tab} row ${row + 2}$`), `${tab}, column ${col + 1}`);
  }
  for (const [tab, col] of [["Unit tests", 4], ["Test voids", 4]]) assert.match((await run(put(tab, 0, col, "u99"))).stop, new RegExp(`unit u99: ${tab} row 2$`));
  assert.match((await run(put("Mastery evidence", 0, 8, "Z:U5-L1"))).stop, /evidence Z:U5-L1: Mastery evidence row 2$/, "a kind of evidence today's code doesn't write");
  assert.match((await run(undefined, { propertiesBuf: propsBuf({ ...propsObject(), LESSON_LINKS: J([{ id: "U5-L1" }, { id: BAD }]) }) })).stop, /lesson U99-L1: properties\.json LESSON_LINKS$/);
  assert.match((await run(undefined, { handinLogBuf: handinLogBuf([[new Date("2026-11-01T10:00:00Z"), BAD, "8A1", "Applewick, Bea", 7, "x"]]) })).stop, /lesson U99-L1: Hand-in log row 2$/);
  // every one is listed at once, a dry run says the same, and a Year 7 lesson isn't taken for the Year 8 one
  const t = everyPlace();
  for (let i = 0; i < 8; i++) t.Taught.push([new Date("2026-12-01T09:00:00Z"), "8A1", "U5-L77"]);
  t.Excused[0][2] = "Y7-U5-L1";
  const { stop } = await run(t, { dryRun: true });
  assert.match(stop, /2 name\(s\)/);
  assert.match(stop, /lesson U5-L77: Taught rows 5, 6, 7, 8, 9 and 3 more/);
  assert.match(stop, /lesson Y7-U5-L1: Excused row 2/);
  for (const [t, n] of Object.entries(before)) assert.equal(await count(db.admin, `select count(*) as n from ${t}`), n, `${t}: untouched`);
});

let first;
test("every one of today's names is changed, wherever it is, and no history is lost", async () => {
  first = await run();
  assert.equal(first.outcome, "saved", first.stop);
  // nothing but words people typed or read still has one of today's names
  const words = { archive: ["row"], company_log: ["details"], errors: ["message", "detail"] }, left = [];
  for (const t of cat.schoolTables) for (const r of await rows(t)) for (const [k, v] of Object.entries(r)) if (!words[t]?.includes(k) && OLD.test(JSON.stringify(v))) left.push([t, k, v]);
  assert.deepEqual(left, []);

  // the same rows as an import that changes nothing: as many in every table, for the same students, and the same ones turned down
  const same = { lesson: (x) => x, unit: (x) => x, about: () => null }, exp = readExport(zipTabs(everyPlace()));
  const [old, now] = [same, names].map((n) => plan({ school: "testc", exp, props: null, names: n })), shape = (p) => Object.fromEntries(Object.entries(p.tables).map(([t, m]) => [t, [...m.values()].map((r) => [r.student_id, r.class_id, r.at, r.handed_in_at, r.book_path])]));
  assert.deepEqual(shape(now), shape(old));
  assert.deepEqual([now.rejected, now.archived], [old.rejected, old.archived]);
  for (const t of ["handins", "marks", "mastery", "gap", "mastery_evidence", "do_now_sets", "unit_tests"]) assert.ok(now.tables[t].size > 1, t);
});

test("each place in its new name", async () => {
  const of = async (table, col, where) => (await db.admin.query(`select ${col} as v from ${table} where school_id = 'testc' and ${where}`)).rows.map((r) => r.v);
  // the early Unit 4 lesson, whose own unit just said "Unit"
  const early = (await db.admin.query("select * from handins where book_path = 'drive:fileEarly'")).rows[0];
  assert.deepEqual([early.lesson_id, early.unit, early.lesson_title, early.results], ["MA-Y8-U4-L9", "MA-Y8-U4", "Parallel and perpendicular lines", {}], "and its results found it");
  assert.deepEqual(early.stats.dn, [
    { topic: "Unit 5, Lesson 1: Rounding", when: "OUR MISTAKES", res: 1, src: "MA-Y8-U5-L1|a0-green-1" }, { topic: "Year 7, Unit 6, Lesson 5: Forming equations", when: "LAST YEAR", res: 2 },
    { topic: "Unit 4, Lesson 1: Coordinate grids", when: "LAST MONTH", res: 1, o: "MA-Y8-U4-L1#1", gt: 2 }, { topic: "Fractions of amounts", when: "WARM UP", res: 3 }]);
  assert.deepEqual(await of("set_lessons", "array[lesson_id, unit]", "lesson_title = 'Lesson two'"), [["MA-Y8-U5-L2", "MA-Y8-U5"]]);
  const [set] = await of("do_now_sets", "questions", "lesson_id = 'MA-Y8-U5-L7'");
  assert.deepEqual(set.slice(0, 2).map((q) => [q.src, q.tag]), [["MA-Y7-U6-L5|a0-red-0", "LAST YEAR · Year 7, Unit 6, Lesson 5: Forming equations"], ["MA-Y8-U5-L6|exA0", "LAST WEEK · Unit 5, Lesson 6"]]);
  const [t] = (await db.admin.query("select unit, details, steps from unit_tests where unit_name = 'Accuracy'")).rows;
  assert.deepEqual([t.unit, t.details.map((x) => x.l), t.steps.map((x) => x[4])], ["MA-Y8-U5", ["MA-Y8-U5-L1", "X"], ["MA-Y8-U5-L1|0-green-2", "X|xt-graph-bounds"]]);
  const refs = await of("mastery_evidence", "ref", "at = '2026-11-03T10:00:00Z'");
  assert.deepEqual(new Set(refs), new Set(["M:MA-Y8-U5-L1:exA0", "L:MA-Y8-U5-L1:a1", "R:MA-Y8-U5-L1:a1", "F:MA-Y8-U5-L1:a1", "H:MA-Y8-U5-L1#1", "J:MA-Y8-U5-L1#1", "C:MA-Y8-U5-L1#1:1790000000000", "T:abc123:MA-Y8-U5-L1#1", null]));
  const [state] = await of("mastery", "state", `student_id = '${ID.eli}'`);
  assert.deepEqual(Object.keys(state.act).sort(), ["E:MA-Y8-U5-L1:exA0", "E:MA-Y8-U5-L1:exB0", "H:MA-Y8-U5-L1#1"]);
  assert.equal(state.act["E:MA-Y8-U5-L1:exA0"][4], 1, "the teacher's mark is still matched to its evidence");
  assert.deepEqual((await of("archive", "\"row\" ->> 'Lesson'", "source = 'Hand-in log'")).sort(), ["MA-Y8-U5-L1", "MA-Y8-U5-L3"]);
  assert.deepEqual((await of("settings", "value", "key = 'lessons'"))[0].map((l) => l.id), ["MA-Y8-U5-L1", "MA-Y8-U5-L2"]);
});

test("importing again changes nothing, and the same lesson written another way is the same row", async () => {
  const before = Object.fromEntries(await Promise.all(["handins", "marks", "excused", "gap", "mastery", "do_now_sets", "revision"].map(async (t) => [t, await rows(t)])));
  const t = everyPlace();
  for (const [tab, col] of [["Marks", 2], ["Excused", 2], ["Revision", 4], ["Books", 5]]) for (const r of t[tab]) r[col] = r[col].toLowerCase().replace("-", " ");
  const r = await run(t);
  assert.equal(r.outcome, "saved", r.stop);
  for (const [t, was] of Object.entries(before)) assert.deepEqual((await rows(t)).map(({ updated_at, ...x }) => x), was.map(({ updated_at, ...x }) => x), t);
});

test("the catalogue has every lesson on the list, and the database won't take one of today's names", async () => {
  await saveListed(db.company);
  await saveListed(db.company);
  const listed = (await db.app.query("select lesson_id, unit, unit_place, place, year_group, version from lesson_info where lesson_id in ('MA-Y8-U4-L9', 'MA-Y7-U6-L5') order by 1")).rows;
  assert.deepEqual(listed, [{ lesson_id: "MA-Y7-U6-L5", unit: "MA-Y7-U6", unit_place: 6, place: 5, year_group: 7, version: null }, { lesson_id: "MA-Y8-U4-L9", unit: "MA-Y8-U4", unit_place: 4, place: 9, year_group: 8, version: null }]);
  assert.ok(await count(db.app, "select count(*) as n from lessons") >= names.lessons.length);
  const q = (sql) => rejects(db.company.query(sql), "23514");
  await q("insert into units (id, subject, key_stage, year_group, place) values ('U5', 'maths', 3, 8, 5)");
  await q("insert into lessons (id, unit, place) values ('u5-l1', 'MA-Y8-U5', 1)");
  await q("insert into gap_topics (id, lesson_id, unit, title) values ('U5-L1#1', 'U5-L1', 'MA-Y8-U5', 'x')");
  await q("insert into do_now_questions (lesson_id, question, lesson_title, label, versions) values ('U5-L1', 'a0-green-0', 'x', 'x', '[{}]')");
  // the two copies of the form, here and in the database, say the same
  for (const [sql, form] of [["units", UNIT], ["gap_topics", TOPIC]]) {
    const [{ def }] = (await db.admin.query("select pg_get_constraintdef(oid) as def from pg_constraint where conname = $1", [`${sql}_id_check`])).rows, re = new RegExp(/'(\^.*\$)'/.exec(def)[1]);
    for (const x of ["MA-Y8-U5", "MA-Y8-U5-L1#1", "MA-Y8-U05", "MA-Y8-U5-L1#0", "U5", "U5-L1#1", "ma-y8-u5", "M-Y8-U5", "MA-Y8-U5-L10#12", "SCI-Y12-U14", "MATHEMATI-Y8-U1"]) assert.equal(re.test(x), form.test(x), `${sql}: ${x}`);
  }
});
