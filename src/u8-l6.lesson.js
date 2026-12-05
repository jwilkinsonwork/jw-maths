// U8-L6 Non-integer constants and reciprocals: lesson-specific interactive code
const r3 = (x) => Math.round(x * 1000) / 1000;
const d = (x) => `${r3(x)}`; // tidy decimal text
const money = (x) => { const p = Math.round(x * 100); return p % 100 === 0 ? `${p / 100}` : (p / 100).toFixed(2); };
const RF = { 0.2: "1/5", 0.25: "1/4", 0.4: "2/5", 0.5: "1/2", 0.625: "5/8", 0.75: "3/4", 0.8: "4/5", 1.25: "5/4", 1.5: "3/2", 1.6: "8/5", 2: "2", 2.5: "5/2", 4: "4", 5: "5", 1.75: "7/4" };
const KS = [0.2, 0.25, 0.4, 0.5, 0.625, 0.8, 1.25, 1.6, 2, 2.5, 4, 5];

// ---------- explorer: reciprocal pairs ----------
function mountExplorer(host) {
  const v = { i: 9, x: 4 };
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><div class="u6x-ctl"><b style="min-width:auto">k</b><button type="button" data-d="i:-1" aria-label="less">−</button><span data-n="k"></span><button type="button" data-d="i:1" aria-label="more">+</button></div>
    <div class="u6x-ctl"><b style="min-width:auto">x</b><button type="button" data-d="x:-1" aria-label="less">−</button><span data-n="x"></span><button type="button" data-d="x:1" aria-label="more">+</button></div></div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,380px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>k as a fraction</b><span data-f></span></div><div class="u6pw"><b>Reciprocal</b><span data-r></span></div><div class="u6pp"><b>Back again</b><span data-b></span></div><div class="u6pw"><b>k × reciprocal</b><span data-one></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const k = KS[v.i], rk = r3(1 / k), y = r3(v.x * k);
    q('[data-n="k"]').textContent = d(k); q('[data-n="x"]').textContent = v.x;
    q("[data-g]").innerHTML = graph(PT(["x", "y"], [[v.x, y], [r3(v.x * 2), r3(y * 2)]], { across: `× ${d(k)}` }), 380);
    const f = RF[k] || d(k), rf = RF[rk] || d(rk);
    q("[data-f]").textContent = `${d(k)} = ${f}`; q("[data-r]").textContent = `${rf} = ${d(rk)}`;
    q("[data-b]").textContent = `${d(y)} × ${d(rk)} = ${v.x}`; q("[data-one]").textContent = `${d(k)} × ${d(rk)} = 1`;
    q("[data-why]").innerHTML = k > 1 ? `k is bigger than 1, so y is bigger than x, and the reciprocal <b>${d(rk)}</b> is less than 1.` : `k is less than 1, so y is smaller than x, and the reciprocal <b>${d(rk)}</b> is bigger than 1.`;
  }
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, dd] = bt.dataset.d.split(":"); v[id] = id === "i" ? Math.min(KS.length - 1, Math.max(0, v.i + +dd)) : Math.min(20, Math.max(1, v.x + +dd)); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  reciprocal: (t) => { const [k, r] = [[2.5, 0.4], [1.25, 0.8], [1.6, 0.625], [4, 0.25]][Math.floor(t / 1.4) % 4]; return { spec: PT(["x", "y"], [[1, k]], { across: `× ${k}` }), cap: `${k} → <b>${r}</b>: ${k} × ${r} = 1` }; },
  "constant of proportionality": (t) => { const m = 1 + (Math.floor(t / 1.2) % 5); return { spec: PT(["Pipe (m)", "Cost (£)"], [[4, 10], [m, money(m * 2.5)]], { across: "× 2.5" }), cap: "Across every row: <b>× 2.5</b>" }; },
  "scale factor": (t) => { const [a, b, s] = [[4, 10, "2.5"], [10, 4, "0.4"], [8, 6, "0.75"]][Math.floor(t / 1.4) % 3]; return { spec: PT(["x", "y"], [[a, "…"], [b, "…"]], { down: [{ from: 0, to: 1, t: `× ${s}` }] }), cap: `${a} → ${b}: <b>× ${s}</b>` }; },
  "directly proportional": (t) => { const m = 1 + (Math.floor(t / 1.2) % 5) * 5; return { spec: PT(["Miles", "km"], [[1, 1.6], [m, r3(m * 1.6)]], { across: "× 1.6" }), cap: `${m} miles = <b>${r3(m * 1.6)} km</b>` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  any: (t) => { const k = Math.floor(t / 2) % 2; return { spec: k ? PT(["x", "y"], [[4, 6], [10, 15]], { across: "× 1.5" }) : PT(["x", "y"], [[4, 6], [10, 15]], { down: [{ from: 0, to: 1, t: "× 2.5" }] }), step: k ? "constant" : "scale factor", cap: k ? "Constant: <b>× 1.5</b>" : "Scale factor: <b>× 2.5</b>" }; },
  back: (t) => { const k = Math.floor(t / 2) % 2; return { spec: { dnl: { rows: [{ label: "Miles", vals: [0, 5, 10, 15, 20, 25] }, { label: "km", vals: [0, 8, 16, 24, 32, 40] }], hl: 5 } }, step: k ? "back" : "there", cap: k ? "km → miles: <b>× 0.625</b>" : "miles → km: <b>× 1.6</b>" }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const PAIRS = [[2.5, 0.4], [0.4, 2.5], [1.25, 0.8], [0.8, 1.25], [1.6, 0.625], [0.625, 1.6], [0.25, 4], [0.2, 5], [5, 0.2], [4, 0.25], [2, 0.5], [0.5, 2], [8, 0.125], [0.125, 8]];
  const SF = [[4, 10], [10, 4], [8, 6], [4, 5], [5, 4], [2, 5], [8, 10], [4, 3], [6, 15]];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const G = {
      "0-green-0": () => { const [it, u] = pick([["cheese", "kg"], ["pipe", "m"], ["ribbon", "m"], ["paint", "litres"]]), n = pick([2, 4, 5]), k = pick([1.5, 2.5, 3.5, 4.5, 6.5, 1.25, 2.75].filter((x) => Number.isInteger(x * n * 100 / 100 * 100))); return { q: `${n} ${u} of ${it} costs £${money(n * k)}. What is the constant of proportionality (the cost per ${u === "litres" ? "litre" : u}, in pounds)?`, a: money(k), parts: [{ t: "num", v: k, label: "Constant" }] }; },
      "0-green-1": () => { const [a, b] = pick(SF); return { q: `What is the scale factor from ${a} to ${b}, as a decimal?`, a: d(b / a), parts: [{ t: "num", v: b / a, label: "Scale factor" }] }; },
      "0-green-2": () => { const [a, b] = pick(SF), Y = 2 * a * int(1, 4); return { q: `Look at the table. Find the scale factor from x = ${a} to x = ${b}, then the missing y.`, a: `${d(b / a)}; ${d((Y * b) / a)}`, parts: [{ t: "num", v: b / a, label: "Scale factor" }, { t: "num", v: r3((Y * b) / a), label: "y" }], graph: PT(["x", "y"], [[a, Y], [b, "?"]], { down: [{ from: 0, to: 1, t: "× ?" }] }) }; },
      "0-yellow-0": () => { const [it, u] = pick([["pipe", "m"], ["cable", "m"], ["cheese", "kg"]]), n = pick([2, 4]), k = pick([2.5, 1.5, 3.5, 4.5, 1.75, 2.25]), m = int(3, 9); return { q: `${n} ${u} of ${it} costs £${money(n * k)}. Find the constant. Find the cost of ${m} ${u}, in pounds.`, a: `${d(k)}; £${money(m * k)}`, parts: [{ t: "num", v: k, label: "Constant" }, { t: "num", v: r3(m * k), label: `${m} ${u} (£)` }] }; },
      "0-yellow-1": () => { const [a, b] = pick(SF.filter(([a, b]) => b < a || !Number.isInteger(b / a))), y = 4 * int(2, 9); return { q: `x = ${a} goes with y = ${y}. Find the scale factor from x = ${a} to x = ${b}, as a decimal. Find the new y.`, a: `${d(b / a)}; ${d((y * b) / a)}`, parts: [{ t: "num", v: b / a, label: "Scale factor" }, { t: "num", v: r3((y * b) / a), label: "New y" }] }; },
      "0-yellow-2": () => { const [p1, s1, p2, s2, p3, k1, k2] = pick([["feet", "foot", "inches", "inch", "cm", 12, 2.5], ["yards", "yard", "feet", "foot", "inches", 3, 12], ["hours", "hour", "minutes", "minute", "seconds", 60, 60], ["weeks", "week", "days", "day", "hours", 7, 24]]), n = int(2, 6); return { q: `1 ${s1} = ${k1} ${p2} and 1 ${s2} = ${k2} ${p3}. How many ${p3} are in ${n} ${p1}?`, a: `${r3(n * k1 * k2)}`, parts: [{ t: "num", v: r3(n * k1 * k2), label: p3 === "cm" ? "cm" : p3[0].toUpperCase() + p3.slice(1) }] }; },
      "0-red-0": () => { const [k1, k2] = pick([[1.2, 1.1], [1.2, 1.5], [1.25, 1.2], [1.5, 1.2]]), P = 20 * int(1, 5); return { q: `£1 = €${money(k1)} and €1 = $${money(k2)}. Change £${P} to euros, then to dollars.`, a: `€${d(P * k1)}; $${d(P * k1 * k2)}`, parts: [{ t: "num", v: r3(P * k1), label: "Euros" }, { t: "num", v: r3(P * k1 * k2), label: "Dollars" }] }; },
      "0-red-1": () => { const [x, k] = pick([[2.5, 1.6], [1.5, 4], [2.5, 2.4], [0.5, 7], [1.25, 4]]), X = r3(x * int(2, 4)); return { q: `y is directly proportional to x. When x = ${x}, y = ${d(x * k)}. Find k. Find y when x = ${X}.`, a: `${d(k)}; ${d(X * k)}`, parts: [{ t: "num", v: k, label: "k" }, { t: "num", v: r3(X * k), label: "y" }] }; },
      "0-red-2": () => { let a, b, pa, pb; do { a = pick([2, 2.5, 4, 5]); b = pick([2, 2.5, 4, 5]); pa = int(10, 20) / 10; pb = int(10, 20) / 10; } while (a === b || pa === pb); const A = r3(a * pa), B = r3(b * pb), best = pb < pa ? 1 : 0; return { q: `A ${a} kg bag of rice costs £${money(A)}. A ${b} kg bag costs £${money(B)}. Find the cost per kg of each, in pounds. Which is better value?`, a: `£${money(pa)}, £${money(pb)}: the ${best ? b : a} kg bag`, parts: [{ t: "num", v: pa, label: `${a} kg bag (£ per kg)` }, { t: "num", v: pb, label: `${b} kg bag (£ per kg)` }, { t: "choice", opts: [`${a} kg bag`, `${b} kg bag`], v: best, label: "Better value" }] }; },
      "1-green-0": () => { const [k, rk] = pick(PAIRS.filter(([k]) => k > 1)); return { q: `Write ${k} as a fraction. What is its reciprocal, as a decimal?`, a: `${rk}`, parts: [{ t: "num", v: rk, label: "Reciprocal" }] }; },
      "1-green-1": () => { const [k, rk] = pick(PAIRS); return { q: `What is the reciprocal of ${k}?`, a: `${rk}`, parts: [{ t: "num", v: rk, label: "Reciprocal" }] }; },
      "1-green-2": () => { const [A, B, k, rk] = pick([["Miles", "km", 1.6, 0.625], ["Pounds", "Euros", 1.25, 0.8], ["Inches", "cm", 2.5, 0.4], ["Pounds", "Dollars", 1.25, 0.8], ["Pounds", "Yuan", 8, 0.125], ["Pounds", "Rand", 20, 0.05]]), n5 = int(2, 9); return { q: `Look at the table. ${A} to ${B.toLowerCase()} is × ${k}. What do you multiply ${B.toLowerCase()} by to get ${A.toLowerCase()}?`, a: `${rk}`, parts: [{ t: "num", v: rk, label: "Multiply by" }], graph: PT([A, B], [[1, k], [n5, r3(n5 * k)]], { across: `× ${k}` }) }; },
      "1-yellow-0": () => { const [a, b, k, rk] = pick([["mile", "km", 1.6, 0.625], ["inch", "cm", 2.5, 0.4]]), n = 5 * int(2, 12), B = r3(n * k); return { q: `1 ${a} = ${k} ${b}. Convert ${B} ${b} to ${a === "inch" ? "inches" : a + "s"}.`, a: `${n}`, parts: [{ t: "num", v: n, label: a === "inch" ? "Inches" : "Miles" }] }; },
      "1-yellow-1": () => { const [c, s, k, rk] = pick([["€", "euros", 1.25, 0.8], ["$", "dollars", 1.25, 0.8], ["€", "euros", 1.6, 0.625]]), P = 5 * int(4, 20), E = r3(P * k); return { q: `£1 = ${c}${k}. What do you multiply ${s} by to get pounds? Change ${c}${E} to pounds.`, a: `${rk}; £${P}`, parts: [{ t: "num", v: rk, label: "Multiply by" }, { t: "num", v: P, label: "Pounds" }] }; },
      "1-yellow-2": () => { const [k] = pick(PAIRS), x = 4 * int(2, 9) * (k === 0.625 ? 2 : 1); return { q: `y = ${k}x. Find x when y = ${d(k * x)}.`, a: `${x}`, parts: [{ t: "num", v: x, label: "x" }] }; },
      "1-red-0": () => { const [k, rk] = pick(PAIRS.filter(([k]) => k >= 1.25)), x = 2 * int(3, 12); return { q: `y = ${k}x. Write x = ? × y. Find x when y = ${d(k * x)}.`, a: `${rk}; ${x}`, parts: [{ t: "num", v: rk, label: "x = ? × y" }, { t: "num", v: x, label: "x" }] }; },
      "1-red-1": () => { const [k, rk] = pick([[1.25, 0.8], [2.5, 0.4], [1.6, 0.625]]), P = 4 * int(3, 15), E = r3(P * k), w = int(0, 2), A = ["divides by " + k, "multiplies by " + k, "divides by " + k][w], B = ["multiplies by " + rk, "multiplies by " + rk, "divides by " + rk][w]; const ok = [true, false, true][w], ok2 = [true, true, false][w]; const v = ok && ok2 ? 2 : ok ? 0 : ok2 ? 1 : 3; return { q: `£1 = €${k}. To change euros to pounds, Ali ${A}. Sam ${B}. Who is right: Ali, Sam, both or neither? Change €${E} to pounds.`, a: `${["Ali", "Sam", "Both", "Neither"][v]}; £${P}`, parts: [{ t: "choice", opts: ["Ali", "Sam", "Both", "Neither"], v, label: "Who is right" }, { t: "num", v: P, label: "Pounds" }] }; },
      "1-red-2": () => { const [r1, r2] = pick([[0.8, 1.15], [0.8, 1.2], [0.5, 1.25]]), D = 5 * int(2, 12), P = r3(D * r1), E = r3(P * r2); return { q: `$1 = £${money(r1)} and £1 = €${money(r2)}. Change €${money(E)} to pounds, then to dollars.`, a: `£${money(P)}; $${D}`, parts: [{ t: "num", v: P, label: "Pounds" }, { t: "num", v: D, label: "Dollars" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Cost ÷ amount.", look: [/costs £/] },
    "0-green-1": { how: 1, t: "New ÷ old.", look: [/scale factor from/] },
    "0-green-2": { how: 1, t: "Second x ÷ first x. Then multiply the first y by it.", look: [/Look at the table/] },
    "0-yellow-0": { how: 0, t: "Cost ÷ amount, then multiply.", look: [/costs £/] },
    "0-yellow-1": { how: 1, t: "New x ÷ old x. Less than 1 if x gets smaller.", look: [/goes with/] },
    "0-yellow-2": { how: 2, t: "Do the first conversion, then the second.", look: [/How many/] },
    "0-red-0": { how: 2, t: "Pounds to euros first. Then euros to dollars.", look: [/Change £/] },
    "0-red-1": { how: 0, t: "k = y ÷ x. Then y = k × x.", look: [/directly proportional/] },
    "0-red-2": { how: 0, t: "Cost ÷ kg for each bag.", look: [/bag/] },
    "1-green-0": { how: 0, t: "Fraction, flip, then decimal.", look: [/as a fraction/] },
    "1-green-1": { how: 0, t: "Write it as a fraction and flip it.", look: [/reciprocal of/] },
    "1-green-2": { how: 1, t: "Going back: the reciprocal of the multiplier.", look: [/Look at the table/] },
    "1-yellow-0": { how: 1, t: "Multiply by the reciprocal (or divide by the rate).", look: [/Convert/] },
    "1-yellow-1": { how: 1, t: "Reciprocal of the rate. Then multiply.", look: [/£1 =/] },
    "1-yellow-2": { how: 2, t: "x = y × the reciprocal of k.", look: [/y = /] },
    "1-red-0": { how: 2, t: "The reciprocal of k. Then multiply y by it.", look: [/Write x/] },
    "1-red-1": { how: 1, t: "Dividing by k and multiplying by 1/k do the same thing.", look: [/Ali/] },
    "1-red-2": { how: 1, t: "Go back through the chain: euros to pounds first.", look: [/\$1 =/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Reciprocal generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: a decimal constant. Medium: a reciprocal. Hard: reverse a conversion.",
  make(level) {
    const R = U8.R, P = U8.pick;
    if (level === "easy") { const n = P([2, 4]), k = P([1.5, 2.5, 3.5, 6.5]); return { q: `${n} kg cost £${money(n * k)}. What is the cost per kg, in pounds?`, ans: k, work: `£${money(n * k)} ÷ ${n} = £${money(k)}.` }; }
    if (level === "medium") { const [k, rk] = P([[2.5, 0.4], [1.25, 0.8], [0.8, 1.25], [1.6, 0.625], [0.4, 2.5], [0.2, 5]]); return { q: `What is the reciprocal of ${k}?`, ans: rk, work: `${k} = ${RF[k]}. Flip it: ${RF[rk]} = ${rk}.` }; }
    const [a, b, k, rk] = P([["miles", "km", 1.6, 0.625], ["inches", "cm", 2.5, 0.4]]), n = 5 * R(2, 12); return { q: `1 ${a === "miles" ? "mile" : "inch"} = ${k} ${b}. Convert ${r3(n * k)} ${b} to ${a}.`, ans: n, spec: PT([a[0].toUpperCase() + a.slice(1), b], [[1, k], ["?", r3(n * k)]], { across: `× ${k}` }), work: `${r3(n * k)} × ${rk} = ${n}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice table", sub: "Table 1 is for Bronze 1–3, Silver 1 and Gold 1.", items: [{ label: "Table 1: miles and kilometres", spec: PT(["Miles", "km"], [[1, 1.6], [5, "?"], ["?", 40], [12.5, "?"]]) }] };

// ---------- Build it up: reverse a conversion ----------
const BUILDUP = (() => {
  const R = U8.R, P = U8.pick;
  const mix = () => { const [k, f, rf, rk] = P([[2.5, "5/2", "2/5", 0.4], [1.25, "5/4", "4/5", 0.8], [1.6, "8/5", "5/8", 0.625]]), n = 4 * R(2, 9) * (k === 1.6 ? 2 : 1); return { k, f, rf, rk, n, b: r3(n * k) }; };
  const pic = (M) => PT(["a", "b"], [[1, M.k], ["?", M.b]], { across: `× ${M.k}` });
  const q = (M) => `b = ${M.k} × a. Find a when b = ${M.b}.`;
  const s1 = (M) => ({ kind: "num", ans: M.rk, label: "The reciprocal of the constant, as a decimal", why: () => `${M.k} = ${M.f}. Flip it: ${M.rf} = ${M.rk}.`, hint: `${M.k} as a fraction, flipped` });
  const s2 = (M) => ({ kind: "num", ans: M.n, label: "a", why: () => "Multiply b by the reciprocal.", hint: `${M.b} × ${M.rk}` });
  const s0 = (M) => ({ kind: "num", ans: Number(M.f.split("/")[0]), label: `${M.k} as a fraction: the <b>top</b> number`, why: () => `${M.k} = ${M.f}.`, hint: "tenths or hundredths, then simplify" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("As a fraction", "New: write the constant as a fraction.", (M) => [s0(M)]),
    card("Flip it", "New: the reciprocal.", (M) => [s0(M), s1(M)]),
    card("Go back", "New: multiply by the reciprocal.", (M) => [s0(M), s1(M), s2(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "reciprocal:", ans: M.rk, why: () => "Flip the fraction.", hint: "1 ÷ k" },
        { kind: "num", pre: "a =", ans: M.n, why: () => "Multiply.", hint: "b × reciprocal" }] }] }; } },
  ];
  return { 1: { title: "reversing with a reciprocal", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
