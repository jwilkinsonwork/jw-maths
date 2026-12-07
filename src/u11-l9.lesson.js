// U11-L9 Exterior angles: lesson-specific interactive code
const SEEDL9 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// polygon from its interior angles (anticlockwise); sides 0..n-3 have lengths L, the last two close it. null if it can't be drawn simply.
const SIMPLE9 = (P) => { const n = P.length, cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), X = (p1, p2, q1, q2) => cr(p1, p2, q1) * cr(p1, p2, q2) < 0 && cr(q1, q2, p1) * cr(q1, q2, p2) < 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { if (j === i + 1 || (i === 0 && j === n - 1)) continue; if (X(P[i], P[(i + 1) % n], P[j], P[(j + 1) % n])) return false; } return true; };
const FROMANG9 = (A, L) => {
  const n = A.length; L = L || Array(n - 2).fill(1); const h = [0]; for (let i = 1; i < n; i++) h.push(h[i - 1] + 180 - A[i]);
  const d = h.map((t) => [Math.cos((t * Math.PI) / 180), Math.sin((t * Math.PI) / 180)]); let sx = 0, sy = 0; for (let i = 0; i < n - 2; i++) { sx += L[i] * d[i][0]; sy += L[i] * d[i][1]; }
  const [a1, a2] = d[n - 2], [b1, b2] = d[n - 1], det = a1 * b2 - a2 * b1; if (Math.abs(det) < 1e-9) return null;
  const la = (-sx * b2 + sy * b1) / det, lb = (-a1 * sy + a2 * sx) / det; if (!(la > 0.15 && lb > 0.15 && la < 4 && lb < 4)) return null;
  const Ls = [...L, la, lb], P = [[0, 0]]; for (let i = 0; i < n - 1; i++) P.push([P[i][0] + Ls[i] * d[i][0], P[i][1] + Ls[i] * d[i][1]]);
  const Q = P.map((p) => p.map((v) => +v.toFixed(4))); return SIMPLE9(Q) ? Q : null; };
// side lengths that make the shape as even as possible (deterministic for a given angle set)
const BEST9 = (A) => { const R = SEEDL9(A.reduce((s, a, i) => s + (i + 1) * a, 0)); let bL = null, bs = -1;
  for (let k = 0; k < 160; k++) { const L = k ? A.slice(2).map(() => +(0.6 + R()).toFixed(3)) : A.slice(2).map(() => 1), P = FROMANG9(A, L); if (!P) continue;
    const sd = P.map((p, i) => Math.hypot(P[(i + 1) % P.length][0] - p[0], P[(i + 1) % P.length][1] - p[1])), sc = Math.min(...sd) / Math.max(...sd); if (sc > bs) { bs = sc; bL = L; } } return bL; };
// diagram from angles: o.lab (labels, null = none), o.miss (index shown as ?), o.right (indices drawn as right angles)
const ANGD9 = (A, o = {}) => { const P = FROMANG9(A, o.L || BEST9(A)); if (!P) return null; const angs = [];
  A.forEach((a, i) => { if ((o.right || []).includes(i)) { angs.push({ at: i, right: true }); return; } const t = i === o.miss ? "?" : o.lab ? o.lab[i] : `${a}°`; if (t == null) return; angs.push({ at: i, t }); });
  return POLY(P, { angs, ext: (o.ext || []).map((e) => ({ len: 0.26, ...e })) }); };
// random convex angle set for n sides: multiples of 5 near the regular angle
const RANDANG9 = (R, n, spread = 25) => { const S = (n - 2) * 180, b = S / n; for (let k = 0; k < 200; k++) { const A = []; for (let i = 0; i < n - 1; i++) A.push(5 * Math.round((b - spread + R() * 2 * spread) / 5)); const last = S - A.reduce((s, v) => s + v, 0); if (last < 60 || last > 170) continue; A.push(last); if (FROMANG9(A)) return A; } return null; };
// exterior angles drawn at the corners in show (default all), labelled with their size or "?" at miss; no interior labels
const EXTD9 = (A, o = {}) => { const show = o.show || A.map((_, i) => i); return ANGD9(A, { lab: o.lab || A.map(() => null), L: o.L, ext: show.map((i) => ({ at: i, t: i === o.miss ? "?" : `${180 - A[i]}°` })) }); };

