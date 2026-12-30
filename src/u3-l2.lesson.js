// U3-L2 Inequalities and substitution: lesson-specific interactive code
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SY3 = ["<", "≤", ">", "≥"];
const OPS3 = { "<": (a, b) => a < b, "≤": (a, b) => a <= b, ">": (a, b) => a > b, "≥": (a, b) => a >= b };
const FLIP3 = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
const SET3 = (sym, n) => (sym === ">" ? GT(n) : sym === "≥" ? GE(n) : sym === "<" ? LT(n) : LE(n)); // x sym n as a set
const FMT3 = (v) => NEG3(+(+v).toFixed(2));
const PAR3 = (v) => (v < 0 ? `(${FMT3(v)})` : FMT3(v));
const CNT3 = (L) => (L.length ? `${L.length} (they are ${L.length > 1 ? L.slice(0, -1).map(NEG3).join(", ") + " and " + NEG3(L[L.length - 1]) : NEG3(L[0])})` : "0");
// a linear expression a·x + b, written the usual way ("3x − 4", "10 − 2x", "x", "8")
const EX3 = (a, b, v = "x") => {
  if (a === 0) return NEG3(b);
  const ax = (k) => `${k === 1 ? "" : k === -1 ? "−" : NEG3(k)}${v}`;
  if (a < 0 && b > 0) return `${b} − ${Math.abs(a) === 1 ? "" : Math.abs(a)}${v}`;
  return `${ax(a)}${b > 0 ? ` + ${b}` : b < 0 ? ` − ${-b}` : ""}`;
};
// the same expression with a number put in ("3 × 6 − 4", "10 − 2 × (−1)")
const SUBS3 = (a, b, x) => {
  if (a === 0) return NEG3(b);
  const ax = (k) => (k === 1 ? PAR3(x) : k === -1 ? `−${PAR3(x)}` : `${NEG3(k)} × ${PAR3(x)}`);
  if (a < 0 && b > 0) return `${b} − ${Math.abs(a) === 1 ? PAR3(x) : `${Math.abs(a)} × ${PAR3(x)}`}`;
  return `${ax(a)}${b > 0 ? ` + ${b}` : b < 0 ? ` − ${-b}` : ""}`;
};
// left (aL·x + bL) sym right (aR·x + bR): the boundary and the solution set
const SOL3 = (aL, bL, sym, aR, bR) => { const k = aL - aR, b = (bR - bL) / k, s = k > 0 ? sym : FLIP3[sym]; return { b, sym: s, set: SET3(s, b) }; };

