// U14-L11 Volume of prisms: lesson-specific interactive code
const SEEDD11 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const PI11 = Math.PI, R1D11 = (x) => Math.round(x * 10 + 1e-9) / 10, R2D11 = (x) => Math.round(x * 100 + 1e-9) / 100;
const PIN11 = (k, label) => ({ t: "num", v: R1D11(k * PI11), alt: [R2D11(k * PI11), R1D11(k * 3.14), R2D11(k * 3.14)], label });
const FMTD11 = (x) => (Math.round(x * 1000) / 1000).toLocaleString("en-GB").replace(/,/g, " ");
const POLYD11 = (kind, b, h) => (kind === "rect" ? [[0, 0], [b, 0], [b, h], [0, h]] : kind === "L" ? [[0, 0], [4, 0], [4, 2], [2, 2], [2, 5], [0, 5]] : [[0, 0], [b, 0], [0, h]]);
const AREAD11 = (kind, b, h) => (kind === "rect" ? b * h : kind === "L" ? 14 : (b * h) / 2);
// a prism drawn as 1 cm slices: the cross-section at the front, faint slices every 1 cm
const SLICEDD11 = (poly, L, o = {}) => SOLID({ ...PRISM3(poly, L), hf: [0], az: -40, extra: [...Array(Math.max(0, Math.round(L) - 1))].map((_, i) => ({ p: poly.map(([x, z]) => [x, i + 1, z]), fill: "#3E7BFA", op: 0.18 })), ...o });
const TRID11 = (b, h, L, lab = null, s = 0.7) => SOLID({ ...PRISM3([[0, 0], [b * s, 0], [0, h * s]], L * s), hf: [0], az: -40, el2: [{ e: [0, 1], t: `${b} cm` }, { e: [2, 0], t: `${h} cm` }, { e: [1, 4], t: lab || `${L} cm` }] });
const CYLD11 = (r, h, lab = true) => ({ solid: { cyl: { r, h }, rl: lab ? `${r} cm` : undefined, hl: lab ? `${h} cm` : undefined } });

