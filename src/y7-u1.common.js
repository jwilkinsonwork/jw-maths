// Year 7 Unit 1 Place value: the shared helpers from Year 8 (Units 1–4 and 6–14), plus base 10 blocks and place value counters (b10) and the base 10 board (mountB10).

const NUM_PH = "your answer"; // fractions can be typed as 3/8
const U6 = (() => {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) [a, b] = [b, a % b]; return a || 1; };
  const gcdAll = (xs) => xs.reduce((a, b) => gcd(a, b));
  const simp = (xs) => { const g = gcdAll(xs); return xs.map((x) => x / g); };
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUB = "₀₁₂₃₄₅₆₇₈₉";
  // a fraction as the lesson writes it (rendered as a proper fraction): fr(3, 8) → ³⁄₈; simplify first if asked
  const fr = (n, d, o = {}) => { if (o.simp) { const g = gcd(n, d); n /= g; d /= g; } if (d === 1) return String(n); return [...String(n)].map((c) => SUP[+c]).join("") + "⁄" + [...String(d)].map((c) => SUB[+c]).join(""); };
  const frText = (n, d, o = {}) => { if (o.simp) { const g = gcd(n, d); n /= g; d /= g; } return d === 1 ? String(n) : `${n}/${d}`; }; // for answer boxes and plain text
  const fmt = (v) => { const t = String(+(+v).toFixed(10)); const [a, b] = t.split("."); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (b ? "." + b : ""); };
  const rat = (xs) => xs.map(fmt).join(" : ");
  const COLS = ["accent1", "accent3", "accent2", "accent4", "accent5"];
  // a bar model for a ratio: one row per part, every box one share. o: { names, txt (per row), right (per row), brace, top, dots }
  const bar = (parts, o = {}) => ({ bar: { rows: parts.map((n, i) => ({ label: o.names ? o.names[i] : "", n, color: COLS[i % COLS.length], txt: o.txt ? o.txt[i] : undefined, right: o.right ? o.right[i] : undefined })),
    brace: o.brace, top: o.top, dots: !!o.dots, units: o.units, bh: o.bh, fs: o.fs, square: o.square } });
  // the whole as one bar, each part a different colour: what fraction of the whole is each part
  const whole = (parts, o = {}) => ({ bar: { rows: [{ label: o.label || "", segs: parts.map((n, i) => ({ n, color: COLS[i % COLS.length], txt: o.txt ? o.txt[i] : undefined })) }], top: o.top, brace: o.brace, bh: o.bh, fs: o.fs, square: o.square } });
  return { R, pick, gcd, gcdAll, simp, fr, frText, fmt, rat, bar, whole, COLS };
})();

(() => { const st = document.createElement("style"); st.textContent = `
.u6x { display: flex; flex-direction: column; gap: 12px; height: 100%; }
.u6x-top { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; }
.u6x-ctl { display: flex; gap: 6px; align-items: center; background: #fff; border: 2px solid var(--line, #E1E6F0); border-radius: 12px; padding: 6px 10px; }
.u6x-ctl b { font: 800 18px var(--body); min-width: 74px; }
.u6x-ctl span { font: 800 26px var(--body); min-width: 34px; text-align: center; }
.u6x-ctl button { font: 800 18px var(--body); width: 38px; height: 38px; padding: 0; }
.u6x-pic { background: #fff; border-radius: 14px; border: 2px solid var(--line, #E1E6F0); padding: 8px 12px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; align-items: center; }
.u6x-pic svg { width: 100%; height: auto; display: block; }
.u6x-read { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.u6x-read div { background: #fff; border: 2px solid var(--line, #E1E6F0); border-radius: 12px; padding: 8px 10px; }
.u6x-read b { display: block; font: 800 12px var(--body); text-transform: uppercase; letter-spacing: .05em; color: var(--muted); }
.u6x-read span { font: 800 24px var(--body); }
.u6x-read .u6pp { background: #FFF4F2; border-color: var(--coral); } .u6x-read .u6pw { background: #EEF4FF; border-color: var(--blue); }
.u6x-why { font-size: 17px; line-height: 1.45; }
#student .explorer-host { height: auto !important; padding: 16px; border: 2px solid var(--ink); }
#student .explorer-host + ol { background: #fff; border: 2px solid var(--ink); border-radius: 12px; padding: 14px 18px 14px 44px; font-size: 18px; line-height: 1.5; margin-top: 14px; }
#student .explorer-host + ol::before { content: "Think about"; display: block; margin-left: -26px; font: 800 16px var(--body); color: var(--coral); }
.u7x-side { display: grid; grid-template-columns: minmax(0, 1fr) 210px; gap: 12px; align-items: center; } .u7x-side .u6x-read { grid-template-columns: 1fr; gap: 6px; } .u7x-side .u6x-read div { padding: 5px 10px; } .u7x-side .u6x-read span { font-size: 20px; }
@media (max-width: 760px) { .u7x-side { grid-template-columns: 1fr; } .u6x-read { grid-template-columns: 1fr 1fr; } .u6x-pic { grid-template-columns: 1fr; } }
.sec-graph [data-anim] svg[aria-label="Bar model"] { background: #fff; border-radius: 22px; }
.pp .svgwrap svg[aria-label="Bar model"] { width: 100%; height: auto; max-height: 100%; } .pp .svgwrap { width: min(100%, 900px); display: flex; align-items: center; }
.bu-g svg[aria-label="Bar model"] { width: 100%; height: auto; }
.col > .svgwrap:has(svg[aria-label="Coordinate grid"]) { width: min(430px, 34vh) !important; } /* I do / We do grids fit under the question */
.col > .svgwrap:has(svg[aria-label="Graph"]) { width: min(520px, 46vh) !important; }
.sec-graph [data-anim] svg[aria-label="Graph"] { width: 100%; height: auto; }
.pp .svgwrap svg[aria-label="Graph"] { width: min(100%, 70vh); height: auto; display: block; margin: 0 auto; }
.u6e .ext-q { font-size: 22px; line-height: 1.4; } .ext-big.u6e .ext-q { font-size: 30px; }
.u6e .u6e-pic { background: #fff; border-radius: 12px; padding: 6px; margin: 10px 0; }
.u6e .u6e-pic svg { width: 100%; max-width: 620px; height: auto; }
.u6e input { font: 800 22px var(--body); width: 200px; padding: 5px 10px; border: 2px solid var(--ink); border-radius: 8px; }
`; document.head.appendChild(st); })();

// ---------- the ratio builder: choose how many of each colour; see the ratio, the whole and the fractions ----------
// cfg: { names: ["Red", "Blue"], start: [3, 5], max: 12, show: ["ratio", "total", "frac", "partfrac", "pct"] }
function mountRatio(host, cfg) {
  const N = cfg.names || ["Red", "Blue"], max = cfg.max || 12, v = (cfg.start || [3, 5]).slice();
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${N.map((n, i) => `<div class="u6x-ctl"><b style="color:${COL[U6.COLS[i]]}">${esc(n)}</b><button type="button" data-d="${i}:-1" aria-label="fewer ${esc(n)}">−</button><span data-n="${i}"></span><button type="button" data-d="${i}:1" aria-label="more ${esc(n)}">+</button></div>`).join("")}
    <button type="button" data-swap>Swap the order</button><button type="button" data-rand>🎲 New</button></div>
    <div class="u6x-pic"><div data-dots></div><div data-whole></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Ratio (part : part)</b><span data-r></span></div><div class="u6pp"><b>Simplest form</b><span data-s></span></div><div class="u6pw"><b>Parts in the whole</b><span data-t></span></div><div class="u6pw"><b>${esc(N[0])} as a fraction of the whole</b><span data-f></span></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const t = v.reduce((a, b) => a + b, 0), s = U6.simp(v);
    host.querySelectorAll("[data-n]").forEach((e) => (e.textContent = v[+e.dataset.n]));
    q("[data-dots]").innerHTML = graph(U6.bar(v, { names: N, dots: true, units: max }), 420);
    q("[data-whole]").innerHTML = graph(U6.whole(v, { top: `the whole: ${t} parts` }), 420);
    q("[data-r]").innerHTML = tex(U6.rat(v)); q("[data-s]").innerHTML = tex(U6.rat(s)); q("[data-t]").textContent = t; q("[data-f]").innerHTML = tex(U6.fr(v[0], t)) + (U6.gcd(v[0], t) > 1 ? ` = ${tex(U6.fr(v[0], t, { simp: true }))}` : "");
    q("[data-why]").innerHTML = `For every <b>${v[0]}</b> ${esc(N[0].toLowerCase())} there ${v[1] === 1 ? "is" : "are"} <b>${v[1]}</b> ${esc(N[1].toLowerCase())}${v.length > 2 ? ` and <b>${v[2]}</b> ${esc(N[2].toLowerCase())}` : ""}. The ratio compares the parts with each other; the fraction compares one part with the whole (${t} altogether). ${esc(N[0])} is ${tex(U6.fr(v[0], v[1]))} of ${esc(N[1].toLowerCase())}, and ${Math.round((v[0] / t) * 1000) / 10}% of the whole.`;
  }
  host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { const [i, d] = b.dataset.d.split(":").map(Number); v[i] = Math.min(max, Math.max(1, v[i] + d)); draw(); }));
  q("[data-swap]").onclick = () => { v.reverse(); N.reverse(); host.querySelectorAll(".u6x-ctl b").forEach((e, i) => { e.textContent = N[i]; e.style.color = COL[U6.COLS[i]]; }); draw(); };
  q("[data-rand]").onclick = () => { for (let i = 0; i < v.length; i++) v[i] = U6.R(1, max); draw(); };
  draw();
}

// ---------- extension: a random question generator with Easy / Medium / Hard ----------
// spec: { title, intro, note, make(level) → { q, ans, t?: "num" | "ratio", form?, spec?, work } }
function u6Ext(spec) {
  function widget(big) {
    const S = state.ext || (state.ext = { level: "easy", correct: 0, tried: 0, streak: 0, best: 0 });
    const d = document.createElement("div"); d.className = "ext u6e" + (big ? " ext-big" : "");
    d.innerHTML = `<div class="ext-ctl"><div class="tierpick" data-g="level"><button class="g" data-v="easy">Easy</button><button class="y" data-v="medium">Medium</button><button class="r" data-v="hard">Hard</button></div><span class="small" data-score></span></div>
      <div class="q"><div class="ext-q" data-q></div><div class="u6e-pic" data-pic hidden></div>
      <div class="qactions"><input type="text" data-a aria-label="Your answer" autocomplete="off"><button data-go class="primary">Check</button><button data-vis>${esc(spec.visLabel || "Show the graph")}</button><button data-work>Show working</button><button data-new>Next question</button><span class="fb small"></span></div>
      <div class="model hidden" data-w></div></div><p class="small muted ext-note">${spec.note}</p>`;
    let q, tries, helped, done; const fb = d.querySelector(".fb"), w = d.querySelector("[data-w]"), inp = d.querySelector("[data-a]"), pic = d.querySelector("[data-pic]");
    const score = () => { d.querySelector("[data-score]").innerHTML = `Correct: <b>${S.correct}</b> · Streak: <b>${S.streak}</b> · Best streak: <b>${S.best}</b>`; };
    const sync = () => d.querySelectorAll(".tierpick button").forEach((b) => b.classList.toggle("primary", b.dataset.v === S.level));
    const fresh = () => { q = typeof seeded === "function" ? seeded(`ext:${S.level}:${S.n || 0}`, () => spec.make(S.level)) : spec.make(S.level); tries = 0; helped = false; done = false; d.querySelector("[data-q]").innerHTML = tex(q.q); pic.hidden = true; pic.innerHTML = q.spec ? graph(q.spec, big ? 600 : 480) : ""; d.querySelector("[data-vis]").hidden = !q.spec;
      inp.placeholder = q.t === "ratio" ? "e.g. 3 : 5" : "your answer"; w.innerHTML = tex(q.work); w.classList.add("hidden"); inp.value = ""; fb.textContent = ""; };
    const check = () => {
      if (done || !inp.value.trim()) return; tries++;
      const ok = checkPart({ t: q.t || "num", v: q.ans, form: q.form }, inp.value);
      if (ok) { done = true; if (!helped && tries === 1) { S.correct++; S.streak++; S.best = Math.max(S.best, S.streak); } fb.textContent = "✓ Correct! Press Next question."; fb.style.color = "var(--teal)"; }
      else { S.streak = 0; fb.textContent = tries >= 2 ? "Not yet. Look at the graph again, or press Show working." : "Not quite. Check the units and the scale on each axis, then try again."; fb.style.color = "var(--coral)"; }
      if (tries === 1) S.tried++; save(); score();
    };
    d.querySelectorAll(".tierpick button").forEach((b) => (b.onclick = () => { S.level = b.dataset.v; S.n = (S.n || 0) + 1; save(); sync(); fresh(); }));
    d.querySelector("[data-go]").onclick = check; inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); check(); } });
    d.querySelector("[data-vis]").onclick = () => { pic.hidden = false; };
    d.querySelector("[data-work]").onclick = () => { w.classList.remove("hidden"); pic.hidden = !q.spec; helped = true; };
    d.querySelector("[data-new]").onclick = () => { S.n = (S.n || 0) + 1; save(); fresh(); }; d.addEventListener("click", (e) => e.stopPropagation());
    sync(); score(); fresh(); return d;
  }
  return { widget, make: spec.make, title: spec.title, intro: spec.intro };
}

// ---------- Unit 6 diagrams: double number lines and ratio tables (graph() draws these through EXTRA_GRAPHS) ----------
const EXTRA_GRAPHS = {

  // A real-life graph: axes with units, numbers by the axes, titles centred, lines that bend (piecewise), smooth curves, points and labels.
  // { xr: [0, 10, 1], yr: [0, 50, 5], xt: "Time (minutes)", yt: "Distance (km)", xl, yl (label steps), aspect, sketch,
  //   lines: [{ pts: [[x, y], ...], color, dash, width, label, lx, ly }], curves: [{ pts, color }], dots: [{ x, y, color, label, dx, dy }],
  //   reads: [{ x, y, color }] (dashed lines from the axes to a point), marks: [{ x, y, t, color }] (letters for sections) }
  rl(o, px = 300) {
    const asp = o.aspect || 1.35, W = px * asp, H = px, fs = Math.max(13, px / 18);
    const [x0, x1, xs] = o.xr, [y0, y1, ys] = o.yr, pl = fs * (o.sketch ? 2.2 : 2 + 0.62 * Math.max(...[y0, y1].map((v) => String(v).length))) + fs * 0.6, pb = fs * 2.9, pt = fs * 1.7, pr = fs * 1.1;
    const X = (x) => pl + ((x - x0) / (x1 - x0)) * (W - pl - pr), Y = (y) => H - pb - ((y - y0) / (y1 - y0)) * (H - pb - pt);
    const nx = Math.round((x1 - x0) / xs), ny = Math.round((y1 - y0) / ys), xl = o.xl || xs * (nx > 10 ? 2 : 1), yl = o.yl || ys * (ny > 8 ? 2 : 1);
    const num = (v) => String(+(+v).toFixed(2)).replace("-", "−"), C = (c, d) => (c ? COL[c] || c : d);
    const T = (x, y, t, a = "middle", c = "#4A4F75", w = 700, size = fs) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${a}" fill="${c}" font-weight="${w}" stroke="#fff" stroke-width="3" paint-order="stroke" font-family="Nunito,sans-serif">${esc(String(t))}</text>`;
    let g = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph" style="font-family:Nunito,sans-serif"><rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="${fs * 0.4}"/>`;
    if (!o.sketch) {
      for (let i = 0; i <= nx; i++) { const x = x0 + i * xs; g += `<line x1="${X(x)}" y1="${Y(y0)}" x2="${X(x)}" y2="${Y(y1)}" stroke="#E1E6F0"/>`; }
      for (let i = 0; i <= ny; i++) { const y = y0 + i * ys; g += `<line x1="${X(x0)}" y1="${Y(y)}" x2="${X(x1)}" y2="${Y(y)}" stroke="#E1E6F0"/>`; }
      for (let x = x0; x <= x1 + 1e-9; x += xl) g += T(X(x), Y(y0) + fs * 1.15, num(x));
      for (let y = y0 + yl; y <= y1 + 1e-9; y += yl) g += T(X(x0) - fs * 0.4, Y(y) + fs * 0.35, num(y), "end");
    } else g += T(X(x0) - fs * 0.4, Y(y0) + fs * 1.1, "0", "end");
    g += `<line x1="${X(x0)}" y1="${Y(y0)}" x2="${X(x1) + fs * 0.4}" y2="${Y(y0)}" stroke="#23264A" stroke-width="${fs / 8}"/><line x1="${X(x0)}" y1="${Y(y0)}" x2="${X(x0)}" y2="${Y(y1) - fs * 0.4}" stroke="#23264A" stroke-width="${fs / 8}"/>`;
    if (o.xt) g += T((X(x0) + X(x1)) / 2, H - fs * 0.45, o.xt, "middle", "#23264A", 800);
    if (o.yt) g += `<text transform="translate(${fs * 1.05} ${(Y(y0) + Y(y1)) / 2}) rotate(-90)" font-size="${fs}" text-anchor="middle" fill="#23264A" font-weight="800">${esc(o.yt)}</text>`;
    for (const r of o.reads || []) { const c = C(r.color, "#8A90AD"); g += `<path d="M${X(x0)} ${Y(r.y)} H${X(r.x)} V${Y(y0)}" fill="none" stroke="${c}" stroke-width="${fs / 9}" stroke-dasharray="6 5"/>`; }
    const smooth = (P) => { if (P.length < 3) return `M${P.map(([x, y]) => `${X(x)} ${Y(y)}`).join(" L")}`; const Q = P.map(([x, y]) => [X(x), Y(y)]); let d = `M${Q[0][0]} ${Q[0][1]}`;
      for (let i = 0; i < Q.length - 1; i++) { const p0 = Q[i - 1] || Q[i], p1 = Q[i], p2 = Q[i + 1], p3 = Q[i + 2] || p2; d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`; } return d; };
    for (const c of o.curves || []) g += `<path d="${smooth(c.pts)}" fill="none" stroke="${C(c.color, COL.accent3)}" stroke-width="${(c.width || 3) * fs / 13}" stroke-linecap="round" ${c.dash ? 'stroke-dasharray="9 6"' : ""}/>`;
    for (const l of o.lines || []) g += `<polyline points="${l.pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")}" fill="none" stroke="${C(l.color, COL.accent3)}" stroke-width="${(l.width || 3) * fs / 13}" stroke-linejoin="round" stroke-linecap="round" ${l.dash ? 'stroke-dasharray="9 6"' : ""}/>`;
    for (const l of [...(o.lines || []), ...(o.curves || [])]) if (l.label) { const P = l.pts, a = P[Math.max(0, P.length - 2)], b = P[P.length - 1], [lx, ly] = l.lx !== undefined ? [l.lx, l.ly] : [a[0] + (b[0] - a[0]) * 0.8, a[1] + (b[1] - a[1]) * 0.8]; g += T(X(lx), Y(ly) - fs * 0.6, l.label, l.lx !== undefined ? "middle" : "end", C(l.color, COL.accent3), 800); }
    for (const d of o.dots || []) { g += `<circle cx="${X(d.x)}" cy="${Y(d.y)}" r="${fs * 0.36}" fill="${C(d.color, COL.accent1)}" stroke="#fff" stroke-width="${fs / 10}"/>`; if (d.label) g += T(X(d.x) + (d.dx || 0) * fs, Y(d.y) - fs * 0.7 + (d.dy || 0) * fs, d.label, d.anchor || "middle", C(d.color, COL.accent1), 800); }
    for (const m of o.marks || []) { { const rw = Math.max(fs * 0.75, String(m.t).length * fs * 0.33 + fs * 0.35); g += `<rect x="${X(m.x) - rw}" y="${Y(m.y) - fs * 0.75}" width="${2 * rw}" height="${fs * 1.5}" rx="${fs * 0.75}" fill="#fff" stroke="${C(m.color, "#23264A")}" stroke-width="${fs / 9}"/>`; } g += T(X(m.x), Y(m.y) + fs * 0.36, m.t, "middle", C(m.color, "#23264A"), 800); }
    return g + "</svg>";
  },
  // { rows: [{ label, vals: [..] }, { label, vals }], hide: [[row, i], ...] shown as "?", hl: i (a column picked out), arrows: [{ from, to, t }] }
  // A container seen from the side: prof = [[height 0..1, width 0..1], ...] from the bottom up (repeat a height for a step),
  // fill = how full (0..1), labels = [{ y, t }] written on the right at that height (0..1), title under it.
  ctn(o, px = 300) {
    const W = px * (o.labels ? 1.3 : 0.95), H = px, fs = Math.max(12, px / 22), top = fs * 0.8, bot = H - fs * (o.title ? 2.2 : 0.8), cx = W * (o.labels ? 0.3 : 0.5), mw = W * (o.labels ? 0.4 : 0.8);
    const Y = (y) => bot - y * (bot - top), P = o.prof, L = P.map(([y, w]) => [cx - (w * mw) / 2, Y(y)]), R = P.map(([y, w]) => [cx + (w * mw) / 2, Y(y)]).reverse();
    const poly = [...L, ...R].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" "), id = "ct" + Math.random().toString(36).slice(2, 8), f = Math.max(0, Math.min(1, o.fill || 0));
    let g = `<svg viewBox="0 0 ${W.toFixed(0)} ${H}" width="100%" role="img" aria-label="Container" style="max-width:${W.toFixed(0)}px;display:block;margin:auto"><defs><clipPath id="${id}"><polygon points="${poly}"/></clipPath></defs>`;
    if (f > 0) g += `<rect x="0" y="${Y(f).toFixed(1)}" width="${W.toFixed(0)}" height="${(bot - Y(f)).toFixed(1)}" fill="#7FB8F0" opacity=".75" clip-path="url(#${id})"/>`;
    g += `<polyline points="${L.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")} ${R.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}" fill="none" stroke="#23264A" stroke-width="${fs / 5}" stroke-linejoin="round"/>`;
    g += `<line x1="${(cx - mw * 0.62).toFixed(1)}" y1="${bot}" x2="${(cx + mw * 0.62).toFixed(1)}" y2="${bot}" stroke="#23264A" stroke-width="${fs / 5}"/>`;
    for (const l of o.labels || []) g += `<text x="${(cx + mw / 2 + fs * 0.5).toFixed(1)}" y="${(Y(l.y) + fs * 0.35).toFixed(1)}" font-family="var(--body), sans-serif" font-size="${fs}" font-weight="700" fill="#23264A">${esc(l.t)}</text>`;
    if (o.title) g += `<text x="${cx.toFixed(1)}" y="${(H - fs * 0.5).toFixed(1)}" text-anchor="middle" font-family="var(--body), sans-serif" font-size="${fs}" font-weight="800" fill="#23264A">${esc(o.title)}</text>`;
    return g + "</svg>";
  },

  // A proportion table: { heads: ["Hours", "Pay (£)"], rows: [[1, 8], [3, "?"]], down: [{ from: 0, to: 1, t: "× 3" }] (scale factors, left side), across: "× 8" (constant, along the top) }
  ptab(o, px = 300) {
    const nc = o.heads.length, nr = o.rows.length, W = px * 1.4, fs = Math.max(15, W / 22), nd = (o.down || []).length, padL = nd ? fs * (3.6 + 1.5 * nd) : fs * 0.6, padT = o.across ? fs * 2.4 : fs * 0.6, cw = (W - padL - fs * 0.8) / nc, rh = fs * 2.1, H = padT + rh * (nr + 1) + fs * 0.6;
    let g = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Proportion table" style="font-family:Nunito,sans-serif"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${fs * 0.5}" fill="#fff"/>`;
    const x0 = padL, y0 = padT;
    o.heads.forEach((h, c) => { const col = COL[U6.COLS[c]] || "#23264A", hf = Math.min(fs * 0.95, (cw * 0.92) / (String(h).length * 0.56)); g += `<rect x="${x0 + c * cw}" y="${y0}" width="${cw}" height="${rh}" fill="${col}" fill-opacity=".16" stroke="#23264A" stroke-width="1.5"/><text x="${x0 + c * cw + cw / 2}" y="${y0 + rh * 0.64}" font-size="${hf}" font-weight="800" text-anchor="middle" fill="#23264A">${esc(h)}</text>`; });
    o.rows.forEach((row, r) => row.forEach((v, c) => { const y = y0 + rh * (r + 1), q = v === "?" || v === "";
      g += `<rect x="${x0 + c * cw}" y="${y}" width="${cw}" height="${rh}" fill="#fff" stroke="#23264A" stroke-width="1.5"/><text x="${x0 + c * cw + cw / 2}" y="${y + rh * 0.66}" font-size="${fs * 1.1}" font-weight="800" text-anchor="middle" fill="${q ? "var(--coral)" : "#23264A"}">${q ? "?" : esc(typeof v === "number" ? U6.fmt(v) : v)}</text>`; }));
    const P = "var(--purple, #6B4FBB)";
    (o.down || []).map((a, i) => [a, i]).sort((p1, p2) => Math.abs(p1[0].to - p1[0].from) - Math.abs(p2[0].to - p2[0].from)).forEach(([a], j) => { const ya = y0 + rh * (a.from + 1.5), yb = y0 + rh * (a.to + 1.5), xl = x0 - fs * 0.3, bw = fs * (1.6 + 1.5 * j) * 2;
      g += `<path d="M${xl} ${ya} Q ${xl - bw} ${(ya + yb) / 2} ${xl} ${yb}" fill="none" stroke="${P}" stroke-width="2.2" marker-end="url(#ahp)"/><text x="${xl - bw / 2 - fs * 0.25}" y="${(ya + yb) / 2 + fs * 0.35}" font-size="${fs * 0.85}" font-weight="800" text-anchor="end" fill="${P}" stroke="#fff" stroke-width="4" paint-order="stroke">${esc(a.t)}</text>`; });
    if (o.across) { const xa = x0 + cw * 0.5, xb = x0 + cw * 1.5, yt = y0 - fs * 0.2;
      g += `<path d="M${xa} ${yt} Q ${(xa + xb) / 2} ${yt - fs * 2} ${xb} ${yt}" fill="none" stroke="var(--teal, #138A8A)" stroke-width="2.2" marker-end="url(#aht)"/><text x="${(xa + xb) / 2}" y="${yt - fs * 0.95}" font-size="${fs * 0.9}" font-weight="800" text-anchor="middle" fill="var(--teal, #138A8A)" stroke="#fff" stroke-width="4" paint-order="stroke">${esc(o.across)}</text>`; }
    return g + `<defs><marker id="ahp" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="${P}"/></marker><marker id="aht" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="var(--teal, #138A8A)"/></marker></defs></svg>`;
  },

  dnl(o, px = 300) {
    const W = px * 1.7, n = o.rows[0].vals.length, fs = Math.max(14, W / 22), lw = Math.min(W * 0.26, Math.max(...o.rows.map((r) => String(r.label).length)) * fs * 0.56 + 16);
    const H = fs * 8.6, y1 = fs * 2.8, y2 = fs * 6.2, x0 = lw + fs, x1 = W - fs * 1.4, X = (i) => x0 + (i / (n - 1)) * (x1 - x0), hid = (r, i) => (o.hide || []).some(([a, b]) => a === r && b === i);
    let g = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Double number line" style="font-family:Nunito,sans-serif"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${fs * 0.6}" fill="#fff"/>`;
    if (o.hl !== undefined) g += `<rect x="${X(o.hl) - fs * 1.6}" y="${y1 - fs * 1.9}" width="${fs * 3.2}" height="${y2 - y1 + fs * 3.8}" rx="${fs * 0.5}" fill="var(--amber, #F2B33D)" fill-opacity=".22"/>`;
    [y1, y2].forEach((y, r) => { const row = o.rows[r], c = COL[U6.COLS[r]] || "var(--ink)";
      g += `<text x="${lw - 4}" y="${y + fs * 0.35}" font-size="${fs}" font-weight="800" text-anchor="end" fill="${c}">${esc(row.label)}</text>`;
      g += `<line x1="${x0 - fs * 0.6}" y1="${y}" x2="${x1 + fs * 0.6}" y2="${y}" stroke="#23264A" stroke-width="${W / 300}" stroke-linecap="round"/>`;
      row.vals.forEach((v, i) => { const x = X(i), up = r === 0; g += `<line x1="${x}" y1="${y - fs * 0.5}" x2="${x}" y2="${y + fs * 0.5}" stroke="#23264A" stroke-width="${W / 420}"/>`;
        const t = hid(r, i) ? "?" : U6.fmt(v); g += `<text x="${x}" y="${up ? y - fs * 0.85 : y + fs * 1.55}" font-size="${fs * 1.05}" font-weight="800" text-anchor="middle" fill="${hid(r, i) ? "var(--coral)" : "#23264A"}">${t}</text>`; }); });
    (o.arrows || []).forEach((a) => { const xa = X(a.from), xb = X(a.to), ym = (y1 + y2) / 2, mid = (xa + xb) / 2;
      g += `<path d="M${xa + 4} ${ym} Q ${mid} ${ym - fs * 1.1} ${xb - 4} ${ym}" fill="none" stroke="var(--purple, #6B4FBB)" stroke-width="${W / 360}" marker-end="url(#ah)"/><text x="${mid}" y="${ym - fs * 0.7}" font-size="${fs * 0.85}" font-weight="800" text-anchor="middle" fill="var(--purple, #6B4FBB)">${esc(a.t)}</text>`; });
    return g + `<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="var(--purple, #6B4FBB)"/></marker></defs></svg>`;
  },
  // { heads: ["Flour (g)", "Sugar (g)"], rows: [[200, 50], [400, "?"]], arrows: [{ from: 0, to: 1, t: "× 2" }] }: arrows down the right-hand side
  rtab(o, px = 300) {
    const nc = o.heads.length, nr = o.rows.length, W = px * 1.3, fs = Math.max(15, W / 22), cw = (W - fs * 6) / nc, rh = fs * 2.1, H = rh * (nr + 1) + fs;
    let g = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Ratio table" style="font-family:Nunito,sans-serif"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${fs * 0.5}" fill="#fff"/>`;
    const x0 = fs * 0.5, y0 = fs * 0.5;
    o.heads.forEach((h, c) => { const col = COL[U6.COLS[c]] || "#23264A", hf = Math.min(fs * 0.95, (cw * 0.92) / (String(h).length * 0.56)); g += `<rect x="${x0 + c * cw}" y="${y0}" width="${cw}" height="${rh}" fill="${col}" fill-opacity=".16" stroke="#23264A" stroke-width="1.5"/><text x="${x0 + c * cw + cw / 2}" y="${y0 + rh * 0.5 + hf * 0.36}" font-size="${hf}" font-weight="800" text-anchor="middle" fill="${col}">${esc(h)}</text>`; });
    o.rows.forEach((row, r) => row.forEach((v, c) => { const y = y0 + rh * (r + 1), q = v === "?" || v === "";
      g += `<rect x="${x0 + c * cw}" y="${y}" width="${cw}" height="${rh}" fill="#fff" stroke="#23264A" stroke-width="1.5"/><text x="${x0 + c * cw + cw / 2}" y="${y + rh * 0.66}" font-size="${fs * 1.1}" font-weight="800" text-anchor="middle" fill="${q ? "var(--coral)" : "#23264A"}">${q ? "?" : esc(typeof v === "number" ? U6.fmt(v) : v)}</text>`; }));
    const xr = x0 + nc * cw + fs * 0.4;
    (o.arrows || []).forEach((a) => { const ya = y0 + rh * (a.from + 1.5), yb = y0 + rh * (a.to + 1.5);
      g += `<path d="M${xr} ${ya} Q ${xr + fs * 1.6} ${(ya + yb) / 2} ${xr} ${yb}" fill="none" stroke="var(--purple, #6B4FBB)" stroke-width="2.2" marker-end="url(#ah2)"/><text x="${xr + fs * 1.5}" y="${(ya + yb) / 2 + fs * 0.35}" font-size="${fs * 0.9}" font-weight="800" fill="var(--purple, #6B4FBB)">${esc(a.t)}</text>`; });
    return g + `<defs><marker id="ah2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="var(--purple, #6B4FBB)"/></marker></defs></svg>`;
  },
};

