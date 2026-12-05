// U7-L8 Displacement-time graphs (2): lesson-specific interactive code
const r1d = (x) => Math.round(x * 10) / 10;
const DY = "Displacement (m)", DX = "Time (seconds)";
// a walk round a shape: corners from (0, 0); returns position after s metres
const polyWalk = (C) => { const segs = []; let tot = 0; for (let i = 0; i < C.length - 1; i++) { const [x0, y0] = C[i], [x1, y1] = C[i + 1], l = Math.hypot(x1 - x0, y1 - y0); segs.push([x0, y0, x1, y1, tot, l]); tot += l; } return { P: tot, at: (s) => { s = Math.max(0, Math.min(tot, s)); for (const [x0, y0, x1, y1, a, l] of segs) if (s <= a + l + 1e-9) { const f = (s - a) / l; return [x0 + f * (x1 - x0), y0 + f * (y1 - y0)]; } return C[C.length - 1]; }, C }; };
const rectW = (a, b) => polyWalk([[0, 0], [a, 0], [a, b], [0, b], [0, 0]]);
const triW = (s) => polyWalk([[0, 0], [s, 0], [s / 2, (s * Math.sqrt(3)) / 2], [0, 0]]);
const circW = (d) => { const r = d / 2, P = Math.PI * d; return { P, circle: r, at: (s) => { const t = (Math.max(0, Math.min(P, s)) / r); return [r * Math.sin(t), r - r * Math.cos(t)]; } }; };
const dispPts = (W, v = 1, n = 120) => Array.from({ length: n + 1 }, (_, i) => { const s = (W.P * i) / n, [x, y] = W.at(s); return [s / v, Math.hypot(x, y)]; });
const SHP = [["Square, 10 m", () => rectW(10, 10)], ["Rectangle, 6 m by 8 m", () => rectW(6, 8)], ["Triangle, 10 m sides", () => triW(10)], ["Circle, 10 m across", () => circW(10)]];

function shapeSVG(W, s, px = 170) {
  const pts = W.circle ? null : W.C, bb = W.circle ? [-W.circle, 0, W.circle, 2 * W.circle] : [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
  const pad = 14, sc = (px - 2 * pad) / Math.max(bb[2] - bb[0], bb[3] - bb[1]), X = (x) => pad + (x - bb[0]) * sc, Y = (y) => px - pad - (y - bb[1]) * sc, [wx, wy] = W.at(s);
  const shape = W.circle ? `<circle cx="${X(0)}" cy="${Y(W.circle)}" r="${W.circle * sc}" fill="#F4F7FC" stroke="#23264A" stroke-width="3"/>` : `<polygon points="${pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")}" fill="#F4F7FC" stroke="#23264A" stroke-width="3"/>`;
  return `<svg viewBox="0 0 ${px} ${px}" width="100%" style="max-width:${px}px;display:block;margin:auto" role="img" aria-label="Shape">${shape}<line x1="${X(0)}" y1="${Y(0)}" x2="${X(wx)}" y2="${Y(wy)}" stroke="${COL.accent3}" stroke-width="3" stroke-dasharray="7 5"/><circle cx="${X(0)}" cy="${Y(0)}" r="7" fill="${COL.accent1}"/><circle cx="${X(wx)}" cy="${Y(wy)}" r="8" fill="${COL.accent3}" stroke="#fff" stroke-width="2"/></svg>`;
}

// ---------- explorer: the walk around a shape ----------
function mountExplorer(host) {
  const v = { k: 0, t: 12, both: true }; let timer = null;
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${SHP.map(([n], i) => `<button type="button" data-k="${i}" style="font-weight:800">${n}</button>`).join("")}
    <div class="u6x-ctl"><b>Time (s)</b><button type="button" data-d="-1" aria-label="less">−</button><span data-n></span><button type="button" data-d="1" aria-label="more">+</button></div><button type="button" data-play class="primary">▶ Walk</button><button type="button" data-both>Distance-time line</button></div>
    <div class="u7x-side" style="grid-template-columns:170px minmax(0,1fr) 180px"><div data-c></div><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,340px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Distance travelled</b><span data-a></span></div><div class="u6pw"><b>Displacement</b><span data-b></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const W = SHP[v.k][1](), T = Math.ceil(W.P), t = Math.min(v.t, W.P), [x, y] = W.at(t), d = Math.hypot(x, y), all = dispPts(W), done = all.filter(([a]) => a <= t).concat([[t, d]]);
    host.querySelectorAll("[data-k]").forEach((b) => b.classList.toggle("primary", +b.dataset.k === v.k)); q("[data-both]").classList.toggle("primary", v.both);
    q("[data-n]").textContent = v.t; q("[data-c]").innerHTML = shapeSVG(W, t);
    q("[data-g]").innerHTML = graph(RLG([0, T, 1], niceAxis(v.both ? T : 16, 6), DX, v.both ? "Metres" : DY, { lines: [LN(all, "#C9D0E0"), LN(done, "accent3"), ...(v.both ? [{ ...LN([[0, 0], [t, t]], "accent1"), dash: false }] : [])], dots: [DT(t, d, "", "accent3")], xl: T > 30 ? 10 : 5 }), 340);
    q("[data-a]").textContent = `${r1d(t)} m`; q("[data-b]").textContent = `${r1d(d)} m`;
    q("[data-why]").innerHTML = t >= W.P ? `Back at the start: displacement <b>0</b>, but ${r1d(W.P)} m walked.` : `The dashed line is the displacement: <b>${r1d(d)} m</b>. The walker has walked <b>${r1d(t)} m</b>${v.both ? " (the red line, always going up)" : ""}.`;
  }
  host.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { v.k = +b.dataset.k; v.t = 0; draw(); }));
  host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { const W = SHP[v.k][1](); v.t = Math.min(Math.ceil(W.P), Math.max(0, v.t + +b.dataset.d)); draw(); }));
  q("[data-both]").onclick = () => { v.both = !v.both; draw(); };
  q("[data-play]").onclick = () => { clearInterval(timer); v.t = 0; draw(); const W = SHP[v.k][1](); timer = setInterval(() => { if (!host.isConnected || v.t >= Math.ceil(W.P)) return clearInterval(timer); v.t += 1; draw(); }, 220); };
  draw();
}

