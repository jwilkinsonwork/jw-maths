// Saved boards as they're drawn, students' work on the board and the class's answers (build step 5, part 4d), worked out against today's own code in
// src/lesson.html. No live database here: live_saved.test.js has that. J's answers of 28 Dec 2026: platform/DECISIONS.md, "Decided for part 4".
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { keepBoard, ownScene, savedScene, boardSVG, bookBoards, KEEP, SAVING } from "../public/savedBoards.js";
import { showWork, PENS, NO_QUESTION, WRONGS } from "../public/showWork.js";
import { same as sameAnswer, weDo, workingOf, votes, verdict, TRIES, TRY_AGAIN } from "../public/classAnswers.js";
import { objectSVG, drawPaper, PAPERS, WIDE, HIGH } from "../public/board.js";
import { packInk } from "../public/ink.js";
import { randomiser, writing, PEN } from "../measure/writing.js";

const json = (x) => JSON.parse(JSON.stringify(x)), same = (a, b, about) => assert.deepEqual(json(a), json(b), about);
const lesson = readFileSync(new URL("../../../src/lesson.html", import.meta.url), "utf8");
const cut = (from, to, more = 0, after = 0) => { const a = lesson.indexOf(from, after), b = lesson.indexOf(to, a + from.length); if (a < 0 || b < 0) throw new Error(`lesson.html has moved: ${from}`); return lesson.slice(a, b + more); };

// ---------- boards that are kept ----------

const line = (x, more = {}) => ({ c: "#111111", w: 4, p: [x, 10, x + 20, 30, x + 40, 12], ...more });
test("a student's own boards: the last 8, the newest last, the same one replaced, and one with nothing left on it goes", () => {
  let list; const copy = (id, x = 1) => ({ id, at: x, title: "", slide: "", ink: packInk({ s: [line(x)] }) });
  assert.equal(KEEP, Number(/state\.boards = list\.slice\(-(\d+)\)/.exec(lesson)[1]));
  for (let i = 0; i < 10; i++) list = keepBoard(list, copy(`b${i}`)); same(list.map((b) => b.id), ["b2", "b3", "b4", "b5", "b6", "b7", "b8", "b9"]);
  list = keepBoard(list, copy("b5", 2)); same([list.length, list.at(-1).id, list.at(-1).at], [8, "b5", 2]);
  const none = { id: "b5", at: 3, title: "", slide: "", ink: null }; same(keepBoard(list, none).map((b) => b.id), ["b2", "b3", "b4", "b6", "b7", "b8", "b9"]);
  assert.equal(keepBoard(list, { ...none, id: "new" }), list, "nothing to keep: the same list, so there's nothing to save"); assert.equal(keepBoard(undefined, none), undefined);
});

