// Who was absent, and students who never opened a lesson (build step 5, part 2): J's answers of 26 Dec 2026, one test for
// each (platform/DECISIONS.md, "How part 2 works" under build step 5). Everything goes through the real requests, on the
// made-up school. 8X2 has students 1 to 6, all working at Expected.
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { gapSchool } from "./gap_school.js";
import { EXPECTED } from "./gap_fixture.js";

let s, n = 0, L;
const TUE = "2027-01-12T10:00:00Z", WED = "2027-01-13T10:00:00Z", THU = "2027-01-14T10:00:00Z", MONDAY = "2027-01-18T08:00:00.000Z", AFTER = "2027-01-18T08:00:01Z";
const NEXT_WED = "2027-01-20T10:00:00Z", NEXT_THU = "2027-01-21T10:00:00Z", NEXT_MONDAY = "2027-01-25T08:00:00.000Z";
const AVA = 1, BEN = 2, CAL = 3, SAM = 4;
before(async () => {
  s = await gapSchool();
  const lessons = Array.from({ length: 40 }, (_, i) => `MA-Y8-U9-L${i + 1}`);
  for (const l of lessons) await s.lesson(l);
  await s.bank("MA-Y8-U9", lessons);
  for (let i = 1; i <= 6; i++) await s.levels(i, 2, 2);
});
after(async () => s && s.t.stop());
beforeEach(async () => { // a lesson of its own for each test, on a Tuesday
  L = `MA-Y8-U9-L${++n}`;
  s.at(TUE);
  for (const table of ["set_lessons", "taught", "absences", "lesson_checks", "gap", "excused", "not_counted"]) await s.t.admin.query(`delete from ${table}`);
});

const ALL = "exit-missing unfinished-green unfinished-yellow";
const all = (lesson = L) => ({ [`${lesson}#1`]: ALL, [`${lesson}#2`]: ALL });
const mark = (marks, who = "teacher") => s.ok(who, "/taught/absent", { cls: s.c8, lesson: L, marks: Object.fromEntries(Object.entries(marks).map(([k, v]) => [s.id(k), v])) });
const asked = async (who = "teacher", cls = s.c8) => (await s.ok(who, "/taught/class", { cls })).asks.map((a) => [a.lesson, a.students.map((x) => x.id).sort()]);
const others = [5, 6]; // they open it like everyone else
const openAll = async (ids) => { for (const i of ids) await s.open(i, L); };
const due = async (who) => (await s.open(who, L)).due;

test("5. A taught lesson: Absent isn't sent, Here is, and nobody is sent until the teacher answers. The prompt keeps asking", async () => {
  await openAll([SAM, ...others]);
  await s.taughtLive(s.c8, L);
  assert.deepEqual(await asked(), [[L, [AVA, BEN, CAL].map(s.id)]], "only the three who never opened it: it isn't a register");
  await mark({ [AVA]: "absent", [BEN]: "here" });
  assert.deepEqual(await asked(), [[L, [s.id(CAL)]]]);
  assert.deepEqual(await s.list(BEN), {}, "not before the due date");
  s.at(AFTER);
  assert.deepEqual(await s.list(AVA), {}, "absent");
  assert.deepEqual(await s.list(BEN), all(), "there, and never opened it: the same as not finishing");
  assert.deepEqual(await s.list(CAL), {}, "nobody has said");
  assert.deepEqual(await s.list(SAM), all(), "opened it and answered nothing, as before");
  s.at("2027-03-01T10:00:00Z");
  assert.deepEqual(await asked(), [[L, [s.id(CAL)]]], "still asking weeks later");
  assert.deepEqual(await s.list(CAL), {});
  await mark({ [CAL]: "here" });
  assert.deepEqual(await s.list(CAL), all(), "checked straight away, once he answers");
  assert.deepEqual(await asked(), []);
});

