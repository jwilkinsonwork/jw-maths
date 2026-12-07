// U11-L11 Interior and exterior angles: lesson-specific interactive code
const SEEDL11 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// polygon from its interior angles (anticlockwise); sides 0..n-3 have lengths L, the last two close it. null if it can't be drawn simply.
const SIMPLE11 = (P) => { const n = P.length, cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), X = (p1, p2, q1, q2) => cr(p1, p2, q1) * cr(p1, p2, q2) < 0 && cr(q1, q2, p1) * cr(q1, q2, p2) < 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { if (j === i + 1 || (i === 0 && j === n - 1)) continue; if (X(P[i], P[(i + 1) % n], P[j], P[(j + 1) % n])) return false; } return true; };
const FROMANG11 = (A, L) => {
  const n = A.length; L = L || Array(n - 2).fill(1); const h = [0]; for (let i = 1; i < n; i++) h.push(h[i - 1] + 180 - A[i]);
  const d = h.map((t) => [Math.cos((t * Math.PI) / 180), Math.sin((t * Math.PI) / 180)]); let sx = 0, sy = 0; for (let i = 0; i < n - 2; i++) { sx += L[i] * d[i][0]; sy += L[i] * d[i][1]; }
  const [a1, a2] = d[n - 2], [b1, b2] = d[n - 1], det = a1 * b2 - a2 * b1; if (Math.abs(det) < 1e-9) return null;
  const la = (-sx * b2 + sy * b1) / det, lb = (-a1 * sy + a2 * sx) / det; if (!(la > 0.15 && lb > 0.15 && la < 4 && lb < 4)) return null;
  const Ls = [...L, la, lb], P = [[0, 0]]; for (let i = 0; i < n - 1; i++) P.push([P[i][0] + Ls[i] * d[i][0], P[i][1] + Ls[i] * d[i][1]]);
  const Q = P.map((p) => p.map((v) => +v.toFixed(4))); return SIMPLE11(Q) ? Q : null; };
// side lengths that make the shape as even as possible (deterministic for a given angle set)
const BEST11 = (A) => { const R = SEEDL11(A.reduce((s, a, i) => s + (i + 1) * a, 0)); let bL = null, bs = -1;
  for (let k = 0; k < 160; k++) { const L = k ? A.slice(2).map(() => +(0.6 + R()).toFixed(3)) : A.slice(2).map(() => 1), P = FROMANG11(A, L); if (!P) continue;
    const sd = P.map((p, i) => Math.hypot(P[(i + 1) % P.length][0] - p[0], P[(i + 1) % P.length][1] - p[1])), sc = Math.min(...sd) / Math.max(...sd); if (sc > bs) { bs = sc; bL = L; } } return bL; };
// diagram from angles: o.lab (labels, null = none), o.miss (index shown as ?), o.right (indices drawn as right angles)
const ANGD11 = (A, o = {}) => { const P = FROMANG11(A, o.L || BEST11(A)); if (!P) return null; const angs = [];
  A.forEach((a, i) => { if ((o.right || []).includes(i)) { angs.push({ at: i, right: true }); return; } const t = i === o.miss ? "?" : o.lab ? o.lab[i] : `${a}°`; if (t == null) return; angs.push({ at: i, t }); });
  return POLY(P, { angs }); };
