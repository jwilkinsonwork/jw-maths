// U10-L4 Lines of best fit: lesson-specific interactive code
const SEEDQ = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const LNF = (x1, y1, x2, y2) => ({ x1, y1, x2, y2 });
const LAT = (L, x) => L.y1 + ((L.y2 - L.y1) / (L.x2 - L.x1)) * (x - L.x1);
const G10 = (pts, o = {}) => SC(pts, { xt: "", yt: "", xmin: 0, xmax: 10, ymin: 0, ymax: 10, xstep: 1, ystep: 1, ...o });
const BEST = (P) => { const n = P.length, mx = P.reduce((a, p) => a + p[0], 0) / n, my = P.reduce((a, p) => a + p[1], 0) / n; let sxy = 0, sxx = 0; P.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; }); const m = sxx ? sxy / sxx : 0; return LNF(0, my - m * mx, 10, my + m * (10 - mx)); };
const TOT = (P, L) => P.reduce((a, [x, y]) => a + Math.abs(y - LAT(L, x)), 0);
// crosses that sit clearly either side of a line: above/below pattern alternates, with a gap of at least `gap`
const ZIG = (L, xs, R, gap = 0.6, pattern) => xs.map((x, i) => { const up = pattern ? pattern[i] : i % 2 === 0, d = gap + R() * 0.6; return [x, +Math.max(0.2, Math.min(9.8, LAT(L, x) + (up ? d : -d))).toFixed(1)]; });

// ---------- explorer: drag the line ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation()); // clicks and drags here are for the line, not for changing slides
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><button type="button" data-new>New data</button><button type="button" data-best>Show the best line</button><button type="button" data-rs>Reset my line</button><span style="flex:1"></span><span data-stat style="font-weight:800"></span></div>
    <div class="u7x-side" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);align-items:center;gap:16px"><div data-g style="min-width:0;touch-action:none"></div><div data-side class="u6x-why"></div></div></div>`;
  const q = (s) => host.querySelector(s), PX = 420, O = { xt: "x", yt: "y", xmin: 0, xmax: 10, ymin: 0, ymax: 10, xstep: 1, ystep: 1 };
  let P = [], A = [1, 5], B = [9, 5], show = false, drag = null, seed = 3;
  const fresh = () => { const R = SEEDQ(seed++), dir = R() < 0.6 ? 1 : -1; P = U10CORR(dir, 0.5 + R() * 0.6, 10, R).map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)]); A = [1, 5]; B = [9, 5]; show = false; draw(); };
  function draw() {
    const L = LNF(A[0], A[1], B[0], B[1]), above = P.filter(([x, y]) => y > LAT(L, x)).length, tot = TOT(P, L), best = BEST(P), bt = TOT(P, best);
    const g = SCGEO(O, PX), spec = SC(P, { ...O, lobf: L, res: true, lines: show ? [{ ...best, c: "#2E7D5B", t: "★" }] : [] });
    q("[data-g]").innerHTML = graph(spec, PX);
    const svg = q("[data-g] svg"), hd = (p, k) => `<circle data-h="${k}" cx="${g.X(p[0])}" cy="${g.Y(p[1])}" r="13" fill="#4A6CF7" stroke="#fff" stroke-width="3" style="cursor:grab"/>`;
    svg.insertAdjacentHTML("beforeend", hd(A, "a") + hd(B, "b"));
    q("[data-stat]").textContent = `Above: ${above} · Below: ${P.length - above} · Total distance: ${tot.toFixed(1)}`;
    q("[data-side]").innerHTML = show ? `The green line ★ is the best line: its total distance is <b>${bt.toFixed(1)}</b>. Yours is <b>${tot.toFixed(1)}</b>${tot - bt < 0.5 ? ": excellent!" : tot - bt < 2 ? ": very close." : ". Keep adjusting."}` : `Drag the blue handles. The dashed red lines are the distances from each cross to your line: make their <b>total</b> as small as you can, with about as many crosses above as below.`;
    svg.querySelectorAll("[data-h]").forEach((h) => h.addEventListener("pointerdown", (e) => { e.preventDefault(); drag = h.dataset.h; }));
  }
  // the graph is redrawn while dragging, so follow the pointer on the window, not on one drawing
  window.addEventListener("pointermove", (e) => { if (!drag || !host.isConnected) return; const svg = q("[data-g] svg"); if (!svg) return; const g = SCGEO(O, PX), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const v = [Math.max(0, Math.min(10, g.x(p.x))), Math.max(0, Math.min(10, g.y(p.y)))].map((z) => Math.round(z * 10) / 10); if (drag === "a") A = v; else B = v;
    if (Math.abs(A[0] - B[0]) < 0.5) (drag === "a" ? A : B)[0] += drag === "a" ? -0.5 : 0.5; draw(); });
  window.addEventListener("pointerup", () => (drag = null));
  q("[data-new]").onclick = fresh; q("[data-best]").onclick = () => { show = !show; draw(); }; q("[data-rs]").onclick = () => { A = [1, 5]; B = [9, 5]; show = false; draw(); };
  fresh();
}

