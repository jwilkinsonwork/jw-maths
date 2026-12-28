// A student in any number of classes, in any subject (J, 27 Dec 2026): through the real requests. Each class keeps its own due
// dates, settings, Do Now and live view; levels are separate for each subject; and ids are only names.
//   Ava (1)    8X2 for maths, a maths group, and an 8X2 for science
//   Bram (2), Dev (4), Esme (5)   8X2 for maths and the maths group
//   Cleo (3)   8X2 for maths only
//   Gia (7)    7Y1 for maths, and 8X2 for science
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { liveDb } from "./harness.js";
import { testSchool, testBank } from "./test_school.js";
import { addLesson, setLevels } from "./catalogue.js";
import { did, EMERGING, EXPECTED, bankOf } from "./gap_fixture.js";
import { readBank, saveBank as saveDoNow } from "../../db/scripts/do_now_bank.js";
import { saveBank as saveTests } from "../../db/scripts/test_banks.js";
import { saveBank as saveGap } from "../../db/scripts/gap_banks.js";
import { dayOf } from "../src/london.js";

const [AVA, BRAM, CLEO, DEV, ESME, GIA] = [1, 2, 3, 4, 5, 7], GROUP = [AVA, BRAM, DEV, ESME];
const M = (n) => `MA-Y8-U5-L${n}`, SCI = (n) => `SCI-Y7-U6-L${n}`; // the kind of names lessons will have: nothing may read them
const science = { subject: "science", yearGroup: 7, place: 6, title: "Made-up cells" };
let s, group, sci, admin2;
const sql = (text, values) => s.t.admin.query(text, values);
const due = async (n, lesson) => (await s.ok(n, "/due/student", { lessons: [lesson] })).due[lesson];
const status = async (n, lesson) => (await s.ok(n, "/completion/student", { lessons: [lesson] })).lessons[lesson];
const inClass = async (cls, n, lesson, name = "admin") => (await s.ok(name, "/completion/class", { cls, lessons: [lesson] })).students.find((x) => x.id === s.id(n))?.lessons[lesson].status;
const pick = (x, ...keys) => Object.fromEntries(keys.map((k) => [k, x[k]]));

before(async () => {
  s = await testSchool();
  await sql("insert into subjects (id, name, place) values ('science', 'Science', 2)");
  const add = async (name, subject, year) => (await sql("insert into classes (school_id, name, subject, key_stage, year_group, academic_year) values ('testa', $1, $2, 3, $3, 2026) returning id", [name, subject, year])).rows[0].id;
  group = await add("Maths group", "maths", 8);
  sci = await add("8X2", "science", 8); // the same name as the maths class
  for (const [cls, n] of [...GROUP.map((n) => [group, n]), [sci, AVA], [sci, GIA]]) await sql("insert into enrolments (school_id, student_id, class_id, from_at) values ('testa', $1, $2, '2026-11-01')", [s.id(n), cls]);
  admin2 = s.t.data.a.admin.id;
  await sql("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2), ('testa', $3, $2)", [group, admin2, sci]);
  for (let i = 1; i <= 12; i++) { await s.lesson(M(i)); await s.lesson(SCI(i), science); }
  await s.bank("MA-Y8-U5", Array.from({ length: 12 }, (_, i) => M(i + 1)));
  await saveGap(s.t.admin, bankOf("SCI-Y7-U6", Array.from({ length: 12 }, (_, i) => SCI(i + 1))));
  await saveTests(s.t.admin, testBank("MA-Y8-U5", [M(1), M(2)]));
  await saveTests(s.t.admin, testBank("SCI-Y7-U6", [SCI(1), SCI(2)]));
  for (const n of [...GROUP, CLEO, GIA]) await s.levels(n, 1, 2);
  for (const n of [AVA, GIA]) await setLevels(s.t.admin, s.id(n), { subject: "science", level: 2, gapLevel: 1 });
  await sql("delete from do_now_sets"); await sql("delete from do_now_cycle"); await sql("delete from tags"); await sql("delete from handins"); await sql("delete from settings where key in ('dnMode', 'dnThr')");
});
after(async () => s && s.t.stop());

