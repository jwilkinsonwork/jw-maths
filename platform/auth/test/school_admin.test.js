// The school admin's settings, permissions and levels (step 6c), through the real requests: who may do what, schools kept apart,
// and that each change really does what it says. Made-up names only.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { gapSchool } from "./gap_school.js";
import { EMERGING } from "./gap_fixture.js";

let s;
const L = (n) => `MA-Y8-U9-L${n}`, sql = (...a) => s.t.admin.query(...a);
const HOURS = { 1: ["08:30", "15:30"], 2: ["08:45", "15:00"], 3: ["08:30", "15:30"], 4: [], 5: ["08:30", "12:00"] };
before(async () => {
  s = await gapSchool();
  for (let i = 1; i <= 12; i++) await s.lesson(L(i));
  await s.bank("MA-Y8-U9", Array.from({ length: 12 }, (_, i) => L(i + 1)));
  for (let n = 1; n <= 10; n++) await s.levels(n, 2, 2);
});
after(async () => s && s.t.stop());

test("school hours: any staff can look, only the admin changes them, and they apply at once", async () => {
  const hours = async (name) => (await s.ok(name, "/school/settings")).settings.find((x) => x.key === "hours");
  assert.deepEqual([(await hours("admin")).from, (await hours("admin")).value[4]], ["company", ["08:30", "15:30"]], "today's hours until they're set");
  for (const name of ["teacher", "leader"]) {
    assert.equal((await s.ok(name, "/school/settings")).may.school, false);
    await s.no(name, "/school/settings/change", { values: { hours: HOURS } }, 403, "not-allowed");
  }
  for (const name of [2, "parent"]) { await s.no(name, "/school/settings", {}, 403, "staff-only"); await s.no(name, "/school/settings/change", { values: { hours: HOURS } }, 403, "staff-only"); }
  const r = await s.ok("admin", "/school/settings/change", { values: { hours: HOURS } });
  assert.deepEqual([r.settings.find((x) => x.key === "hours").value, r.may.school, r.changes[0].key, !!r.changes[0].by], [HOURS, true, "hours", true], "saved, with who changed it");
  // a lesson opened that day is told when school starts and ends
  await s.ok("admin", "/live/settings/change", { values: { offtab: true } });
  const { from, to } = (await s.open(1, L(1))).leaving; // it's a Tuesday
  assert.deepEqual([to - from, new Date(from).toISOString()], [6.25 * 36e5, "2027-01-12T08:45:00.000Z"]);
  await s.ok("admin", "/school/settings/change", { values: { hours: { ...HOURS, 2: [] } } });
  assert.equal((await s.open(1, L(1))).leaving, null, "no school that day, so leaving isn't recorded");
  await s.ok("admin", "/live/settings/change", { values: { offtab: null } });
  // each weekday, with an end after its start, and nothing else
  const { 5: fri, ...four } = HOURS;
  for (const hours of [four, { ...HOURS, 6: [] }, { ...HOURS, 5: ["15:30", "08:30"] }, { ...HOURS, 5: ["8:30", "15:30"] }, { ...HOURS, 5: ["08:30"] }, { ...HOURS, 5: null }, [fri], "08:30", 8]) {
    await s.no("admin", "/school/settings/change", { values: { hours } }, 400, "value");
  }
  await s.no("admin", "/school/settings/change", { cls: s.c8, values: { hours: HOURS } }, 403, "school-only");
  await s.no("admin", "/school/settings/change", { values: { leaderWalk: true } }, 400, "setting");
  assert.equal((await s.ok("bAdmin", "/school/settings")).settings.find((x) => x.key === "hours").from, "company", "the other school's didn't change");
  // the company can lock them
  await sql("update company_settings set locked = true where key = 'hours'");
  try {
    await s.no("admin", "/school/settings/change", { values: { hours: HOURS } }, 403, "locked");
    assert.deepEqual([(await hours("admin")).locked, (await hours("admin")).from], [true, "company"]);
  } finally { await sql("update company_settings set locked = false where key = 'hours'"); }
  assert.equal((await s.ok("admin", "/school/settings/change", { values: { hours: null } })).settings.find((x) => x.key === "hours").from, "company", "back to the company's");
});

