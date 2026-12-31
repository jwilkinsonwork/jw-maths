// U3-L5 Forming inequalities: lesson-specific interactive code (perimeter, length and angles)
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SY3 = ["<", "≤", ">", "≥"];
const OPS3 = { "<": (a, b) => a < b, "≤": (a, b) => a <= b, ">": (a, b) => a > b, "≥": (a, b) => a >= b };
const FLIP3 = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
const FMT3 = (v) => NEG3(+(+v).toFixed(2));
const OKC3 = "#0F6E5C";
const KX3 = (k, c = 0, v = "x") => `${k === 1 ? "" : k}${v}${c > 0 ? ` + ${c}` : c < 0 ? ` − ${-c}` : ""}`;
const SET3 = (sym, n) => (sym === ">" ? GT(n) : sym === "≥" ? GE(n) : sym === "<" ? LT(n) : LE(n));
// words and their symbols
const WORDS3 = [["less than", "<"], ["at most", "≤"], ["no more than", "≤"], ["more than", ">"], ["at least", "≥"], ["no less than", "≥"]];
const LWORDS3 = [["shorter than", "<"], ["at most", "≤"], ["longer than", ">"], ["at least", "≥"], ["less than", "<"], ["more than", ">"]];
// diagrams: a rectangle with its sides labelled, and a triangle with its angles labelled
const RECT5 = (wt, ht, w = 6, h = 3.2) => POLY([[0, 0], [w, 0], [w, h], [0, h]], { sides: [{ i: 0, t: wt }, { i: 1, t: ht }, { i: 2, t: wt }, { i: 3, t: ht }] });
const TRIPTS5 = (A, B, base = 6) => { const a = (A * Math.PI) / 180, b = (B * Math.PI) / 180, t = (base * Math.sin(b)) / Math.sin(a + b); return [[0, 0], [base, 0], [+(t * Math.cos(a)).toFixed(4), +(t * Math.sin(a)).toFixed(4)]]; };
const TRIA5 = (A, B, labs) => { const P = TRIPTS5(A, B), C = ["#0F9D8A", "#C26A12", "#4A6CF7"]; return CIRC({ segs: [0, 1, 2].map((i) => ({ a: P[i], b: P[(i + 1) % 3] })), angs: [0, 1, 2].filter((i) => labs[i]).map((i) => ({ at: P[i], a: P[(i + 1) % 3], b: P[(i + 2) % 3], t: labs[i], c: C[i], r: 2.0 })), aspect: 1.4 }); };

