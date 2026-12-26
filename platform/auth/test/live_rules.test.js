// The live database's rules: who can read and write each place in a class's live lesson, tried by every kind of person
// against every place, straight at the database (a changed page can't get round them). Everyone signs in as the real
// pages do, and gets in through /live/open.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { start, liveDb, auth, signInWithProvider, signInWithCustomToken, googleClaims, forgedIdToken } from "./harness.js";
import { peopleOf, NOW } from "./live_people.js";
import { rules } from "../src/liveRules.js";
import { dayOf } from "../src/london.js";

let t, p, c8, c7, today, school;
const opened = {};
before(async () => {
  t = await start();
  const { a, b } = t.data, is = peopleOf(t);
  c8 = a.classes.c8.id; c7 = a.classes.c7.id;
  today = dayOf(Date.now()); school = `schools/testa/${today}`;
  const second = (await t.admin.query("insert into staff (school_id, name, role) values ('testa', 'Test Teacher A2', 'teacher') returning *")).rows[0];
  await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c7, second.id]);
  const head = (await t.admin.query("insert into staff (school_id, name, role) values ('testa', 'Test Admin A2', 'admin') returning *")).rows[0];
  await t.admin.query("insert into settings (school_id, scope, key, value) values ('testa', 'school', 'parentOn', 'true')");
  p = {
    ada: await is.student("acode001xx"), bram: await is.student("acode002xx"), // 8X2, school A
    gia: await is.student("acode007xx"), // 7Y1, school A
    kai: await is.student("bcode001xx"), // 8X2, school B
    parent: is.as((await t.codeSignIn("aprnt001xx")).idToken), // Ada's parent
    teacher: await is.staff(a.teacher), // 8X2
    otherTeacher: await is.staff(second), // 7Y1
    leader: await is.staff(a.leader), // no class of their own
    admin: await is.staff(a.admin), // a school admin who teaches 8X2 and 7Y1
    head: await is.staff(head), // a school admin with no class of their own. Not shown as viewing, except in their own test
    teacherB: await is.staff(b.teacher, "testb"), // school B's 8X2
    nobody: is.nobody,
  };
  p.company = is.as((await signInWithProvider("google", googleClaims("company-1", "company@example.invalid", undefined))).idToken);
  p.stranger = is.as(await signInWithCustomToken(await auth.createCustomToken("stranger"))); // a real sign-in, but nobody in the database
  p.outOfDate = is.as(forgedIdToken({ uid: "stu_satest001", expired: true }));
  await t.admin.query("insert into settings (school_id, scope, key, value) values ('testa', 'school', 'leaderWalk', 'true')");
  for (const [who, body] of [["ada"], ["bram"], ["gia"], ["kai"], ["teacher"], ["otherTeacher"], ["teacherB"], ["admin", { classes: [c8] }], ["head", { classes: [c8] }], ["leader", { classes: [c8] }]]) {
    opened[who] = (await p[who].open(body)).json;
    assert.ok(opened[who].live, `${who}: ${JSON.stringify(opened[who])}`);
  }
});
after(async () => t && t.stop());

const at = (path = "") => `${school}/live/${c8}/U1-L1${path ? `/${path}` : ""}`;
// everything a class's live lesson can hold, for Ada (satest001)
const full = () => ({
  here: { satest001: { "test-page-0001": { at: Date.now() } }, satest002: { "test-page-0001": { at: Date.now() } } },
  blocked: { satest001: Date.now(), satest002: Date.now() },
  students: { satest001: { answers: "[1]", notepad: { q1: "ink" } }, satest002: { answers: "[2]", notepad: { q1: "ink" } } },
  class: { lock: true, bring: "s3", shown: { q1: true } },
  to: { satest001: { mark: "tick" }, satest002: { mark: "tick" } },
});
const fill = async (more = {}) => { await liveDb.ref(at()).update({ ...full(), viewing: null, ...more }); };
// (the emulator checks no signature or expiry on a sign-in token, so a bad token is only tried on the server here)
const everyone = () => Object.keys(p).filter((who) => who !== "outOfDate");
async function only(allowed, what, tryIt) {
  for (const who of everyone()) assert.equal(await tryIt(p[who]), allowed.includes(who), `${who} ${allowed.includes(who) ? "should" : "must not"} ${what}`);
}

test("the rules file is the one written from src/liveRules.js", () => {
  assert.deepEqual(JSON.parse(readFileSync(new URL("../database.rules.json", import.meta.url), "utf8")), { rules });
});