test("parent access: off until the admin turns it on, and turning it off stops a parent who's signed in", async () => {
  const on = (yes, who = "admin") => s.post(who, "/school/settings/change", { values: { parentOn: yes } }), child = { lessons: [L(1)] };
  const parentOn = async (who) => (await s.ok(who, "/school/settings")).settings.find((x) => x.key === "parentOn");
  assert.deepEqual([(await parentOn("bAdmin")).value, (await parentOn("bAdmin")).from], [false, "company"], "off in a school that has never set it");
  assert.equal((await on(true, "teacher")).status, 403);
  for (const v of ["true", 1, 0]) assert.equal((await on(v)).json.error, "value");
  await s.ok("parent", "/due/student", child);
  await on(false);
  assert.equal((await s.post("parent", "/due/student", child)).status, 403);
  const refused = await s.t.codeSignIn("aprnt003xx");
  assert.deepEqual([refused.status, refused.json.outcome], [403, "parent-off"]);
  await s.ok(2, "/due/student", child); // the child isn't affected
  await on(true);
  await s.ok("parent", "/due/student", child);
  assert.equal((await s.t.codeSignIn("aprnt003xx")).status, 200);
});

test("permissions: the admin gives them by role or by person, and the person's own wins", async () => {
  const gap = (who) => s.post(who, "/gap/settings/change", { cls: s.c8, values: { gapF: 60 } }), set = (body) => s.ok("admin", "/permissions/change", { permission: "set:gap", ...body });
  const me = s.t.data.a.teacher.id, of = (r, key = "set:gap") => r.permissions.find((p) => p.key === key), person = (r, id = me) => r.staff.find((p) => p.id === id);
  for (const name of ["teacher", "leader"]) {
    await s.no(name, "/permissions", {}, 403, "not-allowed");
    await s.no(name, "/permissions/change", { permission: "set:gap", role: name, allowed: true }, 403, "not-allowed");
  }
  for (const name of [2, "parent"]) await s.no(name, "/permissions/change", { permission: "set:gap", role: "teacher", allowed: true }, 403, "staff-only");
  const first = await s.ok("admin", "/permissions");
  assert.deepEqual(first.permissions.map((p) => [p.key, p.on]), [["hand-in-for", true], ["bring-back", true], ["set:completion", false], ["set:gap", false]]);
  assert.ok(first.staff.length && first.staff.every((p) => p.role !== "admin"), "an admin always has them all, so they aren't listed");
  assert.equal((await gap("teacher")).json.error, "not-allowed");
  // by role
  const given = await set({ role: "teacher", allowed: true });
  assert.deepEqual([of(given).roles, person(given).own, person(given).has["set:gap"]], [{ teacher: true, leader: null }, {}, true]);
  assert.equal((await gap("teacher")).status, 200);
  // by person, which wins
  const not = await set({ staff: me, allowed: false });
  assert.deepEqual([person(not).own, person(not).has["set:gap"]], [{ "set:gap": false }, false]);
  assert.equal((await gap("teacher")).json.error, "not-allowed");
  await set({ role: "teacher", allowed: false }); await set({ staff: me, allowed: true });
  assert.equal((await gap("teacher")).status, 200);
  // a leader given it still can't change a class they don't teach
  await set({ role: "leader", allowed: true });
  assert.equal((await gap("leader")).json.error, "not-your-class");
  // and back to how it comes
  await set({ staff: me, allowed: null }); await set({ role: "leader", allowed: null });
  const back = await set({ role: "teacher", allowed: null });
  assert.deepEqual([of(back).roles, person(back).own, (await gap("teacher")).status], [{ teacher: null, leader: null }, {}, 403]);
  assert.equal((await sql("select count(*)::int as n from permissions where permission = 'set:gap' and school_id = 'testa'")).rows[0].n, 0);
  // one that's on until it's switched off
  const handIn = await s.ok("admin", "/permissions/change", { permission: "hand-in-for", role: "teacher", allowed: false });
  assert.equal(person(handIn).has["hand-in-for"], false);
  await s.handIn(1, L(2), EMERGING);
  assert.equal((await s.post("teacher", "/lesson/hand-in-for", { student: s.id(1), lesson: L(2) })).json.error, "not-allowed");
  await s.ok("admin", "/permissions/change", { permission: "hand-in-for", role: "teacher", allowed: null });
  await sql("update settings set value = '70' where key = 'gapF'");
});

