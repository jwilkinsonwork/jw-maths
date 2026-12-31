// U4-L12 Shared coordinates: lesson-specific interactive code (checking a point on a line in any form; the points two lines share)
// The explorer, the animations, the Venn sorter extension, the practice diagrams, the Build it up cards and the Draw graphs questions are J's, from the earlier L12 (l12.lesson.js).
// fit J's explorer on the slide: a shorter Venn diagram in present mode, so the challenge card and its pills stay in view
(() => { const st = document.createElement("style"); st.textContent = `#stage .ex12-venn svg { max-height: 118px; width: auto; display: block; margin: 0 auto; } #stage .ex12 .ctl { gap: 6px; } #stage .ex12 .ctl > * { flex: none; } #stage .ex12-work { min-height: 0; font-size: 14px; line-height: 1.3; padding: 5px 9px; } #stage .ex12-card { padding: 8px 11px; gap: 4px; } #stage .ex12-t { font-size: 16px; }`; document.head.appendChild(st); })();
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NEG4 = (v) => (v < 0 ? "−" + Math.abs(v) : String(v));
const XY4 = (x, y) => `(${NEG4(x)}, ${NEG4(y)})`;
const N4 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const CH4 = (opts, v, label) => ({ t: "choice", opts, v, label });
const YN4 = (v, label) => ({ t: "yn", v, label });
const PT4 = (x, y, label = "Point") => ({ t: "coords", rule: `x = ${x}`, both: `y = ${y}`, label, ph: "(x, y)" });
const EQ4 = (v, label = "Equation") => ({ t: "eq", v: String(v).replace(/−/g, "-"), label });
const CT4 = (c) => (c ? (c > 0 ? ` + ${c}` : ` − ${-c}`) : "");
const MX4 = (m) => (m === 1 ? "x" : m === -1 ? "−x" : `${NEG4(m)}x`);
const ALG4 = (m, c) => (m === 0 ? `y = ${NEG4(c)}` : `y = ${MX4(m)}${CT4(c)}`);
// a line Ax + By = C, with the text it is written as
const LN12 = (A, B, C, s) => ({ A, B, C, s });
const MC4 = (m, c) => ({ ...LN12(-m, 1, c, ALG4(m, c)), m, c });                          // y = mx + c
const KM4 = (k, m) => LN12(m, 1, k, `y = ${k} − ${m === 1 ? "" : m}x`);                  // y = k − mx
const TRM4 = (k, v, first) => { if (!k) return ""; const a = Math.abs(k), t = a === 1 ? v : `${a}${v}`; return first ? (k < 0 ? `−${t}` : t) : k < 0 ? ` − ${t}` : ` + ${t}`; };
const STD4 = (A, B, C) => LN12(A, B, C, `${TRM4(A, "x", true)}${TRM4(B, "y", !A)} = ${NEG4(C)}`); // Ax + By = C
const ON4 = (L, x, y) => Math.abs(L.A * x + L.B * y - L.C) < 1e-9;
const RG4 = (L1, L2, x, y) => { const a = ON4(L1, x, y), b = ON4(L2, x, y); return a && b ? 2 : a ? 0 : b ? 1 : 3; }; // index into REG4
// the check written the way the line is: "2 × 3 − 1 = 5, true" for y = mx + c; "2 × 3 + 3 × 2 = 12, true" otherwise
const WORK4 = (L, x, y) => { if (L.m !== undefined) { const v = L.m * x + L.c; return `${NEG4(L.m)} × ${x < 0 ? `(${NEG4(x)})` : x}${CT4(L.c)} = ${NEG4(v)}${v === y ? ", true" : `, not ${NEG4(y)}`}`; } return `${SUB4(L, x, y)}${ON4(L, x, y) ? ", true" : `, not ${NEG4(L.C)}`}`; };
const REG4 = (L1, L2) => [`${L1.s} only`, `${L2.s} only`, "The middle (both)", "Outside (neither)"];
const REGW4 = ["in the left circle only", "in the right circle only", "in the middle", "outside"];
const GRID4 = (R = 6) => ({ xr: [-R, R, 1], yr: [-R, R, 1] });
const SHUF4 = (a, R = Math.random) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// substitution working: "2 × 3 + 3 × (−1) = 3"
const SUB4 = (L, x, y) => { const p = (k, v) => (k === 1 ? (v < 0 ? `(${NEG4(v)})` : NEG4(v)) : `${NEG4(k)} × ${v < 0 ? `(${NEG4(v)})` : NEG4(v)}`); const parts = []; if (L.A) parts.push(p(L.A, x)); if (L.B) parts.push(p(L.B, y)); return `${parts.join(" + ").replace(/\+ −/g, "− ")} = ${NEG4(L.A * x + L.B * y)}`; };


// ---------- shared helpers for this lesson ----------
const L12 = (() => {
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const VUL = { "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾" };
  function num(v) {
    if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v)).replace("-", "−");
    for (const q of [2, 3, 4, 5, 6]) { const p = Math.round(v * q); if (Math.abs(p / q - v) < 1e-9) { const g = gcd(Math.abs(p), q), P = Math.abs(p) / g, Q = q / g; return (p < 0 ? "−" : "") + (VUL[`${P}/${Q}`] || `${P}/${Q}`); } }
    return String(+v.toFixed(2)).replace("-", "−");
  }
  const xt = (m) => (m === 1 ? "x" : m === -1 ? "−x" : `${num(m)}x`);
  const tail = (c) => (Math.abs(c) < 1e-9 ? "" : c > 0 ? ` + ${num(c)}` : ` − ${num(-c)}`);
  const eq = (m, c) => (Math.abs(m) < 1e-9 ? `y = ${num(c)}` : `y = ${xt(m)}${tail(c)}`);
  // ax + by = c written nicely: 2x + 3y = 12, x − y = 4, 3x − y = 0
  const term = (k, v, first) => { if (k === 0) return ""; const a = Math.abs(k), s = a === 1 ? v : `${a}${v}`; return first ? (k < 0 ? `−${s}` : s) : (k < 0 ? ` − ${s}` : ` + ${s}`); };
  const std = (a, b, c) => { let l = term(a, "x", true); l += term(b, "y", !l); return `${l} = ${num(c)}`; };
  const pt = (x, y) => `(${num(x)}, ${num(y)})`;
  const ptA = (x, y) => `(${x},${y})`; // the answer checker's form
  // substitute (x, y) into ax + by: the working as text
  const subst = (a, b, x, y) => { const p = (k, v) => (k === 1 ? `${v < 0 ? `(${num(v)})` : num(v)}` : `${num(k)} × ${v < 0 ? `(${num(v)})` : num(v)}`); return `${p(a, x)}${b < 0 ? " − " : " + "}${p(Math.abs(b), y)}`.replace(/^1 × /, ""); };
  const lab = (m, c) => { for (const x of [3.6, -3.6, 2.6, -2.6, 1.6, -1.6, 0.8]) { const y = m * x + c; if (Math.abs(y) <= 4.2) return { lx: x + 0.25, ly: y + 0.55 }; } return { lx: 0.3, ly: c + 0.5 }; };
  const REG = (a, b) => [`${a} only`, `${b} only`, "The middle (both)", "Outside (neither)"];
  return { num, eq, std, pt, ptA, subst, lab, REG };
})();

