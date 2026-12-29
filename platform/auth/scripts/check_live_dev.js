#!/usr/bin/env node
// Two checks that the emulators can't do, on the testing project ks-learn-dev (build step 5, part 1):
//   1. the live database refuses a forged sign-in, and its rules keep students' work and shared boards apart;
//   2. Google runs the two scheduled jobs on time.
//
// J runs this in Google Cloud Shell, opened from the Firebase console, where Google's tools are already signed in as J:
//   node platform/auth/scripts/check_live_dev.js          the checks
//   node platform/auth/scripts/check_live_dev.js clean    only if a run was cut off: removes what it left behind
//
// What it promises:
//   - ks-learn-dev only. The project is fixed below and named on every command. If Cloud Shell is set to any other
//     project, it stops. It never contacts jw-maths-live.
//   - It lists everything it will create, and changes nothing until you type yes.
//   - Made-up data only. It opens no connection to today's platform and reads nothing from it.
//   - It removes the test data, both jobs and everything else temporary at the end, whether or not the checks worked.
//   - It never prints a key or a sign-in token.
// It has no libraries of its own: Node, gcloud, and the Firebase tool that platform/auth already uses.
import { spawn } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { createSign, generateKeyPairSync } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dayOf, lastMidnight, nextMidnight } from "../src/london.js";

// ---------- what it works on ----------

const PROJECT = "ks-learn-dev";
const NEVER = "jw-maths-live"; // today's live database: refused wherever it appears
const REGION = "europe-west2"; // London, for the jobs
const DB_REGION = "europe-west1"; // Belgium: the live database has no London option
const DB = `${PROJECT}-default-rtdb`;
const LIVE = `https://${DB}.${DB_REGION}.firebasedatabase.app`;
const AUTH = path.dirname(path.dirname(fileURLToPath(import.meta.url))); // platform/auth

// everything temporary has a fixed name, so that "clean" can find it. The helper account is made first and removed last:
// while it exists, something may be left
const HELPER = "live-check", HELPER_EMAIL = `${HELPER}@${PROJECT}.iam.gserviceaccount.com`;
const KEY_NAME = "live-check (temporary)";
const LABEL = "live-check";
const JOBS = ["clearLiveLessons", "removeLivePasses"];
const jobId = (name) => `firebase-schedule-${name}-${REGION}`; // Firebase's own naming
// index.js won't deploy without a value for these two. The stand-ins lead nowhere: this machine, a port nothing uses
const SECRETS = ["APP_DATABASE_URL", "COMPANY_DATABASE_URL"], STAND_IN = "postgres://live-check:none@127.0.0.1:9/none";

const SCHOOL = "livecheck", CLASS = "00000000-0000-4000-8000-000000000001", LESSON = "MA-Y8-U1-L1";
const ONE = "scheck001", TWO = "scheck002"; // two made-up students
const BOARD = "livecheck1", TEACHER = "00000000-0000-4000-8000-000000000002"; // a shared board they're both on, and whose it is

const SERVICES = {
  firebase: "Firebase", firebasedatabase: "live database", identitytoolkit: "sign-in", apikeys: "API keys", iam: "accounts", iamcredentials: "accounts",
  cloudresourcemanager: "permissions", compute: "Google's default account for running code", cloudfunctions: "server code", run: "server code", cloudbuild: "server code",
  artifactregistry: "server code", storage: "server code", eventarc: "server code", pubsub: "server code", secretmanager: "secrets", cloudscheduler: "scheduled jobs", logging: "logs",
};
const service = (name) => `${name}.googleapis.com`;

// ---------- talking to Google: every command and address goes through these ----------

class Stop extends Error {}
let interrupted = false, tidying = false, me = null;
const say = (...lines) => console.log(lines.join("\n"));
// the results are for pasting: leave your address out, and anything that looks like a key or a sign-in
const hide = (text) => (me ? text.replaceAll(me, "(you)") : text).replace(/AIza[\w-]{10,}|ya29\.[\w.-]+|eyJ[\w-]+\.[\w.-]+/g, "(hidden)");
const wait = (seconds) => new Promise((ok) => setTimeout(ok, seconds * 1000));
const check = () => { if (interrupted && !tidying) throw new Stop("You stopped it."); };

const childEnv = () => {
  const env = { ...process.env };
  for (const k of ["CLOUDSDK_CORE_PROJECT", "GOOGLE_CLOUD_PROJECT", "GCLOUD_PROJECT", "GOOGLE_CLOUD_QUOTA_PROJECT"]) env[k] = PROJECT;
  for (const k of ["FIREBASE_TOKEN", "GOOGLE_APPLICATION_CREDENTIALS"]) delete env[k]; // only your own Cloud Shell sign-in
  return env;
};

