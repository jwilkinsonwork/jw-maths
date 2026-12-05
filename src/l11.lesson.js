// L11 Horizontal, vertical and real-life lines: lesson-specific interactive code

// ---------- shared helpers for this lesson ----------
const L11 = (() => {
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUB = "₀₁₂₃₄₅₆₇₈₉";
  const VUL = { "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾", "1/5": "⅕", "2/5": "⅖", "3/5": "⅗", "4/5": "⅘" };
  const sup = (n) => String(n).split("").map((d) => SUP[+d]).join(""), sub = (n) => String(n).split("").map((d) => SUB[+d]).join("");
  function num(v) {
    if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v)).replace("-", "−");
    for (const q of [2, 3, 4, 5, 6]) { const p = Math.round(v * q); if (Math.abs(p / q - v) < 1e-9) { const g = gcd(Math.abs(p), q), P = Math.abs(p) / g, Q = q / g; return (p < 0 ? "−" : "") + (VUL[`${P}/${Q}`] || `${sup(P)}⁄${sub(Q)}`); } }
    return String(+v.toFixed(2)).replace("-", "−");
  }
  const xt = (m, v = "x") => (m === 1 ? v : m === -1 ? `−${v}` : `${num(m)}${v}`);
  const tail = (c) => (Math.abs(c) < 1e-9 ? "" : c > 0 ? ` + ${num(c)}` : ` − ${num(-c)}`);
  const eq = (m, c) => (Math.abs(m) < 1e-9 ? `y = ${num(c)}` : `y = ${xt(m)}${tail(c)}`);
  // a real-life equation with its own letters: C = 2d + 3
  const req = (Y, X, m, c) => (Math.abs(m) < 1e-9 ? `${Y} = ${num(c)}` : `${Y} = ${xt(m, X)}${tail(c)}`);
  // an equation the answer checker reads (fractions as a/b)
  const eqA = (m, c) => { let ms = String(m); for (const q of [2, 3, 4, 5]) { const p = Math.round(m * q); if (Math.abs(p / q - m) < 1e-9 && Math.abs(m - Math.round(m)) > 1e-9) { ms = `${p}/${q}`; break; } } return `y = ${ms}x + ${c}`; };
  const pt = (x, y) => `(${num(x)}, ${num(y)})`;
  const lab = (m, c) => { for (const x of [3.6, -3.6, 2.6, -2.6, 1.6, -1.6, 0.8]) { const y = m * x + c; if (Math.abs(y) <= 4.2) return { lx: x + 0.25, ly: y + 0.55 }; } return { lx: 0.3, ly: c + 0.5 }; };
  return { num, xt, tail, eq, req, eqA, pt, lab };
})();

(() => { const st = document.createElement("style"); st.textContent = `
.ex11 { gap: 16px; }
.ex11-g { touch-action: none; user-select: none; }
.ex11-g.dragging { cursor: grabbing !important; }
.ex11 .ctl { width: 300px; gap: 10px; font-size: 17px; overflow: visible; }
.ex11-tabs { display: flex; gap: 6px; }
.ex11-tabs button { flex: 1; font-size: 15px; padding: 7px 8px; }
.ex11-tabs button.on { background: var(--ink); color: #fff; border-color: var(--ink); }
.ex11-read { display: grid; grid-template-columns: auto 1fr; gap: 2px 10px; font-size: 18px; align-items: baseline; background: #fff; border: 2px solid var(--line, #E1E6F0); border-radius: 12px; padding: 8px 12px; }
.ex11-read b { font: 800 14px var(--body); letter-spacing: .04em; text-transform: uppercase; color: var(--muted); }
.ex11-read span { font-weight: 700; }
.ex11-eq { font-size: 30px; text-align: center; padding: 2px 0; }
.ex11-und { color: var(--coral); }
.ex11-meter { height: 12px; border-radius: 6px; background: #E9ECF4; overflow: hidden; }
.ex11-meter i { display: block; height: 100%; background: linear-gradient(90deg, var(--teal), var(--coral)); border-radius: 6px; transition: width .2s; }
.ex11-card { background: var(--ink); color: #fff; border-radius: 12px; padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; }
.ex11-card.hit { background: var(--teal); }
.ex11-k { font: 800 14px var(--body); letter-spacing: .04em; text-transform: uppercase; opacity: .8; }
.ex11-t { font: 700 19px var(--body); line-height: 1.35; }
.ex11-yes { display: flex; align-items: center; justify-content: space-between; gap: 10px; font: 800 19px var(--body); }
.ex11-card button { font-size: 15px; padding: 6px 12px; }
.ex11-pills { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
.ex11-pills button { width: 34px; height: 34px; padding: 0; border-radius: 50%; font: 800 15px var(--body); }
.ex11-pills button.on { outline: 3px solid var(--blue); outline-offset: 1px; }
.ex11-pills button.ok { background: var(--teal); color: #fff; border-color: var(--teal); }
.ex11-count { margin-left: auto; font-size: 14px; color: var(--muted); font-weight: 700; }
.ex11-sl { display: grid; grid-template-columns: 118px 1fr 52px; align-items: center; gap: 8px; font: 700 15px var(--body); }
.ex11-sl input { width: 100%; accent-color: var(--blue); }
.ex11-sl b { font: 800 17px var(--body); text-align: right; }
.ex11-cmp { font-size: 16px; line-height: 1.4; background: #fff; border-radius: 10px; padding: 8px 12px; border: 2px solid var(--line, #E1E6F0); }
.ex11-help { font-size: 14px; color: var(--muted); line-height: 1.4; }
#student .explorer-host { height: auto !important; padding: 16px; border: 2px solid var(--ink); }
#student .explorer-host + ol { background: #fff; border: 2px solid var(--ink); border-radius: 12px; padding: 14px 18px 14px 44px; font-size: 18px; line-height: 1.5; margin-top: 14px; }
#student .explorer-host + ol::before { content: "Think about"; display: block; margin-left: -26px; font: 800 16px var(--body); color: var(--coral); }
#student .ex11 { align-items: flex-start; }
#student .ex11-g { min-height: 0; aspect-ratio: 1; max-width: 640px; }
#student .ex11 .ctl { width: 370px; }
@media (max-width: 860px) { #student .ex11 { flex-direction: column; align-items: stretch; } #student .ex11-g { width: 100%; max-width: none; } #student .ex11 .ctl { width: 100%; } }
.ext-row { display: flex; gap: 18px; align-items: flex-start; flex-wrap: wrap; }
.ext-g { width: 320px; flex: none; background: #fff; border-radius: 12px; padding: 6px; }
.ext-big .ext-g { width: 420px; }
.ext-row .part { display: flex; align-items: center; gap: 10px; }
.ext-row .part label { width: auto; margin: 0; }
.ext-row .part input { flex: 1; width: auto; font: 400 22px var(--body); }
.ext-big .ext-q { font-size: 28px; } .ext-big .ext-row .part input { font-size: 26px; }
`; document.head.appendChild(st); })();

