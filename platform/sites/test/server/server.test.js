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

test("Home while it's loading: the menu and Home are there, with the circle where the classes and replies will be", async () => {
  const p = await site.page("/staff/", { at: clock.now }); let go; const wait = new Promise((r) => { go = r; });
  await p.route("**/api/home/teacher", async (r) => { await wait; await r.continue(); });
  await p.getByRole("button", { name: "Robin Tallowmere" }).click();
  await p.getByRole("heading", { level: 1, name: "Good afternoon, Robin" }).waitFor();
  assert.deepEqual(await p.locator(".ds-loading[role=status]").allTextContents(), ["Loading", "Loading"]);
  assert.equal(await p.getByRole("article").count(), 0); assert.ok(await p.getByRole("link", { name: "Reporting" }).isVisible());
  go(); await p.getByRole("article").first().waitFor();
  assert.equal(await p.locator(".ds-loading").count(), 0);
  clean(p); await p.context().close();
});

test("opening a reply is kept on the server. If it can't be, the reply is still new", async () => {
  const p = await site.page("/staff/", { at: clock.now }), kept = async () => (await t.admin.query("select count(*)::int as n from note_replies_opened")).rows[0].n, before = await kept();
  await signIn(p, "Robin Tallowmere");
  const box = p.getByRole("region", { name: "Replies from students" }), reply = box.getByRole("button", { name: /^Milo Kestrelmere/ });
  await p.route("**/api/notes/reply-opened", (r) => r.abort());
  await reply.click(); await box.getByText("The note: Your ratio is upside down in question 5. Can you see why?").waitFor(); await p.waitForTimeout(150);
  assert.ok(await box.getByText("2 new").isVisible()); assert.equal(await kept(), before);
  await p.unroute("**/api/notes/reply-opened"); await reply.click(); await reply.click();
  await box.getByText("1 new", { exact: true }).waitFor(); assert.equal(await kept(), before + 1);
  await p.reload(); await box.getByText("1 new", { exact: true }).waitFor(); await reply.click(); await p.waitForTimeout(150);
  assert.equal(await kept(), before + 1, "opening it again changes nothing");
  await p.context().close();
});

test("Mark as taught is kept on the server, and Home follows. A lesson set and then done on paper says so on its card", async () => {
  const p = await site.page("/staff/", { at: clock.now }), cls = "00000000-0000-4000-8000-0000000006b0", row = async () => (await t.admin.query("select lesson_id, paper from taught where class_id = $1 and how = 'button' order by lesson_id", [cls])).rows, card = p.getByRole("article").nth(1);
  const said = async () => (await card.innerText()).replace(/\s+/g, " ");
  await signIn(p, "Robin Tallowmere"); await card.getByRole("link", { name: "Teach for 8A" }).click();
  await p.getByRole("button", { name: "Mark as taught" }).click(); await p.getByRole("radio", { name: /^Done on paper/ }).check();
  const box = p.getByRole("dialog");
  await p.route("**/api/taught/button", (r) => r.abort());
  await box.getByRole("button", { name: "Mark as taught" }).click(); await box.getByRole("alert").getByText("That didn't save. Try again.").waitFor(); assert.deepEqual(await row(), []);
  await p.unroute("**/api/taught/button"); await box.getByRole("button", { name: "Mark as taught" }).click(); await box.waitFor({ state: "detached" });
  assert.deepEqual(await row(), [{ lesson_id: "MA-Y8-U5-L6", paper: true }]);
  assert.ok(await p.getByRole("heading", { name: /^Unit 5, Lesson 6/ }).isVisible(), "still the lesson they marked, so it can be changed");
  await p.getByRole("link", { name: "Home", exact: true }).click(); await card.getByText("Unit 5, Lesson 7").waitFor();
  assert.match(await said(), /Last taught: Unit 5, Lesson 6: .* 18 of 28 finished Due Monday/);
  await t.admin.query("insert into set_lessons (school_id, class_id, lesson_id, lesson_title, due, set_at) values ('testa', $1, 'MA-Y8-U5-L6', 'Rounding to one significant figure', $2, $3)", [cls, new Date(clock.now + 7 * 864e5), new Date(clock.now)]);
  await p.reload(); await card.waitFor(); assert.match(await said(), /Unit 5, Lesson 6 set On paper Students to support 4 in Unit 5/);
  await t.admin.query("delete from set_lessons where class_id = $1 and lesson_id = 'MA-Y8-U5-L6'", [cls]); await t.admin.query("delete from taught where class_id = $1 and how = 'button'", [cls]);
  assert.deepEqual(p.problems.filter((x) => !/ERR_FAILED/.test(x)), []); await p.context().close();
});

