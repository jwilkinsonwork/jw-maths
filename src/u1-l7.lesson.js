// U1-L7 Generalising linear sequences (growing patterns): lesson-specific interactive code
const SEEDA7 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const TLA7 = (fam, k = 4, o = {}) => ({ tiles: { fam, k, ...o } });
const SQA7 = (terms, o = {}) => ({ seq: { terms, diff: true, ...o } });
const RLA7 = (d, c) => `${d === 1 ? "" : d}n${c > 0 ? ` + ${c}` : c < 0 ? ` − ${-c}` : ""}`;

// growing tile patterns. Each family gives the cells of pattern n as [x, y, role] (y counted up from the bottom; role 0 = stays the same, 1/2 = grows with n)
const FAMA7 = {
  bar: (n, o) => { const c = o.c == null ? 1 : o.c, d = o.d || 2, out = []; for (let y = 0; y < c; y++) out.push([0, y, 0]); for (let j = 1; j <= n; j++) for (let y = 0; y < d; y++) out.push([j - (c ? 0 : 1), y, j % 2 ? 1 : 2]); return out; },
  L: (n) => { const out = [[0, 0, 0]]; for (let i = 1; i <= n; i++) { out.push([i, 0, 1]); out.push([0, i, 2]); } return out; },
  plus: (n) => { const out = [[n, n, 0]]; for (let i = 1; i <= n; i++) out.push([n + i, n, 1], [n - i, n, 1], [n, n + i, 2], [n, n - i, 2]); return out; },
  sq: (n) => { const out = []; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) out.push([x, y, x === n - 1 || y === n - 1 ? 1 : 0]); return out; },
  rect: (n, o) => { const e = o.e || 1, out = []; for (let x = 0; x < n; x++) for (let y = 0; y < n + e; y++) out.push([x, y, x === n - 1 || y >= n + e - 1 ? 1 : 0]); return out; },
  stair: (n) => { const out = []; for (let x = 0; x < n; x++) for (let y = 0; y <= x; y++) out.push([x, y, x === n - 1 ? 1 : 0]); return out; },
  T: (n) => { const out = []; for (let x = 0; x <= 2 * n; x++) out.push([x, n, x === n ? 0 : 1]); for (let y = 0; y < n; y++) out.push([n, y, 2]); return out; },
  ring: (n) => { const out = []; for (let x = 0; x < n + 2; x++) for (let y = 0; y < n + 2; y++) out.push([x, y, x === 0 || y === 0 || x === n + 1 || y === n + 1 ? 1 : 0]); return out; },
};
const CNTA7 = (fam, n, o = {}) => FAMA7[fam](n, o).length;
Object.assign(EXTRA_GRAPHS, {
  tiles(o, px) {
    const k = o.k || 4, from = o.from || 1, f = (v) => v.toFixed(1), W = px * (o.aspect || 2.3), lab = o.nolab ? 0 : 1, cols = ["#9FD5DF", "#FFB870", "#FFD3A6"], strokes = ["#2A7F8E", "#C26A12", "#C26A12"];
    const pats = Array.from({ length: k }, (_, i) => { const n = from + i, cells = FAMA7[o.fam](n, o), w = Math.max(...cells.map((c) => c[0])) + 1, h = Math.max(...cells.map((c) => c[1])) + 1; return { n, cells, w, h }; });
    const maxH = Math.max(...pats.map((p) => p.h)), labU = (o.counts ? 2.6 : 1.4) * lab, GAPU = 0.9;
    let u = px * 0.16; for (let it = 0; it < 4; it++) { const fsU = Math.max(12, u * 0.62) / u, slot = (p) => Math.max(p.w, lab ? fsU * 5.2 : 0); pats.forEach((p) => (p.slot = slot(p))); const sumW = pats.reduce((s, p) => s + p.slot, 0) + (k - 1) * GAPU; u = Math.min((W - 16) / sumW, (px * 0.95) / (maxH + labU * 0.9), px * 0.16); }
    const sumW = pats.reduce((s, p) => s + p.slot, 0) + (k - 1) * GAPU, fs = Math.max(12, u * 0.62), H = maxH * u + (lab ? fs * (o.counts ? 2.9 : 1.7) : 0) + 12;
    let g = `<svg viewBox="0 0 ${f(W)} ${f(H)}" role="img" aria-label="Growing tile pattern" style="font-family:var(--body,sans-serif)"><rect x="0" y="0" width="${f(W)}" height="${f(H)}" rx="10" fill="#fff"/>`;
    let x0 = (W - sumW * u) / 2; const base = 8 + maxH * u;
    pats.forEach((p) => { const off = ((p.slot - p.w) * u) / 2; x0 += off; if (o.sel === p.n) g += `<rect x="${f(x0 - u * 0.4)}" y="4" width="${f(p.w * u + u * 0.8)}" height="${f(H - 8)}" rx="8" fill="#FFF4DC"/>`;
      if (o.tap) g += `<rect x="${f(x0 - u * 0.5)}" y="0" width="${f(p.w * u + u)}" height="${f(H)}" fill="transparent" data-pat="${p.n}" style="cursor:pointer"/>`;
      p.cells.forEach(([cx, cy, r]) => { g += `<rect x="${f(x0 + cx * u + 0.6)}" y="${f(base - (cy + 1) * u + 0.6)}" width="${f(u - 1.2)}" height="${f(u - 1.2)}" rx="${f(u * 0.12)}" fill="${o.plain ? "#FFD3A6" : cols[r]}" stroke="${o.plain ? "#C26A12" : strokes[r]}" stroke-width="1" pointer-events="none"/>`; });
      if (lab) { const cx = x0 + (p.w * u) / 2; g += `<text x="${f(cx)}" y="${f(base + fs * 1.25)}" text-anchor="middle" font-size="${f(fs)}" font-weight="800" fill="#6B7280" pointer-events="none">pattern ${p.n}</text>`;
        if (o.counts) g += `<text x="${f(cx)}" y="${f(base + fs * 2.45)}" text-anchor="middle" font-size="${f(fs * 1.05)}" font-weight="900" fill="#23264A" pointer-events="none">${(o.hideCnt || []).includes(p.n) ? "?" : p.cells.length}</text>`; }
      x0 += p.w * u + off + GAPU * u; });
    return g + "</svg>";
  },
});

