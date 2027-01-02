// The staff site's Home (build step 6b), through the real requests: what's on each class card, whose classes, and what search can find.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { start, signInWithProvider, googleClaims } from "./harness.js";
import { homeSchool, HD, TEACHERS, CLASSES } from "./home_school.js";
import { addLesson } from "./catalogue.js";

const MONDAY = Date.parse("2027-01-11T08:00:00Z"), day = (n, h = 0) => new Date(MONDAY + n * 864e5 + h * 36e5).toISOString();
const NOW = MONDAY + 2 * 864e5; // Wednesday, 8am
let t, made; const who = {}, clock = { now: NOW };
const sql = (text, values) => t.admin.query(text, values);
const get = async (name, path) => { const r = await t.request(`/api${path}`, { token: who[name] }); assert.equal(r.status, 200, `${path} as ${name}: ${JSON.stringify(r.json)}`); return r.json; };
const card = async (name, cls) => (await get(name, "/home/teacher")).classes.find((c) => c.name === cls);

before(async () => {
  t = await start({ now: () => clock.now });
  made = await homeSchool(t.admin, { monday: MONDAY });
  for (const [key, x] of Object.entries(TEACHERS)) who[key] = (await signInWithProvider("google", googleClaims(`home-${key}`, x.email, HD))).idToken;
  for (const [key, school, role] of [["leader", "a", "leader"], ["admin", "a", "admin"], ["other", "b", "admin"]]) {
    const email = `${role}.home@test${school}.example.invalid`;
    await sql("update staff set email = $2 where id = $1", [t.data[school][role].id, email]);
    who[key] = (await signInWithProvider("google", googleClaims(`home-${key}`, email, `test${school}.example.invalid`))).idToken;
  }
  who.student = (await t.codeSignIn("acode001xx")).idToken;
});
after(async () => t && t.stop());

test("each class card: the last lesson taught, the next, the last work set and who has finished", async () => {
  const { classes } = await get("five", "/home/teacher");
  assert.deepEqual(classes.map((c) => c.name), ["7B", "8A", "8B", "8C", "8D"]);
  const a = classes[1];
  assert.equal(a.students, 28);
  assert.equal(a.last.id, "MA-Y8-U5-L5");
  assert.match(a.next.name, /^Unit 5, Lesson 6: ./);
  assert.match(a.set.name, /^Unit 5, Lesson 5: ./);
  assert.deepEqual([a.set.finished, a.set.of, a.set.due], [18, 28, { at: day(7), kind: "set" }]);
  assert.deepEqual([classes[2].set.finished, classes[2].set.due.at], [21, day(0)]);
  assert.deepEqual([classes[3].set.finished, classes[3].set.of, classes[3].set.due], [30, 30, null], "no deadline");
  assert.deepEqual([classes[0].last, classes[0].next, classes[0].set], [null, null, null], "nothing taught or set yet: nothing guessed");
});

test("the next lesson: into the next unit, past any that aren't published, and none when there's nothing after it", async () => {
  assert.match((await card("five", "8C")).next.name, /^Unit 6, Lesson 1: ./);
  assert.equal((await card("five", "8D")).next, null, "the last lesson there is");
  assert.match((await card("one", "8E")).next.name, /^Unit 5, Lesson 1: ./, "the rest of Unit 3 and Unit 4 aren't built yet");
  await addLesson(t.admin, "MA-Y8-U3-L2"); await sql("update lessons set version = 'v1' where id = 'ma-y8-u3-l2'");
  assert.match((await card("one", "8E")).next.name, /^Unit 3, Lesson 2/);
  await sql("update lessons set version = null where id = 'ma-y8-u3-l2'");
});

// both years have a Unit 1, with a Lesson 1
test("a Year 7 class is on Year 7's lessons, though today's pages for them are named another way (y7-u1-l1)", async () => {
  const y7 = ["ma-y7-u1-l1", "ma-y7-u1-l2", "ma-y7-u2-l1"], cls = made.classes["7B"];
  await sql("update lessons set version = 'v1', title = 'Made up ' || id where id = any($1)", [y7]);
  const lesson = (id, at) => sql("insert into taught (school_id, class_id, lesson_id, at, how) values ('testa', $1, $2, $3, 'live')", [cls, id, at]);
  await lesson("MA-Y7-U1-L1", day(-3));
  await sql("insert into set_lessons (school_id, class_id, lesson_id, due, set_at) values ('testa', $1, 'MA-Y7-U1-L1', $2, $3)", [cls, day(7), day(-3)]);
  let c = await card("five", "7B");
  assert.deepEqual([c.last.name, c.next.name, c.set.name, c.support], ["Unit 1, Lesson 1: Made up ma-y7-u1-l1", "Unit 1, Lesson 2: Made up ma-y7-u1-l2", "Unit 1, Lesson 1: Made up ma-y7-u1-l1", { unit: "Unit 1", count: 0 }]);
  await lesson("MA-Y7-U1-L2", day(1)); c = await card("five", "7B");
  assert.equal(c.next.name, "Unit 2, Lesson 1: Made up ma-y7-u2-l1");
  const { lessons } = await get("five", "/home/find"), names = lessons.map((l) => l.name);
  assert.deepEqual(names.slice(0, 3), ["Year 7, Unit 1, Lesson 1: Made up ma-y7-u1-l1", "Year 7, Unit 1, Lesson 2: Made up ma-y7-u1-l2", "Year 7, Unit 2, Lesson 1: Made up ma-y7-u2-l1"]);
  assert.match(names[3], /^Year 8, Unit 1, Lesson 1: /);
  await sql("delete from taught where class_id = $1", [cls]); await sql("delete from set_lessons where class_id = $1", [cls]);
  await sql("update lessons set version = null, title = null where id = any($1)", [y7]);
});