const U7 = U6; // same helpers

// ---------- Unit 7 graph spec helpers ----------
const RLG = (xr, yr, xt, yt, o = {}) => ({ rl: { xr, yr, xt, yt, ...o } });
const LN = (pts, color = "accent3", label, lx, ly, o = {}) => ({ pts, color, label, lx, ly, ...o });
const DT = (x, y, label, color = "accent1", o = {}) => ({ x, y, label, color, ...o });
// a tidy axis: the smallest "nice" top (and step) that fits v, aiming for about n steps
const niceAxis = (v, n = 8) => { const raw = v / n, p = Math.pow(10, Math.floor(Math.log10(raw || 1))), st = [1, 2, 5, 10].map((k) => k * p).find((k) => k >= raw) || 10 * p; return [0, Math.ceil(v / st) * st, st]; };
const money2 = (v) => (Number.isInteger(v) ? `£${v}` : `£${v.toFixed(2)}`);

const U8 = U7; // Unit 8 uses the same helpers
const PT = (heads, rows, o = {}) => ({ ptab: { heads, rows, ...o } });

// ---------- Unit 9 data diagrams ----------
const _T9 = (x, y, t, fs, a = "middle", c = "#23264A", w = 800) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" fill="${c}" font-weight="${w}" font-family="Nunito,sans-serif">${esc(String(t))}</text>`;
const _C9 = (c, i) => (c ? COL[c] || c : COL[["accent1", "accent3", "accent2", "accent4", "accent5"][i % 5]] || "#4A6CF7");
Object.assign(EXTRA_GRAPHS, {
  // A bar chart: { cats: ["Red", ...], vals: [..] | series: [{ name, vals, color }], xt, yt, ymax, ystep, gap (default true; false = touching bars for grouped data),
  //   hide: [i] (that bar is missing: "?"), top (write each value on its bar), line: { y, t } (dashed line, e.g. the mean), cubes (a line every 1 unit), colors: [..] (one per bar) }
  bc(o, px = 300) {
    const S = o.series || [{ vals: o.vals, color: o.color }], n = o.cats.length, all = S.flatMap((s) => s.vals.filter((v) => typeof v === "number"));
    const step = o.ystep || niceAxis(Math.max(...all, o.line ? o.line.y : 0), 6)[2], ymax = o.ymax || Math.ceil(Math.max(...all, o.line ? o.line.y : 0) / step) * step || step;
    const W = px * (o.aspect || 1.45), H = px, fs = Math.max(13, px / 17), pl = fs * (2.4 + 0.6 * String(ymax).length), pr = fs * (o.line ? 4.2 : 1), pt = fs * (S.length > 1 ? 2.4 : 1.2), pb = fs * (o.xt ? 3.4 : 2.2);
    const X0 = pl, X1 = W - pr, Y = (v) => H - pb - (v / ymax) * (H - pb - pt), bw = (X1 - X0) / n, gap = o.gap !== false;
    let g = `<svg viewBox="0 0 ${W.toFixed(0)} ${H}" role="img" aria-label="Bar chart" style="font-family:Nunito,sans-serif"><rect width="${W.toFixed(0)}" height="${H}" fill="#fff" rx="${fs * 0.4}"/>`;
    for (let v = 0; v <= ymax + 1e-9; v += step) { g += `<line x1="${X0}" y1="${Y(v)}" x2="${X1}" y2="${Y(v)}" stroke="#E1E6F0"/>` + _T9(X0 - fs * 0.4, Y(v) + fs * 0.35, +v.toFixed(2), fs, "end", "#4A4F75", 700); }
    const lab = Math.min(fs, ...o.cats.map((c) => (bw * 0.98) / Math.max(1, String(c).length * 0.55)));
    o.cats.forEach((c, i) => { g += _T9(X0 + bw * (i + 0.5), Y(0) + fs * 1.25, c, Math.max(10, lab), "middle", "#4A4F75", 700); });
    S.forEach((s, si) => s.vals.forEach((v, i) => {
      const inner = gap ? bw * 0.62 : bw, w = inner / S.length, x = X0 + bw * i + (bw - inner) / 2 + si * w, col = o.colors ? _C9(o.colors[i], i) : _C9(s.color, si);
      if ((o.hide || []).includes(i) || v === "?") { g += _T9(x + w / 2, Y(0) - fs * 0.5, "?", fs * 1.3, "middle", "var(--coral, #E5484D)"); return; }
      g += `<rect x="${x.toFixed(1)}" y="${Y(v).toFixed(1)}" width="${w.toFixed(1)}" height="${(Y(0) - Y(v)).toFixed(1)}" fill="${col}" fill-opacity=".85" stroke="#23264A" stroke-width="${gap ? 1.2 : 1.6}"/>`;
      if (o.cubes) for (let k = 1; k < v; k++) g += `<line x1="${x}" y1="${Y(k)}" x2="${x + w}" y2="${Y(k)}" stroke="#fff" stroke-width="1.5"/>`;
      if (o.top) g += _T9(x + w / 2, Y(v) - fs * 0.35, +(+v).toFixed(2), fs * 0.95);
    }));
    g += `<line x1="${X0}" y1="${Y(0)}" x2="${X1}" y2="${Y(0)}" stroke="#23264A" stroke-width="${fs / 7}"/><line x1="${X0}" y1="${Y(0)}" x2="${X0}" y2="${pt - fs * 0.3}" stroke="#23264A" stroke-width="${fs / 7}"/>`;
    if (o.line) { g += `<line x1="${X0}" y1="${Y(o.line.y)}" x2="${X1}" y2="${Y(o.line.y)}" stroke="var(--coral, #E5484D)" stroke-width="${fs / 6}" stroke-dasharray="8 6"/>` + _T9(X1 + fs * 0.3, Y(o.line.y) + fs * 0.35, o.line.t || "mean", fs * 0.9, "start", "var(--coral, #E5484D)"); }
    if (o.xt) g += _T9((X0 + X1) / 2, H - fs * 0.5, o.xt, fs);
    if (o.yt) g += `<text transform="translate(${fs * 1.05} ${((Y(0) + pt) / 2).toFixed(1)}) rotate(-90)" font-size="${fs}" text-anchor="middle" fill="#23264A" font-weight="800">${esc(o.yt)}</text>`;
    if (S.length > 1) S.forEach((s, si) => { const x = X0 + si * fs * 7; g += `<rect x="${x}" y="${fs * 0.5}" width="${fs}" height="${fs}" fill="${_C9(s.color, si)}" stroke="#23264A"/>` + _T9(x + fs * 1.3, fs * 1.35, s.name, fs * 0.9, "start"); });
    return g + "</svg>";
  },
  // A pie chart: { cats, vals, colors, show: "name" | "pct" | "frac" | "val" | "none" (written in the sector), legend (default true), title, hide: [i] (no label: "?") }
  pie(o, px = 300) {
    const legend = o.legend !== false, W = px * (legend ? 1.65 : 1.05), H = px, fs = Math.max(13, px / 17), r = H * 0.42, cx = legend ? r + fs : W / 2, cy = H / 2, tot = o.vals.reduce((a, b) => a + b, 0);
    let g = `<svg viewBox="0 0 ${W.toFixed(0)} ${H}" role="img" aria-label="Pie chart" style="font-family:Nunito,sans-serif"><rect width="${W.toFixed(0)}" height="${H}" fill="#fff" rx="${fs * 0.4}"/>`, a0 = -Math.PI / 2;
    const G = (a, b) => (b ? G(b, a % b) : a);
    o.vals.forEach((v, i) => { const a1 = a0 + (v / tot) * 2 * Math.PI, col = o.colors ? _C9(o.colors[i], i) : _C9(null, i), big = a1 - a0 > Math.PI ? 1 : 0;
      const p = (a, rr = r) => `${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
      g += v >= tot ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" fill-opacity=".85" stroke="#23264A" stroke-width="2"/>` : `<path d="M${cx} ${cy} L${p(a0)} A${r} ${r} 0 ${big} 1 ${p(a1)} Z" fill="${col}" fill-opacity=".85" stroke="#23264A" stroke-width="2" stroke-linejoin="round"/>`;
      const show = o.show || "none", am = (a0 + a1) / 2, gd = G(v, tot);
      const t = (o.hide || []).includes(i) ? "?" : show === "name" ? o.cats[i] : show === "pct" ? `${+((v / tot) * 100).toFixed(1)}%` : show === "frac" ? (gd === tot / gd ? "1" : `${v / gd}/${tot / gd}`) : show === "val" ? v : "";
      if (t !== "" && v / tot >= 0.06) { const [tx, ty] = p(am, r * 0.62).split(" ").map(Number); g += `<text x="${tx}" y="${ty + fs * 0.35}" font-size="${fs * (v / tot < 0.12 ? 0.8 : 1)}" text-anchor="middle" font-weight="800" fill="#23264A" stroke="#fff" stroke-width="3" paint-order="stroke">${esc(String(t))}</text>`; }
      a0 = a1; });
    if (legend) o.cats.forEach((c, i) => { const y = cy - (o.cats.length * fs * 1.6) / 2 + i * fs * 1.6, x = cx + r + fs * 1.4; g += `<rect x="${x}" y="${y}" width="${fs}" height="${fs}" fill="${o.colors ? _C9(o.colors[i], i) : _C9(null, i)}" fill-opacity=".85" stroke="#23264A"/>` + _T9(x + fs * 1.4, y + fs * 0.85, c, fs * 0.95, "start"); });
    if (o.title) g += _T9(cx, fs * 1.1, o.title, fs);
    return g + "</svg>";
  },
  // A tally chart: { heads: ["Colour", "Tally", "Frequency"], rows: [["Red", 7, 7], ["Blue", 12, "?"]] }: a number in the tally column is drawn as tally marks ("?" or "" is left to fill)
  tally(o, px = 300) {
    const nc = o.heads.length, nr = o.rows.length, maxT = Math.max(5, ...o.rows.map((r) => (typeof r[1] === "number" ? r[1] : 0))), W = px * 1.5, fs = Math.max(14, W / 24), rh = fs * 2.1, H = rh * (nr + 1) + fs;
    const tw = Math.max(W * 0.38, (Math.ceil(maxT / 5) * 3.6 + 1) * fs * 0.62), ow = (W - fs - tw) / (nc - 1), cw = (c) => (c === 1 ? tw : ow), cx = (c) => fs * 0.5 + (c > 1 ? ow + tw + (c - 2) * ow : c * ow);
    let g = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Tally chart" style="font-family:Nunito,sans-serif"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${fs * 0.5}" fill="#fff"/>`, y0 = fs * 0.5;
    o.heads.forEach((h, c) => { g += `<rect x="${cx(c)}" y="${y0}" width="${cw(c)}" height="${rh}" fill="${(o.hc || []).includes(c) ? "#2E7D5B" : COL.accent1 || "#4A6CF7"}" fill-opacity="${(o.hc || []).includes(c) ? ".22" : ".14"}" stroke="#23264A" stroke-width="1.5"/>` + _T9(cx(c) + cw(c) / 2, y0 + rh * 0.66, h, Math.min(fs, (cw(c) * 0.92) / (String(h).length * 0.56))); });
    o.rows.forEach((row, r) => row.forEach((v, c) => { const y = y0 + rh * (r + 1), q = v === "?" || v === "";
      g += `<rect x="${cx(c)}" y="${y}" width="${cw(c)}" height="${rh}" fill="#fff" stroke="#23264A" stroke-width="1.5"/>`;
      if (c === 1 && typeof v === "number") { let x = cx(c) + fs * 0.6; const yt = y + rh * 0.22, yb = y + rh * 0.78, sp = fs * 0.62;
        for (let k = 0; k < v; k++) { const inG = k % 5; if (inG < 4) { g += `<line x1="${x + inG * sp}" y1="${yt}" x2="${x + inG * sp}" y2="${yb}" stroke="#23264A" stroke-width="${fs / 7}" stroke-linecap="round"/>`; }
          else { g += `<line x1="${x - sp * 0.4}" y1="${yb - rh * 0.05}" x2="${x + 3.4 * sp}" y2="${yt + rh * 0.05}" stroke="#23264A" stroke-width="${fs / 7}" stroke-linecap="round"/>`; x += sp * 5.4; }
          if (inG < 4 && k === v - 1) {} }
      } else g += _T9(cx(c) + cw(c) / 2, y + rh * 0.68, q ? "?" : (typeof v === "number" ? U6.fmt(v) : v), Math.min(fs * 1.05, (cw(c) * 0.92) / (String(v).length * 0.56 || 1)), "middle", q ? "var(--coral, #E5484D)" : "#23264A"); }));
    return g + "</svg>";
  },
  // Number cards in a row: { vals: [..], hl: [i] (picked out, e.g. the median), cross: [i] (crossed off), label }
  cards(o, px = 300) {
    const n = o.vals.length, W = px * 1.7, fs = Math.max(14, W / 26), bw = Math.min(fs * 3.4, (W - fs) / n), H = bw * 1.05 + fs * (o.label ? 2.6 : 1);
    const x0 = (W - bw * n) / 2;
    let g = `<svg viewBox="0 0 ${W} ${H.toFixed(0)}" role="img" aria-label="Number cards" style="font-family:Nunito,sans-serif"><rect width="${W}" height="${H.toFixed(0)}" rx="${fs * 0.5}" fill="#fff"/>`;
    o.vals.forEach((v, i) => { const x = x0 + i * bw + bw * 0.06, w = bw * 0.88, y = fs * 0.5, hl = (o.hl || []).includes(i), cr = (o.cross || []).includes(i), q = v === "?";
      g += `<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="${w * 0.14}" fill="${hl ? "#FFF1C7" : "#fff"}" stroke="${hl ? "var(--amber, #F2B33D)" : "#23264A"}" stroke-width="${hl ? fs / 4 : fs / 8}"/>`;
      g += _T9(x + w / 2, y + w * 0.62, q ? "?" : U6.fmt(v), Math.min(w * 0.46, (w * 0.9) / (String(U6.fmt(v)).length * 0.6)), "middle", q ? "var(--coral, #E5484D)" : cr ? "#A0A5BF" : "#23264A");
      if (cr) g += `<line x1="${x + w * 0.15}" y1="${y + w * 0.85}" x2="${x + w * 0.85}" y2="${y + w * 0.15}" stroke="var(--coral, #E5484D)" stroke-width="${fs / 5}" stroke-linecap="round"/>`; });
    if (o.label) g += _T9(W / 2, H - fs * 0.6, o.label, fs);
    return g + "</svg>";
  },
});
const U9 = U8; // Unit 9 uses the same helpers
const BC = (cats, vals, o = {}) => ({ bc: { cats, vals, ...o } });
const PIE = (cats, vals, o = {}) => ({ pie: { cats, vals, ...o } });
const TAL = (heads, rows) => ({ tally: { heads, rows } });
const CARDS = (vals, o = {}) => ({ cards: { vals, ...o } });

Object.assign(EXTRA_GRAPHS, {
  // A table of words or numbers that shrinks long text to fit: { heads, rows, widths (relative, optional), hl: [row] (highlighted), wide (aspect, default 1.5) }
  tbl(o, px = 300) {
    const nc = o.heads.length, nr = o.rows.length, W = px * (o.wide || 1.5), fs = Math.max(14, W / (nr < 3 ? 17 : 21)), rh = fs * 2.2, H = rh * (nr + 1) + fs;
    const len = (v) => String(v).length, wts = o.widths || o.heads.map((h, c) => Math.max(3, len(h) * 0.75, ...o.rows.map((r) => len(r[c])))), tw = wts.reduce((a, b) => a + b, 0);
    const cw = wts.map((w) => ((W - fs) * w) / tw), cx = cw.map((_, c) => fs * 0.5 + cw.slice(0, c).reduce((a, b) => a + b, 0));
    const fit = (t, w, f) => Math.min(f, (w * 0.92) / Math.max(1, len(t) * 0.55));
    let g = `<svg viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" role="img" aria-label="Table" style="font-family:Nunito,sans-serif"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${fs * 0.5}" fill="#fff"/>`, y0 = fs * 0.5;
    const txt = (v) => (typeof v === "number" ? U6.fmt(v) : String(v)), hf = Math.min(...o.heads.map((h, c) => fit(h, cw[c], fs))), bf = Math.min(...o.rows.flatMap((row) => row.map((v, c) => fit(txt(v), cw[c], fs * 1.05))));
    o.heads.forEach((h, c) => { g += `<rect x="${cx[c]}" y="${y0}" width="${cw[c]}" height="${rh}" fill="${(o.hc || []).includes(c) ? "#2E7D5B" : COL.accent1 || "#4A6CF7"}" fill-opacity="${(o.hc || []).includes(c) ? ".22" : ".14"}" stroke="#23264A" stroke-width="1.5"/>` + _T9(cx[c] + cw[c] / 2, y0 + rh * 0.66, h, hf); });
    o.rows.forEach((row, r) => row.forEach((v, c) => { const y = y0 + rh * (r + 1), q = v === "?", t = txt(v);
      g += `<rect x="${cx[c]}" y="${y}" width="${cw[c]}" height="${rh}" fill="${(o.hl || []).includes(r) ? "#FFF1C7" : (o.hc || []).includes(c) ? "#DDF3EA" : "#fff"}" stroke="#23264A" stroke-width="1.5"/>` + _T9(cx[c] + cw[c] / 2, y + rh * 0.68, t, q ? Math.max(bf, fs) : bf, "middle", q ? "var(--coral, #E5484D)" : "#23264A", c === 0 ? 800 : 700); }));
    return g + "</svg>";
  },
});
const TBL = (heads, rows, o = {}) => ({ tbl: { heads, rows, ...o } });

(() => { const st = document.createElement("style"); st.textContent = `
.col > .svgwrap:has(svg[aria-label="Table"]), .col > .svgwrap:has(svg[aria-label="Tally chart"]), .col > .svgwrap:has(svg[aria-label="Number cards"]) { width: min(100%, 560px) !important; }
.col > .svgwrap:has(svg[aria-label="Bar chart"]), .col > .svgwrap:has(svg[aria-label="Pie chart"]) { width: min(100%, 520px, 60vh) !important; }
.col > .svgwrap:has(svg[aria-label="Scatter graphs"]) { width: min(100%, 640px, 85vh) !important; }
.col > .svgwrap:has(svg[aria-label="Scatter graph"]) { width: min(100%, 600px, 78vh) !important; }
.pp .svgwrap svg[aria-label="Scatter graph"] { width: min(100%, 100vh); height: auto; display: block; margin: 0 auto; }
.slide:has(.sbw-btn) svg[aria-label="Scatter graph"] { max-height: 43vh; }
.sbody:has(> .col > ol.mid):has(> .svgwrap svg[aria-label="Shapes"]) { flex-direction: column; gap: 10px; }
.sbody:has(> .col > ol.mid):has(> .svgwrap svg[aria-label="Shapes"]) > .col { flex: none; }
.sbody:has(> .col > ol.mid):has(> .svgwrap svg[aria-label="Shapes"]) > .svgwrap { width: 100% !important; flex: 1; min-height: 0; }
.sbody:has(> .col > ol.mid) > .svgwrap svg[aria-label="Shapes"] { max-height: 100% !important; height: 100%; width: auto; }
.slide svg[aria-label="Bearing diagrams"] { max-height: 420px; max-width: 100%; width: auto; margin: 0 auto; display: block; }
.slide svg[aria-label="Bearing diagram"] { max-height: 440px; max-width: 100%; width: auto; margin: 0 auto; display: block; }
.col > .svgwrap > svg[aria-label="Bearing diagram"] { max-height: 392px; }
.sec-graph [data-anim] svg[aria-label="Bearing diagram"] { background: #fff; border-radius: 22px; max-height: none; }
.slide svg[aria-label="Circle diagram"] { max-height: 440px; max-width: 100%; width: auto; margin: 0 auto; display: block; }
.col > .svgwrap > svg[aria-label="Circle diagram"] { max-height: 392px; }
.sec-graph [data-anim] svg[aria-label="Circle diagram"] { background: #fff; border-radius: 22px; max-height: none; }
.slide svg[aria-label="Shapes"], .slide svg[aria-label="Polygon diagram"] { max-height: 420px; max-width: 100%; width: auto; margin: 0 auto; display: block; }
.col > .svgwrap > svg[aria-label="Shapes"], .col > .svgwrap > svg[aria-label="Polygon diagram"] { max-height: 382px; }
.pp .svgwrap svg[aria-label="Bar chart"], .pp .svgwrap svg[aria-label="Pie chart"] { width: min(100%, 80vh); height: auto; display: block; margin: 0 auto; }
.sec-graph [data-anim] svg { width: 100%; height: auto; }
.sec-graph [data-anim] svg[aria-label="Polygon diagram"], .sec-graph [data-anim] svg[aria-label="Shapes"] { background: #fff; border-radius: 22px; max-height: none; }
.sec-graph [data-anim] svg[aria-label="Shapes"] { width: auto !important; height: 466px !important; max-width: 100%; margin: 0 auto; }
`; document.head.appendChild(st); })();

