// Student and parent sign-in with a code, through the server, as a browser would do it: the code alone finds the
// school; the wrong-guess limits answer with 429 and Retry-After; every try is logged, never with the typed code;
// the network is the one Google's front end saw, never what the client writes (platform/DECISIONS.md, 21 Dec 2026).
// The limit numbers and their timing are proven in platform/db/test/sign_in.test.js; this file proves the server
// passes them through.
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { start, claimsOf, emulatorAccounts } from "./harness.js";
import { DEVICE_RE } from "../src/network.js";

let t;
before(async () => { t = await start(); });
after(async () => t && t.stop());
beforeEach(async () => {
  await t.admin.query("truncate sign_in_attempts, sign_in_locks");
  t.slept.length = 0;
});

const attempts = async () => (await t.admin.query(
  "select outcome, kind, school_id, student_id, device, network, browser from sign_in_attempts order by at, id")).rows;

test("a student's code finds their school and signs them in as that student", async () => {
  const r = await t.codeSignIn("acode001xx");
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.equal(r.json.kind, "student");
  assert.equal(claimsOf(r.idToken).user_id, "stu_satest001");
  assert.match(r.json.device, DEVICE_RE, "a new device id for the browser to keep");
  // the same for school B, with no school named anywhere
  const b = await t.codeSignIn("bcode002xx");
  assert.equal(claimsOf(b.idToken).user_id, "stu_sbtest002");
  // "Signed in", for the staff Sign-ins report, in the student's own school and current class
  const rows = (await t.admin.query(
    "select school_id, student_id, class_id is not null as has_class from sign_ins where what = 'Signed in' and at > now() - interval '1 minute' order by at")).rows;
  assert.deepEqual(rows, [
    { school_id: "testa", student_id: "satest001", has_class: true },
    { school_id: "testb", student_id: "sbtest002", has_class: true },
  ]);
  // the accounts are code accounts only: no email, no password, no provider
  const acc = (await emulatorAccounts()).filter((u) => u.localId.startsWith("stu_"));
  assert.deepEqual(acc.map((u) => u.localId).sort(), ["stu_satest001", "stu_sbtest002"]);
  for (const u of acc) assert.ok(!u.email && !u.passwordHash && !(u.providerUserInfo || []).length);
});

test("typing is forgiven (case and spaces); an empty code is a different answer from a wrong one", async () => {
  assert.equal((await t.codeSignIn("  ACODE 001XX ")).status, 200);
  const empty = await t.request("/sign-in/code", { body: { code: "   " } });
  assert.deepEqual([empty.status, empty.json.outcome], [400, "empty"]);
  const wrong = await t.request("/sign-in/code", { body: { code: "acode999xx" } });
  assert.deepEqual([wrong.status, wrong.json.outcome], [401, "wrong"]);
  const long = await t.request("/sign-in/code", { body: { code: "a".repeat(500) } });
  assert.deepEqual([long.status, long.json.outcome], [401, "wrong"]);
  const notText = await t.request("/sign-in/code", { body: { code: { school: "testa" } } });
  assert.deepEqual([notText.status, notText.json.outcome], [400, "empty"]);
  assert.equal((await t.request("/sign-in/code")).status, 405, "GET is refused");
});

test("parent codes: refused while the school's parent access is off, then signed in as the child's parent", async () => {
  const off = await t.codeSignIn("aprnt003xx");
  assert.deepEqual([off.status, off.json.outcome], [403, "parent-off"]);
  await t.admin.query(`insert into settings (school_id, scope, key, value) values ('testa', 'school', 'parentOn', 'true')
                       on conflict do nothing`);
  try {
    const on = await t.codeSignIn("aprnt003xx");
    assert.equal(on.status, 200, JSON.stringify(on.json));
    assert.equal(on.json.kind, "parent");
    assert.equal(claimsOf(on.idToken).user_id, "par_satest003");
    const signedIn = (await t.admin.query(
      "select count(*)::int as n from sign_ins where student_id = 'satest003' and what = 'Signed in' and at > now() - interval '1 minute'")).rows[0].n;
    assert.equal(signedIn, 0, "a parent signing in isn't the student signing in");
  } finally {
    await t.admin.query(`delete from settings where school_id = 'testa' and key = 'parentOn'`);
  }
});

test("a school switched off, or a student who has left: refused, and the page is told which", async () => {
  await t.admin.query("update schools set status = 'off' where id = 'testb'");
  try {
    const r = await t.codeSignIn("bcode001xx");
    assert.deepEqual([r.status, r.json.outcome], [403, "school-off"]);
  } finally {
    await t.admin.query("update schools set status = 'active' where id = 'testb'");
  }
  await t.admin.query("update students set left_at = now() - interval '1 day' where id = 'satest004'");
  try {
    const r = await t.codeSignIn("acode004xx");
    assert.deepEqual([r.status, r.json.outcome], [403, "left"]);
  } finally {
    await t.admin.query("update students set left_at = null where id = 'satest004'");
  }
});

