// Build step 3: the sign-in functions, tested straight against the database (platform/DECISIONS.md, 21 Dec 2026).
// The server code that calls them is tested in platform/auth against the Firebase emulators.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb, rejects, count, A, B } from "./helpers.js";

let db, a, b;
before(async () => {
  db = await setupDb();
  a = db.data.a;
  b = db.data.b;
});
after(async () => db && db.teardown());

const TENANT_A = "0000000a-0000-4000-8000-00000000000a";
const TENANT_B = "0000000b-0000-4000-8000-00000000000b";
const OTHER_TENANT = "9188040d-6c67-4c5b-b112-36a304b66dad"; // personal Microsoft accounts
let n = 0;
const device = () => `test-device-${String(++n).padStart(8, "0")}`;
const network = () => `198.51.100.${++n % 250}`;

const codeSignIn = async (code, dev, net = "203.0.113.1") =>
  (await db.app.query("select * from code_sign_in($1, $2, $3, 'test browser')", [code, dev, net])).rows[0];
const shift = async (dev, secs) => {
  await db.admin.query("update sign_in_attempts set at = at - make_interval(secs => $2) where device = $1", [dev, secs]);
  await db.admin.query("update sign_in_locks set locked_at = locked_at - make_interval(secs => $2), locked_until = locked_until - make_interval(secs => $2) where key = $1", [dev, secs]);
};

// start_request in its own transaction, as the server wraps every request; returns the row or the refusal's reason
async function startAs(uid, authTime = new Date(), fn) {
  await db.app.query("begin");
  try {
    const r = (await db.app.query("select * from start_request($1, $2)", [uid, authTime])).rows[0];
    return fn ? await fn(r) : r;
  } catch (e) {
    if (e.code === "28000") return { refused: e.hint };
    throw e;
  } finally {
    await db.app.query("rollback");
  }
}
const yesterday = () => new Date(Date.now() - 26 * 3600e3);

// ===================== the limit numbers =====================

test("the agreed limit numbers are the company setting", async () => {
  const l = (await db.app.query("select sign_in_limits() as l")).rows[0].l;
  assert.deepEqual(l.device, { slow_after: 5, slow_window_minutes: 15, first_wait_seconds: 30, max_wait_seconds: 300, lock_after: 10, lock_window_minutes: 60, lock_minutes: 15 });
  assert.deepEqual(l.network, { slow_after: 100, slow_window_minutes: 10, slow_seconds: 5, lock_after: 300, lock_window_minutes: 10, lock_minutes: 10 });
  assert.equal(l.known_device_days, 30);
  assert.equal(l.shared_code_devices, 8);
  assert.equal(l.shared_code_hours, 24);
  assert.deepEqual([l.shared_staff_devices, l.shared_staff_minutes], [3, 15]);
});

// ===================== codes =====================

test("a student's code alone finds their school; a wrong code finds nothing", async () => {
  const r = await codeSignIn("acode001xx", device());
  assert.deepEqual({ ...r, wait_seconds: r.wait_seconds }, { outcome: "ok", kind: "student", school_id: A, student_id: a.students[0].id, wait_seconds: null, slow_seconds: 0 });
  const rb = await codeSignIn("bcode003xx", device());
  assert.deepEqual([rb.outcome, rb.school_id, rb.student_id], ["ok", B, b.students[2].id]);
  const w = await codeSignIn("zzzz999zzz", device());
  assert.deepEqual([w.outcome, w.kind, w.school_id, w.student_id], ["wrong", null, null, null]);
});

test("spaces and capitals don't matter; an empty code isn't counted as a guess", async () => {
  assert.equal((await codeSignIn("  ACODE 002XX ", device())).outcome, "ok");
  const dev = device();
  for (let i = 0; i < 8; i++) assert.equal((await codeSignIn("   ", dev)).outcome, "empty");
  assert.equal((await codeSignIn("acode002xx", dev)).outcome, "ok");
});

