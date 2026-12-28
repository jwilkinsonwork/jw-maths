// Writing as it's written, on notepads (build step 5, part 4a): the pages' own code against the real rules and the real live
// database, with today's real pen. J's decisions of 27 and 28 Dec 2026 (platform/DECISIONS.md, "Pen strokes use two speeds").
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import * as firebase from "firebase/database";
import { gapSchool } from "./gap_school.js";
import { liveDb } from "./harness.js";
import { peopleOf, pagesOf, closeBrowsers, until, rest } from "./live_people.js";
import { joinLive } from "../public/live.js";
import { readInk } from "../public/ink.js";
import { saveMissed } from "../src/marking.js";
import { clearLive } from "../src/live.js";
import { dayOf } from "../src/london.js";
import { makeFiles } from "../src/files.js";
import { bucket } from "./harness.js";
import { PEN } from "../measure/writing.js";

let s, t, p, pages, L, n = 0, ahead = 0;
const open = [], real = Date.now.bind(Date), json = (x) => JSON.parse(JSON.stringify(x));
before(async () => {
  s = await gapSchool(); t = s.t;
  Object.defineProperty(s.clock, "now", { get: () => real() });
  const staff = async (name, role, ...classes) => {
    const row = (await t.admin.query("insert into staff (school_id, name, role) values ('testa', $1, $2) returning *", [name, role])).rows[0];
    for (const c of classes) await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c, row.id]);
    return row;
  };
  const is = peopleOf(t);
  p = { ada: await is.student("acode001xx"), ben: await is.student("acode002xx"), mo: await is.staff(await staff("Mo Marker", "teacher", s.c8)), co: await is.staff(await staff("Co Marker", "teacher", s.c8)),
    leader: await is.staff(await staff("Lee Leader", "leader")), head: await is.staff(await staff("Hana Head", "admin")) };
  pages = pagesOf({ p, open, joinLive, firebase, shift: () => ahead });
  await s.ok("admin", "/live/settings/change", { values: { leaderWalk: true } });
  const lessons = Array.from({ length: 20 }, (_, i) => `MA-Y8-U9-L${i + 1}`);
  for (const l of lessons) await s.lesson(l);
  await s.bank("MA-Y8-U9", lessons);
  for (let i = 1; i <= 2; i++) await s.levels(i, 2, 2);
});
afterEach(async () => { ahead = 0; for (const l of open.splice(0)) await l.leave(); await liveDb.ref().set(null); await t.admin.query("delete from live_passes"); });
after(async () => { await closeBrowsers(); if (s) await s.t.stop(); });

