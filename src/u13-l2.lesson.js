// U13-L2 Circle constructions: lesson-specific interactive code
const SEEDC2 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NC2 = (v) => { v = Math.round(v * 100) / 100; return String(v); };
const BLUEC2 = "#3E7BFA", PURC2 = "#8B5CF6";
// A (0, 0), B (d, 0): where circle centre A radius ra meets circle centre B radius rb (upper, lower), or null
const MEETC2 = (d, ra, rb) => { if (d >= ra + rb || d <= Math.abs(ra - rb)) return null; const x = (d * d + ra * ra - rb * rb) / (2 * d), h = Math.sqrt(ra * ra - x * x); return [[x, h], [x, -h]]; };
// the construction: circles centre A radius ra and centre B radius rb (default ra), AB = d; join: pairs of letters ("ACBCADBD")
const CONSC2 = (d, ra, rb, o = {}) => { rb = rb || ra; const m = MEETC2(d, ra, rb), join = o.join || "ACBC", segs = [{ a: "A", b: "B", w: 1.3, t: o.sides ? `${NC2(d)} cm` : null, side: 1 }];
  for (let i = 0; i < join.length; i += 2) { const a = join[i], b = join[i + 1], r = a === "A" ? ra : rb; segs.push({ a, b, c: BLUEC2, w: 1.5, t: o.labr === false ? null : `${NC2(r)} cm`, side: { AC: -1, BC: 1, AD: 1, BD: -1 }[a + b] || 1, tc: BLUEC2 }); }
  const pts = [{ n: "A", at: [0, 0], lp: 180 }, { n: "B", at: [d, 0], lp: 0 }]; if (m) { pts.push({ n: "C", at: m[0], lp: 90 }); if (join.includes("D") || o.both) pts.push({ n: "D", at: m[1], lp: 270 }); }
  return CIRC({ circles: [{ c: "A", r: ra, col: PURC2, w: 0.8, dash: true }, { c: "B", r: rb, col: PURC2, w: 0.8, dash: true }], pts, segs: m ? segs : segs.slice(0, 1), angs: o.angs || [], pad: 1.4, aspect: Math.min(1.8, Math.max(1.15, (d + ra + rb) / (2 * Math.max(ra, rb)))) }); };
const SSSC2 = (c, b, a, o = {}) => CONSC2(c, b, a, { sides: true, ...o });

