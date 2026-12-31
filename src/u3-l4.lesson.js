// U3-L4 Solving inequalities: lesson-specific interactive code (bar models and written methods)
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SY3 = ["<", "≤", ">", "≥"];
const OPS3 = { "<": (a, b) => a < b, "≤": (a, b) => a <= b, ">": (a, b) => a > b, "≥": (a, b) => a >= b };
const FMT3 = (v) => NEG3(+(+v).toFixed(2));
const OKC3 = "#0F6E5C";
const KX3 = (k, c = 0, v = "x") => `${k === 1 ? "" : k}${v}${c > 0 ? ` + ${c}` : c < 0 ? ` − ${-c}` : ""}`; // "3x + 2", "x − 4"
// a bar model of k·x + c against a bar of r (c ≥ 0): the top bar is shorter for < and ≤, longer for > and ≥
const IBAR3 = (k, c, r, sym, top = true) => { const b = (r - c) / k, w = Math.max(0.6, Math.abs(b) * (sym === "<" || sym === "≤" ? 0.78 : 1.25)), left = Array.from({ length: k }, () => ({ w, t: "x", c: "accent1" })).concat(c ? [{ w: c, t: String(c), c: "accent4" }] : []);
  return BMOD([[KX3(k, c), left], [String(r), [{ w: Math.max(r, 0.5), t: String(r), c: "accent3" }]]], top ? { top: `${KX3(k, c)} ${sym} ${r}` } : {}); };

