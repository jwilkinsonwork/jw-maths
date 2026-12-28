// The teacher's controls (build step 5, part 3b): the pages' own live code (public/live.js) for a teacher and their students,
// against the live database's rules and the real server. Who may use each control is tried against the rules themselves in
// live_rules.test.js. Timings are shortened, and shown answers are tried at their real times of day on a school day to come.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import * as firebase from "firebase/database";
import { start, liveDb } from "./harness.js";
import { peopleOf, pagesOf, closeBrowsers, until, rest } from "./live_people.js";
import { joinLive } from "../public/live.js";
import { studentsOf, alertsOf, answeredOf, locksOf, shownOf, isLocked, viewersOf, inLesson, LOCK, GO, PAD } from "../public/liveClass.js";
import { dayOf, endOfSchoolDay, inSchoolHours } from "../src/london.js";
import { removeMarked } from "../src/live.js";

let t, p, c8, c7, join, shift = 0;
const open = [];
before(async () => {
  t = await start({ now: () => Date.now() + shift });
  const { a, b } = t.data, is = peopleOf(t);
  c8 = a.classes.c8.id; c7 = a.classes.c7.id;
  const second = (await t.admin.query("insert into staff (school_id, name, role) values ('testa', 'Test Teacher A2', 'teacher') returning *")).rows[0];
  await t.admin.query("delete from class_staff where school_id = 'testa' and staff_id = $1", [a.admin.id]); // the admin teaches nobody
  // the teacher has 8X2 and 7Y1. The second teacher shares 8X2
  for (const [cls, who] of [[c7, a.teacher.id], [c8, second.id]]) await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2) on conflict do nothing", [cls, who]);
  // a third student for 7Y1, so that both classes can have 3 in a lesson
  await t.admin.query("insert into students (id, school_id, name) values ('satest009', 'testa', 'Test Ivy') on conflict (id) do nothing");
  await t.admin.query("insert into student_codes (school_id, student_id, sign_in_code, parent_code) values ('testa', 'satest009', 'acode009xx', 'aprnt009xx') on conflict do nothing");
  await t.admin.query("insert into enrolments (school_id, student_id, class_id, from_at) select 'testa', 'satest009', $1, now() where not exists (select 1 from enrolments where student_id = 'satest009' and until_at is null)", [c7]);
  p = { ada: await is.student("acode001xx"), bram: await is.student("acode002xx"), cal: await is.student("acode003xx"),
    gia: await is.student("acode007xx"), hal: await is.student("acode008xx"), ivy: await is.student("acode009xx"), kai: await is.student("bcode001xx"),
    teacher: await is.staff(a.teacher), second: await is.staff(second), head: await is.staff(a.admin), leader: await is.staff(a.leader), teacherB: await is.staff(b.teacher, "testb") };
  await p.head.api("/live/settings/change", { values: { leaderWalk: true } });
  join = pagesOf({ p, open, joinLive, firebase, shift: () => shift });
});
afterEach(async () => { shift = 0; for (const l of open.splice(0)) await l.leave(); await liveDb.ref("schools").set(null); await t.admin.query("delete from live_passes"); });
after(async () => { await closeBrowsers(); if (t) await t.stop(); });

const at = (cls, what = "") => `schools/testa/${dayOf(Date.now() + shift)}/live/${cls}/MA-Y8-U1-L1${what && `/${what}`}`;
const value = async (path) => (await liveDb.ref(path).get()).val();
const doing = (more) => ({ vis: "visible", focus: true, idle: 0, sec: "Practice", r: "0", w: "0", np: {}, help: null, ...more });
const student = (who, more = {}) => join(who, { doing: doing(), ...more });
const staff = async (who, ...classes) => { const l = await join(who, classes.length ? { classes } : {}); await until(() => l.last("class", classes[0]), `${who} is in`); return l; };
const sees = (l, cls = c8) => l.last("class", cls).value;
const is = (l, locked, what) => until(() => (l.last("lock") ?? false) === locked, what);
const storage = () => { const m = new Map(); return { read: (k) => m.get(k), write: (k, v) => m.set(k, v), m }; };
const settled = () => rest(150);

// ---------- the lock ----------

test("lock: every screen in the class and no other's, a student who opens the lesson later, and one who refreshes; then unlocked", async () => {
  const [ada, gia, kai, teacher] = [await student("ada"), await student("gia"), await student("kai"), await staff("teacher", c8)];
  await teacher.lock(true);
  await is(ada, true, "Ada's screen locks");
  await until(() => locksOf(sees(teacher), teacher.now()).on, "the teacher's screen says so");
  assert.ok(Math.abs(locksOf(sees(teacher), teacher.now()).since - teacher.now()) < 5000, "and since when");
  const [late, again] = [await student("bram"), await student("ada")];
  await is(late, true, "Bram opens it later"); await is(again, true, "Ada refreshes: no way round it");
  await settled();
  assert.deepEqual([gia.count("lock"), kai.count("lock")], [0, 0], "nothing for 7Y1, or for the other school's 8X2");
  await teacher.lock(false);
  for (const l of [ada, late, again]) await is(l, false, "unlocked");
  assert.equal(await value(at(c8, "class/lock")), null);
});

test("lock: both classes when both are picked, for a lesson taught together", async () => {
  const [ada, gia, teacher] = [await student("ada"), await student("gia"), await staff("teacher", c8, c7)];
  await until(() => teacher.last("class", c7), "both in");
  await teacher.lock(true);
  await is(ada, true, "8X2"); await is(gia, true, "7Y1");
  await teacher.lock(false, { cls: c7 });
  await is(gia, false, "7Y1 only"); await settled();
  assert.equal(ada.last("lock"), true);
});

test("lock: one student on their own, one left unlocked while the class is locked, and starting afresh with the whole class", async () => {
  const [ada, bram, teacher] = [await student("ada"), await student("bram"), await staff("teacher", c8)], one = (who) => ({ cls: c8, student: who });
  const locks = () => { const { on, locked, unlocked } = locksOf(sees(teacher), teacher.now()); return [on, locked, unlocked]; };
  await teacher.lock(true, one("satest001"));
  await is(ada, true, "Ada only"); await settled();
  assert.deepEqual([bram.count("lock"), locks()], [0, [false, ["satest001"], []]]);
  assert.doesNotMatch(JSON.stringify(bram.said), /satest001/, "Bram's page isn't told about Ada");
  await teacher.lock(true);
  await is(bram, true, "the class"); await settled();
  assert.deepEqual(locks(), [true, [], []], "Ada is locked with everyone, not on her own");
  await teacher.lock(false, one("satest001"));
  await is(ada, false, "Ada carries on"); await settled();
  assert.deepEqual([bram.last("lock"), locks()], [true, [true, [], ["satest001"]]]);
  await teacher.lock(true, one("satest001"));
  await is(ada, true, "back with everyone"); await settled();
  assert.deepEqual(locks(), [true, [], []]);
  await teacher.lock(false, one("satest001")); await is(ada, false, "carries on again"); await settled();
  await teacher.lock(true); await is(ada, true, "locking the class again starts afresh");
  await teacher.lock(false); await is(ada, false, "and so does unlocking it"); await is(bram, false, "Bram too");
});

