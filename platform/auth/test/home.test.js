// The staff site's Home (build step 6b), through the real requests: what's on each class card, whose classes, and what search can find.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { start, signInWithProvider, googleClaims } from "./harness.js";
import { homeSchool, HD, TEACHERS, CLASSES } from "./home_school.js";
import { addLesson } from "./catalogue.js";

const MONDAY = Date.parse("2027-01-11T08:00:00Z"), day = (n, h = 0) => new Date(MONDAY + n * 864e5 + h * 36e5).toISOString();
let t, made; const who = {};
const sql = (text, values) => t.admin.query(text, values);
const get = async (name, path) => { const r = await t.request(`/api${path}`, { token: who[name] }); assert.equal(r.status, 200, `${path} as ${name}: ${JSON.stringify(r.json)}`); return r.json; };
const card = async (name, cls) => (await get(name, "/home/teacher")).classes.find((c) => c.name === cls);

before(async () => {
  t = await start({ now: () => MONDAY + 2 * 864e5 });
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

test("students to support: the count for the newest unit, without students who have left or moved", async () => {
  for (const c of CLASSES) {
    const { support } = await card(c.teacher, c.name);
    assert.deepEqual(support, c.taught ? { unit: `Unit ${c.taught[0]}`, count: c.missing + c.low + c.exits } : { unit: null, count: 0 }, c.name);
  }
  const gone = made.students["8A"][0]; // one of the two who hasn't handed the last lesson in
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

test("the newest three replies, newest first, for this teacher's classes only", async () => {
  const { replies } = await get("five", "/home/teacher");
  assert.deepEqual(replies.map((r) => r.cls.name), ["8C", "8B", "8A"]);
  assert.deepEqual(Object.keys(replies[0]).sort(), ["answer", "at", "cls", "student"]);
  assert.deepEqual((await get("one", "/home/teacher")).replies, []);
});

test("only the classes this person teaches, in their own school, whatever their role", async () => {
  assert.deepEqual(await get("none", "/home/teacher"), { ok: true, classes: [], replies: [] });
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