test("permissions: what's refused, and another school's staff", async () => {
  const change = (body, status, error) => s.no("admin", "/permissions/change", body, status, error), ok = { permission: "set:gap", role: "teacher", allowed: true };
  for (const permission of ["set:everything", "toString", null, undefined]) await change({ ...ok, permission }, 400, "permission");
  for (const allowed of ["yes", 1, undefined]) await change({ ...ok, allowed }, 400, "allowed");
  for (const who of [{ role: "admin" }, { role: undefined }, { staff: s.t.data.a.teacher.id }, { role: null }]) await change({ ...ok, ...who }, 400, "who");
  await change({ ...ok, role: undefined, staff: s.t.data.a.admin.id }, 400, "admin-has-all");
  for (const staff of [s.t.data.b.teacher.id, "nobody", "00000000-0000-4000-8000-000000000000", 7, null]) await change({ ...ok, role: undefined, staff }, 404, "no-such-staff");
  assert.equal((await sql("select count(*)::int as n from permissions where permission = 'set:gap'")).rows[0].n, 0, "nothing was saved");
  // one school's change doesn't reach the other
  await s.ok("bAdmin", "/permissions/change", ok);
  assert.deepEqual((await s.ok("admin", "/permissions")).permissions.find((p) => p.key === "set:gap").roles, { teacher: null, leader: null });
  await s.ok("bAdmin", "/permissions/change", { ...ok, allowed: null });
  // not once the company has locked everything it's for. It can still be taken away
  await sql("update company_settings set locked = true where key = 'gapF'");
  try {
    await s.ok("admin", "/permissions/change", ok); // there's still one setting it's for
    await sql("update company_settings set locked = true where key = 'gapStays'");
    assert.deepEqual((await s.ok("admin", "/permissions")).permissions.filter((p) => p.locked).map((p) => p.key), ["set:gap"]);
    await change({ ...ok, role: "leader" }, 403, "locked");
    await s.ok("admin", "/permissions/change", { ...ok, allowed: null });
  } finally { await sql("update company_settings set locked = false where key in ('gapF', 'gapStays')"); }
});

test("levels: a class's, and a student's own", async () => {
  const all = (r) => r.students.map((p) => [p.level, p.own]), [one, two] = [s.id(1), s.id(2)];
  const c = (who, level, x = {}) => s.post(who, "/levels/class", { cls: s.c8, level, ...x }), st = (who, students, level, x = {}) => s.post(who, "/levels/students", { cls: s.c8, students, level, ...x });
  // the class's teachers and the admin. Leaders can look
  assert.deepEqual([(await s.ok("teacher", "/levels", { cls: s.c8 })).may, (await s.ok("leader", "/levels", { cls: s.c8 })).may], [true, false]);
  for (const [who, error] of [["leader", "not-your-class"], ["bAdmin", "not-your-class"], [2, "staff-only"], ["parent", "staff-only"]]) {
    for (const r of [await c(who, 1), await st(who, [one], 1)]) assert.deepEqual([r.status, r.json.error], [403, error]);
  }
  // back to the class's, which is Emerging until it's set
  const ids = [1, 2, 3, 4, 5, 6].map(s.id), cleared = (await st("teacher", ids, null)).json;
  assert.deepEqual([cleared.level, cleared.own, all(cleared)], [1, false, Array(6).fill([1, null])]);
  const set = (await c("teacher", 3)).json;
  assert.deepEqual([set.level, set.own, all(set)], [3, true, Array(6).fill([3, null])]);
  // a student's own wins, 0 (Not set) included
  const own = (await st("admin", [one, two, two], 0)).json;
  assert.deepEqual(own.students.filter((p) => p.own !== null).map((p) => [p.id, p.level]).sort(), [[one, 0], [two, 0]]);
  const [r] = await s.rows("select f.username, v.level_set_at, v.gap_level from student_levels v join staff f on f.id = v.level_set_by_staff_id where v.student_id = $1", [one]);
  assert.deepEqual([r.username, r.level_set_at.getTime(), r.gap_level], [s.t.data.a.admin.username, s.clock.now, 2], "who and when, and their Mind the Gap level stays");
  const changes = (await s.ok("teacher", "/completion/settings", { cls: s.c8 })).changes;
  assert.deepEqual([changes[0].key, changes[0].new], ["level", 3], "the class's is in the settings' history");
  // refused, all or nothing
  for (const level of [4, -1, "2", 1.5, undefined, true]) for (const r2 of [await c("teacher", level), await st("teacher", [one], level)]) assert.deepEqual([r2.status, r2.json.error], [400, "level"]);
  for (const students of [[], null, "satest001"]) assert.equal((await st("teacher", students, 1)).json.error, "students");
  for (const other of [s.id(7), "sbtest001", "nobody", 5]) assert.equal((await st("teacher", [two, other], 1)).json.error, "not-your-student");
  assert.equal((await s.ok("teacher", "/levels", { cls: s.c8 })).students.find((p) => p.id === two).own, 0);
  await sql("update company_settings set locked = true where key = 'level'");
  try { assert.deepEqual([(await c("teacher", 1)).json.error, (await st("teacher", [one], 1)).status], ["locked", 200]); } finally { await sql("update company_settings set locked = false where key = 'level'"); }
  assert.equal((await c("teacher", null)).json.own, false);
  await st("teacher", ids, 2);
});

