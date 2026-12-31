// U3-L1 Describing sets of numbers: lesson-specific interactive code
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SY3 = ["<", "≤", ">", "≥"];
const WORDS3 = { "<": "less than", "≤": "less than or equal to", ">": "greater than", "≥": "greater than or equal to" };
const SET3 = (sym, n) => (sym === ">" ? GT(n) : sym === "≥" ? GE(n) : sym === "<" ? LT(n) : LE(n)); // x sym n as a set
const IN3 = (s, v) => (s.a === null || s.a === undefined || (s.ao ? v > s.a : v >= s.a)) && (s.b === null || s.b === undefined || (s.bo ? v < s.b : v <= s.b));
const FMT3 = (v) => NEG3(+(+v).toFixed(2));
const CNT3 = (L) => (L.length ? `${L.length} (they are ${L.length > 1 ? L.slice(0, -1).map(NEG3).join(", ") + " and " + NEG3(L[L.length - 1]) : NEG3(L[0])})` : "0");

// ---------- explorer: the set tester ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const STEPS = [
    { t: "Greater than", show: "x > 2", words: "x is greater than 2", s: GT(2), win: "2 is not in the set: > leaves it out, so the circle at 2 is open. Every number to the right is in, even 2.5 and 1000: the arrow shows the set never stops." },
    { t: "Less than or equal to", show: "x ≤ −1", words: "x is less than or equal to −1", s: LE(-1), win: "≤ includes −1, so the circle is filled. ‘Less than’ goes to the left." },
    { t: "The letter on the right", show: "3 > x", words: "3 is greater than x", s: LT(3), win: "3 > x reads ‘3 is greater than x’, so x is less than 3. It's the same set as x < 3." },
    { t: "Two ends", show: "−3 < x ≤ 4", words: "x is greater than −3 and less than or equal to 4", s: BTW(-3, true, 4, false), win: "Two ends, two circles: open at −3 (left out), filled at 4 (kept in), joined by a line. No arrows: the set stops at both ends." },
  ];
  const FROM = -8, TO = 8, W = 760, H = 178, pad = 40, base = 120, X = (v) => pad + ((v - FROM) / (TO - FROM)) * (W - 2 * pad);
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div style="display:flex;gap:14px;align-items:baseline;flex-wrap:wrap;background:#FFF8E6;border-radius:14px;padding:8px 14px"><span data-ineq style="font-size:34px;font-weight:900"></span><span data-words style="font-size:19px;font-weight:700;color:#4B5563"></span></div>
      <div data-g style="background:#fff;border-radius:16px;padding:4px;margin-top:8px;touch-action:none;cursor:pointer"></div>
      <div style="display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:6px;font-size:20px;font-weight:800">
        <label>x = <input data-v type="range" min="${FROM}" max="${TO}" step="0.5" value="0" style="width:220px;vertical-align:middle"></label><span data-vv style="min-width:3em"></span>
        <button type="button" data-b2="test">Test this value</button><button type="button" data-b2="show">Show the set</button></div>
      <div data-chips style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:8px;min-height:34px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:17px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:4em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b2="next">Next step</button><button type="button" data-b2="free">Skip to free play</button><button type="button" data-b2="new">New inequality</button><button type="button" data-b2="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, P = null, tested = [], shown = false, fb = "";
  const ends = () => [P.s.a, P.s.b].filter((e) => e !== null && e !== undefined);
  function load(p) { P = p; tested = []; shown = false; fb = ""; q("[data-v]").value = 0; }
  const val = () => +q("[data-v]").value;
  const met = () => tested.length >= 4 && tested.some((t) => t.in) && tested.some((t) => !t.in) && ends().every((e) => tested.some((t) => t.v === e));
  function svg() {
    const v = val(), s = P.s, hasA = s.a !== null && s.a !== undefined, hasB = s.b !== null && s.b !== undefined;
    let g = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="Number line from −8 to 8 with a point at ${FMT3(v)}"><line x1="${pad - 16}" y1="${base}" x2="${W - pad + 16}" y2="${base}" stroke="#23264A" stroke-width="3" stroke-linecap="round"/>`;
    for (let k = FROM; k <= TO; k++) g += `<line x1="${X(k)}" y1="${base - 9}" x2="${X(k)}" y2="${base + 9}" stroke="#23264A" stroke-width="2"/><text x="${X(k)}" y="${base + 34}" text-anchor="middle" font-size="19" font-weight="700" fill="#23264A">${NEG3(k)}</text>`;
    tested.forEach((t) => (g += `<circle cx="${X(t.v)}" cy="${base}" r="6" fill="${t.in ? "#0F9D8A" : "#C4314B"}"/>`));
    if (shown) { const y = 26, c = "#0F9D8A", x1 = hasA ? X(s.a) : pad - 10, x2 = hasB ? X(s.b) : W - pad + 10;
      g += `<line x1="${hasA ? x1 + 11 : x1 + 14}" y1="${y}" x2="${hasB ? x2 - 11 : x2 - 14}" y2="${y}" stroke="${c}" stroke-width="9"/>`;
      if (!hasA) g += `<path d="M ${x1 - 8} ${y} l 26 -15 v 30 z" fill="${c}"/>`; if (!hasB) g += `<path d="M ${x2 + 8} ${y} l -26 -15 v 30 z" fill="${c}"/>`;
      [[hasA, s.a, s.ao], [hasB, s.b, s.bo]].forEach(([has, e, open]) => { if (has) g += `<line x1="${X(e)}" y1="${y + 11}" x2="${X(e)}" y2="${base - 6}" stroke="${c}" stroke-width="2" stroke-dasharray="6 5"/><circle cx="${X(e)}" cy="${y}" r="11" fill="${open ? "#fff" : c}" stroke="${c}" stroke-width="5"/>`; }); }
    const inNow = IN3(s, v);
    g += `<line x1="${X(v)}" y1="${base - 30}" x2="${X(v)}" y2="${base - 4}" stroke="#23264A" stroke-width="3"/><circle cx="${X(v)}" cy="${base - 40}" r="13" fill="#FFB020" stroke="#23264A" stroke-width="3"/><text x="${X(v)}" y="${base - 60}" text-anchor="middle" font-size="18" font-weight="900" fill="#23264A" stroke="#fff" stroke-width="6" paint-order="stroke">x = ${FMT3(v)}</text>`;
    return g + `</svg>`; }
  function render() {
    q("[data-ineq]").innerHTML = tex(P.show); q("[data-words]").textContent = P.words; q("[data-g]").innerHTML = svg(); q("[data-vv]").textContent = FMT3(val());
    q("[data-chips]").innerHTML = tested.map((t) => `<span style="padding:4px 10px;border-radius:999px;font-size:16px;font-weight:800;${t.in ? "background:#D6F5EC;color:#0F6E5C" : "background:#FDE2E6;color:#A3243A"}">${FMT3(t.v)} ${t.in ? "✓ in" : "✗ out"}</span>`).join("");
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    const need = ends().map(FMT3).join(" and ");
    q("[data-how]").textContent = freeMode ? "Test values, then press Show the set to check your thinking." : shown ? "Look at the circle and the arrow. Then press Next step." : `Drag the point (or use the slider) and test at least 4 values: some in the set, some out, and the end ${ends().length > 1 ? "numbers" : "number"} ${need}.`;
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !shown; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="show"]').style.display = freeMode ? "" : "none"; q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; }
  function test() {
    const v = val(), inn = IN3(P.s, v); if (!tested.some((t) => t.v === v)) tested.push({ v, in: inn });
    const s = P.s, why = [], qq = (sym, e) => `is ${FMT3(v)} ${sym} ${FMT3(e)}? ${(sym === ">" ? v > e : sym === "≥" ? v >= e : sym === "<" ? v < e : v <= e) ? "Yes" : "No"}`;
    if (s.a !== null && s.a !== undefined) why.push(qq(s.ao ? ">" : "≥", s.a)); if (s.b !== null && s.b !== undefined) why.push(qq(s.bo ? "<" : "≤", s.b));
    fb = `${inn ? "✓" : "✗"} <b>${FMT3(v)}</b> is ${inn ? "" : "not "}in the set: ${why.join("; ")}.`;
    if (!freeMode && !shown && met()) { shown = true; fb += `<br><b>${STEPS[step].win}</b>`; } }
  const rnd = () => { const R = Math.random, i = (a, b) => a + Math.floor(R() * (b - a + 1)), t = i(0, 4);
    if (t < 4) { const sym = SY3[t], n = i(-6, 6); return { show: `x ${sym} ${NEG3(n)}`, words: `x is ${WORDS3[sym]} ${NEG3(n)}`, s: SET3(sym, n) }; }
    const a = i(-7, 2), b = a + i(2, 6), ao = R() < 0.5, bo = R() < 0.5, s = BTW(a, ao, b, bo); return { show: INEQ3(s), words: `x is ${ao ? "greater than" : "greater than or equal to"} ${NEG3(a)} and ${bo ? "less than" : "less than or equal to"} ${NEG3(b)}`, s }; };
  let drag = false; const g = q("[data-g]");
  const fromEv = (e) => { const r = g.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W, v = Math.round((FROM + ((x - pad) / (W - 2 * pad)) * (TO - FROM)) * 2) / 2; q("[data-v]").value = Math.max(FROM, Math.min(TO, v)); render(); };
  g.addEventListener("pointerdown", (e) => { drag = true; try { g.setPointerCapture(e.pointerId); } catch (er) { /* not supported */ } fromEv(e); });
  g.addEventListener("pointermove", (e) => { if (drag) fromEv(e); }); ["pointerup", "pointercancel"].forEach((ev) => g.addEventListener(ev, () => (drag = false)));
  q("[data-v]").addEventListener("input", render);
  host.querySelectorAll("[data-b2]").forEach((el) => (el.onclick = () => { const k = el.dataset.b2;
    if (k === "test") test();
    if (k === "show") { shown = true; fb = `The set ${tex(P.show)}: ${ends().map((e) => `${FMT3(e)} is ${IN3(P.s, e) ? "in (filled circle)" : "not in (open circle)"}`).join(", ")}.`; }
    if (k === "next" && shown) { step++; if (step >= STEPS.length) { freeMode = true; load(rnd()); } else load(STEPS[step]); }
    if (k === "free") { freeMode = true; load(rnd()); }
    if (k === "new") load(rnd());
    if (k === "guide") { freeMode = false; step = 0; load(STEPS[0]); }
    render(); }));
  load(STEPS[0]); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  inequality: (t) => { const k = Math.floor(t / 1.1) % 4, sym = [">", "≥", "<", "≤"][k]; return { spec: INL(-1, 5, [SET3(sym, 2)]), cap: `x ${sym} 2: x is ${WORDS3[sym]} 2` }; },
  integer: (t) => { const k = Math.floor(t / 0.45) % 11; return { spec: INL(-4, 4, [], { dots: [-4, -3, -2, -1, 0, 1, 2, 3, 4].slice(0, Math.min(9, k)), marks: k >= 9 ? [{ v: 2.5, t: "2.5 ✗" }] : [] }), cap: k >= 9 ? "2.5 is not an integer" : "integers: whole numbers, negatives and zero too" }; },
  set: (t) => { const vals = [1.5, 2, 3.7, 4, 5.5], k = Math.floor(t / 0.6) % 8; return { spec: INL(-2, 6, k >= 6 ? [GT(1)] : [], { dots: vals.slice(0, Math.min(5, k)) }), cap: k >= 6 ? "x > 1: every number greater than 1" : "1.5, 2, 3.7 … are all in the set x > 1" }; },
  "open circle": (t) => { const k = Math.floor(t / 1) % 2; return { spec: INL(-1, 5, [GT(2)], { marks: k ? [{ v: 2, t: "2?" }] : [] }), cap: k ? "is 2 > 2? No: 2 is left out" : "x > 2: open circle at 2" }; },
  "filled circle": (t) => { const k = Math.floor(t / 1) % 2; return { spec: INL(-1, 5, [GE(2)], { marks: k ? [{ v: 2, t: "2 ✓", c: "#0F6E5C" }] : [] }), cap: k ? "is 2 ≥ 2? Yes: 2 is in" : "x ≥ 2: filled circle at 2" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  symbols: (t) => { const k = Math.floor(t / 1.2) % 4, sym = [">", "≥", "<", "≤"][k]; return { spec: INL(-1, 5, [SET3(sym, 2)]), step: `x ${sym} 2`, cap: `x is ${WORDS3[sym]} 2` }; },
  lines: (t) => { const k = Math.floor(t / 1.2) % 3, S = [GT(1), LE(2), BTW(-1, true, 3, false)][k]; return { spec: INL(-3, 5, [S]), step: INEQ3(S), cap: ["open circle, arrow right", "filled circle, arrow left", "two circles, joined"][k] }; },
};

// ---------- similar questions ----------
const C3 = (sym, label = "x") => ({ t: "choice", opts: SY3, v: SY3.indexOf(sym), label });
const N3 = (v, label) => ({ t: "num", v, label });
const PICK3 = (opts, v, label) => ({ t: "choice", opts, v, label });
const OF3 = (open, label = "Circle") => PICK3(["Open", "Filled"], open ? 0 : 1, label);
const LR3 = (left, label = "Arrow") => PICK3(["Left", "Right"], left ? 0 : 1, label);
const YN3 = (yes, label) => PICK3(["Yes", "No"], yes ? 0 : 1, label);
// the four ways of writing a double inequality, in a shuffled order: { opts, v }
const DOPTS3 = (s, R) => { const all = [[true, false], [false, true], [true, true], [false, false]].map(([ao, bo]) => INEQ3(BTW(s.a, ao, s.b, bo))), want = INEQ3(s), order = all.map((o) => [R(), o]).sort((p, q) => p[0] - q[0]).map((p) => p[1]); return { opts: order, v: order.indexOf(want) }; };
const SYMTBL3 = TBL(["symbol", "it means"], [["<", "is less than"], ["≤", "is less than or equal to"], [">", "is greater than"], ["≥", "is greater than or equal to"]]);
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const dbl = (lo, hi, minW = 2, maxW = 6) => { const a = int(lo, hi), b = a + int(minW, maxW); return BTW(a, R() < 0.5, b, R() < 0.5); };
    const single = (lo = -6, hi = 6) => { const sym = pick(SY3), n = int(lo, hi); return { sym, n, s: SET3(sym, n) }; };
    const lines = () => { const A = single(-4, 4), B = single(-4, 4), C = dbl(-4, 0, 2, 4); return { A, B, C, spec: INL(-5, 5, [{ ...A.s, label: "A" }, { ...B.s, label: "B" }, { ...C, label: "C" }]) }; };
    const G = {
      "0-green-0": () => { const { sym, n } = single(-9, 9); return { q: `Use the table. Write in symbols: x is ${WORDS3[sym]} ${NEG3(n)}.`, a: `x ${sym} ${NEG3(n)}`, parts: [C3(sym), N3(n, "number")], graph: SYMTBL3 }; },
      "0-green-1": () => { const sym = pick(["≤", "≥"]), n = -int(1, 15); return { q: `Write in symbols: x is ${WORDS3[sym]} ${NEG3(n)}.`, a: `x ${sym} ${NEG3(n)}`, parts: [C3(sym), N3(n, "number")] }; },
      "0-green-2": () => { const sym = pick(SY3), b = int(-6, 9), v = pick([b, b, b + 1, b - 1]), yes = IN3(SET3(sym, b), v); return { q: `Is ${NEG3(v)} in the set x ${sym} ${NEG3(b)}?${v === b ? (sym === ">" || sym === "<" ? ` (${sym} leaves the number itself out.)` : ` (${sym} keeps the number itself in.)`) : ""}`, a: yes ? "Yes" : "No", parts: [YN3(yes, "In the set?")] }; },
      "0-green-3": () => { const big = R() < 0.5, strict = R() < 0.5, n = int(-8, 12); const ans = big ? (strict ? n + 1 : n) : strict ? n - 1 : n; return { q: `What is the ${big ? "smallest" : "largest"} integer in the set x ${big ? (strict ? ">" : "≥") : strict ? "<" : "≤"} ${NEG3(n)}?`, a: NEG3(ans), parts: [N3(ans, "Integer")] }; },
      "0-green-4": () => { const a = int(-5, 6), b = a + int(3, 6), L = INTS3(BTW(a, true, b, true)); return { q: `How many integers satisfy ${NEG3(a)} < x < ${NEG3(b)}? List them first.`, a: CNT3(L), parts: [N3(L.length, "How many")] }; },
      "0-yellow-0": () => { const [ph, sym] = pick([["at least", "≥"], ["more than", ">"], ["at most", "≤"], ["fewer than", "<"]]), n = int(1, 20); return { q: `Write in symbols: x is ${ph} ${n}.`, a: `x ${sym} ${n}`, parts: [C3(sym), N3(n, "number")] }; },
      "0-yellow-1": () => { const [ph, sym] = pick([["no more than", "≤"], ["no less than", "≥"]]), n = -int(1, 15); return { q: `Write in symbols: x is ${ph} ${NEG3(n)}.`, a: `x ${sym} ${NEG3(n)}`, parts: [C3(sym), N3(n, "number")] }; },
      "0-yellow-2": () => { const sym = pick(SY3), n = int(-9, 12), flip = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" }[sym]; return { q: `Write ${NEG3(n)} ${sym} x starting with x.`, a: `x ${flip} ${NEG3(n)}`, parts: [C3(flip), N3(n, "number")] }; },
      "0-yellow-3": () => { const s = dbl(-6, 1, 3, 7), L = INTS3(s); return { q: `How many integers satisfy ${INEQ3(s)}?`, a: CNT3(L), parts: [N3(L.length, "How many")] }; },
      "0-yellow-4": () => { const big = R() < 0.5, n = int(-6, 9), d = n + 0.5, ans = big ? n + 1 : n; return { q: `What is the ${big ? "smallest" : "largest"} integer in the set x ${big ? ">" : "<"} ${FMT3(d)}?`, a: NEG3(ans), parts: [N3(ans, "Integer")] }; },
      "0-red-0": () => { const s = dbl(-5, 0, 3, 7), L = INTS3(s), sum = L.reduce((p, q) => p + q, 0); return { q: `x is an integer and ${INEQ3(s)}. Find the sum of all the possible values of x.`, a: NEG3(sum), parts: [N3(sum, "Sum")] }; },
      "0-red-1": () => { const up = R() < 0.5, n = int(-8, 9); return up ? { q: `For integers, x > ${NEG3(n)} is the same set as x ≥ □. What number goes in the box?`, a: NEG3(n + 1), parts: [N3(n + 1, "□")] } : { q: `For integers, x < ${NEG3(n)} is the same set as x ≤ □. What number goes in the box?`, a: NEG3(n - 1), parts: [N3(n - 1, "□")] }; },
      "0-red-2": () => { const kind = pick(["even", "odd", "multiples of 3"]), s = BTW(int(1, 10), false, 0, true); s.b = s.a + int(5, 9); const L = INTS3(s).filter((v) => (kind === "even" ? v % 2 === 0 : kind === "odd" ? Math.abs(v % 2) === 1 : v % 3 === 0)); return { q: `n is an integer and ${INEQ3(s, "n")}. How many values of n are ${kind}?`, a: CNT3(L), parts: [N3(L.length, "How many")] }; },
      "0-red-3": () => { const a = -int(1, 6), b = int(1, 6), lo = pick([["at least", false], ["more than", true]]), hi = pick([["less than", true], ["at most", false]]), L = INTS3(BTW(a, lo[1], b, hi[1])); return { q: `x is an integer. x is ${lo[0]} ${NEG3(a)} and ${hi[0]} ${NEG3(b)}. How many values can x take?`, a: String(L.length), parts: [N3(L.length, "How many")] }; },
      "0-red-4": () => { const a = int(-6, 1), b = a + int(2, 6), A = pick([GT(a), GE(a)]), B = pick([LE(b), LT(b)]), L = INTS3({ a, ao: A.ao, b, bo: B.bo }); return { q: `How many integers are in both sets, ${INEQ3(A)} and ${INEQ3(B)}?`, a: CNT3(L), parts: [N3(L.length, "How many")] }; },
      "1-green-0": () => { const { sym, n } = single(-9, 9), open = sym === "<" || sym === ">"; return { q: `x ${sym} ${NEG3(n)} is shown on a number line. Is the circle at ${NEG3(n)} open or filled?`, a: open ? "Open" : "Filled", parts: [OF3(open)] }; },
      "1-green-1": () => { const { sym, n } = single(-9, 9), left = sym === "<" || sym === "≤"; return { q: `x ${sym} ${NEG3(n)} is shown on a number line. Does the arrow point left or right?`, a: left ? "Left" : "Right", parts: [LR3(left)] }; },
      "1-green-2": () => { const M = lines(); return { q: "Use the diagram. Write the inequality shown by line A.", a: `x ${M.A.sym} ${NEG3(M.A.n)}`, parts: [C3(M.A.sym), N3(M.A.n, "number")], graph: M.spec }; },
      "1-green-3": () => { const M = lines(), o = DOPTS3(M.C, R); return { q: "Use the diagram. Write the inequality shown by line C.", a: INEQ3(M.C), parts: [PICK3(o.opts, o.v, "Inequality")], graph: M.spec }; },
      "1-green-4": () => { const M = lines(), L = INTS3(M.C); return { q: "Use the diagram. How many integers are in the set shown by line C?", a: CNT3(L), parts: [N3(L.length, "How many")], graph: M.spec }; },
      "1-yellow-0": () => { const right = R() < 0.5, n = int(-9, 9), sym = right ? ">" : "<"; return { q: `A number line has an open circle at ${NEG3(n)} and an arrow to the ${right ? "right" : "left"}. Write the inequality.`, a: `x ${sym} ${NEG3(n)}`, parts: [C3(sym), N3(n, "number")] }; },
      "1-yellow-1": () => { const right = R() < 0.5, n = int(-6, 8) + 0.5, sym = right ? "≥" : "≤"; return { q: `A number line has a filled circle at ${FMT3(n)} and an arrow to the ${right ? "right" : "left"}. Write the inequality.`, a: `x ${sym} ${FMT3(n)}`, parts: [C3(sym), N3(n, "number")] }; },
      "1-yellow-2": () => { const s = dbl(-6, 2, 2, 6), o = DOPTS3(s, R); return { q: `A number line has ${s.ao ? "an open" : "a filled"} circle at ${NEG3(s.a)} and ${s.bo ? "an open" : "a filled"} circle at ${NEG3(s.b)}, joined. Write the inequality.`, a: INEQ3(s), parts: [PICK3(o.opts, o.v, "Inequality")] }; },
      "1-yellow-3": () => { const a = int(-6, 3), b = a + int(2, 7), leftIn = R() < 0.5, s = BTW(a, !leftIn, b, leftIn); return { q: `To show ${INEQ3(s)}, which end gets the filled circle?`, a: NEG3(leftIn ? a : b), parts: [N3(leftIn ? a : b, "End")] }; },
      "1-yellow-4": () => { const s = dbl(-6, 2, 2, 6), L = INTS3(s); return { q: `${s.ao ? "An open" : "A filled"} circle at ${NEG3(s.a)} and ${s.bo ? "an open" : "a filled"} circle at ${NEG3(s.b)} are joined. How many integers are in the set?`, a: CNT3(L), parts: [N3(L.length, "How many")] }; },
      "1-red-0": () => { const a = int(-6, 1), b = a + int(2, 6), A = pick([GT(a), GE(a)]), B = pick([LE(b), LT(b)]), L = INTS3({ a, ao: A.ao, b, bo: B.bo }); return { q: `Two sets are drawn: ${INEQ3(A)} and ${INEQ3(B)}. How many integers are in both sets?`, a: CNT3(L), parts: [N3(L.length, "How many")] }; },
      "1-red-1": () => { const nm = pick(["Ella", "Sam", "Raj", "Kim", "Leo", "Mia"]), sym = pick(["≥", "≤"]), n = int(-8, 9); return { q: `${nm} means to show x ${sym} ${NEG3(n)}, but draws an open circle. Which number has ${nm} left out of the set?`, a: NEG3(n), parts: [N3(n, "Number")] }; },
      "1-red-2": () => { const a = int(-6, 2), b = a + int(3, 6), L = INTS3(BTW(a, true, b, true)); return { q: `A set is drawn with two open circles, joined. Its only integers are ${L.map(NEG3).join(", ")}. Where are the circles?`, a: `${NEG3(a)} and ${NEG3(b)}`, parts: [N3(a, "Left circle"), N3(b, "Right circle")] }; },
      "1-red-3": () => { const n = int(2, 6); if (R() < 0.5) { const b = int(-2, 9), k = b - n; return { q: `k is an integer. The set k ≤ x < ${NEG3(b)} contains exactly ${n} integers. Find k.`, a: NEG3(k), parts: [N3(k, "k")] }; } const a = int(-6, 3), k = a + n; return { q: `k is an integer. The set ${NEG3(a)} < x ≤ k contains exactly ${n} integers. Find k.`, a: NEG3(k), parts: [N3(k, "k")] }; },
      "1-red-4": () => { const n = int(-6, 8), gap = pick([1, 1, 2]), up = R() < 0.5; const A = up ? `x > ${NEG3(n)}` : `x < ${NEG3(n)}`, B = up ? `x ≥ ${NEG3(n + gap)}` : `x ≤ ${NEG3(n - gap)}`; return { q: `Are ${A} and ${B} the same set (a) for any numbers, (b) for integers only?`, a: `(a) No: ${FMT3(up ? n + 0.5 : n - 0.5)} is only in ${A}. (b) ${gap === 1 ? "Yes" : "No"}`, parts: [YN3(false, "(a) Any numbers"), YN3(gap === 1, "(b) Integers only")] }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Find the words in the table, then write x, the symbol, then the number.", look: [/Write in symbols/] }, "0-green-1": { how: 0, t: "‘Or equal to’ means the number is included: the symbol has a line under it.", look: [/equal to/] },
    "0-green-2": { how: 0, t: "Put the number into the inequality and ask: is it true?", look: [/Is /] }, "0-green-3": { how: 2, t: "Is the end number itself included? If not, step one whole number inside the set.", look: [/integer/] },
    "0-green-4": { how: 2, t: "< leaves both ends out. List the whole numbers strictly between them.", look: [/List them/] },
    "0-yellow-0": { how: 0, t: "‘At least’ includes the number; ‘more than’ doesn't. ‘At most’ includes it; ‘fewer than’ doesn't.", look: [/at least|more than|at most|fewer than/] }, "0-yellow-1": { how: 0, t: "‘No more than’ means the number or less. ‘No less than’ means the number or more.", look: [/no more|no less/] },
    "0-yellow-2": { how: 1, t: "Read it as written, then say it starting from x. The open end still faces the bigger side.", look: [/starting with x/] },
    "0-yellow-3": { how: 2, t: "Check each end: < leaves it out, ≤ keeps it in. Then count, including the negatives and zero.", look: [/How many integers/] }, "0-yellow-4": { how: 2, t: "Which whole numbers are just inside the set?", look: [/integer/] },
    "0-red-0": { how: 2, t: "List the integers first. Negatives and positives that match cancel out.", look: [/sum/] }, "0-red-1": { how: 2, t: "Which is the first integer in the set? That's the number to start from with ≥ (or ≤).", look: [/same set/] },
    "0-red-2": { how: 2, t: "List every integer in the set, then pick out the ones asked for.", look: [/How many values/] }, "0-red-3": { how: 0, t: "Write it in symbols first, then list the integers.", look: [/at least|more than/] },
    "0-red-4": { how: 2, t: "The numbers in both sets are between the two ends: write one double inequality.", look: [/both sets/] },
    "1-green-0": { how: 0, t: "< and > leave the number out: open. ≤ and ≥ keep it in: filled.", look: [/open or filled/] }, "1-green-1": { how: 0, t: "Greater than goes right; less than goes left.", look: [/left or right/] },
    "1-green-2": { how: 1, t: "Find line A's circle: open or filled? Then which way is the arrow?", look: [/line A/] }, "1-green-3": { how: 2, t: "Line C has two circles: decide each one, open or filled.", look: [/line C/] },
    "1-green-4": { how: 2, t: "List the whole numbers on line C. An open circle's number doesn't count.", look: [/integers/] },
    "1-yellow-0": { how: 1, t: "Open means < or >. Arrow right means greater than.", look: [/open circle/] }, "1-yellow-1": { how: 1, t: "Filled means ≤ or ≥. Then use the arrow's direction.", look: [/filled circle/] },
    "1-yellow-2": { how: 2, t: "Write the left end, x, then the right end. Choose each symbol from its circle.", look: [/joined/] }, "1-yellow-3": { how: 2, t: "The end with ≤ is kept in: that's the filled one.", look: [/filled circle/] },
    "1-yellow-4": { how: 2, t: "List the integers between the circles. Only a filled circle's number counts.", look: [/How many integers/] },
    "1-red-0": { how: 2, t: "Picture both sets on one number line. Where do they overlap?", look: [/both sets/] }, "1-red-1": { how: 0, t: "An open circle leaves its own number out.", look: [/open circle/] },
    "1-red-2": { how: 2, t: "Open circles leave their numbers out, so each circle sits one step outside the integers.", look: [/two open circles/] },
    "1-red-3": { how: 2, t: "Count the integers from the end that's included until you have the right number.", look: [/exactly/] }, "1-red-4": { how: 0, t: "Try a decimal for (a). For (b), list the first few integers in each set.", look: [/same set/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Describing sets of numbers", intro: "A new question every time. Pick your level.", visLabel: "Show the number line",
  note: "Easy: count the integers on a number line. Medium: the smallest or largest integer. Hard: add up the integers in a set.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const a = int(-6, 2), b = a + int(2, 6), s = BTW(a, R() < 0.5, b, R() < 0.5), Ls = INTS3(s); return { q: `How many integers satisfy ${INEQ3(s)}?`, ans: Ls.length, work: `${Ls.map(NEG3).join(", ")}: ${Ls.length} integers.`, spec: INL(a - 2, b + 2, [s], { dots: Ls }) }; }
    if (level === "medium") { const big = R() < 0.5, n = int(-9, 9) + 0.5, ans = big ? Math.ceil(n) : Math.floor(n); return { q: `What is the ${big ? "smallest" : "largest"} integer in the set x ${big ? "≥" : "≤"} ${FMT3(n)}?`, ans, work: `${FMT3(n)} is not an integer, so step to the next whole number inside the set: ${NEG3(ans)}.`, spec: INL(Math.floor(n) - 3, Math.ceil(n) + 3, [big ? GE(n) : LE(n)]) }; }
    const a = -int(2, 8), b = int(1, 9), s = BTW(a, R() < 0.5, b, R() < 0.5), Ls = INTS3(s), sum = Ls.reduce((p, q) => p + q, 0);
    return { q: `x is an integer and ${INEQ3(s)}. What is the sum of all the possible values of x?`, ans: sum, work: `${Ls.map(NEG3).join(" + ")} = ${NEG3(sum)}`, spec: INL(a - 1, b + 1, [s], { dots: Ls }) };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 2 };
U11ACT(() => ({ "1-green-3": L.cycles[1].activity.graph, "1-green-4": L.cycles[1].activity.graph }));
const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 4 and Gold 2 use these number lines.", items: [{ label: "Bronze 4", spec: L.tiered.bronze[3][3].graph }, { label: "Gold 2", spec: L.tiered.gold[1][3].graph }] };

// ---------- Build it up: read a number line ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), sym = SY3[Math.floor(R() * 4)], n = Math.floor(R() * 13) - 6; return { sym, n, open: sym === "<" || sym === ">", left: sym === "<" || sym === "≤" }; };
  const s1 = (M) => ({ kind: "pick", label: "Is the circle open or filled?", options: [{ t: "Open", v: "o" }, { t: "Filled", v: "f" }], ans: M.open ? "o" : "f", why: () => (M.open ? `Open: ${NEG3(M.n)} is not in the set` : `Filled: ${NEG3(M.n)} is in the set`), hint: "is the circle coloured in?" });
  const s2 = (M) => ({ kind: "pick", label: "Which way does the arrow point?", options: [{ t: "Left", v: "l" }, { t: "Right", v: "r" }], ans: M.left ? "l" : "r", why: () => (M.left ? "Left: less than" : "Right: greater than"), hint: "follow the arrow" });
  const s3 = (M) => ({ kind: "pick", label: "So the symbol is", options: SY3.map((s) => ({ t: s, v: s })), ans: M.sym, why: () => `${M.open ? "open" : "filled"} and ${M.left ? "left" : "right"}: ${M.sym}`, hint: "open: < or >; filled: ≤ or ≥" });
  const s4 = (M) => ({ kind: "num", ans: M.n, label: "The number at the circle", why: () => `x ${M.sym} ${NEG3(M.n)}`, hint: "read the scale under the circle" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: "Write the inequality shown on this number line.", spec: INL(M.n - 4, M.n + 4, [SET3(M.sym, M.n)]), steps: steps(M) }; } });
  return { 1: { title: "read a number line", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The circle", "New: open or filled?", (M) => [s1(M)]), card("The arrow", "New: which way does the set go?", (M) => [s1(M), s2(M)]), card("The inequality", "New: put it together as x, a symbol and the number.", (M) => [s1(M), s2(M), s3(M), s4(M)])] } };
})();

const DRAWQ = false;
