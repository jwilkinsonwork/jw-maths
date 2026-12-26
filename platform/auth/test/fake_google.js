// A pretend ks-learn-dev, for testing scripts/check_live_dev.js without going near Google. Used in two ways:
//   as gcloud, npm and npx:  node fake_google.js <program> <arguments>
//   inside the script:       node --import ./fake_google.js ...   (it answers the script's web requests, and time runs fast)
// The project is a file (FAKE_STATE). The live database is the emulator, with the rules the script puts there, plus the
// one thing the emulator leaves out: checking who signed a sign-in.
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { createSign, createVerify } from "node:crypto";
import { pathToFileURL } from "node:url";
import { dayOf, nextMidnight } from "../src/london.js";

const FILE = process.env.FAKE_STATE, PROJECT = "ks-learn-dev", LIVE = `https://${PROJECT}-default-rtdb.europe-west1.firebasedatabase.app`;
const EMULATOR = `http://${process.env.FIREBASE_DATABASE_EMULATOR_HOST}`, NS = "ns=live-check";
const load = () => JSON.parse(readFileSync(FILE, "utf8"));
const change = (fn) => { const s = load(), r = fn(s); writeFileSync(FILE, JSON.stringify(s)); return r; };
const note = (what) => appendFileSync(`${FILE}.log`, JSON.stringify(what) + "\n");
const realFetch = globalThis.fetch;
const atEmulator = async (method, where, body, query = "", headers = { Authorization: "Bearer owner" }) => {
  const r = await realFetch(`${EMULATOR}/${where}.json?${NS}${query}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: r.status, json: await r.json() };
};
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
class Refused extends Error {}

// ---------- the programs ----------

const flag = (args, name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const job = (name) => `projects/${PROJECT}/locations/europe-west2/jobs/firebase-schedule-${name}-europe-west2`;

async function gcloud(args) {
  const s = load(), said = args.filter((a) => !a.startsWith("--")).join(" "), last = args.filter((a) => !a.startsWith("--")).at(-1);
  if (s.failsOnce && said.startsWith(s.failsOnce)) { change((x) => { x.failsOnce = null; }); throw new Refused("a passing problem"); }
  if (s.fail && said.startsWith(s.fail)) throw new Refused(`pretend failure of ${s.fail} for ${s.account}`);
  const has = (list, x, what) => { if (!list.includes(x)) throw new Refused(`NOT_FOUND: ${what} ${x}`); };
  const on = (api) => { if (!s.on.includes(`${api}.googleapis.com`)) throw new Refused(`${api} is off`); };
  if (said === "config get-value project") return process.env.CLOUDSDK_CORE_PROJECT || s.set || "";
  if (said === "config get-value account") return s.account;
  if (said === "auth print-access-token") return "your-own-token";
  if (said.startsWith("projects describe")) return { projectId: last, projectNumber: "123456789012", lifecycleState: "ACTIVE" };
  if (said === "services list") return s.on.join("\n");
  if (said.startsWith("services enable")) return change((x) => { x.on = [...new Set([...x.on, ...args.filter((a) => a.endsWith(".googleapis.com"))])]; return ""; });
  if (said === "services api-keys list") { on("apikeys"); return s.keys; }
  if (said === "services api-keys create") { on("apikeys"); if (flag(args, "api-target") !== "service=identitytoolkit.googleapis.com") throw new Refused("a key for more than sign-in"); return change((x) => { x.keys.push({ name: "projects/123456789012/locations/global/keys/k1", displayName: flag(args, "display-name") }); return "SECRET-KEY-VALUE"; }); }
  if (said.startsWith("services api-keys get-key-string")) return "SECRET-KEY-VALUE";
  if (said.startsWith("services api-keys delete")) {
    const anyway = args.includes("--no-check-existing-usage");
    if (anyway && s.oldGcloud) throw new Refused("ERROR: (gcloud.services.api-keys.delete) unrecognized arguments: --no-check-existing-usage");
    if (s.keyUsed && !anyway) throw new Refused("FAILED_PRECONDITION: APIKEYS_DELETE_INCOMPATIBLE_WITH_USAGE"); // what Google did on 26 Dec 2026
    return change((x) => { has(x.keys.map((k) => k.name), last, "key"); x.keys = x.keys.filter((k) => k.name !== last); return ""; });
  }
  if (said === "iam service-accounts list") { on("iam"); return s.accounts.map((email) => ({ email })); }
  if (said.startsWith("iam service-accounts create")) { on("iam"); return change((x) => { x.accounts.push(`${last}@${PROJECT}.iam.gserviceaccount.com`); return ""; }); }
  if (said.startsWith("iam service-accounts add-iam-policy-binding")) return change((x) => { has(x.accounts, last, "account"); x.maySign = true; return ""; });
  if (said.startsWith("iam service-accounts delete")) return change((x) => { has(x.accounts, last, "account"); x.accounts = x.accounts.filter((a) => a !== last); x.maySign = false; return ""; });
  if (said === "secrets list") { on("secretmanager"); return Object.entries(s.secrets).map(([name, x]) => ({ name: `projects/123456789012/secrets/${name}`, labels: x.labels })); }
  if (said.startsWith("secrets create")) { on("secretmanager"); const value = readFileSync(0, "utf8"), [k, v] = flag(args, "labels").split("="); return change((x) => { if (x.secrets[last]) throw new Refused("ALREADY_EXISTS"); x.secrets[last] = { labels: { [k]: v }, value }; return ""; }); }
  if (said.startsWith("secrets delete")) return change((x) => { has(Object.keys(x.secrets), last, "secret"); delete x.secrets[last]; return ""; });
  if (said === "functions list") { on("cloudfunctions"); return s.functions.map((f) => ({ name: `projects/${PROJECT}/locations/europe-west2/functions/${f}` })); }
  if (said.startsWith("functions delete")) return change((x) => { has(x.functions, last, "function"); x.functions = x.functions.filter((f) => f !== last); return ""; });
  if (said === "scheduler jobs list") { on("cloudscheduler"); return s.jobs.map((name) => ({ name: job(name) })); }
  const name = s.jobs.find((j) => job(j).endsWith(`/${last}`));
  if (said.startsWith("scheduler jobs ") && !name) throw new Refused(`NOT_FOUND: job ${last}`);
  if (said.startsWith("scheduler jobs delete")) return change((x) => { x.jobs = x.jobs.filter((j) => j !== name); return ""; });
  if (said.startsWith("scheduler jobs run")) {
    if (s.brokenJob) return "";
    const today = dayOf(Date.now()), days = (await atEmulator("GET", "days")).json || {};
    for (const [day, schools] of Object.entries(days)) if (day < today) for (const x of Object.keys(schools)) await atEmulator("PATCH", "", { [`days/${day}/${x}`]: null, [`schools/${x}/${day}`]: null });
    return "";
  }
  if (said.startsWith("scheduler jobs describe")) {
    if (name === "clearLiveLessons") return { schedule: "0 0 * * *", timeZone: s.zone || "Europe/London", state: "ENABLED", scheduleTime: new Date(nextMidnight(s.now)).toISOString() };
    const looks = change((x) => { x.looks = (x.looks || 0) + 1; return x.looks; }), at = s.now + looks * 10_000, minute = Math.floor(at / 60_000) * 60_000; // each look is 10 seconds on
    return { schedule: "every 1 minutes", state: "ENABLED", scheduleTime: new Date(minute + 60_000).toISOString(), ...(s.idleJob ? {} : { lastAttemptTime: new Date(minute + 400).toISOString() }) };
  }
  if (said.startsWith("logging read")) return s.idleJob ? [] : [{ textPayload: "Error: connect ECONNREFUSED 127.0.0.1:9" }];
  throw new Refused(`the pretend gcloud doesn't know: ${args.join(" ")}`);
}

function npx(args) { // npx --no-install firebase ...
  const s = load(), [, , what] = args;
  if (what === "apps:list") return "";
  if (what !== "deploy") throw new Refused(`the pretend firebase doesn't know: ${args.join(" ")}`);
  if (!s.secrets.APP_DATABASE_URL || !s.secrets.COMPANY_DATABASE_URL) throw new Refused("no value for the secrets");
  const names = args[args.indexOf("--only") + 1].split(",").map((x) => x.replace("functions:", ""));
  return change((x) => {
    if (x.deployFails) { x.deployFails--; x.functions = names.slice(0, 1); return null; }
    x.functions = names; x.jobs = names;
    return "deployed";
  }) ?? (() => { throw new Refused("the deploy failed"); })();
}

// ---------- the web requests ----------

const reply = (status, json) => new Response(JSON.stringify(json), { status });
const signedByGoogle = (jwt, s) => { const [h, p, sig] = jwt.split("."); return !!sig && createVerify("RSA-SHA256").update(`${h}.${p}`).verify(s.publicKey, sig, "base64url"); };

async function answer(url, { method = "GET", headers = {}, body } = {}) {
  const s = load(), u = new URL(url), data = body === undefined ? undefined : JSON.parse(body), yours = headers.Authorization === "Bearer your-own-token";
  if (url.startsWith(`${LIVE}/`)) {
    if (!s.db) return reply(404, { error: "no such database" });
    if (s.closed) return reply(401, { error: "Unauthorized request." });
    const where = u.pathname.slice(1).replace(/\.json$/, ""), token = u.searchParams.get("auth");
    if (token && !signedByGoogle(token, s) && !s.letsForgeriesIn) return reply(401, { error: "Could not parse auth token." });
    const r = await atEmulator(method, where, data, `${token ? `&auth=${encodeURIComponent(token)}` : ""}${u.searchParams.has("shallow") ? "&shallow=true" : ""}`, yours ? undefined : {});
    return reply(r.status, r.json);
  }
  if (u.hostname === "identitytoolkit.googleapis.com" && u.pathname === "/v1/accounts:signInWithCustomToken") {
    if (u.searchParams.get("key") !== "SECRET-KEY-VALUE") return reply(400, { error: { message: "API key not valid" } });
    const { uid } = JSON.parse(Buffer.from(data.token, "base64url")), now = Math.floor(Date.now() / 1000);
    change((x) => { x.users = [...new Set([...x.users, uid])]; x.keyUsed = true; });
    const text = `${b64({ alg: "RS256", kid: "g1", typ: "JWT" })}.${b64({ iss: `https://securetoken.google.com/${PROJECT}`, aud: PROJECT, sub: uid, user_id: uid, auth_time: now, iat: now, exp: now + 3600, firebase: { identities: {}, sign_in_provider: "custom" } })}`;
    return reply(200, { idToken: `${text}.${createSign("RSA-SHA256").update(text).sign(s.privateKey, "base64url")}` });
  }
  if (!yours || headers["x-goog-user-project"] !== PROJECT) return reply(403, { error: { message: "not signed in as the owner" } });
  if (u.hostname === "firebasedatabase.googleapis.com") {
    const db = s.db && { name: `projects/123456789012/locations/europe-west1/instances/${PROJECT}-default-rtdb`, type: "DEFAULT_DATABASE", state: "ACTIVE", databaseUrl: s.db };
    if (method === "GET") return reply(200, db ? { instances: [db] } : {});
    change((x) => { x.db = LIVE; });
    return reply(200, {});
  }
  if (u.pathname.endsWith("/config")) return s.noSignIn ? reply(404, { error: { message: "CONFIGURATION_NOT_FOUND" } }) : reply(200, {});
  if (u.pathname.endsWith("/adminSdkConfig")) return reply(200, { databaseURL: s.db });
  if (u.pathname.endsWith(":signJwt")) return s.maySign ? reply(200, { signedJwt: Buffer.from(data.payload).toString("base64url") }) : reply(403, { error: { message: "may not sign" } });
  if (u.pathname.endsWith("accounts:lookup")) return reply(200, { users: s.users.filter((x) => data.localId.includes(x)).map((localId) => ({ localId })) });
  if (u.pathname.endsWith("accounts:delete")) { change((x) => { x.users = x.users.filter((y) => y !== data.localId); }); return reply(200, {}); }
  return reply(404, { error: { message: `the pretend Google doesn't know ${u.pathname}` } });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [program, ...args] = process.argv.slice(2);
  note({ program, args });
  try {
    const r = await { gcloud, npx, npm: () => "" }[program](args);
    process.stdout.write(typeof r === "string" ? r : JSON.stringify(r));
  } catch (e) { process.stderr.write(e.message); process.exitCode = 1; }
} else {
  const slow = globalThis.setTimeout, real = Date.now;
  globalThis.setTimeout = (fn, ms, ...more) => slow(fn, ms / 500, ...more);
  const ahead = load().now - real();
  Date.now = () => real() + ahead;
  globalThis.fetch = async (url, options) => { note({ web: `${options?.method || "GET"} ${url}` }); return answer(String(url), options); };
}
