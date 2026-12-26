// Test set-up for the sign-in server code: a fresh local database (platform/db's test set-up: migrated, seeded with
// the two made-up schools), the Firebase Auth emulator (run by `npm test` through firebase emulators:exec, project
// demo-succeeded: a demo project can never reach real Firebase), and an in-process HTTP server that mounts the same
// handlers index.js deploys, including Firebase's own wrapper for the blocking checks.
// The emulator calls the blocking checks on this server, as it would call the deployed functions.
import "./emulator-env.js";
import http from "node:http";
import assert from "node:assert/strict";
import { initializeApp, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getStorage } from "firebase-admin/storage";
import { getDatabaseWithUrl } from "firebase-admin/database";
import { beforeUserCreated, beforeUserSignedIn } from "firebase-functions/v2/identity";
import { setupDb } from "../../db/test/helpers.js";
import { makeDb } from "../src/db.js";
import { buildApp } from "../src/app.js";
import { makeFiles } from "../src/files.js";
import { makeLive } from "../src/live.js";

export const PROJECT = process.env.GCLOUD_PROJECT || "demo-succeeded";
const EMU = process.env.FIREBASE_AUTH_EMULATOR_HOST;
if (!EMU) throw new Error("Run through `npm test` (the Auth emulator must be running).");
if (!PROJECT.startsWith("demo-")) throw new Error("Tests run only against a demo- project.");
const BASE = `http://${EMU}`;
export const TENANT_A = "0000000a-0000-4000-8000-00000000000a";
export const TENANT_B = "0000000b-0000-4000-8000-00000000000b";
export const PERSONAL_MS = "9188040d-6c67-4c5b-b112-36a304b66dad";

if (!getApps().length) initializeApp({ projectId: PROJECT });
export const auth = getAuth();
export const bucket = getStorage().bucket("demo-succeeded.appspot.com"); // the Storage emulator's
const LIVE = process.env.FIREBASE_DATABASE_EMULATOR_HOST;
if (!LIVE) throw new Error("Run through `npm test` (the live database's emulator must be running).");
export const LIVE_URL = `http://${LIVE}?ns=${PROJECT}-default-rtdb`;
export const liveDb = getDatabaseWithUrl(LIVE_URL); // the live database emulator, as the server: the rules don't bind it

// ---------- an Express-like request and response over node:http ----------
function shim(req, raw) {
  const url = new URL(req.url, "http://localhost");
  let body = {};
  try {
    body = raw.length ? JSON.parse(raw.toString("utf8")) : {};
  } catch {
    body = {};
  }
  // Google's front end adds the address it saw to the end of X-Forwarded-For; do the same, so anything the client
  // writes into the header sits to the left of it, as in production
  const seen = req.socket.remoteAddress;
  const xff = req.headers["x-forwarded-for"] ? `${req.headers["x-forwarded-for"]}, ${seen}` : seen;
  const r = {
    method: req.method, url: req.url, path: url.pathname, query: Object.fromEntries(url.searchParams),
    headers: { ...req.headers, "x-forwarded-for": xff }, body, socket: req.socket,
    get: (h) => req.headers[String(h).toLowerCase()],
    header: (h) => req.headers[String(h).toLowerCase()],
  };
  return r;
}
function resShim(res) {
  const r = {
    statusCode: 200,
    status(n) { this.statusCode = n; return this; },
    set(k, v) { if (typeof k === "object") for (const [a, b] of Object.entries(k)) res.setHeader(a, b); else res.setHeader(k, v); return this; },
    setHeader(k, v) { res.setHeader(k, v); return this; },
    send(b) { res.statusCode = this.statusCode; res.end(typeof b === "string" || Buffer.isBuffer(b) ? b : JSON.stringify(b)); },
    json(b) { res.setHeader("Content-Type", "application/json"); this.send(JSON.stringify(b)); },
  };
  return r;
}

// ---------- the emulator's REST API (what the Firebase client library calls) ----------
async function call(path, body, { method = "POST", owner = false } = {}) {
  const r = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(owner ? { Authorization: "Bearer owner" } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  let json = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text };
  }
  return { status: r.status, json };
}
const v1 = (op) => `/identitytoolkit.googleapis.com/v1/${op}?key=fake-api-key`;
const v2 = (op) => `/identitytoolkit.googleapis.com/v2/${op}?key=fake-api-key`;

// a provider's sign-in token as the emulator accepts it (unsigned): the emulator takes its claims as given
export function fakeProviderToken(claims) {
  const b = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  return `${b({ alg: "none", typ: "JWT" })}.${b({ iat: Math.floor(Date.now() / 1000), ...claims })}.`;
}

