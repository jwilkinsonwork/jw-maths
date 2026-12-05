// U9-L6 Using the mean: lesson-specific interactive code
const SUM = (a) => a.reduce((x, y) => x + y, 0);
const LAB6 = (n) => Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i));
const TW6 = (vals, o = {}) => BC(LAB6(vals.length), vals, { xt: "Tower", yt: "Cubes", ystep: 1, cubes: true, ...o });
const BCOL = ["accent1", "accent3", "accent2", "accent4"];
const SEG = (w, t, c) => ({ w, t: String(t), c });
const BMM = (rows, o = {}) => BMOD(rows, o);
const MROW = (m, n, lab = "Mean") => [lab, Array.from({ length: n }, () => SEG(m, m, "accent3"))];

// ---------- explorer: same mean, different data ----------
function mountExplorer(host) {
  const v = { f: [3, 7, 5, 1, 4] };
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><span data-ctl style="display:contents"></span>
    <button type="button" data-sh>🔀 Shuffle (same total)</button><button type="button" data-add>+ tower</button><button type="button" data-rm>− tower</button></div>
    <div class="u7x-side" style="grid-template-columns:minmax(0,1fr) 170px"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Total</b><span data-tt></span></div><div class="u6pw"><b>How many</b><span data-n></span></div><div class="u6pp"><b>Mean</b><span data-m></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  let shuffled = 0;
  function ctl() {
    q("[data-ctl]").innerHTML = v.f.map((x, i) => `<div class="u6x-ctl"><b style="min-width:auto">${LAB6(6)[i]}</b><button type="button" data-d="${i}:-1" aria-label="less">−</button><span>${x}</span><button type="button" data-d="${i}:1" aria-label="more">+</button></div>`).join("");
    host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { const [i, d] = b.dataset.d.split(":").map(Number); v.f[i] = Math.min(10, Math.max(0, v.f[i] + d)); shuffled = 0; ctl(); draw(); }));
  }
  function draw() {
    const T = SUM(v.f), n = v.f.length, m = +(T / n).toFixed(2);
    q("[data-g]").innerHTML = graph(TW6(v.f, { ymax: 10, aspect: 2.1, line: { y: m, t: "mean" } }), 560);
    q("[data-tt]").textContent = T; q("[data-n]").textContent = n; q("[data-m]").textContent = m;
    q("[data-why]").innerHTML = shuffled ? `Shuffled ${shuffled} time${shuffled > 1 ? "s" : ""}: different towers, same total <b>${T}</b>, same mean <b>${m}</b>. The mean can't tell you which set it came from.` : Number.isInteger(T / n) ? "Press Shuffle: the cubes move, but the mean stays the same." : `The mean is <b>${m}</b>: not a whole number, even though every tower is.`;
  }
  q("[data-sh]").onclick = () => { const n = v.f.length, T = SUM(v.f); let f; do { f = Array(n).fill(0); for (let k = 0; k < T; k++) { let i; do { i = Math.floor(Math.random() * n); } while (f[i] >= 10); f[i]++; } } while (f.join() === v.f.join() && T > 0 && T < 10 * n); v.f = f; shuffled++; ctl(); draw(); };
  q("[data-add]").onclick = () => { if (v.f.length < 6) { v.f.push(0); shuffled = 0; ctl(); draw(); } };
  q("[data-rm]").onclick = () => { if (v.f.length > 2) { v.f.pop(); shuffled = 0; ctl(); draw(); } };
  ctl(); draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  mean: (t) => { const S = [[3, 7, 5, 1], [4, 4, 4, 4], [0, 8, 2, 6]], k = Math.floor(t / 1.6) % 3; return { spec: TW6(S[k], { ymax: 8, line: { y: 4, t: "mean" } }), cap: `${S[k].join(", ")}: mean <b>4</b> every time` }; },
  "bar model": (t) => { const k = 1 + (Math.floor(t / 0.8) % 4); return { spec: BMM([MROW(6, k)], { brace: `${k} × 6 = ${6 * k}` }), cap: "Equal boxes: each is the <b>mean</b>" }; },
  average: (t) => ({ spec: TW6([1, 2, 2, 3, 4], { ymax: 5, line: { y: 2.4, t: "mean" } }), cap: "An average can be <b>2.4</b> children" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  totals: (t) => { const k = 1 + (Math.floor(t / 0.7) % 4); return { spec: BMM([MROW(6, k, "Bags (kg)")], { brace: k === 4 ? "total = 24 kg" : `${6 * k} so far` }), step: `${k} of 4`, cap: "Mean 6 kg, 4 bags: <b>6 × 4 = 24 kg</b>" }; },
  limits: (t) => { const S = [[10, 10, 10], [0, 0, 30], [5, 10, 15]], k = Math.floor(t / 1.7) % 3; return { spec: TW6(S[k], { xt: "Game", yt: "Points", ystep: 5, cubes: false, ymax: 30, line: { y: 10, t: "mean" } }), step: S[k].join(", "), cap: "Same mean of <b>10</b>: very different data" }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const N = (v, label = "Mean") => ({ t: "num", v, label });
    const dec = (n, den) => { let L, t; do { L = Array.from({ length: n }, () => int(0, 6)); t = SUM(L); } while (Number.isInteger(t / n) || !Number.isInteger((t * den) / n)); return L; };
    const G = {
      "0-green-0": () => { const [w, u] = pick([["weight of", "kg"], ["length of", "cm"], ["mass of", "g"]]), it = pick(["bags", "parcels", "ribbons", "boxes"]), n = int(3, 8), m = int(3, 12); return { q: `The mean ${w} ${n} ${it} is ${m} ${u}. What is the total?`, a: `${n * m} ${u}`, parts: [N(n * m, `Total (${u})`)] }; },
      "0-green-1": () => { const it = pick(["pens", "books", "drinks", "tickets"]), n = int(3, 9), m = int(2, 9); return { q: `The mean cost of ${n} ${it} is £${m}. How much do they cost altogether?`, a: `£${n * m}`, parts: [N(n * m, "Total (£)")] }; },
      "0-green-2": () => { const n = int(3, 6), m = int(3, 9); return { q: `Look at the bar model. The mean of the ${n} values is ${m}. What is the total?`, a: `${n * m}`, parts: [N(n * m, "Total")], graph: BMM([MROW(m, n)], { brace: "total = ?" }) }; },
      "0-yellow-0": () => { let a, b, ma, mb; do { a = int(3, 6); b = int(3, 6); ma = int(10, 18); mb = int(10, 18); } while (a === b || a * ma <= b * mb || ma >= mb); return { q: `Team A: ${a} players with a mean of ${ma} points. Team B: ${b} players with a mean of ${mb} points. How many more points did Team A score altogether?`, a: `${a * ma - b * mb}`, parts: [N(a * ma - b * mb, "How many more")] }; },
      "0-yellow-1": () => { const n = int(5, 6), m = int(6, 12), K = Array.from({ length: n - 2 }, () => int(2, 15)); if (n * m - SUM(K) < 2) return G["0-yellow-1"](); return { q: `The mean of ${n} numbers is ${m}. ${n - 2 === 3 ? "Three" : "Four"} of them are ${K.join(", ")}. What do the other two add up to?`, a: `${n * m - SUM(K)}`, parts: [N(n * m - SUM(K), "The other two")] }; },
      "0-yellow-2": () => { const a = int(2, 5), b = int(2, 5), ma = 5 * int(28, 34), mb = 5 * int(26, 32); return { q: `${a} boys have a mean height of ${ma} cm and ${b} girls have a mean height of ${mb} cm. What is the total height of all ${a + b}?`, a: `${a * ma + b * mb} cm`, parts: [N(a * ma + b * mb, "Total (cm)")] }; },
      "0-red-0": () => { let n, m; do { n = int(4, 6); m = int(8, 15); } while ((n * m) % (n - 1)); const g = int(m + 1, 3 * m); return { q: `${n} friends have a mean of £${m} each. One friend gives all of her £${g} to the others. What is the mean amount of the other ${n - 1} now?`, a: `£${(n * m) / (n - 1)}`, parts: [N((n * m) / (n - 1), "Mean (£)")] }; },
      "0-red-1": () => { let a, b, M, m, x; do { a = 3; b = 2; M = int(10, 18); m = int(8, 16); x = (5 * M - 3 * m) / 2; } while (x % 1 || x <= 0 || m === M); return { q: `Ella's mean over 5 tests is ${M}. Her mean over the first 3 tests is ${m}. What is her mean over the last 2 tests?`, a: `${x}`, parts: [N(x)] }; },
      "0-red-2": () => { let T, n, k, m, x; do { n = pick([6, 8, 10]); k = int(3, n - 2); T = 10 * int(6, 15); m = int(6, 14); x = (T - k * m) / (n - k); } while (x % 1 || x <= 0); return { q: `Sam needs a total of ${T} points over ${n} rounds. After ${k} rounds his mean is ${m}. What mean does he need over the last ${n - k} rounds?`, a: `${x}`, parts: [N(x)] }; },
      "1-green-0": () => { const L = dec(4, 4); return { q: `Find the mean of ${L.join(", ")}.`, a: `${SUM(L) / 4}`, parts: [N(SUM(L) / 4)] }; },
      "1-green-1": () => { const L = dec(5, 5); return { q: `A player scores ${L.join(", ")} goals in five matches. What is the mean?`, a: `${SUM(L) / 5}`, parts: [N(SUM(L) / 5)] }; },
      "1-green-2": () => { const n = pick([4, 5]), L = dec(n, n); return { q: `Look at the bar chart of ${n} people's pets. What is the mean number of pets?`, a: `${SUM(L) / n}`, parts: [N(SUM(L) / n)], graph: BC(LAB6(n), L, { xt: "Person", yt: "Pets", ystep: 1, cubes: true }) }; },
      "1-yellow-0": () => { const m = int(4, 9), k = int(0, 2); const sets = [0, 1, 2].map((i) => { if (i === k) return [m - 2, m, m + 2]; const s = [m - 1, m, m + 2 + int(0, 1)]; return s; }); return { q: `Three numbers have a mean of ${m}. Which set could it be? ${sets.map((s, i) => `${"ABC"[i]}: ${s.join(", ")}.`).join(" ")}`, a: "ABC"[k], parts: [{ t: "choice", opts: ["A", "B", "C"], v: k, label: "Set" }] }; },
      "1-yellow-1": () => { const m = int(5, 12), n = 4, A = Array(n).fill(m); let B; do { B = [int(0, 2 * m), int(0, 2 * m), int(0, 2 * m)]; B.push(n * m - SUM(B)); } while (B[3] < 0 || B[3] > 3 * m); return { q: `Player A scores ${A.join(", ")}. Player B scores ${B.join(", ")}. Both have the same mean. What is it?`, a: `${m}`, parts: [N(m)] }; },
      "1-yellow-2": () => { const n = pick([4, 5, 8, 10]); let m; do { m = int(11, 39) / 10; } while (!Number.isInteger(+(m * n).toFixed(6))); return { q: `${n} families have a mean of ${m} children. How many children are there altogether?`, a: `${+(m * n).toFixed(6)}`, parts: [N(+(m * n).toFixed(6), "Children")] }; },
      "1-red-0": () => { const m = int(4, 9); return { q: `Three different positive whole numbers have a mean of ${m}. What is the biggest any of them could be?`, a: `${3 * m - 3}`, parts: [N(3 * m - 3, "Biggest")] }; },
      "1-red-1": () => { const n = pick([4, 5, 8]); let m; do { m = int(11, 49) / 10; } while (!Number.isInteger(+(m * n).toFixed(6)) || Number.isInteger(m)); return { q: `The mean of ${n} whole numbers is ${m}. What is their total?`, a: `${+(m * n).toFixed(6)}`, parts: [N(+(m * n).toFixed(6), "Total")] }; },
      "1-red-2": () => { let m, K, x; do { m = int(31, 69) / 10; K = [int(1, 9), int(1, 9), int(1, 9), int(1, 9)]; x = +(5 * m - SUM(K)).toFixed(6); } while (x % 1 || x < 1 || Number.isInteger(m)); return { q: `The mean of 5 numbers is ${m}. Four of them are ${K.join(", ")}. What is the fifth?`, a: `${x}`, parts: [N(x, "Fifth")] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Mean × how many.", look: [/mean/] },
    "0-green-1": { how: 0, t: "Mean × how many.", look: [/mean cost/] },
    "0-green-2": { how: 0, t: "Every box is the mean. Add them all.", look: [/bar model/] },
    "0-yellow-0": { how: 1, t: "Find both totals first.", look: [/Team/] },
    "0-yellow-1": { how: 2, t: "Total, minus the ones you know.", look: [/other two/] },
    "0-yellow-2": { how: 1, t: "A total for the boys, a total for the girls.", look: [/boys/] },
    "0-red-0": { how: 1, t: "Does the total change when she gives money away?", look: [/gives/] },
    "0-red-1": { how: 2, t: "Total of 5 tests, minus total of the first 3.", look: [/first 3/] },
    "0-red-2": { how: 2, t: "Points still needed, shared between the rounds left.", look: [/needs/] },
    "1-green-0": { how: 0, t: "Divide, and keep the decimal.", look: [/mean of/] },
    "1-green-1": { how: 0, t: "Zeros count. Keep the decimal.", look: [/goals/] },
    "1-green-2": { how: 0, t: "Add every bar, then divide.", look: [/bar chart/] },
    "1-yellow-0": { how: 1, t: "Each set must total 3 × the mean.", look: [/Which set/] },
    "1-yellow-1": { how: 2, t: "Find A's mean: it's easy.", look: [/Player A/] },
    "1-yellow-2": { how: 1, t: "Total = mean × how many.", look: [/families/] },
    "1-red-0": { how: 1, t: "Make the other two as small as possible.", look: [/different/] },
    "1-red-1": { how: 1, t: "Mean × how many.", look: [/whole numbers/] },
    "1-red-2": { how: 1, t: "Total first: mean × 5.", look: [/fifth/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Mean totals generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: a total. Medium: a decimal mean. Hard: the mean of what's left.",
  make(level) {
    const R = U9.R;
    if (level === "easy") { const n = R(3, 9), m = R(3, 15); return { q: `The mean of ${n} numbers is ${m}. What is their total?`, ans: n * m, work: `${m} × ${n} = ${n * m}.` }; }
    if (level === "medium") { let L; do { L = [R(0, 9), R(0, 9), R(0, 9), R(0, 9)]; } while (Number.isInteger(SUM(L) / 4)); return { q: `Find the mean of ${L.join(", ")}.`, ans: SUM(L) / 4, work: `${SUM(L)} ÷ 4 = ${SUM(L) / 4}.` }; }
    let M, m, x; do { M = R(10, 18); m = R(8, 16); x = (5 * M - 3 * m) / 2; } while (x % 1 || x <= 0); return { q: `The mean of 5 numbers is ${M}. The mean of the first 3 is ${m}. What is the mean of the last 2?`, ans: x, work: `${5 * M} − ${3 * m} = ${5 * M - 3 * m}. ÷ 2 = ${x}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice bar model and table", sub: "Chart 1: five bags with a mean of 6 kg. Table 2: two groups' test scores.", items: [
  { label: "Chart 1", spec: BMM([MROW(6, 5, "Mean (kg)"), ["Bags (kg)", [4, 9, 5, 7, 5].map((x, i) => SEG(x, i === 4 ? "?" : x, BCOL[i % 4]))]], { brace: "total = ?" }) },
  { label: "Table 2", spec: TBL(["Group", "People", "Mean score"], [["Red", 4, 12.5], ["Blue", 6, 11]]) }] };

// ---------- Build it up: compare two totals ----------
const BUILDUP = (() => {
  const R = U9.R;
  const mix = () => { let a, b, ma, mb; do { a = R(3, 6); b = R(3, 6); ma = R(10, 18); mb = R(10, 18); } while (a === b || ma === mb || a * ma === b * mb); return { a, b, ma, mb, A: a * ma, B: b * mb }; };
  const pic = (M) => BMM([MROW(M.ma, M.a, "Team A"), MROW(M.mb, M.b, "Team B")]);
  const q = (M) => `Team A has ${M.a} players with a mean of ${M.ma} points. Team B has ${M.b} players with a mean of ${M.mb}. What is the difference between their totals?`;
  const s1 = (M) => ({ kind: "num", ans: M.A, label: "Team A total", why: () => `${M.ma} × ${M.a}`, hint: "mean × how many" });
  const s2 = (M) => ({ kind: "num", ans: M.B, label: "Team B total", why: () => `${M.mb} × ${M.b}`, hint: "mean × how many" });
  const s3 = (M) => ({ kind: "num", ans: Math.abs(M.A - M.B), label: "Difference", why: () => `${Math.max(M.A, M.B)} − ${Math.min(M.A, M.B)}`, hint: "subtract" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Team A", "New: mean × how many.", (M) => [s1(M)]),
    card("Team B", "New: the second total.", (M) => [s1(M), s2(M)]),
    card("Compare", "New: compare totals, not means.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "Team A =", ans: M.A, why: () => "Mean × how many.", hint: "multiply" },
        { kind: "num", pre: "Team B =", ans: M.B, why: () => "Mean × how many.", hint: "multiply" },
        { kind: "num", pre: "difference =", ans: Math.abs(M.A - M.B), why: () => "Subtract.", hint: "bigger − smaller" }] }] }; } },
  ];
  return { 0: { title: "comparing totals", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