function command(program, args, { input, show = false, minutes = 5, env = childEnv() } = {}) {
  check();
  if ([program, ...args].some((a) => a.includes(NEVER))) throw new Stop(`Refused: a command named ${NEVER}.`);
  return new Promise((ok, no) => {
    const child = spawn(program, args, { cwd: AUTH, env, detached: tidying /* Ctrl-C mustn't stop the removing */, timeout: minutes * 60_000, stdio: [input === undefined ? "ignore" : "pipe", show ? "inherit" : "pipe", show ? "inherit" : "pipe"] });
    let out = "", err = "";
    child.stdout?.on("data", (d) => { out += d; });
    child.stderr?.on("data", (d) => { err += d; });
    child.on("error", (e) => no(new Error(`${program} didn't start: ${e.message}`)));
    child.on("close", (code) => (code === 0 ? ok(out.trim()) : no(new Error(`${program} ${args.slice(0, 4).join(" ")} … failed. ${err.trim().split("\n").slice(-6).join("\n")}`))));
    if (input !== undefined) child.stdin.end(input);
  });
}
const gcloud = (args, options) => command("gcloud", [...args, `--project=${PROJECT}`, "--quiet"], options);
const gcloudJson = async (args) => JSON.parse((await gcloud([...args, "--format=json"])) || "[]");
const firebase = (args, options) => command("npx", ["--no-install", "firebase", ...args, "--project", PROJECT, "--config", "firebase.json", "--non-interactive"], options);

const ADDRESSES = [
  `${LIVE}/`,
  `https://firebasedatabase.googleapis.com/v1beta/projects/${PROJECT}/`,
  `https://firebase.googleapis.com/v1beta1/projects/${PROJECT}/`,
  `https://identitytoolkit.googleapis.com/admin/v2/projects/${PROJECT}/`,
  `https://identitytoolkit.googleapis.com/v1/projects/${PROJECT}/`,
  "https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=", // the key belongs to the project
  `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${HELPER_EMAIL}:signJwt`,
];
async function http(method, url, { bearer, body } = {}) {
  check();
  if (url.includes(NEVER) || !ADDRESSES.some((a) => url.startsWith(a))) throw new Stop("Refused: an address that isn't ks-learn-dev's.");
  const r = await fetch(url, {
    method, redirect: "error", signal: AbortSignal.timeout(30_000), body: body === undefined ? undefined : JSON.stringify(body),
    headers: { "Content-Type": "application/json", ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}), ...(bearer && !url.startsWith(LIVE) ? { "x-goog-user-project": PROJECT } : {}) },
  });
  const text = await r.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* not JSON */ }
  return { status: r.status, json, problem: typeof json?.error === "string" ? json.error : json?.error?.message || (r.ok ? "" : text.slice(0, 200)) };
}
const must = (r, what) => { if (r.status !== 200) throw new Error(`${what}: ${r.status} ${r.problem}`); return r.json; };

// Google can take a few minutes to notice a new account, permission or key
async function patiently(what, fn, { times = 42, seconds = 10 } = {}) {
  let last;
  for (let i = 0; i < times; i++) {
    check();
    try { return await fn(); } catch (e) { if (e instanceof Stop) throw e; last = e; }
    if (i === 0) say(`   waiting for Google: ${what}`);
    await wait(seconds);
  }
  throw new Error(`${what} didn't work in time. ${last?.message || ""}`);
}

const mine = () => gcloud(["auth", "print-access-token"]); // your own sign-in, as the Firebase tool uses it
// the live database, as the project's owner (the rules don't bind it), and as a page does it (they do)
const owner = async (method, where, body) => must(await http(method, `${LIVE}/${where}.json`, { bearer: await mine(), body }), `the live database, ${method} /${where}`);
const page = (method, where, idToken, body) => http(method, `${LIVE}/${where}.json${idToken ? `?auth=${encodeURIComponent(idToken)}` : ""}`, { body });

// ---------- before anything changes ----------