// a Google or Microsoft sign-in, as the Firebase client library does it. Returns { idToken, localId } or { error }.
export async function signInWithProvider(provider, claims) {
  const providerId = provider === "google" ? "google.com" : "microsoft.com";
  const r = await call(v1("accounts:signInWithIdp"), {
    postBody: `id_token=${fakeProviderToken(claims)}&providerId=${providerId}`,
    requestUri: "http://localhost", returnSecureToken: true, returnIdpCredential: true,
  });
  if (r.status !== 200) return { error: r.json.error?.message || `HTTP ${r.status}` };
  // Firebase's own "one account per email": another account already has this email, so no token (the client
  // library reports auth/account-exists-with-different-credential)
  if (r.json.mfaPendingCredential) return r.json; // the account has a second step: finishSecondStep(r)
  if (r.json.needConfirmation || !r.json.idToken) return { error: "NEED_CONFIRMATION", ...r.json };
  return r.json;
}

// Firebase's "one account per email address" setting (on by default, and to stay on). Tests turn it off to prove
// the database's own tie still refuses a second account if it were ever turned off.
export async function setOneAccountPerEmail(on) {
  const r = await call(`/identitytoolkit.googleapis.com/v2/projects/${PROJECT}/config?updateMask=signIn.allowDuplicateEmails`,
    { signIn: { allowDuplicateEmails: !on } }, { method: "PATCH", owner: true });
  assert.equal(r.status, 200, JSON.stringify(r.json));
}

// a Google account as Google describes it: hd is the Workspace domain (absent for a personal Gmail account)
export const googleClaims = (sub, email, hd, verified = true) => ({ sub, email, email_verified: verified, ...(hd ? { hd } : {}), name: "Test Person" });
// a Microsoft work account: tid is the tenant (personal Microsoft accounts all share one tenant id)
export const microsoftClaims = (sub, email, tid) => ({ sub, oid: sub, email, preferred_username: email, tid, name: "Test Person" });

export async function signInWithCustomToken(token) {
  const r = await call(v1("accounts:signInWithCustomToken"), { token, returnSecureToken: true });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  return r.json.idToken;
}

export async function signUpWithPassword(email, password) {
  const r = await call(v1("accounts:signUp"), { email, password, returnSecureToken: true });
  return r.status === 200 ? r.json : { error: r.json.error?.message };
}

// the emulator's stand-in for a second step (it has text-message codes only, no authenticator apps)
export async function enrolPhone(idToken, phoneNumber) {
  const s = await call(v2("accounts/mfaEnrollment:start"), { idToken, phoneEnrollmentInfo: { phoneNumber } });
  assert.equal(s.status, 200, JSON.stringify(s.json));
  const code = await lastCode(phoneNumber);
  const f = await call(v2("accounts/mfaEnrollment:finalize"), { idToken, phoneVerificationInfo: { sessionInfo: s.json.phoneSessionInfo.sessionInfo, code } });
  assert.equal(f.status, 200, JSON.stringify(f.json));
  return f.json.idToken;
}
export async function finishSecondStep(pending) {
  const s = await call(v2("accounts/mfaSignIn:start"), { mfaPendingCredential: pending.mfaPendingCredential, mfaEnrollmentId: pending.mfaInfo[0].mfaEnrollmentId, phoneSignInInfo: {} });
  assert.equal(s.status, 200, JSON.stringify(s.json));
  const code = await lastCode(pending.mfaInfo[0].phoneInfo);
  const f = await call(v2("accounts/mfaSignIn:finalize"), { mfaPendingCredential: pending.mfaPendingCredential, phoneVerificationInfo: { sessionInfo: s.json.phoneResponseInfo.sessionInfo, code } });
  assert.equal(f.status, 200, JSON.stringify(f.json));
  return f.json.idToken;
}
async function lastCode() {
  const r = await call(`/emulator/v1/projects/${PROJECT}/verificationCodes`, undefined, { method: "GET" });
  const list = r.json.verificationCodes || [];
  return list[list.length - 1].code;
}

export async function emulatorAccounts() {
  const r = await call(`/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:batchGet?maxResults=1000`, undefined, { method: "GET", owner: true });
  return r.json.users || [];
}

// decode a token's claims (for checks in tests only)
export const claimsOf = (jwt) => JSON.parse(Buffer.from(jwt.split(".")[1], "base64url").toString("utf8"));

