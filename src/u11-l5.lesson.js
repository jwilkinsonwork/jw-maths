// U11-L5 Sum of interior angles of a polygon: lesson-specific interactive code
const SEEDL5 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NML5 = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon", 12: "dodecagon" };
const AN5 = (n) => (/^[aeiou]/.test(NML5[n] || "") ? "an " : "a ") + (NML5[n] || `${n}-sided polygon`);
const ABL5 = ["A", "B", "C", "D", "E", "F", "G", "H"];
const COLL5 = ["#F2B33D", "#3E7BFA", "#0F9D8A", "#E5484D", "#8E44AD", "#F28C38"];
const SPLITL5 = (P, o = {}) => { const n = P.length; return POLY(P, { diags: [...Array(Math.max(0, n - 3))].map((_, k) => [0, k + 2]), tris: [...Array(n - 2)].map((_, k) => ({ v: [0, k + 1, k + 2], c: COLL5[k % 6] })), ...o }); };
const INTL5 = (P, i) => { const n = P.length, p = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n], ccw = P.reduce((s, q, k) => s + q[0] * P[(k + 1) % n][1] - P[(k + 1) % n][0] * q[1], 0) >= 0;
  const t = ccw ? Math.atan2(a[1] - p[1], a[0] - p[0]) - Math.atan2(b[1] - p[1], b[0] - p[0]) : Math.atan2(b[1] - p[1], b[0] - p[0]) - Math.atan2(a[1] - p[1], a[0] - p[0]); return ((((t * 180) / Math.PI) % 360) + 360) % 360; };
const SHL5 = { hex: [[0, 0], [3, -0.5], [5, 1.5], [4.5, 4], [1.5, 4.5], [-0.5, 2.5]], lh: [[0, 0], [4, 0], [4, 1.5], [1.5, 1.5], [1.5, 3.5], [0, 3.5]], pent: [[0, 0], [4, 0], [5, 2], [2.5, 4], [0, 2.5]],
  pcc: [[0, 0], [4, 0], [4, 3], [2, 1.2], [0, 3]], chev: [[0, 0], [2, 1.5], [4, 0], [4, 2], [2, 3.5], [0, 2]], dp: [[0, 0], [5, 0], [5, 3], [2.5, 1.5], [0, 3]], h7: [[0, 0], [3, -0.8], [5.5, 0.5], [6, 3], [4, 5], [1, 4.6], [-0.8, 2.4]],
  arr: [[0, 0], [2, 1.678], [4, 0], [2, 5.495]], quad: [[0, 0], [4, 0.5], [3.5, 3], [0.5, 2.5]], oct: [[0, 0], [2, -0.6], [4, 0], [5, 2], [4.4, 4], [2.4, 4.8], [0.4, 4.2], [-0.6, 2]] };

