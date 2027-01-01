// Completion through the real requests (build step 4, part 3): what a student still has to do, statuses for the class, and
// changing the numbers. Decisions: platform/DECISIONS.md, 21 Dec 2026, "How part 3 works".
// In the test data 8X2 has satest001-006 at levels 0 1 2 3 0 1, and 7Y1 has 007-010 at 2 3 0 1.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { start, signInWithProvider, googleClaims, bucket } from "./harness.js";
import { lessonParts, work } from "./completion_fixture.js";
import { addLesson } from "./catalogue.js";

let t, teacher, leader, admin, parent, bAdmin, c8, c7;
const who = {}; // satest00n's sign-in, by n
const PARTS = lessonParts();
const post = (token, path, body) => t.request(path, { token, body });
const ok = async (token, path, body) => {
  const r = await post(token, path, body);
  assert.equal(r.status, 200, `${path}: ${JSON.stringify(r.json).slice(0, 300)}`);
  return r.json;
};
const no = async (token, path, body, status, error) => {
  const r = await post(token, path, body);
  assert.deepEqual([r.status, r.json.error], [status, error], `${path} ${JSON.stringify(body).slice(0, 120)}`);
};
const rows = async (sql, p = []) => (await t.admin.query(sql, p)).rows;
const id = (n) => `satest00${n}`;
const saves = {};
const save = async (n, lesson, state, x = {}) => {
  const r = await ok(who[n], "/api/lesson/save", { lesson, state: JSON.stringify(state), whiteboard: "", version: "v1", seen: {}, base: saves[`${n} ${lesson}`] || 0, ...x });
  assert.equal(r.saved, true);
  saves[`${n} ${lesson}`] = r.no;
  return r;
};
const load = (n, lesson) => ok(who[n], "/api/lesson/load", { lesson });
const statusOf = async (n, lesson) => (await ok(admin, "/api/completion/student", { student: id(n), lessons: [lesson] })).lessons[lesson];
const change = (token, cls, values) => ok(token, "/api/completion/settings/change", { ...(cls && { cls }), values });
const setting = (v, key) => v.settings.find((s) => s.key === key);
const JUST1 = { donow: 2, keywords: 1, concept: 2, "activity green": 5, "practice green": 4, exitA: 2 };
const JUST2 = { donow: 3, keywords: 1, concept: 2, "activity green": 6, "practice green": 5, "activity yellow": 5, "practice yellow": 4, exitA: 2 };
const publish = async (lesson, version, parts, current = true) => {
  if (current) await addLesson(t.admin, lesson, version, { unit: "MA-Y8-U9" });
  await t.admin.query("insert into lesson_versions (lesson_id, version, content) values ($1, $2, $3)", [lesson.toLowerCase(), version, JSON.stringify({ sections: [], slides: [], questions: [], parts })]);
};
const level = (n, to) => t.admin.query("update student_levels set level = $2 where student_id = $1", [id(n), to]);

async function staff(school, role, uid) {
  const email = `${role}.x@test${school}.example.invalid`;
  await t.admin.query("update staff set email = $2 where id = $1", [t.data[school][role].id, email]);
  const s = await signInWithProvider("google", googleClaims(uid, email, `test${school}.example.invalid`));
  assert.ok(s.idToken, s.error);
  return s.idToken;
}

before(async () => {
  t = await start();
  await bucket.deleteFiles();
  await t.admin.query("insert into settings (school_id, scope, key, value) values ('testa', 'school', 'parentOn', 'true')");
  for (const n of [1, 2, 3, 4, 6, 7]) who[n] = (await t.codeSignIn(`acode00${n}xx`)).idToken;
  parent = (await t.codeSignIn("aprnt002xx")).idToken;
  teacher = await staff("a", "teacher", "g-teacher");
  leader = await staff("a", "leader", "g-leader");
  admin = await staff("a", "admin", "g-admin");
  bAdmin = await staff("b", "admin", "g-admin-b");
  c8 = t.data.a.classes.c8.id;
  c7 = t.data.a.classes.c7.id;
  for (let i = 1; i <= 12; i++) await publish(`MA-Y8-U9-L${i}`, "v1", PARTS);
});
after(async () => t && t.stop());

