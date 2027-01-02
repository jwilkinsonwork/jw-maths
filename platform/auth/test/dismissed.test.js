// A lesson opened by mistake and marked "Don't count it" (J, 1 Jan 2027: D1 to D4, setting one, being noticed in it again, and its own Undo, in
// platform/DECISIONS.md, "Step 6b"), through the real requests. J's example all the way: 8A, in Unit 5, open Unit 9, Lesson 1 by mistake, and reach it properly weeks later.
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { gapSchool } from "./gap_school.js";
import { topicsOf, did, EXPECTED } from "./gap_fixture.js";
import { readBank, saveBank } from "../../db/scripts/do_now_bank.js";
import { newRow, bringUpToDate, markChanged, takeOffDismissed, putBackDismissed, step } from "../src/gapRules.js";
import { noticeTaught } from "../src/taught.js";
import { nextMidnight, schoolDay } from "../src/london.js";

let s;
const ONE = "MA-Y8-U9-L1", TWO = "MA-Y8-U9-L2", FIVE = "MA-Y8-U5-L5", SIX = "MA-Y8-U5-L6", ALL = [FIVE, SIX, ONE, TWO];
const AVA = 1, BEN = 2, CAL = 3, SAM = 4, MIA = 5, LEO = 6, CLASS = [AVA, BEN, CAL, SAM, MIA, LEO]; // made up
const BLANK = "exit-missing unfinished-green unfinished-yellow"; // opened, and nothing answered
before(async () => {
  s = await gapSchool();
  await s.t.admin.query("update classes set name = '8A' where id = $1", [s.c8]);
  // Unit 9, Lesson 1's Do Now has a question on Unit 5, Lesson 5. Unit 5, Lesson 6's has one on Unit 9, Lesson 1
  await s.lesson(FIVE); await s.lesson(SIX, { topics: topicsOf({ donow: [[`${ONE}#2`, 0], null, null, null] }) });
  await s.lesson(ONE, { topics: topicsOf({ donow: [[`${FIVE}#1`, 0], null, null, null] }) }); await s.lesson(TWO);
  await s.bank("MA-Y8-U5", [FIVE, SIX]); await s.bank("MA-Y8-U9", [ONE, TWO]);
  await saveBank(s.t.admin, readBank(Object.fromEntries(ALL.map((l) => [l, { t: "Made up", u: "Unit", i: { "a0-green-0": { l: "Question 1", v: [{ q: l, a: "7", p: [{ t: "num", v: 7, label: "" }] }] } } }]))));
});
after(async () => s && s.t.stop());
beforeEach(async () => {
  for (const x of ["do_now_sets", "do_now_cycle", "tags", "set_lessons", "taught", "absences", "lesson_checks", "gap", "excused", "not_counted", "handins", "lesson_progress", "lesson_completion", "lesson_completed", "sign_ins", "lesson_visits", "marks"]) await s.t.admin.query(`delete from ${x}`);
  await s.t.admin.query("delete from settings where key in ('dnMode', 'gapStays', 'holidays')");
  s.saves = {};
  for (const n of CLASS) await s.levels(n, 2, 2);
});

const on = (day, time = "10:00") => s.at(`2027-${day}T${time}:00Z`); // January to March: London is on UTC
const count = (dismissed, lesson = ONE) => s.ok("teacher", "/taught/dont-count", { cls: s.c8, lesson, dismissed }), dismiss = (lesson = ONE) => count(true, lesson);
const press = (taught = true, lesson = ONE) => s.ok("teacher", "/taught/button", { cls: s.c8, lesson, taught });
const due = async (n, lesson = ONE) => (await s.open(n, lesson)).due;
const own = (at) => ({ at, kind: "own" }), automatic = (at) => ({ at, kind: "automatic" });
// the class does a lesson, and everyone gets its first question wrong
async function lessonDone(lesson) {
  await s.taughtLive(s.c8, lesson);
  for (const n of CLASS) await s.handIn(n, lesson, EXPECTED, { chapter: { unit: lesson.slice(0, 8), stats: { v: 5, qs: [{ k: "a0-green-0", r: 3 }] } } });
}
const doNow = (n, lesson) => s.ok(n, "/do-now", { lesson, ...(typeof n === "string" && { cls: s.c8 }) });
const first = (x) => x.qs[0] && [x.qs[0].src, x.qs[0].tag.split(" · ")[0]];
const mix = () => s.t.admin.query("insert into settings (school_id, scope, class_id, key, value) values ('testa', 'class', $1, 'dnMode', '\"mix\"')", [s.c8]);

// ---------- D1: the lesson's own Do Now ----------

test("D1. 8A reach Unit 9, Lesson 1 properly: it has a new Do Now, made that day, not the one from the day of the mistake", async () => {
  await mix();
  on("01-11"); await lessonDone(FIVE);
  on("01-12"); const mistake = await doNow(AVA, ONE); let saved = 0;
  const told = async () => [(await s.open(AVA, ONE)).doNow, (await s.save(AVA, ONE, { donow: "1".repeat(++saved) })).doNow]; // when it was made, as her page is told when it opens and saves
  assert.deepEqual(first(mistake), [`${FIVE}|a0-green-0`, "LAST LESSON"]);
  await s.taughtLive(s.c8, ONE); await dismiss();
  on("01-12", "15:00"); assert.equal((await doNow(BEN, ONE)).made, mistake.made, "the same day: the one they had");
  assert.deepEqual(await told(), [mistake.made, mistake.made]);
  on("01-26"); await lessonDone(SIX);

  on("02-03", "09:00"); await press();
  assert.deepEqual([(await doNow("leader", ONE)).made, (await doNow("leader", ONE)).qs], [null, null], "a leader looking doesn't make it, and isn't shown the old one");
  on("02-03"); assert.deepEqual(await told(), [null, null], "Ava's page may still have the old one: it's told that isn't it, so it asks");
  const now = await doNow(BEN, ONE); assert.deepEqual(await told(), [now.made, now.made]);
  assert.deepEqual([now.made, first(now)], [s.clock.now, [`${SIX}|a0-green-0`, "LAST LESSON"]], "made that day, from the lesson they've just done");
  on("02-04"); for (const who of [AVA, CAL, "teacher", "leader"]) assert.deepEqual(await doNow(who, ONE).then((x) => [x.made, first(x)]), [now.made, first(now)], "and it's everyone's from then on");
  assert.deepEqual(now.qs.map((q) => q?.tag.split(" · ")[0]), ["LAST LESSON", undefined, "LAST MONTH", undefined], "Unit 5, Lesson 5 was three weeks ago now");
  assert.deepEqual(await s.rows("select question, times_shown from do_now_cycle where class_id = $1 order by 1", [s.c8]), [FIVE, SIX].map((l) => ({ question: `${l}|a0-green-0`, times_shown: 1 })), "and being in the old one doesn't count as a turn");
});

test("D1. A lesson that was never dismissed keeps its Do Now, and so does one dismissed before it was made", async () => {
  await mix();
  on("01-11"); await lessonDone(FIVE);
  on("01-12"); const { made } = await doNow(AVA, TWO);
  on("01-13"); await s.taughtLive(s.c8, ONE); await dismiss(ONE); on("01-14"); const later = await doNow(AVA, ONE);
  on("02-03"); await press(true, TWO); await press(true, ONE);
  assert.deepEqual([(await doNow(BEN, TWO)).made, (await doNow(BEN, ONE)).made], [made, later.made]);
});

// ---------- D2: who was there ----------

test("D2. Sam opened it by mistake and then missed the real lesson: the same as Ava, who never opened it, with the same later deadline", async () => {
  on("01-12"); for (const n of [BEN, CAL, SAM, MIA]) await s.open(n, ONE);
  await s.save(SAM, ONE, { donow: "11" }); await s.handIn(MIA, ONE, { ...EXPECTED, yellow1: "333" }); // some of them had started
  await s.taughtLive(s.c8, ONE);
  await s.ok("teacher", "/taught/absent", { cls: s.c8, lesson: ONE, marks: { [s.id(LEO)]: "here" } }); // said of the mistake
  on("01-12", "10:20"); await dismiss();
  on("01-12", "10:25"); await s.save(SAM, ONE, { donow: "111" }); // his page was still open
  on("02-03"); assert.deepEqual((await press()).due, automatic("2027-02-08T08:00:00.000Z"));
  await s.open(BEN, ONE); await s.open(CAL, ONE);

  const view = async () => (await s.ok("teacher", "/taught/lesson", { cls: s.c8, lesson: ONE })).students.map((x) => [x.id, x.mark, x.openedAt, x.ask]);
  const never = (n) => [s.id(n), null, null, false];
  assert.deepEqual((await view()).sort(), [AVA, SAM, LEO].map(never), "these three haven't opened it. What was said about the mistake isn't about this lesson, and nobody is asked. Mia had handed hers in, so she counts as there");
  on("02-09");
  for (const n of [BEN, CAL]) assert.deepEqual(await s.list(n), { [`${ONE}#1`]: BLANK, [`${ONE}#2`]: BLANK }, "there, and didn't finish");
  assert.deepEqual(await s.list(MIA), { [`${ONE}#1`]: "wrong-yellow" }, "what Mia had handed in is checked like anyone's who was there");
  for (const n of [AVA, SAM, LEO]) assert.deepEqual(await s.list(n), {}, "not there, so not sent");
  for (const n of [AVA, SAM]) assert.deepEqual(await due(n), own("2027-02-15T08:00:00.000Z"), "their own deadline, from opening it late");
  assert.deepEqual(await due(BEN), automatic("2027-02-08T08:00:00.000Z"));
  on("02-10"); for (const n of [AVA, SAM]) assert.deepEqual(await s.list(n), {}, "not before it");
  on("02-16"); for (const n of [AVA, SAM]) assert.deepEqual(await s.list(n), { [`${ONE}#1`]: BLANK, [`${ONE}#2`]: BLANK }, "then checked like anyone");
});