(() => { const st = document.createElement("style"); st.textContent = `
.ex12 { gap: 16px; }
.ex12-g { user-select: none; cursor: crosshair; }
.ex12 .ctl { width: 330px; gap: 9px; font-size: 16px; overflow: visible; }
.ex12-lines { display: grid; grid-template-columns: auto 1fr; gap: 6px 8px; align-items: center; font-weight: 800; }
.ex12-lines .la { color: var(--coral); } .ex12-lines .lb { color: var(--blue); }
.ex12-lines select { font: 700 16px var(--body); padding: 4px 6px; border-radius: 8px; border: 2px solid var(--blue); color: var(--blue); }
.ex12-venn { background: #fff; border-radius: 12px; }
.ex12-work { font-size: 15px; line-height: 1.45; background: #fff; border: 2px solid var(--line, #E1E6F0); border-radius: 10px; padding: 7px 10px; min-height: 64px; }
.ex12-work .ok { color: var(--teal); font-weight: 800; } .ex12-work .no { color: var(--coral); font-weight: 800; }
.ex12-card { background: var(--ink); color: #fff; border-radius: 12px; padding: 11px 13px; display: flex; flex-direction: column; gap: 7px; }
.ex12-card.hit { background: var(--teal); }
.ex12-k { font: 800 13px var(--body); letter-spacing: .04em; text-transform: uppercase; opacity: .8; }
.ex12-t { font: 700 17px var(--body); line-height: 1.35; }
.ex12-yes { display: flex; align-items: center; justify-content: space-between; gap: 10px; font: 800 17px var(--body); }
.ex12-card button { font-size: 14px; padding: 5px 11px; }
.ex12-pills { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
.ex12-pills button { width: 32px; height: 32px; padding: 0; border-radius: 50%; font: 800 14px var(--body); }
.ex12-pills button.on { outline: 3px solid var(--blue); outline-offset: 1px; }
.ex12-pills button.ok { background: var(--teal); color: #fff; border-color: var(--teal); }
.ex12-count { margin-left: auto; font-size: 13px; color: var(--muted); font-weight: 700; }
.ex12-row { display: flex; gap: 8px; align-items: center; } .ex12-row button { font-size: 14px; padding: 5px 10px; }
#student .explorer-host { height: auto !important; padding: 16px; border: 2px solid var(--ink); }
#student .explorer-host + ol { background: #fff; border: 2px solid var(--ink); border-radius: 12px; padding: 14px 18px 14px 44px; font-size: 18px; line-height: 1.5; margin-top: 14px; }
#student .explorer-host + ol::before { content: "Think about"; display: block; margin-left: -26px; font: 800 16px var(--body); color: var(--coral); }
#student .ex12 { align-items: flex-start; }
#student .ex12-g { min-height: 0; aspect-ratio: 1; max-width: 600px; }
#student .ex12 .ctl { width: 380px; }
@media (max-width: 860px) { #student .ex12 { flex-direction: column; align-items: stretch; } #student .ex12-g { width: 100%; max-width: none; } #student .ex12 .ctl { width: 100%; } }
.ext-row { display: flex; gap: 18px; align-items: flex-start; flex-wrap: wrap; }
.ext-g { width: 360px; flex: none; background: #fff; border-radius: 12px; padding: 6px; }
.ext-big .ext-g { width: 460px; }
.ext-big .ext-q { font-size: 28px; }
.ext-regs { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 10px 0; }
.ext-regs button { font-size: 17px; padding: 9px 10px; }
.ext-big .ext-regs button { font-size: 21px; }
`; document.head.appendChild(st); })();

// ---------- explorer: the shared points finder ----------
function mountExplorer(host) {
  const { num: N, pt, REG } = L12, X0 = -2, X1 = 8, Y0 = -3, Y1 = 7, PAD = 26;
  // line A is fixed; line B can be switched. Each line: a x + b y = c, plus how to draw it
  const A = { a: 2, b: -1, c: 2, name: "y = 2x − 2", draw: { m: 2, c: -2 } };
  const BS = {
    b1: { a: 1, b: 1, c: 7, name: "x + y = 7", draw: { m: -1, c: 7 } },
    par: { a: 2, b: -1, c: -3, name: "y = 2x + 3", draw: { m: 2, c: 3 } },
    xax: { a: 0, b: 1, c: 0, name: "y = 0 (the x-axis)", short: "the x-axis", draw: { m: 0, c: 0 } },
    yax: { a: 1, b: 0, c: 0, name: "x = 0 (the y-axis)", short: "the y-axis", draw: { vx: 0 } },
  };
  const on = (L, x, y) => Math.abs(L.a * x + L.b * y - L.c) < 1e-9;
  const region = (x, y) => { const a = on(A, x, y), b = on(B(), x, y); return a && b ? "mid" : a ? "left" : b ? "right" : "out"; };
  const inStudent = !!host.closest("#student");
  const S = inStudent && typeof state === "object" ? (state.explore || (state.explore = {})) : {};
  S.done = S.done || [];
  const persist = () => { if (inStudent && typeof save === "function") save(); };
  const CH = [
    { t: "Click a point that is on line A but not on line B.", ok: (lastR) => lastR === "left" && bKey === "b1" },
    { t: "Click a point that is on line B but not on line A.", ok: (lastR) => lastR === "right" && bKey === "b1" },
    { t: "Find the point that goes in the middle of the Venn diagram.", ok: (lastR) => lastR === "mid" && bKey === "b1" },
    { t: "Switch B to y = 2x + 3. Click points on both lines. Can anything go in the middle?", ok: () => bKey === "par" && placed.some((p) => p.r === "left") && placed.some((p) => p.r === "right") },
    { t: "Switch B to the x-axis. Find the point that goes in the middle.", ok: (lastR) => bKey === "xax" && lastR === "mid" },
  ];
  let bKey = "b1", placed = [], last = null, cur = Math.max(0, CH.findIndex((_, i) => !S.done.includes(i))), px = 300, pend = 0;
  if (S.done.length >= CH.length) cur = CH.length - 1;
  const B = () => BS[bKey];
  host.innerHTML = `<div class="explorer ex12">
    <div class="stagebox ex12-g" data-g></div>
    <div class="ctl">
      <div class="ex12-lines"><span class="la">A</span><span class="la">${tex(A.name)}</span><span class="lb">B</span><select data-b aria-label="Line B">${Object.entries(BS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("")}</select></div>
      <div class="ex12-venn" data-venn></div>
      <div class="ex12-work" data-work></div>
      <div class="ex12-row"><button data-act="clear">Clear points</button><span class="small muted">Click any grid point.</span></div>
      <div class="ex12-card" data-card></div>
      <div class="ex12-pills" data-pills></div>
    </div></div>`;
  const $ = (q) => host.querySelector(q), gEl = $("[data-g]");
  const iw = () => px - 2 * PAD;
  const toSvg = (x, y) => [PAD + ((x - X0) / (X1 - X0)) * iw(), px - PAD - ((y - Y0) / (Y1 - Y0)) * iw()];
  const fromClient = (e) => { const r = gEl.querySelector("svg").getBoundingClientRect(), k = px / r.width; return [X0 + (((e.clientX - r.left) * k - PAD) / iw()) * (X1 - X0), Y0 + ((px - PAD - (e.clientY - r.top) * k) / iw()) * (Y1 - Y0)]; };
  function draw() {
    const box = gEl.getBoundingClientRect();
    px = Math.max(240, Math.floor(Math.min(box.width, box.height || 9e9) - 8));
    const spec = { xr: [X0, X1, 1], yr: [Y0, Y1, 1], lines: [Object.assign({ color: "accent1", width: 3.4, label: "A", lx: 4.15, ly: 6.4 }, A.draw), Object.assign({ color: "accent3", width: 3.4, label: "B", lx: bKey === "b1" ? 6.3 : bKey === "par" ? 1.3 : bKey === "xax" ? 7.4 : 0.2, ly: bKey === "b1" ? 1.4 : bKey === "xax" ? 0.35 : 6.4 }, B().draw)] };
    let svg = graph(spec, px), extra = "";
    const COLR = { mid: "#16A085", left: "#E5484D", right: "#3A6FE0", out: "#8A90AE" };
    for (const p of placed) { const [X, Y] = toSvg(p.x, p.y), r = px / 55; extra += `<circle cx="${X}" cy="${Y}" r="${r * (p === last ? 1.6 : 1)}" fill="${COLR[p.r]}" stroke="#fff" stroke-width="2"/>`; }
    if (last) { const [X, Y] = toSvg(last.x, last.y); extra += `<text x="${X + 10}" y="${Y - 10}" font-size="${px / 26}" font-weight="800" fill="${COLR[last.r]}" stroke="#fff" stroke-width="3" paint-order="stroke">${pt(last.x, last.y)}</text>`; }
    gEl.innerHTML = svg.replace(/<\/svg>$/, extra + "</svg>");
    const g = { left: [], right: [], mid: [], out: [] };
    for (const p of placed) g[p.r].push(pt(p.x, p.y));
    for (const k in g) if (g[k].length > 4) g[k] = g[k].slice(-4);
    $("[data-venn]").innerHTML = graph({ venn: { a: "A", b: "B", left: g.left, right: g.right, mid: g.mid, out: g.out.slice(-2), empty: bKey === "par" ? "empty: parallel" : "" } }, 330);
    if (last) {
      const tA = on(A, last.x, last.y), tB = on(B(), last.x, last.y), Bn = B();
      const lineA = `A: 2 × ${last.x < 0 ? `(${N(last.x)})` : N(last.x)} − 2 = ${N(2 * last.x - 2)} ${tA ? `<span class="ok">= y ✓</span>` : `<span class="no">≠ ${N(last.y)} ✗</span>`}`;
      const lhsB = bKey === "b1" ? `${N(last.x)} + ${last.y < 0 ? `(${N(last.y)})` : N(last.y)} = ${N(last.x + last.y)}` : bKey === "par" ? `2 × ${last.x < 0 ? `(${N(last.x)})` : N(last.x)} + 3 = ${N(2 * last.x + 3)}` : bKey === "xax" ? `y = ${N(last.y)}` : `x = ${N(last.x)}`;
      const lineB = `B: ${lhsB} ${tB ? `<span class="ok">✓</span>` : `<span class="no">✗</span>`}`;
      const where = { mid: "both: <b>the middle</b>", left: "A only: <b>left circle</b>", right: "B only: <b>right circle</b>", out: "neither: <b>outside</b>" }[last.r];
      $("[data-work]").innerHTML = `<b>${pt(last.x, last.y)}</b><br>${lineA}<br>${lineB}<br>So it goes in ${where}.`;
    } else $("[data-work]").innerHTML = `<span class="muted">Click a grid point to test it in both equations.</span>`;
    const hit = CH[cur].ok(last ? last.r : null);
    if (hit && !S.done.includes(cur)) { S.done.push(cur); persist(); }
    const card = $("[data-card]");
    card.className = "ex12-card" + (hit ? " hit" : "");
    const why = cur === 3 && hit ? "<div class=\"ex12-t\" style=\"font-size:15px\">Nothing can: both have gradient 2, so they're parallel and never meet.</div>" : "";
    card.innerHTML = `<div class="ex12-k">Challenge ${cur + 1} of ${CH.length}${S.done.includes(cur) && !hit ? " · done ✓" : ""}</div><div class="ex12-t">${tex(CH[cur].t)}</div>${why}${hit ? `<div class="ex12-yes">✓ Correct${cur < CH.length - 1 ? `<button data-act="next" class="primary">Next challenge →</button>` : ""}</div>` : ""}`;
    $("[data-pills]").innerHTML = CH.map((_, i) => `<button data-pill="${i}" class="${i === cur ? "on" : ""} ${S.done.includes(i) ? "ok" : ""}" aria-label="Challenge ${i + 1}${S.done.includes(i) ? ", done" : ""}">${S.done.includes(i) ? "✓" : i + 1}</button>`).join("") + `<span class="ex12-count">${S.done.length} of ${CH.length} done</span>`;
  }
  const redraw = () => { cancelAnimationFrame(pend); pend = requestAnimationFrame(draw); };
  gEl.addEventListener("pointerdown", (e) => {
    if (!gEl.querySelector("svg")) return;
    const [x, y] = fromClient(e), sx = Math.round(x), sy = Math.round(y);
    if (sx < X0 || sx > X1 || sy < Y0 || sy > Y1 || Math.hypot(x - sx, y - sy) > 0.45) return;
    e.preventDefault();
    placed = placed.filter((p) => !(p.x === sx && p.y === sy));
    last = { x: sx, y: sy, r: region(sx, sy) }; placed.push(last); if (placed.length > 14) placed.shift();
    draw();
  });
  $("[data-b]").addEventListener("change", (e) => { bKey = e.target.value; placed = []; last = null; draw(); });
  host.addEventListener("click", (e) => {
    e.stopPropagation();
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.pill) cur = +b.dataset.pill;
    if (b.dataset.act === "next") cur = Math.min(CH.length - 1, cur + 1);
    if (b.dataset.act === "clear") { placed = []; last = null; }
    draw();
  });
  ["pointerdown", "keydown", "wheel"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation()));
  if (window.ResizeObserver) new ResizeObserver(redraw).observe(gEl);
  requestAnimationFrame(draw);
}