test("lock: pressed and unlocked again straight away, before the screen has caught up", async () => {
  const [ada, teacher] = [await student("ada"), await join("teacher", { classes: [c8], times: { redraw: 400, keep: 30 } })];
  await until(() => teacher.last("class", c8), "in");
  await teacher.lock(true); await rest(100);
  assert.equal(locksOf(sees(teacher), teacher.now()).on, false, "(the screen hasn't been told yet)");
  const was = await value(at(c8, "class/lock/at"));
  await until(async () => (await value(at(c8, "class/lock/at"))) > was, "but it's being kept going");
  await teacher.lock(false); await is(ada, false, "unlocked");
  await teacher.lock(true); await teacher.lock(false); await settled();
  assert.equal(await value(at(c8, "class/lock")), null);
});

test("lock: the teacher's page keeps it going; when that page closes it ends by itself, on every student's page", async () => {
  const ada = await student("ada"), teacher = await join("teacher", { classes: [c8], times: { keep: 60 } });
  await until(() => teacher.last("class", c8), "in");
  await teacher.lock(true); await is(ada, true, "locked");
  const first = await value(at(c8, "class/lock"));
  await until(async () => (await value(at(c8, "class/lock/at"))) > first.at, "kept going");
  assert.equal(await value(at(c8, "class/lock/since")), first.since, "since the same time");
  await teacher.leave();
  await settled();
  const last = await value(at(c8, "class/lock/at"));
  await rest(200);
  assert.equal(await value(at(c8, "class/lock/at")), last, "nobody is keeping it going now");
  assert.equal(ada.last("lock"), true, "it lasts a while longer");
  assert.equal(LOCK, 150_000, "2½ minutes, as today");
  await liveDb.ref(at(c8, "class/lock/at")).set(Date.now() - LOCK + 300);
  await settled();
  assert.equal(ada.last("lock"), true);
  await is(ada, false, "then it ends");
});

