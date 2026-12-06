// U11-L8 Finding missing angles in polygons: lesson-specific interactive code
const SEEDL8 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const PNL8 = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon" };
const AN8 = (w) => (/^[aeiou]/.test(w) ? "an " : "a ") + w;
const CAP8 = (s) => s[0].toUpperCase() + s.slice(1);
// polygon from its interior angles (anticlockwise); sides 0..n-3 have lengths L, the last two close it. null if it can't be drawn simply.
const SIMPLE8 = (P) => { const n = P.length, cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), X = (p1, p2, q1, q2) => cr(p1, p2, q1) * cr(p1, p2, q2) < 0 && cr(q1, q2, p1) * cr(q1, q2, p2) < 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { if (j === i + 1 || (i === 0 && j === n - 1)) continue; if (X(P[i], P[(i + 1) % n], P[j], P[(j + 1) % n])) return false; } return true; };
const FROMANG8 = (A, L) => {
  const n = A.length; L = L || Array(n - 2).fill(1); const h = [0]; for (let i = 1; i < n; i++) h.push(h[i - 1] + 180 - A[i]);
  const d = h.map((t) => [Math.cos((t * Math.PI) / 180), Math.sin((t * Math.PI) / 180)]); let sx = 0, sy = 0; for (let i = 0; i < n - 2; i++) { sx += L[i] * d[i][0]; sy += L[i] * d[i][1]; }
  const [a1, a2] = d[n - 2], [b1, b2] = d[n - 1], det = a1 * b2 - a2 * b1; if (Math.abs(det) < 1e-9) return null;
  const la = (-sx * b2 + sy * b1) / det, lb = (-a1 * sy + a2 * sx) / det; if (!(la > 0.15 && lb > 0.15 && la < 4 && lb < 4)) return null;
  const Ls = [...L, la, lb], P = [[0, 0]]; for (let i = 0; i < n - 1; i++) P.push([P[i][0] + Ls[i] * d[i][0], P[i][1] + Ls[i] * d[i][1]]);
  const Q = P.map((p) => p.map((v) => +v.toFixed(4))); return SIMPLE8(Q) ? Q : null; };
// side lengths that make the shape as even as possible (deterministic for a given angle set)
const BEST8 = (A) => { const R = SEEDL8(A.reduce((s, a, i) => s + (i + 1) * a, 0)); let bL = null, bs = -1;
  for (let k = 0; k < 160; k++) { const L = k ? A.slice(2).map(() => +(0.6 + R()).toFixed(3)) : A.slice(2).map(() => 1), P = FROMANG8(A, L); if (!P) continue;
    const sd = P.map((p, i) => Math.hypot(P[(i + 1) % P.length][0] - p[0], P[(i + 1) % P.length][1] - p[1])), sc = Math.min(...sd) / Math.max(...sd); if (sc > bs) { bs = sc; bL = L; } } return bL; };
// diagram from angles: o.lab (labels, null = none), o.miss (index shown as ?), o.right (indices drawn as right angles)
const ANGD8 = (A, o = {}) => { const P = FROMANG8(A, o.L || BEST8(A)); if (!P) return null; const angs = [];
  A.forEach((a, i) => { if ((o.right || []).includes(i)) { angs.push({ at: i, right: true }); return; } const t = i === o.miss ? "?" : o.lab ? o.lab[i] : `${a}°`; if (t == null) return; angs.push({ at: i, t }); });
  return POLY(P, { angs }); };
