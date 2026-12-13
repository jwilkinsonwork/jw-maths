// U14-L10 Volume of cuboids: lesson-specific interactive code
const SEEDD10 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const BOXD10 = (l, w, h) => { const c = []; for (let x = 0; x < l; x++) for (let y = 0; y < w; y++) for (let z = 0; z < h; z++) c.push([x, y, z]); return c; };
// layer colours for VOX3's faces (same order as VOX3): alternate layers, or pick out one layer
const LAYCOLD10 = ["#F2B33D", "#7CB7F5"];
const LAYERFCD10 = (cells, pick = null) => { const S = new Set(cells.map((c) => c.join(","))), fc = {}; let i = 0;
  const D = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  [...cells].sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).forEach(([x, y, z]) => D.forEach((d) => { if (S.has([x + d[0], y + d[1], z + d[2]].join(","))) return;
    fc[i++] = pick == null ? LAYCOLD10[z % 2] : z === pick ? "#3E7BFA" : "#F2B33D"; }));
  return fc; };
const LAYERSD10 = (l, w, h, o = {}) => { const cells = BOXD10(l, w, h).map(([x, y, z]) => [x - l / 2, y - w / 2, z]); return VOXSPEC3(cells, { fc: LAYERFCD10(cells, o.pick), az: -32, ...o }); };
const CUBD10 = (l, w, h, labs, o = {}) => SOLID({ ...CUBOID3(l, w, h), el2: [{ e: [0, 1], t: labs[0] }, { e: [1, 2], t: labs[1] }, { e: [0, 4], t: labs[2] }], az: -32, ...o });
const FMTD10 = (x) => (Math.round(x * 1000) / 1000).toLocaleString("en-GB").replace(/,/g, " ");