test("a class in every list and report says what it is: two called 8X2 are told apart by their subject", async () => {
  const about = (r) => r.cls, sameName = [s.c8, sci];
  const both = await Promise.all(sameName.map(async (cls) => about(await s.ok("admin", "/gap/class", { cls }))));
  assert.deepEqual(both.map((c) => [c.name, c.subject, c.keyStage, c.yearGroup]), [["8X2", "maths", 3, 8], ["8X2", "science", 3, 8]]);
  const live = (await s.ok("admin", "/live/classes")).classes.filter((c) => c.name === "8X2");
  assert.deepEqual(live.map((c) => c.subject).sort(), ["maths", "science"]);
  await sql("insert into specifications (id, subject, key_stage, exam_board, name, code) values ('aqa-8300', 'maths', 4, 'AQA', 'GCSE Mathematics', '8300')");
  const [x1] = (await sql("insert into classes (school_id, name, subject, key_stage, year_group, academic_year, specification, tier) values ('testa', '11X1', 'maths', 4, 11, 2026, 'aqa-8300', 'higher') returning id")).rows;
  assert.deepEqual((await s.ok("admin", "/strengths/class", { cls: x1.id })).cls, { id: x1.id, name: "11X1", subject: "maths", keyStage: 4, yearGroup: 11, specification: { id: "aqa-8300", examBoard: "AQA", name: "GCSE Mathematics", code: "8300" }, tier: "higher", scienceRoute: null });
});

test("each class keeps its own due date: the student sees both, and the work is checked at the first", async () => {
  s.at("2027-01-12T10:00:00Z");
  await s.set(s.c8, M(1), "2027-01-22T08:00:00Z");
  await s.set(group, M(1), "2027-01-19T08:00:00Z");
  await s.set(s.c8, M(2), "2027-01-22T08:00:00Z"); // only 8X2 has this one
  const [first, second] = [{ at: "2027-01-19T08:00:00.000Z", kind: "set" }, { at: "2027-01-22T08:00:00.000Z", kind: "set" }];
  const both = { ...first, classes: [{ id: group, name: "Maths group", ...first }, { id: s.c8, name: "8X2", ...second }] };
  assert.deepEqual([await due(AVA, M(1)), await due(CLEO, M(1)), await due(AVA, M(2))], [both, second, second]);
  assert.deepEqual((await s.open(AVA, M(1))).due, both, "and as the lesson opens");
  assert.deepEqual([(await s.ok("admin", "/due/class", { cls: group, lessons: [M(1)] })).due[M(1)], (await s.ok("teacher", "/due/class", { cls: s.c8, lessons: [M(1)] })).due[M(1)]], [first, second], "each class's own");
  for (const n of [AVA, CLEO]) await s.save(n, M(1), { donow: "1111" });
  s.at("2027-01-19T08:01:00Z");
  assert.deepEqual([Object.keys(await s.list(AVA, M(1))).length > 0, await s.list(CLEO, M(1))], [true, {}], "checked at the group's date for the one who's in it");
  // changing one class's date leaves the other's alone
  await s.ok("admin", "/due/change", { cls: group, lesson: M(2), due: "2027-01-29T08:00:00.000Z" });
  assert.deepEqual([(await due(AVA, M(2))).classes.map((c) => c.name), await due(CLEO, M(2))], [["8X2", "Maths group"], second]);
});

