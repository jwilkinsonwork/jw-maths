// U9-L9 Mode, median and range: lesson-specific interactive code
const SUM = (a) => a.reduce((x, y) => x + y, 0);
const R2 = (x) => +x.toFixed(2);
const SRT = (a) => [...a].sort((x, y) => x - y);
const MED = (a) => { const s = SRT(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const MODES = (a) => { const c = {}; a.forEach((x) => (c[x] = (c[x] || 0) + 1)); const m = Math.max(...Object.values(c)); return m < 2 ? [] : Object.keys(c).filter((k) => c[k] === m).map(Number); };
const MIDHL = (n) => (n % 2 ? [(n - 1) / 2] : [n / 2 - 1, n / 2]);
const SCARDS = (a, o = {}) => CARDS(SRT(a), { hl: MIDHL(a.length), ...o });

// ---------- explorer: the average cards ----------
function mountExplorer(host) {
  const v = { f: [3, 5, 5, 6, 8, 9, 13] };
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><span data-ctl style="display:contents"></span><button type="button" data-out>🚀 Make an outlier</button><button type="button" data-rs>Reset</button></div>
    <div class="u7x-side" style="grid-template-columns:minmax(0,1fr) 190px"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Mean</b><span data-mn></span></div><div class="u6pw"><b>Median</b><span data-md></span></div><div class="u6pw"><b>Mode</b><span data-mo></span></div><div class="u6pp"><b>Range (spread)</b><span data-rg></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  let out = false;
  function ctl() {
    q("[data-ctl]").innerHTML = v.f.map((x, i) => `<div class="u6x-ctl" style="padding:4px 6px"><button type="button" data-d="${i}:-1" aria-label="less" style="width:30px;height:30px">−</button><span style="min-width:30px;font-size:22px">${x}</span><button type="button" data-d="${i}:1" aria-label="more" style="width:30px;height:30px">+</button></div>`).join("");
    host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { const [i, d] = b.dataset.d.split(":").map(Number); v.f[i] = Math.min(60, Math.max(0, v.f[i] + d)); ctl(); draw(); }));
  }
  function draw() {
    const mn = R2(SUM(v.f) / v.f.length), md = MED(v.f), mo = MODES(v.f), rg = Math.max(...v.f) - Math.min(...v.f);
    q("[data-g]").innerHTML = graph(SCARDS(v.f, { label: "in order: the median is highlighted" }), 560);
    q("[data-mn]").textContent = mn; q("[data-md]").textContent = md; q("[data-mo]").textContent = mo.length ? mo.join(", ") : "none"; q("[data-rg]").textContent = rg;
    q("[data-why]").innerHTML = out ? `The outlier pulled the mean to <b>${mn}</b>, but the median stayed at <b>${md}</b>. The range jumped to ${rg}.` : mn === md ? "The mean and the median are equal here." : "The range is a spread, not an average: it doesn't tell you a typical value.";
  }
  q("[data-out]").onclick = () => { v.f[v.f.length - 1] = 50; out = true; ctl(); draw(); };
  q("[data-rs]").onclick = () => { v.f = [3, 5, 5, 6, 8, 9, 13]; out = false; ctl(); draw(); };
  ctl(); draw();
}

