// Year 8 Unit 6 Ratio review: shared helpers, the ratio builder explorer and the extension generator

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
  const bar = (parts, o = {}) => ({ bar: { rows: parts.map((n, i) => ({ label: o.names ? o.names[i] : "", n, color: (o.colors && o.colors[i]) || COLS[i % COLS.length], txt: o.txt ? o.txt[i] : undefined, right: o.right ? o.right[i] : undefined })),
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
@media (max-width: 760px) { .u6x-read { grid-template-columns: 1fr 1fr; } .u6x-pic { grid-template-columns: 1fr; } }
.sec-graph [data-anim] svg[aria-label="Bar model"] { background: #fff; border-radius: 22px; }
.pp .svgwrap svg[aria-label="Bar model"] { width: 100%; height: auto; max-height: 100%; } .pp .svgwrap { width: min(100%, 900px); display: flex; align-items: center; }
.bu-g svg[aria-label="Bar model"] { width: 100%; height: auto; }
.col > .svgwrap:has(svg[aria-label="Coordinate grid"]) { width: min(430px, 34vh) !important; } /* I do / We do grids fit under the question */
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
      <div class="qactions"><input type="text" data-a aria-label="Your answer" autocomplete="off"><button data-go class="primary">Check</button><button data-vis>${esc(spec.visLabel || "Show the bar model")}</button><button data-work>Show working</button><button data-new>Next question</button><span class="fb small"></span></div>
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
      else { S.streak = 0; fb.textContent = tries >= 2 ? "Not yet. Look at the bar model, or press Show working." : q.t === "ratio" && q.form === "simplest" && checkPart({ t: "ratio", v: q.ans }, inp.value) ? "Right ratio, but not in its simplest form yet." : "Not quite. Which parts are being compared: part with part, or part with the whole?"; fb.style.color = "var(--coral)"; }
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
  // { rows: [{ label, vals: [..] }, { label, vals }], hide: [[row, i], ...] shown as "?", hl: i (a column picked out), arrows: [{ from, to, t }] }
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
