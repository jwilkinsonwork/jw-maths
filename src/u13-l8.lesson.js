// U13-L8 Area and perimeter of compound shapes (2): running tracks. Lesson-specific interactive code
const SEEDC8 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NC8 = (v) => { v = Math.round(v * 100) / 100; return String(v); };
const R1C8 = (x) => Math.round(x * 10 + 1e-9) / 10, D1C8 = (x) => R1C8(x).toFixed(1);
const NPC8 = (f, label) => ({ t: "num", v: R1C8(f(Math.PI)), alt: [Math.round(f(Math.PI) * 100) / 100, R1C8(f(3.14)), Math.round(f(3.14) * 100) / 100], label });
const NIC8 = (f, label) => ({ t: "num", v: Math.round(f(Math.PI)), alt: [Math.round(f(3.14))], label });
const BLUEC8 = "#3E7BFA", REDC8 = "#E5484D", INKC8 = "#23264A", GOLDC8 = "#F2B33D", TEALC8 = "#0F9D8A", GREYC8 = "#8A93B0", GREENC8 = "#7FBF6A";

// ---------- diagrams (mirror u13lib/draw8.py) ----------
const STPC8 = (L, r, n = 36) => { const p = [[0, -r], [L, -r]]; for (let i = 1; i < n; i++) p.push(OC([L, 0], r, -90 + (180 * i) / n)); p.push([L, r], [0, r]); for (let i = 1; i < n; i++) p.push(OC([0, 0], r, 90 + (180 * i) / n)); return p; };
const HOLC8 = (outer, inner) => [...outer, outer[0], ...inner, inner[0], outer[0]];
const STADC8 = (L, d, o = {}) => { const r = d / 2, lanes = o.lanes || 0, w = o.w || 1, dw = lanes ? Math.max(w, r * 0.13) : 0, radii = []; for (let k = 0; k <= lanes; k++) radii.push(r + k * dw);
  const polys = [], shade = o.shade || "inside";
  if (shade === "inside") polys.push({ p: STPC8(L, r), fill: GREENC8, op: 0.45 });
  else if (shade === "lane1" && lanes) polys.push({ p: HOLC8(STPC8(L, radii[1]), STPC8(L, r).reverse()), fill: GOLDC8 });
  else if (shade === "lanes" && lanes) polys.push({ p: HOLC8(STPC8(L, radii[lanes]), STPC8(L, r).reverse()), fill: GOLDC8 });
  if (lanes && shade !== "lanes") polys.push({ p: HOLC8(STPC8(L, radii[lanes]), STPC8(L, r).reverse()), fill: REDC8, op: 0.12 });
  const segs = [], arcs = [];
  radii.forEach((rr, k) => { const c = k === 0 || k === lanes ? INKC8 : GREYC8, wd = k === 0 || k === lanes ? 1.5 : 0.9; segs.push({ a: [0, -rr], b: [L, -rr], c, w: wd }, { a: [L, rr], b: [0, rr], c, w: wd }); arcs.push({ c: [L, 0], r: rr, from: -90, to: 90, col: c, w: wd }, { c: [0, 0], r: rr, from: 90, to: 270, col: c, w: wd }); });
  const texts = [];
  if (o.lab !== false) { segs.push({ a: [L, -r], b: [L, r], c: BLUEC8, w: 1.0, dash: true, t: `${NC8(d)} m`, side: 1, tc: BLUEC8 }); texts.push({ at: [L / 2, -r + 0.22 * r], t: `${NC8(L)} m`, c: INKC8, s: 0.9 }); }
  if (o.labw && lanes) texts.push({ at: [L / 2, radii[lanes] + 0.16 * r], t: `lanes ${NC8(w)} m wide`, c: REDC8, s: 0.8 });
  const R = radii[lanes];
  return CIRC({ polys, segs, arcs, texts, pts: [{ n: "o", at: [0, 0], lab: "", dot: false }], box: [[-R, -R], [L + R, R + (o.labw && lanes ? 0.25 * r : 0)]], pad: 1.2, aspect: 2.0 }); };