test("drawn in the book as lines, the same as today's pen draws them, with ink that varies, and nothing in it that could run", () => {
  const r = randomiser(3), many = Array.from({ length: 200 }, (_, i) => { let x = r() * WIDE, y = r() * HIGH; const n = 1 + Math.floor(r() * 12), p = Array.from({ length: n }, () => [x += Math.round((r() - 0.5) * 80) / 2, y += Math.round((r() - 0.5) * 80) / 2].map((v) => Math.round(v * 2) / 2)).flat(); [x, y] = p.slice(-2); return { c: "#1D2C7A", w: 1 + (i % 9), p, ...(i % 2 ? { q: Array.from({ length: n }, () => 8 + Math.floor(r() * 3) * 6) } : {}) }; });
  const real = [...writing(6, { seed: 5 }).page?.s ?? []];
  for (const s of [...many, ...real]) {
    const did = []; let at = ""; const w = {};
    PEN.draw({ set strokeStyle(c) { w.c = c; }, set lineWidth(x) { w.w = x; }, set lineCap(_) {}, set lineJoin(_) {}, beginPath() { did.push({ ...w, d: [] }); }, moveTo(...a) { at = a; did.at(-1).d.push(...a); }, lineTo(...a) { did.at(-1).d.push(...a); }, quadraticCurveTo(...a) { did.at(-1).d.push(...a); }, stroke() {} }, s, 1);
    const svg = boardSVG({ layers: [{ s: [s] }], paper: "plain", objs: [] }).split('stroke-linejoin="round">')[1], mine = [...svg.matchAll(/<path d="([^"]*)" stroke="([^"]*)" stroke-width="([^"]*)"\/>/g)].map(([, d, c, width]) => ({ c, w: Number(width), d: d.replace(/l0\.1 0/, () => `L${Number(d.slice(1).split(/[ l]/)[0]) + 0.1} ${d.split(" ")[1].split("l")[0]}`).match(/-?\d+(\.\d+)?/g).map(Number) }));
    assert.equal(mine.length, did.length); assert.ok(at);
    mine.forEach((m, i) => { assert.equal(m.c, did[i].c); assert.ok(Math.abs(m.w - did[i].w) < 0.006); assert.equal(m.d.length, did[i].d.length); m.d.forEach((v, j) => assert.ok(Math.abs(v - did[i].d[j]) < 0.011, `${v} ${did[i].d[j]}`)); });
  }
  // the paper, line for line and dot for dot, as the board on the screen has it
  for (const [kind] of PAPERS) {
    const did = { lines: 0, dots: 0 }; let from; drawPaper(new Proxy({}, { get: (_, k) => (...a) => { if (k === "moveTo") from = a; if (k === "lineTo" && from) did.lines++; if (k === "arc") did.dots++; }, set: () => true }), kind, 1);
    const svg = boardSVG({ layers: [], paper: kind, objs: [] }); assert.deepEqual([(svg.match(/<line /g) || []).length, (svg.match(/<circle /g) || []).length], [did.lines, did.dots], kind);
  }
  const bad = ownScene({ ink: packInk({ s: [line(1, { c: '"/><script>alert(1)</script>' })], objs: [{ id: '"><img onerror=x>', k: "table", x: 1, y: 1, w: 300, h: 200, rows: 2, cols: 2 }], paper: { is: "<b>", at: 1 } }) });
  const safe = boardSVG(bad, { label: '"><script>' }); assert.doesNotMatch(safe, /<script|<b>|<img/); assert.match(safe, /data-id="[^"<>]*"/);
  const table = { id: "o1", k: "table", x: 60, y: 60, w: 300, h: 200, rows: 2, cols: 2, head: true }, sc = ownScene({ ink: packInk({ s: [line(5)], objs: [table], paper: { is: "dots", at: 1 } }) }), svg = boardSVG(sc, { behind: "<g data-slide></g>", label: "Shares" });
  assert.ok(svg.indexOf("<rect") < svg.indexOf("data-slide") && svg.indexOf("data-slide") < svg.indexOf(objectSVG(table)) && svg.indexOf(objectSVG(table)) < svg.indexOf("<path")); assert.match(svg, /aria-label="Shares"/);
  assert.equal(ownScene({ id: "old", at: 1, img: "data:image/png;base64,x" }), null, "today's are pictures: show them as they are"); assert.equal(ownScene({ ink: "broken" }).layers.length, 0);
  const got = savedScene({ board: { id: "x" }, layers: [packInk({ s: [line(1)], paper: { is: "lined", at: 5 } }), packInk({ s: [], paper: { is: "iso", at: 9 } }), "broken", packInk({ s: [line(2)] })] });
  same([got.board.id, got.paper, got.layers.map((l) => l.s)], ["x", "iso", [[line(1)], [], [line(2)]]]);
});

test("in the book: a student's own copy with the teacher's saved board beside it, under the part of the lesson it was in", () => {
  const own = [{ id: "aa", at: 200, title: "L.O.2 · Shares", slide: "", ink: "x" }, { id: "bb", at: 100, title: "Whiteboard", slide: "", ink: "x" }], saved = [{ id: "s1", board: "aa", at: new Date(190).toISOString(), title: "L.O.2 · Shares", slide: "wedo2" }, { id: "s2", board: "cc", at: new Date(150).toISOString(), title: null, slide: null }];
  same(bookBoards(own, saved).map((b) => [b.id, b.part, b.title, !!b.own, b.saved?.id ?? null]), [["bb", 0, "Whiteboard", true, null], ["cc", 0, "", false, "s2"], ["aa", 2, "Shares", true, "s1"]]);
  same(bookBoards(undefined), []);
  const text = JSON.stringify(SAVING) + SAVING.who("8X2") + JSON.stringify(SAVING.ask("8X2")); assert.doesNotMatch(text, /\p{Extended_Pictographic}/u);
});

