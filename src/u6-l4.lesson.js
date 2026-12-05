// U6-L4 Equal proportion: lesson-specific interactive code
const { R: rI, pick: pK, fr: FR6, rat: RAT, bar: BAR, simp: SIMP, gcd: GCD, fmt: FMT } = U6;
const RTAB = (heads, rows, arrows) => ({ rtab: { heads, rows, arrows } });
const money = (p) => (p >= 100 ? `£${(p / 100).toFixed(p % 100 ? 2 : 0)}` : `${p}p`);
// a coordinate grid from (0, 0) with lines through the origin and points
const GRID = (xmax, ymax, lines = [], pts = [], o = {}) => { const ys = o.ys || (ymax > 24 ? 5 : 1);
  return { xr: [0, xmax, 1], yr: [0, ymax, ys], axisAtMin: true, xTitle: o.xt || "x", yTitle: o.yt || "y", yLabelStep: o.ylab || (ymax > 24 ? 10 : ymax > 12 ? 2 : 1), xLabelStep: xmax > 12 ? 2 : 1,
    lines: lines.map(([m, color, label, lx, ly]) => ({ m, c: 0, color, label, lx, ly })), pts: pts.map(([x, y, color, label]) => ({ x, y, color, label })) }; };

// ---------- explorer: the ratio grapher ----------
function mountExplorer(host) {
  const v = { a: 2, b: 3, c: 1, d: 3 };
  host.innerHTML = `<div class="u6x"><div class="u6x-top">
    ${[["a", "A: x", "accent1"], ["b", "A: y", "accent1"], ["c", "B: x", "accent3"], ["d", "B: y", "accent3"]].map(([id, n, c]) => `<div class="u6x-ctl"><b style="color:${COL[c]};min-width:46px">${n}</b><button type="button" data-d="${id}:-1" aria-label="less">−</button><span data-n="${id}"></span><button type="button" data-d="${id}:1" aria-label="more">+</button></div>`).join("")}
    <button type="button" data-rand>🎲 New</button></div>
    <div class="u6x-pic"><div data-g style="width:min(100%,380px);margin:auto"></div><div data-tab></div></div>
    <div class="u6x-read"><div class="u6pp"><b>A: unit rate</b><span data-ra></span></div><div class="u6pw"><b>B: unit rate</b><span data-rb></span></div><div class="u6pp"><b>Equation of A</b><span data-ea></span></div><div class="u6pw"><b>Steeper</b><span data-st></span></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s), r2 = (x) => +x.toFixed(2);
  function draw() {
    const { a, b, c, d } = v, ma = b / a, mb = d / c, X = 10, Y = Math.max(10, Math.ceil((Math.max(ma, mb) * X) / 5) * 5);
    host.querySelectorAll("[data-n]").forEach((e) => (e.textContent = v[e.dataset.n]));
    const pa = [], pb = []; for (let k = 1; k * a <= X && k * b <= Y; k++) pa.push([k * a, k * b, "accent1"]); for (let k = 1; k * c <= X && k * d <= Y; k++) pb.push([k * c, k * d, "accent3"]);
    q("[data-g]").innerHTML = graph(GRID(X, Y, [[ma, "accent1"], [mb, "accent3"]], [...pa, ...pb], { ys: Y > 24 ? 5 : 1 }), 380);
    q("[data-tab]").innerHTML = graph(RTAB(["A: x", "A: y"], pa.slice(0, 4).map((p) => [p[0], p[1]])), 240);
    q("[data-ra]").textContent = `${r2(ma)} per 1`; q("[data-rb]").textContent = `${r2(mb)} per 1`; q("[data-ea]").textContent = `y = ${r2(ma)}x`;
    q("[data-st]").textContent = Math.abs(ma - mb) < 1e-9 ? "the same" : ma > mb ? "Line A" : "Line B";
    q("[data-why]").innerHTML = `Line A plots ${RAT([a, b])}, ${RAT([2 * a, 2 * b])}, ${RAT([3 * a, 3 * b])}, … as points. They all sit on one straight line through (0, 0), because y is always ${r2(ma)} × x. ${Math.abs(ma - mb) < 1e-9 ? `${RAT([c, d])} is equivalent to ${RAT([a, b])}, so the lines are the same.` : `Line ${ma > mb ? "A" : "B"} is steeper: its unit rate is bigger.`}`;
  }
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, dd] = bt.dataset.d.split(":"); v[id] = Math.min(9, Math.max(1, v[id] + +dd)); draw(); }));
  q("[data-rand]").onclick = () => { v.a = rI(1, 5); v.b = rI(1, 9); v.c = rI(1, 5); v.d = rI(1, 9); draw(); };
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  rate: (t) => { const k = 1 + (Math.floor(t / 1.3) % 4); return { spec: RTAB(["Minutes", "Litres"], [...Array(k)].map((_, i) => [2 * (i + 1), 3 * (i + 1)])), cap: `Every 2 minutes, 3 more litres: litres : minutes = <b>3 : 2</b>` }; },
  "unit rate": (t) => { const C = [[2, 3], [4, 10], [5, 8]], [m, l] = C[Math.floor(t / 3) % C.length]; return { spec: RTAB(["Minutes", "Litres"], [[m, l], [1, +(l / m).toFixed(2)]], [{ from: 0, to: 1, t: `÷ ${m}` }]), cap: `${l} litres in ${m} minutes: <b>${+(l / m).toFixed(2)} litres per minute</b>` }; },
  proportional: (t) => { const n = 1 + (Math.floor(t / 1.2) % 4); return { spec: GRID(8, 12, [[1.5, "accent3"]], [...Array(n)].map((_, i) => [2 * (i + 1) > 8 ? 8 : 2 * (i + 1), 3 * (i + 1) > 12 ? 12 : 3 * (i + 1), "accent1"])), cap: "Double x, and y doubles too: a straight line through (0, 0)" }; },
  gradient: (t) => { const C = [[2, 6], [4, 6], [3, 9]], [x, y] = C[Math.floor(t / 3) % C.length]; return { spec: { ...GRID(6, 10, [[y / x, "accent3"]], [[x, y, "accent1", `(${x}, ${y})`]]), tris: [{ x1: 0, y1: 0, x2: x, y2: y, color: "accent1" }] }, cap: `rise ${y} ÷ run ${x} = <b>${+(y / x).toFixed(2)}</b>` }; },
  origin: (t) => { const C = [1, 2, 0.5], m = C[Math.floor(t / 3) % C.length]; return { spec: GRID(6, 6, [[m, "accent3"]], [[0, 0, "accent1", "(0, 0)"]]), cap: "0 minutes, 0 litres: every ratio line starts at <b>(0, 0)</b>" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // a tap: the ratio table grows a row at a time
  rate: (t) => { const k = 1 + (Math.floor(t / 1.5) % 5), R = [[1, 1.5], [2, 3], [4, 6], [6, 9], [10, 15]];
    return { spec: RTAB(["Minutes", "Litres"], R.slice(0, k)), step: `${R[k - 1][0]} min : ${R[k - 1][1]} l`, cap: k === 1 ? "The unit rate: <b>1.5 litres every minute</b>" : `${R[k - 1][0]} minutes × 1.5 = <b>${R[k - 1][1]} litres</b>` }; },
  // equivalent ratios landing on a line through the origin
  graph: (t) => { const k = Math.floor(t / 1.2) % 6, P = [[2, 3], [4, 6], [6, 9], [8, 12]].slice(0, Math.min(k, 4));
    return { spec: GRID(8, 12, k >= 5 ? [[1.5, "accent3"]] : [], P.map(([x, y]) => [x, y, "accent1", `(${x}, ${y})`])), step: k >= 5 ? "y = 1.5x" : P.length ? RAT(P[P.length - 1]) : "2 : 3", cap: k >= 5 ? "A straight line through the origin. Gradient 1.5: the unit rate" : "Plot 2 : 3 and its equivalent ratios as points" }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const cop = (lo, hi) => { let a, b; do { a = int(lo, hi); b = int(lo, hi); } while (a === b || GCD(a, b) !== 1); return [a, b]; };
    const G = {
      "0-green-0": () => { const m = int(2, 5), k = int(2, 9); return { q: `A tap fills ${m * k} litres in ${m} minutes. How many litres does it fill per minute? (Divide the litres by the minutes.)`, a: `${m * k} ÷ ${m} = ${k} litres per minute`, parts: [{ t: "num", v: k, label: "Litres per minute" }], graph: RTAB(["Minutes", "Litres"], [[m, m * k], [1, "?"]], [{ from: 0, to: 1, t: `÷ ${m}` }]) }; },
      "0-green-1": () => { const p = pick([15, 20, 25, 30, 35, 40, 45]), a = int(2, 5), b = int(6, 9); return { q: `Pencils cost ${p}p each. How much do ${a} pencils cost? How much do ${b} pencils cost? (Answer in pence.)`, a: `${a * p}p and ${b * p}p`, parts: [{ t: "num", v: a * p, label: `${a} pencils (p)` }, { t: "num", v: b * p, label: `${b} pencils (p)` }] }; },
      "0-green-2": () => { const h = int(2, 4), s = pick([30, 40, 45, 50, 60]), n = int(5, 8); return { q: `A car travels ${h * s} miles in ${h} hours at a steady speed. How far does it go in 1 hour? In ${n} hours?`, a: `${s} miles, then ${n * s} miles`, parts: [{ t: "num", v: s, label: "Miles in 1 hour" }, { t: "num", v: n * s, label: `Miles in ${n} hours` }] }; },
      "0-yellow-0": () => { const unit = pick([150, 250, 125, 175, 120, 80]), m = pick([4, 5, 6, 8]), n = pick([3, 7, 9, 10, 12].filter((x) => x !== m)); return { q: `${m} metres of ribbon costs ${money(unit * m)}. How much do ${n} metres cost?`, a: `${money(unit)} a metre: ${money(unit * n)}`, parts: [{ t: "num", v: (unit * n) / 100, label: "Cost (£)" }] }; },
      "0-yellow-1": () => { const m = int(3, 6), k = int(6, 12); let n = int(5, 12); while (n === m) n = int(5, 12); return { q: `A machine fills ${m * k} bottles in ${m} minutes. How long does it take to fill ${n * k} bottles?`, a: `${k} bottles a minute: ${n * k} ÷ ${k} = ${n} minutes`, parts: [{ t: "num", v: n, label: "Minutes" }] }; },
      "0-yellow-2": () => { let a, b, pa, pb; do { a = int(3, 6); b = int(a + 1, 10); pa = pick([60, 65, 70, 75, 80, 85, 90]); pb = pick([60, 65, 70, 75, 80, 85, 90]); } while (pa === pb); return { q: `Shop A sells ${a} cans for ${money(a * pa)}. Shop B sells ${b} cans for ${money(b * pb)}. Which shop is better value?`, a: `A: ${pa}p a can. B: ${pb}p a can. Shop ${pa < pb ? "A" : "B"}`, parts: [{ t: "choice", opts: ["Shop A", "Shop B"], v: pa < pb ? 0 : 1, label: "Better value" }] }; },
      "0-red-0": () => { let p, g, have; do { p = pick([4, 5, 6, 8]); g = pick([60, 70, 75, 80, 90, 120]); have = pick([1000, 1500, 2000]); } while (have % g === 0); return { q: `A recipe for ${p} people needs ${p * g} g of rice. Kim has ${have / 1000} kg of rice. What is the largest number of people she can feed?`, a: `${g} g each. ${have} ÷ ${g} = ${+(have / g).toFixed(1)}, so ${Math.floor(have / g)} people`, parts: [{ t: "num", v: Math.floor(have / g), label: "People" }] }; },
      "0-red-1": () => { const [a, b] = pick([[5, 6], [4, 5], [2, 3], [5, 7], [10, 13], [4, 7]]), k = int(3, 9), j = int(4, 12); return { q: `£${a} buys ${b} euros. How many euros does £${a * k} buy? How many pounds do you need for ${b * j} euros?`, a: `× ${k}: ${b * k} euros. ${b * j} ÷ ${b} = ${j}, × ${a}: £${a * j}`, parts: [{ t: "num", v: b * k, label: "Euros" }, { t: "num", v: a * j, label: "Pounds" }] }; },
      "0-red-2": () => { const [s, ml] = pick([[4, 6], [2, 5], [3, 4], [4, 10], [5, 2]]), n = pick([6, 8, 10, 12, 20].filter((x) => (x * ml) % s === 0)), on = r() < 0.5, k = int(2, 4), P = on ? [s * k, ml * k] : [s * k, ml * k + 1];
        return { q: `A tap drips ${ml} ml every ${s} seconds. How much drips in ${n} seconds? Is the point (${P[0]}, ${P[1]}) on the same straight line through (0, 0)? (x is seconds, y is ml.)`, a: `${ml / s} ml a second: ${(n * ml) / s} ml. ${on ? `Yes: (${P[0]}, ${P[1]}) is ${s} : ${ml} × ${k}` : `No: ${s} : ${ml} × ${k} is (${s * k}, ${ml * k}), not (${P[0]}, ${P[1]})`}`, parts: [{ t: "num", v: (n * ml) / s, label: "ml" }, { t: "yn", v: on, label: "On the line?" }] }; },
      "1-green-0": () => { const k = int(2, 9); return { q: `Red : blue = 1 : ${k}. Write the coordinates (red, blue) for 1, 2 and 3 red: (1, ?), (2, ?), (3, ?).`, a: `(1, ${k}), (2, ${2 * k}), (3, ${3 * k})`, parts: [1, 2, 3].map((x) => ({ t: "num", v: x * k, label: `(${x}, ?)` })) }; },
      "1-green-1": () => { const k = int(2, 4), x = int(2, 4); return { q: `The line on the grid shows the ratio x : y = 1 : ${k}. What is y when x = ${x}?`, a: `y = ${k} × ${x} = ${k * x}`, parts: [{ t: "num", v: k * x, label: "y" }], graph: GRID(5, 5 * k, [[k, "accent3"]], [[1, k, "accent1"], [2, 2 * k, "accent1"]]) }; },
      "1-green-2": () => { const x = int(2, 5), m = int(2, 6); return { q: `A line goes through (0, 0) and (${x}, ${x * m}). What is its gradient? (Rise ÷ run.)`, a: `${x * m} ÷ ${x} = ${m}`, parts: [{ t: "num", v: m, label: "Gradient" }] }; },
      "1-yellow-0": () => { const [a, b] = cop(2, 7), n = a * int(2, 5); return { q: `The points (${a}, ${b}) and (${2 * a}, ${2 * b}) are on a line through the origin. What is y when x = ${n}?`, a: `${n} = ${a} × ${n / a}, so y = ${b} × ${n / a} = ${(b * n) / a}`, parts: [{ t: "num", v: (b * n) / a, label: "y" }] }; },
      "1-yellow-1": () => { const [a, b] = cop(2, 7), k1 = int(2, 5), k2 = int(2, 5), on1 = r() < 0.5, on2 = !on1 || r() < 0.3; const P1 = on1 ? [a * k1, b * k1] : [a * k1, b * k1 + pick([-2, -1, 1, 2])], P2 = on2 ? [a * (k2 + 1), b * (k2 + 1)] : [a * (k2 + 1), b * (k2 + 1) + pick([-2, -1, 1, 2])];
        return { q: `A line through the origin shows the ratio x : y = ${a} : ${b}. Is (${P1.join(", ")}) on it? Is (${P2.join(", ")}) on it?`, a: `(${P1.join(", ")}) ${on1 ? "yes" : `no, it would be (${a * k1}, ${b * k1})`}; (${P2.join(", ")}) ${on2 ? "yes" : `no, it would be (${a * (k2 + 1)}, ${b * (k2 + 1)})`}`, parts: [{ t: "yn", v: on1, label: `(${P1.join(", ")})?` }, { t: "yn", v: on2, label: `(${P2.join(", ")})?` }] }; },
      "1-yellow-2": () => { const kg = int(2, 5), p = int(3, 9), n = int(4, 9); return { q: `The cost of cheese is a line through (0, 0) and (${kg}, ${kg * p}), where x is kg and y is £. What is the cost per kg? What do ${n} kg cost?`, a: `£${p} per kg, £${n * p}`, parts: [{ t: "num", v: p, label: "£ per kg" }, { t: "num", v: n * p, label: `${n} kg (£)` }] }; },
      "1-red-0": () => { let a, b, c, d; do { [a, b] = cop(1, 5); [c, d] = cop(1, 9); } while (b <= a || d <= c || b * c === a * d || Math.abs(b / a - d / c) > 1); return { q: `Line A shows x : y = ${a} : ${b} and line B shows x : y = ${c} : ${d}. Which line is steeper?`, a: `A: ${+(b / a).toFixed(2)}, B: ${+(d / c).toFixed(2)}. Line ${b / a > d / c ? "A" : "B"}`, parts: [{ t: "choice", opts: ["Line A", "Line B"], v: b / a > d / c ? 0 : 1, label: "Steeper" }] }; },
      "1-red-1": () => { const x = int(2, 4), m = pick([1.5, 2.5, 3.5, 4.5, 2, 3]), k = pick([2, 3]), Y = m * x * pick([2, 3, 4, 5].filter((z) => z !== k && z !== 1)); return { q: `The points (${x}, ${m * x}) and (${k * x}, ${k * m * x}) lie on a line through the origin. Find the gradient, and find x when y = ${Y}.`, a: `Gradient ${m}. ${Y} ÷ ${m} = ${Y / m}`, parts: [{ t: "num", v: m, label: "Gradient" }, { t: "num", v: Y / m, label: "x" }] }; },
      "1-red-2": () => { const f = int(2, 5), p = int(2, 4), a = int(1, 3), b = 2 * a; return { q: `A taxi charges a £${f} fixed fee plus £${p} per mile. Find the cost of ${a} mile${a > 1 ? "s" : ""} and of ${b} miles. Are miles and cost in equal proportion?`, a: `£${f + p * a} and £${f + p * b}. No: double the miles doesn't double the cost`, parts: [{ t: "num", v: f + p * a, label: `${a} mile${a > 1 ? "s" : ""} (£)` }, { t: "num", v: f + p * b, label: `${b} miles (£)` }, { t: "yn", v: false, label: "Equal proportion?" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Litres ÷ minutes gives the litres for one minute.", look: [/\d+ litres in \d+ minutes/] },
    "0-green-1": { how: 0, t: "Multiply the cost of one pencil.", look: [/\d+p each/] },
    "0-green-2": { how: 0, t: "Divide the miles by the hours, then multiply.", look: [/\d+ miles in \d+ hours/] },
    "0-yellow-0": { how: 1, t: "Find the cost of 1 metre first.", look: [/costs £?\d/] },
    "0-yellow-1": { how: 0, t: "How many bottles in 1 minute?", look: [/\d+ bottles in \d+ minutes/] },
    "0-yellow-2": { how: 2, t: "Find the cost of one can in each shop.", look: [/\d+ cans for/] },
    "0-red-0": { how: 0, t: "How much rice for 1 person? You can't feed part of a person.", look: [/needs \d+ g/] },
    "0-red-1": { how: 0, t: "Use a ratio table: pounds and euros.", look: [/buys \d+ euros/] },
    "0-red-2": { how: 0, t: "How much drips in 1 second? For the point, check it's the same ratio.", look: [/\d+ ml every \d+ seconds/] },
    "1-green-0": { how: 0, t: "For every 1 red there are this many blue.", look: [/1 : \d+/] },
    "1-green-1": { how: 0, t: "Go across to x on the grid, then up to the line.", look: [/x = \d+/] },
    "1-green-2": { how: 1, t: "Rise ÷ run: how far up for how far across.", look: [/\(\d+, \d+\)/] },
    "1-yellow-0": { how: 2, t: "What is x multiplied by? Do the same to y.", look: [/x = \d+/] },
    "1-yellow-1": { how: 2, t: "Find the multiplier from x, then check y.", look: [/= \d+ : \d+/] },
    "1-yellow-2": { how: 1, t: "The gradient is the cost of 1 kg.", look: [/\(\d+, \d+\)/] },
    "1-red-0": { how: 1, t: "Find each unit rate: y ÷ x.", look: [/= \d+ : \d+/] },
    "1-red-1": { how: 1, t: "Gradient = y ÷ x. Then divide the y by the gradient.", look: [/y = \d/] },
    "1-red-2": { how: 2, t: "Does doubling the miles double the cost?", look: [/fixed fee/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: rates and graphs generator ----------
const EXT = u6Ext({
  title: "Rates and graphs generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: the unit rate. Medium: use the unit rate, and gradients. Hard: working backwards and lines through the origin.",
  visLabel: "Show a diagram",
  make(level) {
    const R = U6.R, P = U6.pick;
    if (level === "easy") { const m = R(2, 6), k = R(2, 12); return { q: `A pump moves ${m * k} litres in ${m} minutes. How many litres per minute?`, ans: k, spec: RTAB(["Minutes", "Litres"], [[m, m * k], [1, "?"]]), work: `${m * k} ÷ ${m} = ${k} litres per minute.` }; }
    if (level === "medium") { const kind = P(["use", "grad", "time"]);
      if (kind === "use") { const unit = P([40, 60, 75, 120, 150]), m = P([2, 4, 5]), n = P([3, 6, 7, 9]); return { q: `${m} kg of plums cost ${money(unit * m)}. How much do ${n} kg cost, in pounds?`, ans: (unit * n) / 100, work: `${money(unit)} per kg, so ${n} × ${money(unit)} = ${money(unit * n)}.` }; }
      if (kind === "grad") { const x = R(2, 6), m = P([2, 3, 4, 1.5, 2.5]); return { q: `A line goes through (0, 0) and (${x}, ${m * x}). What is its gradient?`, ans: m, spec: GRID(Math.max(6, x + 1), Math.ceil(m * (x + 1)), [[m, "accent3"]], [[x, m * x, "accent1", `(${x}, ${m * x})`]]), work: `Rise ÷ run: ${m * x} ÷ ${x} = ${m}.` }; }
      const m = R(3, 6), k = R(4, 10); let n = R(5, 12); while (n === m) n = R(5, 12); return { q: `A machine makes ${m * k} badges in ${m} minutes. How many minutes to make ${n * k} badges?`, ans: n, work: `${k} badges a minute: ${n * k} ÷ ${k} = ${n} minutes.` }; }
    const kind = P(["back", "x", "max"]);
    if (kind === "back") { let a, b; do { a = R(2, 6); b = R(2, 9); } while (a === b || GCD(a, b) > 1); const k = R(2, 6); return { q: `The points (${a}, ${b}) and (${a * k}, y) are on a line through the origin. Find y.`, ans: b * k, work: `${a * k} = ${a} × ${k}, so y = ${b} × ${k} = ${b * k}.` }; }
    if (kind === "x") { const m = P([1.5, 2.5, 3, 4, 0.5]), x = R(4, 12), Y = m * x; return { q: `A line through the origin has gradient ${m}. Find x when y = ${Y}.`, ans: x, work: `y = ${m}x, so x = ${Y} ÷ ${m} = ${x}.` }; }
    let p, g; do { p = P([4, 5, 6, 8]); g = P([60, 70, 75, 80, 90]); } while (1000 % g === 0); return { q: `A recipe for ${p} people uses ${p * g} g of flour. What is the largest number of people 1 kg of flour can feed?`, ans: Math.floor(1000 / g), work: `${g} g each. 1000 ÷ ${g} = ${+(1000 / g).toFixed(1)}, so ${Math.floor(1000 / g)} people.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 1 };
const PRACTICE_VIS = { title: "practice graph", sub: "Graph 1 is for Bronze question 4.", items: [{ label: "Graph 1", spec: GRID(6, 15, [[2.5, "accent3"]], [[2, 5, "accent1", "(2, 5)"]]) }] };

// ---------- Build it up: find and use a unit rate, one step at a time ----------
const BUILDUP = (() => {
  const R = U6.R;
  const mix = () => { const m = R(2, 6), k = R(2, 9); let n = R(3, 12); while (n === m) n = R(3, 12); return { m, k, n, L: m * k }; };
  const pic = (M) => RTAB(["Minutes", "Litres"], [[M.m, M.L], [1, "?"], [M.n, "?"]]);
  const one = (M) => ({ kind: "num", ans: M.k, label: "How many litres in <b>1 minute</b>?", why: () => "Divide the litres by the minutes.", hint: `${M.L} ÷ ${M.m}` });
  const many = (M) => ({ kind: "num", ans: M.k * M.n, label: `How many litres in <b>${M.n} minutes</b>?`, why: () => "Multiply the litres for one minute.", hint: `${M.n} × one minute` });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A tap fills ${M.L} litres in ${M.m} minutes. How many litres does it fill in ${M.n} minutes?`, spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("The amount for one", "New: divide to find the litres in 1 minute.", (M) => [one(M)]),
    card("Then multiply", "New: multiply for the minutes you need.", (M) => [one(M), many(M)]),
    card("All together", "Both steps together.", (M) => [one(M), many(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: `A tap fills ${M.L} litres in ${M.m} minutes. How many litres does it fill in ${M.n} minutes?`, spec: pic(M), steps: [
      { kind: "page", label: "Write the litres for 1 minute, then for the minutes asked. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "1 minute:", ans: M.k, why: () => "Litres ÷ minutes.", hint: "Divide." },
        { kind: "num", pre: `${M.n} minutes:`, ans: M.k * M.n, why: () => "Multiply.", hint: "Multiply." }] }] }; } },
  ];
  return { 0: { title: "find and use a unit rate", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
