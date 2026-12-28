// The live database's rules: who can read and write each place in a class's live lesson, tried by every kind of person
// against every place, straight at the database (a changed page can't get round them). Everyone signs in as the real
// pages do, and gets in through /live/open.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { start, liveDb, auth, signInWithProvider, signInWithCustomToken, googleClaims, forgedIdToken } from "./harness.js";
import { peopleOf, may, NOW } from "./live_people.js";
import { rules } from "../src/liveRules.js";
import { dayOf } from "../src/london.js";
import { LOCK } from "../public/liveClass.js";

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

const at = (path = "", cls = c8) => `${school}/live/${cls}/MA-Y8-U1-L1${path ? `/${path}` : ""}`;
// everything a class's live lesson can hold, for Ada (satest001)
const full = () => ({
  here: { satest001: { "test-page-0001": { at: Date.now() } }, satest002: { "test-page-0001": { at: Date.now() } } },
  doing: { satest001: { "test-page-0001": { at: Date.now(), r: "1" } }, satest002: { "test-page-0001": { at: Date.now(), r: "2" } } },
  blocked: { satest001: { at: Date.now() }, satest002: { at: Date.now() } },
  students: Object.fromEntries(["satest001", "satest002"].map((id) => [id, { answers: { at: Date.now(), data: "{}" }, notepad: { q1: { id: "aaaa11", at: Date.now(), data: "A", more: { aaaa11: { 0: { at: Date.now(), d: "A" } } } } }, screen: { "test-page-0001": { id: "aaaa11", at: Date.now(), on: Date.now(), data: "A", more: { aaaa11: { 0: { at: Date.now(), d: "A" } } } } } }])),
  wall: { [p.teacher.id]: { "test-look-0001": { what: "screens", at: Date.now() } } },
  open: Object.fromEntries(["satest001", "satest002"].map((id) => [id, { [p.teacher.id]: { "test-look-0001": { k: "q1", at: Date.now() } } }])),
  class: { lock: { since: 1, at: Date.now() }, go: { sec: "s", q: "", lab: "Practice", at: 1 }, shown: { q1: { at: 1, until: 2 } }, doNow: 1, board: { id: "board001", at: 1 } },
  boards: { board001: { by: p.teacher.id, at: 1 } },
  to: Object.fromEntries(["satest001", "satest002"].map((id) => [id, { lock: { on: true, at: 1 }, seen: 1, pad: { k: "q1", at: 1 }, board: { id: "board001", at: 1 } }])),
  marking: Object.fromEntries(["satest001", "satest002"].map((id) => [id, { exA0: { [p.teacher.id]: { ink: { id: "aaaa11", at: 1, data: "A", final: true, more: { aaaa11: { 0: { at: 1, d: "A" } } } }, label: "Exit ticket A1", mark: { v: "right", at: 1 } } } }])),
});
const work = (data = "{}") => ({ at: NOW, data }); // answers, as a page sends them
const sheet = (data = "A", id = "aaaa11") => ({ id, at: NOW, data }), piece = (d = "A") => ({ at: NOW, d }); // a notepad: the whole of it, and what's been written since
// Everyone has pressed a control just now, so that only who they are, and what they send, decides each try below. Without it,
// everything would be refused as late, and the tests would prove nothing. base: which class's lesson
const justPressed = () => Object.fromEntries(Object.values(p).filter((x) => x.id).map((x) => [x.id, Date.now()]));
const press = (base = at()) => liveDb.ref(`${base}/pressed`).set(justPressed());
const fill = async (more = {}) => { await liveDb.ref(at()).update({ ...full(), viewing: null, pressed: justPressed(), ...more }); };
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
  assert.equal(opened.kai.live.path, `schools/testb/${today}/live/${t.data.b.classes.c8.id}/MA-Y8-U1-L1`);
  assert.deepEqual(opened.teacher.classes.map((c) => [c.name, c.may, c.shown, c.path]), [["8X2", "run", false, at()]]);
  assert.deepEqual(opened.leader.classes.map((c) => [c.name, c.may, c.shown]), [["8X2", "view", true]]);
  assert.deepEqual(opened.admin.classes.map((c) => [c.name, c.may, c.shown]), [["8X2", "run", false]]);
  assert.deepEqual(opened.head.classes.map((c) => [c.name, c.may, c.shown]), [["8X2", "run", true]]);
});

// each place in the lesson, and who may read it. Staff here: those who teach 8X2 (the admin does too)
const STAFF = ["teacher", "admin"];
const READERS = {
  here: STAFF, doing: STAFF, blocked: STAFF, viewing: STAFF, screen: STAFF, "doing/satest001": STAFF, "doing/satest001/test-page-0001/r": STAFF,
  "here/satest001": ["ada", ...STAFF], // their own, to tidy up after a refresh
  "students/satest001": ["ada", ...STAFF], "students/satest001/answers": ["ada", ...STAFF], "students/satest001/notepad": ["ada", ...STAFF], "students/satest001/notepad/q1": ["ada", ...STAFF], "students/satest001/notepad/q1/more": ["ada", ...STAFF],
  "students/satest001/screen": ["ada", ...STAFF], "students/satest001/screen/test-page-0001": ["ada", ...STAFF], "students/satest002/screen/test-page-0001": ["bram", ...STAFF],
  wall: ["ada", "bram", ...STAFF], // whether anyone has Live screens or the notepads wall open: every student's page has to know
  "open/satest001": ["ada", ...STAFF], "open/satest002": ["bram", ...STAFF], open: [], // which notepads teachers have open: each student only their own
  "students/satest002": ["bram", ...STAFF], "students/satest002/answers": ["bram", ...STAFF],
  "to/satest001": ["ada", ...STAFF], "to/satest001/lock": ["ada", ...STAFF], "to/satest001/seen": ["ada", ...STAFF], "to/satest002": ["bram", ...STAFF], to: STAFF,
  boards: STAFF, "to/satest001/board": ["ada", ...STAFF], "class/board": ["ada", "bram", ...STAFF],
  class: ["ada", "bram", ...STAFF], "class/lock": ["ada", "bram", ...STAFF], "class/shown/q1": ["ada", "bram", ...STAFF],
  "marking/satest001": ["ada", ...STAFF], "marking/satest001/exA0": ["ada", ...STAFF], "marking/satest002": ["bram", ...STAFF], "marking/satest002/exA0": ["bram", ...STAFF],
  "": [], students: [], marking: [], // a whole class's work at once: nobody, so no page can download it by mistake
};

test("reading: a class's live lesson is for its teachers, and the admin and leader who picked it; each student gets only what's theirs", async () => {
  await fill();
  for (const [what, who] of Object.entries(READERS)) await only(who, `read ${what || "the whole lesson at once"}`, (x) => x.read(at(what)));
});

