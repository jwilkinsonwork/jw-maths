// U14-L4 Surface area of cuboids: lesson-specific interactive code
const SEEDD4 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const PAIRD4 = { 0: "#9DBDFC", 5: "#9DBDFC", 1: "#F7D58B", 2: "#F7D58B", 3: "#9FE3D2", 4: "#9FE3D2" }, PAIR3D4 = { 0: "#3E7BFA", 5: "#3E7BFA", 1: "#F2B33D", 2: "#F2B33D", 3: "#0F9D8A", 4: "#0F9D8A" };
const SAD4 = (l, w, h) => 2 * (l * w + l * h + w * h), NUMD4 = (x) => +(+x).toFixed(2);
const FAREAD4 = (l, w, h) => [l * w, l * h, l * h, w * h, w * h, l * w];
const CUBD4 = (l, w, h, o = {}) => SOLID({ ...CUBOID3(l, w, h), el2: [{ e: [0, 1], t: `${l} cm` }, { e: [1, 2], t: `${w} cm` }, { e: [0, 4], t: `${h} cm` }], ...o });
const SANETD4 = (l, w, h, show = [0, 1, 2, 3, 4, 5], unit = "") => { const N = CUBNET3(l, w, h), A = FAREAD4(l, w, h); return NET({ faces: N.faces, labs: A.map((a, i) => (show.includes(i) ? `${NUMD4(a)}${unit}` : "")), fc: PAIRD4, fsz: 0.9 }); };
const WAVED4 = (t, sp = 0.9) => 0.5 - 0.5 * Math.cos(t * sp);