test("a student sees what's left from the first time they open the lesson, after each save, and until it's complete", async () => {
  const L = "MA-Y8-U9-L1";
  const first = (await load(2, L)).need;
  assert.deepEqual([first.status, first.level, first.passMark, first.completedAt], ["not-started", 1, null, null]);
  assert.deepEqual(first.parts, [{ type: "donow", done: 0, of: 4, need: 2 }, { type: "keywords", done: 0, of: 1, need: 1 }, { type: "concept", done: 0, of: 2, need: 2 },
    { type: "activity", colour: "green", done: 0, of: 6, need: 5 }, { type: "practice", colour: "green", done: 0, of: 5, need: 4 }, { type: "exitA", done: 0, of: 2, need: 2 }]);
  assert.equal((await rows("select 1 from lesson_completion where lesson_id = $1", [L])).length, 0, "opening a lesson records nothing");
  const some = (await save(2, L, work(PARTS, { ...JUST1, "practice green": 3 }))).need;
  assert.deepEqual([some.status, some.parts.filter((p) => p.done < p.need)], ["incomplete", [{ type: "practice", colour: "green", done: 3, of: 5, need: 4 }]]);
  assert.deepEqual((await load(2, L)).need, some, "loading it gives the same");
  const done = (await save(2, L, work(PARTS, JUST1))).need;
  assert.deepEqual([done.status, done.parts], ["complete", []]);
  assert.ok(done.completedAt);
  const s = await statusOf(2, L);
  assert.deepEqual([s.status, s.completedAt, s.handedInAt], ["complete", done.completedAt, null], "complete without handing in");
});

test("a student with no level set is told nothing; staff see Not set", async () => {
  const L = "MA-Y8-U9-L1";
  assert.equal((await load(1, L)).need, null);
  assert.equal((await save(1, L, work(PARTS, JUST2))).need, null);
  assert.deepEqual(await ok(who[1], "/api/completion/student", { lessons: [L] }), { ok: true, lessons: { [L]: null } });
  assert.equal((await statusOf(1, L)).status, "not-set");
});

test("complete stays complete: a tighter number, a higher level, less work, or an older copy brought back", async () => {
  const L = "MA-Y8-U9-L2";
  const at = (await save(2, L, work(PARTS, JUST1))).need.completedAt;
  await save(6, L, work(PARTS, { ...JUST1, donow: 1 })); // not complete: one short
  await change(admin, null, { doneGreen: 100 });
  await level(2, 3);
  assert.deepEqual([await statusOf(2, L), (await load(2, L)).need.status], [{ status: "complete", completedAt: at, handedInAt: null, level: 3, cls: { id: c8, name: "8X2" } }, "complete"]);
  assert.equal((await save(2, L, {})).need.status, "complete", "a save with nothing in it");
  const kept = await post(who[2], "/api/lesson/save", { lesson: L, state: JSON.stringify({ dn0: { tries: 1 } }), version: "v1", base: 0 });
  assert.equal(kept.json.saved, false);
  const copies = await ok(admin, "/api/lesson/copies", { student: id(2), lesson: L });
  await ok(admin, "/api/lesson/recover", { student: id(2), lesson: L, id: copies.kept[0].id });
  assert.deepEqual((await statusOf(2, L)).completedAt, at);
  // and the unfinished one is on the new number
  const need = (await load(6, L)).need;
  assert.deepEqual([need.status, need.parts.find((p) => p.type === "activity").need], ["incomplete", 6]);
  await change(admin, null, { doneGreen: null });
  await level(2, 1);
});

test("a lower number completes unfinished lessons there and then, dated from the change; putting it back doesn't undo them", async () => {
  const L = "MA-Y8-U9-L3";
  await save(2, L, work(PARTS, { ...JUST1, "activity green": 3, "practice green": 3 }));
  await save(6, L, work(PARTS, { ...JUST1, "activity green": 2 }));
  assert.equal((await statusOf(2, L)).status, "incomplete");
  const before = Date.now();
  await change(admin, null, { doneGreen: 50 });
  const [r] = await rows("select completed_at, level, rules from lesson_completed where student_id = 'satest002' and lesson_id = $1", [L]);
  assert.ok(r.completed_at >= before - 1000, "recorded by the change itself, before anyone looks");
  assert.deepEqual([r.level, r.rules.doneGreen], [1, 50]);
  await change(admin, null, { doneGreen: null });
  assert.deepEqual([(await statusOf(2, L)).status, (await statusOf(6, L)).status], ["complete", "incomplete"]);
});