test("each class keeps its own settings: the same work can be complete for one and not the other", async () => {
  s.at("2027-01-12T10:00:00Z");
  await s.ok("admin", "/completion/settings/change", { cls: group, values: { doneGreen: 50 } });
  await s.ok("admin", "/completion/settings/change", { cls: s.c8, values: { doneGreen: 100 } });
  await s.save(AVA, M(3), { ...EMERGING, green1: "11.", green2: "11.", "practice green": "111.." });
  assert.deepEqual([await inClass(group, AVA, M(3)), await inClass(s.c8, AVA, M(3))], ["complete", "incomplete"]);
  // she sees it as the class it belongs to: the one she joined last, until she opens it for the other
  assert.deepEqual(pick(await status(AVA, M(3)), "status", "cls"), { status: "complete", cls: { id: group, name: "Maths group" } });
  await s.ok(AVA, "/lesson/load", { lesson: M(3), cls: s.c8 });
  assert.deepEqual(pick(await status(AVA, M(3)), "status", "cls"), { status: "incomplete", cls: { id: s.c8, name: "8X2" } });
  const need = (await s.open(AVA, M(3))).need;
  assert.deepEqual([need.status, need.parts.find((x) => x.type === "activity").need], ["incomplete", 6], "what's left, by 8X2's number");
  assert.equal(await inClass(group, AVA, M(3)), "complete", "the group's own answer hasn't changed");
  // finished: complete for both, and it stays so in each when the other's numbers change
  await s.save(AVA, M(3), EMERGING);
  await s.ok("admin", "/completion/settings/change", { cls: group, values: { doneGreen: 100 } });
  assert.deepEqual([await inClass(group, AVA, M(3)), await inClass(s.c8, AVA, M(3))], ["complete", "complete"]);
  for (const cls of [group, s.c8]) await s.ok("admin", "/completion/settings/change", { cls, values: { doneGreen: null } });
  // naming a class that isn't hers, or is another subject's, changes nothing
  for (const cls of [s.c7, sci, "8X2", 5, s.t.data.b.classes.c8.id]) await s.ok(AVA, "/lesson/load", { lesson: M(3), cls });
  assert.equal((await status(AVA, M(3))).cls.id, s.c8);
});

test("work handed in for one class isn't counted as the other's: hand-ins, taught, and what its Do Now is made from", async () => {
  s.at("2027-01-26T10:00:00Z");
  const words = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [M(i + 1), { t: `Lesson ${i + 1}`, i: { "a0-green-0": { l: "L.O.1 green Q1", v: [{ q: "1 + 1", a: "2", p: [{ t: "num", v: 2, label: "" }] }] } } }]));
  await saveDoNow(s.t.admin, readBank(words));
  const wrong = { ...EMERGING, green1: "311" };
  for (const n of GROUP) { await s.ok(n, "/lesson/load", { lesson: M(4), cls: group }); await s.handIn(n, M(4), wrong, { chapter: { stats: { v: 5, qs: [{ k: "a0-green-0", r: 3 }] } } }); }
  const [{ class_id }] = (await sql("select class_id from handins where student_id = $1 and lesson_id = $2", [s.id(AVA), M(4)])).rows;
  assert.equal(class_id, group);
  const taught = async (cls) => (await sql("select lesson_id from taught where class_id = $1 and lesson_id = $2", [cls, M(4)])).rows.length;
  assert.deepEqual([await taught(group), await taught(s.c8)], [1, 0], "the whole group has handed it in. They're 4 of 8X2's 6 as well, but it wasn't for 8X2");
  await s.ok("admin", "/do-now/settings/change", { cls: group, values: { dnMode: "mistakes" } });
  await s.ok("admin", "/do-now/settings/change", { cls: s.c8, values: { dnMode: "mistakes" } });
  s.at("2027-01-28T10:00:00Z");
  const [forGroup, forClass] = [await s.ok("admin", "/do-now", { cls: group, lesson: M(5) }), await s.ok("teacher", "/do-now", { cls: s.c8, lesson: M(5) })];
  assert.deepEqual([forGroup.qs[0]?.src, forGroup.qs[0]?.tag, forClass.qs[0]], [`${M(4)}|a0-green-0`, "OUR MISTAKES · Unit 5, Lesson 4: Lesson 4", null]);
  // the student gets the Do Now of the class she's doing the lesson in
  await s.ok(AVA, "/lesson/load", { lesson: M(5), cls: group });
  const mine = await s.ok(AVA, "/do-now", { lesson: M(5) });
  assert.deepEqual([mine.cls.id, mine.qs[0]?.src], [group, `${M(4)}|a0-green-0`]);
  await s.ok(AVA, "/lesson/load", { lesson: M(5), cls: s.c8 });
  assert.equal((await s.ok(AVA, "/do-now", { lesson: M(5) })).qs[0], null);
});

