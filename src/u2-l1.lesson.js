// U2-L1 Expressions and equations: lesson-specific interactive code
const SEEDB1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const MNB1 = (v) => (v < 0 ? "−" + -v : String(v));
// a x + b, written the way we write it: 3x + 2, x − 4, −2x + 7, 5x
const EXB1 = (a, b, v = "x") => { const t = a === 0 ? "" : a === 1 ? v : a === -1 ? "−" + v : MNB1(a) + v; if (!b) return t || "0"; if (!t) return MNB1(b); return `${t} ${b > 0 ? "+" : "−"} ${Math.abs(b)}`; };
const BARB1 = (k, x, c, total, xs) => BMOD([["", [...Array(k)].map(() => ({ w: x, t: xs || "x", c: "accent1" })).concat(c ? [{ w: c, t: String(c), c: "accent4" }] : [])]], { top: String(total) });

// ---------- explorer: expression machine ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const STEPS = [
    { k: "sub", t: "Substitute", how: "The expression is 3x + 2. Slide x to 4. Work out the value of 3x + 2 before the machine shows it.", set: { a: 3, b: 2, x: 0, T: null }, ask: [["v", "3x + 2 ="]] },
    { k: "neg", t: "Many values", how: "Keep sliding. An expression has no fixed value. Slide x to −2: what is 3x + 2 now?", set: { a: 3, b: 2, x: 4, T: null }, ask: [["v", "3x + 2 ="]] },
    { k: "eq", t: "An equation", how: "Now 3x + 2 = 20. Slide x until the expression hits the target. That x is the solution.", set: { a: 3, b: 2, x: 0, T: 20 } },
    { k: "back", t: "Think backwards", how: "5x − 4 = 31. The slider is locked. Work backwards: what is x? Type it, then the slider moves to check.", set: { a: 5, b: -4, x: 0, T: 31 }, lock: true, ask: [["v", "x ="]] },
    { k: "coef", t: "Change the rule", how: "This time x stays at 4. Drag the number in front of x until ax + 2 = 26.", set: { a: 1, b: 2, x: 4, T: 26 }, fixX: true },
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div data-expr style="font-size:40px;font-weight:900;text-align:center;margin:2px 0 8px"></div>
      <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;justify-content:center;margin-bottom:6px;font-weight:800">
        <label data-lx style="display:flex;gap:6px;align-items:center;color:#2A7F8E">x <input data-s="x" type="range" min="-6" max="12" step="1" style="width:320px"> <span data-sv="x" style="min-width:2.5em;font-size:22px"></span></label>
        <label data-la style="display:flex;gap:6px;align-items:center;color:#C26A12">number in front of x <input data-s="a" type="range" min="-5" max="10" step="1" style="width:130px"> <span data-sv="a"></span></label>
        <label data-lb style="display:flex;gap:6px;align-items:center;color:#7A4FD0">number added <input data-s="b" type="range" min="-10" max="20" step="1" style="width:130px"> <span data-sv="b"></span></label>
        <label data-lt style="display:flex;gap:6px;align-items:center;color:#B23A48">target <input data-s="T" type="range" min="-20" max="60" step="1" style="width:130px"> <span data-sv="T"></span></label>
        <label data-lh style="display:flex;gap:4px;align-items:center;font-weight:700"><input data-half type="checkbox"> halves</label></div>
      <div data-g style="background:#fff;border-radius:16px;padding:6px;min-height:90px"></div>
      <div data-read style="margin-top:8px;font-size:20px;line-height:1.5"></div><div data-ask style="display:none;margin-top:8px;font-size:20px"></div>
      <div data-trial style="margin-top:8px;font-size:17px;color:#4B5563;line-height:1.6"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:17px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), gEl = q("[data-g]"), S = (n) => q(`[data-s="${n}"]`);
  let a = 3, b = 2, x = 0, T = null, step = 0, done = false, freeMode = false, fb = "", tried = [], half = false;
  const K = () => (freeMode ? "free" : STEPS[step].k), cur = () => (freeMode ? {} : STEPS[step]);
  const val = () => a * x + b, fx = (v) => MNB1(Math.round(v * 100) / 100);
  function line() { // a number line with the value (and the target)
    const lo = -30, hi = 70, W = 640, H = 170, AY = 92, X = (v) => 24 + ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * (W - 48), v = val();
    let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="Number line"><line x1="24" y1="${AY}" x2="${W - 24}" y2="${AY}" stroke="#23264A" stroke-width="3"/>`;
    for (let t = lo; t <= hi; t += 5) s += `<line x1="${X(t)}" y1="${AY - (t % 10 ? 5 : 9)}" x2="${X(t)}" y2="${AY + (t % 10 ? 5 : 9)}" stroke="#23264A" stroke-width="${t % 10 ? 1.5 : 2.5}"/>` + (t % 10 ? "" : `<text x="${X(t)}" y="${AY + 30}" text-anchor="middle" font-size="16" font-weight="700" fill="#23264A">${MNB1(t)}</text>`);
    if (T !== null) s += `<path d="M${X(T)} ${AY + 40} l-9 14 h18 z" fill="#B23A48"/><text x="${X(T)}" y="${AY + 72}" text-anchor="middle" font-size="16" font-weight="900" fill="#B23A48">target ${MNB1(T)}</text><line x1="${X(T)}" y1="${AY - 14}" x2="${X(T)}" y2="${AY + 14}" stroke="#B23A48" stroke-width="4"/>`;
    const hid = !done && (K() === "sub" || K() === "neg" || K() === "back"), lab = hid ? "?" : fx(v), bw = 16 + lab.length * 13, hit = T !== null && v === T;
    s += `<line x1="${X(v)}" y1="${AY - 30}" x2="${X(v)}" y2="${AY}" stroke="${hit ? "#0F6E5C" : "#2A7F8E"}" stroke-width="3"/><circle cx="${X(v)}" cy="${AY}" r="10" fill="${hit ? "#0F6E5C" : "#2A7F8E"}"/>` +
      `<rect x="${X(v) - bw / 2}" y="${AY - 64}" width="${bw}" height="34" rx="10" fill="${hit ? "#0F6E5C" : "#2A7F8E"}"/><text x="${X(v)}" y="${AY - 40}" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">${lab}</text></svg>`;
    return s; }
  function draw() { const kk = K(), hid = !done && (kk === "sub" || kk === "neg");
    q("[data-expr]").innerHTML = tex(`${EXB1(a, b)}${T !== null ? ` = ${MNB1(T)}` : ""}`);
    gEl.innerHTML = line();
    const show = (n, on) => { q(`[data-l${n}]`).style.display = on ? "flex" : "none"; };
    show("x", !cur().lock || done); show("a", freeMode || kk === "coef"); show("b", freeMode); show("t", freeMode); show("h", freeMode);
    S("x").disabled = !!cur().fixX; S("x").step = half ? 0.5 : 1; S("x").value = x; S("a").value = a; S("b").value = b; S("T").value = T === null ? 0 : T;
    q('[data-sv="x"]').textContent = fx(x); q('[data-sv="a"]').textContent = MNB1(a); q('[data-sv="b"]').textContent = MNB1(b); q('[data-sv="T"]').textContent = T === null ? "off" : MNB1(T);
    q("[data-read]").innerHTML = hid ? `x = <b>${fx(x)}</b>` : `When x = <b>${fx(x)}</b>: ${EXB1(a, b)} = ${MNB1(a)} × ${fx(x)} ${b < 0 ? "−" : "+"} ${Math.abs(b)} = <b>${fx(val())}</b>` + (T !== null ? (val() === T ? ' <b style="color:#0F6E5C">✓ hits the target</b>' : val() < T ? " (too small)" : " (too big)") : "");
    q("[data-trial]").innerHTML = tried.length && T !== null ? "<b>Tried:</b> " + tried.slice(-8).map(([tx, tv]) => `<span style="display:inline-block;padding:2px 10px;margin:2px;border-radius:999px;background:${tv === T ? "#D6F5EC" : "#EEF1F6"}">x = ${fx(tx)} → ${fx(tv)}</span>`).join(" ") : ""; }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Set your own expression and target. Find the solution by sliding, then by thinking backwards. Can you make an equation with no whole-number solution? Tick halves to find it." : STEPS[step].how;
    const ask = q("[data-ask]"), want = !freeMode && !done && STEPS[step].ask && ready();
    if (want) { if (ask.dataset.k !== K()) { ask.dataset.k = K(); ask.style.display = ""; ask.innerHTML = STEPS[step].ask.map(([k, l]) => `${l} <input data-a="${k}" type="number" style="width:5em">`).join(" ") + ` <button type="button" data-b="chk">Check</button>`;
      ask.querySelector('[data-b="chk"]').onclick = chk; ask.querySelectorAll("input").forEach((i) => (i.onkeydown = (e) => { if (e.key === "Enter") chk(); })); } }
    else { ask.style.display = "none"; ask.dataset.k = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  function ready() { const kk = K(); if (kk === "sub") return x === 4; if (kk === "neg") return x === -2; if (kk === "back") return true; return false; }
  function check() { if (done || freeMode) { if (freeMode && T !== null && val() === T) fb = `✓ x = <b>${fx(x)}</b> is the solution of ${EXB1(a, b)} = ${MNB1(T)}.`; else if (freeMode) fb = ""; return; } const kk = K();
    if (kk === "sub") fb = x === 4 ? "3 × 4 + 2 = ?" : "Slide x to 4.";
    if (kk === "neg") fb = x === -2 ? "3 × −2 + 2 = ?" : "Slide x to −2.";
    if (kk === "eq") { if (val() === 20) { done = true; fb = "✓ <b>x = 6</b>: 3 × 6 + 2 = 20. It is the only value that works: x = 6 is the <b>solution</b> of the equation."; } else fb = val() < 20 ? "Too small: make x bigger." : "Too big: make x smaller."; }
    if (kk === "back") fb = "What was done to x? Undo it in reverse order.";
    if (kk === "coef") { if (val() === 26) { done = true; fb = "✓ <b>6</b> × 4 + 2 = 26. Changing the number in front of x changes the value too."; } else fb = val() < 26 ? "Too small: a bigger number in front of x." : "Too big."; } }
  function chk() { const v = parseFloat((q('[data-a="v"]') || {}).value), kk = K();
    if (kk === "sub") { if (v === 14) { done = true; fb = "✓ <b>14</b>: 3 × 4 + 2. You substituted 4 for x."; } else fb = v === 34 ? "3x means 3 × x, not 3 then 4." : v === 18 ? "Multiply first: 3 × 4 = 12, then add 2." : "3 × 4 = 12. Then add 2."; }
    if (kk === "neg") { if (v === -4) { done = true; fb = "✓ <b>−4</b>: 3 × −2 + 2 = −6 + 2. Same expression, a different value: an expression has <b>no fixed value</b>."; } else fb = v === 8 ? "3 × −2 is −6, not 6." : "3 × −2 = −6. Then add 2."; }
    if (kk === "back") { if (v === 7) { done = true; x = 7; fb = "✓ <b>x = 7</b>. Add 4: 5x = 35. Divide by 5: x = 7. Check: 5 × 7 − 4 = 31."; } else fb = v === 5.4 ? "4 was subtracted, so add 4 back: 5x = 35." : v === 27 ? "Undo the − 4 first, then divide by 5." : "Add 4 to 31, then divide by 5."; }
    render(); }
  function render() { draw(); panel(); }
  ["x", "a", "b", "T"].forEach((n) => S(n).addEventListener("input", () => { const v = +S(n).value;
    if (n === "x") { x = v; if (T !== null && !tried.some(([tx]) => tx === x)) tried.push([x, val()]); } else if (n === "a") a = v; else if (n === "b") b = v; else T = v;
    if (n !== "x") tried = []; check(); render(); }));
  q("[data-half]").addEventListener("change", (e) => { half = e.target.checked; if (!half) x = Math.round(x); render(); });
  const load = () => { const S0 = STEPS[step]; ({ a, b, x, T } = S0.set); tried = []; done = false; fb = ""; check(); };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((el) => (el.onclick = () => { const k = el.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; T = 23; a = 4; b = 3; x = 0; fb = ""; tried = []; } else load(); }
    if (k === "free") { freeMode = true; T = 23; a = 4; b = 3; x = 0; fb = ""; tried = []; }
    if (k === "guide") { freeMode = false; step = 0; half = false; q("[data-half]").checked = false; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  expression: (t) => { const k = 1 + (Math.floor(t / 0.9) % 4), rows = [1, 2, 3, 4].map((v) => [v, 3 * v + 2]); return { spec: TBL(["x", "3x + 2"], rows.slice(0, k), { hl: [k - 1] }), cap: `x = ${k}: 3x + 2 = ${3 * k + 2}` }; },
  variable: (t) => { const xs = [1, 5, 9, -2], v = xs[Math.floor(t / 1.1) % 4]; return { spec: TBL(["x", "2x + 1"], [[MNB1(v), MNB1(2 * v + 1)]], { hl: [0] }), cap: `x can be any number: here x = ${MNB1(v)}` }; },
  substitute: (t) => { const k = Math.floor(t / 1) % 4, st = ["3x + 2", "3 × 4 + 2", "12 + 2", "14"]; return { spec: TBL(["3x + 2 when x = 4"], st.slice(0, k + 1).map((s) => [s]), { hl: [k] }), cap: ["the expression", "replace x with 4", "multiply first", "the value"][k] }; },
  equation: (t) => { const k = Math.floor(t / 1.2) % 3; return { spec: k === 0 ? BARB1(3, 5, 2, 17) : k === 1 ? BARB1(3, 5, 0, 15) : BARB1(3, 5, 0, 15, "5"), cap: ["3x + 2 = 17", "take away 2: 3x = 15", "share by 3: x = 5"][k] }; },
  solution: (t) => { const k = Math.floor(t / 0.9) % 3, rows = [[3, 11, "✗"], [4, 14, "✗"], [5, 17, "✓"]]; return { spec: TBL(["x", "3x + 2", "= 17?"], rows.slice(0, k + 1), { hl: [k] }), cap: k === 2 ? "x = 5 makes it true: the solution" : `x = ${k + 3}: not 17` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  sub: (t) => { const k = 1 + (Math.floor(t / 0.9) % 5), rows = [1, 2, 3, 4, 5].map((v) => [v, 2 * v + 5]); return { spec: TBL(["x", "2x + 5"], rows.slice(0, k), { hl: [k - 1] }), step: `x = ${k}`, cap: `2 × ${k} + 5 = ${2 * k + 5}` }; },
  solve: (t) => { const k = Math.floor(t / 1.4) % 3; return { spec: k === 0 ? BARB1(3, 5, 2, 17) : k === 1 ? BARB1(3, 5, 0, 15) : BARB1(3, 5, 0, 15, "5"), step: ["the equation", "undo + 2", "undo × 3"][k], cap: ["3x + 2 = 17", "3x = 15", "x = 5"][k] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDB1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label }), YN = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label }), CH = (opts, v, label) => ({ t: "choice", opts, v, label });
    const L1 = () => pick(["c", "d", "h", "k", "m", "n", "s", "t", "w", "y"]);
    const G = {
      "0-green-0": () => { const X = int(2, 9), C = int(2, 12); return { q: `x = ${X}. Work out x + ${C}. (Replace x with ${X}.)`, a: `${X + C}`, parts: [N(X + C, "Answer")] }; },
      "0-green-1": () => { const X = int(2, 9), k = int(2, 9); return { q: `x = ${X}. Work out ${k}x. (${k}x means ${k} × x.)`, a: `${k * X}`, parts: [N(k * X, "Answer")] }; },
      "0-green-2": () => { const X = int(2, 9), k = int(2, 6), C = int(1, 9); return { q: `x = ${X}. Work out ${k}x + ${C}.`, a: `${k * X + C}`, parts: [N(k * X + C, "Answer")] }; },
      "0-green-3": () => { const Y = int(3, 9), k = int(2, 5), C = int(1, k * Y - 1); return { q: `y = ${Y}. Work out ${k}y − ${C}.`, a: `${k * Y - C}`, parts: [N(k * Y - C, "Answer")] }; },
      "0-green-4": () => { const A = int(2, 9), B = int(2, 9), C = int(2, 15); return { q: `m = ${A} and n = ${B}. Work out m + n + ${C}.`, a: `${A + B + C}`, parts: [N(A + B + C, "Answer")] }; },
      "0-yellow-0": () => { const v = L1(), P = int(3, 9), k = int(3, 9), C = int(2, k * P - 1); return { q: `Work out ${k}${v} − ${C} when ${v} = ${P}.`, a: `${k * P - C}`, parts: [N(k * P - C, "Answer")] }; },
      "0-yellow-1": () => { const v = L1(), M = int(4, 12), k = int(2, 6), C = int(1, 9), s = R() < 0.5 ? 1 : -1; if (s < 0 && C >= M) return null; const r = k * (M + s * C); return { q: `Work out ${k}(${v} ${s > 0 ? "+" : "−"} ${C}) when ${v} = ${M}.`, a: `${r}`, parts: [N(r, "Answer")] }; },
      "0-yellow-2": () => { const v = L1(), D = int(2, 6), r = int(2, 9), C = int(3, 20), X = D * r - C; if (X < 1) return null; return { q: `Work out (${v} + ${C}) ÷ ${D} when ${v} = ${X}.`, a: `${r}`, parts: [N(r, "Answer")] }; },
      "0-yellow-3": () => { const A = int(3, 9), B = int(2, 9), k = int(2, 7), j = int(2, 5), r = k * A - j * B; return { q: `Work out ${k}c − ${j}d when c = ${A} and d = ${B}.`, a: MNB1(r), parts: [N(r, "Answer")] }; },
      "0-yellow-4": () => { const v = L1(), n = int(2, 6), k = int(2, 5), C = int(5, 25), r = -k * n + C; return { q: `Work out ${k}${v} + ${C} when ${v} = −${n}.`, a: MNB1(r), parts: [N(r, "Answer")] }; },
      "0-red-0": () => { const n = int(4, 9), a1 = int(2, 4), b1 = int(1, 9), a2 = a1 + int(1, 3), b2 = int(1, 12), e1 = a1 * n + b1, e2 = a2 * n - b2; if (e1 === e2) return null; const E1 = `${a1}n + ${b1}`, E2 = `${a2}n − ${b2}`, big = e2 > e1 ? 1 : 0;
        return { q: `When n = ${n}, which is bigger, ${E1} or ${E2}? By how much?`, a: `${big ? E2 : E1}, by ${Math.abs(e2 - e1)} (${e1} and ${e2})`, parts: [CH([E1, E2], big, "Bigger"), N(Math.abs(e2 - e1), "By")] }; },
      "0-red-1": () => { const F = int(2, 6), r = int(2, 4), M = int(5, 15), c = F + r * M; return { q: `A taxi costs ${F} + ${r}m pounds for a journey of m miles. How much does a ${M}-mile journey cost?`, a: `£${c}`, parts: [N(c, "£")] }; },
      "0-red-2": () => { const l = int(5, 15), w = int(3, 12) + 0.5; return { q: `A rectangle is h cm high and w cm wide. Its perimeter is 2(h + w). Work it out when h = ${l} and w = ${w}.`, a: `${2 * (l + w)} cm`, parts: [N(2 * (l + w), "cm")] }; },
      "0-red-3": () => { const X = int(2, 6), Y = -int(1, 5), k = int(2, 5), r = X * X + k * Y; return { q: `x = ${X} and y = ${MNB1(Y)}. Work out x² + ${k}y.`, a: MNB1(r), parts: [N(r, "Answer")] }; },
      "0-red-4": () => { const k = int(2, 5), X = int(2, 9), C = (k - 1) * X; return { q: `For which whole number x do x + ${C} and ${k}x have the same value?`, a: `${X} (both are ${k * X})`, parts: [N(X, "x")] }; },
      "1-green-0": () => { const k = int(2, 4), X = int(2, 9), C = int(1, 9), T = k * X + C; return { q: `Use the diagram. It shows ${Array(k).fill("x").join(" + ")} + ${C} = ${T}. What do the ${k} x's add up to?`, a: `${k * X}`, parts: [N(k * X, "Total")], graph: BARB1(k, X, C, T) }; },
      "1-green-1": () => { const k = int(2, 4), X = int(2, 9), C = int(1, 9), T = k * X + C; return { q: `Use the diagram. It shows ${Array(k).fill("x").join(" + ")} + ${C} = ${T}. What is x?`, a: `${X}`, parts: [N(X, "x")], graph: BARB1(k, X, C, T) }; },
      "1-green-2": () => { const A = int(3, 15), X = int(4, 25); return { q: `Solve x + ${A} = ${X + A}. (What do you add to ${A} to make ${X + A}?)`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-green-3": () => { const k = int(2, 9), Y = int(2, 9); return { q: `Solve ${k}y = ${k * Y}. (${k} times what is ${k * Y}?)`, a: `${Y}`, parts: [N(Y, "y")] }; },
      "1-green-4": () => { const k = int(2, 5), A = int(2, 9), C = int(1, 9); return { q: `Solve ${k}k + ${C} = ${k * A + C}. (First find ${k}k.)`, a: `${A}`, parts: [N(A, "k")] }; },
      "1-yellow-0": () => { const k = int(3, 9), X = int(2, 9), C = int(2, 15); return { q: `Solve ${k}x + ${C} = ${k * X + C}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-1": () => { const v = L1(), k = int(2, 8), X = int(3, 12), C = int(2, 15); return { q: `Solve ${k}${v} − ${C} = ${k * X - C}.`, a: `${X}`, parts: [N(X, v)] }; },
      "1-yellow-2": () => { const v = L1(), k = int(2, 5), X = int(2, 12), C = int(1, 9), s = R() < 0.6 ? 1 : -1; if (s < 0 && C >= X) return null; return { q: `Solve ${k}(${v} ${s > 0 ? "+" : "−"} ${C}) = ${k * (X + s * C)}.`, a: `${X}`, parts: [N(X, v)] }; },
      "1-yellow-3": () => { const v = L1(), D = int(2, 6), r = int(2, 9), C = int(1, 9); return { q: `Solve ${v} ÷ ${D} + ${C} = ${r + C}.`, a: `${D * r}`, parts: [N(D * r, v)] }; },
      "1-yellow-4": () => { const k = int(3, 9), n = int(3, 12), C = int(2, 15); return { q: `I think of a number, multiply it by ${k} and subtract ${C}. The answer is ${k * n - C}. What is my number?`, a: `${n}`, parts: [N(n, "My number")] }; },
      "1-red-0": () => { const X0 = int(2, 9), A = int(3, 6), Cc = int(1, A - 1), B = int(1, 9), D = (A - Cc) * X0 - B; if (D < 1) return null; const yes = R() < 0.5, X = yes ? X0 : X0 + pick([-1, 1]);
        return { q: `Is x = ${X} the solution of ${A}x − ${B} = ${Cc === 1 ? "" : Cc}x + ${D}? Substitute to check.`, a: yes ? `Yes: both sides are ${A * X - B}` : `No: ${A * X - B} and ${Cc * X + D}`, parts: [YN(yes, "Solution?")] }; },
      "1-red-1": () => { const sq = R() < 0.5, n = sq ? 4 : 3, X = int(3, 15), C = int(1, 9); return { q: `${sq ? "A square" : "An equilateral triangle"} has sides of (x + ${C}) cm. Its perimeter is ${n * (X + C)} cm. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-red-2": () => { const [who, his] = pick([["Sam", "his"], ["Priya", "her"], ["Leo", "his"], ["Ava", "her"]]), k = int(2, 3), s = int(3, 9), C = int(1, 6); return { q: `${who}'s age is ${C} more than ${k === 2 ? "twice" : "three times"} ${his} sister's age. ${who} is ${k * s + C}. How old is ${his} sister?`, a: `${s}`, parts: [N(s, "Sister's age")] }; },
      "1-red-3": () => { const k = int(2, 6), X = int(3, 9), c = int(1, 12); return { q: `The solution of ${k}x + c = ${k * X + c} is x = ${X}. What is c?`, a: `${c}`, parts: [N(c, "c")] }; },
      "1-red-4": () => { const ids = [["x + 5 = 5 + x"], ["2(x + 3) = 2x + 6"], ["3x + x = 4x"], ["x × 4 = 4x"]], one = () => { const k = int(2, 4), X = int(2, 6), C = int(1, 8); return [`${k}x + ${C} = x + ${(k - 1) * X + C}`, X]; };
        if (R() < 0.5) { const [e] = pick(ids), A = int(1, 4), B = int(6, 12); return { q: `Test ${e} with x = ${A} and with x = ${B}. Is it true for every value of x?`, a: "Yes: it is true for any x", parts: [YN(true, "Every x?")] }; }
        const [e, X] = one(), B = X + int(2, 5); return { q: `Test ${e} with x = ${X} and with x = ${B}. Is it true for every value of x?`, a: `No: it is only true when x = ${X}`, parts: [YN(false, "Every x?")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Replace x with its number, then add.", look: [/Replace/] }, "0-green-1": { how: 0, t: "A number next to a letter means multiply.", look: [/means/] }, "0-green-2": { how: 0, t: "Multiply first, then add.", look: [/Work out/] },
    "0-green-3": { how: 0, t: "Multiply first, then subtract.", look: [/Work out/] }, "0-green-4": { how: 2, t: "Put each number in its own place.", look: [/and n/] },
    "0-yellow-0": { how: 0, t: "Number × letter first, then subtract.", look: [/when/] }, "0-yellow-1": { how: 1, t: "Work out the bracket first.", look: [/\(/] }, "0-yellow-2": { how: 1, t: "Work out the bracket, then divide.", look: [/÷/] },
    "0-yellow-3": { how: 2, t: "Work out each product, then subtract.", look: [/and d/] }, "0-yellow-4": { how: 2, t: "A positive times a negative is negative.", look: [/−/] },
    "0-red-0": { how: 0, t: "Substitute into both, then compare.", look: [/bigger/] }, "0-red-1": { how: 0, t: "m is the number of miles.", look: [/miles/] }, "0-red-2": { how: 1, t: "Add h and w first.", look: [/2\(h \+ w\)/] },
    "0-red-3": { how: 2, t: "x² means x × x. Then 4y with a negative y.", look: [/x²/] }, "0-red-4": { how: 0, t: "Try values of x in both expressions.", look: [/same value/] },
    "1-green-0": { how: 1, t: "The whole bar is the total. Take away the number box.", look: [/add up/] }, "1-green-1": { how: 1, t: "Share the x's total equally.", look: [/What is x/] }, "1-green-2": { how: 0, t: "Undo + with −.", look: [/Solve/] },
    "1-green-3": { how: 0, t: "Undo × with ÷.", look: [/Solve/] }, "1-green-4": { how: 1, t: "Undo the + first, then the ×.", look: [/First/] },
    "1-yellow-0": { how: 1, t: "Undo the + first, then divide.", look: [/Solve/] }, "1-yellow-1": { how: 1, t: "Undo the − by adding, then divide.", look: [/Solve/] }, "1-yellow-2": { how: 1, t: "Divide first to undo the bracket's ×.", look: [/\(/] },
    "1-yellow-3": { how: 1, t: "Undo the + first, then multiply to undo ÷.", look: [/÷/] }, "1-yellow-4": { how: 2, t: "Write an equation for the number, then solve it.", look: [/think of/] },
    "1-red-0": { how: 1, t: "Work out both sides with that x. Are they equal?", look: [/Substitute/] }, "1-red-1": { how: 2, t: "All the sides together make the perimeter.", look: [/perimeter/] }, "1-red-2": { how: 2, t: "Call the sister's age s and write an equation.", look: [/more than/] },
    "1-red-3": { how: 1, t: "Put the solution in for x.", look: [/solution/] }, "1-red-4": { how: 1, t: "Work out both sides for each value.", look: [/Test/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Expressions and equations", intro: "A new question every time. Pick your level.",
  note: "Easy: substitute. Medium: solve a two-step equation. Hard: think of a number, with brackets.",
  make(level) {
    const R = SEEDB1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const k = int(2, 9), C = int(1, 15), X = int(2, 12), neg = R() < 0.4; return { q: `Work out ${k}x ${neg ? "−" : "+"} ${C} when x = ${X}.`, ans: neg ? k * X - C : k * X + C, work: `${k} × ${X} = ${k * X}; ${neg ? `${k * X} − ${C}` : `${k * X} + ${C}`}.` }; }
    if (level === "medium") { const k = int(2, 9), X = int(2, 12), C = int(1, 20), neg = R() < 0.5, T = neg ? k * X - C : k * X + C; return { q: `Solve ${k}x ${neg ? "−" : "+"} ${C} = ${MNB1(T)}.`, ans: X, work: `${k}x = ${MNB1(T)} ${neg ? "+" : "−"} ${C} = ${k * X}; x = ${k * X} ÷ ${k} = ${X}.` }; }
    const k = int(2, 6), C = int(1, 9), n = int(C + 1, 15); return { q: `I think of a number, subtract ${C}, then multiply by ${k}. The answer is ${k * (n - C)}. What is my number?`, ans: n, work: `${k}(n − ${C}) = ${k * (n - C)}; n − ${C} = ${n - C}; n = ${n}.` };
  },
});

const GRAPHQ = { "1-green": 0 };
U12ACT(() => Object.fromEntries([["1-green-0", 1], ["1-green-1", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 4 uses this bar model.", items: [{ label: "Bronze 4", spec: L.tiered.bronze[3][3].graph }] };

// ---------- Build it up: a two-step equation ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDB1(Math.floor(Math.random() * 1e9)); const k = 2 + Math.floor(R() * 5), x = 2 + Math.floor(R() * 9), c = 1 + Math.floor(R() * 12); return { k, x, c, T: k * x + c }; };
  const s1 = (M) => ({ kind: "num", ans: M.k * M.x, label: `Take ${M.c} from both sides: ${M.k}x =`, why: () => `${M.T} − ${M.c}`, hint: "undo the + first" });
  const s2 = (M) => ({ kind: "num", ans: M.x, label: "x =", why: () => `${M.k * M.x} ÷ ${M.k}`, hint: `then undo the × ${M.k}` });
  const s3 = (M) => ({ kind: "num", ans: M.T, label: `Check: ${M.k} × your x + ${M.c} =`, why: () => `${M.k} × ${M.x} + ${M.c}`, hint: "substitute it back in" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Solve ${M.k}x + ${M.c} = ${M.T}.`, spec: BARB1(M.k, M.x, M.c, M.T), steps: steps(M) }; } });
  return { 1: { title: "a two-step equation", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Undo the +", "New: take the number away.", (M) => [s1(M)]), card("Undo the ×", "New: divide.", (M) => [s1(M), s2(M)]), card("Check", "New: substitute it back in.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
