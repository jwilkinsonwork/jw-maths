// U9-L11 Averages from bar charts and frequency tables: lesson-specific interactive code
const SUM = (a) => a.reduce((x, y) => x + y, 0);
const R2 = (x) => +x.toFixed(2);
const EXPAND = (D) => D.flatMap(([v, f]) => Array(f).fill(v));
const MEDD = (D) => { const a = EXPAND(D), n = a.length; return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : NaN; };
const MODED = (D) => { const m = Math.max(...D.map((d) => d[1])); const v = D.filter((d) => d[1] === m && m > 0).map((d) => d[0]); return v; };
const RANGED = (D) => { const v = D.filter((d) => d[1] > 0).map((d) => d[0]); return v.length ? Math.max(...v) - Math.min(...v) : NaN; };
const EXACT = (D, k) => (SUM(D.map(([v, f]) => v * f)) * k) % SUM(D.map((d) => d[1])) === 0;
const MEAND = (D) => R2(SUM(D.map(([v, f]) => v * f)) / SUM(D.map((d) => d[1])));
const BARD = (head, D, o = {}) => BC(D.map((d) => String(d[0])), D.map((d) => d[1]), { xt: head, yt: "Frequency", ystep: Math.max(...D.map((d) => d[1])) > 12 ? 2 : 1, ...o });
const RTD = (head, D, run = true, hl) => { let c = 0; return TBL([head, "Frequency", ...(run ? ["Running total"] : [])], D.map(([v, f]) => { c += f; return [v, f, ...(run ? [c] : [])]; }), hl ? { hl } : {}); };
const PETS11 = [[0, 3], [1, 6], [2, 5], [3, 4], [4, 2]];

