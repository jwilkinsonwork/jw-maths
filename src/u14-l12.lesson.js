// U14-L12 Volume and surface area: lesson-specific interactive code
const SEEDD12 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const BOXD12 = (l, w, h) => { const c = []; for (let x = 0; x < l; x++) for (let y = 0; y < w; y++) for (let z = 0; z < h; z++) c.push([x, y, z]); return c; };
const SAD12 = (l, w, h) => 2 * (l * w + l * h + w * h);
const CUBSD12 = (V) => { const out = []; for (let a = 1; a * a * a <= V; a++) for (let b = a; a * b * b <= V; b++) if (V % (a * b) === 0 && V / (a * b) >= b) out.push([a, b, V / (a * b)]); return out; };
const VOXD12 = (l, w, h, o = {}) => VOXSPEC3(BOXD12(l, w, h).map(([x, y, z]) => [x - l / 2, y - w / 2, z]), { az: -32, ...o });
const DIMD12 = (d) => d.join(" × ");

// ---------- explorer: rearrange the cubes ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const NC = 7, NR = 5, HM = 6, SZ = 36, PW = NC * SZ + 24, PH = NR * SZ + 24, BW = 64, BH = HM * 30 + 24;
  const STEPS = [
    { k: "both", t: "Inside and outside", how: "Make a 3 by 2 by 2 cuboid (base 3 long, 2 wide; height 2). Its volume is shown. Count the squares on the outside and type its surface area.", start: [3, 2, 1] },
    { k: "same", t: "Same volume?", how: "Make a different cuboid with a volume of 12 cm³. Is its surface area the same?", start: [3, 2, 2] },
    { k: "least", t: "The least card", how: "Make cuboids with a volume of 24 cm³. Work systematically and use the table: which one has the smallest surface area?", start: [1, 1, 1] },
    { k: "cube", t: "Growing cubes", how: "Make a 2 cm cube, then a 4 cm cube. How many times bigger is the surface area? The volume?", start: [1, 1, 1] },
  ];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center"><span style="font-weight:800">Drag the orange corner and the height bar. Drag the 3-D view to turn it round.</span><button type="button" data-b="clear">Clear the table</button></div>
    <div style="display:grid;grid-template-columns:minmax(0,1fr) 70px minmax(0,1.05fr) minmax(0,1fr);gap:12px;align-items:start">
    <div><div style="font-weight:800;margin-bottom:4px">Base (from above)</div><svg data-plan viewBox="0 0 ${PW} ${PH}" style="width:100%;flex:none;aspect-ratio:${PW}/${PH};height:auto;background:#fff;border-radius:16px;user-select:none;touch-action:none;cursor:crosshair" role="img" aria-label="Base: drag the corner"></svg><div data-read style="margin-top:6px;font-size:15px;line-height:1.5"></div></div>
    <div><div style="font-weight:800;margin-bottom:4px">Height</div><svg data-hbar viewBox="0 0 ${BW} ${BH}" style="width:100%;flex:none;aspect-ratio:${BW}/${BH};height:auto;background:#fff;border-radius:16px;user-select:none;touch-action:none;cursor:ns-resize" role="img" aria-label="Height: drag up or down"></svg></div>
    <div><div data-solid style="background:#fff;border-radius:16px;touch-action:none;cursor:grab;aspect-ratio:1.15/1"></div><div data-ask style="display:none;margin-top:6px;font-size:15px"></div><div data-tab style="margin-top:8px;font-size:14px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), plan = q("[data-plan]"), hbar = q("[data-hbar]"), sol = q("[data-solid]");
  let l = 3, w = 2, h = 1, az = -32, el = 26, step = 0, done = false, freeMode = false, fb = "", drag = null, pd = null, hd = null, seen = [];
  const K = () => (freeMode ? "free" : STEPS[step].k), Vol = () => l * w * h, SA = () => SAD12(l, w, h), key = () => [l, w, h].sort((a, b) => a - b);
  const hideSA = () => K() === "both" && !done;
  function log() { const tg = { same: 12, least: 24 }[K()]; if (tg && Vol() !== tg) return; const d = key(), k = d.join(","); seen = [{ d, V: Vol(), S: SA() }, ...seen.filter((r) => r.d.join(",") !== k)].slice(0, 8); }
  function drawPlan() { let g = "";
    for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const x = 12 + c * SZ, y = 12 + (NR - 1 - r) * SZ, on = c < l && r < w;
      g += `<rect x="${x}" y="${y}" width="${SZ}" height="${SZ}" fill="${on ? "rgba(242,179,61,.45)" : "#fff"}" stroke="#C9D2E0" stroke-width="1.5" data-c="${r},${c}"/>`; }
    g += `<rect x="12" y="${12 + (NR - w) * SZ}" width="${l * SZ}" height="${w * SZ}" fill="none" stroke="#23264A" stroke-width="3" pointer-events="none"/><circle cx="${12 + l * SZ}" cy="${12 + (NR - w) * SZ}" r="10" fill="#F28C28" stroke="#23264A" stroke-width="2" pointer-events="none"/>`;
    plan.innerHTML = g; }
  function drawBar() { let g = ""; const cw = 30;
    for (let k = 1; k <= HM; k++) g += `<rect x="16" y="${BH - 12 - k * cw}" width="32" height="${cw}" rx="4" fill="${k <= h ? "#F2B33D" : "#fff"}" stroke="#C9D2E0" stroke-width="1.5" data-h="${k}"/>`;
    g += `<rect x="6" y="${BH - 12 - h * cw - 6}" width="52" height="12" rx="6" fill="#F28C28" stroke="#23264A" stroke-width="2" pointer-events="none"/><text x="${BW / 2}" y="${BH - 1}" text-anchor="middle" font-size="12" font-weight="800" fill="#23264A" pointer-events="none">${h} cm</text>`;
    hbar.innerHTML = g; }
  function drawSolid() { sol.innerHTML = graph(VOXD12(l, w, h, { az, el, aspect: 1.15, k: 30 }), 300); }
  function read() { q("[data-read]").innerHTML = `${l} × ${w} × ${h}<br>Volume = <b style="font-size:19px">${Vol()} cm³</b><br>Surface area = ` + (hideSA() ? "<b>?</b>" : `2 × (${l * w} + ${l * h} + ${w * h}) = <b style="font-size:19px">${SA()} cm²</b>`); }
  function table() { const cur = key().join(",");
    q("[data-tab]").innerHTML = seen.length ? `<table style="width:100%;border-collapse:collapse"><tr style="text-align:left;color:#6B7280"><th>Cuboid</th><th>V (cm³)</th><th>SA (cm²)</th></tr>` + [...seen].sort((a, b) => a.V - b.V || a.S - b.S).map((r) => `<tr style="${r.d.join(",") === cur ? "font-weight:900;background:#FFF4DC" : ""}"><td>${DIMD12(r.d)}</td><td>${r.V}</td><td>${hideSA() && r.d.join(",") === cur ? "?" : r.S}</td></tr>`).join("") + "</table>" : ""; }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Conjecture and test: can you find two cuboids with the same surface area but different volumes? Which cube has the same number for its volume and its surface area?" : STEPS[step].how;
    const ask = q("[data-ask]"), want = K() === "both" && !done && l === 3 && w === 2 && h === 2;
    if (want) { if (ask.dataset.k !== "both") { ask.dataset.k = "both"; ask.style.display = ""; ask.innerHTML = `Surface area <input data-a="v" type="number" style="width:4em"> cm² <button type="button" data-b="chk">Check</button>`; ask.querySelector('[data-b="chk"]').onclick = chk; } } else { ask.style.display = "none"; ask.dataset.k = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  function check() { const V = Vol(), S = SA(), d = key().join(",");
    if (K() === "free") { const pair = seen.find((a) => seen.some((b) => b !== a && b.S === a.S && b.V !== a.V)); if (pair) { const o = seen.find((b) => b !== pair && b.S === pair.S && b.V !== pair.V); fb = `✓ ${DIMD12(pair.d)} and ${DIMD12(o.d)}: both ${pair.S} cm², but volumes ${pair.V} and ${o.V} cm³. Same surface area does not mean the same volume.`; } else fb = ""; return; }
    if (done) return;
    if (K() === "both") fb = l === 3 && w === 2 && h === 2 ? "Volume 12 cm³. Now count the outside squares: top, bottom, front, back and the two ends." : `${l} by ${w} by ${h}. You want 3 by 2 by 2.`;
    if (K() === "same") { if (V === 12 && d !== "2,2,3") { done = true; fb = `✓ ${DIMD12(key())}: still 12 cm³, but the surface area is <b>${S} cm²</b>, not 32 cm². Same volume, different surface area: more faces are on show.`; } else fb = V === 12 ? "That's the 3 by 2 by 2 one (perhaps turned round). Try another." : `${V} cm³: you want 12.`; }
    if (K() === "least") { if (V === 24 && d === "2,3,4") { done = true; fb = "✓ 2 × 3 × 4: <b>52 cm²</b>, the smallest. It's the most cube-like: fewer faces on show. That's why boxes are chunky, not long and thin."; } else fb = V === 24 ? `${DIMD12(key())}: ${S} cm². Can you find one with less?` : `${V} cm³: you want 24.`; }
    if (K() === "cube") { const had2 = seen.some((r) => r.d.join(",") === "2,2,2"); if (had2 && d === "4,4,4") { done = true; fb = "✓ 2 cm cube: 8 cm³ and 24 cm². 4 cm cube: 64 cm³ and 96 cm². The surface area is <b>× 4</b> (2²) and the volume is <b>× 8</b> (2³)."; } else fb = d === "2,2,2" ? "8 cm³ and 24 cm². Now make the 4 cm cube." : had2 ? "Now a 4 cm cube." : "Start with a 2 cm cube."; } }
  function chk() { const v = parseFloat(q('[data-a="v"]').value);
    if (v === 32) { done = true; fb = "✓ Top and bottom 6 + 6, front and back 6 + 6, ends 4 + 4: <b>32 cm²</b>. Volume counts the cubes (12 cm³); surface area counts the outside squares (32 cm²)."; }
    else fb = v === 12 ? "12 is the volume: the cubes inside. Count the squares on the outside." : v === 16 ? "That's only one of each pair of faces: double it." : "Add the areas of all 6 faces: 3 pairs.";
    render(); }
  function render() { drawPlan(); drawBar(); drawSolid(); read(); table(); panel(); }
  const pt = (svg, e) => { const R = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return [((e.clientX - R.left) / R.width) * vb.width, ((e.clientY - R.top) / R.height) * vb.height]; };
  const upd = () => { log(); check(); render(); };
  const setBase = (e) => { const [x, y] = pt(plan, e), nl = Math.max(1, Math.min(NC, Math.ceil((x - 12) / SZ))), nw = Math.max(1, Math.min(NR, Math.ceil((PH - 12 - y) / SZ))); if (nl !== l || nw !== w) { l = nl; w = nw; upd(); } };
  const setH = (e) => { const [, y] = pt(hbar, e), nh = Math.max(1, Math.min(HM, Math.ceil((BH - 12 - y) / 30))); if (nh !== h) { h = nh; upd(); } };
  plan.addEventListener("pointerdown", (e) => { pd = true; plan.setPointerCapture && plan.setPointerCapture(e.pointerId); setBase(e); });
  plan.addEventListener("pointermove", (e) => pd && setBase(e));
  hbar.addEventListener("pointerdown", (e) => { hd = true; hbar.setPointerCapture && hbar.setPointerCapture(e.pointerId); setH(e); });
  hbar.addEventListener("pointermove", (e) => hd && setH(e));
  ["pointerup", "pointercancel"].forEach((ev) => { plan.addEventListener(ev, () => (pd = null)); hbar.addEventListener(ev, () => (hd = null)); });
  sol.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, az, el }; sol.setPointerCapture(e.pointerId); });
  sol.addEventListener("pointermove", (e) => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.6; el = Math.max(-10, Math.min(85, drag.el + (e.clientY - drag.y) * 0.5)); drawSolid(); });
  const up = () => (drag = null); sol.addEventListener("pointerup", up); sol.addEventListener("pointercancel", up);
  const load = () => { [l, w, h] = STEPS[step].start; done = false; fb = ""; az = -32; el = 26; seen = []; log(); check(); };
  q('[data-b="clear"]').onclick = () => { seen = []; log(); check(); render(); };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; fb = ""; seen = []; log(); } else load(); }
    if (k === "free") { freeMode = true; fb = ""; seen = []; log(); }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const C12D12 = CUBSD12(12);
