// U9-L3 Representing data: lesson-specific interactive code
const SUM = (a) => a.reduce((x, y) => x + y, 0);
const G4 = ["0–9", "10–19", "20–29", "30–39"];

// ---------- explorer: the bar chart builder ----------
function mountExplorer(host) {
  const v = { f: [3, 8, 6, 2], bad: -1, by: 0, picked: -1 };
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${G4.map((g, i) => `<div class="u6x-ctl"><b style="min-width:auto">${g}</b><button type="button" data-d="${i}:-1" aria-label="less">−</button><span data-n="${i}"></span><button type="button" data-d="${i}:1" aria-label="more">+</button></div>`).join("")}
    <button type="button" data-bad>🎲 Make a mistake</button></div>
    <div class="u7x-side"><div class="u6x-pic"><div data-t></div><div data-g></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Total (tally)</b><span data-tt></span></div><div class="u6pw"><b>Total (bars)</b><span data-tb></span></div><div class="u6pp"><b>Mistake</b><span data-m></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const bars = v.f.map((x, i) => (i === v.bad ? Math.max(0, x + v.by) : x));
    G4.forEach((_, i) => (q(`[data-n="${i}"]`).textContent = v.f[i]));
    q("[data-t]").innerHTML = graph(TAL(["Score", "Tally", "Frequency"], G4.map((g, i) => [g, v.f[i], v.f[i]])), 360);
    q("[data-g]").innerHTML = graph(BC(G4, bars, { xt: "Score", yt: "Frequency", gap: false, ystep: 1 }), 360);
    q("[data-tt]").textContent = SUM(v.f); q("[data-tb]").textContent = SUM(bars);
    q("[data-m]").innerHTML = v.bad < 0 ? "none" : `<span style="display:flex;gap:4px;flex-wrap:wrap">${G4.map((g, i) => `<button type="button" data-p="${i}" style="padding:2px 6px;font-size:13px">${g}</button>`).join("")}</span>`;
    host.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { v.picked = +b.dataset.p; q("[data-why]").innerHTML = v.picked === v.bad ? `✓ Yes: the tally says <b>${v.f[v.bad]}</b> but the bar shows <b>${bars[v.bad]}</b>.` : "Not that one: check that bar against the tally again."; }));
    if (v.picked < 0) q("[data-why]").innerHTML = v.bad < 0 ? "The bar heights match the tally chart, and the bars touch because the score groups have no gaps." : "One bar is wrong. Compare every bar with the tally, then pick the group.";
  }
  host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { const [i, d] = b.dataset.d.split(":").map(Number); v.f[i] = Math.min(15, Math.max(0, v.f[i] + d)); v.bad = -1; v.picked = -1; draw(); }));
  q("[data-bad]").onclick = () => { v.bad = Math.floor(Math.random() * 4); v.by = [-2, -1, 1, 2, 3][Math.floor(Math.random() * 5)]; if (v.f[v.bad] + v.by < 0) v.by = 2; v.picked = -1; draw(); };
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "bar chart": (t) => { const k = 1 + (Math.floor(t / 0.7) % 8); return { spec: BC(G4, [3, 8, 6, 2].map((x) => Math.min(x, k)), { xt: "Score", gap: false, ystep: 1, ymax: 8 }), cap: "The <b>height</b> of each bar is its frequency" }; },
  frequency: (t) => { const k = Math.floor(t / 1.3) % 4; return { spec: BC(G4, [3, 8, 6, 2], { xt: "Score", gap: false, ystep: 1, top: true }), cap: `${G4[k]}: frequency <b>${[3, 8, 6, 2][k]}</b>` }; },
  "grouped data": (t) => ({ spec: BC(G4, [3, 8, 6, 2], { xt: "Score", gap: false, ystep: 1 }), cap: "Grouped data: the bars <b>touch</b>" }),
  "class interval": (t) => { const k = Math.floor(t / 1.2) % 4; return { spec: BC(G4, [3, 8, 6, 2], { xt: "Score", gap: false, ystep: 1, colors: G4.map((_, i) => (i === k ? "accent2" : "accent1")) }), cap: `Class interval <b>${G4[k]}</b>` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  bars: (t) => { const k = 1 + (Math.floor(t / 0.6) % 8); return { spec: BC(G4, [3, 8, 6, 2].map((x) => Math.min(x, k)), { xt: "Score", yt: "Frequency", gap: false, ystep: 1, ymax: 8 }), step: `${k}`, cap: "Each bar rises to its <b>frequency</b>" }; },
  mistakes: (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: BC(G4, k ? [3, 8, 6, 2] : [3, 8, 9, 2], { xt: "Score", yt: "Frequency", gap: false, ystep: 1, colors: G4.map((_, i) => (i === 2 && !k ? "accent2" : "accent1")) }), step: k ? "fixed" : "wrong", cap: k ? "Redrawn to match the tally: <b>6</b>" : "Tally says 6, bar shows <b>9</b>" }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const G = {
      "0-green-0": () => { const s = pick([2, 4, 10]), a = s * int(1, 6); return { q: `The frequency axis goes up in ${s}s. A bar ends halfway between ${a} and ${a + s}. What is its frequency?`, a: `${a + s / 2}`, parts: [{ t: "num", v: a + s / 2, label: "Frequency" }] }; },
      "0-green-1": () => { const g = int(1, 4), s = int(0, 4), grp = pick(G4); return { q: `A tally chart shows ${grp} with ${g} gate${g > 1 ? "s" : ""} and ${s} single mark${s === 1 ? "" : "s"}. How tall should its bar be?`, a: `${5 * g + s}`, parts: [{ t: "num", v: 5 * g + s, label: "Height" }] }; },
      "0-green-2": () => { const F = G4.map(() => 2 * int(1, 7) + (r() < 0.4 ? 1 : 0)), k = int(0, 3); return { q: `Look at the bar chart. How many people took ${G4[k]} minutes?`, a: `${F[k]}`, parts: [{ t: "num", v: F[k], label: "Frequency" }], graph: BC(G4, F, { xt: "Time (minutes)", yt: "Frequency", gap: false, ystep: 2 }) }; },
      "0-yellow-0": () => { let F; do { F = G4.map(() => int(2, 14)); } while (new Set(F).size < 4); const a = F.indexOf(Math.max(...F)), b = F.indexOf(Math.min(...F)); return { q: `The bars are ${G4.map((g, i) => `${g}: ${F[i]}`).join(", ")}. How many values are there altogether? How many more are in ${G4[a]} than in ${G4[b]}?`, a: `${SUM(F)}; ${F[a] - F[b]}`, parts: [{ t: "num", v: SUM(F), label: "Total" }, { t: "num", v: F[a] - F[b], label: "How many more" }] }; },
      "0-yellow-1": () => { const T = pick([30, 40, 45, 50]); let F; do { F = [int(3, 12), int(6, 16), int(3, 12)]; } while (SUM(F) >= T - 1); return { q: `${T} people were asked. The bars show 0–9: ${F[0]}, 10–19: ${F[1]}, 20–29: ${F[2]}. The bar for 30–39 is missing. How tall should it be?`, a: `${T - SUM(F)}`, parts: [{ t: "num", v: T - SUM(F), label: "Height" }] }; },
      "0-yellow-2": () => { let F; do { F = G4.map(() => int(2, 12)); } while ((100 * (F[0] + F[1])) % SUM(F)); return { q: `The bars are ${G4.map((g, i) => `${g}: ${F[i]}`).join(", ")}. What percentage of the values are less than 20?`, a: `${(100 * (F[0] + F[1])) / SUM(F)}%`, parts: [{ t: "num", v: (100 * (F[0] + F[1])) / SUM(F), label: "Percentage" }] }; },
      "0-red-0": () => { const s = pick([5, 10]), a = s * int(1, 4), n = int(1, s - 1); return { q: `The frequency axis goes 0, ${s}, ${2 * s}, ${3 * s}, … A bar ends ${n}/${s} of the way from ${a} to ${a + s}. What is its frequency?`, a: `${a + n}`, parts: [{ t: "num", v: a + n, label: "Frequency" }] }; },
      "0-red-1": () => { const a = int(3, 9), x = int(3, 9), m = pick([2, 3]); return { q: `The bars for 0–9, 10–19 and 20–29 are ${a}, x and ${m}x. The total is ${a + x + m * x}. Find x.`, a: `${x}`, parts: [{ t: "num", v: x, label: "x" }] }; },
      "0-red-2": () => { const a = int(4, 10), d = int(1, 4); return { q: `The 10–19 bar is twice the 0–9 bar. The 20–29 bar is ${d} less than the 10–19 bar. The total is ${5 * a - d}. How tall is the 0–9 bar?`, a: `${a}`, parts: [{ t: "num", v: a, label: "0–9 bar" }] }; },
      "1-green-0": () => { const [c1, c2] = pick([["red", "blue"], ["cat", "dog"], ["tea", "coffee"]]), a = int(4, 12), b = int(4, 12), wrongFirst = r() < 0.5; return { q: `A tally chart shows ${c1} ${a} and ${c2} ${b}. On the bar chart the ${c1} bar reaches ${wrongFirst ? a + 1 : a} and the ${c2} bar reaches ${wrongFirst ? b : b - 1}. Which bar is wrong?`, a: wrongFirst ? c1 : c2, parts: [{ t: "choice", opts: [c1[0].toUpperCase() + c1.slice(1), c2[0].toUpperCase() + c2.slice(1)], v: wrongFirst ? 0 : 1, label: "Wrong bar" }] }; },
      "1-green-1": () => { const s = pick([2, 5, 10]), k = int(2, 4), labs = Array.from({ length: 7 }, (_, i) => i * s).filter((_, i) => i !== k); return { q: `A frequency axis is numbered ${labs.join(", ")}. Which number is missing?`, a: `${k * s}`, parts: [{ t: "num", v: k * s, label: "Missing" }] }; },
      "1-green-2": () => { const F = G4.map(() => int(2, 10)), k = int(0, 3), by = pick([-2, -1, 1, 2, 3]), bars = F.map((x, i) => (i === k ? Math.max(1, x + by) : x)); return { q: `The tally chart says ${G4.map((g, i) => `${g}: ${F[i]}`).join(", ")}. Look at the bar chart. Which bar is wrong? By how much?`, a: `${G4[k]}; ${Math.abs(bars[k] - F[k])}`, parts: [{ t: "choice", opts: G4, v: k, label: "Wrong bar" }, { t: "num", v: Math.abs(bars[k] - F[k]), label: "By" }], graph: BC(G4, bars, { xt: "Time (minutes)", yt: "Frequency", gap: false, ystep: 1 }) }; },
      "1-yellow-0": () => { const T = pick([30, 40, 50]), F = [int(4, 10), int(4, 10), int(4, 10), int(2, 6)]; if (SUM(F) >= T) return G["1-yellow-0"](); return { q: `A chart says ${T} people were asked. The bars are ${F.join(", ")}. How many people are missing from the chart?`, a: `${T - SUM(F)}`, parts: [{ t: "num", v: T - SUM(F), label: "Missing" }] }; },
      "1-yellow-1": () => { const a = int(10, 13), w = 4, gap = int(1, 3), b = a + w + gap; return { q: `The groups on a bar chart are ${a}–${a + w - 1}, ${b}–${b + w - 1} and ${b + w}–${b + 2 * w - 1}. How many whole-number ages between ${a} and ${b + 2 * w - 1} have no group?`, a: `${gap}`, parts: [{ t: "num", v: gap, label: "Ages" }] }; },
      "1-yellow-2": () => { const s = pick([2, 4]), a = s * int(2, 5), who = pick(["Zoe", "Sam", "Ali"]); return { q: `The axis goes up in ${s}s. ${who} reads a bar that ends halfway between ${a} and ${a + s} as ${a + 0.5}. What should it be?`, a: `${a + s / 2}`, parts: [{ t: "num", v: a + s / 2, label: "Frequency" }] }; },
      "1-red-0": () => { const F = [int(4, 9), int(5, 10), int(3, 6), int(2, 5)], k = pick([2, 3]), d = pick([2, 3, 4]), bars = F.map((x, i) => (i === k ? x + d : x)); return { q: `Sam's bars are ${bars.join(", ")}, but his tally chart total is ${SUM(F)}. Exactly one bar is ${d} too tall. The tally says 20–29 is ${F[2]} and 30–39 is ${F[3]}. Which group's bar is wrong? What is the correct height?`, a: `${G4[k]}; ${F[k]}`, parts: [{ t: "choice", opts: ["20–29", "30–39"], v: k - 2, label: "Wrong bar" }, { t: "num", v: F[k], label: "Correct height" }] }; },
      "1-red-1": () => { const a = int(3, 6), b = int(5, 9), c = int(4, 8), dup = int(1, 3); return { q: `Ella groups ages as 0–5, 5–10 and 10–15, and draws bars of ${a}, ${b} and ${c}. ${dup === 1 ? "One person was" : `${dup} people were`} aged exactly 5 or 10 and counted twice. How many people were really asked?`, a: `${a + b + c - dup}`, parts: [{ t: "num", v: a + b + c - dup, label: "People" }] }; },
      "1-red-2": () => { const k = int(3, 5), labs = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((x) => x !== k), at = int(k + 1, 7), who = pick(["Mo", "Ella", "Ben"]); return { q: `${who}'s frequency axis is numbered ${labs.slice(0, 8).join(", ")}: ${who === "Ella" ? "she" : "he"} skipped ${k}. The bar for blue reaches the line labelled ${at}. What is the real frequency?`, a: `${at - 1}`, parts: [{ t: "num", v: at - 1, label: "Frequency" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Halfway between two gridlines.", look: [/halfway/] },
    "0-green-1": { how: 2, t: "Gates are 5.", look: [/gate/] },
    "0-green-2": { how: 0, t: "Work out each gridline first, then read across.", look: [/bar chart/] },
    "0-yellow-0": { how: 1, t: "Add for the total, subtract to compare.", look: [/bars are/] },
    "0-yellow-1": { how: 2, t: "Add the bars, then subtract from the total.", look: [/missing/] },
    "0-yellow-2": { how: 1, t: "The bars below 20, out of the total, as a percentage.", look: [/percentage/] },
    "0-red-0": { how: 0, t: "Each gap is worth the step; how far up is it?", look: [/of the way/] },
    "0-red-1": { how: 2, t: "Write an equation for the total.", look: [/total is/] },
    "0-red-2": { how: 2, t: "Call the 0–9 bar a. Write the others using a.", look: [/twice/] },
    "1-green-0": { how: 0, t: "Compare each bar with its tally.", look: [/tally chart shows/] },
    "1-green-1": { how: 2, t: "The steps should all be equal.", look: [/numbered/] },
    "1-green-2": { how: 0, t: "Read every bar and compare.", look: [/tally chart says/] },
    "1-yellow-0": { how: 1, t: "Add the bars and compare with the total.", look: [/missing/] },
    "1-yellow-1": { how: 2, t: "Which numbers between the groups are skipped?", look: [/groups/] },
    "1-yellow-2": { how: 2, t: "What is each step worth?", look: [/halfway/] },
    "1-red-0": { how: 1, t: "Check the bars against the tally values you know.", look: [/too tall/] },
    "1-red-1": { how: 2, t: "Overlaps count people twice.", look: [/counted twice/] },
    "1-red-2": { how: 2, t: "After the skipped number, each label is 1 too big.", look: [/skipped/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Bar chart generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: read a bar. Medium: a missing bar. Hard: a percentage.",
  make(level) {
    const R = U9.R, P = U9.pick, F = G4.map(() => R(2, 12));
    if (level === "easy") { const k = R(0, 3); return { q: `Look at the bar chart. What is the frequency for ${G4[k]}?`, ans: F[k], spec: BC(G4, F, { xt: "Score", gap: false, ystep: 2 }), work: `Read across from the top of the ${G4[k]} bar: ${F[k]}.` }; }
    if (level === "medium") { const T = SUM(F) + 0; return { q: `${T} people were asked. The bars for 0–9, 10–19 and 20–29 are ${F[0]}, ${F[1]} and ${F[2]}. How tall is the bar for 30–39?`, ans: F[3], work: `${T} − ${F[0] + F[1] + F[2]} = ${F[3]}.` }; }
    let H; do { H = G4.map(() => R(2, 12)); } while ((100 * (H[2] + H[3])) % SUM(H)); return { q: `The bars are ${G4.map((g, i) => `${g}: ${H[i]}`).join(", ")}. What percentage of the values are 20 or more?`, ans: (100 * (H[2] + H[3])) / SUM(H), work: `${H[2] + H[3]} out of ${SUM(H)} = ${(100 * (H[2] + H[3])) / SUM(H)}%.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice chart and table", sub: "Chart 1 and Table 2 show the same survey of phone use. One of them has a mistake.", items: [
  { label: "Chart 1", spec: BC(["0–29", "30–59", "60–89", "90–119"], [4, 12, 9, 1], { xt: "Minutes on a phone", yt: "Frequency", gap: false, ystep: 2 }) },
  { label: "Table 2", spec: TAL(["Minutes", "Tally", "Frequency"], [["0–29", 4, 4], ["30–59", 12, 12], ["60–89", 8, 8], ["90–119", 1, 1]]) }] };

// ---------- Build it up: add a missing bar ----------
const BUILDUP = (() => {
  const R = U9.R, P = U9.pick;
  const mix = () => { const F = [R(3, 10), R(5, 13), R(3, 10), R(2, 9)], T = SUM(F); return { F, T }; };
  const pic = (M) => BC(G4, [M.F[0], M.F[1], M.F[2], "?"], { xt: "Score", gap: false, ystep: 1, hide: [3] });
  const q = (M) => `${M.T} people took the test. How tall should the bar for 30–39 be?`;
  const s1 = (M) => ({ kind: "num", ans: M.F[1], label: "Read the 10–19 bar", why: () => `It reaches ${M.F[1]}.`, hint: "read across" });
  const s2 = (M) => ({ kind: "num", ans: M.F[0] + M.F[1] + M.F[2], label: "Total of the three bars you can see", why: () => `${M.F[0]} + ${M.F[1]} + ${M.F[2]}`, hint: "add" });
  const s3 = (M) => ({ kind: "num", ans: M.F[3], label: "Height of the 30–39 bar", why: () => `${M.T} − ${M.F[0] + M.F[1] + M.F[2]}`, hint: "subtract from the total" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Read a bar", "New: read across from the top.", (M) => [s1(M)]),
    card("Add the bars", "New: the total you can see.", (M) => [s1(M), s2(M)]),
    card("The missing bar", "New: subtract from the total.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "three bars =", ans: M.F[0] + M.F[1] + M.F[2], why: () => "Add.", hint: "add" },
        { kind: "num", pre: "30–39 =", ans: M.F[3], why: () => "Subtract.", hint: "total minus" }] }] }; } },
  ];
  return { 0: { title: "a missing bar", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
