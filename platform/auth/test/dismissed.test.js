// A lesson opened by mistake and marked "Don't count it" (J, 1 Jan 2027: D1 to D4, setting one, and its own Undo, in
// platform/DECISIONS.md, "Step 6b"), through the real requests. J's example all the way: 8A, in Unit 5, open Unit 9, Lesson 1 by mistake, and reach it properly weeks later.
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { gapSchool } from "./gap_school.js";
import { topicsOf, EXPECTED } from "./gap_fixture.js";
import { readBank, saveBank } from "../../db/scripts/do_now_bank.js";
import { newRow, bringUpToDate, markChanged, takeOffDismissed, putBackDismissed, step } from "../src/gapRules.js";
import { noticeTaught } from "../src/taught.js";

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
  await s.t.admin.query("delete from settings where key in ('dnMode', 'gapStays')");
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
  assert.deepEqual((await view()).sort(), [AVA, SAM, MIA, LEO].map(never), "these four haven't opened it. What was said about the mistake isn't about this lesson, and nobody is asked");
  on("02-09");
  for (const n of [BEN, CAL]) assert.deepEqual(await s.list(n), { [`${ONE}#1`]: BLANK, [`${ONE}#2`]: BLANK }, "there, and didn't finish");
  for (const n of [AVA, SAM, MIA, LEO]) assert.deepEqual(await s.list(n), {}, "not there, so not sent");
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
  assert.equal(await seen(AVA), false, "a member of staff handing in what Ava did by mistake isn't her opening it");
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
  const taught = [both, both, { [`${FIVE}#1`]: `donow:${ONE}`, [`${ONE}#1`]: "wrong-yellow" }, {}, {}, { [`${ONE}#2`]: "wrong-yellow" }];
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
  assert.equal(takeOffDismissed(g, ONE, { before: Infinity, own: true, t: 3, gapLevel: 2 }), true);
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
  const x = await about(); assert.deepEqual([x.taught, x.due, x.dismissedAt], [{ at, how }, MON, null]);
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

test("Dismissed and not set: neither being noticed nor being handed in makes it count. Setting it does, if enough have handed it in since", async () => {
  on("01-12"); await s.taughtLive(s.c8, ONE); on("01-12", "15:00"); await dismiss();
  on("01-20"); for (const n of CLASS) { await visits(n); await s.handIn(n, ONE, EXPECTED); }
  assert.deepEqual(await notice(...CLASS), []); assert.deepEqual([(await about()).taught, (await card()).last], [null, null]);
  await s.ok("teacher", "/taught/button", { cls: s.c8, lesson: ONE, taught: false }); assert.equal((await s.rows("select 1 from taught")).length, 1, "taking back a press that was never made does nothing");
  on("02-01"); await s.ok("teacher", "/due/change", { cls: s.c8, lesson: ONE, due: MON });
  assert.deepEqual((await about()).taught, { at: "2027-02-01T10:00:00.000Z", how: "handed" }, "from when it was set: until then it didn't count");
});

test("Marked as taught after it was dismissed, it can be noticed live again too: the teacher is then asked who was absent", async () => {
  on("01-12"); for (const n of CLASS) await s.open(n, ONE); await s.taughtLive(s.c8, ONE); on("01-12", "15:00"); await dismiss();
  on("02-03"); for (const n of [AVA, BEN, CAL, MIA]) await visits(n);
  assert.deepEqual(await notice(...CLASS), [], "not while it's dismissed");
  await press(); assert.deepEqual(await notice(AVA, BEN, CAL, MIA), [ONE]);
  const asks = async () => (await s.ok("teacher", "/taught/class", { cls: s.c8 })).asks.map((x) => [x.lesson, x.students.map((y) => y.id).sort()]);
  assert.deepEqual(await asks(), [[ONE, [SAM, LEO].map(s.id)]]);
  assert.equal((await about()).undo, true); await press(false); // "Mark as taught" is still what makes it count
  assert.deepEqual([(await about()).taught, await asks()], [null, []]);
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
  const off = (row) => { const g = structuredClone(row); takeOffDismissed(g, ONE, { before: Infinity, own: true, t: 2, gapLevel: 2 }); return g; };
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
