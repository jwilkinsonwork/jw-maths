// Measures what live writing costs, on the live database's emulator with Firebase's own library: `npm run measure`.
// A made-up class of 30, all writing and scrolling without a pause. Real time, four scenes at once: about 3 minutes.
import { writeFileSync } from "node:fs";
import { fork } from "node:child_process";
import { initializeApp, deleteApp } from "firebase/app";
import * as fb from "firebase/database";
import { counter, TLS } from "./count.js";
import { writing, between, PEN, scrolling } from "./writing.js";
import { pack } from "./wire.js";
import { inkWriter } from "../public/ink.js";
import { screenWriter } from "../public/liveScreens.js";
import { makeBoards } from "../public/liveBoards.js";

const PORT = Number((process.env.FIREBASE_DATABASE_EMULATOR_HOST || "127.0.0.1:9000").split(":")[1]);
delete process.env.FIREBASE_DATABASE_EMULATOR_HOST; // or Firebase's library goes straight there, past the counter
const SECONDS = Number(process.env.SECONDS || 30), WARM = 4;
const NS = `measure-${process.pid}`;
const BASE = "schools/testa/2026-12-28/live/5d2f0c1e-7a34-4c55-9b0e-2f6d1c8a9b10/MA-Y8-U5-L1"; // as long as a real path
const student = (i) => `s${(i * 7919 + 104729).toString(36).padStart(9, "k")}`;
const rest = (ms) => new Promise((ok) => setTimeout(ok, ms));
const say = (...a) => console.log(...a);

const pens = Array.from({ length: 31 }, (_, i) => writing(SECONDS + WARM + 5, { seed: i + 1 }));
const board = writing(SECONDS + WARM + 5, { seed: 99, wide: 1600, gap: 70, size: 34, w: 5, colour: "#0B5D2A" });
const points = (w) => w.reduce((n, s) => n + s.pts.length / 4, 0) / (SECONDS + WARM + 5);

const scrolls = pens.map((_, i) => scrolling(i + 1, SECONDS + WARM + 5));

let apps = 0;
const client = (c) => { const app = initializeApp({ apiKey: "x", projectId: "demo-succeeded" }, `m${apps++}`), db = fb.getDatabase(app, `http://127.0.0.1:${c.port}?ns=${NS}`); return { app, db, set: (p, v) => fb.set(fb.ref(db, `${BASE}/${p}`), v), update: (p, v) => fb.update(fb.ref(db, `${BASE}/${p}`), v), hear: (p) => fb.onChildAdded(fb.ref(db, `${BASE}/${p}`), () => {}), value: (p) => fb.onValue(fb.ref(db, `${BASE}/${p}`), () => {}), leave: () => deleteApp(app) }; };

// today's page: the line being drawn, the finished stroke again, where they've scrolled to, and "still here" once a second
function today(c, i, { every, path = "s", scroll = true, pen = pens[i], padEvery = 150, hb = true }) {
  const base = `${path}/${student(i)}`; let cur = -1, seq = 0, sent = 0, lastPad = 0, lastY = -1; const finished = [];
  return (a, b, t) => {
    for (const p of between(pen, a, b)) {
      const pts = p.s.pts, ch = { p: [], q: [], t: Math.round(pts[4 * p.to - 1] - pts[3]), at: Date.now() };
      for (let k = p.from; k < p.to; k++) { ch.p.push(pts[4 * k], pts[4 * k + 1]); ch.q.push(pts[4 * k + 2]); }
      if (cur !== p.n) { cur = p.n; seq = 0; c.set(`${base}/cur`, { id: p.n, k: "tp-gold-1", c: p.s.c, w: p.s.w, ch: { 0: ch } }); } else c.update(`${base}/cur/ch`, { [seq]: ch });
      seq++;
      if (p.ended) { c.set(`${base}/cur`, null); const s = { c: p.s.c, w: p.s.w, p: [], q: [] }; for (let k = 0; k < pts.length; k += 4) { s.p.push(pts[k], pts[k + 1]); s.q.push(pts[k + 2]); } finished.push(JSON.stringify(PEN.tidy(s))); }
    }
    if (finished.length > sent && t - lastPad >= padEvery) { lastPad = t; const up = {}; for (; sent < finished.length; sent++) up[`np/tp-gold-1/s/${sent}`] = finished[sent]; c.update(base, up); }
    if (scroll) { const y = scrolls[i](t); if (y !== lastY) { lastY = y; c.set(`${base}/v`, JSON.stringify({ w: 1366, h: 768, y, sec: "practice", np: "tp-gold-1", npy: 0, away: false, a: { p: [2, 1, 4, 0], r: 88 }, ts: Date.now() })); } }
    if (hb && Math.floor(b / 1000) !== Math.floor(a / 1000)) c.set(`${base}/hb`, Date.now());
  };
}
// part 4's: one write holding everything since the last. Scrolling: where it is and how fast ("now", for dead reckoning), or its path ("path", for replay)
function batched(c, i, { path = "ink", scroll = "now", pen = pens[i], timing = true }) {
  const base = `${path}/${student(i)}`; let n = 0, lastY = 0;
  return (a, b) => {
    const p = between(pen, a, b), y = scrolls[i](b), out = {};
    if (p.length) out.i = pack(p, { timing });
    if (scroll && y !== lastY) { const v = Math.round((y - scrolls[i](b - 100)) * 10); out.v = scroll === "now" ? `${y},${v},2.1.4.0,88` : `2.1.4.0,88,${Array.from({ length: Math.round((b - a) / 100) }, (_, k) => scrolls[i](a + 100 * (k + 1))).join(",")}`; lastY = y; }
    if (out.i || out.v) { out.at = Math.round(b); c.set(`${base}/${n++}`, out); }
  };
}