Object.assign(EXTRA_GRAPHS, {
  // Pie charts side by side: { pies: [{ title, vals, show, hide }], cats (shared legend), colors }
  pies(o, px = 300) {
    const n = o.pies.length, fs = Math.max(13, px / 17), pw = px, W = pw * n + fs * (n - 1), lh = fs * 1.6, H = px + fs * 1.6 + lh * Math.ceil(o.cats.length / 4) + fs * 0.6;
    let g = `<svg viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" role="img" aria-label="Pie chart" style="font-family:Nunito,sans-serif"><rect width="${W.toFixed(0)}" height="${H.toFixed(0)}" fill="#fff" rx="${fs * 0.4}"/>`;
    o.pies.forEach((p, i) => { const inner = EXTRA_GRAPHS.pie({ cats: o.cats, vals: p.vals, show: p.show || o.show, hide: p.hide, colors: o.colors, legend: false }, px).replace("<svg ", `<svg x="${(i * (pw + fs)).toFixed(1)}" y="0" width="${pw}" height="${px}" `);
      g += inner + _T9(i * (pw + fs) + pw / 2, px + fs * 1.2, p.title || "", fs); });
    const per = Math.min(4, o.cats.length), cw = W / per;
    o.cats.forEach((c, i) => { const x = (i % per) * cw + fs * 0.6, y = px + fs * 1.9 + Math.floor(i / per) * lh; g += `<rect x="${x}" y="${y}" width="${fs}" height="${fs}" fill="${o.colors ? _C9(o.colors[i], i) : _C9(null, i)}" fill-opacity=".85" stroke="#23264A"/>` + _T9(x + fs * 1.4, y + fs * 0.85, c, fs * 0.95, "start"); });
    return g + "</svg>";
  },
});
const PIES = (cats, pies, o = {}) => ({ pies: { cats, pies, ...o } });
Object.assign(EXTRA_GRAPHS, {
  // A bar model for means: { rows: [{ label, segs: [{ w, t, c }] }], brace (text to the right of all rows), top (text above) }: each seg is ONE box, width ∝ w
  bmod(o, px = 300) {
    const fs = Math.max(14, px / 9), rh = fs * 2.6, gap = fs * 0.6, lw = Math.max(...o.rows.map((r) => String(r.label || "").length)) * fs * 0.56 + (o.rows.some((r) => r.label) ? fs * 0.8 : 0);
    const bwid = o.brace ? fs * 1.4 + String(o.brace).length * fs * 0.55 : fs * 0.4, area = px * 1.5, T = Math.max(...o.rows.map((r) => r.segs.reduce((a, s) => a + s.w, 0))), u = area / T;
    const top = o.top ? fs * 1.8 : fs * 0.4, W = lw + area + bwid + fs * 0.4, H = top + o.rows.length * (rh + gap) - gap + fs * 0.5;
    let g = `<svg viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" role="img" aria-label="Bar model" style="font-family:Nunito,sans-serif"><rect width="${W.toFixed(0)}" height="${H.toFixed(0)}" fill="#fff" rx="${fs * 0.4}"/>`;
    if (o.top) g += _T9(lw + area / 2, fs * 1.25, o.top, fs);
    o.rows.forEach((r, ri) => { const y = top + ri * (rh + gap); let x = lw;
      if (r.label) g += _T9(lw - fs * 0.5, y + rh * 0.62, r.label, fs * 0.95, "end");
      r.segs.forEach((s, si) => { const w = s.w * u, t = String(s.t ?? ""), f = Math.min(fs * 1.05, (w * 0.9) / Math.max(1, t.length * 0.58));
        g += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${rh.toFixed(1)}" fill="${_C9(s.c, si)}" fill-opacity="${s.c === "none" ? 0 : 0.8}" stroke="#23264A" stroke-width="2"/>`;
        if (t) g += _T9(x + w / 2, y + rh / 2 + f * 0.36, t, f, "middle", t === "?" ? "var(--coral, #E5484D)" : "#23264A");
        x += w; }); });
    if (o.brace) { const x = lw + area + fs * 0.35, y0 = top, y1 = H - fs * 0.5; g += `<path d="M${x} ${y0} h${fs * 0.4} V${y1} h${-fs * 0.4}" fill="none" stroke="#23264A" stroke-width="2"/>` + _T9(x + fs * 0.75, (y0 + y1) / 2 + fs * 0.35, o.brace, fs, "start"); }
    return g + "</svg>";
  },
});
const BMOD = (rows, o = {}) => ({ bmod: { rows: rows.map(([label, segs]) => ({ label, segs })), ...o } });
Object.assign(EXTRA_GRAPHS, {
  // A scatter graph: { pts: [[x, y], ...], xt, yt, xmin, xmax, ymin, ymax, xstep, ystep, hl: [i] (ringed points), out: [i] (outliers, ringed in coral),
  //   lobf: { x1, y1, x2, y2 } (a line of best fit, clipped to the grid), guide: [{ x } | { y }] (dashed reading lines to and from the line),
  //   vl: [{ x, t }], hz: [{ y, t }] (dashed labelled lines, e.g. medians), q: [[x, y]] (points to plot, shown as "?" rings), aspect }
  scatter(o, px = 300) {
    const W = px * (o.aspect || 1.35), H = px, fs = Math.max(13, px / 17);
    const xmin = o.xmin ?? 0, ymin = o.ymin ?? 0, xmax = o.xmax, ymax = o.ymax, xs = o.xstep || niceAxis(xmax - xmin, 6)[2], ys = o.ystep || niceAxis(ymax - ymin, 6)[2];
    const pl = fs * (2.6 + 0.55 * String(ymax).length), pr = fs * 1.2, pt = fs * 1.1, pb = fs * (o.xt ? 3.4 : 2.2);
    const X = (v) => pl + ((v - xmin) / (xmax - xmin)) * (W - pl - pr), Y = (v) => H - pb - ((v - ymin) / (ymax - ymin)) * (H - pb - pt);
    let g = `<svg viewBox="0 0 ${W.toFixed(0)} ${H}" role="img" aria-label="Scatter graph" style="font-family:Nunito,sans-serif"><rect width="${W.toFixed(0)}" height="${H}" fill="#fff" rx="${fs * 0.4}"/>`;
    const r2 = (v) => +v.toFixed(2);
    const mx = (o.minor && (o.minor.x || (typeof o.minor === "number" ? o.minor : 0))) || 0, my = (o.minor && (o.minor.y || (typeof o.minor === "number" ? o.minor : 0))) || 0;
    if (mx > 1) for (let v = xmin; v < xmax - 1e-9; v += xs) for (let k = 1; k < mx; k++) g += `<line x1="${X(v + (k * xs) / mx)}" y1="${Y(ymin)}" x2="${X(v + (k * xs) / mx)}" y2="${Y(ymax)}" stroke="#CFD6E6"/>`;
    if (my > 1) for (let v = ymin; v < ymax - 1e-9; v += ys) for (let k = 1; k < my; k++) g += `<line x1="${X(xmin)}" y1="${Y(v + (k * ys) / my)}" x2="${X(xmax)}" y2="${Y(v + (k * ys) / my)}" stroke="#CFD6E6"/>`;
    for (let v = xmin; v <= xmax + 1e-9; v += xs) g += `<line x1="${X(v)}" y1="${Y(ymin)}" x2="${X(v)}" y2="${Y(ymax)}" stroke="#B9C3D9"/>` + _T9(X(v), Y(ymin) + fs * 1.25, r2(v), fs * 0.92, "middle", "#4A4F75", 700);
    for (let v = ymin; v <= ymax + 1e-9; v += ys) g += `<line x1="${X(xmin)}" y1="${Y(v)}" x2="${X(xmax)}" y2="${Y(v)}" stroke="#B9C3D9"/>` + _T9(X(xmin) - fs * 0.4, Y(v) + fs * 0.35, r2(v), fs * 0.92, "end", "#4A4F75", 700);
    const sw = fs / 7;
    g += `<line x1="${X(xmin)}" y1="${Y(ymin)}" x2="${X(xmax)}" y2="${Y(ymin)}" stroke="#23264A" stroke-width="${sw}"/><line x1="${X(xmin)}" y1="${Y(ymin)}" x2="${X(xmin)}" y2="${Y(ymax)}" stroke="#23264A" stroke-width="${sw}"/>`;
    const zig = (x, y, horiz) => { const d = fs * 0.32; return horiz ? `<path d="M${x - d * 1.5} ${y} l${d * 0.5} ${-d} l${d} ${d * 2} l${d} ${-d * 2} l${d * 0.5} ${d}" fill="none" stroke="#23264A" stroke-width="${sw}"/>` : `<path d="M${x} ${y + d * 1.5} l${d} ${-d * 0.5} l${-d * 2} ${-d} l${d * 2} ${-d} l${-d} ${-d * 0.5}" fill="none" stroke="#23264A" stroke-width="${sw}"/>`; };
    if (xmin > 0 && o.trunc !== false) g += zig(X(xmin) + fs * 1.4, Y(ymin), true);
    if (ymin > 0 && o.trunc !== false) g += zig(X(xmin), Y(ymin) - fs * 1.4, false);
    const clipL = (x, y) => [Math.max(X(xmin), Math.min(X(xmax), x)), Math.max(Y(ymax), Math.min(Y(ymin), y))];
    (o.vl || []).forEach((l) => { g += `<line x1="${X(l.x)}" y1="${Y(ymin)}" x2="${X(l.x)}" y2="${Y(ymax)}" stroke="#2E7D5B" stroke-width="${fs / 6}" stroke-dasharray="7 5"/>` + (l.t ? _T9(X(l.x) + fs * 0.3, Y(ymax) + fs * 1.1, l.t, fs * 0.85, "start", "#2E7D5B") : ""); });
    (o.hz || []).forEach((l) => { g += `<line x1="${X(xmin)}" y1="${Y(l.y)}" x2="${X(xmax)}" y2="${Y(l.y)}" stroke="#2E7D5B" stroke-width="${fs / 6}" stroke-dasharray="7 5"/>` + (l.t ? _T9(X(xmax) - fs * 0.3, Y(l.y) - fs * 0.4, l.t, fs * 0.85, "end", "#2E7D5B") : ""); });
    if (o.lobf) { const L = o.lobf, f = (x) => L.y1 + ((L.y2 - L.y1) / (L.x2 - L.x1)) * (x - L.x1);
      let xa = Math.max(xmin, Math.min(L.x1, L.x2)), xb = Math.min(xmax, Math.max(L.x1, L.x2));
      g += `<line x1="${X(xa)}" y1="${Math.max(Y(ymax), Math.min(Y(ymin), Y(f(xa))))}" x2="${X(xb)}" y2="${Math.max(Y(ymax), Math.min(Y(ymin), Y(f(xb))))}" stroke="${o.lobfColor || "#4A6CF7"}" stroke-width="${fs / 5}" stroke-linecap="round"/>`;
      (o.guide || []).forEach((gd) => { const x = gd.x !== undefined ? gd.x : L.x1 + ((gd.y - L.y1) * (L.x2 - L.x1)) / (L.y2 - L.y1), y = f(x);
        g += `<path d="M${X(x)} ${Y(ymin)} V${Y(y)} H${X(xmin)}" fill="none" stroke="var(--coral, #E5484D)" stroke-width="${fs / 6}" stroke-dasharray="6 5"/>`; }); }
    // extra labelled lines (e.g. two lines to compare): [{ x1, y1, x2, y2, c, t }]
    (o.lines || []).forEach((L) => { const f = (x) => L.y1 + ((L.y2 - L.y1) / (L.x2 - L.x1)) * (x - L.x1), cl = (yy) => Math.max(Y(ymax), Math.min(Y(ymin), yy));
      let xa = Math.max(xmin, Math.min(L.x1, L.x2)), xb = Math.min(xmax, Math.max(L.x1, L.x2));
      const yA = f(xa), yB = f(xb); if (yA > ymax || yA < ymin) xa = L.x1 + ((Math.max(ymin, Math.min(ymax, yA)) - L.y1) * (L.x2 - L.x1)) / (L.y2 - L.y1); if (yB > ymax || yB < ymin) xb = L.x1 + ((Math.max(ymin, Math.min(ymax, yB)) - L.y1) * (L.x2 - L.x1)) / (L.y2 - L.y1);
      g += `<line x1="${X(xa)}" y1="${cl(Y(f(xa)))}" x2="${X(xb)}" y2="${cl(Y(f(xb)))}" stroke="${L.c || "#4A6CF7"}" stroke-width="${fs / 5}" stroke-linecap="round"/>`;
      if (L.t) { const tx = X(xb) - fs * 0.2, ty = cl(Y(f(xb))) + (L.y2 >= L.y1 ? fs * 1.3 : -fs * 0.5); g += `<circle cx="${tx - fs * 0.45}" cy="${ty - fs * 0.35}" r="${fs * 0.62}" fill="${L.c || "#4A6CF7"}"/>` + _T9(tx - fs * 0.45, ty, L.t, fs * 0.85, "middle", "#fff", 900); } });
    // dashed distances from each cross to the line of best fit
    if (o.res && o.lobf) { const L = o.lobf, f = (x) => L.y1 + ((L.y2 - L.y1) / (L.x2 - L.x1)) * (x - L.x1); (o.pts || []).forEach(([x, y]) => { g += `<line x1="${X(x)}" y1="${Y(y)}" x2="${X(x)}" y2="${Math.max(Y(ymax), Math.min(Y(ymin), Y(f(x))))}" stroke="var(--coral, #E5484D)" stroke-width="${fs / 5}" stroke-dasharray="5 4"/>`; }); }
    (o.pts || []).forEach(([x, y], i) => { const cx = X(x), cy = Y(y), d = fs * 0.42, ring = (o.hl || []).includes(i), out = (o.out || []).includes(i);
      g += `<path d="M${cx - d} ${cy - d} L${cx + d} ${cy + d} M${cx - d} ${cy + d} L${cx + d} ${cy - d}" stroke="${o.color || "#23264A"}" stroke-width="${fs / 6.5}" stroke-linecap="round"/>`;
      if (ring || out) g += `<circle cx="${cx}" cy="${cy}" r="${fs * 0.85}" fill="none" stroke="${out ? "var(--coral, #E5484D)" : "#F2B33D"}" stroke-width="${fs / 6}"/>`; });
    (o.q || []).forEach(([x, y]) => { g += `<circle cx="${X(x)}" cy="${Y(y)}" r="${fs * 0.7}" fill="none" stroke="var(--coral, #E5484D)" stroke-width="${fs / 7}" stroke-dasharray="4 3"/>` + _T9(X(x), Y(y) + fs * 0.35, "?", fs, "middle", "var(--coral, #E5484D)"); });
    if (o.xt) g += _T9((X(xmin) + X(xmax)) / 2, H - fs * 0.5, o.xt, fs);
    if (o.yt) g += `<text transform="translate(${fs * 1.05} ${((Y(ymin) + Y(ymax)) / 2).toFixed(1)}) rotate(-90)" font-size="${fs}" text-anchor="middle" fill="#23264A" font-weight="800">${esc(o.yt)}</text>`;
    void clipL; return g + "</svg>";
  },
});

// Small scatter graphs side by side, each labelled A, B, C …: { panels: [{ pts, lab, ring }], cols, xt, yt } (0–10 on both axes, no numbers)
Object.assign(EXTRA_GRAPHS, {
  scats(o, px = 300) {
    const n = o.panels.length, cols = o.cols || Math.min(3, n), rows = Math.ceil(n / cols), P = px * 0.62, fs = Math.max(13, P / 9), gap = fs * 0.9;
    const W = cols * P + (cols - 1) * gap, H = rows * (P + fs * 1.6) + (rows - 1) * gap * 0.6;
    let g = `<svg viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" role="img" aria-label="Scatter graphs" style="font-family:Nunito,sans-serif">`;
    o.panels.forEach((pn, i) => {
      const c = i % cols, r = Math.floor(i / cols), x0 = c * (P + gap), y0 = r * (P + fs * 1.6 + gap * 0.6), m = fs * 0.5, iw = P - m * 2, top = y0 + fs * 1.5;
      const X = (v) => x0 + m + (v / 10) * iw, Y = (v) => top + iw - (v / 10) * iw;
      g += `<rect x="${x0}" y="${y0}" width="${P}" height="${P + fs * 1.6}" rx="${fs * 0.4}" fill="#fff" stroke="#D5DCE8"/>`;
      g += _T9(x0 + m, y0 + fs * 1.15, pn.lab || "ABCDEFGH"[i], fs * 1.05, "start", "#23264A", 900);
      if (pn.cap) g += _T9(x0 + P - m, y0 + fs * 1.15, pn.cap, fs * 0.75, "end", "#4A4F75", 700);
      g += `<path d="M${X(0)} ${Y(10)} V${Y(0)} H${X(10)}" fill="none" stroke="#23264A" stroke-width="${fs / 7}"/>`;
      pn.pts.forEach(([x, y], k) => { const cx = X(x), cy = Y(y), d = fs * 0.28; g += `<path d="M${cx - d} ${cy - d} L${cx + d} ${cy + d} M${cx - d} ${cy + d} L${cx + d} ${cy - d}" stroke="#23264A" stroke-width="${fs / 9}" stroke-linecap="round"/>`;
        if ((pn.ring || []).includes(k)) g += `<circle cx="${cx}" cy="${cy}" r="${fs * 0.6}" fill="none" stroke="#F2B33D" stroke-width="${fs / 8}"/>`; });
    });
    return g + "</svg>";
  },
});
const SCATS = (panels, o = {}) => ({ scats: { panels, ...o } });
// Made-up bivariate data with a chosen correlation: dir 1 (positive), -1 (negative) or 0 (none); spread 0.3 (strong) to 2 (weak). R() gives 0–1.
function U10CORR(dir, spread, n, R, o = {}) {
  const lo = o.lo ?? 0.8, hi = o.hi ?? 9.4, pts = [];
  for (let i = 0; i < n; i++) {
    const x = lo + ((hi - lo) * (i + 0.15 + R() * 0.7)) / n;
    let y = dir ? (dir > 0 ? 0.6 + 0.9 * x : 9.6 - 0.9 * x) + (R() + R() + R() - 1.5) * spread * 1.3 : 1 + R() * 8;
    pts.push([+x.toFixed(2), +Math.max(0.3, Math.min(9.7, y)).toFixed(2)]);
  }
  return pts;
}
function SCGEO(o, px) { const W = px * (o.aspect || 1.35), H = px, fs = Math.max(13, px / 17), xmin = o.xmin ?? 0, ymin = o.ymin ?? 0, pl = fs * (2.6 + 0.55 * String(o.ymax).length), pr = fs * 1.2, pt = fs * 1.1, pb = fs * (o.xt ? 3.4 : 2.2);
  return { X: (v) => pl + ((v - xmin) / (o.xmax - xmin)) * (W - pl - pr), Y: (v) => H - pb - ((v - ymin) / (o.ymax - ymin)) * (H - pb - pt), x: (sx) => xmin + ((sx - pl) / (W - pl - pr)) * (o.xmax - xmin), y: (sy) => ymin + ((H - pb - sy) / (H - pb - pt)) * (o.ymax - ymin) }; }
