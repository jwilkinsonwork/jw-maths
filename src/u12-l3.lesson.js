// U12-L3 Bearings and polar grids: lesson-specific interactive code
const SEEDB3 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const B3B3 = (b) => String(Math.round(((b % 360) + 360) % 360)).padStart(3, "0") + "°";
const GOB3 = (p, b, d) => { const v = BRG(b); return [+(p[0] + v[0] * d).toFixed(4), +(p[1] + v[1] * d).toFixed(4)]; };
// polar grid centred on O: pts [[name, bearing, distance]]; o.shape joins them; o.lines [[a, b, dash]]
const PGB3 = (pts, o = {}) => { const ln = (o.lines || []).map(([a, b, dash]) => ({ a, b, dash })); if (o.shape) pts.forEach((p, i) => ln.push({ a: p[0], b: pts[(i + 1) % pts.length][0], c: "#3E7BFA", w: 1.3 }));
  return BEAR({ grid: { kind: "polar", rings: o.rings || 5, step: o.step || 30, labelEvery: Math.max(o.step || 30, 30), ringLabels: true }, pts: [{ n: "O", at: [0, 0], lp: 215, ls: 0.75 }, ...pts.map(([n, b, d]) => ({ n, at: GOB3([0, 0], b, d), lp: b }))], lines: ln, aspect: 1, pad: 2.1 }); };
const SHAPESB3 = [["square", (d) => [[0, d], [90, d], [180, d], [270, d]]], ["rectangle", (d) => [[30, d], [150, d], [210, d], [330, d]]], ["rhombus", (d) => [[0, d], [90, d - 2], [180, d], [270, d - 2]]], ["kite", (d) => [[0, d], [90, 2], [180, 1], [270, 2]]]];

