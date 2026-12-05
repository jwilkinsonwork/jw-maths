// U5-L1 Rounding using a number line: lesson-specific interactive code
const { R: rI, pick: pK, fmt: F, money: GBP, roundTo: rnd, below: lowOf, nlFor } = U5;
const nlS = (v, step, o = {}) => ({ nl: nlFor(v, step, o).nl });

// ---------- explorer: the rounding zoom ----------
function mountExplorer(host) {
  mountRounder(host, { modes: [
    { key: "p", label: "£1", step: 1, money: true, min: 0, max: 200, fine: 0.01, start: 3.72 },
    { key: "10", label: "10", step: 10, min: 0, max: 1000, fine: 1, start: 63 },
    { key: "100", label: "100", step: 100, min: 0, max: 10000, fine: 1, start: 3682 },
    { key: "1000", label: "1000", step: 1000, min: 0, max: 100000, fine: 1, start: 9620 }], start: { mode: "p", v: 3.72 } });
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  round: (t) => { const C = [[3.72, 1, true], [63, 10], [3682, 100]], [v, s, m] = C[Math.floor(t / 3) % C.length], N = nlFor(v, s, { money: m, arrow: true });
    return { spec: { nl: N.nl }, cap: `<b>${F(v, { money: m, dp: m ? 2 : undefined })}</b> rounded to ${U5.word(s, m)} is <b>${F(N.r, { money: m })}</b>.` }; },
  approximate: (t) => { const C = [[3.72, 1, true], [48.9, 1, true], [287, 10]], [v, s, m] = C[Math.floor(t / 3) % C.length], N = nlFor(v, s, { money: m, half: false });
    N.nl.marks.push({ v: N.r, label: `about ${F(N.r, { money: m })}`, color: "accent2", lift: 2.6 });
    return { spec: { nl: N.nl }, cap: `${F(v, { money: m, dp: m ? 2 : undefined })} is about <b>${F(N.r, { money: m })}</b>: close, but not exact.` }; },
  nearest: (t) => { const C = [63, 67, 61, 68], v = C[Math.floor(t / 2.5) % C.length], N = nlFor(v, 10, { half: false });
    return { spec: { nl: N.nl }, cap: `${v} is ${v - 60} from 60 and ${70 - v} from 70. The nearest 10 is <b>${N.r}</b>.` }; },
  halfway: (t) => { const v = 60 + (Math.floor(t * 1.2) % 11), N = nlFor(v, 10, { arrow: true, mid: false });
    return { spec: { nl: N.nl }, cap: v === 65 ? `<b>65 is exactly halfway</b>, so it rounds <b>up</b> to 70.` : `${v} is ${v < 65 ? "below" : v > 65 ? "past" : "on"} halfway, so it rounds to <b>${N.r}</b>.` }; },
  "place value": (t) => { const S = [10, 100, 1000], s = S[Math.floor(t / 3) % 3], v = 4276, N = nlFor(v, s, { arrow: true });
    return { spec: { nl: N.nl }, cap: `4,276 = 4 thousands, 2 hundreds, 7 tens, 6 ones.<br>To the nearest ${F(s)} (the ${U5.colName[s]} column): <b>${F(N.r)}</b>` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // a price slides from £3 to £4; the rounded value flips at £3.50
  money: (t) => { const v = U5.fix(3 + Math.round(((t * 0.11) % 1) * 100) / 100), N = nlFor(v, 1, { money: true, arrow: true, mid: false });
    return { spec: { nl: N.nl }, step: v < 3.5 ? "Round down" : "Round up", cap: `<b>${GBP(v)}</b> → <b>${F(N.r, { money: true })}</b>${Math.abs(v - 3.5) < 1e-9 ? " (exactly halfway: round up)" : ""}` }; },
  // a number slides from 3,600 to 3,700; the rounded value flips at 3,650
  tens: (t) => { const v = 3600 + (Math.round(t * 9) % 100), N = nlFor(v, 100, { arrow: true, mid: false });
    return { spec: { nl: N.nl }, step: v < 3650 ? "Round down" : "Round up", cap: `<b>${F(v)}</b> to the nearest 100 → <b>${F(N.r)}</b>` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const p = (lo, hi, avoid) => { let v; do v = int(lo, hi); while (avoid && avoid(v)); return v; }; // pence
    const M = (v) => GBP(v), W = (v) => F(v);
    const G = {
      "0-green-0": () => { const L0 = int(2, 30), pc = p(52, 98), v = L0 + pc / 100; return { q: `${M(v)} is between £${L0} and £${L0 + 1}. Halfway is £${L0}.50. Is ${M(v)} nearer to £${L0} or to £${L0 + 1}?`, a: `£${L0 + 1}: ${M(v)} is past halfway`, parts: [{ t: "choice", opts: [`£${L0}`, `£${L0 + 1}`], v: 1, label: "Nearer to" }], graph: nlS(v, 1, { money: true }) }; },
      "0-green-1": () => { const L0 = int(2, 30), pc = p(10, 47), v = L0 + pc / 100; return { q: `Halfway between £${L0} and £${L0 + 1} is £${L0}.50. Is ${M(v)} below or past halfway? Round ${M(v)} to the nearest £1.`, a: `Below halfway, so £${L0}`, parts: [{ t: "choice", opts: ["Below halfway", "Past halfway"], v: 0, label: `${M(v)} is` }, { t: "num", v: L0, label: "To the nearest £1" }] }; },
      "0-green-2": () => { const L0 = int(10, 60), up = r() < 0.5, pc = up ? p(51, 95) : p(5, 45), v = L0 + pc / 100; return { q: `${M(v)} is between £${L0} and £${L0 + 1}. Round it to the nearest £1.`, a: `Halfway is £${L0}.50, so ${up ? `round up: £${L0 + 1}` : `round down: £${L0}`}`, parts: [{ t: "num", v: up ? L0 + 1 : L0, label: "To the nearest £1" }] }; },
      "0-yellow-0": () => { const L0 = int(3, 80), pc = p(40, 49), v = L0 + pc / 100; return { q: `Round ${M(v)} to the nearest £1.`, a: `${M(v)} is below £${L0}.50: £${L0}`, parts: [{ t: "num", v: L0, label: "£" }] }; },
      "0-yellow-1": () => { const L0 = int(3, 80), v = L0 + 0.5; return { q: `Round ${M(v)} to the nearest £1.`, a: `Exactly halfway, so round up: £${L0 + 1}`, parts: [{ t: "num", v: L0 + 1, label: "£" }] }; },
      "0-yellow-2": () => { const L0 = pick([9, 19, 29, 39, 49, 59, 69, 79, 99]), pc = p(55, 95), v = L0 + pc / 100; return { q: `Round ${M(v)} to the nearest £1.`, a: `Past £${L0}.50, and the next pound after £${L0} is £${L0 + 1}: £${L0 + 1}`, parts: [{ t: "num", v: L0 + 1, label: "£" }] }; },
      "0-red-0": () => { const L0 = int(3, 20), pc = p(1, 9), v = L0 + pc / 100, who = pick(["Mia", "Leo", "Ava", "Sam"]); return { q: `${who} says '${M(v)} rounds to £${L0 + 1} to the nearest £1, because it is more than £${L0}.' Round ${M(v)} correctly.`, a: `£${L0}: it is only ${pc}p past £${L0}, nowhere near halfway (£${L0}.50)`, parts: [{ t: "num", v: L0, label: `${M(v)} to the nearest £1` }] }; },
      "0-red-1": () => { const k = int(3, 40); return { q: `A price rounds to £${k} to the nearest £1. What are the smallest and the largest prices it could be?`, a: `Smallest ${M(k - 0.5)} (halfway rounds up). Largest ${M(k + 0.49)} (${M(k + 0.5)} would round to £${k + 1})`, parts: [{ t: "num", v: k - 0.5, label: "Smallest price" }, { t: "num", v: U5.fix(k + 0.49), label: "Largest price" }] }; },
      "0-red-2": () => { const t0 = int(2, 9), o = p(6, 9), v = t0 * 10 + o; return { q: `A café counts ${v} customers. Which two tens is ${v} between? Round ${v} to the nearest 10.`, a: `Between ${t0 * 10} and ${t0 * 10 + 10}. Halfway is ${t0 * 10 + 5} and ${v} is past it: ${t0 * 10 + 10}`, parts: [{ t: "num", v: t0 * 10, label: "Between" }, { t: "num", v: t0 * 10 + 10, label: "and" }, { t: "num", v: t0 * 10 + 10, label: `${v} to the nearest 10` }] }; },
      "1-green-0": () => { const t0 = int(2, 9) * 10, o = int(1, 4), v = t0 + o; return { q: `${v} is between ${t0} and ${t0 + 10}. Halfway is ${t0 + 5}. Round ${v} to the nearest 10.`, a: `${v} is below ${t0 + 5}: ${t0}`, parts: [{ t: "num", v: t0 }], graph: nlS(v, 10) }; },
      "1-green-1": () => { const h = int(2, 9) * 100, v = h + 50; return { q: `${W(v)} is between ${W(h)} and ${W(h + 100)}. Halfway is ${W(v)}. Round ${W(v)} to the nearest 100.`, a: `Exactly halfway, so round up: ${W(h + 100)}`, parts: [{ t: "num", v: h + 100 }] }; },
      "1-green-2": () => { const th = int(1, 8) * 1000, up = r() < 0.5, v = th + (up ? int(6, 9) * 100 + int(0, 9) * 10 : int(1, 4) * 100 + int(0, 9) * 10); return { q: `${W(v)} is between ${W(th)} and ${W(th + 1000)}. Halfway is ${W(th + 500)}. Round ${W(v)} to the nearest 1000.`, a: `${up ? "Past" : "Below"} ${W(th + 500)}: ${W(up ? th + 1000 : th)}`, parts: [{ t: "num", v: up ? th + 1000 : th }] }; },
      "1-yellow-0": () => { const v = int(12, 98) * 10 + p(1, 9, (x) => x === 5), r10 = rnd(v, 10); return { q: `Round ${W(v)} to the nearest 10.`, a: `Between ${W(lowOf(v, 10))} and ${W(lowOf(v, 10) + 10)}: ${W(r10)}`, parts: [{ t: "num", v: r10 }] }; },
      "1-yellow-1": () => { const th = int(1, 9) * 1000 + 900, v = th + int(51, 99); return { q: `Round ${W(v)} to the nearest 100.`, a: `Between ${W(th)} and ${W(th + 100)}, past ${W(th + 50)}: ${W(th + 100)}`, parts: [{ t: "num", v: th + 100 }] }; },
      "1-yellow-2": () => { const k = int(1, 9) * 10 + 9, v = k * 1000 + int(5, 9) * 100 + int(0, 9) * 10; return { q: `Round ${W(v)} to the nearest 1000.`, a: `Between ${W(k * 1000)} and ${W(k * 1000 + 1000)}, past ${W(k * 1000 + 500)}: ${W(k * 1000 + 1000)}`, parts: [{ t: "num", v: k * 1000 + 1000 }] }; },
      "1-red-0": () => { const v = int(1, 9) * 1000 + int(1, 9) * 100 + 50; return { q: `Round ${W(v)} to the nearest 10, to the nearest 100 and to the nearest 1000.`, a: `${W(v)} (already a multiple of 10); ${W(rnd(v, 100))}; ${W(rnd(v, 1000))}`, parts: [{ t: "num", v, label: "Nearest 10" }, { t: "num", v: rnd(v, 100), label: "Nearest 100" }, { t: "num", v: rnd(v, 1000), label: "Nearest 1000" }] }; },
      "1-red-1": () => { const h = int(2, 9) * 100; return { q: `A whole number rounds to ${W(h)} to the nearest 100 and to ${W(h - 50)} to the nearest 10. What are the smallest and largest it could be?`, a: `To the nearest 10 it is ${W(h - 55)} to ${W(h - 46)}. To round to ${W(h)} it must be at least ${W(h - 50)}. So ${W(h - 50)} to ${W(h - 46)}`, parts: [{ t: "num", v: h - 50, label: "Smallest" }, { t: "num", v: h - 46, label: "Largest" }] }; },
      "1-red-2": () => { const k = int(2, 9) * 1000, a1 = k - int(6, 9) * 100, a2 = k + 499, a3 = k + 500; return { q: `A newspaper says '${W(k)} fans', rounded to the nearest 1000. Could the real number have been ${W(a1)}? ${W(a2)}? ${W(a3)}?`, a: `${W(a1)}: ${a1 >= k - 500 ? "yes" : "no"}. ${W(a2)}: yes. ${W(a3)}: no (halfway rounds up to ${W(k + 1000)})`, parts: [{ t: "yn", v: a1 >= k - 500, label: `${W(a1)}?` }, { t: "yn", v: true, label: `${W(a2)}?` }, { t: "yn", v: false, label: `${W(a3)}?` }] }; },
    };
    return (G[slot] || G["0-green-2"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Past halfway means nearer to the bigger whole pound.", look: [/halfway is £[\d.]+/i, "num"] },
    "0-green-1": { how: 1, t: "Compare the pence with 50p. Below 50p: round down.", look: [/halfway[^.]*/i] },
    "0-green-2": { how: 0, t: "Halfway is the pounds and 50p. Is the price below it or past it?", look: [/between £\d+ and £\d+/i] },
    "0-yellow-0": { how: 1, t: "Find the whole pounds either side, then halfway. Is the price below halfway?", look: ["num"] },
    "0-yellow-1": { how: 2, t: "Exactly halfway always rounds up.", look: ["num"] },
    "0-yellow-2": { how: 2, t: "Which whole pound comes next after this one? It might be a new ten.", look: ["num"] },
    "0-red-0": { how: 1, t: "How far past the whole pound is it? Is that past halfway (50p)?", look: [/more than £\d+/, "num"] },
    "0-red-1": { how: 2, t: "Which prices are nearer to this pound than to the pounds either side? Halfway rounds up.", look: [/rounds to £\d+/] },
    "0-red-2": { how: 0, t: "Find the tens either side, then halfway between them.", look: ["num", /nearest 10/] },
    "1-green-0": { how: 0, t: "Below halfway: round down to the smaller ten.", look: [/halfway is [\d,]+/i] },
    "1-green-1": { how: 2, t: "Exactly halfway rounds up.", look: [/halfway is [\d,]+/i] },
    "1-green-2": { how: 2, t: "Is the number below the halfway point or past it?", look: [/halfway is [\d,]+/i] },
    "1-yellow-0": { how: 0, t: "Find the multiples of 10 either side. Then halfway between them.", look: [/nearest 10\b/] },
    "1-yellow-1": { how: 1, t: "After 9,900 the next hundred is 10,000. Ten hundreds make a thousand.", look: [/nearest 100\b/] },
    "1-yellow-2": { how: 2, t: "Find the thousands either side. The next thousand might start a new ten thousand.", look: [/nearest 1000/] },
    "1-red-0": { how: 1, t: "Do each one separately: find the two multiples either side and halfway each time.", look: [/nearest 10\b|nearest 100\b|nearest 1000/] },
    "1-red-1": { how: 0, t: "List the numbers that round to the smaller value, then keep only those that also round to the bigger one.", look: [/rounds to [\d,]+ to the nearest 100|to [\d,]+ to the nearest 10\b/] },
    "1-red-2": { how: 2, t: "Which numbers round to this thousand? From halfway below it, up to just before halfway above it.", look: [/nearest 1000/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: rounding generator ----------
const EXT = u5Ext({
  title: "Rounding generator", intro: "A new number every time. Round it, then check. Use the number line if you need it. Pick your level.",
  note: "Easy: money to the nearest £1 and numbers to the nearest 10. Medium: the nearest 100 and 1000, including halfway. Hard: bigger numbers that round into a new ten, hundred or thousand.",
  make(level) {
    const R = U5.R, P = U5.pick;
    let v, step, money = false;
    if (level === "easy") { if (Math.random() < 0.5) { money = true; step = 1; v = R(1, 60) + R(1, 99) / 100; } else { step = 10; do v = R(11, 999); while (v % 10 === 0); } }
    else if (level === "medium") { step = P([100, 1000]); v = step === 100 ? R(10, 99) * 100 + P([50, R(1, 99)]) : R(1, 20) * 1000 + P([500, R(1, 999)]); }
    else { const kind = P(["10", "100", "1000", "money"]); // numbers that round up into a new hundred, thousand or ten thousand
      if (kind === "money") { money = true; step = 1; v = R(1, 19) * 10 - 1 + R(50, 99) / 100; }
      else { step = +kind; v = R(1, 9) * step * 10 + step * 10 - R(1, step / 2); } }
    v = U5.fix(v); const N = nlFor(v, step, { money, arrow: true, mid: false }), f = (x) => F(x, { money, dp: money ? 2 : undefined });
    const half = U5.fix((N.lo + N.hi) / 2);
    return { q: `Round ${f(v)} to ${U5.word(step, money)}.`, ans: N.r, spec: { nl: N.nl },
      work: `${f(v)} is between ${F(N.lo, { money })} and ${F(N.hi, { money })}. Halfway is ${F(half, { money, dp: money ? 2 : undefined })}. ${Math.abs(v - half) < 1e-9 ? "It is exactly halfway, so round up" : v < half ? "It is below halfway, so round down" : "It is past halfway, so round up"}: ${F(N.r, { money })}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "practice number line", sub: "Number line 1 is for Bronze question 2.", items: [{ label: "Number line 1", spec: { nl: { from: 7, to: 8, major: 1, minor: 0.1, money: true, dp: 2, extra: [7.5] } } }] };

// ---------- Build it up: round money to the nearest £1, one step at a time ----------
const BUILDUP = (() => {
  const R = U5.R;
  const price = (kind) => { const L0 = kind === "ten" ? U5.pick([9, 19, 29, 39]) : R(2, 48); const pc = kind === "half" ? 50 : kind === "up" || kind === "ten" ? R(51, 96) : kind === "down" ? R(4, 46) : U5.pick([R(4, 46), R(51, 96)]); return { L0, v: U5.fix(L0 + pc / 100), pc }; };
  const line = (P) => ({ nl: { from: P.L0 - 0.2, to: P.L0 + 1.2, major: 1, minor: 0.1, money: true, labels: false, marks: [{ v: P.v, label: GBP(P.v) }] } });
  const lower = (P) => ({ kind: "num", pre: "£", ans: P.L0, label: `The whole pound just <b>below</b> ${GBP(P.v)}:`, why: (v) => (v === P.L0 + 1 ? "That's the pound above. Which whole pound is just below?" : "Drop the pence: how many whole pounds are there?"), hint: "Ignore the pence. How many whole pounds?" });
  const upper = (P) => ({ kind: "num", pre: "£", ans: P.L0 + 1, label: `The whole pound just <b>above</b> ${GBP(P.v)}:`, why: () => "Add one pound to the pound below.", hint: `One more than £${P.L0}.` });
  const half = (P) => ({ kind: "num", pre: "£", ans: P.L0 + 0.5, label: `<b>Halfway</b> between £${P.L0} and £${P.L0 + 1}:`, why: () => "Halfway is the pounds and 50p.", hint: `£${P.L0} and 50p.` });
  const side = (P) => ({ kind: "pick", ans: P.pc >= 50 ? "up" : "down", options: [{ v: "down", t: "Below halfway" }, { v: "up", t: "Halfway or past it" }], label: `Is ${GBP(P.v)} below halfway, or halfway or past it?`,
    why: (v) => (v === "up" ? `${P.pc}p is less than 50p: below halfway.` : `${P.pc}p is 50p or more: halfway or past it.`), hint: "Compare the pence with 50p." });
  const ans = (P, lab) => ({ kind: "num", pre: "£", ans: P.pc >= 50 ? P.L0 + 1 : P.L0, label: lab || `So ${GBP(P.v)} to the nearest £1 is:`, why: () => (P.pc >= 50 ? "Halfway or past it rounds up." : "Below halfway rounds down."), hint: "Below halfway: down. Halfway or past: up." });
  const card = (title, sub, kind, steps) => ({ title, sub, make() { const P = price(kind); return { q: `Round ${GBP(P.v)} to the nearest £1.`, spec: line(P), steps: steps(P) }; } });
  const cards = [
    card("The pounds either side", "New: find the whole pounds below and above.", "any", (P) => [lower(P), upper(P)]),
    card("Halfway", "New: find the halfway point.", "any", (P) => [lower(P), upper(P), half(P)]),
    card("Below or past halfway?", "New: compare with halfway.", "any", (P) => [lower(P), half(P), side(P)]),
    card("Round it", "All the steps together.", "any", (P) => [lower(P), upper(P), half(P), side(P), ans(P)]),
    card("Exactly halfway", "New: halfway always rounds up.", "half", (P) => [half(P), side(P), ans(P)]),
    card("Into the next ten pounds", "New: the pound after £19 is £20.", "ten", (P) => [lower(P), upper(P), ans(P)]),
    card("Fewer prompts", "New: you decide the in-between steps.", "any", (P) => [half(P), ans(P, `Round ${GBP(P.v)} to the nearest £1:`)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const P = price("any"); return { q: `Round ${GBP(P.v)} to the nearest £1.`, spec: line(P), steps: [
      { kind: "page", label: "Write the pound below, the pound above, and your answer (whole pounds). Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "below £", ans: P.L0, why: () => "The whole pound just below.", hint: "Ignore the pence." },
        { kind: "num", pre: "above £", ans: P.L0 + 1, why: () => "One more pound.", hint: "Add one pound." },
        { kind: "num", pre: "answer £", ans: P.pc >= 50 ? P.L0 + 1 : P.L0, why: () => "Compare the pence with 50p.", hint: "50p or more rounds up." }] }] }; } },
  ];
  return { 0: { title: "round money to the nearest £1", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