test("parent codes work only while the school's parent access is on", async () => {
  assert.equal((await codeSignIn("aprnt004xx", device())).outcome, "parent-off");
  await db.admin.query(`insert into settings (school_id, scope, key, value) values ($1, 'school', 'parentOn', 'true')`, [A]);
  try {
    const r = await codeSignIn("aprnt004xx", device());
    assert.deepEqual([r.outcome, r.kind, r.school_id, r.student_id], ["ok", "parent", A, a.students[3].id]);
    assert.equal((await codeSignIn("bprnt004xx", device())).outcome, "parent-off", "school B's setting is its own");
  } finally {
    await db.admin.query(`delete from settings where school_id = $1 and key = 'parentOn'`, [A]);
  }
});

test("a school that is off, or a student who has left, can't sign in", async () => {
  await db.admin.query("update schools set status = 'off' where id = $1", [B]);
  try {
    assert.equal((await codeSignIn("bcode005xx", device())).outcome, "school-off");
  } finally {
    await db.admin.query("update schools set status = 'active' where id = $1", [B]);
  }
  await db.admin.query("update students set left_at = now() - interval '1 day' where id = $1", [a.students[5].id]);
  try {
    assert.equal((await codeSignIn("acode006xx", device())).outcome, "left");
  } finally {
    await db.admin.query("update students set left_at = null where id = $1", [a.students[5].id]);
  }
});

test("every attempt is logged, and the typed code never is", async () => {
  const dev = device();
  await codeSignIn("acode007xx", dev, "203.0.113.77");
  await codeSignIn("qqqq123qqq", dev, "203.0.113.77");
  const rows = (await db.admin.query("select * from sign_in_attempts where device = $1 order by at, outcome", [dev])).rows;
  assert.deepEqual(rows.map((r) => [r.method, r.kind, r.outcome, r.school_id, r.student_id, r.network, r.browser]), [
    ["code", "student", "ok", A, a.students[6].id, "203.0.113.77", "test browser"],
    ["code", null, "wrong", null, null, "203.0.113.77", "test browser"],
  ]);
  assert.equal(await count(db.admin, "select count(*) as n from sign_in_attempts x where to_jsonb(x)::text ~* '(acode007xx|qqqq123qqq)'"), 0);
});

test("server code can't write or change the sign-in log itself, and sees only its own school's attempts", async () => {
  await rejects(db.app.query("insert into sign_in_attempts (method, outcome) values ('code', 'ok')"), "42501", /permission denied/);
  await db.app.query("begin");
  await db.app.query("select set_config('app.school_id', $1, true)", [A]);
  try {
    const r = (await db.app.query("select count(*) as n, count(*) filter (where school_id is distinct from $1) as other from sign_in_attempts", [A])).rows[0];
    assert.ok(Number(r.n) > 0);
    assert.equal(Number(r.other), 0);
    await rejects(db.app.query("delete from sign_in_attempts"), "42501", /permission denied/);
  } finally {
    await db.app.query("rollback");
  }
});

// ===================== wrong-guess limits: per device =====================

test("a device: after 5 wrong in 15 minutes it waits 30 s, doubling to 5 minutes; after 10 wrong in an hour it's locked 15 minutes", async () => {
  const dev = device();
  for (let i = 0; i < 5; i++) assert.equal((await codeSignIn("wrong00000", dev)).outcome, "wrong");
  let r = await codeSignIn("acode008xx", dev);
  assert.equal(r.outcome, "wait", "the 6th try straight away must wait, even with the right code");
  assert.ok(r.wait_seconds > 25 && r.wait_seconds <= 30, `about 30 s (${r.wait_seconds})`);
  // each wait doubles: 30, 60, 120, 240, then 300 (the most)
  for (const secs of [30, 60, 120, 240]) {
    await shift(dev, secs - 3);
    assert.equal((await codeSignIn("wrong00000", dev)).outcome, "wait", `still waiting before ${secs} s`);
    await shift(dev, 4);
    assert.equal((await codeSignIn("wrong00000", dev)).outcome, "wrong", `may try after ${secs} s`);
  }
  r = await codeSignIn("acode008xx", dev);
  assert.equal(r.outcome, "wait");
  assert.ok(r.wait_seconds > 290 && r.wait_seconds <= 300, `capped at 5 minutes (${r.wait_seconds})`);
  await shift(dev, 301);
  r = await codeSignIn("wrong00000", dev); // the 10th wrong in the hour
  assert.equal(r.outcome, "device-locked");
  assert.equal(r.wait_seconds, 900);
  assert.equal((await codeSignIn("acode008xx", dev)).outcome, "device-locked", "locked: even the right code is refused");
  assert.equal((await codeSignIn("acode008xx", device())).outcome, "ok", "another device is not affected");
  // the lock ends by itself after 15 minutes, and the count starts again
  await shift(dev, 14 * 60);
  assert.equal((await codeSignIn("acode008xx", dev)).outcome, "device-locked");
  await shift(dev, 61);
  assert.equal((await codeSignIn("acode008xx", dev)).outcome, "ok");
});