// ---------- explorer: two draggable points (steepness), and a real-life taxi tab ----------
function mountExplorer(host) {
  const N = L11.num, R = 5, PAD = 26;
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  const inStudent = !!host.closest("#student");
  const S = inStudent && typeof state === "object" ? (state.explore || (state.explore = {})) : {};
  S.done = S.done || []; S.done2 = S.done2 || [];
  const persist = () => { if (inStudent && typeof save === "function") save(); };
  // tab 1 challenges: P and Q are whole-number points
  const CH1 = [
    { t: "Make a horizontal line through (0, 3).", ok: (P, Q) => P.y === Q.y && P.x !== Q.x && P.y === 3 },
    { t: "Make the vertical line x = −2.", ok: (P, Q) => P.x === Q.x && P.y !== Q.y && P.x === -2 },
    { t: "Make the line y = −4.", ok: (P, Q) => P.y === Q.y && P.x !== Q.x && P.y === -4 },
    { t: "Make a line with a gradient bigger than 5. How close to vertical can you get?", ok: (P, Q) => P.x !== Q.x && (Q.y - P.y) / (Q.x - P.x) > 5 },
    { t: "Make a line that goes down and is steeper than y = −2x.", ok: (P, Q) => P.x !== Q.x && (Q.y - P.y) / (Q.x - P.x) < -2 },
  ];
  // tab 2: Speedy Cabs (the student's) against City Cars, C = 1.5d + 8
  const M2 = 1.5, C2 = 8;
  const CH2 = [
    { t: "Make Speedy Cabs charge a flat £20, however far you go.", ok: (m, c) => close(m, 0) && close(c, 20) },
    { t: "Make Speedy Cabs cost the same as City Cars for a 4-mile journey.", ok: (m, c) => close(4 * m + c, 4 * M2 + C2) && !(close(m, M2) && close(c, C2)) },
    { t: "Make Speedy Cabs cheaper than City Cars for every journey up to 10 miles.", ok: (m, c) => [...Array(11)].every((_, d) => m * d + c < M2 * d + C2 - 1e-9) },
  ];
  let tab = S.tab || 1, P = { x: -2, y: -1 }, Q = { x: 2, y: 3 }, m1 = 2, c1 = 3, drag = null, pend = 0, px = 300;
  let cur1 = Math.max(0, CH1.findIndex((_, i) => !S.done.includes(i))), cur2 = Math.max(0, CH2.findIndex((_, i) => !S.done2.includes(i)));
  if (S.done.length >= CH1.length) cur1 = CH1.length - 1;
  if (S.done2.length >= CH2.length) cur2 = CH2.length - 1;
  host.innerHTML = `<div class="explorer ex11">
    <div class="stagebox ex11-g" data-g></div>
    <div class="ctl">
      <div class="ex11-tabs"><button data-tab="1">Two points</button><button data-tab="2">Real life</button></div>
      <div data-body></div>
      <div class="ex11-card" data-card></div>
      <div class="ex11-pills" data-pills></div>
    </div></div>`;
  const $ = (q) => host.querySelector(q), gEl = $("[data-g]");
  const toSvg = (x, y) => { const iw = px - 2 * PAD; return [PAD + ((x + R) / (2 * R)) * iw, px - PAD - ((y + R) / (2 * R)) * iw]; };
  const fromClient = (e) => { const r = gEl.querySelector("svg").getBoundingClientRect(), k = px / r.width, iw = px - 2 * PAD; return [((e.clientX - r.left) * k - PAD) / iw * 2 * R - R, R - ((e.clientY - r.top) * k - PAD) / iw * 2 * R]; };
  function body() {
    const b = $("[data-body]");
    if (tab === 1) b.innerHTML = `<div class="ex11-eq" data-eq></div><div class="ex11-read" data-read></div><div><div class="small muted" style="margin-bottom:4px">Steepness</div><div class="ex11-meter"><i data-meter></i></div></div><div class="ex11-help">Drag <b style="color:#3A6FE0">P</b> and <b style="color:#E5484D">Q</b>. They snap to grid points.</div>`;
    else b.innerHTML = `<div class="ex11-help"><b style="color:var(--ink)">Speedy Cabs</b> (your line) against <b style="color:var(--coral)">City Cars</b>: ${tex("C = 1.5d + 8")}.</div>
      <label class="ex11-sl"><span>Fixed charge c</span><input type="range" min="0" max="20" step="1" data-c aria-label="Fixed charge"><b data-cv></b></label>
      <label class="ex11-sl"><span>Price per mile m</span><input type="range" min="0" max="5" step="0.5" data-m aria-label="Price per mile"><b data-mv></b></label>
      <div class="ex11-eq" data-eq></div><div class="ex11-cmp" data-cmp></div>`;
    host.querySelectorAll("[data-tab]").forEach((x) => x.classList.toggle("on", +x.dataset.tab === tab));
    if (tab === 2) {
      const mI = $("[data-m]"), cI = $("[data-c]");
      mI.value = m1; cI.value = c1;
      mI.oninput = () => { m1 = +mI.value; redraw(); };
      cI.oninput = () => { c1 = +cI.value; redraw(); };
    }
  }
  function draw() {
    const box = gEl.getBoundingClientRect();
    px = Math.max(240, Math.floor(Math.min(box.width, box.height || 9e9) - 8));
    let hit, card = $("[data-card]"), list = tab === 1 ? CH1 : CH2, cur = tab === 1 ? cur1 : cur2, done = tab === 1 ? S.done : S.done2;
    if (tab === 1) {
      const rise = Q.y - P.y, run = Q.x - P.x, same = rise === 0 && run === 0;
      const spec = { lines: [], tris: [] };
      if (!same) { if (run === 0) spec.lines.push({ vx: P.x, width: 3.6 }); else spec.lines.push({ m: rise / run, c: P.y - (rise / run) * P.x, width: 3.6 }); }
      if (rise !== 0 && run !== 0) spec.tris.push({ x1: P.x, y1: P.y, x2: Q.x, y2: Q.y, runL: `run ${N(run)}`, riseL: `rise ${N(rise)}`, short: true });
      let svg = graph(spec, px), extra = "";
      const dot = (p, col, l) => { const [X, Y] = toSvg(p.x, p.y), r = px / 34; return `<circle cx="${X}" cy="${Y}" r="${r * 1.9}" fill="${col}" fill-opacity=".16"/><circle cx="${X}" cy="${Y}" r="${r}" fill="${col}" stroke="#fff" stroke-width="2.5"/><text x="${X + r * 1.5}" y="${Y - r * 1.3}" font-size="${px / 24}" font-weight="800" fill="${col}" stroke="#fff" stroke-width="3" paint-order="stroke">${l} ${L11.pt(p.x, p.y)}</text>`; };
      extra += dot(P, "#3A6FE0", "P") + dot(Q, "#E5484D", "Q");
      gEl.innerHTML = svg.replace(/<\/svg>$/, extra + "</svg>");
      const m = run ? rise / run : null;
      $("[data-eq]").innerHTML = same ? `<span class="small muted">Move P or Q apart</span>` : run === 0 ? tex(`x = ${N(P.x)}`) : tex(L11.eq(m, P.y - m * P.x));
      $("[data-read]").innerHTML = `<b>Rise</b><span>${N(rise)}</span><b>Run</b><span>${N(run)}</span><b>Gradient</b><span>${same ? "–" : run === 0 ? `<span class="ex11-und">undefined</span> (${N(rise)} ÷ 0 has no answer)` : `${N(rise)} ÷ ${N(run)} = <b style="font-size:20px;color:var(--ink);text-transform:none;letter-spacing:0">${N(m)}</b>${rise === 0 ? " (horizontal)" : ""}`}</span>`;
      $("[data-meter]").style.width = same ? "0%" : run === 0 ? "100%" : `${Math.min(96, Math.atan(Math.abs(m)) / (Math.PI / 2) * 100)}%`;
      hit = !same && list[cur].ok(P, Q);
    } else {
      const spec = { xr: [0, 10, 1], yr: [0, 40, 4], xLabelStep: 2, yLabelStep: 8, xTitle: "miles (d)", yTitle: "cost (£)", lines: [{ m: M2, c: C2, color: "accent1", width: 3, label: "City Cars", lx: 6.6, ly: 14 }, { m: m1, c: c1, width: 3.6, label: "Speedy", lx: 6.2, ly: Math.max(3, Math.min(38, m1 * 6.2 + c1 + 4.5)) }], pts: [{ x: 0, y: c1, color: "tx1" }] };
      const dx = m1 === M2 ? null : (C2 - c1) / (m1 - M2);
      if (dx !== null && dx >= 0 && dx <= 10) spec.pts.push({ x: dx, y: m1 * dx + c1, color: "accent2", label: `${N(+dx.toFixed(2))} miles` });
      gEl.innerHTML = graph(spec, 380); { const sv = gEl.querySelector("svg"); sv.style.width = sv.style.height = px + "px"; }
      $("[data-eq]").innerHTML = tex(m1 === 0 ? `C = ${c1}` : `C = ${m1 === 1 ? "" : m1}d${c1 ? ` + ${c1}` : ""}`);
      const gbp = (v) => `£${Number.isInteger(v) ? v : v.toFixed(2)}`;
      $("[data-mv]").textContent = gbp(m1); $("[data-cv]").textContent = gbp(c1);
      let msg;
      if (close(m1, M2) && close(c1, C2)) msg = "Exactly the same prices as City Cars.";
      else if (dx === null || dx < 0) msg = (c1 < C2 || (close(c1, C2) && m1 < M2)) ? "Speedy Cabs is cheaper for every journey." : "City Cars is cheaper for every journey.";
      else { const cheapFirst = c1 < C2 ? "Speedy Cabs" : "City Cars", other = cheapFirst === "Speedy Cabs" ? "City Cars" : "Speedy Cabs"; msg = `${cheapFirst} is cheaper for journeys under ${N(+dx.toFixed(2))} miles; ${other} after that. At ${N(+dx.toFixed(2))} miles they cost the same.`; }
      $("[data-cmp]").innerHTML = `${m1 === 0 ? "<b>Gradient 0:</b> the price doesn't depend on distance. " : `<b>m = ${m1}:</b> ${gbp(m1)} for each mile. `}<b>c = ${c1}:</b> £${c1} before you move.<br>${msg}`;
      hit = list[cur].ok(m1, c1);
    }
    if (hit && !done.includes(cur)) { done.push(cur); persist(); }
    card.className = "ex11-card" + (hit ? " hit" : "");
    card.innerHTML = `<div class="ex11-k">${tab === 1 ? "Two points" : "Real life"} · challenge ${cur + 1} of ${list.length}${done.includes(cur) && !hit ? " · done ✓" : ""}</div><div class="ex11-t">${tex(list[cur].t)}</div>${hit ? `<div class="ex11-yes">✓ Correct${cur < list.length - 1 ? `<button data-act="next" class="primary">Next challenge →</button>` : tab === 1 ? `<button data-act="tab2" class="primary">Try real life →</button>` : ""}</div>` : ""}`;
    $("[data-pills]").innerHTML = list.map((_, i) => `<button data-pill="${i}" class="${i === cur ? "on" : ""} ${done.includes(i) ? "ok" : ""}" aria-label="Challenge ${i + 1}${done.includes(i) ? ", done" : ""}">${done.includes(i) ? "✓" : i + 1}</button>`).join("") + `<span class="ex11-count">${S.done.length + S.done2.length} of ${CH1.length + CH2.length} done</span>`;
  }
  const redraw = () => { cancelAnimationFrame(pend); pend = requestAnimationFrame(draw); };
  gEl.addEventListener("pointerdown", (e) => {
    if (tab !== 1 || !gEl.querySelector("svg")) return;
    const [x, y] = fromClient(e), dP = Math.hypot(x - P.x, y - P.y), dQ = Math.hypot(x - Q.x, y - Q.y);
    drag = dQ < 1.1 && dQ <= dP ? "Q" : dP < 1.1 ? "P" : null;
    if (!drag) return;
    e.preventDefault(); gEl.setPointerCapture(e.pointerId); gEl.classList.add("dragging");
  });
  gEl.addEventListener("pointermove", (e) => {
    if (tab !== 1 || !gEl.querySelector("svg")) return;
    const [x, y] = fromClient(e);
    if (!drag) { gEl.style.cursor = Math.hypot(x - P.x, y - P.y) < 1.1 || Math.hypot(x - Q.x, y - Q.y) < 1.1 ? "grab" : "default"; return; }
    const sx = Math.max(-R, Math.min(R, Math.round(x))), sy = Math.max(-R, Math.min(R, Math.round(y))), pt = drag === "P" ? P : Q;
    if (pt.x !== sx || pt.y !== sy) { pt.x = sx; pt.y = sy; redraw(); }
  });
  const end = () => { drag = null; gEl.classList.remove("dragging"); };
  gEl.addEventListener("pointerup", end); gEl.addEventListener("pointercancel", end);
  host.addEventListener("click", (e) => {
    e.stopPropagation();
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.tab || b.dataset.act === "tab2") { tab = b.dataset.tab ? +b.dataset.tab : 2; S.tab = tab; persist(); body(); }
    if (b.dataset.pill) { if (tab === 1) cur1 = +b.dataset.pill; else cur2 = +b.dataset.pill; }
    if (b.dataset.act === "next") { if (tab === 1) cur1 = Math.min(CH1.length - 1, cur1 + 1); else cur2 = Math.min(CH2.length - 1, cur2 + 1); }
    draw();
  });
  ["pointerdown", "keydown", "wheel"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation()));
  if (window.ResizeObserver) new ResizeObserver(redraw).observe(gEl);
  body(); requestAnimationFrame(draw);
}

