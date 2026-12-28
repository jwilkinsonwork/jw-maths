// Shared boards, worked out (public/board.js; build step 5, part 4c), against today's own code in src/lesson.html. No live database here:
// live_boards.test.js has that.
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import * as board from "../public/board.js";
import { NEAR, FAR } from "../public/ink.js";
import { randomiser } from "../measure/writing.js";

const { WIDE, HIGH, rubOut, drawPaper, gridFrom, tableFrom, added, dragged, objectSVG, cleanObjects, handlesOf, layersOf, headingOf, viewLine, writingNow, sharing, stillWriting, boardsOf, pickFrom, history } = board;
const json = (x) => JSON.parse(JSON.stringify(x)), same = (a, b, about) => assert.deepEqual(json(a), json(b), about);
const page = readFileSync(new URL("../../../src/lesson.html", import.meta.url), "utf8"), home = page.indexOf("const BW = 1600");
const cut = (from, to, more = 0) => { const a = page.indexOf(from, home), b = page.indexOf(to, a + from.length); if (home < 0 || a < 0 || b < 0) throw new Error(`lesson.html has moved: ${from}`); return page.slice(a, b + more); };
const plain = (html) => html.replace(/<[^>]*>/g, "").replace(/[\u{2190}-\u{2BFF}\u{1F000}-\u{1FAFF}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim(); // today's words, without its emojis

const today = vm.createContext({ Math, Date, JSON, Object, String, Infinity, isFinite, parseFloat, PEN: { draw() {} } });
vm.runInContext(`${cut("const BW = 1600", "\n", 1)}${cut("const PAPERS =", "const css = document")}
  ${cut("function paper(ctx, kind, k)", "// ---- one board on screen")}
  const visible = ({ T, mode, members, view, nominated, me, S }) => { const cLayers = () => Object.keys(S.L).filter((n) => n.startsWith("c:")); ${cut("const out = [\"t\", ...cLayers()]", "return out;\n", 11)} };
  ${cut("const GPRESETS =", "\n", 1)}
  const gridAsk = (given, ed) => { let why = null, made = null; const f = (k) => ({ value: given[k], checked: given[k] }), p = { querySelector: () => ({ set textContent(m) { why = m; } }), remove() {} }, snap = () => {}, drawAll = () => {}, push = () => { made = ed; }, add = (k, g) => { made = g; };
    (() => { ${cut("const g = {}; [\"x0\"", "p.remove(); };")} })(); return why ? { error: why } : { grid: made }; };
  const tableAsk = (given, ed) => { let made = null; const p = { querySelector: (q) => ({ value: { "[data-r]": given.rows, "[data-c]": given.cols }[q], checked: given.head }), remove() {} }, snap = () => {}, drawAll = () => {}, push = () => { made = ed; }, add = (k, g) => { made = g; };
    (() => { ${cut("const R = Math.max(1, Math.min(12, +p.query", "p.remove(); };")} })(); return made; };
  const add = (S, kind, extra) => { const snap = () => {}, setTool = () => {}, push = () => {}; let sel; ${cut("snap(); const id = \"o\" + Date", "\n    }")} };
  const drag = (o, start, dx, dy, resize) => { ${cut("if (resize) { o.w = Math.max(120", "svg.innerHTML")} return o; };
  const words = (o) => { const { T = false, mode, nominated, bgKey, opts = {} } = o, at = {}, q = (x) => (at[x] ||= {}); const head = () => { ${cut("if (!T && nominated)", "const many = members.length > 1;")} }; head(); return [at["[data-title]"].textContent, at["[data-view]"].textContent]; };
  const line = ({ mode, members, noms, view }) => { const T = true, target = "t", v = {}, q = () => v, head = () => {}, callUp = () => {}, seeAll = () => {}, setView = () => {}, uiAsk = () => {}, opts = {}; const esc = (x) => String(x); v.querySelectorAll = () => []; v.querySelector = () => ({});
    ${cut("const nameOf = (id) =>", "const ov = document")} ${cut("function banner()", "// live thumbnails")} banner(); return v.innerHTML; };
  const state = (at, n, now) => { const act = { x: at }, S = { L: { "s:x": Array(n) } }, Date = { now: () => now }; ${cut("const tileState =", "\n", 1)} return tileState("x"); };
  Object.assign(this, { BW, BH, G, PAPERS, TPEN, SPEN, paper, objSVG, eraseIn, gridSpec, visible, GPRESETS, gridAsk, tableAsk, add, drag, words, line, state });`, today);

test("the board's size, paper, pens, sizes and ready-made grids are today's", () => {
  assert.deepEqual([WIDE, HIGH, board.BOX], [today.BW, today.BH, today.G]);
  same(board.PAPERS, today.PAPERS); same(board.TEACHER_PENS, today.TPEN); same(board.STUDENT_PENS, today.SPEN);
  same(board.SIZES, vm.runInContext(cut("[[2, \"Fine\"]", "]]", 2), today));
  same(board.GRIDS.map((g) => [g.name, [g.x0, g.x1, g.y0, g.y1, g.xs, g.ys, g.xn, g.yn]]), today.GPRESETS);
  for (const g of board.GRIDS) assert.equal(g.eq, g.x0 === g.y0 && g.x1 === g.y1);
  const form = cut("Rows <input type=\"number\"", "Heading row");
  assert.match(form, new RegExp(`ed\\.rows : ${board.START_TABLE.rows}\\b.*ed\\.cols : ${board.START_TABLE.cols}\\b.*!ed \\|\\| ed\\.head`), "and what the table's boxes start with");
  // drawn the same, line for line
  const drawn = (draw) => { const did = []; draw(new Proxy({}, { get: (_, k) => (...x) => did.push([k, ...x]), set: (_, k, v) => did.push([k, v]) })); return did; };
  for (const [kind] of [...board.PAPERS, ["another"]]) for (const k of [0.2, 1, 2.37]) same(drawn((ctx) => drawPaper(ctx, kind, k)), drawn((ctx) => today.paper(ctx, kind, k)), `${kind} at ${k}`);
});

test("the rubber takes away exactly what today's does: 3,000 made-up strokes", () => {
  const r = randomiser(4), round = (x) => Math.round(x);
  let hits = 0;
  for (let i = 0; i < 300; i++) {
    let list = Array.from({ length: 10 }, () => { let x = r() * WIDE, y = r() * HIGH; return { c: "#111", w: 4, p: Array.from({ length: 1 + Math.floor(r() * 30) }, () => [round(x += (r() - 0.5) * 60), round(y += (r() - 0.5) * 60)]).flat() }; });
    const size = board.SIZES[Math.floor(r() * 4)][0];
    for (let k = 0; k < 20; k++) { const x = round(r() * WIDE), y = round(r() * HIGH), a = rubOut(list, x, y, size), b = today.eraseIn(list, x, y, size * 3 + 14); same(a, b); if (a) { hits++; list = a; } }
  }
  assert.ok(hits > 300, String(hits));
});

const boxes = (r) => { const pick = (...x) => x[Math.floor(r() * x.length)], n = () => pick(0, 1, -1, 5, -6, 10, 20, 100, "", "x", "−4", "0.5", 0.25, -100);
  return { ...board.START_GRID, ...Object.fromEntries(["x0", "x1", "y0", "y1", "xs", "ys", "xn", "yn"].filter(() => r() < 0.3).map((k) => [k, n()])), eq: r() < 0.5, xl: pick("x", "", "Time (minutes)", " a<b & c "), yl: pick("y", "", "Cost (£)") }; };

test("coordinate grids: the same checks, words, sizes and drawing as today, for 4,000 made-up grids", () => {
  const r = randomiser(9), seen = {};
  for (let i = 0; i < 4000; i++) {
    const given = i < 6 ? { ...board.START_GRID, ...board.GRIDS[i] } : boxes(r), was = r() < 0.4 ? { id: "o1", k: "grid", x: Math.round(r() * 900), y: Math.round(r() * 500), w: 200 + Math.round(r() * 700), h: 200 + Math.round(r() * 500), ...(r() < 0.5 ? { r: 8 } : board.START_GRID) } : null;
    const a = gridFrom(given, was), b = today.gridAsk(given, was && json(was));
    same(a, b, JSON.stringify(given));
    seen[a.error ?? "made"] = (seen[a.error ?? "made"] ?? 0) + 1;
    if (a.grid) { const o = { id: "o1", k: "grid", x: 60, y: 40, w: 560, h: 560, ...a.grid }; assert.equal(objectSVG(o), today.objSVG(o, false)); }
  }
  assert.equal(Object.keys(seen).length, 6, JSON.stringify(seen)); // all five checks, and grids that were made
});

test("dots and tables, and adding, moving and resizing, are today's", () => {
  const r = randomiser(11);
  for (let i = 0; i < 500; i++) {
    const given = { rows: ["", 0, 1, 3, 12, 40, "x"][Math.floor(r() * 7)], cols: ["", 0, 1, 4, 10, 99][Math.floor(r() * 6)], head: r() < 0.5 };
    same(tableFrom(given), today.tableAsk(given)); same(tableFrom(given, { id: "o1", k: "table", x: 1, w: 300, h: 200 }), today.tableAsk(given, { id: "o1", k: "table", x: 1, w: 300, h: 200 }));
  }
  let objs = [];
  const S = { objs: [], L: {} };
  for (const [kind, more] of [["grid", { ...board.START_GRID, w: 600, h: 690 }], ["sq"], ["iso"], ["table", tableFrom(board.START_TABLE)], ["sq"], ["table", tableFrom({ rows: 5, cols: 2, head: false })]]) { objs = added(objs, kind, more, "o1"); today.add(S, kind, more); }
  same(objs, S.objs.map((o) => ({ ...o, id: "o1" })));
  assert.ok(added([], "sq")[0].id.startsWith("o"));
  for (const o of objs) assert.equal(objectSVG(o), today.objSVG(o, false));
  for (let i = 0; i < 2000; i++) {
    const o = objs[Math.floor(r() * objs.length)], dx = (r() - 0.5) * 3000, dy = (r() - 0.5) * 2000, resize = r() < 0.5, moved = dragged(o, dx, dy, resize);
    same(moved, today.drag({ ...o }, { ...o }, dx, dy, resize));
    if (moved.k !== "grid" || i % 10 === 0) assert.equal(objectSVG(moved), today.objSVG(moved, false));
  }
  // the handles: today's three, each where it is
  const t = objs.find((o) => o.k === "table"), svg = today.objSVG(t, true), at = Object.fromEntries(handlesOf(t).map((h) => [h.what, h]));
  assert.ok(svg.includes(`<circle cx="${at.edit.x}" cy="${at.edit.y}" r="${at.edit.r}"`) && svg.includes(`<circle cx="${at.delete.x}" cy="${at.delete.y}" r="${at.delete.r}"`) && svg.includes(`<rect class="sb-h" x="${at.resize.x - 16}" y="${at.resize.y - 16}" width="32"`));
  same(handlesOf(objs[1]).map((h) => h.what), ["resize", "delete"], "dots have nothing to edit");
});

test("another teacher's grids and tables are drawn, and nothing else that's put in their place", () => {
  const objs = [...added([], "grid", { ...board.START_GRID, xl: "Time" }, "o1"), ...added([], "table", tableFrom({ rows: 4, cols: 5, head: true }), "o2"), ...added([], "iso", {}, "o3")];
  for (const [i, o] of cleanObjects(json(objs)).entries()) assert.equal(objectSVG(o), objectSVG(objs[i]));
  const nasty = '"><script>alert(1)</script>';
  for (const list of [null, 5, "x", {}, [null], [5], [{ k: "constructor" }], [{ k: "image", x: 1 }]]) same(cleanObjects(list), []);
  const bad = cleanObjects([{ id: nasty, k: "table", x: nasty, y: NaN, w: 1e9, h: -5, rows: 1e9, cols: nasty }, { id: nasty, k: "grid", x0: 0, x1: 1e9, xs: 1e-9, xl: nasty }, { id: nasty, k: "sq", x: "1", w: Infinity }]);
  assert.equal(bad.length, 3);
  for (const o of bad) { const svg = objectSVG(o); assert.ok(!/<script/i.test(svg) && svg.length < 400_000, svg.slice(0, 200)); }
  assert.ok(objectSVG({ ...objs[0], xl: "<b>&", yl: nasty }).includes("&lt;b&gt;&amp;"));
});

test("undo goes back 50 steps, as today", () => {
  const h = history();
  for (let i = 0; i < 60; i++) h.add(i);
  assert.equal(h.size, 50);
  assert.deepEqual([h.back(), h.back()], [59, 58]);
  for (let i = 0; i < 48; i++) h.back();
  assert.equal(h.back(), null);
});

test("each screen shows the same people's writing, in the same order, as today: every way a board can be", () => {
  const ids = ["sa", "sb", "sc"], theirs = (n) => (n.startsWith("t:") ? "t" : n.startsWith("p:") ? n.split(":").slice(0, 2).join(":") : n), all = ["t:mo", ...ids.flatMap((id) => [`s:${id}`, `p:${id}:mo`])];
  for (const mode of ["copy", "collab"]) for (const called of [[], ["sa"], ["sb", "sc"]]) {
    const have = [...all, ...called.map((id) => `c:${id}`)], S = { L: Object.fromEntries(have.map((n) => [theirs(n), []])) }, members = ids.map((id) => ({ id })), base = { mode, members, S, me: "", view: "", nominated: false };
    for (const view of ["", ...ids]) same(layersOf(have, { teacher: true, mode, who: ids, view: view || null }).map(theirs), today.visible({ ...base, T: true, view }), `teacher ${mode} ${view} ${called}`);
    for (const me of ids) for (const up of [true, false]) {
      const L = Object.fromEntries(Object.entries(S.L).filter(([n]) => n === "t" || n[0] === "c" || n.endsWith(`:${me}`) || (mode === "collab" && n[0] === "s"))); // what the server gives them
      same(layersOf(have, { teacher: false, mode, who: ids, me, up }).map(theirs), today.visible({ ...base, T: false, S: { L }, me, nominated: up }), `${me} ${mode} ${up} ${called}`);
    }
  }
  same(layersOf(["t:b", "t:a", "p:sa:b", "s:sa"], { teacher: false, mode: "copy", me: "sa" }), ["t:a", "t:b", "p:sa:b", "s:sa"], "with two teachers, both");
});

test("the words are today's, without its emojis, but for the one that J changed (28 Dec 2026): a leader who's shown as viewing can look too", () => {
  const changed = (s) => s.replace(": only your teacher can see it.", ". The rest of the class can't see it.");
  assert.equal(headingOf({ mode: "copy" }).says, "Your teacher's writing appears here. What you write stays on your board. The rest of the class can't see it.");
  assert.equal(board.MODES.copy.choose, "What you write appears on every student's board. What each student writes stays on their own board. The rest of the class can't see it.");
  for (const mode of ["copy", "collab"]) for (const up of [true, false]) for (const bg of ["", "wedo"]) for (const title of ["", "Shares"]) {
    const { title: head, says } = headingOf({ mode, up, bg, title });
    same([head, says], today.words({ mode, nominated: up, bgKey: bg, opts: { title } }).map(plain).map(changed), JSON.stringify({ mode, up, bg }));
  }
  const members = [["sa", "Cole, Nia"], ["sb", "Ada"], ["sc", "Bo Lin"]].map(([id, name]) => ({ id, name, cls: "8X2" }));
  for (const mode of ["copy", "collab"]) for (const n of [0, 1, 2, 3]) for (const view of ["", ...members.slice(0, n).map((m) => m.id)]) for (const up of [[], ["sa"], ["sc", "sa"]].filter((x) => x.length < Math.max(1, n))) {
    const who = members.slice(0, n).concat(up.includes("sc") && n < 3 ? [members[2]] : []), is = viewLine({ mode, who, up, view: view || null }), was = today.line({ mode, members: who, noms: up, view });
    const said = plain(was.replace(/<button[\s\S]*?<\/button>/g, "")), buttons = [...was.matchAll(/<button[\s\S]*?<\/button>/g)].map((x) => plain(x[0])).filter(Boolean);
    assert.equal(is.say, said); same(is.buttons.map((b) => b.label), buttons);
  }
  assert.equal(headingOf({ teacher: true, who: [{ name: "Nia Cole", cls: "8X2" }] }).title, "Shared board with Nia Cole (8X2)");
  assert.equal(headingOf({ teacher: true, bg: "wedo", title: "Shares", who: [{ name: "Nia Cole", cls: "8X2" }] }).title, "Shares: whiteboard");
  for (const words of ["Close it and start this one", "Keep the open board", "Close it for everyone and open the whiteboard for this slide?", "Close it and open this one", "Not now", "Add them", "This board is full. Clear some writing to keep sending.", "Your board is full. Rub out or clear some writing.", "Can't reach the live server. Trying again…", "This board has ended.", "Your teacher's board is open", "your teacher's board isn't updating", "Those students aren't connected any more.", "Only students connected right now are listed.", "Choose at least one student", "What you write appears on every student's board."]) {
    assert.ok(page.includes(words), `today's page says ${words}`);
    assert.ok(JSON.stringify([board.STATUS, board.LAG, board.OPEN, board.PICK, board.MODES, board.askTo].map(function said(v) { return typeof v === "function" ? [[1, true], [{ teacher: true }], [{}], [0]].map((x) => said(v(...x))) : v && typeof v === "object" ? Object.values(v).map(said) : v; })).includes(words), `and so does the new one: ${words}`);
  }
  const code = ["board.js", "liveBoards.js"].map((f) => readFileSync(new URL(`../public/${f}`, import.meta.url), "utf8")).join("");
  assert.ok(!/[\u{2300}-\u{2BFF}\u{1F000}-\u{1FAFF}\u{FE0F}]/u.test(code), "no emojis");
});

test("a student's tile says what today's does, and that they've closed it", () => {
  for (const [at, n] of [[0, 0], [1000, 0], [5000, 2], [0, 3], [9000, 1]]) for (const now of [5500, 9100, 15_001, 60_000]) {
    const [kind, words] = today.state(at, n, now), is = writingNow({ wroteAt: at, has: n > 0 }, now);
    if (at || now >= 6000) same(is, [kind, plain(words)], `${at} ${n} ${now}`); // (0: today's clock starts in 1970)
  }
  same(writingNow({ closed: true, wroteAt: 5000, has: true }, 5100), ["closed", "closed it"]);
});

test("students writing on one board share 20 sends a second: near real time for one or two, and slower as more join in", () => {
  same([1, 2, 3, 5, 10, 20, 30].map((n) => sharing(n)), [125, 125, 150, 250, 500, 1000, 1500]);
  for (let n = 3; n <= 40; n++) { assert.ok(Math.abs((1000 / sharing(n)) * n - 20) < 0.2); assert.ok(stillWriting(sharing(n)) > sharing(n), "a slower sender still counts as writing"); }
  assert.equal(sharing(1, 250), 250, "never faster than near real time is set to be");
  assert.ok(stillWriting(NEAR) >= 1.5 * FAR);
});

test("the boards a class has open, and who can be put on one", () => {
  const now = Date.now(), here = (id, more) => [id, { "test-page-0001": { at: now - 1000, ...more } }];
  const c = { id: "c8", name: "8X2", students: [["s1", "Bo Lin"], ["s2", "Ada Bee"], ["s3", "Cy Dee"], ["s4", "Di Eff"], ["s5", "Ed Gee"]].map(([id, name]) => ({ id, name })) };
  const value = { here: Object.fromEntries([here("s1"), here("s2"), here("s3", { at: now - 300_000, gone: now - 299_000 })]), doing: Object.fromEntries(["s1", "s2", "s3"].map((id) => [id, { "test-page-0001": { at: now - (id === "s3" ? 300_000 : 1000), hidden: false, focus: true, idle: 0 } }])), blocked: { s4: { at: now - 1000 } }, boards: { b1: { by: "mo", at: 5, title: "Shares", all: true }, b2: { by: "co", at: 9 }, b3: { by: "mo", at: 12, ended: 13 } } };
  same(boardsOf(value, "mo"), [{ id: "b2", by: "co", at: 9, title: "", all: false, mine: false }, { id: "b1", by: "mo", at: 5, title: "Shares", all: true, mine: true }]);
  same(boardsOf(null, "mo"), []);
  same(pickFrom([{ c, value }], now), [{ id: "s2", name: "Ada Bee", cls: "c8", can: true }, { id: "s1", name: "Bo Lin", cls: "c8", can: true }, { id: "s4", name: "Di Eff", cls: "c8", can: false }]);
  same(pickFrom([{ c, value }], now, ["s2"]).map((s) => s.id), ["s1", "s4"], "not those who are on it already");
});