// ---------- explorer: walk round the shape ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px"><button type="button" data-new>New shape</button><button type="button" data-step>Next corner ▶</button><button type="button" data-lap>Whole lap</button></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px;align-items:center"><div data-pic></div><div data-why class="u6x-why" style="font-size:18px"></div></div></div>`;
  const q = (s) => host.querySelector(s); let A, k = 0;
  function fresh() { const R = SEEDL9(Math.floor(Math.random() * 1e9)); let B; do { B = RANDANG9(R, 3 + Math.floor(R() * 6), 30); } while (!B); A = B; k = 0; draw(); }
  function draw() {
    const n = A.length, seen = A.slice(0, k).map((a) => 180 - a), tot = seen.reduce((s, v) => s + v, 0);
    q("[data-pic]").innerHTML = graph(Object.assign(EXTD9(A, { show: [...Array(k).keys()] }), {}), 380).replace("<svg ", '<svg style="width:100%;max-height:50vh" ');
    q("[data-why]").innerHTML = `A polygon with <b>${n}</b> sides.<br><br>` + (k ? `Turns so far: ${seen.join("° + ")}°<br>= <b>${tot}°</b>` : "Start at a corner, facing along a side. Press <b>Next corner</b> to walk to the next corner and turn.") +
      (k === n ? `<br><br><span style="color:#0F9D8A"><b>One lap: ${tot}°, a full turn.</b> You're facing the way you started.</span>` : k ? `<br><br>${n - k} corner${n - k > 1 ? "s" : ""} to go.` : "");
    q("[data-step]").disabled = k >= A.length;
  }
  q("[data-new]").onclick = fresh; q("[data-step]").onclick = () => { if (k < A.length) { k++; draw(); } }; q("[data-lap]").onclick = () => { k = A.length; draw(); };
  fresh();
}