// ---------- explorer: wrap a box ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const STEPS = [
    { k: "tap", t: "Add the faces", how: "Tap each face of the net to find its area. The surface area is the total of all six." },
    { k: "pairs", t: "Use the pairs", how: "The same colours are matching pairs. Type the three different face areas, then the surface area." },
    { k: "same", t: "Same surface area", how: "This box has a surface area of 52 cm². Find a different box (not just turned round) with the same surface area." },
    { k: "miss", t: "Missing height", how: "This box is 5 cm long and 3 cm wide. Change its height until the surface area is 94 cm². Can you work it out before you try?" },
  ];
  host.innerHTML = `<div class="u6x"><style>[data-flat] text{pointer-events:none}</style><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr) minmax(0,.9fr);gap:14px;align-items:start">
    <div><div data-flat style="background:#fff;border-radius:16px;aspect-ratio:1.15/1;cursor:pointer"></div><div data-read style="margin-top:6px;font-size:15px"></div></div>
    <div><div data-solid style="background:#fff;border-radius:16px;touch-action:none;cursor:grab;aspect-ratio:1.15/1"></div>
      <div style="display:flex;gap:8px;align-items:center;margin-top:6px"><span style="font-weight:800">Fold</span><input data-t type="range" min="0" max="100" value="0" style="flex:1;min-width:60px"><button type="button" data-b="up" style="white-space:nowrap">Fold up</button><button type="button" data-b="flat">Unfold</button></div>
      <div data-ask style="display:none;margin-top:6px;font-size:15px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), flat = q("[data-flat]"), sol = q("[data-solid]"), slider = q("[data-t]");
  let D = { l: 4, w: 3, h: 2 }, t = 0, az = -30, el = 30, step = 0, done = false, freeMode = false, fb = "", shown = new Set([0, 1, 2, 3, 4, 5]), anim = null, drag = null;
  const K = () => (freeMode ? "free" : STEPS[step].k), SA = () => SAD4(D.l, D.w, D.h);
  function drawFlat() { flat.innerHTML = graph(SANETD4(D.l, D.w, D.h, [...shown]), 300); }
  function drawSolid() { const N = CUBNET3(D.l, D.w, D.h), sh = NETFOLD3(N.net, t), m = Math.max(2 * D.h + D.l, 2 * D.w + 2 * D.h);
    sol.innerHTML = EXTRA_GRAPHS.solid({ ...sh, paint: true, auto: true, fc: PAIR3D4, az, el, k: (230 / m) * (1 + 0.6 * t), aspect: 1.15 }, 300); }
  function read() { const A = FAREAD4(D.l, D.w, D.h), show = K() === "free" || K() === "same" || K() === "miss" || (K() === "tap" && done) || (K() === "pairs" && done);
    const tot = [...shown].reduce((s, i) => s + A[i], 0);
    q("[data-read]").innerHTML = K() === "tap" && !done ? `Faces found: <b>${shown.size}</b> of 6 · running total <b>${tot} cm²</b>` :
      show ? `<b>${D.l} × ${D.w} = ${D.l * D.w}</b>, <b>${D.l} × ${D.h} = ${D.l * D.h}</b>, <b>${D.w} × ${D.h} = ${D.w * D.h}</b><br>Surface area = 2 × (${D.l * D.w} + ${D.l * D.h} + ${D.w * D.h}) = <b style="font-size:18px">${SA()} cm²</b>` : `Surface area = <b>?</b>`; }
  function ctl() {
    const top = q("[data-ctl]"), can = (k) => K() === "free" || K() === "same" || (K() === "miss" && k === "h");
    const st = (k, n) => `<span style="display:inline-flex;align-items:center;gap:4px;margin-right:6px"><b>${n}</b><button type="button" data-d="${k}-" ${can(k) ? "" : "disabled"}>−</button><span style="min-width:2.8em;text-align:center;font-weight:900">${D[k]} cm</span><button type="button" data-d="${k}+" ${can(k) ? "" : "disabled"}>+</button></span>`;
    top.innerHTML = st("l", "Length") + st("w", "Width") + st("h", "Height") + (K() === "same" ? `<b style="margin-left:8px">Target: 52 cm²</b>` : K() === "miss" ? `<b style="margin-left:8px">Target: 94 cm²</b>` : "");
    top.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { const k = b.dataset.d[0]; D[k] = Math.max(1, Math.min(12, D[k] + (b.dataset.d[1] === "+" ? 1 : -1))); check(); render(); }));
  }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Make any box. Which box with a surface area of about 100 cm² is closest to a cube? Can a box have a surface area of 25 cm²?" : STEPS[step].how;
    const ask = q("[data-ask]"); if (K() === "pairs" && !done) { if (!ask.dataset.on) { ask.dataset.on = 1; ask.style.display = ""; ask.innerHTML = `Face areas <input data-a="0" type="number" style="width:3.5em"> <input data-a="1" type="number" style="width:3.5em"> <input data-a="2" type="number" style="width:3.5em"> cm²<br>Surface area <input data-a="3" type="number" style="width:4.5em"> cm² <button type="button" data-b="chk">Check</button>`; ask.querySelector('[data-b="chk"]').onclick = chk; } }
    else { ask.style.display = "none"; ask.dataset.on = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
  }
  function check() {
    if (K() === "tap" && shown.size === 6 && !done) { done = true; fb = `✓ 12 + 12 + 8 + 8 + 6 + 6 = <b>52 cm²</b>. Notice each area appears twice: the same colours are opposite faces.`; }
    if (K() === "same") { const s = [D.l, D.w, D.h].sort((a, b) => a - b).join(","); if (SA() === 52 && s !== "2,3,4") { done = true; fb = `✓ ${D.l} by ${D.w} by ${D.h} also has a surface area of 52 cm²: different boxes can use the same amount of card.`; } else fb = SA() === 52 ? "That's the same box turned round. Try a different shape." : `${SA()} cm²: ${SA() > 52 ? "too much" : "not enough"}.`; }
    if (K() === "miss") { if (D.h === 4) { done = true; fb = "✓ Height 4 cm. Top and bottom: 2 × 15 = 30; 94 − 30 = 64 for the four sides; they are 2 × 5h + 2 × 3h = 16h, so h = 64 ÷ 16 = 4."; } else fb = `Height ${D.h} cm: ${SA()} cm². ${SA() < 94 ? "Too small." : "Too big."}`; }
  }
  function chk() { const v = [0, 1, 2].map((i) => parseFloat(q(`[data-a="${i}"]`).value)).sort((a, b) => a - b), want = [15, 10, 6].sort((a, b) => a - b), s = parseFloat(q('[data-a="3"]').value), ok3 = v.every((x, i) => x === want[i]);
    if (ok3 && s === 62) { done = true; fb = "✓ 15 + 10 + 6 = 31, and every face has a partner: 2 × 31 = 62 cm²."; } else fb = ok3 ? (s === 31 ? "That's only three faces. Each one has a matching partner." : "The face areas are right. Now the total of all six faces.") : "Multiply the dimensions in pairs: length × width, length × height, width × height.";
    render(); }
  function render() { ctl(); drawFlat(); drawSolid(); panel(); read(); }
  const setT = (v) => { t = v; slider.value = Math.round(v * 100); drawSolid(); };
  const go = (to) => { if (anim) cancelAnimationFrame(anim); const a = t, s0 = performance.now(); const f = (now) => { const u = Math.min(1, (now - s0) / 900); setT(a + (to - a) * u); if (u < 1) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); };
  slider.oninput = () => { if (anim) cancelAnimationFrame(anim); setT(+slider.value / 100); };
  q('[data-b="up"]').onclick = () => go(1); q('[data-b="flat"]').onclick = () => go(0);
  flat.addEventListener("click", (e) => { const f = e.target.dataset && e.target.dataset.f; if (f == null || K() !== "tap" || done) return; shown.add(+f); check(); render(); });
  sol.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, az, el }; sol.setPointerCapture(e.pointerId); });
  sol.addEventListener("pointermove", (e) => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.6; el = Math.max(-85, Math.min(85, drag.el + (e.clientY - drag.y) * 0.5)); drawSolid(); });
  const up = () => (drag = null); sol.addEventListener("pointerup", up); sol.addEventListener("pointercancel", up);
  const load = () => { const k = STEPS[step].k; done = false; fb = ""; az = -30; el = 30; shown = new Set([0, 1, 2, 3, 4, 5]);
    if (k === "tap") { D = { l: 4, w: 3, h: 2 }; shown = new Set(); t = 0; } if (k === "pairs") { D = { l: 5, w: 3, h: 2 }; shown = new Set(); t = 1; } if (k === "same") { D = { l: 4, w: 3, h: 2 }; t = 1; check(); } if (k === "miss") { D = { l: 5, w: 3, h: 1 }; t = 1; check(); }
    slider.value = Math.round(t * 100); };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; shown = new Set([0, 1, 2, 3, 4, 5]); fb = ""; } else load(); }
    if (k === "free") { freeMode = true; shown = new Set([0, 1, 2, 3, 4, 5]); fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  "surface area": (t) => { const n = 1 + (Math.floor(t / 0.7) % 6), A = FAREAD4(4, 3, 2), tot = A.slice(0, n).reduce((a, b) => a + b, 0); return { spec: SANETD4(4, 3, 2, [...Array(n).keys()], ""), cap: `${A.slice(0, n).join(" + ")} = ${tot} cm²` }; },
  face: (t) => { const k = Math.floor(t / 0.9) % 6; return { spec: SOLID({ ...CUBOID3(4, 3, 2), az: -32 + 20 * Math.sin(t * 0.5), hf: [[1, 2, 3][k % 3]] }), cap: "each face is a rectangle: length × width" }; },
  net: (t) => { const N = CUBNET3(4, 3, 2); return { spec: SOLID({ ...NETFOLD3(N.net, WAVED4(t)), paint: true, auto: true, fc: PAIR3D4, az: -30, el: 32, aspect: 1.15, k: 26 }), cap: "area of the net = surface area" }; },
  dimensions: (t) => { const h = 1 + (Math.floor(t / 1.2) % 4); return { spec: CUBD4(4, 3, h), cap: `4 by 3 by ${h}: surface area ${SAD4(4, 3, h)} cm²` }; },
  cube: (t) => { const a = 1 + (Math.floor(t / 1.2) % 4); return { spec: SOLID({ ...CUBOID3(a, a, a), az: -32 + t * 20, el: 24 }), cap: `edge ${a} cm: surface area 6 × ${a * a} = ${6 * a * a} cm²` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  sa: (t) => { const N = CUBNET3(5, 3, 2); return { spec: SOLID({ ...NETFOLD3(N.net, WAVED4(t, 0.7)), paint: true, auto: true, fc: PAIR3D4, az: -30 + 10 * Math.sin(t * 0.4), el: 32, aspect: 1.15, k: 24 }), step: "3 pairs", cap: "2 × (15 + 10 + 6) = 62 cm²" }; },
  back: (t) => { const k = Math.floor(t / 1.6) % 3, F = [[5, 3, 4], [4, 3, 2], [5, 4, 3]][k]; return { spec: SANETD4(...F, [0, 1, 3], ""), step: `${F[0] * F[1]}, ${F[0] * F[2]}, ${F[1] * F[2]}`, cap: `${F[0]} by ${F[1]} by ${F[2]}` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDD4(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v: NUMD4(v), label });
    const d3 = (lo = 1, hi = 10) => { const l = int(lo + 1, hi); let w = int(lo, hi), h = int(lo, hi); while (w === l) w = int(lo, hi); while (h === l || h === w) h = int(lo, hi); return [l, w, h]; };
    const G = {
      "0-green-0": () => { const [l, w, h] = d3(2, 9); return { q: "Use the diagram. Find the area of the top face.", a: `${l * w} cm²`, parts: [N(l * w, "Area (cm²)")], graph: CUBD4(l, w, h) }; },
      "0-green-1": () => { const [l, w, h] = d3(2, 9); return { q: "Use the diagram. Find the area of the front face.", a: `${l * h} cm²`, parts: [N(l * h, "Area (cm²)")], graph: CUBD4(l, w, h) }; },
      "0-green-2": () => { const [l, w, h] = d3(1, 8); return { q: "Use the diagram. Find the surface area of the cuboid.", a: `${SAD4(l, w, h)} cm²`, parts: [N(SAD4(l, w, h), "Surface area (cm²)")], graph: CUBD4(l, w, h) }; },
      "0-yellow-0": () => { const a = int(2, 12); return { q: `A cube has edges ${a} cm long. Find its surface area.`, a: `${6 * a * a} cm²`, parts: [N(6 * a * a, "Surface area (cm²)")] }; },
      "0-yellow-1": () => { const a = int(2, 9), h = int(1, 9); if (h === a) return null; return { q: `A cuboid is ${a} cm by ${a} cm by ${h} cm. Find its surface area.`, a: `${SAD4(a, a, h)} cm²`, parts: [N(SAD4(a, a, h), "Surface area (cm²)")] }; },
      "0-yellow-2": () => { const [l, w, h] = d3(1, 12); return { q: `A cuboid is ${l} cm by ${w} cm by ${h} cm. Find its surface area.`, a: `${SAD4(l, w, h)} cm²`, parts: [N(SAD4(l, w, h), "Surface area (cm²)")] }; },
      "0-red-0": () => { const l = int(2, 9) + 0.5, w = int(2, 8), h = int(2, 8); if (w === h) return null; const v = SAD4(l, w, h); return { q: `A cuboid is ${l} cm by ${w} cm by ${h} cm. Find its surface area.`, a: `${NUMD4(v)} cm²`, parts: [N(v, "Surface area (cm²)")] }; },
      "0-red-1": () => { const [l, w, h] = d3(2, 12), v = l * w + 2 * l * h + 2 * w * h; return { q: `A box with no lid is ${l} cm long, ${w} cm wide and ${h} cm high. Find the area of card it is made from.`, a: `${v} cm²`, parts: [N(v, "Card (cm²)")] }; },
      "0-red-2": () => { const l = int(1, 3), w = int(2, 9) * 10, h = int(1, 9) * 10, v = SAD4(l * 100, w, h); return { q: `A cuboid is ${l} m by ${w} cm by ${h} cm. Find its surface area in cm².`, a: `${v} cm²`, parts: [N(v, "Surface area (cm²)")] }; },
      "1-green-0": () => { const [l, w, h] = d3(2, 7); return { q: "Use the diagram. Three faces of the net are labelled with their areas, in cm². Find the surface area of the cuboid.", a: `${SAD4(l, w, h)} cm²`, parts: [N(SAD4(l, w, h), "Surface area (cm²)")], graph: SANETD4(l, w, h, [0, 1, 3], "") }; },
      "1-green-1": () => { const [l, w, h] = d3(2, 7); return { q: `Use the diagram. The cuboid is ${l} cm long and ${w} cm wide. How high is it?`, a: `${h} cm`, parts: [N(h, "Height (cm)")], graph: SANETD4(l, w, h, [0, 1, 3], "") }; },
      "1-green-2": () => { const [l, w, h] = d3(2, 7), A = pick([l * w, l * h, w * h]), cnt = 2 * [l * w, l * h, w * h].filter((x) => x === A).length; return { q: `Use the diagram. How many faces have an area of ${A} cm²?`, a: `${cnt}`, parts: [N(cnt, "Faces")], graph: SANETD4(l, w, h, [0, 1, 3], "") }; },
      "1-yellow-0": () => { const a = int(2, 12); return { q: `A cube has a surface area of ${6 * a * a} cm². Find the area of one face.`, a: `${a * a} cm²`, parts: [N(a * a, "Area (cm²)")] }; },
      "1-yellow-1": () => { const a = int(2, 12); return { q: `A cube has a surface area of ${6 * a * a} cm². How long is each edge?`, a: `${a} cm`, parts: [N(a, "Edge (cm)")] }; },
      "1-yellow-2": () => { const [l, w, h] = d3(1, 9), F = [l * w, l * h, w * h].sort(() => R() - 0.5); return { q: `A cuboid has faces of area ${F[0]} cm², ${F[1]} cm² and ${F[2]} cm². Find its surface area.`, a: `${SAD4(l, w, h)} cm²`, parts: [N(SAD4(l, w, h), "Surface area (cm²)")] }; },
      "1-red-0": () => { const [l, w, h] = d3(2, 10); return { q: `A cuboid is ${l} cm long and ${w} cm wide. Its surface area is ${SAD4(l, w, h)} cm². How high is it?`, a: `${h} cm`, parts: [N(h, "Height (cm)")] }; },
      "1-red-1": () => { const [l, w, h] = d3(2, 9), F = [l * w, l * h, w * h].sort(() => R() - 0.5); if (new Set(F).size < 3) return null; return { q: `A cuboid has faces of area ${F[0]} cm², ${F[1]} cm² and ${F[2]} cm². How long is its longest edge?`, a: `${Math.max(l, w, h)} cm`, parts: [N(Math.max(l, w, h), "Longest edge (cm)")] }; },
      "1-red-2": () => { const a = int(2, 9), k = pick([2, 3, 4]), v = 2 * a * a + 4 * k * a * a; return { q: `A cuboid has a square base. Its height is ${k} times the base edge, and its surface area is ${v} cm². How long is the base edge?`, a: `${a} cm`, parts: [N(a, "Base edge (cm)")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 1, t: "Top: length × width.", look: [/top/] }, "0-green-1": { how: 1, t: "Front: length × height.", look: [/front/] }, "0-green-2": { how: 1, t: "Three different faces, add, double.", look: [/surface/] },
    "0-yellow-0": { how: 2, t: "6 × edge × edge.", look: [/cube/] }, "0-yellow-1": { how: 1, t: "Two square faces and four rectangles.", look: [/surface/] }, "0-yellow-2": { how: 1, t: "2 × (lw + lh + wh).", look: [/surface/] },
    "0-red-0": { how: 1, t: "The same method works with decimals.", look: [/surface/] }, "0-red-1": { how: 1, t: "No lid: one of the top/bottom pair is missing.", look: [/no lid/] }, "0-red-2": { how: 1, t: "Change metres to centimetres first.", look: [/ m /] },
    "1-green-0": { how: 1, t: "Each labelled face has a partner: add and double.", look: [/surface/] }, "1-green-1": { how: 2, t: "Use one of the side faces: area ÷ length.", look: [/high/] }, "1-green-2": { how: 1, t: "Faces come in pairs.", look: [/faces/] },
    "1-yellow-0": { how: 0, t: "Divide by 6.", look: [/face/] }, "1-yellow-1": { how: 0, t: "÷ 6, then which number squares to it?", look: [/edge/] }, "1-yellow-2": { how: 1, t: "Add the three, then double.", look: [/surface/] },
    "1-red-0": { how: 1, t: "Take away top and bottom, then share the rest between the sides.", look: [/high/] }, "1-red-1": { how: 2, t: "Find three numbers that multiply in pairs to make the areas.", look: [/longest/] }, "1-red-2": { how: 1, t: "Write the surface area in terms of the edge a, then solve.", look: [/square base/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Surface area", intro: "A new question every time. Pick your level.",
  note: "Easy: a cuboid. Medium: a cube backwards. Hard: a missing dimension.",
  make(level) {
    const R = SEEDD4(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), l = int(5, 12), w = int(2, 4), h = int(1, 4) + (int(0, 1) ? 0 : 4);
    if (level === "easy") return { q: `Find the surface area of a ${l} cm by ${w} cm by ${h} cm cuboid (cm²).`, ans: SAD4(l, w, h), work: `2 × (${l * w} + ${l * h} + ${w * h}) = ${SAD4(l, w, h)} cm².` };
    if (level === "medium") { const a = int(2, 15); return { q: `A cube has a surface area of ${6 * a * a} cm². How long is each edge (cm)?`, ans: a, work: `${6 * a * a} ÷ 6 = ${a * a}, and ${a} × ${a} = ${a * a}: ${a} cm.` }; }
    return { q: `A cuboid is ${l} cm long and ${w} cm wide, with surface area ${SAD4(l, w, h)} cm². How high is it (cm)?`, ans: h, work: `${SAD4(l, w, h)} − 2 × ${l * w} = ${SAD4(l, w, h) - 2 * l * w}; the sides are ${2 * (l + w)}h, so h = ${h} cm.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1 and Bronze 3 use these diagrams.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }, { label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }] };

