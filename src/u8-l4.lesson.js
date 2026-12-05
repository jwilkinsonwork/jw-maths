// U8-L4 Gradient and the constant of proportionality: lesson-specific interactive code
const G2 = (a, b) => (b ? G2(b, a % b) : a);
const frac = (n, d) => { const g = G2(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
const r3 = (x) => Math.round(x * 1000) / 1000;
const ALT = (v) => (Math.abs(v * 1000 - Math.round(v * 1000)) > 1e-9 ? { alt: [Math.round(v * 100) / 100, r3(v)] } : {}); // 2/3 can also be typed as 0.67 or 0.667

// ---------- explorer: gradient and constant ----------
function mountExplorer(host) {
  const v = { rise: 6, run: 2 };
  const ctl = [["rise", "Rise", "accent1", 1, 12, 1], ["run", "Run", "accent3", 1, 8, 1]];
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${ctl.map(([id, n, c]) => `<div class="u6x-ctl"><b style="color:${COL[c]};min-width:auto">${n}</b><button type="button" data-d="${id}:-1" aria-label="less">−</button><span data-n="${id}"></span><button type="button" data-d="${id}:1" aria-label="more">+</button></div>`).join("")}</div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,360px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Gradient</b><span data-k></span></div><div class="u6pw"><b>Equation</b><span data-e></span></div><div class="u6pp"><b>Back the other way</b><span data-b></span></div><div class="u6pw"><b>Multiply them</b><span data-p></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    host.querySelectorAll("[data-n]").forEach((e) => (e.textContent = v[e.dataset.n]));
    const k = v.rise / v.run, X = 8, top = Math.max(12, k * X);
    q("[data-g]").innerHTML = graph(RLG([0, X, 1], niceAxis(Math.min(top, 48), 6), "x", "y", { lines: [LN([[0, 0], [Math.min(X, 48 / k), Math.min(k * X, 48)]]), { ...LN([[0, 0], [v.run, 0], [v.run, v.rise]], "accent1"), dash: true }], dots: [DT(v.run, v.rise, `(${v.run}, ${v.rise})`, "accent1", { dx: -2 })] }), 360);
    q("[data-k]").textContent = `${frac(v.rise, v.run)}${Number.isInteger(k) ? "" : ` = ${r3(k)}`}`; q("[data-e]").textContent = `y = ${frac(v.rise, v.run)} x`; q("[data-b]").textContent = `x = ${frac(v.run, v.rise)} y`; q("[data-p]").textContent = `${frac(v.rise, v.run)} × ${frac(v.run, v.rise)} = 1`;
    q("[data-why]").innerHTML = `Rise ${v.rise}, run ${v.run}: for every 1 across, up <b>${r3(k)}</b>. That is the constant from x to y. Going back from y to x, multiply by the <b>reciprocal</b>, ${frac(v.run, v.rise)}.`;
  }
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, d] = bt.dataset.d.split(":"), c = ctl.find((x) => x[0] === id); v[id] = Math.min(c[4], Math.max(c[3], v[id] + d * c[5])); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  gradient: (t) => { const s = 1 + (Math.floor(t / 1.2) % 4); return { spec: RLG([0, 5, 1], [0, 15, 3], "x", "y", { lines: [LN([[0, 0], [5, 15]]), { ...LN([[0, 0], [s, 0], [s, 3 * s]], "accent1"), dash: true }], dots: [DT(s, 3 * s)] }), cap: `Rise ${3 * s} ÷ run ${s} = <b>3</b>` }; },
  "constant of proportionality": (t) => ({ spec: RLG([0, 5, 1], [0, 15, 3], "x", "y", { lines: [LN([[0, 0], [5, 15]], "accent1")] }), cap: "y = <b>3</b>x: the gradient is the constant" }),
  reciprocal: (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: RLG([0, 16, 2], [0, 16, 2], "", "", { lines: [LN([[0, 0], [10, 16]], k ? "#C9D0E0" : "accent1"), LN([[0, 0], [16, 10]], k ? "accent3" : "#C9D0E0")], xl: 4, yl: 4 }), cap: k ? "km to miles: <b>× 5/8</b>" : "Miles to km: <b>× 8/5</b>" }; },
  "directly proportional": (t) => ({ spec: RLG([0, 5, 1], [0, 15, 3], "x", "y", { lines: [LN([[0, 0], [5, 15]], "accent1")], dots: [1, 2, 4].map((x) => DT(x, 3 * x)) }), cap: "Straight through (0, 0)" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  grad: (t) => { const s = 1 + (Math.floor(t / 1.2) % 4); return { spec: RLG([0, 5, 1], [0, 15, 3], "x", "y", { lines: [LN([[0, 0], [5, 15]]), { ...LN([[0, 0], [s, 0], [s, 3 * s]], "accent1"), dash: true }], dots: [DT(s, 3 * s)] }), step: `run ${s}`, cap: `${3 * s} ÷ ${s} = <b>3</b> every time` }; },
  swap: (t) => { const k = Math.floor(t / 2) % 2; return { spec: RLG([0, 16, 2], [0, 16, 2], "", "", { lines: [LN([[0, 0], [10, 16]], k ? "#C9D0E0" : "accent1"), LN([[0, 0], [16, 10]], k ? "accent3" : "#C9D0E0")], xl: 4, yl: 4 }), step: k ? "5/8" : "8/5", cap: k ? "The other way: <b>× 5/8</b>" : "One way: <b>× 8/5</b>" }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const RATES = [[1.25, "euros", 4], [1.2, "euros", 5], [1.5, "dollars", 2], [1.25, "dollars", 4]];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const G = {
      "0-green-0": () => { const k = int(2, 9), a = int(2, 5); return { q: "Look at the graph. What is its gradient?", a: `${k * a} ÷ ${a} = ${k}`, parts: [{ t: "num", v: k, label: "Gradient" }], graph: RLG([0, a + 1, 1], niceAxis(k * (a + 1), 6), "x", "y", { lines: [LN([[0, 0], [a + 1, k * (a + 1)]])], dots: [DT(a, k * a, `(${a}, ${k * a})`, "accent1", { dx: -1.8 })] }) }; },
      "0-green-1": () => { const g = int(2, 12), x = int(3, 12); return { q: `A line through the origin has gradient ${g}. What is y when x = ${x}?`, a: `${g * x}`, parts: [{ t: "num", v: g * x, label: "y" }] }; },
      "0-green-2": () => { const g = int(2, 9), O = [`y = ${g}x`, `y = x + ${g}`, `x = ${g}y`].map((o, i) => [o, i]).sort(() => r() - 0.5); return { q: `A line through the origin has gradient ${g}. Which is its equation: ${O.map((o) => o[0]).join(", ")}?`, a: `y = ${g}x`, parts: [{ t: "choice", opts: O.map((o) => o[0]), v: O.findIndex((o) => o[1] === 0), label: "Equation" }] }; },
      "0-yellow-0": () => { const k = int(2, 12), a = int(2, 6), b = int(7, 12); return { q: `A line goes through (0, 0) and (${a}, ${k * a}). Find its gradient and y when x = ${b}.`, a: `${k}; ${k * b}`, parts: [{ t: "num", v: k, label: "Gradient" }, { t: "num", v: k * b, label: "y" }] }; },
      "0-yellow-1": () => { const [w, u, ask] = pick([["water (litres) against time (minutes)", "litres a minute", (T) => `How many litres after ${T} minutes?`], ["distance (km) against time (hours)", "km an hour", (T) => `How far after ${T} hours?`], ["cost (£) against mass (kg)", "pounds per kg", (T) => `What do ${T} kg cost?`]]), k = pick([2.5, 3.5, 4, 6, 7.5, 12]), t = pick([2, 4]), T = int(5, 12); return { q: `A graph of ${w} goes through (0, 0) and (${t}, ${k * t}). How many ${u}? ${ask(T)}`, a: `${k}; ${k * T}`, parts: [{ t: "num", v: k, label: u.charAt(0).toUpperCase() + u.slice(1) }, { t: "num", v: k * T, label: "Answer" }] }; },
      "0-yellow-2": () => { let ka, kb; do { ka = int(2, 9); kb = int(2, 9); } while (ka === kb); const a = int(1, 4), b = int(1, 4); return { q: `Line A goes through (0, 0) and (${a}, ${ka * a}). Line B goes through (0, 0) and (${b}, ${kb * b}). Which is steeper? What is the gradient of the steeper line?`, a: `${ka > kb ? "A" : "B"}; ${Math.max(ka, kb)}`, parts: [{ t: "choice", opts: ["A", "B"], v: ka > kb ? 0 : 1, label: "Steeper" }, { t: "num", v: Math.max(ka, kb), label: "Gradient" }] }; },
      "0-red-0": () => { const g = pick([1.5, 2.5, 3.5, 0.5]), x = 2 * int(2, 6), on = r() < 0.5, y = g * x + (on ? 0 : 1), X = 2 * int(5, 12); return { q: `A line through the origin has gradient ${g}. Does it pass through (${x}, ${y})? Find x when y = ${g * X}.`, a: `${on ? "Yes" : "No"}; ${X}`, parts: [{ t: "choice", opts: ["Yes", "No"], v: on ? 0 : 1, label: "On the line?" }, { t: "num", v: X, label: "x" }] }; },
      "0-red-1": () => { let a, b; do { a = int(2, 9); b = int(2, 9); } while (a === b); const x = int(3, 10); return { q: `Two lines through the origin have gradients ${a} and ${b}. When x = ${x}, how far apart are they?`, a: `${Math.abs(a - b) * x}`, parts: [{ t: "num", v: Math.abs(a - b) * x, label: "Distance apart" }] }; },
      "0-red-2": () => { const k = pick([1.5, 2.5, 3, 4]), a = pick([2, 4]), m = pick([2, 3]), x = int(3, 9) * 2; return { q: `A line through the origin goes through (${a}, ${k * a}). A second line through the origin is ${m === 2 ? "twice" : "three times"} as steep. Find y on the second line when x = ${x}.`, a: `Gradients ${k} and ${k * m}: ${k * m * x}`, parts: [{ t: "num", v: k * m * x, label: "y" }] }; },
      "1-green-0": () => { const [k, cur, s] = pick(RATES), n = s * int(2, 9); return { q: `£1 = ${cur === "euros" ? "€" : "$"}${k}. How many ${cur} is £${n}?`, a: `${k * n}`, parts: [{ t: "num", v: r3(k * n), label: cur.charAt(0).toUpperCase() + cur.slice(1) }] }; },
      "1-green-1": () => { const [k, cur] = pick([[0.8, "euros"], [0.5, "dollars"], [0.4, "francs"], [0.75, "dollars"]]), d = Math.round(1 / (k - Math.floor(k)) * 0 + 1), m = int(2, 9) * (k === 0.75 ? 4 : 5); return { q: `From ${cur} to pounds the constant is ${k}: pounds = ${k} × ${cur}. How many pounds is ${m} ${cur}?`, a: `£${r3(k * m)}`, parts: [{ t: "num", v: r3(k * m), label: "Pounds" }] }; },
      "1-green-2": () => { const n = pick([2, 4, 5, 8, 10]); return { q: `What is the reciprocal of ${n}?`, a: `1/${n} = ${1 / n}`, parts: [{ t: "num", v: 1 / n, label: "Reciprocal" }] }; },
      "1-yellow-0": () => { const k = pick([2.5, 4, 5, 1.25, 2]), y = k * int(2, 12) * (k === 1.25 ? 4 : 1); return { q: `y = ${k}x. Write x = ? × y. Then find x when y = ${r3(y)}.`, a: `${r3(1 / k)}; ${r3(y / k)}`, parts: [{ t: "num", v: r3(1 / k), label: "x = ? × y" }, { t: "num", v: r3(y / k), label: "x" }] }; },
      "1-yellow-1": () => { const k = int(2, 9), a = int(2, 4), b = a * int(2, 3); return { q: `x is ${a} and ${b}, y is ${k * a} and ${k * b}. Find the constant from x to y and from y to x.`, a: `${k}; 1/${k}`, parts: [{ t: "num", v: k, label: "x to y" }, { t: "num", v: 1 / k, label: "y to x", ...ALT(1 / k) }] }; },
      "1-yellow-2": () => { const [c, u1, u2] = pick([[2.5, "inch", "cm"], [2.5, "inch", "centimetres"], [0.5, "pint", "litres"], [4, "gallon", "litres"]]), n = int(2, 12) * (c === 2.5 ? 5 : c === 0.5 ? 1 : 4); return { q: `1 ${u1} = ${c} ${u2}. What do you multiply ${u2} by to get ${u1}es? How many ${u1}es is ${n} ${u2}?`.replace(/inches|inchs/g, "inches").replace(/pintes|pints?es/g, "pints").replace(/gallones/g, "gallons"), a: `${r3(1 / c)}; ${r3(n / c)}`, parts: [{ t: "num", v: r3(1 / c), label: "Multiply by" }, { t: "num", v: r3(n / c), label: "Answer" }] }; },
      "1-red-0": () => { const [a, b, u1, u2] = pick([[5, 8, "miles", "km"], [4, 5, "pounds", "euros"], [2, 5, "inches", "cm"]]), N = b * int(5, 20); return { q: `${a} ${u1} = ${b} ${u2}. Find the constant from ${u1} to ${u2} and from ${u2} to ${u1}. Convert ${N} ${u2} to ${u1}.`, a: `${b / a}; ${a / b}; ${(N * a) / b}`, parts: [{ t: "num", v: b / a, label: `${u1} to ${u2}` }, { t: "num", v: a / b, label: `${u2} to ${u1}` }, { t: "num", v: (N * a) / b, label: u1.charAt(0).toUpperCase() + u1.slice(1) }] }; },
      "1-red-1": () => { let a, b; do { a = int(2, 9); b = int(2, 12); } while (a === b || G2(a, b) === Math.min(a, b) && b % a === 0); return { q: `A graph of y against x goes through (0, 0) and (${a}, ${b}). What is the gradient of the graph of x against y?`, a: `${frac(a, b)}`, parts: [{ t: "num", v: a / b, label: "Gradient", ...ALT(a / b) }] }; },
      "1-red-2": () => { let p, q2; do { p = int(2, 7); q2 = int(2, 9); } while (p === q2 || G2(p, q2) > 1); const b = p * int(2, 9); return { q: `The constant from a to b is ${p}/${q2}. What is the constant from b to a? If b = ${b}, find a.`, a: `${q2}/${p}; ${(b * q2) / p}`, parts: [{ t: "num", v: q2 / p, label: "b to a", ...ALT(q2 / p) }, { t: "num", v: (b * q2) / p, label: "a" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Rise ÷ run from the origin to the point.", look: [/gradient/] },
    "0-green-1": { how: 0, t: "y = gradient × x.", look: [/gradient \d+/] },
    "0-green-2": { how: 0, t: "Direct proportion: y = kx.", look: [/Which/] },
    "0-yellow-0": { how: 0, t: "Gradient = y ÷ x for the point. Then multiply.", look: [/goes through/] },
    "0-yellow-1": { how: 1, t: "The gradient is the rate: y-units per x-unit.", look: [/goes through/] },
    "0-yellow-2": { how: 2, t: "Gradient of each: y ÷ x.", look: [/Line A/] },
    "0-red-0": { how: 0, t: "Multiply the x by the gradient. Is that the y?", look: [/pass through/] },
    "0-red-1": { how: 2, t: "Find each y at that x.", look: [/gradients/] },
    "0-red-2": { how: 2, t: "Gradient of the first, then double or triple it.", look: [/as steep/] },
    "1-green-0": { how: 0, t: "Multiply the pounds by the rate.", look: [/£1 =/] },
    "1-green-1": { how: 0, t: "Multiply by the constant given.", look: [/constant is/] },
    "1-green-2": { how: 2, t: "1 ÷ the number.", look: [/reciprocal/] },
    "1-yellow-0": { how: 1, t: "The reciprocal of k. Then multiply y by it.", look: [/y = /] },
    "1-yellow-1": { how: 1, t: "y ÷ x one way, x ÷ y the other.", look: [/x is/] },
    "1-yellow-2": { how: 0, t: "The reciprocal of the conversion number.", look: [/1 \w+ =/] },
    "1-red-0": { how: 2, t: "b ÷ a one way, a ÷ b the other.", look: [/=/] },
    "1-red-1": { how: 2, t: "Swap the axes: run becomes rise.", look: [/x against y/] },
    "1-red-2": { how: 2, t: "Flip the fraction. Then multiply b by it.", look: [/constant/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Gradient and reciprocal generator", intro: "A new question every time. Pick your level. Each question asks for one number. Fractions like 3/4 are fine.",
  note: "Easy: the gradient of a line through the origin. Medium: convert back with a reciprocal. Hard: the gradient with the axes swapped.",
  make(level) {
    const R = U8.R, P = U8.pick;
    if (level === "easy") { const k = R(2, 12), a = R(2, 6); return { q: `A direct proportion line goes through (0, 0) and (${a}, ${k * a}). What is its gradient?`, ans: k, work: `${k * a} ÷ ${a} = ${k}.` }; }
    if (level === "medium") { const [a, b] = P([[5, 8], [4, 5], [2, 5], [3, 4]]), N = b * R(3, 15); return { q: `${a} units of A = ${b} units of B. Convert ${N} units of B into A.`, ans: (N * a) / b, work: `Multiply by ${a}/${b}: ${N} × ${a} ÷ ${b} = ${(N * a) / b}.` }; }
    let a, b; do { a = R(2, 9); b = R(2, 12); } while (a === b); return { q: `A graph of y against x goes through (0, 0) and (${a}, ${b}). What is the gradient of the graph of x against y? (A fraction is fine.)`, ans: a / b, work: `${a}/${b} = ${frac(a, b)}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "practice graph", sub: "Graph 1 is for Bronze 1–3, Silver 1 and 2, and Gold 1.", items: [{ label: "Graph 1: cost of apples", spec: RLG([0, 8, 1], [0, 20, 2], "Mass (kg)", "Cost (£)", { lines: [LN([[0, 0], [8, 20]])], dots: [DT(4, 10, "(4, 10)", "accent1", { dx: -1.8 })], yl: 4 }) }] };

// ---------- Build it up: the constant both ways ----------
const BUILDUP = (() => {
  const R = U8.R, P = U8.pick;
  const mix = () => { const [a, b, u1, u2] = P([[5, 8, "miles", "km"], [4, 5, "pounds", "euros"], [2, 5, "inches", "cm"], [3, 4, "cups", "loaves"]]), N = b * R(3, 12); return { a, b, u1, u2, N }; };
  const pic = (M) => PT([M.u1.charAt(0).toUpperCase() + M.u1.slice(1), M.u2.charAt(0).toUpperCase() + M.u2.slice(1)], [[M.a, M.b], ["?", M.N]]);
  const q = (M) => `${M.a} ${M.u1} = ${M.b} ${M.u2}. Find the constant from ${M.u1} to ${M.u2}, then from ${M.u2} to ${M.u1}, then convert ${M.N} ${M.u2} to ${M.u1}.`;
  const s1 = (M) => ({ kind: "num", ans: M.b / M.a, label: `From ${M.u1} to ${M.u2}: <b>${M.u2} ÷ ${M.u1}</b>`, why: () => "b ÷ a.", hint: `${M.b} ÷ ${M.a}` });
  const s2 = (M) => ({ kind: "num", ans: M.a / M.b, label: `From ${M.u2} to ${M.u1}: <b>the reciprocal</b>`, why: () => "Flip the fraction.", hint: `${M.a}/${M.b}` });
  const s3 = (M) => ({ kind: "num", ans: (M.N * M.a) / M.b, label: `${M.N} ${M.u2} in ${M.u1}`, why: () => "Multiply by the reciprocal.", hint: `${M.N} × ${M.a}/${M.b}` });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("One way", "New: b ÷ a.", (M) => [s1(M)]),
    card("The other way", "New: the reciprocal.", (M) => [s1(M), s2(M)]),
    card("Convert back", "New: use the reciprocal.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "one way:", ans: M.b / M.a, why: () => "Divide.", hint: "Divide." },
        { kind: "num", pre: "other way:", ans: M.a / M.b, why: () => "Reciprocal.", hint: "Flip." },
        { kind: "num", pre: "answer:", ans: (M.N * M.a) / M.b, why: () => "Multiply.", hint: "Multiply." }] }] }; } },
  ];
  return { 1: { title: "the constant both ways", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
