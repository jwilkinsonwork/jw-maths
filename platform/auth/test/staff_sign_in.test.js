// Staff sign in with their school's Google or Microsoft account, matched to a staff row in that school. Nobody gets
// in just because their email domain matches (platform/DECISIONS.md, 21 Dec 2026). Every check runs the same way
// for Google and for Microsoft: every school must be able to use either.
// The emulator runs the blocking checks as Firebase does, before it makes an account or hands out a token, and
// passes in the provider's own sign-in token (Google's "hd" domain, Microsoft's "tid" tenant).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { start, signInWithProvider, signUpWithPassword, setOneAccountPerEmail, googleClaims, microsoftClaims, emulatorAccounts, claimsOf, TENANT_A, TENANT_B, PERSONAL_MS } from "./harness.js";

let t;
before(async () => { t = await start(); });
after(async () => t && t.stop());

// school A lists its Google Workspace domain testa.example.invalid and its Microsoft tenant TENANT_A
// (school B: testb.example.invalid and TENANT_B), as seeded by platform/db/scripts/seed.js
const PROVIDERS = [
  {
    provider: "google",
    own: (sub, email) => googleClaims(sub, email, "testa.example.invalid"),
    personal: (sub, email) => googleClaims(sub, email, undefined), // a personal Gmail account has no hd
    otherSchool: (sub, email) => googleClaims(sub, email, "testb.example.invalid"),
    elsewhere: (sub, email) => googleClaims(sub, email, "elsewhere.example.invalid"),
  },
  {
    provider: "microsoft",
    own: (sub, email) => microsoftClaims(sub, email, TENANT_A),
    personal: (sub, email) => microsoftClaims(sub, email, PERSONAL_MS), // the tenant every personal account shares
    otherSchool: (sub, email) => microsoftClaims(sub, email, TENANT_B),
    elsewhere: (sub, email) => microsoftClaims(sub, email, "0000000e-0000-4000-8000-00000000000e"),
  },
];

async function staffRow(email, name) {
  return (await t.admin.query(
    `insert into staff (school_id, name, username, email, role) values ('testa', $1, $2, $3, 'teacher') returning id`,
    [name, email.split("@")[0], email])).rows[0].id;
}
const tie = async (id) => (await t.admin.query("select firebase_uid, signed_in_with, bound_at from staff where id = $1", [id])).rows[0];
const lastAttempt = async (method) => (await t.admin.query(
  "select outcome, kind, school_id, staff_id from sign_in_attempts where method = $1 order by at desc, id desc limit 1", [method])).rows[0];
const accountFor = async (email) => (await emulatorAccounts()).filter((u) => u.email === email);

