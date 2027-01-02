// When a lesson counts as taught (build step 5, part 2): noticed in a lesson, or a teacher's tap. J's answers of 26 Dec 2026
// (platform/DECISIONS.md, "How part 2 works" under build step 5). Students open lessons through the real requests, say
// they're here to the live database emulator as themselves, and the every-minute job is run by hand on a made-up clock.
// 8X2 has 6 students and 7Y1 has 4.
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { start, liveDb } from "./harness.js";
import { peopleOf, NOW } from "./live_people.js";
import { addLesson } from "./catalogue.js";
import { noticeTaught } from "../src/taught.js";
import { lockTaught } from "../src/due.js";
import { dayOf } from "../src/london.js";

const clock = { now: 0 };
let t, p, c8, c7, n = 0, L;
const pupils = {}; // 1 to 6 in 8X2, 7 to 10 in 7Y1
before(async () => {
  t = await start({ now: () => clock.now });
  const { a, b } = t.data, is = peopleOf(t);
  c8 = a.classes.c8.id; c7 = a.classes.c7.id;
  for (let i = 1; i <= 10; i++) pupils[i] = await is.student(`acode${String(i).padStart(3, "0")}xx`);
  const other = (await t.admin.query("insert into staff (school_id, name, role) values ('testa', 'Test Teacher A2', 'teacher') returning *")).rows[0];
  await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c7, other.id]);
  const head = (await t.admin.query("insert into staff (school_id, name, role) values ('testa', 'Test Admin A2', 'admin') returning *")).rows[0];
  await t.admin.query("insert into settings (school_id, scope, key, value) values ('testa', 'school', 'leaderWalk', 'true')");
  p = { teacher: await is.staff(a.teacher), otherTeacher: await is.staff(other), leader: await is.staff(a.leader), head: await is.staff(head), admin: await is.staff(a.admin), teacherB: await is.staff(b.teacher, "testb"), parent: is.nobody };
});
after(async () => t && t.stop());
beforeEach(async () => { // each test has a lesson of its own
  L = `MA-Y8-U8-L${++n}`;
  await addLesson(t.admin, L);
  await t.admin.query("delete from taught");
  await t.admin.query("delete from lesson_visits");
  at("2027-01-12T10:00:00Z"); // a Tuesday, in school hours
});

const at = (iso) => { clock.now = Date.parse(iso); };
const place = (cls, what = "", school = "testa") => `schools/${school}/${dayOf(clock.now)}/live/${cls}/${L}/${what}`;
const page = (i) => `page-of-pupil-${i}`;
const clsOf = (i) => (i <= 6 ? c8 : c7);
// a student's page opens and connects, and closes
async function opens(...who) {
  await Promise.all(who.map(async (i) => {
    assert.ok((await pupils[i].api("/live/open", { lesson: L, page: page(i) })).json.live, `pupil ${i} is let in`);
    assert.equal(await pupils[i].write(place(clsOf(i), `here/${pupils[i].id}/${page(i)}`), { at: NOW }), true);
  }));
}
const drops = (i) => pupils[i].write(place(clsOf(i), `here/${pupils[i].id}/${page(i)}/gone`), NOW); // the lid shuts: the live database sees it go
const closes = async (i) => { await drops(i); await pupils[i].api("/live/close", { lesson: L, page: page(i) }); };
// a teacher opens a live screen, as public/live.js does
async function screen(who, cls, { shown = false } = {}) {
  const r = await p[who].open({ lesson: L, classes: [cls] });
  assert.ok(r.json.live, JSON.stringify(r.json));
  return p[who].write(place(cls, `${shown ? "viewing" : "screen"}/${p[who].id}/a-live-screen`), { at: NOW });
}
const notice = async () => (await noticeTaught({ db: t.db, live: t.live, now: () => clock.now })).map((x) => [x.school, x.cls, x.lesson]);
const taught = async () => (await t.admin.query("select class_id as cls, lesson_id as lesson, at, how from taught order by at, class_id")).rows;
const yes = (cls = c8) => [["testa", cls, L]];

