// Unit tests through the real requests: every example J agreed (platform/DECISIONS.md, "How part 5 works"), who sees what, no
// answers before the hand-in, and nothing lost or counted twice when things go wrong or happen at once.
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { testSchool } from "./test_school.js";

let s;
before(async () => { s = await testSchool(); });
after(async () => s && s.t.stop());
beforeEach(async () => {
  s.at("2027-01-12T10:05:00Z"); // Tue 12 Jan 2027
  for (const t of ["unit_tests", "gap", "mastery", "mastery_evidence", "student_groups", "errors"]) await s.t.admin.query(`delete from ${t}`);
  for (let n = 1; n <= 10; n++) await s.levels(n, 2, 2);
});
const MIN = 6e4, iso = (ms) => new Date(ms).toISOString();
const units = async (n) => (await s.ok(n, "/test/units")).units, u9 = async (n) => (await units(n)).find((u) => u.unit === "MA-Y8-U9");
const staffSees = async (n, who = "admin") => (await s.ok(who, "/test/student", { student: s.id(n) })).tests;
const inClass = async (n, who = "admin") => (await s.ok(who, "/test/class", { cls: s.c8 })).students.find((x) => x.id === s.id(n));
const leave = (n, b, x = {}) => s.ok(n, "/test/leave", { test: b.test, page: b.page, reason: "away", ...x });
const handIn = async (n, b, good, x = {}) => s.ok(n, "/test/hand-in", { test: b.test, page: b.page, answers: await s.answers(b.test, good), seconds: 60, ...x });

// ---------- the test itself ----------

test("the student's page: units from the lessons on it that have questions, and nothing else", async () => {
  const p = await s.ok(1, "/test/units");
  assert.deepEqual([p.questions, p.minutes, p.calculatorChoice, p.restBreaks], [15, 30, false, false]);
  assert.deepEqual(p.units, [{ unit: "MA-Y8-U9", subject: "maths", name: "Year 8 · Made up", lessons: 2, attempts: 0, best: null, latest: null, toClear: 0, open: null,
    group: { group: "wait", title: "Not enough tests yet", text: "After another test you'll see what to work on.", stepped: 0, plain: 0, step: null } }]);
  assert.deepEqual(await units(7), [], "the list says Year 8, and they're in Year 7");
  await s.links([{ id: "MA-Y8-U9-L1", year: "8" }, { id: "MA-Y8-U9-L2", year: "8", hide: 1 }, { id: "MA-Y8-U8-L1", year: "8" }]);
  assert.deepEqual((await units(1)).map((u) => [u.unit, u.lessons]), [["MA-Y8-U9", 1]], "a hidden lesson doesn't count, and Unit 8 has no questions loaded");
  const b = await s.begin(1);
  assert.ok((await s.testRow(b.test)).questions.every((q) => q.lesson === "MA-Y8-U9-L1"), "only what they've been given");
  await s.links([]);
  assert.deepEqual(await units(1), []);
  await s.no(2, "/test/start", { unit: "MA-Y8-U9", page: s.page() }, 404, "no-unit");
  await s.links(["MA-Y8-U9-L1", "MA-Y8-U9-L2"].map((id) => ({ id, year: "8" })));
});

test("the server picks the questions, and the page never gets an answer before the hand-in", async () => {
  const b = await s.begin(1), row = await s.testRow(b.test);
  assert.deepEqual([b.state, b.questions.length, b.minutes, b.seconds, b.calculator], ["running", 15, 30, 0, false]);
  assert.deepEqual(b.questions.map((q) => q.level), [...Array(5).fill("easy"), ...Array(6).fill("medium"), ...Array(4).fill("hard")]);
  assert.equal(b.outOf, row.questions.reduce((n, q) => n + q.marks, 0));
  for (const q of b.questions) assert.deepEqual(Object.keys(q).sort(), ["level", "marks", "parts", "steps", "svg", "text"]);
  for (const p of b.questions.flatMap((q) => q.parts)) assert.ok(Object.keys(p).every((k) => ["t", "l", "o"].includes(k)), JSON.stringify(p));
  const saved = await s.ok(1, "/test/save", { test: b.test, page: b.page, no: 1, answers: await s.answers(b.test), seconds: 5 });
  assert.deepEqual(Object.keys(saved).sort(), ["ok", "saved", "seconds", "state"]);
  const unitsPage = await s.ok(1, "/test/units"), staff = [await s.ok("admin", "/test/student", { student: s.id(1) }), await s.ok("admin", "/test/class", { cls: s.c8 })];
  for (const reply of [b, saved, unitsPage, ...staff]) assert.ok(!/HINT|WORKING|Doubling|"v"|"content"|tp-bronze|0-green/.test(JSON.stringify(reply)));
  await s.no("admin", "/test/attempt", { test: b.test }, 403, "not-your-student"); // not finished, so there's nothing to see
  const done = await handIn(1, b, () => false);
  assert.equal(done.score, 0);
  assert.ok(done.questions.every((q) => q.hint === "HINT" && q.working === "WORKING" && q.answer), "how to do each one they got wrong");
});