test("the last lesson is the one taught most recently, however it was noticed, and going back over it later doesn't count again", async () => {
  const cls = made.classes["8A"], add = (lesson, at, how) => sql("insert into taught (school_id, class_id, lesson_id, at, how) values ('testa', $1, $2, $3, $4)", [cls, lesson, at, how]);
  await add("MA-Y8-U5-L2", day(1), "handed"); // already taught, live, before
  assert.equal((await card("five", "8A")).last.id, "MA-Y8-U5-L5");
  await add("MA-Y8-U7-L1", day(1), "button");
  const c = await card("five", "8A");
  assert.deepEqual([c.last.id, c.last.at], ["MA-Y8-U7-L1", day(1)]);
  assert.match(c.next.name, /^Unit 7, Lesson 2: ./);
  await sql("delete from taught where class_id = $1 and at = $2", [cls, day(1)]);
});

test("work set: the newest wins, an excused student counts as finished, and one at Not set isn't counted", async () => {
  const cls = made.classes["8A"], [first, second] = made.students["8A"];
  await sql("insert into excused (school_id, student_id, lesson_id) values ('testa', $1, 'MA-Y8-U5-L5')", [first.id]);
  await sql("insert into student_levels (school_id, student_id, subject, level, gap_level) values ('testa', $1, 'maths', 0, 2)", [second.id]);
  const { set } = await card("five", "8A");
  assert.deepEqual([set.finished, set.of], [19, 27]);
  await sql("insert into set_lessons (school_id, class_id, lesson_id, due, set_at) values ('testa', $1, 'MA-Y8-U5-L1', $2, $3)", [cls, day(14), day(1)]);
  const newer = (await card("five", "8A")).set;
  assert.deepEqual([newer.id, newer.due.at], ["MA-Y8-U5-L1", day(14)]);
  await sql("delete from set_lessons where class_id = $1 and lesson_id = 'MA-Y8-U5-L1'", [cls]);
  await sql("delete from excused where student_id = $1", [first.id]); await sql("delete from student_levels where student_id = $1", [second.id]);
});

test("work set before that, past its deadline with someone still to finish: how many lessons", async () => {
  const overdue = Object.fromEntries((await get("five", "/home/teacher")).classes.map((c) => [c.name, c.overdue]));
  assert.deepEqual(overdue, { "7B": 0, "8A": 0, "8B": 1, "8C": 0, "8D": 0 }, "8C's older one is finished, and 8B's last one (also late) has its own place on the card");
  const cls = made.classes["8B"], set = (lesson, due) => sql("insert into set_lessons (school_id, class_id, lesson_id, due, set_at) values ('testa', $1, $2, $3, $4)", [cls, lesson, due, day(-20)]);
  await set("MA-Y8-U5-L1", day(-10)); await set("MA-Y8-U5-L2", day(3)); await set("MA-Y8-U5-L3", null);
  assert.equal((await card("five", "8B")).overdue, 2, "not one still to come, or with no deadline");
  await sql("insert into excused (school_id, student_id, lesson_id) select 'testa', id, 'MA-Y8-U5-L1' from unnest($1::text[]) as id", [made.students["8B"].map((s) => s.id)]);
  assert.equal((await card("five", "8B")).overdue, 1, "excused counts as finished");
  await set("MA-Y8-U6-L1", day(-7)); // the same lesson set twice is one lesson
  assert.equal((await card("five", "8B")).overdue, 1);
  await sql("delete from set_lessons where class_id = $1 and set_at = $2", [cls, day(-20)]); await sql("delete from excused where lesson_id = 'MA-Y8-U5-L1'");
});

test("students to support: the count for the unit the class is on, without students who have left or moved", async () => {
  for (const c of CLASSES) assert.deepEqual((await card(c.teacher, c.name)).support, { unit: c.taught ? `Unit ${c.taught[0]}` : null, count: c.support }, c.name);
  const gone = made.students["8A"][2]; // the one whose first tries are low
  await sql("update students set left_at = now() - interval '1 day' where id = $1", [gone.id]);
  const c = await card("five", "8A");
  assert.deepEqual([c.support.count, c.students], [3, 27]);
  assert.ok(!(await get("five", "/home/find")).students.some((s) => s.id === gone.id));
  await sql("update students set left_at = null where id = $1", [gone.id]);
  // work done for another subject's class never counts here
  await sql("insert into subjects (id, name, place) values ('science', 'Science', 2)");
  await addLesson(t.admin, "SCI-Y8-U9-L1", "v1", { subject: "science" });
  await sql("insert into handins (school_id, student_id, class_id, lesson_id, unit, draft) values ('testa', $1, $2, 'SCI-Y8-U9-L1', 'SCI-Y8-U9', true)", [gone.id, made.classes["8A"]]);
  assert.deepEqual((await card("five", "8A")).support, { unit: "Unit 5", count: 4 });
});