const lesson = () => (L = `MA-Y8-U9-L${++n}`);
const value = async (path) => (await liveDb.ref(path || undefined).get()).val();
const at = (what = "", cls = s.c8) => `schools/testa/${dayOf(real())}/live/${cls}/${L}/${what}`;
const pad = (who = "ada", k = "q1") => value(at(`students/${p[who].id}/notepad/${k}`));
const doing = { vis: "visible", focus: true, idle: 0, sec: "Practice", r: "", w: "", np: {}, help: null };
// a page of theirs, and everything it has written to the live database: [[path, value]]
async function page(who, { count = true, more = {}, ...x } = {}) {
  const sent = [], put = (fn, name) => (r, v) => { sent.push([name === "update" ? Object.keys(v).join(" ") : String(r).split("/live/")[1] ?? "", v, real()]); return fn(r, v); };
  if (["ada", "ben"].includes(who)) await s.open(Number(p[who].id.slice(-1)), L);
  const l = await pages(who, { lesson: L, ...(["ada", "ben"].includes(who) ? { doing } : { classes: [s.c8] }), more: { ...(count ? { set: put(firebase.set, "set"), update: put(firebase.update, "update") } : {}), ...more }, ...x });
  await until(() => l.last("connected"), `${who} is in`);
  return { ...l, sent, ink: () => sent.filter(([path]) => /notepad|\/ink/.test(path)) };
}
// a student's notepad, and one line drawn on it with today's pen, at its own speed. halfway: called there
const sheet = (l, k = "q1", more = {}) => { const page = { s: [], t: "", ...more }; l.notepad(k, () => ({ ...page }), "Practice · Q1"); return page; };
async function draw(page, { to, done, from = [100, 200], points = 24, gap = 12, halfway = () => {} }) {
  const cur = { c: "#1D2C7A", w: 3, p: [], q: [] }, rec = PEN.recorder(cur, { steady: true });
  for (let i = 0; i < points; i++) { rec.add(from[0] + i * 9, from[1] + 30 * Math.sin(i / 3), real(), { pointerType: "pen", pressure: 0.5 }); if (i) to(cur); if (i === points >> 1) await halfway(cur); await rest(gap); }
  rec.finish(); PEN.tidy(cur); page.s.push(cur); to(null); done();
}
const studentDraws = (l, page, x = {}) => draw(page, { ...x, to: (cur) => l.pen(x.k ?? "q1", cur), done: () => l.notepad(x.k ?? "q1", () => ({ ...page }), "Practice · Q1") });
const teacherDraws = (pen, page, x = {}) => draw(page, { ...x, to: (cur) => pen.pen(cur ?? undefined), done: () => assert.ok(pen.write(json(page))) });
const mark = async (l, more = {}) => { const told = [], pen = l.mark({ cls: s.c8, student: p.ada.id, notepad: "q1", label: "Practice · Q1", ...more }, (x) => told.push(x)); await until(() => told.length && !told.at(-1).failed, "ready to mark"); return { ...pen, told, now: () => told.at(-1) }; };
const looking = (l, more = {}) => { const told = []; return { told, now: () => told.at(-1), ...l.look({ cls: s.c8, student: p.ada.id, notepad: "q1", ...more }, (x) => told.push(x)) }; };
const same = (a, b, about) => assert.deepEqual(json(a), json(b), about);

test("nobody has the notepad open: it goes once, when they stop. A teacher opens it: what's there goes at once, then every stroke as it's drawn, until it's closed", async () => {
  lesson();
  const ada = await page("ada", { times: { rest: 500 } }), mo = await page("mo"), work = sheet(ada);
  await studentDraws(ada, work); await studentDraws(ada, work, { from: [100, 300] });
  await until(pad, "sent when they stopped");
  assert.equal(ada.ink().length, 1, "one sending for all of it");
  assert.equal((await pad()).label, "Practice · Q1");
  await studentDraws(ada, work, { halfway: async () => { assert.equal(ada.ink().length, 1); await rest(100); assert.equal(ada.ink().length, 1, "still nothing while nobody is watching"); } });
  const seen = looking(mo);
  await until(async () => Object.keys((await value(at(`open/${p.ada.id}`))) || {}).length, "her page is told it's open");
  await until(() => seen.now()?.data.s.length === 3, "all of it");
  let part;
  await studentDraws(ada, work, { from: [100, 500], halfway: async () => { part = await until(() => { const f = seen.frame(performance.now()); return f.line && f; }, "the line while she's still drawing it"); } });
  assert.ok(part.line.p.length >= 4 && part.page.s.length === 3);
  await until(() => seen.now().data.s.length === 4, "finished");
  same(seen.now().data, work, "exactly her page");
  assert.equal(seen.told.filter((x) => x?.data.s.length === 3).length, 1, "the page is told only when something is finished");
  seen.close();
  await until(async () => !(await value(at("open"))), "closed");
  await rest(50);
  const before = ada.ink().length;
  await studentDraws(ada, work, { halfway: async () => { await rest(100); assert.equal(ada.ink().length, before, "back to waiting until she stops"); } });
});

