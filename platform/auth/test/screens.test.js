// Live screens, the Grid and the notepads wall (public/liveScreens.js; build step 5, part 4b), against today's own code in
// src/lesson.html. No live database here: live_screens.test.js has that.
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { screenWriter, screenReader, viewOf, placer, marker, connecting, awayOf, gridOf, questionOf, wrongAnswers, wallOf, removedOf, WARN, DEAD, GOOD } from "../public/liveScreens.js";
import { studentsOf, cleanCheckIn } from "../public/liveClass.js";
import { inkWriter, NEAR, FAR, LONGEST_PIECE } from "../public/ink.js";
import { randomiser, scrolling } from "../measure/writing.js";

const json = (x) => JSON.parse(JSON.stringify(x)), same = (a, b, about) => assert.deepEqual(json(a), json(b), about);
const page = readFileSync(new URL("../../../src/lesson.html", import.meta.url), "utf8");
const cut = (from, to) => { const a = page.indexOf(from), b = page.indexOf(to, a); if (a < 0 || b < 0) throw new Error(`lesson.html has moved: ${from}`); return page.slice(a, b); };

// the live database, as far as one page of writing goes
function place() {
  let v = null, at = 1000;
  return {
    put(x) { at++; if (!x) return; if (x.n === undefined) v = { at, ...x }; else { assert.equal(x.id, v.id); assert.ok(!v.more?.[x.id]?.[x.n]); assert.ok(x.d.length <= LONGEST_PIECE); ((v.more ||= {})[x.id] ||= {})[x.n] = { at, d: x.d }; } },
    get: (where) => where.split("/").reduce((x, k) => x?.[k], v) ?? null,
  };
}
// a student's lesson page: where they are, their work and their whiteboard, as today's page has them
const lesson = () => ({ view: { w: 1366, h: 768, y: 0, sec: "donow", np: "", npy: 0, away: false, a: { p: [0, 2], r: 88 }, wbw: 0, wbh: 0 },
  state: { name: "Test Student", cls: "8X2", code: "secret-code-1", owner: "8X2|Test Student", sec: "donow", dn0: { v: "4" }, np: { q1: { s: [], t: "never here" } }, boards: [{ img: "data:" }], savedAt: 5 }, wb: [] });

test("whatever a student does, the teacher's copy of their screen is exactly the same: 150 made-up lessons of scrolling, answering, being marked, drawing and switching away", () => {
  let pieces = 0, wholes = 0;
  for (let seed = 1; seed <= 150; seed++) {
    const r = randomiser(seed), pick = (...x) => x[Math.floor(r() * x.length)], db = place(), is = lesson(), every = pick(NEAR, FAR), teacher = screenReader({ every: () => every });
    let t = 1e4, changed = true, sent = -1e9, drawing = null;
    const w = screenWriter({ view: () => ({ ...is.view }), work: () => is.state, board: () => is.wb, longest: 95_000, now: () => t });
    const send = (force) => { if (!force && t - sent < every) return; sent = t; const x = w.next({ changed }); changed = false; if (x) x.n === undefined ? wholes++ : pieces++; db.put(x); teacher.screen(db.get, t); if (r() < 0.3) teacher.frame(t); };
    const move = (news) => { Object.assign(is.view, news, { a: { p: [Math.floor(r() * 4), Math.floor(r() * 9)], r: Math.round(r() * 200) } }); w.moved(); send(); };
    const work = () => { w.worked(); changed = true; send(); };
    send(true);
    for (let i = 0; i < 60; i++) {
      t += Math.round(r() * 700);
      const what = r();
      if (what < 0.35) for (let k = 0, n = 1 + Math.floor(r() * 12); k < n; k++) { t += 50; move({ y: Math.max(0, is.view.y + Math.round((r() - 0.4) * 300)) }); }
      else if (what < 0.5) { is.state[`a${Math.floor(r() * 6)}`] = { v: "x".repeat(Math.floor(r() * 20)), ok: r() < 0.5 }; work(); }
      else if (what < 0.58) { is.state.sec = pick("donow", "lo1", "practice", "wb"); move({ sec: is.state.sec, y: 0 }); work(); }
      else if (what < 0.64) move({ np: is.view.np ? "" : pick("q1", "wd0-1~2"), npy: 0 });
      else if (what < 0.7 && is.view.np) move({ npy: Math.round(r() * 500) });
      else if (what < 0.75) move({ away: !is.view.away });
      else if (what < 0.82) { const fb = ((is.state.npFb ||= {})[pick("q1", "wd0-1~2")] ||= { s: [], w: [], at: 1 }); fb.s.push({ c: "#1E8E3E", w: 3, p: [1, 2, 3, 4] }); fb.at++; work(); }
      else if (what < 0.95) { // the whiteboard, as today's page keeps it: the line is in WB from its first point
        drawing = { tool: pick("pen", "eraser"), col: "#1F2A44", size: 6, pts: [[Math.round(r() * 9000) / 10, 40]] }; is.wb.push(drawing);
        for (let k = 0; k < 12; k++) { t += 16; const [x, y] = drawing.pts.at(-1); drawing.pts.push([Math.round((x + r() * 20) * 10) / 10, Math.round((y + r() * 9) * 10) / 10]); w.drawing(drawing); send(); }
        w.drawing(); drawing = null; work();
      } else if (is.wb.length) { if (r() < 0.5) is.wb.pop(); else is.wb = []; work(); }
      if (r() < 0.02) w.again();
    }
    w.moved(); changed = true; send(true);
    teacher.frame(t); teacher.hurry(t);
    const f = teacher.frame(t + 1e6), { name, cls, code, owner, np, boards, savedAt, ...work_ } = is.state;
    same(f.view, viewOf(is.view), `lesson ${seed}`); same(f.work, work_, `lesson ${seed}`);
    same(f.board.s, is.wb.map(({ pts, ...s }) => ({ ...s, p: pts.flat().map((x) => Math.round(2 * x) / 2) })), `lesson ${seed}`);
    const all = JSON.stringify([db.get("data"), db.get("more")]);
    for (const x of ["Test Student", "8X2", "secret-code-1", "never here", "data:"]) assert.ok(!all.includes(x), `${x} is never sent`);
  }
  assert.ok(pieces > wholes * 3, `${pieces} pieces, ${wholes} whole`);
});