test("a change of level reaches unfinished lessons from then on", async () => {
  const L = "MA-Y8-U9-L4";
  await save(3, L, work(PARTS, JUST1)); // level 2 (Expected): not enough
  assert.equal((await statusOf(3, L)).status, "incomplete");
  await level(3, 1);
  assert.equal((await statusOf(3, L)).status, "complete");
  await level(3, 2);
  assert.equal((await statusOf(3, L)).status, "complete");
  await level(3, 0);
  assert.deepEqual([(await statusOf(3, L)).status, (await statusOf(3, "MA-Y8-U9-L5")).status], ["complete", "not-set"]);
  await level(3, null);
  assert.equal((await load(3, "MA-Y8-U9-L5")).need.level, 1, "no level of their own, and none for the class: Emerging");
  await t.admin.query("insert into settings (school_id, scope, class_id, key, value) values ('testa', 'class', $1, 'level', '2')", [c8]);
  assert.equal((await load(3, "MA-Y8-U9-L5")).need.level, 2, "the class's level");
  await t.admin.query("delete from settings where key = 'level'");
  await level(3, 2);
});

test("a lesson is judged on the version the student last worked on", async () => {
  const L = "MA-Y8-U9-L6";
  await save(2, L, work(PARTS, { ...JUST1, donow: 0 }));
  await publish(L, "v2", lessonParts({ perColour: 5 }));
  const green = (need) => need.parts.find((p) => p.type === "activity");
  assert.deepEqual(green((await load(2, L)).need), { type: "activity", colour: "green", done: 5, of: 6, need: 5 }, "still the version they worked on");
  assert.deepEqual(green((await load(6, L)).need), { type: "activity", colour: "green", done: 0, of: 10, need: 7 }, "not started: the version they'd open now");
  assert.deepEqual(green((await save(2, L, work(PARTS, { ...JUST1, donow: 1 }), { version: "v2" })).need), { type: "activity", colour: "green", done: 5, of: 10, need: 7 });
});

test("a version that isn't in the catalogue: the work is saved, and it's judged once the version is added", async () => {
  const L = "MA-Y8-U9-L7";
  assert.deepEqual((await save(2, L, work(PARTS, JUST1), { version: "v9" })).need, { status: "unknown", level: 1, parts: [], passMark: null, completedAt: null });
  assert.equal((await statusOf(2, L)).status, "unknown");
  await publish(L, "v9", PARTS, false);
  assert.equal((await statusOf(2, L)).status, "complete");
});

test("if the counting itself goes wrong, the work is still saved, the company hears once, and it's counted later", async () => {
  const L = "MA-Y8-U9-L8";
  await t.admin.query("update lesson_versions set content = jsonb_set(content, '{parts,0,type}', '\"mystery\"') where lesson_id = 'ma-y8-u9-l8'");
  const quiet = console.error;
  console.error = () => {};
  try {
    for (const n of [1, 2]) assert.equal((await save(2, L, work(PARTS, { ...JUST1, donow: n }))).need, null);
  } finally { console.error = quiet; }
  assert.equal(JSON.parse((await rows("select state from lesson_progress where lesson_id = $1", [L]))[0].state).dn1.ok, true);
  assert.equal((await rows("select 1 from errors where message = 'Saved work couldn''t be checked for completion'")).length, 1);
  await t.admin.query("update lesson_versions set content = jsonb_set(content, '{parts,0,type}', '\"donow\"') where lesson_id = 'ma-y8-u9-l8'");
  assert.equal((await statusOf(2, L)).status, "complete");
});

