// U4-L10 Equation of a line (2): lesson-specific interactive code (the gradient and y-intercept of y = mx + c; drawing a line from its equation)
// The explorer, the animations, the Laser Line game and the Build it up cards are J's, from the earlier L10 (l10.lesson.js).
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NEG4 = (v) => (v < 0 ? "−" + Math.abs(v) : String(v));
const XY4 = (x, y) => `(${NEG4(x)}, ${NEG4(y)})`;
const N4 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const CH4 = (opts, v, label) => ({ t: "choice", opts, v, label });
const YN4 = (v, label) => ({ t: "yn", v, label });
const PT4 = (x, y, label = "Point") => ({ t: "coords", rule: `x = ${x}`, both: `y = ${y}`, label, ph: "(x, y)" });
const GCD4 = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const FR4 = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = GCD4(n, d); n /= g; d /= g; if (d === 1) return NEG4(n); const s = n < 0 ? "−" : "", a = Math.abs(n), U = { "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾", "1/5": "⅕", "2/5": "⅖", "3/5": "⅗", "4/5": "⅘" }; return s + (U[`${a}/${d}`] || `${a}/${d}`); };
// the x-term for a gradient n/d: x, −x, 3x, ½x, −⅔x
const MXF4 = (n, d = 1) => { const t = FR4(n, d); return t === "1" ? "x" : t === "−1" ? "−x" : t + "x"; };
const CT4 = (c) => (c ? (c > 0 ? ` + ${c}` : ` − ${-c}`) : "");
const ALG4 = (k, c, d = 1) => `y = ${MXF4(k, d)}${CT4(c)}`;
// reversed: y = 6 − x, y = −4 + ½x
const REV4 = (k, c, d = 1) => `y = ${NEG4(c)} ${k < 0 ? "−" : "+"} ${MXF4(Math.abs(k), d)}`;
const EQV4 = (k, c, d = 1) => `y = ${d === 1 ? k : k + "/" + d}x ${c < 0 ? "-" : "+"} ${Math.abs(c)}`; // a form the checkers read
const SUBW4 = (k, c, x) => `${k === 1 ? (x < 0 ? `(${NEG4(x)})` : x) : k === -1 ? "−" + (x < 0 ? `(${NEG4(x)})` : x) : NEG4(k) + " × " + (x < 0 ? `(${NEG4(x)})` : x)}${CT4(c)}`;
const GRID4 = (R = 6) => ({ xr: [-R, R, 1], yr: [-R, R, 1] });
const DOT4 = (x, y, o = {}) => ({ x, y, color: o.color || "accent2", ...(o.label === false ? {} : { label: XY4(x, y), left: x > 2 }) });
const FIT4 = (P) => { const M = Math.max(1, ...P.flat().map(Math.abs)); return M <= 5 ? GRID4(6) : M <= 11 ? GRID4(12) : { xr: [-20, 20, 2], yr: [-20, 20, 2] }; };
const LINEG = (m, c, P = [], o = {}) => ({ ...(o.fit ? FIT4(P) : GRID4(o.R)), lines: [{ m, c, color: "accent3" }], pts: P.map(([x, y]) => DOT4(x, y, o)), ...(o.tris ? { tris: o.tris } : {}) });
const SHUF4 = (a, R = Math.random) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// ---------- shared helpers for this lesson ----------
const L10 = (() => {
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUB = "₀₁₂₃₄₅₆₇₈₉";
  const VUL = { "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾", "1/5": "⅕", "2/5": "⅖", "3/5": "⅗", "4/5": "⅘" };
  const sup = (n) => String(n).split("").map((d) => SUP[+d]).join(""), sub = (n) => String(n).split("").map((d) => SUB[+d]).join("");
  // a number as text: whole numbers plainly, fractions as ½ or ³⁄₂, minus as −
  function num(v) {
    if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v)).replace("-", "−");
    for (const q of [2, 3, 4, 5, 6]) { const p = Math.round(v * q); if (Math.abs(p / q - v) < 1e-9) { const g = gcd(Math.abs(p), q), P = Math.abs(p) / g, Q = q / g; return (p < 0 ? "−" : "") + (VUL[`${P}/${Q}`] || `${sup(P)}⁄${sub(Q)}`); } }
    return String(+v.toFixed(2)).replace("-", "−");
  }
  // the x-term: x, −x, 3x, ½x
  const xt = (m) => (m === 1 ? "x" : m === -1 ? "−x" : `${num(m)}x`);
  const tail = (c) => (c === 0 ? "" : c > 0 ? ` + ${num(c)}` : ` − ${num(-c)}`);
  const eq = (m, c) => (m === 0 ? `y = ${num(c)}` : `y = ${xt(m)}${tail(c)}`);
  // reversed form: y = 6 − x, y = −4 + ½x
  const rev = (m, c) => `y = ${num(c)} ${m < 0 ? "−" : "+"} ${xt(Math.abs(m))}`;
  // an equation in a form the answer checker reads (fractions as a/b)
  const eqA = (m, c) => { let ms = String(m); for (const q of [2, 3, 4, 5]) { const p = Math.round(m * q); if (Math.abs(p / q - m) < 1e-9 && q > 1 && Math.abs(m - Math.round(m)) > 1e-9) { ms = `${p}/${q}`; break; } } return `y = ${ms}x + ${c}`; };
  const pt = (x, y) => `(${num(x)}, ${num(y)})`;
  // a label spot for a line inside the −5..5 grid
  const lab = (m, c) => { for (const x of [3.6, -3.6, 2.6, -2.6, 1.6, -1.6, 0.8]) { const y = m * x + c; if (Math.abs(y) <= 4.2) return { lx: x + 0.25, ly: y + 0.55 }; } return { lx: 0.3, ly: c + 0.5 }; };
  return { num, xt, tail, eq, rev, eqA, pt, lab };
})();

