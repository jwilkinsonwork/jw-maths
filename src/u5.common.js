// Year 8 Unit 5 Accuracy and estimation: shared helpers, the number-line explorer and the extension generator

const NUM_PH = "your answer"; // no fraction hint in this unit
const U5 = (() => {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const fix = (v) => +(+v).toFixed(10);
  // 3450.7 → "3,450.7"; money → "£3,450.70"; dp fixes the decimal places shown
  function fmt(v, o = {}) {
    const dp = o.dp !== undefined ? o.dp : o.money ? (Math.abs(v - Math.round(v)) < 1e-9 && !o.pence ? 0 : 2) : (String(fix(v)).split(".")[1] || "").length;
    let t = Math.abs(fix(v)).toFixed(dp); const [a, b] = t.split(".");
    t = (o.comma === false ? a : a.replace(/\B(?=(\d{3})+(?!\d))/g, ",")) + (b ? "." + b : "");
    return (v < 0 ? "−" : "") + (o.money ? "£" : "") + t;
  }
  const money = (v) => fmt(v, { money: true, dp: 2 });
  // rounding: halfway goes up
  const roundTo = (v, step) => fix(Math.floor(fix(v / step) + 0.5) * step);
  const below = (v, step) => fix(Math.floor(fix(v / step)) * step);
  const above = (v, step) => { const b = below(v, step); return fix(Math.abs(b - v) < 1e-12 ? b : b + step); };
  const dpOf = (step) => Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
  // the number line for rounding v to the nearest step: the two neighbours, halfway, v marked, an arrow to the answer
  function nlFor(v, step, o = {}) {
    let lo = below(v, step), hi = lo + step; if (Math.abs(lo - v) < 1e-12 && o.mid !== false) { lo = fix(v - step); hi = fix(v + step); }
    hi = fix(hi); const r = roundTo(v, step), dp = o.dp !== undefined ? o.dp : Math.max(dpOf(step), o.money ? 2 : 0);
    const spec = { from: lo, to: hi, major: step, minor: o.minor || step / 10, dp: o.labelDp !== undefined ? o.labelDp : o.money ? (step >= 1 ? 0 : 2) : dpOf(step), money: !!o.money,
      marks: [{ v, label: o.label !== undefined ? o.label : fmt(v, { money: o.money, dp: o.money ? 2 : undefined }) }] };
    if (o.half !== false) spec.half = fix((lo + hi) / 2);
    if (o.halfLabel === false) spec.halfLabel = false;
    if (o.arrow) spec.arrows = [{ from: v, to: r }];
    if (o.hide) spec.hide = o.hide;
    return { nl: spec, r, lo, hi };
  }
  const word = (step, money) => (money ? (step === 1 ? "the nearest £1" : step === 0.1 ? "the nearest 10p" : `the nearest £${fmt(step)}`) : step >= 1 ? `the nearest ${fmt(step, { comma: false })}` : `${dpOf(step)} decimal place${dpOf(step) === 1 ? "" : "s"}`);
  const colName = { 1: "ones", 10: "tens", 100: "hundreds", 1000: "thousands", 10000: "ten thousands", 0.1: "tenths", 0.01: "hundredths", 0.001: "thousandths" };
  return { R, pick, fix, fmt, money, roundTo, below, above, dpOf, nlFor, word, colName };
})();

