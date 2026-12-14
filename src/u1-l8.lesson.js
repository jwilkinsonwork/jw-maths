// U1-L8 Position-to-term rules (term-to-term rules, comparing sequences): lesson-specific interactive code
const SEEDA8 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SQA8 = (terms, o = {}) => ({ seq: { terms, diff: true, ...o } });
const ORDA8 = (n) => n + ([11, 12, 13].includes(n % 100) ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
const GENA8 = (a, f, k) => { const s = [a]; while (s.length < k) s.push(f(s[s.length - 1])); return s; };
const FIBA8 = (a, b, k) => { const s = [a, b]; while (s.length < k) s.push(s[s.length - 1] + s[s.length - 2]); return s.slice(0, k); };
const MNA8 = (v) => (v < 0 ? "−" + -v : String(v));
const RLA8 = (d, c) => (d < 0 ? `${c} − ${d === -1 ? "" : -d}n` : `${d === 1 ? "" : d}n${c > 0 ? ` + ${c}` : c < 0 ? ` − ${-c}` : ""}`);

// ---------- explorer: sequence machine ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const RULES = [["add", "add"], ["sub", "subtract"], ["mul", "multiply by"], ["fib", "add the two before"]];
  const STEPS = [
    { k: "add", t: "Make a sequence", how: "Start at 3 and add 4. Work out the 5th term before the machine shows it.", load: () => go("add", 3, 4), ask: [["v", "5th term"]] },
    { k: "mul", t: "Multiply", how: "Press 'multiply by'. Start at 3, multiply by 2. What is the 5th term? Look at the differences too.", load: () => go("add", 3, 2), ask: [["v", "5th term"]] },
    { k: "match", t: "Match a sequence", how: "Make the sequence 2, 6, 18, 54, … Choose the rule and drag the sliders.", load: () => go("add", 1, 1), tgt: [2, 6, 18, 54] },
    { k: "fib", t: "Add the two before", how: "Press 'add the two before'. Starting 1, 1, each term is the sum of the two before it. What is the 8th term?", load: () => go("add", 1, 1), ask: [["v", "8th term"]] },
    { k: "far", t: "A far term", how: "Back to start at 3, add 4. Going term by term to the 100th is slow. Use a position-to-term rule. Type the 100th term.", load: () => go("add", 3, 4), ask: [["v", "100th term"]] },
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div data-rules style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:6px"></div>
      <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;margin-bottom:6px;font-weight:800">
        <label style="display:flex;gap:6px;align-items:center;color:#2A7F8E">start <input data-s="a" type="range" min="1" max="20" step="1" style="width:140px"> <span data-sv="a"></span></label>
        <label style="display:flex;gap:6px;align-items:center;color:#C26A12"><span data-bl>amount</span> <input data-s="b" type="range" min="1" max="10" step="1" style="width:140px"> <span data-sv="b"></span></label></div>
      <div data-g style="background:#fff;border-radius:16px;padding:6px;min-height:120px"></div>
      <div data-read style="margin-top:6px;font-size:16px;line-height:1.5"></div><div data-ask style="display:none;margin-top:6px;font-size:16px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), gEl = q("[data-g]"), sa = q('[data-s="a"]'), sb = q('[data-s="b"]');
  let rule = "add", a = 3, b = 4, tgt = null, step = 0, done = false, freeMode = false, fb = "";
  function go(r, na, nb) { rule = r; a = na; b = nb; tgt = null; }
  const K = () => (freeMode ? "free" : STEPS[step].k);
  const terms = (k) => (rule === "add" ? GENA8(a, (x) => x + b, k) : rule === "sub" ? GENA8(a, (x) => x - b, k) : rule === "mul" ? GENA8(a, (x) => x * b, k) : FIBA8(a, b, k));
  function fixRange() { if (rule === "mul") { sb.min = 2; sb.max = 5; if (b < 2) b = 2; if (b > 5) b = 5; } else { sb.min = 1; sb.max = 10; } sa.value = a; sb.value = b; }
  function draw() { const kk = K(), n = rule === "mul" ? Math.max(4, terms(6).filter((v) => v < 10000).length) : 8, T = terms(n), hideFrom = !done && kk === "add" ? 5 : !done && kk === "mul" && rule === "mul" ? 5 : !done && kk === "fib" && rule === "fib" ? 8 : 99;
    const shown = T.map((v, i) => (i + 1 >= hideFrom ? "?" : v)), lab = rule === "fib" ? false : T.slice(1).map((v, i) => (i + 2 >= hideFrom ? "?" : rule === "mul" ? `×${b}` : (v - T[i] >= 0 ? "+" : "−") + Math.abs(v - T[i])));
    gEl.innerHTML = EXTRA_GRAPHS.seq({ terms: shown, diff: lab, pos: true, aspect: 3.2 }, 210); const s = gEl.querySelector("svg"); if (s) { s.style.width = "100%"; s.style.height = "auto"; }
    q("[data-rules]").innerHTML = `<b>Rule:</b> ` + RULES.map(([r, l]) => `<button type="button" data-r="${r}" style="${r === rule ? "background:#23264A;color:#fff;border-color:#23264A" : ""}">${l}</button>`).join(" ");
    host.querySelectorAll("[data-r]").forEach((x) => (x.onclick = () => { rule = x.dataset.r; fixRange(); check(); render(); }));
    q("[data-bl]").textContent = rule === "fib" ? "2nd term" : rule === "mul" ? "multiplier" : "amount"; q('[data-sv="a"]').textContent = a; q('[data-sv="b"]').textContent = b; }
  function read() { const kk = K(), T = terms(8), D = T.slice(1).map((v, i) => v - T[i]), lin = D.every((x) => x === D[0]);
    const typ = rule === "fib" ? "Fibonacci-like: each term is the sum of the two before" : rule === "mul" ? `multiplying: the differences (${D.slice(0, 3).join(", ")}, …) grow, so it is non-linear` : `linear: the difference is always ${MNA8(D[0])}`;
    let s = `Term-to-term rule: <b>start at ${a}, ${rule === "fib" ? `then ${b}, then add the two before` : `${{ add: "add", sub: "subtract", mul: "multiply by" }[rule]} ${b}`}</b><br>Type: <b>${typ}</b>`;
    if (lin && rule !== "fib" && (freeMode || (kk === "far" && done))) s += `<br><span style="color:#3E7BFA">Position-to-term rule: <b>${RLA8(D[0], a - D[0])}</b> · 100th term: ${MNA8(D[0] * 100 + a - D[0])}</span>`;
    if (tgt) s += `<br>Target: <b>${tgt.join(", ")}, …</b>${tgt.every((v, i) => v === T[i]) ? ' <b style="color:#0F6E5C">✓ match</b>' : ""}`;
    q("[data-read]").innerHTML = s; }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Try every rule. Which ones make linear sequences? Can a 'multiply' sequence ever have a position-to-term rule like dn + c? Which rule grows fastest?" : STEPS[step].how;
    const ask = q("[data-ask]"), want = !freeMode && !done && STEPS[step].ask && ready();
    if (want) { if (ask.dataset.k !== K()) { ask.dataset.k = K(); ask.style.display = ""; ask.innerHTML = STEPS[step].ask.map(([k, l]) => `${l} <input data-a="${k}" type="number" style="width:5em">`).join(" ") + ` <button type="button" data-b="chk">Check</button>`;
      ask.querySelector('[data-b="chk"]').onclick = chk; ask.querySelectorAll("input").forEach((i) => (i.onkeydown = (e) => { if (e.key === "Enter") chk(); })); } }
    else { ask.style.display = "none"; ask.dataset.k = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  function ready() { const kk = K(); if (kk === "add" || kk === "far") return rule === "add" && a === 3 && b === 4; if (kk === "mul") return rule === "mul" && a === 3 && b === 2; if (kk === "fib") return rule === "fib" && a === 1 && b === 1; return false; }
  function check() { if (done || freeMode) return; const kk = K();
    if (kk === "match") { const T = terms(4); if (tgt.every((v, i) => v === T[i])) { done = true; fb = "✓ Start at 2, <b>multiply by 3</b>. The differences 4, 12, 36 keep growing: a multiplying sequence is non-linear."; } else fb = rule !== "mul" ? "The differences 4, 12, 36 aren't the same, so it isn't 'add'. Try 'multiply by'." : a !== 2 ? "Start at 2." : "What do you multiply 2 by to get 6?"; return; }
    fb = { add: "Set the rule to add, start 3, amount 4.", far: "Set the rule to add, start 3, amount 4.", mul: "Press 'multiply by', start 3, multiplier 2.", fib: "Press 'add the two before', start 1, 2nd term 1." }[kk]; if (ready()) fb = { add: "3, 7, 11, 15, then?", mul: "3, 6, 12, 24, then?", fib: "1, 1, 2, 3, 5, 8, 13, then?", far: "The position-to-term rule is 4n − 1." }[kk]; }
  function chk() { const v = (n) => parseFloat((q(`[data-a="${n}"]`) || {}).value), kk = K();
    if (kk === "add") { if (v("v") === 19) { done = true; fb = "✓ <b>19</b>: 3, 7, 11, 15, 19. Starting number + rule makes the whole sequence."; } else fb = v("v") === 23 ? "That's the 6th term." : "Add 4 to 15."; }
    if (kk === "mul") { if (v("v") === 48) { done = true; fb = "✓ <b>48</b>: 3, 6, 12, 24, 48. The differences 3, 6, 12, 24 double too: <b>non-linear</b>."; } else fb = v("v") === 11 ? "Multiply by 2, don't add 2." : "Double 24."; }
    if (kk === "fib") { if (v("v") === 21) { done = true; fb = "✓ <b>21</b> = 8 + 13. Each term needs the two before it."; } else fb = "Add the 6th and 7th terms."; }
    if (kk === "far") { if (v("v") === 399) { done = true; fb = "✓ <b>4 × 100 − 1 = 399</b>. The position-to-term rule jumps straight there; the term-to-term rule would take 99 steps."; } else fb = v("v") === 403 ? "4n + 3 starts at 7. This one starts at 3: 4n − 1." : "+4 each time: 4n. The zero term is 3 − 4 = −1."; }
    render(); }
  function render() { draw(); read(); panel(); }
  [sa, sb].forEach((el) => el.addEventListener("input", () => { if (el === sa) a = +sa.value; else b = +sb.value; check(); render(); }));
  const load = () => { const S0 = STEPS[step]; S0.load(); tgt = S0.tgt || null; done = false; fb = ""; fixRange(); check(); };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((x) => (x.onclick = () => { const k = x.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; tgt = null; fb = ""; } else load(); }
    if (k === "free") { freeMode = true; tgt = null; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  "term-to-term rule": (t) => { const n = 1 + (Math.floor(t / 0.8) % 5), T = [3, 7, 11, 15, 19].slice(0, n); return { spec: SQA8(T.concat(n < 5 ? ["…"] : []), { diff: T.slice(1).map(() => "+4").concat(n < 5 ? [""] : []) }), cap: n > 1 ? `${T[n - 2]} + 4 = ${T[n - 1]}` : "start at 3" }; },
  "position-to-term rule": (t) => { const k = Math.floor(t / 1) % 4; return { spec: SQA8([3, 7, 11, 15], { pos: true, diff: false, hl: k }), cap: `position ${k + 1}: 4 × ${k + 1} − 1 = ${4 * (k + 1) - 1}` }; },
  sequence: (t) => { const ph = Math.floor(t / 1.6) % 3, S0 = [[3, 7, 11, 15], [2, 6, 18, 54], [1, 1, 2, 3, 5]][ph]; return { spec: SQA8(S0, { diff: ph === 2 ? false : true }), cap: ["add 4", "multiply by 3", "add the two before"][ph] }; },
  term: (t) => { const k = Math.floor(t / 0.8) % 5; return { spec: SQA8([1, 1, 2, 3, 5], { diff: false, hl: k }), cap: `term ${k + 1}: ${[1, 1, 2, 3, 5][k]}` }; },
  "non-linear": (t) => { const k = Math.floor(t / 0.9) % 3, s = [3, 6, 12, 24]; return { spec: SQA8(s, { hl: k + 1 }), cap: `difference ${s[k + 1] - s[k]}: it keeps changing` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  t2t: (t) => { const n = 1 + (Math.floor(t / 0.9) % 4), T = [3, 6, 12, 24].slice(0, n); return { spec: SQA8(T, { diff: T.slice(1).map(() => "×2") }), step: `term ${n}`, cap: n > 1 ? `${T[n - 2]} × 2 = ${T[n - 1]}` : "start at 3" }; },
  types: (t) => { const ph = Math.floor(t / 1.8) % 3, S0 = [[3, 7, 11, 15], [2, 6, 18, 54], [1, 1, 2, 3, 5]][ph]; return { spec: SQA8(S0, { diff: ph === 0 ? true : ph === 1 ? ["×3", "×3", "×3"] : false }), step: ["linear", "multiplying", "Fibonacci-like"][ph], cap: ["+4 each time", "× 3 each time", "add the two before"][ph] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDA8(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label }), YN = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label });
    const G = {
      "0-green-0": () => { const a = int(2, 15), d = int(2, 9); return { q: "Use the diagram. What is the term-to-term rule? Add □.", a: `${d}`, parts: [N(d, "Add")], graph: SQA8(GENA8(a, (x) => x + d, 4), { diff: ["?", "?", "?"] }) }; },
      "0-green-1": () => { const a = int(2, 15), d = int(2, 9), s = GENA8(a, (x) => x + d, 6); return { q: "Use the diagram. What are the next two terms?", a: `${s[4]}, ${s[5]}`, parts: [N(s[4], "5th"), N(s[5], "6th")], graph: SQA8(s.slice(0, 4)) }; },
      "0-green-2": () => { const a = int(2, 15), d = int(2, 9), s = GENA8(a, (x) => x + d, 8); return { q: "Use the diagram. If the rule stays the same, what is the 8th term?", a: `${s[7]}`, parts: [N(s[7], "8th term")], graph: SQA8(s.slice(0, 4)) }; },
      "0-yellow-0": () => { const a = int(2, 12), m = int(2, 4), s = GENA8(a, (x) => x * m, 4); return { q: `Start at ${a} and multiply by ${m}. What are the 2nd, 3rd and 4th terms?`, a: s.slice(1).join(", "), parts: [N(s[1], "2nd"), N(s[2], "3rd"), N(s[3], "4th")] }; },
      "0-yellow-1": () => { const d = int(6, 20), a = int(40, 120); if (a % d === 0) return null; const k = Math.floor(a / d) + 2, v = a - (k - 1) * d; return { q: `Start at ${a} and subtract ${d}. Which term is the first negative one, and what is it?`, a: `The ${ORDA8(k)}: ${MNA8(v)}`, parts: [N(k, "Term"), N(v, "Value")] }; },
      "0-yellow-2": () => { const a = int(2, 9), m = int(2, 3), c = pick([-2, -1, 1, 2, 3]), f = (x) => m * x + c, s = GENA8(a, f, 4); return { q: `Start at ${a}. The rule is multiply by ${m}, then ${c > 0 ? "add " + c : "subtract " + -c}. Write the next three terms.`, a: s.slice(1).map(MNA8).join(", "), parts: [N(s[1], "2nd"), N(s[2], "3rd"), N(s[3], "4th")] }; },
      "0-red-0": () => { const a = int(2, 7), m = int(2, 4), L = pick([500, 1000, 2000]), s = GENA8(a, (x) => x * m, 20), k = s.findIndex((x) => x > L); return { q: `Start at ${a} and multiply by ${m}. Which term is the first one above ${L}, and what is it?`, a: `The ${ORDA8(k + 1)}: ${s[k]}`, parts: [N(k + 1, "Term"), N(s[k], "Value")] }; },
      "0-red-1": () => { const a = int(2, 12), m = int(2, 3), k = int(3, 4), X = a * m ** (k - 1); return { q: `The ${ORDA8(k)} term of a 'multiply by ${m}' sequence is ${X}. What is the starting number?`, a: `${a}`, parts: [N(a, "Starting number")] }; },
      "0-red-2": () => { const p = int(5, 20), A = GENA8(1, (x) => x + p, 30), B = GENA8(1, (x) => 2 * x, 30), k = B.findIndex((x, i) => i > 0 && x > A[i]); return { q: `Two sequences start at 1. A adds ${p} each time. B doubles each time. Which term is the first where B is bigger than A?`, a: `The ${ORDA8(k + 1)} (${B[k]} and ${A[k]})`, parts: [N(k + 1, "Term")] }; },
      "1-green-0": () => { const a = int(1, 5), b = int(1, 6), s = FIBA8(a, b, 7); return { q: "Use the diagram. Each term is the sum of the two before it. What is the next term?", a: `${s[6]}`, parts: [N(s[6], "Next term")], graph: SQA8(s.slice(0, 6), { diff: false }) }; },
      "1-green-1": () => { const a = int(1, 5), b = int(1, 6), s = FIBA8(a, b, 9); return { q: "Use the diagram. Each term is the sum of the two before it. What are the 8th and 9th terms?", a: `${s[7]}, ${s[8]}`, parts: [N(s[7], "8th"), N(s[8], "9th")], graph: SQA8(s.slice(0, 6), { diff: false }) }; },
      "1-green-2": () => { const yes = R() < 0.4, s = yes ? GENA8(int(1, 9), ((d) => (x) => x + d)(int(2, 6)), 6) : R() < 0.5 ? FIBA8(int(1, 4), int(1, 5), 6) : GENA8(int(1, 4), (x) => 2 * x, 6); return { q: "Use the diagram. Is this sequence linear?", a: yes ? "Yes" : "No", parts: [YN(yes, "Linear?")], graph: SQA8(s, { diff: false }) }; },
      "1-yellow-0": () => { const a = int(2, 9), m = int(2, 5); return { q: `Find the term-to-term rule for ${GENA8(a, (x) => x * m, 4).join(", ")}, …: multiply by □.`, a: `${m}`, parts: [N(m, "Multiply by")] }; },
      "1-yellow-1": () => { const a = int(1, 6), b = int(2, 8), s = FIBA8(a, b, 7); return { q: `Each term of ${s.slice(0, 5).join(", ")}, … is the sum of the two before. Write the next two terms.`, a: `${s[5]}, ${s[6]}`, parts: [N(s[5], "6th"), N(s[6], "7th")] }; },
      "1-yellow-2": () => { const d = int(2, 9), c = int(1, 15), k = pick([30, 40, 50, 100]); return { q: `Use a position-to-term rule to find the ${ORDA8(k)} term of ${[1, 2, 3, 4].map((n) => d * n + c).join(", ")}, …`, a: `${RLA8(d, c)}: ${d * k + c}`, parts: [N(d * k + c, `${ORDA8(k)} term`)] }; },
      "1-red-0": () => { const k = int(8, 25), e = pick([0, 0, 1]); return { q: `${[1, 2, 3, 4, 5].map((n) => n * (n + e)).join(", ")}, … has no single 'add' rule. Use the position-to-term rule n × ${e ? "(n + 1)" : "n"} to find term ${k}.`, a: `${k * (k + e)}`, parts: [N(k * (k + e), `Term ${k}`)] }; },
      "1-red-1": () => { const a = int(1, 9), x = int(2, 12), X = a + 2 * x; return { q: `A Fibonacci-like sequence goes ${a}, □, □, ${X}. Each term is the sum of the two before. Find the missing terms.`, a: `${x}, ${a + x}`, parts: [N(x, "2nd"), N(a + x, "3rd")] }; },
      "1-red-2": () => { const m = int(2, 3), p = int(10, 40), A = GENA8(1, (v) => v * m, 30), k = A.findIndex((v, i) => v > p * (i + 1)); return { q: `Sequence A starts at 1 and multiplies by ${m}. Sequence B is ${p}n. Which term is the first where A is bigger?`, a: `The ${ORDA8(k + 1)} (${A[k]} and ${p * (k + 1)})`, parts: [N(k + 1, "Term")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Subtract a term from the next.", look: [/rule/] }, "0-green-1": { how: 0, t: "Keep applying the rule.", look: [/next/] }, "0-green-2": { how: 0, t: "Keep applying the rule up to the 8th term.", look: [/8th/] },
    "0-yellow-0": { how: 1, t: "Multiply each term to get the next.", look: [/multiply/] }, "0-yellow-1": { how: 0, t: "Keep subtracting until you go below zero. Count the terms.", look: [/negative/] }, "0-yellow-2": { how: 2, t: "Do the two steps in order, every time.", look: [/rule/] },
    "0-red-0": { how: 1, t: "Keep multiplying and count the terms.", look: [/above/] }, "0-red-1": { how: 1, t: "Undo: divide back to the start.", look: [/starting/] }, "0-red-2": { how: 1, t: "Write both lists side by side.", look: [/bigger/] },
    "1-green-0": { how: 1, t: "Add the last two terms.", look: [/sum/] }, "1-green-1": { how: 1, t: "Keep adding the last two terms.", look: [/8th/] }, "1-green-2": { how: 0, t: "Are the differences all the same?", look: [/linear/] },
    "1-yellow-0": { how: 0, t: "Divide a term by the one before.", look: [/rule/] }, "1-yellow-1": { how: 1, t: "Add the last two terms, twice.", look: [/sum/] }, "1-yellow-2": { how: 2, t: "Difference × n, plus the zero term.", look: [/position-to-term/] },
    "1-red-0": { how: 2, t: "Put the term number into the rule.", look: [/rule/] }, "1-red-1": { how: 1, t: "Call the 2nd term x: the 4th term is the 1st + 2x.", look: [/Fibonacci/] }, "1-red-2": { how: 2, t: "Write both lists side by side.", look: [/bigger/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Term-to-term rules", intro: "A new question every time. Pick your level.",
  note: "Easy: a term from a rule. Medium: add the two before. Hard: back to the start.",
  make(level) {
    const R = SEEDA8(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const a = int(2, 9), m = int(2, 3), k = int(4, 6), v = a * m ** (k - 1); return { q: `Start at ${a} and multiply by ${m}. What is the ${ORDA8(k)} term?`, ans: v, work: GENA8(a, (x) => x * m, k).join(", ") + "." }; }
    if (level === "medium") { const s = FIBA8(int(1, 6), int(1, 9), 8); return { q: `Each term is the sum of the two before: ${s.slice(0, 6).join(", ")}, … What is the 8th term?`, ans: s[7], work: `${s[4]} + ${s[5]} = ${s[6]}; ${s[5]} + ${s[6]} = ${s[7]}.` }; }
    const a = int(2, 9), m = int(2, 3), c = int(1, 5), s = GENA8(a, (x) => m * x + c, 3); return { q: `The rule is multiply by ${m}, then add ${c}. The 3rd term is ${s[2]}. What is the starting number?`, ans: a, work: `Undo: (${s[2]} − ${c}) ÷ ${m} = ${s[1]}; (${s[1]} − ${c}) ÷ ${m} = ${a}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1 uses this diagram.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }] };

// ---------- Build it up: a two-step rule ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDA8(Math.floor(Math.random() * 1e9)); return { a: 2 + Math.floor(R() * 8), m: 2 + Math.floor(R() * 2), c: 1 + Math.floor(R() * 5) }; };
  const s1 = (M) => ({ kind: "num", ans: M.a * M.m, label: "First step on the starting number", why: () => `${M.a} × ${M.m}`, hint: "multiply first" });
  const s2 = (M) => ({ kind: "num", ans: M.a * M.m + M.c, label: "The 2nd term", why: () => `${M.a * M.m} + ${M.c}`, hint: "then the second step" });
  const s3 = (M) => ({ kind: "num", ans: (M.a * M.m + M.c) * M.m + M.c, label: "The 3rd term", why: () => `${M.a * M.m + M.c} × ${M.m} + ${M.c}`, hint: "both steps again, on the 2nd term" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Start at ${M.a}. The rule is multiply by ${M.m}, then add ${M.c}. Find the 3rd term.`, spec: SQA8([M.a, "?", "?"], { diff: [`×${M.m}, +${M.c}`, `×${M.m}, +${M.c}`] }), steps: steps(M) }; } });
  return { 0: { title: "a two-step rule", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Step one", "New: the first step.", (M) => [s1(M)]), card("The 2nd term", "New: the second step.", (M) => [s1(M), s2(M)]), card("The 3rd term", "New: both steps again.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