test("lock: changing class. The first class stays locked and the screen keeps saying so, even after a refresh; the new one isn't locked", async () => {
  const kept = storage(), [ada, gia] = [await student("ada"), await student("gia")];
  const go = async (classes) => { const l = await join("teacher", { classes, kept, times: { keep: 60 } }); await until(() => l.last("class", classes[0]), "in"); return l; };
  let teacher = await go([c8]);
  await teacher.lock(true); await is(ada, true, "8X2 is locked");
  const { since } = await value(at(c8, "class/lock"));
  await teacher.pick([c7]);
  const still = [{ id: c8, name: "8X2", since, locked: [] }];
  await until(() => teacher.last("still-locked")?.length, "the screen says 8X2 is still locked");
  assert.deepEqual(teacher.last("still-locked"), still);
  const goes = async () => { const was = await value(at(c8, "class/lock/at")); await until(async () => (await value(at(c8, "class/lock/at"))) > was, "8X2's lock is kept going"); };
  await goes();
  await until(() => teacher.last("class", c7), "looking at 7Y1");
  assert.deepEqual([gia.count("lock"), locksOf(sees(teacher, c7), teacher.now()).on, ada.last("lock")], [0, false, true]);
  assert.equal(await value(at(c8, "screen")), null, "8X2 has no live screen open any more");
  await assert.rejects(teacher.bring({ sec: "p1", lab: "L.O.1" }, c8), /isn't picked/, "the lock is all that's left there");
  await teacher.leave();
  teacher = await go([c7]); // a refresh
  await until(() => teacher.last("still-locked")?.length, "it still says so after a refresh");
  await goes();
  await teacher.lock(false, { cls: c8 });
  await is(ada, false, "unlocked from there");
  await until(() => teacher.last("still-locked").length === 0, "and the screen stops saying so");
  assert.deepEqual(kept.read("locked"), []);
  // back on 8X2, locked again, then to both: it's picked, so it isn't listed as left behind
  await teacher.pick([c8]); await until(() => teacher.said.at(-1)[1]?.cls === c8, "8X2"); await teacher.lock(true);
  await teacher.pick([c8, c7]); await until(() => locksOf(teacher.last("class", c8)?.value, teacher.now()).on, "8X2, locked"); await settled();
  assert.deepEqual([teacher.last("still-locked"), gia.count("lock")], [[], 0]);
});

test("lock: two teachers with one class. Both screens show it, and either can unlock it for good", async () => {
  const ada = await student("ada"), one = await join("teacher", { classes: [c8], times: { keep: 60 } }), two = await staff("second", c8);
  await until(() => one.last("class", c8), "in");
  await one.lock(true); await is(ada, true, "locked");
  await until(() => locksOf(sees(two), two.now()).on, "the second teacher's screen says so");
  await two.lock(false); await is(ada, false, "unlocked");
  await rest(300); // the first teacher's page would have said "still locked" 5 times by now
  assert.deepEqual([ada.last("lock"), await value(at(c8, "class/lock"))], [false, null]);
});

test("lock: a teacher's page that opens while the class is locked keeps it going too, as today", async () => {
  const ada = await student("ada"), one = await staff("teacher", c8);
  await one.lock(true); await is(ada, true, "locked"); await one.leave();
  const was = await value(at(c8, "class/lock/at"));
  const again = await join("teacher", { classes: [c8], times: { keep: 60 } });
  await until(async () => (await value(at(c8, "class/lock/at"))) > was, "kept going");
  await until(() => again.last("class", c8), "in"); await again.lock(false); await is(ada, false, "and can unlock it");
});

test("lock: one that has run out isn't started again by a refresh, for a class that's picked or one that was left", async () => {
  for (const picked of [c8, c7]) {
    const kept = storage(), ada = await student("ada");
    kept.write("locked", [c8]);
    await liveDb.ref(at(c8, "class/lock")).set({ since: Date.now() - LOCK - 5000, at: Date.now() - LOCK - 5000 });
    const teacher = await join("teacher", { classes: [picked], kept, times: { keep: 40 } });
    await until(() => teacher.last("class", picked), "in"); await until(() => !kept.read("locked").length, "forgotten"); await settled();
    assert.deepEqual([ada.count("lock"), teacher.count("still-locked")], [0, 0]);
    for (const l of open.splice(0)) await l.leave();
    await liveDb.ref("schools").set(null); await t.admin.query("delete from live_passes");
  }
});

test("lock: the live database is out of reach for a moment while changing class: the first class isn't forgotten", async () => {
  const kept = storage(), ada = await student("ada"), teacher = await join("teacher", { classes: [c8], kept });
  await until(() => teacher.last("class", c8), "in"); await teacher.lock(true); await is(ada, true, "locked");
  const was = t.live.givePass;
  t.live.givePass = async (x) => { if (x.classes.includes(c8)) throw new Error("out of reach"); return was(x); };
  try { await teacher.pick([c7]); } finally { t.live.givePass = was; }
  await settled();
  assert.deepEqual(kept.read("locked"), [c8]);
});

// ---------- bring class ----------

test("bring class: everyone in the class once, not again after a refresh, and nobody in another class", async () => {
  const kept = storage(), [ada, gia, kai, teacher] = [await student("ada", { kept }), await student("gia"), await student("kai"), await staff("teacher", c8)];
  await teacher.bring({ sec: "practice", lab: "Practice" });
  await until(() => ada.last("go"), "taken there");
  assert.deepEqual(ada.last("go"), { sec: "practice", q: "", lab: "Practice" });
  await ada.leave();
  const again = await student("ada", { kept }), bram = await student("bram");
  await until(() => bram.last("go"), "Bram opens it a moment later: he's taken there too, as today");
  await settled();
  assert.deepEqual([again.count("go"), ada.count("go"), gia.count("go"), kai.count("go")], [0, 1, 0, 0]);
  await teacher.bring({ q: "tp-gold-1", lab: "Gold Q1" });
  await until(() => again.last("go")?.q === "tp-gold-1", "a second time, to a question");
  await liveDb.ref(at(c8, "class/go/at")).set(Date.now() - GO - 1000);
  const late = await student("bram"); await until(() => late.last("connected"), "in"); await settled();
  assert.deepEqual([late.count("go"), GO], [0, 90_000], "not after 90 seconds");
});

// ---------- shown answers ----------

const HOUR = 36e5, MIN = 6e4;
// moves the test's clock to a time on the next such day (3: Wednesday, 6: Saturday), which is always still to come
function clockTo(time, weekday = 3) {
  let d = Date.now() + 24 * HOUR;
  while (new Date(`${dayOf(d)}T12:00:00Z`).getUTCDay() !== weekday) d += 24 * HOUR;
  const noon = Date.parse(`${dayOf(d)}T12:00:00Z`), [h, m] = time.split(":").map(Number);
  const off = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", hourCycle: "h23" }).format(noon)) - 12;
  shift = noon + (h - 12 - off) * HOUR + m * MIN - Date.now();
}
const SHOWN = { mcRev: { q3: 1 } }; // what a page that was shown Q3's answer keeps in the student's saved work
// what a page shows: today's page starts from its saved work, then does what it's told
const answersOn = (l, savedWork = {}) => Object.keys(l.said.filter(([w]) => w === "shown").reduce((_, [, x]) => x, savedWork.mcRev || {}));

test("J's two cases: 8X2 is shown Q3's answer at 9:10. 8X1 does the lesson at 1pm and doesn't see it; an 8X2 student at 7pm doesn't either", async () => {
  // (7Y1 stands in for 8X1: the same teacher's other class, doing the same lesson)
  clockTo("09:10");
  const ada = await student("ada"), other = await student("gia"), teacher = await staff("teacher", c8);
  await teacher.show("q3");
  await until(() => answersOn(ada).includes("q3"), "8X2 sees it at 9:10");
  await settled();
  assert.deepEqual(answersOn(other), [], "a student in the other class with the lesson open at the time doesn't");
  const { until: ends } = await value(at(c8, "class/shown/q3"));
  assert.equal(ends, opened(teacher).ends);
  assert.equal(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", timeStyle: "short" }).format(ends), "15:30", "it's shown until the end of the school day");
  for (const l of open.splice(0)) await l.leave();

  clockTo("13:00");
  const [gia, teacher1, bram] = [await student("gia"), await staff("teacher", c7), await student("bram")];
  await until(() => gia.last("connected"), "in"); await settled();
  assert.deepEqual([answersOn(gia), shownOf(sees(teacher1, c7).class, teacher1.now())], [[], {}], "1pm: the other class doesn't see it, and its teacher's screen says it isn't shown");
  await until(() => answersOn(bram).includes("q3"), "1pm: 8X2 still does");
  assert.equal(await p.gia.read(at(c8, "class/shown")), false, "nor can a changed page in the other class read it");
  for (const l of open.splice(0)) await l.leave();

  clockTo("19:00");
  const evening = await student("ada");
  await until(() => evening.last("connected"), "in"); await settled();
  assert.ok(await value(at(c8, "class/shown/q3")), "(it isn't cleared until midnight)");
  assert.deepEqual([answersOn(evening), answersOn(evening, SHOWN)], [[], []], "7pm: not from the live lesson, and not from their own saved work");
});
const opened = (l) => l.last("open").live;

test("a shown answer goes from an open page at the moment school ends, or when the teacher hides it", async () => {
  clockTo("15:30"); shift -= 1500;
  const ada = await student("ada"), teacher = await staff("teacher", c8);
  await teacher.show("q3"); await teacher.show("Lq4"); await teacher.show("Wwd0-1");
  await until(() => answersOn(ada).length === 3, "all three, by the names today's page gives them");
  await teacher.show("Lq4", false);
  await until(() => answersOn(ada).join() === "Wwd0-1,q3" || answersOn(ada).join() === "q3,Wwd0-1", "one hidden again");
  await until(() => answersOn(ada).length === 0, "15:30: gone, with the page still open");
  assert.deepEqual(shownOf(sees(teacher).class, teacher.now()), {}, "on the teacher's screen too");
});

for (const [when, weekday, holiday] of [["16:00", 3], ["11:00", 6], ["11:00", 3, true]]) {
  test(`shown at ${when} ${holiday ? "in a holiday" : weekday === 6 ? "on a Saturday" : "after school"}: that class sees it that evening, until it's hidden or midnight; another class doesn't`, async () => {
    clockTo(when, weekday);
    const day = dayOf(Date.now() + shift);
    if (holiday) await t.admin.query("insert into settings (school_id, scope, key, value) values ('testa', 'school', 'holidays', $1)", [JSON.stringify([{ from: day, to: day }])]);
    const teacher = await staff("teacher", c8), midnight = opened(teacher).until;
    assert.equal(opened(teacher).ends, null, "no end of school to come");
    await teacher.show("q3");
    assert.equal(await value(at(c8, "class/shown/q3/until")), midnight);
    clockTo("19:00", weekday);
    const [ada, gia] = [await student("ada"), await student("gia")];
    await until(() => answersOn(ada).includes("q3"), "7pm: 8X2 sees it"); await settled();
    assert.deepEqual(answersOn(gia), []);
    await teacher.show("q3", false);
    await until(() => !answersOn(ada).length, "until it's hidden");
    if (holiday) await t.admin.query("delete from settings where key = 'holidays'");
  });
}

test("a teacher's page open since the school day shows an answer after it: until midnight, by itself", async () => {
  clockTo("14:00");
  const teacher = await staff("teacher", c8), { ends, until: midnight } = opened(teacher);
  assert.ok(ends < midnight);
  await liveDb.ref(`schools/testa/${dayOf(Date.now() + shift)}/pass/${p.teacher.uid}/ends`).set(Date.now() - 1000); // the live database's clock is past it now
  clockTo("16:00");
  await teacher.show("q3");
  assert.equal(await value(at(c8, "class/shown/q3/until")), midnight);
});

// ---------- which class? (J, 26 Dec 2026) ----------

const MORE = { lock: (l, cls) => l.lock(true, cls ? { cls } : {}), bring: (l, cls) => l.bring({ sec: "p1", lab: "L.O.1" }, cls), show: (l, cls) => l.show("q3", true, cls) };
const got = (l) => ({ lock: l.last("lock") === true, bring: l.count("go") > 0, show: answersOn(l).includes("q3") });
const NOTHING = { lock: false, bring: false, show: false };
const both = async (more = {}) => { const l = await join("teacher", more); await until(() => l.last("class", c8) && l.last("class", c7), "both their classes"); return l; };
// these students open the lesson: all in, and on the teacher's screen if it's one that shows students
const opens = async (...who) => { const all = []; for (const x of who) all.push(await student(x)); for (const l of all) await until(() => l.last("connected"), "in"); return all; };
const count = (l, cls, n) => until(() => !("here" in sees(l, cls)) || inLesson(sees(l, cls), l.now()) === n, `${n} of ${cls} on the teacher's screen`);
const asks = async (teacher, classes = [{ id: c7, name: "7Y1" }, { id: c8, name: "8X2" }], controls = MORE) => {
  for (const [what, go] of Object.entries(controls)) await assert.rejects(go(teacher), (e) => { assert.deepEqual([e.why, e.classes], ["pick", classes]); return true; }, what);
};
const nothingSent = async (...classes) => { await settled(); for (const cls of classes) assert.equal(await value(at(cls, "class")), null); };

for (const view of [true, false]) {
  const from = view ? "from a live screen" : "from the lesson's own buttons";

  test(`J's case: one 8X1 student has the lesson open at home, and the teacher presses Lock before 8X2 log in. It asks which class, and the 8X1 student isn't locked. The same for showing an answer and bring class (${from})`, async () => {
    await t.admin.query("update classes set name = '8X1' where id = $1", [c7]); // the teacher's other class, called 8X1 for this one
    try {
      const [home] = await opens("gia"), teacher = await both({ view });
      await count(teacher, c7, 1);
      const classes = [{ id: c7, name: "8X1" }, { id: c8, name: "8X2" }];
      assert.deepEqual(teacher.opened().classes.map(({ id, name }) => ({ id, name })), classes);
      await asks(teacher, classes, { lock: MORE.lock });
      await nothingSent(c7, c8);
      assert.equal(home.count("lock"), 0, "the student at home isn't locked");
      await asks(teacher, classes, { show: MORE.show, bring: MORE.bring });
      await nothingSent(c7, c8);
      assert.deepEqual([got(home), teacher.count("not-sent")], [NOTHING, 0], "nor shown the answer, nor moved");
      // the teacher answers 8X2, who aren't in yet: it's waiting for them when they log in
      for (const go of Object.values(MORE)) await go(teacher, c8);
      const [ada] = await opens("ada");
      await until(() => Object.values(got(ada)).every(Boolean), "8X2 log in: locked, brought there and shown the answer"); await settled();
      assert.deepEqual(got(home), NOTHING, "and still nothing for the student at home");
      await nothingSent(c7);
    } finally { await t.admin.query("update classes set name = '7Y1' where id = $1", [c7]); }
  });

  test(`none picked, and two classes with 3 or more in the lesson: every control asks which class, and goes only there (${from})`, async () => {
    const [ada, , , gia] = await opens("ada", "bram", "cal", "gia", "hal", "ivy"), teacher = await both({ view });
    await count(teacher, c8, 3); await count(teacher, c7, 3);
    await asks(teacher);
    await nothingSent(c7, c8);
    assert.equal(teacher.count("not-sent"), 0, "it's a question, not a failure");
    for (const go of Object.values(MORE)) await go(teacher, c8);
    await until(() => Object.values(got(ada)).every(Boolean), "8X2 gets all three"); await settled();
    assert.deepEqual(got(gia), NOTHING, "7Y1 gets nothing"); await nothingSent(c7);
    // taking them back: they're only on in 8X2, so there's nothing to ask
    await teacher.lock(false); await teacher.show("q3", false);
    await is(ada, false, "unlocked"); await until(() => !answersOn(ada).length, "hidden");
    // on in both: which one?
    await teacher.lock(true, { cls: [c8, c7] }); await is(gia, true, "both"); await teacher.show("q3", true, [c8, c7]);
    await asks(teacher, undefined, { unlock: (l) => l.lock(false), hide: (l) => l.show("q3", false) });
    await teacher.lock(false, { cls: c7 }); await is(gia, false, "7Y1 only"); await settled();
    assert.equal(ada.last("lock"), true);
  });

  test(`none picked, and one class with 3 in the lesson: every control goes to it without asking, and not to the two in the other class (${from})`, async () => {
    const [ada, bram, cal, gia, hal] = await opens("ada", "bram", "cal", "gia", "hal"), teacher = await both({ view });
    await count(teacher, c8, 3); await count(teacher, c7, 2);
    for (const go of Object.values(MORE)) await go(teacher);
    for (const l of [ada, bram, cal]) await until(() => Object.values(got(l)).every(Boolean), "8X2 gets all three");
    await settled();
    for (const l of [gia, hal]) assert.deepEqual(got(l), NOTHING);
    await nothingSent(c7);
    // a third opens it in the other class straight afterwards: nothing was left waiting for them, and now it asks
    const [ivy] = await opens("ivy"); await count(teacher, c7, 3); await settled();
    assert.deepEqual(got(ivy), NOTHING);
    await asks(teacher, undefined, { bring: MORE.bring });
  });

  test(`none picked, and only two in the lesson: it asks. When a third joins, it goes to them (${from})`, async () => {
    const [ada] = await opens("ada", "bram"), teacher = await both({ view });
    await count(teacher, c8, 2);
    await asks(teacher);
    await nothingSent(c7, c8);
    await opens("cal"); await count(teacher, c8, 3);
    await teacher.lock(true); await is(ada, true, "locked");
    assert.equal(await value(at(c7, "class")), null);
  });
}

test("unlocking with no class picked: the one that's locked, whoever is in; if both are, the one with 3 in the lesson, or it asks", async () => {
  const teacher = await both(), locked = async () => [!!await value(at(c8, "class/lock")), !!await value(at(c7, "class/lock"))];
  await teacher.lock(true, { cls: c7 });
  await teacher.lock(false); assert.deepEqual(await locked(), [false, false], "7Y1 only, with nobody in yet");
  await teacher.lock(true, { cls: [c7, c8] });
  await asks(teacher, undefined, { unlock: (l) => l.lock(false) });
  await opens("ada", "bram", "cal", "gia"); await count(teacher, c8, 3); await count(teacher, c7, 1);
  await teacher.lock(false); assert.deepEqual(await locked(), [false, true], "8X2, who are in");
  await teacher.lock(false); assert.deepEqual(await locked(), [false, false], "then 7Y1, the only one still locked");
});

test("none picked, and a class that lost its wifi a moment ago: it isn't mistaken for the only one in, and the other isn't either", async () => {
  const teacher = await both(), pages = (ids, gone) => liveDb.ref().update(Object.fromEntries(ids.map((id) => [at(id < "satest007" ? c8 : c7, `here/${id}/test-page-0001`), { at: Date.now() - 60_000, ...(gone ? { gone: Date.now() - gone } : {}) }])));
  const EIGHT = ["satest001", "satest002", "satest003"], SEVEN = ["satest007", "satest008", "satest009"];
  await pages(EIGHT, 10_000); await until(() => inLesson(sees(teacher), teacher.now(), true) === 3, "8X2 dropped out 10 seconds ago");
  await asks(teacher, undefined, { lock: MORE.lock });
  await pages(SEVEN); await count(teacher, c7, 3);
  await asks(teacher, undefined, { lock: MORE.lock });
  await pages(EIGHT, 50_000); await until(() => inLesson(sees(teacher), teacher.now(), true) === 0, "8X2 have been gone nearly a minute");
  await teacher.lock(true);
  assert.deepEqual([!!await value(at(c7, "class/lock")), await value(at(c8, "class"))], [true, null], "so it's for 7Y1");
});

test("none picked and none live: nothing is sent, and the teacher is told. A teacher with one class is never asked, and can lock it before anyone's in", async () => {
  const teacher = await both();
  for (const [what, go] of Object.entries(MORE)) {
    await assert.rejects(go(teacher), /^Error: nobody$/, what);
    assert.deepEqual([teacher.last("not-sent").what, teacher.last("not-sent").why], [what, "nobody"]);
  }
  assert.equal(teacher.last("not-sent").say, "Showing that answer didn't go through. None of your classes has this lesson open. Pick a class first.");
  await nothingSent(c7, c8);
  const second = await join("second"); // teaches 8X2 only
  await until(() => second.last("class", c8), "in");
  for (const go of Object.values(MORE)) await go(second);
  const ada = await student("ada"); await is(ada, true, "locked when they open it"); await until(() => answersOn(ada).includes("q3"), "and shown");
});

test("how many are in the lesson: each student once, connected or Live blocked. Not those who've left, unless it was a moment ago and that's what's asked", () => {
  const now = Date.now(), page = (gone) => ({ at: now - 9e5, ...(gone ? { gone: now - gone } : {}) }), blocked = (ago, gone) => ({ at: now - ago, ...(gone ? { gone: now - gone } : {}) });
  for (const [value, n, lately, what] of [
    [null, 0, 0, "nobody has opened it"],
    [{ here: { a: { p1: page() }, b: { p1: page() }, c: { p1: page(5000) } } }, 2, 3, "one lost the wifi 5 seconds ago"],
    [{ here: { a: { p1: page(60_000) } } }, 0, 0, "left a minute ago"],
    [{ here: { a: { p1: page(9e5), p2: page() } } }, 1, 1, "a second page is still open"],
    [{ here: { a: { p1: page(), p2: page() }, b: { p1: page() } }, blocked: { a: blocked(6e5), c: blocked(6e5) } }, 3, 3, "two pages, or blocked on another device, is still one student"],
    [{ blocked: { a: blocked(6e5, 5e5), b: blocked(4 * 3600e3) } }, 0, 0, "blocked, and left or not heard of for hours"]]) assert.deepEqual([inLesson(value, now), inLesson(value, now, true)], [n, lately], what);
});

test("when school ends: every weekday's own time, none at a weekend or in a holiday, and none once it has gone", () => {
  const hours = { 1: ["08:30", "15:30"], 2: ["08:30", "15:30"], 3: ["08:30", "14:15"], 4: [], 5: ["08:30", "15:30"] }, ends = (x, holidays) => { const e = endOfSchoolDay(Date.parse(x), hours, holidays); return e && new Date(e).toISOString().slice(0, 16); };
  assert.equal(ends("2027-01-11T09:10:00Z"), "2027-01-11T15:30");
  assert.equal(ends("2027-01-11T07:00:00Z"), "2027-01-11T15:30", "before school starts");
  assert.equal(ends("2027-06-14T09:10:00Z"), "2027-06-14T14:30", "summer time");
  assert.equal(ends("2027-06-13T23:30:00Z"), "2027-06-14T14:30", "half past midnight in London, still the day before by UTC");
  assert.equal(ends("2027-01-13T09:10:00Z"), "2027-01-13T14:15", "a short Wednesday");
  for (const x of ["2027-01-11T15:30:00Z", "2027-01-11T19:00:00Z", "2027-01-14T09:10:00Z", "2027-01-16T09:10:00Z", "2027-01-17T09:10:00Z"]) assert.equal(ends(x), null, x);
  assert.equal(ends("2027-01-11T09:10:00Z", [{ from: "2027-01-04", to: "2027-01-11" }]), null, "the last day of a holiday");
  assert.equal(ends("2027-01-12T09:10:00Z", [{ from: "2027-01-04", to: "2027-01-11" }]), "2027-01-12T15:30");
  for (let x = Date.parse("2027-01-01T00:10:00Z"); x < Date.parse("2028-01-01T00:00:00Z"); x += 47 * MIN) { // it ends exactly when school hours do
    const e = endOfSchoolDay(x, hours);
    if (inSchoolHours(x, hours)) assert.ok(e && inSchoolHours(e - 1, hours) && !inSchoolHours(e, hours) && dayOf(e) === dayOf(x), new Date(x).toISOString());
  }
});

// ---------- one student ----------

test("On my way: only that student is told, once; the alert goes from both teachers' screens, and asking again is a new alert", async () => {
  const d = doing({ help: { q: "Practice · Q2", at: Date.now(), k: "tp-gold-1" } }), ada = await join("ada", { doing: d }), bram = await join("bram", { doing: doing({ help: { q: "Q9", at: Date.now() } }) });
  const [one, two] = [await staff("teacher", c8), await staff("second", c8)];
  const alerts = (l) => alertsOf(studentsOf(l.opened().classes[0], sees(l), l.now()), l.opened().classes, { answered: answeredOf(sees(l)) }).filter((a) => a.kind === "help");
  await until(() => alerts(one).length === 2 && alerts(two).length === 2, "both ask");
  await one.onMyWay(alerts(one).find((a) => a.student.id === "satest001"));
  await until(() => ada.count("seen"), "Ada is told");
  for (const l of [one, two]) await until(() => alerts(l).map((a) => a.student.id).join() === "satest002", "only Bram's is left");
  ada.changed(); await settled();
  assert.deepEqual([ada.count("seen"), bram.count("seen")], [1, 0]);
  assert.doesNotMatch(JSON.stringify(bram.said), /satest001/);
  d.help = { q: "Practice · Q5", at: Date.now() + 20_000 }; ada.changed();
  await until(() => alerts(two).some((a) => a.q === "Practice · Q5"), "a new request is a new alert");
  assert.equal(ada.count("seen"), 1);
});

test("On my way, pressed while the student's page was away: told when it's back", async () => {
  const d = doing({ help: { q: "Q2", at: Math.floor(Date.now() / 1e4) * 1e4 } }), first = await join("ada", { doing: d }), teacher = await staff("teacher", c8);
  const [s] = await until(() => { const x = studentsOf(teacher.opened().classes[0], sees(teacher), teacher.now()); return x[0]?.help && x; }, "asked");
  await first.leave();
  await teacher.onMyWay({ student: s, at: s.help.at });
  const back = await join("ada", { doing: d });
  await until(() => back.count("seen"), "told");
});

test("opening a student's notepad on their screen: theirs only, once, and not two minutes later", async () => {
  const kept = storage(), [ada, bram, teacher] = [await student("ada", { kept }), await student("bram"), await staff("teacher", c8)];
  await teacher.openTheirs({ cls: c8, student: "satest001", k: "tp-gold-1~2" });
  await until(() => ada.last("notepad"), "opened");
  assert.deepEqual(ada.last("notepad"), { k: "tp-gold-1~2" });
  const again = await student("ada", { kept }); await until(() => again.last("connected"), "a refresh"); await settled();
  assert.deepEqual([again.count("notepad"), bram.count("notepad")], [0, 0]);
  await liveDb.ref(at(c8, "to/satest002")).set({ pad: { k: "q1", at: Date.now() - PAD - 1000 } });
  const late = await student("bram"); await until(() => late.last("connected"), "in"); await settled();
  assert.deepEqual([late.count("notepad"), PAD], [0, 120_000]);
});

// ---------- the Do Now ----------

test("switching the Do Now: that class's open pages are told at once, and the change is saved even if the live database is out of reach", async () => {
  const [ada, gia, kai] = [await student("ada"), await student("gia"), await student("kai")];
  await until(() => ada.last("connected") && gia.last("connected") && kai.last("connected"), "in");
  const change = async (who, body) => p[who].api("/do-now/change", { cls: c8, lesson: "MA-Y8-U1-L1", mode: "mix", ...body });
  const r = await change("teacher");
  assert.equal(r.status, 200, JSON.stringify(r.json));
  await until(() => ada.last("do-now"), "Ada's page is told");
  assert.equal(ada.last("do-now"), r.json.made, "which one it is, as /do-now gives it");
  assert.equal((await p.ada.api("/do-now", { lesson: "MA-Y8-U1-L1" })).json.made, r.json.made);
  await settled();
  assert.deepEqual([gia.count("do-now"), kai.count("do-now"), ada.count("do-now")], [0, 0, 1]);
  assert.deepEqual([(await change("leader")).status, (await change("teacherB")).status], [403, 403]);
  await settled();
  assert.equal(ada.count("do-now"), 1, "nobody else can set it off");
  assert.ok(await value(`days/${dayOf(Date.now())}/testa`), "and it's on the list to clear tonight");
  const was = t.live.doNow; t.live.doNow = async () => { throw new Error("out of reach"); };
  try { assert.equal((await change("teacher", { mode: "spaced" })).json.mode, "spaced"); } finally { t.live.doNow = was; }
});

// ---------- who can use them ----------

test("a leader on a learning walk: every control is refused by their own page, nothing is written, and a leader who teaches the class has them", async () => {
  const ada = await student("ada", { doing: doing({ help: { q: "Q2", at: Date.now() } }) }), leader = await staff("leader", c8), was = await value(at(c8, "class"));
  const student1 = { id: "satest001", cls: c8 };
  for (const [what, go] of Object.entries({
    lock: () => leader.lock(true), unlock: () => leader.lock(false), one: () => leader.lock(true, { cls: c8, student: "satest001" }), bring: () => leader.bring({ sec: "p1", lab: "x" }), show: () => leader.show("q3"), hide: () => leader.show("q3", false),
    way: () => leader.onMyWay({ student: student1, at: Date.now() }), pad: () => leader.openTheirs({ cls: c8, student: "satest001", k: "q1" }) })) await assert.rejects(go(), /view-only/, what);
  await settled();
  assert.deepEqual([await value(at(c8, "class")), await value(at(c8, "to")), ada.count("lock") + ada.count("go") + ada.count("seen") + ada.count("notepad")], [was, null, 0]);
  // the class is locked by its teacher while the leader looks: they see it, and their page never keeps it going
  const teacher = await staff("teacher", c8); await teacher.lock(true);
  await until(() => locksOf(sees(leader), leader.now()).on, "the leader sees it's locked");
  await leader.leave();
  await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c8, p.leader.id]);
  try { const own = await staff("leader", c8, c7); await own.lock(false); await is(ada, false, "the class they teach"); await settled(); assert.equal(await value(at(c7, "class")), null, "and not the one they're only looking at"); }
  finally { await t.admin.query("delete from class_staff where staff_id = $1", [p.leader.id]); }
});

