// U1-L2 Tracking calculations: lesson-specific interactive code
const SEEDA2 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NGA2 = (cols, o = {}) => ({ ngrid: { cols, rows: 5, start: 1, hl: [], ...o } });
const SQA2 = (terms, o = {}) => ({ seq: { terms, diff: true, ...o } });
const ANA2 = (n) => (/^(8|11|18)$/.test(String(n)) ? "An" : "A");
const ORDA2 = (n) => n + ([11, 12, 13].includes(n % 100) ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
const CELLA2 = (c, r, k, st = 1) => st + (r - 1) * c + (k - 1); // row r, column k (from 1)
const BACKA2 = (n, s) => (s === 0 ? "" : s > 0 ? ` − ${s}` : ` + ${-s}`); // "5 × n − 2"

// ---------- explorer: tracking grid ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const MAXC = 12, ROWS = 6, S = 44, GX = 88, GY = 52, W = GX + 14 + MAXC * S, H = GY + ROWS * S + 14;
  const STEPS = [
    { k: "rows", t: "Count the full rows", how: "Tap the number in row 4, column 3. How many full rows are above it? Type it in.", c: 5, ask: [["n", "Full rows above it"]] },
    { k: "far", t: "Beyond the grid", how: "The grid only shows 6 rows. Use a tracking calculation to find the number in row 10, column 4. Type it in.", c: 7, ask: [["v", "Row 10, column 4"]] },
    { k: "back", t: "Where is it?", how: "Where is 45 in this grid? Split it into 6 × full rows + the rest, then type the row and the column.", c: 6, ask: [["r", "Row"], ["k", "Column"]] },
    { k: "pos", t: "Row = position", how: "Tap the column that starts with 3. Each row holds one term, so the row is the position. Use the end of row 12 to find the 12th term. Type it in.", c: 5, ask: [["v", "12th term"]] },
    { k: "gen", t: "Any position", how: "Make 8 columns and tap the column that starts with 6. Complete the tracking calculation for the term in position n: 8 × n − □.", c: 5, ask: [["s", "8 × n −"]] },
  ];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl></div>
    <div style="display:grid;grid-template-columns:minmax(0,2.3fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><svg data-g viewBox="0 0 ${W} ${H}" style="width:100%;flex:none;aspect-ratio:${W}/${H};height:auto;background:#fff;border-radius:16px;user-select:none;touch-action:none" role="img" aria-label="Number grid: drag the handle to change the columns; tap a number to see its tracking calculation"></svg>
      <div data-read style="margin-top:8px;font-size:17px;line-height:1.55"></div><div data-ask style="display:none;margin-top:6px;font-size:16px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), svg = q("[data-g]");
  let cols = 5, sel = null, step = 0, done = false, freeMode = false, fb = "", hd = null; // sel: [row, column] from 1
  const K = () => (freeMode ? "free" : STEPS[step].k), colMode = () => ["pos", "gen"].includes(K()) || (K() === "free" && sel && sel[2]);
  function draw() { let g = "";
    g += `<text x="${GX}" y="18" font-size="13" font-weight="800" fill="#6B7280">columns: drag the handle →</text>`;
    for (let n = 1; n <= MAXC; n++) g += `<rect x="${GX + (n - 1) * S}" y="24" width="${S}" height="18" fill="${n <= cols ? "#FFE2C2" : "#F3F5F9"}" stroke="#fff" stroke-width="1" data-n="${n}" style="cursor:ew-resize"/>`;
    g += `<rect x="${GX + cols * S - 7}" y="18" width="14" height="30" rx="7" fill="#F28C28" stroke="#23264A" stroke-width="2" pointer-events="none"/>`;
    const col = sel && colMode() ? sel[1] : null, fullTo = sel && !colMode() ? (sel[0] - 1) * cols : 0;
    for (let r = 1; r <= ROWS; r++) {
      g += `<text x="${GX - 8}" y="${GY + (r - 1) * S + S / 2 + 5}" text-anchor="end" font-size="13" font-weight="800" fill="${col ? "#3E7BFA" : "#6B7280"}">${col ? "position" : "row"} ${r}</text>`;
      for (let k = 1; k <= cols; k++) { const v = CELLA2(cols, r, k), x = GX + (k - 1) * S, y = GY + (r - 1) * S, here = sel && !colMode() && sel[0] === r && sel[1] === k, inCol = col === k;
        g += `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${inCol ? "#FCE7B2" : v <= fullTo ? "#DCEBEE" : "#fff"}" stroke="#9AA3B5" stroke-width="1.3" data-r="${r}" data-k="${k}" style="cursor:pointer"/>`;
        g += `<text x="${x + S / 2}" y="${y + S / 2 + 6}" text-anchor="middle" font-size="${v > 99 ? 15 : 17}" font-weight="${here || inCol ? 900 : 600}" fill="#23264A" pointer-events="none">${v}</text>`;
        if (here) g += `<circle cx="${x + S / 2}" cy="${y + S / 2}" r="${S * 0.42}" fill="none" stroke="#E5484D" stroke-width="3" pointer-events="none"/>`; }
      if (col) { const x = GX + cols * S + 6; if (x + 60 < W) g += `<text x="${x}" y="${GY + (r - 1) * S + S / 2 + 5}" font-size="12.5" font-weight="800" fill="#3E7BFA" pointer-events="none">${cols} × ${r}${BACKA2(r, cols - col)}</text>`; } }
    svg.innerHTML = g; }
  function read() { const el = q("[data-read]");
    if (!sel) { el.innerHTML = `${cols} columns, starting at 1. Tap a number${colMode() ? " in the column you want" : ""}.`; return; }
    const [r, k] = sel, v = CELLA2(cols, r, k), hide = !done && (K() === "rows" || K() === "far");
    if (colMode()) { const back = cols - k, gen = K() === "gen" && !done;
      el.innerHTML = `Column ${k}: <b>${[1, 2, 3, 4].map((n) => CELLA2(cols, n, k)).join(", ")}, …</b> · difference +${cols}<br>Each row holds one term, so <b>row = position</b>. Row n ends at ${cols} × n, and this column is ${gen ? "<b>?</b>" : back} back.<br>Term in position n: <b>${cols} × n${gen ? " − ?" : BACKA2(0, back)}</b>`; return; }
    el.innerHTML = `Row ${r}, column ${k}: <b>${hide ? "?" : v}</b><br>Full rows above it: <b>${hide && K() === "rows" ? "?" : r - 1}</b> (shaded)<br>Tracking calculation: <b>${cols} × ${hide && K() === "rows" ? "?" : r - 1} + ${k}${hide ? "" : ` = ${v}`}</b>`
      + (K() === "free" ? `<br><span style="color:#3E7BFA">Or from the end of row ${r}: ${cols} × ${r}${BACKA2(0, cols - k)} = ${v}</span>` : ""); }
  function ctl() { q("[data-ctl]").innerHTML = K() === "free" ? `<span style="font-weight:800">Tap a number for its tracking calculation, or</span> <button type="button" data-cm style="${sel && sel[2] ? "background:#23264A;color:#fff;border-color:#23264A" : ""}">see its whole column</button>` : "";
    const b = host.querySelector("[data-cm]"); if (b) b.onclick = () => { if (sel) { sel = [sel[0], sel[1], !sel[2]]; render(); } else { fb = "Tap a number first."; render(); } }; }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Change the columns and tap any number. Is its tracking calculation always the same as going to the end of its row and back? Tap a number, then see its whole column: what is the term in position 100?" : STEPS[step].how;
    const ask = q("[data-ask]"), want = !freeMode && !done && ready();
    if (want) { if (ask.dataset.k !== K()) { ask.dataset.k = K(); ask.style.display = ""; ask.innerHTML = STEPS[step].ask.map(([k, l]) => `${l} <input data-a="${k}" type="number" style="width:4.5em">`).join(" ") + ` <button type="button" data-b="chk">Check</button>`;
      ask.querySelector('[data-b="chk"]').onclick = chk; ask.querySelectorAll("input").forEach((i) => (i.onkeydown = (e) => { if (e.key === "Enter") chk(); })); } }
    else { ask.style.display = "none"; ask.dataset.k = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  // the answer boxes appear once the right thing is on screen
  function ready() { const k = K(); if (k === "rows") return !!sel && sel[0] === 4 && sel[1] === 3; if (k === "far" || k === "back") return cols === STEPS[step].c; if (k === "pos") return cols === 5 && !!sel && sel[1] === 3; if (k === "gen") return cols === 8 && !!sel && sel[1] === 6; return false; }
  function check() { if (done || freeMode) return; const k = K();
    if (k === "rows") fb = !sel ? "" : sel[0] === 4 && sel[1] === 3 ? "Now count the shaded full rows above it." : `That's row ${sel[0]}, column ${sel[1]}. Find row 4, column 3.`;
    if (k === "far") fb = cols !== 7 ? "Drag the handle back to 7 columns." : "Row 10 isn't on the grid, so use the tracking calculation: columns × full rows + column.";
    if (k === "back") fb = cols !== 6 ? "Drag the handle back to 6 columns." : "Which multiple of 6 is just below 45?";
    if (k === "pos") fb = cols !== 5 ? "Drag the handle back to 5 columns." : !sel || sel[1] !== 3 ? "Tap the column that starts with 3." : "Row 12 ends at 5 × 12. How far back is the column?";
    if (k === "gen") fb = cols !== 8 ? `${cols} columns: drag to 8.` : !sel || sel[1] !== 6 ? "Tap the column that starts with 6." : "Compare 6 with 8 × 1: how far back is it?"; }
  function chk() { const v = (n) => parseFloat((q(`[data-a="${n}"]`) || {}).value), k = K();
    if (k === "rows") { if (v("n") === 3) { done = true; fb = "✓ 3 full rows of 5 make 15, then 3 across: <b>5 × 3 + 3 = 18</b>. The row number is one more than the full rows."; } else fb = v("n") === 4 ? "It's in row 4, but row 4 isn't full yet. Count the shaded rows above it." : "Count the whole rows above the ringed number."; }
    if (k === "far") { if (v("v") === 67) { done = true; fb = "✓ 9 full rows: <b>7 × 9 + 4 = 67</b>. No counting, and it works for any row."; } else fb = v("v") === 74 ? "7 × 10 + 4 counts row 10 as full. Only 9 rows are full." : "Full rows: 9. Multiply by the columns, then add the column."; }
    if (k === "back") { if (v("r") === 8 && v("k") === 3) { done = true; fb = "✓ <b>45 = 6 × 7 + 3</b>: 7 full rows, so row 8, column 3."; } else fb = v("r") === 7 ? "7 full rows come before it, so it's in the next row." : "6 × 7 = 42 is just below 45. How many full rows is that, and how many more?"; }
    if (k === "pos") { if (v("v") === 58) { done = true; fb = "✓ Row 12 ends at 60, and column 3 is 2 back: <b>5 × 12 − 2 = 58</b>. The 12th term is in row 12."; } else fb = v("v") === 60 ? "60 ends the row. Column 3 is 2 back from the end." : "The 12th term is in row 12. Row 12 ends at 5 × 12."; }
    if (k === "gen") { if (v("s") === 2) { done = true; fb = "✓ <b>8 × n − 2</b>: 6 = 8 − 2, 14 = 16 − 2, 22 = 24 − 2. The same calculation for any position: you've generalised it."; } else fb = v("s") === 6 ? "6 is the first term, not the shift. Compare 6 with 8 × 1 = 8." : "Row 1 ends at 8. How far back is 6?"; }
    render(); }
  function render() { ctl(); draw(); read(); panel(); }
  const pt = (e) => { const R = svg.getBoundingClientRect(); return [((e.clientX - R.left) / R.width) * W, ((e.clientY - R.top) / R.height) * H]; };
  const setCols = (e) => { const [x] = pt(e), n = Math.max(2, Math.min(MAXC, Math.ceil((x - GX) / S))); if (n !== cols) { cols = n; if (sel && sel[1] > cols) sel = null; check(); render(); } };
  svg.addEventListener("pointerdown", (e) => { const t = e.target.dataset || {}, [, y] = pt(e);
    if (t.r != null) { sel = [+t.r, +t.k, sel && sel[2]]; check(); render(); return; }
    if (y < GY - 2) { hd = true; svg.setPointerCapture && svg.setPointerCapture(e.pointerId); setCols(e); } });
  svg.addEventListener("pointermove", (e) => hd && setCols(e));
  ["pointerup", "pointercancel"].forEach((ev) => svg.addEventListener(ev, () => (hd = null)));
  const load = () => { cols = STEPS[step].c; sel = null; done = false; fb = ""; check(); };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; fb = ""; sel = null; } else load(); }
    if (k === "free") { freeMode = true; fb = ""; sel = null; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  "tracking calculation": (t) => { const r = 2 + (Math.floor(t / 1.2) % 4), v = CELLA2(5, r, 3); return { spec: NGA2(5, { fill: 5 * (r - 1), ring: [v], rows: 5 }), cap: `row ${r}, column 3: 5 × ${r - 1} + 3 = ${v}` }; },
  position: (t) => { const k = Math.floor(t / 0.9) % 5, T = [4, 9, 14, 19, 24]; return { spec: SQA2(T, { pos: true, diff: false, hl: k }), cap: `position ${k + 1}: the ${ORDA2(k + 1)} term is ${T[k]}` }; },
  term: (t) => { const n = 1 + (Math.floor(t / 0.7) % 5), T = [3, 8, 13, 18, 23].slice(0, n); return { spec: SQA2(T.concat(n < 5 ? ["…"] : [])), cap: `each number is a term: ${n} so far` }; },
  multiple: (t) => { const r = 2 + (Math.floor(t / 0.9) % 4); return { spec: NGA2(5, { hl: [4], rows: r, rowlab: true }), cap: `row ${r} ends at 5 × ${r} = ${5 * r}` }; },
  generalise: (t) => { const k = Math.floor(t / 1.1) % 5; return { spec: SQA2([3, 8, 13, 18, "…"], { pos: true, diff: false, hl: k }), cap: k < 4 ? `position ${k + 1}: 5 × ${k + 1} − 2 = ${5 * (k + 1) - 2}` : "any position n: 5 × n − 2" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  track: (t) => { const r = 2 + (Math.floor(t / 1.3) % 4), v = CELLA2(5, r, 3); return { spec: NGA2(5, { fill: 5 * (r - 1), ring: [v], rows: 5 }), step: `row ${r}: ${r - 1} full rows`, cap: `5 × ${r - 1} + 3 = ${v}` }; },
  pos: (t) => { const r = 1 + (Math.floor(t / 1.1) % 5), v = 5 * r - 2; return { spec: NGA2(5, { hl: [2], rows: 5, rowlab: true, ring: [v] }), step: `position ${r} = row ${r}`, cap: `5 × ${r} − 2 = ${v}` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDA2(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label }), YN = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label });
    const G = {
      "0-green-0": () => { const c = int(5, 8), r = int(3, 5), k = int(1, c), v = CELLA2(c, r, k); return { q: "Use the diagram. How many full rows come before the ringed number?", a: `${r - 1}`, parts: [N(r - 1, "Full rows")], graph: NGA2(c, { ring: [v], fill: c * (r - 1) }) }; },
      "0-green-1": () => { const c = int(5, 8), r = int(3, 5), k = int(1, c), v = CELLA2(c, r, k); return { q: `Use the diagram. Complete the tracking calculation for the ringed number: ${c} × □ + □.`, a: `${c} × ${r - 1} + ${k}`, parts: [N(r - 1, "Full rows"), N(k, "Column")], graph: NGA2(c, { ring: [v], fill: c * (r - 1) }) }; },
      "0-green-2": () => { const c = int(5, 8), r = int(3, 5), k = int(1, c), R2 = int(8, 14), v = CELLA2(c, R2, k); return { q: `Use the diagram. Use a tracking calculation to find the number in row ${R2}, column ${k} of the same grid.`, a: `${c} × ${R2 - 1} + ${k} = ${v}`, parts: [N(v, "Number")], graph: NGA2(c, { ring: [CELLA2(c, r, k)], fill: c * (r - 1) }) }; },
      "0-yellow-0": () => { const c = int(6, 11), r = int(5, 9), k = int(1, c), v = CELLA2(c, r, k); return { q: `${ANA2(c)} ${c}-column grid starts at 1. Write the tracking calculation for the number in row ${r}, column ${k}, and work it out.`, a: `${c} × ${r - 1} + ${k} = ${v}`, parts: [N(r - 1, "Full rows"), N(v, "Number")] }; },
      "0-yellow-1": () => { const c = int(6, 12), x = int(40, 120), k = ((x - 1) % c) + 1, r = Math.floor((x - 1) / c) + 1; return { q: `${ANA2(c)} ${c}-column grid starts at 1. Which row and column is ${x} in?`, a: `${x} = ${c} × ${r - 1} + ${k}: row ${r}, column ${k}`, parts: [N(r, "Row"), N(k, "Column")] }; },
      "0-yellow-2": () => { const c = int(4, 9), r = int(5, 9), k = int(2, c), v = CELLA2(c, r, k, 0); return { q: `${ANA2(c)} ${c}-column grid starts at 0. Use a tracking calculation to find the number in row ${r}, column ${k}.`, a: `${c} × ${r - 1} + ${k - 1} = ${v}`, parts: [N(v, "Number")] }; },
      "0-red-0": () => { const c = int(5, 12), r = int(4, 8), k = int(1, 3), v = CELLA2(c, r, k); return { q: `In a number grid starting at 1, the number in row ${r}, column ${k} is ${v}. How many columns does the grid have?`, a: `${c} (${v} = ${c} × ${r - 1} + ${k})`, parts: [N(c, "Columns")] }; },
      "0-red-1": () => { const c = int(5, 9), r = int(8, 14), k = int(1, c), v = CELLA2(c, r, k), ok = R() < 0.35, who = pick(["Sam", "Priya", "Jon", "Ali"]), claim = ok ? `${c} × ${r - 1} + ${k} = ${v}` : `${c} × ${r} + ${k} = ${c * r + k}`;
        return { q: `${who} says the number in row ${r}, column ${k} of ${ANA2(c).toLowerCase()} ${c}-column grid starting at 1 is ${claim}. Is ${who === "Priya" ? "she" : "he"} right?`, a: ok ? `Yes: ${c} × ${r - 1} + ${k} = ${v}` : `No: only ${r - 1} full rows, ${c} × ${r - 1} + ${k} = ${v}`, parts: [YN(ok, "Right?"), N(v, "The number")] }; },
      "0-red-2": () => { const c = int(3, 9), Rw = int(15, 30); return { q: `${ANA2(c)} ${c}-column grid starts at 1. Its rows end at ${c}, ${2 * c}, ${3 * c}, … What number ends row ${Rw}? What number is just before it?`, a: `${c * Rw} and ${c * Rw - 1}`, parts: [N(c * Rw, `End of row ${Rw}`), N(c * Rw - 1, "Just before it")] }; },
      "1-green-0": () => { const c = int(4, 7), k = int(1, c), n = int(2, 5); return { q: `Use the diagram. The shaded column is a sequence. Which row is its ${ORDA2(n)} term in?`, a: `${n}`, parts: [N(n, "Row")], graph: NGA2(c, { hl: [k - 1], rowlab: true }) }; },
      "1-green-1": () => { const c = int(4, 7), k = int(1, c - 1), n = int(3, 5); return { q: `Use the diagram. Row ${n} ends at ${c} × ${n} = ${c * n}. How many back from ${c * n} is the ${ORDA2(n)} term of the shaded column?`, a: `${c - k}`, parts: [N(c - k, "How many back")], graph: NGA2(c, { hl: [k - 1], rowlab: true }) }; },
      "1-green-2": () => { const c = int(4, 7), k = int(1, c - 1), m = int(10, 15); return { q: `Use the diagram. Complete the tracking calculation for the ${ORDA2(m)} term of the shaded column, ${c} × ${m} − □, and work it out.`, a: `${c} × ${m} − ${c - k} = ${c * m - (c - k)}`, parts: [N(c - k, "Back"), N(c * m - (c - k), `${ORDA2(m)} term`)], graph: NGA2(c, { hl: [k - 1], rowlab: true }) }; },
      "1-yellow-0": () => { const c = int(5, 9), k = int(1, c - 1), n = int(6, 12); return { q: `${ANA2(c)} ${c}-column grid starts at 1. Write the tracking calculation for the ${ORDA2(n)} term of the column that starts with ${k}, and work it out.`, a: `${c} × ${n} − ${c - k} = ${c * n - (c - k)}`, parts: [N(c - k, `${c} × ${n} −`), N(c * n - (c - k), "Term")] }; },
      "1-yellow-1": () => { const d = int(4, 9), s = int(1, d - 1), a = d - s, n = int(15, 30); return { q: `${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, … is a column of ${ANA2(d).toLowerCase()} ${d}-column grid. Use a tracking calculation to find its ${ORDA2(n)} term.`, a: `${d} × ${n} − ${s} = ${d * n - s}`, parts: [N(d * n - s, "Term")] }; },
      "1-yellow-2": () => { const d = int(3, 9), s = int(1, d - 1), up = R() < 0.3, f = (n) => d * n + (up ? s : -s); return { q: `The tracking calculation for the term in position n of a sequence is ${d} × n ${up ? "+" : "−"} ${s}. What are its first three terms?`, a: `${f(1)}, ${f(2)}, ${f(3)}`, parts: [N(f(1), "1st"), N(f(2), "2nd"), N(f(3), "3rd")] }; },
      "1-red-0": () => { const d = int(5, 9), s = int(1, d - 1), a = d - s, n = int(12, 30), v = d * n - s; return { q: `Which position in the sequence ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, … is ${v}?`, a: `The ${ORDA2(n)}: ${d} × ${n} − ${s} = ${v}`, parts: [N(n, "Position")] }; },
      "1-red-1": () => { const d = int(3, 8), a = int(1, d - 1), ok = R() < 0.5, s = d - a, bo = ok ? `${d} × (position − 1) + ${a}` : pick([`${d} × position + ${a}`, `${d} × (position − 1) + ${a + 1}`]);
        return { q: `For ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, … Ava writes ${d} × position − ${s}. Bo writes ${bo}. Do they always give the same term?`, a: ok ? "Yes: full rows then across, or the end of the row then back" : "No: check the 1st term", parts: [YN(ok, "Always the same?")] }; },
      "1-red-2": () => { const c = int(6, 12), s = int(1, c - 1); return { q: `A column of a number grid starting at 1 has the tracking calculation ${c} × n − ${s}. How many columns does the grid have, and which column is it?`, a: `${c} columns, column ${c - s}`, parts: [N(c, "Columns"), N(c - s, "Column")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Count the shaded rows.", look: [/full rows/] }, "0-green-1": { how: 0, t: "Full rows first, then the column number.", look: [/tracking/] }, "0-green-2": { how: 1, t: "The full rows are one less than the row.", look: [/row/] },
    "0-yellow-0": { how: 0, t: "Full rows = row − 1. Multiply by the columns, then add the column.", look: [/row/] }, "0-yellow-1": { how: 2, t: "Find the multiple of the columns just below it.", look: [/Which row/] }, "0-yellow-2": { how: 1, t: "Starting at 0, column 1 starts at 0: the column adds one less.", look: [/starts at 0/] },
    "0-red-0": { how: 2, t: "Take away the column number: the rest is full rows of the columns.", look: [/columns/] }, "0-red-1": { how: 0, t: "How many full rows come before that row?", look: [/says/] }, "0-red-2": { how: 1, t: "Row n ends at columns × n.", look: [/end/] },
    "1-green-0": { how: 0, t: "One term in each row.", look: [/row/] }, "1-green-1": { how: 0, t: "How far is the shaded column from the end of the row?", look: [/back/] }, "1-green-2": { how: 0, t: "The same number back, for any row.", look: [/term/] },
    "1-yellow-0": { how: 0, t: "Row n ends at columns × n. How far back is the column?", look: [/column that starts/] }, "1-yellow-1": { how: 1, t: "Compare the first term with the difference.", look: [/term/] }, "1-yellow-2": { how: 2, t: "Put n = 1, then 2, then 3.", look: [/position n/] },
    "1-red-0": { how: 1, t: "Undo the shift, then divide by the difference.", look: [/position/] }, "1-red-1": { how: 2, t: "Try the 1st and 2nd terms in both.", look: [/Bo writes/] }, "1-red-2": { how: 0, t: "The multiplier is the columns; the shift is how far back from the end.", look: [/columns/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Tracking calculations", intro: "A new question every time. Pick your level.",
  note: "Easy: a number in the grid. Medium: a term in any position. Hard: which position?",
  make(level) {
    const R = SEEDA2(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const c = int(4, 12), r = int(5, 20), k = int(1, c), v = CELLA2(c, r, k); return { q: `${ANA2(c)} ${c}-column grid starts at 1. What number is in row ${r}, column ${k}?`, ans: v, work: `${r - 1} full rows: ${c} × ${r - 1} + ${k} = ${v}.` }; }
    if (level === "medium") { const d = int(3, 12), s = int(1, d - 1), a = d - s, n = int(20, 100); return { q: `What is the ${ORDA2(n)} term of ${a}, ${a + d}, ${a + 2 * d}, …?`, ans: d * n - s, work: `${d} × ${n} − ${s} = ${d * n - s}.` }; }
    const d = int(4, 12), s = int(1, d - 1), a = d - s, n = int(30, 120), v = d * n - s; return { q: `Which position in ${a}, ${a + d}, ${a + 2 * d}, … is ${v}?`, ans: n, work: `${v} + ${s} = ${v + s} = ${d} × ${n}: the ${ORDA2(n)} term.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1 uses this diagram.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }] };

// ---------- Build it up: a tracking calculation ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDA2(Math.floor(Math.random() * 1e9)); const c = 5 + Math.floor(R() * 4); return { c, k: 1 + Math.floor(R() * c), r: 8 + Math.floor(R() * 8) }; };
  const s1 = (M) => ({ kind: "num", ans: M.r - 1, label: `Full rows above row ${M.r}`, why: () => `row ${M.r} − 1`, hint: "the row itself isn't full yet" });
  const s2 = (M) => ({ kind: "num", ans: M.c * (M.r - 1), label: "Numbers in those full rows", why: () => `${M.c} × ${M.r - 1}`, hint: "each full row is the number of columns" });
  const s3 = (M) => ({ kind: "num", ans: CELLA2(M.c, M.r, M.k), label: `Row ${M.r}, column ${M.k}`, why: () => `${M.c} × ${M.r - 1} + ${M.k}`, hint: "then go across to the column" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `${ANA2(M.c)} ${M.c}-column grid starts at 1. Find the number in row ${M.r}, column ${M.k}.`, spec: NGA2(M.c, { rows: 3 }), steps: steps(M) }; } });
  return { 0: { title: "a tracking calculation", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Full rows", "New: count the full rows.", (M) => [s1(M)]), card("Multiply", "New: full rows × columns.", (M) => [s1(M), s2(M)]), card("Across", "New: add the column.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
