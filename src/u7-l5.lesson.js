// U7-L5 Speed as a rate: lesson-specific interactive code
const r1d = (x) => Math.round(x * 10) / 10;
const DTG = (T, D, o = {}) => RLG(niceAxis(T, 6), niceAxis(D, 6), o.xt || "Time (hours)", o.yt || "Distance (km)", o);

// ---------- explorer: the speed comparer ----------
function mountExplorer(host) {
  const v = { c: 12, r: 5, d: 3 };
  const ctl = [["c", "Cyclist (km/h)", "accent1", 2, 60, 2], ["r", "Runner (m/s)", "accent3", 1, 15, 1], ["d", "Distance (km)", "accent5", 1, 10, 1]];
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${ctl.map(([id, n, c]) => `<div class="u6x-ctl"><b style="color:${COL[c]};min-width:auto">${n}</b><button type="button" data-d="${id}:-1" aria-label="less">−</button><span data-n="${id}"></span><button type="button" data-d="${id}:1" aria-label="more">+</button></div>`).join("")}</div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,380px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Cyclist in m/s</b><span data-a></span></div><div class="u6pw"><b>Runner in km/h</b><span data-b></span></div><div class="u6pp"><b>Faster</b><span data-f></span></div><div class="u6pw"><b>Times</b><span data-t style="font-size:17px"></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    host.querySelectorAll("[data-n]").forEach((e) => (e.textContent = v[e.dataset.n]));
    const rk = v.r * 3.6, Tc = (v.d / v.c) * 60, Tr = (v.d / rk) * 60, T = Math.max(Tc, Tr);
    q("[data-g]").innerHTML = graph(RLG(niceAxis(T, 6), niceAxis(v.d, 5), "Time (minutes)", "Distance (km)", { lines: [LN([[0, 0], [Tc, v.d]], "accent1", "Cyclist"), LN([[0, 0], [Tr, v.d]], "accent3", "Runner")] }), 380);
    q("[data-a]").textContent = `${r1d(v.c / 3.6)} m/s`; q("[data-b]").textContent = `${r1d(rk)} km/h`;
    q("[data-f]").textContent = Math.abs(rk - v.c) < 1e-9 ? "Same speed" : rk > v.c ? "Runner" : "Cyclist";
    q("[data-t]").textContent = `${r1d(Tc)} min, ${r1d(Tr)} min`;
    q("[data-why]").innerHTML = `The runner's ${v.r} m/s is ${v.r} × 3600 = ${(v.r * 3600).toLocaleString("en-GB")} m in an hour, which is <b>${r1d(rk)} km/h</b>. ${Math.abs(rk - v.c) < 1e-9 ? "Exactly the same as the cyclist: the lines lie on top of each other." : `The ${rk > v.c ? "runner" : "cyclist"} is faster, so their line is <b>steeper</b> and reaches ${v.d} km first.`}`;
  }
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, d] = bt.dataset.d.split(":"), c = ctl.find((x) => x[0] === id); v[id] = Math.min(c[4], Math.max(c[3], v[id] + d * c[5])); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  speed: (t) => { const x = (t * 0.8) % 4.5, tt = Math.min(4, x); return { spec: RLG([0, 4, 1], [0, 240, 20], "Time (hours)", "Distance (km)", { lines: [LN([[0, 0], [tt, 60 * tt]], "accent1")], dots: [DT(tt, 60 * tt)], yl: 40 }), cap: `<b>${(60 * tt).toFixed(0)} km</b> in ${tt.toFixed(1)} hours: 60 km/h` }; },
  "km/h": (t) => { const h = 1 + (Math.floor(t / 1.2) % 3); return { spec: RLG([0, 3, 1], [0, 160, 20], "Time (hours)", "Distance (km)", { lines: [LN([[0, 0], [h, 50 * h]], "accent1")], dots: [DT(h, 50 * h)], yl: 40 }), cap: `50 km/h: <b>${50 * h} km</b> in ${h} hour${h > 1 ? "s" : ""}` }; },
  "m/s": (t) => { const s = 1 + (Math.floor(t / 1.2) % 5); return { spec: RLG([0, 5, 1], [0, 50, 10], "Time (seconds)", "Distance (m)", { lines: [LN([[0, 0], [s, 10 * s]], "accent1")], dots: [DT(s, 10 * s)] }), cap: `10 m/s: <b>${10 * s} m</b> in ${s} second${s > 1 ? "s" : ""}` }; },
  mph: (t) => ({ spec: RLG([0, 2, 1], [0, 160, 20], "Time (hours)", "Distance (km)", { lines: [LN([[0, 0], [2, 160]], "accent1")], yl: 40 }), cap: "80 km/h is about <b>50 mph</b> (5 miles ≈ 8 km)" }),
  gradient: (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: RLG([0, 4, 1], [0, 200, 20], "Time (hours)", "Distance (km)", { lines: [LN([[0, 0], [4, k ? 200 : 80]], "accent1")], yl: 40 }), cap: k ? "Steeper: <b>50 km/h</b>" : "Less steep: <b>20 km/h</b>" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  sdt: (t) => { const x = (t * 0.7) % 3.4, tt = Math.min(3, x); return { spec: RLG([0, 3, 1], [0, 150, 10], "Time (hours)", "Distance (km)", { lines: [LN([[0, 0], [tt, 50 * tt]])], dots: [DT(tt, 50 * tt)], yl: 30 }), step: `${(50 * tt).toFixed(0)} km`, cap: "150 km ÷ 3 hours = <b>50 km/h</b>" }; },
  units: (t) => { const i = Math.floor(t / 2) % 3, rows = [["10 m/s", "36 km/h"], ["25 m/s", "90 km/h"], ["50 mph", "≈ 80 km/h"]][i]; return { spec: RLG([0, 2, 1], [0, 200, 20], "Time (hours)", "Distance (km)", { lines: [LN([[0, 0], [2, [72, 180, 160][i]]], "accent1")], yl: 40 }), step: rows[0], cap: `${rows[0]} = <b>${rows[1]}</b>` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const FR = { 15: "1/4", 20: "1/3", 30: "1/2", 40: "2/3", 45: "3/4" };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const G = {
      "0-green-0": () => { const s = int(4, 16) * 5, t = int(2, 5); return { q: `The graph shows a car that travels ${s * t} km in ${t} hours. What is its speed in km/h?`, a: `${s * t} ÷ ${t} = ${s} km/h`, parts: [{ t: "num", v: s, label: "Speed (km/h)" }], graph: DTG(t + 1, s * t, { lines: [LN([[0, 0], [t, s * t]])], dots: [DT(t, s * t, `(${t}, ${s * t})`, "accent1", { dx: -1.8 })] }) }; },
      "0-green-1": () => { const s = int(8, 25), t = int(2, 6), w = pick(["A cyclist rides", "A boat sails", "A horse trots"]); return { q: `${w} at ${s} km/h for ${t} hours. How far does it go?`, a: `${s} × ${t} = ${s * t} km`, parts: [{ t: "num", v: s * t, label: "Distance (km)" }] }; },
      "0-green-2": () => { const s = int(4, 12) * 10, t = int(2, 6); return { q: `A train travels ${s * t} km at ${s} km/h. How many hours does it take?`, a: `${s * t} ÷ ${s} = ${t} hours`, parts: [{ t: "num", v: t, label: "Hours" }] }; },
      "0-yellow-0": () => { const s = int(4, 12), t = pick([20, 25, 40, 50, 60]); return { q: `A runner covers ${s * t} m in ${t} seconds. What is her speed in m/s?`, a: `${s * t} ÷ ${t} = ${s} m/s`, parts: [{ t: "num", v: s, label: "Speed (m/s)" }] }; },
      "0-yellow-1": () => { const m = pick([15, 20, 30, 45]), s = pick([12, 24, 36, 48, 60, 72, 84, 96]), d = (s * m) / 60; return { q: `A bus travels ${d} km in ${m} minutes. What is its speed in km/h?`, a: `${m} minutes = ${FR[m]} hour: ${s} km/h`, parts: [{ t: "num", v: s, label: "Speed (km/h)" }] }; },
      "0-yellow-2": () => { const s = pick([4, 5, 6, 10, 12, 15, 20]), d = int(2, 9), mins = (60 * d) / s; if (!Number.isInteger(mins)) return G["0-yellow-2"](); return { q: `A walker goes at ${s} km/h. How many minutes does it take to walk ${d} km?`, a: `1 km takes ${60 / s} minutes: ${mins} minutes`, parts: [{ t: "num", v: mins, label: "Minutes" }] }; },
      "0-red-0": () => { const m = pick([40, 45, 36, 24, 50]), s = pick([30, 45, 60, 75, 90, 105, 120]), d = (s * m) / 60; if (!Number.isInteger(d)) return G["0-red-0"](); return { q: `A car travels ${d} km in ${m} minutes. What is its speed in km/h?`, a: `${d} km in ${m} minutes: ${s} km/h`, parts: [{ t: "num", v: s, label: "Speed (km/h)" }] }; },
      "0-red-1": () => { const s = int(2, 9) * 100, h = int(1, 4), m = pick([15, 30, 45]), d = s * h + (s * m) / 60; return { q: `A plane flies at ${s} km/h for ${h} hour${h > 1 ? "s" : ""} ${m} minutes. How far does it fly?`, a: `${s * h} + ${(s * m) / 60} = ${d} km`, parts: [{ t: "num", v: d, label: "Distance (km)" }] }; },
      "0-red-2": () => { const v = int(5, 30), k = pick([1, 2, 5]), m = v * 60 * k; return { q: `A drone flies ${(m / 1000).toString()} km in ${k} minute${k > 1 ? "s" : ""}. What is its speed in m/s?`, a: `${m} m ÷ ${60 * k} s = ${v} m/s`, parts: [{ t: "num", v, label: "Speed (m/s)" }] }; },
      "1-green-0": () => { const v = int(1, 8) * 5; return { q: `Change ${v} m/s into km/h.`, a: `${v} × 3600 = ${(v * 3600).toLocaleString("en-GB")} m: ${Math.round(v * 3.6)} km/h`, parts: [{ t: "num", v: Math.round(v * 3.6), label: "km/h" }] }; },
      "1-green-1": () => { const s = int(3, 16) * 5, t = int(2, 5); return { q: `A distance-time graph goes from (0, 0) to (${t}, ${s * t}), in hours and km. What is the speed?`, a: `${s * t} ÷ ${t} = ${s} km/h`, parts: [{ t: "num", v: s, label: "Speed (km/h)" }], graph: DTG(t + 1, s * t, { lines: [LN([[0, 0], [t, s * t]])], dots: [DT(t, s * t, `(${t}, ${s * t})`, "accent1", { dx: -1.8 })] }) }; },
      "1-green-2": () => { const v = int(2, 8) * 5, k = Math.round(v * 3.6) + pick([-12, -6, 6, 12]); return { q: `Change ${v} m/s into km/h. Which is faster: ${v} m/s or ${k} km/h?`, a: `${Math.round(v * 3.6)} km/h, so ${v * 3.6 > k ? `${v} m/s` : `${k} km/h`} is faster`, parts: [{ t: "num", v: Math.round(v * 3.6), label: `${v} m/s in km/h` }, { t: "choice", opts: [`${v} m/s`, `${k} km/h`], v: v * 3.6 > k ? 0 : 1, label: "Faster" }] }; },
      "1-yellow-0": () => { const k = pick([18, 36, 54, 72, 90, 108, 126]); return { q: `Change ${k} km/h into m/s.`, a: `${(k * 1000).toLocaleString("en-GB")} m ÷ 3600 s = ${Math.round(k / 3.6)} m/s`, parts: [{ t: "num", v: Math.round(k / 3.6), label: "m/s" }] }; },
      "1-yellow-1": () => { const m = int(2, 14) * 5; return { q: `5 miles is about 8 km. Change ${m} mph into km/h.`, a: `${m} ÷ 5 × 8 = ${(m / 5) * 8} km/h`, parts: [{ t: "num", v: (m / 5) * 8, label: "km/h" }] }; },
      "1-yellow-2": () => { let a, b, ta, tb; do { a = int(6, 20) * 5; b = int(6, 20) * 5; ta = int(2, 4); tb = int(2, 4); } while (a === b); return { q: `Line A goes from (0, 0) to (${ta}, ${a * ta}). Line B goes from (0, 0) to (${tb}, ${b * tb}). Both are km against hours. Which is faster, and by how many km/h?`, a: `A: ${a} km/h, B: ${b} km/h. ${a > b ? "A" : "B"}, by ${Math.abs(a - b)} km/h`, parts: [{ t: "choice", opts: ["A", "B"], v: a > b ? 0 : 1, label: "Faster" }, { t: "num", v: Math.abs(a - b), label: "By (km/h)" }] }; },
      "1-red-0": () => { const [an, v] = pick([["A cheetah runs", 30], ["A racing pigeon flies", 25], ["A greyhound runs", 20], ["A falcon dives", 50], ["A horse gallops", 15]]), k = Math.round(v * 3.6) + pick([-14, -8, 8, 14]); return { q: `${an} at ${v} m/s. A car drives at ${k} km/h. Which is faster, and by how many km/h?`, a: `${v} m/s = ${Math.round(v * 3.6)} km/h: ${v * 3.6 > k ? "the animal" : "the car"}, by ${Math.abs(Math.round(v * 3.6) - k)} km/h`, parts: [{ t: "choice", opts: ["The animal", "The car"], v: v * 3.6 > k ? 0 : 1, label: "Faster" }, { t: "num", v: Math.abs(Math.round(v * 3.6) - k), label: "By (km/h)" }] }; },
      "1-red-1": () => { const k = pick([36, 54, 72, 90, 108, 126, 144]); return { q: `A car drives at ${k} km/h. How many metres does it travel in one second?`, a: `${(k * 1000).toLocaleString("en-GB")} ÷ 3600 = ${Math.round(k / 3.6)} m`, parts: [{ t: "num", v: Math.round(k / 3.6), label: "Metres" }] }; },
      "1-red-2": () => { const lim = pick([30, 40, 50, 60, 70]), k = lim * 1.6 + pick([-16, -8, 8, 16]), mph = (k / 8) * 5; return { q: `5 miles is about 8 km. The speed limit is ${lim} mph. A car drives at ${k} km/h. Give its speed in mph. Is it over the limit?`, a: `${k} ÷ 8 × 5 = ${mph} mph: ${mph > lim ? "over" : "under"} the limit`, parts: [{ t: "num", v: mph, label: "mph" }, { t: "choice", opts: ["Over the limit", "Under the limit"], v: mph > lim ? 0 : 1, label: "Limit" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Speed = distance ÷ time.", look: [/km in \d+ hours/] },
    "0-green-1": { how: 1, t: "Distance = speed × time.", look: [/for \d+ hours/] },
    "0-green-2": { how: 1, t: "Time = distance ÷ speed.", look: [/at \d+ km\/h/] },
    "0-yellow-0": { how: 0, t: "Metres ÷ seconds gives m/s.", look: [/in \d+ seconds/] },
    "0-yellow-1": { how: 2, t: "What fraction of an hour is it? How far in a whole hour?", look: [/minutes/] },
    "0-yellow-2": { how: 2, t: "How many minutes for 1 km? Then for the whole distance.", look: [/km\/h/] },
    "0-red-0": { how: 2, t: "Find the distance in a whole hour (60 minutes).", look: [/minutes/] },
    "0-red-1": { how: 1, t: "Do the whole hours, then the minutes as a fraction of an hour.", look: [/minutes/] },
    "0-red-2": { how: 0, t: "Change km into m and minutes into seconds first.", look: [/km in/] },
    "1-green-0": { how: 0, t: "× 3600 for metres in an hour, ÷ 1000 for km.", look: [/m\/s/] },
    "1-green-1": { how: 2, t: "Gradient = distance ÷ time.", look: [/goes from/] },
    "1-green-2": { how: 1, t: "Put both into km/h, then compare.", look: [/m\/s/] },
    "1-yellow-0": { how: 1, t: "km into metres (× 1000), then ÷ 3600 seconds.", look: [/km\/h/] },
    "1-yellow-1": { how: 2, t: "÷ 5, then × 8.", look: [/mph/] },
    "1-yellow-2": { how: 2, t: "Find each speed: distance ÷ time.", look: [/Line A/] },
    "1-red-0": { how: 1, t: "Change the m/s into km/h, then compare.", look: [/m\/s/] },
    "1-red-1": { how: 1, t: "Metres in an hour ÷ 3600.", look: [/km\/h/] },
    "1-red-2": { how: 2, t: "km/h ÷ 8 × 5 gives mph.", look: [/km\/h/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Speed generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: speed, distance or time. Medium: changing m/s into km/h and back. Hard: change the units, then find a time.",
  make(level) {
    const R = U7.R, P = U7.pick;
    if (level === "easy") { const s = R(3, 18) * 5, t = R(2, 6), k = R(0, 2); return [{ q: `A car travels ${s * t} km in ${t} hours. What is its speed in km/h?`, ans: s, work: `${s * t} ÷ ${t} = ${s}.` }, { q: `A car travels at ${s} km/h for ${t} hours. How many km does it go?`, ans: s * t, work: `${s} × ${t} = ${s * t}.` }, { q: `A car travels ${s * t} km at ${s} km/h. How many hours does it take?`, ans: t, work: `${s * t} ÷ ${s} = ${t}.` }][k]; }
    if (level === "medium") { if (Math.random() < 0.5) { const v = R(1, 10) * 5; return { q: `Change ${v} m/s into km/h.`, ans: Math.round(v * 3.6), work: `${v} × 3600 ÷ 1000 = ${Math.round(v * 3.6)}.` }; } const k = R(1, 8) * 18; return { q: `Change ${k} km/h into m/s.`, ans: Math.round(k / 3.6), work: `${k} × 1000 ÷ 3600 = ${Math.round(k / 3.6)}.` }; }
    const k = P([18, 36, 54, 72, 90]), v = Math.round(k / 3.6), s = R(2, 12) * 10; return { q: `A car drives at ${k} km/h. How many seconds does it take to go ${(v * s).toLocaleString("en-GB")} m?`, ans: s, work: `${k} km/h = ${v} m/s. ${v * s} ÷ ${v} = ${s} seconds.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 1 };
const PRACTICE_VIS = { title: "practice graph", sub: "Graph 1 is for Bronze 3 and 4, Silver 3, and Gold 2.", items: [{ label: "Graph 1: a cyclist and a walker", spec: RLG([0, 4, 1], [0, 60, 5], "Time (hours)", "Distance (km)", { lines: [LN([[0, 0], [3, 45]], "accent1", "Cyclist", 2.2, 42), LN([[0, 0], [3, 15]], "accent3", "Walker", 2.6, 18)], dots: [DT(3, 45, "(3, 45)", "accent1", { dx: 2.4, dy: 0.9 }), DT(3, 15, "(3, 15)", "accent3", { dx: 2.4, dy: 0.9 })], yl: 10 }) }] };

// ---------- Build it up: m/s into km/h ----------
const BUILDUP = (() => {
  const R = U7.R;
  const mix = () => { const v = R(1, 8) * 5; return { v, m: v * 60, h: v * 3600, k: v * 3.6 }; };
  const pic = (M) => RLG([0, 5, 1], niceAxis(M.v * 5, 5), "Time (seconds)", "Distance (m)", { lines: [LN([[0, 0], [5, M.v * 5]])] });
  const q = (M) => `A car travels at ${M.v} m/s. What is this in km/h?`;
  const s1 = (M) => ({ kind: "num", ans: M.m, label: "Metres in one minute: <b>× 60</b>", why: () => "60 seconds in a minute.", hint: `${M.v} × 60` });
  const s2 = (M) => ({ kind: "num", ans: M.h, label: "Metres in one hour: <b>× 60</b> again", why: () => "60 minutes in an hour.", hint: `${M.m} × 60` });
  const s3 = (M) => ({ kind: "num", ans: Math.round(M.k), label: "Kilometres in one hour: <b>÷ 1000</b>", why: () => "1000 m in a km. That's the speed in km/h.", hint: `${M.h} ÷ 1000` });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Metres in a minute", "New: × 60.", (M) => [s1(M)]),
    card("Metres in an hour", "New: × 60 again.", (M) => [s1(M), s2(M)]),
    card("km/h", "New: ÷ 1000.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "metres in a minute:", ans: M.m, why: () => "× 60.", hint: "Multiply." },
        { kind: "num", pre: "metres in an hour:", ans: M.h, why: () => "× 60.", hint: "Multiply." },
        { kind: "num", pre: "km/h:", ans: Math.round(M.k), why: () => "÷ 1000.", hint: "Divide." }] }] }; } },
  ];
  return { 1: { title: "m/s into km/h", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