test("writing: a student changes only their own work, and nobody else can, their teacher included", async () => {
  await fill();
  const page = "test-page-0001";
  const allowed = {
    "students/satest001/answers": [["ada"], work("[1,2]")], "students/satest001/notepad/q1": [["ada"], sheet("AS", "bbbb22")], "students/satest001/notepad/q2": [["ada"], sheet()],
    [`students/satest001/screen/${page}`]: [["ada"], sheet("AS", "bbbb22")], [`students/satest001/screen/${page}/more/aaaa11/1`]: [["ada"], piece()], [`students/satest001/screen/${page}/on`]: [["ada"], NOW], [`students/satest001/screen/${page}/`]: [["ada"], null],
    [`students/satest002/screen/${page}`]: [["bram"], sheet("AS", "bbbb22")], [`students/satest002/screen/${page}/more/aaaa11/1`]: [["bram"], piece()],
    "students/satest001/notepad/q1/more/aaaa11/1": [["ada"], piece()], "students/satest002/notepad/q1/more/aaaa11/1": [["bram"], piece()],
    "students/satest002/answers": [["bram"], work("[1,2]")], "students/satest002/notepad/q1": [["bram"], sheet("AS", "bbbb22")],
    [`here/satest001/${page}`]: [["ada"], { at: NOW }], [`here/satest002/${page}`]: [["bram"], { at: NOW }],
    [`doing/satest001/${page}`]: [["ada"], { at: NOW, r: "11", help: { q: "Q3", at: Date.now() } }], [`doing/satest002/${page}`]: [["bram"], { at: NOW }],
    [`doing/satest001/${page}/`]: [["ada"], null], // taking it away
    "blocked/satest001": [["ada"], null], "blocked/satest002": [["bram"], null], // clearing it only
  };
  for (const [path, [who, value]] of Object.entries(allowed)) await only(who, `write ${path}`, async (x) => { await fill(); return x.write(at(path.replace(/\/$/, "")), value); });
  // and nobody at all: other places, or a whole level at once
  for (const [path, value] of [["", { here: null }], ["students", {}], ["students/satest001", { answers: work() }], ["students/satest001/notepad", { q1: sheet() }], ["students/satest001/screen", { [page]: sheet() }], ["wall", {}], [`wall/${p.teacher.id}`, {}], ["open", {}], ["open/satest001", {}], [`open/satest001/${p.teacher.id}`, {}], ["here/satest001", {}], ["doing", {}],
    ["doing/satest001", { [page]: { at: NOW } }], ["blocked/satest001", { at: NOW }], ["blocked/satest001", 1], ["something-new", 1], ["students/satest001/something-new", 1],
    ["marking", {}], ["marking/satest001", {}], ["marking/satest001/exA0", {}]]) {
    await only([], `write ${path || "the whole lesson"}`, (x) => x.write(at(path), value));
  }
  await only([], "write above a lesson", (x) => x.write(`${school}/live/${c8}`, {}));
});

// every control there is, with something it may hold. A shown answer's time to end is the one in the pass of whoever shows it
const CONTROLS = {
  "class/lock": { since: NOW, at: NOW }, "class/lock/at": NOW, "class/go": { sec: "practice", q: "", lab: "Practice", at: NOW }, "class/shown/q1": (x) => ({ at: NOW, until: x.until }), "class/shown/q9": (x) => ({ at: NOW, until: x.until }),
  "to/satest001/lock": { on: true, at: NOW }, "to/satest001/lock/at": NOW, "to/satest001/seen": 1700000000000, "to/satest001/pad": { k: "tp-gold-1", at: NOW },
  "class/board": { id: "board002", at: NOW }, "to/satest001/board": { id: "board002", at: NOW }, "boards/board002": (x) => ({ by: x.id ?? "nobody", at: NOW, title: "Shares" }),
};
const withUntil = async (who) => { const pass = who.uid ? (await liveDb.ref(`${school}/pass/${who.uid}`).get()).val() : null; return { ...who, until: pass?.ends > Date.now() ? pass.ends : pass?.until ?? opened.teacher.live.until }; };
const valueOf = (value, who) => (typeof value === "function" ? value(who) : value);

test("the teacher's controls: only someone who teaches the class can use each one, or take it back. No student, leader, other class or other school", async () => {
  for (const [path, value] of Object.entries(CONTROLS)) {
    await only(STAFF, `write ${path}`, async (x) => { await fill(); return x.write(at(path), valueOf(value, await withUntil(x))); });
    if (!path.endsWith("/at")) await only(STAFF, `take back ${path}`, async (x) => { await fill(); return x.write(at(path), null); });
  }
  // and nobody at all: a whole level at once, what only the server writes, and anything that isn't named
  await fill();
  for (const [path, value] of [["class", { lock: { since: NOW, at: NOW } }], ["class/shown", { q1: { at: NOW, until: opened.teacher.live.until } }], ["to", {}], ["to/satest001", { seen: 1 }], ["class/doNow", 5], ["class/doNow", null], ["class/more", 1], ["to/satest001/more", 1], ["to/satest001/mark/q1", 1]]) {
    await only([], `write ${path}`, (x) => x.write(at(path), value));
  }
  // the teacher who has the controls in 8X2 has none in 7Y1
  await press(`${school}/live/${c7}/MA-Y8-U1-L1`);
  for (const [path, value] of Object.entries(CONTROLS)) assert.equal(await p.teacher.write(`${school}/live/${c7}/MA-Y8-U1-L1/${path.replace("satest001", "satest007")}`, valueOf(value, await withUntil(p.teacher))), false, `8X2's teacher used ${path} in 7Y1`);
});

