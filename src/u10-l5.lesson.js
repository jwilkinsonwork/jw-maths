// U10-L5 Using the line of best fit: lesson-specific interactive code
const SEED5 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const LN5 = (x1, y1, x2, y2) => ({ x1, y1, x2, y2 });
const AT5 = (L, x) => L.y1 + ((L.y2 - L.y1) / (L.x2 - L.x1)) * (x - L.x1);
const RND5 = (v) => Math.round(v * 10) / 10;
const AROUND5 = (v, d, st = 0.5) => { const a = []; for (let x = v - d; x <= v + d + 1e-9; x += st) a.push(+x.toFixed(2)); return a; };

// ---------- explorer: slide along the line ----------
const REV5 = [[1, 30], [2, 40], [3, 40], [4, 55], [5, 55], [6, 65], [7, 70], [8, 80], [9, 85]], REVL5 = LN5(0, 22, 10, 92);
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><span class="muted" style="font-weight:700">Hours:</span><input type="range" min="0" max="14" step="0.5" value="4.5" data-x style="flex:1;max-width:320px" aria-label="Hours revising"><b data-xv style="min-width:40px"></b><button type="button" data-tr>Start the axis at 40</button></div>
    <div class="u7x-side" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);align-items:center;gap:16px"><div data-g style="min-width:0"></div><div data-side></div></div></div>`;
  const q = (s) => host.querySelector(s); let tr = false;
  function draw() {
    const x = +q("[data-x]").value, y = AT5(REVL5, x), inside = x >= 1 && x <= 9, ymin = tr ? 40 : 0, ymax = Math.max(100, Math.ceil(y / 10) * 10 + 10);
    q("[data-xv]").textContent = x;
    const spec = SC(REV5, { xt: "Hours revising", yt: "Test score", xmin: 0, xmax: 14, ymin, ymax, xstep: 1, ystep: 10, minor: { y: 2 }, lobf: LN5(0, 22, 14, 120), guide: y >= ymin ? [{ x }] : [] });
    q("[data-g]").innerHTML = graph(spec, 420);
    const svg = q("[data-g] svg"), g = SCGEO(spec.scatter, 420);
    svg.insertAdjacentHTML("afterbegin", ""); const band = `<rect x="${g.X(1)}" y="${g.Y(ymax)}" width="${g.X(9) - g.X(1)}" height="${g.Y(ymin) - g.Y(ymax)}" fill="#2E7D5B" fill-opacity=".08"/>`;
    svg.querySelector("rect").insertAdjacentHTML("afterend", band);
    q("[data-side]").innerHTML = `<div style="font-size:24px;font-weight:900">${x} hours → about ${RND5(y)}</div>
      <p style="font-size:18px;font-weight:800;color:${inside ? "var(--teal)" : "var(--coral)"}">${inside ? "Interpolation: inside the data. Reliable." : x < 1 ? "Extrapolation: below the data. Less reliable." : `Extrapolation: beyond the data. Less reliable${y > 100 ? ", and impossible: a test score can't be over 100!" : "."}`}</p>
      <p class="small muted">${tr ? "The y-axis starts at 40 (see the zigzag): the crosses are spread out and easier to read." : "The y-axis starts at 0."}</p>`;
  }
  q("[data-x]").oninput = draw; q("[data-tr]").onclick = (e) => { tr = !tr; e.target.textContent = tr ? "Start the axis at 0" : "Start the axis at 40"; draw(); };
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  interpolation: (t) => { const x = 2 + ((t * 1.2) % 6); return { spec: SC(REV5, { xt: "Hours", yt: "Score", xmin: 0, xmax: 10, ymin: 0, ymax: 100, xstep: 1, ystep: 10, lobf: REVL5, guide: [{ x: RND5(x) }] }), cap: `${RND5(x)} hours is inside the data: about <b>${Math.round(AT5(REVL5, x))}</b>` }; },
  extrapolation: (t) => { const x = 9 + ((t * 0.8) % 4); return { spec: SC(REV5, { xt: "Hours", yt: "Score", xmin: 0, xmax: 14, ymin: 0, ymax: 130, xstep: 2, ystep: 10, lobf: LN5(0, 22, 14, 120), guide: [{ x: RND5(x) }] }), cap: `${RND5(x)} hours is outside the data: about <b>${Math.round(AT5(REVL5, x))}</b>${AT5(REVL5, x) > 100 ? ": impossible!" : ""}` }; },
  "line of best fit": () => ({ spec: SC(REV5, { xt: "Hours", yt: "Score", xmin: 0, xmax: 10, ymin: 0, ymax: 100, xstep: 1, ystep: 10, lobf: REVL5 }), cap: "The line we read our estimates from" }),
  axis: (t) => { const k = Math.floor(t / 1.8) % 2; return { spec: SC([[142, 141], [147, 149], [150, 148], [153, 155], [158, 157], [161, 163], [166, 165], [170, 171]], { xt: "Height (cm)", yt: "Arm span (cm)", xmin: k ? 140 : 0, xmax: 180, ymin: k ? 140 : 0, ymax: 180, xstep: k ? 5 : 20, ystep: k ? 5 : 20 }), cap: k ? "Truncated axes (zigzag): spread out, easy to read" : "From 0: the crosses are squashed in a corner" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  interp: (t) => { const x = 1.5 + ((t * 1.1) % 7); return { spec: SC(REV5, { xt: "Hours revising", yt: "Test score", xmin: 0, xmax: 10, ymin: 0, ymax: 100, xstep: 1, ystep: 10, minor: { y: 2 }, lobf: REVL5, guide: [{ x: RND5(x) }] }), step: `${RND5(x)} hours`, cap: `Up to the line, across: about <b>${Math.round(AT5(REVL5, x))}</b>` }; },
  extrap: (t) => { const x = 6 + ((t * 1.1) % 8); return { spec: SC(REV5, { xt: "Hours revising", yt: "Test score", xmin: 0, xmax: 14, ymin: 0, ymax: 130, xstep: 2, ystep: 10, lobf: LN5(0, 22, 14, 120), guide: [{ x: RND5(x) }] }), step: x <= 9 ? "inside" : "outside", cap: x <= 9 ? "Inside the data: <b>interpolation</b>" : `Outside: <b>extrapolation</b>, about ${Math.round(AT5(REVL5, x))}${AT5(REVL5, x) > 100 ? " (impossible)" : ""}` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEED5(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label });
    // a rising line y = c + m x on a 0–10 by 0–60 graph (squares of 5 up), with crosses around it
    const up = () => { const m = int(4, 5), c = 5 * int(1, 2), L = LN5(0, c, 10, c + 10 * m), P = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => [x, Math.round(AT5(L, x) + (x % 2 ? 3 : -3) + int(-1, 1))]); return { m, c, L, P, spec: SC(P, { xt: "Hours of practice", yt: "Points", xmin: 0, xmax: 10, ymin: 0, ymax: 60, xstep: 1, ystep: 10, minor: { y: 2 }, lobf: L }) }; };
    const down = () => { const c = int(17, 19), L = LN5(0, c, 10, c - 17), P = [1, 2, 3, 4, 5, 6, 7, 8].map((x) => [x, +(AT5(L, x) + (x % 2 ? 0.8 : -0.8)).toFixed(1)]); return { L, P, spec: SC(P, { xt: "Age (years)", yt: "Price (£1000s)", xmin: 0, xmax: 10, ymin: 0, ymax: 20, xstep: 1, ystep: 2, lobf: L }) }; };
    const G = {
      "0-green-0": () => { const U = up(), x = int(1, 9), y = AT5(U.L, x); return { q: `Use the graph. Go up from ${x} hours to the line of best fit. What value do you read across?`, a: `${y}`, parts: [N(y, "Points", { alt: AROUND5(y, 2) })], graph: U.spec }; },
      "0-green-1": () => { const U = up(), x = int(1, 8) + 0.5, y = AT5(U.L, x); return { q: `Use the graph. Estimate the points for ${x} hours of practice.`, a: `About ${RND5(y)}`, parts: [N(RND5(y), "Points", { alt: AROUND5(RND5(y), 2.5) })], graph: U.spec }; },
      "0-green-2": () => { const U = up(), x = int(2, 9), y = AT5(U.L, x); return { q: `Use the graph. Estimate the hours of practice for ${y} points.`, a: `About ${x}`, parts: [N(x, "Hours", { alt: AROUND5(x, 0.5) })], graph: U.spec }; },
      "0-yellow-0": () => { const c = int(2, 20), m = int(2, 6), x = int(1, 9) + 0.5, v = c + m * x; return { q: `A line of best fit passes through (0, ${c}) and (10, ${c + 10 * m}). Estimate y when x = ${x}.`, a: `${v}`, parts: [N(v, "y")] }; },
      "0-yellow-1": () => { const c = int(2, 12), m = int(2, 6), x = int(2, 8); return { q: `A line of best fit passes through (0, ${c}) and (10, ${c + 10 * m}). Estimate x when y = ${c + m * x}.`, a: `${x}`, parts: [N(x, "x")] }; },
      "0-yellow-2": () => { const c = int(2, 10), m = int(3, 6), xs = [1, 2, 4, 6, 8], k = int(1, 3), ys = xs.map((x) => c + m * x); const lab = xs.map((x, i) => (i === k ? "?" : x)); return { q: `Hours: ${lab.join(", ")}. Points: ${ys.join(", ")}. The line of best fit passes through (0, ${c}) and (10, ${c + 10 * m}). Estimate the missing hours.`, a: `${xs[k]}`, parts: [N(xs[k], "Hours")] }; },
      "0-red-0": () => { const U = up(), x = int(2, 8) + 0.5, y = RND5(AT5(U.L, x)), wrong = y + int(4, 8) * (R() < 0.5 ? 1 : -1), o = R() < 0.5 ? [y, wrong] : [wrong, y]; return { q: `Use the graph. Two students estimated the points for ${x} hours as ${o[0]} and ${o[1]}. Which estimate is better?`, a: `${y}`, parts: [C(o.map(String), o.indexOf(y), "Better")], graph: U.spec }; },
      "0-red-1": () => { const U = up(); return { q: "Use the graph. Estimate how many extra points each extra hour of practice gives.", a: `${U.m}`, parts: [N(U.m, "Points per hour", { alt: AROUND5(U.m, 1) })], graph: U.spec }; },
      "0-red-2": () => { const c = int(2, 12), m = int(3, 6), x = int(11, 16); return { q: `Use the line of best fit through (0, ${c}) and (10, ${c + 10 * m}) to estimate the points for ${x} hours.`, a: `${c + m * x}`, parts: [N(c + m * x, "Points")] }; },
      "1-green-0": () => { const a = int(1, 3), b = a + int(5, 8), x = int(a + 1, b - 1); return { q: `The data goes from ${a} to ${b} years. Is estimating the value at ${x} years interpolation or extrapolation?`, a: "Interpolation", parts: [C(["Interpolation", "Extrapolation"], 0, "Type")] }; },
      "1-green-1": () => { const a = int(1, 3), b = a + int(5, 8), x = b + int(1, 6) + (R() < 0.5 ? 0.5 : 0); return { q: `The data goes from ${a} to ${b} years. Is estimating the value at ${x} years interpolation or extrapolation?`, a: "Extrapolation", parts: [C(["Interpolation", "Extrapolation"], 1, "Type")] }; },
      "1-green-2": () => { const D = down(), x = int(1, 9), y = RND5(AT5(D.L, x)); return { q: `Use the graph. Estimate the price of a ${x}-year-old car, in £1000s.`, a: `About ${y}`, parts: [N(y, "Price (£1000s)", { alt: AROUND5(y, 1) })], graph: D.spec }; },
      "1-yellow-0": () => { const [w, why] = pick([["a 15-year-old car's price as below £0", "No: a price can't be negative"], ["a test score of 115 out of 100", "No: a score can't be over 100"], ["a 40-year-old's height as 3 metres", "No: people stop growing"]]); return { q: `A line of best fit is used far outside its data. It estimates ${w}. Is that sensible?`, a: why, parts: [C(["Yes: the line says so", why], 1, "Sensible?")] }; },
      "1-yellow-1": () => { const s0 = 10 * int(13, 16), lab = pick([5, 10]), sq = 5, per = lab / sq, k = int(1, 3), n = int(1, sq - 1), v = s0 + lab * k + n * per; return { q: `A y-axis starts at ${s0} cm with labels every ${lab} cm and ${sq} small squares between labels. A cross is ${n} small squares above ${s0 + lab * k}. What height is it?`, a: `${v} cm`, parts: [N(v, "Height (cm)")] }; },
      "1-yellow-2": () => ({ q: `Why might a graph's axis start at ${10 * int(12, 16)} instead of 0?`, a: "To spread the crosses out so they're easier to read", parts: [C(["To spread the crosses out so they're easier to read", "To make the values bigger", "Because 0 is never allowed"], 0, "Why?")] }),
      "1-red-0": () => { const m = int(3, 4) + 0.5, c = -int(10, 25), a = 10, b = 28, x = int(31, 36), v = RND5(c + m * x); return { q: `Data from ${a} °C to ${b} °C. The line of best fit passes through (${a}, ${RND5(c + m * a)}) and (${b}, ${RND5(c + m * b)}). Estimate the sales at ${x} °C.`, a: `About ${v}`, parts: [N(v, "Sales", { alt: AROUND5(v, 3, 0.5) })] }; },
      "1-red-1": () => { const [a, b, z, why] = pick([[6, 12, 30, "No: people stop growing"], [1, 8, 25, "No: a car's price can't go below 0"], [2, 9, 20, "No: you can't score more than 100%"]]); return { q: `A line of best fit uses data from ${a} to ${b}. Should you use it to estimate a value at ${z}?`, a: why, parts: [C(["Yes: just extend the line", why], 1, "Use it?")] }; },
      "1-red-2": () => { const n = pick([5, 7]); let v; do { v = [...Array(n)].map(() => int(1, 9)).sort((p, q) => p - q); } while (false); return { q: `The x values of ${n} crosses are ${v.join(", ")}. What is the median x value?`, a: `${v[(n - 1) / 2]}`, parts: [N(v[(n - 1) / 2], "Median")] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Up to the line, then across. Each small square is 5.", look: [/Go up/] }, "0-green-1": { how: 0, t: "Find the hours, up to the line, across.", look: [/Estimate/] },
    "0-green-2": { how: 1, t: "Find the points, across to the line, then down.", look: [/hours of practice for/] }, "0-yellow-0": { how: 0, t: "How much does y go up for each 1 of x?", look: [/passes/] },
    "0-yellow-1": { how: 1, t: "Work out how far up from the start y is, then divide by the rise per 1.", look: [/x when/] }, "0-yellow-2": { how: 2, t: "Use the line, not the other pairs.", look: [/missing/] },
    "0-red-0": { how: 0, t: "Read the line at that number of hours.", look: [/Which estimate/] }, "0-red-1": { how: 0, t: "How much does the line rise for each 1 across?", look: [/extra/] },
    "0-red-2": { how: 0, t: "Rise per hour × hours, plus the start.", look: [/estimate/] }, "1-green-0": { how: 0, t: "Inside the range: interpolation.", look: [/data goes/] },
    "1-green-1": { how: 0, t: "Outside the range: extrapolation.", look: [/data goes/] }, "1-green-2": { how: 1, t: "Up from the age to the line, across.", look: [/Estimate/] },
    "1-yellow-0": { how: 1, t: "Can that really happen?", look: [/sensible/] }, "1-yellow-1": { how: 2, t: "Labels ÷ squares, then count up from the label.", look: [/squares/] },
    "1-yellow-2": { how: 2, t: "Where is the data?", look: [/start at/] }, "1-red-0": { how: 1, t: "Find the rise per degree, then go on to that temperature.", look: [/Estimate/] },
    "1-red-1": { how: 1, t: "Does the pattern carry on that far?", look: [/Should/] }, "1-red-2": { how: 0, t: "The middle value in order.", look: [/median/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Estimate it", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: y from x. Medium: x from y. Hard: extrapolate.",
  make(level) {
    const R = SEED5(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), c = int(2, 25), m = int(2, 7);
    if (level === "easy") { const x = int(1, 9) + (R() < 0.5 ? 0.5 : 0); return { q: `A line of best fit passes through (0, ${c}) and (10, ${c + 10 * m}). Estimate y when x = ${x}.`, ans: c + m * x, work: `y rises ${m} for each 1 of x: ${c} + ${m} × ${x} = ${c + m * x}.` }; }
    if (level === "medium") { const x = int(2, 9); return { q: `A line of best fit passes through (0, ${c}) and (10, ${c + 10 * m}). Estimate x when y = ${c + m * x}.`, ans: x, work: `${c + m * x} − ${c} = ${m * x}. ${m * x} ÷ ${m} = ${x}.` }; }
    const x = int(12, 20); return { q: `Data from x = 1 to x = 9. The line of best fit passes through (0, ${c}) and (10, ${c + 10 * m}). Extrapolate: estimate y when x = ${x}.`, ans: c + m * x, work: `${c} + ${m} × ${x} = ${c + m * x}. It's outside the data, so it's less reliable.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U10ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["0-red-0", 0], ["0-red-1", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice graphs", sub: "Graph 1: practice and points, with a line of best fit. Graph 2: heights and arm spans, with truncated axes.", items: [
  { label: "Graph 1", spec: SC([[1, 15], [2, 16], [3, 25], [4, 26], [5, 35], [6, 36], [7, 45], [8, 46], [9, 55]], { xt: "Hours of practice", yt: "Points", xmin: 0, xmax: 10, ymin: 0, ymax: 60, xstep: 1, ystep: 10, minor: { y: 2 }, lobf: LN5(0, 8, 10, 58) }) },
  { label: "Graph 2", spec: SC([[142, 141], [147, 149], [150, 148], [153, 155], [158, 157], [161, 163], [166, 165], [170, 171]], { xt: "Height (cm)", yt: "Arm span (cm)", xmin: 140, xmax: 175, ymin: 140, ymax: 175, xstep: 5, ystep: 5, minor: 5 }) }] };

// ---------- Build it up: reading an estimate ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEED5(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), m = int(4, 5), c = 5 * int(1, 2), x = int(2, 9), L = LN5(0, c, 10, c + 10 * m); return { m, c, x, y: c + m * x, L, P: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((v) => [v, Math.round(AT5(L, v) + (v % 2 ? 3 : -3))]) }; };
  const pic = (M) => SC(M.P, { xt: "Hours of practice", yt: "Points", xmin: 0, xmax: 10, ymin: 0, ymax: 60, xstep: 1, ystep: 10, minor: { y: 2 }, lobf: M.L });
  const s1 = () => ({ kind: "num", ans: 5, label: "One small square up is worth", why: () => "10 ÷ 2 = 5", hint: "labels ÷ squares" });
  const s2 = (M) => ({ kind: "pick", label: "Go up from the hours to…", options: [{ t: "the line of best fit", v: "l" }, { t: "the nearest cross", v: "c" }], ans: "l", why: () => "Estimates come from the line", hint: "use the trend" });
  const s3 = (M) => ({ kind: "num", ans: M.y, label: "Read across: the estimate", why: () => `The line is at ${M.y} when x = ${M.x}`, hint: "count squares of 5" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Estimate the points for ${M.x} hours of practice.`, spec: pic(M), steps: steps(M) }; } });
  return { 0: { title: "reading an estimate", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The scale", "New: what is one square worth?", (M) => [s1(M)]), card("To the line", "New: go up to what?", (M) => [s1(M), s2(M)]), card("Read it", "New: read across.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
