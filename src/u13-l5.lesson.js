// U13-L5 Area of circles: lesson-specific interactive code
const SEEDC5 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NC5 = (v) => { v = Math.round(v * 100) / 100; return String(v); };
const R1C5 = (x) => Math.round(x * 10 + 1e-9) / 10, D1C5 = (x) => R1C5(x).toFixed(1);
// an answer rounded to 1 d.p.: also accept 2 d.p., and the same working with π = 3.14
const NPC5 = (exact, w314, label) => ({ t: "num", v: R1C5(exact), alt: [Math.round(exact * 100) / 100, R1C5(w314), Math.round(w314 * 100) / 100], label });
const BLUEC5 = "#3E7BFA", REDC5 = "#E5484D", INKC5 = "#23264A", GOLDC5 = "#F2B33D", TEALC5 = "#0F9D8A";
const CMC5 = (v) => `${NC5(v)} cm`;

// ---------- diagrams (mirror u13lib/draw5.py) ----------
const CPTC5 = (c, r, cw, n = 72) => { const p = []; for (let i = 0; i < n; i++) p.push([+(c[0] + r * Math.cos((2 * Math.PI * i) / n)).toFixed(4), +(c[1] + r * Math.sin((2 * Math.PI * i) / n)).toFixed(4)]); return cw ? p.reverse() : p; };
const HOLESC5 = (outer, inner) => { let p = [...outer, outer[0]]; inner.forEach((h) => (p = p.concat(h, [h[0], outer[0]]))); return p; };
const CIRCRC5 = (o) => { const R = 4, s = o.r != null ? { a: [0, 0], b: OC([0, 0], R, 30), c: BLUEC5, w: 1.6, t: o.lab || CMC5(o.r), side: -1, tc: BLUEC5 } : { a: OC([0, 0], R, 210), b: OC([0, 0], R, 30), c: BLUEC5, w: 1.6, t: o.lab || CMC5(o.d), side: -1, tc: BLUEC5, tf: 0.3 };
  return CIRC({ polys: [{ p: CPTC5([0, 0], R), fill: GOLDC5 }], circles: [{ c: [0, 0], r: R, w: 1.4 }], pts: [{ n: "O", at: [0, 0], lp: 250 }], segs: [s], pad: 1.6 }); };
const RINGC5 = (R, r, o = {}) => { const k = 4 / R, ri = r * k, segs = o.nolab ? [] : [{ a: [0, 0], b: OC([0, 0], 4, 30), c: BLUEC5, w: 1.5, t: CMC5(o.d ? 2 * R : R), side: -1, tc: BLUEC5, tf: 0.75 }, { a: [0, 0], b: OC([0, 0], ri, 160), c: REDC5, w: 1.5, t: CMC5(o.d ? 2 * r : r), side: 1, tc: REDC5 }];
  return CIRC({ polys: [{ p: HOLESC5(CPTC5([0, 0], 4), [CPTC5([0, 0], ri, true)]), fill: GOLDC5 }], circles: [{ c: [0, 0], r: 4, w: 1.4 }, { c: [0, 0], r: ri, w: 1.2 }], segs, pts: [{ n: "O", at: [0, 0], lab: "", dot: true }], box: [[-4, -4], [4, 4]], pad: 1.4 }); };
const SQCC5 = (s) => { const h = 4, sq = [[-h, -h], [h, -h], [h, h], [-h, h]];
  return CIRC({ polys: [{ p: HOLESC5(sq, [CPTC5([0, 0], h, true)]), fill: GOLDC5 }], circles: [{ c: [0, 0], r: h, w: 1.4 }], segs: sq.map((p, i) => ({ a: p, b: sq[(i + 1) % 4], c: INKC5, w: 1.4, t: i === 0 ? CMC5(s) : null, side: 1 })), pts: [{ n: "O", at: [0, 0], lab: "", dot: false }], box: [[-h, -h], [h, h]], pad: 1.6 }); };
const TWOINC5 = (R) => CIRC({ polys: [{ p: HOLESC5(CPTC5([0, 0], 4), [CPTC5([-2, 0], 2, true), CPTC5([2, 0], 2, true)]), fill: GOLDC5 }], circles: [{ c: [0, 0], r: 4, w: 1.4 }, { c: [-2, 0], r: 2, w: 1.2 }, { c: [2, 0], r: 2, w: 1.2 }],
  segs: [{ a: [0, 0], b: OC([0, 0], 4, 60), c: BLUEC5, w: 1.5, t: CMC5(R), side: -1, tc: BLUEC5 }], pts: [{ n: "O", at: [0, 0], lab: "", dot: true }], box: [[-4, -4], [4, 4]], pad: 1.4 });