// ---------- students' work on the board ----------

// today's anbOpen, up to where it draws: which pieces there are, their order, and choosing two of them
const start = lesson.indexOf("async function anbOpen("), anb = (a, b) => cut(a, b, 0, start);
const todays = ({ k, students, screens, first, random }) => vm.runInNewContext(`(() => { ${cut("function gRow(u) {", "\n  }", 4)}
  const base = String(k).split("~")[0], Q = null; ${anb("const padOf = ", "const ov = document.createElement")} return { P, st, grp, pickTwo }; })()`, {
  k, startU: first, Math: Object.assign(Object.create(Math), { random, floor: Math.floor, max: Math.max }), Object, String, Set, ccToast() {}, anbClean: (x) => x, ids: () => students.map((s) => s.id),
  RTT: { p: Object.fromEntries(students.map((s) => [s.id, s])) }, W: Object.fromEntries(Object.entries(screens).filter(([, f]) => f).map(([id, f]) => [id, { pads: f.pads, st: f.work }])) });
const pads = (r, k) => { const x = r(); return x < 0.4 ? {} : x < 0.6 ? { [k]: { s: [line(1)], t: "" } } : x < 0.75 ? { [`${k}~2`]: { s: [], t: "typed" } } : x < 0.9 ? { [k]: { s: [], t: "" } } : { other: { s: [line(1)] } }; };
const work = (r, k) => { const x = r(); return x < 0.3 ? {} : { ...(x < 0.8 ? { [k]: { q: `q${Math.floor(r() * 2)}` } } : {}), ...(x > 0.6 ? { [`${k}~2`]: { q: "q2" } } : {}), ...(x > 0.9 ? { npSet: { h: 1 } } : {}) }; };
test("which pieces of work there are, their numbers and order, whose question goes with each, and the two that are chosen: today's code, on 1,500 made-up classes", () => {
  const r = randomiser(8), many = { pieces: 0, two: 0 };
  for (let i = 0; i < 1500; i++) {
    const K = "dn1", asked = r() < 0.2 ? "dn1~2" : K, students = Array.from({ length: Math.floor(r() * 9) }, (_, i) => ({ id: `st${i}`, name: `Student Name ${i}`, cls: "c", rk: r() < 0.1 ? "" : `z1,${K}`, g: `0${Math.floor(r() * 6)}`, gw: "00" }));
    const screens = Object.fromEntries(students.map((s) => [s.id, r() < 0.1 ? null : { pads: pads(r, K), work: work(r, K) }])), first = students.length && r() < 0.3 ? students[0].id : null, seed = 1000 + i;
    const was = todays({ k: asked, students, screens, first: first ?? undefined, random: randomiser(seed) }), W = showWork({ k: asked, students, screens, first, clean: (x) => x, random: randomiser(seed) });
    const pieces = W.is.groups.flatMap((g, _, all) => g.pieces.map((x) => ({ i: x.i, n: Number(x.label.slice(8)), working: x.working, g: ["Still wrong", "Waiting for marking", "Right"].indexOf(g.say), all }))).sort((a, b) => a.i - b.i);
    same(pieces.map(({ n, working, g }) => [n, working, g]), was.P.map((x) => [x.n, !!x.pad, was.grp(x)]), `class ${i}`); many.pieces += pieces.length;
    const card = () => W.is.cards.map((c) => c.i); assert.equal(W.is.choosing, was.st.drawer); if (pieces.length) assert.deepEqual(card(), [was.st.cur]);
    for (let j = 0; j < pieces.length; j++) { W.put("one", j); assert.equal(W.is.question?.html ?? "", was.P[j].q || ((q) => (q.length === 1 ? q[0] : ""))([...new Set(was.P.map((x) => x.q).filter(Boolean))])); same(W.is.cards[0].pad, was.P[j].pad); W.name(j, true); assert.equal(W.is.cards[0].name, students.find((s) => s.id === was.P[j].u).name, "the right name on the right piece"); }
    W.mode("two"); assert.deepEqual(card(), [was.st.A, was.st.B].map((x) => (x < 0 ? -1 : x))); assert.equal(W.is.kind, was.st.rnd);
    for (const kind of ["ww", "rr", "rw", "ww"]) { const can = was.pickTwo(kind); assert.equal(W.shuffle(kind) === null, can); assert.deepEqual(card(), [was.st.A, was.st.B]); if (can) many.two++; }
  }
  assert.ok(many.pieces > 4000 && many.two > 1000, JSON.stringify(many));
});

