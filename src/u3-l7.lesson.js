// U3-L7 Bar model inequalities: lesson-specific interactive code (deriving inequalities; always, sometimes or never true)
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SY3 = ["<", "≤", ">", "≥"];
const OPS3 = { "<": (a, b) => a < b - 1e-9, "≤": (a, b) => a <= b + 1e-9, ">": (a, b) => a > b + 1e-9, "≥": (a, b) => a >= b - 1e-9 };
const FMT3 = (v) => NEG3(+(+v).toFixed(2));
const OKC3 = "#0F6E5C", BADC3 = "#C2412D";
const KX3 = (k, c = 0, v = "x") => { const t = k === 0 ? "" : `${k === 1 ? "" : k}${v}`; return t ? `${t}${c > 0 ? ` + ${c}` : c < 0 ? ` − ${-c}` : ""}` : NEG3(c); };
const ASN3 = ["Always", "Sometimes", "Never"];
// is a claim about (x, y) always, sometimes or never true when the given condition holds? (tested on a grid of values)
const VALS3 = (() => { const v = []; for (let i = -80; i <= 160; i++) v.push(i / 4); return v; })();
const ASNOF3 = (given, claim, pairs = true) => { let t = 0, f = 0; for (const x of VALS3) for (const y of pairs ? VALS3 : [0]) if (given(x, y)) { if (claim(x, y)) t++; else f++; if (t && f) return "Sometimes"; } return t && !f ? "Always" : "Never"; };
// two bars from pieces { w, t, c }
const BARS3 = (top, bot, tl, bl, sym) => BMOD([[tl, top], [bl, bot]], sym ? { top: `${tl} ${sym} ${bl}` } : {});
const XP3 = (c, n, longer = true) => BARS3([{ w: Math.max(0.6, n - c + (longer ? 1.5 : -1.5)), t: "x", c: "accent1" }, { w: c, t: String(c), c: "accent4" }], [{ w: n, t: String(n), c: "accent3" }], KX3(1, c), String(n));
const XYB3 = (x, y, a, b, kx = 1, ky = 1) => BARS3([...Array.from({ length: kx }, () => ({ w: x, t: "x", c: "accent1" })), ...(a ? [{ w: Math.abs(a), t: String(a), c: "accent4" }] : [])], [...Array.from({ length: ky }, () => ({ w: y, t: "y", c: "accent2" })), ...(b ? [{ w: Math.abs(b), t: String(b), c: "accent4" }] : [])], KX3(kx, a), KX3(ky, b, "y"));