test("what the teacher is told: the lesson, when it was taught, when it's due and the names, and no more", async () => {
  await openAll([SAM, ...others]);
  await s.taughtLive(s.c8, L);
  const r = await s.ok("teacher", "/taught/class", { cls: s.c8 }), names = s.t.data.a.students.slice(0, 3).map((x) => ({ id: x.id, name: x.name }));
  assert.deepEqual(r.asks.map((a) => ({ ...a, students: [...a.students].sort((x, y) => (x.id < y.id ? -1 : 1)) })), [{ lesson: L, title: L, taughtAt: "2027-01-12T10:00:00.000Z", due: { at: MONDAY, kind: "automatic" }, students: names }]);
  assert.deepEqual([r.cls, r.may], [s.about8X2, true]);
  const one = await mark({ [AVA]: "absent" });
  assert.deepEqual(one.taught, { at: "2027-01-12T10:00:00.000Z", how: "live" });
  assert.deepEqual(one.students.map((x) => [x.id, x.mark, x.ask]).sort(), [[s.id(1), "absent", false], [s.id(2), null, true], [s.id(3), null, true]]);
});

test("6. Marked Here by mistake, sent on Monday, put right on Tuesday: it comes off at once, whatever the clearing setting", async () => {
  await s.taughtLive(s.c8, L);
  for (const stays of [false, true]) {
    await s.ok("admin", "/gap/settings/change", { values: { gapStays: stays } });
    s.at(TUE);
    await mark({ [AVA]: "here" });
    s.at(AFTER);
    assert.deepEqual(await s.list(AVA), all(), `stays until cleared: ${stays}`);
    s.at("2027-01-19T10:00:00Z");
    await mark({ [AVA]: "absent" });
    assert.deepEqual(await s.list(AVA), {}, `off at once (stays until cleared: ${stays})`);
    // and she starts afresh when she opens it: her own date, told to her, and checked then
    assert.deepEqual(await due(AVA), { at: NEXT_MONDAY, kind: "own" });
    assert.deepEqual(await s.list(AVA), {});
    s.at("2027-01-25T08:00:01Z");
    assert.deepEqual(await s.list(AVA), all());
    await s.t.admin.query("delete from lesson_checks where student_id = $1", [s.id(AVA)]);
    await s.t.admin.query("delete from gap where student_id = $1", [s.id(AVA)]);
  }
  await s.ok("admin", "/gap/settings/change", { values: { gapStays: null } });
});

test("6. The same after she's opened it and started: what came from not finishing goes, wrong answers stay, and she gets her own date", async () => {
  await s.taughtLive(s.c8, L);
  await mark({ [AVA]: "here" });
  s.at("2027-01-19T10:00:00Z");
  assert.deepEqual(await due(AVA), { at: MONDAY, kind: "automatic" }, "opening it after the date doesn't move it: she was there");
  await s.save(AVA, L, { ...EXPECTED, yellow1: "133", yellow2: "..." });
  assert.deepEqual(await s.list(AVA), { [`${L}#1`]: "wrong-yellow", [`${L}#2`]: "unfinished-yellow" });
  await mark({ [AVA]: "absent" });
  assert.deepEqual(await s.list(AVA), { [`${L}#1`]: "wrong-yellow" });
  assert.deepEqual(await due(AVA), { at: NEXT_MONDAY, kind: "own" });
  await s.save(AVA, L, { ...EXPECTED, yellow1: "133", yellow2: "1.." });
  assert.deepEqual(await s.list(AVA), { [`${L}#1`]: "wrong-yellow" }, "still working on it: not checked again until her own date");
  s.at("2027-01-25T08:00:01Z");
  assert.deepEqual(await s.list(AVA), { [`${L}#1`]: "wrong-yellow", [`${L}#2`]: "unfinished-yellow" });
});