for (const P of PROVIDERS) {
  const email = `teacher.${P.provider}@testa.example.invalid`;
  let staffId;
  let firstUid;

  test(`${P.provider}: set-up: a staff row in school A, not yet tied to any account`, async () => {
    staffId = await staffRow(email, `Test Teacher ${P.provider}`);
    assert.deepEqual(await tie(staffId), { firebase_uid: null, signed_in_with: null, bound_at: null });
  });

  test(`${P.provider}: the right email from a personal account is refused, and no account is made`, async () => {
    const r = await signInWithProvider(P.provider, P.personal(`${P.provider}-personal-1`, email));
    assert.match(r.error || "", /not-school-account/);
    assert.deepEqual(await accountFor(email), []);
    // logged against the staff row it was aimed at, so the school can see it; the email is never stored (J, 21 Dec 2026)
    assert.deepEqual(await lastAttempt(P.provider), { outcome: "not-school-account", kind: "staff", school_id: "testa", staff_id: staffId });
    const log = JSON.stringify((await t.admin.query("select * from sign_in_attempts")).rows).toLowerCase();
    assert.ok(!log.includes(email) && !log.includes("@"), "no email anywhere in the sign-in log");
    assert.equal((await tie(staffId)).firebase_uid, null);
  });

  test(`${P.provider}: the right email from another school's or another organisation's account is refused`, async () => {
    for (const claims of [P.otherSchool(`${P.provider}-other-1`, email), P.elsewhere(`${P.provider}-else-1`, email)]) {
      const r = await signInWithProvider(P.provider, claims);
      assert.match(r.error || "", /not-school-account/);
    }
    assert.deepEqual(await accountFor(email), []);
  });

  test(`${P.provider}: the school's own domain or tenant isn't enough: the email must be on a staff row`, async () => {
    const stranger = `not.on.staff.${P.provider}@testa.example.invalid`;
    const r = await signInWithProvider(P.provider, P.own(`${P.provider}-stranger-1`, stranger));
    assert.match(r.error || "", /not-staff/);
    assert.deepEqual(await accountFor(stranger), []);
    assert.equal((await lastAttempt(P.provider)).outcome, "not-staff");
  });

  test(`${P.provider}: the staff member's own school account: signed in, and the row is tied to that account`, async () => {
    const r = await signInWithProvider(P.provider, P.own(`${P.provider}-teacher-1`, email));
    assert.ok(r.idToken, r.error);
    firstUid = r.localId;
    const row = await tie(staffId);
    assert.equal(row.firebase_uid, firstUid);
    assert.equal(row.signed_in_with, P.provider);
    assert.ok(row.bound_at);
    assert.deepEqual(await lastAttempt(P.provider), { outcome: "ok", kind: "staff", school_id: "testa", staff_id: staffId });
    assert.equal(claimsOf(r.idToken).firebase.sign_in_provider, P.provider === "google" ? "google.com" : "microsoft.com");
    // the next sign-in is the same account, still allowed
    const again = await signInWithProvider(P.provider, P.own(`${P.provider}-teacher-1`, email));
    assert.equal(again.localId, firstUid);
    const me = await t.request("/api/me", { token: again.idToken });
    assert.deepEqual([me.json.kind, me.json.school, me.json.person], ["staff", "testa", staffId]);
  });

  test(`${P.provider}: once tied, another account with the same email is refused, by Firebase and by the tie`, async () => {
    // Firebase either refuses it itself (one account per email) or, for Google, folds it into the teacher's sign-in
    // account; then the tie to the first Google account's own id refuses it
    const r = await signInWithProvider(P.provider, P.own(`${P.provider}-teacher-2`, email));
    assert.match(r.error || "", P.provider === "google" ? /bound-to-other-account/ : /NEED_CONFIRMATION/);
    // and if one-account-per-email were ever turned off, the tie refuses it before an account is made
    await setOneAccountPerEmail(false);
    try {
      const r2 = await signInWithProvider(P.provider, P.own(`${P.provider}-teacher-2`, email));
      assert.match(r2.error || "", /bound-to-other-account/);
      assert.equal((await accountFor(email)).length, 1, "still one account");
    } finally {
      await setOneAccountPerEmail(true);
    }
    assert.equal((await tie(staffId)).firebase_uid, firstUid, "still tied to the first account");
  });

  test(`${P.provider}: a staff member made inactive is refused at their next sign-in`, async () => {
    await t.admin.query("update staff set active = false where id = $1", [staffId]);
    try {
      const r = await signInWithProvider(P.provider, P.own(`${P.provider}-teacher-1`, email));
      assert.match(r.error || "", /staff-inactive/);
      assert.equal((await lastAttempt(P.provider)).outcome, "staff-inactive");
    } finally {
      await t.admin.query("update staff set active = true where id = $1", [staffId]);
    }
  });

  test(`${P.provider}: a school that drops this provider (removes its domain or tenant) locks its accounts out`, async () => {
    const { rows } = await t.admin.query("delete from sign_in_orgs where school_id = 'testa' and provider = $1 returning *", [P.provider]);
    try {
      const r = await signInWithProvider(P.provider, P.own(`${P.provider}-teacher-1`, email));
      assert.match(r.error || "", /not-school-account/);
    } finally {
      for (const o of rows) await t.admin.query("insert into sign_in_orgs (id, school_id, provider, org) values ($1, $2, $3, $4)", [o.id, o.school_id, o.provider, o.org]);
    }
  });

  test(`${P.provider}: a switched-off school's staff are refused`, async () => {
    await t.admin.query("update schools set status = 'off' where id = 'testa'");
    try {
      const r = await signInWithProvider(P.provider, P.own(`${P.provider}-teacher-1`, email));
      assert.match(r.error || "", /school-off/);
    } finally {
      await t.admin.query("update schools set status = 'active' where id = 'testa'");
    }
  });
}