// ---------- explorer: the inequality tester ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const P_ = (aL, bL, sym, aR, bR, extra) => ({ aL, bL, sym, aR, bR, show: `${EX3(aL, bL)} ${sym} ${EX3(aR, bR)}`, ...SOL3(aL, bL, sym, aR, bR), ...extra });
  const STEPS = [
    P_(1, 5, ">", 0, 8, { t: "Adding", win: "At x = 3 both sides are 8, and 8 > 8 is false: 3 is the boundary, left out. Every value above 3 works, so the solution set is x > 3." }),
    P_(3, -1, "≤", 0, 11, { t: "The boundary kept in", win: "At x = 4 both sides are 11, and 11 ≤ 11 is true: ≤ keeps the boundary. Values below 4 work, so the solution set is x ≤ 4." }),
    P_(-1, 10, "≥", 0, 6, { t: "Taking x away", win: "Here the bigger x gets, the smaller 10 − x gets, so the true side is below the boundary: x ≤ 4. Always test; don't go by the symbol alone." }),
    P_(2, 1, "<", 0, 6, { t: "A decimal boundary", win: "Both sides are 6 at x = 2.5: the boundary doesn't have to be a whole number. The solution set is x < 2.5, so the largest integer that works is 2." }),
  ];
  const FROM = -8, TO = 8, W = 760, H = 178, pad = 40, base = 120, X = (v) => pad + ((v - FROM) / (TO - FROM)) * (W - 2 * pad);
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div style="display:flex;gap:14px;align-items:baseline;flex-wrap:wrap;background:#FFF8E6;border-radius:14px;padding:8px 14px"><span data-ineq style="font-size:34px;font-weight:900"></span><span data-calc style="font-size:20px;font-weight:700;color:#4B5563"></span></div>
      <div data-g style="background:#fff;border-radius:16px;padding:4px;margin-top:8px;touch-action:none;cursor:pointer"></div>
      <div style="display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:6px;font-size:20px;font-weight:800">
        <label>x = <input data-v type="range" min="${FROM}" max="${TO}" step="0.5" value="0" style="width:220px;vertical-align:middle"></label><span data-vv style="min-width:3em"></span>
        <button type="button" data-b2="test">Test this value</button><button type="button" data-b2="show">Show the solution set</button></div>
      <div data-chips style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:8px;min-height:34px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:17px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:4em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b2="next">Next step</button><button type="button" data-b2="free">Skip to free play</button><button type="button" data-b2="new">New inequality</button><button type="button" data-b2="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, P = null, tested = [], shown = false, fb = "";
  function load(p) { P = p; tested = []; shown = false; fb = ""; q("[data-v]").value = 0; }
  const val = () => +q("[data-v]").value;
  const sides = (x) => [P.aL * x + P.bL, P.aR * x + P.bR];
  const ok = (x) => { const [l, r] = sides(x); return OPS3[P.sym](l, r); };
  const met = () => tested.length >= 4 && tested.some((t) => t.in) && tested.some((t) => !t.in) && tested.some((t) => t.v === P.b);
  function svg() {
    const v = val(), s = P.set, hasA = s.a !== null && s.a !== undefined, hasB = s.b !== null && s.b !== undefined;
    let g = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="Number line from −8 to 8 with a point at ${FMT3(v)}"><line x1="${pad - 16}" y1="${base}" x2="${W - pad + 16}" y2="${base}" stroke="#23264A" stroke-width="3" stroke-linecap="round"/>`;
    for (let k = FROM; k <= TO; k++) g += `<line x1="${X(k)}" y1="${base - 9}" x2="${X(k)}" y2="${base + 9}" stroke="#23264A" stroke-width="2"/><text x="${X(k)}" y="${base + 34}" text-anchor="middle" font-size="19" font-weight="700" fill="#23264A">${NEG3(k)}</text>`;
    tested.forEach((t) => (g += `<circle cx="${X(t.v)}" cy="${base}" r="6" fill="${t.in ? "#0F9D8A" : "#C4314B"}"/>`));
    if (shown) { const y = 26, c = "#0F9D8A", x1 = hasA ? X(s.a) : pad - 10, x2 = hasB ? X(s.b) : W - pad + 10;
      g += `<line x1="${hasA ? x1 + 11 : x1 + 14}" y1="${y}" x2="${hasB ? x2 - 11 : x2 - 14}" y2="${y}" stroke="${c}" stroke-width="9"/>`;
      if (!hasA) g += `<path d="M ${x1 - 8} ${y} l 26 -15 v 30 z" fill="${c}"/>`; if (!hasB) g += `<path d="M ${x2 + 8} ${y} l -26 -15 v 30 z" fill="${c}"/>`;
      [[hasA, s.a, s.ao], [hasB, s.b, s.bo]].forEach(([has, e, open]) => { if (has) g += `<line x1="${X(e)}" y1="${y + 11}" x2="${X(e)}" y2="${base - 6}" stroke="${c}" stroke-width="2" stroke-dasharray="6 5"/><circle cx="${X(e)}" cy="${y}" r="11" fill="${open ? "#fff" : c}" stroke="${c}" stroke-width="5"/>`; }); }
    g += `<line x1="${X(v)}" y1="${base - 30}" x2="${X(v)}" y2="${base - 4}" stroke="#23264A" stroke-width="3"/><circle cx="${X(v)}" cy="${base - 40}" r="13" fill="#FFB020" stroke="#23264A" stroke-width="3"/><text x="${X(v)}" y="${base - 60}" text-anchor="middle" font-size="18" font-weight="900" fill="#23264A" stroke="#fff" stroke-width="6" paint-order="stroke">x = ${FMT3(v)}</text>`;
    return g + `</svg>`; }
  const calc = (x) => { const [l, r] = sides(x), left = P.aL ? `${SUBS3(P.aL, P.bL, x)} = ${FMT3(l)}` : FMT3(l), right = P.aR ? `${SUBS3(P.aR, P.bR, x)} = ${FMT3(r)}` : FMT3(r);
    return { l, r, left, right, line: `${FMT3(l)} ${P.sym} ${FMT3(r)}` }; };
  function render() {
    const c = calc(val());
    q("[data-ineq]").innerHTML = tex(P.show); q("[data-calc]").innerHTML = tex(`left: ${c.left}; right: ${c.right}`); q("[data-g]").innerHTML = svg(); q("[data-vv]").textContent = FMT3(val());
    q("[data-chips]").innerHTML = tested.map((t) => `<span style="padding:4px 10px;border-radius:999px;font-size:16px;font-weight:800;${t.in ? "background:#D6F5EC;color:#0F6E5C" : "background:#FDE2E6;color:#A3243A"}">${FMT3(t.v)} ${t.in ? "✓ true" : "✗ false"}</span>`).join("");
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Test values to find the boundary and the true side, then press Show the solution set to check." : shown ? "Look at the boundary and which side is true. Then press Next step." : "Drag the point (or use the slider) and test at least 4 values: some true, some false, and the boundary, where both sides are equal.";
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !shown; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="show"]').style.display = freeMode ? "" : "none"; q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; }
  function test() {
    const v = val(), inn = ok(v), c = calc(v); if (!tested.some((t) => t.v === v)) tested.push({ v, in: inn });
    fb = `${inn ? "✓" : "✗"} x = <b>${FMT3(v)}</b>: ${tex(c.line)} is ${inn ? "true" : "false"}${c.l === c.r ? `. Both sides are equal: ${FMT3(v)} is the boundary` : ""}.`;
    if (!freeMode && !shown && met()) { shown = true; fb += `<br><b>${tex(STEPS[step].win)}</b>`; } }
  const rnd = () => { const R = Math.random, i = (a, b) => a + Math.floor(R() * (b - a + 1)), sym = SY3[i(0, 3)], bnd = i(-5, 5);
    const kind = i(0, 2);
    if (kind === 0) { const a = i(1, 4), b = i(-6, 6); return P_(a, b, sym, 0, a * bnd + b, {}); } // ax + b ? c
    if (kind === 1) { const a = i(1, 3), c = i(3, 10); return P_(-a, c, sym, 0, c - a * bnd, {}); } // c − ax ? d
    const aL = i(2, 4), aR = i(1, aL - 1), bL = i(-5, 5), bR = bL + (aL - aR) * bnd; return P_(aL, bL, sym, aR, bR, {}); }; // letters on both sides
  let drag = false; const g = q("[data-g]");
  const fromEv = (e) => { const r = g.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W, v = Math.round((FROM + ((x - pad) / (W - 2 * pad)) * (TO - FROM)) * 2) / 2; q("[data-v]").value = Math.max(FROM, Math.min(TO, v)); render(); };
  g.addEventListener("pointerdown", (e) => { drag = true; try { g.setPointerCapture(e.pointerId); } catch (er) { /* not supported */ } fromEv(e); });
  g.addEventListener("pointermove", (e) => { if (drag) fromEv(e); }); ["pointerup", "pointercancel"].forEach((ev) => g.addEventListener(ev, () => (drag = false)));
  q("[data-v]").addEventListener("input", render);
  host.querySelectorAll("[data-b2]").forEach((el) => (el.onclick = () => { const k = el.dataset.b2;
    if (k === "test") test();
    if (k === "show") { shown = true; fb = `Boundary ${FMT3(P.b)}: both sides are ${FMT3(P.aL * P.b + P.bL)}, so it is ${ok(P.b) ? "in (≤ or ≥)" : "left out (< or >)"}. The solution set is ${tex(INEQ3(P.set))}.`; }
    if (k === "next" && shown) { step++; if (step >= STEPS.length) { freeMode = true; load(rnd()); } else load(STEPS[step]); }
    if (k === "free") { freeMode = true; load(rnd()); }
    if (k === "new") load(rnd());
    if (k === "guide") { freeMode = false; step = 0; load(STEPS[0]); }
    render(); }));
  load(STEPS[0]); render();
}

