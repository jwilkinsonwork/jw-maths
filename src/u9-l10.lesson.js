// U9-L10 Changing mean, median, mode and range: lesson-specific interactive code
const SUM = (a) => a.reduce((x, y) => x + y, 0);
const R2 = (x) => +x.toFixed(2);
const SRT = (a) => [...a].sort((x, y) => x - y);
const MED = (a) => { const s = SRT(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const MODES = (a) => { const c = {}; a.forEach((x) => (c[x] = (c[x] || 0) + 1)); const m = Math.max(...Object.values(c)); return m < 2 ? [] : Object.keys(c).filter((k) => c[k] === m).map(Number).sort((x, y) => x - y); };
const MEAS = (a) => ({ mean: R2(SUM(a) / a.length), median: MED(a), mode: MODES(a).join(", ") || "none", range: R2(Math.max(...a) - Math.min(...a)) });

// ---------- explorer: the transformer ----------
function mountExplorer(host) {
  let f = [2, 4, 4, 6, 9], prev = null, nv = 5;
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><button type="button" data-op="+1">+1 to all</button><button type="button" data-op="-1">−1 to all</button><button type="button" data-op="*2">×2 all</button><button type="button" data-op="/2">÷2 all</button>
    <div class="u6x-ctl"><b>New card</b><button type="button" data-n="-1" aria-label="less">−</button><span data-nv></span><button type="button" data-n="1" aria-label="more">+</button><button type="button" data-add style="width:auto;padding:0 10px">Add</button></div><button type="button" data-rs>Reset</button></div>
    <div class="u6x-pic" style="grid-template-columns:1.2fr 1fr"><div data-g></div><div data-t></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  let last = "";
  function draw() {
    const now = MEAS(f), K = ["mean", "median", "mode", "range"];
    q("[data-nv]").textContent = nv;
    q("[data-g]").innerHTML = graph(CARDS(SRT(f).map((x) => R2(x)), { label: "in order" }), 560);
    q("[data-t]").innerHTML = graph(TBL(["", "Before", "Now"], K.map((k) => [k[0].toUpperCase() + k.slice(1), prev ? prev[k] : "–", now[k]]), { widths: [4, 3, 3], hl: prev ? K.map((k, i) => (String(prev[k]) !== String(now[k]) ? i : -1)).filter((i) => i >= 0) : [] }), 420);
    const same = prev ? K.filter((k) => String(prev[k]) === String(now[k])) : [];
    q("[data-why]").innerHTML = !prev ? "Press a button. Changed measures light up yellow." : `${last}: ${same.length ? `<b>${same.join(", ")}</b> stayed the same.` : "every measure changed."}`;
  }
  const act = (lab, fn) => { prev = MEAS(f); f = fn(f); last = lab; draw(); };
  host.querySelectorAll("[data-op]").forEach((b) => (b.onclick = () => { const op = b.dataset.op; act(b.textContent, (a) => a.map((x) => (op === "+1" ? x + 1 : op === "-1" ? x - 1 : op === "*2" ? x * 2 : x / 2))); }));
  host.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => { nv = Math.max(0, Math.min(40, nv + +b.dataset.n)); draw(); }));
  q("[data-add]").onclick = () => { if (f.length < 9) act(`Added ${nv}`, (a) => [...a, nv]); };
  q("[data-rs]").onclick = () => { f = [2, 4, 4, 6, 9]; prev = null; draw(); };
  draw();
}

