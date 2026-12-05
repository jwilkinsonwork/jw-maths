// L12 Shared coordinates: lesson-specific interactive code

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

// ---------- similar questions for Part 1 and 2 activities (after three wrong answers, or for more practice) ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const { num: N, eq, std, pt, ptA, REG } = L12;
  function make(slot, seed) {
    const r = rng(seed), pick = (a) => a[Math.floor(r() * a.length)], int = (a, b) => a + Math.floor(r() * (b - a + 1));
    const nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    const nudge = () => pick([1, -1, 2, -2]);
    const G = {
      "0-green-0": () => { const k = nz(-5, 6), x = int(-3, 6), on = r() < 0.6, y = x + k + (on ? 0 : nudge()); return { q: `Is ${pt(x, y)} on y = x ${k < 0 ? "−" : "+"} ${Math.abs(k)}? Put x = ${N(x)} into x ${k < 0 ? "−" : "+"} ${Math.abs(k)}: do you get ${N(y)}?`, a: `${N(x)} ${k < 0 ? "−" : "+"} ${Math.abs(k)} = ${N(x + k)}, so ${on ? "yes" : "no"}`, parts: [{ t: "yn", v: on }] }; },
      "0-green-1": () => { const s = int(3, 12), x = int(-2, 8), on = r() < 0.6, y = s - x + (on ? 0 : nudge()); return { q: `Is ${pt(x, y)} on x + y = ${s}? Add the coordinates: do you get ${s}?`, a: `${N(x)} + ${y < 0 ? `(${N(y)})` : N(y)} = ${N(x + y)}, so ${on ? "yes" : "no"}`, parts: [{ t: "yn", v: on }] }; },
      "0-green-2": () => { const m = nz(-4, 5), c = nz(-6, 6), x = nz(-3, 4), on = r() < 0.45, y = m * x + c + (on ? 0 : nudge()); return { q: `Is ${pt(x, y)} on ${eq(m, c)}?`, a: `${N(m)} × ${x < 0 ? `(${N(x)})` : N(x)} ${c < 0 ? "−" : "+"} ${Math.abs(c)} = ${N(m * x + c)}, so ${on ? "yes" : "no"}`, parts: [{ t: "yn", v: on }] }; },
      "0-yellow-0": () => { const a = int(2, 5), b = int(1, 4), x = nz(-3, 3), y = nz(-4, 5), on = r() < 0.5, c = a * x + b * y + (on ? 0 : nudge()); return { q: `Is ${pt(x, y)} on ${std(a, b, c)}?`, a: `${N(a * x)} + ${N(b * y)} = ${N(a * x + b * y)}${on ? ", so yes" : `, not ${N(c)}, so no`}`, parts: [{ t: "yn", v: on }] }; },
      "0-yellow-1": () => { const a = int(2, 5), x = nz(-3, 4), on = r() < 0.5, y = a * x + (on ? 0 : nudge()), c = 0; return { q: `Is ${pt(x, y)} on ${std(a, -1, c)}?`, a: `${N(a * x)} − ${y < 0 ? `(${N(y)})` : N(y)} = ${N(a * x - y)}${on ? ", so yes" : ", not 0, so no"}`, parts: [{ t: "yn", v: on }] }; },
      "0-yellow-2": () => { const [a, b] = pick([[2, 5], [3, 4], [2, 3], [4, 5], [3, 2], [5, 2], [4, 3]]), c = a * b * int(1, 2); return { q: `On ${std(a, b, c)}, find y when x = 0, and x when y = 0.`, a: `y = ${N(c / b)} and x = ${N(c / a)}: ${pt(0, c / b)} and ${pt(c / a, 0)}`, parts: [{ t: "num", v: c / b, label: "y when x = 0" }, { t: "num", v: c / a, label: "x when y = 0" }] }; },
      "0-red-0": () => {
        const a = int(1, 3), c = pick([4, 5, 6]), xa = int(0, Math.min(3, Math.floor(c / a))), ya = c - a * xa, xb = int(0, 3), yb = c - a * xb + pick([1, -1]);
        const spec = { xr: [-1, 5, 1], yr: [-1, 7, 1], lines: [{ m: -a, c, label: std(a, 1, c), lx: 2.6, ly: Math.max(0.6, c - a * 2.6 + 1.2) }], pts: [{ x: xa, y: ya, label: "A" }, { x: xb, y: yb, color: "accent3", label: "B" }] };
        return { q: `The line ${std(a, 1, c)} is drawn. A is ${pt(xa, ya)} and B is ${pt(xb, yb)}. Are A and B on it? Check by substituting.`, a: `A: ${N(a * xa)} + ${N(ya)} = ${c}, on the line. B: ${N(a * xb)} + ${N(yb)} = ${N(a * xb + yb)}, not on it`, parts: [{ t: "yn", v: true, label: "Is A on the line?" }, { t: "yn", v: false, label: "Is B on the line?" }], graph: spec };
      },
      "0-red-1": () => { const a = int(2, 6), k = nz(-3, 5), q = nz(-4, 6), c = a * k - q; return { q: `The point (k, ${N(q)}) is on ${std(a, -1, c)}. Find k.`, a: `${a}k − ${q < 0 ? `(${N(q)})` : N(q)} = ${N(c)}, so k = ${N(k)}`, parts: [{ t: "num", v: k, label: "k =" }] }; },
      "0-red-2": () => { const x0 = int(-2, 4), y0 = int(-2, 6), p = y0 - x0, s = x0 + y0; return { q: `Find a point with whole-number coordinates that is on both y = x ${p < 0 ? "−" : "+"} ${Math.abs(p)} and x + y = ${N(s)}.`, a: `${pt(x0, y0)}: ${N(x0)} ${p < 0 ? "−" : "+"} ${Math.abs(p)} = ${N(y0)} and ${N(x0)} + ${y0 < 0 ? `(${N(y0)})` : N(y0)} = ${N(s)}`, parts: [{ t: "coords", rule: `x + y = ${s}`, both: `y = x + ${p}`, min: 1, label: "A point on both lines" }] }; },
      "1-green-0": () => { const x0 = int(0, 5), y0 = int(2, 9), p = y0 - x0, s = x0 + y0, A = `y = x ${p < 0 ? "−" : "+"} ${Math.abs(p)}`, Bq = `x + y = ${s}`; return { q: `Is ${pt(x0, y0)} on ${A}? Is it on ${Bq}? So where does it go in their Venn diagram?`, a: "On both: the middle", parts: [{ t: "choice", opts: REG(A, Bq), v: 2 }] }; },
      "1-green-1": () => { const p = int(1, 6); let s; do s = int(6, 12); while (s === p); const A = `y = x + ${p}`, Bq = `x + y = ${s}`, left = r() < 0.5, P = left ? [0, p] : [s, 0]; return { q: `Place ${pt(...P)} in the Venn diagram for ${A} and ${Bq}. Test it in both equations first.`, a: left ? `Left only: 0 + ${p} = ${p}, but 0 + ${p} is not ${s}` : `Right only: ${s} + 0 = ${s}, but ${s} + ${p} is not 0`, parts: [{ t: "choice", opts: REG(A, Bq), v: left ? 0 : 1 }] }; },
      "1-green-2": () => { const m = nz(-4, 5), c1 = nz(-5, 5); let c2; do c2 = nz(-6, 6); while (c2 === c1); return { q: `${eq(m, c1)} and ${eq(m, c2)} both have gradient ${N(m)}. Can any point go in the middle of their Venn diagram?`, a: "No: same gradient, so they're parallel and never meet", parts: [{ t: "yn", v: false, label: "Can any point go in the middle?" }] }; },
      "1-yellow-0": () => {
        for (let k = 0; k < 50; k++) {
          const x0 = int(0, 3), y0 = int(-2, 5), a = int(1, 3), m1 = pick([1, 2, 3, -1, -2].filter((v) => v !== -a)), c1 = y0 - m1 * x0, d = a * x0 + y0;
          if (c1 === d || x0 === 0) continue;
          const A = eq(m1, c1), Bq = std(a, 1, d), P = [[x0, y0, 2], [0, d, 1], [x0 + 1, y0 + m1, 0]];
          if (P.some(([x, y], i) => i > 0 && (Math.abs(a * x + y - d) < 1e-9) === (Math.abs(m1 * x + c1 - y) < 1e-9))) continue;
          const order = [0, 1, 2].sort(() => r() - 0.5).map((i) => P[i]);
          return { q: `Sort ${order.map(([x, y]) => pt(x, y)).join(", ")} into the Venn diagram for ${A} and ${Bq}.`, a: order.map(([x, y, v]) => `${pt(x, y)}: ${["the left circle only", "the right circle only", "the middle"][v]}`).join(". "), parts: order.map(([x, y, v]) => ({ t: "choice", opts: REG(A, Bq), v, label: pt(x, y) })) };
        }
        return G["1-green-0"]();
      },
      "1-yellow-1": () => { const m = nz(-4, 4), c = nz(-5, 5), k = pick([2, 3]), par = r() < 0.7, m2 = par ? m : m + pick([1, -1, 2]), c2 = c + pick([1, -2, 3]); const second = `${k}y = ${eq(k * m2, k * c2).slice(4)}`; return { q: `Will ${eq(m, c)} and ${second} share any point? Why?`, a: par ? `No: ${second} is ${eq(m2, c2)}, so both have gradient ${N(m)}: parallel` : `Yes: ${second} is ${eq(m2, c2)}, a different gradient, so they cross`, parts: [{ t: "choice", opts: ["Yes: they cross somewhere", "No: they're parallel (same gradient)", "No: they're perpendicular"], v: par ? 1 : 0 }] }; },
      "1-yellow-2": () => { const [a, b] = pick([[2, 3], [3, 4], [2, 5], [4, 3], [3, 2], [5, 2]]), c = a * b * int(1, 2) * pick([1, 1, -1]); return { q: `Where does ${std(a, b, c)} cross the y-axis? Where does it cross the x-axis?`, a: `y-axis: x = 0, ${b}y = ${N(c)}, so ${pt(0, c / b)}. x-axis: y = 0, ${a}x = ${N(c)}, so ${pt(c / a, 0)}`, parts: [{ t: "text", v: [ptA(0, c / b)], label: "Crosses the y-axis at" }, { t: "text", v: [ptA(c / a, 0)], label: "Crosses the x-axis at" }] }; },
      "1-red-0": () => { const m = int(2, 4), x0 = nz(-2, 3), y0 = m * x0, s = x0 + y0; return { q: `Find the point that y = ${m}x and x + y = ${N(s)} share.`, a: `x + ${m}x = ${N(s)}, so x = ${N(x0)}: ${pt(x0, y0)}`, parts: [{ t: "text", v: [ptA(x0, y0)], label: "Shared point" }] }; },
      "1-red-1": () => { const m = nz(-3, 4), c = nz(-4, 5), base = eq(m, c); return { q: `Write a line that shares only ${pt(0, c)} with ${base}, and a line that shares no points with it.`, a: `For example ${eq(m === 1 ? -2 : 1, c)}; ${eq(m, c + (c > 0 ? -3 : 3))}`, parts: [{ t: "lines2", label: `Shares only ${pt(0, c)}`, base: `y = ${m}x + ${c}`, mode: "only", pt: [0, c] }, { t: "lines2", label: "Shares no points", base: `y = ${m}x + ${c}`, mode: "none" }] }; },
      "1-red-2": () => { const m = nz(-3, 4), c = nz(-5, 5), k = pick([2, 3, 4]); const second = `${k}y = ${eq(k * m, k * c).slice(4)}`; return { q: `What goes in the middle of the Venn diagram for ${eq(m, c)} and ${second}?`, a: `Every point on the line: ${second} divides by ${k} to give ${eq(m, c)}, the same line`, parts: [{ t: "choice", opts: ["Nothing: they're parallel", "Exactly one point", "Every point on the line"], v: 2 }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Work out x + the number. Is it the same as the y-coordinate?", look: ["pt", "eq"] },
    "0-green-1": { how: 1, t: "Add x and y. Is the total the number on the right?", look: ["pt", "eq"] },
    "0-green-2": { how: 0, t: "Substitute x into mx + c. Do you get the y-coordinate?", look: ["pt", "eq"] },
    "0-yellow-0": { how: 2, t: "Multiply each coordinate by its number, then add. Compare with the right-hand side.", look: ["pt", "eq"] },
    "0-yellow-1": { how: 2, t: "Multiply x by its number, then subtract y. Is the answer the right-hand side?", look: ["pt", "eq"] },
    "0-yellow-2": { how: 2, t: "Put x = 0 and solve for y. Then put y = 0 and solve for x.", look: ["eq"] },
    "0-red-0": { how: 2, t: "Substitute each point's x and y into the equation. Equal: on the line.", look: ["pt", "eq"] },
    "0-red-1": { how: 2, t: "Substitute y, then solve for k.", look: ["pt", "eq"] },
    "0-red-2": { how: 0, t: "Try whole-number points on the first line. Which one also fits the second equation?", look: ["eq"] },
    "1-green-0": { how: 0, t: "Test the point in each equation. True in both means the middle.", look: ["pt", "eq"] },
    "1-green-1": { how: 0, t: "Test it in both equations. True in one only means that circle only.", look: ["pt", "eq"] },
    "1-green-2": { how: 1, t: "Same gradient, different c: the lines are parallel.", look: ["m"] },
    "1-yellow-0": { how: 0, t: "Test each point in both equations, one at a time.", look: ["pt", "eq"] },
    "1-yellow-1": { how: 1, t: "Divide the second equation so it starts y = … Then compare the gradients.", look: ["eq"] },
    "1-yellow-2": { how: 2, t: "On the y-axis x = 0. On the x-axis y = 0. Substitute and solve.", look: ["eq"] },
    "1-red-0": { how: 0, t: "Replace y with its expression in the other equation, then solve for x.", look: ["eq"] },
    "1-red-1": { how: 1, t: "Same c, different m: shares only (0, c). Same m, different c: shares nothing.", look: ["c", "pt"] },
    "1-red-2": { how: 1, t: "Divide the second equation by the number in front of y. Is it a different line?", look: [/two points/, /middle/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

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
    const work = (L) => { const v = L.a * q.x + L.b * q.y, ok = Math.abs(v - L.c) < 1e-9; return `${tex(L.s)}: ${L.s === "the x-axis" ? `y = ${N(q.y)}` : L.s === "the y-axis" ? `x = ${N(q.x)}` : `left side = ${N(v)}`} ${ok ? "✓" : "✗"}`; };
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

// which activity question the activity graph belongs to (part-tier: question index)
const GRAPHQ = { "0-red": 0, "1-green": 0 };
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
