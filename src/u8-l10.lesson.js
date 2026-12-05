// U8-L10 Generalising proportion: lesson-specific interactive code
const r3 = (x) => Math.round(x * 1000) / 1000;
const d = (x) => `${r3(x)}`;
const HYP = (k, x0, x1, n = 30) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / n; return [r3(x), r3(k / x)]; });
const DIN = ["Direct", "Inverse", "Neither"], DI = ["Direct", "Inverse"];

// ---------- explorer: the equation machine ----------
function mountExplorer(host) {
  const v = { t: 0, k: 4, x: 2 };
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><button type="button" data-t="0" style="font-weight:800">Direct: y = kx</button><button type="button" data-t="1" style="font-weight:800">Inverse: xy = k</button>
    ${[["k", "k"], ["x", "x"]].map(([id, n]) => `<div class="u6x-ctl"><b style="min-width:auto">${n}</b><button type="button" data-d="${id}:-1" aria-label="less">−</button><span data-n="${id}"></span><button type="button" data-d="${id}:1" aria-label="more">+</button></div>`).join("")}</div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,400px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Equation</b><span data-e></span></div><div class="u6pw"><b>y at this x</b><span data-y></span></div><div class="u6pp"><b>Double x</b><span data-dbl></span></div><div class="u6pw"><b>Shape</b><span data-s></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const inv = v.t === 1, f = (x) => (inv ? v.k / x : v.k * x), y = f(v.x), top = 24;
    host.querySelectorAll("[data-t]").forEach((b) => b.classList.toggle("primary", +b.dataset.t === v.t));
    q('[data-n="k"]').textContent = v.k; q('[data-n="x"]').textContent = v.x;
    const o = inv ? { curves: [{ pts: HYP(v.k, v.k / top, 12), color: "accent3" }] } : { lines: [LN([[0, 0], [Math.min(12, top / v.k), Math.min(top, 12 * v.k)]], "accent1")] };
    q("[data-g]").innerHTML = graph(RLG([0, 12, 2], [0, top, 4], "x", "y", { ...o, dots: y <= top ? [DT(v.x, y, `(${v.x}, ${d(y)})`, "accent1", { dx: inv ? 1.8 : -1.8 })] : [] }), 400);
    q("[data-e]").textContent = inv ? `xy = ${v.k}  (y = ${v.k}/x)` : `y = ${v.k}x`; q("[data-y]").textContent = inv ? `${v.k} ÷ ${v.x} = ${d(y)}` : `${v.k} × ${v.x} = ${d(y)}`;
    q("[data-dbl]").textContent = `x = ${2 * v.x}: y = ${d(f(2 * v.x))}`; q("[data-s]").textContent = inv ? "curve, never touches the axes" : "straight line through (0, 0)";
    q("[data-why]").innerHTML = inv ? `Doubling x <b>halves</b> y. Every point has x × y = <b>${v.k}</b>.` : `Doubling x <b>doubles</b> y. Every point has y ÷ x = <b>${v.k}</b>.`;
  }
  host.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { v.t = +b.dataset.t; draw(); }));
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, dd] = bt.dataset.d.split(":"); v[id] = Math.min(12, Math.max(1, v[id] + +dd)); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  equation: (t) => { const k = Math.floor(t / 2) % 2; return { spec: PT(["Type", "Equation"], [[k ? "Inverse" : "Direct", k ? "xy = k" : "y = kx"]]), cap: k ? "Inverse: <b>xy = k</b>" : "Direct: <b>y = kx</b>" }; },
  "constant of proportionality": (t) => { const k = Math.floor(t / 2) % 2; return { spec: PT(["x", "y", k ? "x × y" : "y ÷ x"], k ? [[2, 9, 18], [3, 6, 18]] : [[2, 5, 2.5], [4, 10, 2.5]]), cap: k ? "xy = <b>18</b>" : "y = <b>2.5</b>x" }; },
  "directly proportional": (t) => { const x = 1 + (Math.floor(t / 1.2) % 4); return { spec: RLG([0, 4, 1], [0, 12, 3], "x", "y", { lines: [LN([[0, 0], [4, 12]], "accent1")], dots: [DT(x, 3 * x, `(${x}, ${3 * x})`, "accent1", { dx: -1.8 })] }), cap: "y = <b>3x</b>" }; },
  "inversely proportional": (t) => { const x = [1.5, 2, 3, 6][Math.floor(t / 1.2) % 4]; return { spec: RLG([0, 12, 2], [0, 12, 2], "x", "y", { curves: [{ pts: HYP(18, 1.5, 12), color: "accent3" }], dots: [DT(x, 18 / x, `(${x}, ${18 / x})`, "accent1", { dx: 1.8 })] }), cap: "xy = <b>18</b>" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  eq: (t) => { const k = Math.floor(t / 2) % 2; return { spec: k ? RLG([0, 12, 2], [0, 12, 2], "x", "y", { curves: [{ pts: HYP(18, 1.5, 12), color: "accent3" }] }) : RLG([0, 12, 2], [0, 12, 2], "x", "y", { lines: [LN([[0, 0], [4.8, 12]], "accent1")] }), step: k ? "xy = 18" : "y = 2.5x", cap: k ? "Inverse: <b>xy = 18</b>" : "Direct: <b>y = 2.5x</b>" }; },
  use: (t) => { const k = Math.floor(t / 1.6) % 3; return { spec: PT(["Equation", "Type"], [["y = x/3", k > 0 ? "Direct" : "?"], ["y = 12/x", k > 1 ? "Inverse" : "?"]]), step: ["read", "y = (1/3)x", "xy = 12"][k], cap: ["Which type?", "y = x/3 is <b>direct</b>", "y = 12/x is <b>inverse</b>"][k] }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const facs = (k) => { const f = []; for (let i = 2; i < k; i++) if (k % i === 0) f.push(i); return f; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const G = {
      "0-green-0": () => { const k = pick([1.5, 2.5, 3.5, 4.5, 0.5]), x = pick([2, 4, 6, 8]); return { q: `y is directly proportional to x. y = ${d(k * x)} when x = ${x}. Find k in y = kx.`, a: `${k}`, parts: [{ t: "num", v: k, label: "k" }] }; },
      "0-green-1": () => { const k = pick([24, 36, 48, 60, 72]), x = pick(facs(k).filter((f) => f <= 12)); return { q: `y is inversely proportional to x. y = ${k / x} when x = ${x}. Find k in xy = k.`, a: `${k}`, parts: [{ t: "num", v: k, label: "k" }] }; },
      "0-green-2": () => { const inv = r() < 0.5; if (inv) { const k = pick([24, 30, 36, 60]), xs = facs(k).filter((f) => f <= 12).slice(0, 3); return { q: "Look at the table. Is the equation y = kx or xy = k? Find k.", a: `xy = k; ${k}`, parts: [{ t: "choice", opts: ["y = kx", "xy = k"], v: 1, label: "Equation" }, { t: "num", v: k, label: "k" }], graph: PT(["x", "y"], xs.map((x) => [x, k / x])) }; } const k = pick([1.5, 2.5, 3, 4]), xs = [2, 4, 6]; return { q: "Look at the table. Is the equation y = kx or xy = k? Find k.", a: `y = kx; ${k}`, parts: [{ t: "choice", opts: ["y = kx", "xy = k"], v: 0, label: "Equation" }, { t: "num", v: k, label: "k" }], graph: PT(["x", "y"], xs.map((x) => [x, r3(k * x)])) }; },
      "0-yellow-0": () => { const k = pick([1.5, 2.5, 3.5, 4.5]), x0 = pick([2, 4, 8]), X = pick([3, 5, 7, 9]); return { q: `y is directly proportional to x. y = ${d(k * x0)} when x = ${x0}. Find k in y = kx. Find y when x = ${X}.`, a: `${k}; ${d(k * X)}`, parts: [{ t: "num", v: k, label: "k" }, { t: "num", v: r3(k * X), label: "y" }] }; },
      "0-yellow-1": () => { const k = pick([36, 45, 60, 72, 90]), f = facs(k).filter((x) => x <= 15), x0 = pick(f); let X; do { X = pick(f); } while (X === x0); return { q: `y is inversely proportional to x. y = ${k / x0} when x = ${x0}. Find k in xy = k. Find y when x = ${X}.`, a: `${k}; ${k / X}`, parts: [{ t: "num", v: k, label: "k" }, { t: "num", v: k / X, label: "y" }] }; },
      "0-yellow-2": () => { const inv = r() < 0.5; if (inv) { const k = pick([24, 36, 60]), xs = facs(k).filter((f) => f <= 12).slice(-3); return { q: `x is ${xs.join(", ")}. y is ${xs.map((x) => k / x).join(", ")}. Is the equation y = kx or xy = k? Find k.`, a: `xy = k; ${k}`, parts: [{ t: "choice", opts: ["y = kx", "xy = k"], v: 1, label: "Equation" }, { t: "num", v: k, label: "k" }] }; } const k = pick([1.5, 2.5, 3.5]), xs = pick([[4, 6, 10], [2, 6, 8], [4, 8, 12]]); return { q: `x is ${xs.join(", ")}. y is ${xs.map((x) => d(k * x)).join(", ")}. Is the equation y = kx or xy = k? Find k.`, a: `y = kx; ${k}`, parts: [{ t: "choice", opts: ["y = kx", "xy = k"], v: 0, label: "Equation" }, { t: "num", v: k, label: "k" }] }; },
      "0-red-0": () => { const [x0, y0] = pick([[4, 7.5], [2.5, 8], [5, 4.8], [1.5, 12], [8, 2.5]]), k = r3(x0 * y0), X = pick([2, 3, 5, 6, 10].filter((x) => x !== x0)); return { q: `The graph of xy = k goes through (${x0}, ${y0}). Find k. Find y when x = ${X}.`, a: `${d(k)}; ${d(k / X)}`, parts: [{ t: "num", v: k, label: "k" }, { t: "num", v: r3(k / X), label: "y" }] }; },
      "0-red-1": () => { const [L1, L2] = pick([["p", "q"], ["m", "n"], ["a", "b"]]), k = pick([1.4, 1.2, 1.6, 0.8]), q0 = int(2, 5), Q = int(6, 12); return { q: `${L1} is directly proportional to ${L2}. ${L1} = ${d(k * q0)} when ${L2} = ${q0}. Find k in ${L1} = k${L2}. Find ${L2} when ${L1} = ${d(k * Q)}.`, a: `${k}; ${Q}`, parts: [{ t: "num", v: k, label: "k" }, { t: "num", v: Q, label: L2 }] }; },
      "0-red-2": () => { const [a0, b0, B] = pick([[2.5, 12, 7.5], [1.5, 8, 6], [2.5, 8, 5], [0.5, 24, 4], [1.5, 16, 12], [2.5, 6, 3], [0.5, 30, 6], [1.5, 20, 7.5], [2.5, 16, 10]]), k = a0 * b0; return { q: `A is inversely proportional to B. A = ${a0} when B = ${b0}. Find A when B = ${B}.`, a: d(k / B), parts: [{ t: "num", v: r3(k / B), label: "A" }] }; },
      "1-green-0": () => { const k = pick([0.5, 1.5, 2.5, 3, 4]), X = 2 * int(3, 10); return { q: `y = ${k}x. Direct, inverse or neither? Find y when x = ${X}.`, a: `Direct; ${d(k * X)}`, parts: [{ t: "choice", opts: DIN, v: 0, label: "Type" }, { t: "num", v: r3(k * X), label: "y" }] }; },
      "1-green-1": () => { const k = pick([24, 36, 48, 60]), X = pick(facs(k).filter((f) => f <= 12)); return { q: `y = ${k}/x. Direct, inverse or neither? Find y when x = ${X}.`, a: `Inverse; ${k / X}`, parts: [{ t: "choice", opts: DIN, v: 1, label: "Type" }, { t: "num", v: k / X, label: "y" }] }; },
      "1-green-2": () => { const k = pick([8, 12, 16, 18, 20]), a = pick([2, 4].filter((x) => k % x === 0)); return { q: "Look at the graph. Direct or inverse? Find k.", a: `Inverse; ${k}`, parts: [{ t: "choice", opts: DI, v: 1, label: "Type" }, { t: "num", v: k, label: "k" }], graph: RLG([0, 12, 2], [0, 12, 2], "x", "y", { curves: [{ pts: HYP(k, k / 12, 12), color: "accent3" }], dots: [DT(a, k / a, `(${a}, ${k / a})`, "accent1", { dx: 1.8 })] }) }; },
      "1-yellow-0": () => { const c = int(2, 6), X = int(3, 9), op = pick(["+", "−"]); return { q: `y = x ${op} ${c}. Direct, inverse or neither? Find y when x = ${X}.`, a: `Neither; ${op === "+" ? X + c : X - c}`, parts: [{ t: "choice", opts: DIN, v: 2, label: "Type" }, { t: "num", v: op === "+" ? X + c : X - c, label: "y" }] }; },
      "1-yellow-1": () => { const [x0, y0] = pick([[5, 12], [4, 10], [5, 8], [4, 14], [5, 7]]), k = y0 / x0, X = pick([10, 15, 20, 8].filter((x) => x !== x0)); return { q: `A straight line goes through (0, 0) and (${x0}, ${y0}). Find k in y = kx. Find y when x = ${X}.`, a: `${d(k)}; ${d(k * X)}`, parts: [{ t: "num", v: r3(k), label: "k" }, { t: "num", v: r3(k * X), label: "y" }] }; },
      "1-yellow-2": () => { const k = pick([2.5, 1.5, 0.5, 4, 1.25]), X = pick([8, 12, 16, 20, 24]); return { q: `y = ${k}x. Find x when y = ${d(k * X)}.`, a: `${X}`, parts: [{ t: "num", v: X, label: "x" }] }; },
      "1-red-0": () => { const k = pick([60, 30, 45, 90]), Y = pick([2.5, 1.5, 7.5, 0.5].filter((y) => Number.isInteger(k / y))); return { q: `xy = ${k}. Find x when y = ${Y}.`, a: `${k / Y}`, parts: [{ t: "num", v: k / Y, label: "x" }] }; },
      "1-red-1": () => { const c = int(2, 6), E = [`y = ${c}x`, `y = ${c}/x`, `y = x/${c}`, `y = x + ${c}`, `xy = ${c * 2}`, `y = ${c}x − 1`], ch = [], dirN = []; const idx = [0, 1, 2, 3, 4, 5].sort(() => r() - 0.5).slice(0, 4); idx.forEach((i) => ch.push(E[i])); const n = idx.filter((i) => i === 0 || i === 2).length; return { q: `Which of ${ch.slice(0, 3).join(", ")} and ${ch[3]} show direct proportion? How many is that?`, a: `${n}`, parts: [{ t: "num", v: n, label: "How many" }] }; },
      "1-red-2": () => { const [x0, y0, Y] = pick([[6, 9, 15], [4, 10, 25], [8, 12, 21], [4, 6, 15], [10, 25, 35], [2, 7, 21], [4, 14, 28], [6, 15, 20], [8, 10, 25]]), k = y0 / x0; return { q: `y = kx goes through (${x0}, ${y0}). It also goes through (a, ${Y}). Find k, then a.`, a: `${d(k)}; ${d(Y / k)}`, parts: [{ t: "num", v: r3(k), label: "k" }, { t: "num", v: r3(Y / k), label: "a" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Direct: k = y ÷ x.", look: [/directly/] },
    "0-green-1": { how: 1, t: "Inverse: k = x × y.", look: [/inversely/] },
    "0-green-2": { how: 2, t: "Test y ÷ x and x × y.", look: [/Look at the table/] },
    "0-yellow-0": { how: 0, t: "k = y ÷ x. Then y = kx.", look: [/directly/] },
    "0-yellow-1": { how: 1, t: "k = x × y. Then y = k ÷ x.", look: [/inversely/] },
    "0-yellow-2": { how: 2, t: "Which stays the same?", look: [/x is/] },
    "0-red-0": { how: 1, t: "k = x × y at the point.", look: [/goes through/] },
    "0-red-1": { how: 0, t: "k = first ÷ second. Then divide.", look: [/directly/] },
    "0-red-2": { how: 1, t: "k = A × B.", look: [/inversely/] },
    "1-green-0": { how: 0, t: "y = kx is direct.", look: [/y = /] },
    "1-green-1": { how: 0, t: "y = k/x is inverse.", look: [/y = /] },
    "1-green-2": { how: 1, t: "A curve: inverse. k = x × y at the point.", look: [/Look at the graph/] },
    "1-yellow-0": { how: 0, t: "Is it y = kx or xy = k? If not, neither.", look: [/y = x/] },
    "1-yellow-1": { how: 1, t: "k = y ÷ x at the point.", look: [/straight line/] },
    "1-yellow-2": { how: 2, t: "Put y in. Divide by k.", look: [/Find x/] },
    "1-red-0": { how: 2, t: "x = k ÷ y.", look: [/xy =/] },
    "1-red-1": { how: 0, t: "x/3 is (1/3)x.", look: [/Which of/] },
    "1-red-2": { how: 2, t: "k from the first point. Then solve.", look: [/goes through/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Equation generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: find k. Medium: use the equation. Hard: work backwards.",
  make(level) {
    const R = U8.R, P = U8.pick;
    if (level === "easy") { const inv = Math.random() < 0.5; if (inv) { const k = P([24, 36, 48]), x = P([2, 3, 4, 6]); return { q: `y is inversely proportional to x. y = ${k / x} when x = ${x}. Find k in xy = k.`, ans: k, work: `${x} × ${k / x} = ${k}.` }; } const k = P([1.5, 2.5, 3.5]), x = P([2, 4, 6]); return { q: `y is directly proportional to x. y = ${d(k * x)} when x = ${x}. Find k in y = kx.`, ans: k, work: `${d(k * x)} ÷ ${x} = ${k}.` }; }
    if (level === "medium") { const k = P([24, 36, 48, 60]), X = P([2, 3, 4, 6, 12]); return { q: `y = ${k}/x. Find y when x = ${X}.`, ans: k / X, work: `${k} ÷ ${X} = ${k / X}.` }; }
    const k = P([2.5, 1.5, 0.5, 1.25]), X = P([8, 12, 16, 20]); return { q: `y = ${k}x. Find x when y = ${d(k * X)}.`, ans: X, work: `x = ${d(k * X)} ÷ ${k} = ${X}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice cards", sub: "The cards are for Bronze 1–4, Silver 1–5 and Gold 1, 3 and 5.", items: [{ label: "Equation cards", spec: PT(["Card", "Equation"], [["A", "y = 6x"], ["B", "xy = 36"], ["C", "y = x + 6"], ["D", "y = 1.5x"]]) }] };

// ---------- Build it up: write and use an equation ----------
const BUILDUP = (() => {
  const R = U8.R, P = U8.pick;
  const mix = () => { const inv = Math.random() < 0.5; if (inv) { const k = P([24, 36, 48, 60]), x0 = P([2, 3, 4].filter((x) => k % x === 0)), X = P([6, 12].filter((x) => k % x === 0)); return { inv, k, x0, y0: k / x0, X, ans: k / X }; } const k = P([1.5, 2.5, 3.5]), x0 = P([2, 4]), X = P([6, 10, 12]); return { inv, k, x0, y0: r3(k * x0), X, ans: r3(k * X) }; };
  const q = (M) => `y is ${M.inv ? "inversely" : "directly"} proportional to x. y = ${d(M.y0)} when x = ${M.x0}. Write the equation, then find y when x = ${M.X}.`;
  const pic = (M) => PT(["x", "y"], [[M.x0, d(M.y0)], [M.X, "?"]]);
  const s1 = (M) => ({ kind: "pick", ans: M.inv ? "inv" : "dir", options: [{ v: "dir", t: "y = kx" }, { v: "inv", t: "xy = k" }], label: "Which form?", why: () => (M.inv ? "Inversely: xy = k." : "Directly: y = kx."), hint: "directly or inversely?" });
  const s2 = (M) => ({ kind: "num", ans: M.k, label: "k", why: () => (M.inv ? `${M.x0} × ${d(M.y0)}` : `${d(M.y0)} ÷ ${M.x0}`), hint: M.inv ? "x × y" : "y ÷ x" });
  const s3 = (M) => ({ kind: "num", ans: M.ans, label: "y", why: () => (M.inv ? `${M.k} ÷ ${M.X}` : `${M.k} × ${M.X}`), hint: "substitute" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("The form", "New: choose the equation.", (M) => [s1(M)]),
    card("Find k", "New: the constant.", (M) => [s1(M), s2(M)]),
    card("Use it", "New: substitute.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "k =", ans: M.k, why: () => "Constant.", hint: "y ÷ x or x × y" },
        { kind: "num", pre: "y =", ans: M.ans, why: () => "Substitute.", hint: "use the equation" }] }] }; } },
  ];
  return { 0: { title: "writing and using the equation", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
