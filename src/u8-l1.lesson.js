// U8-L1 Multiplicative relationships: lesson-specific interactive code
const r2 = (x) => Math.round(x * 100) / 100;

// ---------- explorer: the recipe scaler ----------
function mountExplorer(host) {
  const v = { k: 2, a: 0 };
  const ctl = [["k", "Multiply by", "accent1", 1, 6, 1], ["a", "Then add to both", "accent3", 0, 200, 50]];
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${ctl.map(([id, n, c]) => `<div class="u6x-ctl"><b style="color:${COL[c]};min-width:auto">${n}</b><button type="button" data-d="${id}:-1" aria-label="less">−</button><span data-n="${id}"></span><button type="button" data-d="${id}:1" aria-label="more">+</button></div>`).join("")}</div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,360px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Flour</b><span data-f></span></div><div class="u6pw"><b>Milk</b><span data-m></span></div><div class="u6pp"><b>Milk ÷ flour</b><span data-r></span></div><div class="u6pw"><b>Same mix?</b><span data-s></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    host.querySelectorAll("[data-n]").forEach((e) => (e.textContent = v[e.dataset.n]));
    const f = 100 * v.k + v.a, m = 250 * v.k + v.a, same = Math.abs(m / f - 2.5) < 1e-9;
    q("[data-g]").innerHTML = graph(RLG([0, 900, 100], [0, 1800, 200], "Flour (g)", "Milk (ml)", { lines: [{ ...LN([[0, 0], [720, 1800]], "#9AA3B8"), dash: true }], dots: [DT(100, 250, "", "accent5"), DT(f, m, `(${f}, ${m})`, same ? "accent1" : "accent4", { dx: f > 600 ? -2.6 : 2.6 })], xl: 200, yl: 400 }), 360);
    q("[data-f]").textContent = `${f} g`; q("[data-m]").textContent = `${m} ml`; q("[data-r]").textContent = `${r2(m / f)}`; q("[data-s]").textContent = same ? "Yes" : "No";
    q("[data-why]").innerHTML = same ? `Both amounts were multiplied by ${v.k}, so milk ÷ flour is still <b>2.5</b>. The point stays on the dashed line through (0, 0).` : `Adding ${v.a} to both changes milk ÷ flour to <b>${r2(m / f)}</b>, not 2.5. The point is <b>off the line</b>: a different mix.`;
  }
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, d] = bt.dataset.d.split(":"), c = ctl.find((x) => x[0] === id); v[id] = Math.min(c[4], Math.max(c[3], v[id] + d * c[5])); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "multiplicative relationship": (t) => { const n = 1 + (Math.floor(t / 1.2) % 5); return { spec: PT(["Pens", "Cost (£)"], [[1, 3], [n, 3 * n]], { down: n > 1 ? [{ from: 0, to: 1, t: `× ${n}` }] : [], across: "× 3" }), cap: `${n} pens: <b>£${3 * n}</b>` }; },
  equivalent: (t) => { const k = 1 + (Math.floor(t / 1.2) % 4); return { spec: PT(["Red", "White"], [[2, 3], [2 * k, 3 * k]], { down: k > 1 ? [{ from: 0, to: 1, t: `× ${k}` }] : [] }), cap: `2 : 3 = <b>${2 * k} : ${3 * k}</b>` }; },
  "directly proportional": (t) => ({ spec: RLG([0, 6, 1], [0, 30, 5], "Hours", "Pay (£)", { lines: [LN([[0, 0], [6, 30]], "accent1")], dots: [1, 2, 4].map((x) => DT(x, 5 * x)) }), cap: "Double one, the other <b>doubles</b>: a line through (0, 0)" }),
  "constant of proportionality": (t) => ({ spec: PT(["Hours", "Pay (£)"], [[1, 9], [2, 18], [5, 45]], { across: "× 9" }), cap: "Pay ÷ hours = <b>9</b> every time" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  scale: (t) => { const k = 1 + (Math.floor(t / 1.6) % 4); return { spec: PT(["Tins", "Cost (£)"], [[2, 5], [2 * k, 5 * k]], { down: k > 1 ? [{ from: 0, to: 1, t: `× ${k}` }] : [] }), step: `× ${k}`, cap: `${2 * k} tins cost <b>£${5 * k}</b>` }; },
  constant: (t) => { const x = 1 + (Math.floor(t / 1.6) % 6); return { spec: PT(["Hours", "Pay (£)"], [[x, 9 * x]], { across: "× 9" }), step: `${x} h`, cap: `${x} × 9 = <b>£${9 * x}</b>` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const G2 = (a, b) => (b ? G2(b, a % b) : a);
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const nm = pick(["Ali", "Mia", "Ben", "Ana", "Sam", "Zara", "Kai"]);
    const G = {
      "0-green-0": () => { const a = int(2, 9) * 50, e = int(2, 4), f = pick([2, 3, 4]), w = ["Double", "Triple", "Multiply by 4"][f - 2]; return { q: `A recipe uses ${a} g of flour and ${e} eggs. ${w} it. How much flour and how many eggs?`, a: `${a * f} g and ${e * f} eggs`, parts: [{ t: "num", v: a * f, label: "Flour (g)" }, { t: "num", v: e * f, label: "Eggs" }] }; },
      "0-green-1": () => { const n = int(2, 4), c = int(3, 9), k = int(2, 5); return { q: `Look at the table. ${n} tins cost £${c}. What do ${n * k} tins cost?`, a: `× ${k}: £${c * k}`, parts: [{ t: "num", v: c * k, label: "Cost (£)" }], graph: PT(["Tins", "Cost (£)"], [[n, c], [n * k, "?"]], { down: [{ from: 0, to: 1, t: "× ?" }] }) }; },
      "0-green-2": () => { const j = int(1, 4) * 25, rr = int(3, 6), w = j * rr, add = r() < 0.5, a = j; return { q: `Squash is ${j} ml juice and ${w} ml water. ${nm} ${add ? `adds ${a} ml of each` : "doubles both amounts"}. Is it the same strength?`, a: add ? `No: 1 : ${rr} becomes ${2 * j} : ${w + a}` : `Yes: ${2 * j} : ${2 * w} is still 1 : ${rr}`, parts: [{ t: "choice", opts: ["Yes", "No"], v: add ? 1 : 0, label: "Same strength?" }] }; },
      "0-yellow-0": () => { const p = pick([2, 3, 4, 5]), f = int(2, 5), s = int(2, 6) * 25, ap = int(2, 6); return { q: `A recipe for ${p} people uses ${s} g of sugar and ${ap} apples. How much of each for ${p * f} people?`, a: `× ${f}: ${s * f} g and ${ap * f} apples`, parts: [{ t: "num", v: s * f, label: "Sugar (g)" }, { t: "num", v: ap * f, label: "Apples" }] }; },
      "0-yellow-1": () => { const m = int(2, 5), c = m * int(2, 6), f1 = int(3, 6), f2 = int(2, 9); if (f1 === f2) return G["0-yellow-1"](); return { q: `${m} m of rope costs £${c}. Find the cost of ${m * f1} m, and the length you get for £${c * f2}.`, a: `£${c * f1}; ${m * f2} m`, parts: [{ t: "num", v: c * f1, label: "Cost (£)" }, { t: "num", v: m * f2, label: "Length (m)" }] }; },
      "0-yellow-2": () => { let a, b; do { a = int(1, 5); b = int(2, 7); } while (a === b || G2(a, b) > 1); const s = 10, k = int(2, 4), ad = int(1, 2) * 10, O = [`${a * s * k} : ${b * s * k}`, `${a * s + ad} : ${b * s + ad}`, `${b * s} : ${a * s}`].map((o, i) => [o, i]).sort(() => r() - 0.5); return { q: `A paint is ${a * s} ml red and ${b * s} ml white. Which mix is the same colour: ${O.map((o) => o[0]).join(", ")}?`, a: O.find((o) => o[1] === 0)[0], parts: [{ t: "choice", opts: O.map((o) => o[0]), v: O.findIndex((o) => o[1] === 0), label: "Same colour" }] }; },
      "0-red-0": () => { let a, b; do { a = int(2, 7); b = int(2, 7); } while (a === b); const k = int(3, 9); return { q: `A mix is ${a} parts blue to ${b} parts yellow. ${nm} has ${a * k} ml of blue. How much yellow is needed?`, a: `× ${k}: ${b * k} ml`, parts: [{ t: "num", v: b * k, label: "Yellow (ml)" }] }; },
      "0-red-1": () => { const p = pick([6, 8, 9, 12]), d = p % 3 === 0 ? 3 : 2, small = p / d, mult = int(2, 5), per = int(4, 15) * 10, G0 = per * p; return { q: `A recipe for ${p} people uses ${G0} g of pasta. How much for ${small} people? For ${small * mult} people?`, a: `${per * small} g; ${per * small * mult} g`, parts: [{ t: "num", v: per * small, label: `${small} people (g)` }, { t: "num", v: per * small * mult, label: `${small * mult} people (g)` }] }; },
      "0-red-2": () => { let a, b, k, n, x, y, g; do { a = int(2, 5); b = int(a + 1, 7); k = int(2, 5); n = int(1, 4) * 2; x = a * k + n; y = b * k + n; g = G2(x, y); } while (G2(a, b) > 1 || (x / g === a && y / g === b)); return { q: `A club has boys and girls in the ratio ${a} : ${b}. There are ${a * k} boys. Then ${n} more boys and ${n} more girls join. What is the new ratio of boys to girls, in its simplest form?`, a: `${a * k} : ${b * k} becomes ${x} : ${y}${g > 1 ? ` = ${x / g} : ${y / g}` : ""}`, parts: [{ t: "ratio", v: [x / g, y / g], form: "simplest", label: "Boys : girls" }] }; },
      "1-green-0": () => { const k = int(4, 12), hs = [1, 2, int(3, 6)]; return { q: `Pay for ${hs[0]}, ${hs[1]} and ${hs[2]} hours is £${k * hs[0]}, £${k * hs[1]} and £${k * hs[2]}. What is pay ÷ hours each time?`, a: `${k}`, parts: [{ t: "num", v: k, label: "Pay ÷ hours" }] }; },
      "1-green-1": () => { const k = int(3, 12), x = int(3, 12); return { q: `y = ${k} × x. Find y when x = ${x}.`, a: `${k * x}`, parts: [{ t: "num", v: k * x, label: "y" }] }; },
      "1-green-2": () => { const k = int(3, 9), xs = [int(2, 3), int(4, 6), int(7, 9)]; return { q: "Look at the table. Find the constant of proportionality.", a: `${k * xs[0]} ÷ ${xs[0]} = ${k}`, parts: [{ t: "num", v: k, label: "Constant" }], graph: PT(["x", "y"], xs.map((x) => [x, k * x]), { across: "× ?" }) }; },
      "1-yellow-0": () => { const k = int(3, 9), xs = [int(2, 3), int(4, 5), int(6, 9)], yes = r() < 0.5, ys = xs.map((x) => k * x); if (!yes) ys[2] += pick([-2, -1, 1, 2]); return { q: `x is ${xs.join(", ")} and y is ${ys.join(", ")}. Is y directly proportional to x?`, a: yes ? `Yes: y ÷ x = ${k} every time` : `No: ${ys[2]} ÷ ${xs[2]} isn't ${k}`, parts: [{ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: "Directly proportional?" }] }; },
      "1-yellow-1": () => { const k = int(3, 9), xs = [int(2, 3), int(4, 6), int(7, 9)], X = int(10, 15); return { q: `x is ${xs.join(", ")} and y is ${xs.map((x) => k * x).join(", ")}. Find the constant of proportionality, then find y when x = ${X}.`, a: `${k}; ${k * X}`, parts: [{ t: "num", v: k, label: "Constant" }, { t: "num", v: k * X, label: `y when x = ${X}` }] }; },
      "1-yellow-2": () => { const k = int(2, 6), m = int(2, 5), n = int(6, 15); return { q: `The cost of apples is directly proportional to their mass. ${m} kg cost £${k * m}. Find the cost per kg and the cost of ${n} kg.`, a: `£${k}; £${k * n}`, parts: [{ t: "num", v: k, label: "Per kg (£)" }, { t: "num", v: k * n, label: `${n} kg (£)` }] }; },
      "1-red-0": () => { const k = int(3, 9), x1 = int(4, 9), x2 = int(10, 15); return { q: `y is directly proportional to x. When x = ${x1}, y = ${k * x1}. Find x when y = ${k * x2}.`, a: `k = ${k}: ${k * x2} ÷ ${k} = ${x2}`, parts: [{ t: "num", v: x2, label: "x" }] }; },
      "1-red-1": () => { const k = int(3, 9), a = int(2, 5), b = int(6, 9), c = int(10, 14); return { q: `y is directly proportional to x. x is ${a}, ${b}, ? and y is ${k * a}, ?, ${k * c}. Find the missing numbers.`, a: `k = ${k}: ${k * b} and ${c}`, parts: [{ t: "num", v: k * b, label: "Missing y" }, { t: "num", v: c, label: "Missing x" }] }; },
      "1-red-2": () => { const s = int(3, 9), O = ["Perimeter only", "Area only", "Both"]; return { q: `Is the perimeter of a square directly proportional to its side length? Is its area? Find the area of a square with side ${s} cm and one with side ${2 * s} cm.`, a: `Perimeter only; ${s * s} cm² and ${4 * s * s} cm²`, parts: [{ t: "choice", opts: O, v: 0, label: "Directly proportional" }, { t: "num", v: s * s, label: `Side ${s} (cm²)` }, { t: "num", v: 4 * s * s, label: `Side ${2 * s} (cm²)` }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Multiply every amount by the same number.", look: [/Double|Triple|Multiply/] },
    "0-green-1": { how: 1, t: "What do you multiply the tins by? Do the same to the cost.", look: [/tins cost/] },
    "0-green-2": { how: 2, t: "Write the ratio before and after in simplest form.", look: [/adds|doubles/] },
    "0-yellow-0": { how: 0, t: "Find the scale factor from the number of people.", look: [/people/] },
    "0-yellow-1": { how: 1, t: "Scale the metres and the cost by the same number.", look: [/rope costs/] },
    "0-yellow-2": { how: 2, t: "Which mix is the original multiplied by the same number?", look: [/same colour/] },
    "0-red-0": { how: 0, t: "What did the blue get multiplied by?", look: [/has \d+ ml/] },
    "0-red-1": { how: 0, t: "Divide to find the smaller recipe, then multiply.", look: [/people/] },
    "0-red-2": { how: 2, t: "Find the number of girls first. Then add, then simplify.", look: [/more boys/] },
    "1-green-0": { how: 0, t: "Divide each pay by its hours.", look: [/Pay for/] },
    "1-green-1": { how: 2, t: "Multiply x by the constant.", look: [/y = \d+/] },
    "1-green-2": { how: 0, t: "y ÷ x for one row.", look: [/table/] },
    "1-yellow-0": { how: 1, t: "Work out y ÷ x for every pair. Are they all the same?", look: [/x is/] },
    "1-yellow-1": { how: 0, t: "y ÷ x gives the constant. Then multiply.", look: [/x is/] },
    "1-yellow-2": { how: 0, t: "Cost ÷ mass gives the cost per kg.", look: [/kg cost/] },
    "1-red-0": { how: 2, t: "Find the constant first, then divide.", look: [/When x =/] },
    "1-red-1": { how: 2, t: "Find the constant from the complete pair.", look: [/x is/] },
    "1-red-2": { how: 1, t: "Double the side: does the perimeter double? Does the area?", look: [/square/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Proportion generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: use a constant. Medium: find the constant, then use it. Hard: go backwards to find x.",
  make(level) {
    const R = U8.R;
    if (level === "easy") { const k = R(3, 12), x = R(3, 12); return { q: `y = ${k} × x. Find y when x = ${x}.`, ans: k * x, work: `${k} × ${x} = ${k * x}.` }; }
    if (level === "medium") { const k = R(3, 12), x1 = R(2, 9), x2 = R(10, 15); return { q: `y is directly proportional to x, and y = ${k * x1} when x = ${x1}. Find y when x = ${x2}.`, ans: k * x2, spec: PT(["x", "y"], [[x1, k * x1], [x2, "?"]]), work: `k = ${k * x1} ÷ ${x1} = ${k}. ${k} × ${x2} = ${k * x2}.` }; }
    const k = R(3, 12), x1 = R(2, 9), x2 = R(10, 15); return { q: `y is directly proportional to x, and y = ${k * x1} when x = ${x1}. Find x when y = ${k * x2}.`, ans: x2, spec: PT(["x", "y"], [[x1, k * x1], ["?", k * x2]]), work: `k = ${k}. ${k * x2} ÷ ${k} = ${x2}.` };
  },
});

const GRAPHQ = { "0-green": 1, "1-green": 2 };
const PRACTICE_VIS = { title: "practice table", sub: "Table 1 is for Bronze 1 and 2, Silver 1, and Gold 1.", items: [{ label: "Table 1: apples", spec: PT(["Mass (kg)", "Cost (£)"], [[1, 3], [2, 6], [5, 15], [8, "?"], ["?", 36]]) }] };

// ---------- Build it up: find and use the constant ----------
const BUILDUP = (() => {
  const R = U8.R;
  const mix = () => { const k = R(3, 12), x1 = R(2, 9), x2 = R(10, 15), x3 = R(4, 15); return { k, x1, y1: k * x1, x2, x3, y3: k * x3 }; };
  const pic = (M) => PT(["x", "y"], [[M.x1, M.y1], [M.x2, "?"], ["?", M.y3]], { across: "× ?" });
  const q = (M) => `y is directly proportional to x. When x = ${M.x1}, y = ${M.y1}. Find y when x = ${M.x2}, and x when y = ${M.y3}.`;
  const s1 = (M) => ({ kind: "num", ans: M.k, label: "The constant: <b>y ÷ x</b>", why: () => "Divide y by x.", hint: `${M.y1} ÷ ${M.x1}` });
  const s2 = (M) => ({ kind: "num", ans: M.k * M.x2, label: `y when x = ${M.x2}: <b>× constant</b>`, why: () => "Multiply x by the constant.", hint: `${M.x2} × ${M.k}` });
  const s3 = (M) => ({ kind: "num", ans: M.x3, label: `x when y = ${M.y3}: <b>÷ constant</b>`, why: () => "Divide y by the constant.", hint: `${M.y3} ÷ ${M.k}` });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("The constant", "New: y ÷ x.", (M) => [s1(M)]),
    card("Find y", "New: multiply by the constant.", (M) => [s1(M), s2(M)]),
    card("Find x", "New: divide by the constant.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "constant:", ans: M.k, why: () => "y ÷ x.", hint: "Divide." },
        { kind: "num", pre: "y:", ans: M.k * M.x2, why: () => "× constant.", hint: "Multiply." },
        { kind: "num", pre: "x:", ans: M.x3, why: () => "÷ constant.", hint: "Divide." }] }] }; } },
  ];
  return { 1: { title: "find and use the constant", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