// as it was built (part 4a): public/ink.js, at the places in the live database that live.js uses. where: the notepad. stamp: also written each time
function built(c, i, { where, stamp, pen = pens[i] }) {
  const page = { s: [] }; let clock = 0, cur = null, first = true; const w = inkWriter({ now: () => clock });
  return (a, b) => {
    let changed = first; first = false;
    for (const p of between(pen, a, b)) {
      const pts = p.s.pts; cur ||= { c: p.s.c, w: p.s.w, p: [], q: [] };
      for (let k = p.from; k < p.to; k++) { cur.p.push(pts[4 * k], pts[4 * k + 1]); cur.q.push(pts[4 * k + 2]); w.pen(cur, pts[4 * k + 3]); }
      if (p.ended) { page.s.push(PEN.tidy(cur)); w.pen(null); cur = null; changed = true; }
    }
    clock = b;
    const x = w.next(() => page, { changed }); if (!x) return;
    const at = fb.serverTimestamp(), [to, v] = x.d ? [`${where}/more/${x.id}/${x.n}`, { at, d: x.d }] : [where, { id: x.id, at, data: x.data }];
    if (stamp) c.update("", { [to]: v, [stamp]: at }); else c.set(to, v);
  };
}

// Live screens as built (part 4b): a student writing in a notepad and scrolling. Their notepad and their screen go in one write. quiet: they do nothing
function onScreen(c, i, { quiet = false, pen = pens[i] } = {}) {
  const me = `students/${student(i)}`, where = { screen: `${me}/screen/3f1c9a77-0b1e-4d52-8f0e-6a1b2c3d4e5f`, pad: `${me}/notepad/tp-gold-1` }, page = { s: [] }, at = fb.serverTimestamp();
  // a made-up student's work: 40 answers
  const work = { sec: "practice", ...Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`wd${k}`, { v: String(k * 7), ok: k % 3 > 0, n: 1 }])) };
  let clock = 0, cur = null, first = true, y = 0, answered = 0;
  const w = inkWriter({ now: () => clock }), s = screenWriter({ now: () => clock, work: () => work, view: () => ({ w: 1366, h: 768, y, sec: "practice", np: "tp-gold-1", npy: 0, away: false, a: { p: [2, 1, 4, 0], r: 88 } }) });
  return (a, b) => {
    let changed = first, worked = first; first = false;
    if (!quiet) {
      for (const p of between(pen, a, b)) {
        const pts = p.s.pts; cur ||= { c: p.s.c, w: p.s.w, p: [], q: [] };
        for (let k = p.from; k < p.to; k++) { cur.p.push(pts[4 * k], pts[4 * k + 1]); cur.q.push(pts[4 * k + 2]); w.pen(cur, pts[4 * k + 3]); }
        if (p.ended) { page.s.push(PEN.tidy(cur)); w.pen(null); cur = null; changed = true; }
      }
      for (clock = Math.ceil(a / 50) * 50; clock <= b; clock += 50) if (Math.round(scrolls[i](clock)) !== y) { y = Math.round(scrolls[i](clock)); s.moved(); }
      if (b - answered > 20_000) { answered = b; work[`wd${Math.floor(b) % 40}`] = { v: String(Math.floor(b)), ok: true, n: 2 }; clock = b; s.worked(); worked = true; }
    }
    clock = b;
    const out = {}, add = (to, x, more) => { if (x) out[x.d ? `${to}/more/${x.id}/${x.n}` : to] = x.d ? { at, d: x.d } : { id: x.id, at, data: x.data, ...more }; };
    add(where.pad, w.next(() => page, { changed }), { label: "Practice · Gold Q1" }); add(where.screen, s.next({ changed: worked }));
    const is = Object.entries(out);
    if (!is.length) c.set(`${where.screen}/on`, at); else if (is.length === 1) c.set(...is[0]); else c.update("", out);
  };
}

