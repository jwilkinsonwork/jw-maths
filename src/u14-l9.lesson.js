// U14-L9 Volume by counting cubes: lesson-specific interactive code
const SEEDD9 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const BOXD9 = (l, w, h) => { const c = []; for (let x = 0; x < l; x++) for (let y = 0; y < w; y++) for (let z = 0; z < h; z++) c.push([x, y, z]); return c; };
const HVOLD9 = (H) => H.flat().reduce((a, b) => a + b, 0);
const CUBOIDSD9 = (V) => { const out = []; for (let a = 1; a * a * a <= V; a++) for (let b = a; a * b * b <= V; b++) if (V % (a * b) === 0 && V / (a * b) >= b) out.push([a, b, V / (a * b)]); return out; };

// ---------- explorer: build with cubes ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const NC = 5, NR = 4, SZ = 48, PW = NC * SZ + 20, PH = NR * SZ + 20;
  const blank = () => [...Array(NR)].map(() => Array(NC).fill(0));
  const STEPS = [
    { k: "count", t: "Count the cubes", how: "This cuboid is made of 1 cm cubes. Drag it to turn it round. How many cubes is it made of? That's its volume in cm³.", H: [[2, 2, 2, 0, 0], [2, 2, 2, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], ans: 12 },
    { k: "hidden", t: "Hidden cubes", how: "Some of these cubes are hidden. Turn the shape round to find them all. How many cubes are there?", H: [[2, 3, 1, 0, 0], [1, 3, 2, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], ans: 12 },
    { k: "ten", t: "Build 10 cm³", how: "Tap squares on the plan to stack cubes (switch to Remove to take them off). Build any shape with a volume of 10 cm³.", H: null },
    { k: "cuboid", t: "Same volume, new cuboid", how: "A 3 by 2 by 2 cuboid has a volume of 12 cm³. Build a different cuboid with the same volume.", H: null },
  ];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl></div>
    <div style="display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.2fr) minmax(0,.9fr);gap:14px;align-items:start">
    <div><div style="font-weight:800;margin-bottom:4px">Plan (from above)</div><svg data-plan viewBox="0 0 ${PW} ${PH}" style="width:100%;flex:none;aspect-ratio:${PW}/${PH};height:auto;background:#fff;border-radius:16px;user-select:none" role="img" aria-label="Plan view: tap to stack cubes"></svg><div data-read style="margin-top:6px;font-size:16px"></div></div>
    <div><div data-solid style="background:#fff;border-radius:16px;touch-action:none;cursor:grab;aspect-ratio:1.15/1"></div><div data-ask style="display:none;margin-top:6px;font-size:15px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), plan = q("[data-plan]"), sol = q("[data-solid]");
  let H = blank(), mode = "add", az = -32, el = 26, step = 0, done = false, freeMode = false, fb = "", drag = null;
  const K = () => (freeMode ? "free" : STEPS[step].k), building = () => ["ten", "cuboid", "free"].includes(K());
  function drawPlan() { let g = ""; const show = building() || done;
    for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const h = H[r][c], x = 10 + c * SZ, y = 10 + (NR - 1 - r) * SZ;
      g += `<rect x="${x}" y="${y}" width="${SZ}" height="${SZ}" fill="${h && show ? `rgba(242,179,61,${0.25 + 0.15 * h})` : "#fff"}" stroke="#C9D2E0" stroke-width="1.5" data-c="${r},${c}" style="cursor:${building() ? "pointer" : "default"}"/>`;
      if (h && show) g += `<text x="${x + SZ / 2}" y="${y + SZ / 2 + 7}" text-anchor="middle" font-size="20" font-weight="900" fill="#23264A" pointer-events="none">${h}</text>`; }
    g += `<text x="${PW / 2}" y="${PH - 1}" text-anchor="middle" font-size="11" fill="#6B7280">front</text>`;
    plan.innerHTML = g;
    q("[data-read]").innerHTML = building() ? `Volume: <b style="font-size:20px">${HVOLD9(H)} cm³</b>` + (K() === "free" ? `<br><span style="color:#6B7280">${shapeName()}</span>` : "") : done ? `Volume: <b style="font-size:20px">${HVOLD9(H)} cm³</b>` : `<span style="color:#6B7280">The plan shows how tall each column is once you've counted.</span>`; }
  function drawSolid() { const cells = HMAPCELLS3(H); if (!cells.length) { sol.innerHTML = `<div style="display:grid;place-items:center;height:100%;color:#6B7280;padding:20px;text-align:center">Tap the plan to add cubes.</div>`; return; }
    sol.innerHTML = graph(VOXSPEC3(cells.map(([x, y, z]) => [x - NC / 2, y - NR / 2, z]), { az, el, aspect: 1.15, ...(building() ? { k: 40 } : {}) }), 300); }
  const cuboidDims = () => { const cells = []; H.forEach((row, r) => row.forEach((h, c) => h && cells.push([r, c, h]))); if (!cells.length) return null; const rs = cells.map((x) => x[0]), cs = cells.map((x) => x[1]), hs = new Set(cells.map((x) => x[2]));
    const nr = Math.max(...rs) - Math.min(...rs) + 1, nc = Math.max(...cs) - Math.min(...cs) + 1; return nr * nc === cells.length && hs.size === 1 ? [nc, nr, [...hs][0]] : null; };
  const shapeName = () => { const d = cuboidDims(); return d ? `a cuboid ${d[0]} by ${d[1]} by ${d[2]}${d[0] === d[1] && d[1] === d[2] ? " (a cube!)" : ""}` : "not a cuboid"; };
  function ctl() { q("[data-ctl]").innerHTML = building() ? `<span style="font-weight:800">Tap to:</span>` + ["add", "remove"].map((m) => `<button type="button" data-m="${m}" style="${m === mode ? "background:#23264A;color:#fff;border-color:#23264A" : ""}">${m === "add" ? "Add a cube" : "Remove a cube"}</button>`).join("") + `<button type="button" data-b="clear">Clear</button>` : `<span style="font-weight:800">Drag the shape to turn it round.</span>`;
    host.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { mode = b.dataset.m; ctl(); }));
    const cl = q('[data-b="clear"]'); if (cl) cl.onclick = () => { H = blank(); check(); render(); }; }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Build anything. What's the biggest cube you can make on this plan? How many different cuboids have a volume of 12?" : STEPS[step].how;
    const ask = q("[data-ask]"); if ((K() === "count" || K() === "hidden") && !done) { if (ask.dataset.k !== K()) { ask.dataset.k = K(); ask.style.display = ""; ask.innerHTML = `Volume <input data-a="v" type="number" style="width:4em"> cm³ <button type="button" data-b="chk">Check</button>`; ask.querySelector('[data-b="chk"]').onclick = chk; } } else { ask.style.display = "none"; ask.dataset.k = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
  }
  function check() { const V = HVOLD9(H);
    if (K() === "ten") { if (V === 10) { done = true; fb = "✓ 10 cubes: a volume of 10 cm³. Any shape made of 10 cubes has the same volume."; } else fb = V > 10 ? "Too many: take some off." : ""; }
    if (K() === "cuboid") { const d = cuboidDims(); if (d && V === 12 && [...d].sort().join() !== "2,2,3") { done = true; fb = `✓ ${d[0]} by ${d[1]} by ${d[2]}: still 12 cm³. The 4 cuboids with volume 12 are 1×1×12, 1×2×6, 1×3×4 and 2×2×3.`; } else fb = V === 12 ? (d ? "That's the 3 by 2 by 2 one (maybe turned round). Try another." : "12 cubes, but it isn't a cuboid yet.") : ""; } }
  function chk() { const v = parseFloat(q('[data-a="v"]').value), A = STEPS[step].ans;
    if (v === A) { done = true; fb = K() === "count" ? "✓ 3 along × 2 back = 6 in a layer; 2 layers: <b>12 cm³</b>." : "✓ <b>12 cm³</b>. Columns 2, 3, 1 at the front and 1, 3, 2 behind: 6 + 6. Some were hidden behind the tall ones."; }
    else fb = K() === "count" ? (v < A ? "Some are hidden at the back or underneath. Count one layer, then the layers." : "Too many: count one layer, then the layers.") : "Turn it round. Count column by column: how tall is each?";
    render(); }
  function render() { ctl(); drawPlan(); drawSolid(); panel(); }
  plan.addEventListener("click", (e) => { const d = e.target.dataset && e.target.dataset.c; if (d == null || !building()) return; const [r, c] = d.split(",").map(Number);
    if (mode === "add") { if (H[r][c] < 6) H[r][c]++; } else if (H[r][c] > 0) H[r][c]--; check(); render(); });
  sol.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, az, el }; sol.setPointerCapture(e.pointerId); });
  sol.addEventListener("pointermove", (e) => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.6; el = Math.max(-10, Math.min(85, drag.el + (e.clientY - drag.y) * 0.5)); drawSolid(); });
  const up = () => (drag = null); sol.addEventListener("pointerup", up); sol.addEventListener("pointercancel", up);
  const load = () => { const st = STEPS[step]; H = st.H ? st.H.map((r) => [...r]) : blank(); done = false; fb = ""; az = -32; el = 26; mode = "add"; };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; fb = ""; } else load(); }
    if (k === "free") { freeMode = true; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const FILLD9 = (l, w, h, n) => BOXD9(l, w, h).sort((a, b) => a[2] - b[2] || a[1] - b[1] || a[0] - b[0]).slice(0, n);
const KWVIZ = {
  volume: (t) => { const n = 1 + (Math.floor(t * 4) % 24); return { spec: VOXSPEC3(FILLD9(4, 3, 2, n), { az: -32 }), cap: `${n} cm³ so far: filling a 4 by 3 by 2 box` }; },
  "cubic units": (t) => { const k = 1 + (Math.floor(t / 1.2) % 3); return { spec: VOXSPEC3(BOXD9(k, k, k), { az: -32 + 10 * Math.sin(t) }), cap: `a ${k} cm cube: ${k * k * k} cm³` }; },
  "three-dimensional (3-d)": (t) => { const k = Math.floor(t / 1.2) % 3, c = [BOXD9(4, 1, 1), BOXD9(4, 3, 1), BOXD9(4, 3, 2)][k]; return { spec: VOXSPEC3(c, { az: -32 }), cap: ["1-D: length (cm)", "2-D: area (cm²)", "3-D: volume (cm³)"][k] }; },
  dimensions: (t) => { const h = 1 + (Math.floor(t / 1.2) % 3); return { spec: VOXSPEC3(BOXD9(3, 2, h), { az: -32 }), cap: `3 by 2 by ${h}: ${6 * h} cubes` }; },
  cube: (t) => ({ spec: VOXSPEC3(BOXD9(2, 2, 2), { az: -32 + t * 25 }), cap: "a 2 cm cube: 2 × 2 × 2 = 8 cm³" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  fill: (t) => { const n = 1 + (Math.floor(t * 5) % 24); return { spec: VOXSPEC3(FILLD9(4, 3, 2, n), { az: -32 }), step: n <= 12 ? "layer 1" : "layer 2", cap: `${n} cm³` }; },
  units: (t) => { const k = Math.floor(t / 1.5) % 3; return { spec: VOXSPEC3([BOXD9(3, 1, 1), BOXD9(3, 3, 1), BOXD9(3, 3, 3)][k], { az: -32 }), step: ["cm", "cm²", "cm³"][k], cap: ["3 cm", "9 cm²", "27 cm³"][k] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDD9(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label });
    const CB = () => { const l = int(2, 5), w = int(2, 4), h = int(2, 4); return { l, w, h, g: VOXSPEC3(BOXD9(l, w, h)) }; };
    const ST = () => { const n = int(2, 4), d = int(1, 3), H = [...Array(d)].map(() => [...Array(n)].map((_, i) => 1 + ((i * 7 + int(0, 2)) % 4))); return { H, g: VOXSPEC3(HMAPCELLS3(H)), V: HVOLD9(H), mx: Math.max(...H.flat()), n, d }; };
    const units = [["the length of a corridor", "m", ["m", "m²", "m³"]], ["the area of a garden", "m²", ["m", "m²", "m³"]], ["the space inside a lorry", "m³", ["m", "m²", "m³"]], ["the volume of a sugar cube", "cm³", ["cm", "cm²", "cm³"]], ["the area of a stamp", "cm²", ["cm", "cm²", "cm³"]], ["the width of a book", "cm", ["cm", "cm²", "cm³"]]];
    const G = {
      "0-green-0": () => { const C = CB(); return { q: "Use the diagram. How many cubes are in the top layer?", a: `${C.l * C.w}`, parts: [N(C.l * C.w, "Cubes")], graph: C.g }; },
      "0-green-1": () => { const C = CB(); return { q: "Use the diagram. How many layers are there?", a: `${C.h}`, parts: [N(C.h, "Layers")], graph: C.g }; },
      "0-green-2": () => { const C = CB(); return { q: "Use the diagram. The cuboid is made of 1 cm cubes. What is its volume?", a: `${C.l * C.w * C.h} cm³`, parts: [N(C.l * C.w * C.h, "Volume (cm³)")], graph: C.g }; },
      "0-yellow-0": () => { const l = int(2, 9), w = int(2, 6), h = int(2, 6); return { q: `A cuboid made of 1 cm cubes is ${l} cubes by ${w} cubes by ${h} cubes. What is its volume?`, a: `${l * w * h} cm³`, parts: [N(l * w * h, "Volume (cm³)")] }; },
      "0-yellow-1": () => { const a = int(4, 30), b = int(2, 8); return { q: `Each layer of a cuboid has ${a} cubes, and there are ${b} layers. What is its volume?`, a: `${a * b} cm³`, parts: [N(a * b, "Volume (cm³)")] }; },
      "0-yellow-2": () => { const a = int(2, 9), b = int(2, 9); return { q: `A flat cuboid, 1 cube high, is ${a} cubes long and ${b} cubes wide. What is its volume?`, a: `${a * b} cm³`, parts: [N(a * b, "Volume (cm³)")] }; },
      "0-red-0": () => { const n = int(3, 6); return { q: `A ${n} by ${n} by ${n} cube is made of 1 cm cubes. The 8 corner cubes are removed. What is the volume now?`, a: `${n ** 3 - 8} cm³`, parts: [N(n ** 3 - 8, "Volume (cm³)")] }; },
      "0-red-1": () => { const a = int(6, 30), b = int(2, 9); return { q: `A cuboid made of ${a * b} cubes has ${a} cubes in its bottom layer. How many layers does it have?`, a: `${b}`, parts: [N(b, "Layers")] }; },
      "0-red-2": () => { const k = int(3, 7), d = int(1, 4), v = (d * k * (k + 1)) / 2; return { q: `A staircase has ${k} columns of heights 1, 2, …, ${k} cubes, and is ${d} cube${d > 1 ? "s" : ""} deep. What is its volume?`, a: `${v} cm³`, parts: [N(v, "Volume (cm³)")] }; },
      "1-green-0": () => { const S = ST(); return { q: "Use the diagram. How many cubes are in the tallest column?", a: `${S.mx}`, parts: [N(S.mx, "Cubes")], graph: S.g }; },
      "1-green-1": () => { const S = ST(); return { q: "Use the diagram. The shape is made of 1 cm cubes. What is its volume?", a: `${S.V} cm³`, parts: [N(S.V, "Volume (cm³)")], graph: S.g }; },
      "1-green-2": () => { const S = ST(), full = S.n * S.d * S.mx; return { q: `Use the diagram. How many more cubes would make it a ${S.n} by ${S.d} by ${S.mx} cuboid?`, a: `${full - S.V}`, parts: [N(full - S.V, "Cubes")], graph: S.g }; },
      "1-yellow-0": () => { const [what, u, opts] = pick(units); return { q: `Which unit would you use for ${what}?`, a: u, parts: [{ t: "choice", opts, v: opts.indexOf(u), label: "Unit" }] }; },
      "1-yellow-1": () => { const k = int(2, 10); return { q: `A ${k} cm cube is built from 1 cm cubes. How many cubes does it use?`, a: `${k ** 3}`, parts: [N(k ** 3, "Cubes")] }; },
      "1-yellow-2": () => { const V = pick([8, 12, 16, 18, 20, 24, 30, 36]), n = CUBOIDSD9(V).length; return { q: `How many different cuboids (with whole-number edges) have a volume of ${V} cm³?`, a: `${n}`, parts: [N(n, "Cuboids")] }; },
      "1-red-0": () => { const n = int(3, 7); return { q: `A ${n} by ${n} by ${n} cube has a tunnel, one cube wide, straight through its middle from front to back. What is its volume?`, a: `${n ** 3 - n} cm³`, parts: [N(n ** 3 - n, "Volume (cm³)")] }; },
      "1-red-1": () => { const a = int(4, 12), b = int(3, 10), c = int(2, 8), v = Math.floor(a / 2) * Math.floor(b / 2) * Math.floor(c / 2); if (!v || (a % 2 === 0 && b % 2 === 0 && c % 2 === 0)) return null; return { q: `A box is ${a} cm by ${b} cm by ${c} cm. How many 2 cm cubes fit in it?`, a: `${v}`, parts: [N(v, "Cubes")] }; },
      "1-red-2": () => { const n = int(3, 8); return { q: `A ${n} cm cube is painted on the outside, then cut into 1 cm cubes. How many small cubes have no paint on them?`, a: `${(n - 2) ** 3}`, parts: [N((n - 2) ** 3, "Cubes")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 1, t: "Along × back.", look: [/top layer/] }, "0-green-1": { how: 1, t: "Count up the side.", look: [/layers/] }, "0-green-2": { how: 1, t: "One layer × the number of layers.", look: [/volume/] },
    "0-yellow-0": { how: 1, t: "Multiply the three numbers.", look: [/volume/] }, "0-yellow-1": { how: 1, t: "Cubes per layer × layers.", look: [/volume/] }, "0-yellow-2": { how: 0, t: "One layer: length × width.", look: [/volume/] },
    "0-red-0": { how: 0, t: "The full cube, then take away 8.", look: [/corner/] }, "0-red-1": { how: 1, t: "Total ÷ one layer.", look: [/layers/] }, "0-red-2": { how: 2, t: "Add the column heights, × the depth.", look: [/staircase/] },
    "1-green-0": { how: 2, t: "Count up the tallest stack.", look: [/tallest/] }, "1-green-1": { how: 2, t: "Column by column. Don't forget the hidden ones.", look: [/volume/] }, "1-green-2": { how: 1, t: "The full cuboid − what's there.", look: [/more/] },
    "1-yellow-0": { how: 0, t: "1 dimension: cm; 2: cm²; 3: cm³.", look: [/unit/] }, "1-yellow-1": { how: 1, t: "edge × edge × edge.", look: [/cube/] }, "1-yellow-2": { how: 2, t: "List the ways to multiply three whole numbers to make it, systematically.", look: [/cuboids/] },
    "1-red-0": { how: 1, t: "The full cube − the tunnel.", look: [/tunnel/] }, "1-red-1": { how: 1, t: "How many fit along each edge? Only whole cubes.", look: [/2 cm/] }, "1-red-2": { how: 1, t: "The unpainted cubes make a smaller cube inside.", look: [/paint/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Volume by counting cubes", intro: "A new question every time. Pick your level.",
  note: "Easy: layers. Medium: cube numbers. Hard: painted cubes.",
  make(level) {
    const R = SEEDD9(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const a = int(3, 9), b = int(2, 6), c = int(2, 6); return { q: `A cuboid is ${a} by ${b} by ${c} cubes. Volume (cm³)?`, ans: a * b * c, work: `${a * b} per layer × ${c} = ${a * b * c}.` }; }
    if (level === "medium") { const k = int(3, 12); return { q: `How many 1 cm cubes make a ${k} cm cube?`, ans: k ** 3, work: `${k} × ${k} × ${k} = ${k ** 3}.` }; }
    const n = int(3, 9); return { q: `A ${n} cm cube is painted and cut into 1 cm cubes. How many have exactly one painted face?`, ans: 6 * (n - 2) ** 2, work: `Each face has a ${n - 2} by ${n - 2} middle: 6 × ${(n - 2) ** 2} = ${6 * (n - 2) ** 2}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1, Bronze 5, Silver 1 and Silver 5 use these diagrams.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }, { label: "Bronze 5", spec: L.tiered.bronze[4][3].graph }, { label: "Silver 1", spec: L.tiered.silver[0][3].graph }, { label: "Silver 5", spec: L.tiered.silver[4][3].graph }] };

// ---------- Build it up: layer by layer ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDD9(Math.floor(Math.random() * 1e9)); return { l: 3 + Math.floor(R() * 3), w: 2 + Math.floor(R() * 2), h: 2 + Math.floor(R() * 3) }; };
  const s1 = (M) => ({ kind: "num", ans: M.l * M.w, label: "Cubes in one layer", why: () => `${M.l} × ${M.w}`, hint: "along × back" });
  const s2 = (M) => ({ kind: "num", ans: M.h, label: "Layers", why: () => "count up the side", hint: "how tall?" });
  const s3 = (M) => ({ kind: "num", ans: M.l * M.w * M.h, label: "Volume (cm³)", why: () => `${M.l * M.w} × ${M.h}`, hint: "one layer × layers" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: "This cuboid is made of 1 cm cubes. Find its volume.", spec: VOXSPEC3(BOXD9(M.l, M.w, M.h)), steps: steps(M) }; } });
  return { 0: { title: "layer by layer", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("One layer", "New: count one layer.", (M) => [s1(M)]), card("Layers", "New: how many layers.", (M) => [s1(M), s2(M)]), card("Volume", "New: multiply.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