// J, 1 Jan 2027: 8A's next lesson was once opened by mistake, and dismissed. The page mustn't say it's been taught already
test("Mark as taught is offered for a lesson marked \"Don't count it\", makes it count again, and can be undone", async () => {
  const p = await site.page("/staff/", { at: clock.now }), cls = "00000000-0000-4000-8000-0000000006b0", L6 = "MA-Y8-U5-L6", ago = (days) => new Date(clock.now - days * 864e5), card = p.getByRole("article").nth(1);
  await t.admin.query("insert into taught (school_id, class_id, lesson_id, at, how) values ('testa', $1, $2, $3, 'live')", [cls, L6, ago(20)]); await t.admin.query("insert into not_counted (school_id, class_id, lesson_id, at) values ('testa', $1, $2, $3)", [cls, L6, ago(19)]);
  await signIn(p, "Robin Tallowmere"); await card.getByText("Unit 5, Lesson 6").waitFor(); await card.getByRole("link", { name: "Teach for 8A" }).click();
  const says = p.getByRole("main").getByRole("status"), mark = p.getByRole("button", { name: "Mark as taught" }), box = p.getByRole("dialog");
  const press = async () => { await mark.click(); await box.getByRole("button", { name: "Mark as taught" }).click(); await box.waitFor({ state: "detached" }); await says.getByText("Online, due Monday").waitFor(); };
  await mark.waitFor(); assert.equal(await p.getByRole("button", { name: "Undo" }).count(), 0);
  // undone while Home is still getting the press: it mustn't be left showing that
  let slow, seen; const caught = new Promise((ok) => { seen = ok; });
  await p.route("**/api/home/teacher", async (r) => { if (slow) return r.continue(); const response = await r.fetch(); slow = () => r.fulfill({ response }); seen(); });
  await press(); await caught; await p.getByRole("button", { name: "Undo" }).click(); await mark.waitFor();
  await slow(); await p.getByRole("link", { name: "Home", exact: true }).click(); await card.getByText("Last taught: Unit 5, Lesson 5").waitFor({ timeout: 5000 });
  await card.getByRole("link", { name: "Teach for 8A" }).click(); await mark.waitFor();
  assert.equal((await t.admin.query("select 1 from taught where class_id = $1 and how = 'button'", [cls])).rowCount, 0);
  await press(); await p.getByRole("link", { name: "Home", exact: true }).click(); await card.getByText("Unit 5, Lesson 7").waitFor();
  assert.match((await card.innerText()).replace(/\s+/g, " "), /Last taught: Unit 5, Lesson 6: /);
  await t.admin.query("delete from taught where class_id = $1 and upper(lesson_id) = $2", [cls, L6]); await t.admin.query("delete from not_counted where class_id = $1 and lesson_id = $2", [cls, L6]);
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
  await p.getByRole("alert").getByText("We couldn't load your classes.").waitFor(); // the menu is there, because it knows who they are
  assert.equal(await p.locator(".ds-loading").count(), 0, "nothing still looks as if it's loading");
  await p.unroute("**/api/home/teacher"); await p.getByRole("button", { name: "Try again" }).click();
  await p.getByRole("article").waitFor(); assert.equal(await p.getByRole("alert").count(), 0);
  // and when it can't even find out who they are
  await p.route("**/api/me", (r) => r.fulfill({ status: 500, json: { ok: false, error: "server" } })); await p.reload();
  await p.getByRole("heading", { name: "We couldn't load the page" }).waitFor();
  await p.unroute("**/api/me"); await p.getByRole("button", { name: "Try again" }).click();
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