test("one student's file that can't be opened doesn't stop the class's statuses; it's counted once the file is back", async () => {
  const L = "MA-Y8-U9-L8", big = { ...work(PARTS, JUST1), np: "x".repeat(1_100_000) };
  assert.equal((await save(6, L, big)).need.status, "complete");
  await t.admin.query("delete from lesson_completion where student_id = 'satest006' and lesson_id = $1", [L]); // as if it had never been counted
  await t.admin.query("delete from lesson_completed where student_id = 'satest006' and lesson_id = $1", [L]);
  const [{ storage_path }] = await rows("select storage_path from lesson_progress where student_id = 'satest006' and lesson_id = $1", [L]);
  const [file] = await bucket.file(storage_path).download();
  await bucket.file(storage_path).delete();
  const quiet = console.error;
  console.error = () => {};
  const read = async () => { const c = await ok(admin, "/api/completion/class", { cls: c8, lessons: [L] }); return [id(6), id(2)].map((s) => c.students.find((x) => x.id === s).lessons[L].status); };
  try { assert.deepEqual(await read(), ["unknown", "complete"]); } finally { console.error = quiet; }
  await bucket.file(storage_path).save(file, { resumable: false });
  assert.deepEqual(await read(), ["complete", "complete"]);
});

test("excused is its own status; a teacher's pass or fail makes a question done", async () => {
  const L = "MA-Y8-U9-L9";
  await t.admin.query("insert into excused (school_id, student_id, lesson_id) values ('testa', 'satest006', $1), ('testa', 'satest002', $1)", [L]);
  assert.deepEqual([(await statusOf(6, L)).status, (await load(6, L)).need.status], ["excused", "excused"]);
  assert.equal((await save(2, L, work(PARTS, JUST1))).need.status, "complete", "excused, but they did it anyway");
  const M = "MA-Y8-U9-L10";
  await t.admin.query("insert into marks (school_id, student_id, lesson_id, question, verdict) values ('testa', 'satest002', $1, 'tp-bronze-4', 0)", [M]);
  assert.equal((await save(2, M, work(PARTS, { ...JUST1, "practice green": 3 }))).need.status, "complete", "3 done themselves, and the 5th failed by the teacher");
});

test("a lesson the class did on paper reads \"on paper\", unless the student has completed it online or is excused", async () => {
  const L = "MA-Y8-U9-L13", M = "MA-Y8-U9-L14";
  for (const x of [L, M]) await publish(x, "v1", PARTS);
  await save(2, L, work(PARTS, JUST1)); await save(3, L, work(PARTS, { donow: 1 }));
  await t.admin.query("insert into excused (school_id, student_id, lesson_id) values ('testa', 'satest006', $1)", [L]);
  await t.admin.query("insert into taught (school_id, class_id, lesson_id, how, paper) values ('testa', $1, $2, 'button', true)", [c8, L]);
  const c = await ok(teacher, "/api/completion/class", { cls: c8, lessons: [L, M] });
  assert.deepEqual(c.students.map((s) => [s.id, s.lessons[L].status, s.lessons[M].status]).sort(), [["satest001", "on-paper", "not-set"], ["satest002", "complete", "not-started"], ["satest003", "on-paper", "not-started"],
    ["satest004", "on-paper", "not-started"], ["satest005", "on-paper", "not-set"], ["satest006", "excused", "not-started"]]);
  assert.deepEqual(c.counts[L], { of: 4, complete: 1, incomplete: 0, "not-started": 0, excused: 1, "on-paper": 2, unknown: 0 });
  // the student's own, their parent's, and what the lesson page is told as they open it. They can still do it online
  assert.equal((await ok(who[3], "/api/completion/student", { lessons: [L] })).lessons[L].status, "on-paper");
  const need = (await load(3, L)).need; assert.equal(need.status, "on-paper"); assert.ok(need.parts.length > 0);
  assert.equal((await load(4, L)).need.status, "on-paper", "never opened before");
  assert.equal((await save(3, L, work(PARTS, JUST2))).need.status, "complete");
  await t.admin.query("delete from taught where lesson_id = $1", [L]);
  assert.equal((await statusOf(4, L)).status, "not-started");
  await t.admin.query("insert into taught (school_id, class_id, lesson_id, how, paper) values ('testa', $1, $2, 'button', true)", [c7, L]);
  assert.equal((await statusOf(4, L)).status, "not-started", "another class did it on paper");
});