(() => { const st = document.createElement("style"); st.textContent = `
.u5x { display: flex; flex-direction: column; gap: 12px; height: 100%; }
.u5x-top { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.u5x-top .lbl { font: 800 14px var(--body); color: var(--muted); text-transform: uppercase; letter-spacing: .05em; }
.u5x-top button { font: 800 16px var(--body); padding: 6px 12px; }
.u5x-top button.on { background: var(--ink); color: #fff; }
.u5x-line { background: #fff; border-radius: 14px; border: 2px solid var(--line, #E1E6F0); padding: 4px 8px; touch-action: none; cursor: ew-resize; user-select: none; }
.u5x-line svg { width: 100%; max-width: 760px; margin: 0 auto; height: auto; display: block; }
.u5x-read { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.u5x-read div { background: #fff; border: 2px solid var(--line, #E1E6F0); border-radius: 12px; padding: 8px 10px; }
.u5x-read b { display: block; font: 800 12px var(--body); text-transform: uppercase; letter-spacing: .05em; color: var(--muted); }
.u5x-read span { font: 800 24px var(--body); }
.u5x-read .ans { background: var(--teal); border-color: var(--teal); color: #fff; } .u5x-read .ans b { color: #E8FFF6; }
.u5x-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.u5x-row button { font: 800 15px var(--body); padding: 6px 12px; }
.u5x-row input { font: 800 20px var(--body); width: 150px; padding: 4px 8px; border: 2px solid var(--ink); border-radius: 8px; }
.u5x-why { font-size: 17px; line-height: 1.4; }
#student .explorer-host { height: auto !important; padding: 16px; border: 2px solid var(--ink); }
#student .explorer-host + ol { background: #fff; border: 2px solid var(--ink); border-radius: 12px; padding: 14px 18px 14px 44px; font-size: 18px; line-height: 1.5; margin-top: 14px; }
#student .explorer-host + ol::before { content: "Think about"; display: block; margin-left: -26px; font: 800 16px var(--body); color: var(--coral); }
@media (max-width: 700px) { .u5x-read { grid-template-columns: 1fr 1fr; } .u5x-read span { font-size: 20px; } }
.pp .svgwrap svg[aria-label^="Number line"] { width: 100%; height: auto; max-height: 100%; } .pp .svgwrap { width: 100%; display: flex; align-items: center; }
.bu-g.bu-nl { width: 560px !important; } .bu.big .bu-g.bu-nl { width: 620px !important; }
.bu-g.bu-nl svg { width: 100%; height: auto; }
.u5e .ext-q { font-size: 22px; line-height: 1.4; } .ext-big.u5e .ext-q { font-size: 30px; }
.u5e .u5e-line { background: #fff; border-radius: 12px; padding: 4px; margin: 10px 0; }
.u5e .u5e-line svg { width: 100%; height: auto; }
.u5e input { font: 800 22px var(--body); width: 180px; padding: 5px 10px; border: 2px solid var(--ink); border-radius: 8px; }
`; document.head.appendChild(st); })();

// ---------- the number-line rounder: drag the pin, choose what to round to ----------
// cfg: { modes: [{ key, label, step, money?, min, max, fine }], start: { mode, v } }
function mountRounder(host, cfg) {
  const M = cfg.modes; let mi = Math.max(0, M.findIndex((m) => m.key === (cfg.start && cfg.start.mode))), v = (cfg.start && cfg.start.v) ?? 3.72;
  host.innerHTML = `<div class="u5x"><div class="u5x-top"><span class="lbl">Round to</span>${M.map((m, i) => `<button type="button" data-m="${i}">${esc(m.label)}</button>`).join("")}</div>
    <div class="u5x-line" data-line title="Drag along the line to move the number"></div>
    <div class="u5x-read"><div><b>The number</b><span data-v></span></div><div><b>Between</b><span data-b></span></div><div><b>Halfway</b><span data-h></span></div><div class="ans"><b>Rounded</b><span data-r></span></div></div>
    <div class="u5x-why" data-why></div>
    <div class="u5x-row"><button type="button" data-n="-1">◀ smaller</button><button type="button" data-n="1">bigger ▶</button><button type="button" data-rand>🎲 New number</button><span style="flex:1"></span><label class="small">Type a number <input type="text" data-in inputmode="decimal" aria-label="Type a number"></label></div></div>`;
  const q = (s) => host.querySelector(s), line = q("[data-line]");
  let lo = 0, hi = 1;
  function draw() {
    const m = M[mi], f = (x) => U5.fmt(x, { money: m.money, dp: m.money ? 2 : undefined }), N = U5.nlFor(v, m.step, { money: m.money, arrow: true, mid: false });
    lo = N.lo; hi = N.hi; const r = N.r, half = U5.fix((lo + hi) / 2);
    line.innerHTML = graph(N, 460);
    q("[data-v]").textContent = f(v); q("[data-b]").textContent = `${U5.fmt(lo, { money: m.money })} and ${U5.fmt(hi, { money: m.money })}`; q("[data-h]").textContent = U5.fmt(half, { money: m.money, dp: m.money && m.step < 1 ? 2 : undefined }); q("[data-r]").textContent = U5.fmt(r, { money: m.money, dp: m.dp });
    const d1 = U5.fix(v - lo), d2 = U5.fix(hi - v);
    q("[data-why]").innerHTML = Math.abs(v - half) < 1e-9 ? `<b>${f(v)}</b> is exactly halfway. We always round halfway <b>up</b>, so it rounds to <b>${U5.fmt(r, { money: m.money, dp: m.dp })}</b>.`
      : `<b>${f(v)}</b> is ${U5.fmt(d1, { money: m.money, dp: m.money ? 2 : undefined })} above ${U5.fmt(lo, { money: m.money })} and ${U5.fmt(d2, { money: m.money, dp: m.money ? 2 : undefined })} below ${U5.fmt(hi, { money: m.money })}. It is nearer to <b>${U5.fmt(r, { money: m.money, dp: m.dp })}</b>${v < half ? ": it is below halfway, so round down" : ": it is past halfway, so round up"}.`;
    host.querySelectorAll("[data-m]").forEach((b) => b.classList.toggle("on", +b.dataset.m === mi));
    if (cfg.onDraw) cfg.onDraw(v, m, r); // a lesson can add its own display (e.g. a place-value chart)
  }
  const snap = (x) => { const m = M[mi]; return U5.fix(Math.round(x / m.fine) * m.fine); };
  const clamp = (x) => Math.min(M[mi].max, Math.max(M[mi].min, x));
  host.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { mi = +b.dataset.m; const m = M[mi]; if (v < m.min || v > m.max || (!cfg.keepOnSwitch && Math.abs(v - U5.roundTo(v, m.fine)) > 1e-9)) v = m.start ?? snap(U5.R(m.min / m.fine, m.max / m.fine) * m.fine); draw(); }));
  host.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => { v = clamp(U5.fix(v + +b.dataset.n * M[mi].fine)); draw(); }));
  q("[data-rand]").onclick = () => { const m = M[mi]; v = snap(U5.R(Math.ceil(m.min / m.fine), Math.floor(m.max / m.fine)) * m.fine); draw(); };
  q("[data-in]").addEventListener("change", (e) => { const x = parseNum(e.target.value); if (isFinite(x)) { v = clamp(snap(x)); draw(); } e.target.value = ""; });
  let drag = false;
  const at = (e) => { const svg = line.querySelector("svg"), r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, px = ((e.clientX - r.left) / r.width) * vb.width, pad = vb.width * 0.06;
    v = clamp(snap(lo + ((px - pad) / (vb.width - 2 * pad)) * (hi - lo))); v = Math.min(Math.max(v, lo), hi); draw(); };
  line.addEventListener("pointerdown", (e) => { drag = true; line.setPointerCapture(e.pointerId); at(e); });
  line.addEventListener("pointermove", (e) => { if (drag) at(e); });
  line.addEventListener("pointerup", () => (drag = false));
  draw();
}

