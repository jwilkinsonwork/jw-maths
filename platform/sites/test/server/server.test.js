// The staff site with step 3's real sign-in and the real server, on the emulators: npm run test:server
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { answers, school, RECORDED } from "../../scripts/school.js";
import { clean, open, signIn } from "../browser.js";

let t, site;
const clock = { now: RECORDED + 2 * 864e5 + 7.5 * 36e5 }; // the server's, a Wednesday afternoon
before(async () => { t = await school(RECORDED, () => clock.now); site = await open("local", { api: t.url, allowed: ["http://127.0.0.1:9099"] }); });
after(async () => { await site?.stop(); await t?.stop(); });
const asks = (page) => { const list = []; page.on("request", (r) => { const u = new URL(r.url()); if (u.pathname.startsWith("/api/")) list.push({ path: u.pathname, headers: r.headers() }); }); return list; };

test("the testing site's answers are still what the server says (if not: npm run record)", async () => {
  assert.deepEqual(JSON.parse(readFileSync(new URL("../../testing/answers.json", import.meta.url), "utf8")), JSON.parse(JSON.stringify(await answers(t, RECORDED))));
});

test("a teacher signs in with their school account, sees their own classes, stays signed in, and signs out", async () => {
  const p = await site.page("/staff/", { at: clock.now }), sent = asks(p);
  await signIn(p, "Robin Tallowmere");
  assert.deepEqual(await p.getByRole("article").getByRole("heading").allInnerTexts(), ["7B", "8A", "8B", "8C", "8D"]);
  assert.match((await p.getByRole("article").nth(1).innerText()).replace(/\s+/g, " "), /18 of 28 finished Due Monday/);
  await p.getByRole("searchbox").fill("mosscroft"); await p.locator(".ds-results a").first().waitFor();
  assert.deepEqual(sent.map((s) => s.path).sort(), ["/api/home/find", "/api/home/teacher", "/api/me"]);
  assert.ok(sent.every((s) => /^Bearer ./.test(s.headers.authorization) && /^[0-9a-f-]{36}$/.test(s.headers["x-device"])) && new Set(sent.map((s) => s.headers["x-device"])).size === 1, "each request says who, and which browser");
  await p.reload(); await p.getByRole("article").first().waitFor();
  await p.getByRole("button", { name: "My settings" }).click(); await p.getByRole("button", { name: "Sign out" }).click();
  await p.getByRole("heading", { name: "Staff sign-in" }).waitFor();
  await p.reload(); await p.getByRole("heading", { name: "Staff sign-in" }).waitFor();
  clean(p); await p.context().close();
});

test("an account that isn't the school's is refused, and says why", async () => {
  const p = await site.page();
  await p.getByRole("button", { name: "Robin's own Gmail account" }).click();
  await p.getByRole("alert").getByText("That isn't a school account.").waitFor();
  assert.equal(await p.getByRole("article").count(), 0);
  await signIn(p, "Alex Brightwen"); // and the page still works
  assert.deepEqual(p.outside, []); await p.context().close();
});

test("Home gets the newest when you come back after 2 minutes, not before, and keeps what it had if it can't", async () => {
  const p = await site.page("/staff/", { at: clock.now }), sent = asks(p), count = () => sent.filter((s) => s.path === "/api/home/teacher").length;
  await signIn(p, "Robin Tallowmere");
  const back = () => p.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await p.clock.fastForward(60e3); await back(); await p.waitForTimeout(150);
  assert.equal(count(), 1);
  await t.admin.query("delete from lesson_completed where class_id = (select id from classes where name = '8A' and school_id = 'testa')");
  await p.clock.fastForward(70e3); await back();
  await p.getByRole("article").nth(1).getByText("0 of 28 finished").waitFor();
  assert.deepEqual([count(), sent.filter((s) => s.path === "/api/me").length], [2, 1]);
  await p.route("**/api/home/teacher", (r) => r.abort()); await p.clock.fastForward(130e3); await back();
  await p.getByText("We couldn't get the newest. This is what was here before.").waitFor();
  assert.equal(await p.getByRole("article").count(), 5);
  await p.unroute("**/api/home/teacher"); await p.getByRole("button", { name: "Try again" }).click();
  await p.getByRole("button", { name: "Try again" }).waitFor({ state: "detached" });
  await p.context().close();
});

test("if the first load fails, it says so and can be tried again", async () => {
  const p = await site.page();
  await p.route("**/api/home/teacher", (r) => r.fulfill({ status: 500, json: { ok: false, error: "server" } }));
  await p.getByRole("button", { name: "Alex Brightwen" }).click();
  await p.getByRole("heading", { name: "We couldn't load the page" }).waitFor();
  await p.unroute("**/api/home/teacher"); await p.getByRole("button", { name: "Try again" }).click();
  await p.getByRole("article").waitFor(); await p.context().close();
});

test("once the server has ended a sign-in, the page goes back to signing in and says why", async () => {
  const p = await site.page(), set = (what) => t.admin.query(`update staff set ${what} where email like 'alex.brightwen@%'`);
  await signIn(p, "Alex Brightwen");
  try {
    await set("signed_out_before = now() + interval '1 minute'"); // as at midnight: the server gives the same 401
    await p.reload(); await p.getByText("You've been signed out. Sign in to carry on.").waitFor();
    await set("signed_out_before = null"); await signIn(p, "Alex Brightwen");
    await set("active = false");
    await p.reload(); await p.getByText("Your account is switched off. Ask your school admin.").waitFor();
    await p.getByRole("heading", { name: "Staff sign-in" }).waitFor();
  } finally { await set("signed_out_before = null, active = true"); }
  await p.context().close();
});

test("someone signed in who isn't a staff member is turned away", async () => {
  const p = await site.page();
  await p.route("**/api/me", (r) => r.fulfill({ json: { ok: true, kind: "student", role: "student", schoolNames: ["Test School A"], name: "Ash, Kit" } }));
  await p.getByRole("button", { name: "Alex Brightwen" }).click();
  await p.getByText("That isn't a staff account.").waitFor(); await p.context().close();
});