test("each student and teacher is let into their own class's lesson, at its own school's path", () => {
  assert.equal(opened.ada.live.path, at());
  assert.equal(opened.kai.live.path, `schools/testb/${today}/live/${t.data.b.classes.c8.id}/U1-L1`);
  assert.deepEqual(opened.teacher.classes.map((c) => [c.name, c.may, c.shown, c.path]), [["8X2", "run", false, at()]]);
  assert.deepEqual(opened.leader.classes.map((c) => [c.name, c.may, c.shown]), [["8X2", "view", true]]);
  assert.deepEqual(opened.admin.classes.map((c) => [c.name, c.may, c.shown]), [["8X2", "run", false]]);
  assert.deepEqual(opened.head.classes.map((c) => [c.name, c.may, c.shown]), [["8X2", "run", true]]);
});

test("reading: a class's live lesson is for its teachers, and the admin and leader who picked it; each student gets only what's theirs", async () => {
  await fill();
  await only(["teacher", "admin"], "read the whole lesson", (x) => x.read(at()));
  for (const what of ["here", "blocked", "students", "to"]) await only(["teacher", "admin"], `read ${what} for the class`, (x) => x.read(at(what)));
  await only(["ada", "teacher", "admin"], "read Ada's answers", (x) => x.read(at("students/satest001/answers")));
  await only(["ada", "teacher", "admin"], "read Ada's notepad", (x) => x.read(at("students/satest001/notepad")));
  await only(["ada", "teacher", "admin"], "read one of Ada's notepad pages", (x) => x.read(at("students/satest001/notepad/q1")));
  await only(["bram", "teacher", "admin"], "read Bram's answers and notepad", (x) => x.read(at("students/satest002")));
  await only(["ada", "teacher", "admin"], "read Ada's marking", (x) => x.read(at("to/satest001")));
  await only(["ada", "bram", "teacher", "admin"], "read what's for the whole class", (x) => x.read(at("class")));
  await only(["teacher", "admin"], "read who is here", (x) => x.read(at("here/satest001")));
});

test("writing: a student changes only their own work; only those who run the class can lock, bring, show or mark", async () => {
  await fill();
  const allowed = {
    [`${at("students/satest001/answers")}`]: [["ada"], "[1,2]"],
    [`${at("students/satest001/notepad/q1")}`]: [["ada"], "more ink"],
    [`${at("students/satest002/answers")}`]: [["bram"], "[1,2]"],
    [`${at("students/satest002/notepad/q1")}`]: [["bram"], "more ink"],
    [`${at("here/satest001/test-page-0001")}`]: [["ada"], { at: NOW }],
    [`${at("class/lock")}`]: [["teacher", "admin"], false],
    [`${at("class/bring")}`]: [["teacher", "admin"], "s4"],
    [`${at("class/shown/q1")}`]: [["teacher", "admin"], true],
    [`${at("to/satest001/mark")}`]: [["teacher", "admin"], "cross"],
    [`${at("blocked/satest001")}`]: [["ada"], null], // clearing it only
    [`${at("blocked/satest002")}`]: [["bram"], null],
  };
  for (const [path, [who, value]] of Object.entries(allowed)) {
    await only(who, `write ${path.slice(at().length + 1)}`, async (x) => { await fill(); return x.write(path, value); });
  }
  // and nobody at all: other places, or a whole level at once
  for (const [path, value] of [[at(), { class: null }], [at("students"), {}], [at("students/satest001"), { answers: "[]" }], [at("here/satest001"), {}], [at("blocked/satest001"), 1],
    [at("something-new"), 1], [at("students/satest001/something-new"), 1], [`${school}/live/${c8}`, {}]]) {
    await only([], `write ${path.slice(school.length + 1)}`, (x) => x.write(path, value));
  }
});

test("what a student sends has limits: text only, up to today's 95,000 characters, and the time is the database's own", async () => {
  await fill();
  assert.equal(await p.ada.write(at("students/satest001/answers"), "x".repeat(95000)), true);
  for (const bad of ["x".repeat(95001), 5, { a: 1 }]) assert.equal(await p.ada.write(at("students/satest001/answers"), bad), false);
  for (const bad of [{ at: 1 }, { at: Date.now() + 1e9 }, { at: NOW, name: "Ada" }, { gone: NOW }, true]) assert.equal(await p.ada.write(at("here/satest001/test-page-0001"), bad), false, JSON.stringify(bad));
  assert.equal(await p.ada.write(at("here/satest001/short"), { at: NOW }), false, "not a page id");
});