const kids = [["a", 3, "7"], ["b", 3, " 7 "], ["c", 3, "9"], ["d", 1, "8"], ["e", 2, "8"], ["f", 4, "seven"]].map(([id, code, a]) => ({ s: { id, name: `Name ${id}`, cls: "c", rk: "dn1", g: String(code), gw: "0" }, a }));
const students = kids.map((x) => x.s), answers = Object.fromEntries(kids.map((x) => [x.s.id, { dn1: { a: x.a } }])), pad = { s: [line(1)], t: "" };
const make = (more = {}) => showWork({ k: "dn1", students, answers, screens: { a: { pads: { dn1: pad }, work: { dn1: { q: "<b>Q</b>" } } }, d: { pads: { dn1: pad }, work: { dn1: { q: "<b>Q</b>" } } } }, clean: (x) => x, random: randomiser(2), ...more });
const all = (W) => W.is.groups.flatMap((g) => g.pieces);

test("no name shows until the teacher presses Show name on that piece, and it's hidden again for the next piece, and when they come back to it", () => {
  const W = make(), card = () => W.is.cards[0]; assert.equal(card().name, null); assert.match(card().label, /^Student \d$/); assert.doesNotMatch(JSON.stringify(W.is), /Name [a-f]/);
  W.name(card().i, true); assert.match(card().name, /^Name /); W.name(card().i, false); assert.equal(card().name, null);
  W.name(card().i, true); W.step(1); assert.equal(card().name, null); W.step(-1); assert.equal(card().name, null, "and back");
  W.mode("two"); const [a, b] = W.is.cards; W.name(a.i, true); assert.deepEqual([!!W.is.cards[0].name, W.is.cards[1].name], [true, null], "one piece, not both");
  W.choose(true); assert.ok(W.is.cards[0].name, "opening Choose work changes nothing on the board"); W.put("B", b.i === 0 ? 1 : 0); assert.equal(W.is.cards[0].name, null); W.name(a.i, true); W.shuffle("ww"); assert.ok(W.is.cards.every((c) => c.name === null)); W.name(W.is.cards[0].i, true); W.mode("one"); W.mode("two"); assert.ok(W.is.cards.every((c) => c.name === null));
  assert.doesNotMatch(JSON.stringify(make().is), /Name [a-f]/, "next time");
});

test("two pieces: right next to wrong, two right or two wrong, with working first, never the same two again when there are others, and today's words when it can't", () => {
  const codes = Object.fromEntries(kids.map(({ s }) => [s.id, Number(s.g)])), W = make(), label = (i) => all(W).find((x) => x.i === i), g = (i) => W.is.groups.find((x) => x.pieces.some((y) => y.i === i)).say; W.mode("two");
  for (let i = 0; i < 200; i++) {
    assert.equal(W.shuffle("rw"), null); const both = W.is.cards.map((c) => c.i); same(both.map(g).sort(), ["Right", "Still wrong"]); assert.ok(both.every((x) => label(x).working), "the ones with working");
    const last = new Set(); assert.equal(W.shuffle("ww"), null); W.is.cards.forEach((c) => last.add(c.i)); assert.equal(last.size, 2); assert.ok(W.is.cards.every((c) => g(c.i) === "Still wrong")); W.shuffle("ww"); assert.ok(!W.is.cards.every((c) => last.has(c.i)), "another two");
    assert.equal(W.shuffle("rr"), null); assert.ok(W.is.cards.every((c) => g(c.i) === "Right"));
  }
  assert.ok(codes); const few = make({ students: students.slice(0, 1) }), words = lesson.slice(start, lesson.indexOf("[data-anbme]", start));
  for (const kind of ["rr", "ww", "rw"]) assert.ok(words.includes(few.shuffle(kind)), few.shuffle(kind));
  few.mode("two"); same(few.is.cards.map((c) => c.say), ["", "Choose a piece of work from Choose work."]);
  // and the rest of the words are today's, but for Student in place of Pupil
  const have = (x) => assert.ok(words.replaceAll("Pupil", "Student").includes(x), x);
  for (const x of [WRONGS.title, WRONGS.ask, WRONGS.none, "Choose a piece of work from", "No written working for this question.", "No answer or working yet.", "Nobody has answered this question yet.", "Numbers aren't in register order.", "A and B had different numbers", "Still wrong", "Waiting for marking"]) have(x);
  assert.ok(lesson.includes(NO_QUESTION)); assert.doesNotMatch(JSON.stringify(W.is) + JSON.stringify(few.is), /[Pp]upil/);
});