// random convex angle set for n sides: multiples of 5 near the regular angle
const RANDANG8 = (R, n, spread = 25) => { const S = (n - 2) * 180, b = S / n; for (let k = 0; k < 200; k++) { const A = []; for (let i = 0; i < n - 1; i++) A.push(5 * Math.round((b - spread + R() * 2 * spread) / 5)); const last = S - A.reduce((s, v) => s + v, 0); if (last < 60 || last > 170) continue; A.push(last); if (FROMANG8(A)) return A; } return null; };
// angles with x: each expression is [k, c] meaning kx + c
const XTPL8 = [[4, [[1, 0], [2, 0]]], [5, [[1, 0], [2, 0], [1, 30]]], [5, [[1, 0], [2, 0], [1, 40]]], [5, [[1, 0], [1, 0], [1, 20]]], [6, [[1, 0], [1, 0], [2, 0], [1, 20]]], [4, [[1, 0], [3, 0]]]];
const XLAB8 = ([k, c]) => (k === 1 ? "x" : `${k}x`) + (c ? ` + ${c}` : "");
const XSET8 = (R, tpl) => { for (let t = 0; t < 300; t++) { const [n, ex] = tpl || XTPL8[Math.floor(R() * XTPL8.length)], S = (n - 2) * 180, x = 5 * (8 + Math.floor(R() * 11)), vals = ex.map(([k, c]) => k * x + c);
    if (vals.some((v) => v < 30 || v > 170)) continue; const F = S - vals.reduce((s, v) => s + v, 0), f1 = 5 * Math.round((F / 2 - 20 + R() * 40) / 5), f2 = F - f1; if (f1 < 70 || f1 > 170 || f2 < 70 || f2 > 170) continue;
    const A = [f1, f2, ...vals], lab = [`${f1}°`, `${f2}°`, ...ex.map(XLAB8)], P = FROMANG8(A, BEST8(A)); if (!P) continue;
    return { n, x, ex, A, lab, f1, f2, xs: ex.reduce((s, [k]) => s + k, 0), spec: POLY(P, { angs: A.map((_, i) => ({ at: i, t: lab[i] })) }) }; } return null; };

// ---------- explorer: guess the missing angle ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation()); host.addEventListener("keydown", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center"><button type="button" data-new>New shape</button><span style="width:12px"></span>
    <span style="font-weight:800">Your guess:</span><input data-g type="number" style="width:90px;font-size:18px;padding:4px 6px" aria-label="Your guess in degrees"> °<button type="button" data-chk>Check guess</button><button type="button" data-show>Show the answer</button></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px;align-items:center"><div data-pic></div><div data-why class="u6x-why" style="font-size:18px"></div></div></div>`;
  const q = (s) => host.querySelector(s); let A, miss, tries = [];
  function fresh() { const R = SEEDL8(Math.floor(Math.random() * 1e9)); let n, B; do { n = 4 + Math.floor(R() * 4); B = RANDANG8(R, n, 30); } while (!B); A = B; miss = Math.floor(R() * n); tries = []; q("[data-g]").value = ""; draw(false); }
  function draw(show) {
    const n = A.length, S = (n - 2) * 180, known = S - A[miss];
    q("[data-pic]").innerHTML = graph(ANGD8(A, { miss: show ? -1 : miss }), 380).replace("<svg ", '<svg style="width:100%;max-height:50vh" ');
    let h = `${CAP8(AN8(PNL8[n]))}: the angles add up to <b>${S}°</b>.<br>The angles you can see add up to <b>${known}°</b>.<br><br>`;
    if (tries.length) h += tries.map((g) => { const tot = known + g, e = tot - S; return `Guess ${g}°: total ${tot}° → ${e === 0 ? '<b style="color:#0F9D8A">spot on!</b>' : `<span style="color:#E5484D">too ${e > 0 ? "big" : "small"} by ${Math.abs(e)}°</span>`}`; }).join("<br>");
    else h += "Look at the diagram: is the missing angle acute, obtuse or reflex? Make a guess.";
    if (show) h += `<br><br>The missing angle is ${S} − ${known} = <b>${A[miss]}°</b>.`;
    q("[data-why]").innerHTML = h;
  }
  q("[data-new]").onclick = fresh;
  q("[data-chk]").onclick = () => { const g = parseFloat(q("[data-g]").value); if (!isFinite(g)) return; tries.push(g); draw(false); };
  q("[data-show]").onclick = () => draw(true);
  fresh();
}