// a shared board as built (part 4c): public/liveBoards.js itself, on 31 pages. writers: how many students write. teach: whether the teacher does
let sent = 0;
function boardPage(c, i, on) {
  const cls = BASE.split("/")[4], path = BASE, teacher = i === 30, given = { id: cls, name: "8X2", path, may: "run", value: {}, students: Array.from({ length: 30 }, (_, k) => ({ id: student(k), name: `Student ${k}` })) };
  const count = (fn) => (...x) => { sent++; return fn(...x); }, fire = { ...fb, set: count(fb.set), update: count(fb.update) };
  return makeBoards({ fire, T: { warn: 4000, dead: 8000, rest: 1800, watching: 150_000, again: 15_000, names: 1e9 }, page: `measure-page-${i}`, on, ofPage: (fn) => fn(), quietly: (p) => p.catch(() => {}), no: (why) => new Error(why), hidden: () => false, now: Date.now, near: () => 125, far: () => 1500,
    latest: () => given.value, reach: () => [given], aim: async () => [given], press: (what, go) => (...x) => go({ at: Date.now() }, ...x), db: () => c.db, me: () => student(i), student: () => !teacher, connected: () => true, classOf: () => given, nameOf: (_, id) => id, names() {}, withBoard: () => given,
    sendTo: (p, those, what) => fire.update(fb.ref(c.db), what), also: async () => [given], signIn() {}, release() {} });
}
const drawing = (B, pen, to = () => {}) => { let cur = null; return (a, b) => {
  for (const p of between(pen, a, b)) {
    cur ||= { c: p.s.c, w: p.s.w, p: [], q: [] };
    for (let k = p.from; k < p.to; k++) { cur.p.push(p.s.pts[4 * k], p.s.pts[4 * k + 1]); cur.q.push(p.s.pts[4 * k + 2]); }
    B.pen(cur);
    if (p.ended) { B.pen(); B.write([...B.strokes(), PEN.tidy(cur)]); cur = null; }
  }
  to();
}; };
async function onBoard({ kids, teacher }, { mode = "copy", writers = 0, teach = true, view = false }) {
  await Promise.all(kids.map((c, i) => c.set(`here/${student(i)}/test-page-0001`, { at: 1 })));
  const boards = new Map(), pages = kids.map((c, i) => boardPage(c, i, (what, B) => { if (what === "board" && B) boards.set(i, B); })), T = await boardPage(teacher, 30, () => {}).staff.startBoard({ mode });
  pages.forEach((x) => x.pointed({ id: T.id, at: 1 }));
  while (boards.size < 30) await rest(50);
  if (view) T.view(student(7));
  const seen = (B) => { let n = 0; return () => { if (n++ % 15 === 0) B.frame(performance.now()); }; }; // what has come is drawn 4 times a second: enough to keep up, for 31 pages on one computer
  return [...kids.map((c, i) => ({ every: 16, tick: i < writers ? drawing(boards.get(i), pens[i], seen(boards.get(i))) : seen(boards.get(i)) })), { every: 16, tick: teach ? drawing(T, board, seen(T)) : seen(T) }];
}