(() => { const st = document.createElement("style"); st.textContent = `
.ex10 { gap: 16px; }
.ex10-g { touch-action: none; user-select: none; }
.ex10-g.dragging { cursor: grabbing !important; }
.ex10 .ctl { width: 290px; gap: 10px; font-size: 17px; overflow: visible; }
.ex10-eq { font-size: 34px; text-align: center; padding: 4px 0 2px; }
.ex10-card { background: var(--ink); color: #fff; border-radius: 12px; padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; }
.ex10-card.hit { background: var(--teal); }
.ex10-k { font: 800 14px var(--body); letter-spacing: .04em; text-transform: uppercase; opacity: .8; }
.ex10-t { font: 700 19px var(--body); line-height: 1.35; }
.ex10-card button { font-size: 15px; padding: 6px 12px; }
.ex10-yes { display: flex; align-items: center; justify-content: space-between; gap: 10px; font: 800 19px var(--body); }
.ex10-rev { font-size: 20px; background: #fff; color: var(--ink); border-radius: 8px; padding: 2px 10px; }
.ex10-pills { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
.ex10-pills button { width: 34px; height: 34px; padding: 0; border-radius: 50%; font: 800 15px var(--body); }
.ex10-pills button.on { outline: 3px solid var(--blue); outline-offset: 1px; }
.ex10-pills button.ok { background: var(--teal); color: #fff; border-color: var(--teal); }
.ex10-count { margin-left: auto; font-size: 14px; color: var(--muted); font-weight: 700; }
.ex10 .row input[type=text] { font-size: 17px; }
.ex10 .row button { font-size: 16px; padding: 7px 14px; }
.ex10 .err { min-height: 0; }
.ex10-sl { display: grid; grid-template-columns: 22px 1fr 44px; align-items: center; gap: 8px; font: italic 700 22px "STIX Two Text", serif; }
.ex10-sl input { width: 100%; accent-color: var(--blue); }
.ex10-sl b { font: 800 19px var(--body); text-align: right; font-style: normal; }
.ex10-help { font-size: 14px; color: var(--muted); line-height: 1.4; }
#student .explorer-host { height: auto !important; padding: 16px; border: 2px solid var(--ink); }
#student .ex10 { align-items: flex-start; }
#student .ex10-g { min-height: 0; aspect-ratio: 1; max-width: 640px; }
#student .ex10 .ctl { width: 360px; }
#student .explorer-host + ol { background: #fff; border: 2px solid var(--ink); border-radius: 12px; padding: 14px 18px 14px 44px; font-size: 18px; line-height: 1.5; margin-top: 14px; }
#student .explorer-host + ol::before { content: "Think about"; display: block; margin-left: -26px; font: 800 16px var(--body); color: var(--coral); }
@media (max-width: 860px) { #student .ex10 { flex-direction: column; align-items: stretch; } #student .ex10-g { width: 100%; max-width: none; } #student .ex10 .ctl { width: 100%; } }
.ext-row { display: flex; gap: 18px; align-items: flex-start; flex-wrap: wrap; }
.ext-g { width: 320px; flex: none; background: #fff; border-radius: 12px; padding: 6px; }
.ext-big .ext-g { width: 420px; }
.ext-row .part { display: flex; align-items: center; gap: 10px; }
.ext-row .part label { width: auto; margin: 0; }
.ext-row .part input { flex: 1; width: auto; font: 400 22px var(--body); }
.ext-big .ext-q { font-size: 28px; } .ext-big .ext-row .part input { font-size: 26px; }
`; document.head.appendChild(st); })();

