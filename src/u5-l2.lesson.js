// U5-L2 What might the rounded number have been?: lesson-specific interactive code
const { fmt: F, money: GBP, roundTo: rnd, bounds: BND, boundsLine: BLN } = U5;
const W = (v) => F(v), SW = (s) => F(s, { comma: false }); // SW: a step in words, "the nearest 1000" with no comma

// ---------- explorer: the backwards rounder ----------
function mountExplorer(host) {
  mountBounds(host, { start: "100", modes: [
    { key: "10", label: "10", step: 10, unit: 1, min: 10, max: 9990, start: 80 },
    { key: "100", label: "100", step: 100, unit: 1, min: 100, max: 99900, start: 600 },
    { key: "1000", label: "1000", step: 1000, unit: 1, min: 1000, max: 999000, start: 5000 },
    { key: "p", label: "£1", step: 1, unit: 0.01, money: true, name: "price", min: 1, max: 999, start: 8 },
    { key: "cm", label: "10 cm", step: 10, unit: 0, suffix: "cm", name: "length", min: 10, max: 990, start: 40 }] });
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "degree of accuracy": (t) => { const S = [10, 100, 1000], s = S[Math.floor(t / 3) % 3], N = BLN(1000, s, { unit: 1 }); N.nl.from = 0; N.nl.to = 2000; N.nl.major = 500; N.nl.minor = 100;
    return { spec: { nl: N.nl }, cap: `1,000 to the nearest ${SW(s)}: <b>${W(N.lo)} to ${W(N.top)}</b>. Same number, different range.` }; },
  "lower bound": (t) => { const C = [[600, 100], [80, 10], [5000, 1000]], [r, s] = C[Math.floor(t / 3) % C.length], N = BLN(r, s, { unit: 1 }); N.nl.halves[1].label = "";
    return { spec: { nl: N.nl }, cap: `${W(r)} to the nearest ${SW(s)}: lower bound <b>${W(r)} − ${W(s / 2)} = ${W(N.lo)}</b>. It rounds up to ${W(r)}, so it's included.` }; },
  "upper bound": (t) => { const C = [[600, 100], [80, 10], [5000, 1000]], [r, s] = C[Math.floor(t / 3) % C.length], N = BLN(r, s, { unit: 1 }); N.nl.halves[0].label = "";
    return { spec: { nl: N.nl }, cap: `Upper bound <b>${W(r)} + ${W(s / 2)} = ${W(N.hi)}</b>. But ${W(N.hi)} rounds up to ${W(r + s)}, so it isn't included.` }; },
  "range of values": (t) => { const v = U5.fix(35 + ((Math.floor(t * 4) % 100) / 10)), N = BLN(40, 10, { unit: 0, pin: v, pinLabel: F(v) + " cm" });
    return { spec: { nl: N.nl }, cap: `${F(v)} cm rounds to 40 cm. Everything from 35 cm up to (not including) 45 cm does.` }; },
  inequality: (t) => { const C = [[40, 10, "length"], [2, 1, "mass"], [160, 10, "height"]], [r, s, nm] = C[Math.floor(t / 3) % C.length], N = BLN(r, s, { unit: 0, label: "" });
    return { spec: { nl: N.nl }, cap: `<b>${F(N.lo)} ≤ ${nm} &lt; ${F(N.hi)}</b>: ≤ because ${F(N.lo)} is included, &lt; because ${F(N.hi)} rounds up.` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // a pin sweeps from 500 to 700: it rounds to 600 only inside the bracket
  back: (t) => { const v = 500 + (Math.round(t * 23) % 201), N = BLN(600, 100, { unit: 1, pin: v, pinLabel: W(v) }), r = rnd(v, 100);
    return { spec: { nl: N.nl }, step: r === 600 ? "Rounds to 600 ✓" : `Rounds to ${W(r)}`, cap: `<b>${W(v)}</b> to the nearest 100 → <b>${W(r)}</b>` }; },
  // a length creeps towards 45 cm: still 40 cm, until it reaches 45
  cont: (t) => { const v = U5.fix(30 + ((Math.round(t * 23) % 201) / 10)), N = BLN(40, 10, { unit: 0, pin: v, pinLabel: F(v) + " cm", label: "35 ≤ length < 45" }), r = rnd(v, 10);
    return { spec: { nl: N.nl }, step: r === 40 ? "Rounds to 40 cm ✓" : `Rounds to ${r} cm`, cap: `<b>${F(v)} cm</b> to the nearest 10 cm → <b>${r} cm</b>` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const nl = (r, s, unit, o = {}) => ({ nl: BLN(r, s, Object.assign({ unit }, o)).nl });
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)], who = pick(["Ben", "Mia", "Ava", "Leo", "Sam", "Isla"]);
    const range = (v, s) => [U5.fix(v - s / 2), U5.fix(v + s / 2 - 1)];
    const G = {
      "0-green-0": () => { const v = int(2, 9) * 10, xs = [v - 6, v - 5, v + 4, v + 5]; return { q: `A number rounds to ${v} to the nearest 10. The halfway points are ${v - 5} and ${v + 5}. Which of these round to ${v}: ${xs.join(", ")}?`, a: `${v - 5} and ${v + 4}. ${v - 6} rounds to ${v - 10}; ${v + 5} rounds up to ${v + 10}`, parts: xs.map((x, i) => ({ t: "yn", v: i === 1 || i === 2, label: `${x}?` })), graph: nl(v, 10, 1, { bracket: false }) }; },
      "0-green-1": () => { const v = int(2, 9) * 100; return { q: `A number rounds to ${W(v)} to the nearest 100. Half of 100 is 50. What is the smallest whole number it could be?`, a: `${W(v)} − 50 = ${W(v - 50)}`, parts: [{ t: "num", v: v - 50, label: "Smallest" }] }; },
      "0-green-2": () => { const v = int(2, 9) * 100; return { q: `A number rounds to ${W(v)} to the nearest 100. ${W(v + 50)} rounds up to ${W(v + 100)}. What is the largest whole number it could be?`, a: W(v + 49), parts: [{ t: "num", v: v + 49, label: "Largest" }] }; },
      "0-yellow-0": () => { const v = int(2, 99) * 10, [a, b] = range(v, 10); return { q: `A number rounds to ${W(v)} to the nearest 10. Find the smallest and largest whole numbers it could be.`, a: `${W(a)} and ${W(b)}`, parts: [{ t: "num", v: a, label: "Smallest" }, { t: "num", v: b, label: "Largest" }] }; },
      "0-yellow-1": () => { const v = int(11, 99) * 100, [a, b] = range(v, 100); return { q: `A number rounds to ${W(v)} to the nearest 100. Find the smallest and largest whole numbers it could be.`, a: `${W(a)} and ${W(b)}`, parts: [{ t: "num", v: a, label: "Smallest" }, { t: "num", v: b, label: "Largest" }] }; },
      "0-yellow-2": () => { const v = int(2, 40) * 1000, [a, b] = range(v, 1000); return { q: `A number rounds to ${W(v)} to the nearest 1000. Find the smallest and largest whole numbers it could be.`, a: `${W(a)} and ${W(b)}`, parts: [{ t: "num", v: a, label: "Smallest" }, { t: "num", v: b, label: "Largest" }] }; },
      "0-red-0": () => { const v = int(2, 9) * 100, [a, b] = range(v, 10), [c, d] = range(v, 100); return { q: `A number rounds to ${W(v)}. Find the smallest and largest whole numbers if it was rounded (a) to the nearest 10, and (b) to the nearest 100.`, a: `(a) ${W(a)} and ${W(b)} (b) ${W(c)} and ${W(d)}`, parts: [{ t: "num", v: a, label: "(a) Smallest" }, { t: "num", v: b, label: "(a) Largest" }, { t: "num", v: c, label: "(b) Smallest" }, { t: "num", v: d, label: "(b) Largest" }] }; },
      "0-red-1": () => { const v = int(2, 9) * 100; return { q: `${who} says 'A number that rounds to ${W(v)} to the nearest 100 could be anything from ${W(v - 50)} to ${W(v + 50)}.' Which end is wrong? What should it be?`, a: `${W(v + 50)} is wrong: it rounds up to ${W(v + 100)}. The largest is ${W(v + 49)}`, parts: [{ t: "choice", opts: [W(v - 50), W(v + 50)], v: 1, label: "Wrong end" }, { t: "num", v: v + 49, label: "It should be" }] }; },
      "0-red-2": () => { const h = int(1, 8) * 100, up = r() < 0.5, t10 = h + 50, H = up ? h + 100 : h, a = up ? h + 50 : h + 45, b = up ? h + 54 : h + 49;
        return { q: `A whole number rounds to ${W(t10)} to the nearest 10 and to ${W(H)} to the nearest 100. Find the smallest and largest it could be.`, a: `To the nearest 10 it is ${W(h + 45)} to ${W(h + 54)}. To round to ${W(H)} it must be ${up ? `at least ${W(h + 50)}` : `less than ${W(h + 50)}`}. So ${W(a)} to ${W(b)}`, parts: [{ t: "num", v: a, label: "Smallest" }, { t: "num", v: b, label: "Largest" }] }; },
      "1-green-0": () => { const v = int(2, 9) * 10; return { q: `A length is ${v} cm, to the nearest 10 cm. The lower bound is ${v - 5} cm. What is the upper bound?`, a: `${v} + 5 = ${v + 5} cm`, parts: [{ t: "num", v: v + 5, label: "Upper bound (cm)" }], graph: nl(v, 10, 0, { bracket: false }) }; },
      "1-green-1": () => { const v = int(2, 9) * 10; return { q: `A length is ${v} cm, to the nearest 10 cm. Does ${v + 4.9} cm round to ${v} cm? Does ${v + 5} cm?`, a: `${v + 4.9} cm: yes. ${v + 5} cm: no, it rounds up to ${v + 10} cm`, parts: [{ t: "yn", v: true, label: `${v + 4.9} cm?` }, { t: "yn", v: false, label: `${v + 5} cm?` }] }; },
      "1-green-2": () => { const v = int(2, 20); return { q: `A price is £${v}, to the nearest £1. The smallest it could be is ${GBP(v - 0.5)}. What is the largest?`, a: `${GBP(v + 0.5)} rounds up to £${v + 1}, so ${GBP(v + 0.49)}`, parts: [{ t: "num", v: U5.fix(v + 0.49), label: "Largest" }] }; },
      "1-yellow-0": () => { const v = int(2, 20) * 10; return { q: `A mass is ${v} kg, to the nearest 10 kg. Find the lower and upper bounds.`, a: `${v - 5} kg and ${v + 5} kg`, parts: [{ t: "num", v: v - 5, label: "Lower bound (kg)" }, { t: "num", v: v + 5, label: "Upper bound (kg)" }] }; },
      "1-yellow-1": () => { const v = int(2, 30), it = pick(["pen", "sandwich", "magazine", "notebook"]); return { q: `A ${it} costs £${v}, to the nearest £1. Find the smallest and largest prices.`, a: `${GBP(v - 0.5)} and ${GBP(v + 0.49)}`, parts: [{ t: "num", v: U5.fix(v - 0.5), label: "Smallest" }, { t: "num", v: U5.fix(v + 0.49), label: "Largest" }] }; },
      "1-yellow-2": () => { const v = int(2, 15) * 100; return { q: `A field is ${W(v)} metres long, to the nearest 100 metres. Complete: ___ ≤ length < ___`, a: `${W(v - 50)} ≤ length < ${W(v + 50)}`, parts: [{ t: "num", v: v - 50, label: "___ ≤ length" }, { t: "num", v: v + 50, label: "length < ___" }] }; },
      "1-red-0": () => { const v = int(12, 95); return { q: `A ruler is ${v} cm long, to the nearest cm. Complete: ___ ≤ length < ___`, a: `${v - 0.5} ≤ length < ${v + 0.5}`, parts: [{ t: "num", v: v - 0.5, label: "___ ≤ length" }, { t: "num", v: v + 0.5, label: "length < ___" }] }; },
      "1-red-1": () => { const v = int(2, 9) * 100, it = pick(["TV", "laptop", "sofa", "bike"]); return { q: `A ${it} costs £${W(v)}, to the nearest £100. ${who} says the most it could cost is £${W(v + 50)}. What is the most it could really cost?`, a: `£${W(v + 50)} rounds up to £${W(v + 100)}, so the most is ${GBP(v + 49.99)}`, parts: [{ t: "num", v: U5.fix(v + 49.99), label: "The most it could cost" }] }; },
      "1-red-2": () => { const v = int(2, 9); return { q: `Two parcels each weigh ${v} kg, to the nearest kg. What is the smallest their total could be? Could the total be ${2 * v + 1} kg?`, a: `Smallest: ${v - 0.5} + ${v - 0.5} = ${2 * v - 1} kg. Each is less than ${v + 0.5} kg, so the total is less than ${2 * v + 1} kg: no`, parts: [{ t: "num", v: 2 * v - 1, label: "Smallest total (kg)" }, { t: "yn", v: false, label: `Could it be ${2 * v + 1} kg?` }] }; },
    };
    return (G[slot] || G["0-yellow-0"])();
  }
  const HINT = {
    "0-green-0": { how: 1, t: "The lower halfway point rounds up to it, so it's in. The upper one rounds up past it, so it's out.", look: [/halfway points are [\d,]+ and [\d,]+/i] },
    "0-green-1": { how: 0, t: "Go half a step down: take 50 away.", look: [/half of 100 is 50/i] },
    "0-green-2": { how: 0, t: "The upper bound rounds up, so the largest whole number is one less than it.", look: [/rounds up to [\d,]+/i] },
    "0-yellow-0": { how: 1, t: "Half of 10 is 5. Go 5 down for the smallest. 5 up rounds up, so one less than that.", look: [/nearest 10\b/] },
    "0-yellow-1": { how: 0, t: "Half of 100 is 50. Smallest: 50 down. Largest: one less than 50 up.", look: [/nearest 100\b/] },
    "0-yellow-2": { how: 2, t: "Half of 1000 is 500. Smallest: 500 down. Largest: one less than 500 up.", look: [/nearest 1000/] },
    "0-red-0": { how: 1, t: "Do each one separately: half of 10 is 5, half of 100 is 50.", look: [/nearest 10\b/, /nearest 100\b/] },
    "0-red-1": { how: 0, t: "Round each end to the nearest 100. Does it give the right answer?", look: [/from [\d,]+ to [\d,]+/] },
    "0-red-2": { how: 1, t: "Find the range for the nearest 10 first. Then keep only the numbers that round to the right hundred.", look: [/nearest 10\b/, /nearest 100\b/] },
    "1-green-0": { how: 0, t: "The upper bound is half a step above: add 5.", look: [/lower bound is [\d.]+ cm/i] },
    "1-green-1": { how: 2, t: "Anything below the upper bound rounds down. The upper bound itself rounds up.", look: [/nearest 10 cm/] },
    "1-green-2": { how: 1, t: "Half a step up rounds up to the next pound. The largest is 1p less.", look: [/smallest it could be is £[\d.]+/i] },
    "1-yellow-0": { how: 0, t: "Half of 10 kg is 5 kg. Go 5 down and 5 up.", look: [/nearest 10 kg/] },
    "1-yellow-1": { how: 1, t: "Half of £1 is 50p. The largest is 1p less than the upper bound.", look: [/nearest £1/] },
    "1-yellow-2": { how: 0, t: "Half of 100 m is 50 m. The bottom is included (≤); the top isn't (<).", look: [/nearest 100 metres/] },
    "1-red-0": { how: 0, t: "Half of 1 cm is 0.5 cm.", look: [/nearest cm/] },
    "1-red-1": { how: 1, t: "Round the amount they gave to the nearest £100. Then take off 1p.", look: [/most it could cost is £[\d,]+/] },
    "1-red-2": { how: 2, t: "Each parcel is at least half a kg less, and less than half a kg more.", look: [/nearest kg/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: a bounds generator ----------
const EXT = u5Ext({
  title: "What could it have been?", intro: "A rounded number every time. Work out the bound or value it asks for, then check. Use the number line if you need it. Pick your level.",
  note: "Easy: whole numbers to the nearest 10 and 100. Medium: the nearest 1000, money and measurements. Hard: the nearest cm, money to the nearest £100 and £10, and two roundings at once.",
  make(level) {
    const R = U5.R, P = U5.pick;
    const whole = (step, v) => { const B = BND(v, step, 1), ask = P(["smallest", "largest"]), ans = ask === "smallest" ? B.lo : B.top;
      return { q: `A whole number rounds to ${W(v)} to the nearest ${SW(step)}. What is the ${ask} it could be?`, ans, spec: { nl: BLN(v, step, { unit: 1 }).nl },
        work: `Half of ${SW(step)} is ${W(step / 2)}. Smallest: ${W(v)} − ${W(step / 2)} = ${W(B.lo)}. ${W(B.hi)} rounds up to ${W(v + step)}, so the largest is ${W(B.top)}.` }; };
    const meas = (step, v, unit, name) => { const B = BND(v, step, 0), ask = P(["lower", "upper"]), ans = ask === "lower" ? B.lo : B.hi, u = unit === "cm" && step === 1 ? "cm" : `${W(step)} ${unit}`;
      return { q: `A ${name} is ${W(v)} ${unit}, to the nearest ${step === 1 ? unit : u}. What is the ${ask} bound?`, ans, spec: { nl: BLN(v, step, { unit: 0, label: `${F(B.lo)} ≤ ${name} < ${F(B.hi)}` }).nl },
        work: `Half of ${F(step)} ${unit} is ${F(step / 2)} ${unit}. ${F(B.lo)} ≤ ${name} < ${F(B.hi)}. The ${ask} bound is ${F(ans)} ${unit}.` }; };
    const money = (step, v) => { const B = BND(v, step, 0.01), ask = P(["least", "most"]), ans = ask === "least" ? B.lo : B.top;
      return { q: `Something costs £${W(v)}, to the nearest £${W(step)}. What is the ${ask} it could cost?`, ans, spec: { nl: BLN(v, step, { unit: 0.01, money: true }).nl },
        work: `Half of £${W(step)} is ${GBP(step / 2)}. The least is ${GBP(B.lo)}. ${GBP(B.hi)} rounds up to £${W(v + step)}, so the most is 1p less: ${GBP(B.top)}.` }; };
    if (level === "easy") return P([() => whole(10, R(2, 99) * 10), () => whole(100, R(2, 99) * 100)])();
    if (level === "medium") return P([() => whole(1000, R(2, 60) * 1000), () => money(1, R(2, 50)), () => meas(10, R(2, 30) * 10, "cm", "length"), () => meas(10, R(2, 20) * 10, "kg", "mass")])();
    return P([() => meas(1, R(12, 95), "cm", "length"), () => money(100, R(2, 9) * 100), () => money(10, R(2, 30) * 10),
      () => { const h = R(1, 8) * 100, up = Math.random() < 0.5, H = up ? h + 100 : h, ask = P(["smallest", "largest"]), ans = ask === "smallest" ? (up ? h + 50 : h + 45) : (up ? h + 54 : h + 49);
        return { q: `A whole number rounds to ${W(h + 50)} to the nearest 10 and to ${W(H)} to the nearest 100. What is the ${ask} it could be?`, ans, spec: { nl: BLN(h + 50, 10, { unit: 1 }).nl },
          work: `To the nearest 10 it is ${W(h + 45)} to ${W(h + 54)}. To round to ${W(H)} it must be ${up ? `at least ${W(h + 50)}` : `less than ${W(h + 50)}`}: ${W(up ? h + 50 : h + 45)} to ${W(up ? h + 54 : h + 49)}.` }; }])();
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "practice number line", sub: "Number line 1 is for Bronze question 3.", items: [{ label: "Number line 1", spec: { nl: { from: 1000, to: 3000, major: 1000, minor: 100, extra: [1500, 2500] } } }] };

// ---------- Build it up: smallest and largest whole numbers, one step at a time ----------
const BUILDUP = (() => {
  const R = U5.R;
  const make = (step) => { const k = step === 10 ? R(2, 99) : step === 100 ? R(2, 99) : R(2, 30); const v = k * step, B = BND(v, step, 1); return { v, step, ...B }; };
  const line = (P) => ({ nl: BLN(P.v, P.step, { unit: 1, bracket: false, boundLabels: false }).nl });
  const half = (P) => ({ kind: "num", ans: P.step / 2, label: `Half of ${SW(P.step)} is:`, why: () => `Halve ${SW(P.step)}.`, hint: `${SW(P.step)} ÷ 2` });
  const small = (P) => ({ kind: "num", ans: P.lo, label: `The <b>smallest</b>: ${W(P.v)} − ${W(P.step / 2)} =`, why: (x) => (x === P.v - P.step ? "That's a whole step down. Go half a step." : "Take half a step away."), hint: `${W(P.v)} − ${W(P.step / 2)}` });
  const upper = (P) => ({ kind: "num", ans: P.hi, label: `The <b>upper bound</b>: ${W(P.v)} + ${W(P.step / 2)} =`, why: () => "Add half a step.", hint: `${W(P.v)} + ${W(P.step / 2)}` });
  const inc = (P) => ({ kind: "pick", ans: "no", options: [{ v: "yes", t: `Yes, it rounds to ${W(P.v)}` }, { v: "no", t: `No, it rounds up to ${W(P.v + P.step)}` }], label: `Does ${W(P.hi)} round to ${W(P.v)}?`, why: () => "It's exactly halfway, and halfway rounds up.", hint: "Halfway always rounds up." });
  const large = (P, lab) => ({ kind: "num", ans: P.top, label: lab || `So the <b>largest</b> whole number is:`, why: (x) => (x === P.hi ? `${W(P.hi)} rounds up to ${W(P.v + P.step)}. Go one less.` : "One less than the upper bound."), hint: `${W(P.hi)} − 1` });
  const card = (title, sub, step, steps) => ({ title, sub, make() { const P = make(step); return { q: `A number rounds to ${W(P.v)} to the nearest ${SW(step)}. Find the smallest and largest whole numbers it could be.`, spec: line(P), steps: steps(P) }; } });
  const cards = [
    card("Half a step", "New: halve the step.", 100, (P) => [half(P)]),
    card("The smallest", "New: go half a step down.", 100, (P) => [half(P), small(P)]),
    card("The upper bound", "New: go half a step up.", 100, (P) => [half(P), small(P), upper(P)]),
    card("Is it included?", "New: the upper bound rounds up.", 10, (P) => [upper(P), inc(P)]),
    card("The largest", "All the steps together.", 100, (P) => [half(P), small(P), upper(P), inc(P), large(P)]),
    card("Nearest 1000", "The same steps with a bigger step.", 1000, (P) => [half(P), small(P), upper(P), large(P)]),
    card("Fewer prompts", "New: you decide the in-between steps.", 10, (P) => [small(P), large(P)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const step = U5.pick([10, 100, 1000]), P = make(step); return { q: `A number rounds to ${W(P.v)} to the nearest ${SW(step)}. Find the smallest and largest whole numbers it could be.`, spec: line(P), steps: [
      { kind: "page", label: "Write half a step, the smallest and the largest. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "half a step", ans: step / 2, why: () => "Halve the step.", hint: `${SW(step)} ÷ 2` },
        { kind: "num", pre: "smallest", ans: P.lo, why: () => "Half a step down.", hint: "Take half a step away." },
        { kind: "num", pre: "largest", ans: P.top, why: () => "One less than half a step up.", hint: "Half a step up rounds up: go one less." }] }] }; } },
  ];
  return { 0: { title: "smallest and largest whole numbers", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
