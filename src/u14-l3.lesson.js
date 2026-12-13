// U14-L3 Nets of cuboids: lesson-specific interactive code
const SEEDD3 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const TEALD3 = "#0F9D8A", REDD3 = "#E5484D", INKD3 = "#23264A";
const CUBD3 = (l, w, h, o = {}) => SOLID({ ...CUBOID3(l, w, h), el2: [{ e: [0, 1], t: `${l} cm` }, { e: [1, 2], t: `${w} cm` }, { e: [0, 4], t: `${h} cm` }], ...o });
// a flat net with its three dimensions labelled once each (matches cubnet in draw14.py)
const NETD3 = (l, w, h, lid = "back", o = {}) => { const N = CUBNET3(l, w, h, lid), R = N.rects, F = R[2], B = R[1], Lf = R[3], u = o.unit === false ? (v) => `${v}` : (v) => `${v} cm`;
  const dims = o.dims === false ? [] : [lid === "front" ? { a: [B[0], B[1]], b: [B[2], B[1]], t: u(l) } : { a: [F[0], F[3]], b: [F[2], F[3]], t: u(l) }, { a: [F[2], F[1]], b: [F[2], F[3]], t: u(h) },
    lid === "left" ? { a: [R[4][2], R[4][1]], b: [R[4][2], R[4][3]], t: u(w) } : { a: [Lf[0], Lf[1]], b: [Lf[0], Lf[3]], t: u(w) }];
  return NET({ faces: N.faces, dims, ...(o.grid ? { grid: true, fop: 0.72 } : {}), ...(o.hl ? { hl: o.hl } : {}) }); };
const WAVED3 = (t, sp = 0.9) => 0.5 - 0.5 * Math.cos(t * sp);

