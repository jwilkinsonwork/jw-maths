// U8-L9 Direct and inverse proportion: lesson-specific interactive code
const r3 = (x) => Math.round(x * 1000) / 1000;
const d = (x) => `${r3(x)}`;
const ALT = (v) => (Math.abs(v * 1000 - Math.round(v * 1000)) > 1e-9 ? { alt: [Math.round(v * 100) / 100, r3(v)] } : {});
const HYP = (k, x0, x1, n = 30) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / n; return [r3(x), r3(k / x)]; });
const DIRINV = ["Direct", "Inverse"], DIN = ["Direct", "Inverse", "Neither"];

// ---------- explorer: the proportion tester ----------
function mountExplorer(host) {
  const T = ["Direct", "Inverse", "Neither"], v = { t: 0, k: 6 }, XS = [1, 2, 3, 4, 6];
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${T.map((n, i) => `<button type="button" data-t="${i}" style="font-weight:800">${n}</button>`).join("")}
    <div class="u6x-ctl"><b style="min-width:auto">k</b><button type="button" data-d="-1" aria-label="less">−</button><span data-n></span><button type="button" data-d="1" aria-label="more">+</button></div></div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,460px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Rule</b><span data-r></span></div><div class="u6pw"><b>y ÷ x</b><span data-q></span></div><div class="u6pp"><b>x × y</b><span data-p></span></div><div class="u6pw"><b>Verdict</b><span data-v></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const f = [(x) => v.k * x, (x) => (v.k * 12) / x, (x) => x + v.k][v.t];
    host.querySelectorAll("[data-t]").forEach((b) => b.classList.toggle("primary", +b.dataset.t === v.t)); q("[data-n]").textContent = v.k;
    const rows = XS.map((x) => { const y = r3(f(x)); return [x, y, d(y / x), d(x * y)]; });
    q("[data-g]").innerHTML = graph(PT(["x", "y", "y ÷ x", "x × y"], rows), 460);
    const qs = new Set(rows.map((r) => r[2])), ps = new Set(rows.map((r) => r[3]));
    q("[data-r]").textContent = [`y = ${v.k}x`, `xy = ${v.k * 12}`, `y = x + ${v.k}`][v.t];
    q("[data-q]").textContent = qs.size === 1 ? `always ${[...qs][0]}` : "changes"; q("[data-p]").textContent = ps.size === 1 ? `always ${[...ps][0]}` : "changes";
    q("[data-v]").textContent = qs.size === 1 ? "direct" : ps.size === 1 ? "inverse" : "neither";
    q("[data-why]").innerHTML = qs.size === 1 ? `y ÷ x is <b>${[...qs][0]}</b> in every row: direct proportion with k = ${[...qs][0]}.` : ps.size === 1 ? `x × y is <b>${[...ps][0]}</b> in every row: inverse proportion with k = ${[...ps][0]}.` : "Neither column stays the same, so it is <b>neither</b> direct nor inverse proportion, even though y goes up with x.";
  }
  host.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { v.t = +b.dataset.t; draw(); }));
  host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { v.k = Math.min(10, Math.max(1, v.k + +b.dataset.d)); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "directly proportional": (t) => { const x = 1 + (Math.floor(t / 1.2) % 4); return { spec: RLG([0, 4, 1], [0, 12, 3], "x", "y", { lines: [LN([[0, 0], [4, 12]], "accent1")], dots: [DT(x, 3 * x, `(${x}, ${3 * x})`, "accent1", { dx: -1.8 })] }), cap: `${3 * x} ÷ ${x} = <b>3</b>` }; },
  "inversely proportional": (t) => { const x = [1, 2, 3, 4, 6][Math.floor(t / 1.2) % 5]; return { spec: RLG([0, 12, 2], [0, 12, 2], "x", "y", { curves: [{ pts: HYP(12, 1, 12), color: "accent3" }], dots: [DT(x, 12 / x, `(${x}, ${12 / x})`, "accent1", { dx: 1.8 })] }), cap: `${x} × ${12 / x} = <b>12</b>` }; },
  "constant of proportionality": (t) => { const k = Math.floor(t / 2) % 2; return { spec: PT(["x", "y", k ? "x × y" : "y ÷ x"], k ? [[2, 30, 60], [5, 12, 60]] : [[2, 7, 3.5], [5, 17.5, 3.5]]), cap: k ? "Inverse: k = <b>60</b>" : "Direct: k = <b>3.5</b>" }; },
  product: (t) => { const [a, b] = [[2, 50], [5, 20], [10, 10]][Math.floor(t / 1.2) % 3]; return { spec: PT(["x", "y"], [[a, b]]), cap: `${a} × ${b} = <b>100</b>` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  which: (t) => { const k = Math.floor(t / 1.6) % 3; return { spec: PT(["x", "y", "y ÷ x", "x × y"], [[[1, 3, 3, 3], [2, 6, 3, 12], [4, 12, 3, 48]], [[1, 12, 12, 12], [2, 6, 3, 12], [4, 3, 0.75, 12]], [[1, 5, 5, 5], [2, 7, 3.5, 14], [4, 11, 2.75, 44]]][k]), step: DIN[k], cap: ["y ÷ x stays 3: <b>direct</b>", "x × y stays 12: <b>inverse</b>", "Neither stays: <b>neither</b>"][k] }; },
  missing: (t) => { const k = Math.floor(t / 1.4) % 3; const rows = [[[2, 7], [5, "?"], ["?", 28]], [[2, 7], [5, 17.5], ["?", 28]], [[2, 7], [5, 17.5], [8, 28]]][k]; return { spec: PT(["x", "y"], rows), step: ["k = 3.5", "y = 3.5 × 5", "x = 28 ÷ 3.5"][k], cap: ["Find <b>k = 3.5</b>", "y = <b>17.5</b>", "x = <b>8</b>"][k] }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const invT = () => { const k = pick([60, 100, 120, 180, 240]), xs = pick([[2, 5, 10], [3, 6, 12], [4, 5, 10], [2, 3, 6], [5, 10, 20]]).filter((x) => k % x === 0); return { k, xs: xs.length === 3 ? xs : [2, 5, 10], ys: (xs.length === 3 ? xs : [2, 5, 10]).map((x) => k / x) }; };
    const dirT = () => { const k = pick([1.5, 2.5, 0.5, 3.5, 4, 6, 1.25]), xs = pick([[2, 4, 8], [3, 6, 9], [4, 8, 10], [2, 6, 10]]); return { k, xs, ys: xs.map((x) => r3(k * x)) }; };
    const G = {
      "0-green-0": () => { const T = invT(); return { q: `x is ${T.xs.join(", ")}. y is ${T.ys.join(", ")}. Direct or inverse? What is x × y?`, a: `Inverse; ${T.k}`, parts: [{ t: "choice", opts: DIRINV, v: 1, label: "Type" }, { t: "num", v: T.k, label: "x × y" }] }; },
      "0-green-1": () => { const T = dirT(); return { q: `x is ${T.xs.join(", ")}. y is ${T.ys.join(", ")}. Direct or inverse? What is y ÷ x?`, a: `Direct; ${T.k}`, parts: [{ t: "choice", opts: DIRINV, v: 0, label: "Type" }, { t: "num", v: T.k, label: "y ÷ x" }] }; },
      "0-green-2": () => { const inv = r() < 0.5; if (inv) { const k = pick([8, 12, 16, 18]); const a = pick([2, 4].filter((x) => k % x === 0)); return { q: "Look at the graph. Direct or inverse? Find the constant.", a: `Inverse; ${k}`, parts: [{ t: "choice", opts: DIRINV, v: 1, label: "Type" }, { t: "num", v: k, label: "Constant" }], graph: RLG([0, 12, 2], [0, 18, 2], "x", "y", { curves: [{ pts: HYP(k, k / 18, 12), color: "accent3" }], dots: [DT(a, k / a, `(${a}, ${k / a})`, "accent1", { dx: 1.8 })] }) }; } const k = pick([1.5, 2.5, 3, 0.5, 2]), X = 4, Y = k * X; return { q: "Look at the graph. Direct or inverse? Find the constant.", a: `Direct; ${k}`, parts: [{ t: "choice", opts: DIRINV, v: 0, label: "Type" }, { t: "num", v: k, label: "Constant" }], graph: RLG([0, 8, 1], [0, Math.max(8, 8 * k), 2], "x", "y", { lines: [LN([[0, 0], [8, 8 * k]], "accent1")], dots: [DT(X, Y, `(${X}, ${Y})`, "accent1", { dx: -1.8 })] }) }; },
      "0-yellow-0": () => { const D = pick([120, 180, 240, 300, 360]); return { q: `A car travels ${D} km. Are its speed and the time taken directly or inversely proportional? What is speed × time?`, a: `Inverse; ${D}`, parts: [{ t: "choice", opts: DIRINV, v: 1, label: "Type" }, { t: "num", v: D, label: "Speed × time" }] }; },
      "0-yellow-1": () => { const [it, u, p] = pick([["Petrol", "litre", 1.5], ["Cheese", "kg", 8.5], ["Fabric", "metre", 4.5], ["Rice", "kg", 2.4]]); return { q: `${it} costs £${p.toFixed(2)} a ${u}. Are the ${u}s bought and the cost directly or inversely proportional? What is the constant?`, a: `Direct; ${p}`, parts: [{ t: "choice", opts: DIRINV, v: 0, label: "Type" }, { t: "num", v: p, label: "Constant" }] }; },
      "0-yellow-2": () => { const m = int(2, 4), c = int(1, 5); return { q: `x is 1, 2 and 3. y is ${m + c}, ${2 * m + c} and ${3 * m + c}. Direct, inverse or neither? Continue the pattern: what is y when x = 4?`, a: `Neither; ${4 * m + c}`, parts: [{ t: "choice", opts: DIN, v: 2, label: "Type" }, { t: "num", v: 4 * m + c, label: "y" }] }; },
      "0-red-0": () => { const T = invT(); return { q: `x is ${T.xs.join(", ")}. y is ${T.ys.join(", ")}. Direct, inverse or neither? Find the constant.`, a: `Inverse; ${T.k}`, parts: [{ t: "choice", opts: DIN, v: 1, label: "Type" }, { t: "num", v: T.k, label: "Constant" }] }; },
      "0-red-1": () => { const k = pick([6, 4, 8, 2.5, 1.5, 3]), xs = pick([[0.5, 2, 5], [0.5, 3, 4], [1.5, 2, 6], [0.5, 4, 10]]); return { q: `x is ${xs.join(", ")}. y is ${xs.map((x) => d(k * x)).join(", ")}. Direct, inverse or neither? Find the constant.`, a: `Direct; ${k}`, parts: [{ t: "choice", opts: DIN, v: 0, label: "Type" }, { t: "num", v: k, label: "Constant" }] }; },
      "0-red-2": () => { const k = pick([12, 18, 24, 36]), xs = [2, 3, 6], ys = xs.map((x) => k / x), wrong = ys[2] + pick([-0.5, 0.5, 1]); return { q: `x is ${xs.join(", ")}. y is ${ys[0]}, ${ys[1]} and ${wrong}. Direct, inverse or neither? What value of y for x = 6 would make it inverse?`, a: `Neither; ${ys[2]}`, parts: [{ t: "choice", opts: DIN, v: 2, label: "Type" }, { t: "num", v: ys[2], label: "y" }] }; },
      "1-green-0": () => { const k = pick([1.5, 2.5, 3.5, 4.5, 0.5]), x = int(3, 12); return { q: `y = ${k}x. Find y when x = ${x}.`, a: d(k * x), parts: [{ t: "num", v: r3(k * x), label: "y" }] }; },
      "1-green-1": () => { const k = pick([24, 36, 48, 60, 72]), y = pick([2, 3, 4, 6, 12].filter((v) => k % v === 0)); return { q: `x × y = ${k}. Find x when y = ${y}.`, a: `${k / y}`, parts: [{ t: "num", v: k / y, label: "x" }] }; },
      "1-green-2": () => { const k = pick([1.5, 2.5, 3.5, 4.5]), a = 2, b = pick([3, 5, 6]), Y = k * pick([4, 8, 10].filter((v) => v !== b)); return { q: "Look at the table. It shows direct proportion. Find the missing y, and the missing x.", a: `${d(k * b)}; ${d(Y / k)}`, parts: [{ t: "num", v: r3(k * b), label: "y" }, { t: "num", v: r3(Y / k), label: "x" }], graph: PT(["x", "y"], [[a, r3(k * a)], [b, "?"], ["?", r3(Y)]]) }; },
      "1-yellow-0": () => { const k = pick([1.5, 2.5, 4.5, 3, 6]), x0 = pick([2, 4]), X = pick([6, 10, 12]), Yx = pick([8, 14, 16].filter((v) => v !== X)); return { q: `y is directly proportional to x. y = ${d(k * x0)} when x = ${x0}. Find y when x = ${X}. Find x when y = ${d(k * Yx)}.`, a: `${d(k * X)}; ${Yx}`, parts: [{ t: "num", v: r3(k * X), label: "y" }, { t: "num", v: Yx, label: "x" }] }; },
      "1-yellow-1": () => { const k = pick([72, 60, 48, 36, 120]), [x0, X, Y] = pick([[4, 6, 9], [3, 6, 4], [4, 8, 12], [6, 12, 3], [2, 3, 6]]).map((v) => v), ok = [x0, X].every((v) => k % v === 0) && k % Y === 0; const kk = ok ? k : 72; return { q: `y is inversely proportional to x. y = ${kk / x0} when x = ${x0}. Find y when x = ${X}. Find x when y = ${Y}.`, a: `${d(kk / X)}; ${d(kk / Y)}`, parts: [{ t: "num", v: r3(kk / X), label: "y" }, { t: "num", v: r3(kk / Y), label: "x" }] }; },
      "1-yellow-2": () => { const n = pick([4, 5, 6, 8]), p = 5 * int(10, 30), m = int(3, 12); return { q: `${n} cans cost £${((n * p) / 100).toFixed(2)}. How much do ${m} cans cost, in pounds?`, a: `£${((m * p) / 100).toFixed(2)}`, parts: [{ t: "num", v: r3((m * p) / 100), label: "Cost (£)" }] }; },
      "1-red-0": () => { const k = pick([60, 120, 180]), xs = [2, 5, 12, 15].filter((x) => k % x === 0); const a = 2, b = 5, Yc = pick([4, 6, 10].filter((v) => k % v === 0 && k / v !== b)), c = 12; return { q: `The table shows inverse proportion: x is ${a}, ${b}, ? and ${c}; y is ${k / a}, ?, ${Yc} and ?. Find the three missing values in order.`, a: `${k / b}; ${k / Yc}; ${k / c}`, parts: [{ t: "num", v: k / b, label: `y when x = ${b}` }, { t: "num", v: k / Yc, label: `x when y = ${Yc}` }, { t: "num", v: k / c, label: `y when x = ${c}` }] }; },
      "1-red-1": () => { const k = pick([30, 60, 24, 36]), [a, b] = pick([[3, 5], [2, 3], [3, 4], [4, 6], [2, 5]].filter(([a, b]) => k % a === 0 && k % b === 0)) || [3, 5], H = pick([2, 2.5, 3, 4].filter((h) => Number.isInteger(k / h) && k / h !== a && k / h !== b)); return { q: `${a} pumps empty a pond in ${k / a} hours. How long do ${b} pumps take? How many pumps would empty it in ${H} hours?`, a: `${k / b} hours; ${k / H}`, parts: [{ t: "num", v: k / b, label: "Hours" }, { t: "num", v: k / H, label: "Pumps" }] }; },
      "1-red-2": () => { const inv = r() < 0.6; if (inv) { const k = pick([24, 36, 48]), [a, b] = pick([[4, 6], [3, 8], [2, 12], [6, 8]].filter(([a, b]) => a * b === k)) || [4, 6], X = pick([2, 3, 12].filter((x) => k % x === 0 && x !== a && x !== b)); return { q: `x = ${a} goes with y = ${b}, and x = ${b} goes with y = ${a}. Direct or inverse? Find y when x = ${X}.`, a: `Inverse; ${k / X}`, parts: [{ t: "choice", opts: DIRINV, v: 1, label: "Type" }, { t: "num", v: k / X, label: "y" }] }; } const k = pick([2, 3, 1.5]), a = 4, b = 6, X = 10; return { q: `x = ${a} goes with y = ${d(k * a)}, and x = ${b} goes with y = ${d(k * b)}. Direct or inverse? Find y when x = ${X}.`, a: `Direct; ${d(k * X)}`, parts: [{ t: "choice", opts: DIRINV, v: 0, label: "Type" }, { t: "num", v: r3(k * X), label: "y" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Multiply each pair.", look: [/x is/] },
    "0-green-1": { how: 0, t: "Divide each y by its x.", look: [/x is/] },
    "0-green-2": { how: 0, t: "Line through (0, 0) or a curve? Then use the point.", look: [/Look at the graph/] },
    "0-yellow-0": { how: 1, t: "Double the speed: what happens to the time?", look: [/travels/] },
    "0-yellow-1": { how: 1, t: "Double the amount: what happens to the cost?", look: [/costs/] },
    "0-yellow-2": { how: 2, t: "Test y ÷ x and x × y.", look: [/x is 1/] },
    "0-red-0": { how: 0, t: "Test both, then give k.", look: [/x is/] },
    "0-red-1": { how: 0, t: "Test both. Decimals work the same.", look: [/x is 0.5/] },
    "0-red-2": { how: 2, t: "Use the first two pairs to find k.", look: [/x is 2/] },
    "1-green-0": { how: 0, t: "Multiply k by x.", look: [/y = /] },
    "1-green-1": { how: 0, t: "x = k ÷ y.", look: [/x × y =/] },
    "1-green-2": { how: 0, t: "k from the full row. y = kx; x = y ÷ k.", look: [/Look at the table/] },
    "1-yellow-0": { how: 1, t: "k = y ÷ x first.", look: [/directly/] },
    "1-yellow-1": { how: 1, t: "k = x × y first.", look: [/inversely/] },
    "1-yellow-2": { how: 2, t: "Direct: cost of one can.", look: [/cans cost/] },
    "1-red-0": { how: 0, t: "k from the full row: x × y.", look: [/inverse proportion/] },
    "1-red-1": { how: 2, t: "Pump-hours first.", look: [/pumps/] },
    "1-red-2": { how: 1, t: "Test the two pairs: same y ÷ x or same x × y?", look: [/goes with/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Direct or inverse generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: direct. Medium: inverse. Hard: decide first.",
  make(level) {
    const R = U8.R, P = U8.pick;
    if (level === "easy") { const k = P([1.5, 2.5, 3, 4]), x0 = 2, X = R(3, 12); return { q: `y is directly proportional to x. y = ${d(k * x0)} when x = ${x0}. Find y when x = ${X}.`, ans: r3(k * X), work: `k = ${d(k * x0)} ÷ ${x0} = ${k}. y = ${k} × ${X} = ${d(k * X)}.` }; }
    if (level === "medium") { const k = P([24, 36, 48, 60]), x0 = P([2, 3, 4]), X = P([6, 12, 8].filter((v) => k % v === 0)); return { q: `y is inversely proportional to x. y = ${k / x0} when x = ${x0}. Find y when x = ${X}.`, ans: k / X, work: `k = ${x0} × ${k / x0} = ${k}. y = ${k} ÷ ${X} = ${k / X}.` }; }
    const inv = Math.random() < 0.5, k = inv ? P([24, 36, 48]) : P([2, 3, 4]), xs = [2, 4, 6], ys = xs.map((x) => (inv ? k / x : k * x)), X = 12; return { q: `x is ${xs.join(", ")}. y is ${ys.join(", ")}. Find y when x = ${X}.`, ans: inv ? k / X : k * X, spec: PT(["x", "y"], xs.map((x, i) => [x, ys[i]]).concat([[X, "?"]])), work: inv ? `x × y = ${k}: inverse. ${k} ÷ ${X} = ${k / X}.` : `y ÷ x = ${k}: direct. ${k} × ${X} = ${k * X}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice tables", sub: "Table 1 and Table 2 are for Bronze 1–4, Silver 1–4 and Gold 1.", items: [{ label: "Table 1", spec: PT(["x", "y"], [[2, 6], [4, 12], [5, "?"], [8, "?"], ["?", 30]]) }, { label: "Table 2", spec: PT(["x", "y"], [[2, 20], [4, 10], [5, "?"], [8, "?"], ["?", 2.5]]) }] };

// ---------- Build it up: decide, find k, fill in ----------
const BUILDUP = (() => {
  const R = U8.R, P = U8.pick;
  const mix = () => { const inv = Math.random() < 0.5; if (inv) { const k = P([24, 36, 48, 60]), [a, b] = P([[2, 3], [3, 4], [2, 6], [4, 6]].filter(([a, b]) => k % a === 0 && k % b === 0)), X = P([12, 6, 8].filter((x) => k % x === 0 && x !== a && x !== b)); return { inv, k, a, b, ya: k / a, yb: k / b, X, ans: k / X }; } const k = P([1.5, 2.5, 3, 4]), a = 2, b = 4, X = R(5, 12); return { inv, k, a, b, ya: k * a, yb: k * b, X, ans: r3(k * X) }; };
  const pic = (M) => PT(["x", "y"], [[M.a, d(M.ya)], [M.b, d(M.yb)], [M.X, "?"]]);
  const q = () => "Is the table direct or inverse? Find the missing y.";
  const s1 = (M) => ({ kind: "pick", ans: M.inv ? "inverse" : "direct", options: [{ v: "direct", t: "Direct" }, { v: "inverse", t: "Inverse" }], label: "Direct or inverse?", why: () => (M.inv ? "x × y stays the same." : "y ÷ x stays the same."), hint: "test both" });
  const s2 = (M) => ({ kind: "num", ans: M.k, label: "The constant k", why: () => (M.inv ? `${M.a} × ${d(M.ya)}` : `${d(M.ya)} ÷ ${M.a}`), hint: M.inv ? "x × y" : "y ÷ x" });
  const s3 = (M) => ({ kind: "num", ans: M.ans, label: "The missing y", why: () => (M.inv ? `${M.k} ÷ ${M.X}` : `${M.k} × ${M.X}`), hint: M.inv ? "k ÷ x" : "k × x" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Decide", "New: direct or inverse?", (M) => [s1(M)]),
    card("The constant", "New: find k.", (M) => [s1(M), s2(M)]),
    card("Fill the gap", "New: use k.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "k =", ans: M.k, why: () => "Constant.", hint: "test both" },
        { kind: "num", pre: "y =", ans: M.ans, why: () => "Use k.", hint: "k × x or k ÷ x" }] }] }; } },
  ];
  return { 1: { title: "decide, then fill the gap", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