// runs a scene. people: [{ c, every, tick }]
async function scene(name, make) {
  await fetch(`http://127.0.0.1:${PORT}/.json?ns=${NS}`, { method: "DELETE" });
  const S = await counter(PORT), T = await counter(PORT), kids = Array.from({ length: 30 }, () => client(S)), teacher = client(T);
  const people = await make({ kids, teacher }); await rest(1500);
  let writes = 0; for (const c of [...kids, teacher]) for (const k of ["set", "update"]) { const f = c[k]; c[k] = (...x) => { writes++; return f(...x); }; }
  const t0 = performance.now(), timers = []; let on = true;
  people.forEach((p, k) => { let last = 0; const go = () => { if (!on) return; const now = performance.now() - t0; p.tick(last, now, now); last = now; timers[k] = setTimeout(go, Math.max(0, p.every - (performance.now() - t0 - now))); }; timers[k] = setTimeout(go, Math.random() * p.every); });
  await rest(WARM * 1000); const a = { s: S.now(), t: T.now(), w: writes + sent, at: performance.now() };
  await rest(SECONDS * 1000); const b = { s: S.now(), t: T.now(), w: writes + sent, at: performance.now() };
  on = false; timers.forEach(clearTimeout); await Promise.all([...kids, teacher].map((c) => c.leave())); S.stop(); T.stop();
  const s = (b.at - a.at) / 1000, per = (x, k) => (b[x][k] - a[x][k]) / s;
  const flow = (x) => ({ up: per(x, "up") + TLS * per(x, "upMsgs"), down: per(x, "down") + TLS * per(x, "downMsgs"), downMsgs: per(x, "downMsgs") });
  const kidsAll = flow("s"), t = flow("t"), out = { name, writes: (b.w - a.w) / s, written: kidsAll.up + t.up, teacher: t, student: { up: kidsAll.up / 30, down: kidsAll.down / 30 }, download: kidsAll.down + t.down, messages: kidsAll.downMsgs + t.downMsgs };
  return out;
}