// ---------- key words: animated visualisations ----------
const SQW = rectW(10, 10), SQD = dispPts(SQW);
const KWVIZ = {
  displacement: (t) => { const s = (t * 6) % 44, tt = Math.min(40, s), [x, y] = SQW.at(tt), d = Math.hypot(x, y); return { spec: RLG([0, 40, 5], [0, 16, 2], DX, DY, { lines: [LN(SQD, "#C9D0E0"), LN(SQD.filter(([a]) => a <= tt).concat([[tt, d]]), "accent3")], dots: [DT(tt, d)], xl: 10, yl: 4 }), cap: `<b>${d.toFixed(1)} m</b> from the start in a straight line` }; },
  "distance travelled": (t) => { const s = (t * 6) % 44, tt = Math.min(40, s); return { spec: RLG([0, 40, 5], [0, 40, 5], DX, "Metres", { lines: [LN([[0, 0], [tt, tt]], "accent1")], dots: [DT(tt, tt)], xl: 10, yl: 10 }), cap: `<b>${tt.toFixed(0)} m</b> walked: it only goes up` }; },
  perimeter: (t) => ({ spec: RLG([0, 40, 5], [0, 40, 5], DX, "Metres", { lines: [LN([[0, 0], [40, 40]], "accent1")], dots: [DT(40, 40, "(40, 40)", "accent1", { dx: -2 })], xl: 10, yl: 10 }), cap: "Once round a 10 m square: <b>40 m</b>" }),
  "distance-time graph": (t) => ({ spec: RLG([0, 40, 5], [0, 40, 5], DX, "Metres", { lines: [LN(SQD, "accent3"), LN([[0, 0], [40, 40]], "accent1")], xl: 10, yl: 10 }), cap: "Red: distance (always up). Blue: <b>displacement</b>" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  square: (t) => { const s = (t * 6) % 44, tt = Math.min(40, s), [x, y] = SQW.at(tt), d = Math.hypot(x, y); return { spec: RLG([0, 40, 5], [0, 16, 2], DX, DY, { lines: [LN(SQD.filter(([a]) => a <= tt).concat([[tt, d]]), "accent3")], dots: [DT(tt, d)], xl: 10, yl: 4 }), step: `${d.toFixed(1)} m`, cap: tt <= 10 ? "First side: <b>straight</b> away" : tt <= 30 ? "Across: a <b>curve</b>" : tt < 40 ? "Last side: <b>straight</b> back" : "Back at the start: <b>0</b>" }; },
  both: (t) => { const s = (t * 6) % 44, tt = Math.min(40, s), [x, y] = SQW.at(tt), d = Math.hypot(x, y); return { spec: RLG([0, 40, 5], [0, 40, 5], DX, "Metres", { lines: [LN([[0, 0], [tt, tt]], "accent1"), LN(SQD.filter(([a]) => a <= tt).concat([[tt, d]]), "accent3")], xl: 10, yl: 10 }), step: `${tt.toFixed(0)} s`, cap: `Distance <b>${tt.toFixed(0)} m</b>, displacement <b>${d.toFixed(1)} m</b>` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const CI = ["Halfway round", "A quarter of the way round", "Back at the start"];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const nm = pick(["Kai", "Mia", "Ben", "Ana", "Sam", "Zara"]);
    const tri345 = () => { const k = pick([2, 3, 4, 5, 6, 8, 10]), first = r() < 0.5; return { a: (first ? 3 : 4) * k, b: (first ? 4 : 3) * k, c: 5 * k }; };
    const G = {
      "0-green-0": () => { const a = int(2, 10) * 2, v = pick([1, 2]), k = pick([1, 3]); return { q: `${nm} walks round a square with sides of ${a} m at ${v} m/s, starting at a corner. How far is ${nm} from the start after ${(k * a) / v} seconds?`, a: `${a} m (at the ${k === 1 ? "first" : "third"} corner)`, parts: [{ t: "num", v: a, label: "Displacement (m)" }] }; },
      "0-green-1": () => { const a = int(2, 10) * 2, v = pick([1, 2]); return { q: `${nm} walks round a square with sides of ${a} m at ${v} m/s. After how many seconds is ${nm} back at the start?`, a: `${4 * a} ÷ ${v} = ${(4 * a) / v} seconds`, parts: [{ t: "num", v: (4 * a) / v, label: "Seconds" }] }; },
      "0-green-2": () => { const T = tri345(), W = rectW(T.a, T.b), P = dispPts(W, 1, 80); return { q: "Look at the graph. What is the greatest displacement?", a: `${T.c} m`, parts: [{ t: "num", v: T.c, label: "Displacement (m)" }], graph: RLG([0, 2 * (T.a + T.b), Math.max(1, (T.a + T.b) / 7)], niceAxis(T.c * 1.2, 6), DX, DY, { lines: [LN(P)], dots: [DT(T.a + T.b, T.c, `(${T.a + T.b}, ${T.c})`, "accent1")] }) }; },
      "0-yellow-0": () => { const T = tri345(); return { q: `${nm} walks round a ${T.a} m by ${T.b} m rectangle at 1 m/s, along a ${T.a} m side first. The diagonal is ${T.c} m. What is the displacement after ${T.a} s, ${T.a + T.b} s and ${2 * T.a + T.b} s?`, a: `${T.a} m, ${T.c} m, ${T.b} m`, parts: [{ t: "num", v: T.a, label: `${T.a} s` }, { t: "num", v: T.c, label: `${T.a + T.b} s` }, { t: "num", v: T.b, label: `${2 * T.a + T.b} s` }] }; },
      "0-yellow-1": () => { const v = pick([1, 2]), s = int(2, 10) * 2; return { q: `${nm} walks round an equilateral triangle with sides of ${s} m at ${v} m/s, starting at a corner. What is the displacement after ${s / v} seconds? After how many seconds is ${nm} back at the start?`, a: `${s} m; ${(3 * s) / v} seconds`, parts: [{ t: "num", v: s, label: "Displacement (m)" }, { t: "num", v: (3 * s) / v, label: "Seconds" }] }; },
      "0-yellow-2": () => { const D = int(2, 12) * 10; return { q: `${nm} runs once round a circular track with a diameter of ${D} m. Where is ${nm} furthest from the start, and what is the displacement there?`, a: `Halfway round: ${D} m`, parts: [{ t: "choice", opts: CI, v: 0, label: "Furthest" }, { t: "num", v: D, label: "Displacement (m)" }] }; },
      "0-red-0": () => { const a = int(2, 10) * 2, v = pick([1, 2]); return { q: `${nm} walks round a square with sides of ${a} m at ${v} m/s, starting at a corner. At what two times is ${nm} exactly ${a} m from the start?`, a: `${a / v} s and ${(3 * a) / v} s`, parts: [{ t: "num", v: a / v, label: "First time (s)" }, { t: "num", v: (3 * a) / v, label: "Second time (s)" }] }; },
      "0-red-1": () => { let T, v; do { T = tri345(); v = pick([1, 2, 5]); } while ((T.a + T.b) % v); return { q: `A runner goes round a ${T.a} m by ${T.b} m field at ${v} m/s, along a ${T.a} m side first. The diagonal is ${T.c} m. When is the displacement ${T.c} m? What is the distance travelled then?`, a: `${(T.a + T.b) / v} s; ${T.a + T.b} m`, parts: [{ t: "num", v: (T.a + T.b) / v, label: "Seconds" }, { t: "num", v: T.a + T.b, label: "Distance (m)" }] }; },
      "0-red-2": () => { const T = tri345(), O = [`A rectangle, ${T.a} m side first`, `A rectangle, ${T.b} m side first`, "A square"]; return { q: `A displacement-time graph for a walk at 1 m/s goes straight up to ${T.a} m at ${T.a} s, curves up to ${T.c} m at ${T.a + T.b} s, curves down to ${T.b} m at ${2 * T.a + T.b} s, then straight down to 0 at ${2 * (T.a + T.b)} s. What shape was walked?`, a: O[0], parts: [{ t: "choice", opts: O, v: 0, label: "Shape" }] }; },
      "1-green-0": () => { const a = int(3, 10) * 2, v = pick([1, 2]), t = int(1, Math.floor((4 * a) / v) - 1); return { q: `${nm} walks round a square with sides of ${a} m at ${v} m/s. What is the distance travelled after ${t} seconds?`, a: `${v * t} m`, parts: [{ t: "num", v: v * t, label: "Distance (m)" }] }; },
      "1-green-1": () => { const a = int(3, 12) * 2, v = pick([1, 2]); return { q: `${nm} walks once round a square of side ${a} m at ${v} m/s. After ${(4 * a) / v} seconds, what is the distance travelled? What is the displacement?`, a: `${4 * a} m; 0 m`, parts: [{ t: "num", v: 4 * a, label: "Distance (m)" }, { t: "num", v: 0, label: "Displacement (m)" }] }; },
      "1-green-2": () => { const T = tri345(), W = rectW(T.a, T.b), P = dispPts(W, 1, 80), L2 = r() < 0.5 ? ["A", "B"] : ["B", "A"], per = 2 * (T.a + T.b); return { q: "Look at the graph. Which line is the distance-time graph: A or B?", a: `${L2[0]}: it never goes down`, parts: [{ t: "choice", opts: ["A", "B"], v: L2[0] === "A" ? 0 : 1, label: "Distance-time" }], graph: RLG([0, per, Math.max(1, per / 14)], niceAxis(per, 6), DX, "Metres", { lines: [{ ...LN([[0, 0], [per, per]], "accent1"), label: L2[0], lx: per * 0.8, ly: per * 0.92 }, { ...LN(P, "accent3"), label: L2[1], lx: per * 0.78, ly: T.c * 0.75 }] }) }; },
      "1-yellow-0": () => { let a, b, v; do { a = int(2, 12); b = int(2, 12); v = pick([1, 2, 4]); } while (a === b || (2 * (a + b)) % v); return { q: `${nm} walks round a ${a} m by ${b} m rectangle at ${v} m/s. What is the perimeter? How many seconds does one lap take?`, a: `${2 * (a + b)} m; ${(2 * (a + b)) / v} seconds`, parts: [{ t: "num", v: 2 * (a + b), label: "Perimeter (m)" }, { t: "num", v: (2 * (a + b)) / v, label: "Seconds" }] }; },
      "1-yellow-1": () => { const T = tri345(); return { q: `${nm} walks round a ${T.a} m by ${T.b} m rectangle at 1 m/s, along a ${T.a} m side first. The diagonal is ${T.c} m. After ${T.a + T.b} seconds, what is the distance travelled and the displacement?`, a: `${T.a + T.b} m; ${T.c} m`, parts: [{ t: "num", v: T.a + T.b, label: "Distance (m)" }, { t: "num", v: T.c, label: "Displacement (m)" }] }; },
      "1-yellow-2": () => { const v = int(2, 6), T = int(4, 12) * 5; return { q: `The distance-time graph of a walk round a field goes from (0, 0) to (${T}, ${v * T}), in seconds and metres. What is the speed?`, a: `${v * T} ÷ ${T} = ${v} m/s`, parts: [{ t: "num", v, label: "Speed (m/s)" }] }; },
      "1-red-0": () => { const a = int(2, 10) * 5, v = pick([1, 2, 5]), k = pick([1, 3]); if ((k * a) % v) return G["1-red-0"](); return { q: `${nm} walks round a square with sides of ${a} m at ${v} m/s, starting at a corner. After ${(k * a) / v} seconds, what is the distance travelled and the displacement?`, a: `${k * a} m; ${a} m (at the ${k === 1 ? "first" : "third"} corner)`, parts: [{ t: "num", v: k * a, label: "Distance (m)" }, { t: "num", v: a, label: "Displacement (m)" }] }; },
      "1-red-1": () => { let T, v; do { T = tri345(); v = pick([1, 2, 5]); } while ((T.a + T.b) % v); return { q: `A runner goes round a ${T.a} m by ${T.b} m field at ${v} m/s, along a ${T.a} m side first. The diagonal is ${T.c} m. After ${(T.a + T.b) / v} seconds, how much bigger is the distance travelled than the displacement?`, a: `${T.a + T.b} − ${T.c} = ${T.a + T.b - T.c} m`, parts: [{ t: "num", v: T.a + T.b - T.c, label: "Difference (m)" }] }; },
      "1-red-2": () => { let n, L, T, v; do { n = int(2, 4); L = pick([200, 300, 400]); v = int(4, 8); T = (n * L) / v; } while (!Number.isInteger(T)); return { q: `A runner does ${n} laps of a ${L} m track in ${T} seconds, finishing where she started. What is her average speed? What is her displacement at the end?`, a: `${n * L} ÷ ${T} = ${v} m/s; 0 m`, parts: [{ t: "num", v, label: "Speed (m/s)" }, { t: "num", v: 0, label: "Displacement (m)" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Which corner is the walker at then?", look: [/after \d+ seconds/] },
    "0-green-1": { how: 0, t: "Perimeter ÷ speed.", look: [/sides of/] },
    "0-green-2": { how: 2, t: "The highest point of the graph.", look: [/greatest/] },
    "0-yellow-0": { how: 0, t: "Where is the walker at each of those times?", look: [/diagonal/] },
    "0-yellow-1": { how: 1, t: "After one side, the walker is one side's length from the start.", look: [/triangle/] },
    "0-yellow-2": { how: 1, t: "The furthest point on a circle from the start is straight across.", look: [/diameter/] },
    "0-red-0": { how: 0, t: "At which corners is the walker one side away from the start?", look: [/exactly/] },
    "0-red-1": { how: 0, t: "The diagonal is the furthest point: the opposite corner.", look: [/diagonal/] },
    "0-red-2": { how: 2, t: "The first straight part tells you the first side.", look: [/straight up/] },
    "1-green-0": { how: 1, t: "Distance travelled = speed × time.", look: [/after \d+ seconds/] },
    "1-green-1": { how: 2, t: "Distance: the perimeter. Displacement: back at the start.", look: [/once round/] },
    "1-green-2": { how: 0, t: "The distance-time graph never goes down.", look: [/Which line/] },
    "1-yellow-0": { how: 2, t: "Perimeter = 2 × (length + width). Time = perimeter ÷ speed.", look: [/rectangle/] },
    "1-yellow-1": { how: 1, t: "Where is the walker? Distance: speed × time. Displacement: straight back to the start.", look: [/diagonal/] },
    "1-yellow-2": { how: 2, t: "Gradient = distance ÷ time.", look: [/goes from/] },
    "1-red-0": { how: 1, t: "Distance = speed × time. Which corner is that?", look: [/after/] },
    "1-red-1": { how: 1, t: "Distance travelled to the opposite corner, minus the diagonal.", look: [/diagonal/] },
    "1-red-2": { how: 2, t: "Total distance ÷ time. Where does she finish?", look: [/laps/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Round-the-shape generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: how long a lap takes. Medium: the displacement at a corner. Hard: distance travelled minus displacement.",
  make(level) {
    const R = U7.R, P = U7.pick;
    if (level === "easy") { const a = R(2, 12) * 2, v = P([1, 2]); return { q: `A square has sides of ${a} m. How many seconds does one lap take at ${v} m/s?`, ans: (4 * a) / v, work: `${4 * a} ÷ ${v} = ${(4 * a) / v}.` }; }
    const k = P([2, 3, 4, 5, 6, 8, 10]), a = 3 * k, b = 4 * k, c = 5 * k;
    if (level === "medium") { const which = R(0, 2); return { q: `A ${a} m by ${b} m rectangle (diagonal ${c} m) is walked at 1 m/s, ${a} m side first. What is the displacement after ${[a, a + b, 2 * a + b][which]} seconds?`, ans: [a, c, b][which], work: `At the ${["first", "second", "third"][which]} corner: ${[a, c, b][which]} m.` }; }
    return { q: `A ${a} m by ${b} m field (diagonal ${c} m) is run round at 1 m/s, ${a} m side first. After ${a + b} seconds, how many metres bigger is the distance travelled than the displacement?`, ans: a + b - c, work: `${a + b} − ${c} = ${a + b - c}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice graph", sub: "Graph 1: a walk round a 6 m by 8 m rectangle at 1 m/s, 6 m side first. A is distance travelled, B is displacement.", items: [{ label: "Graph 1: one walk, two graphs", spec: RLG([0, 28, 2], [0, 30, 2], DX, "Metres", { lines: [{ ...LN(dispPts(rectW(6, 8)), "accent3"), label: "B", lx: 21, ly: 10.5 }, { ...LN([[0, 0], [28, 28]], "accent1"), label: "A", lx: 22, ly: 25 }], xl: 4, yl: 4 }) }] };

// ---------- Build it up: corners of a rectangle walk ----------
const BUILDUP = (() => {
  const P = U7.pick;
  const mix = () => { const k = P([2, 3, 4, 5, 6, 8, 10]), v = P([1, 2]); return { a: 3 * k, b: 4 * k, c: 5 * k, v }; };
  const pic = (M) => (RLG([0, (2 * (M.a + M.b)) / M.v, Math.max(1, (M.a + M.b) / M.v / 7)], niceAxis(M.c * 1.2, 6), DX, DY, { lines: [LN(dispPts(rectW(M.a, M.b), M.v, 80))] }));
  const q = (M) => `A ${M.a} m by ${M.b} m rectangle (diagonal ${M.c} m) is walked at ${M.v} m/s, along a ${M.a} m side first. Find the time and the displacement at the first two corners.`;
  const s1 = (M) => ({ kind: "num", ans: M.a / M.v, label: "Time to the first corner: <b>distance ÷ speed</b> (s)", why: () => "Time = distance ÷ speed.", hint: `${M.a} ÷ ${M.v}` });
  const s2 = (M) => ({ kind: "num", ans: M.a, label: "Displacement there (m)", why: () => "Straight away from the start: one side.", hint: "One side." });
  const s3 = (M) => ({ kind: "num", ans: (M.a + M.b) / M.v, label: "Time to the opposite corner (s)", why: () => "Two sides walked.", hint: `(${M.a} + ${M.b}) ÷ ${M.v}` });
  const s4 = (M) => ({ kind: "num", ans: M.c, label: "Displacement there (m)", why: () => "Straight back to the start: the diagonal.", hint: "The diagonal." });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("The first corner", "New: time and displacement.", (M) => [s1(M), s2(M)]),
    card("The opposite corner", "New: the diagonal.", (M) => [s1(M), s2(M), s3(M), s4(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each value. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "first corner time:", ans: M.a / M.v, why: () => "Distance ÷ speed.", hint: "Divide." },
        { kind: "num", pre: "displacement:", ans: M.a, why: () => "One side.", hint: "One side." },
        { kind: "num", pre: "opposite corner time:", ans: (M.a + M.b) / M.v, why: () => "Two sides ÷ speed.", hint: "Divide." },
        { kind: "num", pre: "displacement:", ans: M.c, why: () => "The diagonal.", hint: "Diagonal." }] }] }; } },
  ];
  return { 0: { title: "corners of a rectangle walk", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