test("the teacher's controls: only what each should hold, and by the database's own clock", async () => {
  const long = (n) => "x".repeat(n + 1), { until } = await withUntil(p.teacher);
  const bad = {
    "class/lock": [true, {}, { at: NOW }, { since: NOW }, { since: 2, at: NOW }, { since: NOW, at: 1 }, { since: NOW, at: NOW, by: "x" }],
    "class/lock/at": [1, Date.now() + 1e6, "x"],
    "class/go": [{ sec: "practice", at: NOW }, { lab: "Practice" }, { sec: long(16), lab: "x", at: NOW }, { q: long(60), lab: "x", at: NOW }, { sec: "s", lab: long(80), at: NOW }, { sec: "s", lab: "x", at: 1 }, { sec: "s", lab: "x", at: NOW, more: 1 }],
    "class/shown/q1": [true, { at: NOW }, { at: 1, until }, { at: NOW, until: until + 1 }, { at: NOW, until: until - 1 }, { at: NOW, until: Date.now() + 9e9 }, { at: NOW, until, answer: "x" }],
    [`class/shown/${"q".repeat(61)}`]: [{ at: NOW, until }],
    "to/satest001/lock": [true, { on: true }, { at: NOW }, { on: "yes", at: NOW }, { on: true, at: 1 }, { on: true, at: NOW, more: 1 }],
    "to/satest001/seen": [true, "x", Date.now() + 36e5, { at: NOW }],
    "to/satest001/pad": [true, { k: "q1" }, { at: NOW }, { k: long(60), at: NOW }, { k: "q1", at: 1 }, { k: "q1", at: NOW, more: 1 }],
  };
  await fill();
  for (const [path, values] of Object.entries(bad)) {
    await press();
    for (const v of values) assert.equal(Object.keys(v).length === 0 ? false : await p.teacher.write(at(path), v), false, `${path}: ${JSON.stringify(v).slice(0, 60)}`);
    assert.equal((await liveDb.ref(at(`pressed/${p.teacher.id}`)).get()).val() > Date.now() - 5000, true, "(none of them refused only for being late)");
  }
  await fill({ class: null, to: null });
  for (const path of ["class/lock/at", "to/satest001/lock/at"]) assert.equal(await p.teacher.write(at(path), NOW), false, `${path}: a lock that has been taken off can't be kept going`);
  await fill({ class: { lock: { since: 1, at: Date.now() - LOCK - 1000 } } });
  assert.equal(await p.teacher.write(at("class/lock/at"), NOW), false, "nor can one that has run out");
  assert.equal(await p.teacher.write(at("class/lock"), { since: 1, at: NOW }), false, "not by sending all of it again, either");
  assert.equal(await p.teacher.write(at("class/lock"), { since: NOW, at: NOW }), true, "the class can be locked again");
  await fill({ class: { lock: { since: 1, at: Date.now() - LOCK + 5000 } } });
  assert.equal(await p.teacher.write(at("class/lock/at"), NOW), true, "one that's about to run out can be kept going");
});

test("a control that arrives late is refused by the database, unlocking and hiding too, whatever page sent it", async () => {
  const me = p.teacher.id, all = Object.entries({ ...CONTROLS, "class/lock ": null, "class/go ": null, "class/shown/q1 ": null, "to/satest001/lock ": null, "to/satest001/pad ": null });
  const send = async (who, path, value, stamp) => may(who.token, "PATCH", at(), { [path.trim()]: valueOf(value, await withUntil(who)), ...stamp });
  for (const [path, value] of all) {
    const tries = [["just now", { [`pressed/${me}`]: Date.now() }, true], ["7 seconds ago", { [`pressed/${me}`]: Date.now() - 7000 }, false], ["4 minutes ago", { [`pressed/${me}`]: Date.now() - 240_000 }, false],
      ["in the future", { [`pressed/${me}`]: Date.now() + 60_000 }, false], ["without saying when", {}, false], ["only under someone else's name", { [`pressed/${p.admin.id}`]: Date.now() }, false]];
    for (const [when, stamp, ok] of tries) {
      await fill({ pressed: { [me]: Date.now() - 60_000 } }); // the last thing they pressed was a minute ago
      assert.equal(await send(p.teacher, path, value, stamp), ok, `${path}${value === null ? "(taken back)" : ""}, pressed ${when}`);
    }
  }
  await fill();
  for (const who of everyone().filter((x) => !STAFF.includes(x))) {
    assert.equal(await p[who].write(at(`pressed/${p[who].id}`), Date.now()), false, `${who} has no controls, so can't say they pressed one`);
    assert.equal(await p[who].write(at(`pressed/${me}`), Date.now()), false, `${who}, as the teacher`);
  }
  await only([], "read when controls were pressed", (x) => x.read(at("pressed")));
});

test("how long a shown answer stays is the database's rule: until school ends, or midnight once it has ended or if there's no school", async () => {
  const pass = liveDb.ref(`${school}/pass/${p.teacher.uid}`), was = (await pass.get()).val(), { until } = was;
  const show = (x) => p.teacher.write(at("class/shown/q1"), { at: NOW, until: x });
  await fill();
  try {
    const later = Math.min(Date.now() + 60_000, until - 1);
    await pass.child("ends").set(later);
    assert.deepEqual([await show(later), await show(until)], [true, false], "during school: only until school ends");
    await pass.child("ends").set(Date.now() - 1);
    assert.deepEqual([await show(until), await show(Date.now() - 1)], [true, false], "after school: until midnight");
    await pass.child("ends").remove();
    assert.deepEqual([await show(until), await show(later)], [true, false], "no school today: until midnight");
  } finally { await pass.set(was); }
});

// marking on one of Ada's notepads, as a teacher's page sends it: the marking, and its place on the list of what isn't saved, together
const parts = { ink: () => ({ id: "aaaa11", at: NOW, data: "A", final: false }), mark: () => ({ v: "right", at: Date.now() }) };
const marking = (staff, more = {}, { place = "exA0", student = "satest001", cls = c8, sc = "testa", listed = true, lesson = "MA-Y8-U1-L1" } = {}) => {
  const where = `${student}/${today}/${cls}/${lesson}/${place}/${staff}`, base = `schools/${sc}/${today}/live/${cls}/${lesson}/marking/${student}/${place}/${staff}`;
  return { ...(listed ? { [`unsaved/${sc}/${where}`]: NOW } : {}), ...Object.fromEntries(Object.entries({ ink: parts.ink(), ...more }).filter(([, v]) => v !== undefined).map(([k, v]) => [`${base}/${k}`, v])) };
};
const send = (who, updates) => may(who.token, "PATCH", "", updates);
const noMarking = () => liveDb.ref().update({ [at("marking")]: null, unsaved: null, kept: null });

test("marking on a notepad: only the class's own staff, and each only their own. No student, leader, other class or other school", async () => {
  await noMarking();
  for (const more of [{}, { mark: parts.mark() }, { ink: undefined, mark: parts.mark() }, { label: "Exit ticket A1" }]) {
    await only(STAFF, `mark Ada's notepad with ${Object.keys(more)}`, async (x) => { await noMarking(); return send(x, marking(x.id ?? "nobody", more)); });
  }
  for (const who of everyone()) for (const other of ["teacher", "admin"]) if (who !== other) assert.equal(await send(p[who], marking(p[other].id)), false, `${who} wrote as ${other}`);
  // over, or away with, what someone else has written
  await noMarking();
  assert.equal(await send(p.teacher, marking(p.teacher.id, { mark: parts.mark() })), true);
  const theirs = `marking/satest001/exA0/${p.teacher.id}`;
  for (const who of everyone()) {
    for (const what of ["", "/ink", "/mark", ...(who === "teacher" ? [] : ["/label"])]) assert.equal(await p[who].write(at(theirs + what), null), false, `${who} took away ${what || "all"} of it`);
    if (who !== "teacher") for (const [what, v] of [["/ink/data", "{}"], ["/ink/final", true], ["/mark/v", "wrong"], ["/label", "x"]]) assert.equal(await p[who].write(at(theirs + what), v), false, `${who} changed ${what}`);
  }
  assert.equal(await send(p.teacher, marking(p.teacher.id, {}, { cls: c7, student: "satest007" })), false, "a class they don't teach");
  assert.equal(await send(p.otherTeacher, marking(p.otherTeacher.id, {}, { cls: c7, student: "satest007" })), true);
  assert.equal(await send(p.teacherB, marking(p.teacherB.id, {}, { student: "satest001" })), false, "another school");
  assert.equal(await send(p.teacher, marking(p.teacher.id, {}, { sc: "testb", cls: t.data.b.classes.c8.id, student: "sbtest001" })), false, "into another school");
});

