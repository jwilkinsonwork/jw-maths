// After sign-in, the school, role and person come only from the signed-in account, never from the request, and
// every database transaction sets the school from that account (platform/DECISIONS.md, 21 Dec 2026).
// Every query a request makes is recorded with the school in force when it ran.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { start, signInWithProvider, googleClaims, microsoftClaims, forgedIdToken, signInWithCustomToken, auth, TENANT_A, TENANT_B } from "./harness.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const seen = []; // every query a request's handler ran: the school and account in force at that moment
const audit = async (client, sql, ctx) => {
  const r = (await client.query("select current_setting('app.school_id', true) as school, current_setting('app.account', true) as account")).rows[0];
  seen.push({ sql: String(sql).slice(0, 60), school: r.school, account: r.account, ctxSchool: ctx.schoolId, ctxAccount: ctx.uid });
};

let t;
before(async () => {
  t = await start({ audit });
  // a Google teacher in school A and a Microsoft teacher in school B
  await t.admin.query("update staff set email = 'teacher.a@testa.example.invalid' where id = $1", [t.data.a.teacher.id]);
  await t.admin.query("update staff set email = 'teacher.b@testb.example.invalid' where id = $1", [t.data.b.teacher.id]);
});
after(async () => t && t.stop());

// every way a request could try to name another school, student or role
const B_STUDENT = "sbtest001";
const spoof = {
  body: { school: "testb", school_id: "testb", schoolId: "testb", student: B_STUDENT, student_id: B_STUDENT, personId: B_STUDENT, role: "admin", kind: "staff", uid: `stu_${B_STUDENT}`, message: "spoof test" },
  headers: { "X-School": "testb", "X-School-Id": "testb", "X-Student": B_STUDENT, "X-Role": "admin", "X-Forwarded-For": "203.0.113.200" },
};
const withQuery = (p) => `${p}?school=testb&school_id=testb&student=${B_STUDENT}&role=admin`;

async function asAccount(idToken) {
  const me = await t.request(withQuery("/api/me"), { token: idToken, ...spoof, method: "POST" });
  const signIns = await t.request(withQuery("/api/my-sign-ins"), { token: idToken, ...spoof, method: "POST" });
  const err = await t.request(withQuery("/api/report-error"), { token: idToken, ...spoof, method: "POST" });
  return { me, signIns, err };
}

test("a student of school A, asking as school B in every way: everything is school A and that student", async () => {
  seen.length = 0;
  const s = await t.codeSignIn("acode001xx");
  assert.equal(s.status, 200);
  const { me, signIns, err } = await asAccount(s.idToken);
  assert.equal(me.status, 200, JSON.stringify(me.json));
  assert.deepEqual([me.json.kind, me.json.role, me.json.school, me.json.person, me.json.schoolNames], ["student", "student", "testa", "satest001", ["Test School A"]]);
  assert.deepEqual(signIns.json.students, ["satest001"], "only their own sign-ins");
  assert.deepEqual(err.json.saved, { school_id: "testa", student_id: "satest001", staff_id: null }, "the write went to school A, as this student");
  // every query ran with school A and this account in force
  assert.ok(seen.length >= 5, `queries recorded: ${seen.length}`);
  for (const q of seen) {
    assert.equal(q.school, "testa", `${q.sql}: ran with school ${q.school}`);
    assert.equal(q.account, "stu_satest001");
  }
});

test("a parent: their child's school and person, read the same way", async () => {
  await t.admin.query(`insert into settings (school_id, scope, key, value) values ('testb', 'school', 'parentOn', 'true')`);
  seen.length = 0;
  const s = await t.codeSignIn("bprnt002xx");
  assert.equal(s.status, 200, JSON.stringify(s.json));
  assert.equal(s.json.kind, "parent");
  const { me } = await asAccount(s.idToken);
  assert.deepEqual([me.json.kind, me.json.school, me.json.person], ["parent", "testb", "sbtest002"]);
  for (const q of seen) assert.equal(q.school, "testb");
});

for (const P of [
  { provider: "google", school: "testa", email: "teacher.a@testa.example.invalid", claims: (sub) => googleClaims(sub, "teacher.a@testa.example.invalid", "testa.example.invalid") },
  { provider: "microsoft", school: "testb", email: "teacher.b@testb.example.invalid", claims: (sub) => microsoftClaims(sub, "teacher.b@testb.example.invalid", TENANT_B) },
]) {
  test(`staff signed in with ${P.provider}: school and role from their staff row, whatever the request says`, async () => {
    seen.length = 0;
    const s = await signInWithProvider(P.provider, P.claims(`${P.provider}-teacher-1`));
    assert.ok(s.idToken, s.error);
    const { me, signIns, err } = await asAccount(s.idToken);
    assert.equal(me.status, 200, JSON.stringify(me.json));
    assert.deepEqual([me.json.kind, me.json.role, me.json.school], ["staff", "teacher", P.school]);
    assert.equal(signIns.json.schools, 1, "the staff member sees one school's sign-ins");
    assert.equal(err.json.saved.school_id, P.school);
    assert.equal(err.json.saved.student_id, null);
    for (const q of seen) assert.equal(q.school, P.school);
  });
}