test("nobody reads or writes a pass, their own included, or any level above a lesson", async () => {
  for (const path of ["", "days", "schools", "schools/testa", school, `${school}/pass`, `${school}/pass/stu_satest001`, `${school}/places`, `${school}/live`, `${school}/live/${c8}`]) {
    await only([], `read /${path}`, (x) => x.read(path));
  }
  const pass = { until: Date.now() + 36e5, in: c8 }, run = { until: Date.now() + 36e5, staff: "x", run: { [c8]: true } };
  const uid = { gia: "stu_satest007", kai: "stu_sbtest001", leader: p.leader.uid, otherTeacher: p.otherTeacher.uid, teacherB: p.teacherB.uid };
  for (const [who, id] of Object.entries(uid)) for (const value of [pass, run]) assert.equal(await p[who].write(`${school}/pass/${id}`, value), false, `${who} gave themself a pass`);
  await only([], "write a pass", (x) => x.write(`${school}/pass/stu_satest001/until`, Date.now() + 9e9));
});

test("another school with the same class name and lesson: closed both ways, even to a pass that names the other school's class", async () => {
  const bAt = `schools/testb/${today}/live/${t.data.b.classes.c8.id}/U1-L1`;
  await liveDb.ref(bAt).update({ students: { sbtest001: { answers: "[1]" } }, class: { lock: true } });
  for (const who of ["ada", "teacher", "leader", "admin"]) {
    for (const place of ["", "/class", "/students/sbtest001", "/students/satest001"]) assert.equal(await p[who].read(bAt + place), false, `${who} read school B's ${place}`);
    for (const place of ["/class/lock", "/students/sbtest001/answers", "/students/satest001/answers"]) assert.equal(await p[who].write(bAt + place, "x"), false, `${who} wrote school B's ${place}`);
  }
  // even if school B's own passes were wrong, they only count inside school B
  await liveDb.ref(`schools/testb/${today}/pass`).update({ [`stu_sbtest001/in`]: c8, [`${p.teacherB.uid}/run/${c8}`]: true });
  assert.equal(await p.kai.read(at("class")), false);
  assert.equal(await p.teacherB.read(at()), false);
  assert.equal(await p.teacherB.write(at("class/lock"), true), false);
  const r = await p.teacherB.open({ classes: [c8] });
  assert.deepEqual([r.status, r.json.error], [403, "not-your-class"], "and the server won't make one");
});

test("Leader learning walk: a leader sees the class only while the teacher can see them there, and can't do anything", async () => {
  await fill();
  assert.equal(await p.leader.read(at()), false, "not before their name is up");
  assert.equal(await p.leader.write(at(`viewing/${t.data.a.admin.id}/leader-page-1`), { at: NOW }), false, "nor under someone else's name");
  assert.equal(await p.leader.write(at(`viewing/${p.leader.id}/leader-page-1`), { at: NOW }), true);
  assert.equal(await p.teacher.read(at("viewing")), true, "the teacher sees who's viewing");
  assert.deepEqual(opened.teacher.viewers, [{ id: p.admin.id, name: "Test Admin A" }, { id: p.head.id, name: "Test Admin A2" }, { id: p.leader.id, name: "Test Leader A" }], "and the server gives the names");
  for (const what of ["", "here", "students/satest001/answers", "students/satest001/notepad", "to/satest001", "class"]) assert.equal(await p.leader.read(at(what)), true, `the leader sees ${what || "the lesson"}`);
  for (const [what, value] of [["class/lock", true], ["class/bring", "s1"], ["class/shown/q1", true], ["to/satest001/mark", "tick"], ["students/satest001/answers", "[]"], ["students/satest001/notepad/q1", ""], ["here/satest001/test-page-0001", { at: NOW }], ["blocked/satest001", null]]) {
    assert.equal(await p.leader.write(at(what), value), false, `a leader must not write ${what}`);
  }
  assert.equal(await p.leader.read(`${school}/live/${c7}/U1-L1`), false, "only the class they picked");
  assert.equal(await p.leader.write(at(`viewing/${p.leader.id}/leader-page-1`), null), true);
  assert.equal(await p.leader.read(at()), false, "and nothing once their name is gone");
  for (const who of ["teacher", "admin", "ada", "otherTeacher"]) assert.equal(await p[who].write(at(`viewing/${p.leader.id}/leader-page-1`), { at: NOW }), false, `${who} can't put a leader's name up`);
});