test("the school admin in a class they don't teach: every control works, and they stay shown as viewing for as long as a lock of theirs is on", async () => {
  const [ada, head, teacher] = [await student("ada"), await staff("head", c8), await staff("teacher", c8)];
  const shown = () => viewersOf(sees(teacher), teacher.opened().viewers).length;
  await head.lock(true); await is(ada, true, "lock");
  await head.bring({ sec: "p1", lab: "L.O.1" }); await until(() => ada.last("go"), "bring class");
  await head.show("q3"); await until(() => answersOn(ada).includes("q3"), "show an answer");
  await head.openTheirs({ cls: c8, student: "satest001", k: "q1" }); await until(() => ada.last("notepad"), "open their notepad");
  await until(shown, "shown as viewing");
  await head.pick([c7]);
  await until(() => head.last("still-locked")?.length, "8X2 is still locked"); await until(shown, "and they're still shown there"); await settled();
  assert.ok(shown());
  await head.lock(false, { cls: c8 }); await is(ada, false, "unlocked");
  await until(() => !shown(), "and no longer shown there");
});

test("the lesson's own buttons (view: false): the controls work, no live screen is said to be open, and nothing about students is downloaded", async () => {
  const ada = await student("ada", { doing: doing({ sec: "Explore" }) }), slides = await join("teacher", { classes: [c8], view: false });
  await until(() => slides.last("class", c8), "in");
  await slides.lock(true); await is(ada, true, "locked");
  await slides.show("q3"); await until(() => answersOn(ada).includes("q3"), "shown");
  assert.deepEqual([await value(at(c8, "screen")), Object.keys(sees(slides)).sort()], [null, ["boards", "class", "to"]]); // boards: only which are open, for "Back to the board"
  assert.doesNotMatch(JSON.stringify(slides.said), /Explore/);
  // the school admin, in a class they don't teach: shown as viewing all the same
  const [head, teacher] = [await join("head", { classes: [c8], view: false }), await staff("teacher", c8)];
  await until(() => viewersOf(sees(teacher), teacher.opened().viewers).length, "shown as viewing");
  await until(() => head.last("class", c8), "in"); await head.lock(false); await is(ada, false, "unlocked");
});