const SC = (pts, o = {}) => ({ scatter: { pts, ...o } });
const U10 = U9;
// Activity questions that share a diagram: in the student view, put the diagram under each listed question (keys "ci-tier-i"), not only the first.
function U10ACT(mapOrFn) {
  if (typeof document === "undefined" || typeof document.querySelectorAll !== "function" || typeof MutationObserver === "undefined") return; // not in a browser (test tools)
  let map = null;
  const put = () => Object.entries(map || (map = typeof mapOrFn === "function" ? mapOrFn() : mapOrFn)).forEach(([k, spec]) => document.querySelectorAll(`.q[data-key="a${k}"]`).forEach((el) => { if (el.querySelector(".svgwrap")) return; const qt = el.querySelector(".qt"); if (!qt) return; const d = document.createElement("div"); d.className = "svgwrap u10g"; d.style.cssText = "max-width:300px;background:#fff;border-radius:12px;padding:6px"; d.innerHTML = graph(spec, 300); qt.after(d); }));
  const go = () => { put(); new MutationObserver(put).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
}

// ---------- Unit 11 Angles in polygons: polygon diagrams ----------
// A polygon (or any straight-line figure) with angles marked. Coordinates are maths-style (y up) in any units; the figure is scaled to fit.
// { pts: [[x, y], ...], open (not closed), labels: ["A", ...] (vertex names, placed outside), fill, stroke,
//   angs: [{ at: i, t: "x" | "110°", c, right (a square), r (radius factor), show (false: label only) }]   interior angles (reflex ones too)
//   ext: [{ at: i, t, c, len }]   exterior angle at i: side (i−1 → i) carried on past i, arc to side (i → i+1)
//   diags: [[i, j], ...] (dashed lines inside), tris: [{ v: [i, j, k], c }] (shaded triangles), eq: [i, ...] (tick on side i → i+1)
//   sides: [{ i, t }] (text by side i → i+1), dots (a dot at every vertex), aspect, hlv: [i] (vertex picked out), extra: [{ a: [x, y], b: [x, y], dash, c }] (more segments),
//   texts: [{ at: [x, y], t, c }] }
Object.assign(EXTRA_GRAPHS, {
  poly(o, px = 300) {
    const P = o.pts, n = P.length, A = o.aspect || 1.35, W = px * A, H = px, fs = Math.max(13, px / 14), closed = !o.open;
    const nx = (i) => P[(i + 1) % n], pv = (i) => P[(i - 1 + n) % n], ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
    const area = P.reduce((s, p, i) => s + p[0] * nx(i)[1] - nx(i)[0] * p[1], 0) / 2, ccw = area >= 0;
    // everything that must fit: vertices and the ends of extended sides / extra segments
    const all = [...P]; const extLen = (e) => e.len || 0.45;
    const span0 = Math.max(...P.map((p) => p[0])) - Math.min(...P.map((p) => p[0])), span1 = Math.max(...P.map((p) => p[1])) - Math.min(...P.map((p) => p[1])), span = Math.max(span0, span1) || 1;
    (o.ext || []).forEach((e) => { const p = P[e.at], q = pv(e.at), a = ang(q, p), L = extLen(e) * span; all.push([p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L]); });
    (o.extra || []).forEach((s) => all.push(s.a, s.b));
    const x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0])), y0 = Math.min(...all.map((p) => p[1])), y1 = Math.max(...all.map((p) => p[1]));
    const pad = fs * (o.pad != null ? o.pad : (o.labels ? 2.4 : 1.7) + (o.sides ? 1.3 : 0)), k = Math.min((W - 2 * pad) / ((x1 - x0) || 1), (H - 2 * pad) / ((y1 - y0) || 1));
    const ox = (W - (x1 - x0) * k) / 2, oy = (H - (y1 - y0) * k) / 2;
    const X = (p) => ox + (p[0] - x0) * k, Y = (p) => H - oy - (p[1] - y0) * k, S = (p) => [X(p), Y(p)];
    const f = (v) => v.toFixed(1), sw = Math.max(2, px / 110);
    let g = `<svg viewBox="0 0 ${f(W)} ${f(H)}" role="img" aria-label="Polygon diagram" style="font-family:Nunito,sans-serif">`;
    const outline = `M${P.map((p) => S(p).map(f).join(" ")).join(" L")}${closed ? " Z" : ""}`;
    g += `<path d="${outline}" fill="${o.fill || (closed ? "#EEF3FB" : "none")}" stroke="none"/>`;
    (o.tris || []).forEach((t) => (g += `<path d="M${t.v.map((i) => S(P[i]).map(f).join(" ")).join(" L")} Z" fill="${t.c || "#F2B33D"}" fill-opacity=".32" stroke="none"/>`));
    g += `<path d="${outline}" fill="none" stroke="${o.stroke || "#23264A"}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    (o.diags || []).forEach(([i, j]) => (g += `<line x1="${f(X(P[i]))}" y1="${f(Y(P[i]))}" x2="${f(X(P[j]))}" y2="${f(Y(P[j]))}" stroke="#3E7BFA" stroke-width="${sw * 0.8}" stroke-dasharray="${sw * 3} ${sw * 2}"/>`));
    (o.extra || []).forEach((s) => (g += `<line x1="${f(X(s.a))}" y1="${f(Y(s.a))}" x2="${f(X(s.b))}" y2="${f(Y(s.b))}" stroke="${s.c || "#23264A"}" stroke-width="${sw * 0.9}" ${s.dash ? `stroke-dasharray="${sw * 3} ${sw * 2}"` : ""}/>`));
    // arcs are drawn in screen space: screen angle of a maths direction a is −a
    const arc = (c, a0, sweep, r) => { const m = Math.max(6, Math.ceil(Math.abs(sweep) / 0.12)), pts = []; for (let s = 0; s <= m; s++) { const t = a0 + (sweep * s) / m; pts.push([c[0] + r * Math.cos(t), c[1] - r * Math.sin(t)]); } return pts.map((q, i) => (i ? "L" : "M") + f(q[0]) + " " + f(q[1])).join(" "); };
    const label = (c, mid, rr, t, col) => { const tx = c[0] + rr * Math.cos(mid), ty = c[1] - rr * Math.sin(mid) + fs * 0.35; return `<text x="${f(tx)}" y="${f(ty)}" font-size="${f(fs * 0.95)}" text-anchor="middle" fill="${col}" font-weight="900" stroke="#fff" stroke-width="${f(fs / 5)}" paint-order="stroke">${esc(String(t))}</text>`; };
    const TAU = Math.PI * 2, mod = (a) => ((a % TAU) + TAU) % TAU;
    (o.angs || []).forEach((a) => {
      const p = P[a.at], c = S(p), col = a.c || "#E5484D", dA = ang(p, pv(a.at)), dB = ang(p, nx(a.at));
      let start = ccw ? dB : dA, sweep = ccw ? mod(dA - dB) : mod(dB - dA);
      if (a.out) { start += sweep; sweep = TAU - sweep; } // the angle on the outside of the vertex (reflex for a convex corner)
      const r = fs * (a.r || (a.out ? 0.95 : sweep < 0.6 ? 2.2 : 1.5)), mid = start + sweep / 2;
      if (a.show !== false) {
        if (a.right) { const u = [Math.cos(start), -Math.sin(start)], v = [Math.cos(start + sweep), -Math.sin(start + sweep)], s = fs * 0.85;
          g += `<path d="M${f(c[0] + u[0] * s)} ${f(c[1] + u[1] * s)} L${f(c[0] + (u[0] + v[0]) * s)} ${f(c[1] + (u[1] + v[1]) * s)} L${f(c[0] + v[0] * s)} ${f(c[1] + v[1] * s)}" fill="none" stroke="${col}" stroke-width="${sw * 0.8}"/>`; }
        else g += `<path d="${arc(c, start, sweep, r)}" fill="none" stroke="${col}" stroke-width="${sw * 0.9}"/>`;
      }
      if (a.t) g += label(c, mid, r + fs * (sweep > 3.3 ? 1.1 : 1.05) + (String(a.t).length > 3 ? fs * 0.35 : 0), a.t, col);
    });
    (o.arcs || []).forEach((a) => { // any angle: at point c, turning anticlockwise from the direction of point a to the direction of point b (maths coords)
      const c = S(a.c), col = a.col || "#E5484D", d1 = ang(a.c, a.a), d2 = ang(a.c, a.b), sweep = mod(d2 - d1), r = fs * (a.r || (sweep < 0.6 ? 2.2 : 1.5));
      if (a.right) { const u = [Math.cos(d1), -Math.sin(d1)], v = [Math.cos(d2), -Math.sin(d2)], s2 = fs * 0.85; g += `<path d="M${f(c[0] + u[0] * s2)} ${f(c[1] + u[1] * s2)} L${f(c[0] + (u[0] + v[0]) * s2)} ${f(c[1] + (u[1] + v[1]) * s2)} L${f(c[0] + v[0] * s2)} ${f(c[1] + v[1] * s2)}" fill="none" stroke="${col}" stroke-width="${sw * 0.8}"/>`; }
      else g += `<path d="${arc(c, d1, sweep, r)}" fill="none" stroke="${col}" stroke-width="${sw * 0.9}"/>`;
      if (a.t) g += label(c, d1 + sweep / 2, r + fs * 1.05 + (String(a.t).length > 3 ? fs * 0.35 : 0), a.t, col);
    });
    (o.ext || []).forEach((e) => {
      const p = P[e.at], q = pv(e.at), c = S(p), col = e.c || "#0F9D8A", d1 = ang(q, p), d2 = ang(p, nx(e.at)), L = extLen(e) * span;
      g += `<line x1="${f(c[0])}" y1="${f(c[1])}" x2="${f(X([p[0] + Math.cos(d1) * L, p[1] + Math.sin(d1) * L]))}" y2="${f(Y([p[0] + Math.cos(d1) * L, p[1] + Math.sin(d1) * L]))}" stroke="#23264A" stroke-width="${sw * 0.8}" stroke-dasharray="${sw * 3} ${sw * 2}"/>`;
      const start = ccw ? d1 : d2, sweep = ccw ? mod(d2 - d1) : mod(d1 - d2), r = fs * (sweep < 0.6 ? 2.2 : 1.4);
      g += `<path d="${arc(c, start, sweep, r)}" fill="none" stroke="${col}" stroke-width="${sw * 0.9}"/>`;
      if (e.t) g += label(c, start + sweep / 2, r + fs * 1.05, e.t, col);
    });
    (o.eq || []).forEach((i) => { const a = S(P[i]), b = S(nx(i)), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nrm = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], s = fs * 0.45;
      g += `<line x1="${f(m[0] - nrm[0] * s)}" y1="${f(m[1] - nrm[1] * s)}" x2="${f(m[0] + nrm[0] * s)}" y2="${f(m[1] + nrm[1] * s)}" stroke="#23264A" stroke-width="${sw * 0.8}"/>`; });
    const cx = P.reduce((s, p) => s + p[0], 0) / n, cy = P.reduce((s, p) => s + p[1], 0) / n;
    (o.sides || []).forEach((sd) => { const a = P[sd.i], b = nx(sd.i), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = Math.hypot(m[0] - cx, m[1] - cy) || 1, out = [(m[0] - cx) / d, (m[1] - cy) / d];
      const side = Math.abs(out[0]) > 0.55, anc = !side ? "middle" : out[0] > 0 ? "start" : "end"; // labels on upright sides sit beside the side, not across it
      g += `<text x="${f(X(m) + out[0] * fs * (side ? 0.5 : 1.1))}" y="${f(Y(m) - out[1] * fs * (side ? 0.5 : 1.1) + fs * 0.35)}" font-size="${f(fs * 0.85)}" text-anchor="${anc}" fill="#23264A" font-weight="800" paint-order="stroke" stroke="#fff" stroke-width="${f(fs * 0.25)}" stroke-linejoin="round">${esc(String(sd.t))}</text>`; });
    if (o.dots || o.hlv) P.forEach((p, i) => { const hl = (o.hlv || []).includes(i); if (o.dots || hl) g += `<circle cx="${f(X(p))}" cy="${f(Y(p))}" r="${f(hl ? fs * 0.38 : fs * 0.22)}" fill="${hl ? "#F2B33D" : "#23264A"}"/>`; });
    (o.labels || []).forEach((t, i) => { if (!t) return; const p = P[i], dA = ang(p, pv(i)), dB = ang(p, nx(i)), start = ccw ? dB : dA, sweep = ccw ? mod(dA - dB) : mod(dB - dA), out = start + sweep / 2 + Math.PI;
      const ho = (o.angs || []).some((q) => q.at === i && q.out), dd = ho ? 1.7 : 1.15, oo = ho ? out - 1.1 : out; g += `<text x="${f(X(p) + Math.cos(oo) * fs * dd)}" y="${f(Y(p) - Math.sin(oo) * fs * dd + fs * 0.38)}" font-size="${f(fs)}" text-anchor="middle" fill="#23264A" font-weight="900" font-style="italic">${esc(t)}</text>`; });
    (o.texts || []).forEach((t) => (g += `<text x="${f(X(t.at))}" y="${f(Y(t.at) + fs * 0.35)}" font-size="${f(fs * 0.9)}" text-anchor="middle" fill="${t.c || "#23264A"}" font-weight="800">${esc(String(t.t))}</text>`));
    return g + "</svg>";
  },
  // Several small figures in a row or grid, each with a letter: { panels: [{ ...poly spec, lab, cap }], cols }
  polys(o, px = 300) {
    const n = o.panels.length, cols = o.cols || Math.min(4, n), rows = Math.ceil(n / cols), P = px * 0.62, A = o.pa || 1, Pw = P * A, fs = Math.max(13, P / 9), gap = fs * 0.7;
    const W = cols * Pw + (cols - 1) * gap, H = rows * (P + fs * 1.5) + (rows - 1) * gap;
    let g = `<svg viewBox="-2 -2 ${(W + 4).toFixed(0)} ${(H + 4).toFixed(0)}" role="img" aria-label="Shapes" style="font-family:Nunito,sans-serif">`;
    o.panels.forEach((pn, i) => { const c = i % cols, r = Math.floor(i / cols), x0 = c * (Pw + gap), y0 = r * (P + fs * 1.5 + gap);
      g += `<rect x="${x0}" y="${y0}" width="${Pw}" height="${P + fs * 1.5}" rx="${fs * 0.4}" fill="#fff" stroke="#D5DCE8"/>` + _T9(x0 + fs * 0.6, y0 + fs * 1.2, pn.lab || "ABCDEFGHIJKL"[i], fs * 1.05, "start", "#23264A", 900);
      if (pn.cap) g += _T9(x0 + Pw - fs * 0.5, y0 + fs * 1.2, pn.cap, fs * 0.75, "end", "#4A4F75", 700);
      const inner = (pn.curve ? EXTRA_GRAPHS.curvy(pn, P * 0.9) : EXTRA_GRAPHS.poly({ aspect: A, pad: pn.labels || pn.angs ? undefined : 0.6, ...pn }, P * 0.9)).replace("<svg ", `<svg x="${(x0 + Pw * 0.05).toFixed(1)}" y="${(y0 + fs * 1.35).toFixed(1)}" width="${(Pw * 0.9).toFixed(1)}" height="${(P * 0.9).toFixed(1)}" `);
      g += inner; });
    return g + "</svg>";
  },
  // A shape with curved parts, for non-examples: { d: "svg path in a 0–100 box" }
  curvy(o, px = 300) { return `<svg viewBox="-8 -8 116 116" role="img" aria-label="Curved shape"><path d="${o.curve}" fill="#EEF3FB" stroke="#23264A" stroke-width="3" stroke-linejoin="round"/></svg>`; },
});
const POLY = (pts, o = {}) => ({ poly: { pts, ...o } });
// The screen mapping poly() uses for a figure whose bounds are fixed by o.box = [[x0, y0], [x1, y1]] (draw with extra: POLYBOX(box) so the figure never rescales)
const POLYBOX = (b) => [{ a: b[0], b: b[1], c: "transparent" }];
function POLYGEO(box, px, aspect = 1.35, labels = false) { const W = px * aspect, H = px, fs = Math.max(13, px / 14), pad = fs * (labels ? 2.4 : 1.7), [[x0, y0], [x1, y1]] = box, k = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0)), ox = (W - (x1 - x0) * k) / 2, oy = (H - (y1 - y0) * k) / 2;
  return { x: (sx) => x0 + (sx - ox) / k, y: (sy) => y0 + (H - oy - sy) / k }; }
const POLYS = (panels, o = {}) => ({ polys: { panels, ...o } });
// A regular polygon with n sides, radius r, first vertex at angle rot (degrees, maths style)
const REG = (n, r = 1, rot = 90 + 180 / n * (n % 2 ? 0 : 1)) => [...Array(n)].map((_, i) => { const a = ((rot + (360 * i) / n) * Math.PI) / 180; return [+(r * Math.cos(a)).toFixed(4), +(r * Math.sin(a)).toFixed(4)]; });
const U11 = U10;
const U11ACT = U10ACT;
// A triangle with angle A at (0, 0) and angle B at (base, 0) (degrees): [[0, 0], [base, 0], C]
const TRI = (A, B, base = 6) => { const a = (A * Math.PI) / 180, b = (B * Math.PI) / 180, t = (base * Math.sin(b)) / Math.sin(a + b); return [[0, 0], [base, 0], [+(t * Math.cos(a)).toFixed(4), +(t * Math.sin(a)).toFixed(4)]]; };

// ---------- Unit 12 Bearings: bearing diagrams ----------
// { pts: [{ n: "A", at: [x, y], north (draw a north line), dot (default true), lab (default n), lp: label direction in degrees (bearing) }],
//   lines: [{ a: "A" | [x, y], b, dash, arrow, c, t, w }], rays: [{ at, b: bearing, len, dash, c, arrow }],
//   bears: [{ at, to: "B" | bearing, t, c, r }]  (arc clockwise from north at "at" to the direction of "to"),
//   angs: [{ at, from: "N" | "S" | "E" | "W" | name | bearing, to, t, c, r, right }]  (arc clockwise from "from" to "to"),
//   grid: { kind: "polar", rings, step, labels, labelEvery, ringLabels, unit, at } | { kind: "sq", x0, x1, y0, y1 } | { kind: "iso", n },
//   compass: { at, r, eight }, circles: [{ c, r, dash, c2 }], texts: [{ at, t, c }], box: [[x0, y0], [x1, y1]], aspect, nl (north-line length) }
const BRG = (b) => [Math.sin((b * Math.PI) / 180), Math.cos((b * Math.PI) / 180)]; // the unit vector for a bearing
const BRGOF = (p, q) => ((Math.atan2(q[0] - p[0], q[1] - p[1]) * 180) / Math.PI + 360) % 360; // the bearing of q from p
Object.assign(EXTRA_GRAPHS, {
  bear(o, px = 300) {
    const A = o.aspect || 1.35, W = px * A, H = px, fs = Math.max(13, px / 15), sw = Math.max(2, px / 120), f = (v) => v.toFixed(1);
    const P = {}; (o.pts || []).forEach((p) => (P[p.n] = p.at)); const pt = (x) => (Array.isArray(x) ? x : P[x]);
    const dirOf = (at, x) => (typeof x === "number" ? x : x === "N" ? 0 : x === "E" ? 90 : x === "S" ? 180 : x === "W" ? 270 : BRGOF(pt(at), pt(x)));
    const all = []; Object.values(P).forEach((p) => all.push(p)); (o.lines || []).forEach((l) => all.push(pt(l.a), pt(l.b)));
    const span0 = all.length ? Math.max(1e-9, Math.max(...all.map((p) => p[0])) - Math.min(...all.map((p) => p[0])), Math.max(...all.map((p) => p[1])) - Math.min(...all.map((p) => p[1]))) : 1;
    const NL = o.nl || Math.max(0.6, span0 * 0.3);
    (o.pts || []).forEach((p) => { if (p.north) all.push([p.at[0], p.at[1] + NL * 1.25]); });
    (o.rays || []).forEach((r) => { const v = BRG(r.b), p = pt(r.at); all.push([p[0] + v[0] * (r.len || NL * 2), p[1] + v[1] * (r.len || NL * 2)]); });
    (o.circles || []).forEach((c) => { const p = pt(c.c); all.push([p[0] - c.r, p[1] - c.r], [p[0] + c.r, p[1] + c.r]); });
    if (o.grid && o.grid.kind === "polar") { const c = o.grid.at || [0, 0], R = o.grid.rings; all.push([c[0] - R * 1.18, c[1] - R * 1.18], [c[0] + R * 1.18, c[1] + R * 1.18]); }
    if (o.grid && o.grid.kind === "sq") all.push([o.grid.x0, o.grid.y0], [o.grid.x1, o.grid.y1]);
    if (o.compass) { const c = o.compass.at || [0, 0], R = o.compass.r || 1; all.push([c[0] - R * 1.3, c[1] - R * 1.3], [c[0] + R * 1.3, c[1] + R * 1.3]); }
    if (o.box) all.push(o.box[0], o.box[1]);
    const x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0])), y0 = Math.min(...all.map((p) => p[1])), y1 = Math.max(...all.map((p) => p[1]));
    const pad = fs * (o.pad != null ? o.pad : 1.8), k = Math.min((W - 2 * pad) / ((x1 - x0) || 1), (H - 2 * pad) / ((y1 - y0) || 1)), ox = (W - (x1 - x0) * k) / 2, oy = (H - (y1 - y0) * k) / 2;
    const X = (p) => ox + (p[0] - x0) * k, Y = (p) => H - oy - (p[1] - y0) * k, S = (p) => [X(p), Y(p)];
    const T = (x, y, t, sz, col, wt = 900, anc = "middle", st = true) => `<text x="${f(x)}" y="${f(y)}" font-size="${f(sz)}" text-anchor="${anc}" fill="${col}" font-weight="${wt}"${st ? ` stroke="#fff" stroke-width="${f(sz / 5)}" paint-order="stroke"` : ""}>${esc(String(t))}</text>`;
    const ln = (a, b, col, w, dash) => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round"${dash ? ` stroke-dasharray="${f(w * 3)} ${f(w * 2)}"` : ""}/>`;
    const head = (a, b, col, s) => { const d = Math.atan2(b[1] - a[1], b[0] - a[0]), l = s; return `<path d="M${f(b[0])} ${f(b[1])} L${f(b[0] - l * Math.cos(d - 0.42))} ${f(b[1] - l * Math.sin(d - 0.42))} L${f(b[0] - l * Math.cos(d + 0.42))} ${f(b[1] - l * Math.sin(d + 0.42))} Z" fill="${col}"/>`; };
    // a clockwise arc (screen space) from bearing b0 through sweep degrees, centre c (screen), radius r
    const carc = (c, b0, sw_, r) => { const m = Math.max(8, Math.ceil(Math.abs(sw_) / 6)), q = []; for (let s = 0; s <= m; s++) { const b = ((b0 + (sw_ * s) / m) * Math.PI) / 180; q.push([c[0] + r * Math.sin(b), c[1] - r * Math.cos(b)]); } return q.map((p, i) => (i ? "L" : "M") + f(p[0]) + " " + f(p[1])).join(" "); };
    let g = `<svg viewBox="0 0 ${f(W)} ${f(H)}" role="img" aria-label="Bearing diagram" style="font-family:Nunito,sans-serif">`;
    if (o.grid && o.grid.kind === "polar") { const c = S(o.grid.at || [0, 0]), R = o.grid.rings, st = o.grid.step || 30;
      for (let i = 1; i <= R; i++) g += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(i * k)}" fill="none" stroke="#C9D3E3" stroke-width="${f(sw * 0.6)}"/>`;
      for (let b = 0; b < 360; b += st) { const v = BRG(b), e = [c[0] + v[0] * R * k, c[1] - v[1] * R * k]; g += ln(c, e, "#C9D3E3", sw * 0.6);
        if (o.grid.labels !== false && b % (o.grid.labelEvery || st) === 0) g += T(c[0] + v[0] * (R * k + fs * 1.1), c[1] - v[1] * (R * k + fs * 1.1) + fs * 0.32, String(b).padStart(3, "0") + "°", fs * 0.62, "#6B7393", 700, "middle", false); }
      if (o.grid.ringLabels) for (let i = 1; i <= R; i++) g += T(c[0] + fs * 0.25, c[1] - i * k + fs * 0.9, i * (o.grid.unit || 1), fs * 0.55, "#8A93B0", 700, "start", false); }
    if (o.grid && o.grid.kind === "sq") { for (let x = Math.ceil(o.grid.x0); x <= o.grid.x1; x++) g += ln(S([x, o.grid.y0]), S([x, o.grid.y1]), x === 0 && o.grid.axes ? "#8A93B0" : "#DCE3EE", sw * 0.55);
      for (let y = Math.ceil(o.grid.y0); y <= o.grid.y1; y++) g += ln(S([o.grid.x0, y]), S([o.grid.x1, y]), y === 0 && o.grid.axes ? "#8A93B0" : "#DCE3EE", sw * 0.55); }
    if (o.grid && o.grid.kind === "iso") { const n = o.grid.n || 6, h = Math.sqrt(3) / 2; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const p = [i + (j % 2 ? 0.5 : 0), j * h]; if (Math.abs(p[0]) <= n && Math.abs(p[1]) <= n * h) g += `<circle cx="${f(X(p))}" cy="${f(Y(p))}" r="${f(sw * 0.9)}" fill="#AAB4C8"/>`; } }
    (o.circles || []).forEach((cc) => { const c = S(pt(cc.c)); g += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(cc.r * k)}" fill="${cc.fill || "none"}" fill-opacity=".18" stroke="${cc.col || "#8B5CF6"}" stroke-width="${f(sw)}"${cc.dash ? ` stroke-dasharray="${f(sw * 3)} ${f(sw * 2)}"` : ""}/>`; });
    if (o.compass) { const c = S(o.compass.at || [0, 0]), R = (o.compass.r || 1) * k, dirs = o.compass.eight ? ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] : ["N", "E", "S", "W"];
      dirs.forEach((d, i) => { const b = (360 / dirs.length) * i, v = BRG(b), main = d.length === 1, r = main ? R : R * 0.72, e = [c[0] + v[0] * r, c[1] - v[1] * r];
        g += ln(c, e, main ? "#23264A" : "#6B7393", sw * (main ? 1 : 0.7)); g += T(c[0] + v[0] * (r + fs * 0.9), c[1] - v[1] * (r + fs * 0.9) + fs * 0.35, d, fs * (main ? 0.95 : 0.75), main ? "#23264A" : "#4A4F75"); }); }
    (o.lines || []).forEach((l) => { const a = S(pt(l.a)), b = S(pt(l.b)); g += ln(a, b, l.c || "#23264A", sw * (l.w || 1), l.dash); if (l.arrow) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g += head(a, [m[0] + (b[0] - a[0]) * 0.06, m[1] + (b[1] - a[1]) * 0.06], l.c || "#23264A", fs * 0.7); }
      if (l.t) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nrm = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d], s = l.side || 1; g += T(m[0] + nrm[0] * fs * 0.95 * s, m[1] + nrm[1] * fs * 0.95 * s + fs * 0.33, l.t, fs * 0.8, "#23264A", 800); } });
    (o.rays || []).forEach((r) => { const p = pt(r.at), v = BRG(r.b), L = r.len || NL * 2, a = S(p), b = S([p[0] + v[0] * L, p[1] + v[1] * L]); g += ln(a, b, r.c || "#3E7BFA", sw, r.dash); if (r.arrow !== false) g += head(a, b, r.c || "#3E7BFA", fs * 0.65); });
    (o.pts || []).forEach((p) => { if (!p.north) return; const a = S(p.at), b = S([p.at[0], p.at[1] + NL]); g += ln(a, b, "#23264A", sw * 0.9) + head(a, b, "#23264A", fs * 0.6) + T(b[0], b[1] - fs * 0.45, "N", fs * 0.8, "#23264A"); });
    const arcAt = (at, b0, b1, t, col, r0, right) => { const c = S(pt(at)), sweep = ((b1 - b0) % 360 + 360) % 360, r = r0 || fs * (sweep < 40 ? 2.4 : 1.6);
      if (right) { const u = BRG(b0), v = BRG(b1), s = fs * 0.85; g += `<path d="M${f(c[0] + u[0] * s)} ${f(c[1] - u[1] * s)} L${f(c[0] + (u[0] + v[0]) * s)} ${f(c[1] - (u[1] + v[1]) * s)} L${f(c[0] + v[0] * s)} ${f(c[1] - v[1] * s)}" fill="none" stroke="${col}" stroke-width="${f(sw * 0.8)}"/>`; }
      else g += `<path d="${carc(c, b0, sweep, r)}" fill="none" stroke="${col}" stroke-width="${f(sw * 0.9)}"/>`;
      if (t) { const m = ((b0 + sweep / 2) * Math.PI) / 180, rr = r + fs * (String(t).length > 3 ? 1.5 : 1.1); g += T(c[0] + rr * Math.sin(m), c[1] - rr * Math.cos(m) + fs * 0.35, t, fs * 0.9, col); } };
    (o.bears || []).forEach((b) => arcAt(b.at, 0, dirOf(b.at, b.to), b.t, b.c || "#E5484D", b.r ? b.r * fs : 0));
    (o.angs || []).forEach((a) => arcAt(a.at, dirOf(a.at, a.from), dirOf(a.at, a.to), a.t, a.c || "#0F9D8A", a.r ? a.r * fs : 0, a.right));
    (o.pts || []).forEach((p) => { const c = S(p.at); if (p.dot !== false) g += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(fs * 0.24)}" fill="#23264A"/>`;
      const lab = p.lab === undefined ? p.n : p.lab; if (lab) { const lp = p.lp != null ? p.lp : 225, v = BRG(lp); const ls = p.ls || 1; g += T(c[0] + v[0] * fs * 1.05 * ls, c[1] - v[1] * fs * 1.05 * ls + fs * 0.36 * ls, lab, fs * ls, "#23264A", 900); } });
    (o.texts || []).forEach((t) => { const c = S(t.at); g += T(c[0], c[1] + fs * 0.35, t.t, fs * (t.s || 0.85), t.c || "#23264A", 800); });
    return g + "</svg>";
  },
});
const BEAR = (o) => ({ bear: o });
const U12 = U11;
const U12ACT = U11ACT;
Object.assign(EXTRA_GRAPHS, {
  // Several bearing diagrams, each with a letter: { panels: [{ ...bear spec, lab, cap }], cols, pa }
  bears(o, px = 300) {
    const n = o.panels.length, cols = o.cols || Math.min(4, n), rows = Math.ceil(n / cols), P = px * 0.62, A = o.pa || 1, Pw = P * A, fs = Math.max(13, P / 9), gap = fs * 0.7;
    const W = cols * Pw + (cols - 1) * gap, H = rows * (P + fs * 1.5) + (rows - 1) * gap;
    let g = `<svg viewBox="-2 -2 ${(W + 4).toFixed(0)} ${(H + 4).toFixed(0)}" role="img" aria-label="Bearing diagrams" style="font-family:Nunito,sans-serif">`;
    o.panels.forEach((pn, i) => { const c = i % cols, r = Math.floor(i / cols), x0 = c * (Pw + gap), y0 = r * (P + fs * 1.5 + gap);
      g += `<rect x="${x0}" y="${y0}" width="${Pw}" height="${P + fs * 1.5}" rx="${fs * 0.4}" fill="#fff" stroke="#D5DCE8"/>` + _T9(x0 + fs * 0.6, y0 + fs * 1.2, pn.lab || "ABCDEFGHIJKL"[i], fs * 1.05, "start", "#23264A", 900);
      if (pn.cap) g += _T9(x0 + Pw - fs * 0.5, y0 + fs * 1.2, pn.cap, fs * 0.75, "end", "#4A4F75", 700);
      g += EXTRA_GRAPHS.bear({ aspect: A, ...pn }, P * 0.9).replace("<svg ", `<svg x="${(x0 + Pw * 0.05).toFixed(1)}" y="${(y0 + fs * 1.35).toFixed(1)}" width="${(Pw * 0.9).toFixed(1)}" height="${(P * 0.9).toFixed(1)}" `); });
    return g + "</svg>";
  },
});
const BEARS = (panels, o = {}) => ({ bears: { panels, ...o } });