// ---------- explorer: the bar tester ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  // a claim: kx·x + a  sym  ky·y + b, knowing x > y
  const C_ = (kx, a, sym, ky, b, extra) => ({ kx, a, sym, ky, b, ...extra });
  const STEPS = [
    C_(1, 3, ">", 1, 3, { t: "The same piece on both", win: "The same piece is added to both bars, so the top bar is always the longer one: always true." }),
    C_(2, 0, ">", 2, 0, { t: "Double both", win: "Doubling both bars keeps the top bar longer: 2x > 2y is always true." }),
    C_(1, 1, ">", 1, 4, { t: "Different pieces", win: "It works when x is more than 3 bigger than y, like x = 10 and y = 1. It fails when they are close, like x = 3 and y = 2. So it is sometimes true." }),
    C_(1, 5, "<", 1, 2, { t: "Turned round", win: "x + 5 is longer than y + 5, which is longer than y + 2. The top bar can never be the shorter one: never true." }),
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div style="display:flex;gap:14px;align-items:baseline;flex-wrap:wrap;background:#FFF8E6;border-radius:14px;padding:8px 14px"><span style="font-size:20px;font-weight:800;color:#4B5563">x > y. Is</span><span data-claim style="font-size:30px;font-weight:900"></span><span data-now style="font-size:24px;font-weight:900"></span></div>
      <div data-g style="background:#fff;border-radius:16px;padding:6px;margin-top:8px"></div>
      <div style="display:flex;gap:14px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:6px;font-size:19px;font-weight:800">
        <label>x = <input data-x type="range" min="1" max="20" step="0.5" style="width:170px;vertical-align:middle"></label><span data-xv style="min-width:2.4em"></span>
        <label>y = <input data-y type="range" min="0.5" max="19.5" step="0.5" style="width:170px;vertical-align:middle"></label><span data-yv style="min-width:2.4em"></span>
        <button type="button" data-b2="test">Test 20 random pairs</button></div>
      <div data-log style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:8px;min-height:32px;font-size:16px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:17px;margin-bottom:8px"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"><button type="button" data-b2="Always">Always</button><button type="button" data-b2="Sometimes">Sometimes</button><button type="button" data-b2="Never">Never</button></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:4em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b2="next">Next step</button><button type="button" data-b2="free">Skip to free play</button><button type="button" data-b2="new">New statement</button><button type="button" data-b2="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), sx = q("[data-x]"), sy = q("[data-y]");
  let step = 0, freeMode = false, P = null, tests = [], fb = "", done = false;
  const L = (x) => P.kx * x + P.a, R = (y) => P.ky * y + P.b, ok = (x, y) => OPS3[P.sym](L(x), R(y));
  const claim = () => `${KX3(P.kx, P.a)} ${P.sym} ${KX3(P.ky, P.b, "y")}`;
  const truth = () => ASNOF3((x, y) => x > y, ok);
  function load(p) { P = p; tests = []; fb = ""; done = false; sx.value = 8; sy.value = 5; }
  function svg() {
    const x = +sx.value, y = +sy.value, W = 640, bh = 40, x0 = 92, MX = Math.max(P.kx * 20 + Math.max(P.a, 0), P.ky * 20 + Math.max(P.b, 0), 20), u = (W - x0 - 20) / MX;
    const row = (k, v, c, lab, col, yy) => { let g = `<text x="${x0 - 10}" y="${yy + bh / 2 + 7}" text-anchor="end" font-size="19" font-weight="900" fill="#23264A">${esc(lab)}</text>`, xx = x0;
      for (let i = 0; i < k; i++) { g += `<rect x="${xx}" y="${yy}" width="${v * u}" height="${bh}" fill="${col}" fill-opacity="0.8" stroke="#23264A" stroke-width="2"/><text x="${xx + (v * u) / 2}" y="${yy + bh / 2 + 7}" text-anchor="middle" font-size="18" font-weight="900" fill="#23264A">${lab.includes("y") ? "y" : "x"}</text>`; xx += v * u; }
      if (c > 0) g += `<rect x="${xx}" y="${yy}" width="${c * u}" height="${bh}" fill="${COL.accent4 || "#F2B33D"}" fill-opacity="0.8" stroke="#23264A" stroke-width="2"/><text x="${xx + (c * u) / 2}" y="${yy + bh / 2 + 7}" text-anchor="middle" font-size="18" font-weight="900" fill="#23264A">${c}</text>`;
      if (c < 0) g += `<rect x="${xx + c * u}" y="${yy}" width="${-c * u}" height="${bh}" fill="#fff" fill-opacity="0.85" stroke="${BADC3}" stroke-dasharray="5 4" stroke-width="2"/><text x="${xx + (c * u) / 2}" y="${yy + bh / 2 + 7}" text-anchor="middle" font-size="16" font-weight="900" fill="${BADC3}">${c}</text>`;
      return g; };
    let g = `<svg viewBox="0 0 ${W} 112" style="width:100%;height:auto;display:block" role="img" aria-label="Bars for ${esc(claim())} with x = ${x} and y = ${y}">`;
    g += row(P.kx, x, P.a, KX3(P.kx, P.a), COL.accent1 || "#4A6CF7", 10) + row(P.ky, y, P.b, KX3(P.ky, P.b, "y"), COL.accent2 || "#8A4FC7", 60);
    return g + `</svg>`; }
  function render() {
    const x = +sx.value, y = +sy.value, t = ok(x, y);
    q("[data-claim]").innerHTML = tex(claim()) + " ?"; q("[data-now]").innerHTML = `<span style="color:${t ? OKC3 : BADC3}">${tex(`${FMT3(L(x))} ${P.sym} ${FMT3(R(y))}`)} ${t ? "✓" : "✗"}</span>`;
    q("[data-g]").innerHTML = svg(); q("[data-xv]").textContent = FMT3(x); q("[data-yv]").textContent = FMT3(y);
    const nt = tests.filter((r) => r.ok).length;
    q("[data-log]").innerHTML = tests.length ? `<span style="padding:4px 10px;border-radius:999px;font-weight:800;background:#D6F5EC;color:#0F6E5C">${nt} ✓</span><span style="padding:4px 10px;border-radius:999px;font-weight:800;background:#FDE2E6;color:#A3243A">${tests.length - nt} ✗</span>` + tests.slice(0, 6).map((r) => `<span style="padding:4px 8px;border-radius:999px;background:#EEF1F6">x = ${r.x}, y = ${r.y} ${r.ok ? "✓" : "✗"}</span>`).join("") : "";
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = done ? (freeMode ? "Right. Press New statement for another." : "Right. Then press Next step.") : "Drag x and y (x stays bigger than y), test some pairs, then decide.";
    ASN3.forEach((k) => (q(`[data-b2="${k}"]`).disabled = done));
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !done; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; }
  function keepXY(moved) { let x = +sx.value, y = +sy.value; if (y >= x) { if (moved === "x") sy.value = Math.max(0.5, x - 0.5); else sx.value = Math.min(20, y + 0.5); } }
  function test() { const R2 = Math.random; tests = []; for (let i = 0; i < 20; i++) { const x = 1 + Math.round(R2() * 38) / 2, y = Math.round(R2() * (x - 0.5) * 2) / 2 || 0.5; if (y >= x) continue; tests.push({ x, y, ok: ok(x, y) }); } }
  function pick(k) { const t = truth();
    if (k === t) { done = true; const ex = (want) => { for (const x of [10, 3, 20, 6, 15]) for (const y of [1, 2, 5, 9, 14]) if (x > y && ok(x, y) === want) return `x = ${x}, y = ${y}: ${FMT3(L(x))} ${P.sym} ${FMT3(R(y))} ${want ? "✓" : "✗"}`; return ""; };
      fb = `✓ ${t}. ${t === "Sometimes" ? `${tex(ex(true))}; ${tex(ex(false))}.` : t === "Always" ? `Every pair with x > y works, for example ${tex(ex(true))}.` : `No pair with x > y works, for example ${tex(ex(false))}.`}`;
      if (!freeMode) fb += `<br><b>${tex(STEPS[step].win)}</b>`; }
    else fb = { "Always|Sometimes": "Not always: try x and y close together, like x = 3 and y = 2.", "Always|Never": "Not always: test any pair, like x = 10 and y = 1.",
      "Sometimes|Always": "Find a pair that fails before you say sometimes. Does any pair with x > y fail?", "Sometimes|Never": "Find a pair that works before you say sometimes. Does any pair with x > y work?",
      "Never|Sometimes": "Not never: try x much bigger than y. One pair that fails doesn't make it never true.", "Never|Always": "Not never: test a pair, like x = 10 and y = 1." }[`${k}|${t}`]; }
  const rnd = () => { const R2 = Math.random, i = (a, b) => a + Math.floor(R2() * (b - a + 1)), kind = i(0, 5), a = i(1, 9), d = i(1, 5);
    if (kind === 0) return C_(1, a, ">", 1, a, {}); if (kind === 1) { const k = i(2, 4); return C_(k, 0, ">", k, 0, {}); }
    if (kind === 2) return C_(1, a + d, ">", 1, a, {}); if (kind === 3) return C_(1, a, ">", 1, a + d, {});
    if (kind === 4) return C_(1, a + d, "<", 1, a, {}); return C_(1, -d, ">", 1, 0, {}); };
  sx.addEventListener("input", () => { keepXY("x"); render(); }); sy.addEventListener("input", () => { keepXY("y"); render(); });
  host.querySelectorAll("[data-b2]").forEach((el) => (el.onclick = () => { const k = el.dataset.b2;
    if (k === "test") test();
    if (ASN3.includes(k) && !done) pick(k);
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; load(rnd()); } else load(STEPS[step]); }
    if (k === "free") { freeMode = true; load(rnd()); }
    if (k === "new") load(rnd());
    if (k === "guide") { freeMode = false; step = 0; load(STEPS[0]); }
    render(); }));
  load(STEPS[0]); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  "always true": (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: k === 0 ? XYB3(9, 6, 0, 0) : XYB3(9, 6, 3, 3), cap: ["x > y", "x + 3 > y + 3", "true for every pair with x > y"][k] }; },
  "sometimes true": (t) => { const k = Math.floor(t / 1.5) % 2; return { spec: k ? XYB3(3, 2, 1, 4) : XYB3(10, 1, 1, 4), cap: k ? "x = 3, y = 2: 4 > 6 ✗" : "x = 10, y = 1: 11 > 5 ✓" }; },
  "never true": (t) => { const k = Math.floor(t / 1.3) % 2; return { spec: XYB3(k ? 12 : 6, k ? 4 : 5, 2, 2), cap: "x + 2 < y + 2? ✗ for every pair with x > y" }; },
  derive: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: BARS3(Array.from({ length: 3 }, () => ({ w: 5, t: "x", c: "accent1" })).concat(k === 1 ? [{ w: 5, t: "5", c: "accent4" }] : []), [{ w: 12, t: "12", c: "accent3" }].concat(k === 1 ? [{ w: 5, t: "5", c: "accent4" }] : []), k === 1 ? "3x + 5" : "3x", k === 1 ? "17" : "12", ">"), cap: ["3x > 12", "derive: 3x + 5 > 17", "derive: x > 4"][k] }; },
  counterexample: (t) => ({ spec: XYB3(3, 2, 1, 4), cap: "‘x + 1 > y + 4 always’: x = 3, y = 2 gives 4 > 6 ✗" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  derive: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: k === 0 ? XYB3(9, 6, 0, 0) : k === 1 ? XYB3(9, 6, 3, 3) : XYB3(9, 6, 0, 0, 2, 2), step: ["x > y", "x + 3 > y + 3", "2x > 2y"][k], cap: ["the longer bar", "add the same to both", "double both"][k] }; },
  asn: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: k === 2 ? XYB3(3, 2, 1, 4) : XYB3(10, 1, 1, 4), step: ["x + 1 > y + 4?", "x = 10, y = 1: ✓", "x = 3, y = 2: ✗"][k], cap: ["different pieces", "one pair works", "one doesn't: sometimes"][k] }; },
};

