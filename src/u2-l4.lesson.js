// U2-L4 Bar modelling: lesson-specific interactive code
const SEEDB4 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const MNB4 = (v) => (v < 0 ? "−" + -v : String(v));
const EXB4 = (a, b, v = "x") => { const t = a === 0 ? "" : a === 1 ? v : MNB4(a) + v; if (!b) return t || "0"; if (!t) return MNB4(b); return `${t} ${b > 0 ? "+" : "−"} ${Math.abs(b)}`; };
// rows: [[name, parts]] where a part is "x", a positive number (extra) or a negative number (shorter by that)
const BARS4 = (rows, total) => BMOD(rows.map(([n, ps]) => { const neg = ps.find((p) => p !== "x" && p < 0), xs = ps.filter((p) => p === "x").length, pos = ps.filter((p) => p !== "x" && p > 0);
  const segs = [...Array(neg ? xs - 1 : xs)].map(() => ({ w: 10, t: "x", c: "accent1" }));
  if (neg) segs.push({ w: 6, t: `x − ${-neg}`, c: "accent1" }, { w: 4, t: String(-neg), c: "none" });
  pos.forEach((p) => segs.push({ w: 4, t: String(p), c: "accent4" }));
  return [n, segs]; }), total ? { brace: String(total) } : {});
const NAMES4 = ["Ali", "Ben", "Cat", "Dan", "Eve", "Fin", "Gus", "Hal", "Ivy", "Jo", "Kai", "Lou", "Max", "Nia", "Oli", "Pat", "Rae", "Sam", "Tia", "Uma", "Vic", "Wes", "Zac"];