test("every try is logged with the network the front end saw, never the typed code or the client's own header", async () => {
  const device = "test-device-log-0001";
  await t.codeSignIn("acode002xx", { device, headers: { "X-Forwarded-For": "203.0.113.7, 198.51.100.9", "User-Agent": "TestBrowser/1.0" } });
  await t.request("/sign-in/code", { body: { code: "acode999xx", device }, headers: { "X-Forwarded-For": "203.0.113.7" } });
  const rows = await attempts();
  assert.deepEqual(rows.map((r) => [r.outcome, r.kind, r.school_id, r.student_id]), [
    ["ok", "student", "testa", "satest002"],
    ["wrong", null, null, null],
  ]);
  for (const r of rows) {
    assert.equal(r.network, "127.0.0.1", "the address the front end appended, not what the client wrote");
    assert.equal(r.device, device);
  }
  assert.equal(rows[0].browser, "TestBrowser/1.0");
  // the typed codes appear nowhere in the log
  const all = JSON.stringify((await t.admin.query("select * from sign_in_attempts")).rows);
  for (const code of ["acode002xx", "acode999xx"]) assert.ok(!all.includes(code), `${code} must not be stored`);
});

test("a device id that isn't one of ours is replaced, so it can't be used to dodge or aim the limits", async () => {
  for (const bad of ["short", "x".repeat(65), "has spaces in it!!", 12345, { a: 1 }]) {
    const r = await t.request("/sign-in/code", { body: { code: "acode999xx", device: bad } });
    assert.equal(r.status, 401);
    assert.match(r.json.device, DEVICE_RE);
    assert.notEqual(r.json.device, bad);
  }
});

test("wrong guesses on one device: after 5, the device waits (429 + Retry-After), even with a right code", async () => {
  const device = "test-device-wait-0001";
  for (let i = 0; i < 5; i += 1) {
    const r = await t.request("/sign-in/code", { body: { code: `acode9${i}9xx`, device } });
    assert.equal(r.status, 401);
  }
  const r = await t.request("/sign-in/code", { body: { code: "acode001xx", device } });
  assert.deepEqual([r.status, r.json.outcome], [429, "wait"]);
  assert.ok(r.json.wait > 0 && r.json.wait <= 30, `wait ${r.json.wait}`);
  assert.equal(r.headers.get("retry-after"), String(r.json.wait));
  assert.ok(!r.json.token);
  // another device on the same network isn't held up by this one
  const other = await t.codeSignIn("acode001xx", { device: "test-device-wait-0002" });
  assert.equal(other.status, 200);
});

test("a locked device and a locked network are refused with 429 until the lock ends or the company clears it", async () => {
  const device = "test-device-lock-0001";
  await t.admin.query(`insert into sign_in_locks (kind, key, locked_until) values ('device', $1, now() + interval '15 minutes')`, [device]);
  const r = await t.request("/sign-in/code", { body: { code: "acode001xx", device } });
  assert.deepEqual([r.status, r.json.outcome], [429, "device-locked"]);
  assert.ok(Number(r.headers.get("retry-after")) > 800);
  await t.admin.query("update sign_in_locks set cleared_at = now() where key = $1", [device]);
  assert.equal((await t.codeSignIn("acode001xx", { device })).status, 200, "cleared: signed in");

  await t.admin.query(`insert into sign_in_locks (kind, key, locked_until) values ('network', '127.0.0.1', now() + interval '10 minutes')`);
  const n = await t.request("/sign-in/code", { body: { code: "acode002xx", device: "test-device-lock-0002" } });
  assert.deepEqual([n.status, n.json.outcome], [429, "network-locked"]);
  // a device that signed in properly in the last 30 days isn't held up by its network's lock
  assert.equal((await t.codeSignIn("acode001xx", { device })).status, 200, "known device");
});

test("a network with many wrong tries slows every try down, then locks, except for known devices (limits lowered for the test)", async () => {
  await t.admin.query(`update company_settings set value = jsonb_set(jsonb_set(value, '{network,slow_after}', '3'), '{network,lock_after}', '6')
                       where key = 'sign_in_limits'`);
  try {
    // wrong tries from different devices on one network (as a guesser throwing device ids away would)
    for (let i = 0; i < 3; i += 1) await t.request("/sign-in/code", { body: { code: `acode8${i}8xx`, device: `test-device-net-000${i}` } });
    assert.deepEqual(t.slept, [], "no slowing yet");
    const slow = await t.codeSignIn("acode001xx", { device: "test-device-net-0100" });
    assert.equal(slow.status, 200, "a right code still works, after the wait");
    assert.deepEqual(t.slept, [5000], "the server waited 5 seconds before answering");
    for (let i = 3; i < 6; i += 1) await t.request("/sign-in/code", { body: { code: `acode8${i}8xx`, device: `test-device-net-000${i}` } });
    const locked = await t.request("/sign-in/code", { body: { code: "acode002xx", device: "test-device-net-0200" } });
    assert.deepEqual([locked.status, locked.json.outcome], [429, "network-locked"]);
    assert.ok(Number(locked.headers.get("retry-after")) > 0);
    // the device that signed in a moment ago is now a known device: it still gets in, without waiting
    t.slept.length = 0;
    assert.equal((await t.codeSignIn("acode001xx", { device: "test-device-net-0100" })).status, 200);
    assert.deepEqual(t.slept, [], "a known device isn't slowed down");
  } finally {
    await t.admin.query(`update company_settings set value = jsonb_set(jsonb_set(value, '{network,slow_after}', '100'), '{network,lock_after}', '300')
                         where key = 'sign_in_limits'`);
  }
});
