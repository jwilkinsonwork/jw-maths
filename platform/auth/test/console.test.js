// The company console: a company account (a Google account used only for the company), with a second step at every
// sign-in; school sites refuse company sign-ins, and the console refuses school sign-ins
// (platform/DECISIONS.md, step 1 and 21 Dec 2026).
// The agreed second step is an authenticator app. The emulator has no authenticator apps, only text-message codes,
// so this test server counts the emulator's text-message step instead (consoleSecondFactors: ["phone"]); a server
// with the deployed settings is shown to refuse it. Authenticator apps are tried once on ks-learn-dev.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { start, auth, invoke, signInWithProvider, googleClaims, enrolPhone, finishSecondStep } from "./harness.js";
import { buildApp, configFromEnv } from "../src/app.js";

const COMPANY_EMAIL = "company@example.invalid"; // the made-up company user seeded by platform/db
const companyClaims = (sub) => googleClaims(sub, COMPANY_EMAIL, undefined);
const PHONE = "+15555550100"; // a made-up number; the emulator sends nothing

let t;
let companyUid;
let firstStepToken; // signed in, no second step yet
let twoStepToken; // signed in with the second step
before(async () => {
  t = await start({ config: { consoleSecondFactors: ["phone"] } });
  await t.admin.query("update staff set email = 'teacher.a@testa.example.invalid' where id = $1", [t.data.a.teacher.id]);
});
after(async () => t && t.stop());

test("the company's Google account passes the sign-in checks, and is tied to the company user", async () => {
  const r = await signInWithProvider("google", companyClaims("google-company-1"));
  assert.ok(r.idToken, r.error);
  companyUid = r.localId;
  firstStepToken = r.idToken;
  const row = (await t.admin.query("select id, firebase_uid, provider_account_id from company_users where email = $1", [COMPANY_EMAIL])).rows[0];
  assert.deepEqual([row.id, row.firebase_uid, row.provider_account_id], [t.data.companyUser.id, companyUid, "google-company-1"]);
});

test("school sites refuse a company sign-in, whatever the request says", async () => {
  const r = await t.request("/api/me", { token: firstStepToken, headers: { "X-School": "testa" }, body: { school: "testa" } });
  assert.deepEqual([r.status, r.json.error], [403, "company-account"]);
});

test("the console refuses a company sign-in without the second step", async () => {
  const r = await t.request("/console/me", { token: firstStepToken });
  assert.deepEqual([r.status, r.json.error], [403, "no-second-step"]);
});

test("with the second step: in, as that company user, read from the account", async () => {
  twoStepToken = await enrolPhone(firstStepToken, PHONE);
  const r = await t.request("/console/me", { token: twoStepToken, body: { companyUser: "someone-else" } });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.deepEqual([r.json.kind, r.json.companyUser], ["company", t.data.companyUser.id]);
  // the next sign-in asks for the second step before any token is given
  const pending = await signInWithProvider("google", companyClaims("google-company-1"));
  assert.ok(pending.mfaPendingCredential && !pending.idToken, "second step required");
  twoStepToken = await finishSecondStep(pending);
  assert.equal((await t.request("/console/me", { token: twoStepToken })).status, 200);
});

test("the deployed settings count only an authenticator app: the emulator's text-message step is refused", async () => {
  assert.deepEqual(configFromEnv({}).consoleSecondFactors, ["totp"]);
  const deployed = buildApp({ db: t.db, auth, config: configFromEnv({}) });
  const r = await invoke(deployed.console, { path: "/console/me", token: twoStepToken });
  assert.deepEqual([r.status, r.json.error], [403, "no-second-step"]);
});

test("another Google account with the company's email is stopped at the second step it doesn't have", async () => {
  const r = await signInWithProvider("google", companyClaims("google-company-2"));
  assert.ok(r.mfaPendingCredential && !r.idToken, "no token without the second step");
});

test("staff and code sign-ins can't use the console", async () => {
  const teacher = await signInWithProvider("google", googleClaims("google-teacher-1", "teacher.a@testa.example.invalid", "testa.example.invalid"));
  assert.ok(teacher.idToken, teacher.error);
  const r = await t.request("/console/me", { token: teacher.idToken });
  assert.deepEqual([r.status, r.json.error], [403, "not-company"]);
  const student = await t.codeSignIn("acode001xx");
  const s = await t.request("/console/me", { token: student.idToken });
  assert.deepEqual([s.status, s.json.error], [403, "not-company"]);
});

test("30 minutes without a console request ends the console sign-in", async () => {
  assert.equal((await t.request("/console/me", { token: twoStepToken })).status, 200);
  await t.admin.query("update console_sessions set last_seen_at = now() - interval '31 minutes'");
  const r = await t.request("/console/me", { token: twoStepToken });
  assert.deepEqual([r.status, r.json.error], [401, "idle"]);
});
