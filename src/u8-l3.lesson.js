// U8-L3 Direct proportion in the Cartesian plane: lesson-specific interactive code
const r2 = (x) => Math.round(x * 100) / 100;
const LG = (x1, y1, o = {}) => RLG(niceAxis(x1 * 1.3, 6), niceAxis(y1 * 1.3, 6), o.xt || "x", o.yt || "y", { lines: [LN([[0, 0], [x1 * 1.25, y1 * 1.25]])], ...o });

// ---------- explorer: the proportion detector ----------
function mountExplorer(host) {
  const v = { k: 3, c: 0 };
  const ctl = [["k", "k (multiply by)", "accent1", 1, 6, 1], ["c", "c (add)", "accent3", 0, 10, 2]];
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${ctl.map(([id, n, c]) => `<div class="u6x-ctl"><b style="color:${COL[c]};min-width:auto">${n}</b><button type="button" data-d="${id}:-1" aria-label="less">−</button><span data-n="${id}"></span><button type="button" data-d="${id}:1" aria-label="more">+</button></div>`).join("")}<b style="font-size:20px;margin-left:8px" data-rule></b></div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,360px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>y ÷ x</b><span data-r style="font-size:17px"></span></div><div class="u6pw"><b>Through (0, 0)?</b><span data-o></span></div><div class="u6pp"><b>Straight?</b><span>Yes</span></div><div class="u6pw"><b>Direct proportion?</b><span data-p></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    host.querySelectorAll("[data-n]").forEach((e) => (e.textContent = v[e.dataset.n]));
    const pts = [1, 2, 3, 4, 5].map((x) => [x, v.k * x + v.c]), yes = v.c === 0;
    q("[data-rule]").textContent = `y = ${v.k}x${v.c ? ` + ${v.c}` : ""}`;
    q("[data-g]").innerHTML = graph(RLG([0, 6, 1], niceAxis(6 * v.k + v.c, 6), "x", "y", { lines: [LN([[0, v.c], [6, 6 * v.k + v.c]], yes ? "accent1" : "accent4")], dots: [DT(0, v.c, "", "accent5"), ...pts.map(([x, y]) => DT(x, y))] }), 360);
    q("[data-r]").textContent = pts.map(([x, y]) => r2(y / x)).join(", "); q("[data-o]").textContent = yes ? "Yes" : "No"; q("[data-p]").textContent = yes ? "Yes" : "No";
    q("[data-why]").innerHTML = yes ? `y ÷ x is <b>${v.k}</b> for every point and the line goes through (0, 0): <b>direct proportion</b>.` : `The line is straight, but it starts at (0, ${v.c}), so y ÷ x keeps changing. <b>Not</b> direct proportion.`;
  }
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, d] = bt.dataset.d.split(":"), c = ctl.find((x) => x[0] === id); v[id] = Math.min(c[4], Math.max(c[3], v[id] + d * c[5])); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const MKG = (o = {}) => RLG([0, 50, 5], [0, 80, 8], "Miles", "Kilometres", { lines: [LN([[0, 0], [50, 80]])], xl: 10, yl: 16, ...o });
const KWVIZ = {
  origin: (t) => ({ spec: RLG([0, 6, 1], [0, 30, 5], "x", "y", { lines: [LN([[0, 0], [6, 30]], "accent1")], dots: [DT(0, 0, "(0, 0)", "accent4", { dx: 1.6, dy: -0.6 })] }), cap: "The origin: <b>(0, 0)</b>" }),
  "directly proportional": (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: RLG([0, 6, 1], [0, 30, 5], "x", "y", { lines: [LN(k ? [[0, 8], [6, 26]] : [[0, 0], [6, 30]], k ? "accent4" : "accent1")] }), cap: k ? "Misses (0, 0): <b>not</b> direct proportion" : "Straight through (0, 0): <b>direct proportion</b>" }; },
  "conversion graph": (t) => { const m = 10 * (1 + (Math.floor(t / 1.2) % 4)); return { spec: MKG({ reads: [{ x: m, y: 1.6 * m, color: "accent1" }], dots: [DT(m, 1.6 * m)] }), cap: `${m} miles = <b>${1.6 * m} km</b>` }; },
  "constant of proportionality": (t) => ({ spec: RLG([0, 6, 1], [0, 30, 5], "x", "y", { lines: [LN([[0, 0], [6, 30]], "accent1")], dots: [1, 2, 4].map((x) => DT(x, 5 * x, `(${x}, ${5 * x})`, "accent1", { dx: -1.8 })) }), cap: "y ÷ x = <b>5</b> for every point" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  origin: (t) => { const n = 1 + (Math.floor(t / 1) % 5); return { spec: RLG([0, 5, 1], [0, 40, 4], "Hours", "Pay (£)", { lines: n > 3 ? [LN([[0, 0], [5, 40]], "accent1")] : [], dots: [1, 2, 4].slice(0, n).map((x) => DT(x, 8 * x)), yl: 8 }), step: `${Math.min(n, 3)} points`, cap: n > 3 ? "Straight through <b>(0, 0)</b>" : "Plot the pairs" }; },
  read: (t) => { const m = 5 * (1 + (Math.floor(t / 1.4) % 8)); return { spec: MKG({ reads: [{ x: m, y: 1.6 * m, color: "accent1" }], dots: [DT(m, 1.6 * m)] }), step: `${m} mi`, cap: `${m} miles = <b>${1.6 * m} km</b>` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const CV = [["miles", "km", 5, 8, "Miles", "Kilometres"], ["pounds", "euros", 5, 6, "Pounds (£)", "Euros (€)"], ["kg", "lb", 5, 11, "Kilograms", "Pounds (lb)"], ["pounds", "dollars", 4, 5, "Pounds (£)", "Dollars ($)"]];
  const DO = ["A straight line through (0, 0)", "A straight line through (0, 5)", "A curve through (0, 0)"];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const G = {
      "0-green-0": () => { const k = int(2, 9), a = int(3, 5); let b; do { b = int(1, 6); } while (b === a); return { q: `Look at the graph. It goes through (0, 0) and (${a}, ${k * a}). What is y when x = ${b}?`, a: `${k * b}`, parts: [{ t: "num", v: k * b, label: "y" }], graph: RLG([0, 7, 1], niceAxis(7 * k, 7), "x", "y", { lines: [LN([[0, 0], [7, 7 * k]])], dots: [DT(a, k * a, `(${a}, ${k * a})`, "accent1", { dx: -1.8 })] }) }; },
      "0-green-1": () => { const k = int(2, 9), yes = r() < 0.6, y3 = 3 * k + (yes ? 0 : pick([-1, 1, 2])); return { q: `The points (1, ${k}), (2, ${2 * k}) and (3, ${y3}) are on a graph. Work out y ÷ x for the first point. Are all three in direct proportion?`, a: `${k}; ${yes ? "yes" : `no: ${y3} ÷ 3 isn't ${k}`}`, parts: [{ t: "num", v: k, label: "y ÷ x" }, { t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: "Direct proportion?" }] }; },
      "0-green-2": () => { const O = DO.map((o, i) => [o, i]).sort(() => r() - 0.5); return { q: `Which shows direct proportion: ${O.map((o) => o[0].charAt(0).toLowerCase() + o[0].slice(1)).join(", or ")}?`, a: DO[0], parts: [{ t: "choice", opts: O.map((o) => o[0]), v: O.findIndex((o) => o[1] === 0), label: "Direct proportion" }] }; },
      "0-yellow-0": () => { const k = int(2, 9), a = int(2, 5), b = int(6, 10), c = int(7, 12); return { q: `A straight line goes through (0, 0) and (${a}, ${k * a}). Find y when x = ${b}, and x when y = ${k * c}.`, a: `${k * b}; ${c}`, parts: [{ t: "num", v: k * b, label: "y" }, { t: "num", v: c, label: "x" }] }; },
      "0-yellow-1": () => { const k = int(2, 7), a = int(1, 3), d = pick([-2, -1, 1, 2]); return { q: `The points (${a}, ${k * a}), (${2 * a}, ${2 * k * a}) and (${3 * a}, ${3 * k * a + d}) are meant to show direct proportion, but one is wrong. What should y be when x = ${3 * a}?`, a: `${3 * k * a}`, parts: [{ t: "num", v: 3 * k * a, label: "y" }] }; },
      "0-yellow-2": () => { const f = int(2, 6), p = int(2, 4), n = pick([5, 10]); return { q: `A taxi's cost graph goes through (0, ${f}) and (${n}, ${f + p * n}). Is the cost directly proportional to the miles? What is the cost per mile?`, a: `No (£${f} fixed charge); £${p} per mile`, parts: [{ t: "choice", opts: ["Yes", "No"], v: 1, label: "Direct proportion?" }, { t: "num", v: p, label: "Per mile (£)" }] }; },
      "0-red-0": () => { let ka, kb; do { ka = int(2, 9); kb = int(2, 9); } while (ka === kb); const a = int(2, 5), b = int(2, 5); return { q: `Line A goes through (0, 0) and (${a}, ${ka * a}). Line B goes through (0, 0) and (${b}, ${kb * b}). Which has the bigger constant of proportionality, and by how much?`, a: `${ka > kb ? "A" : "B"}: ${ka} and ${kb}, by ${Math.abs(ka - kb)}`, parts: [{ t: "choice", opts: ["A", "B"], v: ka > kb ? 0 : 1, label: "Bigger" }, { t: "num", v: Math.abs(ka - kb), label: "By" }] }; },
      "0-red-1": () => { const [n, d] = pick([[3, 2], [5, 2], [1, 2], [5, 4], [4, 3]]), p = d * int(2, 4), on = r() < 0.6, x2 = d * int(3, 6), y2 = (x2 * n) / d + (on ? 0 : 1), x3 = d * int(5, 9); return { q: `A straight line through the origin passes through (${p}, ${(p * n) / d}). Does it pass through (${x2}, ${y2})? Find y when x = ${x3}.`, a: `${on ? "Yes" : "No"}; ${(x3 * n) / d}`, parts: [{ t: "choice", opts: ["Yes", "No"], v: on ? 0 : 1, label: "On the line?" }, { t: "num", v: (x3 * n) / d, label: "y" }] }; },
      "0-red-2": () => { const k = pick([1.5, 2.5, 3, 4]), a = pick([2, 4]), c = int(1, 3), d = int(3, 8), m = int(2, 3), x = pick([6, 8, 10]), sw = r() < 0.5, dp = `(0, 0) and (${a}, ${k * a})`, nd = `(${c}, ${d}) and (${c + 4}, ${d + 4 * m})`; return { q: `Graph P goes through ${sw ? nd : dp}. Graph Q goes through ${sw ? dp : nd}. Which shows direct proportion? For that one, find y when x = ${x}.`, a: `${sw ? "Q" : "P"}; ${k * x}`, parts: [{ t: "choice", opts: ["P", "Q"], v: sw ? 1 : 0, label: "Direct proportion" }, { t: "num", v: k * x, label: "y" }] }; },
      "1-green-0": () => { const [u1, u2, A, B, X, Y] = pick(CV), M = 10, m = int(1, 9); return { q: `Use the graph to convert ${A * m} ${u1} to ${u2}.`, a: `${B * m} ${u2}`, parts: [{ t: "num", v: B * m, label: u2.charAt(0).toUpperCase() + u2.slice(1) }], graph: RLG([0, A * M, A], [0, B * M, B], X, Y, { lines: [LN([[0, 0], [A * M, B * M]])], xl: 2 * A, yl: 2 * B }) }; },
      "1-green-1": () => { const [u1, u2, A, B] = pick(CV), m = int(2, 9); return { q: `${2 * A} ${u1} = ${2 * B} ${u2}. How many ${u2} is ${2 * A * m} ${u1}?`, a: `× ${m}: ${2 * B * m}`, parts: [{ t: "num", v: 2 * B * m, label: u2.charAt(0).toUpperCase() + u2.slice(1) }] }; },
      "1-green-2": () => { const [u1, u2, A, B, X, Y] = pick(CV.slice(1, 2).concat(CV.slice(3))), m = int(2, 9); return { q: `A conversion graph goes through (0, 0) and (${A * 10}, ${B * 10}), with ${u1} across and ${u2} up. How many ${u2} is ${A * m} ${u1}?`, a: `${B * m}`, parts: [{ t: "num", v: B * m, label: u2.charAt(0).toUpperCase() + u2.slice(1) }] }; },
      "1-yellow-0": () => { const [u1, u2, A, B] = pick(CV), m1 = int(2, 9), m2 = int(2, 9); return { q: `${10 * A} ${u1} = ${10 * B} ${u2}. Convert ${A * m1} ${u1} to ${u2}, and ${B * m2} ${u2} to ${u1}.`, a: `${B * m1}; ${A * m2}`, parts: [{ t: "num", v: B * m1, label: u2.charAt(0).toUpperCase() + u2.slice(1) }, { t: "num", v: A * m2, label: u1.charAt(0).toUpperCase() + u1.slice(1) }] }; },
      "1-yellow-1": () => { const [u1, u2, A, B] = pick(CV), m = int(3, 12); return { q: `${10 * A} ${u1} = ${10 * B} ${u2}. Convert ${10 * A * m} ${u1} to ${u2}.`, a: `× ${m}: ${10 * B * m}`, parts: [{ t: "num", v: 10 * B * m, label: u2.charAt(0).toUpperCase() + u2.slice(1) }] }; },
      "1-yellow-2": () => { const m = int(2, 8) * 5, km = (m * 8) / 5, other = km + pick([-6, -3, 3, 6]); return { q: `Which is further: ${m} miles or ${other} km? Give ${m} miles in km.`, a: `${km > other ? `${m} miles` : `${other} km`} (${m} miles = ${km} km)`, parts: [{ t: "choice", opts: [`${m} miles`, `${other} km`], v: km > other ? 0 : 1, label: "Further" }, { t: "num", v: km, label: "km" }] }; },
      "1-red-0": () => { const [a, b] = pick([[20, 30], [10, 14], [20, 28], [10, 16]]), c = a * int(2, 4) + a / 2, d = b * int(3, 6); return { q: `A graph of cost against litres of fuel goes through (0, 0) and (${a}, ${b}). Find the cost of ${c} litres, and how many litres you get for £${d}.`, a: `£${r2((c * b) / a)}; ${(d * a) / b} litres`, parts: [{ t: "num", v: r2((c * b) / a), label: "Cost (£)" }, { t: "num", v: (d * a) / b, label: "Litres" }] }; },
      "1-red-1": () => { const m = int(2, 9) * 5; return { q: `5 miles = 8 km and 1 km = 1000 m. How many metres is ${m} miles?`, a: `${(m / 5) * 8} km = ${(m / 5) * 8000} m`, parts: [{ t: "num", v: (m / 5) * 8000, label: "Metres" }] }; },
      "1-red-2": () => { const C = int(1, 9) * 10; return { q: `A graph converts °C to °F. It goes through (0, 32) and (100, 212). Is it direct proportion? What is ${C} °C in °F?`, a: `No (it misses the origin); ${32 + 1.8 * C} °F`, parts: [{ t: "choice", opts: ["Yes", "No"], v: 1, label: "Direct proportion?" }, { t: "num", v: Math.round(32 + 1.8 * C), label: "°F" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 2, t: "Find y ÷ x from the point, then multiply.", look: [/goes through/] },
    "0-green-1": { how: 0, t: "Is y ÷ x the same for all three?", look: [/points/] },
    "0-green-2": { how: 1, t: "It must be straight AND go through (0, 0).", look: [/Which/] },
    "0-yellow-0": { how: 2, t: "Find the constant from the point.", look: [/goes through/] },
    "0-yellow-1": { how: 0, t: "Find the constant from a correct point.", look: [/meant to/] },
    "0-yellow-2": { how: 1, t: "Does it go through (0, 0)? Rise ÷ run for the cost per mile.", look: [/\(0, \d+\)/] },
    "0-red-0": { how: 2, t: "y ÷ x for each line.", look: [/Line A/] },
    "0-red-1": { how: 2, t: "Find y ÷ x from the first point. Check the second.", look: [/passes through/] },
    "0-red-2": { how: 1, t: "Which one goes through (0, 0)?", look: [/Graph P/] },
    "1-green-0": { how: 0, t: "Up from the value to the line, then across.", look: [/convert/] },
    "1-green-1": { how: 1, t: "What do you multiply the first amount by?", look: [/=/] },
    "1-green-2": { how: 0, t: "Use a scale factor from the point you know.", look: [/goes through/] },
    "1-yellow-0": { how: 0, t: "Scale factors both ways.", look: [/=/] },
    "1-yellow-1": { how: 1, t: "How many times the known amount?", look: [/Convert/] },
    "1-yellow-2": { how: 2, t: "Convert the miles to km, then compare.", look: [/further/] },
    "1-red-0": { how: 1, t: "Use the point to find the cost of one litre, or a scale factor.", look: [/goes through/] },
    "1-red-1": { how: 1, t: "Miles to km first, then km to m.", look: [/miles/] },
    "1-red-2": { how: 0, t: "Does it go through (0, 0)? Each 10 °C adds 18 °F.", look: [/°C/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Graph and conversion generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: read from a direct proportion line. Medium: convert beyond the graph. Hard: a constant that isn't a whole number.",
  make(level) {
    const R = U8.R, P = U8.pick;
    if (level === "easy") { const k = R(2, 9), a = R(2, 5), b = R(6, 12); return { q: `A straight line through (0, 0) passes through (${a}, ${k * a}). Find y when x = ${b}.`, ans: k * b, spec: RLG([0, 13, 1], niceAxis(13 * k, 7), "x", "y", { lines: [LN([[0, 0], [13, 13 * k]])], dots: [DT(a, k * a, `(${a}, ${k * a})`, "accent1", { dx: -1.8 })], xl: 2 }), work: `k = ${k}. ${k} × ${b} = ${k * b}.` }; }
    if (level === "medium") { const [A, B, u1, u2] = P([[5, 8, "miles", "km"], [5, 6, "pounds", "euros"], [4, 5, "pounds", "dollars"]]), m = R(3, 20); return { q: `${10 * A} ${u1} = ${10 * B} ${u2}. How many ${u2} is ${10 * A * m} ${u1}?`, ans: 10 * B * m, work: `× ${m}: ${10 * B} × ${m} = ${10 * B * m}.` }; }
    const [n, d] = P([[3, 2], [5, 2], [5, 4], [7, 2]]), p = d * R(1, 3), x = d * R(4, 12); return { q: `A straight line through (0, 0) passes through (${p}, ${(p * n) / d}). Find y when x = ${x}.`, ans: (x * n) / d, work: `k = ${n}/${d}. ${x} × ${n} ÷ ${d} = ${(x * n) / d}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "practice graph", sub: "Graph 1 is for Bronze 1–3, Silver 1, 2 and 4, and Gold 2.", items: [{ label: "Graph 1: pounds and euros", spec: RLG([0, 50, 5], [0, 60, 6], "Pounds (£)", "Euros (€)", { lines: [LN([[0, 0], [50, 60]])], xl: 10, yl: 12 }) }] };

// ---------- Build it up: converting beyond the graph ----------
const BUILDUP = (() => {
  const R = U8.R, P = U8.pick;
  const mix = () => { const [A, B, u1, u2, X, Y] = P([[5, 8, "miles", "km", "Miles", "Kilometres"], [5, 6, "pounds", "euros", "Pounds (£)", "Euros (€)"], [4, 5, "pounds", "dollars", "Pounds (£)", "Dollars ($)"]]), m = R(3, 12); return { A: 10 * A, B: 10 * B, u1, u2, X, Y, m }; };
  const pic = (M) => RLG([0, M.A, M.A / 10], [0, M.B, M.B / 10], M.X, M.Y, { lines: [LN([[0, 0], [M.A, M.B]])], dots: [DT(M.A, M.B, `(${M.A}, ${M.B})`, "accent1", { dx: -2.2 })], xl: M.A / 5, yl: M.B / 5 });
  const q = (M) => `Use the graph to convert ${M.A * M.m} ${M.u1} to ${M.u2}.`;
  const s1 = (M) => ({ kind: "num", ans: M.B, label: `Read a clear point: ${M.A} ${M.u1} in ${M.u2}`, why: () => "The end of the line is easy to read.", hint: "Read the top of the line." });
  const s2 = (M) => ({ kind: "num", ans: M.m, label: "Scale factor: <b>how many times?</b>", why: () => "Target ÷ the point you read.", hint: `${M.A * M.m} ÷ ${M.A}` });
  const s3 = (M) => ({ kind: "num", ans: M.B * M.m, label: `${M.u2.charAt(0).toUpperCase() + M.u2.slice(1)}: <b>× the same</b>`, why: () => "Multiply the other value by the scale factor.", hint: `${M.B} × ${M.m}` });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Read a point", "New: a point you can read.", (M) => [s1(M)]),
    card("The scale factor", "New: how many times bigger?", (M) => [s1(M), s2(M)]),
    card("Convert", "New: multiply the other value.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "point:", ans: M.B, why: () => "Read it.", hint: "Read." },
        { kind: "num", pre: "scale factor:", ans: M.m, why: () => "Divide.", hint: "Divide." },
        { kind: "num", pre: "answer:", ans: M.B * M.m, why: () => "Multiply.", hint: "Multiply." }] }] }; } },
  ];
  return { 1: { title: "converting beyond the graph", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
