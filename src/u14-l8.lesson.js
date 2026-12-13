// U14-L8 Cylinders: lesson-specific interactive code
const SEEDD8 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const PI8 = Math.PI, R1D8 = (x) => Math.round(x * 10 + 1e-9) / 10, R2D8 = (x) => Math.round(x * 100 + 1e-9) / 100;
// a π answer to 1 d.p., also accepting 2 d.p. and the π = 3.14 versions
const PIND8 = (k, label) => ({ t: "num", v: R1D8(k * PI8), alt: [R2D8(k * PI8), R1D8(k * 3.14), R2D8(k * 3.14)], label });
// a cylinder's net, flat: rectangle 2πr by h, circles touching its top and bottom edges near the left (as cylnet in draw14.py)
const CYLNETD8 = (r, h, o = {}) => { const C = 2 * PI8 * r, cx = 1.2 * r, circ = (cy) => [...Array(48).keys()].map((k) => [cx + r * Math.cos((2 * PI8 * k) / 48), cy + r * Math.sin((2 * PI8 * k) / 48)]);
  const d = { faces: [{ p: [[0, 0], [C, 0], [C, h], [0, h]] }, { p: circ(-r) }, { p: circ(h + r) }], fc: { 1: "#9DBDFC", 2: "#9DBDFC" }, aspect: o.aspect || 1.2 };
  if (o.labs !== false) { d.dims = [{ a: [0, 0], b: [0, h], t: `${h} cm` }]; d.labs = [o.circ || `2πr = ${R1D8(C)} cm`, "", ""]; d.em = [{ a: [cx, -r], b: [cx + r, -r], t: `${r} cm`, c: "#E5484D", side: -1 }]; }
  if (o.labsIn) d.labs = o.labsIn; return NET(d); };
const CYLD8 = (r, h, rl = true) => ({ solid: { cyl: { r, h }, rl: rl ? `${r} cm` : undefined, hl: rl ? `${h} cm` : undefined } });
// an n-sided prism (n = 48 looks like a cylinder) rolled up by t, see-through, the strip's seams hidden when nearly flat
const ROLLD8 = (n, r, h, t, o = {}) => { const poly = REGPOLY3(n, r, -PI8 / 2 - PI8 / n), N = PRISMNET3(poly, h, n - 1), m = Math.max(n * 2 * r * Math.sin(PI8 / n) + 2 * r, h + 4 * r);
  return SOLID({ ...NETFOLD3(N.net, t), paint: true, smooth: 0.97, groups: [...Array(n).fill(0), 1, 2], fc: { [n]: "#3E7BFA", [n + 1]: "#3E7BFA" }, az: o.az != null ? o.az : -30, el: o.el != null ? o.el : 28, aspect: 1.15, k: (190 / m) * (1 + 0.9 * t) }); };
const WAVED8 = (t, sp = 0.9) => 0.5 - 0.5 * Math.cos(t * sp);