const SLOW = 1500, hz = (n) => 1000 / n;
const hearAll = (c, path = "ink", n = 30) => { for (let i = 0; i < n; i++) c.hear(`${path}/${student(i)}`); };
const wall = ({ kids, teacher }, { every = SLOW, open, scroll, timing } = {}) => { hearAll(teacher); return kids.map((c, i) => ({ every: open && i === 7 ? open : every, tick: batched(c, i, { scroll, timing }) })); };
const screens = ({ kids, teacher }, { open, quiet } = {}) => { for (let i = 0; i < 30; i++) for (const x of ["screen/3f1c9a77-0b1e-4d52-8f0e-6a1b2c3d4e5f", "notepad"]) teacher.value(`students/${student(i)}/${x}`); return kids.map((c, i) => ({ every: open && i === 7 ? open : SLOW, tick: onScreen(c, i, { quiet }) })); };
const oneToMany = ({ kids, teacher }, every) => { kids.forEach((c) => c.hear(`board/${student(30)}`)); return [{ every, tick: batched(teacher, 30, { path: "board", scroll: false, pen: board }) }]; };
const together = ({ kids, teacher }, every, writers = 30) => { [...kids, teacher].forEach((c) => hearAll(c, "board", writers)); return kids.slice(0, writers).map((c, i) => ({ every, tick: batched(c, i, { path: "board", scroll: false }) })); };
const SCENES = {
  "today: Live screens, 30 writing and scrolling, one open": ({ kids, teacher }) => { for (let i = 0; i < 30; i++) teacher.value(`s/${student(i)}`); return kids.map((c, i) => ({ every: i === 7 ? 50 : 120, tick: today(c, i, {}) })); },
  "today: the teacher's board to 30": ({ kids, teacher }) => { kids.forEach((c) => c.value(`b/${student(30)}`)); return [{ every: 60, tick: today(teacher, 30, { path: "b", scroll: false, pen: board, hb: false }) }]; },
  "today: a board all 30 write on": ({ kids, teacher }) => { for (const c of [...kids, teacher]) for (let i = 0; i < 30; i++) c.value(`b/${student(i)}`); return kids.map((c, i) => ({ every: 60, tick: today(c, i, { path: "b", scroll: false, hb: false }) })); },
  "Live screens: everyone every 1.5 s": (x) => wall(x),
  "Live screens: every 1.5 s, no timing on the points": (x) => wall(x, { timing: false }),
  "Live screens: every 1.5 s, sending the scroll's path": (x) => wall(x, { scroll: "path" }),
  "Live screens: every 1.5 s, one open at 4 a second": (x) => wall(x, { open: hz(4) }),
  "Live screens: every 1.5 s, one open at 8 a second": (x) => wall(x, { open: hz(8) }),
  "Live screens: every 1.5 s, one open at 20 a second": (x) => wall(x, { open: hz(20) }),
  "Live screens: everyone 4 times a second": (x) => wall(x, { every: hz(4) }),
  "the teacher's board to 30, 4 a second": (x) => oneToMany(x, hz(4)),
  "the teacher's board to 30, 8 a second": (x) => oneToMany(x, hz(8)),
  "the teacher's board to 30, 16 a second": (x) => oneToMany(x, hz(16)),
  "one notepad, teacher and student both writing, 4 a second": ({ kids, teacher }) => { teacher.hear(`ink/${student(0)}`); kids[0].hear(`ink/${student(30)}`); return [{ every: hz(4), tick: batched(kids[0], 0, { scroll: "now" }) }, { every: hz(4), tick: batched(teacher, 30, { scroll: false }) }]; },
  "one notepad, teacher and student both writing, 8 a second": ({ kids, teacher }) => { teacher.hear(`ink/${student(0)}`); kids[0].hear(`ink/${student(30)}`); return [{ every: hz(8), tick: batched(kids[0], 0, { scroll: "now" }) }, { every: hz(8), tick: batched(teacher, 30, { scroll: false }) }]; },
  "as built: one notepad, teacher and student both writing, 8 a second": ({ kids, teacher }) => { const his = `students/${student(0)}/notepad/tp-gold-1`, marks = `marking/${student(0)}/tp-gold-1/${student(30)}/ink`; teacher.hear(his); kids[0].hear(marks); return [{ every: hz(8), tick: built(kids[0], 0, { where: his }) }, { every: hz(8), tick: built(teacher, 30, { where: marks, stamp: `unsaved/${student(0)}/tp-gold-1` }) }]; },
  "Live screens as built: everyone every 1.5 s": (x) => screens(x),
  "Live screens as built: one opened large, 8 a second": (x) => screens(x, { open: hz(8) }),
  "Live screens as built: 30 students doing nothing": (x) => screens(x, { quiet: true }),
  "a shared board as built: the teacher writing, 30 students watching": (x) => onBoard(x, {}),
  "a shared board as built: I do, you do, everyone writing, one student's opened": (x) => onBoard(x, { writers: 30, view: true }),
  "a shared board as built: Work together, all 30 students writing, and the teacher": (x) => onBoard(x, { mode: "collab", writers: 30 }),
  "a shared board as built: Work together, 5 students writing, and the teacher": (x) => onBoard(x, { mode: "collab", writers: 5 }),
  "a shared board as built: nobody writing": (x) => onBoard(x, { teach: false }),
  "a board all 30 write on, every 1.5 s": (x) => together(x, SLOW),
  "a board all 30 write on, once a second": (x) => together(x, 1000),
  "a board all 30 write on, 4 a second": (x) => together(x, hz(4)),
  "a board 5 write on, 4 a second": (x) => together(x, hz(4), 5),
};
const names = Object.keys(SCENES);
if (process.send) process.on("message", async (name) => { process.send(await scene(name, SCENES[name])); });
else {
  say(`Each writer: ${points(pens[0]).toFixed(0)} points a second, pen down ${Math.round(pens[0].penDown * 100)}% of the time. ${SECONDS} s each.\n`);
  const left = names.filter((n) => !process.argv[2] || n.includes(process.argv[2])).map((n) => [n, names.indexOf(n)]), done = [];
  await Promise.all(Array.from({ length: 4 }, () => new Promise((ok) => {
    const next = () => { const x = left.shift(); if (!x) return ok(); const w = fork(new URL(import.meta.url).pathname); w.on("message", (r) => { done[x[1]] = r; w.kill(); next(); }); w.send(x[0]); };
    next();
  })));
  for (const r of done) if (r) say(`${r.name}\n   ${r.writes.toFixed(1)} writes/s, ${(r.written / 1000).toFixed(1)} KB/s sent, ${(r.download / 1000).toFixed(1)} KB/s downloaded in all (${r.messages.toFixed(0)} messages/s). Teacher down ${(r.teacher.down / 1000).toFixed(1)}, up ${(r.teacher.up / 1000).toFixed(1)}; each student down ${(r.student.down / 1000).toFixed(2)}, up ${(r.student.up / 1000).toFixed(2)} KB/s`);
  if (!process.argv[2]) writeFileSync(new URL("./results.json", import.meta.url), `${JSON.stringify(done, null, 1)}\n`);
  process.exit(0);
}