test("a level changing: unfinished lessons are judged again, finished ones stay, and what was already due keeps the level it had", async () => {
  const set = (n, level) => s.ok("teacher", "/levels/students", { cls: s.c8, students: [s.id(n)], level });
  const done = async (n, lesson) => (await s.rows("select completed_at from lesson_completed where student_id = $1 and lesson_id = $2 and completed_at is not null", [s.id(n), lesson])).length > 0;
  await set(3, 2);
  await s.save(3, L(3), EMERGING);
  assert.equal(await done(3, L(3)), false, "Expected needs Yellow too");
  await set(3, 1);
  assert.equal(await done(3, L(3)), true, "judged again without opening it");
  await set(3, 3);
  assert.equal(await done(3, L(3)), true, "and it stays complete");
  // the whole class's level does the same for students without their own
  await set(4, null);
  await s.ok("teacher", "/levels/class", { cls: s.c8, level: 2 });
  await s.save(4, L(4), EMERGING);
  assert.equal(await done(4, L(4)), false);
  await s.ok("teacher", "/levels/class", { cls: s.c8, level: 1 });
  assert.equal(await done(4, L(4)), true);
  // due yesterday at Expected, with Yellow not done: nobody has looked since, and the teacher lowers the level today
  await set(5, 2); await s.ok("teacher", "/levels/class", { cls: s.c8, level: null });
  const due = s.clock.now + 864e5;
  await s.set(s.c8, L(5), due);
  await s.save(5, L(5), EMERGING);
  s.clock.now = due + 36e5;
  await set(5, 1);
  assert.deepEqual(Object.values(await s.list(5, L(5))), ["unfinished-yellow", "unfinished-yellow"], "checked at the level they had when it was due");
  assert.equal(await done(5, L(5)), true, "and the lesson is complete at the new one");
});

test("a student in two maths classes, and one in another subject", async () => {
  await sql("insert into subjects (id, name, place) values ('science', 'Science', 2)");
  const added = await s.rows("insert into classes (school_id, name, subject, key_stage, year_group, academic_year) values ('testa', '8M1', 'maths', 3, 8, 2026), ('testa', '8S1', 'science', 3, 8, 2026) returning id");
  const [m, o] = added.map((c) => c.id), n = s.id(6);
  for (const cls of [m, o]) await sql("insert into enrolments (school_id, student_id, class_id, from_at) values ('testa', $1, $2, now())", [n, cls]);
  const own = async (cls) => (await s.ok("admin", "/levels", { cls })).students.find((p) => p.id === n).own;
  await s.ok("admin", "/levels/students", { cls: m, students: [n], level: 3 });
  assert.deepEqual([await own(m), await own(s.c8), await own(o)], [3, 3, null], "one level for each subject");
  await s.ok("admin", "/levels/students", { cls: o, students: [n], level: 1 });
  assert.deepEqual([await own(s.c8), await own(o)], [3, 1]);
  await s.no("teacher", "/levels/students", { cls: m, students: [n], level: 2 }, 403, "not-your-class"); // not theirs, though they teach the student in 8X2
});

test("changes need a POST", async () => {
  for (const path of ["/school/settings/change", "/permissions/change", "/levels/class", "/levels/students"]) {
    assert.equal((await s.t.request(`/api${path}`, { token: s.who.admin, method: "GET" })).status, 405, path);
  }
});