async function onlyThisProject() {
  const set = Object.fromEntries(["CLOUDSDK_CORE_PROJECT", "GOOGLE_CLOUD_PROJECT", "GCLOUD_PROJECT", "GCP_PROJECT", "DEVSHELL_PROJECT_ID", "GOOGLE_CLOUD_QUOTA_PROJECT"].map((k) => [k, process.env[k]]));
  // read without naming a project, to see what Cloud Shell itself is set to
  set["gcloud's own setting"] = (await command("gcloud", ["config", "get-value", "project", "--quiet"], { env: process.env })).replace("(unset)", "").trim();
  for (const [where, project] of Object.entries(set)) {
    if (project && project !== PROJECT) throw new Stop(`This only runs on ${PROJECT}, but ${where} is ${project}. Nothing was changed.\nOpen Cloud Shell from the ${PROJECT} project in the Firebase console, or run:  gcloud config set project ${PROJECT}`);
  }
  const p = await gcloudJson(["projects", "describe", PROJECT]);
  if (p.projectId !== PROJECT || p.lifecycleState !== "ACTIVE" || !/^\d+$/.test(p.projectNumber)) throw new Stop(`${PROJECT} didn't come back as expected. Nothing was changed.`);
  const account = await gcloud(["config", "get-value", "account"]);
  if (!account.includes("@") || account.endsWith("gserviceaccount.com")) throw new Stop("Cloud Shell isn't signed in as you. Nothing was changed.");
  return { account, number: p.projectNumber };
}

// what's there now, by the names this script uses
async function look() {
  const on = new Set((await gcloud(["services", "list", "--enabled", "--format=value(config.name)"])).split(/\s+/));
  const list = async (name, args) => (on.has(service(name)) ? gcloudJson(args) : []); // a service that's off has nothing in it
  const last = (x) => x.name.split("/").at(-1);
  const [accounts, functions, jobs, secrets, keys] = await Promise.all([
    list("iam", ["iam", "service-accounts", "list"]),
    list("cloudfunctions", ["functions", "list", `--regions=${REGION}`]),
    list("cloudscheduler", ["scheduler", "jobs", "list", `--location=${REGION}`]),
    list("secretmanager", ["secrets", "list"]),
    list("apikeys", ["services", "api-keys", "list"]),
  ]);
  return {
    on,
    helper: accounts.some((a) => a.email === HELPER_EMAIL),
    functions: JOBS.filter((j) => functions.some((f) => last(f) === j)),
    jobs: JOBS.filter((j) => jobs.some((x) => last(x) === jobId(j))),
    secrets: secrets.filter((s) => SECRETS.includes(last(s))).map((s) => ({ name: last(s), ours: s.labels?.[LABEL] === "temporary" })),
    keys: keys.filter((k) => k.displayName === KEY_NAME).map((k) => k.name),
  };
}

async function liveDatabase(on) {
  if (!on.has(service("firebasedatabase"))) return null;
  const all = must(await http("GET", `https://firebasedatabase.googleapis.com/v1beta/projects/${PROJECT}/locations/-/instances`, { bearer: await mine() }), "looking for a live database");
  const db = (all.instances || []).find((i) => i.type === "DEFAULT_DATABASE" || i.name.endsWith(`/${DB}`));
  if (!db) return null;
  if (db.databaseUrl !== LIVE || db.state !== "ACTIVE") throw new Stop(`${PROJECT} already has a live database, but it isn't an active one in Belgium (${db.databaseUrl}, ${db.state}). Nothing was changed.`);
  return db;
}

async function beforeStarting(now) {
  if (nextMidnight(now) - now < 60 * 60_000) throw new Stop("It's less than an hour to midnight, when the job runs by itself. Start again after midnight. Nothing was changed.");
  const is = await look();
  if (is.helper) throw new Stop("An earlier run was cut off. Remove what it left first:\n  node platform/auth/scripts/check_live_dev.js clean");
  const there = [...is.functions, ...is.jobs.map(jobId), ...is.secrets.map((s) => s.name), ...is.keys.map(() => KEY_NAME)];
  if (there.length) throw new Stop(`${PROJECT} already has: ${there.join(", ")}. This script didn't leave them, so it won't touch them. Nothing was changed.`);
  const signIn = is.on.has(service("identitytoolkit")) ? await http("GET", `https://identitytoolkit.googleapis.com/admin/v2/projects/${PROJECT}/config`, { bearer: await mine() }) : { status: 404 };
  if (signIn.status !== 200) throw new Stop(`Sign-in isn't set up on ${PROJECT} yet. In the Firebase console, open Authentication and choose Get started (no sign-in method needs to be on), then run this again. Nothing was changed.`);
  const db = await liveDatabase(is.on);
  if (db) {
    const r = await http("GET", `${LIVE}/.json?shallow=true`, { bearer: await mine() });
    if (r.status !== 200 || r.json !== null) throw new Stop(`The live database on ${PROJECT} isn't empty (or couldn't be read), so this won't touch it. Nothing was changed.`);
  }
  await firebase(["apps:list"]).catch((e) => { throw new Stop(`The Firebase tool isn't signed in, or can't see ${PROJECT}. Open Cloud Shell from the Firebase console and run this again. Nothing was changed.\n${e.message}`); });
  return { db, off: Object.keys(SERVICES).filter((s) => !is.on.has(service(s))) };
}

