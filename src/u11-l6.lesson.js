// U11-L6 Sides, internal triangles and interior angles: lesson-specific interactive code
const SEEDL6 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NML6 = { 3: "triangle", 4: "square", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon" };
const PNL6 = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon", 12: "dodecagon" };
const AN6 = (w) => (/^[aeiou]/.test(w) ? "an " : "a ") + w;
// regular n-gon on the edge p0 → p1, turning anticlockwise
const REGEDGE6 = (n, p0, p1) => { const P = [p0, p1]; let a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); for (let k = 0; k < n - 2; k++) { a += (2 * Math.PI) / n; const q = P[P.length - 1]; P.push([q[0] + Math.cos(a), q[1] + Math.sin(a)]); } return P; };
const ANG6 = (P, i) => { const n = P.length, p = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n]; return (((Math.atan2(a[1] - p[1], a[0] - p[0]) - Math.atan2(b[1] - p[1], b[0] - p[0])) * 180) / Math.PI % 360 + 360) % 360; };
// join a regular n-gon (below) and m-gon (above) along (0,0)-(1,0): outline without straight vertices, and how many straight angles were removed
const JOIN6 = (n, m) => { const A = REGEDGE6(n, [1, 0], [0, 0]), B = REGEDGE6(m, [0, 0], [1, 0]), out = [A[1], ...A.slice(2), A[0], ...B.slice(2)], keep = out.filter((_, i) => Math.abs(ANG6(out, i) - 180) > 0.5); return { P: keep.map((p) => p.map((v) => +v.toFixed(4))), straight: out.length - keep.length }; };
const TAB6 = (rows) => TBL(["Sides", "Diagonals from one vertex", "Internal triangles", "Angle sum (°)"], rows, { widths: [1.3, 2.4, 2.1, 1.9], wide: 2.6 });
const POLYO6 = (cells) => { const key = (p) => p.join(","), E = new Map(), dir = []; cells.forEach(([x, y]) => [[[x, y], [x + 1, y]], [[x + 1, y], [x + 1, y + 1]], [[x + 1, y + 1], [x, y + 1]], [[x, y + 1], [x, y]]].forEach((e) => { const k = [key(e[0]), key(e[1])].sort().join("|"); E.set(k, (E.get(k) || 0) + 1); dir.push(e); }));
  const bnd = dir.filter((e) => E.get([key(e[0]), key(e[1])].sort().join("|")) === 1), nxt = new Map(bnd.map((e) => [key(e[0]), e[1]])); const pts = [bnd[0][0]]; let cur = nxt.get(key(bnd[0][0])); while (key(cur) !== key(pts[0])) { pts.push(cur); cur = nxt.get(key(cur)); }
  const outl = pts.filter((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length]; return (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) !== 0; });
  const inner = [...E.entries()].filter(([, v]) => v === 2).map(([k]) => { const [a, b] = k.split("|").map((s) => s.split(",").map(Number)); return { a, b, dash: true }; }); return { P: outl, inner }; };
const SHAPES6 = { L: [[0, 0], [1, 0], [0, 1]], T: [[0, 1], [1, 1], [2, 1], [1, 0]], R2: [[0, 0], [1, 0]], R3: [[0, 0], [1, 0], [2, 0]], S: [[0, 0], [1, 0], [1, 1], [2, 1]], P5: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], L4: [[0, 0], [1, 0], [2, 0], [0, 1]], Z5: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], Plus: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]] };