test("scrolling is played back along the way the student went, at their speed: about 1.7 seconds behind in a thumbnail and a quarter of a second when they're opened large, on uneven wifi too", () => {
  for (const [every, behind] of [[FAR, 1640], [NEAR, 270]]) {
    let far = 0, most = 0, frames = 0, back = 0;
    for (let seed = 1; seed <= 25; seed++) {
      const r = randomiser(seed), real = scrolling(seed, 60), db = place(), is = lesson(), teacher = screenReader({ every: () => every }), arriving = [];
      let t = 0, sent = -1e9, y = 0, arrived = 0; const drawn = [];
      const w = screenWriter({ view: () => ({ ...is.view }), work: () => is.state, longest: 95_000, now: () => t });
      for (; t < 60_000; t += 10) {
        if (t % 50 === 0 && real(t) !== y) { y = is.view.y = Math.round(real(t)); w.moved(); }
        if (t - sent >= every) { const x = w.next({ changed: false }); if (x) { sent = t; arrived = Math.max(arrived, t + 20 + r() * 50); arriving.push([arrived, x]); } }
        while (arriving[0]?.[0] <= t) { db.put(arriving.shift()[1]); teacher.screen(db.get, t); }
        const f = teacher.frame(t); drawn.push(f ? f.view.y : 0);
      }
      // the lag that fits best, and how far off the path the copy ever is once it's allowed for
      for (let i = 300; i < drawn.length; i++) {
        const now = i * 10, near = Math.min(...Array.from({ length: 17 }, (_, k) => Math.abs(real(Math.max(0, now - behind + (k - 8) * 10)) - drawn[i])));
        frames++; most = Math.max(most, near); if (near > 40) far++;
      }
      for (const m of real.moves) { // it never goes past where they stopped, or the wrong way
        const dir = Math.sign(m.d), end = m.y + m.d; if (Math.abs(m.d) < 60 || m.t + m.ms + behind + 400 > 60_000) continue;
        for (let k = Math.floor(m.t / 10); k < (m.t + m.ms + behind + 200) / 10; k++) if ((drawn[k] - end) * dir > 2 || (drawn[k + 1] - drawn[k]) * dir < -2) back++;
      }
    }
    assert.equal(back, 0, "never past it, or backwards");
    assert.ok(far / frames < 0.01, `${every}: ${far} of ${frames} frames more than 40 px off, ${Math.round(most)} at most`);
  }
});