test("handing in: the marks, by lesson and question by question, and what staff see", async () => {
  const b = await s.begin(1);
  s.clock.now += 20 * MIN;
  // everything right but the first question; the last (two topics) half right
  const r = await handIn(1, b, (q, i) => (i === 0 ? false : i === 14 ? "half" : true), { seconds: 1200 }), row = await s.testRow(b.test);
  assert.deepEqual([r.state, r.score, r.outOf, r.atLimit, r.over, r.seconds, r.attempt, r.name], ["finished", b.outOf - 2, b.outOf, b.outOf - 2, false, 1200, 1, "Year 8 · Made up"]);
  assert.deepEqual(r.lessons.map((l) => [l.lesson, l.title]), [["MA-Y8-U9-L1", "MA-Y8-U9-L1"], ["MA-Y8-U9-L2", "MA-Y8-U9-L2"], [null, null]]);
  assert.equal(r.lessons.reduce((n, l) => n + l.got, 0), r.score);
  assert.deepEqual(r.questions[0].parts, [{ l: "", put: "9999", right: false, answer: String(row.questions[0].content.parts[0].v) }]);
  assert.deepEqual([r.questions[1].got, r.questions[1].hint, r.questions[14].got, r.questions[14].lesson], [1, undefined, 1, null]);
  assert.deepEqual([row.outcome, Number(row.score), row.ended_at.toISOString(), row.arrived_at.toISOString()], ["finished", r.score, iso(s.clock.now), iso(s.clock.now)]);

  const unit = await u9(1);
  assert.deepEqual([unit.attempts, unit.best, unit.latest.score, unit.latest.outOf, unit.open], [1, r.score, r.score, r.outOf, null]);
  const [seen] = await staffSees(1, "teacher");
  assert.deepEqual(seen, { test: b.test, unit: "MA-Y8-U9", subject: "maths", name: "Year 8 · Made up", state: "finished", attempt: 1, score: r.score, outOf: r.outOf, atLimit: r.score, seconds: 1200, calculator: false, at: iso(s.clock.now) });
  const one = await s.ok("teacher", "/test/attempt", { test: b.test });
  assert.deepEqual([one.student.id, one.score, one.questions.length], [s.id(1), r.score, 15]);
  assert.deepEqual([one.questions[0].put, one.questions[0].got, one.questions[14].lesson], [["9999"], 0, null]);
  const c = await s.ok("teacher", "/test/class", { cls: s.c8, unit: "ma-y8-u9" }), line = c.students.find((x) => x.id === s.id(1));
  assert.deepEqual([c.unit, c.taken, c.attempts, c.stopped, c.average, c.groups], ["MA-Y8-U9", 1, 1, 0, Math.round((r.score / r.outOf) * 100), { "Not enough tests yet": 1 }]);
  assert.deepEqual([line.attempts, line.best, line.latest.score, line.latest.seconds, line.open], [1, { score: r.score, outOf: r.outOf, percent: c.average }, r.score, 1200, null]);
  assert.equal(c.students.length, 6, "everyone in the class, whether or not they've taken one");
});

test("30 minutes: they can go on after it, and both scores are kept", async () => {
  const b = await s.begin(1), all = await s.answers(b.test), ten = all.map((a, i) => (i < 10 ? a : []));
  s.clock.now += 40 * MIN;
  const r = await s.ok(1, "/test/hand-in", { test: b.test, page: b.page, answers: all, seconds: 2400, atLimit: ten });
  const row = await s.testRow(b.test), firstTen = row.questions.slice(0, 10).reduce((n, q) => n + q.marks, 0);
  assert.deepEqual([r.score, r.atLimit, r.over, r.seconds, Number(row.score_at_time_limit)], [r.outOf, firstTen, true, 2400, firstTen]);
  // the page didn't say what they were: what was last saved before then
  const c = await s.begin(2), mine = await s.answers(c.test);
  s.clock.now += 25 * MIN;
  await s.ok(2, "/test/save", { test: c.test, page: c.page, no: 1, answers: mine.map((a, i) => (i < 5 ? a : [])), seconds: 1500 });
  s.clock.now += 10 * MIN;
  assert.equal((await s.ok(2, "/test/hand-in", { test: c.test, page: c.page, answers: mine, seconds: 2100 })).atLimit, 5);
});

test("a second test has different questions, and the ones with steps swap over; the group appears after two", async () => {
  const seen = [];
  for (let i = 0; i < 3; i++) {
    const r = await s.sit(1, (q) => q.shown !== "p");
    seen.push((await s.testRow(r.test)).questions);
    s.clock.now += MIN;
    if (i === 0) assert.equal(r.group.group, "wait");
    if (i === 2) assert.deepEqual([r.group.group, r.group.title, r.group.stepped, r.group.plain], ["planning", "Work on planning", 100, 0]);
  }
  const shown = seen.map((qs) => Object.fromEntries(qs.filter((q) => q.shown).map((q) => [q.kind, q.shown])));
  const both = Object.keys(shown[0]).filter((k) => shown[1][k]);
  assert.ok(both.filter((k) => shown[0][k] !== shown[1][k]).length >= both.length / 2, JSON.stringify(shown));
  assert.deepEqual((await s.ok("admin", "/test/class", { cls: s.c8 })).groups, { "Work on planning": 1 });
});

test("a calculator test: only from Year 10, and only if they ask for one", async () => {
  const y = (year) => s.t.admin.query("update classes set year_group = $2 where id = $1", [s.c8, year]);
  assert.equal((await s.begin(1, { calculator: true })).calculator, false, "Year 8: no choice");
  await y(10);
  await s.links(["MA-Y8-U9-L1", "MA-Y8-U9-L2"].map((id) => ({ id, year: "10" })));
  try {
    assert.equal((await s.ok(1, "/test/units")).calculatorChoice, true);
    assert.equal((await s.begin(1)).calculator, false);
    const kinds = new Set();
    for (let i = 0; i < 8; i++) { const b = await s.begin(1, { calculator: true }); assert.equal(b.calculator, true); for (const q of (await s.testRow(b.test)).questions) kinds.add(q.kind); }
    assert.ok([...kinds].some((k) => k.endsWith("1-red-9")), "questions that need one come up");
  } finally {
    await y(8);
    await s.links(["MA-Y8-U9-L1", "MA-Y8-U9-L2"].map((id) => ({ id, year: "8" })));
  }
});

// ---------- the two records ----------

test("J's example: Exceeding, Mind the Gap at Emerging, a hard question wrong: it lowers strengths and doesn't send them", async () => {
  await s.levels(1, 3, 1);
  const r = await s.sit(1, (q) => q.level < 3 || !q.lo);
  const wrong = [...new Set((await s.testRow(r.test)).questions.filter((q) => q.level === 3 && q.lo).map((q) => `${q.lesson}#${q.lo}`))];
  assert.ok(wrong.length);
  const evidence = await s.evidence(1);
  for (const topic of wrong) assert.ok(evidence.find((e) => e.topic === topic && e.right < e.out), topic);
  assert.deepEqual(await s.list(1), {}, "hard is above Emerging");
  // the same for an easy one, which does send them, at Emerging
  const easy = (q) => q.kind === "MA-Y8-U9-L1|0-green-0" || q.kind === "MA-Y8-U9-L1|0-green-1";
  for (let i = 0, asked = false; !asked; i++) { // the questions are picked at random, so sit another if neither came up
    assert.ok(i < 20, "one of them comes up");
    asked = (await s.testRow((await s.sit(1, (q) => !easy(q) && q.level < 3)).test)).questions.some(easy);
  }
  const list = (await s.ok("admin", "/gap/list", { student: s.id(1) })).topics;
  assert.deepEqual(list.map((x) => [x.topic, x.level]), [["MA-Y8-U9-L1#1", 1]]);
});

