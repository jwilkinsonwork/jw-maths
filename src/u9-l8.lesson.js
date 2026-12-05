// U9-L8 Means from frequency tables: lesson-specific interactive code
const SUM = (a) => a.reduce((x, y) => x + y, 0);
const R2 = (x) => +x.toFixed(2);
const FTJ = (head, data, o = {}) => { const fx = o.fx, rows = data.map(([v, f]) => [v, f, ...(fx ? [o.hide === "fx" ? "?" : v * f] : [])]);
  if (o.total) rows.push(["Total", SUM(data.map((d) => d[1])), ...(fx ? [o.hide ? "?" : SUM(data.map(([v, f]) => v * f))] : [])]);
  return TBL([head, "Frequency", ...(fx ? [`${head} × frequency`] : [])], rows, o.hl ? { hl: o.hl } : {}); };
const PETS8 = [[0, 5], [1, 8], [2, 4], [3, 3]];

// ---------- explorer: the table builder ----------
function mountExplorer(host) {
  const v = { f: [5, 8, 4, 3, 0] };
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${v.f.map((_, i) => `<div class="u6x-ctl"><b style="min-width:auto">${i} pet${i === 1 ? "" : "s"}</b><button type="button" data-d="${i}:-1" aria-label="less">−</button><span data-n="${i}"></span><button type="button" data-d="${i}:1" aria-label="more">+</button></div>`).join("")}</div>
    <div class="u7x-side" style="grid-template-columns:minmax(0,1fr) 170px"><div class="u6x-pic"><div data-t></div><div data-g></div></div>
    <div class="u6x-read"><div class="u6pw"><b>People</b><span data-p></span></div><div class="u6pp"><b>Pets</b><span data-tt></span></div><div class="u6pw"><b>Mean</b><span data-m></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const D = v.f.map((f, i) => [i, f]), P = SUM(v.f), T = SUM(D.map(([a, b]) => a * b)), m = P ? R2(T / P) : 0;
    v.f.forEach((f, i) => (q(`[data-n="${i}"]`).textContent = f));
    q("[data-t]").innerHTML = graph(FTJ("Pets", D, { fx: true, total: true }), 360);
    q("[data-g]").innerHTML = graph(BC(["0", "1", "2", "3", "4"], v.f, { xt: "Pets", yt: "Frequency", ystep: Math.max(...v.f) > 12 ? 2 : 1 }), 360);
    q("[data-p]").textContent = P; q("[data-tt]").textContent = T; q("[data-m]").textContent = P ? `${T} ÷ ${P} = ${m}` : "–";
    q("[data-why]").innerHTML = !P ? "Nobody yet: add some frequencies." : m === 2 ? "A mean of exactly <b>2</b>: 2 pets each if they were shared out." : `The third column counts the pets in each row. ${T} pets shared between ${P} people is <b>${m}</b> each.`;
  }
  host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { const [i, d] = b.dataset.d.split(":").map(Number); v.f[i] = Math.min(15, Math.max(0, v.f[i] + d)); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "frequency table": (t) => ({ spec: FTJ("Pets", PETS8), cap: "Values on the left, <b>how many</b> on the right" }),
  frequency: (t) => { const k = Math.floor(t / 1.2) % 4; return { spec: FTJ("Pets", PETS8, { hl: [k] }), cap: `<b>${PETS8[k][1]}</b> people have ${k} pet${k === 1 ? "" : "s"}` }; },
  mean: (t) => ({ spec: FTJ("Pets", PETS8, { fx: true, total: true }), cap: "25 pets ÷ 20 people = <b>1.25</b>" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  read: (t) => { const k = Math.floor(t / 1.1) % 5; return { spec: FTJ("Pets", PETS8, { hl: k < 4 ? [k] : [0, 1, 2, 3] }), step: k < 4 ? `${k} pets` : "all", cap: k < 4 ? `${PETS8[k][1]} people have ${k} pet${k === 1 ? "" : "s"}` : "5 + 8 + 4 + 3 = <b>20</b> people" }; },
  fxmean: (t) => { const k = Math.floor(t / 1.6) % 3; return { spec: FTJ("Pets", PETS8, { fx: k > 0, total: k > 1 }), step: ["values", "× frequency", "totals"][k], cap: ["Each row is a value repeated", "2 pets × 4 people = <b>8</b> pets", "25 ÷ 20 = <b>1.25</b>"][k] }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const N = (v, label) => ({ t: "num", v, label });
    const THEMES = [["Pets", "people", "pet", 0], ["Goals", "matches", "goal", 0], ["Siblings", "people", "sibling", 0], ["Children", "families", "child", 1], ["Shoe size", "people", "size", 3]];
    const tab = (k, lo = 2, hi = 9) => { const [h, who, unit, start] = pick(THEMES); const D = Array.from({ length: k }, (_, i) => [start + i, int(lo, hi)]); return { h, who, unit, D, F: D.map((d) => d[1]), V: D.map((d) => d[0]) }; };
    const say = (T) => T.D.map(([v, f]) => `${v}: ${f}`).join(", ");
    const fxs = (T) => SUM(T.D.map(([v, f]) => v * f));
    const nice = (k, den) => { let T; do { T = tab(k); } while (!Number.isInteger(R2((fxs(T) / SUM(T.F)) * 100)) || (den && SUM(T.F) % den)); return T; };
    const G = {
      "0-green-0": () => { const T = tab(int(3, 4)); return { q: `A frequency table of ${T.h.toLowerCase()} shows ${say(T)}. How many ${T.who} are there?`, a: `${SUM(T.F)}`, parts: [N(SUM(T.F), "Total frequency")] }; },
      "0-green-1": () => { const T = tab(int(3, 5)), k = int(0, T.D.length - 1); return { q: `${T.h}: ${say(T)}. How many ${T.who} had exactly ${T.V[k]}?`, a: `${T.F[k]}`, parts: [N(T.F[k], "Frequency")] }; },
      "0-green-2": () => { const T = tab(4, 2, 10); return { q: `Look at the frequency table. How many ${T.who} are there altogether?`, a: `${SUM(T.F)}`, parts: [N(SUM(T.F), "Total frequency")], graph: FTJ(T.h, T.D) }; },
      "0-yellow-0": () => { const T = tab(4, 1, 10), k = int(1, 2); const s = SUM(T.F.slice(k)); return { q: `${T.h}: ${say(T)}. How many ${T.who} had ${T.V[k]} or more?`, a: `${s}`, parts: [N(s, "How many")] }; },
      "0-yellow-1": () => { let T, k; do { T = tab(4, 1, 12); k = int(0, 3); } while (!Number.isInteger((100 * T.F[k]) / SUM(T.F))); return { q: `${T.h}: ${say(T)}. What percentage of the ${T.who} had ${T.V[k]}?`, a: `${(100 * T.F[k]) / SUM(T.F)}%`, parts: [N((100 * T.F[k]) / SUM(T.F), "Percentage")] }; },
      "0-yellow-2": () => { const T = tab(4, 2, 9), k = int(0, 3), tot = SUM(T.F); const shown = T.D.map(([v, f], i) => `${v}: ${i === k ? "x" : f}`).join(", "); return { q: `${T.h}: ${shown}. There are ${tot} ${T.who} altogether. Find x.`, a: `${T.F[k]}`, parts: [N(T.F[k], "x")] }; },
      "0-red-0": () => { let T, k, p; do { T = tab(4, 2, 12); k = int(1, 3); p = (100 * T.F[k]) / SUM(T.F); } while (!Number.isInteger(p) || p % 5); const shown = T.D.map(([v, f], i) => `${v}: ${i === 0 ? "a" : f}`).join(", "); return { q: `${T.h}: ${shown}. ${p}% of the ${T.who} had ${T.V[k]}. Find a.`, a: `${T.F[0]}`, parts: [N(T.F[0], "a")] }; },
      "0-red-1": () => { let T, k, d, x; do { T = tab(4, 1, 9); k = int(1, 3); d = pick([2, 3, 4, 5]); const rest = SUM(T.F) - T.F[k]; x = rest / (d - 1); T.F[k] = x; T.D[k][1] = x; } while (!Number.isInteger(x) || x < 1); const shown = T.D.map(([v, f], i) => `${v}: ${i === k ? "x" : f}`).join(", "); return { q: `${T.h}: ${shown}. ${d === 2 ? "Half" : `1/${d}`} of the ${T.who} had ${T.V[k]}. Find x.`, a: `${x}`, parts: [N(x, "x")] }; },
      "0-red-2": () => { let F; do { F = Array.from({ length: 6 }, () => int(1, 9)); } while (new Set(F).size < 6 || SUM(F) % 5); const n = SUM(F), top = F.indexOf(Math.max(...F)) + 1; return { q: `A dice is rolled ${n} times. The frequencies of 1 to 5 are ${F.slice(0, 5).join(", ")}. Which score came up most often?`, a: `${top}`, parts: [N(top, "Score")] }; },
      "1-green-0": () => { const T = tab(3, 1, 8); return { q: `${T.h}: ${say(T)}. What is the total of all the data?`, a: `${fxs(T)}`, parts: [N(fxs(T), "Total")] }; },
      "1-green-1": () => { const n = pick([10, 20, 25, 40, 50]); let t; do { t = int(n / 2, 3 * n); } while (!Number.isInteger(R2((t / n) * 100))); return { q: `${t} goals were scored in ${n} matches. What is the mean number of goals per match?`, a: `${R2(t / n)}`, parts: [N(R2(t / n), "Mean")] }; },
      "1-green-2": () => { let D; do { D = [[1, int(1, 6)], [2, int(1, 6)], [3, int(1, 6)]]; } while (!Number.isInteger((SUM(D.map(([v, f]) => v * f)) * 100) / SUM(D.map((d) => d[1])))); const m = R2(SUM(D.map(([v, f]) => v * f)) / SUM(D.map((d) => d[1]))); return { q: `Look at the frequency table. What is the mean score?`, a: `${m}`, parts: [N(m, "Mean")], graph: FTJ("Score", D, { fx: true, total: true, hide: "tot" }) }; },
      "1-yellow-0": () => { const T = nice(4, 0); const m = R2(fxs(T) / SUM(T.F)); return { q: `${T.h}: ${say(T)}. What is the mean?`, a: `${m}`, parts: [N(m, "Mean")] }; },
      "1-yellow-1": () => { const T = nice(4, 10); const m = R2(fxs(T) / SUM(T.F)); return { q: `${T.h}: ${say(T)}. What is the mean?`, a: `${m}`, parts: [N(m, "Mean")] }; },
      "1-yellow-2": () => { const T = nice(5, 0); const m = R2(fxs(T) / SUM(T.F)); return { q: `${T.h}: ${say(T)}. What is the mean?`, a: `${m}`, parts: [N(m, "Mean")] }; },
      "1-red-0": () => { let F, m, x; do { F = [int(3, 9), int(2, 8), int(1, 4)]; m = pick([1, 1.5]); x = (F[0] + 2 * F[1] + 3 * F[2]) / m - SUM(F); } while (!Number.isInteger(x) || x < 1); return { q: `Goals: 0: x matches, 1: ${F[0]}, 2: ${F[1]}, 3: ${F[2]}. The mean is ${m} goals per match. Find x.`, a: `${x}`, parts: [N(x, "x")] }; },
      "1-red-1": () => { let a, b, m, x; do { a = int(1, 5); b = int(2, 6); m = pick([2.2, 2.25, 2.4, 2.5, 2.6, 2.75]); x = (m * (a + b) - a - 2 * b) / (3 - m); } while (!Number.isInteger(+x.toFixed(9)) || x < 1); x = Math.round(x); return { q: `Scores: 1: ${a} people, 2: ${b}, 3: x. The mean score is ${m}. Find x.`, a: `${x}`, parts: [N(x, "x")] }; },
      "1-red-2": () => { let F, x, y, n; do { F = [int(1, 5), int(1, 5), int(1, 5), int(1, 5)]; n = pick([20, 24, 30]); const s = n - SUM(F), need = 3.5 * n - (F[0] + 2 * F[1] + 3 * F[2] + 4 * F[3]); y = need - 5 * s; x = s - y; } while (!Number.isInteger(y) || y < 1 || x < 1); return { q: `A dice is rolled ${n} times. 1: ${F[0]} times, 2: ${F[1]}, 3: ${F[2]}, 4: ${F[3]}, 5: x, 6: y. x + y = ${x + y} and the mean is 3.5. Find y.`, a: `${y}`, parts: [N(y, "y")] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Add the frequencies, not the values.", look: [/How many/] },
    "0-green-1": { how: 0, t: "Find that row's frequency.", look: [/exactly/] },
    "0-green-2": { how: 0, t: "Add the frequency column.", look: [/table/] },
    "0-yellow-0": { how: 1, t: "Which rows count? Add their frequencies.", look: [/or more/] },
    "0-yellow-1": { how: 2, t: "That frequency out of the total.", look: [/percentage/] },
    "0-yellow-2": { how: 0, t: "The total minus the frequencies you know.", look: [/Find x/] },
    "0-red-0": { how: 2, t: "Use the percentage to find the total first.", look: [/%/] },
    "0-red-1": { how: 2, t: "x is that fraction of (the others + x).", look: [/Find x/] },
    "0-red-2": { how: 0, t: "Find the frequency of 6 first.", look: [/dice/] },
    "1-green-0": { how: 0, t: "Value × frequency for each row, then add.", look: [/total/] },
    "1-green-1": { how: 1, t: "Total ÷ how many.", look: [/goals were scored/] },
    "1-green-2": { how: 1, t: "Total of the third column ÷ total frequency.", look: [/table/] },
    "1-yellow-0": { how: 2, t: "Multiply, add, then divide by the total frequency.", look: [/mean/] },
    "1-yellow-1": { how: 2, t: "Divide by the people, not the rows.", look: [/mean/] },
    "1-yellow-2": { how: 2, t: "Check: the mean must be between the smallest and largest values.", look: [/mean/] },
    "1-red-0": { how: 1, t: "The total goals ÷ the total matches = the mean.", look: [/Find x/] },
    "1-red-1": { how: 1, t: "Write the total and the count using x.", look: [/Find x/] },
    "1-red-2": { how: 1, t: "Total of the scores = 3.5 × the rolls.", look: [/dice/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Frequency table generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: how many. Medium: the total of the data. Hard: the mean.",
  make(level) {
    const R = U9.R; let D, n, t;
    do { D = [[0, R(1, 9)], [1, R(1, 9)], [2, R(1, 9)], [3, R(1, 9)]]; n = SUM(D.map((d) => d[1])); t = SUM(D.map(([v, f]) => v * f)); } while (!Number.isInteger((t * 100) / n));
    const txt = D.map(([v, f]) => `${v}: ${f}`).join(", ");
    if (level === "easy") return { q: `Goals: ${txt}. How many matches were played?`, ans: n, work: `Add the frequencies: ${n}.` };
    if (level === "medium") return { q: `Goals: ${txt}. How many goals were scored altogether?`, ans: t, work: `${D.map(([v, f]) => `${v} × ${f}`).join(" + ")} = ${t}.` };
    return { q: `Goals: ${txt}. What is the mean number of goals per match?`, ans: R2(t / n), work: `${t} ÷ ${n} = ${R2(t / n)}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice tables", sub: "Table 1: goals in a team's matches. Table 2: ages of the members of a club.", items: [
  { label: "Table 1", spec: FTJ("Goals", [[0, 3], [1, 6], [2, 5], [3, 4], [4, 2]]) },
  { label: "Table 2", spec: FTJ("Age", [[11, 4], [12, 7], [13, 6], [14, 3]]) }] };

// ---------- Build it up: the mean from a table ----------
const BUILDUP = (() => {
  const R = U9.R;
  const mix = () => { let D, n, t; do { D = [[0, R(1, 8)], [1, R(1, 8)], [2, R(1, 8)], [3, R(1, 8)]]; n = SUM(D.map((d) => d[1])); t = SUM(D.map(([v, f]) => v * f)); } while (!Number.isInteger((t * 100) / n)); return { D, n, t, m: R2(t / n) }; };
  const pic = (M) => FTJ("Pets", M.D, { fx: true, hide: "fx" });
  const q = (M) => "What is the mean number of pets?";
  const s1 = (M) => ({ kind: "num", ans: M.D[2][1] * 2, label: "2 pets × frequency", why: () => `2 × ${M.D[2][1]}`, hint: "value × frequency" });
  const s2 = (M) => ({ kind: "num", ans: M.t, label: "Total pets", why: () => M.D.map(([v, f]) => v * f).join(" + "), hint: "add the third column" });
  const s3 = (M) => ({ kind: "num", ans: M.n, label: "Total people", why: () => M.D.map((d) => d[1]).join(" + "), hint: "add the frequencies" });
  const s4 = (M) => ({ kind: "num", ans: M.m, label: "Mean", why: () => `${M.t} ÷ ${M.n}`, hint: "total ÷ people" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("One row", "New: value × frequency.", (M) => [s1(M)]),
    card("Total pets", "New: add the third column.", (M) => [s1(M), s2(M)]),
    card("Total people", "New: add the frequencies.", (M) => [s2(M), s3(M)]),
    card("The mean", "New: divide.", (M) => [s2(M), s3(M), s4(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "total pets =", ans: M.t, why: () => "Value × frequency, then add.", hint: "third column" },
        { kind: "num", pre: "people =", ans: M.n, why: () => "Add the frequencies.", hint: "frequency column" },
        { kind: "num", pre: "mean =", ans: M.m, why: () => "Divide.", hint: "total ÷ people" }] }] }; } },
  ];
  return { 1: { title: "the mean from a table", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
