// U5-L6 Rounding to one significant figure: lesson-specific interactive code
const { fmt: F, fix: FX, roundTo: rnd, bounds: BND, boundsLine: BLN } = U5;
const COLN = { 6: "millions", 5: "hundred thousands", 4: "ten thousands", 3: "thousands", 2: "hundreds", 1: "tens", 0: "ones", "-1": "tenths", "-2": "hundredths", "-3": "thousandths", "-4": "ten thousandths", "-5": "hundred thousandths", "-6": "millionths" };
const ORD = (i) => i + (["th", "st", "nd", "rd"][i % 100 > 10 && i % 100 < 14 ? 0 : i % 10] || "th");
const comma = (s) => { const [a, b] = String(s).split("."); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (b !== undefined ? "." + b : ""); };
// the significant figures of a number written as a string: [{ d, p }] (p = place value power)
function SF(str) { const s = String(str).replace(/,/g, ""), [ip, dp = ""] = s.split("."), cells = [...ip.split("").map((d, i) => ({ d, p: ip.length - 1 - i })), ...dp.split("").map((d, i) => ({ d, p: -1 - i }))]; const k = cells.findIndex((c) => c.d !== "0"); return { sf: cells.slice(k), lead: k }; }
const PVS = (num, o = {}) => ({ pvc: Object.assign({ num }, o) });
// rounding to k significant figures
const EXPO = (x) => Math.floor(Math.log10(Math.abs(x)) + 1e-9); // the power of the 1st significant figure
const STEP = (x, k) => FX(10 ** (EXPO(x) - k + 1)); // the column you round to
const RSF = (x, k) => rnd(x, STEP(x, k));
const FSF = (r, k) => F(r, { dp: Math.max(0, k - 1 - EXPO(r)) }); // keeps the zeros that are significant: 0.30 to 2 s.f.
const KEEPZ = (r, k) => (FSF(r, k) !== F(r) ? FSF(r, k) : undefined); // only when the answer has a significant zero on the end
const SFW = (k) => `${k} significant figure${k === 1 ? "" : "s"}`;
const ST = (x) => F(x, { comma: false }); // a number as typed: 0.0367
// the number line for rounding x to k s.f.: the two neighbours, halfway, the number and an arrow to the answer
const SFLINE = (x, k, o = {}) => U5.nlFor(x, STEP(x, k), Object.assign({ arrow: true, mid: false }, o));
const WORDK = (k) => (k === 1 ? "1 s.f." : `${k} s.f.`);