test("6. Opened late, then marked Here: he keeps the date he was shown", async () => {
  await s.taughtLive(s.c8, L);
  s.at(NEXT_WED);
  assert.deepEqual(await due(BEN), { at: NEXT_MONDAY, kind: "own" }, "nobody had said, so opening it late gave him his own date");
  s.at(NEXT_THU);
  const r = await mark({ [BEN]: "here" });
  assert.equal(r.students.some((x) => x.id === s.id(BEN)), false, "he's opened it: there's nothing to say about him");
  assert.deepEqual(await due(BEN), { at: NEXT_MONDAY, kind: "own" });
  assert.deepEqual(await s.list(BEN), {});
  s.at("2027-01-25T08:00:01Z");
  assert.deepEqual(await s.list(BEN), all());
});

test("6. Absent, opened late, and only then changed to Here: he still keeps it", async () => {
  await s.taughtLive(s.c8, L);
  await mark({ [BEN]: "absent" });
  s.at(NEXT_WED);
  assert.deepEqual(await due(BEN), { at: NEXT_MONDAY, kind: "own" });
  s.at(NEXT_THU);
  assert.deepEqual((await mark({ [BEN]: "here" })).students.find((x) => x.id === s.id(BEN)).mark, "here");
  assert.deepEqual(await s.list(BEN), {});
  assert.deepEqual(await due(BEN), { at: NEXT_MONDAY, kind: "own" });
});

test("7. A lesson over two days: one mark for the lesson, which the teacher can change to Here", async () => {
  await s.taughtLive(s.c8, L);
  await mark({ [SAM]: "absent" });
  s.at(THU);
  await s.taughtLive(s.c8, L); // the second half
  assert.deepEqual((await asked())[0][1].includes(s.id(SAM)), false, "not asked again");
  await mark({ [SAM]: "here" });
  assert.equal((await s.rows("select count(*)::int as n from absences where student_id = $1", [s.id(SAM)]))[0].n, 1);
  assert.deepEqual(await due(CAL), { at: MONDAY, kind: "automatic" }, "due from the first day");
  s.at(AFTER);
  assert.deepEqual(await s.list(SAM), all());
});

test("8. Its teachers and the school admin mark; leaders look; students, parents, other teachers and other schools get nothing", async () => {
  await s.taughtLive(s.c8, L);
  await s.taughtLive(s.c7, L);
  const marks = { [s.id(AVA)]: "absent" };
  await s.no("leader", "/taught/absent", { cls: s.c8, lesson: L, marks }, 403, "not-your-class");
  await s.no("teacher", "/taught/absent", { cls: s.c7, lesson: L, marks: { [s.id(7)]: "absent" } }, 403, "not-your-class");
  await s.no("teacher", "/taught/absent", { cls: s.c8, lesson: L, marks: { [s.id(7)]: "absent" } }, 403, "not-your-student");
  await s.no("teacher", "/taught/absent", { cls: s.c8, lesson: L, marks: { sbtest001: "absent" } }, 403, "not-your-student");
  for (const who of [AVA, "parent"]) for (const path of ["/taught/class", "/taught/lesson", "/taught/absent"]) await s.no(who, path, { cls: s.c8, lesson: L, marks }, 403, "staff-only");
  await s.no("bAdmin", "/taught/class", { cls: s.c8 }, 403, "not-your-class");
  await s.no("bAdmin", "/taught/absent", { cls: s.c8, lesson: L, marks }, 403, "not-your-class");
  await s.no("teacher", "/taught/class", { cls: s.c7 }, 403, "not-your-class");
  for (const bad of [undefined, {}, [], { [s.id(1)]: "late" }, { [s.id(1)]: null }]) await s.no("teacher", "/taught/absent", { cls: s.c8, lesson: L, marks: bad }, 400, "marks");
  assert.equal((await s.rows("select count(*)::int as n from absences"))[0].n, 0, "none of that saved anything");
  assert.equal((await s.ok("leader", "/taught/class", { cls: s.c8 })).may, false);
  assert.equal((await s.ok("leader", "/taught/lesson", { cls: s.c8, lesson: L })).students.length, 6);
  assert.equal((await mark({ [AVA]: "absent" }, "admin")).may, true);
  assert.deepEqual((await s.rows("select school_id, class_id, mark, by_staff_id from absences")), [{ school_id: "testa", class_id: s.c8, mark: "absent", by_staff_id: s.t.data.a.admin.id }]);
  // the student's own pages don't mention it
  s.at(AFTER);
  for (const [path, body] of [["/lesson/load", { lesson: L }], ["/gap/list", {}], ["/completion/student", { lessons: [L] }], ["/due/student", { lessons: [L] }]]) assert.doesNotMatch(JSON.stringify(await s.ok(AVA, path, body)), /absent|"here"/, path);
});

