// U10-L7 Correlation and causation: lesson-specific interactive code
const SEED7 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const LN7 = (a, b) => ({ x1: a[0], y1: a[1], x2: b[0], y2: b[1] });
// a scatter that follows y = a + m x (noise d), x values 1..9 (n of them)
const TREND7 = (R, a, m, n, d) => { const xs = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => R() - 0.5).slice(0, n).sort((p, q) => p - q); return xs.map((x) => [x, a + m * x + Math.round((R() * 2 - 1) * d)]); };

// ---------- explorer: the hidden third variable ----------
const DAYS7 = (() => { const R = SEED7(77), out = []; for (let i = 0; i < 40; i++) { const t = 12 + Math.round(R() * 36) / 2, ice = Math.round(5 * t - 10 + (R() * 2 - 1) * 18), sun = Math.max(0, Math.round(t - 8 + (R() * 2 - 1) * 3)); out.push({ t, ice, sun }); } return out; })();
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="gap:14px;flex-wrap:wrap"><label style="font-weight:800">Pick out days at about <span data-tv>20</span> °C</label>
      <input type="range" min="13" max="29" step="1" value="20" data-t style="flex:1;min-width:160px"><label style="font-weight:700"><input type="checkbox" data-only> Show only those days</label></div>
    <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start"><div><div data-a></div></div><div><div data-b></div></div></div>
    <p data-why class="u6x-why" style="font-size:18px;margin:8px 0 0"></p></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const T = +q("[data-t]").value, only = q("[data-only]").checked, pick = DAYS7.map((d, i) => (Math.abs(d.t - T) <= 1.5 ? i : -1)).filter((i) => i >= 0);
    q("[data-tv]").textContent = T;
    const shown = only ? pick.map((i) => DAYS7[i]) : DAYS7;
    q("[data-a]").innerHTML = graph(SC(shown.map((d) => [d.ice, d.sun]), { xt: "Ice creams sold", yt: "Sunburn cases", xmin: 40, xmax: 160, ymin: 0, ymax: 30, xstep: 20, ystep: 5, hl: only ? [] : pick }), 300);
    q("[data-b]").innerHTML = graph(SC(DAYS7.map((d) => [d.t, d.ice]), { xt: "Temperature (°C)", yt: "Ice creams sold", xmin: 10, xmax: 32, ymin: 0, ymax: 160, xstep: 2, ystep: 20, hl: pick, vl: [{ x: T - 1.5, t: "" }, { x: T + 1.5, t: "" }] }), 300);
    q("[data-why]").innerHTML = only
      ? `Only the ${pick.length} days at about ${T} °C. Is there still an uphill pattern between ice creams and sunburn? With the temperature fixed, the link almost disappears.`
      : `All 40 days: ice creams and sunburn are <b>strongly correlated</b>. The ringed crosses are the days at about ${T} °C. Tick the box to see them on their own.`;
  }
  q("[data-t]").addEventListener("input", draw); q("[data-only]").addEventListener("change", draw);
  draw();
}