// ---------- explorer: ruler and compasses ----------
// Compasses: press on a point, drag out, let go: a circle (snaps to pass through a point). Ruler: drag point to point. Move: drag A or B, or the edge of a circle.
// Where circles cross, new points appear (C, D, E, …), and they can be used as centres too.
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const W = 520, H = 420, CM = 26, LETS = "CDEFGHJKLMNPQRSTUVWXYZ";
  const STEPS = [
    { k: "c1", t: "Circle centre A", how: "Compasses: press on A, drag out to B and let go. The circle passes through B.", tool: "compass" },
    { k: "c2", t: "Circle centre B", how: "Compasses: press on B, drag out to A and let go.", tool: "compass" },
    { k: "tri", t: "Triangle ABC", how: "Ruler: drag from A to the crossing point C, then from B to C.", tool: "ruler" },
    { k: "rh", t: "Rhombus ACBD", how: "Ruler: join A to the other crossing point D, and B to D.", tool: "ruler" },
    { k: "kite", t: "Change a radius", how: "Move: drag the edge of the circle centred on B to make it bigger or smaller.", tool: "move" },
  ];
  const TB = (k, t) => `<button type="button" data-tool="${k}">${t}</button>`;
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center"><span style="font-weight:800">Tool:</span>${TB("compass", "Compasses")}${TB("ruler", "Ruler")}${TB("move", "Move")}</div>
    <div style="display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:18px;align-items:start">
    <svg data-svg viewBox="0 0 ${W} ${H}" style="width:100%;max-height:58vh;touch-action:none;user-select:none;background:#fff;border-radius:18px" role="img" aria-label="Construction explorer"></svg>
    <div><div data-dots style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px"></div><div data-head style="font-size:22px;font-weight:900;margin-bottom:4px"></div><div data-how style="font-size:17px;margin-bottom:10px"></div>
    <div data-fb class="u6x-why" style="font-size:17px;min-height:4.5em"></div><div data-read style="font-size:16px;margin-top:8px;line-height:1.5"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free drawing</button><button type="button" data-b="clear">Clear</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), svg = q("[data-svg]");
  let free0, circles, segs, names, step = 0, done = false, freeMode = false, fb = "", tool = "compass", act = null, P = {};
  const reset = () => { free0 = { A: [182, 210], B: [338, 210] }; circles = []; segs = [{ a: "A", b: "B" }]; names = {}; };
  reset();
  const dist = (p, q_) => Math.hypot(p[0] - q_[0], p[1] - q_[1]);
  const cmOf = (px) => Math.round((px / CM) * 10) / 10;
  // work out every point: A, B, then each circle in order, adding the points where it crosses the earlier circles
  function solve() { P = { ...free0 }; circles.forEach((c, i) => { c.ok = !!P[c.c] && (!c.through || !!P[c.through]); if (!c.ok) return; c.R = c.through ? dist(P[c.c], P[c.through]) : c.r * CM;
      for (let j = 0; j < i; j++) { const o = circles[j]; if (!o.ok) continue; const p0 = P[o.c], p1 = P[c.c], d = dist(p0, p1); if (d < 1e-6 || d >= o.R + c.R - 1e-6 || d <= Math.abs(o.R - c.R) + 1e-6) continue;
        const x = (d * d + o.R * o.R - c.R * c.R) / (2 * d), h = Math.sqrt(Math.max(0, o.R * o.R - x * x)), u = [(p1[0] - p0[0]) / d, (p1[1] - p0[1]) / d], m = [p0[0] + u[0] * x, p0[1] + u[1] * x];
        [[m[0] + u[1] * h, m[1] - u[0] * h], [m[0] - u[1] * h, m[1] + u[0] * h]].forEach((pt, s) => { const key = `${j}-${i}-${s}`; if (Object.values(P).some((v) => dist(v, pt) < 2)) return; if (!names[key]) names[key] = LETS[Object.keys(names).length % LETS.length]; P[key] = pt; }); } }); }
  const label = (k) => names[k] || k;
  const svgPt = (e) => { const m = svg.getScreenCTM().inverse(), p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const r = p.matrixTransform(m); return [r.x, r.y]; };
  const nearPt = (p, skip) => { let best = null, bd = 18; Object.entries(P).forEach(([k, v]) => { if (k === skip) return; const d = dist(v, p); if (d < bd) { bd = d; best = k; } }); return best; };
  const hasSeg = (a, b) => segs.some((s) => (s.a === a && s.b === b) || (s.a === b && s.b === a));
  // the shape on A and B: crossing points X with AX and BX drawn
  function shape() { const xs = Object.keys(P).filter((k) => k !== "A" && k !== "B" && hasSeg("A", k) && hasSeg("B", k)); return xs; }
  function arcAt(V, A, B, col, lab) {
    const a1 = Math.atan2(A[1] - V[1], A[0] - V[0]); let d = Math.atan2(B[1] - V[1], B[0] - V[0]) - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    const r = 24, p0 = [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)], p1 = [V[0] + r * Math.cos(a1 + d), V[1] + r * Math.sin(a1 + d)], m = a1 + d / 2, rl = r + 18;
    return `<path d="M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}" fill="none" stroke="${col}" stroke-width="2.2"/>` +
      `<text x="${(V[0] + rl * Math.cos(m)).toFixed(1)}" y="${(V[1] + rl * Math.sin(m) + 6).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="900" fill="${col}" stroke="#fff" stroke-width="4" paint-order="stroke">${lab}</text>`;
  }
  const angle = (V, A, B) => { const a = Math.atan2(A[1] - V[1], A[0] - V[0]), b = Math.atan2(B[1] - V[1], B[0] - V[0]); let d = Math.abs(a - b) * 180 / Math.PI; if (d > 180) d = 360 - d; return d; };
  function render() {
    solve(); let g = "";
    circles.forEach((c) => { if (!c.ok) return; const p = P[c.c]; g += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${c.R.toFixed(1)}" fill="none" stroke="${PURC2}" stroke-width="2.4" opacity=".75"/>`; });
    if (act && act.kind === "compass") { const p = P[act.c]; g += `<circle cx="${p[0]}" cy="${p[1]}" r="${act.R.toFixed(1)}" fill="none" stroke="${PURC2}" stroke-width="2" stroke-dasharray="7 6"/><line x1="${p[0]}" y1="${p[1]}" x2="${act.to[0]}" y2="${act.to[1]}" stroke="${PURC2}" stroke-width="2"/>` +
      `<text x="${((p[0] + act.to[0]) / 2).toFixed(1)}" y="${((p[1] + act.to[1]) / 2 - 10).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="900" fill="${PURC2}" stroke="#fff" stroke-width="4" paint-order="stroke">${NC2(act.R / CM)} cm</text>`; }
    const sh = shape();
    segs.forEach((s) => { if (!P[s.a] || !P[s.b]) return; const a = P[s.a], b = P[s.b], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = dist(a, b) || 1, n = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d], AB = s.a === "A" && s.b === "B";
      const out = sh.length ? (() => { const c = sh.map((k) => P[k]).concat([P.A, P.B]); const cx = c.reduce((t, v) => t + v[0], 0) / c.length, cy = c.reduce((t, v) => t + v[1], 0) / c.length; return n[0] * (cx - m[0]) + n[1] * (cy - m[1]) > 0 ? -1 : 1; })() : 1;
      g += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${AB ? "#23264A" : BLUEC2}" stroke-width="4" stroke-linecap="round"/>` +
        `<text x="${(m[0] + n[0] * 17 * out).toFixed(1)}" y="${(m[1] + n[1] * 17 * out + 5).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="900" fill="${AB ? "#23264A" : BLUEC2}" stroke="#fff" stroke-width="4" paint-order="stroke">${NC2(cmOf(d))} cm</text>`; });
    if (act && act.kind === "ruler") { const p = P[act.a]; g += `<line x1="${p[0]}" y1="${p[1]}" x2="${act.to[0]}" y2="${act.to[1]}" stroke="#23264A" stroke-width="3" stroke-dasharray="8 6"/>`; }
    if (sh.length === 1) { const X = P[sh[0]]; g += arcAt(P.A, P.B, X, "#E5484D", `${Math.round(angle(P.A, P.B, X))}°`) + arcAt(P.B, P.A, X, "#E5484D", `${Math.round(angle(P.B, P.A, X))}°`) + arcAt(X, P.A, P.B, "#E5484D", `${Math.round(angle(X, P.A, P.B))}°`); }
    if (sh.length >= 2) { const X = P[sh[0]], Y = P[sh[1]]; g += arcAt(P.A, X, Y, "#E5484D", `${Math.round(angle(P.A, X, Y))}°`) + arcAt(P.B, X, Y, "#E5484D", `${Math.round(angle(P.B, X, Y))}°`) + arcAt(X, P.A, P.B, "#E5484D", `${Math.round(angle(X, P.A, P.B))}°`) + arcAt(Y, P.A, P.B, "#E5484D", `${Math.round(angle(Y, P.A, P.B))}°`); }
    Object.entries(P).forEach(([k, v]) => { const fr = k === "A" || k === "B", lp = fr ? (k === "A" ? [-22, 6] : [14, 6]) : [12, -12];
      g += `<circle cx="${v[0].toFixed(1)}" cy="${v[1].toFixed(1)}" r="${fr ? 9 : 7}" fill="${fr ? "#23264A" : "#F2B33D"}" stroke="#23264A" stroke-width="2"/>` +
        `<text x="${(v[0] + lp[0]).toFixed(1)}" y="${(v[1] + lp[1]).toFixed(1)}" font-size="19" font-weight="900" fill="#23264A" stroke="#fff" stroke-width="4" paint-order="stroke">${label(k)}</text>`; });
    svg.innerHTML = g;
    host.querySelectorAll("[data-tool]").forEach((b) => (b.style.cssText = b.dataset.tool === tool ? "background:#23264A;color:#fff;border-color:#23264A" : ""));
    q("[data-dots]").innerHTML = STEPS.map((s, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:13px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${s.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:13px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free drawing</span>`;
    q("[data-head]").textContent = freeMode ? "Free drawing" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Compasses, ruler and move: construct anything. New points appear wherever circles cross, and you can use them as centres." : STEPS[step].how;
    q("[data-fb]").innerHTML = fb;
    const rows = segs.filter((s) => P[s.a] && P[s.b]).map((s) => `${label(s.a)}${label(s.b)} = <b>${NC2(cmOf(dist(P[s.a], P[s.b])))} cm</b>`);
    q("[data-read]").innerHTML = rows.join(" · ");
    q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
  }
  const rOf = (c) => (c.through ? dist(P[c.c], P[c.through]) / CM : c.r);
  const AB = () => dist(P.A, P.B) / CM;
  // describe the shape on A and B (a triangle or a quadrilateral) from the circles' radii
  function shapeNote() { const sh = shape(); if (!sh.length) return "";
    const s = (k) => `${label(k)}`, ac = cmOf(dist(P.A, P[sh[0]])), bc = cmOf(dist(P.B, P[sh[0]])), ab = cmOf(AB());
    if (sh.length === 1) return ac === bc && bc === ab ? `Triangle AB${s(sh[0])}: every side is ${NC2(ab)} cm, so it's <b>equilateral</b>: every angle is 60°.` : `Triangle AB${s(sh[0])}: A${s(sh[0])} = ${NC2(ac)} cm, B${s(sh[0])} = ${NC2(bc)} cm.`;
    const ad = cmOf(dist(P.A, P[sh[1]])), bd = cmOf(dist(P.B, P[sh[1]]));
    if (ac === bc && ad === bd && ac === ad) return `A${s(sh[0])}B${s(sh[1])}: all four sides ${NC2(ac)} cm (all radii of equal circles), so it's a <b>rhombus</b>.`;
    if (ac === ad && bc === bd) return `A${s(sh[0])} = A${s(sh[1])} = ${NC2(ac)} cm and B${s(sh[0])} = B${s(sh[1])} = ${NC2(bc)} cm: two pairs of equal sides next to each other, so it's a <b>kite</b>.`;
    return ""; }
  function check(ev) {
    if (freeMode) { if (ev && ev.circle) fb = `Circle centre ${label(ev.circle.c)}, radius ${NC2(rOf(ev.circle))} cm. Every point on it is ${NC2(rOf(ev.circle))} cm from ${label(ev.circle.c)}.`; if (ev && ev.seg) fb = `${label(ev.seg.a)}${label(ev.seg.b)} = ${NC2(cmOf(dist(P[ev.seg.a], P[ev.seg.b])))} cm. ` + shapeNote(); return; }
    const S = STEPS[step].k, ab = AB();
    const good = (c, at) => c.ok && c.c === at && Math.abs(rOf(c) - ab) < 0.05;
    if (S === "c1" && ev && ev.circle) { if (good(ev.circle, "A")) { done = true; fb = `✓ Every point on this circle is ${NC2(ab)} cm from A: the same as AB.`; } else { circles = circles.filter((c) => c !== ev.circle); fb = `That circle is centred on ${label(ev.circle.c)} with radius ${NC2(rOf(ev.circle))} cm. Start on A and let go on B.`; } }
    if (S === "c2" && ev && ev.circle) { if (good(ev.circle, "B")) { done = true; solve(); fb = `✓ The circles cross at ${label(Object.keys(names)[0])} and ${label(Object.keys(names)[1])}. Both points are ${NC2(ab)} cm from A <i>and</i> ${NC2(ab)} cm from B.`; } else { circles = circles.filter((c) => c !== ev.circle); fb = `That circle is centred on ${label(ev.circle.c)} with radius ${NC2(rOf(ev.circle))} cm. Start on B and let go on A.`; } }
    if (S === "tri") { const sh = shape(); if (sh.length >= 1) { done = true; fb = `✓ A${label(sh[0])} is a radius of the circle centre A, and B${label(sh[0])} is a radius of the circle centre B. Both circles have radius AB, so every side is ${NC2(ab)} cm: <b>equilateral</b>, every angle 60°.`; } else if (ev && ev.seg) fb = "Good. Now the other side of the triangle."; }
    if (S === "rh") { const sh = shape(); if (sh.length >= 2) { done = true; fb = `✓ ${shapeNote()} Its angles are 60°, 120°, 60° and 120°: two equilateral triangles.`; } else if (ev && ev.seg) fb = "Keep going: both A and B need joining to the second crossing point."; }
    if (S === "kite") { const cb = circles.find((c) => c.c === "B" && c.ok), sh = shape();
      if (sh.length >= 2 && cb && Math.abs(rOf(cb) - ab) >= 0.2) { done = true; fb = "✓ " + shapeNote() + " The circle centred on A still has radius AB, but the one centred on B doesn't."; }
      else if (sh.length < 2 && cb) { fb = "The circles don't cross now, so the shape has gone. Drag the edge of B's circle back."; } }
  }
  svg.addEventListener("pointerdown", (e) => { e.preventDefault(); solve(); const p = svgPt(e), k = nearPt(p);
    if (tool === "compass" && k) act = { kind: "compass", c: k, to: p, R: 0 };
    else if (tool === "ruler" && k) act = { kind: "ruler", a: k, to: p };
    else if (tool === "move") { if (k === "A" || k === "B") act = { kind: "drag", k }; else { let best = null, bd = 12; circles.forEach((c) => { if (!c.ok) return; const d = Math.abs(dist(P[c.c], p) - c.R); if (d < bd) { bd = d; best = c; } }); if (best) act = { kind: "rad", c: best }; } }
    if (!act) return; svg.setPointerCapture(e.pointerId); render(); });
  svg.addEventListener("pointermove", (e) => { if (!act) return; const p = svgPt(e);
    if (act.kind === "compass") { const s = nearPt(p, act.c); act.to = s ? P[s] : p; act.through = s; act.R = s ? dist(P[act.c], P[s]) : Math.max(0.5, Math.round((dist(P[act.c], p) / CM) * 2) / 2) * CM; }
    if (act.kind === "ruler") { const s = nearPt(p, act.a); act.to = s ? P[s] : p; }
    if (act.kind === "drag") { free0[act.k] = [Math.max(30, Math.min(W - 30, p[0])), Math.max(30, Math.min(H - 30, p[1]))]; solve(); if (!freeMode) check(null); }
    if (act.kind === "rad") { act.c.r = Math.max(0.5, Math.round((dist(P[act.c.c], p) / CM) * 10) / 10); delete act.c.through; solve(); check(null); }
    render(); });
  const up = () => { if (!act) return; const a = act; act = null;
    if (a.kind === "compass" && a.R > 8) { const c = a.through ? { c: a.c, through: a.through } : { c: a.c, r: a.R / CM }; circles.push(c); solve(); check({ circle: c }); }
    if (a.kind === "ruler") { const b = nearPt(a.to, a.a); if (b && !hasSeg(a.a, b)) { const s = { a: a.a, b }; segs.push(s); solve(); check({ seg: s }); } }
    render(); };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", () => { act = null; render(); });
  host.querySelectorAll("[data-tool]").forEach((b) => (b.onclick = () => { tool = b.dataset.tool; render(); }));
  host.querySelectorAll("[data-b]").forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; done = false; fb = ""; if (step >= STEPS.length) { freeMode = true; tool = "compass"; fb = "Your turn. Try: a regular hexagon (keep the compasses the same and step round a circle), or a kite with sides 3 cm and 5 cm."; } else { tool = STEPS[step].tool; check(null); } }
    if (k === "free") { freeMode = true; tool = "compass"; fb = "Compasses, ruler and move: construct anything you like."; }
    if (k === "clear") { reset(); fb = ""; if (!freeMode) { step = 0; done = false; tool = STEPS[0].tool; } }
    if (k === "guide") { freeMode = false; step = 0; done = false; reset(); fb = ""; tool = STEPS[0].tool; }
    render(); }));
  render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  construct: (t) => { const u = t % 8, s = Math.min(1, u / 2), s2 = Math.min(1, Math.max(0, (u - 2) / 2)), j = u > 4.5;
    const arcs = [{ c: "A", r: 5, from: 0, to: 1 + 359 * s, col: PURC2, w: 1 }]; if (s2 > 0) arcs.push({ c: "B", r: 4, from: 180, to: 180 + 1 + 359 * s2, col: PURC2, w: 1 });
    const m = MEETC2(6, 5, 4); return { spec: CIRC({ pts: [{ n: "A", at: [0, 0], lp: 180 }, { n: "B", at: [6, 0], lp: 0 }].concat(s2 >= 1 ? [{ n: "C", at: m[0], lp: 90 }] : []), arcs,
      segs: [{ a: "A", b: "B", t: "6 cm", side: -1 }].concat(j ? [{ a: "A", b: "C", c: BLUEC2, w: 1.5, t: "5 cm", side: 1 }, { a: "B", b: "C", c: BLUEC2, w: 1.5, t: "4 cm", side: 1 }] : []), box: [[-5.2, -5.2], [10.2, 5.2]], pad: 1.2, aspect: 1.5 }),
      cap: u < 2 ? "circle centre A, radius <b>5 cm</b>" : u < 4.5 ? "circle centre B, radius <b>4 cm</b>" : "join to where they cross: a triangle with sides 6, 5 and 4 cm" }; },
  compasses: (t) => { const sw = Math.min(359, ((t * 110) % 450)), a = sw; return { spec: CIRC({ pts: [{ n: "O", at: [0, 0], lp: 225 }, { n: "P", at: OC([0, 0], 4, a), lab: "" }], arcs: [{ c: "O", r: 4, from: 0, to: Math.max(1, sw), col: PURC2, w: 1.2 }], segs: [{ a: "O", b: "P", c: "#23264A", w: 1.3, t: "4 cm", side: 1 }], box: [[-4.4, -4.4], [4.4, 4.4]], pad: 1.4 }), cap: "the compasses keep the radius fixed: <b>4 cm</b> all the way round" }; },
  "equilateral triangle": (t) => { const r = 4 + 1.5 * Math.sin(t * 0.9); return { spec: CONSC2(r, r, r, { labr: true }), cap: `circles through each other's centres: every side is ${NC2(Math.round(r * 10) / 10)} cm, every angle <b>60°</b>` }; },
  rhombus: (t) => { const d = 6 + 2.5 * Math.sin(t * 0.8); return { spec: CONSC2(d, 5, 5, { join: "ACBCADBD", both: true }), cap: "two equal circles: four sides, all radii, all <b>5 cm</b>" }; },
  kite: (t) => { const rb = 5 + 2 * Math.sin(t * 0.8); return { spec: CONSC2(6, 4, rb, { join: "ACBCADBD", both: true, labr: true }), cap: `AC = AD = 4 cm, BC = BD = ${NC2(Math.round(rb * 10) / 10)} cm: <b>two pairs</b> next to each other` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  build: (t) => { const k = Math.floor(t / 1.6) % 3, [c, b, a] = [[6, 5, 4], [7, 6, 3], [5, 5, 5]][k]; return { spec: SSSC2(c, b, a), step: `${c}, ${b}, ${a} cm`, cap: `circles of radius ${b} cm and ${a} cm on a ${c} cm base` }; },
  shapes: (t) => { const k = Math.floor(t / 1.6) % 3, [ra, rb] = [[5, 5], [4, 6.5], [6, 6]][k], d = k === 2 ? 6 : 6.5; return { spec: CONSC2(d, ra, rb, { join: "ACBCADBD", both: true }), step: ["equal circles", "different circles", "through each other's centres"][k], cap: ["a <b>rhombus</b>", "a <b>kite</b>", "two <b>equilateral</b> triangles"][k] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const SH = ["A rhombus", "A kite", "A square", "A rectangle"], NM = [["P", "Q", "R"], ["A", "B", "C"], ["X", "Y", "Z"], ["L", "M", "N"]];
  function make(slot, seed) {
    const R = SEEDC2(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], half = (a, b) => int(2 * a, 2 * b) / 2;
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), CM_ = "Length (cm)", AN = "Angle (°)";
    const tri = () => { for (;;) { const c = int(5, 10), b = int(3, c), a = int(2, c); if (a + b > c + 1 && a !== b) return [c, b, a]; } };
    const G = {
      "0-green-0": () => { const [c, b, a] = tri(); return { q: `Use the diagram. The circle centred on A has radius ${b} cm. How long is AC?`, a: `${b} cm`, parts: [N(b, CM_)], graph: SSSC2(c, b, a, { labr: false }) }; },
      "0-green-1": () => { const [c, b, a] = tri(); return { q: `Use the diagram. The circle centred on B has radius ${a} cm. How long is BC?`, a: `${a} cm`, parts: [N(a, CM_)], graph: SSSC2(c, b, a, { labr: false }) }; },
      "0-green-2": () => { const [c, b, a] = tri(); return { q: `Use the diagram. AB = ${c} cm. Find the perimeter of triangle ABC.`, a: `${a + b + c} cm`, parts: [N(a + b + c, CM_)], graph: SSSC2(c, b, a) }; },
      "0-yellow-0": () => { const s = half(3, 12); return { q: `You construct an equilateral triangle with sides ${NC2(s)} cm. What do you set the compasses to?`, a: `${NC2(s)} cm`, parts: [N(s, CM_)] }; },
      "0-yellow-1": () => { const [x, y, z] = pick(NM), [c, b, a] = tri(), atY = R() < 0.5; return { q: `Triangle ${x}${y}${z} has ${x}${y} = ${c} cm, ${x}${z} = ${b} cm and ${y}${z} = ${a} cm. ${x}${y} is the base. What radius is the circle centred on ${atY ? y : x}?`, a: `${atY ? a : b} cm`, parts: [N(atY ? a : b, CM_)] }; },
      "0-yellow-2": () => { const c = int(6, 15), yes = R() < 0.5, a = int(2, c - 2), b = yes ? int(c - a + 1, c) : int(1, c - a - 1); if (b < 1 || b > c) return null;
        return { q: `Can you construct a triangle with sides ${Math.min(a, b)} cm, ${Math.max(a, b)} cm and ${c} cm?`, a: yes ? `Yes: ${a} + ${b} = ${a + b}, more than ${c}` : `No: ${a} + ${b} = ${a + b}, less than ${c}`, parts: [{ t: "yn", v: yes, label: "Can it be built?" }] }; },
      "0-red-0": () => { const a = int(3, 9), b = int(a + 1, 14), big = R() < 0.5, v = big ? a + b - 1 : b - a + 1;
        return { q: `A triangle has sides ${a} cm, ${b} cm and x cm, where x is a whole number. What is the ${big ? "largest" : "smallest"} x can be?`, a: `${v}`, parts: [N(v, "x")] }; },
      "0-red-1": () => { const r = half(2, 9), k = int(0, 1); return k === 0 ? { q: `You set the compasses to ${NC2(r)} cm and step them round a circle of radius ${NC2(r)} cm, then join the marks. Find the perimeter of the shape.`, a: `${NC2(6 * r)} cm`, parts: [N(6 * r, CM_)] }
        : { q: `A regular hexagon is constructed by stepping the compasses round a circle. Its perimeter is ${NC2(6 * r)} cm. What was the radius of the circle?`, a: `${NC2(r)} cm`, parts: [N(r, CM_)] }; },
      "0-red-2": () => { const r = half(2, 9), eq = R() < 0.5, d = eq ? r : half(1, 2 * r - 0.5); if (d >= 2 * r) return null;
        return { q: eq ? `Circles of radius ${NC2(r)} cm pass through each other's centres A and B, and cross at C and D. Find the perimeter of ACBD.` : `Circles of radius ${NC2(r)} cm, centres A and B ${NC2(d)} cm apart, cross at C and D. Find the perimeter of ACBD.`, a: `${NC2(4 * r)} cm`, parts: [N(4 * r, CM_)] }; },
      "1-green-0": () => { const k = R() < 0.5, ra = int(3, 6), rb = k ? ra : ra + int(1, 3), d = int(Math.max(rb - ra + 2, 3), ra + rb - 1); return { q: "Use the diagram. What shape is ACBD?", a: SH[k ? 0 : 1], parts: [{ t: "choice", opts: SH, v: k ? 0 : 1, label: "It is…" }], graph: CONSC2(d, ra, rb, { join: "ACBCADBD", both: true }) }; },
      "1-green-1": () => { const ra = int(3, 7), rb = R() < 0.5 ? ra : int(ra + 1, ra + 4), d = int(Math.max(rb - ra + 2, 3), ra + rb - 1); return { q: "Use the diagram. Find the perimeter of ACBD.", a: `${2 * (ra + rb)} cm`, parts: [N(2 * (ra + rb), CM_)], graph: CONSC2(d, ra, rb, { join: "ACBCADBD", both: true }) }; },
      "1-green-2": () => { const ra = int(3, 7), rb = int(ra + 1, ra + 4), d = int(Math.max(rb - ra + 2, 3), ra + rb - 1), askA = R() < 0.5;
        return { q: `Use the diagram. The circle centred on A has radius ${ra} cm and the circle centred on B has radius ${rb} cm. How long is ${askA ? "AD" : "BD"}?`, a: `${askA ? ra : rb} cm`, parts: [N(askA ? ra : rb, CM_)], graph: CONSC2(d, ra, rb, { join: "ACBCADBD", both: true, labr: false }) }; },
      "1-yellow-0": () => { const ra = half(2, 8), eq = R() < 0.5, rb = eq ? ra : ra + half(1, 4); return { q: eq ? `Circles of radius ${NC2(ra)} cm, centres A and B, cross at C and D. What shape is ACBD?` : `A circle centre A radius ${NC2(ra)} cm and a circle centre B radius ${NC2(rb)} cm cross at C and D. What shape is ACBD?`, a: SH[eq ? 0 : 1], parts: [{ t: "choice", opts: SH, v: eq ? 0 : 1, label: "It is…" }] }; },
      "1-yellow-1": () => { const ra = half(2, 8), rb = ra + half(1, 5); return { q: `A circle centre A radius ${NC2(ra)} cm and a circle centre B radius ${NC2(rb)} cm cross at C and D. Find the perimeter of ACBD.`, a: `${NC2(2 * (ra + rb))} cm`, parts: [N(2 * (ra + rb), CM_)] }; },
      "1-yellow-2": () => { const r = half(2, 9), k = int(0, 2), ang = ["ABC", "ACB", "BAC"][k]; return { q: `Circles of radius ${NC2(r)} cm pass through each other's centres A and B, and cross at C. Find angle ${ang}.`, a: "60°", parts: [N(60, AN)] }; },
      "1-red-0": () => { const r = int(2, 8), rb = int(r + 1, 14), P_ = 2 * (r + rb); return { q: `A kite ACBD is made from a circle centre A radius r cm and a circle centre B radius ${rb} cm. Its perimeter is ${P_} cm. Find r.`, a: `${r}`, parts: [N(r, "r")] }; },
      "1-red-1": () => { const r = half(2, 9), k = int(0, 3), [ang, v] = [["CAD", 120], ["CBD", 120], ["ACD", 30], ["BCD", 30]][k];
        return { q: `Circles of radius ${NC2(r)} cm pass through each other's centres A and B, and cross at C and D. Find angle ${ang}.`, a: `${v}°`, parts: [N(v, AN)] }; },
      "1-red-2": () => { const r = half(2, 8), k = int(0, 2); return [{ q: `A regular hexagon is constructed by stepping ${NC2(r)} cm round a circle centre O. P and Q are neighbouring corners. Find angle POQ.`, a: "60°", parts: [N(60, AN)] },
        { q: `A regular hexagon is constructed by stepping ${NC2(r)} cm round a circle centre O. P and Q are neighbouring corners. Find angle OPQ.`, a: "60°", parts: [N(60, AN)] },
        { q: `A regular hexagon is constructed by stepping ${NC2(r)} cm round a circle centre O. Find one interior angle of the hexagon.`, a: "120°", parts: [N(120, AN)] }][k]; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 1, t: "C is on the circle centred on A: AC is a radius.", look: [/AC/] }, "0-green-1": { how: 1, t: "C is on the circle centred on B: BC is a radius.", look: [/BC/] },
    "0-green-2": { how: 1, t: "AC and BC are the two radii. Add AB.", look: [/perimeter/] }, "0-yellow-0": { how: 0, t: "Every side is the same length: so is the radius.", look: [/compasses/] },
    "0-yellow-1": { how: 1, t: "The circle centred on a point sets the length of the side from that point.", look: [/radius/] }, "0-yellow-2": { how: 2, t: "Do the two shorter sides add up to more than the longest?", look: [/construct/] },
    "0-red-0": { how: 2, t: "The two circles must cross: the third side has to be less than the sum and more than the difference.", look: [/x/] }, "0-red-1": { how: 0, t: "Each step is one radius, and it takes 6 steps to get round.", look: [/hexagon|shape/] },
    "0-red-2": { how: 0, t: "AC, BC, AD and BD are all radii.", look: [/perimeter/] }, "1-green-0": { how: 0, t: "Are the circles the same size?", look: [/shape/] },
    "1-green-1": { how: 1, t: "Two sides from each circle.", look: [/perimeter/] }, "1-green-2": { how: 1, t: "Which circle is D on? It's on both: which centre is the line from?", look: [/long/] },
    "1-yellow-0": { how: 1, t: "Equal circles: four equal sides. Different circles: two pairs next to each other.", look: [/shape/] }, "1-yellow-1": { how: 1, t: "2 × (one radius + the other).", look: [/perimeter/] },
    "1-yellow-2": { how: 2, t: "AB, AC and BC are all radii.", look: [/angle/] }, "1-red-0": { how: 1, t: "Take B's two sides off the perimeter, then halve.", look: [/Find r/] },
    "1-red-1": { how: 2, t: "Two equilateral triangles back to back. CD cuts the 60° angles at C and D in half.", look: [/angle/] }, "1-red-2": { how: 2, t: "OP, OQ and PQ are all the radius: an equilateral triangle.", look: [/angle/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Circle constructions", intro: "A new question every time. Pick your level.",
  note: "Easy: a kite's perimeter. Medium: the third side. Hard: a missing radius.",
  make(level) {
    const R = SEEDC2(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const ra = int(2, 8), rb = int(ra + 1, 12); return { q: `A circle centre A radius ${ra} cm and a circle centre B radius ${rb} cm cross at C and D. Find the perimeter of ACBD, in cm.`, ans: 2 * (ra + rb), work: `AC = AD = ${ra} cm and BC = BD = ${rb} cm: ${ra} + ${ra} + ${rb} + ${rb} = ${2 * (ra + rb)} cm.` }; }
    if (level === "medium") { const a = int(3, 9), b = int(a + 1, 14); return { q: `A triangle has sides ${a} cm, ${b} cm and x cm, where x is a whole number. What is the largest x can be?`, ans: a + b - 1, work: `The circles only cross if x < ${a} + ${b} = ${a + b}. The largest whole number is ${a + b - 1}.` }; }
    const r = int(2, 8), rb = int(r + 1, 14); return { q: `A kite ACBD is made from a circle centre A radius r cm and a circle centre B radius ${rb} cm. Its perimeter is ${2 * (r + rb)} cm. Find r.`, ans: r, work: `BC + BD = ${2 * rb} cm, so AC + AD = ${2 * (r + rb)} − ${2 * rb} = ${2 * r} cm, and r = ${r}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 5 and Silver 3 use these diagrams.", items: [{ label: "Bronze 5", spec: L.tiered.bronze[4][3].graph }, { label: "Silver 3", spec: L.tiered.silver[2][3].graph }] };

// ---------- Build it up: the perimeter of a kite ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC2(Math.floor(Math.random() * 1e9)), ra = 2 + Math.floor(R() * 6); return { ra, rb: ra + 1 + Math.floor(R() * 5) }; };
  const s1 = (M) => ({ kind: "num", ans: 2 * M.ra, label: "AC + AD (cm)", why: () => `${M.ra} + ${M.ra}`, hint: "AC and AD are both radii of the circle centred on A" });
  const s2 = (M) => ({ kind: "num", ans: 2 * M.rb, label: "BC + BD (cm)", why: () => `${M.rb} + ${M.rb}`, hint: "BC and BD are both radii of the circle centred on B" });
  const s3 = (M) => ({ kind: "num", ans: 2 * (M.ra + M.rb), label: "Perimeter of ACBD (cm)", why: () => `${2 * M.ra} + ${2 * M.rb}`, hint: "add all four sides" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A circle centre A radius ${M.ra} cm and a circle centre B radius ${M.rb} cm cross at C and D. Find the perimeter of ACBD.`, spec: CONSC2(Math.max(M.rb - M.ra + 2, M.rb), M.ra, M.rb, { join: "ACBCADBD", both: true, labr: false }), steps: steps(M) }; } });
  return { 1: { title: "the perimeter of a kite", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("From A", "New: the two sides from A.", (M) => [s1(M)]), card("From B", "New: the two sides from B.", (M) => [s1(M), s2(M)]), card("All four", "New: the perimeter.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