// 8A: two students haven't handed in Unit 5, Lesson 5, which was taught last Friday and is due next Monday. Four others are listed anyway
const LAST = "MA-Y8-U5-L5", NEXT = "MA-Y8-U5-L6";
const count = async () => { const { unit, count: n } = (await card("five", "8A")).support; assert.equal(unit, "Unit 5"); return n; };
const setDue = (due) => sql("update set_lessons set due = $2 where class_id = $1 and lesson_id = $3", [made.classes["8A"], due, LAST]);
const teach = (lesson, at) => sql("insert into taught (school_id, class_id, lesson_id, at, how) values ('testa', $1, $2, $3, 'live')", [made.classes["8A"], lesson, at]);

test("work missing: not until the deadline has passed", async () => {
  assert.equal(await count(), 4);
  clock.now = MONDAY + 7 * 864e5 - 1; assert.equal(await count(), 4);
  clock.now = MONDAY + 7 * 864e5 + 1; assert.equal(await count(), 6);
  clock.now = NOW;
});

test("work missing: one student working ahead lists nobody, in this unit or the next", async () => {
  const [, , , , , , , ahead] = made.students["8A"];
  for (const [lesson, unit, draft] of [[NEXT, "MA-Y8-U5", true], ["MA-Y8-U5-L7", "MA-Y8-U5", false], ["MA-Y8-U6-L1", "MA-Y8-U6", false]]) {
    await sql("insert into handins (school_id, student_id, class_id, lesson_id, unit, draft, handed_in_at) values ('testa', $1, $2, $3, $4, $5, $6)", [ahead.id, made.classes["8A"], lesson, unit, draft, day(1)]);
  }
  assert.equal(await count(), 4);
  clock.now = MONDAY + 60 * 864e5; assert.equal(await count(), 6, "however long ago that was: only the two who are late with Lesson 5"); clock.now = NOW;
  await sql("delete from handins where student_id = $1 and lesson_id in ($2, 'MA-Y8-U5-L7', 'MA-Y8-U6-L1')", [ahead.id, NEXT]);
});

test("work missing: a lesson that's just started lists nobody", async () => {
  await teach(NEXT, new Date(NOW).toISOString());
  assert.equal(await count(), 4);
  await sql("delete from taught where class_id = $1 and lesson_id = $2", [made.classes["8A"], NEXT]);
});

test("work missing: with no deadline, once the next lesson has been taught", async () => {
  await setDue(null);
  clock.now = MONDAY + 30 * 864e5; assert.equal(await count(), 4, "however long it's been"); clock.now = NOW;
  await teach(NEXT, new Date(NOW).toISOString());
  assert.equal(await count(), 6, "the two who are late with Lesson 5. Nobody has handed in Lesson 6, but it isn't due yet");
  await sql("delete from taught where class_id = $1 and lesson_id = $2", [made.classes["8A"], NEXT]);
  await setDue(day(7));
});

test("work missing: an excused student is left out for that lesson, and one with a later deadline of their own until it passes", async () => {
  const [excused, late] = made.students["8A"];
  await setDue(day(1));
  assert.equal(await count(), 6);
  await sql("insert into excused (school_id, student_id, lesson_id) values ('testa', $1, 'MA-Y8-U5-L4')", [excused.id]);
  assert.equal(await count(), 6, "excused from another lesson");
  await sql("insert into excused (school_id, student_id, lesson_id) values ('testa', $1, $2)", [excused.id, LAST]);
  assert.equal(await count(), 5);
  await sql("insert into lesson_checks (school_id, student_id, lesson_id, opened_at) values ('testa', $1, $2, $3)", [late.id, LAST, day(1, 2)]); // first opened it after the deadline
  assert.equal(await count(), 4);
  clock.now = MONDAY + 7 * 864e5 + 1; assert.equal(await count(), 5); clock.now = NOW;
  await sql("delete from excused where student_id = $1", [excused.id]); await sql("delete from lesson_checks where student_id = $1 and lesson_id = $2", [late.id, LAST]);
  await setDue(day(7));
});

// ---------- J's answers of 31 Dec 2026 ----------

const forClass = { online: (lesson, at) => teach(lesson, at), paper: (lesson, at) => sql("insert into taught (school_id, class_id, lesson_id, at, how, paper) values ('testa', $1, $2, $3, 'button', true)", [made.classes["8A"], lesson, at]) };
const untaught = (...lessons) => sql("delete from taught where class_id = $1 and lesson_id = any($2)", [made.classes["8A"], lessons]);
const supported = async () => { const { unit, count: n } = (await card("five", "8A")).support; return [unit, n]; };

