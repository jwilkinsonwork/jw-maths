// U11-L4 Compounding triangles: lesson-specific interactive code
const SEEDL4 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NML4 = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon", 11: "hendecagon", 12: "dodecagon" };
const AN4 = (n) => (/^[aeiou]/.test(NML4[n] || "") ? "an " : "a ") + (NML4[n] || `${n}-sided polygon`);
const S3L4 = Math.sqrt(3);
const HEXCL4 = (k = 6) => { const P = REG(6, 1, 0); return POLY(P, { extra: P.slice(0, Math.min(6, k + 1)).map((p) => ({ a: [0, 0], b: p, c: "#E5484D" })), dots: true, angs: k >= 6 ? [{ at: 0, t: "120°" }] : [] }); };
const CTRL4 = (n) => { const P = REG(n); return POLY(P, { extra: P.map((p) => ({ a: [0, 0], b: p })), dots: true }); };
const TTABL4 = (cols, tri, sums) => TBL(["Sides", ...cols.map(String)], [["Triangles", ...tri], ["Angle sum (°)", ...sums]], { widths: [3.4, ...cols.map(() => 1.6)], wide: 2.6 });

// ---------- explorer: triangle builder ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:6px"><span style="font-weight:800">Sides:</span>${[3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button type="button" data-n="${n}">${n}</button>`).join("")}
      <span style="flex:1"></span><span style="font-weight:800">Split:</span><button type="button" data-m="v">from a vertex</button><button type="button" data-m="i">from a point inside</button><button type="button" data-m="s">from a point on a side</button></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:14px;align-items:start"><div data-g></div><div><div data-why class="u6x-why" style="font-size:17px"></div><button type="button" data-rec style="margin-top:8px">Record this result</button><div data-tab style="margin-top:8px"></div></div></div></div>`;
  const q = (s) => host.querySelector(s), COLS = ["#F2B33D", "#3E7BFA", "#0F9D8A", "#E5484D", "#8E44AD", "#F28C38", "#2E86AB", "#C0392B", "#16A085", "#7F8C8D"];
  let n = 6, m = "v"; const rec = {};
  const shape = (n) => { const R = SEEDL4(n * 7 + 1); return REG(n).map(([x, y]) => [+(x * (0.9 + 0.2 * R())).toFixed(3), +(y * (0.9 + 0.2 * R())).toFixed(3)]); };
  function draw() {
    const P = shape(n); let spec, k, sub, how;
    if (m === "v") { k = n - 2; sub = 0; how = `From one vertex: <b>${k}</b> triangles. ${k} × 180 = <b>${k * 180}°</b>.`; spec = POLY(P, { diags: [...Array(n - 3)].map((_, i) => [0, i + 2]), tris: [...Array(k)].map((_, i) => ({ v: [0, i + 1, i + 2], c: COLS[i % 10] })) }); }
    else if (m === "i") { const c = [P.reduce((s, p) => s + p[0], 0) / n, P.reduce((s, p) => s + p[1], 0) / n], Q = [...P, c]; k = n; sub = 360; how = `From a point inside: <b>${n}</b> triangles. ${n} × 180 = ${n * 180}, take off the 360° round the point: <b>${n * 180 - 360}°</b>.`;
      spec = POLY(P, { extra: P.map((p) => ({ a: c, b: p })), texts: [{ at: c, t: "•" }] }); }
    else { const M = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2]; k = n - 1; sub = 180; how = `From a point on a side: <b>${k}</b> triangles. ${k} × 180 = ${k * 180}, take off the 180° on the straight side: <b>${k * 180 - 180}°</b>.`;
      spec = POLY(P, { extra: P.slice(2).map((p) => ({ a: M, b: p })), texts: [{ at: M, t: "•" }] }); }
    q("[data-g]").innerHTML = graph(spec, 380).replace("<svg ", '<svg style="width:100%;max-height:50vh" ');
    q("[data-why]").innerHTML = `<b>${AN4(n)[0].toUpperCase() + AN4(n).slice(1)}</b> (${n} sides).<br>${how}`;
    host.querySelectorAll("[data-n]").forEach((b) => (b.style.background = +b.dataset.n === n ? "#F2B33D" : ""));
    host.querySelectorAll("[data-m]").forEach((b) => (b.style.background = b.dataset.m === m ? "#F2B33D" : ""));
    const ks = Object.keys(rec).map(Number).sort((a, b) => a - b);
    q("[data-tab]").innerHTML = ks.length ? graph(TTABL4(ks, ks.map((x) => x - 2), ks.map((x) => (x - 2) * 180)), 300) : `<span class="small muted">Recorded results appear here.</span>`;
  }
  host.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => { n = +b.dataset.n; draw(); }));
  host.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { m = b.dataset.m; draw(); }));
  q("[data-rec]").onclick = () => { rec[n] = 1; draw(); };
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  "angle sum": (t) => { const n = 3 + (Math.floor(t / 1.3) % 5), P = REG(n); return { spec: POLY(P, { diags: [...Array(n - 3)].map((_, i) => [0, i + 2]), tris: [...Array(n - 2)].map((_, i) => ({ v: [0, i + 1, i + 2], c: ["#F2B33D", "#3E7BFA", "#0F9D8A", "#E5484D", "#8E44AD"][i] })) }), cap: `${n} sides: ${n - 2} × 180 = <b>${(n - 2) * 180}°</b>` }; },
  "interior angle": () => ({ spec: POLY(REG(6, 1, 0), { extra: REG(6, 1, 0).map((p) => ({ a: [0, 0], b: p })), angs: [{ at: 0, t: "120°" }] }), cap: "Two 60° angles meet: 120°" }),
  "regular polygon": (t) => { const k = 1 + (Math.floor(t / 0.7) % 6); return { spec: HEXCL4(k), cap: "Six equilateral triangles: a regular hexagon" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  build: (t) => { const k = 1 + (Math.floor(t / 0.8) % 7); return { spec: HEXCL4(Math.min(6, k)), step: k <= 6 ? `${Math.min(6, k)} triangle${k > 1 ? "s" : ""}` : "a hexagon", cap: k <= 6 ? "Join equilateral triangles round a point…" : "…two 60° angles meet at each vertex: <b>120°</b>" }; },
  pattern: (t) => { const k = Math.floor(t / 1.1) % 6, cols = [3, 4, 5, 6, 7, 8]; return { spec: TTABL4(cols, cols.map((c, i) => (i <= k ? c - 2 : "?")), cols.map((c, i) => (i <= k ? (c - 2) * 180 : "?"))), step: `${cols[k]} sides`, cap: k < 5 ? "One more side: one more triangle, 180° more" : "n sides → n − 2 triangles → <b>(n − 2) × 180°</b>" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const CN = [4, 5, 6, 8, 9, 10, 12];
  function make(slot, seed) {
    const R = SEEDL4(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label });
    const table = () => { const s = int(3, 5), cols = [s, s + 1, s + 2, s + 3, s + 4], hide = int(2, 3); return { cols, hide, spec: TTABL4(cols, cols.map((c, i) => (i <= hide ? c - 2 : "?")), cols.map((c, i) => (i < hide ? (c - 2) * 180 : "?"))) }; };
    const G = {
      "0-green-0": () => { const n = pick(CN); return { q: `Use the diagram. How many triangles make this ${NML4[n] || n + "-sided polygon"}?`, a: `${n}`, parts: [N(n, "Triangles")], graph: CTRL4(n) }; },
      "0-green-1": () => { const n = pick(CN); return { q: "Use the diagram. The polygon is regular, so the angles at the centre are all equal. What is each one?", a: `${360 / n}°`, parts: [N(360 / n, "Angle (°)")], graph: CTRL4(n) }; },
      "0-green-2": () => { const n = pick(CN); return { q: "Use the diagram. How many triangle angles meet at each vertex of the polygon?", a: "2", parts: [N(2, "Angles")], graph: CTRL4(n) }; },
      "0-yellow-0": () => { const n = pick([5, 6, 8, 9, 10, 12]), v = 180 - 360 / n; return { q: `Use the diagram. The regular ${NML4[n]} is split into ${n} identical isosceles triangles. What is each interior angle of the ${NML4[n]}?`, a: `${v}°`, parts: [N(v, "Angle (°)")], graph: CTRL4(n) }; },
      "0-yellow-1": () => { const n = pick(CN); return { q: "Use the diagram. What do the angles at the centre add up to?", a: "360°", parts: [N(360, "Total (°)")], graph: CTRL4(n) }; },
      "0-yellow-2": () => { const [a, A, b, B] = pick([["a square", 90, "an equilateral triangle", 60], ["a regular pentagon", 108, "an equilateral triangle", 60], ["a regular pentagon", 108, "a square", 90], ["a regular hexagon", 120, "a square", 90], ["a regular octagon", 135, "an equilateral triangle", 60]]);
        return { q: `${a[0].toUpperCase() + a.slice(1)} and ${b} share a side. What is the angle where they meet, on the outside edge of the new shape?`, a: `${A + B}°`, parts: [N(A + B, "Angle (°)")] }; },
      "0-red-0": () => { const a = int(30, 80), b = int(30, 100 - (a > 60 ? 20 : 0)), c = 180 - a - b, d = int(30, 80), e = int(30, 90), f = 180 - d - e; if (c < 25 || f < 25 || a + d > 175) return null;
        return { q: `Triangles with angles ${a}°, ${b}°, ${c}° and ${d}°, ${e}°, ${f}° are joined along a side. The ${a}° and ${d}° angles meet. What is that interior angle of the new shape?`, a: `${a + d}°`, parts: [N(a + d, "Angle (°)")] }; },
      "0-red-1": () => { const n = pick(CN); return { q: `Use the diagram. What do all ${n} interior angles of the polygon add up to?`, a: `${(n - 2) * 180}°`, parts: [N((n - 2) * 180, "Total (°)")], graph: CTRL4(n) }; },
      "0-red-2": () => { const k = pick([2, 3, 4, 5]), w = pick(["largest", "smallest", "sum"]), v = w === "largest" ? 120 : w === "smallest" ? 60 : 360, nm = { 2: "a rhombus", 3: "a trapezium", 4: "a parallelogram", 5: "a trapezium" }[k];
        return { q: `${["", "", "Two", "Three", "Four", "Five"][k]} equilateral triangles are joined in a row to make ${nm}. ${w === "sum" ? "What do its interior angles add up to?" : `What is its ${w} interior angle?`}`, a: `${v}°`, parts: [N(v, "Angle (°)")] }; },
      "1-green-0": () => { const T = table(), c = T.cols[T.hide + 1]; return { q: `Use the table. How many triangles does a polygon with ${c} sides split into?`, a: `${c - 2}`, parts: [N(c - 2, "Triangles")], graph: T.spec }; },
      "1-green-1": () => { const T = table(), c = T.cols[T.hide]; return { q: `Use the table. What is the angle sum of a polygon with ${c} sides?`, a: `${(c - 2) * 180}°`, parts: [N((c - 2) * 180, "Angle sum (°)")], graph: T.spec }; },
      "1-green-2": () => { const T = table(); return { q: "Use the table. By how much does the angle sum go up each time a side is added?", a: "180°", parts: [N(180, "Increase (°)")], graph: T.spec }; },
      "1-yellow-0": () => { const n = int(7, 14); return { q: `What is the angle sum of ${AN4(n)}?`, a: `${(n - 2) * 180}°`, parts: [N((n - 2) * 180, "Angle sum (°)")] }; },
      "1-yellow-1": () => { const n = int(8, 20); return { q: `How many triangles does a ${n}-sided polygon split into from one vertex?`, a: `${n - 2}`, parts: [N(n - 2, "Triangles")] }; },
      "1-yellow-2": () => { const t = int(5, 18); return { q: `A polygon splits into ${t} triangles from one vertex. How many sides does it have?`, a: `${t + 2}`, parts: [N(t + 2, "Sides")] }; },
      "1-red-0": () => { const n = int(5, 12); return { q: `A point inside ${AN4(n)} is joined to every vertex. How many triangles are made?`, a: `${n}`, parts: [N(n, "Triangles")] }; },
      "1-red-1": () => { const n = int(5, 12); return { q: `A point inside ${AN4(n)} is joined to every vertex. Use the triangles to find its angle sum.`, a: `${n * 180 - 360}°`, parts: [N(n * 180 - 360, "Angle sum (°)")] }; },
      "1-red-2": () => { const who = pick(["Ava", "Kai", "Noor", "Tom"]), [f, ok] = pick([["180n", 0], ["(n − 2) × 180", 1], ["180n − 360", 1], ["180(n − 1)", 0], ["360n − 180", 0]]); const o = ["Yes", "No: it's (n − 2) × 180"];
        return { q: `${who} says the angle sum of a polygon with n sides is ${f}. Is ${who === "Kai" || who === "Tom" ? "he" : "she"} right?`, a: o[ok ? 0 : 1], parts: [C(o, ok ? 0 : 1, "Right?")] }; },
    };
    let out = null; for (let k = 0; k < 40 && !out; k++) out = (G[slot] || G["0-green-0"])();
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "One triangle for each side.", look: [/triangles/] }, "0-green-1": { how: 0, t: "360 shared equally.", look: [/centre/] },
    "0-green-2": { how: 0, t: "Look at one corner of the polygon.", look: [/meet/] }, "0-yellow-0": { how: 0, t: "Each base angle is (180 − centre angle) ÷ 2; two meet at a vertex.", look: [/interior/] },
    "0-yellow-1": { how: 0, t: "Angles round a point.", look: [/centre/] }, "0-yellow-2": { how: 0, t: "Add the two shapes' angles.", look: [/meet/] },
    "0-red-0": { how: 1, t: "Add the two angles that meet.", look: [/meet/] }, "0-red-1": { how: 2, t: "n triangles × 180, minus 360 at the centre.", look: [/add up/] },
    "0-red-2": { how: 0, t: "Where do two 60° angles meet?", look: [/equilateral/] }, "1-green-0": { how: 0, t: "Subtract 2 from the sides.", look: [/triangles/] },
    "1-green-1": { how: 1, t: "Triangles × 180.", look: [/angle sum/] }, "1-green-2": { how: 1, t: "Compare one column with the next.", look: [/each time/] },
    "1-yellow-0": { how: 1, t: "(n − 2) × 180.", look: [/angle sum/] }, "1-yellow-1": { how: 0, t: "n − 2.", look: [/triangles/] },
    "1-yellow-2": { how: 0, t: "Triangles + 2.", look: [/sides/] }, "1-red-0": { how: 2, t: "One triangle for each side.", look: [/triangles/] },
    "1-red-1": { how: 2, t: "n × 180 − 360.", look: [/angle sum/] }, "1-red-2": { how: 1, t: "Test it on a triangle: n = 3 should give 180.", look: [/right/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Angle sums", intro: "A new polygon every time. Pick your level.",
  note: "Easy: triangles from one vertex. Medium: the angle sum. Hard: work back from the angle sum.",
  make(level) {
    const R = SEEDL4(Math.floor(Math.random() * 1e9)), n = 5 + Math.floor(R() * 20);
    if (level === "easy") return { q: `How many triangles does a polygon with ${n} sides split into from one vertex?`, ans: n - 2, work: `${n} − 2 = ${n - 2}.` };
    if (level === "medium") return { q: `What is the angle sum of a polygon with ${n} sides?`, ans: (n - 2) * 180, work: `(${n} − 2) × 180 = ${(n - 2) * 180}°.` };
    return { q: `A polygon's angle sum is ${(n - 2) * 180}°. How many sides does it have?`, ans: n, work: `${(n - 2) * 180} ÷ 180 = ${n - 2} triangles, so ${n} sides.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U11ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["0-yellow-0", 0], ["0-yellow-1", 0], ["0-red-1", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1], ["1-yellow-0", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice table", sub: "Table 1: copy it and fill it in.", items: [
  { label: "Table 1", spec: TTABL4([3, 4, 5, 6, 7, 8, 9, 10], [1, 2, "?", "?", "?", "?", "?", "?"], [180, "?", "?", "?", "?", "?", "?", "?"]) }] };

// ---------- Build it up: the angle sum ----------
const BUILDUP = (() => {
  const mix = () => ({ n: 5 + Math.floor(Math.random() * 6) });
  const s1 = (M) => ({ kind: "num", ans: M.n, label: "How many sides?", why: () => `${M.n} sides`, hint: "count them" });
  const s2 = (M) => ({ kind: "num", ans: M.n - 2, label: "How many triangles from one vertex?", why: () => `${M.n} − 2 = ${M.n - 2}`, hint: "sides − 2" });
  const s3 = (M) => ({ kind: "num", ans: (M.n - 2) * 180, label: "The angle sum (°)", why: () => `${M.n - 2} × 180 = ${(M.n - 2) * 180}`, hint: "× 180" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(), P = REG(M.n); return { q: "Find the angle sum of this polygon.", spec: POLY(P, { diags: [...Array(M.n - 3)].map((_, i) => [0, i + 2]), dots: true }), steps: steps(M) }; } });
  return { 1: { title: "the angle sum", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Sides", "New: count the sides.", (M) => [s1(M)]), card("Triangles", "New: the triangles from one vertex.", (M) => [s1(M), s2(M)]), card("Angle sum", "New: × 180.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