test("the class: every student's status, hand-ins shown separately, and counts without students who have no level set", async () => {
  const L = "MA-Y8-U9-L11";
  await save(2, L, work(PARTS, JUST1));
  await save(3, L, work(PARTS, { donow: 1 }));
  await ok(who[3], "/api/lesson/hand-in", { lesson: L, id: "handin-c3-0000", state: JSON.stringify(work(PARTS, { donow: 1 })), version: "v1", base: saves[`3 ${L}`], chapter: { unit: "MA-Y8-U9", html: "<p>x</p>", stats: {} } });
  await t.admin.query("insert into excused (school_id, student_id, lesson_id) values ('testa', 'satest006', $1)", [L]);
  const c = await ok(teacher, "/api/completion/class", { cls: c8, lessons: [L, "ma-y8-u9-l12"] });
  assert.deepEqual(c.students.map((s) => [s.id, s.level, s.lessons[L].status, s.lessons["MA-Y8-U9-L12"].status]).sort(), [
    ["satest001", 0, "not-set", "not-set"], ["satest002", 1, "complete", "not-started"], ["satest003", 2, "incomplete", "not-started"],
    ["satest004", 3, "not-started", "not-started"], ["satest005", 0, "not-set", "not-set"], ["satest006", 1, "excused", "not-started"]]);
  assert.deepEqual(c.counts[L], { of: 4, complete: 1, incomplete: 1, "not-started": 1, excused: 1, "on-paper": 0, unknown: 0 });
  const by = Object.fromEntries(c.students.map((s) => [s.id, s.lessons[L].handedInAt]));
  assert.ok(by.satest003 && !by.satest002, "handed in but incomplete; complete but not handed in");
  await t.admin.query("update students set left_at = now() where id = 'satest004'");
  assert.equal((await ok(leader, "/api/completion/class", { cls: c8, lessons: [L] })).counts[L].of, 3, "a student who has left isn't counted; a leader can look at any class");
  await t.admin.query("update students set left_at = null where id = 'satest004'");
  const mine = await ok(who[2], "/api/completion/student", { student: "satest003", lessons: [L] });
  assert.equal(mine.lessons[L].status, "complete", "a student only ever gets their own, whoever they name");
});

test("work imported from today's platform, with no saved copy here, isn't called Not started", async () => {
  await t.admin.query("insert into handins (school_id, student_id, lesson_id, unit, stats, handed_in_at) values ('testa', 'satest002', 'MA-Y8-U9-L12', 'MA-Y8-U9', '{}', now())");
  assert.equal((await statusOf(2, "MA-Y8-U9-L12")).status, "unknown");
});

test("who can see statuses", async () => {
  const lessons = ["MA-Y8-U9-L1"];
  assert.deepEqual(Object.keys((await ok(parent, "/api/completion/student", { lessons })).lessons["MA-Y8-U9-L1"]), ["status"], "a parent gets the status and nothing else (test_requests.test.js has the rest)");
  await no(teacher, "/api/completion/student", { student: id(7), lessons }, 403, "not-your-student");
  await no(teacher, "/api/completion/class", { cls: c7, lessons }, 403, "not-your-class");
  await no(who[2], "/api/completion/class", { cls: c8, lessons }, 403, "staff-only");
  for (const cls of [c8, "x", null, crypto.randomUUID()]) await no(bAdmin, "/api/completion/class", { cls, lessons }, 403, "not-your-class");
  await no(bAdmin, "/api/completion/student", { student: id(2), lessons }, 403, "not-your-student");
  for (const bad of [undefined, [], "MA-Y8-U9-L1", [""], Array(201).fill("MA-Y8-U9-L1")]) assert.equal((await post(teacher, "/api/completion/class", { cls: c8, lessons: bad })).status, 400);
});