test("marking on a notepad: it can't go without being put on the list of what isn't saved, and nobody can read or clear that list", async () => {
  await noMarking();
  const me = p.teacher.id, list = `unsaved/testa/satest001/${today}/${c8}/MA-Y8-U1-L1/exA0/${me}`;
  assert.equal(await send(p.teacher, marking(me, {}, { listed: false })), false, "the pen without the list");
  assert.equal(await send(p.teacher, marking(me, { ink: undefined, mark: parts.mark() }, { listed: false })), false, "a tick without the list");
  assert.equal(await send(p.teacher, marking(me)), true);
  assert.equal(await send(p.teacher, marking(me, {}, { listed: false })), false, "it's on the list from before, but not for this");
  for (const who of everyone()) {
    for (const place of ["", "unsaved", "unsaved/testa", "unsaved/testa/satest001", list, "kept", "kept/testa", list.replace("unsaved", "kept")]) assert.equal(await p[who].read(place), false, `${who} read ${place}`);
    assert.equal(await p[who].write(list, null), false, `${who} took it off the list`);
    for (const place of ["unsaved", "unsaved/testa", "unsaved/testa/satest001", list.replace("unsaved", "kept"), list.replace("satest001", "sbtest001").replace("testa", "testb")]) assert.equal(await p[who].write(place, 1), false, `${who} wrote ${place}`);
    if (who !== "teacher") assert.equal(await p[who].write(list, NOW), false, `${who} wrote on the teacher's place on the list`);
  }
  assert.equal(await p.teacher.write(list, 5), false, "only the time now");
});

test("marking on a notepad: only what it should hold, of a sensible size, and an older ✓ or ✗ never over a newer one", async () => {
  const me = p.teacher.id, ink = (x) => ({ ink: { ...parts.ink(), ...x } }), mark = (v, ago = 0) => ({ ink: undefined, mark: { v, at: Date.now() - ago } });
  const tries = async (yes, more, about, x) => { assert.equal(await send(p.teacher, marking(me, more, x)), yes, about); };
  await noMarking();
  await tries(true, ink({ data: "x".repeat(110_000) }), "as much as today, and a line that's being drawn");
  await tries(false, ink({ data: "x".repeat(110_001) }), "more than that");
  await tries(false, ink({ at: Date.now() - 5000 }), "the time is the database's own");
  await tries(false, ink({ final: "yes" }), "Finished is yes or no");
  await tries(false, ink({ data: null }), "ink with no writing");
  for (const v of [{ more: 1 }, { other: 1 }, { more: { aaaa11: "x" } }]) await tries(false, ink(v), "anything else in it");
  await tries(false, { more: 1 }, "anything else beside it");
  await tries(false, { label: "x".repeat(81) }, "a long label");
  await tries(true, mark("wrong", 60_000), "a ✗ pressed a minute ago, while the page was offline");
  await tries(true, mark("right", 30_000), "then a ✓");
  await tries(false, mark("wrong", 60_000), "the ✗ again, arriving late");
  await tries(true, mark("none"), "rubbed out");
  for (const v of ["maybe", "", 1, null]) await tries(false, mark(v), `a mark of ${v}`);
  await tries(false, { ink: undefined, mark: { v: "right", at: Date.now() + 90_000 } }, "pressed in the future");
  for (const place of ["q1", "exC0", "exA", "exA123", "xexA0"]) await tries(false, mark("right"), `✓ or ✗ on ${place}`, { place });
  await tries(true, mark("right"), "exit ticket B", { place: "exB0" });
  await tries(true, {}, "the pen on any notepad", { place: "q1" });
  await tries(false, {}, "a long name", { place: "q".repeat(181) });
  await tries(false, {}, "somebody who isn't a student", { student: "nobody" });
});

test("a student can't take part in another student's name, or in another class", async () => {
  await fill();
  const page = "test-page-0001", c7at = `${school}/live/${c7}/MA-Y8-U1-L1`;
  for (const [who, id] of [["ada", "satest002"], ["bram", "satest001"], ["gia", "satest001"], ["kai", "satest001"]]) {
    for (const [what, value] of [[`here/${id}/${page}`, { at: NOW }], [`doing/${id}/${page}`, { at: NOW, help: { q: "Q1", at: Date.now() } }], [`students/${id}/answers`, work()], [`students/${id}/notepad/q1`, sheet()], [`students/${id}/notepad/q1/more/aaaa11/1`, piece()], [`blocked/${id}`, null]]) {
      assert.equal(await p[who].write(at(what), value), false, `${who} wrote ${what}`);
    }
  }
  // Ada, as herself, in 7Y1
  for (const [what, value] of [[`here/satest001/${page}`, { at: NOW }], [`doing/satest001/${page}`, { at: NOW }], ["students/satest001/answers", work()], ["students/satest001/notepad/q1", sheet()], [`students/satest001/screen/${page}`, sheet()]]) assert.equal(await p.ada.write(`${c7at}/${what}`, value), false, what);
  for (const what of ["here", "doing", "class", "students/satest001", "to/satest001"]) assert.equal(await p.ada.read(`${c7at}/${what}`), false, what);
  // and 8X2's teacher, who doesn't teach 7Y1
  for (const what of ["here", "doing", "blocked", "class", "to", "to/satest007", "students/satest007", "viewing", "screen"]) assert.equal(await p.teacher.read(`${c7at}/${what}`), false, what);
});

test("answers: up to today's 95,000 characters, or a note that there's too much, and the time is the database's own", async () => {
  await fill();
  for (const path of ["students/satest001/answers"]) {
    const ok = [work("x".repeat(95000)), work(""), { at: NOW, long: true }], label = { ...work(), label: "Practice · Q1" };
    for (const v of ok) assert.equal(await p.ada.write(at(path), v), true, JSON.stringify(v).slice(0, 60));
    for (const v of [work("x".repeat(95001)), work(5), work({ a: 1 }), "text", 5, { at: NOW }, { data: "x" }, { at: 1, data: "x" }, { at: NOW, long: false }, { at: NOW, long: "x" }, { at: NOW, long: true, data: "x" }, { ...work(), more: 1 }, { ...label, label: "x".repeat(81) }]) {
      assert.equal(await p.ada.write(at(path), v), false, `${path}: ${JSON.stringify(v).slice(0, 60)}`);
    }
    assert.equal(await p.ada.write(at(path), label), false, "only a notepad has a label");
  }
});