test("D2. What counts as opening it since, and what doesn't", async () => {
  const seen = async (n) => (await s.ok("teacher", "/taught/lesson", { cls: s.c8, lesson: ONE })).students.find((x) => x.id === s.id(n)) === undefined; // not listed: they've opened it
  on("01-12"); for (const n of CLASS) { await s.open(n, ONE); await s.save(n, ONE, { donow: "1", exitA: "3" }); }
  await s.taughtLive(s.c8, ONE); on("01-12", "10:20"); await dismiss();
  on("02-03"); await press();
  for (const n of CLASS) assert.equal(await seen(n), false);
  const handedIn = await s.ok("admin", "/lesson/hand-in-for", { student: s.id(AVA), lesson: ONE, no: s.saves[`${AVA} ${ONE}`], version: "v1", id: crypto.randomUUID(), chapter: { unit: "MA-Y8-U9", title: ONE, html: "<p>page</p>" } });
  assert.equal(handedIn.handedIn, true);
  assert.equal(await seen(AVA), true, "a member of staff has handed it in for Ava, now that it counts: that's handed in, as for any lesson");
  await s.save(BEN, ONE, { donow: "11" }); assert.equal(await seen(BEN), true, "working in a page that's been open all along, now that it counts");
  await s.handIn(CAL, ONE, EXPECTED); assert.equal(await seen(CAL), true, "handing it in");
  await s.ok("teacher", "/taught/absent", { cls: s.c8, lesson: ONE, marks: { [s.id(SAM)]: "here" } });
  on("02-09"); assert.deepEqual(Object.keys(await s.list(SAM)), [`${ONE}#1`, `${ONE}#2`], "the teacher says Sam was there, so he's checked");
  assert.deepEqual(await s.list(MIA), {});
});

test("D2. Set as homework after it was dismissed: opening it by mistake doesn't get anyone out of it, or in to it", async () => {
  on("01-12"); for (const n of [BEN, SAM]) await s.open(n, TWO);
  await s.ok("teacher", "/taught/button", { cls: s.c8, lesson: TWO, taught: true }); on("01-12", "10:20"); await dismiss(TWO);
  on("02-03"); await s.set(s.c8, TWO, "2027-02-08T08:00:00Z"); await s.open(BEN, TWO);
  await s.ok("teacher", "/taught/absent", { cls: s.c8, lesson: TWO, marks: { [s.id(SAM)]: "absent" } });
  on("02-09"); assert.deepEqual([Object.keys(await s.list(BEN)).length, await s.list(SAM)], [2, {}]);
  assert.deepEqual(await due(SAM, TWO), own("2027-02-15T08:00:00.000Z"));
});

test("D2. Extra practice, with nothing on the list, doesn't come from a lesson only opened by mistake", async () => {
  on("01-12"); await s.open(AVA, FIVE); await s.handIn(AVA, ONE, EXPECTED); await s.taughtLive(s.c8, ONE);
  const from = async () => { const out = new Set(); for (let i = 0; i < 30; i++) out.add((await s.ok(AVA, "/gap/next")).lesson); return [...out].sort(); };
  assert.deepEqual(await from(), [FIVE, ONE], "before it's dismissed");
  on("01-12", "10:20"); await dismiss(); assert.deepEqual(await from(), [FIVE]);
  on("02-03"); await press(); await s.open(AVA, ONE); assert.deepEqual(await from(), [FIVE, ONE]);
});

test("D2 and D3. Another lesson that's still dismissed changes nothing for one that counts again", async () => {
  on("01-12"); await s.taughtLive(s.c7, TWO); await s.t.admin.query("insert into not_counted (school_id, class_id, lesson_id, at) values ('testa', $1, $2, $3)", [s.c7, TWO, new Date(s.clock.now)]);
  await s.taughtLive(s.c8, ONE); on("01-12", "10:20"); await dismiss();
  on("02-03"); await press(); await s.open(AVA, ONE);
  on("02-09"); assert.deepEqual(Object.keys(await s.list(AVA)), [`${ONE}#1`, `${ONE}#2`]);
});

// ---------- D3: Mind the Gap ----------

// Unit 9, Lesson 1 opened by mistake on 12 January, its deadline passed on the 18th, and dismissed on the 19th
async function mistakeOnLists() {
  on("01-12"); for (const n of CLASS) await s.open(n, ONE);
  await s.taughtLive(s.c8, ONE);
  await s.handIn(CAL, ONE, { ...EXPECTED, donow: "3111", yellow1: "333" }); // wrong answers, and one in its Do Now about Unit 5
  on("01-19");
  const both = { [`${ONE}#1`]: BLANK, [`${ONE}#2`]: BLANK };
  for (const n of [AVA, BEN, SAM, MIA]) assert.deepEqual(await s.list(n), both);
  assert.deepEqual(await s.list(CAL), { [`${FIVE}#1`]: `donow:${ONE}`, [`${ONE}#1`]: "wrong-yellow" });
  return both;
}
const totals = async () => Object.fromEntries((await s.ok("teacher", "/gap/class", { cls: s.c8 })).students.map((x) => [Number(x.id.slice(-3)), x.total]));

test("D3. Dismissed: what it put on their lists comes off, whatever the reason and the setting. A topic another lesson put on too stays for that", async () => {
  await s.ok("admin", "/gap/settings/change", { values: { gapStays: true } }); // topics stay until they're cleared
  await mistakeOnLists();
  await s.handIn(BEN, SIX, { ...EXPECTED, donow: "3111" }); // Unit 5, Lesson 6's Do Now asks about it too, and Ben gets that wrong
  assert.deepEqual(await s.list(BEN), { [`${ONE}#1`]: BLANK, [`${ONE}#2`]: `donow:${SIX} ${BLANK}` });
  assert.deepEqual(await totals(), { [AVA]: 2, [BEN]: 2, [CAL]: 2, [SAM]: 2, [MIA]: 2, [LEO]: 2 });
  const mine = await s.ok(AVA, "/gap/list");

  on("01-19", "11:00"); await dismiss();
  const now = await s.ok(AVA, "/gap/list");
  assert.deepEqual([mine.total, now], [2, { ...mine, subjects: mine.subjects.map((x) => ({ ...x, total: 0 })), total: 0, topics: [] }], "what Ava sees: the topics are gone, and nothing says why");
  for (const n of [AVA, CAL, SAM, MIA, LEO]) assert.deepEqual(await s.list(n), {});
  assert.deepEqual(await s.list(BEN), { [`${ONE}#2`]: `donow:${SIX}` });
  assert.deepEqual(await totals(), { [AVA]: 0, [BEN]: 1, [CAL]: 0, [SAM]: 0, [MIA]: 0, [LEO]: 0 });
  assert.equal((await s.strength(CAL, `${ONE}#1`)).status !== undefined, true, "the strengths record still has the work they did");
});

test("D3. A topic Sam has started stays, with his progress, however the lesson is dismissed. No work disappears", async () => {
  const both = await mistakeOnLists(), T = `${ONE}#1`;
  await s.answer(SAM, T); await s.answer(SAM, T);
  await s.ok(MIA, "/gap/next", { topic: T }); // Mia has only looked at a question
  const was = await s.row(SAM, T);
  on("01-19", "11:00"); await dismiss();
  assert.deepEqual([await s.list(SAM), await s.row(SAM, T)], [{ [T]: BLANK }, was], "the other one, which he hadn't started, comes off");
  assert.equal(was.run, 2);
  assert.deepEqual(await s.list(MIA), {}, "nothing answered yet, so not started");
  await s.answer(SAM, T); assert.equal((await s.row(SAM, T)).run, 3, "and he can carry on");

  // it's taught, its new deadline passes, and then that's undone
  on("02-03"); await press(); await s.open(SAM, ONE); await s.open(AVA, ONE);
  on("02-09"); assert.deepEqual(await s.list(SAM), both); await s.answer(AVA, `${ONE}#2`);
  await press(false);
  assert.deepEqual([Object.keys(await s.list(SAM)), (await s.row(SAM, T)).run, Object.keys(await s.list(AVA))], [[T], 3, [`${ONE}#2`]]);
});

test("D3. Dismissed while Ava is on the topic's first question: her answer is still marked, and isn't recorded. Then she's given another topic", async () => {
  await mistakeOnLists(); await s.handIn(AVA, FIVE, { ...EXPECTED, yellow1: "333" });
  const { topic, question } = await s.ok(AVA, "/gap/next", { topic: `${ONE}#1` });
  on("01-19", "11:00"); await dismiss();
  assert.deepEqual(await s.ok(AVA, "/gap/answer", { topic, question, answers: [question] }), { ok: true, right: true, recorded: false });
  assert.equal((await s.ok(AVA, "/gap/next")).topic, `${FIVE}#1`);
  assert.deepEqual(await s.list(AVA), { [`${FIVE}#1`]: "wrong-yellow" });
});