test("two subjects: levels, Mind the Gap, strengths, unit tests and the book are kept apart, and each says its subject", async () => {
  s.at("2027-02-02T10:00:00Z");
  // the same work: enough at Emerging (her maths level), not at Expected (her science level)
  await s.handIn(AVA, SCI(1), EMERGING); await s.handIn(AVA, M(6), EMERGING);
  assert.deepEqual([pick(await status(AVA, SCI(1)), "status", "level", "cls"), pick(await status(AVA, M(6)), "status", "level")],
    [{ status: "incomplete", level: 2, cls: { id: sci, name: "8X2" } }, { status: "complete", level: 1 }]);
  await s.handIn(GIA, SCI(2), { ...EXPECTED, exitA: "33" });
  const list = await s.ok(GIA, "/gap/list"), his = await s.ok(GIA, "/gap/list", { subject: "science" });
  assert.deepEqual([list.subject, list.total, list.subjects], ["maths", 0, [{ id: "maths", name: "Maths", level: 2, off: false, total: 0 }, { id: "science", name: "Science", level: 1, off: false, total: 2 }]]);
  assert.deepEqual([his.subject, his.level, his.topics.map((x) => x.topic).sort()], ["science", 1, [`${SCI(2)}#1`, `${SCI(2)}#2`]]);
  await s.no(GIA, "/gap/list", { subject: "english" }, 400, "subject");
  // questions come from the subject that's asked for, and one topic's subject is its own
  assert.ok((await s.ok(GIA, "/gap/next", { subject: "science" })).topic.startsWith("SCI-"));
  assert.equal((await s.ok(GIA, "/gap/next", { topic: `${SCI(2)}#1` })).topic, `${SCI(2)}#1`);
  // cleared at Emerging, the level in science, though it's Expected in maths
  await s.five(GIA, `${SCI(2)}#1`);
  assert.equal((await s.ok(GIA, "/gap/list", { subject: "science" })).total, 1);
  // a level: which subject has to be said for a student with more than one
  await s.no("admin", "/gap/level", { students: [s.id(GIA)], level: 0 }, 400, "which-subject");
  await s.no("admin", "/gap/level", { students: [s.id(GIA), s.id(CLEO)], level: 0, subject: "science" }, 400, "subject");
  assert.equal((await s.ok("admin", "/gap/level", { students: [s.id(GIA)], level: 0, subject: "maths" })).subject, "maths");
  assert.deepEqual((await s.ok(GIA, "/gap/list")).subjects.map((x) => [x.id, x.off]), [["maths", true], ["science", false]], "off in maths only");
  await s.no(GIA, "/gap/next", {}, 403, "off");
  assert.equal((await s.ok("admin", "/gap/level", { students: [s.id(CLEO)], level: 2 })).subject, "maths", "one subject: nothing to say");
  // each class's page shows its own subject
  const people = async (path, cls) => (await s.ok("admin", path, { cls })).students.find((x) => x.id === s.id(AVA) || x.id === s.id(GIA));
  const topicsIn = async (cls) => (await s.ok("admin", "/strengths/class", { cls })).students.find((x) => x.id === s.id(AVA)).topics.map((x) => x.topic);
  assert.ok(await people("/gap/class", sci));
  const [inSci, inMaths] = [await topicsIn(sci), await topicsIn(s.c8)];
  assert.ok(inSci.length && inSci.every((x) => x.startsWith("SCI-")) && inMaths.length && inMaths.every((x) => x.startsWith("MA-")), JSON.stringify([inSci, inMaths]));
  const strengths = await s.ok(AVA, "/strengths/student");
  assert.deepEqual([strengths.subjects.map((x) => x.id), [...new Set(strengths.topics.map((x) => x.subject))].sort()], [["maths", "science"], ["maths", "science"]]);
  assert.ok((await s.ok(AVA, "/strengths/student", { subject: "science" })).topics.every((x) => x.subject === "science"));
  // the book
  const book = await s.ok(AVA, "/book/lessons");
  assert.deepEqual(book.classes.map((c) => c.subject).sort(), ["maths", "maths", "science"]);
  const units = Object.entries(book.units).map(([id, u]) => [id, u.subject, u.keyStage, u.yearGroup]);
  assert.ok(units.some((u) => String(u) === "SCI-Y7-U6,science,3,7") && units.some((u) => String(u) === "MA-Y8-U5,maths,3,8"), JSON.stringify(units));
  assert.deepEqual(pick(await s.ok("admin", "/book/unit", { student: s.id(AVA), unit: "SCI-Y7-U6" }), "subject", "keyStage", "yearGroup"), { subject: "science", keyStage: 3, yearGroup: 7 });
});