test("9. A student who joined the class after it was taught doesn't count as there, and isn't asked about", async () => {
  await s.taughtLive(s.c8, L);
  const move = (id, from) => s.t.admin.query("update enrolments set from_at = $2 where student_id = $1 and until_at is null", [s.id(id), from]);
  await move(SAM, "2027-01-15T09:00:00Z"); // Friday
  try {
    assert.equal((await asked())[0][1].includes(s.id(SAM)), false);
    // homework set before they joined is the same (put to J: platform/DECISIONS.md, Open)
    const homework = "MA-Y8-U9-L38";
    await s.set(s.c8, homework, MONDAY);
    s.at(AFTER);
    assert.deepEqual(await s.list(SAM), {});
    assert.deepEqual(await s.list(AVA, homework), all(homework), "the others are");
    assert.deepEqual(await due(SAM), { at: NEXT_MONDAY, kind: "own" });
  } finally { await move(SAM, "2026-09-01T00:00:00Z"); }
});

test("Homework never taught: never opened by its due date counts as not finished, unless they're marked absent", async () => {
  await s.set(s.c8, L, MONDAY);
  await s.handIn(SAM, L, EXPECTED);
  assert.deepEqual(await asked(), [], "teachers aren't asked about homework");
  const before = await s.ok("teacher", "/taught/lesson", { cls: s.c8, lesson: L });
  assert.deepEqual([before.taught, before.students.length, before.students.some((x) => x.ask)], [null, 5, false], "but can see who hasn't opened it");
  s.at(WED);
  await mark({ [AVA]: "absent" }); // told she'll be away
  assert.deepEqual(await s.list(BEN), {}, "not before the due date");
  s.at(AFTER);
  assert.deepEqual(await s.list(AVA), {});
  assert.deepEqual(await s.list(BEN), all());
  assert.deepEqual(await s.list(CAL), all());
  assert.deepEqual(await s.list(SAM), {}, "finished it");
  assert.equal((await s.ok("admin", "/completion/student", { student: s.id(BEN), lessons: [L] })).lessons[L].status, "not-started", "it still says Not started");
  // Ben opens it on Wednesday: it was due on Monday, and it still is. Finishing it takes the topics off, as for anyone late
  s.at(NEXT_WED);
  assert.deepEqual(await due(BEN), { at: MONDAY, kind: "set" });
  assert.deepEqual(await s.list(BEN), all());
  await s.handIn(BEN, L, EXPECTED);
  assert.deepEqual(await s.list(BEN), {});
  // Cal was away as well, and the teacher hears on Thursday
  s.at(NEXT_THU);
  await mark({ [CAL]: "absent" });
  assert.deepEqual(await s.list(CAL), {});
  assert.deepEqual(await due(CAL), { at: NEXT_MONDAY, kind: "own" });
  assert.deepEqual(await due(AVA), { at: NEXT_MONDAY, kind: "own" });
});