// ---------- explorer: the shape stretcher ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const STEPS = [
    { t: "A perimeter", kind: "rect", w: (x) => x, h: (x) => x + 3, wt: "x", ht: "x + 3", q: "the perimeter", e: "4x + 6", f: (x) => 4 * x + 6, sym: "<", lim: 30, words: "The perimeter is less than 30 cm.", min: 0.5, max: 12, step: 0.5, b: 6, set: BTW(0, true, 6, true), win: "4x + 6 < 30 gives x < 6. A length can't be 0 or negative, so 0 < x < 6." },
    { t: "Sides with x", kind: "tri", s: (x) => [x, x + 2, 2 * x], st: ["x", "x + 2", "2x"], q: "the perimeter", e: "4x + 2", f: (x) => 4 * x + 2, sym: "≤", lim: 26, words: "The perimeter is at most 26 cm.", min: 1.5, max: 10, step: 0.5, b: 6, set: BTW(1, true, 6, false), win: "4x + 2 ≤ 26 gives x ≤ 6, and ‘at most’ keeps 6 in. (Below x = 1 the sides can't make a triangle.)" },
    { t: "An obtuse angle", kind: "ang", A: (x) => x, B: (x) => 2 * x, labs: ["x", "2x", "180 − 3x"], q: "the third angle", e: "180 − 3x", f: (x) => 180 - 3 * x, sym: ">", lim: 90, words: "The third angle is obtuse.", min: 10, max: 55, step: 1, b: 30, set: BTW(0, true, 30, true), win: "180 − 3x > 90. Add 3x to both sides: 90 > 3x. Divide by 3: x < 30. As x grows, the third angle shrinks." },
    { t: "An acute angle", kind: "ang", A: (x) => x, B: (x) => x, labs: ["x", "x", "180 − 2x"], q: "the top angle", e: "180 − 2x", f: (x) => 180 - 2 * x, sym: "<", lim: 90, words: "The top angle is acute.", min: 15, max: 80, step: 1, b: 45, set: BTW(45, true, 90, true), win: "180 − 2x < 90 gives x > 45. The base angles must also leave room for the top angle, so 45 < x < 90." },
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div style="display:flex;gap:14px;align-items:baseline;flex-wrap:wrap;background:#FFF8E6;border-radius:14px;padding:8px 14px"><span data-words style="font-size:24px;font-weight:900"></span><span data-calc style="font-size:20px;font-weight:700;color:#4B5563"></span></div>
      <div data-g style="background:#fff;border-radius:16px;padding:4px;margin-top:8px"></div>
      <div style="display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:6px;font-size:20px;font-weight:800">
        <label>x = <input data-v type="range" style="width:240px;vertical-align:middle"></label><span data-vv style="min-width:3em"></span>
        <button type="button" data-b2="test">Test this value</button></div>
      <div data-chips style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:8px;min-height:34px"></div><div data-sol style="margin-top:6px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:17px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:4em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b2="next">Next step</button><button type="button" data-b2="free">Skip to free play</button><button type="button" data-b2="show">Show the values of x</button><button type="button" data-b2="new">New shape</button><button type="button" data-b2="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), slider = q("[data-v]");
  let step = 0, freeMode = false, P = null, tested = [], shown = false, fb = "";
  function load(p) { P = p; tested = []; shown = false; fb = ""; slider.min = p.min; slider.max = p.max; slider.step = p.step; slider.value = p.kind === "ang" ? Math.round(p.min + (p.max - p.min) / 3) : Math.max(p.min, Math.round(p.b / 2)); }
  const val = () => +slider.value, ok = (x) => OPS3[P.sym](P.f(x), P.lim);
  const met = () => tested.length >= 3 && tested.some((t) => t.in) && tested.some((t) => !t.in) && tested.some((t) => t.v === P.b);
  function svg() {
    const x = val(), W = 560, H = 180, HALO = `paint-order="stroke" stroke="#fff" stroke-width="5" stroke-linejoin="round"`;
    let g = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="Shape with x = ${FMT3(x)}">`, pts, labs = [];
    if (P.kind === "rect") { const w = P.w(x), h = P.h(x), u = Math.min(330 / Math.max(P.w(P.max), 1), 120 / Math.max(P.h(P.max), 1)); pts = [[0, 0], [w * u, 0], [w * u, h * u], [0, h * u]]; labs = [[`${P.wt} = ${FMT3(w)}`, 0], [`${P.ht} = ${FMT3(h)}`, 1]]; }
    else if (P.kind === "tri") { const [a, b, c] = P.s(x), A = Math.acos(Math.max(-1, Math.min(1, (a * a + c * c - b * b) / (2 * a * c)))), u = 330 / P.s(P.max)[2]; pts = [[0, 0], [c * u, 0], [a * u * Math.cos(A), a * u * Math.sin(A)]]; labs = [[`2x = ${FMT3(c)}`, 0], [`x + 2 = ${FMT3(b)}`, 1], [`x = ${FMT3(a)}`, 2]]; }
    else pts = TRIPTS5(P.A(x), P.B(x), 6).map(([px, py]) => [px * 60, py * 60]);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2, sc = Math.min(1, 380 / (Math.max(...xs) - Math.min(...xs) || 1), 120 / (Math.max(...ys) - Math.min(...ys) || 1));
    const Pp = pts.map(([px, py]) => [W / 2 + (px - mx) * sc, H / 2 - (py - my) * sc]), cx = Pp.reduce((s0, p) => s0 + p[0], 0) / Pp.length, cy = Pp.reduce((s0, p) => s0 + p[1], 0) / Pp.length;
    const anchor = (dx) => (dx > 0.35 ? "start" : dx < -0.35 ? "end" : "middle");
    g += `<polygon points="${Pp.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="${ok(x) ? "#E6F7F1" : "#FDECEF"}" stroke="#23264A" stroke-width="3" stroke-linejoin="round"/>`;
    if (P.kind === "ang") { const vals = [P.A(x), P.B(x), 180 - P.A(x) - P.B(x)], C = ["#0F9D8A", "#C26A12", "#4A6CF7"];
      Pp.forEach((p, i) => { const a = Pp[(i + 1) % 3], b = Pp[(i + 2) % 3], r = 22, ang = (q) => Math.atan2(q[1] - p[1], q[0] - p[0]), t1 = ang(a), t2 = ang(b);
        let d = t2 - t1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
        g += `<path d="M ${(p[0] + r * Math.cos(t1)).toFixed(1)} ${(p[1] + r * Math.sin(t1)).toFixed(1)} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${(p[0] + r * Math.cos(t2)).toFixed(1)} ${(p[1] + r * Math.sin(t2)).toFixed(1)}" fill="none" stroke="${C[i]}" stroke-width="4"/>`;
        const ux = p[0] - cx, uy = p[1] - cy, L = Math.hypot(ux, uy) || 1, nx = ux / L, ny = uy / L;
        g += `<text x="${(p[0] + nx * 14).toFixed(1)}" y="${(p[1] + ny * 14 + (ny > 0.3 ? 16 : ny < -0.3 ? -4 : 6)).toFixed(1)}" text-anchor="${anchor(nx)}" font-size="17" font-weight="900" fill="${C[i]}" ${HALO}>${esc(P.labs[i])} = ${FMT3(vals[i])}°</text>`; }); }
    else labs.forEach(([t, i]) => { const a = Pp[i], b = Pp[(i + 1) % Pp.length], mx2 = (a[0] + b[0]) / 2, my2 = (a[1] + b[1]) / 2, ex = b[0] - a[0], ey = b[1] - a[1], L = Math.hypot(ex, ey) || 1;
      let nx = -ey / L, ny = ex / L; if (nx * (mx2 - cx) + ny * (my2 - cy) < 0) { nx = -nx; ny = -ny; }
      g += `<text x="${(mx2 + nx * 10).toFixed(1)}" y="${(my2 + ny * 10 + (ny > 0.3 ? 16 : ny < -0.3 ? -4 : 6)).toFixed(1)}" text-anchor="${anchor(nx)}" font-size="17" font-weight="900" fill="#23264A" ${HALO}>${esc(t)}</text>`; });
    return g + `</svg>`; }
  function render() {
    const x = val(), v = P.f(x);
    q("[data-words]").innerHTML = tex(P.words); q("[data-calc]").innerHTML = tex(`${P.q}: ${P.e} = ${FMT3(v)}; ${FMT3(v)} ${P.sym} ${P.lim}? ${ok(x) ? "✓" : "✗"}`); q("[data-g]").innerHTML = svg(); q("[data-vv]").textContent = FMT3(x);
    q("[data-chips]").innerHTML = tested.map((t) => `<span style="padding:4px 10px;border-radius:999px;font-size:16px;font-weight:800;${t.in ? "background:#D6F5EC;color:#0F6E5C" : "background:#FDE2E6;color:#A3243A"}">${FMT3(t.v)} ${t.in ? "✓" : "✗"}</span>`).join("");
    q("[data-sol]").innerHTML = shown ? graph(P.kind === "ang" ? INL(Math.floor((P.set.a ?? 0) / 10) * 10 - 10, Math.ceil(P.set.b / 10) * 10 + 10, [P.set], { step: 10, minor: 5 }) : INL(Math.floor(P.set.a ?? 0) - 1, Math.ceil(P.set.b ?? P.b + 4) + 1, [P.set]), 360) : "";
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Write the inequality, predict the values of x, then test to check." : shown ? "Read the set of values. Then press Next step." : "Slide x and test at least 3 values: some that work, some that don't, and the boundary.";
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !shown; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="show"]').style.display = freeMode ? "" : "none"; q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; }
  function test() {
    const x = val(), inn = ok(x), v = P.f(x); if (!tested.some((t) => t.v === x)) tested.push({ v: x, in: inn });
    fb = `${inn ? "✓" : "✗"} x = <b>${FMT3(x)}</b>: ${P.q} is ${tex(`${FMT3(v)}`)}${P.kind === "ang" ? "°" : " cm"}, and ${tex(`${FMT3(v)} ${P.sym} ${P.lim}`)} is ${inn ? "true" : "false"}.${v === P.lim ? ` That's the boundary.` : ""}`;
    if (!freeMode && !shown && met()) { shown = true; fb += `<br><b>${tex(P.win)}</b>`; } }
  const rnd = () => { const R = Math.random, i = (a, b) => a + Math.floor(R() * (b - a + 1)), k = i(0, 2);
    if (k === 0) { const a = i(1, 6), b = i(3, 9), sym = SY3[i(0, 3)], lim = 4 * b + 2 * a, wd = WORDS3.find((w) => w[1] === sym)[0]; return { kind: "rect", w: (x) => x, h: (x) => x + a, wt: "x", ht: `x + ${a}`, q: "the perimeter", e: `4x + ${2 * a}`, f: (x) => 4 * x + 2 * a, sym, lim, words: `The perimeter is ${wd} ${lim} cm.`, min: 0.5, max: 2 * b, step: 0.5, b, set: sym === "<" || sym === "≤" ? BTW(0, true, b, sym === "<") : (sym === ">" ? GT(b) : GE(b)), win: "" }; }
    const kk = i(2, 4), up = R() < 0.5, b = 90 / (kk + 1); if (!Number.isInteger(b)) return rnd();
    return { kind: "ang", A: (x) => x, B: (x) => kk * x, labs: ["x", `${kk}x`, `180 − ${kk + 1}x`], q: "the third angle", e: `180 − ${kk + 1}x`, f: (x) => 180 - (kk + 1) * x, sym: up ? ">" : "<", lim: 90, words: `The third angle is ${up ? "obtuse" : "acute"}.`, min: Math.ceil(30 / (kk + 1)), max: Math.floor(165 / (kk + 1)), step: 1, b, set: up ? BTW(0, true, b, true) : BTW(b, true, +(180 / (kk + 1)).toFixed(2), true), win: "" }; };
  slider.addEventListener("input", render);
  host.querySelectorAll("[data-b2]").forEach((el) => (el.onclick = () => { const k = el.dataset.b2;
    if (k === "test") test();
    if (k === "show") { shown = true; fb = `The values of x: ${tex(INEQ3(P.set))}.`; }
    if (k === "next" && shown) { step++; if (step >= STEPS.length) { freeMode = true; load(rnd()); } else load(STEPS[step]); }
    if (k === "free") { freeMode = true; load(rnd()); }
    if (k === "new") load(rnd());
    if (k === "guide") { freeMode = false; step = 0; load(STEPS[0]); }
    render(); }));
  load(STEPS[0]); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  perimeter: (t) => { const k = 1 + (Math.floor(t / 1.1) % 4); return { spec: RECT5("x", "5"), cap: k < 4 ? `x + 5 + x + 5${k > 1 ? " = 2x + 10" : ""}` : "perimeter: 2x + 10" }; },
  "acute angle": (t) => { const k = 1 + (Math.floor(t / 1) % 4), x = 10 * k; return { spec: TRIA5(3 * x, 60, [`${3 * x}°`, "60°", ""]), cap: `3x with x = ${x}: ${3 * x}° ${3 * x < 90 ? "< 90°, acute" : "is not acute"}` }; },
  "obtuse angle": (t) => { const k = Math.floor(t / 1.2) % 3, x = [20, 30, 40][k], c = 180 - 3 * x; return { spec: TRIA5(x, 2 * x, ["x", "2x", `${c}°`]), cap: `x = ${x}: third angle ${c}°, ${c > 90 ? "obtuse" : c === 90 ? "a right angle" : "acute"}` }; },
  "at least": (t) => { const k = Math.floor(t / 1.2) % 2; return { spec: INL(16, 24, [GE(20)]), cap: k ? "20 is allowed: ≥" : "at least 20: P ≥ 20" }; },
  "at most": (t) => { const k = Math.floor(t / 1.2) % 2; return { spec: INL(36, 44, [LE(40)]), cap: k ? "40 is allowed: ≤" : "at most 40: P ≤ 40" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  perim: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: RECT5("x", "x + 3"), step: ["perimeter: 4x + 6", "less than 30: 4x + 6 < 30", "x < 6"][k], cap: ["add every side", "choose the symbol", "solve"][k] }; },
  angles: (t) => { const k = Math.floor(t / 1.3) % 3; return { spec: TRIA5(30, 60, ["x", "2x", k ? "180 − 3x" : "?"]), step: ["third angle?", "obtuse: 180 − 3x > 90", "x < 30"][k], cap: ["angles add to 180°", "obtuse means > 90°", "add 3x, then divide"][k] }; },
};

