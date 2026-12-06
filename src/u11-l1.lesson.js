// U11-L1 Polygons: lesson-specific interactive code
const SEEDL1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NAMESL1 = { 3: "Triangle", 4: "Quadrilateral", 5: "Pentagon", 6: "Hexagon", 7: "Heptagon", 8: "Octagon", 9: "Nonagon", 10: "Decagon", 12: "Dodecagon" };
const NAMEL1 = (n) => NAMESL1[n] || `${n}-gon`;
// a pool of shapes: k = "poly" | "curve" | "open" | "cross"; n sides; reg (regular); cc (concave)
const POOLL1 = [
  { k: "poly", pts: [[0, 0], [4, 0], [1.5, 3]], n: 3 }, { k: "poly", pts: [[0, 0], [4, 0.5], [3.5, 3], [0.5, 2.5]], n: 4 },
  { k: "poly", pts: [[0, 0], [2, 1.5], [4, 0], [4, 2], [2, 3.5], [0, 2]], n: 6, cc: 1 }, { k: "poly", pts: REG(3), n: 3, reg: 1 }, { k: "poly", pts: REG(4), n: 4, reg: 1 },
  { k: "poly", pts: REG(5), n: 5, reg: 1 }, { k: "poly", pts: REG(6), n: 6, reg: 1 }, { k: "poly", pts: REG(8), n: 8, reg: 1 },
  { k: "poly", pts: [[0, 0], [3, 0], [4.5, 2.598], [1.5, 2.598]], n: 4 }, { k: "poly", pts: [[0, 0], [2, 1], [4, 0], [2, 3]], n: 4, cc: 1 },
  { k: "poly", pts: [[0, 0], [4, 0], [4, 2], [0, 2]], n: 4 }, { k: "poly", pts: [[0, 0], [3, 0], [3, 1], [1, 1], [1, 3], [0, 3]], n: 6, cc: 1 },
  { k: "poly", pts: [[0, 0], [4, 0], [5, 2], [2.5, 4], [0, 2.5]], n: 5 }, { k: "poly", pts: [[0, 0], [3, -0.5], [5, 1.5], [4.5, 4], [1.5, 4.5], [-0.5, 2.5]], n: 6 },
  { k: "poly", pts: [[0, 0], [4, 0], [4, 3], [2, 1.5], [0, 3]], n: 5, cc: 1 }, { k: "poly", pts: [[0, 0], [5, 0], [6, 2], [4, 4], [1, 4], [-1, 2]], n: 6 },
  { k: "curve", curve: "M10 70 Q20 10 60 15 Q100 25 85 70 Q50 95 10 70 Z" }, { k: "curve", curve: "M10 70 A40 40 0 0 1 90 70 Z" }, { k: "curve", curve: "M10 80 L50 10 L90 80 Q50 60 10 80 Z" },
  { k: "open", pts: [[0, 0], [3, 0], [4, 2], [2, 4], [0, 3]] }, { k: "open", pts: [[0, 0], [4, 0], [4, 3], [0, 3], [0, 1]] },
  { k: "cross", pts: [[0, 0], [3, 0], [0, 2], [3, 2]] }, { k: "cross", pts: [[0, 0], [4, 3], [4, 0], [0, 3], [2, -1]] },
];
const PANELL1 = (s) => (s.k === "curve" ? { curve: s.curve } : { pts: s.pts, open: s.k === "open" });