// ---------- explorer: designing a running track ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const W = 720, H = 360, K = 3.4, DW = 4, X0 = 36 + 44 * K, Y0 = 178;
  const STEPS = [
    { k: "lap", t: "A 400 m track", how: "Drag the blue dot to change the straights and the red dot to change the bends. Make the inside lap as close to 400 m as you can (within 1 m)." },
    { k: "lanes", t: "Add lanes", how: "Add at least two more lanes (each 1 m wide). How much longer is each lane's lap than the one inside it?" },
    { k: "straight", t: "Change the straights", how: "Keeping the lanes, drag the blue dot to change the straights by at least 5 m. Does the difference between the lanes change?" },
    { k: "area", t: "Area of lane 1", how: "Lane 1 is shaded. Work out its area to 1 d.p. and type it in." },
  ];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><svg data-svg viewBox="0 0 ${W} ${H}" style="width:100%;flex:none;aspect-ratio:${W}/${H};height:auto;touch-action:none;user-select:none;background:#fff;border-radius:18px" role="img" aria-label="Running track designer"></svg><div data-read style="margin-top:6px;font-size:15px"></div>
    <div data-ask style="display:none;margin-top:6px;font-size:16px">Area of lane 1: <input data-ans type="number" inputmode="decimal" style="width:6em"> m² <button type="button" data-b="chk">Check</button></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div><div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), svg = q("[data-svg]");
  let L = 70, r = 30, lanes = 1, shade1 = false, step = 0, done = false, freeMode = false, fb = "", drag = null, L0 = null;
  const svgPt = (e) => { const m = svg.getScreenCTM().inverse(), p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const v = p.matrixTransform(m); return [v.x, v.y]; };
  const lap = (k) => 2 * L + Math.PI * (2 * r + 2 * k); // the inside edge of lane k + 1 (lanes 1 m wide)
  function ctl() {
    q("[data-ctl]").innerHTML = `<span style="font-weight:800">Lanes:</span>` + [1, 2, 3, 4].map((x) => `<button type="button" data-l="${x}" style="${x === lanes ? "background:#23264A;color:#fff;border-color:#23264A" : ""}">${x}</button>`).join("") +
      (freeMode ? `<button type="button" data-b="shade">${shade1 ? "Hide" : "Shade"} lane 1</button>` : "") + `<span style="font-size:13px;color:#6B7280">Lanes are 1 m wide (drawn wider so you can see them).</span>`;
    host.querySelectorAll("[data-l]").forEach((b) => (b.onclick = () => { lanes = +b.dataset.l; check(); render(); }));
    const sb = q('[data-b="shade"]'); if (sb) sb.onclick = () => { shade1 = !shade1; render(); };
  }
  const path = (rad) => { const x1 = X0 + L * K, R = rad * K; return `M${X0} ${Y0 + R} L${x1} ${Y0 + R} A${R} ${R} 0 0 0 ${x1} ${Y0 - R} L${X0} ${Y0 - R} A${R} ${R} 0 0 0 ${X0} ${Y0 + R} Z`; };
  function draw() {
    const rr = (k) => r + k * DW, sh = shade1 || (!freeMode && STEPS[step].k === "area"); let g = "";
    g += `<path d="${path(rr(lanes))}" fill="${REDC8}" fill-opacity=".14"/>`;
    if (sh) g += `<path d="${path(rr(1))} ${path(r)}" fill="${GOLDC8}" fill-opacity=".7" fill-rule="evenodd"/>`;
    g += `<path d="${path(r)}" fill="${GREENC8}" fill-opacity=".5" stroke="${INKC8}" stroke-width="3"/>`;
    for (let k = 1; k <= lanes; k++) g += `<path d="${path(rr(k))}" fill="none" stroke="${k === lanes ? INKC8 : GREYC8}" stroke-width="${k === lanes ? 3 : 1.5}"/>`;
    for (let k = 0; k < lanes; k++) g += `<text x="${X0 + (L * K) / 2}" y="${Y0 + (r + k * DW + DW / 2) * K + 5}" text-anchor="middle" font-size="12" font-weight="900" fill="${INKC8}">${k + 1}</text>`;
    const x1 = X0 + L * K; g += `<line x1="${x1}" y1="${Y0 - r * K}" x2="${x1}" y2="${Y0 + r * K}" stroke="${BLUEC8}" stroke-width="2" stroke-dasharray="6 5"/>`;
    g += `<text x="${X0 + (L * K) / 2}" y="${Y0 + 6}" text-anchor="middle" font-size="18" font-weight="900" fill="${INKC8}">straight ${L} m</text><text x="${x1 + 8}" y="${Y0 - 8}" font-size="16" font-weight="900" fill="${BLUEC8}">d = ${2 * r} m</text>`;
    g += `<circle cx="${x1}" cy="${Y0 + r * K}" r="11" fill="${BLUEC8}" stroke="#fff" stroke-width="3" style="cursor:ew-resize"/><circle cx="${x1 + r * K}" cy="${Y0}" r="11" fill="${REDC8}" stroke="#fff" stroke-width="3" style="cursor:ew-resize"/>`;
    svg.innerHTML = g;
    let h = `<b>Lane 1 lap</b> = 2 × ${L} + π × ${2 * r} = <b style="color:${REDC8}">${D1C8(lap(0))} m</b>`;
    for (let k = 1; k < lanes; k++) h += `<br>Lane ${k + 1} lap = 2 × ${L} + π × ${2 * r + 2 * k} = ${D1C8(lap(k))} m <span style="color:${TEALC8};font-weight:800">(+${D1C8(lap(k) - lap(k - 1))} m)</span>`;
    h += `<br><b>Area inside</b> = ${L} × ${2 * r} + π × ${r}² = ${D1C8(L * 2 * r + Math.PI * r * r)} m²`;
    q("[data-read]").innerHTML = h;
  }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Design any track. Shade lane 1 to see its area." : STEPS[step].how;
    q("[data-ask]").style.display = !freeMode && STEPS[step].k === "area" && !done ? "" : "none";
    q("[data-fb]").innerHTML = fb;
    q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
  }
  function render() { ctl(); draw(); panel(); }
  function check() {
    if (freeMode) return; const K_ = STEPS[step].k;
    if (K_ === "lap") { const d = lap(0) - 400; if (Math.abs(d) <= 1) { done = true; fb = `✓ 2 × ${L} + π × ${2 * r} = ${D1C8(lap(0))} m. The two straights give ${2 * L} m and the two bends, one circle, give ${D1C8(Math.PI * 2 * r)} m.`; } else fb = `${D1C8(lap(0))} m: ${d > 0 ? "too long" : "too short"}.`; }
    if (K_ === "lanes") { if (lanes >= 3) { done = true; fb = `✓ Each lane out adds ${D1C8(2 * Math.PI)} m: the bends are 2 m wider across, so π × 2 = 2π m longer. So each lane starts 6.3 m further ahead.`; L0 = L; } else fb = "Add more lanes."; }
    if (K_ === "straight") { if (L0 == null) L0 = L; if (lanes >= 2 && Math.abs(L - L0) >= 5) { done = true; fb = `✓ The laps all changed by ${2 * Math.abs(L - L0)} m, but the difference between lanes is still ${D1C8(2 * Math.PI)} m. The stagger depends only on the lane width, not the straights.`; } else fb = lanes < 2 ? "Keep at least two lanes." : "Change the straights by at least 5 m."; }
  }
  svg.addEventListener("pointerdown", (e) => { const p = svgPt(e), x1 = X0 + L * K, b = [x1, Y0 + r * K], rd = [x1 + r * K, Y0], db = Math.hypot(p[0] - b[0], p[1] - b[1]), dr = Math.hypot(p[0] - rd[0], p[1] - rd[1]);
    if (Math.min(db, dr) > 34) return; e.preventDefault(); drag = db <= dr ? "L" : "r"; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener("pointermove", (e) => { if (!drag) return; const p = svgPt(e);
    if (drag === "L") L = Math.max(40, Math.min(110, Math.round((p[0] - X0) / K))); else r = Math.max(20, Math.min(40, Math.round((p[0] - X0 - L * K) / K)));
    check(); draw(); panel(); });
  const up = () => { drag = null; };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  host.querySelectorAll("[data-b]").forEach((b) => (b.onclick = () => { const k = b.dataset.b; if (k === "shade") return;
    if (k === "chk") { const v = parseFloat(q("[data-ans]").value), A = (p) => 2 * L + p * (2 * r + 1), ok = [R1C8(A(Math.PI)), Math.round(A(Math.PI) * 100) / 100, R1C8(A(3.14))].some((x) => Math.abs(x - v) < 1e-9);
      if (ok) { done = true; fb = `✓ Two straight parts: 2 × ${L} × 1 = ${2 * L}. The curved parts make a ring: π × ${r + 1}² − π × ${r}² = ${2 * r + 1}π. Total ${D1C8(A(Math.PI))} m².`; } else fb = "Not yet. Two thin rectangles (straight × 1 m) plus a ring between radius r and r + 1."; }
    if (k === "next" && done) { step++; done = false; fb = ""; if (step >= STEPS.length) { freeMode = true; fb = "Try: how wide would lanes be if each lane started 10 m ahead of the one inside it?"; } else { if (STEPS[step].k === "straight") L0 = L; check(); } }
    if (k === "free") { freeMode = true; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; done = false; L = 70; r = 30; lanes = 1; shade1 = false; L0 = null; fb = ""; q("[data-ans]").value = ""; }
    render(); }));
  render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  straight: (t) => { const L = 60 + 30 * (0.5 + 0.5 * Math.sin(t * 1.2)), sp = STADC8(Math.round(L), 50, { lab: false }); sp.circ.segs.push({ a: [0, -25], b: [Math.round(L), -25], c: REDC8, w: 3 }, { a: [Math.round(L), 25], b: [0, 25], c: REDC8, w: 3 }); return { spec: sp, cap: `two straights of ${Math.round(L)} m` }; },
  bend: (t) => { const u = Math.min(1, (t % 3.5) / 2.5), sp = STADC8(80, 50, { lab: false }); sp.circ.arcs.push({ c: [80, 0], r: 25, from: -90, to: -90 + Math.max(2, 180 * u), col: REDC8, w: 3 }); return { spec: sp, cap: u < 1 ? "round the bend…" : "a bend is a <b>semicircle</b>" }; },
  lane: (t) => { const n = 1 + (Math.floor(t / 0.9) % 4); return { spec: STADC8(80, 50, { lanes: n, shade: "none", lab: false }), cap: `${n} lane${n > 1 ? "s" : ""}` }; },
  stagger: (t) => { const n = 1 + (Math.floor(t / 0.9) % 4), sp = STADC8(80, 50, { lanes: 4, shade: "none", lab: false }), dw = 25 * 0.13 > 1 ? 25 * 0.13 : 1;
    for (let k = 0; k < n; k++) { const rr = 25 + k * dw + dw / 2, a = -90 + k * 14; sp.circ.pts.push({ n: `s${k}`, at: OC([80, 0], rr, a), lab: "", dot: true }); } return { spec: sp, cap: "each lane starts <b>2π × lane width</b> further round" }; },
  "ring (annulus)": (t) => { const r = 2 + 1.5 * (0.5 + 0.5 * Math.sin(t * 1.1)), out = [], inn = []; for (let i = 0; i < 72; i++) { out.push(OC([0, 0], 4, i * 5)); inn.push(OC([0, 0], r, 360 - i * 5)); }
    return { spec: CIRC({ polys: [{ p: HOLC8(out, inn), fill: GOLDC8 }], circles: [{ c: [0, 0], r: 4, w: 1.4 }, { c: [0, 0], r, w: 1.2 }], box: [[-4, -4], [4, 4]], pad: 1.2 }), cap: "ring = <b>big circle − small circle</b>" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  laps: (t) => { const n = 1 + (Math.floor(t / 1.4) % 3); return { spec: STADC8(100, 60, { lanes: n, shade: "none", labw: true }), step: `${n} lane${n > 1 ? "s" : ""}`, cap: `each lane out: +2π m = +6.3 m` }; },
  trackarea: (t) => { const k = Math.floor(t / 1.8) % 2; return k ? { spec: STADC8(100, 60, { lanes: 1, shade: "lane1", labw: true }), step: "a lane", cap: "200 + 61π = 391.6 m²" } : { spec: STADC8(100, 60), step: "inside", cap: "6000 + 900π = 8827.4 m²" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const P = Math.PI;
  function make(slot, seed) {
    const R = SEEDC8(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label }), LN = "Length (m)", AR = "Area (m²)";
    const TD = () => ({ L: int(60, 110), d: 2 * int(25, 40) });
    const G = {
      "0-green-0": () => { const { L, d } = TD(); return { q: "Use the diagram. Find the total length of the two straights.", a: `${2 * L} m`, parts: [N(2 * L, LN)], graph: STADC8(L, d) }; },
      "0-green-1": () => { const { L, d } = TD(); return { q: "Use the diagram. Find the total length of the two bends to 1 d.p.", a: `${D1C8(P * d)} m`, parts: [NPC8((p) => p * d, LN)], graph: STADC8(L, d) }; },
      "0-green-2": () => { const { L, d } = TD(); return { q: "Use the diagram. Find the length of a lap to 1 d.p.", a: `${D1C8(2 * L + P * d)} m`, parts: [NPC8((p) => 2 * L + p * d, LN)], graph: STADC8(L, d) }; },
      "0-yellow-0": () => { const L = int(60, 110), d = int(50, 80); return { q: `A track has straights of ${L} m and bends of diameter ${d} m. Find the length of a lap to 1 d.p.`, a: `${D1C8(2 * L + P * d)} m`, parts: [NPC8((p) => 2 * L + p * d, LN)] }; },
      "0-yellow-1": () => { const L = int(60, 110), r = int(25, 40); return { q: `A track has straights of ${L} m and bends of radius ${r} m. Find the length of a lap to 1 d.p.`, a: `${D1C8(2 * L + 2 * P * r)} m`, parts: [NPC8((p) => 2 * L + 2 * p * r, LN)] }; },
      "0-yellow-2": () => { const w = pick([1, 1.2, 1.22, 1.25, 1.5, 2]); return { q: `Lanes are ${w} m wide. How much longer is a lap one lane further out? Give your answer to 1 d.p.`, a: `${D1C8(2 * P * w)} m`, parts: [NPC8((p) => 2 * p * w, LN)] }; },
      "0-red-0": () => { const Pl = pick([300, 350, 400, 400, 450]), d = int(50, 80); if (Pl - P * d < 60) return null; return { q: `A lap is ${Pl} m and the bends have diameter ${d} m. How long is each straight, to 1 d.p.?`, a: `${D1C8((Pl - P * d) / 2)} m`, parts: [NPC8((p) => (Pl - p * d) / 2, LN)] }; },
      "0-red-1": () => { const w = pick([1, 1.2, 1.22, 1.25]), n = int(3, 8); return { q: `Lanes are ${w} m wide. How far ahead of lane 1 should lane ${n} start? Give your answer to 1 d.p.`, a: `${D1C8(2 * P * (n - 1) * w)} m`, parts: [NPC8((p) => 2 * p * (n - 1) * w, LN)] }; },
      "0-red-2": () => { const d = 2 * int(25, 40), k = int(2, 15); return { q: `A lap is 2L + ${d}π metres. If each straight is made ${k} m longer, how much longer is the lap?`, a: `${2 * k} m`, parts: [N(2 * k, LN)] }; },
      "1-green-0": () => { const { L, d } = TD(); return { q: "Use the diagram. Find the area of the rectangle in the middle.", a: `${L * d} m²`, parts: [N(L * d, AR)], graph: STADC8(L, d) }; },
      "1-green-1": () => { const { L, d } = TD(); return { q: "Use the diagram. Find the area of the two ends together to 1 d.p.", a: `${D1C8((P * d * d) / 4)} m²`, parts: [NPC8((p) => (p * d * d) / 4, AR)], graph: STADC8(L, d) }; },
      "1-green-2": () => { const { L, d } = TD(); return { q: "Use the diagram. Find the total area inside the track to 1 d.p.", a: `${D1C8(L * d + (P * d * d) / 4)} m²`, parts: [NPC8((p) => L * d + (p * d * d) / 4, AR)], graph: STADC8(L, d) }; },
      "1-yellow-0": () => { const L = int(60, 110), d = 2 * int(25, 40); return { q: `A track has straights of ${L} m and bends of diameter ${d} m. Find the area inside it to 1 d.p.`, a: `${D1C8(L * d + (P * d * d) / 4)} m²`, parts: [NPC8((p) => L * d + (p * d * d) / 4, AR)] }; },
      "1-yellow-1": () => { const L = int(60, 110), r = int(25, 40), w = pick([1, 1, 1.2, 1.5, 2]); return { q: `A lane ${w} m wide runs round a track with straights of ${L} m and bends of radius ${r} m. Find the area of the lane to 1 d.p.`, a: `${D1C8(2 * L * w + P * ((r + w) ** 2 - r * r))} m²`, parts: [NPC8((p) => 2 * L * w + p * ((r + w) ** 2 - r * r), AR)] }; },
      "1-yellow-2": () => { const Rr = int(20, 45), r = Rr - int(1, 4); return { q: `Find the area of the ring between circles of radius ${Rr} m and ${r} m, to 1 d.p.`, a: `${D1C8(P * (Rr * Rr - r * r))} m²`, parts: [NPC8((p) => p * (Rr * Rr - r * r), AR)] }; },
      "1-red-0": () => { const d = 2 * int(28, 36), f = (p) => ((400 - p * d) / 2) * d + (p * d * d) / 4; return { q: `A track has a lap of 400 m and bends of diameter ${d} m. Find the area inside it to the nearest m².`, a: `${Math.round(f(P))} m²`, parts: [NIC8(f, AR)] }; },
      "1-red-1": () => { const c = pick([2, 3, 4, 5]), L = int(60, 100), r = int(25, 40), f = (p) => c * (L * 2 * r + p * r * r); return { q: `Turf costs £${c} per m². Find the cost of turfing the inside of a track with straights of ${L} m and bends of radius ${r} m, to the nearest pound.`, a: `£${Math.round(f(P))}`, parts: [NIC8(f, "Cost (£)")] }; },
      "1-red-2": () => { const L = int(60, 110), d1 = 2 * int(25, 35), d2 = d1 + 2 * int(1, 4), f = (p) => L * (d2 - d1) + (p * (d2 * d2 - d1 * d1)) / 4; return { q: `A track has straights of ${L} m. Its bends grow from diameter ${d1} m to ${d2} m. By how much does the area inside grow, to 1 d.p.?`, a: `${D1C8(f(P))} m²`, parts: [NPC8(f, AR)] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Two straights: 2 × the straight.", look: [/straights/] }, "0-green-1": { how: 0, t: "The two bends make one circle: π × d.", look: [/bends/] },
    "0-green-2": { how: 0, t: "2 × straight + π × d.", look: [/lap/] }, "0-yellow-0": { how: 0, t: "2 × straight + π × d.", look: [/lap/] },
    "0-yellow-1": { how: 0, t: "Double the radius to get d first.", look: [/radius/] }, "0-yellow-2": { how: 2, t: "d grows by 2 lane widths, so π × 2w.", look: [/wide/] },
    "0-red-0": { how: 0, t: "Take π × d off the lap, then halve.", look: [/straight/] }, "0-red-1": { how: 2, t: "Each lane out adds π × 2w. How many lanes out?", look: [/lane/] },
    "0-red-2": { how: 0, t: "Only the straights change, and there are two of them.", look: [/longer/] }, "1-green-0": { how: 0, t: "Straight × diameter.", look: [/rectangle/] },
    "1-green-1": { how: 0, t: "The two ends make one circle: π × r².", look: [/ends/] }, "1-green-2": { how: 0, t: "Rectangle + circle.", look: [/total/] },
    "1-yellow-0": { how: 0, t: "Straight × d + π × r².", look: [/area/] }, "1-yellow-1": { how: 1, t: "2 × straight × width, plus the ring πR² − πr².", look: [/lane/] },
    "1-yellow-2": { how: 1, t: "Big circle − small circle.", look: [/ring/] }, "1-red-0": { how: 2, t: "Find the straight first: (400 − πd) ÷ 2.", look: [/400/] },
    "1-red-1": { how: 0, t: "Find the area, then multiply by the price.", look: [/£/] }, "1-red-2": { how: 0, t: "Find both areas and subtract.", look: [/grow/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Running tracks", intro: "A new question every time. Pick your level. Give answers to 1 d.p.",
  note: "Easy: a lap. Medium: the area inside. Hard: the area of a lane.",
  make(level) {
    const R = SEEDC8(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), P = Math.PI;
    if (level === "easy") { const L = int(60, 110), d = 2 * int(25, 40); return { q: "Find the length of a lap to 1 d.p.", ans: R1C8(2 * L + P * d), work: `2 × ${L} + π × ${d} = ${D1C8(2 * L + P * d)} m.`, spec: STADC8(L, d) }; }
    if (level === "medium") { const L = int(60, 110), d = 2 * int(25, 40); return { q: "Find the area inside the track to 1 d.p.", ans: R1C8(L * d + (P * d * d) / 4), work: `${L} × ${d} + π × ${d / 2}² = ${D1C8(L * d + (P * d * d) / 4)} m².`, spec: STADC8(L, d) }; }
    const L = int(60, 110), r = int(25, 40); return { q: `A lane 1 m wide runs round a track with straights of ${L} m and bends of radius ${r} m. Find the area of the lane to 1 d.p.`, ans: R1C8(2 * L + P * (2 * r + 1)), work: `2 × ${L} × 1 + π × (${r + 1}² − ${r}²) = ${2 * L} + ${2 * r + 1}π = ${D1C8(2 * L + P * (2 * r + 1))} m².`, spec: STADC8(L, 2 * r, { lanes: 1, shade: "lane1" }) };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1, Silver 3 and Gold 5 use these diagrams.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }, { label: "Silver 3", spec: L.tiered.silver[2][3].graph }, { label: "Gold 5", spec: L.tiered.gold[4][3].graph }] };

// ---------- Build it up: a lap ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC8(Math.floor(Math.random() * 1e9)); return { L: 60 + Math.floor(R() * 51), d: 2 * (25 + Math.floor(R() * 16)) }; };
  const s1 = (M) => ({ kind: "num", ans: 2 * M.L, label: "The two straights (m)", why: () => `2 × ${M.L}`, hint: "there are two of them" });
  const s2 = (M) => ({ kind: "num", ans: R1C8(Math.PI * M.d), alt: [Math.round(Math.PI * M.d * 100) / 100], label: "The two bends (1 d.p.)", why: () => `π × ${M.d}`, hint: "the two semicircles make one circle" });
  const s3 = (M) => ({ kind: "num", ans: R1C8(2 * M.L + Math.PI * M.d), alt: [Math.round((2 * M.L + Math.PI * M.d) * 100) / 100], label: "The lap (1 d.p.)", why: () => `${2 * M.L} + π × ${M.d}`, hint: "straights + bends" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: "Find the length of a lap to 1 d.p.", spec: STADC8(M.L, M.d), steps: steps(M) }; } });
  return { 0: { title: "the length of a lap", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The straights", "New: two straights.", (M) => [s1(M)]), card("The bends", "New: one circle.", (M) => [s1(M), s2(M)]), card("The lap", "New: add them.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