test("unit tests: each subject's lessons from its own classes, and a test belongs to the class in its subject", async () => {
  s.at("2027-02-09T10:00:00Z");
  await s.links([{ id: M(1), year: "8" }, { id: M(2), year: "8" }, { id: SCI(1), classes: "8X2" }, { id: SCI(2), classes: "8X2" }]);
  const mine = async (n) => (await s.ok(n, "/test/units")).units.map((u) => [u.unit, u.subject, u.lessons]);
  assert.deepEqual(await mine(AVA), [["MA-Y8-U5", "maths", 2], ["SCI-Y7-U6", "science", 2]]);
  assert.deepEqual(await mine(CLEO), [["MA-Y8-U5", "maths", 2]], "in 8X2 for maths: the science 8X2's lessons aren't hers");
  assert.deepEqual(await mine(GIA), [["SCI-Y7-U6", "science", 2]]);
  await s.t.admin.query("delete from unit_tests");
  const b = await s.begin(AVA, { unit: "SCI-Y7-U6" });
  s.clock.now += 20 * 6e4;
  await s.ok(AVA, "/test/hand-in", { test: b.test, page: b.page, answers: await s.answers(b.test), seconds: 1200 });
  assert.equal((await s.testRow(b.test)).class_id, sci);
  const units = async (cls) => (await s.ok("admin", "/test/class", { cls })).units.map((u) => u.unit);
  assert.deepEqual([await units(sci), await units(s.c8)], [["SCI-Y7-U6"], []]);
  assert.equal((await s.ok("admin", "/test/student", { student: s.id(AVA) })).tests?.[0]?.subject ?? (await s.ok("admin", "/test/attempt", { test: b.test })).subject, "science");
});

test("the live view: in two classes that could be doing the lesson, the page asks which. Each class sees only the students doing it with them", async () => {
  s.at(new Date().toISOString());
  const day = dayOf(s.clock.now), page = () => `page-${crypto.randomUUID()}`, L = M(7), passOf = async () => (await liveDb.ref(`schools/testa/${day}/pass/stu_${s.id(AVA)}/in`).get()).val();
  const open = (n, x = {}) => s.ok(n, "/live/open", { lesson: L, page: page(), ...x });
  const asked = await open(AVA);
  assert.deepEqual([asked.live, asked.why, asked.classes.map((c) => c.name).sort()], [null, "which-class", ["8X2", "Maths group"]], "her science class isn't one of them");
  assert.equal((await sql("select 1 from sign_ins where student_id = $1 and lesson_id = $2", [s.id(AVA), L])).rows.length, 0, "nothing's recorded until she says");
  const one = await open(CLEO);
  assert.ok(one.live.path.includes(`/${s.c8}/`), "in one maths class: nothing to ask");
  assert.ok((await s.ok(AVA, "/live/open", { lesson: SCI(3), page: page() })).live.path.includes(`/${sci}/`), "and for science there's only one");
  const joined = await open(AVA, { cls: group });
  assert.ok(joined.live.path.includes(`/${group}/`));
  assert.deepEqual(await passOf(), { [group]: true, [sci]: true }, "both lessons she has open. Not 8X2 for maths, where she has none");
  assert.deepEqual((await sql("select class_id, what from sign_ins where student_id = $1 and lesson_id = $2", [s.id(AVA), L])).rows, [{ class_id: group, what: "Opened lesson" }]);
  // staff: she's in both classes' lists, with each class's own live data
  const staff = await s.ok("admin", "/live/open", { lesson: L, page: page(), classes: [s.c8, group] });
  assert.deepEqual(staff.classes.map((c) => [c.name, c.subject, c.students.some((x) => x.id === s.id(AVA))]), [["8X2", "maths", true], ["Maths group", "maths", true]]);
  // a class that isn't hers is as good as not said
  for (const cls of [s.c7, sci, "x", s.t.data.b.classes.c8.id]) assert.equal((await open(AVA, { cls })).why, "which-class");
  assert.equal((await open(CLEO, { cls: group })).live.path.includes(`/${s.c8}/`), true);
  // taken out of the group: the pass goes, as for any change of class, and there's nothing left to ask
  await sql("update enrolments set until_at = now() where student_id = $1 and class_id = $2", [s.id(AVA), group]);
  assert.ok((await sql("select remove_since from live_passes where person = $1", [s.id(AVA)])).rows[0].remove_since);
  assert.ok((await open(AVA, { cls: group })).live.path.includes(`/${s.c8}/`));
  assert.deepEqual(await passOf(), { [s.c8]: true });
  await sql("insert into enrolments (school_id, student_id, class_id, from_at) values ('testa', $1, $2, now())", [s.id(AVA), group]);
});

