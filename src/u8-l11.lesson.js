// U8-L11 Speed, distance and time: lesson-specific interactive code
const r3 = (x) => Math.round(x * 1000) / 1000;
const d = (x) => `${r3(x)}`;
const HM = (h) => { const m = Math.round(h * 60); return `${Math.floor(m / 60)} h ${m % 60} min`; };
const SDTT = (o) => PT(["Fixed", "The other two", "Type", "k"], [["Speed", "D and T", "Direct", "speed"], ["Time", "D and S", "Direct", "time"], ["Distance", "S and T", "Inverse", "distance"]], o);

// ---------- explorer: the journey planner ----------
function mountExplorer(host) {
  const F = ["Speed", "Time", "Distance"], v = { f: 2, a: 40, b: 3, D: 120 };
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${F.map((n, i) => `<button type="button" data-f="${i}" style="font-weight:800">Fix ${n.toLowerCase()}</button>`).join("")}
    <div class="u6x-ctl"><b style="min-width:auto" data-l1></b><button type="button" data-d="a:-1" aria-label="less">−</button><span data-n="a"></span><button type="button" data-d="a:1" aria-label="more">+</button></div></div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,420px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Speed</b><span data-s></span></div><div class="u6pw"><b>Time</b><span data-t></span></div><div class="u6pp"><b>Distance</b><span data-dd></span></div><div class="u6pw"><b>Relationship</b><span data-r></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    host.querySelectorAll("[data-f]").forEach((b) => b.classList.toggle("primary", +b.dataset.f === v.f));
    let S, T, D, rows, heads, lab, why, rel;
    if (v.f === 0) { S = 40; T = v.a / 2; D = S * T; lab = "Time (half hours)"; heads = ["Time (hours)", "Distance (km)"]; rows = [[T, D], [2 * T, 2 * D]]; rel = "distance and time: direct, k = 40"; why = `Speed fixed at 40 km/h. Double the time, double the distance.`; }
    else if (v.f === 1) { T = 3; S = v.a * 5; D = S * T; lab = "Speed (× 5 km/h)"; heads = ["Speed (km/h)", "Distance (km)"]; rows = [[S, D], [2 * S, 2 * D]]; rel = "distance and speed: direct, k = 3"; why = `Time fixed at 3 hours. Double the speed, double the distance.`; }
    else { D = 120; S = v.a * 5; T = D / S; lab = "Speed (× 5 km/h)"; heads = ["Speed (km/h)", "Time (hours)"]; rows = [[S, d(T)], [2 * S, d(T / 2)]]; rel = "speed and time: inverse, k = 120"; why = `Distance fixed at 120 km. Double the speed, <b>halve</b> the time.`; }
    q("[data-l1]").textContent = lab; q('[data-n="a"]').textContent = v.a;
    q("[data-g]").innerHTML = graph(PT(heads, rows, { down: [{ from: 0, to: 1, t: "× 2" }] }), 420);
    q("[data-s]").textContent = `${S} km/h`; q("[data-t]").textContent = `${d(T)} hours (${HM(T)})`; q("[data-dd]").textContent = `${d(D)} km`; q("[data-r]").textContent = rel;
    q("[data-why]").innerHTML = `${why} Check: ${S} × ${d(T)} = ${d(D)}.`;
  }
  host.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { v.f = +b.dataset.f; v.a = v.f === 0 ? 4 : 8; draw(); }));
  host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { v.a = Math.min(24, Math.max(1, v.a + +b.dataset.d.split(":")[1])); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  speed: (t) => { const h = 1 + (Math.floor(t / 1.2) % 4); return { spec: RLG([0, 4, 1], [0, 60, 10], "Time (hours)", "Distance (km)", { lines: [LN([[0, 0], [4, 60]], "accent1")], dots: [DT(h, 15 * h, `(${h}, ${15 * h})`, "accent1", { dx: -1.8 })] }), cap: `${15 * h} ÷ ${h} = <b>15 km/h</b>` }; },
  "directly proportional": (t) => { const h = 1 + (Math.floor(t / 1.2) % 4); return { spec: PT(["Time (hours)", "Distance (km)"], [[h, 15 * h]], { across: "× 15" }), cap: "Fixed speed: <b>direct</b>" }; },
  "inversely proportional": (t) => { const s = [20, 30, 40, 60][Math.floor(t / 1.2) % 4]; return { spec: PT(["Speed (km/h)", "Time (hours)"], [[s, 120 / s]]), cap: `${s} × ${120 / s} = <b>120 km</b>` }; },
  equation: (t) => { const k = Math.floor(t / 1.4) % 3; return { spec: PT(["Find", "Use"], [[["Distance", "Speed", "Time"][k], ["speed × time", "distance ÷ time", "distance ÷ speed"][k]]]), cap: ["D = <b>S × T</b>", "S = <b>D ÷ T</b>", "T = <b>D ÷ S</b>"][k] }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  fixed: (t) => { const k = Math.floor(t / 1.6) % 3; return { spec: SDTT(), step: ["Fix speed", "Fix time", "Fix distance"][k], cap: ["Fixed speed: D and T <b>direct</b>", "Fixed time: D and S <b>direct</b>", "Fixed distance: S and T <b>inverse</b>"][k] }; },
  rearrange: (t) => { const k = Math.floor(t / 1.4) % 3; return { spec: PT(["Find", "Use"], [["Distance", "speed × time"], ["Speed", "distance ÷ time"], ["Time", "distance ÷ speed"]]), step: ["D", "S", "T"][k], cap: ["D = <b>S × T</b>", "S = <b>D ÷ T</b>", "T = <b>D ÷ S</b>"][k] }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const DI = ["Direct", "Inverse"];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const G = {
      "0-green-0": () => { const [w, s] = pick([["cyclist", 15], ["cyclist", 18], ["runner", 12], ["car", 50], ["walker", 5]]), h = int(2, 5); return { q: `A ${w} goes at ${s} km/h. How far does the ${w} go in ${h} hours?`, a: `${s * h} km`, parts: [{ t: "num", v: s * h, label: "Distance (km)" }] }; },
      "0-green-1": () => { const fixT = r() < 0.5, k = fixT ? int(2, 5) : 10 * int(3, 9); return { q: fixT ? `Cars each drive for ${k} hours. Are distance and speed directly or inversely proportional? What is the constant?` : `A car drives at a constant ${k} km/h. Are distance and time directly or inversely proportional? What is the constant?`, a: `Direct; ${k}`, parts: [{ t: "choice", opts: DI, v: 0, label: "Type" }, { t: "num", v: k, label: "Constant" }] }; },
      "0-green-2": () => { const s = pick([10, 15, 20, 25, 30]), h = 2; return { q: "Look at the distance-time graph. What is the speed in km/h?", a: `${s}`, parts: [{ t: "num", v: s, label: "Speed (km/h)" }], graph: RLG([0, 4, 1], [0, 4 * s, s >= 20 ? 20 : 10], "Time (hours)", "Distance (km)", { lines: [LN([[0, 0], [4, 4 * s]], "accent1")], dots: [DT(h, s * h, `(${h}, ${s * h})`, "accent1", { dx: -1.8 })] }) }; },
      "0-yellow-0": () => { const s = pick([60, 80, 90, 70, 50]), h1 = pick([1.5, 2.5, 0.5]), h2 = int(2, 5); return { q: `A train travels at ${s} km/h. How far does it go in ${h1} hours? In ${h2} hours?`, a: `${s * h1} km; ${s * h2} km`, parts: [{ t: "num", v: s * h1, label: `${h1} hours (km)` }, { t: "num", v: s * h2, label: `${h2} hours (km)` }] }; },
      "0-yellow-1": () => { const D = pick([120, 180, 240, 90, 60]), sp = [10, 15, 20, 30, 40, 45, 60, 80, 90].filter((x) => D % x === 0 && D / x <= 8), a = pick(sp); let b; do { b = pick(sp); } while (b === a); return { q: `A journey is ${D} km. Find the time at ${a} km/h and at ${b} km/h.`, a: `${D / a} hours; ${D / b} hours`, parts: [{ t: "num", v: D / a, label: `${a} km/h (hours)` }, { t: "num", v: D / b, label: `${b} km/h (hours)` }] }; },
      "0-yellow-2": () => { const h = int(2, 4), s = 10 * int(3, 9); return { q: `Cars each drive for ${h} hours. Are distance and speed directly or inversely proportional? How far does a car at ${s} km/h go?`, a: `Direct; ${s * h} km`, parts: [{ t: "choice", opts: DI, v: 0, label: "Type" }, { t: "num", v: s * h, label: "Distance (km)" }] }; },
      "0-red-0": () => { const [D, S] = pick([[90, 36], [60, 24], [150, 60], [120, 48], [75, 30]]); return { q: `A journey is ${D} km. Are speed and time directly or inversely proportional? What is the constant? How long does it take at ${S} km/h?`, a: `Inverse; ${D}; ${D / S} hours`, parts: [{ t: "choice", opts: DI, v: 1, label: "Type" }, { t: "num", v: D, label: "Constant" }, { t: "num", v: D / S, label: "Hours" }] }; },
      "0-red-1": () => { const [m, s, d2] = pick([[45, 4, 4.5], [30, 6, 4], [45, 8, 4.5], [15, 12, 4], [40, 6, 6]]), dist = (s * m) / 60; return { q: `Ali walks for ${m} minutes at ${s} km/h. How far does he go? What speed would take him ${d2} km in the same time?`, a: `${d(dist)} km; ${d((d2 * 60) / m)} km/h`, parts: [{ t: "num", v: r3(dist), label: "Distance (km)" }, { t: "num", v: r3((d2 * 60) / m), label: "Speed (km/h)" }] }; },
      "0-red-2": () => { const [s, h, h2] = pick([[60, 2, 1.5], [40, 3, 2], [90, 2, 3], [50, 3, 2.5], [80, 1.5, 2]]); return { q: `Car A drives at ${s} km/h for ${h} hours. Car B drives the same distance in ${h2} hours. What is Car B's speed in km/h?`, a: `${d((s * h) / h2)}`, parts: [{ t: "num", v: r3((s * h) / h2), label: "Speed (km/h)" }] }; },
      "1-green-0": () => { const [D, T] = pick([[150, 2.5], [180, 3], [90, 1.5], [200, 2.5], [45, 0.5]]); return { q: `A car travels ${D} km in ${T} hours. What is its speed in km/h?`, a: `${D / T}`, parts: [{ t: "num", v: D / T, label: "Speed (km/h)" }] }; },
      "1-green-1": () => { const S = pick([40, 50, 60, 70, 80]), T = int(2, 5); return { q: `How long does it take to travel ${S * T} km at ${S} km/h, in hours?`, a: `${T}`, parts: [{ t: "num", v: T, label: "Hours" }] }; },
      "1-green-2": () => { const S = 10 * int(3, 9), T = pick([2, 3, 1.5, 2.5]); return { q: "Look at the table. Find the distance.", a: `${S * T} km`, parts: [{ t: "num", v: S * T, label: "Distance (km)" }], graph: PT(["Speed (km/h)", "Time (hours)", "Distance (km)"], [[S, T, "?"]]) }; },
      "1-yellow-0": () => { const [D, T] = pick([[400, 80], [200, 40], [100, 20], [300, 50], [800, 200]]); return { q: `A runner runs ${D} m in ${T} s. What is her speed in m/s?`, a: `${D / T}`, parts: [{ t: "num", v: D / T, label: "Speed (m/s)" }] }; },
      "1-yellow-1": () => { const [D, S] = pick([[9, 6], [10, 4], [15, 6], [7, 2], [12, 8]]); return { q: `How long does it take to walk ${D} km at ${S} km/h? Give the answer in hours, then in minutes.`, a: `${D / S}; ${(D / S) * 60}`, parts: [{ t: "num", v: D / S, label: "Hours" }, { t: "num", v: (D / S) * 60, label: "Minutes" }] }; },
      "1-yellow-2": () => { const [D, M] = pick([[20, 30], [15, 20], [30, 45], [10, 15], [12, 20]]); return { q: `A bus travels ${D} km in ${M} minutes. What is its speed in km/h?`, a: `${(D * 60) / M}`, parts: [{ t: "num", v: (D * 60) / M, label: "Speed (km/h)" }] }; },
      "1-red-0": () => { const [D, M, M2] = pick([[6, 15, 40], [5, 20, 30], [4, 12, 45], [9, 30, 20], [3, 10, 25]]), S = (D * 60) / M; return { q: `A cyclist rides ${D} km in ${M} minutes. What is her speed in km/h? How far does she go at that speed in ${M2} minutes?`, a: `${S}; ${d((S * M2) / 60)} km`, parts: [{ t: "num", v: S, label: "Speed (km/h)" }, { t: "num", v: r3((S * M2) / 60), label: "Distance (km)" }] }; },
      "1-red-1": () => { const [D, s1, s2] = pick([[1800, 600, 450], [1200, 400, 300], [2400, 800, 600], [900, 300, 450], [1500, 500, 750]]); return { q: `A plane flies ${D} km at ${s1} km/h. How many hours does it take? It flies back at ${s2} km/h. How many hours does the return take?`, a: `${D / s1}; ${D / s2}`, parts: [{ t: "num", v: D / s1, label: "There (hours)" }, { t: "num", v: D / s2, label: "Back (hours)" }] }; },
      "1-red-2": () => { const [d1, t1, s2] = pick([[100, 12.5, 7.5], [100, 20, 4.5], [200, 25, 7], [400, 80, 5.5], [100, 16, 6]]), s1 = d1 / t1, sam = s1 > s2; return { q: `Sam runs ${d1} m in ${t1} s. Mo runs at ${s2} m/s. Who is faster? By how many m/s?`, a: `${sam ? "Sam" : "Mo"}; ${d(Math.abs(s1 - s2))}`, parts: [{ t: "choice", opts: ["Sam", "Mo"], v: sam ? 0 : 1, label: "Faster" }, { t: "num", v: r3(Math.abs(s1 - s2)), label: "By (m/s)" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Distance = speed × time.", look: [/km\/h/] },
    "0-green-1": { how: 0, t: "Double one: does the other double or halve?", look: [/constant/] },
    "0-green-2": { how: 0, t: "Distance ÷ time at the point.", look: [/graph/] },
    "0-yellow-0": { how: 0, t: "Speed × time.", look: [/train/] },
    "0-yellow-1": { how: 1, t: "Time = distance ÷ speed.", look: [/journey/] },
    "0-yellow-2": { how: 2, t: "Time is fixed: speed × time.", look: [/each drive/] },
    "0-red-0": { how: 1, t: "Fixed distance: inverse. k is the distance.", look: [/journey/] },
    "0-red-1": { how: 2, t: "Minutes to hours first.", look: [/minutes/] },
    "0-red-2": { how: 1, t: "Find the distance first.", look: [/Car A/] },
    "1-green-0": { how: 0, t: "Speed = distance ÷ time.", look: [/travels/] },
    "1-green-1": { how: 1, t: "Time = distance ÷ speed.", look: [/How long/] },
    "1-green-2": { how: 0, t: "Speed × time.", look: [/table/] },
    "1-yellow-0": { how: 0, t: "Metres ÷ seconds.", look: [/runs/] },
    "1-yellow-1": { how: 1, t: "Hours, then × 60.", look: [/walk/] },
    "1-yellow-2": { how: 2, t: "Minutes to hours first.", look: [/minutes/] },
    "1-red-0": { how: 2, t: "Minutes to hours. Then speed × time.", look: [/minutes/] },
    "1-red-1": { how: 1, t: "Time = distance ÷ speed, twice.", look: [/plane/] },
    "1-red-2": { how: 0, t: "Find Sam's speed in m/s.", look: [/Sam/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Speed, distance, time generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: distance. Medium: speed or time. Hard: minutes.",
  make(level) {
    const R = U8.R, P = U8.pick;
    if (level === "easy") { const S = 10 * R(3, 9), T = P([2, 3, 4, 1.5]); return { q: `A car goes at ${S} km/h for ${T} hours. How far does it go, in km?`, ans: S * T, work: `${S} × ${T} = ${S * T}.` }; }
    if (level === "medium") { const S = P([40, 50, 60, 80]), T = R(2, 5); return Math.random() < 0.5 ? { q: `A car goes ${S * T} km in ${T} hours. What is its speed in km/h?`, ans: S, work: `${S * T} ÷ ${T} = ${S}.` } : { q: `How many hours does it take to go ${S * T} km at ${S} km/h?`, ans: T, work: `${S * T} ÷ ${S} = ${T}.` }; }
    const [D, M] = P([[20, 30], [15, 20], [6, 15], [10, 15], [12, 20]]); return { q: `A bus goes ${D} km in ${M} minutes. What is its speed in km/h?`, ans: (D * 60) / M, work: `${M} minutes = ${d(M / 60)} hours. ${D} ÷ ${d(M / 60)} = ${(D * 60) / M}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice table", sub: "Table 1 is for Bronze 1–3 and 5, Silver 1, 2 and 4, and Gold 1.", items: [{ label: "Table 1: four journeys", spec: PT(["Journey", "Distance (km)", "Speed (km/h)", "Time (hours)"], [["A", 120, 40, "?"], ["B", "?", 50, 2.5], ["C", 90, "?", 1.5], ["D", 200, 80, "?"]]) }] };

// ---------- Build it up: speed from minutes ----------
const BUILDUP = (() => {
  const P = U8.pick;
  const mix = () => { const [D, M] = P([[20, 30], [15, 20], [6, 15], [10, 15], [12, 20], [9, 45], [5, 12]]); return { D, M, H: r3(M / 60), S: (D * 60) / M }; };
  const pic = (M) => PT(["Distance (km)", "Time (min)", "Time (hours)", "Speed (km/h)"], [[M.D, M.M, "?", "?"]]);
  const q = (M) => `A bus travels ${M.D} km in ${M.M} minutes. What is its speed in km/h?`;
  const s1 = (M) => ({ kind: "pick", ans: "div", options: [{ v: "div", t: "distance ÷ time" }, { v: "mul", t: "distance × time" }, { v: "inv", t: "time ÷ distance" }], label: "Which calculation gives the speed?", why: () => "Speed = distance ÷ time.", hint: "km per hour" });
  const s2 = (M) => ({ kind: "num", ans: M.H, alt: [Math.round((M.M / 60) * 100) / 100], label: "The time in hours", why: () => `${M.M} ÷ 60`, hint: "÷ 60" });
  const s3 = (M) => ({ kind: "num", ans: M.S, label: "Speed (km/h)", why: () => `${M.D} ÷ ${d(M.H)}`, hint: "distance ÷ time" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("The formula", "New: which calculation?", (M) => [s1(M)]),
    card("Hours", "New: change the minutes.", (M) => [s1(M), s2(M)]),
    card("Speed", "New: divide.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "hours =", ans: M.H, why: () => "÷ 60.", hint: "÷ 60" },
        { kind: "num", pre: "speed =", ans: M.S, why: () => "Divide.", hint: "D ÷ T" }] }] }; } },
  ];
  return { 1: { title: "speed when the time is in minutes", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