test("a notepad as it's written: the whole page, then each piece on the end of the page it names, and nothing else", async () => {
  await fill();
  const q1 = "students/satest001/notepad/q1", tries = async (yes, path, v, about) => assert.equal(await p.ada.write(at(path), v), yes, about ?? `${path}: ${JSON.stringify(v).slice(0, 60)}`);
  for (const v of [sheet("x".repeat(95_000)), { ...sheet(), label: "Practice · Q1" }, { id: "aaaa11", at: NOW, long: true }]) await tries(true, q1, v);
  for (const v of [sheet("x".repeat(95_001)), work(), sheet(5), sheet("A", 5), sheet("A", "no"), sheet("A", "a/b"), sheet("A", "x".repeat(13)), "text", { id: "aaaa11", at: NOW }, { ...sheet(), at: 1 }, { ...sheet(), long: true }, { ...sheet(), more: 1 }, { ...sheet(), more: "x" }, { ...sheet(), more: { aaaa11: "x" } }, { ...sheet(), more: { aaaa11: { 0: "x" } } }, { ...sheet(), more: { bbbb22: { 0: piece() } } }, { ...sheet(), other: 1 }, { ...sheet(), final: true }, { ...sheet(), label: "x".repeat(81) }]) await tries(false, q1, v);
  await tries(false, `students/satest001/notepad/${"q".repeat(181)}`, sheet(), "a name that's too long");
  await tries(true, q1, sheet());
  for (const [n, v] of [[0, piece()], [1, piece("x".repeat(4000))], [999, piece()]]) await tries(true, `${q1}/more/aaaa11/${n}`, v);
  for (const [n, v] of [[2, piece("x".repeat(4001))], [2, { at: NOW }], [2, { d: "A" }], [2, { at: 1, d: "A" }], [2, { ...piece(), more: 1 }], [2, piece(5)], [2, "A"], [1000, piece()], ["x", piece()], ["-1", piece()]]) await tries(false, `${q1}/more/aaaa11/${n}`, v);
  for (const v of ["x", 1, true]) for (const path of ["more", "more/aaaa11"]) await tries(false, `${q1}/${path}`, v);
  await tries(false, `${q1}/more/bbbb22/0`, piece(), "a piece for a page that isn't this one");
  await tries(false, "students/satest001/notepad/q7/more/aaaa11/0", piece(), "a piece with no page");
  await tries(true, q1, sheet("A", "bbbb22"));
  assert.equal((await liveDb.ref(at(`${q1}/more`)).get()).val(), null, "the whole page again takes the old pieces away");
  await tries(false, `${q1}/more/aaaa11/2`, piece(), "and one for the page before is refused");
  await tries(true, `${q1}/more/bbbb22/0`, piece());
});

test("which notepad a teacher has open: only the class's staff, each in their own name, only while they may see the class, and each student is told only of their own", async () => {
  await fill();
  const look = () => ({ k: "q1", at: NOW }), spot = (who, student = "satest001") => at(`open/${student}/${who}/test-look-0002`);
  await only(STAFF, "say they have Ada's notepad open", (x) => x.write(spot(x.id ?? "nobody"), look()));
  for (const who of everyone()) for (const other of ["teacher", "admin"]) if (who !== other) for (const v of [look(), null]) assert.equal(await p[who].write(spot(p[other].id), v), false, `${who}, in the name of ${other}`);
  for (const v of [{ k: "q1" }, { at: NOW }, { k: "q1", at: 1 }, { k: "x".repeat(61), at: NOW }, { ...look(), more: 1 }, "q1"]) assert.equal(await p.teacher.write(spot(p.teacher.id), v), false, JSON.stringify(v).slice(0, 50));
  assert.equal(await p.teacher.write(at(`open/satest001/${p.teacher.id}/x`), look()), false, "a name for it that's too short");
  assert.equal(await p.teacher.write(spot(p.teacher.id), null), true, "closed");
  assert.equal(await p.teacher.write(`${school}/live/${c7}/MA-Y8-U1-L1/open/satest007/${p.teacher.id}/test-look-0002`, look()), false, "a class they don't teach");
  // a leader, and an admin who doesn't teach the class: only while the teacher can see they're there
  for (const who of ["leader", "head"]) {
    const up = at(`viewing/${p[who].id}/${who}-page-01`);
    assert.equal(await p[who].write(spot(p[who].id), look()), false, `${who}, before their name is up`);
    assert.equal(await p[who].write(up, { at: NOW }), true);
    assert.equal(await p[who].write(spot(p[who].id), look()), true, `${who}, viewing`);
    assert.equal(await p[who].write(up, null), true);
    assert.equal(await p[who].write(spot(p[who].id), look()), false, `${who}, afterwards`);
  }
});

test("a student's screen: written as a notepad is, with when it last said it was there, and nothing else", async () => {
  await fill();
  const my = "students/satest001/screen/test-page-0001", tries = async (yes, path, v) => assert.equal(await p.ada.write(at(path), v), yes, `${path}: ${JSON.stringify(v)?.slice(0, 70)}`);
  for (const v of [sheet("x".repeat(95_000)), { ...sheet(), on: NOW }, { id: "aaaa11", at: NOW, long: true }]) await tries(true, my, v);
  for (const v of [sheet("x".repeat(95_001)), sheet(5), { id: "aaaa11", at: NOW }, { ...sheet(), at: 1 }, { ...sheet(), on: 1 }, { ...sheet(), on: "x" }, { ...sheet(), label: "Practice" }, { ...sheet(), final: true }, { ...sheet(), other: 1 }, "text"]) await tries(false, my, v);
  await tries(true, my, sheet());
  await tries(true, `${my}/on`, NOW); for (const v of [1, "x", Date.now() + 1e6]) await tries(false, `${my}/on`, v);
  await tries(true, `${my}/more/aaaa11/0`, piece("x".repeat(4000)));
  for (const [n, v, id = "aaaa11"] of [[1, piece("x".repeat(4001))], [1, { at: 1, d: "A" }], [1000, piece()], [1, piece(), "bbbb22"]]) await tries(false, `${my}/more/${id}/${n}`, v);
  for (const name of ["x", "a b c d e f", "x".repeat(65)]) await tries(false, `students/satest001/screen/${encodeURIComponent(name)}`, sheet());
  await tries(true, my, null);
  await tries(false, `${my}/on`, NOW); await tries(false, `${my}/more/aaaa11/0`, piece()); // it isn't there any more
});

