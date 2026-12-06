// U10-L6 Median and range from scatter graphs: lesson-specific interactive code
const SEED6 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const MED6 = (v) => { const s = [...v].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const RNG6 = (v) => Math.max(...v) - Math.min(...v);
const G6 = (pts, o = {}) => SC(pts, { xt: "Hours of practice", yt: "Points", xmin: 0, xmax: 10, ymin: 0, ymax: 50, xstep: 1, ystep: 10, minor: { y: 2 }, ...o });

// ---------- explorer: medians that move ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><button type="button" data-new>New crosses</button><button type="button" data-clr>Clear</button><span style="flex:1"></span><span data-stat style="font-weight:800"></span></div>
    <div class="u7x-side" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);align-items:center;gap:16px"><div data-g style="min-width:0;cursor:crosshair"></div><div data-side class="u6x-why"></div></div></div>`;
  const q = (s) => host.querySelector(s), PX = 420, O = { xt: "x", yt: "y", xmin: 0, xmax: 10, ymin: 0, ymax: 10, xstep: 1, ystep: 1 };
  let P = [], seed = 5;
  const fresh = () => { const R = SEED6(seed++); P = []; const xs = new Set(); while (xs.size < 7) xs.add(1 + Math.floor(R() * 9)); xs.forEach((x) => P.push([x, 1 + Math.floor(R() * 9)])); draw(); };
  function draw() {
    const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), n = P.length, ok = n > 0;
    const mx = ok ? MED6(xs) : null, my = ok ? MED6(ys) : null;
    const spec = SC(P, { ...O, vl: ok ? [{ x: mx, t: `median x = ${mx}` }] : [], hz: ok ? [{ y: my, t: `median y = ${my}` }] : [] });
    q("[data-g]").innerHTML = graph(spec, PX);
    if (n > 1) { const g = SCGEO(O, PX), svg = q("[data-g] svg"), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), c = "#8E44AD";
      svg.insertAdjacentHTML("beforeend", `<path d="M${g.X(x0)} ${g.Y(10) + 8} v-6 H${g.X(x1)} v6" fill="none" stroke="${c}" stroke-width="3"/><path d="M${g.X(0) + 8} ${g.Y(y0)} h6 V${g.Y(y1)} h-6" fill="none" stroke="${c}" stroke-width="3"/>`); }
    q("[data-stat]").textContent = `${n} cross${n === 1 ? "" : "es"}`;
    q("[data-side]").innerHTML = ok ? `<p style="font-size:18px;margin:0 0 8px"><b>x values in order:</b> ${[...xs].sort((a, b) => a - b).join(", ")}</p><p style="font-size:18px;margin:0 0 8px"><b>y values in order:</b> ${[...ys].sort((a, b) => a - b).join(", ")}</p>
      <p style="font-size:18px;margin:0"><b>Medians:</b> x = ${mx}, y = ${my}<br><b>Ranges</b> <span style="color:#8E44AD">(purple brackets)</span>: x = ${RNG6(xs)}, y = ${RNG6(ys)}</p>
      <p class="small muted">${P.some((p) => p[0] === mx && p[1] === my) ? "There is a cross at (median x, median y) this time." : "No cross sits at (median x, median y): the medians come from different crosses."}</p>` : "Tap the grid to add crosses.";
  }
  q("[data-g]").addEventListener("click", (e) => {
    const svg = q("[data-g] svg"); if (!svg) return; const g = SCGEO(O, PX), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const x = Math.round(g.x(p.x)), y = Math.round(g.y(p.y)); if (x < 0 || x > 10 || y < 0 || y > 10) return;
    const i = P.findIndex((c) => c[0] === x && c[1] === y); if (i >= 0) P.splice(i, 1); else if (P.length < 15) P.push([x, y]); draw();
  });
  q("[data-new]").onclick = fresh; q("[data-clr]").onclick = () => { P = []; draw(); };
  fresh();
}

