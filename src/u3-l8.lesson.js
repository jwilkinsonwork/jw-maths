// U3-L8 Manipulating inequalities and equations: lesson-specific interactive code (written methods; multiplying or dividing by a negative)
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SY3 = ["<", "≤", ">", "≥"];
const FLIP3 = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
const FMT3 = (v) => NEG3(+(+v).toFixed(2));
const OKC3 = "#0F6E5C", BADC3 = "#C2412D";
const KX3 = (k, c = 0, v = "x") => { const t = k === 0 ? "" : `${k === 1 ? "" : k === -1 ? "−" : NEG3(k)}${v}`; return t ? `${t}${c > 0 ? ` + ${c}` : c < 0 ? ` − ${-c}` : ""}` : NEG3(c); }; // "3x + 2", "−2x", "x − 4"
const CX3 = (c, k, v = "x") => `${NEG3(c)} ${k < 0 ? "−" : "+"} ${Math.abs(k) === 1 ? "" : Math.abs(k)}${v}`; // "10 − 3x"
const PN3 = (v) => (v < 0 ? `(${NEG3(v)})` : NEG3(v)); // a negative number in brackets after an operation sign
const NL3 = (pts, lo = -12, hi = 12) => INL(lo, hi, [], { step: 2, dots: pts.map((p) => p.v), marks: pts.map((p) => ({ v: p.v, t: p.t, c: p.c })) });

