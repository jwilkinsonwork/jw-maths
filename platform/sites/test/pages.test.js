// The built sites in a real browser, as the testing site serves them.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { built, clean, open, signIn, spills, tooFaint } from "./browser.js";
import { PLANNED } from "../src/staff/planned.js";

const NOW = "2027-01-13T15:30:00Z"; // the Wednesday the answers were recorded in
const EASY = { "jw-reading-help": JSON.stringify({ font: true, size: "a11y-l", overlay: "cream" }) };
const MODES = { light: {}, dark: { "jw-dark": "1" }, "the other dark mode": { "jw-dark": "1", "jw-dark-band": "1" }, "easy-read": EASY, "easy-read in the dark": { ...EASY, "jw-dark": "1" } };
const words = async (l) => (await l.innerText()).replace(/\s+/g, " ").trim();
let site;
before(async () => { site = await open("testing"); });
after(() => site?.stop());

const files = (accounts) => readdirSync(built(accounts), { recursive: true }).map((f) => path.join(built(accounts), f)).filter((f) => statSync(f).isFile());
const code = (accounts) => files(accounts).filter((f) => /\.(js|css|html)$/.test(f)).map((f) => [path.relative(built(accounts), f), readFileSync(f, "utf8")]);

test("all three sites are built, each with its page, the design system, its icons' licence and no emojis", () => {
  const list = files("testing").map((f) => path.relative(built("testing"), f));
  for (const s of ["staff", "student", "company"]) for (const f of ["index.html", "licences/lucide.txt", "licences/katex.txt"]) assert.ok(list.includes(`${s}/${f}`), `${s}/${f}`);
  const design = readFileSync(new URL("../../design/design.css", import.meta.url), "utf8").split("\n").at(-2).slice(-4000);
  for (const s of ["staff", "student", "company"]) assert.ok(code("testing").some(([f, text]) => f.startsWith(`${s}/`) && f.endsWith(".css") && text.includes(design)), `${s} has design.css as it was tested`);
  for (const [f, text] of code("testing")) if (!f.includes("katex")) assert.doesNotMatch(text, /[\p{Emoji_Presentation}\u2B50\uFE0F]/u, f);
});

