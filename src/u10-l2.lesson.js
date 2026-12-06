// U10-L2 Representing bivariate data: lesson-specific interactive code
const SUMB = (a) => a.reduce((x, y) => x + y, 0);
const SCAX = (xt, yt, xmax, ymax, xs, ys, o = {}) => ({ xt, yt, xmin: o.xmin || 0, xmax, ymin: o.ymin || 0, ymax, xstep: xs, ystep: ys, ...o });

// ---------- explorer: plot it yourself ----------
const PLOTSETS = [
  { name: "Revision", xt: "Hours revising", yt: "Test score", who: "Student", xmax: 10, ymax: 100, xs: 1, ys: 10, my: 2, mk: (R) => { const x = [...new Set(Array.from({ length: 14 }, () => R(1, 9)))].slice(0, 6).sort((a, b) => a - b); return x.map((h) => [h, Math.min(100, 5 * Math.round((20 + h * 7) / 5) + 5 * R(-1, 1))]); } },
  { name: "Ice creams", xt: "Temperature (°C)", yt: "Ice creams sold", who: "Day", xmax: 30, ymax: 80, xs: 5, ys: 10, my: 2, mk: (R) => { const x = [...new Set(Array.from({ length: 14 }, () => 5 * R(1, 6)))].slice(0, 5).sort((a, b) => a - b); return x.map((t) => [t, Math.min(80, 2 * t + 5 * R(-1, 2))]); } },
  { name: "Puppies", xt: "Age (months)", yt: "Mass (kg)", who: "Puppy", xmax: 12, ymax: 20, xs: 2, ys: 2, mx: 2, my: 2, mk: (R) => { const x = [...new Set(Array.from({ length: 14 }, () => R(1, 11)))].slice(0, 6).sort((a, b) => a - b); return x.map((m) => [m, Math.min(20, Math.round(1.5 * m) + R(0, 2))]); } },
];
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation()); // clicks here are for plotting, not for changing slides
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><span class="muted" style="font-weight:700">Data:</span>${PLOTSETS.map((d, i) => `<button type="button" data-set="${i}">${d.name}</button>`).join("")}<button type="button" data-new>New data</button><button type="button" data-undo>Undo</button><button type="button" data-chk class="primary">Check</button></div>
    <div class="u7x-side" style="grid-template-columns:minmax(0,0.8fr) minmax(0,1.4fr);align-items:start;gap:14px"><div><div data-t></div><div class="u6x-why" data-why style="margin-top:8px"></div></div><div data-g style="min-width:0;cursor:crosshair"></div></div></div>`;
  const q = (s) => host.querySelector(s), R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  let D = PLOTSETS[0], data = [], plotted = [], checked = false;
  const fresh = () => { data = D.mk(R); plotted = []; checked = false; draw(); };
  const opts = () => SCAX(D.xt, D.yt, D.xmax, D.ymax, D.xs, D.ys, { minor: { x: D.mx || 1, y: D.my || 1 }, aspect: 1.3 });
  function draw() {
    const ok = (p) => data.some((d) => d[0] === p[0] && d[1] === p[1]);
    const done = data.map((d) => plotted.some((p) => p[0] === d[0] && p[1] === d[1]));
    q("[data-t]").innerHTML = `<table style="border-collapse:collapse;width:100%;font-family:Nunito,sans-serif;font-size:17px"><tr>${[D.who, D.xt, D.yt].map((h) => `<th style="padding:6px;border:2px solid #23264A;background:#E8ECFB">${h}</th>`).join("")}</tr>${data.map((d, i) => `<tr style="background:${checked ? (done[i] ? "#DDF3EA" : "#FFE3E3") : "#fff"}"><td style="padding:4px 6px;border:1.5px solid #23264A;text-align:center;font-weight:800">${"ABCDEF"[i]}</td><td style="padding:4px 6px;border:1.5px solid #23264A;text-align:center">${d[0]}</td><td style="padding:4px 6px;border:1.5px solid #23264A;text-align:center">${d[1]}</td></tr>`).join("")}</table>`;
    const good = plotted.filter(ok), bad = plotted.filter((p) => !ok(p));
    const spec = SC(checked ? good : plotted, { ...opts(), color: "#23264A", out: [] });
    if (checked && bad.length) spec.scatter.q = bad;
    q("[data-g]").innerHTML = graph(spec, 420);
    const why = q("[data-why]");
    if (!checked) why.innerHTML = `${plotted.length} of ${data.length} plotted. Across for <b>${D.xt.toLowerCase()}</b>, up for <b>${D.yt.toLowerCase()}</b>. One small square across is <b>${D.xs / (D.mx || 1)}</b>; up is <b>${D.ys / (D.my || 1)}</b>.`;
    else why.innerHTML = done.every(Boolean) && !bad.length ? "✓ Every cross is in the right place. What pattern do the crosses make?" : `${done.filter(Boolean).length} of ${data.length} rows are right. ${bad.length ? `The dashed rings show ${bad.length === 1 ? "a cross" : "crosses"} that don't match a row. ` : ""}Red rows still need a cross. Tap a ring to remove it.`;
  }
  q("[data-g]").addEventListener("click", (e) => {
    const svg = q("[data-g] svg"); if (!svg) return;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const px = 420, W = px * 1.3, H = px, fs = Math.max(13, px / 17), pl = fs * (2.6 + 0.55 * String(D.ymax).length), pr = fs * 1.2, pt2 = fs * 1.1, pb = fs * 3.4;
    const x = ((p.x - pl) / (W - pl - pr)) * D.xmax, y = ((H - pb - p.y) / (H - pb - pt2)) * D.ymax;
    if (x < -0.3 || y < -0.3 || x > D.xmax * 1.03 || y > D.ymax * 1.03) return;
    const sx = D.xs / (D.mx || 1) / 1, sy = D.ys / (D.my || 1);
    const snap = (v, s) => Math.round(v / (s / (s >= 2 ? 2 : 1))) * (s / (s >= 2 ? 2 : 1));
    const P = [Math.max(0, snap(x, sx)), Math.max(0, snap(y, sy))].map((v) => +v.toFixed(2));
    const near = plotted.findIndex((c) => Math.abs(c[0] - P[0]) <= sx / 2 && Math.abs(c[1] - P[1]) <= sy / 2);
    if (near >= 0) plotted.splice(near, 1); else plotted.push(P);
    checked = false; draw();
  });
  q("[data-chk]").onclick = () => { checked = true; draw(); };
  q("[data-undo]").onclick = () => { plotted.pop(); checked = false; draw(); };
  q("[data-new]").onclick = fresh;
  host.querySelectorAll("[data-set]").forEach((b) => (b.onclick = () => { D = PLOTSETS[+b.dataset.set]; fresh(); }));
  fresh();
}

// ---------- key words ----------
const KPTS = [[1, 30], [3, 40], [4, 55], [6, 65], [8, 80]];
const KSC = (o = {}) => SC(KPTS, { ...SCAX("Hours revising", "Test score", 10, 100, 1, 10), minor: { y: 2 }, ...o });
const KWVIZ = {
  "scatter graph": (t) => { const k = Math.floor(t / 1.1) % 5; return { spec: KSC({ hl: [k] }), cap: `This cross is one student: <b>${KPTS[k][0]}</b> hours, score <b>${KPTS[k][1]}</b>` }; },
  "bivariate data": (t) => { const k = Math.floor(t / 1.1) % 5; return { spec: TBL(["Hours", "Score"], KPTS, { hl: [k] }), cap: `Pair (${KPTS[k][0]}, ${KPTS[k][1]}): one cross on the graph` }; },
  "quantitative data": (t) => ({ spec: TBL(["Height (cm)", "Favourite colour"], [[152, "blue"], [160, "red"], [147, "green"]], { hc: [Math.floor(t / 1.6) % 2 ? 1 : 0] }), cap: Math.floor(t / 1.6) % 2 ? "Colour isn't a number: it <b>can't</b> go on an axis" : "Height is a number: it <b>can</b> go on an axis" }),
  axis: (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: KSC({ vl: k ? [] : [{ x: 0.05, t: "" }], hz: k ? [{ y: 0.5, t: "" }] : [] }), cap: k ? "The <b>x-axis</b> goes across: hours revising" : "The <b>y-axis</b> goes up: test score" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  plotin: (t) => { const n = 1 + (Math.floor(t / 0.8) % 6); return { spec: KSC({ pts: KPTS.slice(0, Math.min(n, 5)), hl: n <= 5 ? [n - 1] : [] }), step: `${Math.min(n, 5)} of 5`, cap: n <= 5 ? `Student ${n}: (${KPTS[n - 1][0]}, ${KPTS[n - 1][1]})` : "One cross for each student" }; },
  plotting: (t) => { const k = Math.floor(t / 1.2) % 4, P = [4, 55]; const g = [{ vl: [{ x: 4, t: "4 across" }] }, { vl: [{ x: 4 }], hz: [{ y: 55, t: "55 up" }] }, { pts: [...KPTS.slice(0, 2), P, ...KPTS.slice(3)], vl: [{ x: 4 }], hz: [{ y: 55 }] }, { pts: KPTS }][k]; return { spec: KSC({ pts: k < 2 ? KPTS.filter((p) => p[0] !== 4) : KPTS, ...g }), step: ["across", "up", "cross", "done"][k], cap: ["Go across to 4", "Go up to 55: one square above 50", "Draw a small cross ×", "Don't join the crosses"][k] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const QUAL = ["favourite colour", "type of pet", "favourite sport", "eye colour", "make of phone"], QUANT = ["age", "price", "mass", "height", "battery life"];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label });
    const shuf = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    // a falling car graph: ages 1–9, prices in £1000s on a 0–20 axis (step 2)
    const cars = () => { const P = []; let p = int(17, 19); for (let a = 1; a <= 9; a++) { if (a > 1) p -= int(1, 2); P.push([a, Math.max(2, p)]); } const extra = int(2, 7); P.push([extra, Math.min(20, P[extra - 1][1] + 2 * (r() < 0.5 ? 1 : -1))]); return P; };
    const carG = (P, o = {}) => SC(P, { ...SCAX("Age (years)", "Price (£1000s)", 10, 20, 1, 2), ...o });
    const plotT = () => { const x = shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6).sort((a, b) => a - b), y = x.map((h) => 5 * Math.round((10 + h * 4 + int(-3, 3)) / 5)); return { x, y }; };
    const G = {
      "0-green-0": () => { const P = cars().slice(0, int(6, 10)); return { q: "Use the graph. How many cars are shown?", a: `${P.length}`, parts: [N(P.length, "Cars")], graph: carG(P) }; },
      "0-green-1": () => { const P = cars(), i = int(0, 8); return { q: "Use the graph. The ringed cross is one car. How old is it?", a: `${P[i][0]} years`, parts: [N(P[i][0], "Age (years)")], graph: carG(P, { hl: [i] }) }; },
      "0-green-2": () => { const P = cars(), a = P[9][0], n = P.filter((p) => p[0] === a).length; return { q: `Use the graph. How many cars are ${a} years old?`, a: `${n}`, parts: [N(n, "Cars")], graph: carG(P) }; },
      "0-yellow-0": () => { const P = cars(), a = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => P.filter((p) => p[0] === v).length === 1), x = pick(a), y = P.find((p) => p[0] === x)[1]; return { q: `Use the graph. What is the price of the car that is ${x} years old, in £1000s?`, a: `${y}`, parts: [N(y, "Price (£1000s)")], graph: carG(P) }; },
      "0-yellow-1": () => { const P = cars(), c = 2 * int(4, 7), n = P.filter((p) => p[1] > c).length; return { q: `Use the graph. How many cars cost more than £${c} 000?`, a: `${n}`, parts: [N(n, "Cars")], graph: carG(P) }; },
      "0-yellow-2": () => { let P; do { P = cars(); } while (P.filter((p) => p[1] === Math.min(...P.map((q) => q[1]))).length > 1); const m = P.find((p) => p[1] === Math.min(...P.map((q) => q[1]))); return { q: "Use the graph. How old is the cheapest car?", a: `${m[0]} years`, parts: [N(m[0], "Age (years)")], graph: carG(P) }; },
      "0-red-0": () => { let P, k, t; do { P = cars(); k = int(4, 6); t = P.filter((p) => p[0] > k).map((p) => p[1]); } while (SUMB(t) % t.length); return { q: `Use the graph. What is the mean price of the cars that are more than ${k} years old, in £1000s?`, a: `${SUMB(t) / t.length}`, parts: [N(SUMB(t) / t.length, "Mean (£1000s)")], graph: carG(P) }; },
      "0-red-1": () => { const ok = r() < 0.5, a = pick(QUANT), b = ok ? pick(QUANT.filter((x) => x !== a)) : pick(QUAL); return { q: `Could each phone's ${a} and ${b} be shown on a scatter graph?`, a: ok ? "Yes: both are numbers" : `No: ${b} isn't a number`, parts: [C(["Yes: both are numbers", `No: ${ok ? "one" : b} isn't a number`, "No: you can only plot one variable"], ok ? 0 : 1, "Scatter graph?")] }; },
      "0-red-2": () => { const P = cars(), a = int(2, 4), p = 2 * int(6, 8), n = P.filter((q) => q[0] > a && q[1] < p).length; return { q: `Use the graph. A new car, ${a} years old and costing £${p} 000, is added. How many cars are both older and cheaper than it?`, a: `${n}`, parts: [N(n, "Cars")], graph: carG(P) }; },
      "1-green-0": () => { const [lab, sq] = pick([[10, 2], [10, 5], [20, 4], [20, 2], [50, 5], [100, 4]]); return { q: `On the y-axis the labels go up in ${lab}s with ${sq} small squares between them. What is one small square worth?`, a: `${lab / sq}`, parts: [N(lab / sq, "One square")] }; },
      "1-green-1": () => { const { x, y } = plotT(), i = int(0, 5), P = x.map((v, j) => [v, y[j]]).filter((_, j) => j !== i); return { q: `Practice (hours): ${x.join(", ")}. Scores: ${y.join(", ")}. One student's cross is missing from the graph. How many hours did they practise?`, a: `${x[i]}`, parts: [N(x[i], "Hours")], graph: SC(P, { ...SCAX("Practice (hours)", "Score", 10, 50, 1, 10), minor: { y: 2 } }) }; },
      "1-green-2": () => { const { x, y } = plotT(), i = int(1, 4), P = x.map((v, j) => [v, j === i ? y[j] + (y[j] > 10 ? -5 : 5) : y[j]]); return { q: `Practice (hours): ${x.join(", ")}. Scores: ${y.join(", ")}. One cross is plotted in the wrong place. How many hours did that student practise?`, a: `${x[i]}`, parts: [N(x[i], "Hours")], graph: SC(P, { ...SCAX("Practice (hours)", "Score", 10, 50, 1, 10), minor: { y: 2 } }) }; },
      "1-yellow-0": () => { const [lab, sq] = pick([[10, 2], [20, 4], [10, 5]]), per = lab / sq, n = int(3, 9); return { q: `The score axis starts at 0, with labels every ${lab} and ${sq} small squares between them. A student scored ${n * per}. How many small squares up from 0 should the cross go?`, a: `${n}`, parts: [N(n, "Squares")] }; },
      "1-yellow-1": () => { const good = `each phone's ${pick(QUANT)} and ${pick(["battery life", "price"])}`, b1 = `each student's height and ${pick(QUAL)}`, b2 = `each pet's ${pick(["type", "colour"])} and age`, o = shuf([[b1, 0], [good, 1], [b2, 0]]), L3 = ["A", "B", "C"]; return { q: `Which pair of variables can be shown on a scatter graph? ${o.map((x, i) => `${L3[i]}: ${x[0]}.`).join(" ")}`, a: L3[o.findIndex((x) => x[1])], parts: [C(L3, o.findIndex((x) => x[1]), "Scatter graph")] }; },
      "1-yellow-2": () => { const [sq, st] = pick([[10, 10], [8, 5], [10, 5], [8, 10], [10, 2]]), top = st * sq - int(1, st), lo = int(1, 9); const opts = [1, 2, 5, 10, 20].filter((s) => s * sq >= top); return { q: `Values go from ${lo} to ${top}. The axis has ${sq} squares and starts at 0. Each square can be 1, 2, 5, 10 or 20. What is the smallest step that fits?`, a: `${opts[0]}`, parts: [N(opts[0], "Each square")] }; },
      "1-red-0": () => { const sq = pick([5, 6, 8]), st = pick([2, 5, 10]), s0 = 10 * int(10, 16), top = s0 + st * sq - int(0, st - 1), lo = s0 + int(1, 4); const opts = [1, 2, 5, 10].filter((s) => s0 + s * sq >= top); return { q: `Heights go from ${lo} cm to ${top} cm. The x-axis starts at ${s0} and has ${sq} squares. Each square can be 1, 2, 5 or 10 cm. Which is the smallest step that fits all the heights?`, a: `${opts[0]} cm`, parts: [N(opts[0], "Step (cm)")] }; },
      "1-red-1": () => { const who = pick(["Lee", "Sam", "Ana", "Raj"]), w = pick([["joined the crosses with straight lines", 1], ["used dots instead of crosses", 0], ["drew a bar for each pair", 1]]); return { q: `${who} plotted a scatter graph and ${w[0]}. Is that a mistake that changes what the graph shows?`, a: w[1] ? "Yes: a scatter graph shows separate crosses only" : "No: dots or crosses both mark the pairs", parts: [C(["Yes: a scatter graph shows separate crosses only", "No: dots or crosses both mark the pairs"], w[1] ? 0 : 1, "Mistake?")] }; },
      "1-red-2": () => { const up = r() < 0.5, [x, y] = pick([["temperature", "ice creams sold"], ["practice time", "score"], ["age of a car", "price"]]); const o = [`Every time the ${x} goes up, the ${y} goes ${up ? "up" : "down"}.`, `As the ${x} goes up, the ${y} tends to go ${up ? "up" : "down"}.`, `As the ${x} goes up, the ${y} tends to go ${up ? "down" : "up"}.`]; return { q: `A scatter graph of ${x} (across) and ${y} (up) has crosses going ${up ? "up" : "down"} from left to right. Which sentence is best? A: ${o[0]} B: ${o[1]} C: ${o[2]}`, a: "B", parts: [C(["A", "B", "C"], 1, "Best sentence")] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 2, t: "Count every cross, even ones stacked close together.", look: [/cars/] },
    "0-green-1": { how: 0, t: "Go straight down from the ring to the x-axis.", look: [/ringed/] },
    "0-green-2": { how: 1, t: "Find the age on the x-axis. Count the crosses straight above it.", look: [/years old/] },
    "0-yellow-0": { how: 1, t: "Find the age, go up to the cross, then across to the price axis.", look: [/years old/] },
    "0-yellow-1": { how: 2, t: "Each square on the price axis is 2. Count crosses above the price.", look: [/more than/] },
    "0-yellow-2": { how: 1, t: "The cheapest car is the lowest cross.", look: [/cheapest/] },
    "0-red-0": { how: 1, t: "Read the prices of the cars to the right of that age, then find their mean.", look: [/more than/] },
    "0-red-1": { how: 0, t: "Can both variables go on a number axis?", look: [/scatter graph/] },
    "0-red-2": { how: 2, t: "Older means to the right of it. Cheaper means below it.", look: [/older and cheaper/] },
    "1-green-0": { how: 1, t: "Divide the gap between labels by the number of squares.", look: [/squares/] },
    "1-green-1": { how: 2, t: "Tick off each pair in the table against a cross.", look: [/missing/] },
    "1-green-2": { how: 2, t: "Check each cross against its pair in the table.", look: [/wrong place/] },
    "1-yellow-0": { how: 0, t: "Work out what one square is worth first.", look: [/squares/] },
    "1-yellow-1": { how: 0, t: "Both variables must be numbers.", look: [/scatter graph/] },
    "1-yellow-2": { how: 1, t: "Squares × step must reach the largest value.", look: [/squares/] },
    "1-red-0": { how: 1, t: "Start + squares × step must reach the tallest height.", look: [/starts at/] },
    "1-red-1": { how: 2, t: "Is there anyone in between two crosses?", look: [/plotted/] },
    "1-red-2": { how: 0, t: "Does every cross follow the pattern, or most of them?", look: [/sentence/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Scatter graph reader", intro: "A new graph every time. Pick your level. Each question asks for one number.", visLabel: "Show the graph",
  note: "Easy: read a cross from the graph. Medium: count crosses. Hard: a mean from part of the graph. For medium and hard, try sketching the crosses yourself first, then press Show the graph.",
  make(level) {
    const R = U10.R, x = [...new Set(Array.from({ length: 20 }, () => R(1, 9)))].slice(0, 7).sort((a, b) => a - b), P = x.map((h) => [h, 5 * Math.round((15 + 7 * h + R(-8, 8)) / 5)]);
    const spec = SC(P, { ...SCAX("Hours revising", "Test score", 10, 100, 1, 10), minor: { y: 2 } });
    if (level === "easy") { const i = R(0, P.length - 1); spec.scatter.hl = [i]; return { q: "Use the graph. What did the ringed student score?", ans: P[i][1], spec, work: `Go across from the ring to the score axis: ${P[i][1]}. Each small square is 5.` }; }
    const pts = `A scatter graph of hours revising (x) and test score (y) has crosses at ${P.map((p) => `(${p[0]}, ${p[1]})`).join(", ")}.`;
    if (level === "medium") { const c = 10 * R(4, 7), n = P.filter((p) => p[1] > c).length; return { q: `${pts} How many students scored more than ${c}?`, ans: n, spec, work: `Imagine a line across at ${c}. ${n} crosses are above it.` }; }
    let k, t, Q = P; for (let g = 0; g < 50; g++) { k = R(3, 6); t = Q.filter((p) => p[0] > k).map((p) => p[1]); if (t.length && SUMB(t) % t.length === 0) break; }
    if (!t.length || SUMB(t) % t.length) { k = Q[Q.length - 2][0]; t = [Q[Q.length - 1][1]]; }
    return { q: `${pts} What is the mean score of the students who revised for more than ${k} hours?`, ans: SUMB(t) / t.length, spec, work: `Scores to the right of ${k} hours: ${t.join(", ")}. ${SUMB(t)} ÷ ${t.length} = ${SUMB(t) / t.length}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
// Part 1's questions all use the car graph and Part 2's green questions use the practice graph: show it under each of them in the student view
U10ACT(() => Object.fromEntries([..."012".split("").flatMap((i) => [[`0-green-${i}`, 0], [`0-yellow-${i}`, 0], [`0-red-${i}`, 0], [`1-green-${i}`, 1]]), ["1-yellow-0", 1]].filter(([k]) => k !== "0-red-1").map(([k, c]) => [k, L.cycles[c].activity.graph])));

const G1P = [[142, 144], [146, 145], [150, 152], [153, 150], [156, 158], [159, 157], [162, 165], [166, 164], [170, 168], [174, 175]];
const PRACTICE_VIS = { title: "practice graph and table", sub: "Graph 1: ten students' heights and arm spans. Table 2: six students' practice and scores, for you to plot.", items: [
  { label: "Graph 1", spec: SC(G1P, { ...SCAX("Height (cm)", "Arm span (cm)", 180, 180, 5, 5, { xmin: 135, ymin: 135 }), minor: 5 }) },
  { label: "Table 2", spec: TBL(["Student", "A", "B", "C", "D", "E", "F"], [["Practice (hours)", 1, 2, 4, 5, 7, 8], ["Score", 25, 40, 50, 65, 70, 88]]) }] };

// ---------- Build it up: plotting one cross ----------
const BUILDUP = (() => {
  const R = U10.R;
  const mix = () => { const [lab, sq] = [[10, 2], [20, 4], [10, 5], [20, 2]][R(0, 3)], per = lab / sq, x = R(2, 8), y = per * R(3, Math.floor((5 * lab) / per) - 1); return { lab, sq, per, x, y, top: 5 * lab }; };
  const pic = (M) => SC([], { ...SCAX("Practice (hours)", "Score", 10, M.top, 1, M.lab), minor: { y: M.sq } });
  const q = (M) => `Plot the cross for a student who practised ${M.x} hours and scored ${M.y}.`;
  const s1 = (M) => ({ kind: "num", ans: M.per, label: "One small square up is worth", why: () => `${M.lab} ÷ ${M.sq} = ${M.per}`, hint: "gap between labels ÷ squares" });
  const s2 = (M) => ({ kind: "num", ans: M.x, label: "Across to", why: () => `${M.x} hours on the x-axis`, hint: "the first value goes across" });
  const s3 = (M) => ({ kind: "num", ans: M.y / M.per, label: "Small squares up from 0", why: () => `${M.y} ÷ ${M.per} = ${M.y / M.per}`, hint: "score ÷ one square" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [card("Read the scale", "New: what is one square worth?", (M) => [s1(M)]), card("Go across", "New: how far across?", (M) => [s1(M), s2(M)]), card("Go up", "New: how many squares up?", (M) => [s1(M), s2(M), s3(M)])];
  return { 1: { title: "plotting a cross", intro: "One step at a time. Each card adds one more step. Then plot the cross in your book.", cards } };
})();

const DRAWQ = false;
