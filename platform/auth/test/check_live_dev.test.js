// scripts/check_live_dev.js, which J runs on ks-learn-dev: here, on a pretend one (fake_google.js). These show that it
// keeps its promises. Only a real run can show what Google does.
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { generateKeyPairSync } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { lastMidnight } from "../src/london.js";

const HERE = path.dirname(fileURLToPath(import.meta.url)), FAKE = path.join(HERE, "fake_google.js"), SCRIPT = path.join(HERE, "..", "scripts", "check_live_dev.js");
const EMULATOR = `http://${process.env.FIREBASE_DATABASE_EMULATOR_HOST}`, LIVE = "https://ks-learn-dev-default-rtdb.europe-west1.firebasedatabase.app";
const owner = { Authorization: "Bearer owner" };
const database = async (body) => (await fetch(`${EMULATOR}/.json?ns=live-check`, body === undefined ? { headers: owner } : { method: "PUT", headers: owner, body: JSON.stringify(body) })).json();
const keys = generateKeyPairSync("rsa", { modulusLength: 2048, publicKeyEncoding: { type: "spki", format: "pem" }, privateKeyEncoding: { type: "pkcs8", format: "pem" } });

let dir, file;
before(() => {
  dir = mkdtempSync(path.join(os.tmpdir(), "live-check-"));
  for (const p of ["gcloud", "npm", "npx"]) writeFileSync(path.join(dir, p), `#!/bin/sh\nexec "${process.execPath}" "${FAKE}" ${p} "$@"\n`, { mode: 0o755 });
  file = path.join(dir, "state.json");
});
after(() => rmSync(dir, { recursive: true, force: true }));
// a project as J's is: sign-in set up, hosting on, no live database, no server code
const fresh = () => ({ now: lastMidnight(Date.now()) + 12 * 36e5, account: "owner@example.invalid", set: "ks-learn-dev", on: ["firebase", "identitytoolkit", "firebasehosting"].map((s) => `${s}.googleapis.com`),
  accounts: [], functions: [], jobs: [], secrets: {}, keys: [], users: [], db: null, ...keys });
beforeEach(() => database(null));

async function run({ state = {}, keep = false, answer = "yes\n", args = [], env = {}, interruptAt } = {}) {
  if (!keep) writeFileSync(file, JSON.stringify({ ...fresh(), ...state }));
  else writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, "utf8")), ...state }));
  rmSync(`${file}.log`, { force: true });
  const clean = { ...process.env };
  for (const k of ["GCLOUD_PROJECT", "GOOGLE_CLOUD_PROJECT", "FIREBASE_CONFIG", "GCP_PROJECT", "CLOUDSDK_CORE_PROJECT"]) delete clean[k]; // the emulators set some
  const child = spawn(process.execPath, ["--import", FAKE, SCRIPT, ...args], { env: { ...clean, FAKE_STATE: file, PATH: `${dir}:${process.env.PATH}`, ...env } });
  let out = "";
  const add = (d) => { out += d; if (interruptAt && out.includes(interruptAt)) { interruptAt = null; child.kill("SIGINT"); } };
  child.stdout.on("data", add);
  child.stderr.on("data", add);
  child.stdin.end(answer);
  const code = await new Promise((ok) => child.on("close", ok));
  const calls = existsSync(`${file}.log`) ? readFileSync(`${file}.log`, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : [];
  return { code, out, calls, state: JSON.parse(readFileSync(file, "utf8")), changes: calls.filter(changes) };
}
// anything that isn't just looking
const changes = (c) => (c.web ? !c.web.startsWith("GET ") : c.program === "npx" ? c.args.includes("deploy") : c.program === "gcloud" && /\b(create|delete|enable|run|add-iam-policy-binding|remove-iam-policy-binding|set|update)\b/.test(c.args.filter((a) => !a.startsWith("--")).join(" ")));
const nothingLeft = (s) => assert.deepEqual([s.accounts, s.functions, s.jobs, s.secrets, s.keys, s.users], [[], [], [], {}, [], []]);

test("all as expected: every check passes, everything temporary goes, and the live database stays, empty, with our rules", async () => {
  const r = await run();
  assert.equal(r.code, 0, r.out);
  const results = r.out.slice(r.out.indexOf("RESULTS"));
  assert.equal((results.match(/^\[ok\]/gm) || []).length, 13, results);
  assert.match(results, /All as expected\./);
  nothingLeft(r.state);
  assert.equal(r.state.db, LIVE);
  assert.equal(await database(), null);
  const rules = await (await fetch(`${EMULATOR}/.settings/rules.json?ns=live-check`, { headers: owner })).json();
  assert.deepEqual(rules, JSON.parse(readFileSync(path.join(HERE, "..", "database.rules.json"), "utf8")));
});