const RSQC5 = (r) => { const R = 4; return CIRC({ polys: [{ p: CPTC5([0, 0], R), fill: GOLDC5, op: 0.3 }, { p: [[0, 0], [R, 0], [R, R], [0, R]], fill: BLUEC5, op: 0.35 }], circles: [{ c: [0, 0], r: R, w: 1.4 }],
  segs: [{ a: [0, 0], b: [R, 0], c: BLUEC5, w: 1.6, t: r != null ? CMC5(r) : "r", side: 1, tc: BLUEC5 }, { a: [R, 0], b: [R, R], c: BLUEC5, w: 1.2 }, { a: [R, R], b: [0, R], c: BLUEC5, w: 1.2 }, { a: [0, R], b: [0, 0], c: BLUEC5, w: 1.2 }],
  texts: [{ at: [R / 2, R / 2], t: r != null ? `${NC5(r * r)} cm²` : "r²", s: 1.1, c: BLUEC5 }], pts: [{ n: "O", at: [0, 0], lp: 225 }], box: [[-R, -R], [R, R]], pad: 1.4 }); };
// a circle of n slices, part-way (u from 0 to 1) to laid out alternately: nearly a rectangle r tall and πr wide
const SLICEMC5 = (n, u, o = {}) => { const r = 4, th = 360 / n, c = 2 * r * Math.sin(Math.PI / n), h = r * Math.cos(Math.PI / n), x0 = r + 1.5, secs = [], W = (n / 2) * c + c / 2;
  for (let i = 0; i < n; i++) { const k = Math.floor(i / 2), A1 = i % 2 ? [x0 + (k + 1) * c, 0] : [x0 + k * c + c / 2, h], b1 = i % 2 ? 90 : -90, A0 = [0, h / 2], b0 = (i + 0.5) * th;
    let d = ((b1 - b0) % 360 + 540) % 360 - 180; const A = [A0[0] + (A1[0] - A0[0]) * u, A0[1] + (A1[1] - A0[1]) * u], b = b0 + d * u;
    secs.push({ c: A, r, from: b - th / 2, to: b + th / 2, fill: i % 2 ? BLUEC5 : GOLDC5, op: 0.55 }); }
  const segs = u > 0.98 && o.lab !== false ? [{ a: [x0, -1.3], b: [x0 + W, -1.3], c: REDC5, w: 1.2, t: "πr", side: 1, tc: REDC5 }, { a: [x0 + W + 0.5, 0], b: [x0 + W + 0.5, h], c: BLUEC5, w: 1.2, t: "r", side: 1, tc: BLUEC5 }] : [];
  return CIRC({ sectors: secs, segs, pts: [{ n: "o", at: [0, 0], lab: "", dot: false }], box: [[-r, -r + h / 2 - 0.1], [x0 + W + 0.6, r + h / 2]], pad: 1.0, aspect: 2.2 }); };

