// U7-L2 Piecewise relationships (1): lesson-specific interactive code
const { R: rI, pick: pK, gcd: GCD, fmt: FMT } = U7;
const corners = (s, secs) => { const P = [[0, s]]; for (const [rate, t] of secs) { const [x, y] = P[P.length - 1]; if (t > 0) P.push([x + t, y + rate * t]); } return P; };
const r2 = (x) => +(+x).toFixed(2);

// ---------- explorer: the section builder ----------
function mountExplorer(host) {
  const v = { s: 0, r1: 10, t1: 4, r2: 5, t2: 3, r3: 0, t3: 2 };
  const ctl = [["s", "Start (litres)", "accent5", 0, 50, 5], ["r1", "Section 1: litres/min", "accent1", 0, 20, 1], ["t1", "minutes", "accent1", 0, 6, 1], ["r2", "Section 2: litres/min", "accent3", 0, 20, 1], ["t2", "minutes", "accent3", 0, 6, 1], ["r3", "Section 3: litres/min", "accent4", 0, 20, 1], ["t3", "minutes", "accent4", 0, 6, 1]];
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${ctl.map(([id, n, c]) => `<div class="u6x-ctl"><b style="color:${COL[c]};min-width:auto">${n}</b><button type="button" data-d="${id}:-1" aria-label="less">−</button><span data-n="${id}"></span><button type="button" data-d="${id}:1" aria-label="more">+</button></div>`).join("")}</div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,360px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>At the end</b><span data-e></span></div><div class="u6pw"><b>Fastest section</b><span data-f></span></div><div class="u6pp"><b>Average rate</b><span data-a></span></div><div class="u6pw"><b>Corners</b><span data-c style="font-size:16px"></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const secs = [[v.r1, v.t1], [v.r2, v.t2], [v.r3, v.t3]], P = corners(v.s, secs), end = P[P.length - 1], T = end[0] || 1;
    host.querySelectorAll("[data-n]").forEach((e) => (e.textContent = v[e.dataset.n]));
    const cols = ["accent1", "accent3", "accent4"], lines = []; let k = 0; secs.forEach(([rate, t], i) => { if (t > 0) { lines.push(LN([P[k], P[k + 1]], cols[i])); k++; } });
    q("[data-g]").innerHTML = graph(RLG([0, Math.max(6, T), 1], niceAxis(Math.max(10, ...P.map((p) => p[1])), 8), "Time (minutes)", "Water (litres)", { lines, dots: P.map(([x, y]) => DT(x, y)) }), 440);
    const live = secs.map((s, i) => [s, i]).filter(([s]) => s[1] > 0), fast = live.length ? live.reduce((a, b) => (b[0][0] > a[0][0] ? b : a)) : null;
    q("[data-e]").textContent = `${r2(end[1])} litres`; q("[data-f]").textContent = fast ? `Section ${fast[1] + 1}` : "–"; q("[data-a]").textContent = `${r2((end[1] - v.s) / T)} l/min`;
    q("[data-c]").textContent = P.map(([x, y]) => `(${x}, ${r2(y)})`).join(" → ");
    q("[data-why]").innerHTML = live.map(([[rate, t], i]) => `Section ${i + 1}: ${rate === 0 ? "<b>flat</b>, nothing added" : `<b>${rate} litres a minute</b>`} for ${t} minute${t === 1 ? "" : "s"}.`).join(" ") + " Each section starts where the last one ended. The steepest section is the fastest rate.";
  }
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, d] = bt.dataset.d.split(":"), c = ctl.find((x) => x[0] === id); v[id] = Math.min(c[4], Math.max(c[3], v[id] + d * c[5])); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "piecewise graph": (t) => { const n = 1 + (Math.floor(t / 1.2) % 3), P = [[0, 0], [4, 40], [7, 40], [10, 70]].slice(0, n + 1); return { spec: RLG([0, 10, 1], [0, 80, 10], "Time (minutes)", "Water (litres)", { lines: [LN(P)], dots: P.map(([x, y]) => DT(x, y)) }), cap: "Straight sections, joined end to end" }; },
  section: (t) => { const i = Math.floor(t / 1.5) % 3, P = [[0, 0], [4, 40], [7, 40], [10, 70]]; return { spec: RLG([0, 10, 1], [0, 80, 10], "Time (minutes)", "Water (litres)", { lines: [LN(P, "#C9D0E0"), LN([P[i], P[i + 1]], "accent1")] }), cap: [`Section 1: <b>10 litres a minute</b>`, `Section 2: <b>flat</b>, nothing added`, `Section 3: <b>10 litres a minute</b>`][i] }; },
  "changing rate": (t) => { const k = Math.floor(t / 2) % 2; return { spec: RLG([0, 10, 1], [0, 80, 10], "Time (minutes)", "Water (litres)", { lines: [LN([[0, 0], [4, 40]], k ? "#C9D0E0" : "accent1"), LN([[4, 40], [10, 70]], k ? "accent1" : "#C9D0E0")] }), cap: k ? "Then <b>5 litres a minute</b>: less steep" : "First <b>10 litres a minute</b>: steep" }; },
  "x-intercept": (t) => ({ spec: RLG([0, 9, 1], [0, 100, 10], "Time (hours)", "Battery (%)", { lines: [LN([[0, 100], [2, 60], [6, 40], [8, 0]])], dots: [DT(8, 0, "(8, 0)", Math.floor(t / 0.8) % 2 ? "accent4" : "accent1")], yl: 20 }), cap: "(8, 0): the battery is <b>empty after 8 hours</b>" }),
  "y-intercept": (t) => ({ spec: RLG([0, 9, 1], [0, 100, 10], "Time (hours)", "Battery (%)", { lines: [LN([[0, 100], [2, 60], [6, 40], [8, 0]])], dots: [DT(0, 100, "(0, 100)", Math.floor(t / 0.8) % 2 ? "accent4" : "accent1", { dx: 2 })], yl: 20 }), cap: "(0, 100): <b>fully charged</b> at the start" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  pieces: (t) => { const x = Math.min(10, (t * 1.6) % 13), y = x <= 4 ? 10 * x : 40 + 5 * (x - 4), P = x <= 4 ? [[0, 0], [x, y]] : [[0, 0], [4, 40], [x, y]];
    return { spec: RLG([0, 10, 1], [0, 80, 10], "Time (minutes)", "Water (litres)", { lines: [LN(P)], dots: [DT(x, y)] }), step: `${x.toFixed(0)} min: ${y.toFixed(0)} litres`, cap: x <= 4 ? "Section 1: <b>10 litres a minute</b>" : "Section 2: <b>5 litres a minute</b>, starting from 40 litres" }; },
  read: (t) => { const k = Math.floor(t / 2) % 4, P = [[0, 100], [2, 60], [6, 40], [8, 0]], caps = ["y-intercept (0, 100): <b>fully charged</b>", "Section 1: −40% in 2 hours, <b>20% an hour</b>", "Section 2: −20% in 4 hours, <b>5% an hour</b>", "x-intercept (8, 0): <b>empty after 8 hours</b>"];
    const hl = k === 1 ? [LN([P[0], P[1]], "accent1")] : k === 2 ? [LN([P[1], P[2]], "accent1")] : [];
    return { spec: RLG([0, 9, 1], [0, 100, 10], "Time (hours)", "Battery (%)", { lines: [LN(P), ...hl], dots: k === 0 ? [DT(0, 100, "", "accent4")] : k === 3 ? [DT(8, 0, "", "accent4")] : [], yl: 20 }), step: ["start", "fast", "slow", "empty"][k], cap: caps[k] }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const pl = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const two = () => { let r1, r2; do { r1 = int(2, 15); r2 = int(1, 15); } while (r1 === r2); return [r1, int(2, 6), r2, int(2, 6)]; };
    const G = {
      "0-green-0": () => { const a = int(3, 15), t = int(2, 8); return { q: `A tank fills at ${a} litres per minute for ${t} minutes. It starts empty. How much water is in it after ${t} minutes?`, a: `${t} × ${a} = ${a * t} litres`, parts: [{ t: "num", v: a * t, label: "Litres" }] }; },
      "0-green-1": () => { const [r1, t1, r2, t2] = two(); return { q: `A tank fills at ${r1} litres per minute for ${t1} minutes, then at ${r2} litres per minute for ${t2} minutes. How much water is in it after ${t1 + t2} minutes?`, a: `${r1 * t1} + ${r2 * t2} = ${r1 * t1 + r2 * t2} litres`, parts: [{ t: "num", v: r1 * t1 + r2 * t2, label: "Litres" }], graph: RLG([0, t1 + t2 + 1, 1], niceAxis(r1 * t1 + r2 * t2, 8), "Time (minutes)", "Water (litres)", { lines: [LN([[0, 0], [t1, r1 * t1], [t1 + t2, r1 * t1 + r2 * t2]])] }) }; },
      "0-green-2": () => { const F = int(5, 12), M = pick([100, 200, 300]), p = pick([5, 10, 20]), m1 = M - pick([20, 50]), m2 = M + pick([40, 60, 80, 100]); return { q: `A phone plan costs £${F} a month including ${M} minutes. Extra minutes cost ${p}p each. What is the cost for ${m1} minutes? For ${m2} minutes?`, a: `£${F}, then £${F} + ${m2 - M} × ${p}p = £${F + ((m2 - M) * p) / 100}`, parts: [{ t: "num", v: F, label: `${m1} minutes (£)` }, { t: "num", v: F + ((m2 - M) * p) / 100, label: `${m2} minutes (£)` }] }; },
      "0-yellow-0": () => { const [r1, t1, r2, t2] = two(); return { q: `A bath fills at ${r1} litres per minute for ${t1} minutes, then at ${r2} litres per minute for ${t2} minutes. Its graph has corners at (0, 0), (${t1}, ?) and (${t1 + t2}, ?). Find the missing numbers.`, a: `(${t1}, ${r1 * t1}) and (${t1 + t2}, ${r1 * t1 + r2 * t2})`, parts: [{ t: "num", v: r1 * t1, label: `(${t1}, ?)` }, { t: "num", v: r1 * t1 + r2 * t2, label: `(${t1 + t2}, ?)` }] }; },
      "0-yellow-1": () => { const a = int(2, 5), b = pick([1, 1.5, 2, 2.5]), n = int(3, 8); return { q: `Parking costs £${a} for the first hour, then £${b.toFixed(2).replace(".00", "")} for every extra hour. What does ${n} hours cost?`, a: `£${a} + ${n - 1} × £${b} = £${a + (n - 1) * b}`, parts: [{ t: "num", v: a + (n - 1) * b, label: "Cost (£)" }] }; },
      "0-yellow-2": () => { const s = int(2, 10), g1 = int(1, 4), w1 = int(2, 5), g2 = int(2, 6), w2 = int(2, 4); return { q: `A plant is ${s} cm tall. It grows ${g1} cm a week for ${w1} weeks, then ${g2} cm a week for ${w2} weeks. How tall is it after ${w1 + w2} weeks?`, a: `${s} + ${g1 * w1} + ${g2 * w2} = ${s + g1 * w1 + g2 * w2} cm`, parts: [{ t: "num", v: s + g1 * w1 + g2 * w2, label: "Height (cm)" }] }; },
      "0-red-0": () => { const r1 = int(6, 15), t1 = int(3, 6), V1 = r1 * t1, r2 = int(2, 5), t2 = int(3, 10), V2 = V1 + r2 * t2; return { q: `A tank fills at ${r1} litres per minute until it holds ${V1} litres, then at ${r2} litres per minute. How long does it take to hold ${V2} litres?`, a: `${t1} minutes to reach ${V1}, then ${V2 - V1} ÷ ${r2} = ${t2} more: ${t1 + t2} minutes`, parts: [{ t: "num", v: t1 + t2, label: "Minutes" }] }; },
      "0-red-1": () => { const B = int(4, 8), M = pick([100, 200]), p = pick([5, 10, 20]), x = pick([50, 100, 150, 200]), A = B + (x * p) / 100; return { q: `Plan A costs £${A} a month with unlimited calls. Plan B costs £${B} a month including ${M} minutes, then ${p}p a minute. For how many minutes do they cost the same?`, a: `£${A - B} of extra calls is ${x} minutes, so ${M} + ${x} = ${M + x} minutes`, parts: [{ t: "num", v: M + x, label: "Minutes" }] }; },
      "0-red-2": () => { let r1, r2; do { r1 = int(4, 12); r2 = int(4, 25); } while (r1 === r2); const t1 = int(2, 4), t2 = int(2, 5), V = r1 * t1 + r2 * t2; return { q: `A tank fills at ${r1} litres a minute for ${t1} minutes, then at ${r2} litres a minute. After how many minutes does it hold ${V} litres? Which section of its graph is steeper?`, a: `${r1 * t1} litres after ${t1} minutes, then ${r2 * t2} ÷ ${r2} = ${t2} more: ${t1 + t2} minutes. The ${r2 > r1 ? "second" : "first"} section`, parts: [{ t: "num", v: t1 + t2, label: "Minutes" }, { t: "choice", opts: ["The first section", "The second section"], v: r2 > r1 ? 1 : 0, label: "Steeper" }] }; },
      "1-green-0": () => { const c = int(1, 8) * 5, d = int(3, 10) * 5, t = int(3, 6); return { q: `The graph shows the water in a tank. It starts at (0, ${c}). How much water was in the tank at the start?`, a: `${c} litres`, parts: [{ t: "num", v: c, label: "Litres" }], graph: RLG([0, 12, 1], niceAxis(c + d + 30, 8), "Time (minutes)", "Water (litres)", { lines: [LN([[0, c], [t, c + d], [t + 3, c + d], [12, c + d + 20]])], dots: [DT(0, c, `(0, ${c})`, "accent1", { dx: 1.8 })], xl: 2 }) }; },
      "1-green-1": () => { const c = int(1, 8) * 5, t = int(2, 6), m = int(2, 12); return { q: `The first section goes from (0, ${c}) to (${t}, ${c + m * t}). How much water was added in that section?`, a: `${c + m * t} − ${c} = ${m * t} litres`, parts: [{ t: "num", v: m * t, label: "Litres added" }] }; },
      "1-green-2": () => { const c = int(1, 8) * 5, t = int(2, 6), m = int(2, 12); return { q: `The first section goes from (0, ${c}) to (${t}, ${c + m * t}). What is the rate, in litres per minute?`, a: `${m * t} ÷ ${t} = ${m}`, parts: [{ t: "num", v: m, label: "Litres per minute" }] }; },
      "1-yellow-0": () => { const [r1, t1, r2, t2] = two(); return { q: `A tank graph goes (0, 0) → (${t1}, ${r1 * t1}) → (${t1 + t2}, ${r1 * t1 + r2 * t2}). Find the rate in each section.`, a: `${r1} litres per minute, then ${r2 * t2} ÷ ${t2} = ${r2} litres per minute`, parts: [{ t: "num", v: r1, label: "Section 1 (litres/min)" }, { t: "num", v: r2, label: "Section 2 (litres/min)" }] }; },
      "1-yellow-1": () => { const t1 = int(2, 6), b1 = pick([80, 70, 60, 50, 40]), t2 = t1 + int(2, 6); return { q: `A battery graph goes from (0, 100) to (${t1}, ${b1}), then to (${t2}, 0). After how many hours does the battery run out? How much is left after ${t1} hours?`, a: `${t2} hours; ${b1}%`, parts: [{ t: "num", v: t2, label: "Runs out (hours)" }, { t: "num", v: b1, label: `Left after ${t1} hours (%)` }] }; },
      "1-yellow-2": () => { const s = int(2, 6), t1 = int(2, 5), h1 = s + int(4, 10), gap = int(1, 4), t3 = t1 + gap + int(2, 3), h2 = h1 + int(4, 10); return { q: `A plant graph goes (0, ${s}) → (${t1}, ${h1}) → (${t1 + gap}, ${h1}) → (${t3}, ${h2}). For how many weeks did the plant not grow?`, a: `From week ${t1} to week ${t1 + gap}: ${pl(gap, "week")}`, parts: [{ t: "num", v: gap, label: "Weeks" }] }; },
      "1-red-0": () => { const r1 = int(6, 14), t1 = int(3, 5), r2 = int(2, 5), t2 = int(4, 8), k = int(1, t2 - 1), V = r1 * t1 + r2 * k; return { q: `A tank graph goes (0, 0) → (${t1}, ${r1 * t1}) → (${t1 + t2}, ${r1 * t1 + r2 * t2}). When did the tank hold ${V} litres?`, a: `${r1 * t1} at ${t1} minutes, then ${r2} litres a minute: ${r2 * k} ÷ ${r2} = ${k} more, so ${t1 + k} minutes`, parts: [{ t: "num", v: t1 + k, label: "Minutes" }] }; },
      "1-red-1": () => { let a, b; do { a = int(3, 15); b = int(3, 15); } while (a === b); const t1 = int(2, 5), t2 = int(2, 5), A = a * t1, B = A + b * t2; return { q: `One section goes (0, 0) → (${t1}, ${A}) and the next goes (${t1}, ${A}) → (${t1 + t2}, ${B}). Which section is faster, and by how many litres per minute?`, a: `${a} and ${b} litres per minute: the ${b > a ? "second" : "first"}, by ${Math.abs(a - b)}`, parts: [{ t: "choice", opts: ["The first", "The second"], v: b > a ? 1 : 0, label: "Faster" }, { t: "num", v: Math.abs(a - b), label: "By (litres/min)" }] }; },
      "1-red-2": () => { const F = int(8, 15), M = pick([200, 300, 400]), p = pick([2, 4, 5]), x = pick([100, 200, 250]); return { q: `A phone deal costs £${F} a month including ${M} minutes, then ${p}p a minute. Its graph is flat, then slopes up. At how many minutes does the slope start? What is the cost for ${M + x} minutes?`, a: `At ${M} minutes. £${F} + ${x} × ${p}p = £${F + (x * p) / 100}`, parts: [{ t: "num", v: M, label: "Slope starts (minutes)" }, { t: "num", v: F + (x * p) / 100, label: "Cost (£)" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Rate × time.", look: [/\d+ litres per minute/] },
    "0-green-1": { how: 0, t: "Work out each section, then add them.", look: [/then at \d+/] },
    "0-green-2": { how: 1, t: "Inside the included minutes it's just the monthly cost. Only extra minutes cost more.", look: [/including \d+ minutes/] },
    "0-yellow-0": { how: 0, t: "Each corner is where a section ends. The second starts where the first ended.", look: [/\(\d+, \?\)/] },
    "0-yellow-1": { how: 1, t: "The first hour, then how many extra hours?", look: [/first hour/] },
    "0-yellow-2": { how: 2, t: "Start at the starting height and add each section.", look: [/is \d+ cm tall/] },
    "0-red-0": { how: 0, t: "How long does the first section take? Then how much more water is needed?", look: [/until it holds \d+/] },
    "0-red-1": { how: 1, t: "How much more does Plan A cost? How many extra minutes does that buy on Plan B?", look: [/Plan B costs/] },
    "0-red-2": { how: 0, t: "Find the water after the first section, then how long the rest takes.", look: [/hold \d+ litres/] },
    "1-green-0": { how: 0, t: "The y-intercept is the value at time 0.", look: [/\(0, \d+\)/] },
    "1-green-1": { how: 1, t: "End value − start value.", look: [/\(0, \d+\) to/] },
    "1-green-2": { how: 1, t: "Change in water ÷ change in time.", look: [/\(0, \d+\) to/] },
    "1-yellow-0": { how: 1, t: "For each section: change in y ÷ change in x.", look: [/→/] },
    "1-yellow-1": { how: 0, t: "Where does it meet the x-axis? What is y at the corner?", look: [/to \(\d+, 0\)/] },
    "1-yellow-2": { how: 2, t: "Look for the flat section: the height doesn't change.", look: [/→/] },
    "1-red-0": { how: 2, t: "Which section is it in? Work on from the corner.", look: [/hold \d+ litres/] },
    "1-red-1": { how: 1, t: "Find each rate, then compare them.", look: [/next goes/] },
    "1-red-2": { how: 0, t: "The included minutes are the flat part.", look: [/including \d+ minutes/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: piecewise graphs generator ----------
const EXT = u6Ext({
  title: "Piecewise graphs generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: two sections, one after the other. Medium: rates from corners, and included minutes. Hard: working backwards through sections.",
  make(level) {
    const R = U7.R, P = U7.pick;
    let r1, r2; do { r1 = R(2, 15); r2 = R(1, 15); } while (r1 === r2); const t1 = R(2, 6), t2 = R(2, 6), V1 = r1 * t1, V2 = V1 + r2 * t2;
    const spec = RLG([0, t1 + t2 + 1, 1], niceAxis(V2, 8), "Time (minutes)", "Water (litres)", { lines: [LN([[0, 0], [t1, V1], [t1 + t2, V2]])], dots: [DT(t1, V1, `(${t1}, ${V1})`), DT(t1 + t2, V2, `(${t1 + t2}, ${V2})`)] });
    if (level === "easy") return { q: `A tank fills at ${r1} litres a minute for ${t1} minutes, then at ${r2} litres a minute for ${t2} minutes. How many litres are in it at the end?`, ans: V2, spec, work: `${r1} × ${t1} = ${V1}, then ${r2} × ${t2} = ${r2 * t2} more: ${V2} litres.` };
    if (level === "medium") { if (Math.random() < 0.5) return { q: `A tank graph goes (0, 0) → (${t1}, ${V1}) → (${t1 + t2}, ${V2}). What is the rate in the second section, in litres per minute?`, ans: r2, spec, work: `(${V2} − ${V1}) ÷ (${t1 + t2} − ${t1}) = ${r2 * t2} ÷ ${t2} = ${r2}.` };
      const F = R(5, 12), M = P([100, 200, 300]), p = P([5, 10]), x = P([40, 80, 120, 200]); return { q: `A phone plan costs £${F} a month including ${M} minutes, then ${p}p a minute. What does ${M + x} minutes cost, in £?`, ans: F + (x * p) / 100, work: `${x} extra minutes × ${p}p = £${(x * p) / 100}. £${F} + £${(x * p) / 100} = £${F + (x * p) / 100}.` }; }
    const k = R(1, t2); return { q: `A tank fills at ${r1} litres a minute for ${t1} minutes, then at ${r2} litres a minute. After how many minutes does it hold ${V1 + r2 * k} litres?`, ans: t1 + k, spec, work: `${V1} litres after ${t1} minutes. ${r2 * k} more ÷ ${r2} = ${k} minutes. Total ${t1 + k} minutes.` };
  },
});

const GRAPHQ = { "0-green": 1, "1-green": 0 };
const PRACTICE_VIS = { title: "practice graph", sub: "Graph 1 is for Bronze 3 and 4, Silver 2 and 3, and Gold 2.", items: [{ label: "Graph 1: a tank filling", spec: RLG([0, 10, 1], [0, 90, 10], "Time (minutes)", "Water (litres)", { lines: [LN([[0, 10], [4, 50], [7, 50], [10, 80]])], dots: [DT(0, 10, "(0, 10)", "accent1", { dx: 1.8 }), DT(4, 50, "(4, 50)"), DT(7, 50, "(7, 50)"), DT(10, 80, "(10, 80)", "accent1", { dx: -1.4 })] }) }] };

// ---------- Build it up: two sections, one step at a time ----------
const BUILDUP = (() => {
  const R = U7.R;
  const mix = () => { let r1, r2; do { r1 = R(3, 15); r2 = R(2, 12); } while (r1 === r2); return { r1, t1: R(2, 6), r2, t2: R(2, 6) }; };
  const pic = (M) => RLG([0, M.t1 + M.t2 + 1, 1], niceAxis(M.r1 * M.t1 + M.r2 * M.t2, 8), "Time (minutes)", "Water (litres)", {});
  const s1 = (M) => ({ kind: "num", ans: M.r1 * M.t1, label: `How much water after the <b>first section</b> (${M.t1} minutes)?`, why: () => "Rate × time.", hint: `${M.r1} × ${M.t1}` });
  const s2 = (M) => ({ kind: "num", ans: M.r2 * M.t2, label: `How much water is added in the <b>second section</b>?`, why: () => "Its own rate × its own time.", hint: `${M.r2} × ${M.t2}` });
  const s3 = (M) => ({ kind: "num", ans: M.r1 * M.t1 + M.r2 * M.t2, label: "How much water is in the tank <b>at the end</b>?", why: () => "The second section starts where the first ended.", hint: "Add them." });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A tank fills at ${M.r1} litres a minute for ${M.t1} minutes, then at ${M.r2} litres a minute for ${M.t2} minutes. How much water is in it at the end?`, spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("The first section", "New: rate × time for the first part.", (M) => [s1(M)]),
    card("The second section", "New: the second part on its own.", (M) => [s1(M), s2(M)]),
    card("Add them", "New: the second starts where the first ended.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: `A tank fills at ${M.r1} litres a minute for ${M.t1} minutes, then at ${M.r2} litres a minute for ${M.t2} minutes. How much water is in it at the end?`, spec: pic(M), steps: [
      { kind: "page", label: "Write each section, then the total. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "section 1:", ans: M.r1 * M.t1, why: () => "Rate × time.", hint: "Multiply." },
        { kind: "num", pre: "section 2:", ans: M.r2 * M.t2, why: () => "Rate × time.", hint: "Multiply." },
        { kind: "num", pre: "total:", ans: M.r1 * M.t1 + M.r2 * M.t2, why: () => "Add.", hint: "Add." }] }] }; } },
  ];
  return { 0: { title: "two sections, one after the other", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