test("the count stays on the old unit until the new unit's first lesson is due", async () => {
  await teach("MA-Y8-U6-L1", new Date(NOW).toISOString()); // on Wednesday: due next Monday, like Unit 5's last lesson
  assert.deepEqual(await supported(), ["Unit 5", 4], "the old unit, though the new one has started");
  await setDue(day(1)); // Unit 5's last lesson is due on Tuesday, before the new unit's first
  assert.deepEqual(await supported(), ["Unit 5", 6], "so its two late students are seen");
  clock.now = MONDAY + 7 * 864e5 - 1; assert.deepEqual(await supported(), ["Unit 5", 6]);
  clock.now = MONDAY + 7 * 864e5; assert.deepEqual(await supported(), ["Unit 6", 28], "due now, and nobody has handed it in");
  clock.now = NOW;
  // with no deadline, "due" is when the next lesson is taught, as for work missing
  await sql("insert into set_lessons (school_id, class_id, lesson_id, due, set_at) values ('testa', $1, 'MA-Y8-U6-L1', null, $2)", [made.classes["8A"], day(1)]);
  clock.now = MONDAY + 30 * 864e5; assert.equal((await supported())[0], "Unit 5");
  await teach("MA-Y8-U6-L2", day(9)); assert.equal((await supported())[0], "Unit 6"); clock.now = NOW;
  await sql("delete from set_lessons where class_id = $1 and lesson_id = 'MA-Y8-U6-L1'", [made.classes["8A"]]); await untaught("MA-Y8-U6-L1", "MA-Y8-U6-L2"); await setDue(day(7));
});

// J, 31 Dec 2026, second round: a lesson on paper moves the count on as one with no deadline does
const dontCount = (...lessons) => sql("insert into not_counted (school_id, class_id, lesson_id, at) select 'testa', $1, unnest($2::text[]), $3", [made.classes["8A"], lessons, day(1, 1)]);

test("a unit taught entirely on paper: the count moves on to it with its second lesson, and nobody is missing any of it", async () => {
  const unit = [1, 2, 3, 4].map((n) => `MA-Y8-U6-L${n}`);
  await setDue(day(1)); // Unit 5's last lesson is late for two students
  await forClass.paper(unit[0], day(1)); assert.deepEqual(await supported(), ["Unit 5", 6], "only its first lesson so far");
  await forClass.paper(unit[1], day(2)); assert.deepEqual(await supported(), ["Unit 6", 0], "no deadline has passed: there isn't one");
  await forClass.paper(unit[2], day(8)); await forClass.paper(unit[3], day(9));
  clock.now = MONDAY + 60 * 864e5; assert.deepEqual(await supported(), ["Unit 6", 0], "weeks later"); clock.now = NOW;
  await untaught(...unit); await setDue(day(7));
});

// J, 31 Dec 2026, third round: a lesson opened by mistake and dismissed mustn't move the card, and hide the students on it
test("a lesson marked \"Don't count it\" never moves the count on: a Unit 9 lesson opened by mistake leaves 8A on Unit 5, with its 4 students", async () => {
  const [one] = made.students["8A"];
  await teach("MA-Y8-U9-L1", day(1)); await dontCount("MA-Y8-U9-L1");
  await sql("insert into handins (school_id, student_id, class_id, lesson_id, unit, draft, handed_in_at) values ('testa', $1, $2, 'MA-Y8-U9-L1', 'MA-Y8-U9', true, $3)", [one.id, made.classes["8A"], day(1)]);
  assert.deepEqual(await supported(), ["Unit 5", 4], "dismissed");
  await teach(NEXT, day(2)); assert.deepEqual(await supported(), ["Unit 5", 4], "the next Unit 5 lesson has been taught");
  await setDue(day(60)); clock.now = MONDAY + 30 * 864e5; assert.deepEqual(await supported(), ["Unit 5", 28], "a month on, with Unit 5's Lesson 6 not handed in"); clock.now = NOW; await setDue(day(7));
  await untaught(NEXT);
  // it isn't "the next lesson" that moves the count on to a unit started on paper, or with no deadline, either
  await forClass.paper("MA-Y8-U6-L1", day(0.5)); assert.deepEqual(await supported(), ["Unit 5", 4]);
  await teach("MA-Y8-U6-L2", day(2)); assert.deepEqual(await supported(), ["Unit 6", 0], "a lesson that counts does");
  await untaught("MA-Y8-U6-L1", "MA-Y8-U6-L2", "MA-Y8-U9-L1"); await sql("delete from not_counted"); await sql("delete from handins where lesson_id = 'MA-Y8-U9-L1'");
});