// ---------- key words: animated visualisations (key is the word in lower case) ----------
const KWVIZ = {
  horizontal: (t) => {
    const K = [3, -1, 2, -3], k = K[Math.floor(t / 2.6) % K.length];
    return { spec: { lines: [{ m: 0, c: k, width: 3.4 }], pts: [-4, 0, 3].map((x) => ({ x, y: k, label: L11.pt(x, k) })) },
      cap: `${tex(`y = ${L11.num(k)}`)}<br>Every point has <b>y = ${L11.num(k)}</b>. Rise 0, so the gradient is <b>0</b>.` };
  },
  vertical: (t) => {
    const K = [2, -3, 4, -1], k = K[Math.floor(t / 2.6) % K.length];
    return { spec: { lines: [{ vx: k, width: 3.4, color: "accent3" }], pts: [-3, 1, 4].map((y) => ({ x: k, y, color: "accent3", label: L11.pt(k, y) })) },
      cap: `${tex(`x = ${L11.num(k)}`)}<br>Every point has <b>x = ${L11.num(k)}</b>. Run 0, so the gradient is <b>undefined</b>.` };
  },
  undefined: (t) => {
    const RUNS = [4, 2, 1, 0.5, 0.25, 0], i = Math.floor(t / 1.6) % RUNS.length, run = RUNS[i], rise = 4;
    const spec = run === 0 ? { lines: [{ vx: 0.5, width: 3.4, color: "accent3" }], pts: [{ x: 0.5, y: -2 }, { x: 0.5, y: 2 }] }
      : { lines: [{ m: rise / run, c: -2 - (rise / run) * (0.5 - run / 2), width: 3.4 }], tris: [{ x1: 0.5 - run / 2, y1: -2, x2: 0.5 + run / 2, y2: 2, runL: `run ${L11.num(run)}`, riseL: "rise 4", short: true }] };
    return { spec, cap: run === 0 ? `Run 0: gradient = 4 ÷ 0. <b>No answer: undefined.</b><br><span class="muted">No number times 0 makes 4.</span>` : `Gradient = 4 ÷ ${L11.num(run)} = <b>${L11.num(rise / run)}</b><br><span class="muted">The smaller the run, the steeper the line.</span>` };
  },
  steepness: (t) => {
    const P = [[3, -5], [2, -0.5], [-4, 1]], k = Math.floor(t / 3) % P.length, [a, b] = P[k], big = Math.abs(a) > Math.abs(b) ? a : b;
    return { spec: { lines: [{ m: a, c: 0, width: Math.abs(a) > Math.abs(b) ? 4 : 2.6 }, { m: b, c: 0, color: "accent3", width: Math.abs(b) > Math.abs(a) ? 4 : 2.6 }] },
      cap: `${tex(L11.eq(a, 0))} and ${tex(L11.eq(b, 0))}<br>Sizes ${L11.num(Math.abs(a))} and ${L11.num(Math.abs(b))}: ${tex(L11.eq(big, 0))} is <b>steeper</b>.<br><span class="muted">Ignore the sign: it only gives the direction.</span>` };
  },
  "rate of change": (t) => {
    const T = t % 8, n = Math.min(5, Math.floor(T / 1.1));
    const pts = [...Array(n + 1)].map((_, d) => ({ x: d, y: 2 * d + 3, color: d ? "accent1" : "accent3" })), tris = [];
    for (let d = 1; d <= n; d++) tris.push({ x1: d - 1, y1: 2 * d + 1, x2: d, y2: 2 * d + 3, runL: "", riseL: "+2", short: true });
    return { spec: { xr: [0, 6, 1], yr: [0, 16, 2], xTitle: "miles", yTitle: "£", lines: n >= 5 ? [{ m: 2, c: 3, width: 3 }] : [], pts, tris },
      cap: `Taxi: ${tex("C = 2d + 3")}<br>Every extra mile adds <b>£2</b>: the rate of change is the gradient.<br><span class="muted">The £3 at the start is c.</span>` };
  },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // the line turns from flat to vertical; the gradient grows, then becomes undefined
  flat: (t) => {
    const ANG = [0, 26.57, 45, 63.43, 78.69, 84.29, 87.14, 90], T = t % 13, seg = Math.min(ANG.length - 1.001, T / 1.5), i = Math.floor(seg), u = ease(Math.min(1, (seg - i) * 1.8));
    const a = ANG[i] + (ANG[i + 1] - ANG[i]) * u, rest = u >= 1 ? ANG[i + 1] : null, px0 = -1, py0 = -2;
    if (a > 89.9) return { spec: { lines: [{ vx: px0, width: 3.6, color: "accent3" }], pts: [{ x: px0, y: py0 }] }, step: "Vertical", cap: `Run 0, so the gradient is rise ÷ 0: <b>undefined</b>.<br><span class="muted">Infinitely steep. Its equation is ${tex("x = −1")}.</span>` };
    const m = Math.tan(a * Math.PI / 180), c = py0 - m * px0, show = rest !== null ? Math.round(Math.tan(rest * Math.PI / 180)) : null;
    const tris = m * 1 + py0 <= 5 ? [{ x1: px0, y1: py0, x2: px0 + 1, y2: py0 + m, runL: "1", riseL: show === null ? "" : L11.num(show), short: true }] : [];
    return { spec: { lines: [{ m, c, width: 3.6 }], pts: [{ x: px0, y: py0 }], tris }, step: a < 1 ? "Horizontal" : "Steeper and steeper",
      cap: a < 1 ? `Rise 0, so the gradient is <b>0</b>.<br><span class="muted">Horizontal: ${tex("y = −2")}.</span>` : `Gradient ${show === null ? "…" : `<b>${show}</b>`}<br><span class="muted">Each turn makes the gradient bigger. Does it ever reach vertical?</span>` };
  },
  // steepness is the size of m; then a real-life line: rate and starting value
  compare: (t) => {
    const T = t % 14;
    if (T < 7) {
      const L = [[0.5, -3, "accent2"], [3, 1, "accent1"], [-5, 0, "accent3"]], k = Math.min(3, Math.floor(T / 1.6) + 1);
      return { spec: { lines: L.slice(0, k).map(([m, c, color]) => ({ m, c, color, width: 3.2 })) }, step: "Compare",
        cap: `${L.slice(0, k).map(([m, c]) => tex(L11.eq(m, c))).join(" · ")}<br>${k < 3 ? "Which is steeper?" : `<b>${tex("y = −5x")} is steepest</b>: size 5 beats 3 and ½.`}` };
    }
    const n = Math.min(6, Math.floor((T - 7) / 0.9));
    return { spec: { xr: [0, 6, 1], yr: [0, 16, 2], xTitle: "miles", yTitle: "£", lines: n >= 6 ? [{ m: 2, c: 3, width: 3.2 }] : [], pts: [...Array(Math.min(n, 5) + 1)].map((_, d) => ({ x: d, y: 2 * d + 3, color: d ? "accent1" : "accent3" })) }, step: "Real life",
      cap: `Taxi: ${tex("C = 2d + 3")}<br><b>m = 2</b>: £2 per mile (the rate). <b>c = 3</b>: £3 to start.` };
  },
};