test("a wrong answer above their lesson level leaves strengths alone; a right one always counts; the test's score has every question", async () => {
  await s.levels(1, 1, 3);
  const r = await s.sit(1, (q) => q.level === 1), row = await s.testRow(r.test), easy = row.questions.filter((q) => q.level === 1);
  assert.deepEqual([r.score, r.outOf], [easy.length, row.questions.reduce((n, q) => n + q.marks, 0)]);
  const evidence = await s.evidence(1), counted = easy.filter((q) => q.lo);
  assert.deepEqual([evidence.every((e) => e.right === e.out), evidence.reduce((n, e) => n + e.out, 0)], [true, counted.length], "medium and hard are above Emerging");
  assert.ok(evidence.every((e) => e.ref === `T:${r.test}:${e.topic}` && /^Unit test: \d+ of \d+ marks \(\d+ questions?\)$/.test(e.detail)));
  assert.ok((await s.ok("admin", "/gap/list", { student: s.id(1) })).topics.length > 0, "their Mind the Gap level is Exceeding, so those do send them");
  const q = await s.sit(2, (x) => x.level === 3);
  const hard = (await s.testRow(q.test)).questions.filter((x) => x.level === 3 && x.lo).reduce((n, x) => n + x.marks, 0);
  assert.equal((await s.evidence(2)).reduce((n, e) => n + e.right, 0), hard, "Expected, hard ones right: they count");
});

test("a student with no lesson level: wrong answers count in strengths up to their Mind the Gap level", async () => {
  await s.levels(1, 0, 2);
  const r = await s.sit(1, () => false), asked = (await s.testRow(r.test)).questions.filter((q) => q.lo), marks = (level) => asked.filter((q) => q.level <= level).reduce((n, q) => n + q.marks, 0);
  const evidence = await s.evidence(1);
  assert.deepEqual([evidence.reduce((n, e) => n + e.out, 0), evidence.reduce((n, e) => n + e.right, 0)], [marks(2), 0], "easy and medium, not hard");
  assert.ok(marks(3) > marks(2) && Object.keys(await s.list(1)).length > 0);
});

test("blank answers in a test that's handed in are wrong in both records", async () => {
  await s.levels(1, 3, 3);
  const r = await s.sit(1, () => null);
  assert.deepEqual([r.score, r.questions.every((q) => q.parts.every((p) => p.put === "—"))], [0, true]);
  const topics = [...new Set((await s.testRow(r.test)).questions.filter((q) => q.lo).map((q) => `${q.lesson}#${q.lo}`))].sort();
  assert.deepEqual((await s.evidence(1)).map((e) => [e.topic, e.right]), topics.map((x) => [x, 0]));
  assert.deepEqual(await s.list(1), Object.fromEntries(topics.map((x) => [x, `test:${r.test}`])));
});

