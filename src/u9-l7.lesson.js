// U9-L7 A changing mean: lesson-specific interactive code
const SUM = (a) => a.reduce((x, y) => x + y, 0);
const LAB7 = (n) => Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i));
const TW7 = (vals, o = {}) => BC(LAB7(vals.length), vals, { xt: "Tower", yt: "Cubes", ystep: Math.max(...vals.filter((v) => v !== "?")) > 12 ? 2 : 1, cubes: true, ...o });
const NEWC = (n, k) => LAB7(n).map((_, i) => (i >= n - k ? "accent4" : "accent1"));
const RW = (m1, n1, m2, n2, l1 = "Before", l2 = "After", o = {}) => BMOD([[l1, Array.from({ length: n1 }, () => ({ w: m1, t: String(m1), c: "accent3" }))], [l2, Array.from({ length: n2 }, () => ({ w: m2, t: String(m2), c: "accent1" }))]], o);
const R1 = (x) => +x.toFixed(2);

// ---------- explorer: the mean changer ----------
function mountExplorer(host) {
  const v = { f: [4, 6, 5, 5], x: 10, prev: null };
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><div class="u6x-ctl"><b>New value</b><button type="button" data-d="-1" aria-label="less">−</button><span data-x></span><button type="button" data-d="1" aria-label="more">+</button></div>
    <button type="button" data-add>➕ Add it</button><button type="button" data-rm>➖ Remove last</button><button type="button" data-rs>Reset</button></div>
    <div class="u7x-side" style="grid-template-columns:minmax(0,1fr) 170px"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g></div></div>
    <div class="u6x-read"><div class="u6pw"><b>Mean before</b><span data-p></span></div><div class="u6pp"><b>Mean now</b><span data-m></span></div><div class="u6pw"><b>Total ÷ count</b><span data-tc></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s), mean = () => R1(SUM(v.f) / v.f.length);
  let last = "";
  function draw() {
    const m = mean(), n = v.f.length;
    q("[data-x]").textContent = v.x;
    q("[data-g]").innerHTML = graph(TW7(v.f, { ymax: 15, ystep: 3, aspect: 2.1, colors: NEWC(n, last === "add" ? 1 : 0), line: { y: m, t: "mean" } }), 560);
    q("[data-p]").textContent = v.prev === null ? "–" : v.prev; q("[data-m]").textContent = m; q("[data-tc]").textContent = `${SUM(v.f)} ÷ ${n}`;
    const dir = v.prev === null ? "" : m > v.prev ? "went <b>up</b>" : m < v.prev ? "went <b>down</b>" : "stayed <b>the same</b>";
    q("[data-why]").innerHTML = !last ? "Pick a new value, then press Add it." : last === "add" ? `You added ${v.f[n - 1]}, which is ${v.f[n - 1] > v.prev ? "above" : v.f[n - 1] < v.prev ? "below" : "equal to"} the old mean of ${v.prev}. The mean ${dir}.` : `You removed a value. The mean ${dir}.`;
  }
  host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { v.x = Math.min(15, Math.max(0, v.x + +b.dataset.d)); draw(); }));
  q("[data-add]").onclick = () => { if (v.f.length < 8) { v.prev = mean(); v.f.push(v.x); last = "add"; draw(); } };
  q("[data-rm]").onclick = () => { if (v.f.length > 2) { v.prev = mean(); v.f.pop(); last = "rm"; draw(); } };
  q("[data-rs]").onclick = () => { v.f = [4, 6, 5, 5]; v.prev = null; last = ""; draw(); };
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  mean: (t) => { const k = Math.floor(t / 1.8) % 2, f = k ? [4, 6, 5, 5, 10] : [4, 6, 5, 5]; return { spec: TW7(f, { ymax: 10, colors: NEWC(f.length, k), line: { y: k ? 6 : 5, t: "mean" } }), cap: k ? "Add 10: 30 ÷ 5 = <b>6</b>" : "20 ÷ 4 = <b>5</b>" }; },
  average: (t) => ({ spec: RW(150, 3, 140, 2, "Boys", "Girls"), cap: "Average of everyone: <b>730 ÷ 5 = 146</b>" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  change: (t) => { const k = Math.floor(t / 1.6) % 3, F = [[4, 6, 5, 5], [4, 6, 5, 5, 10], [4, 6, 5, 5, 0]][k], m = R1(SUM(F) / F.length); return { spec: TW7(F, { ymax: 10, colors: NEWC(F.length, k ? 1 : 0), line: { y: m, t: "mean" } }), step: ["start", "add 10", "add 0"][k], cap: `${SUM(F)} ÷ ${F.length} = <b>${m}</b>` }; },
  groups: (t) => { const k = Math.floor(t / 1.8) % 2; return { spec: RW(5, 4, 6, 5, "Before", "After"), step: k ? "difference" : "totals", cap: k ? "30 − 20 = <b>10</b> was added" : "4 × 5 = <b>20</b>, 5 × 6 = <b>30</b>" }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const N = (v, label = "New mean") => ({ t: "num", v, label });
    const addv = (nl, nh, ml, mh) => { let n, m, M, x; do { n = int(nl, nh); m = int(ml, mh); M = m + pick([-2, -1, 1, 2, 3]); x = (n + 1) * M - n * m; } while (x < 0 || x > 40 || M < 1); return { n, m, M, x }; };
    const rmv = (nl, nh, ml, mh) => { let n, m, M, x; do { n = int(nl, nh); m = int(ml, mh); M = m + pick([-2, -1, 1, 2]); x = n * m - (n - 1) * M; } while (x < 0 || x > 40 || M < 1); return { n, m, M, x }; };
    const ord = (n) => ["", "", "", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth"][n] || `${n}th`;
    const list = (n, m) => { let L; do { L = Array.from({ length: n - 1 }, () => int(1, 2 * m)); L.push(n * m - SUM(L)); } while (L[n - 1] < 0 || L[n - 1] > 12); return L; };
    const G = {
      "0-green-0": () => { const { n, m, M, x } = addv(3, 4, 4, 9); return { q: `The mean of ${n} numbers is ${m}. A ${ord(n + 1)} number, ${x}, is added. What is the new mean?`, a: `${M}`, parts: [N(M)] }; },
      "0-green-1": () => { const { n, m, M, x } = addv(4, 6, 5, 12); return { q: `The mean of ${n} numbers is ${m}. A ${ord(n + 1)} number, ${x}, is added. What is the new mean?`, a: `${M}`, parts: [N(M)] }; },
      "0-green-2": () => { let n, m, M, x, L; do { n = int(3, 4); m = int(3, 6); M = m + pick([-1, 1, 2]); x = (n + 1) * M - n * m; } while (x < 0 || x > 12); L = list(n, m); return { q: `Look at the towers. The orange tower of ${x} cubes is added to the other ${n}. What is the new mean?`, a: `${M}`, parts: [N(M)], graph: TW7([...L, x], { colors: NEWC(n + 1, 1) }) }; },
      "0-yellow-0": () => { const { n, m, M, x } = rmv(4, 7, 5, 12); return { q: `The mean of ${n} numbers is ${m}. The number ${x} is removed. What is the new mean?`, a: `${M}`, parts: [N(M)] }; },
      "0-yellow-1": () => { let n, c, M, a; do { n = int(3, 5); c = int(7, 12); M = int(c + 2, c + 9); a = (n + 1) * M - n * c; } while (a < 25 || a > 55); return { q: `The mean age of ${n} children is ${c}. Their teacher, aged ${a}, joins them. What is the new mean age?`, a: `${M}`, parts: [N(M, "New mean age")] }; },
      "0-yellow-2": () => { let n, m, a, b, M; do { n = int(5, 8); m = int(6, 12); a = int(1, 2 * m); b = int(1, 2 * m); M = (n * m - a - b) / (n - 2); } while (M % 1 || M < 1 || a === b); return { q: `The mean of ${n} numbers is ${m}. Two numbers, ${a} and ${b}, are removed. What is the new mean?`, a: `${M}`, parts: [N(M)] }; },
      "0-red-0": () => { let n, m, k, v, M; do { n = int(6, 10); m = int(12, 25); k = int(2, 4); v = int(5, 15); M = (n * m + k * v) / (n + k); } while (Number.isInteger(M) ? false : Math.abs(M * 10 - Math.round(M * 10)) > 1e-9); return { q: `The mean of ${n} numbers is ${m}. ${["", "", "Two", "Three", "Four"][k]} new numbers, each ${v}, are added. What is the new mean?`, a: `${R1(M)}`, parts: [N(R1(M))] }; },
      "0-red-1": () => { let n, m, x, M; do { n = pick([4, 9]); m = int(3, 9); x = int(m + 5, m + 20); M = (n * m + x) / (n + 1); } while (Number.isInteger(M) || Math.abs(M * 10 - Math.round(M * 10)) > 1e-9); return { q: `The mean of ${n} numbers is ${m}. The number ${x} is added. What is the new mean?`, a: `${R1(M)}`, parts: [N(R1(M))] }; },
      "0-red-2": () => { let n, m, a, b, M; do { n = int(9, 11); m = int(20, 30); a = int(m + 3, m + 14); b = int(16, m); M = (n * m - a + b) / n; } while (M % 1 || a - b === 0); return { q: `A team of ${n} has a mean age of ${m}. A ${a}-year-old player is replaced by a ${b}-year-old. What is the new mean age?`, a: `${M}`, parts: [N(M, "New mean age")] }; },
      "1-green-0": () => { const { n, m, M, x } = addv(3, 4, 4, 9); return { q: `The mean of ${n} numbers is ${m}. A ${ord(n + 1)} number is added and the mean becomes ${M}. What number was added?`, a: `${x}`, parts: [N(x, "Added")] }; },
      "1-green-1": () => { const { n, m, M, x } = rmv(4, 6, 4, 9); return { q: `The mean of ${n} numbers is ${m}. One number is removed and the mean becomes ${M}. What number was removed?`, a: `${x}`, parts: [N(x, "Removed")] }; },
      "1-green-2": () => { let n, m, M, x; do { n = int(3, 5); m = int(3, 7); M = m + pick([-1, 1, 2]); x = (n + 1) * M - n * m; } while (x < 1 || x > 20); return { q: `Look at the bar model: ${n} numbers with a mean of ${m}, then ${n + 1} numbers with a mean of ${M}. What number was added?`, a: `${x}`, parts: [N(x, "Added")], graph: RW(m, n, M, n + 1) }; },
      "1-yellow-0": () => { const { n, m, M, x } = addv(5, 8, 6, 15); return { q: `The mean of ${n} numbers is ${m}. Another number is added and the mean becomes ${M}. What number was added?`, a: `${x}`, parts: [N(x, "Added")] }; },
      "1-yellow-1": () => { let n, c, M, a; do { n = int(3, 5); c = int(7, 12); M = int(c + 2, c + 9); a = (n + 1) * M - n * c; } while (a < 25 || a > 55); return { q: `The mean age of ${n} children is ${c}. When their mum joins them, the mean age becomes ${M}. How old is their mum?`, a: `${a}`, parts: [N(a, "Mum's age")] }; },
      "1-yellow-2": () => { let a, b, ma, mb, M; do { a = int(2, 8); b = int(2, 8); ma = int(5, 20); mb = int(5, 20); M = (a * ma + b * mb) / (a + b); } while (M % 1 || a === b || ma === mb); return { q: `Group A: ${a} people with a mean of ${ma}. Group B: ${b} people with a mean of ${mb}. What is the mean of all ${a + b}?`, a: `${M}`, parts: [N(M, "Mean")] }; },
      "1-red-0": () => { let n, m, M, y; do { n = int(4, 8); m = int(6, 14); M = m + int(1, 3); y = ((n + 2) * M - n * m) / 2; } while (y % 1); return { q: `The mean of ${n} numbers is ${m}. Two equal numbers are added and the mean becomes ${M}. What is each new number?`, a: `${y}`, parts: [N(y, "Each")] }; },
      "1-red-1": () => { let a, b, ma, M, mb; do { a = int(8, 15); b = int(8, 20); ma = int(55, 80); M = int(ma - 8, ma + 8); mb = ((a + b) * M - a * ma) / b; } while (mb % 1 || M === ma || mb > 100); return { q: `Class A has ${a} students with a mean of ${ma}. Class B has ${b} students. The mean of all ${a + b} is ${M}. What is the mean of Class B?`, a: `${mb}`, parts: [N(mb, "Class B mean")] }; },
      "1-red-2": () => { let n, m, M, p; do { n = int(5, 9); m = int(6, 12); M = m + pick([1, 2]); p = int(1, m); } while (p + n * (M - m) > 40); const x = p + n * (M - m); return { q: `The mean of ${n} numbers is ${m}. One number is changed from ${p} to x and the mean becomes ${M}. Find x.`, a: `${x}`, parts: [N(x, "x")] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Old total, plus the new value, ÷ the new count.", look: [/added/] },
    "0-green-1": { how: 0, t: "Don't average the mean and the new value.", look: [/added/] },
    "0-green-2": { how: 0, t: "Count every cube, then divide by every tower.", look: [/towers/] },
    "0-yellow-0": { how: 1, t: "Old total, minus the value, ÷ one fewer.", look: [/removed/] },
    "0-yellow-1": { how: 0, t: "Total age of the children first.", look: [/teacher/] },
    "0-yellow-2": { how: 1, t: "Two values go, so the count drops by 2.", look: [/Two numbers/] },
    "0-red-0": { how: 0, t: "Add all the new values to the total.", look: [/new numbers/] },
    "0-red-1": { how: 0, t: "The answer can be a decimal.", look: [/added/] },
    "0-red-2": { how: 1, t: "The count stays the same; the total changes.", look: [/replaced/] },
    "1-green-0": { how: 0, t: "Total after minus total before.", look: [/becomes/] },
    "1-green-1": { how: 1, t: "Total before minus total after.", look: [/removed/] },
    "1-green-2": { how: 0, t: "Find each row's total.", look: [/bar model/] },
    "1-yellow-0": { how: 0, t: "Total after minus total before.", look: [/becomes/] },
    "1-yellow-1": { how: 0, t: "Total age after minus total age before.", look: [/mum/] },
    "1-yellow-2": { how: 2, t: "Add the totals, divide by everyone.", look: [/Group/] },
    "1-red-0": { how: 0, t: "The difference in totals is shared between two numbers.", look: [/equal/] },
    "1-red-1": { how: 2, t: "Total of all, minus Class A's total.", look: [/Class B/] },
    "1-red-2": { how: 0, t: "How much did the total go up?", look: [/changed/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Changing mean generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: add a value. Medium: find the value added. Hard: two groups.",
  make(level) {
    const R = U9.R, P = U9.pick; let n, m, M, x;
    do { n = R(3, 7); m = R(4, 12); M = m + P([-2, -1, 1, 2, 3]); x = (n + 1) * M - n * m; } while (x < 0 || x > 40);
    if (level === "easy") return { q: `The mean of ${n} numbers is ${m}. The number ${x} is added. What is the new mean?`, ans: M, work: `${n * m} + ${x} = ${(n + 1) * M}. ÷ ${n + 1} = ${M}.` };
    if (level === "medium") return { q: `The mean of ${n} numbers is ${m}. Another number is added and the mean becomes ${M}. What number was added?`, ans: x, work: `${(n + 1) * M} − ${n * m} = ${x}.` };
    let a, b, ma, mb, C; do { a = R(2, 9); b = R(2, 9); ma = R(5, 20); mb = R(5, 20); C = (a * ma + b * mb) / (a + b); } while (C % 1 || a === b || ma === mb);
    return { q: `Group A: ${a} people with a mean of ${ma}. Group B: ${b} people with a mean of ${mb}. What is the mean of all ${a + b}?`, ans: C, work: `${a * ma} + ${b * mb} = ${a * ma + b * mb}. ÷ ${a + b} = ${C}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice chart and table", sub: "Chart 1 shows four towers. Table 2 shows two year groups' quiz scores.", items: [
  { label: "Chart 1", spec: TW7([6, 9, 3, 6], { line: { y: 6, t: "mean" } }) },
  { label: "Table 2", spec: TBL(["Group", "Students", "Mean score"], [["Year 7", 15, 8], ["Year 8", 10, 13]]) }] };

// ---------- Build it up: the mean of two groups ----------
const BUILDUP = (() => {
  const R = U9.R;
  const mix = () => { let a, b, ma, mb, C; do { a = R(2, 8); b = R(2, 8); ma = R(5, 20); mb = R(5, 20); C = (a * ma + b * mb) / (a + b); } while (C % 1 || a === b || ma === mb); return { a, b, ma, mb, C }; };
  const pic = (M) => RW(M.ma, M.a, M.mb, M.b, "Group A", "Group B");
  const q = (M) => `Group A: ${M.a} people with a mean of ${M.ma}. Group B: ${M.b} people with a mean of ${M.mb}. What is the mean of all ${M.a + M.b}?`;
  const s1 = (M) => ({ kind: "num", ans: M.a * M.ma, label: "Group A total", why: () => `${M.ma} × ${M.a}`, hint: "mean × how many" });
  const s2 = (M) => ({ kind: "num", ans: M.b * M.mb, label: "Group B total", why: () => `${M.mb} × ${M.b}`, hint: "mean × how many" });
  const s3 = (M) => ({ kind: "num", ans: M.C, label: "Mean of everyone", why: () => `${M.a * M.ma + M.b * M.mb} ÷ ${M.a + M.b}`, hint: "add the totals, divide by everyone" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Group A", "New: a total from a mean.", (M) => [s1(M)]),
    card("Group B", "New: the second total.", (M) => [s1(M), s2(M)]),
    card("Everyone", "New: add the totals, divide by everyone.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "A total =", ans: M.a * M.ma, why: () => "Mean × how many.", hint: "multiply" },
        { kind: "num", pre: "B total =", ans: M.b * M.mb, why: () => "Mean × how many.", hint: "multiply" },
        { kind: "num", pre: "mean of all =", ans: M.C, why: () => "Add the totals, divide by everyone.", hint: "divide" }] }] }; } },
  ];
  return { 1: { title: "the mean of two groups", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