// J, 1 Jan 2027: nor does it steer the rest of the card
test("\"Next lesson\" follows the last lesson that counts: after a dismissed Unit 9 lesson, 8A's is still in Unit 5", async () => {
  const follows = async () => { const c = await card("five", "8A"); return [c.last.id, c.next.id]; };
  assert.deepEqual(await follows(), [LAST, NEXT]);
  await teach("MA-Y8-U9-L1", day(1)); assert.deepEqual(await follows(), ["MA-Y8-U9-L1", "MA-Y8-U9-L2"], "until it's dismissed");
  await dontCount("MA-Y8-U9-L1"); assert.deepEqual(await follows(), [LAST, NEXT]);
  await teach(NEXT, day(2)); assert.deepEqual(await follows(), [NEXT, "MA-Y8-U5-L7"], "and it moves on with the next lesson that counts");
  // J, 1 Jan 2027, fifth round: set by a teacher, it's like any set lesson that hasn't been taught yet. It counts from when it's taught
  await sql("insert into set_lessons (school_id, class_id, lesson_id, due, set_at) values ('testa', $1, 'MA-Y8-U9-L1', $2, $3)", [made.classes["8A"], day(9), day(2)]);
  assert.deepEqual([await follows(), (await card("five", "8A")).set.id], [[NEXT, "MA-Y8-U5-L7"], "MA-Y8-U9-L1"], "the last work set, and not taught");
  await untaught(NEXT); assert.deepEqual([await follows(), await supported()], [[LAST, NEXT], ["Unit 5", 4]]);
  clock.now = Date.parse(day(9)) + 1; assert.deepEqual(await supported(), ["Unit 5", 6], "its date has passed, and it still doesn't move the card on, or list anyone"); clock.now = NOW;
  await teach("MA-Y8-U9-L1", day(3)); assert.deepEqual([await follows(), (await card("five", "8A")).last.at], [["MA-Y8-U9-L1", "MA-Y8-U9-L2"], day(3)], "noticed again: from then, not from the mistake");
  clock.now = Date.parse(day(9)) + 1; assert.deepEqual(await supported(), ["Unit 9", 28]); clock.now = NOW;
  await sql("delete from set_lessons where class_id = $1 and lesson_id = 'MA-Y8-U9-L1'", [made.classes["8A"]]); await untaught("MA-Y8-U9-L1"); await sql("delete from not_counted");
});

// J, 1 Jan 2027: "Mark as taught" overrides an earlier "Don't count it". Here the mistake was a week before Unit 5's Lesson 5
test("when 8A really reaches Unit 9, \"Mark as taught\" makes the dismissed lesson count again, and Undo dismisses it again", async () => {
  const LATER = "MA-Y8-U9-L1", cls = made.classes["8A"], follows = async () => { const c = await card("five", "8A"); return [c.last.id, c.next.id]; };
  const press = async (taught) => { const r = await t.request("/api/taught/button", { token: who.five, body: { cls, lesson: LATER, taught } }); assert.equal(r.status, 200, JSON.stringify(r.json)); return r.json; };
  await teach(LATER, day(-10)); await sql("insert into not_counted (school_id, class_id, lesson_id, at) values ('testa', $1, $2, $3)", [cls, LATER, day(-10, 1)]);
  assert.deepEqual([await follows(), await supported()], [[LAST, NEXT], ["Unit 5", 4]]);

  assert.equal((await press(true)).due.at, day(7), "the Monday after the press");
  assert.deepEqual(await follows(), [LATER, "MA-Y8-U9-L2"]);
  assert.deepEqual(await supported(), ["Unit 5", 4], "like any lesson just taught, nobody is missing it, and the card waits for its deadline");
  clock.now = MONDAY + 7 * 864e5 - 1; assert.deepEqual(await supported(), ["Unit 5", 4]);
  clock.now = MONDAY + 7 * 864e5 + 1; assert.deepEqual(await supported(), ["Unit 9", 28], "its deadline has passed, and nobody has handed it in");

  await press(false); clock.now = NOW; assert.deepEqual([await follows(), await supported()], [[LAST, NEXT], ["Unit 5", 4]], "undone");
  // with no deadline, it's the next lesson taught for the one before it, and is missing once the one after it has been
  await sql("insert into settings (school_id, scope, class_id, key, value) values ('testa', 'class', $1, 'due', '\"none\"')", [cls]); await setDue(null);
  assert.deepEqual(await supported(), ["Unit 5", 4]);
  assert.equal((await press(true)).due, null); assert.deepEqual(await supported(), ["Unit 5", 6], "Lesson 5's two are listed");
  await teach("MA-Y8-U9-L2", day(3)); clock.now = Date.parse(day(4)); assert.deepEqual(await supported(), ["Unit 9", 28]); clock.now = NOW;
  await sql("delete from settings where scope = 'class' and class_id = $1 and key = 'due'", [cls]); await setDue(day(7));
  await sql("delete from not_counted"); await untaught(LATER, "MA-Y8-U9-L2");
});