test("the company can clear a lock early; server code can't", async () => {
  const dev = device();
  for (let i = 0; i < 9; i++) {
    await codeSignIn("wrong00000", dev);
    await shift(dev, 301);
  }
  assert.equal((await codeSignIn("wrong00000", dev)).outcome, "device-locked");
  await rejects(db.app.query("update sign_in_locks set cleared_at = now() where key = $1", [dev]), "42501", /permission denied/);
  const u = await db.company.query("update sign_in_locks set cleared_at = now(), cleared_by = $2 where key = $1 and cleared_at is null", [dev, db.data.companyUser.id]);
  assert.equal(u.rowCount, 1);
  assert.equal((await codeSignIn("acode009xx", dev)).outcome, "ok");
});

test("a device id is required and must look like one", async () => {
  await rejects(db.app.query("select * from code_sign_in('acode001xx', null, '203.0.113.1', 'x')"), "22023");
  await rejects(db.app.query("select * from code_sign_in('acode001xx', 'short', '203.0.113.1', 'x')"), "22023");
  await rejects(db.app.query("select * from code_sign_in('acode001xx', $1, '', 'x')", [device()]), "22023");
});

// ===================== wrong-guess limits: per network =====================

test("a network: past the slow-down number every try waits; past the lock number new devices are locked out; known devices are neither slowed nor locked", async () => {
  const net = network();
  const known = device();
  await db.admin.query(`insert into sign_in_attempts (method, kind, outcome, school_id, student_id, device, network, at)
                        values ('code', 'student', 'ok', $1, $2, $3, $4, now() - interval '3 days')`, [A, a.students[1].id, known, net]);
  const stale = device();
  await db.admin.query(`insert into sign_in_attempts (method, kind, outcome, school_id, student_id, device, network, at)
                        values ('code', 'student', 'ok', $1, $2, $3, $4, now() - interval '31 days')`, [A, a.students[1].id, stale, net]);
  // smaller numbers for the test, so it doesn't need 300 tries (restored after)
  await db.admin.query(`update company_settings set value = jsonb_set(jsonb_set(value, '{network,slow_after}', '3'), '{network,lock_after}', '6') where key = 'sign_in_limits'`);
  try {
    // a guesser who changes device every try (so device limits never apply)
    for (let i = 0; i < 3; i++) assert.equal((await codeSignIn("wrong00000", device(), net)).slow_seconds, 0);
    let r = await codeSignIn("wrong00000", device(), net);
    assert.deepEqual([r.outcome, r.slow_seconds], ["wrong", 5], "past 3 wrong: every try from the network waits 5 s");
    assert.equal((await codeSignIn("acode002xx", device(), net)).slow_seconds, 5, "the wait applies to every try from that network");
    // except from a device that signed in properly in the last 30 days (J, 21 Dec 2026)
    r = await codeSignIn("acode002xx", known, net);
    assert.deepEqual([r.outcome, r.slow_seconds], ["ok", 0], "a known device isn't slowed down");
    assert.equal((await codeSignIn("wrong00000", known, net)).slow_seconds, 0, "not even for a wrong try");
    // (an empty code, so this try neither signs the stale device in nor counts as wrong)
    r = await codeSignIn("", stale, net);
    assert.deepEqual([r.outcome, r.slow_seconds], ["empty", 5], "signed in properly over 30 days ago: slowed down");
    r = await codeSignIn("wrong00000", device(), net); // the 6th wrong (the known device's wrong try was the 5th)
    assert.equal(r.outcome, "network-locked");
    assert.equal(r.wait_seconds, 600);
    assert.equal((await codeSignIn("acode002xx", device(), net)).outcome, "network-locked", "a new device on the network is refused");
    assert.equal((await codeSignIn("acode002xx", stale, net)).outcome, "network-locked", "signed in properly over 30 days ago: not known");
    r = await codeSignIn("acode002xx", known, net);
    assert.deepEqual([r.outcome, r.slow_seconds], ["ok", 0], "a device that signed in properly in the last 30 days gets in, without waiting");
    assert.equal((await codeSignIn("acode002xx", device(), network())).outcome, "ok", "another network is not affected");
    // the lock ends by itself after 10 minutes
    await db.admin.query(`update sign_in_locks set locked_at = locked_at - interval '11 minutes', locked_until = locked_until - interval '11 minutes' where key = $1`, [net]);
    await db.admin.query(`update sign_in_attempts set at = at - interval '11 minutes' where network = $1 and at > now() - interval '1 hour'`, [net]);
    assert.equal((await codeSignIn("acode002xx", device(), net)).outcome, "ok");
  } finally {
    await db.admin.query(`update company_settings set value = jsonb_set(jsonb_set(value, '{network,slow_after}', '100'), '{network,lock_after}', '300') where key = 'sign_in_limits'`);
  }
});

