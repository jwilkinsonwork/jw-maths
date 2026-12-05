// U6-L2 Equivalence: lesson-specific interactive code
const { R: rI, pick: pK, fr: FR6, rat: RAT, bar: BAR, whole: WHOLE, simp: SIMP, gcd: GCD, gcdAll: GCDA } = U6;
const RTAB = (heads, rows, arrows) => ({ rtab: { heads, rows, arrows } });
const DNL = (rows, o = {}) => ({ dnl: { rows: rows.map(([label, vals]) => ({ label, vals })), ...o } });

// ---------- explorer: the ratio stretcher ----------
function mountExplorer(host) {
  const v = { a: 2, b: 3, k: 3 };
  host.innerHTML = `<div class="u6x"><div class="u6x-top">
    ${[["a", "First part", "accent1"], ["b", "Second part", "accent3"], ["k", "Groups", "accent5"]].map(([id, n, c]) => `<div class="u6x-ctl"><b style="color:${COL[c]}">${n}</b><button type="button" data-d="${id}:-1" aria-label="fewer">−</button><span data-n="${id}"></span><button type="button" data-d="${id}:1" aria-label="more">+</button></div>`).join("")}
    <button type="button" data-rand>🎲 New</button></div>
    <div class="u6x-pic"><div><div data-bar></div><div data-tab></div></div><div data-dnl></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Ratio now</b><span data-r></span></div><div class="u6pp"><b>Multiplier</b><span data-m></span></div><div class="u6pw"><b>HCF of the parts</b><span data-h></span></div><div class="u6pw"><b>Simplest form</b><span data-s></span></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s), lim = { a: [1, 9], b: [1, 9], k: [1, 6] };
  function draw() {
    const { a, b, k } = v, A = a * k, B = b * k, h = GCD(A, B), s = [A / h, B / h];
    host.querySelectorAll("[data-n]").forEach((e) => (e.textContent = v[e.dataset.n]));
    q("[data-bar]").innerHTML = graph({ bar: { rows: [...Array(k)].map(() => ({ label: "group", segs: [{ n: a, color: "accent1" }, { n: b, color: "accent3" }] })), dots: true, units: 18, bh: 22 } }, 420);
    q("[data-tab]").innerHTML = graph(RTAB(["First", "Second"], [...Array(k)].map((_, i) => [a * (i + 1), b * (i + 1)])), 300); q("[data-tab]").style.cssText = "width:min(100%,260px);margin:6px auto 0";
    q("[data-dnl]").innerHTML = graph(DNL([["First", [...Array(k + 1)].map((_, i) => a * i)], ["Second", [...Array(k + 1)].map((_, i) => b * i)]], { hl: k }), 520);
    q("[data-r]").textContent = RAT([A, B]); q("[data-m]").textContent = "× " + k; q("[data-h]").textContent = h; q("[data-s]").textContent = RAT(s);
    q("[data-why]").innerHTML = `${k} groups of ${a} : ${b} make <b>${A} : ${B}</b>. Every part was multiplied by ${k}, so the mix is the same. Dividing both parts by their HCF, ${h}, gives the simplest form <b>${s[0]} : ${s[1]}</b>${GCD(a, b) > 1 ? ` (notice ${a} : ${b} wasn't in its simplest form to start with)` : ""}.`;
  }
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, d] = bt.dataset.d.split(":"); v[id] = Math.min(lim[id][1], Math.max(lim[id][0], v[id] + +d)); draw(); }));
  q("[data-rand]").onclick = () => { v.a = rI(1, 9); v.b = rI(1, 9); v.k = rI(1, 6); draw(); };
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "equivalent ratios": (t) => { const k = 1 + (Math.floor(t / 1.5) % 4);
    return { spec: { bar: { rows: [...Array(k)].map(() => ({ label: "", segs: [{ n: 2, color: "accent1" }, { n: 3, color: "accent3" }] })), dots: true, units: 5 } }, cap: `${k} group${k > 1 ? "s" : ""} of 2 : 3 is <b>${2 * k} : ${3 * k}</b>: the same mix` }; },
  simplify: (t) => { const R = [[24, 36], [12, 18], [4, 6], [2, 3]], i = Math.floor(t / 1.6) % R.length, d = ["", "÷ 2", "÷ 3", "÷ 2"][i];
    return { spec: RTAB(["First", "Second"], R.slice(0, i + 1)), cap: i ? `${d}: <b>${RAT(R[i])}</b>` : "Start with 24 : 36" }; },
  "simplest form": (t) => { const C = [[12, 18], [20, 8], [15, 25]], [a, b] = C[Math.floor(t / 3) % C.length], h = GCD(a, b);
    return { spec: RTAB(["First", "Second"], [[a, b], [a / h, b / h]], [{ from: 0, to: 1, t: `÷ ${h}` }]), cap: `HCF ${h}: ${a} : ${b} = <b>${a / h} : ${b / h}</b>, no common factor left` }; },
  "ratio table": (t) => { const n = 1 + (Math.floor(t / 1.3) % 4);
    return { spec: RTAB(["Flour (g)", "Sugar (g)"], [...Array(n)].map((_, i) => [200 * (i + 1), 50 * (i + 1)])), cap: "Every row is 200 : 50 = <b>4 : 1</b>" }; },
  "double number line": (t) => { const k = 1 + (Math.floor(t / 1.3) % 4);
    return { spec: DNL([["Flour (g)", [0, 200, 400, 600, 800]], ["Sugar (g)", [0, 50, 100, 150, 200]]], { hl: k }), cap: `${200 * k} g of flour goes with <b>${50 * k} g</b> of sugar` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // a ratio table shrinking to its simplest form
  simplify: (t) => { const R = [[48, 72], [24, 36], [8, 12], [2, 3]], D = ["", "÷ 2", "÷ 3", "÷ 4"], i = Math.floor(t / 1.8) % R.length;
    return { spec: RTAB(["Red", "Blue"], R.slice(0, i + 1), R.slice(1, i + 1).map((_, j) => ({ from: j, to: j + 1, t: D[j + 1] }))), step: RAT(R[i]), cap: i === 3 ? "<b>2 : 3</b>: no common factor left, so this is the simplest form" : `Divide both parts by the same number: <b>${RAT(R[i])}</b>` }; },
  // a double number line filling in
  equiv: (t) => { const k = 1 + (Math.floor(t / 1.5) % 4);
    return { spec: DNL([["Blue", [0, 3, 6, 9, 12]], ["White", [0, 5, 10, 15, 20]]], { hl: k, hide: [...Array(4 - k)].map((_, j) => [1, k + 1 + j]) }), step: `${3 * k} : ${5 * k}`, cap: `3 : 5 = <b>${3 * k} : ${5 * k}</b>: blue and white grow together` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const PEOPLE = [["boys", "girls"], ["adults", "children"], ["cats", "dogs"]];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const cop = (lo, hi) => { let a, b; do { a = int(lo, hi); b = int(lo, hi); } while (a === b || GCD(a, b) !== 1); return [a, b]; };
    const who = () => { const n = ["Jo", "Ali", "Mia", "Leo", "Sam", "Zara", "Ava", "Tom"]; const i = int(0, n.length - 1); let j = int(0, n.length - 1); while (j === i) j = int(0, n.length - 1); return [n[i], n[j]]; };
    const cap = (s) => s[0].toUpperCase() + s.slice(1);
    const G = {
      "0-green-0": () => { const [a, b] = cop(1, 9); return { q: `Write ${2 * a} : ${2 * b} in its simplest form. (Both numbers are in the 2 times table.)`, a: `${a} : ${b}`, parts: [{ t: "ratio", v: [a, b], form: "simplest", label: "Simplest form" }] }; },
      "0-green-1": () => { const [a, b] = cop(2, 9), h = int(3, 9); return { q: `Write ${a * h} : ${b * h} in its simplest form.`, a: `HCF ${h}: ${a} : ${b}`, parts: [{ t: "ratio", v: [a, b], form: "simplest", label: "Simplest form" }] }; },
      "0-green-2": () => { let v; do { v = [int(1, 6), int(1, 6), int(1, 6)]; } while (GCDA(v) !== 1); const h = int(2, 5); return { q: `Write ${v.map((x) => x * h).join(" : ")} in its simplest form.`, a: `HCF ${h}: ${v.join(" : ")}`, parts: [{ t: "ratio", v, form: "simplest", label: "Simplest form" }] }; },
      "0-yellow-0": () => { const [a, b] = cop(2, 9), h = pick([12, 14, 15, 16, 18, 20, 25]); return { q: `Write ${a * h} : ${b * h} in its simplest form.`, a: `HCF ${h}: ${a} : ${b}`, parts: [{ t: "ratio", v: [a, b], form: "simplest", label: "Simplest form" }] }; },
      "0-yellow-1": () => { const g = pick(["cm", "g"]), big = g === "cm" ? "m" : "kg", mul = g === "cm" ? 100 : 1000; const B = pick([1, 2, 3, 4, 5]), small = pick(g === "cm" ? [20, 25, 40, 50, 60, 75, 80] : [100, 200, 250, 400, 500, 750]); const s = SIMP([small, B * mul]); return { q: `Write ${small} ${g} : ${B} ${big} in its simplest form.`, a: `${B} ${big} = ${B * mul} ${g}. ${small} : ${B * mul} = ${s[0]} : ${s[1]}`, parts: [{ t: "ratio", v: s, form: "simplest", label: "Simplest form" }] }; },
      "0-yellow-2": () => { let v; do { v = [int(1, 6), int(1, 6), int(1, 6)]; } while (GCDA(v) !== 1); const h = pick([6, 8, 9, 12, 15]); return { q: `Write ${v.map((x) => x * h).join(" : ")} in its simplest form.`, a: `HCF ${h}: ${v.join(" : ")}`, parts: [{ t: "ratio", v, form: "simplest", label: "Simplest form" }] }; },
      "0-red-0": () => { const [a, b] = cop(2, 7), k = pick([3, 5]), m = 2, [p, q] = who(), first = r() < 0.5; const names = first ? [p, q] : [q, p];
        return { q: `${names[0]} says ${a * k * m} : ${b * k * m} in its simplest form is ${first ? `${a} : ${b}` : `${a * m} : ${b * m}`}. ${names[1]} says it is ${first ? `${a * m} : ${b * m}` : `${a} : ${b}`}. Who is right?`, a: `${names[first ? 0 : 1]}. ${a * m} : ${b * m} is equivalent, but ${a * m} and ${b * m} still share ${m}`, parts: [{ t: "choice", opts: names, v: first ? 0 : 1, label: "Who is right?" }] }; },
      "0-red-1": () => { let a, b, m, x, y; do { [a, b] = cop(1, 9); m = pick([0.5, 1.5, 2.5, 0.2, 0.4, 0.3, 0.6]); x = +(a * m).toFixed(2); y = +(b * m).toFixed(2); } while (Number.isInteger(x) && Number.isInteger(y)); const t = [x, y].some((z) => !Number.isInteger(z * 2)) ? 10 : 2; return { q: `Write ${x} : ${y} in its simplest form, using whole numbers.`, a: `× ${t}: ${+(x * t).toFixed(2)} : ${+(y * t).toFixed(2)}, then simplify: ${a} : ${b}`, parts: [{ t: "ratio", v: [a, b], form: "simplest", label: "Simplest form" }] }; },
      "0-red-2": () => { const [a, b] = cop(2, 9), k = int(3, 9); return { q: `A ratio simplifies to ${a} : ${b}. The first part is ${a * k}. What is the second part?`, a: `${a * k} ÷ ${a} = ${k}, so the ratio was × ${k}: ${b} × ${k} = ${b * k}`, parts: [{ t: "num", v: b * k, label: "Second part" }] }; },
      "1-green-0": () => { const [a, b] = cop(1, 7), m = int(2, 3), n = m + int(1, 3); return { q: `Red : blue = ${a} : ${b}. Complete the equivalent ratios: ${a * m} : ? and ${a * n} : ?`, a: `${a * m} : ${b * m} and ${a * n} : ${b * n}`, parts: [{ t: "num", v: b * m, label: `${a * m} : ?` }, { t: "num", v: b * n, label: `${a * n} : ?` }] }; },
      "1-green-1": () => { const b = int(2, 9), k = int(3, 9); return { q: `Red : blue = 1 : ${b}. There are ${k} red counters. How many blue counters are there?`, a: `${k} × ${b} = ${k * b}`, parts: [{ t: "num", v: k * b, label: "Blue counters" }], graph: BAR([1, b], { names: ["Red", "Blue"], right: [String(k), "?"] }) }; },
      "1-green-2": () => { const n = int(2, 6), s = pick([10, 20, 25, 30, 40, 50]); return { q: `Flour : sugar = ${n} : 1. Use the double number line. How much flour goes with ${s * 3} g of sugar?`, a: `${n} × ${s * 3} = ${n * s * 3} g`, parts: [{ t: "num", v: n * s * 3, label: "Flour (g)" }], graph: DNL([["Flour (g)", [0, n * s, 2 * n * s, 3 * n * s]], ["Sugar (g)", [0, s, 2 * s, 3 * s]]], { hide: [[0, 3]] }) }; },
      "1-yellow-0": () => { const [x, y] = pick(PEOPLE), [a, b] = cop(2, 9), k = int(3, 9); return { q: `${cap(x)} : ${y} = ${a} : ${b}. There are ${a * k} ${x}. How many ${y} are there?`, a: `${a} parts = ${a * k}, so 1 part = ${k}. ${cap(y)}: ${b} × ${k} = ${b * k}`, parts: [{ t: "num", v: b * k, label: cap(y) }] }; },
      "1-yellow-1": () => { const [a, b] = cop(2, 9), k = int(4, 12); return { q: `Complete: ${a} : ${b} = ${a * k} : ?`, a: `× ${k}: ${b * k}`, parts: [{ t: "num", v: b * k, label: "Missing part" }] }; },
      "1-yellow-2": () => { const [a, b] = cop(2, 9), m = int(2, 5); let n = int(2, 6); while (n === m) n = int(2, 6); const same = r() < 0.5, b2 = same ? b * n : b * n + 1; return { q: `Is ${a * m} : ${b * m} equivalent to ${a * n} : ${b2}? Write ${a * m} : ${b * m} in its simplest form.`, a: `${a * m} : ${b * m} = ${a} : ${b}. ${same ? `${a * n} : ${b2} = ${a} : ${b} too, so yes` : `${a} : ${b} × ${n} = ${a * n} : ${b * n}, not ${a * n} : ${b2}, so no`}`, parts: [{ t: "yn", v: same, label: "Equivalent?" }, { t: "ratio", v: [a, b], form: "simplest", label: "Simplest form" }] }; },
      "1-red-0": () => { let a1, b1, a2, b2; do { a1 = int(1, 5); b1 = int(a1 + 1, 9); a2 = int(1, 5); b2 = int(a2 + 1, 9); } while (a1 * b2 === a2 * b1 || GCD(a1, b1) > 1 || GCD(a2, b2) > 1 || b1 === b2); const L2 = (b1 * b2) / GCD(b1, b2);
        return { q: `Paint A is blue : white = ${a1} : ${b1}. Paint B is blue : white = ${a2} : ${b2}. Which paint is darker (more blue for the amount of white)?`, a: `Scale both to ${L2} white: A is ${a1 * L2 / b1} : ${L2}, B is ${a2 * L2 / b2} : ${L2}. Paint ${a1 * b2 > a2 * b1 ? "A" : "B"}`, parts: [{ t: "choice", opts: ["Paint A", "Paint B"], v: a1 * b2 > a2 * b1 ? 0 : 1, label: "Darker" }] }; },
      "1-red-1": () => { const p = pick([2, 4, 6]), g = pick([60, 90, 120, 150, 180]), want = pick([3, 5, 7, 9, 10].filter((x) => x % p)); return { q: `A recipe for ${p} people uses ${g * p / 2} g of pasta. How much pasta is needed for ${want} people?`, a: `${p} : ${g * p / 2} → 1 : ${g / 2} → ${want} : ${(g / 2) * want}, so ${(g / 2) * want} g`, parts: [{ t: "num", v: (g / 2) * want, label: "Pasta (g)" }] }; },
      "1-red-2": () => { let a, b; do { [a, b] = cop(1, 9); } while (Math.abs(a - b) < 2); const lo = Math.min(a, b), hi = Math.max(a, b), k = int(2, 9); const more = r() < 0.5; return { q: `Red : blue = ${lo} : ${hi}. There are ${(hi - lo) * k} more blue counters than red. How many ${more ? "red" : "blue"} counters are there?`, a: `The difference is ${hi - lo} part${hi - lo > 1 ? "s" : ""} = ${(hi - lo) * k}, so 1 part = ${k}. ${more ? `Red: ${lo} × ${k} = ${lo * k}` : `Blue: ${hi} × ${k} = ${hi * k}`}`, parts: [{ t: "num", v: (more ? lo : hi) * k, label: more ? "Red counters" : "Blue counters" }] }; },
    };
    return (G[slot] || G["0-green-1"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Halve both numbers. Can you halve again, or divide by something else?", look: [/\d+ : \d+/] },
    "0-green-1": { how: 0, t: "Find the biggest number that goes into both. Divide both parts by it.", look: [/\d+ : \d+/] },
    "0-green-2": { how: 1, t: "Find a number that divides into all three parts.", look: [/\d+ : \d+ : \d+/] },
    "0-yellow-0": { how: 0, t: "Try dividing by 5, then look again. Or find the HCF straight away.", look: [/\d+ : \d+/] },
    "0-yellow-1": { how: 2, t: "Change the bigger unit first so both amounts are in the same unit.", look: [/\d+ (m|kg)\b/] },
    "0-yellow-2": { how: 1, t: "All three parts are even. Keep dividing until nothing divides all three.", look: [/\d+ : \d+ : \d+/] },
    "0-red-0": { how: 0, t: "Simplest form means no common factor left. Check each answer.", look: [/simplest form is \d+ : \d+/] },
    "0-red-1": { how: 0, t: "Multiply both parts by 2 or by 10 so they are whole numbers, then simplify.", look: [/\d\.\d/] },
    "0-red-2": { how: 0, t: "What was the first part multiplied by? Do the same to the second.", look: [/first part is \d+/] },
    "1-green-0": { how: 1, t: "What did the first part get multiplied by? Multiply the second part by the same.", look: [/= \d+ : \d+/] },
    "1-green-1": { how: 0, t: "For every 1 red there are this many blue.", look: [/1 : \d+/] },
    "1-green-2": { how: 0, t: "Find the sugar on the bottom line. The flour is directly above it.", look: [/\d+ g of sugar/] },
    "1-yellow-0": { how: 0, t: "Draw the bar model. How much is one box?", look: [/There are \d+/] },
    "1-yellow-1": { how: 1, t: "What is the first part multiplied by?", look: [/= \d+ : \?/] },
    "1-yellow-2": { how: 2, t: "Simplify both ratios and compare them.", look: [/Is \d+ : \d+/] },
    "1-red-0": { how: 2, t: "Make the white the same in both, then compare the blue.", look: [/= \d+ : \d+/] },
    "1-red-1": { how: 1, t: "Use a ratio table. Find the pasta for 1 person first.", look: [/for \d+ people/] },
    "1-red-2": { how: 0, t: "How many parts is the difference? That many parts is the extra counters.", look: [/more blue/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: equivalent ratios generator ----------
const EXT = u6Ext({
  title: "Equivalent ratios generator", intro: "A new question every time. Pick your level. Type a ratio like 3 : 5.",
  note: "Easy: simplify a ratio. Medium: three-part ratios, different units and missing parts. Hard: decimals, working backwards and differences.",
  visLabel: "Show a diagram",
  make(level) {
    const R = U6.R, P = U6.pick; let a, b; do { a = R(1, 9); b = R(1, 9); } while (a === b || GCD(a, b) > 1);
    if (level === "easy") { const h = R(2, 9); return { q: `Write ${a * h} : ${b * h} in its simplest form.`, ans: [a, b], t: "ratio", form: "simplest", spec: RTAB(["First", "Second"], [[a * h, b * h], ["?", "?"]], [{ from: 0, to: 1, t: `÷ ${h}` }]), work: `HCF ${h}: ${a * h} ÷ ${h} = ${a}, ${b * h} ÷ ${h} = ${b}. ${a} : ${b}.` }; }
    if (level === "medium") { const kind = P(["three", "units", "missing"]);
      if (kind === "three") { let v; do { v = [R(1, 6), R(1, 6), R(1, 6)]; } while (GCDA(v) !== 1); const h = R(2, 8); return { q: `Write ${v.map((x) => x * h).join(" : ")} in its simplest form.`, ans: v, t: "ratio", form: "simplest", work: `Divide every part by ${h}: ${v.join(" : ")}.` }; }
      if (kind === "units") { const sm = P([20, 25, 40, 50, 60, 75, 80]), B = R(1, 5), s = SIMP([sm, B * 100]); return { q: `Write ${sm} cm : ${B} m in its simplest form.`, ans: s, t: "ratio", form: "simplest", work: `${B} m = ${B * 100} cm. ${sm} : ${B * 100} = ${s.join(" : ")}.` }; }
      const k = R(3, 12); return { q: `Red : blue = ${a} : ${b}. There are ${a * k} red. How many blue are there?`, ans: b * k, spec: BAR([a, b], { names: ["Red", "Blue"], right: [String(a * k), "?"] }), work: `${a} parts = ${a * k}, so 1 part = ${k}. Blue: ${b} × ${k} = ${b * k}.` }; }
    const kind = P(["dec", "back", "diff"]);
    if (kind === "dec") { const x = P([0.5, 1.5, 2.5, 3.5, 4.5]), y = P([1, 2, 3, 4, 5, 1.5, 2.5].filter((z) => z !== x)), s = SIMP([x * 2, y * 2]); return { q: `Write ${x} : ${y} in its simplest form, using whole numbers.`, ans: s, t: "ratio", form: "simplest", work: `× 2: ${x * 2} : ${y * 2}. Simplest form: ${s.join(" : ")}.` }; }
    if (kind === "back") { const k = R(3, 9); return { q: `${a * k} : x simplifies to ${a} : ${b}. Find x.`, ans: b * k, work: `${a * k} ÷ ${a} = ${k}, so x = ${b} × ${k} = ${b * k}.` }; }
    const lo = Math.min(a, b), hi = Math.max(a, b), k = R(2, 9); return { q: `Red : blue = ${lo} : ${hi}. There are ${(hi - lo) * k} more blue than red. How many red are there?`, ans: lo * k, spec: BAR([lo, hi], { names: ["Red", "Blue"] }), work: `The difference is ${hi - lo} parts = ${(hi - lo) * k}, so 1 part = ${k}. Red: ${lo} × ${k} = ${lo * k}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 2 };
