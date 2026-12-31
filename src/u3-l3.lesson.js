// U3-L3 Further inequalities: lesson-specific interactive code (transforming inequalities by translating and scaling)
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SY3 = ["<", "≤", ">", "≥"];
const SET3 = (sym, n) => (sym === ">" ? GT(n) : sym === "≥" ? GE(n) : sym === "<" ? LT(n) : LE(n));
const FMT3 = (v) => NEG3(+(+v).toFixed(2));
const PAR3 = (v) => (v < 0 ? `(${FMT3(v)})` : FMT3(v));
const OKC3 = "#0F6E5C";
// the expression a·x + b ("x + 3", "2x", "3x − 1", "x ÷ 2"); a > 0
const EXP3 = (a, b, v = "x") => `${a === 1 ? "" : a === 0.5 ? "" : FMT3(a)}${v}${a === 0.5 ? " ÷ 2" : ""}${b > 0 ? ` + ${FMT3(b)}` : b < 0 ? ` − ${FMT3(-b)}` : ""}`;
const MAP3 = (a, b) => (x) => a * x + b;
// a set { a, ao, b, bo } moved by a·x + b (a > 0 keeps the symbols)
const TSET3 = (s, a, b) => ({ a: s.a === null || s.a === undefined ? null : a * s.a + b, ao: s.ao, b: s.b === null || s.b === undefined ? null : a * s.b + b, bo: s.bo });
const ENDS3 = (s) => [s.a, s.b].filter((e) => e !== null && e !== undefined);

