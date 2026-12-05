// U7-L7 Displacement-time graphs (1): lesson-specific interactive code
const r1d = (x) => Math.round(x * 100) / 100;
const YT = "Distance from home (km)";
const DGR = (P, o = {}) => RLG([0, Math.ceil(Math.max(...P.map((p) => p[0]))) + 0.5, 0.5], niceAxis(Math.max(...P.map((p) => p[1])), 6), "Time (hours)", YT, { lines: [LN(P)], xl: 1, ...o });
const nice = (P) => P.map(([x, y]) => `(${x}, ${y})`).join(" → ");

// ---------- explorer: there and back ----------
function mountExplorer(host) {
  const v = { so: 15, to: 2, w: 1, sb: 10 };
  const ctl = [["so", "Out: km/h", "accent1", 5, 40, 5], ["to", "hours", "accent1", 0.5, 3, 0.5], ["w", "Stop (h)", "accent3", 0, 2, 0.5], ["sb", "Home: km/h", "accent4", 5, 40, 5]];
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${ctl.map(([id, n, c]) => `<div class="u6x-ctl"><b style="color:${COL[c]};min-width:auto">${n}</b><button type="button" data-d="${id}:-1" aria-label="less">−</button><span data-n="${id}"></span><button type="button" data-d="${id}:1" aria-label="more">+</button></div>`).join("")}</div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,380px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Furthest away</b><span data-f></span></div><div class="u6pw"><b>Home after</b><span data-h></span></div><div class="u6pp"><b>Distance travelled</b><span data-t></span></div><div class="u6pw"><b>Average speed</b><span data-a></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    host.querySelectorAll("[data-n]").forEach((e) => (e.textContent = v[e.dataset.n]));
    const d = v.so * v.to, tb = d / v.sb, T = v.to + v.w + tb, P = [[0, 0], [v.to, d], [v.to + v.w, d], [T, 0]];
    q("[data-g]").innerHTML = graph(RLG([0, Math.max(3, Math.ceil(T)), 0.5], niceAxis(Math.max(10, d), 6), "Time (hours)", YT, { lines: [LN(P.slice(0, 2), "accent1"), LN(P.slice(1, 3), "accent3"), LN(P.slice(2), "accent4")], dots: P.map(([x, y]) => DT(x, y)), xl: 1 }), 380);
    q("[data-f]").textContent = `${d} km`; q("[data-h]").textContent = `${r1d(T)} h`; q("[data-t]").textContent = `${2 * d} km`; q("[data-a]").textContent = `${r1d((2 * d) / T)} km/h`;
    q("[data-why]").innerHTML = `Home at ${v.sb} km/h takes ${d} ÷ ${v.sb} = <b>${r1d(tb)} hours</b>, so the line goes <b>down</b> to the time axis. The displacement ends at 0, but ${2 * d} km were travelled: average speed <b>${r1d((2 * d) / T)} km/h</b>.`;
  }
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, d] = bt.dataset.d.split(":"), c = ctl.find((x) => x[0] === id); v[id] = Math.min(c[4], Math.max(c[3], Math.round((v[id] + d * c[5]) * 10) / 10)); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const TP = [[0, 0], [2, 30], [3, 30], [5, 0]];
const posAt = (t) => (t <= 2 ? 15 * t : t <= 3 ? 30 : Math.max(0, 30 - 15 * (t - 3)));
const tripG = (o) => RLG([0, 5.5, 0.5], [0, 35, 5], "Time (hours)", YT, { xl: 1, yl: 10, ...o });
const KWVIZ = {
  displacement: (t) => { const tt = (t * 0.8) % 5.5, x = Math.min(5, tt), y = posAt(x); return { spec: tripG({ lines: [LN(TP, "#C9D0E0")], dots: [DT(x, y)] }), cap: `<b>${y.toFixed(0)} km</b> from home` }; },
  "displacement-time graph": (t) => ({ spec: tripG({ lines: [LN(TP)] }), cap: "Up: going away. Down: <b>coming back</b>" }),
  "return journey": (t) => ({ spec: tripG({ lines: [LN(TP, "#C9D0E0"), LN([[3, 30], [5, 0]], "accent1")] }), cap: "The way back: the graph goes <b>down</b> to 0" }),
  "distance travelled": (t) => ({ spec: tripG({ lines: [LN(TP)] }), cap: "30 out + 30 back = <b>60 km</b> travelled" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  back: (t) => { const tt = (t * 0.8) % 5.5, x = Math.min(5, tt), y = posAt(x); return { spec: tripG({ lines: [LN(TP.filter(([a]) => a < x).concat([[x, y]]))], dots: [DT(x, y)] }), step: `${y.toFixed(0)} km`, cap: x <= 2 ? "Going away: <b>up</b>" : x <= 3 ? "Stopped: <b>flat</b>" : x < 5 ? "Coming back: <b>down</b>" : "Home: <b>0 km</b>" }; },
  speeds: (t) => { const k = Math.floor(t / 2) % 2; return { spec: tripG({ lines: [LN(TP, "#C9D0E0"), LN(k ? [[3, 30], [5, 0]] : [[0, 0], [2, 30]], "accent1")] }), step: k ? "back" : "out", cap: k ? "Back: 30 ÷ 2 = <b>15 km/h</b> (gradient −15)" : "Out: 30 ÷ 2 = <b>15 km/h</b>" }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const nm = pick(["Ana", "Ben", "Kai", "Mia", "Zara", "Sam"]);
    const trip = () => { const s1 = int(2, 8) * 5, t1 = pick([1, 2, 3]), w = pick([0.5, 1, 1.5]), d = s1 * t1, t2 = pick([1, 1.5, 2, 2.5, 3].filter((x) => Number.isInteger(d / x))); return { s1, t1, w, d, t2, s2: d / t2, P: [[0, 0], [t1, d], [t1 + w, d], [t1 + w + t2, 0]] }; };
    const G = {
      "0-green-0": () => { const T = trip(); return { q: "Look at the graph. How far from home is the furthest point?", a: `${T.d} km`, parts: [{ t: "num", v: T.d, label: "Distance (km)" }], graph: DGR(T.P, { dots: T.P.slice(1).map(([x, y]) => DT(x, y)) }) }; },
      "0-green-1": () => { const T = trip(); return { q: `A journey goes ${nice(T.P)}, in hours and km. How many hours is the traveller stopped?`, a: `${T.w} hour${T.w === 1 ? "" : "s"}`, parts: [{ t: "num", v: T.w, label: "Hours" }] }; },
      "0-green-2": () => { const T = trip(); return { q: `A journey goes ${nice(T.P)}, in hours and km. After how many hours is the traveller back home?`, a: `${T.P[3][0]} hours`, parts: [{ t: "num", v: T.P[3][0], label: "Hours" }] }; },
      "0-yellow-0": () => { let s1, t1, w, s2, d; do { s1 = int(3, 8); t1 = pick([1, 2, 3]); w = pick([0.5, 1]); s2 = int(2, 8); d = s1 * t1; } while (s1 === s2 || !Number.isInteger((d / s2) * 2) || d / s2 > 4); return { q: `${nm} walks at ${s1} km/h for ${t1} hour${t1 > 1 ? "s" : ""}, rests for ${w === 1 ? "1 hour" : "30 minutes"}, then walks home at ${s2} km/h. The corners of the graph are (${t1}, ?), (${t1 + w}, ?) and (?, 0). Find the missing numbers.`, a: `(${t1}, ${d}), (${t1 + w}, ${d}), (${t1 + w + d / s2}, 0)`, parts: [{ t: "num", v: d, label: `(${t1}, ?)` }, { t: "num", v: d, label: `(${t1 + w}, ?)` }, { t: "num", v: t1 + w + d / s2, label: "(?, 0)" }] }; },
      "0-yellow-1": () => { const T = trip(); if (T.d % 2) return G["0-yellow-1"](); const tm = T.t1 + T.w + T.t2 / 2; return { q: `A journey goes ${nice(T.P)}, in hours and km. How far from home is the traveller after ${tm} hours?`, a: `${T.d / 2} km, on the way back`, parts: [{ t: "num", v: T.d / 2, label: "Distance (km)" }] }; },
      "0-yellow-2": () => { const T = trip(); if (T.d % 2) return G["0-yellow-2"](); const a = T.t1 / 2, b = T.t1 + T.w + T.t2 / 2; return { q: `A journey goes ${nice(T.P)}, in hours and km. At what two times is the traveller ${T.d / 2} km from home?`, a: `${a} hours and ${b} hours`, parts: [{ t: "num", v: a, label: "First time (h)" }, { t: "num", v: b, label: "Second time (h)" }] }; },
      "0-red-0": () => { let D, s1, s2; do { D = pick([12, 18, 24, 30, 36, 48]); s1 = pick([8, 12, 16, 24]); s2 = pick([6, 8, 12, 16]); } while (s1 === s2 || !Number.isInteger((D / s1) * 2) || !Number.isInteger((D / s2) * 2)); const T = D / s1 + 0.5 + D / s2; return { q: `A ferry sails ${D} km out at ${s1} km/h, waits 30 minutes, then sails back at ${s2} km/h. How many hours after leaving does it get back?`, a: `${D / s1} + 0.5 + ${D / s2} = ${T} hours`, parts: [{ t: "num", v: T, label: "Hours" }] }; },
      "0-red-1": () => { let a, b, T, d; do { a = int(3, 8); b = int(2, 8); T = int(2, 6); d = (T * a * b) / (a + b); } while (a === b || !Number.isInteger(d)); return { q: `${nm} walks out at ${a} km/h and straight back at ${b} km/h. The whole walk takes ${T} hours. How far out did ${nm} walk?`, a: `d/${a} + d/${b} = ${T}: ${d} km`, parts: [{ t: "num", v: d, label: "Distance (km)" }] }; },
      "0-red-2": () => { const T = trip(); if (T.d % 2) return G["0-red-2"](); return { q: `A journey goes ${nice(T.P)}, in hours and km. Between which two times is the traveller more than ${T.d / 2} km from home?`, a: `Between ${T.t1 / 2} and ${T.t1 + T.w + T.t2 / 2} hours`, parts: [{ t: "num", v: T.t1 / 2, label: "From (h)" }, { t: "num", v: T.t1 + T.w + T.t2 / 2, label: "To (h)" }] }; },
      "1-green-0": () => { const T = trip(); return { q: "Look at the graph. What is the speed on the way back, in km/h?", a: `${T.d} km in ${T.t2} hours: ${T.s2} km/h`, parts: [{ t: "num", v: T.s2, label: "Speed (km/h)" }], graph: DGR(T.P, { dots: T.P.slice(1).map(([x, y]) => DT(x, y)) }) }; },
      "1-green-1": () => { const d = int(2, 15); return { q: `A walk goes ${d} km out and ${d} km back to the start. What is the distance travelled? What is the displacement at the end?`, a: `${2 * d} km, 0 km`, parts: [{ t: "num", v: 2 * d, label: "Distance travelled (km)" }, { t: "num", v: 0, label: "Displacement (km)" }] }; },
      "1-green-2": () => { const v = int(3, 15), T = int(2, 6); return { q: `A round trip covers ${v * T} km in ${T} hours altogether. What is the average speed?`, a: `${v} km/h`, parts: [{ t: "num", v, label: "Average speed (km/h)" }] }; },
      "1-yellow-0": () => { const T = trip(); return { q: `A journey goes ${nice(T.P)}, in hours and km. Find the speed out and the speed back.`, a: `${T.s1} km/h and ${T.s2} km/h`, parts: [{ t: "num", v: T.s1, label: "Out (km/h)" }, { t: "num", v: T.s2, label: "Back (km/h)" }] }; },
      "1-yellow-1": () => { let T; do { T = trip(); } while (!Number.isInteger((2 * T.d) / T.P[3][0])); return { q: `A journey goes ${nice(T.P)}, in hours and km. Find the distance travelled and the average speed.`, a: `${2 * T.d} km, ${(2 * T.d) / T.P[3][0]} km/h`, parts: [{ t: "num", v: 2 * T.d, label: "Distance (km)" }, { t: "num", v: (2 * T.d) / T.P[3][0], label: "Average (km/h)" }] }; },
      "1-yellow-2": () => { let D, t1, t2; do { D = pick([30, 40, 45, 60, 90, 120]); t1 = pick([1, 1.5, 2, 3]); t2 = pick([1, 1.5, 2, 3]); } while (t1 === t2 || !Number.isInteger(D / t1) || !Number.isInteger(D / t2)); return { q: `A car drives ${D} km to a beach in ${t1} hours, stays 3 hours, then drives back in ${t2} hours. Find its speed there and its speed back.`, a: `${D / t1} km/h and ${D / t2} km/h`, parts: [{ t: "num", v: D / t1, label: "There (km/h)" }, { t: "num", v: D / t2, label: "Back (km/h)" }] }; },
      "1-red-0": () => { let a, t, b, tb, T, avg; do { a = int(4, 15); t = pick([1, 2]); b = int(3, 15); tb = (a * t) / b; T = t + tb; avg = (2 * a * t) / T; } while (a === b || !Number.isInteger(tb * 2) || !Number.isInteger(avg)); return { q: `A runner runs out at ${a} km/h for ${t} hour${t > 1 ? "s" : ""}, then straight back at ${b} km/h. How long does the whole run take? What is the average speed?`, a: `${t} + ${tb} = ${T} hours: ${2 * a * t} ÷ ${T} = ${avg} km/h`, parts: [{ t: "num", v: T, label: "Hours" }, { t: "num", v: avg, label: "Average (km/h)" }] }; },
      "1-red-1": () => { let D, a, b, avg; do { D = pick([30, 60, 90, 120]); a = pick([10, 15, 20, 30, 40, 45, 60]); b = pick([10, 15, 20, 30, 40, 45, 60]); avg = (2 * D) / (D / a + D / b); } while (a === b || D % a || D % b || !Number.isInteger(avg)); return { q: `A bus goes ${D} km out at ${a} km/h and back the same way at ${b} km/h. What is its average speed for the round trip?`, a: `${D / a} + ${D / b} = ${D / a + D / b} hours: ${2 * D} ÷ ${D / a + D / b} = ${avg} km/h`, parts: [{ t: "num", v: avg, label: "Average (km/h)" }] }; },
      "1-red-2": () => { let D, a, v, back; do { D = pick([4, 6, 8, 10, 12]); a = pick([4, 5, 6, 8]); v = pick([3, 4, 5]); back = (2 * D) / v - D / a; } while (!(back > 0) || !Number.isInteger(back * 2) || D % a || v >= a); return { q: `A walker walks ${D} km out at ${a} km/h and back the same way. Her average speed for the whole walk is ${v} km/h. How many hours did the walk back take?`, a: `${2 * D} ÷ ${v} = ${(2 * D) / v} hours in all, ${D / a} out: ${back} hours`, parts: [{ t: "num", v: back, label: "Hours" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "The highest point of the graph.", look: [/furthest/] },
    "0-green-1": { how: 0, t: "Find the flat section. How long does it last?", look: [/→/] },
    "0-green-2": { how: 0, t: "Home is where the graph meets the time axis: (?, 0).", look: [/, 0\)$/] },
    "0-yellow-0": { how: 1, t: "Out: speed × time. Back: time = distance ÷ speed.", look: [/walks home at/] },
    "0-yellow-1": { how: 2, t: "Which section is that time in? How far through it?", look: [/after/] },
    "0-yellow-2": { how: 2, t: "Once on the way out, once on the way back.", look: [/two times/] },
    "0-red-0": { how: 1, t: "Time out + wait + time back.", look: [/sails/] },
    "0-red-1": { how: 1, t: "Try a distance: how long out and back? Adjust until it's the total time.", look: [/takes/] },
    "0-red-2": { how: 2, t: "When does it pass the halfway height going out? And coming back?", look: [/more than/] },
    "1-green-0": { how: 0, t: "Distance back ÷ time back.", look: [/way back/] },
    "1-green-1": { how: 2, t: "Distance travelled: out + back. Displacement: how far from the start at the end.", look: [/back to the start/] },
    "1-green-2": { how: 2, t: "Total distance ÷ total time.", look: [/altogether/] },
    "1-yellow-0": { how: 0, t: "Out: distance ÷ time. Back: distance ÷ time.", look: [/→/] },
    "1-yellow-1": { how: 2, t: "Distance travelled is there and back.", look: [/→/] },
    "1-yellow-2": { how: 0, t: "Speed = distance ÷ time, each way.", look: [/drives/] },
    "1-red-0": { how: 2, t: "How far out? Then how long back?", look: [/runs out/] },
    "1-red-1": { how: 2, t: "Find each time first. Average = total distance ÷ total time.", look: [/round trip/] },
    "1-red-2": { how: 2, t: "Total time = total distance ÷ average speed.", look: [/average speed/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "There-and-back generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: the speed on the way back. Medium: the average speed of a round trip with a stop. Hard: out at one speed, back at another.",
  make(level) {
    const R = U7.R, P = U7.pick;
    if (level === "easy") { const s = R(2, 10) * 5, t = R(1, 3), x0 = R(2, 4); return { q: `A section goes from (${x0}, ${s * t}) to (${x0 + t}, 0), in hours and km. What is the speed on the way back, in km/h?`, ans: s, work: `${s * t} km in ${t} hours: ${s} km/h.` }; }
    if (level === "medium") { let d, t1, w, t2; do { d = R(2, 10) * 5; t1 = R(1, 3); w = R(1, 2); t2 = R(1, 3); } while ((2 * d) % (t1 + w + t2)); return { q: `A trip goes ${d} km out in ${t1} h, stops for ${w} h, then comes back in ${t2} h. What is the average speed in km/h?`, ans: (2 * d) / (t1 + w + t2), work: `${2 * d} km in ${t1 + w + t2} hours.` }; }
    let D, a, b, avg; do { D = P([30, 60, 90, 120]); a = P([10, 15, 20, 30, 40, 60]); b = P([10, 15, 20, 30, 40, 60]); avg = (2 * D) / (D / a + D / b); } while (a === b || D % a || D % b || !Number.isInteger(avg));
    return { q: `A cyclist rides ${D} km out at ${a} km/h and back at ${b} km/h. What is the average speed in km/h?`, ans: avg, work: `${D / a} h + ${D / b} h. ${2 * D} ÷ ${D / a + D / b} = ${avg}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "practice graph", sub: "Graph 1 is for Bronze 1–5, Silver 1–3 and 5, and Gold 1 and 2.", items: [{ label: "Graph 1: a journey there and back", spec: RLG([0, 6, 0.5], [0, 40, 5], "Time (hours)", YT, { lines: [LN([[0, 0], [1, 20], [2, 20], [3, 30], [5, 0]])], dots: [DT(1, 20, "(1, 20)", "accent1", { dx: -1.8 }), DT(2, 20, "(2, 20)", "accent1", { dx: 1.8, dy: 1.6 }), DT(3, 30, "(3, 30)", "accent1", { dx: 1.8 }), DT(5, 0)], xl: 1, yl: 10 }) }] };

// ---------- Build it up: average speed of a round trip ----------
const BUILDUP = (() => {
  const P = U7.pick;
  const mix = () => { let D, a, b; do { D = P([30, 60, 90, 120]); a = P([10, 15, 20, 30, 40, 60]); b = P([10, 15, 20, 30, 40, 60]); } while (a === b || D % a || D % b || (2 * D) % (D / a + D / b)); return { D, a, b, ta: D / a, tb: D / b }; };
  const pic = (M) => RLG([0, M.ta + M.tb + 1, 1], niceAxis(M.D, 6), "Time (hours)", YT, { lines: [LN([[0, 0], [M.ta, M.D], [M.ta + M.tb, 0]])] });
  const q = (M) => `A bus goes ${M.D} km out at ${M.a} km/h and back the same way at ${M.b} km/h. What is its average speed?`;
  const s1 = (M) => ({ kind: "num", ans: M.ta, label: "Time out: <b>distance ÷ speed</b> (h)", why: () => "Time = distance ÷ speed.", hint: `${M.D} ÷ ${M.a}` });
  const s2 = (M) => ({ kind: "num", ans: M.tb, label: "Time back (h)", why: () => "Distance ÷ speed again.", hint: `${M.D} ÷ ${M.b}` });
  const s3 = (M) => ({ kind: "num", ans: 2 * M.D, label: "Distance travelled: <b>out + back</b> (km)", why: () => "Not the displacement, which is 0.", hint: `${M.D} + ${M.D}` });
  const s4 = (M) => ({ kind: "num", ans: (2 * M.D) / (M.ta + M.tb), label: "Average speed: <b>total ÷ total</b> (km/h)", why: () => "Distance travelled ÷ total time.", hint: `${2 * M.D} ÷ ${M.ta + M.tb}` });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Time each way", "New: distance ÷ speed, twice.", (M) => [s1(M), s2(M)]),
    card("Distance travelled", "New: out + back.", (M) => [s1(M), s2(M), s3(M)]),
    card("Average speed", "New: total ÷ total.", (M) => [s1(M), s2(M), s3(M), s4(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "time out:", ans: M.ta, why: () => "Distance ÷ speed.", hint: "Divide." },
        { kind: "num", pre: "time back:", ans: M.tb, why: () => "Distance ÷ speed.", hint: "Divide." },
        { kind: "num", pre: "average speed:", ans: (2 * M.D) / (M.ta + M.tb), why: () => "Total ÷ total.", hint: "Divide." }] }] }; } },
  ];
  return { 1: { title: "average speed of a round trip", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