// ---------- similar questions for Part 1 and 2 activities (after three wrong answers, or for more practice) ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const { num: N, eq, req, eqA, pt, lab } = L11;
  const UNDEF = ["undefined", "undef", "undefined.", "infinite", "infinity", "∞", "infinitelysteep"];
  const gridPts = (m, c) => { const run = Math.abs(m - Math.round(m)) > 1e-9 ? 2 : 1, out = []; for (let x = -5; x <= 5; x += run) { const y = m * x + c; if (Math.abs(y) <= 5 && Math.abs(y - Math.round(y)) < 1e-9) out.push([x, y]); } return out; };
  const CTX = [["taxi", "C", "d", "mile", "fixed charge", "miles"], ["plumber", "C", "h", "hour", "call-out charge", "hours"], ["gym", "C", "v", "visit", "joining fee", "visits"]];
  function make(slot, seed) {
    const r = rng(seed), pick = (a) => a[Math.floor(r() * a.length)], int = (a, b) => a + Math.floor(r() * (b - a + 1));
    const nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    const three = (avoid) => { const s = new Set(); while (s.size < 3) { const v = int(-5, 5); if (v !== avoid) s.add(v); } return [...s]; };
    const G = {
      "0-green-0": () => { const k = nz(-6, 6), xs = three(); return { q: `The points ${xs.map((x) => pt(x, k)).join(", ")} are all on one line. What do they have in common? Write the equation of the line.`, a: `Every y-coordinate is ${N(k)}: y = ${N(k)}`, parts: [{ t: "eq", v: `y = ${k}`, label: "Equation" }] }; },
      "0-green-1": () => { const k = nz(-6, 6), ys = three(); return { q: `The points ${ys.map((y) => pt(k, y)).join(", ")} are all on one line. Write its equation.`, a: `Every x-coordinate is ${N(k)}: x = ${N(k)}`, parts: [{ t: "eq", v: `x = ${k}`, label: "Equation" }] }; },
      "0-green-2": () => { const k = nz(-9, 9), run = int(2, 5); return { q: `What is the gradient of y = ${N(k)}? Use the rise between ${pt(0, k)} and ${pt(run, k)}.`, a: `Rise 0, run ${run}: gradient 0`, parts: [{ t: "num", v: 0, label: "Gradient" }] }; },
      "0-yellow-0": () => { const k = nz(-8, 8), a = int(-6, 0), b = int(1, 6); return { q: `Write the equation of the line through ${pt(a, k)} and ${pt(b, k)}.`, a: `y = ${N(k)}`, parts: [{ t: "eq", v: `y = ${k}`, label: "Equation" }] }; },
      "0-yellow-1": () => { const k = nz(-8, 8), a = int(-6, 0), b = int(1, 6); return { q: `Write the equation of the line through ${pt(k, a)} and ${pt(k, b)}. What is its gradient?`, a: `x = ${N(k)}; gradient undefined`, parts: [{ t: "eq", v: `x = ${k}`, label: "Equation" }, { t: "text", v: UNDEF, label: "Gradient" }] }; },
      "0-yellow-2": () => { const a = nz(-4, 4), b = nz(-4, 4); return { q: `Line P is horizontal through ${pt(0, a)}. Line Q is vertical through ${pt(b, 0)}. Write their equations. Where do they meet?`, a: `P: y = ${N(a)}, Q: x = ${N(b)}; they meet at ${pt(b, a)}`, parts: [{ t: "eq", v: `y = ${a}`, label: "Line P" }, { t: "eq", v: `x = ${b}`, label: "Line Q" }, { t: "text", v: [`(${b},${a})`], label: "They meet at" }], graph: { lines: [{ m: 0, c: a, label: "P", lx: b > 0 ? -4.4 : 3.6, ly: a + 0.5 }, { vx: b, color: "accent3", label: "Q", lx: b + 0.3, ly: a > 0 ? -3.8 : 3.8 }] } }; },
      "0-red-0": () => { const x1 = int(-5, 0), x2 = x1 + int(2, 6), y1 = int(-4, 1), y2 = y1 + int(2, 5); return { q: `A rectangle has corners ${pt(x1, y1)}, ${pt(x2, y1)}, ${pt(x2, y2)} and ${pt(x1, y2)}. Write the equations of its four sides.`, a: `Bottom y = ${N(y1)}, top y = ${N(y2)}, left x = ${N(x1)}, right x = ${N(x2)}`, parts: [{ t: "eq", v: `y = ${y1}`, label: "Bottom side" }, { t: "eq", v: `y = ${y2}`, label: "Top side" }, { t: "eq", v: `x = ${x1}`, label: "Left side" }, { t: "eq", v: `x = ${x2}`, label: "Right side" }] }; },
      "0-red-1": () => { const p = nz(-6, 6), q = nz(-6, 6), horiz = r() < 0.6, k = horiz ? q + pick([-3, -2, 2, 4]) : p + pick([-3, 2, 5]); const given = horiz ? `y = ${N(k)}` : `x = ${N(k)}`; return { q: `Write the line through ${pt(p, q)} that is parallel to ${given}, and the line through ${pt(p, q)} that is perpendicular to it.`, a: horiz ? `Parallel: y = ${N(q)}. Perpendicular: x = ${N(p)}` : `Parallel: x = ${N(p)}. Perpendicular: y = ${N(q)}`, parts: [{ t: "eq", v: horiz ? `y = ${q}` : `x = ${p}`, label: "Parallel" }, { t: "eq", v: horiz ? `x = ${p}` : `y = ${q}`, label: "Perpendicular" }] }; },
      "0-red-2": () => { const a = int(3, 9), b = nz(-6, 6), vert = r() < 0.6, L1 = `y = ${a}x`, L2 = vert ? `x = ${N(b)}` : `y = ${N(b)}`; return { q: `Which is steeper: ${L1} or ${L2}? Explain.`, a: vert ? `${L2}: it's vertical, steeper than any line with a gradient` : `${L1}: ${L2} is horizontal, gradient 0`, parts: [{ t: "choice", opts: [`${L1}`, `${L2}`, "They are equally steep"], v: vert ? 1 : 0 }] }; },
      "1-green-0": () => { const a = int(2, 6); let b; do b = int(2, 9); while (b === a); return { q: `Which is steeper: y = ${a}x or y = ${b}x?`, a: `y = ${Math.max(a, b)}x: ${Math.max(a, b)} is bigger than ${Math.min(a, b)}`, parts: [{ t: "choice", opts: [`y = ${a}x`, `y = ${b}x`], v: b > a ? 1 : 0 }] }; },
      "1-green-1": () => { const [w, Y, X, unit] = pick(CTX), m = int(2, 30), c = int(3, 40); return { q: `A ${w} costs ${req(Y, X, m, c)}, where ${X} is the number of ${unit}s. Which number is the cost per ${unit}?`, a: `${m}: £${m} per ${unit}`, parts: [{ t: "num", v: m, label: `Cost per ${unit} (£)` }] }; },
      "1-green-2": () => { const [w, Y, X, unit, , units] = pick(CTX), m = int(2, 9), c = int(2, 15), k = int(2, 8); return { q: `A ${w} costs ${req(Y, X, m, c)}. What do ${k} ${units} cost?`, a: `${m} × ${k} + ${c} = £${m * k + c}`, parts: [{ t: "num", v: m * k + c, label: "Cost (£)" }] }; },
      "1-yellow-0": () => {
        const sizes = [0.5, 2, 3, 4, 5], picks = []; while (picks.length < 3) { const s = pick(sizes); if (!picks.includes(s)) picks.push(s); }
        const L = picks.map((s, i) => ({ m: s * (i === 1 || r() < 0.4 ? -1 : 1), c: int(-3, 3) })), byS = [...L].sort((p, q) => Math.abs(p.m) - Math.abs(q.m)), bySigned = [...L].sort((p, q) => p.m - q.m);
        const fmt = (A) => A.map((l) => eq(l.m, l.c)).join(", "), right = fmt(byS);
        const cands = [fmt(bySigned), fmt([...byS].reverse()), fmt([byS[1], byS[0], byS[2]]), fmt([byS[0], byS[2], byS[1]]), fmt([byS[2], byS[0], byS[1]])];
        const opts = [right]; for (const c of cands) if (opts.length < 3 && !opts.includes(c)) opts.push(c);
        const sh = int(0, 2), rot = opts.slice(sh).concat(opts.slice(0, sh));
        return { q: `Order from least steep to steepest: ${L.map((l) => eq(l.m, l.c)).join(", ")}.`, a: right, parts: [{ t: "choice", opts: rot, v: rot.indexOf(right) }] };
      },
      "1-yellow-1": () => { const m = pick([2, 3, -1, -2, 0.5, -0.5, -3]), c = int(-3, 3), P = gridPts(m, c).filter(([x]) => x >= 0).slice(0, 2); return { q: `Line A goes through ${P.map(([x, y]) => pt(x, y)).join(" and ")}. Write its equation.`, a: eq(m, c), parts: [{ t: "eq", v: eqA(m, c), label: "Equation of A" }], graph: { lines: [Object.assign({ m, c, label: "A" }, lab(m, c))], pts: P.map(([x, y]) => ({ x, y })) } }; },
      "1-yellow-2": () => { const [w, Y, X, unit, fee] = pick(CTX), m = int(2, 30), c = int(5, 60); return { q: `A ${w} charges ${req(Y, X, m, c)}, where ${X} is the number of ${unit}s. What do the ${m} and the ${c} mean?`, a: `£${m} for each ${unit}; £${c} ${fee}`, parts: [{ t: "num", v: m, label: `Cost per ${unit} (£)` }, { t: "num", v: c, label: `${fee[0].toUpperCase() + fee.slice(1)} (£)` }] }; },
      "1-red-0": () => { const [c, k] = pick([[2, 4], [3, 6], [4, 2], [6, 3], [2, 1], [3, 1], [4, 8], [1, 2], [2, 6]]), m = -c / k, perp = r() < 0.55, m2 = perp ? k / c : pick([c / k, -k / c, k / c + 1]), d2 = int(-3, 3); return { q: `Line B goes through ${pt(0, c)} and ${pt(k, 0)}. Write its equation. Is it perpendicular to ${eq(m2, d2)}?`, a: `${eq(m, c)}. ${perp ? `Yes: ${N(m)} × ${N(m2)} = −1` : `No: ${N(m)} × ${N(m2)} = ${N(m * m2)}, not −1`}`, parts: [{ t: "eq", v: eqA(m, c), label: "Equation of B" }, { t: "yn", v: perp, label: `Perpendicular to ${eq(m2, d2)}?` }] }; },
      "1-red-1": () => { const F = pick([10, 12, 15, 18, 20]), p = pick([5, 10, 20]), n = pick([20, 30, 40, 50, 60]), B = F + (p * n) / 100, pd = p / 100; const opts = [`C = ${F}t + ${pd}`, `C = ${pd}t + ${F}`, `C = ${p}t + ${F}`]; return { q: `A phone contract is £${F} a month plus ${p}p a text. Write the equation for the cost C in pounds. How many texts can you send for £${B}?`, a: `C = ${pd}t + ${F}; £${B - F} left buys ${n} texts`, parts: [{ t: "choice", opts, v: 1, label: "Equation" }, { t: "num", v: n, label: `Texts for £${B}` }] }; },
      "1-red-2": () => { const a = int(3, 6), f = pick([10, 12, 15, 20, 24]), b = a + pick([2, 3, 4]), vx = f / (b - a), lo = Math.max(1, Math.floor(vx) - int(1, 2)), hi = Math.ceil(vx + 0.001) + int(1, 2); return { q: `Plan A: C = ${a}v + ${f}. Plan B: C = ${b}v. Which plan is cheaper for ${lo} visits? For ${hi} visits?`, a: `${lo} visits: B (£${b * lo}; A is £${a * lo + f}). ${hi} visits: A (£${a * hi + f}; B is £${b * hi})`, parts: [{ t: "choice", opts: ["Plan A", "Plan B"], v: 1, label: `${lo} visits` }, { t: "choice", opts: ["Plan A", "Plan B"], v: 0, label: `${hi} visits` }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Look at the second number in each coordinate. If they're all the same, the line is y = that number.", look: ["pt"] },
    "0-green-1": { how: 1, t: "Look at the first number in each coordinate. If they're all the same, the line is x = that number.", look: ["pt"] },
    "0-green-2": { how: 0, t: "Rise = change in y. If the y-coordinates are the same, the rise is 0, and 0 ÷ anything = 0.", look: ["eq", "pt"] },
    "0-yellow-0": { how: 0, t: "Same y-coordinate, so the line is horizontal: y = k.", look: ["pt"] },
    "0-yellow-1": { how: 1, t: "Same x-coordinate, so the line is vertical: x = k. The run is 0, and you can't divide by 0.", look: ["pt"] },
    "0-yellow-2": { how: 2, t: "Horizontal: y = the number where it crosses the y-axis. Vertical: x = the number where it crosses the x-axis.", look: ["pt", /horizontal/, /vertical/] },
    "0-red-0": { how: 2, t: "The bottom and top sides are horizontal (y = …). The left and right sides are vertical (x = …).", look: ["pt"] },
    "0-red-1": { how: 2, t: "Parallel to a horizontal line is another horizontal line. Perpendicular to it is a vertical line.", look: ["pt", "eq", /parallel/, /perpendicular/] },
    "0-red-2": { how: 1, t: "Gradient 0 is flat. A vertical line is steeper than any gradient.", look: ["eq"] },
    "1-green-0": { how: 1, t: "Compare the numbers multiplying x. The bigger the number, the steeper the line.", look: ["m"] },
    "1-green-1": { how: 2, t: "The cost per item is the number multiplying the letter: the gradient.", look: ["m"] },
    "1-green-2": { how: 2, t: "Substitute the number for the letter, multiply, then add the fixed charge.", look: ["eq", "num"] },
    "1-yellow-0": { how: 1, t: "Ignore the signs. Order by the size of the number multiplying x.", look: ["m"] },
    "1-yellow-1": { how: 0, t: "c is where the line crosses the y-axis. m is rise ÷ run between two points.", look: ["pt"] },
    "1-yellow-2": { how: 2, t: "The number multiplying the letter is the rate. The number on its own is paid once, at the start.", look: ["m", "c"] },
    "1-red-0": { how: 0, t: "Use the two points for m. Perpendicular gradients multiply to −1.", look: ["pt", "m"] },
    "1-red-1": { how: 2, t: "10p is £0.10. Take off the monthly charge first, then divide by the price of one text.", look: ["num", /a month/, /a text/] },
    "1-red-2": { how: 2, t: "Substitute the number of visits into both equations and compare the costs.", look: ["eq", "num"] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: name that line, including horizontal and vertical lines ----------
const EXT = (() => {
  const { num: N, eq, eqA, lab } = L11;
  function make(level) {
    const pick = (a) => a[Math.floor(Math.random() * a.length)], int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const kinds = { easy: ["h", "v"], medium: ["h", "v", "s", "s"], hard: ["h", "v", "f", "f", "f"] }[level], k = pick(kinds);
    if (k === "h") return { kind: "h", c: int(-4, 4) || 3 };
    if (k === "v") return { kind: "v", x: int(-4, 4) || -2 };
    const m = k === "s" ? pick([1, 2, 3, -1, -2, -3]) : pick([0.5, -0.5, 1 / 3, -1 / 3, 1.5, -1.5, 2 / 3, -2 / 3]);
    return { kind: "s", m, c: int(-3, 3) };
  }
  const eqOf = (q) => (q.kind === "h" ? `y = ${N(q.c)}` : q.kind === "v" ? `x = ${N(q.x)}` : eq(q.m, q.c));
  const chkOf = (q) => (q.kind === "h" ? `y = ${q.c}` : q.kind === "v" ? `x = ${q.x}` : eqA(q.m, q.c));
  function widget(big) {
    const S = state.ext || (state.ext = { level: "easy", correct: 0, tried: 0, streak: 0, best: 0, top: "" });
    const d = document.createElement("div");
    d.className = "ext" + (big ? " ext-big" : "");
    d.innerHTML = `<div class="ext-ctl"><div class="tierpick" data-g="level"><button class="g" data-v="easy">Easy</button><button class="y" data-v="medium">Medium</button><button class="r" data-v="hard">Hard</button></div><div class="ext-score small" data-score></div></div>
      <div class="ext-row"><div class="svgwrap ext-g" data-graph></div><div class="q" style="flex:1"><div class="ext-q">Write the equation of this line.</div>
      <div class="part"><input type="text" placeholder="e.g. y = 3, x = −2 or y = 2x + 1" aria-label="Equation"><span class="res"></span></div>
      <div class="qactions"><button class="primary" data-check>Check</button><button data-work>Show working</button><button data-new>New line</button><span class="fb small"></span></div>
      <div class="model hidden" data-w></div></div></div>
      <p class="small muted ext-note">Easy: horizontal and vertical lines. Medium: mixed with whole-number gradients. Hard: mixed with fraction gradients.</p>`;
    let q, tries, helped;
    const inp = d.querySelector("input"), fb = d.querySelector(".fb"), w = d.querySelector("[data-w]");
    const score = () => { d.querySelector("[data-score]").innerHTML = `Correct: <b>${S.correct}</b> · Streak: <b>${S.streak}</b> · Best streak: <b>${S.best}</b>`; };
    const sync = () => d.querySelectorAll(".tierpick button").forEach((b) => b.classList.toggle("primary", b.dataset.v === S.level));
    const fresh = () => {
      q = make(S.level); tries = 0; helped = false;
      const spec = q.kind === "h" ? { lines: [{ m: 0, c: q.c, width: 3.2 }] } : q.kind === "v" ? { lines: [{ vx: q.x, width: 3.2 }] } : { lines: [Object.assign({ m: q.m, c: q.c, width: 3.2 }, lab(q.m, q.c))] };
      d.querySelector("[data-graph]").innerHTML = graph(spec, big ? 420 : 320);
      const run = q.kind === "s" && Math.abs(q.m - Math.round(q.m)) > 1e-9 ? (Math.abs(q.m * 3 - Math.round(q.m * 3)) < 1e-9 ? 3 : 2) : 1;
      w.innerHTML = `<ol class="ext-work">${q.kind === "h" ? `<li>It's horizontal: every point has y = ${N(q.c)}.</li><li>Gradient 0.</li>` : q.kind === "v" ? `<li>It's vertical: every point has x = ${N(q.x)}.</li><li>Gradient undefined.</li>` : `<li>It crosses the y-axis at (0, ${N(q.c)}), so c = ${N(q.c)}.</li><li>From there, ${run} across and ${N(Math.abs(q.m * run))} ${q.m > 0 ? "up" : "down"}, so m = ${N(q.m)}.</li>`}<li>${tex(eqOf(q))}</li></ol>`; w.classList.add("hidden");
      inp.value = ""; fb.textContent = ""; d.querySelector(".res").textContent = "";
    };
    d.querySelectorAll(".tierpick button").forEach((b) => (b.onclick = () => { S.level = b.dataset.v; save(); sync(); fresh(); }));
    const check = () => {
      let typed = inp.value.trim(); if (!typed) { fb.textContent = "Type the whole equation, like y = 3 or x = −2."; fb.style.color = "var(--coral)"; return; }
      if (!/=/.test(typed)) typed = "y = " + typed;
      const rr = parseLine(typed), ok = !rr.error && sameLine(rr, parseLine(chkOf(q)));
      tries++;
      const res = d.querySelector(".res"); res.textContent = ok ? "✓" : "✗"; res.style.color = ok ? "var(--teal)" : "var(--coral)";
      if (ok) {
        if (!helped) { S.correct++; S.streak++; S.best = Math.max(S.best, S.streak); const rank = { easy: 1, medium: 2, hard: 3 }; if (!S.top || rank[S.level] > rank[S.top]) S.top = S.level; }
        fb.textContent = helped ? "Correct. Try the next one without the working." : "Correct! Press New line for another."; fb.style.color = "var(--teal)";
      } else { S.streak = 0; fb.textContent = tries >= 2 ? "Not yet. Press Show working to see the method." : q.kind === "s" ? "Not quite. Check c first (where it crosses), then rise ÷ run." : "Not quite. Is the line horizontal (y = …) or vertical (x = …)?"; fb.style.color = "var(--coral)"; }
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
  return { widget, make, title: "name any line", intro: "A random line appears: horizontal, vertical or sloping. Decide which, then type its full equation (y = 3, x = −2 or y = 2x + 1). Pick your level. Every line is new." };
})();

// which activity question the activity graph belongs to (part-tier: question index)
const GRAPHQ = { "0-yellow": 2, "1-yellow": 1 };
// the six graphs on the practice slide
const PRACTICE_VIS = { title: "practice graphs", sub: "Write the equation of each line, then compare them.", items: [[2, -1], [-0.5, 2], [0, -3], ["v", 4], [2, 3], [-3, 1]].map(([m, c], i) => ({ label: `Line ${"ABCDEF"[i]}`, spec: { lines: [m === "v" ? { vx: c, width: 3 } : { m, c, width: 3 }] } })) };

// ---------- game: Temple Escape ----------
const GAME = { title: "Temple Escape", intro: "A boulder is chasing the explorer through the temple. Tap in the equation of each glowing outline (y = k, x = k or y = mx + c) to build a bridge, a stone lift or a staircase before it catches him. Choose Easy, Medium or Hard. Three mistakes and the game is over. Your personal best is saved on this device.", mount: (host) => mountTemple(host) };

// ---------- Build it up (Part 1): same y → rise → gradient → y = k, then the same for vertical lines ----------
const BUILDUP = (() => {
  const { R, pick, n, pt, shuffle } = BU;
  const ks = [-4, -3, -2, -1, 1, 2, 3, 4];
  const hPts = (k) => shuffle([-4, -3, -1, 0, 2, 3, 5].slice()).slice(0, 3).sort((a, b) => a - b).map((x) => ({ x, y: k }));
  const vPts = (k) => shuffle([-4, -2, -1, 1, 3, 4].slice()).slice(0, 3).sort((a, b) => b - a).map((y) => ({ x: k, y }));
  const list = (ps) => { const t = ps.map(pt); return t.slice(0, -1).join(", ") + " and " + t[t.length - 1]; };
  const H = (k) => ({ m: 0, c: k, label: "L" }), V = (k) => ({ x: k, label: "L" });
  const yStep = (k) => ({ kind: "num", pre: "y =", ans: k, loneMinus: true, label: "What do the <b><i>y</i>-coordinates</b> have in common? (the second number in each)", why: (v) => "Look at the second number of each coordinate.", hint: "In (x, y), y is the second number. Is it the same every time?" });
  const xStep = (k) => ({ kind: "num", pre: "x =", ans: k, loneMinus: true, label: "What do the <b><i>x</i>-coordinates</b> have in common? (the first number in each)", why: () => "Look at the first number of each coordinate.", hint: "In (x, y), x is the first number. Is it the same every time?" });
  const rise = (a, b) => ({ kind: "num", pre: "rise =", ans: b.y - a.y, loneMinus: true, label: `The <b>rise</b> from ${pt(a)} to ${pt(b)}: the change in <i>y</i>.`, why: () => "Rise = second y − first y.", hint: "Subtract the y-coordinates." });
  const run = (a, b) => ({ kind: "num", pre: "run =", ans: b.x - a.x, loneMinus: true, label: `The <b>run</b> from ${pt(a)} to ${pt(b)}: the change in <i>x</i>.`, why: () => "Run = second x − first x.", hint: "Subtract the x-coordinates." });
  const grad0 = { kind: "num", pre: "m =", ans: 0, label: "Gradient = rise ÷ run.", why: () => "0 divided by any number is 0.", hint: "0 ÷ anything = 0." };
  const gradV = { kind: "pick", ans: "u", options: [{ v: "0", t: "0" }, { v: "1", t: "1" }, { v: "u", t: "Undefined: you can't divide by 0" }], label: "Gradient = rise ÷ run. What happens?", why: (v) => v === "0" ? "0 is the gradient of a flat line. Here the run is 0: can you divide by 0?" : "Look at the run. Can you divide by 0?", hint: "The run is 0, and you can't divide by 0." };
  const eqH = (k) => ({ kind: "eq", pre: "", m: 0, c: k, label: "Write the <b>equation</b> of the line (y = …).", hint: "Every point has the same y, so the equation is y = that number." });
  const eqV = (k) => ({ kind: "eq", pre: "", x: k, label: "Write the <b>equation</b> of the line (x = …).", hint: "Every point has the same x, so the equation is x = that number." });
  const kind = { kind: "pick", label: "Is the line horizontal or vertical?", options: [{ v: "h", t: "Horizontal ↔" }, { v: "v", t: "Vertical ↕" }] };
  const cards = [
    { title: "Same y", sub: "New: points on a flat line all share a y-coordinate.",
      make() { const k = pick(ks), P = hPts(k); return { q: `The points ${list(P)} are on line L.`, line: H(k), points: P, steps: [yStep(k)] }; } },
    { title: "The rise", sub: "New: rise = change in y, run = change in x.",
      make() { const k = pick(ks), P = hPts(k); return { q: `The points ${list(P)} are on line L.`, line: H(k), points: P, steps: [yStep(k), rise(P[0], P[2]), run(P[0], P[2])] }; } },
    { title: "Gradient of a flat line", sub: "New: rise ÷ run.",
      make() { const k = pick(ks), P = hPts(k); return { q: `The points ${list(P)} are on line L. What is its gradient?`, line: H(k), points: P, steps: [rise(P[0], P[2]), run(P[0], P[2]), grad0] }; } },
    { title: "The equation y = k", sub: "New: every point has the same y, so y = that number.",
      make() { const k = pick(ks), P = hPts(k); return { q: `The points ${list(P)} are on line L. Write its equation.`, line: H(k), points: P, steps: [yStep(k), grad0, eqH(k)] }; } },
    { title: "Same x: vertical lines", sub: "New: points on a vertical line share an x-coordinate.",
      make() { const k = pick(ks), P = vPts(k); return { q: `The points ${list(P)} are on line L. Write its equation.`, line: V(k), points: P, steps: [xStep(k), eqV(k)] }; } },
    { title: "Gradient of a vertical line", sub: "New: the run is 0.",
      make() { const k = pick(ks), P = vPts(k); return { q: `The points ${list(P)} are on line L. What is its gradient?`, line: V(k), points: P, steps: [rise(P[0], P[2]), run(P[0], P[2]), gradV, eqV(k)] }; } },
    { title: "From the graph", sub: "New: no coordinates, just the line.",
      make() { const k = pick(ks), h = Math.random() < 0.5; return { q: "Line L is drawn on the grid. Write its equation.", line: h ? H(k) : V(k),
        steps: [Object.assign({}, kind, { ans: h ? "h" : "v", why: () => "Horizontal is flat (↔). Vertical goes straight up and down (↕).", hint: "Flat lines are horizontal." }), h ? eqH(k) : eqV(k)] }; } },
    { title: "On your own", sub: "Both kinds, in your own handwriting.",
      make() { const a = pick(ks), b = pick(ks.filter((x) => x !== a)); return { q: "Lines A and B are drawn on the grid. Write the equation of each.", line: { m: 0, c: a, label: "A" }, lines: [{ x: b, label: "B" }], steps: [
        { kind: "page", label: "Write each equation, then press <b>Mark my working</b>.", lines: [
          { kind: "eq", pre: "A:", m: 0, c: a, hint: "A is horizontal: y = the number where it crosses the y-axis." },
          { kind: "eq", pre: "B:", x: b, hint: "B is vertical: x = the number where it crosses the x-axis." }] }] }; } },
  ];
  return { 0: { title: "horizontal and vertical lines", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

// ---------- Draw graphs: horizontal and vertical lines, then mixed with y = mx + c ----------
const DRAWQ = (level) => {
  const { pick, n, eq } = BU, k = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
  const hv = () => (Math.random() < 0.5 ? { text: `y = ${n(k)}`, A: 0, B: 1, C: k } : { text: `x = ${n(k)}`, A: 1, B: 0, C: k });
  if (level === "easy" || Math.random() < (level === "medium" ? 0.5 : 0.3)) return hv();
  const m = pick(level === "medium" ? [1, 2, 3, -1, -2] : [0.5, -0.5, 2, -3, 1 / 3]), c = pick([-3, -2, -1, 1, 2, 3]);
  return { text: eq(m, c), A: -m, B: 1, C: c, m, c };
};
