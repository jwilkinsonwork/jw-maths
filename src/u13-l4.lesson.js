// U13-L4 Perimeter of compound shapes: lesson-specific interactive code
const SEEDC4 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NC4 = (v) => { v = Math.round(v * 100) / 100; return String(v); };
const R1C4 = (x) => Math.round(x * 10 + 1e-9) / 10, D1C4 = (x) => R1C4(x).toFixed(1);
// an answer rounded to 1 d.p.: also accept 2 d.p., and the same working with π = 3.14
const NPC4 = (exact, w314, label) => ({ t: "num", v: R1C4(exact), alt: [Math.round(exact * 100) / 100, R1C4(w314), Math.round(w314 * 100) / 100], label });
const BLUEC4 = "#3E7BFA", REDC4 = "#E5484D", INKC4 = "#23264A", GREYC4 = "#8A93B0", GOLDC4 = "#F2B33D";
const CMC4 = (v) => `${NC4(v)} cm`;

// ---------- compound-shape diagrams (mirror u13lib/draw4.py) ----------
// pieces in order round the outside: ["L", a, b, label] or ["A", c, r, a0, a1, label, out] (a1 < a0 = clockwise). joins: [a, b, label, side] dashed inside edges.
const OUTC4 = (pieces, joins = [], o = {}) => {
  const poly = [], segs = [], arcs = [];
  for (const p of pieces) {
    if (p[0] === "L") { const [, a, b, t] = p; poly.push(a); const s = { a, b, c: INKC4, w: 1.6, side: 1 }; if (t) Object.assign(s, { t, tc: t === "?" ? REDC4 : INKC4 }); segs.push(s); }
    else { const [, c, r, a0, a1, t, out] = p, n = Math.max(8, Math.floor(Math.abs(a1 - a0) / 6)); for (let i = 0; i < n; i++) poly.push(OC(c, r, a0 + ((a1 - a0) * i) / n));
      const a = { c, r, from: Math.min(a0, a1), to: Math.max(a0, a1), col: REDC4, w: 1.8 }; if (t) Object.assign(a, { t, out: out != null ? out : 0.16 }); arcs.push(a); }
  }
  for (const j of joins) { const s = { a: j[0], b: j[1], c: GREYC4, w: 0.9, dash: true }; if (j[2]) Object.assign(s, { t: j[2], side: j[3] != null ? j[3] : -1, tc: INKC4 }); segs.push(s); }
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  return CIRC({ polys: [{ p: poly, fill: GOLDC4 }], arcs, segs, pts: [{ n: "o", at: poly[0], lab: "", dot: false }], box: [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], pad: o.pad || 2.5, aspect: o.aspect || 1.3 });
};
const LSHC4 = (W, H, a, b, o = {}) => { const P = [[0, 0], [W, 0], [W, b], [a, b], [a, H], [0, H]], labs = o.labs || [CMC4(W), CMC4(b), "?", "?", CMC4(a), CMC4(H)], pc = [];
  for (let i = 0; i < 6; i++) pc.push(o.semiTop && i === 4 ? ["A", [a / 2, H], a / 2, 0, 180, null] : ["L", P[i], P[(i + 1) % 6], labs[i]]);
  const joins = o.split ? [[[a, 0], [a, b]]] : []; if (o.semiTop) joins.push([[a, H], [0, H], labs[4], 1]);
  return OUTC4(pc, joins, { aspect: W >= H ? 1.25 : 1.0 }); };
const HOUSEC4 = (w, h, s) => { const ht = Math.sqrt(s * s - (w / 2) ** 2), P = [[0, 0], [w, 0], [w, h], [w / 2, h + ht], [0, h]], labs = [CMC4(w), CMC4(h), CMC4(s), CMC4(s), CMC4(h)];
  return OUTC4(P.map((p, i) => ["L", p, P[(i + 1) % 5], labs[i]]), [[[0, h], [w, h]]], { aspect: 1.0 }); };
const TEEC4 = (W, h1, w2, h2) => { const x0 = (W - w2) / 2, P = [[0, 0], [W, 0], [W, h1], [x0 + w2, h1], [x0 + w2, h1 + h2], [x0, h1 + h2], [x0, h1], [0, h1]], labs = [CMC4(W), CMC4(h1), "?", CMC4(h2), CMC4(w2), null, "?", null];
  return OUTC4(P.map((p, i) => ["L", p, P[(i + 1) % 8], labs[i]]), [[[x0, h1], [x0 + w2, h1]]], { aspect: 1.25 }); };
const RSEMIC4 = (L, w, o = {}) => { const pc = [["L", [0, 0], [L, 0], CMC4(L)], ["A", [L, w / 2], w / 2, -90, 90, o.lc || null, 0.12], ["L", [L, w], [0, w], null]], joins = [[[L, 0], [L, w], CMC4(w), -1]];
  if (o.ends === 2) { pc.push(["A", [0, w / 2], w / 2, 90, 270, null]); joins.push([[0, w], [0, 0]]); } else pc.push(["L", [0, w], [0, 0], null]);
  return OUTC4(pc, joins, { aspect: 1.6 }); };
const RCUTC4 = (W, H, d) => { const x1 = (W - d) / 2, x2 = (W + d) / 2, pc = [["L", [0, 0], [W, 0], CMC4(W)], ["L", [W, 0], [W, H], CMC4(H)]];
  if (d < W) pc.push(["L", [W, H], [x2, H], null]); pc.push(["A", [W / 2, H], d / 2, 0, -180, null]); if (d < W) pc.push(["L", [x1, H], [0, H], null]); pc.push(["L", [0, H], [0, 0], null]);
  return OUTC4(pc, [[[x2, H], [x1, H], CMC4(d), 1]], { aspect: 1.3 }); };