function plan({ account, number }, { db, off }) {
  say("", "=".repeat(78), `Project: ${PROJECT}   (every command names it)`, `Signed in as: ${account}`, "",
    "IT WILL CREATE OR CHANGE, AND LEAVE IN PLACE", "",
    db ? `  Live database   ${LIVE}\n                  is there already and empty; its rules will be replaced by ours`
      : `  Live database   ${LIVE}\n                  in Belgium, empty`,
    "  Its rules       platform/auth/database.rules.json",
    off.length ? `  Services        turns on ${off.length} Google services that are off:\n${off.map((s) => `                    ${service(s)} (${SERVICES[s]})`).join("\n")}` : "  Services        all the Google services it needs are on already",
    "  Code storage    made by Google when the jobs go up, in London: storage buckets with names starting",
    `                    gcf-v2-sources-${number} and gcf-v2-uploads-${number}`,
    "                  and a store for built code called gcf-artifacts, set to empty itself after a day",
    "  Permissions     the Firebase tool may give Google's own accounts on this project what the jobs need:",
    `                    ${number}-compute@developer.gserviceaccount.com: Cloud Run Invoker, Eventarc Event Receiver`,
    `                    service-${number}@gcp-sa-pubsub.iam.gserviceaccount.com: Service Account Token Creator`,
    "  Logs            what the jobs wrote while they ran. Google deletes them after 30 days", "",
    "IT WILL CREATE, AND REMOVE AT THE END", "",
    `  Helper account  ${HELPER_EMAIL}`,
    "                  signs the made-up students in. It has no other permissions, and only you may use it",
    `  API key         "${KEY_NAME}", for sign-in only`,
    `  Test sign-ins   stu_${ONE}, stu_${TWO} (made up)`,
    `  Test data       in the live database, for a made-up school called "${SCHOOL}"`,
    `  Secrets         ${SECRETS.join(", ")}`,
    "                  stand-ins that lead nowhere: there's no PostgreSQL yet, and no password",
    `  Server code     ${JOBS.join(", ")} (London)`,
    `  Scheduled jobs  ${JOBS.map(jobId).join(",\n                  ")}`, "",
    "It uses made-up data only. It doesn't touch the lessons site or any other project.",
    "It should cost pennies at most.", "=".repeat(78), "");
}

async function typedYes(question) {
  const ask = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await Promise.race([ask.question(question), new Promise((ok) => ask.once("close", () => ok("")))]);
  ask.close();
  return answer.trim() === "yes";
}

// ---------- check 1: a forged sign-in ----------

const b64 = (o) => Buffer.from(typeof o === "string" ? o : JSON.stringify(o)).toString("base64url");
const unpack = (jwt) => jwt.split(".").slice(0, 2).map((p) => JSON.parse(Buffer.from(p, "base64url").toString("utf8")));

const show = (rs) => rs.map((r, i) => `${i % 2 ? "write" : "read"} ${r.status}${r.problem ? ` "${r.problem}"` : ""}`).join(", ");
const letIn = (rs) => rs.every((r) => r.status === 200), refused = (rs) => rs.every((r) => r.status === 401 || r.status === 403);

