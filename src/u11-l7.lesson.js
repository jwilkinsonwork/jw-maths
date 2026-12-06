// U11-L7 Generalising the sum of interior angles of polygons: lesson-specific interactive code
const SEEDL7 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const PNL7 = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon", 12: "dodecagon" };
const NAMEN7 = (n) => (PNL7[n] ? (/^[aeiou]/.test(PNL7[n]) ? "an " : "a ") + PNL7[n] : `a ${n}-sided polygon`);
// regular n-gon with side 0 flat along the bottom
const BASE7 = (n) => REG(n, 1, 270 - 180 / n);
// split into triangles: "vertex" (diagonals from P0), "inside" (from the centre), "side" (from the middle of side 0)
const SPLIT7 = (P, how, o = {}) => {
  const n = P.length;
  if (how === "vertex") return POLY(P, { diags: [...Array(n - 3)].map((_, k) => [0, k + 2]), hlv: [0], ...o });
  const c = how === "inside" ? [P.reduce((s, p) => s + p[0], 0) / n, P.reduce((s, p) => s + p[1], 0) / n] : [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2];
  const to = how === "inside" ? P : P.slice(2);
  return POLY(P, { extra: to.map((p) => ({ a: c, b: p, c: "#3E7BFA", dash: true })), texts: [{ at: c, t: "●", c: "#F2B33D" }], dots: true, ...o });
};
const STAR7 = (k, r = 0.5) => [...Array(2 * k)].map((_, i) => { const a = ((90 + (180 * i) / k) * Math.PI) / 180, rr = i % 2 ? r : 1; return [+(rr * Math.cos(a)).toFixed(4), +(rr * Math.sin(a)).toFixed(4)]; });
const STARR7 = { 3: 0.3, 4: 0.4, 5: 0.45, 6: 0.55, 7: 0.6, 8: 0.62, 9: 0.65, 10: 0.68 };
const CROWN7 = (k) => { const w = 2 * (k - 1), P = [[0, 0], [w, 0]]; for (let i = 0; i < 2 * k - 1; i++) P.push([w - i, i % 2 ? 1.2 : 2.4]); return P; };
const STAIRS7 = (s) => { const P = [[0, 0], [s, 0]]; for (let i = 1; i <= s; i++) P.push([s - i + 1, i], [s - i, i]); return P; };
const SHAPES7 = {
  plus: [[1, 0], [2, 0], [2, 1], [3, 1], [3, 2], [2, 2], [2, 3], [1, 3], [1, 2], [0, 2], [0, 1], [1, 1]],
  E: [[0, 0], [3, 0], [3, 1], [1, 1], [1, 2], [2, 2], [2, 3], [1, 3], [1, 4], [3, 4], [3, 5], [0, 5]],
  H: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 0], [3, 0], [3, 3], [2, 3], [2, 2], [1, 2], [1, 3], [0, 3]],
  U: [[0, 0], [3, 0], [3, 3], [2, 3], [2, 1], [1, 1], [1, 3], [0, 3]],
};
const SHNAME7 = { plus: "a plus sign", E: "an E shape", H: "an H shape", U: "a U shape" };
const HOWNAME7 = { vertex: "from one vertex", inside: "from a point inside", side: "from a point on a side" };