test("Homework: the first time they're seen after the date is as they open it, and it's still judged at the date", async () => {
  await s.set(s.c8, L, MONDAY);
  s.at(NEXT_WED);
  assert.deepEqual(await due(BEN), { at: MONDAY, kind: "set" }, "nobody had looked at his list since");
  await s.save(BEN, L, { ...EXPECTED, yellow2: "1.." });
  assert.deepEqual(await s.list(BEN), { [`${L}#2`]: "unfinished-yellow" }, "he has since done the rest");
  const row = await s.row(BEN, `${L}#2`);
  assert.equal(new Date(row.why[0].at ?? MONDAY).toISOString(), MONDAY);
  // and the same if his first word to the server is a save or a hand-in (a page that was offline as it opened)
  await s.save(CAL, L, { ...EXPECTED, yellow2: "1.." });
  assert.deepEqual(await s.list(CAL), { [`${L}#2`]: "unfinished-yellow" });
  await s.handIn(SAM, L, EXPECTED);
  assert.deepEqual(await s.list(SAM), {});
  assert.deepEqual((await s.rows("select student_id as id, counted_at as at, opened_at is not null as opened from lesson_checks where student_id = any($1) order by 1", [[BEN, CAL, SAM].map(s.id)])), [BEN, CAL, SAM].map((x) => ({ id: s.id(x), at: new Date(MONDAY), opened: true })));
});

test("no due date, a date taken off, a class with no deadline: never opened still isn't sent, and nobody is asked", async () => {
  await s.set(s.c8, L, null);
  await s.taughtLive(s.c7, L);
  await s.t.admin.query("insert into settings (school_id, scope, class_id, key, value) values ('testa', 'class', $1, 'due', '\"none\"')", [s.c7]);
  s.at(NEXT_WED);
  for (const who of [AVA, 7]) assert.deepEqual(await s.list(who), {});
  assert.deepEqual([await asked("admin", s.c8), await asked("admin", s.c7)], [[], []]);
  await s.t.admin.query("delete from settings where key = 'due' and class_id = $1", [s.c7]);
  await s.no("teacher", "/taught/absent", { cls: s.c8, lesson: "MA-Y8-U9-L39", marks: { [s.id(1)]: "absent" } }, 409, "not-taught-or-set");
});

test("set for homework and taught in a lesson: taught by the due date, the teacher is asked; taught after it, they're checked at the date", async () => {
  const later = "MA-Y8-U9-L37";
  await s.set(s.c8, L, MONDAY);
  await s.set(s.c8, later, "2027-01-13T08:00:00Z");
  await s.taughtLive(s.c8, L);
  s.at(THU);
  await s.taughtLive(s.c8, later); // gone over in class the day after it was due
  s.at(AFTER);
  assert.deepEqual(await s.list(AVA), all(later));
  assert.deepEqual((await asked()).map(([lesson]) => lesson), [L]);
  await mark({ [AVA]: "here" });
  assert.deepEqual(await s.list(AVA), { ...all(), ...all(later) });
});

test("more than half the class handed in: homework with a date is homework; with no date set, it counts as taught, so the teacher is asked", async () => {
  const set = "MA-Y8-U9-L36";
  await s.set(s.c8, set, MONDAY);
  for (const who of [3, 4, 5, 6]) { await s.handIn(who, L, EXPECTED); await s.handIn(who, set, EXPECTED); }
  assert.deepEqual((await s.rows("select upper(lesson_id) as l, how from taught order by 1")).map((r) => [r.l, r.how]), [[L, "handed"], [set, "handed"]].sort());
  assert.deepEqual(await asked(), [[L, [s.id(1), s.id(2)]]]);
  s.at(AFTER);
  assert.deepEqual(await s.list(AVA), all(set));
  await mark({ [AVA]: "here" });
  assert.deepEqual(await s.list(AVA), { ...all(), ...all(set) });
});

const tap = (lesson = L, on = true) => s.ok("teacher", "/taught/button", { cls: s.c8, lesson, taught: on });

