// U11-L12 Angle notation: lesson-specific interactive code
const SEEDL12 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const PN12 = { 4: "square", 5: "regular pentagon", 6: "regular hexagon", 8: "regular octagon", 9: "regular nonagon", 10: "regular decagon", 12: "regular dodecagon" };
const LET12 = (n) => [...Array(n)].map((_, i) => String.fromCharCode(65 + i));
const NM12 = (n) => LET12(n).join("");
const DP12 = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1));
const POL12 = (r, a) => [r * Math.cos((a * Math.PI) / 180), r * Math.sin((a * Math.PI) / 180)];
// quadrilateral ABCD with diagonal AC along the x-axis: ∠BAC = a1, ∠ABC = b, ∠BCA = c1 (B below); ∠CAD = a2, ∠ADC = d, ∠ACD = c2 (D above)
const QUAD12 = (a1, b, c1, a2, d, c2, AC = 4) => { const s = (x) => Math.sin((x * Math.PI) / 180), AB = (AC * s(c1)) / s(b), AD = (AC * s(c2)) / s(d); return [[0, 0], POL12(AB, -a1), [AC, 0], POL12(AD, a2)].map((p) => p.map((v) => +v.toFixed(4))); };
const QD12 = (q, o = {}) => { const [A, B, C, D] = QUAD12(...q); return POLY([A, B, C, D], { labels: ["A", "B", "C", "D"], diags: [[0, 2]], angs: [{ at: 1, t: o.b || `${q[1]}°` }, { at: 3, t: `${q[4]}°` }], arcs: [{ c: A, a: B, b: C, t: `${q[0]}°` }, { c: A, a: C, b: D, t: `${q[3]}°` }] }); };
// regular n-gon ABC… (A bottom left), centre O with radii to vertices in rad; arcs(P) gives marked angles
const REGC12 = (n, o = {}) => { const P = REG(n, 1, 270 - 180 / n), rad = o.rad || [0, 1], c = o.centre !== false;
  return POLY(P, { labels: LET12(n), eq: [...Array(n).keys()], extra: c ? rad.map((i) => ({ a: [0, 0], b: P[i], c: "#3E7BFA", dash: true })) : [], texts: c ? [{ at: [0.07, 0.1], t: "O", c: "#23264A" }] : [], arcs: o.arcs ? o.arcs(P) : [], diags: o.diags || [] }); };
const INT12 = (n) => 180 - 360 / n;

// ---------- explorer: name the angle ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center"><button type="button" data-new>New angle</button><span style="width:10px"></span><span data-keys style="display:flex;gap:6px;flex-wrap:wrap"></span><button type="button" data-clr>Clear</button><button type="button" data-chk>Check</button></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:center"><div data-pic></div><div data-why class="u6x-why" style="font-size:20px"></div></div></div>`;
  const q = (s) => host.querySelector(s); let T, pick = [];
  function fresh() { const R = SEEDL12(Math.floor(Math.random() * 1e9)), n = 5 + Math.floor(R() * 2), L = LET12(n), kind = Math.floor(R() * 3), v = Math.floor(R() * n), nx = (k) => (v + k + n) % n;
    if (kind === 0) T = { n, centre: false, at: L[v], ends: [L[nx(-1)], L[nx(1)]], arc: (P) => [{ c: P[v], a: P[nx(1)], b: P[nx(-1)], t: "?" }], diags: [] };
    else if (kind === 1) T = { n, centre: false, at: L[v], ends: [L[nx(1)], L[nx(2)]], arc: (P) => [{ c: P[v], a: P[nx(1)], b: P[nx(2)], t: "?" }], diags: [[v, nx(2)]] };
    else T = { n, centre: true, rad: [v, nx(1)], at: "O", ends: [L[v], L[nx(1)]], arc: (P) => [{ c: [0, 0], a: P[v], b: P[nx(1)], t: "?" }], diags: [] };
    pick = []; q("[data-keys]").innerHTML = [...L, ...(T.centre ? ["O"] : [])].map((x) => `<button type="button" data-k="${x}">${x}</button>`).join("");
    q("[data-keys]").querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { if (pick.length < 3) { pick.push(b.dataset.k); show(); } }));
    q("[data-pic]").innerHTML = graph(REGC12(n, { centre: T.centre, rad: T.rad, arcs: T.arc, diags: T.diags }), 380).replace("<svg ", '<svg style="width:100%;max-height:50vh" '); show(); }
  function show(res) { q("[data-why]").innerHTML = `Name the angle marked ?<br><br><b style="font-size:30px">∠${pick.join("") || "___"}</b>` + (res || ""); }
  q("[data-new]").onclick = fresh; q("[data-clr]").onclick = () => { pick = []; show(); };
  q("[data-chk]").onclick = () => { if (pick.length !== 3) return show("<br><br>Click three letters."); const ok = pick[1] === T.at && ((pick[0] === T.ends[0] && pick[2] === T.ends[1]) || (pick[0] === T.ends[1] && pick[2] === T.ends[0]));
    show(ok ? `<br><br><span style="color:#0F9D8A"><b>Yes!</b> ∠${T.ends[0]}${T.at}${T.ends[1]} or ∠${T.ends[1]}${T.at}${T.ends[0]}.</span>` : `<br><br><span style="color:#E5484D">Not quite.</span> ${pick[1] !== T.at ? `The vertex is ${T.at}: it goes in the middle.` : `The arms go to ${T.ends[0]} and ${T.ends[1]}.`}`); };
  fresh();
}

