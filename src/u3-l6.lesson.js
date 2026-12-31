// U3-L6 Forming and solving inequalities: lesson-specific interactive code (bar models with x on both sides, and contexts)
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SY3 = ["<", "≤", ">", "≥"];
const OPS3 = { "<": (a, b) => a < b, "≤": (a, b) => a <= b, ">": (a, b) => a > b, "≥": (a, b) => a >= b };
const FLIP3 = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
const FMT3 = (v) => NEG3(+(+v).toFixed(2));
const KX3 = (k, c = 0, v = "x") => { const t = k === 0 ? "" : `${k === 1 ? "" : k}${v}`; return t ? `${t}${c > 0 ? ` + ${c}` : c < 0 ? ` − ${-c}` : ""}` : NEG3(c); }; // "3x + 2", "x − 4", "7"
const SET3 = (sym, n) => (sym === ">" ? GT(n) : sym === "≥" ? GE(n) : sym === "<" ? LT(n) : LE(n));
const WORDS3 = [["less than", "<"], ["at most", "≤"], ["more than", ">"], ["at least", "≥"]];
// a bar model of a·x + c (top) against b·x + d (bottom), with x drawn at a value that agrees with the symbol
const XV3 = (a, c, b, d, sym) => { const B = (d - c) / (a - b); for (const t of [B * 1.3, B * 0.75, B + 2, B * 0.5, B + 4, 1, 3]) if (t > 0.4 && OPS3[sym](a * t + c, b * t + d) && Math.abs(a * t + c - b * t - d) > 0.3) return t; return Math.max(1, B); };
const IBAR2 = (a, c, b, d, sym, labels, v = "x") => { const w = XV3(a, c, b, d, sym), row = (k, n) => [...Array.from({ length: k }, () => ({ w, t: v, c: "accent1" })), ...(n ? [{ w: n, t: String(n), c: "accent4" }] : [])];
  return BMOD([[labels ? labels[0] : KX3(a, c, v), row(a, c)], [labels ? labels[1] : KX3(b, d, v), row(b, d)]], { top: `${KX3(a, c, v)} ${sym} ${KX3(b, d, v)}` }); };

