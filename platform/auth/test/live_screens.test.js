// Live screens and the notepads wall (build step 5, part 4b): the pages' own code against the real rules and the real live database.
// J's decisions of 27 and 28 Dec 2026 (platform/DECISIONS.md, "Decided for part 4"). What's drawn is in screens.test.js.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import * as firebase from "firebase/database";
import { gapSchool } from "./gap_school.js";
import { liveDb } from "./harness.js";
import { peopleOf, pagesOf, closeBrowsers, until, rest } from "./live_people.js";
import { joinLive } from "../public/live.js";
import { viewOf } from "../public/liveScreens.js";
import { studentsOf } from "../public/liveClass.js";
import { dayOf } from "../src/london.js";

let s, t, p, pages, L, n = 0;
const open = [], real = Date.now.bind(Date), json = (x) => JSON.parse(JSON.stringify(x)), clock = () => performance.now();
const STUDENTS = ["ada", "ben"];
before(async () => {
  s = await gapSchool(); t = s.t;
  Object.defineProperty(s.clock, "now", { get: () => real() });
  const staff = async (name, role, ...classes) => {
    const row = (await t.admin.query("insert into staff (school_id, name, role) values ('testa', $1, $2) returning *", [name, role])).rows[0];
    for (const c of classes) await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c, row.id]);
    return row;
  };
  const is = peopleOf(t);
  p = { ada: await is.student("acode001xx"), ben: await is.student("acode002xx"), mo: await is.staff(await staff("Mo Screens", "teacher", s.c8, s.c7)), co: await is.staff(await staff("Co Screens", "teacher", s.c8)),
    leader: await is.staff(await staff("Lee Leader", "leader")), head: await is.staff(await staff("Hana Head", "admin")) };
  pages = pagesOf({ p, open, joinLive, firebase });
  await s.ok("admin", "/live/settings/change", { values: { leaderWalk: true } });
  const lessons = Array.from({ length: 20 }, (_, i) => `MA-Y8-U9-L${i + 1}`);
  for (const l of lessons) await s.lesson(l);
  await s.bank("MA-Y8-U9", lessons);
  for (let i = 1; i <= 2; i++) await s.levels(i, 2, 2);
});
afterEach(async () => { for (const l of open.splice(0)) await l.leave(); await liveDb.ref().set(null); await t.admin.query("delete from live_passes"); });
after(async () => { await closeBrowsers(); if (s) await s.t.stop(); });

const lesson = () => (L = `MA-Y8-U9-L${++n}`);
const value = async (path) => (await liveDb.ref(path).get()).val();
const at = (what = "", cls = s.c8) => `schools/testa/${dayOf(real())}/live/${cls}/${L}/${what}`;
const same = (a, b, about) => assert.deepEqual(json(a), json(b), about);
const doingNow = () => ({ vis: "visible", focus: true, idle: 0, sec: "Practice", r: "", w: "", np: {}, help: null });