// ---------- explorer: build a box ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const STEPS = [
    { k: "dims", t: "Three dimensions", how: "Use the + and − buttons to make a box 5 cm long, 3 cm wide and 2 cm high. Watch the net change as you do." },
    { k: "fold", t: "Fold it", how: "Unfold the box, then fold it back up with the slider. Which faces of the net are the same size?" },
    { k: "read", t: "Read the net", how: "Here's a net on 1 cm squared paper, with no labels. Count the squares: what are the three dimensions of the box it makes? (Any order.)" },
    { k: "lid", t: "Move the lid", how: "The lid can go in other places. Move it, then fold the net up each time. Find two other places that work." },
  ];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1.1fr) minmax(0,.85fr);gap:14px;align-items:start">
    <div><div data-flat style="background:#fff;border-radius:16px;aspect-ratio:1.15/1"></div><div data-ask style="display:none;margin-top:6px;font-size:15px"></div></div>
    <div><div data-solid style="background:#fff;border-radius:16px;touch-action:none;cursor:grab;aspect-ratio:1.15/1"></div>
      <div style="display:flex;gap:8px;align-items:center;margin-top:6px"><span style="font-weight:800">Fold</span><input data-t type="range" min="0" max="100" value="100" style="flex:1;min-width:60px"><button type="button" data-b="up" style="white-space:nowrap">Fold up</button><button type="button" data-b="flat">Unfold</button></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), flat = q("[data-flat]"), sol = q("[data-solid]"), slider = q("[data-t]");
  let D = { l: 4, w: 2, h: 3 }, lid = "back", t = 1, az = -30, el = 30, step = 0, done = false, freeMode = false, fb = "", hide = false, lidsDone = new Set(), anim = null, drag = null;
  const K = () => (freeMode ? "free" : STEPS[step].k);
  function drawFlat() { flat.innerHTML = graph(NETD3(D.l, D.w, D.h, lid, hide ? { dims: false, grid: true } : {}), 300); }
  function drawSolid() { const N = CUBNET3(D.l, D.w, D.h, lid), sh = NETFOLD3(N.net, t), m = Math.max(2 * D.h + D.l, 2 * D.w + 2 * D.h, D.l + 2 * D.h);
    sol.innerHTML = EXTRA_GRAPHS.solid({ ...sh, paint: true, auto: true, fc: { 5: "#3E7BFA" }, az, el, k: (230 / m) * (1 + 0.6 * t), aspect: 1.15 }, 300); }
  function ctl() {
    const top = q("[data-ctl]"), canDims = K() === "dims" || K() === "free", canLid = K() === "lid" || K() === "free";
    const step3 = (k, n) => `<span style="display:inline-flex;align-items:center;gap:4px;margin-right:6px"><b>${n}</b><button type="button" data-d="${k}-" ${canDims ? "" : "disabled"}>−</button><span style="min-width:2.6em;text-align:center;font-weight:900">${hide ? "?" : D[k] + " cm"}</span><button type="button" data-d="${k}+" ${canDims ? "" : "disabled"}>+</button></span>`;
    top.innerHTML = step3("l", "Length") + step3("w", "Width") + step3("h", "Height") + (canLid ? `<span style="font-weight:800;margin-left:6px">Lid on the</span><select data-lid style="font-size:15px;padding:3px 6px;border-radius:8px">${["back", "front", "left", "right"].map((x) => `<option${x === lid ? " selected" : ""}>${x}</option>`).join("")}</select>` : "");
    top.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { const k = b.dataset.d[0], up = b.dataset.d[1] === "+"; D[k] = Math.max(1, Math.min(8, D[k] + (up ? 1 : -1))); check(); render(); }));
    const s = top.querySelector("[data-lid]"); if (s) s.onchange = () => { lid = s.value; setFlatAnd(0); };
  }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Make any box, move the lid and fold it. Can you make a cube? A box twice as long as it is wide?" : STEPS[step].how;
    const ask = q("[data-ask]"); if (K() === "read" && !done) { if (!ask.dataset.on) { ask.dataset.on = 1; ask.style.display = ""; ask.innerHTML = `Dimensions: <input data-a="0" type="number" style="width:3.5em"> by <input data-a="1" type="number" style="width:3.5em"> by <input data-a="2" type="number" style="width:3.5em"> cm <button type="button" data-b="chk">Check</button>`; ask.querySelector('[data-b="chk"]').onclick = chk; } }
    else { ask.style.display = "none"; ask.dataset.on = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
  }
  function check() { const full = t > 0.98;
    if (K() === "dims") { if (D.l === 5 && D.w === 3 && D.h === 2) { done = true; fb = "✓ 5 by 3 by 2. Its net has two 5 by 3 rectangles (top and bottom), two 5 by 2 (front and back) and two 3 by 2 (the ends)."; } else fb = `${D.l} by ${D.w} by ${D.h}: keep going.`; }
    if (K() === "fold") { if (full && t0seen) { done = true; fb = "✓ Each face folds onto the one of the same size opposite it: the net has 3 matching pairs. Edges that meet are the same length."; } else if (!full) fb = "Now fold it back up."; }
    if (K() === "lid" && full) { lidsDone.add(lid); const n = [...lidsDone].filter((x) => x !== "back").length; if (n >= 2) { done = true; fb = `✓ The lid works on the ${[...lidsDone].join(", ")}: it can join any face that has an edge as long as the lid's.`; } else fb = n ? `✓ The ${lid} works too. Find one more.` : "Move the lid with the menu above."; }
    if (K() === "free" && full) fb = D.l === D.w && D.w === D.h ? "That's a cube: all six faces are squares." : ""; }
  let t0seen = false;
  function chk() { const v = [0, 1, 2].map((i) => parseFloat(q(`[data-a="${i}"]`).value)).sort((a, b) => a - b), want = [D.l, D.w, D.h].sort((a, b) => a - b);
    if (v.every((x, i) => x === want[i])) { done = true; hide = false; fb = `✓ ${D.l} by ${D.w} by ${D.h}. The base in the middle gives two dimensions; the faces folding up from it give the height.`; } else fb = "Not quite: count the squares along the base, then across one of the faces folding up from it."; render(); }
  function render() { ctl(); drawFlat(); drawSolid(); panel(); }
  const setT = (v) => { t = v; slider.value = Math.round(v * 100); if (t < 0.02) t0seen = true; drawSolid(); check(); panel(); };
  const go = (to) => { if (anim) cancelAnimationFrame(anim); const a = t, s0 = performance.now(); const f = (now) => { const u = Math.min(1, (now - s0) / 900); setT(a + (to - a) * u); if (u < 1) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); };
  const setFlatAnd = (v) => { t = v; slider.value = Math.round(v * 100); fb = K() === "lid" ? "Now fold it up." : fb; render(); };
  slider.oninput = () => { if (anim) cancelAnimationFrame(anim); setT(+slider.value / 100); };
  q('[data-b="up"]').onclick = () => go(1); q('[data-b="flat"]').onclick = () => go(0);
  sol.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, az, el }; sol.setPointerCapture(e.pointerId); });
  sol.addEventListener("pointermove", (e) => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.6; el = Math.max(-85, Math.min(85, drag.el + (e.clientY - drag.y) * 0.5)); drawSolid(); });
  const up = () => (drag = null); sol.addEventListener("pointerup", up); sol.addEventListener("pointercancel", up);
  const load = () => { const k = STEPS[step].k; done = false; fb = ""; hide = false; lid = "back"; az = -30; el = 30;
    if (k === "dims") { D = { l: 4, w: 2, h: 3 }; t = 1; } if (k === "fold") { D = { l: 5, w: 3, h: 2 }; t = 1; t0seen = false; } if (k === "read") { D = { l: 6, w: 2, h: 1 }; hide = true; t = 0; } if (k === "lid") { D = { l: 4, w: 3, h: 2 }; t = 0; lidsDone = new Set(); }
    slider.value = Math.round(t * 100); };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; hide = false; fb = ""; } else load(); }
    if (k === "free") { freeMode = true; hide = false; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  "three-dimensional (3-d)": (t) => { const k = Math.floor(t / 1.2) % 3, E = [[0, 1], [1, 2], [1, 5]][k]; return { spec: SOLID({ ...CUBOID3(5, 3, 2), az: -32 + 8 * Math.sin(t * 0.6), he: [E] }), cap: ["1: length", "2: width", "3: height"][k] }; },
  dimensions: (t) => { const l = 3 + Math.round(2 + 2 * Math.sin(t * 0.7)), w = 3, h = 2 + Math.round(1 + Math.sin(t * 0.5)); return { spec: CUBD3(l, w, h, { az: -32 }), cap: `${l} cm by ${w} cm by ${h} cm` }; },
  cuboid: (t) => ({ spec: SOLID({ ...CUBOID3(5, 3, 2), az: -40 + t * 25, el: 24 }), cap: "6 rectangular faces, in 3 matching pairs" }),
  net: (t) => { const N = CUBNET3(4, 3, 2); return { spec: SOLID({ ...NETFOLD3(N.net, WAVED3(t)), paint: true, auto: true, az: -30, el: 32, aspect: 1.15, k: 26 }), cap: "the cuboid opened out flat" }; },
  face: (t) => { const k = Math.floor(t / 0.9) % 6, N = CUBNET3(4, 3, 2); return { spec: NET({ faces: N.faces, hl: [k] }), cap: "each rectangle becomes one face" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  dims: (t) => { const k = Math.floor(t / 1.5) % 3, E = [[0, 1], [1, 2], [1, 5]][k]; return { spec: SOLID({ ...CUBOID3(5, 3, 2), el2: [{ e: [0, 1], t: "length" }, { e: [1, 2], t: "width" }, { e: [1, 5], t: "height" }], he: [E], az: -32 + 6 * Math.sin(t * 0.5) }), step: ["length", "width", "height"][k], cap: "three dimensions" }; },
  boxfold: (t) => { const lids = ["back", "front", "left", "right"], k = Math.floor(t / (2 * Math.PI / 0.8)) % 4, N = CUBNET3(4, 3, 2, lids[k]); return { spec: SOLID({ ...NETFOLD3(N.net, WAVED3(t, 0.8)), paint: true, auto: true, fc: { 5: "#3E7BFA" }, az: -30, el: 32, aspect: 1.15, k: 24 }), step: `lid on the ${lids[k]}`, cap: "fold it up: a cuboid" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDD3(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label });
    const dims3 = (lo = 1, hi = 9) => { const a = int(lo, hi); let b = int(lo, hi), c = int(lo, hi); if (R() < 0.75) { while (b === a) b = int(lo, hi); while (c === a || c === b) c = int(lo, hi); } else c = b; return [a, b, c]; };
    const sq = (l, w, h) => 2 * (l * w + l * h + w * h);
    const G = {
      "0-green-0": () => { const [l, w, h] = dims3(2, 9), k = int(0, 2), nm = ["length", "width", "height"][k], v = [l, w, h][k]; if (new Set([l, w, h]).size < 3) return null; return { q: `Use the diagram. What is the ${nm} of the cuboid?`, a: `${v} cm`, parts: [N(v, `${nm[0].toUpperCase() + nm.slice(1)} (cm)`)], graph: CUBD3(l, w, h) }; },
      "0-green-1": () => { const [l, w, h] = dims3(2, 9), [a, b] = pick([[l, w], [l, h], [w, h]]), v = [[l, w], [l, h], [w, h], [w, l], [h, l], [h, w]].filter(([x, y]) => x === a && y === b).length * (a === b ? 1 : 1);
        const cnt = [[l, w], [l, h], [w, h]].filter(([x, y]) => (x === a && y === b) || (x === b && y === a)).length * 2; return { q: `Use the diagram. How many faces measure ${a} cm by ${b} cm?`, a: `${cnt}`, parts: [N(cnt, "Faces")], graph: CUBD3(l, w, h) }; },
      "0-green-2": () => { const [l, w, h] = dims3(2, 9), x = pick([l, w, h]), cnt = 4 * [l, w, h].filter((y) => y === x).length; return { q: `Use the diagram. How many of the cuboid's edges are ${x} cm long?`, a: `${cnt}`, parts: [N(cnt, "Edges")], graph: CUBD3(l, w, h) }; },
      "0-yellow-0": () => { const [l, w, h] = dims3(2, 12), [a, b] = pick([[l, w], [l, h], [w, h]]), cnt = [[l, w], [l, h], [w, h]].filter(([x, y]) => (x === a && y === b) || (x === b && y === a)).length * 2; return { q: `A cuboid is ${l} cm long, ${w} cm wide and ${h} cm high. How many of its faces measure ${a} cm by ${b} cm?`, a: `${cnt}`, parts: [N(cnt, "Faces")] }; },
      "0-yellow-1": () => { const [l, w, h] = dims3(2, 12), x = pick([l, w, h]), cnt = 4 * [l, w, h].filter((y) => y === x).length; return { q: `A cuboid is ${l} cm by ${w} cm by ${h} cm. How many of its edges are ${x} cm long?`, a: `${cnt}`, parts: [N(cnt, "Edges")] }; },
      "0-yellow-2": () => { const [l, w, h] = dims3(1, 10), cnt = [[l, w], [l, h], [w, h]].filter(([x, y]) => x === y).length * 2; return { q: `A cuboid is ${l} cm by ${w} cm by ${h} cm. How many of its faces are squares?`, a: `${cnt}`, parts: [N(cnt, "Square faces")] }; },
      "0-red-0": () => { const [l, w, h] = dims3(1, 15); return { q: `A cuboid is ${l} cm by ${w} cm by ${h} cm. Find the total length of its edges.`, a: `${4 * (l + w + h)} cm`, parts: [N(4 * (l + w + h), "Total (cm)")] }; },
      "0-red-1": () => { const [l, w, h] = dims3(2, 15); return { q: `The edges of a cuboid add up to ${4 * (l + w + h)} cm. It is ${l} cm long and ${w} cm wide. How high is it?`, a: `${h} cm`, parts: [N(h, "Height (cm)")] }; },
      "0-red-2": () => { const [l, w, h] = dims3(2, 12); if (new Set([l, w, h]).size < 3) return null; return { q: `A cuboid has faces ${l} cm by ${w} cm and ${w} cm by ${h} cm. Find the area of one of its other faces.`, a: `${l * h} cm²`, parts: [N(l * h, "Area (cm²)")] }; },
      "1-green-0": () => { const [l, w, h] = dims3(2, 6), [a, b] = pick([[l, w], [l, h], [w, h]]), cnt = [[l, w], [l, h], [w, h]].filter(([x, y]) => (x === a && y === b) || (x === b && y === a)).length * 2; return { q: `Use the diagram. How many rectangles in the net measure ${a} cm by ${b} cm?`, a: `${cnt}`, parts: [N(cnt, "Rectangles")], graph: NETD3(l, w, h) }; },
      "1-green-1": () => { const [l, w, h] = dims3(2, 6); return { q: "Use the diagram. What is the height of the cuboid the net makes?", a: `${h} cm`, parts: [N(h, "Height (cm)")], graph: NETD3(l, w, h) }; },
      "1-green-2": () => { const [l, w, h] = dims3(1, 6); return { q: "Use the diagram. How wide is the net, from side to side?", a: `${2 * h + l} cm`, parts: [N(2 * h + l, "Width (cm)")], graph: NETD3(l, w, h) }; },
      "1-yellow-0": () => { const [l, w, h] = dims3(1, 9), [a, b] = pick([[l, w], [l, h], [w, h]]), cnt = [[l, w], [l, h], [w, h]].filter(([x, y]) => (x === a && y === b) || (x === b && y === a)).length * 2;
        return { q: `A net of a cuboid ${l} cm by ${w} cm by ${h} cm is drawn. How many of its rectangles measure ${a} cm by ${b} cm?`, a: `${cnt}`, parts: [N(cnt, "Rectangles")] }; },
      "1-yellow-1": () => { const [l, w, h] = dims3(1, 6); return { q: `A net of a cuboid ${l} cm by ${w} cm by ${h} cm is drawn on 1 cm squared paper. How many squares does the net cover?`, a: `${sq(l, w, h)}`, parts: [N(sq(l, w, h), "Squares")] }; },
      "1-yellow-2": () => { const a = int(2, 9); let b = int(1, 9); while (b === a) b = int(1, 9); return { q: `A net of a cuboid has two ${a} cm by ${a} cm squares and four ${a} cm by ${b} cm rectangles. What is the height of the cuboid, if a square is its base?`, a: `${b} cm`, parts: [N(b, "Height (cm)")] }; },
      "1-red-0": () => { const [l, w, h] = dims3(2, 12); return { q: `A cuboid is ${l} cm long, ${w} cm wide and ${h} cm high. Its net is a cross: the base in the middle, the sides either side, and the lid on the back. How wide is the net (side + base + side)?`, a: `${2 * h + l} cm`, parts: [N(2 * h + l, "Width (cm)")] }; },
      "1-red-1": () => { const [l, w, h] = dims3(2, 12); return { q: `A cuboid is ${l} cm long, ${w} cm wide and ${h} cm high. Its net is a cross with the lid on the back. How long is the net, from the top of the lid to the bottom of the front?`, a: `${2 * w + 2 * h} cm`, parts: [N(2 * w + 2 * h, "Length (cm)")] }; },
      "1-red-2": () => { const [l, w, h] = dims3(2, 10); return { q: `A net of a cuboid ${l} cm by ${w} cm by ${h} cm is drawn on 1 cm squared paper. How many squares does it cover?`, a: `${sq(l, w, h)}`, parts: [N(sq(l, w, h), "Squares")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Length along the front, width going back, height going up.", look: [/length|width|height/] }, "0-green-1": { how: 1, t: "Opposite faces match: they come in pairs.", look: [/faces/] },
    "0-green-2": { how: 2, t: "Each dimension is the length of 4 edges.", look: [/edges/] }, "0-yellow-0": { how: 1, t: "Top and bottom, front and back, the two ends: two of each.", look: [/faces/] },
    "0-yellow-1": { how: 2, t: "4 edges of each dimension.", look: [/edges/] }, "0-yellow-2": { how: 1, t: "A face is a square if its two dimensions are equal.", look: [/squares/] },
    "0-red-0": { how: 2, t: "4 × length + 4 × width + 4 × height.", look: [/total/] }, "0-red-1": { how: 2, t: "Divide by 4, then take away the length and width.", look: [/add up/] },
    "0-red-2": { how: 1, t: "Find the three dimensions from the two faces.", look: [/faces/] }, "1-green-0": { how: 0, t: "6 rectangles, two of each size.", look: [/rectangles/] },
    "1-green-1": { how: 0, t: "The faces folding up from the base show the height.", look: [/height/] }, "1-green-2": { how: 2, t: "Side + base + side.", look: [/wide/] },
    "1-yellow-0": { how: 0, t: "Two of each size.", look: [/rectangles/] }, "1-yellow-1": { how: 1, t: "Add up the areas of all 6 rectangles.", look: [/squares/] },
    "1-yellow-2": { how: 0, t: "The rectangles fold up from the square base: their other side is the height.", look: [/height/] }, "1-red-0": { how: 2, t: "Height + length + height.", look: [/wide/] },
    "1-red-1": { how: 2, t: "Lid (width) + back (height) + base (width) + front (height).", look: [/long/] }, "1-red-2": { how: 1, t: "2 × (lw + lh + wh).", look: [/squares/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Nets of cuboids", intro: "A new question every time. Pick your level.",
  note: "Easy: edges. Medium: squares in a net. Hard: dimensions from face areas.",
  make(level) {
    const R = SEEDD3(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), l = int(4, 9), w = int(2, 3), h = int(1, 2) === 1 ? 1 : int(4, 7);
    if (level === "easy") return { q: `A cuboid is ${l} cm by ${w} cm by ${h} cm. Find the total length of its edges (cm).`, ans: 4 * (l + w + h), work: `4 × ${l} + 4 × ${w} + 4 × ${h} = ${4 * (l + w + h)} cm.` };
    if (level === "medium") return { q: `How many squares of 1 cm squared paper does a net of a ${l} by ${w} by ${h} cuboid cover?`, ans: 2 * (l * w + l * h + w * h), work: `2 × (${l * w} + ${l * h} + ${w * h}) = ${2 * (l * w + l * h + w * h)}.` };
    return { q: `A cuboid has faces of area ${l * w} cm², ${l * h} cm² and ${w * h} cm². How long is its longest edge (cm)?`, ans: Math.max(l, w, h), work: `Find three numbers whose products in pairs are ${l * w}, ${l * h} and ${w * h}: ${l}, ${w} and ${h}. Longest: ${Math.max(l, w, h)} cm.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1, Bronze 3, Silver 1 and Silver 4 use these diagrams.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }, { label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }, { label: "Silver 1", spec: L.tiered.silver[0][3].graph }, { label: "Silver 4", spec: L.tiered.silver[3][3].graph }] };

// ---------- Build it up: the total length of the edges ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDD3(Math.floor(Math.random() * 1e9)); return { l: 4 + Math.floor(R() * 6), w: 2 + Math.floor(R() * 3), h: 1 + Math.floor(R() * 3) }; };
  const s1 = (M) => ({ kind: "num", ans: 4 * M.l, label: "The 4 length edges (cm)", why: () => `4 × ${M.l}`, hint: "4 edges are the length" });
  const s2 = (M) => ({ kind: "num", ans: 4 * M.w + 4 * M.h, label: "The width and height edges (cm)", why: () => `4 × ${M.w} + 4 × ${M.h}`, hint: "4 of each" });
  const s3 = (M) => ({ kind: "num", ans: 4 * (M.l + M.w + M.h), label: "Total (cm)", why: () => `${4 * M.l} + ${4 * M.w + 4 * M.h}`, hint: "add them" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A cuboid is ${M.l} cm by ${M.w} cm by ${M.h} cm. Find the total length of its edges.`, spec: CUBD3(M.l, M.w, M.h), steps: steps(M) }; } });
  return { 0: { title: "the total length of the edges", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Length edges", "New: the 4 length edges.", (M) => [s1(M)]), card("The rest", "New: the width and height edges.", (M) => [s1(M), s2(M)]), card("Total", "New: add them up.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
