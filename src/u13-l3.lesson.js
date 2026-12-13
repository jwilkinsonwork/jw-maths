// U13-L3 Circumference: lesson-specific interactive code
const SEEDC3 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NC3 = (v) => { v = Math.round(v * 100) / 100; return String(v); };
const R1C3 = (x) => Math.round(x * 10 + 1e-9) / 10, D1C3 = (x) => R1C3(x).toFixed(1);
// an answer rounded to 1 d.p.: also accept 2 d.p., and the same working with π = 3.14
const NPC3 = (exact, w314, label) => ({ t: "num", v: R1C3(exact), alt: [Math.round(exact * 100) / 100, R1C3(w314), Math.round(w314 * 100) / 100], label });
const BLUEC3 = "#3E7BFA", REDC3 = "#E5484D";
const WHEELC3 = (d, o = {}) => { const r = d / 2, C = Math.PI * d, lab = o.lab || "d", segs = [{ a: [-0.3 * d, 0], b: [C + 0.4 * d, 0], w: 1 }, { a: [0, 0], b: [C, 0], c: REDC3, w: 2.6 }, { a: [r, 0], b: [r, d], c: BLUEC3, w: 1.4, t: lab, side: -1, tc: BLUEC3 }], texts = [];
  if (o.marks !== false) { for (let k = 1; k <= 3; k++) { segs.push({ a: [k * d, -0.12 * d], b: [k * d, 0.12 * d], w: 1.2 }); texts.push({ at: [k * d, -0.3 * d], t: `${k}d`, s: 1.0 }); } texts.push({ at: [C + 0.1 * d, 0.3 * d], t: "C", c: REDC3, s: 1.15 }); }
  return CIRC({ circles: [{ c: [r, r], r, col: REDC3, w: 1.2 }], segs, texts, pad: 1.0, aspect: 2.2 }); };
const CIRCDC3 = (o) => { const R = 4, s = o.r != null ? { a: [0, 0], b: OC([0, 0], R, 20), c: BLUEC3, w: 1.6, t: `${NC3(o.r)} cm`, side: -1, tc: BLUEC3 } : { a: OC([0, 0], R, 200), b: OC([0, 0], R, 20), c: BLUEC3, w: 1.6, t: `${NC3(o.d)} cm`, side: -1, tc: BLUEC3, tf: 0.3 };
  return CIRC({ circles: [{ c: "O", r: R }], pts: [{ n: "O", at: [0, 0], lp: 270 }], segs: [s], pad: 1.6 }); };
const SEMIC3 = (d, o = {}) => { const R = 4; return CIRC({ sectors: [{ c: [0, 0], r: R, from: 0, to: 180, fill: "#F2B33D" }], arcs: [{ c: [0, 0], r: R, from: 0, to: 180, col: REDC3, w: 1.6, t: o.lc, out: -0.35 }],
  segs: [{ a: [-R, 0], b: [R, 0], c: BLUEC3, w: 1.6, t: o.nolab ? null : o.rad ? `${NC3(d / 2)} cm` : `${NC3(d)} cm`, side: 1, tc: BLUEC3, tf: o.rad ? 0.75 : 0.5 }], pts: [{ n: "O", at: [0, 0], lab: "", dot: !!o.rad }], box: [[-R, -0.6], [R, R]], pad: 1.6, aspect: 1.6 }); };
const QUARTC3 = (r, o = {}) => { const R = 4; return CIRC({ sectors: [{ c: [0, 0], r: R, from: 0, to: 90, fill: "#F2B33D" }], arcs: [{ c: [0, 0], r: R, from: 0, to: 90, col: REDC3, w: 1.6, t: o.lc, out: -0.3 }],
  segs: [{ a: [0, 0], b: [R, 0], c: BLUEC3, w: 1.6, t: `${NC3(r)} cm`, side: 1, tc: BLUEC3 }, { a: [0, 0], b: [0, R], c: BLUEC3, w: 1.6, t: `${NC3(r)} cm`, side: -1, tc: BLUEC3 }], pts: [{ n: "O", at: [0, 0], lab: "", dot: false }],
  angs: [{ at: [0, 0], a: [R, 0], b: [0, R], right: true, c: "#23264A" }], pad: 1.8 }); };