// a student with the lesson open. lies: their work and where they are, as today's page keeps them. Everything their page writes is kept in sent
async function student(who, { times = {}, ...x } = {}) {
  await s.open(Number(p[who].id.slice(-1)), L);
  const is = { view: { w: 1366, h: 768, y: 0, sec: "donow", np: "", npy: 0, away: false, a: { p: [0, 1], r: 60 } }, state: { name: "Never Sent", code: "never-sent-1", sec: "donow", dn0: { v: "4" } }, wb: [], pads: {} }, sent = [], doing = doingNow();
  const put = (fn) => (r, v) => { sent.push([String(r).split(`${L}/`)[1] ?? "", v, clock()]); return fn(r, v); };
  const l = await pages(who, { lesson: L, doing, more: { set: put(firebase.set), update: put(firebase.update) }, times, ...x });
  await until(() => l.last("connected"), `${who} is in`);
  l.screen({ view: () => ({ ...is.view }), work: () => is.state, board: () => is.wb });
  const me = { ...l, id: p[who].id, who: { cls: s.c8, student: p[who].id }, is, sent, doing,
    scroll: (y, more = {}) => { Object.assign(is.view, { y, ...more }); l.moved(); },
    answer: (k, v) => { is.state[k] = v; l.worked(); },
    pad: (k, news = {}) => { const page = (is.pads[k] ||= { s: [], t: "" }); Object.assign(page, news); doing.npl = { k, at: real() }; l.notepad(k, () => ({ ...page }), "Practice · Q1"); l.changed(); },
    screens: () => sent.filter(([path, v]) => /\/screen\//.test(path) || (v && Object.keys(v).some((k) => /\/screen\//.test(k)))) };
  return me;
}
async function teacher(who, { classes = [s.c8], times = {}, ...x } = {}) { const l = await pages(who, { lesson: L, classes, view: true, times, ...x }); await until(() => l.last("connected"), `${who} is in`); return l; }
const watch = (l, what = "screens") => { const told = [], w = l[what]((who, news) => told.push([who.student, news])); return { ...w, told }; };
const whole = (is) => { const { name, code, ...work } = is.state; return { view: viewOf(is.view), work }; }; // what the teacher should have
const shows = (w, a) => until(() => { const f = w.frame(a.who, 1e12); return f?.view && JSON.stringify([f.view, f.work]) === JSON.stringify([whole(a.is).view, whole(a.is).work]) && f; }, "her screen, as it is");

test("nothing is sent until a teacher opens Live screens. Then every student's screen comes, and follows them, until it's closed", async () => {
  lesson();
  const ada = await student("ada"), ben = await student("ben"), mo = await teacher("mo");
  ada.scroll(400); ada.answer("dn1", { v: "7" }); await rest(300);
  assert.equal(ada.screens().length, 0); assert.equal(await value(at(`students/${ada.id}/screen`)), null);
  const w = watch(mo);
  await shows(w, ada); await shows(w, ben);
  assert.equal(w.got(), 2);
  ada.scroll(900, { a: { p: [1, 2], r: 10 } }); ada.answer("dn1", { v: "8", ok: true }); ben.scroll(0, { sec: "practice", away: true });
  await shows(w, ada); await shows(w, ben);
  const line = { tool: "pen", col: "#1F2A44", size: 6, pts: [[10, 10], [12, 14.5]] }; ada.is.wb.push(line); ada.scroll(0, { sec: "wb", wbw: 900, wbh: 500 });
  for (let i = 0; i < 20; i++) { line.pts.push([12 + i, 14.5 + i]); ada.drawing(line); await rest(10); }
  await until(() => w.frame(ada.who, 1e12).board.line?.p.length > 10, "her line, while she's drawing it"); assert.equal(w.frame(ada.who, 1e12).board.s.length, 0);
  ada.drawing(); ada.worked();
  await until(() => w.frame(ada.who, 1e12).board.s.length === 1, "finished"); same(w.frame(ada.who, 1e12).board.s[0].p, line.pts.flat());
  const db = JSON.stringify(await value(at())); for (const x of ["Never Sent", "never-sent-1"]) assert.ok(!db.includes(x));
  w.close();
  await until(async () => !(await value(at(`students/${ada.id}/screen`))) && !(await value(at(`students/${ben.id}/screen`))) && !(await value(at("wall"))), "taken away");
  const before = ada.screens().length; ada.scroll(50); ada.answer("dn2", { v: "1" }); await rest(400); assert.equal(ada.screens().length, before);
});

test("how often: one write every 1.5 seconds for each student, whatever they're doing, and 8 a second for the one who's opened large", async () => {
  lesson();
  const times = { far: undefined, near: undefined }, ada = await student("ada", { times }), mo = await teacher("mo", { times }), w = watch(mo);
  ada.pad("q1"); await shows(w, ada); ada.sent.length = 0;
  let going = true;
  const busy = (async () => { let y = 0; for (let i = 0; going; i++) { ada.scroll((y += 20), { np: "q1", npy: i }); if (i % 10 === 0) ada.answer("dn1", { v: String(i) }); const line = { c: "#1D2C7A", w: 3, p: [1, 1, i, i], q: [30, 30] }; ada.pen("q1", line); if (i % 5 === 0) { ada.is.pads.q1.s.push(line); ada.pen("q1"); ada.pad("q1"); } await rest(20); } })();
  const rate = async (ms) => { const from = ada.sent.length; await rest(ms); const list = ada.sent.slice(from).filter(([path]) => !/^(here|doing|blocked)/.test(path)), gaps = list.slice(1).map(([, , t], i) => t - list[i][2]); return { list, gaps }; };
  await rest(1500);
  const far = await rate(9000);
  assert.ok(far.list.length >= 5 && far.list.length <= 7, `${far.list.length} in 9 seconds`); assert.ok(far.gaps.every((g) => g > 1450), String(far.gaps.map(Math.round)));
  assert.ok(far.list.some(([, v]) => Object.keys(v).length === 2 && Object.keys(v).some((k) => /notepad/.test(k)) && Object.keys(v).some((k) => /screen/.test(k))), "her notepad and her screen in one write");
  w.large(ada.who); await until(async () => value(at(`open/${ada.id}`)), "opened large"); await rest(300);
  const near = await rate(3000);
  assert.ok(near.list.length >= 18 && near.list.length <= 25, `${near.list.length} in 3 seconds`); assert.ok(near.gaps.every((g) => g > 100), String(near.gaps.map(Math.round)));
  w.large(); await until(async () => !(await value(at(`open/${ada.id}`))), "back to all of them"); await rest(1600);
  const back = await rate(4500); assert.ok(back.list.length <= 4, `${back.list.length} afterwards`);
  going = false; await busy;
});

test("a student who does nothing: their page says it's still there, and nothing else, so they're never marked. One that goes quiet is marked, then cleared", async () => {
  lesson();
  const times = { warn: 500, dead: 1000 }, ada = await student("ada", { times }), ben = await student("ben", { times }), mo = await teacher("mo", { times }), w = watch(mo);
  await shows(w, ada); await shows(w, ben); await rest(1300);
  assert.deepEqual([w.marker(ada.who), w.marker(ben.who)], [0, 0]);
  const id = (await value(at(`students/${ada.id}/screen`))), one = Object.values(id)[0]; assert.ok(one.on > one.at); assert.equal(one.more, undefined, "the same screen all along");
  assert.ok(ada.screens().slice(1).every(([path, v]) => path.endsWith("/on") && !v.id));
  firebase.goOffline(ada.b.db); // no word from her page
  await until(() => w.marker(ada.who) === 1, "Catching up"); await until(() => w.marker(ada.who) === 2, "Not responding");
  same(w.frame(ada.who, 1e12).view, viewOf(ada.is.view), "her last screen stays"); assert.equal(w.marker(ben.who), 0);
  firebase.goOnline(ada.b.db); await until(() => w.marker(ada.who) === 0, "cleared");
  assert.ok(w.told.some(([id, news]) => id === ada.id && news === "marker"));
  // on another tab the browser holds a page back, so silence means nothing
  ben.doing.vis = "hidden"; ben.changed(); await until(() => studentsOf({ id: s.c8, students: [{ id: ben.id, name: "Ben" }] }, mo.last("class").value, real())[0]?.vis === "hidden", "on another tab");
  firebase.goOffline(ben.b.db); await rest(1300); assert.equal(w.marker(ben.who), 0);
});

test("joining late, refreshing and losing the wifi: the teacher has each student's whole screen, and a student's page is told Live screens is already open", async () => {
  lesson();
  const mo = await teacher("mo"), w = watch(mo), ada = await student("ada"); // she joins after it was opened
  await shows(w, ada); ada.scroll(700); ada.answer("dn1", { v: "3" }); await shows(w, ada);
  const co = await teacher("co"), late = watch(co); await shows(late, ada); assert.ok(late.frame(ada.who, clock()).view.y === 700, "at once, for a teacher who opens it later");
  firebase.goOffline(ada.b.db); ada.scroll(1200); ada.answer("dn2", { v: "while it was off" }); await until(async () => !(await value(at(`students/${ada.id}/screen`))), "taken away while she's gone");
  assert.equal(w.frame(ada.who, 1e12).view.y, 700, "her last screen stays"); firebase.goOnline(ada.b.db);
  await shows(w, ada); await shows(late, ada);
  firebase.goOffline(mo.b.db); ada.scroll(1500); await rest(200); firebase.goOnline(mo.b.db); await shows(w, ada);
  await until(async () => Object.keys((await value(at("wall"))) || {}).length === 2, "both still say it's open"); ada.scroll(1700); await shows(w, ada);
  await ada.leave(); const again = await student("ada"); again.scroll(20); await shows(w, again); // a refresh: another page of hers
  w.close(); late.close();
});

test("one of two teachers closing Live screens doesn't stop it for the other, and a page that goes without closing it stops counting", async () => {
  lesson();
  const times = { watching: 900, keep: 250 }, ada = await student("ada", { times }), mo = await teacher("mo", { times }), co = await teacher("co", { times }), a = watch(mo), b = watch(co);
  await shows(a, ada); await shows(b, ada); a.close(); await rest(1200); ada.scroll(300); await shows(b, ada);
  firebase.goOffline(co.b.db); await until(async () => !(await value(at(`students/${ada.id}/screen`))), "stopped");
  await liveDb.ref(at(`wall/${p.co.id}/left-behind-01`)).set({ what: "screens", at: real() }); // as if the database hadn't noticed
  await until(() => value(at(`students/${ada.id}/screen`)), "open"); await until(async () => !(await value(at(`students/${ada.id}/screen`))), "it runs out by itself");
});

test("a student with the lesson open twice: the teacher sees the page they used last", async () => {
  lesson();
  const one = await student("ada"), two = await student("ada"), mo = await teacher("mo"), w = watch(mo);
  two.is.state.dn0 = { v: "second page" }; two.worked(); two.doing.r = "1"; two.changed(); await shows(w, two);
  one.scroll(333); one.doing.r = "2"; await rest(20); one.changed(); await shows(w, one);
});

test("Live blocked: opened large, their last saved work is shown, and it goes live again when they get in", async () => {
  lesson();
  const mo = await teacher("mo"), w = watch(mo), ada = await student("ada"), who = ada.who;
  await shows(w, ada); await ada.leave();
  await liveDb.ref(at(`here/${ada.id}`)).set(null); const r = await p.ada.api("/lesson/save", { lesson: L, state: JSON.stringify({ dn0: { v: "saved" }, np: { q1: { s: [], t: "from the saved copy" } } }), whiteboard: "", version: "v1", base: 0, page: "save-page-ada", seq: 1 }); assert.equal(r.status, 200, JSON.stringify(r.json));
  await liveDb.ref(at(`blocked/${ada.id}`)).set({ at: real() });
  await until(() => { const [x] = studentsOf({ id: s.c8, students: [{ id: ada.id, name: "Ada" }] }, mo.last("class").value, real()); return x?.blocked; }, "Live blocked");
  w.large(who); const f = await until(() => { const f = w.frame(who, 1e12); return f?.saved && f; }, "saved work");
  assert.equal(f.view, null); assert.equal(f.work.dn0.v, "saved"); assert.equal(f.pads.q1.t, "from the saved copy"); assert.equal(await value(at("open")), null, "her page isn't asked for anything");
  const back = await student("ada"); await shows(w, back); assert.equal(w.frame(who, 1e12).saved, null);
});

test("the notepads wall: each student's latest notepad, every 1.5 seconds and not only when they stop. Their screens aren't sent", async () => {
  lesson();
  const ada = await student("ada", { times: { rest: 60_000 } }), mo = await teacher("mo"), w = watch(mo, "notepadsWall"), page = () => w.frame(ada.who, 1e12)?.page;
  ada.pad("q1", { t: "one" }); await until(() => page()?.t === "one", "her notepad");
  ada.pad("q2", { t: "two" }); await until(() => page()?.t === "two" && w.frame(ada.who, 1e12).place === "q2", "the latest");
  const line = { c: "#1D2C7A", w: 3, p: [1, 1, 2, 2], q: [30, 30] }; for (let i = 0; i < 20; i++) { line.p.push(i, i); line.q.push(30); ada.pen("q2", line); await rest(15); }
  await until(() => w.frame(ada.who, 1e12).line?.p.length > 8, "her writing before she stops"); assert.equal(ada.screens().length, 0);
  assert.equal(w.large, undefined); w.close(); await until(async () => !(await value(at("wall"))), "closed");
});

test("a student opened large with a notepad open: what they write is there as they write it, with marking and the notepads' previews", async () => {
  lesson();
  const ada = await student("ada", { times: { far: 60_000 } }), mo = await teacher("mo"), w = watch(mo);
  ada.pad("q2", { t: "another" }); ada.pad("q1"); await shows(w, ada); w.large(ada.who); await until(() => value(at(`open/${ada.id}`)), "large");
  ada.scroll(0, { np: "q1" }); ada.answer("npFb", { q2: { s: [], w: [{ x: 1, y: 2, s: "Good" }], at: 5 } }); await shows(w, ada);
  const line = { c: "#1D2C7A", w: 3, p: [1, 1], q: [30] }; for (let i = 0; i < 12; i++) { line.p.push(i, i); line.q.push(30); ada.pen("q1", line); await rest(15); }
  const f = await until(() => { const f = w.frame(ada.who, 1e12); return f.pad?.line?.p.length > 6 && f; }, "her line"); assert.equal(f.pad.place, "q1"); assert.equal(f.pads.q2.t, "another"); assert.equal(f.work.npFb.q2.w[0].s, "Good");
});

test("a leader on a learning walk and an admin who doesn't teach the class: they see it while they're shown as viewing, and it closes with them. Other classes are never sent", async () => {
  lesson();
  const ada = await student("ada");
  for (const who of ["leader", "head"]) {
    const l = await teacher(who), w = watch(l); await shows(w, ada); assert.ok(await value(at(`viewing/${p[who].id}`)));
    w.large(ada.who); await until(() => value(at(`open/${ada.id}/${p[who].id}`)), "large");
    await l.pick([]).catch(() => {}); await until(async () => !(await value(at("wall"))) && !(await value(at("open"))) && !(await value(at(`viewing/${p[who].id}`))), `${who} has gone`);
    await until(async () => !(await value(at(`students/${ada.id}/screen`))), "and so has what was sent"); await l.leave();
  }
  const mo = await teacher("mo", { classes: [s.c7] }), w = watch(mo); await until(() => value(at("wall", s.c7)), "open for 7Y1"); await rest(300);
  assert.equal(w.frame(ada.who, 1e12), null); assert.equal(await value(at(`students/${ada.id}/screen`)), null);
  await mo.pick([s.c7, s.c8]); await shows(w, ada); assert.equal(await value(at("wall", s.c7)) !== null, true, "both classes");
  await mo.pick([s.c7]); await until(async () => !(await value(at("wall"))) && !(await value(at(`students/${ada.id}/screen`))), "8X2 is dropped");
});

test("the wrong answers for the Grid: read once, only for the students asked for", async () => {
  lesson();
  const ada = await student("ada"), ben = await student("ben"), mo = await teacher("mo");
  ada.answers({ dn0: { a: "12" } }); ben.answers({ dn0: { a: "7" } });
  await until(async () => { const a = await mo.theirAnswers([ada.who, ben.who]); return a[ada.id].dn0?.a === "12" && a[ben.id].dn0?.a === "7"; }, "both");
  assert.deepEqual(Object.keys(await mo.theirAnswers([ben.who])), [ben.id]);
});

test("a student taken off the class, and one whose data is deleted: their screen goes at once", async () => {
  lesson();
  const ada = await student("ada"), mo = await teacher("mo"), w = watch(mo); await shows(w, ada);
  await ada.b.leave(); await liveDb.ref(at(`students/${ada.id}/screen/left-behind-01`)).set({ id: "aaaa11", at: 1, data: "A" }); // a page that was cut off can't tidy up after itself
  const uid = `stu_${ada.id}`; assert.ok(await value(`schools/testa/${dayOf(real())}/pass/${uid}`), "she has a pass");
  await t.live.removePasses([{ school_id: "testa", day: dayOf(real()), person: ada.id, uid }]);
  assert.equal(await value(at(`students/${ada.id}/screen`)), null);
});
