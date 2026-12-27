// Leaving the lesson (build step 5, part 3c): what the server records, side by side with today's Code.gs; and the agreed
// differences (platform/DECISIONS.md, "Part 3c"): the school admin's switch only, each trip recorded once, and the server's
// clock. What the page notices is in leaving_page.test.js.
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { gapSchool } from "./gap_school.js";
import { dice, leavingToday } from "./today.js";

let s;
const HOURS = Object.fromEntries([1, 2, 3, 4, 5].map((d) => [d, ["08:30", "15:30"]])); // the school hours setting, as it starts
const TUE = Date.parse("2027-01-12T10:00:00Z"), MIN = 60_000, HOUR = 60 * MIN;
before(async () => { s = await gapSchool(); });
after(async () => s && s.t.stop());
beforeEach(async () => { s.clock.now = TUE; await s.t.admin.query("delete from leaving_lessons"); await s.t.admin.query("delete from settings where key in ('offtab', 'hours', 'holidays')"); });
const on = (yes = true, who = "admin") => s.post(who, "/live/settings/change", { values: { offtab: yes } });
let n = 0;
const trip = (t0, long, more = {}) => ({ id: `trip-${String(++n).padStart(6, "0")}`, k: "tab", t0, t1: t0 + long, sec: "Practice", q: "Practice · Q2", nw: false, ...more });
const left = (away, { who = 1, clock = s.clock.now, lesson = "MA-Y8-U1-L1", ...more } = {}) => s.ok(who, "/lesson/left", { lesson, clock, away, ...more });
const list = async (who = "admin", body = {}) => (await s.ok(who, "/lesson/left/list", body)).rows;

test("off by default; only the school admin can switch it on, and while it's off nothing is recorded, or said on the page", async () => {
  await s.open(1, "MA-Y8-U1-L1");
  assert.equal((await s.open(1, "MA-Y8-U1-L1")).leaving, null);
  const t0 = s.clock.now - 5 * MIN, one = trip(t0, 45_000);
  assert.deepEqual((await left([one])).done, [one.id], "the page can forget it");
  assert.deepEqual([await list(), (await s.ok("admin", "/lesson/left/list")).on], [[], false]);
  for (const who of ["teacher", "leader", "bAdmin", 1, "parent"]) { const r = await on(true, who); if (who !== "bAdmin") assert.equal(r.status, 403, `${who}`); }
  assert.equal((await s.open(1, "MA-Y8-U1-L1")).leaving, null, "another school's switch is its own");
  await s.t.admin.query("delete from settings where school_id = 'testb' and key = 'offtab'");
  assert.equal((await on()).status, 200);
  const { leaving } = await s.open(1, "MA-Y8-U1-L1");
  assert.deepEqual(leaving, { from: Date.parse("2027-01-12T08:30:00Z"), to: Date.parse("2027-01-12T15:30:00Z"), now: TUE });
  assert.deepEqual((await s.save(3, "MA-Y8-U1-L1", {})).leaving, leaving, "a page that's open already is told with its next save");
  s.clock.now = Date.parse("2027-01-16T10:00:00Z"); // Saturday
  assert.equal((await s.open(1, "MA-Y8-U1-L1")).leaving, null, "no school, so nothing to say");
});

test("if the school's hours can't be worked out, a save is still kept, and nothing is said about leaving", async () => {
  await on();
  const state = JSON.stringify({ note: "kept" });
  await s.t.admin.query("alter table company_settings rename column locked to locked_away"); // the settings can't be read
  let r;
  try { r = await s.post(4, "/lesson/save", { lesson: "MA-Y8-U1-L2", state, whiteboard: "", version: "v1", seen: {}, base: 0 }); } finally { await s.t.admin.query("alter table company_settings rename column locked_away to locked"); }
  assert.deepEqual([r.status, r.json.saved, r.json.leaving], [200, true, null]);
  assert.equal((await s.rows("select state from lesson_progress where student_id = 'satest004' and lesson_id = 'MA-Y8-U1-L2'"))[0].state, state);
});

test("side by side with Code.gs: the same trips are recorded, with the same labels, seconds, question and section", async () => {
  await on();
  const holidays = [{ from: "2027-02-15", to: "2027-02-19" }];
  await s.t.admin.query("insert into settings (school_id, scope, key, value) values ('testa', 'school', 'holidays', $1)", [JSON.stringify(holidays)]);
  const today = leavingToday({ hours: HOURS, holidays }), rnd = dice(7), pick = (x) => x[Math.floor(rnd() * x.length)], ids = {};
  s.clock.now = Date.parse("2027-07-20T23:00:00Z");
  for (let i = 0; i < 40; i++) {
    const day = Date.parse("2027-01-11T00:00:00Z") + Math.floor(rnd() * 180) * 24 * HOUR; // both sides of the clocks going forward, weekends and the holiday too
    const off = Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => {
      const t0 = day + Math.floor((6.5 + rnd() * 11) * HOUR), e = trip(t0, pick([0, 499, 1500, 45_000, 3 * MIN, 2 * HOUR, -5]), { k: pick(["tab", "tab", "lid", "win", "other"]), nw: rnd() < 0.3, sec: pick(["Do Now", "Exit ticket", "<b>We Do</b> & more", "", "x".repeat(40)]), q: pick(["", "Practice · Q2", "y".repeat(80)]) });
      ids[e.t0] = e.id;
      return e;
    });
    const mine = await left(off), theirs = today.store(off, "MA-Y8-U1-L1");
    assert.deepEqual(mine.done, theirs.map((t0) => ids[t0]), "the page can forget the same ones");
  }
  const tidy = (rows) => rows.map(({ at, sec, k, secs, q, nw, lesson }) => [at, k, secs, sec, q, nw, lesson]).sort((a, b) => a[0] - b[0]);
  const had = today.rows();
  assert.ok(had.rows.length > 20 && had.rows.length < 100, `${had.rows.length} in school hours`);
  assert.deepEqual(tidy(await list()), tidy(had.rows));
  const labels = (await s.rows("select distinct kind from leaving_lessons order by kind")).map((r) => r.kind);
  assert.deepEqual(labels, ["Another tab or app", "Another window (lesson on screen)", "Lid closed or asleep"]);
});