// ---------- Unit 13 Circles: circle diagrams ----------
// Maths coordinates (y up), any units; the figure is scaled to fit. Angles are maths degrees (0 = right, 90 = up, anticlockwise).
// { circles: [{ c: [x, y] | name, r, col, w, dash, fill }], pts: [{ n, at, lab, lp (label direction, degrees), dot }],
//   segs: [{ a, b, c, w, dash, t, side, ticks }], arcs: [{ c, r, from, to, col, w, t }] (anticlockwise from → to),
//   sectors: [{ c, r, from, to, fill, t }], csegs: [{ c, r, from, to, fill, t }] (the piece cut off by the chord from → to),
//   angs: [{ at, a, b, t, r, right, c }] (the angle at "at" between the lines to a and b: the smaller one),
//   texts: [{ at, t, s, c }], box: [[x0, y0], [x1, y1]], aspect, pad,
//   polys: [{ p: [[x, y], …], fill, op }] (filled, drawn first), sectors[].op (fill opacity: 1 with fill #fff makes a cut-out) }
const OC = (c, r, d) => [+(c[0] + r * Math.cos((d * Math.PI) / 180)).toFixed(4), +(c[1] + r * Math.sin((d * Math.PI) / 180)).toFixed(4)];
const ANG = (p, q) => ((Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI + 360) % 360; // the direction of q from p, maths degrees
Object.assign(EXTRA_GRAPHS, {
  circ(o, px = 300) {
    const A = o.aspect || 1.25, W = px * A, H = px, fs = Math.max(13, px / 15), sw = Math.max(2, px / 120), f = (v) => v.toFixed(1);
    const P = {}; (o.pts || []).forEach((p) => (P[p.n] = p.at)); const pt = (x) => (Array.isArray(x) ? x : P[x]);
    const all = []; Object.values(P).forEach((p) => all.push(p)); (o.segs || []).forEach((l) => all.push(pt(l.a), pt(l.b)));
    (o.circles || []).forEach((c) => { const p = pt(c.c); all.push([p[0] - c.r, p[1] - c.r], [p[0] + c.r, p[1] + c.r]); });
    (o.polys || []).forEach((q) => q.p.forEach((p) => all.push(p)));
    if (o.box) all.push(o.box[0], o.box[1]);
    const x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0])), y0 = Math.min(...all.map((p) => p[1])), y1 = Math.max(...all.map((p) => p[1]));
    const pad = fs * (o.pad != null ? o.pad : 1.6), k = Math.min((W - 2 * pad) / ((x1 - x0) || 1), (H - 2 * pad) / ((y1 - y0) || 1)), ox = (W - (x1 - x0) * k) / 2, oy = (H - (y1 - y0) * k) / 2;
    const X = (p) => ox + (p[0] - x0) * k, Y = (p) => H - oy - (p[1] - y0) * k, S = (p) => [X(p), Y(p)];
    const T = (x, y, t, sz, col, wt = 900, anc = "middle") => `<text x="${f(x)}" y="${f(y)}" font-size="${f(sz)}" text-anchor="${anc}" fill="${col}" font-weight="${wt}" stroke="#fff" stroke-width="${f(sz / 5)}" paint-order="stroke">${esc(String(t))}</text>`;
    const arcPath = (c, r, a0, a1, from) => { const sw_ = (((a1 - a0) % 360) + 360) % 360 || 360, p0 = S(OC(c, r, a0)), p1 = S(OC(c, r, a0 + sw_ - (sw_ === 360 ? 0.01 : 0))), R = r * k;
      return `${from ? "" : "M"}${f(p0[0])} ${f(p0[1])} A${f(R)} ${f(R)} 0 ${sw_ > 180 ? 1 : 0} 0 ${f(p1[0])} ${f(p1[1])}`; };
    const mid = (c, r, a0, a1, rr) => { const sw_ = (((a1 - a0) % 360) + 360) % 360; return OC(c, rr == null ? r : rr, a0 + sw_ / 2); };
    let g = `<svg viewBox="0 0 ${f(W)} ${f(H)}" role="img" aria-label="Circle diagram" style="font-family:Nunito,sans-serif">`;
    (o.polys || []).forEach((q) => { g += `<path d="M${q.p.map((p) => S(p).map(f).join(" ")).join(" L")} Z" fill="${q.fill || "#F2B33D"}" fill-opacity="${q.op != null ? q.op : 0.35}" stroke="none"/>`; });
    (o.sectors || []).forEach((s) => { const c = pt(s.c), C = S(c); g += `<path d="M${f(C[0])} ${f(C[1])} L${arcPath(c, s.r, s.from, s.to, true)} Z" fill="${s.fill || "#F2B33D"}" fill-opacity="${s.op != null ? s.op : 0.35}" stroke="none"/>`;
      if (s.t) { const m = S(mid(c, s.r, s.from, s.to, s.r * 0.6)); g += T(m[0], m[1] + fs * 0.35, s.t, fs * 0.85, "#23264A", 800); } });
    (o.csegs || []).forEach((s) => { const c = pt(s.c); g += `<path d="${arcPath(c, s.r, s.from, s.to)} Z" fill="${s.fill || "#3E7BFA"}" fill-opacity=".25" stroke="none"/>`;
      if (s.t) { const m = S(mid(c, s.r, s.from, s.to, s.r * 0.88)); g += T(m[0], m[1] + fs * 0.35, s.t, fs * 0.85, "#23264A", 800); } });
    (o.circles || []).forEach((cc) => { const c = S(pt(cc.c)); g += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(cc.r * k)}" fill="${cc.fill || "none"}" fill-opacity=".15" stroke="${cc.col || "#23264A"}" stroke-width="${f(sw * (cc.w || 1))}"${cc.dash ? ` stroke-dasharray="${f(sw * 3)} ${f(sw * 2)}"` : ""}/>`; });
    (o.arcs || []).forEach((a) => { const c = pt(a.c); g += `<path d="${arcPath(c, a.r, a.from, a.to)}" fill="none" stroke="${a.col || "#E5484D"}" stroke-width="${f(sw * (a.w || 2.2))}" stroke-linecap="round"/>`;
      if (a.t) { const m = S(mid(c, a.r, a.from, a.to, a.r + (a.out || 0.18) * (x1 - x0) / 2)); g += T(m[0], m[1] + fs * 0.35, a.t, fs * 0.85, a.col || "#E5484D", 800); } });
    (o.segs || []).forEach((l) => { const a = S(pt(l.a)), b = S(pt(l.b)), col = l.c || "#23264A";
      g += `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${col}" stroke-width="${f(sw * (l.w || 1.2))}" stroke-linecap="round"${l.dash ? ` stroke-dasharray="${f(sw * 3)} ${f(sw * 2)}"` : ""}/>`;
      const tf = l.tf != null ? l.tf : 0.5, m = [a[0] + (b[0] - a[0]) * tf, a[1] + (b[1] - a[1]) * tf], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], n = [-u[1], u[0]];
      for (let i = 0; i < (l.ticks || 0); i++) { const s = (i - ((l.ticks || 0) - 1) / 2) * fs * 0.32, c0 = [m[0] + u[0] * s, m[1] + u[1] * s];
        g += `<line x1="${f(c0[0] - n[0] * fs * 0.35)}" y1="${f(c0[1] - n[1] * fs * 0.35)}" x2="${f(c0[0] + n[0] * fs * 0.35)}" y2="${f(c0[1] + n[1] * fs * 0.35)}" stroke="${col}" stroke-width="${f(sw)}"/>`; }
      if (l.t) { const s = l.side || 1; g += T(m[0] + n[0] * fs * 1.05 * s, m[1] + n[1] * fs * 1.05 * s + fs * 0.33, l.t, fs * 0.85, l.tc || col, 800); } });
    (o.angs || []).forEach((a) => { const c = pt(a.at), d1 = ANG(c, pt(a.a)), d2 = ANG(c, pt(a.b)); let s0 = d1, sw_ = (((d2 - d1) % 360) + 360) % 360; if (sw_ > 180) { s0 = d2; sw_ = 360 - sw_; }
      const col = a.c || "#0F9D8A", r = (a.r || (sw_ < 40 ? 2.4 : sw_ < 65 ? 1.9 : 1.4)) * fs, C = S(c), pnt = (d, rr) => [C[0] + rr * Math.cos((d * Math.PI) / 180), C[1] - rr * Math.sin((d * Math.PI) / 180)];
      if (a.right) { const s = fs * 0.8, u = pnt(s0, s), v = pnt(s0 + sw_, s), w = [u[0] + v[0] - C[0], u[1] + v[1] - C[1]]; g += `<path d="M${f(u[0])} ${f(u[1])} L${f(w[0])} ${f(w[1])} L${f(v[0])} ${f(v[1])}" fill="none" stroke="${col}" stroke-width="${f(sw * 0.9)}"/>`; }
      else { const p0 = pnt(s0, r), p1 = pnt(s0 + sw_, r); g += `<path d="M${f(p0[0])} ${f(p0[1])} A${f(r)} ${f(r)} 0 0 0 ${f(p1[0])} ${f(p1[1])}" fill="none" stroke="${col}" stroke-width="${f(sw * 0.9)}"/>`; }
      if (a.t) { const n = String(a.t).length, m = pnt(s0 + sw_ / 2, r + fs * (n <= 1 ? 0.55 : n > 3 ? 1.3 : 0.95)); g += T(m[0], m[1] + fs * 0.35, a.t, fs * 0.85, col, 800); } });
    (o.pts || []).forEach((p) => { const c = S(p.at); if (p.dot !== false) g += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(fs * 0.22)}" fill="#23264A"/>`;
      const lab = p.lab === undefined ? p.n : p.lab; if (lab) { const d = ((p.lp != null ? p.lp : 225) * Math.PI) / 180; g += T(c[0] + Math.cos(d) * fs * 1.0, c[1] - Math.sin(d) * fs * 1.0 + fs * 0.36, lab, fs * (p.ls || 1), "#23264A", 900); } });
    (o.texts || []).forEach((t) => { const c = S(t.at); g += T(c[0], c[1] + fs * 0.35, t.t, fs * (t.s || 0.85), t.c || "#23264A", 800); });
    return g + "</svg>";
  },
});
const CIRC = (o) => ({ circ: o });

// ---------- Unit 14 Volume and surface area of prisms: 3-D solids ----------
// { v: [[x, y, z], …] (z up), f: [[i, j, k, …], …] (each face's vertices, any order round the face), az, el (view, degrees),
//   el: [{ e: [i, j], t, c }] edge labels, vl: [{ v: i, t }] vertex labels, hf: [face indices] highlighted, he: [[i, j]] highlighted edges, hv: [i] highlighted vertices,
//   fc: { faceIndex: colour }, hidden: false to leave out the hidden edges, pad, aspect, cyl: { r, h } (a cylinder instead of v/f) }
const V3 = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]), unit: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  // rotate p about the axis through c with unit direction d by angle t (radians)
  rot: (p, c, d, t) => { const v = V3.sub(p, c), cs = Math.cos(t), sn = Math.sin(t), k = V3.dot(d, v), x = V3.cross(d, v); return V3.add(c, [v[0] * cs + x[0] * sn + d[0] * k * (1 - cs), v[1] * cs + x[1] * sn + d[1] * k * (1 - cs), v[2] * cs + x[2] * sn + d[2] * k * (1 - cs)]); },
};
// the view: rotate by az about z, then tilt by el; returns [screen x, screen y (down), depth (bigger = further away)]
const VIEW3 = (az, el) => { const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a), ce = Math.cos(e), se = Math.sin(e);
  return (p) => { const x1 = p[0] * ca - p[1] * sa, y1 = p[0] * sa + p[1] * ca, z = p[2]; return [x1, -(y1 * se + z * ce), y1 * ce - z * se]; }; };
// a face's outward normal from its winding (anticlockwise seen from outside); o.auto uses the solid's centre instead (convex solids only)
const NORM3 = (P, c, auto) => { let n = [0, 0, 0]; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; n = V3.add(n, [(a[1] - b[1]) * (a[2] + b[2]), (a[2] - b[2]) * (a[0] + b[0]), (a[0] - b[0]) * (a[1] + b[1])]); }
  n = V3.unit(n); if (auto) { const m = P.reduce((s, p) => V3.add(s, p), [0, 0, 0]).map((x) => x / P.length); if (V3.dot(n, V3.sub(m, c)) < 0) n = V3.mul(n, -1); } return n; };
// the solid as SVG pieces in screen units: faces (sorted back to front), edges (with hidden flags), vertices
function SOLIDGEO(o, az, el) {
  const V = o.v, F = o.f, pr = VIEW3(az, el), c = V.reduce((s, p) => V3.add(s, p), [0, 0, 0]).map((x) => x / V.length);
  const S = V.map(pr), a = (az * Math.PI) / 180, e = (el * Math.PI) / 180, view = [Math.sin(a) * Math.cos(e), Math.cos(a) * Math.cos(e), -Math.sin(e)]; // the direction the eye looks (world)
  const faces = F.map((f, i) => { const P = f.map((k) => V[k]), n = (o.normals && o.normals[i]) || NORM3(P, c, o.auto); return { i, f, front: V3.dot(n, view) < -1e-9, n, depth: f.reduce((s, k) => s + S[k][2], 0) / f.length }; });
  const ek = (i, j) => (i < j ? `${i}-${j}` : `${j}-${i}`), edges = {};
  faces.forEach((fc) => fc.f.forEach((k, t) => { const j = fc.f[(t + 1) % fc.f.length], key = ek(k, j); (edges[key] = edges[key] || { a: Math.min(k, j), b: Math.max(k, j), fs: [] }).fs.push(fc); }));
  Object.values(edges).forEach((ed) => (ed.hidden = !ed.fs.some((fc) => fc.front && !(o.flat && ed.fs.length === 2 && ed.fs.every((x) => x.front) && Math.abs(V3.dot(ed.fs[0].n, ed.fs[1].n) - 1) < 1e-6))));
  Object.values(edges).forEach((ed) => (ed.seam = ed.fs.length === 2 && V3.dot(ed.fs[0].n, ed.fs[1].n) > (o.smooth || 1 - 1e-6))); // two faces in one plane: not a real edge
  const vfront = V.map((_, k) => faces.some((fc) => fc.front && fc.f.includes(k)));
  return { S, faces: faces.sort((p, q) => q.depth - p.depth), edges: Object.values(edges), vfront };
}
const SHADE3 = (hex, n) => { const l = 0.62 + 0.38 * Math.max(0, V3.dot(n, V3.unit([-0.4, -0.55, 0.75]))), x = parseInt(hex.slice(1), 16), r = (x >> 16) & 255, g = (x >> 8) & 255, b = x & 255, m = (v) => Math.min(255, Math.round(v * l + 255 * (1 - l) * 0.35));
  return `rgb(${m(r)},${m(g)},${m(b)})`; };
Object.assign(EXTRA_GRAPHS, {
  solid(o, px = 300) {
    if (o.cyl) return EXTRA_GRAPHS.cyl(o, px);
    const az = o.az != null ? o.az : -32, el = o.el != null ? o.el : 24, G = SOLIDGEO(o, az, el), A = o.aspect || 1.25, W = px * A, H = px, fs = Math.max(13, px / 15), sw = Math.max(2, px / 120), f = (v) => v.toFixed(1);
    const xs = G.S.map((p) => p[0]), ys = G.S.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), pad = fs * (o.pad != null ? o.pad : 2.2);
    const k = o.k ? (o.k * px) / 300 : Math.min((W - 2 * pad) / ((x1 - x0) || 1), (H - 2 * pad) / ((y1 - y0) || 1)), ox = (W - (x1 - x0) * k) / 2, oy = (H - (y1 - y0) * k) / 2, X = (p) => ox + (p[0] - x0) * k, Y = (p) => oy + (p[1] - y0) * k;
    const P2 = G.S.map((p) => [X(p), Y(p)]), cx = P2.reduce((s, p) => s + p[0], 0) / P2.length, cy = P2.reduce((s, p) => s + p[1], 0) / P2.length;
    const T = (x, y, t, sz, col, wt = 900) => `<text x="${f(x)}" y="${f(y)}" font-size="${f(sz)}" text-anchor="middle" fill="${col}" font-weight="${wt}" stroke="#fff" stroke-width="${f(sz / 5)}" paint-order="stroke">${esc(String(t))}</text>`;
    let g = `<svg viewBox="0 0 ${f(W)} ${f(H)}" role="img" aria-label="Solid diagram" style="font-family:Nunito,sans-serif">`;
    const base = o.col || "#F2B33D", hf = new Set(o.hf || []), fc = o.fc || {};
    if (o.paint) { G.faces.forEach((F) => { const col = fc[F.i] || (hf.has(F.i) ? "#3E7BFA" : base);
        g += `<path d="M${F.f.map((i) => P2[i].map(f).join(" ")).join(" L")} Z" fill="${F.front ? SHADE3(col, F.n) : fc[F.i] || hf.has(F.i) ? col : "#F3DDB0"}" fill-opacity="${o.glass === false ? (F.front || !(fc[F.i] || hf.has(F.i)) ? 1 : 0.5) : F.front ? 0.45 : 0.3}" stroke="${o.glass === false ? "#23264A" : "none"}" stroke-width="${f(sw * 1.1)}" stroke-linejoin="round" data-f="${F.i}"/>`;
        if (o.flabs && o.flabs[F.i]) { const m = F.f.reduce((s, i) => [s[0] + P2[i][0] / F.f.length, s[1] + P2[i][1] / F.f.length], [0, 0]); g += T(m[0], m[1] + fs * 0.35, o.flabs[F.i], fs * 0.9, "#23264A", 900); } });
      if (o.glass !== false && o.smooth) { const r3 = (p) => p.map((x) => (Math.round(x * 500) / 500 + 0).toFixed(3)).join(","), E = {};
        G.faces.forEach((F) => F.f.forEach((i, t) => { const j = F.f[(t + 1) % F.f.length], ka = r3(o.v[i]), kb = r3(o.v[j]), key = ka < kb ? ka + "|" + kb : kb + "|" + ka; (E[key] = E[key] || { a: i, b: j, fs: [] }).fs.push(F); }));
        Object.values(E).forEach((ed) => { if (ed.fs.length >= 2 && (!o.groups || o.groups[ed.fs[0].i] === o.groups[ed.fs[1].i]) && Math.abs(V3.dot(ed.fs[0].n, ed.fs[1].n)) > o.smooth) return; const fr = ed.fs.some((F) => F.front), a2 = P2[ed.a], b2 = P2[ed.b];
          g += `<line x1="${f(a2[0])}" y1="${f(a2[1])}" x2="${f(b2[0])}" y2="${f(b2[1])}" stroke="#23264A" stroke-width="${f(sw * (fr ? 1.1 : 0.8))}" stroke-opacity="${fr ? 1 : 0.6}"${fr ? "" : ` stroke-dasharray="${f(sw * 2.6)} ${f(sw * 2)}"`} stroke-linecap="round"/>`; });
        return g + "</svg>"; }
      if (o.glass !== false) G.faces.forEach((F) => (g += `<path d="M${F.f.map((i) => P2[i].map(f).join(" ")).join(" L")} Z" fill="none" stroke="#23264A" stroke-width="${f(sw * (F.front ? 1.1 : 0.8))}" stroke-opacity="${F.front ? 1 : 0.6}"${F.front ? "" : ` stroke-dasharray="${f(sw * 2.6)} ${f(sw * 2)}"`} stroke-linejoin="round"/>`));
      return g + "</svg>"; }
    G.faces.forEach((F) => { if (!F.front) return; const col = fc[F.i] || (hf.has(F.i) ? "#3E7BFA" : base);
      g += `<path d="M${F.f.map((i) => P2[i].map(f).join(" ")).join(" L")} Z" fill="${SHADE3(col, F.n)}" fill-opacity="${o.op != null ? o.op : 0.9}" stroke="none" data-f="${F.i}"/>`; });
    (o.extra || []).forEach((X) => { const pr = VIEW3(az, el); g += `<path d="M${X.p.map((q) => { const sp = pr(q); return f(ox + (sp[0] - x0) * k) + " " + f(oy + (sp[1] - y0) * k); }).join(" L")} Z" fill="${X.fill || "#E5484D"}" fill-opacity="${X.op != null ? X.op : 0.6}" stroke="${X.stroke || X.fill || "#E5484D"}" stroke-width="${f(sw * 1.2)}" stroke-linejoin="round"/>`; });
    const he = new Set((o.he || []).map(([i, j]) => (i < j ? `${i}-${j}` : `${j}-${i}`)));
    G.edges.forEach((E) => { if (E.seam) return; const a = P2[E.a], b = P2[E.b], hl = he.has(`${E.a}-${E.b}`); if (E.hidden && o.hidden === false && !hl) return;
      g += `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${hl ? "#E5484D" : "#23264A"}" stroke-width="${f(sw * (hl ? 1.9 : E.hidden ? 0.9 : 1.3))}" stroke-linecap="round"${E.hidden ? ` stroke-dasharray="${f(sw * 2.6)} ${f(sw * 2)}"` : ""} opacity="${E.hidden && !hl ? 0.7 : 1}"/>`; });
    (o.hv || []).forEach((i) => (g += `<circle cx="${f(P2[i][0])}" cy="${f(P2[i][1])}" r="${f(fs * 0.32)}" fill="#E5484D" stroke="#fff" stroke-width="${f(sw * 0.8)}"/>`));
    (o.el2 || o.labs || []).forEach((L) => { const a = P2[L.e[0]], b = P2[L.e[1]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let n = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
      const rc = L.ref ? (() => { const sp = VIEW3(az, el)(L.ref); return [ox + (sp[0] - x0) * k, oy + (sp[1] - y0) * k]; })() : [cx, cy];
      if ((m[0] - rc[0]) * n[0] + (m[1] - rc[1]) * n[1] < 0) n = [-n[0], -n[1]]; const off = fs * (L.off || 1.15) * (L.side || 1); g += T(m[0] + n[0] * off, m[1] + n[1] * off + fs * 0.35, L.t, fs * 0.9, L.c || "#23264A", 800); });
    (o.vl || []).forEach((L) => { const p = P2[L.v], d = Math.hypot(p[0] - cx, p[1] - cy) || 1; g += T(p[0] + ((p[0] - cx) / d) * fs * 0.95, p[1] + ((p[1] - cy) / d) * fs * 0.95 + fs * 0.35, L.t, fs, L.c || "#23264A"); });
    (o.texts || []).forEach((t) => (g += T(X(VIEW3(az, el)(t.at)), Y(VIEW3(az, el)(t.at)) + fs * 0.35, t.t, fs * (t.s || 0.9), t.c || "#23264A", 800)));
    return g + "</svg>";
  },
  // a flat net: o.cells unit squares [[col, row], …] (row counts down) or o.faces [{p: [[x, y], …]}] (y down); labs, hl (blue faces), fc {i: colour},
  // em edge marks [{a, b, c, t}], vd vertex dots [{p, c, t}], caps [{at, t}], dims [{a, b, t}], grid (squared paper). With fold (0–1) it draws the part-folded net instead (cells only).
  net(o, px = 300) {
    if (o.fold != null && o.cells) { const sh = NETFOLD3(SQNET3(o.cells, o.root || 0), o.fold), fc = {}; (o.hl || []).forEach((i) => (fc[i] = "#3E7BFA")); Object.assign(fc, o.fc || {});
      return EXTRA_GRAPHS.solid({ ...sh, paint: true, auto: true, fc, flabs: o.labs, az: o.az != null ? o.az : -30, el: o.el != null ? o.el : 34, aspect: o.aspect }, px); }
    const faces = o.faces ? o.faces.map((F) => F.p) : o.cells.map(([c, r]) => [[c, r], [c + 1, r], [c + 1, r + 1], [c, r + 1]]);
    const all = [].concat(...faces).concat((o.caps || []).map((c) => c.at)).concat(o.bounds ? [[o.bounds[0], o.bounds[1]], [o.bounds[2], o.bounds[3]]] : []), A = o.aspect || 1.25, W = px * A, H = px, fs = Math.max(13, px / 15) * (o.fsz || 1), sw = Math.max(2, px / 120), f = (v) => v.toFixed(1);
    const x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0])), y0 = Math.min(...all.map((p) => p[1])), y1 = Math.max(...all.map((p) => p[1])), pad = fs * (o.pad != null ? o.pad : o.dims && o.dims.length ? 2.7 : 1.6);
    const k = Math.min((W - 2 * pad) / ((x1 - x0) || 1), (H - 2 * pad) / ((y1 - y0) || 1)), ox = (W - (x1 - x0) * k) / 2, oy = (H - (y1 - y0) * k) / 2, X = (x) => ox + (x - x0) * k, Y = (y) => oy + (y - y0) * k;
    const T = (x, y, t, sz, col, wt = 900) => `<text x="${f(x)}" y="${f(y)}" font-size="${f(sz)}" text-anchor="middle" fill="${col}" font-weight="${wt}" stroke="#fff" stroke-width="${f(sz / 5)}" paint-order="stroke">${esc(String(t))}</text>`;
    let g = `<svg viewBox="0 0 ${f(W)} ${f(H)}" role="img" aria-label="Net diagram" style="font-family:Nunito,sans-serif">`;
    if (o.grid) { for (let x = Math.floor(x0) - 1; x <= x1 + 1; x++) if (X(x) > 0 && X(x) < W) g += `<line x1="${f(X(x))}" y1="0" x2="${f(X(x))}" y2="${f(H)}" stroke="#E3E8F0" stroke-width="1"/>`; for (let y = Math.floor(y0) - 1; y <= y1 + 1; y++) if (Y(y) > 0 && Y(y) < H) g += `<line x1="0" y1="${f(Y(y))}" x2="${f(W)}" y2="${f(Y(y))}" stroke="#E3E8F0" stroke-width="1"/>`; }
    const hl = new Set(o.hl || []), fc = o.fc || {}, base = o.col || "#F7D58B";
    faces.forEach((P, i) => { g += `<path d="M${P.map((q) => f(X(q[0])) + " " + f(Y(q[1]))).join(" L")} Z" fill="${fc[i] || (hl.has(i) ? "#9DBDFC" : base)}"${o.fop != null ? ` fill-opacity="${o.fop}"` : ""} stroke="#23264A" stroke-width="${f(sw * 1.1)}" stroke-linejoin="round" data-f="${i}"/>`; });
    faces.forEach((P, i) => { if (!o.labs || o.labs[i] == null || o.labs[i] === "") return; const m = P.reduce((s, q) => [s[0] + q[0] / P.length, s[1] + q[1] / P.length], [0, 0]); g += T(X(m[0]), Y(m[1]) + fs * 0.4, o.labs[i], fs * 1.05, "#23264A"); });
    const cen = [(x0 + x1) / 2, (y0 + y1) / 2];
    (o.em || []).forEach((E) => { g += `<line x1="${f(X(E.a[0]))}" y1="${f(Y(E.a[1]))}" x2="${f(X(E.b[0]))}" y2="${f(Y(E.b[1]))}" stroke="${E.c || "#E5484D"}" stroke-width="${f(sw * 2.6)}" stroke-linecap="round"/>`;
      if (E.t) { const m = [(E.a[0] + E.b[0]) / 2, (E.a[1] + E.b[1]) / 2], d = [E.b[0] - E.a[0], E.b[1] - E.a[1]], L = Math.hypot(...d) || 1; let n = [-d[1] / L, d[0] / L]; if (E.side) n = [n[0] * E.side, n[1] * E.side]; else if ((m[0] - cen[0]) * n[0] + (m[1] - cen[1]) * n[1] < 0) n = [-n[0], -n[1]];
        g += T(X(m[0]) + n[0] * fs * 0.9, Y(m[1]) + n[1] * fs * 0.9 + fs * 0.35, E.t, fs * 0.9, E.c || "#E5484D", 900); } });
    (o.dims || []).forEach((D) => { const m = [(D.a[0] + D.b[0]) / 2, (D.a[1] + D.b[1]) / 2], d = [D.b[0] - D.a[0], D.b[1] - D.a[1]], L = Math.hypot(...d) || 1; let n = [-d[1] / L, d[0] / L]; if (D.side) n = [n[0] * D.side, n[1] * D.side]; else if ((m[0] - cen[0]) * n[0] + (m[1] - cen[1]) * n[1] < 0) n = [-n[0], -n[1]];
      g += T(X(m[0]) + n[0] * fs * 1.0, Y(m[1]) + n[1] * fs * 1.0 + fs * 0.35, D.t, fs * 0.85, "#23264A", 800); });
    (o.vd || []).forEach((V) => { g += `<circle cx="${f(X(V.p[0]))}" cy="${f(Y(V.p[1]))}" r="${f(fs * 0.3)}" fill="${V.c || "#0F9D8A"}" stroke="#fff" stroke-width="${f(sw * 0.8)}"/>`; if (V.t) g += T(X(V.p[0]) + fs * 0.6, Y(V.p[1]) - fs * 0.4, V.t, fs * 0.85, V.c || "#0F9D8A"); });
    (o.caps || []).forEach((C) => (g += T(X(C.at[0]), Y(C.at[1]) + fs * 0.35, C.t, fs * (C.s || 1), C.c || "#23264A", 900)));
    return g + "</svg>";
  },
  // a cylinder of radius r and height h, standing up, seen from slightly above
  cyl(o, px = 300) {
    const { r, h } = o.cyl, A = o.aspect || 1.0, W = px * A, H = px, fs = Math.max(13, px / 15), sw = Math.max(2, px / 120), f = (v) => v.toFixed(1), e = Math.sin(((o.el != null ? o.el : 22) * Math.PI) / 180);
    const pad = fs * 2.2, k = Math.min((W - 2 * pad) / (2 * r), (H - 2 * pad) / (h + 2 * r * e)), cx = W / 2, top = (H - (h + 2 * r * e) * k) / 2 + r * e * k, bot = top + h * k, R = r * k, ry = r * e * k;
    const T = (x, y, t, sz, col, wt = 900) => `<text x="${f(x)}" y="${f(y)}" font-size="${f(sz)}" text-anchor="middle" fill="${col}" font-weight="${wt}" stroke="#fff" stroke-width="${f(sz / 5)}" paint-order="stroke">${esc(String(t))}</text>`;
    let g = `<svg viewBox="0 0 ${f(W)} ${f(H)}" role="img" aria-label="Solid diagram" style="font-family:Nunito,sans-serif">`, col = o.col || "#F2B33D";
    g += `<path d="M${f(cx - R)} ${f(top)} L${f(cx - R)} ${f(bot)} A${f(R)} ${f(ry)} 0 0 0 ${f(cx + R)} ${f(bot)} L${f(cx + R)} ${f(top)} Z" fill="${col}" fill-opacity=".55"/>`;
    g += `<ellipse cx="${f(cx)}" cy="${f(top)}" rx="${f(R)}" ry="${f(ry)}" fill="${col}" fill-opacity=".85" stroke="#23264A" stroke-width="${f(sw * 1.3)}"/>`;
    g += `<path d="M${f(cx - R)} ${f(bot)} A${f(R)} ${f(ry)} 0 0 0 ${f(cx + R)} ${f(bot)}" fill="none" stroke="#23264A" stroke-width="${f(sw * 1.3)}"/><path d="M${f(cx - R)} ${f(bot)} A${f(R)} ${f(ry)} 0 0 1 ${f(cx + R)} ${f(bot)}" fill="none" stroke="#23264A" stroke-width="${f(sw * 0.9)}" stroke-dasharray="${f(sw * 2.6)} ${f(sw * 2)}" opacity=".7"/>`;
    g += `<line x1="${f(cx - R)}" y1="${f(top)}" x2="${f(cx - R)}" y2="${f(bot)}" stroke="#23264A" stroke-width="${f(sw * 1.3)}"/><line x1="${f(cx + R)}" y1="${f(top)}" x2="${f(cx + R)}" y2="${f(bot)}" stroke="#23264A" stroke-width="${f(sw * 1.3)}"/>`;
    if (o.rl) g += `<line x1="${f(cx)}" y1="${f(top)}" x2="${f(cx + R)}" y2="${f(top)}" stroke="#3E7BFA" stroke-width="${f(sw * 1.3)}"/><circle cx="${f(cx)}" cy="${f(top)}" r="${f(sw * 1.4)}" fill="#23264A"/>` + T(cx + R / 2, top - fs * 0.45, o.rl, fs * 0.9, "#3E7BFA", 800);
    if (o.hl) g += T(cx + R + fs * 1.6, (top + bot) / 2 + fs * 0.35, o.hl, fs * 0.9, "#23264A", 800);
    return g + "</svg>";
  },
});
const SOLID = (o) => ({ solid: o });
// a frustum (a square-based pyramid with its top cut off): bottom side b, top side t, height h, same vertex order as CUBOID3
const FRUSTUM3 = (b, t, h) => { const d = (b - t) / 2; return { v: [[0, 0, 0], [b, 0, 0], [b, b, 0], [0, b, 0], [d, d, h], [d + t, d, h], [d + t, d + t, h], [d, d + t, h]], f: [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]] }; };
const NET = (o) => ({ net: o });
// builders: a cuboid (length along x, width along y, height up), a right prism from a polygon in the x–z plane extruded along y, a pyramid
const CUBOID3 = (l, w, h) => ({ v: [[0, 0, 0], [l, 0, 0], [l, w, 0], [0, w, 0], [0, 0, h], [l, 0, h], [l, w, h], [0, w, h]], f: [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]] });
const AREA2 = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
// poly: the cross-section in the x–z plane (x across, z up), extruded L along y. Faces: 0 the front cross-section, 1 the back one, then the sides (side i is on edge i → i + 1)
const PRISM3 = (poly, L) => { if (AREA2(poly) < 0) poly = [...poly].reverse(); const n = poly.length, v = poly.map(([x, z]) => [x, 0, z]).concat(poly.map(([x, z]) => [x, L, z])), f = [[...Array(n).keys()], [...Array(n).keys()].map((i) => i + n).reverse()];
  for (let i = 0; i < n; i++) f.push([i, i + n, ((i + 1) % n) + n, (i + 1) % n]); return { v, f }; };