// random convex angle set for n sides: multiples of 5 near the regular angle
const RANDANG11 = (R, n, spread = 25) => { const S = (n - 2) * 180, b = S / n; for (let k = 0; k < 200; k++) { const A = []; for (let i = 0; i < n - 1; i++) A.push(5 * Math.round((b - spread + R() * 2 * spread) / 5)); const last = S - A.reduce((s, v) => s + v, 0); if (last < 60 || last > 170) continue; A.push(last); if (FROMANG11(A)) return A; } return null; };
const PN11 = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon", 12: "dodecagon" };
const RNM11 = (n) => (n === 3 ? "equilateral triangle" : n === 4 ? "square" : `regular ${PN11[n]}`);
const AN11 = (w) => (/^[aeiou]/.test(w) ? "an " : "a ") + w;
const INT11 = (n) => 180 - 360 / n;
const TURTLE11 = (O, h0, n) => { const P = [O]; let h = h0; for (let i = 0; i < n - 1; i++) { const q = P[P.length - 1]; P.push([+(q[0] + Math.cos((h * Math.PI) / 180)).toFixed(4), +(q[1] + Math.sin((h * Math.PI) / 180)).toFixed(4)]); h += 360 / n; } return P; };
const EDGES11 = (P, dash) => P.map((p, k) => ({ a: p, b: P[(k + 1) % P.length], c: "#23264A", dash: !!dash }));
// a regular n-gon on top of the side O→(1,0), a square below it; the angle outside both at O is marked
const MEET11 = (n, lab = "?", pl) => { const P = TURTLE11([0, 0], 0, n); return POLY(P, { extra: EDGES11(TURTLE11([1, 0], 180, 4)), angs: [{ at: 0, t: pl || `${INT11(n)}°` }], arcs: [{ c: [0, 0], a: P[n - 1], b: [0, -1], t: lab }, { c: [0, 0], a: [0, -1], b: [1, 0], right: true }] }); };
// a regular n-gon ABC… with diagonal A→(vertex k); the angle at A between AB and it is marked
const DIAG11 = (n, k = 2, lab = "?") => { const P = TURTLE11([0, 0], 0, n); return POLY(P, { labels: P.map((_, i) => String.fromCharCode(65 + i)), diags: [[0, k]], angs: [{ at: 1, t: `${INT11(n)}°` }], arcs: [{ c: P[0], a: P[1], b: P[k], t: lab }], eq: [...Array(n).keys()] }); };
const DP11 = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

// ---------- explorer: polygon or not? ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px"><button type="button" data-new>New set</button><span style="width:12px"></span><button type="button" data-y>Yes: a polygon</button><button type="button" data-no>No</button></div>
    <div data-set style="font:700 24px var(--body);margin:10px 0"></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:center"><div data-pic></div><div data-why class="u6x-why" style="font-size:18px"></div></div></div>`;
  const q = (s) => host.querySelector(s); let A, ok;
  function fresh() { const R = SEEDL11(Math.floor(Math.random() * 1e9)); let B, k; do { k = 4 + Math.floor(R() * 3); B = RANDANG11(R, k, 30); } while (!B); ok = R() < 0.5; A = B.slice(); if (!ok) { const i = Math.floor(R() * k); A[i] += (R() < 0.5 ? -1 : 1) * 5 * (1 + Math.floor(R() * 4)); }
    q("[data-set]").textContent = A.map((a) => a + "°").join(",  "); q("[data-pic]").innerHTML = ""; q("[data-why]").innerHTML = `${A.length} angles. Could they be the interior angles of one polygon?`; }
  function check(said) { const k = A.length, S = (k - 2) * 180, T = A.reduce((s, v) => s + v, 0), right = said === (T === S);
    q("[data-why]").innerHTML = `${k} angles: a ${PN11[k]} needs <b>${S}°</b>.<br>These add up to <b>${T}°</b>.<br><br>` + (T === S ? "They fit: here's the polygon." : `They're ${Math.abs(T - S)}° ${T > S ? "too big" : "too small"}: no polygon.`) + `<br><br><b style="color:${right ? "#0F9D8A" : "#E5484D"}">${right ? "You were right!" : "Not this time."}</b>`;
    q("[data-pic]").innerHTML = T === S ? graph(ANGD11(A), 360).replace("<svg ", '<svg style="width:100%;max-height:46vh" ') : ""; }
  q("[data-new]").onclick = fresh; q("[data-y]").onclick = () => check(true); q("[data-no]").onclick = () => check(false);
  fresh();
}

