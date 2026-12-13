// U13-L7 Area and perimeter of compound shapes (1): lesson-specific interactive code
const SEEDC7 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NC7 = (v) => { v = Math.round(v * 100) / 100; return String(v); };
const R1C7 = (x) => Math.round(x * 10 + 1e-9) / 10, D1C7 = (x) => R1C7(x).toFixed(1);
const NPC7 = (exact, w314, label) => ({ t: "num", v: R1C7(exact), alt: [Math.round(exact * 100) / 100, R1C7(w314), Math.round(w314 * 100) / 100], label });
const BLUEC7 = "#3E7BFA", REDC7 = "#E5484D", INKC7 = "#23264A", GOLDC7 = "#F2B33D", TEALC7 = "#0F9D8A", GREYC7 = "#8A93B0";
const CMC7 = (v) => `${NC7(v)} cm`;

// ---------- diagrams (mirror u13lib/draw4.py, draw6.py, draw7.py) ----------
const OUTC7 = (pieces, joins = [], o = {}) => {
  const poly = [], segs = [], arcs = [];
  for (const p of pieces) {
    if (p[0] === "L") { const [, a, b, t] = p; poly.push(a); const s = { a, b, c: INKC7, w: 1.6, side: 1 }; if (t) Object.assign(s, { t, tc: INKC7 }); segs.push(s); }
    else { const [, c, r, a0, a1] = p, n = Math.max(8, Math.floor(Math.abs(a1 - a0) / 6)); for (let i = 0; i < n; i++) poly.push(OC(c, r, a0 + ((a1 - a0) * i) / n)); arcs.push({ c, r, from: Math.min(a0, a1), to: Math.max(a0, a1), col: REDC7, w: 1.8 }); }
  }
  for (const j of joins) { const s = { a: j[0], b: j[1], c: GREYC7, w: 0.9, dash: true }; if (j[2]) Object.assign(s, { t: j[2], side: j[3] != null ? j[3] : -1, tc: INKC7 }); segs.push(s); }
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  return CIRC({ polys: [{ p: poly, fill: GOLDC7 }], arcs, segs, pts: [{ n: "o", at: poly[0], lab: "", dot: false }], box: [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], pad: o.pad || 2.5, aspect: o.aspect || 1.3 });
};
const RSEMIC7 = (L, w) => OUTC7([["L", [0, 0], [L, 0], CMC7(L)], ["A", [L, w / 2], w / 2, -90, 90], ["L", [L, w], [0, w], null], ["L", [0, w], [0, 0], null]], [[[L, 0], [L, w], CMC7(w), -1]], { aspect: 1.6 });
const CORNC7 = (W, H, r) => OUTC7([["L", [r, 0], [W - r, 0], null], ["A", [W, 0], r, 180, 90], ["L", [W, r], [W, H - r], null], ["A", [W, H], r, 270, 180], ["L", [W - r, H], [r, H], null], ["A", [0, H], r, 360, 270], ["L", [0, H - r], [0, r], null], ["A", [0, 0], r, 90, 0]],
  [[[0, 0], [W, 0], CMC7(W), 1], [[W, 0], [W, H], CMC7(H), 1]], { aspect: 1.4 });
const TRISC7 = (a, b, c) => { const ph = (Math.atan2(b, a) * 180) / Math.PI; return OUTC7([["L", [0, 0], [a, 0], CMC7(a)], ["A", [a / 2, b / 2], c / 2, -ph, 180 - ph], ["L", [0, b], [0, 0], CMC7(b)]], [[[a, 0], [0, b], CMC7(c), 1]], { aspect: 1.5 }); };
const LEAFC7 = (s) => { const a1 = [], a2 = []; for (let i = 0; i <= 24; i++) a1.push(OC([0, 0], s, (90 * i) / 24)); for (let i = 1; i < 24; i++) a2.push(OC([s, s], s, 180 + (90 * i) / 24)); const sq = [[0, 0], [s, 0], [s, s], [0, s]];
  return CIRC({ polys: [{ p: a1.concat(a2), fill: GOLDC7 }], arcs: [{ c: [0, 0], r: s, from: 0, to: 90, col: REDC7, w: 1.8 }, { c: [s, s], r: s, from: 180, to: 270, col: REDC7, w: 1.8 }], segs: sq.map((p, i) => ({ a: p, b: sq[(i + 1) % 4], c: INKC7, w: 1.4, t: i === 0 ? CMC7(s) : null, side: 1 })), pts: [{ n: "o", at: [0, 0], lab: "", dot: false }], box: [[0, 0], [s, s]], pad: 2.2, aspect: 1.4 }); };