test("D3. Marked as taught later: the usual rules add topics at the new deadline, and Undo takes them off again", async () => {
  const both = await mistakeOnLists();
  on("01-19", "11:00"); await dismiss();
  await s.handIn(MIA, ONE, { ...EXPECTED, yellow1: "333" }); // after it was dismissed, and with the page still open from before
  on("01-20"); await s.open(LEO, ONE); await s.handIn(LEO, ONE, { ...EXPECTED, yellow2: "333" }); // Leo does it at home
  for (const n of CLASS) assert.deepEqual(await s.list(n), {}, "while it's dismissed, nothing from it goes on a list");

  on("02-03"); assert.deepEqual((await press()).due, automatic("2027-02-08T08:00:00.000Z"));
  for (const n of [AVA, BEN, CAL]) await s.open(n, ONE);
  for (const n of [AVA, BEN, CAL, SAM, MIA]) assert.deepEqual(await s.list(n), {}, "not before the deadline");
  assert.deepEqual(await s.list(LEO), { [`${ONE}#2`]: "wrong-yellow" }, "Leo had handed it in since it was dismissed: that counts as soon as the lesson does");
  on("02-09");
  const after = async () => Promise.all(CLASS.map((n) => s.list(n)));
  const taught = [both, both, { [`${FIVE}#1`]: `donow:${ONE}`, [`${ONE}#1`]: "wrong-yellow" }, {}, { [`${ONE}#1`]: "wrong-yellow" }, { [`${ONE}#2`]: "wrong-yellow" }]; // all but Sam, who didn't come back to it
  assert.deepEqual(await after(), taught);
  await press(false); assert.deepEqual(await after(), [{}, {}, {}, {}, {}, {}], "undone: dismissed again");
  on("02-10"); assert.deepEqual((await press()).due, automatic("2027-02-15T08:00:00.000Z")); assert.deepEqual(await s.list(AVA), {});
  on("02-16"); assert.deepEqual(await after(), taught, "and taught again: checked at the newest deadline");
});

test("D3. While Mind the Gap is off for a student, topics flagged from it go too", async () => {
  on("01-12"); await s.levels(LEO, 2, 0); await s.open(LEO, ONE); await s.taughtLive(s.c8, ONE);
  on("01-19"); const flagged = async () => (await s.ok("teacher", "/gap/flagged", { student: s.id(LEO) })).flagged.map((x) => x.topic);
  assert.deepEqual(await flagged(), [`${ONE}#1`, `${ONE}#2`]);
  on("01-19", "11:00"); await dismiss(); assert.deepEqual(await flagged(), []);
});

test("D3. A teacher's mark changed later doesn't bring a topic back for what came off", () => {
  const g = newRow(), x = { t: 1, lesson: ONE, gapLevel: 2, stays: false, hasQuestions: true }, missing = { why: "exit-missing", level: 2, prov: true, up: [] }, wrong = { why: "exit-wrong", level: 2, prov: true, up: [], marked: true };
  const r = (went, teacher) => ({ exitA: [{ k: "exA0", lo: 1, went, teacher }], exitB: [] });
  bringUpToDate(g, { found: [missing] }, x);
  markChanged(g, r(3, true), { question: "exA0", was: null }, x, () => bringUpToDate(g, { found: [wrong, missing] }, { ...x, t: 2 }));
  assert.deepEqual([g.listed, Object.keys(g.reasons).sort()], [true, ["exit-missing", "exit-wrong"]]);
  assert.equal(takeOffDismissed(g, ONE, { goes: () => true, own: true, t: 3, gapLevel: 2 }), true);
  markChanged(g, r(0, false), { question: "exA0", was: 0 }, x, () => bringUpToDate(g, { found: [], markedWrong: false }, { ...x, t: 4 }));
  assert.deepEqual([g.listed, g.reasons], [false, {}]);
});

// ---------- D4: the Do Now ----------

test("D4. Dismissed this week: it isn't recapped as the last lesson, or for a mistake, a misconception or a check. Once it counts, it is", async () => {
  await mix();
  on("01-11"); await lessonDone(FIVE);
  on("01-12"); await lessonDone(ONE); await dismiss();
  const ask = async (mode) => (await s.ok("teacher", "/do-now/change", { cls: s.c8, lesson: TWO, mode })).qs.filter(Boolean).map((q) => [q.src, q.tag.split(" · ")[0]]);
  on("01-13"); assert.deepEqual([await ask("mix"), await ask("mistakes")], [[[`${FIVE}|a0-green-0`, "LAST LESSON"]], [[`${FIVE}|a0-green-0`, "OUR MISTAKES"]]]);
  await s.t.admin.query("insert into tags (school_id, student_id, class_id, lesson_id, question, misconception, status, at) values ('testa', $1, $2, $3, 'a0-green-0', 'A mix-up', 'open', $4)", [s.id(AVA), s.c8, ONE, new Date(s.clock.now)]);
  assert.deepEqual(await ask("mistakes"), [[`${FIVE}|a0-green-0`, "OUR MISTAKES"]], "nor for a misconception tag");
  await s.t.admin.query("delete from tags"); await s.t.admin.query("delete from do_now_cycle");
  await s.t.admin.query("insert into do_now_cycle (school_id, class_id, question, status, times_shown, last_shown, next_check) values ('testa', $1, $2, 'Secured', 1, $3, $3)", [s.c8, `${ONE}|a0-green-0`, new Date(s.clock.now - 864e5)]);
  assert.deepEqual(await ask("mistakes"), [[`${FIVE}|a0-green-0`, "OUR MISTAKES"]], "nor as a 2-week check");
  await s.t.admin.query("delete from do_now_cycle");

  await press(); on("01-14");
  assert.deepEqual([await ask("mix"), (await ask("mistakes")).map(([src]) => src).sort()], [[[`${ONE}|a0-green-0`, "LAST LESSON"]], [`${FIVE}|a0-green-0`, `${ONE}|a0-green-0`]], "marked as taught: yesterday's lesson");
  await press(false); assert.deepEqual(await ask("mix"), [[`${FIVE}|a0-green-0`, "LAST LESSON"]], "undone: left out again");
});

// ---------- how any Do Now is made, and D1 ----------

test("D1. The new Do Now is made just as any lesson's is: by the first student to open it, at any time, at home, for the whole class", async () => {
  await mix(); on("01-11"); await lessonDone(FIVE);
  on("01-12"); await doNow(BEN, ONE); await s.taughtLive(s.c8, ONE); await dismiss();
  on("01-16", "21:30"); // a Saturday night. Unit 5, Lesson 6 has never been opened or taught, and Unit 9, Lesson 1 is still dismissed
  const made = {}; for (const l of [SIX, ONE]) made[l] = await doNow(AVA, l);
  on("01-18", "09:00"); for (const l of [SIX, ONE]) {
    assert.equal(made[l].made, Date.parse("2027-01-16T21:30:00Z"), `${l}: Ava's opening it made it`);
    for (const who of [CAL, "teacher"]) assert.deepEqual(await doNow(who, l), { ...made[l] }, `${l}: and it's the class's`);
  }
});

// ---------- dismissed, and then set by a teacher (fifth round, 2) ----------

const card = async () => (await s.ok("teacher", "/home/teacher")).classes.find((c) => c.id === s.c8);
const asked = async () => (await s.ok("teacher", "/do-now/change", { cls: s.c8, lesson: TWO, mode: "mix" })).qs.filter(Boolean).map((q) => q.src.split("|")[0]);
const about = async (lesson = ONE) => { const r = await s.ok("teacher", "/taught/lesson", { cls: s.c8, lesson }); return { taught: r.taught, undo: r.undo, due: r.due?.at ?? null, dismissedAt: r.dismissedAt }; };
// the live database says these students have it open now, as noticing asks it once a minute
const notice = async (...who) => (await noticeTaught({ db: s.t.db, now: () => s.clock.now, live: { whosIn: async () => ({ students: new Set(who.map(s.id)), screens: new Set() }) } })).map((x) => x.lesson);
const visits = async (n, lesson = ONE) => { await s.open(n, lesson); await s.ok(n, "/live/open", { lesson, page: `page-of-${n}-on-${new Date(s.clock.now).toISOString().slice(0, 10)}` }); }; // as a page does
const MON = "2027-02-08T08:00:00.000Z";

// 8A did Unit 5, Lesson 5 on the 11th, opened Unit 9, Lesson 1 by mistake on the 12th, and most of them handed something in. It was
// dismissed that afternoon, and their teacher has now set it for Monday 8 February
const handsIn = (n) => s.handIn(n, ONE, EXPECTED, { chapter: { unit: "MA-Y8-U9", stats: { v: 5, qs: [{ k: "a0-green-0", r: 3 }] } } });
async function dismissedThenSet() {
  on("01-11"); await lessonDone(FIVE);
  on("01-12"); for (const n of CLASS) await visits(n);
  for (const n of [AVA, BEN, CAL, SAM]) await handsIn(n);
  assert.deepEqual(await notice(...CLASS), [ONE]); assert.equal((await card()).last.id, ONE);
  on("01-12", "15:00"); await dismiss(); assert.equal((await card()).last.id, FIVE);
  on("02-01"); assert.equal((await s.ok("teacher", "/due/change", { cls: s.c8, lesson: ONE, due: MON })).due[ONE].at, MON);
}
const notYet = async () => {
  const c = await card();
  assert.deepEqual([c.last.id, c.next.id, c.set.id, c.support.unit], [FIVE, SIX, ONE, "Unit 5"], "set, and not taught yet");
  assert.deepEqual(await asked(), [FIVE], "the last lesson they did, as far as the Do Now goes");
  assert.deepEqual(await about(), { taught: null, undo: false, due: MON, dismissedAt: "2027-01-12T15:00:00.000Z" });
};
const taughtNow = async (how, at) => {
  const c = await card();
  assert.deepEqual([c.last.id, c.last.at, c.next.id], [ONE, at, TWO]);
  const x = await about(); assert.deepEqual([x.taught, x.due, x.dismissedAt], [{ at, how }, MON, how === "button" ? null : "2027-01-12T15:00:00.000Z"], "it can be undone until \"Mark as taught\" is pressed");
  on("02-04"); assert.deepEqual(await asked(), [ONE, FIVE], "yesterday's lesson, and one from last month");
  on("02-09"); assert.equal((await card()).support.unit, "Unit 9", "its deadline has passed");
};