// ---------- explorer: where A = πr² comes from ----------
// Count squares → slices rearranged → a ring from two concentric circles.
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const W = 720, H = 360;
  const STEPS = [
    { k: "count", t: "Count squares", how: "Pick a radius. Each square is 1 cm². A square counts if at least half of it is inside the circle: whole squares are green, more-than-half squares are yellow. Try three different sizes.", mode: "count" },
    { k: "pattern", t: "Spot the pattern", how: "Look at the last column of the table. What do you notice?", mode: "count" },
    { k: "slices", t: "Slice and rearrange", how: "Cut the circle into 24 or more slices, then drag the slider (or drag across the picture) to rearrange them.", mode: "slices" },
    { k: "ring", t: "Make a ring", how: "Drag the blue dot (big circle) and the red dot (small circle) to make a ring with area 27π cm².", mode: "ring" },
  ];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><svg data-svg viewBox="0 0 ${W} ${H}" style="width:100%;flex:none;aspect-ratio:${W}/${H};height:auto;touch-action:none;user-select:none;background:#fff;border-radius:18px" role="img" aria-label="Area of a circle explorer"></svg><div data-tab style="margin-top:6px;font-size:15px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div><div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), svg = q("[data-svg]");
  let mode = "count", r = 4, rows = [], n = 8, u = 0, Rr = 5, rr = 2, step = 0, done = false, freeMode = false, fb = "", drag = null;
  const svgPt = (e) => { const m = svg.getScreenCTM().inverse(), p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const v = p.matrixTransform(m); return [v.x, v.y]; };
  // each 1 cm square: whole (2), at least half inside (1: counted), less than half (0: not counted)
  const CNT = {}, countOf = (R) => { if (CNT[R]) return CNT[R]; let full = 0, half = 0; const cells = [];
    for (let i = -R; i < R; i++) for (let j = -R; j < R; j++) { let ins = 0; for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) if (Math.hypot(i + (a + 0.5) / 10, j + (b + 0.5) / 10) < R) ins++;
      if (ins === 100) { full++; cells.push([i, j, 2]); } else if (ins >= 50) { half++; cells.push([i, j, 1]); } else if (ins > 0) cells.push([i, j, 0]); }
    return (CNT[R] = { full, half, est: full + half, cells }); };
  const record = () => { const c = countOf(r); if (!rows.some((x) => x.r === r)) { rows.push({ r, est: c.est }); rows.sort((a, b) => a.r - b.r); } };
  function ctl() {
    let h = freeMode ? ["count", "slices", "ring"].map((m) => `<button type="button" data-mode="${m}" style="${m === mode ? "background:#23264A;color:#fff;border-color:#23264A" : ""}">${{ count: "Count squares", slices: "Slices", ring: "Ring" }[m]}</button>`).join("") + `<span style="width:12px"></span>` : "";
    if (mode === "count") h += `<span style="font-weight:800">Radius:</span>` + [4, 6, 8, 10, 12].map((x) => `<button type="button" data-r="${x}" style="${x === r ? "background:#23264A;color:#fff;border-color:#23264A" : ""}">${x} cm</button>`).join("");
    if (mode === "slices") h += `<span style="font-weight:800">Slices:</span>` + [4, 8, 16, 24, 36].map((x) => `<button type="button" data-n="${x}" style="${x === n ? "background:#23264A;color:#fff;border-color:#23264A" : ""}">${x}</button>`).join("") +
      `<label style="display:flex;align-items:center;gap:6px;font-weight:800">Rearrange <input data-u type="range" min="0" max="100" value="${Math.round(u * 100)}" style="width:160px"></label>`;
    if (mode === "ring") h += `<span style="font-weight:700">Drag the dots. Radii snap to whole centimetres.</span>`;
    q("[data-ctl]").innerHTML = h;
    host.querySelectorAll("[data-mode]").forEach((b) => (b.onclick = () => { mode = b.dataset.mode; fb = ""; render(); }));
    host.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => { r = +b.dataset.r; record(); check(); render(); }));
    host.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => { n = +b.dataset.n; check(); render(); }));
    const sl = q("[data-u]"); if (sl) sl.oninput = () => { u = +sl.value / 100; check(); draw(); panel(); };
  }
  function draw() {
    let g = "";
    if (mode === "count") { const S = 160 / r, cx = 190, cy = 180, c = countOf(r);
      for (let i = -r; i < r; i++) for (let j = -r; j < r; j++) g += `<rect x="${cx + i * S}" y="${cy + j * S}" width="${S}" height="${S}" fill="none" stroke="#DCE2EE" stroke-width="1"/>`;
      c.cells.forEach(([i, j, k]) => (g += `<rect x="${cx + i * S}" y="${cy - (j + 1) * S}" width="${S}" height="${S}" fill="${k === 2 ? TEALC5 : k === 1 ? GOLDC5 : "#C9CEDA"}" fill-opacity="${k === 2 ? 0.4 : k === 1 ? 0.6 : 0.35}" stroke="#fff" stroke-width="1"/>`));
      g += `<rect x="${cx}" y="${cy - r * S}" width="${r * S}" height="${r * S}" fill="${BLUEC5}" fill-opacity=".12" stroke="${BLUEC5}" stroke-width="3"/><text x="${cx + (r * S) / 2}" y="${cy - (r * S) / 2 + 8}" text-anchor="middle" font-size="22" font-weight="900" fill="${BLUEC5}" stroke="#fff" stroke-width="4" paint-order="stroke">r²</text>`;
      g += `<circle cx="${cx}" cy="${cy}" r="${r * S}" fill="none" stroke="${REDC5}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="4" fill="${INKC5}"/>`;
      const X = 410; g += `<text x="${X}" y="60" font-size="22" font-weight="900" fill="${INKC5}">r = ${r} cm, so r² = ${r * r} cm²</text>`;
      g += `<text x="${X}" y="105" font-size="20" font-weight="800" fill="${TEALC5}">Whole squares: ${c.full}</text><text x="${X}" y="140" font-size="20" font-weight="800" fill="#B7791F">At least half in: ${c.half}</text>`;
      g += `<text x="${X}" y="185" font-size="19" font-weight="800" fill="${INKC5}">Estimate ≈ ${c.full} + ${c.half}</text><text x="${X}" y="215" font-size="22" font-weight="900" fill="${REDC5}">≈ ${NC5(c.est)} cm²</text>`;
      g += `<text x="${X}" y="262" font-size="19" font-weight="800" fill="${INKC5}">Estimate ÷ r² ≈ ${(c.est / (r * r)).toFixed(2)}</text><text x="${X}" y="300" font-size="15" font-weight="700" fill="#6B7280">1 square = 1 cm²</text>`; }
    if (mode === "slices") { const R = 118, th = (2 * Math.PI) / n, c = 2 * R * Math.sin(Math.PI / n), h = R * Math.cos(Math.PI / n), C0 = [150, 180], x0 = 285, y0 = 262, Wd = (n / 2) * c + c / 2;
      for (let i = 0; i < n; i++) { const k = Math.floor(i / 2), A1 = i % 2 ? [x0 + (k + 1) * c, y0] : [x0 + k * c + c / 2, y0 - h], b1 = i % 2 ? -Math.PI / 2 : Math.PI / 2, b0 = (i + 0.5) * th;
        let d = (((b1 - b0) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; const A = [C0[0] + (A1[0] - C0[0]) * u, C0[1] + (A1[1] - C0[1]) * u], b = b0 + d * u;
        const p0 = [A[0] + R * Math.cos(b - th / 2), A[1] + R * Math.sin(b - th / 2)], p1 = [A[0] + R * Math.cos(b + th / 2), A[1] + R * Math.sin(b + th / 2)];
        g += `<path d="M${A[0].toFixed(1)} ${A[1].toFixed(1)} L${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A${R} ${R} 0 0 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} Z" fill="${i % 2 ? BLUEC5 : GOLDC5}" fill-opacity=".6" stroke="#fff" stroke-width="1"/>`; }
      if (u > 0.98) { g += `<line x1="${x0}" y1="${y0 + 22}" x2="${x0 + Wd}" y2="${y0 + 22}" stroke="${REDC5}" stroke-width="3"/><text x="${x0 + Wd / 2}" y="${y0 + 52}" text-anchor="middle" font-size="20" font-weight="900" fill="${REDC5}">half the circumference = πr</text>`;
        g += `<line x1="${x0 + Wd + 16}" y1="${y0}" x2="${x0 + Wd + 16}" y2="${y0 - h}" stroke="${BLUEC5}" stroke-width="3"/><text x="${x0 + Wd + 26}" y="${y0 - h / 2 + 8}" font-size="22" font-weight="900" fill="${BLUEC5}">r</text>`; }
      g += `<text x="24" y="40" font-size="20" font-weight="900" fill="${INKC5}">${n} slices</text>`; }
    if (mode === "ring") { const S = 26, cx = 220, cy = 180, aB = -30, aR = 200, pB = [cx + Rr * S * Math.cos((aB * Math.PI) / 180), cy + Rr * S * Math.sin((aB * Math.PI) / 180)], pR = [cx + rr * S * Math.cos((aR * Math.PI) / 180), cy + rr * S * Math.sin((aR * Math.PI) / 180)];
      g += `<path d="M${cx + Rr * S} ${cy} A${Rr * S} ${Rr * S} 0 1 0 ${cx - Rr * S} ${cy} A${Rr * S} ${Rr * S} 0 1 0 ${cx + Rr * S} ${cy} M${cx + rr * S} ${cy} A${rr * S} ${rr * S} 0 1 1 ${cx - rr * S} ${cy} A${rr * S} ${rr * S} 0 1 1 ${cx + rr * S} ${cy} Z" fill="${GOLDC5}" fill-opacity=".45" fill-rule="evenodd"/>`;
      g += `<circle cx="${cx}" cy="${cy}" r="${Rr * S}" fill="none" stroke="${BLUEC5}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${rr * S}" fill="none" stroke="${REDC5}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="4" fill="${INKC5}"/>`;
      g += `<line x1="${cx}" y1="${cy}" x2="${pB[0]}" y2="${pB[1]}" stroke="${BLUEC5}" stroke-width="2"/><line x1="${cx}" y1="${cy}" x2="${pR[0]}" y2="${pR[1]}" stroke="${REDC5}" stroke-width="2"/>`;
      g += `<circle cx="${pB[0]}" cy="${pB[1]}" r="11" fill="${BLUEC5}" stroke="#fff" stroke-width="3" style="cursor:grab"/><circle cx="${pR[0]}" cy="${pR[1]}" r="11" fill="${REDC5}" stroke="#fff" stroke-width="3" style="cursor:grab"/>`;
      const X = 420; g += `<text x="${X}" y="70" font-size="20" font-weight="900" fill="${BLUEC5}">Big circle: π × ${Rr}² = ${Rr * Rr}π</text><text x="${X}" y="110" font-size="20" font-weight="900" fill="${REDC5}">Small circle: π × ${rr}² = ${rr * rr}π</text>`;
      g += `<text x="${X}" y="160" font-size="20" font-weight="900" fill="${INKC5}">Ring: ${Rr * Rr}π − ${rr * rr}π</text><text x="${X}" y="195" font-size="22" font-weight="900" fill="#B7791F">= ${Rr * Rr - rr * rr}π = ${D1C5(Math.PI * (Rr * Rr - rr * rr))} cm²</text>`;
      g += `<text x="${X}" y="245" font-size="15" font-weight="700" fill="#6B7280">Not π × (${Rr} − ${rr})² = ${(Rr - rr) ** 2}π</text>`; }
    svg.innerHTML = g;
  }
  function panel() {
    q("[data-tab]").innerHTML = mode === "count" ? `<table style="border-collapse:collapse;width:100%"><tr>${["Radius r", "r²", "Estimated area", "Estimate ÷ r²"].map((h) => `<th style="text-align:left;padding:3px 6px;border-bottom:2px solid #23264A">${h}</th>`).join("")}</tr>` +
      (rows.length ? rows.map((x) => `<tr><td style="padding:3px 6px">${x.r} cm</td><td style="padding:3px 6px">${x.r * x.r} cm²</td><td style="padding:3px 6px">${NC5(x.est)} cm²</td><td style="padding:3px 6px;font-weight:900;color:${REDC5}">${(x.est / (x.r * x.r)).toFixed(2)}</td></tr>`).join("") : `<tr><td colspan="4" style="padding:8px;color:#6B7280">Pick a radius to add a row.</td></tr>`) + "</table>" : "";
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Switch between the three pictures. Count squares for any radius, rearrange any number of slices, or build any ring." : STEPS[step].how;
    q("[data-fb]").innerHTML = fb;
    q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
  }
  function render() { ctl(); draw(); panel(); }
  function check() {
    if (freeMode) { if (mode === "ring") fb = `Ring area = π × (${Rr}² − ${rr}²) = ${Rr * Rr - rr * rr}π cm².`; return; }
    const K = STEPS[step].k;
    if (K === "count") { const c = countOf(r); fb = `r = ${r}: about ${NC5(c.est)} cm², which is ${(c.est / (r * r)).toFixed(2)} lots of r².${rows.length < 3 ? ` ${3 - rows.length} more size${3 - rows.length > 1 ? "s" : ""} to go.` : ""}`; if (rows.length >= 3) { done = true; fb += " ✓ Three sizes recorded."; } }
    if (K === "pattern") { done = true; fb = `✓ Each estimate is just over 3 lots of r². Counting squares is rough, but the exact number is the same for every circle: <b>π = 3.14…</b> So <b>A = π × r²</b>.`; }
    if (K === "slices") { if (n >= 24 && u > 0.98) { done = true; fb = `✓ With ${n} slices it's nearly a rectangle. Its height is the radius, <b>r</b>. Its width is half the circumference: half of 2πr = <b>πr</b>. Area = πr × r = <b>πr²</b>.`; }
      else if (u > 0.98) fb = `A wavy shape, r tall and πr wide. Use more slices to make it straighter.`; else fb = ""; }
    if (K === "ring") { if (Rr === 6 && rr === 3) { done = true; fb = `✓ π × 6² − π × 3² = 36π − 9π = <b>27π cm²</b> = ${D1C5(27 * Math.PI)} cm². Whole − hole: square each radius first.`; }
      else fb = `This ring is ${Rr * Rr - rr * rr}π cm². ${Rr * Rr - rr * rr < 27 ? "Make it bigger." : "Make it smaller."}`; }
  }
  svg.addEventListener("pointerdown", (e) => { const p = svgPt(e); e.preventDefault();
    if (mode === "slices") { drag = { kind: "u", x: p[0], u0: u }; svg.setPointerCapture(e.pointerId); return; }
    if (mode === "ring") { const S = 26, cx = 220, cy = 180, pB = [cx + Rr * S * Math.cos(-Math.PI / 6), cy + Rr * S * Math.sin(-Math.PI / 6)], pR = [cx + rr * S * Math.cos((200 * Math.PI) / 180), cy + rr * S * Math.sin((200 * Math.PI) / 180)];
      const dB = Math.hypot(p[0] - pB[0], p[1] - pB[1]), dR = Math.hypot(p[0] - pR[0], p[1] - pR[1]); if (Math.min(dB, dR) > 34) return;
      drag = { kind: dB <= dR ? "R" : "r" }; svg.setPointerCapture(e.pointerId); } });
  svg.addEventListener("pointermove", (e) => { if (!drag) return; const p = svgPt(e);
    if (drag.kind === "u") { u = Math.max(0, Math.min(1, drag.u0 + (p[0] - drag.x) / 300)); const sl = q("[data-u]"); if (sl) sl.value = Math.round(u * 100); }
    else { const v = Math.round(Math.hypot(p[0] - 220, p[1] - 180) / 26); if (drag.kind === "R") Rr = Math.max(Math.max(2, rr + 1), Math.min(6, v)); else rr = Math.max(1, Math.min(Rr - 1, v)); }
    check(); draw(); panel(); });
  const up = () => { drag = null; };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  host.querySelectorAll("[data-b]").forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; done = false; fb = ""; if (step >= STEPS.length) { freeMode = true; fb = "Try: which ring is bigger, radii 6 and 5, or radii 3 and 1?"; } else { mode = STEPS[step].mode; check(); } }
    if (k === "free") { freeMode = true; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; done = false; rows = []; r = 4; n = 8; u = 0; Rr = 5; rr = 2; mode = "count"; fb = ""; }
    render(); }));
  render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  area: (t) => { const k = Math.floor((t * 3) % 15) + 1, cells = []; for (let i = 0; i < k; i++) { const x = i % 5, y = Math.floor(i / 5); cells.push({ p: [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], fill: GOLDC5, op: 0.5 }); }
    return { spec: CIRC({ polys: cells, segs: [{ a: [0, 0], b: [5, 0], w: 1.4, t: "5 cm", side: 1 }, { a: [5, 0], b: [5, 3], w: 1.4, t: "3 cm", side: 1 }, { a: [5, 3], b: [0, 3], w: 1.4 }, { a: [0, 3], b: [0, 0], w: 1.4 }], box: [[0, 0], [5, 3]], pad: 2.0, aspect: 1.5 }), cap: k < 15 ? `${k} squares so far…` : "<b>15 cm²</b> of space inside" }; },
  "radius squared": (t) => { const r = 2 + 2 * (0.5 + 0.5 * Math.sin(t * 1.2)); return { spec: CIRC({ polys: [{ p: [[0, 0], [r, 0], [r, r], [0, r]], fill: BLUEC5, op: 0.35 }], circles: [{ c: [0, 0], r, w: 1.2, col: "#C9CEDA" }], segs: [{ a: [0, 0], b: [r, 0], c: BLUEC5, w: 1.6, t: "r", side: 1, tc: BLUEC5 }], texts: [{ at: [r / 2, r / 2], t: "r²", c: BLUEC5, s: 1.1 }], box: [[-4, -4], [4, 4]], pad: 1.2 }), cap: `r = ${r.toFixed(1)} cm, r² = ${(r * r).toFixed(1)} cm²` }; },
  "pi (π)": (t) => { const u = Math.max(0, Math.min(1, Math.sin(t * 0.9) * 0.8 + 0.5)); return { spec: SLICEMC5(16, u), cap: u > 0.98 ? "πr wide, r tall: <b>A = πr²</b>" : "rearranging the slices…" }; },
  concentric: (t) => { const s = 0.5 + 0.5 * Math.sin(t * 1.5); return { spec: CIRC({ circles: [1.2, 2.4, 3.6].map((r, i) => ({ c: [0, 0], r: r * (0.85 + 0.15 * (i === Math.floor(t) % 3 ? s : 0)), w: 1.4, col: [REDC5, BLUEC5, TEALC5][i] })), pts: [{ n: "O", at: [0, 0], lp: 270 }], box: [[-4, -4], [4, 4]], pad: 1.2 }), cap: "all the circles share the centre <b>O</b>" }; },
  "ring (annulus)": (t) => { const r = 1 + 2.4 * (0.5 + 0.5 * Math.sin(t * 1.1)); return { spec: CIRC({ polys: [{ p: HOLESC5(CPTC5([0, 0], 4), [CPTC5([0, 0], r, true)]), fill: GOLDC5 }], circles: [{ c: [0, 0], r: 4, w: 1.4 }, { c: [0, 0], r, w: 1.2 }], box: [[-4, -4], [4, 4]], pad: 1.2 }), cap: "ring = <b>big circle − small circle</b>" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  slice: (t) => { const u = Math.max(0, Math.min(1, Math.sin(t * 0.8) * 0.8 + 0.5)); return { spec: SLICEMC5(24, u), step: "24 slices", cap: u > 0.98 ? "πr × r = πr²" : "rearranging…" }; },
  rings: (t) => { const k = Math.floor(t / 1.8) % 3; return [{ spec: RINGC5(5, 3), step: "a ring", cap: "25π − 9π = 16π" }, { spec: SQCC5(10), step: "a circle in a square", cap: "100 − 25π = 21.5 cm²" }, { spec: TWOINC5(6), step: "two circles inside one", cap: "36π − 18π = 18π" }][k]; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const P = Math.PI;
  function make(slot, seed) {
    const R = SEEDC5(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), half = (a, b) => int(2 * a, 2 * b) / 2;
    const N = (v, label) => ({ t: "num", v, label }), AR = "Area (cm²)", PI_ = "A = __π (cm²)", CM = "Length (cm)";
    const G = {
      "0-green-0": () => { const r = int(3, 15); return { q: "Use the diagram. Write the area in terms of π: A = __π cm².", a: `${r * r}π cm²`, parts: [N(r * r, PI_)], graph: CIRCRC5({ r }) }; },
      "0-green-1": () => { const r = int(3, 15); return { q: "Use the diagram. Find the area to 1 d.p.", a: `${D1C5(P * r * r)} cm²`, parts: [NPC5(P * r * r, 3.14 * r * r, AR)], graph: CIRCRC5({ r }) }; },
      "0-green-2": () => { const r = int(3, 15); return { q: "Use the diagram. Estimate the area using π ≈ 3.", a: `${3 * r * r} cm²`, parts: [N(3 * r * r, AR)], graph: CIRCRC5({ r }) }; },
      "0-yellow-0": () => { const r = half(2, 15); return { q: `A circle has radius ${NC5(r)} cm. Find its area to 1 d.p.`, a: `${D1C5(P * r * r)} cm²`, parts: [NPC5(P * r * r, 3.14 * r * r, AR)] }; },
      "0-yellow-1": () => { const d = int(4, 30); return { q: `A circle has diameter ${d} cm. Find its area to 1 d.p.`, a: `${D1C5((P * d * d) / 4)} cm²`, parts: [NPC5((P * d * d) / 4, (3.14 * d * d) / 4, AR)] }; },
      "0-yellow-2": () => { const d = int(3, 21); return { q: `A circle has diameter ${d} cm. Write its area in terms of π: A = __π cm².`, a: `${NC5((d * d) / 4)}π cm²`, parts: [N((d * d) / 4, PI_)] }; },
      "0-red-0": () => { const A = int(20, 500); return { q: `A circle has area ${A} cm². Find its radius to 1 d.p.`, a: `${D1C5(Math.sqrt(A / P))} cm`, parts: [NPC5(Math.sqrt(A / P), Math.sqrt(A / 3.14), CM)] }; },
      "0-red-1": () => { const k = int(2, 15), dia = R() < 0.5; return { q: `A circle has area ${k * k}π cm². Find its ${dia ? "diameter" : "radius"}.`, a: CMC5(dia ? 2 * k : k), parts: [N(dia ? 2 * k : k, CM)] }; },
      "0-red-2": () => { const a = int(1, 5), m = int(2, 5); return { q: `Circle A has radius ${a} cm. Circle B has radius ${a * m} cm. How many times bigger is B's area than A's?`, a: `${m * m}`, parts: [N(m * m, "Times bigger")] }; },
      "1-green-0": () => { const Rr = int(4, 12), r = int(1, Rr - 2); return { q: "Use the diagram. Write the area of the big circle in terms of π: __π cm².", a: `${Rr * Rr}π cm²`, parts: [N(Rr * Rr, "Big circle = __π (cm²)")], graph: RINGC5(Rr, r) }; },
      "1-green-1": () => { const Rr = int(4, 12), r = int(1, Rr - 2); return { q: "Use the diagram. Write the area of the small circle in terms of π: __π cm².", a: `${r * r}π cm²`, parts: [N(r * r, "Small circle = __π (cm²)")], graph: RINGC5(Rr, r) }; },
      "1-green-2": () => { const Rr = int(4, 12), r = int(1, Rr - 2); return { q: "Use the diagram. Find the area of the shaded ring to 1 d.p.", a: `${D1C5(P * (Rr * Rr - r * r))} cm²`, parts: [NPC5(P * (Rr * Rr - r * r), 3.14 * (Rr * Rr - r * r), AR)], graph: RINGC5(Rr, r) }; },
      "1-yellow-0": () => { const Rr = int(4, 15), r = int(1, Rr - 1); return { q: `A ring has outer radius ${Rr} cm and inner radius ${r} cm. Find its area to 1 d.p.`, a: `${D1C5(P * (Rr * Rr - r * r))} cm²`, parts: [NPC5(P * (Rr * Rr - r * r), 3.14 * (Rr * Rr - r * r), AR)] }; },
      "1-yellow-1": () => { const s = int(4, 20); return { q: `A circle fits exactly inside a square of side ${s} cm. Find the area of the square not covered by the circle, to 1 d.p.`, a: `${D1C5(s * s - (P * s * s) / 4)} cm²`, parts: [NPC5(s * s - (P * s * s) / 4, s * s - (3.14 * s * s) / 4, AR)] }; },
      "1-yellow-2": () => { const d = int(4, 24); return { q: `A semicircle has diameter ${d} cm. Find its area to 1 d.p.`, a: `${D1C5((P * d * d) / 8)} cm²`, parts: [NPC5((P * d * d) / 8, (3.14 * d * d) / 8, AR)] }; },
      "1-red-0": () => { const D = 2 * int(4, 12), d = 2 * int(1, D / 2 - 1); return { q: `A ring has outer diameter ${D} cm and inner diameter ${d} cm. Find its area to 1 d.p.`, a: `${D1C5((P * (D * D - d * d)) / 4)} cm²`, parts: [NPC5((P * (D * D - d * d)) / 4, (3.14 * (D * D - d * d)) / 4, AR)] }; },
      "1-red-1": () => { const a = int(2, 10); return { q: `Two circles of radius ${a} cm fit side by side inside a circle of radius ${2 * a} cm. Find the area inside the big circle but outside the small ones, to 1 d.p.`, a: `${D1C5(2 * P * a * a)} cm²`, parts: [NPC5(2 * P * a * a, 6.28 * a * a, AR)] }; },
      "1-red-2": () => { const Rr = int(3, 12), r = int(1, Rr - 1); return { q: `A ring has area ${Rr * Rr - r * r}π cm² and inner radius ${r} cm. Find its outer radius.`, a: CMC5(Rr), parts: [N(Rr, "Outer radius (cm)")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "A = π × r²: the number in front of π is r².", look: [/π/] }, "0-green-1": { how: 0, t: "Square the radius, multiply by π, then round.", look: [/1 d\.p/] },
    "0-green-2": { how: 0, t: "3 × r².", look: [/π ≈ 3/] }, "0-yellow-0": { how: 0, t: "π × r²: square the radius first.", look: [/radius/] },
    "0-yellow-1": { how: 1, t: "Halve the diameter first.", look: [/diameter/] }, "0-yellow-2": { how: 1, t: "Halve the diameter, then square it.", look: [/π/] },
    "0-red-0": { how: 2, t: "r² = A ÷ π, then square root.", look: [/radius/] }, "0-red-1": { how: 2, t: "The number in front of π is r².", look: [/π/] },
    "0-red-2": { how: 0, t: "Find both areas in terms of π, then divide.", look: [/bigger/] }, "1-green-0": { how: 0, t: "π × R²: the big circle's radius squared.", look: [/big/] },
    "1-green-1": { how: 0, t: "π × r²: the small circle's radius squared.", look: [/small/] }, "1-green-2": { how: 0, t: "Big circle − small circle.", look: [/ring/] },
    "1-yellow-0": { how: 0, t: "πR² − πr²: square each radius first.", look: [/ring/] }, "1-yellow-1": { how: 1, t: "Square − circle. The circle's radius is half the side.", look: [/square/] },
    "1-yellow-2": { how: 0, t: "Half of π × r². Halve the diameter first.", look: [/semicircle/] }, "1-red-0": { how: 0, t: "Halve both diameters, then big circle − small circle.", look: [/diameter/] },
    "1-red-1": { how: 2, t: "Big circle − two small circles.", look: [/side by side/] }, "1-red-2": { how: 0, t: "Big circle = ring + small circle. Then square root.", look: [/outer/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Area of circles", intro: "A new question every time. Pick your level. Give answers to 1 d.p.",
  note: "Easy: from the radius. Medium: from the diameter. Hard: a ring.",
  make(level) {
    const R = SEEDC5(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), P = Math.PI;
    if (level === "easy") { const r = int(2, 20); return { q: `A circle has radius ${r} cm. Find its area to 1 d.p.`, ans: R1C5(P * r * r), work: `A = π × ${r}² = ${r * r}π = ${D1C5(P * r * r)} cm².`, spec: CIRCRC5({ r }) }; }
    if (level === "medium") { const d = int(3, 30); return { q: `A circle has diameter ${d} cm. Find its area to 1 d.p.`, ans: R1C5((P * d * d) / 4), work: `r = ${NC5(d / 2)} cm. A = π × ${NC5(d / 2)}² = ${D1C5((P * d * d) / 4)} cm².`, spec: CIRCRC5({ d }) }; }
    const Rr = int(4, 15), r = int(1, Rr - 1); return { q: "Find the area of the shaded ring to 1 d.p.", ans: R1C5(P * (Rr * Rr - r * r)), work: `π × ${Rr}² − π × ${r}² = ${Rr * Rr - r * r}π = ${D1C5(P * (Rr * Rr - r * r))} cm².`, spec: RINGC5(Rr, r) };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 3, Silver 3 and Gold 1 and 5 use these diagrams.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }, { label: "Silver 3", spec: L.tiered.silver[2][3].graph }, { label: "Gold 1", spec: L.tiered.gold[0][3].graph }, { label: "Gold 5", spec: L.tiered.gold[4][3].graph }] };

// ---------- Build it up: the area of a ring ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC5(Math.floor(Math.random() * 1e9)); const Rr = 4 + Math.floor(R() * 8); return { Rr, r: 1 + Math.floor(R() * (Rr - 2)) }; };
  const s1 = (M) => ({ kind: "num", ans: M.Rr * M.Rr, label: "Big circle = __π (cm²)", why: () => `${M.Rr}²`, hint: "π × R²: square the big radius" });
  const s2 = (M) => ({ kind: "num", ans: M.r * M.r, label: "Small circle = __π (cm²)", why: () => `${M.r}²`, hint: "π × r²: square the small radius" });
  const s3 = (M) => ({ kind: "num", ans: R1C5(Math.PI * (M.Rr * M.Rr - M.r * M.r)), alt: [Math.round(Math.PI * (M.Rr * M.Rr - M.r * M.r) * 100) / 100], label: "Ring area (1 d.p.)", why: () => `${M.Rr * M.Rr}π − ${M.r * M.r}π`, hint: "whole − hole, then use the π button" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: "Find the area of the shaded ring to 1 d.p.", spec: RINGC5(M.Rr, M.r), steps: steps(M) }; } });
  return { 1: { title: "the area of a ring", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The big circle", "New: π × R².", (M) => [s1(M)]), card("The small circle", "New: π × r².", (M) => [s1(M), s2(M)]), card("Whole − hole", "New: the ring.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