const SQQC4 = (s) => OUTC4([["L", [0, 0], [s, 0], CMC4(s)], ["L", [s, 0], [2 * s, 0], CMC4(s)], ["A", [s, 0], s, 0, 90, null], ["L", [s, s], [0, s], null], ["L", [0, s], [0, 0], CMC4(s)]], [[[s, 0], [s, s]]], { aspect: 1.5 });
const SQCUTC4 = (s, r) => OUTC4([["L", [0, 0], [s, 0], CMC4(s)], ["L", [s, 0], [s, s - r], null], ["A", [s, s], r, 270, 180, null], ["L", [s - r, s], [0, s], null], ["L", [0, s], [0, 0], CMC4(s)]], [[[s, s - r], [s, s], CMC4(r), 1]], { aspect: 1.1 });
const CORNC4 = (W, H, r) => OUTC4([["L", [r, 0], [W - r, 0], null], ["A", [W, 0], r, 180, 90, null], ["L", [W, r], [W, H - r], null], ["A", [W, H], r, 270, 180, null], ["L", [W - r, H], [r, H], null], ["A", [0, H], r, 360, 270, null],
  ["L", [0, H - r], [0, r], null], ["A", [0, 0], r, 90, 0, null]], [[[0, 0], [W, 0], CMC4(W), 1], [[W, 0], [W, H], CMC4(H), 1]], { aspect: 1.4 });