// ---------- key words ----------
const KWVIZ = {
  "exterior angle": (t) => { const A = [105, 100, 120, 110, 105], k = Math.floor(t / 1.2) % 6; return { spec: EXTD9(A, { show: [...Array(Math.min(k, 5)).keys()] }), cap: k ? `Exterior angles: ${A.slice(0, Math.min(k, 5)).map((a) => 180 - a).join(" + ")}${k >= 5 ? " = <b>360°</b>" : ""}` : "Carry each side on past the corner" }; },
  "interior angle": () => ({ spec: ANGD9([105, 100, 120, 110, 105], { lab: ["105°", null, null, null, null], ext: [{ at: 0, t: "75°" }] }), cap: "Interior 105° + exterior 75° = <b>180°</b>" }),
  "sum of interior angles": (t) => { const k = Math.floor(t / 1.6) % 3, A = [[80, 100, 95, 85], [105, 100, 120, 110, 105], [130, 115, 125, 120, 110, 120]][k]; return { spec: ANGD9(A), cap: `${A.length} sides: interior <b>${(A.length - 2) * 180}°</b>, exterior <b>360°</b>` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  ext: (t) => { const k = Math.floor(t / 1.4) % 3; return { spec: ANGD9([105, 100, 120, 110, 105], { lab: [k ? "105°" : null, null, null, null, null], ext: k ? [{ at: 0, t: k === 2 ? "75°" : "?" }] : [] }), step: ["a corner", "carry the side on", "180 − 105"][k], cap: ["Interior angle 105°", "The exterior angle is outside", "Exterior angle = <b>75°</b>"][k] }; },
  walk: (t) => { const A = [120, 125, 115, 110, 130, 120], k = Math.floor(t / 1.1) % 7; return { spec: EXTD9(A, { show: [...Array(Math.min(k, 6)).keys()] }), step: k < 6 ? `corner ${k + 1}` : "one lap", cap: `Total turn: <b>${A.slice(0, Math.min(k, 6)).reduce((s, a) => s + 180 - a, 0)}°</b>` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDL9(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o });
    const PN = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon" }, AN = (w) => (/^[aeiou]/.test(w) ? "an " : "a ") + w, CAP = (s) => s[0].toUpperCase() + s.slice(1);
    const list = (a) => a.slice(0, -1).join("°, ") + "° and " + a[a.length - 1] + "°";
    const G = {
      "0-green-0": () => { const n = int(4, 6), A = RANDANG9(R, n, 30); if (!A) return null; const i = int(0, n - 1), lab = A.map((a, j) => (j === i ? `${a}°` : null)); return { q: "Use the diagram. Find the exterior angle a.", a: `${180 - A[i]}°`, parts: [N(180 - A[i], "a (°)")], graph: ANGD9(A, { lab, ext: [{ at: i, t: "a" }] }) }; },
      "0-green-1": () => { const n = int(4, 6), A = RANDANG9(R, n, 30); if (!A) return null; const i = int(0, n - 1); return { q: "Use the diagram. Find the interior angle marked ?.", a: `${A[i]}°`, parts: [N(A[i], "Angle (°)")], graph: ANGD9(A, { lab: A.map((a, j) => (j === i ? "?" : null)), ext: [{ at: i, t: `${180 - A[i]}°` }] }) }; },
      "0-green-2": () => { const n = int(4, 6), A = RANDANG9(R, n, 30); if (!A) return null; const i = int(0, n - 1); return { q: `Use the diagram. Find the exterior angle at the ${A[i]}° corner.`, a: `${180 - A[i]}°`, parts: [N(180 - A[i], "Angle (°)")], graph: ANGD9(A) }; },
      "0-yellow-0": () => { const e = int(15, 95); return { q: `An exterior angle of a polygon is ${e}°. What is the interior angle at that corner?`, a: `${180 - e}°`, parts: [N(180 - e, "Angle (°)")] }; },
      "0-yellow-1": () => { const a = 5 * int(6, 16), b = 5 * int(6, 16); return a + b < 170 && { q: `A triangle has angles of ${a}° and ${b}°. Find the exterior angle at the third corner.`, a: `${a + b}°`, parts: [N(a + b, "Angle (°)")] }; },
      "0-yellow-2": () => { const k = pick([2, 3, 4, 5, 8, 9]); return { q: `An interior angle is ${k} times its exterior angle. Find the exterior angle.`, a: `${180 / (k + 1)}°`, parts: [N(180 / (k + 1), "Angle (°)")] }; },
      "0-red-0": () => { const d = 2 * int(5, 40), i = (180 + d) / 2; return { q: `An interior angle is ${d}° more than its exterior angle. Find the interior angle.`, a: `${i}°`, parts: [N(i, "Angle (°)")] }; },
      "0-red-1": () => { const E = 5 * int(20, 32), a = 5 * int(6, 14); return E - a > 15 && { q: `An exterior angle of a triangle is ${E}°. One of the two opposite interior angles is ${a}°. Find the other one.`, a: `${E - a}°`, parts: [N(E - a, "Angle (°)")] }; },
      "0-red-2": () => { const k = int(2, 5), c = 10 * int(1, 6), x = (180 - c) / (k + 1); return Number.isInteger(x) && { q: `At a corner, the exterior angle is x and the interior angle is ${k}x + ${c}. Find x.`, a: `${x}°`, parts: [N(x, "x (°)")] }; },
      "1-green-0": () => { const n = int(4, 7), A = RANDANG9(R, n, 25); return A && { q: `Use the diagram. What do the exterior angles of the ${PN[n]} add up to?`, a: "360°", parts: [N(360, "Total (°)")], graph: EXTD9(A) }; },
      "1-green-1": () => { const n = int(4, 6), A = RANDANG9(R, n, 25); if (!A) return null; const m = int(0, n - 1); return { q: `Use the diagram. What do the ${n - 1} exterior angles you know add up to?`, a: `${180 + A[m]}°`, parts: [N(180 + A[m], "Total (°)")], graph: EXTD9(A, { miss: m }) }; },
      "1-green-2": () => { const n = int(4, 6), A = RANDANG9(R, n, 25); if (!A) return null; const m = int(0, n - 1); return { q: "Use the diagram. Find the missing exterior angle.", a: `${180 - A[m]}°`, parts: [N(180 - A[m], "Angle (°)")], graph: EXTD9(A, { miss: m }) }; },
      "1-yellow-0": () => { const n = int(4, 7), A = RANDANG9(R, n, 25); return A && { q: `${CAP(AN(PN[n]))} has exterior angles ${list(A.slice(0, -1).map((a) => 180 - a))}. Find the last exterior angle.`, a: `${180 - A[n - 1]}°`, parts: [N(180 - A[n - 1], "Angle (°)")] }; },
      "1-yellow-1": () => { const n = int(4, 6), e = 5 * int(10, 20), last = 360 - (n - 1) * e; return last > 10 && last < 170 && { q: `${CAP(AN(PN[n]))} has ${["", "", "", "three", "four", "five"][n - 1]} exterior angles of ${e}°. Find the interior angle at the last corner.`, a: `${180 - last}°`, parts: [N(180 - last, "Angle (°)")] }; },
      "1-yellow-2": () => { const n = int(5, 20); return { q: `A polygon has ${n} sides. What do all its interior and exterior angles add up to together?`, a: `${180 * n}°`, parts: [N(180 * n, "Total (°)")] }; },
      "1-red-0": () => { const v = 10 * int(6, 12), co = pick([[1, 2, 3], [1, 1, 2], [1, 2, 2], [1, 3, 4], [2, 3, 4]]), c = co.reduce((s, k) => s + k, 0), x = (360 - v) / c; return Number.isInteger(x) && co.every((k) => k * x < 175) && { q: `The exterior angles of a quadrilateral are ${co.map((k) => (k === 1 ? "x" : `${k}x`)).join(", ")} and ${v}°. Find x.`, a: `${x}°`, parts: [N(x, "x (°)")] }; },
      "1-red-1": () => { const n = int(4, 6), A = RANDANG9(R, n, 25); return A && { q: `${CAP(["", "", "", "three", "four", "five"][n - 1])} exterior angles of ${AN(PN[n])} are ${list(A.slice(0, -1).map((a) => 180 - a))}. Find the interior angle at the last corner.`, a: `${A[n - 1]}°`, parts: [N(A[n - 1], "Angle (°)")] }; },
      "1-red-2": () => { const e = pick([10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72]); return { q: `Every exterior angle of a polygon is ${e}°. How many sides does it have?`, a: `${360 / e}`, parts: [N(360 / e, "Sides")] }; },
    };
    let out = null; for (let k = 0; k < 60 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Interior + exterior = 180°.", look: [/exterior/] }, "0-green-1": { how: 1, t: "180 − the exterior angle.", look: [/interior/] },
    "0-green-2": { how: 0, t: "180 − the interior angle.", look: [/exterior/] }, "0-yellow-0": { how: 1, t: "180 − the exterior angle.", look: [/interior/] },
    "0-yellow-1": { how: 2, t: "Third angle first, or add the other two.", look: [/exterior/] }, "0-yellow-2": { how: 0, t: "k parts + 1 part = 180°.", look: [/times/] },
    "0-red-0": { how: 0, t: "The two add to 180°; one is d more.", look: [/more/] }, "0-red-1": { how: 2, t: "Exterior = the two opposite interior angles added.", look: [/other/] },
    "0-red-2": { how: 0, t: "x + the interior = 180, then solve.", look: [/Find x/] }, "1-green-0": { how: 0, t: "One lap is one full turn.", look: [/add up/] },
    "1-green-1": { how: 0, t: "Add the angles in the diagram.", look: [/add up/] }, "1-green-2": { how: 0, t: "360 − the ones you know.", look: [/missing/] },
    "1-yellow-0": { how: 0, t: "360 − the ones you know.", look: [/last/] }, "1-yellow-1": { how: 0, t: "Find the last exterior angle, then 180 − it.", look: [/interior/] },
    "1-yellow-2": { how: 2, t: "180° at each corner.", look: [/together/] }, "1-red-0": { how: 0, t: "All four add to 360°.", look: [/Find x/] },
    "1-red-1": { how: 0, t: "Last exterior angle first, then 180 − it.", look: [/interior/] }, "1-red-2": { how: 0, t: "360 ÷ each exterior angle.", look: [/sides/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Exterior angles", intro: "A new question every time. Pick your level.",
  note: "Easy: interior to exterior. Medium: a missing exterior angle. Hard: a missing interior angle from exterior angles.",
  make(level) {
    const R = SEEDL9(Math.floor(Math.random() * 1e9));
    if (level === "easy") { const i = 95 + Math.floor(R() * 80); return { q: `The interior angle at a corner is ${i}°. Find the exterior angle.`, ans: 180 - i, work: `180 − ${i} = ${180 - i}°.` }; }
    let A, n; do { n = 4 + Math.floor(R() * 4); A = RANDANG9(R, n, 30); } while (!A); const ex = A.map((a) => 180 - a), k = ex.slice(0, -1);
    if (level === "medium") return { q: `A polygon has exterior angles ${k.join("°, ")}° and one more. Find the last exterior angle.`, ans: ex[n - 1], work: `360 − ${k.reduce((s, v) => s + v, 0)} = ${ex[n - 1]}°.` };
    return { q: `A polygon has exterior angles ${k.join("°, ")}° and one more. Find the interior angle at the last corner.`, ans: A[n - 1], work: `360 − ${k.reduce((s, v) => s + v, 0)} = ${ex[n - 1]}°; 180 − ${ex[n - 1]} = ${A[n - 1]}°.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U11ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice shapes", sub: "Shapes 1: find each exterior angle marked ?. Shapes 2: find each missing exterior angle.", items: [
  { label: "Shapes 1", spec: POLYS([[80, 95, 110, 75], [110, 100, 120, 95, 115], [130, 120, 110, 125, 115, 120], [60, 50, 70]].map((A) => ANGD9(A, { lab: A.map((a, i) => (i === 0 ? `${a}°` : null)), ext: [{ at: 0, t: "?" }] }).poly), { cols: 2 }) },
  { label: "Shapes 2", spec: POLYS([[85, 95, 100, 80], [105, 115, 100, 110, 110], [125, 115, 120, 130, 110, 120], [70, 55, 55]].map((A) => EXTD9(A, { miss: A.length - 1 }).poly), { cols: 2 }) }] };

// ---------- Build it up: a missing exterior angle ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDL9(Math.floor(Math.random() * 1e9)); let A, n; do { n = 4 + Math.floor(R() * 3); A = RANDANG9(R, n, 30); } while (!A); return { A, n, m: Math.floor(R() * n) }; };
  const s1 = () => ({ kind: "num", ans: 360, label: "Exterior angles add up to (°)", why: () => "one lap is a full turn", hint: "a full turn" });
  const s2 = (M) => ({ kind: "num", ans: 180 + M.A[M.m], label: "The ones you know (°)", why: () => `${M.A.filter((_, i) => i !== M.m).map((a) => 180 - a).join(" + ")} = ${180 + M.A[M.m]}`, hint: "add them" });
  const s3 = (M) => ({ kind: "num", ans: 180 - M.A[M.m], label: "Missing exterior angle (°)", why: () => `360 − ${180 + M.A[M.m]} = ${180 - M.A[M.m]}`, hint: "subtract" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: "Find the missing exterior angle.", spec: EXTD9(M.A, { miss: M.m }), steps: steps(M) }; } });
  return { 1: { title: "a missing exterior angle", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Total", "New: 360°.", (M) => [s1(M)]), card("What you know", "New: add them.", (M) => [s1(M), s2(M)]), card("Missing angle", "New: subtract.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