// ---------- explorer: same sum, any shape ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation());
  const START = { 4: [[1, 1], [6, 0.5], [7, 4], [2.5, 5]], 5: [[1, 0.5], [6, 0.5], [7.5, 3.5], [4, 5.5], [0.5, 3.5]], 6: [[1, 0.5], [4, 0], [7, 1], [7.5, 4], [4, 5.5], [0.5, 4]], 7: [[1, 0.5], [4, 0], [6.8, 1], [7.8, 3.6], [5.5, 5.6], [2.3, 5.5], [0.3, 3]] };
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="gap:6px"><span style="font-weight:800">Sides:</span>${[4, 5, 6, 7].map((n) => `<button type="button" data-n="${n}">${n}</button>`).join("")}<span style="flex:1"></span><button type="button" data-reset>Reset</button></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:16px;align-items:center"><div data-g style="touch-action:none;cursor:grab"></div><div data-why class="u6x-why" style="font-size:18px"></div></div></div>`;
  const q = (s) => host.querySelector(s), BOX = [[-0.2, -0.3], [8.2, 6.1]], PX = 380, PADF = 1.5;
  const GEO = () => { const W = PX * 1.35, H = PX, fs = Math.max(13, PX / 14), pad = fs * PADF, [[x0, y0], [x1, y1]] = BOX, k = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0)), ox = (W - (x1 - x0) * k) / 2, oy = (H - (y1 - y0) * k) / 2; return { x: (sx) => x0 + (sx - ox) / k, y: (sy) => y0 + (H - oy - sy) / k }; };
  let n = 6, P = START[6].map((p) => [...p]), drag = -1;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const segX = (a, b, c, d) => { const d1 = cross(c, d, a), d2 = cross(c, d, b), d3 = cross(a, b, c), d4 = cross(a, b, d); return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0)); };
  const simple = (T) => { for (let i = 0; i < T.length; i++) for (let j = i + 2; j < T.length; j++) { if (i === 0 && j === T.length - 1) continue; if (segX(T[i], T[(i + 1) % T.length], T[j], T[(j + 1) % T.length])) return false; } return true; };
  function draw() {
    const A = P.map((_, i) => Math.round(INTL5(P, i))), S = (n - 2) * 180, fix = S - A.reduce((s, a) => s + a, 0); A[A.length - 1] += fix;
    const rf = A.filter((a) => a > 180).length;
    q("[data-g]").innerHTML = graph(POLY(P, { labels: ABL5.slice(0, n), dots: true, pad: PADF, extra: POLYBOX(BOX), angs: A.map((a, i) => ({ at: i, t: a + "°", r: 0.9, c: a > 180 ? "#8E44AD" : "#E5484D" })) }), PX).replace("<svg ", '<svg style="width:100%;max-height:52vh" ');
    q("[data-why]").innerHTML = `<b>${AN5(n)[0].toUpperCase() + AN5(n).slice(1)}</b>: ${n - 2} internal triangles.<br>${A.map((a) => a + "°").join(" + ")}<br>= <b>${S}°</b><br><br>${rf ? `<span style="color:#8E44AD"><b>${rf} reflex interior angle${rf > 1 ? "s" : ""}</b>: still part of the ${S}°.</span>` : "Convex: no reflex angles."}`;
    host.querySelectorAll("[data-n]").forEach((b) => (b.style.background = +b.dataset.n === n ? "#F2B33D" : ""));
  }
  const toM = (e) => { const svg = q("[data-g] svg"), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse()), G = GEO(); return [G.x(p.x), G.y(p.y)]; };
  const g = q("[data-g]");
  g.addEventListener("pointerdown", (e) => { const m = toM(e); let best = -1, bd = 0.9; P.forEach((p, i) => { const d = Math.hypot(p[0] - m[0], p[1] - m[1]); if (d < bd) { bd = d; best = i; } }); if (best >= 0) { drag = best; g.setPointerCapture(e.pointerId); e.preventDefault(); } });
  g.addEventListener("pointermove", (e) => { if (drag < 0) return; const m = toM(e), np = [Math.max(0, Math.min(8, m[0])), Math.max(-0.1, Math.min(5.9, m[1]))], T = P.map((p, i) => (i === drag ? np : p));
    const area = T.reduce((s, p, k) => s + p[0] * T[(k + 1) % T.length][1] - T[(k + 1) % T.length][0] * p[1], 0) / 2;
    if (area > 2 && simple(T) && T.every((_, i) => { const a = INTL5(T, i); return a > 5 && a < 355 && Math.abs(a - 180) > 2; })) { P = T; draw(); } });
  const up = () => (drag = -1); g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
  host.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => { n = +b.dataset.n; P = START[n].map((p) => [...p]); draw(); }));
  q("[data-reset]").onclick = () => { P = START[n].map((p) => [...p]); draw(); };
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  "angle sum": (t) => { const k = Math.floor(t / 1.4) % 3, P = [REG(6), SHL5.chev, SHL5.lh][k]; return { spec: SPLITL5(P), cap: "Any hexagon: 4 triangles, <b>720°</b>" }; },
  "interior angle": (t) => { const k = Math.floor(t / 0.9) % 5; return { spec: POLY(SHL5.dp, { angs: [{ at: k, t: ["90°", "90°", "60°", "240°", "60°"][k] }] }), cap: "Inside the shape, at a vertex" }; },
  "reflex angle": () => ({ spec: POLY(SHL5.arr, { angs: [{ at: 1, t: "260°", c: "#8E44AD" }] }), cap: "A reflex interior angle: 260°" }),
  concave: () => ({ spec: POLY(SHL5.lh, { angs: [{ at: 3, t: "270°", c: "#8E44AD" }] }), cap: "A corner points inwards: concave" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  intri: (t) => { const k = Math.floor(t / 1.2) % 4, P = [REG(6), SHL5.hex, SHL5.chev, SHL5.lh][k]; return { spec: SPLITL5(P), step: ["regular", "irregular", "concave", "concave"][k], cap: "4 internal triangles: <b>720°</b>, every hexagon" }; },
  reflexin: (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: POLY(SHL5.dp, { angs: k ? [{ at: 3, t: "240°", c: "#8E44AD" }] : [{ at: 3, t: "120°", out: true, c: "#9AA5BF" }] }), step: k ? "interior" : "not interior", cap: k ? "Inside the shape: <b>240°</b> is the interior angle" : "Outside the shape: not an interior angle" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const POOL = [SHL5.quad, SHL5.pent, SHL5.pcc, SHL5.hex, SHL5.lh, SHL5.chev, SHL5.h7, SHL5.oct, REG(5), REG(6), REG(8)];
  function make(slot, seed) {
    const R = SEEDL5(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label });
    const shuf = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const marked = () => { const P = pick([SHL5.dp, SHL5.pcc, SHL5.lh, SHL5.chev]), n = P.length, L = shuf(["a", "b", "c", "d", "e", "p", "q", "r"]), ty = shuf([...Array(n)].map((_, i) => pick(["int", "int", "out", "none"]))); let k = 0, c = 0; const angs = [];
      ty.forEach((t, i) => { if (t === "int") { angs.push({ at: i, t: L[k++] }); c++; } else if (t === "out") angs.push({ at: i, t: L[k++], out: true }); }); if (!c || c === angs.length) return null; return { spec: POLY(P, { angs }), c, n }; };
    const G = {
      "0-green-0": () => { const P = pick(POOL); return { q: `Use the diagram. How many internal triangles does this ${NML5[P.length]} split into?`, a: `${P.length - 2}`, parts: [N(P.length - 2, "Triangles")], graph: SPLITL5(P) }; },
      "0-green-1": () => { const P = pick(POOL); return { q: `Use the diagram. What is the angle sum of this ${NML5[P.length]}?`, a: `${(P.length - 2) * 180}°`, parts: [N((P.length - 2) * 180, "Angle sum (°)")], graph: SPLITL5(P) }; },
      "0-green-2": () => { const n = int(4, 12); return { q: `How many internal triangles does ${AN5(n)} split into from one vertex?`, a: `${n - 2}`, parts: [N(n - 2, "Triangles")] }; },
      "0-yellow-0": () => { const n = int(7, 14); return { q: `What is the angle sum of ${AN5(n)}?`, a: `${(n - 2) * 180}°`, parts: [N((n - 2) * 180, "Angle sum (°)")] }; },
      "0-yellow-1": () => { const n = int(5, 7), a = 5 * int(18, 26), v = (n - 2) * 180 - (n - 1) * a; if (v <= 20 || v >= 340) return null; return { q: `${AN5(n)[0].toUpperCase() + AN5(n).slice(1)} has ${{ 4: "four", 5: "five", 6: "six" }[n - 1]} angles of ${a}°. Find the last angle.`, a: `${v}°`, parts: [N(v, "Angle (°)")] }; },
      "0-yellow-2": () => { const n = int(5, 6), S = (n - 2) * 180, ok = R() < 0.5; let A; for (let t = 0; t < 50; t++) { A = [...Array(n - 1)].map(() => 5 * int(18, 30)); const last = S - A.reduce((s, x) => s + x, 0) + (ok ? 0 : pick([-20, -10, 10, 20])); if (last > 60 && last < 175) { A.push(last); break; } A = null; } if (!A) return null;
        const tot = A.reduce((s, x) => s + x, 0); return { q: `What do ${A.map((x) => x + "°").join(", ").replace(/, ([^,]*)$/, " and $1")} add up to? Could they be the angles of ${AN5(n)}?`, a: `${tot}°: ${ok ? "yes" : "no"}`, parts: [N(tot, "Total (°)")] }; },
      "0-red-0": () => { const a = int(85, 105), v = 720 - 5 * a; return { q: `A concave hexagon has five angles of ${a}°. Find the sixth angle.`, a: `${v}°`, parts: [N(v, "Angle (°)")] }; },
      "0-red-1": () => { const who = pick(["Mo", "Ava", "Kai", "Isla"]), n = pick([5, 6, 7, 8]), [cl, yes] = pick([[`a concave ${NML5[n]} has a smaller angle sum than a regular ${NML5[n]}`, 0], [`a regular ${NML5[n]} has a bigger angle sum than an irregular one`, 0], [`every ${NML5[n]} has an angle sum of ${(n - 2) * 180}°`, 1]]);
        const o = ["Yes", `No: every ${NML5[n]}'s angles add up to ${(n - 2) * 180}°`]; return { q: `${who} says ${cl}. Is that right?`, a: o[yes ? 0 : 1], parts: [C(o, yes ? 0 : 1, "Right?")] }; },
      "0-red-2": () => { const n = int(7, 20); return { q: `A polygon's interior angles add up to ${(n - 2) * 180}°. How many internal triangles does it split into from one vertex?`, a: `${n - 2}`, parts: [N(n - 2, "Triangles")] }; },
      "1-green-0": () => { const M = marked(); if (!M) return null; return { q: `Use the diagram. How many of the marked angles are interior angles of the ${NML5[M.n]}?`, a: `${M.c}`, parts: [N(M.c, "Interior angles")], graph: M.spec }; },
      "1-green-1": () => { const P = pick([SHL5.dp, SHL5.lh, SHL5.pcc, SHL5.arr]), i = P === SHL5.lh ? 3 : 1 + (P === SHL5.dp || P === SHL5.pcc ? 2 : 0), inside = R() < 0.5, o = ["Yes: it is inside the shape", "No: it is outside the shape"];
        return { q: "Use the diagram. Is the angle s an interior angle of the shape?", a: o[inside ? 0 : 1], parts: [C(o, inside ? 0 : 1, "Interior?")], graph: POLY(P, { angs: [{ at: i, t: "s", out: !inside }] }) }; },
      "1-green-2": () => { const n = pick([4, 5, 6, 7, 8]); return { q: `What is the angle sum of ${AN5(n)}?`, a: `${(n - 2) * 180}°`, parts: [N((n - 2) * 180, "Angle sum (°)")] }; },
      "1-yellow-0": () => { const a = 90, c = 5 * int(9, 14), v = 540 - 2 * a - 2 * c; return { q: `Use the diagram. A concave pentagon has angles of 90°, 90°, ${c}° and ${c}°. Find its reflex angle s.`, a: `${v}°`, parts: [N(v, "Angle (°)")], graph: POLY(SHL5.dp, { angs: [{ at: 0, right: true }, { at: 1, right: true }, { at: 2, t: c + "°" }, { at: 4, t: c + "°" }, { at: 3, t: "s" }] }) }; },
      "1-yellow-1": () => { const a = 5 * int(3, 8), b = 5 * int(4, 14), v = 360 - 2 * a - b; return { q: `An arrowhead has angles of ${a}°, ${b}° and ${a}°. Find its reflex angle.`, a: `${v}°`, parts: [N(v, "Angle (°)")] }; },
      "1-yellow-2": () => { const P = pick([SHL5.pent, SHL5.hex, SHL5.dp, SHL5.quad]), i = P === SHL5.dp ? 3 : int(0, P.length - 1), a = P === SHL5.dp ? 5 * int(44, 52) : 5 * int(14, 30); return { q: `Use the diagram. The interior angle at this vertex is ${a}°. Find the angle w outside it.`, a: `${360 - a}°`, parts: [N(360 - a, "Angle (°)")], graph: POLY(P, { angs: [{ at: i, t: a + "°" }, { at: i, t: "w", out: true }] }) }; },
      "1-red-0": () => { const n = pick([6, 7]), a = int(85, 110), v = (n - 2) * 180 - (n - 1) * a; if (v <= 185 || v >= 340) return null; return { q: `A concave ${NML5[n]} has ${n === 6 ? "five" : "six"} angles of ${a}°. Find the reflex angle.`, a: `${v}°`, parts: [N(v, "Angle (°)")] }; },
      "1-red-1": () => { const P = pick([SHL5.dp, SHL5.pcc, SHL5.lh]), i = P === SHL5.lh ? 1 : 1; return { q: "Use the diagram. Angle q is outside the shape at a corner where the interior angle is 90°. What is q?", a: "270°", parts: [N(270, "Angle (°)")], graph: POLY(P, { angs: [{ at: i, right: true }, { at: i, t: "q", out: true }] }) }; },
      "1-red-2": () => { const [n, k] = pick([[5, 3], [6, 3], [4, 1], [4, 2], [5, 2], [6, 4], [7, 4]]), ok = k < n - 2, o = ["Yes", `No: ${k} reflex angles add to more than ${(n - 2) * 180}°`]; return { q: `Can ${AN5(n)} have ${["", "one", "two", "three", "four"][k]} reflex angle${k > 1 ? "s" : ""}?`, a: o[ok ? 0 : 1], parts: [C(o, ok ? 0 : 1, "Possible?")] }; },
    };
    let out = null; for (let k = 0; k < 40 && !out; k++) out = (G[slot] || G["0-green-0"])();
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Count the shaded triangles: sides − 2.", look: [/triangles/] }, "0-green-1": { how: 0, t: "Triangles × 180.", look: [/angle sum/] },
    "0-green-2": { how: 0, t: "Sides − 2.", look: [/triangles/] }, "0-yellow-0": { how: 0, t: "(n − 2) × 180.", look: [/angle sum/] },
    "0-yellow-1": { how: 2, t: "Angle sum − the angles you know.", look: [/last/] }, "0-yellow-2": { how: 2, t: "Add them, then compare with the angle sum.", look: [/add up/] },
    "0-red-0": { how: 2, t: "720 − the five angles.", look: [/sixth/] }, "0-red-1": { how: 1, t: "Same number of sides: same angle sum.", look: [/right/] },
    "0-red-2": { how: 0, t: "Angle sum ÷ 180.", look: [/triangles/] }, "1-green-0": { how: 0, t: "Inside the shape, at a vertex: reflex counts.", look: [/interior/] },
    "1-green-1": { how: 0, t: "Is the angle inside the shape?", look: [/interior/] }, "1-green-2": { how: 1, t: "(n − 2) × 180.", look: [/angle sum/] },
    "1-yellow-0": { how: 1, t: "540 − the angles you know.", look: [/reflex/] }, "1-yellow-1": { how: 1, t: "360 − the three angles.", look: [/reflex/] },
    "1-yellow-2": { how: 2, t: "Angles round a point: 360°.", look: [/outside/] }, "1-red-0": { how: 1, t: "Angle sum − the equal angles.", look: [/reflex/] },
    "1-red-1": { how: 2, t: "360 − 90.", look: [/outside/] }, "1-red-2": { how: 1, t: "Each reflex angle is more than 180°. Compare with the angle sum.", look: [/reflex/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Angle sums", intro: "A new polygon every time. Pick your level.",
  note: "Easy: an angle sum. Medium: a missing angle. Hard: a reflex angle in a concave polygon.",
  make(level) {
    const R = SEEDL5(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), n = int(5, 9), S = (n - 2) * 180;
    if (level === "easy") return { q: `What is the angle sum of a polygon with ${n} sides?`, ans: S, work: `(${n} − 2) × 180 = ${S}°.` };
    for (;;) { const A = [...Array(n - 1)].map(() => (level === "medium" ? int(95, 160) : int(70, 120))), v = S - A.reduce((s, x) => s + x, 0);
      if (level === "medium" ? v > 40 && v < 175 : v > 185 && v < 340) return { q: `A polygon with ${n} sides has angles ${A.join("°, ")}° and one more. Find the last angle.`, ans: v, work: `${S} − ${A.reduce((s, x) => s + x, 0)} = ${v}°.` }; }
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U11ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-yellow-1", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-yellow-0", 1], ["1-yellow-2", 1], ["1-red-1", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice shapes", sub: "Shapes 1: four polygons, A to D.", items: [
  { label: "Shapes 1", spec: POLYS([{ pts: SHL5.pent }, { pts: SHL5.lh }, { pts: REG(8) }, { pts: SHL5.arr }], { cols: 4 }) }] };

// ---------- Build it up: a reflex interior angle ----------
const BUILDUP = (() => {
  const mix = () => { const a = 5 * (3 + Math.floor(Math.random() * 6)), b = 5 * (4 + Math.floor(Math.random() * 10)); return { a, b, P: [[0, 0], [2, 1.2 + Math.random()], [4, 0], [2, 4 + Math.random() * 1.5]] }; };
  const s1 = (M) => ({ kind: "num", ans: 360, label: "Angle sum of a quadrilateral (°)", why: () => "2 × 180 = 360", hint: "2 triangles" });
  const s2 = (M) => ({ kind: "num", ans: 2 * M.a + M.b, label: "The three angles you know, added (°)", why: () => `${M.a} + ${M.b} + ${M.a} = ${2 * M.a + M.b}`, hint: "add them" });
  const s3 = (M) => ({ kind: "num", ans: 360 - 2 * M.a - M.b, label: "The reflex angle (°)", why: () => `360 − ${2 * M.a + M.b} = ${360 - 2 * M.a - M.b}`, hint: "angle sum − the others" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `An arrowhead has angles of ${M.a}°, ${M.b}° and ${M.a}°. Find its reflex angle.`, spec: POLY(M.P, { angs: [{ at: 0, t: M.a + "°" }, { at: 3, t: M.b + "°" }, { at: 2, t: M.a + "°" }, { at: 1, t: "?" }] }), steps: steps(M) }; } });
  return { 1: { title: "a reflex interior angle", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Angle sum", "New: the angle sum.", (M) => [s1(M)]), card("The others", "New: add the angles you know.", (M) => [s1(M), s2(M)]), card("Reflex", "New: subtract.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
