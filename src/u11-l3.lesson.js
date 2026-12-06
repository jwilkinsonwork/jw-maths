// U11-L3 Interior angles 2: lesson-specific interactive code
const SEEDL3 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// polygon split by diagonals from A: parts = [[angle at A, angle at the first far vertex], ...] → [A, V0, V1, ...]
const FANL3 = (parts, L0 = 4, th0 = -20) => { const r = (d) => (d * Math.PI) / 180; const P = [[0, 0], [L0 * Math.cos(r(th0)), L0 * Math.sin(r(th0))]]; let L = L0, th = th0;
  parts.forEach(([a, b]) => { L = (L * Math.sin(r(b))) / Math.sin(r(180 - a - b)); th += a; P.push([L * Math.cos(r(th)), L * Math.sin(r(th))]); }); return P.map((p) => p.map((v) => +v.toFixed(4))); };
const SUBL3 = (P, i, j, k, t, col) => ({ c: P[i], a: P[j], b: P[k], t, ...(col ? { col } : {}) });
const ABL3 = ["A", "B", "C", "D", "E", "F", "G", "H"];
const INTL3 = (P, i) => { const n = P.length, p = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n], ar = P.reduce((s, q, k) => s + q[0] * P[(k + 1) % n][1] - P[(k + 1) % n][0] * q[1], 0) >= 0;
  const t = (ar ? Math.atan2(a[1] - p[1], a[0] - p[0]) - Math.atan2(b[1] - p[1], b[0] - p[0]) : Math.atan2(b[1] - p[1], b[0] - p[0]) - Math.atan2(a[1] - p[1], a[0] - p[0])); return ((((t * 180) / Math.PI) % 360) + 360) % 360; };
const TANGL3 = (A, B, C) => { const t = Math.abs(Math.atan2(B[1] - A[1], B[0] - A[0]) - Math.atan2(C[1] - A[1], C[0] - A[0])); return (Math.min(t, 2 * Math.PI - t) * 180) / Math.PI; };

// ---------- explorer: split the polygon ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation());
  const SH = { Quadrilateral: [[0, 0], [5, -0.5], [6, 3], [1.5, 4]], Pentagon: [[0, 0], [4, -1], [6.5, 1.5], [4, 4.5], [0.5, 3.5]], Hexagon: [[0, 0], [3, -1.2], [6, 0], [6.5, 3], [3.5, 4.5], [0.3, 3.2]], Heptagon: [[0, 0], [2.5, -1.3], [5.2, -0.6], [6.4, 1.8], [5, 4.2], [2, 4.6], [-0.4, 2.6]] };
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px"><span style="font-weight:800">Shape:</span>${Object.keys(SH).map((k) => `<button type="button" data-sh="${k}">${k}</button>`).join("")}<span style="flex:1"></span><span style="font-weight:800">Diagonals from:</span><span data-vs></span></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:16px;align-items:center"><div data-g></div><div data-why class="u6x-why" style="font-size:17px"></div></div></div>`;
  const q = (s) => host.querySelector(s), COLS = ["#F2B33D", "#3E7BFA", "#0F9D8A", "#E5484D", "#8E44AD", "#F28C38"];
  let P = SH.Pentagon, v = 0;
  function draw() {
    const n = P.length, T = [...Array(n - 2)].map((_, k) => [v, (v + k + 1) % n, (v + k + 2) % n]);
    const parts = T.map(([a, b, c]) => Math.round(TANGL3(P[a], P[b], P[c]))), whole = Math.round(INTL3(P, v));
    const spec = POLY(P, { labels: ABL3.slice(0, n), diags: T.slice(0, -1).map((t) => [v, t[2]]), tris: T.map((t, k) => ({ v: t, c: COLS[k % 6] })), arcs: T.map(([a, b, c], k) => SUBL3(P, a, b, c, parts[k] + "°", "#23264A")) });
    q("[data-g]").innerHTML = graph(spec, 380).replace("<svg ", '<svg style="width:100%;max-height:50vh" ');
    q("[data-vs]").innerHTML = ABL3.slice(0, n).map((L, i) => `<button type="button" data-v="${i}" style="min-width:34px;${i === v ? "background:#F2B33D" : ""}">${L}</button>`).join(" ");
    q("[data-vs]").querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => { v = +b.dataset.v; draw(); }));
    q("[data-why]").innerHTML = `<b>${n} sides → ${n - 2} triangles</b> from ${ABL3[v]}.<br>The parts at ${ABL3[v]}: ${parts.map((p) => p + "°").join(" + ")} ≈ ${whole}°, the interior angle at ${ABL3[v]}.<br><br>Every triangle adds up to 180°, so all the interior angles of the ${n === 4 ? "quadrilateral" : Object.keys(SH)[n - 4].toLowerCase()} add up to <b>${n - 2} × 180 = ${(n - 2) * 180}°</b>.`;
  }
  q("[data-sh]") && host.querySelectorAll("[data-sh]").forEach((b) => (b.onclick = () => { P = SH[b.dataset.sh]; v = 0; draw(); }));
  draw();
}

