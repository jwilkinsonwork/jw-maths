// U14-L1 Faces, edges and vertices: lesson-specific interactive code
const SEEDD1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const BLUED1 = "#3E7BFA", REDD1 = "#E5484D", INKD1 = "#23264A", GOLDD1 = "#F2B33D", TEALD1 = "#0F9D8A";
const NAMED1 = { 3: "triangle", 4: "square", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon" };
const ADJD1 = { 3: "triangular", 4: "square", 5: "pentagonal", 6: "hexagonal", 7: "heptagonal", 8: "octagonal", 9: "nonagonal", 10: "decagonal" };
const CAPD1 = (s) => s[0].toUpperCase() + s.slice(1);
// a solid by kind: ["prism", n] (n = 4 is a cuboid), ["pyramid", n]
const SHAPED1 = (kind, n) => (kind === "prism" ? (n === 4 ? CUBOID3(4, 2.6, 2.2) : NPRISM3(n, 2, 4)) : NPYRAMID3(n, 2.4, 3.2));
const FEVD1 = (kind, n) => (kind === "prism" ? [n + 2, 3 * n, 2 * n] : [n + 1, 2 * n, n + 1]);
const SOLD1 = (kind, n, o = {}) => SOLID({ ...SHAPED1(kind, n), ...o });

// ---------- explorer: turning solids round ----------
// Drag to turn the solid. Tap faces, edges or vertices to mark them; hidden edges are dashed, and faces at the back can only be tapped after turning the solid round.
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const W = 560, H = 380;
  const LIB = { cuboid: ["Cuboid", CUBOID3(4, 2.6, 2.2)], tri: ["Triangular prism", PRISM3([[0, 0], [3.4, 0], [1.7, 2.8]], 4)], sqpy: ["Square-based pyramid", NPYRAMID3(4, 2.4, 3.2)], tet: ["Triangular-based pyramid", NPYRAMID3(3, 2.4, 3)],
    pent: ["Pentagonal prism", NPRISM3(5, 2, 4)], hex: ["Hexagonal prism", NPRISM3(6, 2, 4)], pentpy: ["Pentagonal-based pyramid", NPYRAMID3(5, 2.4, 3.2)] };
  const STEPS = [
    { k: "faces", t: "Faces", how: "Tap every face of the cuboid. Drag to turn it round and find the faces at the back.", sol: "cuboid", mode: "f" },
    { k: "edges", t: "Edges", how: "Now tap every edge. The dashed ones are at the back.", sol: "cuboid", mode: "e" },
    { k: "verts", t: "Vertices", how: "Now tap every vertex (corner).", sol: "cuboid", mode: "v" },
    { k: "prism", t: "A prism", how: "Count the faces, edges and vertices of the triangular prism. Tap them if it helps, then type the numbers in.", sol: "tri", mode: "f" },
    { k: "rule", t: "The pattern", how: "Work out faces + vertices − edges for the cuboid and the prism. Then predict the number of edges of this hexagonal prism: it has 8 faces and 12 vertices.", sol: "hex", mode: "e" },
  ];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><svg data-svg viewBox="0 0 ${W} ${H}" style="width:100%;flex:none;aspect-ratio:${W}/${H};height:auto;touch-action:none;user-select:none;background:#fff;border-radius:18px;cursor:grab" role="img" aria-label="A solid you can turn"></svg><div data-read style="margin-top:6px;font-size:16px"></div>
    <div data-ask style="display:none;margin-top:6px;font-size:16px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div><div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), svg = q("[data-svg]");
  let sol = "cuboid", mode = "f", az = -32, el = 24, mk = { f: new Set(), e: new Set(), v: new Set() }, step = 0, done = false, freeMode = false, fb = "", drag = null;
  const shape = () => { const s = LIB[sol][1], c = s.v.reduce((a, p) => V3.add(a, p), [0, 0, 0]).map((x) => x / s.v.length); return { v: s.v.map((p) => V3.sub(p, c)), f: s.f }; };
  const totals = () => { const s = shape(), E = new Set(); s.f.forEach((f) => f.forEach((a, i) => { const b = f[(i + 1) % f.length]; E.add(a < b ? `${a}-${b}` : `${b}-${a}`); })); return { f: s.f.length, e: E.size, v: s.v.length }; };
  function ctl() {
    let h = `<span style="font-weight:800">Tap:</span>` + [["f", "Faces"], ["e", "Edges"], ["v", "Vertices"]].map(([k, t]) => `<button type="button" data-m="${k}" style="${k === mode ? "background:#23264A;color:#fff;border-color:#23264A" : ""}">${t}</button>`).join("") + `<button type="button" data-b="clear">Clear marks</button>`;
    if (freeMode) h += `<select data-sol style="font-size:15px;padding:4px 6px;border-radius:8px">${Object.entries(LIB).map(([k, [t]]) => `<option value="${k}"${k === sol ? " selected" : ""}>${t}</option>`).join("")}</select>`;
    q("[data-ctl]").innerHTML = h;
    host.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { mode = b.dataset.m; render(); }));
    q('[data-b="clear"]').onclick = () => { mk = { f: new Set(), e: new Set(), v: new Set() }; fb = ""; check(); render(); };
    const sel = q("[data-sol]"); if (sel) sel.onchange = () => { sol = sel.value; mk = { f: new Set(), e: new Set(), v: new Set() }; fb = ""; render(); };
  }
  function draw() {
    const s = shape(), G = SOLIDGEO(s, az, el), k = 62, f = (v) => v.toFixed(1), P = G.S.map((p) => [W / 2 + p[0] * k, H / 2 + p[1] * k]); let g = "";
    G.faces.forEach((F) => { if (!F.front) return; const on = mk.f.has(F.i); g += `<path d="M${F.f.map((i) => P[i].map(f).join(" ")).join(" L")} Z" fill="${on ? "#7FA8FB" : SHADE3(GOLDD1, F.n)}" fill-opacity="${on ? 0.85 : 0.75}" data-f="${F.i}" style="cursor:pointer"/>`; });
    G.edges.forEach((E) => { const a = P[E.a], b = P[E.b], key = `${E.a}-${E.b}`, on = mk.e.has(key);
      g += `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${on ? REDD1 : INKD1}" stroke-width="${on ? 6 : E.hidden ? 2 : 3}"${E.hidden ? ' stroke-dasharray="7 6"' : ""} opacity="${E.hidden && !on ? 0.65 : 1}" pointer-events="none"/>`;
      if (mode === "e") g += `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="transparent" stroke-width="18" data-e="${key}" style="cursor:pointer"/>`; });
    P.forEach((p, i) => { const on = mk.v.has(i); if (mode === "v" || on) g += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${on ? 9 : 7}" fill="${on ? TEALD1 : "#fff"}" stroke="${on ? "#fff" : INKD1}" stroke-width="2" opacity="${G.vfront[i] || on ? 1 : 0.6}"/>${mode === "v" ? `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="16" fill="transparent" data-v="${i}" style="cursor:pointer"/>` : ""}`; });
    g += `<text x="16" y="30" font-size="20" font-weight="900" fill="${INKD1}">${LIB[sol][0]}</text>`;
    svg.innerHTML = g;
    const T = totals(); q("[data-read]").innerHTML = `<b style="color:#3E7BFA">Faces tapped: ${mk.f.size}</b> &nbsp; <b style="color:${REDD1}">Edges tapped: ${mk.e.size}</b> &nbsp; <b style="color:${TEALD1}">Vertices tapped: ${mk.v.size}</b>` +
      (freeMode ? `<br><span style="color:#6B7280">${LIB[sol][0]}: ${mk.f.size === T.f ? "all the faces ✓ " : ""}${mk.e.size === T.e ? "all the edges ✓ " : ""}${mk.v.size === T.v ? "all the vertices ✓" : ""}</span>` : "");
  }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Choose any solid. Turn it, tap its faces, edges and vertices, and check F + V − E." : STEPS[step].how;
    const K = freeMode ? "" : STEPS[step].k, ask = q("[data-ask]");
    if ((K === "prism" || K === "rule") && !done) { ask.style.display = ""; if (!ask.dataset.k || ask.dataset.k !== K) { ask.dataset.k = K;
        ask.innerHTML = K === "prism" ? `Faces <input data-a="f" type="number" style="width:4em"> Edges <input data-a="e" type="number" style="width:4em"> Vertices <input data-a="v" type="number" style="width:4em"> <button type="button" data-b="chk">Check</button>`
          : `Cuboid: 6 + 8 − 12 = <input data-a="c" type="number" style="width:4em"> &nbsp; Prism: 5 + 6 − 9 = <input data-a="p" type="number" style="width:4em"> &nbsp; Hexagonal prism edges: <input data-a="h" type="number" style="width:4em"> <button type="button" data-b="chk">Check</button>`;
        ask.querySelector('[data-b="chk"]').onclick = chk; } }
    else { ask.style.display = "none"; ask.dataset.k = ""; }
    q("[data-fb]").innerHTML = fb;
    q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
  }
  function render() { ctl(); draw(); panel(); }
  function check() {
    if (freeMode) return; const K = STEPS[step].k, T = totals();
    if (K === "faces") { if (mk.f.size === T.f) { done = true; fb = `✓ <b>6 faces</b>: top, bottom, front, back, left and right. You had to turn it to find the back ones.`; } else fb = mk.f.size ? `${mk.f.size} so far.` : ""; }
    if (K === "edges") { if (mk.e.size === T.e) { done = true; fb = `✓ <b>12 edges</b>: 4 round the top, 4 round the bottom, 4 up the sides. 3 of them are hidden at the back.`; } else fb = mk.e.size ? `${mk.e.size} so far.` : ""; }
    if (K === "verts") { if (mk.v.size === T.v) { done = true; fb = `✓ <b>8 vertices</b>: 4 on top and 4 on the bottom.`; } else fb = mk.v.size ? `${mk.v.size} so far.` : ""; }
  }
  function chk() { const val = (k) => parseFloat(q(`[data-a="${k}"]`).value), K = STEPS[step].k;
    if (K === "prism") { const ok = val("f") === 5 && val("e") === 9 && val("v") === 6; fb = ok ? "✓ 2 triangles + 3 rectangles = 5 faces; 3 + 3 + 3 = 9 edges; 3 + 3 = 6 vertices." : `${val("f") === 5 ? "Faces ✓. " : "Faces: the 2 ends and the 3 sides. "}${val("e") === 9 ? "Edges ✓. " : "Edges: round each end, plus the ones joining them. "}${val("v") === 6 ? "Vertices ✓." : "Vertices: the corners of the two ends."}`; done = ok; }
    if (K === "rule") { const ok = val("c") === 2 && val("p") === 2 && val("h") === 18; fb = ok ? "✓ F + V − E = 2 for both, so for the hexagonal prism 8 + 12 − E = 2 and <b>E = 18</b>. Tap its edges to check!" : `${val("c") === 2 && val("p") === 2 ? "Both make 2 ✓. Now: 8 + 12 − E = 2." : "Work out each calculation."}`; done = ok; }
    render(); }
  svg.addEventListener("pointerdown", (e) => { const p = [e.clientX, e.clientY], t = e.target.dataset || {}; drag = { p, az0: az, el0: el, moved: false, t: { ...t } }; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.p[0], dy = e.clientY - drag.p[1]; if (Math.hypot(dx, dy) > 6) drag.moved = true;
    if (drag.moved) { az = drag.az0 - dx * 0.6; el = Math.max(-80, Math.min(80, drag.el0 + dy * 0.5)); draw(); } });
  const up = () => { if (!drag) return; const d = drag; drag = null;
    if (!d.moved) { const t = d.t; if (t.f != null && mode === "f") { const i = +t.f; mk.f.has(i) ? mk.f.delete(i) : mk.f.add(i); } if (t.e != null) { mk.e.has(t.e) ? mk.e.delete(t.e) : mk.e.add(t.e); } if (t.v != null) { const i = +t.v; mk.v.has(i) ? mk.v.delete(i) : mk.v.add(i); } check(); draw(); panel(); } };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  host.querySelectorAll("[data-b]").forEach((b) => { if (b.dataset.b === "clear") return; b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; done = false; fb = ""; if (step >= STEPS.length) { freeMode = true; fb = "Try: pick a pyramid. Predict its counts, then tap to check."; } else { const S = STEPS[step]; if (S.sol !== sol) { sol = S.sol; mk = { f: new Set(), e: new Set(), v: new Set() }; } else mk[S.mode] = new Set(); mode = S.mode; check(); } }
    if (k === "free") { freeMode = true; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; done = false; sol = "cuboid"; mode = "f"; az = -32; el = 24; mk = { f: new Set(), e: new Set(), v: new Set() }; fb = ""; }
    render(); }; });
  render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  face: (t) => { const s = CUBOID3(4, 2.6, 2.2), i = [1, 2, 3][Math.floor(t / 1.2) % 3]; return { spec: SOLID({ ...s, az: -32 + 10 * Math.sin(t), hf: [i] }), cap: "a <b>face</b>: a flat surface" }; },
  edge: (t) => { const s = CUBOID3(4, 2.6, 2.2), E = [[4, 5], [5, 6], [1, 5], [0, 1], [1, 2], [0, 4]], e = E[Math.floor(t / 0.8) % E.length]; return { spec: SOLID({ ...s, az: -32 + 10 * Math.sin(t), he: [e] }), cap: "an <b>edge</b>: where two faces meet" }; },
  "vertex (vertices)": (t) => { const s = CUBOID3(4, 2.6, 2.2), n = 1 + (Math.floor(t / 0.5) % 8); return { spec: SOLID({ ...s, az: -32 + 10 * Math.sin(t), hv: [4, 5, 6, 7, 0, 1, 2, 3].slice(0, n) }), cap: `${n} of 8 <b>vertices</b> (corners)` }; },
  prism: (t) => { const n = 3 + (Math.floor(t / 1.6) % 4); return { spec: SOLID({ ...(n === 4 ? CUBOID3(4, 3, 3) : NPRISM3(n, 2, 4)), az: -40 + t * 25, hf: [0] }), cap: `the same ${NAMED1[n]} all the way through` }; },
  pyramid: (t) => { const n = 3 + (Math.floor(t / 1.6) % 4); return { spec: SOLID({ ...NPYRAMID3(n, 2.4, 3.2), az: -30 + t * 25 }), cap: `a ${NAMED1[n]} base, triangles meeting at the apex` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  fev: (t) => { const k = Math.floor(t / 1.8) % 3, s = CUBOID3(4, 2.6, 2.2), az = -32 + 20 * Math.sin(t * 0.6);
    return [{ spec: SOLID({ ...s, az, hf: [1, 2, 3] }), step: "faces", cap: "6 faces" }, { spec: SOLID({ ...s, az, he: [[4, 5], [5, 6], [6, 7], [4, 7], [0, 1], [1, 2], [2, 3], [0, 3], [0, 4], [1, 5], [2, 6], [3, 7]] }), step: "edges", cap: "12 edges" }, { spec: SOLID({ ...s, az, hv: [0, 1, 2, 3, 4, 5, 6, 7] }), step: "vertices", cap: "8 vertices" }][k]; },
  patterns: (t) => { const n = 3 + (Math.floor(t / 1.8) % 4), [F, E, V] = FEVD1("prism", n); return { spec: SOLID({ ...(n === 4 ? CUBOID3(4, 3, 3) : NPRISM3(n, 2, 4)), az: -40 + t * 20 }), step: `${n}-sided ends`, cap: `${F} + ${V} − ${E} = 2` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDD1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label }), nm = (kind, n) => (kind === "prism" ? (n === 4 ? "cuboid" : `${ADJD1[n]} prism`) : `${n === 4 ? "square" : NAMED1[n]}-based pyramid`.replace("triangle-based", "triangular-based"));
    const CH = (right, pool) => { const o = [right]; for (const p of pool) if (!o.includes(p) && o.length < 4) o.push(p); const s = o.sort(() => R() - 0.5); return { t: "choice", opts: s, v: s.indexOf(right), label: "Shape" }; };
    const anyShape = () => { const kind = pick(["prism", "pyramid"]); return { kind, n: kind === "prism" ? int(3, 8) : int(3, 7) }; };
    const W = ["faces", "edges", "vertices"];
    const diag = (w) => () => { const { kind, n } = anyShape(), v = FEVD1(kind, n)[w]; return { q: `Use the diagram. How many ${W[w]} does this ${nm(kind, n)} have?`, a: `${v}`, parts: [N(v, CAPD1(W[w]))], graph: SOLD1(kind, n, { az: -32 + int(-12, 12) }) }; };
    const text = (w) => () => { const { kind, n } = anyShape(), v = FEVD1(kind, n)[w]; return { q: `How many ${W[w]} does a ${nm(kind, n)} have?`, a: `${v}`, parts: [N(v, CAPD1(W[w]))] }; };
    const G = {
      "0-green-0": diag(0), "0-green-1": diag(1), "0-green-2": diag(2), "0-yellow-0": text(0), "0-yellow-1": text(1), "0-yellow-2": text(2),
      "0-red-0": () => { const n = int(3, 10); return { q: `A prism has ${n + 2} faces. How many edges does it have?`, a: `${3 * n}`, parts: [N(3 * n, "Edges")] }; },
      "0-red-1": () => { const n = int(3, 10); return { q: `A pyramid has ${2 * n} edges. How many vertices does it have?`, a: `${n + 1}`, parts: [N(n + 1, "Vertices")] }; },
      "0-red-2": () => { const n = int(3, 10); return { q: `A prism has ${2 * n} vertices. How many faces does it have?`, a: `${n + 2}`, parts: [N(n + 2, "Faces")] }; },
      "1-green-0": () => { const n = int(4, 6), base = R() < 0.0; return { q: "Use the diagram. What shape is the blue face?", a: "Triangle", parts: [CH("Triangle", ["Rectangle", "Square", CAPD1(NAMED1[n]), "Pentagon", "Hexagon"])], graph: SOLD1("pyramid", n, { hf: [2] }) }; },
      "1-green-1": () => { const n = int(4, 7); return { q: `Use the diagram. How many triangular faces does this ${nm("pyramid", n)} have?`, a: `${n}`, parts: [N(n, "Triangular faces")], graph: SOLD1("pyramid", n) }; },
      "1-green-2": () => { const n = int(4, 7); return { q: `Use the diagram. How many faces does this ${nm("pyramid", n)} have altogether?`, a: `${n + 1}`, parts: [N(n + 1, "Faces")], graph: SOLD1("pyramid", n) }; },
      "1-yellow-0": () => { const n = pick([3, 5, 6, 7, 8]); return { q: `How many rectangular faces does a ${ADJD1[n]} prism have?`, a: `${n}`, parts: [N(n, "Rectangular faces")] }; },
      "1-yellow-1": () => { const n = int(5, 8); return { q: `What shape are the two end faces of a ${ADJD1[n]} prism?`, a: `${CAPD1(NAMED1[n])}s`, parts: [CH(`${CAPD1(NAMED1[n])}s`, ["Rectangles", "Triangles", "Pentagons", "Hexagons", "Octagons", "Heptagons"])] }; },
      "1-yellow-2": () => { const n = int(7, 12); return { q: `A prism has ends with ${n} sides. How many edges does it have?`, a: `${3 * n}`, parts: [N(3 * n, "Edges")] }; },
      "1-red-0": () => { const n = int(5, 12); return { q: `A prism has ${3 * n} edges. How many faces does it have?`, a: `${n + 2}`, parts: [N(n + 2, "Faces")] }; },
      "1-red-1": () => { const n = int(5, 8); return { q: `A pyramid has ${n + 1} faces. What shape is its base?`, a: CAPD1(NAMED1[n]), parts: [CH(CAPD1(NAMED1[n]), ["Pentagon", "Hexagon", "Heptagon", "Octagon", "Square"])] }; },
      "1-red-2": () => { const { kind, n } = anyShape(), [F, E, V] = FEVD1(kind, n); return { q: `A solid has ${F} faces and ${V} vertices. Use F + V − E = 2 to find how many edges it has.`, a: `${E}`, parts: [N(E, "Edges")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Count the ends (or the base), then the faces round the sides.", look: [/faces/] }, "0-green-1": { how: 0, t: "Count round the top, round the bottom, then the ones joining them. Dashed lines count.", look: [/edges/] },
    "0-green-2": { how: 0, t: "Count the corners: don't forget the hidden one.", look: [/vertices/] }, "0-yellow-0": { how: 1, t: "Picture the shape: count the ends or base, then the sides.", look: [/faces/] },
    "0-yellow-1": { how: 1, t: "Edges round each end, plus the ones joining them (or up to the apex).", look: [/edges/] }, "0-yellow-2": { how: 1, t: "The corners of each end (or the base, plus the apex).", look: [/vertices/] },
    "0-red-0": { how: 2, t: "n + 2 faces, so n = faces − 2. Then edges = 3n.", look: [/prism/] }, "0-red-1": { how: 1, t: "2n edges, so n = edges ÷ 2. Then vertices = n + 1.", look: [/pyramid/] },
    "0-red-2": { how: 2, t: "2n vertices, so n = vertices ÷ 2. Then faces = n + 2.", look: [/prism/] }, "1-green-0": { how: 0, t: "Count its sides.", look: [/blue/] },
    "1-green-1": { how: 0, t: "One triangle for each side of the base.", look: [/triangular/] }, "1-green-2": { how: 0, t: "The triangles plus the base.", look: [/altogether/] },
    "1-yellow-0": { how: 0, t: "One rectangle for each side of the end face.", look: [/rectangular/] }, "1-yellow-1": { how: 0, t: "The ends are the prism's cross-section.", look: [/end faces/] },
    "1-yellow-2": { how: 1, t: "3 × the number of sides.", look: [/edges/] }, "1-red-0": { how: 1, t: "3n edges: find n, then n + 2 faces.", look: [/edges/] },
    "1-red-1": { how: 1, t: "A pyramid has n + 1 faces.", look: [/base/] }, "1-red-2": { how: 2, t: "Put the numbers into F + V − E = 2 and solve.", look: [/F \+ V/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Faces, edges and vertices", intro: "A new question every time. Pick your level.",
  note: "Easy: count from a drawing. Medium: use the patterns. Hard: use F + V − E = 2.",
  make(level) {
    const R = SEEDD1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), kind = R() < 0.5 ? "prism" : "pyramid", n = int(3, 8), [F, E, V] = FEVD1(kind, n);
    const nm = kind === "prism" ? (n === 4 ? "cuboid" : `${ADJD1[n]} prism`) : `${n === 4 ? "square" : n === 3 ? "triangular" : NAMED1[n]}-based pyramid`;
    if (level === "easy") return { q: `How many edges does this ${nm} have?`, ans: E, work: kind === "prism" ? `${n} round each end + ${n} joining them = ${E}.` : `${n} round the base + ${n} up to the apex = ${E}.`, spec: SOLD1(kind, n) };
    if (level === "medium") { const m = int(7, 15); return { q: `A ${kind} has a ${kind === "prism" ? "cross-section" : "base"} with ${m} sides. How many vertices does it have?`, ans: kind === "prism" ? 2 * m : m + 1, work: kind === "prism" ? `${m} on each end: ${2 * m}.` : `${m} base corners + the apex: ${m + 1}.` }; }
    return { q: `A solid has ${F} faces and ${E} edges. How many vertices does it have?`, ans: V, work: `${F} + V − ${E} = 2, so V = ${V}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1 and Silver 3 use these diagrams.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }, { label: "Silver 3", spec: L.tiered.silver[2][3].graph }] };

// ---------- Build it up: counting a prism ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDD1(Math.floor(Math.random() * 1e9)); return { n: [3, 5, 6, 7, 8][Math.floor(R() * 5)] }; };
  const s1 = (M) => ({ kind: "num", ans: M.n + 2, label: "Faces", why: () => `2 ends + ${M.n} rectangles`, hint: "the two ends, then one rectangle per side" });
  const s2 = (M) => ({ kind: "num", ans: 3 * M.n, label: "Edges", why: () => `${M.n} + ${M.n} + ${M.n}`, hint: "round each end, then the ones joining them" });
  const s3 = (M) => ({ kind: "num", ans: 2 * M.n, label: "Vertices", why: () => `${M.n} + ${M.n}`, hint: "the corners of the two ends" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Count the faces, edges and vertices of this ${ADJD1[M.n]} prism.`, spec: SOLD1("prism", M.n), steps: steps(M) }; } });
  return { 0: { title: "counting a prism", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Faces", "New: the faces.", (M) => [s1(M)]), card("Edges", "New: the edges.", (M) => [s1(M), s2(M)]), card("Vertices", "New: the vertices.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