// ---------- explorer: build a compound shape on squared paper ----------
// Paint squares (1 square = 1 cm). The red line is the perimeter: inside edges don't count. Stick semicircles on, or cut them out, along a straight outside edge.
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const S = 32, GX = 32, GY = 26, COLS = 18, ROWS = 11, W = GX * 2 + COLS * S, H = GY * 2 + ROWS * S;
  const STEPS = [
    { k: "rect", t: "A rectangle", how: "With Add squares, drag across the grid to draw a rectangle 6 cm by 4 cm. (1 square = 1 cm.)", tool: "add" },
    { k: "L", t: "Make an L", how: "Drag again to join a second rectangle onto it, making an L-shape.", tool: "add" },
    { k: "miss", t: "Missing sides", how: "Two lengths are hidden. Work them out from the lengths you can see, and type them in.", tool: null },
    { k: "on", t: "Stick on a semicircle", how: "Choose Semicircle on, then drag along a straight outside edge.", tool: "on" },
    { k: "cut", t: "Cut one out", how: "Choose Cut semicircle, then drag along a different straight edge.", tool: "cut" },
  ];
  const TOOLS = [["add", "Add squares"], ["rem", "Remove"], ["on", "Semicircle on"], ["cut", "Cut semicircle"]];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center">${TOOLS.map(([k, t]) => `<button type="button" data-tool="${k}">${t}</button>`).join("")}<button type="button" data-b="clear">Clear</button></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><svg data-svg viewBox="0 0 ${W} ${H}" style="width:100%;flex:none;aspect-ratio:${W}/${H};height:auto;touch-action:none;user-select:none;background:#fff;border-radius:18px" role="img" aria-label="Compound shape builder"></svg><div data-read style="margin-top:6px;font-size:16px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
    <div data-ask style="display:none;margin:6px 0;font-size:15px"><label style="display:block;margin:4px 0">Missing length across: <input data-m="h" type="number" inputmode="decimal" style="width:5em"> cm</label><label style="display:block;margin:4px 0">Missing length up: <input data-m="v" type="number" inputmode="decimal" style="width:5em"> cm</label><button type="button" data-b="chk">Check</button></div>
    <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free building</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), svg = q("[data-svg]");
  let cells = new Set(), semis = [], tool = "add", step = 0, done = false, freeMode = false, fb = "", drag = null, beforeCut = null;
  const key = (i, j) => `${i},${j}`, has = (i, j) => cells.has(key(i, j));
  const svgPt = (e) => { const m = svg.getScreenCTM().inverse(), p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const v = p.matrixTransform(m); return [(v.x - GX) / S, (v.y - GY) / S]; };
  // boundary unit edges. h: the edge at y = k from x = i to i + 1 (between cells (i, k − 1) and (i, k)). v: at x = k from y = i to i + 1. fs = the filled side: +1 below / right, −1 above / left.
  const bnd = (o, k, i) => { const A = o === "h" ? has(i, k - 1) : has(k - 1, i), B = o === "h" ? has(i, k) : has(k, i); return A === B ? 0 : B ? 1 : -1; };
  const covered = () => { const c = new Set(); semis.forEach((s) => { for (let i = s.s; i < s.e; i++) c.add(`${s.o}${s.k}:${i}`); }); return c; };
  function geo() {
    const cov = covered(), runs = []; let B = 0;
    for (const o of ["h", "v"]) for (let k = 0; k <= (o === "h" ? ROWS : COLS); k++) { let cur = null;
      for (let i = 0; i <= (o === "h" ? COLS : ROWS); i++) { const f = i < (o === "h" ? COLS : ROWS) ? bnd(o, k, i) : 0; if (f) B++;
        const live = f && !cov.has(`${o}${k}:${i}`);
        if (live && cur && cur.fs === f) cur.e = i + 1; else { if (cur) runs.push(cur); cur = live ? { o, k, s: i, e: i + 1, fs: f } : null; } } }
    const D = semis.reduce((t, s) => t + (s.e - s.s), 0), straight = B - D, curvedD = D, per = straight + (Math.PI * curvedD) / 2;
    let comp = 0; const seen = new Set();
    for (const c of cells) { if (seen.has(c)) continue; comp++; const st = [c]; seen.add(c); while (st.length) { const [i, j] = st.pop().split(",").map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = key(i + a, j + b); if (cells.has(n) && !seen.has(n)) { seen.add(n); st.push(n); } } } }
    let bb = null; for (const c of cells) { const [i, j] = c.split(",").map(Number); bb = bb ? [Math.min(bb[0], i), Math.min(bb[1], j), Math.max(bb[2], i + 1), Math.max(bb[3], j + 1)] : [i, j, i + 1, j + 1]; }
    return { runs, B, straight, curvedD, per, comp, bb, n: cells.size };
  }
  // a semicircle: o "h" | "v", line k, from s to e, bulge direction d (+1 down / right, −1 up / left), cut true when it goes into the shape
  const ctr = (s) => (s.o === "h" ? [(s.s + s.e) / 2, s.k] : [s.k, (s.s + s.e) / 2]), rad = (s) => (s.e - s.s) / 2;
  const inHalf = (s, p) => { const c = ctr(s), r = rad(s), dx = p[0] - c[0], dy = p[1] - c[1]; return Math.hypot(dx, dy) < r - 1e-6 && (s.o === "h" ? dy * s.d : dx * s.d) > 1e-6; };
  function samples(s) { const c = ctr(s), r = rad(s), out = []; for (const f of [0.12, 0.35, 0.6, 0.82, 0.97]) for (let a = 6; a <= 174; a += 12) { const u = Math.cos((a * Math.PI) / 180) * f * r, v = Math.sin((a * Math.PI) / 180) * f * r * s.d;
      out.push(s.o === "h" ? [c[0] + u, c[1] + v] : [c[0] + v, c[1] + u]); } return out; }
  function why(s, others) {
    for (let i = s.s; i < s.e; i++) { const f = bnd(s.o, s.k, i); if (!f) return "That edge isn't on the outside of the shape."; if (f !== (s.cut ? s.d : -s.d)) return "Drag along one straight outside edge."; }
    const cov = new Set(); others.forEach((t) => { for (let i = t.s; i < t.e; i++) cov.add(`${t.o}${t.k}:${i}`); });
    for (let i = s.s; i < s.e; i++) if (cov.has(`${s.o}${s.k}:${i}`)) return "There's already a semicircle on that edge.";
    for (const p of samples(s)) { if (s.cut ? !has(Math.floor(p[0]), Math.floor(p[1])) : p[0] < 0 || p[1] < 0 || p[0] > COLS || p[1] > ROWS || has(Math.floor(p[0]), Math.floor(p[1])))
        return s.cut ? "The shape isn't big enough to cut that semicircle out." : "There isn't room for that semicircle: it would overlap the shape or go off the grid.";
      if (others.some((t) => inHalf(t, p))) return "It would overlap another semicircle."; }
    for (const t of others) if (samples(t).some((p) => inHalf(s, p))) return "It would overlap another semicircle.";
    return null;
  }
  function tidy() { const keep = [], lost = []; for (const s of semis) (why(s, keep) ? lost : keep).push(s); semis = keep; return lost.length; }
  const arcD = (s) => { const r = rad(s) * S, A = s.o === "h" ? [GX + s.s * S, GY + s.k * S] : [GX + s.k * S, GY + s.s * S], B = s.o === "h" ? [GX + s.e * S, GY + s.k * S] : [GX + s.k * S, GY + s.e * S];
    const sweep = s.o === "h" ? (s.d < 0 ? 1 : 0) : s.d > 0 ? 1 : 0; return { A, B, d: `M${A[0]} ${A[1]} A${r} ${r} 0 0 ${sweep} ${B[0]} ${B[1]}` }; };
  const hidden = (G) => { if (freeMode || STEPS[step].k !== "miss" || !G.bb || G.comp !== 1 || G.runs.length !== 6) return [];
    const [i0, j0, i1, j1] = G.bb; return G.runs.filter((r) => (r.o === "h" ? r.k !== j0 && r.k !== j1 : r.k !== i0 && r.k !== i1)); };
  function render() {
    const G = geo(), hid = hidden(G); let g = "";
    for (const c of cells) { const [i, j] = c.split(",").map(Number); g += `<rect x="${GX + i * S}" y="${GY + j * S}" width="${S}" height="${S}" fill="${GOLDC4}" fill-opacity=".4"/>`; }
    for (const s of semis) { const a = arcD(s); g += `<path d="${a.d} Z" fill="${s.cut ? "#fff" : GOLDC4}" fill-opacity="${s.cut ? 1 : 0.4}"/>`; }
    for (let i = 0; i <= COLS; i++) g += `<line x1="${GX + i * S}" y1="${GY}" x2="${GX + i * S}" y2="${GY + ROWS * S}" stroke="#DCE2EE" stroke-width="1"/>`;
    for (let j = 0; j <= ROWS; j++) g += `<line x1="${GX}" y1="${GY + j * S}" x2="${GX + COLS * S}" y2="${GY + j * S}" stroke="#DCE2EE" stroke-width="1"/>`;
    for (const s of semis) { const a = arcD(s); if (!s.cut) g += `<line x1="${a.A[0]}" y1="${a.A[1]}" x2="${a.B[0]}" y2="${a.B[1]}" stroke="${GREYC4}" stroke-width="2" stroke-dasharray="6 5"/>`; g += `<path d="${a.d}" fill="none" stroke="${REDC4}" stroke-width="5" stroke-linecap="round"/>`; }
    for (const r of G.runs) { const A = r.o === "h" ? [GX + r.s * S, GY + r.k * S] : [GX + r.k * S, GY + r.s * S], B = r.o === "h" ? [GX + r.e * S, GY + r.k * S] : [GX + r.k * S, GY + r.e * S];
      g += `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${REDC4}" stroke-width="5" stroke-linecap="round"/>`;
      const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], h = hid.includes(r), t = h ? "?" : `${r.e - r.s}`, col = h ? REDC4 : INKC4;
      const at = r.o === "h" ? [m[0], r.fs > 0 ? m[1] - 8 : m[1] + 21, "middle"] : [r.fs > 0 ? m[0] - 8 : m[0] + 8, m[1] + 6, r.fs > 0 ? "end" : "start"];
      g += `<text x="${at[0]}" y="${at[1]}" text-anchor="${at[2]}" font-size="17" font-weight="900" fill="${col}" stroke="#fff" stroke-width="4" paint-order="stroke">${t}</text>`; }
    if (drag && drag.kind === "paint") { const [a, b] = [drag.a, drag.b], x0 = Math.min(a[0], b[0]), y0 = Math.min(a[1], b[1]), w = Math.abs(a[0] - b[0]) + 1, h = Math.abs(a[1] - b[1]) + 1;
      g += `<rect x="${GX + x0 * S}" y="${GY + y0 * S}" width="${w * S}" height="${h * S}" fill="${drag.add ? GOLDC4 : "#fff"}" fill-opacity="${drag.add ? 0.35 : 0.6}" stroke="${drag.add ? INKC4 : REDC4}" stroke-width="2" stroke-dasharray="6 4"/>
        <text x="${GX + (x0 + w / 2) * S}" y="${GY + y0 * S - 6}" text-anchor="middle" font-size="16" font-weight="900" fill="${INKC4}">${w} by ${h}</text>`; }
    if (drag && drag.kind === "semi" && drag.s) { const a = arcD(drag.s); g += `<path d="${a.d}" fill="none" stroke="${drag.bad ? GREYC4 : "#0F9D8A"}" stroke-width="4" stroke-dasharray="${drag.bad ? "6 5" : "0"}"/><line x1="${a.A[0]}" y1="${a.A[1]}" x2="${a.B[0]}" y2="${a.B[1]}" stroke="#0F9D8A" stroke-width="3"/>`; }
    if (drag && drag.kind === "semi") g += `<circle cx="${GX + drag.p0[0] * S}" cy="${GY + drag.p0[1] * S}" r="6" fill="#0F9D8A"/>`;
    svg.innerHTML = g;
    const pf = G.curvedD ? `${G.straight} + ${NC4(G.curvedD / 2)}π` : `${G.straight}`;
    q("[data-read]").innerHTML = G.n ? `<b>Straight edges:</b> ${G.straight} cm &nbsp; <b>Curved edges:</b> ${G.curvedD ? `π × ${G.curvedD} ÷ 2 = ${(Math.PI * G.curvedD / 2).toFixed(2)} cm` : "none"}<br><b style="color:${REDC4}">Perimeter = ${G.curvedD ? `${pf} = ${D1C4(G.per)}` : G.straight} cm</b>${G.comp > 1 ? " &nbsp;(that's more than one piece)" : ""}` : `<span style="color:#6B7280">1 square = 1 cm. Drag across the grid to start.</span>`;
    host.querySelectorAll("[data-tool]").forEach((b) => (b.style.cssText = b.dataset.tool === tool ? "background:#23264A;color:#fff;border-color:#23264A" : ""));
    const K = freeMode ? "free" : STEPS[step].k;
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free building</span>`;
    q("[data-head]").textContent = freeMode ? "Free building" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Build any shape. Stick semicircles on, cut them out, and watch the straight and curved parts of the perimeter." : STEPS[step].how;
    q("[data-ask]").style.display = K === "miss" && hid.length === 2 && !done ? "" : "none";
    q("[data-fb]").innerHTML = fb;
    q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
    return G;
  }
  function check() {
    const G = geo(); if (freeMode) return;
    const K = STEPS[step].k, [i0, j0, i1, j1] = G.bb || [0, 0, 0, 0], bw = i1 - i0, bh = j1 - j0;
    if (K === "rect") { const ok = G.comp === 1 && G.runs.length === 4 && !semis.length && G.n === bw * bh && ((bw === 6 && bh === 4) || (bw === 4 && bh === 6));
      done = ok; fb = ok ? `✓ A 6 by 4 rectangle: perimeter = 6 + 4 + 6 + 4 = <b>20 cm</b>.` : G.n && G.comp === 1 && G.runs.length === 4 && G.n === bw * bh ? `That's a ${bw} by ${bh} rectangle. Make it 6 by 4: use Remove, or Clear and start again.` : G.n ? "Keep going: one rectangle, 6 squares by 4 squares." : ""; }
    if (K === "L") { const ok = G.comp === 1 && G.runs.length === 6 && !semis.length; done = ok;
      fb = ok ? `✓ An L-shape. The edge where the two rectangles meet is now <b>inside</b>: it isn't on the red line. Perimeter = <b>${G.straight} cm</b>.<br>Notice: the ${bw} by ${bh} rectangle round it has perimeter 2 × (${bw} + ${bh}) = ${2 * (bw + bh)} cm: the same!` :
        G.comp > 1 ? "The two rectangles must touch along an edge." : G.runs.length > 6 ? "That has more than 6 sides. An L-shape has 6: try Remove." : "Join a second rectangle onto one side so the shape has 6 sides."; }
    if (K === "miss" && !done) { if (!(G.comp === 1 && G.runs.length === 6)) fb = "Your shape isn't an L any more. Go back a step (Start the guide again) or rebuild it."; }
    if (K === "on") { const s = semis.find((x) => !x.cut); if (s) { const d = s.e - s.s; done = true;
      fb = `✓ The ${d} cm straight edge under it is now inside (dashed). The curve adds π × ${d} ÷ 2 = ${D1C4((Math.PI * d) / 2)} cm. Perimeter = ${G.straight} + ${D1C4((Math.PI * G.curvedD) / 2)} = <b>${D1C4(G.per)} cm</b>.`; } }
    if (K === "cut") { const s = semis.find((x) => x.cut); if (s) { const d = s.e - s.s; done = true;
      fb = `✓ The ${d} cm straight edge has gone, but the perimeter now goes round the gap: π × ${d} ÷ 2 = ${D1C4((Math.PI * d) / 2)} cm.${beforeCut != null ? ` Before the cut: ${D1C4(beforeCut)} cm. After: <b>${D1C4(G.per)} cm</b>. Cutting a piece out made the perimeter <b>longer</b>!` : ""}`; } }
  }
  const latt = (p) => [Math.max(0, Math.min(COLS, Math.round(p[0]))), Math.max(0, Math.min(ROWS, Math.round(p[1])))];
  const cellAt = (p) => [Math.max(0, Math.min(COLS - 1, Math.floor(p[0]))), Math.max(0, Math.min(ROWS - 1, Math.floor(p[1])))];
  function mkSemi(p0, p1, cut) {
    let o, k, s, e; if (p0[1] === p1[1] && p0[0] !== p1[0]) { o = "h"; k = p0[1]; s = Math.min(p0[0], p1[0]); e = Math.max(p0[0], p1[0]); }
    else if (p0[0] === p1[0] && p0[1] !== p1[1]) { o = "v"; k = p0[0]; s = Math.min(p0[1], p1[1]); e = Math.max(p0[1], p1[1]); } else return null;
    const f = bnd(o, k, s); if (!f) return { o, k, s, e, d: 1, cut };
    return { o, k, s, e, d: cut ? f : -f, cut };
  }
  const locked = () => !freeMode && STEPS[step].k === "miss";
  svg.addEventListener("pointerdown", (e) => { const p = svgPt(e); if (p[0] < -0.4 || p[1] < -0.4 || p[0] > COLS + 0.4 || p[1] > ROWS + 0.4) return; e.preventDefault();
    if (locked()) { fb = "Painting is paused while you work out the missing lengths."; render(); return; }
    if (tool === "rem") { const hit = semis.findIndex((s) => inHalf(s, p)); if (hit >= 0) { semis.splice(hit, 1); check(); render(); return; } }
    svg.setPointerCapture(e.pointerId);
    if (tool === "add" || tool === "rem") { const c = cellAt(p); drag = { kind: "paint", a: c, b: c, add: tool === "add" }; }
    else drag = { kind: "semi", p0: latt(p), cut: tool === "cut" };
    render(); });
  svg.addEventListener("pointermove", (e) => { if (!drag) return; const p = svgPt(e);
    if (drag.kind === "paint") drag.b = cellAt(p);
    else { let p1 = latt(p); if (Math.abs(p1[0] - drag.p0[0]) >= Math.abs(p1[1] - drag.p0[1])) p1 = [p1[0], drag.p0[1]]; else p1 = [drag.p0[0], p1[1]];
      drag.s = mkSemi(drag.p0, p1, drag.cut); drag.bad = !drag.s || !!why(drag.s, semis); }
    render(); });
  const up = () => { if (!drag) return; const d = drag; drag = null;
    if (d.kind === "paint") { const x0 = Math.min(d.a[0], d.b[0]), x1 = Math.max(d.a[0], d.b[0]), y0 = Math.min(d.a[1], d.b[1]), y1 = Math.max(d.a[1], d.b[1]);
      for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) d.add ? cells.add(key(i, j)) : cells.delete(key(i, j));
      const lost = tidy(); if (lost) fb = `${lost} semicircle${lost > 1 ? "s" : ""} no longer fitted, so ${lost > 1 ? "they were" : "it was"} removed.`; else if (freeMode) fb = ""; }
    else if (d.s) { const w = why(d.s, semis); if (w) fb = w; else { if (d.s.cut && beforeCut == null) beforeCut = geo().per; semis.push(d.s); fb = ""; } }
    check(); render(); };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  host.querySelectorAll("[data-tool]").forEach((b) => (b.onclick = () => { tool = b.dataset.tool; render(); }));
  host.querySelectorAll("[data-b]").forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "clear") { if (locked()) { fb = "Work out the missing lengths first."; } else { cells = new Set(); semis = []; beforeCut = null; fb = ""; done = false; check(); } }
    if (k === "chk") { const G = geo(), hid = hidden(G); if (hid.length !== 2) { render(); return; } const want = { h: hid.find((r) => r.o === "h"), v: hid.find((r) => r.o === "v") }, got = { h: parseFloat(q('[data-m="h"]').value), v: parseFloat(q('[data-m="v"]').value) };
      const okH = want.h && got.h === want.h.e - want.h.s, okV = want.v && got.v === want.v.e - want.v.s; const [i0, j0, i1, j1] = G.bb;
      if (okH && okV) { done = true; fb = `✓ Across: ${i1 - i0} − ${i1 - i0 - (want.h.e - want.h.s)} = ${want.h.e - want.h.s} cm. Up: ${j1 - j0} − ${j1 - j0 - (want.v.e - want.v.s)} = ${want.v.e - want.v.s} cm. The short sides add up to the full width and the full height.`; }
      else fb = `${okH ? "✓ Across is right. " : "Across: the edges across the top add up to the full width. "}${okV ? "✓ Up is right." : "Up: the edges up one side add up to the full height."}`; }
    if (k === "next" && done) { step++; done = false; fb = ""; if (step >= STEPS.length) { freeMode = true; tool = "add"; fb = "Try: make two different shapes with the same perimeter."; } else { if (STEPS[step].tool) tool = STEPS[step].tool; if (STEPS[step].k === "cut") beforeCut = null; check(); } }
    if (k === "free") { freeMode = true; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; done = false; cells = new Set(); semis = []; beforeCut = null; tool = "add"; fb = ""; q('[data-m="h"]').value = ""; q('[data-m="v"]').value = ""; }
    render(); }));
  render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  "compound shape": (t) => { const u = Math.min(1, (t % 4) / 2.4), dx = (1 - u) * 3.5, c = [6 + dx, 2], rect = [[0, 0], [6, 0], [6, 4], [0, 4]];
    return { spec: CIRC({ polys: [{ p: rect, fill: GOLDC4 }], sectors: [{ c, r: 2, from: -90, to: 90, fill: GOLDC4 }], arcs: [{ c, r: 2, from: -90, to: 90, col: REDC4, w: 1.8 }],
      segs: [{ a: [0, 0], b: [6, 0], w: 1.6 }, { a: [6, 0], b: [6, 4], w: u < 1 ? 1.6 : 0.9, c: u < 1 ? INKC4 : GREYC4, dash: u >= 1 }, { a: [6, 4], b: [0, 4], w: 1.6 }, { a: [0, 4], b: [0, 0], w: 1.6 },
        ...(u < 1 ? [{ a: [c[0], 0], b: [c[0], 4], w: 1.6, c: REDC4 }] : [])], box: [[0, -0.5], [12, 4.5]], pad: 1.0, aspect: 2.0 }),
      cap: u < 1 ? "a rectangle and a semicircle…" : "…joined: <b>one compound shape</b>" }; },
  perimeter: (t) => { const P = [[0, 0], [10, 0], [10, 3], [4, 3], [4, 8], [0, 8]], len = 36, s = (t * 7) % (len + 6), w = Math.min(s, len), segs = []; let acc = 0, dot = P[0];
    for (let i = 0; i < 6; i++) { const a = P[i], b = P[(i + 1) % 6], l = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push({ a, b, w: 1.2, c: "#C9CEDA" });
      if (w > acc) { const f = Math.min(1, (w - acc) / l), e = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; segs.push({ a, b: e, w: 2.6, c: REDC4 }); dot = e; } acc += l; }
    return { spec: CIRC({ polys: [{ p: P, fill: GOLDC4 }], segs, pts: [{ n: "d", at: dot, lab: "" }], box: [[0, 0], [10, 8]], pad: 1.4, aspect: 1.25 }), cap: w < len ? `walked ${Math.round(w)} cm of the way round` : "all the way round: <b>36 cm</b>" }; },
  semicircle: (t) => { const u = Math.min(1, (t % 4) / 2.5), a1 = 180 * u; return { spec: CIRC({ sectors: [{ c: [0, 0], r: 4, from: 0, to: Math.max(1, a1), fill: GOLDC4 }], arcs: [{ c: [0, 0], r: 4, from: 0, to: Math.max(1, a1), col: REDC4, w: 2 }],
      segs: [{ a: [-4, 0], b: [4, 0], c: BLUEC4, w: 1.6, t: "d", side: 1 }], box: [[-4, -0.8], [4, 4]], pad: 1.4, aspect: 1.6 }), cap: u < 1 ? "half the circumference…" : "curved edge = <b>π × d ÷ 2</b>" }; },
  "quarter circle": (t) => { const u = Math.min(1, (t % 4) / 2.5), a1 = 90 * u; return { spec: CIRC({ sectors: [{ c: [0, 0], r: 4, from: 0, to: Math.max(1, a1), fill: GOLDC4 }], arcs: [{ c: [0, 0], r: 4, from: 0, to: Math.max(1, a1), col: REDC4, w: 2 }],
      segs: [{ a: [0, 0], b: [4, 0], c: BLUEC4, w: 1.6, t: "r", side: 1 }, { a: [0, 0], b: OC([0, 0], 4, Math.max(1, a1)), c: BLUEC4, w: 1.6 }], angs: u >= 1 ? [{ at: [0, 0], a: [4, 0], b: [0, 4], right: true, c: INKC4 }] : [], box: [[0, 0], [4, 4]], pad: 1.6 }),
      cap: u < 1 ? "sweeping a quarter turn…" : "curved edge = <b>2 × π × r ÷ 4</b>" }; },
  arc: (t) => { const s = 30 + ((t * 50) % 300); return { spec: CIRC({ circles: [{ c: "O", r: 4, col: "#C9CEDA" }], pts: [{ n: "O", at: [0, 0], lp: 270 }], arcs: [{ c: "O", r: 4, from: 0, to: s, col: REDC4, w: 2 }], pad: 1.8 }), cap: `part of the circumference: ${Math.round(s)}° out of 360°` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  split: (t) => { const k = Math.floor(t / 1.8) % 3; return [{ spec: LSHC4(10, 8, 4, 3, { split: true, labs: ["10", "3", "6", "5", "4", "8"] }), step: "two rectangles", cap: "36 cm: the dashed join doesn't count" },
    { spec: HOUSEC4(8, 5, 5), step: "a rectangle and a triangle", cap: "8 + 5 + 5 + 5 + 5 = 28 cm" }, { spec: TEEC4(10, 4, 4, 6), step: "a T-shape", cap: "hidden sides: (10 − 4) ÷ 2 = 3 cm" }][k]; },
  arcs4: (t) => { const k = Math.floor(t / 1.8) % 3; return [{ spec: RSEMIC4(10, 6), step: "a semicircle on", cap: "26 + 3π = 35.4 cm" }, { spec: RCUTC4(10, 6, 4), step: "a semicircle cut out", cap: "28 + 2π = 34.3 cm" }, { spec: SQQC4(6), step: "a quarter circle", cap: "24 + 3π = 33.4 cm" }][k]; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const P = Math.PI;
  function make(slot, seed) {
    const R = SEEDC4(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    const N = (v, label) => ({ t: "num", v, label }), CM = "Length (cm)", PER = "Perimeter (cm)";
    const Lsh = () => { const W = int(8, 15), H = int(6, 12), a = int(2, W - 3), b = int(2, H - 3); return { W, H, a, b }; };
    const G = {
      "0-green-0": () => { const s = Lsh(); return { q: "Use the diagram. Find the missing horizontal length.", a: CMC4(s.W - s.a), parts: [N(s.W - s.a, CM)], graph: LSHC4(s.W, s.H, s.a, s.b) }; },
      "0-green-1": () => { const s = Lsh(); return { q: "Use the diagram. Find the missing vertical length.", a: CMC4(s.H - s.b), parts: [N(s.H - s.b, CM)], graph: LSHC4(s.W, s.H, s.a, s.b) }; },
      "0-green-2": () => { const s = Lsh(); return { q: "Use the diagram. Find the perimeter.", a: CMC4(2 * (s.W + s.H)), parts: [N(2 * (s.W + s.H), PER)], graph: LSHC4(s.W, s.H, s.a, s.b) }; },
      "0-yellow-0": () => { const a = int(3, 10), b = int(2, 8), h = int(2, 7); if (a === h || b === h) return null; return { q: `A ${a} cm by ${h} cm rectangle and a ${b} cm by ${h} cm rectangle are joined along their ${h} cm sides. Find the perimeter of the new shape.`, a: CMC4(2 * (a + b + h)), parts: [N(2 * (a + b + h), PER)] }; },
      "0-yellow-1": () => { const s = int(3, 12); return { q: `A square of side ${s} cm has an equilateral triangle on top. Find the perimeter.`, a: CMC4(5 * s), parts: [N(5 * s, PER)] }; },
      "0-yellow-2": () => { const w2 = int(2, 6), x = int(2, 5), W = w2 + 2 * x, h1 = int(2, 4), h2 = int(3, 8); return { q: `A T-shape is a ${W} cm by ${h1} cm bar with a stem ${w2} cm wide and ${h2} cm tall in the middle of it. Find the perimeter.`, a: CMC4(2 * W + 2 * h1 + 2 * h2), parts: [N(2 * W + 2 * h1 + 2 * h2, PER)] }; },
      "0-red-0": () => { const W = int(6, 15), H = int(5, 12); return { q: `An L-shape is a ${W} cm by ${H} cm rectangle with a corner cut away. Find its perimeter.`, a: CMC4(2 * (W + H)), parts: [N(2 * (W + H), PER)] }; },
      "0-red-1": () => { const L = int(5, 12), w = int(2, 4); return { q: `A rectangle ${L} cm by ${w} cm lies flat. An identical rectangle stands upright on its left end. Find the perimeter of the L-shape.`, a: CMC4(4 * L + 2 * w), parts: [N(4 * L + 2 * w, PER)] }; },
      "0-red-2": () => { const W = int(6, 15), Ht = int(5, 12); return { q: `An L-shape has perimeter ${2 * (W + Ht)} cm and is ${W} cm wide. How tall is it?`, a: CMC4(Ht), parts: [N(Ht, "Height (cm)")] }; },
      "1-green-0": () => { const L = int(8, 18), w = 2 * int(2, 5); return { q: "Use the diagram. Add up the straight edges on the outside.", a: CMC4(2 * L + w), parts: [N(2 * L + w, CM)], graph: RSEMIC4(L, w) }; },
      "1-green-1": () => { const L = int(8, 18), w = 2 * int(2, 5); return { q: "Use the diagram. Find the length of the curved edge to 1 d.p.", a: `${D1C4((P * w) / 2)} cm`, parts: [NPC4((P * w) / 2, 1.57 * w, CM)], graph: RSEMIC4(L, w) }; },
      "1-green-2": () => { const L = int(8, 18), w = 2 * int(2, 5); return { q: "Use the diagram. Find the perimeter to 1 d.p.", a: `${D1C4(2 * L + w + (P * w) / 2)} cm`, parts: [NPC4(2 * L + w + (P * w) / 2, 2 * L + w + 1.57 * w, PER)], graph: RSEMIC4(L, w) }; },
      "1-yellow-0": () => { const L = int(10, 30), w = int(4, 14); if (w >= L) return null; return { q: `A rectangle ${L} cm by ${w} cm has a semicircle on each ${w} cm end. Find the perimeter to 1 d.p.`, a: `${D1C4(2 * L + P * w)} cm`, parts: [NPC4(2 * L + P * w, 2 * L + 3.14 * w, PER)] }; },
      "1-yellow-1": () => { const s = int(4, 15); return { q: `A square of side ${s} cm has a semicircle cut out of one side; the diameter is the whole side. Find the perimeter to 1 d.p.`, a: `${D1C4(3 * s + (P * s) / 2)} cm`, parts: [NPC4(3 * s + (P * s) / 2, 3 * s + 1.57 * s, PER)] }; },
      "1-yellow-2": () => { const s = int(3, 15); return { q: `A quarter circle of radius ${s} cm is joined to a ${s} cm square along a radius. Find the perimeter to 1 d.p.`, a: `${D1C4(4 * s + (P * s) / 2)} cm`, parts: [NPC4(4 * s + (P * s) / 2, 4 * s + 1.57 * s, PER)] }; },
      "1-red-0": () => { const s = int(4, 15); return { q: `A square of side ${s} cm has a semicircle on every side, pointing outwards. Find the perimeter to 1 d.p.`, a: `${D1C4(2 * P * s)} cm`, parts: [NPC4(2 * P * s, 6.28 * s, PER)] }; },
      "1-red-1": () => { const d = 2 * int(2, 8); return { q: `The edge of a shape is made of one semicircle with diameter ${2 * d} cm and two semicircles with diameter ${d} cm. Find its perimeter to 1 d.p.`, a: `${D1C4(2 * P * d)} cm`, parts: [NPC4(2 * P * d, 6.28 * d, PER)] }; },
      "1-red-2": () => { const s = int(8, 15), r = int(2, Math.floor(s / 2)); return { q: `A quarter circle of radius ${r} cm is cut from one corner of a ${s} cm square. Find the perimeter to 1 d.p.`, a: `${D1C4(4 * s - 2 * r + (P * r) / 2)} cm`, parts: [NPC4(4 * s - 2 * r + (P * r) / 2, 4 * s - 2 * r + 1.57 * r, PER)] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-1"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "The edges across the top add up to the full width: subtract the one you know.", look: [/horizontal/] }, "0-green-1": { how: 0, t: "The edges up the right add up to the full height.", look: [/vertical/] },
    "0-green-2": { how: 0, t: "Find both missing lengths, then add all six sides.", look: [/perimeter/] }, "0-yellow-0": { how: 1, t: "The join is inside: the new shape is one longer rectangle.", look: [/joined/] },
    "0-yellow-1": { how: 1, t: "The join is inside. Count the outside edges: all the same length.", look: [/equilateral/] }, "0-yellow-2": { how: 2, t: "Share what's left of the bar: (bar − stem) ÷ 2 on each side.", look: [/middle/] },
    "0-red-0": { how: 0, t: "The short sides add up to the full width and height: it's the same as the rectangle's perimeter.", look: [/corner/] }, "0-red-1": { how: 0, t: "Sketch it first. How wide and how tall is the L?", look: [/upright/] },
    "0-red-2": { how: 0, t: "An L-shape's perimeter is 2 × (width + height).", look: [/tall/] }, "1-green-0": { how: 0, t: "Three straight edges: the one under the semicircle is inside.", look: [/straight/] },
    "1-green-1": { how: 0, t: "Half of π × d.", look: [/curved/] }, "1-green-2": { how: 0, t: "Straight edges + curved edge.", look: [/perimeter/] },
    "1-yellow-0": { how: 0, t: "Two semicircles make a whole circle: π × d.", look: [/each/] }, "1-yellow-1": { how: 1, t: "Three sides are left, plus the curve round the gap.", look: [/cut/] },
    "1-yellow-2": { how: 2, t: "Four straight edges of length r, plus 2 × π × r ÷ 4.", look: [/quarter/] }, "1-red-0": { how: 0, t: "No straight edges are left. Four semicircles = two whole circles.", look: [/every/] },
    "1-red-1": { how: 0, t: "Find each curve: π × d ÷ 2. Add all three.", look: [/semicircles/] }, "1-red-2": { how: 1, t: "Two sides lose r each; add a quarter of 2 × π × r.", look: [/corner/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Perimeter of compound shapes", intro: "A new question every time. Pick your level. Give answers to 1 d.p. where there's a curve.",
  note: "Easy: an L-shape. Medium: a rectangle with a semicircle. Hard: corners cut away.",
  make(level) {
    const R = SEEDC4(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), P = Math.PI;
    if (level === "easy") { const W = int(8, 15), H = int(6, 12), a = int(2, W - 3), b = int(2, H - 3); return { q: "Find the perimeter of the L-shape.", ans: 2 * (W + H), work: `Missing sides: ${W} − ${a} = ${W - a} and ${H} − ${b} = ${H - b}. ${W} + ${b} + ${W - a} + ${H - b} + ${a} + ${H} = ${2 * (W + H)} cm.`, spec: LSHC4(W, H, a, b) }; }
    if (level === "medium") { const L = int(8, 18), w = 2 * int(2, 5); return { q: "Find the perimeter of the shape to 1 d.p.", ans: R1C4(2 * L + w + (P * w) / 2), work: `Straight: ${L} + ${w} + ${L} = ${2 * L + w}. Curve: π × ${w} ÷ 2 = ${D1C4((P * w) / 2)}. Total ${D1C4(2 * L + w + (P * w) / 2)} cm.`, spec: RSEMIC4(L, w) }; }
    const W = int(12, 20), H = int(8, 12), r = int(2, 4); return { q: `A quarter circle of radius ${r} cm is cut from each corner of a ${W} cm by ${H} cm rectangle. Find the perimeter to 1 d.p.`, ans: R1C4(2 * (W + H) - 8 * r + 2 * P * r),
      work: `Straight: ${W - 2 * r} + ${H - 2 * r} + ${W - 2 * r} + ${H - 2 * r} = ${2 * (W + H) - 8 * r}. Four quarters make a circle: 2 × π × ${r} = ${D1C4(2 * P * r)}. Total ${D1C4(2 * (W + H) - 8 * r + 2 * P * r)} cm.`, spec: CORNC4(W, H, r) };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1, Silver 3 and Gold 1 and 5 use these diagrams.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }, { label: "Silver 3", spec: L.tiered.silver[2][3].graph }, { label: "Gold 1", spec: L.tiered.gold[0][3].graph }, { label: "Gold 5", spec: L.tiered.gold[4][3].graph }] };

// ---------- Build it up: a rectangle with a semicircle ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC4(Math.floor(Math.random() * 1e9)); return { L: 8 + Math.floor(R() * 9), w: 2 * (2 + Math.floor(R() * 4)) }; };
  const s1 = (M) => ({ kind: "num", ans: 2 * M.L + M.w, label: "The straight edges on the outside (cm)", why: () => `${M.L} + ${M.w} + ${M.L}`, hint: "three straight edges: the one under the semicircle is inside" });
  const s2 = (M) => ({ kind: "num", ans: R1C4((Math.PI * M.w) / 2), alt: [Math.round((Math.PI * M.w * 100) / 2) / 100], label: "The curved edge (1 d.p.)", why: () => `π × ${M.w} ÷ 2`, hint: "half the circumference" });
  const s3 = (M) => ({ kind: "num", ans: R1C4(2 * M.L + M.w + (Math.PI * M.w) / 2), alt: [Math.round((2 * M.L + M.w + (Math.PI * M.w) / 2) * 100) / 100], label: "The perimeter (1 d.p.)", why: () => `${2 * M.L + M.w} + π × ${M.w} ÷ 2`, hint: "straight + curved" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A rectangle ${M.L} cm by ${M.w} cm has a semicircle on one ${M.w} cm end. Find its perimeter to 1 d.p.`, spec: RSEMIC4(M.L, M.w), steps: steps(M) }; } });
  return { 1: { title: "the perimeter of a rectangle with a semicircle", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The straight edges", "New: leave out the join.", (M) => [s1(M)]), card("The curve", "New: half the circumference.", (M) => [s1(M), s2(M)]), card("Put it together", "New: the perimeter.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
