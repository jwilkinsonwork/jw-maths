// Staff accounts that may be shared (J, 21 Dec 2026): flagged when used on more than 3 devices within the same
// 15 minutes. Never locked. The school sees who; the company sees which school.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { start, signInWithProvider, googleClaims } from "./harness.js";

let t, token, id;
const dev = (n) => `test-staff-device-${n}`;
const use = (n, tok = token) => t.request("/api/me", { token: tok, headers: { ...(n === null ? {} : { "X-Device": typeof n === "string" ? n : dev(n) }), "User-Agent": "test browser" } });
const flags = async () => (await t.admin.query("select school_id, staff_id, devices from staff_shared_flags where staff_id = $1", [id])).rows;
const ago = (n, minutes) => t.admin.query("update staff_devices set last_seen_at = now() - make_interval(mins => $3) where staff_id = $1 and device = $2", [id, dev(n), minutes]);
const reset = async () => { await t.admin.query("delete from staff_devices where staff_id = $1", [id]); await t.admin.query("delete from staff_shared_flags where staff_id = $1", [id]); };

before(async () => {
  t = await start();
  id = t.data.a.teacher.id;
  await t.admin.query("update staff set email = 'teacher.a@testa.example.invalid' where id = $1", [id]);
  token = (await signInWithProvider("google", googleClaims("g-teacher", "teacher.a@testa.example.invalid", "testa.example.invalid"))).idToken;
  await reset();
});
after(async () => t && t.stop());

test("three devices at once is fine; a fourth is flagged, and nobody is locked out", async () => {
  for (const n of [1, 2, 3, 1, 2]) assert.equal((await use(n)).status, 200);
  assert.deepEqual(await flags(), []);
  assert.equal((await use(4)).status, 200, "flagged, not locked");
  assert.deepEqual(await flags(), [{ school_id: "testa", staff_id: id, devices: 4 }]);
  assert.equal((await use(5)).status, 200);
  assert.equal((await use(1)).status, 200);
  assert.deepEqual((await flags()).map((f) => f.devices), [5], "one row for the day, with the most devices");
});

test("four devices across a day, but never within the same 15 minutes, isn't flagged", async () => {
  await reset();
  for (const n of [1, 2, 3]) await use(n);
  await ago(1, 16);
  await use(4);
  assert.deepEqual(await flags(), []);
  await use(1); // back on the first device: now four within 15 minutes
  assert.deepEqual((await flags()).map((f) => f.devices), [4]);
});

test("a missing or made-up device id never stops a request and isn't counted", async () => {
  await reset();
  for (const d of [null, "short", "x".repeat(65), "not a valid device id!!"]) assert.equal((await use(d)).status, 200);
  assert.equal((await t.admin.query("select count(*)::int as n from staff_devices where staff_id = $1", [id])).rows[0].n, 0);
});

test("both numbers are the company setting", async () => {
  await reset();
  const old = (await t.admin.query("select value from company_settings where key = 'sign_in_limits'")).rows[0].value;
  assert.deepEqual([old.shared_staff_devices, old.shared_staff_minutes], [3, 15]);
  await t.admin.query("update company_settings set value = value || '{\"shared_staff_devices\": 1}' where key = 'sign_in_limits'");
  try {
    await use(1);
    assert.deepEqual(await flags(), []);
    await use(2);
    assert.equal((await flags()).length, 1);
  } finally {
    await t.admin.query("update company_settings set value = $1 where key = 'sign_in_limits'", [old]);
  }
});

test("students aren't counted here, and a request can't name another staff member", async () => {
  await reset();
  const s = await t.codeSignIn("acode001xx");
  const before = (await t.admin.query("select count(*)::int as n from staff_devices")).rows[0].n;
  for (const n of [11, 12, 13, 14]) await use(n, s.idToken);
  assert.equal((await t.admin.query("select count(*)::int as n from staff_devices")).rows[0].n, before);
  await t.request("/api/me", { token, headers: { "X-Device": dev(20) }, body: { staff_id: t.data.b.teacher.id, person_id: t.data.a.admin.id } });
  assert.deepEqual((await t.admin.query("select staff_id from staff_devices where device = $1", [dev(20)])).rows, [{ staff_id: id }]);
});

test("the company sees the school and the count without a name; school B sees nothing of school A's", async () => {
  await reset();
  for (const n of [1, 2, 3, 4]) await use(n);
  const r = await t.company.query("select * from company_staff_shared_flags where school = 'testa' and devices = 4");
  assert.deepEqual(r.fields.map((f) => f.name), ["school", "day", "devices", "first_at", "last_at"]);
  assert.ok(r.rows.length >= 1);
  assert.equal((await t.company.query("select * from staff_shared_flags")).rows.length, 0, "who it is: only with the school open");
  const school = await t.connect("platform_test_app");
  try {
    await assert.rejects(school.query("select * from company_staff_shared_flags"), /permission denied/);
    for (const [who, n] of [["testb", 0], ["testa", 1]]) {
      await school.query("begin");
      await school.query("select set_config('app.school_id', $1, true)", [who]);
      assert.equal((await school.query("select * from staff_shared_flags where staff_id = $1", [id])).rows.length, n, who);
      await school.query("rollback");
    }
  } finally {
    await school.end();
  }
});