test("the school admin in a class they don't teach: shown as viewing too. Until then they see nothing and change nothing", async () => {
  await fill();
  const up = at(`viewing/${p.head.id}/admin-page-01`), controls = [["class/lock", false], ["class/bring", "s1"], ["class/shown/q1", true], ["to/satest001/mark", "cross"]];
  const seen = ["", "here", "students/satest001/answers", "students/satest001/notepad", "to/satest001", "class"];
  const all = async (yes, when) => {
    for (const what of seen) assert.equal(await p.head.read(at(what)), yes, `read ${what || "the lesson"} ${when}`);
    for (const [what, value] of controls) assert.equal(await p.head.write(at(what), value), yes, `write ${what} ${when}`);
  };
  await all(false, "before their name is up");
  assert.equal(await p.head.write(at(`viewing/${p.leader.id}/admin-page-01`), { at: NOW }), false, "not under someone else's name");
  assert.equal(await p.head.write(up, { at: NOW }), true);
  assert.equal(await p.teacher.read(at("viewing")), true, "the teacher sees who's viewing");
  await all(true, "while the teacher can see they're there");
  for (const [what, value] of [["students/satest001/answers", "[]"], ["students/satest001/notepad/q1", ""], ["here/satest001/test-page-0001", { at: NOW }]]) assert.equal(await p.head.write(at(what), value), false, `never a student's own ${what}`);
  assert.equal(await p.head.write(up, null), true);
  await all(false, "once their name is gone");
  // an admin who teaches the class isn't "viewing" it, and has the controls straight away
  assert.equal(await p.admin.write(at(`viewing/${p.admin.id}/admin-page-02`), { at: NOW }), false);
  assert.equal(await p.admin.write(at("class/lock"), true), true);
});

test("a live screen: only a teacher of the class can say they have one open, and only as themself", async () => {
  await fill();
  const mine = (who, page = "live-screen-1") => at(`screen/${who.id}/${page}`), run = ["teacher", "admin"];
  for (const who of everyone()) assert.equal(await p[who].write(mine(p[who]), { at: NOW }), run.includes(who), `${who} ${run.includes(who) ? "teaches 8X2" : "doesn't teach 8X2"}`);
  // the school admin in a class they don't teach, and a leader, even while they're shown as viewing
  for (const who of ["head", "leader"]) {
    const up = at(`viewing/${p[who].id}/live-screen-1`);
    assert.equal(await p[who].write(up, { at: NOW }), true);
    assert.equal(await p[who].write(mine(p[who]), { at: NOW }), false, who);
    await p[who].write(up, null);
  }
  for (const who of everyone().filter((x) => x !== "teacher")) assert.equal(await p[who].write(mine(p.teacher), { at: NOW }), false, `${who} said it for the teacher`);
  for (const bad of [{ at: 1 }, { at: NOW, name: "x" }, {}, true]) assert.equal(await p.teacher.write(mine(p.teacher), bad), Object.keys(bad).length === 0 && bad !== true, JSON.stringify(bad));
  assert.equal(await p.teacher.write(mine(p.teacher, "short"), { at: NOW }), false, "not a page id");
  await only(["teacher", "admin"], "read who has a live screen open", (x) => x.read(at("screen")));
  assert.equal(await p.teacher.write(mine(p.teacher), null), true, "and take it down");
});

test("a pass past its time: the rules refuse every new read and write, even if nothing has removed it", async () => {
  await fill({ viewing: { [p.leader.id]: { "leader-page-1": { at: Date.now() } } } });
  const uid = { ada: "stu_satest001", teacher: p.teacher.uid, admin: p.admin.uid, leader: p.leader.uid };
  const tries = { ada: ["students/satest001", "students/satest001/answers"], teacher: ["", "class/lock"], admin: ["", "class/lock"], leader: ["", `viewing/${p.leader.id}/leader-page-1`] };
  for (const [who, [seen, sent]] of Object.entries(tries)) {
    const until = liveDb.ref(`${school}/pass/${uid[who]}/until`), was = (await until.get()).val();
    const both = async () => [await p[who].read(at(seen)), await p[who].write(at(sent), sent.startsWith("viewing") ? { at: NOW } : "x")];
    assert.deepEqual(await both(), [true, true], `${who}, with their pass in time`);
    await until.set(Date.now() - 1);
    assert.deepEqual(await both(), [false, false], `${who}, a moment after it ran out`);
    await until.remove();
    assert.deepEqual(await both(), [false, false], `${who}, with no time on it`);
    await until.set(was);
  }
});

