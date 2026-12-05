// U7-L6 Distance-time graphs: lesson-specific interactive code
const r1d = (x) => Math.round(x * 10) / 10;
const hrs = (x) => (Number.isInteger(x) ? `${x}` : `${x}`);
const JG = (pts, o = {}) => RLG([0, Math.max(...pts.map((p) => p[0])) + 1, 0.5], niceAxis(Math.max(...pts.map((p) => p[1])), 6), o.xt || "Time (hours)", o.yt || "Distance (km)", { lines: [LN(pts)], xl: 1, ...o });

// ---------- explorer: the journey builder ----------
function mountExplorer(host) {
  const v = { s1: 30, t1: 1, s2: 0, t2: 0.5, s3: 30, t3: 1 };
  const ctl = [["s1", "Part 1: km/h", "accent1", 0, 60, 5], ["t1", "hours", "accent1", 0, 3, 0.5], ["s2", "Part 2: km/h", "accent3", 0, 60, 5], ["t2", "hours", "accent3", 0, 3, 0.5], ["s3", "Part 3: km/h", "accent4", 0, 60, 5], ["t3", "hours", "accent4", 0, 3, 0.5]];
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${ctl.map(([id, n, c]) => `<div class="u6x-ctl"><b style="color:${COL[c]};min-width:auto">${n}</b><button type="button" data-d="${id}:-1" aria-label="less">−</button><span data-n="${id}"></span><button type="button" data-d="${id}:1" aria-label="more">+</button></div>`).join("")}</div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,380px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Total distance</b><span data-d1></span></div><div class="u6pw"><b>Total time</b><span data-t></span></div><div class="u6pp"><b>Average speed</b><span data-a></span></div><div class="u6pw"><b>Mean of the speeds</b><span data-m></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    host.querySelectorAll("[data-n]").forEach((e) => (e.textContent = v[e.dataset.n]));
    const parts = [[v.s1, v.t1], [v.s2, v.t2], [v.s3, v.t3]], P = [[0, 0]], lines = [], cols = ["accent1", "accent3", "accent4"];
    parts.forEach(([s, t], i) => { if (t <= 0) return; const [x, y] = P[P.length - 1]; P.push([x + t, y + s * t]); lines.push(LN([[x, y], [x + t, y + s * t]], cols[i])); });
    const [T, D] = P[P.length - 1], used = parts.filter(([, t]) => t > 0), mean = used.length ? used.reduce((a, [s]) => a + s, 0) / used.length : 0;
    q("[data-g]").innerHTML = graph(RLG([0, Math.max(2, Math.ceil(T)), 0.5], niceAxis(Math.max(10, D), 6), "Time (hours)", "Distance (km)", { lines: lines.concat(T > 0 ? [{ ...LN([[0, 0], [T, D]], "#9AA3B8"), dash: true }] : []), dots: P.map(([x, y]) => DT(x, y)), xl: 1 }), 380);
    q("[data-d1]").textContent = `${r1d(D)} km`; q("[data-t]").textContent = `${T} h`; q("[data-a]").textContent = T ? `${r1d(D / T)} km/h` : "–"; q("[data-m]").textContent = used.length ? `${r1d(mean)} km/h` : "–";
    q("[data-why]").innerHTML = T ? `Average speed = ${r1d(D)} km ÷ ${T} hours = <b>${r1d(D / T)} km/h</b>: the gradient of the dashed line from start to end. ${Math.abs(mean - D / T) < 0.05 ? "Here it equals the mean of the speeds, because every part lasts the same time." : `The mean of the speeds is ${r1d(mean)} km/h, which is <b>different</b>: parts that last longer count for more.`}` : "Give at least one part some time.";
  }
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, d] = bt.dataset.d.split(":"), c = ctl.find((x) => x[0] === id); v[id] = Math.min(c[4], Math.max(c[3], Math.round((v[id] + d * c[5]) * 10) / 10)); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const TRIPP = [[0, 0], [1, 30], [1.5, 30], [3, 60]];
const tripG = (o) => RLG([0, 3.5, 0.5], [0, 70, 10], "Time (hours)", "Distance (km)", { xl: 1, ...o });
const KWVIZ = {
  "distance-time graph": (t) => { const x = (t * 0.7) % 3.5, tt = Math.min(3, x), y = tt <= 1 ? 30 * tt : tt <= 1.5 ? 30 : 30 + 20 * (tt - 1.5); return { spec: tripG({ lines: [LN(TRIPP.filter(([a]) => a < tt).concat([[tt, y]]))], dots: [DT(tt, y)] }), cap: `After ${tt.toFixed(1)} hours: <b>${y.toFixed(0)} km</b> from home` }; },
  stationary: (t) => ({ spec: tripG({ lines: [LN(TRIPP, "#C9D0E0"), LN([[1, 30], [1.5, 30]], "accent1")] }), cap: "Flat: <b>stationary</b> for half an hour" }),
  "average speed": (t) => ({ spec: tripG({ lines: [LN(TRIPP), { ...LN([[0, 0], [3, 60]], "accent1"), dash: true }] }), cap: "60 km ÷ 3 hours = <b>20 km/h</b> on average" }),
  gradient: (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: tripG({ lines: [LN(TRIPP, "#C9D0E0"), LN(k ? [[1.5, 30], [3, 60]] : [[0, 0], [1, 30]], "accent1")] }), cap: k ? "Less steep: <b>20 km/h</b>" : "Steeper: <b>30 km/h</b>" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  journey: (t) => { const x = (t * 0.7) % 3.5, tt = Math.min(3, x), y = tt <= 1 ? 30 * tt : tt <= 1.5 ? 30 : 30 + 20 * (tt - 1.5); return { spec: tripG({ lines: [LN(TRIPP.filter(([a]) => a < tt).concat([[tt, y]]))], dots: [DT(tt, y)] }), step: `${y.toFixed(0)} km`, cap: tt <= 1 ? "30 km/h: <b>steep</b>" : tt <= 1.5 ? "Stopped: <b>flat</b>" : "20 km/h: <b>less steep</b>" }; },
  average: (t) => ({ spec: tripG({ lines: [LN(TRIPP), { ...LN([[0, 0], [3, 60]], "accent1"), dash: true }] }), step: "20 km/h", cap: "Total distance ÷ total time: <b>60 ÷ 3</b>" }),
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const ST = ["Stopped", "Moving slowly", "Going back"], OR = ["First", "Second", "Third"];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const nm = pick(["Sam", "Mia", "Ali", "Ana", "Kai", "Zara"]);
    const G = {
      "0-green-0": () => { const s1 = int(2, 8) * 5, t1 = int(1, 3), w = pick([0.5, 1]), s2 = int(2, 8) * 5, t2 = int(1, 2), d1 = s1 * t1, P = [[0, 0], [t1, d1], [t1 + w, d1], [t1 + w + t2, d1 + s2 * t2]]; return { q: `Look at the graph. How far from the start is the traveller after ${t1} hour${t1 > 1 ? "s" : ""}?`, a: `${d1} km`, parts: [{ t: "num", v: d1, label: "Distance (km)" }], graph: JG(P, { dots: P.slice(1).map(([x, y]) => DT(x, y)) }) }; },
      "0-green-1": () => { const s = int(2, 12) * 5, t = int(2, 4); return { q: `A distance-time graph goes from (0, 0) to (${t}, ${s * t}), in hours and km. What is the speed?`, a: `${s * t} ÷ ${t} = ${s} km/h`, parts: [{ t: "num", v: s, label: "Speed (km/h)" }] }; },
      "0-green-2": () => { const a = int(1, 3), w = pick([0.5, 1, 1.5, 2]), d = int(2, 9) * 10; return { q: `A section is flat from (${a}, ${d}) to (${a + w}, ${d}), in hours and km. What is happening, and for how many hours?`, a: `Stopped, for ${w} hour${w === 1 ? "" : "s"}`, parts: [{ t: "choice", opts: ST, v: 0, label: "Happening" }, { t: "num", v: w, label: "Hours" }] }; },
      "0-yellow-0": () => { const s1 = int(6, 20), t1 = int(1, 3), w = int(1, 2), d2 = int(5, 30), t2 = int(1, 2); return { q: `${nm} cycles at ${s1} km/h for ${t1} hour${t1 > 1 ? "s" : ""}, rests for ${w} hour${w > 1 ? "s" : ""}, then rides ${d2} km in ${t2} hour${t2 > 1 ? "s" : ""}. The corners of the graph are (${t1}, ?), (?, ${s1 * t1}) and (${t1 + w + t2}, ?). Find the missing numbers.`, a: `(${t1}, ${s1 * t1}), (${t1 + w}, ${s1 * t1}), (${t1 + w + t2}, ${s1 * t1 + d2})`, parts: [{ t: "num", v: s1 * t1, label: `(${t1}, ?)` }, { t: "num", v: t1 + w, label: `(?, ${s1 * t1})` }, { t: "num", v: s1 * t1 + d2, label: `(${t1 + w + t2}, ?)` }] }; },
      "0-yellow-1": () => { const s1 = int(2, 8) * 5, t1 = int(1, 3), w = int(1, 2), s2 = int(2, 8) * 5, t2 = int(1, 2), d1 = s1 * t1; return { q: `A journey goes (0, 0) → (${t1}, ${d1}) → (${t1 + w}, ${d1}) → (${t1 + w + t2}, ${d1 + s2 * t2}), in hours and km. Find the speed of each moving section.`, a: `${s1} km/h and ${s2} km/h`, parts: [{ t: "num", v: s1, label: "First (km/h)" }, { t: "num", v: s2, label: "Last (km/h)" }] }; },
      "0-yellow-2": () => { let s; do { s = [int(2, 6) * 5, int(2, 6) * 5, int(2, 6) * 5]; } while (new Set(s).size < 3); const t = [1, int(1, 2), 1], P = [[0, 0]]; s.forEach((v, i) => { const [x, y] = P[P.length - 1]; P.push([x + t[i], y + v * t[i]]); }); const k = s.indexOf(Math.max(...s)); return { q: `A journey goes ${P.map(([x, y]) => `(${x}, ${y})`).join(" → ")}, in hours and km. Which section is fastest, and what is its speed?`, a: `Speeds ${s.join(", ")}: the ${OR[k].toLowerCase()}, ${s[k]} km/h`, parts: [{ t: "choice", opts: OR, v: k, label: "Fastest" }, { t: "num", v: s[k], label: "Speed (km/h)" }] }; },
      "0-red-0": () => { const m = pick([2, 3]), h = pick([1, 2]), a = int(2, 4) * 2, b = a * m, T = (m * h) / (m - 1); return { q: `Ana walks at ${a} km/h. ${h} hour${h > 1 ? "s" : ""} later, Ben cycles after her from the same place at ${b} km/h. How many hours after Ana set off does Ben catch up? How far from the start?`, a: `${T} hours, ${a * T} km`, parts: [{ t: "num", v: T, label: "Hours" }, { t: "num", v: a * T, label: "Distance (km)" }] }; },
      "0-red-1": () => { const m = pick([15, 20, 30, 40, 45]), s = pick([12, 24, 36, 48, 60]), d = (s * m) / 60; if (!Number.isInteger(d)) return G["0-red-1"](); return { q: `A distance-time graph goes from (0, 0) to (${m}, ${d}), with time in minutes and distance in km. What is the speed in km/h?`, a: `${d} km in ${m} minutes: ${s} km/h`, parts: [{ t: "num", v: s, label: "Speed (km/h)" }] }; },
      "0-red-2": () => { const s1 = int(4, 20) * 2, s2 = int(4, 20) * 2, a = 1.5 * s1, b = a + 1.5 * s2; return { q: `A journey goes (0, 0) → (1.5, ${a}) → (2, ${a}) → (3.5, ${b}), in hours and km. Find the speed of each moving section.`, a: `${s1} km/h and ${s2} km/h`, parts: [{ t: "num", v: s1, label: "First (km/h)" }, { t: "num", v: s2, label: "Last (km/h)" }] }; },
      "1-green-0": () => { const v = int(3, 12) * 5, t = int(2, 5); return { q: `A cyclist rides ${v * t} km in ${t} hours, including a stop. What is her average speed?`, a: `${v * t} ÷ ${t} = ${v} km/h`, parts: [{ t: "num", v, label: "Average speed (km/h)" }] }; },
      "1-green-1": () => { let P, D, T; do { const s1 = int(2, 8) * 5, t1 = int(1, 3), w = int(1, 2), s2 = int(2, 8) * 5, t2 = int(1, 2); P = [[0, 0], [t1, s1 * t1], [t1 + w, s1 * t1], [t1 + w + t2, s1 * t1 + s2 * t2]]; [T, D] = P[3]; } while (D % T); return { q: "Look at the graph. What is the total distance, the total time, and the average speed?", a: `${D} km, ${T} hours, ${D / T} km/h`, parts: [{ t: "num", v: D, label: "Distance (km)" }, { t: "num", v: T, label: "Time (hours)" }, { t: "num", v: D / T, label: "Average (km/h)" }], graph: JG(P, { dots: P.slice(1).map(([x, y]) => DT(x, y, `(${x}, ${y})`, "accent1", { dx: -1.8 })) }) }; },
      "1-green-2": () => { let a, b; do { a = int(2, 9) * 5; b = int(2, 9) * 5; } while ((a + b) % 2 || a === b); return { q: `A bus travels ${a} km in the first hour and ${b} km in the second hour. What is its average speed?`, a: `${a + b} ÷ 2 = ${(a + b) / 2} km/h`, parts: [{ t: "num", v: (a + b) / 2, label: "Average speed (km/h)" }] }; },
      "1-yellow-0": () => { let d, s1, s2, t1, t2; do { d = pick([20, 30, 40, 60, 80, 120]); s1 = pick([10, 15, 20, 30, 40, 60]); s2 = pick([10, 15, 20, 30, 40, 60]); t1 = d / s1; t2 = d / s2; } while (s1 === s2 || !Number.isInteger(t1) || !Number.isInteger(t2) || (2 * d) % (t1 + t2)); return { q: `A car goes ${d} km at ${s1} km/h, then ${d} km at ${s2} km/h. How many hours does each part take? What is its average speed?`, a: `${t1} and ${t2} hours: ${2 * d} ÷ ${t1 + t2} = ${(2 * d) / (t1 + t2)} km/h`, parts: [{ t: "num", v: t1, label: "First part (h)" }, { t: "num", v: t2, label: "Second part (h)" }, { t: "num", v: (2 * d) / (t1 + t2), label: "Average (km/h)" }] }; },
      "1-yellow-1": () => { const m1 = pick([20, 25, 30, 35, 40]), a = int(4, 15), b = int(3, 12); return { q: `${nm} runs ${a} km in ${m1} minutes, then ${b} km in ${60 - m1} minutes. What is the average speed in km/h?`, a: `${a + b} km in 1 hour: ${a + b} km/h`, parts: [{ t: "num", v: a + b, label: "Average (km/h)" }] }; },
      "1-yellow-2": () => { const v = int(8, 15), d1 = v + pick([-3, -2, 2, 3, 4]); return { q: `A runner averages ${v} km/h for 2 hours. She ran ${d1} km in the first hour. How far did she run in the second hour?`, a: `${2 * v} − ${d1} = ${2 * v - d1} km`, parts: [{ t: "num", v: 2 * v - d1, label: "Distance (km)" }] }; },
      "1-red-0": () => { let d1, d2, s1, s2; do { d1 = pick([20, 30, 40, 60]); d2 = pick([20, 30, 40, 60, 90]); s1 = pick([10, 15, 20, 30]); s2 = pick([10, 15, 20, 30, 45]); } while (s1 === s2 || d1 % s1 || d2 % s2 || (d1 + d2) % (d1 / s1 + d2 / s2)); const T = d1 / s1 + d2 / s2; return { q: `${nm} cycles ${d1} km at ${s1} km/h, then ${d2} km at ${s2} km/h. What is the average speed?`, a: `${d1 / s1} h + ${d2 / s2} h = ${T} h: ${d1 + d2} ÷ ${T} = ${(d1 + d2) / T} km/h`, parts: [{ t: "num", v: (d1 + d2) / T, label: "Average (km/h)" }] }; },
      "1-red-1": () => { const T = pick([3, 4, 5]), T1 = T - 1, v = int(6, 12) * 10, v1 = v + pick([10, 20]), last = v * T - v1 * T1; if (last <= 0) return G["1-red-1"](); return { q: `A train averages ${v} km/h over ${T} hours. In the first ${T1} hours it averaged ${v1} km/h. What was its average speed in the last hour?`, a: `${v * T} − ${v1 * T1} = ${last} km/h`, parts: [{ t: "num", v: last, label: "Speed (km/h)" }] }; },
      "1-red-2": () => { let D, A, s, rest; do { D = pick([8, 10, 12, 16, 20, 24]); A = pick([4, 5, 6, 8, 10]); s = pick([3, 4, 5, 6, 8]); const left = D / A - D / 2 / s; rest = left > 0 ? D / 2 / left : -1; } while (!(rest > 0 && Number.isInteger(rest) && rest <= 30 && Number.isInteger(D / A * 2) && s < A)); return { q: `A walk is ${D} km. ${nm} wants to average ${A} km/h. The first ${D / 2} km is at ${s} km/h. What speed must the rest be at?`, a: `${D / A} hours in all, ${D / 2 / s} used: ${rest} km/h`, parts: [{ t: "num", v: rest, label: "Speed (km/h)" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Go up from the time to the line, then across.", look: [/after \d+ hour/] },
    "0-green-1": { how: 0, t: "Speed = distance ÷ time.", look: [/goes from/] },
    "0-green-2": { how: 0, t: "Flat means the distance doesn't change.", look: [/flat/] },
    "0-yellow-0": { how: 1, t: "Speed × time for the first corner. A rest keeps the same distance.", look: [/cycles at/] },
    "0-yellow-1": { how: 0, t: "For each moving section: change in distance ÷ change in time.", look: [/→/] },
    "0-yellow-2": { how: 0, t: "Find each section's speed and compare.", look: [/→/] },
    "0-red-0": { how: 2, t: "When has Ben gone as far as Ana? Try each half hour.", look: [/later/] },
    "0-red-1": { how: 0, t: "How far would it go in 60 minutes?", look: [/minutes/] },
    "0-red-2": { how: 0, t: "Each moving section lasts 1.5 hours.", look: [/→/] },
    "1-green-0": { how: 0, t: "Total distance ÷ total time, stops included.", look: [/including a stop/] },
    "1-green-1": { how: 0, t: "Read the last point: that's the total distance and total time.", look: [/total/] },
    "1-green-2": { how: 0, t: "Add the distances, then divide by 2 hours.", look: [/first hour/] },
    "1-yellow-0": { how: 1, t: "Time = distance ÷ speed for each part. Then total ÷ total.", look: [/km at/] },
    "1-yellow-1": { how: 2, t: "Add the distances and the times.", look: [/minutes/] },
    "1-yellow-2": { how: 0, t: "Total distance = average × time.", look: [/averages/] },
    "1-red-0": { how: 1, t: "Find the time for each part first.", look: [/km at/] },
    "1-red-1": { how: 0, t: "Total distance = average × time, for the whole trip and for the first part.", look: [/averages/] },
    "1-red-2": { how: 1, t: "How long can the whole walk take? How much of that is used?", look: [/average/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Journey generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: the speed of one section. Medium: the average speed of a journey with a stop. Hard: two parts at different speeds.",
  make(level) {
    const R = U7.R, P = U7.pick;
    if (level === "easy") { const t1 = R(1, 3), s = R(2, 10) * 5, x0 = R(0, 2), y0 = R(0, 5) * 10; return { q: `A section goes from (${x0}, ${y0}) to (${x0 + t1}, ${y0 + s * t1}), in hours and km. What is its speed in km/h?`, ans: s, work: `${s * t1} ÷ ${t1} = ${s}.` }; }
    if (level === "medium") { let s1, t1, w, s2, t2, D, T; do { s1 = R(2, 10) * 5; t1 = R(1, 3); w = R(1, 2); s2 = R(2, 10) * 5; t2 = R(1, 3); D = s1 * t1 + s2 * t2; T = t1 + w + t2; } while (D % T); return { q: `A journey: ${s1} km/h for ${t1} h, a ${w}-hour stop, then ${s2} km/h for ${t2} h. What is the average speed in km/h?`, ans: D / T, work: `${D} km in ${T} hours: ${D / T} km/h.` }; }
    let d1, d2, s1, s2; do { d1 = P([20, 30, 40, 60]); d2 = P([20, 30, 40, 60, 90]); s1 = P([10, 15, 20, 30]); s2 = P([10, 15, 20, 30, 45]); } while (s1 === s2 || d1 % s1 || d2 % s2 || (d1 + d2) % (d1 / s1 + d2 / s2));
    const T = d1 / s1 + d2 / s2; return { q: `A cyclist rides ${d1} km at ${s1} km/h, then ${d2} km at ${s2} km/h. What is the average speed in km/h?`, ans: (d1 + d2) / T, work: `${d1 / s1} h + ${d2 / s2} h = ${T} h. ${d1 + d2} ÷ ${T} = ${(d1 + d2) / T}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 1 };
const PRACTICE_VIS = { title: "practice graph", sub: "Graph 1 is for Bronze 1–5, Silver 1 and 2, and Gold 1 and 2.", items: [{ label: "Graph 1: a journey", spec: RLG([0, 5, 0.5], [0, 70, 10], "Time (hours)", "Distance (km)", { lines: [LN([[0, 0], [1, 20], [2, 20], [4, 60]])], dots: [DT(1, 20, "(1, 20)", "accent1", { dx: -1.8 }), DT(2, 20, "(2, 20)", "accent1", { dx: 1.8, dy: 1.6 }), DT(4, 60, "(4, 60)", "accent1", { dx: -1.8 })], xl: 1, yl: 10 }) }] };

// ---------- Build it up: average speed of two parts ----------
const BUILDUP = (() => {
  const P = U7.pick;
  const mix = () => { let d1, d2, s1, s2; do { d1 = P([20, 30, 40, 60]); d2 = P([20, 30, 40, 60, 90]); s1 = P([10, 15, 20, 30]); s2 = P([10, 15, 20, 30, 45]); } while (s1 === s2 || d1 % s1 || d2 % s2 || (d1 + d2) % (d1 / s1 + d2 / s2)); return { d1, d2, s1, s2, t1: d1 / s1, t2: d2 / s2 }; };
  const pic = (M) => RLG([0, M.t1 + M.t2 + 1, 1], niceAxis(M.d1 + M.d2, 6), "Time (hours)", "Distance (km)", { lines: [LN([[0, 0], [M.t1, M.d1], [M.t1 + M.t2, M.d1 + M.d2]])] });
  const q = (M) => `A cyclist rides ${M.d1} km at ${M.s1} km/h, then ${M.d2} km at ${M.s2} km/h. What is her average speed?`;
  const a1 = (M) => ({ kind: "num", ans: M.t1, label: "Time for the first part: <b>distance ÷ speed</b> (h)", why: () => "Time = distance ÷ speed.", hint: `${M.d1} ÷ ${M.s1}` });
  const a2 = (M) => ({ kind: "num", ans: M.t2, label: "Time for the second part (h)", why: () => "Distance ÷ speed again.", hint: `${M.d2} ÷ ${M.s2}` });
  const a3 = (M) => ({ kind: "num", ans: M.d1 + M.d2, label: "Total distance (km)", why: () => "Add the distances.", hint: "Add." });
  const a4 = (M) => ({ kind: "num", ans: M.t1 + M.t2, label: "Total time (h)", why: () => "Add the times.", hint: "Add." });
  const a5 = (M) => ({ kind: "num", ans: (M.d1 + M.d2) / (M.t1 + M.t2), label: "Average speed: <b>total ÷ total</b> (km/h)", why: () => "Total distance ÷ total time.", hint: "Divide." });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Time for each part", "New: distance ÷ speed.", (M) => [a1(M), a2(M)]),
    card("The totals", "New: add them up.", (M) => [a1(M), a2(M), a3(M), a4(M)]),
    card("Average speed", "New: total ÷ total.", (M) => [a1(M), a2(M), a3(M), a4(M), a5(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "first time:", ans: M.t1, why: () => "Distance ÷ speed.", hint: "Divide." },
        { kind: "num", pre: "second time:", ans: M.t2, why: () => "Distance ÷ speed.", hint: "Divide." },
        { kind: "num", pre: "average speed:", ans: (M.d1 + M.d2) / (M.t1 + M.t2), why: () => "Total ÷ total.", hint: "Divide." }] }] }; } },
  ];
  return { 1: { title: "average speed of a two-part journey", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