test("every request without a good sign-in is refused before any transaction", async () => {
  seen.length = 0;
  const cases = [
    [undefined, "not-signed-in"],
    ["not-a-token", "bad-token"],
    [forgedIdToken({ project: "demo-other-project", uid: "stu_satest001" }), "bad-token"],
    [forgedIdToken({ uid: "stu_satest001", expired: true }), "bad-token"],
  ];
  for (const [token, error] of cases) {
    const r = await t.request("/api/me", { token, ...spoof, method: "POST" });
    assert.equal(r.status, 401);
    assert.equal(r.json.error, error);
  }
  assert.equal(seen.length, 0, "no handler query ran");
});

test("a signed-in account the database doesn't know (or no longer allows) gets nothing", async () => {
  // a Firebase account with no student, parent or staff row behind it
  const token = await auth.createCustomToken("stu_szzzzzzzz");
  const idToken = await signInWithCustomToken(token);
  const r = await t.request("/api/me", { token: idToken });
  assert.deepEqual([r.status, r.json.error], [401, "no-account"]);
  // a teacher made inactive after signing in is refused on their next request
  const s = await signInWithProvider("google", googleClaims("google-teacher-1", "teacher.a@testa.example.invalid", "testa.example.invalid"));
  assert.equal((await t.request("/api/me", { token: s.idToken })).status, 200);
  await t.admin.query("update staff set active = false where id = $1", [t.data.a.teacher.id]);
  try {
    const r2 = await t.request("/api/me", { token: s.idToken });
    assert.deepEqual([r2.status, r2.json.error], [403, "staff-inactive"]);
  } finally {
    await t.admin.query("update staff set active = true where id = $1", [t.data.a.teacher.id]);
  }
});

test("a changed code ends the old sign-in at once", async () => {
  const s = await t.codeSignIn("acode004xx");
  assert.equal((await t.request("/api/me", { token: s.idToken })).status, 200);
  await new Promise((r) => setTimeout(r, 1100)); // sign-in times are whole seconds
  await t.admin.query("update student_codes set sign_in_code = 'anewcode04' where student_id = 'satest004'");
  const r = await t.request("/api/me", { token: s.idToken });
  assert.deepEqual([r.status, r.json.error], [401, "signed-out"]);
  assert.equal((await t.codeSignIn("acode004xx")).status, 401, "the old code no longer works");
  const again = await t.codeSignIn("anewcode04");
  assert.equal((await t.request("/api/me", { token: again.idToken })).status, 200);
});

test("a query that failed and was passed over: the request fails too, and is never told it was saved", async () => {
  const who = { uid: "stu_satest001", authTime: new Date() }, note = (q) => q.query("insert into errors (school_id, place, message) values (app_school_id(), 'test', 'passed over')");
  await t.codeSignIn("acode001xx");
  const count = async () => (await t.admin.query("select count(*)::int as n from errors where message = 'passed over'")).rows[0].n;
  await assert.rejects(t.db.withAccount(who, async (_, q) => { await note(q); await q.query("select nothing_like_this").catch(() => {}); return "saved"; }), /Nothing was saved/);
  assert.equal(await count(), 0);
  // with a savepoint around the part that may fail, the rest is kept
  assert.equal(await t.db.withAccount(who, async (_, q) => { await note(q); await q.query("savepoint x"); await q.query("select nothing_like_this").catch(() => q.query("rollback to savepoint x")); return "saved"; }), "saved");
  assert.equal(await count(), 1);
});

test("the server code never sets the school itself: only start_request does, from the account", () => {
  const files = ["index.js", ...readdirSync(path.join(HERE, "..", "src")).map((f) => path.join("src", f))];
  for (const f of files) {
    const src = readFileSync(path.join(HERE, "..", f), "utf8");
    assert.doesNotMatch(src, /set_config/, `${f} must not call set_config`);
    assert.doesNotMatch(src, /app\.school_id/, `${f} must not touch app.school_id`);
  }
  // only db.js opens connections, and the handlers' client can only run queries
  for (const f of files.filter((x) => x !== path.join("src", "db.js"))) {
    assert.doesNotMatch(readFileSync(path.join(HERE, "..", f), "utf8"), /new pg\.|\.connect\(|from "pg"/, `${f} must not open its own database connection`);
  }
});