// ---------- key words ----------
const KP = U10CORR(1, 0.5, 10, SEEDQ(41)).map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)]);
const KWVIZ = {
  "line of best fit": (t) => { const k = Math.min(1, (t % 4) / 2.5), L0 = LNF(0, 8, 10, 2), L1 = BEST(KP); const L = LNF(0, L0.y1 + (L1.y1 - L0.y1) * k, 10, L0.y2 + (L1.y2 - L0.y2) * k); return { spec: G10(KP, { lobf: L, res: true }), cap: k < 1 ? "Turning the line to fit the crosses…" : "The <b>line of best fit</b>: closest to the crosses overall" }; },
  correlation: (t) => { const up = Math.floor(t / 1.8) % 2 === 0, P = U10CORR(up ? 1 : -1, 0.4, 10, SEEDQ(7)); return { spec: G10(P, { lobf: BEST(P) }), cap: up ? "Line goes uphill: <b>positive</b> correlation" : "Line goes downhill: <b>negative</b> correlation" }; },
  trend: (t) => { const n = 2 + (Math.floor(t / 0.5) % 9); return { spec: G10(KP.slice(0, n), n >= 10 ? { lobf: BEST(KP) } : {}), cap: "The <b>trend</b>: the general direction of the crosses" }; },
  outlier: (t) => { const P = KP.map((p) => [...p]); P[6] = [P[6][0], 1]; const on = Math.floor(t / 1.4) % 2; return { spec: G10(P, { hl: on ? [6] : [], lobf: BEST(KP) }), cap: on ? "An <b>outlier</b>: ignore it when you draw the line" : "Which cross doesn't fit?" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  lobfdraw: (t) => { const k = Math.floor(t / 1.2) % 4, P = KP, n = P.length, mx = P.reduce((a, p) => a + p[0], 0) / n, my = P.reduce((a, p) => a + p[1], 0) / n, L = BEST(P);
    const o = [{}, { q: [[+mx.toFixed(1), +my.toFixed(1)]] }, { q: [[+mx.toFixed(1), +my.toFixed(1)]], lobf: L }, { lobf: L }][k]; return { spec: G10(P, o), step: ["crosses", "mean point", "line", "done"][k], cap: ["Look at the trend", `Mark the mean point (${mx.toFixed(1)}, ${my.toFixed(1)})`, "A straight line through it, following the trend", "About as many above as below"][k] }; },
  lobfdist: (t) => { const k = Math.floor(t / 1.6) % 2, L = k ? BEST(KP) : LNF(0, 4, 10, 7); return { spec: G10(KP, { lobf: L, res: true }), step: k ? "best" : "poor", cap: `Total distance: <b>${TOT(KP, L).toFixed(1)}</b>${k ? " (the smallest)" : ""}` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDQ(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label });
    const shuf = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const xs = (n) => [...Array(n)].map((_, i) => i + 1);
    const means = (n) => { let x, y; do { x = xs(9).sort(() => R() - 0.5).slice(0, n).sort((a, b) => a - b); y = x.map((v) => v * int(1, 3) + int(1, 9)); } while (x.reduce((a, b) => a + b) % n || y.reduce((a, b) => a + b) % n); return { x, y, mx: x.reduce((a, b) => a + b) / n, my: y.reduce((a, b) => a + b) / n }; };
    const G = {
      "0-green-0": () => { const up = R() < 0.5, L = up ? LNF(0, int(1, 3), 10, int(7, 9)) : LNF(0, int(7, 9), 10, int(1, 3)), n = int(8, 9), a = int(3, n - 3), pat = shuf([...Array(n)].map((_, i) => i < a)), P = ZIG(L, xs(n), R, 0.6, pat);
        return { q: "Use the graph. How many crosses are above the line? How many are below it?", a: `${a} above, ${n - a} below`, parts: [N(a, "Above"), N(n - a, "Below")], graph: G10(P, { lobf: L }) }; },
      "0-green-1": () => { let x; do { x = shuf(xs(9)).slice(0, 5); } while (x.reduce((a, b) => a + b) % 5); const m = x.reduce((a, b) => a + b) / 5; return { q: `Find the mean of the x values ${x.join(", ")}.`, a: `${m}`, parts: [N(m, "Mean of x")] }; },
      "0-green-2": () => { const M = means(4); return { q: `Find the mean point of ${M.x.map((v, i) => `(${v}, ${M.y[i]})`).join(", ")}.`, a: `(${M.mx}, ${M.my})`, parts: [N(M.mx, "Mean x"), N(M.my, "Mean y")] }; },
      "0-yellow-0": () => { const L = LNF(0, int(2, 4), 10, int(7, 9)), P = ZIG(L, xs(9), R), bad = pick([LNF(0, 0, 10, L.y2 - 2), LNF(0, L.y1 + 3, 10, L.y2 + 2), LNF(0, L.y2, 10, L.y1)]), aB = R() < 0.5;
        return { q: "Use the graph. Which line, A or B, is the better line of best fit?", a: aB ? "A" : "B", parts: [C(["A", "B"], aB ? 0 : 1, "Better line")], graph: G10(P, { lines: [{ ...(aB ? L : bad), c: "#E5484D", t: "A" }, { ...(aB ? bad : L), c: "#4A6CF7", t: "B" }] }) }; },
      "0-yellow-1": () => { const mx = int(3, 6), d = int(1, 3), my = int(6, 12) + d * mx, c = my - d * mx * (R() < 0.5 ? 1 : -1), m = (my - c) / mx; return { q: `A line of best fit passes through the mean point (${mx}, ${my}) and through (0, ${c}). What is its y value at x = ${2 * mx}?`, a: `${2 * my - c}`, parts: [N(2 * my - c, "y")] }; },
      "0-yellow-2": () => { const o = shuf([["It should have about as many crosses above it as below", 1], ["It must go through (0, 0)", 0], ["It must go through every cross", 0]]), L3 = ["A", "B", "C"]; return { q: `Which is true about a line of best fit? ${o.map((x, i) => `${L3[i]}: ${x[0]}.`).join(" ")}`, a: L3[o.findIndex((x) => x[1])], parts: [C(L3, o.findIndex((x) => x[1]), "True")] }; },
      "0-red-0": () => { const hi = R() < 0.5; return { q: `A line of best fit is drawn from (0, 0). ${hi ? "All" : "Nearly all"} the crosses are ${hi ? "above" : "below"} it. Why is it not a good line of best fit?`, a: `The crosses are not balanced: too many ${hi ? "above" : "below"}`, parts: [C([`The crosses are not balanced: too many ${hi ? "above" : "below"}`, "It should go through every cross", "Lines of best fit can't start at (0, 0)"], 0, "Why?")] }; },
      "0-red-1": () => { const mx = int(4, 6), c = 10 * int(1, 2), m = int(3, 6), my = c + m * mx; return { q: `A line of best fit passes through the mean point (${mx}, ${my}) and through (0, ${c}). What is its y value at x = 10?`, a: `${c + 10 * m}`, parts: [N(c + 10 * m, "y")] }; },
      "0-red-2": () => ({ q: "Two lines both have 4 crosses above and 4 below. How else could you decide which is the better line of best fit?", a: "The one the crosses are closer to", parts: [C(["The one the crosses are closer to", "The one that starts at (0, 0)", "The steeper one"], 0, "How?")] }),
      "1-green-0": () => { const up = R() < 0.5, L = up ? LNF(0, int(1, 3), 10, int(7, 9)) : LNF(0, int(7, 9), 10, int(1, 3)); return { q: "Use the graph. Does the line of best fit go uphill or downhill?", a: up ? "Uphill" : "Downhill", parts: [C(["Uphill", "Downhill"], up ? 0 : 1, "Direction")], graph: G10(ZIG(L, xs(9), R), { lobf: L }) }; },
      "1-green-1": () => { const up = R() < 0.5, L = up ? LNF(0, int(1, 3), 10, int(7, 9)) : LNF(0, int(7, 9), 10, int(1, 3)); return { q: "Use the graph. What type of correlation does the line of best fit show?", a: up ? "Positive" : "Negative", parts: [C(["Positive", "Negative", "None"], up ? 0 : 1, "Correlation")], graph: G10(ZIG(L, xs(9), R), { lobf: L }) }; },
      "1-green-2": () => { const d = [...Array(int(5, 6))].map(() => int(0, 4)), t = d.reduce((a, b) => a + b); return { q: `The distances from ${d.length} crosses to a line are ${d.slice(0, -1).join(", ")} and ${d[d.length - 1]} squares. What is the total distance?`, a: `${t}`, parts: [N(t, "Total")] }; },
      "1-yellow-0": () => ({ q: "Should you draw a line of best fit on a graph that shows no correlation?", a: "No", parts: [C(["Yes", "No"], 1, "Draw one?")] }),
      "1-yellow-1": () => { const d = [...Array(6)].map(() => int(0, 3)), t = d.reduce((a, b) => a + b), A = t + int(-3, 4) || t + 2, better = A < t ? 0 : A > t ? 1 : 2; return { q: `Line A's total distance is ${A} squares. The distances to line B are ${d.join(", ")} squares. What is line B's total, and which line fits better?`, a: `${t}; ${["line A", "line B", "they fit equally well"][better]}`, parts: [N(t, "Line B total"), C(["Line A", "Line B", "Equally well"], better, "Better fit")] }; },
      "1-yellow-2": () => { const up = R() < 0.5, close = R() < 0.5; return { q: `A line of best fit slopes ${up ? "uphill" : "downhill"} and the crosses are ${close ? "close to it" : "spread a long way from it"}. Describe the correlation.`, a: `${close ? "Strong" : "Weak"} ${up ? "positive" : "negative"}`, parts: [C(["Strong positive", "Weak positive", "Strong negative", "Weak negative"], (up ? 0 : 2) + (close ? 0 : 1), "Correlation")] }; },
      "1-red-0": () => { const m = int(2, 6), c = 5 * int(1, 6), x1 = int(1, 3), x2 = x1 + int(3, 6); return { q: `A line of best fit passes through (${x1}, ${c + m * x1}) and (${x2}, ${c + m * x2}). What is its y value at x = 0?`, a: `${c}`, parts: [N(c, "y at x = 0")] }; },
      "1-red-1": () => { const n = int(1, 3); return { q: `${n === 1 ? "A cross is" : `${n} crosses are`} added exactly on the line of best fit. Does the total distance change?`, a: "No", parts: [C(["Yes: it goes up", "No: each new distance is 0", "Yes: it goes down"], 1, "Change?")] }; },
      "1-red-2": () => { const c = int(1, 9), m = int(2, 5), x = int(3, 9); return { q: `Use the line of best fit through (0, ${c}) and (10, ${c + 10 * m}) to estimate y when x = ${x}.`, a: `${c + m * x}`, parts: [N(c + m * x, "y")] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Count the crosses above the line, then the ones below.", look: [/above/] }, "0-green-1": { how: 1, t: "Add them, then divide by 5.", look: [/mean/] },
    "0-green-2": { how: 1, t: "Mean of the first numbers, then mean of the second numbers.", look: [/mean point/] }, "0-yellow-0": { how: 0, t: "Which line has about as many crosses above as below?", look: [/better/] },
    "0-yellow-1": { how: 1, t: "The line goes up (or down) by the same amount from 0 to the mean point as from the mean point to double it.", look: [/mean point/] }, "0-yellow-2": { how: 0, t: "Think about balance.", look: [/true/] },
    "0-red-0": { how: 0, t: "Count above and below.", look: [/Why/] }, "0-red-1": { how: 1, t: "How much does y go up per 1 of x?", look: [/x = 10/] },
    "0-red-2": { how: 0, t: "Think about the distances.", look: [/decide/] }, "1-green-0": { how: 1, t: "Read the line from left to right.", look: [/uphill/] },
    "1-green-1": { how: 1, t: "Uphill: positive. Downhill: negative.", look: [/type/] }, "1-green-2": { how: 2, t: "Add them all.", look: [/total/] },
    "1-yellow-0": { how: 1, t: "Is there a trend to follow?", look: [/no correlation/] }, "1-yellow-1": { how: 2, t: "Add B's distances, then compare.", look: [/total/] },
    "1-yellow-2": { how: 1, t: "Direction gives the type; closeness gives the strength.", look: [/slopes/] }, "1-red-0": { how: 1, t: "Find how much y changes per 1 of x, then go back to x = 0.", look: [/x = 0/] },
    "1-red-1": { how: 2, t: "What is the distance of a cross on the line?", look: [/exactly/] }, "1-red-2": { how: 1, t: "How much does y go up for each 1 of x?", look: [/estimate/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Line of best fit drill", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: a mean. Medium: a point on the line. Hard: where the line crosses the y-axis.",
  make(level) {
    const R = SEEDQ(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { let x; do { x = [...Array(5)].map(() => int(1, 15)); } while (x.reduce((a, b) => a + b) % 5); const m = x.reduce((a, b) => a + b) / 5; return { q: `Find the mean of ${x.join(", ")}: the x value of the mean point.`, ans: m, work: `${x.join(" + ")} = ${m * 5}. ${m * 5} ÷ 5 = ${m}.` }; }
    if (level === "medium") { const c = int(2, 20), m = int(2, 6), x = int(2, 9); return { q: `A line of best fit passes through (0, ${c}) and (10, ${c + 10 * m}). What y does it give at x = ${x}?`, ans: c + m * x, work: `y goes up ${m} for each 1 of x. ${c} + ${m} × ${x} = ${c + m * x}.` }; }
    const c = int(2, 30), m = int(2, 7), x1 = int(2, 4), x2 = x1 + int(2, 5); return { q: `A line of best fit passes through (${x1}, ${c + m * x1}) and (${x2}, ${c + m * x2}). Where does it cross the y-axis (its y value at x = 0)?`, ans: c, work: `y goes up ${m * (x2 - x1)} over ${x2 - x1}: ${m} for each 1. ${c + m * x1} − ${m} × ${x1} = ${c}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
// Part 1's graph (lines A and B) is used by green Q1, yellow Q1 and red Q1; Part 2's by green Q1 and Q2
U10ACT(() => Object.fromEntries([["0-green-0", 0], ["0-yellow-0", 0], ["0-red-0", 0], ["1-green-0", 1], ["1-green-1", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice graph and table", sub: "Graph 1: crosses with two lines, A and B. Table 2: six pairs for you to plot.", items: [
  { label: "Graph 1", spec: G10([[1, 4.1], [2, 3.4], [3, 5.1], [4, 4.4], [5, 6.2], [6, 5.3], [7, 7.1], [8, 6.2], [9, 8.2]], { xt: "Hours of practice", yt: "Score", lines: [{ ...LNF(0, 0, 10, 7), c: "#E5484D", t: "A" }, { ...LNF(0, 3, 10, 8), c: "#4A6CF7", t: "B" }] }) },
  { label: "Table 2", spec: TBL(["x", "1", "3", "4", "6", "7", "9"], [["y", 22, 30, 34, 42, 44, 56]]) }] };

// ---------- Build it up: through the mean point ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDQ(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)); let x, y; do { x = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => R() - 0.5).slice(0, 5).sort((a, b) => a - b); y = x.map((v) => v + int(0, 2)); } while (x.reduce((a, b) => a + b) % 5 || y.reduce((a, b) => a + b) % 5);
    const mx = x.reduce((a, b) => a + b) / 5, my = y.reduce((a, b) => a + b) / 5, P = x.map((v, i) => [v, y[i]]), good = LNF(0, my - mx, 10, my + 10 - mx), bad = LNF(0, my + 2 - mx, 10, my + 12 - mx), gA = R() < 0.5; return { P, mx, my, gA, A: gA ? good : bad, B: gA ? bad : good }; };
  const pic = (M) => G10(M.P, { lines: [{ ...M.A, c: "#E5484D", t: "A" }, { ...M.B, c: "#4A6CF7", t: "B" }] });
  const s1 = (M) => ({ kind: "num", ans: M.mx, label: "Mean of the x values", why: () => `${M.P.map((p) => p[0]).join(" + ")} = ${M.mx * 5}; ÷ 5 = ${M.mx}`, hint: "add, then ÷ 5" });
  const s2 = (M) => ({ kind: "num", ans: M.my, label: "Mean of the y values", why: () => `${M.P.map((p) => p[1]).join(" + ")} = ${M.my * 5}; ÷ 5 = ${M.my}`, hint: "add, then ÷ 5" });
  const s3 = (M) => ({ kind: "pick", label: "Which line passes through the mean point?", options: [{ t: "Line A", v: "A" }, { t: "Line B", v: "B" }], ans: M.gA ? "A" : "B", why: () => `The mean point is (${M.mx}, ${M.my})`, hint: "find the mean point on the graph" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Crosses: ${M.P.map((p) => `(${p[0]}, ${p[1]})`).join(", ")}. Which line is the line of best fit?`, spec: pic(M), steps: steps(M) }; } });
  return { 0: { title: "through the mean point", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Mean x", "New: the mean of the x values.", (M) => [s1(M)]), card("Mean y", "New: the mean of the y values.", (M) => [s1(M), s2(M)]), card("The line", "New: which line passes through the mean point?", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