const PYRAMID3 = (base, apex) => { if (AREA2(base) < 0) base = [...base].reverse(); const n = base.length, v = base.map(([x, y]) => [x, y, 0]).concat([apex]), f = [[...Array(n).keys()].reverse()]; for (let i = 0; i < n; i++) f.push([i, (i + 1) % n, n]); return { v, f }; };
const REGPOLY3 = (n, r, rot = 0) => [...Array(n)].map((_, i) => [+(r * Math.cos(rot + (2 * Math.PI * i) / n)).toFixed(5), +(r * Math.sin(rot + (2 * Math.PI * i) / n)).toFixed(5)]);
// ---------- folding nets ----------
// net: [{ p: [[x, y], …] the face flat on the table, parent: index (−1 for the base), hinge: [[x, y], [x, y]] the edge it shares with its parent, ang: fold angle in degrees (default 90) }]
// NETFOLD3(net, t) folds every hinge by t × its angle (t from 0 flat to 1 closed) and returns { v, f } for the solid renderer (use paint: true).
function NETFOLD3(net, t) {
  const rots = net.map((F) => { if (F.parent < 0) return null; const a = [F.hinge[0][0], F.hinge[0][1], 0], b = [F.hinge[1][0], F.hinge[1][1], 0], d = V3.unit(V3.sub(b, a)), cen = F.p.reduce((s, q) => [s[0] + q[0] / F.p.length, s[1] + q[1] / F.p.length], [0, 0]);
    const vz = V3.cross(d, V3.sub([cen[0], cen[1], 0], a))[2]; return { a, d, ang: (((F.ang != null ? F.ang : 90) * Math.PI) / 180) * t * (vz >= 0 ? 1 : -1) }; });
  const v = [], f = [];
  net.forEach((F, i) => { const idx = []; F.p.slice().reverse().forEach((q) => { let p = [q[0], q[1], 0], k = i; while (k >= 0 && rots[k]) { p = V3.rot(p, rots[k].a, rots[k].d, rots[k].ang); k = net[k].parent; } idx.push(v.length); v.push(p); }); f.push(idx); });
  return { v, f };
}
// the net of an l by w by h cuboid, base in the middle: back above it, front below, sides left and right, the lid on the back, front, left or right face.
// faces 0 base, 1 back, 2 front, 3 left, 4 right, 5 lid. rects are row-down [x0, y0, x1, y1]; net is for NETFOLD3.
const CUBNET3 = (l, w, h, lid = "back") => {
  const R = [[h, h, h + l, h + w], [h, 0, h + l, h], [h, h + w, h + l, 2 * h + w], [0, h, h, h + w], [h + l, h, 2 * h + l, h + w],
    { back: [h, -w, h + l, 0], front: [h, 2 * h + w, h + l, 2 * h + 2 * w], left: [-l, h, 0, h + w], right: [2 * h + l, h, 2 * h + 2 * l, h + w] }[lid]];
  const H = [null, [[h, h], [h + l, h]], [[h, h + w], [h + l, h + w]], [[h, h], [h, h + w]], [[h + l, h], [h + l, h + w]],
    { back: [[h, 0], [h + l, 0]], front: [[h, 2 * h + w], [h + l, 2 * h + w]], left: [[0, h], [0, h + w]], right: [[2 * h + l, h], [2 * h + l, h + w]] }[lid]];
  const par = [-1, 0, 0, 0, 0, { back: 1, front: 2, left: 3, right: 4 }[lid]], mn = [Math.min(...R.map((r) => r[0])), Math.min(...R.map((r) => r[1]))];
  const rects = R.map(([a, b, c, d]) => [a - mn[0], b - mn[1], c - mn[0], d - mn[1]]);
  const net = rects.map(([x0, y0, x1, y1], i) => ({ p: [[x0, -y1], [x1, -y1], [x1, -y0], [x0, -y0]], parent: par[i], hinge: H[i] && H[i].map(([x, y]) => [x - mn[0], -(y - mn[1])]) }));
  return { rects, net, faces: rects.map(([x0, y0, x1, y1]) => ({ p: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] })) };
};
// the net of a prism: cross-section poly [[x, z], …] (made anticlockwise), length L. A strip of rectangles (face i is side i → i + 1), rooted at rectangle a;
// two copies of the cross-section ends: [[rect, "top" | "bottom"], [rect, …]] (default rect a, top and bottom). Returns { net (for NETFOLD3), faces (row-down, for NET) }.
const PRISMNET3 = (poly, L, a = 0, ends) => {
  if (AREA2(poly) < 0) poly = [...poly].reverse();
  const n = poly.length, side = (i) => { const p = poly[i], q = poly[(i + 1) % n]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }, X = [0]; for (let i = 0; i < n; i++) X.push(X[i] + side(i));
  const turn = (k) => { const p = poly[(k - 1 + n) % n], q = poly[k], r = poly[(k + 1) % n], u = [q[0] - p[0], q[1] - p[1]], v = [r[0] - q[0], r[1] - q[1]]; return (Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]) * 180) / Math.PI; };
  const net = [];
  for (let i = 0; i < n; i++) { const F = { p: [[X[i], 0], [X[i + 1], 0], [X[i + 1], L], [X[i], L]], parent: i === a ? -1 : i > a ? i - 1 : i + 1 };
    if (i > a) { F.hinge = [[X[i], 0], [X[i], L]]; F.ang = turn(i); } if (i < a) { F.hinge = [[X[i + 1], 0], [X[i + 1], L]]; F.ang = turn(i + 1); } net.push(F); }
  (ends || [[a, "top"], [a, "bottom"]]).forEach(([j, where]) => { const p0 = poly[j], p1 = poly[(j + 1) % n], d = side(j), e = [(p1[0] - p0[0]) / d, (p1[1] - p0[1]) / d], nn = [-e[1], e[0]];
    const uv = poly.map((q) => [(q[0] - p0[0]) * e[0] + (q[1] - p0[1]) * e[1], (q[0] - p0[0]) * nn[0] + (q[1] - p0[1]) * nn[1]]);
    let P = where === "top" ? uv.map(([u, v]) => [X[j] + u, L + v]) : uv.map(([u, v]) => [X[j] + u, -v]); if (where !== "top") P = P.reverse();
    net.push({ p: P, parent: j, hinge: where === "top" ? [[X[j], L], [X[j + 1], L]] : [[X[j], 0], [X[j + 1], 0]], ang: 90 }); });
  return { net, faces: net.map((F) => ({ p: F.p.map(([x, y]) => [x, -y]) })) };
};
// the net of a pyramid: base poly [[x, y], …] (anticlockwise), apex above the point c at height h: base 0, triangle i on side i → i + 1
const PYRNET3 = (base, h, c) => {
  if (AREA2(base) < 0) base = [...base].reverse();
  const n = base.length; c = c || base.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]); const net = [{ p: base.map((p) => [...p]), parent: -1 }];
  for (let i = 0; i < n; i++) { const p = base[i], q = base[(i + 1) % n], d = Math.hypot(q[0] - p[0], q[1] - p[1]), e = [(q[0] - p[0]) / d, (q[1] - p[1]) / d], out = [e[1], -e[0]];
    const t = (c[0] - p[0]) * e[0] + (c[1] - p[1]) * e[1], f = [p[0] + e[0] * t, p[1] + e[1] * t], dist = Math.hypot(c[0] - f[0], c[1] - f[1]), sl = Math.hypot(h, dist), A = [f[0] + out[0] * sl, f[1] + out[1] * sl];
    net.push({ p: [p, A, q], parent: 0, hinge: [p, q], ang: 180 - (Math.atan2(h, dist) * 180) / Math.PI }); }
  return { net, faces: net.map((F) => ({ p: F.p.map(([x, y]) => [x, -y]) })) };
};
// does a net close up properly? (fold it fully: every face in its own place, every corner shared by 3 or more faces)
const NETCHECK3 = (net) => { const S = NETFOLD3(net, 1), r = (x) => (Math.round(x * 100) / 100 + 0).toFixed(2).replace("-0.00", "0.00"), C = S.f.map((f) => f.reduce((s, i) => V3.add(s, S.v[i]), [0, 0, 0]).map((x) => r(x / f.length)).join(","));
  const cnt = {}; S.f.forEach((f) => f.forEach((i) => { const k = S.v[i].map(r).join(","); cnt[k] = (cnt[k] || 0) + 1; })); return new Set(C).size === C.length && Object.values(cnt).every((c) => c >= 3); };
// unit cubes: cells [[x, y, z], …] → the exposed faces (anticlockwise from outside), for paint mode. HMAPCELLS3(H): H[row][col] heights, col along x, row going back along y.
const VOX3 = (cells) => { const S = new Set(cells.map((c) => c.join(","))), v = [], f = [];
  const dirs = [[[1, 0, 0], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]], [[0, 1, 0], [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]]], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]], [[0, 0, -1], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]]]];
  [...cells].sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).forEach(([x, y, z]) => dirs.forEach(([d, quad]) => { if (S.has([x + d[0], y + d[1], z + d[2]].join(","))) return; f.push([0, 1, 2, 3].map((k) => v.length + k)); quad.forEach(([a, b, c]) => v.push([x + a, y + b, z + c])); }));
  return { v, f }; };
const HMAPCELLS3 = (H) => { const out = []; H.forEach((row, y) => row.forEach((h, x) => { for (let z = 0; z < h; z++) out.push([x, y, z]); })); return out; };
const VOXSPEC3 = (cells, o = {}) => SOLID({ ...VOX3(cells), paint: true, glass: false, col: "#F2B33D", ...o });
const SQNET3 = (cells, root = 0) => { // a net of unit squares: cells [[col, row], …]; builds the hinge tree outwards from the root square
  const key = (c) => `${c[0]},${c[1]}`, at = new Map(cells.map((c, i) => [key(c), i])), net = cells.map(() => null), q = [root];
  net[root] = { p: [[cells[root][0], -cells[root][1]], [cells[root][0] + 1, -cells[root][1]], [cells[root][0] + 1, -cells[root][1] + 1], [cells[root][0], -cells[root][1] + 1]], parent: -1 };
  while (q.length) { const i = q.shift(), [cx, cy] = cells[i];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = at.get(key([cx + dx, cy + dy])); if (j == null || net[j]) continue; const x = cx + dx, y = -(cy + dy);
      const hinge = dx === 1 ? [[cx + 1, -cy], [cx + 1, -cy + 1]] : dx === -1 ? [[cx, -cy], [cx, -cy + 1]] : dy === 1 ? [[cx, -cy], [cx + 1, -cy]] : [[cx, -cy + 1], [cx + 1, -cy + 1]];
      net[j] = { p: [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], parent: i, hinge }; q.push(j); } }
  return net; };
const NPRISM3 = (n, r = 2, L = 4) => PRISM3(REGPOLY3(n, r, -Math.PI / 2 - Math.PI / n), L);
const NPYRAMID3 = (n, r = 2, h = 3.5) => PYRAMID3(REGPOLY3(n, r, n % 2 === 0 ? Math.PI / n : Math.PI / 2), [0, 0, h]);

// ---------- Unit 1: sequence diagrams ----------
Object.assign(EXTRA_GRAPHS, {
  // a number grid: cols columns, rows rows, counting from start. o.hl: highlighted column indices (0-based); o.only: show numbers only in highlighted columns;
  // o.q: values shown as "?"; o.ring: values circled; o.arrows: draw "+cols" arrows down the first highlighted column
  ngrid(o, px) {
    // o.fill: shade every number up to this one (the full rows in a tracking calculation); o.rowlab: "row 1, row 2 …" (or a label word) on the left; o.heads: a heading above each column
    const cols = o.cols, rows = o.rows || 5, st = o.start != null ? o.start : 1, A = o.aspect || Math.max(1.25, Math.min(2.4, cols / rows * 1.1)), W = px * A, H = px, pad = 10, ar = o.arrows ? 46 : 0;
    const lw = o.rowlab ? 1 : 0, hdr = o.heads ? 1 : 0;
    const s = Math.min((W - 2 * pad - ar) / (cols + lw * 1.25), (H - 2 * pad) / (rows + hdr * 0.55)), x0 = (W - ar - cols * s + lw * 1.25 * s) / 2, y0 = (H - rows * s + hdr * 0.55 * s) / 2, f = (v) => v.toFixed(1), fs = s * (String(st + cols * rows).length > 2 ? 0.36 : 0.44);
    const hl = new Map((o.hl || []).map((c, i) => [c, (o.hlc || [])[i] || ["#FCE7B2", "#CFE0FD", "#D6F5EC", "#FBD5D5"][i % 4]])), q = new Set(o.q || []), ring = new Set(o.ring || []);
    let g = `<svg viewBox="0 0 ${f(W)} ${f(H)}" role="img" aria-label="Number grid" style="font-family:var(--body,sans-serif)">`;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const v = st + r * cols + c, x = x0 + c * s, y = y0 + r * s, h = hl.get(c);
      g += `<rect x="${f(x)}" y="${f(y)}" width="${f(s)}" height="${f(s)}" fill="${h || (o.fill != null && v <= o.fill ? "#DCEBEE" : "#fff")}" stroke="#9AA3B5" stroke-width="1.4"/>`;
      if (c === 0 && o.rowlab) g += `<text x="${f(x - 8)}" y="${f(y + s / 2 + fs * 0.3)}" text-anchor="end" font-size="${f(fs * 0.72)}" font-weight="800" fill="#6B7280">${typeof o.rowlab === "string" ? o.rowlab + " " : "row "}${r + 1}</text>`;
      if (r === 0 && o.heads) g += `<text x="${f(x + s / 2)}" y="${f(y - 8)}" text-anchor="middle" font-size="${f(fs * 0.72)}" font-weight="800" fill="#6B7280">${esc(String(o.heads[c] || ""))}</text>`;
      if (o.only && !h) continue;
      const t = q.has(v) ? "?" : String(v);
      g += `<text x="${f(x + s / 2)}" y="${f(y + s / 2 + fs * 0.36)}" text-anchor="middle" font-size="${f(fs)}" font-weight="${h ? 900 : 600}" fill="${q.has(v) ? "#E5484D" : "#23264A"}">${t}</text>`;
      if (ring.has(v)) g += `<circle cx="${f(x + s / 2)}" cy="${f(y + s / 2)}" r="${f(s * 0.4)}" fill="none" stroke="#E5484D" stroke-width="2.4"/>`; }
    if (o.arrows && (o.hl || []).length) { const c = o.hl[0], x = x0 + cols * s + 6;
      for (let r = 0; r < rows - 1; r++) { const y1 = y0 + r * s + s / 2, y2 = y1 + s;
        if (o.up) g += `<path d="M${f(x)} ${f(y2)} C${f(x + 22)} ${f(y2 - 4)} ${f(x + 22)} ${f(y1 + 4)} ${f(x + 2)} ${f(y1)}" fill="none" stroke="#E5484D" stroke-width="2.2"/><path d="M${f(x + 2)} ${f(y1)} l7 3 l-2 -7 z" fill="#E5484D"/>`;
        else g += `<path d="M${f(x)} ${f(y1)} C${f(x + 22)} ${f(y1 + 4)} ${f(x + 22)} ${f(y2 - 4)} ${f(x + 2)} ${f(y2)}" fill="none" stroke="#3E7BFA" stroke-width="2.2"/><path d="M${f(x + 2)} ${f(y2)} l7 -3 l-2 7 z" fill="#3E7BFA"/>`;
        g += `<text x="${f(x + 26)}" y="${f((y1 + y2) / 2 + 5)}" font-size="${f(Math.max(13, s * 0.3))}" font-weight="800" fill="${o.up ? "#E5484D" : "#3E7BFA"}">${o.up ? "−" : "+"}${cols}</text>`; } }
    return g + "</svg>";
  },
  // a sequence in boxes: o.terms (numbers or "?"/"…" strings); o.diff: true (work out from the numbers) or a list of labels; o.pos: show positions above
  seq(o, px) {
    const T = o.terms, n = T.length, W = px * (o.aspect || 2), f = (v) => v.toFixed(1);
    const bw = Math.min(W * 0.2, (W - 24) / (n + (n - 1) * 0.35)), gap = bw * 0.35, bh = bw * 0.72, x0 = (W - n * bw - (n - 1) * gap) / 2, top = o.pos ? bh * 0.55 : 8, y0 = top, H = y0 + bh + (o.diff ? bh * 0.95 : 10) + 6, fs = bh * 0.46;
    let g = `<svg viewBox="0 0 ${f(W)} ${f(H)}" role="img" aria-label="Sequence" style="font-family:var(--body,sans-serif)">`;
    if (o.pos) g += `<text x="${f(x0 - 8)}" y="${f(y0 - 12)}" text-anchor="end" font-size="${f(fs * 0.62)}" fill="#6B7280" font-weight="700">position</text>`;
    T.forEach((t, i) => { const x = x0 + i * (bw + gap), un = typeof t === "string";
      if (o.pos) g += `<text x="${f(x + bw / 2)}" y="${f(y0 - 12)}" text-anchor="middle" font-size="${f(fs * 0.7)}" fill="#6B7280" font-weight="800">${(o.pos === true ? i + 1 : o.pos[i])}</text>`;
      g += `<rect x="${f(x)}" y="${f(y0)}" width="${f(bw)}" height="${f(bh)}" rx="10" fill="${o.hl === i ? "#FCE7B2" : un && t !== "…" ? "#FFF4DC" : "#fff"}" stroke="#23264A" stroke-width="2.2"/>`;
      g += `<text x="${f(x + bw / 2)}" y="${f(y0 + bh / 2 + fs * 0.36)}" text-anchor="middle" font-size="${f(fs)}" font-weight="900" fill="${un && t !== "…" ? "#E5484D" : "#23264A"}">${esc(typeof t === "number" && t < 0 ? "−" + -t : String(t))}</text>`;
      if (o.diff && i < n - 1) { const lab = Array.isArray(o.diff) ? o.diff[i] : typeof T[i + 1] === "number" && typeof t === "number" ? (T[i + 1] - t >= 0 ? "+" : "−") + Math.abs(T[i + 1] - t) : "";
        if (lab === null || lab === undefined) return; const xa = x + bw / 2, xb = x + bw + gap + bw / 2, ya = y0 + bh + 6;
        g += `<path d="M${f(xa)} ${f(ya)} Q${f((xa + xb) / 2)} ${f(ya + bh * 0.55)} ${f(xb)} ${f(ya)}" fill="none" stroke="#3E7BFA" stroke-width="2.2"/><path d="M${f(xb)} ${f(ya)} l-7 1 l4 -6 z" fill="#3E7BFA"/>`;
        if (lab) g += `<text x="${f((xa + xb) / 2)}" y="${f(ya + bh * 0.55 + fs * 0.55)}" text-anchor="middle" font-size="${f(fs * 0.72)}" font-weight="900" fill="#3E7BFA">${esc(String(lab))}</text>`; } });
    return g + "</svg>";
  },
});