test("questions with no L.O., or on more than one topic, are in the score and nowhere else", async () => {
  await s.levels(1, 3, 3);
  let none = 0;
  for (let i = 0; i < 6; i++) {
    const r = await s.sit(1, (q) => !!q.lo), qs = (await s.testRow(r.test)).questions;
    none += qs.filter((q) => q.lesson && !q.lo).length;
    assert.equal(r.outOf - r.score, qs.filter((q) => !q.lo).reduce((n, q) => n + q.marks, 0));
    s.clock.now += MIN;
  }
  assert.ok(none > 0, "one with no L.O. came up");
  assert.deepEqual([await s.list(1), (await s.evidence(1)).every((e) => e.right === e.out && /^MA-Y8-U9-L[12]#[12]$/.test(e.topic))], [{}, true]);
});

test("Mind the Gap off for them: a wrong answer is flagged, and judged by the level they're switched on at", async () => {
  await s.levels(1, 3, 0);
  const r = await s.sit(1, (q) => q.kind.startsWith("X") || (q.level === 3 ? false : q.kind !== "MA-Y8-U9-L2|0-green-0" && q.kind !== "MA-Y8-U9-L2|0-green-1"));
  const qs = (await s.testRow(r.test)).questions, wrong = (level) => [...new Set(qs.filter((q) => q.lo && q.level <= level && (q.level === 3 || /^MA-Y8-U9-L2\|0-green/.test(q.kind))).map((q) => `${q.lesson}#${q.lo}`))].sort();
  const flagged = async () => [(await s.ok("admin", "/gap/flagged", { student: s.id(1) })).flagged.map((x) => x.topic).sort(), (await s.ok("admin", "/gap/class", { cls: s.c8 })).students.find((x) => x.id === s.id(1)).flagged];
  assert.deepEqual(await flagged(), [wrong(3), wrong(3).length]);
  assert.equal((await u9(1)).toClear, 0, "nothing to clear while it's off");
  await s.ok("admin", "/gap/level", { students: [s.id(1)], level: 1 });
  assert.deepEqual(await flagged(), [wrong(1), wrong(1).length], "at Emerging, only easy ones count");
  assert.deepEqual((await s.ok("admin", "/gap/flagged/add", { student: s.id(1), topics: wrong(3) })).added.sort(), wrong(1), "and only those can be added");
  assert.deepEqual(await s.list(1), Object.fromEntries(wrong(1).map((x) => [x, `test:${r.test}`])));
});

test("a wrong answer sends a topic back that they'd cleared, and what they have to clear shows on their unit tests page", async () => {
  await s.levels(1, 2, 1);
  const only = (q) => !/^MA-Y8-U9-L1\|0-green/.test(q.kind);
  let r = await s.sit(1, only);
  while (!Object.keys(await s.list(1)).length) { s.clock.now += MIN; r = await s.sit(1, only); } // until one of that kind comes up
  assert.equal((await u9(1)).toClear, 1);
  assert.equal((await inClass(1)).toClear, 1, "staff see it too, where Mistakes revised was");
  await s.five(1, "MA-Y8-U9-L1#1");
  assert.equal((await u9(1)).toClear, 0);
  const evidence = (await s.evidence(1)).length;
  // handed in offline before they cleared it, arriving after: it's in the history, and changes nothing now
  const strength = JSON.stringify((await s.strength(1, "MA-Y8-U9-L1#1")).status), b = await s.begin(1);
  const started = s.clock.now;
  s.clock.now += 60 * MIN;
  await s.t.admin.query("update gap set cleared_at = $2 where student_id = $1", [s.id(1), new Date(started + 30 * MIN)]);
  await handIn(1, b, (q) => !(q.lesson === "MA-Y8-U9-L1" && q.lo === 1), { at: started + 20 * MIN });
  assert.equal(Object.keys(await s.list(1)).length, 1);
  assert.equal((await s.ok("admin", "/gap/list", { student: s.id(1) })).topics.find((x) => x.topic === "MA-Y8-U9-L1#1").cleared, true, "still cleared");
  assert.equal(JSON.stringify((await s.strength(1, "MA-Y8-U9-L1#1")).status), strength);
  assert.ok((await s.evidence(1)).length > evidence, "but it's in the history");
  // one handed in after they cleared it sends it back
  do { s.clock.now += MIN; r = await s.sit(1, only); } while (!(await s.testRow(r.test)).questions.some((q) => !only(q)));
  assert.equal((await u9(1)).toClear, 1);
});

// ---------- leaving ----------

test("leaving stops the test: staff see why and how far, there's no score, and it feeds neither record", async () => {
  await s.levels(1, 3, 3);
  const b = await s.begin(1);
  s.clock.now += 5 * MIN;
  const answers = (await s.answers(b.test, () => false)).map((a, i) => (i < 3 || i === 6 ? a : []));
  const r = await leave(1, b, { reason: "full-screen", answers, seconds: 290 });
  assert.deepEqual([r.state, r.why, r.seconds], ["stopped", "Left full screen", 290]);
  assert.deepEqual(await staffSees(1), [{ test: b.test, unit: "MA-Y8-U9", subject: "maths", name: "Year 8 · Made up", state: "stopped", why: "Left full screen", reached: 7, questions: 15, answered: 4, seconds: 290, at: iso(s.clock.now) }]);
  assert.deepEqual([(await inClass(1)).stopped, (await inClass(1)).attempts, await s.evidence(1), await s.list(1)], [1, 0, [], {}]);
  // sent twice, or anything after it: nothing changes
  for (const go of [leave(1, b), handIn(1, b, () => true), s.ok(1, "/test/save", { test: b.test, page: b.page, no: 9, answers, seconds: 300 })]) assert.deepEqual((({ state, why }) => [state, why])(await go), ["stopped", "Left full screen"]);
  await s.no(1, "/test/carry-on", { test: b.test, page: b.page }, 200, undefined);
  assert.equal((await staffSees(1)).length, 1);
  await s.no(1, "/test/leave", { test: b.test, page: b.page, reason: "bored" }, 400, "reason");
  // the next one doesn't ask the same again if it can help it
  const c = await s.begin(1), had = new Set((await s.testRow(b.test)).questions.map((q) => q.kind)), now = (await s.testRow(c.test)).questions.map((q) => q.kind);
  assert.ok(now.filter((k) => had.has(k)).length < 15);
});

test("a test nobody comes back to: staff see it straight away, not finished, and never that it's paused", async () => {
  const at = iso(s.clock.now), b = await s.begin(1), c = await s.begin(2);
  await s.restBreaks(2, true);
  s.clock.now += 3 * MIN;
  assert.equal((await leave(2, c)).state, "paused");
  for (const [n, t] of [[1, b], [2, c]]) {
    assert.deepEqual(await staffSees(n), [{ test: t.test, unit: "MA-Y8-U9", subject: "maths", name: "Year 8 · Made up", state: "open", startedAt: at }]);
    const line = await inClass(n);
    assert.deepEqual([line.open, line.attempts, line.stopped, line.latest], [{ startedAt: at }, 0, 0, null]);
  }
  const replies = JSON.stringify([await s.ok("teacher", "/test/student", { student: s.id(2) }), await s.ok("teacher", "/test/class", { cls: s.c8 }), await s.ok("leader", "/test/class", { cls: s.c8 })]);
  assert.ok(!/pause|rest|Left the page/i.test(replies.replace(/"best"/g, "")), replies);
});

// ---------- rest breaks ----------

test("rest breaks: leaving pauses, with no time limit; they carry on where they were, and the clock leaves the break out", async () => {
  await s.restBreaks(1, true);
  assert.equal((await s.ok(1, "/test/units")).restBreaks, true, "their own page knows, so it can say it'll pause");
  const b = await s.begin(1), first = (await s.answers(b.test)).map((a, i) => (i < 4 ? a : []));
  assert.equal(b.restBreaks, true);
  s.clock.now += 10 * MIN;
  assert.deepEqual(await leave(1, b, { answers: first, seconds: 600 }), { ok: true, state: "paused", seconds: 600 });
  s.clock.now += 3 * 24 * 60 * MIN; // three days
  const open = (await u9(1)).open;
  assert.deepEqual(open, { test: b.test, state: "paused", seconds: 600 });
  await s.no(1, "/test/start", { unit: "MA-Y8-U9", page: s.page() }, 409, "carry-on");
  const again = await s.ok(1, "/test/carry-on", { test: b.test, page: b.page });
  assert.deepEqual([again.state, again.seconds, again.answers, again.questions], ["running", 600, first, b.questions]);
  s.clock.now += 5 * MIN;
  const r = await handIn(1, b, () => true, { seconds: 900 });
  assert.deepEqual([r.score, r.seconds, r.over], [r.outOf, 900, false]);
  const [seen] = await staffSees(1);
  assert.ok(!/pause|rest /i.test(JSON.stringify([seen, await s.ok("admin", "/test/attempt", { test: b.test })])));
});

test("rest breaks: another computer takes over, and the first can't save over it", async () => {
  await s.restBreaks(1, true);
  const b = await s.begin(1), half = (await s.answers(b.test)).map((a, i) => (i < 8 ? a : []));
  s.clock.now += 2 * MIN;
  await s.ok(1, "/test/save", { test: b.test, page: b.page, no: 40, answers: half, seconds: 120 });
  // the first computer crashed: the test still says it's running
  s.clock.now += 30 * MIN;
  const page = s.page(), two = await s.ok(1, "/test/carry-on", { test: b.test, page });
  assert.deepEqual([two.state, two.seconds, two.answers], ["running", 120, half], "from what was last saved");
  const old = { test: b.test, page: b.page };
  assert.equal((await s.ok(1, "/test/save", { ...old, no: 41, answers: half.map(() => []), seconds: 200 })).state, "elsewhere");
  assert.equal((await s.ok(1, "/test/leave", { ...old, reason: "closed" })).state, "elsewhere");
  assert.equal((await s.ok(1, "/test/hand-in", { ...old, answers: half, seconds: 200 })).state, "elsewhere");
  assert.deepEqual([(await s.testRow(b.test)).outcome, (await s.testRow(b.test)).answers], ["running", half]);
  s.clock.now += MIN;
  assert.equal((await s.ok(1, "/test/save", { test: b.test, page, no: 1, answers: half, seconds: 170 })).saved, true, "the new page counts its saves from 1");
  assert.equal((await handIn(1, { test: b.test, page }, () => true)).state, "finished");
});

test("rest breaks are looked at when they leave: given during the test it pauses; taken away, a paused test has stopped", async () => {
  const b = await s.begin(1);
  await s.t.admin.query("insert into student_groups (school_id, student_id, group_name) values ('testa', $1, 'REST BREAKS')", [s.id(1)]);
  s.clock.now += MIN;
  assert.equal((await leave(1, b, { reason: "narrow" })).state, "paused");
  const left = iso(s.clock.now);
  await s.restBreaks(1, false);
  s.clock.now += 60 * MIN;
  const r = await s.ok(1, "/test/carry-on", { test: b.test, page: b.page });
  assert.deepEqual([r.state, r.why, r.questions], ["stopped", "Made the window smaller (split screen)", undefined]);
  assert.deepEqual([(await u9(1)).open, (await staffSees(1))[0].at, (await staffSees(1))[0].why], [null, left, "Made the window smaller (split screen)"]);
  // anyone else can't take a test over
  const c = await s.begin(2);
  await s.no(2, "/test/carry-on", { test: c.test, page: s.page() }, 403, "no-rest-breaks");
  assert.equal((await s.testRow(c.test)).outcome, "running");
});

test("rest breaks are told to nobody but the student's own test page", async () => {
  await s.restBreaks(2, true);
  const b = await s.begin(2);
  await leave(2, b);
  for (const path of ["/test/units", "/test/start", "/test/save", "/test/leave", "/test/carry-on", "/test/hand-in", "/test/planning", "/test/planning/check"]) {
    for (const name of ["parent", "teacher", "leader", "admin", "bAdmin"]) await s.no(name, path, { unit: "MA-Y8-U9", test: b.test, page: b.page }, 403, "students-only");
  }
  for (const path of ["/test/class", "/test/student", "/test/attempt"]) for (const name of ["parent", 2]) await s.no(name, path, { cls: s.c8, student: s.id(2), test: b.test }, 403, "staff-only");
  assert.equal((await s.ok(1, "/test/units")).restBreaks, false, "or to another student");
});

// ---------- two computers, and the wifi ----------

test("another computer: starting a new test stops the old one at once", async () => {
  const b = await s.begin(1);
  s.clock.now += 4 * MIN;
  assert.deepEqual((await u9(1)).open, { test: b.test, state: "running", seconds: 0 }, "the other computer can say there's one open");
  const c = await s.begin(1);
  assert.deepEqual([(await s.testRow(b.test)).outcome, (await s.testRow(c.test)).outcome], ["stopped", "running"]);
  assert.deepEqual((({ state, why }) => [state, why])(await s.ok(1, "/test/save", { test: b.test, page: b.page, no: 1, answers: await s.answers(b.test), seconds: 240 })), ["stopped", "Started a new test"]);
  assert.equal((await staffSees(1)).find((x) => x.test === b.test).why, "Started a new test");
});

test("a reply that never arrives: starting, saving, leaving and handing in again changes nothing and says the same", async () => {
  await s.levels(1, 3, 3);
  const b = await s.begin(1), same = await s.ok(1, "/test/start", { unit: "MA-Y8-U9", page: b.page });
  assert.deepEqual([same.test, same.questions], [b.test, b.questions]);
  assert.equal((await s.rows("select id from unit_tests")).length, 1);
  const r = await handIn(1, b, (q, i) => i % 2 === 0), was = [await s.evidence(1), await s.list(1), (await s.strength(1, "MA-Y8-U9-L1#1"))?.updatedAt];
  s.clock.now += 10 * MIN;
  assert.deepEqual(await handIn(1, b, () => true), r, "the same marks, whatever's sent the second time");
  assert.deepEqual([await s.evidence(1), await s.list(1), (await s.strength(1, "MA-Y8-U9-L1#1"))?.updatedAt], was);
  assert.equal((await leave(1, b)).state, "finished", "closing the page afterwards doesn't stop it");
  await s.no(1, "/test/start", { unit: "MA-Y8-U9", page: b.page }, 409, "finished");
});

test("a save that arrives late never replaces a newer one, and the clock can't be turned back or run ahead", async () => {
  const b = await s.begin(1), all = await s.answers(b.test), few = all.map((a, i) => (i < 2 ? a : []));
  const save = (no, answers, seconds) => s.ok(1, "/test/save", { test: b.test, page: b.page, no, answers, seconds });
  s.clock.now += 2 * MIN;
  assert.deepEqual(await save(5, all, 100), { ok: true, state: "running", saved: true, seconds: 100 });
  assert.deepEqual(await save(4, few, 90), { ok: true, state: "running", saved: false, seconds: 100 });
  assert.deepEqual((await s.testRow(b.test)).answers, all);
  assert.equal((await save(6, all, 5)).seconds, 100, "never back");
  assert.equal((await save(7, all, 99999)).seconds, 120, "never past the time since they started");
  s.clock.now += MIN;
  assert.equal((await save(8, all)).seconds, 180, "a page that doesn't say: the time that's gone by");
});

test("an offline hand-in is dated by the device only if that's between the start and when it arrives (J's rule)", async () => {
  const cases = [["at 10:30", 25 * MIN, 25 * MIN], ["when it started", 0, 0], ["when it arrived", 120 * MIN, 120 * MIN], ["before it started", -1, null], ["next week", 7 * 24 * 60 * MIN, null], ["not a time", "10:30", null], ["not given", undefined, null], ["nothing", null, null]];
  for (const [what, at, dated] of cases) {
    const b = await s.begin(1), start = s.clock.now;
    s.clock.now += 120 * MIN;
    const r = await handIn(1, b, () => true, { seconds: 1500, at: typeof at === "number" ? start + at : at }), row = await s.testRow(b.test);
    assert.deepEqual([r.state, r.seconds, row.ended_at.getTime() - start, row.arrived_at.getTime() - start], ["finished", 1500, dated ?? 120 * MIN, 120 * MIN], what);
    if (what === "at 10:30") assert.deepEqual((await s.evidence(1)).map((e) => e.at.getTime() - start), (await s.evidence(1)).map(() => dated), "the records use the same date");
    s.clock.now += MIN;
  }
  const b = await s.begin(1), start = s.clock.now;
  s.clock.now += 120 * MIN;
  await leave(1, b, { at: start + 10 * MIN, seconds: 600 });
  assert.equal((await staffSees(1))[0].at, iso(start + 10 * MIN), "leaving a test offline is dated the same way");
});

test("handed in offline, and another test started before it arrives: it counts if it was handed in first", async () => {
  const b = await s.begin(1), start = s.clock.now;
  s.clock.now += 60 * MIN;
  const c = await s.begin(1);
  s.clock.now += 5 * MIN;
  const r = await handIn(1, b, () => true, { at: start + 20 * MIN, seconds: 1200 });
  assert.deepEqual([r.state, r.score, r.attempt], ["finished", r.outOf, 1]);
  assert.equal((await handIn(1, c, () => true)).attempt, 2);
  assert.deepEqual((await staffSees(1)).map((x) => [x.test, x.state, x.attempt]), [[c.test, "finished", 2], [b.test, "finished", 1]]);
  // with no time that holds, or one after the new test began, it stays stopped
  const d = await s.begin(1);
  s.clock.now += 10 * MIN;
  await s.begin(1);
  const stopped = s.clock.now;
  s.clock.now += 5 * MIN;
  for (const at of [undefined, stopped + MIN]) assert.equal((await handIn(1, d, () => true, { at })).state, "stopped");
});

test("a paused test they finished offline can still be handed in", async () => {
  await s.restBreaks(1, true);
  const b = await s.begin(1);
  s.clock.now += 5 * MIN;
  await leave(1, b, { seconds: 300 });
  s.clock.now += 30 * MIN;
  const r = await handIn(1, b, () => true, { seconds: 1000 });
  assert.deepEqual([r.state, r.seconds], ["finished", 1000]);
});

// ---------- classes, schools and who may see ----------

test("changing class: tests follow the student, attempts carry on, and their new teacher sees them", async () => {
  await s.sit(1, () => true);
  s.clock.now += MIN;
  await s.no("teacher", "/test/student", { student: s.id(7) }, 403, "not-your-student");
  const move = async (from, to) => {
    await s.t.admin.query("update enrolments set until_at = now() where student_id = $1 and class_id = $2 and until_at is null", [s.id(1), from]);
    await s.t.admin.query("insert into enrolments (school_id, student_id, class_id, from_at) values ('testa', $1, $2, now())", [s.id(1), to]);
  };
  await move(s.c8, s.c7);
  try {
    await s.links([{ id: "MA-Y8-U9-L1" }, { id: "MA-Y8-U9-L2" }]);
    const c = await s.ok("admin", "/test/class", { cls: s.c7 });
    assert.deepEqual([c.taken, c.students.find((x) => x.id === s.id(1)).attempts], [1, 1], "their new class has it");
    assert.equal((await s.ok("admin", "/test/class", { cls: s.c8 })).students.some((x) => x.id === s.id(1)), false);
    await s.no("teacher", "/test/student", { student: s.id(1) }, 403, "not-your-student");
    assert.equal((await s.sit(1, () => true)).attempt, 2, "it doesn't start again at 1");
    assert.equal((await u9(1)).attempts, 2);
  } finally {
    await s.t.admin.query("delete from enrolments where student_id = $1 and class_id = $2 and until_at is null", [s.id(1), s.c7]);
    await s.t.admin.query("insert into enrolments (school_id, student_id, class_id, from_at) values ('testa', $1, $2, now())", [s.id(1), s.c8]);
    await s.links(["MA-Y8-U9-L1", "MA-Y8-U9-L2"].map((id) => ({ id, year: "8" })));
  }
});

test("a test from today's platform sits alongside new ones", async () => {
  const steps = JSON.stringify([["easy", "", 1, "", "MA-Y8-U9-L1|0-green-0"], ["medium", "p", 0, "", "MA-Y8-U9-L1|0-yellow-0"]]), details = JSON.stringify([{ l: "MA-Y8-U9-L1", o: 1, s: "0-green-0", lv: "easy", v: "", m: 1, got: 1, q: "Q", a: ["1"], r: ["1"] }]);
  const [{ id }] = await s.rows(`insert into unit_tests (school_id, student_id, class_id, unit, unit_name, attempt, outcome, score, out_of, score_at_time_limit, seconds, calculator, details, steps, ended_at)
    values ('testa', $1, $2, 'MA-Y8-U9', 'Old name', 1, 'finished', 20, 25, 19, 1500, false, $3, $4, '2026-12-01T10:00:00Z') returning id`, [s.id(1), s.c8, details, steps]);
  await s.rows("insert into unit_tests (school_id, student_id, class_id, unit, unit_name, outcome, why_stopped, reached, answered, seconds, details, started_at, ended_at) values ('testa', $1, $2, 'MA-Y8-U9', 'Old name', 'stopped', 'Left full screen', 4, 3, 300, '{\"questions\": 15}', '2026-12-02T10:00:00Z', '2026-12-02T10:05:00Z')", [s.id(1), s.c8]);
  const r = await s.sit(1, () => true);
  assert.equal(r.attempt, 2);
  assert.deepEqual((await staffSees(1)).map((x) => [x.state, x.attempt ?? null, x.questions ?? null]), [["finished", 2, null], ["stopped", null, 15], ["finished", 1, null]]);
  assert.deepEqual((await s.ok("admin", "/test/attempt", { test: id })).questions[0], { lesson: "MA-Y8-U9-L1", level: "easy", shown: "", text: "Q", marks: 1, got: 1, put: ["1"], right: ["1"] });
  assert.equal((await s.evidence(1)).some((e) => e.ref.includes(id)), false, "it's in the imported records already, so it isn't counted again");
  assert.deepEqual((await s.ok("admin", "/test/class", { cls: s.c8 })).units, [{ unit: "MA-Y8-U9", name: "Year 8 · Made up" }]);
});

test("schools and classes are kept apart, and an id that isn't yours says nothing", async () => {
  const b = await s.begin(1);
  await handIn(1, b, () => true);
  await s.no(2, "/test/hand-in", { test: b.test, page: b.page, answers: [] }, 404, "no-test");
  for (const path of ["/test/save", "/test/leave", "/test/hand-in", "/test/carry-on"]) await s.no(2, path, { test: b.test, page: b.page, reason: "away", no: 1 }, 404, "no-test");
  for (const test of [b.test, crypto.randomUUID()]) await s.no("bAdmin", "/test/attempt", { test }, 403, "not-your-student");
  await s.no("bAdmin", "/test/student", { student: s.id(1) }, 403, "not-your-student");
  await s.no("bAdmin", "/test/class", { cls: s.c8 }, 403, "not-your-class");
  await s.no("teacher", "/test/class", { cls: s.c7 }, 403, "not-your-class");
  assert.equal((await s.ok("leader", "/test/attempt", { test: b.test })).score > 0, true, "leaders can look at any");
  // naming somebody else changes nothing: a student is always themselves
  assert.equal((await s.ok(2, "/test/units", { student: s.id(1) })).units[0].attempts, 0);
});

test("a student who has left is in no class's figures, and their tests are kept", async () => {
  await s.sit(1, () => true);
  await s.t.admin.query("update students set left_at = '2026-09-01T00:00:00Z' where id = $1", [s.id(1)]);
  try {
    const c = await s.ok("admin", "/test/class", { cls: s.c8 });
    assert.deepEqual([c.students.length, c.taken], [5, 0]);
    assert.equal((await staffSees(1)).length, 1);
  } finally {
    await s.t.admin.query("update students set left_at = null where id = $1", [s.id(1)]);
  }
});

test("parents see their child's lesson statuses, status only, and only while the child does", async () => {
  await s.levels(2, 3, 2);
  await s.t.admin.query("delete from excused");
  await s.t.admin.query("insert into excused (school_id, student_id, lesson_id, at) values ('testa', $1, 'MA-Y8-U9-L2', now())", [s.id(2)]);
  const lessons = ["MA-Y8-U9-L1", "MA-Y8-U9-L2"];
  const child = await s.ok(2, "/completion/student", { lessons }), parent = await s.ok("parent", "/completion/student", { lessons, student: s.id(1) });
  assert.deepEqual(parent, { ok: true, lessons: { "MA-Y8-U9-L1": { status: "not-started" }, "MA-Y8-U9-L2": { status: "excused" } } }, "no level, dates or counts; and never another child's");
  assert.deepEqual(lessons.map((l) => child.lessons[l].status), lessons.map((l) => parent.lessons[l].status));
  await s.levels(2, 0, 2);
  const none = { "MA-Y8-U9-L1": null, "MA-Y8-U9-L2": null };
  assert.deepEqual([(await s.ok(2, "/completion/student", { lessons })).lessons, await s.ok("parent", "/completion/student", { lessons })], [none, { ok: true, lessons: none }], "no level set: neither sees anything");
  await s.no("parent", "/completion/class", { cls: s.c8, lessons }, 403, "staff-only");
});

// ---------- when things go wrong, or happen at once ----------

test("a problem with the records never stops a hand-in, is reported once, and is put right the next time anyone looks", async () => {
  await s.levels(1, 3, 3);
  await s.t.admin.query("alter table mastery add constraint broken check (objective not like 'MA-Y8-U9-L1%') not valid");
  let r;
  try { r = await s.sit(1, () => false); await s.ok(1, "/test/units"); } finally { await s.t.admin.query("alter table mastery drop constraint broken"); }
  assert.deepEqual([r.state, r.score], ["finished", 0]);
  assert.deepEqual([await s.evidence(1), (await s.rows("select 1 from gap")).length], [[], 0], "all of it or none");
  const errors = await s.rows("select place, message, detail from errors where student_id = $1", [s.id(1)]);
  assert.deepEqual(errors, [{ place: "unit test", message: "Work couldn't be checked for the strengths record and Mind the Gap", detail: `unit test ${r.test}` }]);
  assert.ok(Object.values(await s.list(1)).every((w) => w === `test:${r.test}`) && Object.keys(await s.list(1)).length > 0);
  assert.ok((await s.evidence(1)).length > 0);
});

test("two hand-ins at the same moment count once; two starts at the same moment leave one test open", async () => {
  await s.levels(1, 3, 3);
  const b = await s.begin(1), [x, y] = await Promise.all([handIn(1, b, () => true), handIn(1, b, () => true)]);
  assert.deepEqual(x, y);
  assert.equal(new Set((await s.evidence(1)).map((e) => e.ref)).size, (await s.evidence(1)).length);
  const pages = Array.from({ length: 4 }, () => s.page());
  await Promise.all(pages.map((page) => s.ok(1, "/test/start", { unit: "MA-Y8-U9", page })));
  assert.deepEqual((await s.rows("select outcome, count(*)::int as n from unit_tests group by 1 order by 1")), [{ outcome: "finished", n: 1 }, { outcome: "running", n: 1 }, { outcome: "stopped", n: 3 }]);
});

test("a class all starting, saving and handing in at once, while staff look", async () => {
  const all = [1, 2, 3, 4, 5, 6], began = await Promise.all(all.map((n) => s.begin(n)));
  s.clock.now += 5 * MIN;
  const answers = await Promise.all(began.map((b) => s.answers(b.test, (q) => q.level < 3)));
  const done = await Promise.all([...all.flatMap((n, i) => [
    s.ok(n, "/test/save", { test: began[i].test, page: began[i].page, no: 1, answers: answers[i], seconds: 100 }),
    s.ok(n, "/test/hand-in", { test: began[i].test, page: began[i].page, answers: answers[i], seconds: 200 }),
  ]), s.ok("teacher", "/test/class", { cls: s.c8 }), s.ok("admin", "/gap/class", { cls: s.c8 }), s.ok("leader", "/strengths/class", { cls: s.c8 })]);
  assert.equal(done.filter((r) => r.state === "finished" && r.questions).length, 6);
  const c = await s.ok("teacher", "/test/class", { cls: s.c8 });
  assert.deepEqual([c.taken, c.attempts, (await s.rows("select 1 from errors")).length], [6, 6, 0]);
});

test("a test already being taken is marked as it was asked, even if the unit's questions change or its lessons go", async () => {
  const b = await s.begin(1);
  const saved = await s.rows("select * from test_questions");
  await s.t.admin.query("delete from test_questions where unit = 'MA-Y8-U9'");
  try {
    await s.links([]);
    const r = await handIn(1, b, () => true);
    assert.deepEqual([r.state, r.score], ["finished", r.outOf]);
  } finally {
    await s.t.admin.query("insert into test_questions select * from jsonb_populate_recordset(null::test_questions, $1::jsonb)", [JSON.stringify(saved)]);
    await s.links(["MA-Y8-U9-L1", "MA-Y8-U9-L2"].map((id) => ({ id, year: "8" })));
  }
});

test("what the page mustn't send: refused, and nothing changes", async () => {
  const b = await s.begin(1), ok = { test: b.test, page: b.page, answers: await s.answers(b.test), no: 1, seconds: 1 };
  for (const [path, body, error] of [
    ["/test/start", { unit: "U9/L1", page: s.page() }, "unit"], ["/test/start", { unit: "MA-Y8-U9" }, "page"], ["/test/start", { unit: "MA-Y8-U9", page: "short" }, "page"],
    ["/test/save", { ...ok, test: "x" }, "test"], ["/test/save", { ...ok, page: null }, "page"], ["/test/save", { ...ok, no: 0 }, "no"], ["/test/save", { ...ok, no: "2" }, "no"],
    ["/test/save", { ...ok, answers: [] }, "answers"], ["/test/save", { ...ok, answers: "all" }, "answers"], ["/test/hand-in", { ...ok, answers: undefined }, "answers"], ["/test/hand-in", { ...ok, answers: ok.answers.concat([[]]) }, "answers"],
  ]) await s.no(1, path, body, 400, error);
  assert.deepEqual((({ outcome, save_no: no }) => [outcome, no])(await s.testRow(b.test)), ["running", 0]);
  await s.no(1, "/test/start", { unit: "MA-Y8-U7", page: s.page() }, 404, "no-unit");
  // odd answers are no answer, or cut short; more boxes than there are, left out
  await s.ok(1, "/test/save", { ...ok, answers: ok.answers.map((a, i) => (i === 0 ? ["x".repeat(500), "extra", "extra"] : i === 1 ? [{ v: 1 }] : i === 2 ? ["1\0 2\uD800"] : i === 3 ? "text" : a)) });
  const { answers } = await s.testRow(b.test);
  assert.deepEqual([answers[0], answers[1], answers[2], answers[3]], [["x".repeat(100)], [null], ["1 2\uFFFD"], []]);
  const r = await s.post(1, "/test/units", {});
  assert.equal(r.status, 200);
});

// ---------- practise planning ----------

test("practise planning: the steps, then the same kind alone; nothing is recorded", async () => {
  const p = await s.ok(1, "/test/planning", { unit: "MA-Y8-U9" });
  assert.match(p.kind, /^MA-Y8-U9-L[12]\|[01]-(yellow|red)-0$/);
  assert.deepEqual(p.withSteps.parts.map((x) => x.l), ["Double it", "Add one"]);
  assert.equal(p.alone.parts.length, 1);
  assert.ok(p.withSteps.text !== p.alone.text && !/"v"|HINT|WORKING|"answer"/.test(JSON.stringify(p)));
  const [q] = await s.rows("select content from test_questions where id = $1", [p.withSteps.question]), [a] = await s.rows("select content from test_questions where id = $1", [p.alone.question]);
  const check = (question, answers, x = {}) => s.ok(1, "/test/planning/check", { question, answers, ...x }), steps = q.content.steps.map((x) => x.v);
  assert.deepEqual(await check(p.withSteps.question, [String(steps[0]), "0"], { steps: true }), { ok: true, right: false, steps: [{ l: "Double it", answer: String(steps[0]), right: true }, { l: "Add one", answer: String(steps[1]), right: false }] });
  assert.equal((await check(p.withSteps.question, steps.map(String), { steps: true })).right, true);
  assert.deepEqual(await check(p.alone.question, ["0"]), { ok: true, right: false }, "one try more before it's shown");
  assert.deepEqual((await check(p.alone.question, ["0"], { show: true })).answer, String(a.content.parts[0].v));
  assert.deepEqual(await check(p.alone.question, [String(a.content.parts[0].v)], { show: true }), { ok: true, right: true });
  for (let i = 0, last = p.kind; i < 10; i++) { const n = await s.ok(1, "/test/planning", { unit: "MA-Y8-U9", last }); assert.notEqual(n.kind, last); last = n.kind; }
  await s.no(1, "/test/planning/check", { question: "nope", answers: [] }, 404, "no-question");
  const plain = (await s.rows("select id from test_questions where not stepped limit 1"))[0].id;
  await s.no(1, "/test/planning/check", { question: plain, answers: [], show: true }, 404, "no-question");
  assert.deepEqual([await s.evidence(1), await s.list(1), await s.rows("select 1 from unit_tests")], [[], {}, []]);
});