// ===================== codes that may be shared (a flag, not a lock) =====================

test("a code signed in on more than 8 devices in 24 hours is flagged to its own school; a new code clears it", async () => {
  const st = a.students[9];
  for (let i = 0; i < 9; i++) assert.equal((await codeSignIn("acode010xx", device())).outcome, "ok", "never locked");
  const flagged = async (school) => {
    await db.app.query("begin");
    await db.app.query("select set_config('app.school_id', $1, true)", [school]);
    try {
      return (await db.app.query("select * from codes_maybe_shared()")).rows;
    } finally {
      await db.app.query("rollback");
    }
  };
  assert.deepEqual((await flagged(A)).filter((r) => r.student_id === st.id), [{ student_id: st.id, kind: "student", devices: "9" }]);
  assert.deepEqual(await flagged(B), [], "school B sees nothing of A's");
  await db.admin.query("update student_codes set sign_in_code = 'anewcode10' where student_id = $1", [st.id]);
  try {
    assert.deepEqual((await flagged(A)).filter((r) => r.student_id === st.id), []);
  } finally {
    await db.admin.query("update student_codes set sign_in_code = 'acode010xx' where student_id = $1", [st.id]);
  }
});

// ===================== start_request: the school comes from the account =====================

test("start_request sets the school from the account alone; that school's rows only", async () => {
  const st = a.students[0];
  const r = await startAs(`stu_${st.id}`, new Date(), async (row) => {
    const seen = (await db.app.query("select distinct school_id from students")).rows.map((x) => x.school_id);
    const setting = (await db.app.query("select current_setting('app.school_id') as s, current_setting('app.person_id') as p, current_setting('app.role') as r")).rows[0];
    return { row, seen, setting };
  });
  assert.deepEqual(r.row, { kind: "student", school_id: A, person_id: st.id, role: "student" });
  assert.deepEqual(r.seen, [A]);
  assert.deepEqual(r.setting, { s: A, p: st.id, r: "student" });
  // the setting ends with the transaction
  assert.equal(await count(db.app, "select count(*) as n from students"), 0);
});

test("start_request: staff get their school and role from their staff row", async () => {
  await db.admin.query("update staff set firebase_uid = 'uid-leader-b' where id = $1", [b.leader.id]);
  try {
    assert.deepEqual(await startAs("uid-leader-b"), { kind: "staff", school_id: B, person_id: b.leader.id, role: "leader" });
  } finally {
    await db.admin.query("update staff set firebase_uid = null where id = $1", [b.leader.id]);
  }
});