// ---------- key words: animated visualisations (key is the word in lower case) ----------
const KWVIZ = {
  substitute: (t) => {
    const P = [[3, 4], [5, 2], [1, 5], [-1, 8]], k = Math.floor(t / 2.4) % P.length, [x, y] = P[k], ok = x + y === 7;
    return { spec: { lines: [{ m: -1, c: 7, width: 3.2, label: "x + y = 7", lx: 0.3, ly: 4.6 }], pts: [{ x, y, color: ok ? "accent2" : "accent1", label: L12.pt(x, y) }] },
      cap: `${tex(L12.pt(x, y))}: x = ${L12.num(x)}, y = ${L12.num(y)}<br>${L12.num(x)} + ${y < 0 ? `(${L12.num(y)})` : L12.num(y)} = <b>${x + y}</b> ${ok ? "= 7 ✓ on the line" : "≠ 7 ✗ not on it"}` };
  },
  satisfy: (t) => {
    const P = [[0, -1, 1], [1, 1, 1], [2, 2, 0], [3, 5, 1], [-1, 1, 0], [-2, -5, 1]], n = Math.min(P.length, Math.floor((t % 9) / 1.2) + 1), sh = P.slice(0, n), [x, y, ok] = sh[sh.length - 1];
    return { spec: { lines: [{ m: 2, c: -1, width: 3.2, label: "y = 2x − 1", lx: 1.6, ly: 4.4 }], pts: sh.map(([a, b, o]) => ({ x: a, y: b, color: o ? "accent2" : "accent1", label: o ? "✓" : "✗" })) },
      cap: `${tex(L12.pt(x, y))}: 2 × ${x < 0 ? `(${x})` : x} − 1 = ${2 * x - 1}${ok ? " = y ✓" : ` ≠ ${y} ✗`}<br><span class="muted">Points that <b>satisfy</b> the equation are on the line.</span>` };
  },
  intersection: (t) => {
    const k = Math.floor(t / 3) % 2, P = k ? [[-1, 7], [1, -2]] : [[2, -2], [-1, 7]], [[m1, c1], [m2, c2]] = P, x = (c2 - c1) / (m1 - m2), y = m1 * x + c1;
    return { spec: { lines: [{ m: m1, c: c1, width: 3.2, color: "accent1" }, { m: m2, c: c2, width: 3.2, color: "accent3" }], pts: [{ x, y, color: "accent2", label: L12.pt(x, y) }] },
      cap: `${tex(L12.eq(m1, c1))} and ${tex(L12.eq(m2, c2))} cross at <b>${L12.pt(x, y)}</b>.<br><span class="muted">It's the one point on both lines.</span>` };
  },
  "venn diagram": (t) => {
    const STEPS = [["(3, 4)", "mid", "on both"], ["(0, −2)", "left", "only on y = 2x − 2"], ["(7, 0)", "right", "only on x + y = 7"], ["(1, 1)", "out", "on neither"]], n = Math.min(4, Math.floor((t % 10) / 2) + 1);
    const v = { a: "y = 2x − 2", b: "x + y = 7", left: [], right: [], mid: [], out: [] }; STEPS.slice(0, n).forEach(([p, r]) => v[r].push(p));
    const [p, , why] = STEPS[n - 1];
    return { spec: { venn: v }, cap: `<b>${p}</b> is ${why}.<br><span class="muted">The overlap holds points on both lines.</span>` };
  },
  "x-intercept": (t) => {
    const L = [[2, -6], [-1, 2], [3, 3]], k = Math.floor(t / 3) % L.length, [m, c] = L[k], x = -c / m;
    return { spec: { lines: [{ m, c, width: 3.2 }], pts: [{ x, y: 0, color: "accent1", label: L12.pt(x, 0) }] },
      cap: `${tex(L12.eq(m, c))}: on the x-axis, y = 0.<br>0 = ${L12.eq(m, c).slice(4)}, so x = <b>${L12.num(x)}</b>: ${tex(L12.pt(x, 0))}` };
  },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // a point hops around; each stop is tested in x + y = 3
  check: (t) => {
    const P = [[1, 2], [2, 2], [-1, 4], [4, -1], [0, 2], [3, 0]], k = Math.floor(t / 2.2) % P.length, [x, y] = P[k], ok = x + y === 3;
    return { spec: { lines: [{ m: -1, c: 3, width: 3.6, label: "x + y = 3", lx: 2.4, ly: 1.5 }], pts: [{ x, y, color: ok ? "accent2" : "accent1", label: `${L12.pt(x, y)} ${ok ? "✓" : "✗"}` }] }, step: ok ? "On the line" : "Not on the line",
      cap: `${tex(L12.pt(x, y))}: ${L12.num(x)} + ${y < 0 ? `(${L12.num(y)})` : L12.num(y)} = <b>${x + y}</b> ${ok ? "= 3 ✓" : "≠ 3 ✗"}<br><span class="muted">Substitute both coordinates. Equal: on the line.</span>` };
  },
  // points drop into the Venn diagram one by one
  venn: (t) => {
    const STEPS = [["(3, 4)", "mid", "2 × 3 − 2 = 4 ✓ and 3 + 4 = 7 ✓"], ["(0, −2)", "left", "2 × 0 − 2 = −2 ✓, but 0 + (−2) ≠ 7"], ["(5, 2)", "right", "2 × 5 − 2 = 8 ≠ 2, but 5 + 2 = 7 ✓"], ["(1, 1)", "out", "neither equation is true"], ["(1, 0)", "left", "2 × 1 − 2 = 0 ✓, but 1 + 0 ≠ 7"]];
    const n = Math.min(STEPS.length, Math.floor((t % 13) / 2.2) + 1), v = { a: "y = 2x − 2", b: "x + y = 7", left: [], right: [], mid: [], out: [] };
    STEPS.slice(0, n).forEach(([p, r]) => v[r].push(p));
    const [p, r, why] = STEPS[n - 1];
    return { spec: { venn: v }, step: { mid: "The middle", left: "Left only", right: "Right only", out: "Outside" }[r], cap: `<b>${p}</b>: ${why}` };
  },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    const two = (A, B) => (R() < 0.5 ? [A, B] : [B, A]);
    const near = (v) => (R() < 0.5 ? v : v + pick([-2, -1, 1, 2]));   // on the line about half the time, a near miss otherwise
    const yes = (ok) => (ok ? "so yes" : "so no");
    const venn = (L1, L2) => ({ venn: { a: L1.s, b: L2.s } });
    // a point in a chosen region for two lines (whole numbers, small)
    const pointIn = (L1, L2, want) => { const c = []; for (let x = -4; x <= 9; x++) for (let y = -6; y <= 12; y++) if (RG4(L1, L2, x, y) === want && (want !== 3 || Math.abs(L1.A * x + L1.B * y - L1.C) <= 3)) c.push([x, y]); return c.length ? pick(c) : null; };
    const G = {
      // part 1: is a point on the line?
      "0-green-0": () => { const a = int(-3, 6), k = int(1, 6), b = near(a + k), ok = b === a + k; return { q: `Is ${XY4(a, b)} on y = x + ${k}? Put x = ${NEG4(a)} into x + ${k}: do you get ${NEG4(b)}?`, a: `${NEG4(a)} + ${k} = ${NEG4(a + k)}${ok ? "" : `, not ${NEG4(b)}`}, ${yes(ok)}`, parts: [YN4(ok, "On the line?")] }; },
      "0-green-1": () => { const a = int(-2, 8), b0 = int(-2, 8), k = near(a + b0), ok = k === a + b0; return { q: `Is ${XY4(a, b0)} on x + y = ${NEG4(k)}? Add the coordinates: do you get ${NEG4(k)}?`, a: `${NEG4(a)} + ${b0 < 0 ? `(${NEG4(b0)})` : b0} = ${NEG4(a + b0)}${ok ? "" : `, not ${NEG4(k)}`}, ${yes(ok)}`, parts: [YN4(ok, "On the line?")] }; },
      "0-green-2": () => { const m = pick([2, 3, 4, -2, -3]), c = int(-5, 5), a = int(-3, 4), b = near(m * a + c), ok = b === m * a + c, L = MC4(m, c); return { q: `Is ${XY4(a, b)} on ${L.s}?`, a: `${NEG4(m)} × ${a < 0 ? `(${NEG4(a)})` : a}${CT4(c)} = ${NEG4(m * a + c)}${ok ? "" : `, not ${NEG4(b)}`}, ${yes(ok)}`, parts: [YN4(ok, "On the line?")] }; },
      "0-green-3": () => { const k = int(2, 9), m = pick([1, 1, 2]), a = int(0, 4), b = near(k - m * a), ok = b === k - m * a, L = KM4(k, m); return { q: `Is ${XY4(a, b)} on ${L.s}?`, a: `${k} − ${m === 1 ? "" : `${m} × `}${a} = ${NEG4(k - m * a)}${ok ? "" : `, not ${NEG4(b)}`}, ${yes(ok)}`, parts: [YN4(ok, "On the line?")] }; },
      "0-green-4": () => { const m = pick([2, 3, 4, 5, -2, -3]), c = nz(-6, 6), a = int(-3, 5), L = MC4(m, c); return { q: `The point (${NEG4(a)}, y) is on ${L.s}. Find y.`, a: `${NEG4(m)} × ${a < 0 ? `(${NEG4(a)})` : a}${CT4(c)} = ${NEG4(m * a + c)}`, parts: [N4(m * a + c, "y")] }; },
      "0-yellow-0": () => { const A = pick([2, 3, 4]), B = pick([1, 1, 2]), a = int(-3, 3), b = int(-3, 6), C = near(A * a + B * b), L = STD4(A, B, C), ok = ON4(L, a, b); return { q: `Is ${XY4(a, b)} on ${L.s}?`, a: `${SUB4(L, a, b)}${ok ? "" : `, not ${NEG4(C)}`}, ${yes(ok)}`, parts: [YN4(ok, "On the line?")] }; },
      "0-yellow-1": () => { const A = pick([2, 3, 4, 5]), a = int(-2, 4), b = int(-4, 9), C = near(A * a - b), L = STD4(A, -1, C), ok = ON4(L, a, b); return { q: `Is ${XY4(a, b)} on ${L.s}?`, a: `${SUB4(L, a, b)}${ok ? "" : `, not ${NEG4(C)}`}, ${yes(ok)}`, parts: [YN4(ok, "On the line?")] }; },
      "0-yellow-2": () => { const A = int(2, 6), B = int(2, 6); if (A === B) return null; const C = A * B * pick([1, 1, 2]), L = STD4(A, B, C); if (C > 40) return null; return { q: `On ${L.s}, find y when x = 0, and x when y = 0.`, a: `y = ${C / B} and x = ${C / A}: (0, ${C / B}) and (${C / A}, 0)`, parts: [N4(C / B, "y when x = 0"), N4(C / A, "x when y = 0")] }; },
      "0-yellow-3": () => { const k = int(1, 8), m = pick([2, 3, 4]), a = int(-4, -1), b = near(k - m * a), ok = b === k - m * a, L = KM4(k, m); return { q: `Is ${XY4(a, b)} on ${L.s}?`, a: `${k} − ${m} × (${NEG4(a)}) = ${NEG4(k - m * a)}${ok ? "" : `, not ${NEG4(b)}`}, ${yes(ok)}`, parts: [YN4(ok, "On the line?")] }; },
      "0-yellow-4": () => { const B = pick([2, 3]), p = int(1, 8), q = int(1, 6); if (p === q) return null; const L = STD4(1, B, p + B * q); if (ON4(L, q, p)) return null; const O = two(XY4(p, q), XY4(q, p)); return { q: `Which point is on ${L.s}: ${O[0]} or ${O[1]}?`, a: `${XY4(p, q)}: ${SUB4(L, p, q)}. ${XY4(q, p)} gives ${NEG4(q + B * p)}`, parts: [CH4(O, O.indexOf(XY4(p, q)), "Point")] }; },
      "0-red-0": () => { const A = pick([1, 2, 3]), C = int(4, 8), L = STD4(A, 1, C), xs = SHUF4([0, 1, 2, 3].filter((x) => C - A * x >= 0 && C - A * x <= 7), R); if (xs.length < 2) return null;
        const P = xs.slice(0, 2).map((x) => { const y0 = C - A * x, y = R() < 0.5 ? y0 : y0 + pick([-1, 1]); return [x, Math.max(-1, Math.min(8, y))]; }), ok = P.map(([x, y]) => ON4(L, x, y));
        let lx = 0.3; for (const x of [3.6, 2.6, 1.6, 0.6]) if (C - A * x >= 0.6 && C - A * x <= 7.4) { lx = x; break; }
        return { q: `The graph shows ${L.s}. Are A and B on it? Check by substituting.`, a: P.map(([x, y], i) => `${"AB"[i]} ${XY4(x, y)}: ${SUB4(L, x, y)}, ${ok[i] ? "on it" : "not on it"}`).join(". "), parts: [YN4(ok[0], "A on it?"), YN4(ok[1], "B on it?")],
          graph: { xr: [-1, 5, 1], yr: [-1, 8, 1], lines: [{ m: -A, c: C, color: "accent3", label: L.s, lx: lx + 0.2, ly: C - A * lx + 0.5 }], pts: P.map(([x, y], i) => ({ x, y, color: i ? "accent1" : "accent2", label: "AB"[i] })) } }; },
      "0-red-1": () => { const A = int(2, 5), k = int(-3, 6), b = int(-5, 8), L = STD4(A, -1, A * k - b); return { q: `The point (k, ${NEG4(b)}) is on ${L.s}. Find k.`, a: `${A}k − ${b < 0 ? `(${NEG4(b)})` : b} = ${NEG4(L.C)}, so k = ${NEG4(k)}`, parts: [N4(k, "k")] }; },
      "0-red-2": () => { const p = int(-3, 4), x = int(-2, 5), q = 2 * x + p, y = x + p; return { q: `Find a point with whole-number coordinates that is on both y = x${CT4(p)} and x + y = ${NEG4(q)}.`, a: `${XY4(x, y)}: ${NEG4(x)}${CT4(p)} = ${NEG4(y)} and ${NEG4(x)} + ${y < 0 ? `(${NEG4(y)})` : y} = ${NEG4(q)}`, parts: [PT4(x, y)] }; },
      "0-red-3": () => { const A = int(1, 5), B = int(2, 5), a = int(-3, 5), k = int(-4, 6), L = STD4(A, B, A * a + B * k); return { q: `The point (${NEG4(a)}, k) is on ${L.s}. Find k.`, a: `${NEG4(A * a)} + ${B}k = ${NEG4(L.C)}, so k = ${NEG4(k)}`, parts: [N4(k, "k")] }; },
      "0-red-4": () => { const p = pick([2, 3]), A = int(1, 3), B = int(1, 3), k = nz(-3, 6), L = STD4(A, B, (A * p + B) * k); return { q: `The point (${p}k, k) is on ${L.s}. Find k.`, a: `${A * p === 1 ? "" : A * p}k + ${B === 1 ? "" : B}k = ${NEG4(L.C)}, so k = ${NEG4(k)}: the point is ${XY4(p * k, k)}`, parts: [N4(k, "k")] }; },
      // part 2: the points two lines share
      "1-green-0": () => { const p = int(1, 5), x0 = int(0, 4), L1 = MC4(1, p), L2 = STD4(1, 1, 2 * x0 + p), w = pick([2, 2, 0, 1, 3]), P = pointIn(L1, L2, w); if (!P) return null; const [x, y] = P, r = RG4(L1, L2, x, y);
        return { q: `Is ${XY4(x, y)} on ${L1.s}? Is it on ${L2.s}? So where does it go in the Venn diagram?`, a: `${ON4(L1, x, y) ? "On" : "Not on"} ${L1.s}; ${ON4(L2, x, y) ? "on" : "not on"} ${L2.s}: ${REGW4[r]}`, parts: [CH4(REG4(L1, L2), r, "Where?")], graph: venn(L1, L2) }; },
      "1-green-1": () => { const m = pick([2, 3, -1, -2]), x0 = int(0, 3), y0 = int(1, 6), L1 = MC4(m, y0 - m * x0), L2 = STD4(1, 1, x0 + y0); if (L1.C === 0 && m === -1) return null; const w = pick([0, 1, 3, 2]), P = pointIn(L1, L2, w); if (!P) return null; const [x, y] = P, r = RG4(L1, L2, x, y);
        return { q: `Place ${XY4(x, y)} in the Venn diagram for ${L1.s} and ${L2.s}.`, a: `${REGW4[r].replace(/^./, (c) => c.toUpperCase())}. ${L1.s}: ${WORK4(L1, x, y)}. ${L2.s}: ${WORK4(L2, x, y)}`, parts: [CH4(REG4(L1, L2), r, "Where?")] }; },
      "1-green-2": () => { const m1 = pick([2, 3, 4, -2, 5]), par = R() < 0.6, m2 = par ? m1 : pick([1, 2, 3, 4, -1, -3].filter((v) => v !== m1)), c1 = int(-5, 5), c2 = int(-5, 5); if (par && c1 === c2) return null; if (!par && c1 === c2) return null;
        return { q: `Can any point go in the middle of the Venn diagram for ${ALG4(m1, c1)} and ${ALG4(m2, c2)}?`, a: par ? `No: both have gradient ${NEG4(m1)}, so they're parallel and never meet` : `Yes: the gradients ${NEG4(m1)} and ${NEG4(m2)} are different, so the lines cross once`, parts: [YN4(!par, "Anything in the middle?")] }; },
      "1-green-3": () => { const A = pick([2, 3]), B = pick([1, 2]), x0 = int(0, 3), y0 = int(0, 4), L2 = STD4(A, B, A * x0 + B * y0), m = pick([1, 2, -1]), L1 = MC4(m, y0 - m * x0); if (-A * 1 === m * B) return null; const w = pick([0, 1, 3, 2]), P = pointIn(L1, L2, w); if (!P) return null; const [x, y] = P, r = RG4(L1, L2, x, y);
        return { q: `Place ${XY4(x, y)} in the Venn diagram for ${L1.s} and ${L2.s}.`, a: `${REGW4[r].replace(/^./, (c) => c.toUpperCase())}. ${L1.s}: ${WORK4(L1, x, y)}. ${L2.s}: ${WORK4(L2, x, y)}`, parts: [CH4(REG4(L1, L2), r, "Where?")] }; },
      "1-green-4": () => { const m = pick([2, 3, 4, 5, -2, -3]), x0 = nz(-3, 6), L = MC4(m, -m * x0); if (L.C === 0) return null; return { q: `Where does ${L.s} cross the x-axis?`, a: `y = 0: ${NEG4(m)}x = ${NEG4(m * x0)}, so ${XY4(x0, 0)}`, parts: [PT4(x0, 0)] }; },
      "1-yellow-0": () => { const m = pick([1, 2, 3]), A = pick([1, 2]), x0 = int(0, 3), y0 = int(-1, 5), L1 = MC4(m, y0 - m * x0), L2 = STD4(A, 1, A * x0 + y0); if (-A === m) return null; const P1 = pointIn(L1, L2, 0), P2 = pointIn(L1, L2, 1); if (!P1 || !P2) return null;
        const pts = SHUF4([[x0, y0], P1, P2], R), O = REG4(L1, L2);
        return { q: `Sort ${pts.slice(0, 2).map((p) => XY4(...p)).join(", ")} and ${XY4(...pts[2])} into the Venn diagram for ${L1.s} and ${L2.s}.`, a: pts.map((p) => `${XY4(...p)}: ${["" + L1.s + " only", L2.s + " only", "middle", "outside"][RG4(L1, L2, ...p)]}`).join(". "), parts: pts.map((p) => CH4(O, RG4(L1, L2, ...p), XY4(...p))) }; },
      "1-yellow-1": () => { const m = pick([2, 3, 4]), c = int(-5, 5), k = pick([2, 3]), par = R() < 0.6, M2 = par ? k * m : k * (m + 1), d = k * int(-4, 4); if (par && d === k * c) return null; const L2 = `${k}y = ${MX4(M2)}${CT4(d)}`;
        return { q: `Will ${ALG4(m, c)} and ${L2} share any point? Why?`, a: par ? `No: ${L2} is ${ALG4(m, d / k)}, so both have gradient ${m}: parallel` : `Yes: ${L2} is ${ALG4(M2 / k, d / k)}, a different gradient, so they cross once`, parts: [YN4(!par, "Share a point?")] }; },
      "1-yellow-2": () => { const A = int(1, 6), B = int(1, 6); if (A === B) return null; const C = A * B * pick([1, 2]) * pick([1, 1, -1]), L = STD4(A, B, C); if (Math.abs(C) > 36) return null; return { q: `Where does ${L.s} cross the y-axis? Where does it cross the x-axis?`, a: `y-axis: ${XY4(0, C / B)}. x-axis: ${XY4(C / A, 0)}`, parts: [PT4(0, C / B, "y-axis"), PT4(C / A, 0, "x-axis")] }; },
      "1-yellow-3": () => { const m = pick([2, 3, 4, -2, -4]), x0 = nz(-3, 5), yax = R() < 0.3, c = -m * x0, L = MC4(m, c); return { q: `What goes in the middle of the Venn diagram for ${L.s} and the ${yax ? "y" : "x"}-axis?`, a: yax ? `x = 0: y = ${NEG4(c)}, so ${XY4(0, c)}` : `y = 0: ${NEG4(m)}x = ${NEG4(-c)}, so ${XY4(x0, 0)}`, parts: [yax ? PT4(0, c) : PT4(x0, 0)] }; },
      "1-yellow-4": () => { const m1 = pick([2, 3, 4]), m2 = pick([1, -1, -2]), x0 = int(0, 3), y0 = int(1, 8), L1 = MC4(m1, y0 - m1 * x0), L2 = MC4(m2, y0 - m2 * x0), P2 = pointIn(L1, L2, pick([0, 1])); if (!P2) return null; const O = two(XY4(x0, y0), XY4(...P2));
        return { q: `Which point goes in the middle for ${L1.s} and ${L2.s}: ${O[0]} or ${O[1]}?`, a: `${XY4(x0, y0)}: it's on both. ${XY4(...P2)} is only on ${RG4(L1, L2, ...P2) ? L2.s : L1.s}`, parts: [CH4(O, O.indexOf(XY4(x0, y0)), "Middle")] }; },
      "1-red-0": () => { const m = pick([1, 2, 3, 4]), x = nz(-2, 4), k = (m + 1) * x; return { q: `Find the point that ${ALG4(m, 0)} and x + y = ${NEG4(k)} share.`, a: `x + ${MX4(m)} = ${NEG4(k)}, so x = ${NEG4(x)}: ${XY4(x, m * x)}`, parts: [PT4(x, m * x)] }; },
      "1-red-1": () => { const m = pick([1, 2, 3, -1, -2]), g = pick([1, 2, 3, 4, -1, -2, -3].filter((v) => v !== m)), c = nz(-5, 6); return { q: `Line L has gradient ${NEG4(g)} and shares only ${XY4(0, c)} with ${ALG4(m, c)}. Write the equation of L.`, a: `${ALG4(g, c)}: a different gradient through ${XY4(0, c)}`, parts: [EQ4(`y = ${g}x + ${c}`)] }; },
      "1-red-2": () => { const kind = pick([0, 1, 2]);
        if (R() < 0.4) { const O = ["They are parallel", "They are the same line", "They cross at one point"], txt = ["has an empty middle", "has two points in its middle", "has exactly one point in its middle"][kind]; return { q: `The Venn diagram for two straight lines ${txt}. What can you say about the lines?`, a: [`They are parallel: they never meet`, `They are the same line: two points fix a line`, `They cross at one point`][kind], parts: [CH4(O, kind, "The lines")] }; }
        const m = pick([1, 2, 3, -2]), c = nz(-4, 5), k = pick([2, 3]), L1 = ALG4(m, c), L2 = kind === 0 ? `${k}y = ${MX4(k * m)}${CT4(k * (c + pick([1, 2, -1])))}` : kind === 1 ? `${k}y = ${MX4(k * m)}${CT4(k * c)}` : `${k}y = ${MX4(k * (m + 1))}${CT4(k * c)}`, O = ["An empty middle", "Every point in the middle", "One point in the middle"];
        return { q: `What does the Venn diagram for ${L1} and ${L2} look like?`, a: [`An empty middle: same gradient, different c, so parallel`, `Every point in the middle: ${L2} is ${L1}, the same line`, `One point in the middle: different gradients, so they cross once`][kind], parts: [CH4(O, kind, "Middle")] }; },
      "1-red-3": () => { const p = int(-3, 4), A = pick([2, 3, 4]), x = int(-2, 4), y = x + p, C = A * x + y; return { q: `Find the point that y = x${CT4(p)} and ${STD4(A, 1, C).s} share.`, a: `${A}x + x${CT4(p)} = ${NEG4(C)}, so x = ${NEG4(x)}: ${XY4(x, y)}`, parts: [PT4(x, y)] }; },
      "1-red-4": () => { const A = int(1, 5), B = int(2, 5); if (A === B) return null; const C = A * B * pick([1, 2, -1]), L = STD4(A, -B, C); if (Math.abs(C) > 30) return null; return { q: `Where does ${L.s} cross each axis?`, a: `x-axis ${XY4(C / A, 0)}; y-axis ${XY4(0, -C / B)}`, parts: [PT4(C / A, 0, "x-axis"), PT4(0, -C / B, "y-axis")] }; },
    };
    let out = null; for (let k = 0; k < 300 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Put x into x + k. Is the answer the y-coordinate?", look: [/on y/] }, "0-green-1": { how: 1, t: "Add the two coordinates. Is it the number on the right?", look: [/x \+ y/] },
    "0-green-2": { how: 0, t: "Substitute x into the right-hand side. Is it y?", look: [/on y/] }, "0-green-3": { how: 0, t: "Work out the right-hand side with x. Is it y?", look: [/on y/] },
    "0-green-4": { how: 0, t: "Substitute x into the right-hand side.", look: [/Find y/] },
    "0-yellow-0": { how: 2, t: "Each number multiplies its letter. Multiply first, then add.", look: [/on/] }, "0-yellow-1": { how: 2, t: "Substitute both coordinates. Take care with the minus.", look: [/on/] },
    "0-yellow-2": { how: 2, t: "Put x = 0 and solve for y; then put y = 0 and solve for x.", look: [/find y/] }, "0-yellow-3": { how: 0, t: "x is negative: use brackets.", look: [/on y/] },
    "0-yellow-4": { how: 2, t: "x is the first number. Test both points.", look: [/Which point/] },
    "0-red-0": { how: 2, t: "Read each point's coordinates, then substitute.", look: [/Are A and B/] }, "0-red-1": { how: 2, t: "Substitute, then solve for k.", look: [/Find k/] },
    "0-red-2": { how: 1, t: "Try points on the first line until one also works in the second.", look: [/on both/] }, "0-red-3": { how: 2, t: "Substitute x, then solve for k.", look: [/Find k/] },
    "0-red-4": { how: 2, t: "Substitute both coordinates in terms of k, then solve.", look: [/Find k/] },
    "1-green-0": { how: 0, t: "Test the point in each equation. Both: the middle.", look: [/Venn/] }, "1-green-1": { how: 0, t: "Test the point in both equations.", look: [/Venn/] },
    "1-green-2": { how: 1, t: "Compare the gradients. Same gradient: parallel.", look: [/middle/] }, "1-green-3": { how: 0, t: "Test the point in both equations.", look: [/Venn/] },
    "1-green-4": { how: 2, t: "On the x-axis y = 0. Substitute and solve.", look: [/x-axis/] },
    "1-yellow-0": { how: 0, t: "Test each point in both equations.", look: [/Sort/] }, "1-yellow-1": { how: 1, t: "Divide to write the second equation as y = mx + c. Compare gradients.", look: [/share/] },
    "1-yellow-2": { how: 2, t: "y-axis: x = 0. x-axis: y = 0.", look: [/cross/] }, "1-yellow-3": { how: 2, t: "On the x-axis y = 0; on the y-axis x = 0.", look: [/middle/] },
    "1-yellow-4": { how: 0, t: "The middle point works in both equations.", look: [/middle/] },
    "1-red-0": { how: 0, t: "Replace y in the second equation with the first, then solve.", look: [/share/] }, "1-red-1": { how: 1, t: "Through (0, c) means the same c. Use the given gradient.", look: [/gradient/] },
    "1-red-2": { how: 1, t: "Same gradient and c: the same line. Same gradient only: parallel.", look: [/Venn/] }, "1-red-3": { how: 0, t: "Replace y with x + p in the second equation, then solve.", look: [/share/] },
    "1-red-4": { how: 2, t: "x-axis: y = 0. y-axis: x = 0.", look: [/cross/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

const GRAPHQ = { "0-red": 0, "1-green": 0 };

// ---------- extension: Venn sorter (random lines and points) ----------
const EXT = (() => {
  const { num: N, eq, std, pt, REG } = L12;
  function make(level) {
    const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = (a) => a[Math.floor(Math.random() * a.length)];
    for (let k = 0; k < 200; k++) {
      const x0 = int(-2, 4), y0 = int(-3, 6);
      let L1, L2;
      const m1 = pick([1, 2, 3, -1, -2]), c1 = y0 - m1 * x0;
      L1 = { a: m1, b: -1, c: -c1, s: eq(m1, c1) };
      if (level === "easy") { const m2 = pick([1, 2, -1, -3].filter((v) => v !== m1)), c2 = y0 - m2 * x0; L2 = { a: m2, b: -1, c: -c2, s: eq(m2, c2) }; }
      else if (level === "medium") { const a = int(1, 3), b = pick([1, 2]), d = a * x0 + b * y0; if (a * -1 === m1 * b) continue; L2 = { a, b, c: d, s: std(a, b, d) }; }
      else { const kind = pick(["par", "axis", "std"]); if (kind === "par") { const c2 = c1 + pick([2, -3, 4]); L2 = { a: m1, b: -1, c: -c2, s: `2y = ${eq(2 * m1, 2 * c2).slice(4)}` }; } else if (kind === "axis") L2 = pick([{ a: 0, b: 1, c: 0, s: "the x-axis" }, { a: 1, b: 0, c: 0, s: "the y-axis" }]); else { const a = int(2, 4), b = int(2, 3), d = a * x0 + b * y0; if (a * -1 === m1 * b) continue; L2 = { a, b, c: d, s: std(a, b, d) }; } }
      const on = (L, x, y) => Math.abs(L.a * x + L.b * y - L.c) < 1e-9;
      // choose a point: sometimes the shared one, sometimes on one line, sometimes neither
      const want = pick(["mid", "left", "right", "out", "left", "right"]);
      const cands = [];
      for (let x = -4; x <= 6; x++) for (let y = -6; y <= 9; y++) { const a = on(L1, x, y), b = on(L2, x, y), rr = a && b ? "mid" : a ? "left" : b ? "right" : "out"; if (rr === want && (rr !== "out" || Math.abs(L1.a * x + L1.b * y - L1.c) < 4)) cands.push([x, y, rr]); }
      if (!cands.length) continue;
      const [x, y, rr] = pick(cands);
      return { L1, L2, x, y, r: rr };
    }
  }
  function widget(big) {
    const S = state.ext || (state.ext = { level: "easy", correct: 0, tried: 0, streak: 0, best: 0, top: "" });
    const d = document.createElement("div");
    d.className = "ext" + (big ? " ext-big" : "");
    d.innerHTML = `<div class="ext-ctl"><div class="tierpick" data-g="level"><button class="g" data-v="easy">Easy</button><button class="y" data-v="medium">Medium</button><button class="r" data-v="hard">Hard</button></div><div class="ext-score small" data-score></div></div>
      <div class="ext-row"><div class="svgwrap ext-g" data-graph></div><div class="q" style="flex:1;min-width:260px"><div class="ext-q" data-q></div>
      <div class="ext-regs" data-regs></div>
      <div class="qactions"><button data-work>Show working</button><button data-new class="primary">Next point</button><span class="fb small"></span></div>
      <div class="model hidden" data-w></div></div></div>
      <p class="small muted ext-note">Easy: two lines in y = mx + c form. Medium: one line in another form. Hard: parallel lines, axes and harder forms.</p>`;
    let q, tries, helped, done;
    const fb = d.querySelector(".fb"), w = d.querySelector("[data-w]");
    const score = () => { d.querySelector("[data-score]").innerHTML = `Correct: <b>${S.correct}</b> · Streak: <b>${S.streak}</b> · Best streak: <b>${S.best}</b>`; };
    const sync = () => d.querySelectorAll(".tierpick button").forEach((b) => b.classList.toggle("primary", b.dataset.v === S.level));
    const work = (L) => { const v = L.a * q.x + L.b * q.y, ok = Math.abs(v - L.c) < 1e-9; return `${tex(L.s)}: ${L.s === "the x-axis" ? `y = ${N(q.y)}` : L.s === "the y-axis" ? `x = ${N(q.x)}` : L.b === -1 ? `x = ${N(q.x)} gives y = ${N(L.a * q.x - L.c)}${ok ? "" : `, not ${N(q.y)}`}` : `left side = ${N(v)}`} ${ok ? "✓" : "✗"}`; }; // y = mx + c lines (b = −1): show the y they give, not mx − y
    const fresh = () => {
      q = make(S.level); tries = 0; helped = false; done = false;
      d.querySelector("[data-graph]").innerHTML = graph({ venn: { a: q.L1.s, b: q.L2.s } }, big ? 460 : 360);
      d.querySelector("[data-q]").innerHTML = `Where does ${tex(pt(q.x, q.y))} go?`;
      const opts = REG("Left", "Right"); d.querySelector("[data-regs]").innerHTML = ["left", "right", "mid", "out"].map((k, i) => `<button data-r="${k}">${["Left circle only", "Right circle only", "The middle (both)", "Outside (neither)"][i]}</button>`).join("");
      w.innerHTML = `<ol class="ext-work"><li>${work(q.L1)}</li><li>${work(q.L2)}</li><li>So it goes ${{ mid: "in the middle", left: "in the left circle only", right: "in the right circle only", out: "outside both" }[q.r]}.</li></ol>`; w.classList.add("hidden");
      fb.textContent = "";
    };
    d.querySelectorAll(".tierpick button").forEach((b) => (b.onclick = () => { S.level = b.dataset.v; save(); sync(); fresh(); }));
    d.querySelector("[data-regs]").addEventListener("click", (e) => {
      const b = e.target.closest("[data-r]"); if (!b || done) return;
      tries++; const ok = b.dataset.r === q.r;
      b.style.background = ok ? "var(--teal)" : "var(--coral)"; b.style.color = "#fff";
      if (ok) { done = true; if (!helped && tries === 1) { S.correct++; S.streak++; S.best = Math.max(S.best, S.streak); const rank = { easy: 1, medium: 2, hard: 3 }; if (!S.top || rank[S.level] > rank[S.top]) S.top = S.level; } fb.textContent = tries === 1 && !helped ? "Correct! Press Next point." : "Correct. Try the next one first time."; fb.style.color = "var(--teal)"; }
      else { S.streak = 0; fb.textContent = tries >= 2 ? "Not yet. Press Show working." : "Not quite. Substitute the point into each equation."; fb.style.color = "var(--coral)"; }
      if (tries === 1) S.tried++;
      save(); score();
    });
    d.querySelector("[data-work]").onclick = () => { w.classList.remove("hidden"); helped = true; };
    d.querySelector("[data-new]").onclick = fresh;
    d.addEventListener("click", (e) => e.stopPropagation());
    sync(); score(); fresh();
    return d;
  }
  return { widget, make, title: "Venn sorter", intro: "Two lines and a point. Substitute the point into each equation and choose where it goes in the Venn diagram. Pick your level. Every question is new." };
})();

// the six visuals on the practice slide
const PRACTICE_VIS = { title: "practice diagrams", sub: "Venn 1 to 3 and lines P, Q and R are used in the questions.", items: [
  { label: "Venn 1", spec: { venn: { a: "y = x + 3", b: "x + y = 9" } } },
  { label: "Venn 2", spec: { venn: { a: "y = 4x + 1", b: "y = 4x − 2" } } },
  { label: "Venn 3", spec: { venn: { a: "y = 2x − 1", b: "2x + y = 7" } } },
  { label: "Line P: 3x + 2y = 12", spec: { xr: [-1, 6, 1], yr: [-2, 7, 1], lines: [{ m: -1.5, c: 6, width: 3 }] } },
  { label: "Line Q: y = 2x − 4", spec: { lines: [{ m: 2, c: -4, width: 3 }] } },
  { label: "Line R: x − y = 4", spec: { lines: [{ m: 1, c: -4, width: 3 }] } },
] };

// ---------- Build it up (Part 1): read x and y → substitute → work it out → decide, in every form of equation ----------
const BUILDUP = (() => {
  const { R, pick, n, pt, same } = BU;
  // a line in a chosen form, and a point that is on it about half the time (off by one otherwise: the usual near miss)
  function make(form) {
    for (let t = 0; t < 400; t++) {
      let A, B, C, text, sub;
      if (form === "mc") { const m = pick([1, 2, 3, -1, -2]), c = pick([-3, -2, -1, 1, 2, 3]); A = -m; B = 1; C = c; text = `y = ${m === 1 ? "" : m === -1 ? "−" : n(m)}x ${c < 0 ? "−" : "+"} ${Math.abs(c)}`; sub = (p) => `${m === 1 ? "" : m === -1 ? "−" : n(m) + " × "}(${n(p.x)}) ${c < 0 ? "−" : "+"} ${Math.abs(c)}`; }
      else if (form === "sum") { const k = pick([2, 3, 4, 5, 6, -2, -3]); A = 1; B = 1; C = k; text = `x + y = ${n(k)}`; sub = (p) => `(${n(p.x)}) + (${n(p.y)})`; }
      else { const a = pick([2, 3, 4]), b = pick([1, 2, 3, -1, -2]); const x0 = R(-2, 3), y0 = R(-2, 4); A = a; B = b; C = a * x0 + b * y0; text = `${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}y = ${n(C)}`; sub = (p) => `${a} × (${n(p.x)}) ${b < 0 ? "−" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b) + " × "}(${n(p.y)})`; }
      if (!B) continue;
      const on = Math.random() < 0.5, x = R(-3, 4); let y = (C - A * x) / B; if (Math.abs(y - Math.round(y)) > 1e-9) continue; y = Math.round(y);
      const P = on ? { x, y } : { x, y: y + pick([1, -1, 2]) };
      if (Math.abs(P.y) > 9) continue;
      const lhs = form === "mc" ? -A * P.x + C : A * P.x + B * P.y, rhs = form === "mc" ? P.y : C; // what they work out, and what they compare it with
      return { A, B, C, text, sub, P, on, val: lhs, cmp: rhs, line: { m: -A / B, c: C / B, label: "L" } };
    }
  }
  const xyStep = (P) => [{ kind: "num", pre: "x =", ans: P.x, loneMinus: true, label: `Write down <b>x</b> from ${pt(P)}: the first number.`, why: (v) => same(v, P.y) ? "That's y, the second number. x comes first." : "x is the first number in the coordinate.", hint: "In (x, y), x always comes first." },
    { kind: "num", pre: "y =", ans: P.y, loneMinus: true, label: `Write down <b>y</b>: the second number.`, why: (v) => same(v, P.x) ? "That's x. y is the second number." : "y is the second number in the coordinate.", hint: "In (x, y), y is the second number." }];
  const work = (E, lab) => ({ kind: "num", pre: "=", ans: E.val, loneMinus: true, label: lab || `Substitute and work it out: <b>${E.sub(E.P)}</b>`, why: () => "Multiply first, then add or subtract. Watch the negatives.", hint: "Multiply each number by its letter's value, then add." });
  const decide = (E, what) => ({ kind: "pick", ans: E.on ? "on" : "off", options: [{ v: "on", t: "On the line" }, { v: "off", t: "Not on the line" }], label: `Compare with <b>${what}</b>. Same? Then it's on the line.`,
    why: (v) => v === "on" ? `Your answer and ${what} are different, so the point is not on the line.` : `Your answer equals ${what}, so the point is on the line.`, hint: "Equal means on the line. Different means not on it." });
  const cards = [
    { title: "Read the coordinate", sub: "New: x is the first number, y is the second.",
      make() { const E = make("mc"); return { q: `Is the point ${pt(E.P)} on the line ${E.text}?`, line: E.line, steps: xyStep(E.P) }; } },
    { title: "Substitute", sub: "New: put x into the right-hand side.",
      make() { const E = make("mc"); return { q: `Is the point ${pt(E.P)} on the line ${E.text}?`, line: E.line, steps: [xyStep(E.P)[0], work(E)] }; } },
    { title: "Compare", sub: "New: does it give the same as y?",
      make() { const E = make("mc"); return { q: `Is the point ${pt(E.P)} on the line ${E.text}?`, line: E.line, steps: [work(E), decide(E, `y = ${n(E.P.y)}`)] }; } },
    { title: "Read, substitute, compare", sub: "All the steps together.",
      make() { const E = make("mc"); return { q: `Is the point ${pt(E.P)} on the line ${E.text}?`, line: E.line, steps: [...xyStep(E.P), work(E, "Substitute x into the right-hand side and work it out."), decide(E, "y")] }; } },
    { title: "x + y = k", sub: "New: substitute both x and y into the left-hand side.",
      make() { const E = make("sum"); return { q: `Is the point ${pt(E.P)} on the line ${E.text}?`, line: E.line, steps: [work(E), decide(E, `the right-hand side, ${n(E.C)}`)] }; } },
    { title: "ax + by = c", sub: "New: each number multiplies its letter.",
      make() { const E = make("std"); return { q: `Is the point ${pt(E.P)} on the line ${E.text}?`, line: E.line, steps: [work(E), decide(E, `the right-hand side, ${n(E.C)}`)] }; } },
    { title: "Any form, fewer prompts", sub: "New: you choose what to substitute.",
      make() { const f = pick(["mc", "sum", "std"]), E = make(f); return { q: `Is the point ${pt(E.P)} on the line ${E.text}?`, line: E.line,
        steps: [work(E, f === "mc" ? "Substitute and work out the right-hand side." : "Substitute and work out the left-hand side."), decide(E, f === "mc" ? "y" : "the right-hand side")] }; } },
    { title: "On your own", sub: "Write your working in your own handwriting.",
      make() { const f = pick(["mc", "sum", "std"]), E = make(f); return { q: `Is the point ${pt(E.P)} on the line ${E.text}?`, line: E.line, steps: [
        { kind: "page", label: "Substitute, then write what each side comes to. Then press <b>Mark my working</b>.", lines: [
          { kind: "num", pre: f === "mc" ? "right =" : "left =", ans: E.val, loneMinus: true, why: () => "Substitute again: multiply first, then add.", hint: "Put the x and y from the coordinate into the equation." },
          { kind: "num", pre: f === "mc" ? "y =" : "right =", ans: E.cmp, loneMinus: true, why: () => f === "mc" ? "y is the second number in the coordinate." : "The number on the right of the equals sign.", hint: f === "mc" ? "y is the second number in the coordinate." : "The number on its own, after the equals sign." }] },
        decide(E, "the two sides")] }; } },
  ];
  return { 0: { title: "check whether a point is on a line", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

// ---------- Draw graphs: lines like x + y = 5 and 2x + 3y = 12, found from where they cross the axes ----------
const DRAWQ = (level) => {
  const { pick, n, eq } = BU;
  if (level === "hard" && Math.random() < 0.3) { const m = pick([1, 2, -1, -2, 0.5]), c = pick([-3, -2, -1, 1, 2, 3]); return { text: eq(m, c), A: -m, B: 1, C: c, m, c }; }
  for (let t = 0; t < 300; t++) {
    // choose where it crosses the axes, then write the equation with whole numbers
    const p = pick(level === "easy" ? [2, 3, 4, 5] : [2, 3, 4, 5, 6, -2, -3, -4]), q = pick(level === "easy" ? [2, 3, 4, 5] : [2, 3, 4, 5, 6, -2, -3, -4]);
    if (level === "easy" && p !== q && Math.random() < 0.6) continue; // easy: mostly x + y = k
    let A = q, B = p, C = p * q; const g = (a, b) => (b ? g(b, Math.abs(a % b)) : Math.abs(a)), d = g(g(A, B), C); A /= d; B /= d; C /= d;
    if (A < 0) { A = -A; B = -B; C = -C; }
    if (Math.abs(C) > 24) continue;
    const tx = `${A === 1 ? "" : A}x ${B < 0 ? "−" : "+"} ${Math.abs(B) === 1 ? "" : Math.abs(B)}y = ${n(C)}`;
    return { text: tx, A, B, C };
  }
  return { text: "x + y = 4", A: 1, B: 1, C: 4 };
};