test("scrolling and writing stay together: a line drawn after a scroll is seen after it, never before", () => {
  const db = place(), teacher = screenReader(), is = lesson(); let t = 0;
  const w = screenWriter({ view: () => ({ ...is.view }), work: () => is.state, board: () => is.wb, longest: 95_000, now: () => t });
  db.put(w.next()); teacher.screen(db.get, t);
  for (t = 200; t <= 600; t += 50) { is.view.y = t; w.moved(); }
  const line = { tool: "pen", col: "#1F2A44", size: 6, pts: [[10, 10]] }; is.wb.push(line);
  for (t = 700; t <= 1300; t += 20) { line.pts.push([t / 10, 20]); w.drawing(line); }
  is.view.sec = "practice"; t = 1400; w.moved();
  t = 1500; db.put(w.next({ changed: false })); teacher.screen(db.get, t);
  const seen = []; for (let at = t; at < 3600; at += 10) { const f = teacher.frame(at); seen.push([f.view.y, f.board.line?.p.length ?? 0, f.view.sec]); }
  const first = (test) => seen.findIndex(test);
  assert.ok(first(([y]) => y > 200) < first(([y]) => y === 600), "it moves gradually"); assert.ok(first(([y]) => y === 600) < first(([, n]) => n > 0)); assert.ok(first(([, n]) => n === 62) < first(([, , s]) => s === "practice"));
  assert.ok(Math.abs((first(([, , s]) => s === "practice") - first(([y]) => y === 600)) * 10 - 800) <= 20, "as far apart as they were");
});

test("a page that has been tampered with can't harm the teacher's: numbers are kept within reason, and nonsense is left out", () => {
  same(viewOf({ w: 1e9, h: -5, y: "12", sec: { x: 1 }, np: 7, npy: NaN, away: "yes", a: { p: Array(99).fill(1e9), r: "x" }, wbw: 1e9 }),
    { w: 8000, h: 200, y: 0, sec: "", np: "", npy: 0, away: false, wbw: 4000, wbh: 0, a: { p: [5000, 5000, 5000, 5000], r: 0, y: 0 } });
  same(viewOf({ a: { p: "no" } }).a, null);
  const db = place(), teacher = screenReader(), w = inkWriter({ now: () => 0 });
  db.put(w.next(() => ({ s: [], w: 1e12, __proto__x: 1, ":__proto__": { bad: 1 }, "~s __proto__": [], "~nospace": 1, y: "x" }))); teacher.screen(db.get, 0);
  const f = teacher.frame(1e6);
  assert.equal(f.view.w, 8000); assert.equal(f.view.y, 0); assert.equal({}.bad, undefined); assert.ok(f.work);
  db.put({ id: "abcd", data: "!!!" }); teacher.screen(db.get, 1); assert.equal(teacher.frame(1e6).view.w, 8000, "what was there before stays");
});

test("too much to send live: where they are still goes, and what they last saved is shown with it. It's tried again after a while", () => {
  const db = place(), teacher = screenReader(), is = lesson(); let t = 0;
  is.state.draw = "x".repeat(96_000);
  const w = screenWriter({ view: () => ({ ...is.view }), work: () => is.state, longest: 95_000, now: () => t });
  db.put(w.next()); teacher.screen(db.get, t);
  assert.ok(w.long && teacher.long); same(teacher.frame(9e5).work, {});
  teacher.saved({ savedAt: "then", work: { sec: "donow", dn0: { v: "3" }, np: { q1: { s: [], t: "hello" } } } });
  let f = teacher.frame(9e5);
  same([f.work, f.pads, f.saved, f.view.sec], [{ sec: "donow", dn0: { v: "3" } }, { q1: { s: [], t: "hello", set: null } }, "then", "donow"]);
  is.view.y = 300; t = 2000; w.moved(); db.put(w.next({ changed: true })); teacher.screen(db.get, t);
  f = teacher.frame(9e5 + 5000); assert.equal(f.view.y, 300); assert.equal(f.saved, "then");
  delete is.state.draw; t = 20_000; w.worked(); db.put(w.next({ changed: true })); teacher.screen(db.get, t); teacher.hurry(t);
  f = teacher.frame(9e6); assert.equal(teacher.long, false); same(f.work.dn0, { v: "4" }); assert.equal(f.saved, null);
});