// J, 1 Jan 2027: everything dates that lesson from the press, the Do Now too. Most of the class left work in it when they opened
// it by mistake, five weeks ago, and they've been taught five lessons since
test("the Do Now dates that lesson from the press, whatever work was left by mistake: tomorrow it's yesterday's lesson. Undo leaves it out again", async () => {
  const LATER = "MA-Y8-U9-L1", cls = made.classes["8A"], src = `${LATER}|a0-green-0`, at = (n) => { clock.now = Date.parse(day(n)); };
  const ask = async (path, body) => { const r = await t.request(`/api${path}`, { token: who.five, body: { cls, ...body } }); assert.equal(r.status, 200, `${path}: ${JSON.stringify(r.json)}`); return r.json; };
  const press = (taught, more) => ask("/taught/button", { lesson: LATER, taught, ...more }), lesson = async (mode) => (await ask("/do-now/change", { lesson: "MA-Y8-U9-L2", mode })).qs.map((q) => q && [q.src, q.tag.split(" · ")[0]]);
  const both = async () => ({ mix: await lesson("mix"), mistakes: await lesson("mistakes") }), none = [null, null, null, null], out = { mix: none, mistakes: none };
  await sql("insert into do_now_questions (lesson_id, question, lesson_title, label, versions) select unnest($1::text[]), 'a0-green-0', 'Made up', 'L.O.1 green Q1', $2", [[1, 2, 3, 4, 5, 6].map((n) => `MA-Y8-U5-L${n}`).concat(LATER), JSON.stringify([{ q: "1 + 1", a: "2", p: [{ t: "num", v: 2, label: "" }] }])]);
  await teach(LATER, day(-35)); await sql("insert into not_counted (school_id, class_id, lesson_id, at) values ('testa', $1, $2, $3)", [cls, LATER, day(-35, 1)]);
  await sql("insert into handins (school_id, student_id, class_id, lesson_id, unit, draft, handed_in_at, stats) select 'testa', unnest($1::text[]), $2, $3, 'MA-Y8-U9', true, $4, $5", [made.students["8A"].slice(0, 20).map((s) => s.id), cls, LATER, day(-35), { qs: [{ k: "a0-green-0", r: 3 }] }]);

  at(3); assert.deepEqual(await both(), out, "dismissed: an old lesson, so it's left out");
  for (const paper of [false, true]) {
    at(2); await press(true, { paper }); // today
    at(3); assert.deepEqual(await both(), { mix: [[src, "LAST LESSON"], null, null, null], mistakes: [[src, "OUR MISTAKES"], null, null, null] }, "tomorrow");
    await teach(NEXT, day(4)); at(8); assert.deepEqual(await lesson("mix"), [null, [src, "LAST WEEK"], null, null], "six days after the press, with a lesson since"); await untaught(NEXT);
    at(3); await press(false); assert.deepEqual(await both(), out, "undone");
  }
  clock.now = NOW;
  for (const table of ["do_now_questions", "do_now_sets", "do_now_cycle", "not_counted"]) await sql(`delete from ${table}`);
  await sql("delete from handins where lesson_id = $1", [LATER]); await untaught(LATER);
});

test("\"Next lesson\": a class whose only lesson was dismissed hasn't been taught anything yet", async () => {
  await sql("insert into taught (school_id, class_id, lesson_id, at, how) values ('testa', $1, 'MA-Y7-U9-L1', $2, 'live')", [made.classes["7B"], day(1)]);
  await sql("insert into not_counted (school_id, class_id, lesson_id, at) values ('testa', $1, 'MA-Y7-U9-L1', $2)", [made.classes["7B"], day(1, 1)]);
  const c = await card("five", "7B"); assert.deepEqual([c.last, c.next], [null, null]);
  await sql("delete from taught where class_id = $1", [made.classes["7B"]]); await sql("delete from not_counted");
});

test("work missing, with no deadline: a dismissed lesson isn't the next lesson taught, so it lists nobody early", async () => {
  await setDue(null); // Unit 5's Lesson 5, which two students haven't handed in
  await teach("MA-Y8-U9-L1", day(1)); await dontCount("MA-Y8-U9-L1");
  assert.deepEqual(await supported(), ["Unit 5", 4], "the 4 listed for other reasons");
  clock.now = MONDAY + 30 * 864e5; assert.deepEqual(await supported(), ["Unit 5", 4], "however long it's been"); clock.now = NOW;
  await teach(NEXT, day(2)); assert.deepEqual(await supported(), ["Unit 5", 6], "the next Unit 5 lesson does count: now the two are listed");
  await untaught("MA-Y8-U9-L1", NEXT); await sql("delete from not_counted"); await setDue(day(7));
});

test("a dismissed lesson isn't gone by when nothing is due yet, or nothing else has been taught, unless there's nothing else at all", async () => {
  const cls = made.classes["7B"], [one] = made.students["7B"], on = async () => (await card("five", "7B")).support.unit;
  const taughtTo = (lesson, at) => sql("insert into taught (school_id, class_id, lesson_id, at, how) values ('testa', $1, $2, $3, 'live')", [cls, lesson, at]);
  await taughtTo("MA-Y7-U9-L1", day(1)); await sql("insert into not_counted (school_id, class_id, lesson_id, at) values ('testa', $1, 'MA-Y7-U9-L1', $2)", [cls, day(1, 1)]);
  assert.equal(await on(), "Unit 9", "there's nothing else");
  await sql("insert into handins (school_id, student_id, class_id, lesson_id, unit, draft, handed_in_at) values ('testa', $1, $2, 'MA-Y7-U1-L1', 'MA-Y7-U1', true, $3)", [one.id, cls, day(1)]);
  assert.equal(await on(), "Unit 1", "work in another unit");
  await taughtTo("MA-Y7-U2-L1", day(2)); assert.equal(await on(), "Unit 2", "taught, and not due yet");
  await sql("delete from taught where class_id = $1", [cls]); await sql("delete from not_counted"); await sql("delete from handins where class_id = $1", [cls]);
});

test("a new unit that starts on paper and carries on online: only the online lesson is ever missing", async () => {
  await forClass.paper("MA-Y8-U6-L1", day(1)); await teach("MA-Y8-U6-L2", new Date(NOW).toISOString());
  assert.deepEqual(await supported(), ["Unit 6", 0], "the next lesson has been taught, and isn't due yet");
  clock.now = MONDAY + 7 * 864e5; assert.deepEqual(await supported(), ["Unit 6", 28], "for Lesson 2: Lesson 1 is never missing"); clock.now = NOW;
  await untaught("MA-Y8-U6-L1", "MA-Y8-U6-L2");
});

