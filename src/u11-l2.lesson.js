// U11-L2 Interior angles 1: lesson-specific interactive code
const SEEDL2 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ANGL2 = (P, i) => { const n = P.length, p = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n], t = Math.abs(Math.atan2(a[1] - p[1], a[0] - p[0]) - Math.atan2(b[1] - p[1], b[0] - p[0])); return (Math.min(t, 2 * Math.PI - t) * 180) / Math.PI; };
const BARL2 = (segs, top = "180°") => BMOD([["", segs.map(([w, t, c]) => ({ w, t, c }))]], { top });
const RATIOBARL2 = (r) => BARL2(r.flatMap((k, i) => Array(k).fill([1, "", ["accent1", "accent3", "accent2"][i]])));

// ---------- explorer: drag the corners ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><label style="font-weight:700"><input type="checkbox" data-out> Show angles that are NOT interior angles</label><span style="flex:1"></span><button type="button" data-reset>Reset</button></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:16px;align-items:center"><div data-g style="touch-action:none;cursor:grab"></div><div data-why class="u6x-why" style="font-size:19px"></div></div></div>`;
  const q = (s) => host.querySelector(s), BOX = [[-1, -1], [9, 6.5]], PX = 380;
  let P = [[0.5, 0.5], [7.5, 0.5], [3, 5]], drag = -1;
  function draw() {
    const out = q("[data-out]").checked, A = [0, 1, 2].map((i) => Math.round(ANGL2(P, i)));
    const fix = 180 - A[0] - A[1] - A[2]; A[2] += fix; // whole-degree display that still totals 180
    const spec = POLY(P, { labels: ["A", "B", "C"], dots: true, extra: POLYBOX(BOX), angs: [0, 1, 2].map((i) => ({ at: i, t: A[i] + "°" })).concat(out ? [{ at: 2, t: 360 - A[2] + "°", out: true, c: "#9AA5BF" }] : []), ext: out ? [{ at: 1, t: 180 - A[1] + "°", c: "#9AA5BF", len: 0.25 }] : [] });
    q("[data-g]").innerHTML = graph(spec, PX).replace("<svg ", '<svg style="width:100%;max-height:52vh" ');
    q("[data-why]").innerHTML = `<b>Interior angles</b><br>A = ${A[0]}°, B = ${A[1]}°, C = ${A[2]}°<br>Total: <b>${A[0]} + ${A[1]} + ${A[2]} = 180°</b>` + (out ? `<br><br><span style="color:#6B7591"><b>Not interior:</b> ${360 - A[2]}° outside C, ${180 - A[1]}° outside B. They aren't inside the triangle, so they're not in the 180°.</span>` : "");
  }
  const toM = (e) => { const svg = q("[data-g] svg"), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse()), G = POLYGEO(BOX, PX, 1.35, true); return [G.x(p.x), G.y(p.y)]; };
  const g = q("[data-g]");
  g.addEventListener("pointerdown", (e) => { const m = toM(e); let best = -1, bd = 0.9; P.forEach((p, i) => { const d = Math.hypot(p[0] - m[0], p[1] - m[1]); if (d < bd) { bd = d; best = i; } }); if (best >= 0) { drag = best; g.setPointerCapture(e.pointerId); e.preventDefault(); } });
  g.addEventListener("pointermove", (e) => { if (drag < 0) return; const m = toM(e), np = [Math.max(-0.8, Math.min(8.8, m[0])), Math.max(-0.8, Math.min(6.3, m[1]))], T = P.map((p, i) => (i === drag ? np : p));
    const area = (T[1][0] - T[0][0]) * (T[2][1] - T[0][1]) - (T[2][0] - T[0][0]) * (T[1][1] - T[0][1]); if (area > 1.2 && [0, 1, 2].every((i) => ANGL2(T, i) > 4)) { P = T; draw(); } });
  const up = () => (drag = -1); g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
  q("[data-out]").addEventListener("change", draw); q("[data-reset]").onclick = () => { P = [[0.5, 0.5], [7.5, 0.5], [3, 5]]; draw(); };
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  "interior angle": (t) => { const k = Math.floor(t / 1.2) % 3; return { spec: POLY(TRI(55, 60), { angs: [{ at: k, t: "inside" }], hlv: [k] }), cap: "Inside the shape, at a vertex" }; },
  "reflex angle": (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: k ? POLY([[0, 0], [2, 1], [4, 0], [2, 3]], { angs: [{ at: 1, t: "233°" }] }) : POLY(TRI(55, 60), { angs: [{ at: 2, t: "295°", out: true }] }), cap: "More than 180° but less than 360°" }; },
  vertex: (t) => { const k = Math.floor(t / 0.9) % 3; return { spec: POLY(TRI(55, 60), { hlv: [k], dots: true, labels: ["A", "B", "C"] }), cap: `Vertex ${"ABC"[k]}: where two sides meet` }; },
  "angle sum": (t) => { const k = Math.floor(t / 1.5) % 3, T = [[55, 60], [30, 40], [90, 35]][k]; return { spec: POLY(TRI(T[0], T[1]), { angs: [{ at: 0, t: T[0] + "°" }, { at: 1, t: T[1] + "°" }, { at: 2, t: 180 - T[0] - T[1] + "°" }] }), cap: `${T[0]} + ${T[1]} + ${180 - T[0] - T[1]} = <b>180°</b>` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  tri180: (t) => { const k = Math.floor(t / 1.4) % 4, T = [[50, 60], [80, 30], [35, 35], [100, 40]][k]; return { spec: POLY(TRI(T[0], T[1]), { angs: [{ at: 0, t: T[0] + "°" }, { at: 1, t: T[1] + "°" }, { at: 2, t: 180 - T[0] - T[1] + "°" }] }), step: `triangle ${k + 1}`, cap: `${T[0]} + ${T[1]} + ${180 - T[0] - T[1]} = <b>180°</b>, every time` }; },
  bar180: (t) => { const k = Math.floor(t / 1.4) % 3; return { spec: [RATIOBARL2([1, 2, 3]), BARL2([[1, "30°", "accent1"], [2, "60°", "accent3"], [3, "90°", "accent2"]]), POLY(TRI(30, 60), { angs: [{ at: 0, t: "30°" }, { at: 1, t: "60°" }, { at: 2, right: true }] })][k], step: ["6 boxes", "30° each", "the triangle"][k], cap: ["1 : 2 : 3 is 6 equal boxes of 180°", "180 ÷ 6 = 30° a box", "30°, 60°, 90°"][k] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const RAT = [[1, 1, 1], [1, 1, 2], [1, 2, 3], [2, 3, 4], [1, 1, 4], [2, 3, 5], [1, 2, 6], [1, 3, 5], [2, 3, 7], [3, 4, 5], [1, 4, 7], [4, 5, 6], [1, 5, 6], [2, 5, 8]].filter((r) => 180 % (r[0] + r[1] + r[2]) === 0);
  function make(slot, seed) {
    const R = SEEDL2(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label });
    const shuf = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const ang2 = () => { const a = int(30, 80), b = int(30, 145 - a); return [a, b]; };
    const G = {
      "0-green-0": () => { const [a, b] = ang2(), T = TRI(a, b), types = shuf(["int", "int", pick(["out", "ext", "int"])]), L = shuf(["a", "b", "c", "d", "e", "p", "q"]); let k = 0, n = 0; const angs = [], ext = [];
        types.forEach((ty, i) => { if (ty === "int") { angs.push({ at: i, t: L[k++] }); n++; } else if (ty === "out") angs.push({ at: i, t: L[k++], out: true }); else if (i !== 0) ext.push({ at: i, t: L[k++] }); else { angs.push({ at: i, t: L[k++] }); n++; } });
        if (R() < 0.5 && !ext.some((e) => e.at === 2)) ext.push({ at: 2, t: L[k++] });
        return { q: "Use the diagram. How many of the marked angles are interior angles of the triangle?", a: `${n}`, parts: [N(n, "Interior angles")], graph: POLY(T, { angs, ext }) }; },
      "0-green-1": () => { const [a, b] = ang2(); return { q: `Two angles of a triangle are ${a}° and ${b}°. What is the third angle?`, a: `${180 - a - b}°`, parts: [N(180 - a - b, "Angle (°)")] }; },
      "0-green-2": () => { const a = int(35, 70), c = int(40, 100 - (a > 60 ? 20 : 0)), b = 180 - a - c; if (b < 25) return null; return { q: `Use the diagram. Angle a is ${a}° and angle c is ${c}°. What is the interior angle at B?`, a: `${b}°`, parts: [N(b, "Angle (°)")], graph: POLY(TRI(a, b), { labels: ["A", "B", "C"], angs: [{ at: 0, t: "a" }, { at: 2, t: "c" }] }) }; },
      "0-yellow-0": () => { const [a, b] = ang2(), T = TRI(a, b), ty = pick(["ext", "out", "int"]), o = ["Yes", ty === "ext" || ty === "out" ? "No: it is outside the triangle" : "No: it is outside the triangle"], v = ty === "int" ? 0 : 1;
        const spec = POLY(T, { labels: ["A", "B", "C"], angs: ty === "int" ? [{ at: 1, t: "e" }] : ty === "out" ? [{ at: 1, t: "e", out: true }] : [], ext: ty === "ext" ? [{ at: 1, t: "e" }] : [] });
        return { q: "Use the diagram. Is angle e an interior angle of triangle ABC?", a: o[v], parts: [C(o, v, "Interior?")], graph: spec }; },
      "0-yellow-1": () => { const top = 2 * int(10, 60); return { q: `An isosceles triangle has a top angle of ${top}°. What is each base angle?`, a: `${(180 - top) / 2}°`, parts: [N((180 - top) / 2, "Base angle (°)")] }; },
      "0-yellow-2": () => { const a = int(35, 60), c = int(50, 95), b = 180 - a - c; if (b < 25) return null; return { q: `Use the diagram. Angle c is ${c}°. What is the reflex angle r?`, a: `${360 - c}°`, parts: [N(360 - c, "Angle (°)")], graph: POLY(TRI(a, b), { labels: ["A", "B", "C"], angs: [{ at: 2, t: "c" }, { at: 2, t: "r", out: true }] }) }; },
      "0-red-0": () => { const a = int(35, 70), c = int(40, 95), b = 180 - a - c; if (b < 25) return null; return { q: `Use the diagram. Angle a is ${a}° and angle c is ${c}°. What is angle e?`, a: `${a + c}°`, parts: [N(a + c, "Angle (°)")], graph: POLY(TRI(a, b), { labels: ["A", "B", "C"], angs: [{ at: 0, t: "a" }, { at: 2, t: "c" }], ext: [{ at: 1, t: "e" }] }) }; },
      "0-red-1": () => { const who = pick(["Mo", "Ava", "Kai", "Isla"]), [cl, yes, why] = pick([["can have two obtuse angles", 0, "two obtuse angles add to more than 180°"], ["can have two right angles", 0, "two right angles already make 180°"], ["can have one obtuse angle and two acute angles", 1, ""], ["can have three acute angles", 1, ""], ["can have a reflex angle", 0, "a reflex angle is more than 180° on its own"]]);
        const o = ["Yes", `No: ${why || "the angles would add to more than 180°"}`]; return { q: `${who} says a triangle ${cl}. Is that right?`, a: o[yes ? 0 : 1], parts: [C(o, yes ? 0 : 1, "Right?")] }; },
      "0-red-2": () => { const [q, v] = pick([["A right-angled triangle is also isosceles. What size is each of its other two angles?", 45], ["An isosceles triangle has one angle of 120°. What size is each of the other two?", 30], ["An isosceles triangle has one angle of 140°. What size is each of the other two?", 20], ["In an isosceles triangle, each base angle is twice the top angle. What is the top angle?", 36], ["In an isosceles triangle, the top angle is twice each base angle. What is each base angle?", 45]]);
        return { q, a: `${v}°`, parts: [N(v, "Angle (°)")] }; },
      "1-green-0": () => { const k = int(2, 3), c = 10 * int(1, 6), x = (180 - c) / (k + 2); if (x % 1 || x < 15) return null; return { q: `Use the bar model. The angles are x, ${k}x and x + ${c}. How many x boxes are there?`, a: `${k + 2}`, parts: [N(k + 2, "x boxes")], graph: BARL2([[1, "x", "accent1"], ...Array(k).fill([1, "x", "accent3"]), [1, "x", "accent2"], [c / x, `${c}°`, "accent4"]]) }; },
      "1-green-1": () => { const k = int(2, 3), c = 10 * int(1, 6), x = (180 - c) / (k + 2); if (x % 1 || x < 15) return null; return { q: `Use the bar model. The angles are x, ${k}x and x + ${c}. The whole bar is 180°. What is ${k + 2}x?`, a: `${180 - c}°`, parts: [N(180 - c, "Angle (°)")], graph: BARL2([[1, "x", "accent1"], ...Array(k).fill([1, "x", "accent3"]), [1, "x", "accent2"], [c / x, `${c}°`, "accent4"]]) }; },
      "1-green-2": () => { const k = int(2, 3), c = 10 * int(1, 6), x = (180 - c) / (k + 2); if (x % 1 || x < 15) return null; return { q: `Use the bar model. The angles are x, ${k}x and x + ${c}. Find x.`, a: `${x}°`, parts: [N(x, "x (°)")], graph: BARL2([[1, "x", "accent1"], ...Array(k).fill([1, "x", "accent3"]), [1, "x", "accent2"], [c / x, `${c}°`, "accent4"]]) }; },
      "1-yellow-0": () => { const r = shuf(pick(RAT)), s = r[0] + r[1] + r[2], v = (180 / s) * Math.max(...r); return { q: `A triangle's angles are in the ratio ${r.join(" : ")}. Find the largest angle.`, a: `${v}°`, parts: [N(v, "Angle (°)")] }; },
      "1-yellow-1": () => { const d1 = 5 * int(1, 4), d2 = d1 + 5 * int(1, 4), x = (180 - d1 - d2) / 3; if (x % 1) return null; return { q: `A triangle's angles are x, x + ${d1} and x + ${d2}. Find x.`, a: `${x}°`, parts: [N(x, "x (°)")] }; },
      "1-yellow-2": () => { const r = pick(RAT.filter((q) => new Set(q).size > 1)), s = r[0] + r[1] + r[2], v = (180 / s) * Math.min(...r); return { q: `A triangle's angles are in the ratio ${r.join(" : ")}. Find the smallest angle.`, a: `${v}°`, parts: [N(v, "Angle (°)")] }; },
      "1-red-0": () => { const a = 10 * int(2, 8), p = int(1, 4), q = p + int(1, 3), rest = 180 - a; if (rest % (p + q)) return null; const big = Math.max(a, (rest / (p + q)) * q); return { q: `One angle of a triangle is ${a}°. The other two are in the ratio ${p} : ${q}. Find the largest angle.`, a: `${big}°`, parts: [N(big, "Angle (°)")] }; },
      "1-red-1": () => { const x = int(31, 45), c = 6 * x - 180; const big = Math.max(x, 2 * x, 3 * x - c); return { q: `A triangle's angles are x, 2x and 3x − ${c}. Find the largest angle.`, a: `${big}°`, parts: [N(big, "Angle (°)")] }; },
      "1-red-2": () => { const k = pick([2, 4, 7, 10]), v = (180 / (k + 2)) * k; return { q: `A triangle's angles are in the ratio 1 : 1 : ${k}. Find the largest angle.`, a: `${v}°`, parts: [N(v, "Angle (°)")] }; },
    };
    let out = null; for (let k = 0; k < 30 && !out; k++) out = (G[slot] || G["0-green-0"])();
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "At a vertex, inside, between two sides.", look: [/interior/] }, "0-green-1": { how: 1, t: "180 − the two you know.", look: [/third/] },
    "0-green-2": { how: 1, t: "180 − a − c.", look: [/interior angle at B/] }, "0-yellow-0": { how: 0, t: "Is it inside the triangle?", look: [/interior/] },
    "0-yellow-1": { how: 2, t: "180 − top, then halve.", look: [/base angle/] }, "0-yellow-2": { how: 0, t: "Angles round a point make 360°.", look: [/reflex/] },
    "0-red-0": { how: 1, t: "Find B first, then use the straight line.", look: [/angle e/] }, "0-red-1": { how: 1, t: "Would the angles add to more than 180°?", look: [/right/] },
    "0-red-2": { how: 2, t: "Use the equal base angles and 180°.", look: [/isosceles/] }, "1-green-0": { how: 1, t: "Count every box with x in it.", look: [/boxes/] },
    "1-green-1": { how: 1, t: "180 − the number box.", look: [/whole bar/] }, "1-green-2": { how: 1, t: "Divide by the number of x boxes.", look: [/Find x/] },
    "1-yellow-0": { how: 0, t: "Add the parts, 180 ÷ total, × the biggest part.", look: [/ratio/] }, "1-yellow-1": { how: 1, t: "3x + the numbers = 180.", look: [/Find x/] },
    "1-yellow-2": { how: 0, t: "180 ÷ total parts × the smallest part.", look: [/ratio/] }, "1-red-0": { how: 2, t: "180 − the known angle, then share it in the ratio.", look: [/ratio/] },
    "1-red-1": { how: 1, t: "6x − the number = 180.", look: [/largest/] }, "1-red-2": { how: 0, t: "Total parts = k + 2.", look: [/ratio/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Triangle angles", intro: "A new triangle every time. Pick your level.",
  note: "Easy: the third angle. Medium: a ratio. Hard: expressions in x.",
  make(level) {
    const R = SEEDL2(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const a = int(20, 90), b = int(20, 150 - a); return { q: `Two angles of a triangle are ${a}° and ${b}°. Find the third.`, ans: 180 - a - b, work: `180 − ${a} − ${b} = ${180 - a - b}°.` }; }
    if (level === "medium") { for (;;) { const r = [int(1, 6), int(1, 6), int(1, 9)], s = r[0] + r[1] + r[2]; if (180 % s === 0) return { q: `Angles in the ratio ${r.join(" : ")}. Find the largest.`, ans: (180 / s) * Math.max(...r), work: `180 ÷ ${s} = ${180 / s}. × ${Math.max(...r)} = ${(180 / s) * Math.max(...r)}°.` }; } }
    for (;;) { const k = int(2, 4), c = 5 * int(1, 8), d = 5 * int(0, 6), x = (180 - c + d) / (k + 2); if (x % 1 === 0 && k * x - d > 0) return { q: `A triangle's angles are x + ${c}, ${k}x − ${d} and x. Find x.`, ans: x, work: `${k + 2}x + ${c - d} = 180, so x = ${x}°.` }; }
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U11ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-2", 0], ["0-yellow-0", 0], ["0-yellow-2", 0], ["0-red-0", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagram", sub: "Diagram 1: triangle ABC, with the side AB carried on past B.", items: [
  { label: "Diagram 1", spec: POLY(TRI(48, 62), { labels: ["A", "B", "C"], angs: [{ at: 0, t: "48°" }, { at: 1, t: "62°" }, { at: 2, t: "C" }], ext: [{ at: 1, t: "e" }] }) }] };

// ---------- Build it up: angles in a ratio ----------
const BUILDUP = (() => {
  const RS = [[1, 2, 3], [2, 3, 4], [1, 1, 2], [2, 3, 5], [1, 3, 5], [3, 4, 5], [1, 2, 6], [4, 5, 6]];
  const mix = () => { const r = RS[Math.floor(Math.random() * RS.length)]; return { r, s: r[0] + r[1] + r[2] }; };
  const s1 = (M) => ({ kind: "num", ans: M.s, label: "How many boxes altogether?", why: () => `${M.r.join(" + ")} = ${M.s}`, hint: "add the parts" });
  const s2 = (M) => ({ kind: "num", ans: 180 / M.s, label: "One box (°)", why: () => `180 ÷ ${M.s} = ${180 / M.s}`, hint: "the bar is 180°" });
  const s3 = (M) => ({ kind: "num", ans: (180 / M.s) * Math.max(...M.r), label: "The largest angle (°)", why: () => `${Math.max(...M.r)} × ${180 / M.s} = ${(180 / M.s) * Math.max(...M.r)}`, hint: "the biggest part × one box" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A triangle's angles are in the ratio ${M.r.join(" : ")}. Find the largest angle.`, spec: RATIOBARL2(M.r), steps: steps(M) }; } });
  return { 1: { title: "angles in a ratio", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Boxes", "New: count the boxes.", (M) => [s1(M)]), card("One box", "New: share 180°.", (M) => [s1(M), s2(M)]), card("The angle", "New: multiply.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
