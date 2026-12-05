// U7-L1 Representing linear relationships: lesson-specific interactive code
const { R: rI, pick: pK, gcd: GCD, fmt: FMT } = U7;

// ---------- explorer: the plan comparer ----------
function mountExplorer(host) {
  const v = { fa: 10, ra: 5, fb: 25, rb: 2, h: 3 };
  const ctl = [["fa", "A: fixed £", "accent1", 0, 40, 5], ["ra", "A: £ per hour", "accent1", 1, 10, 1], ["fb", "B: fixed £", "accent3", 0, 40, 5], ["rb", "B: £ per hour", "accent3", 1, 10, 1], ["h", "Hours", "accent5", 0, 10, 1]];
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${ctl.map(([id, n, c]) => `<div class="u6x-ctl"><b style="color:${COL[c]};min-width:auto">${n}</b><button type="button" data-d="${id}:-1" aria-label="less">−</button><span data-n="${id}"></span><button type="button" data-d="${id}:1" aria-label="more">+</button></div>`).join("")}</div>
    <div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,440px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Plan A costs</b><span data-a></span></div><div class="u6pw"><b>Plan B costs</b><span data-b></span></div><div class="u6pp"><b>Cheaper</b><span data-c></span></div><div class="u6pw"><b>Same cost at</b><span data-x></span></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const { fa, ra, fb, rb, h } = v, A = (t) => fa + ra * t, B = (t) => fb + rb * t, yr = niceAxis(Math.max(A(10), B(10)), 8);
    const cross = ra !== rb ? (fb - fa) / (ra - rb) : null, inR = cross !== null && cross >= 0 && cross <= 10;
    host.querySelectorAll("[data-n]").forEach((e) => (e.textContent = v[e.dataset.n]));
    const dots = [DT(h, A(h), "", "accent1"), DT(h, B(h), "", "accent3")]; if (inR) dots.push(DT(cross, A(cross), `(${+cross.toFixed(2)}, ${+A(cross).toFixed(2)})`, "accent4"));
    q("[data-g]").innerHTML = graph(RLG([0, 10, 1], yr, "Time (hours)", "Cost (£)", { lines: [LN([[0, fa], [10, A(10)]], "accent1", "Plan A"), LN([[0, fb], [10, B(10)]], "accent3", "Plan B")], dots, reads: [{ x: h, y: Math.max(A(h), B(h)) }] }), 460);
    q("[data-a]").textContent = money2(A(h)); q("[data-b]").textContent = money2(B(h));
    q("[data-c]").textContent = A(h) === B(h) ? "the same" : A(h) < B(h) ? "Plan A" : "Plan B";
    q("[data-x]").textContent = inR ? `${+cross.toFixed(2)} hours` : cross === null ? (fa === fb ? "always" : "never") : "not in 0–10 h";
    q("[data-why]").innerHTML = `Plan A starts at <b>£${fa}</b> (its y-intercept) and goes up <b>£${ra}</b> for every hour (its gradient). Plan B starts at <b>£${fb}</b> and goes up <b>£${rb}</b> an hour. ${inR ? `The lines cross at ${+cross.toFixed(2)} hours: before that, Plan ${fa < fb ? "A" : "B"} is cheaper; after it, Plan ${ra < rb ? "A" : "B"} is.` : ra === rb ? "The gradients are the same, so the lines are parallel and never cross." : "The lines don't cross between 0 and 10 hours."}`;
  }
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, d] = bt.dataset.d.split(":"), c = ctl.find((x) => x[0] === id); v[id] = Math.min(c[4], Math.max(c[3], v[id] + d * c[5])); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  rate: (t) => { const n = Math.floor(t / 1.1) % 5; return { spec: RLG([0, 4, 1], [0, 120, 20], "Time (hours)", "Cost (£)", { lines: n ? [LN([[0, 30], [n, 30 + 20 * n]])] : [], dots: [...Array(n + 1)].map((_, i) => DT(i, 30 + 20 * i)) }), cap: "Every hour, the cost goes up <b>£20</b>: £20 per hour" }; },
  "linear relationship": (t) => { const k = Math.floor(t / 2.5) % 3, C = [[30, 20], [4, 2], [0, 15]], [c, m] = C[k];
    return { spec: RLG([0, 4, 1], niceAxis(c + 4 * m, 6), "x", "y", { lines: [LN([[0, c], [4, c + 4 * m]])], dots: [0, 1, 2, 3, 4].map((x) => DT(x, c + m * x)) }), cap: `Up <b>${m}</b> every time: a straight line` }; },
  gradient: (t) => { const k = Math.floor(t / 2.5) % 3, M = [5, 10, 20][k]; return { spec: RLG([0, 4, 1], [0, 100, 10], "Time (hours)", "Cost (£)", { lines: [LN([[0, 10], [4, 10 + 4 * M]])], dots: [DT(1, 10 + M), DT(2, 10 + 2 * M)] }), cap: `Steeper line, faster rate: <b>£${M} per hour</b>` }; },
  "y-intercept": (t) => { const k = Math.floor(t / 2.5) % 3, c = [0, 15, 30][k]; return { spec: RLG([0, 4, 1], [0, 80, 10], "Time (hours)", "Cost (£)", { lines: [LN([[0, c], [4, c + 40]])], dots: [DT(0, c, `(0, ${c})`, "accent4", { dx: 1.4 })] }), cap: `Starts at <b>£${c}</b>: the value when time is 0` }; },
  "fixed charge": (t) => { const on = Math.floor(t / 1.5) % 2; return { spec: RLG([0, 6, 1], [0, 20, 2], "Distance (miles)", "Cost (£)", { lines: [LN([[0, 4], [6, 16]])], dots: [DT(0, 4, "£4 fixed", on ? "accent4" : "accent1", { dx: 1.8 })] }), cap: "£4 before the taxi moves, then £2 a mile" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // table to points to line
  draw: (t) => { const n = Math.floor(t / 0.9) % 7, k = Math.min(n, 4);
    return { spec: RLG([0, 4, 1], [0, 120, 10], "Time (hours)", "Cost (£)", { lines: n >= 5 ? [LN([[0, 30], [4, 110]], "accent3", "Plumber")] : [], dots: [...Array(k + 1)].map((_, i) => DT(i, 30 + 20 * i)) }), step: n >= 5 ? "cost = 30 + 20h" : `${k} h: £${30 + 20 * k}`, cap: n >= 5 ? "A constant rate: a straight line from the fixed charge" : "Start at £30, add £20 for every hour" }; },
  // two plans racing; the crossing point appears
  compare: (t) => { const x = Math.min(10, (t * 2) % 14);
    return { spec: RLG([0, 10, 1], [0, 70, 10], "Time (hours)", "Cost (£)", { lines: [LN([[0, 10], [x, 10 + 5 * x]], "accent1", x > 8 ? "Plan A" : undefined), LN([[0, 25], [x, 25 + 2 * x]], "accent3", x > 8 ? "Plan B" : undefined)], dots: x >= 5 ? [DT(5, 35, "(5, 35)", "accent4", { dx: -1.3 })] : [] }), step: x >= 5 ? "equal at 5 h" : `${x.toFixed(0)} h`, cap: x >= 5 ? "Same cost at <b>5 hours</b>. After that, Plan B is cheaper" : "Plan A starts cheaper but rises faster" }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const plans = () => { let fa, ra, fb, rb; do { fa = int(1, 8) * 5; ra = int(3, 9); fb = int(1, 8) * 5; rb = int(1, ra - 1); } while (fb <= fa || (fb - fa) % (ra - rb)); return [fa, ra, fb, rb, (fb - fa) / (ra - rb)]; };
    const G = {
      "0-green-0": () => { const f = int(2, 9), m = int(1, 4); return { q: `A taxi charges £${f} plus £${m} per mile. What does it cost for 0, 1, 2 and 3 miles? (0 miles costs the fixed charge.)`, a: [0, 1, 2, 3].map((x) => `£${f + m * x}`).join(", "), parts: [0, 1, 2, 3].map((x) => ({ t: "num", v: f + m * x, label: `${x} mile${x === 1 ? "" : "s"} (£)` })) }; },
      "0-green-1": () => { const s = int(1, 6) * 5, m = int(3, 12); return { q: `A bath has ${s} litres in it. Water flows in at ${m} litres per minute. How much water is in the bath after 1, 2 and 3 minutes?`, a: [1, 2, 3].map((x) => s + m * x).join(", ") + " litres", parts: [1, 2, 3].map((x) => ({ t: "num", v: s + m * x, label: `${x} min (litres)` })) }; },
      "0-green-2": () => { const f = int(2, 8), m = int(2, 5), n = int(3, 6); return { q: `The graph shows cost = £${f} plus £${m} per hour. Use the graph to find the cost for ${n} hours.`, a: `£${f + m * n}`, parts: [{ t: "num", v: f + m * n, label: "Cost (£)" }], graph: RLG([0, 6, 1], niceAxis(f + 6 * m, 6), "Time (hours)", "Cost (£)", { lines: [LN([[0, f], [6, f + 6 * m]], "accent3", "Cost")] }) }; },
      "0-yellow-0": () => { const f = int(3, 9) * 5, m = int(4, 9) * 5, n = int(2, 6); return { q: `A plumber charges a £${f} call-out fee plus £${m} per hour. What is the cost of a ${n}-hour job?`, a: `£${f} + ${n} × £${m} = £${f + m * n}`, parts: [{ t: "num", v: f + m * n, label: "Cost (£)" }] }; },
      "0-yellow-1": () => { const m = int(2, 9) * 10, n = int(3, 8), opts = [`(${n}, ${m * n})`, `(${m * n}, ${n})`, `(${n}, ${m})`], o = [0, 1, 2].sort(() => r() - 0.5); return { q: `An empty pool is filled at ${m} litres per minute. Which point is on its graph of water (litres) against time (minutes): ${o.map((i) => opts[i]).join(", ")}?`, a: `${opts[0]}: after ${n} minutes there are ${m * n} litres`, parts: [{ t: "choice", opts: o.map((i) => opts[i]), v: o.indexOf(0), label: "On the graph" }] }; },
      "0-yellow-2": () => { const s = int(2, 12), g = int(2, 6); return { q: `A plant is ${s} cm tall and grows ${g} cm per week. Write a formula for its height h after w weeks.`, a: `h = ${g}w + ${s}`, parts: [{ t: "text", v: [`h=${g}w+${s}`, `h=${s}+${g}w`], label: "Formula" }] }; },
      "0-red-0": () => { const f = int(2, 6) * 5, m = int(4, 12), d = int(3, 9); return { q: `A hire company charges £${f} plus £${m} per day. Sam paid £${f + m * d}. How many days did he hire for?`, a: `£${f + m * d} − £${f} = £${m * d}, and ${m * d} ÷ ${m} = ${d} days`, parts: [{ t: "num", v: d, label: "Days" }] }; },
      "0-red-1": () => { const f = int(2, 8) * 5, m = int(3, 12), n = pick([2, 4, 5]); return { q: `A graph of cost against hours goes through (0, ${f}) and (${n}, ${f + m * n}). What is the fixed charge, and what is the rate per hour?`, a: `£${f}, and ${m * n} ÷ ${n} = £${m} per hour`, parts: [{ t: "num", v: f, label: "Fixed charge (£)" }, { t: "num", v: m, label: "Rate (£ per hour)" }] }; },
      "0-red-2": () => { const [fa, ra, fb, rb, x] = plans(); return { q: `Plan A costs £${fa} plus £${ra} per hour. Plan B costs £${fb} plus £${rb} per hour. After how many hours do they cost the same?`, a: `${fa} + ${ra}h = ${fb} + ${rb}h, so ${ra - rb}h = ${fb - fa}: ${x} hours`, parts: [{ t: "num", v: x, label: "Hours" }] }; },
      "1-green-0": () => { const c = int(2, 15), m = int(2, 8), n = pick([2, 4, 5]); return { q: `The line goes through (0, ${c}) and (${n}, ${c + m * n}). What is its starting value? (Where does it meet the y-axis?)`, a: String(c), parts: [{ t: "num", v: c, label: "Starting value" }] }; },
      "1-green-1": () => { const c = int(2, 15), m = int(2, 8), n = pick([2, 4, 5]); return { q: `The line goes through (0, ${c}) and (${n}, ${c + m * n}). How much does it go up for every 1 across?`, a: `${m * n} ÷ ${n} = ${m}`, parts: [{ t: "num", v: m, label: "Up for every 1 across" }] }; },
      "1-green-2": () => { const c = int(2, 10), m = int(2, 6), k = int(5, 8); return { q: `Use the graph. What is the value of y when x = ${k}?`, a: String(c + m * k), parts: [{ t: "num", v: c + m * k, label: "y" }], graph: RLG([0, 8, 1], niceAxis(c + 8 * m, 8), "x", "y", { lines: [LN([[0, c], [8, c + 8 * m]])], dots: [DT(0, c, `(0, ${c})`, "accent1", { dx: 1.4 })] }) }; },
      "1-yellow-0": () => { const f = int(2, 6) * 3, m = int(3, 9), n = pick([4, 5]); return { q: `A bike hire graph goes through (0, ${f}) and (${n}, ${f + m * n}). Find the fixed charge and the cost per hour.`, a: `£${f}, and ${m * n} ÷ ${n} = £${m} per hour`, parts: [{ t: "num", v: f, label: "Fixed charge (£)" }, { t: "num", v: m, label: "£ per hour" }] }; },
      "1-yellow-1": () => { const f = int(2, 6) * 3, m = int(3, 9), h = int(4, 12); return { q: `Bike hire costs £${f} plus £${m} per hour. How many hours can you hire for £${f + m * h}?`, a: `${f + m * h} − ${f} = ${m * h}, and ${m * h} ÷ ${m} = ${h} hours`, parts: [{ t: "num", v: h, label: "Hours" }] }; },
      "1-yellow-2": () => { const [fa, ra, fb, rb, x] = plans(), n = r() < 0.5 ? int(1, Math.max(1, x - 1)) : x + int(1, 4), A = fa + ra * n, B = fb + rb * n; return { q: `Plan A costs £${fa} plus £${ra} per hour. Plan B costs £${fb} plus £${rb} per hour. Which plan is cheaper for ${n} hours?`, a: `A: £${A}, B: £${B}. Plan ${A < B ? "A" : "B"}`, parts: [{ t: "choice", opts: ["Plan A", "Plan B"], v: A < B ? 0 : 1, label: "Cheaper" }] }; },
      "1-red-0": () => { const [fa, ra, fb, rb, x] = plans(); return { q: `Plan A costs £${fa} plus £${ra} per hour. Plan B costs £${fb} plus £${rb} per hour. After how many hours do they cost the same?`, a: `${fa} + ${ra}h = ${fb} + ${rb}h, so ${ra - rb}h = ${fb - fa}: ${x} hours`, parts: [{ t: "num", v: x, label: "Hours" }] }; },
      "1-red-1": () => { let F, a, b; do { F = int(5, 20); a = int(2, 10); b = int(a + 5, 30); } while ((100 * F) % (b - a)); return { q: `Phone deal X costs £${F} a month plus ${a}p a minute. Deal Y costs ${b}p a minute with no monthly charge. How many minutes a month make them cost the same?`, a: `${100 * F} + ${a}m = ${b}m, so ${b - a}m = ${100 * F}: ${(100 * F) / (b - a)} minutes`, parts: [{ t: "num", v: (100 * F) / (b - a), label: "Minutes" }] }; },
      "1-red-2": () => { let h1, h2, r1, r2, t; do { r1 = int(2, 5); r2 = int(1, r1 - 1); t = int(2, 10); h2 = r2 * t + int(2, 10); h1 = h2 + (r1 - r2) * t; } while (h1 - r1 * t <= 0 || h1 > 60); return { q: `Candle A is ${h1} cm tall and burns ${r1} cm per hour. Candle B is ${h2} cm tall and burns ${r2} cm per hour. After how many hours are they the same height?`, a: `${h1} − ${r1}t = ${h2} − ${r2}t, so ${r1 - r2}t = ${h1 - h2}: ${t} hours`, parts: [{ t: "num", v: t, label: "Hours" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Start with the fixed charge, then add the rate for each mile.", look: [/£\d+ plus £\d+ per mile/] },
    "0-green-1": { how: 1, t: "Start with what's in the bath. Add the rate every minute.", look: [/has \d+ litres/] },
    "0-green-2": { how: 0, t: "Go up from the hours to the line, then across to the cost.", look: [/for \d+ hours/] },
    "0-yellow-0": { how: 0, t: "The call-out fee once, plus the rate for every hour.", look: [/£\d+ call-out/] },
    "0-yellow-1": { how: 1, t: "Time goes across (x), water goes up (y). How much after that many minutes?", look: [/\d+ litres per minute/] },
    "0-yellow-2": { how: 2, t: "Rate × w, then add the starting height.", look: [/grows \d+ cm per week/] },
    "0-red-0": { how: 0, t: "Take off the fixed charge first. What's left is days × the rate.", look: [/paid £\d+/] },
    "0-red-1": { how: 0, t: "The fixed charge is where x = 0. The rate is rise ÷ run.", look: [/\(0, \d+\)/] },
    "0-red-2": { how: 2, t: "Write each plan as a rule and make them equal.", look: [/Plan A/] },
    "1-green-0": { how: 0, t: "The starting value is the y-value when x is 0.", look: [/\(0, \d+\)/] },
    "1-green-1": { how: 0, t: "Rise ÷ run between the two points.", look: [/\(\d+, \d+\)\. How/] },
    "1-green-2": { how: 1, t: "Up from x to the line, then across to the y-axis.", look: [/x = \d+/] },
    "1-yellow-0": { how: 0, t: "Fixed charge: the value at 0. Cost per hour: rise ÷ run.", look: [/\(0, \d+\)/] },
    "1-yellow-1": { how: 1, t: "Take off the fixed charge, then divide by the rate.", look: [/for £\d+/] },
    "1-yellow-2": { how: 2, t: "Work out both costs for that many hours.", look: [/for \d+ hours/] },
    "1-red-0": { how: 2, t: "Make the two rules equal and solve.", look: [/Plan A/] },
    "1-red-1": { how: 2, t: "Work in pence: £1 = 100p. Make the two costs equal.", look: [/£\d+ a month/] },
    "1-red-2": { how: 2, t: "Height = start − rate × time for each candle. Make them equal.", look: [/burns \d+ cm/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: linear relationships generator ----------
const EXT = u6Ext({
  title: "Rates and lines generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: use a rate and a fixed charge. Medium: find the rate from a graph, or work backwards. Hard: compare two plans.",
  make(level) {
    const R = U7.R, P = U7.pick;
    if (level === "easy") { const f = R(2, 9), m = R(2, 9), n = R(2, 9); return { q: `A taxi charges £${f} plus £${m} per mile. What does ${n === 8 ? "an" : "a"} ${n}-mile journey cost, in £?`, ans: f + m * n, spec: RLG([0, 10, 1], niceAxis(f + 10 * m, 8), "Distance (miles)", "Cost (£)", { lines: [LN([[0, f], [10, f + 10 * m]])] }), work: `£${f} + ${n} × £${m} = £${f + m * n}.` }; }
    if (level === "medium") { const kind = P(["rate", "back", "read"]), f = R(1, 8) * 5, m = R(2, 9), n = P([2, 4, 5]);
      if (kind === "rate") return { q: `A line goes through (0, ${f}) and (${n}, ${f + m * n}). What is its gradient?`, ans: m, spec: RLG([0, 6, 1], niceAxis(f + 6 * m, 8), "x", "y", { lines: [LN([[0, f], [6, f + 6 * m]])], dots: [DT(0, f), DT(n, f + m * n)] }), work: `Rise ${m * n}, run ${n}: ${m * n} ÷ ${n} = ${m}.` };
      if (kind === "back") { const h = R(3, 12); return { q: `Hire costs £${f} plus £${m} per hour. How many hours do you get for £${f + m * h}?`, ans: h, work: `£${f + m * h} − £${f} = £${m * h}. ${m * h} ÷ ${m} = ${h} hours.` }; }
      const x = R(3, 8); return { q: `Cost = £${f} plus £${m} per hour. Read the graph: what does ${x} hours cost, in £?`, ans: f + m * x, spec: RLG([0, 8, 1], niceAxis(f + 8 * m, 8), "Time (hours)", "Cost (£)", { lines: [LN([[0, f], [8, f + 8 * m]])], reads: [{ x, y: f + m * x }] }), work: `£${f} + ${x} × £${m} = £${f + m * x}.` }; }
    let fa, ra, fb, rb; do { fa = R(1, 8) * 5; ra = R(3, 9); fb = R(1, 8) * 5; rb = R(1, ra - 1); } while (fb <= fa || (fb - fa) % (ra - rb));
    const x = (fb - fa) / (ra - rb), kind = P(["when", "cost"]);
    if (kind === "when") return { q: `Plan A: £${fa} plus £${ra} per hour. Plan B: £${fb} plus £${rb} per hour. After how many hours do they cost the same?`, ans: x, spec: RLG([0, 2 * x, Math.max(1, Math.round(x / 5))], niceAxis(fa + 2 * x * ra, 8), "Time (hours)", "Cost (£)", { lines: [LN([[0, fa], [2 * x, fa + 2 * x * ra]], "accent1", "A"), LN([[0, fb], [2 * x, fb + 2 * x * rb]], "accent3", "B")] }), work: `${fa} + ${ra}h = ${fb} + ${rb}h, so ${ra - rb}h = ${fb - fa}, h = ${x}.` };
    return { q: `Plan A: £${fa} plus £${ra} per hour. Plan B: £${fb} plus £${rb} per hour. When they cost the same, what is the cost, in £?`, ans: fa + ra * x, work: `They're equal at ${x} hours: £${fa} + ${x} × £${ra} = £${fa + ra * x}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice graph", sub: "Graph 1 is for Bronze questions 4 and 5 and Silver question 4.", items: [{ label: "Graph 1: canoe hire", spec: RLG([0, 8, 1], [0, 60, 5], "Time (hours)", "Cost (£)", { lines: [LN([[0, 15], [8, 55]], "accent3", "Canoe hire")] }) }] };

// ---------- Build it up: use a rate and a fixed charge, one step at a time ----------
const BUILDUP = (() => {
  const R = U7.R;
  const mix = () => ({ f: R(2, 9) * 5, m: R(2, 9) * 5, n: R(2, 6) });
  const pic = (M) => RLG([0, 6, 1], niceAxis(M.f + 6 * M.m, 6), "Time (hours)", "Cost (£)", { lines: [LN([[0, M.f], [6, M.f + 6 * M.m]], "accent3", "Cost")] });
  const s0 = (M) => ({ kind: "num", ans: M.f, label: "What does it cost for <b>0 hours</b>? (£)", why: () => "The call-out fee is paid before any hours.", hint: "The fixed charge." });
  const s1 = (M) => ({ kind: "num", ans: M.m * M.n, label: `What do the <b>${M.n} hours</b> cost on their own? (£)`, why: () => "Rate × hours.", hint: `${M.n} × £${M.m}` });
  const s2 = (M) => ({ kind: "num", ans: M.f + M.m * M.n, label: "What is the <b>total</b> cost? (£)", why: () => "Fixed charge + the hours.", hint: "Add them." });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A plumber charges a £${M.f} call-out fee plus £${M.m} per hour. What does a ${M.n}-hour job cost?`, spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("The fixed charge", "New: the cost at 0 hours.", (M) => [s0(M)]),
    card("The hours", "New: the rate times the hours.", (M) => [s0(M), s1(M)]),
    card("The total", "New: add them together.", (M) => [s0(M), s1(M), s2(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: `A plumber charges a £${M.f} call-out fee plus £${M.m} per hour. What does a ${M.n}-hour job cost?`, spec: pic(M), steps: [
      { kind: "page", label: "Write the cost of the hours, then the total. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "hours: £", ans: M.m * M.n, why: () => "Rate × hours.", hint: "Multiply." },
        { kind: "num", pre: "total: £", ans: M.f + M.m * M.n, why: () => "Add the fixed charge.", hint: "Add." }] }] }; } },
  ];
  return { 0: { title: "use a rate and a fixed charge", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
