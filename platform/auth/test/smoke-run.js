// Run by smoke.js inside the emulators. See smoke.js.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { signInWithProvider, googleClaims, microsoftClaims, TENANT_B } from "./harness.js";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright"); // the copy installed with the browser
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SITE = "http://127.0.0.1:5002";
const admin = new pg.Client({ connectionString: process.env.SMOKE_DATABASE_URL });
let browser;
let page;

before(async () => {
  await admin.connect();
  await admin.query("update staff set email = 'teacher.a@testa.example.invalid' where school_id = 'testa' and role = 'teacher'");
  await admin.query("update staff set email = 'teacher.b@testb.example.invalid' where school_id = 'testb' and role = 'teacher'");
  browser = await chromium.launch();
  page = await browser.newPage();
  // the page loads Firebase's web library from Google's CDN; serve the same files from node_modules instead
  await page.route("https://www.gstatic.com/firebasejs/**", (route) => {
    const file = path.join(ROOT, "node_modules", "firebase", path.basename(new URL(route.request().url()).pathname));
    route.fulfill({ status: 200, contentType: "text/javascript", body: readFileSync(file) });
  });
});
after(async () => {
  await browser?.close();
  await admin.end();
});

async function site(pathName, token) {
  const r = await fetch(`${SITE}${pathName}`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: "{}" });
  return { status: r.status, json: await r.json().catch(() => ({})) };
}

test("the test page: a student's code signs in through /sign-in/code, and /api/me names their school", async () => {
  await page.goto(SITE);
  await page.fill("#code", "acode001xx");
  await page.click("text=Sign in with code");
  await page.waitForFunction(() => document.querySelector("#out").textContent.includes("Signed in with a code"), null, { timeout: 30000 });
  const out = await page.textContent("#out");
  assert.match(out, /"school": "testa"/);
  assert.match(out, /"person": "satest001"/);
  await page.click("text=Sign out");
});

test("the test page: a wrong code is refused, and the device id is kept", async () => {
  await page.fill("#code", "acode999xx");
  await page.click("text=Sign in with code");
  await page.waitForFunction(() => document.querySelector("#out").textContent.includes("refused"), null, { timeout: 30000 });
  assert.match(await page.textContent("#out"), /"outcome": "wrong"/);
  const device = await page.evaluate(() => localStorage.getItem("signin-test.device"));
  assert.match(device, /^[A-Za-z0-9_-]{16,64}$/);
  // the functions emulator passes no client address (no X-Forwarded-For, no socket address), so the logged network
  // is "unknown" here; Google's front end adds it in production, which is checked once on ks-learn-dev
  const rows = (await admin.query("select outcome from sign_in_attempts where device = $1 order by at", [device])).rows;
  assert.deepEqual(rows.map((r) => r.outcome), ["ok", "wrong"], "both tries logged against this browser's device id");
});

test("index.js's blocking checks, as the functions emulator registers them: Google and Microsoft alike", async () => {
  const g = await signInWithProvider("google", googleClaims("smoke-google-1", "teacher.a@testa.example.invalid", "testa.example.invalid"));
  assert.ok(g.idToken, g.error);
  const m = await signInWithProvider("microsoft", microsoftClaims("smoke-ms-1", "teacher.b@testb.example.invalid", TENANT_B));
  assert.ok(m.idToken, m.error);
  const personal = await signInWithProvider("google", googleClaims("smoke-google-2", "admin.b@example.invalid", undefined));
  assert.match(personal.error || "", /not-school-account/);
  for (const [token, school] of [[g.idToken, "testa"], [m.idToken, "testb"]]) {
    const r = await site("/api/me", token);
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.deepEqual([r.json.kind, r.json.school], ["staff", school]);
    const c = await site("/console/me", token);
    assert.deepEqual([c.status, c.json.error], [403, "not-company"], "the console function, with its own database login");
  }
});

test("the company account: past the blocking checks, refused by school sites, and by the console without the second step", async () => {
  const co = await signInWithProvider("google", googleClaims("smoke-company-1", "company@example.invalid", undefined));
  assert.ok(co.idToken, co.error);
  assert.deepEqual([(await site("/api/me", co.idToken)).json.error, (await site("/console/me", co.idToken)).json.error], ["company-account", "no-second-step"]);
});
