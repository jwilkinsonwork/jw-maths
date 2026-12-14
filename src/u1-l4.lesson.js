// U1-L4 Position-to-term rules: lesson-specific interactive code
const SEEDA4 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SQA4 = (terms, o = {}) => ({ seq: { terms, diff: true, ...o } });
const ORDA4 = (n) => n + ([11, 12, 13].includes(n % 100) ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
const RULA4 = (d, c) => `${d === 1 ? "" : d}n${c > 0 ? ` + ${c}` : c < 0 ? ` − ${-c}` : ""}`;
const SEQA4 = (d, c, k = 4) => Array.from({ length: k }, (_, i) => d * (i + 1) + c);

// ---------- explorer: rule machine ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const MN = (v) => (v < 0 ? "−" + -v : String(v));
  const N = 8, CH = 240, BW = 46, GAP = 16, GX = 54, GY = 30, W = GX + (N + 1) * (BW + GAP) + 10, H = GY + CH + 40;
  const STEPS = [
    { k: "use", t: "Use a rule", how: "The sliders are set to 4n + 3. Tap the 5th bar. What is 4 × 5 + 3? Type the 5th term.", load: () => go(4, 3), ask: [["v", "5th term"]] },
    { k: "far", t: "Any position", how: "Only 8 bars fit, but the rule works for any position. Type the 50th term of 4n + 3.", load: () => go(4, 3), ask: [["v", "50th term"]] },
    { k: "back", t: "Is it in?", how: "Is 83 a term of 4n + 3? Undo the rule: take off 3, then divide by 4. Type its position.", load: () => go(4, 3), ask: [["p", "Position of 83"]] },
    { k: "match", t: "Match the bars", how: "The blue outlines are the sequence 5, 8, 11, 14, … Drag the sliders until your bars fill them exactly.", load: () => { go(1, 0); tgt = SEQA4(3, 2, N); } },
    { k: "find", t: "Find the rule", how: "The outlines are 20, 23, 26, 29, … Find the rule: the difference multiplies n, and the zero term (the term before the 1st) is added.", load: () => { go(1, 0); tgt = SEQA4(3, 17, N); }, ask: [["d", "□n"], ["c", "+ □"]] },
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.3fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center;margin-bottom:6px;font-weight:800">
      <label style="display:flex;gap:6px;align-items:center;color:#C26A12">× n <input data-s="d" type="range" min="1" max="12" step="1" style="width:150px"> <span data-sv="d"></span></label>
      <label style="display:flex;gap:6px;align-items:center;color:#2A7F8E">add <input data-s="c" type="range" min="-10" max="20" step="1" style="width:190px"> <span data-sv="c"></span></label>
      <span data-rule style="font-size:20px;color:#23264A"></span></div>
      <svg data-g viewBox="0 0 ${W} ${H}" style="width:100%;flex:none;aspect-ratio:${W}/${H};height:auto;background:#fff;border-radius:16px;user-select:none;touch-action:none" role="img" aria-label="Bars for the terms of the rule: each bar is the position times the multiplier, plus the number added"></svg>
      <div data-read style="margin-top:6px;font-size:15.5px;line-height:1.5"></div><div data-ask style="display:none;margin-top:6px;font-size:16px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), svg = q("[data-g]"), sd = q('[data-s="d"]'), sc = q('[data-s="c"]');
  let d = 4, c = 3, tgt = null, sel = null, step = 0, done = false, freeMode = false, fb = "", YMAX = 60;
  function go(nd, nc) { d = nd; c = nc; tgt = null; }
  const K = () => (freeMode ? "free" : STEPS[step].k), T = (n) => d * n + c;
  function fix() { const lo = Math.max(-10, 1 - d); sc.min = lo; if (c < lo) c = lo; sd.value = d; sc.value = c; }
  function rescale() { const vals = [T(N), ...(tgt || [])]; YMAX = Math.max(40, Math.ceil((Math.max(...vals) + 8) / 20) * 20); }
  function draw() { const PX = CH / YMAX, base = GY + CH; let g = "";
    for (let v = 0; v <= YMAX; v += YMAX > 100 ? 20 : 10) { const y = base - v * PX; g += `<line x1="${GX - 4}" x2="${W - 6}" y1="${y}" y2="${y}" stroke="#EEF1F6"/><text x="${GX - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#9AA3B5">${v}</text>`; }
    for (let n = 0; n <= N; n++) { const x = GX + n * (BW + GAP) + GAP / 2, v = T(n);
      if (n === 0) { if (c > 0) g += `<rect x="${x}" y="${base - c * PX}" width="${BW}" height="${c * PX}" fill="none" stroke="#2A7F8E" stroke-width="1.6" stroke-dasharray="4 3"/>`;
        g += `<text x="${x + BW / 2}" y="${base - Math.max(c, 0) * PX - 7}" text-anchor="middle" font-size="14" font-weight="800" fill="#2A7F8E">${MN(c)}</text><text x="${x + BW / 2}" y="${base + 18}" text-anchor="middle" font-size="12" font-weight="700" fill="#2A7F8E">0th</text>`; continue; }
      if (tgt) { const tv = tgt[n - 1]; g += `<rect x="${x - 3}" y="${base - tv * PX}" width="${BW + 6}" height="${tv * PX}" fill="#EAF1FF" stroke="#3E7BFA" stroke-width="2" stroke-dasharray="6 3"/>`; }
      const c0 = Math.max(c, 0);
      if (c0) g += `<rect x="${x}" y="${base - c0 * PX}" width="${BW}" height="${c0 * PX}" fill="#9FD5DF" stroke="#2A7F8E" stroke-width="1" data-n="${n}" style="cursor:pointer"/>`;
      for (let j = 0; j < n; j++) { const y0 = base - (c0 + (j + 1) * d) * PX; g += `<rect x="${x}" y="${y0}" width="${BW}" height="${d * PX}" fill="${j % 2 ? "#FFD3A6" : "#FFB870"}" stroke="#C26A12" stroke-width="0.8" data-n="${n}" style="cursor:pointer"/>`; }
      if (c < 0) g += `<rect x="${x}" y="${base - n * d * PX}" width="${BW}" height="${-c * PX}" fill="#fff" fill-opacity="0.75" stroke="#E5484D" stroke-width="1.6" stroke-dasharray="3 2" data-n="${n}" style="cursor:pointer"/>`;
      if (sel === n) g += `<rect x="${x - 3}" y="${base - Math.max(v, n * d) * PX - 3}" width="${BW + 6}" height="${Math.max(v, n * d) * PX + 6}" fill="none" stroke="#23264A" stroke-width="2.5" rx="3" pointer-events="none"/>`;
      g += `<text x="${x + BW / 2}" y="${base - Math.max(v, n * d) * PX - 7}" text-anchor="middle" font-size="15" font-weight="800" fill="#23264A" pointer-events="none">${v}</text>`;
      g += `<text x="${x + BW / 2}" y="${base + 18}" text-anchor="middle" font-size="12" font-weight="700" fill="#6B7280" pointer-events="none">${ORDA4(n)}</text>`; }
    svg.innerHTML = g; }
  const match = () => tgt && tgt.every((v, i) => v === T(i + 1));
  function read() { const k = K(), hide = !done && ["use", "far", "back"].includes(k), hideRule = !done && k === "find";
    q('[data-sv="d"]').textContent = d; q('[data-sv="c"]').textContent = MN(c); q("[data-rule]").innerHTML = `term = <b>${hideRule ? "?" : RULA4(d, c)}</b>`;
    let s = `Terms: <b>${SEQA4(d, c, 5).join(", ")}, …</b> · difference <b>+${d}</b> (the number multiplying n) · zero term <b>${MN(c)}</b> (the number added)`;
    if (sel) s += `<br>${ORDA4(sel)} term: <b>${d} × ${sel} ${c < 0 ? "−" : "+"} ${Math.abs(c)}${hide && k === "use" ? "" : ` = ${T(sel)}`}</b>`;
    if (k === "free" || (k === "far" && done)) s += `<br><span style="color:#3E7BFA">50th term: ${d} × 50 ${c < 0 ? "−" : "+"} ${Math.abs(c)} = ${T(50)}</span>`;
    if (tgt) s += `<br>Target: <b>${tgt.slice(0, 4).join(", ")}, …</b> ${match() ? '<b style="color:#0F6E5C">✓ your bars match</b>' : ""}`;
    q("[data-read]").innerHTML = s; }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Build your own rules. What happens to the bars when you change the number added? Can you make a rule whose 8th term is 50? How many different rules can do it?" : STEPS[step].how;
    const ask = q("[data-ask]"), want = !freeMode && !done && STEPS[step].ask && ready();
    if (want) { if (ask.dataset.k !== K()) { ask.dataset.k = K(); ask.style.display = ""; ask.innerHTML = STEPS[step].ask.map(([k, l]) => `${l} <input data-a="${k}" type="number" style="width:4.5em">`).join(" ") + ` <button type="button" data-b="chk">Check</button>`;
      ask.querySelector('[data-b="chk"]').onclick = chk; ask.querySelectorAll("input").forEach((i) => (i.onkeydown = (e) => { if (e.key === "Enter") chk(); })); } }
    else { ask.style.display = "none"; ask.dataset.k = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  function ready() { const k = K(); if (k === "use") return d === 4 && c === 3 && sel === 5; if (k === "far" || k === "back") return d === 4 && c === 3; if (k === "find") return true; return false; }
  function check() { if (done || freeMode) return; const k = K();
    if (k === "use") fb = d !== 4 || c !== 3 ? "Set the sliders back to 4n + 3." : sel !== 5 ? "Tap the 5th bar." : "Multiply the position by 4, then add 3.";
    if (k === "far" || k === "back") fb = d !== 4 || c !== 3 ? "Set the sliders back to 4n + 3." : k === "far" ? "Put n = 50 into 4n + 3." : "83 − 3 = ? Then divide by 4.";
    if (k === "match") { if (match()) { done = true; fb = "✓ <b>3n + 2</b>: the difference 3 is the multiplier, and the zero term 5 − 3 = 2 is added."; } else fb = d !== 3 ? `Your bars go up by ${d}; the outlines go up by 3. Change × n first.` : `Right steepness. Your bars are ${c - 2 > 0 ? c - 2 + " too high" : 2 - c + " too low"}: change the number added.`; }
    if (k === "find") fb = "Difference first, then go back one step from 20."; }
  function chk() { const v = (n) => parseFloat((q(`[data-a="${n}"]`) || {}).value), k = K();
    if (k === "use") { if (v("v") === 23) { done = true; fb = "✓ <b>4 × 5 + 3 = 23</b>: 5 blocks of 4, plus 3."; } else fb = v("v") === 45 || v("v") === 48 ? "4n means 4 × n: 4 × 5 = 20, then add 3." : "Multiply the position by 4, then add 3."; }
    if (k === "far") { if (v("v") === 203) { done = true; fb = "✓ <b>4 × 50 + 3 = 203</b>. The rule goes straight to any position."; } else fb = v("v") === 200 ? "Don't forget to add 3." : "4 × 50, then + 3."; }
    if (k === "back") { if (v("p") === 20) { done = true; fb = "✓ 83 − 3 = 80, 80 ÷ 4 = 20: <b>83 is the 20th term</b>. Check: 4 × 20 + 3 = 83."; } else fb = v("p") === 21 ? "Undo in reverse: subtract 3 first, then divide." : "Take off 3, then divide by 4."; }
    if (k === "find") { if (v("d") === 3 && v("c") === 17) { done = true; d = 3; c = 17; fb = "✓ <b>3n + 17</b>: +3 each time, and the zero term is 20 − 3 = 17. Your bars now fill the outlines."; } else fb = v("c") === 20 ? "20 is the 1st term. 3n already gives 3 at n = 1, so add 20 − 3." : v("d") !== 3 ? "The difference is the number multiplying n." : "Go back one step from 20 for the zero term."; }
    fix(); rescale(); render(); }
  function render() { draw(); read(); panel(); }
  [sd, sc].forEach((el) => el.addEventListener("input", () => { if (el === sd) d = +sd.value; else c = +sc.value; fix(); rescale(); check(); render(); }));
  svg.addEventListener("pointerdown", (e) => { const t = e.target.dataset || {}; if (t.n == null) return; sel = +t.n; check(); render(); });
  const load = () => { STEPS[step].load(); sel = null; done = false; fb = ""; fix(); rescale(); check(); };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; tgt = null; fb = ""; sel = null; rescale(); } else load(); }
    if (k === "free") { freeMode = true; tgt = null; fb = ""; sel = null; rescale(); }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  "position-to-term rule": (t) => { const k = Math.floor(t / 1) % 4; return { spec: SQA4([7, 11, 15, 19], { pos: true, diff: false, hl: k }), cap: `position ${k + 1} → 4 × ${k + 1} + 3 = ${4 * (k + 1) + 3}` }; },
  position: (t) => { const k = Math.floor(t / 0.9) % 4; return { spec: SQA4([7, 11, 15, 19], { pos: true, diff: false, hl: k }), cap: `position ${k + 1}: n = ${k + 1}` }; },
  term: (t) => { const n = 1 + (Math.floor(t / 0.7) % 4); return { spec: SQA4([7, 11, 15, 19].slice(0, n).concat(n < 4 ? ["…"] : []), { diff: false }), cap: `${n} term${n > 1 ? "s" : ""} of 4n + 3` }; },
  "constant difference": (t) => { const k = Math.floor(t / 0.9) % 3, s = [7, 11, 15, 19]; return { spec: SQA4(s, { hl: k + 1 }), cap: `${s[k + 1]} − ${s[k]} = 4: the 4 in 4n` }; },
  generalise: (t) => { const k = Math.floor(t / 1.1) % 5; return { spec: SQA4([7, 11, 15, 19, "…"], { pos: true, diff: false, hl: k }), cap: k < 4 ? `4 × ${k + 1} + 3` : "any position: 4n + 3" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  rule: (t) => { const k = Math.floor(t / 1.1) % 4; return { spec: SQA4([7, 11, 15, 19], { pos: true, hl: k }), step: `n = ${k + 1}`, cap: `4 × ${k + 1} + 3 = ${4 * (k + 1) + 3}` }; },
  find: (t) => { const ph = Math.floor(t / 2.2) % 2; return { spec: SQA4(ph ? [7, 11, 15, 19] : [4, 8, 12, 16], { pos: true }), step: ph ? "4n + 3" : "4n", cap: ph ? "3 more than 4n: 4n + 3" : "+4 each time: start with 4n" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDA4(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label }), YN = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label });
    const L4 = (s) => s.join(", ") + ", …", nm = () => pick(["Leah", "Omar", "Ruby", "Kai", "Zara", "Sam"]), sh = (n) => (["Leah", "Ruby", "Zara"].includes(n) ? "she" : "he");
    const rc = () => { const d = int(2, 9), c = int(1 - d, 15); return c === 0 ? null : [d, c]; };
    const G = {
      "0-green-0": () => { const d = int(2, 7), c = int(1, 9), k = int(5, 7); return { q: `Use the diagram. The rule is ${RULA4(d, c)}. Work out ${d} × ${k} + ${c} to find the ${ORDA4(k)} term.`, a: `${d * k + c}`, parts: [N(d * k + c, `${ORDA4(k)} term`)], graph: SQA4(SEQA4(d, c), { pos: true }) }; },
      "0-green-1": () => { const d = int(2, 7), c = int(1, 9), k = int(10, 20); return { q: `Use the diagram. The rule is ${RULA4(d, c)}. What is the ${ORDA4(k)} term?`, a: `${d} × ${k} + ${c} = ${d * k + c}`, parts: [N(d * k + c, `${ORDA4(k)} term`)], graph: SQA4(SEQA4(d, c), { pos: true }) }; },
      "0-green-2": () => { const d = int(2, 7), c = int(1, 9), m = int(6, 12), X = d * m + c; return { q: `Use the diagram. The rule is ${RULA4(d, c)}. Which position is ${X}?`, a: `${X} − ${c} = ${X - c}, ÷ ${d} = ${m}`, parts: [N(m, "Position")], graph: SQA4(SEQA4(d, c), { pos: true }) }; },
      "0-yellow-0": () => { const r = rc(); if (!r) return null; const [d, c] = r, s = SEQA4(d, c, 3); return { q: `Write the first three terms of the sequence ${RULA4(d, c)}.`, a: s.join(", "), parts: [N(s[0], "1st"), N(s[1], "2nd"), N(s[2], "3rd")] }; },
      "0-yellow-1": () => { const r = rc(); if (!r) return null; const [d, c] = r, k = int(20, 60); return { q: `Find the ${ORDA4(k)} term of ${RULA4(d, c)}.`, a: `${d} × ${k} ${c < 0 ? "−" : "+"} ${Math.abs(c)} = ${d * k + c}`, parts: [N(d * k + c, `${ORDA4(k)} term`)] }; },
      "0-yellow-2": () => { const d = int(3, 9), c = int(1, 9), yes = R() < 0.6, m = int(15, 40), X = yes ? d * m + c : d * m + c + int(1, d - 1);
        return { q: `Is ${X} in the sequence ${RULA4(d, c)}? If so, which term is it?`, a: yes ? `Yes: ${X} − ${c} = ${X - c} = ${d} × ${m}, the ${ORDA4(m)}` : `No: ${X} − ${c} = ${X - c}, and ${X - c} ÷ ${d} isn't whole`, parts: yes ? [YN(true, "In the sequence?"), N(m, "Position")] : [YN(false, "In the sequence?")] }; },
      "0-red-0": () => { const d = int(3, 9), c = int(1, 9), L = pick([100, 150, 200, 250, 300]); const m = Math.floor((L - c) / d) + 1; return { q: `Which is the first term of ${RULA4(d, c)} that is greater than ${L}? Give its position and the term.`, a: `${ORDA4(m)}: ${d * m + c}`, parts: [N(m, "Position"), N(d * m + c, "Term")] }; },
      "0-red-1": () => { const d2 = int(2, 6), d1 = d2 + int(1, 4), m = int(5, 15), c1 = int(1, 9), c2 = c1 + (d1 - d2) * m; return { q: `Two sequences have rules ${RULA4(d1, c1)} and ${RULA4(d2, c2)}. Which position gives the same term in both? What is the term?`, a: `${ORDA4(m)}: ${d1 * m + c1}`, parts: [N(m, "Position"), N(d1 * m + c1, "Term")] }; },
      "0-red-2": () => { const who = nm(), d = int(2, 9), c = int(1, 9), odd = R() < 0.5, ok = d % 2 === 0 && (c % 2 === 1) === odd;
        return { q: `${who} says the sequence ${RULA4(d, c)} contains only ${odd ? "odd" : "even"} numbers. Is ${sh(who)} right?`, a: ok ? `Yes: ${d}n is even, so ${RULA4(d, c)} is always ${odd ? "odd" : "even"}` : d % 2 ? `No: ${d}n is odd and even in turn, so the terms alternate` : `No: ${d}n is even, so ${RULA4(d, c)} is always ${c % 2 ? "odd" : "even"}`, parts: [YN(ok, `Is ${sh(who)} right?`)] }; },
      "1-green-0": () => { const d = int(2, 9), c = int(1, 9); return { q: "Use the diagram. What is the difference? That is the number multiplying n.", a: `${d}`, parts: [N(d, "Difference")], graph: SQA4(SEQA4(d, c), { pos: true }) }; },
      "1-green-1": () => { const d = int(2, 9), c = int(1, 9); return { q: `Use the diagram. The rule is ${d}n + □. What goes in the box?`, a: `${c}`, parts: [N(c, `${d}n + □`)], graph: SQA4(SEQA4(d, c), { pos: true }) }; },
      "1-green-2": () => { const d = int(2, 9), c = int(1, 9), k = int(20, 30); return { q: `Use the diagram. Find the rule, then use it to find the ${ORDA4(k)} term.`, a: `${RULA4(d, c)}: ${d} × ${k} + ${c} = ${d * k + c}`, parts: [N(d * k + c, `${ORDA4(k)} term`)], graph: SQA4(SEQA4(d, c), { pos: true }) }; },
      "1-yellow-0": () => { const d = int(2, 12), c = int(1, 15); return { q: `Find the rule for ${L4(SEQA4(d, c))}: □n + □.`, a: RULA4(d, c), parts: [N(d, "× n"), N(c, "+")] }; },
      "1-yellow-1": () => { const d = int(3, 12), c = -int(1, d - 1); return { q: `Find the rule for ${L4(SEQA4(d, c))}: ${d}n − □.`, a: RULA4(d, c), parts: [N(-c, `${d}n −`)] }; },
      "1-yellow-2": () => { const d = int(2, 12), c = int(1, 25), k = pick([30, 40, 50, 100]); return { q: `Find the rule for ${L4(SEQA4(d, c))}, then find its ${ORDA4(k)} term.`, a: `${RULA4(d, c)}; ${d * k + c}`, parts: [N(d, "× n"), N(c, "+"), N(d * k + c, `${ORDA4(k)} term`)] }; },
      "1-red-0": () => { const d = int(3, 9), c = int(1, 9), s = SEQA4(d, c), ok = R() < 0.35, w = ok ? c : s[0]; return { q: `Is ${d}n + ${w} the rule for ${L4(s)}? If not, what should be added instead of ${w}?`, a: ok ? `Yes: ${RULA4(d, c)}` : `No: ${RULA4(d, c)}`, parts: [YN(ok, "Right rule?"), N(c, "Number added")] }; },
      "1-red-1": () => { const d = int(2, 9), c = int(1, 12), p = int(2, 4), r = p + int(3, 5); return { q: `A linear sequence has ${ORDA4(p)} term ${d * p + c} and ${ORDA4(r)} term ${d * r + c}. Find its rule: □n + □.`, a: RULA4(d, c), parts: [N(d, "× n"), N(c, "+")] }; },
      "1-red-2": () => { const d1 = int(2, 6), d2 = d1 + int(2, 5), c1 = int(10, 60), m = Math.floor(c1 / (d2 - d1)) + 1; return { q: `Sequence A is ${RULA4(d1, c1)} and sequence B is ${d2}n. From which position is B's term bigger than A's?`, a: `B gains ${d2 - d1} each time: the ${ORDA4(m)}`, parts: [N(m, "Position")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-1"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 1, t: "Multiply first, then add.", look: [/rule/] }, "0-green-1": { how: 1, t: "Put the position in for n.", look: [/term/] }, "0-green-2": { how: 2, t: "Undo the add, then undo the multiply.", look: [/position/] },
    "0-yellow-0": { how: 0, t: "n = 1, then n = 2, then n = 3.", look: [/terms/] }, "0-yellow-1": { how: 1, t: "Multiply the position, then add or subtract.", look: [/term/] }, "0-yellow-2": { how: 2, t: "Undo the rule. Is the answer a whole number?", look: [/sequence/] },
    "0-red-0": { how: 2, t: "Undo the rule with the limit, then go up to the next whole position.", look: [/greater/] }, "0-red-1": { how: 2, t: "One sequence gains on the other each time.", look: [/rules/] }, "0-red-2": { how: 0, t: "Is the multiple always even?", look: [/says/] },
    "1-green-0": { how: 0, t: "Subtract a term from the next.", look: [/difference/] }, "1-green-1": { how: 1, t: "The term before the 1st.", look: [/box/] }, "1-green-2": { how: 0, t: "Difference × n, plus the zero term.", look: [/rule/] },
    "1-yellow-0": { how: 1, t: "Difference, then the zero term.", look: [/rule/] }, "1-yellow-1": { how: 0, t: "Compare with the times table: how much less?", look: [/rule/] }, "1-yellow-2": { how: 1, t: "Find the rule, then put n in.", look: [/rule/] },
    "1-red-0": { how: 2, t: "Check n = 1.", look: [/rule/] }, "1-red-1": { how: 1, t: "Difference from the two terms, then back to the zero term.", look: [/term/] }, "1-red-2": { how: 2, t: "How much does B gain each time?", look: [/bigger/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Position-to-term rules", intro: "A new question every time. Pick your level.",
  note: "Easy: use a rule. Medium: which term? Hard: two terms, then a far one.",
  make(level) {
    const R = SEEDA4(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), d = int(2, 12); let c = int(1 - d, 25); if (c === 0) c = 1;
    if (level === "easy") { const k = int(15, 80); return { q: `What is the ${ORDA4(k)} term of ${RULA4(d, c)}?`, ans: d * k + c, work: `${d} × ${k} ${c < 0 ? "−" : "+"} ${Math.abs(c)} = ${d * k + c}.` }; }
    if (level === "medium") { const k = int(15, 90), X = d * k + c; return { q: `Which term of ${RULA4(d, c)} is ${X}?`, ans: k, work: `${X} ${c < 0 ? "+" : "−"} ${Math.abs(c)} = ${X - c}, ÷ ${d} = ${k}.` }; }
    const p = int(2, 5), r = p + int(2, 6), k = int(40, 100); return { q: `A linear sequence has ${ORDA4(p)} term ${d * p + c} and ${ORDA4(r)} term ${d * r + c}. What is its ${ORDA4(k)} term?`, ans: d * k + c, work: `Difference ${d}, rule ${RULA4(d, c)}: ${d} × ${k} ${c < 0 ? "−" : "+"} ${Math.abs(c)} = ${d * k + c}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1 uses this diagram.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }] };

// ---------- Build it up: finding the rule ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDA4(Math.floor(Math.random() * 1e9)); return { d: 2 + Math.floor(R() * 10), c: 1 + Math.floor(R() * 15), k: 20 + Math.floor(R() * 60) }; };
  const s1 = (M) => ({ kind: "num", ans: M.d, label: "The number multiplying n", why: () => `the difference, ${M.d * 2 + M.c} − ${M.d + M.c}`, hint: "the difference" });
  const s2 = (M) => ({ kind: "num", ans: M.c, label: "The number added", why: () => `the zero term, ${M.d + M.c} − ${M.d}`, hint: "go back one step from the 1st term" });
  const s3 = (M) => ({ kind: "num", ans: M.d * M.k + M.c, label: `The ${ORDA4(M.k)} term`, why: () => `${M.d} × ${M.k} + ${M.c}`, hint: "put the position in for n" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Find the rule for ${SEQA4(M.d, M.c).join(", ")}, …, then its ${ORDA4(M.k)} term.`, spec: SQA4(SEQA4(M.d, M.c), { pos: true }), steps: steps(M) }; } });
  return { 1: { title: "finding the rule", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Multiplier", "New: the difference multiplies n.", (M) => [s1(M)]), card("Number added", "New: the zero term.", (M) => [s1(M), s2(M)]), card("Use it", "New: a term far along.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
