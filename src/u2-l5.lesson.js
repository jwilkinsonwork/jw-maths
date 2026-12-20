// U2-L5 Equating linear expressions: lesson-specific interactive code
const SEEDB5 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const MNB5 = (v) => (v < 0 ? "−" + -v : String(v));
const EXB5 = (a, b, v = "x") => { const t = a === 0 ? "" : a === 1 ? v : MNB5(a) + v; if (!b) return t || "0"; if (!t) return MNB5(b); return `${t} ${b > 0 ? "+" : "−"} ${Math.abs(b)}`; };
// two equal bars for ax + b = cx + d, drawn to scale with x = X (positive constants only)
const TWO5 = (a, b, c, d, X) => BMOD([[EXB5(a, b), [...Array(a)].map(() => ({ w: X, t: "x", c: "accent1" })).concat(b > 0 ? [{ w: b, t: String(b), c: "accent4" }] : [])],
  [EXB5(c, d), [...Array(c)].map(() => ({ w: X, t: "x", c: "accent1" })).concat(d > 0 ? [{ w: d, t: String(d), c: "accent4" }] : [])]]);
const RECT5 = (top, bottom, side) => ({ poly: { pts: [[0, 0], [6, 0], [6, 3.2], [0, 3.2]], sides: [{ i: 0, t: bottom }, { i: 1, t: side }, { i: 2, t: top }, { i: 3, t: side }] } });
const TRI5 = (a, b, c) => ({ poly: { pts: [[0, 0], [5, 0], [2.5, 4.33]], sides: [{ i: 0, t: a }, { i: 1, t: b }, { i: 2, t: c }] } });