// ---------- similar questions ----------
const C3 = (sym, label = "x") => ({ t: "choice", opts: SY3, v: SY3.indexOf(sym), label });
const N3 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const SOLP3 = (sym, n, label = "x") => [C3(sym, label), N3(n, "number")];
const ASNP3 = (ans) => [{ t: "choice", opts: ASN3, v: ASN3.indexOf(ans), label: "Answer" }];
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const G0 = (x, y) => x > y;
    const asq = (claim, f, given = "x > y", gf = G0, pairs = true) => { const a = ASNOF3(gf, f, pairs); return { q: `${given}. Is ${claim} always, sometimes or never true?`, a, parts: ASNP3(a) }; };
    const G = {
      "0-green-0": () => { const c = int(1, 6), n = c + int(3, 12), longer = R() < 0.5, sym = longer ? ">" : "<"; return { q: `The top bar is ${KX3(1, c)} and the bottom bar is ${n}. The top bar is ${longer ? "longer" : "shorter"}. Write the inequality.`, a: `${KX3(1, c)} ${sym} ${n}`, parts: [C3(sym, KX3(1, c)), N3(n, "number")], graph: XP3(c, n, longer) }; },
      "0-green-1": () => { const s = pick(SY3), k = int(1, 12); return { q: `x ${s} y. Which symbol goes between x + ${k} and y + ${k}?`, a: s, parts: [C3(s, "Symbol")] }; },
      "0-green-2": () => { const s = pick(SY3), k = int(2, 9); return { q: `x ${s} y. Which symbol goes between ${k}x and ${k}y?`, a: s, parts: [C3(s, "Symbol")] }; },
      "0-green-3": () => { const s = pick(SY3), k = int(1, 9); return { q: `x ${s} y. Which symbol goes between x − ${k} and y − ${k}?`, a: s, parts: [C3(s, "Symbol")] }; },
      "0-green-4": () => { const c = int(1, 8), n = c + int(2, 12), longer = R() < 0.5, sym = longer ? ">" : "<"; return { q: `The top bar is ${KX3(1, c)}, the bottom bar is ${n}, and the top bar is ${longer ? "longer" : "shorter"}. Solve the inequality.`, a: `${KX3(1, c)} ${sym} ${n}, so x ${sym} ${n - c}`, parts: SOLP3(sym, n - c) }; },
      "0-yellow-0": () => { const k = int(2, 9), b = int(2, 12), s = pick(SY3); return { q: `${k}x ${s} ${k * b}. What can you say about x?`, a: `x ${s} ${b}`, parts: SOLP3(s, b) }; },
      "0-yellow-1": () => { const k = int(2, 9), m = k * int(2, 9), c = int(1, 12), s = pick(SY3); return { q: `${k}x ${s} ${m}. Complete: ${k}x + ${c} ${s} ?`, a: String(m + c), parts: [N3(m + c, "Number")] }; },
      "0-yellow-2": () => { const k = int(2, 5), m = k * int(2, 9), j = int(2, 4), s = pick(SY3); return { q: `${k}x ${s} ${m}. Complete: ${j * k}x ${s} ?`, a: String(j * m), parts: [N3(j * m, "Number")] }; },
      "0-yellow-3": () => { const a = int(1, 8), b = a + int(2, 12), c = a + int(1, 9), s = pick(SY3); return { q: `x + ${a} ${s} ${b}. Complete: x + ${c} ${s} ?`, a: String(b - a + c), parts: [N3(b - a + c, "Number")] }; },
      "0-yellow-4": () => { const h = int(2, 4), k = 2 * h, m = k * int(2, 9), s = pick(SY3); return { q: `${k}x ${s} ${m}. Complete: ${KX3(h)} ${s} ?`, a: String(m / 2), parts: [N3(m / 2, "Number")] }; },
      "0-red-0": () => { const k = int(2, 9), m = k * int(3, 9), c = int(1, m - 1), s = pick(SY3); return { q: `${k}x ${s} ${m}. Complete: ${k}x − ${c} ${s} ?`, a: String(m - c), parts: [N3(m - c, "Number")] }; },
      "0-red-1": () => { const a = int(2, 5), b = int(1, 9), c = b + int(2, 20), j = int(2, 3), s = pick(SY3); return { q: `${KX3(a, b)} ${s} ${c}. Complete: ${KX3(j * a, j * b)} ${s} ?`, a: String(j * c), parts: [N3(j * c, "Number")] }; },
      "0-red-2": () => { const p = int(1, 12), q = int(1, 12), s = pick([">", "≥"]); return { q: `x ${s} ${p} and y ${s} ${q}. Complete: x + y ${s} ?`, a: String(p + q), parts: [N3(p + q, "Number")] }; },
      "0-red-3": () => { const p = int(1, 12), q = int(1, 12), s = pick(["<", "≤"]); return { q: `x ${s} ${p} and y ${s} ${q}. Complete: x + y ${s} ?`, a: String(p + q), parts: [N3(p + q, "Number")] }; },
      "0-red-4": () => { const a = int(1, 4), b = int(1, 6), c = b + int(2, 15), j = int(2, 3), s = pick(SY3); return { q: `${KX3(j * a, j * b)} ${s} ${j * c}. Complete: ${KX3(a, b)} ${s} ?`, a: String(c), parts: [N3(c, "Number")] }; },
      "1-green-0": () => { const k = int(1, 12); return asq(`x + ${k} > y + ${k}`, (x, y) => x + k > y + k); },
      "1-green-1": () => { const k = int(2, 9); return asq(`${k}x > ${k}y`, (x, y) => k * x > k * y); },
      "1-green-2": () => { const k = int(1, 9); return asq(`x − ${k} > y − ${k}`, (x, y) => x - k > y - k); },
      "1-green-3": () => { const k = int(1, 9), sub = R() < 0.5; return sub ? asq(`x − ${k} < y − ${k}`, (x, y) => x - k < y - k) : asq(`x + ${k} < y + ${k}`, (x, y) => x + k < y + k); },
      "1-green-4": () => pick([() => asq("y < x", (x, y) => y < x), () => asq("y > x", (x, y) => y > x), () => asq("x ≥ y", (x, y) => x >= y), () => asq("y ≥ x", (x, y) => y >= x), () => asq("x − y > 0", (x, y) => x - y > 0), () => asq("y − x > 0", (x, y) => y - x > 0)])(),
      "1-yellow-0": () => { const a = int(1, 6), b = a + int(1, 6); return asq(`x + ${a} > y + ${b}`, (x, y) => x + a > y + b); },
      "1-yellow-1": () => { const b = int(1, 6), a = b + int(1, 6); return asq(`x + ${a} > y + ${b}`, (x, y) => x + a > y + b); },
      "1-yellow-2": () => { const b = int(1, 6), a = b + int(0, 6); return asq(`x + ${a} < y + ${b}`, (x, y) => x + a < y + b); },
      "1-yellow-3": () => { const a = int(1, 9); return asq(`x − ${a} > y`, (x, y) => x - a > y); },
      "1-yellow-4": () => { const a = int(1, 9); return asq(`x + ${a} > y`, (x, y) => x + a > y); },
      "1-red-0": () => { const p = int(2, 12), kind = int(0, 2), qv = kind === 0 ? p + int(1, 6) : kind === 1 ? p - int(1, Math.min(6, p)) : p - int(0, Math.min(5, p)); return kind === 2 ? asq(`x < ${qv}`, (x) => x < qv, `x > ${p}`, (x) => x > p, false) : asq(`x > ${qv}`, (x) => x > qv, `x > ${p}`, (x) => x > p, false); },
      "1-red-1": () => { const p = int(6, 15), kind = int(0, 2), qv = kind === 0 ? p - int(1, 5) : kind === 1 ? p + int(1, 6) : p + int(0, 5); return kind === 2 ? asq(`x > ${qv}`, (x) => x > qv, `x < ${p}`, (x) => x < p, false) : asq(`x < ${qv}`, (x) => x < qv, `x < ${p}`, (x) => x < p, false); },
      "1-red-2": () => { const p = int(1, 9), d = R() < 0.5 ? 0 : int(1, 5); return asq(`x > ${p + d}`, (x) => x > p + d, `x > y and y > ${p}`, (x, y) => x > y && y > p); },
      "1-red-3": () => pick([() => asq("2x > x + y", (x, y) => 2 * x > x + y), () => asq("x + y > 2y", (x, y) => x + y > 2 * y), () => asq("2y > x + y", (x, y) => 2 * y > x + y), () => asq("x + x > y + y", (x, y) => x + x > y + y), () => asq("3x > 2x + y", (x, y) => 3 * x > 2 * x + y), () => asq("x + 2y > 3y", (x, y) => x + 2 * y > 3 * y), () => asq("2x + y > x + 2y", (x, y) => 2 * x + y > x + 2 * y), () => asq("x + 2y > 2x + y", (x, y) => x + 2 * y > 2 * x + y)])(),
      "1-red-4": () => { const p = int(2, 8), k = int(2, 4), c = int(1, 9), kind = int(0, 2), base = k * p + c, qv = kind === 0 ? base - int(0, 5) : kind === 1 ? base + int(1, 8) : base - int(0, 5);
        return kind === 2 ? asq(`${KX3(k, c)} < ${qv}`, (x) => k * x + c < qv, `x > ${p}`, (x) => x > p, false) : asq(`${KX3(k, c)} > ${qv}`, (x) => k * x + c > qv, `x > ${p}`, (x) => x > p, false); },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Longer means >, shorter means <. Write each bar as an expression.", look: [/bar/] }, "0-green-1": { how: 1, t: "Adding the same to both sides keeps the symbol.", look: [/symbol/] },
    "0-green-2": { how: 2, t: "Multiplying both sides by the same positive number keeps the symbol.", look: [/symbol/] }, "0-green-3": { how: 1, t: "Taking the same from both sides keeps the symbol.", look: [/symbol/] },
    "0-green-4": { how: 0, t: "Write the inequality from the bars, then take the number off both sides.", look: [/bar/] },
    "0-yellow-0": { how: 2, t: "Divide both sides by the number in front of x.", look: [/What can you say/] }, "0-yellow-1": { how: 1, t: "The same number is added to both sides.", look: [/Complete/] },
    "0-yellow-2": { how: 2, t: "How many times bigger is the new x term? Multiply the number by the same.", look: [/Complete/] }, "0-yellow-3": { how: 1, t: "How much more is added to x? Add the same to the number.", look: [/Complete/] },
    "0-yellow-4": { how: 2, t: "The x term is halved, so halve the number.", look: [/Complete/] },
    "0-red-0": { how: 1, t: "The same number is taken from both sides.", look: [/Complete/] }, "0-red-1": { how: 2, t: "Every term is multiplied by the same number: do it to the other side too.", look: [/Complete/] },
    "0-red-2": { how: 1, t: "Add the two inequalities: the left sides and the right sides.", look: [/and/] }, "0-red-3": { how: 1, t: "Add the two inequalities: the left sides and the right sides.", look: [/and/] },
    "0-red-4": { how: 2, t: "Every term was multiplied by the same number: divide the number by it.", look: [/Complete/] },
    "1-green-0": { how: 0, t: "The same added to both sides: the longer bar stays longer.", look: [/Is/] }, "1-green-1": { how: 0, t: "Both sides multiplied by the same positive number.", look: [/Is/] },
    "1-green-2": { how: 0, t: "The same taken from both sides.", look: [/Is/] }, "1-green-3": { how: 2, t: "With the same change, which side is bigger? Is the symbol the right way round?", look: [/Is/] },
    "1-green-4": { how: 0, t: "Read x > y from the right-hand side.", look: [/Is/] },
    "1-yellow-0": { how: 1, t: "Different pieces: try x much bigger than y, then x and y close together.", look: [/Is/] }, "1-yellow-1": { how: 1, t: "The bigger piece goes on the bigger side.", look: [/Is/] },
    "1-yellow-2": { how: 2, t: "Compare with the same change: x + a > y + a.", look: [/Is/] }, "1-yellow-3": { how: 1, t: "Try x = y + 1, then x much bigger than y.", look: [/Is/] },
    "1-yellow-4": { how: 0, t: "x is already bigger than y, and you add more to x.", look: [/Is/] },
    "1-red-0": { how: 1, t: "Use a number line: which values of x are allowed? Do they all, some, or none fit?", look: [/Is/] }, "1-red-1": { how: 1, t: "Use a number line: which values of x are allowed?", look: [/Is/] },
    "1-red-2": { how: 1, t: "x is bigger than y, and y is bigger than the number.", look: [/Is/] }, "1-red-3": { how: 2, t: "Take the same term off both sides and compare with x > y.", look: [/Is/] },
    "1-red-4": { how: 1, t: "Work out the expression at the boundary, then think about bigger x.", look: [/Is/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Bar model inequalities", intro: "A new question every time. Pick your level.", visLabel: "Show the bar model",
  note: "Easy: derive by adding. Medium: derive by scaling. Hard: how far apart x and y must be.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const k = int(2, 9), m = k * int(2, 9), c = int(1, 12); return { q: `${k}x > ${m}. Complete: ${k}x + ${c} > ?`, ans: m + c, work: `Add ${c} to both sides: ${m} + ${c} = ${m + c}.`, spec: BARS3(Array.from({ length: k }, () => ({ w: m / k + 0.6, t: "x", c: "accent1" })), [{ w: m, t: String(m), c: "accent3" }], `${k}x`, String(m), ">") }; }
    if (level === "medium") { const a = int(2, 5), b = int(1, 9), c = b + int(2, 20), j = int(2, 3); return { q: `${KX3(a, b)} > ${c}. Complete: ${KX3(j * a, j * b)} > ?`, ans: j * c, work: `Every term × ${j}: ${c} × ${j} = ${j * c}.`, spec: BARS3(Array.from({ length: a }, () => ({ w: (c - b) / a + 0.6, t: "x", c: "accent1" })).concat([{ w: b, t: String(b), c: "accent4" }]), [{ w: c, t: String(c), c: "accent3" }], KX3(a, b), String(c), ">") }; }
    const a = int(1, 5), b = a + int(2, 8);
    return { q: `x and y are whole numbers and x > y. x + ${a} > y + ${b} is only sometimes true. What is the smallest value of x − y that makes it true?`, ans: b - a + 1, work: `x + ${a} > y + ${b} means x − y > ${b - a}, so the smallest whole difference is ${b - a + 1}.`, spec: XYB3(b - a + 3, 2, a, b) };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "practice bar model", sub: "Bronze 1 uses this bar model.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }] };

// ---------- Build it up: always, sometimes or never? ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1)), a = i(1, 4), b = a + i(2, 5); return { a, b, X: 20, Y: 1, x: 3, y: 2 }; };
  const s1 = (M) => ({ kind: "pick", label: "The two sides get", options: [{ t: "the same change", v: "s" }, { t: "different changes", v: "d" }], ans: "d", why: () => `+ ${M.a} and + ${M.b}`, hint: "look at the numbers added" });
  const s2 = (M) => ({ kind: "pick", label: `x = ${M.X}, y = ${M.Y}: is ${M.X + M.a} > ${M.Y + M.b}?`, options: [{ t: "True", v: "t" }, { t: "False", v: "f" }], ans: "t", why: () => `${M.X + M.a} > ${M.Y + M.b} ✓`, hint: "compare the two numbers" });
  const s3 = (M) => ({ kind: "pick", label: `x = ${M.x}, y = ${M.y}: is ${M.x + M.a} > ${M.y + M.b}?`, options: [{ t: "True", v: "t" }, { t: "False", v: "f" }], ans: "f", why: () => `${M.x + M.a} > ${M.y + M.b} is false`, hint: "x and y are close now" });
  const s4 = (M) => ({ kind: "pick", label: "So the statement is", options: ASN3.map((t) => ({ t, v: t })), ans: "Sometimes", why: () => "one pair works and one doesn't", hint: "one ✓ and one ✗" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `x > y. Is x + ${M.a} > y + ${M.b} always, sometimes or never true?`, spec: XYB3(9, 6, M.a, M.b), steps: steps(M) }; } });
  return { 1: { title: "always, sometimes or never?", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The change", "New: is it the same change?", (M) => [s1(M)]), card("A pair that works", "New: test a pair", (M) => [s1(M), s2(M)]), card("Decide", "New: a counterexample, then decide", (M) => [s1(M), s2(M), s3(M), s4(M)])] } };
})();

const DRAWQ = false;
