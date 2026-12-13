// U13-L1 Anatomy of a circle: lesson-specific interactive code
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NC1 = (v) => { v = Math.round(v * 100) / 100; return String(v); };
const BLUEC1 = "#3E7BFA", REDC1 = "#E5484D", TEALC1 = "#0F9D8A";
// a circle centre O with some of: radius OA, diameter BC, chord DE, tangent at F, sector, segment, arc. lab: { part: label }
const ANATC1 = (parts, lab = {}, names = true) => { const R = 4, O = [0, 0], pts = [{ n: "O", at: O, lp: 250 }], segs = [], x = {}, nm = (n) => (names ? n : "");
  if (parts.includes("radius")) { pts.push({ n: "A", at: OC(O, R, 25), lp: 25, lab: nm("A") }); segs.push({ a: "O", b: "A", c: BLUEC1, w: 1.6, t: lab.radius, side: -1 }); }
  if (parts.includes("diameter")) { pts.push({ n: "B", at: OC(O, R, 120), lp: 120, lab: nm("B") }, { n: "C", at: OC(O, R, 300), lp: 300, lab: nm("C") }); segs.push({ a: "B", b: "C", c: REDC1, w: 1.6, t: lab.diameter, side: 1, tf: 0.7 }); }
  if (parts.includes("chord")) { pts.push({ n: "D", at: OC(O, R, 195), lp: 195, lab: nm("D") }, { n: "E", at: OC(O, R, 255), lp: 255, lab: nm("E") }); segs.push({ a: "D", b: "E", c: TEALC1, w: 1.6, t: lab.chord, side: 1 }); }
  if (parts.includes("tangent")) { const F = OC(O, R, 65); pts.push({ n: "F", at: F, lp: 65, lab: nm("F") }); segs.push({ a: OC(F, 2.6, 155), b: OC(F, 2.6, 335), c: "#8B5CF6", w: 1.6, t: lab.tangent, side: -1 }); }
  if (parts.includes("sector")) (x.sectors = x.sectors || []).push({ c: "O", r: R, from: 130, to: 190, t: lab.sector });
  if (parts.includes("segment")) (x.csegs = x.csegs || []).push({ c: "O", r: R, from: 280, to: 20, t: lab.segment });
  if (parts.includes("arc")) (x.arcs = x.arcs || []).push({ c: "O", r: R, from: 340, to: 20, t: lab.arc });
  return CIRC({ circles: [{ c: "O", r: R }], pts, segs, pad: 1.8, ...x }); };
// circle centre O; A, B on the circle with angle AOB = theta, chord AB at the top
const TRIC1 = (theta, o = {}) => { const R = 4, O = [0, 0], [on, an, bn] = o.names || ["O", "A", "B"], A = OC(O, R, 90 + theta / 2), B = OC(O, R, 90 - theta / 2), tk = o.ticks === false ? 0 : 1;
  const angs = []; if (o.atO) angs.push({ at: on, a: an, b: bn, t: o.atO, c: REDC1 }); if (o.atA) angs.push({ at: an, a: on, b: bn, t: o.atA }); if (o.atB) angs.push({ at: bn, a: on, b: an, t: o.atB });
  return CIRC({ circles: [{ c: on, r: R }], pts: [{ n: on, at: O, lp: 270 }, { n: an, at: A, lp: 90 + theta / 2 }, { n: bn, at: B, lp: 90 - theta / 2 }],
    segs: [{ a: on, b: an, c: BLUEC1, w: 1.4, ticks: tk, t: o.r, side: 1 }, { a: on, b: bn, c: BLUEC1, w: 1.4, ticks: tk }, { a: an, b: bn, c: TEALC1, w: 1.4, t: o.ab, side: 1 }], angs, pad: 1.8 }); };
// two circles of radius r through each other's centres A and B, crossing at C (and D)
const TWOC1 = (r, o = {}) => { const h = (r * Math.sqrt(3)) / 2, segs = [{ a: "A", b: "B", c: BLUEC1, w: 1.3 }, { a: "A", b: "C", c: BLUEC1, w: 1.3 }, { a: "B", b: "C", c: BLUEC1, w: 1.3 }];
  if (o.rh) segs.push({ a: "A", b: "D", c: BLUEC1, w: 1.3 }, { a: "B", b: "D", c: BLUEC1, w: 1.3 });
  return CIRC({ circles: [{ c: "A", r }, { c: "B", r }], pts: [{ n: "A", at: [0, 0], lp: 180 }, { n: "B", at: [r, 0], lp: 0 }, { n: "C", at: [r / 2, h], lp: 90 }, { n: "D", at: [r / 2, -h], lp: 270 }], segs, pad: 1.6, aspect: 1.35 }); };