// ---------- explorer: roll a circle ----------
// Drag the wheel along the ground. The red edge it lays down is its circumference; ticks mark every diameter. A full turn records d and C in the table.
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const W = 720, H = 270, GY = 225, X0 = 50, S = 37, SIZES = [1, 1.5, 2, 2.5];
  const STEPS = [
    { k: "turn", t: "One full turn", how: "Drag the wheel to the right until the red dot is back on the ground." },
    { k: "sizes", t: "Try other sizes", how: "Pick a different size and roll it one full turn. Do this for two more sizes." },
    { k: "pi", t: "Spot the pattern", how: "Look at the last column of the table. What do you notice?" },
    { k: "half", t: "Half a turn", how: "Roll the wheel back to the start, then half a turn: the red part is the curved edge of a semicircle." },
    { k: "quarter", t: "A quarter turn", how: "Roll back to the start, then a quarter of a turn: the curved edge of a quarter circle." },
  ];
  const SB = SIZES.map((r) => `<button type="button" data-r="${r}">d = ${NC3(2 * r)} cm</button>`).join("");
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center"><span style="font-weight:800">Size:</span>${SB}<button type="button" data-b="back">Roll back to the start</button></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><svg data-svg viewBox="0 0 ${W} ${H}" style="width:100%;flex:none;aspect-ratio:720/270;height:auto;touch-action:none;user-select:none;background:#fff;border-radius:18px" role="img" aria-label="Rolling circle"></svg><div data-tab style="margin-top:6px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div><div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), svg = q("[data-svg]");
  let r = 2, s = 0, rows = [], step = 0, done = false, freeMode = false, fb = "", drag = null;
  const C = () => Math.PI * 2 * r;
  const svgPt = (e) => { const m = svg.getScreenCTM().inverse(), p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const v = p.matrixTransform(m); return [v.x, v.y]; };
  function render() {
    const R = r * S, cx = X0 + s * S, cy = GY - R, th = s / r, d = 2 * r; let g = "";
    g += `<line x1="10" y1="${GY}" x2="${W - 10}" y2="${GY}" stroke="#23264A" stroke-width="3"/>`;
    for (let k = 1; k * d * S + X0 < W - 10; k++) { const x = X0 + k * d * S; g += `<line x1="${x}" y1="${GY - 8}" x2="${x}" y2="${GY + 8}" stroke="#23264A" stroke-width="2"/><text x="${x}" y="${GY + 32}" text-anchor="middle" font-size="22" font-weight="800" fill="#23264A">${k}d</text>`; }
    g += `<line x1="${X0}" y1="${GY - 10}" x2="${X0}" y2="${GY + 10}" stroke="${REDC3}" stroke-width="3"/>`;
    if (s > 0) g += `<line x1="${X0}" y1="${GY}" x2="${cx}" y2="${GY}" stroke="${REDC3}" stroke-width="7" stroke-linecap="round"/>`;
    // the wheel: the part of its edge not yet laid down is red, the rest grey. Contact point at the bottom (screen angle 90°); the laid-down part runs back from it by angle th.
    const pt = (a) => [cx + R * Math.cos(a), cy + R * Math.sin(a)], a0 = Math.PI / 2, a1 = Math.PI / 2 + th;
    g += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#F7F9FC" stroke="#C9CEDA" stroke-width="5"/>`;
    if (th < 2 * Math.PI - 1e-3) { const p0 = pt(a1), p1 = pt(a0 + 2 * Math.PI), big = 2 * Math.PI - th > Math.PI ? 1 : 0; g += `<path d="M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A${R} ${R} 0 ${big} 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}" fill="none" stroke="${REDC3}" stroke-width="6"/>`; }
    const dA = pt(th + Math.PI), dB = pt(th); g += `<line x1="${dA[0].toFixed(1)}" y1="${dA[1].toFixed(1)}" x2="${dB[0].toFixed(1)}" y2="${dB[1].toFixed(1)}" stroke="${BLUEC3}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="4" fill="#23264A"/>`;
    const dot = pt(a1); g += `<circle cx="${dot[0].toFixed(1)}" cy="${dot[1].toFixed(1)}" r="9" fill="${REDC3}" stroke="#fff" stroke-width="2"/>`;
    g += `<circle cx="${cx}" cy="${cy}" r="${R + 14}" fill="transparent" style="cursor:grab"/>`;
    g += `<text x="${W - 16}" y="28" text-anchor="end" font-size="24" font-weight="900" fill="${REDC3}">rolled ${NC3(Math.round(s * 10) / 10)} cm = ${NC3(Math.round((s / C()) * 100) / 100)} of a turn</text>`;
    g += `<text x="16" y="30" font-size="24" font-weight="900" fill="${BLUEC3}">d = ${NC3(d)} cm</text>`;
    svg.innerHTML = g;
    q("[data-tab]").innerHTML = `<table style="border-collapse:collapse;font-size:15px;width:100%"><tr>${["Diameter d", "Circumference C", "C ÷ d"].map((h) => `<th style="text-align:left;padding:3px 6px;border-bottom:2px solid #23264A">${h}</th>`).join("")}</tr>` +
      (rows.length ? rows.map((x) => `<tr><td style="padding:3px 6px">${NC3(x.d)} cm</td><td style="padding:3px 6px">${D1C3(x.C)} cm</td><td style="padding:3px 6px;font-weight:900;color:${REDC3}">${(Math.floor((x.C / x.d) * 10000) / 10000).toFixed(4)}…</td></tr>`).join("") : `<tr><td colspan="3" style="padding:8px;color:#6B7280">Roll a full turn to record a row.</td></tr>`) + "</table>";
    host.querySelectorAll("[data-r]").forEach((b) => (b.style.cssText = +b.dataset.r === r ? "background:#23264A;color:#fff;border-color:#23264A" : ""));
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Roll any size wheel any amount. The readout shows how far it has rolled, and what fraction of a turn that is." : STEPS[step].how;
    q("[data-fb]").innerHTML = fb;
    q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
  }
  const record = () => { if (!rows.some((x) => x.d === 2 * r)) { rows.push({ d: 2 * r, C: C() }); rows.sort((a, b) => a.d - b.d); } };
  function check() {
    const c = C(), d = 2 * r, full = Math.abs(s - c) < 1e-6;
    if (full) record();
    if (freeMode) { fb = full ? `One full turn: C = π × ${NC3(d)} = ${D1C3(c)} cm.` : ""; return; }
    const K = STEPS[step].k;
    if (K === "turn" && full) { done = true; fb = `✓ One full turn laid down the whole circumference: ${D1C3(c)} cm. That's just over 3 diameters (3 × ${NC3(d)} = ${NC3(3 * d)}).`; }
    if (K === "sizes") { fb = full ? `Recorded: d = ${NC3(d)} cm, C = ${D1C3(c)} cm. ${rows.length < 3 ? `${3 - rows.length} more size${3 - rows.length > 1 ? "s" : ""} to go.` : ""}` : fb; if (rows.length >= 3) { done = true; fb = `✓ ${rows.length} sizes recorded. Look at the C ÷ d column.`; } }
    if (K === "pi") { done = true; fb = `✓ C ÷ d is 3.1415… every time, whatever the size. This number is <b>π</b>. So C = π × d.`; }
    if (K === "half" && Math.abs(s - c / 2) < 1e-6) { done = true; fb = `✓ Half a turn: π × ${NC3(d)} ÷ 2 = ${D1C3(c / 2)} cm. That's the curved edge of a semicircle. Its perimeter adds the straight diameter: ${D1C3(c / 2)} + ${NC3(d)} = ${D1C3(c / 2 + d)} cm.`; }
    if (K === "quarter" && Math.abs(s - c / 4) < 1e-6) { done = true; fb = `✓ A quarter turn: ${D1C3(c)} ÷ 4 = ${D1C3(c / 4)} cm, the curved edge of a quarter circle. Its perimeter adds two radii: ${D1C3(c / 4)} + ${NC3(r)} + ${NC3(r)} = ${D1C3(c / 4 + 2 * r)} cm.`; }
  }
  svg.addEventListener("pointerdown", (e) => { const p = svgPt(e), cx = X0 + s * S, cy = GY - r * S; if (Math.hypot(p[0] - cx, p[1] - cy) > r * S + 30) return; e.preventDefault(); drag = { x: p[0], s0: s }; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener("pointermove", (e) => { if (!drag) return; const p = svgPt(e), c = C(); let v = Math.max(0, Math.min(c, drag.s0 + (p[0] - drag.x) / S));
    for (const t of [c, c / 2, c / 4, (3 * c) / 4]) if (Math.abs(v - t) < 0.25) v = t; // snap to whole, half and quarter turns
    s = v; check(); render(); });
  const up = () => { drag = null; };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  host.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => { r = +b.dataset.r; s = 0; if (!freeMode && STEPS[step].k !== "sizes") fb = ""; render(); }));
  host.querySelectorAll("[data-b]").forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "back") { s = 0; }
    if (k === "next" && done) { step++; done = false; fb = ""; s = 0; if (step >= STEPS.length) { freeMode = true; fb = "Try: how far does a wheel of diameter 4 cm roll in 3 quarters of a turn?"; } else check(); }
    if (k === "free") { freeMode = true; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; done = false; rows = []; s = 0; r = 2; fb = ""; }
    render(); }));
  render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  circumference: (t) => { const u = (t % 5) / 4, f = Math.min(1, u); return { spec: CIRC({ circles: [{ c: "O", r: 4, col: "#C9CEDA" }], pts: [{ n: "O", at: [0, 0], lp: 270 }], arcs: [{ c: "O", r: 4, from: 90, to: 90 + Math.max(1, 359 * f), col: REDC3, w: 2 }], box: [[-4.4, -4.4], [4.4, 4.4]], pad: 1.4 }), cap: "the distance <b>all the way round</b>" }; },
  "pi (π)": (t) => { const d = 4, C = Math.PI * d, u = Math.min(1, (t % 5) / 3.5), x = u * C, segs = [{ a: [-0.3 * d, 0], b: [C + 0.5 * d, 0], w: 1 }], texts = [];
    if (x > 0.01) segs.push({ a: [0, 0], b: [x, 0], c: REDC3, w: 2.6 });
    for (let k = 1; k <= 3; k++) { segs.push({ a: [k * d, -0.12 * d], b: [k * d, 0.12 * d], w: 1.2 }); texts.push({ at: [k * d, -0.3 * d], t: `${k}d`, s: 1 }); }
    const a = (x / (d / 2)) * (180 / Math.PI); segs.push({ a: OC([d / 2 + x, d / 2], d / 2, -90 - a), b: OC([d / 2 + x, d / 2], d / 2, 90 - a), c: BLUEC3, w: 1.4 });
    return { spec: CIRC({ circles: [{ c: [d / 2 + x, d / 2], r: d / 2, col: REDC3, w: 1.2 }], segs, texts, box: [[-0.3 * d, -0.45 * d], [C + 0.6 * d, d]], pad: 1.0, aspect: 2.2 }),
      cap: u < 1 ? `rolling: ${(x / d).toFixed(2)} diameters so far` : "one turn = <b>3.14… diameters</b>: C = π × d" }; },
  diameter: (t) => { const a = 20 + t * 30; return { spec: CIRC({ circles: [{ c: "O", r: 4 }], pts: [{ n: "O", at: [0, 0], lp: a + 90 }], segs: [{ a: OC([0, 0], 4, a), b: OC([0, 0], 4, a + 180), c: BLUEC3, w: 1.8, t: "d", side: 1, tf: 0.25 }], pad: 1.8 }), cap: "across through the centre: <b>C = π × d</b>" }; },
  arc: (t) => { const s = 30 + ((t * 50) % 300); return { spec: CIRC({ circles: [{ c: "O", r: 4, col: "#C9CEDA" }], pts: [{ n: "O", at: [0, 0], lp: 270 }], arcs: [{ c: "O", r: 4, from: 0, to: s, col: REDC3, w: 2 }], pad: 1.8 }), cap: `part of the circumference: ${Math.round(s)}° out of 360°` }; },
  semicircle: (t) => { const ph = Math.floor(t / 1.6) % 2; return { spec: SEMIC3(10, { lc: ph ? "5π" : "", nolab: !ph }), cap: ph ? "perimeter = <b>curved edge + diameter</b>" : "half a circle, cut along a diameter" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  roll: (t) => { const d = [2, 3, 4][Math.floor(t / 1.6) % 3]; return { spec: WHEELC3(d), step: `d = ${d} cm`, cap: `C = ${D1C3(Math.PI * d)} cm: just over 3 diameters` }; },
  arcs: (t) => { const k = Math.floor(t / 1.6) % 2; return k ? { spec: QUARTC3(6), step: "a quarter circle", cap: "3π + 12 = 21.4 cm" } : { spec: SEMIC3(10), step: "a semicircle", cap: "5π + 10 = 25.7 cm" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const P = Math.PI;
  function make(slot, seed) {
    const R = SEEDC3(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), half = (a, b) => int(2 * a, 2 * b) / 2;
    const N = (v, label) => ({ t: "num", v, label }), CM = "Length (cm)", PI_ = "C = __π (cm)";
    const G = {
      "0-green-0": () => { const d = int(3, 20); return { q: `Use the diagram. The diameter is ${d} cm. Write the circumference in terms of π: C = __π cm.`, a: `${d}π cm`, parts: [N(d, PI_)], graph: CIRCDC3({ d }) }; },
      "0-green-1": () => { const d = int(3, 20); return { q: `Use the diagram. The diameter is ${d} cm. Find the circumference to 1 d.p.`, a: `${D1C3(P * d)} cm`, parts: [NPC3(P * d, 3.14 * d, CM)], graph: CIRCDC3({ d }) }; },
      "0-green-2": () => { const r = half(2, 12); return { q: `Use the diagram. The radius is ${NC3(r)} cm. Find the circumference to 1 d.p.`, a: `${D1C3(2 * P * r)} cm`, parts: [NPC3(2 * P * r, 6.28 * r, CM)], graph: CIRCDC3({ r }) }; },
      "0-yellow-0": () => { const d = half(3, 25); return { q: `A circle has diameter ${NC3(d)} cm. Find its circumference to 1 d.p.`, a: `${D1C3(P * d)} cm`, parts: [NPC3(P * d, 3.14 * d, CM)] }; },
      "0-yellow-1": () => { const r = half(2, 15); return { q: `A circle has radius ${NC3(r)} cm. Find its circumference to 1 d.p.`, a: `${D1C3(2 * P * r)} cm`, parts: [NPC3(2 * P * r, 6.28 * r, CM)] }; },
      "0-yellow-2": () => { const r = half(1, 15); return { q: `A circle has radius ${NC3(r)} cm. Write its circumference in terms of π: C = __π cm.`, a: `${NC3(2 * r)}π cm`, parts: [N(2 * r, PI_)] }; },
      "0-red-0": () => { const C = int(15, 120); return { q: `A circle has circumference ${C} cm. Find its diameter to 1 d.p.`, a: `${D1C3(C / P)} cm`, parts: [NPC3(C / P, C / 3.14, CM)] }; },
      "0-red-1": () => { const k = int(3, 40), rad = R() < 0.5; return { q: `A circle has circumference ${k}π cm. Find its ${rad ? "radius" : "diameter"}.`, a: `${NC3(rad ? k / 2 : k)} cm`, parts: [N(rad ? k / 2 : k, CM)] }; },
      "0-red-2": () => { const x = int(2, 12); return { q: `Circle A has diameter ${x} cm. Circle B has radius ${x} cm. How much longer is B's circumference than A's? Give your answer to 1 d.p.`, a: `${D1C3(P * x)} cm`, parts: [NPC3(P * x, 3.14 * x, CM)] }; },
      "1-green-0": () => { const d = int(4, 20); return { q: `Use the diagram. The diameter is ${d} cm. Find the length of the curved edge to 1 d.p.`, a: `${D1C3((P * d) / 2)} cm`, parts: [NPC3((P * d) / 2, 1.57 * d, CM)], graph: SEMIC3(d) }; },
      "1-green-1": () => { const d = int(4, 20); return { q: `Use the diagram. Write the length of the curved edge in terms of π: __π cm.`, a: `${NC3(d / 2)}π cm`, parts: [N(d / 2, "Curved edge = __π (cm)")], graph: SEMIC3(d) }; },
      "1-green-2": () => { const d = int(4, 20); return { q: "Use the diagram. Find the perimeter to 1 d.p.", a: `${D1C3((P * d) / 2 + d)} cm`, parts: [NPC3((P * d) / 2 + d, 1.57 * d + d, CM)], graph: SEMIC3(d) }; },
      "1-yellow-0": () => { const d = int(4, 30); return { q: `A semicircle has diameter ${d} cm. Find the length of its curved edge to 1 d.p.`, a: `${D1C3((P * d) / 2)} cm`, parts: [NPC3((P * d) / 2, 1.57 * d, CM)] }; },
      "1-yellow-1": () => { const d = int(4, 30); return { q: `A semicircle has diameter ${d} cm. Find its perimeter to 1 d.p.`, a: `${D1C3((P * d) / 2 + d)} cm`, parts: [NPC3((P * d) / 2 + d, 1.57 * d + d, CM)] }; },
      "1-yellow-2": () => { const r = half(2, 15); return { q: `A semicircle has radius ${NC3(r)} cm. Find its perimeter to 1 d.p.`, a: `${D1C3(P * r + 2 * r)} cm`, parts: [NPC3(P * r + 2 * r, 3.14 * r + 2 * r, CM)] }; },
      "1-red-0": () => { const r = half(2, 15); return { q: `A quarter circle has radius ${NC3(r)} cm. Find its perimeter to 1 d.p.`, a: `${D1C3((P * r) / 2 + 2 * r)} cm`, parts: [NPC3((P * r) / 2 + 2 * r, 1.57 * r + 2 * r, CM)] }; },
      "1-red-1": () => { const k = int(2, 25); return { q: `A semicircle's curved edge is ${k}π cm. How long is its straight edge?`, a: `${2 * k} cm`, parts: [N(2 * k, CM)] }; },
      "1-red-2": () => { const s = int(4, 15); return { q: `A shape is a square of side ${s} cm with a semicircle on one side. Find its perimeter to 1 d.p.`, a: `${D1C3(3 * s + (P * s) / 2)} cm`, parts: [NPC3(3 * s + (P * s) / 2, 3 * s + 1.57 * s, CM)] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "C = πd: the number in front of π is the diameter.", look: [/π/] }, "0-green-1": { how: 0, t: "C = π × d. Use the π button, then round.", look: [/1 d\.p/] },
    "0-green-2": { how: 1, t: "Double the radius first.", look: [/radius/] }, "0-yellow-0": { how: 0, t: "C = π × d.", look: [/diameter/] },
    "0-yellow-1": { how: 1, t: "d = 2 × r, then C = π × d.", look: [/radius/] }, "0-yellow-2": { how: 1, t: "C = 2 × π × r: the number in front of π is 2 × r.", look: [/π/] },
    "0-red-0": { how: 2, t: "d = C ÷ π.", look: [/diameter/] }, "0-red-1": { how: 2, t: "C = πd, so the number in front of π is the diameter.", look: [/π/] },
    "0-red-2": { how: 1, t: "Find both circumferences, then subtract.", look: [/longer/] }, "1-green-0": { how: 0, t: "Half of π × d.", look: [/curved/] },
    "1-green-1": { how: 0, t: "Half of πd: the number in front of π is d ÷ 2.", look: [/π/] }, "1-green-2": { how: 1, t: "The curved edge plus the straight edge.", look: [/perimeter/] },
    "1-yellow-0": { how: 0, t: "π × d ÷ 2.", look: [/curved/] }, "1-yellow-1": { how: 1, t: "π × d ÷ 2 + d.", look: [/perimeter/] },
    "1-yellow-2": { how: 1, t: "Double the radius to get the diameter first.", look: [/radius/] }, "1-red-0": { how: 2, t: "A quarter of 2πr, plus two radii.", look: [/quarter/] },
    "1-red-1": { how: 0, t: "The curved edge is πd ÷ 2. What must d be?", look: [/straight/] }, "1-red-2": { how: 1, t: "Three sides of the square (the fourth is inside) plus half a circumference.", look: [/perimeter/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Circumference", intro: "A new question every time. Pick your level. Give answers to 1 d.p.",
  note: "Easy: circumference. Medium: a semicircle's perimeter. Hard: work backwards.",
  make(level) {
    const R = SEEDC3(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), P = Math.PI;
    if (level === "easy") { const d = int(3, 30); return { q: `A circle has diameter ${d} cm. Find its circumference to 1 d.p.`, ans: R1C3(P * d), work: `C = π × ${d} = ${D1C3(P * d)} cm.`, spec: CIRCDC3({ d }) }; }
    if (level === "medium") { const d = int(4, 30); return { q: `A semicircle has diameter ${d} cm. Find its perimeter to 1 d.p.`, ans: R1C3((P * d) / 2 + d), work: `Curved edge: π × ${d} ÷ 2 = ${D1C3((P * d) / 2)}. Add the diameter: ${D1C3((P * d) / 2 + d)} cm.`, spec: SEMIC3(d) }; }
    const C = int(20, 150); return { q: `A circle has circumference ${C} cm. Find its radius to 1 d.p.`, ans: R1C3(C / P / 2), work: `d = ${C} ÷ π = ${(C / P).toFixed(3)}…, so r = ${D1C3(C / P / 2)} cm.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Silver 3 and Gold 5 use these diagrams.", items: [{ label: "Silver 3", spec: L.tiered.silver[2][3].graph }, { label: "Gold 5", spec: L.tiered.gold[4][3].graph }] };

// ---------- Build it up: perimeter of a semicircle ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC3(Math.floor(Math.random() * 1e9)); return { d: 4 + 2 * Math.floor(R() * 9) }; };
  const s1 = (M) => ({ kind: "num", ans: R1C3(Math.PI * M.d), alt: [Math.round(Math.PI * M.d * 100) / 100], label: "The full circumference (1 d.p.)", why: () => `π × ${M.d}`, hint: "C = π × d" });
  const s2 = (M) => ({ kind: "num", ans: R1C3((Math.PI * M.d) / 2), alt: [Math.round((Math.PI * M.d * 100) / 2) / 100], label: "The curved edge (1 d.p.)", why: () => `π × ${M.d} ÷ 2`, hint: "half the circumference" });
  const s3 = (M) => ({ kind: "num", ans: R1C3((Math.PI * M.d) / 2 + M.d), alt: [Math.round(((Math.PI * M.d) / 2 + M.d) * 100) / 100], label: "The perimeter (1 d.p.)", why: () => `π × ${M.d} ÷ 2 + ${M.d}`, hint: "add the straight edge: the diameter" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A semicircle has diameter ${M.d} cm. Find its perimeter to 1 d.p.`, spec: SEMIC3(M.d), steps: steps(M) }; } });
  return { 1: { title: "the perimeter of a semicircle", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The whole circle", "New: the full circumference.", (M) => [s1(M)]), card("Half of it", "New: the curved edge.", (M) => [s1(M), s2(M)]), card("Add the straight edge", "New: the perimeter.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