test("the question, the wrong answers, the pens, and coming in from one student", () => {
  const W = make(); same(W.is.question, { html: "<b>Q</b>" }); W.mode("wrong"); same(W.is.wrong, [{ answer: "7", n: 2, wide: 100 }, { answer: "9", n: 1, wide: 50 }]); same(W.is.cards, []);
  const differ = make({ screens: { a: { pads: { dn1: pad }, work: { dn1: { q: "one" } } }, d: { pads: { dn1: pad }, work: { dn1: { q: "two" } } } } }); differ.mode("two"); differ.put("A", 0); differ.put("B", all(differ).find((x) => x.working && x.i).i);
  assert.match(differ.is.question.say, /^A and B had different numbers/); same(differ.is.cards.map((c) => c.html).sort(), ["one", "two"]); differ.mode("wrong"); assert.match(differ.is.question.say, /^Students had different numbers/);
  same(make({ screens: {}, own: "the lesson's" }).is.question, { html: "the lesson's" }); assert.equal(make({ screens: {} }).is.question, null);
  const relearn = make({ screens: { a: { pads: { "dn1~2": pad }, work: { "dn1~2": { q: "second go" } } } } }); relearn.put("one", all(relearn).find((x) => x.working).i); same(relearn.is.question, { html: "second go" }, "the question that goes with the working");
  assert.deepEqual(PENS.map((p) => [p.c, p.w]), [["#D12E2E", 4], ["#1F5BD3", 4], ["#F7D433", 22]]); for (const p of PENS) assert.ok(lesson.includes(p.c), p.c);
  let n = 0; W.on.change = () => n++; W.mode("one"); assert.equal(W.ink.pen, PENS[0]); W.ink.line([1, 2, 3, 4]); W.ink.take(PENS[2]); W.ink.line([5, 6]); W.ink.undo(); same(W.ink.lines.map((l) => [l.c, l.p]), [["#D12E2E", [1, 2, 3, 4]]]); W.ink.take(null); W.ink.line([1, 1]); assert.equal(W.ink.lines.length, 1); W.step(1); assert.equal(W.ink.lines.length, 0, "rubbed out with other work"); assert.equal(n, 2);
  const one = make({ first: "f" }); assert.deepEqual([one.is.choosing, one.is.cards[0].answer, one.is.mode], [false, "seven", "one"]); assert.equal(make().is.choosing, true);
  const nobody = { id: "z", name: "Name z", cls: "c", rk: "dn1", g: "0", gw: "0" }, W2 = make({ students: [...students, nobody], first: "z" }); assert.equal(W2.is.pieces, 7); assert.equal(W2.is.cards[0].say, "No answer or working yet.");
  assert.equal(make({ students: [] }).is.tip, "Nobody has answered this question yet."); const late = make({ answers: {} }); late.answers(answers); late.mode("wrong"); assert.equal(late.is.wrong.length, 2);
});

// ---------- the class's answers ----------

const from = lesson.indexOf("function openWdTally"), tally = (a, b, more) => cut(a, b, more, from);
test("We do answers are the same as each other, or not, just as today: 3,000 made-up ones", () => {
  const today = vm.runInNewContext(`(${tally("const norm = ", "\n").replace(/^const norm = /, "").replace(/;\s*(\/\/.*)?$/, "")})`), r = randomiser(6), bits = ["3", "−3", "-3", "4.0", "1,200", "1200", "x = ", "≈", "about ", " or ", "£", "cm", "Yes", "no", ", ", "3/4", " ", "~", "approx. ", "12,34"];
  for (let i = 0; i < 3000; i++) { const a = Array.from({ length: 1 + Math.floor(r() * 4) }, () => bits[Math.floor(r() * bits.length)]).join(""); assert.equal(sameAnswer(a), today(a), a); }
});

