// U14-L7 Surface area of prisms: lesson-specific interactive code
const SEEDD7 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const CSD7 = "#9DBDFC", STRIPD7 = "#FDBA74";
const NUMD7 = (x) => +(+x).toFixed(2);
const AREAD7 = (p) => Math.abs(AREA2(p)), PERD7 = (p) => p.reduce((s, q, i) => s + Math.hypot(p[(i + 1) % p.length][0] - q[0], p[(i + 1) % p.length][1] - q[1]), 0);
const SIDESD7 = (p) => p.map((q, i) => NUMD7(Math.hypot(p[(i + 1) % p.length][0] - q[0], p[(i + 1) % p.length][1] - q[1])));
const CCWD7 = (p) => (AREA2(p) < 0 ? [...p].reverse() : p);
const PRISMSD7 = {
  rt: { name: "Triangular prism (3-4-5)", poly: [[0, 0], [4, 0], [0, 3]], L: 10 }, iso: { name: "Triangular prism (6-5-5)", poly: [[0, 0], [6, 0], [3, 4]], L: 8 },
  trap: { name: "Trapezium prism", poly: [[0, 0], [8, 0], [5, 4], [3, 4]], L: 5 }, lsh: { name: "L-shaped prism", poly: [[0, 0], [5, 0], [5, 2], [2, 2], [2, 4], [0, 4]], L: 6 },
  cub: { name: "Cuboid (3 by 2 ends)", poly: [[0, 0], [3, 0], [3, 2], [0, 2]], L: 5 },
};
// a prism's net with each rectangle labelled (its width, or its area once shown) and the length down the side
const DIMNETD7 = (poly, L, o = {}) => { poly = CCWD7(poly); const n = poly.length, a = o.a != null ? o.a : n - 1, N = PRISMNET3(poly, L, a), w = SIDESD7(poly), A = NUMD7(AREAD7(poly)), sh = o.show || new Set(), fc = {};
  fc[n] = fc[n + 1] = CSD7; if (o.strip) for (let i = 0; i < n; i++) fc[i] = STRIPD7;
  const labs = [...w.map((x, i) => (sh.has(i) ? `${NUMD7(x * L)}` : o.areas ? `${NUMD7(x * L)}` : o.widths === false ? "" : `${x}`)), ...[n, n + 1].map((i) => (sh.has(i) || o.areas ? `${A}` : o.endq ? "?" : ""))];
  const dims = [{ a: [0, -L], b: [0, 0], t: `${L} cm` }]; if (o.strip) dims.push({ a: [0, 0.0001], b: [w.reduce((s, x) => s + x, 0), 0.0001], t: `perimeter ${NUMD7(PERD7(poly))} cm`, side: 1 });
  return { N, spec: NET({ faces: N.faces, labs, fc, dims, fsz: 0.85, aspect: o.aspect || 1.2 }) }; };
const FOLDD7 = (poly, L, t, o = {}) => { const N = PRISMNET3(CCWD7(poly), L, poly.length - 1), n = poly.length, xs = [].concat(...N.faces.map((f) => f.p.map((p) => p[0]))), ys = [].concat(...N.faces.map((f) => f.p.map((p) => p[1]))), m = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  return SOLID({ ...NETFOLD3(N.net, t), paint: true, fc: { [n]: "#3E7BFA", [n + 1]: "#3E7BFA" }, az: o.az != null ? o.az : -30, el: o.el != null ? o.el : 30, aspect: 1.15, k: (200 / m) * (1 + 0.8 * t) }); };
const LABPRISMD7 = (poly, L, el, Le, extra = {}) => { const n = poly.length, c = poly.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]); return SOLID({ ...PRISM3(poly, L), hf: [0], el2: [...el.map(([i, t]) => ({ e: [i, (i + 1) % n], t, ref: [c[0], 0, c[1]] })), { e: [Le, Le + n], t: `${L} cm` }], ...extra }); };
const WAVED7 = (t, sp = 0.9) => 0.5 - 0.5 * Math.cos(t * sp);