// ---------- key words ----------
const KWVIZ = {
  "angle notation": (t) => { const k = Math.floor(t / 1.6) % 3, q = [40, 110, 30, 35, 95, 50], [A, B, C, D] = QUAD12(...q), arcs = [[{ c: B, a: C, b: A, t: "∠ABC" }], [{ c: A, a: B, b: C, t: "∠BAC" }], [{ c: C, a: A, b: B, t: "∠BCA" }]][k];
    return { spec: POLY([A, B, C, D], { labels: ["A", "B", "C", "D"], diags: [[0, 2]], arcs }), cap: ["∠ABC: the angle at B", "∠BAC: the angle at A, between AB and AC", "∠BCA: the angle at C, between CB and CA"][k] }; },
  vertex: () => ({ spec: REGC12(5, { centre: false, arcs: (P) => [{ c: P[1], a: P[2], b: P[0], t: "?" }] }), cap: "∠ABC: B is the vertex" }),
  "interior angle": () => ({ spec: REGC12(6, { centre: false, arcs: (P) => [{ c: P[1], a: P[2], b: P[0], t: "120°" }] }), cap: "Regular hexagon: ∠ABC = <b>120°</b>" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  name: (t) => { const k = Math.floor(t / 1.6) % 3, [A, B, C, D] = QUAD12(40, 110, 30, 35, 95, 50), arcs = [[{ c: A, a: B, b: C, t: "?" }], [{ c: A, a: C, b: D, t: "?" }], [{ c: A, a: B, b: D, t: "?" }]][k];
    return { spec: POLY([A, B, C, D], { labels: ["A", "B", "C", "D"], diags: [[0, 2]], arcs }), step: ["∠BAC", "∠CAD", "∠BAD"][k], cap: ["vertex A, arms to B and C", "vertex A, arms to C and D", "vertex A, arms to B and D"][k] }; },
  regs: (t) => { const k = Math.floor(t / 1.6) % 3; return { spec: REGC12(6, { arcs: (P) => [[{ c: P[1], a: P[2], b: P[0], t: "?" }], [{ c: [0, 0], a: P[0], b: P[1], t: "?" }], [{ c: P[0], a: P[1], b: [0, 0], t: "?" }]][k] }), step: ["∠ABC", "∠AOB", "∠OAB"][k], cap: ["180 − 60 = <b>120°</b>", "360 ÷ 6 = <b>60°</b>", "(180 − 60) ÷ 2 = <b>60°</b>"][k] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDL12(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label });
    const quad = () => { for (let k = 0; k < 50; k++) { const a1 = 5 * int(5, 10), b = 5 * int(16, 24), c1 = 180 - a1 - b, a2 = 5 * int(5, 10), d = 5 * int(16, 22), c2 = 180 - a2 - d; if (c1 >= 20 && c2 >= 20) return [a1, b, c1, a2, d, c2]; } return null; };
    const tri3 = () => pick([["P", "Q", "R"], ["A", "B", "C"], ["X", "Y", "Z"], ["L", "M", "N"], ["D", "E", "F"]]);
    const G = {
      "0-green-0": () => { const q = quad(); return q && { q: "Use the diagram. What is ∠ABC?", a: `${q[1]}°`, parts: [N(q[1], "Angle (°)")], graph: QD12(q) }; },
      "0-green-1": () => { const q = quad(); return q && { q: "Use the diagram. Find ∠BCA.", a: `${q[2]}°`, parts: [N(q[2], "Angle (°)")], graph: QD12(q) }; },
      "0-green-2": () => { const q = quad(); return q && { q: "Use the diagram. Find ∠ACD.", a: `${q[5]}°`, parts: [N(q[5], "Angle (°)")], graph: QD12(q) }; },
      "0-yellow-0": () => { const q = quad(); return q && { q: "Use the diagram. Find ∠BCD.", a: `${q[2] + q[5]}°`, parts: [N(q[2] + q[5], "Angle (°)")], graph: QD12(q) }; },
      "0-yellow-1": () => { const [a, b, c] = tri3(), x = 5 * int(6, 16), y = 5 * int(6, 16), z = 180 - x - y; return z >= 15 && { q: `In triangle ${a}${b}${c}, ∠${a}${b}${c} = ${x}° and ∠${b}${c}${a} = ${y}°. Find ∠${c}${a}${b}.`, a: `${z}°`, parts: [N(z, "Angle (°)")] }; },
      "0-yellow-2": () => { const [a, b, c] = tri3(), o = R() < 0.5 ? [a, b, c] : [c, b, a], opts = [`At ${b}`, `At ${o[0]}`, `At ${o[2]}`, `Between ${o[0]} and ${o[2]}`], S = ((k) => { const x = opts.map((t, i) => ({ t, i })); for (let i = 3; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return { opts: x.map((y) => y.t), v: x.findIndex((y) => y.i === 0) }; })();
        return { q: `Where is ∠${o.join("")}?`, a: opts[0], parts: [C(S.opts, S.v, "Answer")] }; },
      "0-red-0": () => { const L = pick([["A", "B", "C", "D"], ["P", "Q", "R", "S"], ["W", "X", "Y", "Z"]]), x = 5 * int(14, 24), y = 5 * int(14, 24), z = 5 * int(14, 24), w = 360 - x - y - z; return w > 40 && w < 175 && { q: `In quadrilateral ${L.join("")}, ∠${L[3]}${L[0]}${L[1]} = ${x}°, ∠${L[0]}${L[1]}${L[2]} = ${y}° and ∠${L[1]}${L[2]}${L[3]} = ${z}°. Find ∠${L[2]}${L[3]}${L[0]}.`, a: `${w}°`, parts: [N(w, "Angle (°)")] }; },
      "0-red-1": () => { const q = quad(); return q && { q: "Use the diagram. Find ∠BAD + ∠BCD.", a: `${q[0] + q[3] + q[2] + q[5]}°`, parts: [N(q[0] + q[3] + q[2] + q[5], "Total (°)")] , graph: QD12(q) }; },
      "0-red-2": () => { const co = pick([[1, 2, 3], [1, 1, 2], [2, 3, 4], [1, 3, 5], [1, 4, 4], [2, 2, 5]]), s = co.reduce((a, b) => a + b, 0), x = 180 / s, k = int(0, 2), nm = ["∠BAC", "∠ABC", "∠BCA"][k]; return Number.isInteger(x) && { q: `In triangle ABC, ∠BAC = ${co[0] === 1 ? "x" : co[0] + "x"}, ∠ABC = ${co[1] === 1 ? "x" : co[1] + "x"} and ∠BCA = ${co[2] === 1 ? "x" : co[2] + "x"}. Find ${nm}.`, a: `${co[k] * x}°`, parts: [N(co[k] * x, "Angle (°)")] }; },
      "1-green-0": () => { const n = pick([5, 6, 8, 9, 10]); return { q: `Use the diagram. ${NM12(n)} is a ${PN12[n]} with centre O. Find ∠ABC.`, a: `${INT12(n)}°`, parts: [N(INT12(n), "Angle (°)")], graph: REGC12(n) }; },
      "1-green-1": () => { const n = pick([5, 6, 8, 9, 10]); return { q: `Use the diagram. ${NM12(n)} is a ${PN12[n]} with centre O. Find ∠AOB.`, a: `${360 / n}°`, parts: [N(360 / n, "Angle (°)")], graph: REGC12(n) }; },
      "1-green-2": () => { const n = pick([5, 6, 8, 9, 10]), v = (180 - 360 / n) / 2; return { q: `Use the diagram. ${NM12(n)} is a ${PN12[n]} with centre O. Find ∠OAB.`, a: `${DP12(v)}°`, parts: [N(v, "Angle (°)")], graph: REGC12(n) }; },
      "1-yellow-0": () => { const n = pick([5, 6, 8, 9, 10, 12]); return { q: `${NM12(n)} is a ${PN12[n]}. Find ∠ABC.`, a: `${INT12(n)}°`, parts: [N(INT12(n), "Angle (°)")] }; },
      "1-yellow-1": () => { const n = pick([5, 6, 8, 9, 10, 12]); return { q: `${NM12(n)} is a ${PN12[n]} with centre O. Find ∠AOB.`, a: `${360 / n}°`, parts: [N(360 / n, "Angle (°)")] }; },
      "1-yellow-2": () => { const n = pick([5, 6, 8, 9, 10, 12]), v = (180 - 360 / n) / 2; return { q: `${NM12(n)} is a ${PN12[n]} with centre O. Find ∠OAB.`, a: `${DP12(v)}°`, parts: [N(v, "Angle (°)")] }; },
      "1-red-0": () => { const n = pick([6, 8, 9, 10, 12]), v = ((n - 4) * 180) / n; return { q: `${NM12(n)} is a ${PN12[n]}. Find ∠ACE.`, a: `${DP12(v)}°`, parts: [N(v, "Angle (°)")] }; },
      "1-red-1": () => { const n = pick([5, 6, 8, 9, 10, 12]), v = INT12(n) - (180 - INT12(n)) / 2; return { q: `${NM12(n)} is a ${PN12[n]}. Find ∠ACD.`, a: `${DP12(v)}°`, parts: [N(v, "Angle (°)")] }; },
      "1-red-2": () => { const n = pick([8, 9, 10, 12, 15, 18, 20, 24, 30, 36]); return R() < 0.5 ? { q: `A regular polygon has centre O, and ∠AOB = ${360 / n}°. How many sides does it have?`, a: `${n}`, parts: [N(n, "Sides")] } : { q: `A regular polygon has centre O, and ∠OAB = ${DP12((180 - 360 / n) / 2)}°. How many sides does it have?`, a: `${n}`, parts: [N(n, "Sides")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 1, t: "The middle letter is the vertex.", look: [/ABC/] }, "0-green-1": { how: 2, t: "Triangle ABC: 180 − the other two.", look: [/BCA/] },
    "0-green-2": { how: 2, t: "Triangle ACD: 180 − the other two.", look: [/ACD/] }, "0-yellow-0": { how: 2, t: "∠BCA + ∠ACD.", look: [/BCD/] },
    "0-yellow-1": { how: 1, t: "Angles in a triangle: 180°.", look: [/Find/] }, "0-yellow-2": { how: 0, t: "The middle letter.", look: [/Where/] },
    "0-red-0": { how: 1, t: "Angles in a quadrilateral: 360°.", look: [/Find/] }, "0-red-1": { how: 2, t: "Find each part, then add.", look: [/\+/] },
    "0-red-2": { how: 1, t: "Add the x's: 180°.", look: [/Find/] }, "1-green-0": { how: 0, t: "180 − 360 ÷ n.", look: [/ABC/] },
    "1-green-1": { how: 1, t: "360 ÷ n.", look: [/AOB/] }, "1-green-2": { how: 2, t: "(180 − ∠AOB) ÷ 2.", look: [/OAB/] },
    "1-yellow-0": { how: 0, t: "180 − 360 ÷ n.", look: [/ABC/] }, "1-yellow-1": { how: 1, t: "360 ÷ n.", look: [/AOB/] },
    "1-yellow-2": { how: 2, t: "(180 − ∠AOB) ÷ 2.", look: [/OAB/] }, "1-red-0": { how: 0, t: "Draw it: triangle ACE. Use isosceles triangles at the edges.", look: [/ACE/] },
    "1-red-1": { how: 0, t: "∠BCD − ∠BCA.", look: [/ACD/] }, "1-red-2": { how: 1, t: "∠AOB = 360 ÷ n.", look: [/sides/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Angle notation", intro: "A new question every time. Pick your level.",
  note: "Easy: ∠AOB. Medium: ∠OAB. Hard: ∠ACD.",
  make(level) {
    const R = SEEDL12(Math.floor(Math.random() * 1e9)), n = [5, 6, 8, 9, 10, 12][Math.floor(R() * 6)], e = 360 / n;
    if (level === "easy") return { q: `${NM12(n)} is a ${PN12[n]} with centre O. Find ∠AOB.`, ans: e, work: `360 ÷ ${n} = ${e}°.` };
    if (level === "medium") return { q: `${NM12(n)} is a ${PN12[n]} with centre O. Find ∠OAB.`, ans: (180 - e) / 2, work: `(180 − ${e}) ÷ 2 = ${DP12((180 - e) / 2)}°.` };
    const i = 180 - e, v = i - (180 - i) / 2; return { q: `${NM12(n)} is a ${PN12[n]}. Find ∠ACD.`, ans: v, work: `∠BCD = ${i}°; ∠BCA = (180 − ${i}) ÷ 2 = ${DP12((180 - i) / 2)}°; ∠ACD = ${DP12(v)}°.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U11ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["0-yellow-0", 0], ["0-red-1", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice shapes", sub: "Shapes 1: name each marked angle. Shapes 2: regular polygons with centre O.", items: [
  { label: "Shapes 1", spec: POLYS([5, 6, 5, 6].map((n, k) => REGC12(n, { centre: false, diags: k >= 2 ? [[0, 2]] : [], arcs: (P) => [k === 0 ? { c: P[1], a: P[2], b: P[0], t: "?" } : k === 1 ? { c: P[3], a: P[4], b: P[2], t: "?" } : { c: P[0], a: P[1], b: P[2], t: "?" }] }).poly), { cols: 2 }) },
  { label: "Shapes 2", spec: POLYS([5, 6, 8, 10].map((n) => REGC12(n, { arcs: (P) => [{ c: [0, 0], a: P[0], b: P[1], t: "?" }] }).poly), { cols: 2 }) }] };

// ---------- Build it up: ∠OAB in a regular polygon ----------
const BUILDUP = (() => {
  const mix = () => ({ n: [5, 6, 8, 9, 10, 12][Math.floor(Math.random() * 6)] });
  const s1 = (M) => ({ kind: "num", ans: 360 / M.n, label: "∠AOB (°)", why: () => `360 ÷ ${M.n} = ${360 / M.n}`, hint: "360 ÷ n" });
  const s2 = (M) => ({ kind: "num", ans: 180 - 360 / M.n, label: "∠OAB + ∠OBA (°)", why: () => `180 − ${360 / M.n} = ${180 - 360 / M.n}`, hint: "angles in a triangle" });
  const s3 = (M) => ({ kind: "num", ans: (180 - 360 / M.n) / 2, label: "∠OAB (°)", why: () => `${180 - 360 / M.n} ÷ 2 = ${DP12((180 - 360 / M.n) / 2)}`, hint: "isosceles: halve" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `${NM12(M.n)} is a ${PN12[M.n]} with centre O.`, spec: REGC12(M.n, { arcs: (P) => [{ c: P[0], a: P[1], b: [0, 0], t: "?" }] }), steps: steps(M) }; } });
  return { 1: { title: "∠OAB in a regular polygon", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("∠AOB", "New: 360 ÷ n.", (M) => [s1(M)]), card("What's left", "New: 180 − it.", (M) => [s1(M), s2(M)]), card("∠OAB", "New: halve.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