// ---------- Build it up: surface area of a cuboid ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDD4(Math.floor(Math.random() * 1e9)); const l = 4 + Math.floor(R() * 6), w = 2 + Math.floor(R() * 2), h = 1 + Math.floor(R() * 2) + (R() < 0.5 ? 3 : 0); return { l, w, h }; };
  const s1 = (M) => ({ kind: "num", ans: M.l * M.w, label: "Top (cm²)", why: () => `${M.l} × ${M.w}`, hint: "length × width" });
  const s2 = (M) => ({ kind: "num", ans: M.l * M.w + M.l * M.h + M.w * M.h, label: "Top + front + end (cm²)", why: () => `${M.l * M.w} + ${M.l * M.h} + ${M.w * M.h}`, hint: "the three different faces" });
  const s3 = (M) => ({ kind: "num", ans: SAD4(M.l, M.w, M.h), label: "Surface area (cm²)", why: () => `2 × ${M.l * M.w + M.l * M.h + M.w * M.h}`, hint: "each face has a partner" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Find the surface area of a ${M.l} cm by ${M.w} cm by ${M.h} cm cuboid.`, spec: CUBD4(M.l, M.w, M.h), steps: steps(M) }; } });
  return { 0: { title: "surface area of a cuboid", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("One face", "New: the top face.", (M) => [s1(M)]), card("Three faces", "New: one of each pair.", (M) => [s1(M), s2(M)]), card("All six", "New: double it.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