// ---------- explorer: the bar leveller ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const P_ = (a, c, b, d, sym, extra) => ({ a, c, b, d, sym, ...extra });
  const STEPS = [
    P_(2, 3, 1, 7, ">", { t: "Take an x off both", win: "Take an x off both bars and the top bar is still the longer one: x + 3 > 7. Then take 3 off: x > 4." }),
    P_(3, 1, 1, 9, "<", { t: "Then share", win: "3x + 1 < x + 9 becomes 2x + 1 < 9, then 2x < 8. Share between the two x bars: x < 4." }),
    P_(5, 4, 2, 13, "≤", { t: "Take off two x's", win: "Take 2x off both bars: 3x + 4 ≤ 13. Then 3x ≤ 9, so x ≤ 3." }),
    P_(1, 12, 3, 2, ">", { t: "More x's on the bottom", win: "Take the smaller number of x's off: 12 > 2x + 2. Then 10 > 2x, so 5 > x. That says x < 5: every value below 5 works." }),
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div style="display:flex;gap:14px;align-items:baseline;flex-wrap:wrap;background:#FFF8E6;border-radius:14px;padding:8px 14px"><span data-ineq style="font-size:34px;font-weight:900"></span></div>
      <div data-g style="background:#fff;border-radius:16px;padding:6px;margin-top:8px"></div>
      <div style="display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:8px;font-size:20px;font-weight:800">
        <button type="button" data-b2="takex">Take an x off both bars</button><button type="button" data-b2="take">Take the number off both bars</button><button type="button" data-b2="share">Share between the x bars</button></div>
      <div data-log style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:10px;min-height:36px;font-size:18px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:17px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:4em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b2="next">Next step</button><button type="button" data-b2="free">Skip to free play</button><button type="button" data-b2="new">New inequality</button><button type="button" data-b2="again">Start this one again</button><button type="button" data-b2="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, P = null, st = null, log = [], fb = "", done = false, xw = 1, tot0 = 1;
  const line = () => `${KX3(st.a, st.c)} ${P.sym} ${KX3(st.b, st.d)}`;
  function load(p) { P = p; st = { a: p.a, c: p.c, b: p.b, d: p.d }; xw = XV3(p.a, p.c, p.b, p.d, p.sym); tot0 = Math.max(p.a * xw + p.c, p.b * xw + p.d, 0.5); log = [line()]; fb = ""; done = false; }
  function svg() {
    const W = 640, bh = 46, x0 = 112, rows = [[st.a, st.c, 30], [st.b, st.d, 92]], u = (W - x0 - 20) / tot0; // the scale stays the same, so both bars visibly lose the same amount
    let g = `<svg viewBox="0 0 ${W} 150" style="width:100%;height:auto;display:block" role="img" aria-label="Bar model of ${esc(line())}">`;
    rows.forEach(([k, n, y]) => { g += `<text x="${x0 - 12}" y="${y + bh / 2 + 7}" text-anchor="end" font-size="20" font-weight="900" fill="#23264A">${esc(KX3(k, n))}</text>`; let x = x0;
      for (let i = 0; i < k; i++) { g += `<rect x="${x}" y="${y}" width="${xw * u}" height="${bh}" fill="${COL.accent1 || "#4A6CF7"}" fill-opacity="0.8" stroke="#23264A" stroke-width="2"/><text x="${x + (xw * u) / 2}" y="${y + bh / 2 + 7}" text-anchor="middle" font-size="20" font-weight="900" fill="#23264A">x</text>`; x += xw * u; }
      if (n) g += `<rect x="${x}" y="${y}" width="${n * u}" height="${bh}" fill="${COL.accent4 || "#F2B33D"}" fill-opacity="0.8" stroke="#23264A" stroke-width="2"/><text x="${x + (n * u) / 2}" y="${y + bh / 2 + 7}" text-anchor="middle" font-size="20" font-weight="900" fill="#23264A">${esc(FMT3(n))}</text>`; });
    g += `<text x="${W - 10}" y="20" text-anchor="end" font-size="16" font-weight="800" fill="#4B5563">${P.sym === "<" || P.sym === "≤" ? "top bar shorter" : "top bar longer"}${P.sym === "≤" || P.sym === "≥" ? " (or equal)" : ""}</text>`;
    return g + `</svg>`; }
  const xSide = () => (st.a === 1 && !st.c && !st.b ? "top" : st.b === 1 && !st.d && !st.a ? "bottom" : null);
  const answer = () => { const s = xSide() === "top" ? P.sym : FLIP3[P.sym], n = xSide() === "top" ? st.d : st.c; return { s, n }; };
  function render() {
    q("[data-ineq]").innerHTML = tex(line()); q("[data-g]").innerHTML = svg();
    q("[data-log]").innerHTML = log.map((l, i) => `<span style="padding:4px 10px;border-radius:999px;font-weight:800;background:${i === log.length - 1 ? "#FFF0C2" : "#EEF1F6"}">${tex(l)}</span>`).join(`<span style="align-self:center">→</span>`);
    if (done) { const A = answer(); q("[data-log]").innerHTML += `<div style="width:100%;margin-top:6px">${graph(INL(Math.floor(A.n) - 4, Math.ceil(A.n) + 4, [SET3(A.s, A.n)]), 420)}</div>`; }
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = done ? (freeMode ? "Solved. Press New inequality for another." : "Solved. Then press Next step.") : "Make the same change to both bars until x is on its own.";
    ["takex", "take", "share"].forEach((k) => (q(`[data-b2="${k}"]`).disabled = done));
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !done; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; }
  const keep = () => `The ${P.sym === "<" || P.sym === "≤" ? "top bar is still the shorter one" : "top bar is still the longer one"}, so the symbol stays ${P.sym}.`;
  function finish() { if (!xSide()) return; done = true; const A = answer();
    fb += xSide() === "bottom" ? `<br>${tex(`${FMT3(A.n)} ${P.sym} x`)} says the same as ${tex(`x ${A.s} ${FMT3(A.n)}`)}.` : `<br>${tex(`x ${A.s} ${FMT3(A.n)}`)}: every value ${A.s === "<" ? "below" : A.s === "≤" ? "up to and including" : A.s === ">" ? "above" : "from"} ${FMT3(A.n)}${A.s === "≥" ? " upwards" : ""} works.`;
    if (!freeMode) fb += `<br><b>${tex(STEPS[step].win)}</b>`; }
  function takex() {
    if (!st.a || !st.b) { fb = `Only one bar has x's in it now, so there's no x to take off both. ${st.c && st.d ? "Take the number off both bars next." : "Share between the x bars next."}`; return; }
    st.a--; st.b--; log.push(line()); fb = `Take an x off both bars: the bars change by the same amount. ${keep()}`; finish(); }
  function take() {
    if (!st.c || !st.d) { fb = `${!st.c ? "The top" : "The bottom"} bar has no number to take off. ${st.a && st.b ? "Take an x off both bars first." : ""}`; return; }
    const m = Math.min(st.c, st.d); st.c -= m; st.d -= m; log.push(line()); fb = `Take ${FMT3(m)} off both bars. ${keep()}`; finish(); }
  function share() {
    if (st.a && st.b) { fb = "Both bars still have x's. Take the x's off first, so they are all in one bar."; return; }
    const top = st.a > 0, k = top ? st.a : st.b, n = top ? st.c : st.d;
    if (n) { fb = `Share now and you'd have to share the ${FMT3(n)} too. Take the number off first, so the bar is only x's.`; return; }
    if (k <= 1) { fb = "There's only one x bar: nothing to share."; return; }
    const o = top ? st.d : st.c, r = o / k; if (top) { st.a = 1; st.d = r; } else { st.b = 1; st.c = r; }
    log.push(line()); fb = `Share between the ${k} x bars: ${tex(`${FMT3(o)} ÷ ${k} = ${FMT3(r)}`)}. Dividing by a positive number keeps the symbol.`; finish(); }
  const rnd = () => { const R = Math.random, i = (lo, hi) => lo + Math.floor(R() * (hi - lo + 1)); let a, b; do { a = i(1, 5); b = i(1, 5); } while (a === b);
    const k = Math.abs(a - b), B = i(1, 8) + (k % 2 === 0 && R() < 0.3 ? 0.5 : 0), sym = SY3[i(0, 3)];
    if (a > b) { const c = i(0, 9); return P_(a, c, b, k * B + c, sym, {}); } const d = i(0, 6); return P_(a, k * B + d, b, d, sym, {}); };
  host.querySelectorAll("[data-b2]").forEach((el) => (el.onclick = () => { const k = el.dataset.b2;
    if (k === "takex" && !done) takex();
    if (k === "take" && !done) take();
    if (k === "share" && !done) share();
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; load(rnd()); } else load(STEPS[step]); }
    if (k === "free") { freeMode = true; load(rnd()); }
    if (k === "new") load(rnd());
    if (k === "again") load(P);
    if (k === "guide") { freeMode = false; step = 0; load(STEPS[0]); }
    render(); }));
  load(STEPS[0]); render();
}