test("a staff row tied to Google can't then be taken over through Microsoft (or the other way round)", async () => {
  const cross = [
    ["microsoft", microsoftClaims("microsoft-crossover-1", "teacher.google@testa.example.invalid", TENANT_A)],
    ["google", googleClaims("google-crossover-1", "teacher.microsoft@testa.example.invalid", "testa.example.invalid")],
  ];
  // Firebase refuses the Microsoft one itself; it folds the Google one into the Microsoft teacher's account,
  // and the tie (Microsoft, that account's own id) refuses it
  assert.equal((await signInWithProvider(...cross[0])).error, "NEED_CONFIRMATION");
  assert.match((await signInWithProvider(...cross[1])).error || "", /bound-to-other-account/);
  await setOneAccountPerEmail(false);
  try {
    for (const [p, claims] of cross) assert.match((await signInWithProvider(p, claims)).error || "", /bound-to-other-account/, p);
  } finally {
    await setOneAccountPerEmail(true);
  }
});

test("google: an email Google hasn't verified is refused; microsoft relies on the tenant instead", async () => {
  const id = await staffRow("unverified.google@testa.example.invalid", "Test Teacher Unverified");
  const r = await signInWithProvider("google", googleClaims("google-unverified-1", "unverified.google@testa.example.invalid", "testa.example.invalid", false));
  assert.match(r.error || "", /email-not-verified/);
  assert.equal((await tie(id)).firebase_uid, null);
});

test("two staff rows with the same email: refused rather than guessing which", async () => {
  await staffRow("shared.inbox@testa.example.invalid", "Test Teacher Shared One");
  await t.admin.query(`insert into staff (school_id, name, username, email, role) values ('testa', 'Test Teacher Shared Two', 'shared2', 'Shared.Inbox@testa.example.invalid', 'teacher')`);
  for (const [p, claims] of [["google", googleClaims("google-shared-1", "shared.inbox@testa.example.invalid", "testa.example.invalid")],
    ["microsoft", microsoftClaims("microsoft-shared-1", "shared.inbox@testa.example.invalid", TENANT_A)]]) {
    const r = await signInWithProvider(p, claims);
    assert.match(r.error || "", /several-matches/, p);
  }
});

test("no email and password accounts; an anonymous account gets nothing", async () => {
  // even an email that is on a staff row
  await staffRow("password.try@testa.example.invalid", "Test Teacher Password");
  for (const email of ["password.try@testa.example.invalid", "someone@elsewhere.example.invalid"]) {
    const r = await signUpWithPassword(email, "a-test-password-only");
    assert.match(r.error || "", /not-allowed/, email);
  }
  assert.equal((await emulatorAccounts()).filter((u) => u.passwordHash).length, 0, "no password accounts made");
  // anonymous accounts: switched off in the Firebase console (the emulator can't switch them off, and Firebase
  // doesn't run blocking checks for them). If one were made, the server gives it nothing.
  const anon = await signUpWithPassword(undefined, undefined);
  assert.ok(anon.idToken, "the emulator allows anonymous accounts");
  const r = await t.request("/api/me", { token: anon.idToken });
  assert.deepEqual([r.status, r.json.error], [401, "no-account"]);
  const c = await t.request("/console/me", { token: anon.idToken });
  assert.equal(c.status, 403);
});

test("a teacher of school A appears in school A only, whichever way they signed in", async () => {
  for (const [p, claims] of [["google", googleClaims("google-teacher-1", "teacher.google@testa.example.invalid", "testa.example.invalid")],
    ["microsoft", microsoftClaims("microsoft-teacher-1", "teacher.microsoft@testa.example.invalid", TENANT_A)]]) {
    const s = await signInWithProvider(p, claims);
    assert.ok(s.idToken, s.error);
    const me = await t.request("/api/me", { token: s.idToken, headers: { "X-School": "testb" }, body: { school: "testb" } });
    assert.deepEqual([me.json.school, me.json.schoolNames], ["testa", ["Test School A"]], p);
  }
});
