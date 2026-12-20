// U2-L3 Perimeter equations: lesson-specific interactive code
const SEEDB3 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const MNB3 = (v) => (v < 0 ? "−" + -v : String(v));
const EXB3 = (a, b, v = "x") => { const t = a === 0 ? "" : a === 1 ? v : MNB3(a) + v; if (!b) return t || "0"; if (!t) return MNB3(b); return `${t} ${b > 0 ? "+" : "−"} ${Math.abs(b)}`; };
const BARB3 = (k, x, c, total, xs) => BMOD([["", [...Array(k)].map(() => ({ w: x, t: xs || "x", c: "accent1" })).concat(c ? [{ w: c, t: String(c), c: "accent4" }] : [])]], { top: String(total) });
const RECT3 = (Lt, Wt) => ({ poly: { pts: [[0, 0], [6, 0], [6, 3.2], [0, 3.2]], sides: [{ i: 0, t: Lt }, { i: 1, t: Wt }, { i: 2, t: Lt }, { i: 3, t: Wt }] } });
const ISOS3 = (sT, bT) => ({ poly: { pts: [[0, 0], [5, 0], [2.5, 4.2]], sides: [{ i: 0, t: bT }, { i: 1, t: sT }, { i: 2, t: sT }] } });

// ---------- explorer: balancing scales ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const STEPS = [
    { t: "Balance it", how: "3x + 5 = 26. Choose a number and an operation for BOTH sides. Get x on its own.", a: 3, b: 5, c: 26 },
    { t: "One side only", how: "4x + 9 = 41. First take 9 from the LEFT side only and watch the scales. Then undo it and solve properly.", a: 4, b: 9, c: 41, needOne: true },
    { t: "Undo a subtraction", how: "5x − 8 = 27. The − 8 needs undoing. Which operation does that?", a: 5, b: -8, c: 27 },
    { t: "Divide first", how: "6x + 12 = 54. Every term divides by 6. Solve it with division as your FIRST move.", a: 6, b: 12, c: 54, divFirst: true },
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div data-eq style="text-align:center;font-size:40px;font-weight:900;margin:0 0 4px"></div>
      <div data-g style="background:#fff;border-radius:16px;padding:4px"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:center;margin-top:8px;font-size:18px;font-weight:800">
        <label>number <input data-n type="number" value="5" style="width:80px;font-size:22px;font-weight:800;padding:4px 8px"></label>
        <button type="button" data-op="sub">− from both</button><button type="button" data-op="add">+ to both</button><button type="button" data-op="div">÷ both</button><button type="button" data-op="left">− from the left only</button><button type="button" data-op="undo">Undo</button></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:17px;margin-bottom:8px"></div>
      <div data-log style="font-size:19px;line-height:1.55;background:#F6F8FB;border-radius:12px;padding:8px 12px;min-height:6em"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:3em;margin-top:6px"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="new">New equation</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, S = null, hist = [], log = [], fb = "", done = false, tilt = 0, usedOne = false;
  const X = () => (S.c - S.b) / S.a;
  const eqs = (s) => `${EXB3(s.a, s.b)} = ${MNB3(s.c)}`;
  function load(e) { S = { a: e.a, b: e.b, c: e.c }; hist = []; log = [eqs(S)]; fb = ""; done = false; tilt = 0; usedOne = false; }
  function scales() {
    const W = 640, H = 300, cx = W / 2, by = 120, ang = tilt * 9, r = (ang * Math.PI) / 180, arm = 230;
    const L = [cx - arm * Math.cos(r), by - arm * Math.sin(r)], R = [cx + arm * Math.cos(r), by + arm * Math.sin(r)];
    let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="Balance scales">`;
    s += `<polygon points="${cx - 34},${H - 14} ${cx + 34},${H - 14} ${cx},${by + 6}" fill="#23264A"/><line x1="${L[0]}" y1="${L[1]}" x2="${R[0]}" y2="${R[1]}" stroke="#23264A" stroke-width="8" stroke-linecap="round"/>`;
    const pan = (P, inner, wd) => `<line x1="${P[0]}" y1="${P[1]}" x2="${P[0] - wd / 2}" y2="${P[1] + 70}" stroke="#9AA3B2" stroke-width="2"/><line x1="${P[0]}" y1="${P[1]}" x2="${P[0] + wd / 2}" y2="${P[1] + 70}" stroke="#9AA3B2" stroke-width="2"/><rect x="${P[0] - wd / 2 - 8}" y="${P[1] + 70}" width="${wd + 16}" height="8" rx="4" fill="#23264A"/>` + inner(P[0] - wd / 2, P[1] + 70);
    const n = S.a, bw = Math.min(44, 190 / Math.max(1, n + (S.b ? 1.6 : 0))), bh = 44;
    const leftW = n * (bw + 4) + (S.b ? 64 : 0);
    s += pan(L, (x0, y0) => { let g = "", x = x0; for (let i = 0; i < n; i++) { g += `<rect x="${x}" y="${y0 - bh}" width="${bw}" height="${bh}" rx="6" fill="#2A7F8E"/><text x="${x + bw / 2}" y="${y0 - bh / 2 + 7}" text-anchor="middle" font-size="20" font-weight="900" fill="#fff" font-style="italic">x</text>`; x += bw + 4; }
      if (S.b) g += `<rect x="${x}" y="${y0 - bh}" width="60" height="${bh}" rx="6" fill="${S.b > 0 ? "#E8A33D" : "#fff"}" stroke="#C0392B" stroke-width="${S.b > 0 ? 0 : 3}" stroke-dasharray="${S.b > 0 ? "" : "6 4"}"/><text x="${x + 30}" y="${y0 - bh / 2 + 8}" text-anchor="middle" font-size="22" font-weight="900" fill="${S.b > 0 ? "#23264A" : "#C0392B"}">${S.b > 0 ? S.b : MNB3(S.b)}</text>`; return g; }, Math.max(leftW, 60));
    s += pan(R, (x0, y0) => `<rect x="${x0}" y="${y0 - bh}" width="90" height="${bh}" rx="6" fill="#E8A33D"/><text x="${x0 + 45}" y="${y0 - bh / 2 + 8}" text-anchor="middle" font-size="24" font-weight="900" fill="#23264A">${MNB3(S.c)}</text>`, 90);
    s += `<text x="${cx}" y="34" text-anchor="middle" font-size="20" font-weight="900" fill="${tilt ? "#C0392B" : "#0F6E5C"}">${tilt ? "NOT balanced: the two sides are no longer equal" : "balanced"}</text></svg>`;
    return s; }
  const cur = () => (freeMode ? {} : STEPS[step]);
  function render() {
    q("[data-eq]").innerHTML = tilt ? `<span style="color:#C0392B">${tex(EXB3(S.a, S.b))} ≠ ${tex(MNB3(S.c))}</span>` : tex(eqs(S));
    q("[data-g]").innerHTML = scales();
    q("[data-log]").innerHTML = log.map((l, i) => `<div style="${i === log.length - 1 ? "font-weight:900" : "color:#4B5563"}">${tex(l)}</div>`).join("");
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Solve each new equation in as few moves as you can. Can you always do it in two?" : STEPS[step].how;
    q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : "";
    q('[data-b="new"]').style.display = freeMode ? "" : "none"; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  function op(kind) {
    const n = Math.round(+q("[data-n]").value);
    if (kind === "undo") { if (!hist.length) return; const h = hist.pop(); S = h.S; tilt = h.tilt; log.pop(); fb = tilt ? "" : "Undone. The scales are level again."; render(); return; }
    if (done) return;
    if (tilt) { fb = "The scales are tipped. Press Undo first."; render(); return; }
    if (!n || n < 0) { fb = "Type a positive whole number first."; render(); return; }
    const before = { S: { ...S }, tilt, kind };
    if (kind === "left") { hist.push(before); usedOne = true; S = { ...S, b: S.b - n }; tilt = 1; log.push(`${EXB3(S.a, S.b)} ≠ ${MNB3(S.c)}`);
      fb = `You took ${n} from the left only. The left side is now ${n} less than the right, so it is not an equation any more. Press Undo.`; render(); return; }
    if (cur().needOne && !usedOne) { fb = "First try taking 9 from the left side only."; render(); return; }
    if (kind === "div") { if (S.a % n || S.b % n || S.c % n) { fb = `Not every term divides by ${n} exactly. Undo the + or − first, or choose another number.`; render(); return; }
      hist.push(before); S = { a: S.a / n, b: S.b / n, c: S.c / n }; log.push(`÷ ${n}: ${eqs(S)}`); }
    else { const d = kind === "sub" ? -n : n; hist.push(before); S = { ...S, b: S.b + d, c: S.c + d }; log.push(`${kind === "sub" ? "−" : "+"} ${n} from both: ${eqs(S)}`.replace("+ " + n + " from both", "+ " + n + " to both")); }
    const firstOp = hist.length ? hist[0].kind : null, moves = hist.length;
    if (S.a === 1 && S.b === 0) {
      if (cur().divFirst && firstOp !== "div") { fb = `x = ${S.c} ✓, but your first move wasn't a division. Press Undo until you're back at the start, then divide by 6 first.`; render(); return; }
      done = true; fb = `✓ <b>x = ${MNB3(S.c)}</b> in ${moves} move${moves === 1 ? "" : "s"}. ` + (freeMode ? "Press New equation." : ["Subtract first, then divide: the scales stayed level the whole way.", "Doing something to one side only breaks the balance. Both sides, every time.", "Adding 8 undoes the − 8. The inverse of − is +.", "Dividing first gave x + 2 = 9. Both orders work when every term divides exactly."][step]);
    } else fb = moves > 3 ? "Still balanced. Look for the shortest route: undo the + or − first, then divide." : "Still balanced. Keep going.";
    render(); }
  host.querySelectorAll("[data-op]").forEach((b0) => (b0.onclick = () => op(b0.dataset.op)));
  const rnd = () => { const R = Math.random, a = 2 + Math.floor(R() * 8), x = 1 + Math.floor(R() * 12), b = (R() < 0.6 ? 1 : -1) * (1 + Math.floor(R() * 15)); return { a, b, c: a * x + b }; };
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
  balance: (t) => { const k = Math.floor(t / 1.1) % 3, st = ["3x + 5 = 26", "−5 both sides: 3x = 21", "÷3 both sides: x = 7"]; return { spec: TBL(["both sides stay equal"], st.slice(0, k + 1).map((s) => [s]), { hl: [k] }), cap: ["balanced", "still balanced", "still balanced: x = 7"][k] }; },
  "inverse operation": (t) => { const k = Math.floor(t / 0.9) % 4, rows = [["+ 5", "− 5"], ["− 8", "+ 8"], ["× 3", "÷ 3"], ["÷ 4", "× 4"]]; return { spec: TBL(["operation", "undone by"], rows.slice(0, k + 1), { hl: [k] }), cap: `${rows[k][1]} undoes ${rows[k][0]}` }; },
  perimeter: (t) => { const k = Math.floor(t / 0.8) % 5, sd = [{ i: 0, t: "x + 4" }, { i: 1, t: "x" }, { i: 2, t: "x + 4" }, { i: 3, t: "x" }]; return { spec: { poly: { pts: [[0, 0], [6, 0], [6, 3.2], [0, 3.2]], sides: sd.slice(0, Math.min(k + 1, 4)) } }, cap: k < 4 ? ["x + 4", "+ x", "+ x + 4", "+ x"][k] : "perimeter = 4x + 8" }; },
  "bar model": (t) => { const k = 1 + (Math.floor(t / 0.8) % 4); return { spec: BARB3(k, 6, 5, 6 * k + 5), cap: `${k === 1 ? "" : k}x + 5 = ${6 * k + 5}` }; },
  solution: (t) => { const k = Math.floor(t / 1.2) % 3; return { spec: k === 0 ? BARB3(3, 7, 5, 26) : k === 1 ? BARB3(3, 7, 0, 21) : BARB3(3, 7, 0, 21, "7"), cap: ["3x + 5 = 26", "3x = 21", "x = 7 is the solution"][k] }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  bal: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: k === 0 ? BARB3(3, 7, 5, 26) : k === 1 ? BARB3(3, 7, 0, 21) : BARB3(3, 7, 0, 21, "7"), step: ["3x + 5 = 26", "− 5 from both: 3x = 21", "÷ 3 both: x = 7"][k], cap: "do the same to both sides" }; },
  per: (t) => { const k = Math.floor(t / 1.3) % 4; return { spec: RECT3("x + 4", "x"), step: ["perimeter 36 cm", "x + 4 + x + x + 4 + x = 36", "4x + 8 = 36", "4x = 28, so x = 7"][k], cap: "add the sides, then balance" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDB3(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label });
    const L1 = () => pick(["c", "d", "h", "k", "m", "n", "s", "t", "w", "y"]);
    const POLY = [[5, "regular pentagon"], [6, "regular hexagon"], [8, "regular octagon"], [4, "square"], [3, "equilateral triangle"]];
    const G = {
      "0-green-0": () => { const k = int(2, 4), X = int(2, 9), c = int(1, 9), T = k * X + c; return { q: `Use the diagram. It shows ${k}x + ${c} = ${T}. Take ${c} from both sides: ${k}x = □.`, a: `${k * X}`, parts: [N(k * X, "□")], graph: BARB3(k, X, c, T) }; },
      "0-green-1": () => { const k = int(2, 9), X = int(2, 12); return { q: `${k}x = ${k * X}. Divide both sides by ${k}: what is x?`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-green-2": () => { const c = int(3, 25), X = int(2, 30); return { q: `Solve x + ${c} = ${X + c} by taking ${c} from both sides.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-green-3": () => { const k = int(2, 9), X = int(2, 12); return { q: `Solve ${k}x = ${k * X} by dividing both sides by ${k}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-green-4": () => { const k = int(2, 3), X = int(2, 9), c = int(1, 9); return { q: `Solve ${k}x + ${c} = ${k * X + c}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-yellow-0": () => { const v = L1(), k = int(3, 9), X = int(2, 12), c = int(2, 15); return { q: `Solve ${k}${v} + ${c} = ${k * X + c}.`, a: `${X}`, parts: [N(X, v)] }; },
      "0-yellow-1": () => { const v = L1(), k = int(2, 9), X = int(2, 12), c = int(2, 15); if (k * X - c < 1) return null; return { q: `Solve ${k}${v} − ${c} = ${k * X - c}.`, a: `${X}`, parts: [N(X, v)] }; },
      "0-yellow-2": () => { const k = int(2, 9), X = int(2, 15), c = int(2, 15); return { q: `Solve ${c} + ${k}x = ${k * X + c}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-yellow-3": () => { const k = int(6, 12), X = int(3, 12), c = int(10, 30); if (k * X - c < 1) return null; return { q: `Solve ${k}x − ${c} = ${k * X - c}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-yellow-4": () => { const k = int(2, 5), X = int(3, 15), c = int(2, 15), w = ["", "", "two", "three", "four", "five"][k]; return { q: `A bar model shows ${w} x's and a ${c}, making ${k * X + c} altogether. Write and solve the equation.`, a: `${k}x + ${c} = ${k * X + c}, x = ${X}`, parts: [N(X, "x")] }; },
      "0-red-0": () => { const k = int(2, 6), X = int(2, 9), c = int(1, 9) + 0.5; return { q: `Solve ${k}x + ${c} = ${k * X + c}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-red-1": () => { const k = int(2, 6), p = int(1, 9), X = int(2, 12); return { q: `Solve ${k}(x + ${p}) = ${k * (X + p)} by dividing both sides by ${k} first.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-red-2": () => { const k = int(3, 9), X = int(2, 12), c = int(2, 15); if (k * X - c < 1) return null; return { q: `Solve ${k * X - c} = ${k}x − ${c}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-red-3": () => { const k = int(2, 6), Y = int(2, 9), c = int(1, 9); return { q: `Solve x ÷ ${k} + ${c} = ${Y + c}.`, a: `${k * Y}`, parts: [N(k * Y, "x")] }; },
      "0-red-4": () => { const k = int(2, 7), X = -int(1, 6), c = int(-k * X + 1, -k * X + 15); return { q: `Solve ${k}x + ${c} = ${k * X + c}.`, a: MNB3(X), parts: [N(X, "x")] }; },
      "1-green-0": () => { const p = int(1, 9), f = pick([["x + " + p, "x", 4], ["x + " + p, "2x", 6], ["2x + " + p, "x", 6]]); return { q: `Use the diagram. The rectangle is (${f[0]}) by ${f[1]}. Simplify its perimeter: □x + ${2 * p}.`, a: `${f[2]}`, parts: [N(f[2], "□")], graph: RECT3(f[0], f[1]) }; },
      "1-green-1": () => { const p = int(1, 9), X = int(2, 12); return { q: `A rectangle's perimeter gives 4x + ${2 * p} = ${4 * X + 2 * p}. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-green-2": () => { const [n, nm] = pick(POLY), X = int(2, 15); return { q: `A ${nm} has sides of x cm. Its perimeter is ${n * X} cm. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-green-3": () => { const p = int(1, 9), X = int(2, 12); return { q: `An equilateral triangle has sides of (x + ${p}) cm. Its perimeter is ${3 * (X + p)} cm. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-green-4": () => { const k = pick([2, 3]), w = int(2, 9), X = int(2, 10); return { q: `A rectangle is ${k}x cm long and ${w} cm wide. Its perimeter is ${2 * (k * X + w)} cm. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-0": () => { const p = int(1, 12), X = int(2, 12); return { q: `A rectangle is (x + ${p}) cm long and x cm wide. Its perimeter is ${4 * X + 2 * p} cm. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-1": () => { const p = int(1, 9), X = int(2, 12); return { q: `An isosceles triangle has two sides of (x + ${p}) cm and a base of x cm. Its perimeter is ${3 * X + 2 * p} cm. Find x.`, a: `${X}`, parts: [N(X, "x")], graph: ISOS3(`x + ${p}`, "x") }; },
      "1-yellow-2": () => { const k = int(2, 4), p = int(1, 5), X = int(2, 9); if (k * X - p < 1) return null; return { q: `A square has sides of (${k}x − ${p}) cm. Its perimeter is ${4 * (k * X - p)} cm. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-3": () => { const [n, nm] = pick(POLY.slice(0, 3)), k = int(2, 3), p = int(1, 7), X = int(2, 9); return { q: `A ${nm} has sides of (${k}x + ${p}) cm. Its perimeter is ${n * (k * X + p)} cm. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-4": () => { const p = int(1, 5), r = int(1, 5), X = int(2, 9); return { q: `A rectangle is (2x + ${p}) cm long and (x + ${r}) cm wide. Its perimeter is ${6 * X + 2 * p + 2 * r} cm. Find x, then the length.`, a: `x = ${X}, length ${2 * X + p} cm`, parts: [N(X, "x"), N(2 * X + p, "Length (cm)")] }; },
      "1-red-0": () => { const m = pick([2, 3]), p = int(1, 6), W = int(2, 12), wd = m === 2 ? "twice" : "three times"; return { q: `A rectangle's length is ${p} cm more than ${wd} its width, w cm. Its perimeter is ${2 * (m * W + p) + 2 * W} cm. Find w.`, a: `${W}`, parts: [N(W, "w")] }; },
      "1-red-1": () => { const p = int(1, 6), r = int(1, 5), X = int(r + 1, 12), sides = [X, X + p, 2 * X - r]; return { q: `A triangle has sides of x cm, (x + ${p}) cm and (2x − ${r}) cm. Its perimeter is ${4 * X + p - r} cm. Find x, then the longest side.`, a: `x = ${X}, longest side ${Math.max(...sides)} cm`, parts: [N(X, "x"), N(Math.max(...sides), "Longest side (cm)")] }; },
      "1-red-2": () => { const p = int(1, 6), w = int(2, 6), X = int(1, 9), P = 2 * (X + p) + 2 * w; if (P % 4) return null; return { q: `A rectangle (x + ${p}) cm by ${w} cm has the same perimeter as a square with ${P / 4} cm sides. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-red-3": () => { const k = int(2, 4), p = int(1, 6), X = int(2, 9); return { q: `A regular pentagon has a perimeter of (${5 * k}x + ${5 * p}) cm. One side is ${k * X + p} cm. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-red-4": () => { const p = int(1, 6), r = int(1, 4), X = int(r + 1, 10); return { q: `A rectangle is (x + ${p}) cm by (x − ${r}) cm. Its perimeter is ${4 * X + 2 * p - 2 * r} cm. Find x, then its area.`, a: `x = ${X}, area ${(X + p) * (X - r)} cm²`, parts: [N(X, "x"), N((X + p) * (X - r), "Area (cm²)")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Take the number block away from both sides.", look: [/diagram/] }, "0-green-1": { how: 0, t: "Divide both sides by the coefficient.", look: [/Divide/] }, "0-green-2": { how: 0, t: "Take the number from both sides.", look: [/taking/] },
    "0-green-3": { how: 0, t: "Divide both sides.", look: [/dividing/] }, "0-green-4": { how: 0, t: "Take away first, then divide.", look: [/Solve/] },
    "0-yellow-0": { how: 0, t: "Take away the number from both sides, then divide.", look: [/Solve/] }, "0-yellow-1": { how: 1, t: "Add to both sides to undo the −.", look: [/−/] }, "0-yellow-2": { how: 0, t: "The number in front comes off first.", look: [/Solve/] },
    "0-yellow-3": { how: 1, t: "Add to both sides, then divide.", look: [/−/] }, "0-yellow-4": { how: 2, t: "Write it as kx + c = total.", look: [/bar model/] },
    "0-red-0": { how: 0, t: "Take the decimal away from both sides.", look: [/\./] }, "0-red-1": { how: 0, t: "Divide both sides first: the bracket stays.", look: [/dividing/] }, "0-red-2": { how: 1, t: "The equation can be read the other way round.", look: [/Solve/] },
    "0-red-3": { how: 0, t: "Take away first, then multiply both sides.", look: [/÷/] }, "0-red-4": { how: 0, t: "Take away the number. The answer can be negative.", look: [/Solve/] },
    "1-green-0": { how: 0, t: "Add all four sides and collect the x terms.", look: [/diagram/] }, "1-green-1": { how: 0, t: "Balance: take away, then divide.", look: [/Find/] }, "1-green-2": { how: 2, t: "All sides are equal: divide the perimeter.", look: [/perimeter/] },
    "1-green-3": { how: 2, t: "One side is a third of the perimeter.", look: [/perimeter/] }, "1-green-4": { how: 0, t: "Two lengths and two widths.", look: [/perimeter/] },
    "1-yellow-0": { how: 0, t: "Add the four sides, then balance.", look: [/perimeter/] }, "1-yellow-1": { how: 1, t: "Add the three sides, then balance.", look: [/perimeter/] }, "1-yellow-2": { how: 2, t: "Divide by 4 first.", look: [/perimeter/] },
    "1-yellow-3": { how: 2, t: "Divide by the number of sides first.", look: [/perimeter/] }, "1-yellow-4": { how: 0, t: "Two lengths and two widths, then substitute back.", look: [/perimeter/] },
    "1-red-0": { how: 0, t: "Write the length in terms of w first.", look: [/width/] }, "1-red-1": { how: 1, t: "Add the sides, solve, then work out each side.", look: [/perimeter/] }, "1-red-2": { how: 0, t: "Work out the square's perimeter first.", look: [/square/] },
    "1-red-3": { how: 2, t: "One side is the perimeter divided by 5.", look: [/pentagon/] }, "1-red-4": { how: 0, t: "Find x, then multiply the two sides.", look: [/area/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Perimeter equations", intro: "A new question every time. Pick your level.",
  note: "Easy: solve by balancing. Medium: a rectangle's perimeter. Hard: two expressions for the sides.",
  make(level) {
    const R = SEEDB3(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const k = int(2, 9), X = int(2, 12), c = int(2, 20); return { q: `Solve ${k}x + ${c} = ${k * X + c}.`, ans: X, work: `${k}x = ${k * X}; x = ${X}.` }; }
    if (level === "medium") { const p = int(1, 12), X = int(2, 15); return { q: `A rectangle is (x + ${p}) cm long and x cm wide. Its perimeter is ${4 * X + 2 * p} cm. Find x.`, ans: X, work: `4x + ${2 * p} = ${4 * X + 2 * p}; 4x = ${4 * X}; x = ${X}.` }; }
    const a = int(2, 4), p = int(1, 6), b = int(1, 3), r = int(1, 6), X = int(2, 10), P = 2 * (a * X + p) + 2 * (b * X + r);
    return { q: `A rectangle is (${a}x + ${p}) cm long and (${b === 1 ? "" : b}x + ${r}) cm wide. Its perimeter is ${P} cm. Find x.`, ans: X, work: `${2 * (a + b)}x + ${2 * (p + r)} = ${P}; ${2 * (a + b)}x = ${P - 2 * (p + r)}; x = ${X}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["1-green-0", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 3 uses this bar model.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }] };

// ---------- Build it up: perimeter to solution ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDB3(Math.floor(Math.random() * 1e9)); const p = 1 + Math.floor(R() * 9), x = 2 + Math.floor(R() * 10); return { p, x, P: 4 * x + 2 * p }; };
  const s1 = (M) => ({ kind: "num", ans: 4, label: `Perimeter: x + ${M.p} + x + x + ${M.p} + x ≡ □x + ${2 * M.p}. □ =`, why: () => "four x's", hint: "count the x's" });
  const s2 = (M) => ({ kind: "num", ans: 4 * M.x, label: `Take ${2 * M.p} from both sides: 4x =`, why: () => `${M.P} − ${2 * M.p}`, hint: "undo the + first" });
  const s3 = (M) => ({ kind: "num", ans: M.x, label: "x =", why: () => `${4 * M.x} ÷ 4`, hint: "then divide by 4" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A rectangle is (x + ${M.p}) cm by x cm. Its perimeter is ${M.P} cm. Find x.`, spec: RECT3(`x + ${M.p}`, "x"), steps: steps(M) }; } });
  return { 1: { title: "perimeter to solution", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Add the sides", "New: write the perimeter.", (M) => [s1(M)]), card("Undo the +", "New: take away from both sides.", (M) => [s1(M), s2(M)]), card("Undo the ×", "New: divide both sides.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
