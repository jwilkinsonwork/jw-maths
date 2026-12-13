// U13-L6 Area of sectors: lesson-specific interactive code
const SEEDC6 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NC6 = (v) => { v = Math.round(v * 100) / 100; return String(v); };
const R1C6 = (x) => Math.round(x * 10 + 1e-9) / 10, D1C6 = (x) => R1C6(x).toFixed(1);
const NPC6 = (exact, w314, label) => ({ t: "num", v: R1C6(exact), alt: [Math.round(exact * 100) / 100, R1C6(w314), Math.round(w314 * 100) / 100], label });
const BLUEC6 = "#3E7BFA", REDC6 = "#E5484D", INKC6 = "#23264A", GOLDC6 = "#F2B33D", TEALC6 = "#0F9D8A";
const CMC6 = (v) => `${NC6(v)} cm`;
const GCDC6 = (a, b) => (b ? GCDC6(b, a % b) : a);
const FRC6 = (a, b) => { const g = GCDC6(a, b), S = "⁰¹²³⁴⁵⁶⁷⁸⁹", B = "₀₁₂₃₄₅₆₇₈₉"; a /= g; b /= g; return b === 1 ? String(a) : [...String(a)].map((c) => S[+c]).join("") + "⁄" + [...String(b)].map((c) => B[+c]).join(""); };

// ---------- diagrams (mirror u13lib/draw6.py) ----------
const SECTC6 = (r, th, o = {}) => { const R = 4, st = o.start || 0, a = OC([0, 0], R, st), b = OC([0, 0], R, st + th), cut = !!o.cut, tl = o.tl || `${NC6(th)}°`;
  const sectors = cut ? [{ c: [0, 0], r: R, from: st + th, to: st + 360, fill: GOLDC6 }] : [{ c: [0, 0], r: R, from: st, to: st + th, fill: GOLDC6 }];
  const arcs = cut ? [{ c: [0, 0], r: R, from: st + th, to: st + 360, col: INKC6, w: 1.4 }, { c: [0, 0], r: R, from: st, to: st + th, col: "#C9CEDA", w: 1.0 }] : [{ c: [0, 0], r: R, from: st, to: st + th, col: REDC6, w: 1.8 }];
  return CIRC({ circles: cut ? [] : [{ c: [0, 0], r: R, col: "#C9CEDA", w: 1.0, dash: true }], sectors, arcs, segs: [{ a: [0, 0], b: a, c: BLUEC6, w: 1.6, t: o.nolab ? null : CMC6(r), side: 1, tc: BLUEC6 }, { a: [0, 0], b, c: BLUEC6, w: 1.6 }],
    angs: th < 180 ? [{ at: [0, 0], a, b, t: tl, c: TEALC6 }] : [], texts: th < 180 ? [] : [{ at: OC([0, 0], 1.3, st + th / 2), t: tl, c: TEALC6 }], pts: [{ n: "O", at: [0, 0], lab: "", dot: true }], box: [[-R, -R], [R, R]], pad: 1.5 }); };
const PIZZAC6 = (n, eaten) => { const th = 360 / n, secs = [], segs = []; for (let i = 0; i < n; i++) { secs.push({ c: [0, 0], r: 4, from: 90 + i * th, to: 90 + (i + 1) * th, fill: i < eaten ? "#C9CEDA" : GOLDC6, op: i < eaten ? 0.6 : 0.45 }); segs.push({ a: [0, 0], b: OC([0, 0], 4, 90 + i * th), w: 1.0 }); }
  return CIRC({ sectors: secs, circles: [{ c: [0, 0], r: 4, w: 1.4 }], segs, pts: [{ n: "O", at: [0, 0], lab: "", dot: true }], box: [[-4, -4], [4, 4]], pad: 1.3 }); };