const SECTC7 = (r, th, o = {}) => { const R = 4, st = o.start || 0, a = OC([0, 0], R, st), b = OC([0, 0], R, st + th);
  return CIRC({ circles: [{ c: [0, 0], r: R, col: "#C9CEDA", w: 1.0, dash: true }], sectors: [{ c: [0, 0], r: R, from: st, to: st + th, fill: GOLDC7 }], arcs: [{ c: [0, 0], r: R, from: st, to: st + th, col: REDC7, w: 1.8 }],
    segs: [{ a: [0, 0], b: a, c: BLUEC7, w: 1.6, t: o.nolab ? null : CMC7(r), side: 1, tc: BLUEC7 }, { a: [0, 0], b, c: BLUEC7, w: 1.6 }], angs: th < 180 ? [{ at: [0, 0], a, b, t: `${th}°`, c: TEALC7 }] : [], texts: th < 180 ? [] : [{ at: OC([0, 0], 1.3, st + th / 2), t: `${th}°`, c: TEALC7 }],
    pts: [{ n: "O", at: [0, 0], lab: "", dot: true }], box: [[-R, -R], [R, R]], pad: 1.5 }); };

// ---------- explorer: cutting corners and measuring arcs ----------
// Part 1: drag the four quarter circles cut from a 10 by 7 rectangle together: they make one circle. Part 2: a sector whose perimeter is built from an arc and two radii.
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const W = 720, H = 380, S = 36, RX = 24, RY = 50, RW = 10, RH = 7, TX = 585, TY = 180, CX = 200, CY = 200, PX = 25;
  const STEPS = [
    { k: "corners", t: "Four corners", how: "Quarter circles were cut from the corners of this 10 cm by 7 cm rectangle. Drag all four pieces onto the target on the right.", mode: "corners" },
    { k: "area", t: "The area left", how: "Work out the area of the shape that's left, to 1 d.p. Type it in and check.", mode: "corners" },
    { k: "semi", t: "A sector's perimeter", how: "Drag the red dot to make a semicircle (180°). Look at how its perimeter is built.", mode: "sector" },
    { k: "back", t: "Work backwards", how: "With radius 6 cm, make a sector whose perimeter is 12 + 2π cm.", mode: "sector" },
  ];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><svg data-svg viewBox="0 0 ${W} ${H}" style="width:100%;flex:none;aspect-ratio:${W}/${H};height:auto;touch-action:none;user-select:none;background:#fff;border-radius:18px" role="img" aria-label="Compound shapes explorer"></svg>
    <div data-ask style="display:none;margin-top:6px;font-size:16px">Area left: <input data-ans type="number" inputmode="decimal" style="width:6em"> cm² <button type="button" data-b="chk">Check</button></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div><div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), svg = q("[data-svg]");
  let mode = "corners", r = 2, off = [[0, 0], [0, 0], [0, 0], [0, 0]], snap = [false, false, false, false], th = 90, sr = 6, step = 0, done = false, freeMode = false, fb = "", drag = null;
  // the four corners: centre (grid units) and the quadrant the piece fills (screen directions)
  const CORN = [[0, 0, 1, 1], [RW, 0, -1, 1], [RW, RH, -1, -1], [0, RH, 1, -1]];
  const svgPt = (e) => { const m = svg.getScreenCTM().inverse(), p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const v = p.matrixTransform(m); return [v.x, v.y]; };
  const home = (i) => [RX + CORN[i][0] * S, RY + CORN[i][1] * S];
  const qpath = (cx, cy, sx, sy, R) => `M${cx} ${cy} L${cx + sx * R} ${cy} A${R} ${R} 0 0 ${sx * sy > 0 ? 1 : 0} ${cx} ${cy + sy * R} Z`;
  function ctl() {
    let h = freeMode ? ["corners", "sector"].map((m) => `<button type="button" data-mode="${m}" style="${m === mode ? "background:#23264A;color:#fff;border-color:#23264A" : ""}">${m === "corners" ? "Corners" : "Sector"}</button>`).join("") + `<span style="width:12px"></span>` : "";
    if (mode === "corners") h += `<span style="font-weight:800">Corner radius:</span>` + [1, 2, 3].map((x) => `<button type="button" data-r="${x}" style="${x === r ? "background:#23264A;color:#fff;border-color:#23264A" : ""}">${x} cm</button>`).join("") + `<button type="button" data-b="reset">Put the corners back</button>`;
    else h += `<span style="font-weight:700">Drag the red dot (angle) and the blue dot (radius).</span>`;
    q("[data-ctl]").innerHTML = h;
    host.querySelectorAll("[data-mode]").forEach((b) => (b.onclick = () => { mode = b.dataset.mode; fb = ""; render(); }));
    host.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => { r = +b.dataset.r; off = off.map(() => [0, 0]); snap = snap.map(() => false); fb = ""; check(); render(); }));
    const rb = q('[data-b="reset"]'); if (rb) rb.onclick = () => { off = off.map(() => [0, 0]); snap = snap.map(() => false); fb = ""; check(); render(); };
  }
  function draw() {
    let g = "";
    if (mode === "corners") { const R = r * S, x0 = RX, y0 = RY, x1 = RX + RW * S, y1 = RY + RH * S;
      g += `<path d="M${x0 + R} ${y0} L${x1 - R} ${y0} A${R} ${R} 0 0 0 ${x1} ${y0 + R} L${x1} ${y1 - R} A${R} ${R} 0 0 0 ${x1 - R} ${y1} L${x0 + R} ${y1} A${R} ${R} 0 0 0 ${x0} ${y1 - R} L${x0} ${y0 + R} A${R} ${R} 0 0 0 ${x0 + R} ${y0} Z" fill="${GOLDC7}" fill-opacity=".45" stroke="${INKC7}" stroke-width="2.5"/>`;
      g += `<rect x="${x0}" y="${y0}" width="${RW * S}" height="${RH * S}" fill="none" stroke="${GREYC7}" stroke-width="1.5" stroke-dasharray="6 5"/>`;
      g += `<text x="${(x0 + x1) / 2}" y="${y1 + 30}" text-anchor="middle" font-size="18" font-weight="900" fill="${INKC7}">10 cm</text><text x="${x1 + 10}" y="${(y0 + y1) / 2 + 6}" font-size="18" font-weight="900" fill="${INKC7}">7 cm</text>`;
      g += `<circle cx="${TX}" cy="${TY}" r="${R}" fill="none" stroke="${GREYC7}" stroke-width="2" stroke-dasharray="6 5"/><circle cx="${TX}" cy="${TY}" r="5" fill="${GREYC7}"/><text x="${TX}" y="${TY + R + 30}" text-anchor="middle" font-size="16" font-weight="800" fill="${GREYC7}">target</text>`;
      const cols = [BLUEC7, REDC7, TEALC7, "#8B5CF6"];
      for (let i = 0; i < 4; i++) { const [hx, hy] = home(i), cx = hx + off[i][0], cy = hy + off[i][1]; g += `<path d="${qpath(cx, cy, CORN[i][2], CORN[i][3], R)}" fill="${cols[i]}" fill-opacity=".55" stroke="#fff" stroke-width="2" style="cursor:grab"/>`; }
      const all = snap.every(Boolean), A = RW * RH - Math.PI * r * r;
      g += `<text x="${TX}" y="40" text-anchor="middle" font-size="18" font-weight="900" fill="${INKC7}">${all ? `One whole circle: π × ${r}² = ${r * r}π` : `${snap.filter(Boolean).length} of 4 pieces in place`}</text>`;
      if (all && (freeMode || step > 1)) g += `<text x="${TX}" y="${H - 22}" text-anchor="middle" font-size="18" font-weight="900" fill="${REDC7}">Area left = 70 − ${r * r}π = ${D1C7(A)} cm²</text>`; }
    else { const R = sr * PX, P = (a, rr) => [CX + rr * Math.cos((-a * Math.PI) / 180), CY + rr * Math.sin((-a * Math.PI) / 180)], a0 = P(0, R), a1 = P(th, R), big = th > 180 ? 1 : 0, arc = (th / 360) * 2 * sr;
      g += `<circle cx="${CX}" cy="${CY}" r="${R}" fill="#F7F9FC" stroke="#C9CEDA" stroke-width="2" stroke-dasharray="7 5"/>`;
      g += `<path d="M${CX} ${CY} L${a0[0]} ${a0[1]} A${R} ${R} 0 ${big} 0 ${a1[0].toFixed(1)} ${a1[1].toFixed(1)} Z" fill="${GOLDC7}" fill-opacity=".45"/>`;
      g += `<path d="M${a0[0]} ${a0[1]} A${R} ${R} 0 ${big} 0 ${a1[0].toFixed(1)} ${a1[1].toFixed(1)}" fill="none" stroke="${REDC7}" stroke-width="6"/><line x1="${CX}" y1="${CY}" x2="${a0[0]}" y2="${a0[1]}" stroke="${BLUEC7}" stroke-width="6"/><line x1="${CX}" y1="${CY}" x2="${a1[0].toFixed(1)}" y2="${a1[1].toFixed(1)}" stroke="${BLUEC7}" stroke-width="6"/>`;
      const m = P(th / 2, 44); g += `<text x="${m[0].toFixed(1)}" y="${(m[1] + 7).toFixed(1)}" text-anchor="middle" font-size="20" font-weight="900" fill="${TEALC7}" stroke="#fff" stroke-width="4" paint-order="stroke">${th}°</text>`;
      g += `<circle cx="${a0[0]}" cy="${a0[1]}" r="11" fill="${BLUEC7}" stroke="#fff" stroke-width="3" style="cursor:grab"/><circle cx="${a1[0].toFixed(1)}" cy="${a1[1].toFixed(1)}" r="11" fill="${REDC7}" stroke="#fff" stroke-width="3" style="cursor:grab"/>`;
      const X = 410; g += `<text x="${X}" y="60" font-size="21" font-weight="900" fill="${INKC7}">radius ${sr} cm, angle ${th}°</text>`;
      g += `<text x="${X}" y="110" font-size="20" font-weight="900" fill="${REDC7}">Arc: ${th}/360 × 2π × ${sr}</text><text x="${X}" y="140" font-size="20" font-weight="900" fill="${REDC7}">= ${NC7(arc)}π = ${D1C7(arc * Math.PI)} cm</text>`;
      g += `<text x="${X}" y="190" font-size="20" font-weight="900" fill="${BLUEC7}">Two radii: ${sr} + ${sr} = ${2 * sr} cm</text>`;
      g += `<text x="${X}" y="240" font-size="21" font-weight="900" fill="${INKC7}">Perimeter = ${2 * sr} + ${NC7(arc)}π</text><text x="${X}" y="272" font-size="23" font-weight="900" fill="${INKC7}">= ${D1C7(2 * sr + arc * Math.PI)} cm</text>`;
      g += `<text x="${X}" y="322" font-size="17" font-weight="800" fill="#B7791F">Area = ${th}/360 × π × ${sr}² = ${D1C7((th / 360) * Math.PI * sr * sr)} cm²</text>`; }
    svg.innerHTML = g;
  }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Change the corner radius and rebuild the circle, or explore sectors' perimeters and areas." : STEPS[step].how;
    q("[data-ask]").style.display = !freeMode && STEPS[step].k === "area" && !done ? "" : "none";
    q("[data-fb]").innerHTML = fb;
    q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
  }
  function render() { ctl(); draw(); panel(); }
  function check() {
    if (freeMode) return; const K = STEPS[step].k;
    if (K === "corners") { if (snap.every(Boolean)) { done = true; fb = `✓ The four quarter circles make <b>one whole circle</b> of radius ${r} cm. So the area cut out is just π × ${r}² = ${r * r}π cm².`; } else fb = ""; }
    if (K === "semi") { if (th === 180) { done = true; fb = `✓ A semicircle's perimeter is the arc (half of 2π × ${sr} = ${sr}π) plus two radii, which together make the diameter: ${sr}π + ${2 * sr} = ${D1C7(sr * Math.PI + 2 * sr)} cm.`; } else fb = `${th}°: arc ${NC7((th / 360) * 2 * sr)}π + two radii.`; }
    if (K === "back") { const arc = (th / 360) * 2 * sr; if (sr === 6 && th === 60) { done = true; fb = `✓ The two radii make 12 cm, so the arc must be 2π. The whole circumference is 12π, and 2π is ⅙ of it: ⅙ × 360° = <b>60°</b>.`; }
      else fb = sr !== 6 ? "Set the radius to 6 cm first (drag the blue dot)." : `The arc is ${NC7(arc)}π: ${arc > 2 ? "too long" : "too short"}.`; }
  }
  svg.addEventListener("pointerdown", (e) => { const p = svgPt(e);
    if (mode === "corners") { const R = r * S; for (let i = 3; i >= 0; i--) { const [hx, hy] = home(i), cx = hx + off[i][0], cy = hy + off[i][1], dx = (p[0] - cx) * CORN[i][2], dy = (p[1] - cy) * CORN[i][3];
        if (dx >= -4 && dy >= -4 && Math.hypot(dx, dy) <= R + 6) { e.preventDefault(); drag = { i, x: p[0], y: p[1], o: [...off[i]] }; svg.setPointerCapture(e.pointerId); return; } } return; }
    const R = sr * PX, a0 = [CX + R, CY], a1 = [CX + R * Math.cos((-th * Math.PI) / 180), CY + R * Math.sin((-th * Math.PI) / 180)], d0 = Math.hypot(p[0] - a0[0], p[1] - a0[1]), d1 = Math.hypot(p[0] - a1[0], p[1] - a1[1]);
    if (Math.min(d0, d1) > 36) return; e.preventDefault(); drag = { k: d1 <= d0 ? "a" : "r" }; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener("pointermove", (e) => { if (!drag) return; const p = svgPt(e);
    if (mode === "corners") { const i = drag.i; off[i] = [drag.o[0] + p[0] - drag.x, drag.o[1] + p[1] - drag.y]; const [hx, hy] = home(i);
      if (Math.hypot(hx + off[i][0] - TX, hy + off[i][1] - TY) < 22) { off[i] = [TX - hx, TY - hy]; snap[i] = true; } else snap[i] = false; }
    else if (drag.k === "a") { let a = (Math.atan2(-(p[1] - CY), p[0] - CX) * 180) / Math.PI; if (a < 0) a += 360; a = Math.round(a / 5) * 5; th = Math.max(5, Math.min(355, a)); }
    else sr = Math.max(2, Math.min(7, Math.round(Math.max(0, p[0] - CX) / PX)));
    check(); draw(); panel(); });
  const up = () => { drag = null; };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  host.querySelectorAll("[data-b]").forEach((b) => (b.onclick = () => { const k = b.dataset.b; if (k === "reset") return;
    if (k === "chk") { const v = parseFloat(q("[data-ans]").value), A = RW * RH - Math.PI * r * r, ok = [R1C7(A), Math.round(A * 100) / 100, R1C7(RW * RH - 3.14 * r * r)].some((x) => Math.abs(x - v) < 1e-9);
      if (ok) { done = true; fb = `✓ 10 × 7 − π × ${r}² = 70 − ${r * r}π = <b>${D1C7(A)} cm²</b>. Four corners = one circle, so you subtract πr² once.`; } else fb = "Not yet. Rectangle area − the area of the circle the four corners make."; }
    if (k === "next" && done) { step++; done = false; fb = ""; if (step >= STEPS.length) { freeMode = true; fb = "Try: which corner radius leaves exactly half the rectangle? (Is that possible here?)"; } else { mode = STEPS[step].mode; check(); } }
    if (k === "free") { freeMode = true; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; done = false; r = 2; off = off.map(() => [0, 0]); snap = snap.map(() => false); th = 90; sr = 6; mode = "corners"; fb = ""; q("[data-ans]").value = ""; }
    render(); }));
  render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  "compound shape": (t) => { const u = Math.min(1, (t % 4) / 2.4), dx = (1 - u) * 3.5, c = [6 + dx, 2];
    return { spec: CIRC({ polys: [{ p: [[0, 0], [6, 0], [6, 4], [0, 4]], fill: GOLDC7 }], sectors: [{ c, r: 2, from: -90, to: 90, fill: GOLDC7 }], arcs: [{ c, r: 2, from: -90, to: 90, col: REDC7, w: 1.8 }],
      segs: [{ a: [0, 0], b: [6, 0], w: 1.6 }, { a: [6, 0], b: [6, 4], w: u < 1 ? 1.6 : 0.9, c: u < 1 ? INKC7 : GREYC7, dash: u >= 1 }, { a: [6, 4], b: [0, 4], w: 1.6 }, { a: [0, 4], b: [0, 0], w: 1.6 }], box: [[0, -0.5], [12, 4.5]], pad: 1.0, aspect: 2.0 }),
      cap: u < 1 ? "a rectangle and a semicircle…" : "…one compound shape" }; },
  area: (t) => { const u = Math.min(1, (t % 4) / 2.5); return { spec: CIRC({ polys: [{ p: [[0, 0], [6 * u, 0], [6 * u, 4], [0, 4]], fill: GOLDC7 }], sectors: u >= 1 ? [{ c: [6, 2], r: 2, from: -90, to: 90, fill: GOLDC7 }] : [], segs: [{ a: [0, 0], b: [6, 0], w: 1.2 }, { a: [6, 4], b: [0, 4], w: 1.2 }, { a: [0, 0], b: [0, 4], w: 1.2 }], arcs: [{ c: [6, 2], r: 2, from: -90, to: 90, col: INKC7, w: 1.2 }], box: [[0, -0.5], [8.5, 4.5]], pad: 1.2, aspect: 2.0 }), cap: u < 1 ? "filling the space inside…" : "rectangle + semicircle: <b>cm²</b>" }; },
  perimeter: (t) => { const u = (t % 4) / 3, th = 100, segs = [], arcs = []; const a = OC([0, 0], 4, 0), b = OC([0, 0], 4, th), L1 = 4, L2 = (th / 360) * 2 * Math.PI * 4, tot = 2 * L1 + L2, w = Math.min(1, u) * tot;
    segs.push({ a: [0, 0], b: a, c: "#C9CEDA", w: 1.2 }, { a: [0, 0], b, c: "#C9CEDA", w: 1.2 }); arcs.push({ c: [0, 0], r: 4, from: 0, to: th, col: "#C9CEDA", w: 1.2 });
    if (w > 0) segs.push({ a: [0, 0], b: [Math.min(w, L1), 0], c: REDC7, w: 2.6 }); if (w > L1) arcs.push({ c: [0, 0], r: 4, from: 0, to: Math.max(0.5, ((w - L1) / L2) * th > th ? th : ((w - L1) / L2) * th), col: REDC7, w: 2.6 });
    if (w > L1 + L2) { const f = (w - L1 - L2) / L1; segs.push({ a: b, b: [b[0] * (1 - f), b[1] * (1 - f)], c: REDC7, w: 2.6 }); }
    return { spec: CIRC({ sectors: [{ c: [0, 0], r: 4, from: 0, to: th, fill: GOLDC7 }], segs, arcs, pts: [{ n: "O", at: [0, 0], lab: "", dot: true }], box: [[-1.5, -0.5], [4.2, 4.2]], pad: 1.4 }), cap: u < 1 ? "radius, arc, radius…" : "perimeter = <b>arc + 2 radii</b>" }; },
  "arc length": (t) => { const th = 20 + ((t * 60) % 320); return { spec: SECTC7(4, Math.round(th), { nolab: true }), cap: `${Math.round(th)}/360 of the circumference` }; },
  hypotenuse: (t) => { const k = Math.floor(t / 1.6) % 3, [a, b, c] = [[3, 4, 5], [6, 8, 10], [5, 12, 13]][k]; return { spec: CIRC({ polys: [{ p: [[0, 0], [a, 0], [0, b]], fill: GOLDC7 }], segs: [{ a: [0, 0], b: [a, 0], w: 1.4, t: `${a}`, side: 1 }, { a: [0, b], b: [0, 0], w: 1.4, t: `${b}`, side: 1 }, { a: [a, 0], b: [0, b], c: REDC7, w: 2.4, t: `${c}`, side: -1, tc: REDC7 }], angs: [{ at: [0, 0], a: [1, 0], b: [0, 1], right: true, c: INKC7 }], box: [[0, 0], [13, 13]], pad: 1.4 }), cap: `the longest side, opposite the right angle: <b>${c}</b>` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  corners: (t) => { const k = Math.floor(t / 1.8) % 3; return [{ spec: RSEMIC7(10, 6), step: "a semicircle added", cap: "60 + 4.5π = 74.1 cm²" }, { spec: CORNC7(20, 14, 5), step: "four corners cut out", cap: "280 − 25π = 201.5 cm²" }, { spec: TRISC7(6, 8, 10), step: "a triangle and a semicircle", cap: "24 + 12.5π = 63.3 cm²" }][k]; },
  arcs7: (t) => { const k = Math.floor(t / 1.8) % 3; return [{ spec: SECTC7(9, 60), step: "a sector", cap: "3π + 18 = 27.4 cm" }, { spec: TRISC7(6, 8, 10), step: "a triangle and a semicircle", cap: "6 + 8 + 5π = 29.7 cm" }, { spec: LEAFC7(10), step: "a leaf", cap: "two quarter arcs: 10π = 31.4 cm" }][k]; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const P = Math.PI, TRIP = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20]];
  function make(slot, seed) {
    const R = SEEDC7(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], nice = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-9;
    const N = (v, label) => ({ t: "num", v, label }), AR = "Area (cm²)", PR = "Perimeter (cm)", LN = "Length (cm)";
    const G = {
      "0-green-0": () => { const L = int(8, 18), w = 2 * int(2, 5); return { q: "Use the diagram. Find the area of the rectangle.", a: `${L * w} cm²`, parts: [N(L * w, AR)], graph: RSEMIC7(L, w) }; },
      "0-green-1": () => { const L = int(8, 18), w = 2 * int(2, 5), s = (P * (w / 2) ** 2) / 2; return { q: "Use the diagram. Find the area of the semicircle to 1 d.p.", a: `${D1C7(s)} cm²`, parts: [NPC7(s, (3.14 * (w / 2) ** 2) / 2, AR)], graph: RSEMIC7(L, w) }; },
      "0-green-2": () => { const L = int(8, 18), w = 2 * int(2, 5), A = L * w + (P * (w / 2) ** 2) / 2; return { q: "Use the diagram. Find the total area to 1 d.p.", a: `${D1C7(A)} cm²`, parts: [NPC7(A, L * w + (3.14 * (w / 2) ** 2) / 2, AR)], graph: RSEMIC7(L, w) }; },
      "0-yellow-0": () => { const s = int(4, 20), A = s * s - (P * s * s) / 4; return { q: `A quarter circle of radius ${s} cm is cut from a corner of a ${s} cm square. Find the area left, to 1 d.p.`, a: `${D1C7(A)} cm²`, parts: [NPC7(A, s * s - (3.14 * s * s) / 4, AR)] }; },
      "0-yellow-1": () => { const L = int(10, 30), w = int(4, 14); if (w >= L) return null; const A = L * w + P * (w / 2) ** 2; return { q: `A rectangle ${L} cm by ${w} cm has a semicircle on each ${w} cm end. Find its area to 1 d.p.`, a: `${D1C7(A)} cm²`, parts: [NPC7(A, L * w + 3.14 * (w / 2) ** 2, AR)] }; },
      "0-yellow-2": () => { const L = int(8, 20), d = 2 * int(1, 5); if (d >= L) return null; const A = L * d - (P * (d / 2) ** 2) / 2; return { q: `A semicircle of diameter ${d} cm is cut from the side of a ${L} cm by ${d} cm rectangle. Find the area left, to 1 d.p.`, a: `${D1C7(A)} cm²`, parts: [NPC7(A, L * d - (3.14 * (d / 2) ** 2) / 2, AR)] }; },
      "0-red-0": () => { const W = int(10, 25), H = int(8, 18), r = int(1, Math.floor(Math.min(W, H) / 2)), A = W * H - P * r * r; return { q: `Quarter circles of radius ${r} cm are cut from each corner of a ${W} cm by ${H} cm rectangle. Find the area left, to 1 d.p.`, a: `${D1C7(A)} cm²`, parts: [NPC7(A, W * H - 3.14 * r * r, AR)] }; },
      "0-red-1": () => { const [a, b, c] = pick(TRIP), A = (a * b) / 2 + (P * (c / 2) ** 2) / 2; return { q: `A right-angled triangle has sides ${a} cm, ${b} cm and ${c} cm. A semicircle sits on its ${c} cm side. Find the total area to 1 d.p.`, a: `${D1C7(A)} cm²`, parts: [NPC7(A, (a * b) / 2 + (3.14 * (c / 2) ** 2) / 2, AR)] }; },
      "0-red-2": () => { const s = int(4, 16), A = s * s + (P * s * s) / 2; return { q: `A square of side ${s} cm has a semicircle on every side, pointing outwards. Find its total area to 1 d.p.`, a: `${D1C7(A)} cm²`, parts: [NPC7(A, s * s + (3.14 * s * s) / 2, AR)] }; },
      "1-green-0": () => { const r = int(3, 12), th = 5 * int(6, 34), a = (th / 360) * 2 * P * r; return { q: "Use the diagram. Find the arc length to 1 d.p.", a: `${D1C7(a)} cm`, parts: [NPC7(a, (th / 360) * 6.28 * r, LN)], graph: SECTC7(r, th, { start: 20 }) }; },
      "1-green-1": () => { const r = int(3, 12), th = 5 * int(6, 34), p = (th / 360) * 2 * P * r + 2 * r; return { q: "Use the diagram. Find the perimeter of the sector to 1 d.p.", a: `${D1C7(p)} cm`, parts: [NPC7(p, (th / 360) * 6.28 * r + 2 * r, PR)], graph: SECTC7(r, th, { start: 20 }) }; },
      "1-green-2": () => { const r = int(3, 12), th = 5 * int(6, 34), A = (th / 360) * P * r * r; return { q: "Use the diagram. Find the area of the sector to 1 d.p.", a: `${D1C7(A)} cm²`, parts: [NPC7(A, (th / 360) * 3.14 * r * r, AR)], graph: SECTC7(r, th, { start: 20 }) }; },
      "1-yellow-0": () => { const th = pick([30, 45, 60, 72, 90, 120, 135, 150, 240, 270]), r = int(2, 15), p = (th / 360) * 2 * P * r + 2 * r; return { q: `A ${th}° sector has radius ${r} cm. Find its perimeter to 1 d.p.`, a: `${D1C7(p)} cm`, parts: [NPC7(p, (th / 360) * 6.28 * r + 2 * r, PR)] }; },
      "1-yellow-1": () => { const r = int(2, 20), p = P * r + 2 * r; return { q: `A semicircle has radius ${r} cm. Find its perimeter to 1 d.p.`, a: `${D1C7(p)} cm`, parts: [NPC7(p, 3.14 * r + 2 * r, PR)] }; },
      "1-yellow-2": () => { const th = pick([30, 45, 60, 90, 120, 180, 270]), r = int(2, 15), k = (th / 360) * 2 * r; if (!nice(k)) return null; return { q: `A ${th}° sector has radius ${r} cm. Write its arc length in terms of π: __π cm.`, a: `${NC7(k)}π cm`, parts: [N(Math.round(k * 100) / 100, "Arc = __π (cm)")] }; },
      "1-red-0": () => { const [a, b, c] = pick(TRIP), p = a + b + (P * c) / 2; return { q: `A right-angled triangle has sides ${a} cm, ${b} cm and ${c} cm, with a semicircle on its ${c} cm side. Find the perimeter of the shape to 1 d.p.`, a: `${D1C7(p)} cm`, parts: [NPC7(p, a + b + (3.14 * c) / 2, PR)] }; },
      "1-red-1": () => { const s = int(3, 16), A = (P * s * s) / 2 - s * s; return { q: `Two quarter circles of radius ${s} cm are drawn from opposite corners of a ${s} cm square. Find the area of the leaf where they overlap, to 1 d.p.`, a: `${D1C7(A)} cm²`, parts: [NPC7(A, (3.14 * s * s) / 2 - s * s, AR)] }; },
      "1-red-2": () => { const r = int(2, 12), th = pick([30, 45, 60, 90, 120, 150, 180, 240]), k = (th / 360) * 2 * r; if (!nice(k)) return null; return { q: `A sector of radius ${r} cm has perimeter ${2 * r} + ${NC7(k)}π cm. Find its angle.`, a: `${th}°`, parts: [N(th, "Angle (°)")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Length × width.", look: [/rectangle/] }, "0-green-1": { how: 0, t: "½ × π × r². The radius is half the end of the rectangle.", look: [/semicircle/] },
    "0-green-2": { how: 0, t: "Rectangle + semicircle.", look: [/total/] }, "0-yellow-0": { how: 1, t: "Square − quarter circle (¼ × π × r²).", look: [/quarter/] },
    "0-yellow-1": { how: 0, t: "Two semicircles make one circle.", look: [/each/] }, "0-yellow-2": { how: 1, t: "Rectangle − semicircle. Halve the diameter first.", look: [/cut/] },
    "0-red-0": { how: 2, t: "The four corners make one whole circle.", look: [/corner/] }, "0-red-1": { how: 0, t: "Triangle (½ × the two short sides) + semicircle on the longest side.", look: [/triangle/] },
    "0-red-2": { how: 0, t: "Four semicircles make two whole circles.", look: [/every/] }, "1-green-0": { how: 0, t: "Angle ÷ 360 × 2 × π × r.", look: [/arc/] },
    "1-green-1": { how: 0, t: "Arc + two radii.", look: [/perimeter/] }, "1-green-2": { how: 0, t: "Angle ÷ 360 × π × r².", look: [/area/] },
    "1-yellow-0": { how: 0, t: "Arc (angle ÷ 360 × 2πr) + 2r.", look: [/perimeter/] }, "1-yellow-1": { how: 0, t: "Half of 2πr, plus the diameter.", look: [/semicircle/] },
    "1-yellow-2": { how: 0, t: "Angle ÷ 360 × 2r, in front of π.", look: [/π/] }, "1-red-0": { how: 1, t: "The two short sides + half of π × the longest side.", look: [/perimeter/] },
    "1-red-1": { how: 2, t: "Two quarter circles − the square.", look: [/leaf/] }, "1-red-2": { how: 0, t: "The arc is the π part. What fraction of 2πr is it?", look: [/angle/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Area and perimeter of compound shapes", intro: "A new question every time. Pick your level. Give answers to 1 d.p.",
  note: "Easy: an area with a semicircle. Medium: a sector's perimeter. Hard: four corners cut out.",
  make(level) {
    const R = SEEDC7(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), P = Math.PI;
    if (level === "easy") { const L = int(8, 18), w = 2 * int(2, 5), A = L * w + (P * (w / 2) ** 2) / 2; return { q: "Find the area of the shape to 1 d.p.", ans: R1C7(A), work: `${L} × ${w} + ½ × π × ${w / 2}² = ${D1C7(A)} cm².`, spec: RSEMIC7(L, w) }; }
    if (level === "medium") { const r = int(3, 12), th = 5 * int(6, 34), p = (th / 360) * 2 * P * r + 2 * r; return { q: "Find the perimeter of the sector to 1 d.p.", ans: R1C7(p), work: `${th}/360 × 2 × π × ${r} + ${2 * r} = ${D1C7(p)} cm.`, spec: SECTC7(r, th, { start: 20 }) }; }
    const W = int(10, 25), H = int(8, 18), r = int(1, Math.floor(Math.min(W, H) / 2)), A = W * H - P * r * r; return { q: `Quarter circles of radius ${r} cm are cut from each corner of the ${W} cm by ${H} cm rectangle. Find the area left, to 1 d.p.`, ans: R1C7(A), work: `${W} × ${H} − π × ${r}² = ${D1C7(A)} cm².`, spec: CORNC7(W, H, r) };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1, Silver 1 and 4, and Gold 1 and 5 use these diagrams.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }, { label: "Silver 1", spec: L.tiered.silver[0][3].graph }, { label: "Silver 4", spec: L.tiered.silver[3][3].graph }, { label: "Gold 1", spec: L.tiered.gold[0][3].graph }, { label: "Gold 5", spec: L.tiered.gold[4][3].graph }] };

// ---------- Build it up: the perimeter of a sector ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC7(Math.floor(Math.random() * 1e9)); return { th: [60, 90, 120, 45, 30, 150][Math.floor(R() * 6)], r: 3 + Math.floor(R() * 10) }; };
  const s1 = (M) => ({ kind: "num", ans: R1C7(2 * Math.PI * M.r), alt: [Math.round(2 * Math.PI * M.r * 100) / 100], label: "The whole circumference (1 d.p.)", why: () => `2 × π × ${M.r}`, hint: "C = 2πr" });
  const s2 = (M) => ({ kind: "num", ans: R1C7((M.th / 360) * 2 * Math.PI * M.r), alt: [Math.round((M.th / 360) * 2 * Math.PI * M.r * 100) / 100], label: "The arc (1 d.p.)", why: () => `${M.th}/360 of it`, hint: "the same fraction as the angle" });
  const s3 = (M) => ({ kind: "num", ans: R1C7((M.th / 360) * 2 * Math.PI * M.r + 2 * M.r), alt: [Math.round(((M.th / 360) * 2 * Math.PI * M.r + 2 * M.r) * 100) / 100], label: "The perimeter (1 d.p.)", why: () => `arc + ${M.r} + ${M.r}`, hint: "add the two radii" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A ${M.th}° sector has radius ${M.r} cm. Find its perimeter to 1 d.p.`, spec: SECTC7(M.r, M.th), steps: steps(M) }; } });
  return { 1: { title: "the perimeter of a sector", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The circumference", "New: 2πr.", (M) => [s1(M)]), card("The arc", "New: the fraction of it.", (M) => [s1(M), s2(M)]), card("The perimeter", "New: add two radii.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