// ---------- extension: a random rounding question generator with Easy / Medium / Hard ----------
// spec: { title, intro, note, make(level) → { q, ans, keep?, spec?, work, unit? } }
function u5Ext(spec) {
  function widget(big) {
    const S = state.ext || (state.ext = { level: "easy", correct: 0, tried: 0, streak: 0, best: 0, top: "" });
    const d = document.createElement("div"); d.className = "ext u5e" + (big ? " ext-big" : "");
    d.innerHTML = `<div class="ext-ctl"><div class="tierpick" data-g="level"><button class="g" data-v="easy">Easy</button><button class="y" data-v="medium">Medium</button><button class="r" data-v="hard">Hard</button></div><span class="small" data-score></span></div>
      <div class="q"><div class="ext-q" data-q></div><div class="u5e-line" data-line hidden></div>
      <div class="qactions"><input type="text" data-a inputmode="decimal" aria-label="Your answer" autocomplete="off"><button data-go class="primary">Check</button><button data-nl>${esc(spec.visLabel || "Show the number line")}</button><button data-work>Show working</button><button data-new>Next question</button><span class="fb small"></span></div>
      <div class="model hidden" data-w></div></div><p class="small muted ext-note">${spec.note}</p>`;
    let q, tries, helped, done; const fb = d.querySelector(".fb"), w = d.querySelector("[data-w]"), inp = d.querySelector("[data-a]"), ln = d.querySelector("[data-line]");
    const score = () => { d.querySelector("[data-score]").innerHTML = `Correct: <b>${S.correct}</b> · Streak: <b>${S.streak}</b> · Best streak: <b>${S.best}</b>`; };
    const sync = () => d.querySelectorAll(".tierpick button").forEach((b) => b.classList.toggle("primary", b.dataset.v === S.level));
    const fresh = () => { q = typeof seeded === "function" ? seeded(`ext:${S.level}:${S.n || 0}`, () => spec.make(S.level)) : spec.make(S.level); tries = 0; helped = false; done = false; d.querySelector("[data-q]").innerHTML = tex(q.q); ln.hidden = true; ln.innerHTML = q.spec ? graph(q.spec, big ? 520 : 420) : ""; d.querySelector("[data-nl]").hidden = !q.spec; w.innerHTML = tex(q.work); w.classList.add("hidden"); inp.value = ""; fb.textContent = ""; };
    const check = () => {
      if (done || !inp.value.trim()) return; tries++;
      const ok = checkPart({ t: "num", v: q.ans, keep: q.keep }, inp.value);
      if (ok) { done = true; if (!helped && tries === 1) { S.correct++; S.streak++; S.best = Math.max(S.best, S.streak); } fb.textContent = "✓ Correct! Press Next question."; fb.style.color = "var(--teal)"; }
      else { S.streak = 0; fb.textContent = tries >= 2 ? "Not yet. Look at the number line, or press Show working." : q.keep && Math.abs(parseNum(inp.value) - q.ans) < 1e-9 ? `Right value, but write it as ${q.keep}: keep the zero to show the accuracy.` : "Not quite. Which two values is it between? Which is nearer?"; fb.style.color = "var(--coral)"; }
      if (tries === 1) S.tried++; save(); score();
    };
    d.querySelectorAll(".tierpick button").forEach((b) => (b.onclick = () => { S.level = b.dataset.v; S.n = (S.n || 0) + 1; save(); sync(); fresh(); }));
    d.querySelector("[data-go]").onclick = check; inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); check(); } });
    d.querySelector("[data-nl]").onclick = () => { ln.hidden = false; };
    d.querySelector("[data-work]").onclick = () => { w.classList.remove("hidden"); ln.hidden = !q.spec; helped = true; };
    d.querySelector("[data-new]").onclick = () => { S.n = (S.n || 0) + 1; save(); fresh(); }; d.addEventListener("click", (e) => e.stopPropagation());
    sync(); score(); fresh(); return d;
  }
  return { widget, make: spec.make, title: spec.title, intro: spec.intro };
}