// ---------- explorer: x on both sides ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const STEPS = [
    { t: "Remove the x's", how: "5x + 3 = 2x + 15. The bars are the same length. Take x's away from BOTH sides until x is on one side only, then finish solving.", e: [5, 3, 2, 15], X: 4 },
    { t: "One side only", how: "4x + 9 = x + 21. First take 1 x from the LEFT side only and watch the bars. Then undo it and solve properly.", e: [4, 9, 1, 21], X: 4, needOne: true },
    { t: "More x's on the right", how: "2x + 19 = 5x + 4. Which side has fewer x's? Take that many from both sides.", e: [2, 19, 5, 4], X: 5 },
    { t: "With a subtraction", how: "6x − 4 = 2x + 20. The − 4 is shown as a cut-off piece. Remove the x's, then undo the − 4.", e: [6, -4, 2, 20], X: 6 },
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div data-eq style="text-align:center;font-size:40px;font-weight:900;margin:0 0 4px"></div>
      <div data-g style="background:#fff;border-radius:16px;padding:6px"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center;margin-top:8px;font-size:17px;font-weight:800">
        <label>number <input data-n type="number" value="1" style="width:70px;font-size:22px;font-weight:800;padding:4px 8px"></label>
        <button type="button" data-op="subx">− x's from both</button><button type="button" data-op="sub">− from both</button><button type="button" data-op="add">+ to both</button><button type="button" data-op="div">÷ both</button><button type="button" data-op="left">− x's from left only</button><button type="button" data-op="undo">Undo</button></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:17px;margin-bottom:8px"></div>
      <div data-log style="font-size:19px;line-height:1.55;background:#F6F8FB;border-radius:12px;padding:8px 12px;min-height:6em"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:3em;margin-top:6px"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="new">New equation</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, S = null, X = 0, hist = [], log = [], fb = "", done = false, usedOne = false;
  const eqs = () => `${EXB5(S[0], S[1])} = ${EXB5(S[2], S[3])}`;
  const bal = () => S[0] * X + S[1] === S[2] * X + S[3];
  function load(st) { S = [...st.e]; X = st.X; hist = []; log = [eqs()]; fb = ""; done = false; usedOne = false; }
  function bars() {
    const W = 660, rows = [[S[0], S[1]], [S[2], S[3]]], len = (r) => r[0] * X + Math.max(r[1], 0), M = Math.max(...rows.map(len), 1), u = (W - 120) / M, bh = 54;
    let s = `<svg viewBox="0 0 ${W} 190" style="width:100%;height:auto;display:block" role="img" aria-label="Both sides as bars">`;
    rows.forEach((r, i) => { const y = 20 + i * 80; let x = 100;
      s += `<text x="90" y="${y + bh / 2 + 7}" text-anchor="end" font-size="18" font-weight="900" fill="#23264A">${i ? "right" : "left"}</text>`;
      for (let k = 0; k < r[0]; k++) { s += `<rect x="${x}" y="${y}" width="${X * u}" height="${bh}" fill="#2A7F8E" stroke="#fff" stroke-width="2" rx="4"/><text x="${x + (X * u) / 2}" y="${y + bh / 2 + 8}" text-anchor="middle" font-size="22" font-style="italic" font-weight="900" fill="#fff">x</text>`; x += X * u; }
      if (r[1] > 0) { s += `<rect x="${x}" y="${y}" width="${r[1] * u}" height="${bh}" fill="#E8A33D" stroke="#fff" stroke-width="2" rx="4"/><text x="${x + (r[1] * u) / 2}" y="${y + bh / 2 + 8}" text-anchor="middle" font-size="20" font-weight="900" fill="#23264A">${r[1]}</text>`; }
      if (r[1] < 0) { const w = -r[1] * u; s += `<rect x="${x - w}" y="${y - 4}" width="${w}" height="${bh + 8}" fill="#fff" fill-opacity="0.85" stroke="#C0392B" stroke-width="3" stroke-dasharray="6 4"/><text x="${x - w / 2}" y="${y + bh / 2 + 8}" text-anchor="middle" font-size="20" font-weight="900" fill="#C0392B">−${-r[1]}</text>`; }
      if (!r[0] && !r[1]) s += `<text x="${x + 6}" y="${y + bh / 2 + 7}" font-size="18" fill="#6B7280">0</text>`; });
    const e0 = 100 + (S[0] * X + S[1]) * u, e1 = 100 + (S[2] * X + S[3]) * u;
    s += bal() ? `<line x1="${e0}" y1="10" x2="${e0}" y2="160" stroke="#0F6E5C" stroke-width="3" stroke-dasharray="6 5"/><text x="${W / 2}" y="184" text-anchor="middle" font-size="18" font-weight="900" fill="#0F6E5C">the same length: still balanced</text>`
      : `<line x1="${e0}" y1="10" x2="${e0}" y2="80" stroke="#C0392B" stroke-width="3"/><line x1="${e1}" y1="96" x2="${e1}" y2="160" stroke="#C0392B" stroke-width="3"/><text x="${W / 2}" y="184" text-anchor="middle" font-size="18" font-weight="900" fill="#C0392B">different lengths: NOT balanced</text>`;
    return s + "</svg>"; }
  function render() {
    q("[data-eq]").innerHTML = bal() ? tex(eqs()) : `<span style="color:#C0392B">${tex(EXB5(S[0], S[1]))} ≠ ${tex(EXB5(S[2], S[3]))}</span>`;
    q("[data-g]").innerHTML = bars();
    q("[data-log]").innerHTML = log.map((l, i) => `<div style="${i === log.length - 1 ? "font-weight:900" : "color:#4B5563"}">${tex(l)}</div>`).join("");
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Solve each new equation. Can you do it in three moves?" : STEPS[step].how;
    q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : "";
    q('[data-b="new"]').style.display = freeMode ? "" : "none"; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  function op(kind) {
    const n = Math.round(+q("[data-n]").value);
    if (kind === "undo") { if (!hist.length) return; S = hist.pop(); log.pop(); fb = bal() ? "Undone. The bars are the same length again." : ""; render(); return; }
    if (done) return;
    if (!bal()) { fb = "The bars are different lengths. Press Undo first."; render(); return; }
    if (!n || n < 0) { fb = "Type a positive whole number first."; render(); return; }
    const cur = freeMode ? {} : STEPS[step];
    if (kind === "left") { if (S[0] < n) { fb = `The left side has only ${S[0]} x's.`; render(); return; } hist.push([...S]); usedOne = true; S[0] -= n; log.push(`${EXB5(S[0], S[1])} ≠ ${EXB5(S[2], S[3])}`);
      fb = `You took ${n} x from the left only. The left bar is now shorter, so the sides are no longer equal. Press Undo.`; render(); return; }
    if (cur.needOne && !usedOne) { fb = "First try taking 1 x from the left side only."; render(); return; }
    if (kind === "subx") { if (S[0] < n || S[2] < n) { fb = `One side has fewer than ${n} x's. Take the smaller number of x's.`; render(); return; } hist.push([...S]); S[0] -= n; S[2] -= n; log.push(`− ${n === 1 ? "" : n}x from both: ${eqs()}`); }
    if (kind === "sub" || kind === "add") { const d = kind === "sub" ? -n : n; hist.push([...S]); S[1] += d; S[3] += d; log.push(`${kind === "sub" ? "− " + n + " from" : "+ " + n + " to"} both: ${eqs()}`); }
    if (kind === "div") { if (S.some((v) => v % n)) { fb = `Not every term divides by ${n}. Get x on one side and undo the + or − first.`; render(); return; } hist.push([...S]); S = S.map((v) => v / n); log.push(`÷ ${n}: ${eqs()}`); }
    const solved = (S[0] === 1 && S[1] === 0 && S[2] === 0) || (S[2] === 1 && S[3] === 0 && S[0] === 0);
    if (solved) { done = true; fb = `✓ <b>x = ${X}</b> in ${hist.length} moves. ` + (freeMode ? "Press New equation." : ["Taking 2x from both bars left 3x + 3 = 15: a two-step equation.", "Changing one side only makes the bars different lengths. Both sides, every time.", "Taking 2x (the smaller x term) left 19 = 3x + 4, with x only on the right. That's fine: 5 = x is the same as x = 5.", "The cut-off piece is the − 4: adding 4 to both sides filled it back in."][step]); }
    else if (S[0] && S[2]) fb = "Still balanced. x is still on both sides.";
    else fb = "Still balanced. x is on one side now: finish like a two-step equation.";
    render(); }
  host.querySelectorAll("[data-op]").forEach((b0) => (b0.onclick = () => op(b0.dataset.op)));
  const rnd = () => { const R = Math.random, X0 = 2 + Math.floor(R() * 8), a = 3 + Math.floor(R() * 5), c = 1 + Math.floor(R() * (a - 1)), b = 1 + Math.floor(R() * 9), d = (a - c) * X0 + b, sw = R() < 0.4; return { e: sw ? [c, d, a, b] : [a, b, c, d], X: X0 }; };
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
  equation: (t) => { const k = Math.floor(t / 1.1) % 3; return { spec: k === 0 ? TWO5(5, 3, 2, 15, 4) : k === 1 ? TBL(["left side", "right side"], [["5x + 3", "2x + 15"]]) : TBL(["equation"], [["5x + 3 = 2x + 15"]]), cap: ["two sides, same value", "x on both sides", "5x + 3 = 2x + 15"][k] }; },
  unknown: (t) => { const k = Math.floor(t / 1) % 3, st = ["? on both sides", "x on both sides", "x = 4"]; return { spec: TBL(["the unknown"], st.slice(0, k + 1).map((s) => [s]), { hl: [k] }), cap: ["not known yet", "the same x each time", "found it"][k] }; },
  balance: (t) => { const k = Math.floor(t / 1.1) % 3; return { spec: [TWO5(5, 3, 2, 15, 4), TWO5(3, 3, 0, 15, 4), TWO5(3, 0, 0, 12, 4)][k], cap: ["5x + 3 = 2x + 15", "− 2x both: 3x + 3 = 15", "− 3 both: 3x = 12"][k] }; },
  expression: (t) => { const k = Math.floor(t / 1) % 3, st = ["3x + 1", "x + 9", "3x + 1 = x + 9"]; return { spec: RECT5(k >= 0 ? "3x + 1" : "", k >= 1 ? "x + 9" : "", "5"), cap: ["one expression", "another expression", "equal sides: an equation"][k] + (k === 2 ? "" : `: ${st[k]}`) }; },
  perimeter: (t) => { const k = Math.floor(t / 1) % 3; return { spec: TBL(["shape", "perimeter"], [["square, side x + 3", "4x + 12"], ["rectangle, x + 8 by 2", "2x + 20"], ["same perimeter", "4x + 12 = 2x + 20"]].slice(0, k + 1), { hl: [k] }), cap: ["4 sides", "2 lengths, 2 widths", "set them equal"][k] }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  both: (t) => { const k = Math.floor(t / 1.3) % 4; return { spec: [TWO5(5, 3, 2, 15, 4), TWO5(3, 3, 0, 15, 4), TWO5(3, 0, 0, 12, 4), TWO5(1, 0, 0, 4, 4)][k], step: ["5x + 3 = 2x + 15", "− 2x both: 3x + 3 = 15", "− 3 both: 3x = 12", "÷ 3: x = 4"][k], cap: "take the smaller x term from both" }; },
  shape: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: RECT5("3x + 1", "x + 9", "5"), step: ["opposite sides are equal", "3x + 1 = x + 9", "2x = 8, so x = 4"][k], cap: "equal lengths, equal expressions" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDB5(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label });
    const L1 = () => pick(["c", "d", "h", "k", "m", "n", "s", "t", "w", "y"]);
    // ax + b = cx + d with a > c and solution X
    const both = (aLo, aHi, bNeg, X0) => { const X = X0 ?? int(2, 9), a = int(aLo, aHi), c = int(1, a - 1), b = bNeg ? -int(1, 12) : int(1, 12), d = (a - c) * X + b; return d > 0 ? { a, b, c, d, X } : null; };
    const POLY = [[3, "equilateral triangle"], [4, "square"], [5, "regular pentagon"], [6, "regular hexagon"]];
    const G = {
      "0-green-0": () => { const E = both(3, 5); if (!E || E.b < 1) return null; return { q: `Use the diagram. The bars are equal: ${EXB5(E.a, E.b)} = ${EXB5(E.c, E.d)}. Take ${E.c === 1 ? "x" : E.c + "x"} from both sides: □x + ${E.b} = ${E.d}.`, a: `${E.a - E.c}`, parts: [N(E.a - E.c, "□")], graph: TWO5(E.a, E.b, E.c, E.d, E.X) }; },
      "0-green-1": () => { const k = int(2, 5), X = int(2, 9), b = int(1, 9); return { q: `Solve ${k}x + ${b} = ${k * X + b}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-green-2": () => { const E = both(3, 7); if (!E) return null; return { q: `Take ${E.c === 1 ? "x" : E.c + "x"} from both sides of ${EXB5(E.a, E.b)} = ${EXB5(E.c, E.d)}. You get □x + ${E.b} = ${E.d}.`, a: `${E.a - E.c}`, parts: [N(E.a - E.c, "□")] }; },
      "0-green-3": () => { const k = int(2, 4), X = int(2, 9), b = int(1, 9); return { q: `Solve ${k}x + ${b} = ${k * X + b}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-green-4": () => { const E = both(2, 4); if (!E) return null; return { q: `Solve ${EXB5(E.a, E.b)} = ${EXB5(E.c, E.d)}.`, a: `${E.X}`, parts: [N(E.X, "x")] }; },
      "0-yellow-0": () => { const v = L1(), E = both(4, 9); if (!E) return null; return { q: `Solve ${EXB5(E.a, E.b, v)} = ${EXB5(E.c, E.d, v)}.`, a: `${E.X}`, parts: [N(E.X, v)] }; },
      "0-yellow-1": () => { const E = both(4, 9, true); if (!E) return null; return { q: `Solve ${EXB5(E.a, E.b)} = ${EXB5(E.c, E.d)}.`, a: `${E.X}`, parts: [N(E.X, "x")] }; },
      "0-yellow-2": () => { const v = L1(), E = both(5, 10, true); if (!E) return null; return { q: `Solve ${EXB5(E.a, E.b, v)} = ${EXB5(E.c, E.d, v)}.`, a: `${E.X}`, parts: [N(E.X, v)] }; },
      "0-yellow-3": () => { const E = both(4, 8); if (!E) return null; return { q: `Solve ${EXB5(E.c, E.d)} = ${EXB5(E.a, E.b)}.`, a: `${E.X}`, parts: [N(E.X, "x")] }; },
      "0-yellow-4": () => { const E = both(6, 11, true); if (!E) return null; return { q: `Solve ${EXB5(E.a, E.b)} = ${EXB5(E.c, E.d)}.`, a: `${E.X}`, parts: [N(E.X, "x")] }; },
      "0-red-0": () => { const k = int(2, 4), p = int(1, 6), X = int(2, 9), d = k * (X + p) - X; if (d < 1) return null; return { q: `Solve ${k}(x + ${p}) = x + ${d}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-red-1": () => { const X = int(2, 9), a = int(2, 5), c = a + int(1, 3), b = int(1, 12), e = (c - a) * X - b; if (e < 1) return null; return { q: `Solve ${EXB5(a, b)} = ${EXB5(c, -e)}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-red-2": () => { const X = 2 * int(1, 5), a = pick([1.5, 2.5, 3.5]), b = int(1, 9), d = (a - 1) * X + b; return { q: `Solve ${a}x + ${b} = x + ${d}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-red-3": () => { const X = -int(1, 6), a = int(3, 7), c = int(1, a - 1), b = int(1, 12), d = (a - c) * X + b; return { q: `Solve ${EXB5(a, b)} = ${EXB5(c, d)}.`, a: MNB5(X), parts: [N(X, "x")] }; },
      "0-red-4": () => { const E = both(3, 7); if (!E) return null; const V = E.a * E.X + E.b; return { q: `For which value of x is ${EXB5(E.a, E.b)} equal to ${EXB5(E.c, E.d)}? What is the value of each expression then?`, a: `x = ${E.X}; both are ${V}`, parts: [N(E.X, "x"), N(V, "Value")] }; },
      "1-green-0": () => { const E = both(2, 3); if (!E || E.c !== 1) return null; const T = EXB5(E.a, E.b), B = EXB5(E.c, E.d); return { q: `Use the diagram. Opposite sides are equal: ${T} = ${B}. Find x.`, a: `${E.X}`, parts: [N(E.X, "x")], graph: RECT5(T, B, String(int(3, 8))) }; },
      "1-green-1": () => { const k = int(2, 5), X = int(2, 9), d = (k - 1) * X; return { q: `A rectangle has opposite sides of ${k}x cm and (x + ${d}) cm. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-green-2": () => { const k = int(2, 4), X = int(2, 9), d = (k - 1) * X; return { q: `An equilateral triangle has two sides marked ${k}x cm and (x + ${d}) cm. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-green-3": () => { const k = int(2, 5), X = int(2, 9), d = (k - 1) * X; return { q: `A square has sides marked ${k}x cm and (x + ${d}) cm. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-green-4": () => { const X = int(2, 9), p = int(2, 12); return { q: `When x = ${X}, how long is a side of (x + ${p}) cm?`, a: `${X + p}`, parts: [N(X + p, "cm")] }; },
      "1-yellow-0": () => { const E = both(3, 6, R() < 0.5); if (!E) return null; return { q: `A rectangle has opposite sides of (${EXB5(E.a, E.b)}) cm and (${EXB5(E.c, E.d)}) cm. Find x.`, a: `${E.X}`, parts: [N(E.X, "x")] }; },
      "1-yellow-1": () => { const E = both(3, 6); if (!E) return null; const V = E.a * E.X + E.b; return { q: `A rectangle has opposite sides of (${EXB5(E.a, E.b)}) cm and (${EXB5(E.c, E.d)}) cm. Find x, then the length of those sides.`, a: `x = ${E.X}, sides ${V} cm`, parts: [N(E.X, "x"), N(V, "Side (cm)")] }; },
      "1-yellow-2": () => { const X = int(2, 8), b = int(1, 9), V = 2 * X + b, a2 = int(3, 5), b2 = V - a2 * X, b3 = V - X; return { q: `An equilateral triangle has sides of (2x + ${b}) cm, (${EXB5(a2, b2)}) cm and (x + ${b3}) cm. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-3": () => { const X = int(1, 9), p = int(2, 8), w = int(1, 6), Lq = X - w + 2 * p; if (Lq < 1) return null; return { q: `A square has sides of (x + ${p}) cm. A rectangle is (x + ${Lq}) cm by ${w} cm. They have the same perimeter. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-4": () => { const [n1, nm1] = pick(POLY.slice(1)), [n2, nm2] = pick(POLY.filter((P) => P[0] < n1)), p = int(1, 8), X = (n2 * p) / (n1 - n2); if (!Number.isInteger(X)) return null; return { q: `A ${nm1} has sides of x cm. A ${nm2} has sides of (x + ${p}) cm. They have the same perimeter. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-red-0": () => { const X = int(2, 9), m = int(1, 3 * X - 1), n = 2 * X - m, base = int(2, 9); if (n < 1) return null; const side = 3 * X - m; return { q: `An isosceles triangle has equal sides of (3x − ${m}) cm and (x + ${n}) cm, and a base of ${base} cm. Find its perimeter.`, a: `${2 * side + base} cm`, parts: [N(2 * side + base, "Perimeter (cm)")] }; },
      "1-red-1": () => { const X = int(2, 8), a = 2, p = int(1, 5), q = int(1, 5), s = (2 * (a * X + p) + 2 * (X + q)) / 4 - X; if (!Number.isInteger(s) || s < 1) return null; return { q: `A rectangle is (2x + ${p}) cm by (x + ${q}) cm. A square has sides of (x + ${s}) cm. They have the same perimeter. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-red-2": () => { const p = int(1, 6), m = int(1, 6), X = 5 * p + 6 * m; return { q: `A regular pentagon has sides of (x + ${p}) cm. A regular hexagon has sides of (x − ${m}) cm. They have the same perimeter. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-red-3": () => { const X = int(3, 10), q = int(1, 4), k = pick([2, 3]), L = k * (X + q), a = int(k + 1, k + 2), p = a * X - L; if (p < 1) return null; return { q: `A rectangle is (${a}x − ${p}) cm long and (x + ${q}) cm wide. Its length is ${k === 2 ? "twice" : "3 times"} its width. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-red-4": () => { const p = int(1, 6), m = int(1, 6), X = 4 * p + 3 * m, S = 4 * (2 * X + p); return { q: `A square has sides of (2x + ${p}) cm. An equilateral triangle has sides of (3x − ${m}) cm. They have the same perimeter. Find the perimeter.`, a: `${S} cm`, parts: [N(S, "Perimeter (cm)")] }; },
    };
    let out = null; for (let k = 0; k < 120 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Both bars lose the same x's.", look: [/diagram/] }, "0-green-1": { how: 0, t: "Take away, then divide.", look: [/Solve/] }, "0-green-2": { how: 0, t: "Subtract the coefficients of x.", look: [/both sides/] },
    "0-green-3": { how: 0, t: "Take away, then divide.", look: [/Solve/] }, "0-green-4": { how: 0, t: "Take the smaller x term from both sides.", look: [/Solve/] },
    "0-yellow-0": { how: 0, t: "Take the smaller x term from both sides.", look: [/Solve/] }, "0-yellow-1": { how: 1, t: "Remove x's, then add to undo the −.", look: [/−/] }, "0-yellow-2": { how: 1, t: "Remove x's, then add to undo the −.", look: [/−/] },
    "0-yellow-3": { how: 2, t: "The smaller x term is on the left this time.", look: [/Solve/] }, "0-yellow-4": { how: 1, t: "Remove x's, then add.", look: [/−/] },
    "0-red-0": { how: 0, t: "Expand the bracket first.", look: [/\(/] }, "0-red-1": { how: 2, t: "The smaller x term is on the left.", look: [/Solve/] }, "0-red-2": { how: 0, t: "Take x from both sides: decimals are fine.", look: [/\./] },
    "0-red-3": { how: 0, t: "The answer can be negative.", look: [/Solve/] }, "0-red-4": { how: 0, t: "Solve, then substitute into either side.", look: [/value/] },
    "1-green-0": { how: 0, t: "Set the opposite sides equal.", look: [/diagram/] }, "1-green-1": { how: 0, t: "Opposite sides are equal.", look: [/rectangle/] }, "1-green-2": { how: 1, t: "All sides are equal.", look: [/triangle/] },
    "1-green-3": { how: 1, t: "All sides of a square are equal.", look: [/square/] }, "1-green-4": { how: 0, t: "Substitute x.", look: [/When/] },
    "1-yellow-0": { how: 0, t: "Set them equal and solve.", look: [/rectangle/] }, "1-yellow-1": { how: 0, t: "Find x, then substitute.", look: [/rectangle/] }, "1-yellow-2": { how: 1, t: "Pick two sides and set them equal.", look: [/triangle/] },
    "1-yellow-3": { how: 2, t: "Write both perimeters, then set them equal.", look: [/perimeter/] }, "1-yellow-4": { how: 2, t: "Number of sides × side length.", look: [/perimeter/] },
    "1-red-0": { how: 1, t: "Equal sides give x; then add all three sides.", look: [/isosceles/] }, "1-red-1": { how: 2, t: "Write both perimeters.", look: [/perimeter/] }, "1-red-2": { how: 2, t: "5 lots and 6 lots.", look: [/perimeter/] },
    "1-red-3": { how: 0, t: "Length = k × width: write it as an equation.", look: [/width/] }, "1-red-4": { how: 2, t: "Find x, then a perimeter.", look: [/perimeter/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Equating linear expressions", intro: "A new question every time. Pick your level.",
  note: "Easy: x on both sides. Medium: opposite sides of a rectangle. Hard: two shapes with the same perimeter.",
  make(level) {
    const R = SEEDB5(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    const X = int(2, 10), a = int(3, 8), c = int(1, a - 1), b = int(1, 12), d = (a - c) * X + b;
    if (level === "easy") return { q: `Solve ${EXB5(a, b)} = ${EXB5(c, d)}.`, ans: X, work: `${EXB5(a - c, b)} = ${d}; ${a - c}x = ${d - b}; x = ${X}.` };
    if (level === "medium") return { q: `A rectangle has opposite sides of (${EXB5(a, b)}) cm and (${EXB5(c, d)}) cm. How long are those sides?`, ans: a * X + b, work: `x = ${X}, so each side is ${a * X + b} cm.` };
    const s2 = int(2, 9), p2 = int(1, 4), X2 = 3 * s2 - 4 * p2; if (X2 < 1) return { q: `Solve ${EXB5(a, b)} = ${EXB5(c, d)}.`, ans: X, work: `x = ${X}.` };
    return { q: `A square has sides of (x + ${p2}) cm. An equilateral triangle has sides of (x + ${s2}) cm. They have the same perimeter. Find x.`, ans: X2, work: `4x + ${4 * p2} = 3x + ${3 * s2}; x = ${X2}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["1-green-0", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 3 uses this bar model.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }] };

// ---------- Build it up: x on both sides ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDB5(Math.floor(Math.random() * 1e9)); const X = 2 + Math.floor(R() * 8), a = 3 + Math.floor(R() * 5), c = 1 + Math.floor(R() * (a - 1)), b = 1 + Math.floor(R() * 9); return { X, a, c, b, d: (a - c) * X + b }; };
  const s1 = (M) => ({ kind: "num", ans: M.a - M.c, label: `Take ${M.c === 1 ? "x" : M.c + "x"} from both sides: □x + ${M.b} = ${M.d}. □ =`, why: () => `${M.a} − ${M.c}`, hint: "subtract the x terms" });
  const s2 = (M) => ({ kind: "num", ans: (M.a - M.c) * M.X, label: `Take ${M.b} from both sides: ${M.a - M.c === 1 ? "" : M.a - M.c}x =`, why: () => `${M.d} − ${M.b}`, hint: "undo the + next" });
  const s3 = (M) => ({ kind: "num", ans: M.X, label: "x =", why: () => `${(M.a - M.c) * M.X} ÷ ${M.a - M.c}`, hint: "then divide" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Solve ${EXB5(M.a, M.b)} = ${EXB5(M.c, M.d)}.`, spec: TWO5(M.a, M.b, M.c, M.d, M.X), steps: steps(M) }; } });
  return { 1: { title: "x on both sides", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Remove the x's", "New: take the smaller x term from both.", (M) => [s1(M)]), card("Undo the +", "New: take the number away.", (M) => [s1(M), s2(M)]), card("Undo the ×", "New: divide.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