test("who can change the numbers: the admin; a class's teachers only with the permission, which starts off; nobody else", async () => {
  const path = "/api/completion/settings/change", values = { doneGreen: 80 };
  await no(teacher, path, { cls: c8, values }, 403, "not-allowed");
  assert.deepEqual((await ok(teacher, "/api/completion/settings", { cls: c8 })).may, { school: false, class: false });
  await t.admin.query("insert into permissions (school_id, role, permission, allowed) values ('testa', 'teacher', 'set:completion', true), ('testa', 'leader', 'set:completion', true)");
  assert.deepEqual((await ok(teacher, "/api/completion/settings", { cls: c8 })).may, { school: false, class: true });
  await change(teacher, c8, values);
  await no(teacher, path, { values }, 403, "not-allowed"); // the whole school's
  await no(teacher, path, { cls: c7, values }, 403, "not-your-class");
  await no(leader, path, { cls: c8, values }, 403, "not-your-class"); // leaders don't teach it
  await no(leader, path, { values }, 403, "not-allowed");
  await no(who[2], path, { cls: c8, values }, 403, "staff-only");
  await no(parent, path, { values }, 403, "staff-only");
  await no(bAdmin, path, { cls: c8, values }, 403, "not-your-class");
  await t.admin.query("insert into permissions (school_id, staff_id, permission, allowed) values ('testa', $1, 'set:completion', false)", [t.data.a.teacher.id]);
  await no(teacher, path, { cls: c8, values }, 403, "not-allowed"); // switched off for this one person
  await t.admin.query("delete from permissions where staff_id = $1 and permission = 'set:completion'", [t.data.a.teacher.id]);
  assert.equal((await rows("select 1 from settings where school_id = 'testb' and key like 'done%'")).length, 0);
  await change(teacher, c8, { doneGreen: null });
});

test("a class's own number beats the school's, the school's beats the default, and each shows who changed it and when", async () => {
  await change(admin, null, { doneYellow: 60, donePassMark: 60 });
  const v = await change(teacher, c8, { doneYellow: 90, doneExpectedRed: true });
  const y = setting(v, "doneYellow");
  assert.deepEqual([y.value, y.from, y.company, y.school.value, y.school.by, y.class.value, y.class.by], [90, "class", { value: 70, by: null, at: null }, 60, "Test Admin A", 90, "Test Teacher A"]);
  assert.ok(Date.now() - new Date(y.class.at) < 60000);
  assert.deepEqual([setting(v, "doneExpectedRed").value, setting(v, "donePassMark").value, setting(v, "donePassMark").from], [true, 60, "school"]);
  assert.deepEqual(v.changes.slice(0, 4).map((c) => [c.key, c.scope, c.old, c.new, c.by]).sort(), [
    ["doneExpectedRed", "class", null, true, "Test Teacher A"], ["donePassMark", "school", null, 60, "Test Admin A"],
    ["doneYellow", "class", null, 90, "Test Teacher A"], ["doneYellow", "school", null, 60, "Test Admin A"]]);
  const other = await ok(admin, "/api/completion/settings", { cls: c7 });
  assert.deepEqual([setting(other, "doneYellow").value, setting(other, "doneExpectedRed").value], [60, false], "the other class is untouched");
  assert.ok(!other.changes.some((c) => c.scope === "class" && c.by === "Test Teacher A"));
  // it reaches the student: Expected now needs Red as well
  const need = (await load(3, "MA-Y8-U9-L5")).need;
  assert.deepEqual([need.parts.find((p) => p.type === "activity" && p.colour === "red").need, need.parts.find((p) => p.type === "activity" && p.colour === "yellow").need, need.passMark], [5, 6, { need: 60, now: null }]);
  const back = await change(teacher, c8, { doneYellow: null, doneExpectedRed: null });
  assert.deepEqual([setting(back, "doneYellow").value, setting(back, "doneYellow").from, setting(back, "doneYellow").class], [60, "school", null]);
  await change(admin, null, { doneYellow: null, donePassMark: null });
});

test("a pass mark switched on holds back unfinished lessons only", async () => {
  const L = "MA-Y8-U9-L5", wrong = work(PARTS, JUST1, { wrong: ["donow", "activity green", "practice green", "exitA"] });
  assert.equal((await save(2, L, wrong)).need.status, "complete", "attempts are enough by default");
  await change(admin, null, { donePassMark: 60 });
  const n = (await save(6, L, wrong)).need;
  assert.deepEqual([n.status, n.passMark, n.parts.every((p) => p.done >= p.need)], ["incomplete", { need: 60, now: 18 }, true]);
  assert.equal((await statusOf(2, L)).status, "complete");
  await change(admin, null, { donePassMark: null });
  assert.equal((await statusOf(6, L)).status, "complete");
});