// ---------- key words ----------
const QAL3 = FANL3([[35, 100], [60, 40]]);
const KWVIZ = {
  "interior angle": (t) => { const k = Math.floor(t / 1.5) % 2; return { spec: k ? POLY(QAL3, { labels: ABL3.slice(0, 4), diags: [[0, 2]], arcs: [SUBL3(QAL3, 2, 0, 1, "45°"), SUBL3(QAL3, 2, 3, 0, "40°", "#3E7BFA")] }) : POLY(QAL3, { labels: ABL3.slice(0, 4), angs: [{ at: 2, t: "85°" }] }), cap: k ? "Split by a diagonal: 45° + 40°" : "The interior angle at C: 85°" }; },
  diagonal: () => ({ spec: POLY(QAL3, { labels: ABL3.slice(0, 4), diags: [[0, 2]], tris: [{ v: [0, 1, 2] }, { v: [0, 2, 3], c: "#3E7BFA" }] }), cap: "Diagonal AC makes two triangles" }),
  vertex: (t) => { const k = Math.floor(t / 0.9) % 4; return { spec: POLY(QAL3, { labels: ABL3.slice(0, 4), hlv: [k], dots: true }), cap: `Vertex ${ABL3[k]}` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  split: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: POLY(QAL3, { extra: POLYBOX([[-1.2, -2.6], [7.2, 4.6]]), labels: ABL3.slice(0, 4), diags: k ? [[0, 2]] : [], tris: k === 2 ? [{ v: [0, 1, 2] }, { v: [0, 2, 3], c: "#3E7BFA" }] : [], angs: k ? [] : [{ at: 2, t: "?" }] }), step: ["the angle at C", "a diagonal", "two triangles"][k], cap: ["What is the angle at C?", "Draw diagonal AC…", "…and use the two triangles"][k] }; },
  eqn: (t) => { const k = Math.floor(t / 1.4) % 3, Q = FANL3([[50, 50], [60, 50]]); return { spec: POLY(Q, { labels: ABL3.slice(0, 4), diags: [[0, 2]], angs: [{ at: 1, t: "50°" }], arcs: [SUBL3(Q, 0, 1, 2, k === 2 ? "50°" : "x"), SUBL3(Q, 2, 0, 1, k === 2 ? "80°" : "x + 30")] }), step: ["the triangle", "the equation", "solved"][k], cap: ["x, x + 30 and 50° are in one triangle", "x + x + 30 + 50 = 180 → 2x + 80 = 180", "x = 50°"][k] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const PN = { 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon" }, RG = { 5: 108, 6: 120, 8: 135, 9: 140, 10: 144, 12: 150 }, RN = { 5: "pentagon", 6: "hexagon", 8: "octagon", 9: "nonagon", 10: "decagon", 12: "dodecagon" };
  function make(slot, seed) {
    const R = SEEDL3(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label });
    const quad = () => { const a1 = int(30, 55), b = int(80, 115), c1 = 180 - a1 - b, a2 = int(35, 65), c2 = int(35, 65), d = 180 - a2 - c2; if (c1 < 20 || d < 50 || a1 + a2 > 150 || c1 + c2 > 150) return null; return { a1, b, c1, a2, c2, d, P: FANL3([[a1, b], [a2, c2]]) }; };
    const fanN = (n) => { const parts = []; for (let i = 0; i < n - 2; i++) parts.push([int(25, 45), int(55, 90)]); return FANL3(parts); };
    const G = {
      "0-green-0": () => { const Q = quad(); if (!Q) return null; return { q: "Use the diagram. Find angle BCA.", a: `${Q.c1}°`, parts: [N(Q.c1, "Angle (°)")], graph: POLY(Q.P, { labels: ABL3.slice(0, 4), diags: [[0, 2]], angs: [{ at: 1, t: Q.b + "°" }, { at: 3, t: Q.d + "°" }], arcs: [SUBL3(Q.P, 0, 1, 2, Q.a1 + "°"), SUBL3(Q.P, 2, 3, 0, Q.c2 + "°")] }) }; },
      "0-green-1": () => { const Q = quad(); if (!Q) return null; return { q: "Use the diagram. Find angle DAC.", a: `${Q.a2}°`, parts: [N(Q.a2, "Angle (°)")], graph: POLY(Q.P, { labels: ABL3.slice(0, 4), diags: [[0, 2]], angs: [{ at: 1, t: Q.b + "°" }, { at: 3, t: Q.d + "°" }], arcs: [SUBL3(Q.P, 0, 1, 2, Q.a1 + "°"), SUBL3(Q.P, 2, 3, 0, Q.c2 + "°")] }) }; },
      "0-green-2": () => { const n = int(4, 7), P = fanN(n); if (P.some((p) => Math.abs(p[0]) > 40 || Math.abs(p[1]) > 40)) return null; return { q: `Use the diagram. How many triangles do the diagonals from A split this ${PN[n]} into?`, a: `${n - 2}`, parts: [N(n - 2, "Triangles")], graph: POLY(P, { labels: ABL3.slice(0, n), diags: [...Array(n - 3)].map((_, k) => [0, k + 2]) }) }; },
      "0-yellow-0": () => { const Q = quad(); if (!Q) return null; return { q: "Use the diagram. Find the whole interior angle at A.", a: `${Q.a1 + Q.a2}°`, parts: [N(Q.a1 + Q.a2, "Angle (°)")], graph: POLY(Q.P, { labels: ABL3.slice(0, 4), diags: [[0, 2]], angs: [{ at: 1, t: Q.b + "°" }, { at: 3, t: Q.d + "°" }], arcs: [SUBL3(Q.P, 0, 1, 2, Q.a1 + "°"), SUBL3(Q.P, 2, 3, 0, Q.c2 + "°")] }) }; },
      "0-yellow-1": () => { const Q = quad(); if (!Q) return null; return { q: "Use the diagram. Find the whole interior angle at C.", a: `${Q.c1 + Q.c2}°`, parts: [N(Q.c1 + Q.c2, "Angle (°)")], graph: POLY(Q.P, { labels: ABL3.slice(0, 4), diags: [[0, 2]], angs: [{ at: 1, t: Q.b + "°" }, { at: 3, t: Q.d + "°" }], arcs: [SUBL3(Q.P, 0, 1, 2, Q.a1 + "°"), SUBL3(Q.P, 2, 3, 0, Q.c2 + "°")] }) }; },
      "0-yellow-2": () => { const n = pick([5, 6, 8, 10]), I = RG[n], p = int(15, I - 30); return { q: `A regular ${RN[n]} has interior angles of ${I}°. A diagonal splits one of them into ${p}° and x. Find x.`, a: `${I - p}°`, parts: [N(I - p, "x (°)")] }; },
      "0-red-0": () => { const n = int(4, 7), P = fanN(n); if (P.some((p) => Math.abs(p[0]) > 40 || Math.abs(p[1]) > 40)) return null; return { q: `Use the diagram. What do the interior angles of the ${PN[n]} add up to?`, a: `${(n - 2) * 180}°`, parts: [N((n - 2) * 180, "Total (°)")], graph: POLY(P, { labels: ABL3.slice(0, n), diags: [...Array(n - 3)].map((_, k) => [0, k + 2]) }) }; },
      "0-red-1": () => { const k = pick([2, 3, 4]), p = int(15, 40), a = 180 - (k + 1) * p; if (a < 20) return null; return { q: `Triangle ABC is inside a polygon. Angle BAC is ${a}° and angle ABC is ${k === 2 ? "twice" : k === 3 ? "three times" : "four times"} angle BCA. Find angle BCA.`, a: `${p}°`, parts: [N(p, "Angle (°)")] }; },
      "0-red-2": () => { const Q = quad(); if (!Q) return null; const whole = R() < 0.4, o = ["Yes", "No: it is only part of the angle at A"], v = whole ? 0 : 1;
        return { q: "Use the diagram. Is angle p an interior angle of the quadrilateral?", a: o[v], parts: [C(o, v, "Interior?")], graph: POLY(Q.P, { labels: ABL3.slice(0, 4), diags: [[0, 2]], angs: whole ? [{ at: 0, t: "p" }] : [], arcs: whole ? [] : [SUBL3(Q.P, 0, 1, 2, "p")] }) }; },
      "1-green-0": () => { const x = int(30, 60), c = 5 * int(2, 8), b = 180 - 2 * x - c; if (b < 30 || b > 110) return null; return { q: `Use the diagram. In triangle ABC, what do x and x + ${c} add up to?`, a: `${180 - b}°`, parts: [N(180 - b, "Total (°)")], graph: GR1(x, c, b) }; },
      "1-green-1": () => { const x = int(30, 60), c = 5 * int(2, 8), b = 180 - 2 * x - c; if (b < 30 || b > 110) return null; return { q: "Use the diagram. Find x.", a: `${x}°`, parts: [N(x, "x (°)")], graph: GR1(x, c, b) }; },
      "1-green-2": () => { const x = int(30, 60), c = 5 * int(2, 8), b = 180 - 2 * x - c; if (b < 30 || b > 110) return null; return { q: `Use the diagram. Find angle BCA (x + ${c}).`, a: `${x + c}°`, parts: [N(x + c, "Angle (°)")], graph: GR1(x, c, b) }; },
      "1-yellow-0": () => { const x = int(30, 50), k = pick([2, 3]), d = 5 * int(2, 10), v = k * x - d; if (v < 20 || v > 90) return null; return { q: `In a diagram, x = ${x}°. Angle CAD is ${k}x − ${d}. Find angle CAD.`, a: `${v}°`, parts: [N(v, "Angle (°)")] }; },
      "1-yellow-1": () => { const n = pick([5, 6, 8, 9, 10, 12]), v = (180 - RG[n]) / 2; return { q: `${ABL3.slice(0, 3).join("")}… is a regular ${RN[n]} with interior angles of ${RG[n]}°. Find angle BAC.`, a: `${v}°`, parts: [N(v, "Angle (°)")] }; },
      "1-yellow-2": () => { const c = pick([[1, 2, 3, 4], [1, 1, 2, 2], [2, 3, 3, 4], [1, 2, 2, 3], [1, 3, 4, 4], [3, 4, 5, 6], [1, 1, 1, 3]]), s = c[0] + c[1] + c[2] + c[3]; if (360 % s) return null; const f = (k) => (k === 1 ? "x" : k + "x");
        return { q: `A quadrilateral has angles ${c.slice(0, 3).map(f).join(", ")} and ${f(c[3])}. Find x.`, a: `${360 / s}°`, parts: [N(360 / s, "x (°)")] }; },
      "1-red-0": () => { const x = int(30, 55), c = 5 * int(2, 7), b = 180 - 2 * x - c, c2 = int(35, 60); if (b < 30 || b > 110) return null; return { q: `Use the diagram. In triangle ABC the angles are x, x + ${c} and ${b}°. Angle ACD is ${c2}°. Find the whole interior angle at C.`, a: `${x + c + c2}°`, parts: [N(x + c + c2, "Angle (°)")], graph: GR1(x, c, b, c2) }; },
      "1-red-1": () => { const n = pick([5, 6, 8, 10, 12]), v = 180 / n; return { q: `The diagonals from A split the ${RG[n]}° interior angle of a regular ${RN[n]} into ${n - 2} equal parts. Find one part.`, a: `${v}°`, parts: [N(v, "Angle (°)")] }; },
      "1-red-2": () => { const n = int(5, 10), nm = { 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon" }[n]; return { q: `${/^[aeiou]/.test(nm) ? "An" : "A"} ${nm} is split into ${n - 2} triangles by diagonals from one vertex. What do its interior angles add up to?`, a: `${(n - 2) * 180}°`, parts: [N((n - 2) * 180, "Total (°)")] }; },
    };
    function GR1(x, c, b, c2) { const a2 = int(40, 60), C2 = c2 || int(35, 60), P = FANL3([[x, b], [a2, C2]]); return POLY(P, { labels: ABL3.slice(0, 4), diags: [[0, 2]], angs: [{ at: 1, t: b + "°" }], arcs: [SUBL3(P, 0, 1, 2, "x"), SUBL3(P, 2, 0, 1, `x + ${c}`)].concat(c2 ? [SUBL3(P, 2, 3, 0, c2 + "°")] : []) }); }
    let out = null; for (let k = 0; k < 40 && !out; k++) out = (G[slot] || G["0-green-0"])();
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Which triangle is it in? 180 − the other two.", look: [/BCA/] }, "0-green-1": { how: 0, t: "Use triangle ACD.", look: [/DAC/] },
    "0-green-2": { how: 0, t: "Count the shaded regions: n − 2.", look: [/triangles/] }, "0-yellow-0": { how: 1, t: "Find the missing part, then add the parts.", look: [/whole/] },
    "0-yellow-1": { how: 1, t: "Find angle BCA, then add angle ACD.", look: [/whole/] }, "0-yellow-2": { how: 2, t: "Whole − the part you know.", look: [/splits/] },
    "0-red-0": { how: 1, t: "Count the triangles, × 180.", look: [/add up/] }, "0-red-1": { how: 0, t: "Call angle BCA p. Then the triangle is p, kp and the angle you know.", look: [/times|twice/] },
    "0-red-2": { how: 1, t: "Is it the whole angle at a vertex, or only part of it?", look: [/interior/] }, "1-green-0": { how: 0, t: "180 − the angle you know.", look: [/add up/] },
    "1-green-1": { how: 0, t: "2x + the numbers = 180.", look: [/Find x/] }, "1-green-2": { how: 0, t: "Find x first, then add.", look: [/BCA/] },
    "1-yellow-0": { how: 0, t: "Put x into the expression.", look: [/CAD/] }, "1-yellow-1": { how: 1, t: "(180 − interior angle) ÷ 2.", look: [/BAC/] },
    "1-yellow-2": { how: 2, t: "Add the x's: they make 360.", look: [/quadrilateral/] }, "1-red-0": { how: 0, t: "Find x, then BCA, then add ACD.", look: [/whole/] },
    "1-red-1": { how: 1, t: "Interior angle ÷ the number of parts.", look: [/parts/] }, "1-red-2": { how: 2, t: "Number of triangles × 180.", look: [/add up/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Angles from equations", intro: "A new triangle every time. Pick your level.",
  note: "Easy: an angle in a triangle. Medium: x from a triangle. Hard: x from a quadrilateral.",
  make(level) {
    const R = SEEDL3(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const a = int(20, 70), b = int(60, 120); return { q: `In triangle ABC, angle ABC is ${b}° and angle BAC is ${a}°. Find angle BCA.`, ans: 180 - a - b, work: `180 − ${a} − ${b} = ${180 - a - b}°.` }; }
    for (;;) { const k = int(2, 5), x = int(10, 40), c = level === "medium" ? 180 - (k + 1) * x : 360 - (k + 2) * x;
      if (c > 20 && c < (level === "medium" ? 140 : 250)) return level === "medium" ? { q: `A triangle has angles x, ${k}x and ${c}°. Find x.`, ans: x, work: `${k + 1}x = ${180 - c}, so x = ${x}°.` } : { q: `A quadrilateral has angles x, x, ${k}x and ${c}°. Find x.`, ans: x, work: `${k + 2}x = ${360 - c}, so x = ${x}°.` }; }
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U11ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["0-yellow-0", 0], ["0-yellow-1", 0], ["0-red-0", 0], ["0-red-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1], ["1-yellow-0", 1], ["1-red-0", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PDL3 = FANL3([[30, 110], [50, 65], [25, 35]]);
const PRACTICE_VIS = { title: "practice diagram", sub: "Diagram 1: pentagon ABCDE split by the diagonals AC and AD.", items: [
  { label: "Diagram 1", spec: POLY(PDL3, { labels: ABL3.slice(0, 5), diags: [[0, 2], [0, 3]], angs: [{ at: 1, t: "110°" }, { at: 4, t: "120°" }], arcs: [SUBL3(PDL3, 0, 1, 2, "30°"), SUBL3(PDL3, 0, 2, 3, "50°"), SUBL3(PDL3, 2, 3, 0, "65°"), SUBL3(PDL3, 0, 3, 4, "25°")] }) }] };

// ---------- Build it up: a whole interior angle ----------
const BUILDUP = (() => {
  const mix = () => { for (;;) { const a1 = 30 + Math.floor(Math.random() * 25), b = 85 + Math.floor(Math.random() * 30), c1 = 180 - a1 - b, a2 = 40 + Math.floor(Math.random() * 25), d = 70 + Math.floor(Math.random() * 20), c2 = 180 - a2 - d; if (c1 >= 20 && c2 >= 25) return { a1, b, c1, a2, d, c2, P: FANL3([[a1, b], [a2, c2]]) }; } };
  const s1 = (M) => ({ kind: "num", ans: M.c1, label: "Angle BCA (°)", why: () => `180 − ${M.b} − ${M.a1} = ${M.c1}`, hint: "triangle ABC" });
  const s2 = (M) => ({ kind: "num", ans: M.c2, label: "Angle ACD (°)", why: () => `180 − ${M.d} − ${M.a2} = ${M.c2}`, hint: "triangle ACD" });
  const s3 = (M) => ({ kind: "num", ans: M.c1 + M.c2, label: "The whole angle at C (°)", why: () => `${M.c1} + ${M.c2} = ${M.c1 + M.c2}`, hint: "add the parts" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: "Find the interior angle of the quadrilateral at C.", spec: POLY(M.P, { labels: ABL3.slice(0, 4), diags: [[0, 2]], angs: [{ at: 1, t: M.b + "°" }, { at: 3, t: M.d + "°" }], arcs: [SUBL3(M.P, 0, 1, 2, M.a1 + "°"), SUBL3(M.P, 0, 2, 3, M.a2 + "°")] }), steps: steps(M) }; } });
  return { 0: { title: "a whole interior angle", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Part 1", "New: the first triangle.", (M) => [s1(M)]), card("Part 2", "New: the second triangle.", (M) => [s1(M), s2(M)]), card("Whole", "New: add the parts.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