test("1. More than half the class at once, with no live screen: taught, from that minute, and due the next Monday", async () => {
  await opens(1, 2, 3);
  assert.deepEqual(await notice(), [], "3 of 6 is exactly half, and their teacher has no live screen open");
  at("2027-01-12T10:04:00Z");
  await opens(4);
  assert.deepEqual(await notice(), yes());
  assert.deepEqual(await taught(), [{ cls: c8, lesson: L, at: new Date("2027-01-12T10:04:00Z"), how: "live" }]);
  assert.deepEqual((await p.teacher.api("/due/class", { cls: c8, lessons: [L] })).json.due[L], { at: "2027-01-18T08:00:00.000Z", kind: "automatic" });
  at("2027-01-12T10:05:00Z");
  assert.deepEqual(await notice(), [], "only once");
  at("2027-01-14T10:05:00Z"); // the second half, on Thursday
  await opens(1, 2, 3, 4, 5, 6);
  assert.deepEqual([await notice(), (await taught()).length], [[], 1], "one lesson, taught from its first day");
});

test("1. 3 or more, while their own teacher has a live screen open for it", async () => {
  await opens(1, 2);
  assert.equal(await screen("teacher", c8), true);
  assert.deepEqual(await notice(), [], "two aren't enough");
  await opens(3);
  assert.deepEqual(await notice(), yes());
});

test("4. Only a teacher of that class: not a leader or the school admin looking, and not another class's teacher", async () => {
  await opens(1, 2, 3);
  assert.equal(await screen("leader", c8, { shown: true }), true);
  assert.equal(await screen("head", c8, { shown: true }), true);
  assert.deepEqual(await notice(), []);
  // two classes doing the same lesson, one live screen: today's code counts both
  await opens(7, 8);
  assert.equal(await screen("otherTeacher", c7), true);
  assert.deepEqual(await notice(), [], "2 of 7Y1, and 8X2's teacher has nothing open");
  await opens(9);
  assert.deepEqual(await notice(), yes(c7), "7Y1 only: 3 of 4");
  // the school admin who teaches 8X2 counts as its teacher
  assert.equal(await screen("admin", c8), true);
  assert.deepEqual(await notice(), yes());
  // a live screen for another lesson doesn't count for this one
  const was = L;
  L = `${was}0`;
  assert.equal(await screen("teacher", c8), true);
  L = was;
});

test("2. At once: students who came one after another and closed it don't add up, and a shut lid isn't there", async () => {
  await screen("teacher", c8);
  for (const [i, when] of [[1, "09:00"], [2, "10:00"], [3, "11:00"], [4, "12:00"]]) {
    at(`2027-01-12T${when}:00Z`);
    await opens(i);
    assert.deepEqual(await notice(), []);
    await closes(i);
  }
  at("2027-01-12T13:00:00Z");
  await opens(1, 2);
  await opens(3);
  await drops(3);
  assert.deepEqual(await notice(), [], "a page that has lost its connection isn't open now");
  await opens(3);
  assert.deepEqual(await notice(), yes());
});

test("the teacher's live screen has to be open at that moment", async () => {
  await opens(1, 2, 3);
  await screen("teacher", c8);
  await p.teacher.write(place(c8, `screen/${p.teacher.id}/a-live-screen`), null);
  assert.deepEqual(await notice(), []);
});

test("a live screen left behind by someone who doesn't teach the class counts for nothing, even if it got past the rules", async () => {
  await opens(1, 2, 3);
  for (const who of ["leader", "head", "otherTeacher"]) await liveDb.ref(place(c8, `screen/${p[who].id}/a-live-screen`)).set({ at: clock.now });
  assert.deepEqual(await notice(), []);
});