test("one piece of work: what a student does for the maths group shows to their 8X2 teacher too, and is never \"Not started\" there", async () => {
  s.at("2027-02-09T10:00:00Z");
  const L = M(10), seen = async (n, lesson = L) => { const r = await s.ok("teacher", "/completion/class", { cls: s.c8, lessons: [lesson] }); return { ...r.students.find((x) => x.id === s.id(n)).lessons[lesson], counts: r.counts[lesson] }; };
  await assert.rejects(s.ok("teacher", "/completion/class", { cls: group, lessons: [L] }), "8X2's teacher doesn't teach the group");
  assert.equal((await seen(AVA)).status, "not-started");
  // part of it, then all of it, always opened for the group
  await s.ok(AVA, "/lesson/load", { lesson: L, cls: group });
  await s.save(AVA, L, { ...EMERGING, green1: "1.", green2: "..", "practice green": "....." });
  assert.equal((await seen(AVA)).status, "incomplete");
  await s.save(AVA, L, EMERGING); await s.handIn(AVA, L, EMERGING);
  assert.equal((await sql("select class_id from handins where student_id = $1 and lesson_id = $2", [s.id(AVA), L])).rows[0].class_id, group, "handed in to the group");
  const done = await seen(AVA);
  assert.deepEqual([done.status, !!done.completedAt, !!done.handedInAt, done.counts.complete], ["complete", true, true, 1]);
  assert.deepEqual([(await status(AVA, L)).status, await inClass(group, AVA, L)], ["complete", "complete"], "the same as she and the group see");
  assert.equal((await seen(BRAM)).status, "not-started", "Bram, in both, hasn't done any");
  assert.ok((await s.ok("teacher", "/book/lessons", { student: s.id(AVA) })).rows.some((r) => r.lesson === L), "and it's in her book for them");
  // 8X2 is taught it later: her teacher isn't asked why she never opened it, only about those who haven't
  await sql("insert into taught (school_id, class_id, lesson_id, at, how) values ('testa', $1, $2, $3, 'live')", [s.c8, L, new Date(s.clock.now)]);
  const asked = (await s.ok("teacher", "/taught/class", { cls: s.c8 })).asks.find((x) => x.lesson === L).students.map((x) => x.id);
  assert.deepEqual([asked.includes(s.id(AVA)), asked.includes(s.id(CLEO))], [false, true]);
  // it stays complete in 8X2 when she leaves the group
  const leave = (n) => sql("update enrolments set until_at = $3 where student_id = $1 and class_id = $2 and until_at is null", [s.id(n), group, new Date(s.clock.now)]);
  s.clock.now += 6e4; await leave(AVA);
  assert.deepEqual(await seen(AVA), done);
  // finished by the group's numbers and handed in, but 8X2 asks for more: Incomplete there, with the hand-in shown
  const L2 = M(11);
  await s.ok("admin", "/completion/settings/change", { cls: group, values: { doneGreen: 50 } });
  await s.ok("admin", "/completion/settings/change", { cls: s.c8, values: { doneGreen: 100 } });
  await s.ok(BRAM, "/lesson/load", { lesson: L2, cls: group });
  const some = { ...EMERGING, green1: "11.", green2: "11.", "practice green": "111.." };
  await s.save(BRAM, L2, some); await s.handIn(BRAM, L2, some);
  const less = await seen(BRAM, L2);
  assert.deepEqual([await inClass(group, BRAM, L2), less.status, !!less.handedInAt], ["complete", "incomplete", true]);
  await leave(BRAM); // and out of the group, it's still not "Not started"
  assert.equal((await seen(BRAM, L2)).status, "incomplete");
  for (const cls of [group, s.c8]) await s.ok("admin", "/completion/settings/change", { cls, values: { doneGreen: null } });
  assert.equal((await seen(BRAM, L2)).status, (await status(BRAM, L2)).status, "8X2's numbers back to the usual");
  await sql("update enrolments set until_at = null where class_id = $1 and student_id = any($2)", [group, [s.id(AVA), s.id(BRAM)]]); // back in the group, for the tests below
});