test("Dismissed, then set: 8A's card doesn't say they've been taught it until they're noticed in it again, and only opening it since counts", async () => {
  await dismissedThenSet(); await notYet();
  on("02-03"); await s.t.admin.query("update lesson_visits set seen_at = $1", [new Date(s.clock.now)]); // pages left open since the mistake
  assert.deepEqual(await notice(...CLASS), [], "the live database says they're all in, from pages that were open before it was dismissed");
  for (const n of [AVA, BEN, CAL]) await visits(n);
  assert.deepEqual(await notice(...CLASS), [], "three of the six have opened it since: not more than half"); await notYet();
  on("02-03", "10:05"); await visits(SAM); assert.deepEqual(await notice(...CLASS), [ONE]); assert.deepEqual(await notice(...CLASS), [], "only once");
  await taughtNow("live", "2027-02-03T10:05:00.000Z");
});

test("Dismissed, then set: taught when the teacher marks it as taught. Undo makes it set, and not taught yet", async () => {
  await dismissedThenSet();
  on("02-03"); await press(); assert.equal((await about()).undo, true);
  await press(false); await notYet();
  await press(); await taughtNow("button", "2027-02-03T10:00:00.000Z");
});

test("Dismissed, then set: taught when more than half the class have handed it in since", async () => {
  await dismissedThenSet();
  on("02-03"); for (const n of [AVA, MIA, LEO]) await handsIn(n);
  await notYet(); // four had handed it in by mistake, and three have since
  on("02-03", "10:20"); await handsIn(BEN);
  await taughtNow("handed", "2027-02-03T10:20:00.000Z");
});

test("Dismissed, then set: what the class handed in later that same day, from the mistaken lesson, doesn't make it count", async () => {
  on("01-12"); await s.taughtLive(s.c8, ONE); for (const n of CLASS) await s.open(n, ONE);
  on("01-12", "10:20"); await dismiss(); on("01-12", "10:40"); for (const n of [AVA, BEN, CAL, SAM]) await handsIn(n); // four of the six
  on("02-01"); await s.ok("teacher", "/due/change", { cls: s.c8, lesson: ONE, due: MON }); assert.deepEqual((await about()).taught, null);
  on("02-03"); for (const n of [AVA, BEN, MIA]) await handsIn(n); assert.deepEqual((await about()).taught, null);
  await handsIn(LEO); assert.deepEqual((await about()).taught, { at: "2027-02-03T10:00:00.000Z", how: "handed" }, "four have since");
});

test("Dismissed and not set: being handed in doesn't make it count. Setting it does, if enough have handed it in since", async () => {
  on("01-12"); await s.taughtLive(s.c8, ONE); on("01-12", "15:00"); await dismiss();
  on("01-20", "19:00"); for (const n of CLASS) { await visits(n); await s.handIn(n, ONE, EXPECTED); } // at home, one evening
  assert.deepEqual(await notice(...CLASS), []); assert.deepEqual([(await about()).taught, (await card()).last], [null, null]);
  await s.ok("teacher", "/taught/button", { cls: s.c8, lesson: ONE, taught: false }); assert.equal((await s.rows("select 1 from taught")).length, 1, "taking back a press that was never made does nothing");
  on("02-01"); await s.ok("teacher", "/due/change", { cls: s.c8, lesson: ONE, due: MON });
  assert.deepEqual((await about()).taught, { at: "2027-02-01T10:00:00.000Z", how: "handed" }, "from when it was set: until then it didn't count");
});

// ---------- dismissed, and then noticed live (sixth round, C) ----------

const asks = async () => (await s.ok("teacher", "/taught/class", { cls: s.c8 })).asks.map((x) => [x.lesson, x.taughtAt, x.due.at, x.students.map((y) => y.id).sort()]);
const NOT_TAUGHT = { taught: null, undo: false, due: null, dismissedAt: "2027-01-11T10:20:00.000Z" };
// 8A did Unit 5, Lesson 5 on Friday 8 January, and sat down to Unit 9, Lesson 1 by mistake on Monday 11th
async function mondaysMistake() {
  on("01-08"); await lessonDone(FIVE);
  on("01-11"); for (const n of CLASS) await visits(n); assert.deepEqual(await notice(...CLASS), [ONE]);
  on("01-11", "10:20"); await dismiss(); assert.deepEqual(await about(), NOT_TAUGHT);
}
const stillOpen = () => s.t.admin.query("update lesson_visits set seen_at = $1", [new Date(s.clock.now)]); // pages that have been open all along

test("C. Dismissed on Monday with 8A still in it: not noticed that day, even if they open it again. Taught for real weeks later, it's noticed, and everything dates from then", async () => {
  await mix(); await mondaysMistake();
  for (const time of ["10:21", "10:45"]) { on("01-11", time); await stillOpen(); assert.deepEqual(await notice(...CLASS), [], "they're still sitting in it"); }
  on("01-11", "10:50"); for (const n of [AVA, BEN, CAL, MIA]) await visits(n); // four of them reload the page
  assert.deepEqual(await notice(...CLASS), [], "opening it again that day doesn't undo it"); assert.deepEqual(await about(), NOT_TAUGHT);
  const c = await card(); assert.deepEqual([c.last.id, c.next.id], [FIVE, SIX]);

  on("02-03"); for (const n of [AVA, BEN, CAL]) await visits(n); // Wednesday 3 February
  assert.deepEqual(await notice(AVA, BEN, CAL), [], "three of the six: not more than half"); assert.deepEqual(await about(), NOT_TAUGHT);
  on("02-03", "10:05"); await visits(MIA); assert.deepEqual(await notice(AVA, BEN, CAL, MIA), [ONE]); assert.deepEqual(await notice(AVA, BEN, CAL, MIA), [], "only once");
  const at = "2027-02-03T10:05:00.000Z", now = await card();
  assert.deepEqual(await about(), { taught: { at, how: "live" }, undo: false, due: MON, dismissedAt: NOT_TAUGHT.dismissedAt }, "its date, and a deadline of the next Monday after it");
  assert.deepEqual([now.last.id, now.last.at, now.next.id], [ONE, at, TWO]);
  assert.deepEqual(await asks(), [[ONE, at, MON, [SAM, LEO].map(s.id)]], "who was absent that day? They'd both opened it, by mistake");
  for (const n of [BEN, CAL, MIA]) await handsIn(n);
  on("02-04"); assert.deepEqual((await asked())[0], ONE, "it's yesterday's lesson in the next Do Now");
  on("02-09"); assert.deepEqual([(await card()).support.unit, Object.keys(await s.list(AVA)), await s.list(LEO)], ["Unit 9", [`${ONE}#1`, `${ONE}#2`], {}], "its deadline has passed, for the ones who were there");
});

// Seventh round, 2 (J, 2 Jan 2027): openings count from the next school day, or from when it's set or marked as taught that same day
test("2. Opening it again on the day it was dismissed isn't being there. From the next school day, it is", async () => {
  await mondaysMistake(); on("01-11", "10:50"); await visits(SAM); // he reloads the page
  on("01-12", "07:00"); await s.open(LEO, ONE); // Tuesday, before school: the next school day
  on("02-03"); for (const n of [AVA, BEN, CAL, MIA]) await visits(n); assert.deepEqual(await notice(AVA, BEN, CAL, MIA), [ONE]);
  assert.deepEqual((await asks()).map((x) => x[3]), [[s.id(SAM)]], "was Sam absent? Leo opened it on a later day");
  on("02-09"); assert.deepEqual([await s.list(SAM), Object.keys(await s.list(LEO)).length], [{}, 2], "so Sam's unfinished work isn't sent to Mind the Gap");
  assert.deepEqual(await due(SAM), own("2027-02-15T08:00:00.000Z"), "he opens it late, and has his own deadline");
});

test("2. Dismissed on a Friday before a holiday: the next school day is the one school opens again", async () => {
  await s.t.admin.query("insert into settings (school_id, scope, key, value) values ('testa', 'school', 'holidays', '[{\"from\":\"2027-01-18\",\"to\":\"2027-01-19\"}]')");
  on("01-15"); for (const n of CLASS) await s.open(n, ONE); await s.taughtLive(s.c8, ONE); on("01-15", "11:00"); await dismiss();
  const opens = async () => (await s.rows("select next_school_day('testa', $1) as at", [new Date("2027-01-15T11:00:00Z")]))[0].at.toISOString(); assert.equal(await opens(), "2027-01-20T00:00:00.000Z");
  for (const [n, day] of [[AVA, "01-16"], [BEN, "01-18"], [CAL, "01-19"], [SAM, "01-20"]]) { on(day); await s.open(n, ONE); }
  on("02-03"); await press();
  const never = async () => (await s.ok("teacher", "/taught/lesson", { cls: s.c8, lesson: ONE })).students.map((x) => x.id).sort();
  assert.deepEqual(await never(), [AVA, BEN, CAL, MIA, LEO].map(s.id), "a Saturday and two days of the holiday don't count. Wednesday does");
});

