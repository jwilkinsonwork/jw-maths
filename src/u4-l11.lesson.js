// U4-L11 Equation of a line (3): lesson-specific interactive code (horizontal and vertical lines; identifying, comparing and interpreting equations)
// The explorer, the animations, the practice graphs, the Temple Escape game, the Build it up cards and the Draw graphs questions are J's, from the earlier L11 (l11.lesson.js).
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NEG4 = (v) => (v < 0 ? "−" + Math.abs(v) : String(v));
const XY4 = (x, y) => `(${NEG4(x)}, ${NEG4(y)})`;
const N4 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const CH4 = (opts, v, label) => ({ t: "choice", opts, v, label });
const YN4 = (v, label) => ({ t: "yn", v, label });
const PT4 = (x, y, label = "Point") => ({ t: "coords", rule: `x = ${x}`, both: `y = ${y}`, label, ph: "(x, y)" });
const EQ4 = (v, label = "Equation") => ({ t: "eq", v: String(v).replace(/−/g, "-"), label });
const GCD4 = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const FR4 = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = GCD4(n, d); n /= g; d /= g; if (d === 1) return NEG4(n); const s = n < 0 ? "−" : "", a = Math.abs(n), U = { "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾", "1/5": "⅕" }; return s + (U[`${a}/${d}`] || `${a}/${d}`); };
const MXF4 = (n, d = 1) => { const t = FR4(n, d); return t === "1" ? "x" : t === "−1" ? "−x" : t + "x"; };
const CT4 = (c) => (c ? (c > 0 ? ` + ${c}` : ` − ${-c}`) : "");
const ALG4 = (k, c, d = 1) => `y = ${MXF4(k, d)}${CT4(c)}`;
const HZ4 = (k) => `y = ${NEG4(k)}`, VT4 = (k) => `x = ${NEG4(k)}`;
const GRID4 = (R = 6) => ({ xr: [-R, R, 1], yr: [-R, R, 1] });
const DOT4 = (x, y, o = {}) => ({ x, y, color: o.color || "accent2", ...(o.label === false ? {} : { label: XY4(x, y), left: x > 2 }) });
const FIT4 = (P) => { const M = Math.max(1, ...P.flat().map(Math.abs)); return M <= 5 ? GRID4(6) : M <= 11 ? GRID4(12) : { xr: [-20, 20, 2], yr: [-20, 20, 2] }; };
const SHUF4 = (a, R = Math.random) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const AN4 = (n) => ([8, 11, 18].includes(n) || (n >= 80 && n < 90) ? "an" : "a");
const MONEY4 = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(2));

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


// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    const two = (A, B) => (R() < 0.5 ? [[A, B], 0] : [[B, A], 1]);
    const three = (A, B, C) => { const O = SHUF4([A, B, C], R); return [O, O.indexOf(A)]; };
    const distinct = (n, a, b) => { const s = new Set(); while (s.size < n) s.add(int(a, b)); return [...s]; };
    const list3 = (P) => `${XY4(...P[0])}, ${XY4(...P[1])} and ${XY4(...P[2])}`;
    const CTX = [["A gym", "visit", "visits", "the joining fee"], ["A phone plan", "month", "months", "the set-up fee"], ["A plumber", "hour", "hours", "the call-out charge"], ["A bike hire", "hour", "hours", "the fixed fee"]];
    const G = {
      // part 1: horizontal and vertical lines
      "0-green-0": () => { const k = nz(-6, 6), X = distinct(3, -6, 6).sort((a, b) => a - b); return { q: `The points ${list3(X.map((x) => [x, k]))} are on one line. Write its equation.`, a: `${HZ4(k)}: every y-coordinate is ${NEG4(k)}`, parts: [EQ4(HZ4(k))] }; },
      "0-green-1": () => { const k = nz(-6, 6), Y = distinct(3, -6, 6); return { q: `The points ${list3(Y.map((y) => [k, y]))} are on one line. Write its equation.`, a: `${VT4(k)}: every x-coordinate is ${NEG4(k)}`, parts: [EQ4(VT4(k))] }; },
      "0-green-2": () => { const k = nz(-12, 12); return { q: `What is the gradient of ${HZ4(k)}?`, a: "0: rise 0", parts: [N4(0, "Gradient")] }; },
      "0-green-3": () => { const k = nz(-9, 9), h = R() < 0.5; return { q: `Is the line ${h ? HZ4(k) : VT4(k)} horizontal or vertical?`, a: h ? "Horizontal" : "Vertical", parts: [CH4(["horizontal", "vertical"], h ? 0 : 1, "Line")] }; },
      "0-green-4": () => { const a = nz(-6, 6), b = nz(-6, 6), h = R() < 0.5; if (a === b) return null; return { q: `Write the equation of the ${h ? "horizontal" : "vertical"} line through ${XY4(a, b)}.`, a: h ? HZ4(b) : VT4(a), parts: [EQ4(h ? HZ4(b) : VT4(a))] }; },
      "0-yellow-0": () => { const k = nz(-8, 8), [a, b] = distinct(2, -6, 6).sort((p, q) => p - q); return { q: `Write the equation of the line through ${XY4(a, k)} and ${XY4(b, k)}.`, a: HZ4(k), parts: [EQ4(HZ4(k))] }; },
      "0-yellow-1": () => { const k = nz(-8, 8), [a, b] = distinct(2, -6, 6); return { q: `Write the equation of the line through ${XY4(k, a)} and ${XY4(k, b)}.`, a: VT4(k), parts: [EQ4(VT4(k))] }; },
      "0-yellow-2": () => { const a = nz(-4, 4), b = nz(-4, 4); return { q: "Write the equations of lines P and Q on the grid. Where do they meet?", a: `P: ${HZ4(a)}, Q: ${VT4(b)}; they meet at ${XY4(b, a)}`, parts: [EQ4(HZ4(a), "P"), EQ4(VT4(b), "Q"), PT4(b, a)], graph: { ...GRID4(), lines: [{ m: 0, c: a, color: "accent3", label: "P", lx: b > 0 ? -5.6 : 4.6, ly: a + 0.4 }, { vx: b, color: "accent1", label: "Q", lx: b + 0.3, ly: a > 0 ? -5.2 : 5.2 }] } }; },
      "0-yellow-3": () => { const k = nz(-5, 5), [a, b] = distinct(2, -5, 5), v = R() < 0.5, d = Math.abs(b - a), O = v ? ["0", "undefined", String(d)] : ["0", "undefined", String(d)]; return { q: `What is the gradient of the line through ${v ? `${XY4(k, a)} and ${XY4(k, b)}` : `${XY4(a, k)} and ${XY4(b, k)}`}: 0, undefined or ${d}?`, a: v ? "Undefined: run 0" : "0: rise 0", parts: [CH4(O, v ? 1 : 0, "Gradient")] }; },
      "0-yellow-4": () => { const a = nz(-6, 6), b = nz(-6, 6); return { q: `Where do the lines ${VT4(a)} and ${HZ4(b)} meet?`, a: XY4(a, b), parts: [PT4(a, b)] }; },
      "0-red-0": () => { const [x1, x2] = distinct(2, -5, 5).sort((p, q) => p - q), [y1, y2] = distinct(2, -5, 5).sort((p, q) => p - q), lr = R() < 0.5; return { q: `A rectangle has corners ${XY4(x1, y1)}, ${XY4(x2, y1)}, ${XY4(x2, y2)} and ${XY4(x1, y2)}. Write the equations of its ${lr ? "left and right" : "bottom and top"} sides.`, a: lr ? `Left ${VT4(x1)}, right ${VT4(x2)}` : `Bottom ${HZ4(y1)}, top ${HZ4(y2)}`, parts: lr ? [EQ4(VT4(x1), "Left side"), EQ4(VT4(x2), "Right side")] : [EQ4(HZ4(y1), "Bottom side"), EQ4(HZ4(y2), "Top side")] }; },
      "0-red-1": () => { const a = nz(-6, 6), b = nz(-6, 6), k = nz(-6, 6), h = R() < 0.5; if ((h && k === b) || (!h && k === a)) return null; return { q: `Write the equation of the line through ${XY4(a, b)} that is parallel to ${h ? HZ4(k) : VT4(k)}.`, a: h ? HZ4(b) : VT4(a), parts: [EQ4(h ? HZ4(b) : VT4(a))] }; },
      "0-red-2": () => { const a = nz(-6, 6), b = nz(-6, 6), k = nz(-6, 6), h = R() < 0.5; return { q: `Write the equation of the line through ${XY4(a, b)} that is perpendicular to ${h ? HZ4(k) : VT4(k)}.`, a: h ? VT4(a) : HZ4(b), parts: [EQ4(h ? VT4(a) : HZ4(b))] }; },
      "0-red-3": () => { const m = nz(-9, 9), k = nz(-6, 6), vert = R() < 0.5, E1 = ALG4(m, 0), E2 = vert ? VT4(k) : HZ4(k), [O, v] = two(E1, E2); return { q: `Which is steeper: ${O[0]} or ${O[1]}?`, a: vert ? `${E2}: it's vertical, steeper than any line with a gradient` : `${E1}: ${E2} is horizontal, gradient 0`, parts: [CH4(O, vert ? O.indexOf(E2) : O.indexOf(E1), "Steeper")] }; },
      "0-red-4": () => { const [y1, y2] = distinct(2, -5, 6).sort((p, q) => p - q), [x1, x2] = distinct(2, -5, 6).sort((p, q) => p - q), A = (y2 - y1) * (x2 - x1); return { q: `The lines ${HZ4(y1)}, ${HZ4(y2)}, ${VT4(x1)} and ${VT4(x2)} make a rectangle. What is its area?`, a: `${A}: ${x2 - x1} by ${y2 - y1}`, parts: [N4(A, "Area")] }; },
      // part 2: identify, compare, interpret
      "1-green-0": () => { const [a, b] = distinct(2, 1, 9), [O, v] = two(ALG4(a, 0), ALG4(b, 0)); return { q: `Which is steeper: ${O[0]} or ${O[1]}?`, a: `${ALG4(Math.max(a, b), 0)}: ${Math.max(a, b)} is bigger than ${Math.min(a, b)}`, parts: [CH4(O, O.indexOf(ALG4(Math.max(a, b), 0)), "Steeper")] }; },
      "1-green-1": () => { const m = int(2, 6), c = int(2, 9); return { q: `A taxi costs C = ${m}d + ${c}, where d is miles. What is the cost per mile, in pounds?`, a: String(m), parts: [N4(m, "£ per mile")] }; },
      "1-green-2": () => { const m = int(2, 6), c = int(2, 9), d = int(2, 12); return { q: `A taxi costs C = ${m}d + ${c}, where d is miles. What does ${AN4(d)} ${d}-mile journey cost, in pounds?`, a: `${m * d + c}: ${m} × ${d} + ${c}`, parts: [N4(m * d + c, "Cost (£)")] }; },
      "1-green-3": () => { const m = int(2, 6), c = int(2, 9); return { q: `What is the fixed charge in C = ${m}d + ${c}, in pounds?`, a: String(c), parts: [N4(c, "Fixed charge (£)")] }; },
      "1-green-4": () => { const [a, b] = distinct(2, 1, 9), p = int(1, 6), E1 = ALG4(-a, p), E2 = ALG4(b, 0), [O, v] = two(E1, E2), st = a > b ? E1 : E2; return { q: `Which is steeper: ${O[0]} or ${O[1]}?`, a: `${st}: ${Math.max(a, b)} is bigger than ${Math.min(a, b)}`, parts: [CH4(O, O.indexOf(st), "Steeper")] }; },
      "1-yellow-0": () => { const ms = distinct(3, 1, 6), sg = ms.map(() => pick([1, -1])), E = ms.map((m, i) => ALG4(sg[i] * m, i === 1 ? int(1, 5) : 0)), by = (f) => E.map((e, i) => [e, f(i)]).sort((p, q) => p[1] - q[1]).map((p) => p[0]).join(", ");
        const right = by((i) => ms[i]), signed = by((i) => sg[i] * ms[i]), rev = by((i) => -ms[i]); if (signed === right || signed === rev) return null; const [O, v] = three(right, signed, rev); return { q: `Order from least steep to steepest: ${E.join(", ")}.`, a: right, parts: [CH4(O, v, "Order")] }; },
      "1-yellow-1": () => { const [n, d] = pick([[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1], [1, 2], [-1, 2]]), c = int(-3, 3), m = n / d, X = [0, d]; if (Math.abs(m * d + c) > 5) return null; return { q: "Write the equation of line A on the grid.", a: ALG4(n, c, d), parts: [EQ4(`y = ${m}x + ${c}`)], graph: { ...GRID4(), lines: [{ m, c, color: "accent3", label: "A", lx: 4.6, ly: Math.max(-5.3, Math.min(5.3, m * 4.6 + c + 0.6)) }], pts: X.map((x) => DOT4(x, m * x + c, { label: false })) } }; },
      "1-yellow-2": () => { const [who, unit, units, fee] = pick(CTX), m = int(3, 30), c = int(5, 60); return { q: `${who} charges C = ${m}n + ${c} pounds, where n is the number of ${units}. What is ${fee}, in pounds?`, a: String(c), parts: [N4(c, "£")] }; },
      "1-yellow-3": () => { const [who, unit, units] = pick(CTX), m = int(3, 30), c = int(5, 60); return { q: `${who} charges C = ${m}n + ${c} pounds, where n is the number of ${units}. How much does each ${unit} cost, in pounds?`, a: String(m), parts: [N4(m, "£")] }; },
      "1-yellow-4": () => { const r = int(3, 12), T = int(8, 20), V = r * T, t = int(2, T - 1); return { q: `A tank holds ${V} litres and drains ${r} litres a minute: V = ${V} − ${r}t. How much is left after ${t} minutes?`, a: `${V - r * t} litres`, parts: [N4(V - r * t, "Litres")] }; },
      "1-red-0": () => { const m = pick([1, 2, 3, -1, -2, -3]), c = nz(-4, 4), kind = pick([0, 0, 1, 2]), b0 = int(-2, 3), t = pick([1, 2]); const [dx, dy] = kind === 0 ? [Math.abs(m) * t, -Math.sign(m) * t] : kind === 1 ? [t, -m * t] : [Math.abs(m) * t, Math.sign(m) * t]; if (kind === 2 && Math.abs(m) === 1) return null;
        const P = [0, b0], Q = [dx, b0 + dy], g = dy / dx, yes = Math.abs(m * g + 1) < 1e-9; return { q: `Line B goes through ${XY4(...P)} and ${XY4(...Q)}. Is it perpendicular to ${ALG4(m, c)}?`, a: `${yes ? "Yes" : "No"}: B's gradient is ${FR4(dy, dx)}, and ${NEG4(m)} × ${dy < 0 ? `(${FR4(dy, dx)})` : FR4(dy, dx)} = ${FR4(m * dy, dx)}`, parts: [YN4(yes, "Perpendicular?")] }; },
      "1-red-1": () => { const F = int(8, 25), p = pick([5, 10, 20, 25]), n = (100 / GCD4(p, 100)) * int(1, 6), T = F + (p * n) / 100; if (T > 60) return null; return { q: `A phone contract is £${F} a month plus ${p}p a text. How many texts can you send for £${MONEY4(T)}?`, a: `${n}: £${MONEY4(T - F)} left at ${p}p each`, parts: [N4(n, "Texts")] }; },
      "1-red-2": () => { const a = int(2, 6), d = a + int(2, 5), b = (d - a) * int(2, 6), n = int(1, 12), A = a * n + b, B = d * n; if (A === B) return null; const [O, v] = two("Plan A", "Plan B"); return { q: `Plan A: C = ${a}v + ${b}. Plan B: C = ${d}v. Which plan is cheaper for ${n} visits?`, a: A < B ? `Plan A: £${A} (Plan B is £${B})` : `Plan B: £${B} (Plan A is £${A})`, parts: [CH4(["Plan A", "Plan B"], A < B ? 0 : 1, "Cheaper")] }; },
      "1-red-3": () => { const a = int(2, 6), d = a + int(2, 5), k = int(2, 8), b = (d - a) * k; return { q: `Plan A: C = ${a}v + ${b}. Plan B: C = ${d}v. For how many visits do they cost the same?`, a: `${k}: both cost £${d * k}`, parts: [N4(k, "Visits")] }; },
      "1-red-4": () => { const r = int(3, 15), T = int(5, 25), V = r * T; return { q: `A tank holds ${V} litres and drains ${r} litres a minute: V = ${V} − ${r}t. After how many minutes is it empty?`, a: String(T), parts: [N4(T, "Minutes")] }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Every y-coordinate is the same: y = that number.", look: [/points/] }, "0-green-1": { how: 1, t: "Every x-coordinate is the same: x = that number.", look: [/points/] },
    "0-green-2": { how: 0, t: "A horizontal line has rise 0.", look: [/gradient/] }, "0-green-3": { how: 2, t: "y = k is flat; x = k goes straight up.", look: [/horizontal or vertical/] },
    "0-green-4": { how: 0, t: "Horizontal: y = the y-coordinate. Vertical: x = the x-coordinate.", look: [/line through/] },
    "0-yellow-0": { how: 0, t: "Which coordinate is the same in both points?", look: [/line through/] }, "0-yellow-1": { how: 1, t: "Which coordinate is the same in both points?", look: [/line through/] },
    "0-yellow-2": { how: 2, t: "Horizontal: read the y-axis. Vertical: read the x-axis.", look: [/grid/] }, "0-yellow-3": { how: 1, t: "Find the rise and the run. Can you divide?", look: [/gradient/] },
    "0-yellow-4": { how: 2, t: "x from the vertical line, y from the horizontal line.", look: [/meet/] },
    "0-red-0": { how: 2, t: "Left and right sides are vertical; top and bottom are horizontal.", look: [/rectangle/] }, "0-red-1": { how: 0, t: "Parallel to a horizontal line is horizontal.", look: [/parallel/] },
    "0-red-2": { how: 1, t: "Perpendicular to a horizontal line is vertical, and the other way round.", look: [/perpendicular/] }, "0-red-3": { how: 1, t: "Vertical is the steepest; horizontal is the flattest.", look: [/steeper/] },
    "0-red-4": { how: 2, t: "Width: the gap between the x values. Height: the gap between the y values.", look: [/area/] },
    "1-green-0": { how: 1, t: "Compare the gradients.", look: [/steeper/] }, "1-green-1": { how: 2, t: "The rate is the number multiplying d.", look: [/per mile/] },
    "1-green-2": { how: 2, t: "Substitute the miles for d.", look: [/journey/] }, "1-green-3": { how: 2, t: "The fixed charge is the number on its own.", look: [/fixed charge/] },
    "1-green-4": { how: 1, t: "Ignore the signs: compare the sizes.", look: [/steeper/] },
    "1-yellow-0": { how: 1, t: "Compare the sizes of the gradients, ignoring the signs.", look: [/Order/] }, "1-yellow-1": { how: 0, t: "c: where it crosses the y-axis. m: rise ÷ run.", look: [/line A/] },
    "1-yellow-2": { how: 2, t: "The fee paid once is the number on its own.", look: [/fee|charge/] }, "1-yellow-3": { how: 2, t: "The rate is the number multiplying n.", look: [/each/] },
    "1-yellow-4": { how: 2, t: "Substitute the minutes for t.", look: [/left/] },
    "1-red-0": { how: 0, t: "Find B's gradient, then multiply by the other gradient.", look: [/perpendicular/] }, "1-red-1": { how: 2, t: "Take off the monthly charge, then divide by the price of a text.", look: [/texts/] },
    "1-red-2": { how: 2, t: "Substitute the visits into both plans.", look: [/cheaper/] }, "1-red-3": { how: 2, t: "Set the two costs equal and solve.", look: [/same/] },
    "1-red-4": { how: 2, t: "Empty means V = 0.", look: [/empty/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Lines in real life", intro: "A new question every time. Pick your level.", visLabel: "Show the graph",
  note: "Easy: the perimeter of a rectangle made by horizontal and vertical lines. Medium: a real-life cost from y = mx + c. Hard: when two plans cost the same.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const y1 = int(-5, 0), y2 = y1 + int(2, 5), x1 = int(-5, 0), x2 = x1 + int(2, 5), p = 2 * (y2 - y1 + x2 - x1); return { q: `The lines ${HZ4(y1)}, ${HZ4(y2)}, ${VT4(x1)} and ${VT4(x2)} make a rectangle. What is its perimeter?`, ans: p, work: `Width ${x2 - x1}, height ${y2 - y1}: 2 × (${x2 - x1} + ${y2 - y1}) = ${p}.`, spec: { ...GRID4(), lines: [{ m: 0, c: y1, color: "accent3" }, { m: 0, c: y2, color: "accent3" }, { vx: x1, color: "accent1" }, { vx: x2, color: "accent1" }] } }; }
    if (level === "medium") { const m = int(2, 9), c = int(3, 20), d = int(2, 9); return { q: `A taxi charges £${c} plus £${m} a mile. How much is ${AN4(d)} ${d}-mile journey, in pounds?`, ans: m * d + c, work: `C = ${m}d + ${c}: ${m} × ${d} + ${c} = ${m * d + c}.`, spec: { xr: [0, 10, 1], yr: [0, Math.ceil((m * 10 + c) / 10) * 10, 10], lines: [{ m, c, color: "accent3" }], pts: [{ x: d, y: m * d + c, color: "accent2" }] } }; }
    const a = int(2, 6), d = a + int(2, 5), k = int(2, 8), b = (d - a) * k;
    return { q: `Plan A: C = ${a}v + ${b}. Plan B: C = ${d}v. For how many visits do they cost the same?`, ans: k, work: `${a}v + ${b} = ${d}v, so ${d - a}v = ${b} and v = ${k}.`, spec: { xr: [0, 12, 1], yr: [0, Math.ceil((d * 12) / 10) * 10, 10], lines: [{ m: a, c: b, color: "accent3" }, { m: d, c: 0, color: "accent1" }], pts: [{ x: k, y: d * k, color: "accent2" }] } };
  },
});

const GRAPHQ = { "0-yellow": 2, "1-yellow": 1 };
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