// ---------- explorer: polygon builder ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><button type="button" data-close>Close the shape</button><button type="button" data-undo>Undo</button><button type="button" data-clr>Clear</button><span style="flex:1"></span><span data-stat style="font-weight:800"></span></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:16px;align-items:center"><div data-g style="cursor:crosshair"></div><div data-why class="u6x-why" style="font-size:18px"></div></div></div>`;
  const q = (s) => host.querySelector(s), NX = 9, NY = 7, st = 52, m = 26, W = m * 2 + st * (NX - 1), H = m * 2 + st * (NY - 1);
  let V = [], closed = false;
  const SX = (p) => m + p[0] * st, SY = (p) => H - m - p[1] * st;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const segX = (a, b, c, d) => { const d1 = cross(c, d, a), d2 = cross(c, d, b), d3 = cross(a, b, c), d4 = cross(a, b, d); return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0)); };
  function info() {
    const n = V.length; if (!closed) return n ? `${n} vert${n === 1 ? "ex" : "ices"} so far. ${n >= 3 ? "Tap the <b>first dot</b> (yellow) or press <b>Close the shape</b> to finish." : "Keep tapping dots."}` : "Tap the dots to place the corners.";
    let crossing = false; for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (segX(V[i], V[(i + 1) % n], V[j], V[(j + 1) % n])) crossing = true; }
    if (crossing) return `<b>Not a polygon:</b> two of the sides cross. A polygon's sides only meet at the vertices.`;
    const area = V.reduce((s, p, i) => s + p[0] * V[(i + 1) % n][1] - V[(i + 1) % n][0] * p[1], 0) / 2; if (Math.abs(area) < 1e-9) return "<b>Not a polygon:</b> it has no inside.";
    const sg = Math.sign(area), angs = V.map((p, i) => { const a = V[(i - 1 + n) % n], b = V[(i + 1) % n], t = (Math.atan2(a[1] - p[1], a[0] - p[0]) - Math.atan2(b[1] - p[1], b[0] - p[0])) * sg; return ((((t * 180) / Math.PI) % 360) + 360) % 360; });
    if (angs.some((a) => Math.abs(a - 180) < 0.01)) return "Two sides make a straight line: that's really one side. Move a vertex.";
    const rf = angs.filter((a) => a > 180).length, L = V.map((p, i) => Math.hypot(V[(i + 1) % n][0] - p[0], V[(i + 1) % n][1] - p[1])), reg = L.every((x) => Math.abs(x - L[0]) < 1e-6) && angs.every((a) => Math.abs(a - angs[0]) < 0.5);
    return `<b>A ${NAMEL1(n).toLowerCase()}</b>: ${n} sides, ${n} vertices.<br>${rf ? `<b>Concave</b>: ${rf} reflex angle${rf > 1 ? "s" : ""}.` : "<b>Convex</b>: no reflex angles."}<br>${reg ? "<b>Regular</b>: equal sides and equal angles." : "<b>Irregular.</b>"}<br>Diagonals from one vertex: ${n} − 3 = <b>${n - 3}</b>.<br><span class="small muted">Angles: ${angs.map((a) => Math.round(a) + "°").join(", ")}</span>`;
  }
  function draw() {
    let g = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-height:52vh" role="img" aria-label="Dot grid">`;
    if (V.length) g += `<path d="M${V.map((p) => SX(p) + " " + SY(p)).join(" L")}${closed ? " Z" : ""}" fill="${closed ? "#EEF3FB" : "none"}" stroke="#23264A" stroke-width="3" stroke-linejoin="round"/>`;
    for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) g += `<circle cx="${SX([x, y])}" cy="${SY([x, y])}" r="4" fill="#9AA5BF"/>`;
    V.forEach((p, i) => (g += `<circle cx="${SX(p)}" cy="${SY(p)}" r="${i ? 7 : 9}" fill="${i ? "#23264A" : "#F2B33D"}"/>`));
    q("[data-g]").innerHTML = g + "</svg>"; q("[data-why]").innerHTML = info(); q("[data-stat]").textContent = closed ? "closed" : `${V.length} corners`;
  }
  q("[data-g]").addEventListener("click", (e) => { if (closed) return; const svg = q("[data-g] svg"), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const x = Math.round((p.x - m) / st), y = Math.round((H - m - p.y) / st); if (x < 0 || y < 0 || x >= NX || y >= NY) return; if (V.length >= 3 && V[0][0] === x && V[0][1] === y) { closed = true; draw(); return; } if (V.some((v) => v[0] === x && v[1] === y)) return; V.push([x, y]); draw(); });
  q("[data-close]").onclick = () => { if (V.length >= 3) { closed = true; draw(); } };
  q("[data-undo]").onclick = () => { if (closed) closed = false; else V.pop(); draw(); };
  q("[data-clr]").onclick = () => { V = []; closed = false; draw(); };
  V = [[1, 1], [5, 1], [6, 4], [3, 3], [1, 5]]; closed = true; draw();
}