// an ID token the emulator never issued, for another project or already expired (unsigned, like the emulator's own)
export function forgedIdToken({ project = PROJECT, uid, expired = false }) {
  const now = Math.floor(Date.now() / 1000);
  const b = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  return `${b({ alg: "none", typ: "JWT" })}.${b({
    iss: `https://securetoken.google.com/${project}`, aud: project, sub: uid, user_id: uid,
    auth_time: now - 60, iat: now - 60, exp: expired ? now - 10 : now + 3600, firebase: { identities: {}, sign_in_provider: "custom" },
  })}.`;
}

// call one of the app's handlers directly (for an app built with other settings than the test server's)
export async function invoke(handler, { path, token, body = {} }) {
  const out = { status: 200, headers: {}, json: null };
  const res = {
    status(n) { out.status = n; return this; },
    set(h) { Object.assign(out.headers, h); return this; },
    send(b) { out.json = JSON.parse(b); },
  };
  await handler({ method: "POST", path, url: path, query: {}, body, headers: token ? { authorization: `Bearer ${token}` } : {} }, res);
  return out;
}

// ---------- the whole set-up for one test file ----------
// now: the server's clock, if a test needs its own
export async function start({ config = {}, audit, now } = {}) {
  await call(`/emulator/v1/projects/${PROJECT}/accounts`, undefined, { method: "DELETE" });
  const data = await setupDb();
  const appUrl = loginUrl(data.url, "platform_test_app");
  const companyUrl = loginUrl(data.url, "platform_test_company");
  const db = makeDb({ appUrl, companyUrl, audit });
  const slept = [];
  liveDb.goOnline();
  await liveDb.ref().set(null);
  const live = makeLive({ database: () => liveDb, url: LIVE_URL });
  const app = buildApp({ db, auth, files: makeFiles(() => bucket), live, config, now, sleep: async (ms) => { slept.push(ms); } });
  const created = beforeUserCreated({ idToken: true }, app.staff.beforeCreate);
  const signedIn = beforeUserSignedIn({ idToken: true }, app.staff.beforeSignIn);

  const server = http.createServer((req, res) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", async () => {
      const r = shim(req, Buffer.concat(chunks));
      const s = resShim(res);
      try {
        if (r.path === "/sign-in/code") return await app.codeSignIn(r, s);
        if (r.path.startsWith("/api/")) return await app.api(r, s);
        if (r.path.startsWith("/console/")) return await app.console(r, s);
        if (r.path === "/blocking/beforeCreate") return await created(r, s);
        if (r.path === "/blocking/beforeSignIn") return await signedIn(r, s);
        s.status(404).send("{}");
      } catch (e) {
        console.error(e);
        s.status(500).send(JSON.stringify({ error: String(e.message) }));
      }
    });
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const url = `http://127.0.0.1:${server.address().port}`;
  // register the blocking checks with the emulator, passing the provider's own token in (idToken: true)
  const reg = await call(`/identitytoolkit.googleapis.com/v2/projects/${PROJECT}/config?updateMask=blockingFunctions`, {
    blockingFunctions: {
      triggers: { beforeCreate: { functionUri: `${url}/blocking/beforeCreate` }, beforeSignIn: { functionUri: `${url}/blocking/beforeSignIn` } },
      forwardInboundCredentials: { idToken: true },
    },
  }, { method: "PATCH", owner: true });
  assert.equal(reg.status, 200, JSON.stringify(reg.json));

  async function request(path, { token, body, headers = {}, method } = {}) {
    const r = await fetch(`${url}${path}`, {
      method: method || (body === undefined ? "GET" : "POST"),
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: r.status, headers: r.headers, json: await r.json().catch(() => ({})) };
  }

  return {
    ...data, db, app, live, url, appUrl, slept, request,
    // a code sign-in through the server, then the client's exchange of the token with the emulator
    async codeSignIn(code, { device, headers } = {}) {
      const r = await request("/sign-in/code", { body: { code, device }, headers });
      if (r.status === 200) r.idToken = await signInWithCustomToken(r.json.token);
      return r;
    },
    async stop() {
      await call(`/identitytoolkit.googleapis.com/v2/projects/${PROJECT}/config?updateMask=blockingFunctions`, { blockingFunctions: {} }, { method: "PATCH", owner: true });
      await new Promise((ok) => server.close(ok));
      await db.end();
      await data.teardown();
      liveDb.goOffline(); // its connection would keep the test file running
    },
  };
}

function loginUrl(dbUrl, user) {
  const u = new URL(dbUrl);
  u.username = user;
  u.password = "local-test-only"; // the local test logins made by platform/db's test set-up; never a real database
  return u.toString();
}