// ---------- the backwards rounder: from a rounded number back to the range it came from ----------
// cfg.modes: [{ key, label, step, unit: 1 (whole numbers) | 0.01 (money) | 0 (any value), money?, suffix?, name?, min, max, start }]
// U5.bounds(r, step, unit) → { lo, hi, top } where top is the largest value (or null when there isn't one)
U5.bounds = (r, step, unit) => { const lo = U5.fix(r - step / 2), hi = U5.fix(r + step / 2); return { lo, hi, top: unit ? U5.fix(hi - unit) : null }; };
// the number line for a rounded value: the bounds as dashed lines and the range as a bracket
U5.boundsLine = (r, step, o = {}) => {
  const B = U5.bounds(r, step, o.unit), f = (x) => U5.fmt(x, { money: o.money, dp: o.money ? (step >= 1 && !o.pence ? 0 : 2) : undefined }) + (o.suffix ? " " + o.suffix : "");
  const nl = { from: U5.fix(r - step), to: U5.fix(r + step), major: step, minor: step / 10, money: !!o.money, dp: o.money ? (step >= 1 ? 0 : 2) : U5.dpOf(step),
    halves: o.noBounds ? [] : [{ v: B.lo, label: o.boundLabels === false ? "" : f(B.lo) }, { v: B.hi, label: o.boundLabels === false ? "" : f(B.hi) }],
    marks: [{ v: r, label: "", color: "accent1" }] };
  if (o.bracket !== false) nl.bracket = { from: B.lo, to: o.unit ? B.top : B.hi, hiOpen: !o.unit, label: o.label || "" };
  if (o.pin !== undefined) nl.marks.push({ v: o.pin, label: o.pinLabel !== undefined ? o.pinLabel : U5.fmt(o.pin, { money: o.money, dp: o.money ? 2 : undefined }), lift: 1.15 });
  return { nl, ...B };
};
function mountBounds(host, cfg) {
  const M = cfg.modes; let mi = Math.max(0, M.findIndex((m) => m.key === cfg.start)), r = M[mi].start, pin = null;
  host.innerHTML = `<div class="u5x"><div class="u5x-top"><span class="lbl">Rounded to</span>${M.map((m, i) => `<button type="button" data-m="${i}">${esc(m.label)}</button>`).join("")}</div>
    <div class="u5x-row"><b>The rounded number:</b><button type="button" data-r="-1" aria-label="Smaller rounded number">◀</button><span class="u5b-r" data-rv></span><button type="button" data-r="1" aria-label="Bigger rounded number">▶</button><span style="flex:1"></span><label class="small">Type a rounded number <input type="text" data-in inputmode="decimal" aria-label="Rounded number"></label></div>
    <div class="u5x-line" data-line title="Drag along the line to test a number"></div>
    <div class="u5x-read"><div><b>Lower bound</b><span data-lo></span></div><div><b>Upper bound</b><span data-hi></span></div><div><b>Smallest</b><span data-sm></span></div><div class="ans"><b>Largest</b><span data-lg></span></div></div>
    <div class="u5x-why" data-why></div><div class="u5x-why" data-pin></div></div>`;
  const q = (s) => host.querySelector(s), line = q("[data-line]");
  const m = () => M[mi], f = (x, pence) => U5.fmt(x, { money: m().money, dp: m().money ? (pence || Math.abs(x - Math.round(x)) > 1e-9 ? 2 : 0) : undefined }) + (m().suffix ? " " + m().suffix : "");
  const fine = () => (m().unit || m().step / 100);
  function draw() {
    const md = m(), B = U5.bounds(r, md.step, md.unit), N = U5.boundsLine(r, md.step, { unit: md.unit, money: md.money, pin: pin === null ? undefined : pin, pinLabel: pin === null ? undefined : f(pin, true) });
    line.innerHTML = graph(N, 460);
    q("[data-rv]").textContent = f(r); q("[data-lo]").textContent = f(B.lo, md.money); q("[data-hi]").textContent = f(B.hi, md.money);
    q("[data-sm]").textContent = f(B.lo, md.money); q("[data-lg]").textContent = md.unit ? f(B.top, md.money) : `less than ${f(B.hi)}`;
    const nm = md.name || "number";
    q("[data-why]").innerHTML = md.unit === 1 ? `Half of ${U5.fmt(md.step)} is ${U5.fmt(md.step / 2)}. Any whole number from <b>${f(B.lo)}</b> to <b>${f(B.top)}</b> rounds to ${f(r)}. ${f(B.hi)} itself rounds <b>up</b> to ${f(r + md.step)}.`
      : md.unit ? `Half of ${f(md.step)} is ${f(md.step / 2, true)}. Any ${nm} from <b>${f(B.lo, true)}</b> to <b>${f(B.top, true)}</b> rounds to ${f(r)}. ${f(B.hi, true)} rounds <b>up</b>, so the largest is 1p less.`
      : `Half of ${f(md.step)} is ${f(md.step / 2)}. Any ${nm} from <b>${f(B.lo)}</b> up to, but not including, <b>${f(B.hi)}</b> rounds to ${f(r)}: <b>${U5.fmt(B.lo)} ≤ ${nm} &lt; ${U5.fmt(B.hi)}</b>. There's no largest: ${f(U5.fix(B.hi - md.step / 100))}, ${f(U5.fix(B.hi - md.step / 1000))}… all round to ${f(r)}.`;
    if (pin === null) q("[data-pin]").innerHTML = `<span class="muted">Drag along the line to test a number.</span>`;
    else { const rr = U5.roundTo(pin, md.step), ok = Math.abs(rr - r) < 1e-9;
      q("[data-pin]").innerHTML = `${f(pin, true)} rounds to <b>${f(rr)}</b> ${ok ? `<span style="color:var(--teal);font-weight:800">✓ in the range</span>` : `<span style="color:var(--coral);font-weight:800">✗ not in the range</span>`}`; }
    host.querySelectorAll("[data-m]").forEach((b) => b.classList.toggle("on", +b.dataset.m === mi));
  }
  const setR = (x) => { const md = m(); r = Math.min(md.max, Math.max(md.min, U5.roundTo(x, md.step))); pin = null; draw(); };
  host.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { mi = +b.dataset.m; r = m().start; pin = null; draw(); }));
  host.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => setR(r + +b.dataset.r * m().step)));
  q("[data-in]").addEventListener("change", (e) => { const x = parseNum(e.target.value); if (isFinite(x)) setR(x); e.target.value = ""; });
  let drag = false;
  const at = (e) => { const svg = line.querySelector("svg"), rc = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, px = ((e.clientX - rc.left) / rc.width) * vb.width, pad = vb.width * 0.07, md = m(), lo = r - md.step, hi = r + md.step;
    pin = U5.fix(Math.round((lo + ((px - pad) / (vb.width - 2 * pad)) * (hi - lo)) / fine()) * fine()); pin = Math.min(Math.max(pin, U5.fix(lo)), U5.fix(hi)); draw(); };
  line.addEventListener("pointerdown", (e) => { drag = true; line.setPointerCapture(e.pointerId); at(e); });
  line.addEventListener("pointermove", (e) => { if (drag) at(e); });
  line.addEventListener("pointerup", () => (drag = false));
  draw();
}
(() => { const st = document.createElement("style"); st.textContent = `.u5b-r { font: 800 26px var(--body); min-width: 110px; text-align: center; background: #fff; border: 2px solid var(--ink); border-radius: 10px; padding: 2px 10px; }`; document.head.appendChild(st); })();