// ---------- key words ----------
const KWVIZ = {
  polygon: (t) => { const k = Math.floor(t / 1.4) % 4, P = [POOLL1[5], POOLL1[16], POOLL1[19], POOLL1[21]][k]; return { spec: POLYS([{ ...PANELL1(P), lab: " " }], { cols: 1 }), cap: ["A polygon: closed, straight sides", "Not a polygon: a curved side", "Not a polygon: not closed", "Not a polygon: sides cross"][k] }; },
  vertex: (t) => { const k = Math.floor(t / 0.8) % 5; return { spec: POLY(REG(5), { hlv: [k], dots: true }), cap: `Vertex ${k + 1} of 5: where two sides meet` }; },
  diagonal: (t) => { const k = Math.floor(t / 0.9) % 4; return { spec: POLY(REG(6), { hlv: [0], diags: [[0, 2], [0, 3], [0, 4]].slice(0, k) }), cap: k < 3 ? `${k} diagonal${k === 1 ? "" : "s"} from this vertex…` : "<b>3</b> diagonals: 6 − 3" }; },
  "regular polygon": (t) => { const n = 3 + (Math.floor(t / 1.2) % 6); return { spec: POLY(REG(n), { eq: [...Array(n).keys()] }), cap: `A regular ${NAMEL1(n).toLowerCase()}: equal sides, equal angles` }; },
  concave: (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: k ? POLY([[0, 0], [2, 1], [4, 0], [2, 3]], { angs: [{ at: 1, t: "233°" }] }) : POLY([[0, 0], [3, 0], [3, 1], [1, 1], [1, 3], [0, 3]], { angs: [{ at: 3, t: "270°" }] }), cap: "A reflex angle: a corner points inwards" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  ispoly: (t) => { const k = Math.floor(t / 1.3) % 4, P = [POOLL1[13], POOLL1[17], POOLL1[20], POOLL1[22]][k]; return { spec: POLYS([{ ...PANELL1(P), lab: " " }], { cols: 1 }), step: ["polygon", "curved", "not closed", "crossing"][k], cap: ["Closed, straight sides, no crossing: <b>a polygon</b>", "A curved side: not a polygon", "A gap: not a polygon", "Sides cross: not a polygon"][k] }; },
  sortpoly: (t) => { const k = Math.floor(t / 1.4) % 3; return { spec: [POLY(REG(6), { eq: [0, 1, 2, 3, 4, 5] }), POLY([[0, 0], [3, 0], [4.5, 2.598], [1.5, 2.598]], { eq: [0, 1, 2, 3], angs: [{ at: 0, t: "60°" }, { at: 1, t: "120°" }] }), POLY([[0, 0], [2, 1], [4, 0], [2, 3]], { angs: [{ at: 1, t: "233°" }] })][k], step: ["regular", "irregular", "concave"][k], cap: ["Equal sides <b>and</b> equal angles: regular", "Equal sides, unequal angles: irregular", "A reflex angle: concave"][k] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const NM = [3, 4, 5, 6, 7, 8, 9, 10];
  function make(slot, seed) {
    const R = SEEDL1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label });
    const shuf = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const polysP = POOLL1.filter((s) => s.k === "poly"), nonP = POOLL1.filter((s) => s.k !== "poly");
    const set = (np) => shuf([...shuf(polysP).slice(0, 8 - np), ...shuf(nonP).slice(0, np)]);
    const draw = (S) => POLYS(S.map(PANELL1), { cols: 4 });
    const nameOpts = (n) => { const o = shuf([n, ...shuf(NM.filter((x) => x !== n)).slice(0, 3)]); return { o: o.map(NAMEL1), v: o.indexOf(n) }; };
    const G = {
      "0-green-0": () => { const S = set(int(2, 5)), v = S.filter((s) => s.k === "poly").length; return { q: "Use the diagram. How many of the shapes are polygons?", a: `${v}`, parts: [N(v, "Polygons")], graph: draw(S) }; },
      "0-green-1": () => { const S = set(int(2, 4)), i = S.findIndex((s) => s.k === "poly"), L = "ABCDEFGH"[i]; return { q: `Use the diagram. How many sides does shape ${L} have?`, a: `${S[i].n}`, parts: [N(S[i].n, "Sides")], graph: draw(S) }; },
      "0-green-2": () => { const n = pick(NM), O = nameOpts(n); return { q: `A polygon has ${n} sides. What is it called?`, a: NAMEL1(n), parts: [C(O.o, O.v, "Name")] }; },
      "0-yellow-0": () => { const S = set(int(2, 4)), i = S.findIndex((s) => s.k !== "poly"), L = "ABCDEFGH"[i], why = { curve: "It has a curved side", open: "It isn't closed", cross: "Its sides cross" }[S[i].k], o = ["It has a curved side", "It isn't closed", "Its sides cross"];
        return { q: `Use the diagram. Why is shape ${L} not a polygon?`, a: why, parts: [C(o, o.indexOf(why), "Reason")], graph: draw(S) }; },
      "0-yellow-1": () => { const [a, b] = shuf(NM).slice(0, 2), w = pick(["sides", "vertices"]); return { q: `How many ${w} do ${/^[aeiou]/i.test(NAMEL1(a)) ? "an" : "a"} ${NAMEL1(a).toLowerCase()} and ${/^[aeiou]/i.test(NAMEL1(b)) ? "an" : "a"} ${NAMEL1(b).toLowerCase()} have altogether?`, a: `${a + b}`, parts: [N(a + b, w[0].toUpperCase() + w.slice(1))] }; },
      "0-yellow-2": () => { const S = set(int(2, 4)), v = S.filter((s) => s.k === "poly").reduce((t, s) => t + s.n, 0); return { q: "Use the diagram. What is the total number of sides of all the polygons?", a: `${v}`, parts: [N(v, "Sides")], graph: draw(S) }; },
      "0-red-0": () => { const n = int(5, 12), s = int(3, 9); return { q: `A regular polygon has a perimeter of ${n * s} cm. Each side is ${s} cm. How many sides does it have?`, a: `${n}`, parts: [N(n, "Sides")] }; },
      "0-red-1": () => { const who = pick(["Ben", "Mia", "Raj", "Zoe"]), n = pick([4, 5, 6]), c = pick(["cross", "ok", "curve"]), nm = NAMEL1(n).toLowerCase();
        const q = c === "cross" ? `${who} says a closed shape made of ${n} straight sides that cross over each other is a ${nm}.` : c === "ok" ? `${who} says a closed shape made of ${n} straight sides that don't cross is a ${nm}.` : `${who} says a closed shape with ${n - 1} straight sides and one curved side is a ${nm}.`;
        const o = ["Yes", c === "curve" ? "No: all the sides must be straight" : "No: the sides must not cross"], v = c === "ok" ? 0 : 1; return { q: `${q} Is that right?`, a: o[v], parts: [C(o, v, "Right?")] }; },
      "0-red-2": () => { const a = pick(NM), b = pick(NM); return { q: `${/^[aeiou]/i.test(NAMEL1(a)) ? "An" : "A"} ${NAMEL1(a).toLowerCase()} and ${/^[aeiou]/i.test(NAMEL1(b)) ? "an" : "a"} ${NAMEL1(b).toLowerCase()} are joined along one side, with no overlap and no sides in a straight line. How many sides does the new shape have?`, a: `${a + b - 2}`, parts: [N(a + b - 2, "Sides")] }; },
      "1-green-0": () => { const S = shuf(polysP).slice(0, 8), v = S.filter((s) => s.reg).length; return { q: "Use the diagram. How many of the shapes are regular?", a: `${v}`, parts: [N(v, "Regular")], graph: draw(S) }; },
      "1-green-1": () => { const S = shuf(polysP).slice(0, 8), v = S.filter((s) => s.cc).length; return { q: "Use the diagram. How many of the shapes are concave?", a: `${v}`, parts: [N(v, "Concave")], graph: draw(S) }; },
      "1-green-2": () => { const n = pick([4, 5, 6, 7, 8]); return { q: `How many diagonals can be drawn from one vertex of ${/^[aeiou]/i.test(NAMEL1(n)) ? "an" : "a"} ${NAMEL1(n).toLowerCase()}?`, a: `${n - 3}`, parts: [N(n - 3, "Diagonals")] }; },
      "1-yellow-0": () => { const [sh, why] = pick([["a rhombus that isn't a square", "Its angles are not all equal"], ["a rectangle that isn't a square", "Its sides are not all equal"], ["an isosceles triangle that isn't equilateral", "Its sides are not all equal"]]), o = ["Its angles are not all equal", "Its sides are not all equal", "It is concave"];
        return { q: `Why is ${sh} not a regular polygon?`, a: why, parts: [C(o, o.indexOf(why), "Reason")] }; },
      "1-yellow-1": () => { const n = pick([7, 8, 9, 10, 12]); return { q: `How many diagonals can be drawn from one vertex of ${/^[aeiou]/i.test(NAMEL1(n)) ? "an" : "a"} ${NAMEL1(n).toLowerCase()}?`, a: `${n - 3}`, parts: [N(n - 3, "Diagonals")] }; },
      "1-yellow-2": () => { const S = shuf(polysP).slice(0, 8), v = S.filter((s) => !s.reg && !s.cc).length; return { q: "Use the diagram. How many of the shapes are both irregular and convex?", a: `${v}`, parts: [N(v, "Shapes")], graph: draw(S) }; },
      "1-red-0": () => { const d = int(4, 17); return { q: `From one vertex of a polygon you can draw ${d} diagonals. How many sides does the polygon have?`, a: `${d + 3}`, parts: [N(d + 3, "Sides")] }; },
      "1-red-1": () => { const [q, yes, why] = pick([["Can a triangle be concave?", 0, "No: its angles add to 180°, so none can be reflex"], ["Can a quadrilateral be concave?", 1, "Yes: an arrowhead has a reflex angle"], ["Can a regular polygon be concave?", 0, "No: its angles are all equal, so none can be reflex"]]);
        const o = yes ? ["Yes: an arrowhead has a reflex angle", "No: it would not close"] : ["Yes", why]; return { q, a: o[yes ? 0 : 1], parts: [C(o, yes ? 0 : 1, "Answer")] }; },
      "1-red-2": () => { const n = pick([5, 6, 7, 8, 9, 10]), v = (n * (n - 3)) / 2; return { q: `How many diagonals does ${/^[aeiou]/i.test(NAMEL1(n)) ? "an" : "a"} ${NAMEL1(n).toLowerCase()} have altogether?`, a: `${v}`, parts: [N(v, "Diagonals")] }; },
    };
    let out = null; for (let k = 0; k < 20 && !out; k++) out = (G[slot] || G["0-green-0"])();
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Straight sides? Closed? No crossing?", look: [/polygons/] }, "0-green-1": { how: 1, t: "Count the sides, or the vertices.", look: [/sides/] },
    "0-green-2": { how: 1, t: "tri 3, quad 4, penta 5, hexa 6, hepta 7, octa 8, nona 9, deca 10.", look: [/called/] }, "0-yellow-0": { how: 0, t: "Which rule does it break?", look: [/why/i] },
    "0-yellow-1": { how: 2, t: "Write the sides of each, then add.", look: [/altogether/] }, "0-yellow-2": { how: 0, t: "Find the polygons first, then add their sides.", look: [/total/] },
    "0-red-0": { how: 2, t: "Perimeter ÷ one side.", look: [/perimeter/] }, "0-red-1": { how: 0, t: "Check all three rules.", look: [/right/] },
    "0-red-2": { how: 2, t: "The shared side disappears from both shapes.", look: [/joined/] }, "1-green-0": { how: 0, t: "Equal sides and equal angles.", look: [/regular/] },
    "1-green-1": { how: 1, t: "Look for a corner that points inwards.", look: [/concave/] }, "1-green-2": { how: 2, t: "n − 3", look: [/diagonals/] },
    "1-yellow-0": { how: 0, t: "Regular needs equal sides AND equal angles.", look: [/regular/] }, "1-yellow-1": { how: 2, t: "n − 3", look: [/diagonals/] },
    "1-yellow-2": { how: 1, t: "Not regular, and no reflex angle.", look: [/irregular/] }, "1-red-0": { how: 2, t: "n − 3 = diagonals, so n = diagonals + 3.", look: [/sides/] },
    "1-red-1": { how: 1, t: "What would a reflex angle need?", look: [/concave/] }, "1-red-2": { how: 2, t: "n − 3 from each vertex, but each diagonal gets counted twice.", look: [/altogether/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Sides and diagonals", intro: "A new polygon every time. Pick your level.",
  note: "Easy: sides from the perimeter. Medium: diagonals from one vertex. Hard: all the diagonals.",
  make(level) {
    const R = SEEDL1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), n = int(5, 15);
    if (level === "easy") { const s = int(2, 12); return { q: `A regular polygon has a perimeter of ${n * s} cm and sides of ${s} cm. How many sides does it have?`, ans: n, work: `${n * s} ÷ ${s} = ${n}.` }; }
    if (level === "medium") return { q: `How many diagonals can be drawn from one vertex of a polygon with ${n} sides?`, ans: n - 3, work: `${n} − 3 = ${n - 3}.` };
    return { q: `How many diagonals does a polygon with ${n} sides have altogether?`, ans: (n * (n - 3)) / 2, work: `${n} × ${n - 3} ÷ 2 = ${(n * (n - 3)) / 2}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U11ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-yellow-0", 0], ["0-yellow-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-yellow-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice shapes", sub: "Shapes 1: eight shapes, A to H.", items: [
  { label: "Shapes 1", spec: POLYS([{ pts: REG(5) }, { pts: [[0, 0], [2, -1.2], [4, 0], [2, 3]] }, { pts: [[0, 0], [2, 1], [4, 0], [2, 3]] }, { pts: REG(8) }, { pts: [[0, 0], [4, 0], [0, 3]] },
    { curve: "M10 70 A40 40 0 0 1 90 70 Z" }, { pts: [[0, 0], [3, -0.5], [5, 1.5], [4.5, 4], [1.5, 4.5], [-0.5, 2.5]] },
    { pts: [...Array(10)].map((_, i) => { const a = ((90 + 36 * i) * Math.PI) / 180, r = i % 2 ? 0.45 : 1; return [+(r * Math.cos(a)).toFixed(4), +(r * Math.sin(a)).toFixed(4)]; }) }], { cols: 4 }) }] };

// ---------- Build it up: diagonals from one vertex ----------
const BUILDUP = (() => {
  const mix = () => ({ n: 4 + Math.floor(Math.random() * 6) });
  const s1 = (M) => ({ kind: "num", ans: M.n, label: "How many vertices?", why: () => `${M.n} vertices`, hint: "count the corners" });
  const s2 = (M) => ({ kind: "num", ans: 3, label: "How many vertices can't you join to?", why: () => "itself and its two neighbours: 3", hint: "itself, and the two next to it" });
  const s3 = (M) => ({ kind: "num", ans: M.n - 3, label: "Diagonals from one vertex", why: () => `${M.n} − 3 = ${M.n - 3}`, hint: "subtract" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: "How many diagonals can be drawn from the yellow vertex?", spec: POLY(REG(M.n), { hlv: [0], dots: true }), steps: steps(M) }; } });
  return { 1: { title: "diagonals from one vertex", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Vertices", "New: count the vertices.", (M) => [s1(M)]), card("Not allowed", "New: which can't you join to?", (M) => [s1(M), s2(M)]), card("Diagonals", "New: subtract.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
