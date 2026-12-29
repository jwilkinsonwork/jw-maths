// Taking live-lesson passes away: as soon as access changes, whatever changes it, and at midnight in London. A page that's
// already listening is cut off at once, and can't get back in to what it has lost.
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { start, invoke, auth, liveDb, LIVE_URL } from "./harness.js";
import { peopleOf, closeBrowsers, NOW } from "./live_people.js";
import { schoolRequest } from "../src/requests.js";
import { makeLive, clearLive, removeMarked } from "../src/live.js";
import { buildApp } from "../src/app.js";
import { nextMonday } from "../src/due.js";
import { dayOf, lastMidnight, nextMidnight } from "../src/london.js";

let t, p, c8, c7, today, school;
before(async () => {
  t = await start();
  const { a } = t.data, is = peopleOf(t);
  c8 = a.classes.c8.id; c7 = a.classes.c7.id;
  today = dayOf(Date.now()); school = `schools/testa/${today}`;
  p = { ada: await is.student("acode001xx"), bram: await is.student("acode002xx"), kai: await is.student("bcode001xx"),
    teacher: await is.staff(a.teacher), leader: await is.staff(a.leader), admin: await is.staff(a.admin) };
});
after(async () => { if (t) { await closeBrowsers(); await t.stop(); } });

const sql = (text, values) => t.admin.query(text, values);
const at = (cls, path = "") => `${school}/live/${cls}/MA-Y8-U1-L1${path ? `/${path}` : ""}`;
const value = async (path) => (await (path ? liveDb.ref(path) : liveDb.ref()).get()).val();
const marked = async () => (await sql("select person from live_passes where remove_since is not null and school_id = 'testa' order by person")).rows.map((r) => r.person);
const soon = (promise, what, ms = 3000) => Promise.race([promise, new Promise((_, no) => setTimeout(() => no(new Error(`${what}: not within ${ms / 1000} seconds`)), ms))]);

// Step 6 will build the screens for moving students and changing class teachers. These are requests as those will be made:
// the school admin's, through the same wrapper, making just the change. The wrapper does the rest.
const asAdmin = async (change, live = t.live) => {
  const r = await invoke(schoolRequest({ db: t.db, auth, live }, async ({ db }) => { await change(db); return {}; }, { post: true }), { path: "/x", token: p.admin.token });
  assert.equal(r.json.ok, true, JSON.stringify(r.json));
};
const walk = (on) => p.admin.api("/live/settings/change", { values: { leaderWalk: on } });
const backAsItWas = async () => {
  await sql("delete from enrolments where student_id = 'satest001' and until_at is null");
  await sql("insert into enrolments (school_id, student_id, class_id, from_at) values ('testa', 'satest001', $1, '2026-09-01')", [c8]);
  await sql("update students set left_at = null where id = 'satest001'");
  await sql("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2) on conflict do nothing", [c8, p.teacher.id]);
  await sql("update staff set active = true, role = 'teacher', firebase_uid = $2, signed_out_before = null where id = $1", [p.teacher.id, p.teacher.uid]);
  await sql("update schools set status = 'active'");
  await removeMarked(t);
};
beforeEach(backAsItWas);

// ---------- straight after the request that made the change ----------