// ---------- key words (animated) ----------
const TAXI3 = (m = 4) => BMOD([["Taxi A", [{ w: 5, t: "5", c: "accent4" }, ...Array.from({ length: 3 }, () => ({ w: m, t: "m", c: "accent1" }))]], ["Taxi B", [{ w: 11, t: "11", c: "accent4" }, ...Array.from({ length: 2 }, () => ({ w: m, t: "m", c: "accent1" }))]]]);
const KWVIZ = {
  unknown: (t) => { const x = 2 + (Math.floor(t / 1.1) % 4), ok = 3 * x + 1 < x + 9; return { spec: INL(0, 8, [LT(4)], { marks: [{ v: x, t: ok ? "✓" : "✗", c: ok ? "#0F6E5C" : "#C2412D" }] }), cap: `x = ${x}: ${3 * x + 1} < ${x + 9}? ${ok ? "✓" : "✗"}` }; },
  expression: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: IBAR2(3, 5, 1, 17, ">", ["Ali", "Bea"]), cap: ["3x + 5: Ali's sweets", "x + 17: Bea's sweets", "two expressions, one inequality"][k] }; },
  form: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: IBAR2(3, 5, 1, 17, ">", ["Ali", "Bea"]), cap: ["Ali has more than Bea", "Ali: 3x + 5, Bea: x + 17", "3x + 5 > x + 17"][k] }; },
  context: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: TAXI3(), cap: ["Taxi A: £5 plus £3 a mile", "Taxi B: £11 plus £2 a mile", "A is cheaper: 5 + 3m < 11 + 2m"][k] }; },
  cheaper: (t) => { const k = Math.floor(t / 1.3) % 2; return { spec: INL(0, 10, [GT(5)]), cap: k ? "plan A is cheaper when n > 5" : "cheaper: 10 + 2n < 4n" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  both: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: k === 0 ? IBAR2(3, 1, 1, 9, "<") : k === 1 ? IBAR2(2, 1, 0, 9, "<") : INL(0, 8, [LT(4)]), step: ["3x + 1 < x + 9", "2x + 1 < 9", "x < 4"][k], cap: ["x in both bars", "take an x off both", "take 1 off, then share"][k] }; },
  context: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: k < 2 ? TAXI3() : INL(0, 10, [LT(6)]), step: ["two fares", "5 + 3m < 11 + 2m", "m < 6"][k], cap: ["write each fare with m", "cheaper means less than", "take 2m off, then 5"][k] }; },
};

