// U1-L1 Number grid sequences: lesson-specific interactive code
const SEEDA1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NGA1 = (cols, o = {}) => ({ ngrid: { cols, rows: 5, start: 1, hl: [], ...o } });
const SQA1 = (terms, o = {}) => ({ seq: { terms, diff: true, ...o } });
// "the 5 times table shifted down 2" for the sequence a, a + d, a + 2d, …
const ANA1 = (n) => (/^(8|11|18)/.test(String(n)) ? "An" : "A");
const SHIFTA1 = (a, d) => { const s = a - d; return s === 0 ? `the ${d} times table` : `the ${d} times table shifted ${s > 0 ? "up" : "down"} ${Math.abs(s)}`; };

// ---------- explorer: number grid ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const MAXC = 12, ROWS = 6, S = 46, GX = 14, GY = 52, W = GX * 2 + MAXC * S, H = GY + ROWS * S + 14;
  const STEPS = [
    { k: "read", t: "Read a column", how: "Tap the column that starts with 3. Read down it. What is the difference each time? Type it in.", st: [5, 1] },
    { k: "cols", t: "Change the columns", how: "Keep the column that starts with 3 shaded. Drag the orange handle to make 7 columns. What is the difference down the shaded column now?", st: [5, 1] },
    { k: "make4", t: "Make a sequence", how: "Make the sequence 3, 7, 11, 15, … appear in a shaded column. How many columns do you need?", st: [6, 1] },
    { k: "shift", t: "Shifted multiples", how: "Make 2, 9, 16, 23, … appear in a shaded column. Which times table is it, shifted?", st: [5, 1] },
  ];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl></div>
    <div style="display:grid;grid-template-columns:minmax(0,2.3fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><svg data-g viewBox="0 0 ${W} ${H}" style="width:100%;flex:none;aspect-ratio:${W}/${H};height:auto;background:#fff;border-radius:16px;user-select:none;touch-action:none" role="img" aria-label="Number grid: drag the handle to change the columns; tap a column to shade it"></svg>
      <div data-read style="margin-top:8px;font-size:17px;line-height:1.55"></div><div data-ask style="display:none;margin-top:6px;font-size:16px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), svg = q("[data-g]");
  let cols = 5, start = 1, sel = null, step = 0, done = false, freeMode = false, fb = "", hd = null;
  const K = () => (freeMode ? "free" : STEPS[step].k), colSeq = (c, n = 5) => [...Array(n)].map((_, i) => start + c + cols * i);
  const first = () => (sel == null ? null : start + sel);
  function draw() { const x0 = GX; let g = "";
    g += `<text x="${GX}" y="18" font-size="13" font-weight="800" fill="#6B7280">columns: drag the handle →</text>`;
    for (let n = 1; n <= MAXC; n++) g += `<rect x="${x0 + (n - 1) * S}" y="24" width="${S}" height="18" fill="${n <= cols ? "#FFE2C2" : "#F3F5F9"}" stroke="#fff" stroke-width="1" data-n="${n}" style="cursor:ew-resize"/>`;
    g += `<rect x="${x0 + cols * S - 7}" y="18" width="14" height="30" rx="7" fill="#F28C28" stroke="#23264A" stroke-width="2" pointer-events="none"/>`;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < cols; c++) { const v = start + r * cols + c, x = x0 + c * S, y = GY + r * S, on = c === sel;
      g += `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${on ? "#FCE7B2" : c === cols - 1 && start === 1 && K() === "free" ? "#F3F7FF" : "#fff"}" stroke="#9AA3B5" stroke-width="1.3" data-c="${c}" style="cursor:pointer"/>`;
      g += `<text x="${x + S / 2}" y="${y + S / 2 + 6}" text-anchor="middle" font-size="${v > 99 ? 15 : 17}" font-weight="${on ? 900 : 600}" fill="#23264A" pointer-events="none">${v}</text>`; }
    if (sel != null) { const x = x0 + cols * S + 4; for (let r = 0; r < ROWS - 1 && x + 30 < W; r++) { const y1 = GY + r * S + S / 2, y2 = y1 + S;
      g += `<path d="M${x} ${y1} C${x + 18} ${y1 + 4} ${x + 18} ${y2 - 4} ${x + 2} ${y2}" fill="none" stroke="#3E7BFA" stroke-width="2"/><text x="${x + 20}" y="${(y1 + y2) / 2 + 5}" font-size="13" font-weight="800" fill="#3E7BFA" pointer-events="none">+${cols}</text>`; } }
    svg.innerHTML = g; }
  function read() { const hide = K() === "read" && !done;
    q("[data-read]").innerHTML = `${cols} columns, starting at ${start}.` + (sel == null ? " Tap a column to shade it." : `<br>Shaded column: <b>${colSeq(sel).join(", ")}, …</b><br>` + (hide ? "Difference: <b>?</b>" : `Difference: <b>+${cols}</b> · ${SHIFTA1(first(), cols)}`)); }
  function ctl() { q("[data-ctl]").innerHTML = K() === "free" ? `<span style="font-weight:800">Start the grid at:</span>` + [0, 1].map((s) => `<button type="button" data-s="${s}" style="${s === start ? "background:#23264A;color:#fff;border-color:#23264A" : ""}">${s}</button>`).join("") : `<span style="font-weight:800">Drag the orange handle to change the columns. Tap a column to shade it.</span>`;
    host.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => { start = +b.dataset.s; render(); })); }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Try a grid that starts at 0. Which column is a times table now? Can you make 5, 14, 23, …? Which column is 100 in for each number of columns?" : STEPS[step].how;
    const ask = q("[data-ask]"), want = !done && ((K() === "read" && first() === 3) || (K() === "cols" && cols === 7 && first() === 3));
    if (want) { if (ask.dataset.k !== K()) { ask.dataset.k = K(); ask.style.display = ""; ask.innerHTML = `Difference + <input data-a="v" type="number" style="width:4em"> <button type="button" data-b="chk">Check</button>`; ask.querySelector('[data-b="chk"]').onclick = chk; } } else { ask.style.display = "none"; ask.dataset.k = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  function check() { if (done || freeMode) return; const f = first();
    if (K() === "read") fb = sel == null ? "" : f === 3 ? "Now type the difference." : `That column starts with ${f}. Find the one that starts with 3.`;
    if (K() === "cols") fb = f !== 3 ? "Shade the column that starts with 3." : cols !== 7 ? `${cols} columns: ${colSeq(sel, 4).join(", ")}. Drag to 7.` : "Now type the difference.";
    if (K() === "make4") { if (cols === 4 && f === 3) { done = true; fb = "✓ 4 columns: 3, 7, 11, 15. It goes up by 4 each time, so you need 4 columns. Then find the column 3 is in."; } else fb = f == null ? "Shade a column." : `${colSeq(sel, 4).join(", ")}: +${cols}. You need +4.`; }
    if (K() === "shift") { if (cols === 7 && f === 2) { done = true; fb = "✓ 7 columns, second column: 2, 9, 16, 23. The last column is 7, 14, 21, 28, and each of these is 5 less: <b>the 7 times table shifted down 5</b>."; } else fb = f == null ? "Shade a column." : `${colSeq(sel, 4).join(", ")}. What difference do you need?`; } }
  function chk() { const v = parseFloat(q('[data-a="v"]').value);
    if (v === cols) { done = true; fb = K() === "read" ? "✓ 3, 8, 13, 18: <b>+5</b>. Going down one row jumps past a whole row of 5 numbers." : "✓ 3, 10, 17, 24: <b>+7</b>. Change the columns and every column's difference changes to match."; }
    else fb = v === 1 ? "+1 is along a row. Go down the column." : "Look at two numbers next to each other in the column: how far apart are they?";
    render(); }
  function render() { ctl(); draw(); read(); panel(); }
  const pt = (e) => { const R = svg.getBoundingClientRect(); return [((e.clientX - R.left) / R.width) * W, ((e.clientY - R.top) / R.height) * H]; };
  const setCols = (e) => { const [x] = pt(e), n = Math.max(2, Math.min(MAXC, Math.ceil((x - GX) / S))); if (n !== cols) { cols = n; if (sel != null && sel >= cols) sel = null; check(); render(); } };
  svg.addEventListener("pointerdown", (e) => { const t = e.target.dataset || {}, [, y] = pt(e);
    if (t.c != null) { sel = +t.c === sel && K() === "free" ? null : +t.c; check(); render(); return; }
    if (y < GY - 2) { hd = true; svg.setPointerCapture && svg.setPointerCapture(e.pointerId); setCols(e); } });
  svg.addEventListener("pointermove", (e) => hd && setCols(e));
  ["pointerup", "pointercancel"].forEach((ev) => svg.addEventListener(ev, () => (hd = null)));
  const load = () => { [cols, start] = STEPS[step].st; sel = step === 1 ? 2 : null; done = false; fb = ""; check(); };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; fb = ""; } else load(); }
    if (k === "free") { freeMode = true; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  sequence: (t) => { const n = 1 + (Math.floor(t / 0.7) % 5), T = [3, 7, 11, 15, 19].slice(0, n); return { spec: SQA1(T.concat(n < 5 ? ["…"] : [])), cap: `3, 7, 11, 15, 19: +4 each time` }; },
  term: (t) => { const k = Math.floor(t / 1) % 4, T = [5, 8, 11, 14]; return { spec: SQA1(T, { pos: true, diff: false, hl: k }), cap: `term ${k + 1} is ${T[k]}` }; },
  "constant difference": (t) => { const k = Math.floor(t / 0.8) % 4; return { spec: NGA1(5, { hl: [2], rows: 5, arrows: k > 0 }), cap: "down a column: +5, +5, +5 … the same every time" }; },
  multiple: (t) => { const d = [3, 4, 5][Math.floor(t / 1.6) % 3]; return { spec: NGA1(d, { hl: [d - 1], rows: 5 }), cap: `the last column: multiples of ${d}` }; },
  "number grid": (t) => { const c = 4 + (Math.floor(t / 1.2) % 4); return { spec: NGA1(c, { rows: 4 }), cap: `${c} numbers in each row: ${c} columns` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  cols: (t) => { const c = 4 + (Math.floor(t / 1.4) % 4); return { spec: NGA1(c, { hl: [1], rows: 5, arrows: true }), step: `${c} columns`, cap: `2, ${2 + c}, ${2 + 2 * c}, …: +${c}` }; },
  shift: (t) => { const k = Math.floor(t / 1.4) % 2; return { spec: NGA1(5, { hl: k ? [2, 4] : [4], rows: 5 }), step: k ? "shifted down 2" : "the 5 times table", cap: k ? "3, 8, 13, 18 = 5, 10, 15, 20 − 2" : "5, 10, 15, 20" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDA1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label }), YN = (yes) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: "In it?" });
    const gcd = (a, b) => (b ? gcd(b, a % b) : a), lcm = (a, b) => (a * b) / gcd(a, b);
    const G = {
      "0-green-0": () => { const c = int(4, 9), k = int(1, c - 2); return { q: "Use the diagram. What number is at the top of the shaded column?", a: `${1 + k}`, parts: [N(1 + k, "Top number")], graph: NGA1(c, { hl: [k] }) }; },
      "0-green-1": () => { const c = int(4, 9), k = int(0, c - 1); return { q: "Use the diagram. What is the difference down the shaded column?", a: `${c}`, parts: [N(c, "Difference")], graph: NGA1(c, { hl: [k] }) }; },
      "0-green-2": () => { const c = int(4, 9), k = int(0, c - 1), r = int(4, 8); return { q: `Use the diagram. What number is in row ${r} of the shaded column?`, a: `${1 + k + c * (r - 1)}`, parts: [N(1 + k + c * (r - 1), "Number")], graph: NGA1(c, { hl: [k] }) }; },
      "0-yellow-0": () => { const c = int(3, 15); return { q: `A number grid has ${c} columns and starts at 1. What is the difference down each column?`, a: `${c}`, parts: [N(c, "Difference")] }; },
      "0-yellow-1": () => { const c = int(4, 10), a = int(1, c), n = int(5, 9); return { q: `${ANA1(c)} ${c}-column grid starts at 1. What is the ${n}th term of the column that starts with ${a}?`, a: `${a + c * (n - 1)}`, parts: [N(a + c * (n - 1), "Term")] }; },
      "0-yellow-2": () => { const c = int(4, 12), s = pick([0, 1]), x = int(s + c, 80); return { q: `${ANA1(c)} ${c}-column grid starts at ${s}. Which number is directly below ${x}?`, a: `${x + c}`, parts: [N(x + c, "Number")] }; },
      "0-red-0": () => { const c = int(4, 12), x = int(c + 2, 60); return { q: `A number grid starts at 1. ${x + c} is directly below ${x}. How many columns does it have?`, a: `${c}`, parts: [N(c, "Columns")] }; },
      "0-red-1": () => { const c = int(3, 9), a = int(1, c), yes = R() < 0.5, x = yes ? a + c * int(6, 15) : a + c * int(6, 15) + int(1, c - 1); return { q: `${ANA1(c)} ${c}-column grid starts at 1. Is ${x} in the same column as ${a}?`, a: yes ? `Yes: ${x} − ${a} = ${x - a}, a multiple of ${c}` : `No: ${x} − ${a} = ${x - a}, not a multiple of ${c}`, parts: [YN(yes)] }; },
      "0-red-2": () => { const c = int(4, 11), a = int(1, c), n = pick([10, 12, 15, 20]); return { q: `A grid starting at 1 has a column ${a}, ${a + c}, ${a + 2 * c}, … What is the ${n}th term of that column?`, a: `${a + c * (n - 1)}`, parts: [N(a + c * (n - 1), "Term")] }; },
      "1-green-0": () => { const c = int(3, 8); return { q: "Use the diagram. The last column is which times table?", a: `${c}`, parts: [N(c, "Times table")], graph: NGA1(c, { hl: [0, c - 1] }) }; },
      "1-green-1": () => { const c = int(3, 8), k = int(0, c - 2); return { q: "Use the diagram. Each number in the shaded column on the left is how many less than the number at the end of its row?", a: `${c - 1 - k}`, parts: [N(c - 1 - k, "How many less")], graph: NGA1(c, { hl: [k, c - 1] }) }; },
      "1-green-2": () => { const c = int(3, 8), k = int(0, c - 2), n = int(6, 9); return { q: `Use the diagram. What is the ${n}th number in the shaded column on the left?`, a: `${1 + k + c * (n - 1)}`, parts: [N(1 + k + c * (n - 1), "Number")], graph: NGA1(c, { hl: [k, c - 1] }) }; },
      "1-yellow-0": () => { const d = int(3, 9), s = int(1, d - 1), a = d - s; return { q: `${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, … is which times table, shifted down by how much?`, a: `the ${d} times table, shifted down ${s}`, parts: [N(d, "Times table"), N(s, "Shifted down by")] }; },
      "1-yellow-1": () => { const d = int(2, 9), s = int(1, 9), n = int(3, 8), up = R() < 0.6; if (!up && s >= d) return null; const v = d * n + (up ? s : -s); return { q: `What is the ${n}th term of the ${d} times table shifted ${up ? "up" : "down"} ${s}?`, a: `${v}`, parts: [N(v, "Term")] }; },
      "1-yellow-2": () => { const d = int(3, 9), a = int(1, d), yes = R() < 0.5, x = yes ? a + d * int(6, 14) : a + d * int(6, 14) + int(1, d - 1); return { q: `Is ${x} in the sequence ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, …?`, a: yes ? `Yes: ${x} − ${a} = ${x - a} = ${(x - a) / d} × ${d}` : `No: ${x} − ${a} = ${x - a}, not a multiple of ${d}`, parts: [YN(yes)] }; },
      "1-red-0": () => { const d = int(4, 12), s = int(1, d - 1), n = pick([10, 12, 15, 20]); return { q: `A sequence is the ${d} times table shifted down ${s}. What is its ${n}th term?`, a: `${d * n - s}`, parts: [N(d * n - s, "Term")] }; },
      "1-red-1": () => { const p = int(2, 6), q2 = int(2, 6), s = int(1, 5); if (p === q2) return null; const v = lcm(p, q2) + s; return { q: `Two sequences: the ${p} times table shifted up ${s}, and the ${q2} times table shifted up ${s}. What is the smallest number in both?`, a: `${v}`, parts: [N(v, "Smallest number in both")] }; },
      "1-red-2": () => { const c = int(5, 12), x = int(60, 150), k = ((x - 1) % c) + 1; return { q: `${ANA1(c)} ${c}-column grid starts at 1. Which column is ${x} in?`, a: `${k}`, parts: [N(k, "Column")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Read the first row.", look: [/top/] }, "0-green-1": { how: 1, t: "How many columns are there?", look: [/difference/] }, "0-green-2": { how: 0, t: "Count down the column, adding the number of columns each time.", look: [/row/] },
    "0-yellow-0": { how: 1, t: "Down one row jumps a whole row.", look: [/columns/] }, "0-yellow-1": { how: 0, t: "Start at the top and add the difference, one less time than the term number.", look: [/term/] }, "0-yellow-2": { how: 1, t: "Directly below: add the number of columns.", look: [/below/] },
    "0-red-0": { how: 1, t: "How far apart are the two numbers?", look: [/below/] }, "0-red-1": { how: 1, t: "Same column means the gap is a multiple of the columns.", look: [/same column/] }, "0-red-2": { how: 0, t: "First term + (n − 1) × difference.", look: [/term/] },
    "1-green-0": { how: 0, t: "Read down the last column.", look: [/last column/] }, "1-green-1": { how: 0, t: "Compare two numbers in the same row.", look: [/less/] }, "1-green-2": { how: 0, t: "Count down the column.", look: [/number/] },
    "1-yellow-0": { how: 0, t: "The difference gives the times table. Compare each term with it.", look: [/times table/] }, "1-yellow-1": { how: 0, t: "Find that multiple, then shift it.", look: [/shifted/] }, "1-yellow-2": { how: 2, t: "Subtract the first term. Is it a multiple of the difference?", look: [/sequence/] },
    "1-red-0": { how: 0, t: "Find the nth multiple, then shift it.", look: [/term/] }, "1-red-1": { how: 0, t: "Both are their times table + the same number: when do the times tables meet?", look: [/both/] }, "1-red-2": { how: 0, t: "Which multiple of the columns ends the row before?", look: [/column/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Number grid sequences", intro: "A new question every time. Pick your level.",
  note: "Easy: directly below. Medium: the nth term of a column. Hard: which column?",
  make(level) {
    const R = SEEDA1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const c = int(4, 12), x = int(10, 90); return { q: `${ANA1(c)} ${c}-column grid starts at 1. Which number is directly below ${x}?`, ans: x + c, work: `${x} + ${c} = ${x + c}.` }; }
    if (level === "medium") { const c = int(4, 12), a = int(1, c), n = int(8, 20); return { q: `${ANA1(c)} ${c}-column grid starts at 1. The ${n}th term of the column starting ${a}?`, ans: a + c * (n - 1), work: `${a} + ${n - 1} × ${c} = ${a + c * (n - 1)}.` }; }
    const c = int(5, 12), x = int(100, 250), k = ((x - 1) % c) + 1; return { q: `${ANA1(c)} ${c}-column grid starts at 1. Which column is ${x} in?`, ans: k, work: `${x - k} is a multiple of ${c} that ends a row; ${x} is ${k} more: column ${k}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1 and Silver 1 use these diagrams.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }, { label: "Silver 1", spec: L.tiered.silver[0][3].graph }] };

// ---------- Build it up: down a column ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDA1(Math.floor(Math.random() * 1e9)); const c = 4 + Math.floor(R() * 5); return { c, k: Math.floor(R() * (c - 1)), n: 5 + Math.floor(R() * 4) }; };
  const s1 = (M) => ({ kind: "num", ans: M.k + 1, label: "Top of the shaded column", why: () => "the first row", hint: "read across the first row" });
  const s2 = (M) => ({ kind: "num", ans: M.c, label: "Difference down the column", why: () => `${M.c} columns`, hint: "how many in a row?" });
  const s3 = (M) => ({ kind: "num", ans: M.k + 1 + M.c * (M.n - 1), label: `Row ${M.n} of the column`, why: () => `${M.k + 1} + ${M.n - 1} × ${M.c}`, hint: "add the difference once for each row down" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Find the number in row ${M.n} of the shaded column.`, spec: NGA1(M.c, { hl: [M.k], rows: 4 }), steps: steps(M) }; } });
  return { 0: { title: "down a column", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The top", "New: read the first row.", (M) => [s1(M)]), card("The difference", "New: the number of columns.", (M) => [s1(M), s2(M)]), card("Any row", "New: add the difference.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
