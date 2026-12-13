// U14-L5 Prisms: lesson-specific interactive code
const SEEDD5 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const REDD5 = "#E5484D";
const NAMED5 = { 3: "triangle", 4: "square", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon" };
const ADJD5 = { 3: "triangular", 4: "square", 5: "pentagonal", 6: "hexagonal", 7: "heptagonal", 8: "octagonal", 9: "nonagonal", 10: "decagonal" };
const CAPD5 = (s) => s[0].toUpperCase() + s.slice(1);
const TRID5 = [[0, 0], [4, 0], [2, 3]], LSHD5 = [[0, 0], [5, 0], [5, 1.8], [1.8, 1.8], [1.8, 4], [0, 4]];
const RPOLYD5 = (n, r = 2) => REGPOLY3(n, r, -Math.PI / 2 - Math.PI / n);
// every solid the lesson slices: shape, how to slice it, and the slice at s (0–1) as a 3-D polygon and its true shape
const SOLIDSD5 = (() => {
  const prismS = (name, poly, L, yes = true) => ({ name, prism: yes, sh: PRISM3(poly, L), dirs: { len: (s) => { const y = 0.02 * L + s * 0.96 * L; return { p3: poly.map(([x, z]) => [x, y, z]), p2: poly.map(([x, z]) => [x, -z]) }; } }, hf: [0] });
  const sqb = [[-2, -2], [2, -2], [2, 2], [-2, 2]];
  const pyr = (name, base, h) => ({ name, prism: false, sh: PYRAMID3(base, [0, 0, h]), dirs: { up: (s) => { const z = s * 0.9 * h, k = 1 - z / h; return { p3: base.map(([x, y]) => [x * k, y * k, z]), p2: base.map(([x, y]) => [x * k, -y * k]) }; } } });
  const cub = (l, w, h) => ({ name: "Cuboid", prism: true, sh: CUBOID3(l, w, h), dirs: {
    x: (s) => { const x = (0.02 + 0.96 * s) * l; return { p3: [[x, 0, 0], [x, w, 0], [x, w, h], [x, 0, h]], p2: [[0, 0], [w, 0], [w, -h], [0, -h]] }; },
    y: (s) => { const y = (0.02 + 0.96 * s) * w; return { p3: [[0, y, 0], [l, y, 0], [l, y, h], [0, y, h]], p2: [[0, 0], [l, 0], [l, -h], [0, -h]] }; },
    z: (s) => { const z = (0.02 + 0.96 * s) * h; return { p3: [[0, 0, z], [l, 0, z], [l, w, z], [0, w, z]], p2: [[0, 0], [l, 0], [l, -w], [0, -w]] }; } } });
  const fru = { name: "Square frustum", prism: false, sh: FRUSTUM3(4, 2, 3), dirs: { up: (s) => { const z = s * 0.98 * 3, a = 4 - (2 / 3) * z, c = 2; return { p3: [[c - a / 2, c - a / 2, z], [c + a / 2, c - a / 2, z], [c + a / 2, c + a / 2, z], [c - a / 2, c + a / 2, z]], p2: [[-a / 2, -a / 2], [a / 2, -a / 2], [a / 2, a / 2], [-a / 2, a / 2]] }; } } };
  return { tri: prismS("Triangular prism", TRID5, 6), sqpy: pyr("Square-based pyramid", sqb, 3.6), cub: cub(4, 3, 2), lsh: prismS("L-shaped prism", LSHD5, 4), hex: prismS("Hexagonal prism", RPOLYD5(6), 5), fru, pent: pyr("Pentagonal-based pyramid", REGPOLY3(5, 2.4, Math.PI / 2), 3.4) };
})();

// ---------- explorer: slice it ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const STEPS = [
    { k: "prism", t: "Slice a prism", how: "Drag the slider all the way along the triangular prism. Watch the red slice on the right. What do you notice?", sol: "tri" },
    { k: "pyr", t: "Slice a pyramid", how: "Now slice the pyramid from the bottom to the top. Is it a prism? Choose, then slide to check.", sol: "sqpy" },
    { k: "cub", t: "Slice a cuboid", how: "A cuboid can be sliced three ways. Try all three directions, sliding through each one.", sol: "cub" },
    { k: "sort", t: "Prism or not?", how: "For each shape, decide: prism or not? Slide through it to check, then choose.", sol: "lsh" },
  ];
  const SORT = ["lsh", "fru", "pent", "hex"];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr) minmax(0,.9fr);gap:14px;align-items:start">
    <div><div data-solid style="background:#fff;border-radius:16px;touch-action:none;cursor:grab;aspect-ratio:1.2/1"></div>
      <div style="display:flex;gap:8px;align-items:center;margin-top:6px"><span style="font-weight:800">Slice</span><input data-s type="range" min="0" max="100" value="50" style="flex:1;min-width:60px"></div></div>
    <div><div style="font-weight:800;margin-bottom:4px">The slice</div><div data-flat style="background:#fff;border-radius:16px;aspect-ratio:1/1"></div><div data-read style="margin-top:6px;font-size:15px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-pred style="display:none;gap:8px;margin-bottom:6px"><button type="button" data-p="yes">Prism</button><button type="button" data-p="no">Not a prism</button></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), sol = q("[data-solid]"), flat = q("[data-flat]"), slider = q("[data-s]");
  let key = "tri", dir = "len", s = 0.5, az = -35, el = 22, step = 0, done = false, freeMode = false, fb = "", seen = new Set(), dirsDone = new Set(), pred = null, sortI = 0, sortOK = 0, drag = null;
  const S = () => SOLIDSD5[key], K = () => (freeMode ? "free" : STEPS[step].k);
  const centred = () => { const sh = S().sh, c = sh.v.reduce((a, p) => V3.add(a, p), [0, 0, 0]).map((x) => x / sh.v.length); return { c, sh: { v: sh.v.map((p) => V3.sub(p, c)), f: sh.f } }; };
  function draw() { const { c, sh } = centred(), sl = S().dirs[dir](s);
    sol.innerHTML = EXTRA_GRAPHS.solid({ ...sh, hf: S().hf || [], extra: [{ p: sl.p3.map((p) => V3.sub(p, c)), fill: REDD5, op: 0.6 }], az, el, aspect: 1.2 }, 300);
    const full = S().dirs[dir](0).p2, xs = full.map((p) => p[0]), ys = full.map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, R = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + 0.3;
    const p2 = sl.p2, bx = p2.map((p) => p[0]), by = p2.map((p) => p[1]), mx = (Math.min(...bx) + Math.max(...bx)) / 2, my = (Math.min(...by) + Math.max(...by)) / 2;
    flat.innerHTML = graph(NET({ faces: [{ p: p2.map(([x, y]) => [x - mx + cx, y - my + cy]) }, { p: full }], fc: { 0: "#F9A8AB" }, col: "transparent", bounds: [cx - R, cy - R, cx + R, cy + R], aspect: 1, pad: 0.6 }), 300).replace(/fill="transparent"/, 'fill="none" stroke-dasharray="6 5" opacity=".45"');
    const a0 = Math.abs(AREA2(full.map(([x, y]) => [x, y]))), a1 = Math.abs(AREA2(p2)); q("[data-read]").innerHTML = `The dashed outline is the slice at the very start. This slice is <b>${Math.abs(a1 - a0) < 1e-6 ? "congruent to it" : Math.round((100 * a1) / a0) + "% of its area"}</b>.`; }
  function ctl() { const D = S().dirs, top = q("[data-ctl]");
    let h = `<b>${S().name}</b>`; if (Object.keys(D).length > 1) h += `<span style="margin-left:8px;font-weight:800">Slice parallel to:</span>` + Object.keys(D).map((d) => `<button type="button" data-dir="${d}" style="${d === dir ? "background:#23264A;color:#fff;border-color:#23264A" : ""}">${{ x: "the ends", y: "the front", z: "the base" }[d]}</button>`).join("");
    if (freeMode) h += `<select data-sol style="font-size:15px;padding:3px 6px;border-radius:8px;margin-left:8px">${Object.entries(SOLIDSD5).map(([k, v]) => `<option value="${k}"${k === key ? " selected" : ""}>${v.name}</option>`).join("")}</select>`;
    top.innerHTML = h; top.querySelectorAll("[data-dir]").forEach((b) => (b.onclick = () => { dir = b.dataset.dir; seen = new Set(); render(); }));
    const sel = top.querySelector("[data-sol]"); if (sel) sel.onchange = () => { key = sel.value; dir = Object.keys(S().dirs)[0]; seen = new Set(); fb = ""; render(); }; }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}` + (K() === "sort" ? ` (${sortI + 1} of ${SORT.length})` : "");
    q("[data-how]").textContent = freeMode ? "Choose any solid, drag to turn it, and slice it. Which ones are prisms? Which direction shows it?" : STEPS[step].how;
    q("[data-pred]").style.display = !freeMode && (K() === "pyr" || K() === "sort") && !done ? "flex" : "none";
    host.querySelectorAll("[data-p]").forEach((b) => (b.style.cssText = pred === b.dataset.p ? "background:#23264A;color:#fff;border-color:#23264A" : ""));
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
  }
  const swept = () => seen.size >= 9;
  function check() {
    if (K() === "prism" && swept()) { done = true; fb = "✓ Every slice is the same triangle: <b>congruent</b> to the end. That's what makes it a prism. The triangle is its <b>cross-section</b>."; }
    if (K() === "pyr") { if (!pred) fb = "Choose first: prism or not?"; else if (swept()) { done = true; fb = (pred === "no" ? "✓ Right: " : "No: ") + "the slices shrink as you go up, so they aren't congruent. A pyramid is not a prism."; } else fb = "Now slide all the way up to check."; }
    if (K() === "cub") { if (swept()) dirsDone.add(dir); if (dirsDone.size === 3) { done = true; fb = "✓ All three directions give congruent rectangles: 4 by 2, 3 by 2 and 4 by 3. A cuboid is a prism three ways!"; } else fb = `${dirsDone.size} of 3 directions done.${swept() ? " Try another direction." : ""}`; }
    if (K() === "sort") { if (!pred) fb = "Slide through it, then choose."; }
  }
  function choose(p) { pred = p;
    if (K() === "sort") { const right = (p === "yes") === S().prism; if (right) sortOK++; fb = `${right ? "✓" : "✗"} The ${S().name.toLowerCase()} ${S().prism ? "is a prism: every slice is congruent." : "is not a prism: its slices change size."}`;
      sortI++; if (sortI >= SORT.length) { done = true; fb += ` <b>${sortOK} of ${SORT.length}</b> right.`; } else { key = SORT[sortI]; dir = Object.keys(S().dirs)[0]; seen = new Set(); pred = null; s = 0.5; slider.value = 50; } render(); fbKeep = true; return; }
    check(); panel(); }
  let fbKeep = false;
  function render() { ctl(); draw(); if (!fbKeep) check(); fbKeep = false; panel(); }
  slider.oninput = () => { s = +slider.value / 100; seen.add(Math.min(9, Math.floor(s * 10))); draw(); check(); panel(); };
  host.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => choose(b.dataset.p)));
  sol.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, az, el }; sol.setPointerCapture(e.pointerId); });
  sol.addEventListener("pointermove", (e) => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.6; el = Math.max(-85, Math.min(85, drag.el + (e.clientY - drag.y) * 0.5)); draw(); });
  const up = () => (drag = null); sol.addEventListener("pointerup", up); sol.addEventListener("pointercancel", up);
  const load = () => { const st = STEPS[step]; key = st.sol; dir = Object.keys(S().dirs)[0]; seen = new Set(); dirsDone = new Set(); pred = null; done = false; fb = ""; s = 0.5; slider.value = 50; az = -35; el = 22; sortI = 0; sortOK = 0; };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; fb = ""; } else load(); }
    if (k === "free") { freeMode = true; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const SLICESPECD5 = (k, s, o = {}) => { const S = SOLIDSD5[k], d = o.dir || Object.keys(S.dirs)[0], sl = S.dirs[d](s); return SOLID({ ...S.sh, hf: S.hf || [], extra: [{ p: sl.p3, fill: REDD5, op: 0.6 }], az: o.az != null ? o.az : -35, el: 22, aspect: 1.2 }); };
const KWVIZ = {
  prism: (t) => { const k = ["tri", "hex", "lsh", "cub"][Math.floor(t / 2) % 4]; return { spec: SLICESPECD5(k, 0.5 + 0.45 * Math.sin(t * 1.5)), cap: "the same cross-section all the way through" }; },
  "cross-section": (t) => ({ spec: SLICESPECD5("hex", 0.5 + 0.45 * Math.sin(t)), cap: "the shape of a slice: here, a hexagon" }),
  congruent: (t) => ({ spec: SLICESPECD5("tri", 0.5 + 0.45 * Math.sin(t * 1.2)), cap: "every slice exactly the same shape and size" }),
  pyramid: (t) => ({ spec: SLICESPECD5("sqpy", 0.5 + 0.45 * Math.sin(t * 1.2)), cap: "the slices shrink: not a prism" }),
  cuboid: (t) => { const d = ["x", "y", "z"][Math.floor(t / 2.2) % 3]; return { spec: SLICESPECD5("cub", 0.5 + 0.45 * Math.sin(t * 1.4), { dir: d }), cap: "a prism three ways" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  slice: (t) => ({ spec: SLICESPECD5("lsh", 0.5 + 0.45 * Math.sin(t)), step: "slice it", cap: "the same L shape every time" }),
  notprism: (t) => { const k = Math.floor(t / 2.5) % 2; return { spec: SLICESPECD5(["fru", "cub"][k], 0.5 + 0.45 * Math.sin(t * 1.2)), step: ["slices shrink", "slices stay the same"][k], cap: ["not a prism", "a prism"][k] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDD5(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label }), YN = (yes, l = "Answer") => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: l });
    const CH = (right, pool, label = "Shape") => { const o = [right]; for (const p of pool.sort(() => R() - 0.5)) if (!o.includes(p) && o.length < 4) o.push(p); const s = o.sort(() => R() - 0.5); return { t: "choice", opts: s, v: s.indexOf(right), label }; };
    const anyPrism = () => { const c = pick(["n", "n", "L", "T"]); if (c === "L") return { n: 6, poly: LSHD5, L: 4 }; if (c === "T") return { n: 8, poly: [[0, 0], [6, 0], [6, 1.6], [4, 1.6], [4, 4], [2, 4], [2, 1.6], [0, 1.6]], L: 3 }; const n = int(3, 8); return { n, poly: n === 4 ? [[0, 0], [3, 0], [3, 2], [0, 2]] : RPOLYD5(n), L: 4.5 }; };
    const PSPEC = (P, slice) => SOLID({ ...PRISM3(P.poly, P.L), hf: [0], ...(slice ? { extra: [{ p: P.poly.map(([x, z]) => [x, P.L * 0.5, z]), fill: REDD5, op: 0.6 }] } : {}) });
    const shapes = () => pick([["tri", true], ["hex", true], ["lsh", true], ["cub", true], ["sqpy", false], ["fru", false], ["pent", false]]);
    const facesOf = { tri: 5, hex: 8, lsh: 8, cub: 6, sqpy: 5, fru: 6, pent: 6 };
    const G = {
      "0-green-0": () => { const P = anyPrism(); return { q: "Use the diagram. How many sides does the cross-section (the blue face) have?", a: `${P.n}`, parts: [N(P.n, "Sides")], graph: PSPEC(P) }; },
      "0-green-1": () => { const P = anyPrism(); return { q: "Use the diagram. How many faces does the prism have?", a: `${P.n + 2}`, parts: [N(P.n + 2, "Faces")], graph: PSPEC(P) }; },
      "0-green-2": () => { const P = anyPrism(); return { q: "Use the diagram. The red slice is parallel to the blue face. How many sides does the slice have?", a: `${P.n}`, parts: [N(P.n, "Sides")], graph: PSPEC(P, true) }; },
      "0-yellow-0": () => { const n = int(3, 10); return { q: `A prism's cross-section is a ${NAMED5[n]}. How many rectangular faces does it have?`, a: `${n}`, parts: [N(n, "Rectangular faces")] }; },
      "0-yellow-1": () => { const A = int(6, 60); return { q: `A prism's cross-section has an area of ${A} cm². A slice is cut parallel to the end. What is the area of the slice?`, a: `${A} cm²`, parts: [N(A, "Area (cm²)")] }; },
      "0-yellow-2": () => { const n = int(5, 10); return { q: `A prism has ${n + 2} faces. What shape is its cross-section?`, a: CAPD5(NAMED5[n]), parts: [CH(CAPD5(NAMED5[n]), ["Pentagon", "Hexagon", "Heptagon", "Octagon", "Nonagon", "Decagon"])] }; },
      "0-red-0": () => { const a = int(3, 12), b = int(2, 2 * a - 1); return { q: `A triangular prism's cross-section has sides ${a} cm, ${a} cm and ${b} cm. A slice is cut parallel to the end. What is the perimeter of the slice?`, a: `${2 * a + b} cm`, parts: [N(2 * a + b, "Perimeter (cm)")] }; },
      "0-red-1": () => { const n = int(4, 12); return { q: `A prism has ${n + 2} faces. How many edges does it have?`, a: `${3 * n}`, parts: [N(3 * n, "Edges")] }; },
      "0-red-2": () => { const l = int(5, 12), w = int(2, 9), h = int(2, 9); if (w === h || w >= l || h >= l) return null; return { q: `A cuboid ${l} cm by ${w} cm by ${h} cm is sliced parallel to its ${w} cm by ${h} cm faces. What is the area of the slice?`, a: `${w * h} cm²`, parts: [N(w * h, "Area (cm²)")] }; },
      "1-green-0": () => { const [k, yes] = shapes(); return { q: "Use the diagram. Is this shape a prism?", a: yes ? "Yes" : "No", parts: [YN(yes, "Prism?")], graph: SOLID({ ...SOLIDSD5[k].sh }) }; },
      "1-green-1": () => { const [k] = shapes(); return { q: "Use the diagram. How many faces does this shape have?", a: `${facesOf[k]}`, parts: [N(facesOf[k], "Faces")], graph: SOLID({ ...SOLIDSD5[k].sh }) }; },
      "1-green-2": () => { const [k, yes] = shapes(); return { q: "Use the diagram. The red slice is parallel to a face. Is it congruent to that face?", a: yes ? "Yes" : "No", parts: [YN(yes, "Congruent?")], graph: SLICESPECD5(k, 0.55) }; },
      "1-yellow-0": () => { const [nm, yes] = pick([["a cube", true], ["a cuboid", true], ["a square-based pyramid", false], ["a cone", false], ["a triangular prism", true], ["a sphere", false], ["a tetrahedron (triangular-based pyramid)", false], ["a hexagonal prism", true]]); return { q: `Is ${nm} a prism?`, a: yes ? "Yes" : "No", parts: [YN(yes, "Prism?")] }; },
      "1-yellow-1": () => { const [nm, v] = pick([["a cuboid", 3], ["a cube", 3], ["a hexagonal prism", 1], ["a triangular prism", 1], ["a pentagonal prism", 1]]); return { q: `In how many different directions can you slice ${nm} so that all the slices are congruent?`, a: `${v}`, parts: [N(v, "Directions")] }; },
      "1-yellow-2": () => { const n = int(3, 9), yes = R() < 0.5; return { q: yes ? `A shape has two congruent ${NAMED5[n]}s joined by ${n} rectangles. Is it a prism?` : `A shape has a ${NAMED5[n]} base and ${n} triangles that meet at a point. Is it a prism?`, a: yes ? "Yes" : "No", parts: [YN(yes, "Prism?")] }; },
      "1-red-0": () => { const l = int(4, 12), w = int(2, 9), h = int(1, 8); if (new Set([l, w, h]).size < 3) return null; const v = Math.max(l * w, l * h, w * h); return { q: `A cuboid is ${l} cm by ${w} cm by ${h} cm. It is sliced parallel to one of its faces. What is the largest possible area of the slice?`, a: `${v} cm²`, parts: [N(v, "Area (cm²)")] }; },
      "1-red-1": () => { const l = int(4, 9), w = int(2, 7), h = int(1, 6); if (new Set([l, w, h]).size < 3) return null; const F = [l * w, l * h, w * h].sort(() => R() - 0.5); return { q: `A cuboid's three kinds of congruent slice have areas ${F[0]} cm², ${F[1]} cm² and ${F[2]} cm². How long is its longest edge?`, a: `${Math.max(l, w, h)} cm`, parts: [N(Math.max(l, w, h), "Longest edge (cm)")] }; },
      "1-red-2": () => { const A = int(5, 40), k = int(2, 6); return { q: `A prism's cross-section has an area of ${A} cm². It is cut into ${k} slices parallel to its ends. What is the total area of all the new cut faces?`, a: `${2 * (k - 1) * A} cm²`, parts: [N(2 * (k - 1) * A, "Area (cm²)")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Count the sides of the blue end.", look: [/sides/] }, "0-green-1": { how: 2, t: "2 ends + one rectangle per side.", look: [/faces/] }, "0-green-2": { how: 1, t: "A slice parallel to the end is congruent to it.", look: [/slice/] },
    "0-yellow-0": { how: 2, t: "One rectangle for each side of the cross-section.", look: [/rectangular/] }, "0-yellow-1": { how: 1, t: "Congruent: the same area.", look: [/area/] }, "0-yellow-2": { how: 2, t: "Faces − 2 = sides of the cross-section.", look: [/faces/] },
    "0-red-0": { how: 1, t: "The slice has the same sides.", look: [/perimeter/] }, "0-red-1": { how: 2, t: "Find n, then 3n edges.", look: [/edges/] }, "0-red-2": { how: 1, t: "The slice is congruent to those faces.", look: [/slice/] },
    "1-green-0": { how: 0, t: "Imagine slicing it: do the slices stay the same?", look: [/prism/] }, "1-green-1": { how: 0, t: "Count the faces you can see and the hidden ones.", look: [/faces/] }, "1-green-2": { how: 0, t: "Does the slice shrink?", look: [/congruent/] },
    "1-yellow-0": { how: 0, t: "Same slice all the way through?", look: [/prism/] }, "1-yellow-1": { how: 1, t: "A cuboid works parallel to each pair of faces.", look: [/directions/] }, "1-yellow-2": { how: 0, t: "Two congruent ends joined by rectangles: prism. Meeting at a point: pyramid.", look: [/prism/] },
    "1-red-0": { how: 1, t: "The biggest face.", look: [/largest/] }, "1-red-1": { how: 1, t: "The slices are the three different faces: find the dimensions.", look: [/longest/] }, "1-red-2": { how: 0, t: "k slices need k − 1 cuts; each cut makes 2 faces.", look: [/cut/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Prisms", intro: "A new question every time. Pick your level.",
  note: "Easy: faces. Medium: work back from edges. Hard: slices.",
  make(level) {
    const R = SEEDD5(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), n = int(5, 14);
    if (level === "easy") return { q: `A prism's cross-section has ${n} sides. How many faces does it have?`, ans: n + 2, work: `2 ends + ${n} rectangles = ${n + 2}.` };
    if (level === "medium") return { q: `A prism has ${3 * n} edges. How many sides does its cross-section have?`, ans: n, work: `3n = ${3 * n}, so n = ${n}.` };
    const A = int(6, 30), k = int(3, 8); return { q: `A prism's cross-section has area ${A} cm². It is cut into ${k} slices parallel to its ends. Total area of the new cut faces (cm²)?`, ans: 2 * (k - 1) * A, work: `${k - 1} cuts × 2 faces × ${A} = ${2 * (k - 1) * A} cm².` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1, Silver 1 and Silver 3 use these diagrams.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }, { label: "Silver 1", spec: L.tiered.silver[0][3].graph }, { label: "Silver 3", spec: L.tiered.silver[2][3].graph }] };

// ---------- Build it up: the faces of a prism ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDD5(Math.floor(Math.random() * 1e9)); return { n: [3, 5, 6, 7, 8][Math.floor(R() * 5)] }; };
  const s1 = (M) => ({ kind: "num", ans: 2, label: "Congruent ends", why: () => "the cross-section, at each end", hint: "front and back" });
  const s2 = (M) => ({ kind: "num", ans: M.n, label: "Rectangles", why: () => `one for each of the ${M.n} sides`, hint: "count the sides of the end" });
  const s3 = (M) => ({ kind: "num", ans: M.n + 2, label: "Faces", why: () => `2 + ${M.n}`, hint: "add them" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `How many faces does a ${ADJD5[M.n]} prism have?`, spec: SOLID({ ...PRISM3(RPOLYD5(M.n), 4.5), hf: [0] }), steps: steps(M) }; } });
  return { 0: { title: "the faces of a prism", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The ends", "New: the two ends.", (M) => [s1(M)]), card("The sides", "New: the rectangles.", (M) => [s1(M), s2(M)]), card("Total", "New: add them.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