const TRY = "didn't go through. Check the internet connection and try again.";
test("a teacher whose own page is offline: every control fails there and then with a message, and isn't sent later", async () => {
  const ada = await student("ada"), teacher = await staff("teacher", c8);
  firebase.goOffline(teacher.b.db);
  await until(() => teacher.last("connected") === false, "lost");
  for (const [go, words] of [[() => teacher.lock(true), "The lock"], [() => teacher.lock(false), "The unlock"], [() => teacher.bring({ sec: "p1", lab: "x" }), "Bring class"], [() => teacher.show("q3"), "Showing that answer"], [() => teacher.show("q3", false), "Hiding that answer"],
    [() => teacher.show("Lq3"), "Locking the answers"], [() => teacher.onMyWay({ student: { id: "satest001", cls: c8 }, at: Date.now() }), "“On my way”"], [() => teacher.openTheirs({ cls: c8, student: "satest001", k: "q1" }), "Opening that notepad"]]) {
    const pressed = Date.now();
    await assert.rejects(go(), /^Error: not-connected$/);
    assert.ok(Date.now() - pressed < 200, "straight away");
    assert.equal(teacher.last("not-sent").say, `${words} ${TRY}`);
  }
  assert.equal(teacher.count("not-sent"), 8, "once each");
  firebase.goOnline(teacher.b.db);
  await until(() => teacher.last("connected") === true, "back"); await settled();
  assert.deepEqual([await value(at(c8, "class")), await value(at(c8, "to")), ada.count("lock"), ada.count("go")], [null, null, 0, 0]);
  await teacher.lock(true); await is(ada, true, "and works again");
  assert.equal(teacher.count("not-sent"), 8);
});