test("every command names ks-learn-dev, every address is its own, and no key, sign-in or email address is in the results", async () => {
  const r = await run();
  for (const c of r.calls.filter((x) => x.program === "gcloud" && x.args.join(" ") !== "config get-value project --quiet")) assert.ok(c.args.includes("--project=ks-learn-dev"), c.args.join(" "));
  for (const c of r.calls.filter((x) => x.program === "npx")) assert.equal(c.args[c.args.indexOf("--project") + 1], "ks-learn-dev");
  assert.ok(!JSON.stringify(r.calls).includes("jw-maths-live"));
  for (const c of r.calls.filter((x) => x.web && !x.web.includes(":signInWithCustomToken"))) assert.match(c.web, /ks-learn-dev/);
  assert.doesNotMatch(r.out, /SECRET-KEY-VALUE|your-own-token|eyJ/);
  assert.ok(!r.out.slice(r.out.indexOf("RESULTS")).includes("owner@example.invalid"));
  const deploy = r.calls.find((x) => x.program === "npx" && x.args.includes("deploy")).args;
  assert.equal(deploy[deploy.indexOf("--only") + 1], "functions:clearLiveLessons,functions:removeLivePasses");
});

test("the list comes before the question, and names everything it goes on to make", async () => {
  const r = await run({ answer: "no\n" });
  const list = r.out.slice(0, r.out.indexOf("Type yes"));
  for (const what of [LIVE, "live-check@ks-learn-dev.iam.gserviceaccount.com", "live-check (temporary)", "stu_scheck001", "stu_scheck002", "livecheck", "APP_DATABASE_URL", "COMPANY_DATABASE_URL", "clearLiveLessons", "removeLivePasses",
    "firebase-schedule-clearLiveLessons-europe-west2", "firebase-schedule-removeLivePasses-europe-west2", "gcf-v2-sources-123456789012", "gcf-artifacts", "123456789012-compute@"]) assert.ok(list.includes(what), what);
  const made = await run();
  const on = made.calls.find((c) => c.args?.includes("enable")).args.filter((a) => a.endsWith(".googleapis.com"));
  for (const s of on) assert.ok(list.includes(s), s);
});

test("any answer but yes changes nothing", async () => {
  for (const answer of ["no\n", "y\n", "YES\n", "yes please\n", "\n", ""]) {
    const r = await run({ answer });
    assert.deepEqual([r.changes, r.state.db], [[], null], JSON.stringify(answer));
    assert.match(r.out, /Nothing was changed/);
  }
});

test("any other project: it stops straight away, above all on jw-maths-live", async () => {
  const wrong = [{ state: { set: "jw-maths-live" } }, { state: { set: "something-else" } }, ...["CLOUDSDK_CORE_PROJECT", "GOOGLE_CLOUD_PROJECT", "GCLOUD_PROJECT", "DEVSHELL_PROJECT_ID"].map((k) => ({ env: { [k]: "jw-maths-live" } }))];
  for (const w of wrong) for (const args of [[], ["clean"]]) {
    const r = await run({ ...w, args });
    assert.equal(r.code, 1);
    assert.match(r.out, /only runs on ks-learn-dev/);
    assert.deepEqual(r.calls.map((c) => c.args.join(" ")), ["config get-value project --quiet"], "it asked only which project this is");
  }
  assert.equal((await run({ state: { set: "" }, answer: "no\n" })).code, 0, "none set: fine, because every command names it");
});

test("what's there already is never touched: it stops before asking", async () => {
  const all = ["iam", "cloudfunctions", "cloudscheduler", "secretmanager", "apikeys", "firebasedatabase", "firebase", "identitytoolkit"].map((s) => `${s}.googleapis.com`);
  const cases = [[{ functions: ["clearLiveLessons"] }, /already has: clearLiveLessons/], [{ jobs: ["removeLivePasses"] }, /already has/], [{ secrets: { APP_DATABASE_URL: { labels: {}, value: "real" } } }, /already has: APP_DATABASE_URL/],
    [{ db: "https://ks-learn-dev-default-rtdb.firebaseio.com" }, /isn't an active one in Belgium/], [{ noSignIn: true }, /Sign-in isn't set up/], [{ now: lastMidnight(Date.now()) + 23.5 * 36e5 }, /less than an hour to midnight/],
    [{ accounts: ["live-check@ks-learn-dev.iam.gserviceaccount.com"] }, /earlier run was cut off/]];
  for (const [state, why] of cases) {
    const r = await run({ state: { on: all, ...state } });
    assert.match(r.out, why);
    assert.deepEqual([r.code, r.changes, r.out.includes("Type yes")], [1, [], false]);
  }
  await database({ schools: { real: true } }); // "real": something this script didn't put there
  const r = await run({ state: { on: all, db: LIVE } });
  assert.match(r.out, /isn't empty/);
  assert.deepEqual([r.changes, await database()], [[], { schools: { real: true } }]);
});

test("a live database that's there already and empty is used, and kept", async () => {
  const r = await run({ state: { db: LIVE, on: ["firebase", "identitytoolkit", "firebasedatabase"].map((s) => `${s}.googleapis.com`) } });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /its rules will be replaced by ours/);
  assert.ok(!r.calls.some((c) => c.web?.includes("databaseId=")), "it doesn't make another");
});