test("Mark as taught, for a lesson on shared devices: nobody is asked about and nobody who never opened it is sent, but Here has them checked", async () => {
  await tap();
  assert.deepEqual((await s.ok("teacher", "/taught/lesson", { cls: s.c8, lesson: L })).due, { at: MONDAY, kind: "automatic" });
  await s.open(SAM, L); // Sam looks at it at home and answers nothing
  assert.deepEqual(await asked(), []);
  await mark({ [AVA]: "here" });
  assert.deepEqual(await asked(), [], "answering for one doesn't start the questions about the rest");
  s.at(AFTER);
  assert.deepEqual([await asked(), await s.list(AVA), await s.list(BEN), await s.list(SAM)], [[], all(), {}, all()], "Ava marked Here, Ben never opened it, Sam did");
  await mark({ [BEN]: "here" });
  assert.deepEqual(await s.list(BEN), all(), "after the date, straight away");
  await mark({ [BEN]: "absent" });
  assert.deepEqual(await s.list(BEN), {});
  s.at(NEXT_WED);
  assert.deepEqual(await due(CAL), { at: NEXT_MONDAY, kind: "own" }, "opened late, like any lesson");
});

test("Done on paper: nobody is asked about, and nobody is checked for not finishing, even if it was noticed too and some opened it", async () => {
  await openAll([SAM, ...others]);
  await s.taughtLive(s.c8, L);
  await s.ok("teacher", "/taught/button", { cls: s.c8, lesson: L, taught: true, paper: true });
  await mark({ [AVA]: "here" });
  s.at(NEXT_WED);
  assert.deepEqual([await asked(), await due(SAM), await due(CAL)], [[], null, null], "no deadline for a student who opens it late, either");
  for (const i of [AVA, BEN, SAM, ...others]) assert.deepEqual(await s.list(i), {}, `student ${i}`);
  // work that was checked before the teacher said so stays checked, as when a deadline is changed
  await tap();
  s.at("2027-01-25T08:00:01Z");
  await s.ok("teacher", "/taught/button", { cls: s.c8, lesson: L, taught: true, paper: true });
  assert.deepEqual([await s.list(SAM), await s.list(BEN)], [all(), {}]);
});

test("Mark as taught and noticed as well, in either order: it doesn't only count because of the tap, so the teacher is asked", async () => {
  for (const first of ["tap", "noticed"]) {
    await s.t.admin.query("delete from taught");
    s.at(TUE);
    await (first === "tap" ? tap() : s.taughtLive(s.c8, L));
    assert.equal((await asked()).length, first === "tap" ? 0 : 1);
    s.at("2027-01-12T10:05:00Z");
    await (first === "tap" ? s.taughtLive(s.c8, L) : tap());
    assert.deepEqual(await asked(), [[L, [1, 2, 3, 4, 5, 6].map(s.id)]], `${first} first`);
    await tap(L, false);
    assert.equal((await asked()).length, 1, "the tap taken back");
  }
});

test("Mark as taught, and more than half the class hands it in, before the due date or after it: the teacher is asked", async () => {
  for (const when of [WED, NEXT_WED]) {
    for (const table of ["taught", "handins", "lesson_checks", "gap"]) await s.t.admin.query(`delete from ${table} where school_id = 'testa'`);
    s.at(TUE);
    await tap();
    s.at(when);
    for (const who of [3, 4, 5]) await s.handIn(who, L, EXPECTED);
    assert.deepEqual(await asked(), [], "3 of 6 is half");
    await s.handIn(6, L, EXPECTED);
    assert.deepEqual((await s.rows("select how from taught order by at")).map((r) => r.how), ["button", "handed"]);
    assert.deepEqual(await asked(), [[L, [AVA, BEN].map(s.id)]], when);
    assert.deepEqual([await s.list(AVA), await s.list(BEN)], [{}, {}], "and nobody is sent until they answer");
    await mark({ [AVA]: "here", [BEN]: "absent" });
    s.at(NEXT_WED);
    assert.deepEqual([await asked(), await s.list(AVA), await s.list(BEN)], [[], all(), {}]);
    await s.t.admin.query("delete from absences");
  }
});