test("the wifi goes at the very moment they press: the teacher is told, their screen goes back, and it's never sent late", async () => {
  // Firebase keeps what it couldn't send and sends it when the connection is back. The live database refuses it by then
  const lost = (r, updates) => { if (lost.on) firebase.goOffline(lost.on); return firebase.update(r, updates); };
  const page = async (who) => { const l = await join(who, { classes: [c8], times: { sending: 500 }, more: { update: lost } }); await until(() => l.last("class", c8), "in"); return l; };
  const ada = await student("ada"), second = await staff("second", c8);
  await second.lock(true); await second.show("q1"); await is(ada, true, "locked by the other teacher");
  const teacher = await page("teacher"), locked = () => locksOf(sees(teacher), teacher.now()).on;
  await until(locked, "both screens say so");
  const told = ada.said.length;
  lost.on = teacher.b.db;
  await Promise.all([teacher.lock(false), teacher.show("q1", false), teacher.show("q3"), teacher.bring({ sec: "p1", lab: "x" })].map((x) => assert.rejects(x, /^Error: not-connected$/)));
  await settled();
  assert.deepEqual(teacher.said.filter(([w]) => w === "not-sent").map(([, x]) => x.what).sort(), ["bring", "hide", "show", "unlock"]);
  assert.deepEqual([locked(), Object.keys(shownOf(sees(teacher).class, teacher.now()))], [true, ["q1"]], "their screen shows what's true, not what they pressed");
  await rest(6500);
  lost.on = null; firebase.goOnline(teacher.b.db);
  await until(() => teacher.last("connected") === true, "back"); await rest(500);
  assert.equal(ada.said.slice(told).filter(([w]) => ["lock", "shown", "go"].includes(w)).length, 0, "nothing reaches the class");
  assert.deepEqual([locked(), Object.keys((await value(at(c8, "class"))).shown), (await value(at(c8, "class"))).go ?? null], [true, ["q1"], null]);
  await teacher.lock(false); await is(ada, false, "pressed again, it works");
  await until(() => !locked(), "and the screen says so");
});