// today's tally, with the page it draws on left out
const todaysTally = ({ kids, lists, cls, names, since, shown }) => vm.runInNewContext(`(() => { let order = [], none = [], since = given.since, names = given.names, cls = given.cls, CL = given.lists, lastJ = { students: given.kids }; const rev = new Set(given.shown), key = "wd1", md = { isConnected: true }, RT = { ok: false }, stop = () => {}, said = {};
  const at = {}, q = (x) => (at[x] ||= { insertAdjacentHTML(_, h) { this.more = h; } }), tex = (x) => x, esc = (x) => String(x); const ${tally("sidOf = ", ";", 1)} ${tally("const norm = ", "\n")} ${tally("const label = ", "async function poll()")}
  recount(); return { order: order.map((o, i) => [o.x.name, o.v[0], label(i)]), none: none.map((x, k) => [x.name, x.out, nlabel(k)]), rows: q(".wd-rows").innerHTML, more: q(".wd-rows").more, say: q(".ty-lst").textContent }; })()`,
  { given: { kids, lists, cls, names, since, shown }, Set, Object, String, Array, Math, Number, Date });
test("the We do tally is today's, on 1,000 made-up lessons: who's in which group and in what order, the labels, the bars and who hasn't answered", () => {
  const r = randomiser(9), said = ["4", "4.0", "x = 4", "−4", "1,200", "no", "", " "];
  for (let i = 0; i < 1000; i++) {
    const has = ["8X2", "7Y1"].map((name) => ({ id: `id-${name}`, name, students: Array.from({ length: Math.floor(r() * 6) }, (_, j) => ({ id: `${name}|N${j}`, name: `N${j}` })) }));
    const here = has.flatMap((c) => c.students.filter(() => r() < 0.7).map((s) => ({ ...s, cls: c.name, wd: r() < 0.7 ? { wd1: [said[Math.floor(r() * said.length)], 100 + Math.floor(r() * 1e6), r() < 0.3 ? [["5", 7]] : []] } : {} })));
    const cls = r() < 0.4 ? has[Math.floor(r() * 2)].name : "", names = r() < 0.3, since = r() < 0.3 ? 5e5 : 0, shown = new Set(has.flatMap((c) => c.students).filter(() => r() < 0.2).map((s) => s.id));
    if (cls && !here.some((x) => x.cls === cls)) continue; // today's list only offers classes that are in
    const was = todaysTally({ kids: here, lists: Object.fromEntries(has.map((c) => [c.name, c.students.map((s) => s.name)])), cls, names, since, shown });
    const T = weDo({ classes: has.filter((c) => !cls || c.name === cls).map((c) => ({ c, students: here.filter((x) => x.cls === c.name).map((x) => ({ ...x, cls: c.id })) })), key: "wd1", names, since, shown });
    same(T.sent.map((x) => [x.name, x.answer, x.label]), was.order, `lesson ${i}`); if (!here.length) continue;
    same((T.none?.who ?? []).map((x) => [x.out, x.label]).sort(), was.none.map((x) => [x[1], x[2]]).sort()); assert.ok(was.say.startsWith(T.say), was.say);
    const rows = [...(was.rows || "").matchAll(/<div class="wd-a">(.*?)<\/div>.*?width:([\d.]+)%.*?<b class="wd-n">(\d+)<\/b><div class="wd-who">(.*?)<\/div>/g)].map(([, a, w, n, who]) => [a, Number(w), Number(n), [...who.matchAll(/data-wi="(\d+)"/g)].map((x) => Number(x[1]))]); same(T.groups.map((g) => [g.answer, g.wide, g.n, g.who]), rows);
    if (T.none) assert.ok(Math.abs(Number(/width:([\d.]+)%/.exec(was.more)[1]) - T.none.wide) < 1e-9);
  }
});