// ---------- key words: animated visualisations ----------
const KD = [7, 3, 9, 3, 5];
const KWVIZ = {
  mode: (t) => ({ spec: CARDS(SRT(KD), { hl: [0, 1] }), cap: "The mode is <b>3</b>: it appears most often" }),
  median: (t) => { const k = Math.floor(t / 0.9) % 3; return { spec: CARDS(SRT(KD), { cross: [[0, 4], [0, 1, 3, 4], [0, 1, 3, 4]][k], hl: k === 2 ? [2] : [] }), cap: k === 2 ? "The median is <b>5</b>" : "Cross off from both ends" }; },
  range: (t) => ({ spec: CARDS(SRT(KD), { hl: [0, 4] }), cap: "Range = 9 − 3 = <b>6</b>: the spread" }),
  outlier: (t) => ({ spec: CARDS([4, 5, 5, 6, 30], { hl: [4] }), cap: "30 is an <b>outlier</b>: far from the rest" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  mmr: (t) => { const k = Math.floor(t / 1.3) % 4; return { spec: CARDS(k ? SRT(KD) : KD, { hl: [[], [0, 1], [2], [0, 4]][k] }), step: ["unsorted", "mode", "median", "range"][k], cap: ["Order first", "Mode: <b>3</b>", "Median: <b>5</b>", "Range: 9 − 3 = <b>6</b>"][k] }; },
  outlier: (t) => { const k = Math.floor(t / 1.8) % 2, D = k ? [4, 5, 5, 6, 30] : [4, 5, 5, 6, 10]; return { spec: CARDS(D, { hl: [2] }), step: k ? "outlier" : "no outlier", cap: `Mean <b>${SUM(D) / 5}</b>, median <b>5</b>` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const N = (v, label) => ({ t: "num", v, label });
    const shuf = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const uniq = (n, lo, hi) => { const s = new Set(); while (s.size < n) s.add(int(lo, hi)); return shuf([...s]); };
    const withMode = (n) => { let a; do { a = uniq(n - 1, 1, 20); a.push(a[int(0, n - 2)]); a = shuf(a); } while (MODES(a).length !== 1); return a; };
    const outl = (n, lo, hi) => { let a; do { a = uniq(n - 1, lo, hi); } while (false); const o = Math.max(...a) + int(15, 40); a.push(o); return { a: shuf(a), o }; };
    const G = {
      "0-green-0": () => { const a = withMode(int(5, 7)); return { q: `What is the mode of ${a.join(", ")}?`, a: `${MODES(a)[0]}`, parts: [N(MODES(a)[0], "Mode")] }; },
      "0-green-1": () => { const a = uniq(int(5, 7), 1, 30); return { q: `What is the range of ${a.join(", ")}?`, a: `${Math.max(...a) - Math.min(...a)}`, parts: [N(Math.max(...a) - Math.min(...a), "Range")] }; },
      "0-green-2": () => { const a = uniq(pick([5, 7]), 1, 20); return { q: `Look at the ${a.length} cards. What is the median?`, a: `${MED(a)}`, parts: [N(MED(a), "Median")], graph: CARDS(a) }; },
      "0-yellow-0": () => { const a = uniq(pick([4, 6]), 1, 25); return { q: `What is the median of ${a.join(", ")}?`, a: `${MED(a)}`, parts: [N(MED(a), "Median")] }; },
      "0-yellow-1": () => { const a = uniq(5, -8, 12); if (Math.min(...a) >= 0) a[0] = -int(1, 6); return { q: `The temperatures were ${a.join(", ")} °C. What is the range?`, a: `${Math.max(...a) - Math.min(...a)} °C`, parts: [N(Math.max(...a) - Math.min(...a), "Range (°C)")] }; },
      "0-yellow-2": () => { let a; do { a = Array.from({ length: pick([7, 8]) }, () => int(1, 9)); } while (false); return { q: `What is the median of ${a.join(", ")}?`, a: `${MED(a)}`, parts: [N(MED(a), "Median")] }; },
      "0-red-0": () => { const s = int(2, 6), md = s + int(1, 3), rg = int(6, 10), L = s + rg, d = int(md, L - 1); return { q: `Five whole numbers have a mode of ${s}, a median of ${md} and a range of ${rg}. The smallest is ${s}. What is the largest?`, a: `${L}`, parts: [N(L, "Largest")] }; },
      "0-red-1": () => { let a, b, c, x; do { a = int(1, 6); b = int(a + 1, 10); x = int(b + 1, 14); c = int(x, 18); } while (c === x); return { q: `In order, four numbers are ${a}, ${b}, x and ${c}. The median is ${(b + x) / 2}. Find x.`, a: `${x}`, parts: [N(x, "x")] }; },
      "0-red-2": () => { const a = uniq(3, 2, 15), rg = int(Math.max(...a) - Math.min(...a) + 1, 20), x = Math.min(...a) + rg; return { q: `The range of ${a.join(", ")} and x is ${rg}. x is the largest. Find x.`, a: `${x}`, parts: [N(x, "x")] }; },
      "1-green-0": () => { const { a, o } = outl(5, 3, 15); return { q: `Which value is an outlier: ${a.join(", ")}?`, a: `${o}`, parts: [N(o, "Outlier")] }; },
      "1-green-1": () => { let a, o; do { ({ a, o } = outl(5, 1, 9)); } while (SUM(a) % 5); return { q: `What is the mean of ${SRT(a).join(", ")}?`, a: `${SUM(a) / 5}`, parts: [N(SUM(a) / 5, "Mean")] }; },
      "1-green-2": () => { const { a, o } = outl(5, 10, 20); return { q: `Look at the cards. Which card is the outlier?`, a: `${o}`, parts: [N(o, "Outlier")], graph: CARDS(a) }; },
      "1-yellow-0": () => { let a; do { a = [...uniq(4, 18, 28), int(80, 130)]; } while (SUM(a) % 5); return { q: `Five salaries (£1000s): ${SRT(a).join(", ")}. What is the mean salary in £1000s?`, a: `${SUM(a) / 5}`, parts: [N(SUM(a) / 5, "Mean (£1000s)")] }; },
      "1-yellow-1": () => { let a, o; do { ({ a, o } = outl(5, 10, 20)); } while ((SUM(a) - o) * 4 % 4 && false); const m = R2((SUM(a) - o) / 4); return { q: `Times (s): ${SRT(a).join(", ")}. What is the mean without the outlier?`, a: `${m}`, parts: [N(m, "Mean")] }; },
      "1-yellow-2": () => { let a; do { a = [...uniq(4, 3, 9), int(25, 45)]; } while (SUM(a) % 5 || SUM(a) / 5 <= MED(a)); return { q: `For ${SRT(a).join(", ")}, how much bigger is the mean than the median?`, a: `${SUM(a) / 5 - MED(a)}`, parts: [N(SUM(a) / 5 - MED(a), "How much bigger")] }; },
      "1-red-0": () => { let a, b, c, M, x; do { a = int(3, 9); b = int(a + 1, 12); c = int(b + 1, 15); M = int(12, 20); x = 4 * M - a - b - c; } while ((b + c) % 2 || x <= c); return { q: `In order, four numbers are ${a}, ${b}, ${c} and x. The median is ${(b + c) / 2} and the mean is ${M}. Find x.`, a: `${x}`, parts: [N(x, "x")] }; },
      "1-red-1": () => { let a, k, x; do { a = SRT(uniq(4, 1, 10)); k = int(2, 5); x = 5 * (MED([...a, 1000]) + k) - SUM(a); } while (x <= Math.max(...a)); return { q: `Five numbers are ${a.join(", ")} and x, where x is the largest. The mean is ${k} more than the median. Find x.`, a: `${x}`, parts: [N(x, "x")] }; },
      "1-red-2": () => { let n, m, o, M; do { n = int(5, 7); m = int(10, 18); o = int(40, 70); M = (n * m - o) / (n - 1); } while (M % 1 || M < 1); return { q: `${n} numbers have a mean of ${m}. An outlier of ${o} is removed. What is the new mean?`, a: `${M}`, parts: [N(M, "New mean")] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Which value appears most?", look: [/mode/] },
    "0-green-1": { how: 0, t: "Largest − smallest.", look: [/range/] },
    "0-green-2": { how: 1, t: "Order the cards first.", look: [/cards/] },
    "0-yellow-0": { how: 2, t: "Even number of values: halfway between the middle two.", look: [/median/] },
    "0-yellow-1": { how: 0, t: "Largest − smallest, careful with negatives.", look: [/temperatures/] },
    "0-yellow-2": { how: 2, t: "Order them all first.", look: [/median/] },
    "0-red-0": { how: 0, t: "Smallest + range = largest.", look: [/range/] },
    "0-red-1": { how: 2, t: "The median is halfway between the middle two.", look: [/median/] },
    "0-red-2": { how: 0, t: "Range = largest − smallest.", look: [/range/] },
    "1-green-0": { how: 0, t: "Which one is far from the rest?", look: [/outlier/] },
    "1-green-1": { how: 0, t: "Add them all, then divide.", look: [/mean/] },
    "1-green-2": { how: 0, t: "Which card is far from the rest?", look: [/cards/] },
    "1-yellow-0": { how: 0, t: "Total ÷ 5.", look: [/salaries/] },
    "1-yellow-1": { how: 2, t: "Leave out the outlier, then find the mean.", look: [/without/] },
    "1-yellow-2": { how: 0, t: "Find both, then subtract.", look: [/how much bigger/] },
    "1-red-0": { how: 0, t: "Total = mean × 4.", look: [/mean is/] },
    "1-red-1": { how: 0, t: "Find the median first; it doesn't depend on x.", look: [/more than the median/] },
    "1-red-2": { how: 2, t: "Old total minus the outlier, ÷ one fewer.", look: [/removed/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Averages generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: the range. Medium: the median. Hard: mean minus median.",
  make(level) {
    const R = U9.R, a = Array.from({ length: R(5, 8) }, () => R(1, 30));
    if (level === "easy") return { q: `What is the range of ${a.join(", ")}?`, ans: Math.max(...a) - Math.min(...a), work: `${Math.max(...a)} − ${Math.min(...a)}.` };
    if (level === "medium") return { q: `What is the median of ${a.join(", ")}?`, ans: MED(a), work: `In order: ${SRT(a).join(", ")}. Median ${MED(a)}.` };
    let b; do { b = Array.from({ length: 5 }, () => R(1, 20)); b[4] = R(40, 80); } while (SUM(b) % 5); return { q: `For ${b.join(", ")}, what is the mean minus the median?`, ans: R2(SUM(b) / 5 - MED(b)), work: `Mean ${SUM(b) / 5}, median ${MED(b)}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice cards and table", sub: "Chart 1: seven test scores. Table 2: six runners' times.", items: [
  { label: "Chart 1", spec: CARDS([12, 15, 9, 15, 18, 11, 25]) },
  { label: "Table 2", spec: TBL(["Runner", "Time (s)"], [["Ali", 13], ["Bea", 14], ["Cy", 14], ["Dev", 15], ["Ema", 16], ["Fin", 36]]) }] };

// ---------- Build it up: the median ----------
const BUILDUP = (() => {
  const R = U9.R;
  const mix = () => { const n = R(5, 8), s = new Set(); while (s.size < n) s.add(R(1, 30)); return { a: [...s] }; };
  const q = (M) => `Find the median of ${M.a.join(", ")}.`;
  const pic = (M) => CARDS(M.a);
  const s1 = (M) => ({ kind: "num", ans: Math.min(...M.a), label: "Smallest value", why: () => `In order: ${SRT(M.a).join(", ")}`, hint: "order them" });
  const s2 = (M) => ({ kind: "num", ans: M.a.length, label: "How many values?", why: () => "Count them.", hint: "count" });
  const s3 = (M) => ({ kind: "num", ans: (M.a.length + 1) / 2, label: "Position of the median", why: () => `(${M.a.length} + 1) ÷ 2`, hint: "(n + 1) ÷ 2" });
  const s4 = (M) => ({ kind: "num", ans: MED(M.a), label: "Median", why: () => `In order: ${SRT(M.a).join(", ")}`, hint: "the middle" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Order", "New: start with the smallest.", (M) => [s1(M)]),
    card("Count", "New: how many values?", (M) => [s1(M), s2(M)]),
    card("Where's the middle?", "New: (n + 1) ÷ 2.", (M) => [s2(M), s3(M)]),
    card("The median", "New: read it off.", (M) => [s2(M), s3(M), s4(M)]),
  ];
  return { 0: { title: "the median", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