// ---------- explorer: drag the line, use sliders or type an equation; six self-checking challenges ----------
function mountExplorer(host) {
  const N = L10.num, EQ = L10.eq, R = 5, PAD = 26;
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  // challenges: text, test(m, c), optional targets drawn on the grid
  const CH = [
    { t: "Make the line y = 3x − 1.", ok: (m, c) => close(m, 3) && close(c, -1) },
    { t: "Make a line parallel to y = 3x − 1 that crosses the y-axis at (0, 2).", ok: (m, c) => close(m, 3) && close(c, 2), ghost: { m: 3, c: -1 } },
    { t: "Make any line that goes down and crosses the y-axis at (0, −3).", ok: (m, c) => m < 0 && close(c, -3) },
    { t: "Make the line that passes through (0, 1) and (2, 2), marked with red crosses.", ok: (m, c) => close(m, 0.5) && close(c, 1), targets: [[0, 1], [2, 2]] },
    { t: "Make the line that passes through (2, 1) and (4, −3), marked with red crosses.", ok: (m, c) => close(m, -2) && close(c, 5), targets: [[2, 1], [4, -3]] },
    { t: "Mystery line: write its equation on paper first, then match the dashed line.", mystery: true },
  ];
  const inStudent = !!host.closest("#student");
  const S = inStudent && typeof state === "object" ? (state.explore || (state.explore = { done: [] })) : { done: [] };
  const persist = () => { if (inStudent && typeof save === "function") save(); };
  let m = 1, c = 1, cur = Math.max(0, CH.findIndex((_, i) => !S.done.includes(i))), mystery = null, revealed = false, drag = null, pend = 0;
  if (S.done.length >= CH.length) cur = CH.length - 1;
  host.innerHTML = `<div class="explorer ex10">
    <div class="stagebox ex10-g" data-g></div>
    <div class="ctl">
      <div class="ex10-eq" data-eq></div>
      <div class="ex10-card" data-card></div>
      <div class="ex10-pills" data-pills></div>
      <div class="row"><input type="text" data-type placeholder="Type an equation, e.g. y = −2x + 3" aria-label="Type an equation"><button data-act="draw">Draw</button></div>
      <div class="err" data-err></div>
      <label class="ex10-sl"><span>m</span><input type="range" min="-4" max="4" step="0.5" data-m aria-label="Gradient m"><b data-mv></b></label>
      <label class="ex10-sl"><span>c</span><input type="range" min="-5" max="5" step="1" data-c aria-label="y-intercept c"><b data-cv></b></label>
      <div class="ex10-help">Drag the <b style="color:var(--blue)">blue dot</b> to move c. Drag the <b style="color:var(--coral)">red dot</b> to change the gradient.</div>
    </div></div>`;
  const $ = (q) => host.querySelector(q), gEl = $("[data-g]"), mI = $("[data-m]"), cI = $("[data-c]"), err = $("[data-err]");
  let px = 300;
  // the red handle sits 2 across if it fits on the grid, otherwise 1 across
  const handle = () => { const run = Math.abs(c + 2 * m) <= R ? 2 : 1; return { x: run, y: c + m * run, run }; };
  const toSvg = (x, y) => { const iw = px - 2 * PAD; return [PAD + ((x + R) / (2 * R)) * iw, px - PAD - ((y + R) / (2 * R)) * iw]; };
  const fromClient = (e) => { const r = gEl.querySelector("svg").getBoundingClientRect(), k = px / r.width, iw = px - 2 * PAD; return [((e.clientX - r.left) * k - PAD) / iw * 2 * R - R, R - ((e.clientY - r.top) * k - PAD) / iw * 2 * R]; };
  function newMystery() { const ms = [-3, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 3]; let a, b; do { a = ms[Math.floor(Math.random() * ms.length)]; b = Math.floor(Math.random() * 9) - 4; } while ((mystery && close(a, mystery.m) && b === mystery.c) || (close(a, m) && b === c)); mystery = { m: a, c: b }; revealed = false; }
  function done(i) { return S.done.includes(i); }
  function check() {
    const ch = CH[cur], hit = ch.mystery ? mystery && close(m, mystery.m) && close(c, mystery.c) : ch.ok(m, c);
    if (hit && !done(cur)) { S.done.push(cur); persist(); }
    return hit;
  }
  function draw() {
    const box = gEl.getBoundingClientRect();
    px = Math.max(240, Math.floor(Math.min(box.width, box.height || 9e9) - 8));
    mI.value = Math.max(-4, Math.min(4, m)); cI.value = Math.max(-5, Math.min(5, c));
    $("[data-mv]").textContent = N(m); $("[data-cv]").textContent = N(c);
    $("[data-eq]").innerHTML = tex(EQ(m, c));
    const ch = CH[cur], h = handle(), spec = { lines: [], pts: [], tris: [] };
    if (ch.ghost) spec.lines.push({ m: ch.ghost.m, c: ch.ghost.c, color: "accent2", width: 2.4, dash: true });
    if (ch.mystery && mystery) spec.lines.push({ m: mystery.m, c: mystery.c, color: "accent2", width: 3, dash: true });
    spec.lines.push({ m, c, width: 3.6 });
    if (Math.abs(h.y) <= R && !close(m, 0)) spec.tris.push({ x1: 0, y1: c, x2: h.run, y2: h.y, runL: `run ${h.run}`, riseL: `rise ${N(h.y - c)}`, short: true });
    let svg = graph(spec, px);
    // drag handles and target crosses, drawn on top at a size fingers can grab
    let extra = "";
    for (const [tx, ty] of ch.targets || []) { const [X, Y] = toSvg(tx, ty), s = px / 60; extra += `<path d="M${X - s} ${Y - s}L${X + s} ${Y + s}M${X - s} ${Y + s}L${X + s} ${Y - s}" stroke="#E5484D" stroke-width="${px / 110}" stroke-linecap="round"/>`; }
    const dot = (x, y, col, label) => { const [X, Y] = toSvg(x, y), r = px / 34; return `<circle cx="${X}" cy="${Y}" r="${r * 1.9}" fill="${col}" fill-opacity=".16"/><circle cx="${X}" cy="${Y}" r="${r}" fill="${col}" stroke="#fff" stroke-width="2.5"/>${label ? `<text x="${X - r * 1.6}" y="${Y - r * 1.4}" text-anchor="end" font-size="${px / 26}" font-weight="800" fill="${col}" stroke="#fff" stroke-width="3" paint-order="stroke">${label}</text>` : ""}`; };
    if (Math.abs(c) <= R) extra += dot(0, c, "#3A6FE0", `(0, ${N(c)})`);
    if (Math.abs(h.y) <= R) extra += dot(h.x, h.y, "#E5484D", "");
    gEl.innerHTML = svg.replace(/<\/svg>$/, extra + "</svg>");
    // challenge card
    const hit = check(), card = $("[data-card]");
    card.className = "ex10-card" + (hit ? " hit" : "");
    let body = `<div class="ex10-k">Challenge ${cur + 1} of ${CH.length}${done(cur) && !hit ? " · done ✓" : ""}</div><div class="ex10-t">${tex(ch.t)}</div>`;
    if (ch.mystery) body += `<div class="row">${mystery ? `<button data-act="mystery">New mystery line</button>${revealed ? `<span class="ex10-rev">${tex(EQ(mystery.m, mystery.c))}</span>` : `<button data-act="reveal">Reveal</button>`}` : `<button data-act="mystery" class="primary">Show a mystery line</button>`}</div>`;
    if (hit) body += `<div class="ex10-yes">✓ Correct${cur < CH.length - 1 ? `<button data-act="next" class="primary">Next challenge →</button>` : ch.mystery ? "" : ""}</div>`;
    card.innerHTML = body;
    $("[data-pills]").innerHTML = CH.map((_, i) => `<button data-pill="${i}" class="${i === cur ? "on" : ""} ${done(i) ? "ok" : ""}" aria-label="Challenge ${i + 1}${done(i) ? ", done" : ""}">${done(i) ? "✓" : i + 1}</button>`).join("") + `<span class="ex10-count">${S.done.length} of ${CH.length} done</span>`;
  }
  const redraw = () => { cancelAnimationFrame(pend); pend = requestAnimationFrame(draw); };
  mI.oninput = () => { m = +mI.value; err.textContent = ""; redraw(); };
  cI.oninput = () => { c = +cI.value; err.textContent = ""; redraw(); };
  const typed = () => {
    const t = $("[data-type]").value.trim(); if (!t) return;
    const r = parseLine(/=/.test(t) ? t : "y = " + t);
    if (r.error) { err.textContent = r.error; return; }
    if (Math.abs(r.B) < 1e-12) { err.textContent = "That's a vertical line. Write it as y = mx + c."; return; }
    const nm = -r.A / r.B, nc = r.C / r.B;
    if (Math.abs(nm) > 6 || Math.abs(nc) > 5) { err.textContent = "Keep c between −5 and 5 and the gradient between −6 and 6, so the line fits the grid."; return; }
    m = +nm.toFixed(4); c = +nc.toFixed(4); err.textContent = ""; draw();
  };
  $("[data-type]").addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") typed(); });
  // dragging: pick the nearer handle, snap to whole grid numbers
  gEl.addEventListener("pointerdown", (e) => {
    if (!gEl.querySelector("svg")) return;
    const [x, y] = fromClient(e), h = handle(), dC = Math.hypot(x, y - c), dH = Math.hypot(x - h.x, y - h.y), grab = 1.1;
    drag = dH < grab && dH <= dC ? "m" : dC < grab ? "c" : null;
    if (!drag) return;
    e.preventDefault(); gEl.setPointerCapture(e.pointerId); gEl.classList.add("dragging");
  });
  gEl.addEventListener("pointermove", (e) => {
    if (!gEl.querySelector("svg")) return;
    const [x, y] = fromClient(e);
    if (!drag) { const h = handle(); gEl.style.cursor = Math.hypot(x, y - c) < 1.1 || Math.hypot(x - h.x, y - h.y) < 1.1 ? "grab" : "default"; return; }
    const sy = Math.max(-R, Math.min(R, Math.round(y)));
    if (drag === "c") { if (sy !== c) { const h = handle(), rise = h.y - c; c = sy; if (Math.abs(c + m * h.run) > R) { /* keep the gradient; the handle moves */ } redraw(); } }
    else { const run = handle().run, nm = Math.max(-4, Math.min(4, (sy - c) / run)); if (!close(nm, m)) { m = nm; redraw(); } }
    err.textContent = "";
  });
  const end = () => { drag = null; gEl.classList.remove("dragging"); };
  gEl.addEventListener("pointerup", end); gEl.addEventListener("pointercancel", end);
  host.addEventListener("click", (e) => {
    e.stopPropagation();
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.pill) { cur = +b.dataset.pill; if (CH[cur].mystery && !mystery) newMystery(); }
    const a = b.dataset.act;
    if (a === "draw") typed();
    if (a === "next") { cur = Math.min(CH.length - 1, cur + 1); const nx = CH.findIndex((_, i) => i > cur - 1 && !done(i)); if (nx >= 0) cur = nx; if (CH[cur].mystery && !mystery) newMystery(); }
    if (a === "mystery") newMystery();
    if (a === "reveal") revealed = true;
    draw();
  });
  ["pointerdown", "keydown", "wheel"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation()));
  if (CH[cur].mystery) newMystery();
  if (window.ResizeObserver) new ResizeObserver(redraw).observe(gEl);
  requestAnimationFrame(draw);
}