// ---------- key words (animated) ----------
const OKC3 = "#0F6E5C";
const KWVIZ = {
  substitute: (t) => { const k = 1 + (Math.floor(t / 1.1) % 5); return { spec: INL(0, 6, [], { marks: [{ v: k, t: `x = ${k}`, c: "#3E64E0" }] }), cap: `x = ${k}: 2x + 3 = 2 × ${k} + 3 = ${2 * k + 3}` }; },
  satisfy: (t) => { const k = 2 + (Math.floor(t / 1.1) % 5), y = 2 * k + 3 > 11; return { spec: INL(0, 8, [], { marks: [{ v: k, t: y ? "✓" : "✗", c: y ? OKC3 : undefined }] }), cap: `2x + 3 > 11 at x = ${k}: ${2 * k + 3} > 11 is ${y ? "true: it satisfies it" : "false: it doesn't"}` }; },
  boundary: (t) => { const k = Math.floor(t / 1.2) % 3; return { spec: INL(0, 8, [], { marks: [[{ v: 3, t: "✗" }], [{ v: 3, t: "✗" }, { v: 4, t: "=", c: "#3E64E0" }], [{ v: 3, t: "✗" }, { v: 4, t: "=", c: "#3E64E0" }, { v: 5, t: "✓", c: OKC3 }]][k] }), cap: ["2x + 3 > 11: x = 3 gives 9, false", "x = 4 gives 11: both sides equal, the boundary", "x = 5 gives 13, true: the true side starts after 4"][k] }; },
  "solution set": (t) => { const k = Math.floor(t / 0.6) % 8, ds = [5, 6, 7, 4.5, 8].slice(0, Math.min(5, k)); return { spec: INL(0, 9, k >= 6 ? [GT(4)] : [], { marks: k >= 6 ? [] : ds.map((v) => ({ v, t: "✓", c: OKC3 })) }), cap: k >= 6 ? "every value that works: x > 4" : "5, 6, 4.5 … all satisfy 2x + 3 > 11" }; },
  counterexample: (t) => { const k = Math.floor(t / 1.2) % 3, v = [3, 1, -1][k], y = 2 * v > v; return { spec: INL(-3, 4, [], { marks: [{ v, t: y ? "✓" : "✗", c: y ? OKC3 : undefined }] }), cap: `‘2x > x always’: x = ${NEG3(v)} gives ${NEG3(2 * v)} > ${NEG3(v)}, ${y ? "true" : "false: a counterexample"}` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  test: (t) => { const k = 3 + (Math.floor(t / 1.2) % 3), v = 2 * k + 3, y = v > 11; return { spec: INL(0, 8, [], { marks: [{ v: k, t: y ? "✓" : "✗", c: y ? OKC3 : undefined }] }), step: `x = ${k}: 2 × ${k} + 3 = ${v}`, cap: `${v} > 11? ${y ? "true" : "false"}` }; },
  set: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: INL(0, 8, k === 2 ? [GT(4)] : [], { marks: k === 0 ? [{ v: 4, t: "=", c: "#3E64E0" }] : k === 1 ? [{ v: 3, t: "✗" }, { v: 5, t: "✓", c: OKC3 }] : [] }), step: ["boundary: x = 4", "test each side", "x > 4"][k], cap: ["2x + 3 = 11 when x = 4", "x = 3: false; x = 5: true", "the solution set"][k] }; },
};

