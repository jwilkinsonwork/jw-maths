// Run by smoke.js inside the emulators. See smoke.js.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { readBanks, saveBank } from "../../db/scripts/test_banks.js";
import { addLesson } from "./catalogue.js";
import { signInWithProvider, signInWithCustomToken, googleClaims, microsoftClaims, fakeProviderToken, liveDb, TENANT_B } from "./harness.js";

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
  liveDb.goOffline();
  await browser?.close();
  await admin.end();
});

async function site(pathName, token, headers = {}) {
  const r = await fetch(`${SITE}${pathName}`, { method: "POST", headers: { ...headers, "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: "{}" });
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

test("saving a lesson in two browsers: the older save is refused and kept, staff bring it back, and the student is told which copy they see", async () => {
  const open = async () => {
    const p = await (await browser.newContext()).newPage(); // its own device
    await p.route("https://www.gstatic.com/firebasejs/**", (route) => {
      const file = path.join(ROOT, "node_modules", "firebase", path.basename(new URL(route.request().url()).pathname));
      route.fulfill({ status: 200, contentType: "text/javascript", body: readFileSync(file) });
    });
    await p.goto(SITE);
    await p.fill("#code", "acode002xx");
    await p.click("text=Sign in with code");
    await says(p, "#out", "Signed in with a code");
    await p.fill("#lesson", "MA-Y8-U2-L1");
    return p;
  };
  const says = (p, sel, text) => p.waitForFunction(([s, x]) => document.querySelector(s).textContent.includes(x), [sel, text], { timeout: 30000 });
  const one = await open();
  const two = await open();
  for (const p of [one, two]) { await p.click("#load"); await says(p, "#which", "No saved work yet"); }
  await two.fill("#work", "typed on the second device");
  await two.click("#save");
  await says(two, "#which", "Saved at");
  await one.fill("#work", "typed on the first device");
  await one.click("#save");
  await says(one, "#which", "This lesson was saved on another device");
  assert.match(await one.textContent("#which"), /^This lesson was saved on another device at \d\d:\d\d, so you're seeing that copy\. Your work from this page is safe: your teacher can get it back\.$/);
  assert.equal(await one.inputValue("#work"), "typed on the second device", "the page really is showing that copy");

  const teacher = await signInWithProvider("google", googleClaims("smoke-google-1", "teacher.a@testa.example.invalid", "testa.example.invalid"));
  const staff = async (p, body) => (await fetch(`${SITE}/api/lesson/${p}`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${teacher.idToken}` }, body: JSON.stringify({ student: "satest002", lesson: "MA-Y8-U2-L1", ...body }) })).json();
  const { kept } = await staff("copies", {});
  assert.equal(kept.length, 1);
  await one.click("#load");
  await says(one, "#which", "Another copy is kept");
  assert.equal(await one.inputValue("#work"), "typed on the second device");
  assert.equal((await staff("recover", { id: kept[0].id })).recovered, true);
  await one.click("#load");
  await says(one, "#which", "Your teacher brought back this copy of your work, from ");
  assert.equal(await one.inputValue("#work"), "typed on the first device");
});

test("work over 1 MB through the deployed function and the Storage emulator", async () => {
  const s = await page.evaluate(async () => {
    document.querySelector("#code").value = "acode002xx";
    document.querySelector("#code-form").requestSubmit();
    while (!document.querySelector("#out").textContent.includes("Signed in with a code")) await new Promise((r) => setTimeout(r, 100));
    document.querySelector("#lesson").value = "MA-Y8-U2-L2";
    document.querySelector("#work").value = "big " + "x".repeat(1200000);
    document.querySelector("#save").click();
    while (!document.querySelector("#which").textContent.includes("Saved at")) await new Promise((r) => setTimeout(r, 100));
    document.querySelector("#work").value = "";
    document.querySelector("#load").click();
    while (!document.querySelector("#work").value) await new Promise((r) => setTimeout(r, 100));
    return document.querySelector("#work").value.length;
  });
  assert.equal(s, 1200004);
  const row = (await admin.query("select storage_path from lesson_progress where student_id = 'satest002' and lesson_id = 'MA-Y8-U2-L2'")).rows[0];
  assert.match(row.storage_path, /^testa\/saves\/satest002\/MA-Y8-U2-L2\//);
});

test("handing in and opening the book, through the deployed function: the student, then a teacher for a student", async () => {
  const c = await (await fetch(`${SITE}/sign-in/code`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: "acode002xx" }) })).json();
  const me = await signInWithCustomToken(c.token);
  const mine = async (p, body) => (await fetch(`${SITE}/api${p}`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${me}` }, body: JSON.stringify(body) })).json();
  const chapter = (html) => ({ unit: "MA-Y8-U2", unitTitle: "Fractions", title: "Test lesson", summary: "", html, stats: { v: 5, qs: [{ k: "a0-green-0", s: "L.O.1", r: 1, n: 1 }] } });
  const work = { lesson: "MA-Y8-U2-L3", state: "mine", whiteboard: "", version: "v1", base: 0, page: "smoke-page-1", seq: 1 };
  const first = await mine("/lesson/hand-in", { ...work, id: "smoke-hand-in-1", chapter: chapter("x".repeat(15_000_000)) }); // the biggest book page allowed
  assert.equal(first.handedIn, true, JSON.stringify(first));
  assert.equal((await mine("/lesson/hand-in", { ...work, id: "smoke-hand-in-1", chapter: chapter("x") })).id, first.id, "the retry isn't a second hand-in");
  assert.deepEqual((await mine("/book/unit", { unit: "MA-Y8-U2" })).chapters.map((x) => [x.lesson, x.times.length, x.by]), [["MA-Y8-U2-L3", 1, null]]);
  assert.equal((await mine("/book/page", { id: first.id })).html.length, 15_000_000);
  assert.equal((await mine("/lesson/save", { ...work, lesson: "MA-Y8-U2-L4" })).saved, true);

  const teacher = await signInWithProvider("google", googleClaims("smoke-google-1", "teacher.a@testa.example.invalid", "testa.example.invalid"));
  const staff = async (p, body) => (await fetch(`${SITE}/api${p}`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${teacher.idToken}` }, body: JSON.stringify({ student: "satest002", ...body }) })).json();
  const saved = await staff("/lesson/copy", { lesson: "MA-Y8-U2-L4" });
  const r = await staff("/lesson/hand-in-for", { lesson: "MA-Y8-U2-L4", id: "smoke-hand-in-2", no: saved.no, version: "v1", chapter: { unit: "MA-Y8-U2", unitTitle: "Fractions", title: "Test lesson", html: "<h3>drawn</h3>", stats: { qs: [] } } });
  assert.equal(r.handedIn, true, JSON.stringify(r));
  const book = await staff("/book/unit", { unit: "MA-Y8-U2" });
  assert.deepEqual(book.chapters.map((c) => [c.lesson, c.times.length, c.by]), [["MA-Y8-U2-L3", 1, null], ["MA-Y8-U2-L4", 1, "Test Teacher A"]]);
});

test("a real Unit 5 test, from the published questions, through the deployed function: started, saved, handed in and seen by a teacher", async () => {
  const [u5] = readBanks({ only: ["u5"] }), lessons = [...new Set(u5.questions.map((q) => q.lesson_id).filter(Boolean))];
  await saveBank(admin, u5);
  await admin.query("update units set title = 'Year 8 · Unit 5' where id = 'MA-Y8-U5'");
  for (const l of lessons) await addLesson(admin, l);
  await admin.query("insert into settings (school_id, scope, key, value) values ('testa', 'school', 'lessons', $1)", [JSON.stringify(lessons.map((id) => ({ id, year: "8" })))]);
  const c = await (await fetch(`${SITE}/sign-in/code`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: "acode002xx" }) })).json();
  const me = await signInWithCustomToken(c.token), teacher = await signInWithProvider("google", googleClaims("smoke-google-1", "teacher.a@testa.example.invalid", "testa.example.invalid"));
  const as = (token) => async (p, body = {}) => (await fetch(`${SITE}/api/test/${p}`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(body) })).json();
  const mine = as(me), staff = as(teacher.idToken);
  assert.equal((await mine("units")).units.find((u) => u.unit === "MA-Y8-U5").lessons, 8);
  const page = crypto.randomUUID(), t = await mine("start", { unit: "MA-Y8-U5", page });
  assert.equal(t.questions?.length, 15, JSON.stringify(t).slice(0, 300));
  const answers = t.questions.map((q) => q.parts.map((p) => (p.t === "yn" ? true : p.t === "choice" ? 0 : "7")));
  assert.equal((await mine("save", { test: t.test, page, no: 1, answers, seconds: 1 })).saved, true);
  const r = await mine("hand-in", { test: t.test, page, answers, seconds: 2 });
  assert.deepEqual([r.state, r.outOf, r.attempt, r.questions.length], ["finished", t.outOf, 1, 15]);
  assert.equal((await staff("student", { student: "satest002" })).tests.find((x) => x.test === t.test).score, r.score);
  assert.equal((await staff("attempt", { test: t.test })).questions.length, 15);
  assert.deepEqual((await admin.query("select count(*)::int as n from unit_tests where id = $1 and recorded_at is not null", [t.test])).rows, [{ n: 1 }], "and it's in the two records");
});

test("a staff account used on four devices at once is flagged, through the deployed function", async () => {
  const b = await signInWithProvider("microsoft", microsoftClaims("smoke-ms-1", "teacher.b@testb.example.invalid", TENANT_B));
  await admin.query("delete from staff_shared_flags where school_id = 'testb'");
  for (let i = 1; i <= 4; i++) assert.equal((await site("/api/me", b.idToken, { "X-Device": `smoke-staff-device-${i}` })).status, 200);
  assert.deepEqual((await admin.query("select devices from staff_shared_flags where school_id = 'testb'")).rows, [{ devices: 4 }]);
});

// a new browser on the test page, signed in with a code, or as the staff member with this email
async function visitor({ code, email, blocked, lesson = "MA-Y8-U2-L6" }) {
  const p = await (await browser.newContext()).newPage(), asked = [];
  await p.route("https://www.gstatic.com/firebasejs/**", (route) => route.fulfill({ status: 200, contentType: "text/javascript",
    body: readFileSync(path.join(ROOT, "node_modules", "firebase", path.basename(new URL(route.request().url()).pathname))) }));
  if (blocked) { // a school network that lets our own site through, but not the live database
    await p.route("**://127.0.0.1:9000/**", (route) => route.abort());
    await p.routeWebSocket(/127\.0\.0\.1:9000/, (ws) => ws.close());
  }
  p.on("request", (r) => { if (r.url().includes("/api/live/")) asked.push(new URL(r.url()).pathname); });
  await p.goto(`${SITE}/?patience=2500`);
  if (code) { await p.fill("#code", code); await p.click("text=Sign in with code"); await p.waitForFunction(() => document.querySelector("#out").textContent.includes("Signed in with a code"), null, { timeout: 30000 }); }
  else await p.evaluate(async (t) => { const m = await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js"); await m.signInWithCredential(m.getAuth(), m.GoogleAuthProvider.credential(t)); }, fakeProviderToken(googleClaims(`smoke-${email}`, email, "testa.example.invalid")));
  await p.fill("#lesson", lesson);
  const said = async () => JSON.parse(await p.textContent("#live"));
  const until = async (fn, what) => { for (let i = 0; i < 100; i++) { const s = await said().catch(() => []); if (fn(s)) return s; await new Promise((r) => setTimeout(r, 100)); } assert.fail(`${what}: ${await p.textContent("#live")}`); };
  return { p, asked, until };
}

test("a live lesson in real browsers, through the deployed function: the teacher sees who's here, who can't connect and who has gone", async () => {
  await admin.query("update staff set email = 'admin.a@testa.example.invalid' where school_id = 'testa' and role = 'admin'");
  await admin.query("insert into class_staff (school_id, class_id, staff_id) select 'testa', c.id, s.id from classes c, staff s where c.school_id = 'testa' and c.name = '8X2' and s.school_id = 'testa' and s.role = 'admin' on conflict do nothing");
  const teacher = await visitor({ email: "admin.a@testa.example.invalid" }), here = await visitor({ code: "acode003xx" }), blocked = await visitor({ code: "acode004xx", blocked: true });
  for (const v of [teacher, here, blocked]) await v.p.click("#join");
  const opened = (await here.until((s) => s.some((x) => x.what === "connected"), "the student is in")).find((x) => x.what === "open").details;
  assert.equal(new URL(opened.live.database).searchParams.get("ns"), "demo-succeeded-default-rtdb", "the database with our rules");
  const got = await blocked.until((s) => s.some((x) => x.what === "cant-connect"), "the blocked page gives up");
  assert.equal(got.find((x) => x.what === "cant-connect").details.noted, true);
  const now = (s) => s.filter((x) => x.what === "class" && x.details.value?.here).at(-1)?.details.value;
  const seen = now(await teacher.until((s) => now(s)?.here?.satest003 && now(s)?.blocked?.satest004, "the teacher sees both"));
  assert.deepEqual([Object.keys(seen.here), Object.keys(seen.blocked)], [["satest003"], ["satest004"]]);
  const adminId = (await admin.query("select id from staff where school_id = 'testa' and role = 'admin'")).rows[0].id;
  assert.deepEqual([Object.keys(seen.screen || {}), seen.viewing], [[adminId], null], "their live screen counts towards the lesson being taught (they teach the class)");
  // the teacher's page works out the cards; the student's says what it's doing, and sends a notepad and answers
  const cards = async () => teacher.p.evaluate(async () => {
    const { studentsOf, alertsOf } = await import("/liveClass.js"), told = JSON.parse(document.querySelector("#live").textContent);
    const c = told.find((x) => x.what === "open").details.classes.find((x) => x.students.some((s) => s.id === "satest003"));
    const list = studentsOf(c, told.filter((x) => x.what === "class" && x.details.cls === c.id).at(-1).details.value, window.joined.now());
    return { cls: c.id, cards: list.map((s) => [s.id, s.label, s.sec]), help: alertsOf(list, [c]).map((a) => a.q) };
  });
  const card = async (want) => { let got; for (let i = 0; i < 100; i++) { got = await cards(); if (JSON.stringify(got.cards.concat(got.help)) === JSON.stringify(want)) return got; await new Promise((r) => setTimeout(r, 100)); } assert.deepEqual(got.cards.concat(got.help), want); };
  await card([["satest003", "Working", "Do Now"], ["satest004", "Live blocked", ""]]);
  await here.p.evaluate(() => {
    Object.assign(window.doing, { sec: "Practice", help: { q: "Practice · Q1", at: Date.now() } });
    window.joined.changed(); window.joined.answers({ q1: "12" }); window.joined.notepad("exA0", () => ({ t: "in a real browser", s: [] }), "Practice · Q1");
  });
  const { cls } = await card([["satest003", "Working", "Practice"], ["satest004", "Live blocked", ""], "Practice · Q1"]);
  const looked = await teacher.p.evaluate((x) => new Promise((ok) => { window.looking = window.joined.look({ ...x, student: "satest003", notepad: "exA0" }, (v) => { if (v) ok(v); }); }), { cls });
  assert.deepEqual([looked.data.t, looked.label], ["in a real browser", "Practice · Q1"]);
  // while the teacher has it open, a line is drawn on their screen before it's finished
  const frames = (who, name) => who.p.evaluate((name) => new Promise((ok, no) => { const t0 = performance.now(), go = (t) => { const f = window[name].frame(t), line = f.line ?? f.lines?.[0]; if (line) return ok(line.p); if (t - t0 > 5000) return no(new Error("never drawn")); requestAnimationFrame(go); }; requestAnimationFrame(go); }), name);
  await here.p.evaluate(() => { window.line = { c: "#1D2C7A", w: 3, p: [10, 20, 14, 26, 18, 30], q: [20, 21, 22] }; window.joined.pen("exA0", window.line); });
  assert.deepEqual(await frames(teacher, "looking"), [10, 20, 14, 26, 18, 30]);
  await here.p.evaluate(() => { window.joined.pen("exA0"); window.joined.notepad("exA0", () => ({ t: "in a real browser", s: [window.line] }), "Practice · Q1"); });
  await teacher.p.evaluate(() => window.looking.close());
  // Live screens: the student's page starts sending where they are and what's on it, and it's played back on the teacher's. Then the notepads wall
  await here.p.evaluate(() => {
    window.at = { w: innerWidth, h: innerHeight, y: 0, sec: "practice", np: "", npy: 0, away: false, a: { p: [0, 1], r: 40 } }; window.state = { sec: "practice", q1: { v: "12" }, name: "never sent" };
    window.joined.screen({ view: () => window.at, work: () => window.state });
  });
  const wall = (go, x) => teacher.p.evaluate(({ go, ...x }) => new Promise((ok, no) => { const t0 = performance.now(), test = new Function("f", `return ${go}`), step = (t) => { const f = window.wall.frame({ cls: x.cls, student: "satest003" }, t); if (f && test(f)) return ok(f); if (t - t0 > 15000) return no(new Error(`${go}: ${JSON.stringify(f)}`)); requestAnimationFrame(step); }; requestAnimationFrame(step); }), { go, cls, ...x });
  await teacher.p.evaluate(({ cls }) => { window.wall = window.joined.screens(() => {}); window.wall.large({ cls, student: "satest003" }); }, { cls });
  const shown = await wall("f.view && f.pads.exA0"); assert.deepEqual([shown.view.sec, shown.work, shown.pads.exA0.t], ["practice", { sec: "practice", q1: { v: "12" } }, "in a real browser"]);
  await here.p.evaluate(async () => { for (let y = 0; y <= 600; y += 60) { window.at = { ...window.at, y }; window.joined.moved(); await new Promise((r) => setTimeout(r, 50)); } });
  assert.ok((await wall("f.view.y > 0 && f.view.y < 600")).view.y, "seen on its way"); await wall("f.view.y === 600");
  await teacher.p.evaluate(() => { window.wall.close(); window.wall = window.joined.notepadsWall(() => {}); });
  await here.p.evaluate(() => { window.doing.npl = { k: "exA0", at: Date.now() }; window.joined.changed(); });
  assert.equal((await wall("f.page")).page.t, "in a real browser"); await teacher.p.evaluate(() => window.wall.close());
  // the teacher's controls: lock, bring class, show an answer, "On my way", open their notepad, and the Do Now
  const control = (go) => teacher.p.evaluate(go, { cls }), told = (what, details, why) => here.until((s) => JSON.stringify(s.filter((x) => x.what === what).at(-1)?.details) === JSON.stringify(details), why);
  await control(({ cls }) => window.joined.lock(true, { cls })); await told("lock", true, "locked");
  await control(({ cls }) => window.joined.lock(false, { cls })); await told("lock", false, "unlocked");
  await control(({ cls }) => window.joined.bring({ sec: "practice", lab: "Practice" }, cls)); await told("go", { sec: "practice", q: "", lab: "Practice" }, "brought there");
  await control(({ cls }) => window.joined.openTheirs({ cls, student: "satest003", k: "exA0" })); await told("notepad", { k: "exA0" }, "their notepad opened");
  await control(({ cls }) => window.joined.show("q3", true, cls)); await here.until((s) => s.filter((x) => x.what === "shown").at(-1)?.details.q3, "Q3's answer shown");
  // the student whose page can't connect gets it with their next save
  assert.deepEqual((await blocked.until(() => true)).filter((x) => x.what === "shown").at(-1).details, {});
  await blocked.p.fill("#work", "more work"); await blocked.p.click("#save");
  await blocked.until((s) => s.filter((x) => x.what === "shown").at(-1).details.q3, "Q3's answer, with the blocked student's next save");
  await control(({ cls }) => window.joined.show("q3", false, cls)); await told("shown", {}, "and hidden");
  // a shared board: it opens on the student's screen, and each sees the other's line while it's being drawn. The blocked student can't be put on one
  assert.equal(await control(({ cls }) => window.joined.startBoard({ students: [{ cls, student: "satest004" }] }).catch((e) => e.why)), "not-here");
  await control(async ({ cls }) => { window.board = await window.joined.startBoard({ students: [{ cls, student: "satest003" }], title: "Shares" }); });
  const theirBoard = (s) => s.filter((x) => x.what === "board").at(-1)?.details;
  assert.equal(theirBoard(await here.until(theirBoard, "the board on their screen")).is.heading.title, "Your teacher's board");
  const midLine = (who) => who.p.evaluate(() => new Promise((ok, no) => { const t0 = performance.now(), go = (t) => { const l = window.board.frame(t).layers.find((x) => x.line); if (l) return ok(l.line.p); if (t - t0 > 5000) return no(new Error("never drawn")); requestAnimationFrame(go); }; requestAnimationFrame(go); }));
  const midway = (who) => who.p.evaluate(() => new Promise((ok, no) => { const t0 = performance.now(), go = (t) => { const l = window.board.frame(t).layers.find((x) => x.s.length); if (l) return ok(l.s[0].p); if (t - t0 > 5000) return no(new Error("never came")); requestAnimationFrame(go); }; requestAnimationFrame(go); }));
  for (const [writer, watcher] of [[teacher, here], [here, teacher]]) {
    await writer.p.evaluate(() => { window.line = { c: "#0B5D2A", w: 4, p: [100, 200, 140, 260, 180, 300], q: [20, 21, 22] }; window.board.pen(window.line); });
    assert.deepEqual(await midLine(watcher), [100, 200, 140, 260, 180, 300]);
    await writer.p.evaluate(() => { window.board.pen(); window.board.write([...window.board.strokes(), window.line]); });
  }
  await control(() => window.board.up("satest003")); await here.until((s) => s.filter((x) => x.what === "board-is").at(-1)?.details.up, "called to the board");
  await control(() => window.board.end()); await here.until((s) => theirBoard(s) === null, "and it closes");
  // it was only for them, so what's on it goes in their own work, and it can't be saved for the class. One for everyone can, and is drawn as lines
  const drawn = (who, id) => who.p.evaluate(async (id) => { const { boardSVG, ownScene } = await import("/savedBoards.js"), box = document.body.appendChild(document.createElement("div")); box.innerHTML = boardSVG(typeof id === "string" ? await window.joined.savedBoard(id) : ownScene(id)); const n = [...box.querySelectorAll("path")].filter((x) => x.getTotalLength() > 10).length; box.remove(); return n / 2; }, id); // this line is two widths, so two paths
  const own = await here.until((s) => s.filter((x) => x.what === "board-book").at(-1)?.details.ink && s, "their own copy"); assert.equal(await drawn(here, own.filter((x) => x.what === "board-book").at(-1).details), 2, "their line and the teacher's");
  assert.equal(await control(() => window.board.save().catch((e) => e.why)), "one-student");
  await control(async ({ cls }) => { window.board = await window.joined.startBoard({ cls, title: "Everyone" }); }); await here.until((s) => theirBoard(s)?.is.title === "Everyone", "the class's board");
  await teacher.p.evaluate(() => window.board.write([window.line])); assert.equal((await midway(here)).length, 6);
  await control(() => window.board.save()); const kept = (await here.until((s) => s.filter((x) => x.what === "saved-boards").at(-1)?.details.boards.length === 1 && s, "saved, on the student's page")).filter((x) => x.what === "saved-boards").at(-1).details.boards[0];
  for (const who of [here, blocked, teacher]) assert.equal(await drawn(who, kept.id), 1, "and the Live blocked student can open it");
  await control(() => window.board.end()); await teacher.p.evaluate((id) => window.joined.deleteSaved(id), kept.id); await here.until((s) => s.filter((x) => x.what === "saved-boards").at(-1).details.boards.length === 0, "deleted"); assert.equal(await here.p.evaluate((id) => window.joined.savedBoard(id).catch((e) => e.why), kept.id), "gone");
  // a question as a student's page sent it, before it's shown on the board: nothing in it runs, and otherwise it's as today's page has it
  const lesson = readFileSync(new URL("../../../src/lesson.html", import.meta.url), "utf8"), from = lesson.indexOf("function anbClean(h)");
  const cleaned = await teacher.p.evaluate(async (today) => {
    const { cleanQuestion } = await import("/showWork.js"), was = new Function(`${today}; return anbClean;`)();
    const fine = ['<p>Work out <b>3/4</b> of <span class="katex" style="top:-1em">20</span></p><table><tr><td>1</td></tr></table>', '<svg viewBox="0 0 9 9"><path d="M0 0L9 9" stroke="#111"/><text x="1">x &lt; 3</text></svg><img src="data:image/png;base64,AA=="><a href="#x">see</a>'];
    const bad = '<img src=x onerror="hit=1"><svg onload="hit=1"><script>hit=1</' + 'script><animate onbegin="hit=1" attributeName="x" dur="1s"/><set attributeName="href" to="javascript:hit=1"/><a xlink:href="java\nscript:hit=1"><text>a</text></a></svg><iframe srcdoc="<script>parent.hit=1</' + 'script>"></iframe><form action="javascript:hit=1"><button formaction="x">b</button></form><style>*{display:none}</style><template><img src=x onerror="hit=1"></template><p>kept</p>';
    const box = document.body.appendChild(document.createElement("div")); box.innerHTML = cleanQuestion(bad); await new Promise((r) => setTimeout(r, 300)); const left = box.innerHTML; box.remove();
    return { same: fine.every((x) => cleanQuestion(x) === was(x)), left, hit: window.hit ?? null };
  }, lesson.slice(from, lesson.indexOf("\n  }\n", from) + 4));
  assert.deepEqual([cleaned.same, cleaned.hit], [true, null]); assert.match(cleaned.left, /<p>kept<\/p>/); assert.doesNotMatch(cleaned.left, /hit=1|<(script|iframe|form|button|style|template|animate|set)\b/i);
  // marking their notepad: the student has it at once, and PostgreSQL within seconds. It isn't handed in, so ✗ asks first
  const marking = (s) => s.filter((x) => x.what === "marking").at(-1)?.details, stored = async () => (await admin.query("select ink, verdict from notepad_marking where student_id = 'satest003' and lesson_id = 'MA-Y8-U2-L6'")).rows[0];
  const asks = () => teacher.p.evaluate(() => { const e = new Event("beforeunload", { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; });
  await teacher.p.evaluate(({ cls }) => new Promise((ok) => { window.pen = window.joined.mark({ cls, student: "satest003", notepad: "exA0", label: "Exit ticket A1" }, (x) => { window.penSays = x; ok(); }); }), { cls });
  await here.p.evaluate(() => { window.theirs = window.joined.writingOn("exA0"); });
  await teacher.p.evaluate(() => window.pen.pen({ c: "#C62828", w: 3, p: [1, 1, 5, 5], q: [20, 20] }));
  assert.deepEqual(await frames(here, "theirs"), [1, 1, 5, 5]);
  await teacher.p.evaluate(() => window.pen.pen());
  const words = (text) => teacher.p.evaluate((s) => window.pen.write({ s: [], w: [{ x: 40, y: 60, s }] }), text);
  await words("Check the sign");
  await here.until((s) => marking(s)?.fb.w[0]?.s === "Check the sign", "the marking on their notepad");
  assert.match(await teacher.p.evaluate(() => window.pen.verdict("wrong").catch((e) => e.say)), /hasn't handed this in\. Mark it anyway\?$/);
  await teacher.p.evaluate(() => window.pen.verdict("wrong", { anyway: true }));
  await here.until((s) => marking(s)?.fb.w[1]?.s === "✗ Not yet", "and the ✗");
  for (let i = 0; i < 100 && (await stored())?.verdict !== 0; i++) await new Promise((r) => setTimeout(r, 100));
  assert.deepEqual([JSON.parse((await stored()).ink).w[0].s, (await stored()).verdict], ["Check the sign", 0]);
  assert.equal(await asks(), false, "nothing's waiting");
  // the teacher's own wifi goes: the control fails at once, they're told, and it isn't sent when it's back
  const how = () => here.until((s) => s).then((s) => s.filter((x) => ["lock", "go"].includes(x.what)).length), before = await how();
  await teacher.p.context().setOffline(true);
  await teacher.until((s) => s.filter((x) => x.what === "connected").at(-1).details === false, "the teacher's page knows it's offline");
  assert.equal(await control(({ cls }) => window.joined.bring({ sec: "explore", lab: "Explore" }, cls).catch((e) => e.why)), "not-connected");
  assert.equal(await teacher.p.textContent("#not-sent"), "Bring class didn't go through. Check the internet connection and try again.");
  await words("Written while offline"); // marking isn't a control: it waits
  assert.deepEqual([await teacher.p.evaluate(() => window.penSays.status), await asks()], ["waiting", true], "and the browser would ask before closing the page");
  await teacher.p.context().setOffline(false);
  await teacher.until((s) => s.filter((x) => x.what === "connected").at(-1).details === true, "and back");
  await here.until((s) => marking(s).fb.w[0].s === "Written while offline", "the marking, once it's back");
  await new Promise((r) => setTimeout(r, 1000));
  assert.equal(await how(), before, "nothing was sent late");
  await teacher.p.evaluate(async () => {
    const { studentsOf, alertsOf } = await import("/liveClass.js"), told = JSON.parse(document.querySelector("#live").textContent), c = told.find((x) => x.what === "open").details.classes.find((x) => x.students.some((s) => s.id === "satest003"));
    await window.joined.onMyWay(alertsOf(studentsOf(c, told.filter((x) => x.what === "class" && x.details.cls === c.id).at(-1).details.value, window.joined.now()), [c])[0]);
  });
  await here.until((s) => s.some((x) => x.what === "seen"), "on my way");
  await addLesson(admin, "MA-Y8-U2-L6"); // only a published lesson has a Do Now
  const change = await signInWithProvider("google", googleClaims("smoke-admin.a@testa.example.invalid", "admin.a@testa.example.invalid", "testa.example.invalid"));
  const made = await (await fetch(`${SITE}/api/do-now/change`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${change.idToken}` }, body: JSON.stringify({ cls, lesson: "MA-Y8-U2-L6", mode: "mix" }) })).json();
  assert.ok(made.made, JSON.stringify(made)); await told("do-now", made.made, "the Do Now was switched");
  await new Promise((r) => setTimeout(r, 6000)); // more than twice as long as it waited before saying so
  assert.deepEqual(blocked.asked, ["/api/live/open", "/api/live/cant-connect"], "one call, and no polling");
  assert.deepEqual(here.asked, ["/api/live/open"], "a page that's connected makes no more calls");

  // Leader learning walk: a leader's page says it's there before it's shown anything, and goes when the admin turns it off
  const c8 = (await admin.query("select id from classes where school_id = 'testa' and name = '8X2'")).rows[0].id;
  await admin.query("update staff set email = 'leader.a@testa.example.invalid' where school_id = 'testa' and role = 'leader'");
  const boss = await signInWithProvider("google", googleClaims("smoke-admin.a@testa.example.invalid", "admin.a@testa.example.invalid", "testa.example.invalid"));
  const walk = async (on) => (await fetch(`${SITE}/api/live/settings/change`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${boss.idToken}` }, body: JSON.stringify({ values: { leaderWalk: on } }) })).json();
  assert.equal((await walk(true)).ok, true);
  const leader = await visitor({ email: "leader.a@testa.example.invalid" });
  await leader.p.fill("#classes", c8);
  await leader.p.click("#join");
  await leader.until((s) => now(s)?.here?.satest003, "the leader sees the class");
  const watched = now(await teacher.until((s) => now(s)?.viewing, "the teacher sees the leader is viewing"));
  const names = JSON.parse(await teacher.p.textContent("#live")).find((x) => x.what === "open").details.viewers;
  assert.deepEqual(names.filter((l) => watched.viewing[l.id]).map((l) => l.name), ["Test Leader A"]);
  await walk(false);
  await leader.until((s) => s.some((x) => x.what === "closed"), "the leader's page is closed");
  await teacher.until((s) => !now(s).viewing, "and the teacher sees they've gone");
  assert.deepEqual(leader.asked, ["/api/live/open", "/api/live/open"], "it asked once whether it was still allowed");
  await leader.p.context().close();

  await here.p.goto("about:blank"); // the page closes
  const gone = now(await teacher.until((s) => Object.values(now(s)?.here?.satest003 || {}).some((x) => x.gone), "the teacher sees they've gone"));
  assert.ok(gone.here.satest003);
  const rows = async () => (await admin.query("select what, lesson_id, minutes from sign_ins where student_id = 'satest003' and lesson_id = 'MA-Y8-U2-L6' order by at, what desc")).rows;
  for (let i = 0; i < 50 && (await rows()).length < 2; i++) await new Promise((r) => setTimeout(r, 100));
  assert.deepEqual(await rows(), [{ what: "Opened lesson", lesson_id: "MA-Y8-U2-L6", minutes: null }, { what: "Closed lesson", lesson_id: "MA-Y8-U2-L6", minutes: 0 }]);
  for (const v of [teacher, here, blocked]) await v.p.context().close();

  // the school admin in a class they don't teach: the page puts their name up by itself
  await admin.query("delete from class_staff where school_id = 'testa' and staff_id = (select id from staff where school_id = 'testa' and role = 'admin')");
  const head = await visitor({ email: "admin.a@testa.example.invalid" });
  await head.p.fill("#classes", c8);
  await head.p.click("#join");
  const theirs = await head.until((x) => now(x), "the admin sees the class");
  assert.deepEqual(Object.keys(now(theirs).viewing), [theirs.find((x) => x.what === "open").details.live.me]);
  await head.p.context().close();
});

test("checking a school's connection from a real browser: it works on an open network and says so on a blocked one", async () => {
  for (const [blocked, worked] of [[true, false], [false, true]]) {
    const a = await visitor({ email: "admin.a@testa.example.invalid", blocked });
    await a.p.click("#check");
    const s = await a.until((x) => x.some((y) => y.what === "checked"), "the check");
    assert.equal(s.at(-1).details.worked, worked);
    await a.p.context().close();
  }
  assert.deepEqual((await admin.query("select worked from connection_checks where school_id = 'testa' order by at desc limit 2")).rows.map((r) => r.worked), [true, false]);
});