// ---------- key words ----------
const TP7 = [[12, 50], [14, 70], [16, 60], [18, 90], [20, 100], [22, 95], [24, 130], [26, 120], [28, 150]];
const BP7 = [[50, 4], [60, 8], [70, 6], [90, 12], [95, 10], [100, 14], [120, 18], [130, 20], [150, 24]];
const SU7 = [[12, 4], [14, 8], [16, 6], [18, 12], [20, 10], [22, 14], [24, 18], [26, 20], [28, 24]];
const GT7 = (o) => SC(TP7, { xt: "Temperature (°C)", yt: "Ice creams sold", xmin: 10, xmax: 30, ymin: 0, ymax: 160, xstep: 2, ystep: 20, ...o });
const GB7 = (o) => SC(BP7, { xt: "Ice creams sold", yt: "Sunburn cases", xmin: 40, xmax: 160, ymin: 0, ymax: 30, xstep: 20, ystep: 5, minor: { x: 2, y: 5 }, ...o });
const GS7 = (o) => SC(SU7, { xt: "Temperature (°C)", yt: "Sunburn cases", xmin: 10, xmax: 30, ymin: 0, ymax: 30, xstep: 2, ystep: 5, ...o });
const KWVIZ = {
  correlation: (t) => { const k = Math.floor(t / 1.8) % 2; return { spec: k ? GT7({ lobf: LN7([10, 40], [30, 160]) }) : GT7({}), cap: k ? "Uphill: <b>positive</b> correlation" : "As one goes up, the other tends to go up" }; },
  causation: (t) => { const k = Math.floor(t / 1.8) % 2; return { spec: k ? GS7({}) : GB7({}), cap: k ? "Hot weather <b>causes</b> sunburn" : "Correlated, but ice cream doesn't <b>cause</b> sunburn" }; },
  "line of best fit": () => ({ spec: GT7({ lobf: LN7([10, 40], [30, 160]) }), cap: "It shows the direction of the correlation" }),
  variable: (t) => { const k = Math.floor(t / 1.8) % 2; return { spec: GT7({ hl: [k ? 6 : 2] }), cap: k ? "Two variables: temperature and sales" : "Each cross: one day, two values" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  corrline: (t) => { const k = Math.floor(t / 1.4) % 3; return { spec: GT7(k ? { lobf: LN7([10, 40], [30, 160]) } : {}), step: ["crosses", "the line", "6 per °C"][k], cap: ["9 summer days", "The line goes uphill: positive", "120 more over 20 °C: about <b>6</b> more per °C"][k] }; },
  thirdvar: (t) => { const k = Math.floor(t / 1.6) % 3; return { spec: [GB7({}), GT7({}), GS7({})][k], step: ["correlated", "heat → sales", "heat → sunburn"][k], cap: ["Ice creams and sunburn go up together…", "…because hot days mean more ice creams…", "…and hot days mean more sunburn. <b>Temperature</b> is the third variable."][k] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const THIRD = [["Ice cream sales", "drownings at the beach", "Hot weather"], ["Shoe size", "reading age in a primary school", "Getting older"], ["The number of cafés", "the number of dentists in a town", "The size of the town"],
    ["The number of firefighters at a fire", "the damage done", "The size of the fire"], ["Sunglasses sales", "ice cream sales", "Sunny weather"], ["The number of TVs per person", "life expectancy in a country", "How rich the country is"]];
  const CAUSAL = [["hours of practice and goals scored", "the number of fire engines at a fire and the damage done"], ["hours of exercise and fitness", "shoe size and reading age"],
    ["hours of revising and test score", "ice cream sales and drownings"], ["rainfall and umbrella sales", "the number of cafés and the number of dentists"]];
  const EXPECT = [["people's heights and their shoe sizes", 0], ["the age of a car and its value", 1], ["house number and height", 2], ["outside temperature and hot drinks sold", 1], ["hours of revising and test score", 0], ["birth month and maths score", 2]];
  function make(slot, seed) {
    const R = SEED7(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label });
    const shuf = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const GV = (pts, lobf, o = {}) => SC(pts, { xt: "Hours of sunshine", yt: "Beach visitors (100s)", xmin: 0, xmax: 10, ymin: 0, ymax: 30, xstep: 1, ystep: 5, minor: { y: 5 }, lobf, ...o });
    const GH = (pts, lobf) => SC(pts, { xt: "Height (cm)", yt: "Reading age (years)", xmin: 110, xmax: 150, ymin: 0, ymax: 12, xstep: 5, ystep: 1, minor: { y: 2 }, lobf });
    const heights = () => { const xs = shuf([112, 114, 116, 118, 120, 122, 124, 126, 128, 132, 134, 136, 138, 140, 142, 144, 146, 148]).slice(0, 9).sort((a, b) => a - b); return xs.map((x) => [x, Math.max(4.5, Math.min(11.5, Math.round((5 + 0.15 * (x - 110) + (R() * 2 - 1) * 0.9) * 2) / 2))]); };
    const updown = () => { const up = R() < 0.5, a = up ? int(1, 4) : int(20, 24), m = up ? 2 : -2; return { up, pts: TREND7(R, a, m, 8, 2).map(([x, y]) => [x, Math.max(0, y)]), ln: LN7([0, a], [10, a + 10 * m]) }; };
    const G = {
      "0-green-0": () => { const U = updown(); return { q: "Use the graph. Do the crosses go uphill or downhill?", a: U.up ? "Uphill" : "Downhill", parts: [C(["Uphill", "Downhill"], U.up ? 0 : 1, "Direction")], graph: GV(U.pts) }; },
      "0-green-1": () => { const U = updown(); return { q: "Use the graph. What type of correlation does it show?", a: U.up ? "Positive" : "Negative", parts: [C(["Positive", "Negative", "None"], U.up ? 0 : 1, "Type")], graph: GV(U.pts, U.ln) }; },
      "0-green-2": () => { const a = int(1, 4), m = pick([1, 2]); return { q: `Use the graph. The line goes through (0, ${a}) and (10, ${a + 10 * m}). How many hundred more visitors are there for each extra hour of sunshine?`, a: `${m}`, parts: [N(m, "Hundreds")], graph: GV(TREND7(R, a, m, 9, 2), LN7([0, a], [10, a + 10 * m])) }; },
      "0-yellow-0": () => { const m = int(2, 6), k = pick([4, 5, 8, 10]), b = int(5, 20), a = b + m * k; return { q: `A line of best fit goes through (0, ${a}) and (${k}, ${b}). As x goes up by 1, by how much does y go down?`, a: `${m}`, parts: [N(m, "Goes down by")] }; },
      "0-yellow-1": () => { const [p, v] = pick(EXPECT); return { q: `What type of correlation would you expect between ${p}?`, a: ["Positive", "Negative", "None"][v], parts: [C(["Positive", "Negative", "None"], v, "Type")] }; },
      "0-yellow-2": () => { const pts = TREND7(R, 2, 2, 9, 3).map(([x, y]) => [x, Math.max(0, y)]), k = pts.filter((p, i) => i && p[1] < pts[i - 1][1]).length; return { q: "Use the graph. Read the crosses from left to right. How many times do the visitors go down from one cross to the next?", a: `${k}`, parts: [N(k, "Times")], graph: GV(pts) }; },
      "0-red-0": () => { const m = int(2, 6), a = 10 * m + int(10, 40), s = int(3, 6); return { q: `A line of best fit goes through (0, ${a}) and (10, ${a - 10 * m}). By how much does y fall when x goes up by ${s}?`, a: `${m * s}`, parts: [N(m * s, "Falls by")] }; },
      "0-red-1": () => { const a = int(1, 3), m = 2, pts = TREND7(R, a, m, 8, 1), i = int(2, 6), d = pick([1, 2]); pts[i] = [pts[i][0], a + m * pts[i][0] - d]; return { q: `Use the graph. On the ${pts[i][0]}-hour day, ${100 * pts[i][1]} people visited. How many fewer is that than the line predicts?`, a: `${100 * d}`, parts: [N(100 * d, "Fewer")], graph: GV(pts, LN7([0, a], [10, a + 10 * m])) }; },
      "0-red-2": () => { const pos = R() < 0.5, o = [pos ? "As one goes up, the other tends to go up" : "As one goes up, the other tends to go down", pos ? "Every time one goes up, the other goes up" : "Every time one goes up, the other goes down", "One causes the other"], s = shuf([0, 1, 2]); return { q: `Two variables have ${pos ? "positive" : "negative"} correlation. Which statement must be true?`, a: o[0], parts: [C(s.map((k) => o[k]), s.indexOf(0), "Must be true")] }; },
      "1-green-0": () => { const P = heights(); return { q: "Use the graph. What type of correlation does it show?", a: "Positive", parts: [C(["Positive", "Negative", "None"], 0, "Type")], graph: GH(P) }; },
      "1-green-1": () => { const P = heights(), o = shuf(["Yes: taller children read better", "No: getting older affects both"]); return { q: "Use the graph. Does growing taller make a child read better?", a: "No: getting older affects both", parts: [C(o, o.indexOf("No: getting older affects both"), "Cause?")], graph: GH(P) }; },
      "1-green-2": () => { const P = heights(), t = R() < 0.5, v = t ? P[P.length - 1][1] : P[0][1]; return { q: `Use the graph. What is the reading age of the ${t ? "tallest" : "shortest"} child?`, a: `${v}`, parts: [N(v, "Reading age")], graph: GH(P) }; },
      "1-yellow-0": () => { const [a, b, c] = pick(THIRD), others = THIRD.map((r) => r[2]).filter((z) => z !== c), o = shuf([c, ...shuf(others).slice(0, 2)]); return { q: `${a} and ${b} are positively correlated. What third variable affects both?`, a: c, parts: [C(o, o.indexOf(c), "Third variable")] }; },
      "1-yellow-1": () => { const [yes, no] = pick(CAUSAL), f = R() < 0.5; return { q: `Which pair is more likely to be causal: (A) ${f ? yes : no}, or (B) ${f ? no : yes}?`, a: f ? "A" : "B", parts: [C(["A", "B"], f ? 0 : 1, "More likely causal")] }; },
      "1-yellow-2": () => { const P = heights(), h = pick([125, 130, 135]), r = pick([8, 9]), k = P.filter(([x, y]) => x > h && y < r).length; return { q: `Use the graph. How many children are taller than ${h} cm but have a reading age below ${r}?`, a: `${k}`, parts: [N(k, "Children")], graph: GH(P) }; },
      "1-red-0": () => { const a = int(4, 6), d = pick([10, 20]), m = pick([0.1, 0.15, 0.2]), b = Math.round((a + 40 * m) * 10) / 10, v = Math.round(m * d * 10) / 10; return { q: `A line of best fit goes through (110, ${a}) and (150, ${b}). By how much does reading age go up for every ${d} cm of height?`, a: `${v}`, parts: [N(v, "Years")] }; },
      "1-red-1": () => { const a = int(2, 5) * 10, m = int(3, 6); return { q: `Revising causes higher test scores. A line of best fit goes through (0, ${a}) and (10, ${a + 10 * m}). How many marks is each extra hour of revising worth?`, a: `${m}`, parts: [N(m, "Marks")] }; },
      "1-red-2": () => { const [q, good, bad1, bad2] = pick([["Countries that eat more chocolate win more Nobel prizes.", "Richer countries have more of both", "Chocolate makes people clever", "Winning prizes makes people eat chocolate"],
          ["Towns with more libraries have more crimes.", "Bigger towns have more of both", "Libraries cause crime", "Crime makes towns build libraries"],
          ["Children who own more books get higher test scores.", "Something at home affects both", "Owning books on its own raises scores", "High scores make children buy books"]]), o = shuf([good, bad1, bad2]);
        return { q: `${q} Which is the best explanation?`, a: good, parts: [C(o, o.indexOf(good), "Best explanation")] }; },
    };
    let out = null; for (let k = 0; k < 20 && !out; k++) out = (G[slot] || G["0-green-0"])();
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Follow the crosses from left to right.", look: [/uphill/] }, "0-green-1": { how: 0, t: "Uphill: positive. Downhill: negative.", look: [/type/] },
    "0-green-2": { how: 1, t: "Change in y ÷ change in x.", look: [/goes through/] }, "0-yellow-0": { how: 1, t: "Change in y ÷ change in x.", look: [/goes through/] },
    "0-yellow-1": { how: 2, t: "Imagine the first variable going up. What tends to happen to the second?", look: [/expect/] }, "0-yellow-2": { how: 0, t: "Compare each cross with the one just before it.", look: [/left to right/] },
    "0-red-0": { how: 1, t: "Find the change for 1, then multiply.", look: [/fall/] }, "0-red-1": { how: 1, t: "Read the line at that day, then compare.", look: [/predicts/] },
    "0-red-2": { how: 0, t: "Correlation is a trend, not a rule for every pair.", look: [/must/] }, "1-green-0": { how: 0, t: "Uphill or downhill?", look: [/type/] },
    "1-green-1": { how: 0, t: "What else changes as children grow?", look: [/taller/] }, "1-green-2": { how: 0, t: "Find the cross furthest right (or left), then read across.", look: [/reading age/] },
    "1-yellow-0": { how: 0, t: "What makes both go up?", look: [/third/] }, "1-yellow-1": { how: 1, t: "Could changing the first on its own change the second?", look: [/causal/] },
    "1-yellow-2": { how: 0, t: "Right of the height line and below the reading age line.", look: [/taller/] }, "1-red-0": { how: 0, t: "Change per 1 cm, then multiply.", look: [/every/] },
    "1-red-1": { how: 1, t: "Change in y ÷ change in x.", look: [/goes through/] }, "1-red-2": { how: 0, t: "Look for a third variable.", look: [/explanation/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Lines of best fit", intro: "A new line every time. Pick your level.",
  note: "Easy: change per 1 from (0, a). Medium: change per 1 between any two points. Hard: carry the line on to predict.",
  make(level) {
    const R = SEED7(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), m = int(2, 9) * (R() < 0.5 ? 1 : -1);
    if (level === "easy") { const a = int(40, 90); return { q: `A line of best fit goes through (0, ${a}) and (10, ${a + 10 * m}). How much does y change for each 1 that x goes up? (Use − for a fall.)`, ans: m, work: `${10 * m} ÷ 10 = ${m}.` }; }
    const x1 = int(1, 5), dx = int(2, 6), y1 = int(50, 90);
    if (level === "medium") return { q: `A line of best fit goes through (${x1}, ${y1}) and (${x1 + dx}, ${y1 + m * dx}). How much does y change for each 1 that x goes up? (Use − for a fall.)`, ans: m, work: `${m * dx} ÷ ${dx} = ${m}.` };
    const x3 = x1 + dx + int(2, 5); return { q: `A line of best fit goes through (${x1}, ${y1}) and (${x1 + dx}, ${y1 + m * dx}). Predict y when x = ${x3}.`, ans: y1 + m * (x3 - x1), work: `${m} per 1. ${y1 + m * dx} + ${m} × ${x3 - x1 - dx} = ${y1 + m * (x3 - x1)}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U10ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["0-yellow-2", 0], ["0-red-1", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1], ["1-yellow-2", 1], ["1-red-0", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice graph and table", sub: "Graph 1: temperature and hot drinks sold. Table 2: copy it and fill it in as you do the Part 2 questions.", items: [
  { label: "Graph 1", spec: SC([[2, 90], [5, 85], [8, 65], [10, 62], [13, 46], [15, 38], [18, 32], [20, 18], [23, 10]], { xt: "Temperature (°C)", yt: "Hot drinks sold", xmin: 0, xmax: 25, ymin: 0, ymax: 100, xstep: 5, ystep: 10, minor: { x: 5, y: 2 }, lobf: LN7([0, 100], [25, 0]) }) },
  { label: "Table 2", spec: TBL(["Pair of variables", "Causal, or a third variable?"], [["Ice creams and sunburn", "?"], ["Doctors and illness", "?"], ["Sleep and tiredness", "?"], ["TVs and life expectancy", "?"]]) }] };

// ---------- Build it up: change in y for each 1 in x ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEED7(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), x1 = int(0, 3), dx = [2, 4, 5][int(0, 2)], m = int(2, 6) * (R() < 0.5 ? 1 : -1), y1 = m > 0 ? int(5, 20) : int(40, 60); return { x1, dx, m, y1, x2: x1 + dx, y2: y1 + m * dx }; };
  const s1 = (M) => ({ kind: "num", ans: M.dx, label: "Change in x", why: () => `${M.x2} − ${M.x1} = ${M.dx}`, hint: "right x − left x" });
  const s2 = (M) => ({ kind: "num", ans: M.y2 - M.y1, label: "Change in y (use − for a fall)", why: () => `${M.y2} − ${M.y1} = ${M.y2 - M.y1}`, hint: "right y − left y" });
  const s3 = (M) => ({ kind: "num", ans: M.m, label: "Change in y for each 1 in x", why: () => `${M.y2 - M.y1} ÷ ${M.dx} = ${M.m}`, hint: "change in y ÷ change in x" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(), lo = Math.min(0, M.y1, M.y2); return { q: `The line of best fit goes through (${M.x1}, ${M.y1}) and (${M.x2}, ${M.y2}).`, spec: SC([[M.x1, M.y1], [M.x2, M.y2]], { xt: "x", yt: "y", xmin: 0, xmax: 10, ymin: lo, ymax: 70, xstep: 1, ystep: 10, minor: { y: 2 }, lobf: LN7([M.x1, M.y1], [M.x2, M.y2]) }), steps: steps(M) }; } });
  return { 0: { title: "change in y for each 1 in x", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Across", "New: the change in x.", (M) => [s1(M)]), card("Up or down", "New: the change in y.", (M) => [s1(M), s2(M)]), card("Per 1", "New: divide.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