test("the work is the same object until something in it changes, so the lesson is drawn again only when it has to be", () => {
  const db = place(), teacher = screenReader(), is = lesson(); let t = 0;
  const w = screenWriter({ view: () => ({ ...is.view }), work: () => is.state, longest: 95_000, now: () => t }), go = (changed) => { t += 1500; db.put(w.next({ changed })); teacher.screen(db.get, t); return teacher.frame(t + 1e5); };
  const a = go(true); is.view.y = 90; w.moved(); const b = go(false); is.state.savedAt = 9; w.worked(); const c = go(true); is.state.dn0 = { v: "5" }; w.worked(); const d = go(true);
  assert.equal(b.view.y, 90); assert.equal(a.work, b.work); assert.equal(b.work, c.work); assert.notEqual(c.work, d.work); same(d.work.dn0, { v: "5" });
});

test("the copy lines up with what's at the top of the student's screen, and takes up a difference gradually", () => {
  const at = placer(), tops = { 1: 500, 2: 940 }, topOf = ([i]) => tops[i] ?? null, view = (y, i, r) => ({ y, a: { p: [i], r, y } });
  assert.equal(at(view(450, 1, 50), topOf, 0), -450, "the same height on both: just how far they've scrolled");
  const next = view(880, 2, 40); // here the student's page is 20 longer than the copy
  assert.equal(940 + at(next, topOf, 1000), 60); const mid = 940 + at(next, topOf, 1125); assert.ok(mid < 60 && mid > 40); assert.equal(940 + at(next, topOf, 1300), 40);
  assert.equal(at({ y: 900, a: null }, topOf, 1400), -920, "a notepad is open: as it was"); assert.equal(at({ y: 900, a: { p: [9], r: 1, y: 900 } }, topOf, 1500), -920, "that part isn't in the copy");
  assert.equal(at(view(0, 1, 500), topOf, 1600, true), 0);
});

test("Catching up after 4 seconds, Not responding after 8, and 3 good updates to clear: the same as today's code, with J's times", () => {
  assert.deepEqual([WARN, DEAD, GOOD], [4000, 8000, 3]);
  for (let seed = 1; seed <= 200; seed++) {
    const r = randomiser(seed), m = marker(); let now = 0, theirs = 0, checked = 0;
    const today = vm.runInNewContext(`${cut("function liveStale(show) {", "\n}\n")}\n}\nliveStale(show)`, { show: (id, lv) => { theirs = lv; }, performance: { now: () => now }, LIVE_TUNE: { warnMs: 4000, deadMs: 8000, recoverN: 3 } });
    let quiet = 0;
    for (; now < 120_000; now += 250) {
      if (now % 1500 === 0) { if (quiet > 0) quiet -= 1500; else if (r() < 0.12) quiet = r() * 14_000; else { m.heard(now); today.fresh("a"); } }
      m.tick(now); today.tick();
      assert.equal(m.level, theirs, `${seed} at ${now}`); checked += theirs ? 1 : 0;
    }
    assert.ok(seed > 5 || checked);
  }
  const m = marker(); m.heard(0); assert.equal(m.tick(3900), 0); assert.equal(m.tick(4100), 1); assert.equal(m.tick(8100), 2); assert.equal(m.tick(8200, true), 0, "their lesson is on a hidden tab"); assert.equal(m.tick(60_000, true), 0); assert.equal(m.tick(63_000), 0); assert.equal(m.tick(65_000), 1);
  assert.equal(marker().tick(1e6), 0, "nothing until the first word from them");
});