// ---------- key words ----------
const KWVIZ = {
  "interior angle": (t) => { const k = Math.floor(t / 1.2) % 5, A = [105, 125, 90, 115, 105]; return { spec: ANGD8(A, { lab: A.map((a, i) => (i <= k ? `${a}°` : null)) }), cap: `Interior angles: ${A.slice(0, k + 1).join(" + ")}${k === 4 ? " = <b>540°</b>" : ""}` }; },
  "sum of interior angles": (t) => { const k = Math.floor(t / 1.6) % 3, A = [[80, 100, 95, 85], [100, 120, 95, 110, 115], [130, 115, 140, 100, 125, 110]][k]; return { spec: ANGD8(A), cap: `${A.length} sides: <b>${(A.length - 2) * 180}°</b>` }; },
  "reflex angle": () => ({ spec: ANGD8([40, 30, 260, 30], { L: [2, 1] }), cap: "360 − 100 = <b>260°</b>: a reflex angle" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  missing: (t) => { const k = Math.floor(t / 1.4) % 3, A = [105, 125, 90, 115, 105]; return { spec: ANGD8(A, { miss: k < 2 ? 4 : -1 }), step: ["angle sum", "take away", "missing angle"][k], cap: ["(5 − 2) × 180 = <b>540°</b>", "105 + 125 + 90 + 115 = <b>435°</b>", "540 − 435 = <b>105°</b>"][k] }; },
  algebra: (t) => { const k = Math.floor(t / 1.4) % 3, A = [100, 120, 70, 140, 110], lab = ["100°", "120°", "x", "2x", "x + 40"]; return { spec: ANGD8(A, { lab: k < 2 ? lab : A.map((a) => `${a}°`) }), step: ["add them all", "simplify", "solve"][k], cap: ["x + 2x + x + 40 + 220 = 540", "4x + 260 = 540", "x = <b>70°</b>"][k] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDL8(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o });
    const shape = (n) => { const A = RANDANG8(R, n); if (!A) return null; const m = int(0, n - 1); return { A, m, n, S: (n - 2) * 180, spec: ANGD8(A, { miss: m }) }; };
    const list = (a) => a.slice(0, -1).join("°, ") + "° and " + a[a.length - 1] + "°";
    const G = {
      "0-green-0": () => { const s = shape(int(4, 7)); return s && { q: `Use the diagram. What is the angle sum of the ${PNL8[s.n]}?`, a: `${s.S}°`, parts: [N(s.S, "Angle sum (°)")], graph: s.spec }; },
      "0-green-1": () => { const s = shape(int(4, 7)); return s && { q: `Use the diagram. What do the ${s.n - 1} angles you know add up to?`, a: `${s.S - s.A[s.m]}°`, parts: [N(s.S - s.A[s.m], "Total (°)")], graph: s.spec }; },
      "0-green-2": () => { const s = shape(int(4, 7)); return s && { q: "Use the diagram. Find the missing angle.", a: `${s.A[s.m]}°`, parts: [N(s.A[s.m], "Angle (°)")], graph: s.spec }; },
      "0-yellow-0": () => { const n = int(4, 6), A = RANDANG8(R, n); return A && { q: `${CAP8(AN8(PNL8[n]))} has angles ${list(A.slice(0, -1))}. Find the ${["", "", "", "", "fourth", "fifth", "sixth"][n]} angle.`, a: `${A[n - 1]}°`, parts: [N(A[n - 1], "Angle (°)")] }; },
      "0-yellow-1": () => { const a = 5 * int(4, 9), b = 5 * int(4, 9), c = 5 * int(4, 9), r = 360 - a - b - c; return r > 185 && { q: `A concave quadrilateral has angles ${a}°, ${b}° and ${c}°. Find its reflex angle.`, a: `${r}°`, parts: [N(r, "Angle (°)")] }; },
      "0-yellow-2": () => { const [n, k, v] = pick([[5, 2, 90], [6, 2, 90], [5, 1, 120], [6, 3, 90], [6, 2, 150], [5, 3, 90], [7, 3, 120], [8, 4, 120], [6, 4, 100]]), S = (n - 2) * 180, e = (S - k * v) / (n - k);
        const kv = v === 90 ? `${["", "one right angle", "two right angles", "three right angles", "four right angles"][k]}` : `${["", "one angle", "two angles", "three angles", "four angles"][k]} of ${v}°`;
        return Number.isInteger(e) && e > 0 && e < 180 && e !== v && { q: `${CAP8(AN8(PNL8[n]))} has ${kv}. Its other ${n - k} angles are equal. Find one of the equal angles.`, a: `${e}°`, parts: [N(e, "Angle (°)")] }; },
      "0-red-0": () => { const n = int(5, 8), v = 5 * int(22, 32), k = 2, S = (n - 2) * 180, e = (S - k * v) / (n - k); return Number.isInteger(e) && e > 60 && e < 175 && e !== v && { q: `${CAP8(AN8(PNL8[n]))} has two angles of ${v}° and ${n - 2} equal angles. Find one of the equal angles.`, a: `${e}°`, parts: [N(e, "Angle (°)")] }; },
      "0-red-1": () => { const n = int(6, 10), v = 5 * int(22, 32), S = (n - 2) * 180, r = S - (n - 1) * v; return r > 30 && r < 350 && r !== 180 && { q: `${CAP8(AN8(PNL8[n]))} has ${n - 1} angles of ${v}°. Find the last angle.`, a: `${r}°`, parts: [N(r, "Angle (°)")] }; },
      "0-red-2": () => { const n = int(6, 10), S = (n - 2) * 180, r = 5 * int(14, 34), T = S - r; return r !== 180 && { q: `${CAP8({ 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine" }[n - 1])} of the angles of ${AN8(PNL8[n])} add up to ${T}°. Find the last angle.`, a: `${r}°`, parts: [N(r, "Angle (°)")] }; },
      "1-green-0": () => { const X = XSET8(R); return X && { q: "Use the diagram. What do the two angles without x add up to?", a: `${X.f1 + X.f2}°`, parts: [N(X.f1 + X.f2, "Total (°)")], graph: X.spec }; },
      "1-green-1": () => { const X = XSET8(R); return X && { q: "Use the diagram. How many x's are there altogether?", a: `${X.xs}`, parts: [N(X.xs, "Number of x's")], graph: X.spec }; },
      "1-green-2": () => { const X = XSET8(R); return X && { q: "Use the diagram. Find x.", a: `${X.x}°`, parts: [N(X.x, "x (°)")], graph: X.spec }; },
      "1-yellow-0": () => { const X = XSET8(R), m = X && Math.max(...X.A); return X && X.A.filter((a) => a === m).length === 1 && { q: `Use the diagram. Find the largest angle of the ${PNL8[X.n]}.`, a: `${m}°`, parts: [N(m, "Angle (°)")], graph: X.spec }; },
      "1-yellow-1": () => { const n = int(5, 6), A = RANDANG8(R, n - 1 + 1); if (!A) return null; const known = A.slice(0, n - 2), F = (n - 2) * 180 - known.reduce((s, v) => s + v, 0); return F % 2 === 0 && F / 2 > 50 && F / 2 < 175 && { q: `${CAP8(AN8(PNL8[n]))} has angles ${list(known)}. The other two angles are equal. Find one of them.`, a: `${F / 2}°`, parts: [N(F / 2, "Angle (°)")] }; },
      "1-yellow-2": () => { const k = int(2, 4), a = 5 * int(12, 22), b = 5 * int(12, 22), x = (360 - a - b) / (k + 1); return Number.isInteger(x) && x > 20 && k * x < 175 && k * x !== 180 && { q: `A quadrilateral has angles x, ${k}x, ${a}° and ${b}°. Find x.`, a: `${x}°`, parts: [N(x, "x (°)")] }; },
      "1-red-0": () => { const who = pick(["Kai", "Ava", "Leo", "Mia", "Zara", "Ben"]), n = int(5, 7), S = (n - 2) * 180, r = 5 * int(18, 32), g = r + pick([-20, -15, -10, -5, 5, 10, 15, 20]);
        return { q: `${who} guesses the missing angle of ${AN8(PNL8[n])} is ${g}°. The other ${n - 1} angles add up to ${S - r}°. By how much is the guess wrong?`, a: `${Math.abs(g - r)}°`, parts: [N(Math.abs(g - r), "Difference (°)")] }; },
      "1-red-1": () => { const [n, co] = pick([[5, [1, 1, 2, 2, 3]], [4, [1, 2, 3, 3]], [5, [1, 2, 2, 2, 2]], [6, [1, 1, 2, 2, 3, 3]], [4, [1, 1, 2, 2]], [6, [1, 2, 2, 2, 2, 3]]]), c = co.reduce((s, v) => s + v, 0), x = ((n - 2) * 180) / c;
        return Number.isInteger(x) && co.every((k) => k * x !== 180 && k * x < 360) && { q: `${CAP8(AN8(PNL8[n]))}'s angles are ${co.map((k) => (k === 1 ? "x" : `${k}x`)).join(", ").replace(/, ([^,]*)$/, " and $1")}. Find x.`, a: `${x}°`, parts: [N(x, "x (°)")] }; },
      "1-red-2": () => { const n = int(5, 7), T = 10 * int(20, 30), d = 10 * int(2, 8), big = (T + d) / 2; return Number.isInteger(big) && T - big > 40 && big < 175 && { q: `Two missing angles of ${AN8(PNL8[n])} add up to ${T}°. One of them is ${d}° bigger than the other. Find the bigger angle.`, a: `${big}°`, parts: [N(big, "Angle (°)")] }; },
    };
    let out = null; for (let k = 0; k < 60 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "(n − 2) × 180.", look: [/angle sum/] }, "0-green-1": { how: 0, t: "Add the angles in the diagram.", look: [/add up/] },
    "0-green-2": { how: 0, t: "Angle sum − the angles you know.", look: [/missing/] }, "0-yellow-0": { how: 0, t: "Angle sum − the angles you know.", look: [/angle/] },
    "0-yellow-1": { how: 1, t: "360 − the three angles.", look: [/reflex/] }, "0-yellow-2": { how: 2, t: "Take off the angles you know, then share.", look: [/equal/] },
    "0-red-0": { how: 2, t: "Take off the two given angles, then share.", look: [/equal/] }, "0-red-1": { how: 0, t: "Angle sum − all the equal ones.", look: [/last/] },
    "0-red-2": { how: 0, t: "Angle sum − the total you know.", look: [/last/] }, "1-green-0": { how: 1, t: "Add the two angles in degrees.", look: [/without/] },
    "1-green-1": { how: 1, t: "2x is two x's.", look: [/x's/] }, "1-green-2": { how: 1, t: "Add them all, = angle sum, solve.", look: [/Find x/] },
    "1-yellow-0": { how: 1, t: "Find x first, then work out each angle.", look: [/largest/] }, "1-yellow-1": { how: 0, t: "Find the total of the two, then halve.", look: [/equal/] },
    "1-yellow-2": { how: 1, t: "x + kx + the others = 360.", look: [/Find x/] }, "1-red-0": { how: 2, t: "Find the real angle, then compare.", look: [/wrong/] },
    "1-red-1": { how: 1, t: "Count all the x's: they make the angle sum.", look: [/Find x/] }, "1-red-2": { how: 0, t: "Two numbers with a sum and a difference.", look: [/bigger/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Missing angles", intro: "A new polygon every time. Pick your level.",
  note: "Easy: one missing angle. Medium: equal missing angles. Hard: angles with x.",
  make(level) {
    const R = SEEDL8(Math.floor(Math.random() * 1e9));
    if (level === "easy") { let A, n; do { n = 4 + Math.floor(R() * 5); A = RANDANG8(R, n, 30); } while (!A); const k = A.slice(0, -1); return { q: `${CAP8(AN8(PNL8[n]))} has angles ${k.join("°, ")}° and one more. Find the last angle.`, ans: A[n - 1], work: `${(n - 2) * 180} − ${k.reduce((s, v) => s + v, 0)} = ${A[n - 1]}°.` }; }
    if (level === "medium") { for (;;) { const n = 5 + Math.floor(R() * 5), v = 5 * (20 + Math.floor(R() * 12)), e = ((n - 2) * 180 - 2 * v) / (n - 2); if (Number.isInteger(e) && e > 60 && e < 175) return { q: `${CAP8(AN8(PNL8[n]))} has two angles of ${v}°. The other ${n - 2} angles are equal. Find one of them.`, ans: e, work: `${(n - 2) * 180} − ${2 * v} = ${(n - 2) * 180 - 2 * v}; ÷ ${n - 2} = ${e}°.` }; } }
    for (;;) { const X = XSET8(R); if (X) { const fs = X.f1 + X.f2, sx = X.ex.reduce((s, [, c]) => s + c, 0); return { q: `${CAP8(AN8(PNL8[X.n]))} has angles ${X.lab.join(", ")}. Find x.`, ans: X.x, work: `${X.xs}x + ${fs + sx} = ${(X.n - 2) * 180}, so ${X.xs}x = ${(X.n - 2) * 180 - fs - sx} and x = ${X.x}°.` }; } }
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U11ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1], ["1-yellow-0", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice shapes", sub: "Shapes 1: find the missing angle. Shapes 2: find x.", items: [
  { label: "Shapes 1", spec: POLYS([[[80, 95, 110, 75], 3, null], [[110, 100, 120, 95, 115], 4, null], [[130, 120, 110, 125, 115, 120], 5, null], [[40, 35, 250, 35], 2, [2, 1]]].map(([A, m, Lx]) => ANGD8(A, { miss: m, L: Lx }).poly), { cols: 2 }) },
  { label: "Shapes 2", spec: POLYS([[[100, 100, 40, 120], ["100°", "100°", "x", "3x"]], [[90, 90, 120, 120, 120], ["90°", "90°", "x", "x", "x"]], [[140, 110, 110, 140, 110, 110], ["140°", "x", "x", "140°", "x", "x"]], [[88, 98, 108, 118, 128], ["x", "x + 10", "x + 20", "x + 30", "x + 40"]]].map(([A, lab, Lx]) => ANGD8(A, { lab, L: Lx }).poly), { cols: 2 }) }] };

// ---------- Build it up: one missing angle ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDL8(Math.floor(Math.random() * 1e9)); let A, n; do { n = 4 + Math.floor(R() * 4); A = RANDANG8(R, n, 30); } while (!A); return { A, n, S: (n - 2) * 180, m: Math.floor(R() * n) }; };
  const s1 = (M) => ({ kind: "num", ans: M.S, label: "Angle sum (°)", why: () => `(${M.n} − 2) × 180 = ${M.S}`, hint: "(n − 2) × 180" });
  const s2 = (M) => ({ kind: "num", ans: M.S - M.A[M.m], label: "The angles you know (°)", why: () => `${M.A.filter((_, i) => i !== M.m).join(" + ")} = ${M.S - M.A[M.m]}`, hint: "add them up" });
  const s3 = (M) => ({ kind: "num", ans: M.A[M.m], label: "Missing angle (°)", why: () => `${M.S} − ${M.S - M.A[M.m]} = ${M.A[M.m]}`, hint: "subtract" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Find the missing angle of the ${PNL8[M.n]}.`, spec: ANGD8(M.A, { miss: M.m }), steps: steps(M) }; } });
  return { 0: { title: "one missing angle", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Angle sum", "New: (n − 2) × 180.", (M) => [s1(M)]), card("What you know", "New: add them.", (M) => [s1(M), s2(M)]), card("Missing angle", "New: subtract.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