test("Live screens, the notepads wall, and a student opened large: only the class's staff can say they have them open, each in their own name, only while they may see the class", async () => {
  await fill();
  const kinds = { wall: [(who) => at(`wall/${who}/test-look-0002`), () => ({ what: "screens", at: NOW })], large: [(who) => at(`open/satest001/${who}/test-look-0002`), () => ({ screen: true, at: NOW })] };
  for (const [kind, [spot, is]] of Object.entries(kinds)) {
    await only(STAFF, `say they have it open: ${kind}`, (x) => x.write(spot(x.id ?? "nobody"), is()));
    for (const who of everyone()) for (const other of ["teacher", "admin"]) if (who !== other) for (const v of [is(), null]) assert.equal(await p[who].write(spot(p[other].id), v), false, `${kind}: ${who}, in the name of ${other}`);
    assert.equal(await p.teacher.write(spot(p.teacher.id).replace(c8, c7), is()), false, "a class they don't teach");
    assert.equal(await p.teacher.write(spot(p.teacher.id), null), true, "closed");
    for (const who of ["leader", "head"]) { // only while the teacher can see they're there
      const up = at(`viewing/${p[who].id}/${who}-page-01`);
      assert.equal(await p[who].write(spot(p[who].id), is()), false, `${who}, before their name is up`);
      assert.equal(await p[who].write(up, { at: NOW }), true);
      assert.equal(await p[who].write(spot(p[who].id), is()), true, `${who}, viewing`);
      assert.equal(await p[who].write(up, null), true);
      assert.equal(await p[who].write(spot(p[who].id), is()), false, `${who}, afterwards`);
    }
  }
  assert.equal(await p.teacher.write(kinds.wall[0](p.teacher.id), { what: "notepads", at: NOW }), true);
  for (const v of [{ what: "screens" }, { at: NOW }, { what: "x", at: NOW }, { what: "screens", at: 1 }, { what: "screens", at: NOW, more: 1 }, "screens"]) assert.equal(await p.teacher.write(kinds.wall[0](p.teacher.id), v), false, JSON.stringify(v));
  for (const v of [{ screen: true }, { screen: false, at: NOW }, { screen: "x", at: NOW }, { screen: true, k: "q1", at: NOW }]) assert.equal(await p.teacher.write(kinds.large[0](p.teacher.id), v), false, JSON.stringify(v));
});

test("marking as it's written: each piece only on the end of that teacher's own page, and only with its place on the list of what isn't saved", async () => {
  await noMarking();
  const me = p.teacher.id, add = (n = 0, v = piece(), id = "aaaa11", staff = me, x) => marking(staff, { ink: undefined, [`ink/more/${id}/${n}`]: v }, x);
  assert.equal(await send(p.teacher, add()), false, "a piece with no page");
  assert.equal(await send(p.teacher, marking(me)), true);
  for (const who of everyone()) if (who !== "teacher") for (const staff of [me, p[who].id ?? "nobody"]) assert.equal(await send(p[who], add(0, piece(), "aaaa11", staff)), false, `${who} added to the marking of ${staff === me ? "the teacher" : "their own, which isn't there"}`);
  assert.equal(await send(p.teacher, add()), true);
  assert.equal(await send(p.teacher, add(1, piece(), "aaaa11", me, { listed: false })), false, "without the list, so it might never be saved");
  assert.equal(await send(p.teacher, add(1, piece(), "bbbb22")), false, "for another page");
  for (const v of [piece("x".repeat(4001)), { at: 1, d: "A" }, { ...piece(), final: true }, "A"]) assert.equal(await send(p.teacher, add(1, v)), false, JSON.stringify(v).slice(0, 40));
  for (const who of everyone()) if (who !== "teacher") assert.equal(await p[who].write(at(`marking/satest001/exA0/${me}/ink/more`), null), false, `${who} took it away`);
});

test("a check-in: only what it should hold, each part of a sensible size", async () => {
  const path = at("doing/satest001/test-page-0001"), good = {
    hidden: false, focus: true, idle: 12.5, sec: "Practice", bu: "2/6 1/4", vq: "tp-gold-1", vqt: "Work out 3 × 4", ty: "12", npo: "tp-gold-1", r: "0120", w: "0091", rk: "a,b,c,d", g: "0123", gw: "0091",
    np: '{"q1":3}', mc: '{"mc0":[1,5]}', wd: '{"0-1":["12",5,[]]}', npl: { k: "q1", at: Date.now() }, help: { q: "Practice · Q1", at: Date.now(), k: "tp-gold-0", auto: true },
  };
  assert.equal(await p.ada.write(path, { at: NOW, ...good }), true);
  assert.equal(await p.ada.write(path, { at: NOW }), true, "every part is optional");
  const long = (n) => "x".repeat(n + 1);
  const bad = {
    hidden: [1, "yes"], focus: ["true"], idle: [-1, "5"], sec: [long(24), 1], bu: [long(30)], vq: [long(60)], vqt: [long(100)], ty: [long(60)], npo: [long(60)], r: ["013", "1".repeat(201), 1], w: ["1a", "1".repeat(201)],
    rk: [long(6000)], g: ["x"], gw: ["-1"], np: [long(8000), { q1: 1 }], mc: [long(2000)], wd: [long(20000)], npl: [{ k: "q1" }, { k: long(60), at: 1 }, { k: "q1", at: 1, more: 1 }, "q1"],
    help: [{ q: "Q1" }, { at: 1 }, { q: long(80), at: 1 }, { q: "Q1", at: 1, k: long(40) }, { q: "Q1", at: 1, auto: false }, { q: "Q1", at: Date.now() + 36e5 }, { q: "Q1", at: 1, more: 1 }, true],
    name: ["Ada"], cls: ["8X2"], at: [1, Date.now() + 1e9],
  };
  for (const [k, values] of Object.entries(bad)) for (const v of values) assert.equal(await p.ada.write(path, { at: NOW, ...good, [k]: v }), false, `${k}: ${JSON.stringify(v).slice(0, 40)}`);
  assert.equal(await p.ada.write(path, good), false, "without the time");
  assert.equal(await p.ada.write(at("doing/satest001/short"), { at: NOW }), false, "not a page id");
  for (const v of [{ at: 1 }, { at: Date.now() + 1e9 }, { at: NOW, name: "Ada" }, { gone: NOW }, true]) assert.equal(await p.ada.write(at("here/satest001/test-page-0001"), v), false, JSON.stringify(v));
  assert.equal(await p.ada.write(at("here/satest001/short"), { at: NOW }), false, "not a page id");
});

test("nobody reads or writes a pass, their own included, or any level above a lesson", async () => {
  for (const path of ["", "days", "schools", "schools/testa", school, `${school}/pass`, `${school}/pass/stu_satest001`, `${school}/places`, `${school}/live`, `${school}/live/${c8}`]) {
    await only([], `read /${path}`, (x) => x.read(path));
  }
  const pass = { until: Date.now() + 36e5, in: { [c8]: true } }, run = { until: Date.now() + 36e5, staff: "x", run: { [c8]: true } };
  const uid = { gia: "stu_satest007", kai: "stu_sbtest001", leader: p.leader.uid, otherTeacher: p.otherTeacher.uid, teacherB: p.teacherB.uid };
  for (const [who, id] of Object.entries(uid)) for (const value of [pass, run]) assert.equal(await p[who].write(`${school}/pass/${id}`, value), false, `${who} gave themself a pass`);
  await only([], "write a pass", (x) => x.write(`${school}/pass/stu_satest001/until`, Date.now() + 9e9));
});