// ---------- explorer: the chart reader ----------
function mountExplorer(host) {
  const v = { f: [3, 6, 5, 4, 2, 0] };
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${v.f.map((_, i) => `<div class="u6x-ctl" style="padding:4px 8px"><b style="min-width:auto">${i}</b><button type="button" data-d="${i}:-1" aria-label="less" style="width:32px;height:32px">−</button><span data-n="${i}" style="min-width:28px;font-size:22px"></span><button type="button" data-d="${i}:1" aria-label="more" style="width:32px;height:32px">+</button></div>`).join("")}</div>
    <div class="u7x-side" style="grid-template-columns:minmax(0,1fr) 170px"><div class="u6x-pic" style="grid-template-columns:1.3fr 1fr"><div data-g></div><div data-t></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Mode</b><span data-mo></span></div><div class="u6pw"><b>Median</b><span data-md></span></div><div class="u6pp"><b>Range</b><span data-rg></span></div><div class="u6pw"><b>Mean</b><span data-mn></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const D = v.f.map((f, i) => [i, f]), n = SUM(v.f), mo = MODED(D);
    v.f.forEach((f, i) => (q(`[data-n="${i}"]`).textContent = f));
    q("[data-g]").innerHTML = graph(BARD("Pets", D, { colors: D.map((d) => (mo.includes(d[0]) ? "accent2" : "accent1")) }), 420);
    q("[data-t]").innerHTML = graph(RTD("Pets", D), 300);
    q("[data-mo]").textContent = n ? mo.join(", ") : "–"; q("[data-md]").textContent = n ? MEDD(D) : "–"; q("[data-rg]").textContent = n ? RANGED(D) : "–"; q("[data-mn]").textContent = n ? MEAND(D) : "–";
    q("[data-why]").innerHTML = !n ? "Add some data." : `${n} values: the median is at position ${(n + 1) / 2}. The running total first reaches it at <b>${MEDD(D)}</b>${n % 2 ? "" : " (or between two values)"}. The mode is the value under the tallest bar, not its height.`;
  }
  host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { const [i, d] = b.dataset.d.split(":").map(Number); v.f[i] = Math.min(15, Math.max(0, v.f[i] + d)); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  mode: (t) => ({ spec: BARD("Pets", PETS11, { colors: PETS11.map((d) => (d[0] === 1 ? "accent2" : "accent1")) }), cap: "Tallest bar: the mode is <b>1 pet</b>, not 6" }),
  median: (t) => ({ spec: RTD("Pets", PETS11, true, [2]), cap: "Running total passes 10 at <b>2 pets</b>" }),
  range: (t) => ({ spec: BARD("Pets", PETS11, { colors: PETS11.map((d) => (d[0] === 0 || d[0] === 4 ? "accent2" : "accent1")) }), cap: "Range: 4 − 0 = <b>4</b> pets" }),
  "frequency table": (t) => ({ spec: RTD("Pets", PETS11, false), cap: "Values and how often they appear" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  barsavg: (t) => { const k = Math.floor(t / 1.5) % 3, H = [[1], [0, 4], [2]][k]; return { spec: BARD("Pets", PETS11, { colors: PETS11.map((d) => (H.includes(d[0]) ? "accent2" : "accent1")) }), step: ["mode", "range", "median"][k], cap: ["Mode: <b>1</b>", "Range: <b>4</b>", "Median: <b>2</b>"][k] }; },
  tableavg: (t) => { const k = Math.floor(t / 1.5) % 2; return { spec: RTD("Score", [[1, 4], [2, 7], [3, 5], [4, 3], [5, 1]], k === 1, k ? [1] : []), step: k ? "running total" : "table", cap: k ? "10th and 11th: <b>2</b>" : "20 scores: where is the middle?" }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const N = (v, label) => ({ t: "num", v, label });
    const mk = (k, start = 0, lo = 1, hi = 9) => { let D; do { D = Array.from({ length: k }, (_, i) => [start + i, int(lo, hi)]); } while (MODED(D).length !== 1); return D; };
    const say = (D) => D.map(([v, f]) => `${v}: ${f}`).join(", ");
    const G = {
      "0-green-0": () => { const D = mk(4), w = pick(["pets", "goals", "siblings"]); return { q: `A bar chart of ${w} shows ${say(D)}. What is the mode?`, a: `${MODED(D)[0]}`, parts: [N(MODED(D)[0], "Mode")] }; },
      "0-green-1": () => { const a = int(1, 6), b = a + int(3, 9); return { q: `A bar chart shows scores from ${a} to ${b}, with every bar above zero. What is the range of the scores?`, a: `${b - a}`, parts: [N(b - a, "Range")] }; },
      "0-green-2": () => { const D = mk(5); return { q: `Look at the bar chart. What is the modal number of goals?`, a: `${MODED(D)[0]}`, parts: [N(MODED(D)[0], "Mode")], graph: BARD("Goals", D) }; },
      "0-yellow-0": () => { const D = mk(5, 0, 1, 8); return { q: `A bar chart shows ${say(D)}. What is the median?`, a: `${MEDD(D)}`, parts: [N(MEDD(D), "Median")] }; },
      "0-yellow-1": () => { const D = mk(4, 1, 1, 6); return { q: `A bar chart shows ${say(D)}. What is the median?`, a: `${MEDD(D)}`, parts: [N(MEDD(D), "Median")] }; },
      "0-yellow-2": () => { let D; do { D = mk(3, 1, 1, 7); } while (!EXACT(D, 10)); return { q: `A bar chart shows ${say(D)}. What is the mean?`, a: `${MEAND(D)}`, parts: [N(MEAND(D), "Mean")] }; },
      "0-red-0": () => { const D = mk(4, 1, 1, 8), k = int(1, 2), n = SUM(D.map((d) => d[1])); const shown = D.map(([v, f], i) => `${v}: ${i === k ? "x" : f}`).join(", "); return { q: `A bar chart of ${n} values shows ${shown}. Find x.`, a: `${D[k][1]}`, parts: [N(D[k][1], "x")] }; },
      "0-red-1": () => { let D, k, x; do { D = mk(4, 0, 2, 8); k = int(1, 3); x = Math.max(...D.filter((_, i) => i !== k).map((d) => d[1])) + 1; } while (x > 15); const shown = D.map(([v, f], i) => `${v}: ${i === k ? "x" : f}`).join(", "); return { q: `A bar chart shows ${shown}. The mode is ${D[k][0]}, and only ${D[k][0]}. What is the smallest x can be?`, a: `${x}`, parts: [N(x, "Smallest x")] }; },
      "0-red-2": () => { let a, b, c, best; do { a = int(3, 7); b = int(3, 7); c = int(2, 5); best = -1; for (let k = 0; k <= 20; k++) if (MEDD([[0, a], [1, b], [2, c], [3, k]]) === 1) best = k; } while (best < 1); return { q: `A bar chart of goals shows 0: ${a}, 1: ${b}, 2: ${c}, 3: k. The median is 1. What is the largest k can be?`, a: `${best}`, parts: [N(best, "Largest k")] }; },
      "1-green-0": () => { const D = mk(4); return { q: `A table shows ${say(D)}. What is the mode?`, a: `${MODED(D)[0]}`, parts: [N(MODED(D)[0], "Mode")] }; },
      "1-green-1": () => { const s = int(1, 6), D = mk(4, s); return { q: `A table shows ${say(D)}. What is the range?`, a: `${RANGED(D)}`, parts: [N(RANGED(D), "Range")] }; },
      "1-green-2": () => { const D = mk(4, 1, 1, 6); return { q: `Look at the table. What is the median score?`, a: `${MEDD(D)}`, parts: [N(MEDD(D), "Median")], graph: RTD("Score", D, false) }; },
      "1-yellow-0": () => { const D = mk(4, 1, 2, 9); return { q: `A table shows ${say(D)}. What is the median?`, a: `${MEDD(D)}`, parts: [N(MEDD(D), "Median")] }; },
      "1-yellow-1": () => { const D = mk(4, 0, 2, 9); return { q: `A table shows ${say(D)}. What is the median?`, a: `${MEDD(D)}`, parts: [N(MEDD(D), "Median")] }; },
      "1-yellow-2": () => { let D; do { D = mk(4, 1, 1, 8); } while (!EXACT(D, 100)); return { q: `A table shows ${say(D)}. What is the mean?`, a: `${MEAND(D)}`, parts: [N(MEAND(D), "Mean")] }; },
      "1-red-0": () => { let a, b, c, x; do { a = int(1, 5); b = int(2, 7); c = int(1, 4); x = -1; for (let k = 1; k <= 25; k++) { const D = [[1, a], [2, b], [3, k], [4, c]]; if (MODED(D).length === 1 && MODED(D)[0] === 3 && MEDD(D) === 3) { x = k; break; } } } while (x < 0); return { q: `A table shows 1: ${a}, 2: ${b}, 3: x, 4: ${c}. The mode is 3 and the median is 3. What is the smallest x can be?`, a: `${x}`, parts: [N(x, "Smallest x")] }; },
      "1-red-1": () => { let D, k, M; do { D = [[0, int(1, 5)], [1, int(2, 7)], [2, int(2, 7)], [3, int(2, 8)]]; k = int(1, 6); M = MEDD([[0, D[0][1]], [1, D[1][1]], [2, D[2][1]], [3, D[3][1] + k]]); } while (M === MEDD(D)); return { q: `A table shows ${say(D)}. ${k === 1 ? "One more person" : `${k} more people`} with a value of 3 ${k === 1 ? "is" : "are"} added. What is the new median?`, a: `${M}`, parts: [N(M, "New median")] }; },
      "1-red-2": () => { let a, b, m, x; do { a = int(1, 5); b = int(1, 6); m = pick([1.8, 2.2, 2.25, 2.4, 2.5, 2.6, 2.75]); x = (m * (a + b) - a - 3 * b) / (2 - m); } while (!Number.isInteger(+x.toFixed(9)) || x < 1); x = Math.round(x); return { q: `A table shows 1: ${a}, 2: x, 3: ${b}. The mean is ${m}. Find x.`, a: `${x}`, parts: [N(x, "x")] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "The value with the biggest frequency.", look: [/mode/] },
    "0-green-1": { how: 1, t: "Largest value − smallest value.", look: [/range/] },
    "0-green-2": { how: 0, t: "Read the value under the tallest bar.", look: [/bar chart/] },
    "0-yellow-0": { how: 2, t: "Total frequency, middle position, count along.", look: [/median/] },
    "0-yellow-1": { how: 2, t: "Even total? Halfway between two values.", look: [/median/] },
    "0-yellow-2": { how: 2, t: "Σ value × frequency ÷ Σ frequency.", look: [/mean/] },
    "0-red-0": { how: 2, t: "The frequencies add to the total.", look: [/Find x/] },
    "0-red-1": { how: 0, t: "x must beat every other frequency.", look: [/only/] },
    "0-red-2": { how: 2, t: "Try values of k and find the middle.", look: [/largest k/] },
    "1-green-0": { how: 0, t: "Biggest frequency: give its value.", look: [/mode/] },
    "1-green-1": { how: 0, t: "Largest value − smallest value.", look: [/range/] },
    "1-green-2": { how: 1, t: "Add a running total.", look: [/table/] },
    "1-yellow-0": { how: 1, t: "Running total to the middle position.", look: [/median/] },
    "1-yellow-1": { how: 1, t: "Even total: halfway between two values.", look: [/median/] },
    "1-yellow-2": { how: 2, t: "Σ value × frequency ÷ Σ frequency.", look: [/mean/] },
    "1-red-0": { how: 1, t: "Try values of x: check the mode and the median each time.", look: [/smallest x/] },
    "1-red-1": { how: 1, t: "New total, new middle position.", look: [/added/] },
    "1-red-2": { how: 2, t: "Write the total and the count using x.", look: [/Find x/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Chart averages generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: the mode. Medium: the median. Hard: the mean.",
  make(level) {
    const R = U9.R; let D; do { D = [[0, R(1, 9)], [1, R(1, 9)], [2, R(1, 9)], [3, R(1, 9)]]; } while (MODED(D).length !== 1 || !EXACT(D, 100));
    const txt = D.map(([v, f]) => `${v}: ${f}`).join(", ");
    if (level === "easy") return { q: `Goals: ${txt}. What is the mode?`, ans: MODED(D)[0], work: "The value with the biggest frequency." };
    if (level === "medium") return { q: `Goals: ${txt}. What is the median?`, ans: MEDD(D), work: `Running total: ${D.reduce((a, d) => [...a, (a[a.length - 1] || 0) + d[1]], []).join(", ")}.` };
    return { q: `Goals: ${txt}. What is the mean?`, ans: MEAND(D), work: `${SUM(D.map(([v, f]) => v * f))} ÷ ${SUM(D.map((d) => d[1]))}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice chart and table", sub: "Chart 1: goals in 20 matches. Table 2: siblings of 20 students.", items: [
  { label: "Chart 1", spec: BARD("Goals", [[0, 4], [1, 6], [2, 5], [3, 3], [4, 2]]) },
  { label: "Table 2", spec: RTD("Siblings", [[0, 3], [1, 9], [2, 5], [3, 2], [5, 1]], false) }] };

// ---------- Build it up: the median from a table ----------
const BUILDUP = (() => {
  const R = U9.R;
  const mix = () => { const D = [[1, R(1, 8)], [2, R(1, 8)], [3, R(1, 8)], [4, R(1, 8)]]; return { D, n: SUM(D.map((d) => d[1])) }; };
  const q = () => "What is the median score?";
  const pic = (M) => RTD("Score", M.D, false);
  const s1 = (M) => ({ kind: "num", ans: M.n, label: "Total frequency", why: () => M.D.map((d) => d[1]).join(" + "), hint: "add the frequencies" });
  const s2 = (M) => ({ kind: "num", ans: (M.n + 1) / 2, label: "Middle position", why: () => `(${M.n} + 1) ÷ 2`, hint: "(n + 1) ÷ 2" });
  const s3 = (M) => ({ kind: "num", ans: MEDD(M.D), label: "Median", why: () => `Running total: ${M.D.reduce((a, d) => [...a, (a[a.length - 1] || 0) + d[1]], []).join(", ")}`, hint: "running total" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("How many?", "New: total frequency.", (M) => [s1(M)]),
    card("Where's the middle?", "New: (n + 1) ÷ 2.", (M) => [s1(M), s2(M)]),
    card("The median", "New: a running total.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "n =", ans: M.n, why: () => "Add the frequencies.", hint: "add" },
        { kind: "num", pre: "position =", ans: (M.n + 1) / 2, why: () => "(n + 1) ÷ 2.", hint: "middle" },
        { kind: "num", pre: "median =", ans: MEDD(M.D), why: () => "Use a running total.", hint: "running total" }] }] }; } },
  ];
  return { 1: { title: "the median from a table", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