test("3. In school hours only, for both: not early, late, at the weekend or in a holiday. A school's own hours are used", async () => {
  const setting = (key, value) => t.admin.query("insert into settings (school_id, scope, key, value) values ('testa', 'school', $1, $2) on conflict (school_id, scope, class_id, staff_id, key) do update set value = excluded.value", [key, JSON.stringify(value)]);
  const when = async (iso, expected, why) => {
    at(iso);
    await t.admin.query("delete from taught");
    await opens(1, 2, 3, 4);
    await screen("teacher", c8);
    assert.deepEqual(await notice(), expected ? yes() : [], `${iso} ${why}`);
  };
  await when("2027-01-12T08:29:00Z", false, "before school");
  await when("2027-01-12T08:30:00Z", true, "the start");
  await when("2027-01-12T15:29:00Z", true, "the last minute");
  await when("2027-01-12T15:30:00Z", false, "the end");
  await when("2027-01-12T19:00:00Z", false, "an evening");
  await when("2027-01-16T10:00:00Z", false, "a Saturday");
  await when("2027-06-15T07:45:00Z", true, "8:45 in summer");
  await when("2027-06-15T14:45:00Z", false, "3:45 in summer");
  await setting("holidays", [{ from: "2027-02-15", to: "2027-02-19" }]);
  await when("2027-02-16T10:00:00Z", false, "half term");
  await when("2027-02-22T10:00:00Z", true, "back at school");
  await setting("hours", { 1: ["08:30", "15:30"], 2: ["08:00", "12:00"], 3: [], 4: ["08:30", "15:30"], 5: ["08:30", "15:30"] });
  await when("2027-01-12T08:05:00Z", true, "this school starts at 8 on Tuesdays");
  await when("2027-01-12T12:30:00Z", false, "and finishes at 12");
  await when("2027-01-13T10:00:00Z", false, "closed on Wednesdays");
  await t.admin.query("delete from settings where key in ('hours', 'holidays')");
});

test("opened before school and still open as it starts: counted once it has", async () => {
  at("2027-01-12T08:25:00Z");
  await opens(1, 2, 3, 4);
  assert.deepEqual(await notice(), []);
  at("2027-01-12T08:30:00Z");
  assert.deepEqual(await notice(), yes());
});

test("a student whose page can't reach the live database counts from opening it until they close it", async () => {
  await opens(1, 2, 3);
  await pupils[4].api("/live/open", { lesson: L, page: page(4) });
  assert.deepEqual(await notice(), [], "they've only just opened it");
  assert.equal((await pupils[4].api("/live/cant-connect", { lesson: L })).json.noted, true);
  await pupils[4].api("/live/close", { lesson: L, page: page(4) });
  assert.deepEqual(await notice(), []);
  await pupils[4].api("/live/open", { lesson: L, page: page(4) });
  await pupils[4].api("/live/cant-connect", { lesson: L });
  assert.deepEqual(await notice(), yes());
});

test("only students in the class now: one who has moved away or left counts for neither the total nor the half", async () => {
  await opens(1, 2, 3, 4);
  await t.admin.query("update enrolments set until_at = now() where student_id = 'satest004' and until_at is null");
  try {
    assert.deepEqual(await notice(), yes(), "3 of the 5 left");
    await t.admin.query("delete from taught");
    await t.admin.query("update enrolments set until_at = now() where student_id = 'satest003' and until_at is null");
    assert.deepEqual(await notice(), [], "2 of 4");
  } finally { await t.admin.query("update enrolments set until_at = null where student_id in ('satest003', 'satest004') and class_id = $1", [c8]); }
});

test("a class of 28 opening it in the same moment, and the job running three times at once: recorded once", async () => {
  const cls = (await t.admin.query("insert into classes (school_id, name, subject, academic_year) values ('testa', '9Z1', 'maths', 2026) returning id")).rows[0].id;
  const ids = Array.from({ length: 28 }, (_, i) => `samany${String(i + 1).padStart(3, "0")}`);
  for (const id of ids) {
    await t.admin.query("insert into students (id, school_id, name) values ($1, 'testa', $2)", [id, `Test Pupil ${id.slice(-3)}`]);
    await t.admin.query("insert into enrolments (school_id, student_id, class_id, from_at) values ('testa', $1, $2, '2026-09-01')", [id, cls]);
    await t.admin.query("insert into student_codes (school_id, student_id, sign_in_code, parent_code) values ('testa', $1, $2, $3)", [id, `m${id.slice(-3)}codexxx`, `m${id.slice(-3)}prntxxx`]);
  }
  const is = peopleOf(t), many = [];
  for (const id of ids) many.push(await is.student(`m${id.slice(-3)}codexxx`));
  const come = async (from, to) => Promise.all(many.slice(from, to).map(async (s, i) => {
    assert.equal((await s.api("/live/open", { lesson: L, page: `many-page-${from + i}` })).status, 200);
    assert.equal(await s.write(place(cls, `here/${ids[from + i]}/many-page-${from + i}`), { at: NOW }), true);
  }));
  await come(0, 14);
  assert.deepEqual(await notice(), [], "14 of 28 is half");
  await come(14, 28);
  const runs = await Promise.all([notice(), notice(), notice()]);
  assert.deepEqual(runs.flat(), yes(cls));
  assert.equal((await taught()).length, 1);
});

