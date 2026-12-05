// L10 The equation y = mx + c: lesson-specific interactive code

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

// ---------- similar questions for Part 1 and 2 activities (after three wrong answers, or for more practice) ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const { num: N, eq, rev, eqA, pt, lab } = L10;
  // points on y = mx + c that stay on a −5..5 grid, stepping by the run
  const gridPts = (m, c) => { const run = Math.abs(m - Math.round(m)) > 1e-9 ? (Math.abs(m * 3 - Math.round(m * 3)) < 1e-9 ? 3 : 2) : 1, out = []; for (let x = -5; x <= 5; x += run) { const y = m * x + c; if (Math.abs(y) <= 5 && Math.abs(y - Math.round(y)) < 1e-9) out.push([x, y]); } return out; };
  function make(slot, seed) {
    const r = rng(seed), pick = (a) => a[Math.floor(r() * a.length)], int = (a, b) => a + Math.floor(r() * (b - a + 1));
    const nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    const G = {
      // Part 1: gradient and y-intercept
      "0-green-0": () => { const m = int(2, 7), c = int(1, 9); return { q: `${eq(m, c)}. Write the gradient m and the y-intercept c.`, a: `m = ${m}, c = ${c}`, parts: [{ t: "num", v: m, label: "Gradient m" }, { t: "num", v: c, label: "y-intercept c" }] }; },
      "0-green-1": () => { const m = -int(2, 8), c = nz(-6, 9); return { q: `${eq(m, c)}. The sign belongs to the number. Write m and c.`, a: `m = ${N(m)}, c = ${N(c)}`, parts: [{ t: "num", v: m, label: "Gradient m" }, { t: "num", v: c, label: "y-intercept c" }] }; },
      "0-green-2": () => { const m = nz(-6, 6), c = nz(-9, 9); return { q: `${eq(m, c)}. Write m, c, and the point where the line crosses the y-axis.`, a: `m = ${N(m)}, c = ${N(c)}, crosses at ${pt(0, c)}`, parts: [{ t: "num", v: m, label: "Gradient m" }, { t: "num", v: c, label: "y-intercept c" }, { t: "text", v: [`(0,${c})`], label: "Crosses the y-axis at" }] }; },
      "0-yellow-0": () => { const m = pick([-1, -2, -3, -4, -5, 0.5, -0.5, 3, 2]), c = nz(-8, 9); return { q: `Write the gradient and y-intercept of ${rev(m, c)}.`, a: `m = ${N(m)}, c = ${N(c)}`, parts: [{ t: "num", v: m, label: "Gradient" }, { t: "num", v: c, label: "y-intercept" }] }; },
      "0-yellow-1": () => {
        const m = pick([2, 3, -1, -2, 0.5, -0.5, 1, -3]), c = int(-3, 3), P = gridPts(m, c).filter(([x]) => x >= 0).slice(0, 3);
        const graphSpec = { lines: [Object.assign({ m, c, label: "L" }, lab(m, c))], pts: P.map(([x, y]) => ({ x, y })) };
        return { q: `The line on the grid goes through ${P.map(([x, y]) => pt(x, y)).join(", ")}. Write its gradient and y-intercept.`, a: `c = ${N(c)}; m = ${N(m)}`, parts: [{ t: "num", v: m, label: "Gradient" }, { t: "num", v: c, label: "y-intercept" }], graph: graphSpec };
      },
      "0-yellow-2": () => { const m = pick([nz(-6, 6), 0.5, -0.5]), c = nz(-9, 9); return { q: `Write the equation of the line with gradient ${N(m)} and y-intercept ${N(c)}.`, a: eq(m, c), parts: [{ t: "eq", v: eqA(m, c), label: "Equation" }] }; },
      "0-red-0": () => { const m = nz(2, 7), c = nz(1, 9), same = r() < 0.6, c2 = same ? c : c + pick([1, -1, 2]); return { q: `Kai says ${rev(m, c)} and ${eq(m, c2)} are different lines because the numbers are in a different order. Is he right?`, a: same ? `No: both have m = ${m} and c = ${c}, so they are the same line` : `Yes, but not for his reason: the y-intercepts are ${c} and ${c2}`, parts: [{ t: "choice", opts: ["Yes, they are different lines", "No, they are the same line"], v: same ? 1 : 0 }] }; },
      "0-red-1": () => { const cA = nz(-9, 9), mA = nz(-6, 6), mB = nz(-6, 6), cB = nz(-9, 9); return { q: `Line L has the same y-intercept as ${eq(mA, cA)} and the same gradient as ${rev(mB, cB)}. Write the equation of L.`, a: eq(mB, cA), parts: [{ t: "eq", v: eqA(mB, cA), label: "Equation of L" }] }; },
      "0-red-2": () => { const m = nz(-3, 3), c = nz(-4, 4); return { q: `${eq(m, c)} crosses the y-axis at ${pt(0, c)}. Use the gradient to write the next two points on the line to the right.`, a: `${pt(1, c + m)} and ${pt(2, c + 2 * m)}: each step is 1 across, ${Math.abs(m)} ${m > 0 ? "up" : "down"}`, parts: [{ t: "coords", rule: eqA(m, c), min: 2, exclude: [[0, c]], label: "Two more points" }] }; },
      // Part 2: draw from the equation
      "1-green-0": () => { const m = nz(-5, 5), c = nz(-5, 5); return { q: `${eq(m, c)}. Where does the line cross the y-axis?`, a: pt(0, c), parts: [{ t: "text", v: [`(0,${c})`], label: "Crosses at" }] }; },
      "1-green-1": () => { const m = nz(-4, 4), c = int(-3, 3); return { q: `${eq(m, c)}. Start at ${pt(0, c)}. Go 1 across and ${Math.abs(m)} ${m > 0 ? "up" : "down"}. Which point do you reach?`, a: pt(1, c + m), parts: [{ t: "text", v: [`(1,${c + m})`], label: "You reach" }] }; },
      "1-green-2": () => { const m = -int(1, 3), c = int(2, 5); return { q: `${eq(m, c)}. Start at ${pt(0, c)}. Write the next two points, going 1 across each time.`, a: `${pt(1, c + m)} and ${pt(2, c + 2 * m)}`, parts: [{ t: "coords", rule: eqA(m, c), min: 2, exclude: [[0, c]], label: "Two more points" }] }; },
      "1-yellow-0": () => { const m = int(2, 4), c = int(-4, 2); return { q: `Draw ${eq(m, c)}. Write three points you plotted.`, a: `e.g. ${gridPts(m, c).slice(0, 3).map(([x, y]) => pt(x, y)).join(", ")}`, parts: [{ t: "coords", rule: eqA(m, c), min: 3, label: "Three points" }] }; },
      "1-yellow-1": () => { const m = -int(1, 3), c = int(-1, 4); return { q: `Draw ${eq(m, c)}. Write three points you plotted.`, a: `e.g. ${gridPts(m, c).slice(0, 3).map(([x, y]) => pt(x, y)).join(", ")}`, parts: [{ t: "coords", rule: eqA(m, c), min: 3, label: "Three points" }] }; },
      "1-yellow-2": () => { const m = pick([0.5, -0.5, 1 / 3, -1 / 3, 1.5]), c = int(-3, 3); return { q: `Draw ${eq(m, c)}. Write three points you plotted.`, a: `e.g. ${gridPts(m, c).slice(0, 3).map(([x, y]) => pt(x, y)).join(", ")}`, parts: [{ t: "coords", rule: eqA(m, c), min: 3, label: "Three points" }] }; },
      "1-red-0": () => {
        const k = pick([2, 3]), sg = pick([1, -1]), m = sg / k, c = int(-1, 3), wrongM = sg * k;
        const graphSpec = { lines: [Object.assign({ m: wrongM, c, color: "accent3", label: "Sam's line" }, lab(wrongM, c))], pts: [{ x: 0, y: c, color: "accent3" }, { x: 1, y: c + wrongM, color: "accent3" }] };
        const opts = ["Wrong y-intercept", `Used gradient ${N(wrongM)} instead of ${N(m)}`, sg < 0 ? "Went up instead of down" : "Went down instead of up"];
        return { q: `Sam was asked to draw ${eq(m, c)}. Sam's line goes through ${pt(0, c)} and ${pt(1, c + wrongM)}. What mistake did Sam make?`, a: `Sam used gradient ${N(wrongM)}: for ${N(m)} go ${k} across and 1 ${sg > 0 ? "up" : "down"}`, parts: [{ t: "choice", opts, v: 1 }], graph: graphSpec };
      },
      "1-red-1": () => { const m = nz(-5, 5), c = nz(-9, 9), x = nz(-3, 3), on = r() < 0.55, y = m * x + c + (on ? 0 : pick([1, -1, 2])); return { q: `Without drawing, does ${eq(m, c)} pass through ${pt(x, y)}? Use the gradient or substitution.`, a: `${on ? "Yes" : "No"}: ${N(m)} × ${N(x)} ${c >= 0 ? "+" : "−"} ${Math.abs(c)} = ${N(m * x + c)}`, parts: [{ t: "yn", v: on }] }; },
      "1-red-2": () => { const c = nz(-4, 4), m = int(1, 4), same = r() < 0.6, m2 = same ? -m : m, c2 = same ? c : c + pick([2, -2, 3]); const opts = [`At (0, ${N(c)}): the same y-intercept`, `At (${N(c)}, 0): the same x-intercept`, "They never meet: they are parallel"]; return { q: `Lines ${eq(m, c)} and ${eq(m2, c2)} are drawn on the same grid. Where do they meet, and why?`, a: same ? opts[0] : opts[2], parts: [{ t: "choice", opts, v: same ? 0 : 2 }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  // t: the hint · look: which part of the question lights up (see texLook) · graph: the graph lights up too
  const HINT = {
    "0-green-0": { how: 0, t: "m is the number multiplying x. c is the number on its own.", look: ["m", "c"] },
    "0-green-1": { how: 0, t: "Keep the sign with the number: y = −5x + 1 has m = −5.", look: ["m", /The sign belongs to the number/] },
    "0-green-2": { how: 0, t: "The line crosses the y-axis where x = 0, so at (0, c).", look: ["c", /crosses the/] },
    "0-yellow-0": { how: 1, t: "Find the x-term first, wherever it sits. −x means −1x.", look: ["m", "c"] },
    "0-yellow-1": { how: 2, t: "c is where the line crosses the y-axis. For m, count rise ÷ run between two points.", look: ["pt"], graph: true },
    "0-yellow-2": { how: 0, t: "Put m in front of x and add c: y = mx + c.", look: ["num", /gradient/, /intercept \S+/] },
    "0-red-0": { how: 1, t: "Compare m with m and c with c. The order you write them in doesn't change the line.", look: ["eq"] },
    "0-red-1": { how: 0, t: "Take c from the first line and m from the second, then write y = mx + c.", look: ["c@0", "m@1"] },
    "0-red-2": { how: 2, t: "Start at (0, c). Each step: 1 across, then m up (or down if m is negative).", look: ["m", "pt"] },
    "1-green-0": { how: 0, t: "Every line y = mx + c crosses the y-axis at (0, c).", look: ["c"] },
    "1-green-1": { how: 0, t: "Add 1 to x and add m to y.", look: ["pt", /1 across and \S+ (up|down)/] },
    "1-green-2": { how: 1, t: "A negative gradient goes down: 1 across, then down.", look: ["m", "pt", /1 across/] },
    "1-yellow-0": { how: 0, t: "Plot (0, c), then step 1 across and m up. Check one point by substituting.", look: ["c", "m"] },
    "1-yellow-1": { how: 1, t: "Plot (0, c), then step 1 across and down, because m is negative.", look: ["c", "m"] },
    "1-yellow-2": { how: 2, t: "A fraction gradient is rise over run: ½ means 2 across, 1 up.", look: ["m"] },
    "1-red-0": { how: 2, t: "Compare Sam's step with the gradient in the equation. Is it the fraction or its flip?", look: ["m", "pt"], graph: true },
    "1-red-1": { how: 0, t: "Substitute x into the equation and see if you get the y-coordinate.", look: ["eq", "pt"] },
    "1-red-2": { how: 0, t: "Look at c in both equations. Same c means they share the point (0, c).", look: ["c"] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: !!h.graph, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: name that line (random questions) ----------
const EXT = (() => {
  const { num: N, eq, eqA, lab } = L10;
  function make(level) {
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const M = { easy: [1, 2, 3], medium: [-1, -2, -3, 0.5, -0.5], hard: [1 / 3, -1 / 3, 2 / 3, -2 / 3, 1.5, -1.5, 0.75, -0.75] }[level];
    const m = pick(M), c = level === "easy" ? Math.floor(Math.random() * 7) - 3 : Math.floor(Math.random() * 9) - 4;
    return { m, c };
  }
  function widget(big) {
    const S = state.ext || (state.ext = { level: "easy", correct: 0, tried: 0, streak: 0, best: 0, top: "" });
    const d = document.createElement("div");
    d.className = "ext" + (big ? " ext-big" : "");
    d.innerHTML = `<div class="ext-ctl"><div class="tierpick" data-g="level"><button class="g" data-v="easy">Easy</button><button class="y" data-v="medium">Medium</button><button class="r" data-v="hard">Hard</button></div><div class="ext-score small" data-score></div></div>
      <div class="ext-row"><div class="svgwrap ext-g" data-graph></div><div class="q" style="flex:1"><div class="ext-q">Write the equation of this line.</div>
      <div class="part"><label>${tex("y =")}</label><input type="text" placeholder="e.g. 2x + 1 or −½x + 3" aria-label="Equation"><span class="res"></span></div>
      <div class="qactions"><button class="primary" data-check>Check</button><button data-work>Show working</button><button data-new>New line</button><span class="fb small"></span></div>
      <div class="model hidden" data-w></div></div></div>
      <p class="small muted ext-note">Easy: positive whole-number gradients. Medium: negative and half gradients. Hard: thirds, quarters and steeper fractions.</p>`;
    let q, tries, helped;
    const inp = d.querySelector("input"), fb = d.querySelector(".fb"), w = d.querySelector("[data-w]");
    const score = () => { d.querySelector("[data-score]").innerHTML = `Correct: <b>${S.correct}</b> · Streak: <b>${S.streak}</b> · Best streak: <b>${S.best}</b>`; };
    const sync = () => d.querySelectorAll(".tierpick button").forEach((b) => b.classList.toggle("primary", b.dataset.v === S.level));
    const fresh = () => {
      q = make(S.level); tries = 0; helped = false;
      const run = Math.abs(q.m - Math.round(q.m)) > 1e-9 ? (Math.abs(q.m * 3 - Math.round(q.m * 3)) < 1e-9 ? 3 : Math.abs(q.m * 2 - Math.round(q.m * 2)) < 1e-9 ? 2 : 4) : 1;
      d.querySelector("[data-graph]").innerHTML = graph({ lines: [Object.assign({ m: q.m, c: q.c, width: 3.2 }, lab(q.m, q.c))] }, big ? 420 : 320);
      w.innerHTML = `<ol class="ext-work"><li>It crosses the y-axis at (0, ${N(q.c)}), so c = ${N(q.c)}.</li><li>From there, ${run} across and ${N(Math.abs(q.m * run))} ${q.m > 0 ? "up" : "down"}, so m = ${N(q.m)}.</li><li>${tex(eq(q.m, q.c))}</li></ol>`; w.classList.add("hidden");
      inp.value = ""; fb.textContent = ""; d.querySelector(".res").textContent = "";
    };
    d.querySelectorAll(".tierpick button").forEach((b) => (b.onclick = () => { S.level = b.dataset.v; save(); sync(); fresh(); }));
    const check = () => {
      const typed = inp.value.trim(); if (!typed) { fb.textContent = "Type the right-hand side, like 2x + 1."; fb.style.color = "var(--coral)"; return; }
      const r = parseLine(/^y\s*=/.test(typed) ? typed : "y = " + typed), ok = !r.error && sameLine(r, parseLine(eqA(q.m, q.c)));
      tries++;
      const res = d.querySelector(".res"); res.textContent = ok ? "✓" : "✗"; res.style.color = ok ? "var(--teal)" : "var(--coral)";
      if (ok) {
        if (!helped) { S.correct++; S.streak++; S.best = Math.max(S.best, S.streak); const rank = { easy: 1, medium: 2, hard: 3 }; if (!S.top || rank[S.level] > rank[S.top]) S.top = S.level; }
        fb.textContent = helped ? "Correct. Try the next one without the working." : "Correct! Press New line for another."; fb.style.color = "var(--teal)";
      } else { S.streak = 0; fb.textContent = tries >= 2 ? "Not yet. Press Show working to see the method." : "Not quite. Check c first (where it crosses), then rise ÷ run."; fb.style.color = "var(--coral)"; }
      if (tries === 1) S.tried++;
      save(); score();
    };
    d.querySelector("[data-check]").onclick = check;
    inp.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Enter") check(); };
    d.querySelector("[data-work]").onclick = () => { w.classList.remove("hidden"); helped = true; };
    d.querySelector("[data-new]").onclick = fresh;
    d.addEventListener("click", (e) => e.stopPropagation());
    sync(); score(); fresh();
    return d;
  }
  return { widget, make, title: "name that line", intro: "A random line appears on the grid. Read c where it crosses the y-axis, find m with rise ÷ run, then type its equation. Pick your level. Every line is new." };
})();

// which activity question the activity graph belongs to (part-tier: question index)
const GRAPHQ = { "0-yellow": 1, "1-red": 0 };
// the six graphs on the practice slide
const PRACTICE_VIS = { title: "practice graphs", sub: "Write the gradient and y-intercept of each line, or its equation.", items: [[2, 1], [-1, 3], [0.5, -2], [-2, -1], [1 / 3, 2], [3, -3]].map(([m, c], i) => ({ label: `Line ${i + 1}`, spec: { lines: [{ m, c, width: 3 }] } })) };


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
