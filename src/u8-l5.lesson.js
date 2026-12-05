// U8-L5 Direct proportion: unitary method: lesson-specific interactive code
const G2 = (a, b) => (b ? G2(b, a % b) : a);
const frac = (n, d) => { const g = G2(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
const r3 = (x) => Math.round(x * 1000) / 1000;
const ALT = (v) => (Math.abs(v * 1000 - Math.round(v * 1000)) > 1e-9 ? { alt: [Math.round(v * 100) / 100, r3(v)] } : {}); // 4/3 can also be typed as 1.33 or 1.333
const money = (pence) => { const p = Math.round(pence); return p % 100 === 0 ? `${p / 100}` : (p / 100).toFixed(2); }; // 150 → "1.50"

// ---------- explorer: the unitary machine ----------
function mountExplorer(host) {
  const v = { n: 4, c: 12, m: 7 }; // c counts 50p steps: 12 → £6
  const ctl = [["n", "Know", 1, 12, ""], ["c", "Cost", 1, 40, "£"], ["m", "Want", 1, 20, ""]];
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${ctl.map(([id, n]) => `<div class="u6x-ctl"><b style="min-width:auto">${n}</b><button type="button" data-d="${id}:-1" aria-label="less">−</button><span data-n="${id}"></span><button type="button" data-d="${id}:1" aria-label="more">+</button></div>`).join("")}</div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,380px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Cost of 1</b><span data-one></span></div><div class="u6pw"><b>Cost of the amount you want</b><span data-want></span></div><div class="u6pp"><b>Single multiplier</b><span data-sf></span></div><div class="u6pw"><b>Check</b><span data-chk></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const pence = v.c * 50, one = pence / v.n, want = one * v.m, exact = Number.isInteger(one) || Math.abs(one * 100 - Math.round(one * 100)) < 1e-9;
    host.querySelectorAll("[data-n]").forEach((e) => (e.textContent = e.dataset.n === "c" ? `£${money(pence)}` : v[e.dataset.n]));
    const oneT = exact ? `£${money(one)}` : `£${(one / 100).toFixed(3)}…`;
    q("[data-g]").innerHTML = graph(PT(["Items", "Cost (£)"], [[v.n, money(pence)], [1, exact ? money(one) : "≈ " + (one / 100).toFixed(2)], [v.m, money(want)]], { down: [{ from: 0, to: 1, t: `÷ ${v.n}` }, { from: 1, to: 2, t: `× ${v.m}` }] }), 380);
    q("[data-one]").textContent = `£${money(pence)} ÷ ${v.n} = ${oneT}`;
    q("[data-want]").textContent = `${oneT} × ${v.m} = £${money(want)}`;
    q("[data-sf]").textContent = `÷ ${v.n} then × ${v.m} = × ${frac(v.m, v.n)}`;
    q("[data-chk]").textContent = `£${money(pence)} × ${frac(v.m, v.n)} = £${money(want)}`;
    const whole = v.m % v.n === 0;
    q("[data-why]").innerHTML = whole ? `${v.m} is ${v.m / v.n} lots of ${v.n}, so you could skip 1 and just multiply by <b>${v.m / v.n}</b>.` : `${v.n} → ${v.m} isn't a whole-number jump, so go through <b>1</b>. The two steps together are one multiplier: <b>× ${frac(v.m, v.n)}</b>.`;
  }
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, d] = bt.dataset.d.split(":"), c = ctl.find((x) => x[0] === id); v[id] = Math.min(c[3], Math.max(c[2], v[id] + +d)); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "unitary method": (t) => { const k = Math.floor(t / 1.4) % 3; const rows = [[4, "6"], [1, k ? "1.50" : "?"], [7, k > 1 ? "10.50" : "?"]]; return { spec: PT(["Pens", "Cost (£)"], rows, { down: [{ from: 0, to: 1, t: "÷ 4" }, { from: 1, to: 2, t: "× 7" }] }), cap: ["Start: <b>4 pens, £6</b>", "Down to 1: <b>£1.50</b>", "Up to 7: <b>£10.50</b>"][k] }; },
  "scale factor": (t) => { const m = [[4, 7], [6, 9], [4, 10]][Math.floor(t / 1.4) % 3]; return { spec: PT(["x", "y"], [[m[0], "…"], [m[1], "…"]], { down: [{ from: 0, to: 1, t: `× ${frac(m[1], m[0])}` }] }), cap: `${m[0]} → ${m[1]}: <b>× ${frac(m[1], m[0])}</b>` }; },
  "constant of proportionality": (t) => { const m = 1 + (Math.floor(t / 1.2) % 4) * 3; return { spec: PT(["Rice (kg)", "Cost (£)"], [[3, 4], [m, money((m * 400) / 3)]], { across: "× 4/3" }), cap: "Across every row: <b>× 4/3</b>" }; },
  "multiplicative relationship": (t) => { const m = 1 + (Math.floor(t / 1.2) % 5); return { spec: PT(["Pens", "Cost (£)"], [[1, "1.50"], [m, money(150 * m)]], { across: "× 1.5" }), cap: `${m} pens: <b>£${money(150 * m)}</b>` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  unit: (t) => { const k = Math.floor(t / 1.6) % 3; const rows = [[4, "6"], [1, k ? "1.50" : "?"], [7, k > 1 ? "10.50" : "?"]]; return { spec: PT(["Pens", "Cost (£)"], rows, { down: [{ from: 0, to: 1, t: "÷ 4" }, { from: 1, to: 2, t: "× 7" }] }), step: ["start", "÷ 4", "× 7"][k], cap: ["4 pens cost <b>£6</b>", "1 pen costs <b>£1.50</b>", "7 pens cost <b>£10.50</b>"][k] }; },
  fraction: (t) => { const k = Math.floor(t / 2) % 2; return { spec: k ? PT(["Pens", "Cost (£)"], [[4, "6"], [7, "10.50"]], { down: [{ from: 0, to: 1, t: "× 7/4" }] }) : PT(["Pens", "Cost (£)"], [[4, "6"], [1, "1.50"], [7, "10.50"]], { down: [{ from: 0, to: 1, t: "÷ 4" }, { from: 1, to: 2, t: "× 7" }] }), step: k ? "one step" : "two steps", cap: k ? "One step: <b>× 7/4</b>" : "Two steps: <b>÷ 4, × 7</b>" }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const ITEM = [["pens", "Pens"], ["apples", "Apples"], ["cakes", "Cakes"], ["pencils", "Pencils"], ["tickets", "Tickets"], ["bottles", "Bottles"]];
  const notMult = (int, a, lo, hi) => { let b; do { b = int(lo, hi); } while (b % a === 0 || a % b === 0 || b === a); return b; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const G = {
      "0-green-0": () => { const [it] = pick(ITEM), n = int(3, 8), p = 10 * int(3, 25); return { q: `${n} ${it} cost £${money(n * p)}. How much is 1, in pounds?`, a: `£${money(p)}`, parts: [{ t: "num", v: p / 100, label: "Cost of 1 (£)" }] }; },
      "0-green-1": () => { const [it] = pick(ITEM), p = 5 * int(6, 40), m = int(3, 9); return { q: `1 of the ${it} costs ${p}p. How much do ${m} cost, in pounds?`, a: `£${money(p * m)}`, parts: [{ t: "num", v: (p * m) / 100, label: "Cost (£)" }] }; },
      "0-green-2": () => { const [it, It] = pick(ITEM), n = int(3, 6), p = 10 * int(4, 20), m = notMult(int, n, 5, 11); return { q: `Look at the table. ${n} ${it} cost £${money(n * p)}. Find the cost of 1, then of ${m}.`, a: `£${money(p)}; £${money(p * m)}`, parts: [{ t: "num", v: p / 100, label: "Cost of 1 (£)" }, { t: "num", v: (p * m) / 100, label: `Cost of ${m} (£)` }], graph: PT([It, "Cost (£)"], [[n, money(n * p)], [1, "?"], [m, "?"]], { down: [{ from: 0, to: 1, t: `÷ ${n}` }, { from: 1, to: 2, t: `× ${m}` }] }) }; },
      "0-yellow-0": () => { const [it] = pick(ITEM), n = int(3, 8), p = 10 * int(3, 18), m = notMult(int, n, 4, 15); return { q: `${n} ${it} cost £${money(n * p)}. Find the cost of ${m}.`, a: `£${money(p * m)}`, parts: [{ t: "num", v: (p * m) / 100, label: "Cost (£)" }] }; },
      "0-yellow-1": () => { const [ing, u] = pick([["flour", "g"], ["milk", "ml"], ["sugar", "g"], ["rice", "g"]]), n = pick([4, 6, 8, 5]), e = 5 * int(5, 30), m = notMult(int, n, 3, 12); return { q: `A recipe for ${n} people uses ${n * e} ${u} of ${ing}. How much ${ing} is needed for ${m} people?`, a: `${m * e} ${u}`, parts: [{ t: "num", v: m * e, label: `${ing[0].toUpperCase() + ing.slice(1)} (${u})` }] }; },
      "0-yellow-2": () => { let a, b, pa, pb; do { a = int(3, 8); b = notMult(int, a, 4, 12); pa = 5 * int(10, 30); pb = 5 * int(10, 30); } while (pa === pb); const bB = pb < pa; return { q: `Pack A has ${a} cans for £${money(a * pa)}. Pack B has ${b} cans for £${money(b * pb)}. Which is better value? What is the cost of one can in the better pack, in pounds?`, a: `${bB ? "B" : "A"}; £${money(Math.min(pa, pb))}`, parts: [{ t: "choice", opts: ["A", "B"], v: bB ? 1 : 0, label: "Better value" }, { t: "num", v: Math.min(pa, pb) / 100, label: "One can (£)" }] }; },
      "0-red-0": () => { const L = pick([4, 5, 8]), p = 25 * int(3, 12), a = notMult(int, L, 3, 11), B = int(12, 30); return { q: `${L} m of fabric costs £${money(L * p)}. How much do ${a} m cost? How many metres can you buy for £${money(B * p)}?`, a: `£${money(a * p)}; ${B} m`, parts: [{ t: "num", v: (a * p) / 100, label: `${a} m (£)` }, { t: "num", v: B, label: "Metres" }] }; },
      "0-red-1": () => { const f = int(4, 8), kpl = pick([10, 12, 12.5, 15, 7.5]), g = notMult(int, f, 5, 20); return { q: `A car uses ${f} litres of fuel to travel ${kpl * f} km. How far can it travel on ${g} litres?`, a: `${kpl} km per litre: ${kpl * g} km`, parts: [{ t: "num", v: kpl * g, label: "km" }] }; },
      "0-red-2": () => { const w = int(3, 7), j = notMult(int, w, 2, 5), J = j * 50 * int(2, 6); return { q: `Squash is made with ${w} parts water to ${j} parts juice. How much water is needed for ${J} ml of juice? How much drink is made?`, a: `${(J / j) * w} ml; ${(J / j) * (w + j)} ml`, parts: [{ t: "num", v: (J / j) * w, label: "Water (ml)" }, { t: "num", v: (J / j) * (w + j), label: "Drink (ml)" }] }; },
      "1-green-0": () => { const a = int(2, 9), b = notMult(int, a, 2, 15); return { q: `What single fraction do you multiply by to go from ${a} to ${b}?`, a: frac(b, a), parts: [{ t: "num", v: b / a, label: "Multiplier", ...ALT(b / a) }] }; },
      "1-green-1": () => { const a = pick([2, 4, 5, 10]), b = notMult(int, a, 3, 13), C = a * int(2, 12); return { q: `Work out £${C} × ${b}/${a}.`, a: `£${money((C * b * 100) / a)}`, parts: [{ t: "num", v: (C * b) / a, label: "Answer (£)" }] }; },
      "1-green-2": () => { const g = int(2, 5), [x, y] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]), a = g * x, b = g * y, p = 10 * int(3, 9); return { q: `Look at the table. What is the scale factor from ${a} to ${b}, as a fraction in its simplest form?`, a: frac(b, a), parts: [{ t: "num", v: b / a, label: "Scale factor", ...ALT(b / a) }], graph: PT(["Apples", "Cost (£)"], [[a, money(a * p)], [b, "?"]], { down: [{ from: 0, to: 1, t: "× ?" }] }) }; },
      "1-yellow-0": () => { const [x, y] = pick([[2, 3], [4, 5], [2, 5], [3, 4]]), g = int(2, 4), a = x * g, b = y * g, C = a * int(1, 6) * (x === 2 ? 1 : 1); return { q: `${a} kg of sand cost £${C}. Write the scale factor from ${a} kg to ${b} kg as a fraction. Find the cost of ${b} kg.`, a: `${frac(b, a)}; £${money((C * b * 100) / a)}`, parts: [{ t: "num", v: b / a, label: "Scale factor", ...ALT(b / a) }, { t: "num", v: (C * b) / a, label: "Cost (£)" }] }; },
      "1-yellow-1": () => { const [it, w] = pick([["rice", "kg"], ["cheese", "kg"], ["paint", "litres"]]), a = pick([3, 6, 7, 9]), C = notMult(int, a, 2, 13), n = a * int(2, 5); return { q: `${a} ${w} of ${it} costs £${C}. Write the constant as a fraction. Find the cost of ${n} ${w}.`, a: `${frac(C, a)}; £${(C * n) / a}`, parts: [{ t: "num", v: C / a, label: "Constant", ...ALT(C / a) }, { t: "num", v: (C * n) / a, label: "Cost (£)" }] }; },
      "1-yellow-2": () => { const [p, q2] = pick([[2, 5], [3, 4], [3, 2], [5, 3], [2, 7], [4, 3], [3, 5]]), s0 = int(1, 3), xs = [1, 2, 3].map((m) => (m + s0 - 1) * q2); return { q: `x is ${xs.join(", ")}; y is ${xs.map((x) => (x * p) / q2).join(", ")}. Write y = ? × x with a fraction.`, a: frac(p, q2), parts: [{ t: "num", v: p / q2, label: "y = ? × x", ...ALT(p / q2) }] }; },
      "1-red-0": () => { const [x, y] = pick([[3, 5], [2, 3], [4, 7], [3, 4]]), g = int(2, 4), a = x * g, b = y * g, p = 50 * int(3, 9); return { q: `${a} tickets cost £${money(a * p)}. Write the scale factor from ${a} to ${b} as a fraction in its simplest form. Find the cost of ${b} tickets.`, a: `${frac(b, a)}; £${money(b * p)}`, parts: [{ t: "num", v: b / a, label: "Scale factor", ...ALT(b / a) }, { t: "num", v: (b * p) / 100, label: "Cost (£)" }] }; },
      "1-red-1": () => { const [p, q2] = pick([[3, 4], [2, 3], [2, 5], [5, 4]]), x = q2 * int(3, 9); return { q: `y = ${p}/${q2} × x. Find x when y = ${(x * p) / q2}.`, a: `${x}`, parts: [{ t: "num", v: x, label: "x" }] }; },
      "1-red-2": () => { const [p, q2] = pick([[5, 2], [3, 4], [7, 3], [4, 5]]), a = q2 * int(3, 9), b = (a * p) / q2; return { q: `From a to b the scale factor is ${p}/${q2}. What is the scale factor from b to a? If b = ${b}, find a.`, a: `${q2}/${p}; ${a}`, parts: [{ t: "num", v: q2 / p, label: "b to a", ...ALT(q2 / p) }, { t: "num", v: a, label: "a" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Divide the cost by how many.", look: [/How much is 1/] },
    "0-green-1": { how: 0, t: "Multiply the cost of 1. Then change pence to pounds.", look: [/costs \d+p/] },
    "0-green-2": { how: 0, t: "Down to 1 (divide), then up (multiply).", look: [/Look at the table/] },
    "0-yellow-0": { how: 0, t: "Find the cost of 1 first.", look: [/cost £/] },
    "0-yellow-1": { how: 1, t: "How much for 1 person?", look: [/recipe/] },
    "0-yellow-2": { how: 2, t: "Find the cost of one can in each pack.", look: [/Pack A/] },
    "0-red-0": { how: 0, t: "Cost of 1 m. Then multiply, or divide the money by it.", look: [/fabric/] },
    "0-red-1": { how: 0, t: "How far on 1 litre?", look: [/litres of fuel/] },
    "0-red-2": { how: 1, t: "How much is 1 part? Juice tells you.", look: [/parts water/] },
    "1-green-0": { how: 0, t: "New ÷ old, as a fraction.", look: [/single fraction/] },
    "1-green-1": { how: 0, t: "Divide by the bottom, then times by the top.", look: [/Work out/] },
    "1-green-2": { how: 0, t: "New ÷ old, then simplify.", look: [/Look at the table/] },
    "1-yellow-0": { how: 0, t: "New ÷ old as a fraction. Then multiply the cost by it.", look: [/sand/] },
    "1-yellow-1": { how: 1, t: "Constant: cost ÷ amount, as a fraction.", look: [/Write the constant/] },
    "1-yellow-2": { how: 2, t: "y ÷ x is the same each time. Write it as a fraction.", look: [/x is/] },
    "1-red-0": { how: 0, t: "Simplify new ÷ old. Multiply the cost by it.", look: [/tickets cost/] },
    "1-red-1": { how: 1, t: "Going back from y to x: multiply by the reciprocal.", look: [/y = /] },
    "1-red-2": { how: 2, t: "Flip the fraction to go back.", look: [/From a to b/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Unitary method generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: the cost of one. Medium: go through one. Hard: a single fraction, or work backwards.",
  make(level) {
    const R = U8.R, P = U8.pick;
    if (level === "easy") { const n = R(3, 9), p = 10 * R(3, 20); return { q: `${n} pens cost £${money(n * p)}. How much does 1 pen cost, in pounds?`, ans: p / 100, work: `£${money(n * p)} ÷ ${n} = £${money(p)}.` }; }
    if (level === "medium") { const n = R(3, 8), p = 10 * R(3, 15); let m; do { m = R(4, 15); } while (m % n === 0); return { q: `${n} cakes cost £${money(n * p)}. How much do ${m} cakes cost, in pounds?`, ans: (m * p) / 100, spec: PT(["Cakes", "Cost (£)"], [[n, money(n * p)], [1, "?"], [m, "?"]]), work: `1 cake: £${money(p)}. × ${m} = £${money(m * p)}.` }; }
    const [p, q] = P([[3, 4], [2, 3], [2, 5], [4, 5], [5, 2]]), x = q * R(3, 12); return { q: `y = ${p}/${q} × x. Find x when y = ${(x * p) / q}.`, ans: x, work: `x = y × ${q}/${p} = ${(x * p) / q} × ${q}/${p} = ${x}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice table", sub: "Table 1 is for Bronze 1–3, Silver 1–2 and Gold 1.", items: [{ label: "Table 1: packs and cost", spec: PT(["Packs", "Cost (£)"], [[4, "3.60"], [1, "?"], [7, "?"], [10, "?"]]) }] };

// ---------- Build it up: the unitary method, step by step ----------
const BUILDUP = (() => {
  const R = U8.R;
  const mix = () => { const n = R(3, 8), p = 10 * R(3, 20); let m; do { m = R(4, 15); } while (m % n === 0 || n % m === 0); return { n, p, m, C: n * p }; };
  const pic = (M) => PT(["Pens", "Cost (£)"], [[M.n, money(M.C)], [1, "?"], [M.m, "?"]], { down: [{ from: 0, to: 1, t: "÷ ?" }, { from: 1, to: 2, t: "× ?" }] });
  const q = (M) => `${M.n} pens cost £${money(M.C)}. Find the cost of ${M.m} pens.`;
  const s1 = (M) => ({ kind: "num", ans: M.p / 100, label: "Cost of <b>1</b> pen (£)", why: () => "Divide the cost by the number of pens.", hint: `£${money(M.C)} ÷ ${M.n}` });
  const s2 = (M) => ({ kind: "num", ans: (M.m * M.p) / 100, label: `Cost of <b>${M.m}</b> pens (£)`, why: () => "Multiply the cost of 1 by how many you want.", hint: `£${money(M.p)} × ${M.m}` });
  const s3 = (M) => ({ kind: "num", ans: M.m / M.n, ...ALT(M.m / M.n), label: "The single multiplier, as a fraction", why: () => `÷ ${M.n} then × ${M.m} is × ${M.m}/${M.n}.`, hint: "new ÷ old" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Down to one", "New: find the cost of 1.", (M) => [s1(M)]),
    card("Up to any amount", "New: multiply up.", (M) => [s1(M), s2(M)]),
    card("One step", "New: the two steps as one fraction.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "1 pen: £", ans: M.p / 100, why: () => "Divide.", hint: "÷ how many" },
        { kind: "num", pre: `${M.m} pens: £`, ans: (M.m * M.p) / 100, why: () => "Multiply.", hint: "× how many" }] }] }; } },
  ];
  return { 0: { title: "the unitary method", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