test("noticed twice at the same moment: the second waits its turn, so it's recorded once", async () => {
  await opens(1, 2, 3, 4);
  let job, waited;
  await t.db.forSchool("testa", async (q) => {
    await lockTaught(q, c8, L);
    await q.query("insert into taught (school_id, class_id, lesson_id, at, how) values ('testa', $1, $2, $3, 'live')", [c8, L, new Date(clock.now)]);
    job = notice();
    waited = await Promise.race([job.then(() => false), new Promise((r) => setTimeout(r, 1000, true))]);
  });
  assert.equal(waited, true);
  assert.deepEqual([await job, (await taught()).map((x) => x.how)], [[], ["live"]]);
});

test("two schools: each by its own students, and one school's problem doesn't stop the other", async () => {
  const b8 = t.data.b.classes.c8.id, is = peopleOf(t);
  await opens(1, 2, 3, 4);
  for (const i of [1, 2, 3, 4]) {
    const s = await is.student(`bcode00${i}xx`);
    await s.api("/live/open", { lesson: L, page: page(i) });
    assert.equal(await s.write(place(b8, `here/sbtest00${i}/${page(i)}`, "testb"), { at: NOW }), true);
  }
  const whosIn = async (x) => { if (x.school === "testa") throw new Error("made-up problem"); return t.live.whosIn(x); };
  await assert.rejects(noticeTaught({ db: t.db, live: { whosIn }, now: () => clock.now }), /weren't looked for in: testa/);
  assert.deepEqual((await t.admin.query("select school_id, class_id from taught")).rows, [{ school_id: "testb", class_id: b8 }]);
  assert.deepEqual(await notice(), yes(), "the next minute puts it right");
});

test("the job has no way into a school with no lessons going on, and no request can use its way in", async () => {
  await assert.rejects(t.db.forSchool("nowhere", async () => assert.fail("let in")), /Not signed in \(no-lessons\)/);
  await opens(1);
  await t.db.forSchool("testa", async (q) => assert.equal((await q.query("select count(*)::int as n from students where school_id <> 'testa'")).rows[0].n, 0));
  const tries = async (q) => { await assert.rejects(q.query("select start_school_job('testb')"), { code: "28000" }); return "refused"; };
  // and nothing else in the same request is saved after it
  await assert.rejects(t.db.forSchool("testa", tries), /Nothing was saved/);
  await assert.rejects(t.db.withAccount({ uid: `stu_${pupils[1].id}`, authTime: new Date() }, (_, q) => tries(q)), /Nothing was saved/);
});

// ---------- the button ----------

const tap = (who, on = true, body = {}) => (p[who] || pupils[who]).api("/taught/button", { cls: c8, lesson: L, taught: on, ...body });

test("the button: a lesson handed in online has its date from the tap, at any time of day, and can be taken back", async () => {
  at("2027-01-12T16:10:00Z"); // after school
  const r = await tap("teacher");
  assert.deepEqual([r.json.taught, r.json.due], [{ at: "2027-01-12T16:10:00.000Z", how: "button" }, { at: "2027-01-18T08:00:00.000Z", kind: "automatic" }]);
  assert.deepEqual(r.json.students.map((x) => x.ask), Array(6).fill(false), "nobody opened it, and the teacher isn't asked about any of them");
  at("2027-01-13T09:00:00Z");
  assert.equal((await tap("admin")).json.taught.at, "2027-01-12T16:10:00.000Z", "a second tap changes nothing");
  assert.deepEqual((await t.admin.query("select how, by_staff_id from taught")).rows, [{ how: "button", by_staff_id: p.teacher.id }]);
  const off = await tap("teacher", false);
  assert.deepEqual([off.json.taught, off.json.due], [null, null]);
});

test("the button: noticed as well, it's one lesson with its first date; taking the tap back never takes back what was noticed or handed in", async () => {
  await tap("teacher");
  at("2027-01-19T10:00:00Z"); // a week later
  await opens(1, 2, 3, 4);
  assert.deepEqual(await notice(), yes(), "noticed even though the teacher had already said");
  assert.deepEqual(await notice(), [], "once");
  assert.deepEqual((await taught()).map((x) => x.how), ["button", "live"]);
  const due = async () => (await p.teacher.api("/due/class", { cls: c8, lessons: [L] })).json.due[L].at;
  assert.equal(await due(), "2027-01-18T08:00:00.000Z", "due from the tap");
  await tap("teacher", false);
  assert.deepEqual((await taught()).map((x) => x.how), ["live"]);
  assert.equal(await due(), "2027-01-25T08:00:00.000Z", "due from when it was noticed");
  await tap("teacher");
  await tap("teacher", false);
  assert.deepEqual((await taught()).map((x) => x.how), ["live"]);
  await t.admin.query("delete from taught");
  await t.admin.query("insert into taught (school_id, class_id, lesson_id, at, how) values ('testa', $1, $2, $3, 'handed')", [c8, L, new Date(clock.now)]);
  await tap("teacher");
  await tap("teacher", false);
  assert.deepEqual((await taught()).map((x) => x.how), ["handed"]);
});

// J, 31 Dec 2026: "Hand in online", as it is unless they say, or "Done on paper"
const dueNow = async (cls = c8) => (await p.teacher.api("/due/class", { cls, lessons: [L] })).json.due[L];
const setDate = (due, who = "teacher") => p[who].api("/due/change", { cls: c8, lesson: L, due });

test("on paper: no deadline. The choice can be changed, which never changes when it was taught, and can be taken back", async () => {
  const r = (await tap("teacher", true, { paper: true })).json;
  assert.deepEqual([r.taught, r.paper, r.undo, r.due], [{ at: "2027-01-12T10:00:00.000Z", how: "button" }, true, true, null]);
  assert.deepEqual([r.students.map((x) => x.ask), (await p.teacher.api("/taught/class", { cls: c8 })).json.asks], [Array(6).fill(false), []]);
  at("2027-01-13T10:00:00Z");
  const online = (await tap("admin")).json;
  assert.deepEqual([online.taught.at, online.paper, online.due], ["2027-01-12T10:00:00.000Z", false, { at: "2027-01-18T08:00:00.000Z", kind: "automatic" }], "its deadline, as if it had never been on paper");
  assert.deepEqual((await t.admin.query("select paper, by_staff_id from taught")).rows, [{ paper: false, by_staff_id: p.admin.id }], "one row, and who last chose");
  const again = (await tap("teacher", true, { paper: true })).json;
  assert.deepEqual([again.taught.at, again.paper, again.due], ["2027-01-12T10:00:00.000Z", true, null]);
  const off = (await tap("teacher", false)).json;
  assert.deepEqual([off.taught, off.paper, off.undo, off.due, await taught()], [null, false, false, null, []]);
});

test("on paper: a date set by hand goes, and comes back with \"Hand in online\". It can't be given a new one until then", async () => {
  await setDate("2027-01-15T08:00:00Z");
  assert.equal((await tap("teacher", true, { paper: true })).json.due, null);
  const no = await setDate("2027-01-22T08:00:00Z");
  assert.deepEqual([no.status, no.json.error], [409, "on-paper"]);
  assert.equal((await setDate(null)).status, 200, "taking one off is fine: there isn't one"); assert.equal(await dueNow(), null);
  await t.admin.query("update set_lessons set due = '2027-01-15T08:00:00Z' where lesson_id = $1", [L]);
  assert.deepEqual((await tap("teacher")).json.due, { at: "2027-01-15T08:00:00.000Z", kind: "set" });
  assert.equal((await setDate("2027-01-22T08:00:00Z")).json.due[L].at, "2027-01-22T08:00:00.000Z");
});

test("changed to \"Hand in online\" after its deadline would have passed: the next Monday, so nobody is suddenly late", async () => {
  for (const set of [false, true]) {
    at("2027-01-12T10:00:00Z");
    if (set) await setDate("2027-01-15T08:00:00Z");
    await tap("teacher", true, { paper: true });
    at("2027-01-20T10:00:00Z"); // the Wednesday after both
    assert.equal((await tap("teacher")).json.due.at, "2027-01-25T08:00:00.000Z", set ? "set by hand" : "automatic");
    await tap("teacher", false);
  }
});

test("that next Monday is worked out as an automatic deadline is: it skips holidays", async () => {
  await t.admin.query("insert into settings (school_id, scope, key, value) values ('testa', 'school', 'holidays', $1)", [JSON.stringify([{ from: "2027-01-25", to: "2027-01-29" }, { from: "2027-02-01", to: "2027-02-01" }])]);
  for (const set of [false, true]) {
    at("2027-01-12T10:00:00Z");
    if (set) await setDate("2027-01-15T08:00:00Z");
    await tap("teacher", true, { paper: true });
    at("2027-01-20T10:00:00Z"); // the next two Mondays are both holidays
    const back = (await tap("teacher")).json.due.at;
    assert.equal(back, "2027-02-08T08:00:00.000Z", set ? "set by hand" : "automatic");
    await tap("teacher", false); await t.admin.query("delete from set_lessons where lesson_id = $1", [L]); await t.admin.query("delete from taught");
    assert.equal((await tap("teacher")).json.due.at, back, "the automatic deadline of a lesson first taught at that moment");
    await tap("teacher", false);
  }
  await t.admin.query("delete from settings where key = 'holidays'");
});

test("on paper: the teacher's word wins over what was noticed or handed in. Taking it back leaves it taught, and handed in online", async () => {
  const deadline = "2027-01-18T08:00:00.000Z", sign = (how) => t.admin.query("insert into taught (school_id, class_id, lesson_id, at, how) values ('testa', $1, $2, $3, $4)", [c8, L, new Date(clock.now), how]);
  for (const how of ["live", "handed"]) for (const first of ["sign", "tap"]) {
    await t.admin.query("delete from taught"); at("2027-01-12T10:00:00Z");
    if (first === "sign") { await sign(how); assert.equal((await dueNow()).at, deadline); }
    const r = (await tap("teacher", true, { paper: true })).json;
    if (first === "tap") await sign(how);
    const now = (await p.teacher.api("/taught/lesson", { cls: c8, lesson: L })).json;
    assert.deepEqual([r.paper, now.paper, now.undo, now.due], [true, true, false, null], `${how}, ${first} first`);
    assert.deepEqual((await p.teacher.api("/taught/class", { cls: c8 })).json.asks, [], "nobody is asked who was absent");
    const back = (await tap("teacher", false)).json;
    assert.deepEqual([back.taught.at, back.paper, back.due.at], ["2027-01-12T10:00:00.000Z", false, deadline]);
    // and much later, it isn't suddenly overdue
    await tap("teacher", true, { paper: true }); at("2027-02-03T10:00:00Z");
    for (let twice = 0; twice < 2; twice++) assert.equal((await tap("teacher", false)).json.due.at, "2027-02-08T08:00:00.000Z");
  }
});

test("on paper for one class says nothing about another", async () => {
  await tap("teacher", true, { paper: true });
  await p.otherTeacher.api("/taught/button", { cls: c7, lesson: L, taught: true });
  assert.deepEqual([await dueNow(), (await p.otherTeacher.api("/due/class", { cls: c7, lessons: [L] })).json.due[L].at], [null, "2027-01-18T08:00:00.000Z"]);
});

// J, 1 Jan 2027: the teacher saying it was taught overrides an earlier "Don't count it". The whole class opened the lesson by
// mistake on Tuesday 12 January, it was dismissed that afternoon, and it's really taught on Wednesday 3 February
const sign = (how, when, paper = false) => t.admin.query("insert into taught (school_id, class_id, lesson_id, at, how, paper) values ('testa', $1, $2, $3, $4, $5)", [c8, L, when, how, paper]);
const dontCount = (when) => t.admin.query("insert into not_counted (school_id, class_id, lesson_id, at) values ('testa', $1, $2, $3)", [c8, L, when]);
const MISTAKE = "2027-01-12T10:00:00.000Z", DISMISSED = "2027-01-12T15:00:00.000Z", REALLY = "2027-02-03T10:00:00.000Z", MONDAY_AFTER = "2027-02-08T08:00:00.000Z";
const view = async () => { const { taught: said, paper, undo, due } = (await p.teacher.api("/taught/lesson", { cls: c8, lesson: L })).json; return { at: said?.at ?? null, paper, undo, due: due?.at ?? null }; };
const NOT = { at: null, paper: false, undo: false, due: null };

test("after \"Don't count it\", the button makes the lesson count again, from the tap. Undo puts it back as it was: dismissed", async () => {
  for (const [how, paper] of [["live"], ["handed"], ["button"], ["button", true]]) {
    await t.admin.query("delete from taught"); await t.admin.query("delete from not_counted");
    await sign(how, MISTAKE, paper); await dontCount(DISMISSED); at(REALLY);
    const before = await taught(), says = `${how}${paper ? ", on paper" : ""}`;
    assert.deepEqual(await view(), NOT, `${says}: dismissed, so the teacher can still say it was taught`);
    const r = (await tap("teacher")).json;
    assert.deepEqual([r.taught, r.paper, r.undo, r.due], [{ at: REALLY, how: "button" }, false, true, { at: MONDAY_AFTER, kind: "automatic" }], `${says}: the next Monday from the tap, not from the mistake`);
    assert.deepEqual((await p.teacher.api("/taught/class", { cls: c8 })).json.asks, [], "the tap is all that says so, and nobody is asked about then");
    at("2027-02-04T10:00:00Z"); await tap("admin");
    assert.deepEqual([(await view()).at, (await taught()).length], [REALLY, 2], `${says}: a second tap changes nothing`);
    // the choice can be changed, and is undone with the rest
    assert.deepEqual([(await tap("teacher", true, { paper: true })).json.due, await view()], [null, { at: REALLY, paper: true, undo: true, due: null }]);
    assert.equal((await tap("teacher")).json.due.at, MONDAY_AFTER);
    const back = (await tap("teacher", false)).json;
    assert.deepEqual([back.taught, back.undo, back.due, await view(), await taught()], [null, false, null, NOT, before], says);
    // dismissed again after a tap, it's dismissed, until the next one
    await tap("teacher"); await dontCount("2027-02-04T12:00:00Z"); assert.deepEqual(await view(), NOT, `${says}: dismissed again`);
    at("2027-02-09T10:00:00Z"); await tap("teacher"); assert.equal((await view()).due, "2027-02-15T08:00:00.000Z");
    await tap("teacher", false); assert.deepEqual(await view(), NOT);
  }
  await t.admin.query("delete from not_counted");
});

test("a dismissed lesson that a teacher has set: the button still says when it was taught, and its date stays the one they set", async () => {
  await sign("live", MISTAKE); await dontCount(DISMISSED); at("2027-02-01T10:00:00Z");
  await setDate("2027-02-10T08:00:00Z");
  assert.deepEqual(await view(), { ...NOT, due: "2027-02-10T08:00:00.000Z" });
  at(REALLY); await tap("teacher"); assert.deepEqual(await view(), { at: REALLY, paper: false, undo: true, due: "2027-02-10T08:00:00.000Z" });
  await tap("teacher", false); assert.deepEqual(await view(), { ...NOT, due: "2027-02-10T08:00:00.000Z" });
  await t.admin.query("delete from not_counted");
});

test("a status is \"on paper\" only if the tap that counts says so, not one before it was dismissed", async () => {
  const onPaper = async () => (await p.teacher.api("/completion/class", { cls: c8, lessons: [L] })).json.counts[L]["on-paper"] > 0;
  await sign("button", MISTAKE, true); assert.equal(await onPaper(), true);
  await dontCount(DISMISSED); at(REALLY); await tap("teacher"); assert.equal(await onPaper(), false);
  await tap("teacher", true, { paper: true }); assert.equal(await onPaper(), true);
  await t.admin.query("delete from not_counted");
});

// J, 1 Jan 2027, fifth round: it can be noticed live again once a teacher has set it, and only opening it since the dismissal counts
test("a dismissed lesson that a teacher has set is noticed again, but not from pages that were open before it was dismissed", async () => {
  await t.admin.query("delete from lesson_checks");
  const loads = (...who) => Promise.all(who.map((i) => pupils[i].api("/lesson/load", { lesson: L })));
  await loads(1, 2, 3, 4); await opens(1, 2, 3, 4); assert.deepEqual(await notice(), yes());
  at("2027-01-12T10:10:00Z"); assert.equal((await p.teacher.api("/taught/dont-count", { cls: c8, lesson: L, dismissed: true })).status, 200);
  assert.deepEqual(await notice(), [], "dismissed");
  at("2027-01-12T10:12:00Z"); await setDate("2027-01-20T08:00:00Z");
  assert.deepEqual(await notice(), [], "the same four pages are still open");
  assert.deepEqual((await p.teacher.api("/taught/lesson", { cls: c8, lesson: L })).json.taught, null);
  await loads(1, 2, 3); await opens(1, 2, 3); assert.deepEqual(await notice(), [], "three of the six have opened it again");
  at("2027-01-12T10:15:00Z"); await loads(4); await opens(4); assert.deepEqual(await notice(), yes());
  assert.deepEqual((await p.teacher.api("/taught/lesson", { cls: c8, lesson: L })).json.taught, { at: "2027-01-12T10:15:00.000Z", how: "live" });
  assert.deepEqual(await notice(), [], "only once");
  await t.admin.query("delete from not_counted"); await t.admin.query("delete from lesson_checks");
});

// and once the day it was dismissed is over, with nothing set (sixth round)
test("a dismissed lesson that nobody has set is noticed again the next day, not the same day", async () => {
  await t.admin.query("delete from lesson_checks");
  const loads = (...who) => Promise.all(who.map((i) => pupils[i].api("/lesson/load", { lesson: L })));
  const view = async () => (await p.teacher.api("/taught/lesson", { cls: c8, lesson: L })).json;
  await loads(1, 2, 3, 4); await opens(1, 2, 3, 4); assert.deepEqual(await notice(), yes());
  at("2027-01-12T10:10:00Z"); assert.equal((await p.teacher.api("/taught/dont-count", { cls: c8, lesson: L, dismissed: true })).status, 200);
  await loads(1, 2, 3, 4, 5, 6); await opens(1, 2, 3, 4, 5, 6); await screen("teacher", c8); assert.deepEqual(await notice(), [], "all six have opened it again, and their teacher is showing it");
  at("2027-01-13T10:00:00Z"); await loads(1, 2); await opens(1, 2); assert.deepEqual(await notice(), [], "two of the six");
  await loads(3); await opens(3); await screen("teacher", c8); assert.deepEqual(await notice(), yes(), "three, with their teacher's live screen open");
  const r = await view(); assert.deepEqual([r.taught, r.due], [{ at: "2027-01-13T10:00:00.000Z", how: "live" }, { at: "2027-01-18T08:00:00.000Z", kind: "automatic" }]);
  assert.deepEqual([await notice(), (await taught()).length], [[], 2], "only once");
  await t.admin.query("delete from not_counted"); await t.admin.query("delete from lesson_checks");
});

test("the button: the class's teachers and the school admin only, for a real lesson", async () => {
  const no = async (who, body, status, error) => { const r = await tap(who, true, body); assert.deepEqual([r.status, r.json.error], [status, error], `${who} ${JSON.stringify(body)}`); };
  await no("leader", {}, 403, "not-your-class");
  await no("otherTeacher", {}, 403, "not-your-class");
  await no("teacherB", {}, 403, "not-your-class");
  await no(1, {}, 403, "staff-only");
  await no("parent", {}, 401, "not-signed-in");
  await no("teacher", { lesson: "MA-Y8-U88-L1" }, 404, "no-lesson");
  await no("teacher", { lesson: "../x" }, 400, "lesson");
  await no("teacher", { taught: "yes" }, 400, "taught");
  await no("teacher", { paper: "yes" }, 400, "paper");
  await no("leader", { paper: true }, 403, "not-your-class");
  assert.deepEqual(await taught(), []);
  assert.equal((await tap("head")).json.ok, true, "a school admin who doesn't teach it can");
});