// ---------- key words ----------
const KP6 = [[1, 30], [2, 10], [3, 50], [4, 20], [5, 40], [6, 60], [7, 15]];
const KG6 = (o) => SC(KP6, { xt: "Practice (hours)", yt: "Goals", xmin: 0, xmax: 8, ymin: 0, ymax: 70, xstep: 1, ystep: 10, ...o });
const KWVIZ = {
  median: (t) => { const k = Math.floor(t / 1.8) % 2; return { spec: KG6(k ? { hz: [{ y: 30, t: "median y = 30" }] } : { vl: [{ x: 4, t: "median x = 4" }] }), cap: k ? "y values in order: 10, 15, 20, <b>30</b>, 40, 50, 60" : "x values in order: 1, 2, 3, <b>4</b>, 5, 6, 7" }; },
  range: (t) => { const k = Math.floor(t / 1.8) % 2; return { spec: KG6(k ? { hz: [{ y: 10, t: "10" }, { y: 60, t: "60" }] } : { vl: [{ x: 1, t: "1" }, { x: 7, t: "7" }] }), cap: k ? "Range of y: 60 − 10 = <b>50</b>" : "Range of x: 7 − 1 = <b>6</b>" }; },
  "bivariate data": () => ({ spec: KG6({}), cap: "Two variables: two medians and two ranges" }),
  "scatter graph": (t) => { const k = Math.floor(t / 0.9) % 7; return { spec: KG6({ hl: [k] }), cap: `This cross: x = ${KP6[k][0]}, y = ${KP6[k][1]}` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  medlines: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: KG6([{}, { vl: [{ x: 4, t: "median x" }] }, { vl: [{ x: 4, t: "median x" }], hz: [{ y: 30, t: "median y" }] }][k]), step: ["crosses", "median x", "median y"][k], cap: ["7 crosses: two variables", "x in order: the 4th is <b>4</b>", "y in order: the 4th is <b>30</b>"][k] }; },
  ranges: (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: KG6(k ? { hz: [{ y: 10, t: "lowest" }, { y: 60, t: "highest" }] } : { vl: [{ x: 1, t: "left" }, { x: 7, t: "right" }] }), step: k ? "y range" : "x range", cap: k ? "Lowest to highest: <b>50</b>" : "Leftmost to rightmost: <b>6</b>" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEED6(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label });
    const shuf = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const pts = (n) => { const xs = shuf([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, n).sort((a, b) => a - b); return xs.map((x) => [x, 5 * int(1, 9)]); };
    const G = {
      "0-green-0": () => { const n = pick([5, 7, 9]); return { q: `Use the graph. There are ${n} crosses. Which position in order is the middle one?`, a: `${(n + 1) / 2}th`, parts: [N((n + 1) / 2, "Position")], graph: G6(pts(n)) }; },
      "0-green-1": () => { const P = pts(pick([5, 7, 9])), m = MED6(P.map((p) => p[0])); return { q: "Use the graph. What is the median of the x values?", a: `${m}`, parts: [N(m, "Median x")], graph: G6(P) }; },
      "0-green-2": () => { const P = pts(pick([5, 7, 9])), m = MED6(P.map((p) => p[1])); return { q: "Use the graph. What is the median of the y values?", a: `${m}`, parts: [N(m, "Median y")], graph: G6(P) }; },
      "0-yellow-0": () => { const n = pick([4, 6]), xs = shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n), ys = shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n); return { q: `Crosses at ${xs.map((x, i) => `(${x}, ${ys[i]})`).join(", ")}. Find the median of the x values and the median of the y values.`, a: `${MED6(xs)} and ${MED6(ys)}`, parts: [N(MED6(xs), "Median x"), N(MED6(ys), "Median y")] }; },
      "0-yellow-1": () => { const mx = int(4, 8), my = 10 * int(3, 6), who = pick(["Ali", "Mia", "Raj", "Zoe"]); return { q: `The crosses on a graph have median x = ${mx} and median y = ${my}. ${who} says there must be a cross at (${mx}, ${my}). Is ${who} right?`, a: "No", parts: [C(["Yes", "No"], 1, "Right?")] }; },
      "0-yellow-2": () => { const P = pts(pick([7, 9])), m = MED6(P.map((p) => p[0])), k = P.filter((p) => p[0] > m).length; return { q: "Use the graph. How many crosses are to the right of the median x value?", a: `${k}`, parts: [N(k, "Crosses")], graph: G6(P) }; },
      "0-red-0": () => { let xs, miss; do { xs = shuf([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 8).sort((a, b) => a - b); miss = xs[int(3, 4)]; } while (false); const rest = xs.filter((x) => x !== miss), m = MED6(xs); if (MED6(rest.concat([miss + 0])) !== m) return null; return { q: `Eight crosses have x values ${rest.join(", ")} and one more. The median x is ${m}. What is the missing x value?`, a: `${miss}`, parts: [N(miss, "Missing x")] }; },
      "0-red-1": () => { const ys = shuf([10, 15, 20, 25, 30, 35, 40, 45, 50]).slice(0, 7).sort((a, b) => a - b), add = ys[6] + 5 * int(1, 3), m = MED6(ys.concat([add])); return { q: `Seven crosses have y values ${ys.join(", ")}. A cross with y = ${add} is added. What is the new median y?`, a: `${m}`, parts: [N(m, "New median")] }; },
      "0-red-2": () => { const P = pts(pick([6, 7, 8])), r = RNG6(P.map((p) => p[0])); return { q: "Use the graph. What is the difference between the largest and the smallest x value?", a: `${r}`, parts: [N(r, "Difference")], graph: G6(P) }; },
      "1-green-0": () => { const P = pts(pick([6, 7, 8])), xs = P.map((p) => p[0]); return { q: "Use the graph. What is the largest x value, and the smallest?", a: `${Math.max(...xs)} and ${Math.min(...xs)}`, parts: [N(Math.max(...xs), "Largest"), N(Math.min(...xs), "Smallest")], graph: G6(P) }; },
      "1-green-1": () => { const P = pts(pick([6, 7, 8])), r = RNG6(P.map((p) => p[0])); return { q: "Use the graph. What is the range of the x values?", a: `${r}`, parts: [N(r, "Range of x")], graph: G6(P) }; },
      "1-green-2": () => { const P = pts(pick([6, 7, 8])), r = RNG6(P.map((p) => p[1])); return { q: "Use the graph. What is the range of the y values?", a: `${r}`, parts: [N(r, "Range of y")], graph: G6(P) }; },
      "1-yellow-0": () => { const lo = int(10, 40), r = int(15, 50); return { q: `The highest y value is missing. The lowest is ${lo} and the range of y is ${r}. What is the highest y value?`, a: `${lo + r}`, parts: [N(lo + r, "Highest")] }; },
      "1-yellow-1": () => { const r = int(8, 20), hi = r + int(3, 15); return { q: `The lowest x value is missing. The highest is ${hi} and the range of x is ${r}. What is the lowest x value?`, a: `${hi - r}`, parts: [N(hi - r, "Lowest")] }; },
      "1-yellow-2": () => { const a = int(1, 3), b = a + int(1, 2), c = b + int(1, 3), d = c + 2 * int(1, 2), e = d + int(1, 3), f = e + int(1, 3), m = (c + d) / 2; return { q: `Six crosses have x values ${a}, ${b}, ${c}, ?, ${e}, ${f} in order. The median x is ${m}. Find the missing value.`, a: `${d}`, parts: [N(d, "Missing")] }; },
      "1-red-0": () => { const ra = int(20, 50), rb = int(5, 18), aFirst = R() < 0.5; return { q: `Graph A's y values have a range of ${aFirst ? ra : rb}. Graph B's have a range of ${aFirst ? rb : ra}. Which graph's y values are more spread out?`, a: aFirst ? "A" : "B", parts: [C(["A", "B"], aFirst ? 0 : 1, "More spread out")] }; },
      "1-red-1": () => { const lo = int(5, 25), r = 5 * int(4, 10), md = lo + 5 * int(1, r / 5 - 1); return { q: `Seven crosses: the median y is ${md} and the range of y is ${r}. The smallest y value is ${lo}. What is the largest y value?`, a: `${lo + r}`, parts: [N(lo + r, "Largest")] }; },
      "1-red-2": () => { const [a, b, c] = pick([["sunglasses sales", "ice cream sales", "sunny weather"], ["umbrella sales", "wellington boot sales", "rainy weather"], ["shoe size", "reading age in primary school", "getting older"]]); return { q: `${a[0].toUpperCase() + a.slice(1)} and ${b} show positive correlation. Does one cause the other?`, a: `No: ${c} affects both`, parts: [C(["Yes: one makes the other go up", `No: ${c} affects both`], 1, "Cause?")] }; },
    };
    let out = null; for (let k = 0; k < 20 && !out; k++) out = (G[slot] || G["0-green-0"])();
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "With n values, the middle is at (n + 1) ÷ 2.", look: [/position/] }, "0-green-1": { how: 0, t: "Read the x values; they're in order left to right.", look: [/x values/] },
    "0-green-2": { how: 1, t: "Read the y values, then put them in order.", look: [/y values/] }, "0-yellow-0": { how: 2, t: "Even number: halfway between the middle two.", look: [/median/] },
    "0-yellow-1": { how: 1, t: "The two medians can come from different crosses.", look: [/must/] }, "0-yellow-2": { how: 0, t: "Find median x, then count crosses to its right.", look: [/right/] },
    "0-red-0": { how: 2, t: "The median of 8 is halfway between the 4th and 5th.", look: [/missing/] }, "0-red-1": { how: 2, t: "Now there are 8: halfway between the middle two.", look: [/added/] },
    "0-red-2": { how: 0, t: "Rightmost x minus leftmost x.", look: [/difference/] }, "1-green-0": { how: 0, t: "Leftmost and rightmost crosses.", look: [/largest/] },
    "1-green-1": { how: 0, t: "Largest x − smallest x.", look: [/range/] }, "1-green-2": { how: 0, t: "Highest cross − lowest cross.", look: [/range/] },
    "1-yellow-0": { how: 1, t: "Lowest + range.", look: [/missing/] }, "1-yellow-1": { how: 1, t: "Highest − range.", look: [/missing/] },
    "1-yellow-2": { how: 2, t: "(3rd + 4th) ÷ 2 = median.", look: [/median/] }, "1-red-0": { how: 0, t: "Bigger range: more spread out.", look: [/spread/] },
    "1-red-1": { how: 1, t: "The median doesn't matter here.", look: [/largest/] }, "1-red-2": { how: 0, t: "Is there something else that makes both go up?", look: [/cause/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Medians and ranges", intro: "A new set of crosses every time. Pick your level.",
  note: "Easy: a range. Medium: a median (odd). Hard: a median with an even number of crosses.",
  make(level) {
    const R = SEED6(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), n = level === "hard" ? int(3, 5) * 2 : int(2, 4) * 2 + 1, P = [...Array(n)].map(() => [int(1, 20), int(1, 60)]);
    const list = `Crosses at ${P.map((p) => `(${p[0]}, ${p[1]})`).join(", ")}.`, ys = P.map((p) => p[1]);
    if (level === "easy") return { q: `${list} What is the range of the y values?`, ans: RNG6(ys), work: `${Math.max(...ys)} − ${Math.min(...ys)} = ${RNG6(ys)}.` };
    return { q: `${list} What is the median of the y values?`, ans: MED6(ys), work: `In order: ${[...ys].sort((a, b) => a - b).join(", ")}. Median: ${MED6(ys)}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U10ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["0-yellow-2", 0], ["0-red-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice graph and table", sub: "Graph 1: eight crosses. Table 2: copy it into your book and fill it in as you go.", items: [
  { label: "Graph 1", spec: SC([[1, 10], [2, 25], [3, 20], [4, 35], [6, 30], [7, 50], [8, 40], [9, 55]], { xt: "x", yt: "y", xmin: 0, xmax: 10, ymin: 0, ymax: 60, xstep: 1, ystep: 10, minor: { y: 2 } }) },
  { label: "Table 2", spec: TBL(["Graph 1", "Median", "Range"], [["x values", "?", "?"], ["y values", "?", "?"]]) }] };

// ---------- Build it up: the median of the y values ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEED6(Math.floor(Math.random() * 1e9)), n = [5, 7, 9][Math.floor(R() * 3)], xs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].sort(() => R() - 0.5).slice(0, n).sort((a, b) => a - b); return { n, P: xs.map((x) => [x, 5 * (1 + Math.floor(R() * 9))]) }; };
  const s1 = (M) => ({ kind: "num", ans: M.n, label: "How many crosses?", why: () => `${M.n} crosses`, hint: "count them" });
  const s2 = (M) => ({ kind: "num", ans: (M.n + 1) / 2, label: "Which position is the middle?", why: () => `(${M.n} + 1) ÷ 2 = ${(M.n + 1) / 2}`, hint: "(n + 1) ÷ 2" });
  const s3 = (M) => ({ kind: "num", ans: MED6(M.P.map((p) => p[1])), label: "Median of the y values", why: () => `In order: ${M.P.map((p) => p[1]).sort((a, b) => a - b).join(", ")}`, hint: "order the y values first" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: "Find the median of the y values.", spec: G6(M.P), steps: steps(M) }; } });
  return { 0: { title: "the median of the y values", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Count", "New: how many crosses?", (M) => [s1(M)]), card("The middle", "New: which position?", (M) => [s1(M), s2(M)]), card("The median", "New: order the y values.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