const room = (names, wd = {}) => ({ c: { id: "c1", name: "8X2", students: names.map((n) => ({ id: n, name: n })) }, students: Object.entries(wd).map(([id, v]) => ({ id, name: id, cls: "c1", wd: v ? { wd1: v } : {}, blocked: id === "Ola" })) });
test("the We do tally: the most common first, no names until they're shown, all at once or one at a time, and who hasn't sent one", () => {
  const x = [room(["Ada", "Ben", "Cy", "Dee", "Ola"], { Ben: ["12", 200, [["13", 300]]], Ada: ["x = 12", 100, []], Cy: ["9", 50, []], Ola: null })], T = weDo({ classes: x, key: "wd1" });
  same(T.sent.map((s) => [s.label, s.answer]), [["Student 1", "9"], ["Student 2", "x = 12"], ["Student 3", "12"]]); same(T.groups.map((g) => [g.answer, g.n, g.wide, g.who]), [["x = 12", 2, 100, [1, 2]], ["9", 1, 50, [0]]]);
  same([T.none.n, T.none.wide, T.none.who.map((w) => [w.label, w.out, w.blocked, w.named])], [2, 100, [["Student 4", false, true, false], ["Student 5", true, false, false]]]); assert.equal(T.say, "3 of 5 sent");
  same(weDo({ classes: x, key: "wd1", names: true }).sent.map((s) => s.label), ["Cy", "Ada", "Ben"]); const some = weDo({ classes: x, key: "wd1", shown: new Set(["Ada", "Dee"]) }); same([some.sent.map((s) => s.label), some.none.who.map((w) => w.label)], [["Student 1", "Ada", "Student 3"], ["Student 4", "Dee"]]);
  const fresh = weDo({ classes: x, key: "wd1", since: 150 }); same([fresh.sent.map((s) => s.answer), fresh.say], [["12"], "1 of 5 sent"]); assert.equal(weDo({ classes: [room(["Ada"], { Ada: ["1", 5, []] })], key: "wd1" }).none, null);
  assert.equal(weDo({ classes: [...x, room(["Zed"])], key: "wd1" }).none.n, 2, "a class with nobody in the lesson isn't waited for"); assert.equal(weDo({ classes: [room(["Zed", "Yan"])], key: "wd1" }).none.n, 2, "unless it's the only one");
  // a student's working, large
  const pads = { "wd1~s1": { data: pad }, "wd1~s2": { data: { s: [], t: "again" } }, wd1: { data: { s: [line(9)] } } }, big = workingOf(T, 2, "wd1", pads);
  same([big.label, big.place, big.first, big.last, big.canWrite, big.pad, big.later.map((l) => [l.answer, l.pad.t])], ["Student 3", "3 of 3", false, true, false, pad, [["13", "again"]]]);
  same(workingOf(T, 0, "wd1", { wd1: pads.wd1 }).pad, { s: [line(9)] }); assert.equal(workingOf(some, 1, "wd1", pads).canWrite, true, "only once the name shows");
  same([workingOf(T, 0, "wd1", null).say, workingOf(T, 0, "wd1", {}, 1).again, workingOf(T, 0, "wd1", {}, TRIES).say], ["Loading their working…", true, "No working in their notepad for this We do."]); assert.equal(TRY_AGAIN, 3000);
  const src = lesson.slice(from, lesson.indexOf("\n}\n", from)); for (const say of ["Loading their working", "No working in their notepad for this We do."]) assert.ok(src.includes(say), say);
});

test("a multiple-choice question: how many chose each, and whether to move on, as today", () => {
  const kids = [["Bo", 1, 9], ["Al", 1, 8], ["Cy", 0, 7], ["Di", 5, 7], ["Ed", 2, 1]].map(([name, i, at]) => ({ name, mc: { "0-1": [i, at] } }));
  same(votes({ students: [...kids, { name: "Fi", mc: {} }], id: "0-1", n: 4, since: 5 }), { counts: [1, 2, 0, 0], who: [["Cy"], ["Al", "Bo"], [], []], in: 3, of: 6, say: "3 of 6 students have answered" });
  assert.equal(votes({ students: [], id: "0-1", n: 3 }).say, "0 of 0 students have answered"); assert.equal(votes({ students: [kids[0]], id: "0-1", n: 3 }).say, "1 of 1 student have answered");
  assert.equal(verdict([0, 0, 0], 1), null); same(verdict([1, 3, 0], 1), { go: true, say: "Move on", right: 75, wrong: [{ i: 0, n: 1 }] }); same(verdict([5, 2, 4, 1], 1), { go: false, say: "Reteach", right: 17, wrong: [{ i: 0, n: 5 }, { i: 2, n: 4 }] });
  const src = lesson.slice(lesson.indexOf("function openTally"), from); for (const x of ["Move on", "Reteach", "75", "have answered"]) assert.ok(src.includes(x), x);
});