test("work missing: a lesson marked \"Don't count it\" is left out. One that a teacher then sets counts once it's taught again", async () => {
  await teach(NEXT, new Date(NOW).toISOString()); clock.now = MONDAY + 60 * 864e5; await teach("MA-Y8-U5-L7", new Date(clock.now).toISOString());
  assert.equal(await count(), 28, "nobody has handed in Lesson 6");
  await sql("insert into not_counted (school_id, class_id, lesson_id, at) values ('testa', $1, $2, $3)", [made.classes["8A"], NEXT, day(2)]);
  assert.equal(await count(), 6, "only the two who are late with Lesson 5, even though the next lesson has been taught");
  await sql("insert into set_lessons (school_id, class_id, lesson_id, due, set_at) values ('testa', $1, $2, $3, $3)", [made.classes["8A"], NEXT, day(3)]);
  assert.equal(await count(), 6, "set, and not taught since");
  await teach(NEXT, day(4)); assert.equal(await count(), 28);
  clock.now = NOW; await sql("delete from set_lessons where class_id = $1 and lesson_id = $2", [made.classes["8A"], NEXT]); await sql("delete from not_counted"); await untaught(NEXT, "MA-Y8-U5-L7");
});

test("work missing: a student who joins late is left out for lessons taught before they came, and not for later ones", async () => {
  await sql("insert into students (school_id, id, name) values ('testa', 'shomelate', 'Fennimore, Wren')");
  await sql("insert into enrolments (school_id, student_id, class_id, name_then, from_at) values ('testa', 'shomelate', $1, 'Fennimore, Wren', $2)", [made.classes["8A"], day(1)]);
  await setDue(day(1));
  assert.deepEqual([await count(), (await card("five", "8A")).students], [6, 29], "Unit 5's five lessons were all taught before Tuesday");
  await sql("update enrolments set from_at = $1 where student_id = 'shomelate'", [day(-100)]);
  assert.equal(await count(), 7, "someone who was there from the start and has handed in nothing is listed");
  await sql("update enrolments set from_at = $1 where student_id = 'shomelate'", [day(1)]);
  await teach(NEXT, new Date(NOW).toISOString()); clock.now = MONDAY + 7 * 864e5;
  assert.equal(await count(), 29, "Lesson 6 was taught once they'd come"); clock.now = NOW;
  await untaught(NEXT); await setDue(day(7)); await sql("delete from students where id = 'shomelate'");
});

test("a lesson done on paper: nobody is missing it, it isn't overdue, and the card says it was on paper", async () => {
  await forClass.paper(NEXT, new Date(NOW).toISOString()); await teach("MA-Y8-U5-L7", day(30)); clock.now = MONDAY + 31 * 864e5;
  assert.equal(await count(), 6, "nobody has handed in Lesson 6, and only the two who are late with Lesson 5 are listed");
  // the last lesson set, marked as on paper: Lesson 5's two late students aren't missing it now
  const say = (paper) => t.request("/api/taught/button", { token: who.five, body: { cls: made.classes["8A"], lesson: LAST, taught: true, paper } });
  assert.equal((await say(true)).json.paper, true);
  assert.equal(await count(), 4);
  let c = await card("five", "8A");
  assert.deepEqual([c.set.id, c.set.paper, c.set.due, c.last.id, c.overdue], [LAST, true, null, "MA-Y8-U5-L7", 0]);
  // and as an older one, it's never overdue
  await sql("insert into set_lessons (school_id, class_id, lesson_id, due, set_at) values ('testa', $1, 'MA-Y8-U5-L7', $2, $3)", [made.classes["8A"], day(40), day(30)]);
  c = await card("five", "8A"); assert.deepEqual([c.set.id, c.set.paper, c.overdue], ["MA-Y8-U5-L7", false, 0]);
  await say(false); clock.now = MONDAY + 60 * 864e5; assert.equal((await card("five", "8A")).overdue, 1, "handed in online: overdue, once its new deadline has passed");
  clock.now = NOW; await sql("delete from set_lessons where class_id = $1 and lesson_id = 'MA-Y8-U5-L7'", [made.classes["8A"]]); await sql("delete from taught where class_id = $1 and how = 'button'", [made.classes["8A"]]); await untaught(NEXT, "MA-Y8-U5-L7");
});

test("a reply brought over from today's system isn't new to anyone, unless the student answers it again", async () => {
  const mine = async () => { const h = await get("five", "/home/teacher"); return [h.replies.map((r) => r.new), h.newReplies]; }, was = (await get("five", "/home/teacher")).replies[0];
  await sql("update note_replies set opened_before = answered_at where id = $1", [was.id]);
  assert.equal((await mine())[1], 1);
  await sql("update note_replies set answered_at = answered_at + interval '1 second' where id = $1", [was.id]);
  assert.equal((await mine())[1], 2);
  await sql("update note_replies set answered_at = $2, opened_before = null where id = $1", [was.id, was.at]);
});