// ---------- key words: animated visualisations (key is the word in lower case) ----------
const KWVIZ = {
  gradient: (t) => {
    const ms = [0.5, 1, 2, 3, -1, -2, 0.5], seg = (t / 2.2) % (ms.length - 1), i = Math.floor(seg), u = ease(Math.min(1, (seg - i) * 1.6));
    const m = ms[i] + (ms[i + 1] - ms[i]) * u;
    return { spec: { lines: [{ m, c: 0, width: 3.4 }], tris: [{ x1: 0, y1: 0, x2: 2, y2: 2 * m, short: true, runL: "run 2", riseL: `rise ${f1(2 * m)}` }], pts: [{ x: 0, y: 0 }, { x: 2, y: 2 * m }] },
      cap: `Gradient = rise ÷ run = ${f1(2 * m)} ÷ 2 = <b>${f1(m)}</b><br><span class="muted">In ${tex("y = mx + c")} the gradient is ${tex("m")}. Going downhill, it's negative.</span>` };
  },
  "y-intercept": (t) => {
    const c = Math.round(3.4 * Math.sin(t * 0.9) * 2) / 2;
    return { spec: { lines: [{ m: 2, c, width: 3.4 }], pts: [{ x: 0, y: c, color: "accent3", label: `(0, ${f1(c)})`, dx: 0.15 }] },
      cap: `${tex(L10.eq(2, c))}<br>The line crosses the y-axis at <b>(0, ${f1(c)})</b>.<br><span class="muted">Change c and the line slides up or down; the gradient stays the same.</span>` };
  },
  coefficient: (t) => {
    const E = [[3, 2, "y = 3x + 2"], [-4, 5, "y = 5 − 4x"], [-1, 1, "y = −x + 1"], [0.5, -3, "y = ½x − 3"]], k = Math.floor(t / 2.6) % E.length, [m, c, s] = E[k];
    return { spec: { lines: [{ m, c, width: 3.4 }] },
      cap: `${tex(s)}<br>The coefficient of x is <b>${L10.num(m)}</b>${m === -1 ? " (−x means −1x)" : m === 1 ? " (x means 1x)" : ""}.<br><span class="muted">It's the gradient, wherever the x-term sits, sign included.</span>` };
  },
  "linear equation": (t) => {
    const xs = [-2, -1, 0, 1, 2, 3], k = Math.min(xs.length, Math.floor((t % 9) / 1)), shown = xs.slice(0, k);
    const spec = { lines: k >= xs.length ? [{ m: 2, c: -1, width: 3.4 }] : [], pts: shown.map((x) => ({ x, y: 2 * x - 1, color: "accent3" })) };
    return { spec, cap: k < xs.length ? `Points that fit ${tex("y = 2x − 1")}: ${shown.map((x) => L10.pt(x, 2 * x - 1)).join(", ") || "…"}` : `Every point fits ${tex("y = 2x − 1")}, so together they make a <b>straight line</b>.<br><span class="muted">That's what makes an equation linear.</span>` };
  },
  plot: (t) => {
    const P = [[3, 2], [-2, 4], [4, -3], [-3, -2]], k = Math.floor(t / 3) % P.length, u = (t % 3) / 3, [x, y] = P[k];
    const ax = Math.min(1, u * 2.4), ay = Math.max(0, Math.min(1, (u - 0.42) * 2.4)), cx = x * ease(ax), cy = y * ease(ay);
    const segs = [{ x1: 0, y1: 0, x2: cx, y2: 0, dash: true, color: "accent3" }]; if (ay > 0) segs.push({ x1: x, y1: 0, x2: x, y2: cy, dash: true, color: "accent3" });
    return { spec: { lines: [], segs, pts: [{ x: cx, y: cy, color: "accent1", label: ay >= 1 ? L10.pt(x, y) : "", dx: 0.15 }] },
      cap: `Plot ${tex(L10.pt(x, y))}: <b>${Math.abs(x)} ${x > 0 ? "right" : "left"}</b>, then <b>${Math.abs(y)} ${y > 0 ? "up" : "down"}</b>.<br><span class="muted">Across first, then up or down.</span>` };
  },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // c slides the line up and down, then m turns it about (0, c)
  intercept: (t) => {
    const T = t % 14;
    if (T < 6.5) {
      // c steps between whole numbers: glide, then rest so the label can be read
      const CS = [1, 3, -2, 0, 1], seg = Math.min(CS.length - 1.001, T / 1.6), i = Math.floor(seg), u = ease(Math.min(1, (seg - i) * 2)), c = CS[i] + (CS[i + 1] - CS[i]) * u, rest = u >= 1 ? CS[i + 1] : null;
      return { spec: { lines: [{ m: 2, c, width: 3.6 }], pts: [{ x: 0, y: c, color: "accent3", label: rest === null ? "" : `(0, ${f1(rest)})`, dx: 0.15 }] }, step: "Change c",
        cap: `${tex(L10.eq(2, rest === null ? Math.round(c) : rest))}<br><span class="muted">c slides the line up and down. It's where the line crosses the y-axis.</span>` };
    }
    const ms = [2, 3, 1, 0.5, -1, -2, 2], seg = Math.min(ms.length - 1.001, (T - 6.5) / 1.1), i = Math.floor(seg), u = ease(Math.min(1, (seg - i) * 1.5)), m = ms[i] + (ms[i + 1] - ms[i]) * u, mr = u >= 1 ? ms[i + 1] : ms[i];
    return { spec: { lines: [{ m, c: 1, width: 3.6 }], pts: [{ x: 0, y: 1, color: "accent3", label: "(0, 1)", left: true }], tris: [{ x1: 0, y1: 1, x2: 1, y2: 1 + m, runL: "1", riseL: u >= 1 ? f1(m) : "", short: true }] }, step: "Change m",
      cap: `${tex(L10.eq(mr, 1))}<br><span class="muted">m changes the steepness: 1 across, m up. Every line still crosses at (0, 1).</span>` };
  },
  // plot c, step with m, join with a ruler; two examples
  draw: (t) => {
    const EX = [[2, -1], [-0.5, 3]], k = Math.floor(t / 9) % 2, [m, c] = EX[k], T = t % 9, run = Math.abs(m) < 1 ? 2 : 1;
    const steps = Math.max(0, Math.min(3, Math.floor((T - 1.5) / 1.3) + 1)), pts = [{ x: 0, y: c, color: "accent3", label: `(0, ${f1(c)})`, left: true }], tris = [];
    for (let s = 1; s <= steps; s++) { const x0 = (s - 1) * run, x1 = s * run; if (Math.abs(m * x1 + c) > 5) break; tris.push({ x1: x0, y1: m * x0 + c, x2: x1, y2: m * x1 + c, runL: String(run), riseL: f1(m * run), short: true }); pts.push({ x: x1, y: m * x1 + c }); }
    const ruler = T > 6;
    const spec = { lines: ruler ? [{ m, c, width: 3.6 }] : [], pts, tris };
    const step = T < 1.5 ? "1 · Plot c" : !ruler ? "2 · Step with m" : "3 · Join with a ruler";
    const cap = T < 1.5 ? `${tex(L10.eq(m, c))}<br>Start at the y-intercept, <b>(0, ${f1(c)})</b>.`
      : !ruler ? `Gradient ${tex(L10.num(m))}: go <b>${run} across, ${Math.abs(m * run)} ${m > 0 ? "up" : "down"}</b>. Plot, then repeat.`
      : `Join the points with a ruler, right across the grid.<br><span class="muted">No table of values needed.</span>`;
    return { spec, step, cap };
  },
};


// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    const two = (A, B) => (R() < 0.5 ? [[A, B], 0] : [[B, A], 1]);
    const mc = (k, c) => [N4(k, "m"), N4(c, "c")];
    const mcA = (kt, c) => `m = ${kt}, c = ${NEG4(c)}`;
    const coordsOn = (k, c, d = 1) => ({ t: "coords", rule: `y = ${k / d}x + ${c}`, min: 3, label: "Points" });
    const G = {
      // part 1: the gradient and y-intercept
      "0-green-0": () => { const k = int(2, 9), c = nz(-9, 9); return { q: `${ALG4(k, c)}. Write the gradient m and the y-intercept c.`, a: mcA(k, c), parts: mc(k, c) }; },
      "0-green-1": () => { const k = -int(2, 9), c = nz(-9, 9); return { q: `${ALG4(k, c)}. The sign belongs to the number. Write m and c.`, a: mcA(NEG4(k), c), parts: mc(k, c) }; },
      "0-green-2": () => { const k = nz(-6, 7), c = nz(-9, 9); return { q: `${ALG4(k, c)}. Where does the line cross the y-axis?`, a: XY4(0, c), parts: [PT4(0, c)] }; },
      "0-green-3": () => { const k = int(2, 9), c = nz(-9, 9); return { q: `Write the equation of the line with gradient ${k} and y-intercept ${NEG4(c)}.`, a: ALG4(k, c), parts: [{ t: "eq", v: EQV4(k, c), label: "Equation" }] }; },
      "0-green-4": () => { const a = int(1, 9), b = int(2, 9); if (a === b) return null; const [O, v] = two(ALG4(b, a), ALG4(a, b)); return { q: `Which line crosses the y-axis at ${XY4(0, a)}: ${O[0]} or ${O[1]}?`, a: ALG4(b, a), parts: [CH4(O, v, "Line")] }; },
      "0-yellow-0": () => { const k = int(1, 6), c = int(2, 12); return { q: `Write the gradient and y-intercept of ${REV4(-k, c)}.`, a: mcA(NEG4(-k), c), parts: mc(-k, c) }; },
      "0-yellow-1": () => { const [n, d] = pick([[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [1, 2], [-1, 2], [1, 3], [-1, 3], [3, 2]]), c = int(-3, 3), k = n / d, X = [0, d * pick([1, 2])]; if (X.some((x) => Math.abs(k * x + c) > 6)) return null;
        return { q: "Write the gradient and y-intercept of the line on the grid.", a: mcA(FR4(n, d), c), parts: mc(k, c), graph: { ...GRID4(), lines: [{ m: k, c, color: "accent3" }], pts: X.map((x) => DOT4(x, k * x + c, { label: false })) } }; },
      "0-yellow-2": () => { const k = -int(1, 8), c = nz(-9, 9); return { q: `Write the equation of the line with gradient ${NEG4(k)} and y-intercept ${NEG4(c)}.`, a: ALG4(k, c), parts: [{ t: "eq", v: EQV4(k, c), label: "Equation" }] }; },
      "0-yellow-3": () => { const [n, d] = pick([[2, 1], [3, 1], [4, 1], [5, 1], [1, 2], [1, 3], [3, 4]]), c = nz(-9, 9); return { q: `Write the gradient and y-intercept of ${REV4(n, c, d)}.`, a: mcA(FR4(n, d), c), parts: mc(n / d, c) }; },
      "0-yellow-4": () => { const a = int(1, 9), b = int(1, 9); if (a === b) return null; const [O, v] = two(ALG4(a, b), ALG4(b, a)); return { q: `Which has the bigger y-intercept: ${O[0]} or ${O[1]}?`, a: b > a ? ALG4(a, b) : ALG4(b, a), parts: [CH4(O, O.indexOf(b > a ? ALG4(a, b) : ALG4(b, a)), "Line")] }; },
      "0-red-0": () => { const k = nz(-5, 6), c = nz(-8, 8), kind = pick([0, 0, 1, 2]), k2 = kind === 1 ? k + pick([1, -1]) || 2 : k, c2 = kind === 2 ? c + pick([1, -1, 2]) : c; return { q: `Are ${REV4(k, c)} and ${ALG4(k2, c2)} the same line?`, a: kind ? `No: ${kind === 1 ? `gradients ${NEG4(k)} and ${NEG4(k2)}` : `y-intercepts ${NEG4(c)} and ${NEG4(c2)}`}` : `Yes: m = ${NEG4(k)} and c = ${NEG4(c)} for both`, parts: [YN4(!kind, "Same line?")] }; },
      "0-red-1": () => { const k1 = nz(-6, 6), c1 = nz(-8, 8), k2 = nz(-6, 6), c2 = int(2, 9); if (k1 === k2) return null; return { q: `Line L has the same y-intercept as ${ALG4(k1, c1)} and the same gradient as ${REV4(k2, c2)}. Write the equation of L.`, a: ALG4(k2, c1), parts: [{ t: "eq", v: EQV4(k2, c1), label: "Equation" }] }; },
      "0-red-2": () => { const k = nz(-4, 5), c = nz(-6, 6), n = int(2, 4); return { q: `${ALG4(k, c)} crosses the y-axis at ${XY4(0, c)}. Use the gradient to find y when x = ${n}.`, a: NEG4(k * n + c), parts: [N4(k * n + c, "y")] }; },
      "0-red-3": () => { const k = nz(-6, 6), c = nz(-8, 8); let c2; do c2 = nz(-8, 8); while (c2 === c); return { q: `Write the equation of the line parallel to ${ALG4(k, c)} with y-intercept ${NEG4(c2)}.`, a: ALG4(k, c2), parts: [{ t: "eq", v: EQV4(k, c2), label: "Equation" }] }; },
      "0-red-4": () => { const m = nz(-5, 5), c = nz(-6, 6), x = int(1, 4), y = m * x + c; return { q: `A line has y-intercept ${NEG4(c)} and goes through ${XY4(x, y)}. Find its gradient.`, a: NEG4(m), parts: [N4(m, "Gradient")] }; },
      // part 2: drawing a line
      "1-green-0": () => { const k = nz(-5, 5), c = nz(-6, 6); return { q: `${ALG4(k, c)}. Where does the line cross the y-axis?`, a: XY4(0, c), parts: [PT4(0, c)] }; },
      "1-green-1": () => { const k = int(1, 4), c = int(-5, 2); return { q: `${ALG4(k, c)}. Start at ${XY4(0, c)}. Go 1 across and ${k} up. Which point do you reach?`, a: XY4(1, k + c), parts: [PT4(1, k + c)] }; },
      "1-green-2": () => { const k = int(1, 4), c = int(-1, 5); return { q: `${ALG4(-k, c)}. Start at ${XY4(0, c)}. Go 1 across and ${k} down. Which point do you reach?`, a: XY4(1, c - k), parts: [PT4(1, c - k)] }; },
      "1-green-3": () => { const k = nz(-5, 6), c = nz(-6, 6), x = int(1, 3); return { q: `${ALG4(k, c)}. Find y when x = ${x}.`, a: NEG4(k * x + c), parts: [N4(k * x + c, "y")] }; },
      "1-green-4": () => { const k = nz(-3, 3), c = nz(-4, 4), x = pick([1, 2, -1]); return { q: `Draw ${ALG4(k, c)}. Write the point on it where x = ${NEG4(x)}.`, a: XY4(x, k * x + c), parts: [PT4(x, k * x + c)] }; },
      "1-yellow-0": () => { const k = int(1, 3), c = int(-4, 2); return { q: `Draw ${ALG4(k, c)}. Write three points you plotted.`, a: `e.g. ${XY4(0, c)}, ${XY4(1, k + c)}, ${XY4(2, 2 * k + c)}`, parts: [coordsOn(k, c)] }; },
      "1-yellow-1": () => { const k = -int(1, 3), c = int(-1, 4); return { q: `Draw ${ALG4(k, c)}. Write three points you plotted.`, a: `e.g. ${XY4(0, c)}, ${XY4(1, k + c)}, ${XY4(2, 2 * k + c)}`, parts: [coordsOn(k, c)] }; },
      "1-yellow-2": () => { const [n, d] = pick([[1, 2], [-1, 2], [1, 3], [-1, 3], [3, 2], [-3, 2], [2, 3]]), c = int(-3, 3); return { q: `Draw ${ALG4(n, c, d)}. Write three points you plotted.`, a: `e.g. ${XY4(0, c)}, ${XY4(d, n + c)}, ${XY4(-d, c - n)}`, parts: [coordsOn(n, c, d)] }; },
      "1-yellow-3": () => { const k = nz(-3, 3), c = nz(-4, 4), x = pick([1, 2]), P = [0, c], Q = [x, k * x + c], W = [x, c - k * x]; const [O, v] = two(`${XY4(...P)} and ${XY4(...Q)}`, `${XY4(...P)} and ${XY4(...W)}`); return { q: `Which pair of points is on ${ALG4(k, c)}: ${O[0]}, or ${O[1]}?`, a: `${XY4(...P)} and ${XY4(...Q)}`, parts: [CH4(O, v, "Points")] }; },
      "1-yellow-4": () => { const a = pick([1, 2, 3, 4]), b = nz(-3, 3), c = nz(-5, 5); if (Math.abs(b) === a && a > 1) return null; return { q: `A line starts at ${XY4(0, c)} and goes ${a} across and ${Math.abs(b)} ${b > 0 ? "up" : "down"} each step. Write its gradient and y-intercept.`, a: mcA(FR4(b, a), c), parts: mc(b / a, c) }; },
      "1-red-0": () => { const k = pick([2, 3, 4]), c = int(1, 4); return { q: `Sam was asked to draw ${ALG4(-1, c, k)}. Sam's line goes through ${XY4(0, c)} and ${XY4(1, c - k)}. What gradient did Sam use?`, a: `${NEG4(-k)}: for ${FR4(-1, k)} go ${k} across and 1 down, to ${XY4(k, c - 1)}`, parts: [N4(-k, "Gradient")] }; },
      "1-red-1": () => { const k = nz(-4, 5), c = nz(-8, 9), x = int(1, 4), yes = R() < 0.5, y = k * x + c + (yes ? 0 : pick([1, -1, 2])); return { q: `Without drawing, does ${ALG4(k, c)} pass through ${XY4(x, y)}?`, a: `${yes ? "Yes" : "No"}: ${SUBW4(k, c, x)} = ${NEG4(k * x + c)}`, parts: [YN4(yes, "Passes through it?")] }; },
      "1-red-2": () => { const a = nz(-4, 4), c = nz(-5, 5); let b; do b = nz(-4, 4); while (b === a); return { q: `The lines ${ALG4(a, c)} and ${ALG4(b, c)} are drawn on the same grid. Where do they meet?`, a: `${XY4(0, c)}: they have the same y-intercept`, parts: [PT4(0, c)] }; },
      "1-red-3": () => { const [n, d] = pick([[2, 3], [-2, 3], [3, 4], [-3, 4], [1, 2], [-1, 3], [3, 2]]), c = int(-2, 3); return { q: `Draw ${ALG4(n, c, d)}. Write the point on it where x = ${d}.`, a: XY4(d, n + c), parts: [PT4(d, n + c)] }; },
      "1-red-4": () => { const m = nz(-4, 4), a = nz(-4, 4), c = -m * a; if (!c || Math.abs(c) > 9) return null; return { q: `The line y = mx ${c > 0 ? "+ " + c : "− " + -c} crosses the x-axis at ${XY4(a, 0)}. Find m.`, a: NEG4(m), parts: [N4(m, "m")] }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "m multiplies x; c is the number on its own.", look: [/gradient/] }, "0-green-1": { how: 0, t: "Keep the signs with the numbers.", look: [/Write m and c/] },
    "0-green-2": { how: 0, t: "On the y-axis, x = 0: the line crosses at (0, c).", look: [/y-axis/] }, "0-green-3": { how: 0, t: "y = mx + c: put m in front of x and add c.", look: [/equation/] },
    "0-green-4": { how: 0, t: "The y-intercept is the number on its own.", look: [/y-axis/] },
    "0-yellow-0": { how: 1, t: "Find the x-term wherever it is: its coefficient is m.", look: [/gradient/] }, "0-yellow-1": { how: 2, t: "c: where it crosses the y-axis. m: change in y ÷ change in x.", look: [/grid/] },
    "0-yellow-2": { how: 0, t: "y = mx + c, with the negative gradient in front of x.", look: [/equation/] }, "0-yellow-3": { how: 1, t: "The x-term comes second here. Its coefficient is m.", look: [/gradient/] },
    "0-yellow-4": { how: 0, t: "Compare the numbers on their own, not the coefficients of x.", look: [/y-intercept/] },
    "0-red-0": { how: 1, t: "Find m and c for each. The order of the terms doesn't matter.", look: [/same line/] }, "0-red-1": { how: 1, t: "c from the first line, m from the second.", look: [/equation/] },
    "0-red-2": { how: 0, t: "Start at (0, c) and step with the gradient.", look: [/Find y/] }, "0-red-3": { how: 0, t: "Parallel: the same m.", look: [/equation/] },
    "0-red-4": { how: 2, t: "From (0, c) to the point: change in y ÷ change in x.", look: [/gradient/] },
    "1-green-0": { how: 0, t: "The line crosses the y-axis at (0, c).", look: [/y-axis/] }, "1-green-1": { how: 0, t: "Add 1 to x and the gradient to y.", look: [/point/] },
    "1-green-2": { how: 1, t: "1 across, then down by the gradient.", look: [/point/] }, "1-green-3": { how: 0, t: "Substitute x into the equation.", look: [/Find y/] },
    "1-green-4": { how: 0, t: "Start at (0, c), then step with the gradient, or substitute x.", look: [/point/] },
    "1-yellow-0": { how: 0, t: "(0, c) first, then 1 across and m up each time.", look: [/points/] }, "1-yellow-1": { how: 1, t: "(0, c) first, then 1 across and down each time.", look: [/points/] },
    "1-yellow-2": { how: 2, t: "The bottom of the fraction is how far across; the top is how far up or down.", look: [/points/] }, "1-yellow-3": { how: 1, t: "Check the second point in each pair by substituting.", look: [/points/] },
    "1-yellow-4": { how: 2, t: "m = up ÷ across; c is where it starts on the y-axis.", look: [/gradient/] },
    "1-red-0": { how: 2, t: "Sam went 1 across. How far down?", look: [/gradient/] }, "1-red-1": { how: 0, t: "Substitute x and compare with y.", look: [/pass through/] },
    "1-red-2": { how: 0, t: "Both lines have the same c.", look: [/meet/] }, "1-red-3": { how: 2, t: "Start at (0, c). The fraction tells you how far across and how far up or down.", look: [/point/] },
    "1-red-4": { how: 1, t: "The line drops from (0, c) to the x-axis: change in y ÷ change in x.", look: [/Find m/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "y = mx + c", intro: "A new question every time. Pick your level.", visLabel: "Show the line",
  note: "Easy: the gradient from an equation in any order. Medium: the y-intercept from two points. Hard: the y-intercept from a fraction gradient and a point.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; }, pick = (a) => a[Math.floor(R() * a.length)];
    if (level === "easy") { const k = nz(-9, 9), c = nz(-9, 9), rev = R() < 0.5 && c > 0, e = rev ? REV4(k, c) : ALG4(k, c); return { q: `What is the gradient of ${e}?`, ans: k, work: `The x-term is ${MXF4(k)}: the gradient is ${NEG4(k)}.`, spec: LINEG(k, c, [[0, c]], { fit: true }) }; }
    if (level === "medium") { const m = nz(-4, 4), c = nz(-8, 8), x1 = int(1, 3), x2 = x1 + int(1, 3), P = [x1, m * x1 + c], Q = [x2, m * x2 + c]; if ([P, Q].some((p) => Math.abs(p[1]) > 20)) return this.make(level);
      return { q: `A line goes through ${XY4(...P)} and ${XY4(...Q)}. What is its y-intercept?`, ans: c, work: `Gradient ${NEG4(Q[1] - P[1])} ÷ ${x2 - x1} = ${NEG4(m)}. Back ${x1} from x = ${x1}: c = ${NEG4(P[1])} ${m > 0 ? "−" : "+"} ${Math.abs(m) * x1} = ${NEG4(c)}.`, spec: LINEG(m, c, [P, Q, [0, c]], { fit: true }) }; }
    const [n, d] = pick([[1, 2], [-1, 2], [1, 3], [-2, 3], [3, 4], [-3, 2]]), c = nz(-6, 6), t = int(1, 2), x = d * t, y = n * t + c;
    return { q: `A line has gradient ${FR4(n, d)} and goes through ${XY4(x, y)}. What is its y-intercept?`, ans: c, work: `Go back ${x} across to x = 0: y changes by ${FR4(n, d)} × ${x} = ${NEG4(n * t)}, so c = ${NEG4(y)} ${n > 0 ? "−" : "+"} ${Math.abs(n * t)} = ${NEG4(c)}.`, spec: LINEG(n / d, c, [[x, y], [0, c]], { fit: true }) };
  },
});

const GRAPHQ = { "0-yellow": 1 };
const PRACTICE_VIS = { title: "practice graphs", sub: "Bronze 3 and Silver 2 use these grids.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }, { label: "Silver 2", spec: L.tiered.silver[1][3].graph }] };

// ---------- game: Laser Line ----------
const GAME = { title: "Laser Line", intro: "Type the equation y = mx + c and the laser fires along your line. Hit the crystals, blast the asteroids before they reach the robot, then clear the stars. Accuracy matters most. Your personal best is saved on this device.", mount: (host) => mountLaser(host) };

// ---------- Build it up (Part 1): find c, then run, then rise ... until students find y = mx + c on their own ----------
const BUILDUP = (() => {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = (a) => a[Math.floor(Math.random() * a.length)];
  const n = (v) => L10.num(v);
  const latt = (m, c) => { const out = []; for (let x = -5; x <= 5; x++) { const y = m * x + c; if (Math.abs(y - Math.round(y)) < 1e-9 && Math.abs(y) <= 5) out.push({ x, y: Math.round(y) }); } return out; };
  function line(ms, cs = [-4, -3, -2, -1, 1, 2, 3, 4]) { for (let t = 0; t < 500; t++) { const m = pick(ms), c = pick(cs), L = latt(m, c); if (L.length >= 3) return { m, c, L }; } return { m: 1, c: 1, L: latt(1, 1) }; }
  // a triangle between two grid points on the line, with this run
  function tri(Ln, runs) { const opts = []; for (const p of Ln.L) for (const q of Ln.L) if (runs.includes(q.x - p.x) && Math.abs(q.y - p.y) <= 6) opts.push([p, q]); return opts.length ? pick(opts) : null; }
  function lineWithTri(ms, runs) { for (let t = 0; t < 200; t++) { const Ln = line(ms), T = tri(Ln, runs); if (T) return { Ln, T }; } }
  const same = (a, b) => Math.abs(a - b) < 1e-9;

  const S = {
    c: (Ln) => ({ kind: "num", pre: "c =", ans: Ln.c, flash: "yaxis",
      label: "Find <b>c</b>: where does the line cross the <i>y</i>-axis?",
      why: (v) => same(v, -Ln.c / Ln.m) ? "That is where the line crosses the x-axis. c is where it crosses the y-axis (the vertical one)." : same(v, -Ln.c) ? "Check the sign: does it cross above 0 or below 0?" : "Follow the y-axis (the vertical one) to where the line crosses it.",
      hint: "The y-axis is the vertical axis. Put your finger where the line crosses it and read the number." }),
    tri: () => ({ kind: "tri", label: "Draw a <b>triangle</b>: click two points where the line goes exactly through a grid corner." , hint: "The dashed rings show where the line goes exactly through a corner.", flash: "lattice" }),
    run: () => ({ kind: "num", pre: "run =", ans: (x) => x.G.tri.run, flash: "run",
      label: "Find the <b>run</b>: how far <b>across</b> does the triangle go?",
      why: (v, x) => same(v, x.G.tri.rise) || same(v, -x.G.tri.rise) ? "That is the up-or-down side. The run is the side going across." : v < 0 ? "The run goes left to right, so it is positive." : "Count the squares along the side going across.",
      hint: "Count the squares along the blue side, from left to right." }),
    rise: () => ({ kind: "num", pre: "rise =", ans: (x) => x.G.tri.rise, flash: "rise", loneMinus: true,
      label: "Find the <b>rise</b>: how far <b>up or down</b> does the triangle go?",
      why: (v, x) => same(v, -x.G.tri.rise) ? "The right size, but the wrong direction: up is positive, down is negative." : same(Math.abs(v), x.G.tri.run) && x.G.tri.run !== Math.abs(x.G.tri.rise) ? "That is the side going across. The rise goes up or down." : "Count the squares along the purple side, then decide: up or down?",
      hint: "Count the squares along the purple side. If the line goes down from left to right, put a minus in front." }),
    m: () => ({ kind: "num", pre: "m =", ans: (x) => x.G.tri.rise / x.G.tri.run, loneMinus: true,
      label: "Work out the gradient: <b>m = rise ÷ run</b>.",
      why: (v, x) => { const t = x.G.tri; return same(v, t.run / t.rise) ? "Upside down: the rise goes on top, the run underneath." : same(v, -t.rise / t.run) ? "Check the sign: does the line go up or down from left to right?" : same(v, t.rise) && t.run !== 1 ? "Now divide the rise by the run." : "Divide the rise by the run. A fraction like 1/2 is fine."; },
      hint: "m = rise ÷ run. Write it as a fraction first, like 4/2, then simplify." }),
    mOnly: () => ({ kind: "num", pre: "m =", ans: (x) => x.G.tri.rise / x.G.tri.run, loneMinus: true,
      label: "Find the gradient <b>m</b> from your triangle.",
      why: (v, x) => { const t = x.G.tri; return same(v, t.run / t.rise) ? "Upside down: rise ÷ run, not run ÷ rise." : same(v, -t.rise / t.run) ? "Check the sign: up is positive, down is negative." : same(v, t.rise) || same(v, t.run) ? "You need both sides of the triangle: rise ÷ run." : "Count the rise and the run, then divide."; },
      hint: "Count the run (across) and the rise (up or down), then work out rise ÷ run." }),
    eq: (Ln) => ({ kind: "eq", pre: "y =", m: Ln.m, c: Ln.c, label: "Find <b>c</b> and <b>m</b>, then write <b>y = mx + c</b>.", hint: "Find c where it crosses the y-axis, find m with a triangle, then put them into y = mx + c." }),
  };
  const ink = (st) => ({ ...st, as: st.kind, kind: "ink" });
  const POS = [1, 2, 3], NEG = [-1, -2, -3], ALL = [1, 2, 3, -1, -2, -3], FRAC = [1, 2, 3, -1, -2, -3, 0.5, -0.5, 1 / 3, -1 / 3, 1.5, -1.5];
  const cards = [
    { title: "Find c", sub: "New: c is where the line crosses the y-axis.",
      make() { const Ln = line([1, 2, 3, -1, -2, 0.5]); return { q: "What is the y-intercept, c, of line L?", line: Ln, steps: [S.c(Ln)] }; } },
    { title: "Find the run", sub: "New: the run is how far across the triangle goes.",
      make() { const { Ln, T } = lineWithTri(POS, [2, 3, 4]); return { q: "A triangle is drawn on line L. How far across does it go?", line: Ln, tri: T, steps: [S.run()] }; } },
    { title: "Find the rise", sub: "New: the rise is how far up the triangle goes.",
      make() { const { Ln, T } = lineWithTri(POS, [1, 2, 3]); return { q: "How far up does the triangle go?", line: Ln, tri: T, steps: [S.rise()] }; } },
    { title: "When the line goes down", sub: "New: going down means the rise is negative.",
      make() { const { Ln, T } = lineWithTri(NEG, [1, 2, 3]); return { q: "Line L goes down from left to right. What is the rise of the triangle?", line: Ln, tri: T, steps: [S.rise()] }; } },
    { title: "c, then run and rise", sub: "New: you draw the triangle yourself.",
      make() { const Ln = line(ALL); return { q: "Find c. Then draw a triangle on line L and find its run and rise.", line: Ln, steps: [S.c(Ln), S.tri(), S.run(), S.rise()] }; } },
    { title: "c, run, rise, then divide", sub: "New: m = rise ÷ run.",
      make() { const Ln = line([1, 2, 3, -1, -2, -3, 0.5, -0.5]); return { q: "Find c. Then draw a triangle and work out the gradient m.", line: Ln, steps: [S.c(Ln), S.tri(), S.run(), S.rise(), S.m()] }; } },
    { title: "c, then m", sub: "New: work out the run and rise in your head.",
      remind: "<b>m = rise ÷ run</b>. The <b>run</b> is how far across the triangle goes (left to right). The <b>rise</b> is how far up (+) or down (−). Then divide: rise ÷ run.",
      make() { const Ln = line(FRAC); return { q: "Find c and the gradient m of line L.", line: Ln, steps: [S.c(Ln), S.tri(), S.mOnly()] }; } },
    { title: "The whole thing", sub: "On your own, in your own handwriting.",
      make() { const Ln = line(ALL, [-4, -3, -2, -1, 0, 1, 2, 3, 4]); return { q: "Find the equation of line L.", line: Ln, steps: [S.tri(), { kind: "page", label: "Write the run, the rise, m and the equation, then press <b>Mark my working</b>.", lines: [S.run(), S.rise(), S.m(), S.eq(Ln)] }] }; } },
  ];
  return { 0: { title: "find the equation of a line from its graph", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();
