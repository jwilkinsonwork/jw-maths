// U9-L4 Comparing representations: lesson-specific interactive code
const SUM = (a) => a.reduce((x, y) => x + y, 0);
const TRV = ["Walk", "Bus", "Car", "Bike"];
const GCDV = (a, b) => (b ? GCDV(b, a % b) : a);
const FRS = (n, d) => { const g = GCDV(n, d) || 1; return n === 0 ? "0" : n === d ? "1" : `${n / g}/${d / g}`; };
const FWD = { 2: "Half", 3: "A third", 4: "A quarter", 5: "A fifth", 10: "A tenth" };

// ---------- explorer: pie or bar ----------
function mountExplorer(host) {
  const v = { f: [12, 6, 4, 2] };
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${TRV.map((g, i) => `<div class="u6x-ctl"><b style="min-width:auto">${g}</b><button type="button" data-d="${i}:-1" aria-label="less">−</button><span data-n="${i}"></span><button type="button" data-d="${i}:1" aria-label="more">+</button></div>`).join("")}
    <button type="button" data-x2>×2 Double them all</button><button type="button" data-rs>Reset</button></div>
    <div class="u7x-side" style="grid-template-columns:minmax(0,1fr) 170px"><div class="u6x-pic"><div data-p></div><div data-g></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Total</b><span data-tt></span></div><div class="u6pw"><b>Walk</b><span data-w></span></div><div class="u6pp"><b>Walk's share</b><span data-s></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  let doubled = false;
  function draw() {
    const T = SUM(v.f);
    TRV.forEach((_, i) => (q(`[data-n="${i}"]`).textContent = v.f[i]));
    q("[data-p]").innerHTML = T ? graph(PIE(TRV, v.f, { show: "frac", legend: false }), 330) : "";
    q("[data-g]").innerHTML = graph(BC(TRV, v.f, { xt: "Travel", yt: "Frequency", ystep: Math.max(...v.f) > 16 ? 4 : 2, colors: [null, null, null, null] }), 330);
    q("[data-tt]").textContent = T; q("[data-w]").textContent = v.f[0];
    q("[data-s]").textContent = T ? `${FRS(v.f[0], T)} = ${+((100 * v.f[0]) / T).toFixed(1)}%` : "–";
    q("[data-why]").innerHTML = doubled ? "Every bar doubled, but the pie chart looks <b>exactly the same</b>: the shares didn't change." : 2 * v.f[0] === T ? "Walk is exactly <b>half</b> the pie: its bar equals all the other bars put together." : "The bar chart shows <b>how many</b>. The pie chart shows <b>what share</b> of the whole.";
  }
  host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { const [i, d] = b.dataset.d.split(":").map(Number); v.f[i] = Math.min(30, Math.max(0, v.f[i] + d)); doubled = false; draw(); }));
  q("[data-x2]").onclick = () => { if (Math.max(...v.f) <= 15) { v.f = v.f.map((x) => 2 * x); doubled = true; draw(); } };
  q("[data-rs]").onclick = () => { v.f = [12, 6, 4, 2]; doubled = false; draw(); };
  draw();
}