test("start_request refuses: unknown or company accounts, a second account in one transaction", async () => {
  assert.deepEqual(await startAs("no-such-uid"), { refused: "no-account" });
  assert.deepEqual(await startAs("stu_szzzzzzzz"), { refused: "no-account" });
  assert.deepEqual(await startAs(""), { refused: "not-signed-in" });
  await db.admin.query("update company_users set firebase_uid = 'uid-company' where id = $1", [db.data.companyUser.id]);
  try {
    assert.deepEqual(await startAs("uid-company"), { refused: "company-account" });
  } finally {
    await db.admin.query("update company_users set firebase_uid = null where id = $1", [db.data.companyUser.id]);
  }
  const twice = await startAs(`stu_${a.students[0].id}`, new Date(), async () => {
    try {
      await db.app.query("select * from start_request($1, now())", [`stu_${b.students[0].id}`]);
      return "allowed";
    } catch (e) {
      return e.hint;
    }
  });
  assert.equal(twice, "already-started");
  // a school set by hand first can't be "confirmed" by start_request
  await db.app.query("begin");
  try {
    await db.app.query("select set_config('app.school_id', $1, true)", [B]);
    await rejects(db.app.query("select * from start_request($1, now())", [`stu_${a.students[0].id}`]), "28000");
  } finally {
    await db.app.query("rollback");
  }
});

test("start_request: sign-ins end at midnight UK time (students, staff) or after 30 days (parents)", async () => {
  const st = a.students[1];
  assert.equal((await startAs(`stu_${st.id}`, yesterday())).refused, "expired");
  await db.admin.query(`insert into settings (school_id, scope, key, value) values ($1, 'school', 'parentOn', 'true')`, [A]);
  try {
    assert.equal((await startAs(`par_${st.id}`, yesterday())).kind, "parent", "a parent's sign-in lasts 30 days");
    assert.equal((await startAs(`par_${st.id}`, new Date(Date.now() - 29 * 86400e3))).kind, "parent");
    assert.equal((await startAs(`par_${st.id}`, new Date(Date.now() - 31 * 86400e3))).refused, "expired");
  } finally {
    await db.admin.query(`delete from settings where school_id = $1 and key = 'parentOn'`, [A]);
  }
  assert.equal((await startAs(`par_${st.id}`)).refused, "parent-off", "parent access switched off: refused at once");
  await db.admin.query("update staff set firebase_uid = 'uid-teacher-a' where id = $1", [a.teacher.id]);
  try {
    assert.equal((await startAs("uid-teacher-a", yesterday())).refused, "expired");
  } finally {
    await db.admin.query("update staff set firebase_uid = null where id = $1", [a.teacher.id]);
  }
  // midnight is UK midnight: the database works it out in Europe/London
  const m = (await db.admin.query(`select ((date_trunc('day', now() at time zone 'Europe/London')) at time zone 'Europe/London') as m`)).rows[0].m;
  assert.equal((await startAs(`stu_${st.id}`, new Date(m.getTime() - 1000))).refused, "expired");
  assert.equal((await startAs(`stu_${st.id}`, new Date(m.getTime() + 1000))).kind, "student");
});

test("start_request: a changed code signs that student (or parent) out everywhere at once", async () => {
  const st = a.students[2];
  const before = new Date(Date.now() - 60e3);
  assert.equal((await startAs(`stu_${st.id}`, before)).kind, "student");
  await db.admin.query("update student_codes set sign_in_code = 'achanged03' where student_id = $1", [st.id]);
  assert.equal((await startAs(`stu_${st.id}`, before)).refused, "signed-out");
  assert.equal((await startAs(`stu_${st.id}`, new Date(Date.now() + 2000))).kind, "student", "a sign-in with the new code works");
  await db.admin.query(`insert into settings (school_id, scope, key, value) values ($1, 'school', 'parentOn', 'true')`, [A]);
  try {
    assert.equal((await startAs(`par_${st.id}`, before)).kind, "parent", "the parent code didn't change");
    await db.admin.query("update student_codes set parent_code = 'apchanged3' where student_id = $1", [st.id]);
    assert.equal((await startAs(`par_${st.id}`, before)).refused, "signed-out");
  } finally {
    await db.admin.query(`delete from settings where school_id = $1 and key = 'parentOn'`, [A]);
    await db.admin.query("update student_codes set sign_in_code = 'acode003xx', parent_code = 'aprnt003xx' where student_id = $1", [st.id]);
  }
});