// a class, as studentsOf() gives it, and as today's page has it
const NAMES = ["Ana Pretend", "Ben Pretend", "Cal Pretend", "Dee Pretend", "Eve Pretend", "Fay Pretend", "Gus Pretend", "Hal Pretend"];
function classes(seed) {
  const r = randomiser(seed), now = 1e9, LESSON = ["dn0", "dn1", "wd0-0", "a0", "mc0-0", "tp-gold-0", "tp-gold-1", "tp-gold-2", "exA0", "exA1"], value = { here: {}, doing: {}, blocked: {} }, RTT = {};
  const students = NAMES.map((name, i) => ({ id: `s0000000${i}`, name }));
  for (const { id, name } of students) {
    if (r() < 0.1) continue;
    const ks = LESSON.filter((k) => !/^tp/.test(k) || r() < 0.8), code = () => Math.floor(r() * 6), g = ks.map(code).join(""), gw = ks.map(() => (r() < 0.5 ? 0 : Math.floor(r() * 10))).join("");
    const at = now - Math.floor(r() * 30_000), left = r() < 0.1 ? at + 500 : 0, p = { vis: r() < 0.1 ? "hidden" : "visible", focus: r() < 0.9, idle: 0, sec: "Practice", r: "", w: "", vq: r() < 0.7 ? `${ks[Math.floor(r() * ks.length)]}${r() < 0.3 ? "~2" : ""}` : "", ...(r() < 0.9 ? { rk: ks.join(","), g, gw } : {}), help: r() < 0.2 ? { q: "Q1", at: now - 500 } : null };
    value.here[id] = { page: { at, ...(left ? { gone: left } : {}) } }; value.doing[id] = { page: { ...cleanCheckIn(p), at } };
    RTT[id] = { ...p, name, cls: "8X2", at, gone: left, pt: at };
  }
  return { now, value, RTT, list: studentsOf({ id: "c", students }, value, now) };
}
// today's Grid, drawn by today's code
function today({ now, RTT, sort = "name", col = "", answers = {} }) {
  let html = "", side = "", groups = null;
  const ctx = { RTT: { p: RTT }, RT: { now: () => now, root: () => "x", once: async (p) => { const a = answers[p.split("/").at(-1)]; return a ? JSON.stringify(a) : null; } }, LIVE_IDLE: 90, HIDDEN_GRACE: 180000, QLABEL: {}, QTEXT: {},
    esc: (s) => String(s), document: { createElement: () => ({ querySelectorAll: () => [], textContent: "" }) }, TAGUI: { mount: (box, x) => { groups = x.groups; } }, alive: true, view: "grid", focus: "", gsort: sort, gcol: col, show() {}, anbOpen() {},
    gt: { set innerHTML(x) { html = x; }, querySelectorAll: () => [] }, side: { set innerHTML(x) { side = x; }, querySelectorAll: () => [], querySelector: () => ({ set innerHTML(x) { groups = []; } }) }, ids: () => Object.keys(RTT).sort((a, b) => RTT[a].name.localeCompare(RTT[b].name)) };
  vm.createContext(ctx);
  const run = vm.runInContext(`${cut("const rtIdle = ", "const HIDDEN_GRACE")}\n${cut("const rtStatus = ", "\n")}\n${cut("const gSec = (k) => {", "function anbClean(h)")}\n({ drawGrid, gPanel })`, ctx);
  return { run, html: () => html, side: () => side, groups: () => groups };
}

test("the Grid: 400 made-up classes come out as today's code draws them: the order, colours, wrong tries, who's on what, % right and Reteach", () => {
  let flags = 0, olds = 0;
  for (let seed = 1; seed <= 400; seed++) {
    const c = classes(seed), sort = ["name", "red", "far"][seed % 3], was = today({ ...c, sort }), g = gridOf(c.list, { sort });
    was.run.drawGrid();
    const html = was.html(), body = html.split("<tbody>")[1]?.split("</tbody>")[0] ?? "";
    if (!c.list.length || !g.questions.length) { assert.match(html, /gv-none/); continue; }
    same([...html.matchAll(/data-gk="([^"]*)"/g)].map((m) => m[1]), g.questions, `${seed}: the questions`);
    const rows = body.split("<tr ").slice(1).map((row) => ({ id: row.match(/data-gu="([^"]*)"/)[1], hand: row.includes("✋"), old: row.includes("older page"), cells: [...row.matchAll(/class="gv-c k(\d)([^"]*)"><span>([^<]*)</g)].map(([, code, more, n]) => [Number(code), n, more.includes("now")]) }));
    same(rows, g.rows.map((r) => ({ id: r.student.id, hand: !!r.student.help, old: r.old, cells: r.cells.map(([code, , n], i) => [code, code === 4 ? "…" : n ? String(n) : "", i === r.now]) })), `${seed}: the rows`);
    same([...html.split("<tfoot>")[1].matchAll(/<b>([^<]*)<\/b>(<small>Reteach\?)?/g)].map((m) => [m[1], !!m[2]]), g.foot.map((f) => [f.right === null ? "–" : `${f.right}%`, f.reteach]), `${seed}: the bottom row`);
    flags += g.foot.filter((f) => f.reteach).length; olds += g.rows.filter((r) => r.old).length;
  }
  assert.ok(flags > 50 && olds > 50);
});

