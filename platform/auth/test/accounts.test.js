// Deleting sign-in accounts with the people they belong to (step 1's deletion rules), and what a leftover account
// gets: nothing, because every request starts by finding the account's row in the database.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { start, auth, emulatorAccounts, signInWithProvider, googleClaims } from "./harness.js";
import { deleteSignInAccounts } from "../src/accounts.js";

let t;
before(async () => {
  t = await start();
  await t.admin.query(`insert into settings (school_id, scope, key, value) values ('testa', 'school', 'parentOn', 'true')`);
  await t.admin.query("update staff set email = 'teacher.a@testa.example.invalid' where id = $1", [t.data.a.teacher.id]);
});
after(async () => t && t.stop());

const ids = async () => (await emulatorAccounts()).map((u) => u.localId);

test("a deleted student's student and parent accounts get nothing, then are deleted", async () => {
  const s = await t.codeSignIn("acode005xx");
  const p = await t.codeSignIn("aprnt005xx");
  assert.equal(s.status, 200);
  assert.equal(p.status, 200);
  assert.ok((await ids()).includes("stu_satest005") && (await ids()).includes("par_satest005"));

  await t.admin.query("delete from students where id = 'satest005'");
  // left over: refused, since there is no row behind them
  for (const token of [s.idToken, p.idToken]) {
    const r = await t.request("/api/me", { token });
    assert.deepEqual([r.status, r.json.error], [401, "no-account"]);
  }
  const out = await deleteSignInAccounts(auth, { students: ["satest005"] });
  assert.deepEqual(out, { deleted: 2, errors: [] });
  const left = await ids();
  assert.ok(!left.includes("stu_satest005") && !left.includes("par_satest005"));
  // and their tokens no longer pass the sign-in check at all
  assert.equal((await t.request("/api/me", { token: s.idToken })).json.error, "bad-token");
  // the code no longer signs anyone in
  assert.equal((await t.codeSignIn("acode005xx")).status, 401);
});

test("a deleted staff member's account is deleted with them; other accounts are untouched", async () => {
  const g = await signInWithProvider("google", googleClaims("google-teacher-1", "teacher.a@testa.example.invalid", "testa.example.invalid"));
  assert.ok(g.idToken, g.error);
  const other = await t.codeSignIn("acode001xx");
  assert.equal(other.status, 200);
  const before = await ids();
  const out = await deleteSignInAccounts(auth, { staffUids: [g.localId, null] });
  assert.equal(out.deleted, 1);
  const after = await ids();
  assert.ok(!after.includes(g.localId));
  assert.deepEqual(after.sort(), before.filter((u) => u !== g.localId).sort());
  assert.equal((await t.request("/api/me", { token: other.idToken })).status, 200);
});