// ---------- explorer: the bar balancer ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const P_ = (k, c, sym, r, extra) => ({ k, c, sym, r, ...extra });
  const STEPS = [
    P_(1, 6, ">", 10, { t: "Take away", win: "x + 6 > 10 becomes x > 4: taking 6 off both bars keeps the top bar longer. Every value above 4 works." }),
    P_(3, 0, "≤", 18, { t: "Share", win: "Three x bars are at most 18 long, so one x bar is at most 18 ÷ 3 = 6: x ≤ 6." }),
    P_(3, 2, "<", 17, { t: "Take away, then share", win: "Take 2 off both bars, then share between the three x bars: 3x + 2 < 17 becomes 3x < 15, then x < 5." }),
    P_(4, 1, "≥", 11, { t: "A decimal boundary", win: "4x + 1 ≥ 11 becomes 4x ≥ 10, then x ≥ 2.5. The boundary doesn't have to be a whole number." }),
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div style="display:flex;gap:14px;align-items:baseline;flex-wrap:wrap;background:#FFF8E6;border-radius:14px;padding:8px 14px"><span data-ineq style="font-size:34px;font-weight:900"></span></div>
      <div data-g style="background:#fff;border-radius:16px;padding:6px;margin-top:8px"></div>
      <div style="display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:8px;font-size:20px;font-weight:800">
        <button type="button" data-b2="take">Take the number off both bars</button><button type="button" data-b2="share">Share between the x bars</button></div>
      <div data-log style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:10px;min-height:36px;font-size:18px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:17px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:4em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b2="next">Next step</button><button type="button" data-b2="free">Skip to free play</button><button type="button" data-b2="new">New inequality</button><button type="button" data-b2="again">Start this one again</button><button type="button" data-b2="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, P = null, st = null, log = [], fb = "", done = false;
  function load(p) { P = p; st = { k: p.k, c: p.c, r: p.r }; log = [`${KX3(p.k, p.c)} ${p.sym} ${p.r}`]; fb = ""; done = false; }
  function svg() {
    const W = 640, bh = 46, x0 = 92, b = (P.r - P.c) / P.k, xw = Math.max(0.6, Math.abs(b) * (P.sym === "<" || P.sym === "≤" ? 0.78 : 1.25)), top = st.k * xw + st.c, tot = Math.max(top, st.r, 0.5), u = (W - x0 - 20) / tot;
    let g = `<svg viewBox="0 0 ${W} 150" style="width:100%;height:auto;display:block" role="img" aria-label="Bar model of ${KX3(st.k, st.c)} ${P.sym} ${FMT3(st.r)}">`;
    g += `<text x="${x0 - 12}" y="${30 + bh / 2 + 7}" text-anchor="end" font-size="20" font-weight="900" fill="#23264A">${esc(KX3(st.k, st.c))}</text><text x="${x0 - 12}" y="${92 + bh / 2 + 7}" text-anchor="end" font-size="20" font-weight="900" fill="#23264A">${esc(FMT3(st.r))}</text>`;
    let x = x0; for (let i = 0; i < st.k; i++) { g += `<rect x="${x}" y="30" width="${xw * u}" height="${bh}" fill="${COL.accent1 || "#4A6CF7"}" fill-opacity="0.8" stroke="#23264A" stroke-width="2"/><text x="${x + (xw * u) / 2}" y="${30 + bh / 2 + 7}" text-anchor="middle" font-size="20" font-weight="900" fill="#23264A">x</text>`; x += xw * u; }
    if (st.c) { g += `<rect x="${x}" y="30" width="${st.c * u}" height="${bh}" fill="${COL.accent4 || "#F2B33D"}" fill-opacity="0.8" stroke="#23264A" stroke-width="2"/><text x="${x + (st.c * u) / 2}" y="${30 + bh / 2 + 7}" text-anchor="middle" font-size="20" font-weight="900" fill="#23264A">${st.c}</text>`; }
    g += `<rect x="${x0}" y="92" width="${Math.max(st.r, 0.5) * u}" height="${bh}" fill="${COL.accent3 || "#9AA3B8"}" fill-opacity="0.8" stroke="#23264A" stroke-width="2"/><text x="${x0 + (Math.max(st.r, 0.5) * u) / 2}" y="${92 + bh / 2 + 7}" text-anchor="middle" font-size="20" font-weight="900" fill="#23264A">${esc(FMT3(st.r))}</text>`;
    g += `<text x="${W - 10}" y="20" text-anchor="end" font-size="16" font-weight="800" fill="#4B5563">${P.sym === "<" || P.sym === "≤" ? "top bar shorter" : "top bar longer"}${P.sym === "≤" || P.sym === "≥" ? " (or equal)" : ""}</text>`;
    return g + `</svg>`; }
  function render() {
    q("[data-ineq]").innerHTML = tex(`${KX3(st.k, st.c)} ${P.sym} ${FMT3(st.r)}`); q("[data-g]").innerHTML = svg();
    q("[data-log]").innerHTML = log.map((l, i) => `<span style="padding:4px 10px;border-radius:999px;font-weight:800;background:${i === log.length - 1 ? "#FFF0C2" : "#EEF1F6"}">${tex(l)}</span>`).join(`<span style="align-self:center">→</span>`);
    if (done) q("[data-log]").innerHTML += `<div style="width:100%;margin-top:6px">${graph(INL(Math.floor(st.r) - 4, Math.ceil(st.r) + 4, [{ ...(P.sym === ">" ? GT(st.r) : P.sym === "≥" ? GE(st.r) : P.sym === "<" ? LT(st.r) : LE(st.r)) }]), 420)}</div>`;
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = done ? (freeMode ? "Solved. Press New inequality for another." : "Solved. Then press Next step.") : "Make the same change to both bars until x is on its own.";
    q('[data-b2="take"]').disabled = done || !st.c; q('[data-b2="share"]').disabled = done || st.k === 1;
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !done; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; }
  function finish() { if (st.k === 1 && !st.c) { done = true; fb += `<br>${tex(`x ${P.sym} ${FMT3(st.r)}`)}: every value ${P.sym === "<" ? "below" : P.sym === "≤" ? "up to and including" : P.sym === ">" ? "above" : "from"} ${FMT3(st.r)}${P.sym === "≥" ? " upwards" : ""} works.`; if (!freeMode) fb += `<br><b>${tex(STEPS[step].win)}</b>`; } }
  function take() { const c = st.c; st.r = st.r - c; st.c = 0; log.push(`${KX3(st.k)} ${P.sym} ${FMT3(st.r)}`); fb = `Take ${c} off both bars: ${tex(`${FMT3(st.r + c)} − ${c} = ${FMT3(st.r)}`)}. The ${P.sym === "<" || P.sym === "≤" ? "top bar is still the shorter one" : "top bar is still the longer one"}, so the symbol stays ${P.sym}.`; finish(); }
  function share() {
    if (st.c) { fb = `Share now and you'd have to share the ${st.c} too. Take the number off first, so only x bars are left.`; return; }
    const k = st.k; st.r = st.r / k; st.k = 1; log.push(`x ${P.sym} ${FMT3(st.r)}`); fb = `Share between the ${k} x bars: ${tex(`${FMT3(st.r * k)} ÷ ${k} = ${FMT3(st.r)}`)}. Dividing by a positive number keeps the symbol.`; finish(); }
  const rnd = () => { const R = Math.random, i = (a, b) => a + Math.floor(R() * (b - a + 1)), k = i(1, 5), c = k === 1 ? i(1, 9) : i(0, 9), sym = SY3[i(0, 3)], b = i(1, 8) + (R() < 0.25 && k % 2 === 0 ? 0.5 : 0); return P_(k, c, sym, k * b + c, {}); };
  host.querySelectorAll("[data-b2]").forEach((el) => (el.onclick = () => { const k = el.dataset.b2;
    if (k === "take" && !done && st.c) take();
    if (k === "share" && !done && st.k > 1) share();
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; load(rnd()); } else load(STEPS[step]); }
    if (k === "free") { freeMode = true; load(rnd()); }
    if (k === "new") load(rnd());
    if (k === "again") load(P);
    if (k === "guide") { freeMode = false; step = 0; load(STEPS[0]); }
    render(); }));
  load(STEPS[0]); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  solve: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: k < 2 ? IBAR3(3, 2, 17, "<") : INL(0, 8, [LT(5)]), cap: ["3x + 2 < 17", "take 2, share by 3", "every value below 5: x < 5"][k] }; },
  "bar model": (t) => { const k = Math.floor(t / 1.4) % 2; return { spec: IBAR3(2, 3, 11, k ? ">" : "<"), cap: k ? "top bar longer: 2x + 3 > 11" : "top bar shorter: 2x + 3 < 11" }; },
  "inverse operation": (t) => { const k = Math.floor(t / 1.2) % 3; return { spec: k === 0 ? IBAR3(4, 3, 19, "≥") : k === 1 ? IBAR3(4, 0, 16, "≥") : INL(0, 8, [GE(4)]), cap: ["4x + 3 ≥ 19", "− 3 undoes + 3: 4x ≥ 16", "÷ 4 undoes × 4: x ≥ 4"][k] }; },
  coefficient: (t) => { const k = 2 + (Math.floor(t / 1.2) % 3); return { spec: IBAR3(k, 0, 6 * k, "<"), cap: `${k}x < ${6 * k}: coefficient ${k}, so x < ${6 * k} ÷ ${k} = 6` }; },
  "integer solution": (t) => { const k = Math.floor(t / 0.5) % 7; return { spec: INL(-1, 6, [BTW(0, true, 4, true)], { dots: [1, 2, 3].slice(0, Math.min(3, k)) }), cap: k >= 3 ? "0 < x < 4: integer solutions 1, 2, 3" : "0 < x < 4" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  bars: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: k === 0 ? IBAR3(3, 2, 17, "<") : k === 1 ? IBAR3(3, 0, 15, "<") : IBAR3(1, 0, 5, "<"), step: ["3x + 2 < 17", "3x < 15", "x < 5"][k], cap: ["the bars", "take 2 off both", "share between 3"][k] }; },
  solve: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: INL(0, 8, k === 2 ? [GE(4)] : [], { marks: k === 2 ? [{ v: 5, t: "✓", c: OKC3 }] : [] }), step: ["4x − 3 ≥ 13", "4x ≥ 16", "x ≥ 4"][k], cap: ["start", "+ 3 both sides", "÷ 4 both sides; check x = 5"][k] }; },
};