// ---------- explorer: pattern lab ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const FAMS = [["L", "L-shapes"], ["plus", "plus shapes"], ["bar", "columns of 3"], ["sq", "squares"], ["rect", "rectangles"], ["stair", "staircases"]], OPT = { bar: { d: 3, c: 2 } };
  const STEPS = [
    { k: "lin", t: "Linear?", how: "These are L-shapes. Look at the table. How many tiles are added each time?", fam: "L", ask: [["d", "Tiles added each time"]] },
    { k: "rule", t: "Rule from the picture", how: "Pattern n has n orange tiles across, n up, and a teal corner. Complete the rule: □n + □.", fam: "L", ask: [["m", "□n"], ["c", "+ □"]] },
    { k: "sq", t: "Non-linear", how: "Press 'squares'. What happens to the differences? How many tiles will pattern 5 have?", fam: "L", ask: [["v", "Pattern 5"]] },
    { k: "sq10", t: "Reason with the picture", how: "Square pattern n is n rows of n tiles. How many tiles are in pattern 10?", fam: "sq", ask: [["v", "Pattern 10"]] },
    { k: "rect", t: "Rectangles", how: "Press 'rectangles'. Pattern n is n wide and n + 1 tall. How many tiles are in pattern 10?", fam: "sq", ask: [["v", "Pattern 10"]] },
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div data-fams style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:6px"></div>
      <label style="display:flex;gap:8px;align-items:center;font-weight:800;margin-bottom:6px">patterns shown <input data-s="k" type="range" min="1" max="5" step="1" style="width:160px"> <span data-sv="k"></span></label>
      <div data-g style="background:#fff;border-radius:16px;padding:6px;user-select:none;min-height:170px"></div>
      <div data-tab style="margin-top:6px;overflow-x:auto"></div><div data-read style="margin-top:4px;font-size:15.5px;line-height:1.5"></div><div data-ask style="display:none;margin-top:6px;font-size:16px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), gEl = q("[data-g]"), sk = q('[data-s="k"]');
  let fam = "L", k = 4, step = 0, done = false, freeMode = false, fb = "";
  const K = () => (freeMode ? "free" : STEPS[step].k), cnt = (n) => CNTA7(fam, n, OPT[fam] || {});
  function draw() {
    q("[data-fams]").innerHTML = `<b>Pattern:</b> ` + FAMS.map(([f0, l]) => `<button type="button" data-f="${f0}" style="${f0 === fam ? "background:#23264A;color:#fff;border-color:#23264A" : ""}">${l}</button>`).join(" ");
    host.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { fam = b.dataset.f; check(); render(); }));
    gEl.innerHTML = EXTRA_GRAPHS.tiles({ fam, k, counts: true, ...(OPT[fam] || {}) }, 230); const s = gEl.querySelector("svg"); if (s) { s.style.width = "100%"; s.style.height = "auto"; s.style.maxHeight = "260px"; }
    sk.value = k; q('[data-sv="k"]').textContent = k;
    const kk = K(), hideFrom = !done && kk === "sq" && fam === "sq" ? 5 : 99, hideD = !done && kk === "lin";
    const vals = Array.from({ length: 8 }, (_, i) => cnt(i + 1)), D = vals.slice(1).map((v, i) => v - vals[i]);
    const td = "padding:3px 9px;border:1px solid #E3E7EE;text-align:center", th = td + ";font-weight:800;background:#F6F7FB";
    q("[data-tab]").innerHTML = `<table style="border-collapse:collapse;font-size:15px"><tr><td style="${th}">pattern</td>${vals.map((_, i) => `<td style="${th}">${i + 1}</td>`).join("")}</tr>
      <tr><td style="${th}">tiles</td>${vals.map((v, i) => `<td style="${td};font-weight:800">${i + 1 >= hideFrom ? "?" : v}</td>`).join("")}</tr>
      <tr><td style="${th}">difference</td><td style="${td}"></td>${D.map((x, i) => `<td style="${td};color:${D.every((y) => y === D[0]) ? "#0F6E5C" : "#E5484D"};font-weight:800">${hideD || i + 2 >= hideFrom ? "?" : "+" + x}</td>`).join("")}</tr></table>`; }
  function read() { const vals = Array.from({ length: 6 }, (_, i) => cnt(i + 1)), D = vals.slice(1).map((v, i) => v - vals[i]), lin = D.every((x) => x === D[0]), kk = K();
    const rule = { L: "2n + 1: n across, n up, 1 corner", plus: "4n + 1: 4 arms of n, 1 centre", bar: "3n + 2: n columns of 3, plus 2", sq: "n × n: n rows of n", rect: "n × (n + 1): n wide, n + 1 tall", stair: "n × (n + 1) ÷ 2: half of an n by n + 1 rectangle" }[fam];
    const hideRule = !done && ["lin", "rule"].includes(kk) || (!done && (kk === "sq10" || kk === "rect"));
    q("[data-read]").innerHTML = (kk === "lin" && !done ? "" : `${lin ? '<b style="color:#0F6E5C">Linear</b>: the same tiles are added each time.' : '<b style="color:#E5484D">Non-linear</b>: the differences grow.'}`) + (hideRule ? "" : ` Rule: <b>${rule}</b>`); }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Try every pattern. Which are linear? For each one, how does the picture show the rule? Which grows fastest by pattern 8?" : STEPS[step].how;
    const ask = q("[data-ask]"), want = !freeMode && !done && ready();
    if (want) { if (ask.dataset.k !== K()) { ask.dataset.k = K(); ask.style.display = ""; ask.innerHTML = STEPS[step].ask.map(([kk, l]) => `${l} <input data-a="${kk}" type="number" style="width:4.5em">`).join(" ") + ` <button type="button" data-b="chk">Check</button>`;
      ask.querySelector('[data-b="chk"]').onclick = chk; ask.querySelectorAll("input").forEach((i) => (i.onkeydown = (e) => { if (e.key === "Enter") chk(); })); } }
    else { ask.style.display = "none"; ask.dataset.k = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  function ready() { const kk = K(); if (kk === "lin" || kk === "rule") return fam === "L"; if (kk === "sq" || kk === "sq10") return fam === "sq"; if (kk === "rect") return fam === "rect"; return false; }
  function check() { if (done || freeMode) return; const kk = K();
    fb = (kk === "lin" || kk === "rule") && fam !== "L" ? "Press 'L-shapes'." : kk === "sq" && fam !== "sq" ? "Press 'squares'." : kk === "sq10" && fam !== "sq" ? "Press 'squares' again." : kk === "rect" && fam !== "rect" ? "Press 'rectangles'." :
      { lin: "Subtract each number of tiles from the next one.", rule: "Orange tiles grow with n; the teal corner stays.", sq: "The differences are +3, +5, +7: what comes next?", sq10: "10 rows of 10.", rect: "10 wide and 11 tall." }[kk]; }
  function chk() { const v = (n) => parseFloat((q(`[data-a="${n}"]`) || {}).value), kk = K();
    if (kk === "lin") { if (v("d") === 2) { done = true; fb = "✓ <b>+2</b> every time: one tile on each arm. The L-shapes are <b>linear</b>."; } else fb = "Subtract each number of tiles from the next one."; }
    if (kk === "rule") { if (v("m") === 2 && v("c") === 1) { done = true; fb = "✓ <b>2n + 1</b>: n across, n up, 1 corner. Check: pattern 1 has 3 tiles."; } else fb = v("m") === 2 ? "What about the corner tile?" : "Two arms of n tiles: how many n?"; }
    if (kk === "sq") { if (v("v") === 25) { done = true; fb = "✓ <b>25</b>: the differences +3, +5, +7, +9 keep growing, so the squares are <b>non-linear</b>. Pattern 5 is 5 × 5."; } else fb = v("v") === 19 ? "The difference isn't 3 every time: it grows by 2." : "16 + 9 = ?"; }
    if (kk === "sq10") { if (v("v") === 100) { done = true; fb = "✓ <b>10 × 10 = 100</b>. The picture gives the rule n × n, even though it isn't linear."; } else fb = "10 rows of 10."; }
    if (kk === "rect") { if (v("v") === 110) { done = true; fb = "✓ <b>10 × 11 = 110</b>: n × (n + 1). Also non-linear: the differences go 4, 6, 8, …"; } else fb = v("v") === 21 ? "That's 10 + 11. Multiply: 10 rows of 11." : "10 wide, 11 tall."; }
    render(); }
  function render() { draw(); read(); panel(); }
  sk.addEventListener("input", () => { k = +sk.value; render(); });
  const load = () => { fam = STEPS[step].fam; k = 4; done = false; fb = ""; check(); };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((b) => (b.onclick = () => { const kk = b.dataset.b;
    if (kk === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; fb = ""; } else load(); }
    if (kk === "free") { freeMode = true; fb = ""; }
    if (kk === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  "linear sequence": (t) => { const k = 1 + (Math.floor(t / 0.9) % 4); return { spec: TLA7("L", k, { counts: true }), cap: "+2 tiles each time: linear" }; },
  "non-linear": (t) => { const k = 1 + (Math.floor(t / 0.9) % 4); return { spec: TLA7("sq", k, { counts: true }), cap: k > 1 ? `+${2 * k - 1}: the difference grows` : "1 tile" }; },
  "constant difference": (t) => { const k = 1 + (Math.floor(t / 1) % 3); return { spec: TLA7("plus", k, { counts: true }), cap: "+4 every time: one tile on each arm" }; },
  "position-to-term rule": (t) => { const n = 1 + (Math.floor(t / 1) % 4); return { spec: TLA7("L", 1, { from: n, counts: true }), cap: `pattern ${n}: 2 × ${n} + 1 = ${2 * n + 1}` }; },
  generalise: (t) => { const n = 1 + (Math.floor(t / 1) % 5); return { spec: TLA7("sq", 1, { from: n, counts: true }), cap: n < 5 ? `pattern ${n}: ${n} × ${n}` : "pattern n: n × n" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  grow: (t) => { const ph = Math.floor(t / 2.4) % 2, k = 1 + (Math.floor(t / 0.6) % 4); return { spec: TLA7(ph ? "sq" : "L", k, { counts: true }), step: ph ? "squares" : "L-shapes", cap: ph ? "+3, +5, +7: non-linear" : "+2, +2, +2: linear" }; },
  rule: (t) => { const n = 1 + (Math.floor(t / 1.1) % 4); return { spec: TLA7("L", 1, { from: n, counts: true }), step: `pattern ${n}`, cap: `${n} across + ${n} up + 1 = ${2 * n + 1}` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDA7(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label }), YN = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label });
    const bar = () => { const d = int(2, 4), c = int(1, 3); return { d, c, f: (n) => d * n + c }; };
    const quad = () => { const a = int(1, 5), d0 = int(2, 5), g = int(1, 2), s = [a]; for (let i = 0; i < 6; i++) s.push(s[i] + d0 + i * g); return s; };
    const LP = () => (R() < 0.5 ? { fam: "plus", m: 4, name: "plus-shape" } : { fam: "L", m: 2, name: "L-shape" });
    const G = {
      "0-green-0": () => { const { d, c, f } = bar(), k = pick([3, 4]); return { q: `Use the diagram. How many tiles are in pattern ${k}?`, a: `${f(k)}`, parts: [N(f(k), `Pattern ${k}`)], graph: TLA7("bar", 4, { d, c, counts: true, hideCnt: [k] }) }; },
      "0-green-1": () => { const { d, c } = bar(); return { q: "Use the diagram. How many tiles are added each time?", a: `${d}`, parts: [N(d, "Tiles added")], graph: TLA7("bar", 4, { d, c, counts: true }) }; },
      "0-green-2": () => { const { d, c, f } = bar(), k = int(6, 9); return { q: `Use the diagram. How many tiles will pattern ${k} have?`, a: `${f(k)}`, parts: [N(f(k), `Pattern ${k}`)], graph: TLA7("bar", 4, { d, c, counts: true }) }; },
      "0-yellow-0": () => { const yes = R() < 0.4, s = yes ? (() => { const a = int(2, 9), d = int(2, 6); return Array.from({ length: 5 }, (_, i) => a + i * d); })() : quad(); return { q: `A pattern has ${s.slice(0, 4).join(", ")} tiles. Is it linear? If the pattern of differences carries on, how many tiles are in pattern 5?`, a: `${yes ? "Yes" : "No"}; ${s[4]}`, parts: [YN(yes, "Linear?"), N(s[4], "Pattern 5")] }; },
      "0-yellow-1": () => { const a = int(3, 12), d = int(2, 7), k = int(10, 25); return { q: `A linear pattern has ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d} tiles. How many tiles are in pattern ${k}?`, a: `${a} + ${k - 1} × ${d} = ${a + (k - 1) * d}`, parts: [N(a + (k - 1) * d, `Pattern ${k}`)] }; },
      "0-yellow-2": () => { const k = int(5, 13); return { q: `Square patterns have 1, 4, 9, 16 tiles. How many tiles are in pattern ${k}?`, a: `${k} × ${k} = ${k * k}`, parts: [N(k * k, `Pattern ${k}`)] }; },
      "0-red-0": () => { const s = quad(); return { q: `A pattern has ${s.slice(0, 4).join(", ")} tiles. The differences are ${[1, 2, 3].map((i) => s[i] - s[i - 1]).join(", ")}. How many tiles are in pattern 6?`, a: `${s[5]}`, parts: [N(s[5], "Pattern 6")] }; },
      "0-red-1": () => { const a = int(3, 15), d = int(2, 8), p = int(2, 3), r = p + int(2, 4); return { q: `Pattern ${p} of a linear pattern has ${a + (p - 1) * d} tiles and pattern ${r} has ${a + (r - 1) * d}. How many tiles does pattern 1 have?`, a: `${a} (it adds ${d})`, parts: [N(a, "Pattern 1")] }; },
      "0-red-2": () => { const a = int(2, 8), yes = R() < 0.4, X = yes ? 3 * a : pick([4 * a, 3 * a + 1, 2 * a + 1 === 3 * a ? 4 * a : 2 * a + 1]); return { q: `Pattern 1 has ${a} tiles and pattern 2 has ${2 * a}. Could pattern 3 have ${X} tiles if the pattern is linear?`, a: yes ? `Yes: +${a} again gives ${3 * a}` : `No: linear means +${a} again, so ${3 * a}`, parts: [YN(yes, "Could it?")] }; },
      "1-green-0": () => { const k = pick([2, 3]); return { q: `Use the diagram. How many tiles are in each arm of pattern ${k}?`, a: `${k}`, parts: [N(k, "Tiles in each arm")], graph: TLA7("plus", 3, { counts: true }) }; },
      "1-green-1": () => { const P = LP(); return { q: `Use the diagram. Pattern n of the ${P.name} has ${P.m === 4 ? "4 arms" : "2 arms"} of n tiles and ${P.m === 4 ? "a centre" : "a corner"}. Complete the rule: □n + 1.`, a: `${P.m}`, parts: [N(P.m, "□n + 1")], graph: TLA7(P.fam, 3, { counts: true }) }; },
      "1-green-2": () => { const P = LP(), k = int(12, 40); return { q: `Use the diagram. How many tiles are in pattern ${k}?`, a: `${P.m} × ${k} + 1 = ${P.m * k + 1}`, parts: [N(P.m * k + 1, `Pattern ${k}`)], graph: TLA7(P.fam, 3, { counts: true }) }; },
      "1-yellow-0": () => { const a = int(1, 3), b = int(0, 3), c = int(1, 3), f = (n) => a * n + b + c * n; return { q: `Pattern n has a top row of ${a === 1 ? "n" : a + "n"}${b ? " + " + b : ""} tiles and a stem of ${c === 1 ? "n" : c + "n"} tiles below it. How many tiles are in patterns 1, 2 and 3?`, a: `${f(1)}, ${f(2)}, ${f(3)}`, parts: [N(f(1), "Pattern 1"), N(f(2), "Pattern 2"), N(f(3), "Pattern 3")] }; },
      "1-yellow-1": () => { const a = int(1, 3), b = int(1, 4), c = int(1, 3); return { q: `Pattern n has a top row of ${a === 1 ? "n" : a + "n"} + ${b} tiles and a stem of ${c === 1 ? "n" : c + "n"} tiles below it. Find its rule: □n + □.`, a: RLA7(a + c, b), parts: [N(a + c, "□n"), N(b, "+ □")] }; },
      "1-yellow-2": () => { const k = int(6, 20); return { q: `Square pattern n has n × n tiles. Which pattern has ${k * k} tiles?`, a: `Pattern ${k}`, parts: [N(k, "Pattern")] }; },
      "1-red-0": () => { const e = int(1, 4), k = int(5, 12); return { q: `Pattern n is a rectangle n tiles wide and n + ${e} tall. How many tiles are in pattern ${k}? Is the pattern linear?`, a: `${k * (k + e)}; no`, parts: [N(k * (k + e), `Pattern ${k}`), YN(false, "Linear?")] }; },
      "1-red-1": () => { const k = int(5, 15); return { q: `Pattern n is an n × n square with a border of 4n + 4 tiles round it. How many border tiles are in pattern ${k}, and how many tiles altogether?`, a: `${4 * k + 4}; ${(k + 2) * (k + 2)}`, parts: [N(4 * k + 4, "Border"), N((k + 2) * (k + 2), "Altogether")] }; },
      "1-red-2": () => { const k = int(6, 25); return { q: `Staircase pattern n has 1 + 2 + … + n tiles. Two copies fit together to make an n by n + 1 rectangle. How many tiles are in staircase ${k}?`, a: `${k} × ${k + 1} ÷ 2 = ${(k * (k + 1)) / 2}`, parts: [N((k * (k + 1)) / 2, `Staircase ${k}`)] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-1"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 2, t: "Count the tiles, or add one more group.", look: [/pattern/] }, "0-green-1": { how: 2, t: "Compare one pattern with the next.", look: [/added/] }, "0-green-2": { how: 2, t: "Keep adding the same group.", look: [/pattern/] },
    "0-yellow-0": { how: 0, t: "Write the differences. Are they the same?", look: [/linear/] }, "0-yellow-1": { how: 2, t: "First pattern + (pattern − 1) × the difference.", look: [/pattern/] }, "0-yellow-2": { how: 1, t: "Pattern n is n rows of n.", look: [/Square/] },
    "0-red-0": { how: 1, t: "The differences go up by the same amount: keep that going.", look: [/differences/] }, "0-red-1": { how: 2, t: "Find what is added each time from the two patterns.", look: [/pattern/] }, "0-red-2": { how: 0, t: "Linear means the same amount is added again.", look: [/linear/] },
    "1-green-0": { how: 0, t: "Count the tiles in one arm.", look: [/arm/] }, "1-green-1": { how: 0, t: "How many arms grow with n?", look: [/rule/] }, "1-green-2": { how: 0, t: "Arms × n, plus the fixed tile.", look: [/pattern/] },
    "1-yellow-0": { how: 0, t: "Put n = 1, 2, 3 into each part, then add.", look: [/top row/] }, "1-yellow-1": { how: 0, t: "Add the n parts together, then the fixed tiles.", look: [/rule/] }, "1-yellow-2": { how: 2, t: "Which number times itself?", look: [/Square/] },
    "1-red-0": { how: 2, t: "Multiply the width by the height. Do the differences stay the same?", look: [/rectangle/] }, "1-red-1": { how: 2, t: "Border: put n in. Altogether: the square plus the border.", look: [/border/] }, "1-red-2": { how: 2, t: "Half of the n by n + 1 rectangle.", look: [/Staircase/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Growing patterns", intro: "A new question every time. Pick your level.",
  note: "Easy: a linear pattern further on. Medium: a non-linear pattern. Hard: which pattern?",
  make(level) {
    const R = SEEDA7(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const a = int(3, 12), d = int(2, 7), k = int(10, 40); return { q: `A linear pattern has ${a}, ${a + d}, ${a + 2 * d}, … tiles. How many tiles are in pattern ${k}?`, ans: a + (k - 1) * d, work: `${a} + ${k - 1} × ${d} = ${a + (k - 1) * d}.` }; }
    if (level === "medium") { const e = int(0, 3), k = int(6, 20); return { q: `Pattern n is a rectangle n tiles wide and n${e ? " + " + e : ""} tall. How many tiles are in pattern ${k}?`, ans: k * (k + e), work: `${k} × ${k + e} = ${k * (k + e)}.` }; }
    const d = int(2, 6), c = int(1, 5), k = int(20, 80), X = d * k + c; return { q: `Pattern n has ${d} arms of n tiles and ${c} fixed tile${c > 1 ? "s" : ""}. Which pattern has ${X} tiles?`, ans: k, work: `${d}n + ${c} = ${X}: ${X - c} ÷ ${d} = ${k}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1 uses this diagram.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }] };

// ---------- Build it up: a rule from the picture ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDA7(Math.floor(Math.random() * 1e9)); return { d: 2 + Math.floor(R() * 3), c: 1 + Math.floor(R() * 3), k: 20 + Math.floor(R() * 40) }; };
  const s1 = (M) => ({ kind: "num", ans: M.d, label: "Tiles in each new column (the multiplier)", why: () => `the orange columns have ${M.d} tiles`, hint: "what grows with n" });
  const s2 = (M) => ({ kind: "num", ans: M.c, label: "Tiles that stay the same", why: () => `the teal tiles: ${M.c}`, hint: "what is there in every pattern" });
  const s3 = (M) => ({ kind: "num", ans: M.d * M.k + M.c, label: `Tiles in pattern ${M.k}`, why: () => `${M.d} × ${M.k} + ${M.c}`, hint: "put n in" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `How many tiles are in pattern ${M.k}?`, spec: TLA7("bar", 3, { d: M.d, c: M.c, counts: true }), steps: steps(M) }; } });
  return { 1: { title: "a rule from the picture", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("What grows", "New: the part that grows with n.", (M) => [s1(M)]), card("What stays", "New: the fixed tiles.", (M) => [s1(M), s2(M)]), card("Use it", "New: a pattern far along.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