// ---------- similar questions ----------
const C3 = (sym, label = "x") => ({ t: "choice", opts: SY3, v: SY3.indexOf(sym), label });
const N3 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const PICK3 = (opts, v, label) => ({ t: "choice", opts, v, label });
const SOLP3 = (sym, n, label = "x") => [C3(sym, label), N3(n, "number")];
const TWO3 = (lo, hi) => [N3(lo, "Left end"), N3(hi, "Right end")];
const NAMES3 = ["Sam", "Kim", "Raj", "Ella", "Leo", "Mia", "Zoe", "Ali"];
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const shuf = (arr, good) => { const o = arr.map((x) => [R(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]); return { opts: o, v: o.indexOf(good) }; };
    // a·x + c sym lim, answer x sym' bnd (a may be negative: the symbol turns round)
    const solve = (a, c, sym, lim) => { const b = (lim - c) / a; return { b, s: a > 0 ? sym : FLIP3[sym] }; };
    const G = {
      "0-green-0": () => { const a = int(3, 9), o = shuf([`2x + ${2 * a}`, `x + ${a}`, `${a}x`, `2x + ${a}`], `2x + ${2 * a}`); return { q: `The rectangle is x cm by ${a} cm. Which expression is its perimeter?`, a: `2x + ${2 * a}`, parts: [PICK3(o.opts, o.v, "Perimeter")], graph: RECT5("x cm", `${a} cm`) }; },
      "0-green-1": () => { const a = int(3, 9), b = int(3, 12), [w, sym] = pick(WORDS3), P = 2 * b + 2 * a; return { q: `A rectangle is x cm by ${a} cm. Its perimeter is ${w} ${P} cm. Write and solve an inequality for x.`, a: `2x + ${2 * a} ${sym} ${P}, so x ${sym} ${b}`, parts: SOLP3(sym, b), graph: RECT5("x cm", `${a} cm`) }; },
      "0-green-2": () => { const b = int(3, 15), [w, sym] = pick(WORDS3); return { q: `A square has side x cm. Its perimeter is ${w} ${4 * b} cm. Solve 4x ${sym} ${4 * b}.`, a: `x ${sym} ${b}`, parts: SOLP3(sym, b) }; },
      "0-green-3": () => { const n = int(2, 20), [w, sym] = pick(WORDS3), v = pick(["x", "y", "n"]); return { q: `Write ‘${v} is ${w} ${n}’ as an inequality.`, a: `${v} ${sym} ${n}`, parts: SOLP3(sym, n, v) }; },
      "0-green-4": () => { const a = int(1, 9), b = int(2, 9), [w, sym] = pick(LWORDS3); return { q: `A pole is (x + ${a}) metres long. It is ${w} ${a + b} metres. Solve the inequality.`, a: `x ${sym} ${b}`, parts: SOLP3(sym, b) }; },
      "0-yellow-0": () => { const a = int(1, 8), b = int(2, 10), [w, sym] = pick(WORDS3), P = 4 * b + 2 * a; return { q: `A rectangle is x cm by (x + ${a}) cm. Its perimeter is ${w} ${P} cm. Solve for x.`, a: `4x + ${2 * a} ${sym} ${P}, so x ${sym} ${b}`, parts: SOLP3(sym, b) }; },
      "0-yellow-1": () => { const a = int(1, 6), b = int(2, 10), [w, sym] = pick(WORDS3), P = 4 * b + a; return { q: `A triangle has sides x, x + ${a} and 2x. Its perimeter is ${w} ${P}. Solve for x.`, a: `4x + ${a} ${sym} ${P}, so x ${sym} ${b}`, parts: SOLP3(sym, b) }; },
      "0-yellow-2": () => { const a = int(1, 4), b = int(a + 2, 12), [w, sym] = pick(WORDS3), P = 4 * (b - a); return { q: `A square has side (x − ${a}) cm. Its perimeter is ${w} ${P} cm. Solve for x.`, a: `4(x − ${a}) ${sym} ${P}, so x ${sym} ${b}`, parts: SOLP3(sym, b) }; },
      "0-yellow-3": () => { const base = int(2, 12), m = int(Math.floor(base / 2) + 1, 15), P = 2 * m + base; return { q: `An isosceles triangle has sides x cm, x cm and ${base} cm. Its perimeter is at most ${P} cm. Find the largest x.`, a: String(m), parts: [N3(m, "Largest x")] }; },
      "0-yellow-4": () => { const a = int(1, 5), b = int(3, 10), L = 4 * b + a; return { q: `A rope is cut into lengths x, x and (2x + ${a}) metres. It is shorter than ${L} metres. Solve for x.`, a: `4x + ${a} < ${L}, so x < ${b}`, parts: SOLP3("<", b) }; },
      "0-red-0": () => { const a = int(1, 6), P = int(20, 60), w = Math.floor((P - 2 * a) / 4); return { q: `A rectangle's length is ${a} cm more than its width w. Its perimeter is at most ${P} cm. Find the greatest whole-number w.`, a: String(w), parts: [N3(w, "Width")] }; },
      "0-red-1": () => { const a = int(1, 5), bb = int(1, 3), b = int(bb + 2, 10), [w, sym] = pick(WORDS3), P = 2 * (3 * b + a - bb); return { q: `A rectangle is (2x + ${a}) cm by (x − ${bb}) cm. Its perimeter is ${w} ${P} cm. Solve for x.`, a: `${KX3(6, 2 * (a - bb))} ${sym} ${P}, so x ${sym} ${b}`, parts: SOLP3(sym, b) }; },
      "0-red-2": () => { const k = int(2, 4), b = int(2, 9), c = int(1, Math.min(5, k * b - 1)), neg = R() < 0.5, side = neg ? k * b - c : k * b + c, [w, sym] = pick(WORDS3), P = 3 * side, ex = KX3(k, neg ? -c : c); return { q: `An equilateral triangle has side (${ex}) cm. Its perimeter is ${w} ${P} cm. Solve for x.`, a: `3(${ex}) ${sym} ${P}, so x ${sym} ${b}`, parts: SOLP3(sym, b) }; },
      "0-red-3": () => { const [n, name] = pick([[5, "pentagon"], [6, "hexagon"], [8, "octagon"]]), a = int(1, 5), b = int(2, 9), [w, sym] = pick(WORDS3), P = n * (b + a); return { q: `A regular ${name} has side (x + ${a}) cm. Its perimeter is ${w} ${P} cm. Solve for x.`, a: `${n}(x + ${a}) ${sym} ${P}, so x ${sym} ${b}`, parts: SOLP3(sym, b) }; },
      "0-red-4": () => { const nm = pick(NAMES3), k = int(2, 3), c = int(2, 6), x = int(5, 15), B = c * 2 * (1 + k) * x + int(0, c * 2 * (1 + k) - 1); return { q: `A garden is x by ${k}x metres. Fencing all round costs £${c} a metre, and ${nm} has at most £${B}. Find the greatest whole-number x.`, a: String(x), parts: [N3(x, "x")] }; },
      "1-green-0": () => { const k = int(2, 6), x = Math.min(20, Math.floor(150 / (k + 1)) - 5), o = shuf([`180 − ${k + 1}x`, `180 − ${k}x`, `${k + 1}x − 180`, `90 − ${k + 1}x`], `180 − ${k + 1}x`); return { q: `The triangle's angles are x, ${k}x and a third angle. Which expression is the third angle?`, a: `180 − ${k + 1}x`, parts: [PICK3(o.opts, o.v, "Third angle")], graph: TRIA5(x, k * x, ["x", `${k}x`, "?"]) }; },
      "1-green-1": () => { const k = pick([2, 3, 5, 6, 9, 10, 15, 18]); return { q: `An angle of ${k}x is acute. Write and solve an inequality for x.`, a: `${k}x < 90, so x < ${FMT3(90 / k)}`, parts: SOLP3("<", 90 / k) }; },
      "1-green-2": () => { const a = int(5, 60); return { q: `An angle of (x + ${a})° is obtuse. What is the smallest whole-number value of x?`, a: String(91 - a), parts: [N3(91 - a, "x")] }; },
      "1-green-3": () => { const n = 10 * int(2, 17), [w, sym] = pick(WORDS3), v = pick(["x", "y", "w"]); return { q: `Write ‘angle ${v} is ${w} ${n}°’ as an inequality.`, a: `${v} ${sym} ${n}`, parts: SOLP3(sym, n, v) }; },
      "1-green-4": () => { const n = 10 * int(3, 15), [w, sym] = pick([["more than", ">"], ["less than", "<"]]); return { q: `Angles x and y lie on a straight line. x is ${w} ${n}°. Write an inequality for y.`, a: `y ${FLIP3[sym]} ${180 - n}`, parts: SOLP3(FLIP3[sym], 180 - n, "y") }; },
      "1-yellow-0": () => { const k = pick([2, 3, 5, 8, 9]), up = R() < 0.5, S = solve(-(k + 1), 180, up ? ">" : "<", 90); return { q: `A triangle has angles x, ${k}x and a third angle. The third angle is ${up ? "obtuse" : "acute"}. Solve for x.`, a: `180 − ${k + 1}x ${up ? ">" : "<"} 90, so x ${S.s} ${FMT3(S.b)}`, parts: SOLP3(S.s, S.b) }; },
      "1-yellow-1": () => { const k = pick([2, 3, 4, 5, 6, 7, 8]), v = Math.ceil(90 / k) - 1; return { q: `Two angles on a straight line are ${k}x and y. ${k}x is acute. What is the largest whole-number x?`, a: String(v), parts: [N3(v, "x")] }; },
      "1-yellow-2": () => { const a = 10 * int(1, 4), m = 10 * int(3, 9), [w, sym] = pick([["more than", ">"], ["less than", "<"], ["at least", "≥"], ["at most", "≤"]]), S = solve(-2, 180 - a, sym, m); if (S.b <= 0) return null; return { q: `A triangle has angles x, x + ${a} and a third angle. The third angle is ${w} ${m}°. Solve for x.`, a: `${180 - a} − 2x ${sym} ${m}, so x ${S.s} ${FMT3(S.b)}`, parts: SOLP3(S.s, S.b) }; },
      "1-yellow-3": () => { const up = R() < 0.5, m = 10 * int(4, 14), w = m === 90 ? (up ? "obtuse" : "acute") : `${up ? "more" : "less"} than ${m}°`, b = (180 - m) / 2; return { q: `An isosceles triangle has base angles of x. The top angle is ${w}. Solve for x.`, a: `180 − 2x ${up ? ">" : "<"} ${m}, so x ${up ? "<" : ">"} ${b}`, parts: SOLP3(up ? "<" : ">", b) }; },
      "1-yellow-4": () => { const p = int(1, 3), qq = int(p + 1, 5), m = 10 * int(2, 6), [w, sym] = pick([["at least", "≥"], ["at most", "≤"], ["more than", ">"], ["less than", "<"]]), S = solve(-(p + qq), 180, sym, m); if (!Number.isInteger(2 * S.b)) return null; return { q: `Two angles of a triangle are ${KX3(p)} and ${qq}x. The third angle is ${w} ${m}°. Solve for x.`, a: `180 − ${p + qq}x ${sym} ${m}, so x ${S.s} ${FMT3(S.b)}`, parts: SOLP3(S.s, S.b) }; },
      "1-red-0": () => { const k = pick([2, 3, 4, 5, 8, 9]), lo = 90 / (k + 1), hi = 90 / k; return { q: `A triangle has angles x, ${k}x and a third angle. All three are acute. Find the values of x.`, a: `${FMT3(lo)} < x < ${FMT3(hi)}`, parts: TWO3(lo, hi) }; },
      "1-red-1": () => { const a = 2 * int(1, 20), v = (90 - a) / 2 + 1; return { q: `Angles on a straight line are (2x + ${a})° and y. y is acute. Find the smallest whole-number x.`, a: String(v), parts: [N3(v, "x")] }; },
      "1-red-2": () => { const k = pick([2, 4, 5]), m = 10 * int(3, 8), [w, sym] = pick([["more than", ">"], ["less than", "<"]]), S = solve(-k / 2, 90, sym, m); if (S.b <= 0) return null; return { q: `An isosceles triangle has top angle ${k}x. Each base angle is ${w} ${m}°. Solve for x.`, a: `90 − ${k === 2 ? "" : FMT3(k / 2)}x ${sym} ${m}, so x ${S.s} ${FMT3(S.b)}`, parts: SOLP3(S.s, S.b) }; },
      "1-red-3": () => { const a = 10 * int(1, 7); return { q: `Two angles of a triangle are ${a}° and x. The third angle is obtuse. Find the values of x.`, a: `0 < x < ${90 - a}`, parts: TWO3(0, 90 - a) }; },
      "1-red-4": () => { const p = int(1, 3), qq = int(p + 1, 5), m = 10 * int(5, 20), [w, sym] = pick([["more than", ">"], ["less than", "<"], ["at least", "≥"]]), S = solve(-(p + qq), 360, sym, m); if (!Number.isInteger(2 * S.b)) return null; return { q: `Angles around a point are ${KX3(p)}, ${qq}x and an angle of ${w} ${m}°. Solve for x.`, a: `360 − ${p + qq}x ${sym} ${m}, so x ${S.s} ${FMT3(S.b)}`, parts: SOLP3(S.s, S.b) }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 1, t: "Add all four sides: two lengths and two widths.", look: [/perimeter/] }, "0-green-1": { how: 1, t: "Perimeter first, then the symbol from the words, then solve.", look: [/perimeter/] },
    "0-green-2": { how: 1, t: "Divide both sides by 4.", look: [/Solve/] }, "0-green-3": { how: 0, t: "‘At most’ and ‘no more than’ are ≤; ‘at least’ and ‘no less than’ are ≥.", look: [/Write/] },
    "0-green-4": { how: 0, t: "Take the number off both sides.", look: [/long/] },
    "0-yellow-0": { how: 2, t: "Add all four sides and collect the x terms.", look: [/perimeter/] }, "0-yellow-1": { how: 2, t: "Add the three sides, collect, then solve.", look: [/perimeter/] },
    "0-yellow-2": { how: 1, t: "Perimeter: 4 lots of the side. Divide by 4 first.", look: [/square/] }, "0-yellow-3": { how: 1, t: "Two equal sides plus the base: solve, then take the largest x.", look: [/isosceles/] },
    "0-yellow-4": { how: 2, t: "Add the three pieces, then solve.", look: [/rope/] },
    "0-red-0": { how: 2, t: "Write the length with w, add all four sides, solve, then round down.", look: [/width/] }, "0-red-1": { how: 2, t: "Add all four sides and collect: 2 lots of each side.", look: [/perimeter/] },
    "0-red-2": { how: 1, t: "An equilateral triangle has 3 equal sides: perimeter is 3 lots of the side. Divide by 3 first.", look: [/equilateral/] }, "0-red-3": { how: 1, t: "A regular shape: the number of sides × the side.", look: [/regular/] },
    "0-red-4": { how: 1, t: "Perimeter × cost per metre must be at most the money.", look: [/Fencing/] },
    "1-green-0": { how: 1, t: "The three angles add to 180°: take the other two away from 180.", look: [/third angle/] }, "1-green-1": { how: 0, t: "Acute: less than 90°. Then divide.", look: [/acute/] },
    "1-green-2": { how: 0, t: "Obtuse: more than 90°. Is 90 itself allowed?", look: [/obtuse/] }, "1-green-3": { how: 0, t: "Choose the symbol from the words.", look: [/Write/] },
    "1-green-4": { how: 2, t: "x and y add to 180°. If x is big, y is small.", look: [/straight line/] },
    "1-yellow-0": { how: 1, t: "Write the third angle, then add the x term to both sides.", look: [/third angle/] }, "1-yellow-1": { how: 2, t: "Acute: less than 90°. Solve, then step down to a whole number.", look: [/acute/] },
    "1-yellow-2": { how: 1, t: "Third angle: 180 take away the other two. Then solve.", look: [/third angle/] }, "1-yellow-3": { how: 1, t: "Top angle: 180 − 2x.", look: [/isosceles/] },
    "1-yellow-4": { how: 1, t: "Third angle: 180 take away both. Add the x term to both sides.", look: [/third angle/] },
    "1-red-0": { how: 1, t: "Two facts: the biggest x angle is acute, and the third angle is acute.", look: [/acute/] }, "1-red-1": { how: 2, t: "y is 180 take away the other angle. Acute: less than 90°. Solve, then step up to a whole number.", look: [/acute/] },
    "1-red-2": { how: 1, t: "Each base angle is half of what's left: (180 − top) ÷ 2.", look: [/base angle/] }, "1-red-3": { how: 1, t: "Third angle: 180 take away the other two. Obtuse means more than 90°, and x is an angle, so more than 0.", look: [/obtuse/] },
    "1-red-4": { how: 1, t: "Angles around a point add to 360°.", look: [/around a point/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Forming inequalities", intro: "A new question every time. Pick your level.", visLabel: "Show the diagram",
  note: "Easy: the boundary from a perimeter. Medium: the greatest whole number from a perimeter. Hard: the boundary from an angle fact.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const a = int(2, 9), b = int(3, 12), P = 2 * a + 2 * b; return { q: `A rectangle is x cm by ${a} cm. Its perimeter is less than ${P} cm. Solve for x: what is the boundary?`, ans: b, work: `2x + ${2 * a} < ${P}, so 2x < ${2 * b} and x < ${b}.`, spec: RECT5("x cm", `${a} cm`) }; }
    if (level === "medium") { const a = int(1, 6), P = int(24, 70), w = Math.floor((P - 2 * a) / 4); return { q: `A rectangle is x cm by (x + ${a}) cm. Its perimeter is at most ${P} cm. What is the greatest whole-number value of x?`, ans: w, work: `4x + ${2 * a} ≤ ${P}, so x ≤ ${FMT3((P - 2 * a) / 4)}: ${w}.`, spec: RECT5("x", `x + ${a}`) }; }
    const k = [2, 3, 5, 8][int(0, 3)], up = R() < 0.5, b = 90 / (k + 1);
    return { q: `A triangle has angles x, ${k}x and a third angle. The third angle is ${up ? "obtuse" : "acute"}. What is the boundary value of x?`, ans: +b.toFixed(2), work: `180 − ${k + 1}x ${up ? ">" : "<"} 90, so 90 ${up ? ">" : "<"} ${k + 1}x and x ${up ? "<" : ">"} ${FMT3(b)}.`, spec: TRIA5(Math.min(25, b), k * Math.min(25, b), ["x", `${k}x`, "?"]) };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "practice diagram", sub: "Bronze 3 uses this rectangle.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }] };

// ---------- Build it up: an angle inequality ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), k = [2, 3, 5][Math.floor(R() * 3)], up = R() < 0.5; return { k, up, b: 90 / (k + 1) }; };
  const s1 = (M) => ({ kind: "pick", label: "The third angle is", options: [{ t: `180 − ${M.k + 1}x`, v: "a" }, { t: `180 − ${M.k}x`, v: "b" }, { t: `${M.k + 1}x − 180`, v: "c" }], ans: "a", why: () => `180 − x − ${M.k}x = 180 − ${M.k + 1}x`, hint: "the angles add to 180°" });
  const s2 = (M) => ({ kind: "pick", label: `It is ${M.up ? "obtuse" : "acute"}, so`, options: SY3.map((s) => ({ t: `180 − ${M.k + 1}x ${s} 90`, v: s })), ans: M.up ? ">" : "<", why: () => (M.up ? "obtuse: more than 90°" : "acute: less than 90°"), hint: "obtuse > 90; acute < 90" });
  const s3 = (M) => ({ kind: "num", ans: M.b, label: `Add ${M.k + 1}x to both sides, then divide: the boundary is x =`, why: () => `90 = ${M.k + 1}x, x = ${FMT3(M.b)}`, hint: `90 ÷ ${M.k + 1}` });
  const s4 = (M) => ({ kind: "pick", label: "So x is", options: [{ t: `less than ${FMT3(M.b)}`, v: "l" }, { t: `more than ${FMT3(M.b)}`, v: "m" }], ans: M.up ? "l" : "m", why: () => (M.up ? `a bigger x makes the third angle smaller: x < ${FMT3(M.b)}` : `x > ${FMT3(M.b)}`), hint: "test a value: x = 1?" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A triangle has angles x, ${M.k}x and a third angle. The third angle is ${M.up ? "obtuse" : "acute"}. Find the values of x.`, spec: TRIA5(Math.min(20, M.b), M.k * Math.min(20, M.b), ["x", `${M.k}x`, "?"]), steps: steps(M) }; } });
  return { 1: { title: "an angle inequality", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The third angle", "New: write it with x", (M) => [s1(M)]), card("The inequality", "New: turn the fact into a symbol", (M) => [s1(M), s2(M)]), card("Solve", "New: the boundary and which side", (M) => [s1(M), s2(M), s3(M), s4(M)])] } };
})();

const DRAWQ = false;