const PRACTICE_VIS = { title: "practice ratio table", sub: "Ratio table 1 is for Bronze question 4.", items: [{ label: "Ratio table 1", spec: RTAB(["Rice (cups)", "Water (cups)"], [[2, 3], [4, "?"], ["?", 12]]) }] };

// ---------- Build it up: simplify a ratio, one step at a time ----------
const BUILDUP = (() => {
  const R = U6.R;
  const mix = () => { let a, b; do { a = R(1, 9); b = R(1, 9); } while (a === b || GCD(a, b) > 1); const h = R(2, 9); return { a, b, h, A: a * h, B: b * h }; };
  const pic = (M) => RTAB(["First", "Second"], [[M.A, M.B], ["?", "?"]]);
  const hcf = (M) => ({ kind: "num", ans: M.h, label: `What is the <b>highest common factor</b> of ${M.A} and ${M.B}?`, why: () => "The biggest number that divides into both.", hint: `List the factors of ${Math.min(M.A, M.B)}.` });
  const d1 = (M) => ({ kind: "num", ans: M.a, label: `${M.A} ÷ ${M.h} = ?`, why: () => "Divide the first part by the HCF.", hint: "Divide." });
  const d2 = (M) => ({ kind: "num", ans: M.b, label: `${M.B} ÷ ${M.h} = ?`, why: () => "Divide the second part by the same number.", hint: "Divide." });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Write ${M.A} : ${M.B} in its simplest form.`, spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Find the HCF", "New: the biggest number that divides into both parts.", (M) => [hcf(M)]),
    card("Divide the first part", "New: divide the first part by the HCF.", (M) => [hcf(M), d1(M)]),
    card("Divide both parts", "New: divide the second part by the same number.", (M) => [hcf(M), d1(M), d2(M)]),
    card("All together", "All the steps together.", (M) => [hcf(M), d1(M), d2(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: `Write ${M.A} : ${M.B} in its simplest form.`, spec: pic(M), steps: [
      { kind: "page", label: "Write the HCF, then the simplest form. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "HCF:", ans: M.h, why: () => "The biggest number that divides into both.", hint: "Find the HCF." },
        { kind: "num", pre: "first:", ans: M.a, why: () => "First part ÷ HCF.", hint: "Divide." },
        { kind: "num", pre: "second:", ans: M.b, why: () => "Second part ÷ HCF.", hint: "Divide." }] }] }; } },
  ];
  return { 0: { title: "simplify a ratio", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