test("near real time is 8 times a second, both ways: never more often, and each point drawn about a quarter of a second after it was written", async () => {
  lesson();
  const times = { near: undefined }, ada = await page("ada", { times }), mo = await page("mo", { times }), work = sheet(ada), marks = { s: [], w: [] };
  const seen = looking(mo), pen = await mark(mo), hers = ada.writingOn("q1");
  await until(async () => Object.keys((await value(at(`open/${p.ada.id}`))) || {}).length, "open");
  await rest(200);
  // when each point was written, and when it was drawn on the other screen
  const track = (frame, of) => { const drawn = []; const id = setInterval(() => { const n = of(frame(performance.now())); while (drawn.length < n) drawn.push(real()); }, 8); return { drawn, stop: () => clearInterval(id) }; };
  const points = (strokes, lines) => [...strokes, ...lines].reduce((x, y) => x + y.p.length / 2, 0);
  const a = track(seen.frame, (f) => points([], [f.line].filter(Boolean))), b = track(hers.frame, (f) => points([], f.lines));
  const from = real();
  await Promise.all([studentDraws(ada, work, { points: 100, gap: 14 }), teacherDraws(pen, marks, { points: 100, gap: 14, from: [100, 600] })]);
  const took = (real() - from) / 1000;
  await rest(600);
  a.stop(); b.stop();
  for (const [who, list, drawn] of [["Ada", ada.ink(), a.drawn], ["Mo", mo.ink(), b.drawn]]) {
    const gaps = list.slice(1).map(([, , t], i) => t - list[i][2]);
    assert.ok(gaps.slice(1).every((g) => g >= 118), `${who}: ${gaps}`);
    assert.ok(list.length >= took * 6 && list.length <= took * 8 + 3, `${who} sent ${list.length} in ${took.toFixed(1)} s`);
    const last = drawn.at(-1) - from; // the last point of the line, before it was finished
    assert.ok(drawn.length > 60 && last - took * 1000 < 400, `${who}: ${drawn.length} points, the last ${Math.round(last - took * 1000)} ms after the pen lifted`);
  }
  same(seen.now().data, work); same(hers.frame(1e12).s, marks.s);
});