test("2. The next school day is the same one school hours go by", async () => {
  const hours = { 1: ["08:30", "15:30"], 2: ["08:30", "15:30"], 3: ["08:30", "15:30"], 4: [], 5: ["08:30", "12:00"] }, holidays = [{ from: "2026-12-21", to: "2027-01-03" }, { from: "2027-03-25", to: "2027-04-09" }, { from: "not a day", to: "2027-06-30" }];
  for (const [key, value] of [["hours", hours], ["holidays", holidays]]) await s.t.admin.query("insert into settings (school_id, scope, key, value) values ('testa', 'school', $1, $2)", [key, JSON.stringify(value)]);
  const days = Array.from({ length: 130 }, (_, i) => Date.UTC(2026, 11, 14 + i, 9 + (i % 14), 50)); // mid-December to April, when the clocks change
  const said = (await s.rows("select next_school_day('testa', t) as at from unnest($1::timestamptz[]) with ordinality as x (t, n) order by n", [days.map((d) => new Date(d))])).map((r) => r.at.toISOString());
  const real = holidays.slice(0, 2), next = (ms) => { let d = nextMidnight(ms); while (!schoolDay(d, hours, real)) d = nextMidnight(d); return new Date(d).toISOString(); };
  assert.deepEqual(said, days.map(next));
  await s.t.admin.query("delete from settings where key = 'hours'");
});

test("2. The exception: set, or marked as taught, that same day. Openings count from that moment, and not before it", async () => {
  for (const [how, say] of [["marked as taught", () => press()], ["set", () => s.ok("teacher", "/due/change", { cls: s.c8, lesson: ONE, due: "2027-01-18T08:00:00Z" })]]) {
    for (const x of ["lesson_checks", "lesson_visits", "taught", "not_counted", "set_lessons", "sign_ins", "gap", "handins", "lesson_progress"]) await s.t.admin.query(`delete from ${x}`);
    s.saves = {}; await mondaysMistake();
    on("01-11", "10:50"); await visits(SAM); // before the teacher says so
    on("01-11", "11:30"); await say();
    on("01-11", "11:40"); for (const n of [AVA, BEN, CAL, MIA]) await visits(n); // after it
    assert.deepEqual(await notice(...CLASS), [ONE], how);
    assert.deepEqual((await asks()).map((x) => x[3]), [[SAM, LEO].map(s.id)], `${how}: who was absent?`);
    on("01-19"); assert.deepEqual([Object.keys(await s.list(AVA)).length, await s.list(SAM)], [2, {}], how);
  }
});

test("C. Only opening it since the dismissal counts, and only from the next school day: not at a weekend, in a holiday or out of school hours", async () => {
  await s.t.admin.query("insert into settings (school_id, scope, key, value) values ('testa', 'school', 'holidays', '[{\"from\":\"2027-01-18\",\"to\":\"2027-01-18\"}]')");
  on("01-15"); for (const n of CLASS) await visits(n); await notice(...CLASS); // a Friday
  on("01-15", "11:00"); await dismiss();
  on("01-15", "14:00"); for (const n of CLASS) await visits(n); assert.deepEqual(await notice(...CLASS), [], "the same day");
  for (const [day, time] of [["01-16", "10:00"], ["01-18", "10:00"], ["01-19", "07:30"]]) { on(day, time); for (const n of CLASS) await visits(n); assert.deepEqual(await notice(...CLASS), [], `${day} ${time}`); }
  on("01-19"); assert.deepEqual(await notice(...CLASS), [ONE], "Tuesday morning, in school");

  await s.t.admin.query("delete from taught"); await s.t.admin.query("delete from lesson_checks"); await s.t.admin.query("delete from lesson_visits"); await s.t.admin.query("delete from not_counted");
  on("01-20"); for (const n of CLASS) await visits(n); await notice(...CLASS); on("01-20", "10:30"); await dismiss();
  on("01-21"); await stillOpen(); assert.deepEqual(await notice(...CLASS), [], "the next day, from pages that were open before it was dismissed");
  for (const n of [AVA, BEN, CAL, MIA]) await visits(n); assert.deepEqual(await notice(...CLASS), [ONE]);
});

test("C. Noticed again, \"Don't count it\" can be pressed again. Each Undo undoes the last one", async () => {
  await mondaysMistake(); const first = { at: "2027-01-11T10:00:00.000Z", how: "live" }, second = { at: "2027-01-12T10:00:00.000Z", how: "live" };
  on("01-12"); for (const n of CLASS) await visits(n); assert.deepEqual(await notice(...CLASS), [ONE]); assert.deepEqual((await about()).taught, second);
  on("01-12", "11:00"); await dismiss(); assert.deepEqual([(await about()).taught, (await card()).last.id], [null, FIVE]);
  on("01-12", "12:00"); for (const n of CLASS) await visits(n); assert.deepEqual(await notice(...CLASS), [], "not again that day");
  on("01-13"); for (const n of CLASS) await visits(n); assert.deepEqual(await notice(...CLASS), [ONE]);
  assert.deepEqual((await about()).taught, { at: "2027-01-13T10:00:00.000Z", how: "live" });
  await count(false); assert.deepEqual([(await about()).taught, (await about()).dismissedAt], [second, NOT_TAUGHT.dismissedAt], "the second one's gone, and what came after it. The first can still be undone");
  await count(false); assert.deepEqual([(await about()).taught, (await about()).dismissedAt], [first, null], "and now it was Monday's lesson all along");
  assert.deepEqual([(await s.rows("select 1 from taught where lesson_id = $1", [ONE])).length, (await s.rows("select 1 from not_counted")).length], [1, 0]);
});

test("Marked as taught after it was dismissed, it can be noticed live as well, that day too: the teacher is then asked who was absent", async () => {
  await mondaysMistake(); on("01-11", "11:00"); await press(); // the teacher changes their mind, and the class opens it again
  for (const n of [AVA, BEN, CAL, MIA]) await visits(n); assert.deepEqual(await notice(...CLASS), [ONE]);
  const at = "2027-01-11T11:00:00.000Z", who = [SAM, LEO].map(s.id); assert.deepEqual(await asks(), [[ONE, at, "2027-01-18T08:00:00.000Z", who]]);
  assert.equal((await about()).undo, true); await press(false); // that day, "Mark as taught" is all that makes it count
  assert.deepEqual([await about(), await asks()], [NOT_TAUGHT, []]);
  // on a later day, being noticed stands by itself, as for any lesson
  on("02-03"); await press(); on("02-03", "10:05"); for (const n of [AVA, BEN, CAL, MIA]) await visits(n); assert.deepEqual(await notice(...CLASS), [ONE]);
  assert.equal((await about()).undo, false); await press(false); assert.deepEqual((await about()).taught, { at: "2027-02-03T10:05:00.000Z", how: "live" });
  assert.deepEqual((await asks()).map((x) => x[3]), [who]);
});

// ---------- work handed in before it was dismissed (sixth round, B) ----------

// Cal finished it on the day of the mistake, with one question wrong. Sam handed in a little of it. Nobody has asked for either again
test("Work handed in before the dismissal, once the lesson counts again: finished work is complete, and nothing is lost", async () => {
  on("01-11"); await lessonDone(FIVE); on("01-12"); for (const n of CLASS) await visits(n); await notice(...CLASS);
  await s.handIn(CAL, ONE, { ...EXPECTED, yellow1: "333" }); await s.handIn(SAM, ONE, { green1: "111" });
  const work = () => s.rows("select student_id, save_no, state from lesson_progress where lesson_id ilike $1 order by 1", [ONE]), handins = () => s.rows("select student_id, handed_in_at, book_path, stats from handins where lesson_id = $1 order by 1", [ONE]);
  const before = [await work(), await handins()]; assert.equal(before[1].length, 2);
  const his = async (n) => { const r = await s.ok("teacher", "/completion/class", { cls: s.c8, lessons: [ONE] }), x = r.students.find((y) => y.id === s.id(n)).lessons[ONE]; return [x.status, x.handedInAt]; };
  on("01-12", "15:00"); await dismiss();
  on("02-03"); for (const n of [AVA, BEN, MIA, LEO]) await visits(n); assert.deepEqual(await notice(AVA, BEN, MIA, LEO), [ONE]);

  const then = "2027-01-12T10:00:00.000Z";
  assert.deepEqual([await his(CAL), await his(SAM)], [["complete", then], ["incomplete", then]], "as they left it, and as it was handed in");
  assert.deepEqual([await work(), await handins()], before);
  assert.equal((await s.open(CAL, ONE)).need.status, "complete", "what his own page says");
  await s.ok("teacher", "/due/change", { cls: s.c8, lesson: ONE, due: MON }); const { set } = await card();
  assert.deepEqual([set.id, set.finished, set.of], [ONE, 1, 6], "set as homework too, Home counts Cal as finished");
});