const KWVIZ = {
  volume: (t) => { const n = 1 + (Math.floor(t * 5) % 12), c = BOXD12(3, 2, 2).sort((a, b) => a[2] - b[2] || a[1] - b[1] || a[0] - b[0]).slice(0, n); return { spec: VOXSPEC3(c, { az: -32 }), cap: `${n} cubes inside: ${n} cm³` }; },
  "surface area": (t) => { const k = Math.floor(t / 0.8) % 3, fc = {}; const cells = BOXD12(3, 2, 2), S = new Set(cells.map((c) => c.join(","))); let i = 0;
    const D = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], pick = [[0, 0, 1], [0, -1, 0], [1, 0, 0]][k];
    [...cells].sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).forEach(([x, y, z]) => D.forEach((d) => { if (S.has([x + d[0], y + d[1], z + d[2]].join(","))) return; if (d.join() === pick.join()) fc[i] = "#3E7BFA"; i++; }));
    return { spec: VOXSPEC3(cells, { az: -32, fc }), cap: `${["top: 6", "front: 6", "end: 4"][k]} squares … all 6 faces: 32 cm²` }; },
  cube: (t) => { const n = 1 + (Math.floor(t / 1.2) % 3); return { spec: VOXD12(n, n, n, { az: -32 + 10 * Math.sin(t), k: 30 }), cap: `a ${n} cm cube: ${n ** 3} cm³ and ${6 * n * n} cm²` }; },
  conjecture: (t) => { const k = Math.floor(t / 1.4) % 2, d = [[6, 2, 1], [3, 2, 2]][k]; return { spec: VOXD12(...d), cap: `${DIMD12(d)}: 12 cm³, SA ${SAD12(...d)} cm². Conjecture: chunkier → less SA` }; },
  systematic: (t) => { const d = C12D12[Math.floor(t / 1.1) % C12D12.length], s = [d[2], d[1], d[0]]; return { spec: VOXD12(...s), cap: `${DIMD12(d)}: SA ${SAD12(...d)} cm²` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  both: (t) => { const k = Math.floor(t / 1.5) % 2; return { spec: VOXD12(3, 2, 2), step: ["volume", "surface area"][k], cap: ["12 cubes inside: 12 cm³", "32 squares outside: 32 cm²"][k] }; },
  rearrange: (t) => { const d = C12D12[Math.floor(t / 1.3) % C12D12.length]; return { spec: VOXD12(d[2], d[1], d[0]), step: DIMD12(d), cap: `12 cm³, SA ${SAD12(...d)} cm²` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDD12(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label });
    const dims = () => [int(2, 6), int(1, 4), int(1, 4)];
    const units = [["the amount of card needed to make a box", "cm²"], ["the amount of water a tank holds", "cm³"], ["the paint needed to cover a cube", "cm²"], ["the space inside a lunchbox", "cm³"], ["the wrapping paper for a present", "cm²"], ["the sand needed to fill a sandpit", "cm³"]];
    const G = {
      "0-green-0": () => { const [l, w, h] = dims(); return { q: "Use the diagram. The cuboid is made of 1 cm cubes. What is its volume?", a: `${l * w * h} cm³`, parts: [N(l * w * h, "Volume (cm³)")], graph: VOXD12(l, w, h) }; },
      "0-green-1": () => { const [l, w, h] = dims(); return { q: "Use the diagram. How many squares are on the top face?", a: `${l * w}`, parts: [N(l * w, "Squares")], graph: VOXD12(l, w, h) }; },
      "0-green-2": () => { const [l, w, h] = dims(); return { q: "Use the diagram. What is its surface area?", a: `${SAD12(l, w, h)} cm²`, parts: [N(SAD12(l, w, h), "Surface area (cm²)")], graph: VOXD12(l, w, h) }; },
      "0-yellow-0": () => { const l = int(2, 10), w = int(2, 8), h = int(1, 7); return { q: `A cuboid is ${l} cm by ${w} cm by ${h} cm. Find its volume and its surface area.`, a: `${l * w * h} cm³ and ${SAD12(l, w, h)} cm²`, parts: [N(l * w * h, "Volume (cm³)"), N(SAD12(l, w, h), "Surface area (cm²)")] }; },
      "0-yellow-1": () => { const k = int(2, 12); return { q: `A cube has edges of ${k} cm. Find its volume and its surface area.`, a: `${k ** 3} cm³ and ${6 * k * k} cm²`, parts: [N(k ** 3, "Volume (cm³)"), N(6 * k * k, "Surface area (cm²)")] }; },
      "0-yellow-2": () => { const [what, u] = pick(units); return { q: `Which unit would you use for ${what}: cm² or cm³?`, a: u, parts: [{ t: "choice", opts: ["cm²", "cm³"], v: u === "cm²" ? 0 : 1, label: "Unit" }] }; },
      "0-red-0": () => { const k = pick([3, 4, 5, 6, 7, 8]); return { q: `Find the volume and surface area of a ${k} cm cube. Which number is bigger?`, a: `${k ** 3} cm³ and ${6 * k * k} cm²`, parts: [N(k ** 3, "Volume (cm³)"), N(6 * k * k, "Surface area (cm²)")] }; },
      "0-red-1": () => { const k = int(2, 12); return { q: `A cube has a surface area of ${6 * k * k} cm². Find its volume.`, a: `${k ** 3} cm³`, parts: [N(k ** 3, "Volume (cm³)")] }; },
      "0-red-2": () => { const l = int(2, 9), w = int(2, 8), h = int(2, 8); return { q: `A cuboid has a volume of ${l * w * h} cm³. It is ${l} cm long and ${w} cm wide. Find its surface area.`, a: `${SAD12(l, w, h)} cm²`, parts: [N(SAD12(l, w, h), "Surface area (cm²)")] }; },
      "1-green-0": () => { const n = int(2, 4); return { q: "Use the diagram. The cube is made of 1 cm cubes. What is its volume?", a: `${n ** 3} cm³`, parts: [N(n ** 3, "Volume (cm³)")], graph: VOXD12(n, n, n) }; },
      "1-green-1": () => { const n = int(2, 4); return { q: "Use the diagram. What is its surface area?", a: `${6 * n * n} cm²`, parts: [N(6 * n * n, "Surface area (cm²)")], graph: VOXD12(n, n, n) }; },
      "1-green-2": () => { const n = int(2, 4), V = n ** 3; return { q: `A ${n} cm cube is made of ${V} one-centimetre cubes. They are rearranged into a 1 by 1 by ${V} line. What is its surface area?`, a: `${4 * V + 2} cm²`, parts: [N(4 * V + 2, "Surface area (cm²)")] }; },
      "1-yellow-0": () => { const V = pick([8, 12, 16, 18, 20, 24, 27, 30, 36]), best = Math.min(...CUBSD12(V).map((d) => SAD12(...d))); return { q: `List all the cuboids made of ${V} one-centimetre cubes. What is the smallest surface area?`, a: `${best} cm²`, parts: [N(best, "Smallest surface area (cm²)")] }; },
      "1-yellow-1": () => { const V = pick([12, 16, 18, 20, 24, 30, 36]), C = CUBSD12(V), a = C[0], b = C[C.length - 1], d = SAD12(...a) - SAD12(...b); return { q: `Which has the bigger surface area, a ${DIMD12(a)} cuboid or a ${DIMD12(b)} cuboid? By how much?`, a: `${DIMD12(a)}, by ${d} cm²`, parts: [N(d, "Difference (cm²)")] }; },
      "1-yellow-2": () => { const k = int(3, 15); return { q: `A cube has edges of ${k} cm. Find its surface area.`, a: `${6 * k * k} cm²`, parts: [N(6 * k * k, "Surface area (cm²)")] }; },
      "1-red-0": () => { const m = pick([2, 3, 4, 5, 10]); return { q: `A cube's edges are multiplied by ${m}. How many times bigger is its surface area?`, a: `${m * m}`, parts: [N(m * m, "Times bigger")] }; },
      "1-red-1": () => { const m = pick([2, 3, 4, 5, 10]); return { q: `A cube's edges are multiplied by ${m}. How many times bigger is its volume?`, a: `${m ** 3}`, parts: [N(m ** 3, "Times bigger")] }; },
      "1-red-2": () => { const V = pick([12, 16, 18, 20, 24, 30, 36, 40, 48]), C = CUBSD12(V); if (C.length < 3) return null; const a = pick(C), b = pick(C); if (a === b) return null; const d = Math.abs(SAD12(...a) - SAD12(...b)); return { q: `Two cuboids are made of ${V} cubes: ${DIMD12(a)} and ${DIMD12(b)}. Find the difference between their surface areas.`, a: `${d} cm²`, parts: [N(d, "Difference (cm²)")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Count the cubes: l × w × h.", look: [/volume/] }, "0-green-1": { how: 0, t: "Length × width.", look: [/top face/] }, "0-green-2": { how: 0, t: "Add all 6 faces: 2 × (lw + lh + wh).", look: [/surface area/] },
    "0-yellow-0": { how: 0, t: "V = l × w × h; SA = 2 × (lw + lh + wh).", look: [/volume/] }, "0-yellow-1": { how: 2, t: "V = edge³; SA = 6 × edge².", look: [/cube/] }, "0-yellow-2": { how: 1, t: "Covering the outside → cm². Filling the inside → cm³.", look: [/unit/] },
    "0-red-0": { how: 2, t: "edge³ and 6 × edge².", look: [/cube/] }, "0-red-1": { how: 2, t: "SA ÷ 6 gives one face; then find the edge.", look: [/surface area/] }, "0-red-2": { how: 0, t: "Find the height first: volume ÷ (l × w).", look: [/surface area/] },
    "1-green-0": { how: 2, t: "edge³.", look: [/volume/] }, "1-green-1": { how: 2, t: "6 × edge².", look: [/surface area/] }, "1-green-2": { how: 0, t: "4 long faces of n squares, plus 2 ends.", look: [/line/] },
    "1-yellow-0": { how: 0, t: "List them smallest edge first, then find each SA.", look: [/smallest/] }, "1-yellow-1": { how: 0, t: "Find both surface areas, then subtract.", look: [/bigger/] }, "1-yellow-2": { how: 2, t: "6 × edge².", look: [/surface area/] },
    "1-red-0": { how: 2, t: "Each face is m × m times as big.", look: [/surface area/] }, "1-red-1": { how: 2, t: "m × m × m.", look: [/volume/] }, "1-red-2": { how: 0, t: "Find both surface areas, then subtract.", look: [/difference/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Volume and surface area", intro: "A new question every time. Pick your level.",
  note: "Easy: surface area of a cuboid. Medium: cubes. Hard: the least surface area.",
  make(level) {
    const R = SEEDD12(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const a = int(2, 10), b = int(2, 8), c = int(1, 7); return { q: `Surface area (cm²) of a ${a} by ${b} by ${c} cuboid?`, ans: SAD12(a, b, c), work: `2 × (${a * b} + ${a * c} + ${b * c}) = ${SAD12(a, b, c)}.` }; }
    if (level === "medium") { const k = int(2, 12); return { q: `A cube has surface area ${6 * k * k} cm². Volume (cm³)?`, ans: k ** 3, work: `${6 * k * k} ÷ 6 = ${k * k}; edge ${k}; ${k}³ = ${k ** 3}.` }; }
    const V = [12, 16, 18, 20, 24, 30, 36, 40, 48, 60][int(0, 9)], C = CUBSD12(V), b = C.reduce((m, d) => (SAD12(...d) < SAD12(...m) ? d : m)); return { q: `Smallest surface area (cm²) of a cuboid made of ${V} cubes?`, ans: SAD12(...b), work: `${C.map((d) => `${DIMD12(d)}: ${SAD12(...d)}`).join("; ")}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1 and Silver 1 use these diagrams.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }, { label: "Silver 1", spec: L.tiered.silver[0][3].graph }] };

// ---------- Build it up: inside, then outside ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDD12(Math.floor(Math.random() * 1e9)); return { l: 2 + Math.floor(R() * 4), w: 1 + Math.floor(R() * 3), h: 1 + Math.floor(R() * 3) }; };
  const s1 = (M) => ({ kind: "num", ans: M.l * M.w * M.h, label: "Volume (cm³)", why: () => `${M.l} × ${M.w} × ${M.h}`, hint: "count the cubes" });
  const s2 = (M) => ({ kind: "num", ans: M.l * M.w + M.l * M.h + M.w * M.h, label: "Three different faces added (cm²)", why: () => `${M.l * M.w} + ${M.l * M.h} + ${M.w * M.h}`, hint: "top + front + end" });
  const s3 = (M) => ({ kind: "num", ans: SAD12(M.l, M.w, M.h), label: "Surface area (cm²)", why: () => `2 × ${M.l * M.w + M.l * M.h + M.w * M.h}`, hint: "each face has a matching opposite face" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: "This cuboid is made of 1 cm cubes.", spec: VOXD12(M.l, M.w, M.h), steps: steps(M) }; } });
  return { 0: { title: "inside, then outside", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Inside", "New: the volume.", (M) => [s1(M)]), card("Three faces", "New: add three different faces.", (M) => [s1(M), s2(M)]), card("Outside", "New: double for the surface area.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