const ROWC1 = (n, d) => { const r = d / 2, W = n * d;
  return CIRC({ circles: Array.from({ length: n }, (_, i) => ({ c: [r + i * d, r], r, col: BLUEC1 })), segs: [[[0, 0], [W, 0]], [[W, 0], [W, d]], [[W, d], [0, d]], [[0, d], [0, 0]]].map(([a, b]) => ({ a, b, w: 1.2 })), pad: 1.2, aspect: Math.min(2.4, Math.max(1.2, n * 0.8)) }); };

// ---------- explorer: guided (radius → diameter → chord → longest chord → two radii and a chord), then free drawing ----------
// Students drag on the circle: from O to the circle makes a radius; from the circle to the circle makes a chord (a diameter if it goes through O).
// Every end on the circle can be dragged round it. Radius 5 cm.
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const W = 420, C = [210, 210], R = 160, CM = R / 5, SNAP = 6, LET = "ABDEFGHJKMNPQSTUVWXYZ";
  const STEPS = [
    { k: "radius", t: "Draw a radius", how: "Press on the centre O and drag out to the circle." },
    { k: "diameter", t: "Draw a diameter", how: "Press on the circle and drag straight across, through O, to the other side." },
    { k: "chord", t: "Draw a chord", how: "Join two points on the circle with a line that misses O." },
    { k: "longest", t: "The longest chord", how: "Drag one end of your chord round the circle. Make the chord as long as you can." },
    { k: "triangle", t: "Two radii and a chord", how: "Drag the chord shorter again. Then draw a radius from O to each end of the chord." },
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:18px;align-items:start">
    <svg data-svg viewBox="0 0 ${W} ${W}" style="width:100%;max-height:60vh;touch-action:none;user-select:none;background:#fff;border-radius:18px;cursor:crosshair" role="img" aria-label="Circle explorer"></svg>
    <div><div data-dots style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px"></div><div data-head style="font-size:22px;font-weight:900;margin-bottom:4px"></div><div data-how style="font-size:17px;margin-bottom:10px"></div>
    <div data-fb class="u6x-why" style="font-size:17px;min-height:4.5em"></div><div data-read style="font-size:16px;margin-top:8px;line-height:1.5"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free drawing</button><button type="button" data-b="clear">Clear</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), svg = q("[data-svg]");
  let pts = [], lines = [], step = 0, done = false, free = false, fb = "", drag = null, draw = null, nextLet = 0;
  const xy = (a) => [C[0] + R * Math.cos((a * Math.PI) / 180), C[1] - R * Math.sin((a * Math.PI) / 180)];
  const angOf = (p) => ((Math.atan2(C[1] - p[1], p[0] - C[0]) * 180) / Math.PI + 360) % 360;
  const adiff = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180);
  const P = (id) => (id === "O" ? C : xy(pts.find((p) => p.id === id).a));
  const len = (l) => Math.hypot(P(l.a)[0] - P(l.b)[0], P(l.a)[1] - P(l.b)[1]) / CM;
  const kind = (l) => (l.a === "O" || l.b === "O" ? "radius" : len(l) > 9.97 ? "diameter" : "chord");
  const newPt = (a) => { const used = new Set(pts.map((p) => p.id)), id = [...LET].find((c) => !used.has(c)) || LET[pts.length % LET.length] + "′"; pts.push({ id, a: (Math.round(a / 2) * 2) % 360 }); return id; };
  const near = (a) => { const p = pts.find((p) => adiff(p.a, a) < SNAP && lines.some((l) => !l.old && (l.a === p.id || l.b === p.id))); return p && p.id; };
  const svgPt = (e) => { const m = svg.getScreenCTM().inverse(), p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const r = p.matrixTransform(m); return [r.x, r.y]; };
  const tidy = () => { const used = new Set(lines.flatMap((l) => [l.a, l.b])); pts = pts.filter((p) => used.has(p.id)); };
  const chords = () => lines.filter((l) => kind(l) !== "radius");
  // the triangle OXY: a chord XY with radii OX and OY drawn
  const tri = () => { for (const c of lines) { if (c.a === "O" || c.b === "O") continue; const has = (id) => lines.some((l) => (l.a === "O" && l.b === id) || (l.b === "O" && l.a === id)); if (has(c.a) && has(c.b)) return c; } return null; };
  function arcAt(V, A, B, col, lab) {
    const a1 = Math.atan2(A[1] - V[1], A[0] - V[0]); let d = Math.atan2(B[1] - V[1], B[0] - V[0]) - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    const r = 28, p0 = [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)], p1 = [V[0] + r * Math.cos(a1 + d), V[1] + r * Math.sin(a1 + d)], m = a1 + d / 2, rl = r + 20;
    return `<path d="M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}" fill="none" stroke="${col}" stroke-width="2.4"/>` +
      `<text x="${(V[0] + rl * Math.cos(m)).toFixed(1)}" y="${(V[1] + rl * Math.sin(m) + 6).toFixed(1)}" text-anchor="middle" font-size="17" font-weight="900" fill="${col}" stroke="#fff" stroke-width="4" paint-order="stroke">${lab}</text>`;
  }
  function render() {
    const COL = { radius: "#3E7BFA", diameter: "#E5484D", chord: "#0F9D8A" }; let g = `<circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="#F7F9FC" stroke="#23264A" stroke-width="3"/>`;
    const T = tri();
    const inT = (l) => T && (l.a === "O" || l.b === "O") && [T.a, T.b].includes(l.a === "O" ? l.b : l.a);
    lines.forEach((l) => { const a = P(l.a), b = P(l.b), k = kind(l), col = COL[k], op = l.old ? 0.28 : 1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d], s = n[0] * (C[0] - m[0]) + n[1] * (C[1] - m[1]) > 0 ? -1 : 1;
      g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col}" stroke-width="5" stroke-linecap="round" opacity="${op}"/>`;
      if (l.old) return;
      if (inT(l)) { const t0 = [m[0] - n[0] * 9, m[1] - n[1] * 9], t1 = [m[0] + n[0] * 9, m[1] + n[1] * 9]; g += `<line x1="${t0[0]}" y1="${t0[1]}" x2="${t1[0]}" y2="${t1[1]}" stroke="${col}" stroke-width="3"/>`; }
      if (inT(l)) return;
      const lp = k === "diameter" ? [a[0] + (b[0] - a[0]) * 0.25, a[1] + (b[1] - a[1]) * 0.25] : m, off = k === "radius" ? 18 : 22;
      g += `<text x="${(lp[0] + n[0] * off * s).toFixed(1)}" y="${(lp[1] + n[1] * off * s + 6).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="900" fill="${col}" stroke="#fff" stroke-width="4" paint-order="stroke">${k} ${f1(len(l))} cm</text>`; });
    if (T) { const X = P(T.a), Y = P(T.b), th = adiff(pts.find((p) => p.id === T.a).a, pts.find((p) => p.id === T.b).a);
      if (th < 179) { const base = (180 - th) / 2; g += arcAt(C, X, Y, "#E5484D", `${Math.round(th)}°`) + arcAt(X, C, Y, "#8B5CF6", `${f1(base)}°`) + arcAt(Y, C, X, "#8B5CF6", `${f1(base)}°`); } }
    if (draw) { const a = draw.from === "O" ? C : xy(draw.fa); g += `<line x1="${a[0]}" y1="${a[1]}" x2="${draw.to[0]}" y2="${draw.to[1]}" stroke="#23264A" stroke-width="3" stroke-dasharray="8 6"/>`; }
    g += `<circle cx="${C[0]}" cy="${C[1]}" r="7" fill="#23264A"/><text x="${C[0] - 16}" y="${C[1] + 24}" font-size="20" font-weight="900" fill="#23264A" stroke="#fff" stroke-width="4" paint-order="stroke">O</text>`;
    pts.forEach((p) => { if (lines.filter((l) => l.a === p.id || l.b === p.id).every((l) => l.old)) { const c = xy(p.a); g += `<circle cx="${c[0]}" cy="${c[1]}" r="6" fill="#F2B33D" opacity=".4"/>`; return; }
      const c = xy(p.a), o = [C[0] + (R + 26) * Math.cos((p.a * Math.PI) / 180), C[1] - (R + 26) * Math.sin((p.a * Math.PI) / 180)];
      g += `<circle cx="${c[0]}" cy="${c[1]}" r="22" fill="transparent" style="cursor:grab"/><circle cx="${c[0]}" cy="${c[1]}" r="10" fill="#F2B33D" stroke="#23264A" stroke-width="2.5" style="cursor:grab"/>` +
        `<text x="${o[0]}" y="${o[1] + 7}" text-anchor="middle" font-size="20" font-weight="900" fill="#23264A">${p.id}</text>`; });
    svg.innerHTML = g;
    // panel
    q("[data-dots]").innerHTML = STEPS.map((s, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:13px;font-weight:800;${!free && i === step ? "background:#23264A;color:#fff" : i < step || free ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${s.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:13px;font-weight:800;${free ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free drawing</span>`;
    q("[data-head]").textContent = free ? "Free drawing" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = free ? "Draw radii, diameters and chords. Drag any yellow point round the circle." : STEPS[step].how;
    q("[data-fb]").innerHTML = fb;
    const live = lines.filter((l) => !l.old), r = live.filter((l) => kind(l) === "radius").length, d = live.filter((l) => kind(l) === "diameter").length, c = live.filter((l) => kind(l) === "chord").length;
    q("[data-read]").innerHTML = `Radius of the circle: <b>5 cm</b> · on the circle: <b>${r}</b> ${r === 1 ? "radius" : "radii"}, <b>${d}</b> diameter${d === 1 ? "" : "s"}, <b>${c}</b> chord${c === 1 ? "" : "s"}`;
    q('[data-b="next"]').style.display = free ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = free ? "none" : ""; q('[data-b="guide"]').style.display = free ? "" : "none";
  }
  // what to say once something changes, and whether the step is done
  function check(made) {
    if (free) { if (made) fb = { radius: "A <b>radius</b>: from the centre to the circle. Always 5 cm.", diameter: "A <b>diameter</b>: across through O. Always 10 cm: two radii.", chord: "A <b>chord</b>: it joins two points on the circle." }[kind(made)]; return; }
    const S = STEPS[step].k, mk = made && kind(made);
    if (S === "radius" && made) { if (mk === "radius") { done = true; fb = "✓ That's a <b>radius</b>: from the centre to the circle. It's 5 cm. Drag its end round the circle: does its length change?"; } else { lines = lines.filter((l) => l !== made); tidy(); fb = `That's a ${mk}. A radius starts at the centre O: press on O first.`; } }
    if (S === "diameter" && made) { if (mk === "diameter") { done = true; fb = "✓ A <b>diameter</b>: it goes through O, so it's two radii: 2 × 5 = 10 cm."; } else if (mk === "chord") { lines = lines.filter((l) => l !== made); tidy(); fb = "That misses the centre O, so it's a chord, not a diameter. Try again: aim straight through O."; } else { lines = lines.filter((l) => l !== made); tidy(); fb = "That's a radius. A diameter starts and ends on the circle."; } }
    if (S === "chord" && made) { if (mk === "chord") { done = true; fb = `✓ A <b>chord</b>: it joins two points on the circle. This one is ${f1(len(made))} cm: shorter than the diameter.`; } else if (mk === "diameter") { lines = lines.filter((l) => l !== made); tidy(); fb = "That goes through O: it's a diameter (a special chord). Draw one that misses O."; } else { lines = lines.filter((l) => l !== made); tidy(); fb = "That's a radius. A chord starts and ends on the circle."; } }
    if (S === "longest") { const c = lines.filter((l) => l.a !== "O" && l.b !== "O").map(len); const mx = Math.max(0, ...c); if (mx > 9.97) { done = true; fb = "✓ 10 cm: it goes through O now, so it's become a <b>diameter</b>. The diameter is the longest chord."; } else if (!done) fb = `Longest chord so far: ${f1(mx)} cm. Keep going.`; }
    if (S === "triangle") { const T = tri(); if (T && kind(T) === "chord") { const th = adiff(pts.find((p) => p.id === T.a).a, pts.find((p) => p.id === T.b).a); done = true;
        fb = `✓ Triangle O${T.a}${T.b}: O${T.a} = O${T.b} = 5 cm (radii), so it's <b>isosceles</b>. The base angles are equal: (180 − ${Math.round(th)}) ÷ 2 = ${f1((180 - th) / 2)}°. Drag ${T.a} or ${T.b}: do they ever stop being equal?`; }
      else if (mk === "radius") fb = "Good: now a radius to the other end of the chord too. Start at O and finish on the yellow point."; }
  }
  svg.addEventListener("pointerdown", (e) => { e.preventDefault(); const p = svgPt(e), dC = Math.hypot(p[0] - C[0], p[1] - C[1]);
    const hit = pts.find((x) => { const c = xy(x.a); return Math.hypot(c[0] - p[0], c[1] - p[1]) < 22 && lines.some((l) => !l.old && (l.a === x.id || l.b === x.id)); });
    if (hit) drag = { id: hit.id }; else if (dC < 24) draw = { from: "O", to: p }; else if (Math.abs(dC - R) < 26) draw = { from: "c", fa: angOf(p), to: p }; else return;
    svg.setPointerCapture(e.pointerId); render(); });
  svg.addEventListener("pointermove", (e) => { if (!drag && !draw) return; const p = svgPt(e);
    if (drag) { const pt = pts.find((x) => x.id === drag.id); pt.a = (Math.round(angOf(p) / 2) * 2) % 360;
      lines.forEach((l) => { if (l.dia && (l.a === pt.id || l.b === pt.id)) { const o = pts.find((x) => x.id === (l.a === pt.id ? l.b : l.a)); o.a = (pt.a + 180) % 360; } });
      if (STEPS[step] && !free && (STEPS[step].k === "longest" || STEPS[step].k === "triangle")) check(null);
      else if (!free && STEPS[step].k === "radius" && done) fb = "✓ Still 5 cm, wherever it points: every radius of a circle is the same length.";
      render(); return; }
    const dC = Math.hypot(p[0] - C[0], p[1] - C[1]); draw.to = Math.abs(dC - R) < 30 ? xy(angOf(p)) : p; render(); });
  const up = (e) => { if (drag) { drag = null; render(); return; } if (!draw) return; const p = svgPt(e), dC = Math.hypot(p[0] - C[0], p[1] - C[1]); let made = null;
    if (Math.abs(dC - R) < 30) { let a = angOf(p);
      if (draw.from === "O") { const id = near(a) || newPt(a); made = { a: "O", b: id }; }
      else { if (adiff(a, draw.fa) < 8) { draw = null; render(); return; }
        if (adiff(a, draw.fa + 180) < 7) a = (draw.fa + 180) % 360; // nearly through O: snap to a diameter
        const ida = near(draw.fa) || newPt(draw.fa), idb = near(a) || newPt(a); if (ida === idb) { draw = null; render(); return; }
        made = { a: ida, b: idb }; if (adiff(pts.find((x) => x.id === ida).a, pts.find((x) => x.id === idb).a) > 179.5) { made.dia = true; pts.find((x) => x.id === idb).a = (pts.find((x) => x.id === ida).a + 180) % 360; } } }
    else if (dC < 24 && draw.from === "c") { const id = near(draw.fa) || newPt(draw.fa); made = { a: "O", b: id }; }
    else fb = "Lines here start and end on the circle or at the centre O.";
    draw = null; if (made && !lines.some((l) => (l.a === made.a && l.b === made.b) || (l.a === made.b && l.b === made.a))) { lines.push(made); check(made); } tidy(); render(); };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", () => { drag = null; draw = null; render(); });
  host.querySelectorAll("[data-b]").forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; done = false; fb = ""; if (step === 2) lines.forEach((l) => (l.old = true)); if (step === 4) lines.forEach((l) => { if (kind(l) !== "chord" && kind(l) !== "diameter" || l.dia) l.old = true; }); if (step >= STEPS.length) { free = true; lines.forEach((l) => delete l.old); fb = "Your turn: draw anything you like. What's the same about every radius? Every diameter?"; } else if (STEPS[step].k === "longest" || STEPS[step].k === "triangle") check(null); }
    if (k === "free") { free = true; lines.forEach((l) => delete l.old); fb = "Draw radii, diameters and chords. Drag the yellow points round the circle."; }
    if (k === "clear") { lines = []; pts = []; nextLet = 0; fb = free ? "" : fb; if (!free) { done = false; check(null); fb = ""; } }
    if (k === "guide") { free = false; step = 0; done = false; lines = []; pts = []; nextLet = 0; fb = ""; }
    render(); }));
  render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  radius: (t) => { const a = 25 + t * 45; return { spec: CIRC({ circles: [{ c: "O", r: 4 }], pts: [{ n: "O", at: [0, 0], lp: a + 180 }, { n: "A", at: OC([0, 0], 4, a), lab: "", dot: true }], segs: [{ a: "O", b: "A", c: BLUEC1, w: 1.8, t: "4 cm", side: 1 }], pad: 1.8 }), cap: "from the centre to the circle: always the <b>same length</b>" }; },
  diameter: (t) => { const a = 20 + t * 30; return { spec: CIRC({ circles: [{ c: "O", r: 4 }], pts: [{ n: "O", at: [0, 0], lp: a + 90 }, { n: "B", at: OC([0, 0], 4, a), lab: "" }, { n: "C", at: OC([0, 0], 4, a + 180), lab: "" }],
    segs: [{ a: "O", b: "B", c: REDC1, w: 1.8, t: "4", side: 1 }, { a: "O", b: "C", c: REDC1, w: 1.8, t: "4", side: 1 }], pad: 1.8 }), cap: "across, through the centre: 4 + 4 = <b>8 cm</b>, two radii" }; },
  chord: (t) => { const a = 200 + 40 * Math.sin(t * 0.9), b = 330 - 30 * Math.sin(t * 0.6), Lc = 8 * Math.sin((Math.abs(b - a) * Math.PI) / 360);
    return { spec: CIRC({ circles: [{ c: "O", r: 4 }], pts: [{ n: "O", at: [0, 0], lp: 90 }, { n: "D", at: OC([0, 0], 4, a), lp: a }, { n: "E", at: OC([0, 0], 4, b), lp: b }], segs: [{ a: "D", b: "E", c: TEALC1, w: 1.8, t: `${f1(Lc)} cm`, side: 1 }], pad: 1.8 }), cap: "joins two points on the circle: at most <b>8 cm</b> (the diameter)" }; },
  arc: (t) => { const s = 30 + ((t * 50) % 300); return { spec: CIRC({ circles: [{ c: "O", r: 4 }], pts: [{ n: "O", at: [0, 0], lp: 270 }], arcs: [{ c: "O", r: 4, from: 30, to: s + 30 }], pad: 1.8 }), cap: `<b>part</b> of the circumference: ${Math.round(s)}° of the way round` }; },
  "isosceles triangle": (t) => { const th = Math.round(100 + 50 * Math.sin(t * 0.8)); return { spec: TRIC1(th, { atO: `${th}°`, atA: `${f1((180 - th) / 2)}°`, atB: `${f1((180 - th) / 2)}°` }), cap: `OA = OB, so the base angles stay equal: <b>${f1((180 - th) / 2)}°</b> and <b>${f1((180 - th) / 2)}°</b>` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  parts: (t) => { const p = ["radius", "diameter", "chord", "arc", "sector", "segment", "tangent"][Math.floor(t / 1.3) % 7]; return { spec: ANATC1([p], { [p]: p }, false), step: p, cap: `a <b>${p}</b>` }; },
  radii: (t) => { const th = [40, 70, 100, 140][Math.floor(t / 1.5) % 4]; return { spec: TRIC1(th, { atO: `${th}°`, atA: `${(180 - th) / 2}°`, atB: `${(180 - th) / 2}°` }), step: `angle AOB = ${th}°`, cap: `base angles: (180 − ${th}) ÷ 2 = ${(180 - th) / 2}°` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const LINES = ["A radius", "A diameter", "A chord", "A tangent"], REGS = ["A sector", "A segment", "An arc"];
  const LET = [["O", "A", "B"], ["O", "P", "Q"], ["O", "X", "Y"], ["O", "M", "N"], ["O", "R", "S"]];
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], half = (a, b) => int(2 * a, 2 * b) / 2;
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), CM = "Length (cm)", AN = "Angle (°)";
    const G = {
      "0-green-0": () => { const k = int(0, 2), nm = [["OA", "radius"], ["BC", "diameter"], ["DE", "chord"]][k]; return { q: `Use the diagram. O is the centre. What is the line ${nm[0]} called?`, a: LINES[k], parts: [{ t: "choice", opts: LINES, v: k, label: "It is…" }], graph: ANATC1(["radius", "diameter", "chord"]) }; },
      "0-green-1": () => { const k = int(0, 2), part = ["sector", "segment", "arc"][k]; return { q: k === 2 ? "Use the diagram. What is the red curve called?" : "Use the diagram. What is the shaded part called?", a: REGS[k], parts: [{ t: "choice", opts: REGS, v: k, label: "It is…" }], graph: ANATC1([part]) }; },
      "0-green-2": () => { const r = half(2, 12); return { q: `Use the diagram. O is the centre and the radius OA is ${NC1(r)} cm. Find the diameter.`, a: `${NC1(2 * r)} cm`, parts: [N(2 * r, CM)], graph: ANATC1(["radius", "diameter"], { radius: `${NC1(r)} cm` }) }; },
      "0-yellow-0": () => { const r = half(3, 20); return { q: `A circle has radius ${NC1(r)} cm. Find its diameter.`, a: `${NC1(2 * r)} cm`, parts: [N(2 * r, CM)] }; },
      "0-yellow-1": () => { const d = int(5, 40); return { q: `A circle has diameter ${d} cm. Find its radius.`, a: `${NC1(d / 2)} cm`, parts: [N(d / 2, CM)] }; },
      "0-yellow-2": () => { const r = half(3, 10), d = 2 * r, c = pick([d - 2, d - 1, d - 0.5, d + 0.5, d + 1, d + 2]), yes = c <= d;
        return { q: `A circle has radius ${NC1(r)} cm. Can a chord be ${NC1(c)} cm long?`, a: yes ? `Yes: the longest chord is ${NC1(d)} cm` : `No: the longest chord is ${NC1(d)} cm`, parts: [{ t: "yn", v: yes, label: "Can it?" }] }; },
      "0-red-0": () => { const r1 = int(2, 6), r2 = int(r1 + 2, 14), useD = R() < 0.5; return { q: `Two circles have the same centre. The small one has radius ${r1} cm. The big one has ${useD ? `diameter ${2 * r2}` : `radius ${r2}`} cm. How far apart are the two circles?`, a: `${r2 - r1} cm`, parts: [N(r2 - r1, CM)] }; },
      "0-red-1": () => { const n = int(2, 6), d = int(2, 9), useR = R() < 0.5, per = R() < 0.5, ans = per ? 2 * (n * d + d) : n * d;
        return { q: `${["", "", "Two", "Three", "Four", "Five", "Six"][n]} circles, each of ${useR ? `radius ${NC1(d / 2)}` : `diameter ${d}`} cm, sit in a row, touching, inside a rectangle that fits them exactly. Find the ${per ? "perimeter" : "length"} of the rectangle.`, a: `${ans} cm`, parts: [N(ans, CM)] }; },
      "0-red-2": () => { const c = int(5, 30); return { q: `The longest chord of a circle is ${c} cm. Find the radius.`, a: `${NC1(c / 2)} cm`, parts: [N(c / 2, CM)] }; },
      "1-green-0": () => { const [o, a, b] = pick(LET), k = int(0, 2), opts = [`${o}${a} and ${o}${b}`, `${o}${a} and ${a}${b}`, `${o}${b} and ${a}${b}`]; return { q: `Use the diagram. ${o} is the centre. Which two sides of triangle ${o}${a}${b} are equal?`, a: opts[0], parts: [{ t: "choice", opts, v: 0, label: "Equal sides" }], graph: TRIC1(int(4, 14) * 10, { names: [o, a, b] }) }; },
      "1-green-1": () => { const th = int(2, 16) * 10; return { q: `Use the diagram. O is the centre. Angle AOB = ${th}°. Find angle OAB.`, a: `${(180 - th) / 2}°`, parts: [N((180 - th) / 2, AN)], graph: TRIC1(th, { atO: `${th}°`, atA: "?" }) }; },
      "1-green-2": () => { const r = int(3, 12), ab = int(2, 2 * r - 1); return { q: `Use the diagram. O is the centre. The radius is ${r} cm and AB is ${ab} cm. Find the perimeter of triangle OAB.`, a: `${2 * r + ab} cm`, parts: [N(2 * r + ab, CM)], graph: TRIC1((360 / Math.PI) * Math.asin(ab / (2 * r)), { r: `${r} cm`, ab: `${ab} cm` }) }; },
      "1-yellow-0": () => { const th = int(2, 34) * 5; if (th % 2) return null; return { q: `O is the centre. Angle AOB = ${th}°. Find angle OAB.`, a: `${(180 - th) / 2}°`, parts: [N((180 - th) / 2, AN)] }; },
      "1-yellow-1": () => { const b = int(2, 17) * 5; return { q: `O is the centre. Angle OAB = ${b}°. Find angle AOB.`, a: `${180 - 2 * b}°`, parts: [N(180 - 2 * b, AN)] }; },
      "1-yellow-2": () => { const r = int(3, 15), ab = int(2, 2 * r - 1); return { q: `O is the centre. The radius is ${r} cm and triangle OAB has perimeter ${2 * r + ab} cm. Find AB.`, a: `${ab} cm`, parts: [N(ab, CM)] }; },
      "1-red-0": () => { const r = half(2, 12); return R() < 0.5 ? { q: `A regular hexagon has its six corners on a circle of radius ${NC1(r)} cm. Find the perimeter of the hexagon.`, a: `${NC1(6 * r)} cm`, parts: [N(6 * r, CM)] }
        : { q: `A regular hexagon has perimeter ${NC1(6 * r)} cm. Its six corners are on a circle. Find the radius of the circle.`, a: `${NC1(r)} cm`, parts: [N(r, CM)] }; },
      "1-red-1": () => { const r = half(2, 10), k = int(0, 2), t = `Two circles of radius ${NC1(r)} cm pass through each other's centres A and B. They cross at C and D.`;
        return [{ q: `${t} Find the perimeter of ACBD.`, a: `${NC1(4 * r)} cm`, parts: [N(4 * r, CM)] }, { q: `${t} Find the perimeter of triangle ABC.`, a: `${NC1(3 * r)} cm`, parts: [N(3 * r, CM)] }, { q: `${t} Find angle CAD.`, a: "120°", parts: [N(120, AN)] }][k]; },
      "1-red-2": () => { const x = int(5, 16) * 10, y = int(5, 16) * 10; if (x + y >= 340 || x + y <= 180) return null;
        return { q: `O is the centre. A, B and C are on the circle, with O inside triangle ABC. Angle AOB = ${x}° and angle BOC = ${y}°. Find angle ABC.`, a: `${(180 - x) / 2 + (180 - y) / 2}°`, parts: [N((180 - x) / 2 + (180 - y) / 2, AN)] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 1, t: "Through the centre? From the centre? Both ends on the circle?", look: [/called/] }, "0-green-1": { how: 1, t: "A sector is a slice between two radii; a segment is cut off by a chord; an arc is part of the circle.", look: [/called/] },
    "0-green-2": { how: 0, t: "The diameter is 2 radii.", look: [/diameter/] }, "0-yellow-0": { how: 0, t: "Diameter = 2 × radius.", look: [/diameter/] },
    "0-yellow-1": { how: 0, t: "Radius = diameter ÷ 2.", look: [/radius/] }, "0-yellow-2": { how: 2, t: "The longest chord is the diameter.", look: [/chord/] },
    "0-red-0": { how: 0, t: "Both radii start at the centre: subtract them.", look: [/apart/] }, "0-red-1": { how: 0, t: "Each circle takes up one diameter of the length; the width is one diameter.", look: [/rectangle/] },
    "0-red-2": { how: 2, t: "The longest chord is the diameter.", look: [/radius/] }, "1-green-0": { how: 0, t: "Which sides go from the centre to the circle?", look: [/equal/] },
    "1-green-1": { how: 0, t: "Take angle AOB from 180°, then halve it.", look: [/OAB/] }, "1-green-2": { how: 1, t: "Two radii plus the chord.", look: [/perimeter/] },
    "1-yellow-0": { how: 0, t: "(180 − angle AOB) ÷ 2.", look: [/OAB/] }, "1-yellow-1": { how: 0, t: "Angle OBA is the same as angle OAB.", look: [/AOB/] },
    "1-yellow-2": { how: 1, t: "Take the two radii off the perimeter.", look: [/Find AB/] }, "1-red-0": { how: 2, t: "The hexagon splits into 6 equilateral triangles: each side is a radius.", look: [/hexagon/] },
    "1-red-1": { how: 2, t: "AB, AC, BC, AD and BD are all radii.", look: [/radius/] }, "1-red-2": { how: 0, t: "Find the base angles in triangles OAB and OBC, then add the two at B.", look: [/ABC/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Anatomy of a circle", intro: "A new question every time. Pick your level.",
  note: "Easy: radius and diameter. Medium: base angles. Hard: an angle made of two triangles.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const r = int(6, 40) / 2; return R() < 0.5 ? { q: `A circle has radius ${NC1(r)} cm. Find its diameter, in cm.`, ans: 2 * r, work: `2 × ${NC1(r)} = ${NC1(2 * r)} cm.` } : { q: `A circle has diameter ${NC1(2 * r)} cm. Find its radius, in cm.`, ans: r, work: `${NC1(2 * r)} ÷ 2 = ${NC1(r)} cm.` }; }
    if (level === "medium") { const th = int(1, 17) * 10; return { q: `O is the centre. Angle AOB = ${th}°. Find angle OAB.`, ans: (180 - th) / 2, work: `OA = OB, so the base angles are equal: (180 − ${th}) ÷ 2 = ${(180 - th) / 2}°.`, spec: TRIC1(th, { atO: `${th}°`, atA: "?" }) }; }
    for (;;) { const x = int(5, 16) * 10, y = int(5, 16) * 10; if (x + y >= 340 || x + y <= 180) continue;
      return { q: `O is the centre. A, B and C are on the circle, with O inside triangle ABC. Angle AOB = ${x}° and angle BOC = ${y}°. Find angle ABC.`, ans: (180 - x) / 2 + (180 - y) / 2, work: `Angle OBA = (180 − ${x}) ÷ 2 = ${(180 - x) / 2}°. Angle OBC = (180 − ${y}) ÷ 2 = ${(180 - y) / 2}°. Angle ABC = ${(180 - x) / 2 + (180 - y) / 2}°.` }; }
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 2, Silver 5 and Gold 2 use these diagrams.", items: [
  { label: "Bronze 2", spec: L.tiered.bronze[1][3].graph }, { label: "Silver 5", spec: L.tiered.silver[4][3].graph }, { label: "Gold 2", spec: L.tiered.gold[1][3].graph }] };

// ---------- Build it up: base angles ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)); return { th: (2 + Math.floor(R() * 15)) * 10 }; };
  const s1 = (M) => ({ kind: "num", ans: 180 - M.th, label: "The two base angles together (°)", why: () => `180 − ${M.th}`, hint: "angles in a triangle add up to 180°" });
  const s2 = (M) => ({ kind: "num", ans: (180 - M.th) / 2, label: "Angle OAB (°)", why: () => `${180 - M.th} ÷ 2`, hint: "OA = OB, so the two base angles are equal" });
  const s3 = (M) => ({ kind: "num", ans: (180 - M.th) / 2, label: "Angle OBA (°)", why: () => "the same as angle OAB", hint: "base angles of an isosceles triangle are equal" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `O is the centre. Angle AOB = ${M.th}°. Find angles OAB and OBA.`, spec: TRIC1(M.th, { atO: `${M.th}°` }), steps: steps(M) }; } });
  return { 1: { title: "base angles", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("What's left", "New: 180 − angle AOB.", (M) => [s1(M)]), card("Share it", "New: angle OAB.", (M) => [s1(M), s2(M)]), card("The other one", "New: angle OBA.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