// ---------- explorer: the order keeper ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const OP = { "+3": { t: "+ 3", f: (v) => v + 3, flip: false }, "-4": { t: "− 4", f: (v) => v - 4, flip: false }, "+(-3)": { t: "+ (−3)", f: (v) => v - 3, flip: false }, "*2": { t: "× 2", f: (v) => v * 2, flip: false }, "/2": { t: "÷ 2", f: (v) => v / 2, flip: false },
    "*(-1)": { t: "× (−1)", f: (v) => -v, flip: true }, "*(-2)": { t: "× (−2)", f: (v) => -2 * v, flip: true }, "/(-2)": { t: "÷ (−2)", f: (v) => v / -2, flip: true } };
  const P_ = (a, b, op, extra) => ({ a, b, op, ...extra });
  const STEPS = [
    P_(4, 2, "+3", { t: "Add", win: "Adding 3 moves both numbers 3 to the right. The bigger one stays on the right: 7 > 5." }),
    P_(4, 2, "*2", { t: "Multiply by a positive", win: "Doubling stretches the line, but the bigger number stays on the right: 8 > 4." }),
    P_(4, 2, "*(-1)", { t: "Multiply by −1", win: "× (−1) flips the numbers to the other side of 0. Now −4 is left of −2, so −4 < −2: the symbol reverses." }),
    P_(6, 2, "/(-2)", { t: "Divide by a negative", win: "÷ (−2) flips them too: −3 < −1. Multiplying or dividing by any negative number reverses the symbol." }),
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div style="display:flex;gap:14px;align-items:baseline;flex-wrap:wrap;background:#FFF8E6;border-radius:14px;padding:8px 14px"><span data-start style="font-size:32px;font-weight:900"></span><span data-op style="font-size:24px;font-weight:900;padding:2px 12px;border-radius:10px;background:#EEF1F6"></span><span data-end style="font-size:32px;font-weight:900"></span></div>
      <div style="font-size:15px;font-weight:800;color:#4B5563;margin:8px 0 0 6px">Before</div><div data-g1 style="background:#fff;border-radius:16px;padding:4px"></div>
      <div style="font-size:15px;font-weight:800;color:#4B5563;margin:6px 0 0 6px">After</div><div data-g2 style="background:#fff;border-radius:16px;padding:4px;min-height:60px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:17px;margin-bottom:8px"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"><button type="button" data-b2="stay">The symbol stays</button><button type="button" data-b2="rev">The symbol reverses</button></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:4em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b2="next">Next step</button><button type="button" data-b2="free">Skip to free play</button><button type="button" data-b2="new">New one</button><button type="button" data-b2="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, P = null, fb = "", done = false;
  function load(p) { P = p; fb = ""; done = false; }
  function render() {
    const o = OP[P.op], A = o.f(P.a), B = o.f(P.b), s = o.flip ? "<" : ">";
    q("[data-start]").innerHTML = tex(`${NEG3(P.a)} > ${NEG3(P.b)}`); q("[data-op]").textContent = `both ${o.t}`;
    q("[data-end]").innerHTML = done ? `→ ${tex(`${FMT3(A)} ${s} ${FMT3(B)}`)}` : `→ ${tex(`${FMT3(A)} ? ${FMT3(B)}`)}`;
    q("[data-g1]").innerHTML = graph(NL3([{ v: P.a, t: NEG3(P.a), c: "#C26A12" }, { v: P.b, t: NEG3(P.b), c: "#0F9D8A" }]), 560);
    q("[data-g2]").innerHTML = done ? graph(NL3([{ v: A, t: FMT3(A), c: "#C26A12" }, { v: B, t: FMT3(B), c: "#0F9D8A" }]), 560) : "";
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = done ? (freeMode ? "Press New one for another." : "Then press Next step.") : "Predict: after doing this to both numbers, does the symbol stay or reverse?";
    ["stay", "rev"].forEach((k) => (q(`[data-b2="${k}"]`).disabled = done));
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !done; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; }
  function predict(rev) { const o = OP[P.op], A = o.f(P.a), B = o.f(P.b); done = true;
    const right = rev === o.flip, why = o.flip ? `${FMT3(A)} is now left of ${FMT3(B)}, so ${tex(`${FMT3(A)} < ${FMT3(B)}`)}: the symbol reverses.` : `${FMT3(A)} is still right of ${FMT3(B)}, so ${tex(`${FMT3(A)} > ${FMT3(B)}`)}: the symbol stays.`;
    fb = `${right ? "✓ Right." : "✗ Not this time."} ${why}${P.op === "+(-3)" ? " Adding a negative number is a subtraction, so it never reverses the symbol." : ""}`;
    if (!freeMode) fb += `<br><b>${tex(STEPS[step].win)}</b>`; }
  const rnd = () => { const R = Math.random, keys = Object.keys(OP), op = keys[Math.floor(R() * keys.length)], big = op.includes("2") && op[0] === "*" ? 5 : 6; let a, b;
    do { a = Math.floor(R() * (2 * big + 1)) - big; b = Math.floor(R() * (2 * big + 1)) - big; } while (a <= b || Math.abs(OP[op].f(a)) > 12 || Math.abs(OP[op].f(b)) > 12);
    return P_(a, b, op, {}); };
  host.querySelectorAll("[data-b2]").forEach((el) => (el.onclick = () => { const k = el.dataset.b2;
    if ((k === "stay" || k === "rev") && !done) predict(k === "rev");
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; load(rnd()); } else load(STEPS[step]); }
    if (k === "free") { freeMode = true; load(rnd()); }
    if (k === "new") load(rnd());
    if (k === "guide") { freeMode = false; step = 0; load(STEPS[0]); }
    render(); }));
  load(STEPS[0]); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  equation: (t) => { const k = Math.floor(t / 1.3) % 2; return { spec: INL(0, 8, k ? [LT(4)] : [], { dots: k ? [] : [4] }), cap: k ? "inequality: 3x < 12 gives a set, x < 4" : "equation: 3x = 12 gives one value, x = 4" }; },
  "solution set": (t) => ({ spec: INL(0, 8, [GE(4)]), cap: "5x − 1 ≥ 2x + 11: the solution set is x ≥ 4" }),
  "inverse operation": (t) => { const k = Math.floor(t / 1.2) % 3; return { spec: INL(0, 8, k === 2 ? [LT(4)] : []), cap: ["3x − 3 < 9", "+ 3 undoes − 3: 3x < 12", "÷ 3 undoes × 3: x < 4"][k] }; },
  "negative coefficient": (t) => { const k = Math.floor(t / 1.3) % 2; return { spec: INL(-2, 6, k ? [LE(2)] : []), cap: k ? "÷ (−3): x ≤ 2" : "10 − 3x ≥ 4: the coefficient of x is −3" }; },
  reverse: (t) => { const k = Math.floor(t / 1.3) % 2; return { spec: NL3(k ? [{ v: -4, t: "−4", c: "#C26A12" }, { v: -2, t: "−2", c: "#0F9D8A" }] : [{ v: 4, t: "4", c: "#C26A12" }, { v: 2, t: "2", c: "#0F9D8A" }], -6, 6), cap: k ? "× (−1): −4 < −2, reversed" : "4 > 2" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  same: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: INL(0, 8, k === 2 ? [LT(4)] : [], { dots: k === 2 ? [] : [4] }), step: ["5x − 3 < 2x + 9", "3x < 12", "x < 4"][k], cap: ["x on both sides", "the same steps as 3x = 12", "a set, not one value"][k] }; },
  neg: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: k < 2 ? NL3(k ? [{ v: -4, t: "−4", c: "#C26A12" }, { v: -2, t: "−2", c: "#0F9D8A" }] : [{ v: 4, t: "4", c: "#C26A12" }, { v: 2, t: "2", c: "#0F9D8A" }], -6, 6) : INL(-6, 2, [LT(-3)]), step: ["4 > 2", "−4 < −2", "−2x > 6: x < −3"][k], cap: ["two numbers", "× (−1): reversed", "÷ (−2): reverse the symbol"][k] }; },
};