test("start_request refuses a school that is off, a student who has left, staff made inactive or signed out", async () => {
  const st = b.students[4];
  await db.admin.query("update schools set status = 'off' where id = $1", [B]);
  try {
    assert.equal((await startAs(`stu_${st.id}`)).refused, "school-off");
  } finally {
    await db.admin.query("update schools set status = 'active' where id = $1", [B]);
  }
  await db.admin.query("update students set left_at = now() where id = $1", [st.id]);
  assert.equal((await startAs(`stu_${st.id}`)).refused, "left");
  await db.admin.query("update students set left_at = null where id = $1", [st.id]);
  await db.admin.query("update staff set firebase_uid = 'uid-teacher-b' where id = $1", [b.teacher.id]);
  try {
    const t0 = new Date(Date.now() - 60e3);
    assert.equal((await startAs("uid-teacher-b", t0)).role, "teacher");
    await db.admin.query("update staff set signed_out_before = now() where id = $1", [b.teacher.id]);
    assert.equal((await startAs("uid-teacher-b", t0)).refused, "signed-out");
    await db.admin.query("update staff set active = false where id = $1", [b.teacher.id]);
    assert.equal((await startAs("uid-teacher-b")).refused, "staff-inactive");
  } finally {
    await db.admin.query("update staff set firebase_uid = null, active = true, signed_out_before = null where id = $1", [b.teacher.id]);
  }
});

// ===================== staff sign-in: Google and Microsoft alike =====================

// account: the Google or Microsoft account's own id; by default one per sign-in account (uid)
const staffSignIn = async (uid, provider, email, verified, org, bind = true, account = `acct-${uid}`) =>
  (await db.app.query("select * from staff_sign_in($1, $2, $3, $4, $5, $6, $7, '203.0.113.9', 'test browser')", [uid, provider, email, verified, org, account, bind])).rows[0];

for (const P of [
  { provider: "google", org: "testa.example.invalid", otherSchool: "testb.example.invalid", personal: null },
  { provider: "microsoft", org: TENANT_A, otherSchool: TENANT_B, personal: OTHER_TENANT },
]) {
  test(`${P.provider}: in only if the email matches a staff row AND the account is the school's own; then tied to that account`, async () => {
    const email = `staff.${P.provider}@testa.example.invalid`;
    const st = (await db.admin.query(`insert into staff (school_id, name, email, role) values ($1, $2, $3, 'teacher') returning id`, [A, `Test Staff ${P.provider}`, email])).rows[0].id;
    const uid = `uid-${P.provider}-1`;
    // personal account, or another school's Workspace / tenant, with the right email: refused, logged against the staff row
    for (const org of [P.personal, P.otherSchool, ""]) {
      const r = await staffSignIn(`uid-${P.provider}-x`, P.provider, email, true, org);
      assert.equal(r.outcome, "not-school-account", `org ${org}`);
    }
    const logged = (await db.admin.query(`select school_id, staff_id, kind, method from sign_in_attempts where staff_id = $1 and outcome = 'not-school-account'`, [st])).rows;
    assert.equal(logged.length, 3);
    assert.deepEqual(logged[0], { school_id: A, staff_id: st, kind: "staff", method: P.provider });
    // an email at the school's own domain with no staff row: refused, with no school link
    assert.equal((await staffSignIn(`uid-${P.provider}-y`, P.provider, `nobody.${P.provider}@testa.example.invalid`, true, P.org)).outcome, "not-staff");
    // the check before the account is made doesn't tie it
    assert.equal((await staffSignIn(uid, P.provider, email, true, P.org, false)).outcome, "ok");
    assert.equal((await db.admin.query("select firebase_uid from staff where id = $1", [st])).rows[0].firebase_uid, null);
    // the right person: in, and tied
    const r = await staffSignIn(uid, P.provider, email.toUpperCase(), true, P.org);
    assert.deepEqual([r.outcome, r.kind, r.school_id, r.staff_id], ["ok", "staff", A, st]);
    const row = (await db.admin.query("select firebase_uid, signed_in_with, provider_account_id, bound_at from staff where id = $1", [st])).rows[0];
    assert.deepEqual([row.firebase_uid, row.signed_in_with, row.provider_account_id, !!row.bound_at], [uid, P.provider, `acct-${uid}`, true]);
    assert.deepEqual(await startAs(uid), { kind: "staff", school_id: A, person_id: st, role: "teacher" });
    // after that only that account works: another account with the same email is refused
    assert.equal((await staffSignIn(`uid-${P.provider}-2`, P.provider, email, true, P.org)).outcome, "bound-to-other-account");
    // and so is a different Google or Microsoft account that Firebase folded into the same sign-in account
    assert.equal((await staffSignIn(uid, P.provider, email, true, P.org, true, "acct-someone-else")).outcome, "bound-to-other-account");
    assert.equal((await staffSignIn(uid, P.provider, email, true, P.org, true, null)).outcome, "bound-to-other-account");
    // the tied account must still come from the school's own Workspace / tenant, through the same provider
    assert.equal((await staffSignIn(uid, P.provider, email, true, P.otherSchool)).outcome, "not-school-account");
    const other = P.provider === "google" ? "microsoft" : "google";
    assert.equal((await staffSignIn(uid, other, email, true, other === "google" ? "testa.example.invalid" : TENANT_A)).outcome, "bound-to-other-account");
    assert.equal((await staffSignIn(uid, P.provider, email, true, P.org)).outcome, "ok");
    // made inactive, or the school switched off: refused
    await db.admin.query("update staff set active = false where id = $1", [st]);
    assert.equal((await staffSignIn(uid, P.provider, email, true, P.org)).outcome, "staff-inactive");
    await db.admin.query("update staff set active = true where id = $1", [st]);
    await db.admin.query("update schools set status = 'off' where id = $1", [A]);
    try {
      assert.equal((await staffSignIn(uid, P.provider, email, true, P.org)).outcome, "school-off");
    } finally {
      await db.admin.query("update schools set status = 'active' where id = $1", [A]);
    }
  });
}