// ---------- explorer: slicing a circle ----------
// Drag the red dot round the circle to open a sector (5° steps); drag the blue dot to change the radius (whole cm). The panel shows angle ÷ 360, the fraction and the area.
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const W = 720, H = 380, CX = 200, CY = 190, PX = 25;
  const STEPS = [
    { k: "q", t: "A quarter", how: "Drag the red dot round the circle to make a sector that is one quarter of the circle." },
    { k: "third", t: "A third", how: "Now make a sector that is one third of the circle." },
    { k: "eighth", t: "An eighth", how: "Now make one eighth of the circle." },
    { k: "double", t: "Double it", how: "Make a 60° sector and look at its area. Then make 120°. What happens to the area?" },
    { k: "back", t: "Work backwards", how: "Choose any radius and angle to make a sector with area exactly 10π cm². (Hint: what fraction of the whole circle is that?)" },
  ];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center"><span style="font-weight:700">Drag the red dot to change the angle and the blue dot to change the radius.</span></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><svg data-svg viewBox="0 0 ${W} ${H}" style="width:100%;flex:none;aspect-ratio:${W}/${H};height:auto;touch-action:none;user-select:none;background:#fff;border-radius:18px" role="img" aria-label="Sector explorer"></svg><div data-tab style="margin-top:6px;font-size:15px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div><div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), svg = q("[data-svg]");
  let th = 45, r = 6, step = 0, done = false, freeMode = false, fb = "", drag = null, seen = new Set(), rows = [];
  const svgPt = (e) => { const m = svg.getScreenCTM().inverse(), p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const v = p.matrixTransform(m); return [v.x, v.y]; };
  const P = (a, rr) => [CX + rr * Math.cos((-a * Math.PI) / 180), CY + rr * Math.sin((-a * Math.PI) / 180)]; // maths angle a (anticlockwise from east), screen coordinates
  const area = () => (th / 360) * r * r; // the area ÷ π
  function draw() {
    const R = r * PX, a0 = P(0, R), a1 = P(th, R), big = th > 180 ? 1 : 0; let g = "";
    g += `<circle cx="${CX}" cy="${CY}" r="${R}" fill="#F7F9FC" stroke="#C9CEDA" stroke-width="2" stroke-dasharray="7 5"/>`;
    if (th >= 360) g += `<circle cx="${CX}" cy="${CY}" r="${R}" fill="${GOLDC6}" fill-opacity=".5" stroke="${REDC6}" stroke-width="4"/>`;
    else if (th > 0) g += `<path d="M${CX} ${CY} L${a0[0]} ${a0[1]} A${R} ${R} 0 ${big} 0 ${a1[0].toFixed(1)} ${a1[1].toFixed(1)} Z" fill="${GOLDC6}" fill-opacity=".5"/><path d="M${a0[0]} ${a0[1]} A${R} ${R} 0 ${big} 0 ${a1[0].toFixed(1)} ${a1[1].toFixed(1)}" fill="none" stroke="${REDC6}" stroke-width="4"/>`;
    g += `<line x1="${CX}" y1="${CY}" x2="${a0[0]}" y2="${a0[1]}" stroke="${BLUEC6}" stroke-width="3"/><line x1="${CX}" y1="${CY}" x2="${a1[0].toFixed(1)}" y2="${a1[1].toFixed(1)}" stroke="${BLUEC6}" stroke-width="3"/>`;
    const ar = Math.min(34, R * 0.4), m = P(th / 2, ar + 22), q0 = P(0, ar), q1 = P(th, ar);
    if (th > 0 && th < 360) g += `<path d="M${q0[0]} ${q0[1]} A${ar} ${ar} 0 ${big} 0 ${q1[0].toFixed(1)} ${q1[1].toFixed(1)}" fill="none" stroke="${TEALC6}" stroke-width="2.5"/>`;
    g += `<text x="${m[0].toFixed(1)}" y="${(m[1] + 7).toFixed(1)}" text-anchor="middle" font-size="20" font-weight="900" fill="${TEALC6}" stroke="#fff" stroke-width="4" paint-order="stroke">${th}°</text>`;
    g += `<text x="${(CX + R / 2).toFixed(1)}" y="${CY + 24}" text-anchor="middle" font-size="18" font-weight="900" fill="${BLUEC6}">${r} cm</text><circle cx="${CX}" cy="${CY}" r="4" fill="${INKC6}"/>`;
    g += `<circle cx="${a0[0]}" cy="${a0[1]}" r="11" fill="${BLUEC6}" stroke="#fff" stroke-width="3" style="cursor:grab"/><circle cx="${a1[0].toFixed(1)}" cy="${a1[1].toFixed(1)}" r="11" fill="${REDC6}" stroke="#fff" stroke-width="3" style="cursor:grab"/>`;
    const X = 400, A = area(); g += `<text x="${X}" y="60" font-size="22" font-weight="900" fill="${INKC6}">Fraction of the circle</text><text x="${X}" y="95" font-size="26" font-weight="900" fill="${TEALC6}">${th}/360 = ${FRC6(th, 360)}</text>`;
    g += `<text x="${X}" y="150" font-size="22" font-weight="900" fill="${INKC6}">Whole circle</text><text x="${X}" y="184" font-size="23" font-weight="800" fill="${INKC6}">π × ${r}² = ${r * r}π</text>`;
    g += `<text x="${X}" y="240" font-size="22" font-weight="900" fill="${INKC6}">Sector area</text><text x="${X}" y="276" font-size="23" font-weight="800" fill="#B7791F">${FRC6(th, 360)} × ${r * r}π = ${NC6(A)}π</text><text x="${X}" y="314" font-size="26" font-weight="900" fill="${REDC6}">= ${D1C6(A * Math.PI)} cm²</text>`;
    svg.innerHTML = g;
  }
  function panel() {
    q("[data-tab]").innerHTML = rows.length ? `<table style="border-collapse:collapse;width:100%"><tr>${["Angle", "Fraction", "Radius", "Area"].map((h) => `<th style="text-align:left;padding:3px 6px;border-bottom:2px solid #23264A">${h}</th>`).join("")}</tr>` +
      rows.map((x) => `<tr><td style="padding:3px 6px">${x.th}°</td><td style="padding:3px 6px">${FRC6(x.th, 360)}</td><td style="padding:3px 6px">${x.r} cm</td><td style="padding:3px 6px;font-weight:900;color:${REDC6}">${NC6((x.th / 360) * x.r * x.r)}π</td></tr>`).join("") + "</table>" : "";
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Make any sector. Try to predict the fraction and the area before you let go." : STEPS[step].how;
    q("[data-fb]").innerHTML = fb;
    q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
  }
  const record = () => { if (!rows.some((x) => x.th === th && x.r === r)) { rows.push({ th, r }); if (rows.length > 5) rows.shift(); } };
  function check() {
    if (freeMode) return; const K = STEPS[step].k, A = area();
    const hit = (want, name) => { if (th === want) { done = true; fb = `✓ ${want}/360 = <b>${name}</b> of the circle. Area = ${name} × π × ${r}² = ${NC6(A)}π = ${D1C6(A * Math.PI)} cm².`; } else fb = `${th}° is ${FRC6(th, 360)} of the circle. Keep going.`; };
    if (K === "q") hit(90, FRC6(1, 4)); if (K === "third") hit(120, FRC6(1, 3)); if (K === "eighth") hit(45, FRC6(1, 8));
    if (K === "double") { if (th === 60) seen.add(`60-${r}`); if (th === 120 && seen.has(`60-${r}`)) { done = true; fb = `✓ 60° gave ${NC6((60 / 360) * r * r)}π and 120° gives ${NC6(A)}π: <b>double the angle, double the area</b>. The area is proportional to the angle.`; }
      else fb = th === 60 ? `60°: ${NC6(A)}π cm². Now make 120° with the same radius.` : `${th}°: ${NC6(A)}π cm².`; }
    if (K === "back") { if (Math.abs(A - 10) < 1e-9) { done = true; fb = `✓ ${th}/360 × ${r * r}π = 10π. Working backwards: 10π ÷ ${r * r}π = ${FRC6(10, r * r)} of the circle, and ${FRC6(10, r * r)} × 360 = ${th}°.`; }
      else fb = `This sector is ${NC6(A)}π cm². ${A < 10 ? "Too small." : "Too big."}`; }
  }
  svg.addEventListener("pointerdown", (e) => { const p = svgPt(e), R = r * PX, a0 = P(0, R), a1 = P(th, R);
    const d1 = Math.hypot(p[0] - a1[0], p[1] - a1[1]), d0 = Math.hypot(p[0] - a0[0], p[1] - a0[1]); if (Math.min(d0, d1) > 36) return;
    e.preventDefault(); drag = d1 <= d0 ? "a" : "r"; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener("pointermove", (e) => { if (!drag) return; const p = svgPt(e);
    if (drag === "a") { let a = (Math.atan2(-(p[1] - CY), p[0] - CX) * 180) / Math.PI; if (a < 0) a += 360; a = Math.round(a / 5) * 5; if (a === 0 && th > 300) a = 360; if (a === 360 && th < 60) a = 0; th = Math.max(5, Math.min(360, a || 5)); }
    else r = Math.max(2, Math.min(7, Math.round(Math.max(0, p[0] - CX) / PX)));
    check(); draw(); panel(); });
  const up = () => { if (drag) { record(); drag = null; check(); panel(); } };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  host.querySelectorAll("[data-b]").forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; done = false; fb = ""; if (step >= STEPS.length) { freeMode = true; fb = "Try: which is bigger, a 90° sector of radius 4 cm or a 40° sector of radius 6 cm?"; } else check(); }
    if (k === "free") { freeMode = true; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; done = false; th = 45; r = 6; rows = []; seen = new Set(); fb = ""; }
    draw(); panel(); }));
  draw(); panel();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  sector: (t) => { const th = 20 + ((t * 60) % 340); return { spec: SECTC6(6, Math.round(th), { nolab: true }), cap: `a slice: ${Math.round(th)}° out of 360°` }; },
  "angle at the centre": (t) => { const th = 30 + 120 * (0.5 + 0.5 * Math.sin(t * 1.2)); return { spec: CIRC({ circles: [{ c: [0, 0], r: 4, col: "#C9CEDA" }], segs: [{ a: [0, 0], b: [4, 0], c: BLUEC6, w: 1.6 }, { a: [0, 0], b: OC([0, 0], 4, th), c: BLUEC6, w: 1.6 }], angs: [{ at: [0, 0], a: [4, 0], b: OC([0, 0], 4, th), t: `${Math.round(th)}°`, c: TEALC6 }], pts: [{ n: "O", at: [0, 0], lp: 250 }], pad: 1.6 }), cap: "the angle between the two radii, at <b>O</b>" }; },
  arc: (t) => { const s = 30 + ((t * 50) % 300); return { spec: CIRC({ circles: [{ c: "O", r: 4, col: "#C9CEDA" }], pts: [{ n: "O", at: [0, 0], lp: 270 }], arcs: [{ c: "O", r: 4, from: 0, to: s, col: REDC6, w: 2 }], pad: 1.8 }), cap: `part of the circumference: ${Math.round(s)}° out of 360°` }; },
  proportional: (t) => { const th = 5 * Math.round((30 + 150 * (0.5 + 0.5 * Math.sin(t * 1.1))) / 5); return { spec: SECTC6(6, th, { nolab: true }), cap: `${th}° → ${NC6((th / 360) * 36)}π cm²: the area grows with the angle` }; },
  "major sector": (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: SECTC6(6, 80, { cut: !!k, nolab: true }), cap: k ? "the <b>major</b> sector: 280°" : "the minor sector: 80°" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  pie: (t) => { const k = Math.floor(t / 1.6) % 3, th = [90, 120, 45][k]; return { spec: SECTC6(6, th, { nolab: true }), step: `${th}°`, cap: `${th}/360 = ${FRC6(th, 360)} of the circle` }; },
  sweep: (t) => { const th = 10 + Math.round(((t * 40) % 340) / 5) * 5; return { spec: SECTC6(5, th), step: `${th}°`, cap: `${th} ÷ 360 × π × 5² = ${D1C6((th / 360) * 25 * Math.PI)} cm²` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const P = Math.PI;
  function make(slot, seed) {
    const R = SEEDC6(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label }), AR = "Area (cm²)", ANG = "Angle (°)";
    const SA = (th, r) => (th / 360) * P * r * r, SA3 = (th, r) => (th / 360) * 3.14 * r * r, nice = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-9;
    const G = {
      "0-green-0": () => { const th = pick([90, 180, 120, 60, 45, 270, 30]), r = int(3, 12), opts = [...new Set([th, 360 - th, th * 2 <= 360 ? th * 2 : th / 2, th / 2])].filter((x) => x > 0 && x < 360).slice(0, 4).map((x) => FRC6(x, 360));
        const oo = [...new Set(opts)]; if (oo.length < 3) return null; const k = int(0, oo.length - 1), right = oo[0]; [oo[0], oo[k]] = [oo[k], oo[0]];
        return { q: "Use the diagram. What fraction of the circle is the sector?", a: right, parts: [{ t: "choice", opts: oo, v: oo.indexOf(right), label: "Fraction" }], graph: SECTC6(r, th, { start: int(0, 3) * 20 }) }; },
      "0-green-1": () => { const th = pick([90, 120, 60, 45]), r = int(3, 12); return { q: "Use the diagram. Write the area of the whole circle in terms of π: __π cm².", a: `${r * r}π cm²`, parts: [N(r * r, "Whole circle = __π (cm²)")], graph: SECTC6(r, th) }; },
      "0-green-2": () => { const th = pick([90, 120, 60, 45, 180]), r = int(3, 12); return { q: "Use the diagram. Find the area of the sector to 1 d.p.", a: `${D1C6(SA(th, r))} cm²`, parts: [NPC6(SA(th, r), SA3(th, r), AR)], graph: SECTC6(r, th) }; },
      "0-yellow-0": () => { const th = pick([180, 90, 270]), r = int(2, 15); return { q: `A sector has angle ${th}° and radius ${r} cm. Find its area to 1 d.p.`, a: `${D1C6(SA(th, r))} cm²`, parts: [NPC6(SA(th, r), SA3(th, r), AR)] }; },
      "0-yellow-1": () => { const th = pick([120, 60, 240, 300, 30]), r = int(2, 15); return { q: `A sector has angle ${th}° and radius ${r} cm. Find its area to 1 d.p.`, a: `${D1C6(SA(th, r))} cm²`, parts: [NPC6(SA(th, r), SA3(th, r), AR)] }; },
      "0-yellow-2": () => { const th = pick([45, 90, 30, 60, 120, 180]), r = int(2, 12), v = (th / 360) * r * r; if (!nice(v)) return null; return { q: `A sector has angle ${th}° and radius ${r} cm. Write its area in terms of π: __π cm².`, a: `${NC6(v)}π cm²`, parts: [N(Math.round(v * 100) / 100, "Area = __π (cm²)")] }; },
      "0-red-0": () => { const th = pick([90, 60, 120, 45, 30]), r = int(3, 15); return { q: `A ${th}° sector is cut out of a circle of radius ${r} cm. Find the area that is left, to 1 d.p.`, a: `${D1C6(SA(360 - th, r))} cm²`, parts: [NPC6(SA(360 - th, r), SA3(360 - th, r), AR)] }; },
      "0-red-1": () => { const th = pick([40, 30, 60, 45, 72, 20, 90, 120]), k = int(2, 12), A = (k * 360) / th; return { q: `A circle has area ${A} cm². Find the area of a ${th}° sector of it.`, a: `${k} cm²`, parts: [N(k, AR)] }; },
      "0-red-2": () => { const th = pick([30, 45, 60, 90, 120, 180, 270]), r = int(2, 12), k = (th / 360) * r * r; if (!nice(k)) return null; return { q: `A sector has area ${NC6(k)}π cm² and radius ${r} cm. Find its angle.`, a: `${th}°`, parts: [N(th, ANG)] }; },
      "1-green-0": () => { const r = int(3, 12), th = 5 * int(10, 34); return { q: "Use the diagram. Find the area of the whole circle to 1 d.p.", a: `${D1C6(P * r * r)} cm²`, parts: [NPC6(P * r * r, 3.14 * r * r, AR)], graph: SECTC6(r, th, { start: 20 }) }; },
      "1-green-1": () => { const r = int(3, 12), th = 5 * int(10, 34); return { q: "Use the diagram. Find the area of the sector to 1 d.p.", a: `${D1C6(SA(th, r))} cm²`, parts: [NPC6(SA(th, r), SA3(th, r), AR)], graph: SECTC6(r, th, { start: 20 }) }; },
      "1-green-2": () => { const r = int(3, 12), th = 5 * int(10, 34); return { q: "Use the diagram. Find the area of the rest of the circle to 1 d.p.", a: `${D1C6(SA(360 - th, r))} cm²`, parts: [NPC6(SA(360 - th, r), SA3(360 - th, r), AR)], graph: SECTC6(r, th, { start: 20 }) }; },
      "1-yellow-0": () => { const th = 5 * int(4, 30), r = int(2, 15); return { q: `A sector has angle ${th}° and radius ${r} cm. Find its area to 1 d.p.`, a: `${D1C6(SA(th, r))} cm²`, parts: [NPC6(SA(th, r), SA3(th, r), AR)] }; },
      "1-yellow-1": () => { const th = 5 * int(20, 40), r = int(2, 15); return { q: `A sector has angle ${th}° and radius ${r} cm. Find its area to 1 d.p.`, a: `${D1C6(SA(th, r))} cm²`, parts: [NPC6(SA(th, r), SA3(th, r), AR)] }; },
      "1-yellow-2": () => { const th = 5 * int(37, 68), r = int(2, 15); return { q: `A sector has angle ${th}° and radius ${r} cm. Find its area to 1 d.p.`, a: `${D1C6(SA(th, r))} cm²`, parts: [NPC6(SA(th, r), SA3(th, r), AR)] }; },
      "1-red-0": () => { const r = int(2, 12), th = 10 * int(1, 35), k = (th * r * r) / 360; if (!nice(k)) return null; return { q: `A sector of a circle of radius ${r} cm has area ${NC6(k)}π cm². Find its angle.`, a: `${th}°`, parts: [N(th, ANG)] }; },
      "1-red-1": () => { const r = int(3, 10), A = int(5, Math.floor(P * r * r * 0.9)), v = Math.round((A / (P * r * r)) * 360), w = Math.round((A / (3.14 * r * r)) * 360); return { q: `A sector of a circle of radius ${r} cm has area ${A} cm². Find its angle to the nearest degree.`, a: `${v}°`, parts: [{ t: "num", v, alt: [w], label: ANG }] }; },
      "1-red-2": () => { const th = pick([20, 30, 36, 40, 45, 60, 72, 90, 120]), a = int(2, 15); return { q: `A ${th}° sector has area ${a} cm². Find the area of the whole circle.`, a: `${(a * 360) / th} cm²`, parts: [N((a * 360) / th, AR)] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Angle ÷ 360, then simplify.", look: [/fraction/] }, "0-green-1": { how: 0, t: "π × r²: the number in front of π is r².", look: [/whole/] },
    "0-green-2": { how: 0, t: "Angle ÷ 360 × π × r².", look: [/sector/] }, "0-yellow-0": { how: 0, t: "What fraction of 360° is the angle? Take that fraction of πr².", look: [/angle/] },
    "0-yellow-1": { how: 1, t: "Simplify angle ÷ 360 first.", look: [/angle/] }, "0-yellow-2": { how: 1, t: "The fraction × r², in front of π.", look: [/π/] },
    "0-red-0": { how: 2, t: "The angle that's left is 360° − the angle cut out.", look: [/left/] }, "0-red-1": { how: 1, t: "What fraction of 360° is the angle? Take that fraction of the area.", look: [/area/] },
    "0-red-2": { how: 2, t: "Sector area ÷ circle area gives the fraction; × 360.", look: [/angle/] }, "1-green-0": { how: 0, t: "π × r².", look: [/whole/] },
    "1-green-1": { how: 0, t: "Angle ÷ 360 × π × r².", look: [/sector/] }, "1-green-2": { how: 0, t: "The whole circle − the sector, or (360 − angle) ÷ 360 × πr².", look: [/rest/] },
    "1-yellow-0": { how: 0, t: "Angle ÷ 360 × π × r² in one go.", look: [/angle/] }, "1-yellow-1": { how: 0, t: "Angle ÷ 360 × π × r².", look: [/angle/] },
    "1-yellow-2": { how: 0, t: "A big angle is fine: angle ÷ 360 × π × r².", look: [/angle/] }, "1-red-0": { how: 2, t: "Divide the sector's area by the circle's area, then × 360.", look: [/angle/] },
    "1-red-1": { how: 2, t: "Sector area ÷ (π × r²) × 360, then round.", look: [/nearest/] }, "1-red-2": { how: 1, t: "How many of these sectors make 360°?", look: [/whole/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Area of sectors", intro: "A new question every time. Pick your level. Give answers to 1 d.p. unless it says otherwise.",
  note: "Easy: friendly angles. Medium: any angle. Hard: work back to the angle.",
  make(level) {
    const R = SEEDC6(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), P = Math.PI, pick = (a) => a[Math.floor(R() * a.length)];
    if (level === "easy") { const th = pick([90, 180, 120, 60, 45, 270]), r = int(2, 12); return { q: `A sector has angle ${th}° and radius ${r} cm. Find its area to 1 d.p.`, ans: R1C6((th / 360) * P * r * r), work: `${FRC6(th, 360)} × π × ${r}² = ${D1C6((th / 360) * P * r * r)} cm².`, spec: SECTC6(r, th) }; }
    if (level === "medium") { const th = 5 * int(4, 68), r = int(2, 12); return { q: `A sector has angle ${th}° and radius ${r} cm. Find its area to 1 d.p.`, ans: R1C6((th / 360) * P * r * r), work: `${th} ÷ 360 × π × ${r}² = ${D1C6((th / 360) * P * r * r)} cm².`, spec: SECTC6(r, th, { start: 20 }) }; }
    const r = int(3, 10), A = int(5, Math.floor(P * r * r * 0.9)), v = Math.round((A / (P * r * r)) * 360); return { q: `A sector of a circle of radius ${r} cm has area ${A} cm². Find its angle to the nearest degree.`, ans: v, work: `${A} ÷ (π × ${r}²) × 360 = ${((A / (P * r * r)) * 360).toFixed(2)}…, so ${v}°.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1, Silver 3 and Gold 5 use these diagrams.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }, { label: "Silver 3", spec: L.tiered.silver[2][3].graph }, { label: "Gold 5", spec: L.tiered.gold[4][3].graph }] };

// ---------- Build it up: area of a sector ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC6(Math.floor(Math.random() * 1e9)); return { th: [90, 120, 60, 45, 180, 30, 40, 72][Math.floor(R() * 8)], r: 2 + Math.floor(R() * 11) }; };
  const s1 = (M) => ({ kind: "num", ans: M.r * M.r, label: "Whole circle = __π (cm²)", why: () => `${M.r}²`, hint: "π × r²" });
  const s2 = (M) => ({ kind: "num", ans: 360 / M.th, label: "How many of these sectors make the whole circle?", why: () => `360 ÷ ${M.th}`, hint: "360 ÷ the angle" });
  const s3 = (M) => ({ kind: "num", ans: R1C6((M.th / 360) * Math.PI * M.r * M.r), alt: [Math.round((M.th / 360) * Math.PI * M.r * M.r * 100) / 100], label: "Sector area (1 d.p.)", why: () => `${M.r * M.r}π ÷ ${NC6(360 / M.th)}`, hint: "the whole circle ÷ that number" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A sector has angle ${M.th}° and radius ${M.r} cm. Find its area to 1 d.p.`, spec: SECTC6(M.r, M.th), steps: steps(M) }; } });
  return { 0: { title: "the area of a sector", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The whole circle", "New: π × r².", (M) => [s1(M)]), card("The fraction", "New: how many sectors fill the circle.", (M) => [s1(M), s2(M)]), card("The sector", "New: share the area.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