// Seventh round, 1 (J, 2 Jan 2027): they count as there
test("1. Work handed in before the dismissal: they count as there once the lesson counts again. Nobody asks if they were absent, and it's checked at the deadline", async () => {
  on("01-11"); await lessonDone(FIVE); on("01-12"); for (const n of CLASS) await visits(n); await notice(...CLASS);
  await s.handIn(CAL, ONE, { ...EXPECTED, yellow1: "333" }); await s.handIn(SAM, ONE, { green1: "111" }); // Sam's isn't finished
  on("01-12", "15:00"); await dismiss(); on("01-20"); assert.deepEqual([await s.list(CAL), await s.list(SAM)], [{}, {}], "while it's dismissed");
  on("02-03"); for (const n of [AVA, BEN, MIA]) await visits(n); assert.deepEqual(await notice(AVA, BEN, MIA), [], "three of the six are in it now: what Cal and Sam did then isn't being in it");
  await visits(LEO); assert.deepEqual(await notice(AVA, BEN, MIA, LEO), [ONE]);
  assert.deepEqual([await asks(), (await s.ok("teacher", "/taught/lesson", { cls: s.c8, lesson: ONE })).students], [[], []], "the teacher isn't asked about either of them");
  for (const n of [CAL, SAM]) assert.deepEqual(await s.list(n), {}, "not before the deadline");
  on("02-09"); assert.deepEqual((await card()).support, { unit: "Unit 9", count: 4 }, "missing: the four who were there and haven't handed it in. Not Cal or Sam");
  const wrong = { [`${ONE}#1`]: "wrong-yellow" }, left = { [`${ONE}#1`]: "exit-missing unfinished-yellow", [`${ONE}#2`]: BLANK };
  assert.deepEqual([await s.list(CAL), await s.list(SAM)], [wrong, left], "what Cal got wrong, and what Sam left");
  const [k] = await s.rows("select checked_at, checked_why from lesson_checks where student_id = $1 and lesson_id = $2", [s.id(CAL), ONE]); assert.deepEqual([k.checked_at.toISOString(), k.checked_why], [MON, "due"]);
  on("02-10"); await s.open(CAL, ONE); assert.deepEqual([await s.list(CAL), await due(CAL)], [wrong, automatic(MON)], "opening it again later doesn't move that, or take it off");
  on("02-16"); assert.deepEqual(await s.list(CAL), wrong);
});

test("1. Opening it again before the deadline, the student who'd handed it in still has the class's deadline, and being in it helps it to be noticed", async () => {
  await mondaysMistake(); on("01-11", "10:15"); await s.handIn(CAL, ONE, { ...EXPECTED, yellow1: "333" });
  await s.t.admin.query("update handins set handed_in_at = $1 where lesson_id = $2", [new Date("2027-01-11T10:15:00Z"), ONE]);
  on("02-03"); for (const n of [AVA, BEN, MIA, CAL]) await visits(n); assert.deepEqual(await notice(AVA, BEN, MIA, CAL), [ONE]);
  assert.deepEqual([await due(CAL), await s.list(CAL)], [automatic(MON), {}]);
  on("02-09"); assert.deepEqual(await s.list(CAL), { [`${ONE}#1`]: "wrong-yellow" });
});

test("1. Finished but never handed in, handed in later on the day of the dismissal, or with no deadline: none of it is lost", async () => {
  on("01-12"); for (const n of [AVA, BEN, CAL]) await s.open(n, ONE); await s.taughtLive(s.c8, ONE);
  await s.save(AVA, ONE, { ...EXPECTED, yellow1: "333" }); // finished, and she didn't press hand in
  on("01-12", "10:20"); await dismiss(); on("01-12", "10:40"); await s.handIn(BEN, ONE, { ...EXPECTED, yellow1: "333" }); // his page was still open
  on("02-03"); await press(); const wrong = { [`${ONE}#1`]: "wrong-yellow" };
  assert.deepEqual((await s.ok("teacher", "/taught/lesson", { cls: s.c8, lesson: ONE })).students.map((x) => x.id).sort(), [CAL, SAM, MIA, LEO].map(s.id), "Cal only opened it");
  for (const n of [AVA, BEN]) assert.deepEqual(await s.list(n), {}, "at the deadline");
  on("02-09"); assert.deepEqual([await s.list(AVA), await s.list(BEN), await s.list(CAL)], [wrong, wrong, {}]);
  await press(false); assert.deepEqual(await s.list(BEN), {}); await s.ok("teacher", "/taught/button", { cls: s.c8, lesson: ONE, taught: true, paper: true });
  assert.deepEqual([await s.list(AVA), await s.list(BEN)], [{}, wrong], "on paper, so with no deadline: a hand-in is checked as soon as the lesson counts, as any is");
});

// ---------- its own Undo (fifth round, 4) ----------

// everything a dismissal could change. Not when a row was last saved
const everything = async () => Object.fromEntries(await Promise.all(["lesson_checks", "gap", "absences", "do_now_sets", "do_now_cycle", "not_counted", "taught", "lesson_progress", "handins", "mastery", "mastery_evidence"].map(async (x) =>
  [x, (await s.rows(`select to_jsonb(x) - 'id' - 'created_at' - 'updated_at' - 'school_id' as r from ${x} x`)).map((y) => JSON.stringify(y.r)).sort()])));

test("Undo: pressed by accident in 8A's real lesson, and noticed a week later. It's as if it had never been pressed", async () => {
  await mix(); on("01-11"); await lessonDone(FIVE); on("01-12"); await doNow(AVA, ONE);
  const both = await mistakeOnLists(); // here it wasn't a mistake: the lesson was taught on the 12th, and its deadline passed on the 18th
  await s.answer(SAM, `${ONE}#1`);
  const look = async () => ({ lists: await Promise.all(CLASS.map((n) => s.list(n))), card: await card(), due: await due(AVA), mine: await s.ok(AVA, "/gap/list"), do: await doNow(AVA, ONE) });
  const seen = await look(), before = await everything();

  on("01-19", "11:00"); assert.equal((await dismiss()).dismissedAt, "2027-01-19T11:00:00.000Z");
  on("01-25"); assert.deepEqual([await s.list(AVA), await s.list(CAL), Object.keys(await s.list(SAM))], [{}, {}, [`${ONE}#1`]], "gone from their lists, but for the one Sam had started");
  for (const n of [AVA, MIA]) await s.open(n, ONE); // they open it again, which is what counts while it's dismissed
  assert.notEqual((await doNow(BEN, ONE)).made, seen.do.made, "and it has a new Do Now");

  on("01-26"); const back = await count(false); assert.deepEqual([back.dismissedAt, back.taught], [null, { at: "2027-01-12T10:00:00.000Z", how: "live" }]);
  assert.deepEqual(await everything(), before);
  assert.deepEqual(await look(), seen);
  assert.deepEqual(seen.lists[0], both);
  await count(false); assert.deepEqual(await everything(), before, "pressing Undo again changes nothing");
  assert.equal((await s.rows("select 1 from not_counted_kept")).length, 0, "and nothing is kept any more");
});

test("Undo: what's been done since stays done", async () => {
  await mix(); on("01-11"); await lessonDone(FIVE); on("01-12"); await doNow(AVA, ONE);
  const both = await mistakeOnLists(), T = `${ONE}#1`; await s.answer(SAM, T);
  on("01-19", "11:00"); await dismiss();
  on("01-20");
  await s.answer(SAM, T); // Sam carries on with the topic he'd started
  await s.handIn(BEN, ONE, { ...EXPECTED, yellow1: "333" }); // Ben does the lesson at home
  await s.handIn(MIA, SIX, { ...EXPECTED, donow: "3111" }); await s.answer(MIA, `${ONE}#2`); // another lesson's Do Now puts one back on Mia's list, and she starts it
  const switched = await s.ok("teacher", "/do-now/change", { cls: s.c8, lesson: ONE, mode: "spaced" });
  await count(false);
  assert.deepEqual([await s.list(SAM), (await s.row(SAM, T)).run], [both, 2]);
  assert.deepEqual([await s.list(MIA), (await s.row(MIA, `${ONE}#2`)).run], [{ [`${ONE}#1`]: BLANK, [`${ONE}#2`]: `donow:${SIX} ${BLANK}` }, 1], "both reasons, and her progress");
  assert.deepEqual(await s.list(BEN), { [T]: "wrong-yellow" }, "what he handed in counts, and he's finished the rest");
  assert.equal((await doNow(AVA, ONE)).made, switched.made, "the teacher switched the Do Now: that's theirs");
});

// D (sixth round). 8A's lesson has the Do Now made on the 12th. They open it again on the 25th, while it's dismissed, so it has a new one
async function newerDoNow() {
  await mix(); on("01-11"); await lessonDone(FIVE); on("01-12"); const old = await doNow(AVA, ONE); await mistakeOnLists();
  await lessonDone(SIX); // something newer for a Do Now to ask about
  on("01-19", "11:00"); const look = async () => ({ lists: await Promise.all(CLASS.map((n) => s.list(n))), card: await card(), about: await about() }), seen = await look(), before = await everything();
  await dismiss();
  on("01-25"); const newer = await doNow(BEN, ONE); assert.notDeepEqual(first(newer), first(old));
  return { old, newer, look, seen, before };
}
// a student's page saves their work, with the Do Now it has and how they did in it
const answers = (n, set, marks) => s.save(n, ONE, { ...did({ donow: marks }), dnSet: { lesson: ONE, made: set.made, mode: set.mode, qs: set.qs } }, { raw: true });
// what Undo puts back apart from the Do Now, for everyone but these
const apart = ({ do_now_sets, do_now_cycle, ...x }, leave = []) => Object.fromEntries(Object.entries(x).map(([k, rows]) => [k, rows.filter((r) => !leave.some((n) => r.includes(`"${s.id(n)}"`)))]));
const theDoNow = async () => [await s.rows("select mode, questions, made_at, checked_at from do_now_sets where class_id = $1 and lesson_id = $2", [s.c8, ONE]), await s.rows("select question, status, times_shown, last_shown, next_check from do_now_cycle where class_id = $1 order by 1", [s.c8])];