// ---------- Unit 3 Inequalities: number lines showing sets ----------
// { from, to, step (labelled every step, default 1), minor (tick gap, default 1),
//   sets: [{ a, ao, b, bo, label, c }]   a/b: left and right ends (null: the set carries on, drawn with an arrow); ao/bo: open circle (true) or filled (false)
//   dots: [v, ...] (integer dots on the line), marks: [{ v, t }] (a label above the line at v), hideLabels: [v, ...] }
const INL = (from, to, sets, o = {}) => ({ inl: { from, to, sets, ...o } });
const GT = (a, o = {}) => ({ a, ao: true, b: null, ...o }), GE = (a, o = {}) => ({ a, ao: false, b: null, ...o });
const LT = (b, o = {}) => ({ a: null, b, bo: true, ...o }), LE = (b, o = {}) => ({ a: null, b, bo: false, ...o });
const BTW = (a, ao, b, bo, o = {}) => ({ a, ao, b, bo, ...o });
// the words and symbols for a set: { a, ao, b, bo } -> "−2 < x ≤ 3", "x > 4"
const NEG3 = (v) => (v < 0 ? "−" + Math.abs(v) : String(v));
const INEQ3 = (s, v = "x") => s.a === null || s.a === undefined ? `${v} ${s.bo ? "<" : "≤"} ${NEG3(s.b)}` : s.b === null || s.b === undefined ? `${v} ${s.ao ? ">" : "≥"} ${NEG3(s.a)}` : `${NEG3(s.a)} ${s.ao ? "<" : "≤"} ${v} ${s.bo ? "<" : "≤"} ${NEG3(s.b)}`;
// the integers in a set, within [lo, hi]
const INTS3 = (s, lo = -1000, hi = 1000) => { const out = []; for (let k = lo; k <= hi; k++) { const okA = s.a === null || s.a === undefined || (s.ao ? k > s.a : k >= s.a), okB = s.b === null || s.b === undefined || (s.bo ? k < s.b : k <= s.b); if (okA && okB) out.push(k); } return out; };
Object.assign(EXTRA_GRAPHS, {
  inl(o, px = 300) {
    const sets = o.sets || [], n = Math.max(1, sets.length), W = px * 1.6, fs = Math.max(13, W / 26), gap = fs * 1.9, base = fs * 1.4 + n * gap, H = base + fs * 2.6;
    const lab = sets.some((s) => s.label), pad = fs * (lab ? Math.max(3.4, 1 + 0.62 * Math.max(...sets.map((s) => String(s.label || "").length))) : 1.3), padR = fs * 1.3, span = o.to - o.from, X = (v) => pad + ((v - o.from) / span) * (W - pad - padR);
    const step = o.step || 1, minor = o.minor || 1, C = (c, i) => (c ? COL[c] || c : ["#0F9D8A", "#3E64E0", "#C26A12", "#8A4FC7"][i % 4]);
    let g = `<svg viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" data-inl="1" role="img" aria-label="Number line from ${NEG3(o.from)} to ${NEG3(o.to)}${sets.length ? " showing " + sets.map((s) => INEQ3(s)).join(", ") : ""}" style="font-family:Nunito,sans-serif"><rect x="1" y="1" width="${(W - 2).toFixed(1)}" height="${(H - 2).toFixed(1)}" rx="${(fs * 0.6).toFixed(1)}" fill="#fff"/>`;
    g += `<line x1="${(pad - fs * 0.6).toFixed(1)}" y1="${base.toFixed(1)}" x2="${(W - padR + fs * 0.6).toFixed(1)}" y2="${base.toFixed(1)}" stroke="#23264A" stroke-width="${(W / 260).toFixed(2)}" stroke-linecap="round"/>`;
    const near = (a, b) => Math.abs(a - b) < 1e-9;
    for (let v = o.from; v <= o.to + 1e-9; v += minor) { const big = near(Math.round((v - o.from) / step) * step + o.from, v), x = X(v), h = big ? fs * 0.5 : fs * 0.28;
      g += `<line x1="${x.toFixed(1)}" y1="${(base - h).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(base + h).toFixed(1)}" stroke="#23264A" stroke-width="${(big ? W / 330 : W / 600).toFixed(2)}"/>`;
      if (big && !(o.hideLabels || []).some((h2) => near(h2, v))) g += `<text x="${x.toFixed(1)}" y="${(base + fs * 1.55).toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="middle" font-weight="700" fill="#23264A">${NEG3(+v.toFixed(6))}</text>`; }
    (o.dots || []).forEach((v) => (g += `<circle cx="${X(v).toFixed(1)}" cy="${base.toFixed(1)}" r="${(fs * 0.22).toFixed(1)}" fill="#23264A"/>`));
    sets.forEach((s, i) => { const y = base - gap * (n - i) + fs * 0.35, c = C(s.c, i), r = fs * 0.36, sw = fs * 0.28, hasA = s.a !== null && s.a !== undefined, hasB = s.b !== null && s.b !== undefined;
      const x1 = hasA ? X(s.a) : pad - fs * 0.2, x2 = hasB ? X(s.b) : W - padR + fs * 0.2;
      [[hasA, s.a], [hasB, s.b]].forEach(([has, v]) => { if (has) g += `<line x1="${X(v).toFixed(1)}" y1="${(y + r).toFixed(1)}" x2="${X(v).toFixed(1)}" y2="${(base - fs * 0.15).toFixed(1)}" stroke="${c}" stroke-width="${(W / 500).toFixed(2)}" stroke-dasharray="${(fs * 0.25).toFixed(1)} ${(fs * 0.2).toFixed(1)}"/>`; });
      g += `<line x1="${(hasA ? x1 + r : x1 + fs * 0.5).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(hasB ? x2 - r : x2 - fs * 0.5).toFixed(1)}" y2="${y.toFixed(1)}" stroke="${c}" stroke-width="${sw.toFixed(1)}" stroke-linecap="butt"/>`;
      if (!hasA) g += `<path d="M ${(x1 - fs * 0.3).toFixed(1)} ${y.toFixed(1)} l ${(fs * 0.85).toFixed(1)} ${(-fs * 0.5).toFixed(1)} v ${fs.toFixed(1)} z" fill="${c}"/>`;
      if (!hasB) g += `<path d="M ${(x2 + fs * 0.3).toFixed(1)} ${y.toFixed(1)} l ${(-fs * 0.85).toFixed(1)} ${(-fs * 0.5).toFixed(1)} v ${fs.toFixed(1)} z" fill="${c}"/>`;
      [[hasA, s.a, s.ao], [hasB, s.b, s.bo]].forEach(([has, v, open]) => { if (has) g += `<circle cx="${X(v).toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${open ? "#fff" : c}" stroke="${c}" stroke-width="${(fs * 0.16).toFixed(1)}"/>`; });
      if (s.label) g += `<text x="${(fs * 0.5).toFixed(1)}" y="${(y + fs * 0.35).toFixed(1)}" font-size="${(fs * 0.95).toFixed(1)}" font-weight="900" fill="${c}">${esc(s.label)}</text>`; });
    (o.marks || []).forEach((m) => (g += `<text x="${X(m.v).toFixed(1)}" y="${(base - fs * 0.75).toFixed(1)}" font-size="${(fs * 0.95).toFixed(1)}" text-anchor="middle" font-weight="900" fill="${m.c ? COL[m.c] || m.c : "#C4314B"}">${esc(m.t)}</text>`));
    return g + "</svg>";
  },
});
// number lines are wide and short: let them use the width of the slide or card (the standard diagram box is sized for square diagrams)
if (typeof document !== "undefined" && document.head && typeof document.createElement === "function") { const st = document.createElement("style"); st.textContent = ".svgwrap:has(> svg[data-inl]){width:100% !important;max-width:640px !important;align-self:center} .tier .svgwrap:has(> svg[data-inl]){width:auto !important;max-width:100% !important} .sbody .col .svgwrap:has(> svg[data-inl]){max-width:600px !important}"; document.head.appendChild(st); }

// ---------- Unit 4: grids use "polys" for shaded shapes, so the Unit 11 polygon panels move to another key ----------
// graph() tries EXTRA_GRAPHS keys before drawing a coordinate grid; a grid spec with polys: [...] would otherwise be sent to the panels drawer.
EXTRA_GRAPHS.polyPanels = EXTRA_GRAPHS.polys; delete EXTRA_GRAPHS.polys;
const POLYS4 = (panels, o = {}) => ({ polyPanels: { panels, ...o } });

// ---------- Unit 4: a coordinate answer that must be a set of points (the lattice points in a region) ----------
// {t: "coords", set: [[x, y], ...], min}: every point typed must be in the set, and at least min different ones (default: all of them).
// The engine's coords check needs a line (rule); this adds set answers for Unit 4 without an engine release. Fold it into checkPart at the next one.
if (typeof checkPart === "function") {
  const base4 = checkPart;
  checkPart = function (spec, val) {
    if (!spec || spec.t !== "coords" || !spec.set) return base4(spec, val);
    if (val === undefined || val === null || val === "") return null;
    const pts = [...String(val).replace(/[−–]/g, "-").matchAll(/\(\s*(-?\d*\.?\d+)\s*,\s*(-?\d*\.?\d+)\s*\)/g)].map((m) => [+m[1], +m[2]]);
    const inSet = (p) => spec.set.some(([x, y]) => x === p[0] && y === p[1]);
    return pts.length > 0 && pts.every(inSet) && new Set(pts.map((p) => p.join(","))).size >= (spec.min || spec.set.length);
  };
}

// ---------- Year 7 Unit 1: base 10 blocks and place value counters in a place value grid ----------
// {b10: {n: {th, h, t, o}, cols: ["h", "t", "o"] (default: the biggest column used down to ones), counters: false, cross: {h: 1} (crossed out: exchanged),
//        add: {t: 10} (new from an exchange, in coral), digits: true (the count under each column), hl: "t", heads: true,
//        dec: true (decimals: a flat is 1 whole, so the columns are tens, ones, tenths and hundredths, with a decimal point between ones and tenths)}}
const B10C = { th: ["thousands", 1000, "#7C5CD6"], h: ["hundreds", 100, "#1E9E6A"], t: ["tens", 10, "#3A6FE0"], o: ["ones", 1, "#E0A21B"] };
const B10K = ["th", "h", "t", "o"];
const B10D = { th: ["tens", 10, "#7C5CD6"], h: ["ones", 1, "#1E9E6A"], t: ["tenths", 0.1, "#3A6FE0"], o: ["hundredths", 0.01, "#E0A21B"] };
const B10M = (dec) => (dec ? B10D : B10C);
const B10F = (x) => (+x.toFixed(2)).toLocaleString("en-GB", { maximumFractionDigits: 2 });
EXTRA_GRAPHS.b10 = (o, px = 420) => {
  const n = o.n || {}, used = B10K.filter((k) => (n[k] || 0) > 0 || (o.cross && o.cross[k]) || (o.add && o.add[k]));
  const C = B10M(o.dec), cols = o.cols || (o.dec ? B10K.slice(Math.min(B10K.indexOf(used[0] || "h"), 1), Math.max(B10K.indexOf(used[used.length - 1] || "t"), 2) + 1) : B10K.slice(Math.min(B10K.indexOf(used[0] || "o"), 2)));
  const cw = px / cols.length, u = Math.min(cw / 13, 13), pad = u * 0.9, top = o.top || 0, hh = top + (o.heads === false ? 4 : Math.max(16, Math.min(22, cw / 6.2)) + 10);
  const T = (x, y, s, fs, c = "#23264A", w = 800) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs.toFixed(1)}" font-weight="${w}" text-anchor="middle" fill="${c}">${s}</text>`;
  const look = (k, i, tot) => { const cr = o.cross && o.cross[k] && i >= tot - o.cross[k], ad = o.add && o.add[k] && i >= tot - o.add[k]; return { cr, f: ad ? "#FFE1DD" : cr ? "#F1F2F6" : o.counters ? "#fff" : "#DCEBFF", s: ad ? "#E5484D" : cr ? "#A3A9BA" : o.counters ? C[k][2] : "#3A6FE0" }; };
  const X = (x, y, w, h) => `<path d="M${x} ${y}L${x + w} ${y + h}M${x + w} ${y}L${x} ${y + h}" stroke="#E5484D" stroke-width="${Math.max(1.6, u * 0.22)}" stroke-linecap="round"/>`;
  let body = "", H = 0;
  cols.forEach((k, ci) => {
    const tot = n[k] || 0, x0 = ci * cw + pad, y0 = hh + pad, w = cw - 2 * pad; let g = "", h = 0;
    if (o.counters) { const r = tot <= 2 ? Math.min(u * 2.3, w / 4.6) : tot <= 6 ? Math.min(u * 1.9, w / 5.4) : Math.min(u * 1.55, w / 6.6), per = Math.max(1, Math.floor(w / (2 * r + r * 0.35))), lab = o.dec ? String(C[k][1]) : C[k][1].toLocaleString("en-GB"), fs = o.dec ? r * Math.min(0.85, 2.2 / lab.length) : r * (k === "th" ? 0.56 : k === "h" ? 0.7 : 0.85);
      for (let i = 0; i < tot; i++) { const L = look(k, i, tot), cx = x0 + r + (i % per) * (2 * r + r * 0.35), cy = y0 + r + Math.floor(i / per) * (2 * r + r * 0.35);
        g += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${L.f}" stroke="${L.s}" stroke-width="${(r * 0.16).toFixed(1)}"/>` + T(cx, cy + fs * 0.36, lab, fs, L.cr ? "#A3A9BA" : L.s, 900) + (L.cr ? X(cx - r * 0.7, cy - r * 0.7, r * 1.4, r * 1.4) : "");
        h = Math.max(h, cy + r - y0); } }
    else if (k === "o") { const s = Math.min(u * 1.35, w / 6.6), per = 5; for (let i = 0; i < tot; i++) { const L = look(k, i, tot), x = x0 + (i % per) * s * 1.25, y = y0 + Math.floor(i / per) * s * 1.25; g += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" rx="${(s * 0.12).toFixed(1)}" fill="${L.f}" stroke="${L.s}" stroke-width="1.3"/>` + (L.cr ? X(x, y, s, s) : ""); h = Math.max(h, y + s - y0); } }
    else if (k === "t") { const per = Math.max(1, Math.floor((w + u * 0.45) / (u * 1.45))); for (let i = 0; i < tot; i++) { const L = look(k, i, tot), x = x0 + (i % per) * u * 1.45, y = y0 + Math.floor(i / per) * u * 10.8;
        g += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${u.toFixed(1)}" height="${(u * 10).toFixed(1)}" rx="${(u * 0.15).toFixed(1)}" fill="${L.f}" stroke="${L.s}" stroke-width="1.3"/>`;
        for (let j = 1; j < 10; j++) g += `<line x1="${x.toFixed(1)}" y1="${(y + j * u).toFixed(1)}" x2="${(x + u).toFixed(1)}" y2="${(y + j * u).toFixed(1)}" stroke="${L.s}" stroke-width="0.6" opacity="0.6"/>`;
        if (L.cr) g += X(x, y, u, u * 10); h = Math.max(h, y + u * 10 - y0); } }
    else { const per = tot <= 1 ? 1 : tot <= 4 ? 2 : 3, gap = u * 0.7, cell = (w - (per - 1) * gap) / per, side = Math.min(k === "h" ? u * 10 : u * 8, cell * (k === "th" ? 0.74 : 1)), dep = k === "th" ? side * 0.34 : 0, c = side / 10;
      for (let i = 0; i < tot; i++) { const L = look(k, i, tot), x = x0 + (i % per) * (cell + gap), y = y0 + dep + Math.floor(i / per) * (side + dep + gap);
        if (k === "th") g += `<path d="M${x} ${y}l${dep} ${-dep}h${side}v${side}l${-dep} ${dep}" fill="${L.f}" stroke="${L.s}" stroke-width="1.2" opacity="0.95"/><path d="M${x + side} ${y}l${dep} ${-dep}" stroke="${L.s}" stroke-width="1.2"/>`;
        g += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${side.toFixed(1)}" height="${side.toFixed(1)}" fill="${L.f}" stroke="${L.s}" stroke-width="1.3"/>`;
        for (let j = 1; j < 10; j++) g += `<path d="M${(x + j * c).toFixed(1)} ${y.toFixed(1)}v${side.toFixed(1)}M${x.toFixed(1)} ${(y + j * c).toFixed(1)}h${side.toFixed(1)}" stroke="${L.s}" stroke-width="0.5" opacity="0.55"/>`;
        if (L.cr) g += X(x, y, side, side); h = Math.max(h, y + side - y0); } }
    body += g; H = Math.max(H, h);
  });
  H = Math.max(H, u * 4); const fsD = Math.max(16, Math.min(30, cw / 4.4)), dig = o.digits === false ? 0 : fsD * 1.6, tH = hh + pad * 2 + H + dig;
  let s = `<svg viewBox="0 0 ${px} ${tH.toFixed(1)}" role="img" aria-label="Place value grid with ${o.counters ? "place value counters" : "base 10 blocks"}" style="font-family:Nunito,sans-serif">`;
  cols.forEach((k, ci) => { const x = ci * cw; s += `<rect x="${(x + 1.5).toFixed(1)}" y="${(1.5 + top).toFixed(1)}" width="${(cw - 3).toFixed(1)}" height="${(tH - 3 - top).toFixed(1)}" rx="10" fill="${o.hl === k ? "#FFF6DC" : "#fff"}" stroke="${o.hl === k ? "#E0A21B" : "#C9D1E3"}" stroke-width="${o.hl === k ? 2.5 : 1.5}"/>`;
    if (o.heads !== false) s += T(x + cw / 2, hh - 9, C[k][0], Math.max(13, Math.min(19, cw / 6.4)), "#6B7390", 800);
    if (dig) s += `<line x1="${x + 8}" y1="${(tH - dig).toFixed(1)}" x2="${x + cw - 8}" y2="${(tH - dig).toFixed(1)}" stroke="#E1E6F0"/>` + T(x + cw / 2, tH - dig * 0.3, String(n[k] || 0), fsD, (n[k] || 0) > 9 ? "#E5484D" : "#23264A", 900); });
  const ip = cols.indexOf("t"); if (o.dec && dig && ip > 0 && cols[ip - 1] === "h") s += `<circle cx="${(ip * cw).toFixed(1)}" cy="${(tH - dig * 0.42).toFixed(1)}" r="${(fsD * 0.13).toFixed(1)}" fill="#23264A"/>`; // the decimal point, between ones and tenths
  return s + body + `</svg>`;
};
const B10 = (n, o = {}) => ({ b10: { n, ...o } });
const B10VAL = (n) => B10K.reduce((a, k) => a + (n[k] || 0) * B10C[k][1], 0);
const B10TXT = (n, cols = B10K, dec) => cols.filter((k) => n[k]).map((k) => `${n[k]} ${n[k] === 1 ? B10M(dec)[k][0].replace(/s$/, "") : B10M(dec)[k][0]}`).join(", ") || "nothing";
const B10SUM = (n, cols = B10K, dec) => cols.filter((k) => n[k]).map((k) => (dec ? B10F((n[k] * B10C[k][1]) / 100) : (n[k] * B10C[k][1]).toLocaleString("en-GB"))).join(" + ");
const B10DV = (n) => B10VAL(n) / 100; // the value of a decimal grid (a flat is 1)

// ---------- the base 10 board: add and take away blocks, exchange 1 for 10 (and 10 for 1), with guided steps then free play ----------
// cfg: {cols: ["h","t","o"], start: {h, t, o}, counters: false, steps: [{t, how, ok(n, v) → true | "feedback"}], free: {how}}
function mountB10(host, cfg) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const cols = cfg.cols || ["h", "t", "o"], steps = cfg.steps || [], dec = !!cfg.dec, C = B10M(dec), VAL = (m) => (dec ? B10DV(m) : B10VAL(m));
  let n = { ...(cfg.start || {}) }, step = 0, free = !steps.length, done = false, counters = !!cfg.counters, fb = "";
  host.innerHTML = `<div class="u6x" style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div data-g style="background:#fff;border-radius:14px"></div>
      <div data-btn style="display:grid;grid-template-columns:repeat(${cols.length},1fr);gap:6px;margin-top:6px"></div>
      <div data-read style="margin-top:8px;font-size:18px;line-height:1.5"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:4px"></div>
      <div data-how style="font-size:15px;line-height:1.45;margin-bottom:8px"></div><div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Guided steps</button><button type="button" data-b="look">${counters ? "Show blocks" : "Show counters"}</button><button type="button" data-b="clear">Clear</button></div></div></div>`;
  const q = (s) => host.querySelector(s);
  const btn = (k, a, t, dis) => `<button type="button" data-k="${k}" data-a="${a}" ${dis ? "disabled" : ""} style="font-size:13px;padding:4px 6px">${t}</button>`;
  function render() {
    q("[data-g]").innerHTML = EXTRA_GRAPHS.b10({ n, cols, counters, digits: true, dec }, 640);
    q("[data-btn]").innerHTML = cols.map((k, i) => `<div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center">${btn(k, "add", "+ 1", (n[k] || 0) >= 19)}${btn(k, "sub", "− 1", !(n[k] > 0))}${i < cols.length - 1 ? btn(k, "down", "1 → 10 " + C[cols[i + 1]][0], !(n[k] > 0) || (n[cols[i + 1]] || 0) > 9) : ""}${i > 0 ? btn(k, "up", "10 → 1 " + C[cols[i - 1]][0].replace(/s$/, ""), (n[k] || 0) < 10) : ""}</div>`).join("");
    const v = VAL(n);
    q("[data-read]").innerHTML = `<b>${B10TXT(n, cols, dec)}</b><br>${B10SUM(n, cols, dec) || "0"} = <b>${dec ? B10F(v) : v.toLocaleString("en-GB")}</b>`;
    q("[data-dots]").innerHTML = steps.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!free && i === step ? "background:#23264A;color:#fff" : i < step || free ? "background:#D7F2E5;color:#1E7A4F" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + (steps.length ? `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${free ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>` : "");
    q("[data-head]").textContent = free ? "Free play" : `Step ${step + 1} of ${steps.length}: ${steps[step].t}`;
    q("[data-how]").innerHTML = free ? (cfg.free && cfg.free.how) || "Make any number. Exchange to show it in different ways." : steps[step].how;
    q("[data-fb]").innerHTML = fb;
    q('[data-b="next"]').style.display = free ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = free || !steps.length ? "none" : ""; q('[data-b="guide"]').style.display = free && steps.length ? "" : "none";
    q('[data-b="look"]').textContent = counters ? "Show blocks" : "Show counters";
  }
  function check() { if (free || done) return; const r = steps[step].ok(n, VAL(n)); if (r === true) { done = true; fb = "✓ " + (steps[step].yes || "Correct."); } else fb = r || ""; }
  host.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const k = b.dataset.k, a = b.dataset.a, i = cols.indexOf(k);
    if (k) { if (a === "add") n[k] = (n[k] || 0) + 1; if (a === "sub") n[k]--; if (a === "down") { n[k]--; n[cols[i + 1]] = (n[cols[i + 1]] || 0) + 10; } if (a === "up") { n[k] -= 10; n[cols[i - 1]] = (n[cols[i - 1]] || 0) + 1; } check(); }
    const x = b.dataset.b;
    if (x === "next" && done) { step++; done = false; fb = ""; if (step >= steps.length) { free = true; step = steps.length - 1; } else if (steps[step].start) n = { ...steps[step].start }; }
    if (x === "free") { free = true; fb = ""; }
    if (x === "guide") { free = false; step = 0; done = false; fb = ""; n = { ...(steps[0].start || cfg.start || {}) }; }
    if (x === "look") counters = !counters;
    if (x === "clear") { n = {}; fb = ""; check(); }
    render();
  });
  render();
  return { get: () => ({ ...n }), set: (v) => { n = { ...v }; render(); } };
}

