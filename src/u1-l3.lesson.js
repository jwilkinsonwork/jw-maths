// U1-L3 Generalising linear sequences: lesson-specific interactive code
const SEEDA3 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SQA3 = (terms, o = {}) => ({ seq: { terms, diff: true, ...o } });
const NGA3 = (cols, o = {}) => ({ ngrid: { cols, rows: 4, start: 1, hl: [], ...o } });
const ANA3 = (n) => (/^(8|11|18)$/.test(String(n)) ? "An" : "A");
const ORDA3 = (n) => n + ([11, 12, 13].includes(n % 100) ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
const TA3 = (a, d, n) => a + (n - 1) * d;
const LISTA3 = (a, d, k = 4) => Array.from({ length: k }, (_, i) => a + i * d);

// ---------- explorer: sequence bars ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const N = 8, CH = 300, BW = 48, GAP = 18, GX = 54, GY = 34, LIM = 200;
  let YMAX = 60, PX = CH / YMAX;
  const rescale = () => { YMAX = Math.max(40, Math.ceil((Math.max(...T) + 8) / 20) * 20); PX = CH / YMAX; };
  const W = GX + N * (BW + GAP) + 10, H = GY + CH + 44;
  const STEPS = [
    { k: "fix", t: "Make it linear", how: "One term is wrong, so the differences aren't all the same. Drag that bar up or down until the sequence is linear.", load: () => { set(3, 4); T[3] = 16; } },
    { k: "col", t: "A grid column", how: "Drag the 1st bar to change the first term and the 2nd bar to change the difference. Make the column of a 6-column grid that starts with 5: 5, 11, 17, …", load: () => set(2, 3) },
    { k: "jump", t: "Count the jumps", how: "Each orange block is one jump of the difference. Tap the 8th bar. How many jumps does it have? Complete: 8th term = 5 + □ × 6.", load: () => set(5, 6), ask: [["j", "5 + □ × 6"]] },
    { k: "far", t: "Beyond the bars", how: "Only 8 bars fit. Use the jumps to find the 50th term of 5, 11, 17, … Type it in.", load: () => set(5, 6), ask: [["v", "50th term"]] },
    { k: "gen", t: "Any position", how: "Make the sequence 20, 23, 26, … Then complete its tracking calculation: □ + (n − 1) × □.", load: () => set(12, 5), ask: [["a", "First term"], ["d", "× (n − 1)"]] },
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.3fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><svg data-g viewBox="0 0 ${W} ${H}" style="width:100%;flex:none;aspect-ratio:${W}/${H};height:auto;background:#fff;border-radius:16px;user-select:none;touch-action:none" role="img" aria-label="Bar chart of a sequence: drag the first bar for the first term, the second bar for the difference, or any bar to change that term"></svg>
      <div data-read style="margin-top:8px;font-size:17px;line-height:1.55"></div><div data-ask style="display:none;margin-top:6px;font-size:16px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button><button type="button" data-b="lin" style="display:none">Make it linear again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), svg = q("[data-g]");
  let a = 3, d = 4, T = [], sel = null, step = 0, done = false, freeMode = false, fb = "", drag = null;
  function set(na, nd) { a = na; d = nd; T = LISTA3(a, d, N); }
  const isLin = () => T.every((v, i) => v === a + i * d), diffs = () => T.slice(1).map((v, i) => v - T[i]), K = () => (freeMode ? "free" : STEPS[step].k);
  const constD = () => { const D = diffs(); return D.every((x) => x === D[0]); };
  function draw() { let g = "";
    for (let v = 0; v <= YMAX; v += YMAX > 100 ? 20 : 10) { const y = GY + CH - v * PX; g += `<line x1="${GX - 4}" x2="${W - 6}" y1="${y}" y2="${y}" stroke="#EEF1F6"/><text x="${GX - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#9AA3B5">${v}</text>`; }
    const lin = isLin(), D = diffs(), mode = D.length ? D.slice().sort((x, y) => D.filter((z) => z === y).length - D.filter((z) => z === x).length)[0] : 0;
    T.forEach((v, i) => { const x = GX + i * (BW + GAP) + GAP / 2, base = GY + CH, own = v === a + i * d;
      if (own) { g += `<rect x="${x}" y="${base - a * PX}" width="${BW}" height="${a * PX}" fill="#9FD5DF" stroke="#2A7F8E" stroke-width="1.2" data-i="${i}" style="cursor:ns-resize"/>`;
        for (let j = 0; j < i; j++) { const y0 = base - (a + (j + 1) * d) * PX; g += `<rect x="${x}" y="${y0}" width="${BW}" height="${d * PX}" fill="${j % 2 ? "#FFD3A6" : "#FFB870"}" stroke="#C26A12" stroke-width="1" data-i="${i}" style="cursor:ns-resize"/>`; } }
      else g += `<rect x="${x}" y="${base - v * PX}" width="${BW}" height="${v * PX}" fill="#E8EAF0" stroke="#E5484D" stroke-width="2" stroke-dasharray="5 3" data-i="${i}" style="cursor:ns-resize"/>`;
      if (sel === i) g += `<rect x="${x - 3}" y="${base - v * PX - 3}" width="${BW + 6}" height="${v * PX + 6}" fill="none" stroke="#23264A" stroke-width="2.5" rx="3" pointer-events="none"/>`;
      g += `<text x="${x + BW / 2}" y="${base - v * PX - 7}" text-anchor="middle" font-size="16" font-weight="800" fill="#23264A" pointer-events="none">${v}</text>`;
      g += `<text x="${x + BW / 2}" y="${base + 18}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#6B7280" pointer-events="none">${ORDA3(i + 1)}</text>`;
      if (i > 0) { const dd = v - T[i - 1], bad = !constD() && dd !== mode; g += `<text x="${x - GAP / 2}" y="${base + 36}" text-anchor="middle" font-size="12.5" font-weight="800" fill="${bad ? "#E5484D" : "#C26A12"}" pointer-events="none">${dd >= 0 ? "+" : "−"}${Math.abs(dd)}</text>`; }
      if (i === 0 || i === 1) g += `<text x="${x + BW / 2}" y="${GY - 18}" text-anchor="middle" font-size="11" font-weight="800" fill="${i ? "#C26A12" : "#2A7F8E"}" pointer-events="none">${i ? "difference ↕" : "first term ↕"}</text>`; });
    svg.innerHTML = g; }
  function read() { const el = q("[data-read]"), D = diffs(), lin = constD(), hideJ = !done && K() === "jump", hideV = !done && K() === "far";
    let s = `Differences: <b>${D.map((x) => (x >= 0 ? "+" : "−") + Math.abs(x)).join("  ")}</b> → ${lin ? `<b style="color:#0F6E5C">constant difference ${D[0]}: linear</b>` : `<b style="color:#E5484D">not all the same: non-linear</b>`}`;
    if (sel != null) { const v = T[sel]; s += isLin() ? `<br>${ORDA3(sel + 1)} term: <b>${a} + ${hideJ ? "□" : sel} × ${d}${hideJ ? "" : ` = ${v}`}</b> (${hideJ ? "?" : sel} jump${sel === 1 ? "" : "s"} after the 1st term)` : `<br>${ORDA3(sel + 1)} term: <b>${v}</b>. It doesn't follow the jumps, so no single tracking calculation fits.`; }
    if (isLin()) s += `<br><span style="color:#3E7BFA">Any position: <b>${K() === "gen" && !done ? "□ + (n − 1) × □" : `${a} + (n − 1) × ${d}`}</b>${hideV ? "" : K() === "far" || K() === "free" ? ` · 50th term: ${a} + 49 × ${d} = ${TA3(a, d, 50)}` : ""}</span>`;
    el.innerHTML = s; }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Make your own sequences. Drag a later bar to break the pattern: what happens to the differences? Can you make a linear sequence whose 8th term is 100?" : STEPS[step].how;
    const ask = q("[data-ask]"), want = !freeMode && !done && STEPS[step].ask && ready();
    if (want) { if (ask.dataset.k !== K()) { ask.dataset.k = K(); ask.style.display = ""; ask.innerHTML = STEPS[step].ask.map(([k, l]) => `${l} <input data-a="${k}" type="number" style="width:4.5em">`).join(" ") + ` <button type="button" data-b="chk">Check</button>`;
      ask.querySelector('[data-b="chk"]').onclick = chk; ask.querySelectorAll("input").forEach((i) => (i.onkeydown = (e) => { if (e.key === "Enter") chk(); })); } }
    else { ask.style.display = "none"; ask.dataset.k = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
    q('[data-b="lin"]').style.display = freeMode && !isLin() ? "" : "none"; }
  function ready() { const k = K(); if (k === "jump") return isLin() && a === 5 && d === 6 && sel === 7; if (k === "far") return isLin() && a === 5 && d === 6; if (k === "gen") return isLin() && a === 20 && d === 3; return false; }
  function check() { if (done || freeMode) return; const k = K();
    if (k === "fix") { if (isLin() && a === 3 && d === 4) { done = true; fb = "✓ 3, 7, 11, 15, 19, …: <b>+4 every time</b>. A constant difference makes it linear."; } else fb = !constD() ? "Look for the difference in red. Which bar is out of step?" : "Now it's linear, but put the first two bars back: 3, then 7."; }
    if (k === "col") { if (isLin() && a === 5 && d === 6) { done = true; fb = "✓ 5, 11, 17, 23, …: going down a row of a 6-column grid adds 6 every time, so <b>every grid column is linear</b>."; } else fb = !isLin() ? "Drag only the first two bars." : a !== 5 ? `First term ${a}: drag the 1st bar to 5.` : `Difference ${d}: drag the 2nd bar to 11.`; }
    if (k === "jump") fb = !isLin() || a !== 5 || d !== 6 ? "Press Start the guide again if the bars have moved." : sel !== 7 ? "Tap the 8th bar." : "Count the orange blocks on top of the first term.";
    if (k === "far") fb = "50th term: how many jumps after the 1st?";
    if (k === "gen") fb = !isLin() ? "Drag only the first two bars." : a !== 20 ? `First term ${a}: drag the 1st bar to 20.` : d !== 3 ? `Difference ${d}: drag the 2nd bar to 23.` : "Now complete the tracking calculation."; }
  function chk() { const v = (n) => parseFloat((q(`[data-a="${n}"]`) || {}).value), k = K();
    if (k === "jump") { if (v("j") === 7) { done = true; fb = "✓ <b>5 + 7 × 6 = 47</b>. The 1st term has no jumps, so the 8th term has 7."; } else fb = v("j") === 8 ? "Count the orange blocks: the 1st term has none, so the 8th has one fewer than 8." : "Count the orange blocks on the 8th bar."; }
    if (k === "far") { if (v("v") === 299) { done = true; fb = "✓ 49 jumps: <b>5 + 49 × 6 = 299</b>. No need to draw 50 bars."; } else fb = v("v") === 305 ? "5 + 50 × 6 is 50 jumps: that reaches the 51st term." : "The 50th term is 49 jumps of 6 after 5."; }
    if (k === "gen") { if (v("a") === 20 && v("d") === 3) { done = true; fb = "✓ <b>20 + (n − 1) × 3</b> works for every position: n = 1 gives 20, n = 10 gives 47. You've generalised it."; } else fb = v("a") === 3 && v("d") === 20 ? "Swapped: the first term comes first, the difference is what each jump adds." : "Start at the first term; each jump adds the difference."; }
    render(); }
  function render() { draw(); read(); panel(); }
  const val = (e) => { const R = svg.getBoundingClientRect(), y = ((e.clientY - R.top) / R.height) * H; return Math.max(0, Math.min(YMAX, LIM, Math.round((GY + CH - y) / PX))); };
  function apply(i, v) {
    if (i === 0) { const nd = isLin() ? d : d; a = Math.max(1, Math.min(40, v)); T = LISTA3(a, nd, N); }
    else if (i === 1) { d = Math.max(0, Math.min(12, v - a)); T = LISTA3(a, d, N); }
    else T[i] = v;
    check(); render(); }
  svg.addEventListener("pointerdown", (e) => { const t = e.target.dataset || {}; if (t.i == null) return; const i = +t.i; sel = i; drag = { i, y: e.clientY, moved: false }; svg.setPointerCapture && svg.setPointerCapture(e.pointerId); check(); render(); });
  svg.addEventListener("pointermove", (e) => { if (!drag) return; if (!drag.moved && Math.abs(e.clientY - drag.y) < 4) return; drag.moved = true; apply(drag.i, val(e)); });
  ["pointerup", "pointercancel"].forEach((ev) => svg.addEventListener(ev, () => { if (drag) { drag = null; rescale(); render(); } }));
  const load = () => { STEPS[step].load(); rescale(); sel = null; done = false; fb = ""; check(); };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"],[data-b="lin"]').forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; fb = ""; sel = null; } else load(); }
    if (k === "free") { freeMode = true; fb = ""; sel = null; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    if (k === "lin") { T = LISTA3(a, d, N); rescale(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  "linear sequence": (t) => { const k = Math.floor(t / 0.8) % 4; return { spec: SQA3([5, 9, 13, 17, 21], { hl: k }), cap: k < 4 ? "+4 every time: linear" : "" }; },
  "constant difference": (t) => { const k = Math.floor(t / 0.9) % 4, T = [5, 9, 13, 17, 21]; return { spec: SQA3(T, { hl: k + 1 }), cap: `${T[k + 1]} − ${T[k]} = 4` }; },
  "non-linear": (t) => { const k = Math.floor(t / 0.9) % 4, T = [1, 4, 9, 16, 25]; return { spec: SQA3(T, { hl: k + 1 }), cap: `${T[k + 1]} − ${T[k]} = ${T[k + 1] - T[k]}: the difference changes` }; },
  "tracking calculation": (t) => { const k = Math.floor(t / 1) % 4; return { spec: SQA3([20, 23, 26, 29], { pos: true, diff: false, hl: k }), cap: `${ORDA3(k + 1)} term: 20 + ${k} × 3 = ${20 + 3 * k}` }; },
  generalise: (t) => { const k = Math.floor(t / 1.1) % 5; return { spec: SQA3([20, 23, 26, 29, "…"], { pos: true, diff: false, hl: k }), cap: k < 4 ? `position ${k + 1}: 20 + ${k} × 3` : "position n: 20 + (n − 1) × 3" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  lin: (t) => { const ph = Math.floor(t / 2.4) % 2, T = ph ? [1, 4, 9, 16] : [5, 9, 13, 17]; return { spec: SQA3(T), step: ph ? "non-linear" : "linear", cap: ph ? "+3, +5, +7: changing" : "+4, +4, +4: constant" }; },
  jumps: (t) => { const k = Math.floor(t / 1.1) % 4; return { spec: SQA3([20, 23, 26, 29], { pos: true, hl: k }), step: `${k} jump${k === 1 ? "" : "s"}`, cap: `20 + ${k} × 3 = ${20 + 3 * k}` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDA3(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label }), YN = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label });
    const L4 = (s) => s.slice(0, 4).join(", ") + ", …", who = () => pick(["Ali", "Ben", "Sam", "Jon"]);
    const nonlin = () => { const a = int(1, 9), d = int(2, 6), g = pick([1, 2, 3]), s = [a]; for (let i = 0; i < 4; i++) s.push(s[i] + d + i * g); return s; };
    const G = {
      "0-green-0": () => { const a = int(2, 20), d = int(3, 11); return { q: "Use the diagram. What is the difference between the terms?", a: `${d}`, parts: [N(d, "Difference")], graph: SQA3(LISTA3(a, d)) }; },
      "0-green-1": () => { const yes = R() < 0.5, s = yes ? LISTA3(int(2, 20), int(2, 9)) : nonlin().slice(0, 4); return { q: "Use the diagram. Is the sequence linear?", a: yes ? "Yes: the same difference each time" : "No: the differences change", parts: [YN(yes, "Linear?")], graph: SQA3(s) }; },
      "0-green-2": () => { const a = int(2, 20), d = int(3, 11), s = LISTA3(a, d, 6); return { q: "Use the diagram. Write the next two terms.", a: `${s[4]}, ${s[5]}`, parts: [N(s[4], "5th term"), N(s[5], "6th term")], graph: SQA3(s.slice(0, 4)) }; },
      "0-yellow-0": () => { const yes = R() < 0.3; let s, nx; if (yes) { const a = int(2, 15), d = int(3, 9); s = LISTA3(a, d, 5); nx = s[4]; } else { s = nonlin(); nx = s[4]; }
        return { q: `Is ${L4(s)} linear? If the pattern of differences carries on, what is the next term?`, a: `${yes ? "Yes" : "No"}; ${nx}`, parts: [YN(yes, "Linear?"), N(nx, "Next term")] }; },
      "0-yellow-1": () => { const c = int(4, 11), k = int(1, c); return { q: `${ANA3(c)} ${c}-column grid starts at 1. What is the difference down the column that starts with ${k}? What is its 4th term?`, a: `${c}; ${k + 3 * c}`, parts: [N(c, "Difference"), N(k + 3 * c, "4th term")] }; },
      "0-yellow-2": () => { const a = int(2, 20), d = int(3, 12); return { q: `Fill in the gaps in the linear sequence ${a}, □, ${a + 2 * d}, □.`, a: `${a + d}, ${a + 3 * d}`, parts: [N(a + d, "2nd term"), N(a + 3 * d, "4th term")] }; },
      "0-red-0": () => { const a = int(2, 20), d = int(3, 12), p = int(2, 3), r = p + int(2, 4); return { q: `The ${ORDA3(p)} term of a linear sequence is ${TA3(a, d, p)} and the ${ORDA3(r)} term is ${TA3(a, d, r)}. What is the 1st term?`, a: `${a} (difference ${d})`, parts: [N(a, "1st term")] }; },
      "0-red-1": () => { const d = int(3, 9), X = int(15, 60), c = R() < 0.6 ? d : pick([d + 1, d + 2, d - 1].filter((x) => x > 1)), yes = c === d, row = Math.floor((X - 1) / c) + 1;
        return { q: `Is ${L4(LISTA3(X, d))} part of a column of ${ANA3(c).toLowerCase()} ${c}-column grid starting at 1? Which row of that grid is ${X} in?`, a: `${yes ? "Yes" : "No"}; row ${row}`, parts: [YN(yes, "Part of a column?"), N(row, `Row of ${X}`)] }; },
      "0-red-2": () => { const a = int(2, 15), d = int(3, 12), k = int(6, 12); return { q: `A linear sequence has 1st term ${a} and ${ORDA3(k)} term ${TA3(a, d, k)}. What is the difference?`, a: `${d}`, parts: [N(d, "Difference")] }; },
      "1-green-0": () => { const a = int(2, 20), d = int(3, 9), k = int(5, 9); return { q: `Use the diagram. How many jumps of the difference take you from the 1st term to the ${ORDA3(k)} term?`, a: `${k - 1}`, parts: [N(k - 1, "Jumps")], graph: SQA3(LISTA3(a, d), { pos: true }) }; },
      "1-green-1": () => { const a = int(2, 20), d = int(3, 9), k = int(5, 9); return { q: `Use the diagram. Complete the tracking calculation for the ${ORDA3(k)} term, ${a} + □ × ${d}, and work it out.`, a: `${a} + ${k - 1} × ${d} = ${TA3(a, d, k)}`, parts: [N(k - 1, "Jumps"), N(TA3(a, d, k), `${ORDA3(k)} term`)], graph: SQA3(LISTA3(a, d), { pos: true }) }; },
      "1-green-2": () => { const a = int(2, 20), d = int(3, 9), k = int(15, 30); return { q: `Use the diagram. Find the ${ORDA3(k)} term.`, a: `${a} + ${k - 1} × ${d} = ${TA3(a, d, k)}`, parts: [N(TA3(a, d, k), `${ORDA3(k)} term`)], graph: SQA3(LISTA3(a, d), { pos: true }) }; },
      "1-yellow-0": () => { const a = int(5, 40), d = int(2, 12); if (a === d) return null; return { q: `Write the tracking calculation for the term in position n of ${L4(LISTA3(a, d))}: □ + (n − 1) × □.`, a: `${a} + (n − 1) × ${d}`, parts: [N(a, "First term"), N(d, "× (n − 1)")] }; },
      "1-yellow-1": () => { const a = int(5, 40), d = int(2, 12), k = int(20, 60); return { q: `Use a tracking calculation to find the ${ORDA3(k)} term of ${L4(LISTA3(a, d))}`, a: `${a} + ${k - 1} × ${d} = ${TA3(a, d, k)}`, parts: [N(TA3(a, d, k), `${ORDA3(k)} term`)] }; },
      "1-yellow-2": () => { const a = int(5, 30), d = int(3, 12), k = int(12, 40), X = TA3(a, d, k); return { q: `Which position in ${L4(LISTA3(a, d))} is ${X}?`, a: `${X - a} ÷ ${d} = ${k - 1} jumps: position ${k}`, parts: [N(k, "Position")] }; },
      "1-red-0": () => { const a = int(5, 40), d = int(2, 12), m = pick([50, 100, 200]); return { q: `A sequence has tracking calculation ${a} + (n − 1) × ${d}. What are its 1st and ${ORDA3(m)} terms?`, a: `${a} and ${a} + ${m - 1} × ${d} = ${TA3(a, d, m)}`, parts: [N(a, "1st term"), N(TA3(a, d, m), `${ORDA3(m)} term`)] }; },
      "1-red-1": () => { const a = int(5, 20), d = int(3, 9), yes = R() < 0.5, k = int(20, 50), X = yes ? TA3(a, d, k) : TA3(a, d, k) + int(1, d - 1);
        return { q: `Is ${X} in the sequence ${L4(LISTA3(a, d))}?`, a: yes ? `Yes: ${X} − ${a} = ${X - a} = ${k - 1} × ${d}, the ${ORDA3(k)} term` : `No: ${X} − ${a} = ${X - a}, and ${X - a} ÷ ${d} isn't whole`, parts: [YN(yes, "In the sequence?")] }; },
      "1-red-2": () => { const d = int(3, 9), a = int(1, 15), yes = R() < 0.5, c = a - d, ben = yes ? `${d} × n ${c >= 0 ? "+" : "−"} ${Math.abs(c)}` : `${d} × n + ${a}`; if (c === 0) return null; const A = who(), B = pick(["Mia", "Ava", "Bo"].filter((x) => x !== A));
        return { q: `For ${L4(LISTA3(a, d))} ${A} writes ${a} + (n − 1) × ${d}. ${B} writes ${ben}. Do they always give the same term?`, a: yes ? `Yes: both give ${a}, ${a + d}, ${a + 2 * d}, …` : `No: ${B}'s gives ${d + a} for the 1st term`, parts: [YN(yes, "Always the same?")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-2"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Subtract a term from the next one.", look: [/difference/] }, "0-green-1": { how: 0, t: "Are all the differences the same?", look: [/linear/] }, "0-green-2": { how: 0, t: "Keep adding the difference.", look: [/next/] },
    "0-yellow-0": { how: 0, t: "Write the differences. Do they change? How?", look: [/linear/] }, "0-yellow-1": { how: 1, t: "Going down a row adds the number of columns.", look: [/column/] }, "0-yellow-2": { how: 2, t: "Two jumps between the terms you know.", look: [/gaps/] },
    "0-red-0": { how: 2, t: "Find the difference first: change ÷ jumps.", look: [/term/] }, "0-red-1": { how: 1, t: "A column of a c-column grid goes up by c.", look: [/column/] }, "0-red-2": { how: 2, t: "How many jumps from the 1st term to that term?", look: [/difference/] },
    "1-green-0": { how: 0, t: "The 1st term has no jumps.", look: [/jumps/] }, "1-green-1": { how: 0, t: "Jumps = position − 1.", look: [/tracking/] }, "1-green-2": { how: 0, t: "First term + (position − 1) × difference.", look: [/term/] },
    "1-yellow-0": { how: 1, t: "The first term, then the difference.", look: [/tracking/] }, "1-yellow-1": { how: 0, t: "Position − 1 jumps of the difference.", look: [/term/] }, "1-yellow-2": { how: 2, t: "Take away the first term, divide by the difference, add 1.", look: [/position/] },
    "1-red-0": { how: 1, t: "Put n = 1, then the other position.", look: [/tracking/] }, "1-red-1": { how: 2, t: "Is the gap from the first term a whole number of jumps?", look: [/sequence/] }, "1-red-2": { how: 1, t: "Try n = 1 and n = 2 in both.", look: [/writes/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Linear sequences", intro: "A new question every time. Pick your level.",
  note: "Easy: a term far along. Medium: a missing term. Hard: which position?",
  make(level) {
    const R = SEEDA3(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    const a = int(3, 40), d = int(2, 12), s = LISTA3(a, d).join(", ") + ", …";
    if (level === "easy") { const n = int(10, 40); return { q: `What is the ${ORDA3(n)} term of ${s}?`, ans: TA3(a, d, n), work: `${n - 1} jumps: ${a} + ${n - 1} × ${d} = ${TA3(a, d, n)}.` }; }
    if (level === "medium") { const g = int(2, 4); return { q: `A linear sequence has 1st term ${a} and ${ORDA3(g + 1)} term ${TA3(a, d, g + 1)}. What is its 2nd term?`, ans: a + d, work: `${TA3(a, d, g + 1) - a} ÷ ${g} = ${d}, so ${a} + ${d} = ${a + d}.` }; }
    const n = int(25, 120), X = TA3(a, d, n); return { q: `Which position in ${s} is ${X}?`, ans: n, work: `${X} − ${a} = ${X - a} = ${n - 1} × ${d}: ${n - 1} jumps, so position ${n}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1 uses this diagram.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }] };

// ---------- Build it up: a term far along ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDA3(Math.floor(Math.random() * 1e9)); return { a: 5 + Math.floor(R() * 25), d: 2 + Math.floor(R() * 9), n: 12 + Math.floor(R() * 30) }; };
  const s1 = (M) => ({ kind: "num", ans: M.d, label: "The difference", why: () => `${M.a + M.d} − ${M.a}`, hint: "subtract a term from the next" });
  const s2 = (M) => ({ kind: "num", ans: M.n - 1, label: `Jumps to the ${ORDA3(M.n)} term`, why: () => `${M.n} − 1`, hint: "the 1st term has no jumps" });
  const s3 = (M) => ({ kind: "num", ans: TA3(M.a, M.d, M.n), label: `The ${ORDA3(M.n)} term`, why: () => `${M.a} + ${M.n - 1} × ${M.d}`, hint: "first term + jumps × difference" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Find the ${ORDA3(M.n)} term of ${LISTA3(M.a, M.d).join(", ")}, …`, spec: SQA3(LISTA3(M.a, M.d), { pos: true }), steps: steps(M) }; } });
  return { 1: { title: "a term far along", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Difference", "New: find the difference.", (M) => [s1(M)]), card("Jumps", "New: count the jumps.", (M) => [s1(M), s2(M)]), card("The term", "New: first term + jumps × difference.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