test("moving tier: from 11X1 Higher to 11X2 Foundation, everything they've done stays as it was", async () => {
  s.at("2027-02-16T10:00:00Z");
  const x1 = (await sql("select id from classes where name = '11X1'")).rows[0].id, x2 = (await sql("insert into classes (school_id, name, subject, key_stage, year_group, academic_year, specification, tier) values ('testa', '11X2', 'maths', 4, 11, 2026, 'aqa-8300', 'foundation') returning id")).rows[0].id;
  const N = 9, move = (cls) => sql("with gone as (update enrolments set until_at = $3 where student_id = $1 and until_at is null) insert into enrolments (school_id, student_id, class_id, from_at) values ('testa', $1, $2, $3)", [s.id(N), cls, new Date(s.clock.now)]);
  await s.levels(N, 1, 2);
  await move(x1);
  s.clock.now += 6e4;
  await s.save(N, M(8), EMERGING); await s.handIn(N, M(8), { ...EMERGING, exitA: "31" });
  const all = async () => ({
    status: pick(await status(N, M(8)), "status", "completedAt", "handedInAt", "level"), gap: (await s.ok(N, "/gap/list")).topics, strengths: (await s.ok(N, "/strengths/student")).topics,
    book: (await s.ok(N, "/book/lessons")).rows, work: (await s.open(N, M(8))).work, levels: (await sql("select * from student_levels where student_id = $1", [s.id(N)])).rows,
  });
  const was = await all();
  assert.deepEqual([was.status.status, was.gap.length, was.book.length], ["complete", 1, 1]);
  s.clock.now += 6e4;
  await move(x2);
  assert.deepEqual(await all(), was);
  assert.equal(await inClass(x2, N, M(8)), "complete", "and their new teacher sees it");
  assert.equal((await s.ok("admin", "/gap/class", { cls: x2 })).cls.tier, "foundation");
});

test("one form of id for every subject, and today's names aren't one; a unit's questions can't be about another unit's lesson", async () => {
  s.at("2027-02-23T10:00:00Z");
  const long = "ENGLISHL-Y12-U14-L30"; // the longest there can be
  await addLesson(s.t.admin, long, "v1", { unit: "ENGLISHL-Y12-U14", place: 30 });
  await s.save(CLEO, long, EMERGING);
  assert.ok((await s.open(CLEO, long)).work);
  await s.no(CLEO, "/lesson/load", { lesson: "A".repeat(41) }, 400, "lesson");
  for (const bad of ["U5-L1", "Y7-U6-L1", "MA-Y8-U5", "MA-U5-L1", "MA-Y8-U5-L0", "MA_Y8", "MA Y8 U5", "../MA-Y8-U5-L1", "MA-Y8-U5-L1#1"]) await s.no(CLEO, "/lesson/load", { lesson: bad }, 400, "lesson");
  await assert.rejects(saveGap(s.t.admin, bankOf("MA-Y8-U5", [M(1), SCI(1)])), /MA-Y8-U5's questions are about SCI-Y7-U6-L1, a lesson in SCI-Y7-U6/);
  await assert.rejects(saveTests(s.t.admin, testBank("SCI-Y7-U6", [SCI(1), M(1)])), /a lesson in MA-Y8-U5/);
});