// ---------- explorer: split three ways ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:6px"><span style="font-weight:800">Sides:</span>${[4, 5, 6, 7, 8, 9, 10].map((n) => `<button type="button" data-n="${n}">${n}</button>`).join("")}
    <span style="width:16px"></span><span style="font-weight:800">Split:</span>${["vertex", "inside", "side"].map((h) => `<button type="button" data-h="${h}">${HOWNAME7[h]}</button>`).join("")}</div>
    <div style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px;align-items:center"><div data-g></div><div data-why class="u6x-why" style="font-size:18px"></div></div></div>`;
  const q = (s) => host.querySelector(s); let n = 6, h = "inside";
  function draw() {
    const S = (n - 2) * 180, t = h === "vertex" ? n - 2 : h === "inside" ? n : n - 1, tot = t * 180, off = h === "vertex" ? 0 : h === "inside" ? 360 : 180;
    q("[data-g]").innerHTML = graph(SPLIT7(BASE7(n), h), 380).replace("<svg ", '<svg style="width:100%;max-height:50vh" ');
    q("[data-why]").innerHTML = `${n} sides, split ${HOWNAME7[h]}.<br><br><b>${t} triangles</b>: ${t} × 180 = <b>${tot}°</b>.<br><br>` +
      (off ? `Take off the <b>${off}°</b> ${h === "inside" ? "round the point in the middle" : "on the straight line"}: those angles aren't corners of the polygon.<br>${tot} − ${off} = <b>${S}°</b>` : `Every triangle angle is part of a corner, so nothing to take off: <b>${S}°</b>`) +
      `<br><br><span style="color:#0F9D8A">Every method: (${n} − 2) × 180 = ${S}°.</span>`;
    host.querySelectorAll("[data-n]").forEach((x) => (x.style.background = +x.dataset.n === n ? "#F2B33D" : ""));
    host.querySelectorAll("[data-h]").forEach((x) => (x.style.background = x.dataset.h === h ? "#F2B33D" : ""));
  }
  host.querySelectorAll("[data-n]").forEach((x) => (x.onclick = () => { n = +x.dataset.n; draw(); }));
  host.querySelectorAll("[data-h]").forEach((x) => (x.onclick = () => { h = x.dataset.h; draw(); }));
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  "sum of interior angles": (t) => { const h = ["vertex", "inside", "side"][Math.floor(t / 1.6) % 3], cap = { vertex: "4 × 180 = <b>720°</b>", inside: "6 × 180 − 360 = <b>720°</b>", side: "5 × 180 − 180 = <b>720°</b>" }[h]; return { spec: SPLIT7(BASE7(6), h), cap }; },
  concave: (t) => { const k = 3 + (Math.floor(t / 1.6) % 2); return k === 3 ? { spec: POLY(CROWN7(3), { dots: true }), cap: "A crown: 7 sides, <b>900°</b>" } : { spec: POLY(STAIRS7(3), { dots: true }), cap: "A staircase: 8 sides, <b>1080°</b>" }; },
  "reflex angle": () => ({ spec: POLY(STAR7(5, 0.45), { dots: true, angs: [{ at: 1, t: "reflex" }] }), cap: "The inner corners of a star are reflex angles" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  split: (t) => { const h = ["vertex", "inside", "side"][Math.floor(t / 1.6) % 3]; return { spec: SPLIT7(BASE7(6), h), step: HOWNAME7[h], cap: { vertex: "4 triangles: 4 × 180 = <b>720°</b>", inside: "6 triangles − 360: <b>720°</b>", side: "5 triangles − 180: <b>720°</b>" }[h] }; },
  stars: (t) => { const k = 4 + (Math.floor(t / 1.3) % 4); return { spec: POLY(STAR7(k, STARR7[k]), { dots: true }), step: `${k} points`, cap: `${2 * k} sides: (${2 * k} − 2) × 180 = <b>${(2 * k - 2) * 180}°</b>` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDL7(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label });
    const shuf = (opts) => { const o = opts.map((t, i) => ({ t, i })); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { opts: o.map((x) => x.t), v: o.findIndex((x) => x.i === 0) }; };
    const inside = (n) => SPLIT7(BASE7(n), "inside");
    const G = {
      "0-green-0": () => { const n = int(5, 10); return { q: `Use the diagram. ${NAMEN7(n)[0].toUpperCase() + NAMEN7(n).slice(1)} is split from a point inside. How many triangles are there?`, a: `${n}`, parts: [N(n, "Triangles")], graph: inside(n) }; },
      "0-green-1": () => { const n = int(5, 10); return { q: `Use the diagram. ${NAMEN7(n)[0].toUpperCase() + NAMEN7(n).slice(1)} is split from a point inside. What do the angles of all the triangles add up to?`, a: `${n * 180}°`, parts: [N(n * 180, "Total (°)")], graph: inside(n) }; },
      "0-green-2": () => { const n = int(5, 9), h = pick(["inside", "side"]); return { q: h === "inside" ? "Use the diagram. What do the angles round the point in the middle add up to?" : "Use the diagram. What do the angles at the point on the side add up to?", a: h === "inside" ? "360°" : "180°", parts: [N(h === "inside" ? 360 : 180, "Total (°)")], graph: SPLIT7(BASE7(n), h) }; },
      "0-yellow-0": () => { const n = int(5, 10); return { q: `Use the diagram. ${NAMEN7(n)[0].toUpperCase() + NAMEN7(n).slice(1)} is split from a point inside. Use this method to find its angle sum.`, a: `${(n - 2) * 180}°`, parts: [N((n - 2) * 180, "Angle sum (°)")], graph: inside(n) }; },
      "0-yellow-1": () => { const n = int(6, 14); return { q: `${NAMEN7(n)[0].toUpperCase() + NAMEN7(n).slice(1)} is split from a point on one side. How many triangles are made?`, a: `${n - 1}`, parts: [N(n - 1, "Triangles")] }; },
      "0-yellow-2": () => { const n = int(6, 14); return { q: `${NAMEN7(n)[0].toUpperCase() + NAMEN7(n).slice(1)} is split from a point on one side. What do the angles of all the triangles add up to?`, a: `${(n - 1) * 180}°`, parts: [N((n - 1) * 180, "Total (°)")] }; },
      "0-red-0": () => { const t = int(9, 24); return { q: `A polygon is split from a point inside into ${t} triangles. What is its angle sum?`, a: `${t * 180 - 360}°`, parts: [N(t * 180 - 360, "Angle sum (°)")] }; },
      "0-red-1": () => { const t = int(7, 20); return { q: `A polygon is split from a point on a side into ${t} triangles. How many sides does it have?`, a: `${t + 1}`, parts: [N(t + 1, "Sides")] }; },
      "0-red-2": () => { const [m, opts] = pick([["point-inside", ["180n − 360", "180n", "180n − 180", "180(n − 3)"]], ["point-on-a-side", ["180(n − 1) − 180", "180(n − 1)", "180n − 180", "180(n − 1) − 360"]], ["one-vertex", ["180(n − 2)", "180(n − 3)", "180n", "180n − 2"]]]), S = shuf(opts);
        return { q: `Which expression gives the angle sum of a polygon with n sides, using the ${m} method?`, a: opts[0], parts: [C(S.opts, S.v, "Expression")] }; },
      "1-green-0": () => { const k = int(3, 5), P = CROWN7(k); return { q: `Use the diagram. How many sides does the crown have?`, a: `${P.length}`, parts: [N(P.length, "Sides")], graph: POLY(P, { dots: true }) }; },
      "1-green-1": () => { const k = int(3, 5), P = CROWN7(k); return { q: `Use the diagram. What is the angle sum of the crown?`, a: `${(P.length - 2) * 180}°`, parts: [N((P.length - 2) * 180, "Angle sum (°)")], graph: POLY(P, { dots: true }) }; },
      "1-green-2": () => { const k = int(4, 8); return { q: `Use the diagram. How many sides does the star have?`, a: `${2 * k}`, parts: [N(2 * k, "Sides")], graph: POLY(STAR7(k, STARR7[k]), { dots: true }) }; },
      "1-yellow-0": () => { const s = int(2, 5), P = STAIRS7(s); return { q: `Use the diagram. What is the angle sum of the staircase?`, a: `${(P.length - 2) * 180}°`, parts: [N((P.length - 2) * 180, "Angle sum (°)")], graph: POLY(P, { dots: true }) }; },
      "1-yellow-1": () => { const k = pick(["plus", "E", "H", "U"]), P = SHAPES7[k]; return { q: `Use the diagram. The shape is ${SHNAME7[k]}. What is its angle sum?`, a: `${(P.length - 2) * 180}°`, parts: [N((P.length - 2) * 180, "Angle sum (°)")], graph: POLY(P, { dots: true }) }; },
      "1-yellow-2": () => { const k = int(5, 12); return { q: `A star has ${k} points. What is its angle sum?`, a: `${(2 * k - 2) * 180}°`, parts: [N((2 * k - 2) * 180, "Angle sum (°)")] }; },
      "1-red-0": () => { const s = int(6, 20), w = pick(["staircase", "crown"]); return w === "staircase" ? { q: `A staircase shape has ${s} steps. What is its angle sum?`, a: `${360 * s}°`, parts: [N(360 * s, "Angle sum (°)")] } : { q: `A crown shape has ${s} points. What is its angle sum?`, a: `${(2 * s - 1) * 180}°`, parts: [N((2 * s - 1) * 180, "Angle sum (°)")] }; },
      "1-red-1": () => { const k = int(6, 15); return { q: `A star has an angle sum of ${(2 * k - 2) * 180}°. How many points does it have?`, a: `${k}`, parts: [N(k, "Points")] }; },
      "1-red-2": () => { const [w, opts] = pick([["a star with k points", ["360k − 360", "180k − 360", "360k", "180(k − 2)"]], ["a crown with k points", ["(2k − 1) × 180", "(2k + 1) × 180", "(k − 2) × 180", "2k × 180"]], ["a staircase with k steps", ["360k", "180k", "360k − 360", "(k − 2) × 180"]]]), S = shuf(opts);
        return { q: `Which expression gives the angle sum of ${w}?`, a: opts[0], parts: [C(S.opts, S.v, "Expression")] }; },
    };
    let out = null; for (let k = 0; k < 40 && !out; k++) out = (G[slot] || G["0-green-0"])();
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "One triangle per side.", look: [/triangles/] }, "0-green-1": { how: 0, t: "Triangles × 180.", look: [/add up/] },
    "0-green-2": { how: 0, t: "Round a point: 360°. On a straight line: 180°.", look: [/point/] }, "0-yellow-0": { how: 0, t: "Triangles × 180, then take off 360.", look: [/angle sum/] },
    "0-yellow-1": { how: 1, t: "Sides − 1.", look: [/triangles/] }, "0-yellow-2": { how: 1, t: "(sides − 1) × 180.", look: [/add up/] },
    "0-red-0": { how: 0, t: "Triangles × 180 − 360.", look: [/angle sum/] }, "0-red-1": { how: 1, t: "Triangles + 1.", look: [/sides/] },
    "0-red-2": { how: 2, t: "Write the triangles using n, × 180, then take off.", look: [/expression/i] }, "1-green-0": { how: 1, t: "Put a dot on every corner and count.", look: [/sides/] },
    "1-green-1": { how: 1, t: "Count the sides, then (n − 2) × 180.", look: [/angle sum/] }, "1-green-2": { how: 0, t: "Points + inner corners.", look: [/sides/] },
    "1-yellow-0": { how: 1, t: "Count every corner, then (n − 2) × 180.", look: [/angle sum/] }, "1-yellow-1": { how: 1, t: "Count every corner, then (n − 2) × 180.", look: [/angle sum/] },
    "1-yellow-2": { how: 0, t: "2 × points sides.", look: [/angle sum/] }, "1-red-0": { how: 2, t: "Find the sides for a few cases and spot the pattern.", look: [/angle sum/] },
    "1-red-1": { how: 0, t: "÷ 180, + 2 for the sides, then halve.", look: [/points/] }, "1-red-2": { how: 2, t: "Sides using k, then (sides − 2) × 180.", look: [/expression/i] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Different splits, unusual shapes", intro: "A new question every time. Pick your level.",
  note: "Easy: a point inside. Medium: a point on a side. Hard: stars.",
  make(level) {
    const R = SEEDL7(Math.floor(Math.random() * 1e9)), n = 6 + Math.floor(R() * 20), k = 5 + Math.floor(R() * 12);
    if (level === "easy") return { q: `A polygon with ${n} sides is split from a point inside. What is its angle sum?`, ans: (n - 2) * 180, work: `${n} × 180 − 360 = ${(n - 2) * 180}°.` };
    if (level === "medium") return { q: `A polygon is split from a point on a side into ${n} triangles. What is its angle sum?`, ans: (n - 1) * 180, work: `${n} × 180 − 180 = ${(n - 1) * 180}°.` };
    return { q: `A star has ${k} points. What is its angle sum?`, ans: (2 * k - 2) * 180, work: `${2 * k} sides: (${2 * k} − 2) × 180 = ${(2 * k - 2) * 180}°.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U11ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["0-yellow-0", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1], ["1-yellow-0", 1], ["1-yellow-1", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice shapes", sub: "Shapes 1: four polygons split from a point inside. Shapes 2: four unusual polygons, A to D.", items: [
  { label: "Shapes 1", spec: POLYS([5, 6, 7, 8].map((n) => { const s = SPLIT7(BASE7(n), "inside").poly; return s; }), { cols: 4 }) },
  { label: "Shapes 2", spec: POLYS([{ pts: SHAPES7.E }, { pts: STAR7(6, 0.55) }, { pts: CROWN7(4) }, { pts: STAIRS7(4) }].map((p) => ({ ...p, dots: true })), { cols: 4 }) }] };

// ---------- Build it up: a point inside ----------
const BUILDUP = (() => {
  const mix = () => ({ n: 5 + Math.floor(Math.random() * 6) });
  const s1 = (M) => ({ kind: "num", ans: M.n, label: "Triangles", why: () => `one per side: ${M.n}`, hint: "count them" });
  const s2 = (M) => ({ kind: "num", ans: M.n * 180, label: "Total of the triangles (°)", why: () => `${M.n} × 180 = ${M.n * 180}`, hint: "× 180" });
  const s3 = (M) => ({ kind: "num", ans: (M.n - 2) * 180, label: "Angle sum (°)", why: () => `${M.n * 180} − 360 = ${(M.n - 2) * 180}`, hint: "take off the 360° round the point" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `${NAMEN7(M.n)[0].toUpperCase() + NAMEN7(M.n).slice(1)} is split from a point inside.`, spec: SPLIT7(BASE7(M.n), "inside"), steps: steps(M) }; } });
  return { 0: { title: "a point inside", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Triangles", "New: count them.", (M) => [s1(M)]), card("Total", "New: × 180.", (M) => [s1(M), s2(M)]), card("Angle sum", "New: − 360.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