test("a student in two classes: let into each one they have a lesson open for, as themselves only, and into nothing else", async () => {
  const c7 = t.data.a.classes.c7.id, uid = "stu_satest001", mine = [["students/satest001/answers", work()], ["here/satest001/test-page-0001", { at: NOW }]];
  for (const cls of [c8, c7]) await liveDb.ref(at("class", cls)).set({ lock: { at: 1, since: 1 } });
  const can = async () => Promise.all([c8, c7].map(async (cls) => [await p.ada.read(at("class", cls)), ...await Promise.all(mine.map(([what, v]) => p.ada.write(at(what, cls), v)))]));
  const pass = (value) => liveDb.ref(`${school}/pass/${uid}/in`).set(value), yes = [true, true, true], no = [false, false, false];
  await pass({ [c8]: true });
  assert.deepEqual(await can(), [yes, no], "one class");
  await pass({ [c8]: true, [c7]: true });
  assert.deepEqual(await can(), [yes, yes], "both");
  for (const cls of [c8, c7]) {
    for (const [what, v] of [["students/satest002/answers", work()], ["here/satest002/test-page-0001", { at: NOW }], ["class/lock", null], ["class/lock", { at: NOW, since: NOW }], ["to/satest001/lock", null], ["screen/satest001/test-page-0001", { at: NOW }]]) assert.equal(await p.ada.write(at(what, cls), v), false, `${what} in ${cls}`);
    for (const what of ["students", "students/satest002/answers", "here", "doing", "to", "to/satest002"]) assert.equal(await p.ada.read(at(what, cls)), false, `read ${what} in ${cls}`);
  }
  await pass({ [c7]: true });
  assert.deepEqual(await can(), [no, yes], "out of 8X2: that one's closed, the other isn't");
  for (const wrong of [c8, { [c8]: false }, { [c8]: "yes" }]) { await pass(wrong); assert.deepEqual((await can())[0], no, JSON.stringify(wrong)); }
  await pass({ [c8]: true }); // as it was
});

test("another school with the same class name and lesson: closed both ways, even to a pass that names the other school's class", async () => {
  const bAt = `schools/testb/${today}/live/${t.data.b.classes.c8.id}/MA-Y8-U1-L1`;
  await liveDb.ref(bAt).update({ ...full(), students: { sbtest001: { answers: { at: 1, data: "[1]" } } } });
  await press();
  for (const who of ["ada", "teacher", "leader", "admin"]) {
    await press(bAt);
    for (const place of ["", ...Object.keys(READERS).filter(Boolean).map((x) => `/${x}`), "/students/sbtest001", "/doing/sbtest001"]) assert.equal(await p[who].read(bAt + place), false, `${who} read school B's ${place}`);
    for (const [place, value] of [["/students/sbtest001/answers", work()], ["/students/satest001/answers", work()], ["/students/satest001/notepad/q1", sheet()], ["/students/satest001/notepad/q1/more/aaaa11/1", piece()], [`/open/satest001/${p[who].id}/test-look-0002`, { k: "q1", at: NOW }], ["/here/satest001/test-page-0001", { at: NOW }], ["/doing/satest001/test-page-0001", { at: NOW }],
      ["/blocked/satest001", null], [`/viewing/${p[who].id}/some-page-01`, { at: NOW }], [`/screen/${p[who].id}/some-page-01`, { at: NOW }],
      ...await Promise.all(Object.entries(CONTROLS).map(async ([k, v]) => [`/${k}`, valueOf(v, await withUntil(p[who]))])), ["/class/lock", null], ["/to/satest001/lock", null]]) assert.equal(await p[who].write(bAt + place, value), false, `${who} wrote school B's ${place}`);
  }
  // even if school B's own passes were wrong, they only count inside school B
  await liveDb.ref(`schools/testb/${today}/pass`).update({ [`stu_sbtest001/in/${c8}`]: true, [`${p.teacherB.uid}/run/${c8}`]: true });
  for (const what of Object.keys(READERS)) for (const who of ["kai", "teacherB"]) assert.equal(await p[who].read(at(what)), false, `${who} read ${what}`);
  assert.equal(await p.teacherB.write(at(`screen/${p.teacherB.id}/some-page-01`), { at: NOW }), false);
  await press();
  for (const [path, value] of Object.entries(CONTROLS)) assert.equal(await p.teacherB.write(at(path), valueOf(value, await withUntil(p.teacherB))), false, `school B's teacher used ${path}`);
  const r = await p.teacherB.open({ classes: [c8] });
  assert.deepEqual([r.status, r.json.error], [403, "not-your-class"], "and the server won't make one");
});

test("Leader learning walk: a leader sees the class only while the teacher can see them there, and can't do anything", async () => {
  await fill();
  const seen = Object.keys(READERS).filter((x) => READERS[x].length);
  const nothing = async (when) => { for (const what of seen) assert.equal(await p.leader.read(at(what)), false, `the leader read ${what} ${when}`); };
  // every place there is to write, the controls included: a leader can change nothing, whether or not they're shown
  const changesNothing = async (when) => {
    await press();
    const me = await withUntil(p.leader), every = Object.entries(CONTROLS);
    for (const [what, value] of [...every.map(([k, v]) => [k, valueOf(v, me)]), ...every.filter(([k]) => !k.endsWith("/at")).map(([k]) => [k, null]), ["to/satest001/mark", "tick"],
      ["students/satest001/answers", work()], ["students/satest001/notepad/q1", sheet()], ["students/satest001/notepad/q1/more/aaaa11/1", piece()], ["here/satest001/test-page-0001", { at: NOW }], ["doing/satest001/test-page-0001", { at: NOW }], ["doing/satest001/test-page-0001/help", null],
      ["blocked/satest001", null], [`screen/${p.leader.id}/leader-page-1`, { at: NOW }]]) assert.equal(await p.leader.write(at(what), value), false, `a leader must not write ${what} ${when}`);
    for (const more of [{}, { ink: undefined, mark: parts.mark() }]) assert.equal(await send(p.leader, marking(p.leader.id, more)), false, `a leader must not mark ${when}`);
  };
  await nothing("before their name is up");
  await changesNothing("before their name is up");
  assert.equal(await p.leader.write(at(`viewing/${t.data.a.admin.id}/leader-page-1`), { at: NOW }), false, "nor under someone else's name");
  assert.equal(await p.leader.write(at(`viewing/${p.leader.id}/leader-page-1`), { at: NOW }), true);
  assert.equal(await p.teacher.read(at("viewing")), true, "the teacher sees who's viewing");
  assert.deepEqual(opened.teacher.viewers, [{ id: p.admin.id, name: "Test Admin A" }, { id: p.head.id, name: "Test Admin A2" }, { id: p.leader.id, name: "Test Leader A" }], "and the server gives the names");
  for (const what of seen) assert.equal(await p.leader.read(at(what)), true, `the leader sees ${what}, as the teacher does`);
  await changesNothing("while they're viewing");
  for (const what of seen) assert.equal(await p.leader.read(`${school}/live/${c7}/MA-Y8-U1-L1/${what}`), false, `only the class they picked: ${what}`);
  assert.equal(await p.leader.write(at(`viewing/${p.leader.id}/leader-page-1`), null), true);
  await nothing("once their name is gone");
  await changesNothing("once their name is gone");
  for (const who of ["teacher", "admin", "ada", "otherTeacher"]) assert.equal(await p[who].write(at(`viewing/${p.leader.id}/leader-page-1`), { at: NOW }), false, `${who} can't put a leader's name up`);
});