test("a teacher's marking reaches the student as it's drawn, is saved as it was, and Finished still finishes it", async () => {
  lesson();
  const ada = await page("ada"), mo = await page("mo"), marks = { s: [], w: [] }, said = () => ada.said.filter(([w]) => w === "marking").map(([, d]) => d);
  sheet(ada);
  const pen = await mark(mo), hers = ada.writingOn("q1");
  await teacherDraws(pen, marks, { halfway: async () => {
    await until(() => hers.frame(performance.now()).lines.length, "the line while it's being drawn");
    assert.deepEqual([said().length, said()[0].fb.final, said()[0].fb.s], [1, 0, []], "and she's told a teacher is writing, once");
    assert.equal(pen.now().status, "live");
  } });
  await until(() => said().at(-1).fb.s.length === 1, "the stroke");
  same(said().at(-1).fb.s, marks.s);
  marks.w.push({ x: 40, y: 60, s: "Check the sign", c: "#C62828" });
  pen.write(json(marks)); await teacherDraws(pen, marks, { from: [100, 400] });
  const rows = () => s.rows("select ink, finished from notepad_marking where student_id = $1 and lesson_id = $2", [p.ada.id, L]);
  await until(async () => { const r = (await rows())[0]; return r && JSON.parse(r.ink).s.length === 2; }, "saved");
  same(JSON.parse((await rows())[0].ink), marks, "exactly as it was drawn");
  assert.equal((await rows())[0].finished, false);
  assert.ok(mo.sent.filter(([x]) => /\/ink\/more\//.test(x)).length > 2, "it went in pieces");
  pen.finish();
  await until(async () => (await rows())[0].finished, "Finished is saved");
  await until(() => said().at(-1).fb.final === 1, "and she's told");
  assert.equal(pen.now().status, "finished");
  await teacherDraws(pen, marks, { from: [100, 500], halfway: () => until(() => said().at(-1).fb.final === 0, "writing again") });
  await until(() => said().at(-1).fb.s.length === 3, "the new stroke");
  // a stroke left unfinished when the notepad is closed isn't left on her page
  pen.pen({ c: "#C62828", w: 3, p: [1, 1, 2, 2], q: [20, 20] });
  await until(() => hers.frame(1e12).lines.length, "half a stroke");
  pen.close();
  await until(() => !hers.frame(1e12).lines.length, "gone");
  await until(async () => (await value("unsaved")) === null || (await saveMissed({ db: t.db, live: t.live, files: makeFiles(() => bucket) }), false), "nothing left to save");
  same(JSON.parse((await rows())[0].ink), marks);
});

test("two teachers write on one notepad at once: neither changes the other's, the student sees both, and each sees the other's as it's drawn", async () => {
  lesson();
  const ada = await page("ada"), mo = await page("mo"), co = await page("co"), a = { s: [], w: [] }, b = { s: [], w: [] };
  const one = await mark(mo), two = await mark(co), hers = ada.writingOn("q1");
  let both = 0;
  const look = setInterval(() => { both = Math.max(both, hers.frame(performance.now()).lines.length); }, 5);
  for (let i = 0; i < 3; i++) await Promise.all([teacherDraws(one, a, { from: [100, 100 * i] }), teacherDraws(two, b, { from: [100, 100 * i + 50], gap: 9 })]);
  clearInterval(look);
  assert.equal(both, 2, "both lines at once");
  await until(() => hers.frame(1e12).s.length === 6, "all of it");
  const theirs = hers.frame(1e12).s, order = p.mo.id < p.co.id ? [a, b] : [b, a];
  same(theirs, order.flatMap((x) => x.s));
  await until(() => one.now().others[0]?.s.length === 3 && two.now().others[0]?.s.length === 3, "each has the other's");
  same([one.now().mine.s, one.now().others[0].s, two.now().mine.s, two.now().others[0].s], [a.s, b.s, b.s, a.s]);
  same(one.frame(1e12).s, b.s, "and draws it");
});

test("joining late, and a refresh: whoever opens it gets the page as it is now, at once, and then as it's written", async () => {
  lesson();
  const ada = await page("ada"), mo = await page("mo"), work = sheet(ada), marks = { s: [], w: [] };
  const first = looking(mo), pen = await mark(mo);
  await until(() => first.now(), "open");
  for (let i = 0; i < 3; i++) { await studentDraws(ada, work, { from: [100, 100 * i] }); await teacherDraws(pen, marks, { from: [100, 100 * i + 40] }); }
  // another teacher, part-way through a stroke
  let co, late;
  await studentDraws(ada, work, { from: [100, 500], points: 60, halfway: async () => {
    co = await page("co"); late = looking(co);
    const f = await until(() => { const f = late.frame(performance.now()); return f.page?.s.length === 3 && f.line && f; }, "the page and the line so far");
    same(f.page.s, work.s.slice(0, 3)); assert.equal(f.changed, "all");
  } });
  await until(() => late.now().data.s.length === 4, "then as it's drawn");
  same(late.now().data, work);
  // Ada refreshes: her teacher's marking is there at once, and her page goes on being sent
  await ada.leave();
  const again = await page("ada"), hers = again.writingOn("q1");
  await until(() => hers.frame(performance.now()).s.length === 3, "the marking");
  same(hers.frame(1e12).s, marks.s);
  again.notepad("q1", () => ({ ...work }), "Practice · Q1"); // opened again
  await studentDraws(again, work, { from: [100, 600] });
  await until(() => first.now().data.s.length === 5 && late.now().data.s.length === 5, "both teachers have it");
  same(first.now().data, work);
  await teacherDraws(pen, marks, { from: [100, 700] });
  await until(() => hers.frame(1e12).s.length === 4, "and she sees the new marking");
});

test("the wifi drops while both are writing, for the student and then for the teacher: when it's back nothing is lost, doubled or out of order", async () => {
  lesson();
  const ada = await page("ada"), mo = await page("mo"), work = sheet(ada), marks = { s: [], w: [] }, seen = looking(mo), pen = await mark(mo), hers = ada.writingOn("q1");
  await until(() => seen.now(), "open");
  for (const [who, l] of [["ada", ada], ["mo", mo]]) {
    await Promise.all([studentDraws(ada, work), teacherDraws(pen, marks)]);
    await Promise.all([
      studentDraws(ada, work, { from: [100, 300], points: 50, halfway: () => firebase.goOffline(l.b.db) }), teacherDraws(pen, marks, { from: [100, 330], points: 50 }),
    ]);
    await studentDraws(ada, work, { from: [100, 400] }); await teacherDraws(pen, marks, { from: [100, 430] });
    if (who === "mo") { await until(() => pen.now().status === "waiting", "the teacher is told it's waiting"); assert.deepEqual(mo.unsent().map((x) => x.notepad), ["q1"]); }
    await studentDraws(ada, work, { from: [100, 500], halfway: () => firebase.goOnline(l.b.db) });
    await until(() => seen.now().data.s.length === work.s.length, `${who}: the teacher has all of hers`);
    await until(() => hers.frame(1e12).s.length === marks.s.length, `${who}: she has all of the teacher's`);
    same(seen.now().data, work); same(hers.frame(1e12).s, marks.s);
    same(seen.frame(1e12).page, work, "and it's drawn the same"); assert.equal(seen.frame(1e12).line, null);
    await until(async () => Object.keys((await value(at(`open/${p.ada.id}`))) || {}).length === 1, "her page still knows it's open");
  }
  assert.equal(pen.now().status, "live"); assert.deepEqual(mo.unsent(), []);
  // near real time again straight away, not only when she stops
  await studentDraws(ada, work, { from: [100, 600], halfway: () => until(() => seen.frame(performance.now()).line, "as it's drawn") });
});

test("a teacher's page that goes without closing the notepad: the student's page stops sending it near real time", async () => {
  lesson();
  const ada = await page("ada", { times: { watching: 700 } }), mo = await page("mo", { times: { keep: 250 } }), work = sheet(ada), spot = at(`open/${p.ada.id}`);
  looking(mo);
  await until(() => value(spot), "open");
  await rest(1200);
  await studentDraws(ada, work, { halfway: () => until(async () => readInk(await pad())?.line, "still near real time: the teacher's page goes on saying so") });
  await mo.b.leave(); // the lid is closed
  await until(async () => !(await value(spot)), "the database takes it away by itself");
  // and if even that didn't happen, it runs out
  await liveDb.ref(`${spot}/${p.mo.id}/left-behind-01`).set({ k: "q1", at: real() });
  await rest(1100);
  const before = ada.ink().length;
  await studentDraws(ada, work, { halfway: async () => { await rest(100); assert.equal(ada.ink().length, before, "nobody is watching"); } });
});

test("the same notepad open on two of the student's own pages: the last to change it counts, as today, and the teacher's copy is always a whole one", async () => {
  lesson();
  const one = await page("ada"), two = await page("ada"), mo = await page("mo"), a = sheet(one), b = sheet(two), seen = looking(mo);
  await until(() => seen.now(), "open");
  for (let i = 0; i < 3; i++) {
    await studentDraws(one, a, { from: [100, 100 * i] });
    await until(() => JSON.stringify(seen.now().data.s) === JSON.stringify(a.s), `the first page's, ${i}`);
    await studentDraws(two, b, { from: [200, 100 * i] });
    await until(() => JSON.stringify(seen.now().data.s) === JSON.stringify(b.s), `the second page's, ${i}`);
  }
});

test("a leader on a learning walk, and an admin who doesn't teach the class: once they're shown as viewing, a notepad they open is near real time too. A leader still can't mark", async () => {
  lesson();
  const ada = await page("ada"), work = sheet(ada);
  for (const who of ["leader", "head"]) {
    const l = await page(who), seen = looking(l);
    await until(async () => Object.keys((await value(at(`open/${p.ada.id}`))) || {}).join() === p[who].id && (await value(at(`viewing/${p[who].id}`))), `${who} is shown, and has it open`);
    await studentDraws(ada, work, { halfway: () => until(() => seen.frame(performance.now()).line, "as it's drawn") });
    if (who === "leader") {
      const pen = await mark(l);
      for (const go of [() => pen.pen({ c: "x", w: 3, p: [1, 1, 2, 2] }), () => pen.write({ s: [], w: [] }), () => pen.finish()]) assert.throws(go, { why: "view-only" });
      assert.equal(await value(at("marking")), null);
    }
    await l.pick([]).catch(() => {}); // no class: their name comes down, and so does this
    await until(async () => !(await value(at("open"))) && !(await value(at(`viewing/${p[who].id}`))), `${who} has gone from it`);
    await l.leave();
  }
});

test("moved to another class during the lesson: the whole notepad goes to the new class, and nothing more to the old one", async () => {
  lesson();
  const ada = await page("ada", { times: { away: 0 } }), work = sheet(ada);
  await studentDraws(ada, work); await until(pad, "in 8X2");
  const move = async (to) => {
    await t.admin.query("update enrolments set until_at = now() where student_id = $1 and until_at is null", [p.ada.id]);
    await t.admin.query("insert into enrolments (school_id, student_id, class_id, from_at) values ('testa', $1, $2, now())", [p.ada.id, to]);
  };
  await move(s.c7);
  try {
    firebase.goOffline(ada.b.db); await until(() => ada.last("connected") === false, "off"); firebase.goOnline(ada.b.db);
    const there = () => value(at(`students/${p.ada.id}/notepad/q1`, s.c7));
    await until(there, "in the new class");
    same(readInk(await there()).page, work);
    const old = await pad();
    await studentDraws(ada, work);
    await until(async () => readInk(await there()).page.s.length === 2, "and what she writes next");
    assert.deepEqual(await pad(), old);
  } finally { await move(s.c8); }
});

test("marking that was still going in pieces at midnight is saved in the morning, all of it", async () => {
  lesson();
  await page("ada"); const mo = await page("mo", { times: { saving: 60_000 } }), marks = { s: [], w: [] }, pen = await mark(mo);
  for (let i = 0; i < 3; i++) await teacherDraws(pen, marks, { from: [100, 100 * i] });
  await until(() => pen.now().status === "live" && !mo.unsent().length, "gone");
  const list = `unsaved/testa/${p.ada.id}/${dayOf(real())}/${s.c8}/${L}/q1/${p.mo.id}`;
  assert.ok(await value(list));
  assert.ok(Object.keys((await value(at(`marking/${p.ada.id}/q1/${p.mo.id}/ink/more`))) || {}).length, "in pieces");
  await clearLive({ live: t.live, now: () => real() + 864e5 });
  assert.ok(await value(list.replace("unsaved", "kept")), "kept past midnight");
  assert.equal(await saveMissed({ db: t.db, live: t.live, files: makeFiles(() => bucket), now: () => real() + 864e5 }), 1);
  same(JSON.parse((await s.rows("select ink from notepad_marking where student_id = $1 and lesson_id = $2", [p.ada.id, L]))[0].ink), marks);
});

test("the speeds come from the server: 8 a second and every 1.5 s, or the school's own within J's limits, which no school login can change", async () => {
  lesson();
  await s.open(1, L);
  const speeds = async (who) => (await p[who].api("/live/open", { lesson: L, page: "test-page-0001", ...(who === "ada" ? {} : { classes: [s.c8] }) })).json.live.speeds;
  assert.deepEqual([await speeds("ada"), await speeds("mo")], [{ near: 125, far: 1500 }, { near: 125, far: 1500 }]);
  await t.admin.query("update schools set live_near = 4, live_every_ms = 3000 where id = 'testa'");
  try {
    assert.deepEqual([await speeds("ada"), await speeds("mo")], [{ near: 250, far: 3000 }, { near: 250, far: 3000 }]);
    const ada = await page("ada", { times: { near: undefined } }), mo = await page("mo"), work = sheet(ada);
    looking(mo); await until(() => value(at(`open/${p.ada.id}`)), "open"); await rest(300);
    const from = ada.ink().length;
    await studentDraws(ada, work, { points: 70, gap: 14 });
    const list = ada.ink().slice(from), gaps = list.slice(1).map(([, , t], i) => t - list[i][2]);
    assert.ok(list.length > 2 && gaps.every((g) => g >= 240), `the page keeps to it: ${gaps}`);
  } finally { await t.admin.query("update schools set live_near = null, live_every_ms = null where id = 'testa'"); }
  const may = async (role, col) => (await t.admin.query("select has_column_privilege($1, 'schools', $2, 'update') as yes", [role, col])).rows[0].yes;
  for (const col of ["live_near", "live_every_ms"]) assert.deepEqual([await may("platform_app", col), await may("platform_signin", col), await may("platform_company", col)], [false, false, true], `${col}: only the company console`);
  for (const [col, bad] of [["live_near", 3], ["live_near", 11], ["live_every_ms", 999], ["live_every_ms", 3001]]) await assert.rejects(t.admin.query(`update schools set ${col} = $1 where id = 'testa'`, [bad]), /check constraint/, `${col} ${bad}`);
});
