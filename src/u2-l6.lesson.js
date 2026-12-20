// U2-L6 Solving further linear equations: lesson-specific interactive code
const SEEDB6 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const MNB6 = (v) => (v < 0 ? "−" + -v : String(v));
const FRB6 = (v) => { for (let d = 1; d <= 24; d++) { const p = Math.round(v * d); if (Math.abs(p - v * d) < 1e-9) return [p, d]; } return [Math.round(v * 100) / 100, 1]; };
// a number as text: whole numbers plainly, others as p/q
const NUMB6 = (v) => { const [p, d] = FRB6(v); return d === 1 ? MNB6(p) : `${p < 0 ? "−" : ""}${Math.abs(p)}/${d}`; };
// ax + b written the way students see it: 20 − 3x, x ÷ 3 + 2, 2x + 5
const EXB6 = (a, b) => { const [p, d] = FRB6(Math.abs(a)), sg = a < 0;
  const xt = a === 0 ? "" : (d === 1 ? (p === 1 ? "x" : p + "x") : (p === 1 ? "x" : p + "x") + " ÷ " + d);
  if (!xt) return NUMB6(b);
  if (!b) return (sg ? "−" : "") + xt;
  if (sg && b > 0) return `${NUMB6(b)} − ${xt}`;
  return `${sg ? "−" : ""}${xt} ${b > 0 ? "+" : "−"} ${NUMB6(Math.abs(b))}`; };