// ---------- explorer: join two shapes ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation());
  const pick = (k) => `<span style="font-weight:800">${k}:</span>` + [3, 4, 5, 6, 8].map((n) => `<button type="button" data-${k}="${n}">${NML6[n]}</button>`).join("");
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:6px">${pick("a")}<span style="width:16px"></span>${pick("b")}</div>
    <div style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px;align-items:center"><div data-g></div><div data-why class="u6x-why" style="font-size:18px"></div></div></div>`;
  const q = (s) => host.querySelector(s); let a = 4, b = 5;
  function draw() {
    const J = JOIN6(a, b), n = J.P.length, S = (n - 2) * 180, add = (a - 2) * 180 + (b - 2) * 180;
    q("[data-g]").innerHTML = graph(POLY(J.P, { extra: [{ a: [0, 0], b: [1, 0], dash: true }], dots: true }), 380).replace("<svg ", '<svg style="width:100%;max-height:50vh" ');
    q("[data-why]").innerHTML = `A ${NML6[a]} (${(a - 2) * 180}°) and a ${NML6[b]} (${(b - 2) * 180}°).<br>Added: <b>${add}°</b>.<br><br>The new shape has <b>${n} sides</b>, so its angle sum is ${n - 2} × 180 = <b>${S}°</b>.<br><br>` +
      (J.straight ? `<span style="color:#E5484D">Different! ${J.straight} point${J.straight > 1 ? "s" : ""} became a straight line (180° each), so they're not corners: ${add} − ${J.straight * 180} = ${S}°.</span>` : `<span style="color:#0F9D8A">The same: no straight lines were made where they join.</span>`);
    host.querySelectorAll("[data-a]").forEach((x) => (x.style.background = +x.dataset.a === a ? "#F2B33D" : ""));
    host.querySelectorAll("[data-b]").forEach((x) => (x.style.background = +x.dataset.b === b ? "#F2B33D" : ""));
  }
  host.querySelectorAll("[data-a]").forEach((x) => (x.onclick = () => { a = +x.dataset.a; draw(); }));
  host.querySelectorAll("[data-b]").forEach((x) => (x.onclick = () => { b = +x.dataset.b; draw(); }));
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  "angle sum": (t) => { const k = Math.floor(t / 1.6) % 2, J = JOIN6(4, k ? 4 : 5); return { spec: POLY(J.P, { extra: [{ a: [0, 0], b: [1, 0], dash: true }], dots: true }), cap: k ? "4 sides: <b>360°</b>" : "7 sides: <b>900°</b>" }; },
  polygon: () => { const S = POLYO6(SHAPES6.T); return { spec: POLY(S.P, { extra: S.inner, dots: true }), cap: "A T shape is an octagon" }; },
  "interior angle": () => { const J = JOIN6(4, 5); return { spec: POLY(J.P, { extra: [{ a: [0, 0], b: [1, 0], dash: true }], angs: [{ at: J.P.findIndex((p) => Math.abs(p[0] - 1) < 1e-6 && Math.abs(p[1]) < 1e-6), t: "198°" }] }), cap: "90° + 108° = 198°: a reflex interior angle" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  chain: (t) => { const k = Math.floor(t / 1.1) % 5, rows = [[5, 2, 3, 540], [6, 3, 4, 720], [7, 4, 5, 900], [8, 5, 6, 1080]]; return { spec: TAB6(rows.map((r, i) => (i <= k ? r : [r[0], "?", "?", "?"])).concat([k >= 4 ? ["n", "n − 3", "n − 2", "(n − 2) × 180"] : ["n", "?", "?", "?"]])), step: k < 4 ? `${rows[k][0]} sides` : "the rule", cap: k < 4 ? `${rows[k][0]} sides → ${rows[k][2]} triangles → ${rows[k][3]}°` : "sides − 2 → triangles × 180 → angle sum" }; },
  compound: (t) => { const k = Math.floor(t / 1.6) % 2, J = JOIN6(4, k ? 4 : 5); return { spec: POLY(J.P, { extra: [{ a: [0, 0], b: [1, 0], dash: true }], dots: true }), step: k ? "square + square" : "square + pentagon", cap: k ? "360 + 360 = 720, but a rectangle is <b>360°</b>" : "360 + 540 = <b>900°</b>: 7 sides ✓" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDL6(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label });
    const tab = () => { const n1 = int(5, 7), n2 = int(8, 11), t3 = int(10, 14), d4 = int(13, 18); return { n1, n2, t3, d4, spec: TAB6([[n1, n1 - 3, n1 - 2, (n1 - 2) * 180], [n2, "?", "?", "?"], ["?", "?", t3, "?"], ["?", d4, "?", "?"]]) }; };
    const joinQ = () => { const [a, b] = pick([[4, 5], [3, 4], [4, 6], [3, 5], [5, 5], [5, 6], [3, 3], [6, 6], [4, 8], [3, 8]]), J = JOIN6(a, b); return { a, b, J, spec: POLY(J.P, { extra: [{ a: [0, 0], b: [1, 0], dash: true }], dots: true }) }; };
    const G = {
      "0-green-0": () => { const T = tab(); return { q: `Use the table. How many internal triangles does a polygon with ${T.n2} sides have?`, a: `${T.n2 - 2}`, parts: [N(T.n2 - 2, "Triangles")], graph: T.spec }; },
      "0-green-1": () => { const T = tab(); return { q: `Use the table. What is the angle sum of a polygon with ${T.n2} sides?`, a: `${(T.n2 - 2) * 180}°`, parts: [N((T.n2 - 2) * 180, "Angle sum (°)")], graph: T.spec }; },
      "0-green-2": () => { const n = pick([5, 6, 7, 8, 9, 10, 12]); return { q: `How many diagonals can be drawn from one vertex of ${AN6(PNL6[n])}?`, a: `${n - 3}`, parts: [N(n - 3, "Diagonals")] }; },
      "0-yellow-0": () => { const T = tab(); return { q: `Use the table. A polygon has ${T.t3} internal triangles. How many sides does it have?`, a: `${T.t3 + 2}`, parts: [N(T.t3 + 2, "Sides")], graph: T.spec }; },
      "0-yellow-1": () => { const n = int(7, 20); return { q: `A polygon's angle sum is ${(n - 2) * 180}°. How many sides does it have?`, a: `${n}`, parts: [N(n, "Sides")] }; },
      "0-yellow-2": () => { const T = tab(); return { q: `Use the table. A polygon has ${T.d4} diagonals from one vertex. What is its angle sum?`, a: `${(T.d4 + 1) * 180}°`, parts: [N((T.d4 + 1) * 180, "Angle sum (°)")], graph: T.spec }; },
      "0-red-0": () => { const ok = R() < 0.5, S = ok ? 180 * int(6, 20) : 180 * int(6, 20) + pick([20, 50, 100, 120]), o = ["Yes", `No: ${S} isn't a multiple of 180`], o2 = [`Yes: ${S / 180 + 2} sides`, `No: ${S} isn't a multiple of 180`];
        return { q: `Could a polygon have an angle sum of ${S}°?`, a: ok ? o2[0] : o2[1], parts: [C(ok ? o2 : o, ok ? 0 : 1, "Possible?")] }; },
      "0-red-1": () => { const n = int(10, 25); return { q: `A polygon's angle sum is ${(n - 2) * 180}°. How many diagonals can be drawn from one vertex?`, a: `${n - 3}`, parts: [N(n - 3, "Diagonals")] }; },
      "0-red-2": () => { const [base, bs] = pick([["a triangle", 180], ["a quadrilateral", 360], ["a pentagon", 540], ["a hexagon", 720]]), k = int(4, 12), S = bs + k * 180; return { q: `A polygon's angle sum is ${k * 180}° more than ${base}'s. How many sides does it have?`, a: `${S / 180 + 2}`, parts: [N(S / 180 + 2, "Sides")] }; },
      "1-green-0": () => { const Q = joinQ(); return { q: `Use the diagram. A regular ${NML6[Q.a]} and a regular ${NML6[Q.b]} are joined. How many sides does the new shape have?`, a: `${Q.J.P.length}`, parts: [N(Q.J.P.length, "Sides")], graph: Q.spec }; },
      "1-green-1": () => { const Q = joinQ(); return { q: `Use the diagram. A regular ${NML6[Q.a]} and a regular ${NML6[Q.b]} are joined. What is the angle sum of the new shape?`, a: `${(Q.J.P.length - 2) * 180}°`, parts: [N((Q.J.P.length - 2) * 180, "Angle sum (°)")], graph: Q.spec }; },
      "1-green-2": () => { const a = pick([3, 4, 5, 6, 8]), b = pick([3, 4, 5, 6, 8]), v = (a - 2) * 180 + (b - 2) * 180, w = (n) => PNL6[n]; return { q: `What do the angles of ${AN6(w(a))} and the angles of ${AN6(w(b))} add up to altogether?`, a: `${v}°`, parts: [N(v, "Total (°)")] }; },
      "1-yellow-0": () => { const [a, b, A, B] = pick([[4, 5, 90, 108], [4, 6, 90, 120], [3, 5, 60, 108], [5, 6, 108, 120], [3, 4, 60, 90], [4, 8, 90, 135]]), J = JOIN6(a, b), i = J.P.findIndex((p) => Math.abs(p[0] - 1) < 1e-6 && Math.abs(p[1]) < 1e-6);
        return { q: `Use the diagram. A regular ${NML6[a]} (${A}°) and a regular ${NML6[b]} (${B}°) are joined. Find the interior angle of the new shape where they meet.`, a: `${A + B}°`, parts: [N(A + B, "Angle (°)")], graph: POLY(J.P, { extra: [{ a: [0, 0], b: [1, 0], dash: true }], angs: i >= 0 ? [{ at: i, t: "?" }] : [] }) }; },
      "1-yellow-1": () => { const k = pick(["R2", "R3"]), S = POLYO6(SHAPES6[k]); return { q: `${k === "R2" ? "Two" : "Three"} squares are joined side by side in a row. What is the angle sum of the new shape?`, a: "360°", parts: [N(360, "Angle sum (°)")], graph: POLY(S.P, { extra: S.inner, dots: true }) }; },
      "1-yellow-2": () => { const a = pick([3, 4, 5, 6, 7]), b = pick([4, 5, 6, 7, 8]), n = a + b - 2; return { q: `${AN6(PNL6[a])[0].toUpperCase() + AN6(PNL6[a]).slice(1)} and ${AN6(PNL6[b])} are joined along a side, with no straight angles made. What is the angle sum of the new shape?`, a: `${(n - 2) * 180}°`, parts: [N((n - 2) * 180, "Angle sum (°)")] }; },
      "1-red-0": () => { const k = pick(["L", "T", "S", "P5", "L4", "Z5", "Plus"]), S = POLYO6(SHAPES6[k]), nm = { L: "an L shape from three squares", T: "a T shape from four squares", S: "an S shape from four squares", P5: "a P shape from five squares", L4: "an L shape from four squares", Z5: "a Z shape from five squares", Plus: "a plus sign from five squares" }[k];
        return { q: `Use the diagram. The shape is ${nm}. What is its angle sum?`, a: `${(S.P.length - 2) * 180}°`, parts: [N((S.P.length - 2) * 180, "Angle sum (°)")], graph: POLY(S.P, { extra: S.inner, dots: true }) }; },
      "1-red-1": () => { const [a, b] = pick([[6, 3], [3, 6], [4, 4]]), J = JOIN6(a, b); return { q: `A regular ${NML6[a]} and a regular ${NML6[b]} are joined along a side. What is the angle sum of the new shape?`, a: `${(J.P.length - 2) * 180}°`, parts: [N((J.P.length - 2) * 180, "Angle sum (°)")] }; },
      "1-red-2": () => { const who = pick(["Mo", "Ava", "Kai", "Isla"]), [cl, yes] = pick([["joining two shapes always gives an angle sum equal to their two angle sums added", 0], ["joining two squares side by side gives an angle sum of 720°", 0], ["a square and a regular pentagon joined along a side make a shape with an angle sum of 900°", 1]]);
        const o = ["Yes", "No: straight angles where they meet don't count"]; return { q: `${who} says ${cl}. Is that right?`, a: o[yes ? 0 : 1], parts: [C(o, yes ? 0 : 1, "Right?")] }; },
    };
    let out = null; for (let k = 0; k < 40 && !out; k++) out = (G[slot] || G["0-green-0"])();
    return out;
  }
  const HINT = {
    "0-green-0": { how: 2, t: "Sides − 2.", look: [/triangles/] }, "0-green-1": { how: 2, t: "(sides − 2) × 180.", look: [/angle sum/] },
    "0-green-2": { how: 2, t: "Sides − 3.", look: [/diagonals/] }, "0-yellow-0": { how: 0, t: "Triangles + 2.", look: [/sides/] },
    "0-yellow-1": { how: 0, t: "÷ 180, then + 2.", look: [/sides/] }, "0-yellow-2": { how: 2, t: "Diagonals + 1 = triangles.", look: [/angle sum/] },
    "0-red-0": { how: 1, t: "Is it a multiple of 180?", look: [/could/i] }, "0-red-1": { how: 0, t: "Find the sides first, then − 3.", look: [/diagonals/] },
    "0-red-2": { how: 0, t: "Find the angle sum first.", look: [/more than/] }, "1-green-0": { how: 2, t: "Trace the outline and count the corners.", look: [/sides/] },
    "1-green-1": { how: 2, t: "Count the sides, then (n − 2) × 180.", look: [/angle sum/] }, "1-green-2": { how: 0, t: "Add the two angle sums.", look: [/altogether/] },
    "1-yellow-0": { how: 0, t: "Add the two angles that meet.", look: [/meet/] }, "1-yellow-1": { how: 1, t: "Count the corners: the middle points are straight lines.", look: [/side by side/] },
    "1-yellow-2": { how: 0, t: "Sides: a + b − 2.", look: [/joined/] }, "1-red-0": { how: 2, t: "Count the corners of the outline.", look: [/angle sum/] },
    "1-red-1": { how: 1, t: "Check for straight lines where they meet.", look: [/joined/] }, "1-red-2": { how: 1, t: "Think about two squares.", look: [/right/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Sides and angle sums", intro: "A new polygon every time. Pick your level.",
  note: "Easy: sides → angle sum. Medium: angle sum → sides. Hard: angle sum → diagonals from one vertex.",
  make(level) {
    const R = SEEDL6(Math.floor(Math.random() * 1e9)), n = 6 + Math.floor(R() * 25), S = (n - 2) * 180;
    if (level === "easy") return { q: `What is the angle sum of a polygon with ${n} sides?`, ans: S, work: `(${n} − 2) × 180 = ${S}°.` };
    if (level === "medium") return { q: `A polygon's angle sum is ${S}°. How many sides does it have?`, ans: n, work: `${S} ÷ 180 = ${n - 2}; + 2 = ${n}.` };
    return { q: `A polygon's angle sum is ${S}°. How many diagonals can be drawn from one vertex?`, ans: n - 3, work: `${n} sides, so ${n - 3} diagonals.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U11ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-yellow-0", 0], ["0-yellow-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-yellow-0", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice table and shapes", sub: "Table 1: fill in the gaps. Shapes 2: four compound shapes, A to D.", items: [
  { label: "Table 1", spec: TAB6([[4, 1, 2, 360], [6, "?", "?", "?"], ["?", "?", 7, "?"], ["?", 9, "?", "?"], ["?", "?", "?", 2700]]) },
  { label: "Shapes 2", spec: POLYS([(() => { const S = POLYO6(SHAPES6.L); return { pts: S.P, extra: S.inner }; })(), (() => { const S = POLYO6(SHAPES6.T); return { pts: S.P, extra: S.inner }; })(), { pts: [[0, 0], [1, 0], [1, 1], [0.5, 1.866], [0, 1]], extra: [{ a: [0, 1], b: [1, 1], dash: true }] }, { pts: [[0, 1], [5, 1], [5, 0], [7, 2], [5, 4], [5, 3], [0, 3]] }], { cols: 4 }) }] };

// ---------- Build it up: from angle sum to sides ----------
const BUILDUP = (() => {
  const mix = () => ({ n: 7 + Math.floor(Math.random() * 14) });
  const s1 = (M) => ({ kind: "num", ans: M.n - 2, label: "Internal triangles", why: () => `${(M.n - 2) * 180} ÷ 180 = ${M.n - 2}`, hint: "÷ 180" });
  const s2 = (M) => ({ kind: "num", ans: M.n, label: "Sides", why: () => `${M.n - 2} + 2 = ${M.n}`, hint: "triangles + 2" });
  const s3 = (M) => ({ kind: "num", ans: M.n - 3, label: "Diagonals from one vertex", why: () => `${M.n} − 3 = ${M.n - 3}`, hint: "sides − 3" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A polygon's angle sum is ${(M.n - 2) * 180}°.`, spec: TAB6([["?", "?", "?", (M.n - 2) * 180]]), steps: steps(M) }; } });
  return { 0: { title: "from angle sum to sides", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Triangles", "New: ÷ 180.", (M) => [s1(M)]), card("Sides", "New: + 2.", (M) => [s1(M), s2(M)]), card("Diagonals", "New: − 3.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