// ---------- explorer: unwrap a prism ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const STEPS = [
    { k: "unfold", t: "Unwrap it", how: "Drag the slider (or press Unfold) to open the prism out into its net. Which faces are the ends? What are the rest?", key: "rt" },
    { k: "tap", t: "Add the faces", how: "Tap every face of the net to find its area. Each rectangle is its width × 10 cm; each end is ½ × 4 × 3.", key: "rt" },
    { k: "strip", t: "The strip", how: "The three rectangles make one long strip. How wide is it? What's its area?", key: "rt" },
    { k: "short", t: "The shortcut", how: "This L-shaped prism is 6 cm long. Its cross-section has area 14 cm² and perimeter 18 cm. Use 2 × area + perimeter × length to find its surface area.", key: "lsh" },
  ];
  host.innerHTML = `<div class="u6x"><style>[data-flat] text{pointer-events:none}</style><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr) minmax(0,.9fr);gap:14px;align-items:start">
    <div><div data-flat style="background:#fff;border-radius:16px;aspect-ratio:1.2/1;cursor:pointer"></div><div data-read style="margin-top:6px;font-size:15px"></div></div>
    <div><div data-solid style="background:#fff;border-radius:16px;touch-action:none;cursor:grab;aspect-ratio:1.15/1"></div>
      <div style="display:flex;gap:8px;align-items:center;margin-top:6px"><span style="font-weight:800">Fold</span><input data-t type="range" min="0" max="100" value="100" style="flex:1;min-width:60px"><button type="button" data-b="up" style="white-space:nowrap">Fold up</button><button type="button" data-b="flat">Unfold</button></div>
      <div data-ask style="display:none;margin-top:6px;font-size:15px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), flat = q("[data-flat]"), sol = q("[data-solid]"), slider = q("[data-t]");
  let key = "rt", L = 10, t = 1, az = -30, el = 30, step = 0, done = false, freeMode = false, fb = "", shown = new Set(), anim = null, drag = null;
  const P = () => CCWD7(PRISMSD7[key].poly), K = () => (freeMode ? "free" : STEPS[step].k), n = () => P().length;
  const stats = () => { const A = NUMD7(AREAD7(P())), Pm = NUMD7(PERD7(P())); return { A, Pm, SA: NUMD7(2 * A + Pm * L) }; };
  function drawFlat() { const all = K() === "free" || done && K() !== "tap", D = DIMNETD7(P(), L, { show: shown, areas: all, strip: K() === "strip" || K() === "short" || K() === "free", endq: K() === "tap" });
    flat.innerHTML = graph(D.spec, 300); }
  function drawSolid() { sol.innerHTML = graph(FOLDD7(P(), L, t, { az, el }), 300); }
  function read() { const s = stats(), w = SIDESD7(P());
    if (K() === "tap") { const tot = [...shown].reduce((a, i) => a + (i < n() ? w[i] * L : s.A), 0); q("[data-read]").innerHTML = `Faces found: <b>${shown.size}</b> of ${n() + 2} · running total <b>${NUMD7(tot)} cm²</b>`; return; }
    q("[data-read]").innerHTML = K() === "unfold" ? "" : (K() === "strip" || K() === "short") && !done ? `Length ${L} cm` : `Ends: 2 × ${s.A} = ${NUMD7(2 * s.A)} · strip: ${s.Pm} × ${L} = ${NUMD7(s.Pm * L)}<br>Surface area = <b style="font-size:18px">${s.SA} cm²</b>`; }
  function ctl() { const top = q("[data-ctl]"); let h = `<b>${PRISMSD7[key].name}</b>`;
    if (K() === "free") h += `<select data-sol style="font-size:15px;padding:3px 6px;border-radius:8px;margin-left:8px">${Object.entries(PRISMSD7).map(([k, v]) => `<option value="${k}"${k === key ? " selected" : ""}>${v.name}</option>`).join("")}</select><span style="margin-left:10px;font-weight:800">Length</span><button type="button" data-l="-">−</button><b style="min-width:3em;text-align:center;display:inline-block">${L} cm</b><button type="button" data-l="+">+</button>`;
    top.innerHTML = h; const sel = top.querySelector("[data-sol]"); if (sel) sel.onchange = () => { key = sel.value; L = PRISMSD7[key].L; render(); };
    top.querySelectorAll("[data-l]").forEach((b) => (b.onclick = () => { L = Math.max(1, Math.min(15, L + (b.dataset.l === "+" ? 1 : -1))); render(); })); }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Choose any prism and change its length. Which part of the surface area grows when the prism gets longer? Which part doesn't?" : STEPS[step].how;
    const ask = q("[data-ask]"), K2 = K(); if ((K2 === "strip" || K2 === "short") && !done) { if (ask.dataset.k !== K2) { ask.dataset.k = K2; ask.style.display = "";
        ask.innerHTML = K2 === "strip" ? `Width of the strip <input data-a="p" type="number" style="width:4em"> cm · area <input data-a="s" type="number" style="width:5em"> cm² <button type="button" data-b="chk">Check</button>` : `Surface area <input data-a="sa" type="number" style="width:5em"> cm² <button type="button" data-b="chk">Check</button>`;
        ask.querySelector('[data-b="chk"]').onclick = chk; } } else { ask.style.display = "none"; ask.dataset.k = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
  }
  function check() { if (K() === "unfold" && t < 0.02) { done = true; fb = "✓ The net: 2 congruent triangles (the blue ends) and 3 rectangles, one for each side of the triangle."; }
    if (K() === "tap" && shown.size === n() + 2 && !done) { done = true; fb = "✓ 6 + 6 + 40 + 50 + 30 = <b>132 cm²</b>. That's the surface area: the area of the net."; } }
  function chk() { const v = (k) => parseFloat(q(`[data-a="${k}"]`).value), s = stats();
    if (K() === "strip") { const ok = v("p") === 12 && v("s") === 120; fb = ok ? "✓ The strip is as wide as the perimeter (4 + 5 + 3 = 12 cm) and as long as the prism: 12 × 10 = 120 cm². Add the ends: 120 + 12 = 132 cm²." : v("p") === 12 ? "The width is right. Now its area: width × length." : "The strip's width is the three rectangles' widths added: the perimeter of the triangle."; done = ok; }
    if (K() === "short") { const ok = v("sa") === s.SA; fb = ok ? `✓ 2 × 14 + 18 × 6 = 28 + 108 = <b>136 cm²</b>.` : v("sa") === 122 ? "That's only one end: there are two." : v("sa") === 108 ? "That's just the strip: add the two ends." : "2 × 14 + 18 × 6."; done = ok; }
    render(); }
  function render() { ctl(); drawFlat(); drawSolid(); check(); panel(); read(); }
  const setT = (v) => { t = v; slider.value = Math.round(v * 100); drawSolid(); check(); panel(); read(); };
  const go = (to) => { if (anim) cancelAnimationFrame(anim); const a = t, s0 = performance.now(); const f = (now) => { const u = Math.min(1, (now - s0) / 1000); setT(a + (to - a) * u); if (u < 1) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); };
  slider.oninput = () => { if (anim) cancelAnimationFrame(anim); setT(+slider.value / 100); };
  q('[data-b="up"]').onclick = () => go(1); q('[data-b="flat"]').onclick = () => go(0);
  flat.addEventListener("click", (e) => { const f = e.target.dataset && e.target.dataset.f; if (f == null || K() !== "tap" || done) return; shown.add(+f); render(); });
  sol.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, az, el }; sol.setPointerCapture(e.pointerId); });
  sol.addEventListener("pointermove", (e) => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.6; el = Math.max(-85, Math.min(85, drag.el + (e.clientY - drag.y) * 0.5)); drawSolid(); });
  const up = () => (drag = null); sol.addEventListener("pointerup", up); sol.addEventListener("pointercancel", up);
  const load = () => { const st = STEPS[step]; key = st.key; L = PRISMSD7[key].L; shown = new Set(); done = false; fb = ""; az = -30; el = 30; t = st.k === "unfold" ? 1 : st.k === "short" ? 1 : 0; slider.value = Math.round(t * 100); };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; fb = ""; } else load(); }
    if (k === "free") { freeMode = true; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  "surface area": (t) => { const p = PRISMSD7.rt; return { spec: FOLDD7(p.poly, p.L, WAVED7(t)), cap: "the total area of all the faces" }; },
  "cross-section": (t) => ({ spec: LABPRISMD7(PRISMSD7.iso.poly, 8, [], 0, { az: -32 + 20 * Math.sin(t * 0.6), el2: [] }), cap: "the blue end: area × 2 for both ends" }),
  prism: (t) => { const k = ["rt", "trap", "lsh"][Math.floor(t / (2 * Math.PI / 0.9)) % 3], p = PRISMSD7[k]; return { spec: FOLDD7(p.poly, p.L, WAVED7(t)), cap: "2 ends + a strip of rectangles" }; },
  net: (t) => { const k = Math.floor(t / 1.2) % 2; return { spec: DIMNETD7(PRISMSD7.rt.poly, 10, { areas: !!k }).spec, cap: k ? "areas: 6, 6, 40, 50, 30" : "widths: 4, 5, 3 cm; length 10 cm" }; },
  face: (t) => { const i = Math.floor(t / 0.9) % 5; return { spec: DIMNETD7(PRISMSD7.rt.poly, 10, { show: new Set([i]), widths: false }).spec, cap: i < 3 ? "a rectangle: side × length" : "an end: the cross-section" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  faces: (t) => { const p = PRISMSD7.trap; return { spec: FOLDD7(p.poly, p.L, WAVED7(t, 0.8)), step: "unwrap it", cap: "every face: 2 ends + 4 rectangles" }; },
  strip: (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: DIMNETD7(PRISMSD7.lsh.poly, 6, { strip: !!k, widths: true }).spec, step: k ? "one strip" : "six rectangles", cap: k ? "perimeter × length" : "side × length, six times" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDD7(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v: NUMD7(v), label });
    const ISO = () => { const [k, h, s] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [8, 6, 10], [6, 8, 10], [12, 5, 13]]), L = int(4, 15); return { poly: [[0, 0], [2 * k, 0], [k, h]], b: 2 * k, h, s, L, A: k * h, P: 2 * k + 2 * s }; };
    const RT = () => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]), L = int(3, 15); return { a, b, c, L, A: (a * b) / 2, P: a + b + c }; };
    const NETQ = () => { const k = pick(["rt", "iso", "trap", "lsh", "cub"]), p = PRISMSD7[k], L = int(3, 12); return { p: CCWD7(p.poly), L, A: NUMD7(AREAD7(p.poly)), P: NUMD7(PERD7(p.poly)) }; };
    const G = {
      "0-green-0": () => { const T = ISO(); return { q: `Use the diagram. The triangle has a height of ${T.h} cm. Find the area of one triangular end.`, a: `${T.A} cm²`, parts: [N(T.A, "Area (cm²)")], graph: LABPRISMD7(T.poly, T.L, [[0, `${T.b} cm`], [1, `${T.s} cm`]], 1) }; },
      "0-green-1": () => { const T = ISO(); return { q: "Use the diagram. Find the area of the rectangle the prism stands on.", a: `${T.b * T.L} cm²`, parts: [N(T.b * T.L, "Area (cm²)")], graph: LABPRISMD7(T.poly, T.L, [[0, `${T.b} cm`], [1, `${T.s} cm`]], 1) }; },
      "0-green-2": () => { const T = ISO(); return { q: `Use the diagram. The triangle has a height of ${T.h} cm. Find the surface area of the prism.`, a: `${2 * T.A + T.P * T.L} cm²`, parts: [N(2 * T.A + T.P * T.L, "Surface area (cm²)")], graph: LABPRISMD7(T.poly, T.L, [[0, `${T.b} cm`], [1, `${T.s} cm`]], 1) }; },
      "0-yellow-0": () => { const e = int(4, 30), r = [int(10, 80), int(10, 80), int(10, 80)]; return { q: `A triangular prism has ends of area ${e} cm² and rectangles of ${r[0]} cm², ${r[1]} cm² and ${r[2]} cm². Find its surface area.`, a: `${2 * e + r[0] + r[1] + r[2]} cm²`, parts: [N(2 * e + r[0] + r[1] + r[2], "Surface area (cm²)")] }; },
      "0-yellow-1": () => { const T = RT(); return { q: `A prism's cross-section is a right-angled triangle with sides ${T.a} cm, ${T.b} cm and ${T.c} cm. Find the area of one end.`, a: `${T.A} cm²`, parts: [N(T.A, "Area (cm²)")] }; },
      "0-yellow-2": () => { const T = RT(); return { q: `A prism's cross-section is a right-angled triangle with sides ${T.a} cm, ${T.b} cm and ${T.c} cm. It is ${T.L} cm long. Find its surface area.`, a: `${2 * T.A + T.P * T.L} cm²`, parts: [N(2 * T.A + T.P * T.L, "Surface area (cm²)")] }; },
      "0-red-0": () => { const [k, h, s] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13]]), a = int(2, 8), b = a + 2 * k, L = int(4, 15), A = ((a + b) / 2) * h, Pm = a + b + 2 * s; return { q: `A prism's cross-section is a trapezium with parallel sides ${b} cm and ${a} cm, height ${h} cm and slanting sides ${s} cm. The prism is ${L} cm long. Find its surface area.`, a: `${2 * A + Pm * L} cm²`, parts: [N(2 * A + Pm * L, "Surface area (cm²)")] }; },
      "0-red-1": () => { const s = int(2, 10), A = NUMD7((Math.sqrt(3) / 4) * s * s), L = int(4, 15); return { q: `A prism's cross-section is an equilateral triangle with sides ${s} cm and an area of ${A} cm². It is ${L} cm long. Find its surface area.`, a: `${NUMD7(2 * A + 3 * s * L)} cm²`, parts: [N(2 * A + 3 * s * L, "Surface area (cm²)")] }; },
      "0-red-2": () => { const A = int(4, 30), Pm = int(8, 30), L = int(3, 15); return { q: `A prism has a surface area of ${2 * A + Pm * L} cm². Its ends each have an area of ${A} cm². It is ${L} cm long. What is the perimeter of its cross-section?`, a: `${Pm} cm`, parts: [N(Pm, "Perimeter (cm)")] }; },
      "1-green-0": () => { const Q = NETQ(); return { q: "Use the diagram. The widths of the rectangles are in cm. Find the perimeter of the cross-section.", a: `${Q.P} cm`, parts: [N(Q.P, "Perimeter (cm)")], graph: DIMNETD7(Q.p, Q.L).spec }; },
      "1-green-1": () => { const Q = NETQ(); return { q: "Use the diagram. The widths of the rectangles are in cm. Find the total area of the rectangles.", a: `${NUMD7(Q.P * Q.L)} cm²`, parts: [N(Q.P * Q.L, "Area (cm²)")], graph: DIMNETD7(Q.p, Q.L).spec }; },
      "1-green-2": () => { const Q = NETQ(); return { q: `Use the diagram. The widths of the rectangles are in cm, and the cross-section has an area of ${Q.A} cm². Find the surface area.`, a: `${NUMD7(2 * Q.A + Q.P * Q.L)} cm²`, parts: [N(2 * Q.A + Q.P * Q.L, "Surface area (cm²)")], graph: DIMNETD7(Q.p, Q.L).spec }; },
      "1-yellow-0": () => { const Pm = int(8, 30), L = int(3, 15); return { q: `A prism's cross-section has a perimeter of ${Pm} cm. It is ${L} cm long. Find the total area of its rectangles.`, a: `${Pm * L} cm²`, parts: [N(Pm * L, "Area (cm²)")] }; },
      "1-yellow-1": () => { const A = int(4, 30), Pm = int(8, 30), L = int(3, 15); return { q: `A prism's cross-section has an area of ${A} cm² and a perimeter of ${Pm} cm. It is ${L} cm long. Find its surface area.`, a: `${2 * A + Pm * L} cm²`, parts: [N(2 * A + Pm * L, "Surface area (cm²)")] }; },
      "1-yellow-2": () => { const A = int(20, 200) / 10, Pm = int(8, 30), L = int(3, 15); return { q: `A prism's cross-section has an area of ${A} cm² and a perimeter of ${Pm} cm. It is ${L} cm long. Find its surface area.`, a: `${NUMD7(2 * A + Pm * L)} cm²`, parts: [N(2 * A + Pm * L, "Surface area (cm²)")] }; },
      "1-red-0": () => { const A = int(4, 30), Pm = int(8, 30), L = int(3, 15); return { q: `A prism has a surface area of ${2 * A + Pm * L} cm². Its cross-section has an area of ${A} cm² and a perimeter of ${Pm} cm. How long is it?`, a: `${L} cm`, parts: [N(L, "Length (cm)")] }; },
      "1-red-1": () => { const A = int(4, 30), Pm = int(8, 30), L = int(3, 15); return { q: `A prism has a surface area of ${2 * A + Pm * L} cm². It is ${L} cm long and its cross-section has a perimeter of ${Pm} cm. Find the area of its cross-section.`, a: `${A} cm²`, parts: [N(A, "Area (cm²)")] }; },
      "1-red-2": () => { const a = int(2, 6), m = int(2, 5), v = 2 * a * a + 4 * m * a * a; return { q: `${m} cubes with ${a} cm edges are glued in a row. Find the surface area of the new prism.`, a: `${v} cm²`, parts: [N(v, "Surface area (cm²)")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "½ × base × height.", look: [/end/] }, "0-green-1": { how: 0, t: "Its width is the triangle's base; its length is the prism's.", look: [/rectangle/] }, "0-green-2": { how: 0, t: "2 ends + 3 rectangles.", look: [/surface/] },
    "0-yellow-0": { how: 0, t: "Two ends, three rectangles.", look: [/surface/] }, "0-yellow-1": { how: 0, t: "The two shorter sides are the base and height.", look: [/end/] }, "0-yellow-2": { how: 0, t: "2 × end + (perimeter × length).", look: [/surface/] },
    "0-red-0": { how: 0, t: "Trapezium area = ½(a + b)h. Then the four rectangles.", look: [/trapezium/] }, "0-red-1": { how: 0, t: "2 × the end + 3 rectangles.", look: [/surface/] }, "0-red-2": { how: 2, t: "Take away the ends, then divide by the length.", look: [/perimeter/] },
    "1-green-0": { how: 0, t: "Add the widths of the rectangles.", look: [/perimeter/] }, "1-green-1": { how: 0, t: "Perimeter × length.", look: [/rectangles/] }, "1-green-2": { how: 1, t: "2 × area + perimeter × length.", look: [/surface/] },
    "1-yellow-0": { how: 0, t: "Perimeter × length.", look: [/rectangles/] }, "1-yellow-1": { how: 1, t: "2A + PL.", look: [/surface/] }, "1-yellow-2": { how: 1, t: "2A + PL, with decimals.", look: [/surface/] },
    "1-red-0": { how: 2, t: "Take away 2A, then divide by the perimeter.", look: [/long/] }, "1-red-1": { how: 2, t: "Take away PL, then halve.", look: [/area/] }, "1-red-2": { how: 1, t: "Ends: two squares. Strip: perimeter 4a × length.", look: [/cubes/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Surface area of prisms", intro: "A new question every time. Pick your level.",
  note: "Easy: the strip. Medium: SA = 2A + PL. Hard: work backwards.",
  make(level) {
    const R = SEEDD7(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), A = int(5, 40), Pm = int(10, 36), L = int(3, 20);
    if (level === "easy") return { q: `A prism's cross-section has perimeter ${Pm} cm and the prism is ${L} cm long. Total area of its rectangles (cm²)?`, ans: Pm * L, work: `${Pm} × ${L} = ${Pm * L} cm².` };
    if (level === "medium") return { q: `Cross-section area ${A} cm², perimeter ${Pm} cm, length ${L} cm. Surface area (cm²)?`, ans: 2 * A + Pm * L, work: `2 × ${A} + ${Pm} × ${L} = ${2 * A + Pm * L} cm².` };
    return { q: `A prism has surface area ${2 * A + Pm * L} cm², cross-section area ${A} cm² and perimeter ${Pm} cm. How long is it (cm)?`, ans: L, work: `(${2 * A + Pm * L} − ${2 * A}) ÷ ${Pm} = ${L} cm.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1 and Silver 1 use these diagrams.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }, { label: "Silver 1", spec: L.tiered.silver[0][3].graph }] };

// ---------- Build it up: SA = 2A + PL ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDD7(Math.floor(Math.random() * 1e9)); const [a, b, c] = [[3, 4, 5], [6, 8, 10], [5, 12, 13]][Math.floor(R() * 3)]; return { a, b, c, L: 4 + Math.floor(R() * 9) }; };
  const s1 = (M) => ({ kind: "num", ans: M.a * M.b, label: "Both ends (cm²)", why: () => `2 × ½ × ${M.a} × ${M.b}`, hint: "½ × base × height, twice" });
  const s2 = (M) => ({ kind: "num", ans: (M.a + M.b + M.c) * M.L, label: "The strip (cm²)", why: () => `(${M.a} + ${M.b} + ${M.c}) × ${M.L}`, hint: "perimeter × length" });
  const s3 = (M) => ({ kind: "num", ans: M.a * M.b + (M.a + M.b + M.c) * M.L, label: "Surface area (cm²)", why: () => `${M.a * M.b} + ${(M.a + M.b + M.c) * M.L}`, hint: "ends + strip" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A prism's cross-section is a right-angled triangle with sides ${M.a}, ${M.b} and ${M.c} cm. It is ${M.L} cm long. Find its surface area.`, spec: LABPRISMD7([[0, 0], [M.b, 0], [0, M.a]], M.L, [[0, `${M.b} cm`], [1, `${M.c} cm`], [2, `${M.a} cm`]], 1), steps: steps(M) }; } });
  return { 0: { title: "SA = 2A + PL", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The ends", "New: both ends.", (M) => [s1(M)]), card("The strip", "New: perimeter × length.", (M) => [s1(M), s2(M)]), card("Total", "New: add them.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
