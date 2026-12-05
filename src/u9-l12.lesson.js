// U9-L12 The 'average' Year 8 student: lesson-specific interactive code
const SUM = (a) => a.reduce((x, y) => x + y, 0);
const R2 = (x) => +x.toFixed(2);
const SRT = (a) => [...a].sort((x, y) => x - y);
const MED = (a) => { const s = SRT(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const MODES = (a) => { const c = {}; a.forEach((x) => (c[x] = (c[x] || 0) + 1)); const m = Math.max(...Object.values(c)); return m < 2 ? [] : Object.keys(c).filter((k) => c[k] === m); };
const TRV12 = ["Walk", "Bus", "Car", "Bike"];
const FREQ = (a) => { const v = [...new Set(SRT(a))]; return [v, v.map((x) => a.filter((y) => y === x).length)]; };
const STUD = {
  Height: { u: "cm", d: [148, 150, 151, 152, 153, 153, 154, 155, 156, 157, 158, 160, 161, 163, 181], best: "median", why: "One student is 181 cm: an outlier pulls the mean up, so the <b>median</b> is the better typical height." },
  "Shoe size": { u: "", d: [4, 5, 5, 5, 6, 6, 6, 6, 6, 7, 7, 7, 8, 8, 9], best: "mode", why: "A shoe shop wants the size it sells most: the <b>mode</b>." },
  Sleep: { u: "hours", d: [6, 7, 7, 7, 8, 8, 8, 8, 8, 8, 9, 9, 9, 10, 10], best: "mean", why: "No outliers: the <b>mean</b> uses every value." },
  Travel: { u: "", cat: [7, 4, 3, 1], best: "mode", why: "Travel isn't numbers: the <b>mode</b> is the only average." },
};

// ---------- explorer: the average student ----------
function mountExplorer(host) {
  let key = "Height";
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${Object.keys(STUD).map((k) => `<button type="button" data-k="${k}">${k}</button>`).join("")}</div>
    <div class="u7x-side" style="grid-template-columns:minmax(0,1fr) 190px"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Mean</b><span data-mn></span></div><div class="u6pw"><b>Median</b><span data-md></span></div><div class="u6pp"><b>Mode</b><span data-mo></span></div><div class="u6pw"><b>Range</b><span data-rg></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const S = STUD[key];
    host.querySelectorAll("[data-k]").forEach((b) => (b.style.outline = b.dataset.k === key ? "3px solid var(--coral)" : ""));
    if (S.cat) {
      q("[data-g]").innerHTML = graph(BC(TRV12, S.cat, { xt: "Travel", yt: "Students", ystep: 1, aspect: 2.1 }), 560);
      q("[data-mn]").textContent = "–"; q("[data-md]").textContent = "–"; q("[data-mo]").textContent = TRV12[S.cat.indexOf(Math.max(...S.cat))]; q("[data-rg]").textContent = "–";
    } else {
      const [v, f] = FREQ(S.d);
      q("[data-g]").innerHTML = key === "Height" ? graph(BC(["145", "150", "155", "160", "165", "170", "175", "180"], [1, 6, 5, 3, 0, 0, 0, 1], { xt: "Height (cm), groups of 5 starting at", yt: "Students", ystep: 1, gap: false, aspect: 2.1 }), 560) : graph(BC(v.map(String), f, { xt: key + (S.u ? ` (${S.u})` : ""), yt: "Students", ystep: 1, aspect: 2.1 }), 560);
      q("[data-mn]").textContent = R2(SUM(S.d) / S.d.length); q("[data-md]").textContent = MED(S.d); q("[data-mo]").textContent = MODES(S.d).join(", ") || "none"; q("[data-rg]").textContent = Math.max(...S.d) - Math.min(...S.d);
    }
    q("[data-why]").innerHTML = S.why;
  }
  host.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { key = b.dataset.k; draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  average: (t) => { const k = Math.floor(t / 1.6) % 3; return { spec: TBL(["Data", "Best average"], [["Colours", "mode"], ["With an outlier", "median"], ["No outlier", "mean"]], { hl: [k] }), cap: ["Not numbers: <b>mode</b>", "Outlier: <b>median</b>", "Otherwise: <b>mean</b>"][k] }; },
  mean: (t) => ({ spec: CARDS([2, 7, 7, 8, 8, 8, 9]), cap: "49 ÷ 7 = <b>7</b>: pulled down by the 2" }),
  median: (t) => ({ spec: CARDS([2, 7, 7, 8, 8, 8, 9], { hl: [3] }), cap: "The middle value: <b>8</b>" }),
  mode: (t) => ({ spec: BC(TRV12, [12, 8, 6, 4], { xt: "Travel", yt: "Frequency", ystep: 2, colors: ["accent2", "accent1", "accent1", "accent1"] }), cap: "The modal way to travel: <b>walk</b>" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  choose: (t) => { const k = Math.floor(t / 1.6) % 3; return { spec: TBL(["Data", "Use"], [["Favourite colour", "mode"], ["Pocket money, one £50", "median"], ["Heights, no outliers", "mean"]], { hl: [k] }), step: ["mode", "median", "mean"][k], cap: "The right average for the job" }; },
  bigq: (t) => { const k = Math.floor(t / 1.8) % 3; return { spec: [PIE(TRV12, [15, 10, 5, 0], { show: "frac" }), TBL(["Siblings", "Frequency"], [[0, 4], [1, 12], [2, 8], [3, 4], [4, 2]]), CARDS([148, 150, 151, 153, 155, 157, 158, 192], { hl: [3, 4] })][k], step: ["pie", "table", "list"][k], cap: ["Modal travel: <b>walk</b>", "Mean siblings: <b>1.6</b>", "Median height: <b>154 cm</b>"][k] }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const N = (v, label) => ({ t: "num", v, label });
    const AV = ["The mean", "The median", "The mode"];
    const G = {
      "0-green-0": () => { const [w, v] = pick([["favourite pizza topping", 2], ["eye colour", 2], ["the shoe size a shop should stock most", 2], ["house prices on a street with one mansion", 1], ["salaries in a company with one very highly paid boss", 1], ["the heights of a class with no outliers", 0], ["the lengths of 10 similar leaves", 0]]); return { q: `Which average should you use for ${w}: the mean, the median or the mode?`, a: AV[v], parts: [{ t: "choice", opts: AV, v, label: "Average" }] }; },
      "0-green-1": () => { const a = SRT([int(2, 6), int(3, 7), int(4, 8), int(4, 9)]), o = a[3] + int(25, 50); return { q: `For ${[...a, o].join(", ")}, which average gives a better typical value: the mean or the median?`, a: "The median", parts: [{ t: "choice", opts: ["The mean", "The median"], v: 1, label: "Average" }] }; },
      "0-green-2": () => { let f; do { f = [int(2, 12), int(2, 12), int(2, 12), int(1, 6)]; } while (f.filter((x) => x === Math.max(...f)).length > 1); const k = f.indexOf(Math.max(...f)); return { q: "Look at the bar chart. What is the modal way of travelling?", a: TRV12[k], parts: [{ t: "choice", opts: TRV12, v: k, label: "Mode" }], graph: BC(TRV12, f, { xt: "Travel", yt: "Frequency", ystep: Math.max(...f) > 10 ? 2 : 1 }) }; },
      "0-yellow-0": () => { const a = int(140, 160), d = int(1, 9); return { q: `Class A has a mean height of ${a + d} cm. Class B has a mean of ${a} cm. How much taller is Class A on average, in cm?`, a: `${d}`, parts: [N(d, "Difference (cm)")] }; },
      "0-yellow-1": () => { let a; do { a = [int(6, 9), int(6, 9), int(7, 9), int(7, 10), int(6, 9), int(6, 9), int(1, 3)]; } while (SUM(a) % 7 || MED(a) <= SUM(a) / 7); return { q: `Hours of sleep: ${a.join(", ")}. How much bigger is the median than the mean?`, a: `${R2(MED(a) - SUM(a) / 7)}`, parts: [N(R2(MED(a) - SUM(a) / 7), "How much bigger")] }; },
      "0-yellow-2": () => { const m = int(10, 20), d1 = int(1, 4), d2 = int(5, 9); return { q: `Group A scored ${m - d1}, ${m} and ${m + d1}. Group B scored ${m - d2}, ${m} and ${m + d2}. What is Group B's range?`, a: `${2 * d2}`, parts: [N(2 * d2, "Range")] }; },
      "0-red-0": () => { let a, b, ma, mb, M; do { a = pick([10, 15, 20, 25]); b = pick([15, 20, 30]); ma = int(55, 75); mb = int(55, 75); M = (a * ma + b * mb) / (a + b); } while (M % 1 || ma === mb); return { q: `Class A: ${a} students with a mean of ${ma}. Class B: ${b} students with a mean of ${mb}. What is the mean of all ${a + b}?`, a: `${M}`, parts: [N(M, "Mean")] }; },
      "0-red-1": () => { const m = int(4, 9), lo = m - int(1, 3), hi = m + (m - lo); return { q: `${lo}, ${m}, ${m}, ${hi} and x have the same mode, median and mean. Find x.`, a: `${m}`, parts: [N(m, "x")] }; },
      "0-red-2": () => { let n, m, a, b, M; do { n = int(20, 30); m = int(145, 155); a = int(155, 170); b = int(155, 170); M = (n * m + a + b) / (n + 2); } while (Math.abs(M * 10 - Math.round(M * 10)) > 1e-9); return { q: `${n} students have a mean height of ${m} cm. Two students of ${a} cm and ${b} cm join. What is the new mean height in cm?`, a: `${R2(M)}`, parts: [N(R2(M), "New mean (cm)")] }; },
      "1-green-0": () => { const d = pick([2, 3, 4, 5, 10]), T = d * int(3, 8); const w = { 2: "Half", 3: "A third", 4: "A quarter", 5: "A fifth", 10: "A tenth" }[d]; return { q: `A pie chart shows ${T} students. ${w} walk. How many walk?`, a: `${T / d}`, parts: [N(T / d, "Students")] }; },
      "1-green-1": () => { const S = pick([[["1/2", "1/4", "1/4"], 0], [["1/4", "1/2", "1/4"], 1], [["1/6", "1/3", "1/2"], 2], [["1/3", "1/2", "1/6"], 1]]); return { q: `A pie chart shows walk ${S[0][0]}, bus ${S[0][1]}, car ${S[0][2]}. What is the modal way of travelling?`, a: TRV12[S[1]], parts: [{ t: "choice", opts: TRV12.slice(0, 3), v: S[1], label: "Mode" }] }; },
      "1-green-2": () => { const T = pick([20, 40]), f = T === 20 ? [10, 5, 3, 2] : [20, 10, 6, 4], k = int(0, 3); return { q: `Look at the pie chart of ${T} students. How many come by ${TRV12[k].toLowerCase()}?`, a: `${f[k]}`, parts: [N(f[k], "Students")], graph: PIE(TRV12, f, { show: "frac" }) }; },
      "1-yellow-0": () => { let D; do { D = [[0, int(1, 6)], [1, int(3, 10)], [2, int(2, 8)], [3, int(1, 5)]]; } while ((SUM(D.map(([v, f]) => v * f)) * 100) % SUM(D.map((d) => d[1]))); const m = R2(SUM(D.map(([v, f]) => v * f)) / SUM(D.map((d) => d[1]))); return { q: `Siblings: ${D.map(([v, f]) => `${v}: ${f}`).join(", ")}. What is the mean number of siblings?`, a: `${m}`, parts: [N(m, "Mean")] }; },
      "1-yellow-1": () => { const a = SRT([int(140, 150), int(148, 155), int(150, 158), int(153, 160), int(155, 162), int(157, 165)]), o = a[5] + int(25, 40), d = [...a, o]; return { q: `Heights (cm): ${d.join(", ")}. What is the median?`, a: `${MED(d)}`, parts: [N(MED(d), "Median (cm)")] }; },
      "1-yellow-2": () => { let a, w, x; do { a = SRT([int(140, 150), int(148, 155), int(150, 158), int(153, 160), int(155, 162), int(157, 165)]); x = int(a[5], a[5] + 4); } while ((SUM(a) + x) % 7); w = x + 40; return { q: `Heights (cm): ${[...a, w].join(", ")}. The ${w} was a mistake for ${x}. What is the correct mean height in cm?`, a: `${(SUM(a) + x) / 7}`, parts: [N((SUM(a) + x) / 7, "Mean (cm)")] }; },
      "1-red-0": () => { let D, md; do { D = [[4, int(1, 5)], [5, int(2, 9)], [6, int(2, 9)], [7, int(1, 5)]]; const a = D.flatMap(([v, f]) => Array(f).fill(v)); md = MED(a); } while (false); return { q: `A bar chart of shoe sizes shows ${D.map(([v, f]) => `${v}: ${f}`).join(", ")}. What is the median shoe size?`, a: `${md}`, parts: [N(md, "Median")] }; },
      "1-red-1": () => { const [n, d] = pick([[5, 12], [3, 8], [2, 5], [3, 10]]), k = int(2, 6), T = d * k, [n2, d2] = pick([[1, 4], [1, 2], [1, 3], [1, 6]]); if ((T * n2) % d2) return G["1-red-1"](); return { q: `In a pie chart, football is ${n}/${d} and stands for ${n * k} students. Netball is ${n2}/${d2}. How many chose netball?`, a: `${(T * n2) / d2}`, parts: [N((T * n2) / d2, "Netball")] }; },
      "1-red-2": () => { let n, m, o, M; do { n = int(20, 32); m = int(148, 156); o = int(175, 190); M = (n * m - o) / (n - 1); } while (M % 1); return { q: `${n} students have a mean height of ${m} cm. One student, ${o} cm tall, leaves. What is the new mean in cm?`, a: `${M}`, parts: [N(M, "New mean (cm)")] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Is the data numbers?", look: [/Which average/] },
    "0-green-1": { how: 2, t: "Is there an outlier?", look: [/typical/] },
    "0-green-2": { how: 0, t: "The tallest bar.", look: [/bar chart/] },
    "0-yellow-0": { how: 1, t: "Subtract the means.", look: [/taller/] },
    "0-yellow-1": { how: 2, t: "Find both, then subtract.", look: [/median/] },
    "0-yellow-2": { how: 1, t: "Largest − smallest.", look: [/range/] },
    "0-red-0": { how: 1, t: "Two totals, then divide by everyone.", look: [/all/] },
    "0-red-1": { how: 2, t: "What is the mode already?", look: [/same mode/] },
    "0-red-2": { how: 1, t: "New total ÷ new count.", look: [/join/] },
    "1-green-0": { how: 0, t: "Divide by the bottom of the fraction.", look: [/pie chart/] },
    "1-green-1": { how: 0, t: "The biggest sector.", look: [/modal/] },
    "1-green-2": { how: 0, t: "Fraction of the total.", look: [/pie chart/] },
    "1-yellow-0": { how: 1, t: "Σ value × frequency ÷ Σ frequency.", look: [/mean/] },
    "1-yellow-1": { how: 2, t: "Order them. The outlier is just one of the values.", look: [/median/] },
    "1-yellow-2": { how: 2, t: "Swap the value, then find the mean.", look: [/mistake/] },
    "1-red-0": { how: 1, t: "Running total to the middle position.", look: [/median/] },
    "1-red-1": { how: 0, t: "Find the total number of students first.", look: [/stands for/] },
    "1-red-2": { how: 2, t: "Total, minus the student who left, ÷ one fewer.", look: [/leaves/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Unit 9 mixed generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: a pie chart. Medium: a median. Hard: two groups.",
  make(level) {
    const R = U9.R, P = U9.pick;
    if (level === "easy") { const d = P([2, 3, 4, 5, 8]), T = d * R(3, 10); return { q: `A pie chart shows ${T} students. A 1/${d} sector stands for how many?`, ans: T / d, work: `${T} ÷ ${d}.` }; }
    if (level === "medium") { const a = Array.from({ length: R(6, 9) }, () => R(1, 40)); return { q: `What is the median of ${a.join(", ")}?`, ans: MED(a), work: `In order: ${SRT(a).join(", ")}.` }; }
    let a, b, ma, mb, M; do { a = R(5, 25); b = R(5, 25); ma = R(50, 80); mb = R(50, 80); M = (a * ma + b * mb) / (a + b); } while (M % 1 || ma === mb); return { q: `Class A: ${a} students, mean ${ma}. Class B: ${b} students, mean ${mb}. Mean of all ${a + b}?`, ans: M, work: `${a * ma} + ${b * mb} = ${a * ma + b * mb}. ÷ ${a + b} = ${M}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice chart and table", sub: "Chart 1: hours of sleep of 30 students. Table 2: weekly pocket money of 8 students.", items: [
  { label: "Chart 1", spec: BC(["6", "7", "8", "9", "10"], [3, 6, 12, 6, 3], { xt: "Hours of sleep", yt: "Students", ystep: 2 }) },
  { label: "Table 2", spec: CARDS([5, 6, 6, 7, 8, 8, 8, 40], { label: "pocket money (£) of 8 students" }) }] };

// ---------- Build it up: compare and choose ----------
const BUILDUP = (() => {
  const R = U9.R;
  const mix = () => { let a; do { a = [R(6, 9), R(6, 9), R(7, 9), R(7, 10), R(6, 9), R(6, 9), R(1, 3)]; } while (SUM(a) % 7); return { a, m: SUM(a) / 7, md: MED(a) }; };
  const q = (M) => `Hours of sleep: ${M.a.join(", ")}. Which average gives a better typical value?`;
  const pic = (M) => CARDS(SRT(M.a), { hl: [3] });
  const s1 = (M) => ({ kind: "num", ans: M.m, label: "Mean", why: () => `${SUM(M.a)} ÷ 7`, hint: "total ÷ 7" });
  const s2 = (M) => ({ kind: "num", ans: M.md, label: "Median", why: () => `In order: ${SRT(M.a).join(", ")}`, hint: "the middle" });
  const s3 = (M) => ({ kind: "pick", ans: "median", label: "Better typical value", options: [{ v: "mean", t: "The mean" }, { v: "median", t: "The median" }], why: () => `${Math.min(...M.a)} is an outlier pulling the mean down.`, hint: "is there an outlier?" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("The mean", "New: total ÷ how many.", (M) => [s1(M)]),
    card("The median", "New: the middle value.", (M) => [s1(M), s2(M)]),
    card("Choose", "New: which is more typical?", (M) => [s1(M), s2(M), s3(M)]),
  ];
  return { 0: { title: "compare and choose", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
