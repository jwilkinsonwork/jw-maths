// U10-L3 Correlation: lesson-specific interactive code
const SUMC = (a) => a.reduce((x, y) => x + y, 0);
const SEEDR = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// a mini graph for one correlation: dir 1, -1 or 0; strong (true) or weak
const PANEL = (lab, dir, strong, R, n = 10) => ({ lab, pts: U10CORR(dir, dir ? (strong ? 0.25 : 1.6) : 0, n, R) });
const ONEG = (pts, o = {}) => SC(pts, { xt: o.xt || "", yt: o.yt || "", xmin: 0, xmax: 10, ymin: 0, ymax: 10, xstep: 2, ystep: 2, ...o });
const NAMEC = (dir, strong) => (dir ? `${strong ? "strong" : "weak"} ${dir > 0 ? "positive" : "negative"}` : "no correlation");

// ---------- explorer: the correlation slider, and Guess it ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation()); // clicks here are for the explorer, not for changing slides
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><button type="button" data-m="slide" class="primary">Slider</button><button type="button" data-m="guess">Guess it</button><span class="sp" style="flex:1"></span><span class="muted" data-score style="font-weight:800"></span></div>
    <div class="u7x-side" style="grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);align-items:center;gap:16px"><div data-g style="min-width:0"></div><div data-side></div></div></div>`;
  const q = (s) => host.querySelector(s); let mode = "slide", r = 0.8, seed = 7, G = null, right = 0, tries = 0;
  const pts = () => { const R = SEEDR(seed), n = 14, out = []; for (let i = 0; i < n; i++) { const x = 0.7 + (8.6 * (i + 0.2 + R() * 0.6)) / n, z = (R() + R() + R() + R() - 2) * 2.4, base = 5 + Math.sign(r) * 0.9 * (x - 5) * Math.min(1, Math.abs(r) * 1.25); const sp = 1 - Math.abs(r); out.push([x, Math.max(0.3, Math.min(9.7, base + z * sp + (r === 0 ? (R() - 0.5) * 4 : 0)))]); } return out; };
  const label = (v) => (Math.abs(v) < 0.15 ? "no correlation" : `${Math.abs(v) >= 0.65 ? "strong" : "weak"} ${v > 0 ? "positive" : "negative"}`);
  function draw() {
    host.querySelectorAll("[data-m]").forEach((b) => b.classList.toggle("primary", b.dataset.m === mode));
    q("[data-score]").textContent = mode === "guess" && tries ? `${right} of ${tries} right` : "";
    if (mode === "slide") {
      q("[data-g]").innerHTML = graph(SC(pts(), { xt: "First variable", yt: "Second variable", xmin: 0, xmax: 10, ymin: 0, ymax: 10, xstep: 2, ystep: 2, aspect: 1.25 }), 400);
      q("[data-side]").innerHTML = `<div style="font-size:26px;font-weight:900;text-align:center;margin-bottom:10px;text-transform:capitalize">${label(r)}</div>
        <input type="range" min="-100" max="100" step="5" value="${Math.round(r * 100)}" data-r aria-label="Correlation" style="width:100%">
        <div style="display:flex;justify-content:space-between;font-weight:700;font-size:14px" class="muted"><span>strong negative</span><span>none</span><span>strong positive</span></div>
        <button type="button" data-new style="margin-top:14px">New crosses</button>
        <p class="small muted" style="margin-top:10px">The closer the crosses are to a straight line, the stronger the correlation.</p>`;
      q("[data-r]").oninput = (e) => { r = +e.target.value / 100; const g = q("[data-g]"); g.innerHTML = graph(SC(pts(), { xt: "First variable", yt: "Second variable", xmin: 0, xmax: 10, ymin: 0, ymax: 10, xstep: 2, ystep: 2, aspect: 1.25 }), 400); q("[data-side] div").textContent = label(r); };
      q("[data-new]").onclick = () => { seed++; draw(); };
      return;
    }
    if (!G) { const R = SEEDR(Date.now() % 100000), dir = [1, -1, 0][Math.floor(R() * 3)], strong = R() < 0.5; G = { dir, strong: dir ? strong : null, pts: U10CORR(dir, dir ? (strong ? 0.25 : 1.6) : 0, 12, R), pick: {} }; }
    q("[data-g]").innerHTML = graph(SC(G.pts, { xt: "First variable", yt: "Second variable", xmin: 0, xmax: 10, ymin: 0, ymax: 10, xstep: 2, ystep: 2, aspect: 1.25 }), 400);
    const btn = (k, v, t) => `<button type="button" data-k="${k}" data-v="${v}" class="${G.pick[k] === v ? "primary" : ""}" style="margin:3px">${t}</button>`;
    q("[data-side]").innerHTML = `<p style="font-weight:800;margin:0 0 6px">Type</p>${btn("t", "1", "Positive")}${btn("t", "-1", "Negative")}${btn("t", "0", "None")}
      <p style="font-weight:800;margin:12px 0 6px">Strength</p>${btn("s", "1", "Strong")}${btn("s", "0", "Weak")}<span class="small muted" style="display:block">(skip it for no correlation)</span>
      <div style="margin-top:12px"><button type="button" class="primary" data-chk>Check</button> <button type="button" data-next>Next graph</button></div><p data-fb style="font-weight:800;min-height:24px;margin-top:8px"></p>`;
    host.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { G.pick[b.dataset.k] = b.dataset.v; const fb = q("[data-fb]").textContent; draw(); q("[data-fb]").textContent = fb; }));
    q("[data-chk]").onclick = () => { const t = G.pick.t, s = G.pick.s; if (t === undefined) return (q("[data-fb]").textContent = "Pick a type first.");
      const ok = +t === G.dir && (G.dir === 0 || (s !== undefined && (s === "1") === G.strong)); if (!G.done) { tries++; if (ok) right++; G.done = true; }
      draw(); q("[data-fb]").innerHTML = ok ? `<span style="color:var(--teal)">✓ Yes: ${NAMEC(G.dir, G.strong)}.</span>` : `<span style="color:var(--coral)">Not quite: it's ${NAMEC(G.dir, G.strong)}.</span>`; };
    q("[data-next]").onclick = () => { G = null; draw(); };
  }
  host.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { mode = b.dataset.m; draw(); }));
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  correlation: (t) => { const k = Math.floor(t / 1.6) % 3, R = SEEDR(5 + k); return { spec: ONEG(PANEL(" ", [1, -1, 0][k], true, R).pts), cap: ["<b>Positive</b>: both go up together", "<b>Negative</b>: one goes up, the other down", "<b>No</b> correlation: no pattern"][k] }; },
  trend: (t) => { const R = SEEDR(9), P = PANEL(" ", 1, false, R), n = 1 + (Math.floor(t / 0.5) % 11); return { spec: ONEG(P.pts.slice(0, n)), cap: "Overall, the crosses <b>rise</b>: that's the trend" }; },
  outlier: (t) => { const R = SEEDR(4), P = PANEL(" ", 1, true, R), on = Math.floor(t / 1.2) % 2; P.pts[6] = [P.pts[6][0], 1]; return { spec: ONEG(P.pts, { hl: on ? [6] : [] }), cap: on ? "The ringed cross doesn't fit: an <b>outlier</b>" : "Which cross doesn't fit the pattern?" }; },
  "scatter graph": (t) => { const R = SEEDR(3), P = PANEL(" ", -1, true, R), k = Math.floor(t / 0.9) % 10; return { spec: ONEG(P.pts, { hl: [k] }), cap: "Each cross is one person or object" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  corrturn: (t) => { const k = Math.floor(t / 1.6) % 3; return { spec: ONEG(PANEL(" ", [1, 0, -1][k], true, SEEDR(11 + k)).pts), step: ["positive", "none", "negative"][k], cap: ["Rising: <b>positive</b>", "No pattern: <b>no correlation</b>", "Falling: <b>negative</b>"][k] }; },
  strength: (t) => { const k = Math.floor(t / 0.9) % 6, sp = [0.15, 0.4, 0.7, 1.0, 1.4, 1.8][k]; return { spec: ONEG(U10CORR(1, sp, 12, SEEDR(21))), step: k < 3 ? "strong" : "weak", cap: k < 3 ? "Close to a line: <b>strong</b>" : "Spread out: <b>weak</b>" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const POS = [["hours revising", "test score"], ["temperature", "ice creams sold"], ["height", "arm span"], ["age of a tree", "its height"], ["hours of practice", "goals scored"]];
  const NEG = [["temperature", "hot chocolates sold"], ["age of a car", "its price"], ["hours of TV", "test score"], ["temperature", "coats sold"], ["distance from school", "minutes early"]];
  const NONE = [["shoe size", "maths test score"], ["house number", "height"], ["birthday month", "test score"], ["hair length", "running speed"]];
  function make(slot, seed) {
    const R = SEEDR(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label });
    const L6 = ["A", "B", "C", "D", "E", "F"], six = (kinds) => SCATS(kinds.map(([d, s], i) => PANEL(L6[i], d, s, R)), { cols: 3 });
    const shuf = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const ctx = () => { const k = int(0, 2), p = pick([POS, NEG, NONE][k]); return { k, p, v: ["Positive", "Negative", "None"][k] }; };
    const G = {
      "0-green-0": () => { const n = int(1, 4), kinds = shuf([...Array(n)].map(() => [1, R() < 0.5]).concat([...Array(6 - n)].map(() => [pick([-1, 0]), R() < 0.5]))); return { q: "Use graphs A to F. How many of them show positive correlation?", a: `${n}`, parts: [N(n, "Graphs")], graph: six(kinds) }; },
      "0-green-1": () => { const d = pick([1, -1, 0]); return { q: "Use the graph. From left to right, do the crosses tend to go up, go down, or neither?", a: ["Up", "Down", "Neither"][[1, -1, 0].indexOf(d)], parts: [C(["Up", "Down", "Neither"], [1, -1, 0].indexOf(d), "Crosses")], graph: ONEG(PANEL(" ", d, R() < 0.6, R).pts) }; },
      "0-green-2": () => { const d = pick([1, -1, 0]); return { q: "Use the graph. What type of correlation does it show?", a: ["Positive", "Negative", "None"][[1, -1, 0].indexOf(d)], parts: [C(["Positive", "Negative", "None"], [1, -1, 0].indexOf(d), "Correlation")], graph: ONEG(PANEL(" ", d, R() < 0.6, R).pts) }; },
      "0-yellow-0": () => { const c = ctx(); return { q: `What type of correlation would you expect between ${c.p[0]} and ${c.p[1]}?`, a: c.v, parts: [C(["Positive", "Negative", "None"], c.k, "Correlation")] }; },
      "0-yellow-1": () => { const n = int(1, 3), kinds = shuf([...Array(n)].map(() => [0, true]).concat([...Array(6 - n)].map(() => [pick([1, -1]), R() < 0.5]))); return { q: "Use graphs A to F. How many of them show no correlation?", a: `${n}`, parts: [N(n, "Graphs")], graph: six(kinds) }; },
      "0-yellow-2": () => { const neg = R() < 0.5, p = pick(neg ? NEG : POS), w = neg ? "down" : "up", o = shuf([[`As ${p[0]} goes up, ${p[1]} tends to go ${w}.`, 1], [`As ${p[0]} goes up, ${p[1]} always goes ${w}.`, 0], [`As ${p[0]} goes up, ${p[1]} tends to go ${neg ? "up" : "down"}.`, 0]]), L3 = ["A", "B", "C"];
        return { q: `A scatter graph of ${p[0]} and ${p[1]} shows ${neg ? "negative" : "positive"} correlation. Which sentence describes it best? ${o.map((x, i) => `${L3[i]}: ${x[0]}`).join(" ")}`, a: L3[o.findIndex((x) => x[1])], parts: [C(L3, o.findIndex((x) => x[1]), "Best sentence")] }; },
      "0-red-0": () => { const p = pick(NONE); return { q: `What type of correlation would you expect between ${p[0]} and ${p[1]}?`, a: "None", parts: [C([`None: ${p[0]} doesn't affect ${p[1]}`, "Positive: both go up", "Negative: one goes up, one down"], 0, "Correlation")] }; },
      "0-red-1": () => { const p = pick(POS), who = pick(["Ali", "Mia", "Raj", "Zoe"]); return { q: `A graph of ${p[0]} and ${p[1]} shows positive correlation. ${who} has a higher ${p[0]} than Ben. Must ${who} have a higher ${p[1]}?`, a: "No: it's a tendency, not a rule", parts: [C(["Yes: positive correlation means higher", "No: it's a tendency, not a rule"], 1, "Must they?")] }; },
      "0-red-2": () => { const sA = R() < 0.5; return { q: "Graphs A and B both show positive correlation. In which one are the crosses closer to a straight line?", a: sA ? "A" : "B", parts: [C(["A", "B"], sA ? 0 : 1, "Closer")], graph: SCATS([PANEL("A", 1, sA, R), PANEL("B", 1, !sA, R)], { cols: 2 }) }; },
      "1-green-0": () => { const n = int(1, 4), kinds = shuf([...Array(n)].map(() => [pick([1, -1]), true]).concat([...Array(6 - n)].map(() => [pick([1, -1]), false]))); return { q: "Use graphs A to F. How many of them show strong correlation?", a: `${n}`, parts: [N(n, "Graphs")], graph: six(kinds) }; },
      "1-green-1": () => { const s = R() < 0.5; return { q: "Use the graph. Are the crosses close to a straight line, or spread out?", a: s ? "Close to a line" : "Spread out", parts: [C(["Close to a line", "Spread out"], s ? 0 : 1, "Crosses")], graph: ONEG(PANEL(" ", pick([1, -1]), s, R).pts) }; },
      "1-green-2": () => { const s = R() < 0.5; return { q: "Use the graph. Is the correlation strong or weak?", a: s ? "Strong" : "Weak", parts: [C(["Strong", "Weak"], s ? 0 : 1, "Strength")], graph: ONEG(PANEL(" ", pick([1, -1]), s, R).pts) }; },
      "1-yellow-0": () => { const m = int(2, 3), c = int(0, 4), n = 7, k = int(2, 5), P = []; for (let x = 1; x <= n; x++) P.push([x, x === k ? c + m * x - int(6, 9) : c + m * x + int(-1, 1)]); if (P[k - 1][1] < 0) P[k - 1][1] = c + m * k + int(6, 9);
        return { q: `A scatter graph has crosses at ${P.map((p) => `(${p[0]}, ${p[1]})`).join(", ")}. Which cross is the outlier? Give its x value.`, a: `${k}`, parts: [N(k, "x value")] }; },
      "1-yellow-1": () => { const d = pick([1, -1]), s = R() < 0.5, o = shuf([NAMEC(d, s), NAMEC(d, !s), NAMEC(-d, s)]), L3 = ["A", "B", "C"]; return { q: `Use the graph. Which describes it fully? ${o.map((x, i) => `${L3[i]}: ${x}.`).join(" ")}`, a: L3[o.indexOf(NAMEC(d, s))], parts: [C(L3, o.indexOf(NAMEC(d, s)), "Description")], graph: ONEG(PANEL(" ", d, s, R).pts) }; },
      "1-yellow-2": () => { const kinds = shuf([[-1, false], [1, true], [-1, true], [1, false], [0, true], [pick([1, -1]), true]]), i = kinds.findIndex(([d, s]) => d === -1 && !s); return { q: "Use graphs A to F. Which graph shows weak negative correlation?", a: L6[i], parts: [C(L6, i, "Graph")], graph: six(kinds) }; },
      "1-red-0": () => { const p = pick(POS), who = pick(["Mo", "Ella", "Sam", "Isla"]); return { q: `${who} says: 'The correlation between ${p[0]} and ${p[1]} is strong, so every pair follows the pattern exactly.' Is ${who} right?`, a: "No: strong means close to a line, not that every pair fits", parts: [C(["Yes: strong means every pair fits", "No: strong means close to a line, not that every pair fits"], 1, "Right?")] }; },
      "1-red-1": () => { const flip = R() < 0.5, o = flip ? ["A strong negative correlation", "A weak positive correlation"] : ["A weak positive correlation", "A strong negative correlation"]; return { q: `Which shows the closer link between two variables: ${o[0].toLowerCase()} or ${o[1].toLowerCase()}?`, a: "A strong negative correlation", parts: [C(o, o.indexOf("A strong negative correlation"), "Closer link")] }; },
      "1-red-2": () => { const m = int(2, 4), xs = [1, 2, 3, 4, 5], P = xs.map((x) => [x, +(m * x + (R() - 0.5) * 0.6).toFixed(1)]), X = int(7, 9), v = m * X;
        return { q: `Crosses lie close to the line y = ${m}x: ${P.map((p) => `(${p[0]}, ${p[1]})`).join(", ")}. If the pattern carries on, roughly what y would you expect at x = ${X}?`, a: `About ${v}`, parts: [N(v, "y", { alt: [v - 1, v - 0.5, v + 0.5, v + 1] })] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Positive: the crosses rise from left to right.", look: [/positive/] },
    "0-green-1": { how: 0, t: "Follow the crosses from left to right.", look: [/left to right/] },
    "0-green-2": { how: 0, t: "Up: positive. Down: negative. No pattern: none.", look: [/type/] },
    "0-yellow-0": { how: 1, t: "Imagine the first one going up. What does the second tend to do?", look: [/between/] },
    "0-yellow-1": { how: 0, t: "No correlation: no pattern at all.", look: [/no correlation/] },
    "0-yellow-2": { how: 2, t: "Look for 'tends to', and the right direction.", look: [/sentence/] },
    "0-red-0": { how: 1, t: "Does one really affect the other?", look: [/between/] },
    "0-red-1": { how: 2, t: "Correlation describes a tendency.", look: [/Must/] },
    "0-red-2": { how: 0, t: "Imagine a line through each graph.", look: [/straight line/] },
    "1-green-0": { how: 0, t: "Strong: close to a straight line.", look: [/strong/] },
    "1-green-1": { how: 0, t: "Imagine a line through the middle.", look: [/straight line/] },
    "1-green-2": { how: 0, t: "Close to a line: strong. Spread out: weak.", look: [/strong or weak/] },
    "1-yellow-0": { how: 1, t: "Find the pattern in the other crosses, then the one that breaks it.", look: [/outlier/] },
    "1-yellow-1": { how: 2, t: "Strength first, then type.", look: [/fully/] },
    "1-yellow-2": { how: 0, t: "Falling, but spread out.", look: [/weak negative/] },
    "1-red-0": { how: 0, t: "Strong is about closeness to a line.", look: [/strong/] },
    "1-red-1": { how: 0, t: "Strength and type are separate.", look: [/closer link/] },
    "1-red-2": { how: 2, t: "Follow the line: y is about the multiplier × x.", look: [/line/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Correlation spotter", intro: "A new question every time. Pick your level.", visLabel: "Show the graphs",
  note: "Easy: count a type. Medium: count strong ones. Hard: find the outlier from coordinates.",
  make(level) {
    const R = SEEDR(Math.floor(Math.random() * 1e9)), L6 = ["A", "B", "C", "D", "E", "F"];
    if (level === "hard") { const m = 2 + Math.floor(R() * 4), c = Math.floor(R() * 6), k = 2 + Math.floor(R() * 5), d = (6 + Math.floor(R() * 6)) * (R() < 0.5 ? 1 : -1), P = []; for (let x = 1; x <= 8; x++) P.push([x, x === k ? Math.max(0, m * x + c + d) : m * x + c]); return { q: `Crosses at ${P.map((p) => `(${p[0]}, ${p[1]})`).join(", ")}. One is an outlier. What is its x value?`, ans: k, work: `The others go up by ${m} each time. (${k}, ${P[k - 1][1]}) is far ${d > 0 ? "above" : "below"} the pattern.` }; }
    const kinds = L6.map(() => [[1, -1, 0][Math.floor(R() * 3)], R() < 0.5]), spec = SCATS(kinds.map(([d, s], i) => PANEL(L6[i], d, s, R)), { cols: 3 });
    if (level === "easy") { const t = [1, -1][Math.floor(R() * 2)], n = kinds.filter(([d]) => d === t).length; return { q: `Show the graphs. How many of A to F show ${t > 0 ? "positive" : "negative"} correlation?`, ans: n, spec, work: `${kinds.map(([d], i) => (d === t ? L6[i] : "")).filter(Boolean).join(", ") || "None of them"}: ${n}.` }; }
    const n = kinds.filter(([d, s]) => d && s).length; return { q: "Show the graphs. How many of A to F show strong correlation (positive or negative)?", ans: n, spec, work: `Strong ones: ${kinds.map(([d, s], i) => (d && s ? L6[i] : "")).filter(Boolean).join(", ") || "none"}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
// Each Part's green and yellow questions about "graphs A to F" or "graph C/B/D" use the shared panel: show it under them in the student view
U10ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["0-yellow-1", 0], ["0-red-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1], ["1-yellow-1", 1], ["1-yellow-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice graphs", sub: "Graph 1: six scatter graphs, A to F. Graph 2: eight students' phone use and sleep.", items: [
  { label: "Graph 1", spec: SCATS([PANEL("A", -1, false, SEEDR(71)), PANEL("B", 1, true, SEEDR(72)), PANEL("C", 0, true, SEEDR(73)), PANEL("D", -1, true, SEEDR(74)), PANEL("E", 1, false, SEEDR(75)), PANEL("F", 1, true, SEEDR(76))], { cols: 3 }) },
  { label: "Graph 2", spec: SC([[0.5, 10.5], [1, 10], [1.5, 9.5], [2, 5], [2.5, 9], [3, 9], [4, 8.5], [4.5, 8], [5, 7.5], [6, 7]], { xt: "Phone use (hours a day)", yt: "Sleep (hours)", xmin: 0, xmax: 8, ymin: 0, ymax: 12, xstep: 1, ystep: 2, minor: { y: 4 } }) }] };

// ---------- Build it up: describing correlation fully ----------
const BUILDUP = (() => {
  const CTX = [["temperature", "ice creams sold", 1], ["age of a car", "price", -1], ["hours revising", "test score", 1], ["hours of TV", "test score", -1], ["exercise", "resting heart rate", -1], ["height", "arm span", 1]];
  const mix = () => { const R = SEEDR(Math.floor(Math.random() * 1e9)), c = CTX[Math.floor(R() * CTX.length)], strong = R() < 0.5; return { c, strong, spec: ONEG(PANEL(" ", c[2], strong, R, 12).pts, { xt: c[0], yt: c[1] }) }; };
  const s1 = (M) => ({ kind: "pick", label: "Type", options: [{ t: "Positive", v: "1" }, { t: "Negative", v: "-1" }, { t: "None", v: "0" }], ans: String(M.c[2]), why: () => (M.c[2] > 0 ? "The crosses rise from left to right" : "The crosses fall from left to right"), hint: "read left to right" });
  const s2 = (M) => ({ kind: "pick", label: "Strength", options: [{ t: "Strong", v: "s" }, { t: "Weak", v: "w" }], ans: M.strong ? "s" : "w", why: () => (M.strong ? "Close to a straight line" : "Spread out around the trend"), hint: "close to a line?" });
  const s3 = (M) => { const up = M.c[2] > 0; return { kind: "pick", label: "In context", options: [{ t: `As ${M.c[0]} goes up, ${M.c[1]} tends to go up`, v: "u" }, { t: `As ${M.c[0]} goes up, ${M.c[1]} tends to go down`, v: "d" }, { t: `As ${M.c[0]} goes up, ${M.c[1]} always goes ${up ? "up" : "down"}`, v: "a" }], ans: up ? "u" : "d", why: () => "Tends to: it's a pattern, not a rule", hint: "which way, and 'tends to'" }; };
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `This graph shows ${M.c[0]} (across) and ${M.c[1]} (up). Describe the correlation fully.`, spec: M.spec, steps: steps(M) }; } });
  const cards = [card("Type", "New: positive, negative or none?", (M) => [s1(M)]), card("Strength", "New: strong or weak?", (M) => [s1(M), s2(M)]), card("In context", "New: say it in words.", (M) => [s1(M), s2(M), s3(M)])];
  return { 1: { title: "describing correlation", intro: "One step at a time. Each card adds one more step to the ones before.", cards } };
})();

const DRAWQ = false;