// ---------- key words ----------
const KWVIZ = {
  "interior angle": () => ({ spec: ANGD11([100, 130, 90, 120, 100]), cap: "100 + 130 + 90 + 120 + 100 = <b>540°</b>" }),
  "exterior angle": () => ({ spec: MEET11(6), cap: "Round the point: 120 + 90 + 150 = <b>360°</b>" }),
  "regular polygon": (t) => { const n = [5, 6, 8][Math.floor(t / 1.6) % 3]; return { spec: DIAG11(n), cap: `(180 − ${INT11(n)}) ÷ 2 = <b>${DP11((180 - INT11(n)) / 2)}°</b>` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  meet: (t) => { const n = [6, 5, 8][Math.floor(t / 1.6) % 3]; return { spec: MEET11(n), step: RNM11(n), cap: `360 − ${INT11(n)} − 90 = <b>${270 - INT11(n)}°</b>` }; },
  sets: (t) => { const S = [[100, 130, 90, 120, 100], [60, 120, 80, 100], [130, 115, 140, 100, 125, 110]][Math.floor(t / 1.6) % 3]; return { spec: ANGD11(S), step: `${S.length} angles`, cap: `total <b>${S.reduce((a, b) => a + b, 0)}°</b> = (${S.length} − 2) × 180 ✓` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDL11(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), CAP = (s) => s[0].toUpperCase() + s.slice(1);
    const lst = (a) => a.slice(0, -1).join("°, ") + "° and " + a[a.length - 1] + "°", sum = (a) => a.reduce((s, v) => s + v, 0);
    const G = {
      "0-green-0": () => { const n = pick([5, 6, 8, 10, 12]); return { q: `Use the diagram. What is each interior angle of the ${RNM11(n)}?`, a: `${INT11(n)}°`, parts: [N(INT11(n), "Angle (°)")], graph: MEET11(n, "?", "?") }; },
      "0-green-1": () => { const n = pick([5, 6, 8, 10, 12]); return { q: "Use the diagram. What is each angle of the square?", a: "90°", parts: [N(90, "Angle (°)")], graph: MEET11(n, "?", "?") }; },
      "0-green-2": () => { const n = pick([5, 6, 8, 10, 12]); return { q: "Use the diagram. Find the angle marked ?.", a: `${270 - INT11(n)}°`, parts: [N(270 - INT11(n), "Angle (°)")], graph: MEET11(n) }; },
      "0-yellow-0": () => { const n = pick([5, 6, 8, 9, 10, 12]), v = (180 - INT11(n)) / 2, nm = [...Array(n)].map((_, i) => String.fromCharCode(65 + i)).join(""); return { q: `${nm} is a ${RNM11(n)}. Find angle BAC.`, a: `${DP11(v)}°`, parts: [N(v, "Angle (°)")] }; },
      "0-yellow-1": () => { const n = pick([3, 5, 6, 8, 10, 12]); return { q: `${CAP(AN11(RNM11(n)))} and a square share a side. Find the angle outside both at a shared corner.`, a: `${270 - INT11(n)}°`, parts: [N(270 - INT11(n), "Angle (°)")] }; },
      "0-yellow-2": () => { const n = pick([5, 6, 8, 9, 10, 12, 15, 18, 20]), e = 360 / n, k = int(2, 7), x = int(10, 40), p = e - x, q = 180 - e - k * x; if (Math.abs(p) > 30 || p === 0 || q === 0 || Math.abs(q) > 60) return null;
        const ex = `x ${p > 0 ? "+" : "−"} ${Math.abs(p)}`, ie = `${k}x ${q > 0 ? "+" : "−"} ${Math.abs(q)}`; return { q: `Each exterior angle of a regular polygon is ${ex} and each interior angle is ${ie}. Find x.`, a: `${x}`, parts: [N(x, "x")] }; },
      "0-red-0": () => { const n = pick([5, 6, 8, 10, 12]), v = INT11(n) - (180 - INT11(n)) / 2, nm = [...Array(n)].map((_, i) => String.fromCharCode(65 + i)).join(""); return { q: `${nm} is a ${RNM11(n)}. Find angle ACD.`, a: `${DP11(v)}°`, parts: [N(v, "Angle (°)")] }; },
      "0-red-1": () => { const [a, b, c] = pick([[8, 8, 4], [5, 5, 10], [12, 12, 3], [6, 6, 6], [4, 8, 8], [3, 12, 12], [4, 6, 12], [3, 3, 6]]), same = a === b;
        return { q: same ? `Two ${RNM11(a)}s and one other regular polygon meet at a point with no gaps. How many sides does the other polygon have?` : `${CAP(AN11(RNM11(a)))}, ${AN11(RNM11(b))} and one other regular polygon meet at a point with no gaps. How many sides does the other polygon have?`, a: `${c}`, parts: [N(c, "Sides")] }; },
      "0-red-2": () => { const n = pick([5, 6, 8, 9, 10, 12]), nm = [...Array(n)].map((_, i) => String.fromCharCode(65 + i)).join(""); return { q: `${nm} is a ${RNM11(n)}. The diagonals AC and AD are drawn. Find angle CAD.`, a: `${DP11(180 / n)}°`, parts: [N(180 / n, "Angle (°)")] }; },
      "1-green-0": () => { const k = int(4, 6), A = RANDANG11(R, k, 30); return A && { q: `Use the diagram. What do the ${k} angles add up to?`, a: `${sum(A)}°`, parts: [N(sum(A), "Total (°)")], graph: ANGD11(A) }; },
      "1-green-1": () => { const k = int(4, 10); return PN11[k] && { q: `What should the angles of ${AN11(PN11[k])} add up to?`, a: `${(k - 2) * 180}°`, parts: [N((k - 2) * 180, "Total (°)")] }; },
      "1-green-2": () => { const n = int(5, 14); return { q: `How many sides does a polygon with an angle sum of ${(n - 2) * 180}° have?`, a: `${n}`, parts: [N(n, "Sides")] }; },
      "1-yellow-0": () => { const k = int(4, 6), A = RANDANG11(R, k, 30); if (!A) return null; const d = 5 * int(1, 4) * (R() < 0.5 ? -1 : 1), i = int(0, k - 1); A[i] += d; return { q: `${CAP(["", "", "", "", "four", "five", "six"][k])} angles are ${lst(A)}. They are meant to be the angles of ${AN11(PN11[k])}. By how much is their total out?`, a: `${Math.abs(d)}°`, parts: [N(Math.abs(d), "Difference (°)")] }; },
      "1-yellow-1": () => { const k = int(4, 6), A = RANDANG11(R, k, 30); if (!A) return null; const ex = A.map((a) => 180 - a); return { q: `${CAP(["", "", "", "", "four", "five", "six"][k])} exterior angles of one polygon are ${ex.slice(0, -1).join("°, ")}° and x. Find x.`, a: `${ex[k - 1]}°`, parts: [N(ex[k - 1], "x (°)")] }; },
      "1-yellow-2": () => { const k = int(4, 7), d = 5 * int(1, 8), T = (k - 2) * 180 + d; return { q: `${CAP(["", "", "", "", "four", "five", "six", "seven"][k])} angles add up to ${T}°. They are meant to be the angles of ${AN11(PN11[k])}. By how much is their total too big?`, a: `${d}°`, parts: [N(d, "Difference (°)")] }; },
      "1-red-0": () => { const A = RANDANG11(R, 4, 30); if (!A) return null; const x = 5 * int(14, 34); if (A.includes(x)) return null; const all = [...A, x].sort((a, b) => a - b); return { q: `Four of ${lst(all)} are the angles of a quadrilateral. Which angle is left out?`, a: `${x}°`, parts: [N(x, "Angle (°)")] }; },
      "1-red-1": () => { const a = pick([120, 135, 140, 144, 150, 156, 160]), n = int(5, 12), b = n * (180 - a) - 360 + a; return b > 30 && b < 350 && b !== a && b !== 180 && { q: `All the interior angles of a polygon are ${a}°, except one which is ${b}°. How many sides does it have?`, a: `${n}`, parts: [N(n, "Sides")] }; },
      "1-red-2": () => { const A = RANDANG11(R, 5, 30); if (!A) return null; const x = 5 * int(18, 30); if (A.includes(x)) return null; const all = [...A, x].sort((a, b) => a - b); return { q: `Five of ${lst(all)} are the angles of a pentagon. Which angle is left out?`, a: `${x}°`, parts: [N(x, "Angle (°)")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "360 ÷ n, then 180 − that.", look: [/interior/] }, "0-green-1": { how: 0, t: "A square's corners.", look: [/square/] },
    "0-green-2": { how: 0, t: "360 − the two angles at the point.", look: [/marked/] }, "0-yellow-0": { how: 1, t: "Isosceles triangle: (180 − interior) ÷ 2.", look: [/BAC/] },
    "0-yellow-1": { how: 0, t: "360 − interior − 90.", look: [/outside/] }, "0-yellow-2": { how: 2, t: "Interior + exterior = 180: solve.", look: [/Find x/] },
    "0-red-0": { how: 1, t: "Interior angle at C − angle BCA.", look: [/ACD/] }, "0-red-1": { how: 0, t: "360 − the angles you know; which polygon has that angle?", look: [/sides/] },
    "0-red-2": { how: 1, t: "Interior angle at A − BAC − EAD.", look: [/CAD/] }, "1-green-0": { how: 0, t: "Add them up.", look: [/add up/] },
    "1-green-1": { how: 0, t: "(n − 2) × 180.", look: [/add up/] }, "1-green-2": { how: 0, t: "÷ 180, then + 2.", look: [/sides/] },
    "1-yellow-0": { how: 0, t: "Total needed vs their total.", look: [/out/] }, "1-yellow-1": { how: 1, t: "Exterior angles add to 360°.", look: [/Find x/] },
    "1-yellow-2": { how: 0, t: "(k − 2) × 180, then compare.", look: [/too big/] }, "1-red-0": { how: 2, t: "Total of all five − 360.", look: [/left out/] },
    "1-red-1": { how: 2, t: "Try values of n: angle sum vs the angles.", look: [/sides/] }, "1-red-2": { how: 2, t: "Total of all six − 540.", look: [/left out/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Mixed angle problems", intro: "A new question every time. Pick your level.",
  note: "Easy: shapes meeting at a point. Medium: is the set out, and by how much? Hard: inside a regular polygon.",
  make(level) {
    const R = SEEDL11(Math.floor(Math.random() * 1e9)), n = [5, 6, 8, 10, 12][Math.floor(R() * 5)];
    if (level === "easy") return { q: `${CAP11(AN11(RNM11(n)))} and a square share a side. Find the angle outside both at a shared corner.`, ans: 270 - INT11(n), work: `360 − ${INT11(n)} − 90 = ${270 - INT11(n)}°.` };
    if (level === "medium") { let A, k; do { k = 4 + Math.floor(R() * 3); A = RANDANG11(R, k, 30); } while (!A); const d = 5 * (1 + Math.floor(R() * 4)); A[0] += d; const T = A.reduce((s, v) => s + v, 0); return { q: `Could ${A.join("°, ")}° be the angles of one polygon? By how much is their total out?`, ans: d, work: `${k} angles need ${(k - 2) * 180}°; they add up to ${T}°: out by ${d}°.` }; }
    const v = (180 - INT11(n)) / 2; return { q: `A ${RNM11(n)} ABC… has diagonal AC. Find angle BAC.`, ans: v, work: `(180 − ${INT11(n)}) ÷ 2 = ${DP11(v)}°.` };
  },
});
const CAP11 = (s) => s[0].toUpperCase() + s.slice(1);

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U11ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice shapes", sub: "Shapes 1: regular polygons meeting a square. Shapes 2: diagonals in regular polygons.", items: [
  { label: "Shapes 1", spec: POLYS([6, 5, 8, 3].map((n) => MEET11(n).poly), { cols: 2 }) },
  { label: "Shapes 2", spec: POLYS([5, 6, 8, 10].map((n) => DIAG11(n).poly), { cols: 2 }) }] };

// ---------- Build it up: could these angles make a polygon? ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDL11(Math.floor(Math.random() * 1e9)); let A, k; do { k = 4 + Math.floor(R() * 3); A = RANDANG11(R, k, 30); } while (!A); const B = A.slice(), d = R() < 0.5 ? 0 : 5 * (1 + Math.floor(R() * 4)); A[0] += d; return { A, B, k, d }; };
  const s1 = (M) => ({ kind: "num", ans: M.k, label: "Number of sides", why: () => `${M.k} angles`, hint: "count the angles" });
  const s2 = (M) => ({ kind: "num", ans: (M.k - 2) * 180, label: "Total needed (°)", why: () => `(${M.k} − 2) × 180 = ${(M.k - 2) * 180}`, hint: "(n − 2) × 180" });
  const s3 = (M) => ({ kind: "num", ans: M.d, label: "How far out (0 if it works) (°)", why: () => `they add up to ${M.A.reduce((s, v) => s + v, 0)}: out by ${M.d}`, hint: "add them and compare" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Could ${M.A.join("°, ")}° be the angles of one polygon?`, spec: ANGD11(M.B, { lab: M.B.map(() => null) }), steps: steps(M) }; } });
  return { 1: { title: "could they make a polygon?", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Sides", "New: count the angles.", (M) => [s1(M)]), card("Total needed", "New: (n − 2) × 180.", (M) => [s1(M), s2(M)]), card("Compare", "New: how far out?", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