// ---------- explorer: stretch a cuboid ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const NC = 7, NR = 5, HM = 6, SZ = 40, PW = NC * SZ + 24, PH = NR * SZ + 24, BW = 70, BH = HM * 34 + 24;
  const STEPS = [
    { k: "layer", t: "One layer", how: "Drag the orange corner on the base (or tap a square) to make a base 4 cm long and 3 cm wide. Keep the height at 1.", start: [2, 2, 1] },
    { k: "stack", t: "Stack the layers", how: "Keep the 4 by 3 base. Drag the height bar up to 3 layers. How many cubes are there now? Type the volume.", start: [4, 3, 1] },
    { k: "target", t: "Hit a target", how: "Make a cuboid with a volume of 24 cm³ and a height of 2 cm.", start: [1, 1, 2] },
    { k: "double", t: "Double it", how: "This cuboid is 3 by 2 by 2: 12 cm³. Double the height. What happens to the volume? Why?", start: [3, 2, 2] },
  ];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl><span style="font-weight:800">Drag the orange corner and the height bar. Drag the 3-D view to turn it round.</span></div>
    <div style="display:grid;grid-template-columns:minmax(0,1fr) 80px minmax(0,1.15fr) minmax(0,.95fr);gap:12px;align-items:start">
    <div><div style="font-weight:800;margin-bottom:4px">Base (from above)</div><svg data-plan viewBox="0 0 ${PW} ${PH}" style="width:100%;flex:none;aspect-ratio:${PW}/${PH};height:auto;background:#fff;border-radius:16px;user-select:none;touch-action:none;cursor:crosshair" role="img" aria-label="Base: drag the corner to set length and width"></svg><div data-read style="margin-top:6px;font-size:16px;line-height:1.5"></div></div>
    <div><div style="font-weight:800;margin-bottom:4px">Height</div><svg data-hbar viewBox="0 0 ${BW} ${BH}" style="width:100%;flex:none;aspect-ratio:${BW}/${BH};height:auto;background:#fff;border-radius:16px;user-select:none;touch-action:none;cursor:ns-resize" role="img" aria-label="Height: drag up or down"></svg></div>
    <div><div data-solid style="background:#fff;border-radius:16px;touch-action:none;cursor:grab;aspect-ratio:1.15/1"></div><div data-ask style="display:none;margin-top:6px;font-size:15px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), plan = q("[data-plan]"), hbar = q("[data-hbar]"), sol = q("[data-solid]");
  let l = 2, w = 2, h = 1, az = -32, el = 26, step = 0, done = false, freeMode = false, fb = "", drag = null, pd = null, hd = null;
  const K = () => (freeMode ? "free" : STEPS[step].k), Vol = () => l * w * h;
  const hideV = () => K() === "stack" && !done;
  function drawPlan() { let g = "";
    for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const x = 12 + c * SZ, y = 12 + (NR - 1 - r) * SZ, on = c < l && r < w;
      g += `<rect x="${x}" y="${y}" width="${SZ}" height="${SZ}" fill="${on ? "rgba(242,179,61,.45)" : "#fff"}" stroke="#C9D2E0" stroke-width="1.5" data-c="${r},${c}"/>`; }
    const X = 12 + l * SZ, Y = 12 + (NR - w) * SZ;
    g += `<rect x="12" y="${Y}" width="${l * SZ}" height="${w * SZ}" fill="none" stroke="#23264A" stroke-width="3" pointer-events="none"/>`;
    g += `<text x="${12 + (l * SZ) / 2}" y="${PH - 1}" text-anchor="middle" font-size="12" font-weight="800" fill="#23264A" pointer-events="none">length ${l} cm (front)</text>`;
    g += `<circle cx="${X}" cy="${Y}" r="11" fill="#F28C28" stroke="#23264A" stroke-width="2" data-handle="base" pointer-events="none"/>`;
    plan.innerHTML = g; }
  function drawBar() { let g = ""; const cw = 34;
    for (let k = 1; k <= HM; k++) { const y = BH - 12 - k * cw; g += `<rect x="18" y="${y}" width="34" height="${cw}" rx="4" fill="${k <= h ? LAYCOLD10[(k - 1) % 2] : "#fff"}" stroke="#C9D2E0" stroke-width="1.5" data-h="${k}"/>`; }
    const y = BH - 12 - h * cw; g += `<rect x="8" y="${y - 6}" width="54" height="12" rx="6" fill="#F28C28" stroke="#23264A" stroke-width="2" pointer-events="none"/>`;
    g += `<text x="${BW / 2}" y="${BH - 1}" text-anchor="middle" font-size="12" font-weight="800" fill="#23264A" pointer-events="none">${h} cm</text>`;
    hbar.innerHTML = g; }
  function drawSolid() { sol.innerHTML = graph(LAYERSD10(l, w, h, { az, el, aspect: 1.15, k: 30 }), 300); }
  function read() { const layer = `One layer: ${l} × ${w} = <b>${l * w}</b> cubes<br>Layers (the height): <b>${h}</b><br>`;
    q("[data-read]").innerHTML = layer + (hideV() ? `Volume: <b>?</b>` : `Volume = ${l} × ${w} × ${h} = <b style="font-size:20px">${Vol()} cm³</b>`) + (K() === "free" ? `<br><span style="color:#6B7280">${l === w && w === h ? "a cube!" : "a cuboid"}</span>` : ""); }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Make anything. How many different cuboids have a volume of 24 cm³? What is the biggest cube that fits here?" : STEPS[step].how;
    const ask = q("[data-ask]"), want = K() === "stack" && !done && l === 4 && w === 3 && h === 3;
    if (want) { if (ask.dataset.k !== "stack") { ask.dataset.k = "stack"; ask.style.display = ""; ask.innerHTML = `Volume <input data-a="v" type="number" style="width:4em"> cm³ <button type="button" data-b="chk">Check</button>`; ask.querySelector('[data-b="chk"]').onclick = chk; } } else { ask.style.display = "none"; ask.dataset.k = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  function check() { if (done) return; const V = Vol();
    if (K() === "layer") { if (l === 4 && w === 3 && h === 1) { done = true; fb = "✓ One layer of a 4 by 3 base: 4 × 3 = <b>12 cubes</b>. One layer is always length × width."; } else fb = h !== 1 ? "Keep the height at 1 for now." : `${l} by ${w}: ${l * w} cubes. You want 4 long and 3 wide.`; }
    if (K() === "stack") { fb = l !== 4 || w !== 3 ? "Keep the base 4 by 3." : h < 3 ? `${h} layer${h > 1 ? "s" : ""} so far. Drag the height up to 3.` : h > 3 ? "Too high: 3 layers." : "Now type the volume."; }
    if (K() === "target") { if (V === 24 && h === 2) { done = true; fb = `✓ ${l} × ${w} × 2 = 24 cm³. The base had to be 12 cm² because 24 ÷ 2 = 12. That's how you find a missing length: divide.`; } else fb = h !== 2 ? "Make the height 2 first." : `${l} × ${w} × 2 = ${V} cm³. You need the base to be 24 ÷ 2 = ?`; }
    if (K() === "double") { if (l === 3 && w === 2 && h === 4) { done = true; fb = "✓ 3 × 2 × 4 = <b>24 cm³</b>: the volume doubled. Twice as many layers means twice as many cubes."; } else fb = l !== 3 || w !== 2 ? "Keep the base 3 by 2: just change the height." : h === 2 ? "" : `${Vol()} cm³. Double the height: 2 → ?`; } }
  function chk() { const v = parseFloat(q('[data-a="v"]').value);
    if (v === 36) { done = true; fb = "✓ 12 cubes in each layer × 3 layers = <b>36 cm³</b> = 4 × 3 × 3. That's why V = length × width × height."; }
    else fb = v === 10 ? "That's 4 + 3 + 3: adding doesn't count the cubes. How many in each layer?" : v === 12 ? "That's only one layer. How many layers?" : "Count one layer (4 × 3), then multiply by the layers.";
    render(); }
  function render() { drawPlan(); drawBar(); drawSolid(); read(); panel(); }
  const pt = (svg, e) => { const R = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return [((e.clientX - R.left) / R.width) * vb.width, ((e.clientY - R.top) / R.height) * vb.height]; };
  const setBase = (e) => { const [x, y] = pt(plan, e), nl = Math.max(1, Math.min(NC, Math.ceil((x - 12) / SZ))), nw = Math.max(1, Math.min(NR, Math.ceil((PH - 12 - y) / SZ)));
    if (nl !== l || nw !== w) { l = nl; w = nw; check(); render(); } };
  const setH = (e) => { const [, y] = pt(hbar, e), nh = Math.max(1, Math.min(HM, Math.ceil((BH - 12 - y) / 34)));
    if (nh !== h) { h = nh; check(); render(); } };
  plan.addEventListener("pointerdown", (e) => { pd = true; plan.setPointerCapture && plan.setPointerCapture(e.pointerId); setBase(e); });
  plan.addEventListener("pointermove", (e) => pd && setBase(e));
  hbar.addEventListener("pointerdown", (e) => { hd = true; hbar.setPointerCapture && hbar.setPointerCapture(e.pointerId); setH(e); });
  hbar.addEventListener("pointermove", (e) => hd && setH(e));
  ["pointerup", "pointercancel"].forEach((ev) => { plan.addEventListener(ev, () => (pd = null)); hbar.addEventListener(ev, () => (hd = null)); });
  sol.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, az, el }; sol.setPointerCapture(e.pointerId); });
  sol.addEventListener("pointermove", (e) => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.6; el = Math.max(-10, Math.min(85, drag.el + (e.clientY - drag.y) * 0.5)); drawSolid(); });
  const up = () => (drag = null); sol.addEventListener("pointerup", up); sol.addEventListener("pointercancel", up);
  const load = () => { [l, w, h] = STEPS[step].start; done = false; fb = ""; az = -32; el = 26; check(); };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; fb = ""; } else load(); }
    if (k === "free") { freeMode = true; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  volume: (t) => { const h = 1 + (Math.floor(t / 1.2) % 3); return { spec: LAYERSD10(4, 3, h), cap: `4 × 3 × ${h} = ${12 * h} cm³` }; },
  cuboid: (t) => ({ spec: CUBD10(4, 2.4, 2.8, ["l", "w", "h"], { az: -40 + t * 25 }), cap: "6 rectangular faces: length, width and height" }),
  layer: (t) => { const k = Math.floor(t / 0.9) % 3; return { spec: LAYERSD10(4, 3, 3, { pick: k }), cap: `layer ${k + 1}: 4 × 3 = 12 cubes` }; },
  product: (t) => { const D = [[2, 3, 4], [3, 3, 3], [5, 2, 2]][Math.floor(t / 1.4) % 3]; return { spec: LAYERSD10(...D), cap: `the product of ${D.join(", ")}: ${D.join(" × ")} = ${D[0] * D[1] * D[2]}` }; },
  formula: (t) => { const D = [[5, 3, 2], [4, 4, 3], [6, 2, 4]][Math.floor(t / 1.4) % 3]; return { spec: CUBD10(D[0] * 0.7, D[1] * 0.7, D[2] * 0.7, D.map((x) => `${x} cm`), { az: -32 + 8 * Math.sin(t) }), cap: `V = l × w × h = ${D.join(" × ")} = ${D[0] * D[1] * D[2]} cm³` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  layers: (t) => { const h = 1 + (Math.floor(t / 1.1) % 3); return { spec: LAYERSD10(4, 3, h), step: `${h} layer${h > 1 ? "s" : ""}`, cap: `12 × ${h} = ${12 * h} cm³` }; },
  back: (t) => { const k = Math.floor(t / 1.6) % 3, labs = [["5 cm", "4 cm", "h"], ["5 cm", "4 cm", "h"], ["5 cm", "4 cm", "3 cm"]][k];
    return { spec: CUBD10(3.5, 2.8, 2.1, labs), step: ["V = 60 cm³", "5 × 4 = 20", "60 ÷ 20 = 3"][k], cap: ["find h", "the base", "h = 3 cm"][k] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDD10(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label });
    const G = {
      "0-green-0": () => { const l = int(3, 8), w = int(2, 5), h = int(2, 5); return { q: "Use the diagram. How many 1 cm cubes fit in one layer?", a: `${l * w}`, parts: [N(l * w, "Cubes")], graph: CUBD10(l * 0.7, w * 0.7, h * 0.7, [l, w, h].map((x) => `${x} cm`)) }; },
      "0-green-1": () => { const l = int(3, 8), w = int(2, 5), h = int(2, 6); return { q: "Use the diagram. How many layers of 1 cm cubes are there?", a: `${h}`, parts: [N(h, "Layers")], graph: CUBD10(l * 0.7, w * 0.7, h * 0.7, [l, w, h].map((x) => `${x} cm`)) }; },
      "0-green-2": () => { const l = int(3, 8), w = int(2, 5), h = int(2, 5); return { q: "Use the diagram. What is the volume of the cuboid?", a: `${l * w * h} cm³`, parts: [N(l * w * h, "Volume (cm³)")], graph: CUBD10(l * 0.7, w * 0.7, h * 0.7, [l, w, h].map((x) => `${x} cm`)) }; },
      "0-yellow-0": () => { const l = int(3, 12), w = int(2, 9), h = int(2, 9); return { q: `A cuboid is ${l} cm by ${w} cm by ${h} cm. Find its volume.`, a: `${l * w * h} cm³`, parts: [N(l * w * h, "Volume (cm³)")] }; },
      "0-yellow-1": () => { const k = int(2, 12); return { q: `A cube has edges of ${k} cm. Find its volume.`, a: `${k ** 3} cm³`, parts: [N(k ** 3, "Volume (cm³)")] }; },
      "0-yellow-2": () => { const a = pick([1.5, 2.5, 3.5, 4.5, 0.5, 7.5]), b = pick([2, 4, 6, 8]), c = int(2, 9), v = Math.round(a * b * c * 100) / 100; return { q: `A box is ${a} cm by ${b} cm by ${c} cm. Find its volume.`, a: `${v} cm³`, parts: [N(v, "Volume (cm³)")] }; },
      "0-red-0": () => { const l = int(3, 10), w = int(2, 6), h = int(2, 6), m = pick([2, 3]), which = pick(["length", "width", "height"]); return { q: `A cuboid is ${l} cm by ${w} cm by ${h} cm. Its ${which} is ${m === 2 ? "doubled" : "trebled"}. What is its new volume?`, a: `${l * w * h * m} cm³`, parts: [N(l * w * h * m, "New volume (cm³)")] }; },
      "0-red-1": () => { const l = int(2, 8), w = int(2, 6), h = int(2, 6), m = pick([2, 3, 4]); return { q: `A cuboid is ${l} cm by ${w} cm by ${h} cm. Every edge is multiplied by ${m}. How many times bigger is the volume?`, a: `${m ** 3}`, parts: [N(m ** 3, "Times bigger")] }; },
      "0-red-2": () => { const k = int(3, 7), l = int(2, 10), w = int(2, 6), h = int(2, 6), A = k ** 3, B = l * w * h; if (A === B) return null; return { q: `A ${k} cm cube and a cuboid ${l} cm by ${w} cm by ${h} cm. How much bigger is the larger volume?`, a: `${Math.abs(A - B)} cm³ (the ${A > B ? "cube" : "cuboid"})`, parts: [N(Math.abs(A - B), "Difference (cm³)")] }; },
      "1-green-0": () => { const l = int(4, 9), w = int(2, 6), h = int(2, 6); return { q: `Use the diagram. The volume is ${l * w * h} cm³. Multiply the two lengths you know.`, a: `${l * w}`, parts: [N(l * w, "Product")], graph: CUBD10(l * 0.6, w * 0.6, h * 0.6, [`${l} cm`, `${w} cm`, "h"]) }; },
      "1-green-1": () => { const l = int(4, 9), w = int(2, 6), h = int(2, 6); return { q: `Use the diagram. The volume is ${l * w * h} cm³. Find h.`, a: `${h} cm`, parts: [N(h, "h (cm)")], graph: CUBD10(l * 0.6, w * 0.6, h * 0.6, [`${l} cm`, `${w} cm`, "h"]) }; },
      "1-green-2": () => { const l = int(4, 9), w = int(2, 6), h = int(2, 6); return { q: `Use the diagram. h = ${h} cm. Check: what is ${l} × ${w} × ${h}?`, a: `${l * w * h}`, parts: [N(l * w * h, "Answer")], graph: CUBD10(l * 0.6, w * 0.6, h * 0.6, [`${l} cm`, `${w} cm`, "h"]) }; },
      "1-yellow-0": () => { const l = int(3, 12), w = int(2, 9), h = int(2, 9), which = pick(["height", "width"]); const [p, q2] = which === "height" ? [`${l} cm long and ${w} cm wide`, h] : [`${l} cm long and ${h} cm high`, w]; return { q: `A cuboid has a volume of ${l * w * h} cm³. It is ${p}. Find its ${which}.`, a: `${q2} cm`, parts: [N(q2, `${which[0].toUpperCase() + which.slice(1)} (cm)`)] }; },
      "1-yellow-1": () => { const k = int(2, 10); return { q: `A cube has a volume of ${k ** 3} cm³. Find the length of its edge.`, a: `${k} cm`, parts: [N(k, "Edge (cm)")] }; },
      "1-yellow-2": () => { const m = pick([1, 1.2, 1.5, 2, 2.5, 3]), b = pick([20, 25, 30, 40, 50, 60]), c = pick([10, 20, 25, 30, 40]), v = Math.round(m * 100 * b * c); return { q: `A box is ${m} m by ${b} cm by ${c} cm. Find its volume in cm³.`, a: `${FMTD10(v)} cm³`, parts: [N(v, "Volume (cm³)")] }; },
      "1-red-0": () => { const a = [int(3, 8), int(2, 5), int(2, 4)], b = [int(2, 6), a[1], int(2, 6)], v = a[0] * a[1] * a[2] + b[0] * b[1] * b[2]; return { q: `A solid is made of two cuboids: ${a[0]} cm by ${a[1]} cm by ${a[2]} cm and ${b[0]} cm by ${b[1]} cm by ${b[2]} cm. Find its total volume.`, a: `${v} cm³`, parts: [N(v, "Volume (cm³)")] }; },
      "1-red-1": () => { const l = pick([40, 50, 60, 80, 100]), w = pick([20, 25, 30, 40]), h = pick([20, 30, 40, 50]), v = l * w * h; if (v % 1000) return null; return { q: `A fish tank is ${l} cm by ${w} cm by ${h} cm. How many litres does it hold? (1 litre = 1000 cm³)`, a: `${v / 1000} litres`, parts: [N(v / 1000, "Litres")] }; },
      "1-red-2": () => { const s = int(2, 9), h = int(3, 12); return { q: `A cuboid has a square base. Its height is ${h} cm and its volume is ${s * s * h} cm³. Find the side of the base.`, a: `${s} cm`, parts: [N(s, "Side (cm)")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Length × width.", look: [/one layer/] }, "0-green-1": { how: 0, t: "The height tells you the number of layers.", look: [/layers/] }, "0-green-2": { how: 1, t: "V = l × w × h.", look: [/volume/] },
    "0-yellow-0": { how: 1, t: "Multiply the three lengths.", look: [/volume/] }, "0-yellow-1": { how: 1, t: "edge × edge × edge.", look: [/cube/] }, "0-yellow-2": { how: 2, t: "Multiply an easy pair first.", look: [/volume/] },
    "0-red-0": { how: 0, t: "The old volume × the scale.", look: [/new volume/] }, "0-red-1": { how: 0, t: "Each of the 3 dimensions is multiplied.", look: [/times bigger/] }, "0-red-2": { how: 1, t: "Find both volumes, then subtract.", look: [/bigger/] },
    "1-green-0": { how: 0, t: "Multiply the two labelled lengths.", look: [/Multiply/] }, "1-green-1": { how: 0, t: "Volume ÷ (the other two multiplied).", look: [/Find h/] }, "1-green-2": { how: 0, t: "Multiply all three.", look: [/Check/] },
    "1-yellow-0": { how: 0, t: "Volume ÷ (the other two multiplied).", look: [/Find its/] }, "1-yellow-1": { how: 0, t: "Which number × itself × itself?", look: [/edge/] }, "1-yellow-2": { how: 1, t: "Change m to cm first: × 100.", look: [/ m by/] },
    "1-red-0": { how: 2, t: "Find each volume, then add.", look: [/two cuboids/] }, "1-red-1": { how: 1, t: "Volume in cm³ ÷ 1000.", look: [/litres/] }, "1-red-2": { how: 0, t: "Base area = volume ÷ height. Which square is that?", look: [/square base/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Volume of cuboids", intro: "A new question every time. Pick your level.",
  note: "Easy: V = l × w × h. Medium: a missing length. Hard: mixed units.",
  make(level) {
    const R = SEEDD10(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const a = int(3, 12), b = int(2, 9), c = int(2, 9); return { q: `A cuboid is ${a} cm by ${b} cm by ${c} cm. Volume (cm³)?`, ans: a * b * c, work: `${a} × ${b} = ${a * b}; × ${c} = ${a * b * c}.` }; }
    if (level === "medium") { const a = int(3, 12), b = int(2, 9), c = int(2, 9); return { q: `A cuboid has volume ${a * b * c} cm³, length ${a} cm and width ${b} cm. Height (cm)?`, ans: c, work: `${a} × ${b} = ${a * b}; ${a * b * c} ÷ ${a * b} = ${c}.` }; }
    const m = [1, 1.5, 2, 2.5][int(0, 3)], b = int(2, 6) * 10, c = int(1, 5) * 10, v = Math.round(m * 100 * b * c); return { q: `A box is ${m} m by ${b} cm by ${c} cm. Volume (cm³)?`, ans: v, work: `${m} m = ${m * 100} cm; ${m * 100} × ${b} × ${c} = ${FMTD10(v)}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1 and Silver 1 use these diagrams.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }, { label: "Silver 1", spec: L.tiered.silver[0][3].graph }] };

// ---------- Build it up: from layers to the formula ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDD10(Math.floor(Math.random() * 1e9)); return { l: 3 + Math.floor(R() * 6), w: 2 + Math.floor(R() * 4), h: 2 + Math.floor(R() * 4) }; };
  const s1 = (M) => ({ kind: "num", ans: M.l * M.w, label: "Cubes in one layer", why: () => `${M.l} × ${M.w}`, hint: "length × width" });
  const s2 = (M) => ({ kind: "num", ans: M.h, label: "Layers", why: () => "the height", hint: "how tall?" });
  const s3 = (M) => ({ kind: "num", ans: M.l * M.w * M.h, label: "Volume (cm³)", why: () => `${M.l * M.w} × ${M.h}`, hint: "one layer × layers" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A cuboid is ${M.l} cm by ${M.w} cm by ${M.h} cm. Find its volume.`, spec: CUBD10(M.l * 0.6, M.w * 0.6, M.h * 0.6, [M.l, M.w, M.h].map((x) => `${x} cm`)), steps: steps(M) }; } });
  return { 0: { title: "from layers to the formula", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("One layer", "New: length × width.", (M) => [s1(M)]), card("Layers", "New: the height is the number of layers.", (M) => [s1(M), s2(M)]), card("Volume", "New: multiply.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