test("a pass mark that came with the import applies, says where it came from, and a teacher can change it for their class", async () => {
  const L = "MA-Y8-U9-L4", wrong = work(PARTS, JUST1, { wrong: ["donow", "activity green", "practice green", "exitA"] });
  await t.admin.query("insert into settings (school_id, scope, key, value) values ('testa', 'school', 'donePassMark', '60')"); // as the import writes it: nobody signed in
  const s = setting(await ok(teacher, "/api/completion/settings", { cls: c8 }), "donePassMark");
  assert.deepEqual([s.value, s.from, s.school.value, s.school.by, s.class], [60, "school", 60, "import", null]);
  assert.equal((await save(6, L, wrong)).need.status, "incomplete");
  const v = setting(await change(teacher, c8, { donePassMark: 0 }), "donePassMark");
  assert.deepEqual([v.value, v.from, v.class.by, v.school.value], [0, "class", "Test Teacher A", 60]);
  assert.equal((await statusOf(6, L)).status, "complete");
  await change(teacher, c8, { donePassMark: null });
  await change(admin, null, { donePassMark: null });
});

test("the Do Now percentages are the company's; a locked setting is the company's while it's locked; bad values change nothing", async () => {
  const path = "/api/completion/settings/change";
  await no(admin, path, { values: { doneDoNow: [10, 10, 10] } }, 403, "company-only");
  await no(admin, path, { values: { level: 2 } }, 403, "company-only");
  await no(admin, path, { values: { gapF: 10 } }, 400, "setting");
  for (const v of [undefined, {}, [], "x"]) await no(admin, path, { values: v }, 400, "values");
  for (const v of [9, 101, 70.5, "70", true, [], {}]) await no(admin, path, { values: { doneRed: 50, doneGreen: v } }, 400, "value");
  await no(admin, path, { values: { doneRed: 50, doneExpectedRed: 1 } }, 400, "value");
  assert.equal(setting(await ok(admin, "/api/completion/settings", {}), "doneRed").from, "company", "a refused change saves none of it");
  await change(admin, null, { doneRed: 50 });
  await t.admin.query("update company_settings set locked = true where key = 'doneRed'");
  const v = setting(await ok(admin, "/api/completion/settings", {}), "doneRed");
  assert.deepEqual([v.value, v.from, v.locked, v.school.value], [70, "company", true, 50]);
  await no(admin, path, { values: { doneRed: 60 } }, 403, "locked");
  await t.admin.query("update company_settings set locked = false where key = 'doneRed'");
  assert.equal(setting(await ok(admin, "/api/completion/settings", {}), "doneRed").value, 50, "the school's own value comes back");
  await change(admin, null, { doneRed: null });
});

test("saves, changes and class views all at once: nothing is lost, and nothing gets stuck", async () => {
  const L = "MA-Y8-U9-L12", students = [2, 3, 4, 6];
  await Promise.all([
    ...students.map(async (n) => { for (let i = 1; i <= 6; i++) await save(n, L, { ...work(PARTS, { ...JUST2, donow: i > 5 ? 4 : 1, "activity red": 6, "practice red": 5, "activity yellow": 6, "practice yellow": 5 }), i }); }),
    (async () => { for (const v of [50, 60, 70, 80]) await change(admin, null, { doneGreen: v }); })(),
    (async () => { for (const v of [50, 60, 70, 80]) await change(teacher, c8, { doneYellow: v }); })(),
    ...[1, 2, 3].map(() => ok(leader, "/api/completion/class", { cls: c8, lessons: [L, "MA-Y8-U9-L2", "MA-Y8-U9-L3"] })),
  ]);
  for (const n of students) {
    const r = (await rows("select c.save_no, p.save_no as saved, completed_for(c.student_id, c.lesson_id, null) as completed_at from lesson_completion c join lesson_progress p using (student_id, lesson_id) where c.student_id = $1 and c.lesson_id = $2", [id(n), L]))[0];
    assert.deepEqual([r.save_no, r.saved, !!r.completed_at], [6, 6, true], id(n));
  }
});