test("one question in the Grid: the bars, who's still wrong, and their wrong answers grouped, as today's code has them", async () => {
  let grouped = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const c = classes(seed), r = randomiser(seed + 999);
    for (const k of gridOf(c.list).questions) {
      const answers = {};
      for (const s of c.list) if (r() < 0.9) answers[s.id] = { [k]: r() < 0.9 ? { a: [" 12", "1 2", "x = 4", "X=4", "7", ""][Math.floor(r() * 6)] } : null };
      const was = today({ ...c, col: k, answers }), q = questionOf(k, c.list);
      await was.run.gPanel();
      same([...was.side().matchAll(/<div><b>([^<]*)<\/b><i class="k(\d)"[^>]*><\/i>(\d+)<\/div>/g)].map((m) => [m[1], Number(m[2]), Number(m[3])]), q.bars.map((b) => [b.say, b.code, b.n]), `${seed}: the bars`);
      same([...was.side().matchAll(/<li>.*?data-gu="([^"]*)"/g)].map((m) => m[1]), q.wrong.map((s) => s.id), `${seed}: still wrong`);
      const mine = wrongAnswers(k, q.wrong, answers);
      same((was.groups() ?? []).map((x) => [x.a, x.who.map((w) => w.name)]), mine.map((x) => [x.answer, x.students.map((s) => s.name)]), `${seed}: the wrong answers`);
      grouped += mine.filter((x) => x.students.length > 1).length;
    }
  }
  assert.ok(grouped > 10);
});

test("a student who's Live blocked is in the Grid with nothing in their row, and isn't told their page is old", () => {
  const list = studentsOf({ id: "c", students: [{ id: "s1", name: "Ana Pretend" }, { id: "s2", name: "Ben Pretend" }] }, { here: { s1: { p: { at: 5 } } }, doing: { s1: { p: { ...cleanCheckIn({ vis: "visible", focus: true, rk: "dn0", g: "1", gw: "0", np: {} }), at: 5 } } }, blocked: { s2: { at: 5 } } }, 1000);
  const g = gridOf(list);
  same(g.rows.map((r) => [r.student.name, r.student.label, r.old, r.cells]), [["Ana Pretend", "Working", false, [[1, 0, 0]]], ["Ben Pretend", "Live blocked", false, [[0, 0, 0]]]]);
  same([list[0].page, list[1].page ?? null], ["p", null]);
});

test("the notepads wall: each student's latest, by name, new ones marked for 20 seconds, 60 at most, and what's been rubbed out counted", () => {
  const s = (name, more) => ({ name, blocked: false, npl: null, ...more }), now = 1e6;
  same(wallOf([s("Cal", { npl: { k: "q2", at: now - 19_000 } }), s("Ana", { npl: { k: "q1", at: now - 21_000 } }), s("Ben"), s("Dee", { blocked: true })], now).map((x) => [x.student.name, x.place, x.at, x.fresh]),
    [["Ana", "q1", now - 21_000, false], ["Cal", "q2", now - 19_000, true], ["Dee", null, null, false]]);
  assert.equal(wallOf(Array.from({ length: 70 }, (_, i) => s(`N${i}`, { npl: { k: "q", at: 1 } })), now).length, 60);
  same([removedOf({ gone: [{ s: [] }, { t: "x" }] }), removedOf({}), removedOf(null)], [{ times: 2, typed: true }, { times: 0, typed: false }, { times: 0, typed: false }]);
});

test("the connecting bar and the words over a student who's away: today's, word for word", () => {
  const say = (x) => connecting({ since: 0, now: 1000, listed: true, ...x }).say, three = [1, 2, 3];
  assert.equal(say({ listed: false }), "Finding who's in the lesson…"); assert.equal(say({ students: three, got: 1 }), "Loading students' screens: 1 of 3"); assert.equal(say({ students: three, got: 3 }), "Connected: 3 screens"); assert.equal(say({ students: [1], got: 1 }), "Connected: 1 screen");
  assert.equal(say({}), "Connected: no students have joined yet"); assert.equal(say({ listed: false, now: 6000 }), "Connected: no students have joined yet"); assert.equal(say({ students: three, got: 1, now: 26_000 }), "Connected");
  for (const x of ["Finding who's in the lesson…", "Loading students' screens: ${got} of ${list.length}", "Connected: no students have joined yet", "isn't connected to the lesson right now.", "isn't on the lesson right now: they've switched to another tab or window."]) assert.ok(page.includes(x), x);
  const who = (status, away) => awayOf({ name: "Ana", status }, { view: { away } });
  assert.equal(who("ok", false), ""); assert.equal(who("idle", false), ""); assert.equal(who("gone", false), "Ana isn't connected to the lesson right now."); assert.equal(who("ok", true), "Ana isn't on the lesson right now: they've switched to another tab or window."); assert.equal(who("away"), who("ok", true)); assert.match(who("blocked"), /last saved work/);
});
