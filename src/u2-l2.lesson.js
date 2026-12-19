// U2-L2 Equations and identities: lesson-specific interactive code
const SEEDB2 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const MNB2 = (v) => (v < 0 ? "−" + -v : String(v));
const EXB2 = (a, b, v = "x") => { const t = a === 0 ? "" : a === 1 ? v : a === -1 ? "−" + v : MNB2(a) + v; if (!b) return t || "0"; if (!t) return MNB2(b); return `${t} ${b > 0 ? "+" : "−"} ${Math.abs(b)}`; };
const BRB2 = (k, p, v = "x") => `${k === 1 ? "" : k}(${v} ${p < 0 ? "−" : "+"} ${Math.abs(p)})`;
const BARB2 = (k, x, c, total, xs) => BMOD([["", [...Array(k)].map(() => ({ w: x, t: xs || "x", c: "accent1" })).concat(c ? [{ w: c, t: String(c), c: "accent4" }] : [])]], { top: String(total) });

// ---------- explorer: identity tester ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const E = (s, a, b) => ({ s, a, b });
  const STEPS = [
    { t: "Always equal?", how: "Left: 3(x + 2). Right: 3x + 6. Slide x and test at least three very different values. Then decide.", L: E("3(x + 2)", 3, 6), R: E("3x + 6", 3, 6), x: 1, ans: 0 },
    { t: "Equal once", how: "Left: 2x + 5. Right: 11. Find the value of x that makes them equal, test some others, then decide.", L: E("2x + 5", 2, 5), R: E("11", 0, 11), x: 0, ans: 1 },
    { t: "The trap", how: "Left: 4x + 1. Right: 2x + 9. At x = 4 they are equal. Is that enough? Test other values, then decide.", L: E("4x + 1", 4, 1), R: E("2x + 9", 2, 9), x: 4, ans: 1 },
    { t: "Never equal", how: "Left: 2(x + 1). Right: 2x + 1. Try to make them equal. Then decide.", L: E("2(x + 1)", 2, 2), R: E("2x + 1", 2, 1), x: 0, ans: 2 },
    { t: "Decide without testing", how: "The slider is locked. Left: 5x + 2x − 3. Right: 7x − 3. Simplify the left side in your head, then decide.", L: E("5x + 2x − 3", 7, -3), R: E("7x − 3", 7, -3), x: 0, ans: 0, lock: true },
  ];
  const CH = ["Always equal: identity", "Equal for one value: equation", "Never equal"];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div data-expr style="display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;text-align:center;font-size:34px;font-weight:900;margin:2px 0 8px"></div>
      <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;justify-content:center;margin-bottom:6px;font-weight:800">
        <label data-lx style="display:flex;gap:6px;align-items:center;color:#2A7F8E">x <input data-s="x" type="range" min="-4" max="10" step="1" style="width:320px"> <span data-sv="x" style="min-width:2.5em;font-size:22px"></span></label></div>
      <div data-free style="display:none;flex-wrap:wrap;gap:12px;justify-content:center;margin-bottom:6px;font-weight:800;font-size:15px">
        <label style="color:#2A7F8E">left k(x + p): k <input data-f="k" type="range" min="1" max="6" style="width:90px"> p <input data-f="p" type="range" min="-6" max="6" style="width:90px"></label>
        <label style="color:#C26A12">right ax + b: a <input data-f="a" type="range" min="1" max="6" style="width:90px"> b <input data-f="b" type="range" min="-12" max="24" style="width:110px"></label></div>
      <div data-g style="background:#fff;border-radius:16px;padding:6px"></div>
      <div data-read style="margin-top:8px;font-size:20px;line-height:1.5"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:17px;margin-bottom:8px"></div>
      <div data-ch style="display:flex;flex-direction:column;gap:6px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, done = false, fb = "", x = 1, tested = [], L = STEPS[0].L, R = STEPS[0].R, F = { k: 3, p: 2, a: 3, b: 6 };
  const vL = (v) => L.a * v + L.b, vR = (v) => R.a * v + R.b;
  const kind = () => (L.a === R.a ? (L.b === R.b ? 0 : 2) : 1);
  function graph() { // both sides as lines; tested values as dots; the lines appear once the step is done
    const W = 640, H = 300, x0 = -4, x1 = 10, ys = [x0, x1].flatMap((v) => [vL(v), vR(v)]), y0 = Math.min(-5, ...ys), y1 = Math.max(10, ...ys);
    const X = (v) => 46 + ((v - x0) / (x1 - x0)) * (W - 70), Y = (v) => H - 34 - ((v - y0) / (y1 - y0)) * (H - 56);
    let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="Values of both sides">`;
    for (let t = x0; t <= x1; t++) s += `<line x1="${X(t)}" y1="${Y(y0)}" x2="${X(t)}" y2="${Y(y1)}" stroke="#EEF1F6"/><text x="${X(t)}" y="${H - 12}" text-anchor="middle" font-size="14" font-weight="700" fill="#23264A">${MNB2(t)}</text>`;
    s += `<line x1="${X(x0)}" y1="${Y(0)}" x2="${X(x1)}" y2="${Y(0)}" stroke="#9AA3B2" stroke-width="2"/><line x1="${X(0)}" y1="${Y(y0)}" x2="${X(0)}" y2="${Y(y1)}" stroke="#9AA3B2" stroke-width="2"/>`;
    if (done || freeMode) { s += `<line x1="${X(x0)}" y1="${Y(vR(x0))}" x2="${X(x1)}" y2="${Y(vR(x1))}" stroke="#C26A12" stroke-width="${kind() === 0 ? 10 : 4}" stroke-opacity="${kind() === 0 ? 0.45 : 1}"/><line x1="${X(x0)}" y1="${Y(vL(x0))}" x2="${X(x1)}" y2="${Y(vL(x1))}" stroke="#2A7F8E" stroke-width="4"${kind() === 0 ? ' stroke-dasharray="10 8"' : ""}/>`; }
    tested.forEach((t) => { s += `<circle cx="${X(t)}" cy="${Y(vR(t))}" r="9" fill="#C26A12"/><circle cx="${X(t)}" cy="${Y(vL(t))}" r="6" fill="#2A7F8E" stroke="#fff" stroke-width="2"/>`; });
    if (!cur().lock) s += `<line x1="${X(x)}" y1="${Y(y0)}" x2="${X(x)}" y2="${Y(y1)}" stroke="#23264A" stroke-width="2" stroke-dasharray="4 4"/>`;
    s += `<rect x="54" y="8" width="210" height="28" rx="8" fill="#fff" stroke="#E5E7EB"/><text x="64" y="28" font-size="16" font-weight="900" fill="#2A7F8E">● left side</text><text x="160" y="28" font-size="16" font-weight="900" fill="#C26A12">● right side</text></svg>`;
    return s; }
  const cur = () => (freeMode ? {} : STEPS[step]);
  function draw() {
    const eq = !cur().lock && vL(x) === vR(x);
    q("[data-expr]").innerHTML = `<div style="color:#2A7F8E">${tex(L.s)}</div><div style="font-size:30px">${cur().lock ? "?" : eq ? "=" : "≠"}</div><div style="color:#C26A12">${tex(R.s)}</div>`;
    q("[data-lx]").style.display = cur().lock ? "none" : "flex"; q('[data-s="x"]').value = x; q('[data-sv="x"]').textContent = MNB2(x);
    q("[data-free]").style.display = freeMode ? "flex" : "none";
    q("[data-g]").innerHTML = graph();
    q("[data-read]").innerHTML = cur().lock ? "Simplify the left side. Is it the same expression as the right side?" :
      `When x = <b>${MNB2(x)}</b>: left = <b style="color:#2A7F8E">${MNB2(vL(x))}</b>, right = <b style="color:#C26A12">${MNB2(vR(x))}</b> ${eq ? '<b style="color:#0F6E5C">equal</b>' : "not equal"}` +
      (tested.length ? `<div style="font-size:16px;color:#4B5563">Tested: ${tested.map((t) => `<span style="display:inline-block;padding:1px 9px;margin:2px;border-radius:999px;background:${vL(t) === vR(t) ? "#D6F5EC" : "#EEF1F6"}">x = ${MNB2(t)}</span>`).join("")}</div>` : ""); }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Build your own pair: k(x + p) on the left, ax + b on the right. Make an identity, an equation and a pair that is never equal. What must be true of k, p, a and b each time?" : STEPS[step].how;
    const chEl = q("[data-ch]");
    if (freeMode) chEl.innerHTML = `<div style="font-size:17px;font-weight:800">${["✓ Identity: k(x + p) ≡ ax + b", "Equation: equal for one value of x", "Never equal: same slope, different start"][kind()]}</div>`;
    else chEl.innerHTML = CH.map((c, i) => `<button type="button" data-c="${i}" ${done ? "disabled" : ""} style="text-align:left">${c}</button>`).join("");
    chEl.querySelectorAll("[data-c]").forEach((b0) => (b0.onclick = () => choose(+b0.dataset.c)));
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  const WIN = [
    "✓ <b>Identity</b>: 3(x + 2) ≡ 3x + 6. Expanding the bracket gives 3x + 6, so the two sides are equal for <b>every</b> x. The lines lie on top of each other.",
    "✓ <b>Equation</b>: only x = 3 works, so x = 3 is the <b>solution</b>. The lines cross once.",
    "✓ <b>Equation</b>: x = 4 is the only value that works. One value that works does not make an identity: you must test more than one.",
    "✓ <b>Never equal</b>: 2(x + 1) ≡ 2x + 2, which is always 1 more than 2x + 1. Same slope, different start: the lines never meet.",
    "✓ <b>Identity</b>: 5x + 2x − 3 ≡ 7x − 3. Simplifying shows it with no testing at all.",
  ];
  function choose(c) { const S0 = STEPS[step], need = S0.lock ? 0 : 3;
    if (tested.length < need) { fb = `Test at least ${need} different values first (${tested.length} so far).`; render(); return; }
    if (step === 1 && !tested.includes(3)) { fb = "First find the value of x that makes the two sides equal."; render(); return; }
    if (c === S0.ans) { done = true; fb = WIN[step]; }
    else fb = c === 0 ? (step === 2 ? "They were equal at x = 4, but look at your other tests." : "Look at your tests: were they equal every time?") : c === 1 ? (step === 3 ? "Did you find any x where they are equal?" : "Were they equal for more than one value?") : "Were they ever equal?";
    render(); }
  function render() { draw(); panel(); }
  q('[data-s="x"]').addEventListener("input", (e) => { x = +e.target.value; if (!tested.includes(x)) tested.push(x); if (tested.length > 12) tested.shift(); render(); });
  host.querySelectorAll("[data-f]").forEach((el) => el.addEventListener("input", () => { F[el.dataset.f] = +el.value; setFree(); render(); }));
  function setFree() { L = E(BRB2(F.k, F.p), F.k, F.k * F.p); R = E(EXB2(F.a, F.b), F.a, F.b); tested = []; }
  const load = () => { const S0 = STEPS[step]; L = S0.L; R = S0.R; x = S0.x; tested = S0.lock ? [] : [x]; done = false; fb = ""; };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((el) => (el.onclick = () => { const k = el.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; } else load(); }
    if (k === "free") freeMode = true;
    if (freeMode && k !== "guide") { host.querySelectorAll("[data-f]").forEach((i) => (i.value = F[i.dataset.f])); setFree(); x = 1; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  equation: (t) => { const k = Math.floor(t / 0.9) % 3, rows = [[2, 7, "✗"], [3, 9, "✗"], [4, 11, "✓"]]; return { spec: TBL(["x", "2x + 3", "= 11?"], rows.slice(0, k + 1), { hl: [k] }), cap: k === 2 ? "only x = 4 works" : `x = ${k + 2}: not 11` }; },
  identity: (t) => { const k = 1 + (Math.floor(t / 0.9) % 4), xs = [1, 4, 7, 10], rows = xs.map((v) => [v, 2 * (v + 3), 2 * v + 6]); return { spec: TBL(["x", "2(x + 3)", "2x + 6"], rows.slice(0, k), { hl: [k - 1] }), cap: `x = ${xs[k - 1]}: equal again. 2(x + 3) ≡ 2x + 6` }; },
  solution: (t) => { const k = Math.floor(t / 1.2) % 3; return { spec: k === 0 ? BARB2(4, 3, 1, 13) : k === 1 ? BARB2(4, 3, 0, 12) : BARB2(4, 3, 0, 12, "3"), cap: ["4x + 1 = 13", "take away 1: 4x = 12", "x = 3 is the solution"][k] }; },
  unknown: (t) => { const k = Math.floor(t / 1) % 3, st = ["□ + 7 = 12", "x + 7 = 12", "x = 5"]; return { spec: TBL(["the unknown"], st.slice(0, k + 1).map((s) => [s]), { hl: [k] }), cap: ["a missing number", "a letter for it", "found: 5"][k] }; },
  coefficient: (t) => { const k = Math.floor(t / 0.9) % 4, rows = [["3x", 3], ["5x", 5], ["x", 1], ["−2x", "−2"]]; return { spec: TBL(["term", "coefficient"], rows.slice(0, k + 1), { hl: [k] }), cap: k === 2 ? "x means 1x" : `the number in front of x is ${rows[k][1]}` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  ident: (t) => { const k = 1 + (Math.floor(t / 0.9) % 5), rows = [1, 2, 3, 6, 10].map((v) => [v, 3 * (v + 2), 3 * v + 6]); return { spec: TBL(["x", "3(x + 2)", "3x + 6"], rows.slice(0, k), { hl: [k - 1] }), step: `x = ${rows[k - 1][0]}`, cap: "equal every time: an identity" }; },
  simp: (t) => { const k = Math.floor(t / 1.3) % 4; return { spec: k < 2 ? BARB2(5, 5, 4, 29) : k === 2 ? BARB2(5, 5, 0, 25) : BARB2(5, 5, 0, 25, "5"), step: ["2x + 3x + 4 = 29", "simplify: 5x + 4 = 29", "undo + 4: 5x = 25", "undo × 5: x = 5"][k], cap: ["the equation", "2x + 3x ≡ 5x", "5x = 25", "x = 5"][k] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDB2(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label }), YN = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label }), CH = (opts, v, label) => ({ t: "choice", opts, v, label });
    const EI = (v) => CH(["Equation", "Identity"], v, "Equation or identity?");
    const L1 = () => pick(["c", "d", "h", "k", "m", "n", "s", "t", "w", "y"]);
    const G = {
      "0-green-0": () => { const X = int(2, 9), k = int(2, 5), p = int(1, 6); return { q: `When x = ${X}, work out ${k}x + ${k * p}.`, a: `${k * X + k * p}`, parts: [N(k * X + k * p, "Answer")] }; },
      "0-green-1": () => { const X = int(2, 9), k = int(2, 5), p = int(1, 6); return { q: `When x = ${X}, work out ${k}(x + ${p}).`, a: `${k * (X + p)}`, parts: [N(k * (X + p), "Answer")] }; },
      "0-green-2": () => { const X = int(2, 9), k = int(2, 6), yes = R() < 0.5, T = yes ? k * X : k * X + pick([-k, k]); return { q: `Is ${k}x = ${T} true when x = ${X}?`, a: yes ? "Yes" : `No: ${k} × ${X} = ${k * X}`, parts: [YN(yes, "True?")] }; },
      "0-green-3": () => { const ids = [["x + x + x = 3x"], ["x + x = 2x"], ["4x − x = 3x"], ["x × 5 = 5x"], ["2x + 3x = 5x"]], [e] = pick(ids); return { q: `Is ${e} an equation or an identity?`, a: "Identity", parts: [EI(1)] }; },
      "0-green-4": () => { const k = int(2, 9), X = int(2, 9); return { q: `Is ${k}x = ${k * X} an equation or an identity?`, a: `Equation (x = ${X})`, parts: [EI(0)] }; },
      "0-yellow-0": () => { const k = int(2, 7), p = int(1, 9), id = R() < 0.6, b = id ? k * p : pick([p, k + p, k * p + 1]); if (!id && b === k * p) return null; return { q: `Is ${k}(x + ${p}) = ${k}x + ${b} an equation or an identity?`, a: id ? "Identity" : "Neither: never true", parts: id ? [EI(1)] : [CH(["Equation", "Identity", "Never true"], 2, "Which?")] }; },
      "0-yellow-1": () => { const k = int(2, 6), X = int(2, 9), C = int(1, 12); return { q: `Is ${k}x + ${C} = ${k * X + C} an equation or an identity? If it is an equation, solve it.`, a: `Equation: x = ${X}`, parts: [EI(0), N(X, "x")] }; },
      "0-yellow-2": () => { const k = int(2, 9), p = int(2, 9); return { q: `Complete the identity: ${k}(x + ${p}) ≡ ${k}x + □.`, a: `${k * p}`, parts: [N(k * p, "□")] }; },
      "0-yellow-3": () => { const a = int(4, 12), b = int(1, a - 1), add = R() < 0.5; return { q: `Complete the identity: ${a}x ${add ? "+" : "−"} ${b}x ≡ □x.`, a: `${add ? a + b : a - b}`, parts: [N(add ? a + b : a - b, "□")] }; },
      "0-yellow-4": () => { const k = int(2, 8), p = int(1, 9); return { q: `Complete the identity: □(x + ${p}) ≡ ${k}x + ${k * p}.`, a: `${k}`, parts: [N(k, "□")] }; },
      "0-red-0": () => { const a1 = 1, a2 = 2, X = int(3, 6), b1 = int(2, 8), b2 = X + b1 - 2 * X, T = pick([1, 2, X + 3]); if (b2 < 1 || T === X) return null;
        return { q: `Mo tests x + ${b1} = 2x + ${b2} with x = ${X} and gets ${X + b1} both times. He says it is an identity. Test x = ${T}: what are the two sides? Is he right?`, a: `${T + b1} and ${2 * T + b2}: No, it is an equation`, parts: [N(T + b1, "Left"), N(2 * T + b2, "Right"), YN(false, "Is Mo right?")] }; },
      "0-red-1": () => { const k = int(2, 6), m = int(2, 4), p = int(1, 6); return { q: `Complete the identity: ${k}(${m}x − ${p}) ≡ □x − □.`, a: `${k * m}x − ${k * p}`, parts: [N(k * m, "□x"), N(k * p, "− □")] }; },
      "0-red-2": () => { const m = int(2, 7), k = int(2, 9); return { q: `Find k: ${m}(x + k) ≡ ${m}x + ${m * k}.`, a: `${k}`, parts: [N(k, "k")] }; },
      "0-red-3": () => { const a = int(4, 8), c = int(2, a - 1), X = int(2, 8), b = int(1, 9), d = (a - c) * X + b; return { q: `Which value of x makes ${a}x + ${b} = ${c}x + ${d} true?`, a: `${X} (both sides ${a * X + b})`, parts: [N(X, "x")] }; },
      "0-red-4": () => { const k = int(2, 7), p = int(1, 6); return { q: `k(x + ${p}) ≡ ${k}x + c. Find k and c.`, a: `k = ${k}, c = ${k * p}`, parts: [N(k, "k"), N(k * p, "c")] }; },
      "1-green-0": () => { const k = int(2, 4), X = int(2, 9), C = int(1, 9), T = k * X + C; return { q: `Use the diagram. It shows ${Array(k).fill("x").join(" + ")} + ${C} = ${T}. Solve it.`, a: `${X}`, parts: [N(X, "x")], graph: BARB2(k, X, C, T) }; },
      "1-green-1": () => { const a = int(2, 9), b = int(2, 9); return { q: `Complete: ${a}x + ${b}x ≡ □x.`, a: `${a + b}`, parts: [N(a + b, "□")] }; },
      "1-green-2": () => { const a = int(2, 6), b = int(2, 6), X = int(2, 9); return { q: `Solve ${a}x + ${b}x = ${(a + b) * X}. (First simplify the left side.)`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-green-3": () => { const k = int(2, 9), p = int(2, 9); return { q: `Complete: ${k}(x + ${p}) ≡ ${k}x + □.`, a: `${k * p}`, parts: [N(k * p, "□")] }; },
      "1-green-4": () => { const k = int(2, 5), p = int(1, 8), X = int(1, 9); return { q: `Solve ${k}(x + ${p}) = ${k * (X + p)}. (${k}(x + ${p}) ≡ ${k}x + ${k * p}.)`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-0": () => { const v = L1(), a = int(2, 6), b = int(2, 5), C = int(1, 9), X = int(2, 9); return { q: `Solve ${a}${v} + ${b}${v} − ${C} = ${(a + b) * X - C}.`, a: `${X}`, parts: [N(X, v)] }; },
      "1-yellow-1": () => { const v = L1(), k = int(2, 7), p = int(1, 6), X = int(p + 1, 12); return { q: `Solve ${k}(${v} − ${p}) = ${k * (X - p)}.`, a: `${X}`, parts: [N(X, v)] }; },
      "1-yellow-2": () => { const k = int(2, 4), p = int(1, 6), m = int(1, 3), X = int(2, 8); return { q: `Solve ${k}(x + ${p}) + ${m === 1 ? "" : m}x = ${k * (X + p) + m * X}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-3": () => { const a = int(2, 4), c = a - 1, X = int(2, 9), b = int(1, 9), d = (a - c) * X + b; return { q: `Solve ${a}x + ${b} = ${c === 1 ? "" : c}x + ${d}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-4": () => { const k = 2, p = int(3, 8), m = 3, n = int(2, 9), C = k * (n + p) - m * n; if (C < 1) return null; return { q: `I think of a number, add ${p}, then double it. I get the same as when I multiply my number by 3 and add ${C}. What is my number?`, a: `${n}`, parts: [N(n, "My number")] }; },
      "1-red-0": () => { const a = int(2, 5), p = int(1, 4), b = int(2, 4), r = int(1, 5), X = int(2, 9); return { q: `Solve ${a}(x + ${p}) + ${b}(x + ${r}) = ${a * (X + p) + b * (X + r)}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-red-1": () => { const w = int(2, 6), p = int(2, 9), X = int(2, 9); return { q: `A rectangle is (x + ${p}) cm long and ${w} cm wide. Its area is ${w * (X + p)} cm². Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-red-2": () => { const a = int(5, 9), c = int(2, a - 2), X = int(2, 9), b = int(1, 9), d = (a - c) * X - b; if (d < 1) return null; return { q: `Solve ${a}x − ${b} = ${c}x + ${d}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-red-3": () => { const n = int(5, 40), three = R() < 0.6; return three ? { q: `Three numbers in a row, n, n + 1 and n + 2, add up to ${3 * n + 3}. Find n.`, a: `${n}`, parts: [N(n, "n")] } : { q: `Four numbers in a row, starting with n, add up to ${4 * n + 6}. Find n.`, a: `${n}`, parts: [N(n, "n")] }; },
      "1-red-4": () => { const k = int(2, 4), p = int(1, 5), id = R() < 0.5, m = (k - 1) * p + (id ? 0 : int(1, 3)), L0 = k === 2 ? `(x + ${p})` : `${k - 1}(x + ${p})`;
        return { q: `Is ${L0} + x = ${k}x + ${m} an equation or an identity?`, a: id ? `Identity: both sides are ${k}x + ${m}` : `Neither: the left side is ${k}x + ${(k - 1) * p}, so it is never true`, parts: [CH(["Equation", "Identity", "Never true"], id ? 1 : 2, "Which?")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Multiply first, then add.", look: [/work out/] }, "0-green-1": { how: 0, t: "Work out the bracket first.", look: [/\(/] }, "0-green-2": { how: 0, t: "Substitute, then compare.", look: [/true/] },
    "0-green-3": { how: 1, t: "Simplify the left side. Is it the same as the right?", look: [/identity/] }, "0-green-4": { how: 0, t: "Is it true for every x, or just one?", look: [/identity/] },
    "0-yellow-0": { how: 2, t: "Expand the bracket and compare.", look: [/\(/] }, "0-yellow-1": { how: 0, t: "Try two values of x. Then undo the + and the ×.", look: [/solve/] }, "0-yellow-2": { how: 2, t: "The number outside multiplies both terms.", look: [/≡/] },
    "0-yellow-3": { how: 1, t: "Add or subtract the coefficients.", look: [/≡/] }, "0-yellow-4": { how: 2, t: "What times x gives the x term?", look: [/≡/] },
    "0-red-0": { how: 0, t: "Substitute the new value into both sides.", look: [/Test/] }, "0-red-1": { how: 2, t: "Multiply both terms in the bracket.", look: [/≡/] }, "0-red-2": { how: 2, t: "The number outside times k gives the number term.", look: [/≡/] },
    "0-red-3": { how: 0, t: "Try values until both sides match.", look: [/true/] }, "0-red-4": { how: 2, t: "Match the x terms first, then the numbers.", look: [/≡/] },
    "1-green-0": { how: 0, t: "The whole bar is the total. Take away the number, then share.", look: [/diagram/] }, "1-green-1": { how: 0, t: "Add the coefficients.", look: [/≡/] }, "1-green-2": { how: 0, t: "Collect the x terms, then divide.", look: [/Solve/] },
    "1-green-3": { how: 1, t: "The number outside multiplies both terms.", look: [/≡/] }, "1-green-4": { how: 1, t: "Use the expanded form, then solve.", look: [/Solve/] },
    "1-yellow-0": { how: 0, t: "Collect like terms, then solve.", look: [/Solve/] }, "1-yellow-1": { how: 1, t: "Expand the bracket first.", look: [/\(/] }, "1-yellow-2": { how: 1, t: "Expand, then collect the x terms.", look: [/\(/] },
    "1-yellow-3": { how: 2, t: "Try values: work out both sides.", look: [/Solve/] }, "1-yellow-4": { how: 2, t: "Write each side as an expression in n, then try values.", look: [/think of/] },
    "1-red-0": { how: 1, t: "Expand both brackets, then collect.", look: [/\(/] }, "1-red-1": { how: 1, t: "Area = length × width.", look: [/area/] }, "1-red-2": { how: 2, t: "Try values, or take 3x from both sides.", look: [/Solve/] },
    "1-red-3": { how: 0, t: "Add the expressions and collect like terms.", look: [/add up/] }, "1-red-4": { how: 1, t: "Simplify both sides and compare.", look: [/identity/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Equations and identities", intro: "A new question every time. Pick your level.",
  note: "Easy: complete an identity. Medium: simplify, then solve. Hard: expand two brackets, then solve.",
  make(level) {
    const R = SEEDB2(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const k = int(2, 9), p = int(2, 12); return { q: `Complete the identity: ${k}(x + ${p}) ≡ ${k}x + □.`, ans: k * p, work: `${k} × ${p} = ${k * p}.` }; }
    if (level === "medium") { const a = int(2, 7), b = int(2, 6), C = int(1, 15), X = int(2, 12); return { q: `Solve ${a}x + ${b}x + ${C} = ${(a + b) * X + C}.`, ans: X, work: `${a + b}x + ${C} = ${(a + b) * X + C}; ${a + b}x = ${(a + b) * X}; x = ${X}.` }; }
    const a = int(2, 5), p = int(1, 6), b = int(2, 4), r = int(1, 5), X = int(2, 10), T = a * (X + p) + b * (X - r);
    return { q: `Solve ${a}(x + ${p}) + ${b}(x − ${r}) = ${T}.`, ans: X, work: `${a}x + ${a * p} + ${b}x − ${b * r} = ${T}; ${a + b}x + ${a * p - b * r < 0 ? "(" + MNB2(a * p - b * r) + ")" : a * p - b * r} = ${T}; x = ${X}.` };
  },
});

const GRAPHQ = { "1-green": 0 };
U12ACT(() => Object.fromEntries([["1-green-0", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 4 uses this bar model.", items: [{ label: "Bronze 4", spec: L.tiered.bronze[3][3].graph }] };

// ---------- Build it up: simplify, then solve ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDB2(Math.floor(Math.random() * 1e9)); const a = 2 + Math.floor(R() * 4), b = 2 + Math.floor(R() * 4), x = 2 + Math.floor(R() * 8), c = 1 + Math.floor(R() * 12); return { a, b, k: a + b, x, c, T: (a + b) * x + c }; };
  const s1 = (M) => ({ kind: "num", ans: M.k, label: `Simplify: ${M.a}x + ${M.b}x ≡ □x. □ =`, why: () => `${M.a} + ${M.b}`, hint: "add the coefficients" });
  const s2 = (M) => ({ kind: "num", ans: M.k * M.x, label: `Take ${M.c} from both sides: ${M.k}x =`, why: () => `${M.T} − ${M.c}`, hint: "undo the + next" });
  const s3 = (M) => ({ kind: "num", ans: M.x, label: "x =", why: () => `${M.k * M.x} ÷ ${M.k}`, hint: `then undo the × ${M.k}` });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Solve ${M.a}x + ${M.b}x + ${M.c} = ${M.T}.`, spec: BARB2(M.k, M.x, M.c, M.T), steps: steps(M) }; } });
  return { 1: { title: "simplify, then solve", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Simplify", "New: collect the x terms.", (M) => [s1(M)]), card("Undo the +", "New: take the number away.", (M) => [s1(M), s2(M)]), card("Undo the ×", "New: divide.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