test("who /live/open lets in, and to which classes", async () => {
  const no = async (who, body, status, error) => { const r = await p[who].open(body); assert.deepEqual([r.status, r.json.error], [status, error], `${who} ${JSON.stringify(body)}`); };
  await no("parent", {}, 403, "students-only");
  await no("company", {}, 403, "company-account");
  await no("nobody", {}, 401, "not-signed-in");
  await no("stranger", {}, 401, "no-account");
  await no("outOfDate", {}, 401, "bad-token");
  await no("teacher", { classes: [c7] }, 403, "not-your-class");
  await no("teacher", { classes: [c8, c7] }, 403, "not-your-class");
  await no("teacher", { classes: [] }, 400, "classes");
  await no("teacher", { classes: ["8X2"] }, 400, "classes");
  await no("teacher", { lesson: "../x" }, 400, "lesson");
  await no("ada", { page: "x" }, 400, "page");
  // a student naming another class, school or student still gets their own
  const r = await p.gia.open({ classes: [c8], cls: c8, student: "satest001", school: "testb" });
  assert.equal(r.json.live.path, `${school}/live/${c7}/U1-L1`);
  assert.equal(r.json.classes, undefined, "and no names");
  assert.doesNotMatch(JSON.stringify(opened.ada), /Quillby|Fernhart|8X2/, "a student's page isn't sent anyone's name");
});

test("no names in the live database: passes, places and the server's records hold ids only", async () => {
  await p.ada.api("/live/cant-connect", { lesson: "U1-L1" });
  const all = JSON.stringify((await liveDb.ref().get()).val());
  for (const s of [...t.data.a.students, ...t.data.b.students, t.data.a.teacher, t.data.a.leader, t.data.a.admin, { name: "Test Admin A2" }]) for (const part of s.name.split(", ")) assert.ok(!all.includes(part), `${part} is in the live database`);
});

test("more than one class: the school admin starts on their own and can pick any; controls reach those picked and no others", async () => {
  await liveDb.ref(`${school}/pass/${p.admin.uid}`).remove();
  await t.admin.query("delete from live_passes where person = $1", [p.admin.id]);
  const c9 = (await t.admin.query("insert into classes (school_id, name, academic_year) values ('testa', '9Z1', 2026) returning id")).rows[0].id;
  const lock = (cls) => p.admin.write(`${school}/live/${cls}/U1-L1/class/lock`, true);
  const own = await p.admin.open();
  assert.deepEqual(own.json.classes.map((c) => [c.name, c.may, c.students.length]), [["7Y1", "run", 4], ["8X2", "run", 6]]);
  assert.deepEqual([await lock(c8), await lock(c7), await lock(c9)], [true, true, false]);
  await p.admin.open({ classes: [c9] });
  const up = `${school}/live/${c9}/U1-L1/viewing/${p.admin.id}/admin-page-03`;
  assert.equal(await lock(c9), false, "a class they don't teach: not until they're shown as viewing");
  assert.equal(await p.admin.write(up, { at: NOW }), true);
  assert.equal(await lock(c9), true, "a class they don't teach, once picked and shown");
  assert.equal(await lock(c8), true, "and another tab's classes still work");
  await p.admin.write(up, null);
  await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c9, p.admin.id]);
  assert.deepEqual((await p.admin.open({ classes: [c9] })).json.classes.map((c) => c.shown), [false]);
  assert.equal(await lock(c9), true, "once it's their own class, they aren't viewing it");
  // a teacher with two classes, taught together
  await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c7, t.data.a.teacher.id]);
  const both = await p.teacher.open({ classes: [c8, c7] });
  assert.deepEqual(both.json.classes.map((c) => c.name), ["7Y1", "8X2"]);
  for (const cls of [c8, c7]) assert.equal(await p.teacher.write(`${school}/live/${cls}/U1-L1/class/lock`, true), true);
  assert.deepEqual((await p.teacher.api("/live/classes")).json.classes.map((c) => [c.name, c.own]), [["7Y1", true], ["8X2", true]]);
});