test("it reports a problem when there is one: forgeries let in, a job that does nothing, never starts, or is on the wrong clock", async () => {
  for (const [state, why, count] of [[{ letsForgeriesIn: true }, /\[PROBLEM\] Forged sign-in, signed with a made-up key: NOT REFUSED/, 3], [{ brokenJob: true }, /yesterday's passes and data were NOT cleared/, 1],
    [{ idleJob: true }, /NOT on time/, 2], [{ zone: "UTC" }, /timetable: WRONG/, 1]]) {
    const r = await run({ state });
    assert.match(r.out, why);
    assert.equal((r.out.match(/^\[PROBLEM\]/gm) || []).length, count, r.out);
    assert.match(r.out, /Not all as expected/);
    assert.equal(r.code, 1);
    nothingLeft(r.state);
    assert.equal(await database(), null);
  }
});

test("a deploy that fails is tried again; if it keeps failing, everything is still removed", async () => {
  assert.equal((await run({ state: { deployFails: 1 } })).code, 0);
  const r = await run({ state: { deployFails: 3 } });
  assert.match(r.out, /Stopped early, so any check not listed above wasn't done/);
  assert.equal(r.code, 1);
  nothingLeft(r.state);
  assert.equal(await database(), null);
});

test("if the live database won't let it in, it stops, and still removes the rest", async () => {
  const r = await run({ state: { closed: true } });
  assert.match(r.out, /Stopped early.*the rules didn't work in time/);
  assert.match(r.out, /Everything temporary was removed/);
  nothingLeft(r.state);
});

test("stopping it with Ctrl-C part-way: everything made so far is removed", async () => {
  for (const interruptAt of ["2. The helper", "5. Check 1", "6. Putting", "8. Check 2"]) {
    const r = await run({ interruptAt });
    assert.match(r.out, /You stopped it/, interruptAt);
    nothingLeft(r.state);
    assert.equal(await database(), null);
  }
});

test("something that won't go the first time is tried again", async () => {
  const r = await run({ state: { failsOnce: "functions delete" } });
  assert.match(r.out, /not removed yet: clearLiveLessons\. .*a passing problem/);
  assert.equal(r.code, 0, r.out);
  nothingLeft(r.state);
});

test("the API key: Google refuses to delete one that's been used, unless told to; an older gcloud can't tell it, so it says exactly what to do", async () => {
  const r = await run();
  assert.ok(r.state.keyUsed);
  assert.equal(r.code, 0, r.out);
  nothingLeft(r.state);

  const old = await run({ state: { oldGcloud: true } });
  assert.equal(old.code, 1);
  const results = old.out.slice(old.out.indexOf("RESULTS"));
  assert.match(results, /\[PROBLEM\] Not removed: API key "live-check \(temporary\)"/);
  for (const what of ["https://console.cloud.google.com/apis/credentials?project=ks-learn-dev", "Delete it from the menu", "helper account", "node platform/auth/scripts/check_live_dev.js clean"]) assert.ok(results.includes(what), what);
  assert.deepEqual([old.state.keys.length, old.state.accounts.length, old.state.users, old.state.jobs, old.state.functions, old.state.secrets], [1, 1, [], [], [], {}], "only the key and the helper account are left");

  // clean says the same while the key is still there, and finishes once J has deleted it
  const still = await run({ keep: true, args: ["clean"] });
  assert.equal(still.code, 1);
  assert.match(still.out.slice(still.out.indexOf("Removing everything")), /apis\/credentials\?project=ks-learn-dev/);
  const done = await run({ keep: true, state: { keys: [] }, args: ["clean"] });
  assert.equal(done.code, 0, done.out);
  nothingLeft(done.state);

  // an older gcloud can still delete a key that was never used
  const unused = await run({ state: { oldGcloud: true, closed: true } });
  assert.equal(unused.state.keyUsed, undefined);
  nothingLeft(unused.state);
});

test("if something can't be removed it says what, and clean removes it later, after asking", async () => {
  const r = await run({ state: { fail: "scheduler jobs delete" } });
  assert.match(r.out, /\[PROBLEM\] Not removed: firebase-schedule-clearLiveLessons-europe-west2, firebase-schedule-removeLivePasses-europe-west2/);
  assert.ok(!r.out.slice(r.out.indexOf("Removing everything")).includes("owner@example.invalid"));
  assert.deepEqual([r.state.jobs.length, r.state.accounts.length], [2, 1], "the helper account stays, so clean knows");
  assert.match((await run({ keep: true })).out, /earlier run was cut off/);
  const no = await run({ keep: true, state: { fail: null }, args: ["clean"], answer: "no\n" });
  assert.deepEqual([no.changes, no.state.jobs.length], [[], 2]);
  const yes = await run({ keep: true, args: ["clean"] });
  assert.equal(yes.code, 0, yes.out);
  nothingLeft(yes.state);
  assert.match((await run({ keep: true, args: ["clean"] })).out, /Nothing of this script's is left/);
});