test("Undo: somebody has answered the newer Do Now, so it stays, with its answers. Everything else goes back", async () => {
  const { newer, look, seen, before } = await newerDoNow();
  on("01-25", "10:10"); await answers(BEN, newer, "2"); const was = await theDoNow();
  const his = async () => JSON.parse((await s.open(BEN, ONE)).work.state), work = await his(); assert.equal(work.dn0.ok, true);
  on("01-26"); await count(false);
  assert.deepEqual(await theDoNow(), was, "the questions, when it was made, and every question's place in the cycle");
  for (const n of [AVA, BEN, CAL, "teacher"]) assert.equal((await doNow(n, ONE)).made, newer.made);
  assert.deepEqual([(await s.open(BEN, ONE)).doNow, await his()], [newer.made, work], "his page isn't told to change it");
  assert.deepEqual(apart(await everything(), [BEN]), apart(before, [BEN]), "all the others, row by row");
  const now = await look(); assert.deepEqual([now.about, now.card.support.unit, now.lists.filter((_, i) => CLASS[i] !== BEN)], [seen.about, seen.card.support.unit, seen.lists.filter((_, i) => CLASS[i] !== BEN)]);
  assert.deepEqual(Object.keys(now.lists[CLASS.indexOf(BEN)]), [`${SIX}#1`, `${ONE}#1`, `${ONE}#2`], "Ben has the lesson's topics back too, and what he didn't get right first time in the newer Do Now");
  await count(false); assert.deepEqual(await theDoNow(), was, "pressing Undo again changes nothing");
});

test("Undo: nobody has answered the newer Do Now, so the old one comes back. Opening it, or answers to the old one, aren't answering it", async () => {
  const { old, newer, look, seen, before } = await newerDoNow();
  await answers(CAL, old, "1"); // a page that still has the old one: not the newer one's question
  await s.save(MIA, ONE, { green1: "1" }); await doNow(AVA, ONE); // the newer one is open in front of Ava, and Mia has done something else
  on("01-26"); await count(false);
  for (const n of [AVA, CAL, "teacher"]) assert.deepEqual(await doNow(n, ONE), typeof n === "string" ? await doNow("teacher", ONE) : old);
  assert.equal((await s.open(AVA, ONE)).doNow, old.made); assert.notEqual(old.made, newer.made);
  assert.deepEqual(apart(await everything(), [CAL, MIA]), apart(before, [CAL, MIA]));
  const now = await look(); assert.deepEqual([now.about, now.lists[0]], [seen.about, seen.lists[0]]);
});

test("Undo: an answer that's gone again isn't one, and another class's or an earlier Do Now's don't count", async () => {
  const { old, newer } = await newerDoNow();
  await answers(BEN, newer, "1"); await s.save(BEN, ONE, { green1: "1" }); // he clears it
  await s.levels(7, 2, 2); await s.t.admin.query("insert into lesson_checks (school_id, student_id, lesson_id, opened_at, answered) values ('testa', $1, $2, $3, $4)", [s.id(7), ONE, new Date(s.clock.now), JSON.stringify({ [`dn0 ${newer.qs[0].src}`]: s.clock.now })]); // in 7Y1
  await s.t.admin.query("update lesson_checks set answered = answered || $3 where student_id = $1 and lesson_id = $2", [s.id(CAL), ONE, JSON.stringify({ [`dn0 ${newer.qs[0].src}`]: newer.made - 1 })]);
  await count(false); assert.equal((await doNow(AVA, ONE)).made, old.made);
});

test("Undo: a deadline that passed while it was dismissed counts, and so does what the teacher had said about who was there", async () => {
  on("01-12"); for (const n of [AVA, BEN, CAL, MIA]) await visits(n); await notice(AVA, BEN, CAL, MIA);
  await s.ok("teacher", "/taught/absent", { cls: s.c8, lesson: ONE, marks: { [s.id(LEO)]: "here" } });
  on("01-13"); await dismiss(); on("01-20"); for (const n of CLASS) assert.deepEqual(await s.list(n), {});
  await count(false);
  for (const n of [AVA, BEN, CAL, MIA, LEO]) assert.deepEqual(await s.list(n), { [`${ONE}#1`]: BLANK, [`${ONE}#2`]: BLANK });
  assert.deepEqual(await s.list(SAM), {}, "nobody has said whether Sam was there");
  assert.deepEqual((await s.ok("teacher", "/taught/class", { cls: s.c8 })).asks.map((x) => x.students.map((y) => y.id)), [[s.id(SAM)]]);
});

test("Undo, when the lesson has been marked as taught since: that's taken back first. Each Undo only undoes its own button", async () => {
  await mistakeOnLists(); const lists = () => Promise.all(CLASS.map((n) => s.list(n))), was = await lists();
  on("01-19", "11:00"); await dismiss();
  on("02-03"); await press(); await s.open(AVA, ONE);
  await s.no("teacher", "/taught/dont-count", { cls: s.c8, lesson: ONE, dismissed: false }, 409, "taught-since");
  on("02-09"); assert.notDeepEqual(await lists(), was);
  await press(false); assert.deepEqual(await lists(), [{}, {}, {}, {}, {}, {}]);
  await count(false); assert.deepEqual(await lists(), was);
  assert.deepEqual((await about()).taught, { at: "2027-01-12T10:00:00.000Z", how: "live" });
});

const MON1 = "2027-02-01T08:00:00.000Z";
// Seventh round, 3 (J, 2 Jan 2027). 8A did Unit 9, Lesson 1 on 12 January, its deadline passed on the 18th, and "Don't count it" was pressed by
// accident on the 19th. They were noticed in it again on the 26th, and that date's deadline, 1 February, has passed too
async function noticedAgain() {
  await mix(); on("01-11"); await lessonDone(FIVE);
  on("01-12"); await doNow(AVA, ONE); for (const n of [AVA, BEN, CAL, MIA]) await visits(n); assert.deepEqual(await notice(AVA, BEN, CAL, MIA), [ONE]);
  await s.handIn(CAL, ONE, { ...EXPECTED, yellow1: "333" }); await s.handIn(MIA, ONE, EXPECTED); // Cal got one wrong, and Mia got it all right
  const say = (marks) => s.ok("teacher", "/taught/absent", { cls: s.c8, lesson: ONE, marks }); await say({ [s.id(SAM)]: "here", [s.id(LEO)]: "absent" });
  on("01-19"); const look = async () => ({ lists: await Promise.all(CLASS.map((n) => s.list(n))), card: await card(), about: await about(), asks: await asks(), due: await Promise.all([AVA, CAL].map((n) => due(n))) });
  const seen = await look(), before = await everything();
  assert.deepEqual(seen.about, { taught: { at: "2027-01-12T10:00:00.000Z", how: "live" }, undo: false, due: "2027-01-18T08:00:00.000Z", dismissedAt: null });
  assert.deepEqual(seen.lists, [{ [`${ONE}#1`]: BLANK, [`${ONE}#2`]: BLANK }, { [`${ONE}#1`]: BLANK, [`${ONE}#2`]: BLANK }, { [`${ONE}#1`]: "wrong-yellow" }, { [`${ONE}#1`]: BLANK, [`${ONE}#2`]: BLANK }, {}, {}]);
  on("01-19", "11:00"); await dismiss();
  on("01-26"); for (const n of [AVA, BEN, SAM, LEO]) await visits(n); assert.deepEqual(await notice(AVA, BEN, SAM, LEO), [ONE]);
  return { look, seen, before, say };
}

test("3. Undo after 8A have been noticed in it again on a later day: everything's back as if it had never been pressed, with its original date", async () => {
  const { look, seen, before } = await noticedAgain();
  const now = await about(); assert.deepEqual([now.taught, now.due, now.dismissedAt], [{ at: "2027-01-26T10:00:00.000Z", how: "live" }, "2027-02-01T08:00:00.000Z", "2027-01-19T11:00:00.000Z"], "it can still be undone");
  on("02-03"); assert.deepEqual((await Promise.all([AVA, CAL, LEO].map((n) => s.list(n)))).map((x) => Object.keys(x).length), [2, 1, 2], "checked at the later deadline. Leo was there this time");
  const back = await count(false); assert.deepEqual([back.taught, back.dismissedAt], [seen.about.taught, null]);
  const after = await everything(), not = (rows, who) => rows.filter((r) => !who.some((n) => r.includes(`"${s.id(n)}"`)));
  // Sam ("here") and Leo ("absent") opened it for the first time on the 26th, which is theirs and stays
  for (const x of Object.keys(before)) { const who = x === "lesson_checks" ? [SAM, LEO] : x === "gap" ? [LEO] : []; assert.deepEqual(not(after[x], who), not(before[x], who), `${x}, row by row`); }
  const is = await look(); assert.deepEqual([is.about, is.card, is.asks, is.due], [seen.about, seen.card, seen.asks, seen.due]);
  assert.deepEqual(is.lists.slice(0, 5), seen.lists.slice(0, 5)); assert.deepEqual([await due(SAM), await due(LEO)], [automatic("2027-01-18T08:00:00.000Z"), own(MON1)]);
  assert.deepEqual(is.lists[5], { [`${ONE}#1`]: BLANK, [`${ONE}#2`]: BLANK }, "Leo's own deadline, from opening it late, is 1 February, as if it had never been pressed. So he's checked then");
  await count(false); assert.deepEqual(await everything(), after, "pressing Undo again changes nothing");
});