test("google needs a verified email; microsoft relies on the school's own tenant instead", async () => {
  await db.admin.query(`insert into staff (school_id, name, email, role) values ($1, 'Test Unverified G', 'unverified.g@testa.example.invalid', 'teacher'),
                        ($1, 'Test Unverified M', 'unverified.m@testa.example.invalid', 'teacher')`, [A]);
  assert.equal((await staffSignIn("uid-unv-g", "google", "unverified.g@testa.example.invalid", false, "testa.example.invalid")).outcome, "email-not-verified");
  assert.equal((await staffSignIn("uid-unv-m", "microsoft", "unverified.m@testa.example.invalid", false, TENANT_A)).outcome, "ok");
});

test("staff sign-in refuses: no email, the same email in two schools, other sign-in methods", async () => {
  assert.equal((await staffSignIn("uid-noemail", "google", "", true, "testa.example.invalid")).outcome, "no-email");
  await db.admin.query(`insert into staff (school_id, name, email, role) values ($1, 'Test Twice A', 'twice@shared.example.invalid', 'teacher')`, [A]);
  await db.admin.query(`insert into staff (school_id, name, email, role) values ($1, 'Test Twice B', 'twice@shared.example.invalid', 'teacher')`, [B]);
  await db.admin.query(`insert into sign_in_orgs (school_id, provider, org) values ($1, 'google', 'shared.example.invalid'), ($2, 'google', 'shared.example.invalid')`, [A, B]);
  assert.equal((await staffSignIn("uid-twice", "google", "twice@shared.example.invalid", true, "shared.example.invalid")).outcome, "several-matches");
  assert.equal((await staffSignIn("uid-pw", "password", a.admin.email, true, null)).outcome, "not-allowed");
  // without the provider's own account id, a row can't be tied
  assert.equal((await staffSignIn("uid-noacct", "google", a.admin.email, true, "testa.example.invalid", true, null)).outcome, "not-allowed");
});