test("the school admin in a class they don't teach: shown as viewing too. Until then they see nothing and change nothing", async () => {
  await fill();
  const up = at(`viewing/${p.head.id}/admin-page-01`), seen = Object.keys(READERS).filter((x) => READERS[x].length);
  const all = async (yes, when) => { for (const what of seen) assert.equal(await p.head.read(at(what)), yes, `read ${what} ${when}`); };
  await all(false, "before their name is up");
  assert.equal(await p.head.write(at(`viewing/${p.leader.id}/admin-page-01`), { at: NOW }), false, "not under someone else's name");
  assert.equal(await p.head.write(up, { at: NOW }), true);
  assert.equal(await p.teacher.read(at("viewing")), true, "the teacher sees who's viewing");
  const controls = async (yes, when) => { for (const [k, v] of Object.entries(CONTROLS)) { await liveDb.ref(at()).update({ class: full().class, to: full().to, pressed: justPressed() }); assert.equal(await p.head.write(at(k), valueOf(v, await withUntil(p.head))), yes, `use ${k} ${when}`); }
    assert.equal(await send(p.head, marking(p.head.id, { mark: parts.mark() })), yes, `mark ${when}`);
  };
  await all(true, "while the teacher can see they're there");
  await controls(true, "while the teacher can see they're there");
  for (const [what, value] of [["students/satest001/answers", work()], ["students/satest001/notepad/q1", sheet()], ["students/satest001/notepad/q1/more/aaaa11/1", piece()], ["here/satest001/test-page-0001", { at: NOW }], ["doing/satest001/test-page-0001", { at: NOW }]]) assert.equal(await p.head.write(at(what), value), false, `never a student's own ${what}`);
  assert.equal(await p.head.write(up, null), true);
  await all(false, "once their name is gone");
  await controls(false, "once their name is gone");
  // an admin who teaches the class isn't "viewing" it, and sees it straight away
  assert.equal(await p.admin.write(at(`viewing/${p.admin.id}/admin-page-02`), { at: NOW }), false);
  assert.equal(await p.admin.read(at("doing")), true);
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
  const screen = (who) => `screen/${p[who].id}/live-screen-9`;
  const tries = { ada: ["students/satest001", "students/satest001/answers", work()], teacher: ["doing", screen("teacher"), { at: NOW }], admin: ["doing", screen("admin"), { at: NOW }], leader: ["doing", `viewing/${p.leader.id}/leader-page-1`, { at: NOW }] };
  for (const [who, [seen, sent, value]] of Object.entries(tries)) {
    const until = liveDb.ref(`${school}/pass/${uid[who]}/until`), was = (await until.get()).val();
    const both = async () => [await p[who].read(at(seen)), await p[who].write(at(sent), value)];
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
  assert.equal(r.json.live.path, `${school}/live/${c7}/MA-Y8-U1-L1`);
  assert.equal(r.json.classes, undefined, "and no names");
  assert.doesNotMatch(JSON.stringify(opened.ada), /Quillby|Fernhart|8X2/, "a student's page isn't sent anyone's name");
});

test("no names in the live database: passes, places and the server's records hold ids only", async () => {
  await p.ada.api("/live/cant-connect", { lesson: "MA-Y8-U1-L1" });
  const all = JSON.stringify((await liveDb.ref().get()).val());
  for (const s of [...t.data.a.students, ...t.data.b.students, t.data.a.teacher, t.data.a.leader, t.data.a.admin, { name: "Test Admin A2" }]) for (const part of s.name.split(", ")) assert.ok(!all.includes(part), `${part} is in the live database`);
});

test("more than one class: the school admin starts on their own and can pick any; they see those picked and no others", async () => {
  await liveDb.ref(`${school}/pass/${p.admin.uid}`).remove();
  await t.admin.query("delete from live_passes where person = $1", [p.admin.id]);
  const c9 = (await t.admin.query("insert into classes (school_id, name, subject, academic_year) values ('testa', '9Z1', 'maths', 2026) returning id")).rows[0].id;
  const sees = (cls) => p.admin.read(`${school}/live/${cls}/MA-Y8-U1-L1/doing`);
  const own = await p.admin.open();
  assert.deepEqual(own.json.classes.map((c) => [c.name, c.may, c.students.length]), [["7Y1", "run", 4], ["8X2", "run", 6]]);
  assert.deepEqual([await sees(c8), await sees(c7), await sees(c9)], [true, true, false]);
  await p.admin.open({ classes: [c9] });
  const up = `${school}/live/${c9}/MA-Y8-U1-L1/viewing/${p.admin.id}/admin-page-03`;
  assert.equal(await sees(c9), false, "a class they don't teach: not until they're shown as viewing");
  assert.equal(await p.admin.write(up, { at: NOW }), true);
  assert.equal(await sees(c9), true, "a class they don't teach, once picked and shown");
  assert.equal(await sees(c8), true, "and another tab's classes still work");
  await p.admin.write(up, null);
  await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c9, p.admin.id]);
  assert.deepEqual((await p.admin.open({ classes: [c9] })).json.classes.map((c) => c.shown), [false]);
  assert.equal(await sees(c9), true, "once it's their own class, they aren't viewing it");
  // a teacher with two classes, taught together
  await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c7, t.data.a.teacher.id]);
  const both = await p.teacher.open({ classes: [c8, c7] });
  assert.deepEqual(both.json.classes.map((c) => c.name), ["7Y1", "8X2"]);
  for (const cls of [c8, c7]) for (const what of ["here", "doing", "blocked", "class"]) assert.equal(await p.teacher.read(`${school}/live/${cls}/MA-Y8-U1-L1/${what}`), true);
  assert.deepEqual((await p.teacher.api("/live/classes")).json.classes.map((c) => [c.name, c.own]), [["7Y1", true], ["8X2", true]]);
});