test("3. Undo after they were noticed again, pressed before the lesson's own deadline: the same as in a class where it never was, row by row", async () => {
  const run = async (pressed) => {
    for (const x of ["do_now_sets", "do_now_cycle", "taught", "absences", "lesson_checks", "gap", "not_counted", "handins", "lesson_progress", "lesson_completion", "lesson_completed", "sign_ins", "lesson_visits", "mastery", "mastery_evidence"]) await s.t.admin.query(`delete from ${x}`);
    s.saves = {}; const here = [AVA, BEN, CAL, MIA];
    await mix(); on("01-11"); await lessonDone(FIVE); on("01-12"); await doNow(AVA, ONE); for (const n of here) await visits(n); assert.deepEqual(await notice(...here), [ONE]);
    await s.handIn(CAL, ONE, { ...EXPECTED, yellow1: "333" }); await s.save(BEN, ONE, { green1: "111" });
    if (pressed) {
      on("01-13"); await dismiss();
      on("01-26"); for (const n of here) await visits(n); assert.deepEqual(await notice(...here), [ONE]);
      on("02-02"); assert.equal(Object.keys(await s.list(AVA)).length, 2, "checked at the later deadline");
    }
    on("02-03"); if (pressed) await count(false);
    const lists = await Promise.all(CLASS.map((n) => s.list(n))); await s.t.admin.query("delete from settings where key = 'dnMode'");
    const all = await everything(); for (const x of ["handins", "lesson_progress"]) all[x] = all[x].map((r) => r.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, "-")).sort(); // files' names are made up each time
    return { lists, about: await about(), asks: await asks(), card: await card(), all };
  };
  const never = await run(false), undone = await run(true);
  for (const x of Object.keys(never.all)) assert.deepEqual(undone.all[x], never.all[x], x);
  assert.deepEqual(undone, never);
});

test("3. Undo, and what the teacher has said about who was there since: what they'd said before is back", async () => {
  const { say, before } = await noticedAgain();
  on("01-27"); for (const n of [CAL, MIA]) await s.t.admin.query("delete from handins where student_id = $1 and lesson_id = $2", [s.id(n), ONE]); // (so that they can be asked about)
  await s.t.admin.query("delete from lesson_completed where lesson_id = $1", [ONE]);
  await say({ [s.id(CAL)]: "absent", [s.id(MIA)]: "here" }); assert.equal((await s.rows("select 1 from absences")).length, 4);
  on("02-03"); await count(false); assert.deepEqual((await everything()).absences, before.absences);
});

test("3. Undo after it was noticed again, and work done since: it stays done", async () => {
  await noticedAgain(); const T = `${ONE}#1`;
  on("01-27"); await s.handIn(BEN, ONE, { ...EXPECTED, yellow2: "333" }); // Ben does the lesson, with one wrong
  on("02-03"); await s.answer(LEO, T); // Leo has started a topic he was sent at the later deadline
  await count(false);
  assert.deepEqual([await s.list(BEN), Object.keys(await s.list(LEO)), (await s.row(LEO, T)).run], [{ [`${ONE}#2`]: "wrong-yellow" }, [T, `${ONE}#2`], 1]);
  assert.equal((await s.rows("select 1 from handins where student_id = $1 and lesson_id = $2", [s.id(BEN), ONE])).length, 1);
});

test("3. Until \"Mark as taught\" is pressed: not once it has been, even if they're noticed in it after that. Changing how it's handed in isn't pressing it", async () => {
  const no = () => s.no("teacher", "/taught/dont-count", { cls: s.c8, lesson: ONE, dismissed: false }, 409, "taught-since");
  await mondaysMistake(); on("02-03"); await press(); assert.equal((await about()).dismissedAt, null); await no();
  on("02-03", "10:05"); for (const n of [AVA, BEN, CAL, MIA]) await visits(n); assert.deepEqual(await notice(...CLASS), [ONE]); assert.equal((await about()).dismissedAt, null); await no();

  for (const x of ["lesson_checks", "lesson_visits", "taught", "not_counted", "sign_ins"]) await s.t.admin.query(`delete from ${x}`);
  await mondaysMistake(); on("02-03"); for (const n of [AVA, BEN, CAL, MIA]) await visits(n); await notice(...CLASS);
  for (const paper of [true, false]) assert.equal((await s.ok("teacher", "/taught/button", { cls: s.c8, lesson: ONE, taught: true, paper })).paper, paper); // "Change", on a lesson that says "Taught"
  assert.equal((await about()).dismissedAt, NOT_TAUGHT.dismissedAt); await count(false);
  assert.deepEqual([await about(), (await s.rows("select how from taught where lesson_id = $1", [ONE])).map((x) => x.how)], [{ taught: { at: "2027-01-11T10:00:00.000Z", how: "live" }, undo: false, due: "2027-01-18T08:00:00.000Z", dismissedAt: null }, ["live"]]);
});

test("3. Undo after it was set and noticed, or handed in by more than half the class: it's still set, and has its original date", async () => {
  await dismissedThenSet(); on("02-03"); for (const n of [AVA, MIA, LEO, BEN]) await handsIn(n); // most of them hand it in again
  assert.deepEqual((await about()).taught, { at: "2027-02-03T10:00:00.000Z", how: "handed" });
  await count(false); const x = await about();
  assert.deepEqual([x.taught, x.due, x.dismissedAt, (await card()).last.at], [{ at: "2027-01-12T10:00:00.000Z", how: "live" }, MON, null, "2027-01-12T10:00:00.000Z"]);
});

test("\"Don't count it\": only for a lesson that counted by itself, by the class's teachers and the school admin", async () => {
  const ask = { cls: s.c8, lesson: ONE, dismissed: true }, P = "/taught/dont-count";
  on("01-12"); await s.no("teacher", P, ask, 409, "not-taught");
  await count(false); assert.equal((await s.rows("select 1 from not_counted")).length, 0, "nothing to undo");
  await s.taughtLive(s.c8, ONE); on("01-12", "15:00");
  await s.no("leader", P, ask, 403, "not-your-class"); await s.no("bAdmin", P, ask, 403, "not-your-class"); await s.no(AVA, P, ask, 403, "staff-only");
  for (const dismissed of [undefined, null, "yes"]) await s.no("teacher", P, { ...ask, dismissed }, 400, "dismissed");
  await s.set(s.c8, TWO, MON); await s.taughtLive(s.c8, TWO); await s.no("teacher", P, { ...ask, lesson: TWO }, 409, "set");
  await s.ok("admin", P, ask); on("01-12", "16:00"); await dismiss();
  const [n] = await s.rows("select f.role, n.at from not_counted n join staff f on f.id = n.by_staff_id"); assert.deepEqual([n.role, n.at.toISOString()], ["admin", "2027-01-12T15:00:00.000Z"], "who, and when. Pressed again, it changes nothing");
});

test("a topic put back: merged with what's happened to it since", () => {
  const reason = (why, lesson = ONE) => ({ [why]: { lesson, at: 1 } }), x = { t: 9, gapLevel: 2, hasQuestions: true };
  const listed = (level, reasons, more = {}) => { const g = newRow(); Object.assign(g, { listed: true, level, reasons, addedAt: 1 }); Object.assign(g.s, { from: 0, ...more }); return g; };
  const off = (row) => { const g = structuredClone(row); takeOffDismissed(g, ONE, { goes: () => true, own: true, t: 2, gapLevel: 2 }); return g; };
  const was = listed(1, reason("wrong-green"), { marks: { exA0: {} } });
  let g = off(was); assert.equal(g.listed, false); putBackDismissed(g, was, x); assert.deepEqual(g, was, "nothing since: exactly as it was");
  // put on again by something else, and not started: the lowest of its reasons
  g = off(was); Object.assign(g, { listed: true, level: 2, reasons: reason("donow:X", "X"), addedAt: 5 }); putBackDismissed(g, was, x);
  assert.deepEqual([g.level, Object.keys(g.reasons).sort(), g.addedAt], [1, ["donow:X", "wrong-green"], 1]);
  // and started: they carry on from there
  g = off(was); Object.assign(g, { listed: true, level: 2, reasons: reason("donow:X", "X") }); step(g, { id: "q", type: 0 }, true, x); putBackDismissed(g, was, x);
  assert.deepEqual([g.level, g.s.run, Object.keys(g.reasons).length], [2, 1, 2]);
  // cleared since: it stays cleared
  for (let i = 0; i < 4; i++) step(g, { id: `q${i}`, type: 0 }, true, x);
  const cleared = structuredClone(g); putBackDismissed(g, was, x); assert.deepEqual(g, cleared);
  // flagged while Mind the Gap was off for them, and it's on now
  const held = newRow(); held.held = { "wrong-green": { lesson: ONE, at: 1, level: 1, prov: false, up: [] } };
  g = off(held); assert.deepEqual(g.held, {}); putBackDismissed(g, held, { ...x, gapLevel: 0 }); assert.deepEqual(g, held);
  g = off(held); putBackDismissed(g, held, x); assert.deepEqual([g.listed, g.level, Object.keys(g.reasons)], [true, 1, ["wrong-green"]]);
});