test("a lock that ended by itself while the teacher's laptop was shut stays ended when it's opened again", async () => {
  // a shut laptop hears nothing: its page wakes up later with everything as it was, and its every-minute job runs at once. So only
  // this page's clock is moved on. (The live database's isn't, so neither is when the page says it pressed something)
  let wake, asleep = 0;
  const more = { update: (r, x) => firebase.update(r, Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k.includes("/pressed/") ? v - asleep : v]))),
    onValue: (r, tell, lost) => { if (!String(r).endsWith("/.info/serverTimeOffset")) return firebase.onValue(r, tell, lost); wake = (ms) => { asleep = ms; tell({ val: () => ms }); }; return firebase.onValue(r, tell, lost); } };
  const kept = storage(), ada = await student("ada", { times: { heartbeat: 60_000 } }); // nothing from her to stir the teacher's page first
  const teacher = await join("teacher", { classes: [c8], kept, times: { keep: 400 }, more });
  const locks = async () => [await value(at(c8, "class/lock/at")), await value(at(c8, "to/satest002/lock/at"))];
  await until(() => teacher.last("class", c8), "in");
  await teacher.lock(true); await teacher.lock(false, { cls: c8, student: "satest002" }); await is(ada, true, "locked");
  const first = await locks();
  await until(async () => (await locks()).every((x, i) => x > first[i]), "kept going while it's open");
  const last = await locks();
  wake(LOCK + 1000);
  await rest(1000); // its every-minute job has run twice
  assert.deepEqual([await locks(), kept.read("locked")], [last, []], "it doesn't keep going a lock that has run out");
  // and what the students see: it ends, and stays ended
  await liveDb.ref(at(c8, "class/lock/at")).set(Date.now() - LOCK - 1000);
  await is(ada, false, "it ends");
  const n = ada.count("lock");
  await rest(500);
  assert.equal(ada.count("lock"), n);
  wake(0);
  await teacher.lock(true); await is(ada, true, "until they lock it again");
});