// ---------- similar questions ----------
const C3 = (sym, label = "x") => ({ t: "choice", opts: SY3, v: SY3.indexOf(sym), label });
const N3 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const SOLP3 = (sym, n, label = "x") => [C3(sym, label), N3(n, "number")];
const NAMES3 = [["Amy", "Ben"], ["Sam", "Tom"], ["Kit", "Lou"], ["Ada", "Bo"], ["Cal", "Dee"], ["Mia", "Raj"], ["Zoe", "Ali"], ["Leo", "Nia"]];
const BAGS3 = (k, what) => `${k} ${k === 1 ? what.replace(/(es|s)$/, "") : what}`; // "1 bag", "3 bags", "1 box", "2 boxes"
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    // a·x + c sym b·x + d → the answer as the symbol for x and the boundary
    const solve = (a, c, b, d, sym) => ({ s: a > b ? sym : FLIP3[sym], n: (d - c) / (a - b) });
    const both = (a, c, b, d, sym, o = {}) => { const S = solve(a, c, b, d, sym); return { q: `${o.pre || "Solve"} ${KX3(a, c)} ${sym} ${KX3(b, d)}.`, a: `x ${S.s} ${FMT3(S.n)}`, parts: SOLP3(S.s, S.n) }; };
    const G = {
      "0-green-0": () => { const b = int(1, 3), c = int(1, 9), B = int(2, 9), d = B + c, sym = pick([">", "<"]); return { q: `Use the bar model. Take ${KX3(b)} off both bars: ${KX3(1, c)} is ${sym === ">" ? "more" : "less"} than what?`, a: String(d), parts: [N3(d, "Number")], graph: IBAR2(b + 1, c, b, d, sym) }; },
      "0-green-1": () => { const b = int(1, 3), c = int(1, 9), B = int(2, 9); return both(b + 1, c, b, B + c, pick(SY3)); },
      "0-green-2": () => { const b = int(2, 6), c = int(1, 9), B = int(2, 12); return both(b + 1, c, b, B + c, pick(SY3)); },
      "0-green-3": () => { const b = 1, c = int(1, 12), B = int(1, 9); return both(2, c, b, B + c, pick(SY3)); },
      "0-green-4": () => { const b = int(1, 5), B = int(2, 12); return both(b + 1, 0, b, B, pick(SY3)); },
      "0-yellow-0": () => { const b = int(1, 3), a = b + 2, c = int(1, 9), B = int(2, 9); return both(a, c, b, 2 * B + c, pick(SY3)); },
      "0-yellow-1": () => { const b = int(1, 4), a = b + 3, c = int(1, 9), B = int(2, 9); return both(a, c, b, 3 * B + c, pick(SY3)); },
      "0-yellow-2": () => { const b = int(1, 3), k = int(2, 3), c = int(1, 9), B = int(2, 9), d = k * B - c; if (d <= 0) return null; return both(b + k, -c, b, d, pick(SY3)); },
      "0-yellow-3": () => { const a = int(1, 2), k = int(2, 3), d = int(1, 9), B = int(2, 8); return both(a, k * B + d, a + k, d, pick(SY3)); },
      "0-yellow-4": () => { const b = int(1, 3), k = pick([2, 4]), B = int(1, 4) + 0.5, c = int(1, 9), d = k * B + c; return both(b + k, c, b, d, pick(SY3)); },
      "0-red-0": () => { const b = int(1, 4), k = pick([2, 4]), B = int(1, 6) + 0.5, c = int(1, 9), d = k * B - c; if (d <= 0 || !Number.isInteger(d)) return null; return both(b + k, -c, b, d, pick(SY3)); },
      "0-red-1": () => { const k = int(2, 3), p = int(1, 5), B = int(2, 8), q = (k - 1) * B + k * p, sym = pick(SY3), S = { s: sym, n: B }; return { q: `Solve ${k}(x + ${p}) ${sym} x + ${q}.`, a: `x ${S.s} ${B}`, parts: SOLP3(S.s, S.n) }; },
      "0-red-2": () => { const k = int(2, 3), m = k + int(2, 3), p = int(1, 4), B = int(2, 8), qq = (m - k) * B - k * p; if (qq <= 0) return null; const sym = pick(SY3); return { q: `Solve ${k}(x + ${p}) ${sym} ${KX3(m, -qq)}.`, a: `x ${FLIP3[sym]} ${B}`, parts: SOLP3(FLIP3[sym], B) }; },
      "0-red-3": () => { const b = int(1, 3), k = int(2, 4), c = int(1, 9), d = c + int(3, 20), big = R() < 0.5; const n = (d - c) / k, v = big ? Math.floor(n) + 1 : Math.ceil(n) - 1; return { q: `x is an integer and ${KX3(b + k, c)} ${big ? ">" : "<"} ${KX3(b, d)}. What is the ${big ? "smallest" : "largest"} value x can take?`, a: String(v), parts: [N3(v, "x")] }; },
      "0-red-4": () => { const k = int(2, 3), a = k + int(1, 3), p = int(1, 5), B = int(2, 8), c = k * p - (a - k) * B; if (c <= 0) return null; const sym = pick(SY3); return { q: `Solve ${KX3(a, c)} ${sym} ${k}(x + ${p}).`, a: `x ${sym} ${B}`, parts: SOLP3(sym, B) }; },
      "1-green-0": () => { const [nm] = pick(NAMES3), p = int(3, 9), n = int(3, 9), M = p * n; return { q: `Tickets cost £${p} each. ${nm} has at most £${M}. Solve for the number of tickets, t.`, a: `${p}t ≤ ${M}, so t ≤ ${n}`, parts: SOLP3("≤", n, "t") }; },
      "1-green-1": () => { const a = int(2, 6), b = int(2, 4), n = int(3, 9), F = a + b * n; return { q: `A taxi costs £${a} plus £${b} a mile. The fare is less than £${F}. Solve for the miles, m.`, a: `${a} + ${b}m < ${F}, so m < ${n}`, parts: SOLP3("<", n, "m") }; },
      "1-green-2": () => { const [p1, p2] = pick(NAMES3), j = int(1, 2), k = j + 1, c = int(1, 6), B = int(2, 9), d = c + B; return { q: `${p1} has ${BAGS3(k, "bags")} of x sweets and ${c} more. ${p2} has ${BAGS3(j, "bags")} and ${d} more. ${p1} has more. Solve ${KX3(k, c)} > ${KX3(j, d)}.`, a: `x > ${B}`, parts: SOLP3(">", B), graph: IBAR2(k, c, j, d, ">", [p1, p2]) }; },
      "1-green-3": () => { const [p1, p2] = pick(NAMES3), j = int(1, 2), k = j + 2, B = int(2, 9), d = 2 * B; return { q: `${p1} has ${BAGS3(k, "bags")} of x marbles. ${p2} has ${BAGS3(j, "bags")} and ${d} more. ${p1} has fewer. Solve ${KX3(k)} < ${KX3(j, d)}.`, a: `x < ${B}`, parts: SOLP3("<", B) }; },
      "1-green-4": () => { const p = int(1, 3), qd = int(1, 3), q = p + qd, B = int(3, 12), F = qd * B; return { q: `Plan A: £${F} plus £${p} a day. Plan B: £${q} a day. Solve ${F} + ${KX3(p, 0, "d")} < ${q}d to find when A is cheaper.`, a: `d > ${B}`, parts: SOLP3(">", B, "d") }; },
      "1-yellow-0": () => { const [nm] = pick(NAMES3), J = int(10, 30), v = int(3, 8), n = int(4, 12), M = J + v * n + int(0, v - 1); return { q: `A gym costs £${J} to join plus £${v} a visit. ${nm} has £${M}. Find the greatest number of visits.`, a: String(n), parts: [N3(n, "Visits")] }; },
      "1-yellow-1": () => { const [p1, p2] = pick(NAMES3), j = int(1, 3), k = j + 2, c = int(1, 6), B = int(2, 8), d = c + 2 * B; return { q: `${p1} has ${BAGS3(k, "boxes")} of x pens and ${c} more. ${p2} has ${BAGS3(j, "boxes")} and ${d} more. ${p1} has more. Solve for x.`, a: `${KX3(k, c)} > ${KX3(j, d)}, so x > ${B}`, parts: SOLP3(">", B) }; },
      "1-yellow-2": () => { const p = int(1, 3), qd = int(1, 2), q = p + qd, B = int(3, 10), F = qd * B; return { q: `Taxi A: £${F} plus £${p} a mile. Taxi B: £${q} a mile. For how many miles, m, is taxi A cheaper?`, a: `${F} + ${KX3(p, 0, "m")} < ${q}m, so m > ${B}`, parts: SOLP3(">", B, "m") }; },
      "1-yellow-3": () => { const j = int(1, 2), k = j + int(1, 2), c = int(1, 5), B = int(2, 8), d = c + (k - j) * B; return { q: `A rectangle's length, (${KX3(k, c)}) cm, is more than its width, (${KX3(j, d)}) cm. Solve for x.`, a: `${KX3(k, c)} > ${KX3(j, d)}, so x > ${B}`, parts: SOLP3(">", B) }; },
      "1-yellow-4": () => { const p = int(1, 4), qd = int(1, 2), q = p + qd, B = int(3, 9), F = qd * B; return { q: `Shop A: pens £${p} each plus £${F} delivery. Shop B: pens £${q} each. For how many pens, n, is shop B cheaper?`, a: `${q}n < ${KX3(p, F, "n")}, so n < ${B}`, parts: SOLP3("<", B, "n") }; },
      "1-red-0": () => { const p = int(1, 4), qd = int(2, 3), q = p + qd, F = int(5, 30), g = Math.ceil(F / qd) - 1; if (g < 1) return null; return { q: `Plan A: £${F} plus £${p} per GB. Plan B: £${q} per GB. B is cheaper for up to how many whole GB?`, a: String(g), parts: [N3(g, "Gigabytes")] }; },
      "1-red-1": () => { const j = int(1, 3), k = j + int(1, 3), c = int(1, 4) * 10, B = int(1, 4) * 10, d = c + (k - j) * B; return { q: `Two angles are ${KX3(k, c)} and ${KX3(j, d)}. The first is bigger. Solve for x.`, a: `${KX3(k, c)} > ${KX3(j, d)}, so x > ${B}`, parts: SOLP3(">", B) }; },
      "1-red-2": () => { const [p1, p2] = pick(NAMES3), p = int(2, 6), qd = int(2, 5), q = p + qd, S = int(4, 12) * 5, w = Math.floor(S / qd) + 1; return { q: `${p1} has £${S} and saves £${p} a week. ${p2} saves £${q} a week from £0. After how many whole weeks does ${p2} have more?`, a: String(w), parts: [N3(w, "Weeks")] }; },
      "1-red-3": () => { const a = int(1, 4), b = int(3, 9), c = int(1, 5), B = b + c - 2 * a; if (B <= 0) return null; return { q: `A square has side (x + ${a}) cm. A rectangle is (x + ${b}) cm by ${c} cm. The square's perimeter is longer. Solve for x.`, a: `${KX3(4, 4 * a)} > ${KX3(2, 2 * b + 2 * c)}, so x > ${B}`, parts: SOLP3(">", B) }; },
      "1-red-4": () => { const p = int(2, 4) * 5, qd = int(1, 2) * 5, q = p + qd, B = int(2, 6), F2 = int(1, 6) * 5, F1 = F2 + qd * B; return { q: `Hire A: £${F1} plus £${p} a day. B: £${F2} plus £${q} a day. For how many days, d, is A cheaper?`, a: `${F1} + ${p}d < ${F2} + ${q}d, so d > ${B}`, parts: SOLP3(">", B, "d") }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Taking the same x's off both bars leaves the numbers as they were.", look: [/bar model/] }, "0-green-1": { how: 0, t: "Take the smaller number of x's off both sides, then the number.", look: [/Solve/] },
    "0-green-2": { how: 0, t: "Take the x's off the side with fewer, then take the number off.", look: [/Solve/] }, "0-green-3": { how: 0, t: "Take x off both sides, then the number.", look: [/Solve/] },
    "0-green-4": { how: 0, t: "Take the smaller x term off both sides: x is left on one side.", look: [/Solve/] },
    "0-yellow-0": { how: 1, t: "Take the x's off, then the number, then share between the x's left.", look: [/Solve/] }, "0-yellow-1": { how: 1, t: "Take the smaller x term off both sides, then the number, then share.", look: [/Solve/] },
    "0-yellow-2": { how: 1, t: "Take the x's off, then add the number to both sides, then share.", look: [/Solve/] }, "0-yellow-3": { how: 2, t: "More x's on the right: take the left's x's off both sides. Then read the answer from the x side.", look: [/Solve/] },
    "0-yellow-4": { how: 1, t: "The boundary may not be a whole number.", look: [/Solve/] },
    "0-red-0": { how: 1, t: "Take the x's off, add the number to both sides, then share. The boundary is a decimal.", look: [/Solve/] }, "0-red-1": { how: 1, t: "Expand the bracket first, then take x off both sides.", look: [/Solve/] },
    "0-red-2": { how: 2, t: "Expand the bracket. More x's on the right: take the left's x's off both sides.", look: [/Solve/] }, "0-red-3": { how: 1, t: "Solve, then step to the nearest whole number that keeps it true.", look: [/integer/] },
    "0-red-4": { how: 1, t: "Expand the bracket, then take the smaller x term off both sides.", look: [/Solve/] },
    "1-green-0": { how: 0, t: "Cost of t tickets: price × t. ‘At most’ is ≤.", look: [/at most/] }, "1-green-1": { how: 0, t: "Fare: the fixed charge plus the cost per mile × m.", look: [/taxi/] },
    "1-green-2": { how: 1, t: "Take the smaller number of x's off both sides, then the number.", look: [/Solve/] }, "1-green-3": { how: 1, t: "Take the smaller x term off both sides, then share.", look: [/Solve/] },
    "1-green-4": { how: 2, t: "Take the smaller d term off both sides, then share.", look: [/cheaper/] },
    "1-yellow-0": { how: 0, t: "Join fee plus visits × price is at most the money. Solve, then round down.", look: [/gym/] }, "1-yellow-1": { how: 1, t: "Write each person's pens with x, then ‘more’ gives >.", look: [/more/] },
    "1-yellow-2": { how: 2, t: "Write each fare with m. Cheaper means less than.", look: [/cheaper/] }, "1-yellow-3": { how: 1, t: "Length > width. Take the smaller x term off both sides.", look: [/length/] },
    "1-yellow-4": { how: 2, t: "Shop B's cost is less than shop A's.", look: [/cheaper/] },
    "1-red-0": { how: 2, t: "B cheaper: B's cost < A's cost. Solve, then the greatest whole number that keeps it true.", look: [/cheaper/] }, "1-red-1": { how: 1, t: "The first angle > the second.", look: [/bigger/] },
    "1-red-2": { how: 1, t: "Write each amount after w weeks. The second is more than the first.", look: [/weeks/] }, "1-red-3": { how: 1, t: "Square: 4 lots of the side. Rectangle: 2 lots of each side.", look: [/perimeter/] },
    "1-red-4": { how: 2, t: "Hire A's cost < hire B's cost. Take the smaller d term off both sides.", look: [/cheaper/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Forming and solving inequalities", intro: "A new question every time. Pick your level.", visLabel: "Show the bar model",
  note: "Easy: the boundary with x on both sides. Medium: the largest whole number. Hard: when one deal is cheaper.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const b = int(1, 3), k = int(1, 3), c = int(1, 9), B = int(2, 9), d = k * B + c, sym = SY3[int(0, 3)]; return { q: `Solve ${KX3(b + k, c)} ${sym} ${KX3(b, d)}. What is the boundary?`, ans: B, work: `Take ${KX3(b)} off both sides: ${KX3(k, c)} ${sym} ${d}, so ${KX3(k)} ${sym} ${k * B} and x ${sym} ${B}.`, spec: IBAR2(b + k, c, b, d, sym) }; }
    if (level === "medium") { const b = int(1, 3), k = int(2, 4), c = int(1, 9), d = c + int(3, 20), n = (d - c) / k, v = Math.ceil(n) - 1; return { q: `x is an integer and ${KX3(b + k, c)} < ${KX3(b, d)}. What is the largest value x can take?`, ans: v, work: `${KX3(k, c)} < ${d}, so ${KX3(k)} < ${d - c} and x < ${FMT3(n)}: ${v}.`, spec: IBAR2(b + k, c, b, d, "<") }; }
    const p = int(1, 4), qd = int(1, 3), q = p + qd, B = int(3, 12), F = qd * B;
    return { q: `Deal A costs £${F} plus £${p} a month. Deal B costs £${q} a month. Deal A is cheaper after how many months? Give the boundary.`, ans: B, work: `${F} + ${p}m < ${q}m, so ${F} < ${qd === 1 ? "" : qd}m and m > ${B}.`, spec: IBAR2(p, F, q, 0, "<", ["Deal A", "Deal B"], "m") };
  },
});

const GRAPHQ = { "0-green": 0 };
const PRACTICE_VIS = { title: "practice bar model", sub: "Bronze 1 uses this bar model.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }] };

// ---------- Build it up: which deal is cheaper? ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1)), p = i(1, 3), qd = i(1, 3), B = i(3, 10); return { p, q: p + qd, qd, B, F: qd * B }; };
  const s1 = (M) => ({ kind: "pick", label: "Plan A's cost for n gigabytes is", options: [{ t: `${M.F} + ${M.p === 1 ? "" : M.p}n`, v: "a" }, { t: `${M.F + M.p}n`, v: "b" }, { t: `${M.F}n + ${M.p}`, v: "c" }], ans: "a", why: () => `£${M.F}, plus £${M.p} for each gigabyte`, hint: "the fixed charge plus the price per gigabyte" });
  const s2 = (M) => ({ kind: "pick", label: "Plan A is cheaper, so", options: [{ t: `${M.F} + ${M.p === 1 ? "" : M.p}n < ${M.q}n`, v: "a" }, { t: `${M.F} + ${M.p === 1 ? "" : M.p}n > ${M.q}n`, v: "b" }, { t: `${M.q}n < ${M.F} + ${M.p === 1 ? "" : M.p}n`, v: "c" }], ans: "a", why: () => "cheaper: A's cost is less than B's", hint: "cheaper means less than" });
  const s3 = (M) => ({ kind: "num", ans: M.qd, label: `Take ${M.p === 1 ? "" : M.p}n off both sides: ${M.F} < how many n's?`, why: () => `${M.q}n − ${M.p}n = ${M.qd}n`, hint: `${M.q} − ${M.p}` });
  const s4 = (M) => ({ kind: "num", ans: M.B, label: "So n is more than", why: () => `${M.F} ÷ ${M.qd} = ${M.B}: n > ${M.B}`, hint: `${M.F} ÷ ${M.qd}` });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Plan A costs £${M.F} plus £${M.p} a gigabyte. Plan B costs £${M.q} a gigabyte. For how many gigabytes, n, is plan A cheaper?`, spec: IBAR2(M.p, M.F, M.q, 0, "<", ["Plan A", "Plan B"], "n"), steps: steps(M) }; } });
  return { 1: { title: "which plan is cheaper?", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The cost", "New: write the cost with n", (M) => [s1(M)]), card("The inequality", "New: cheaper means less than", (M) => [s1(M), s2(M)]), card("Solve", "New: take n off both sides, then share", (M) => [s1(M), s2(M), s3(M), s4(M)])] } };
})();

const DRAWQ = false;