const opens = async (name, reply) => t.request("/api/notes/reply-opened", { token: who[name], body: { reply } });
test("replies: the new ones first, then the newest, for this teacher's classes only", async () => {
  const { replies, newReplies } = await get("five", "/home/teacher");
  assert.deepEqual(replies.map((r) => [r.cls.name, r.new]), [["8B", true], ["8A", true], ["8C", false]], "8C's is the newest, but it's been opened");
  assert.equal(newReplies, 2);
  assert.deepEqual(Object.keys(replies[0]).sort(), ["answer", "at", "cls", "id", "new", "note", "student"]);
  const none = await get("one", "/home/teacher");
  assert.deepEqual([none.replies, none.newReplies], [[], 0]);
});

test("a reply is new until the teacher opens it: for each teacher of the class, and again if the student changes their answer", async () => {
  const [reply] = (await get("five", "/home/teacher")).replies, mine = async (name) => { const h = await get(name, "/home/teacher"); return [h.replies.find((r) => r.id === reply.id)?.new, h.newReplies]; };
  await sql("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [reply.cls.id, made.teachers.none]);
  assert.deepEqual([await mine("five"), await mine("none")], [[true, 2], [true, 1]]);
  const r = await opens("five", reply.id);
  assert.deepEqual([r.status, r.json], [200, { ok: true, opened: new Date(NOW).toISOString() }]);
  assert.deepEqual([await mine("five"), await mine("none")], [[false, 1], [true, 1]]);
  clock.now = NOW + 36e5; assert.equal((await opens("five", reply.id)).json.opened, new Date(NOW).toISOString(), "opening it again changes nothing"); clock.now = NOW;
  const was = reply.at; await sql("update note_replies set answered_at = $2 where id = $1", [reply.id, new Date(NOW + 1000)]);
  assert.deepEqual(await mine("five"), [true, 2]);
  clock.now = NOW + 36e5; assert.equal((await opens("five", reply.id)).json.opened, new Date(NOW + 36e5).toISOString()); clock.now = NOW;
  assert.deepEqual(await mine("five"), [false, 1]);
  await sql("update note_replies set answered_at = $2 where id = $1", [reply.id, was]); await sql("delete from class_staff where staff_id = $1", [made.teachers.none]);
});

test("only staff who teach the class, and the school admin, can open a reply. Nobody else learns whether it's there", async () => {
  const { id } = (await get("five", "/home/teacher")).replies[1], all = async () => (await sql("select count(*)::int as n from note_replies_opened")).rows[0].n, before = await all();
  for (const name of ["one", "leader", "other"]) for (const reply of [id, "00000000-0000-4000-8000-000000000fff", "x", null]) assert.deepEqual([(await opens(name, reply)).status, (await opens(name, reply)).json.error], [403, "not-your-class"], `${name} ${reply}`);
  assert.equal((await opens("student", id)).status, 403);
  assert.equal((await t.request("/api/notes/reply-opened", { token: who.five, method: "GET" })).status, 405);
  assert.equal(await all(), before);
  assert.equal((await opens("admin", id)).status, 200);
});

test("only the classes this person teaches, in their own school, whatever their role", async () => {
  assert.deepEqual(await get("none", "/home/teacher"), { ok: true, classes: [], newReplies: 0, replies: [] });
  assert.deepEqual((await get("one", "/home/teacher")).classes.map((c) => c.name), ["8E"]);
  assert.deepEqual((await get("admin", "/home/teacher")).classes.map((c) => c.name), ["7Y1", "8X2"]);
  assert.deepEqual((await get("leader", "/home/teacher")).classes, []);
  const other = JSON.stringify([await get("other", "/home/teacher"), await get("other", "/home/find")]);
  assert.ok(!other.includes("shome") && !other.includes("8A"), "nothing of another school's");
  for (const path of ["/home/teacher", "/home/find"]) {
    assert.equal((await t.request(`/api${path}`, { token: who.student })).status, 403);
    assert.equal((await t.request(`/api${path}`)).status, 401);
  }
});

test("search: a teacher's own students and classes; the whole school for leaders and the admin; every published lesson", async () => {
  const mine = await get("five", "/home/find");
  assert.equal(mine.students.length, 28 + 27 + 30 + 26 + 24);
  assert.deepEqual(mine.students.find((s) => s.id === made.students["8A"][0].id), { ...made.students["8A"][0], classes: ["8A"] });
  assert.deepEqual(mine.classes.map((c) => c.name), ["7B", "8A", "8B", "8C", "8D"]);
  assert.ok(mine.lessons.length > 100 && mine.lessons.every((l) => /^Year 8, Unit \d+, Lesson \d+: ./.test(l.name) || l.id.startsWith("SCI")));
  assert.ok(!mine.lessons.some((l) => l.id === "MA-Y8-U4-L1"), "not published");
  assert.deepEqual([(await get("none", "/home/find")).students, (await get("none", "/home/find")).classes], [[], []]);
  for (const name of ["leader", "admin"]) assert.deepEqual((await get(name, "/home/find")).classes.map((c) => c.name), ["7B", "7Y1", "8A", "8B", "8C", "8D", "8E", "8X2"]);
});