// ---------- explorer: the transformer ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const P_ = (s, a, b, extra) => ({ s, a, b, ...extra });
  const STEPS = [
    P_(BTW(1, true, 4, false), 1, 3, { t: "Adding", win: "Every value moved 3 to the right: 4 < x + 3 ≤ 7. The circles are the same kind, and the set is still 3 wide." }),
    P_(GE(-2), 1, -5, { t: "Subtracting", win: "Subtracting 5 moves every value 5 to the left: x − 5 ≥ −7. The filled circle stays filled, and the arrow still points right." }),
    P_(BTW(-1, false, 3, true), 2, 0, { t: "Multiplying", win: "Doubling sends −1 to −2 and 3 to 6: −2 ≤ 2x < 6. The symbols stay the same, but the set is now twice as wide (8 instead of 4)." }),
    P_(BTW(0, true, 3, true), 2, 1, { t: "Two steps", win: "Scale, then translate: 0 < 2x < 6, then 1 < 2x + 1 < 7. The width doubles (3 to 6); adding 1 doesn't change it." }),
  ];
  const LO = -12, HI = 20, W = 780, pad = 76, Hh = 230, y1 = 70, y2 = 178, X = (v) => pad + ((v - LO) / (HI - LO)) * (W - pad - 24);
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div style="display:flex;gap:14px;align-items:baseline;flex-wrap:wrap;background:#FFF8E6;border-radius:14px;padding:8px 14px"><span data-ineq style="font-size:30px;font-weight:900"></span><span data-calc style="font-size:20px;font-weight:700;color:#4B5563"></span></div>
      <div data-g style="background:#fff;border-radius:16px;padding:4px;margin-top:8px;touch-action:none;cursor:pointer"></div>
      <div style="display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:6px;font-size:20px;font-weight:800">
        <label>x = <input data-v type="range" step="0.5" value="0" style="width:220px;vertical-align:middle"></label><span data-vv style="min-width:3em"></span>
        <button type="button" data-b2="test">Send it across</button><button type="button" data-b2="show">Show the new set</button></div>
      <div data-chips style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:8px;min-height:34px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:17px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:4em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b2="next">Next step</button><button type="button" data-b2="free">Skip to free play</button><button type="button" data-b2="new">New example</button><button type="button" data-b2="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), slider = q("[data-v]");
  let step = 0, freeMode = false, P = null, sent = [], shown = false, fb = "";
  // the slider runs over values whose image stays on the drawn line
  function load(p) { P = p; sent = []; shown = false; fb = "";
    const lo = Math.max(-8, Math.ceil(((LO - P.b) / P.a) * 2) / 2), hi = Math.min(10, Math.floor(((HI - P.b) / P.a) * 2) / 2);
    slider.min = lo; slider.max = hi; slider.value = Math.max(lo, Math.min(hi, 0)); }
  const val = () => +slider.value, f = () => MAP3(P.a, P.b), lab = () => EXP3(P.a, P.b);
  const met = () => sent.length >= 3 && ENDS3(P.s).every((e) => sent.some((t) => t.v === e));
  function line(y, s, label, show, c) {
    let g = `<text x="10" y="${y + 6}" font-size="20" font-weight="900" fill="${c}">${esc(label)}</text><line x1="${pad - 8}" y1="${y}" x2="${W - 14}" y2="${y}" stroke="#23264A" stroke-width="2.5" stroke-linecap="round"/>`;
    for (let k = LO; k <= HI; k++) { const big = k % 2 === 0; g += `<line x1="${X(k)}" y1="${y - (big ? 7 : 4)}" x2="${X(k)}" y2="${y + (big ? 7 : 4)}" stroke="#23264A" stroke-width="${big ? 2 : 1.2}"/>`; if (big) g += `<text x="${X(k)}" y="${y + 26}" text-anchor="middle" font-size="15" font-weight="700" fill="#23264A">${NEG3(k)}</text>`; }
    if (show) { const yy = y - 26, hasA = s.a !== null && s.a !== undefined, hasB = s.b !== null && s.b !== undefined, x1 = hasA ? X(s.a) : pad - 6, x2 = hasB ? X(s.b) : W - 16;
      g += `<line x1="${hasA ? x1 + 9 : x1 + 12}" y1="${yy}" x2="${hasB ? x2 - 9 : x2 - 12}" y2="${yy}" stroke="${c}" stroke-width="7"/>`;
      if (!hasA) g += `<path d="M ${x1 - 6} ${yy} l 20 -12 v 24 z" fill="${c}"/>`; if (!hasB) g += `<path d="M ${x2 + 6} ${yy} l -20 -12 v 24 z" fill="${c}"/>`;
      [[hasA, s.a, s.ao], [hasB, s.b, s.bo]].forEach(([has, e, open]) => { if (has) g += `<circle cx="${X(e)}" cy="${yy}" r="9" fill="${open ? "#fff" : c}" stroke="${c}" stroke-width="4"/>`; }); }
    return g; }
  function svg() {
    const v = val(), w = f()(v);
    let g = `<svg viewBox="0 0 ${W} ${Hh}" style="width:100%;height:auto;display:block" role="img" aria-label="Two number lines: x and ${lab()}">`;
    g += line(y1, P.s, "x", true, "#3E64E0") + line(y2, TSET3(P.s, P.a, P.b), lab(), shown, "#0F9D8A");
    sent.forEach((t) => (g += `<line x1="${X(t.v)}" y1="${y1 + 4}" x2="${X(t.w)}" y2="${y2 - 4}" stroke="#9AA3B8" stroke-width="1.5" stroke-dasharray="4 4"/><circle cx="${X(t.v)}" cy="${y1}" r="5" fill="#23264A"/><circle cx="${X(t.w)}" cy="${y2}" r="5" fill="#23264A"/>`));
    g += `<line x1="${X(v)}" y1="${y1 + 4}" x2="${X(w)}" y2="${y2 - 6}" stroke="#FFB020" stroke-width="3"/><circle cx="${X(v)}" cy="${y1}" r="9" fill="#FFB020" stroke="#23264A" stroke-width="2.5"/><circle cx="${X(w)}" cy="${y2}" r="9" fill="#FFB020" stroke="#23264A" stroke-width="2.5"/>`;
    return g + `</svg>`; }
  function render() {
    const v = val();
    q("[data-ineq]").innerHTML = tex(`${INEQ3(P.s)}: find ${lab()}`); q("[data-calc]").innerHTML = tex(`x = ${FMT3(v)} → ${lab()} = ${FMT3(f()(v))}`); q("[data-g]").innerHTML = svg(); q("[data-vv]").textContent = FMT3(v);
    q("[data-chips]").innerHTML = sent.map((t) => `<span style="padding:4px 10px;border-radius:999px;font-size:16px;font-weight:800;background:#EEF1F6;color:#23264A">${FMT3(t.v)} → ${FMT3(t.w)}</span>`).join("");
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    const e = ENDS3(P.s).map(FMT3).join(" and ");
    q("[data-how]").textContent = freeMode ? "Predict where the ends go, send values across to check, then show the new set." : shown ? "Compare the two sets: the ends, the circles and the width. Then press Next step." : `Choose x with the slider (or tap the top line) and send at least 3 values across, including the ${ENDS3(P.s).length > 1 ? "ends" : "end"} ${e}.`;
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !shown; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="show"]').style.display = freeMode ? "" : "none"; q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; }
  function send() {
    const v = val(), w = f()(v); if (!sent.some((t) => t.v === v)) sent.push({ v, w });
    const work = P.a === 1 ? `${FMT3(v)} ${P.b < 0 ? "−" : "+"} ${FMT3(Math.abs(P.b))}` : P.a === 0.5 ? `${FMT3(v)} ÷ 2` : P.b ? `${FMT3(P.a)} × ${PAR3(v)} ${P.b < 0 ? "−" : "+"} ${FMT3(Math.abs(P.b))}` : `${FMT3(P.a)} × ${PAR3(v)}`;
    const end = ENDS3(P.s).includes(v);
    fb = `x = <b>${FMT3(v)}</b> goes to ${tex(`${work} = ${FMT3(w)}`)}.${end ? ` That's an end of the set for x, so ${FMT3(w)} is an end of the new set.` : ""}`;
    if (!freeMode && !shown && met()) { shown = true; fb += `<br><b>${tex(STEPS[step].win)}</b>`; } }
  const rnd = () => { const R = Math.random, i = (a, b) => a + Math.floor(R() * (b - a + 1));
    for (let k = 0; k < 100; k++) { const a = [1, 1, 2, 2, 3, 0.5][i(0, 5)], b = a === 0.5 ? 0 : a === 1 ? (R() < 0.5 ? -1 : 1) * i(1, 6) : i(-5, 6), lo = i(-4, 3), hi = lo + i(1, 5), kind = i(0, 2);
      const s = kind === 0 ? BTW(lo, R() < 0.5, hi, R() < 0.5) : kind === 1 ? (R() < 0.5 ? GT(lo) : GE(lo)) : R() < 0.5 ? LT(hi) : LE(hi), t = TSET3(s, a, b);
      if (ENDS3(t).every((e) => e >= LO + 1 && e <= HI - 1) && ENDS3(s).every((e) => e >= -8 && e <= 10)) return P_(s, a, b, {}); }
    return STEPS[0]; };
  let drag = false; const g = q("[data-g]");
  const fromEv = (e) => { const r = g.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W, v = Math.round((LO + ((x - pad) / (W - pad - 24)) * (HI - LO)) * 2) / 2; slider.value = Math.max(+slider.min, Math.min(+slider.max, v)); render(); };
  g.addEventListener("pointerdown", (e) => { drag = true; try { g.setPointerCapture(e.pointerId); } catch (er) { /* not supported */ } fromEv(e); });
  g.addEventListener("pointermove", (e) => { if (drag) fromEv(e); }); ["pointerup", "pointercancel"].forEach((ev) => g.addEventListener(ev, () => (drag = false)));
  slider.addEventListener("input", render);
  host.querySelectorAll("[data-b2]").forEach((el) => (el.onclick = () => { const k = el.dataset.b2;
    if (k === "test") send();
    if (k === "show") { shown = true; const t = TSET3(P.s, P.a, P.b); fb = `The new set is ${tex(INEQ3(t, lab()))}. ${ENDS3(P.s).length > 1 ? `Width: ${FMT3(P.s.b - P.s.a)} for x, ${FMT3(t.b - t.a)} for ${lab()}.` : ""}`; }
    if (k === "next" && shown) { step++; if (step >= STEPS.length) { freeMode = true; load(rnd()); } else load(STEPS[step]); }
    if (k === "free") { freeMode = true; load(rnd()); }
    if (k === "new") load(rnd());
    if (k === "guide") { freeMode = false; step = 0; load(STEPS[0]); }
    render(); }));
  load(STEPS[0]); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  transform: (t) => { const k = Math.floor(t / 1.4) % 3, ops = [[1, 0, "x"], [1, 3, "x + 3"], [2, 0, "2x"]], [a, b, l] = ops[k]; return { spec: INL(0, 9, [{ ...BTW(1, true, 3, false), label: l, a: a * 1 + b, b: a * 3 + b }]), cap: k ? `1 < x ≤ 3 becomes ${INEQ3(TSET3(BTW(1, true, 3, false), a, b), l)}` : "1 < x ≤ 3" }; },
  translate: (t) => { const k = Math.floor(t / 0.9) % 5; return { spec: INL(0, 10, [{ ...BTW(1, true, 3, true), label: "x" }, { ...BTW(1 + k, true, 3 + k, true), label: k ? `x + ${k}` : "x" }]), cap: `add ${k}: the set moves ${k} right and stays 2 wide` }; },
  "scale factor": (t) => { const k = 1 + (Math.floor(t / 1.2) % 3); return { spec: INL(0, 10, [{ ...BTW(1, true, 3, true), label: "x" }, { ...BTW(k, true, 3 * k, true), label: k === 1 ? "x" : `${k}x` }]), cap: `scale factor ${k}: ${k} < ${k === 1 ? "" : k}x < ${3 * k}, ${2 * k} wide` }; },
  equivalent: (t) => { const k = Math.floor(t / 1.4) % 2; return { spec: INL(0, 8, [GT(4)]), cap: k ? "x > 4: the same set" : "x + 3 > 7" }; },
  conjecture: (t) => { const k = Math.floor(t / 1.2) % 3, s = [[1, 3], [0, 4], [2, 7]][k]; return { spec: INL(0, 12, [{ ...BTW(s[0], true, s[1], true), label: "x" }, { ...BTW(s[0] + 3, true, s[1] + 3, true), label: "x + 3" }]), cap: `test ${k + 1}: both ${s[1] - s[0]} wide. Adding never changes the width?` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  translate: (t) => { const k = Math.floor(t / 1.2) % 4; return { spec: INL(-1, 9, [{ ...BTW(1, true, 4, false), label: "x" }, ...(k ? [{ ...BTW(1 + k, true, 4 + k, false), label: `x + ${k}` }] : [])]), step: k ? `${1 + k} < x + ${k} ≤ ${4 + k}` : "1 < x ≤ 4", cap: k ? `add ${k} to both ends` : "the set for x" }; },
  scale: (t) => { const k = 1 + (Math.floor(t / 1.2) % 3); return { spec: INL(0, 10, [{ ...BTW(1, true, 3, false), label: "x" }, ...(k > 1 ? [{ ...BTW(k, true, 3 * k, false), label: `${k}x` }] : [])]), step: k > 1 ? `${k} < ${k}x ≤ ${3 * k}` : "1 < x ≤ 3", cap: k > 1 ? `× ${k} at both ends: ${2 * k} wide` : "2 wide" }; },
};

// ---------- similar questions ----------
const C3 = (sym, label = "x") => ({ t: "choice", opts: SY3, v: SY3.indexOf(sym), label });
const N3 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const PICK3 = (opts, v, label) => ({ t: "choice", opts, v, label });
const ENDP3 = (lo, hi) => [N3(lo, "Left end"), N3(hi, "Right end")];
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const nz = (a, b) => { let v = 0; while (!v) v = int(a, b); return v; };
    const dbl = (lo, hi, w1 = 2, w2 = 6) => { const a = int(lo, hi), b = a + int(w1, w2); return BTW(a, R() < 0.5, b, R() < 0.5); };
    // forward: the set s for x, the inequality for a·x + b
    const fwd = (s, a, b, v = "x") => { const t = TSET3(s, a, b), e = EXP3(a, b, v); return { t, e, a: INEQ3(t, e) }; };
    const single = (a, b, lo = -6, hi = 8) => { const sym = pick(SY3), n = int(lo, hi), s = SET3(sym, n), F = fwd(s, a, b); return { q: `${INEQ3(s)}. Write an inequality for ${F.e}.`, a: F.a, parts: [C3(sym, F.e), N3(a * n + b, "number")] }; };
    const double = (s, a, b) => { const F = fwd(s, a, b); return { q: `${INEQ3(s)}. Write an inequality for ${F.e}.`, a: F.a, parts: ENDP3(F.t.a, F.t.b) }; };
    // backward: the inequality for a·x + b is given; write the one for x
    const back1 = (a, b) => { const sym = pick(SY3), n = int(-5, 9), e = EXP3(a, b); return { q: `${e} ${sym} ${NEG3(a * n + b)}. Write the inequality for x.`, a: `x ${sym} ${NEG3(n)}`, parts: [C3(sym), N3(n, "number")] }; };
    const back2 = (a, b) => { const s = dbl(-5, 4, 2, 5), t = TSET3(s, a, b), e = EXP3(a, b); return { q: `${INEQ3(t, e)}. Write the inequality for x.`, a: INEQ3(s), parts: ENDP3(s.a, s.b) }; };
    const G = {
      "0-green-0": () => single(1, int(1, 9)),
      "0-green-1": () => single(1, -int(1, 9)),
      "0-green-2": () => { const s = dbl(-2, 3, 2, 4), b = pick([1, 2, 3, -1, -2]), F = fwd(s, 1, b); return { q: `The number line shows ${INEQ3(s)}. Write an inequality for ${F.e}.`, a: F.a, parts: ENDP3(F.t.a, F.t.b), graph: INL(s.a - 2, s.b + 2, [{ ...s, label: "x" }]) }; },
      "0-green-3": () => back1(1, int(1, 9)),
      "0-green-4": () => { const lo = int(-4, 2), hi = lo + int(3, 6), k = int(2, 9), big = R() < 0.5, L = INTS3(BTW(lo, true, hi, true)), v = (big ? L[L.length - 1] : L[0]) + k; return { q: `x is an integer and ${NEG3(lo)} < x < ${NEG3(hi)}. What is the ${big ? "largest" : "smallest"} value x + ${k} can take?`, a: NEG3(v), parts: [N3(v, "Value")] }; },
      "0-yellow-0": () => double(dbl(-6, 2), 1, int(2, 9)),
      "0-yellow-1": () => double(dbl(-2, 6), 1, -int(2, 9)),
      "0-yellow-2": () => back2(1, pick([-1, 1]) * int(1, 8)),
      "0-yellow-3": () => { const lo = int(-4, 3), hi = lo + int(3, 7), k = int(5, 20), L = INTS3(BTW(lo, true, hi, true)), out = L.map((v) => v + k); return { q: `x is an integer and ${NEG3(lo)} < x < ${NEG3(hi)}. How many different values can x + ${k} take?`, a: `${L.length} (they are ${out.slice(0, -1).map(NEG3).join(", ")} and ${NEG3(out[out.length - 1])})`, parts: [N3(L.length, "How many")] }; },
      "0-yellow-4": () => { const s = dbl(-4, 3), k = nz(-6, 8), t = TSET3(s, 1, k), e = EXP3(1, k); return { q: `y = ${e} and ${INEQ3(s)}. Write an inequality for y.`, a: INEQ3(t, "y"), parts: ENDP3(t.a, t.b) }; },
      "0-red-0": () => { const w = int(2, 12), k = pick([-1, 1]) * int(2, 15); return { q: `The set for x is ${w} units wide. How wide is the set for ${EXP3(1, k)}?`, a: String(w), parts: [N3(w, "Width")] }; },
      "0-red-1": () => { const s = dbl(-4, 4, 3, 8), k = nz(-6, 8), e = EXP3(1, k); return { q: `a < ${e} < b is the same set as ${NEG3(s.a)} < x < ${NEG3(s.b)}. Find a and b.`, a: `a = ${NEG3(s.a + k)}, b = ${NEG3(s.b + k)}`, parts: [N3(s.a + k, "a"), N3(s.b + k, "b")] }; },
      "0-red-2": () => { const lo = int(-6, 0), hi = lo + int(3, 8), k = nz(-6, 6), big = R() < 0.5, v = (big ? hi : lo) + k; return { q: `${NEG3(lo)} ≤ x ≤ ${NEG3(hi)} and y = ${EXP3(1, k)}. What is the ${big ? "largest" : "smallest"} value y can take?`, a: NEG3(v), parts: [N3(v, "y")] }; },
      "0-red-3": () => { const lo = int(-3, 4), hi = lo + int(2, 6), p = int(1, 6), m = int(1, 6); return { q: `x + ${p} > ${NEG3(lo + p)} and x − ${m} < ${NEG3(hi - m)}. Write one inequality for x.`, a: `${NEG3(lo)} < x < ${NEG3(hi)}`, parts: ENDP3(lo, hi) }; },
      "0-red-4": () => { const n = int(-4, 8), k = nz(-7, 9), sym = pick(SY3); return { q: `x + k ${sym} ${NEG3(n + k)} is equivalent to x ${sym} ${NEG3(n)}. Find k.`, a: NEG3(k), parts: [N3(k, "k")] }; },
      "1-green-0": () => { const s = dbl(0, 3, 1, 3), k = pick([2, 3]), F = fwd(s, k, 0); return { q: `The number line shows ${INEQ3(s)}. Write an inequality for ${F.e}.`, a: F.a, parts: ENDP3(F.t.a, F.t.b), graph: INL(s.a - 1, s.b + 1, [{ ...s, label: "x" }]) }; },
      "1-green-1": () => single(int(2, 5), 0, 1, 9),
      "1-green-2": () => back1(int(2, 6), 0),
      "1-green-3": () => double(dbl(0, 4, 2, 5), int(2, 4), 0),
      "1-green-4": () => { const lo = int(-2, 4), w = int(1, 5), k = int(2, 6); return { q: `${NEG3(lo)} < x < ${NEG3(lo + w)}. How wide is the set for ${k}x?`, a: `${k * w}: ${NEG3(k * lo)} < ${k}x < ${NEG3(k * (lo + w))}`, parts: [N3(k * w, "Width")] }; },
      "1-yellow-0": () => double(dbl(-4, 1), int(2, 5), 0),
      "1-yellow-1": () => back2(int(2, 5), 0),
      "1-yellow-2": () => double(dbl(-2, 3, 1, 4), int(2, 4), nz(-5, 6)),
      "1-yellow-3": () => { const s = dbl(-3, 4, 1, 5), F = fwd(s, 0.5, 0); return { q: `${INEQ3(s)}. Write an inequality for x ÷ 2.`, a: F.a, parts: ENDP3(F.t.a, F.t.b) }; },
      "1-yellow-4": () => { const lo = int(-3, 1), hi = lo + int(3, 6), k = int(2, 5), c = nz(-5, 5), big = R() < 0.5, L = INTS3(BTW(lo, true, hi, true)), x = big ? L[L.length - 1] : L[0], v = k * x + c; return { q: `x is an integer and ${NEG3(lo)} < x < ${NEG3(hi)}. What is the ${big ? "largest" : "smallest"} value ${EXP3(k, c)} can take?`, a: NEG3(v), parts: [N3(v, "Value")] }; },
      "1-red-0": () => { const s = dbl(-3, 2), k = int(2, 5), c = nz(-6, 6), t = TSET3(s, k, c); return { q: `${INEQ3(s)} and y = ${EXP3(k, c)}. Write an inequality for y.`, a: INEQ3(t, "y"), parts: ENDP3(t.a, t.b) }; },
      "1-red-1": () => { const w = int(2, 9), k = int(2, 6), c = nz(-9, 9); return { q: `The set for x is ${w} units wide. How wide is the set for ${EXP3(k, c)}?`, a: String(k * w), parts: [N3(k * w, "Width")] }; },
      "1-red-2": () => { const k = int(2, 3), a1 = int(0, 3), w1 = int(2, 5), c = int(2, 12), a2 = int(-3, 3), w2 = k * w1 + pick([-3, -2, -1, 1, 2, 3]); if (w2 <= 0) return null; const W1 = k * w1, first = W1 > w2;
        return { q: `Which set is wider: ${k}x when ${NEG3(a1)} < x < ${NEG3(a1 + w1)}, or x + ${c} when ${NEG3(a2)} < x < ${NEG3(a2 + w2)}? By how much?`, a: `${first ? `${k}x` : `x + ${c}`}: ${Math.max(W1, w2)} wide against ${Math.min(W1, w2)}, so by ${Math.abs(W1 - w2)}`, parts: [PICK3([`${k}x`, `x + ${c}`], first ? 0 : 1, "Wider"), N3(Math.abs(W1 - w2), "By")] }; },
      "1-red-3": () => back2(int(2, 4), nz(-6, 6)),
      "1-red-4": () => { const k = int(2, 6), s = dbl(-2, 4, 2, 5); return { q: `k is positive, and ${INEQ3(s)} gives ${INEQ3(TSET3(s, k, 0), "kx")}. Find k.`, a: String(k), parts: [N3(k, "k")] }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Add the number to the boundary. The symbol stays the same.", look: [/Write an inequality/] }, "0-green-1": { how: 0, t: "Subtract from the boundary. The symbol stays the same.", look: [/Write an inequality/] },
    "0-green-2": { how: 1, t: "Do the same to both ends of the set on the number line.", look: [/number line/] }, "0-green-3": { how: 2, t: "Do the opposite: take the number away from the other side.", look: [/for x/] },
    "0-green-4": { how: 1, t: "Find the smallest (or largest) integer x can be first, then add.", look: [/integer/] },
    "0-yellow-0": { how: 1, t: "Add the same number to both ends. Keep both symbols.", look: [/Write an inequality/] }, "0-yellow-1": { how: 1, t: "Subtract from both ends. Watch the negatives.", look: [/Write an inequality/] },
    "0-yellow-2": { how: 2, t: "Undo it at every part: do the opposite to both ends.", look: [/for x/] }, "0-yellow-3": { how: 1, t: "Adding doesn't change how many values there are: count the integers for x.", look: [/How many/] },
    "0-yellow-4": { how: 1, t: "y is x with the same number added: do it to both ends.", look: [/y =/] },
    "0-red-0": { how: 1, t: "Both ends move by the same amount. What happens to the gap between them?", look: [/wide/] }, "0-red-1": { how: 1, t: "Do to the ends of the set for x what's done to x.", look: [/Find a and b/] },
    "0-red-2": { how: 1, t: "The largest y comes from the largest x (or the smallest from the smallest).", look: [/y =/] }, "0-red-3": { how: 2, t: "Undo each one, then put the two ends together.", look: [/one inequality/] },
    "0-red-4": { how: 2, t: "Equivalent: the boundaries must match. What turns the boundary for x into the other one?", look: [/equivalent/] },
    "1-green-0": { how: 0, t: "Multiply both ends of the set on the number line.", look: [/number line/] }, "1-green-1": { how: 0, t: "Multiply the boundary. The symbol stays the same.", look: [/Write an inequality/] },
    "1-green-2": { how: 1, t: "Divide by the number in front of x.", look: [/for x/] }, "1-green-3": { how: 0, t: "Multiply both ends by the same number.", look: [/Write an inequality/] },
    "1-green-4": { how: 0, t: "Scale both ends, then find the gap. Or multiply the width.", look: [/wide/] },
    "1-yellow-0": { how: 0, t: "Multiply both ends. A negative end stays negative.", look: [/Write an inequality/] }, "1-yellow-1": { how: 1, t: "Divide every part by the number in front of x.", look: [/for x/] },
    "1-yellow-2": { how: 2, t: "Scale both ends first, then translate both ends.", look: [/Write an inequality/] }, "1-yellow-3": { how: 1, t: "Halve both ends.", look: [/÷ 2/] },
    "1-yellow-4": { how: 2, t: "Find the integer x that gives the answer, then work out the expression.", look: [/integer/] },
    "1-red-0": { how: 2, t: "Scale, then translate, at both ends.", look: [/y =/] }, "1-red-1": { how: 2, t: "Scaling multiplies the width; translating doesn't change it.", look: [/wide/] },
    "1-red-2": { how: 2, t: "Find both new sets, then compare their widths.", look: [/wider/] }, "1-red-3": { how: 2, t: "Undo in reverse order: translate back first, then divide.", look: [/for x/] },
    "1-red-4": { how: 0, t: "What times the left end gives the new left end? Check with the right end.", look: [/Find k/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Further inequalities", intro: "A new question every time. Pick your level.", visLabel: "Show the number lines",
  note: "Easy: one end of a translated set. Medium: one end of a set after scaling and translating. Hard: the width of a transformed set.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    const lo = int(-5, 3), hi = lo + int(2, 6), s = BTW(lo, R() < 0.5, hi, R() < 0.5);
    if (level === "easy") { const k = (R() < 0.5 ? -1 : 1) * int(1, 9), t = TSET3(s, 1, k), e = EXP3(1, k), right = R() < 0.5; return { q: `${INEQ3(s)}. What is the ${right ? "right" : "left"} end of the set for ${e}?`, ans: right ? t.b : t.a, work: `${INEQ3(t, e)}: add ${NEG3(k)} to both ends.`, spec: INL(Math.min(lo, t.a) - 1, Math.max(hi, t.b) + 1, [{ ...s, label: "x" }, { ...t, label: e }]) }; }
    if (level === "medium") { const a = int(2, 4), b = (R() < 0.5 ? -1 : 1) * int(1, 9), t = TSET3(s, a, b), e = EXP3(a, b), right = R() < 0.5; return { q: `${INEQ3(s)}. What is the ${right ? "right" : "left"} end of the set for ${e}?`, ans: right ? t.b : t.a, work: `${a} × ${PAR3(right ? hi : lo)} ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${NEG3(right ? t.b : t.a)}, so ${INEQ3(t, e)}.`, spec: INL(Math.min(lo, t.a) - 1, Math.max(hi, t.b) + 1, [{ ...s, label: "x" }, { ...t, label: e }]) }; }
    const a = int(2, 6), b = (R() < 0.5 ? -1 : 1) * int(1, 12), t = TSET3(s, a, b), e = EXP3(a, b);
    return { q: `${INEQ3(s)}. How wide is the set for ${e}?`, ans: a * (hi - lo), work: `The set for x is ${hi - lo} wide. Scaling by ${a} multiplies the width: ${a} × ${hi - lo} = ${a * (hi - lo)}. Adding ${NEG3(b)} doesn't change it. Check: ${INEQ3(t, e)}.`, spec: INL(Math.min(lo, t.a) - 1, Math.max(hi, t.b) + 1, [{ ...s, label: "x" }, { ...t, label: e }]) };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 0 };
const PRACTICE_VIS = { title: "practice number line", sub: "Bronze 5 uses this number line.", items: [{ label: "Bronze 5", spec: L.tiered.bronze[4][3].graph }] };

// ---------- Build it up: transform a set ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1)), lo = i(-3, 3), hi = lo + i(2, 5), a = i(2, 4), b = (R() < 0.5 ? -1 : 1) * i(1, 7);
    return { s: BTW(lo, R() < 0.5, hi, R() < 0.5), lo, hi, a, b, e: EXP3(a, b) }; };
  const s1 = (M) => ({ kind: "num", ans: M.a * M.lo, label: `Scale the left end: ${M.a} × ${PAR3(M.lo)} =`, why: () => `${M.a} × ${PAR3(M.lo)} = ${NEG3(M.a * M.lo)}`, hint: "multiply the left end" });
  const s2 = (M) => ({ kind: "num", ans: M.a * M.hi, label: `Scale the right end: ${M.a} × ${PAR3(M.hi)} =`, why: () => `${M.a} × ${PAR3(M.hi)} = ${NEG3(M.a * M.hi)}`, hint: "multiply the right end" });
  const s3 = (M) => ({ kind: "num", ans: M.a * M.lo + M.b, label: `Translate the left end: ${NEG3(M.a * M.lo)} ${M.b < 0 ? "−" : "+"} ${Math.abs(M.b)} =`, why: () => `${NEG3(M.a * M.lo + M.b)}`, hint: `${M.b < 0 ? "subtract" : "add"} ${Math.abs(M.b)}` });
  const s4 = (M) => ({ kind: "num", ans: M.a * M.hi + M.b, label: `Translate the right end: ${NEG3(M.a * M.hi)} ${M.b < 0 ? "−" : "+"} ${Math.abs(M.b)} =`, why: () => `${NEG3(M.a * M.hi + M.b)}`, hint: `${M.b < 0 ? "subtract" : "add"} ${Math.abs(M.b)}` });
  const s5 = (M) => ({ kind: "pick", label: "The circles (the symbols)", options: [{ t: "stay the same", v: "s" }, { t: "swap round", v: "w" }], ans: "s", why: () => `the same: ${INEQ3(TSET3(M.s, M.a, M.b), M.e)}`, hint: "the scale factor is positive" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `${INEQ3(M.s)}. Write an inequality for ${M.e}.`, spec: INL(M.lo - 1, M.hi + 1, [{ ...M.s, label: "x" }]), steps: steps(M) }; } });
  return { 1: { title: "transform a set", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Scale", "New: multiply both ends", (M) => [s1(M), s2(M)]), card("Then translate", "New: add or subtract at both ends", (M) => [s1(M), s2(M), s3(M), s4(M)]), card("The new inequality", "New: what happens to the circles?", (M) => [s1(M), s2(M), s3(M), s4(M), s5(M)])] } };
})();

const DRAWQ = false;