// ---------- key words: animated visualisations ----------
const SPT = ["Football", "Netball", "Swimming", "Tennis"];
const KWVIZ = {
  "pie chart": (t) => { const k = Math.floor(t / 1.4) % 3, sets = [[12, 6, 3, 3], [6, 6, 6, 6], [18, 2, 2, 2]]; return { spec: PIE(SPT, sets[k], { show: "frac" }), cap: "The whole circle is <b>everyone</b> asked" }; },
  sector: (t) => { const k = Math.floor(t / 1.2) % 4, f = [12, 6, 3, 3]; return { spec: PIE(SPT, f, { show: "frac", colors: SPT.map((_, i) => (i === k ? "accent2" : "#C9D3EA")) }), cap: `The ${SPT[k].toLowerCase()} sector: <b>${FRS(f[k], 24)}</b> of the whole` }; },
  proportion: (t) => { const k = Math.floor(t / 1.5) % 3, tot = [24, 48, 240][k]; return { spec: PIE(SPT, [12, 6, 3, 3], { show: "frac" }), cap: `Football is 1/2, whether ${tot} or <b>${tot / 2}</b> out of ${tot}` }; },
  "bar chart": (t) => { const k = 1 + (Math.floor(t / 0.7) % 12); return { spec: BC(SPT, [12, 6, 3, 3].map((x) => Math.min(x, k)), { xt: "Sport", ystep: 2, ymax: 12, colors: [null, null, null, null] }), cap: "A bar chart shows <b>how many</b>" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  pies: (t) => { const k = Math.floor(t / 1.8) % 2; return { spec: PIES(["Football", "Netball", "Swimming"], [{ title: "Class A (20)", vals: [10, 5, 5] }, { title: "Class B (60)", vals: [15, 30, 15] }], { show: k ? "val" : "frac" }), step: k ? "numbers" : "fractions", cap: k ? "1/2 of 20 = <b>10</b>, 1/4 of 60 = <b>15</b>" : "The bigger sector is in <b>Class A</b>…" }; },
  versus: (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: k ? BC(SPT, [12, 6, 3, 3], { xt: "Sport", ystep: 2, colors: [null, null, null, null] }) : PIE(SPT, [12, 6, 3, 3], { show: "frac" }), step: k ? "bar" : "pie", cap: k ? "Bar: <b>how many</b>" : "Pie: <b>what share</b>" }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const item = () => pick(["pizza", "tennis", "the bus", "blue", "tea", "cats"]);
    const SETS = [[["Football", "Netball", "Swimming"], [2, 1, 1], 4], [["Walk", "Bus", "Car", "Bike"], [4, 2, 1, 1], 8], [["Tea", "Coffee", "Juice"], [2, 3, 1], 6], [["Red", "Blue", "Green"], [1, 1, 2], 4], [["Cat", "Dog", "Fish"], [2, 2, 1], 5]];
    const G = {
      "0-green-0": () => { const d = pick([2, 4, 5, 10]), T = d * int(2, 9), it = item(); return { q: `A pie chart shows ${T} people. ${FWD[d]} chose ${it}. How many chose ${it}?`, a: `${T / d}`, parts: [{ t: "num", v: T / d, label: "People" }] }; },
      "0-green-1": () => { const n = pick([2, 4, 5, 8, 10, 20]); return { q: `A pie chart is split into ${n} equal sectors. What percentage of the whole is one sector?`, a: `${100 / n}%`, parts: [{ t: "num", v: 100 / n, label: "Percentage" }] }; },
      "0-green-2": () => { const [cats, w, d] = pick(SETS), T = d * int(3, 10), f = w.map((x) => (x * T) / d), k = int(0, cats.length - 1); return { q: `Look at the pie chart. ${T} people were asked. How many chose ${cats[k]}?`, a: `${f[k]}`, parts: [{ t: "num", v: f[k], label: "People" }], graph: PIE(cats, f, { show: "frac" }) }; },
      "0-yellow-0": () => { const d = pick([4, 5, 8, 10]), k = int(3, 9), it = item(); return { q: `The ${it} sector is 1/${d} of a pie chart and stands for ${k} people. How many people were asked altogether?`, a: `${d * k}`, parts: [{ t: "num", v: d * k, label: "Total" }] }; },
      "0-yellow-1": () => { const [a, b] = pick([[2, 3], [3, 4], [2, 5], [4, 5]]), T = a * b * int(2, 6); return { q: `A pie chart shows ${T} people. Football is 1/${a} and netball is 1/${b}. How many more chose football than netball?`, a: `${T / a - T / b}`, parts: [{ t: "num", v: T / a - T / b, label: "How many more" }] }; },
      "0-yellow-2": () => { let p, T; do { p = pick([10, 20, 30, 40, 60, 70]); T = pick([20, 30, 40, 50, 60]); } while ((T * p) % 100); return { q: `A pie chart shows ${T} people. Swimming is ${p}%. How many chose swimming?`, a: `${(T * p) / 100}`, parts: [{ t: "num", v: (T * p) / 100, label: "People" }] }; },
      "0-red-0": () => { let a, b, TA, TB; do { a = pick([2, 3]); b = pick([4, 5]); TA = a * int(4, 12); TB = b * int(4, 15); } while (TB / b <= TA / a); return { q: `Pie A shows ${TA} people and red is 1/${a}. Pie B shows ${TB} people and red is 1/${b}. How many more chose red in B than in A?`, a: `${TB / b - TA / a}`, parts: [{ t: "num", v: TB / b - TA / a, label: "How many more" }] }; },
      "0-red-1": () => { const [a, b] = pick([[3, 4], [2, 5], [4, 6], [3, 5]]), L = (a * b) / GCDV(a, b), T = L * int(2, 5); return { q: `A pie chart shows ${T} people. Cats are 1/${a}, dogs are 1/${b} and the rest are fish. How many chose fish?`, a: `${T - T / a - T / b}`, parts: [{ t: "num", v: T - T / a - T / b, label: "Fish" }] }; },
      "0-red-2": () => { const [n, d, c] = pick([[3, 8, 4], [3, 10, 5], [3, 4, 2], [2, 5, 5], [5, 6, 3]]), k = int(2, 6); return { q: `The blue sector of a pie chart is ${n}/${d} and stands for ${n * k} people. How many people does a 1/${c} sector stand for?`, a: `${(d * k) / c}`, parts: [{ t: "num", v: (d * k) / c, label: "People" }] }; },
      "1-green-0": () => { const T = pick([10, 20, 25, 50]); let F; do { F = [int(1, T - 2), int(1, T - 2)]; F.push(T - F[0] - F[1]); } while (F[2] < 1); const k = int(0, 2); return { q: `The bars are ${F.join(", ")}. What percentage of a pie chart would the ${F[k]} take?`, a: `${(100 * F[k]) / T}%`, parts: [{ t: "num", v: (100 * F[k]) / T, label: "Percentage" }] }; },
      "1-green-1": () => { const [s, v] = pick([["show exactly how many people chose each sport", 0], ["show what share of a class walks to school", 1], ["show that more than half of people chose pizza", 1], ["show exactly how many cars of each colour went past", 0], ["read off the exact number who chose tennis", 0], ["show what fraction of a budget is spent on food", 1]]); return { q: `You want to ${s}. Which is better: a bar chart or a pie chart?`, a: v ? "Pie chart" : "Bar chart", parts: [{ t: "choice", opts: ["Bar chart", "Pie chart"], v, label: "Chart" }] }; },
      "1-green-2": () => { const T = pick([20, 25, 50]); let F; do { F = [int(2, T / 2), int(2, T / 2), int(1, T / 3)]; F.push(T - SUM(F)); } while (F[3] < 1); const k = int(0, 3); return { q: `Look at the bar chart. What percentage of a pie chart would ${TRV[k]} take?`, a: `${(100 * F[k]) / T}%`, parts: [{ t: "num", v: (100 * F[k]) / T, label: "Percentage" }], graph: BC(TRV, F, { xt: "Travel", yt: "Frequency", ystep: Math.max(...F) > 16 ? 4 : 2 }) }; },
      "1-yellow-0": () => { const [a, b] = pick([[2, 4], [3, 2], [4, 2], [2, 5], [3, 4]]), L = (a * b) / GCDV(a, b), T = L * int(2, 6), c = T - T / a - T / b; return { q: `A pie chart shows ${T} people: 1/${a} walk, 1/${b} take the bus and the rest come by car. How tall should the car bar be?`, a: `${c}`, parts: [{ t: "num", v: c, label: "Car bar" }] }; },
      "1-yellow-1": () => { let F; do { F = [int(2, 15), int(2, 15), int(2, 15), int(2, 15)]; } while ((100 * F[2]) % SUM(F)); return { q: `The bars are ${F.join(", ")}. What percentage of a pie chart would the ${F[2]} take?`, a: `${(100 * F[2]) / SUM(F)}%`, parts: [{ t: "num", v: (100 * F[2]) / SUM(F), label: "Percentage" }] }; },
      "1-yellow-2": () => { const d = pick([4, 5, 10]), T = d * int(3, 9), A = T / d; let B; do { B = int(Math.max(2, A - 8), A + 8); } while (B === A); return { q: `Pie chart A: 1/${d} of ${T} people chose rugby. Bar chart B: the rugby bar is ${B}. Which shows more people choosing rugby? By how many?`, a: `${A > B ? "A" : "B"}; ${Math.abs(A - B)}`, parts: [{ t: "choice", opts: ["A", "B"], v: A > B ? 0 : 1, label: "More" }, { t: "num", v: Math.abs(A - B), label: "By" }] }; },
      "1-red-0": () => { const a = int(3, 9), d = pick([3, 4, 5]), T = a * d, c = int(2, T - a - 2); return { q: `A bar chart has bars ${a}, x and ${c}. On a pie chart, the ${a} would be 1/${d} of the pie. Find x.`, a: `${T - a - c}`, parts: [{ t: "num", v: T - a - c, label: "x" }] }; },
      "1-red-1": () => { const [fa, fb, m] = pick([["1/3", "1/6", 2], ["1/2", "1/4", 2], ["1/2", "1/6", 3], ["1/4", "1/8", 2], ["3/4", "1/8", 6]]), k = int(3, 9); return { q: `In a pie chart, red is ${fa} and blue is ${fb}. The red bar on the matching bar chart is ${m * k}. How tall is the blue bar?`, a: `${k}`, parts: [{ t: "num", v: k, label: "Blue bar" }] }; },
      "1-red-2": () => { let TA, p, TB, n, dd, A, B; do { TA = pick([20, 25, 30, 40, 50]); p = pick([20, 40, 60]); [n, dd] = pick([[3, 5], [3, 4], [2, 5], [1, 2]]); TB = pick([20, 24, 25, 30, 40]); A = (TA * p) / 100; B = (TB * n) / dd; } while (A % 1 || B % 1 || B <= A); return { q: `Class A has ${TA} students and ${p}% walk. Class B has ${TB} students and ${n}/${dd} walk. How many more walkers are in Class B than Class A?`, a: `${B - A}`, parts: [{ t: "num", v: B - A, label: "How many more" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Divide the total by the bottom of the fraction.", look: [/pie chart shows/] },
    "0-green-1": { how: 0, t: "100% shared into equal parts.", look: [/equal sectors/] },
    "0-green-2": { how: 0, t: "Read the sector's fraction, then find that fraction of the total.", look: [/pie chart/] },
    "0-yellow-0": { how: 1, t: "The whole is all the parts: multiply.", look: [/stands for/] },
    "0-yellow-1": { how: 0, t: "Find each number, then subtract.", look: [/more chose/] },
    "0-yellow-2": { how: 0, t: "10% first, then build up.", look: [/%/] },
    "0-red-0": { how: 2, t: "Find the number in each pie, then subtract.", look: [/Pie A/] },
    "0-red-1": { how: 0, t: "Find cats and dogs, then take them from the total.", look: [/the rest/] },
    "0-red-2": { how: 1, t: "Find 1/8 first, then the total.", look: [/stands for/] },
    "1-green-0": { how: 0, t: "Add the bars, then write the bar out of the total.", look: [/bars are/] },
    "1-green-1": { how: 1, t: "How many? Bar. What share? Pie.", look: [/Which is better/] },
    "1-green-2": { how: 0, t: "Add every bar first.", look: [/bar chart/] },
    "1-yellow-0": { how: 2, t: "Find the walk and bus numbers, then the rest.", look: [/the rest/] },
    "1-yellow-1": { how: 0, t: "Total first, then out of the total.", look: [/bars are/] },
    "1-yellow-2": { how: 2, t: "Turn the pie fraction into a number first.", look: [/rugby/] },
    "1-red-0": { how: 0, t: "If 8 is a quarter, what is the total?", look: [/would be/] },
    "1-red-1": { how: 2, t: "How many times bigger is red's share than blue's?", look: [/red is/] },
    "1-red-2": { how: 2, t: "Find each class's walkers as a number.", look: [/walk/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Pie chart generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: a sector. Medium: the total. Hard: compare two pie charts.",
  make(level) {
    const R = U9.R, P = U9.pick;
    if (level === "easy") { const d = P([2, 4, 5, 10]), T = d * R(3, 12); return { q: `A pie chart shows ${T} people. A sector is 1/${d} of the pie. How many people does it stand for?`, ans: T / d, work: `${T} ÷ ${d} = ${T / d}.` }; }
    if (level === "medium") { const d = P([3, 4, 5, 8]), k = R(3, 12); return { q: `A 1/${d} sector of a pie chart stands for ${k} people. How many people were asked altogether?`, ans: d * k, work: `${k} × ${d} = ${d * k}.` }; }
    let a, b, TA, TB; do { a = P([2, 3, 4]); b = P([4, 5, 8]); TA = a * R(3, 10); TB = b * R(3, 12); } while (TB / b === TA / a);
    const d = Math.abs(TB / b - TA / a); return { q: `Pie A: 1/${a} of ${TA} people chose red. Pie B: 1/${b} of ${TB} people chose red. What is the difference between the numbers who chose red?`, ans: d, work: `A: ${TA / a}. B: ${TB / b}. Difference ${d}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice charts", sub: "Chart 1 shows how 40 students in Class A travel to school. Chart 2 shows the 30 students in Class B.", items: [
  { label: "Chart 1: Class A (40)", spec: PIE(TRV, [20, 10, 5, 5], { show: "frac" }) },
  { label: "Chart 2: Class B (30)", spec: BC(TRV, [12, 9, 6, 3], { xt: "Travel", yt: "Frequency", ystep: 2 }) }] };

// ---------- Build it up: compare two pie charts ----------
const BUILDUP = (() => {
  const R = U9.R, P = U9.pick;
  const mix = () => { let a, b, TA, TB; do { a = P([2, 3]); b = P([4, 5]); TA = a * R(4, 10); TB = b * R(4, 14); } while (TB / b <= TA / a); return { a, b, TA, TB, A: TA / a, B: TB / b }; };
  const pic = (M) => PIES(["Football", "Other"], [{ title: `Class A (${M.TA})`, vals: [M.A, M.TA - M.A] }, { title: `Class B (${M.TB})`, vals: [M.B, M.TB - M.B] }], { show: "frac" });
  const q = (M) => `How many more students chose football in Class B than in Class A?`;
  const s1 = (M) => ({ kind: "num", ans: M.A, label: "Class A: football", why: () => `1/${M.a} of ${M.TA} = ${M.TA} ÷ ${M.a}`, hint: "divide by the bottom" });
  const s2 = (M) => ({ kind: "num", ans: M.B, label: "Class B: football", why: () => `1/${M.b} of ${M.TB} = ${M.TB} ÷ ${M.b}`, hint: "divide by the bottom" });
  const s3 = (M) => ({ kind: "num", ans: M.B - M.A, label: "How many more in B", why: () => `${M.B} − ${M.A}`, hint: "subtract" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Class A", "New: a fraction of the total.", (M) => [s1(M)]),
    card("Class B", "New: the second pie chart.", (M) => [s1(M), s2(M)]),
    card("Compare", "New: compare the numbers, not the sectors.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "Class A =", ans: M.A, why: () => "A fraction of the total.", hint: "divide" },
        { kind: "num", pre: "Class B =", ans: M.B, why: () => "A fraction of the total.", hint: "divide" },
        { kind: "num", pre: "difference =", ans: M.B - M.A, why: () => "Subtract.", hint: "B − A" }] }] }; } },
  ];
  return { 0: { title: "comparing two pie charts", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