// ---------- explorer: the significant figure rounder ----------
function mountExplorer(host) {
  let s = "4862", k = 1;
  host.innerHTML = `<div class="u5x"><div class="u5x-top"><span class="lbl">Round to</span>${[1, 2, 3].map((n) => `<button type="button" data-k="${n}">${SFW(n)}</button>`).join("")}<span style="flex:1"></span><label class="small">Type a number <input type="text" inputmode="decimal" data-in aria-label="Number" style="width:130px;font:800 18px var(--body);padding:3px 8px;border:2px solid var(--ink);border-radius:8px"></label><button type="button" data-rand>🎲 New number</button></div>
    <div class="u6x-vis"><div class="u5x-line" data-chart></div><div class="u5x-line" data-line></div></div>
    <div class="u5x-read"><div><b>The number</b><span data-n></span></div><div><b>Round to the</b><span data-c></span></div><div><b>The next digit</b><span data-d></span></div><div class="ans"><b data-kl></b><span data-r></span></div></div>
    <div class="u5x-why" data-why></div></div>`;
  const q = (x) => host.querySelector(x);
  function draw() {
    const v = +s, I = SF(s), n = I.sf.length, step = STEP(v, k), r = RSF(v, k), nx = I.sf[k], N = SFLINE(v, k, { label: comma(s) });
    host.querySelectorAll("[data-k]").forEach((b) => b.classList.toggle("on", +b.dataset.k === k));
    q("[data-chart]").innerHTML = graph(PVS(s, nx ? { upto: k, focus: k + 1, lead: true } : { upto: Math.min(k, n), lead: true }), 520);
    q("[data-line]").innerHTML = graph(N, 460);
    q("[data-n]").textContent = comma(s); q("[data-c]").textContent = COLN[EXPO(v) - k + 1] || ""; q("[data-d]").textContent = nx ? nx.d : "none";
    q("[data-kl]").textContent = `To ${WORDK(k)}`; q("[data-r]").textContent = FSF(r, k);
    const keep = I.sf.slice(0, k).map((c) => c.d).join(", ");
    q("[data-why]").innerHTML = !nx ? `${comma(s)} has only ${n} significant figure${n === 1 ? "" : "s"}, so there is nothing to round.`
      : `Keep ${k === 1 ? "the 1st significant figure" : `the first ${k} significant figures`} (${keep}). The last one is in the <b>${COLN[EXPO(v) - k + 1]}</b> column, so ${comma(s)} is between <b>${F(N.lo)}</b> and <b>${F(N.hi)}</b>. The next digit is <b>${nx.d}</b>: ${+nx.d >= 5 ? "5 or more, so round <b>up</b>" : "less than 5, so round <b>down</b>"} to <b>${FSF(r, k)}</b>.` +
        (Math.abs(r) >= 10 && EXPO(r) - k + 1 > 0 ? ` The zeros after it are placeholders.` : I.lead ? ` The zeros at the start still hold the place.` : "");
  }
  host.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { k = +b.dataset.k; draw(); }));
  q("[data-in]").addEventListener("change", (ev) => { const t = ev.target.value.replace(/[,\s]/g, "");
    if (/^\d*\.?\d+$|^\d+\.?$/.test(t) && /[1-9]/.test(t)) { const [ip, dp = ""] = t.replace(/\.$/, "").split("."), v = +t; if (dp.length <= 7 && ip.replace(/^0+/, "").length <= 7 && EXPO(v) >= -4) { s = (ip.replace(/^0+(?=\d)/, "") || "0") + (dp ? "." + dp : ""); draw(); } }
    ev.target.value = ""; });
  q("[data-rand]").onclick = () => { const R = U5.R, P = U5.pick, nz = () => String(R(1, 9)), dg = () => String(R(0, 9));
    s = P([() => nz() + dg() + dg() + dg() + (Math.random() < 0.5 ? dg() : ""), () => "0." + "0".repeat(R(0, 3)) + nz() + dg() + dg() + dg(), () => nz() + "." + dg() + dg() + dg(), () => nz() + "9" + String(R(5, 9)) + dg()])(); draw(); };
  draw();
}
(() => { const st = document.createElement("style"); st.textContent = `.u6x-vis { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; align-items: center; } .u6x-vis .u5x-line { cursor: default; } @media (max-width: 800px) { .u6x-vis { grid-template-columns: 1fr; } }`; document.head.appendChild(st); })();

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "significant figure": (t) => { const C = [["4862", 1], ["0.0367", 1], ["27315", 2]], [s, k] = C[Math.floor(t / 3) % C.length], v = +s, r = RSF(v, k);
    return { spec: SFLINE(v, k, { label: comma(s) }), cap: `${comma(s)} to ${SFW(k)} is <b>${FSF(r, k)}</b>` }; },
  "degree of accuracy": (t) => { const k = (Math.floor(t / 3) % 3) + 1, r = RSF(4862, k); return { spec: SFLINE(4862, k, { label: "4,862" }), cap: `4,862 to ${SFW(k)}: <b>${FSF(r, k)}</b>. The more significant figures, the more accurate.` }; },
  placeholder: (t) => { const C = [["5000", "4,862 → 5,000: the three zeros are placeholders"], ["0.04", "0.0367 → 0.04: the zeros at the start are placeholders"], ["70000", "72,315 → 70,000: four placeholder zeros"]], [s, cap] = C[Math.floor(t / 3) % C.length];
    return { spec: PVS(s, { upto: 1, lead: true }), cap }; },
  "lower bound": (t) => { const C = [[600, 100], [0.3, 0.1], [80000, 10000]], [r, s] = C[Math.floor(t / 3) % C.length], N = BLN(r, s, { unit: 0 }); N.nl.halves[1].label = "";
    return { spec: { nl: N.nl }, cap: `${F(r)} to 1 s.f.: lower bound <b>${F(r)} − ${F(s / 2)} = ${F(N.lo)}</b>. It rounds up to ${F(r)}, so it's included.` }; },
  "upper bound": (t) => { const C = [[600, 100], [0.3, 0.1], [80000, 10000]], [r, s] = C[Math.floor(t / 3) % C.length], N = BLN(r, s, { unit: 0 }); N.nl.halves[0].label = "";
    return { spec: { nl: N.nl }, cap: `Upper bound <b>${F(r)} + ${F(s / 2)} = ${F(N.hi)}</b>. But ${F(N.hi)} rounds up to ${F(r + s)}, so it isn't included.` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // numbers of every size rounded to 1, 2 or 3 significant figures
  sfround: (t) => { const C = [["4862", 1], ["0.0367", 1], ["4862", 2], ["0.00821", 1], ["27315", 2], ["0.004862", 3]], [s, k] = C[Math.floor(t / 2.5) % C.length], v = +s, r = RSF(v, k);
    return { spec: SFLINE(v, k, { label: comma(s) }), step: `→ ${FSF(r, k)}`, cap: `<b>${comma(s)}</b> to ${SFW(k)}: round to the ${COLN[EXPO(v) - k + 1]}` }; },
  // a pin sweeps from 0.2 to 0.4: it rounds to 0.3 (1 s.f.) only inside the bracket
  sfback: (t) => { const v = FX(0.2 + (Math.round(t * 23) % 201) / 1000), N = BLN(0.3, 0.1, { unit: 0, pin: v, pinLabel: F(v), label: "0.25 ≤ x < 0.35" }), r = RSF(v, 1);
    return { spec: { nl: N.nl }, step: Math.abs(r - 0.3) < 1e-9 ? "Rounds to 0.3 ✓" : `Rounds to ${F(r)}`, cap: `<b>${F(v)}</b> to 1 significant figure → <b>${F(r)}</b>` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const bl = (r, s, unit) => ({ nl: BLN(r, s, { unit, bracket: false, boundLabels: false }).nl });
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)], who = pick(["Ben", "Mia", "Ava", "Leo", "Sam", "Isla"]);
    const nz = () => int(1, 9), dg = () => int(0, 9);
    const rq = (v, k, label) => { const R = RSF(v, k), kp = KEEPZ(R, k); return Object.assign({ t: "num", v: R, label: label || `To ${WORDK(k)}` }, kp ? { keep: kp } : {}); };
    const G = {
      "0-green-0": () => { const a = nz() * 1000 + int(1, 9) * 100 + int(0, 99), A = Math.floor(a / 1000) * 1000, d = Math.floor(a / 100) % 10;
        return { q: `${F(a)} is between ${F(A)} and ${F(A + 1000)}. The next digit after the ${A / 1000} is ${d}. Round ${F(a)} to 1 significant figure.`, a: F(RSF(a, 1)), parts: [rq(a, 1, `${F(a)} to 1 s.f.`)], graph: SFLINE(a, 1, { arrow: false }) }; },
      "0-green-1": () => { const z = int(1, 2), d1 = nz(), d2 = nz(), s = "0." + "0".repeat(z) + d1 + d2, v = +s;
        return { q: `In ${s} the 1st significant figure is ${d1}, in the ${COLN[-z - 1]}. Is the next digit 5 or more? Round ${s} to 1 significant figure.`, a: F(RSF(v, 1)), parts: [rq(v, 1, `${s} to 1 s.f.`)] }; },
      "0-green-2": () => { const d = int(1, 8), a = d * 1000 + 900 + int(50, 99);
        return { q: `Round ${F(a)} to 2 significant figures. Hint: ${d}9 hundreds rounds up to ${d + 1}0 hundreds.`, a: F((d + 1) * 1000), parts: [rq(a, 2, `${F(a)} to 2 s.f.`)] }; },
      "0-yellow-0": () => { const a = nz() * 10000 + int(0, 9999); return { q: `Round ${F(a)} to 1 significant figure.`, a: F(RSF(a, 1)), parts: [rq(a, 1)] }; },
      "0-yellow-1": () => { const s = "0.00" + nz() + dg() + dg() + nz(), v = +s; return { q: `Round ${s} to 1 significant figure.`, a: F(RSF(v, 1)), parts: [rq(v, 1)] }; },
      "0-yellow-2": () => { const s = nz() + "." + nz() + dg() + dg() + nz(), v = +s, R = RSF(v, 3); return { q: `Round ${s} to 3 significant figures.`, a: FSF(R, 3), parts: [rq(v, 3)] }; },
      "0-red-0": () => { const d = nz(), s = "0." + d + "0" + int(0, 4) + nz(), v = +s; return { q: `${who} rounds ${s} to 2 significant figures and writes 0.${d}. What should ${who} write, and why?`, a: `0.${d}0: the 0 is the 2nd significant figure, so it must be written to show the answer is to 2 s.f.`, parts: [rq(v, 2, `${s} to 2 s.f.`)] }; },
      "0-red-1": () => { const a = pick([999, 995, 9996, 9950, 99950]); return { q: `Round ${F(a)} to 1 significant figure, then to 2 significant figures. What do you notice?`, a: `${F(RSF(a, 1))} both times: the 9s round up into the next column`, parts: [rq(a, 1, `${F(a)} to 1 s.f.`), rq(a, 2, `${F(a)} to 2 s.f.`)] }; },
      "0-red-2": () => { const d = int(2, 9), r0 = d / 100, xs = [FX(r0 - 0.0051), FX(r0 - 0.0049), FX(r0 + 0.0049), FX(r0 + 0.005)];
        return { q: `Which of these round to ${F(r0)} to 1 significant figure: ${xs.map((x) => F(x)).join(", ")}?`, a: `${F(xs[1])} and ${F(xs[2])} (next: the range of values that round to ${F(r0)})`, parts: xs.map((x, i) => ({ t: "yn", v: i === 1 || i === 2, label: `${F(x)}?` })) }; },
      "1-green-0": () => { const v = int(2, 9) * 100; return { q: `A number is ${v} to 1 significant figure, so it was rounded to the nearest 100. Half of 100 is 50. What are the lower and upper bounds?`, a: `${v - 50} and ${v + 50}`, parts: [{ t: "num", v: v - 50, label: "Lower bound" }, { t: "num", v: v + 50, label: "Upper bound" }], graph: bl(v, 100, 0) }; },
      "1-green-1": () => { const d = int(2, 9), v = d / 10; return { q: `A length is ${F(v)} metres to 1 significant figure. The ${d} is in the tenths, so the step is 0.1. What is half a step? What is the lower bound?`, a: `0.05; ${F(FX(v - 0.05))} metres`, parts: [{ t: "num", v: 0.05, label: "Half a step" }, { t: "num", v: FX(v - 0.05), label: "Lower bound (m)" }] }; },
      "1-green-2": () => { const v = int(2, 9) * 1000; return { q: `A number is ${F(v)} to 1 significant figure. Its upper bound is ${F(v + 500)}. Does ${F(v + 500)} round to ${F(v)}?`, a: `No: ${F(v + 500)} rounds up to ${F(v + 1000)}`, parts: [{ t: "yn", v: false, label: `Does ${F(v + 500)} round to ${F(v)}?` }] }; },
      "1-yellow-0": () => { const v = int(2, 9) * 10000; return { q: `A number is ${F(v)} to 1 significant figure. Find the lower and upper bounds.`, a: `${F(v - 5000)} and ${F(v + 5000)}`, parts: [{ t: "num", v: v - 5000, label: "Lower bound" }, { t: "num", v: v + 5000, label: "Upper bound" }] }; },
      "1-yellow-1": () => { const v = int(2, 9) / 100, it = pick(["mass", "length", "width"]), u = it === "mass" ? "kg" : "metres"; return { q: `A ${it} is ${F(v)} ${u} to 1 significant figure. Complete: ___ ≤ ${it} < ___`, a: `${F(FX(v - 0.005))} ≤ ${it} < ${F(FX(v + 0.005))}`, parts: [{ t: "num", v: FX(v - 0.005), label: `___ ≤ ${it}` }, { t: "num", v: FX(v + 0.005), label: `${it} < ___` }] }; },
      "1-yellow-2": () => { const v = int(11, 99) * 100, it = pick(["crowd", "village", "school", "festival"]); return { q: `A ${it} has ${F(v)} people, to 2 significant figures. Find the smallest and largest number of people it could have.`, a: `${F(v - 50)} and ${F(v + 49)}`, parts: [{ t: "num", v: v - 50, label: "Smallest" }, { t: "num", v: v + 49, label: "Largest" }] }; },
      "1-red-0": () => { const v = FX(nz() + nz() / 10), s = F(v, { dp: 2 }); return { q: `A length is ${s} cm to 3 significant figures. Find the lower and upper bounds.`, a: `The 0 is the 3rd s.f., in the hundredths: ${F(FX(v - 0.005))} and ${F(FX(v + 0.005))}`, parts: [{ t: "num", v: FX(v - 0.005), label: "Lower bound (cm)" }, { t: "num", v: FX(v + 0.005), label: "Upper bound (cm)" }] }; },
      "1-red-1": () => { const d = int(2, 9), v = d * 100; return { q: `${who} says '${v} to 1 s.f. and ${v} to 2 s.f. have the same bounds.' Is ${who} right? Find the bounds for 2 s.f.`, a: `No. 1 s.f.: ${v - 50} ≤ x < ${v + 50}. 2 s.f. (the 0 is in the tens): ${v - 5} ≤ x < ${v + 5}`, parts: [{ t: "yn", v: false, label: `Is ${who} right?` }, { t: "num", v: v - 5, label: "2 s.f. lower bound" }, { t: "num", v: v + 5, label: "2 s.f. upper bound" }] }; },
      "1-red-2": () => { const N = pick([100, 1000, 10000]), lb = N - N / 20; return { q: `A number is ${F(N)} to 1 significant figure. What is its lower bound? Test ${F(lb + N / 100)} and ${F(lb - N / 100)} before you answer.`, a: `${F(lb)}: ${F(lb + N / 100)} rounds to ${F(N)}, but ${F(lb - N / 100)} rounds to ${F(N - N / 10)} (numbers below ${F(N)} round to the nearest ${F(N / 10)})`, parts: [{ t: "num", v: lb, label: "Lower bound" }] }; },
    };
    return (G[slot] || G["0-yellow-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "5 or more rounds up; less than 5 rounds down. Keep the zeros.", look: [/next digit after the \d is \d/] },
    "0-green-1": { how: 1, t: "Round to the column of the 1st significant figure. Keep the zeros at the start.", look: [/1st significant figure is \d, in the \w+/] },
    "0-green-2": { how: 2, t: "Rounding the 9 up carries into the next column.", look: [/rounds up to \d+ hundreds/] },
    "0-yellow-0": { how: 0, t: "The 1st significant figure is in the ten thousands. Round to the nearest 10,000.", look: [/[\d,]{6}/] },
    "0-yellow-1": { how: 1, t: "Skip the zeros at the start. Which column is the 1st significant figure in?", look: [/0\.00/] },
    "0-yellow-2": { how: 2, t: "Count three significant figures. The 4th one decides.", look: [/3 significant figures/] },
    "0-red-0": { how: 2, t: "Count the significant figures in the answer. Is a zero one of them?", look: [/2 significant figures/] },
    "0-red-1": { how: 2, t: "When a 9 rounds up, it carries 1 into the next column.", look: [/[\d,]+/] },
    "0-red-2": { how: 1, t: "Find the halfway points either side of the rounded number.", look: [/round to [\d.]+/] },
    "1-green-0": { how: 0, t: "Go 50 down and 50 up.", look: [/Half of 100 is 50/] },
    "1-green-1": { how: 1, t: "Halve 0.1. Take it away from the length.", look: [/step is 0\.1/] },
    "1-green-2": { how: 0, t: "Halfway always rounds up.", look: [/upper bound is [\d,]+/] },
    "1-yellow-0": { how: 0, t: "The 1st s.f. is in the ten thousands: the step is 10,000. Half a step is 5,000.", look: [/[\d,]+ to 1 significant figure/] },
    "1-yellow-1": { how: 1, t: "The 1st s.f. is in the hundredths: half a step is 0.005.", look: [/0\.0\d/] },
    "1-yellow-2": { how: 2, t: "The 2nd s.f. is in the hundreds: half a step is 50. The largest whole number is one less than the upper bound.", look: [/2 significant figures/] },
    "1-red-0": { how: 2, t: "The last significant figure is the 0, in the hundredths. Half a step is 0.005.", look: [/3 significant figures/] },
    "1-red-1": { how: 0, t: "To 2 s.f. the 0 in the tens is significant: the step is 10.", look: [/2 s\.f\./] },
    "1-red-2": { how: 0, t: "Round each test number to 1 significant figure. Below the rounded number, the step is smaller.", look: [/Test [\d,.]+ and [\d,.]+/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: a significant figures rounding drill ----------
const EXT = u5Ext({
  title: "Significant figures drill", visLabel: "Show the number line", intro: "A new number every time. Round it, or find a bound, then check. Use the number line if you need it. Pick your level.",
  note: "Easy: round to 1 significant figure. Medium: 2 and 3 significant figures, and very small numbers. Hard: bounds, and numbers where the 9s carry over.",
  make(level) {
    const R = U5.R, P = U5.pick, nz = () => R(1, 9), dg = () => R(0, 9);
    const num = () => P([() => String(nz() * 1000 + R(0, 999)), () => String(nz() * 10000 + R(0, 9999)), () => "0." + "0".repeat(R(1, 3)) + nz() + dg() + nz(), () => nz() + "." + dg() + nz()])();
    const rq = (s, k) => { const v = +s, r = RSF(v, k), st = STEP(v, k), N = SFLINE(v, k, { label: comma(s) });
      return { q: `Round ${comma(s)} to ${SFW(k)}.`, ans: r, keep: KEEPZ(r, k), spec: N, work: `Round to the ${COLN[EXPO(v) - k + 1]} (${F(st)}). ${comma(s)} is between ${F(N.lo)} and ${F(N.hi)}; halfway is ${F(FX((N.lo + N.hi) / 2))}, so it rounds to ${FSF(r, k)}.` }; };
    if (level === "easy") return rq(num(), 1);
    if (level === "medium") return P([() => rq(num(), 2), () => rq(String(nz() * 10000 + R(0, 9999)), 3), () => rq("0.000" + nz() + dg() + nz(), P([1, 2])), () => rq(nz() + "." + dg() + dg() + nz(), 3)])();
    return P([
      () => { const d = R(2, 9), e = P([2, 3, 4, -1, -2]), v = FX(d * 10 ** e), st = FX(10 ** e), B = BND(v, st, 0), ask = P(["lower", "upper"]);
        return { q: `A number is ${F(v)} to 1 significant figure. What is its ${ask} bound?`, ans: ask === "lower" ? B.lo : B.hi, spec: { nl: BLN(v, st, { unit: 0 }).nl }, work: `The ${d} is in the ${COLN[e]}: the step is ${F(st)} and half a step is ${F(st / 2)}. ${F(B.lo)} ≤ x < ${F(B.hi)}.` }; },
      () => { const v = R(11, 99) * 100, ask = P(["smallest", "largest"]); return { q: `A crowd is ${F(v)} people, to 2 significant figures. What is the ${ask} number of people it could be?`, ans: ask === "smallest" ? v - 50 : v + 49, spec: { nl: BLN(v, 100, { unit: 1 }).nl }, work: `The 2nd s.f. is in the hundreds: half a step is 50. From ${F(v - 50)}; ${F(v + 50)} rounds up, so up to ${F(v + 49)}.` }; },
      () => rq(String(P([R(1, 8) * 1000 + 950 + R(0, 49), R(1, 8) * 100 + 95 + R(0, 4)])), 2),
      () => rq("0.0" + R(1, 8) + "9" + R(5, 9) + nz(), 2),
    ])();
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "practice number lines", sub: "Number line 1 is for Bronze question 1. Number line 2 is for Bronze question 4.", items: [
  { label: "Number line 1", spec: { nl: { from: 7000, to: 8000, major: 1000, minor: 100, dp: 0, half: 7500, marks: [{ v: 7394, label: "7,394" }] } } },
  { label: "Number line 2", spec: { nl: { from: 100, to: 300, major: 100, minor: 10, dp: 0, halves: [{ v: 150, label: "" }, { v: 250, label: "" }], marks: [{ v: 200, label: "", color: "accent1" }] } } }] };

// ---------- Build it up: rounding to 1 significant figure, one step at a time ----------
const BUILDUP = (() => {
  const R = U5.R, P = U5.pick, nz = () => R(1, 9), dg = () => R(0, 9);
  const mk = (kind) => { let s; do { s = kind === "dec" ? "0." + "0".repeat(R(1, 3)) + nz() + dg() + dg() : String(nz() * (kind === "big" ? 10000 : 1000) + R(0, kind === "big" ? 9999 : 999)); } while (SF(s).sf.length < 2 || SF(s).sf[1].d === "5");
    const v = +s, e = EXPO(v), I = SF(s).sf, lo = U5.below(v, 10 ** e); return { s, v, e, I, lo: FX(lo), hi: FX(lo + 10 ** e), r: RSF(v, 1), nx: +I[1].d }; };
  const line = (p) => SFLINE(p.v, 1, { label: comma(p.s), arrow: false });
  const s1 = (p) => ({ kind: "num", ans: +p.I[0].d, label: "The <b>1st</b> significant figure:", why: () => "The first digit that isn't zero.", hint: "Skip any zeros at the start." });
  const col = (p) => ({ kind: "pick", ans: COLN[p.e], options: [p.e + 1, p.e, p.e - 1].map((x) => ({ v: COLN[x], t: COLN[x] })), label: `Which column is the ${p.I[0].d} in? (You round to this column.)`, why: () => "Name the columns from the decimal point.", hint: "Count the places from the decimal point." });
  const low = (p) => ({ kind: "num", ans: p.lo, label: `${comma(p.s)} is between ___ and ${F(p.hi)}:`, why: () => "Keep the 1st significant figure and replace the digits after it with zeros.", hint: `The ${COLN[p.e]} below ${comma(p.s)}.` });
  const ud = (p) => ({ kind: "pick", ans: p.nx >= 5 ? "up" : "down", options: [{ v: "up", t: "Round up" }, { v: "down", t: "Round down" }], label: `The next digit is <b>${p.nx}</b>. Round up or down?`, why: () => "5 or more rounds up; less than 5 rounds down.", hint: "Is it 5 or more?" });
  const ans = (p, lab) => ({ kind: "num", ans: p.r, label: lab || `So ${comma(p.s)} to 1 s.f. is:`, why: (x) => (Math.abs(x - +p.I[0].d) < 1e-9 || Math.abs(x - +p.I[0].d - 1) < 1e-9 ? "Keep the placeholders: the digit must stay in its column." : "Check the next digit again."), hint: `${F(p.lo)} or ${F(p.hi)}?` });
  const card = (title, sub, kind, steps) => ({ title, sub, make() { const p = mk(kind); return { q: `Round ${comma(p.s)} to 1 significant figure.`, spec: line(p), steps: steps(p) }; } });
  const cards = [
    card("The 1st s.f.", "New: find the first significant figure.", "int", (p) => [s1(p)]),
    card("Its column", "New: name its column. That's what you round to.", "int", (p) => [s1(p), col(p)]),
    card("The two values", "New: which two values is it between?", "int", (p) => [s1(p), col(p), low(p)]),
    card("The next digit", "New: the next digit decides.", "int", (p) => [low(p), ud(p)]),
    card("The answer", "All the steps together.", "int", (p) => [s1(p), col(p), low(p), ud(p), ans(p)]),
    card("Small decimals", "The same steps: skip the zeros at the start.", "dec", (p) => [s1(p), col(p), low(p), ud(p), ans(p)]),
    card("Fewer prompts", "New: you decide the in-between steps.", "big", (p) => [ans(p, `${comma(p.s)} to 1 s.f. =`)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const p = mk(P(["int", "dec", "big"])); return { q: `Round ${comma(p.s)} to 1 significant figure.`, spec: line(p), steps: [
      { kind: "page", label: "Write the two values it is between, then your answer. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "between", ans: p.lo, why: () => "The value below: keep the 1st s.f., zeros after it.", hint: `The ${COLN[p.e]} below.` },
        { kind: "num", pre: "and", ans: p.hi, why: () => "One step up from the value below.", hint: `Add one ${COLN[p.e].replace(/s$/, "")}.` },
        { kind: "num", pre: "1 s.f.", ans: p.r, why: () => "The next digit decides.", hint: "5 or more rounds up." }] }] }; } },
  ];
  return { 0: { title: "rounding to 1 significant figure", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
