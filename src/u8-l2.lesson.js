// U8-L2 Introduction to conversion: lesson-specific interactive code
const G2 = (a, b) => (b ? G2(b, a % b) : a);
const sfTxt = (a, b) => { const g = G2(a, b); return b / g === 1 ? `× ${a / g}` : `× ${a / g}/${b / g}`; }; // multiply by a/b
const CONV = [["Boxes", "Eggs", 12], ["Hours", "Minutes", 60], ["Weeks", "Days", 7], ["Feet", "Inches", 12], ["Metres", "Centimetres", 100]];

// ---------- explorer: two ways across the table ----------
function mountExplorer(host) {
  const v = { c: 0, a: 4, b: 12 };
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${CONV.map((c, i) => `<button type="button" data-c="${i}" style="font-weight:800">${c[0]} → ${c[1]}</button>`).join("")}
    ${[["a", "First row"], ["b", "Second row"]].map(([id, n]) => `<div class="u6x-ctl"><b style="min-width:auto">${n}</b><button type="button" data-d="${id}:-1" aria-label="less">−</button><span data-n="${id}"></span><button type="button" data-d="${id}:1" aria-label="more">+</button></div>`).join("")}</div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,380px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Scale factor (down)</b><span data-s></span></div><div class="u6pw"><b>Constant (across)</b><span data-k></span></div><div class="u6pp"><b>By scale factor</b><span data-x></span></div><div class="u6pw"><b>By constant</b><span data-y></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const [A, B, k] = CONV[v.c], y1 = v.a * k, y2 = v.b * k;
    host.querySelectorAll("[data-c]").forEach((b) => b.classList.toggle("primary", +b.dataset.c === v.c)); host.querySelectorAll("[data-n]").forEach((e) => (e.textContent = v[e.dataset.n]));
    q("[data-g]").innerHTML = graph(PT([A, B], [[v.a, y1], [v.b, y2]], { down: [{ from: 0, to: 1, t: sfTxt(v.b, v.a) }], across: `× ${k}` }), 380);
    q("[data-s]").textContent = sfTxt(v.b, v.a); q("[data-k]").textContent = `× ${k}`; q("[data-x]").textContent = `${y1} ${sfTxt(v.b, v.a)} = ${U8.fmt(y2)}`; q("[data-y]").textContent = `${v.b} × ${k} = ${U8.fmt(y2)}`;
    const easy = Number.isInteger(v.b / v.a) ? "The scale factor is a whole number, so going down is quick here." : "The scale factor isn't a whole number, so going across with the constant is easier here.";
    q("[data-why]").innerHTML = `Both routes give <b>${U8.fmt(y2)} ${B.toLowerCase()}</b>. ${easy} Change the rows: the scale factor changes, but the constant stays <b>× ${k}</b>.`;
  }
  host.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => { v.c = +b.dataset.c; draw(); }));
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, d] = bt.dataset.d.split(":"); v[id] = Math.min(20, Math.max(1, v[id] + +d)); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "scale factor": (t) => { const m = 2 + (Math.floor(t / 1.2) % 4); return { spec: PT(["Boxes", "Eggs"], [[1, 12], [m, 12 * m]], { down: [{ from: 0, to: 1, t: `× ${m}` }] }), cap: `Down a column: <b>× ${m}</b>` }; },
  "constant of proportionality": (t) => { const m = 1 + (Math.floor(t / 1.2) % 5); return { spec: PT(["Boxes", "Eggs"], [[m, 12 * m]], { across: "× 12" }), cap: "Across a row: always <b>× 12</b>" }; },
  "ratio table": (t) => ({ spec: PT(["Hours", "Minutes"], [[1, 60], [2, 120], [5, 300]]), cap: "Every row: <b>the same ratio</b>" }),
  conversion: (t) => { const m = 1 + (Math.floor(t / 1.2) % 5); return { spec: { dnl: { rows: [{ label: "£", vals: [0, 4, 8, 12, 16, 20] }, { label: "€", vals: [0, 5, 10, 15, 20, 25] }], hl: m } }, cap: `£${4 * m} = <b>€${5 * m}</b>` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  routes: (t) => { const k = Math.floor(t / 2) % 2; return { spec: PT(["Boxes", "Eggs"], [[1, 12], [5, 60]], k ? { across: "× 12" } : { down: [{ from: 0, to: 1, t: "× 5" }] }), step: k ? "across" : "down", cap: k ? "Constant: <b>× 12</b> across" : "Scale factor: <b>× 5</b> down" }; },
  convert: (t) => { const m = 1 + (Math.floor(t / 1.4) % 5); return { spec: { dnl: { rows: [{ label: "£", vals: [0, 4, 8, 12, 16, 20] }, { label: "€", vals: [0, 5, 10, 15, 20, 25] }], hl: m } }, step: `£${4 * m}`, cap: `£${4 * m} = <b>€${5 * m}</b>` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const TU = [["Boxes", "Eggs", 12], ["Packs", "Pencils", 10], ["Weeks", "Days", 7], ["Hours", "Minutes", 60], ["Crates", "Bottles", 24]];
  const FACT = [["foot", "feet", "inches", 12], ["gallon", "gallons", "pints", 8], ["week", "weeks", "days", 7], ["metre", "metres", "centimetres", 100], ["kilogram", "kilograms", "grams", 1000], ["hour", "hours", "minutes", 60]];
  const RATE = [[4, 5, "£", "€", "euros"], [5, 6, "£", "$", "dollars"], [2, 3, "£", "$", "dollars"], [3, 4, "£", "€", "euros"]];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const nm = pick(["Ali", "Mia", "Ben", "Ana", "Sam", "Zara", "Kai"]);
    const G = {
      "0-green-0": () => { const [A, B, k] = pick(TU), n = int(2, 6); return { q: `Look at the table. What is the constant of proportionality from ${A.toLowerCase()} to ${B.toLowerCase()}?`, a: `${k}`, parts: [{ t: "num", v: k, label: "Constant" }], graph: PT([A, B], [[1, k], [n, n * k]], { across: "× ?" }) }; },
      "0-green-1": () => { const [A, B, k] = pick(TU), a = int(2, 5), m = int(2, 6); return { q: `In a table, ${a} ${A.toLowerCase()} is ${a * k} ${B.toLowerCase()} and ${a * m} ${A.toLowerCase()} is ${a * m * k} ${B.toLowerCase()}. What is the scale factor from the first row to the second?`, a: `${m}`, parts: [{ t: "num", v: m, label: "Scale factor" }] }; },
      "0-green-2": () => { const O = ["The constant of proportionality", "The scale factor"], w = r() < 0.5; return { q: w ? "Which stays the same for every row of a ratio table: the scale factor or the constant of proportionality?" : "Which multiplier depends on which two rows of a ratio table you pick: the scale factor or the constant of proportionality?", a: O[w ? 0 : 1], parts: [{ t: "choice", opts: O, v: w ? 0 : 1, label: "Multiplier" }] }; },
      "0-yellow-0": () => { const [A, B, k] = pick(TU), a = int(1, 3), m1 = int(2, 4), m2 = int(5, 8); return { q: `${a} ${A.toLowerCase()} = ${a * k} ${B.toLowerCase()}, ${a * m1} = ${a * m1 * k}, ${a * m2} = ${a * m2 * k}. Find the scale factors from the first row to the second and to the third, and the constant.`, a: `× ${m1}, × ${m2}; constant ${k}`, parts: [{ t: "num", v: m1, label: "To row 2" }, { t: "num", v: m2, label: "To row 3" }, { t: "num", v: k, label: "Constant" }] }; },
      "0-yellow-1": () => { const n = int(2, 5), p = int(4, 12), m = int(2, 5); let q2; do { q2 = int(n + 1, n * 4); } while (q2 % n === 0); return { q: `${n} tickets cost £${n * p}. Find the cost of ${n * m} tickets, and of ${q2} tickets.`, a: `£${n * m * p}; £${q2 * p}`, parts: [{ t: "num", v: n * m * p, label: `${n * m} tickets (£)` }, { t: "num", v: q2 * p, label: `${q2} tickets (£)` }] }; },
      "0-yellow-2": () => { const [A, B, k] = pick(TU), b = int(2, 6), m = int(2, 4); let c; do { c = int(2, 11); } while (c % b === 0); return { q: `${b} ${A.toLowerCase()} hold ${b * k} ${B.toLowerCase()}. How many ${B.toLowerCase()} are in ${b * m} ${A.toLowerCase()}? In ${c}?`, a: `${b * m * k}; ${c * k}`, parts: [{ t: "num", v: b * m * k, label: `${b * m} ${A.toLowerCase()}` }, { t: "num", v: c * k, label: `${c} ${A.toLowerCase()}` }] }; },
      "0-red-0": () => { const a = int(2, 5), m = int(3, 6), k = int(3, 9), c = int(7, 15); return { q: `x is ${a}, ${a * m}, ? and y is ${a * k}, ?, ${c * k}. Find the scale factor from x = ${a} to x = ${a * m}, the constant, and the two missing values.`, a: `× ${m}; ${k}; ${a * m * k} and ${c}`, parts: [{ t: "num", v: m, label: "Scale factor" }, { t: "num", v: k, label: "Constant" }, { t: "num", v: a * m * k, label: "Missing y" }, { t: "num", v: c, label: "Missing x" }] }; },
      "0-red-1": () => { const n = int(3, 6), p = int(2, 8), m = int(3, 6); let q2; do { q2 = int(7, 19); } while (q2 % n === 0); return { q: `${n} notebooks cost £${n * p}. Use the constant to find the cost of ${q2} notebooks. Use a scale factor to find how many you get for £${n * p * m}.`, a: `£${q2 * p}; ${n * m}`, parts: [{ t: "num", v: q2 * p, label: "Cost (£)" }, { t: "num", v: n * m, label: "Notebooks" }] }; },
      "0-red-2": () => { const s = int(3, 8), k = int(3, 9), a = int(2, 6); return { q: `In a table, the scale factor from row 1 to row 2 is ${s}, and the constant of proportionality is ${k}. Row 1 has x = ${a}. Find y in row 1, and x and y in row 2.`, a: `${a * k}; ${a * s} and ${a * s * k}`, parts: [{ t: "num", v: a * k, label: "y in row 1" }, { t: "num", v: a * s, label: "x in row 2" }, { t: "num", v: a * s * k, label: "y in row 2" }] }; },
      "1-green-0": () => { const [u1, us, u2, k] = pick(FACT), n = int(3, 9); return { q: `1 ${u1} = ${k} ${u2}. How many ${u2} are in ${n} ${us}?`, a: `${n * k}`, parts: [{ t: "num", v: n * k, label: u2.charAt(0).toUpperCase() + u2.slice(1) }] }; },
      "1-green-1": () => { const [a, b, c1, c2, cn] = pick(RATE), m = int(2, 6); return { q: `Look at the double number line: ${c1}${a} = ${c2}${b}. How many ${cn} is ${c1}${a * m}?`, a: `${c2}${b * m}`, parts: [{ t: "num", v: b * m, label: cn.charAt(0).toUpperCase() + cn.slice(1) }], graph: { dnl: { rows: [{ label: c1, vals: [0, a, a * m] }, { label: c2, vals: [0, b, b * m] }], hide: [[1, 2]] } } }; },
      "1-green-2": () => { const m = int(2, 5), c = m * int(3, 9), f = int(3, 6); return { q: `${m} m of cable costs £${c}. Find the cost of ${m * f} m.`, a: `× ${f}: £${c * f}`, parts: [{ t: "num", v: c * f, label: "Cost (£)" }] }; },
      "1-yellow-0": () => { const [u1, us, u2, k] = pick(FACT.slice(0, 3)), n = int(3, 9), M = int(4, 12); return { q: `1 ${u1} = ${k} ${u2}. How many ${u2} are in ${n} ${us}? How many ${us} are in ${M * k} ${u2}?`, a: `${n * k}; ${M}`, parts: [{ t: "num", v: n * k, label: u2.charAt(0).toUpperCase() + u2.slice(1) }, { t: "num", v: M, label: us.charAt(0).toUpperCase() + us.slice(1) }] }; },
      "1-yellow-1": () => { const [a, b, c1, c2, cn] = pick(RATE), m1 = int(2, 9), m2 = int(2, 9); return { q: `${c1}${a} = ${c2}${b}. Find the number of ${cn} for ${c1}${a * m1}, and the number of pounds for ${c2}${b * m2}.`, a: `${c2}${b * m1}; £${a * m2}`, parts: [{ t: "num", v: b * m1, label: cn.charAt(0).toUpperCase() + cn.slice(1) }, { t: "num", v: a * m2, label: "Pounds" }] }; },
      "1-yellow-2": () => { const a = pick([4, 6, 8, 10]), C = 2 * int(2, 9), m = int(3, 6); return { q: `${a} kg of flour costs £${C}. Find the cost of ${a * m} kg and of ${a / 2} kg.`, a: `£${C * m}; £${C / 2}`, parts: [{ t: "num", v: C * m, label: `${a * m} kg (£)` }, { t: "num", v: C / 2, label: `${a / 2} kg (£)` }] }; },
      "1-red-0": () => { const a = pick([1, 2, 4, 5]), b = pick([3, 5, 10, 25]), m = int(3, 9), n = int(2, 8); return { q: `On a map, ${a} cm represents ${b} km. How many km do ${a * m} cm represent? How many cm represent ${b * n} km?`, a: `${b * m} km; ${a * n} cm`, parts: [{ t: "num", v: b * m, label: "km" }, { t: "num", v: a * n, label: "cm" }] }; },
      "1-red-1": () => { const kg = int(3, 6) * 5, lim = pick([20, 23, 25, 30]), lb = Math.round(kg * 22) / 10; return { q: `1 kg is about 2.2 lb. A suitcase weighs ${lb} lb. What is that in kg? The limit is ${lim} kg. Is it over?`, a: `${kg} kg: ${kg > lim ? "over" : "not over"}`, parts: [{ t: "num", v: kg, label: "kg" }, { t: "choice", opts: ["Over", "Not over"], v: kg > lim ? 0 : 1, label: "Limit" }] }; },
      "1-red-2": () => { const e = int(2, 4), g = pick([100, 150, 200, 250]), F = g * int(3, 6), need = (F / g) * e, have = need - int(1, 4); return { q: `A recipe uses ${e} eggs for every ${g} g of flour. ${nm} has ${F} g of flour and ${have} eggs. How many eggs are needed to use all the flour? How many more eggs are needed?`, a: `${need} eggs; ${need - have} more`, parts: [{ t: "num", v: need, label: "Eggs needed" }, { t: "num", v: need - have, label: "More eggs" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Across a row: what do you multiply by?", look: [/constant/] },
    "0-green-1": { how: 0, t: "Down a column: first amount to second amount.", look: [/scale factor/] },
    "0-green-2": { how: 1, t: "One compares the two quantities, one compares two rows.", look: [/Which/] },
    "0-yellow-0": { how: 1, t: "Scale factors go down from the first row. The constant goes across.", look: [/scale factors/] },
    "0-yellow-1": { how: 2, t: "Is there a whole-number scale factor? If not, find the cost of one.", look: [/tickets cost/] },
    "0-yellow-2": { how: 2, t: "Use a scale factor for the first, the constant for the second.", look: [/hold/] },
    "0-red-0": { how: 1, t: "Scale factor from the x values; constant from a complete row.", look: [/x is/] },
    "0-red-1": { how: 2, t: "Constant: cost of one. Scale factor: how many times the money?", look: [/notebooks cost/] },
    "0-red-2": { how: 0, t: "Across row 1 with the constant. Down to row 2 with the scale factor.", look: [/row 1/] },
    "1-green-0": { how: 0, t: "Multiply by the conversion number.", look: [/1 \w+ =/] },
    "1-green-1": { how: 2, t: "What do you multiply the pounds by? Do the same below.", look: [/double number line/] },
    "1-green-2": { how: 1, t: "Find the scale factor between the lengths.", look: [/cable costs/] },
    "1-yellow-0": { how: 0, t: "Multiply one way, divide the other way.", look: [/1 \w+ =/] },
    "1-yellow-1": { how: 2, t: "Use scale factors along the double number line.", look: [/=/] },
    "1-yellow-2": { how: 1, t: "One is a scale factor up, one is down (divide).", look: [/flour costs/] },
    "1-red-0": { how: 2, t: "How many times the map distance? Then going back, divide.", look: [/represents/] },
    "1-red-1": { how: 0, t: "Going from lb back to kg: divide by 2.2.", look: [/2\.2 lb/] },
    "1-red-2": { how: 1, t: "How many lots of the flour amount? That many lots of eggs.", look: [/for every/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Conversion generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: convert with a unit fact. Medium: use a scale factor. Hard: convert back the other way.",
  make(level) {
    const R = U8.R, P = U8.pick;
    if (level === "easy") { const [u, k] = P([["feet to inches", 12], ["gallons to pints", 8], ["weeks to days", 7], ["hours to minutes", 60]]), n = R(2, 12); return { q: `Convert ${n} ${u.split(" to ")[0]} to ${u.split(" to ")[1]}. (Multiply by ${k}.)`, ans: n * k, work: `${n} × ${k} = ${n * k}.` }; }
    if (level === "medium") { const a = R(2, 6), c = a * R(2, 9), m = R(3, 9); return { q: `${a} kg of rice costs £${c}. How much do ${a * m} kg cost, in pounds?`, ans: c * m, spec: PT(["Rice (kg)", "Cost (£)"], [[a, c], [a * m, "?"]]), work: `Scale factor × ${m}: £${c} × ${m} = £${c * m}.` }; }
    const [a, b] = P([[4, 5], [5, 6], [2, 3], [3, 4]]), m = R(3, 12); return { q: `£${a} = €${b}. How many pounds is €${b * m}?`, ans: a * m, spec: { dnl: { rows: [{ label: "£", vals: [0, a, a * m] }, { label: "€", vals: [0, b, b * m] }], hide: [[0, 2]] } }, work: `€${b * m} is €${b} × ${m}, so £${a} × ${m} = £${a * m}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 1 };
const PRACTICE_VIS = { title: "practice table", sub: "Table 1 is for Bronze 1–4, Silver 1, and Gold 2.", items: [{ label: "Table 1: feet and inches", spec: PT(["Feet", "Inches"], [[1, 12], [3, 36], [7, "?"], ["?", 120]]) }] };

// ---------- Build it up: two routes through a table ----------
const BUILDUP = (() => {
  const R = U8.R;
  const mix = () => { const k = R(3, 12), a = R(2, 5), m = R(2, 6); return { k, a, m, y1: a * k, b: a * m, y2: a * m * k }; };
  const pic = (M) => PT(["x", "y"], [[M.a, M.y1], [M.b, "?"]], { down: [{ from: 0, to: 1, t: "× ?" }], across: "× ?" });
  const q = (M) => `x = ${M.a} goes with y = ${M.y1}. Find y when x = ${M.b}, both ways.`;
  const s1 = (M) => ({ kind: "num", ans: M.m, label: "Scale factor: <b>down</b> the x column", why: () => "Second x ÷ first x.", hint: `${M.b} ÷ ${M.a}` });
  const s2 = (M) => ({ kind: "num", ans: M.y2, label: "y by the scale factor", why: () => "Multiply the first y by the scale factor.", hint: `${M.y1} × ${M.m}` });
  const s3 = (M) => ({ kind: "num", ans: M.k, label: "Constant: <b>across</b> a row", why: () => "y ÷ x in the first row.", hint: `${M.y1} ÷ ${M.a}` });
  const s4 = (M) => ({ kind: "num", ans: M.y2, label: "y by the constant", why: () => "Multiply the new x by the constant.", hint: `${M.b} × ${M.k}` });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("The scale factor", "New: down the column.", (M) => [s1(M)]),
    card("Use it", "New: the same down the y column.", (M) => [s1(M), s2(M)]),
    card("The constant", "New: across the row.", (M) => [s1(M), s2(M), s3(M), s4(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "scale factor:", ans: M.m, why: () => "Down.", hint: "Divide." },
        { kind: "num", pre: "constant:", ans: M.k, why: () => "Across.", hint: "Divide." },
        { kind: "num", pre: "y:", ans: M.y2, why: () => "Either route.", hint: "Multiply." }] }] }; } },
  ];
  return { 0: { title: "two routes through a table", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