// ---------- explorer: bar model builder ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const STEPS = [
    { t: "More than", story: "Ben has 5 more sweets than Ali. Together they have 37.", names: ["Ali", "Ben"], target: [[1, 0], [1, 5]], T: 37, ask: 0, askQ: "How many does Ali have?" },
    { t: "Times as many", story: "Eve has 3 times as many marbles as Finn. Together they have 48.", names: ["Finn", "Eve"], target: [[1, 0], [3, 0]], T: 48, ask: 1, askQ: "How many does Eve have?" },
    { t: "Less than", story: "Ian is 6 years younger than Jo. Their ages add up to 40.", names: ["Jo", "Ian"], target: [[1, 0], [1, -6]], T: 40, ask: 1, askQ: "How old is Ian?" },
    { t: "Three people", story: "Dan, Eva and Fin share £65. Eva gets £5 more than Dan. Fin gets twice as much as Dan.", names: ["Dan", "Eva", "Fin"], target: [[1, 0], [1, 5], [2, 0]], T: 65, ask: 2, askQ: "How much does Fin get?" },
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div data-story style="font-size:24px;font-weight:800;line-height:1.35;margin-bottom:8px"></div>
      <div data-g style="background:#fff;border-radius:16px;padding:8px;min-height:180px"></div>
      <div data-rows style="display:grid;gap:6px;margin-top:8px"></div>
      <div data-solve style="margin-top:10px;font-size:22px;font-weight:800"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:17px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="new">New story</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, P = null, rows = [], phase = "build", fb = "", done = false, X = 0;
  const parts = (r) => [...Array(r[0]).fill("x"), ...(r[1] ? [r[1]] : [])];
  function load(p) { P = p; rows = p.names.map(() => [0, 0]); phase = "build"; fb = ""; done = false; X = (p.T - p.target.reduce((a, r) => a + r[1], 0)) / p.target.reduce((a, r) => a + r[0], 0); }
  const K = () => P.target.reduce((a, r) => a + r[0], 0), C = () => P.target.reduce((a, r) => a + r[1], 0);
  const ansOf = () => P.target[P.ask][0] * X + P.target[P.ask][1];
  function render() {
    q("[data-story]").textContent = P.story;
    q("[data-g]").innerHTML = rows.some((r) => r[0] || r[1]) ? EXTRA_GRAPHS.bmod(BARS4(P.names.map((n, i) => [n, parts(rows[i])]), phase === "build" ? "" : P.T).bmod, 300).replace("<svg ", '<svg style="width:100%;height:auto;max-height:300px" ') : `<div style="font-size:18px;color:#6B7280;padding:40px 10px;text-align:center">Build each bar with the buttons below. Use x for the unknown amount.</div>`;
    const rEl = q("[data-rows]");
    rEl.innerHTML = phase !== "build" ? "" : P.names.map((n, i) => `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-weight:800;font-size:18px"><span style="min-width:3.5em">${n}</span>
      <button type="button" data-r="${i}" data-a="x">+ x</button><input data-r="${i}" data-a="n" type="number" value="${Math.abs(P.target[i][1]) || 5}" style="width:70px;font-size:18px;padding:3px 6px"><button type="button" data-r="${i}" data-a="add">+ number</button><button type="button" data-r="${i}" data-a="sub">− number (shorter)</button><button type="button" data-r="${i}" data-a="clr">Clear</button>
      <span style="color:#2A7F8E;font-size:20px">${tex(EXB4(rows[i][0], rows[i][1]) === "0" ? "" : EXB4(rows[i][0], rows[i][1]))}</span></div>`).join("") + `<div><button type="button" data-a="chk">Check my bars</button></div>`;
    rEl.querySelectorAll("button[data-a]").forEach((b0) => (b0.onclick = () => act(b0.dataset.a, +b0.dataset.r)));
    const sEl = q("[data-solve]");
    if (phase === "build") sEl.innerHTML = "";
    else sEl.innerHTML = `<div>Equation: ${tex(`${EXB4(K(), C())} = ${P.T}`)}</div>` +
      `<div style="margin-top:6px">x = <input data-v="x" type="number" style="width:90px;font-size:20px;padding:3px 6px" ${phase !== "solve" ? `value="${X}" disabled` : ""}> <button type="button" data-a="cx" ${phase !== "solve" ? "disabled" : ""}>Check x</button></div>` +
      (phase === "solve" ? "" : `<div style="margin-top:6px">${P.askQ} <input data-v="ans" type="number" style="width:90px;font-size:20px;padding:3px 6px" ${done ? `value="${ansOf()}" disabled` : ""}> <button type="button" data-a="ca" ${done ? "disabled" : ""}>Check answer</button></div>`);
    sEl.querySelectorAll("button[data-a]").forEach((b0) => (b0.onclick = () => act(b0.dataset.a)));
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${P.t}`;
    q("[data-how]").textContent = phase === "build" ? "Build a bar for each person. The smallest amount is one x." : phase === "solve" ? "The bars and the total give the equation. Solve it." : "x is one bar. Now answer the question.";
    q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : "";
    q('[data-b="new"]').style.display = freeMode ? "" : "none"; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  function act(a, i) {
    if (a === "x") rows[i][0] = Math.min(rows[i][0] + 1, 6);
    if (a === "add" || a === "sub") { const n = Math.abs(Math.round(+host.querySelector(`input[data-r="${i}"]`).value)) || 0; rows[i][1] = a === "add" ? n : -n; }
    if (a === "clr") rows[i] = [0, 0];
    if (a === "chk") { const bad = P.names.map((n, j) => (rows[j][0] !== P.target[j][0] || rows[j][1] !== P.target[j][1] ? j : -1)).filter((j) => j >= 0);
      if (!bad.length) { phase = "solve"; fb = "✓ The bars match the story. Together they make the total."; }
      else { const j = bad[0], r = rows[j], t = P.target[j];
        fb = r[0] !== t[0] ? (t[0] > 1 ? `${P.names[j]}: '${t[0] === 2 ? "twice" : t[0] + " times"} as much' means ${t[0]} equal x bars.` : `${P.names[j]} needs exactly one x bar.`) : t[1] < 0 ? `${P.names[j]} has ${-t[1]} less: make the bar shorter by ${-t[1]}.` : t[1] > 0 ? `${P.names[j]} has ${t[1]} more: add a ${t[1]} block.` : `${P.names[j]} has no extra number block.`; } }
    if (a === "cx") { const v = +q('[data-v="x"]').value; if (v === X) { phase = "answer"; fb = `✓ x = ${X}: one bar is worth ${X}.`; } else fb = `Not quite. Take ${C() >= 0 ? C() : "away the gap"} from ${P.T} first, then share between the ${K()} x bars.`.replace("Take away the gap from", `Add ${-C()} to`); }
    if (a === "ca") { const v = +q('[data-v="ans"]').value, A = ansOf(); if (v === A) { done = true; fb = `✓ ${A}. ` + (P.ask === 0 ? "Here x itself was the answer." : `x was ${X}, but the question asked about ${P.names[P.ask]}.`); } else fb = v === X ? `That is x, one bar. The question asks about ${P.names[P.ask]}'s bar.` : "Not quite. Use x to work out that person's bar."; }
    render(); }
  const rnd = () => { const R = Math.random, pick = (a) => a[Math.floor(R() * a.length)], [A, B] = [...NAMES4].sort(() => R() - 0.5), x = 3 + Math.floor(R() * 15), kind = pick(["more", "times", "less", "mix"]);
    if (kind === "more") { const c = 2 + Math.floor(R() * 12); return { t: "", story: `${B} has ${c} more than ${A}. Together they have ${2 * x + c}.`, names: [A, B], target: [[1, 0], [1, c]], T: 2 * x + c, ask: 1, askQ: `How many does ${B} have?` }; }
    if (kind === "times") { const k = 2 + Math.floor(R() * 4); return { t: "", story: `${B} has ${k} times as many as ${A}. Together they have ${(k + 1) * x}.`, names: [A, B], target: [[1, 0], [k, 0]], T: (k + 1) * x, ask: 1, askQ: `How many does ${B} have?` }; }
    if (kind === "less") { const c = 2 + Math.floor(R() * Math.min(x - 1, 9)); return { t: "", story: `${B} has ${c} fewer than ${A}. Together they have ${2 * x - c}.`, names: [A, B], target: [[1, 0], [1, -c]], T: 2 * x - c, ask: 1, askQ: `How many does ${B} have?` }; }
    const c = 1 + Math.floor(R() * 8); return { t: "", story: `${B} has ${c} more than twice as many as ${A}. Together they have ${3 * x + c}.`, names: [A, B], target: [[1, 0], [2, c]], T: 3 * x + c, ask: 1, askQ: `How many does ${B} have?` }; };
  host.querySelectorAll("[data-b]").forEach((el) => (el.onclick = () => { const k = el.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; load(rnd()); } else load(STEPS[step]); }
    if (k === "free") { freeMode = true; load(rnd()); }
    if (k === "new") load(rnd());
    if (k === "guide") { freeMode = false; step = 0; load(STEPS[0]); }
    render(); }));
  load(STEPS[0]); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  "bar model": (t) => { const k = Math.floor(t / 1) % 3, R = [["Ali", ["x"]], ["Ben", ["x", 5]]]; return { spec: BARS4(k === 0 ? R.slice(0, 1) : R, k === 2 ? 37 : ""), cap: ["Ali: x", "Ben: 5 more than Ali", "together: 37"][k] }; },
  unknown: (t) => { const k = Math.floor(t / 1) % 3, st = ["Ali has ? sweets", "call it x", "x = 16"]; return { spec: TBL(["the unknown"], st.slice(0, k + 1).map((s) => [s]), { hl: [k] }), cap: ["not known yet", "a letter for it", "found it"][k] }; },
  equation: (t) => { const k = Math.floor(t / 1.1) % 3, st = ["together: x + x + 5 = 37", "2x + 5 = 37"]; return { spec: k < 2 ? BARS4([["Ali", ["x"]], ["Ben", ["x", 5]]], k ? 37 : "") : TBL(["equation"], [["2x + 5 = 37"]]), cap: k === 0 ? "the bars: x and x + 5" : st[k - 1] }; },
  solution: (t) => { const k = Math.floor(t / 1) % 3, st = ["2x + 5 = 37", "2x = 32", "x = 16"]; return { spec: TBL(["solving"], st.slice(0, k + 1).map((s) => [s]), { hl: [k] }), cap: k === 2 ? "the solution: x = 16" : "keep balancing" }; },
  coefficient: (t) => { const k = 1 + (Math.floor(t / 0.9) % 4); return { spec: BARS4([["", Array(k).fill("x")]]), cap: `${k === 1 ? "x" : k + "x"}: the coefficient is ${k}` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  draw: (t) => { const k = Math.floor(t / 1.2) % 4, R = [["Finn", ["x"]], ["Eve", ["x", "x", "x"]]]; return { spec: BARS4(k === 0 ? R.slice(0, 1) : R, k >= 2 ? 48 : ""), step: ["Finn: x", "Eve: 3 times as many", "together: 48", "x + 3x = 48"][k], cap: "draw the bars, read the equation" }; },
  solve: (t) => { const k = Math.floor(t / 1.3) % 4; return { spec: BARS4([["Amy", ["x"]], ["Zac", ["x", "x", 5]]], 38), step: ["3x + 5 = 38", "3x = 33", "x = 11", "Zac: 2 × 11 + 5 = 27"][k], cap: "find x, then answer the question" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDB4(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label });
    const two = () => { const a = pick(NAMES4); let b = pick(NAMES4); while (b === a) b = pick(NAMES4); return [a, b]; };
    const three = () => { const s = [...NAMES4].sort(() => R() - 0.5); return s.slice(0, 3); };
    const TW = (k) => (k === 2 ? "twice as many" : `${k} times as many`);
    const G = {
      "0-green-0": () => { const X = int(3, 15), c = int(2, 9), T = 2 * X + c; return { q: `Use the diagram. A has x and B has x + ${c}. Together they have ${T}. Complete: 2x + □ = ${T}.`, a: `${c}`, parts: [N(c, "□")], graph: BARS4([["A", ["x"]], ["B", ["x", c]]], T) }; },
      "0-green-1": () => { const X = int(3, 20), c = int(2, 12); return { q: `Solve 2x + ${c} = ${2 * X + c}.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-green-2": () => { const [a, b] = two(), c = int(2, 15); return { q: `${a} has x sweets. ${b} has ${c} more than ${a}. ${b} has x + □.`, a: `${c}`, parts: [N(c, "□")] }; },
      "0-green-3": () => { const [a, b] = two(), k = int(2, 6); return { q: `${a} has x pens. ${b} has ${k} times as many. How many x bars are in ${b}'s bar model?`, a: `${k}`, parts: [N(k, "x bars")] }; },
      "0-green-4": () => { const k = int(2, 7); return { q: `Together: x + ${k}x ≡ □x.`, a: `${k + 1}`, parts: [N(k + 1, "□")] }; },
      "0-yellow-0": () => { const [a, b] = two(), X = int(5, 30), c = int(2, 15); return { q: `${a} has ${c} more marbles than ${b}. Together they have ${2 * X + c}. How many does ${b} have?`, a: `${X}`, parts: [N(X, b)] }; },
      "0-yellow-1": () => { const [a, b] = two(), X = int(3, 15), k = int(3, 6); return { q: `${a} has ${k} times as many cards as ${b}. Together they have ${(k + 1) * X}. How many does ${b} have?`, a: `${X}`, parts: [N(X, b)] }; },
      "0-yellow-2": () => { const [a, b] = two(), X = int(12, 40), c = int(2, 9); return { q: `${a} is ${c} years younger than ${b}. Their ages add up to ${2 * X - c}. How old is ${b}?`, a: `${X}`, parts: [N(X, b)] }; },
      "0-yellow-3": () => { const [a, b] = two(), X = int(4, 25); return { q: `${a} has twice as many books as ${b}. Together they have ${3 * X}. How many does ${b} have?`, a: `${X}`, parts: [N(X, b)] }; },
      "0-yellow-4": () => { const [a, b] = two(), X = int(3, 15), c = int(1, 9), k = int(2, 3); return { q: `${a} has ${c} more than ${k === 2 ? "twice" : "three times"} as many as ${b}. Together they have ${(k + 1) * X + c}. How many does ${b} have?`, a: `${X}`, parts: [N(X, b)] }; },
      "0-red-0": () => { const [a, b, c] = three(), X = int(5, 25), p = int(1, 6), r = int(1, 9); return { q: `${a}, ${b} and ${c} share ${3 * X + p + r} sweets. ${b} has ${p} more than ${a} and ${c} has ${r} more than ${a}. How many does ${a} have?`, a: `${X}`, parts: [N(X, a)] }; },
      "0-red-1": () => { const k = int(2, 5), X = int(4, 20); return { q: `A ${(k + 1) * X} cm ribbon is cut into two pieces. One piece is ${k} times as long as the other. How long is the longer piece?`, a: `${k * X} cm`, parts: [N(k * X, "Longer piece (cm)")] }; },
      "0-red-2": () => { const [a, b, c] = three(), X = int(5, 30), p = int(2, 15); return { q: `${a} has £${p} more than ${b}. ${c} has twice as much as ${b}. Together they have £${4 * X + p}. How much does ${b} have?`, a: `£${X}`, parts: [N(X, `${b} (£)`)] }; },
      "0-red-3": () => { const [a, b] = two(), k = int(2, 5), X = int(3, 14); return { q: `${a} is ${k} times as old as ${b}. ${a} is ${(k - 1) * X} years older than ${b}. How old is ${b}?`, a: `${X}`, parts: [N(X, b)] }; },
      "0-red-4": () => { const s = int(10, 40), d = int(2, 20), L = s + d; return { q: `Two numbers add up to ${2 * s + d}. Their difference is ${d}. What is the larger number?`, a: `${L}`, parts: [N(L, "Larger")] }; },
      "1-green-0": () => { const [a, b] = two(), k = int(2, 4), X = int(3, 15); return { q: `Use the diagram. ${a} has x and ${b} has ${k}x. Together they have ${(k + 1) * X}. Solve ${k + 1}x = ${(k + 1) * X}.`, a: `${X}`, parts: [N(X, "x")], graph: BARS4([[a, ["x"]], [b, Array(k).fill("x")]], (k + 1) * X) }; },
      "1-green-1": () => { const [a, b] = two(), k = int(2, 5), X = int(3, 15); return { q: `${a} has ${X}. ${b} has ${k} times as many. How many does ${b} have?`, a: `${k * X}`, parts: [N(k * X, b)] }; },
      "1-green-2": () => { const [a, b] = two(), X = int(5, 30), c = int(2, 15); return { q: `${a} has ${c} more than ${b}. Together they have ${2 * X + c}. Solve 2x + ${c} = ${2 * X + c} to find ${b}'s amount.`, a: `${X}`, parts: [N(X, b)] }; },
      "1-green-3": () => { const [a, b] = two(), X = int(5, 30), c = int(2, 15); return { q: `${b} has ${X}. ${a} has ${c} more. How many does ${a} have?`, a: `${X + c}`, parts: [N(X + c, a)] }; },
      "1-green-4": () => { const [a, b] = two(), k = int(2, 6), X = int(3, 12); return { q: `${a} has ${k} times as many as ${b}. Together they have ${(k + 1) * X}. How many does ${b} have?`, a: `${X}`, parts: [N(X, b)] }; },
      "1-yellow-0": () => { const [a, b] = two(), k = int(2, 6), X = int(3, 15); return { q: `${a} has ${k} times as many stickers as ${b}. Together they have ${(k + 1) * X}. How many does ${a} have?`, a: `${k * X}`, parts: [N(k * X, a)] }; },
      "1-yellow-1": () => { const [a, b] = two(), X = int(5, 30), c = int(2, 15); return { q: `${a} has ${c} more than ${b}. Together they have ${2 * X + c}. How many does ${a} have?`, a: `${X + c}`, parts: [N(X + c, a)] }; },
      "1-yellow-2": () => { const [a, b] = two(), X = int(10, 35), c = int(2, 12); return { q: `${a} is ${c} years older than ${b}. Their ages add up to ${2 * X + c}. How old is ${a}?`, a: `${X + c}`, parts: [N(X + c, a)] }; },
      "1-yellow-3": () => { const [a, b] = two(), k = int(2, 3), X = int(3, 15), c = int(1, 9); return { q: `${a} has ${c} more than ${k === 2 ? "twice" : "three times"} as many as ${b}. Together they have ${(k + 1) * X + c}. How many does ${a} have?`, a: `${k * X + c}`, parts: [N(k * X + c, a)] }; },
      "1-yellow-4": () => { const [a, b] = two(), k = int(3, 7), X = int(3, 15); return { q: `${a} has ${k} times as much money as ${b}. ${a} has £${(k - 1) * X} more than ${b}. How much does ${a} have?`, a: `£${k * X}`, parts: [N(k * X, `${a} (£)`)] }; },
      "1-red-0": () => { const [a, b, c] = three(), X = int(5, 20), p = int(1, 8); return { q: `${a}, ${b} and ${c} share ${4 * X + 3 * p} sweets. ${b} gets ${p} more than ${a}. ${c} gets twice as many as ${b}. How many does ${c} get?`, a: `${2 * (X + p)}`, parts: [N(2 * (X + p), c)] }; },
      "1-red-1": () => { const X = int(5, 25), d = int(3, 20); return { q: `A ${4 * X + d} metre rope is cut into three pieces. The second piece is twice as long as the first. The third is ${d} metres longer than the first. How long is the third piece?`, a: `${X + d} metres`, parts: [N(X + d, "Third piece (metres)")] }; },
      "1-red-2": () => { const [a, b] = two(), m = int(3, 5), X = int(2, 8), y = (m - 2) * X; return { q: `${a} is ${m} times as old as ${b}. In ${y} years, ${a} will be twice as old as ${b}. How old is ${b} now?`, a: `${X}`, parts: [N(X, b)] }; },
      "1-red-3": () => { const k = int(2, 6), X = int(4, 20); return { q: `Two numbers add up to ${(k + 1) * X}. One is ${k} times the other. What is their difference?`, a: `${(k - 1) * X}`, parts: [N((k - 1) * X, "Difference")] }; },
      "1-red-4": () => { const [a, b] = two(), g = int(2, 12); return { q: `${a} has twice as many cards as ${b}. ${a} gives ${b} ${g} cards, and now they have the same. How many did ${a} have at first?`, a: `${4 * g}`, parts: [N(4 * g, a)] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "B's bar has the extra block.", look: [/diagram/] }, "0-green-1": { how: 0, t: "Take away, then divide.", look: [/Solve/] }, "0-green-2": { how: 0, t: "More than adds the number.", look: [/more/] },
    "0-green-3": { how: 1, t: "Times as many means that many equal bars.", look: [/times/] }, "0-green-4": { how: 1, t: "Count all the x bars.", look: [/≡/] },
    "0-yellow-0": { how: 0, t: "Smaller amount x, bigger x + extra.", look: [/more/] }, "0-yellow-1": { how: 1, t: "Count the x bars altogether.", look: [/times/] }, "0-yellow-2": { how: 2, t: "The older person is x; the other bar is shorter.", look: [/younger/] },
    "0-yellow-3": { how: 1, t: "Twice as many is two bars.", look: [/twice/] }, "0-yellow-4": { how: 1, t: "Draw the x bars, then the extra block.", look: [/more than/] },
    "0-red-0": { how: 0, t: "Three bars, each starting with x.", look: [/share/] }, "0-red-1": { how: 1, t: "The pieces are x and kx.", look: [/ribbon/] }, "0-red-2": { how: 0, t: "Build every bar from the smallest one.", look: [/twice/] },
    "0-red-3": { how: 1, t: "The difference is the extra bars.", look: [/older/] }, "0-red-4": { how: 0, t: "Smaller x, larger x + difference.", look: [/difference/] },
    "1-green-0": { how: 0, t: "Divide the total between all the x bars.", look: [/diagram/] }, "1-green-1": { how: 0, t: "Multiply the bar.", look: [/times/] }, "1-green-2": { how: 0, t: "Take away the extra, then halve.", look: [/Solve/] },
    "1-green-3": { how: 0, t: "Add the extra on.", look: [/more/] }, "1-green-4": { how: 1, t: "Count the bars, then divide.", look: [/times/] },
    "1-yellow-0": { how: 0, t: "Find x, then answer the question.", look: [/times/] }, "1-yellow-1": { how: 0, t: "Find x, then add the extra.", look: [/more/] }, "1-yellow-2": { how: 0, t: "x is the younger person.", look: [/older/] },
    "1-yellow-3": { how: 0, t: "Find x, then build that person's bar.", look: [/more than/] }, "1-yellow-4": { how: 2, t: "The extra bars make the difference.", look: [/more than/] },
    "1-red-0": { how: 1, t: "Build all three bars from the first.", look: [/share/] }, "1-red-1": { how: 1, t: "x, 2x and x + the extra.", look: [/rope/] }, "1-red-2": { how: 2, t: "Add the years to both people's bars.", look: [/years/] },
    "1-red-3": { how: 2, t: "Find x first.", look: [/difference/] }, "1-red-4": { how: 2, t: "After the gift, the bars are equal.", look: [/gives/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Bar modelling", intro: "A new question every time. Pick your level.",
  note: "Easy: times as many. Medium: more than, then answer the question. Hard: three people.",
  make(level) {
    const R = SEEDB4(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const k = int(2, 6), X = int(3, 15); return { q: `Ana has ${k} times as many as Bo. Together they have ${(k + 1) * X}. How many does Bo have?`, ans: X, work: `${k + 1}x = ${(k + 1) * X}; x = ${X}.` }; }
    if (level === "medium") { const c = int(2, 15), X = int(5, 30); return { q: `Cy has ${c} more than Di. Together they have ${2 * X + c}. How many does Cy have?`, ans: X + c, work: `2x + ${c} = ${2 * X + c}; x = ${X}; Cy has ${X + c}.` }; }
    const X = int(5, 20), p = int(1, 8), k = int(2, 3);
    return { q: `Ed, Flo and Gil share ${(k + 2) * X + p}. Flo gets ${p} more than Ed. Gil gets ${k} times as many as Ed. How many does Gil get?`, ans: k * X, work: `${k + 2}x + ${p} = ${(k + 2) * X + p}; x = ${X}; Gil gets ${k * X}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["1-green-0", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 3 uses this bar model.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }] };

// ---------- Build it up: story to answer ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDB4(Math.floor(Math.random() * 1e9)); const k = 2 + Math.floor(R() * 3), x = 3 + Math.floor(R() * 12), c = 1 + Math.floor(R() * 9); return { k, x, c, T: (k + 1) * x + c }; };
  const s1 = (M) => ({ kind: "num", ans: M.k + 1, label: `Equation: □x + ${M.c} = ${M.T}. □ =`, why: () => `1 + ${M.k} bars`, hint: "count every x bar" });
  const s2 = (M) => ({ kind: "num", ans: M.x, label: "x =", why: () => `(${M.T} − ${M.c}) ÷ ${M.k + 1}`, hint: "take away, then divide" });
  const s3 = (M) => ({ kind: "num", ans: M.k * M.x + M.c, label: "Ben has", why: () => `${M.k} × ${M.x} + ${M.c}`, hint: "build Ben's bar from x" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Ben has ${M.c} more than ${M.k === 2 ? "twice" : M.k + " times"} as many as Ali. Together they have ${M.T}. How many does Ben have?`, spec: BARS4([["Ali", ["x"]], ["Ben", [...Array(M.k).fill("x"), M.c]]], M.T), steps: steps(M) }; } });
  return { 1: { title: "story to answer", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The equation", "New: count the bars.", (M) => [s1(M)]), card("Find x", "New: solve.", (M) => [s1(M), s2(M)]), card("Answer the question", "New: x is not the answer.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