// ---------- "Live blocked": shown answers come with their next save ----------

test("a Live blocked student: the answers shown to their class come with their next save, and go again the same way. Nobody else's, and nothing for anyone who can connect", async () => {
  clockTo("10:00");
  const [ada, bram, gia, teacher] = [await student("ada", { broken: true }), await student("bram"), await student("gia", { broken: true }), await staff("teacher", c8, c7)];
  await until(() => ada.last("cant-connect") && gia.last("cant-connect") && teacher.last("class", c7), "two can't connect");
  let n = 0;
  const save = async (l, who, lesson = "MA-Y8-U1-L1") => { const r = (await p[who].api("/lesson/save", { lesson, state: JSON.stringify({ n: ++n }), whiteboard: "", version: "v1", base: 0, page: `page-${who}-0001`, seq: n })).json; l.fromSave(r); return r; };
  await teacher.show("q3", true, c8); await teacher.show("Lq4", true, c8);
  await until(() => answersOn(bram).length === 2, "Bram, who's connected, sees them at once"); await settled();
  assert.deepEqual(answersOn(ada), [], "Ada hasn't saved yet");
  await save(ada, "ada");
  assert.deepEqual(answersOn(ada).sort(), ["Lq4", "q3"], "with her next save");
  const r = await save(gia, "gia");
  assert.deepEqual([r.live.shown, answersOn(gia)], [{}, []], "Gia is in 7Y1: nothing was shown there");
  assert.equal((await save(bram, "bram")).live, undefined, "Bram gets his from the live lesson");
  await teacher.show("q3", false, c8); await save(ada, "ada");
  assert.deepEqual(answersOn(ada), ["Lq4"], "hidden: it goes with the save after that");

  // the live database out of reach from the server too: the save still works, and the page keeps what it has
  const was = t.live.shown; t.live.shown = async () => { throw new Error("out of reach"); };
  try { const s = await save(ada, "ada"); assert.deepEqual([s.ok, "shown" in s.live, !!s.live.marking], [true, false, true], "marking comes from PostgreSQL"); } finally { t.live.shown = was; }
  assert.deepEqual(answersOn(ada), ["Lq4"]);

  // after the end of the school day nothing is shown, whatever they save
  const ends = opened(teacher).ends;
  assert.ok(ends);
  clockTo("19:00"); await save(ada, "ada");
  assert.deepEqual(answersOn(ada), [], "7pm");
  clockTo("10:00");

  // moved to 7Y1, with the lesson still open: 8X2's answers stop coming
  await save(ada, "ada"); assert.deepEqual(answersOn(ada), ["Lq4"]);
  const move = (to) => t.admin.query("with x as (update enrolments set until_at = now() where student_id = 'satest001' and until_at is null) insert into enrolments (school_id, student_id, class_id, from_at) values ('testa', 'satest001', $1, now())", [to]);
  await move(c7);
  try { assert.equal((await save(ada, "ada")).live, undefined); } finally { await move(c8); }
});

test("a student moved to another class while their class is locked: the old class's lock and shown answers don't follow them", async () => {
  const ada = await student("ada"), teacher = await staff("teacher", c8);
  await teacher.lock(true); await teacher.show("q3");
  await is(ada, true, "locked"); await until(() => answersOn(ada).includes("q3"), "shown");
  const move = (to) => t.admin.query("with x as (update enrolments set until_at = now() where student_id = 'satest001' and until_at is null) insert into enrolments (school_id, student_id, class_id, from_at) values ('testa', 'satest001', $1, now())", [to]);
  await move(c7);
  try {
    await removeMarked({ db: t.db, live: t.live });
    await is(ada, false, "not locked in 7Y1"); await until(() => !answersOn(ada).length, "and Q3 isn't shown");
  } finally { await move(c8); }
});

test("what's locked and shown, worked out: a choice for one student beats the class's, and each runs out on its own", () => {
  const now = 1e12, lock = (ago) => ({ lock: { since: 1, at: now - ago } }), own = (on, ago) => ({ lock: { on, at: now - ago } });
  for (const [cls, to, locked] of [[null, null, false], [lock(0), null, true], [lock(LOCK - 1), null, true], [lock(LOCK), null, false], [lock(0), own(false, 5), false], [lock(0), own(false, LOCK), true],
    [null, own(true, 5), true], [null, own(true, LOCK), false], [lock(LOCK), own(true, 5), true], [lock(0), { seen: 1 }, true]]) assert.equal(isLocked(cls, to, now), locked, JSON.stringify([cls, to]));
  assert.deepEqual(shownOf({ shown: { "a%2Eb": { at: 1, until: now + 1 }, q2: { at: 1, until: now } } }, now), { "a.b": 1 });
  assert.deepEqual([locksOf(null, now), shownOf(null, now), answeredOf(null)], [{ on: false, since: null, locked: [], unlocked: [] }, {}, {}]);
});