test("homework with a date set, and Mark as taught by that date: it follows the taught rule, so nobody is asked about or sent", async () => {
  await s.set(s.c8, L, MONDAY);
  s.at(WED);
  await tap();
  s.at(AFTER);
  assert.deepEqual([await asked(), await s.list(AVA)], [[], {}]);
  await mark({ [AVA]: "here" });
  assert.deepEqual(await s.list(AVA), all());
  // tapped only after the date: it was homework, and was checked then
  const late = "MA-Y8-U9-L33";
  s.at(TUE);
  await s.set(s.c8, late, MONDAY);
  s.at(NEXT_WED);
  await tap(late);
  assert.deepEqual([await asked(), await s.list(BEN)], [[], all(late)]);
});

test("the teacher isn't asked where the answer would change nothing: excused, no level set, or due before work is checked", async () => {
  await s.taughtLive(s.c8, L);
  await s.t.admin.query("insert into excused (school_id, student_id, lesson_id) values ('testa', $1, $2)", [s.id(AVA), L]);
  await s.levels(BEN, 0, 2);
  try {
    assert.deepEqual(await asked(), [[L, [3, 4, 5, 6].map(s.id)]]);
    await s.t.admin.query("update schools set due_checks_from = '2027-02-01T00:00:00Z' where id = 'testa'");
    assert.deepEqual(await asked(), []);
    await s.set(s.c8, "MA-Y8-U9-L35", MONDAY);
    s.at(AFTER);
    assert.deepEqual(await s.list(CAL), {}, "homework due before then isn't checked either");
    await s.t.admin.query("update schools set due_checks_from = null where id = 'testa'");
    assert.deepEqual([await asked(), await s.list(CAL)], [[], {}]);
  } finally {
    await s.levels(BEN, 2, 2);
    await s.t.admin.query("update schools set due_checks_from = '2027-01-01T00:00:00Z'");
  }
});

test("work the import brought over counts as having opened it: handed in, saved, or only opened", async () => {
  await s.set(s.c8, L, MONDAY);
  await s.t.admin.query("insert into handins (school_id, student_id, class_id, lesson_id, draft, handed_in_at) values ('testa', $1, $2, $3, false, '2026-12-01')", [s.id(1), s.c8, L]);
  await s.t.admin.query("insert into lesson_progress (school_id, student_id, lesson_id, state, whiteboard, save_no, saved_at) values ('testa', $1, $2, '{}', '', 1, '2026-12-01')", [s.id(2), L]);
  await s.t.admin.query("insert into sign_ins (school_id, student_id, class_id, what, lesson_id, at) values ('testa', $1, $2, 'Opened lesson', $3, '2026-12-01')", [s.id(3), s.c8, L]);
  s.at(AFTER);
  for (const who of [1, 2, 3]) assert.deepEqual(await s.list(who), {}, s.id(who));
  assert.deepEqual(await s.list(4), all());
});

test("Mind the Gap off for a student: what's kept for later goes too, once they're marked absent", async () => {
  await s.set(s.c8, L, MONDAY);
  await s.levels(AVA, 2, 0);
  try {
    s.at(AFTER);
    await s.ok("teacher", "/gap/class", { cls: s.c8 });
    const held = async () => (await s.rows("select held from gap where student_id = $1 order by objective", [s.id(AVA)])).map((r) => Object.keys(r.held || {}).sort().join(" "));
    assert.deepEqual(await held(), [ALL, ALL]);
    await mark({ [AVA]: "absent" });
    assert.deepEqual(await held(), ["", ""]);
  } finally { await s.levels(AVA, 2, 2); }
});