// ---------- explorer: unroll a cylinder ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const STEPS = [
    { k: "sides", t: "More and more sides", how: "This is a hexagonal prism. Drag the sides slider to give its cross-section more and more sides. What does it turn into?" },
    { k: "unroll", t: "Unroll it", how: "Now unroll the cylinder with the Fold slider. What shape does the curved surface make?" },
    { k: "rect", t: "The rectangle", how: "The cylinder has radius 2 cm and height 5 cm. How long is the rectangle (it wraps once round the circle)? What is its area? Give both to 1 d.p." },
    { k: "total", t: "The surface area", how: "Now find the whole surface area: the rectangle and the two circles. Give it to 1 d.p." },
  ];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl></div>
    <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr) minmax(0,.9fr);gap:14px;align-items:start">
    <div><div data-flat style="background:#fff;border-radius:16px;aspect-ratio:1.1/1"></div><div data-read style="margin-top:6px;font-size:15px"></div></div>
    <div><div data-solid style="background:#fff;border-radius:16px;touch-action:none;cursor:grab;aspect-ratio:1.15/1"></div>
      <div style="display:flex;gap:8px;align-items:center;margin-top:6px"><span style="font-weight:800">Fold</span><input data-t type="range" min="0" max="100" value="100" style="flex:1;min-width:60px"><button type="button" data-b="up" style="white-space:nowrap">Roll up</button><button type="button" data-b="flat">Unroll</button></div>
      <div data-ask style="display:none;margin-top:6px;font-size:15px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), flat = q("[data-flat]"), sol = q("[data-solid]"), slider = q("[data-t]");
  let n = 6, r = 2, h = 5, t = 1, az = -30, el = 28, step = 0, done = false, freeMode = false, fb = "", anim = null, drag = null;
  const K = () => (freeMode ? "free" : STEPS[step].k);
  function drawFlat() { if (n >= 40) { flat.innerHTML = graph(CYLNETD8(r, h, { aspect: 1.1, circ: K() === "rect" && !done ? "? cm" : undefined }), 300); return; }
    const poly = REGPOLY3(n, r, -PI8 / 2 - PI8 / n), N = PRISMNET3(poly, h, n - 1); flat.innerHTML = graph(NET({ faces: N.faces, fc: { [n]: "#9DBDFC", [n + 1]: "#9DBDFC" }, aspect: 1.1 }), 300); }
  function drawSolid() { sol.innerHTML = graph(ROLLD8(n, r, h, t, { az, el }), 300); }
  function read() { const ends = 2 * PI8 * r * r, side = 2 * PI8 * r * h;
    q("[data-read]").innerHTML = K() === "sides" ? `<b>${n}</b> sides${n >= 40 ? " (looks like a circle)" : ""}` : (K() === "rect" || K() === "total") && !done ? `radius ${r} cm, height ${h} cm` :
      `Ends: 2 × π × ${r}² = ${R1D8(ends)} · curved: 2 × π × ${r} × ${h} = ${R1D8(side)}<br>Surface area = <b style="font-size:18px">${R1D8(ends + side)} cm²</b> (${2 * r * r + 2 * r * h}π)`; }
  function ctl() { const top = q("[data-ctl]"); let hh = `<b>${n >= 40 ? "Cylinder" : n + "-sided prism"}</b>`;
    if (K() === "sides") hh += `<span style="margin-left:10px;font-weight:800">Sides</span><input data-n type="range" min="3" max="48" value="${n}" style="width:220px">`;
    if (K() === "free") hh += ["r", "h"].map((k) => `<span style="margin-left:10px;font-weight:800">${k === "r" ? "Radius" : "Height"}</span><button type="button" data-d="${k}-">−</button><b style="display:inline-block;min-width:3em;text-align:center">${k === "r" ? r : h} cm</b><button type="button" data-d="${k}+">+</button>`).join("");
    top.innerHTML = hh; const ns = top.querySelector("[data-n]"); if (ns) ns.oninput = () => { n = +ns.value; top.querySelector("b").textContent = n >= 40 ? "Cylinder" : n + "-sided prism"; drawFlat(); drawSolid(); check(); panel(); read(); };
    top.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { const k = b.dataset.d[0], up = b.dataset.d[1] === "+"; if (k === "r") r = Math.max(1, Math.min(6, r + (up ? 1 : -1))); else h = Math.max(1, Math.min(12, h + (up ? 1 : -1))); render(); })); }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Change the radius and height. Which grows faster when you double the radius: the ends or the curved surface?" : STEPS[step].how;
    const ask = q("[data-ask]"), k2 = K(); if ((k2 === "rect" || k2 === "total") && !done) { if (ask.dataset.k !== k2) { ask.dataset.k = k2; ask.style.display = "";
        ask.innerHTML = k2 === "rect" ? `Length <input data-a="c" type="number" step="0.1" style="width:4.5em"> cm · area <input data-a="a" type="number" step="0.1" style="width:5em"> cm² <button type="button" data-b="chk">Check</button>` : `Surface area <input data-a="s" type="number" step="0.1" style="width:5em"> cm² <button type="button" data-b="chk">Check</button>`;
        ask.querySelector('[data-b="chk"]').onclick = chk; } } else { ask.style.display = "none"; ask.dataset.k = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
  }
  function check() { if (K() === "sides" && n >= 40 && !done) { done = true; fb = "✓ It looks like a cylinder. Every slice is the same circle, like a prism, but its side is curved, not flat. A prism's faces must all be flat, so <b>a cylinder isn't a prism</b>."; }
    if (K() === "unroll" && t < 0.02 && !done) { done = true; fb = "✓ The curved surface unrolls into a <b>rectangle</b>. Its width is the height; its length goes once round the circle: the circumference, 2πr."; } }
  const near = (x, y) => Math.abs(x - y) <= 0.15;
  function chk() { const v = (k) => parseFloat(q(`[data-a="${k}"]`).value);
    if (K() === "rect") { const C = 2 * PI8 * r, ok = near(v("c"), C) && near(v("a"), C * h); fb = ok ? `✓ Length 2 × π × 2 = 12.6 cm; area 12.6 × 5 = 62.8 cm². That's the <b>curved surface area</b>: 2πrh.` : near(v("c"), PI8 * r) ? "That's πr. The circumference is 2πr (or πd)." : near(v("c"), C) ? "The length is right. Area = length × width (the height)." : "The length is the circumference: 2 × π × radius."; done = ok; }
    if (K() === "total") { const S = 2 * PI8 * r * r + 2 * PI8 * r * h, ok = near(v("s"), S); fb = ok ? `✓ 2 × π × 2² + 62.8 = 25.1 + 62.8 = <b>88.0 cm²</b> (exactly 28π).` : near(v("s"), PI8 * r * r + 2 * PI8 * r * h) ? "That's only one circle: there are two ends." : near(v("s"), 2 * PI8 * r * h) ? "That's just the rectangle: add the two circles." : "Two circles (πr² each) + the rectangle."; done = ok; }
    render(); }
  function render() { ctl(); drawFlat(); drawSolid(); check(); panel(); read(); }
  const setT = (v) => { t = v; slider.value = Math.round(v * 100); drawSolid(); check(); panel(); };
  const go = (to) => { if (anim) cancelAnimationFrame(anim); const a = t, s0 = performance.now(); const f = (now) => { const u = Math.min(1, (now - s0) / 1100); setT(a + (to - a) * u); if (u < 1) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); };
  slider.oninput = () => { if (anim) cancelAnimationFrame(anim); setT(+slider.value / 100); };
  q('[data-b="up"]').onclick = () => go(1); q('[data-b="flat"]').onclick = () => go(0);
  sol.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, az, el }; sol.setPointerCapture(e.pointerId); });
  sol.addEventListener("pointermove", (e) => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.6; el = Math.max(-85, Math.min(85, drag.el + (e.clientY - drag.y) * 0.5)); drawSolid(); });
  const up = () => (drag = null); sol.addEventListener("pointerup", up); sol.addEventListener("pointercancel", up);
  const load = () => { const k = STEPS[step].k; done = false; fb = ""; r = 2; h = 5; az = -30; el = 28; n = k === "sides" ? 6 : 48; t = k === "rect" || k === "total" ? 0.15 : 1; slider.value = Math.round(t * 100); };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; fb = ""; n = 48; } else load(); }
    if (k === "free") { freeMode = true; fb = ""; n = 48; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  cylinder: (t) => ({ spec: ROLLD8(48, 2, 4, 1, { az: -30 + t * 25, el: 28 }), cap: "two circular ends and a curved surface" }),
  prism: (t) => { const n = Math.min(48, 3 + Math.floor((t * 4) % 46)); return { spec: ROLLD8(n, 2, 4, 1, { az: -30 }), cap: `${n} sides${n >= 40 ? ": nearly a cylinder, but not a prism" : ": a prism"}` }; },
  "cross-section": (t) => { const y = 0.3 + 3.4 * WAVED8(t), c = REGPOLY3(48, 2, -PI8 / 2 - PI8 / 48); return { spec: SOLID({ ...PRISM3(c, 4), hf: [0], smooth: 0.97, extra: [{ p: c.map(([x, z]) => [x, y, z]), fill: "#E5484D", op: 0.6 }], az: -35, el: 24 }), cap: "every slice is the same circle" }; },
  net: (t) => ({ spec: ROLLD8(48, 2, 4, WAVED8(t)), cap: "2 circles + a rectangle" }),
  "surface area": (t) => { const k = Math.floor(t / 1.4) % 3, labs = [["", "πr²", "πr²"], ["2πr × h", "", ""], ["2πrh", "πr²", "πr²"]][k]; return { spec: CYLNETD8(2, 4, { labs: false, labsIn: labs }), cap: ["2 circles: 2πr²", "the rectangle: 2πrh", "SA = 2πr² + 2πrh"][k] }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  roll: (t) => ({ spec: ROLLD8(48, 2, 5, WAVED8(t, 0.8)), step: "unroll it", cap: "2 circles + a rectangle 2πr by h" }),
  csa: (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: CYLNETD8(3, 6, { labs: false, labsIn: k ? ["2πrh", "πr²", "πr²"] : ["", "πr²", "πr²"] }), step: k ? "+ the rectangle" : "the two ends", cap: k ? "2πr² + 2πrh" : "2πr²" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDD8(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label }), YN = (yes, l = "Prism?") => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: l });
    const rh = () => { const r = int(1, 9); let h = int(2, 15); while (h === r) h = int(2, 15); return [r, h]; };
    const G = {
      "0-green-0": () => { const [r, h] = rh(); return { q: "Use the diagram. How wide is the rectangle in the net?", a: `${h} cm`, parts: [N(h, "Width (cm)")], graph: CYLNETD8(r, h, { circ: "length ?" }) }; },
      "0-green-1": () => { const [r, h] = rh(); return { q: "Use the diagram. How long is the rectangle in the net, to 1 d.p.?", a: `${R1D8(2 * PI8 * r)} cm`, parts: [PIND8(2 * r, "Length (cm)")], graph: CYLNETD8(r, h, { circ: "length ?" }) }; },
      "0-green-2": () => { const [r, h] = rh(); return { q: "Use the diagram. Find the area of one circle, to 1 d.p.", a: `${R1D8(PI8 * r * r)} cm²`, parts: [PIND8(r * r, "Area (cm²)")], graph: CYLNETD8(r, h, { circ: "length ?" }) }; },
      "0-yellow-0": () => { const [nm, yes] = pick([["a cylinder", false], ["a cube", true], ["a cone", false], ["a hexagonal prism", true], ["a triangular prism", true], ["a sphere", false], ["a cuboid", true]]); return { q: `Is ${nm} a prism?`, a: yes ? "Yes" : "No", parts: [YN(yes)] }; },
      "0-yellow-1": () => { const [r, h] = rh(); return { q: `A cylinder has radius ${r} cm and height ${h} cm. How long is the rectangle in its net, to 1 d.p.?`, a: `${R1D8(2 * PI8 * r)} cm`, parts: [PIND8(2 * r, "Length (cm)")] }; },
      "0-yellow-2": () => { const d = int(2, 20), h = int(2, 15); return { q: `A cylinder has diameter ${d} cm and height ${h} cm. How long is the rectangle in its net, to 1 d.p.?`, a: `${R1D8(PI8 * d)} cm`, parts: [PIND8(d, "Length (cm)")] }; },
      "0-red-0": () => { const d = 2 * int(1, 9), h = int(2, 15); return { q: `A cylinder has diameter ${d} cm and height ${h} cm. Find the area of the rectangle in its net, to 1 d.p.`, a: `${R1D8(PI8 * d * h)} cm²`, parts: [PIND8(d * h, "Area (cm²)")] }; },
      "0-red-1": () => { const r = int(2, 12), C = R1D8(2 * PI8 * r); return { q: `The rectangle in a cylinder's net is ${C} cm long. What is the radius, to the nearest cm?`, a: `${r} cm`, parts: [N(r, "Radius (cm)")] }; },
      "0-red-2": () => { const [r, h] = rh(); return { q: `A label covers the curved surface of a tin with radius ${r} cm and height ${h} cm. Find the area of the label, to 1 d.p.`, a: `${R1D8(2 * PI8 * r * h)} cm²`, parts: [PIND8(2 * r * h, "Area (cm²)")] }; },
      "1-green-0": () => { const [r, h] = rh(); return { q: "Use the diagram. Find the area of one end, to 1 d.p.", a: `${R1D8(PI8 * r * r)} cm²`, parts: [PIND8(r * r, "Area (cm²)")], graph: CYLD8(r, h) }; },
      "1-green-1": () => { const [r, h] = rh(); return { q: "Use the diagram. Find the curved surface area, to 1 d.p.", a: `${R1D8(2 * PI8 * r * h)} cm²`, parts: [PIND8(2 * r * h, "Area (cm²)")], graph: CYLD8(r, h) }; },
      "1-green-2": () => { const [r, h] = rh(); return { q: "Use the diagram. Find the total surface area, to 1 d.p.", a: `${R1D8(PI8 * (2 * r * r + 2 * r * h))} cm²`, parts: [PIND8(2 * r * r + 2 * r * h, "Surface area (cm²)")], graph: CYLD8(r, h) }; },
      "1-yellow-0": () => { const [r, h] = rh(), k = 2 * r * r + 2 * r * h; return { q: `A cylinder has radius ${r} cm and height ${h} cm. Find its surface area in terms of π. (Type the number in front of π.)`, a: `${k}π cm²`, parts: [N(k, "× π")] }; },
      "1-yellow-1": () => { const [r, h] = rh(), k = 2 * r * r + 2 * r * h; return { q: `A cylinder has radius ${r} cm and height ${h} cm. Find its surface area, to 1 d.p.`, a: `${R1D8(k * PI8)} cm²`, parts: [PIND8(k, "Surface area (cm²)")] }; },
      "1-yellow-2": () => { const d = 2 * int(1, 9), h = int(2, 15), r = d / 2, k = 2 * r * r + 2 * r * h; return { q: `A cylinder has diameter ${d} cm and height ${h} cm. Find its surface area, to 1 d.p.`, a: `${R1D8(k * PI8)} cm²`, parts: [PIND8(k, "Surface area (cm²)")] }; },
      "1-red-0": () => { const d = 2 * int(2, 10), h = int(3, 20), r = d / 2, k = r * r + 2 * r * h; return { q: `An open tin (no lid) has diameter ${d} cm and height ${h} cm. Find its outside surface area, to 1 d.p.`, a: `${R1D8(k * PI8)} cm²`, parts: [PIND8(k, "Surface area (cm²)")] }; },
      "1-red-1": () => { const [r, h] = rh(), k = 2 * r * r + 2 * r * h; return { q: `A cylinder has radius ${r} cm and surface area ${k}π cm². Find its height.`, a: `${h} cm`, parts: [N(h, "Height (cm)")] }; },
      "1-red-2": () => { const r = int(1, 5), m = int(2, 6), k = 2 * r * m * 100; return { q: `A pipe (no ends) has radius ${r} cm and is ${m} m long. Find its curved surface area in cm², to 1 d.p.`, a: `${R1D8(k * PI8)} cm²`, parts: [PIND8(k, "Area (cm²)")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 1, t: "The rectangle is as wide as the cylinder is tall.", look: [/wide/] }, "0-green-1": { how: 1, t: "It wraps once round: 2πr.", look: [/long/] }, "0-green-2": { how: 2, t: "πr².", look: [/circle/] },
    "0-yellow-0": { how: 0, t: "Same slice all the way through, and all faces flat?", look: [/prism/] }, "0-yellow-1": { how: 1, t: "2 × π × r.", look: [/long/] }, "0-yellow-2": { how: 1, t: "π × d.", look: [/diameter/] },
    "0-red-0": { how: 1, t: "Length πd × width h.", look: [/area/] }, "0-red-1": { how: 1, t: "Length ÷ 2π.", look: [/radius/] }, "0-red-2": { how: 1, t: "The label is the rectangle: 2πr × h.", look: [/label/] },
    "1-green-0": { how: 0, t: "πr².", look: [/end/] }, "1-green-1": { how: 0, t: "2πrh.", look: [/curved/] }, "1-green-2": { how: 0, t: "2πr² + 2πrh.", look: [/total/] },
    "1-yellow-0": { how: 1, t: "2r² + 2rh lots of π.", look: [/π/] }, "1-yellow-1": { how: 0, t: "2πr² + 2πrh.", look: [/surface/] }, "1-yellow-2": { how: 0, t: "Halve the diameter first.", look: [/diameter/] },
    "1-red-0": { how: 2, t: "One end only.", look: [/open/] }, "1-red-1": { how: 2, t: "Take away the ends, then divide by 2πr.", look: [/height/] }, "1-red-2": { how: 2, t: "Change metres to cm; no ends.", look: [/pipe/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Cylinders", intro: "A new question every time. Pick your level.",
  note: "Easy: in terms of π. Medium: to 1 d.p. (answer to the nearest whole number). Hard: work backwards.",
  make(level) {
    const R = SEEDD8(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), r = int(1, 8), h = int(2, 15), k = 2 * r * r + 2 * r * h;
    if (level === "easy") return { q: `Radius ${r} cm, height ${h} cm. Surface area = ?π cm². What number goes in front of π?`, ans: k, work: `2 × ${r * r} + 2 × ${r} × ${h} = ${k}, so ${k}π.` };
    if (level === "medium") return { q: `Radius ${r} cm, height ${h} cm. Surface area to the nearest cm²?`, ans: Math.round(k * PI8), work: `${k}π = ${R1D8(k * PI8)} ≈ ${Math.round(k * PI8)} cm².` };
    return { q: `A cylinder has radius ${r} cm and surface area ${k}π cm². Height (cm)?`, ans: h, work: `${k}π − ${2 * r * r}π = ${2 * r * h}π = 2π × ${r} × h, so h = ${h}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1 uses this diagram.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }] };

// ---------- Build it up: surface area of a cylinder ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDD8(Math.floor(Math.random() * 1e9)); return { r: 1 + Math.floor(R() * 6), h: 3 + Math.floor(R() * 10) }; };
  const s1 = (M) => ({ kind: "num", ans: R1D8(2 * PI8 * M.r * M.r), alt: [R2D8(2 * PI8 * M.r * M.r)], label: "Two ends (cm², 1 d.p.)", why: () => `2 × π × ${M.r}²`, hint: "2πr²" });
  const s2 = (M) => ({ kind: "num", ans: R1D8(2 * PI8 * M.r * M.h), alt: [R2D8(2 * PI8 * M.r * M.h)], label: "Curved surface (cm², 1 d.p.)", why: () => `2 × π × ${M.r} × ${M.h}`, hint: "2πrh" });
  const s3 = (M) => ({ kind: "num", ans: R1D8(2 * PI8 * M.r * (M.r + M.h)), alt: [R2D8(2 * PI8 * M.r * (M.r + M.h))], label: "Surface area (cm², 1 d.p.)", why: () => `${2 * M.r * M.r + 2 * M.r * M.h}π`, hint: "add them" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A cylinder has radius ${M.r} cm and height ${M.h} cm. Find its surface area to 1 d.p.`, spec: CYLD8(M.r, M.h), steps: steps(M) }; } });
  return { 1: { title: "surface area of a cylinder", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The ends", "New: two circles.", (M) => [s1(M)]), card("The curve", "New: the rectangle.", (M) => [s1(M), s2(M)]), card("Total", "New: add them.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