// ---------- key words: animated visualisations ----------
const D0 = [2, 4, 4, 6, 9];
const KWVIZ = {
  mean: (t) => { const k = Math.floor(t / 1.5) % 2, a = k ? D0.map((x) => x + 3) : D0; return { spec: CARDS(a), cap: k ? "Add 3 to each: mean <b>8</b>" : "Mean <b>5</b>" }; },
  median: (t) => { const k = Math.floor(t / 1.5) % 2, a = k ? D0.map((x) => 2 * x) : D0; return { spec: CARDS(a, { hl: [2] }), cap: k ? "Double each: median <b>8</b>" : "Median <b>4</b>" }; },
  mode: (t) => { const k = Math.floor(t / 1.5) % 2, a = k ? D0.map((x) => x + 3) : D0; return { spec: CARDS(a, { hl: [1, 2] }), cap: k ? "Add 3: mode <b>7</b>" : "Mode <b>4</b>" }; },
  range: (t) => { const k = Math.floor(t / 1.5) % 3, a = [D0, D0.map((x) => x + 3), D0.map((x) => 2 * x)][k]; return { spec: CARDS(a, { hl: [0, 4] }), cap: [`Range <b>7</b>`, "Add 3: range still <b>7</b>", "Double: range <b>14</b>"][k] }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  transform: (t) => { const k = Math.floor(t / 1.6) % 3, a = [D0, D0.map((x) => x + 3), D0.map((x) => 2 * x)][k], m = MEAS(a); return { spec: CARDS(a, { hl: [2] }), step: ["start", "+3", "×2"][k], cap: `mean <b>${m.mean}</b>, median <b>${m.median}</b>, range <b>${m.range}</b>` }; },
  build: (t) => { const k = Math.floor(t / 1.3) % 4, S = [["?", "?", "?"], ["?", 5, "?"], [3, 5, "?"], [3, 5, 10]][k]; return { spec: CARDS(S, { hl: [1] }), step: ["start", "median", "ends", "done"][k], cap: ["Mean 6, median 5, range 7", "Median in the middle", "Ends add to 13…", "…and are 7 apart: <b>3, 5, 10</b>"][k] }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const N = (v, label) => ({ t: "num", v, label });
    const meanSet = (n, lo, hi) => { let a; do { a = SRT(Array.from({ length: n }, () => int(lo, hi))); } while (SUM(a) % n); return a; };
    const G = {
      "0-green-0": () => { const m = int(5, 30), k = int(2, 9); return { q: `The mean of some data is ${m}. Every value is increased by ${k}. What is the new mean?`, a: `${m + k}`, parts: [N(m + k, "New mean")] }; },
      "0-green-1": () => { const rg = int(4, 20), k = int(2, 9), op = pick(["increased", "decreased"]); return { q: `The range of some data is ${rg}. Every value is ${op} by ${k}. What is the new range?`, a: `${rg}`, parts: [N(rg, "New range")] }; },
      "0-green-2": () => { const a = SRT([int(1, 5), int(6, 9), int(10, 13), int(14, 17), int(18, 22)]), k = pick([2, 3]); return { q: `Look at the cards. Every value is multiplied by ${k}. What is the new median?`, a: `${k * a[2]}`, parts: [N(k * a[2], "New median")], graph: CARDS(a) }; },
      "0-yellow-0": () => { const rg = int(3, 12), k = int(2, 5); return { q: `Some data has a range of ${rg}. Every value is multiplied by ${k}. What is the new range?`, a: `${rg * k}`, parts: [N(rg * k, "New range")] }; },
      "0-yellow-1": () => { const a = SRT(Array.from({ length: 5 }, () => int(1, 15))), x = int(1, 15), b = [...a, x]; return { q: `The value ${x} is added to ${a.join(", ")}. What is the new median?`, a: `${MED(b)}`, parts: [N(MED(b), "New median")] }; },
      "0-yellow-2": () => { const a = meanSet(5, 3, 15), k = int(1, 3); return { q: `The data ${a.join(", ")} has a mean of ${SUM(a) / 5}. Every value is decreased by ${k}. What is the new mean?`, a: `${SUM(a) / 5 - k}`, parts: [N(SUM(a) / 5 - k, "New mean")] }; },
      "0-red-0": () => { const m = int(4, 15), k = int(2, 5), c = int(1, 9); return { q: `Some data has a mean of ${m}. Every value is multiplied by ${k}, then ${c} is added. What is the new mean?`, a: `${m * k + c}`, parts: [N(m * k + c, "New mean")] }; },
      "0-red-1": () => { const m = 2 * int(5, 15), c = int(1, 4); return { q: `Some data has a mean of ${m}. Every value is halved, then ${c} is subtracted. What is the new mean?`, a: `${m / 2 - c}`, parts: [N(m / 2 - c, "New mean")] }; },
      "0-red-2": () => { const m = int(6, 15), rg = pick([4, 6, 8, 10]), k = pick([1.5, 2.5, 3]); return { q: `Some data has a mean of ${m} and a range of ${rg}. Every value is multiplied by the same number, and the new range is ${rg * k}. What is the new mean?`, a: `${m * k}`, parts: [N(m * k, "New mean")] }; },
      "1-green-0": () => { const a = meanSet(int(4, 6), 2, 20); return { q: `${a.join(", ")} has a mean of ${SUM(a) / a.length}. What number could be added without changing the mean?`, a: `${SUM(a) / a.length}`, parts: [N(SUM(a) / a.length, "Number")] }; },
      "1-green-1": () => { const a = SRT(Array.from({ length: 5 }, () => int(1, 15))), x = a[4] + int(2, 10); return { q: `In ${a.join(", ")} the ${a[4]} is changed to ${x}. What is the new median?`, a: `${a[2]}`, parts: [N(a[2], "New median")] }; },
      "1-green-2": () => { const a = meanSet(5, 1, 15); return { q: `Look at the cards. What number could be added without changing the mean?`, a: `${SUM(a) / 5}`, parts: [N(SUM(a) / 5, "Number")], graph: CARDS(a) }; },
      "1-yellow-0": () => { const s = int(1, 8), md = s + int(1, 5), rg = int(md - s + 1, 15); return { q: `Three numbers have a median of ${md} and a range of ${rg}. The smallest is ${s}. What is the largest?`, a: `${s + rg}`, parts: [N(s + rg, "Largest")] }; },
      "1-yellow-1": () => { let a, b, c; do { a = int(1, 10); b = int(a, 12); c = int(b + 1, 20); } while ((a + b + c) % 3); return { q: `Three numbers have a mean of ${(a + b + c) / 3}, a median of ${b} and a range of ${c - a}. What is the largest?`, a: `${c}`, parts: [N(c, "Largest")] }; },
      "1-yellow-2": () => { let K, x, m; do { K = SRT([int(1, 9), int(1, 9), int(1, 9), int(1, 9)]); m = int(4, 9); x = 5 * m - SUM(K); } while (x <= K[3] || x > 25); return { q: `Five numbers have a mean of ${m}. Four of them are ${K.join(", ")}. The range is ${x - K[0]}. What is the fifth?`, a: `${x}`, parts: [N(x, "Fifth")] }; },
      "1-red-0": () => { let mo, md, m, rg, x; do { mo = int(1, 6); md = mo + int(1, 4); rg = int(md - mo + 2, 12); m = int(md, md + 4); x = 5 * m - (2 * mo + md + mo + rg); } while (x <= md || x >= mo + rg); return { q: `Five numbers have a mode of ${mo}, a median of ${md}, a mean of ${m} and a range of ${rg}. What is the fourth number in order?`, a: `${x}`, parts: [N(x, "Fourth")] }; },
      "1-red-1": () => { let mo, md, m, x, y; do { mo = int(1, 8); md = mo + int(1, 4); m = int(md, md + 5); x = 2 * md - mo; y = 4 * m - 2 * mo - x; } while (y <= x || x === mo); return { q: `Four numbers have a mode of ${mo}, a median of ${md} and a mean of ${m}. What is the largest?`, a: `${y}`, parts: [N(y, "Largest")] }; },
      "1-red-2": () => { const a = meanSet(5, 2, 15); return { q: `The mean of ${a.join(", ")} is ${SUM(a) / 5}. Two equal numbers are added and the mean doesn't change. What is each number?`, a: `${SUM(a) / 5}`, parts: [N(SUM(a) / 5, "Each")] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Every value moves up, so the mean does too.", look: [/increased/] },
    "0-green-1": { how: 0, t: "Both ends move the same amount.", look: [/range/] },
    "0-green-2": { how: 1, t: "Find the median, then multiply it.", look: [/cards/] },
    "0-yellow-0": { how: 1, t: "Multiplying stretches the range too.", look: [/multiplied/] },
    "0-yellow-1": { how: 2, t: "Put the new value in order. Six values: middle two.", look: [/added/] },
    "0-yellow-2": { how: 0, t: "Every value goes down, so the mean does too.", look: [/decreased/] },
    "0-red-0": { how: 1, t: "Multiply the mean, then add.", look: [/multiplied/] },
    "0-red-1": { how: 1, t: "Halve the mean, then subtract.", look: [/halved/] },
    "0-red-2": { how: 1, t: "What was the range multiplied by?", look: [/new range/] },
    "1-green-0": { how: 0, t: "A value equal to the mean.", look: [/without changing/] },
    "1-green-1": { how: 1, t: "Does the middle value move?", look: [/changed/] },
    "1-green-2": { how: 0, t: "Find the mean of the cards.", look: [/cards/] },
    "1-yellow-0": { how: 2, t: "Smallest + range.", look: [/range/] },
    "1-yellow-1": { how: 2, t: "Ends add to total − median, and are the range apart.", look: [/mean/] },
    "1-yellow-2": { how: 2, t: "Total = mean × 5.", look: [/fifth/] },
    "1-red-0": { how: 2, t: "Mode twice at the start; largest = smallest + range.", look: [/mode/] },
    "1-red-1": { how: 2, t: "Mode twice; the median is halfway between the middle two.", look: [/mode/] },
    "1-red-2": { how: 0, t: "Values equal to the mean don't change it.", look: [/Two equal/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Change it generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: add to every value. Medium: multiply every value. Hard: build a set.",
  make(level) {
    const R = U9.R, P = U9.pick;
    if (level === "easy") { const m = R(5, 30), k = R(2, 9), w = P(["mean", "range"]); return { q: `The ${w} of some data is ${m}. Every value is increased by ${k}. What is the new ${w}?`, ans: w === "mean" ? m + k : m, work: w === "mean" ? `${m} + ${k}.` : "Adding doesn't change the range." }; }
    if (level === "medium") { const m = R(3, 15), k = R(2, 5), w = P(["mean", "range", "median"]); return { q: `The ${w} of some data is ${m}. Every value is multiplied by ${k}. What is the new ${w}?`, ans: m * k, work: `${m} × ${k}.` }; }
    let a, b, c; do { a = R(1, 10); b = R(a, 12); c = R(b + 1, 20); } while ((a + b + c) % 3); return { q: `Three numbers have a mean of ${(a + b + c) / 3}, a median of ${b} and a range of ${c - a}. What is the smallest?`, ans: a, work: `Total ${a + b + c}. Ends add to ${a + c} and are ${c - a} apart: ${a} and ${c}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice cards and table", sub: "Chart 1: five values with a mean of 8. Table 2: six test scores.", items: [
  { label: "Chart 1", spec: CARDS([4, 6, 6, 9, 15]) },
  { label: "Table 2", spec: TBL(["Student", "Score"], [["A", 12], ["B", 14], ["C", 14], ["D", 17], ["E", 18], ["F", 21]]) }] };

// ---------- Build it up: build three numbers ----------
const BUILDUP = (() => {
  const R = U9.R;
  const mix = () => { let a, b, c; do { a = R(1, 10); b = R(a + 1, 12); c = R(b + 1, 22); } while ((a + b + c) % 3); return { a, b, c, m: (a + b + c) / 3 }; };
  const q = (M) => `Three numbers have a mean of ${M.m}, a median of ${M.b} and a range of ${M.c - M.a}. Find them.`;
  const pic = (M) => CARDS(["?", M.b, "?"], { hl: [1] });
  const s1 = (M) => ({ kind: "num", ans: 3 * M.m, label: "Total", why: () => `${M.m} × 3`, hint: "mean × how many" });
  const s2 = (M) => ({ kind: "num", ans: M.a + M.c, label: "Smallest + largest", why: () => `${3 * M.m} − ${M.b}`, hint: "total − median" });
  const s3 = (M) => ({ kind: "num", ans: M.c, label: "Largest", why: () => `(${M.a + M.c} + ${M.c - M.a}) ÷ 2`, hint: "they add to the sum and are the range apart" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("The total", "New: mean × how many.", (M) => [s1(M)]),
    card("The ends", "New: take away the median.", (M) => [s1(M), s2(M)]),
    card("The largest", "New: use the range.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "total =", ans: 3 * M.m, why: () => "Mean × 3.", hint: "multiply" },
        { kind: "num", pre: "smallest =", ans: M.a, why: () => "Ends add up, and are the range apart.", hint: "halfway" },
        { kind: "num", pre: "largest =", ans: M.c, why: () => "Smallest + range.", hint: "add the range" }] }] }; } },
  ];
  return { 1: { title: "building a data set", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