test("company account: Google only, verified email, tied on first sign-in; school sites then refuse it", async () => {
  const co = db.data.companyUser;
  assert.equal((await staffSignIn("uid-co-ms", "microsoft", co.email, true, TENANT_A)).outcome, "not-allowed");
  assert.equal((await staffSignIn("uid-co-unv", "google", co.email, false, null)).outcome, "email-not-verified");
  const r = await staffSignIn("uid-co", "google", co.email, true, null);
  assert.deepEqual([r.outcome, r.kind, r.company_user_id, r.school_id], ["ok", "company", co.id, null]);
  assert.deepEqual((await db.admin.query("select firebase_uid, provider_account_id from company_users where id = $1", [co.id])).rows[0],
    { firebase_uid: "uid-co", provider_account_id: "acct-uid-co" });
  assert.equal((await staffSignIn("uid-co", "google", co.email, true, null)).outcome, "ok");
  // a different Google account folded into it: refused; no account id passed (after the second step): the second step guards
  assert.equal((await staffSignIn("uid-co", "google", co.email, true, null, true, "acct-someone-else")).outcome, "bound-to-other-account");
  assert.equal((await staffSignIn("uid-co", "google", co.email, true, null, true, null)).outcome, "ok");
  assert.deepEqual(await startAs("uid-co"), { refused: "company-account" });
  // a company email that is also a staff email can't be told apart: refused
  await db.admin.query("update company_users set firebase_uid = null, provider_account_id = null where id = $1", [co.id]);
  await db.admin.query(`insert into staff (school_id, name, email, role) values ($1, 'Test Clash', $2, 'teacher')`, [B, co.email]);
  try {
    assert.equal((await staffSignIn("uid-co", "google", co.email, true, null)).outcome, "several-matches");
  } finally {
    await db.admin.query("delete from staff where email = $1", [co.email]);
    await db.admin.query("update company_users set firebase_uid = 'uid-co', provider_account_id = 'acct-uid-co' where id = $1", [co.id]);
  }
});

// ===================== the company console =====================

test("console: company account only, with the second step, within 8 hours, used in the last 30 minutes", async () => {
  const co = db.data.companyUser;
  await db.admin.query("update company_users set firebase_uid = 'uid-co' where id = $1", [co.id]);
  const consoleAs = async (uid, authTime, second) => {
    await db.company.query("begin");
    try {
      return { user: (await db.company.query("select console_request($1, $2, $3) as u", [uid, authTime, second])).rows[0].u };
    } catch (e) {
      if (e.code === "28000") return { refused: e.hint };
      throw e;
    } finally {
      await db.company.query("commit");
    }
  };
  const t = new Date(Math.floor(Date.now() / 1000) * 1000 - 60e3);
  assert.deepEqual(await consoleAs("uid-teacher-x", t, true), { refused: "not-company" });
  assert.deepEqual(await consoleAs("uid-co", t, false), { refused: "no-second-step" });
  assert.deepEqual(await consoleAs("uid-co", new Date(Date.now() - 8.1 * 3600e3), true), { refused: "expired" });
  assert.deepEqual(await consoleAs("uid-co", t, true), { user: co.id });
  await db.admin.query("update console_sessions set last_seen_at = now() - interval '29 minutes' where company_user_id = $1 and auth_time = $2", [co.id, t]);
  assert.deepEqual(await consoleAs("uid-co", t, true), { user: co.id }, "used within 30 minutes: still in");
  await db.admin.query("update console_sessions set last_seen_at = now() - interval '31 minutes' where company_user_id = $1 and auth_time = $2", [co.id, t]);
  assert.deepEqual(await consoleAs("uid-co", t, true), { refused: "idle" });
  assert.deepEqual(await consoleAs("uid-co", t, true), { refused: "idle" }, "stays signed out");
  // a school account is not a console account, and server code for the school sites can't call it
  await db.admin.query("update staff set firebase_uid = 'uid-admin-a' where id = $1", [a.admin.id]);
  try {
    assert.deepEqual(await consoleAs("uid-admin-a", t, true), { refused: "not-company" });
  } finally {
    await db.admin.query("update staff set firebase_uid = null where id = $1", [a.admin.id]);
  }
  await rejects(db.app.query("select console_request('uid-co', now(), true)"), "42501", /permission denied/);
});

test("the company sees every school's attempts without person links, and full rows only while a school is open", async () => {
  const cols = (await db.company.query("select * from company_sign_in_attempts limit 1")).fields.map((f) => f.name);
  assert.deepEqual(cols, ["school", "method", "kind", "outcome", "device", "network", "browser", "at"]);
  const schools = (await db.company.query("select distinct school from company_sign_in_attempts order by 1")).rows.map((r) => r.school);
  assert.deepEqual(schools, [A, B, null]);
  const full = (await db.company.query("select count(*) filter (where school_id is not null) as s, count(*) as n from sign_in_attempts")).rows[0];
  assert.equal(Number(full.s), 0, "no school's full rows without opening it");
  assert.ok(Number(full.n) > 0, "attempts with no school are visible");
  await rejects(db.app.query("select * from company_sign_in_attempts"), "42501", /permission denied/);
});