// ---------- explorer: the crossing point ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const STEPS = [
    { t: "A negative x term", how: "20 − 3x = 2x + 5. Add the negative x term to both sides first. Watch the lines: where do they cross?", e: [-3, 20, 2, 5], n: 3 },
    { t: "x on one side", how: "17 − 4x = 5. Add 4x to both sides, then finish solving.", e: [-4, 17, 0, 5], n: 4 },
    { t: "A division", how: "x ÷ 3 + 2 = 6. Undo the + 2, then undo the ÷ 3 by multiplying.", e: [1 / 3, 2, 0, 6], n: 2 },
    { t: "Divisions on both sides", how: "x ÷ 2 + 5 = x ÷ 3 + 7. Multiply both sides by a number that 2 and 3 both go into. Then solve.", e: [1 / 2, 5, 1 / 3, 7], n: 6 },
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div data-eq style="text-align:center;font-size:38px;font-weight:900;margin:0 0 4px"></div>
      <div data-g style="background:#fff;border-radius:16px;padding:4px"></div>
      <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;justify-content:center;margin-top:8px;font-size:16px;font-weight:800">
        <label>number <input data-n type="number" value="3" style="width:70px;font-size:22px;font-weight:800;padding:4px 8px"></label>
        <button type="button" data-op="addx">+ x's to both</button><button type="button" data-op="subx">− x's from both</button><button type="button" data-op="add">+ to both</button><button type="button" data-op="sub">− from both</button><button type="button" data-op="mul">× both</button><button type="button" data-op="div">÷ both</button><button type="button" data-op="undo">Undo</button></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:17px;margin-bottom:8px"></div>
      <div data-log style="font-size:19px;line-height:1.55;background:#F6F8FB;border-radius:12px;padding:8px 12px;min-height:6em"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:3em;margin-top:6px"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="new">New equation</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, S = null, X = 0, hist = [], log = [], fb = "", done = false;
  const eqs = () => `${EXB6(S[0], S[1])} = ${EXB6(S[2], S[3])}`;
  const fix = (v) => (Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : v);
  function load(st) { S = [...st.e]; X = (S[3] - S[1]) / (S[0] - S[2]); hist = []; log = [eqs()]; fb = ""; done = false; q("[data-n]").value = st.n || 1; }
  function graph() {
    const W = 640, H = 300, x0 = X - 6, x1 = X + 6, f = (a, b, x) => a * x + b, ys = [x0, x1].flatMap((x) => [f(S[0], S[1], x), f(S[2], S[3], x)]), Y = f(S[0], S[1], X);
    let y0 = Math.min(...ys, Y - 2), y1 = Math.max(...ys, Y + 2); const pad = (y1 - y0) * 0.08; y0 -= pad; y1 += pad;
    const PX = (x) => 50 + ((x - x0) / (x1 - x0)) * (W - 70), PY = (y) => H - 30 - ((y - y0) / (y1 - y0)) * (H - 50);
    let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="Both sides as lines">`;
    for (let t = Math.ceil(x0); t <= x1; t++) s += `<line x1="${PX(t)}" y1="${PY(y0)}" x2="${PX(t)}" y2="${PY(y1)}" stroke="#EEF1F6"/>${t % 2 === 0 ? `<text x="${PX(t)}" y="${H - 10}" text-anchor="middle" font-size="14" font-weight="700" fill="#23264A">${MNB6(t)}</text>` : ""}`;
    if (y0 < 0 && y1 > 0) s += `<line x1="${PX(x0)}" y1="${PY(0)}" x2="${PX(x1)}" y2="${PY(0)}" stroke="#9AA3B2" stroke-width="2"/>`;
    s += `<line x1="${PX(X)}" y1="${PY(y0)}" x2="${PX(X)}" y2="${PY(y1)}" stroke="#23264A" stroke-width="2" stroke-dasharray="6 5"/>`;
    [[S[0], S[1], "#2A7F8E"], [S[2], S[3], "#C26A12"]].forEach(([a, b, c]) => (s += `<line x1="${PX(x0)}" y1="${PY(f(a, b, x0))}" x2="${PX(x1)}" y2="${PY(f(a, b, x1))}" stroke="${c}" stroke-width="5"/>`));
    s += `<circle cx="${PX(X)}" cy="${PY(Y)}" r="9" fill="#fff" stroke="#23264A" stroke-width="4"/>`;
    s += `<rect x="54" y="8" width="300" height="28" rx="8" fill="#fff" stroke="#E5E7EB"/><text x="64" y="28" font-size="16" font-weight="900" fill="#2A7F8E">● left side</text><text x="166" y="28" font-size="16" font-weight="900" fill="#C26A12">● right side</text><text x="${W - 16}" y="28" text-anchor="end" font-size="17" font-weight="900" fill="#23264A">crossing at x = ${NUMB6(X)}</text></svg>`;
    return s; }
  function render() {
    q("[data-eq]").innerHTML = tex(eqs()); q("[data-g]").innerHTML = graph();
    q("[data-log]").innerHTML = log.map((l, i) => `<div style="${i === log.length - 1 ? "font-weight:900" : "color:#4B5563"}">${tex(l)}</div>`).join("");
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Solve each new equation. Which move clears a negative x term? Which clears a division?" : STEPS[step].how;
    q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : "";
    q('[data-b="new"]').style.display = freeMode ? "" : "none"; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  const WIN = ["Adding 3x to both sides cleared the negative x term: 20 = 5x + 5. The crossing point never moved.", "Adding 4x to both sides put x on one side, with a positive coefficient.", "Multiplying both sides by 3 undid the ÷ 3. Multiplying stretches both lines, but they still cross at x = 12.", "Multiplying by 6 cleared both divisions at once: 3x + 30 = 2x + 42."];
  function op(kind) {
    const n = +q("[data-n]").value;
    if (kind === "undo") { if (!hist.length) return; S = hist.pop(); log.pop(); fb = "Undone."; done = false; render(); return; }
    if (done) return;
    if (!n || n <= 0) { fb = "Type a positive number first."; render(); return; }
    hist.push([...S]);
    const nx = n === 1 ? "x" : n + "x";
    if (kind === "addx") { S[0] += n; S[2] += n; log.push(`+ ${nx} to both: ${eqs()}`); }
    if (kind === "subx") { S[0] -= n; S[2] -= n; log.push(`− ${nx} from both: ${eqs()}`); }
    if (kind === "add") { S[1] += n; S[3] += n; log.push(`+ ${n} to both: ${eqs()}`); }
    if (kind === "sub") { S[1] -= n; S[3] -= n; log.push(`− ${n} from both: ${eqs()}`); }
    if (kind === "mul") { S = S.map((v) => v * n); log.push(`× ${n} both: ${eqs()}`); }
    if (kind === "div") { S = S.map((v) => v / n); log.push(`÷ ${n} both: ${eqs()}`); }
    S = S.map(fix);
    const solved = (S[0] === 1 && S[1] === 0 && S[2] === 0) || (S[2] === 1 && S[3] === 0 && S[0] === 0);
    if (S[0] === S[2]) { fb = "Now x has disappeared from both sides: the lines are parallel. Undo and choose a different move."; }
    else if (solved) { done = true; fb = `✓ <b>x = ${NUMB6(X)}</b> in ${hist.length} moves. ` + (freeMode ? "Press New equation." : WIN[step]); }
    else if (S.some((v) => !Number.isInteger(v))) fb = "Still balanced, but there are fractions now. A multiply would clear them.";
    else if (S[0] < 0 || S[2] < 0) fb = "Still balanced. There is a negative x term: adding x's to both sides would clear it.";
    else fb = "Still balanced: the lines still cross at the same x.";
    render(); }
  host.querySelectorAll("[data-op]").forEach((b0) => (b0.onclick = () => op(b0.dataset.op)));
  const rnd = () => { const R = Math.random, i = (a, b) => a + Math.floor(R() * (b - a + 1)), t = i(0, 3), X0 = i(2, 9);
    if (t === 0) { const k = i(2, 5), m = i(1, 4), B = i(1, 9); return { e: [-k, (k + m) * X0 + B, m, B], n: k }; }
    if (t === 1) { const a = i(2, 4), c = a - 1, b = i(1, 9), d = (a - c) * -X0 + b; return { e: [a, b, c, d], n: c }; }
    if (t === 2) { const k = i(2, 5), c = i(1, 9); return { e: [1 / k, c, 0, X0 + c], n: c }; }
    const a = i(1, 5), b = a + i(1, 4); return { e: [1 / 2, a, 1 / 3, b], n: 6 }; };
  host.querySelectorAll("[data-b]").forEach((el) => (el.onclick = () => { const k = el.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; load(rnd()); } else load(STEPS[step]); }
    if (k === "free") { freeMode = true; load(rnd()); }
    if (k === "new") load(rnd());
    if (k === "guide") { freeMode = false; step = 0; load(STEPS[0]); }
    render(); }));
  load(STEPS[0]); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  equation: (t) => { const k = Math.floor(t / 1) % 3, st = ["20 − 3x = 2x + 5", "left side: 20 − 3x", "right side: 2x + 5"]; return { spec: TBL(["equation"], st.slice(0, k + 1).map((s) => [s]), { hl: [k] }), cap: ["two sides", "one side", "the other side"][k] }; },
  "inverse operation": (t) => { const k = Math.floor(t / 0.9) % 4, rows = [["− 3x", "+ 3x"], ["÷ 3", "× 3"], ["+ 2", "− 2"], ["÷ 2 and ÷ 3", "× 6"]]; return { spec: TBL(["you see", "undo with"], rows.slice(0, k + 1), { hl: [k] }), cap: `${rows[k][1]} undoes ${rows[k][0]}` }; },
  coefficient: (t) => { const k = Math.floor(t / 0.9) % 4, rows = [["5x", "5"], ["−3x", "−3"], ["x ÷ 3", "a third"], ["2x ÷ 5", "two fifths"]]; return { spec: TBL(["term", "coefficient"], rows.slice(0, k + 1), { hl: [k] }), cap: k === 1 ? "coefficients can be negative" : k >= 2 ? "or fractions" : "the number multiplying x" }; },
  solution: (t) => { const k = Math.floor(t / 1) % 3, st = ["17 − 4x = 5", "17 = 5 + 4x", "x = 3"]; return { spec: TBL(["solving"], st.slice(0, k + 1).map((s) => [s]), { hl: [k] }), cap: k === 2 ? "check: 17 − 12 = 5 ✓" : "keep balancing" }; },
  balance: (t) => { const k = Math.floor(t / 1.1) % 3, st = ["x ÷ 3 + 2 = 6", "− 2 both: x ÷ 3 = 4", "× 3 both: x = 12"]; return { spec: TBL(["both sides, every time"], st.slice(0, k + 1).map((s) => [s]), { hl: [k] }), cap: ["balanced", "still balanced", "still balanced"][k] }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  neg: (t) => { const k = Math.floor(t / 1.2) % 4, st = ["20 − 3x = 2x + 5", "+ 3x both: 20 = 5x + 5", "− 5 both: 15 = 5x", "÷ 5: x = 3"]; return { spec: TBL(["step"], st.slice(0, k + 1).map((s) => [s]), { hl: [k] }), step: st[k], cap: "add to clear a negative x term" }; },
  div: (t) => { const k = Math.floor(t / 1.2) % 3; return { spec: BMOD([["x", [{ w: 12, t: k === 2 ? "12" : "x", c: "accent1" }]], ["x ÷ 3", [{ w: 4, t: k ? "4" : "?", c: "accent4" }, { w: 8, t: "", c: "none" }]]]), step: ["x ÷ 3 + 2 = 6", "x ÷ 3 = 4", "× 3: x = 12"][k], cap: "multiply to clear a division" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDB6(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label });
    const L1 = () => pick(["c", "d", "h", "k", "m", "n", "s", "t", "w", "y"]);
    const G = {
      "0-green-0": () => { const k = int(2, 5), m = int(1, 4), X = int(1, 6), B = int(1, 9), A = (k + m) * X + B; return { q: `Add ${k}x to both sides of ${A} − ${k}x = ${m === 1 ? "" : m}x + ${B}. You get ${A} = □x + ${B}.`, a: `${k + m}`, parts: [N(k + m, "□")] }; },
      "0-green-1": () => { const k = int(2, 6), X = int(1, 9), B = int(1, 9); return { q: `Solve ${k * X + B} = ${k}x + ${B}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-green-2": () => { const A = int(8, 25), X = int(1, A - 1); return { q: `Solve ${A} − x = ${A - X}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-green-3": () => { const k = int(2, 5), X = -int(1, 6), c = int(1, 15), d = k * X + c; return { q: `Solve ${k}x + ${c} = ${MNB6(d)}.`, a: MNB6(X), parts: [N(X, "x")] }; },
      "0-green-4": () => { const k = int(2, 5), m = int(1, 4), X = int(2, 9); return { q: `Solve ${(k + m) * X} − ${k}x = ${m === 1 ? "" : m}x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-yellow-0": () => { const v = L1(), k = int(2, 6), m = int(1, 5), X = int(1, 8), B = int(1, 12); return { q: `Solve ${(k + m) * X + B} − ${k}${v} = ${m === 1 ? "" : m}${v} + ${B}.`, a: `${X}`, parts: [N(X, v)] }; },
      "0-yellow-1": () => { const k = int(3, 8), m = int(1, 5), X = int(2, 9); return { q: `Solve ${(k + m) * X} − ${k}x = ${m}x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-yellow-2": () => { const k = int(2, 5), X = -int(1, 6), c = int(1, 12), d = c - k * X; return { q: `Solve ${c} − ${k}x = ${d}.`, a: MNB6(X), parts: [N(X, "x")] }; },
      "0-yellow-3": () => { const a = int(3, 6), cc = int(1, a - 1), X = -int(1, 6), b = int(1, 15), d = (a - cc) * X + b; return { q: `Solve ${a}x + ${b} = ${cc === 1 ? "" : cc}x ${d < 0 ? "−" : "+"} ${Math.abs(d)}.`, a: MNB6(X), parts: [N(X, "x")] }; },
      "0-yellow-4": () => { const k = int(2, 7), X = int(2, 9); return { q: `Solve ${(k + 1) * X} − ${k}x = x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-red-0": () => { const k = int(2, 6), J = int(1, 6), A = (k + 1) * J, X = k * J; return { q: `Solve ${k}(${A} − x) = x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-red-1": () => { const b = int(1, 4), d = b + int(1, 3), X = pick([-1, -2, -3, 1, 2, 3, 4]), a = int(1, 12), c = a + (d - b) * X; if (c < 1) return null; return { q: `Solve ${a} − ${b === 1 ? "" : b}x = ${c} − ${d}x.`, a: MNB6(X), parts: [N(X, "x")] }; },
      "0-red-2": () => { const k = int(2, 3), m = k + int(1, 3), X = -int(1, 6), p = int(1, 8), q = k * (X - p) - m * X; return { q: `Solve ${k}(x − ${p}) = ${m}x ${q < 0 ? "−" : "+"} ${Math.abs(q)}.`, a: MNB6(X), parts: [N(X, "x")] }; },
      "0-red-3": () => { const X = 2 * int(1, 5), B = int(1, 9), A = 2 * X - B + 0.5 * X; if (A < 1 || !Number.isInteger(A)) return null; return { q: `Solve ${A} − 0.5x = 2x − ${B}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-red-4": () => { const k = int(2, 6), n = int(2, 12), A = (k + 1) * n, nm = pick(["Amy", "Ben", "Cat", "Dan", "Eve"]); return { q: `${nm} thinks of a number. Taking it away from ${A} gives ${k} times the number. What is the number?`, a: `${n}`, parts: [N(n, "Number")] }; },
      "1-green-0": () => { const k = int(2, 9), Y = int(2, 12); return { q: `Solve x ÷ ${k} = ${Y}.`, a: `${k * Y}`, parts: [N(k * Y, "x")] }; },
      "1-green-1": () => { const k = int(2, 6), Y = int(1, 9), c = int(1, 9); return { q: `Solve x ÷ ${k} + ${c} = ${Y + c}.`, a: `${k * Y}`, parts: [N(k * Y, "x")] }; },
      "1-green-2": () => { const k = int(2, 5), Y = int(2, 9), p = int(1, 8); return { q: `Solve (x + ${p}) ÷ ${k} = ${Y}.`, a: `${k * Y - p}`, parts: [N(k * Y - p, "x")] }; },
      "1-green-3": () => { const k = int(2, 6), Y = int(1, 9), c = int(1, 9); return { q: `Solve x ÷ ${k} − ${c} = ${Y}.`, a: `${k * (Y + c)}`, parts: [N(k * (Y + c), "x")] }; },
      "1-green-4": () => { const k = int(2, 6), c = int(1, 9), T = c + int(1, 9); return { q: `Multiply every term of x ÷ ${k} + ${c} = ${T} by ${k}. You get x + □ = ${k * T}.`, a: `${k * c}`, parts: [N(k * c, "□")] }; },
      "1-yellow-0": () => { const v = L1(), k = int(3, 9), Y = int(2, 12), c = int(2, 15); return { q: `Solve ${v} ÷ ${k} + ${c} = ${Y + c}.`, a: `${k * Y}`, parts: [N(k * Y, v)] }; },
      "1-yellow-1": () => { const k = int(2, 6), Y = int(1, 9), p = int(1, 9); return { q: `Solve (x − ${p}) ÷ ${k} = ${Y}.`, a: `${k * Y + p}`, parts: [N(k * Y + p, "x")] }; },
      "1-yellow-2": () => { const a = int(2, 4), X = int(1, 9), b = int(1, 9), k = int(2, 5), top = a * X + b; if (top % k) return null; return { q: `Solve (${a}x + ${b}) ÷ ${k} = ${top / k}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-3": () => { const k = int(2, 5), Y = int(1, 8), T = int(1, 9), A = T + Y; return { q: `Solve ${A} − x ÷ ${k} = ${T}.`, a: `${k * Y}`, parts: [N(k * Y, "x")] }; },
      "1-yellow-4": () => { const [m, n] = pick([[3, 2], [4, 2], [6, 3], [4, 3], [6, 2]]), c = int(1, 6), X = (c * m * n) / (m - n); return { q: `Solve x ÷ ${m} + ${c} = x ÷ ${n}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-red-0": () => { const a = int(1, 6), b = a + int(1, 5), X = 6 * (b - a); return { q: `Solve x ÷ 2 + ${a} = x ÷ 3 + ${b}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-red-1": () => { const p = int(1, 6), q = int(1, 12), X = 2 * q - 3 * p; if (X < 1) return null; return { q: `Solve (x + ${p}) ÷ 2 = (x + ${q}) ÷ 3.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-red-2": () => { const a = int(2, 4), k = a + int(1, 2), X = int(2, 10), c = int(1, 6), b = k * c - (k - a) * X; if (b < 1) return null; return { q: `Solve (${a}x − ${b}) ÷ ${k} = x − ${c}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-red-3": () => { const [m, n, w1, w2] = pick([[3, 2, "A third", "half"], [4, 2, "A quarter", "half"], [5, 3, "A fifth", "a third"], [4, 3, "A quarter", "a third"]]), c = int(1, 9), X = (c * m * n) / (m - n); if (!Number.isInteger(X)) return null; return { q: `${w1} of a number, plus ${c}, equals ${w2} of the number. Find the number.`, a: `${X}`, parts: [N(X, "Number")] }; },
      "1-red-4": () => { const p = int(2, 4), q = p + int(1, 3), X = q * int(1, 5), c = int(1, 6), T = (p * X) / q - c; if (T < 1) return null; return { q: `Solve ${p}x ÷ ${q} − ${c} = ${T}.`, a: `${X}`, parts: [N(X, "x")] }; },
    };
    let out = null; for (let k = 0; k < 120 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Add the x terms on the right.", look: [/Add/] }, "0-green-1": { how: 0, t: "Take away, then divide.", look: [/Solve/] }, "0-green-2": { how: 1, t: "Add x to both sides.", look: [/− x/] },
    "0-green-3": { how: 2, t: "The answer is negative.", look: [/Solve/] }, "0-green-4": { how: 0, t: "Add the negative x term to both sides.", look: [/Solve/] },
    "0-yellow-0": { how: 0, t: "Add the negative x term to both sides first.", look: [/Solve/] }, "0-yellow-1": { how: 0, t: "Add x's to both sides.", look: [/Solve/] }, "0-yellow-2": { how: 1, t: "Add the x term to both sides; the answer is negative.", look: [/Solve/] },
    "0-yellow-3": { how: 2, t: "Remove the smaller x term; expect a negative answer.", look: [/Solve/] }, "0-yellow-4": { how: 1, t: "Add the x term to both sides.", look: [/Solve/] },
    "0-red-0": { how: 0, t: "Expand the bracket first.", look: [/\(/] }, "0-red-1": { how: 0, t: "Add the bigger negative x term to both sides.", look: [/Solve/] }, "0-red-2": { how: 2, t: "Expand, then remove the smaller x term.", look: [/\(/] },
    "0-red-3": { how: 0, t: "Add 0.5x to both sides.", look: [/0\.5/] }, "0-red-4": { how: 1, t: "Write it as an equation in n.", look: [/number/] },
    "1-green-0": { how: 0, t: "Multiply both sides.", look: [/÷/] }, "1-green-1": { how: 0, t: "Undo the + first.", look: [/÷/] }, "1-green-2": { how: 1, t: "Multiply both sides first.", look: [/\(/] },
    "1-green-3": { how: 0, t: "Undo the − first.", look: [/÷/] }, "1-green-4": { how: 2, t: "Multiply every term.", look: [/Multiply/] },
    "1-yellow-0": { how: 0, t: "Undo the +, then multiply.", look: [/÷/] }, "1-yellow-1": { how: 1, t: "Multiply, then add.", look: [/\(/] }, "1-yellow-2": { how: 1, t: "Multiply, then solve the two-step equation.", look: [/\(/] },
    "1-yellow-3": { how: 0, t: "Add the division to both sides.", look: [/÷/] }, "1-yellow-4": { how: 2, t: "Multiply every term by a number both divisors go into.", look: [/÷/] },
    "1-red-0": { how: 2, t: "Multiply every term by 6.", look: [/÷/] }, "1-red-1": { how: 2, t: "Multiply both sides by 6.", look: [/\(/] }, "1-red-2": { how: 1, t: "Multiply both sides by the divisor.", look: [/\(/] },
    "1-red-3": { how: 2, t: "Write it with ÷, then clear the divisions.", look: [/number/] }, "1-red-4": { how: 0, t: "Undo the − first, then × and ÷.", look: [/÷/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Solving further linear equations", intro: "A new question every time. Pick your level.",
  note: "Easy: a negative x term. Medium: a division. Hard: divisions on both sides.",
  make(level) {
    const R = SEEDB6(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const k = int(2, 6), m = int(1, 4), X = int(1, 9), B = int(1, 12), A = (k + m) * X + B; return { q: `Solve ${A} − ${k}x = ${m === 1 ? "" : m}x + ${B}.`, ans: X, work: `${A} = ${k + m}x + ${B}; ${A - B} = ${k + m}x; x = ${X}.` }; }
    if (level === "medium") { const k = int(2, 7), Y = int(1, 12), c = int(1, 12); return { q: `Solve x ÷ ${k} + ${c} = ${Y + c}.`, ans: k * Y, work: `x ÷ ${k} = ${Y}; x = ${k * Y}.` }; }
    const a = int(1, 8), b = a + int(1, 6), X = 6 * (b - a); return { q: `Solve x ÷ 2 + ${a} = x ÷ 3 + ${b}.`, ans: X, work: `× 6: 3x + ${6 * a} = 2x + ${6 * b}; x = ${X}.` };
  },
});

const GRAPHQ = {};
const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 3 uses this table.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }] };

// ---------- Build it up: clearing a division ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDB6(Math.floor(Math.random() * 1e9)); const k = 2 + Math.floor(R() * 5), Y = 1 + Math.floor(R() * 9), c = 1 + Math.floor(R() * 9); return { k, Y, c, T: Y + c }; };
  const s1 = (M) => ({ kind: "num", ans: M.Y, label: `Take ${M.c} from both sides: x ÷ ${M.k} =`, why: () => `${M.T} − ${M.c}`, hint: "undo the + first" });
  const s2 = (M) => ({ kind: "num", ans: M.k * M.Y, label: `Multiply both sides by ${M.k}: x =`, why: () => `${M.Y} × ${M.k}`, hint: "× undoes ÷" });
  const s3 = (M) => ({ kind: "num", ans: M.T, label: `Check: ${M.k * M.Y} ÷ ${M.k} + ${M.c} =`, why: () => `${M.Y} + ${M.c}`, hint: "it should match the right side" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Solve x ÷ ${M.k} + ${M.c} = ${M.T}.`, spec: TBL(["you see", "undo with"], [["+ " + M.c, "− " + M.c], ["÷ " + M.k, "× " + M.k]]), steps: steps(M) }; } });
  return { 1: { title: "clearing a division", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Undo the +", "New: take away first.", (M) => [s1(M)]), card("Undo the ÷", "New: multiply both sides.", (M) => [s1(M), s2(M)]), card("Check", "New: substitute back.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