// a real sign-in, as the server gives one to a student with a code
async function signIn(student, key) {
  const now = Math.floor(Date.now() / 1000);
  const payload = JSON.stringify({ iss: HELPER_EMAIL, sub: HELPER_EMAIL, aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", uid: `stu_${student}`, iat: now, exp: now + 3600 });
  const { signedJwt } = must(await http("POST", `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${HELPER_EMAIL}:signJwt`, { bearer: await mine(), body: { payload } }), "signing in");
  return must(await http("POST", `https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${encodeURIComponent(key)}`, { body: { token: signedJwt, returnSecureToken: true } }), "signing in").idToken;
}

async function forgedSignIns(today, key, results) {
  const one = await patiently("signing in the first made-up student", () => signIn(ONE, key));
  const two = await signIn(TWO, key);
  const answers = (student) => `schools/${SCHOOL}/${today}/live/${CLASS}/${LESSON}/students/${student}/answers`;
  const [header, claims] = unpack(one), [, twos] = unpack(two), signature = one.split(".")[2];
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const signed = `${b64(header)}.${b64(claims)}`;
  const forged = {
    "signed with a made-up key": [`${signed}.${createSign("RSA-SHA256").update(signed).sign(privateKey, "base64url")}`, ONE],
    "not signed at all (what the emulator lets in)": [`${b64({ alg: "none", typ: "JWT" })}.${b64(claims)}.`, ONE],
    "a real sign-in changed to say it's the other student": [`${b64(header)}.${b64(twos)}.${signature}`, TWO],
  };
  const tryBoth = async (token, student) => [await page("GET", answers(student), token), await page("PUT", answers(student), token, { data: "[2]", at: { ".sv": "timestamp" } })];

  // the real ones first: otherwise a refusal below would prove nothing
  for (const [token, student] of [[one, ONE], [two, TWO]]) {
    const rs = await tryBoth(token, student);
    results.push([letIn(rs), `Real sign-in (${student}), their own answers: ${letIn(rs) ? "let in" : "NOT let in"}. ${show(rs)}`]);
  }
  const others = await tryBoth(one, TWO), nobody = await tryBoth(null, ONE);
  results.push([refused(others), `Real sign-in, another student's answers: ${refused(others) ? "refused" : "NOT refused"}. ${show(others)}`]);
  results.push([refused(nobody), `No sign-in: ${refused(nobody) ? "refused" : "NOT refused"}. ${show(nobody)}`]);
  for (const [how, [token, student]] of Object.entries(forged)) {
    const rs = await tryBoth(token, student);
    results.push([refused(rs), `Forged sign-in, ${how}: ${refused(rs) ? "refused" : "NOT REFUSED"}. ${show(rs)}`]);
  }
  await sharedBoard(today, one, results);
}

// The first student, on a board they're on with the second (step 5, parts 4c and 4d): "I do, you do", so neither may see the other's writing
async function sharedBoard(today, one, results) {
  const on = (where) => `schools/${SCHOOL}/${today}/boards/${LESSON}/${BOARD}/${where}`, writing = { id: "aaaa11", at: { ".sv": "timestamp" }, data: "A" }, list = `${SCHOOL}/${today}/${LESSON}/${BOARD}`;
  const both = async (where, value = writing) => [await page("GET", where, one), await page("PUT", where, one, value)];
  const own = [...await both(on(`s/${ONE}`)), await page("GET", on(`t/${TEACHER}`), one)];
  results.push([letIn(own), `Shared board, their own writing, and reading the teacher's: ${letIn(own) ? "let in" : "NOT let in"}. ${show(own)}`]);
  const others = [...await both(on(`s/${TWO}`)), await page("GET", on("s"), one), await page("PUT", on(`t/${TEACHER}`), one, writing)];
  results.push([refused(others), `Shared board, another student's writing, and writing on the teacher's: ${refused(others) ? "refused" : "NOT REFUSED"}. ${show(others)}`]);
  const lists = [...await both(`tosave/${list}/${CLASS}`, 5), ...await both(`keptboards/${list}`)];
  results.push([refused(lists), `Boards waiting to be saved: ${refused(lists) ? "refused" : "NOT REFUSED"}. ${show(lists)}`]);
}

// ---------- check 2: the two jobs ----------

async function putJobsUp() {
  for (const name of SECRETS) await gcloud(["secrets", "create", name, `--labels=${LABEL}=temporary`, "--replication-policy=user-managed", `--locations=${REGION}`, "--data-file=-"], { input: STAND_IN });
  for (let i = 1; ; i++) {
    try { return await firebase(["deploy", "--only", JOBS.map((j) => `functions:${j}`).join(","), "--force"], { show: true, minutes: 20 }); } catch (e) {
      if (e instanceof Stop || i === 3) throw e;
      check();
      say("", "   That often fails the first time on a project, while Google sets itself up. Trying again in 90 seconds.", "");
      await wait(90);
    }
  }
}
const job = (name) => gcloudJson(["scheduler", "jobs", "describe", jobId(name), `--location=${REGION}`]);
const clock = (ms) => new Date(ms).toISOString().slice(11, 19);

async function midnightJob(today, yesterday, results) {
  const j = await job("clearLiveLessons"), next = nextMidnight(Date.now());
  const right = j.schedule === "0 0 * * *" && j.timeZone === "Europe/London" && j.state === "ENABLED" && Date.parse(j.scheduleTime) === next;
  results.push([right, `Midnight job's timetable: ${right ? "right" : "WRONG"}. Google will next run it at ${j.scheduleTime} (midnight in London is ${new Date(next).toISOString()}); ${j.schedule}, ${j.timeZone}, ${j.state}`]);
  await gcloud(["scheduler", "jobs", "run", jobId("clearLiveLessons"), `--location=${REGION}`]);
  let left;
  for (let i = 0; i < 30; i++) {
    left = [await owner("GET", `schools/${SCHOOL}/${yesterday}`), await owner("GET", `days/${yesterday}`)];
    if (left.every((x) => x === null)) break;
    await wait(10);
  }
  const gone = left.every((x) => x === null), kept = (await owner("GET", `schools/${SCHOOL}/${today}/pass`)) !== null;
  results.push([gone, `Midnight job, run once by hand: yesterday's passes and data ${gone ? "were cleared" : "were NOT cleared in 5 minutes"}`]);
  results.push([kept, `Midnight job: today's ${kept ? "were left alone" : "were ALSO CLEARED"}`]);
}

async function minuteJob(results) {
  // Google says when it plans the next start, and when the last one started: compare them, three times in a row
  const starts = [], plans = new Set();
  let before;
  for (let i = 0; i < 60 && starts.length < 3; i++) {
    const j = await job("removeLivePasses"), last = j.lastAttemptTime ? Date.parse(j.lastAttemptTime) : null;
    if (before !== undefined && last && last !== before) {
      const planned = [...plans].reduce((a, b) => (Math.abs(b - last) < Math.abs(a - last) ? b : a));
      starts.push({ planned, late: (last - planned) / 1000, at: last });
    }
    plans.add(Date.parse(j.scheduleTime)); before = last;
    if (i % 6 === 0) say(`   every-minute job: seen ${starts.length} of 3 starts`);
    if (starts.length < 3) await wait(10);
  }
  const gaps = starts.slice(1).map((s, i) => Math.round((s.at - starts[i].at) / 1000));
  const onTime = starts.length === 3 && starts.every((s) => Math.abs(s.late) <= 15) && gaps.every((g) => g >= 45 && g <= 75);
  results.push([onTime, `Every-minute job, started by Google: ${onTime ? "on time" : "NOT on time"}. ${starts.map((s) => `planned ${clock(s.planned)}, started ${clock(s.at)} (${s.late.toFixed(1)} s late)`).join("; ") || "no starts seen in 10 minutes"} UTC`]);
  const query = `resource.type="cloud_run_revision" AND resource.labels.service_name="removelivepasses" AND "ECONNREFUSED"`;
  let stopped = false;
  for (let i = 0; i < 9 && !stopped; i++) {
    stopped = (await gcloudJson(["logging", "read", query, "--limit=1", "--freshness=30m"])).length > 0;
    if (!stopped) await wait(10);
  }
  results.push([stopped, `Every-minute job: ${stopped ? "our code ran, and stopped when it looked for PostgreSQL, as expected" : "COULDN'T CONFIRM that our code ran as far as looking for PostgreSQL"}`]);
}

// ---------- putting everything back ----------

let helperMade = false, noData = false; // noData: this run stopped before it put any data in
async function tidy() {
  tidying = true;
  say("", "Removing everything temporary...");
  let failed = [];
  for (let i = 1; i <= 3; i++) { // each time, look again and remove whatever is still there
    failed = await removeWhatsThere();
    if (!failed.length) break;
    if (i < 3) { say("   Trying again in 20 seconds."); await wait(20); }
  }
  // then check. Google can list something for a little while after it has gone
  if (!failed.length) await patiently("everything to go", async () => {
    const now = await look(), still = [now.helper && HELPER_EMAIL, ...now.functions, ...now.jobs.map(jobId), ...now.keys.map(() => KEY_NAME), ...now.secrets.filter((s) => s.ours).map((s) => s.name)].filter(Boolean);
    if (still.length) throw new Error(`Google still lists ${still.join(", ")}`);
  }, { times: 12 }).catch((e) => failed.push(hide(e.message)));
  return failed;
}

// Google won't delete a key that's been used in the last 7 days (APIKEYS_DELETE_INCOMPATIBLE_WITH_USAGE), and signing in uses
// this one, so gcloud has to say it's meant. An older gcloud doesn't know how to: it can only delete one that wasn't used
const KEY = `API key "${KEY_NAME}"`;
async function deleteKey(name) {
  const remove = ["services", "api-keys", "delete", name];
  try { return await gcloud([...remove, "--no-check-existing-usage"]); } catch (e) { if (!/unrecognized arguments/i.test(e.message)) throw e; }
  return gcloud(remove);
}
// what to do about anything left behind
const whatToDo = (left) => (!left.includes(KEY) ? ["Wait a few minutes, then run:", "  node platform/auth/scripts/check_live_dev.js clean"] : [
  "Google wouldn't delete the API key from here. Do it by hand:",
  `  1. Open https://console.cloud.google.com/apis/credentials?project=${PROJECT}`,
  `  2. Under API keys, find "${KEY_NAME}". Delete it from the menu at the end of its row.`,
  "  3. Then run this. It removes the helper account, which is kept until everything else has gone:",
  "       node platform/auth/scripts/check_live_dev.js clean",
]).join("\n");

async function removeWhatsThere() {
  const failed = [];
  const part = async (what, fn) => {
    try { if (await fn() !== false) say(`   removed: ${what}`); } catch (e) { failed.push(what); say(`   not removed yet: ${what}. ${hide(e.message)}`); }
  };
  let is;
  try { is = await look(); } catch (e) { say(`   Couldn't see what's there: ${hide(e.message)}`); return ["everything listed above as temporary"]; }
  is.helper ||= helperMade;
  for (const j of is.jobs) await part(jobId(j), () => gcloud(["scheduler", "jobs", "delete", jobId(j), `--location=${REGION}`]));
  for (const f of is.functions) await part(f, () => gcloud(["functions", "delete", f, `--region=${REGION}`, "--gen2"], { minutes: 10 }));
  for (const s of is.secrets) if (s.ours) await part(`secret ${s.name}`, () => gcloud(["secrets", "delete", s.name]));
  for (const k of is.keys) await part(KEY, () => deleteKey(k));
  if (is.helper) {
    await part("test sign-ins", async () => {
      const { users = [] } = must(await http("POST", `https://identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:lookup`, { bearer: await mine(), body: { localId: [ONE, TWO].map((s) => `stu_${s}`) } }), "looking for them");
      for (const u of users) must(await http("POST", `https://identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:delete`, { bearer: await mine(), body: { localId: u.localId } }), "deleting one");
      return users.length > 0;
    });
    await part("test data in the live database", async () => {
      if (noData || !(await liveDatabase(is.on))) return false;
      const days = Object.keys((await owner("GET", "days")) || {});
      await owner("PATCH", "", Object.fromEntries([[`schools/${SCHOOL}`, null], ...days.map((d) => [`days/${d}/${SCHOOL}`, null])]));
      if ((await owner("GET", "")) !== null) throw new Error("Something else is still in it.");
    });
  }
  // the helper account last, and only if nothing else is left: it's how "clean" knows there's something to do
  if (is.helper && !failed.length) {
    await part("helper account", () => gcloud(["iam", "service-accounts", "delete", HELPER_EMAIL]));
  }
  return failed;
}

// ---------- the run ----------

async function run({ account }, { db, off }, results) {
  noData = true;
  const now = Date.now(), today = dayOf(now), yesterday = dayOf(lastMidnight(now) - 1);
  if (off.length) { say("", `1. Turning on ${off.length} Google services`); await gcloud(["services", "enable", ...off.map(service)], { minutes: 15 }); } else say("", "1. Google services are on");

  say("2. The helper account");
  await gcloud(["iam", "service-accounts", "create", HELPER, "--display-name=Temporary: live lesson check"]);
  helperMade = true;
  await patiently("the new account", () => gcloud(["iam", "service-accounts", "add-iam-policy-binding", HELPER_EMAIL, `--member=user:${account}`, "--role=roles/iam.serviceAccountTokenCreator"]));

  say("3. The live database and its rules");
  if (!db) must(await http("POST", `https://firebasedatabase.googleapis.com/v1beta/projects/${PROJECT}/locations/${DB_REGION}/instances?databaseId=${DB}`, { bearer: await mine(), body: { type: "DEFAULT_DATABASE" } }), "creating the live database");
  await patiently("the live database", async () => { if (!(await liveDatabase(new Set([service("firebasedatabase")])))) throw new Error("not there yet"); });
  const rules = JSON.parse(readFileSync(path.join(AUTH, "database.rules.json"), "utf8"));
  await patiently("the rules", () => owner("PUT", ".settings/rules", rules));
  if (JSON.stringify(await owner("GET", ".settings/rules")) !== JSON.stringify(rules)) throw new Error("The rules on the live database aren't the ones in this repo.");

  say("4. Made-up data");
  const day = (d, until) => ({
    [`days/${d}/${SCHOOL}`]: true,
    [`schools/${SCHOOL}/${d}/pass`]: Object.fromEntries([ONE, TWO].map((s) => [`stu_${s}`, { until, in: { [CLASS]: true } }])),
    [`schools/${SCHOOL}/${d}/live/${CLASS}/${LESSON}/students`]: Object.fromEntries([ONE, TWO].map((s) => [s, { answers: { data: "[1]", at: now } }])),
  });
  noData = false;
  const written = { id: "aaaa11", at: now, data: "A" };
  await owner("PATCH", "", { ...day(yesterday, lastMidnight(now)), ...day(today, nextMidnight(now)),
    [`schools/${SCHOOL}/${today}/boards/${LESSON}/${BOARD}`]: { about: { by: TEACHER, at: now, mode: "copy" }, cls: { a: CLASS }, who: Object.fromEntries([ONE, TWO].map((s) => [s, { cls: CLASS, at: now }])), t: { [TEACHER]: written }, s: { [ONE]: written, [TWO]: written } } });

  say("5. Check 1: real and forged sign-ins, and a shared board");
  await gcloud(["services", "api-keys", "create", `--display-name=${KEY_NAME}`, `--api-target=service=${service("identitytoolkit")}`]);
  const key = await patiently("the API key", async () => {
    const [name] = (await look()).keys;
    if (!name) throw new Error("not there yet");
    return gcloud(["services", "api-keys", "get-key-string", name, "--format=value(keyString)"]);
  });
  await forgedSignIns(today, key, results);

  say("6. Putting the two jobs up. This is the slow part");
  await patiently("the project's settings", async () => { // where the jobs will look for the live database
    const config = must(await http("GET", `https://firebase.googleapis.com/v1beta1/projects/${PROJECT}/adminSdkConfig`, { bearer: await mine() }), "the project's settings");
    if (config.databaseURL !== LIVE) throw new Error(`The jobs would use ${config.databaseURL || "no live database"}, not ${LIVE}.`);
  });
  await putJobsUp();

  say("7. Check 2: the midnight job");
  await midnightJob(today, yesterday, results);
  say("8. Check 2: the every-minute job");
  await minuteJob(results);
}

const commit = async () => {
  try {
    const at = await command("git", ["rev-parse", "HEAD"]), changed = await command("git", ["status", "--porcelain", "--untracked-files=no"]);
    return `${at}${changed ? " WITH CHANGES that aren't in the repo" : ""}`;
  } catch { return "unknown"; }
};

async function main() {
  const [mode, ...more] = process.argv.slice(2);
  if (more.length || (mode !== undefined && mode !== "clean")) throw new Stop("Use it with nothing after it, or with: clean");
  if (Number(process.versions.node.split(".")[0]) < 22) throw new Stop(`This needs Node 22 or later (this is ${process.versions.node}). Run:  nvm install 22`);
  say(`Live lesson checks on ${PROJECT}`, `Version of this script: ${await commit()}`, "", "Looking first. Nothing changes until you type yes.");
  const who = await onlyThisProject();
  me = who.account;

  if (mode === "clean") {
    if (!(await look()).helper) return say("Nothing of this script's is left. Nothing was changed.");
    say("", `This removes what an earlier run left on ${PROJECT}: its jobs, server code, stand-in secrets, API key, test sign-ins, test data and helper account.`);
    if (!(await typedYes("Type yes to go on: "))) return say("Stopped. Nothing was changed.");
    const left = await tidy();
    if (left.length) throw new Error(`Still there: ${left.join(", ")}.\n${whatToDo(left)}`);
    return say("", "All removed.");
  }

  say("Getting the Firebase tool ready in Cloud Shell (this can take a minute or two)");
  await command("npm", ["ci", "--include=dev", "--no-audit", "--no-fund"], { minutes: 15 });
  const found = await beforeStarting(Date.now());
  plan(who, found);
  if (!(await typedYes("Type yes to go on: "))) return say("Stopped. Nothing was changed.");

  const results = [];
  let problem = null;
  try { await run(who, found, results); } catch (e) { problem = hide(e.message); say("", `It stopped early: ${problem}`); }
  const left = await tidy();
  const good = !problem && results.every(([ok]) => ok);
  say("", "=".repeat(78), "RESULTS: copy from here to the end", `Script ${await commit()}, ${new Date().toISOString()}`, "",
    ...results.map(([ok, text]) => `${ok ? "[ok]     " : "[PROBLEM]"} ${text}`),
    ...(problem ? [`[PROBLEM] Stopped early, so any check not listed above wasn't done: ${problem}`] : []),
    left.length ? `[PROBLEM] Not removed: ${left.join(", ")}.\n${whatToDo(left)}` : "[ok]      Everything temporary was removed. The live database is empty, with our rules",
    "", "Not checked: the every-minute job's real work, which needs PostgreSQL; and a real sign-in that has run out, which takes an hour.",
    good && !left.length ? "All as expected." : "Not all as expected.", "=".repeat(78));
  if (!good || left.length) process.exitCode = 1;
}

for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => {
  if (interrupted) return say("", "Still removing what was made. Please wait.");
  interrupted = true;
  say("", "Stopping. Anything already made is removed first, so please wait.");
});
for (const s of [process.stdout, process.stderr]) s.on("error", () => {}); // the window was closed: carry on removing
main().catch((e) => { say("", e.message); process.exitCode = 1; }).finally(() => process.stdin.destroy());