test("a lost reply: the page sends it again, and it's recorded once", async () => {
  await on();
  const one = trip(TUE - 10 * MIN, 45_000), two = trip(TUE - 5 * MIN, 30_000);
  await left([one]);
  s.clock.now += MIN;
  assert.deepEqual((await left([one, two])).done, [one.id, two.id]);
  await Promise.all([left([one, two]), left([one, two])]);
  assert.deepEqual((await list()).map((r) => r.secs), [30, 45], "newest first, once each");
  await left([one], { who: 2 }); // somebody else's page can't take its place
  assert.equal((await list()).length, 3);
});

test("J's case: a Chromebook 20 minutes fast. Leaving at 3:15 looks like 3:35 to it, and is recorded at 3:15", async () => {
  await on();
  s.clock.now = Date.parse("2027-01-12T15:20:00Z");
  const fast = 20 * MIN, real = Date.parse("2027-01-12T15:15:00Z"), late = Date.parse("2027-01-12T15:31:00Z");
  await left([trip(real + fast, 45_000)], { clock: s.clock.now + fast });
  assert.deepEqual((await list()).map((r) => [r.at, r.back, r.secs]), [[real, real + 45_000, 45]]);
  s.clock.now = Date.parse("2027-01-12T15:40:00Z"); // and one 20 minutes slow, after school: it looks like 3:11
  await left([trip(late - fast, 45_000)], { clock: s.clock.now - fast });
  assert.equal((await list()).length, 1);
  // a clock put right half way: never in the future, and never back before they left
  await left([trip(s.clock.now - 5 * HOUR, 10 * HOUR)]);
  const [r] = (await list()).filter((x) => x.secs > 45);
  assert.deepEqual([r.back, r.secs], [s.clock.now, 5 * 3600]);
});

test("the list: a teacher sees their own classes', the school admin and leaders every class's; nobody else, and nothing from another school", async () => {
  await on();
  await left([trip(TUE - 10 * MIN, 45_000)]);
  await left([trip(TUE - 9 * MIN, 60_000, { k: "lid" })], { who: 7 }); // 7Y1
  const names = async (who, body) => (await list(who, body)).map((r) => [r.cls.name, r.student, r.k]);
  const both = [["7Y1", "satest007", "lid"], ["8X2", "satest001", "tab"]];
  for (const who of ["admin", "leader"]) assert.deepEqual(await names(who), both, who);
  const taught = (await s.rows("select 1 from class_staff where class_id = $1 and staff_id = $2", [s.c7, s.t.data.a.teacher.id])).length;
  assert.deepEqual(await names("teacher"), taught ? both : [both[1]]);
  assert.deepEqual([await names("admin", { cls: s.c8 }), await names("admin", { student: "satest007" }), await names("admin", { lesson: "MA-Y8-U1-L2" }), await names("admin", { since: TUE - 9.5 * MIN })], [[both[1]], [both[0]], [], [both[0]]]);
  assert.deepEqual(await list("bAdmin"), []);
  assert.equal((await s.post("bAdmin", "/lesson/left/list", { cls: s.c8 })).status, 403);
  if (!taught) assert.equal((await s.post("teacher", "/lesson/left/list", { cls: s.c7 })).status, 403);
  for (const who of [1, "parent"]) assert.equal((await s.post(who, "/lesson/left/list")).status, 403, `${who}`);
  for (const who of ["teacher", "admin", "parent"]) assert.equal((await s.post(who, "/lesson/left", { lesson: "MA-Y8-U1-L1", clock: TUE, away: [trip(TUE - MIN, 5000)] })).status, 403, who);
  for (const bad of [{}, { away: 5, clock: TUE }, { away: [], clock: "now" }]) assert.equal((await s.post(1, "/lesson/left", { lesson: "MA-Y8-U1-L1", ...bad })).status, 400);
  assert.deepEqual((await left([null, {}, { id: "x" }, { id: "has spaces in it" }])).done, []);
  assert.deepEqual((await left(Array.from({ length: 80 }, (_, i) => trip(TUE - HOUR + i * 1000, 500)))).done.length, 60, "at most 60 at a time, as today");
});