test("homework they never opened: they get questions on every one of its topics, until they've cleared them", async () => {
  const opened = "MA-Y8-U9-L32", from = async (body = {}) => { const q = await s.ok(AVA, "/gap/next", body); return [q.topic, q.recorded]; };
  await s.t.admin.query("delete from handins where student_id = $1", [s.id(AVA)]);
  await s.handIn(AVA, opened, EXPECTED); // finished, so it puts nothing on the list
  await s.set(s.c8, L, MONDAY);
  s.at(AFTER);
  assert.deepEqual(await s.list(AVA), all());
  const topics = [`${L}#1`, `${L}#2`];
  for (const topic of topics) assert.deepEqual(await from({ topic }), [topic, true], "one topic");
  const mixture = new Set();
  for (let i = 0; i < 40; i++) { const [topic, recorded] = await from(); assert.equal(recorded, true); mixture.add(topic); }
  assert.deepEqual([...mixture].sort(), topics, "a mixture: only what's on the list, not the lesson they did open");
  for (const topic of topics) {
    for (let i = 0; i < 30 && !(await s.answer(AVA, topic)).cleared; i++);
    assert.equal((await s.ok(AVA, "/gap/list", {})).topics.find((x) => x.topic === topic).cleared, true, "and they can clear it");
  }
  assert.equal((await s.ok(AVA, "/gap/list", {})).total, 0);
  for (const topic of topics) await s.ok(AVA, "/gap/remove", { topic });
  for (let i = 0; i < 10; i++) { const [topic, recorded] = await from(); assert.deepEqual([topic.split("#")[0], recorded], [opened, false], "nothing left to clear: extra practice, from the lesson they opened"); }
});

test("never opened isn't a lesson they've worked on: with nothing on the list, extra practice doesn't come from it", async () => {
  await s.set(s.c8, L, MONDAY);
  s.at(AFTER);
  await s.list(AVA);
  await s.t.admin.query("delete from gap where student_id = $1", [s.id(AVA)]);
  assert.equal((await s.rows("select count(*)::int as n from lesson_checks where student_id = $1", [s.id(AVA)]))[0].n, 1);
  await s.t.admin.query("delete from handins where student_id = $1", [s.id(AVA)]);
  assert.equal((await s.ok(AVA, "/gap/next", {})).question, null);
});

test("a check that never happened leaves no trace in the strengths record", async () => {
  await s.set(s.c8, L, MONDAY);
  s.at(AFTER);
  assert.deepEqual(await s.list(AVA), all());
  assert.equal((await s.rows("select count(*)::int as n from mastery_evidence where student_id = $1 and objective like $2", [s.id(AVA), `${L}#%`]))[0].n, 0, "a blank is never wrong");
});

test("the teacher marking, students opening and saving, and three people looking, all at the same moment: nothing refused, nothing lost", async () => {
  await s.taughtLive(s.c8, L);
  await s.set(s.c8, "MA-Y8-U9-L34", MONDAY);
  s.at(NEXT_WED);
  const work = [];
  for (let round = 0; round < 4; round++) {
    work.push(mark({ 1: round % 2 ? "absent" : "here", 2: "here", 3: "absent" }), mark({ 3: "absent", 2: "here", 1: "here" }, "admin"),
      ...[1, 2, 3, 4, 5, 6].map((i) => s.open(i, "MA-Y8-U9-L34")), ...[4, 5, 6].map((i) => s.open(i, L)),
      s.ok("teacher", "/gap/class", { cls: s.c8 }), s.ok("leader", "/taught/class", { cls: s.c8 }), s.ok("admin", "/strengths/class", { cls: s.c8 }));
  }
  await Promise.all(work);
  await mark({ 1: "absent" });
  assert.deepEqual(await s.list(1, L), {});
  assert.deepEqual(await s.list(2, L), all());
  for (const i of [1, 2, 3, 4, 5, 6]) assert.deepEqual(await s.list(i, "MA-Y8-U9-L34"), all("MA-Y8-U9-L34"));
  assert.equal((await s.rows("select count(*)::int as n from errors where message like 'Work couldn''t be checked%'"))[0].n, 0);
});
