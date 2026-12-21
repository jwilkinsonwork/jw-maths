// U2-L8 Further forming and solving equations: lesson-specific interactive code
const SEEDB8 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// a x + b written the way students see it: 2x + 20, x, 3x − 30, 40
const EXB8 = (a, b, v = "x") => { const t = a === 0 ? "" : a === 1 ? v : a + v; if (!t) return String(b).replace("-", "−"); if (!b) return t; return `${t} ${b > 0 ? "+" : "−"} ${Math.abs(b)}`; };
const XB8 = (k, X, c, top) => BMOD([["", [...Array(k)].map(() => ({ w: X, t: "x", c: "accent1" })).concat(c ? [{ w: c, t: String(c), c: "accent4" }] : [])]], { top: String(top) });

// ---------- explorer: story to equation ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const STEPS = [
    { t: "A number puzzle", story: "I think of a number, multiply it by 3 and add 5. I get 26.", let: "Let x be the number.", e: [3, 5, 0, 26], ask: "What is my number?", f: (X) => X, win: "‘Multiply by 3’ gave 3x, ‘add 5’ gave + 5, and ‘I get’ gave = 26." },
    { t: "Ages", story: "Mum is 26 years older than Sam. Their ages add up to 50.", let: "Let x be Sam's age.", e: [2, 26, 0, 50], ask: "How old is Mum?", f: (X) => X + 26, win: "Sam is x and Mum is x + 26, so together 2x + 26. x is Sam's age, but the question asked for Mum's." },
    { t: "Consecutive numbers", story: "Three consecutive numbers add up to 63.", let: "Let x be the smallest.", e: [3, 3, 0, 63], ask: "What is the largest number?", f: (X) => X + 2, win: "x + (x + 1) + (x + 2) = 3x + 3. The largest is x + 2, not x." },
    { t: "Two plans", story: "Taxi A charges £3 plus £2 a mile. Taxi B charges £8 plus £1 a mile. They cost the same.", let: "Let x be the number of miles.", e: [2, 3, 1, 8], ask: "What does each taxi cost then (£)?", f: (X) => 2 * X + 3, win: "Both sides are costs, so x appears on both sides: 2x + 3 = x + 8, and x = 5. Each costs £13." },
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div data-story style="font-size:22px;font-weight:800;line-height:1.4;background:#FFF8E6;border-radius:14px;padding:10px 14px"></div>
      <div data-let style="font-size:18px;font-weight:800;color:#4B5563;margin:6px 2px"></div>
      <div style="display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;font-size:26px;font-weight:900;margin:6px 0">
        <input data-a type="number" min="0" value="1" style="width:70px;font-size:24px;font-weight:900;padding:2px 6px"> x +
        <input data-b type="number" value="0" style="width:80px;font-size:24px;font-weight:900;padding:2px 6px"> =
        <input data-c type="number" min="0" value="0" style="width:70px;font-size:24px;font-weight:900;padding:2px 6px"> x +
        <input data-d type="number" value="0" style="width:80px;font-size:24px;font-weight:900;padding:2px 6px">
        <button type="button" data-b2="eq">Check equation</button></div>
      <div data-g style="background:#fff;border-radius:16px;padding:4px"></div>
      <div data-solve style="display:none;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;font-size:19px;font-weight:800;margin-top:8px">
        <label>x = <input data-x type="number" style="width:80px;font-size:22px;font-weight:800;padding:3px 6px"></label>
        <label><span data-ask></span> <input data-ans type="number" style="width:90px;font-size:22px;font-weight:800;padding:3px 6px"></label>
        <button type="button" data-b2="ans">Check answers</button></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:17px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:4em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b2="next">Next step</button><button type="button" data-b2="free">Skip to free play</button><button type="button" data-b2="new">New story</button><button type="button" data-b2="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), num = (s) => { const v = +q(s).value; return Number.isFinite(v) ? v : 0; };
  let step = 0, freeMode = false, P = null, eqOK = false, done = false, fb = "";
  const solX = () => (P.e[3] - P.e[1]) / (P.e[0] - P.e[2]);
  const cur = () => [num("[data-a]"), num("[data-b]"), num("[data-c]"), num("[data-d]")];
  const same = (u, v) => u.every((x, i) => x === v[i]);
  const swap = (u) => [u[2], u[3], u[0], u[1]];
  function load(p) { P = p; eqOK = false; done = false; fb = ""; ["a", "b", "c", "d"].forEach((k, i) => (q(`[data-${k}]`).value = [1, 0, 0, 0][i])); q("[data-x]").value = ""; q("[data-ans]").value = ""; }
  const W = 640, H = 200, f = (v) => v.toFixed(1);
  function bars() {
    const X = solX(), [a, b, c, d] = cur(), sides = [[a, b], [c, d]], len = ([m, n]) => Math.max(0, m) * X + Math.max(0, n);
    const top = Math.max(1, ...sides.map(len)), k = 560 / top; let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="Both sides of the equation as bars">`;
    sides.forEach(([m, n], r) => { const y = 34 + r * 86; let x0 = 40;
      s += `<text x="40" y="${y - 8}" font-size="16" font-weight="900" fill="#23264A">${r ? "right side" : "left side"}: ${EXB8(m, n)}</text>`;
      for (let i = 0; i < Math.max(0, Math.min(m, 30)); i++) { s += `<rect x="${f(x0)}" y="${y}" width="${f(X * k)}" height="40" rx="6" fill="#0F9D8A" stroke="#fff" stroke-width="2"/>` + (X * k > 18 ? `<text x="${f(x0 + (X * k) / 2)}" y="${y + 27}" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">x</text>` : ""); x0 += X * k; }
      if (n > 0) { s += `<rect x="${f(x0)}" y="${y}" width="${f(n * k)}" height="40" rx="6" fill="#C26A12" stroke="#fff" stroke-width="2"/>` + (n * k > 22 ? `<text x="${f(x0 + (n * k) / 2)}" y="${y + 27}" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">${n}</text>` : ""); x0 += n * k; }
      if (n < 0) { const w = Math.min(-n, Math.max(0, m) * X) * k; s += `<rect x="${f(x0 - w)}" y="${y}" width="${f(w)}" height="40" fill="#fff" fill-opacity="0.75" stroke="#C4314B" stroke-width="2.5" stroke-dasharray="6 4"/><text x="${f(x0 - w / 2)}" y="${y + 27}" text-anchor="middle" font-size="16" font-weight="900" fill="#C4314B">−${-n}</text>`; } });
    const L = len([a, b]) - (b < 0 ? Math.min(-b, a * X) : 0), R = len([c, d]) - (d < 0 ? Math.min(-d, c * X) : 0), match = Math.abs(L - R) < 1e-9;
    s += `<text x="${W - 16}" y="${H - 10}" text-anchor="end" font-size="18" font-weight="900" fill="${match ? "#0F6E5C" : "#C4314B"}">${match ? "the bars match ✓" : "the bars don't match"}</text>`;
    return s + "</svg>"; }
  function render() {
    q("[data-story]").textContent = P.story; q("[data-let]").textContent = P.let + " Build the equation:";
    q("[data-g]").innerHTML = bars(); q("[data-solve]").style.display = eqOK ? "flex" : "none"; q("[data-ask]").textContent = P.ask; q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = !eqOK ? "Type the numbers that turn the story into an equation. The bars are drawn to scale with the answer hidden: they only match when the equation tells the story." : "Now solve it, then answer the question. Is x the answer they asked for?";
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !done; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; }
  function checkEq() {
    const u = cur(), e = P.e, X = solX();
    if (same(u, e) || same(u, swap(e))) { eqOK = true; fb = `✓ <b>${EXB8(e[0], e[1])} = ${EXB8(e[2], e[3])}</b> tells the story. Now solve it.`; return; }
    if (u[0] !== u[2] && Math.abs((u[3] - u[1]) / (u[0] - u[2]) - X) < 1e-9) { fb = "That equation is true, but it's already been worked on. Write the story exactly as it is first, before simplifying."; return; }
    const o = Math.abs(u[0] - e[0]) + Math.abs(u[1] - e[1]) + Math.abs(u[2] - e[2]) + Math.abs(u[3] - e[3]) <= Math.abs(u[0] - e[2]) + Math.abs(u[1] - e[3]) + Math.abs(u[2] - e[0]) + Math.abs(u[3] - e[1]) ? e : swap(e);
    const tips = []; if (u[0] !== o[0] || u[2] !== o[2]) tips.push("Check the x terms: how many lots of x does each side have? Words like ‘times’, ‘each’, ‘a mile’ or ‘their ages’ tell you.");
    if (u[1] !== o[1] || u[3] !== o[3]) tips.push("Check the numbers on their own: what is added or taken away, and what is the total?");
    fb = "The bars don't match, so this isn't the story yet. " + tips.join(" "); }
  function checkAns() { const X = solX(), x = num("[data-x]"), a = num("[data-ans]");
    if (x !== X) { fb = "Not yet: x isn't right. Do the same to both sides until x is on its own."; done = false; return; }
    if (a !== P.f(X)) { fb = `✓ x = ${X}. But read the question again (“${P.ask}”) and use x to work it out.`; done = false; return; }
    done = true; fb = `✓ <b>x = ${X}</b>, so the answer is <b>${a}</b>. ` + (freeMode ? "Press New story." : P.win); }
  const NAMES = ["Sam", "Ali", "Kim", "Leo", "Mia", "Zoe", "Raj", "Ana", "Ben", "Eva"];
  const rnd = () => { const R = Math.random, i = (a, b) => a + Math.floor(R() * (b - a + 1)), t = i(0, 3), nm = NAMES[i(0, NAMES.length - 1)];
    if (t === 0) { const k = i(2, 6), c = i(2, 20), X = i(3, 15); return { story: `I think of a number, multiply it by ${k} and add ${c}. I get ${k * X + c}.`, let: "Let x be the number.", e: [k, c, 0, k * X + c], ask: "What is my number?", f: (x) => x }; }
    if (t === 1) { const dd = i(20, 35), X = i(6, 15); return { story: `${nm}'s dad is ${dd} years older than ${nm}. Their ages add up to ${2 * X + dd}.`, let: `Let x be ${nm}'s age.`, e: [2, dd, 0, 2 * X + dd], ask: "How old is the dad?", f: (x) => x + dd }; }
    if (t === 2) { const n = i(2, 4), X = i(5, 40), s = n * X + (n * (n - 1)) / 2; return { story: `${["", "", "Two", "Three", "Four"][n]} consecutive numbers add up to ${s}.`, let: "Let x be the smallest.", e: [n, (n * (n - 1)) / 2, 0, s], ask: "What is the largest number?", f: (x) => x + n - 1 }; }
    for (let k = 0; k < 100; k++) { const b = i(2, 5), dm = i(1, b - 1), X = i(3, 12), a = i(1, 8), c = a + (b - dm) * X; if (c > 40) continue;
      return { story: `Plan A costs £${a} plus £${b} a month. Plan B costs £${c} plus £${dm} a month. They cost the same.`, let: "Let x be the number of months.", e: [b, a, dm, c], ask: "What does each plan cost then (£)?", f: (x) => b * x + a }; }
    return STEPS[3]; };
  host.querySelectorAll("[data-b2]").forEach((el) => (el.onclick = () => { const k = el.dataset.b2;
    if (k === "eq") checkEq(); if (k === "ans") checkAns();
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; load(rnd()); } else load(STEPS[step]); }
    if (k === "free") { freeMode = true; load(rnd()); }
    if (k === "new") load(rnd());
    if (k === "guide") { freeMode = false; step = 0; load(STEPS[0]); }
    render(); }));
  ["a", "b", "c", "d"].forEach((k) => q(`[data-${k}]`).addEventListener("input", () => { if (!eqOK) { q("[data-g]").innerHTML = bars(); } }));
  load(STEPS[0]); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  unknown: (t) => { const k = Math.floor(t / 1.2) % 3, R = [["I think of a number…", "let x be the number"], ["Mum is 26 years older than Sam", "let x be Sam's age"], ["Taxi A: £3 plus £2 a mile", "let m be the miles"]]; return { spec: TBL(["the story", "name the unknown"], R, { hl: [k] }), cap: "give the unknown a letter" }; },
  expression: (t) => { const k = Math.floor(t / 1) % 4, R = [["3 more than x", "x + 3"], ["double x", "2x"], ["5 less than x", "x − 5"], ["x shared by 4", "x ÷ 4"]]; return { spec: TBL(["the words", "the expression"], R, { hl: [k] }), cap: "words into algebra, no = sign" }; },
  equation: (t) => { const k = Math.floor(t / 1) % 3, st = ["3x + 5 = 26", "3x = 21", "x = 7"]; return { spec: TBL(["number puzzle"], st.slice(0, k + 1).map((s) => [s]), { hl: [k] }), cap: ["the story as an equation", "take 5 from both sides", "divide both sides by 3"][k] }; },
  "consecutive numbers": (t) => { const n = [4, 7, 12][Math.floor(t / 1.2) % 3]; return { spec: BMOD([["1st", [{ w: n, t: "n", c: "accent1" }]], ["2nd", [{ w: n, t: "n", c: "accent1" }, { w: 1, t: "1", c: "accent4" }]], ["3rd", [{ w: n, t: "n", c: "accent1" }, { w: 2, t: "2", c: "accent4" }]]], { brace: String(3 * n + 3) }), cap: `n = ${n}: ${n} + ${n + 1} + ${n + 2} = ${3 * n + 3}` }; },
  solution: (t) => { const k = Math.floor(t / 0.9) % 4, m = 3 + k; return { spec: TBL(["m", "3 + 2m", "8 + m"], [3, 4, 5, 6].map((v) => [v, 3 + 2 * v, 8 + v]), { hl: [k] }), cap: m === 5 ? "m = 5 makes both sides equal: the solution ✓" : `m = ${m}: ${3 + 2 * m} ≠ ${8 + m}` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  words: (t) => { const k = Math.floor(t / 1.2) % 3; return { spec: XB8(3, 7, 5, 26), step: ["3x + 5 = 26", "3x = 21", "x = 7"][k], cap: "name it, write it, solve it" }; },
  plans: (t) => { const k = Math.floor(t / 1.2) % 3; return { spec: TBL(["miles (m)", "A: 3 + 2m", "B: 8 + m"], [[3, 9, 11], [5, 13, 13], [7, 17, 15]], { hl: [k] }), step: ["3 + 2m = 8 + m", "3 + m = 8", "m = 5: both £13"][k], cap: "set the two amounts equal" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDB8(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label });
    const NM = ["Tom", "Sam", "Ali", "Kim", "Leo", "Mia", "Zoe", "Raj", "Ana", "Ben", "Eva", "Jo", "Kai", "Lia"];
    const two = () => { const a = pick(NM); let b = pick(NM); while (b === a) b = pick(NM); return [a, b]; };
    const G = {
      "0-green-0": () => { const k = int(2, 6), c = int(2, 15), X = int(3, 12); return { q: `Use the bar model. I think of a number, multiply it by ${k} and add ${c}. I get ${k * X + c}. Find the number.`, a: `${X}`, parts: [N(X, "Number")], graph: XB8(k, X, c, k * X + c) }; },
      "0-green-1": () => { const k = int(2, 7), c = int(1, 12), X = int(3, 12); if (k * X - c <= 0) return null; return { q: `I think of a number, multiply it by ${k} and take away ${c}. I get ${k * X - c}. Find the number.`, a: `${X}`, parts: [N(X, "Number")] }; },
      "0-green-2": () => { const nm = pick(NM), rel = pick(["dad", "mum", "gran", "uncle", "aunt"]), dd = int(20, 50), X = int(5, 15); return { q: `${nm} is x years old. ${nm}'s ${rel} is ${dd} years older. Their ages add up to ${2 * X + dd}. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-green-3": () => { const X = int(5, 60); return { q: `Two consecutive numbers add up to ${2 * X + 1}. Find the smaller one.`, a: `${X}`, parts: [N(X, "Number")] }; },
      "0-green-4": () => { const [i1, i2] = pick([["pen", "book"], ["cup", "plate"], ["ball", "bat"], ["hat", "scarf"], ["drink", "sandwich"]]), d = int(1, 6), X = int(2, 9); return { q: `A ${i1} costs £x. A ${i2} costs £${d} more than the ${i1}. Together they cost £${2 * X + d}. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-yellow-0": () => { const c = int(2, 9), k = int(2, 5), X = int(c + 1, c + 12); return { q: `I think of a number, subtract ${c}, then multiply by ${k}. I get ${k * (X - c)}. Find the number.`, a: `${X}`, parts: [N(X, "Number")] }; },
      "0-yellow-1": () => { const [A, B] = two(), k = int(2, 5), X = int(4, 14); return { q: `${A} is ${k} times as old as ${B}. Their ages add up to ${(k + 1) * X}. How old is ${A}?`, a: `${k * X}`, parts: [N(k * X, "Age")] }; },
      "0-yellow-2": () => { const n = int(5, 50); return { q: `Three consecutive numbers add up to ${3 * n + 3}. Find the largest.`, a: `${n + 2}`, parts: [N(n + 2, "Number")] }; },
      "0-yellow-3": () => { const [A, B] = two(); let C = pick(NM); while (C === A || C === B) C = pick(NM); const m = int(2, 3), d = int(2, 8), X = int(4, 15), T = (1 + 2 * m) * X - d; return { q: `${A} has £x. ${B} has ${m === 2 ? "twice" : "three times"} as much as ${A}. ${C} has £${d} less than ${B}. Together they have £${T}. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-yellow-4": () => { const X = 2 * int(3, 15), c = int(2, 12); return { q: `I think of a number, halve it and add ${c}. I get ${X / 2 + c}. Find the number.`, a: `${X}`, parts: [N(X, "Number")] }; },
      "0-red-0": () => { const ev = R() < 0.5, n = ev ? 2 * int(3, 30) : 2 * int(3, 30) + 1; return { q: `Three consecutive ${ev ? "even" : "odd"} numbers add up to ${3 * n + 6}. Find the smallest.`, a: `${n}`, parts: [N(n, "Number")] }; },
      "0-red-1": () => { const nm = pick(NM), k = int(3, 5), X = int(5, 12), y = pick([5, 10, 15]), S = (k + 1) * X + 2 * y; return { q: `Mum is ${k} times as old as ${nm}. In ${y} years' time their ages will add up to ${S}. How old is ${nm} now?`, a: `${X}`, parts: [N(X, "Age")] }; },
      "0-red-2": () => { const a = int(3, 6), X = int(3, 12), b = int(2, 10), c = (a - 1) * X - b; if (c < 1) return null; return { q: `I think of a number, multiply it by ${a} and subtract ${b}. I get the same as adding ${c} to the number. Find the number.`, a: `${X}`, parts: [N(X, "Number")] }; },
      "0-red-3": () => { const [A, B] = two(); let C = pick(NM); while (C === A || C === B) C = pick(NM); const d = int(2, 8), m = int(2, 3), X = int(3, 15), T = (2 + m) * X + (1 + m) * d; return { q: `${A} gets x sweets. ${B} gets ${d} more than ${A}. ${C} gets ${m === 2 ? "twice" : "three times"} as many as ${B}. There are ${T} sweets. How many does ${C} get?`, a: `${m * (X + d)}`, parts: [N(m * (X + d), "Sweets")] }; },
      "0-red-4": () => { const ev = R() < 0.5, n = ev ? 2 * int(2, 25) : 2 * int(2, 25) + 1; return { q: `Four consecutive ${ev ? "even" : "odd"} numbers add up to ${4 * n + 12}. Find the largest.`, a: `${n + 6}`, parts: [N(n + 6, "Number")] }; },
      "1-green-0": () => { const a = int(1, 4), b = a + int(1, 3), X = int(4, 9), p = (b - a) * X; return { q: `Use the table. Plan A costs ${p} + ${a === 1 ? "" : a}m. Plan B costs ${b}m. Solve ${p} + ${a === 1 ? "" : a}m = ${b}m.`, a: `${X}`, parts: [N(X, "m")], graph: TBL(["m", `A: ${p} + ${a === 1 ? "" : a}m`, `B: ${b}m`], [1, 2, 3].map((v) => [v, p + a * v, b * v])) }; },
      "1-green-1": () => { const [A, B] = two(), r2 = int(1, 3), r1 = r2 + int(1, 3), X = int(3, 10), s1 = int(5, 30), s2 = s1 + (r1 - r2) * X; return { q: `${A} has ${s1} stickers and gets ${r1} a day. ${B} has ${s2} stickers and gets ${r2} a day. After how many days do they have the same?`, a: `${X}`, parts: [N(X, "Days")] }; },
      "1-green-2": () => { const r = int(2, 6), qq = r + int(1, 4), X = int(2, 9), F = (qq - r) * X; return { q: `Shop A charges £${F} plus £${r} an hour. Shop B charges £${qq} an hour. After how many hours is the cost the same?`, a: `${X}`, parts: [N(X, "Hours")] }; },
      "1-green-3": () => { const k = int(2, 4), m = k + int(1, 4), X = int(2, 12), c = (m - k) * X; return { q: `${k === 2 ? "Twice" : k + " times"} a number, plus ${c}, is the same as ${m} times the number. Find the number.`, a: `${X}`, parts: [N(X, "Number")] }; },
      "1-green-4": () => { const p = int(1, 6), qq = int(p + 1, 12), X = 3 * qq - 4 * p; if (X < 1) return null; return { q: `A square has sides x + ${p}. An equilateral triangle has sides x + ${qq}. Their perimeters are equal. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-0": () => { const d = int(1, 3), b = d + int(1, 2), X = int(3, 10), a = int(2, 8), c = a + (b - d) * X; return { q: `Taxi A charges £${a} plus £${b} a mile. Taxi B charges £${c} plus £${d} a mile. What do they cost when they cost the same?`, a: `£${a + b * X}`, parts: [N(a + b * X, "Cost (£)")] }; },
      "1-yellow-1": () => { const [A, B] = two(), s = int(2, 6), tt = int(2, 6), X = int(2, 8), Bm = int(5, 30), Am = Bm + (s + tt) * X; return { q: `${A} has £${Am} and spends £${s} a week. ${B} has £${Bm} and saves £${tt} a week. After how many weeks do they have the same?`, a: `${X}`, parts: [N(X, "Weeks")] }; },
      "1-yellow-2": () => { const SH = { 3: "an equilateral triangle", 4: "a square", 5: "a regular pentagon", 6: "a regular hexagon" }, [n1, n2] = pick([[6, 4], [5, 3], [4, 3], [6, 5], [5, 4]]), p = int(1, 5), qq = int(1, 5), top = n1 * p + n2 * qq, dn = 2 * n2 - n1; if (top % dn) return null; const X = top / dn; return { q: `${SH[n1][0].toUpperCase() + SH[n1].slice(1)} has sides x + ${p}. ${SH[n2][0].toUpperCase() + SH[n2].slice(1)} has sides 2x − ${qq}. Their perimeters are equal. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-3": () => { const c = int(2, 4), a = c + int(1, 3), X = int(2, 12), b = int(1, 10), d = (a - c) * X - b; if (d < 1) return null; return { q: `${a} times a number, minus ${b}, equals ${c} times the number plus ${d}. Find the number.`, a: `${X}`, parts: [N(X, "Number")] }; },
      "1-yellow-4": () => { const s = int(5, 15), r = s + int(2, 8), X = int(6, 15), U = (r - s) * X; return { q: `Phone A costs £${r} a month. Phone B costs £${U} up front, then £${s} a month. After how many months is the total the same?`, a: `${X}`, parts: [N(X, "Months")] }; },
      "1-red-0": () => { const [A, B] = two(), j = int(2, 3), k = j + int(1, 3), X = int(2, 12), top = (k - j) * X; if (top % (j - 1)) return null; const y = top / (j - 1); if (y < 2 || y > 30) return null; return { q: `${A} is ${k} times as old as ${B}. In ${y} years ${A} will be ${j === 2 ? "twice" : "3 times"} as old as ${B}. How old is ${B} now?`, a: `${X}`, parts: [N(X, "Age")] }; },
      "1-red-1": () => { const a = int(3, 8), b = int(2, 6), X = int(5, 20), Q = int(20, 80), P = Q + (a + b) * X; return { q: `Tank A has ${P} litres and loses ${a} litres a minute. Tank B has ${Q} litres and gains ${b} litres a minute. How much is in each when they are equal?`, a: `${P - a * X} litres`, parts: [N(P - a * X, "Litres")] }; },
      "1-red-2": () => { const qq = int(1, 6), p = int(1, 6), w = int(2, 6), X = 2 * qq + p - w; if (X < 2 || 3 * X - p < 1) return null; return { q: `A rectangle is (3x − ${p}) by ${w}. A square has sides x + ${qq}. Their perimeters are equal. How long is the square's side?`, a: `${X + qq}`, parts: [N(X + qq, "Side")] }; },
      "1-red-3": () => { const nm = pick(NM), m = int(4, 7), X = int(2, 12), a = int(2, 20), b = (m - 2) * X - a; if (b < 1) return null; return { q: `${nm} thinks of a number. Doubling it and adding ${a} gives the same as multiplying it by ${m} and taking ${b}. Find the number.`, a: `${X}`, parts: [N(X, "Number")] }; },
      "1-red-4": () => { const r = int(1, 5), qq = r + int(2, 5), E = int(4, 12), F = (qq - r) * E; return { q: `Plan A costs £${F} plus £${r} a ticket. Plan B costs £${qq} a ticket. What is the smallest number of tickets for which Plan A is cheaper?`, a: `${E + 1}`, parts: [N(E + 1, "Tickets")] }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Let x be the number: multiply, then add.", look: [/multiply/] }, "0-green-1": { how: 0, t: "Times first, then take away.", look: [/take away/] }, "0-green-2": { how: 1, t: "The older person is x + the gap. Add both ages.", look: [/older/] },
    "0-green-3": { how: 2, t: "Call them n and n + 1.", look: [/consecutive/] }, "0-green-4": { how: 1, t: "The second item is x + the extra.", look: [/more than/] },
    "0-yellow-0": { how: 0, t: "Subtract first, then multiply: use a bracket.", look: [/subtract/] }, "0-yellow-1": { how: 1, t: "Call the younger x; the other is a multiple of x.", look: [/times as old/] }, "0-yellow-2": { how: 2, t: "n + (n + 1) + (n + 2); the largest is n + 2.", look: [/largest/] },
    "0-yellow-3": { how: 1, t: "Write each person's amount with x, then add them.", look: [/less than/] }, "0-yellow-4": { how: 0, t: "Half of x is x ÷ 2.", look: [/halve/] },
    "0-red-0": { how: 2, t: "Even or odd numbers go up in 2s: n, n + 2, n + 4.", look: [/consecutive/] }, "0-red-1": { how: 1, t: "Both of them get older by the same number of years.", look: [/years' time/] }, "0-red-2": { how: 0, t: "Both sides use the number: x on both sides.", look: [/the same as/] },
    "0-red-3": { how: 1, t: "Write each person's share with x, then add them.", look: [/as many as/] }, "0-red-4": { how: 2, t: "n, n + 2, n + 4, n + 6.", look: [/Four/] },
    "1-green-0": { how: 0, t: "Take the smaller m term from both sides.", look: [/Solve/] }, "1-green-1": { how: 1, t: "Write each total after d days, then set them equal.", look: [/same/] }, "1-green-2": { how: 0, t: "Write each cost after h hours, then set them equal.", look: [/same/] },
    "1-green-3": { how: 0, t: "‘Is the same as’ means =.", look: [/the same as/] }, "1-green-4": { how: 2, t: "Square: 4 sides. Triangle: 3 sides. Expand, then set equal.", look: [/perimeters/] },
    "1-yellow-0": { how: 0, t: "Find the miles first, then the cost.", look: [/cost the same/] }, "1-yellow-1": { how: 1, t: "One amount goes down, one goes up.", look: [/spends/] }, "1-yellow-2": { how: 2, t: "Count each shape's sides, expand, then set equal.", look: [/perimeters/] },
    "1-yellow-3": { how: 0, t: "Write both sides, then take the smaller x term away.", look: [/equals/] }, "1-yellow-4": { how: 0, t: "After m months: A is a multiple of m, B is up front plus a multiple of m.", look: [/up front/] },
    "1-red-0": { how: 1, t: "Add the years to both ages, then use ‘twice as old’.", look: [/In /] }, "1-red-1": { how: 1, t: "Find the minutes first, then the amount.", look: [/equal/] }, "1-red-2": { how: 2, t: "Rectangle: 2 lengths + 2 widths. Find x, then the side.", look: [/perimeters/] },
    "1-red-3": { how: 0, t: "Write both sides with x, then solve.", look: [/same as/] }, "1-red-4": { how: 0, t: "Find when they are equal; one more ticket makes A cheaper.", look: [/cheaper/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Forming and solving equations", intro: "A new question every time. Pick your level.",
  note: "Easy: a number puzzle. Medium: consecutive numbers. Hard: two plans.",
  make(level) {
    const R = SEEDB8(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const k = int(2, 7), c = int(2, 20), X = int(3, 15); return { q: `I think of a number, multiply it by ${k} and add ${c}. I get ${k * X + c}. What is my number?`, ans: X, work: `${k}x + ${c} = ${k * X + c}; x = ${X}.` }; }
    if (level === "medium") { const n = int(5, 60); return { q: `Three consecutive numbers add up to ${3 * n + 3}. What is the largest?`, ans: n + 2, work: `3n + 3 = ${3 * n + 3}, so n = ${n}; the largest is ${n + 2}.` }; }
    const d = int(1, 3), b = d + int(1, 3), X = int(3, 12), a = int(2, 10), c = a + (b - d) * X;
    return { q: `Plan A costs £${a} plus £${b} a month. Plan B costs £${c} plus £${d} a month. What do they cost when they cost the same (£)?`, ans: a + b * X, work: `${a} + ${b}m = ${c} + ${d}m, so m = ${X}; each costs £${a + b * X}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 3 and Gold 3 use these diagrams.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }, { label: "Gold 3", spec: L.tiered.gold[2][3].graph }] };

// ---------- Build it up: when two plans cost the same ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDB8(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1)), d = i(1, 3), b = d + i(1, 3), X = i(3, 12), a = i(2, 10); return { a, b, c: a + (b - d) * X, d, X }; };
  const s1 = (M) => ({ kind: "num", ans: M.b - M.d, label: `Take ${M.d}m from both sides. How many m's are left on the left?`, why: () => `${M.b} − ${M.d}`, hint: "take the smaller m term away" });
  const s2 = (M) => ({ kind: "num", ans: M.c - M.a, label: `Take ${M.a} from both sides. What number is on the right?`, why: () => `${M.c} − ${M.a}`, hint: "take the smaller number away" });
  const s3 = (M) => ({ kind: "num", ans: M.X, label: "Solve: m =", why: () => `${M.c - M.a} ÷ ${M.b - M.d}`, hint: "divide" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix();
    return { q: `Plan A costs £${M.a} plus £${M.b} a month. Plan B costs £${M.c} plus £${M.d} a month: ${M.a} + ${M.b}m = ${M.c} + ${M.d === 1 ? "" : M.d}m.`, spec: TBL(["m", `A: ${M.a} + ${M.b}m`, `B: ${M.c} + ${M.d === 1 ? "" : M.d}m`], [1, 2].map((v) => [v, M.a + M.b * v, M.c + M.d * v])), steps: steps(M) }; } });
  return { 1: { title: "two plans, one equation", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Remove the smaller m term", "New: take the smaller m term from both sides.", (M) => [s1(M)]), card("Remove the number", "New: take the number away.", (M) => [s1(M), s2(M)]), card("Solve", "New: divide to find m.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