// ---------- similar questions ----------
const C3 = (sym, label = "x") => ({ t: "choice", opts: SY3, v: SY3.indexOf(sym), label });
const N3 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const PICK3 = (opts, v, label) => ({ t: "choice", opts, v, label });
const YN3 = (yes, label = "Satisfies it?") => PICK3(["Yes", "No"], yes ? 0 : 1, label);
const SETP3 = (sym, n) => [C3(sym), N3(n, "number")]; // a solution set: the symbol, then the number
const NAMES3 = ["Sam", "Kim", "Raj", "Ella", "Leo", "Mia", "Zoe", "Ali"];
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const nz = (a, b) => { let v = 0; while (!v) v = int(a, b); return v; };
    // "Does x = v satisfy ax + b sym c?": near the boundary, sometimes on it
    const testQ = (a, b, v, sym, c) => { const l = a * v + b, y = OPS3[sym](l, c); return { q: `Does x = ${NEG3(v)} satisfy ${EX3(a, b)} ${sym} ${NEG3(c)}?`, a: `${y ? "Yes" : "No"} (${SUBS3(a, b, v)} = ${NEG3(l)}, and ${NEG3(l)} ${sym} ${NEG3(c)} is ${y ? "true" : "false"})`, parts: [YN3(y)] }; };
    const setQ = (a, b, sym, c, pre = "Find the solution set of") => { const S = SOL3(a, b, sym, 0, c); return { q: `${pre} ${EX3(a, b)} ${sym} ${NEG3(c)}.`, a: INEQ3(S.set), parts: SETP3(S.sym, S.b) }; };
    const G = {
      "0-green-0": () => { const a = int(2, 5), b = nz(-6, 6), v = int(2, 6); return { q: `Use the table. What is ${EX3(a, b)} when x = ${v}?`, a: NEG3(a * v + b), parts: [N3(a * v + b, EX3(a, b))], graph: TBL(["x", NEG3(v - 1), NEG3(v)], [[EX3(a, b), NEG3(a * (v - 1) + b), "?"]]) }; },
      "0-green-1": () => { const a = int(2, 5), b = nz(-5, 8), v = int(2, 7), c = a * v + b + pick([-2, -1, 1, 2]), sym = pick([">", "<"]); return testQ(a, b, v, sym, c); },
      "0-green-2": () => { const a = int(2, 6), b = -int(1, 6), v = int(2, 6), sym = pick(["≥", "≤"]); const r = testQ(a, b, v, sym, a * v + b); r.q += ` (${sym} includes equal.)`; return r; },
      "0-green-3": () => { const v = -int(1, 6), c = int(1, 9); return { q: `x = ${NEG3(v)}. Work out ${c} − x.`, a: `${c} − ${PAR3(v)} = ${c - v}`, parts: [N3(c - v, `${c} − x`)] }; },
      "0-green-4": () => { const ans = int(1, 4), a = int(2, 9), b = a + ans - 1, sym = ">"; return { q: `Which is the smallest of 1, 2, 3 and 4 that satisfies x + ${a} ${sym} ${b}?`, a: NEG3(ans), parts: [N3(ans, "x")] }; },
      "0-yellow-0": () => { const a = int(2, 6), b = -int(1, 9), v = int(2, 8), sym = pick([">", "<"]); return testQ(a, b, v, sym, a * v + b); },
      "0-yellow-1": () => { const a = int(2, 4), b = int(3, 12), v = -int(1, 5), sym = pick(["≤", "≥", "<", ">"]); return testQ(a, b, v, sym, a * v + b + pick([-1, 0, 1])); },
      "0-yellow-2": () => { const aL = int(1, 3), aR = aL + int(1, 2), bL = int(1, 9), bR = -int(1, 9), v = int(2, 8), sym = pick(["<", ">", "≤", "≥"]), l = aL * v + bL, r = aR * v + bR, y = OPS3[sym](l, r);
        return { q: `x = ${v}. Work out both sides of ${EX3(aL, bL)} ${sym} ${EX3(aR, bR)}. Is it true?`, a: `${NEG3(l)} and ${NEG3(r)}: ${y ? "yes" : "no"}`, parts: [N3(l, "Left side"), N3(r, "Right side"), YN3(y, "True?")] }; },
      "0-yellow-3": () => { const a = int(2, 4), b = int(2, 3), x = int(2, 6), yv = -int(1, 4), tot = a * x + b * yv, c = tot + pick([-1, 0, 1]), y = tot >= c;
        return { q: `x = ${x} and y = ${NEG3(yv)}. Work out ${a}x + ${b}y. Does ${a}x + ${b}y ≥ ${NEG3(c)} hold?`, a: `${NEG3(tot)}: ${y ? "yes" : "no"}`, parts: [N3(tot, `${a}x + ${b}y`), YN3(y, `≥ ${NEG3(c)}?`)] }; },
      "0-yellow-4": () => { const a = int(3, 7), b = int(1, 9), ans = int(3, 9), c = a * (ans - 1) - b + int(0, a - 1); if (a * ans - b <= c || a * (ans - 1) - b > c) return null; return { q: `Find the smallest integer x that satisfies ${a}x − ${b} > ${NEG3(c)}.`, a: NEG3(ans), parts: [N3(ans, "x")] }; },
      "0-red-0": () => { const nm = pick(NAMES3), k = int(2, 5), kind = int(0, 3); const alt = (top) => Array.from({ length: 60 }, (_, i) => top - i);
        if (kind === 0) return { q: `${nm} says ${k}x > x for every value of x. Give an integer counterexample.`, a: "Any x ≤ 0, such as x = −1", parts: [N3(-1, "x", { alt: alt(0) })] };
        if (kind === 1) return { q: `${nm} says x + ${k} > ${k} for every value of x. Give an integer counterexample.`, a: "Any x ≤ 0, such as x = 0", parts: [N3(0, "x", { alt: alt(0) })] };
        if (kind === 2) return { q: `${nm} says ${k}x ≥ x for every value of x. Give an integer counterexample.`, a: "Any x ≤ −1, such as x = −1", parts: [N3(-1, "x", { alt: alt(-1) })] };
        return { q: `${nm} says ${k + 5} − x < ${k + 5} for every value of x. Give an integer counterexample.`, a: "Any x ≤ 0, such as x = 0", parts: [N3(0, "x", { alt: alt(0) })] }; },
      "0-red-1": () => { const a = int(1, 6), p = int(2, 8), c = int(2, 3), m = p + pick([-3, -2, -1, 1, 2, 3]), b = a + p, d = c * m, y = p < m;
        return { q: `Is there any value of x that satisfies both x + ${a} > ${b} and ${c}x < ${NEG3(d)}?`, a: y ? `Yes: x > ${p} and x < ${m}, such as x = ${FMT3(p + (m - p) / 2)}` : `No: the first needs x > ${p}, the second x < ${NEG3(m)}`, parts: [YN3(y, "Any value?")] }; },
      "0-red-2": () => { const a = int(2, 4), b = int(1, 9), c = int(4, 20), L = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => a * x - b > c); if (!L.length || L.length === 10) return null; return { q: `x is a whole number from 1 to 10. How many values satisfy ${a}x − ${b} > ${c}?`, a: CNT3(L), parts: [N3(L.length, "How many")] }; },
      "0-red-3": () => { const a = int(2, 4), x = int(2, 6), c = a * x + int(3, 12), strict = R() < 0.5, ans = strict ? c - a * x - 1 : c - a * x; return { q: `x = ${x}. Find the largest integer y so that ${a}x + y ${strict ? "<" : "≤"} ${c}.`, a: NEG3(ans), parts: [N3(ans, "y")] }; },
      "0-red-4": () => { const a = int(1, 9), n = int(-4, 8), sym = pick(SY3); return { q: `Which values of x satisfy x + ${a} ${sym} ${NEG3(a + n)}? Write them as an inequality.`, a: `x ${sym} ${NEG3(n)}`, parts: SETP3(sym, n) }; },
      "1-green-0": () => { const a = int(1, 9), n = int(1, 7), sym = pick([">", "≥", "<", "≤"]), up = sym === ">" || sym === "≥";
        return { q: `x + ${a} ${sym} ${n + a} has its boundary at ${n}. The number line shows x = ${n - 1} is ${up ? "false" : "true"} and x = ${n + 1} is ${up ? "true" : "false"}. Write the solution set.`, a: `x ${sym} ${n}`, parts: SETP3(sym, n), graph: INL(n - 3, n + 3, [], { marks: [{ v: n - 1, t: up ? "✗" : "✓", c: up ? undefined : OKC3 }, { v: n + 1, t: up ? "✓" : "✗", c: up ? OKC3 : undefined }] }) }; },
      "1-green-1": () => { const a = int(1, 9), c = int(-3, 9), sym = pick(SY3); return { q: `What is the boundary of x − ${a} ${sym} ${NEG3(c)}? (Where are both sides equal?)`, a: NEG3(a + c), parts: [N3(a + c, "Boundary")] }; },
      "1-green-2": () => { const a = int(1, 9), n = int(-3, 9), sym = pick(SY3); return setQ(1, a, sym, n + a); },
      "1-green-3": () => { const k = int(2, 6), n = int(2, 9), sym = pick(SY3); return setQ(k, 0, sym, k * n); },
      "1-green-4": () => { const k = int(2, 5), m = k * int(2, 6) + int(1, k - 1), L = INTS3(LT(m / k), 1, 100); return { q: `How many positive integers satisfy ${k}x < ${m}?`, a: CNT3(L), parts: [N3(L.length, "How many")] }; },
      "1-yellow-0": () => { const a = int(2, 6), b = int(1, 9), n = int(2, 8), sym = pick([">", "≥"]); return setQ(a, -b, sym, a * n - b); },
      "1-yellow-1": () => { const a = int(2, 6), b = int(1, 9), n = int(1, 7), sym = pick(["<", "≤"]); return setQ(a, b, sym, a * n + b); },
      "1-yellow-2": () => { const c = int(8, 20), n = int(1, c - 2), sym = pick(SY3); return setQ(-1, c, sym, c - n); },
      "1-yellow-3": () => { const a = int(2, 5), b = int(1, 9), n = -int(1, 5), sym = pick(SY3); return setQ(a, b, sym, a * n + b); },
      "1-yellow-4": () => { const k = int(2, 3), lo = int(-2, 3), hi = lo + k * int(2, 4) + int(0, k - 1), L = INTS3(BTW(lo / k, true, hi / k, true)); if (!L.length) return null; return { q: `How many integers satisfy ${NEG3(lo)} < ${k}x < ${NEG3(hi)}?`, a: CNT3(L), parts: [N3(L.length, "How many")] }; },
      "1-red-0": () => { const a = int(2, 4), n = int(1, 6), d = int(1, 9), c = a * n + d, sym = pick(SY3); return setQ(-a, c, sym, d); },
      "1-red-1": () => { const a = int(3, 9), b = int(1, 9), ans = int(2, 9), c = a * ans + b + int(1, a); return { q: `x is an integer. Find the largest x that satisfies ${a}x + ${b} < ${c}.`, a: NEG3(ans), parts: [N3(ans, "x")] }; },
      "1-red-2": () => { const a = int(2, 5), m = int(2, 7), k = pick([-1, 1]) * int(1, 9), c = a * m + k, sym = pick([">", "≥", "<", "≤"]); return { q: `The solution set of ${a}x ${k < 0 ? "−" : "+"} k ${sym} ${NEG3(c)} is x ${sym} ${m}. Find k.`, a: `k = ${Math.abs(k)}`, parts: [N3(Math.abs(k), "k")] }; },
      "1-red-3": () => { const a = int(2, 3), b = int(1, 7), c = int(1, 5), d = c + int(3, 9), L = INTS3(BTW(b / a, true, d - c, false)); if (!L.length) return null; return { q: `How many integers satisfy both ${a}x > ${b} and x + ${c} ≤ ${d}?`, a: CNT3(L), parts: [N3(L.length, "How many")] }; },
      "1-red-4": () => { const nm = pick(NAMES3), f = int(2, 5), r = int(2, 4), M = f + r * int(4, 9) + int(0, r - 1), ans = Math.floor((M - f) / r); return { q: `A taxi costs £${f} plus £${r} a mile. ${nm} has £${M}. What is the greatest number of whole miles ${nm} can travel?`, a: `${ans}, because ${f} + ${r}m ≤ ${M}`, parts: [N3(ans, "Miles")] }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Put the number in place of x, then multiply before you add or subtract.", look: [/Use the table/] }, "0-green-1": { how: 0, t: "Substitute, work it out, then ask: is the inequality true?", look: [/satisfy/] },
    "0-green-2": { how: 0, t: "≥ and ≤ include equal, so a value that makes both sides equal does satisfy it.", look: [/includes equal/] }, "0-green-3": { how: 0, t: "Subtracting a negative adds.", look: [/Work out/] },
    "0-green-4": { how: 0, t: "Test 1, then 2, then 3: stop at the first one that makes it true.", look: [/smallest/] },
    "0-yellow-0": { how: 0, t: "Watch the symbol: > and < are false when both sides are equal.", look: [/satisfy/] }, "0-yellow-1": { how: 0, t: "Put the negative number in brackets when you substitute.", look: [/satisfy/] },
    "0-yellow-2": { how: 1, t: "Work out each side separately, then compare the two numbers.", look: [/both sides/] }, "0-yellow-3": { how: 1, t: "Multiply each letter by its number first. Adding a negative takes away.", look: [/hold/] },
    "0-yellow-4": { how: 0, t: "Find where both sides are equal, then test the whole numbers just above it.", look: [/smallest integer/] },
    "0-red-0": { how: 2, t: "Try 0, then a negative number.", look: [/counterexample/] }, "0-red-1": { how: 2, t: "Find the solution set of each one. Do they overlap?", look: [/both/] },
    "0-red-2": { how: 0, t: "Find the boundary, then count the whole numbers on the true side, up to 10.", look: [/How many/] }, "0-red-3": { how: 1, t: "Work out the x part first. What can y be so the total stays below (or at) the limit?", look: [/largest integer y/] },
    "0-red-4": { how: 0, t: "Find the value that makes both sides equal, then test a value either side.", look: [/as an inequality/] },
    "1-green-0": { how: 0, t: "The ✓ shows the true side. Does the symbol keep the boundary in?", look: [/number line/] }, "1-green-1": { how: 0, t: "The boundary is where both sides are equal: solve it like an equation.", look: [/boundary/] },
    "1-green-2": { how: 0, t: "Find the boundary, test a value on one side, then write x, the symbol and the number.", look: [/solution set/] }, "1-green-3": { how: 1, t: "The boundary is where the multiple equals the number: divide.", look: [/solution set/] },
    "1-green-4": { how: 1, t: "Find the boundary (it may be a decimal), then count 1, 2, 3 … up to it.", look: [/positive integers/] },
    "1-yellow-0": { how: 1, t: "Boundary first, then test one value to find the true side.", look: [/solution set/] }, "1-yellow-1": { how: 1, t: "Boundary first, then test. ≤ keeps the boundary in.", look: [/solution set/] },
    "1-yellow-2": { how: 2, t: "Taking x away: a bigger x makes the left side smaller. Test a value to check the side.", look: [/solution set/] }, "1-yellow-3": { how: 1, t: "The boundary can be negative. Test a value near it.", look: [/solution set/] },
    "1-yellow-4": { how: 1, t: "Find both boundaries, then list the integers strictly between them.", look: [/How many integers/] },
    "1-red-0": { how: 2, t: "Find the boundary, then test a value: is the true side above or below?", look: [/solution set/] }, "1-red-1": { how: 1, t: "Find the boundary, then step down to the largest whole number that keeps it true.", look: [/largest x/] },
    "1-red-2": { how: 1, t: "The boundary is the number in the solution set: put it into the left side.", look: [/Find k/] }, "1-red-3": { how: 1, t: "Find each solution set, then list the integers in both.", look: [/both/] },
    "1-red-4": { how: 1, t: "Write the cost for m miles, keep it at or below the money, then test whole numbers.", look: [/taxi/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Inequalities and substitution", intro: "A new question every time. Pick your level.", visLabel: "Show the number line",
  note: "Easy: find the boundary. Medium: the smallest or largest integer that works. Hard: find the missing number in an inequality.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const a = int(2, 6), b = int(1, 9), n = int(-3, 8), c = a * n + b, sym = ["<", "≤", ">", "≥"][int(0, 3)], S = SOL3(a, b, sym, 0, c); return { q: `What is the boundary of ${EX3(a, b)} ${sym} ${NEG3(c)}?`, ans: n, work: `${EX3(a, b)} = ${NEG3(c)} when x = ${NEG3(n)}: ${SUBS3(a, b, n)} = ${NEG3(c)}. The solution set is ${INEQ3(S.set)}.`, spec: INL(n - 4, n + 4, [S.set]) }; }
    if (level === "medium") { const a = int(2, 7), b = int(1, 9), big = R() < 0.5, n = int(1, 8), c = a * n + b + int(1, a - 1), bnd = (c - b) / a; // a decimal boundary
      const ans = big ? Math.floor(bnd) + 1 : Math.floor(bnd); return { q: `What is the ${big ? "smallest" : "largest"} integer that satisfies ${EX3(a, b)} ${big ? ">" : "<"} ${c}?`, ans, work: `The boundary is ${FMT3(bnd)}${Number.isInteger(bnd) ? "" : " (not a whole number)"}. x = ${NEG3(ans)}: ${SUBS3(a, b, ans)} = ${a * ans + b}, ${a * ans + b} ${big ? ">" : "<"} ${c} is true.`, spec: INL(Math.floor(bnd) - 3, Math.ceil(bnd) + 3, [big ? GT(+bnd.toFixed(2)) : LT(+bnd.toFixed(2))]) }; }
    const a = int(2, 6), m = int(1, 8), k = int(1, 12), sym = ["<", "≤", ">", "≥"][int(0, 3)], c = a * m + k;
    return { q: `The solution set of ${a}x + k ${sym} ${c} is x ${sym} ${m}. Find k.`, ans: k, work: `The boundary is x = ${m}, so ${a} × ${m} + k = ${c}: ${a * m} + k = ${c}, k = ${k}.`, spec: INL(m - 4, m + 4, [SET3(sym, m)]) };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "practice table", sub: "Bronze 5 uses this table.", items: [{ label: "Bronze 5", spec: L.tiered.bronze[4][3].graph }] };

// ---------- Build it up: find the solution set ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1)), sym = SY3[i(0, 3)], n = i(-4, 8), kind = i(0, 2);
    const [a, b] = kind === 0 ? [1, i(1, 9)] : kind === 1 ? [i(2, 5), -i(1, 9)] : [-1, i(9, 15)], c = a * n + b, S = SOL3(a, b, sym, 0, c), t = n + 1, tv = a * t + b;
    return { a, b, sym, c, n, S, t, tv, tOk: OPS3[sym](tv, c) }; };
  const s1 = (M) => ({ kind: "num", ans: M.n, label: "The boundary: both sides equal when x =", why: () => `${SUBS3(M.a, M.b, M.n)} = ${NEG3(M.c)}`, hint: "solve it as if it were =" });
  const s2 = (M) => ({ kind: "pick", label: `Test x = ${NEG3(M.t)}: ${SUBS3(M.a, M.b, M.t)} = ${NEG3(M.tv)}. Is ${NEG3(M.tv)} ${M.sym} ${NEG3(M.c)}?`, options: [{ t: "True", v: "t" }, { t: "False", v: "f" }], ans: M.tOk ? "t" : "f", why: () => (M.tOk ? "True: values above the boundary work" : "False: values above the boundary don't work"), hint: "compare the two numbers" });
  const s3 = (M) => ({ kind: "pick", label: "So the solution set is", options: [{ t: "above the boundary", v: "a" }, { t: "below the boundary", v: "b" }], ans: M.tOk ? "a" : "b", why: () => (M.tOk ? "above: the test value was true" : "below: the test value was false"), hint: "the true side" });
  const s4 = (M) => ({ kind: "pick", label: "The symbol", options: SY3.map((s) => ({ t: `x ${s}`, v: s })), ans: M.S.sym, why: () => `${INEQ3(M.S.set)}: the boundary is ${OPS3[M.sym](M.c, M.c) ? "kept in" : "left out"}`, hint: `is ${NEG3(M.c)} ${M.sym} ${NEG3(M.c)} true? Then the boundary is in` });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Find the solution set of ${EX3(M.a, M.b)} ${M.sym} ${NEG3(M.c)}.`, spec: INL(M.n - 4, M.n + 4, []), steps: steps(M) }; } });
  return { 1: { title: "find the solution set", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The boundary", "New: where are both sides equal?", (M) => [s1(M)]), card("Test a value", "New: is it true just above the boundary?", (M) => [s1(M), s2(M)]), card("The solution set", "New: which side, and is the boundary in?", (M) => [s1(M), s2(M), s3(M), s4(M)])] } };
})();

const DRAWQ = false;