test("a teacher taken off a class: their open Live view is cut off at once, and they can't get back into that class", async () => {
  await sql("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c7, p.teacher.id]);
  assert.equal((await p.teacher.open()).json.classes.length, 2);
  assert.equal(await p.teacher.write(at(c8, `screen/${p.teacher.id}/a-live-screen`), { at: { ".sv": "timestamp" } }), true);
  await p.ada.open();
  const view = await (await p.teacher.browser()).listen(at(c8, "doing")), hers = await (await p.ada.browser()).listen(at(c8, "class"));
  await asAdmin((db) => db.query("delete from class_staff where staff_id = $1 and class_id = $2", [p.teacher.id, c8]));
  assert.equal(await value(`${school}/pass/${p.teacher.uid}`), null, "gone by the time the admin's change has been answered");
  assert.equal(await value(at(c8, "screen")), null, "and their live screen no longer counts towards the lesson being taught");
  assert.match(await soon(view.cut, "cut off"), /permission.denied/i);
  assert.equal(await p.teacher.write(at(c8, `screen/${p.teacher.id}/a-live-screen`), { at: NOW }), false);
  const again = await p.teacher.open();
  assert.deepEqual(again.json.classes.map((c) => c.id), [c7], "opening again gives the class they still teach");
  assert.deepEqual([await p.teacher.read(at(c7, "doing")), await p.teacher.read(at(c8, "doing"))], [true, false]);
  assert.equal((await p.teacher.open({ classes: [c8] })).json.error, "not-your-class");
  await liveDb.ref(at(c8, "class/lock")).set(true);
  await soon((async () => { while (!hers.seen.some((x) => x?.lock)) await new Promise((r) => setTimeout(r, 20)); })(), "the class carries on");
  await sql("delete from class_staff where staff_id = $1 and class_id = $2", [p.teacher.id, c7]);
});

test("a student moved to another class: cut off from the old one at once, no longer shown there, and let into the new one", async () => {
  await p.ada.open();
  const page = await p.ada.browser();
  await page.set(at(c8, "here/satest001/test-page-0001"), { at: page.now() });
  await page.set(at(c8, "doing/satest001/test-page-0001"), { at: page.now(), sec: "Practice" });
  const old = await page.listen(at(c8, "class"));
  await asAdmin(async (db) => {
    await db.query("update enrolments set until_at = now() where student_id = 'satest001' and until_at is null");
    await db.query("insert into enrolments (school_id, student_id, class_id, from_at) values (app_school_id(), 'satest001', $1, now())", [c7]);
  });
  assert.match(await soon(old.cut, "cut off"), /permission.denied/i);
  for (const what of ["here", "doing"]) assert.equal(await value(at(c8, `${what}/satest001`)), null, "their old teacher doesn't see them as still there");
  const again = await p.ada.open();
  assert.equal(again.json.live.path, at(c7));
  assert.deepEqual([await p.ada.read(at(c7, "class")), await p.ada.read(at(c8, "class")), await p.ada.write(at(c8, "students/satest001/answers"), { at: NOW, data: "{}" })], [true, false, false]);
});

test("a student who leaves: cut off at once, and can't open a lesson again", async () => {
  await p.ada.open();
  const page = await (await p.ada.browser()).listen(at(c8, "students/satest001"));
  await asAdmin((db) => db.query("update students set left_at = now() where id = 'satest001'"));
  assert.match(await soon(page.cut, "cut off"), /permission.denied/i);
  const r = await p.ada.open();
  assert.deepEqual([r.status, r.json.error], [403, "left"]);
  assert.equal(await p.ada.read(at(c8, "class")), false);
});

test("Leader learning walk: off by default, only the admin can turn it on, and turning it off cuts leaders off at once", async () => {
  assert.equal((await p.leader.open({ classes: [c8] })).json.error, "not-your-class", "off by default");
  assert.deepEqual((await p.leader.api("/live/classes")).json.classes, []);
  for (const who of ["leader", "teacher", "ada"]) assert.equal((await p[who].api("/live/settings/change", { values: { leaderWalk: true } })).status, 403, who);
  assert.equal((await p.admin.api("/live/settings/change", { cls: c8, values: { leaderWalk: true } })).json.error, "school-only");
  const on = await walk(true);
  assert.deepEqual([on.json.settings.map((s) => [s.key, s.value, s.from]), on.json.may], [[["leaderWalk", true, "school"], ["offtab", true, "school"]], { school: true, class: false }]);
  assert.deepEqual((await p.leader.api("/live/classes")).json.classes.map((c) => [c.name, c.may]), [["7Y1", "view"], ["8X2", "view"]]);

  await p.leader.open({ classes: [c8] });
  await p.teacher.open();
  const page = await p.leader.browser(), up = at(c8, `viewing/${p.leader.id}/leader-page-1`);
  await page.set(up, { at: page.now() });
  const view = await page.listen(at(c8, "doing")), teachers = await (await p.teacher.browser()).listen(at(c8, "viewing"));
  assert.deepEqual(Object.keys(teachers.seen.at(-1)), [p.leader.id], "the teacher sees the leader is viewing");
  assert.equal((await walk(false)).json.settings[0].value, false);
  assert.match(await soon(view.cut, "cut off"), /permission.denied/i);
  assert.equal(await value(at(c8, "viewing")), null, "and the teacher no longer sees them there");
  assert.equal(await p.teacher.read(at(c8, "doing")), true, "the teacher's own pass stands");
  assert.equal((await p.leader.open({ classes: [c8] })).json.error, "not-your-class");
});

test("the school admin looking at a class they don't teach is shown as viewing, until they close the page; the learning walk setting doesn't touch them", async () => {
  await sql("delete from class_staff where staff_id = $1 and class_id = $2", [p.admin.id, c8]);
  await walk(true);
  assert.deepEqual((await p.admin.open({ classes: [c8] })).json.classes.map((c) => [c.may, c.shown]), [["run", true]]);
  await p.teacher.open();
  const page = await p.admin.browser(), up = at(c8, `viewing/${p.admin.id}/admin-page-1`);
  await page.onDisconnect(up).remove();
  await page.set(up, { at: page.now() });
  const view = await page.listen(at(c8, "doing")), teachers = await (await p.teacher.browser()).listen(at(c8, "viewing"));
  assert.deepEqual(Object.keys(teachers.seen.at(-1)), [p.admin.id], "the teacher sees the admin is viewing");
  await walk(false);
  assert.equal(await p.admin.read(at(c8, "doing")), true, "the walk is off, and the admin still sees the class");
  assert.equal(view.seen.length, 1);
  page.leave();
  await soon((async () => { for (let i = 0; i < 200 && await value(up); i++) await new Promise((r) => setTimeout(r, 20)); })(), "their name goes");
  assert.equal(await value(at(c8, "viewing")), null);
  assert.equal(await p.admin.read(at(c8, "doing")), false);
  await sql("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c8, p.admin.id]);
  await sql("update live_passes set remove_since = now() where person = $1", [p.admin.id]); // leave nothing for the next test
  assert.equal(await removeMarked({ db: t.db, live: t.live }), 1);
});

test("a leader who closes their page stops being shown, and stops seeing the class, by themselves", async () => {
  await walk(true);
  await p.leader.open({ classes: [c8] });
  const page = await p.leader.browser(), up = at(c8, `viewing/${p.leader.id}/leader-page-1`);
  await page.onDisconnect(up).remove();
  await page.set(up, { at: page.now() });
  assert.equal(await p.leader.read(at(c8, "doing")), true);
  page.leave();
  await soon((async () => { while (await value(up)) await new Promise((r) => setTimeout(r, 20)); })(), "their name goes");
  assert.equal(await p.leader.read(at(c8, "doing")), false);
  await walk(false);
});

// ---------- changes made any other way ----------

test("any other change of access, made anywhere: marked by the database itself, and removed by the once-a-minute check", async () => {
  const open = async () => { for (const who of ["ada", "bram", "teacher"]) assert.ok((await p[who].open()).json.live, who); };
  const all = [p.teacher.id, "satest001", "satest002"].sort();
  const cases = [
    ["a student's code changed", "update student_codes set sign_in_code = 'acode901xx' where student_id = 'satest001'", ["satest001"], "update student_codes set sign_in_code = 'acode001xx' where student_id = 'satest001'; update student_codes set student_signed_out_before = null where student_id = 'satest001'"],
    ["a teacher's account switched off", `update staff set active = false where id = '${p.teacher.id}'`, [p.teacher.id]],
    ["a teacher's role changed", `update staff set role = 'leader' where id = '${p.teacher.id}'`, [p.teacher.id]],
    ["a teacher signed out everywhere", `update staff set signed_out_before = now() where id = '${p.teacher.id}'`, [p.teacher.id]],
    ["a teacher's sign-in reset", `update staff set firebase_uid = null where id = '${p.teacher.id}'`, [p.teacher.id]],
    ["the school switched off", "update schools set status = 'off' where id = 'testa'", all],
    ["nothing to do with access", "update students set name = name where id = 'satest001'", []],
  ];
  const uid = { satest001: "stu_satest001", satest002: "stu_satest002", [p.teacher.id]: p.teacher.uid };
  for (const [what, change, who, undo] of cases) {
    await backAsItWas();
    await open();
    await sql(change);
    assert.deepEqual(await marked(), who, what);
    await removeMarked(t);
    for (const id of all) assert.equal(!!(await value(`${school}/pass/${uid[id]}`)), !who.includes(id), `${what}: ${id}`);
    if (undo) await sql(undo);
  }
});

test("the company turning the walk off, or locking it, for every school takes those passes too", async () => {
  await walk(true);
  await p.leader.open({ classes: [c8] });
  await sql("update company_settings set locked = true where key = 'leaderWalk'");
  assert.deepEqual(await marked(), [p.leader.id]);
  await removeMarked(t);
  assert.equal(await value(`${school}/pass/${p.leader.uid}`), null);
  assert.equal((await walk(true)).json.error, "locked");
  assert.equal((await p.leader.open({ classes: [c8] })).json.error, "not-your-class");
  await sql("update company_settings set locked = false where key = 'leaderWalk'");
  await walk(false);
});

test("the live database out of reach when access changes: the change is still made, the pass stays marked, and the next check removes it", async () => {
  await p.teacher.open();
  const down = makeLive({ database: () => ({ ref: () => ({ update: () => new Promise(() => {}), get: () => new Promise(() => {}) }) }), url: LIVE_URL, wait: 50 });
  await asAdmin((db) => db.query("delete from class_staff where staff_id = $1 and class_id = $2", [p.teacher.id, c8]), down);
  assert.deepEqual(await marked(), [p.teacher.id]);
  assert.ok(await value(`${school}/pass/${p.teacher.uid}`));
  assert.equal(await removeMarked(t), 1);
  assert.equal(await value(`${school}/pass/${p.teacher.uid}`), null);
  assert.deepEqual(await marked(), []);
});

test("opening a lesson while the live database is out of reach: still recorded, without live, quickly, and nothing is left behind", async () => {
  await sql("delete from sign_ins where lesson_id = 'MA-Y8-U1-L2'");
  let tries = 0;
  const never = () => { tries++; return new Promise(() => {}); };
  const app = buildApp({ db: t.db, auth, live: makeLive({ database: () => ({ ref: () => ({ update: never, get: never }) }), url: LIVE_URL, wait: 200 }) });
  const open = (who) => invoke(app.api, { path: "/live/open", token: p[who].token, body: { lesson: "MA-Y8-U1-L2", page: "test-page-0001" } });
  assert.deepEqual((await open("ada")).json, { ok: true, live: null, why: "unavailable", savedBoards: { boards: [] } });
  const from = Date.now();
  assert.deepEqual((await open("bram")).json, { ok: true, live: null, why: "unavailable", savedBoards: { boards: [] } });
  assert.ok(Date.now() - from < 150, "after one try goes unanswered, the next people don't wait for it");
  assert.equal(tries, 1);
  assert.deepEqual((await sql("select student_id, what from sign_ins where lesson_id = 'MA-Y8-U1-L2' order by student_id")).rows.map((r) => [r.student_id, r.what]), [["satest001", "Opened lesson"], ["satest002", "Opened lesson"]]);
  assert.deepEqual(await marked(), ["satest001", "satest002"], "in case a pass still arrives");
});

test("a pass is never left behind by a request that fails after giving it", async () => {
  const { open } = await import("../src/liveLessons.js");
  await sql("delete from live_passes where person = 'satest001'");
  const r = await invoke(schoolRequest({ db: t.db, auth, live: t.live }, async (x) => { const made = await open(x); assert.ok(made.live); throw new Error("made to fail"); }, { post: true, hold: true }),
    { path: "/live/open", token: p.ada.token, body: { lesson: "MA-Y8-U1-L1", page: "test-page-0001" } });
  assert.equal(r.status, 500);
  assert.equal(await value(`${school}/pass/stu_satest001`), null);
});

test("someone opening a lesson at the very moment their access changes: whichever comes first, they end up without a pass", async () => {
  // the change comes while the pass is being given: it waits, then takes the pass away
  let given;
  const giving = new Promise((ok) => { given = ok; });
  const slow = { ...t.live, givePass: async (x) => { given(); await new Promise((r) => setTimeout(r, 300)); await t.live.givePass(x); } };
  const app = buildApp({ db: t.db, auth, live: slow });
  const opening = invoke(app.api, { path: "/live/open", token: p.teacher.token, body: { lesson: "MA-Y8-U1-L1" } });
  await giving;
  await asAdmin((db) => db.query("delete from class_staff where staff_id = $1 and class_id = $2", [p.teacher.id, c8]));
  assert.ok((await opening).json.live, "it was theirs when they asked");
  assert.equal(await value(`${school}/pass/${p.teacher.uid}`), null);

  // the change is being made when they ask: they wait for it, and are judged on what it left
  await backAsItWas();
  await sql("begin");
  await sql("update students set left_at = now() where id = 'satest001'");
  const asked = p.ada.open();
  await new Promise((r) => setTimeout(r, 200));
  await sql("commit");
  assert.equal((await asked).json.error, "left");
  assert.equal(await value(`${school}/pass/stu_satest001`), null);
});

test("a change that takes too long: the page is told the server is busy, and nothing is given", async () => {
  await sql("begin");
  await sql("update students set left_at = now() where id = 'satest002'");
  const r = await p.ada.open();
  await sql("rollback");
  assert.deepEqual([r.status, r.json.error], [503, "busy"]);
});

// ---------- midnight ----------

test("midnight in London, including the days the clocks change", () => {
  const cases = [ // now -> the day it is, the midnight before and the midnight after
    ["2026-01-15T10:00:00Z", "2026-01-15", "2026-01-15T00:00:00Z", "2026-01-16T00:00:00Z"],
    ["2026-07-15T10:00:00Z", "2026-07-15", "2026-07-14T23:00:00Z", "2026-07-15T23:00:00Z"], // summer: 11pm UTC
    ["2026-07-15T22:59:59Z", "2026-07-15", "2026-07-14T23:00:00Z", "2026-07-15T23:00:00Z"],
    ["2026-07-15T23:00:00Z", "2026-07-16", "2026-07-15T23:00:00Z", "2026-07-16T23:00:00Z"],
    ["2027-03-27T12:00:00Z", "2027-03-27", "2027-03-27T00:00:00Z", "2027-03-28T00:00:00Z"], // the day before the clocks go forward
    ["2027-03-28T00:30:00Z", "2027-03-28", "2027-03-28T00:00:00Z", "2027-03-28T23:00:00Z"], // that day, before they do: 23 hours long
    ["2027-03-28T12:00:00Z", "2027-03-28", "2027-03-28T00:00:00Z", "2027-03-28T23:00:00Z"],
    ["2027-10-30T12:00:00Z", "2027-10-30", "2027-10-29T23:00:00Z", "2027-10-30T23:00:00Z"], // the day before they go back
    ["2027-10-31T00:30:00Z", "2027-10-31", "2027-10-30T23:00:00Z", "2027-11-01T00:00:00Z"], // that day, before they do: 25 hours long
    ["2027-10-31T23:30:00Z", "2027-10-31", "2027-10-30T23:00:00Z", "2027-11-01T00:00:00Z"],
    ["2026-12-31T23:59:59Z", "2026-12-31", "2026-12-31T00:00:00Z", "2027-01-01T00:00:00Z"],
  ];
  for (const [now, day, from, to] of cases) {
    const ms = Date.parse(now);
    assert.deepEqual([dayOf(ms), new Date(lastMidnight(ms)).toISOString(), new Date(nextMidnight(ms)).toISOString()], [day, new Date(from).toISOString(), new Date(to).toISOString()], now);
  }
});

test("a pass lasts until midnight in London, winter, summer and on the days the clocks change; or until the student leaves", async () => {
  for (const [now, day, until] of [["2026-12-15T09:00:00Z", "2026-12-15", "2026-12-16T00:00:00Z"], ["2027-06-15T09:00:00Z", "2027-06-15", "2027-06-15T23:00:00Z"],
    ["2027-03-28T09:00:00Z", "2027-03-28", "2027-03-28T23:00:00Z"], ["2027-10-31T09:00:00Z", "2027-10-31", "2027-11-01T00:00:00Z"]]) {
    const app = buildApp({ db: t.db, auth, live: t.live, now: () => Date.parse(now) });
    for (const who of ["ada", "teacher"]) {
      const r = await invoke(app.api, { path: "/live/open", token: p[who].token, body: { lesson: "MA-Y8-U1-L1", page: "test-page-0001" } });
      assert.equal(r.json.live.until, Date.parse(until), `${who}, ${now}`);
      assert.equal(await value(`schools/testa/${day}/pass/${who === "ada" ? "stu_satest001" : p.teacher.uid}/until`), Date.parse(until));
    }
  }
  const leaves = Date.now() + 60_000;
  await sql("update students set left_at = $1 where id = 'satest001'", [new Date(leaves)]);
  assert.equal((await p.ada.open()).json.live.until, Math.min(leaves, nextMidnight(Date.now())));
});

test("the midnight job: every school's passes and live data go, a page still listening is cut off, and PostgreSQL's records stay", async () => {
  await liveDb.ref().set(null);
  for (const who of ["ada", "teacher", "kai"]) await p[who].open();
  assert.equal(await p.ada.write(at(c8, "students/satest001/answers"), { at: NOW, data: "[1]" }), true);
  assert.equal(await p.ada.write(at(c8, "doing/satest001/test-page-0001"), { at: NOW }), true);
  const page = await (await p.ada.browser()).listen(at(c8, "class")), view = await (await p.teacher.browser()).listen(at(c8, "doing"));
  await p.ada.api("/live/close", { lesson: "MA-Y8-U1-L1", page: "test-page-0001" });
  const kept = async () => (await sql("select (select count(*) from sign_ins)::int as sign_ins, (select count(*) from sign_ins where what in ('Opened lesson', 'Closed lesson'))::int as lessons, (select count(*) from lesson_checks)::int as checks, (select count(*) from lesson_visits)::int as visits")).rows[0];
  const midnight = nextMidnight(Date.now()), tomorrow = dayOf(midnight);

  // a second before midnight there's nothing to clear
  assert.deepEqual(await clearLive({ live: t.live, now: () => midnight - 1000 }), []);
  assert.equal(await p.ada.read(at(c8, "class")), true);

  // someone signs in straight after midnight, just before the job runs
  const early = buildApp({ db: t.db, auth, live: t.live, now: () => midnight + 1000 });
  await invoke(early.api, { path: "/live/open", token: p.bram.token, body: { lesson: "MA-Y8-U1-L1", page: "test-page-0001" } });
  const was = await kept();
  assert.ok(was.lessons >= 3);
  const cleared = await clearLive({ live: t.live, now: () => midnight + 2000 });
  assert.deepEqual(cleared.map((c) => [c.day, c.school]), [[today, "testa"], [today, "testb"]]);
  assert.match(await soon(page.cut, "the student's page is cut off"), /permission.denied/i);
  assert.match(await soon(view.cut, "the teacher's page is cut off"), /permission.denied/i);
  assert.equal(await value(school), null);
  assert.equal(await value(`schools/testb/${today}`), null);
  assert.deepEqual(Object.keys(await value(`schools/testa/${tomorrow}/pass`)), ["stu_satest002"], "the new day's pass stands");
  assert.deepEqual(await value("days"), { [tomorrow]: { testa: true } });
  assert.deepEqual(await kept(), was, "nothing in PostgreSQL changed");
});

test("if the midnight job doesn't run one night, the next one clears both days, and one school's failure doesn't stop the others", async () => {
  await liveDb.ref().set({ days: { "2026-12-01": { testa: true, testb: true }, "2026-12-02": { testa: true } },
    schools: { testa: { "2026-12-01": { pass: { x: 1 } }, "2026-12-02": { pass: { x: 1 } } }, testb: { "2026-12-01": { pass: { x: 1 } } } } });
  const real = liveDb, broken = makeLive({ url: LIVE_URL, database: () => ({ ref: (path) => (path ? real.ref(path) : { update: (u) => (Object.keys(u)[0].startsWith("schools/testa/2026-12-01") ? Promise.reject(new Error("made to fail")) : real.ref().update(u)) }) }) });
  const now = () => Date.parse("2026-12-03T00:00:01Z");
  await assert.rejects(clearLive({ live: broken, now }), /testa 2026-12-01/, "reported, so that it's tried again");
  assert.deepEqual(await value("schools"), { testa: { "2026-12-01": { pass: { x: 1 } } } });
  await clearLive({ live: t.live, now });
  assert.equal(await value(""), null);
});

test("a pass past its time is also removed by the once-a-minute check, so a failed midnight job doesn't leave it", async () => {
  await p.ada.open();
  await sql("update live_passes set until_at = now() where person = 'satest001'");
  await removeMarked(t);
  assert.equal(await value(`${school}/pass/stu_satest001`), null);
  assert.equal((await sql("select 1 from live_passes where person = 'satest001'")).rowCount, 0);
});

test("the deployed jobs themselves: midnight by London's clock, and every minute; run once each, they do their work", async () => {
  await liveDb.ref().update({ "days/2026-12-01/testa": true, "schools/testa/2026-12-01/pass/stu_satest001": { until: Date.now() + 36e5, in: { [c8]: true } } });
  await p.ada.open();
  await p.bram.open();
  await sql("update student_codes set student_signed_out_before = now() - interval '1 hour' where student_id = 'satest002'");
  // more than half of 8X2 in a lesson at 10 o'clock next Tuesday, for the job that notices taught lessons
  const tuesday = nextMonday(Date.now()) + 26 * 36e5;
  for (const n of [1, 2, 3, 4]) {
    await sql("insert into lesson_visits (school_id, student_id, class_id, lesson_id, started_at, seen_at) values ('testa', $1, $2, 'MA-Y8-U1-L9', $3, $3)", [`satest00${n}`, c8, new Date(tuesday - 60_000)]);
    await liveDb.ref(`schools/testa/${dayOf(tuesday)}/live/${c8}/MA-Y8-U1-L9/here/satest00${n}/a-page-of-theirs`).set({ at: tuesday });
  }
  // and a ✓ that a teacher's page didn't get saved
  const where = `satest001/${dayOf(Date.now())}/${c8}/MA-Y8-U1-L1/exA0/${p.teacher.id}`, ago = Date.now() - 60_000;
  await liveDb.ref().update({ [`unsaved/testa/${where}`]: ago, [at(c8, `marking/satest001/exA0/${p.teacher.id}`)]: { mark: { v: "right", at: ago } } });
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", `
    const f = await import("./index.js");
    await f.saveMarking.run({});
    await f.clearLiveLessons.run({});
    await f.removeLivePasses.run({});
    Date.now = () => ${tuesday}; // the third works in school hours only
    await f.noticeTaughtLessons.run({});
    console.log(JSON.stringify([f.clearLiveLessons, f.removeLivePasses, f.noticeTaughtLessons, f.saveMarking].map((x) => [x.__endpoint.scheduleTrigger.schedule, x.__endpoint.scheduleTrigger.timeZone ?? null, x.__endpoint.region])));
    process.exit(0);`], { cwd: fileURLToPath(new URL("..", import.meta.url)), encoding: "utf8", timeout: 30_000, env: { ...process.env, APP_DATABASE_URL: t.appUrl, FIREBASE_CONFIG: JSON.stringify({ projectId: "demo-succeeded", databaseURL: LIVE_URL }) } });
  assert.equal(r.status, 0, r.stderr);
  const [clear, remove, notice, save] = JSON.parse(r.stdout.trim().split("\n").at(-1));
  assert.deepEqual(clear, ["0 0 * * *", "Europe/London", ["europe-west2"]]);
  assert.deepEqual([remove[0], notice[0], save[0]], ["every 1 minutes", "every 1 minutes", "every 1 minutes"]);
  assert.deepEqual([(await sql("select verdict from marks where student_id = 'satest001' and lesson_id = 'MA-Y8-U1-L1' and question = 'exA0'")).rows, await value("unsaved")], [[{ verdict: 1 }], null], "the one that saves marking");
  assert.equal(await value("schools/testa/2026-12-01"), null, "the midnight job");
  assert.deepEqual([!!(await value(`${school}/pass/stu_satest001`)), await value(`${school}/pass/stu_satest002`)], [true, null], "the once-a-minute job");
  assert.deepEqual((await sql("select class_id, at, how from taught where lesson_id = 'MA-Y8-U1-L9'")).rows, [{ class_id: c8, at: new Date(tuesday), how: "live" }], "the one that notices taught lessons");
});

// ---------- deleting ----------

test("deleting a student or a school removes their live data and nobody else's", async () => {
  await liveDb.ref().set(null);
  for (const who of ["ada", "bram", "teacher", "kai"]) await p[who].open();
  for (const [who, id] of [["ada", "satest001"], ["bram", "satest002"]]) {
    await p[who].write(at(c8, `here/${id}/test-page-0001`), { at: NOW });
    assert.equal(await p[who].write(at(c8, `doing/${id}/test-page-0001`), { at: NOW }), true);
    assert.equal(await p[who].write(at(c8, `students/${id}/answers`), { at: NOW, data: "[1]" }), true);
    assert.equal(await p[who].write(at(c8, `students/${id}/notepad/q1`), { id: "aaaa11", at: NOW, data: "A" }), true);
    await liveDb.ref(at(c8, `to/${id}/x`)).set(1); // from the teacher, from part 3b on
    await liveDb.ref(at(c8, `open/${id}/${p.teacher.id}/test-look-0001`)).set({ k: "q1", at: 1 }); // and who has their notepad open
  }
  await t.live.deleteStudentLive("testa", "satest001");
  assert.doesNotMatch(JSON.stringify(await value("")), /satest001/);
  for (const what of ["here", "doing", "students", "to", "open"]) assert.ok(await value(at(c8, `${what}/satest002`)), `Bram's ${what}`);
  assert.equal(await p.ada.read(at(c8, "class")), false);
  await t.live.deleteSchoolLive("testa");
  assert.deepEqual([await value("schools/testa"), await value("days")], [null, { [today]: { testb: true } }]);
  assert.ok(await value("schools/testb"));
  await assert.rejects(t.live.deleteSchoolLive(""), /Which school/);
  await assert.rejects(t.live.deleteStudentLive("testa", ""), /Which student/);
});