// ---------- explorer: plot points ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation()); host.addEventListener("keydown", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center"><span style="font-weight:800">Bearing:</span><input data-b type="range" min="0" max="355" step="5" value="60" style="width:200px" aria-label="Bearing"><b data-bv style="min-width:50px">060°</b>
    <span style="font-weight:800">Distance:</span>${[1, 2, 3, 4, 5].map((d) => `<button type="button" data-d="${d}">${d}</button>`).join("")}<button type="button" data-add>Add point</button><button type="button" data-clr>Clear</button></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:center"><div data-pic></div><div data-why class="u6x-why" style="font-size:18px"></div></div></div>`;
  const q = (s) => host.querySelector(s), inp = q("[data-b]"); let d = 3, pts = [];
  function draw() { const b = +inp.value; q("[data-bv]").textContent = B3B3(b); host.querySelectorAll("[data-d]").forEach((x) => (x.style.background = +x.dataset.d === d ? "#F2B33D" : ""));
    const all = pts.map((p, i) => [String.fromCharCode(65 + i), p[0], p[1]]); const cur = [...all, ["P", b, d]];
    const spec = pts.length >= 4 ? PGB3(all, { shape: true }) : PGB3(cur, { shape: pts.length === 3 });
    q("[data-pic]").innerHTML = graph(spec, 380).replace("<svg ", '<svg style="width:100%;max-height:50vh" ');
    q("[data-why]").innerHTML = `P: <b>${d} unit${d > 1 ? "s" : ""} on a bearing of ${B3B3(b)}</b><br><br>` + (pts.length ? `Points added:<br>${all.map(([n, bb, dd]) => `${n}: ${dd} on ${B3B3(bb)}`).join("<br>")}` : "Add four points to make a quadrilateral."); }
  inp.oninput = draw; host.querySelectorAll("[data-d]").forEach((x) => (x.onclick = () => { d = +x.dataset.d; draw(); }));
  q("[data-add]").onclick = () => { if (pts.length < 6) pts.push([+inp.value, d]); draw(); }; q("[data-clr]").onclick = () => { pts = []; draw(); };
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  "polar grid": (t) => { const k = Math.floor(t / 1.2) % 5, P = [[60, 3], [150, 4], [210, 2], [300, 4], [90, 1]].slice(0, k + 1); return { spec: PGB3(P.map((p, i) => [String.fromCharCode(65 + i), ...p])), cap: "circles round O, lines out from O" }; },
  distance: () => ({ spec: PGB3([["A", 60, 3]]), cap: "A is <b>3 units</b> from O" }),
  bearing: () => ({ spec: PGB3([["A", 60, 3]]), cap: "A is on a bearing of <b>060°</b> from O" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  plot: (t) => { const P = [[60, 3], [150, 4], [210, 2], [300, 5]][Math.floor(t / 1.4) % 4]; return { spec: PGB3([["P", ...P]]), step: `${P[1]} units`, cap: `on a bearing of <b>${B3B3(P[0])}</b>` }; },
  shape: (t) => { const [nm, f] = SHAPESB3[Math.floor(t / 1.6) % 4]; return { spec: PGB3(f(4).map((p, i) => [String.fromCharCode(65 + i), ...p]), { shape: true }), step: nm, cap: f(4).map((p) => `${p[1]} on ${B3B3(p[0])}`).join(", ") }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDB3(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label }), BL = "Bearing (°)";
    const shuf = (opts) => { const o = opts.map((t, i) => ({ t, i })); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { opts: o.map((x) => x.t), v: o.findIndex((x) => x.i === 0) }; };
    const five = () => { const bs = []; while (bs.length < 5) { const b = 30 * int(0, 11); if (!bs.includes(b)) bs.push(b); } return bs.map((b, i) => [String.fromCharCode(65 + i), b, int(1, 5)]); };
    const G = {
      "0-green-0": () => { const P = five(), k = int(0, 4); return { q: `Use the diagram. What is the bearing of ${P[k][0]} from O?`, a: B3B3(P[k][1]), parts: [N(P[k][1], BL)], graph: PGB3(P) }; },
      "0-green-1": () => { const P = five(), k = int(0, 4); return { q: `Use the diagram. How many units is ${P[k][0]} from O?`, a: `${P[k][2]}`, parts: [N(P[k][2], "Distance")], graph: PGB3(P) }; },
      "0-green-2": () => { const P = five(), k = int(0, 4); return { q: `Use the diagram. What is the bearing of ${P[k][0]} from O?`, a: B3B3(P[k][1]), parts: [N(P[k][1], BL)], graph: PGB3(P) }; },
      "0-yellow-0": () => { const st = pick([15, 30]), P = [["D", st * int(1, 360 / st - 1), int(1, 5)]]; return { q: `Use the diagram. The lines are ${st}° apart. What is the bearing of D from O?`, a: B3B3(P[0][1]), parts: [N(P[0][1], BL)], graph: PGB3(P, { step: st }) }; },
      "0-yellow-1": () => { const st = pick([30, 60, 90]), a = st * int(0, 360 / st - 1), v = a + st / 2; return { q: `A point is ${int(2, 5)} units from O, halfway between the ${B3B3(a)} and ${B3B3(a + st)} lines. What is its bearing from O?`, a: B3B3(v), parts: [N(v, BL)] }; },
      "0-yellow-2": () => { const st = pick([10, 15, 20, 30]), k = int(2, 360 / st - 1); return { q: `On a polar grid with lines every ${st}°, a point is on the ${k}${k % 10 === 1 && k !== 11 ? "st" : k % 10 === 2 && k !== 12 ? "nd" : k % 10 === 3 && k !== 13 ? "rd" : "th"} line clockwise from north. What is its bearing from O?`, a: B3B3(k * st), parts: [N(k * st, BL)] }; },
      "0-red-0": () => { const a = 5 * int(1, 35), d = int(2, 6); return { q: `P and Q are both ${d} units from O, on bearings ${B3B3(a)} and ${B3B3(a + 180)}. What is the bearing of Q from P?`, a: B3B3(a + 180), parts: [N((a + 180) % 360, BL)] }; },
      "0-red-1": () => { const a = 5 * int(0, 35), d1 = int(2, 7), d2 = int(2, 7); return { q: `A is ${d1} units from O on a bearing of ${B3B3(a)}. B is ${d2} units from O on a bearing of ${B3B3(a + 180)}. How far apart are A and B?`, a: `${d1 + d2}`, parts: [N(d1 + d2, "Distance")] }; },
      "0-red-2": () => { const st = pick([12, 18, 24, 36, 40]), k = int(3, 360 / st - 1), ord = (k) => k + (k % 10 === 1 && k !== 11 ? "st" : k % 10 === 2 && k !== 12 ? "nd" : k % 10 === 3 && k !== 13 ? "rd" : "th"); return { q: `On a grid with lines every ${st}°, a point is on the ${ord(k)} line clockwise from north. What is its bearing?`, a: B3B3(k * st), parts: [N(k * st, BL)] }; },
      "1-green-0": () => { const d = int(3, 5), K = [["A", 0, d], ["B", 90, 2], ["C", 180, 1], ["D", 270, 2]], k = int(0, 3); return { q: `Use the diagram. What is the bearing of ${K[k][0]} from O?`, a: B3B3(K[k][1]), parts: [N(K[k][1], BL)], graph: PGB3(K, { shape: true }) }; },
      "1-green-1": () => { const [nm, f] = pick(SHAPESB3), P = f(int(3, 5)).map((p, i) => [String.fromCharCode(65 + i), ...p]), d = pick(P)[2], n = P.filter((p) => p[2] === d).length; return { q: `Use the diagram. How many of the corners are ${d} units from O?`, a: `${n}`, parts: [N(n, "Corners")], graph: PGB3(P, { shape: true }) }; },
      "1-green-2": () => { const [nm, f] = pick(SHAPESB3), P = f(int(3, 5)).map((p, i) => [String.fromCharCode(65 + i), ...p]), S = shuf([nm, ...["square", "rectangle", "rhombus", "kite"].filter((x) => x !== nm)].map((x) => x[0].toUpperCase() + x.slice(1))); return { q: "Use the diagram. What shape is ABCD?", a: nm[0].toUpperCase() + nm.slice(1), parts: [C(S.opts, S.v, "Shape")], graph: PGB3(P, { shape: true }) }; },
      "1-yellow-0": () => { const s = 5 * int(0, 17), d = int(2, 6); return { q: `A square has corners ${d} units from O on bearings ${B3B3(s)}, ${B3B3(s + 90)}, ${B3B3(s + 180)} and what?`, a: B3B3(s + 270), parts: [N((s + 270) % 360, BL)] }; },
      "1-yellow-1": () => { const a = 5 * int(2, 16), d = int(2, 6); return { q: `A rectangle has corners ${d} units from O on bearings ${B3B3(a)}, ${B3B3(180 - a)}, ${B3B3(180 + a)} and what?`, a: B3B3(360 - a), parts: [N(360 - a, BL)] }; },
      "1-yellow-2": () => { const d1 = int(3, 6), d2 = int(1, d1 - 1), s = 5 * int(0, 17), opts = ["Rhombus", "Square", "Rectangle", "Kite"], S = shuf(opts); return { q: `ABCD has corners on bearings ${B3B3(s)}, ${B3B3(s + 90)}, ${B3B3(s + 180)} and ${B3B3(s + 270)} from O, at distances ${d1}, ${d2}, ${d1} and ${d2}. What shape is it?`, a: "Rhombus", parts: [C(S.opts, S.v, "Shape")] }; },
      "1-red-0": () => { const a = 5 * int(0, 71), d = int(2, 6); return { q: `P is ${d} units from O on ${B3B3(a)}. Q is ${int(1, 6)} units from O on ${B3B3(a + 180)}. What is the bearing of Q from P?`, a: B3B3(a + 180), parts: [N((a + 180) % 360, BL)] }; },
      "1-red-1": () => { const a = int(4, 7), b = int(1, 3), c = int(1, a - 1); return { q: `A kite has corners A (${a} units on 000°), B (${b} unit${b > 1 ? "s" : ""} on 090°) and C (${c} unit${c > 1 ? "s" : ""} on 180°). D completes the kite. How far is D from O?`, a: `${b}`, parts: [N(b, "Distance")] }; },
      "1-red-2": () => { const n = pick([3, 4, 5, 6, 8]), s = 5 * int(0, 8), nm = { 3: "Equilateral triangle", 4: "Square", 5: "Regular pentagon", 6: "Regular hexagon", 8: "Regular octagon" }, S = shuf([nm[n], ...Object.values(nm).filter((x) => x !== nm[n]).slice(0, 3)]);
        return { q: `Points are all ${int(2, 6)} units from O, on bearings ${[...Array(n).keys()].map((i) => B3B3(s + (i * 360) / n)).join(", ")}. What shape do they make?`, a: nm[n], parts: [C(S.opts, S.v, "Shape")] }; },
    };
    let out = null; for (let k = 0; k < 60 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Follow the line from O.", look: [/bearing/] }, "0-green-1": { how: 0, t: "Count the circles.", look: [/units/] },
    "0-green-2": { how: 0, t: "Follow the line from O.", look: [/bearing/] }, "0-yellow-0": { how: 1, t: "Count the lines × the gap.", look: [/bearing/] },
    "0-yellow-1": { how: 2, t: "Halfway: add and halve.", look: [/halfway/] }, "0-yellow-2": { how: 1, t: "Line number × the gap.", look: [/line/] },
    "0-red-0": { how: 0, t: "180° apart: a straight line through O.", look: [/Q from P/] }, "0-red-1": { how: 0, t: "Straight through O: add the distances.", look: [/apart/] },
    "0-red-2": { how: 1, t: "Line number × the gap.", look: [/line/] }, "1-green-0": { how: 0, t: "Follow the line from O.", look: [/bearing/] },
    "1-green-1": { how: 0, t: "Count circles for each corner.", look: [/corners/] }, "1-green-2": { how: 0, t: "Compare the distances and the angles between them.", look: [/shape/] },
    "1-yellow-0": { how: 1, t: "Square: corners 90° apart.", look: [/square/] }, "1-yellow-1": { how: 1, t: "Opposite corners are 180° apart.", look: [/rectangle/] },
    "1-yellow-2": { how: 0, t: "Diagonals at right angles, different lengths.", look: [/shape/] }, "1-red-0": { how: 2, t: "180° apart: through O.", look: [/Q from P/] },
    "1-red-1": { how: 1, t: "B and D are reflections in AC.", look: [/D/] }, "1-red-2": { how: 0, t: "Equal distances, equal angles apart.", look: [/shape/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Polar grids", intro: "A new question every time. Pick your level.",
  note: "Easy: count the lines. Medium: halfway. Hard: the fourth corner.",
  make(level) {
    const R = SEEDB3(Math.floor(Math.random() * 1e9));
    if (level === "easy") { const st = [10, 15, 20, 30][Math.floor(R() * 4)], k = 2 + Math.floor(R() * (360 / st - 3)); return { q: `Lines every ${st}°: what is the bearing of line ${k} clockwise from north?`, ans: k * st, work: `${k} × ${st} = ${k * st}°.` }; }
    if (level === "medium") { const a = 30 * Math.floor(R() * 12); return { q: `A point is halfway between the ${B3B3(a)} and ${B3B3(a + 30)} lines. What is its bearing?`, ans: a + 15, work: `(${a} + ${a + 30}) ÷ 2 = ${a + 15}°.` }; }
    const s = 5 * Math.floor(R() * 18); return { q: `A square has corners on ${B3B3(s)}, ${B3B3(s + 90)} and ${B3B3(s + 180)} from its centre O. What is the bearing of the fourth corner from O?`, ans: (s + 270) % 360, work: `${s} + 270 = ${s + 270}: ${B3B3(s + 270)}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["0-yellow-0", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice grids", sub: "Grids A–D: describe P's position. Grids E–H: name each quadrilateral.", items: [
  { label: "Practice grids", spec: BEARS([...[[30, 2, 30], [135, 4, 15], [240, 3, 30], [330, 4, 30]].map(([b, d, st]) => PGB3([["P", b, d]], { step: st }).bear), ...SHAPESB3.map(([, f]) => PGB3(f(4).map((p, i) => [String.fromCharCode(65 + i), ...p]), { shape: true }).bear)], { cols: 4 }) }] };

// ---------- Build it up: reading a position ----------
const BUILDUP = (() => {
  const mix = () => { const st = [15, 30][Math.floor(Math.random() * 2)]; return { st, b: st * Math.floor(Math.random() * (360 / st)), d: 1 + Math.floor(Math.random() * 5) }; };
  const s1 = (M) => ({ kind: "num", ans: M.st, label: "Gap between the lines (°)", why: () => `${360 / M.st} lines share 360°`, hint: "look at the labels" });
  const s2 = (M) => ({ kind: "num", ans: M.b, label: "Bearing of P (°)", why: () => `${B3B3(M.b)}`, hint: "count lines × gap" });
  const s3 = (M) => ({ kind: "num", ans: M.d, label: "Distance of P (units)", why: () => `circle ${M.d}`, hint: "count the circles" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: "Describe the position of P from O.", spec: PGB3([["P", M.b, M.d]], { step: M.st }), steps: steps(M) }; } });
  return { 0: { title: "reading a position", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Gap", "New: the gap between lines.", (M) => [s1(M)]), card("Bearing", "New: which line.", (M) => [s1(M), s2(M)]), card("Distance", "New: which circle.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
