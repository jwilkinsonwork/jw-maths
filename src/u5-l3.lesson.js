// U5-L3 Rounding to decimal places: lesson-specific interactive code
const { fmt: F, roundTo: rnd, bounds: BND, boundsLine: BLN, nlFor: NLF, fix: FX } = U5;
const D = (v, dp) => F(v, { dp }); // a number shown with exactly dp decimal places (3.0, 5.00)
const DP = (step) => U5.dpOf(step);

// ---------- explorer: the decimal rounder, with a place value chart ----------
function mountExplorer(host) {
  const chart = (v, m) => {
    let el = host.querySelector(".u5pv"); if (!el) { const top = host.querySelector(".u5x-top"), why = host.querySelector(".u5x-why"); if (!top || !why) return; top.insertAdjacentHTML("beforeend", `<div class="u5pv" aria-label="Place value chart"></div>`); why.insertAdjacentHTML("afterend", `<div class="u5pv-key"></div>`); el = host.querySelector(".u5pv"); }
    const shown = Math.max(DP(m.fine), (String(v).split(".")[1] || "").length, 1), [a, b] = D(v, shown).replace(/,/g, "").split("."), whole = a.split(""), dec = (b || "").split("");
    const wn = ["ones", "tens", "hundreds", "thousands"], dn = ["tenths", "hundredths", "thousandths"], k = DP(m.step); // k: the decimal place we round to
    const cols = [...whole.map((d, i) => ({ d, n: wn[whole.length - 1 - i], c: k === 0 && i === whole.length - 1 ? "to" : "" })), { d: ".", n: "decimal point", c: "pt" }, ...dec.map((d, i) => ({ d, n: dn[i], c: i + 1 === k ? "to" : i === k ? "dec" : "" }))];
    const decider = dec[k];
    el.innerHTML = `<div class="u5pv-row">${cols.map((c) => `<div class="u5pv-c ${c.c}"><b>${c.d}</b><span>${c.n}</span></div>`).join("")}</div>`;
    host.querySelector(".u5pv-key").innerHTML = `<span class="to">■</span> the place you're rounding to <span class="dec">■</span> the digit that decides: ${decider !== undefined ? `<b>${decider}</b> is ${+decider >= 5 ? "5 or more, so round <b>up</b>" : "less than 5, so round <b>down</b>"}` : ""}`;
  };
  mountRounder(host, { start: { mode: "1", v: 3.47 }, keepOnSwitch: true, onDraw: chart, modes: [
    { key: "0", label: "nearest whole number", step: 1, fine: 0.1, dp: 0, min: 0, max: 30 },
    { key: "1", label: "1 d.p.", step: 0.1, fine: 0.01, dp: 1, min: 0, max: 20, start: 3.47 },
    { key: "2", label: "2 d.p.", step: 0.01, fine: 0.001, dp: 2, min: 0, max: 10, start: 6.284 }] });
}
(() => { const st = document.createElement("style"); st.textContent = `
.u5pv { margin-left: auto; } .u5pv-row { display: flex; gap: 4px; justify-content: center; flex-wrap: wrap; }
.u5pv-c { min-width: 62px; border: 2px solid #C9CFDB; border-radius: 10px; background: #fff; text-align: center; padding: 4px 6px; } .u5pv-c b { display: block; font: 800 30px var(--body); } .u5pv-c span { font: 700 11px var(--body); color: var(--muted); }
.u5pv-c.pt { min-width: 34px; border-color: transparent; background: none; } .u5pv-c.to { border-color: var(--blue); background: #EAF1FF; } .u5pv-c.dec { border-color: var(--coral); background: #FFECEA; }
.u5pv-key { text-align: center; font: 600 14px var(--body); margin-top: 6px; }
.slide .u5pv-key { display: none; } .slide .u5pv-c { min-width: 40px; padding: 1px 4px; border-radius: 7px; } .slide .u5pv-c b { font-size: 17px; } .slide .u5pv-c span { font-size: 8px; } .u5pv-key .to { color: var(--blue); } .u5pv-key .dec { color: var(--coral); margin-left: 10px; }`; document.head.appendChild(st); })();

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "decimal point": (t) => { const V = [12.5, 3.47, 0.06, 8.302], v = V[Math.floor(t / 3) % V.length], [a, b] = String(v).split(".");
    return { spec: NLF(v, 1, { half: false }), cap: `<b>${a}<span style="color:var(--coral)">.</span>${b}</b>: ${a} on the left of the point (whole numbers), ${b} on the right (parts of one)` }; },
  "decimal place": (t) => { const C = [[3.47, 0.1], [3.472, 0.01], [8.32, 0.1], [6.284, 0.01]], [v, s] = C[Math.floor(t / 3) % C.length];
    return { spec: NLF(v, s, { arrow: true }), cap: `${F(v)} to <b>${DP(s)} decimal place${DP(s) === 1 ? "" : "s"}</b> is <b>${D(rnd(v, s), DP(s))}</b>` }; },
  digit: (t) => { const v = "6.274", i = Math.floor(t * 1.5) % 5, ch = v[i];
    return { spec: NLF(6.274, 0.01, { half: false }), cap: `6.274: ${v.split("").map((c, j) => (j === i ? `<b style="color:var(--coral);font-size:1.3em">${c}</b>` : c)).join("")} ${ch === "." ? "is the decimal point, not a digit" : `the digit <b>${ch}</b>`}` }; },
  tenths: (t) => { const k = Math.floor(t * 2) % 11, v = FX(k / 10);
    return { spec: { nl: { from: 0, to: 1, major: 1, minor: 0.1, extra: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], marks: [{ v, label: D(v, 1) }] } }, cap: `<b>${k}</b> tenth${k === 1 ? "" : "s"} = <b>${D(v, 1)}</b>. Ten tenths make one whole.` }; },
  hundredths: (t) => { const k = Math.floor(t * 2) % 11, v = FX(0.3 + k / 100);
    return { spec: { nl: { from: 0.3, to: 0.4, major: 0.1, minor: 0.01, dp: 1, marks: [{ v, label: D(v, 2) }] } }, cap: `0.3 + <b>${k}</b> hundredth${k === 1 ? "" : "s"} = <b>${D(v, 2)}</b>. Ten hundredths make one tenth.` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // a number creeps from 3.40 to 3.50: past 3.45 it rounds up
  dp: (t) => { const v = FX(3.4 + (Math.round(t * 4) % 11) / 100), r = rnd(v, 0.1), N = NLF(v, 0.1, { arrow: true, mid: false }); N.nl.from = 3.4; N.nl.to = 3.5;
    return { spec: N, step: `Rounds to ${D(r, 1)}`, cap: `<b>${D(v, 2)}</b> to 1 d.p. → <b>${D(r, 1)}</b>` }; },
  // a value creeps from 3.60 to 3.80: only 3.65 up to 3.75 rounds to 3.7
  dpback: (t) => { const v = FX(3.6 + (Math.round(t * 8) % 41) / 200), N = BLN(3.7, 0.1, { unit: 0, pin: v, pinLabel: F(v), label: "3.65 ≤ x < 3.75" }), r = rnd(v, 0.1);
    return { spec: { nl: N.nl }, step: Math.abs(r - 3.7) < 1e-9 ? "Rounds to 3.7 ✓" : `Rounds to ${D(r, 1)}`, cap: `<b>${F(v)}</b> to 1 d.p. → <b>${D(r, 1)}</b>` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  // a rounded answer as a check: when the written form has a trailing zero, insist on it
  const ansPart = (x, dp, label) => { const t = D(x, dp).replace(/,/g, ""), p = { t: "num", v: FX(x), label }; if (dp > 0 && t.endsWith("0")) p.keep = t; return p; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)], who = pick(["Ben", "Mia", "Ava", "Leo", "Sam", "Isla"]);
    const num = (whole, digits) => FX(whole + digits.reduce((s, d, i) => s + d / 10 ** (i + 1), 0)); // whole + .d1 d2 d3
    const G = {
      "0-green-0": () => { const ds = [int(1, 9), int(0, 9), int(0, 9)]; while (ds[1] === ds[0]) ds[1] = int(0, 9); const v = num(int(1, 9), ds);
        return { q: `In ${D(v, 3)}, which digit is in the 1st decimal place? Which is in the 2nd decimal place?`, a: `1st: ${ds[0]} (tenths). 2nd: ${ds[1]} (hundredths)`, parts: [{ t: "num", v: ds[0], label: "1st decimal place" }, { t: "num", v: ds[1], label: "2nd decimal place" }] }; },
      "0-green-1": () => { const v = num(int(1, 9), [int(0, 8), int(1, 9)]), lo = U5.below(v, 0.1), h = FX(lo + 0.05), a = rnd(v, 0.1);
        return { q: `${F(v)} is between ${D(lo, 1)} and ${D(lo + 0.1, 1)}. Halfway is ${F(h)}. Round ${F(v)} to 1 decimal place.`, a: `${F(v)} is ${v >= h ? "halfway or past it" : "below halfway"}: ${D(a, 1)}`, parts: [ansPart(a, 1, "To 1 d.p.")], graph: NLF(v, 0.1) }; },
      "0-green-2": () => { const v = num(int(1, 9), [int(0, 9), int(0, 8), int(1, 9)]), lo = U5.below(v, 0.01), h = FX(lo + 0.005), a = rnd(v, 0.01);
        return { q: `${F(v)} is between ${D(lo, 2)} and ${D(lo + 0.01, 2)}. Halfway is ${F(h)}. Round ${F(v)} to 2 decimal places.`, a: `${F(v)} is ${v >= h ? "halfway or past it" : "below halfway"}: ${D(a, 2)}`, parts: [ansPart(a, 2, "To 2 d.p.")] }; },
      "0-yellow-0": () => { const v = num(int(1, 30), [int(0, 8), int(1, 9)]), a = rnd(v, 0.1); return { q: `Round ${F(v)} to 1 decimal place.`, a: D(a, 1), parts: [ansPart(a, 1, "To 1 d.p.")] }; },
      "0-yellow-1": () => { const v = num(0, [int(1, 9), int(0, 8), pick([5, int(1, 9)])]), a = rnd(v, 0.01); return { q: `Round ${F(v)} to 2 decimal places.`, a: `${Math.round(v * 1000) % 10 === 5 ? `${F(v)} is exactly halfway, so round up: ` : ""}${D(a, 2)}`, parts: [ansPart(a, 2, "To 2 d.p.")] }; },
      "0-yellow-2": () => { const v = num(int(2, 19), [9, int(5, 9), int(0, 9)]), a = rnd(v, 0.1); return { q: `Round ${F(v)} to 1 decimal place.`, a: D(a, 1), parts: [ansPart(a, 1, "To 1 d.p. (show 1 decimal place)")] }; },
      "0-red-0": () => { const v = num(int(1, 20), [int(0, 9), int(0, 9), int(0, 9), int(1, 9)]), a = rnd(v, 0.1), b = rnd(v, 0.01);
        return { q: `Round ${F(v)} to 1 decimal place, and then round ${F(v)} to 2 decimal places.`, a: `${D(a, 1)} and ${D(b, 2)}`, parts: [ansPart(a, 1, "To 1 d.p."), ansPart(b, 2, "To 2 d.p.")] }; },
      "0-red-1": () => { const w = int(1, 9), t = int(0, 8), v = num(w, [t, 4, int(5, 9)]), two = FX(w + t / 10 + 0.05), wrong = FX(w + (t + 1) / 10);
        return { q: `${who} rounds ${F(v)} to 1 d.p. like this: ${F(v)} → ${D(two, 2)} → ${D(wrong, 1)}. Is ${who} right? What is the correct answer?`, a: `No: ${who} rounded twice. ${F(v)} is below ${D(two, 2)}, so it's ${D(w + t / 10, 1)}`, parts: [{ t: "yn", v: false, label: `Is ${who} right?` }, ansPart(FX(w + t / 10), 1, "The correct answer")] }; },
      "0-red-2": () => { const w = int(1, 9), t = int(1, 8), d = int(1, 9), v = d >= 5 ? num(w, [t - 1, d]) : num(w, [t, d]);
        return { q: `A number has 2 decimal places. It rounds to ${D(w + t / 10, 1)} to 1 d.p., and its 2nd decimal place is ${d}. What is the number?`, a: `${D(v, 2)} (${d >= 5 ? `${D(w + t / 10, 1)}${d} would round up to ${D(w + (t + 1) / 10, 1)}` : `it's below halfway, so it rounds down`})`, parts: [{ t: "num", v, label: "The number" }] }; },
      "1-green-0": () => { const v = FX(int(1, 9) + int(1, 9) / 10); return { q: `A number is ${D(v, 1)}, to 1 d.p. Half a step is 0.05. What is the lower bound?`, a: `${D(v, 1)} − 0.05 = ${F(v - 0.05)}`, parts: [{ t: "num", v: FX(v - 0.05), label: "Lower bound" }], graph: { nl: BLN(v, 0.1, { unit: 0, bracket: false }).nl } }; },
      "1-green-1": () => { const v = FX(int(1, 9) + int(1, 9) / 10); return { q: `A number is ${D(v, 1)}, to 1 d.p. What is the upper bound?`, a: `${D(v, 1)} + 0.05 = ${F(v + 0.05)}`, parts: [{ t: "num", v: FX(v + 0.05), label: "Upper bound" }] }; },
      "1-green-2": () => { const v = FX(int(1, 9) + int(1, 8) / 10), a = FX(v + 0.04), b = FX(v + 0.05); return { q: `A number is ${D(v, 1)}, to 1 d.p. Does ${F(a)} round to ${D(v, 1)}? Does ${F(b)}?`, a: `${F(a)}: yes. ${F(b)}: no, it rounds up to ${D(v + 0.1, 1)}`, parts: [{ t: "yn", v: true, label: `${F(a)}?` }, { t: "yn", v: false, label: `${F(b)}?` }] }; },
      "1-yellow-0": () => { const v = FX(int(2, 30) + int(1, 9) / 10); return { q: `A length is ${D(v, 1)} cm, to 1 d.p. Find the lower and upper bounds.`, a: `${F(v - 0.05)} cm and ${F(v + 0.05)} cm`, parts: [{ t: "num", v: FX(v - 0.05), label: "Lower bound (cm)" }, { t: "num", v: FX(v + 0.05), label: "Upper bound (cm)" }] }; },
      "1-yellow-1": () => { const v = FX(int(1, 9) + int(11, 99) / 100); return { q: `A mass is ${D(v, 2)} kg, to 2 d.p. Find the lower and upper bounds.`, a: `${F(v - 0.005)} kg and ${F(v + 0.005)} kg`, parts: [{ t: "num", v: FX(v - 0.005), label: "Lower bound (kg)" }, { t: "num", v: FX(v + 0.005), label: "Upper bound (kg)" }] }; },
      "1-yellow-2": () => { const v = FX(int(9, 15) + int(1, 9) / 10); return { q: `A time is ${D(v, 1)} seconds, to 1 d.p. Complete: ___ ≤ time < ___`, a: `${F(v - 0.05)} ≤ time < ${F(v + 0.05)}`, parts: [{ t: "num", v: FX(v - 0.05), label: "___ ≤ time" }, { t: "num", v: FX(v + 0.05), label: "time < ___" }] }; },
      "1-red-0": () => { const v = int(2, 9), it = pick(["plank", "pipe", "rope", "fence panel"]); return { q: `A ${it} is ${D(v, 1)} metres long, to 1 d.p. Complete: ___ ≤ length < ___`, a: `${F(v - 0.05)} ≤ length < ${F(v + 0.05)}`, parts: [{ t: "num", v: FX(v - 0.05), label: "___ ≤ length" }, { t: "num", v: FX(v + 0.05), label: "length < ___" }] }; },
      "1-red-1": () => { const v = FX(int(1, 9) + int(11, 98) / 100), u = FX(v + 0.005); return { q: `${who} says 'x = ${D(v, 2)} to 2 d.p., so x could be ${F(u)}.' Is ${who} right? What is the upper bound?`, a: `No: ${F(u)} rounds up to ${D(v + 0.01, 2)}. It is the upper bound, so it isn't included`, parts: [{ t: "yn", v: false, label: `Is ${who} right?` }, { t: "num", v: u, label: "Upper bound" }] }; },
      "1-red-2": () => { const w = int(2, 9), up = r() < 0.5, v = FX(w + 0.5), W2 = up ? w + 1 : w, lo = up ? v : FX(v - 0.05), hi = up ? FX(v + 0.05) : v;
        return { q: `A number is ${D(v, 1)} to 1 d.p., and ${W2} to the nearest whole number. Complete: ___ ≤ x < ___`, a: `To 1 d.p.: ${F(v - 0.05)} ≤ x < ${F(v + 0.05)}. To round to ${W2} it must be ${up ? `at least ${D(v, 1)}` : `less than ${D(v, 1)}`}. So ${F(lo)} ≤ x < ${F(hi)}`, parts: [{ t: "num", v: lo, label: "___ ≤ x" }, { t: "num", v: hi, label: "x < ___" }] }; },
    };
    return (G[slot] || G["0-yellow-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Count places after the decimal point: tenths first, then hundredths.", look: [/In [\d.]+/] },
    "0-green-1": { how: 0, t: "Compare it with halfway. Halfway or more rounds up.", look: [/Halfway is [\d.]+/] },
    "0-green-2": { how: 1, t: "Compare it with halfway. Halfway or more rounds up.", look: [/Halfway is [\d.]+/] },
    "0-yellow-0": { how: 0, t: "Which two tenths is it between? Where is halfway?", look: [/1 decimal place/] },
    "0-yellow-1": { how: 1, t: "Which two hundredths is it between? Where is halfway?", look: [/2 decimal places/] },
    "0-yellow-2": { how: 2, t: "After x.9 comes the next whole number, written with .0 to show 1 d.p.", look: [/[\d]+\.9\d*/] },
    "0-red-0": { how: 1, t: "Round from the original number both times.", look: [/1 decimal place/, /2 decimal places/] },
    "0-red-1": { how: 0, t: "Put the original number and the halfway point on a number line. Which is bigger?", look: [/→/] },
    "0-red-2": { how: 0, t: "Try the two possible tenths with that hundredths digit. Which one rounds to the right answer?", look: [/2nd decimal place is \d/] },
    "1-green-0": { how: 0, t: "Go half a step down: take away 0.05.", look: [/Half a step is 0.05/] },
    "1-green-1": { how: 0, t: "Go half a step up: add 0.05.", look: [/to 1 d.p./] },
    "1-green-2": { how: 0, t: "Everything below the upper bound rounds down. The upper bound rounds up.", look: [/to 1 d.p./] },
    "1-yellow-0": { how: 0, t: "Half of 0.1 is 0.05.", look: [/to 1 d.p./] },
    "1-yellow-1": { how: 1, t: "Half of 0.01 is 0.005.", look: [/to 2 d.p./] },
    "1-yellow-2": { how: 0, t: "≤ the lower bound, < the upper bound.", look: [/to 1 d.p./] },
    "1-red-0": { how: 2, t: "The .0 tells you it's to 1 d.p.: half a step is 0.05.", look: [/\d\.0 metres/] },
    "1-red-1": { how: 1, t: "What does that value round to, to 2 d.p.?", look: [/could be [\d.]+/] },
    "1-red-2": { how: 0, t: "Find the 1 d.p. range first. Then keep only the part that rounds to the right whole number.", look: [/nearest whole number/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: rounding and bounds with decimals ----------
const EXT = u5Ext({
  title: "Decimal places drill", intro: "A new question every time. Round it, or find the bound it asks for, then check. Pick your level.",
  note: "Easy: rounding to 1 and 2 d.p. Medium: rounding past 9 (keep the zero) and bounds for 1 d.p. Hard: bounds for 2 d.p., longer decimals and two roundings at once.",
  make(level) {
    const R = U5.R, P = U5.pick;
    const round = (v, step) => { const k = DP(step), a = rnd(v, step), t = D(a, k).replace(/,/g, ""), lo = U5.below(v, step);
      return { q: `Round ${F(v)} to ${k} decimal place${k === 1 ? "" : "s"}.`, ans: a, keep: t.endsWith("0") ? t : undefined, spec: NLF(v, step, { arrow: true }),
        work: `${F(v)} is between ${D(lo, k)} and ${D(lo + step, k)}. Halfway is ${F(lo + step / 2)}. ${v >= lo + step / 2 - 1e-12 ? "It's halfway or more: round up" : "It's below halfway: round down"} to ${D(a, k)}.${t.endsWith("0") ? " Keep the zero to show the decimal places." : ""}` }; };
    const bound = (v, step, name) => { const k = DP(step), B = BND(v, step, 0), ask = P(["lower", "upper"]);
      const unit = { length: " cm", mass: " kg", time: " seconds" }[name] || "";
      return { q: `${name ? `A ${name} is` : "x ="} ${D(v, k)}${unit}, to ${k} d.p. What is the ${ask} bound?`, ans: ask === "lower" ? B.lo : B.hi, spec: { nl: BLN(v, step, { unit: 0, label: `${F(B.lo)} ≤ x < ${F(B.hi)}` }).nl },
        work: `Half of ${F(step)} is ${F(step / 2)}. ${F(B.lo)} ≤ x < ${F(B.hi)}, so the ${ask} bound is ${F(ask === "lower" ? B.lo : B.hi)}.` }; };
    const dec = (w, n) => FX(w + R(1, 10 ** n - 1) / 10 ** n);
    if (level === "easy") return P([() => round(dec(R(1, 20), 2), 0.1), () => round(dec(R(0, 9), 3), 0.01)])();
    if (level === "medium") return P([() => round(FX(R(1, 19) + 0.9 + R(5, 9) / 100), 0.1), () => round(FX(R(0, 9) + R(0, 9) / 10 + 0.09 + R(5, 9) / 1000), 0.01), () => bound(FX(R(1, 20) + R(1, 9) / 10), 0.1, P(["length", "mass", "time", ""])), () => round(dec(R(1, 9), 4), 0.1)])();
    return P([() => bound(FX(R(1, 9) + R(11, 99) / 100), 0.01, P(["length", "mass", ""])), () => round(dec(R(0, 9), 4), 0.01), () => round(FX(R(1, 9) + 0.99 + R(5, 9) / 1000), 0.01),
      () => { const w = R(2, 9), up = Math.random() < 0.5, v = FX(w + 0.5), ask = P(["lower", "upper"]), lo = up ? v : FX(v - 0.05), hi = up ? FX(v + 0.05) : v;
        return { q: `x is ${D(v, 1)} to 1 d.p., and ${up ? w + 1 : w} to the nearest whole number. What is the ${ask} bound for x?`, ans: ask === "lower" ? lo : hi, spec: { nl: BLN(v, 0.1, { unit: 0 }).nl },
          work: `To 1 d.p.: ${F(v - 0.05)} ≤ x < ${F(v + 0.05)}. To round to ${up ? w + 1 : w} it must be ${up ? `at least ${D(v, 1)}` : `less than ${D(v, 1)}`}: ${F(lo)} ≤ x < ${F(hi)}.` }; }])();
  },
});

const GRAPHQ = { "0-green": 1, "1-green": 0 };
const PRACTICE_VIS = { title: "practice number line", sub: "Number line 1 is for Bronze question 4.", items: [{ label: "Number line 1", spec: { nl: { from: 1.4, to: 1.5, major: 0.1, minor: 0.01, dp: 1, half: 1.45, marks: [{ v: 1.43, label: "1.43" }, { v: 1.47, label: "1.47" }] } } }] };

// ---------- Build it up: rounding to decimal places, one step at a time ----------
const BUILDUP = (() => {
  const R = U5.R;
  const make = (step, carry) => { const k = DP(step); let v;
    if (carry) v = FX(R(1, 9) + (k === 1 ? 0.9 + R(5, 9) / 100 : R(0, 9) / 10 + 0.09 + R(5, 9) / 1000));
    else do { v = FX(R(1, 19) + R(1, 10 ** (k + 1) - 1) / 10 ** (k + 1)); } while (Math.abs(rnd(v, step) - v) < 1e-12 || Math.abs(U5.below(v, step) + step / 2 - v) < 1e-12);
    const lo = U5.below(v, step), hi = FX(lo + step), half = FX(lo + step / 2), a = rnd(v, step); return { v, step, k, lo, hi, half, a, up: v >= half }; };
  const kw = (P) => (P.k === 1 ? "tenths" : "hundredths"), w = (P, x) => D(x, P.k);
  const keepOf = (P, x) => { const t = w(P, x).replace(/,/g, ""); return t.endsWith("0") ? t : undefined; };
  const lo = (P) => ({ kind: "num", ans: P.lo, keep: keepOf(P, P.lo), label: `The ${kw(P)} just below ${F(P.v)}:`, why: () => `Count in ${kw(P)}: which one comes just before ${F(P.v)}?`, hint: `Cut ${F(P.v)} off after ${P.k} decimal place${P.k === 1 ? "" : "s"}.` });
  const hi = (P) => ({ kind: "num", ans: P.hi, keep: keepOf(P, P.hi), label: `The ${kw(P)} just above:`, why: () => `Add ${F(P.step)} to ${w(P, P.lo)}.`, hint: `${w(P, P.lo)} + ${F(P.step)}` });
  const half = (P) => ({ kind: "num", ans: P.half, label: `Halfway between them:`, why: () => `Halfway is ${F(P.step / 2)} above ${w(P, P.lo)}.`, hint: `${w(P, P.lo)} + ${F(P.step / 2)}` });
  const ud = (P) => ({ kind: "pick", ans: P.up ? "up" : "down", options: [{ v: "down", t: `Below halfway: round down` }, { v: "up", t: `Halfway or more: round up` }], label: `Is ${F(P.v)} below ${F(P.half)}, or halfway or more?`, why: () => `Compare ${F(P.v)} and ${F(P.half)} digit by digit.`, hint: "Line up the decimal points." });
  const ans = (P, lab) => ({ kind: "num", ans: P.a, keep: keepOf(P, P.a), label: lab || `So ${F(P.v)} to ${P.k} d.p. is:`, why: (x) => (Math.abs(x - (P.up ? P.lo : P.hi)) < 1e-9 ? `That's the wrong way: it's ${P.up ? "past" : "below"} halfway.` : `Round to one of ${w(P, P.lo)} and ${w(P, P.hi)}.`), hint: `${P.up ? "Up" : "Down"} to ${P.up ? "the bigger" : "the smaller"} one.` });
  const card = (title, sub, step, carry, steps) => ({ title, sub, make() { const P = make(step, carry); return { q: `Round ${F(P.v)} to ${P.k} decimal place${P.k === 1 ? "" : "s"}.`, spec: NLF(P.v, step, { mid: false }), steps: steps(P) }; } });
  const cards = [
    card("Which tenths?", "New: find the tenths either side.", 0.1, false, (P) => [lo(P), hi(P)]),
    card("Halfway", "New: find halfway between them.", 0.1, false, (P) => [lo(P), hi(P), half(P)]),
    card("Up or down?", "New: compare with halfway.", 0.1, false, (P) => [half(P), ud(P)]),
    card("The answer", "All the steps together.", 0.1, false, (P) => [lo(P), hi(P), half(P), ud(P), ans(P)]),
    card("2 decimal places", "The same steps with hundredths.", 0.01, false, (P) => [lo(P), hi(P), half(P), ud(P), ans(P)]),
    card("Past 9", "New: rounding up carries. Keep the zero.", 0.1, true, (P) => [lo(P), hi(P), half(P), ans(P)]),
    card("Fewer prompts", "New: you decide the in-between steps.", 0.01, false, (P) => [half(P), ans(P)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const step = U5.pick([0.1, 0.01]), P = make(step, Math.random() < 0.3); return { q: `Round ${F(P.v)} to ${P.k} decimal place${P.k === 1 ? "" : "s"}.`, spec: NLF(P.v, step, { mid: false }), steps: [
      { kind: "page", label: "Write the one just below, halfway and your answer. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "just below", ans: P.lo, why: () => `The ${kw(P)} just below.`, hint: `Cut it off after ${P.k} decimal place${P.k === 1 ? "" : "s"}.` },
        { kind: "num", pre: "halfway", ans: P.half, why: () => `Halfway is ${F(P.step / 2)} above.`, hint: `Add ${F(P.step / 2)}.` },
        { kind: "num", pre: "answer", ans: P.a, keep: keepOf(P, P.a), why: () => "Compare with halfway.", hint: "Halfway or more rounds up." }] }] }; } },
  ];
  return { 0: { title: "rounding to decimal places", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
