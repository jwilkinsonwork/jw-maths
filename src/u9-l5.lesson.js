// U9-L5 The mean: lesson-specific interactive code
const SUM = (a) => a.reduce((x, y) => x + y, 0);
const LAB5 = (n) => Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i));
const TW = (vals, o = {}) => BC(LAB5(vals.length), vals, { xt: "Tower", yt: "Cubes", ystep: 1, cubes: true, ...o });

// ---------- explorer: the levelling machine ----------
function mountExplorer(host) {
  const v = { f: [3, 7, 5, 1], level: false };
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><span data-ctl style="display:contents"></span>
    <button type="button" data-add>+ tower</button><button type="button" data-rm>− tower</button><button type="button" data-lv>⚖ Level them</button></div>
    <div class="u7x-side" style="grid-template-columns:minmax(0,1fr) 170px"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Total</b><span data-tt></span></div><div class="u6pw"><b>How many</b><span data-n></span></div><div class="u6pp"><b>Mean</b><span data-m></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function ctl() {
    q("[data-ctl]").innerHTML = v.f.map((x, i) => `<div class="u6x-ctl"><b style="min-width:auto">${LAB5(6)[i]}</b><button type="button" data-d="${i}:-1" aria-label="less">−</button><span>${x}</span><button type="button" data-d="${i}:1" aria-label="more">+</button></div>`).join("");
    host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { const [i, d] = b.dataset.d.split(":").map(Number); v.f[i] = Math.min(10, Math.max(0, v.f[i] + d)); v.level = false; ctl(); draw(); }));
  }
  function draw() {
    const T = SUM(v.f), n = v.f.length, m = T / n, mt = +m.toFixed(2);
    const vals = v.level ? v.f.map(() => mt) : v.f;
    q("[data-g]").innerHTML = graph(TW(vals, { ymax: 10, aspect: 2.1, line: { y: mt, t: "mean" }, cubes: !v.level || Number.isInteger(m) }), 560);
    q("[data-tt]").textContent = T; q("[data-n]").textContent = n; q("[data-m]").textContent = `${T} ÷ ${n} = ${mt}`;
    q("[data-why]").innerHTML = v.level ? (Number.isInteger(m) ? `Levelled: every tower is <b>${m}</b> and the total is still <b>${T}</b>.` : `Levelled: every tower is <b>${mt}</b>. The cubes would have to be cut up, so the mean is not a whole number.`) : v.f.includes(0) ? "A tower of 0 still counts: it shares the cubes and pulls the mean down." : "The dashed line is the mean: the level every tower would reach if you shared the cubes equally.";
  }
  q("[data-add]").onclick = () => { if (v.f.length < 6) { v.f.push(0); v.level = false; ctl(); draw(); } };
  q("[data-rm]").onclick = () => { if (v.f.length > 2) { v.f.pop(); v.level = false; ctl(); draw(); } };
  q("[data-lv]").onclick = () => { v.level = !v.level; draw(); };
  ctl(); draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  mean: (t) => { const k = Math.min(1, (t % 4) / 2.5), A = [3, 7, 5, 1], vals = A.map((x) => +(x + (4 - x) * k).toFixed(2)); return { spec: TW(vals, { ymax: 8, line: { y: 4, t: "mean" }, cubes: k === 0 || k === 1 }), cap: "Share the cubes equally: the mean is <b>4</b>" }; },
  average: (t) => ({ spec: TW([3, 7, 5, 1], { ymax: 8, line: { y: 4, t: "mean" } }), cap: "An average is one value that <b>represents</b> the whole set" }),
  data: (t) => { const k = Math.floor(t / 0.8) % 5; return { spec: TW([3, 7, 5, 1].slice(0, Math.max(1, k)), { ymax: 8 }), cap: "Each tower is one piece of <b>data</b>" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  share: (t) => { const k = Math.min(1, (t % 4) / 2.5), A = [3, 7, 5, 1], vals = A.map((x) => +(x + (4 - x) * k).toFixed(2)); return { spec: TW(vals, { ymax: 8, line: { y: 4, t: "mean" }, cubes: k === 0 || k === 1 }), step: k === 1 ? "levelled" : "levelling", cap: "16 cubes ÷ 4 towers = <b>4</b>" }; },
  missing: (t) => { const k = Math.floor(t / 1.8) % 2; return { spec: TW([5, 8, 3, k ? 8 : "?"], { ymax: 9, hide: k ? [] : [3], line: { y: 6, t: "mean" } }), step: k ? "found" : "missing", cap: k ? "6 × 4 = 24, and 24 − 16 = <b>8</b>" : "Mean 6, four towers: the total is <b>24</b>" }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const list = (n, m, lo, hi) => { let L; do { L = Array.from({ length: n - 1 }, () => int(lo, hi)); L.push(n * m - SUM(L)); } while (L[n - 1] < lo || L[n - 1] > hi); return L; };
    const N = (x) => ({ t: "num", v: x, label: "Mean" });
    const G = {
      "0-green-0": () => { const m = int(3, 12), L = list(3, m, 1, 20); return { q: `Find the mean of ${L.join(", ")}.`, a: `${m}`, parts: [N(m)] }; },
      "0-green-1": () => { const m = int(3, 12), L = list(4, m, 1, 20); return { q: `Find the mean of ${L.join(", ")}.`, a: `${m}`, parts: [N(m)] }; },
      "0-green-2": () => { const n = int(3, 5), m = int(2, 6), L = list(n, m, 0, 10); return { q: `Look at the ${n} towers. If you level them out, how tall is each tower?`, a: `${m}`, parts: [{ t: "num", v: m, label: "Height" }], graph: TW(L) }; },
      "0-yellow-0": () => { const n = int(3, 5), m = int(4, 12), L = list(n, m, 2, 20); return { q: `${n} friends pay ${L.map((x) => "£" + x).join(", ")} for a meal. If they split the bill equally, how much would each pay?`, a: `£${m}`, parts: [{ t: "num", v: m, label: "Each pays (£)" }] }; },
      "0-yellow-1": () => { const n = int(4, 6), m = int(1, 4); let L; do { L = list(n, m, 0, 9); } while (!L.includes(0)); return { q: `A player scores ${L.join(", ")} goals in ${n} matches. What is the mean number of goals?`, a: `${m}`, parts: [N(m)] }; },
      "0-yellow-2": () => { const m = int(12, 30), L = list(5, m, 8, 40); return { q: `Find the mean of ${L.join(", ")}.`, a: `${m}`, parts: [N(m)] }; },
      "0-red-0": () => { const m = int(4, 7), L = list(4, m, 1, 10); if (Math.max(...L) === m) return G["0-red-0"](); const top = Math.max(...L); return { q: `Ali has towers of ${L.join(", ")} cubes. He levels them out. How many cubes must move off the ${top} tower?`, a: `${top - m}`, parts: [{ t: "num", v: top - m, label: "Cubes" }] }; },
      "0-red-1": () => { let a, b, p, q; do { a = int(2, 4); b = int(2, 4); p = int(4, 12); q = int(4, 15); } while ((a * p + b * q) % (a + b) || p === q); const m = (a * p + b * q) / (a + b); return { q: `${a} bags each hold ${p} sweets and ${b} bags each hold ${q} sweets. The sweets are shared equally between the ${a + b} bags. How many are in each bag?`, a: `${m}`, parts: [{ t: "num", v: m, label: "Each bag" }] }; },
      "0-red-2": () => { const m = int(5, 30), k = int(2, 9), op = pick(["increased by", "doubled"]), ans = op === "doubled" ? 2 * m : m + k; return { q: `The mean of three numbers is ${m}. Each number is ${op === "doubled" ? "doubled" : `increased by ${k}`}. What is the new mean?`, a: `${ans}`, parts: [N(ans)] }; },
      "1-green-0": () => { const n = int(3, 8), m = int(3, 12); return { q: `The mean of ${n} numbers is ${m}. What is their total?`, a: `${n * m}`, parts: [{ t: "num", v: n * m, label: "Total" }] }; },
      "1-green-1": () => { const m = int(4, 12), L = list(3, m, 1, 20); return { q: `The mean of three numbers is ${m}. Two of them are ${L[0]} and ${L[1]}. What is the third?`, a: `${L[2]}`, parts: [{ t: "num", v: L[2], label: "Third" }] }; },
      "1-green-2": () => { const n = int(3, 5), m = int(3, 6), L = list(n, m, 1, 10), k = int(0, n - 1), ans = L[k]; L[k] = "?"; return { q: `Look at the towers. Their mean height is ${m}. How tall is the missing tower?`, a: `${ans}`, parts: [{ t: "num", v: ans, label: "Height" }], graph: TW(L, { hide: [k], line: { y: m, t: "mean" } }) }; },
      "1-yellow-0": () => { const who = pick(["Ella", "Sam", "Ravi", "Zoe"]), m = int(10, 18), L = list(4, m, 5, 25); return { q: `${who}'s mean score over 4 tests is ${m}. Three scores are ${L.slice(0, 3).join(", ")}. What was the fourth?`, a: `${L[3]}`, parts: [{ t: "num", v: L[3], label: "Fourth" }] }; },
      "1-yellow-1": () => { const m = 5 * int(24, 36), L = list(5, m, m - 30, m + 30); return { q: `The mean height of 5 sunflowers is ${m} cm. Four are ${L.slice(0, 4).join(", ")} cm. How tall is the fifth?`, a: `${L[4]} cm`, parts: [{ t: "num", v: L[4], label: "Height (cm)" }] }; },
      "1-yellow-2": () => { const n = int(4, 6), m = int(6, 14); let e; do { e = int(2, 12); } while (e === m || n * m - (n - 1) * e <= 0); return { q: `The mean of ${n} numbers is ${m}. ${n - 1} of them are ${e}. What is the last one?`, a: `${n * m - (n - 1) * e}`, parts: [{ t: "num", v: n * m - (n - 1) * e, label: "Last" }] }; },
      "1-red-0": () => { let a, b, m, x; do { a = int(1, 15); b = int(1, 15); m = int(4, 10); x = (4 * m - a - b) / 2; } while (x % 1 || x < 1 || x === m); return { q: `The mean of ${a}, ${b}, x and x is ${m}. Find x.`, a: `${x}`, parts: [{ t: "num", v: x, label: "x" }] }; },
      "1-red-1": () => { let a, b, m, x; do { a = int(1, 15); b = int(1, 15); m = int(5, 12); x = (4 * m - a - b) / 3; } while (x % 1 || x < 1); return { q: `The mean of ${a}, ${b}, x and 2x is ${m}. Find x.`, a: `${x}`, parts: [{ t: "num", v: x, label: "x" }] }; },
      "1-red-2": () => { const n = int(4, 6), M = int(8, 15); let m; do { m = int(M - 5, M + 5); } while (m === M || n * M - (n - 1) * m <= 0); return { q: `The mean of ${n} numbers is ${M}. ${n - 1} of them have a mean of ${m}. What is the last number?`, a: `${n * M - (n - 1) * m}`, parts: [{ t: "num", v: n * M - (n - 1) * m, label: "Last" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Add them, then divide by 3.", look: [/mean of/] },
    "0-green-1": { how: 0, t: "Add them, then divide by 4.", look: [/mean of/] },
    "0-green-2": { how: 0, t: "Count all the cubes, then share between the towers.", look: [/towers/] },
    "0-yellow-0": { how: 1, t: "Total bill ÷ number of friends.", look: [/split/] },
    "0-yellow-1": { how: 2, t: "Zeros still count as matches.", look: [/goals/] },
    "0-yellow-2": { how: 0, t: "Add carefully, then divide by 5.", look: [/mean of/] },
    "0-red-0": { how: 0, t: "Find the level first.", look: [/levels/] },
    "0-red-1": { how: 1, t: "Find the total number of sweets first.", look: [/bags/] },
    "0-red-2": { how: 0, t: "Try it with three numbers you choose.", look: [/Each number/] },
    "1-green-0": { how: 0, t: "Mean × how many.", look: [/total/] },
    "1-green-1": { how: 0, t: "Total first: mean × 3.", look: [/third/] },
    "1-green-2": { how: 0, t: "Total cubes = mean × towers.", look: [/towers/] },
    "1-yellow-0": { how: 1, t: "Total = mean × 4.", look: [/tests/] },
    "1-yellow-1": { how: 1, t: "Total = mean × 5.", look: [/sunflowers/] },
    "1-yellow-2": { how: 0, t: "Total, minus the equal ones.", look: [/of them are/] },
    "1-red-0": { how: 2, t: "Total minus the known values, shared between the x's.", look: [/x and x/] },
    "1-red-1": { how: 2, t: "x and 2x make 3x.", look: [/2x/] },
    "1-red-2": { how: 0, t: "Find both totals.", look: [/have a mean/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Mean generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: find the mean. Medium: a missing value. Hard: a mean of a mean.",
  make(level) {
    const R = U9.R, mk = (n, m) => { let L; do { L = Array.from({ length: n - 1 }, () => R(1, 20)); L.push(n * m - SUM(L)); } while (L[n - 1] < 1 || L[n - 1] > 25); return L; };
    if (level === "easy") { const m = R(3, 12), L = mk(R(3, 5), m); return { q: `Find the mean of ${L.join(", ")}.`, ans: m, work: `${SUM(L)} ÷ ${L.length} = ${m}.` }; }
    if (level === "medium") { const m = R(4, 12), L = mk(R(3, 5), m), x = L.pop(); return { q: `The mean of ${L.join(", ")} and one more number is ${m}. Find the missing number.`, ans: x, work: `${m} × ${L.length + 1} = ${m * (L.length + 1)}. ${m * (L.length + 1)} − ${SUM(L)} = ${x}.` }; }
    const n = R(4, 6), M = R(8, 15); let m; do { m = R(M - 4, M + 4); } while (m === M); return { q: `The mean of ${n} numbers is ${M}. ${n - 1} of them have a mean of ${m}. What is the last number?`, ans: n * M - (n - 1) * m, work: `${n} × ${M} = ${n * M}. ${n - 1} × ${m} = ${(n - 1) * m}. ${n * M} − ${(n - 1) * m} = ${n * M - (n - 1) * m}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice chart and table", sub: "Chart 1 shows a player's goals in 6 matches. Table 2 shows five test scores with a mean of 12.", items: [
  { label: "Chart 1", spec: BC(["1", "2", "3", "4", "5", "6"], [2, 0, 3, 1, 4, 2], { xt: "Match", yt: "Goals", ystep: 1, cubes: true }) },
  { label: "Table 2", spec: TBL(["Student", "Score"], [["Ali", 14], ["Ben", 9], ["Cat", "?"], ["Dan", 12], ["Eve", 10]]) }] };

// ---------- Build it up: a missing value ----------
const BUILDUP = (() => {
  const R = U9.R;
  const mix = () => { const n = R(3, 5), m = R(4, 8); let L; do { L = Array.from({ length: n - 1 }, () => R(1, 10)); L.push(n * m - SUM(L)); } while (L[n - 1] < 1 || L[n - 1] > 10); return { n, m, L, K: L.slice(0, n - 1) }; };
  const pic = (M) => TW([...M.K, "?"], { hide: [M.n - 1], line: { y: M.m, t: "mean" } });
  const q = (M) => `The mean height of these ${M.n} towers is ${M.m}. How tall is the missing tower?`;
  const s1 = (M) => ({ kind: "num", ans: M.n * M.m, label: "Total cubes", why: () => `${M.m} × ${M.n}`, hint: "mean × how many" });
  const s2 = (M) => ({ kind: "num", ans: SUM(M.K), label: "Cubes you can see", why: () => M.K.join(" + "), hint: "add" });
  const s3 = (M) => ({ kind: "num", ans: M.L[M.n - 1], label: "Missing tower", why: () => `${M.n * M.m} − ${SUM(M.K)}`, hint: "subtract" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("The total", "New: mean × how many.", (M) => [s1(M)]),
    card("What you know", "New: add the towers you can see.", (M) => [s1(M), s2(M)]),
    card("The missing tower", "New: subtract.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "total =", ans: M.n * M.m, why: () => "Mean × how many.", hint: "multiply" },
        { kind: "num", pre: "known =", ans: SUM(M.K), why: () => "Add.", hint: "add" },
        { kind: "num", pre: "missing =", ans: M.L[M.n - 1], why: () => "Subtract.", hint: "total minus known" }] }] }; } },
  ];
  return { 1: { title: "a missing value", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
