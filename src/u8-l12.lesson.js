// U8-L12 Percentage change with speed, distance and time: lesson-specific interactive code
const r3 = (x) => Math.round(x * 1000) / 1000;
const d = (x) => `${r3(x)}`;
const pc = (m) => { const p = r3((m - 1) * 100); return p === 0 ? "no change" : p > 0 ? `+ ${r3(p)}%` : `− ${r3(-p)}%`; };

// ---------- explorer: the speed dial ----------
function mountExplorer(host) {
  const v = { p: 25, f: 1 };
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><button type="button" data-f="0" style="font-weight:800">Fix the time</button><button type="button" data-f="1" style="font-weight:800">Fix the distance</button>
    <div class="u6x-ctl"><b style="min-width:auto">Speed change (%)</b><button type="button" data-d="-5" aria-label="less">−</button><span data-n></span><button type="button" data-d="5" aria-label="more">+</button></div></div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,400px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Speed multiplier</b><span data-m></span></div><div class="u6pw"><b>Other multiplier</b><span data-o></span></div><div class="u6pp"><b>Change in the other</b><span data-c></span></div><div class="u6pw"><b>Check</b><span data-k></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const m = 1 + v.p / 100, inv = v.f === 1, o = inv ? 1 / m : m, S0 = 40, S1 = r3(S0 * m);
    host.querySelectorAll("[data-f]").forEach((b) => b.classList.toggle("primary", +b.dataset.f === v.f)); q("[data-n]").textContent = v.p > 0 ? `+${v.p}` : `${v.p}`;
    q("[data-g]").innerHTML = graph(PT(["Speed (km/h)", inv ? "Time (hours)" : "Distance (km)"], inv ? [[S0, 3], [S1, d(3 * o)]] : [[S0, 120], [S1, d(120 * o)]], { down: [{ from: 0, to: 1, t: `× ${d(m)}` }] }), 400);
    q("[data-m]").textContent = `× ${d(m)} (${pc(m)})`; q("[data-o]").textContent = inv ? `× 1/${d(m)} = × ${d(o)}` : `× ${d(m)}`;
    q("[data-c]").textContent = pc(o); q("[data-k]").textContent = inv ? `${d(S1)} × ${d(3 * o)} = 120 km` : `${d(S1)} × 3 = ${d(120 * o)} km`;
    q("[data-why]").innerHTML = inv ? `The distance is fixed, so the time gets the <b>reciprocal</b> multiplier. A ${pc(m)} speed change gives a <b>${pc(o)}</b> time change.` : "The time is fixed, so the distance gets the <b>same</b> multiplier as the speed.";
  }
  host.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { v.f = +b.dataset.f; draw(); }));
  host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { v.p = Math.min(100, Math.max(-50, v.p + +b.dataset.d)); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  multiplier: (t) => { const [p, m] = [["+ 20%", 1.2], ["− 25%", 0.75], ["+ 15%", 1.15], ["− 10%", 0.9]][Math.floor(t / 1.4) % 4]; return { spec: PT(["Change", "Multiplier"], [[p, m]]), cap: `${p}: <b>× ${m}</b>` }; },
  "percentage change": (t) => { const k = Math.floor(t / 2) % 2; return { spec: PT(["Before", "After"], [[k ? 80 : 40, k ? 60 : 50]]), cap: k ? "80 → 60: <b>− 25%</b>" : "40 → 50: <b>+ 25%</b>" }; },
  "directly proportional": (t) => ({ spec: PT(["Speed (km/h)", "Distance (km)"], [[50, 100], [60, 120]], { down: [{ from: 0, to: 1, t: "× 1.2" }] }), cap: "Fixed time: both <b>× 1.2</b>" }),
  "inversely proportional": (t) => ({ spec: PT(["Speed (km/h)", "Time (hours)"], [[40, 2], [50, 1.6]], { down: [{ from: 0, to: 1, t: "× 1.25" }] }), cap: "Fixed distance: time <b>× 0.8</b>" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  direct: (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: PT(["Speed (km/h)", "Distance (km)"], [[50, 100], [60, k ? 120 : "?"]], { down: [{ from: 0, to: 1, t: "× 1.2" }] }), step: k ? "× 1.2" : "+ 20%", cap: k ? "Distance <b>+ 20%</b> too" : "Speed <b>+ 20%</b>" }; },
  inverse: (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: PT(["Speed (km/h)", "Time (hours)"], [[40, 2], [50, k ? 1.6 : "?"]], { down: [{ from: 0, to: 1, t: "× 1.25" }] }), step: k ? "× 0.8" : "+ 25%", cap: k ? "Time × 0.8: <b>− 20%</b>" : "Speed <b>+ 25%</b>" }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const PAIRS = [[25, 0.8, 20], [50, 2 / 3, 33.333], [100, 0.5, 50], [60, 0.625, 37.5], [-20, 1.25, 25], [-50, 2, 100], [-37.5, 1.6, 60], [-60, 2.5, 150]];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const G = {
      "0-green-0": () => { const p = pick([5, 10, 15, 20, 25, 30, 40, 50]), up = r() < 0.6; return { q: `What do you multiply by to ${up ? "increase" : "decrease"} an amount by ${p}%?`, a: d(1 + (up ? p : -p) / 100), parts: [{ t: "num", v: r3(1 + (up ? p : -p) / 100), label: "Multiplier" }] }; },
      "0-green-1": () => { const p = pick([10, 20, 25, 50]), s = pick([40, 60, 80, 100, 120]), up = r() < 0.5; return { q: `${up ? "Increase" : "Decrease"} ${s} km/h by ${p}%.`, a: `${d(s * (1 + (up ? p : -p) / 100))} km/h`, parts: [{ t: "num", v: r3(s * (1 + (up ? p : -p) / 100)), label: "Speed (km/h)" }] }; },
      "0-green-2": () => { const p = pick([10, 20, 25, 50]), s = pick([40, 50, 60, 80]), h = pick([2, 3]); const m = 1 + p / 100; return { q: `Look at the table. The time is fixed. The speed goes up by ${p}%. Find the new distance.`, a: `${d(s * h * m)} km`, parts: [{ t: "num", v: r3(s * h * m), label: "Distance (km)" }], graph: PT(["Speed (km/h)", "Distance (km)"], [[s, s * h], [r3(s * m), "?"]], { down: [{ from: 0, to: 1, t: `× ${d(m)}` }] }) }; },
      "0-yellow-0": () => { const s = pick([20, 30, 40, 50]), h = pick([2, 3, 4]), p = pick([10, 20, 30]); return { q: `A cyclist rides at ${s} km/h for ${h} hours. For the same time, her speed goes down by ${p}%. How far does she go now? By what percentage has the distance gone down?`, a: `${d(s * h * (1 - p / 100))} km; ${p}%`, parts: [{ t: "num", v: r3(s * h * (1 - p / 100)), label: "Distance (km)" }, { t: "num", v: p, label: "Down by (%)" }] }; },
      "0-yellow-1": () => { const D = pick([8, 6, 10, 12]), M = pick([40, 30, 60, 20]), p = pick([25, 50, 10]); return { q: `A runner covers ${D} km in ${M} minutes. She runs for ${p}% longer at the same speed. How far does she run?`, a: `${d(D * (1 + p / 100))} km`, parts: [{ t: "num", v: r3(D * (1 + p / 100)), label: "Distance (km)" }] }; },
      "0-yellow-2": () => { const p = pick([5, 15, 25, 35]), D = pick([200, 100, 160, 240]); return { q: `The time is fixed. The speed goes up by ${p}%. What is the multiplier for the distance? A car went ${D} km before. How far does it go now?`, a: `${d(1 + p / 100)}; ${d(D * (1 + p / 100))} km`, parts: [{ t: "num", v: r3(1 + p / 100), label: "Multiplier" }, { t: "num", v: r3(D * (1 + p / 100)), label: "Distance (km)" }] }; },
      "0-red-0": () => { const [D, h] = pick([[300, 4], [240, 3], [400, 5], [200, 4]]), p = pick([25, 10, 20]); return { q: `A train travels ${D} km in ${h} hours. Its time is cut by ${p}% at the same speed. What is the multiplier? How far does it go?`, a: `${d(1 - p / 100)}; ${d(D * (1 - p / 100))} km`, parts: [{ t: "num", v: r3(1 - p / 100), label: "Multiplier" }, { t: "num", v: r3(D * (1 - p / 100)), label: "Distance (km)" }] }; },
      "0-red-1": () => { const [a, b] = pick([[20, 10], [10, 10], [50, 20], [20, 50], [10, 20]]), m = (1 + a / 100) * (1 + b / 100); return { q: `A car's speed goes up by ${a}% and it drives for ${b}% longer. By what percentage does the distance go up?`, a: `${d((m - 1) * 100)}%`, parts: [{ t: "num", v: r3((m - 1) * 100), label: "Up by (%)" }] }; },
      "0-red-2": () => { const [D1, D2] = pick([[150, 180], [80, 100], [200, 250], [120, 150], [160, 200]]); return { q: `In the same time, a car's distance goes from ${D1} km to ${D2} km. By what percentage did its speed go up?`, a: `${d((D2 / D1 - 1) * 100)}%`, parts: [{ t: "num", v: r3((D2 / D1 - 1) * 100), label: "Up by (%)" }] }; },
      "1-green-0": () => { const [m, rm] = pick([[1.25, 0.8], [2, 0.5], [0.8, 1.25], [1.6, 0.625], [0.5, 2], [4, 0.25]]); return { q: `The distance is fixed. The speed is multiplied by ${m}. What is the time multiplied by?`, a: `${rm}`, parts: [{ t: "num", v: rm, label: "Time multiplier" }] }; },
      "1-green-1": () => { const [p, rm] = pick([[25, 0.8], [100, 0.5], [60, 0.625]]), T = pick([2, 3, 4, 5]); return { q: `A journey takes ${T} hours. The speed goes up by ${p}% for the same distance. What is the new time, in hours?`, a: d(T * rm), parts: [{ t: "num", v: r3(T * rm), label: "Hours" }] }; },
      "1-green-2": () => { const [s, s2] = pick([[40, 50], [40, 80], [50, 40], [80, 100]]), T = pick([2, 3, 4]); return { q: "Look at the table. The distance is fixed. Find the new time, in hours.", a: d((T * s) / s2), parts: [{ t: "num", v: r3((T * s) / s2), label: "Hours" }], graph: PT(["Speed (km/h)", "Time (hours)"], [[s, T], [s2, "?"]], { down: [{ from: 0, to: 1, t: `× ${d(s2 / s)}` }] }) }; },
      "1-yellow-0": () => { const [p, rm] = pick([[50, 2 / 3], [25, 0.8], [100, 0.5], [20, 5 / 6]]), T = pick([3, 6, 9, 12].filter((t) => Number.isInteger(r3(t * rm)) || (t * rm * 10) % 1 === 0)); return { q: `A journey takes ${T} hours. The speed goes up by ${p}% for the same distance. What is the new time, in hours?`, a: d(T * rm), parts: [{ t: "num", v: r3(T * rm), label: "Hours" }] }; },
      "1-yellow-1": () => { const [p, , q2] = pick(PAIRS.filter(([p, , q2]) => p > 0 && Number.isInteger(q2 * 2))); return { q: `The speed goes up by ${p}% for the same distance. By what percentage does the time go down?`, a: `${q2}%`, parts: [{ t: "num", v: q2, label: "Down by (%)" }] }; },
      "1-yellow-2": () => { const [p, , q2] = pick(PAIRS.filter(([p]) => p < 0)); return { q: `The speed goes down by ${-p}% for the same distance. By what percentage does the time go up?`, a: `${q2}%`, parts: [{ t: "num", v: q2, label: "Up by (%)" }] }; },
      "1-red-0": () => { const [t, s] = pick([[20, 25], [50, 100], [37.5, 60], [60, 150], [75, 300]]); return { q: `To cut a journey time by ${t}%, by what percentage must the speed go up?`, a: `${s}%`, parts: [{ t: "num", v: s, label: "Up by (%)" }] }; },
      "1-red-1": () => { const [D, T, p] = pick([[120, 2, 20], [90, 1.5, 25], [150, 2.5, 50], [60, 1, 20], [200, 4, 60]]); return { q: `A ${D} km journey takes ${T} hours. The speed goes up by ${p}%. What is the new time in minutes?`, a: `${d((T * 60) / (1 + p / 100))}`, parts: [{ t: "num", v: r3((T * 60) / (1 + p / 100)), label: "Minutes" }] }; },
      "1-red-2": () => { const [p, rm] = pick([[50, 2 / 3], [20, 5 / 6], [200, 1 / 3]]), dn = r3((1 - rm) * 100); return { q: `Ali says: 'Speed up by ${p}%, and the time goes down by ${p}%.' By what percentage does the time really go down? Give your answer to 1 decimal place.`, a: `${Math.round(dn * 10) / 10}%`, parts: [{ t: "num", v: Math.round(dn * 10) / 10, alt: [Math.round(dn), r3(dn)], label: "Down by (%)" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "100% plus or minus the change, as a decimal.", look: [/multiply by/] },
    "0-green-1": { how: 0, t: "Use the multiplier.", look: [/km\/h by/] },
    "0-green-2": { how: 1, t: "Fixed time: distance gets the same multiplier.", look: [/table/] },
    "0-yellow-0": { how: 1, t: "Old distance first. Then the same multiplier.", look: [/cyclist/] },
    "0-yellow-1": { how: 2, t: "Fixed speed: distance and time are direct.", look: [/runner/] },
    "0-yellow-2": { how: 1, t: "Direct: the same multiplier.", look: [/fixed/] },
    "0-red-0": { how: 2, t: "Cut by p%: × (1 − p/100).", look: [/train/] },
    "0-red-1": { how: 1, t: "Multiply the two multipliers.", look: [/longer/] },
    "0-red-2": { how: 1, t: "Distance multiplier = speed multiplier.", look: [/goes from/] },
    "1-green-0": { how: 0, t: "The reciprocal.", look: [/multiplied by/] },
    "1-green-1": { how: 0, t: "Speed multiplier, then its reciprocal for the time.", look: [/journey takes/] },
    "1-green-2": { how: 0, t: "Speed × time stays the same.", look: [/table/] },
    "1-yellow-0": { how: 0, t: "Reciprocal of the speed multiplier.", look: [/journey takes/] },
    "1-yellow-1": { how: 1, t: "Time multiplier, then 100% − it.", look: [/goes up/] },
    "1-yellow-2": { how: 1, t: "Time multiplier, then it − 100%.", look: [/goes down/] },
    "1-red-0": { how: 2, t: "Time multiplier. Its reciprocal is the speed multiplier.", look: [/cut/] },
    "1-red-1": { how: 0, t: "Hours to minutes. Then the reciprocal multiplier.", look: [/journey takes/] },
    "1-red-2": { how: 1, t: "1 ÷ the speed multiplier.", look: [/Ali/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Percentage change generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: a multiplier. Medium: fixed time. Hard: fixed distance.",
  make(level) {
    const P = U8.pick;
    if (level === "easy") { const p = P([10, 15, 20, 25, 35]), up = Math.random() < 0.5; return { q: `What is the multiplier for a${up ? "n increase" : " decrease"} of ${p}%?`, ans: r3(1 + (up ? p : -p) / 100), work: `${up ? 100 + p : 100 - p}% = ${d(1 + (up ? p : -p) / 100)}.` }; }
    if (level === "medium") { const s = P([40, 50, 60]), h = P([2, 3]), p = P([10, 20, 25]); return { q: `A car goes at ${s} km/h for ${h} hours. For the same time, its speed goes up by ${p}%. How far does it go now, in km?`, ans: r3(s * h * (1 + p / 100)), work: `${s * h} × ${d(1 + p / 100)} = ${d(s * h * (1 + p / 100))}.` }; }
    const [p, rm] = P([[25, 0.8], [100, 0.5], [60, 0.625]]), T = P([2, 4, 8]); return { q: `A journey takes ${T} hours. The speed goes up by ${p}% for the same distance. What is the new time, in hours?`, ans: r3(T * rm), work: `Time × 1/${d(1 + p / 100)} = × ${rm}: ${T} × ${rm} = ${d(T * rm)}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice table", sub: "Table 1 is for Bronze 1, 2 and 5, and Silver 1.", items: [{ label: "Table 1: multipliers", spec: PT(["Change", "Multiplier"], [["+ 20%", "?"], ["− 25%", "?"], ["+ 25%", "?"], ["+ 50%", "?"]]) }] };

// ---------- Build it up: percentage change in time when the speed changes ----------
const BUILDUP = (() => {
  const P = U8.pick;
  const mix = () => { const [p, m, rm, q2] = P([[25, 1.25, 0.8, 20], [100, 2, 0.5, 50], [60, 1.6, 0.625, 37.5], [-20, 0.8, 1.25, 25], [-50, 0.5, 2, 100]]); return { p, m, rm, q2, up: p > 0 }; };
  const pic = (M) => PT(["", "Multiplier", "Change"], [["Speed", M.m, M.up ? `+ ${M.p}%` : `− ${-M.p}%`], ["Time", "?", "?"]]);
  const q = (M) => `The speed goes ${M.up ? "up" : "down"} by ${Math.abs(M.p)}% for the same distance. By what percentage does the time go ${M.up ? "down" : "up"}?`;
  const s1 = (M) => ({ kind: "num", ans: M.m, label: "Speed multiplier", why: () => `${100 + M.p}% = ${M.m}`, hint: "100% ± the change" });
  const s2 = (M) => ({ kind: "num", ans: M.rm, label: "Time multiplier", why: () => `1 ÷ ${M.m} = ${M.rm}`, hint: "the reciprocal" });
  const s3 = (M) => ({ kind: "num", ans: M.q2, label: `Time goes ${M.up ? "down" : "up"} by (%)`, why: () => (M.up ? `100% − ${r3(M.rm * 100)}%` : `${r3(M.rm * 100)}% − 100%`), hint: "compare with 100%" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Speed", "New: the speed multiplier.", (M) => [s1(M)]),
    card("Flip it", "New: the time multiplier.", (M) => [s1(M), s2(M)]),
    card("Percentage", "New: the percentage change.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "time × ", ans: M.rm, why: () => "Reciprocal.", hint: "1 ÷ speed multiplier" },
        { kind: "num", pre: "change (%) =", ans: M.q2, why: () => "Compare with 100%.", hint: "difference from 100%" }] }] }; } },
  ];
  return { 1: { title: "the reciprocal multiplier", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
