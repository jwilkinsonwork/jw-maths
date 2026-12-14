// U6-L1 Parts and wholes: lesson-specific interactive code
// counters drawn in the colour the question names (green sweets are green, white pens are white)
const DOTC6 = { red: "#E5603F", blue: "#3E7BFA", green: "#2FA84F", yellow: "#F5C518", black: "#2B2B33", white: "#FFFFFF", dark: "#5B3A1E", milk: "#C9935F" };
const DOTS6 = (names) => names.map((n) => DOTC6[String(n).toLowerCase()]);
const { R: rI, pick: pK, fr: FR6, frText: FT, rat: RAT, bar: BAR, whole: WHOLE, simp: SIMP, gcd: GCD } = U6;

// ---------- explorer: the ratio builder ----------
function mountExplorer(host) { mountRatio(host, { names: ["Red", "Blue"], start: [3, 5], max: 12 }); }

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  ratio: (t) => { const C = [[3, 5], [4, 7], [2, 3]], [a, b] = C[Math.floor(t / 3) % C.length];
    return { spec: BAR([a, b], { names: ["Red", "Blue"], dots: true, units: 8 }), cap: `For every <b>${a}</b> red there are <b>${b}</b> blue: red : blue = <b>${a} : ${b}</b>` }; },
  part: (t) => { const k = Math.floor(t / 1.2) % 9, a = 3, b = 5, lit = Math.min(k, a + b);
    return { spec: { bar: { rows: [{ label: "Red", segs: [{ n: Math.min(lit, a), color: "accent1", txt: "1 part" }, { n: a - Math.min(lit, a), color: "accent1", blank: true }] }, { label: "Blue", segs: [{ n: Math.max(0, lit - a), color: "accent3", txt: "1 part" }, { n: b - Math.max(0, lit - a), color: "accent3", blank: true }] }] } },
      cap: `3 : 5 means 3 parts and 5 parts, every part the same size. Counted so far: <b>${lit}</b>` }; },
  whole: (t) => { const C = [[3, 5], [1, 4], [2, 2, 3]], v = C[Math.floor(t / 3) % C.length], s = v.reduce((x, y) => x + y, 0);
    return { spec: WHOLE(v, { top: `the whole: ${s} parts` }), cap: `${RAT(v)}: add the parts, ${v.join(" + ")} = <b>${s}</b> parts in the whole` }; },
  proportion: (t) => { const C = [[3, 5], [1, 3], [2, 3]], [a, b] = C[Math.floor(t / 3) % C.length];
    return { spec: WHOLE([a, b], { top: `${a + b} parts` }), cap: `Red is ${tex(FR6(a, a + b))} of the whole: ${Math.round((a / (a + b)) * 100)}%` }; },
  "bar model": (t) => { const C = [[2, 3], [3, 5], [1, 4]], [a, b] = C[Math.floor(t / 3) % C.length];
    return { spec: BAR([a, b], { names: ["A", "B"], brace: `${a + b} parts` }), cap: `${a} : ${b} as equal boxes: ${a} for A, ${b} for B` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // the counters grow in step: 1 : 2, 2 : 4, 3 : 6 … the ratio of parts stays the same
  parts: (t) => { const k = 1 + (Math.floor(t / 1.6) % 4), a = 2 * k, b = 3 * k;
    return { spec: { bar: { rows: [...Array(k)].map((_, i) => ({ label: `for every`, segs: [{ n: 2, color: "accent1" }, { n: 3, color: "accent3" }] })), dots: true, units: 5, bh: 104, fs: 26, square: true } },
      step: `${a} red, ${b} blue`, cap: `red : blue = <b>${a} : ${b}</b>. For every 2 red there are 3 blue, however many groups.` }; },
  // the whole as one bar: what fraction is each colour
  fracs: (t) => { const C = [[3, 5], [2, 7], [1, 4], [4, 5]], [a, b] = C[Math.floor(t / 2.5) % C.length];
    return { spec: WHOLE([a, b], { top: `${a + b} parts`, bh: 170, fs: 30, square: true }), step: `${a} : ${b}`, cap: `Red is ${tex(FR6(a, a + b))} of the whole, blue is ${tex(FR6(b, a + b))}` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const THINGS = [["red", "blue", "counters"], ["green", "yellow", "sweets"], ["dark", "milk", "chocolates"], ["black", "white", "pens"]];
  const PEOPLE = [["boys", "girls", "class"], ["adults", "children", "group"], ["cats", "dogs", "pets"]];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const two = (lo, hi) => { let a, b; do { a = int(lo, hi); b = int(lo, hi); } while (a === b); return [a, b]; };
    const F = (n, d) => FR6(n, d), who = pick(["Tom", "Mia", "Leo", "Ava", "Sam", "Zara"]);
    const G = {
      "0-green-0": () => { const [x, y, n] = pick(THINGS), [a, b] = two(2, 9); return { q: `There are ${a} ${x} ${n} and ${b} ${y} ${n}. Write the ratio ${x} : ${y}.`, a: `${a} : ${b}`, parts: [{ t: "ratio", v: [a, b], label: `${x} : ${y}` }], graph: BAR([a, b], { names: [x, y], dots: true, colors: DOTS6([x, y]) }) }; },
      "0-green-1": () => { const [a, b] = two(1, 9); return { q: `Red : blue = ${a} : ${b}. How many parts make the whole?`, a: `${a} + ${b} = ${a + b} parts`, parts: [{ t: "num", v: a + b, label: "Parts in the whole" }], graph: BAR([a, b], { names: ["Red", "Blue"] }) }; },
      "0-green-2": () => { const [x, y, g] = pick(PEOPLE), [a, b] = two(8, 20); return { q: `A ${g} has ${a} ${x} and ${b} ${y}. Write the ratio ${y} : ${x}.`, a: `${y} first: ${b} : ${a}`, parts: [{ t: "ratio", v: [b, a], label: `${y} : ${x}` }] }; },
      "0-yellow-0": () => { const s = pick([50, 100, 150, 200]), f = s * pick([2, 3, 4]) + pick([0, 50]); return { q: `A recipe uses ${f} g of flour and ${s} g of sugar. Write the ratio sugar : flour.`, a: `${s} : ${f} (which simplifies to ${RAT(SIMP([s, f]))})`, parts: [{ t: "ratio", v: [s, f], label: "sugar : flour" }] }; },
      "0-yellow-1": () => { const tot = pick([20, 24, 30, 32, 36, 40]), w = int(5, tot - 5); return { q: `In a group of ${tot} students, ${w} walk to school and the rest come by bus. Write the ratio walk : bus.`, a: `Bus: ${tot} − ${w} = ${tot - w}. walk : bus = ${w} : ${tot - w}`, parts: [{ t: "ratio", v: [w, tot - w], label: "walk : bus" }] }; },
      "0-yellow-2": () => { const tot = pick([10, 20, 25, 40, 50]), k = pick([...Array(tot - 1).keys()].map((x) => x + 1).filter((x) => (x * 100) % tot === 0 && x < tot)); return { q: `A box has ${tot} pens. ${k} are red and the rest are black. Write the ratio red : black and the percentage of the pens that are red.`, a: `Black: ${tot - k}, so red : black = ${k} : ${tot - k}. Red: ${k} out of ${tot} = ${(k / tot) * 100}%`, parts: [{ t: "ratio", v: [k, tot - k], label: "red : black" }, { t: "num", v: (k / tot) * 100, label: "Percentage red (%)" }] }; },
      "0-red-0": () => { const [a, b] = two(2, 7), k = int(3, 8); return { q: `Boys : girls in a class = ${a} : ${b}. There are ${(a + b) * k} students. How many parts make the whole? How many students are in one part?`, a: `${a} + ${b} = ${a + b} parts. ${(a + b) * k} ÷ ${a + b} = ${k} students in each part`, parts: [{ t: "num", v: a + b, label: "Parts in the whole" }, { t: "num", v: k, label: "Students in one part" }] }; },
      "0-red-1": () => { const [a, b] = two(1, 6), w = a + b, t1 = w * int(2, 4), t2 = w * int(2, 5) + int(1, w - 1), t3 = w * int(5, 7); return { q: `A bag has red and blue counters in the ratio ${a} : ${b}. Could there be ${t1} counters in the bag? ${t2}? ${t3}?`, a: `The whole is ${w} parts, so the total must be a multiple of ${w}: ${t1} yes, ${t2} no, ${t3} yes`, parts: [{ t: "yn", v: true, label: `${t1}?` }, { t: "yn", v: false, label: `${t2}?` }, { t: "yn", v: true, label: `${t3}?` }] }; },
      "0-red-2": () => { const [a, b] = two(2, 7), [x, y, g] = pick(PEOPLE); return { q: `${who} says: '${x[0].toUpperCase() + x.slice(1)} : ${y} = ${a} : ${b}, so ${F(a, b)} of the ${g === "class" ? "class" : g === "group" ? "group" : "pets"} are ${x}.' What fraction are ${x} really?`, a: `${a} + ${b} = ${a + b} parts in the whole, so ${x} are ${F(a, a + b)}. ${who} compared ${x} with ${y}, not with the whole`, parts: [{ t: "num", v: a / (a + b), label: `Fraction that are ${x}` }] }; },
      "1-green-0": () => { const [a, b] = two(1, 6); return { q: `Red : blue = ${a} : ${b}. How many parts make the whole? What fraction of the counters are red?`, a: `${a} + ${b} = ${a + b} parts. Red: ${F(a, a + b)}`, parts: [{ t: "num", v: a + b, label: "Parts in the whole" }, { t: "num", v: a / (a + b), label: "Fraction that are red" }], graph: WHOLE([a, b], { top: "the whole" }) }; },
      "1-green-1": () => { const [a, b] = two(2, 9); return { q: `Red : blue = ${a} : ${b}. What fraction of the counters are blue?`, a: `${a} + ${b} = ${a + b} parts. Blue: ${F(b, a + b)}`, parts: [{ t: "num", v: b / (a + b), label: "Fraction that are blue" }] }; },
      "1-green-2": () => { const w = int(2, 12), [x, y, m] = pick([["Squash", "water", "drink"], ["Cordial", "water", "drink"], ["Cement", "sand", "mix"], ["Concentrate", "water", "juice"]]); return { q: `${x} : ${y} = 1 : ${w}. What fraction of the ${m} is ${x.toLowerCase()}?`, a: `1 + ${w} = ${w + 1} parts. ${x}: ${F(1, w + 1)}`, parts: [{ t: "num", v: 1 / (w + 1), label: `Fraction that is ${x.toLowerCase()}` }] }; },
      "1-yellow-0": () => { const [x, y] = pick(PEOPLE), [a, b] = two(2, 9); return { q: `${x[0].toUpperCase() + x.slice(1)} : ${y} = ${a} : ${b}. What fraction are ${x}? What fraction are ${y}?`, a: `${a + b} parts. ${x} ${F(a, a + b)}, ${y} ${F(b, a + b)}`, parts: [{ t: "num", v: a / (a + b), label: `Fraction that are ${x}` }, { t: "num", v: b / (a + b), label: `Fraction that are ${y}` }] }; },
      "1-yellow-1": () => { const [x, y] = pick(PEOPLE), [a, b] = two(2, 9); return { q: `${x[0].toUpperCase() + x.slice(1)} : ${y} = ${a} : ${b}. The ${x} are what fraction of the ${y}?`, a: `${x} compared with ${y}: ${F(a, b)}`, parts: [{ t: "num", v: a / b, label: `${x} as a fraction of ${y}` }] }; },
      "1-yellow-2": () => { const d = pick([5, 7, 8, 9, 10, 11, 12]), n = pick([...Array(d - 1).keys()].map((k) => k + 1).filter((k) => GCD(k, d) === 1)); return { q: `${F(n, d)} of a bag of sweets are red. The rest are yellow. Write the ratio red : yellow.`, a: `Yellow is ${d} − ${n} = ${d - n} parts: red : yellow = ${n} : ${d - n}`, parts: [{ t: "ratio", v: [n, d - n], label: "red : yellow" }] }; },
      "1-red-0": () => { const a = pick([2, 4, 5]), b = pick([...Array(18).keys()].map((x) => x + a + 1).filter((x) => x % a !== 0 || r() < 0.3)); return { q: `Red : blue = ${a} : ${b}. How many times as many blue counters are there as red?`, a: `${b} ÷ ${a} = ${b / a} times as many`, parts: [{ t: "num", v: b / a, label: "Times as many" }] }; },
      "1-red-1": () => { const v = [int(1, 6), int(1, 6), int(1, 6)], s = v[0] + v[1] + v[2]; return { q: `Red : blue : green = ${v.join(" : ")}. What fraction of the counters are green? What fraction are not red?`, a: `${s} parts. Green ${F(v[2], s)}${GCD(v[2], s) > 1 ? ` = ${F(v[2] / GCD(v[2], s), s / GCD(v[2], s))}` : ""}. Not red: ${s - v[0]} parts, ${F(s - v[0], s)}`, parts: [{ t: "num", v: v[2] / s, label: "Fraction that are green" }, { t: "num", v: (s - v[0]) / s, label: "Fraction that are not red" }] }; },
      "1-red-2": () => { const [a, b] = two(2, 7), k = int(3, 9); return { q: `Boys : girls = ${a} : ${b}. There are ${a * k} boys. How many girls are there? How many students altogether?`, a: `${a} parts = ${a * k}, so 1 part = ${k}. Girls: ${b} × ${k} = ${b * k}. Altogether: ${(a + b) * k}`, parts: [{ t: "num", v: b * k, label: "Girls" }, { t: "num", v: (a + b) * k, label: "Altogether" }] }; },
    };
    return (G[slot] || G["0-green-1"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Say the colours in the order the question asks, then write the numbers in that order.", look: [/ratio [a-z]+ : [a-z]+/i] },
    "0-green-1": { how: 1, t: "Each number is a number of parts. Add them.", look: [/= \d+ : \d+/] },
    "0-green-2": { how: 0, t: "Which group does the question say first?", look: [/ratio [a-z]+ : [a-z]+/i] },
    "0-yellow-0": { how: 0, t: "Sugar first, then flour. You can simplify, but you don't have to.", look: [/sugar : flour/i] },
    "0-yellow-1": { how: 2, t: "How many come by bus? Take the walkers away from the whole group.", look: [/the rest/i] },
    "0-yellow-2": { how: 2, t: "Ratio: red compared with black. Percentage: red compared with all the pens.", look: [/the rest/i, /percentage/i] },
    "0-red-0": { how: 1, t: "Add the parts to get the whole. Share the students equally between the parts.", look: [/= \d+ : \d+/, /\d+ students/] },
    "0-red-1": { how: 1, t: "How many parts in the whole? The total must fit into whole parts.", look: [/ratio \d+ : \d+/] },
    "0-red-2": { how: 2, t: "A fraction of the pets compares one part with all the parts.", look: [/= \d+ : \d+/] },
    "1-green-0": { how: 0, t: "Add the parts for the bottom of the fraction. The red parts go on top.", look: [/= \d+ : \d+/] },
    "1-green-1": { how: 0, t: "The whole is all the parts added. Which part is blue?", look: [/= \d+ : \d+/] },
    "1-green-2": { how: 0, t: "The whole drink is squash + water.", look: [/= 1 : \d+/] },
    "1-yellow-0": { how: 0, t: "Both fractions have the same bottom number: the whole.", look: [/= \d+ : \d+/] },
    "1-yellow-1": { how: 1, t: "This compares one part with the other part, not with the whole.", look: [/what fraction of the [a-z]+/i] },
    "1-yellow-2": { how: 2, t: "The bottom of the fraction is the whole. What's left is yellow.", look: [/of a bag/i] },
    "1-red-0": { how: 1, t: "Divide the blue part by the red part.", look: [/= \d+ : \d+/] },
    "1-red-1": { how: 0, t: "Add all three parts for the whole. 'Not red' is everything else.", look: [/= \d+ : \d+ : \d+/] },
    "1-red-2": { how: 1, t: "How many boys are in one part? Then use the girls' parts.", look: [/\d+ boys/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: ratio and fractions generator ----------
const EXT = u6Ext({
  title: "Ratio and fractions generator", intro: "A new question every time. Pick your level. Type a ratio like 3 : 5, or a fraction like 3/8.",
  note: "Easy: write a ratio and count the parts. Medium: the fraction of the whole. Hard: one part as a fraction of another, fractions back to ratios, and three-part ratios.",
  make(level) {
    const R = U6.R, P = U6.pick, F = (n, d) => FR6(n, d);
    let a = R(1, 9), b = R(1, 9); while (b === a) b = R(1, 9);
    if (level === "easy") {
      if (Math.random() < 0.5) return { q: `A bag has ${a} red and ${b} blue counters. Write the ratio blue : red.`, ans: [b, a], t: "ratio", spec: BAR([b, a], { names: ["Blue", "Red"], dots: true }), work: `Blue first: ${b} : ${a}.` };
      return { q: `Red : blue = ${a} : ${b}. How many parts make the whole?`, ans: a + b, spec: BAR([a, b], { names: ["Red", "Blue"] }), work: `${a} + ${b} = ${a + b} parts.` };
    }
    if (level === "medium") { const blue = Math.random() < 0.5;
      return { q: `Red : blue = ${a} : ${b}. What fraction of the counters are ${blue ? "blue" : "red"}?`, ans: (blue ? b : a) / (a + b), shown: FR6(blue ? b : a, a + b), spec: WHOLE([a, b], { top: `${a + b} parts` }), work: `The whole is ${a} + ${b} = ${a + b} parts, so ${blue ? "blue" : "red"} is ${F(blue ? b : a, a + b)}.` }; }
    const kind = P(["part", "back", "three"]);
    if (kind === "part") return { q: `Cats : dogs = ${a} : ${b}. The cats are what fraction of the dogs?`, ans: a / b, shown: FR6(a, b), spec: BAR([a, b], { names: ["Cats", "Dogs"] }), work: `Cats compared with dogs: ${F(a, b)}.` };
    if (kind === "back") { const d = P([5, 7, 8, 9, 11, 12]), n = P([...Array(d - 1).keys()].map((k) => k + 1).filter((k) => U6.gcd(k, d) === 1));
      return { q: `${F(n, d)} of a playlist is rap. The rest is pop. Write the ratio rap : pop.`, ans: [n, d - n], t: "ratio", spec: WHOLE([n, d - n], { top: `${d} parts` }), work: `${d} parts in the whole; pop is ${d} − ${n} = ${d - n}. rap : pop = ${n} : ${d - n}.` }; }
    const v = [R(1, 5), R(1, 5), R(1, 5)], s = v[0] + v[1] + v[2];
    return { q: `Red : blue : green = ${v.join(" : ")}. What fraction of the counters are not green?`, ans: (s - v[2]) / s, shown: FR6(s - v[2], s), spec: WHOLE(v, { top: `${s} parts` }), work: `${s} parts in the whole. Not green: ${v[0]} + ${v[1]} = ${s - v[2]} parts, so ${F(s - v[2], s)}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "practice bar model", sub: "Bar model 1 is for Bronze question 2.", items: [{ label: "Bar model 1", spec: BAR([2, 5], { names: ["A", "B"] }) }] };

// ---------- Build it up: write a ratio and count the parts, one step at a time ----------
const BUILDUP = (() => {
  const R = U6.R;
  const mix = () => { const [x, y, n] = U6.pick([["red", "blue", "counters"], ["green", "yellow", "sweets"], ["black", "white", "pens"]]); let a = R(2, 9), b = R(2, 9); while (b === a) b = R(2, 9); return { x, y, n, a, b }; };
  const pic = (M) => BAR([M.a, M.b], { names: [M.x, M.y], dots: true, colors: DOTS6([M.x, M.y]) });
  const cnt = (M, which) => ({ kind: "num", ans: which ? M.b : M.a, label: `How many <b>${which ? M.y : M.x}</b> ${M.n}?`, why: () => "Count them in the picture.", hint: "Count the counters in that row." });
  const ratio = (M, flip) => ({ kind: "num", ans: flip ? M.a : M.b, label: `${flip ? `${M.y} : ${M.x}` : `${M.x} : ${M.y}`} = ${flip ? M.b : M.a} : ?`, why: () => "The second number in the ratio is the second thing named.", hint: `What comes second: ${flip ? M.x : M.y}.` });
  const total = (M) => ({ kind: "num", ans: M.a + M.b, label: "How many parts make the <b>whole</b>?", why: () => "Add the parts.", hint: `${M.a} + ${M.b}` });
  const card = (title, sub, steps, flip) => ({ title, sub, make() { const M = mix(); return { q: `There are ${M.a} ${M.x} ${M.n} and ${M.b} ${M.y} ${M.n}. Write the ratio ${flip ? `${M.y} : ${M.x}` : `${M.x} : ${M.y}`}.`, spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Count each part", "New: count how many of each.", (M) => [cnt(M, 0), cnt(M, 1)]),
    card("Write the ratio", "New: put them in order with a colon.", (M) => [cnt(M, 0), cnt(M, 1), ratio(M)]),
    card("The other way round", "New: the order in the question decides the order of the ratio.", (M) => [cnt(M, 1), cnt(M, 0), ratio(M, true)], true),
    card("Parts in the whole", "New: add the parts.", (M) => [ratio(M), total(M)]),
    card("All together", "All the steps together.", (M) => [cnt(M, 0), cnt(M, 1), ratio(M), total(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: `There are ${M.a} ${M.x} ${M.n} and ${M.b} ${M.y} ${M.n}. Write the ratio ${M.y} : ${M.x} and the number of parts in the whole.`, spec: pic(M), steps: [
      { kind: "page", label: "Write the two numbers of the ratio in order, then the parts in the whole. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: `${M.y}:`, ans: M.b, why: () => `How many ${M.y}?`, hint: "The first thing named." },
        { kind: "num", pre: `${M.x}:`, ans: M.a, why: () => `How many ${M.x}?`, hint: "The second thing named." },
        { kind: "num", pre: "whole:", ans: M.a + M.b, why: () => "Add the parts.", hint: "Add them." }] }] }; } },
  ];
  return { 0: { title: "write a ratio and find the whole", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