// ---------- similar questions ----------
const C3 = (sym, label = "x") => ({ t: "choice", opts: SY3, v: SY3.indexOf(sym), label });
const N3 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const SOLP3 = (sym, n) => [C3(sym), N3(n, "number")]; // a solution x sym n
const NAMES3 = ["Sam", "Kim", "Raj", "Ella", "Leo", "Mia", "Zoe", "Ali"];
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    // solve k·x + c sym r with the answer x sym b
    const lin = (k, c, sym, b, o = {}) => { const r = k * b + c; return { q: `${o.pre || "Solve"} ${o.rev ? `${c} + ${KX3(k)}` : KX3(k, c)} ${sym} ${NEG3(r)}.`, a: `x ${sym} ${FMT3(b)}`, parts: SOLP3(sym, b), ...(o.graph ? { graph: IBAR3(k, c, r, sym) } : {}) }; };
    const bra = (a, c, sym, b) => { const r = a * (b + c); return { q: `Solve ${a}(x ${c < 0 ? "−" : "+"} ${Math.abs(c)}) ${sym} ${NEG3(r)}.`, a: `x ${sym} ${FMT3(b)}`, parts: SOLP3(sym, b) }; };
    const G = {
      "0-green-0": () => { const k = int(2, 4), b = int(2, 7), c = int(1, 9), r = k * b + c, sym = pick(["<", ">"]); return { q: `The bar model shows ${KX3(k, c)} ${sym} ${r}. Take ${c} off both bars: ${KX3(k)} is ${sym === "<" ? "less" : "more"} than what?`, a: String(r - c), parts: [N3(r - c, "Number")], graph: IBAR3(k, c, r, sym) }; },
      "0-green-1": () => lin(2, int(1, 9), pick(SY3), int(2, 8), { pre: "Use the bar model to solve", graph: true }),
      "0-green-2": () => lin(1, int(2, 12), pick(SY3), int(1, 12)),
      "0-green-3": () => lin(int(2, 6), 0, pick(["<", "≤"]), int(2, 9)),
      "0-green-4": () => lin(int(2, 6), 0, pick([">", "≥"]), int(2, 9)),
      "0-yellow-0": () => lin(int(2, 6), int(1, 12), pick([">", "≥"]), int(2, 9)),
      "0-yellow-1": () => lin(int(2, 6), -int(1, 9), pick(["<", "≤"]), int(2, 9)),
      "0-yellow-2": () => { const k = pick([2, 4]), b = int(0, 6) + 0.5; return lin(k, int(1, 9), pick(SY3), b); },
      "0-yellow-3": () => lin(int(2, 5), int(2, 9), pick(SY3), int(2, 8), { rev: true }),
      "0-yellow-4": () => { const k = int(2, 5), c = int(1, 9), top = int(3, 6), r = k * top + c + int(1, k - 1), L = []; for (let x = 1; k * x + c < r; x++) L.push(x); return { q: `x is a positive integer and ${KX3(k, c)} < ${r}. How many values can x take?`, a: `${L.length} (they are ${L.slice(0, -1).join(", ")}${L.length > 1 ? " and " : ""}${L[L.length - 1]})`, parts: [N3(L.length, "How many")] }; },
      "0-red-0": () => { const k = int(2, 9), c = int(1, 12), sym = pick(SY3); return lin(k, c, sym, 0); },
      "0-red-1": () => { const k = int(2, 6), c = int(1, 9), b = int(2, 8), r = k * b + c, [ph, sym] = pick([["no longer than", "≤"], ["at least as long as", "≥"], ["shorter than", "<"], ["longer than", ">"]]); return { q: `A bar of ${KX3(k, c)} is ${ph} a bar of ${r}. Write and solve the inequality.`, a: `${KX3(k, c)} ${sym} ${r}, so x ${sym} ${b}`, parts: SOLP3(sym, b) }; },
      "0-red-2": () => lin(int(2, 5), int(6, 15), pick(SY3), -int(1, 3)),
      "0-red-3": () => { const k = int(2, 5), c = int(1, 9), b = int(3, 9), r = k * b + c + int(1, k), ans = Math.ceil((r - c) / k) - 1; return { q: `x is an integer and ${KX3(k, c)} < ${r}. What is the largest value x can take?`, a: String(ans), parts: [N3(ans, "x")] }; },
      "0-red-4": () => { const nm = pick(NAMES3), p = int(2, 6), f = int(1, 5), n = int(3, 9), M = p * n + f, [item, extra] = pick([["pens", "notebook"], ["stickers", "card"], ["bus tickets", "snack"], ["badges", "bag"]]); return { q: `${nm} has £${M}. ${item.charAt(0).toUpperCase() + item.slice(1)} cost £${p} each, and ${nm} also buys a £${f} ${extra}. Write and solve an inequality for the number of ${item}, n.`, a: `${p}n + ${f} ≤ ${M}, so n ≤ ${n}`, parts: [C3("≤", "n"), N3(n, "number")] }; },
      "1-green-0": () => { const k = int(2, 6), c = int(1, 9), b = int(2, 8), r = k * b - c, sym = pick(SY3); return { q: `Use the table to solve ${KX3(k, -c)} ${sym} ${r}.`, a: `x ${sym} ${b}`, parts: SOLP3(sym, b), graph: TBL(["step", "inequality"], [["start", `${KX3(k, -c)} ${sym} ${r}`], [`+ ${c}`, `${k}x ${sym} ?`], [`÷ ${k}`, `x ${sym} ?`]]) }; },
      "1-green-1": () => lin(int(2, 6), int(1, 9), pick(SY3), int(2, 9)),
      "1-green-2": () => bra(int(2, 4), int(1, 6), pick(SY3), int(1, 8)),
      "1-green-3": () => { const k = int(2, 6), m = int(2, 9), sym = pick(SY3); return { q: `Solve x ÷ ${k} ${sym} ${m}.`, a: `x ${sym} ${k * m}`, parts: SOLP3(sym, k * m) }; },
      "1-green-4": () => { const k = int(2, 5), c = int(1, 9), b = int(2, 8), r = k * b - c; return { q: `Solve ${KX3(k, -c)} > ${r}. What is the smallest integer that satisfies it?`, a: `${b + 1}, since x > ${b}`, parts: [N3(b + 1, "Integer")] }; },
      "1-yellow-0": () => lin(int(3, 8), int(2, 15), pick(SY3), int(2, 9)),
      "1-yellow-1": () => bra(int(2, 5), -int(1, 6), pick(SY3), int(2, 9)),
      "1-yellow-2": () => { const k = int(2, 5), c = int(1, 9), m = int(1, 6), sym = pick(SY3); return { q: `Solve x ÷ ${k} + ${c} ${sym} ${m + c}.`, a: `x ${sym} ${k * m}`, parts: SOLP3(sym, k * m) }; },
      "1-yellow-3": () => { const k = pick([4, 5]), c = int(1, 3 * k), b = c / k; if (Number.isInteger(b)) return null; const sym = pick(SY3); return { q: `Solve ${KX3(k, -c)} ${sym} 0.`, a: `x ${sym} ${FMT3(b)}`, parts: SOLP3(sym, b) }; },
      "1-yellow-4": () => { const a = int(2, 4), k = int(2, 4), c = int(1, 6), b = int(1, 6), sym = pick(SY3), r = a * (k * b + c); return { q: `Solve ${a}(${KX3(k, c)}) ${sym} ${r}.`, a: `x ${sym} ${b}`, parts: SOLP3(sym, b) }; },
      "1-red-0": () => { const a = int(2, 5), k = int(2, 4), c = int(1, 6), b = int(1, 6), sym = pick(SY3), r = a * (k * b - c); return { q: `Solve ${a}(${KX3(k, -c)}) ${sym} ${NEG3(r)}.`, a: `x ${sym} ${b}`, parts: SOLP3(sym, b) }; },
      "1-red-1": () => { const k = int(2, 5), c = int(1, 9), m = int(2, 8), b = k * m - c, sym = pick(SY3); return { q: `Solve (x + ${c}) ÷ ${k} ${sym} ${m}.`, a: `x ${sym} ${NEG3(b)}`, parts: SOLP3(sym, b) }; },
      "1-red-2": () => { const lo = int(-2, 3), hi = lo + int(2, 5), a = int(2, 3), b1 = int(1, 6), d = int(2, 4), e = int(1, 6); // a·x + b1 > a·lo + b1 and d·x − e ≤ d·hi − e
        const L = []; for (let x = -50; x <= 50; x++) if (a * x + b1 > a * lo + b1 && d * x - e <= d * hi - e) L.push(x);
        return { q: `x is an integer. How many values of x satisfy both ${KX3(a, b1)} > ${NEG3(a * lo + b1)} and ${KX3(d, -e)} ≤ ${NEG3(d * hi - e)}?`, a: `${L.length} (they are ${L.slice(0, -1).map(NEG3).join(", ")}${L.length > 1 ? " and " : ""}${NEG3(L[L.length - 1])})`, parts: [N3(L.length, "How many")] }; },
      "1-red-3": () => lin(int(2, 5), int(4, 12), pick(SY3), -int(1, 3), { rev: true }),
      "1-red-4": () => { const c = int(1, 6), k = int(2, 6), b = int(2, 9), A = k * (b + c); return { q: `A rectangle is (x + ${c}) cm by ${k} cm. Its area is less than ${A} cm². Write and solve an inequality for x.`, a: `${k}(x + ${c}) < ${A}, so x < ${b}`, parts: SOLP3("<", b) }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Take the same number off the bottom bar too.", look: [/Take/] }, "0-green-1": { how: 2, t: "Take the number off both bars, then share between the two x bars.", look: [/bar model/] },
    "0-green-2": { how: 0, t: "Take the number off both sides. The symbol stays the same.", look: [/Solve/] }, "0-green-3": { how: 1, t: "Share the number between the x bars: divide by the coefficient.", look: [/Solve/] },
    "0-green-4": { how: 1, t: "Divide by the coefficient. Dividing by a positive number keeps the symbol.", look: [/Solve/] },
    "0-yellow-0": { how: 2, t: "Take the number off both sides, then divide.", look: [/Solve/] }, "0-yellow-1": { how: 2, t: "The x bars are the number longer than shown: add it to both sides first.", look: [/Solve/] },
    "0-yellow-2": { how: 2, t: "The boundary can be a decimal: keep dividing.", look: [/Solve/] }, "0-yellow-3": { how: 2, t: "The number is written first, but it's the same: take it off both sides.", look: [/Solve/] },
    "0-yellow-4": { how: 2, t: "Solve it, then count the positive integers below the boundary.", look: [/How many/] },
    "0-red-0": { how: 2, t: "Take the number off both sides. What is left?", look: [/Solve/] }, "0-red-1": { how: 2, t: "Turn the words into a symbol first: ‘no longer than’ means ≤.", look: [/bar of/] },
    "0-red-2": { how: 2, t: "Taking the number off can leave a negative. That's fine.", look: [/Solve/] }, "0-red-3": { how: 2, t: "Solve it, then step down to the largest whole number that keeps it true.", look: [/largest/] },
    "0-red-4": { how: 2, t: "Cost of the items plus the extra must be at most the money.", look: [/Write and solve/] },
    "1-green-0": { how: 0, t: "Fill in the table one step at a time: do the same to both sides.", look: [/table/] }, "1-green-1": { how: 0, t: "Undo the adding or subtracting, then divide.", look: [/Solve/] },
    "1-green-2": { how: 1, t: "Divide both sides by the number outside the bracket first.", look: [/Solve/] }, "1-green-3": { how: 2, t: "Multiply both sides to undo the division.", look: [/÷/] },
    "1-green-4": { how: 0, t: "Solve it. Is the boundary itself allowed? Then step up to the next integer.", look: [/smallest integer/] },
    "1-yellow-0": { how: 0, t: "Inverse operations in reverse order, on both sides.", look: [/Solve/] }, "1-yellow-1": { how: 1, t: "Divide by the number outside, then add.", look: [/Solve/] },
    "1-yellow-2": { how: 2, t: "Undo the adding first, then multiply.", look: [/Solve/] }, "1-yellow-3": { how: 0, t: "Add to both sides, then divide: the answer is a decimal.", look: [/Solve/] },
    "1-yellow-4": { how: 1, t: "Divide by the number outside the bracket, then solve what's inside.", look: [/Solve/] },
    "1-red-0": { how: 1, t: "Three steps: divide, add, divide.", look: [/Solve/] }, "1-red-1": { how: 2, t: "Multiply both sides first, then subtract.", look: [/Solve/] },
    "1-red-2": { how: 0, t: "Solve each one, then list the integers in both sets.", look: [/both/] }, "1-red-3": { how: 0, t: "Take the number off both sides: the boundary is negative.", look: [/Solve/] },
    "1-red-4": { how: 1, t: "Area is length × width: write it, then solve.", look: [/rectangle/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Solving inequalities", intro: "A new question every time. Pick your level.", visLabel: "Show the solution",
  note: "Easy: the boundary. Medium: the smallest or largest integer. Hard: count the integers that satisfy two inequalities.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), sym = SY3[int(0, 3)], set = (s, n) => (s === ">" ? GT(n) : s === "≥" ? GE(n) : s === "<" ? LT(n) : LE(n));
    if (level === "easy") { const k = int(2, 6), c = int(1, 12), b = int(-3, 9), r = k * b + c; return { q: `Solve ${KX3(k, c)} ${sym} ${NEG3(r)}. What is the boundary?`, ans: b, work: `${KX3(k)} ${sym} ${NEG3(r - c)}, so x ${sym} ${NEG3(b)}.`, spec: INL(b - 4, b + 4, [set(sym, b)]) }; }
    if (level === "medium") { let a, c, k, big, r, bnd; do { a = int(2, 4); c = int(1, 6); k = int(2, 5); big = R() < 0.5; r = a * (k * int(1, 7) + c) + (big ? int(1, a * k - 1) : -int(1, a * k - 1)); bnd = (r / a - c) / k; } while (Number.isInteger(bnd));
      const ans = big ? Math.floor(bnd) + 1 : Math.ceil(bnd) - 1; return { q: `What is the ${big ? "smallest" : "largest"} integer that satisfies ${a}(${KX3(k, c)}) ${big ? ">" : "<"} ${r}?`, ans, work: `÷ ${a}, − ${c}, ÷ ${k}: x ${big ? ">" : "<"} ${FMT3(bnd)}, so ${ans}.`, spec: INL(Math.floor(bnd) - 3, Math.ceil(bnd) + 3, [big ? GT(+bnd.toFixed(2)) : LT(+bnd.toFixed(2))]) }; }
    const lo = int(-3, 3), hi = lo + int(2, 6), a = int(2, 4), c = int(1, 9), d = int(2, 4), e = int(1, 9), L = []; for (let x = -60; x <= 60; x++) if (a * x + c > a * lo + c && d * x - e <= d * hi - e) L.push(x);
    return { q: `How many integers satisfy both ${KX3(a, c)} > ${NEG3(a * lo + c)} and ${KX3(d, -e)} ≤ ${NEG3(d * hi - e)}?`, ans: L.length, work: `x > ${NEG3(lo)} and x ≤ ${NEG3(hi)}: ${L.map(NEG3).join(", ")}.`, spec: INL(lo - 2, hi + 2, [BTW(lo, true, hi, false)], { dots: L }) };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "practice bar model", sub: "Bronze 3 uses this bar model.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }] };

// ---------- Build it up: solve kx + c ? r ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1)), k = i(2, 5), c = i(1, 9), b = i(-2, 8), sym = SY3[i(0, 3)], up = sym === ">" || sym === "≥", t = up ? b + 1 : b - 1; return { k, c, b, sym, r: k * b + c, t }; };
  const s1 = (M) => ({ kind: "num", ans: M.r - M.c, label: `Take ${M.c} off both sides: ${M.k}x ${M.sym}`, why: () => `${NEG3(M.r)} − ${M.c} = ${NEG3(M.r - M.c)}`, hint: `${NEG3(M.r)} − ${M.c}` });
  const s2 = (M) => ({ kind: "num", ans: M.b, label: `Divide both sides by ${M.k}: x ${M.sym}`, why: () => `${NEG3(M.r - M.c)} ÷ ${M.k} = ${NEG3(M.b)}`, hint: "divide by the coefficient" });
  const s3 = (M) => ({ kind: "pick", label: "The symbol", options: [{ t: "stays the same", v: "s" }, { t: "turns round", v: "t" }], ans: "s", why: () => "the same: you only took away and divided by a positive number", hint: "did you divide by a negative?" });
  const s4 = (M) => ({ kind: "pick", label: `Check x = ${NEG3(M.t)}: ${M.k} × ${M.t < 0 ? `(${NEG3(M.t)})` : M.t} + ${M.c} = ${NEG3(M.k * M.t + M.c)}. Is ${NEG3(M.k * M.t + M.c)} ${M.sym} ${NEG3(M.r)}?`, options: [{ t: "True", v: "t" }, { t: "False", v: "f" }], ans: "t", why: () => `true: x = ${NEG3(M.t)} is in x ${M.sym} ${NEG3(M.b)}`, hint: "compare the two numbers" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Solve ${KX3(M.k, M.c)} ${M.sym} ${NEG3(M.r)}.`, steps: steps(M) }; } });
  return { 1: { title: "solve and check", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Undo the adding", "New: take the number off both sides", (M) => [s1(M)]), card("Divide", "New: divide by the coefficient", (M) => [s1(M), s2(M)]), card("Check it", "New: the symbol, and a value to check", (M) => [s1(M), s2(M), s3(M), s4(M)])] } };
})();

const DRAWQ = false;