test("nothing is loaded from another host, on any page of any site", async () => {
  // in the files: an address of another host is only ever a name (SVG's, MathML's) or a licence's
  for (const [f, text] of code("testing")) for (const [url] of text.matchAll(/(?:https?:)?\/\/(?!\*)[a-z0-9-]+(?:\.[a-z0-9-]+)+[^\s"'`)<\\]*/gi)) assert.match(url, /^http:\/\/www\.w3\.org\/|openfontlicense\.org|^https:\/\/(katex\.org|github\.com)\b/, `${f}: ${url}`);
  // in the browser
  for (const s of ["student", "company"]) { const p = await site.page(`/${s}/`); await p.getByRole("heading", { level: 1 }).waitFor(); clean(p); await p.context().close(); }
  const p = await site.page();
  await signIn(p, "Robin Tallowmere");
  await p.getByRole("searchbox").fill("round");
  for (const at of ["teach", "to-mark", "notes", "reporting", "demo", "help", "class/x", "student/x", "lesson/x"]) { await p.goto(`${site.url}/staff/#/${at}`); await p.getByRole("heading", { level: 1 }).waitFor(); }
  clean(p);
  // and the check does notice one: the page's own rules stop it, and say so
  await p.evaluate(() => { const i = new Image(); i.src = "https://fonts.example.invalid/x.png"; document.body.append(i); const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.example.invalid/x.css"; document.head.append(l); });
  await p.waitForTimeout(300);
  assert.throws(() => clean(p));
  await p.context().close();
});

test("the testing site has no real sign-in in it, and the real sign-in has no made-up people in it", () => {
  const all = (accounts) => code(accounts).map(([, text]) => text).join("\n");
  assert.doesNotMatch(all("testing"), /identitytoolkit|firebaseapp/i);
  assert.doesNotMatch(all("server"), /Tallowmere|Brightwen|Marlowby|shome0|example\.invalid|127\.0\.0\.1:9099/);
});

test("the real sign-in page asks nobody else for anything until a button is pressed", async () => {
  const real = await open("server", { extra: { "/__/firebase/init.json": { apiKey: "made-up", projectId: "demo-succeeded", authDomain: "localhost" } } });
  try {
    const p = await real.page();
    await p.getByRole("button", { name: "Sign in with Google" }).waitFor();
    await p.getByRole("button", { name: "Sign in with Microsoft" }).waitFor();
    await p.waitForTimeout(500);
    clean(p);
  } finally { await real.stop(); }
});

test("Teacher Home with five classes: every figure is the one the server gave", async () => {
  const p = await site.page("/staff/", { at: NOW });
  await signIn(p, "Robin Tallowmere");
  assert.equal(await words(p.locator(".ds-softband > div")), "Wednesday 13 January Good afternoon, Robin");
  const cards = p.getByRole("article");
  assert.deepEqual(await cards.getByRole("heading").allInnerTexts(), ["7B", "8A", "8B", "8C", "8D"]);
  const card = async (n) => words(cards.nth(n));
  assert.equal(await card(1), "8A 28 students Open class 8A Next lesson Unit 5, Lesson 6: Rounding to one significant figure Last taught: Unit 5, Lesson 5: Significant figures Unit 5, Lesson 5 set 18 of 28 finished Due Monday Students to support 4 in Unit 5 Class analysis for 8A Teach for 8A Set work for 8A");
  assert.match(await card(0), /Next lesson Nothing taught yet Last work set Nothing set yet Students to support No work yet/);
  assert.match(await card(2), /21 of 27 finished Was due Monday Students to support 7 in Unit 6 Class analysis for 8B 1 older lesson overdue for 8B Teach/);
  assert.equal(await cards.nth(2).getByRole("link", { name: "1 older lesson overdue for 8B" }).getAttribute("href"), "#/class/00000000-0000-4000-8000-0000000006b1/set-work");
  assert.equal(await p.getByText(/older lessons? overdue/).count(), 1, "only the class that has some");
  assert.equal(await p.getByRole("link", { name: "Compare classes" }).getAttribute("href"), "#/reporting");
  assert.match(await card(3), /Unit 6, Lesson 1: .* 30 of 30 finished Students to support 0 in Unit 5/, "everyone has finished, so no date");
  assert.match(await card(4), /Next lesson No lesson after this one yet Last taught: Unit 14, Lesson 12/);
  assert.equal(await cards.nth(1).locator(".ds-progress > i").evaluate((i) => i.style.width), "64%");
  // two by two, with To mark and the replies beside them
  const boxes = await Promise.all([0, 1, 2].map((n) => cards.nth(n).boundingBox())), mark = await p.getByRole("region", { name: "To mark" }).boundingBox();
  assert.ok(boxes[0].y === boxes[1].y && boxes[2].y > boxes[0].y && boxes[2].x === boxes[0].x && mark.x > boxes[1].x + boxes[1].width && mark.y === boxes[0].y);
  assert.deepEqual(await p.getByRole("navigation").getByRole("link", { name: /^Class / }).allInnerTexts(), ["Class 7B", "Class 8A", "Class 8B", "Class 8C", "Class 8D"]);
  assert.equal(await words(p.getByRole("region", { name: "Replies from students" })), "Replies from students 2 new Milo Kestrelmere New 8B, Saturday I was mixing up the two units. I see it now. Jude Hazelcombe New 8A, Friday Yes, I can stay behind on Thursday. Isla Mosscroft 8C, Saturday Thank you, I'll use that method. Notes to students");
  // what the server can't count yet has no number, and says which step brings it
  assert.equal(await words(p.getByRole("region", { name: "To mark" })), "To mark Exit tickets Stuck on practice Redos How many of each comes with step 9. Start marking");
  assert.equal(await words(p.getByRole("link", { name: "To mark" })), "To mark");
  clean(p); await p.context().close();
});

test("Teacher Home with one class, and with none", async () => {
  const p = await site.page("/staff/", { at: NOW });
  await signIn(p, "Alex Brightwen");
  assert.equal(await p.getByRole("article").count(), 1);
  assert.match(await words(p.getByRole("article")), /^8E 25 students .* 9 of 25 finished Due Monday Students to support 2 in Unit 3/);
  assert.equal(await p.getByRole("link", { name: "Compare classes" }).count(), 0, "nothing to compare");
  assert.match(await words(p.getByRole("region", { name: "Replies from students" })), /No replies yet/);
  await p.getByRole("button", { name: "My settings" }).click(); await p.getByRole("button", { name: "Sign out" }).click();
  await signIn(p, "Kit Marlowby");
  assert.equal(await p.getByRole("article").count(), 0);
  assert.match(await words(p.getByRole("main")), /No classes yet Your classes show here once your school admin has added you to them\./);
  assert.match(await words(p.getByRole("navigation")), /Classes No classes yet Reporting/);
  assert.deepEqual(await spills(p), []);
  clean(p); await p.context().close();
});

test("a reply is new until it's opened: it opens where it is, with the note it answers, and is still opened after a reload", async () => {
  const p = await site.page("/staff/", { at: NOW }), box = p.getByRole("region", { name: "Replies from students" }), reply = box.getByRole("button", { name: /^Milo Kestrelmere/ });
  await signIn(p, "Robin Tallowmere");
  assert.equal(await reply.getAttribute("aria-expanded"), "false");
  assert.ok(!(await words(box)).includes("Your ratio is upside down"));
  await reply.focus(); await p.keyboard.press("Enter");
  await box.getByText("1 new", { exact: true }).waitFor();
  assert.match(await words(box), /1 new Milo Kestrelmere 8B, Saturday I was mixing up the two units\. I see it now\. The note: Your ratio is upside down in question 5\. Can you see why\? Jude Hazelcombe New/);
  assert.equal(await reply.getAttribute("aria-expanded"), "true"); assert.deepEqual(await spills(p), []);
  await reply.click(); assert.equal(await reply.getAttribute("aria-expanded"), "false");
  await box.getByRole("button", { name: /^Jude Hazelcombe/ }).click(); await box.getByText(/\d new/).waitFor({ state: "detached" });
  await p.reload(); await p.getByRole("article").first().waitFor();
  assert.equal(await box.getByText(/new$/i).count(), 0);
  clean(p); await p.context().close();
});

test("while something is loading: a small circle that turns, \"Loading\" for screen readers, and nothing else. It keeps still for anyone who asked for less movement", async () => {
  // from the first moment: it's on the page itself, before any of its code has arrived
  for (const moves of [true, false]) {
    const p = await site.page("/student/", { moves });
    await p.route("**/*.js", (r) => (r.request().url().includes("early-") ? r.continue() : r.abort()));
    await p.goto(`${site.url}/staff/`, { waitUntil: "domcontentloaded" });
    const status = p.getByRole("status"), icon = status.locator("svg");
    assert.equal(await status.count(), 1); assert.equal((await status.textContent()).trim(), "Loading");
    assert.equal(await icon.evaluate((i) => getComputedStyle(i).animationName), moves ? "ds-turn" : "none");
    const [width, height] = await icon.evaluate((i) => [getComputedStyle(i).width, getComputedStyle(i).height].map(parseFloat)); assert.ok(width === height && width > 12 && width <= 32, `${width} by ${height}`); // its own size: the box around it changes as it turns
    await p.context().close();
  }
});

test("the menu is in J's order, and every link and button on it and on Home opens a page that says what it will hold", async () => {
  const p = await site.page("/staff/", { at: NOW });
  await signIn(p, "Robin Tallowmere");
  assert.deepEqual((await p.locator(".ds-side-items > :is(a, button):not(.ds-side-link--under)").allInnerTexts()).map((s) => s.trim()), ["Home", "Teach a lesson", "To mark", "Notes to students", "Classes", "Reporting", "Student demo view", "Help and updates"]);
  await p.getByRole("searchbox").fill("round");
  const links = await p.locator("a[href^='#/']").evaluateAll((all) => [...new Set(all.map((a) => a.getAttribute("href")))]);
  assert.ok(links.length > 30);
  const used = new Set(), { screenAt } = await import("../src/staff/address.js");
  for (const href of links) { if (href === "#/") continue; const { screen } = screenAt(href.slice(2)); assert.ok(screen, `${href} leads nowhere`); used.add(screen); }
  await p.getByRole("searchbox").fill("ada"); used.add(screenAt((await p.locator(".ds-results a").first().getAttribute("href")).slice(2)).screen);
  assert.deepEqual([...used].sort(), Object.keys(PLANNED).sort(), "and nothing planned is left without a way in");
  for (const [screen, about] of Object.entries(PLANNED)) {
    const [kind, part] = screen.split("/"), id = kind === "class" ? "00000000-0000-4000-8000-0000000006b0" : "x";
    await p.goto(`${site.url}/staff/#/${["class", "student", "lesson"].includes(kind) ? [kind, id, part].filter(Boolean).join("/") : screen}`);
    await p.getByRole("heading", { level: 1, name: kind === "class" ? `${about.title}: 8A` : about.title, exact: true }).waitFor();
    assert.equal(await p.getByRole("main").getByRole("listitem").count(), about.holds.length);
    await p.getByRole("heading", { name: "Not built yet" }).waitFor();
  }
  assert.equal(await p.locator("[aria-current=page]").count(), 0, "a lesson isn't on the menu");
  await p.goto(`${site.url}/staff/#/to-mark`);
  assert.equal(await words(p.locator("[aria-current=page]")), "To mark");
  await p.reload(); await p.getByRole("heading", { level: 1, name: "To mark" }).waitFor(); // still signed in, and on the same screen
  assert.equal(await p.title(), "To mark | [Name]");
  await p.goto(`${site.url}/staff/#/nonsense`); await p.getByRole("heading", { name: "There's no page here" }).waitFor();
  clean(p); await p.context().close();
});

const TEACH = "/staff/#/class/00000000-0000-4000-8000-0000000006b0/teach"; // 8A's, whose next lesson is Unit 5, Lesson 6
const taughtFor = async (p) => { await p.goto(site.url + TEACH); const part = p.getByRole("region", { name: "Unit 5, Lesson 6: Rounding to one significant figure" }); await part.waitFor(); return part; };

test("Mark as taught: \"Hand in online\" unless they choose \"Done on paper\", all with the keyboard. It can be changed and undone, and stays after a reload", async () => {
  const p = await site.page("/staff/", { at: NOW }); await signIn(p, "Robin Tallowmere");
  const part = await taughtFor(p), box = p.getByRole("dialog", { name: "Mark as taught" }), says = part.getByRole("status"), online = box.getByRole("radio", { name: /^Hand in online/ }), paper = box.getByRole("radio", { name: /^Done on paper/ });
  const on = () => p.evaluate(() => document.activeElement.innerText.trim());
  await part.getByRole("button", { name: "Mark as taught" }).focus(); await p.keyboard.press("Enter"); await box.waitFor();
  assert.deepEqual([await online.isChecked(), await paper.isChecked()], [true, false]);
  assert.equal(await words(box), "Mark as taught Unit 5, Lesson 6: Rounding to one significant figure Hand in online Students hand it in online by the deadline. Done on paper No online deadline. Nobody is listed as missing it. Mark as taught Cancel");
  // put away, with nothing changed
  await p.keyboard.press("Escape"); assert.equal(await box.count(), 0); assert.deepEqual([await words(says), await on()], ["", "Mark as taught"]);
  // on paper
  await p.keyboard.press("Enter"); await box.waitFor(); await online.focus(); await p.keyboard.press("ArrowDown"); assert.equal(await paper.isChecked(), true);
  await p.keyboard.press("Enter"); await box.waitFor({ state: "detached" });
  assert.deepEqual([await words(says), await on()], ["Taught On paper", "Change"]);
  await p.reload(); await says.getByText("On paper").waitFor();
  // online after all
  await part.getByRole("button", { name: "Change" }).click(); assert.equal(await paper.isChecked(), true, "it opens on what they chose");
  await online.check(); await box.getByRole("button", { name: "Save" }).click(); await box.waitFor({ state: "detached" });
  assert.equal(await words(says), "Taught Online, due Monday");
  await part.getByRole("button", { name: "Undo" }).click(); await part.getByRole("button", { name: "Mark as taught" }).waitFor();
  assert.deepEqual([await words(says), await on(), await part.getByRole("button").count()], ["", "Mark as taught", 1]);
  clean(p); await p.context().close();
});

test("Mark as taught: pressed again the moment the box is put away, it opens again", async () => {
  const p = await site.page("/staff/", { at: NOW }); await signIn(p, "Robin Tallowmere");
  const part = await taughtFor(p), box = p.getByRole("dialog", { name: "Mark as taught" }), button = part.getByRole("button", { name: "Mark as taught" }).first();
  await button.click(); await box.waitFor();
  // the browser tells the page that a box has closed a moment after it has: here, the press comes first
  await button.evaluate((b) => { document.querySelector("dialog").close(); b.click(); });
  await p.evaluate(() => new Promise((done) => setTimeout(done, 200)));
  assert.equal(await box.count(), 1); assert.equal(await box.evaluate((d) => d.matches(":modal")), true);
  await p.keyboard.press("Escape"); await box.waitFor({ state: "detached" }); assert.equal(await p.locator("dialog").count(), 0);
  await p.context().close();
});

test("Mark as taught: readable, nothing spills, and focus shows, in every mode, on a computer and a phone", async () => {
  await Promise.all(Object.entries(MODES).flatMap(([mode, settings]) => [[1280, 900], [390, 844]].map(async ([width, height]) => {
    const p = await site.page("/staff/", { at: NOW, settings, width, height }), look = async (when) => { const { found } = await tooFaint(p); assert.deepEqual([found, await spills(p)], [[], []], `${mode}, ${width}, ${when}`); };
    await signIn(p, "Robin Tallowmere"); const part = await taughtFor(p);
    await part.getByRole("button", { name: "Mark as taught" }).click(); await look("choosing");
    for (const key of ["Tab", "Tab", "Shift+Tab", "Shift+Tab"]) { await p.keyboard.press(key); assert.ok(await p.evaluate(() => { const s = getComputedStyle(document.activeElement); return document.activeElement.closest("dialog") && s.outlineStyle === "solid" && parseFloat(s.outlineWidth) >= 3; }), `${mode}, ${width}: ${key}`); }
    await p.getByRole("radio", { name: /^Done on paper/ }).check(); await p.getByRole("dialog").getByRole("button", { name: "Mark as taught" }).click(); await part.getByRole("status").getByText("On paper").waitFor(); await look("on paper");
    clean(p); await p.context().close();
  })));
});

test("keyboard: everything on the menu and Home can be reached in order, and shows clearly when it is", async () => {
  const p = await site.page("/staff/", { at: NOW });
  await p.getByRole("button", { name: "Robin Tallowmere" }).waitFor();
  await p.keyboard.press("Tab"); await p.keyboard.press("Enter"); // sign in with the keyboard too
  await p.getByRole("article").first().waitFor();
  const seen = [];
  await p.evaluate(() => document.activeElement.blur());
  for (let n = 0; n < 60; n++) {
    await p.keyboard.press("Tab");
    const on = await p.evaluate(() => {
      const el = document.activeElement; if (!el || el === document.body) return null;
      const ring = getComputedStyle(el.closest(".ds-search") ?? el), r = el.getBoundingClientRect();
      return { name: el.getAttribute("aria-label") ?? (el.innerText.trim().replace(/\s+/g, " ") || el.placeholder), ring: ring.outlineStyle === "solid" && parseFloat(ring.outlineWidth) >= 3, inView: r.width > 0 && r.top >= 0 && r.bottom <= innerHeight };
    });
    if (!on) break;
    assert.ok(on.ring, `no focus ring on ${on.name}`); assert.ok(on.inView, `${on.name} is out of view`);
    seen.push(on.name);
  }
  assert.deepEqual(seen.slice(0, 20), ["Skip the menu", "Home", "Teach a lesson", "To mark", "Notes to students", "Classes", "Class 7B", "Class 8A", "Class 8B", "Class 8C", "Class 8D", "Reporting", "Student demo view", "Help and updates", "My settings", "Search students, classes and lessons", "Open class 7B", "Class analysis for 7B", "Teach for 7B", "Set work for 7B"]);
  assert.deepEqual(seen.slice(-7).map((s) => s.replace(/ (New )?8[A-D], .*/, "")), ["Set work for 8D", "Compare classes", "Start marking", "Milo Kestrelmere", "Jude Hazelcombe", "Isla Mosscroft", "Notes to students"]);
  assert.equal(await p.locator("a:visible, button:visible, input:visible").count(), seen.length, "nothing was missed");

  // the skip link goes past the menu, and the next Tab is on the page
  await p.locator(".ds-skip").focus(); await p.keyboard.press("Enter"); await p.keyboard.press("Tab");
  assert.equal(await p.evaluate(() => document.activeElement.type), "search");
  // search: down into what was found, back up, away with Escape, and Enter opens
  await p.keyboard.type("round"); await p.locator(".ds-results a").first().waitFor();
  await p.keyboard.press("ArrowDown"); await p.keyboard.press("ArrowDown");
  assert.equal(await p.evaluate(() => [...document.querySelectorAll(".ds-results a")].indexOf(document.activeElement)), 1);
  await p.keyboard.press("Escape");
  assert.deepEqual([await p.locator(".ds-results").count(), await p.evaluate(() => document.activeElement.type)], [0, "search"]);
  await p.keyboard.type("i"); await p.keyboard.press("Enter");
  await p.getByRole("heading", { level: 1, name: "Lesson page" }).waitFor();
  assert.equal(await p.evaluate(() => document.activeElement.tagName), "H1", "a new screen starts at its heading");
  // Classes folds away, and my settings opens and closes
  await p.getByRole("button", { name: "Classes" }).focus(); await p.keyboard.press("Enter");
  assert.deepEqual([await p.getByRole("button", { name: "Classes" }).getAttribute("aria-expanded"), await p.locator(".ds-side-link--under").count()], ["false", 0]);
  await p.getByRole("button", { name: "My settings" }).focus(); await p.keyboard.press("Enter");
  await p.getByRole("switch", { name: "Dark mode" }).focus(); await p.keyboard.press("Space");
  assert.equal(await p.evaluate(() => document.documentElement.classList.contains("jw-dark")), true);
  await p.keyboard.press("Escape");
  assert.deepEqual([await p.getByRole("switch").count(), await p.evaluate(() => document.activeElement.getAttribute("aria-label"))], [0, "My settings"]);
  clean(p); await p.context().close();
});

test("light, dark, the other dark mode and easy-read: all text is readable and nothing spills, on a computer and a phone", async () => {
  await Promise.all(Object.entries(MODES).flatMap(([mode, settings]) => [[1280, 900], [390, 844]].map(async ([width, height]) => {
    const p = await site.page("/staff/", { at: NOW, settings, width, height });
    await signIn(p, "Robin Tallowmere");
    if (width < 768) await p.getByRole("button", { name: "Menu", exact: true }).click();
    await p.getByRole("button", { name: "My settings" }).click();
    const { checked, found } = await tooFaint(p);
    assert.ok(checked > 80, `only ${checked} pieces of text`);
    assert.deepEqual(found, [], `${mode}, ${width}`); assert.deepEqual(await spills(p), [], `${mode}, ${width}`);
    const look = await p.evaluate(() => { const s = getComputedStyle(document.body); return { ground: s.backgroundColor, font: s.fontFamily.split(",")[0].replaceAll('"', ""), size: getComputedStyle(document.documentElement).fontSize }; });
    assert.deepEqual(look, { ground: settings["jw-dark"] ? "rgb(14, 16, 34)" : "rgb(245, 246, 252)", font: settings["jw-reading-help"] ? "Atkinson Hyperlegible" : "Lexend", size: settings["jw-reading-help"] ? "18.4px" : "16px" }, mode);
    clean(p); await p.context().close();
  })));
});

test("my settings: dark mode and text size are kept, and the student settings beside them aren't touched", async () => {
  const p = await site.page("/staff/", { at: NOW, settings: { "jw-reading-help": JSON.stringify({ overlay: "blue", read: true }) } });
  await signIn(p, "Robin Tallowmere");
  await p.getByRole("button", { name: "My settings" }).click();
  const panel = p.getByRole("group", { name: "My settings" });
  assert.equal(await words(panel), "Dark mode Text size Normal Large Extra large Sign out", "the other dark mode isn't offered: its name is still open");
  await panel.getByRole("switch", { name: "Dark mode" }).check(); await panel.getByRole("button", { name: "Extra large" }).click();
  assert.equal(await panel.getByRole("button", { name: "Extra large" }).getAttribute("aria-pressed"), "true");
  assert.deepEqual(await p.evaluate(() => [localStorage.getItem("jw-dark"), JSON.parse(localStorage.getItem("jw-reading-help"))]), ["1", { overlay: "blue", read: true, size: "a11y-xl" }]);
  assert.deepEqual(await spills(p), []);
  await p.reload(); await p.getByRole("article").first().waitFor();
  assert.equal(await p.evaluate(() => document.documentElement.className), "jw-dark a11y-xl ov-blue");
  await p.evaluate(() => localStorage.setItem("jw-reading-help", "{damaged")); await p.reload(); await p.getByRole("article").first().waitFor();
  clean(p); await p.context().close();
});

test("the dark page is dark from the first moment: the setting is on before anything is drawn", async () => {
  const html = readFileSync(path.join(built("testing"), "staff/index.html"), "utf8");
  assert.ok(html.indexOf("early-") < html.indexOf("type=\"module\"") && !/<script[^>]*early-[^>]*(defer|async|module)/.test(html));
});

test("on a phone: Menu opens the menu, and choosing a page or Escape puts it away", async () => {
  for (const [width, settings] of [[390, {}], [320, { "jw-reading-help": JSON.stringify({ size: "a11y-xl" }) }]]) {
    const p = await site.page("/staff/", { at: NOW, width, height: 700, settings });
    await signIn(p, "Robin Tallowmere");
    const button = p.getByRole("button", { name: "Menu", exact: true }), item = p.getByRole("link", { name: "Reporting" });
    assert.equal(await item.isVisible(), false); assert.deepEqual(await spills(p), [], `${width}`);
    const [first, second] = await Promise.all([0, 1].map((n) => p.getByRole("article").nth(n).boundingBox()));
    assert.ok(first.x === second.x && first.width > width - 50, "one card across");
    await button.click(); assert.equal(await item.isVisible(), true); assert.deepEqual(await spills(p), [], `${width}, open`);
    await p.keyboard.press("Escape"); assert.equal(await item.isVisible(), false);
    assert.equal(await p.evaluate(() => document.activeElement.innerText.trim()), "Menu");
    await button.click(); await item.click(); await p.getByRole("heading", { level: 1, name: "Reporting" }).waitFor();
    assert.equal(await item.isVisible(), false);
    await button.click(); await item.click(); assert.equal(await item.isVisible(), false, "choosing the page you're on shuts it too");
    clean(p); await p.context().close();
  }
});

test("the menu stays in view as a long page scrolls, with your name at the bottom", async () => {
  const p = await site.page("/staff/", { at: NOW, height: 860 });
  await signIn(p, "Robin Tallowmere");
  await p.mouse.move(800, 500); await p.mouse.wheel(0, 500); await p.waitForFunction(() => scrollY > 300);
  const [home, me] = await Promise.all([p.getByRole("link", { name: "Home", exact: true }).boundingBox(), p.getByRole("button", { name: "My settings" }).boundingBox()]);
  assert.ok(home.y > 0 && home.y < 200 && me.y > 700 && me.y + me.height <= 860);
  await p.context().close();
});

test("on another day, the testing site's week is that week", async () => {
  for (const [at, date, due] of [["2027-07-14T09:00:00Z", "Wednesday 14 July Good morning, Robin", "Due Monday"], ["2027-07-18T20:00:00Z", "Sunday 18 July Good evening, Robin", "Due tomorrow"]]) {
    const p = await site.page("/staff/", { at, zone: "America/New_York" }); // UK time, wherever the computer thinks it is
    await signIn(p, "Robin Tallowmere");
    assert.equal(await words(p.locator(".ds-softband > div")), date);
    assert.match(await words(p.getByRole("article").nth(1)), new RegExp(`18 of 28 finished ${due}`));
    await p.context().close();
  }
});