// ---------- column addition and subtraction, with carries and exchanges shown ----------
// {colm: {a: "352", b: "127", op: "+" | "−", done: 3 (answer columns filled from the right; default all; 0 = a blank answer row), marks: true (carries / exchanges for the done columns),
//         heads: true (place headings), hl: 1 (pick out a column, counted from the right)}}
// Decimals line up on the point; the shorter number gets placeholder zeros (shown in grey).
function colmWork(a, b, op) {
  const sa = String(a), sb = String(b), dp = Math.max((sa.split(".")[1] || "").length, (sb.split(".")[1] || "").length);
  const sc = (s) => { const [i, d = ""] = s.split("."); return (i + d.padEnd(dp, "0")).split("").map(Number).reverse(); };
  const A = sc(sa), B = sc(sb), sub = op !== "+", n0 = Math.max(A.length, B.length), T = A.slice(), res = [], carry = [], marks = [];
  for (let i = 0; i < n0; i++) { const x = T[i] || 0, y = B[i] || 0;
    if (!sub) { const s = x + y + (carry[i] || 0); res[i] = s % 10; if (s >= 10) carry[i + 1] = 1; }
    else { if (x < y) { let j = i + 1; while ((T[j] || 0) === 0 && j < n0) j++; T[j] -= 1; marks[j] = { ...(marks[j] || {}), nw: T[j], at: i }; for (let k = j - 1; k > i; k--) { T[k] = 9; marks[k] = { nw: 9, via10: true, at: i }; } T[i] = x + 10; marks[i] = { ...(marks[i] || {}), plus: true, at: i }; } res[i] = T[i] - y; } }
  if (!sub && carry[n0]) res[n0] = 1;
  if (sub) while (res.length > 1 && res[res.length - 1] === 0 && res.length > dp + 1) res.pop();
  return { A, B, res, carry, marks, dp, sub, n: Math.max(n0, res.length), pad: (s) => (s.split(".")[1] || "").length };
}
EXTRA_GRAPHS.colm = (o, px = 360) => {
  const W = colmWork(o.a, o.b, o.op || "+"), n = W.n, done = o.done == null ? n : o.done, mk = o.mk == null ? done : o.mk, dp = W.dp, hasPt = dp > 0;
  const PV = ["ones", "tens", "hundreds", "thousands", "ten thous.", "hundred th."], DP = ["tenths", "hundredths", "thousandths"];
  const cols = n + 1, cw = Math.min(54, px / (cols + 0.6 + (hasPt ? 0.35 : 0))), fs = cw * 0.66, sm = cw * 0.34, hd = o.heads === false ? 0 : Math.max(11, cw * 0.22) + 6;
  const top = hd + sm * 1.6, rowH = cw * 1.12, Wd = cols * cw + (hasPt ? cw * 0.35 : 0), x0 = (px - Wd) / 2;
  const X = (i) => x0 + (cols - 1 - i) * cw + (hasPt && i >= dp ? 0 : hasPt ? cw * 0.35 : 0) + cw / 2;   // centre of place i (0 = smallest)
  const T = (x, y, s, f, c = "#23264A", w = 800, a = "middle") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${f.toFixed(1)}" font-weight="${w}" text-anchor="${a}" fill="${c}">${s}</text>`;
  const realA = String(o.a), realB = String(o.b), lenI = (s) => s.split(".")[0].length, padA = dp - (realA.split(".")[1] || "").length, padB = dp - (realB.split(".")[1] || "").length;
  const H = top + rowH * 3 + sm * 1.8 + 6; let g = `<svg viewBox="0 0 ${px} ${H.toFixed(1)}" role="img" aria-label="Column ${W.sub ? "subtraction" : "addition"}: ${realA} ${W.sub ? "minus" : "plus"} ${realB}" style="font-family:Nunito,sans-serif">`;
  for (let i = 0; i < n; i++) { const x = X(i);
    if (o.hl === i) g += `<rect x="${(x - cw / 2 + 2).toFixed(1)}" y="${(hd - 2).toFixed(1)}" width="${(cw - 4).toFixed(1)}" height="${(H - hd - 2).toFixed(1)}" rx="8" fill="#FFF6DC"/>`;
    if (hd) { const lab = (i < dp ? DP[dp - 1 - i] : PV[i - dp]) || ""; g += T(x, hd - 6, lab, Math.min(12, cw * 0.26, (cw * 0.96) / (Math.max(4, lab.length) * 0.56)), "#6B7390", 700); } }
  const y1 = top + rowH * 0.78, y2 = y1 + rowH, yl = y2 + rowH * 0.28, y3 = yl + rowH * 0.85;
  const dig = (D, i, y, padN, real) => { const isPad = i < padN, inI = i >= dp ? i - dp < lenI(real) : true; if (!inI && !(i < dp)) return ""; const m = W.sub && D === W.A ? W.marks[i] : null, on = m && o.marks !== false && m.at < mk;
    let s = T(X(i), y, isPad ? "0" : String(D[i] ?? 0), fs, isPad ? "#A3A9BA" : "#23264A", 800);
    if (on && m.nw != null) s += `<line x1="${(X(i) - fs * 0.36).toFixed(1)}" y1="${(y - fs * 0.05).toFixed(1)}" x2="${(X(i) + fs * 0.36).toFixed(1)}" y2="${(y - fs * 0.62).toFixed(1)}" stroke="#E5484D" stroke-width="2.2"/>` + T(X(i) + cw * 0.05, y - fs * 0.86, String(m.nw), sm * 1.05, "#E5484D", 900);
    if (on && m.plus) s += T(X(i) - fs * 0.42, y - fs * 0.34, "1", sm, "#E5484D", 900, "end");
    return s; };
  for (let i = 0; i < Math.max(W.A.length, 1); i++) g += dig(W.A, i, y1, padA, realA);
  for (let i = 0; i < W.B.length; i++) g += dig(W.B, i, y2, padB, realB);
  g += T(X(n) , y2, W.sub ? "−" : "+", fs, "#23264A", 800);
  if (hasPt) { const xp = X(dp) + cw / 2 + cw * 0.175; [y1, y2, y3].forEach((y) => (g += T(xp, y, ".", fs, "#23264A", 900))); }
  g += `<line x1="${(X(n) - cw * 0.4).toFixed(1)}" y1="${yl.toFixed(1)}" x2="${(X(0) + cw * 0.45).toFixed(1)}" y2="${yl.toFixed(1)}" stroke="#23264A" stroke-width="2.2"/><line x1="${(X(n) - cw * 0.4).toFixed(1)}" y1="${(y3 + rowH * 0.3).toFixed(1)}" x2="${(X(0) + cw * 0.45).toFixed(1)}" y2="${(y3 + rowH * 0.3).toFixed(1)}" stroke="#23264A" stroke-width="2.2"/>`;
  for (let i = 0; i < W.res.length; i++) { if (i < done) g += T(X(i), y3, String(W.res[i]), fs, "#1E7A4F", 900); else g += `<rect x="${(X(i) - cw * 0.36).toFixed(1)}" y="${(y3 - fs * 0.78).toFixed(1)}" width="${(cw * 0.72).toFixed(1)}" height="${(fs * 0.95).toFixed(1)}" rx="5" fill="none" stroke="#C9D1E3" stroke-dasharray="4 3"/>`;
    if (!W.sub && W.carry[i] && o.marks !== false && i - 1 < mk) g += T(X(i), y3 + rowH * 0.3 + sm * 1.15, "1", sm, "#E5484D", 900); }
  return g + `</svg>`;
};
const COLM = (a, b, op = "+", o = {}) => ({ colm: { a: String(a), b: String(b), op, ...o } });

// ---------- the column method board: type each answer digit from the right; press Exchange when a column needs it; base 10 blocks show the exchange ----------
// cfg: {steps: [{a, b, op, t, how}], free: true}
function mountColm(host, cfg) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const steps = cfg.steps || [], KEYS = ["o", "t", "h", "th"], PL = ["ones", "tens", "hundreds", "thousands", "ten thousands"];
  let si = 0, free = false, Q, W, done, exch, cnt, addHl, fb = "", fin = false, chain = 1, nEx = 0;
  host.innerHTML = `<div class="u6x" style="display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div data-c style="background:#fff;border-radius:14px;padding:4px"></div><div data-g style="background:#fff;border-radius:14px;margin-top:8px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:4px"></div>
      <div data-how style="font-size:15px;line-height:1.45;margin-bottom:8px"></div>
      <div data-own style="display:none;margin-bottom:8px;font-size:15px"><input data-a type="text" inputmode="numeric" style="width:5.5em" aria-label="First number"> <select data-op aria-label="Add or subtract"><option>+</option><option>−</option></select> <input data-b type="text" inputmode="numeric" style="width:5.5em" aria-label="Second number"> <button type="button" data-x="go">Use these</button> <button type="button" data-x="rand">New question</button></div>
      <div data-ask style="font-size:16px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-x="next">Next step</button><button type="button" data-x="free">Skip to free play</button><button type="button" data-x="guide">Guided steps</button></div></div></div>`;
  const q = (x) => host.querySelector(x);
  function load(a, b, op) { Q = { a: String(a), b: String(b), op }; W = colmWork(Q.a, Q.b, op); done = 0; exch = new Set(); fin = false; fb = ""; addHl = null; nEx = 0;
    const A = W.A, B = W.B; cnt = KEYS.map((_, i) => (op === "+" ? (A[i] || 0) + (B[i] || 0) : A[i] || 0)); }
  const need = (i) => { if (Q.op === "+") return cnt[i] >= 10; return cnt[i] < (W.B[i] || 0); };
  function exchange() { const i = done; if (!need(i) || exch.has(i)) return false;
    if (Q.op === "+") { cnt[i] -= 10; cnt[i + 1] = (cnt[i + 1] || 0) + 1; addHl = { [KEYS[i + 1]]: 1 }; }
    else { let j = i + 1; while (!cnt[j]) j++; cnt[j] -= 1; for (let k = j - 1; k > i; k--) cnt[k] += 9; cnt[i] += 10; addHl = { [KEYS[i]]: 10 }; chain = j - i; }
    exch.add(i); nEx += Q.op === "+" ? 1 : chain; return true; }
  function render() {
    const n = W.res.length, small = W.dp === 0 && W.n <= 4 && Math.max(+Q.a, +Q.b) < 10000;
    q("[data-c]").innerHTML = EXTRA_GRAPHS.colm({ a: Q.a, b: Q.b, op: Q.op, done, mk: exch.has(done) ? done + 1 : done, hl: fin ? undefined : done }, 520);
    q("[data-g]").style.display = small ? "" : "none";
    if (small) { const nn = {}; KEYS.forEach((k, i) => (nn[k] = cnt[i] || 0)); q("[data-g]").innerHTML = EXTRA_GRAPHS.b10({ n: nn, cols: W.n >= 4 || nn.th ? KEYS.slice().reverse() : ["h", "t", "o"], add: addHl || undefined, digits: true, heads: true }, 520); }
    q("[data-dots]").innerHTML = steps.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!free && i === si ? "background:#23264A;color:#fff" : i < si || free ? "background:#D7F2E5;color:#1E7A4F" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${free ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = free ? "Free play" : `Step ${si + 1} of ${steps.length}: ${steps[si].t}`;
    q("[data-how]").innerHTML = free ? "Type your own numbers, or press New question. Work from the ones column to the left." : steps[si].how;
    q("[data-own]").style.display = free ? "" : "none";
    q("[data-ask]").innerHTML = fin ? `<b>${Q.a} ${Q.op} ${Q.b} = ${W.res.slice().reverse().join("").replace(/^0+(?=\d)/, "")}</b>` : `${PL[done - W.dp] || "the " + (done < W.dp ? ["tenths", "hundredths", "thousandths"][W.dp - 1 - done] : "next")} column: <input data-d type="text" inputmode="numeric" maxlength="2" style="width:3em" aria-label="Answer digit"> <button type="button" data-x="chk">Check</button> <button type="button" data-x="ex" ${need(done) && !exch.has(done) ? "" : "disabled"}>Exchange</button>`;
    q("[data-fb]").innerHTML = fb;
    q('[data-x="next"]').style.display = free ? "none" : ""; q('[data-x="next"]').disabled = !fin; q('[data-x="free"]').style.display = free ? "none" : ""; q('[data-x="guide"]').style.display = free ? "" : "none";
    const inp = q("[data-d]"); if (inp) { inp.addEventListener("keydown", (e) => { if (e.key === "Enter") act("chk"); }); }
    [["[data-c] svg", 212], ["[data-g] svg", 222]].forEach(([sel, h]) => { const sv = q(sel); if (sv) Object.assign(sv.style, { maxHeight: h + "px", width: "auto", maxWidth: "100%", display: "block", margin: "0 auto" }); }); // both fit on one slide
  }
  function act(x) {
    const i = done, colName = PL[i - W.dp] || "this";
    if (x === "ex") { if (exchange()) fb = Q.op === "+" ? `${cnt[i] + 10} ${colName} is 1 ${PL[i + 1 - W.dp].replace(/s$/, "")} and ${cnt[i]} ${colName}: the 1 is carried into the next column.` : (chain > 1 ? `There ${chain > 2 ? "were no " + PL.slice(i + 1 - W.dp, i + chain - W.dp).join(" or ") : "were no " + PL[i + 1 - W.dp]}, so 1 ${PL[i + chain - W.dp].replace(/s$/, "")} was exchanged on the way down, leaving 9 in each empty column. ` : "") + `Exchange 1 from the column on the left for 10 ${colName}. Now there are ${cnt[i]} ${colName}, enough to take away ${W.B[i] || 0}.`; }
    if (x === "chk") { const v = (q("[data-d]") || {}).value; if (v === "" || v == null) return; const d = +v;
      if (need(i) && !exch.has(i)) fb = Q.op === "+" ? `This column makes ${cnt[i]}. That's more than 9: press Exchange to swap 10 ${colName} for 1 in the next column.` : `You can't take ${W.B[i] || 0} from ${cnt[i]}. Press Exchange to get 10 more ${colName} from the next column.`;
      else if (d === W.res[i]) { done++; addHl = null; fb = `✓ ${d}.`; if (done >= W.res.length) { fin = true; fb = `✓ ${Q.a} ${Q.op} ${Q.b} = ${W.res.slice().reverse().join("").replace(/^0+(?=\d)/, "")}.` + (nEx ? ` You made ${nEx} exchange${nEx > 1 ? "s" : ""}.` : ""); } }
      else fb = Q.op === "+" ? `Add the ${colName}${i > 0 && exch.has(i - 1) ? ", including the 1 you carried" : ""}: ${(W.A[i] || 0)} + ${(W.B[i] || 0)}${i > 0 && exch.has(i - 1) ? " + 1" : ""}. Write the ones digit of the total.` : `${cnt[i]} − ${W.B[i] || 0} in the ${colName} column.`; }
    if (x === "next" && fin) { si++; if (si >= steps.length) { free = true; si = steps.length - 1; rand(); } else load(steps[si].a, steps[si].b, steps[si].op); }
    if (x === "free") { free = true; rand(); }
    if (x === "guide") { free = false; si = 0; load(steps[0].a, steps[0].b, steps[0].op); }
    if (x === "rand") rand();
    if (x === "go") { const a = q("[data-a]").value.replace(/[,\s]/g, ""), b = q("[data-b]").value.replace(/[,\s]/g, ""), op = q("[data-op]").value; if (/^\d{1,5}$/.test(a) && /^\d{1,5}$/.test(b) && (op === "+" || +a >= +b)) load(a, b, op); else fb = op === "−" && +a < +b ? "Put the bigger number first to subtract." : "Type two whole numbers up to 5 digits."; }
    render(); }
  function rand() { const op = Math.random() < 0.5 ? "+" : "−", a = 200 + Math.floor(Math.random() * 7800), b = 100 + Math.floor(Math.random() * (op === "+" ? 7000 : a - 150)); load(a, Math.min(b, op === "−" ? a - 1 : b), op); }
  host.addEventListener("click", (e) => { const b = e.target.closest("button[data-x]"); if (b) act(b.dataset.x); });
  load(steps[0].a, steps[0].b, steps[0].op); render();
}

// ---------- multiplying and dividing by 10 and 100: the digits move through a place value chart, the point stays ----------
// {shift: {num: "3.4", by: 1 (columns left; −2 means ÷ 100), blank: false (empty boxes for the answer), op: true (the × 10 label)}}
// The moving digits run from the first non-zero digit to the last; zeros between them and the point are placeholders (grey).
const SHIFTD = (s) => { s = String(s).replace(/,/g, ""); const [ip, dp = ""] = s.split("."), D = [...ip.split("").map((d, k) => [+d, ip.length - 1 - k]), ...dp.split("").map((d, k) => [+d, -1 - k])], nz = D.filter(([d]) => d); if (!nz.length) return [];
  const hi = nz[0][1], lo = nz[nz.length - 1][1]; return D.filter(([, p]) => p <= hi && p >= lo); };
const SHIFTZ = (M) => { if (!M.length) return [[0, 0]]; const hi = M[0][1], lo = M[M.length - 1][1], Z = []; if (lo > 0) for (let p = 0; p < lo; p++) Z.push([0, p]); if (hi < 0) for (let p = 0; p > hi; p--) Z.push([0, p]); return Z; };
const SHIFTS = (M) => { const all = [...M, ...SHIFTZ(M)], hi = Math.max(...all.map(([, p]) => p)), lo = Math.min(0, ...all.map(([, p]) => p)); let s = ""; for (let p = hi; p >= lo; p--) { const c = all.find(([, q]) => q === p); s += (c ? c[0] : 0) + (p === 0 && lo < 0 ? "." : ""); } return s; }; // digits → "0.07"
const SHIFTF = (s) => { const [i, d] = String(s).split("."); return (+i).toLocaleString("en-GB") + (d ? "." + d : ""); };
let SHIFTN = 0;
EXTRA_GRAPHS.shift = (o, px = 420) => {
  const by = o.by || 0, A = SHIFTD(o.num), B = A.map(([d, p]) => [d, p + by]), ZA = SHIFTZ(A), ZB = SHIFTZ(B), all = [...A, ...B, ...ZA, ...ZB].map(([, p]) => p);
  const hi = Math.max(0, ...all), lo = Math.min(0, ...all), n = hi - lo + 1, NM = { 5: "hundred thousands", 4: "ten thousands", 3: "thousands", 2: "hundreds", 1: "tens", 0: "ones", "-1": "tenths", "-2": "hundredths", "-3": "thousandths", "-4": "ten thousandths", "-5": "hundred thousandths" };
  const lw = o.op === false ? 0 : px * 0.17, cw = Math.min((px - lw) / n, px * 0.15), x0 = (px - lw - cw * n) / 2, bs = cw * 0.8, fh = Math.max(11, Math.min(15, cw / 5.6)), y1 = fh * 2.2, gap = Math.max(bs * 1.1, 46), y2 = y1 + bs + gap, H = y2 + bs + 10, id = `shm${++SHIFTN}`;
  const X = (p) => x0 + (hi - p) * cw + cw / 2, f = (v) => v.toFixed(1), col = "#0E7C86";
  let g = `<svg viewBox="0 0 ${px} ${f(H)}" role="img" aria-label="${esc(SHIFTF(SHIFTS(A)))} ${by > 0 ? "×" : "÷"} ${10 ** Math.abs(by)}: the digits move ${Math.abs(by)} column${Math.abs(by) > 1 ? "s" : ""} ${by > 0 ? "left" : "right"}" style="font-family:Nunito,sans-serif"><defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${col}"/></marker></defs>`;
  for (let p = hi; p >= lo; p--) { const fs = Math.min(fh, (cw * 0.95) / (NM[p].length * 0.52)); g += `<text x="${f(X(p))}" y="${f(fh * 1.3)}" font-size="${f(fs)}" font-weight="800" text-anchor="middle" fill="#6B7390">${NM[p]}</text>`; }
  if (lo < 0) { const xb = x0 + (hi + 1) * cw; g += `<line x1="${f(xb)}" y1="${f(y1 - 4)}" x2="${f(xb)}" y2="${f(y2 + bs + 4)}" stroke="#23264A" stroke-width="1.4" stroke-dasharray="4 4" opacity=".45"/>`;
    [[A, ZA, y1], [B, ZB, y2]].forEach(([M, Z, y]) => { if ([...M, ...Z].some(([, p]) => p < 0)) g += `<circle cx="${f(xb)}" cy="${f(y + bs * 0.82)}" r="${f(bs * 0.07)}" fill="#23264A"/>`; }); }
  const box = (p, y, d, grey, blank) => `<rect x="${f(X(p) - bs / 2)}" y="${f(y)}" width="${f(bs)}" height="${f(bs)}" rx="${f(bs * 0.14)}" fill="#fff" stroke="${grey || blank ? "#A3A9BA" : "#C9D1E3"}" stroke-width="1.6" ${blank ? 'stroke-dasharray="5 4"' : ""}/>` + (blank ? "" : `<text x="${f(X(p))}" y="${f(y + bs * 0.7)}" font-size="${f(bs * 0.58)}" font-weight="900" text-anchor="middle" fill="${grey ? "#A3A9BA" : "#23264A"}">${d}</text>`);
  A.forEach(([d, p]) => (g += box(p, y1, d))); ZA.forEach(([d, p]) => (g += box(p, y1, d, true)));
  B.forEach(([d, p]) => (g += box(p, y2, d, false, o.blank))); ZB.forEach(([d, p]) => (g += box(p, y2, d, true, o.blank)));
  A.forEach(([, p]) => { const xa = X(p), xb = X(p + by), ya = y1 + bs + 3, yb = y2 - 4; g += `<path d="M${f(xa)} ${f(ya)} Q${f((xa + xb) / 2)} ${f((ya + yb) / 2 + 6)} ${f(xb)} ${f(yb)}" fill="none" stroke="${col}" stroke-width="2" marker-end="url(#${id})"/>`; });
  if (lw) g += `<text x="${f(px - lw / 2)}" y="${f(y1 + bs + gap / 2 + 8)}" font-size="${f(Math.min(26, lw / 3))}" font-weight="900" text-anchor="middle" fill="${col}">${by > 0 ? "×" : "÷"} ${10 ** Math.abs(by)}</text>`;
  return g + `</svg>`;
};
const SHIFT = (num, by, o = {}) => ({ shift: { num: String(num), by, ...o } });

// ---------- related calculations: a known fact above, the new calculation below, with the changes on arrows ----------
// {rel: {top: ["36", "×", "7", "=", "252"], bot: ["3.6", "×", "7", "=", "?"], arr: [[0, "÷ 10"], [4, "÷ 10"]]}}
let RELN = 0;
EXTRA_GRAPHS.rel = (o, px = 420) => {
  const n = Math.max(o.top.length, o.bot.length), tw = px / n, fs = Math.min(34, tw * 0.42, ...[...o.top, ...o.bot].map((t) => (tw * 0.92) / (String(t).length * 0.6))), y1 = fs * 1.2, y2 = y1 + fs * 3.4, H = y2 + fs * 0.6, id = `rlm${++RELN}`, col = "#0E7C86", f = (v) => v.toFixed(1), X = (i) => tw * (i + 0.5);
  let g = `<svg viewBox="0 0 ${px} ${f(H)}" role="img" aria-label="${esc(o.top.join(" "))}, so ${esc(o.bot.join(" "))}" style="font-family:Nunito,sans-serif"><defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${col}"/></marker></defs><rect x="1" y="1" width="${px - 2}" height="${f(H - 2)}" rx="12" fill="#fff"/>`; // white card, so it reads on the dark objective slides
  const tok = (t, i, y) => { const q = String(t) === "?", w = Math.max(fs * 1.3, String(t).length * fs * 0.6 + fs * 0.4); return (q ? `<rect x="${f(X(i) - w / 2)}" y="${f(y - fs * 0.95)}" width="${f(w)}" height="${f(fs * 1.25)}" rx="${f(fs * 0.2)}" fill="#FFE1DD" stroke="#E5484D" stroke-width="1.5"/>` : "") + `<text x="${f(X(i))}" y="${f(y)}" font-size="${f(fs)}" font-weight="${/^[×÷=+−]$/.test(t) ? 700 : 900}" text-anchor="middle" fill="${q ? "#E5484D" : "#23264A"}">${esc(String(t))}</text>`; };
  o.top.forEach((t, i) => (g += tok(t, i, y1))); o.bot.forEach((t, i) => (g += tok(t, i, y2)));
  (o.arr || []).forEach(([i, lab]) => { const x = X(i), left = x + 6 + String(lab).length * fs * 0.36 > px; g += `<line x1="${f(x)}" y1="${f(y1 + fs * 0.4)}" x2="${f(x)}" y2="${f(y2 - fs * 1.15)}" stroke="${col}" stroke-width="2.2" marker-end="url(#${id})"/><text x="${f(left ? x - 6 : x + 6)}" y="${f((y1 + y2) / 2 - fs * 0.1)}" font-size="${f(fs * 0.55)}" font-weight="900" text-anchor="${left ? "end" : "start"}" fill="${col}">${esc(lab)}</text>`; }); // labels that would run off the right go on the left
  return g + `</svg>`;
};
const REL = (top, bot, arr) => ({ rel: { top, bot, arr } });