// ---------- similar questions ----------
const C3 = (sym, label = "x") => ({ t: "choice", opts: SY3, v: SY3.indexOf(sym), label });
const N3 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const SOLP3 = (sym, n, label = "x") => [C3(sym, label), N3(n, "number")];
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const ans = (s, B, q) => ({ q, a: `x ${s} ${FMT3(B)}`, parts: SOLP3(s, +(+B).toFixed(2)) });
    const G = {
      // part 1: written methods (the x term left over is positive)
      "0-green-0": () => { const j = int(1, 3), k = j + int(1, 3), B = int(1, 8), c = int(1, 9), d = (k - j) * B + c, s = pick(SY3); return ans(s, B, `Solve ${KX3(k, c)} ${s} ${KX3(j, d)}.`); },
      "0-green-1": () => { const j = int(1, 3), k = j + int(2, 3), B = int(1, 6), c = int(1, 9), d = (k - j) * B - c; if (d <= 0) return null; const s = pick(SY3); return ans(s, B, `Solve ${KX3(k, -c)} ${s} ${KX3(j, d)}.`); },
      "0-green-2": () => { const j = int(1, 2), k = j + int(1, 3), B = int(2, 8), c = int(1, 9), d = (k - j) * B + c, s = pick(SY3); return { q: `Solve ${KX3(k, c)} = ${KX3(j, d)}, then ${KX3(k, c)} ${s} ${KX3(j, d)}.`, a: `x = ${B}, then x ${s} ${B}`, parts: [N3(B, "Equation: x ="), C3(s, "x"), N3(B, "number")] }; },
      "0-green-3": () => { const k = int(2, 3), p = int(1, 5), B = int(2, 8), q = (k - 1) * B + k * p, s = pick(SY3); return ans(s, B, `Solve ${k}(x + ${p}) ${s} x + ${q}.`); },
      "0-green-4": () => { const j = int(1, 4), k = j + int(1, 3), B = int(2, 8), s = pick(SY3); return ans(s, B, `Solve ${k}x ${s} ${KX3(j, (k - j) * B)}.`); },
      "0-yellow-0": () => { const j = int(1, 3), k = j + int(2, 4), B = int(2, 7), c = int(1, 9), d = (k - j) * B - c; if (d <= 0) return null; const s = pick(SY3); return ans(s, B, `Solve ${KX3(k, -c)} ${s} ${KX3(j, d)}.`); },
      "0-yellow-1": () => { const k = int(2, 4), p = int(1, 4), B = int(2, 8), q = (k - 1) * B - k * p; if (q <= 0) return null; const s = pick(SY3); return ans(s, B, `Solve ${k}(x − ${p}) ${s} x + ${q}.`); },
      "0-yellow-2": () => { const m = int(2, 3), k = m + int(1, 2), p = int(1, 5), B = int(2, 8), r = ((k - m) * B + k * p) / m; if (!Number.isInteger(r) || r <= 0) return null; const s = pick(SY3); return ans(s, B, `Solve ${k}(x + ${p}) ${s} ${m}(x + ${r}).`); },
      "0-yellow-3": () => { const k = int(2, 4), B = int(1, 8), c = int(1, 9), d = (k - 1) * B + c, s = pick(SY3); return ans(FLIP3[s], B, `Solve ${KX3(1, d)} ${s} ${KX3(k, c)}.`); },
      "0-yellow-4": () => { const k = int(2, 4), B = int(2, 8), p = (k - 1) * B, s = pick(SY3); return ans(FLIP3[s], B, `Solve (x + ${p}) ÷ ${k} ${s} x.`); },
      "0-red-0": () => { const m = int(2, 3), k = m + int(1, 3), p = int(1, 5), B = int(2, 8), r = ((k - m) * B - k * p) / m; if (!Number.isInteger(r) || r <= 0) return null; const s = pick(SY3); return ans(s, B, `Solve ${k}(x − ${p}) ${s} ${m}(x + ${r}).`); },
      "0-red-1": () => { const k = int(3, 4), a = int(1, k - 1), B = int(2, 8), c = int(1, 6), b = (k - a) * B - k * c; if (b <= 0) return null; const s = pick(SY3); return ans(FLIP3[s], B, `Solve (${KX3(a, b)}) ÷ ${k} ${s} x − ${c}.`); },
      "0-red-2": () => { const lo = int(-2, 4), n = int(2, 5), hi = lo + n, a = int(2, 3), b = int(1, 9), d = int(2, 4), e = int(1, 9), f = d - int(1, d - 1), g = (d - f) * hi - e; if (g <= 0) return null; const vals = []; for (let x = lo + 1; x <= hi; x++) vals.push(x);
        return { q: `x is an integer, ${KX3(a, b)} > ${NEG3(a * lo + b)} and ${KX3(d, -e)} ≤ ${KX3(f, g)}. How many values can x take?`, a: `${vals.length}: they are ${vals.map(NEG3).join(", ")}`, parts: [N3(vals.length, "How many")] }; },
      "0-red-3": () => { const k = pick([1.5, 2, 2.5]), B = int(1, 6) * 2, c = int(1, 9), d = (k - 0.5) * B - c; if (d <= 0 || !Number.isInteger(d)) return null; const s = pick(SY3); return ans(FLIP3[s], B, `Solve 0.5x + ${d} ${s} ${k}x − ${c}.`); },
      "0-red-4": () => { const k = int(2, 3), a = int(2, 3), m = int(1, 2), c = int(1, 5), B = int(1, 5), b = int(1, 4), e = (k * a - m) * B - k * b - m * c; if (e <= 0) return null; const s = pick(SY3); return ans(s, B, `Solve ${k}(${KX3(a, -b)}) ${s} ${m === 1 ? "" : m}(x + ${c}) + ${e}.`); },
      // part 2: multiplying or dividing by a negative
      "1-green-0": () => { let a, b; do { a = int(-6, 9); b = int(-6, 9); } while (a <= b); const k = int(1, 3), s = pick([">", "≥"]), A = -k * a, B = -k * b; return { q: `${NEG3(a)} ${s} ${NEG3(b)}. Multiply both sides by ${NEG3(-k)}. Which symbol goes between ${NEG3(A)} and ${NEG3(B)}?`, a: FLIP3[s], parts: [C3(FLIP3[s], "Symbol")] }; },
      "1-green-1": () => { const k = int(2, 6), B = int(-8, 8), s = pick([">", "<"]); return ans(FLIP3[s], B, `Solve ${KX3(-k)} ${s} ${NEG3(-k * B)}.`); },
      "1-green-2": () => { const k = int(2, 6), B = int(-8, 8), s = pick(["≥", "≤"]); return ans(FLIP3[s], B, `Solve ${KX3(-k)} ${s} ${NEG3(-k * B)}.`); },
      "1-green-3": () => { const B = int(-9, 9), s = pick(SY3); return ans(FLIP3[s], B, `Solve −x ${s} ${NEG3(-B)}.`); },
      "1-green-4": () => { const k = int(2, 5), m = int(-6, 6), s = pick(SY3); return ans(FLIP3[s], -k * m, `Solve x ÷ (${NEG3(-k)}) ${s} ${NEG3(m)}.`); },
      "1-yellow-0": () => { const k = int(2, 5), B = int(-5, 8), c = int(5, 20), d = c - k * B, s = pick(SY3); return ans(FLIP3[s], B, `Solve ${CX3(c, -k)} ${s} ${NEG3(d)}.`); },
      "1-yellow-1": () => { const k = int(2, 4), B = int(1, 6) + 0.5 * (k % 2 === 0 ? 1 : 0), c = int(5, 20), d = c - k * B; if (!Number.isInteger(d)) return null; const s = pick(SY3); return ans(FLIP3[s], B, `Solve ${CX3(c, -k)} ${s} ${NEG3(d)}.`); },
      "1-yellow-2": () => { const k = int(2, 6), B = int(1, 8), s = pick(SY3); return ans(FLIP3[s], B, `Solve ${CX3(k * B, -k)} ${s} 0.`); },
      "1-yellow-3": () => { const k = int(1, 3), B = int(-4, 6), d = int(1, 9), c = (k + 1) * B + d, s = pick(SY3); return ans(FLIP3[s], B, `Solve ${CX3(c, -1)} ${s} ${KX3(k, d)}.`); },
      "1-yellow-4": () => { const j = int(2, 3), B = int(-4, 5), d = int(1, 12), c = (j + 1) * B + d, s = pick(SY3); return ans(FLIP3[s], B, `Solve ${CX3(c, -j)} ${s} ${KX3(1, d)}.`); },
      "1-red-0": () => { const a = int(2, 4), b = int(1, 3), B = int(-3, 5), dd = int(1, 9), c = (a + b) * B - dd, s = pick(SY3); return ans(FLIP3[s], B, `Solve ${CX3(c, -a)} ${s} ${KX3(b, -dd)}.`); },
      "1-red-1": () => { const k = int(2, 3), m = int(1, 3), c = int(2, 6), B = int(-3, 5), d = k * c - (k + m) * B, s = pick(SY3); return ans(FLIP3[s], B, `Solve ${k}(${CX3(c, -1)}) ${s} ${KX3(m, d)}.`); },
      "1-red-2": () => { const k = int(2, 3), m = int(1, 5), B = int(-6, 4), c = B + k * m; if (c < 1) return null; const s = pick(SY3); return ans(FLIP3[s], B, `Solve (${CX3(c, -1)}) ÷ ${k} ${s} ${m}.`); },
      "1-red-3": () => { const k = int(2, 4), c = int(8, 25), d = int(-5, c - 3), n = (c - d) / k, v = Math.ceil(n) - 1; return { q: `x is an integer and ${CX3(c, -k)} > ${NEG3(d)}. What is the largest value x can take?`, a: String(v), parts: [N3(v, "x")] }; },
      "1-red-4": () => { const k = int(2, 4), p = int(1, 5), B = int(-6, 3), m = -k * (B + p), s = pick(SY3); return ans(FLIP3[s], B, `Solve ${NEG3(-k)}(x + ${p}) ${s} ${NEG3(m)}.`); },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Take the smaller x term off both sides, then the number, then divide.", look: [/Solve/] }, "0-green-1": { how: 0, t: "Take the smaller x term off, add the number to both sides, then divide.", look: [/Solve/] },
    "0-green-2": { how: 0, t: "The same steps for both: one value, then a set.", look: [/Solve/] }, "0-green-3": { how: 1, t: "Expand the bracket first.", look: [/Solve/] },
    "0-green-4": { how: 0, t: "Take the smaller x term off both sides.", look: [/Solve/] },
    "0-yellow-0": { how: 0, t: "Take the smaller x term off, then undo the number, then divide.", look: [/Solve/] }, "0-yellow-1": { how: 1, t: "Expand the bracket, then take x off both sides.", look: [/Solve/] },
    "0-yellow-2": { how: 1, t: "Expand both brackets, then take the smaller x term off.", look: [/Solve/] }, "0-yellow-3": { how: 0, t: "More x's on the right: take the left's x off both sides, then read the answer from the x side.", look: [/Solve/] },
    "0-yellow-4": { how: 2, t: "Multiply both sides by the number you divide by.", look: [/Solve/] },
    "0-red-0": { how: 1, t: "Expand both brackets carefully, then take the smaller x term off.", look: [/Solve/] }, "0-red-1": { how: 2, t: "Multiply both sides by the number you divide by, expand, then take the smaller x term off.", look: [/Solve/] },
    "0-red-2": { how: 0, t: "Solve each inequality, then list the integers in both.", look: [/integer/] }, "0-red-3": { how: 0, t: "Take 0.5x off both sides, then the number, then divide.", look: [/Solve/] },
    "0-red-4": { how: 1, t: "Expand the brackets and collect terms first.", look: [/Solve/] },
    "1-green-0": { how: 0, t: "Multiplying by a negative number reverses the symbol. Check on a number line.", look: [/Multiply/] }, "1-green-1": { how: 0, t: "Divide by the negative number and reverse the symbol.", look: [/Solve/] },
    "1-green-2": { how: 0, t: "Divide by the negative number and reverse the symbol.", look: [/Solve/] }, "1-green-3": { how: 0, t: "Multiply both sides by −1 and reverse the symbol.", look: [/Solve/] },
    "1-green-4": { how: 0, t: "Multiply both sides by the negative number and reverse the symbol.", look: [/Solve/] },
    "1-yellow-0": { how: 1, t: "Take the number off both sides, then divide by the negative and reverse.", look: [/Solve/] }, "1-yellow-1": { how: 1, t: "Undo the number, divide by the negative, reverse. The boundary may be a decimal.", look: [/Solve/] },
    "1-yellow-2": { how: 1, t: "Take the number off, then divide by the negative and reverse.", look: [/Solve/] }, "1-yellow-3": { how: 2, t: "Add x to both sides so the x term is positive.", look: [/Solve/] },
    "1-yellow-4": { how: 2, t: "Add the x term to both sides so it stays positive.", look: [/Solve/] },
    "1-red-0": { how: 2, t: "Add the negative x term to both sides, then solve.", look: [/Solve/] }, "1-red-1": { how: 2, t: "Expand the bracket, then add the x term to both sides.", look: [/Solve/] },
    "1-red-2": { how: 1, t: "Multiply both sides by the number you divide by, then solve with a negative coefficient.", look: [/Solve/] }, "1-red-3": { how: 1, t: "Solve, reversing the symbol, then step to the nearest whole number that keeps it true.", look: [/integer/] },
    "1-red-4": { how: 0, t: "Divide both sides by the negative number and reverse, then take the number off.", look: [/Solve/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Manipulating inequalities", intro: "A new question every time. Pick your level.", visLabel: "Show the number line",
  note: "Easy: divide by a negative. Medium: the largest integer. Hard: a bracket and a negative coefficient.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const k = int(2, 6), B = int(-8, 8); return { q: `Solve ${KX3(-k)} > ${NEG3(-k * B)}. What is the boundary?`, ans: B, work: `÷ (${NEG3(-k)}) and reverse: x < ${NEG3(B)}.`, spec: INL(B - 4, B + 4, [LT(B)]) }; }
    if (level === "medium") { const k = int(2, 4), c = int(8, 25), d = int(-5, c - 3), n = (c - d) / k, v = Math.ceil(n) - 1; return { q: `x is an integer and ${CX3(c, -k)} > ${NEG3(d)}. What is the largest value x can take?`, ans: v, work: `${KX3(-k)} > ${NEG3(d - c)}, so x < ${FMT3(n)}: ${v}.`, spec: INL(Math.floor(n) - 4, Math.ceil(n) + 3, [LT(+n.toFixed(2))]) }; }
    const k = int(2, 3), m = int(1, 3), c = int(2, 6), B = int(-3, 5), d = k * c - (k + m) * B;
    return { q: `Solve ${k}(${CX3(c, -1)}) ≥ ${KX3(m, d)}. What is the boundary?`, ans: B, work: `${CX3(k * c, -k)} ≥ ${KX3(m, d)}. Add ${k}x: ${NEG3(k * c - d)} ≥ ${k + m}x, so x ≤ ${NEG3(B)}.`, spec: INL(B - 4, B + 4, [LE(B)]) };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "practice number line", sub: "Bronze 4 uses this number line.", items: [{ label: "Bronze 4", spec: L.tiered.bronze[3][3].graph }] };

// ---------- Build it up: solve with a negative coefficient ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1)), k = i(2, 5), B = i(-3, 6), c = i(6, 20), sym = SY3[i(0, 3)]; return { k, B, c, d: c - k * B, sym, t: FLIP3[sym] === ">" || FLIP3[sym] === "≥" ? B + 1 : B - 1 }; };
  const s1 = (M) => ({ kind: "num", ans: M.d - M.c, label: `Take ${M.c} off both sides: −${M.k}x ${M.sym}`, why: () => `${NEG3(M.d)} − ${M.c} = ${NEG3(M.d - M.c)}`, hint: `${NEG3(M.d)} − ${M.c}` });
  const s2 = (M) => ({ kind: "pick", label: `Divide both sides by −${M.k}. The symbol`, options: [{ t: "stays the same", v: "s" }, { t: "reverses", v: "r" }], ans: "r", why: () => "dividing by a negative number reverses it", hint: "is −" + M.k + " negative?" });
  const s3 = (M) => ({ kind: "num", ans: M.B, label: `So x ${FLIP3[M.sym]}`, why: () => `${NEG3(M.d - M.c)} ÷ (−${M.k}) = ${NEG3(M.B)}`, hint: `${NEG3(M.d - M.c)} ÷ (−${M.k})` });
  const s4 = (M) => ({ kind: "pick", label: `Check x = ${NEG3(M.t)}: ${M.c} − ${M.k} × ${PN3(M.t)} = ${NEG3(M.c - M.k * M.t)}. Is ${NEG3(M.c - M.k * M.t)} ${M.sym} ${NEG3(M.d)}?`, options: [{ t: "True", v: "t" }, { t: "False", v: "f" }], ans: "t", why: () => `true: x = ${NEG3(M.t)} is in x ${FLIP3[M.sym]} ${NEG3(M.B)}`, hint: "compare the two numbers" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Solve ${M.c} − ${M.k}x ${M.sym} ${NEG3(M.d)}.`, spec: INL(M.B - 4, M.B + 4, []), steps: steps(M) }; } });
  return { 1: { title: "solve with a negative coefficient", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Undo the number", "New: take the number off both sides", (M) => [s1(M)]), card("Reverse", "New: dividing by a negative", (M) => [s1(M), s2(M)]), card("Solve and check", "New: the boundary, then a check", (M) => [s1(M), s2(M), s3(M), s4(M)])] } };
})();

const DRAWQ = false;
