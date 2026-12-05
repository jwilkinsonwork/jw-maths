// U7-L3 Piecewise relationships (2): lesson-specific interactive code
const { R: rI, pick: pK, gcd: GCD, fmt: FMT } = U7;
const r2 = (x) => +(+x).toFixed(2);
const sgn = (x) => (x > 0 ? `+${x}` : x < 0 ? `−${-x}` : "0");
// corners of fill/empty sections; the tank can't go below 0 (it stops there)
const runSecs = (s, secs) => { const P = [[0, s]], seg = []; let empty = null; secs.forEach(([rate, t], i) => { if (t <= 0) return; const st = P.length - 1, [x, y] = P[st]; let ny = y + rate * t, nx = x + t; if (ny < 0) { nx = x + y / -rate; ny = 0; if (empty === null) empty = nx; P.push([nx, 0]); if (x + t > nx) P.push([x + t, 0]); } else P.push([nx, ny]); seg.push({ i, pts: P.slice(st) }); }); return { P, empty, seg }; };

// ---------- explorer: the fill-and-empty builder ----------
function mountExplorer(host) {
  const v = { s: 0, r1: 12, t1: 5, r2: 0, t2: 3, r3: -15, t3: 5 };
  const ctl = [["s", "Start (litres)", "accent5", 0, 60, 10], ["r1", "Section 1: litres/min", "accent1", -20, 20, 1], ["t1", "minutes", "accent1", 0, 6, 1], ["r2", "Section 2: litres/min", "accent3", -20, 20, 1], ["t2", "minutes", "accent3", 0, 6, 1], ["r3", "Section 3: litres/min", "accent4", -20, 20, 1], ["t3", "minutes", "accent4", 0, 6, 1]];
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${ctl.map(([id, n, c]) => `<div class="u6x-ctl"><b style="color:${COL[c]};min-width:auto">${n}</b><button type="button" data-d="${id}:-1" aria-label="less">−</button><span data-n="${id}"></span><button type="button" data-d="${id}:1" aria-label="more">+</button></div>`).join("")}</div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,360px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>At the end</b><span data-e></span></div><div class="u6pw"><b>Empty at</b><span data-x></span></div><div class="u6pp"><b>Fastest change</b><span data-f></span></div><div class="u6pw"><b>Rates</b><span data-r style="font-size:18px"></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const secs = [[v.r1, v.t1], [v.r2, v.t2], [v.r3, v.t3]], { P, empty, seg } = runSecs(v.s, secs), T = P[P.length - 1][0] || 1;
    host.querySelectorAll("[data-n]").forEach((e) => (e.textContent = e.dataset.n.startsWith("r") ? sgn(v[e.dataset.n]) : v[e.dataset.n]));
    q("[data-g]").innerHTML = graph(RLG([0, Math.max(6, Math.ceil(T)), 1], niceAxis(Math.max(10, ...P.map((p) => p[1])), 8), "Time (minutes)", "Water (litres)", { lines: seg.map((g) => LN(g.pts, ["accent1", "accent3", "accent4"][g.i])), dots: P.map(([x, y]) => DT(x, y, "", "accent1")) }), 440);
    const live = secs.map((s, i) => [s, i]).filter(([s]) => s[1] > 0), fast = live.length ? live.reduce((a, b) => (Math.abs(b[0][0]) > Math.abs(a[0][0]) ? b : a)) : null;
    q("[data-e]").textContent = `${r2(P[P.length - 1][1])} litres`; q("[data-x]").textContent = empty === null ? "never" : `${r2(empty)} min`;
    q("[data-f]").textContent = fast ? `Section ${fast[1] + 1}` : "–"; q("[data-r]").textContent = live.map(([s]) => sgn(s[0])).join(", ");
    q("[data-why]").innerHTML = live.map(([[rate, t], i]) => `Section ${i + 1}: ${rate > 0 ? `<b>filling</b> at ${rate} litres a minute` : rate < 0 ? `<b>emptying</b> at ${-rate} litres a minute (rate ${sgn(rate)})` : "<b>flat</b>, rate 0"}.`).join(" ") + (empty !== null ? ` The tank is empty at <b>${r2(empty)} minutes</b>: that's where the graph meets the x-axis.` : "");
  }
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, d] = bt.dataset.d.split(":"), c = ctl.find((x) => x[0] === id); v[id] = Math.min(c[4], Math.max(c[3], v[id] + d * c[5])); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const BATHP = [[0, 0], [5, 60], [9, 60], [13, 0]];
const bathSpec = (hl, o = {}) => RLG([0, 14, 1], [0, 70, 10], "Time (minutes)", "Water (litres)", { lines: [LN(BATHP, "#C9D0E0"), ...(hl ? [LN(hl, "accent1")] : [])], xl: 2, ...o });
const KWVIZ = {
  "negative gradient": (t) => ({ spec: bathSpec([[9, 60], [13, 0]]), cap: "Going down: <b>−15 litres a minute</b>" }),
  "zero gradient": (t) => ({ spec: bathSpec([[5, 60], [9, 60]]), cap: "Flat: <b>0 litres a minute</b>, nothing changes" }),
  "rate of change": (t) => { const i = Math.floor(t / 1.6) % 3; return { spec: bathSpec([BATHP[i], BATHP[i + 1]]), cap: ["<b>+12</b> litres per minute", "<b>0</b> litres per minute", "<b>−15</b> litres per minute"][i] }; },
  increasing: (t) => ({ spec: bathSpec([[0, 0], [5, 60]]), cap: "Increasing: the water goes <b>up</b>" }),
  decreasing: (t) => ({ spec: RLG([0, 10, 1], [0, 28, 4], "Time (hours)", "Height (cm)", { lines: [LN([[0, 24], [10, 0]], "accent1")] }), cap: "Decreasing: the candle gets <b>shorter</b>" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  updown: (t) => { const x = Math.min(13, (t * 2) % 16), y = x <= 5 ? 12 * x : x <= 9 ? 60 : 60 - 15 * (x - 9), P = BATHP.filter(([px]) => px < x).concat([[x, y]]);
    return { spec: RLG([0, 14, 1], [0, 70, 10], "Time (minutes)", "Water (litres)", { lines: [LN(P)], dots: [DT(x, y)], xl: 2 }), step: `${x.toFixed(0)} min: ${y.toFixed(0)} l`, cap: x <= 5 ? "Filling: going <b>up</b>" : x <= 9 ? "Left alone: <b>flat</b>" : "Draining: going <b>down</b>" }; },
  rates: (t) => { const i = Math.floor(t / 2) % 3; return { spec: bathSpec([BATHP[i], BATHP[i + 1]], { marks: [{ x: [4, 7, 10][i], y: [22, 66, 22][i], t: ["+12", "0", "−15"][i] }] }), step: ["+12", "0", "−15"][i], cap: ["60 ÷ 5 = <b>+12</b> litres per minute", "0 ÷ 4 = <b>0</b>", "−60 ÷ 4 = <b>−15</b> litres per minute"][i] }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const G = {
      "0-green-0": () => { const d = int(4, 15), V = d * int(5, 10), t = int(2, 4); return { q: `A bath has ${V} litres in it. It drains at ${d} litres per minute. How much is left after ${t} minutes?`, a: `${V} − ${d * t} = ${V - d * t} litres`, parts: [{ t: "num", v: V - d * t, label: "Litres" }] }; },
      "0-green-1": () => { const d = int(4, 15), k = int(4, 10), V = d * k; return { q: `A bath has ${V} litres in it. It drains at ${d} litres per minute. How long until it is empty?`, a: `${V} ÷ ${d} = ${k} minutes`, parts: [{ t: "num", v: k, label: "Minutes" }], graph: RLG([0, k + 1, 1], niceAxis(V, 6), "Time (minutes)", "Water (litres)", { lines: [LN([[0, V], [k, 0]])], dots: [DT(0, V, `(0, ${V})`, "accent1", { dx: 1.8 })] }) }; },
      "0-green-2": () => { const f = int(8, 20), t1 = int(2, 5), w = int(2, 4), V = f * t1, ds = [2, 3, 4, 5, 6].filter((k) => V % k === 0), k = pick(ds.length ? ds : [1]), d = V / k; return { q: `A bath fills at ${f} litres a minute for ${t1} minutes, is left for ${w} minutes, then drains at ${d} litres a minute. Its corners are (0, 0), (${t1}, ?), (${t1 + w}, ?) and (?, 0). Find the missing numbers.`, a: `(${t1}, ${V}), (${t1 + w}, ${V}), (${t1 + w + k}, 0)`, parts: [{ t: "num", v: V, label: `(${t1}, ?)` }, { t: "num", v: V, label: `(${t1 + w}, ?)` }, { t: "num", v: t1 + w + k, label: "(?, 0)" }] }; },
      "0-yellow-0": () => { const h = int(20, 40), b = int(2, 4), t = int(3, Math.floor((h - 2) / b)); return { q: `A candle is ${h} cm tall and burns ${b} cm an hour for ${t} hours. How tall is it then?`, a: `${h} − ${b * t} = ${h - b * t} cm`, parts: [{ t: "num", v: h - b * t, label: "Height (cm)" }] }; },
      "0-yellow-1": () => { let s, l, t1, c, t2, e; do { s = pick([70, 75, 80, 85, 90, 95]); l = pick([10, 15, 20]); t1 = int(2, 3); c = pick([15, 20, 25]); t2 = int(1, 2); e = s - l * t1 + c * t2; } while (e > 100); return { q: `A phone battery is at ${s}%. It loses ${l}% an hour for ${t1} hours, then charges at ${c}% an hour for ${t2} hour${t2 > 1 ? "s" : ""}. What is the battery after ${t1 + t2} hours?`, a: `${s} − ${l * t1} + ${c * t2} = ${e}%`, parts: [{ t: "num", v: e, label: "Battery (%)" }] }; },
      "0-yellow-2": () => { const u = int(2, 4), t1 = int(3, 5), w = int(1, 4), d = int(1, 3), t2 = int(1, Math.floor((u * t1 - 1) / d)); return { q: `A lift starts at floor 0. It goes up ${u} floors a second for ${t1} seconds, waits ${w} seconds, then comes down ${d} floor${d > 1 ? "s" : ""} a second for ${t2} seconds. Which floor does it end on?`, a: `${u * t1} − ${d * t2} = floor ${u * t1 - d * t2}`, parts: [{ t: "num", v: u * t1 - d * t2, label: "Floor" }] }; },
      "0-red-0": () => { const r1 = int(5, 10), t1 = int(3, 6), r2 = int(8, 15), k = int(2, 6), V = r1 * t1 + r2 * k; return { q: `A tank holds ${V} litres. It drains at ${r1} litres a minute for ${t1} minutes, then at ${r2} litres a minute until it is empty. How long does it take to empty?`, a: `${V - r1 * t1} left after ${t1} minutes, then ${V - r1 * t1} ÷ ${r2} = ${k} more: ${t1 + k} minutes`, parts: [{ t: "num", v: t1 + k, label: "Minutes" }] }; },
      "0-red-1": () => { const out = int(2, 6), net = int(4, 10), inn = out + net, k = int(4, 9); return { q: `A bath fills from a tap at ${inn} litres a minute, but the plug is out and ${out} litres a minute drain away. How long does it take to reach ${net * k} litres?`, a: `It gains ${net} litres a minute: ${net * k} ÷ ${net} = ${k} minutes`, parts: [{ t: "num", v: k, label: "Minutes" }] }; },
      "0-red-2": () => { let d, t, cs; do { d = int(10, 25); t = int(3, 8); cs = [15, 20, 24, 25, 30, 36, 40, 45, 50, 60].filter((x) => (d * t) % x === 0 && x !== d && (d * t) / x >= 2); } while (!cs.length); const F = pick(cs); return { q: `A pool has 200 litres. It is drained at ${d} litres a minute for ${t} minutes, then refilled at ${F} litres a minute. How long does refilling take to get back to 200 litres?`, a: `${d * t} litres were drained: ${d * t} ÷ ${F} = ${(d * t) / F} minutes`, parts: [{ t: "num", v: (d * t) / F, label: "Minutes" }] }; },
      "1-green-0": () => { const y = int(2, 9) * 10, x1 = int(0, 3), t = int(2, 6); return { q: `A section goes from (${x1}, ${y}) to (${x1 + t}, ${y}). What is its rate? (It's flat.)`, a: "0", parts: [{ t: "num", v: 0, label: "Rate" }] }; },
      "1-green-1": () => { const k = int(3, 8), d = int(5, 15), V = d * k; return { q: `A section goes from (0, ${V}) to (${k}, 0). How much did the water go down by? How long did it take?`, a: `${V} litres, in ${k} minutes`, parts: [{ t: "num", v: V, label: "Down by (litres)" }, { t: "num", v: k, label: "Time (minutes)" }] }; },
      "1-green-2": () => { const k = int(3, 8), d = int(5, 15), V = d * k; return { q: `A section goes from (0, ${V}) to (${k}, 0). What is its rate, in litres per minute?`, a: `−${V} ÷ ${k} = −${d}`, parts: [{ t: "num", v: -d, label: "Litres per minute" }], graph: RLG([0, k + 1, 1], niceAxis(V, 6), "Time (minutes)", "Water (litres)", { lines: [LN([[0, V], [k, 0]])], dots: [DT(0, V, `(0, ${V})`, "accent1", { dx: 1.8 }), DT(k, 0, `(${k}, 0)`, "accent1", { dx: -1.2 })] }) }; },
      "1-yellow-0": () => { const b = int(2, 6), k = int(4, 9); return { q: `A candle graph goes from (0, ${b * k}) to (${k}, 0). What is the rate, in cm per hour?`, a: `−${b * k} ÷ ${k} = −${b}`, parts: [{ t: "num", v: -b, label: "cm per hour" }] }; },
      "1-yellow-1": () => { const f = int(6, 15), t1 = int(2, 5), w = int(1, 3), V = f * t1, k = pick([2, 3, 4, 5, 6].filter((x) => V % x === 0)), d = V / k; return { q: `A tank graph goes (0, 0) → (${t1}, ${V}) → (${t1 + w}, ${V}) → (${t1 + w + k}, 0). Find the rate in each section.`, a: `${f}, 0 and −${d} litres per minute`, parts: [{ t: "num", v: f, label: "Section 1" }, { t: "num", v: 0, label: "Section 2" }, { t: "num", v: -d, label: "Section 3" }] }; },
      "1-yellow-2": () => { let a, b, ka, kb; do { a = int(8, 20); b = int(8, 20); ka = int(3, 8); kb = int(3, 8); } while (a === b); return { q: `Tank A empties from (0, ${a * ka}) to (${ka}, 0). Tank B empties from (0, ${b * kb}) to (${kb}, 0). Which tank empties faster?`, a: `A: −${a}, B: −${b} litres per minute. Tank ${a > b ? "A" : "B"}`, parts: [{ t: "choice", opts: ["Tank A", "Tank B"], v: a > b ? 0 : 1, label: "Faster" }] }; },
      "1-red-0": () => { const x1 = int(1, 4), t = int(3, 6), d = int(4, 15), y2 = int(1, 4) * 5, y1 = y2 + d * t; return { q: `A section goes from (${x1}, ${y1}) to (${x1 + t}, ${y2}). What is its rate?`, a: `${y2 - y1} ÷ ${t} = −${d}`, parts: [{ t: "num", v: -d, label: "Rate" }] }; },
      "1-red-1": () => { let f, e, V; do { f = int(10, 25); e = int(12, 30); V = pick([60, 72, 84, 90, 96, 120]); } while (f === e || V % f || V % e || V / f === V / e); return { q: `A bath holds ${V} litres when full. It fills at ${f} litres a minute and empties at a rate of −${e} litres a minute. How much longer does ${V / f > V / e ? "filling take than emptying" : "emptying take than filling"}?`, a: `${V / f} minutes to fill, ${V / e} to empty: ${Math.abs(V / f - V / e)} minute${Math.abs(V / f - V / e) === 1 ? "" : "s"} longer`, parts: [{ t: "num", v: Math.abs(V / f - V / e), label: "Minutes longer" }] }; },
      "1-red-2": () => { const d = int(3, 9), k = int(4, 10), x1 = int(1, 4); return { q: `A section has a rate of −${d} litres per minute. It starts at (${x1}, ${d * k}). Where does it meet the x-axis? Give the x-value.`, a: `${d * k} ÷ ${d} = ${k} minutes after ${x1}: x = ${x1 + k}`, parts: [{ t: "num", v: x1 + k, label: "x" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Take away rate × time.", look: [/drains at \d+/] },
    "0-green-1": { how: 0, t: "Amount ÷ rate gives the time.", look: [/drains at \d+/] },
    "0-green-2": { how: 0, t: "Fill, then the same height while it's left, then the time to drain.", look: [/\(\?, 0\)/] },
    "0-yellow-0": { how: 1, t: "A burning candle gets shorter: take away.", look: [/burns \d+ cm/] },
    "0-yellow-1": { how: 1, t: "Take away while it's used, add while it charges.", look: [/loses \d+%/] },
    "0-yellow-2": { how: 2, t: "Up adds floors, down takes them away.", look: [/goes up \d+/] },
    "0-red-0": { how: 0, t: "How much is left after the first section? Then how long at the new rate?", look: [/drains at \d+ litres a minute for/] },
    "0-red-1": { how: 0, t: "Some comes in, some goes out. What is the overall rate?", look: [/plug is out/] },
    "0-red-2": { how: 0, t: "How much was drained? Refill that much.", look: [/drained at \d+/] },
    "1-green-0": { how: 0, t: "No change in y.", look: [/It's flat/] },
    "1-green-1": { how: 0, t: "Start value − end value, and end time − start time.", look: [/\(0, \d+\)/] },
    "1-green-2": { how: 0, t: "Change in y ÷ change in x. Going down means negative.", look: [/\(0, \d+\)/] },
    "1-yellow-0": { how: 1, t: "The height goes down, so the rate is negative.", look: [/\(0, \d+\)/] },
    "1-yellow-1": { how: 0, t: "One section at a time: change in y ÷ change in x.", look: [/→/] },
    "1-yellow-2": { how: 2, t: "Find both rates and compare their sizes.", look: [/Tank B/] },
    "1-red-0": { how: 0, t: "End − start for both y and x.", look: [/goes from/] },
    "1-red-1": { how: 2, t: "Time to fill = amount ÷ fill rate. Time to empty = amount ÷ empty rate.", look: [/holds \d+ litres/] },
    "1-red-2": { how: 0, t: "How long does it take to lose all that water? Add it on to the start time.", look: [/starts at/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Up and down generator", intro: "A new question every time. Pick your level. Each question asks for one number (negative rates are fine: type −8 or -8).",
  note: "Easy: draining and emptying. Medium: the rate of a falling section. Hard: in and out at the same time, and working backwards.",
  make(level) {
    const R = U7.R, P = U7.pick;
    if (level === "easy") { const d = R(4, 15), k = R(3, 10), V = d * k; return { q: `A tank has ${V} litres and drains at ${d} litres a minute. How many minutes until it is empty?`, ans: k, spec: RLG([0, k + 1, 1], niceAxis(V, 6), "Time (minutes)", "Water (litres)", { lines: [LN([[0, V], [k, 0]])] }), work: `${V} ÷ ${d} = ${k} minutes.` }; }
    if (level === "medium") { const x1 = R(0, 4), t = R(2, 6), d = R(3, 15), y2 = R(0, 4) * 5, y1 = y2 + d * t; return { q: `A section goes from (${x1}, ${y1}) to (${x1 + t}, ${y2}). What is its rate?`, ans: -d, spec: RLG([0, x1 + t + 1, 1], niceAxis(y1, 6), "x", "y", { lines: [LN([[x1, y1], [x1 + t, y2]])], dots: [DT(x1, y1), DT(x1 + t, y2)] }), work: `(${y2} − ${y1}) ÷ (${x1 + t} − ${x1}) = ${y2 - y1} ÷ ${t} = −${d}.` }; }
    if (Math.random() < 0.5) { const out = R(6, 15), inn = R(1, out - 2), net = out - inn, k = R(3, 10), V = net * k; return { q: `A tank has ${V} litres. Water flows in at ${inn} litres a minute and out at ${out} litres a minute at the same time. How many minutes until it is empty?`, ans: k, work: `Overall rate ${inn} − ${out} = −${net}. ${V} ÷ ${net} = ${k} minutes.` }; }
    const d = R(3, 9), k = R(4, 10), x1 = R(1, 4); return { q: `A section has a rate of −${d} and starts at (${x1}, ${d * k}). At what x-value does it meet the x-axis?`, ans: x1 + k, work: `${d * k} ÷ ${d} = ${k}. ${x1} + ${k} = ${x1 + k}.` };
  },
});

const GRAPHQ = { "0-green": 1, "1-green": 2 };
const PRACTICE_VIS = { title: "practice graph", sub: "Graph 1 is for Bronze 3 and 4, Silver 2, and Gold 3.", items: [{ label: "Graph 1: a tank", spec: RLG([0, 10, 1], [0, 50, 5], "Time (minutes)", "Water (litres)", { lines: [LN([[0, 0], [4, 48], [7, 48], [10, 0]])], dots: [DT(4, 48, "(4, 48)", "accent1", { dx: -0.6 }), DT(7, 48, "(7, 48)", "accent1", { dx: 0.6 }), DT(10, 0, "(10, 0)", "accent1", { dx: -2.2, dy: -0.2 })] }) }] };

// ---------- Build it up: the rate of a falling section ----------
const BUILDUP = (() => {
  const R = U7.R;
  const mix = () => { const x1 = R(1, 4), t = R(2, 6), d = R(3, 12), y2 = R(0, 4) * 5; return { x1, x2: x1 + t, y1: y2 + d * t, y2, t, d }; };
  const pic = (M) => RLG([0, M.x2 + 1, 1], niceAxis(M.y1, 6), "Time (minutes)", "Water (litres)", { lines: [LN([[M.x1, M.y1], [M.x2, M.y2]])], dots: [DT(M.x1, M.y1), DT(M.x2, M.y2)] });
  const dy = (M) => ({ kind: "num", ans: M.y2 - M.y1, label: "Change in y: <b>end − start</b>", why: () => "It goes down, so it's negative.", hint: `${M.y2} − ${M.y1}` });
  const dx = (M) => ({ kind: "num", ans: M.t, label: "Change in x: <b>end − start</b>", why: () => "The time the section lasts.", hint: `${M.x2} − ${M.x1}` });
  const rt = (M) => ({ kind: "num", ans: -M.d, label: "Rate: change in y <b>÷</b> change in x", why: () => "Negative ÷ positive is negative.", hint: "Divide." });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A section goes from (${M.x1}, ${M.y1}) to (${M.x2}, ${M.y2}). What is its rate?`, spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Change in y", "New: end − start for y.", (M) => [dy(M)]),
    card("Change in x", "New: end − start for x.", (M) => [dy(M), dx(M)]),
    card("The rate", "New: divide them.", (M) => [dy(M), dx(M), rt(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: `A section goes from (${M.x1}, ${M.y1}) to (${M.x2}, ${M.y2}). What is its rate?`, spec: pic(M), steps: [
      { kind: "page", label: "Write the changes, then the rate. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "change in y:", ans: M.y2 - M.y1, why: () => "End − start.", hint: "Subtract." },
        { kind: "num", pre: "change in x:", ans: M.t, why: () => "End − start.", hint: "Subtract." },
        { kind: "num", pre: "rate:", ans: -M.d, why: () => "Divide.", hint: "Divide." }] }] }; } },
  ];
  return { 1: { title: "the rate of a falling section", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