// ---------- explorer: slice a prism ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const NC = 8, NR = 6, SZ = 32, PW = NC * SZ + 24, PH = NR * SZ + 24, LM = 8, LW = LM * 36 + 24, LH = 64;
  const STEPS = [
    { k: "slice", t: "Slices", how: "This triangular prism is 1 cm long: one slice. Drag the length bar to 5 cm. How many slices are there? Type the volume.", st: ["tri", 4, 3, 1] },
    { k: "compound", t: "A compound cross-section", how: "This prism has an L-shaped cross-section and is 3 cm long. Count the squares in the cross-section, then type the volume.", st: ["L", 4, 5, 3] },
    { k: "target", t: "Hit a target", how: "Change only the length to make a volume of 36 cm³.", st: ["tri", 4, 3, 2] },
    { k: "shape", t: "Change the cross-section", how: "Keep the length at 5 cm. Drag the corner of the box to change the triangle until the volume is 40 cm³.", st: ["tri", 4, 3, 5] },
  ];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl></div>
    <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr) minmax(0,.95fr);gap:14px;align-items:start">
    <div><div style="font-weight:800;margin-bottom:4px">Cross-section</div><svg data-cs viewBox="0 0 ${PW} ${PH}" style="width:100%;flex:none;aspect-ratio:${PW}/${PH};height:auto;background:#fff;border-radius:16px;user-select:none;touch-action:none;cursor:crosshair" role="img" aria-label="Cross-section: drag the corner"></svg>
      <div style="font-weight:800;margin:8px 0 4px">Length</div><svg data-len viewBox="0 0 ${LW} ${LH}" style="width:100%;flex:none;aspect-ratio:${LW}/${LH};height:auto;background:#fff;border-radius:16px;user-select:none;touch-action:none;cursor:ew-resize" role="img" aria-label="Length: drag left or right"></svg>
      <div data-read style="margin-top:6px;font-size:16px;line-height:1.5"></div></div>
    <div><div data-solid style="background:#fff;border-radius:16px;touch-action:none;cursor:grab;aspect-ratio:1.15/1"></div><div data-ask style="display:none;margin-top:6px;font-size:15px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), cs = q("[data-cs]"), lb = q("[data-len]"), sol = q("[data-solid]");
  let kind = "tri", b = 4, h = 3, L = 1, az = -40, el = 24, step = 0, done = false, freeMode = false, fb = "", drag = null, cd = null, ld = null;
  const K = () => (freeMode ? "free" : STEPS[step].k), A = () => AREAD11(kind, b, h), Vol = () => A() * L;
  const asking = () => ["slice", "compound"].includes(K()) && !done;
  function drawCS() { let g = "";
    for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) g += `<rect x="${12 + c * SZ}" y="${12 + (NR - 1 - r) * SZ}" width="${SZ}" height="${SZ}" fill="#fff" stroke="#E3E8F0" stroke-width="1.2" data-c="${r},${c}"/>`;
    const X = (x) => 12 + x * SZ, Y = (z) => PH - 12 - z * SZ, poly = POLYD11(kind, b, h);
    if (kind === "tri") g += `<rect x="${X(0)}" y="${Y(h)}" width="${b * SZ}" height="${h * SZ}" fill="rgba(242,140,40,.06)" stroke="#6B7280" stroke-width="2.5" stroke-dasharray="7 5" pointer-events="none"/>`;
    g += `<path d="M${poly.map(([x, z]) => X(x) + " " + Y(z)).join(" L")} Z" fill="rgba(62,123,250,.35)" stroke="#23264A" stroke-width="3" stroke-linejoin="round" pointer-events="none"/>`;
    if (kind !== "L") g += `<circle cx="${X(b)}" cy="${Y(h)}" r="10" fill="#F28C28" stroke="#23264A" stroke-width="2" pointer-events="none"/>`;
    cs.innerHTML = g; }
  function drawLen() { let g = "";
    for (let k = 1; k <= LM; k++) g += `<rect x="${12 + (k - 1) * 36}" y="14" width="36" height="30" rx="4" fill="${k <= L ? (k % 2 ? "#9DBDFC" : "#C7D9FD") : "#fff"}" stroke="#C9D2E0" stroke-width="1.5" data-l="${k}"/>`;
    g += `<rect x="${12 + L * 36 - 6}" y="6" width="12" height="46" rx="6" fill="#F28C28" stroke="#23264A" stroke-width="2" pointer-events="none"/><text x="${LW / 2}" y="${LH - 2}" text-anchor="middle" font-size="12" font-weight="800" fill="#23264A" pointer-events="none">${L} cm: ${L} slice${L > 1 ? "s" : ""}</text>`;
    lb.innerHTML = g; }
  function drawSolid() { sol.innerHTML = graph(SLICEDD11(POLYD11(kind, b, h), L, { az, el, aspect: 1.15, k: 23 }), 300); }
  function read() { const af = kind === "tri" ? `½ × ${b} × ${h} = ${A()}` : kind === "rect" ? `${b} × ${h} = ${A()}` : `count the squares: ${asking() ? "?" : 14}`;
    q("[data-read]").innerHTML = `Cross-section: ${af} cm²<br>Slices (the length): <b>${L}</b><br>` + (asking() ? "Volume: <b>?</b>" : `Volume = ${A()} × ${L} = <b style="font-size:20px">${Vol()} cm³</b>`); }
  function ctl() { q("[data-ctl]").innerHTML = K() === "free" ? `<span style="font-weight:800">Cross-section:</span>` + [["tri", "Triangle"], ["rect", "Rectangle"], ["L", "L-shape"]].map(([k, t]) => `<button type="button" data-k="${k}" style="${k === kind ? "background:#23264A;color:#fff;border-color:#23264A" : ""}">${t}</button>`).join("") : `<span style="font-weight:800">Drag the orange handles. Drag the 3-D view to turn it round.</span>`;
    host.querySelectorAll("[data-k]").forEach((x) => (x.onclick = () => { kind = x.dataset.k; render(); })); }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Pick a cross-section. Make 48 cm³ in as many ways as you can. Does a rectangle prism give the same answer as l × w × h?" : STEPS[step].how;
    const ask = q("[data-ask]"), want = asking() && (K() === "compound" || L === 5);
    if (want) { if (ask.dataset.k !== K()) { ask.dataset.k = K(); ask.style.display = ""; ask.innerHTML = `Volume <input data-a="v" type="number" style="width:4em"> cm³ <button type="button" data-b="chk">Check</button>`; ask.querySelector('[data-b="chk"]').onclick = chk; } } else { ask.style.display = "none"; ask.dataset.k = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  function check() { if (done) return;
    if (K() === "slice") fb = b !== 4 || h !== 3 ? "Keep the triangle 4 by 3: just change the length." : L < 5 ? `${L} slice${L > 1 ? "s" : ""} of 6 cm³ so far.` : L > 5 ? "Too long: 5 cm." : "5 slices. Now type the volume.";
    if (K() === "compound") fb = L !== 3 ? "Keep the length at 3 cm." : "";
    if (K() === "target") { if (b === 4 && h === 3 && L === 6) { done = true; fb = "✓ 6 cm² × 6 = <b>36 cm³</b>. Length = volume ÷ area of cross-section: 36 ÷ 6 = 6."; } else fb = b !== 4 || h !== 3 ? "Change only the length: keep the triangle 4 by 3." : `6 × ${L} = ${Vol()} cm³.`; }
    if (K() === "shape") { if (L === 5 && Vol() === 40) { done = true; fb = `✓ ½ × ${b} × ${h} = 8 cm²; × 5 = <b>40 cm³</b>. The cross-section had to be 40 ÷ 5 = 8 cm².`; } else fb = L !== 5 ? "Keep the length at 5 cm." : `${A()} × 5 = ${Vol()} cm³. Which area × 5 makes 40?`; } }
  function chk() { const v = parseFloat(q('[data-a="v"]').value), want = K() === "slice" ? 30 : 42;
    if (v === want) { done = true; fb = K() === "slice" ? "✓ 5 slices × 6 cm³ = <b>30 cm³</b>. Each slice is the cross-section × 1 cm, so V = area of cross-section × length." : "✓ 14 squares: 14 cm². 3 slices: 14 × 3 = <b>42 cm³</b>. The same rule works for any cross-section."; }
    else fb = K() === "slice" ? (v === 60 ? "That's 4 × 3 × 5: the whole box. The triangle is only half of it." : v === 6 ? "That's one slice. How many slices?" : "Area of one slice × number of slices.") : v === 14 ? "That's one slice. How long is it?" : "Count the squares in the L (or split it into rectangles), then × the length.";
    render(); }
  function render() { ctl(); drawCS(); drawLen(); drawSolid(); read(); panel(); }
  const pt = (svg, e) => { const R = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return [((e.clientX - R.left) / R.width) * vb.width, ((e.clientY - R.top) / R.height) * vb.height]; };
  const setCS = (e) => { if (kind === "L") return; const [x, y] = pt(cs, e), nb = Math.max(1, Math.min(NC, Math.ceil((x - 12) / SZ))), nh = Math.max(1, Math.min(NR, Math.ceil((PH - 12 - y) / SZ)));
    if (nb !== b || nh !== h) { b = nb; h = nh; check(); render(); } };
  const setL = (e) => { const [x] = pt(lb, e), nl = Math.max(1, Math.min(LM, Math.ceil((x - 12) / 36))); if (nl !== L) { L = nl; check(); render(); } };
  cs.addEventListener("pointerdown", (e) => { cd = true; cs.setPointerCapture && cs.setPointerCapture(e.pointerId); setCS(e); });
  cs.addEventListener("pointermove", (e) => cd && setCS(e));
  lb.addEventListener("pointerdown", (e) => { ld = true; lb.setPointerCapture && lb.setPointerCapture(e.pointerId); setL(e); });
  lb.addEventListener("pointermove", (e) => ld && setL(e));
  ["pointerup", "pointercancel"].forEach((ev) => { cs.addEventListener(ev, () => (cd = null)); lb.addEventListener(ev, () => (ld = null)); });
  sol.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, az, el }; sol.setPointerCapture(e.pointerId); });
  sol.addEventListener("pointermove", (e) => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.6; el = Math.max(-10, Math.min(85, drag.el + (e.clientY - drag.y) * 0.5)); drawSolid(); });
  const up = () => (drag = null); sol.addEventListener("pointerup", up); sol.addEventListener("pointercancel", up);
  const load = () => { [kind, b, h, L] = STEPS[step].st; done = false; fb = ""; az = -40; el = 24; check(); };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((x) => (x.onclick = () => { const k = x.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; fb = ""; } else load(); }
    if (k === "free") { freeMode = true; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const TRIPD11 = [[0, 0], [4, 0], [0, 3]];
const KWVIZ = {
  prism: (t) => ({ spec: SLICEDD11(TRIPD11, 5, { az: -50 + t * 22 }), cap: "the same triangle all the way through" }),
  "cross-section": (t) => { const y = (t * 1.5) % 5; return { spec: SOLID({ ...PRISM3(TRIPD11, 5), az: -40, extra: [{ p: TRIPD11.map(([x, z]) => [x, y, z]), fill: "#E5484D", op: 0.7 }] }), cap: "every slice is the same triangle: 6 cm²" }; },
  volume: (t) => { const L = 1 + (Math.floor(t / 0.9) % 5); return { spec: SLICEDD11(TRIPD11, L, { k: 30 }), cap: `${L} slice${L > 1 ? "s" : ""} × 6 cm³ = ${6 * L} cm³` }; },
  cylinder: (t) => { const [r, h] = [[1, 4], [2, 3], [1.5, 5]][Math.floor(t / 1.4) % 3]; return { spec: CYLD11(r, h), cap: `π × ${r}² × ${h} = ${R1D11(PI11 * r * r * h)} cm³` }; },
  formula: (t) => { const k = Math.floor(t / 1.4) % 3; return { spec: [SLICEDD11(TRIPD11, 5), SLICEDD11([[0, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4]], 3), CYLD11(2, 4, false)][k], cap: ["V = A × l = 6 × 5 = 30 cm³", "V = A × l = 12 × 3 = 36 cm³", "V = πr² × l"][k] }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  slices: (t) => { const L = 1 + (Math.floor(t / 1) % 5); return { spec: SLICEDD11(TRIPD11, L, { k: 30 }), step: `${L} slice${L > 1 ? "s" : ""}`, cap: `6 × ${L} = ${6 * L} cm³` }; },
  target: (t) => { const k = Math.floor(t / 1.5) % 3; return { spec: TRID11(6, 4, 7, ["l", "l", "7 cm"][k], 0.5), step: ["V = 84 cm³", "A = 12 cm²", "84 ÷ 12 = 7"][k], cap: ["find l", "½ × 6 × 4", "l = 7 cm"][k] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDD11(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label });
    const tri = () => { let b = int(2, 9), h = int(2, 8); if ((b * h) % 2) b++; return [b, h, int(3, 9)]; };
    const G = {
      "0-green-0": () => { const [b, h, L] = tri(); return { q: "Use the diagram. What is the area of the triangular cross-section?", a: `${(b * h) / 2} cm²`, parts: [N((b * h) / 2, "Area (cm²)")], graph: TRID11(b, h, L, null, 0.5) }; },
      "0-green-1": () => { const [b, h, L] = tri(); return { q: "Use the diagram. How many 1 cm slices are there?", a: `${L}`, parts: [N(L, "Slices")], graph: TRID11(b, h, L, null, 0.5) }; },
      "0-green-2": () => { const [b, h, L] = tri(); return { q: "Use the diagram. What is the volume of the prism?", a: `${(b * h * L) / 2} cm³`, parts: [N((b * h * L) / 2, "Volume (cm³)")], graph: TRID11(b, h, L, null, 0.5) }; },
      "0-yellow-0": () => { const A = int(5, 40), L = int(3, 15); return { q: `A prism has a cross-section of area ${A} cm² and is ${L} cm long. Find its volume.`, a: `${A * L} cm³`, parts: [N(A * L, "Volume (cm³)")] }; },
      "0-yellow-1": () => { const [b, h, L] = tri(); return { q: `A triangular prism: the triangle has base ${b} cm and height ${h} cm, and the prism is ${L} cm long. Find its volume.`, a: `${(b * h * L) / 2} cm³`, parts: [N((b * h * L) / 2, "Volume (cm³)")] }; },
      "0-yellow-2": () => { const A = int(4, 20), n = int(3, 12); return { q: `A prism is cut into 1 cm slices. Each slice has a volume of ${A} cm³ and there are ${n} slices. Find its volume.`, a: `${A * n} cm³`, parts: [N(A * n, "Volume (cm³)")] }; },
      "0-red-0": () => { const l = int(3, 10), w = int(2, 8), h = int(2, 8); return { q: `A cuboid ${l} cm long, ${w} cm wide and ${h} cm high is a prism of length ${l} cm. What is the area of its cross-section?`, a: `${w * h} cm²`, parts: [N(w * h, "Area (cm²)")] }; },
      "0-red-1": () => { const A = int(5, 25), L = int(2, 8), m = pick([2, 3]); return { q: `A prism has a cross-section of ${A} cm². Its length goes from ${L} cm to ${L * m} cm. By how much does its volume increase?`, a: `${A * L * (m - 1)} cm³`, parts: [N(A * L * (m - 1), "Increase (cm³)")] }; },
      "0-red-2": () => { let a = int(3, 12), c = int(3, 12); if ((a * c) % 2) a++; const L = int(4, 15); return { q: `A prism's cross-section is a right-angled triangle with shorter sides ${a} cm and ${c} cm. It is ${L} cm long. Find its volume.`, a: `${(a * c * L) / 2} cm³`, parts: [N((a * c * L) / 2, "Volume (cm³)")] }; },
      "1-green-0": () => { const [b, h, L] = tri(); return { q: `Use the diagram. What is the area of the triangle?`, a: `${(b * h) / 2} cm²`, parts: [N((b * h) / 2, "Area (cm²)")], graph: TRID11(b, h, L, "l", 0.45) }; },
      "1-green-1": () => { const [b, h, L] = tri(), A = (b * h) / 2; return { q: `Use the diagram. The volume is ${A * L} cm³. How long is the prism?`, a: `${L} cm`, parts: [N(L, "Length (cm)")], graph: TRID11(b, h, L, "l", 0.45) }; },
      "1-green-2": () => { const [b, h] = tri(), A = (b * h) / 2, L = int(4, 15); return { q: `Use the diagram. What length would give a volume of ${A * L} cm³?`, a: `${L} cm`, parts: [N(L, "Length (cm)")], graph: TRID11(b, h, 6, "l", 0.45) }; },
      "1-yellow-0": () => { const r = int(1, 8), h = int(2, 15); return { q: `A cylinder has radius ${r} cm and height ${h} cm. Find its volume to 1 d.p.`, a: `${R1D11(PI11 * r * r * h)} cm³`, parts: [PIN11(r * r * h, "Volume (cm³)")] }; },
      "1-yellow-1": () => { const A = int(4, 24), L = pick([3, 4, 5, 6, 7, 8, 2.5, 7.5, 12.5]), V = A * L; if (!Number.isInteger(V)) return null; return { q: `A prism has a cross-section of area ${A} cm². How long must it be to have a volume of ${V} cm³?`, a: `${L} cm`, parts: [N(L, "Length (cm)")] }; },
      "1-yellow-2": () => { const r = int(1, 8), L = int(2, 15); return { q: `A cylinder has a diameter of ${2 * r} cm and a length of ${L} cm. Find its volume in terms of π.`, a: `${r * r * L}π cm³`, parts: [N(r * r * L, "Volume: __π (cm³)")] }; },
      "1-red-0": () => { const [b, h, L] = tri(); return { q: `A triangular prism is ${L} cm long with a volume of ${(b * h * L) / 2} cm³. Its triangle has a base of ${b} cm. Find the triangle's height.`, a: `${h} cm`, parts: [N(h, "Height (cm)")] }; },
      "1-red-1": () => { const r = int(1, 7), L = int(2, 12); return { q: `A cylinder has a volume of ${r * r * L}π cm³ and a radius of ${r} cm. Find its length.`, a: `${L} cm`, parts: [N(L, "Length (cm)")] }; },
      "1-red-2": () => { const s = int(2, 9), L = int(3, 12); return { q: `A prism ${L} cm long has a volume of ${s * s * L} cm³. Its cross-section is a square. Find the side of the square.`, a: `${s} cm`, parts: [N(s, "Side (cm)")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "½ × base × height.", look: [/area/] }, "0-green-1": { how: 0, t: "One slice per cm of length.", look: [/slices/] }, "0-green-2": { how: 0, t: "Area of the triangle × the length.", look: [/volume/] },
    "0-yellow-0": { how: 1, t: "Area × length.", look: [/volume/] }, "0-yellow-1": { how: 0, t: "½ × base × height, then × the length.", look: [/triangle/] }, "0-yellow-2": { how: 0, t: "Volume of a slice × the number of slices.", look: [/slices/] },
    "0-red-0": { how: 1, t: "The cross-section is the rectangle at the end: width × height.", look: [/cross-section/] }, "0-red-1": { how: 1, t: "New volume − old volume.", look: [/increase/] }, "0-red-2": { how: 0, t: "The two shorter sides are the base and the height.", look: [/right-angled/] },
    "1-green-0": { how: 1, t: "½ × base × height.", look: [/area/] }, "1-green-1": { how: 1, t: "Length = volume ÷ area.", look: [/long/] }, "1-green-2": { how: 1, t: "Length = volume ÷ area.", look: [/length/] },
    "1-yellow-0": { how: 0, t: "πr² × height.", look: [/cylinder/] }, "1-yellow-1": { how: 1, t: "Length = volume ÷ area.", look: [/long/] }, "1-yellow-2": { how: 0, t: "Halve the diameter first.", look: [/diameter/] },
    "1-red-0": { how: 2, t: "Volume ÷ length gives the area; then ½ × base × h = area.", look: [/height/] }, "1-red-1": { how: 2, t: "Volume ÷ πr².", look: [/length/] }, "1-red-2": { how: 2, t: "Volume ÷ length gives the square's area.", look: [/square/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Volume of prisms", intro: "A new question every time. Pick your level.",
  note: "Easy: area × length. Medium: triangular prisms. Hard: a target length.",
  make(level) {
    const R = SEEDD11(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const A = int(5, 40), L = int(3, 15); return { q: `Cross-section ${A} cm², length ${L} cm. Volume (cm³)?`, ans: A * L, work: `${A} × ${L} = ${A * L}.` }; }
    if (level === "medium") { let b = int(2, 12), h = int(2, 10); if ((b * h) % 2) b++; const L = int(3, 12); return { q: `Triangle base ${b} cm, height ${h} cm; prism ${L} cm long. Volume (cm³)?`, ans: (b * h * L) / 2, work: `½ × ${b} × ${h} = ${(b * h) / 2}; × ${L} = ${(b * h * L) / 2}.` }; }
    let b = int(2, 12), h = int(2, 10); if ((b * h) % 2) b++; const A = (b * h) / 2, L = int(3, 15); return { q: `Triangle base ${b} cm, height ${h} cm. How long (cm) for ${A * L} cm³?`, ans: L, work: `Area ${A}; ${A * L} ÷ ${A} = ${L}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1 and Silver 1 use these diagrams.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }, { label: "Silver 1", spec: L.tiered.silver[0][3].graph }] };

// ---------- Build it up: slice by slice ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDD11(Math.floor(Math.random() * 1e9)); let b = 2 + Math.floor(R() * 7), h = 2 + Math.floor(R() * 6); if ((b * h) % 2) b++; return { b, h, L: 3 + Math.floor(R() * 6) }; };
  const s1 = (M) => ({ kind: "num", ans: (M.b * M.h) / 2, label: "Area of the cross-section (cm²)", why: () => `½ × ${M.b} × ${M.h}`, hint: "½ × base × height" });
  const s2 = (M) => ({ kind: "num", ans: M.L, label: "Slices", why: () => "the length", hint: "one slice per cm" });
  const s3 = (M) => ({ kind: "num", ans: (M.b * M.h * M.L) / 2, label: "Volume (cm³)", why: () => `${(M.b * M.h) / 2} × ${M.L}`, hint: "area × slices" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: "Find the volume of this triangular prism.", spec: TRID11(M.b, M.h, M.L, null, 0.5), steps: steps(M) }; } });
  return { 0: { title: "slice by slice", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The cross-section", "New: the area of the triangle.", (M) => [s1(M)]), card("Slices", "New: the length is the number of slices.", (M) => [s1(M), s2(M)]), card("Volume", "New: multiply.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
