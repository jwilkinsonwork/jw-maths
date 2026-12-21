// U2-L7 Solving geometric problems using linear equations: lesson-specific interactive code
const SEEDB7 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const MNB7 = (v) => (v < 0 ? "−" + -v : String(v));
// a x + b written the way students see it: 2x + 20, x, 3x − 30, 40°
const EXB7 = (a, b, v = "x") => { const t = a === 0 ? "" : a === 1 ? v : a + v; if (!t) return b + "°"; if (!b) return t; return `${t} ${b > 0 ? "+" : "−"} ${Math.abs(b)}`; };
// ---------- angle diagrams (the same specs as the Python helpers) ----------
const COLB7 = ["#0F9D8A", "#C26A12", "#4A6CF7", "#B5478C"];
const RB7 = (d, r = 3.4) => [+(r * Math.cos((d * Math.PI) / 180)).toFixed(4), +(r * Math.sin((d * Math.PI) / 180)).toFixed(4)];
const ANB7 = (c, a, b, t, i, r) => ({ at: c, a, b, t, c: COLB7[i % 4], ...(t === "90°" ? { right: true } : {}), ...(r ? { r } : {}) });
const DOTB7 = [{ n: "O", at: [0, 0], lab: "" }];
const SLINE7 = (cuts, labs) => { const ds = [0, ...cuts, 180];
  return CIRC({ segs: [{ a: RB7(180, 4.2), b: RB7(0, 4.2) }, ...cuts.map((d) => ({ a: [0, 0], b: RB7(d) }))], angs: ds.slice(0, -1).map((d, i) => (labs[i] ? ANB7([0, 0], RB7(d), RB7(ds[i + 1]), labs[i], i, 2.6) : null)).filter(Boolean), pts: DOTB7, aspect: 1.35 }); };
const APOINT7 = (dirs, labs) => CIRC({ segs: dirs.map((d) => ({ a: [0, 0], b: RB7(d) })), angs: dirs.map((d, i) => (labs[i] ? ANB7([0, 0], RB7(d), RB7(dirs[(i + 1) % dirs.length]), labs[i], i, 2.4) : null)).filter(Boolean), pts: DOTB7, aspect: 1.3 });
const CROSS7 = (th, labs) => { const ds = [0, th, 180, 180 + th, 360];
  return CIRC({ segs: [{ a: RB7(180, 4), b: RB7(0, 4) }, { a: RB7(th + 180, 4), b: RB7(th, 4) }], angs: [0, 1, 2, 3].map((i) => (labs[i] ? ANB7([0, 0], RB7(ds[i]), RB7(ds[i + 1]), labs[i], i % 2, 2.4) : null)).filter(Boolean), pts: DOTB7, aspect: 1.4 }); };
const TRIP7 = (A, B, base = 6) => { const a = (A * Math.PI) / 180, b = (B * Math.PI) / 180, t = (base * Math.sin(b)) / Math.sin(a + b); return [[0, 0], [base, 0], [+(t * Math.cos(a)).toFixed(4), +(t * Math.sin(a)).toFixed(4)]]; };
const TRID7 = (A, B, labs, eqs = []) => { const P = TRIP7(A, B);
  return CIRC({ segs: [0, 1, 2].map((i) => ({ a: P[i], b: P[(i + 1) % 3], ...(eqs.includes(i) ? { ticks: 1 } : {}) })), angs: [0, 1, 2].map((i) => (labs[i] ? ANB7(P[i], P[(i + 1) % 3], P[(i + 2) % 3], labs[i], i, 2.3) : null)).filter(Boolean), aspect: 1.4 }); };

// ---------- explorer: fill the turn ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const STEPS = [
    { t: "A straight line", how: "Two angles on a straight line: x + 40 and 2x + 20. Slide x until they fill the half-turn exactly. Then write the equation that x solves.", kind: "line", terms: [[1, 40], [2, 20]] },
    { t: "Angles at a point", how: "Three angles at a point: x + 30, 2x and 3x − 30. They must fill the whole turn. Write the equation first, then type x and press Check.", kind: "point", terms: [[1, 30], [2, 0], [3, -30]] },
    { t: "Vertically opposite", how: "Two lines cross. The opposite angles are 3x + 10 and 5x − 30. They must be equal. Which x makes them match?", kind: "vo", terms: [[3, 10], [5, -30]] },
    { t: "A triangle", how: "A triangle's angles are x, x + 20 and 2x. Tear them off and they fill a straight line. Find x.", kind: "tri", terms: [[1, 0], [1, 20], [2, 0]] },
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div data-eq style="text-align:center;font-size:32px;font-weight:900;margin:0 0 4px"></div>
      <div data-g style="background:#fff;border-radius:16px;padding:4px"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:center;margin-top:8px;font-size:17px;font-weight:800">
        <label style="display:flex;align-items:center;gap:8px">x <input data-s type="range" min="0" max="90" step="1" value="10" style="width:260px"></label>
        <label>x = <input data-n type="number" value="10" style="width:80px;font-size:22px;font-weight:800;padding:4px 8px"></label>
        <button type="button" data-b="check">Check</button></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:17px;margin-bottom:8px"></div>
      <div data-read style="font-size:19px;line-height:1.55;background:#F6F8FB;border-radius:12px;padding:8px 12px;min-height:6em"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:3em;margin-top:6px"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="new">New problem</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, P = null, x = 10, fb = "", done = false, tries = 0;
  const target = () => (P.kind === "point" ? 360 : 180);
  const vals = () => P.terms.map(([a, b]) => a * x + b);
  const exprs = () => P.terms.map(([a, b]) => EXB7(a, b));
  const sumA = () => P.terms.reduce((s, t) => s + t[0], 0), sumB = () => P.terms.reduce((s, t) => s + t[1], 0);
  const solX = () => (P.kind === "vo" ? (P.terms[1][1] - P.terms[0][1]) / (P.terms[0][0] - P.terms[1][0]) : (target() - sumB()) / sumA());
  const eqText = () => (P.kind === "vo" ? `${exprs()[0]} = ${exprs()[1]}` : `${exprs().join(" + ")} = ${target()}`);
  const simple = () => (P.kind === "vo" ? (([A, B]) => `${EXB7(A[0] - B[0], 0)} = ${B[1] - A[1]}`)(P.terms[0][0] > P.terms[1][0] ? P.terms : [P.terms[1], P.terms[0]]) : `${EXB7(sumA(), sumB()).replace("°", "")} = ${target()}`);
  function load(p) { P = p; x = 10; fb = ""; done = false; tries = 0; q("[data-s]").max = Math.max(60, Math.ceil(solX() * 1.6 / 10) * 10); sync(); }
  function sync() { q("[data-s]").value = x; q("[data-n]").value = x; }
  const W = 640, H = 330, f = (v) => v.toFixed(1);
  function sector(cx, cy, r, a0, a1, fill, op = 0.85) { const sw = a1 - a0; if (sw <= 0.05) return ""; if (sw >= 359.9) return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" fill-opacity="${op}"/>`;
    const p = (d) => [cx + r * Math.cos((d * Math.PI) / 180), cy - r * Math.sin((d * Math.PI) / 180)], s = p(a0), e = p(a1);
    return `<path d="M${cx} ${cy} L${f(s[0])} ${f(s[1])} A${r} ${r} 0 ${sw > 180 ? 1 : 0} 0 ${f(e[0])} ${f(e[1])} Z" fill="${fill}" fill-opacity="${op}" stroke="#fff" stroke-width="2"/>`; }
  function label(cx, cy, r, d, t1, t2, col) { const p = [cx + r * Math.cos((d * Math.PI) / 180), cy - r * Math.sin((d * Math.PI) / 180)];
    return `<text x="${f(p[0])}" y="${f(p[1] - 4)}" text-anchor="middle" font-size="20" font-weight="900" fill="${col}" stroke="#fff" stroke-width="5" paint-order="stroke">${t1}</text><text x="${f(p[0])}" y="${f(p[1] + 18)}" text-anchor="middle" font-size="17" font-weight="800" fill="#23264A" stroke="#fff" stroke-width="4" paint-order="stroke">${t2}</text>`; }
  function graph() {
    const v = vals(), e = exprs(); let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="Angles filling a turn">`;
    if (P.kind === "vo") {
      const cx = 320, cy = 165, r = 135, a = Math.max(0, Math.min(179, v[0])), b = v[1];
      const ln = (d) => { const c = Math.cos((d * Math.PI) / 180), sn = Math.sin((d * Math.PI) / 180), L = 300; return `<line x1="${f(cx + L * c)}" y1="${f(cy - L * sn)}" x2="${f(cx - L * c)}" y2="${f(cy + L * sn)}" stroke="#23264A" stroke-width="4" stroke-linecap="round"/>`; };
      s += sector(cx, cy, r, 0, a, COLB7[0]) + (b > 0 ? sector(cx, cy, r, 180, 180 + Math.min(b, 179), COLB7[1]) : "");
      s += `<line x1="20" y1="${cy}" x2="${W - 20}" y2="${cy}" stroke="#23264A" stroke-width="4"/>` + ln(a);
      s += label(cx, cy, r * 0.6, a / 2, e[0], v[0] + "°", COLB7[0]) + label(cx, cy, r * 0.6, 180 + Math.max(b, 0) / 2, e[1], v[1] + "°", COLB7[1]);
      if (v[0] !== v[1]) s += `<text x="${W - 16}" y="28" text-anchor="end" font-size="18" font-weight="900" fill="#C4314B">${Math.abs(v[1] - v[0])}° apart</text>`;
      else s += `<text x="${W - 16}" y="28" text-anchor="end" font-size="18" font-weight="900" fill="#0F6E5C">equal ✓</text>`;
      return s + "</svg>"; }
    const full = P.kind === "point", T = target(), cx = 320, cy = full ? 165 : 280, r = full ? 140 : 230;
    s += full ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#F3F4F6" stroke="#CBD5E1" stroke-dasharray="6 5"/>` : `<path d="M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy} Z" fill="#F3F4F6" stroke="#CBD5E1" stroke-dasharray="6 5"/>`;
    let at = 0; v.forEach((val, i) => { const a1 = Math.min(T, at + Math.max(0, val)); s += sector(cx, cy, r, at, a1, COLB7[i]); at += Math.max(0, val); });
    const tot = v.reduce((a, b) => a + Math.max(0, b), 0);
    if (tot > T) s += sector(cx, cy, r, T, T + Math.min(tot - T, 359), "#C4314B", 0.4);
    if (!full) s += `<line x1="${cx - r - 30}" y1="${cy}" x2="${cx + r + 30}" y2="${cy}" stroke="#23264A" stroke-width="4"/>`;
    at = 0; v.forEach((val, i) => { const a1 = at + Math.max(0, val); if (val > 0) s += label(cx, cy, r * 0.62, (at + Math.min(a1, T + 40)) / 2, e[i], val + "°", COLB7[i]); at = a1; });
    const msg = tot === T ? `fills ${T}° exactly ✓` : tot < T ? `${T - tot}° short of ${T}°` : `${tot - T}° too much`;
    s += `<text x="${W - 16}" y="28" text-anchor="end" font-size="18" font-weight="900" fill="${tot === T ? "#0F6E5C" : "#C4314B"}">${msg}</text>`;
    if (P.kind === "tri") s += `<text x="16" y="28" font-size="15" font-weight="800" fill="#4B5563">a triangle's three angles, side by side</text>`;
    return s + "</svg>"; }
  const fits = () => { const v = vals(); return v.every((a) => a > 0) && (P.kind === "vo" ? v[0] === v[1] : v.reduce((a, b) => a + b, 0) === target()); };
  function render() {
    const v = vals();
    q("[data-eq]").innerHTML = tex(eqText()); q("[data-g]").innerHTML = graph();
    const sub = P.kind === "vo" ? `${tex(exprs()[0])} = ${v[0]}°, ${tex(exprs()[1])} = ${v[1]}°` : `total ${tex(EXB7(sumA(), sumB()).replace("°", ""))} = ${v.reduce((a, b) => a + b, 0)}°`;
    q("[data-read]").innerHTML = `<div style="color:#4B5563">x = ${x}: ${sub}</div>` + (done ? `<div style="font-weight:900">${tex(eqText())}</div><div style="font-weight:900">${tex(simple())}</div><div style="font-weight:900">x = ${solX()}: ${v.map((a) => a + "°").join(", ")}</div>` : "");
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? { line: "Two angles on a straight line: they add up to 180°.", point: "Angles at a point: they add up to 360°.", vo: "Two lines cross: the opposite angles are equal.", tri: "The angles of a triangle: they add up to 180°." }[P.kind] + " Write the equation, solve it, then type x and press Check." : STEPS[step].how;
    q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : "";
    q('[data-b="new"]').style.display = freeMode ? "" : "none"; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  const WIN = ["The two angles fill the straight line when 3x + 60 = 180: x = 40.", "Round a point the total is 360: 6x = 360, so x = 60. The + 30 and − 30 cancel out.", "Equal angles give x on both sides: 3x + 10 = 5x − 30, so x = 20. Both angles are 70°.", "A triangle's angles fill a straight line, so they add up to 180: 4x + 20 = 180, x = 40."];
  function feedback(checked) {
    if (fits()) { done = true; fb = `✓ <b>x = ${x}</b>. ` + (freeMode ? "Press New problem." : WIN[step]); return; }
    done = false; const v = vals();
    if (v.some((a) => a <= 0)) { fb = "An angle can't be 0° or negative. Try a bigger x."; return; }
    if (P.kind === "vo") { fb = `${checked ? "Not yet. " : ""}The angles are ${Math.abs(v[1] - v[0])}° apart. Set the two expressions equal and solve.`; return; }
    const tot = v.reduce((a, b) => a + b, 0), T = target();
    fb = `${checked ? "Not yet. " : ""}The total is ${tot}°, ${tot < T ? `${T - tot}° short` : `${tot - T}° too much`}. The total is ${tex(EXB7(sumA(), sumB()).replace("°", ""))}: set it equal to ${T}.`; }
  q("[data-s]").oninput = () => { x = +q("[data-s]").value; q("[data-n]").value = x; feedback(false); render(); };
  q("[data-n]").oninput = () => { const n = +q("[data-n]").value; if (Number.isFinite(n)) { x = n; q("[data-s]").value = n; } };
  const rnd = () => { const R = Math.random, i = (a, b) => a + Math.floor(R() * (b - a + 1)), t = i(0, 3);
    for (let k = 0; k < 200; k++) { const X = i(10, 50);
      if (t === 0) { const a = i(1, 4), b = i(1, 4), p = i(0, 40), qq = 180 - (a + b) * X - p; if (Math.abs(qq) > 60 || a * X + p <= 0 || b * X + qq <= 0) continue; return { kind: "line", terms: [[a, p], [b, qq]] }; }
      if (t === 1) { const a = i(1, 4), b = i(1, 4), c = i(1, 5), p = i(0, 40), qq = 360 - (a + b + c) * X - p; if (Math.abs(qq) > 80) continue; const T = [[a, p], [b, 0], [c, qq]]; if (T.some(([m, n]) => m * X + n <= 0 || m * X + n >= 180)) continue; return { kind: "point", terms: T }; }
      if (t === 2) { const a = i(3, 6), b = i(1, a - 1), p = i(-30, 30), qq = (a - b) * X + p, A = a * X + p; if (A <= 10 || A >= 170 || Math.abs(qq) > 60) continue; return { kind: "vo", terms: [[a, p], [b, qq]] }; }
      const a = i(1, 3), b = i(1, 3), c = i(1, 3), p = i(0, 30), qq = 180 - (a + b + c) * X - p; const T = [[a, p], [b, qq], [c, 0]]; if (Math.abs(qq) > 60 || T.some(([m, n]) => m * X + n <= 0)) continue; return { kind: "tri", terms: T }; }
    return { kind: "line", terms: [[1, 40], [2, 20]] }; };
  host.querySelectorAll("[data-b]").forEach((el) => (el.onclick = () => { const k = el.dataset.b;
    if (k === "check") { const n = +q("[data-n]").value; if (Number.isFinite(n)) { x = n; q("[data-s]").value = n; } tries++; feedback(true); }
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; load(rnd()); } else load(STEPS[step]); }
    if (k === "free") { freeMode = true; load(rnd()); }
    if (k === "new") load(rnd());
    if (k === "guide") { freeMode = false; step = 0; load(STEPS[0]); }
    render(); }));
  load(STEPS[0]); feedback(false); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  "angles on a straight line": (t) => { const d = [40, 70, 110, 140][Math.floor(t / 1.1) % 4]; return { spec: SLINE7([d], [d + "°", 180 - d + "°"]), cap: `${d} + ${180 - d} = 180` }; },
  "angles at a point": (t) => { const k = Math.floor(t / 1.1) % 3, D = [[0, 90, 200], [0, 120, 230], [0, 70, 160, 250]][k], A = D.map((d, i) => (D[(i + 1) % D.length] - d + 360) % 360 || 360); return { spec: APOINT7(D, A.map((a) => a + "°")), cap: `${A.join(" + ")} = 360` }; },
  "vertically opposite angles": (t) => { const d = [40, 60, 80, 110][Math.floor(t / 1.1) % 4]; return { spec: CROSS7(d, [d + "°", 180 - d + "°", d + "°", 180 - d + "°"]), cap: "opposite angles are equal" }; },
  "isosceles triangle": (t) => { const d = [50, 65, 75][Math.floor(t / 1.2) % 3]; return { spec: TRID7(d, d, [d + "°", d + "°", 180 - 2 * d + "°"], [1, 2]), cap: "equal sides, equal base angles" }; },
  equation: (t) => { const k = Math.floor(t / 1) % 3, st = ["x + 40 + 2x + 20 = 180", "3x + 60 = 180", "x = 40"]; return { spec: TBL(["straight line"], st.slice(0, k + 1).map((s) => [s]), { hl: [k] }), cap: ["angle fact → equation", "simplify", "solve"][k] }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  line: (t) => { const k = Math.floor(t / 1.2) % 3, x = [40, 40, 40][k]; return { spec: SLINE7([2 * x + 20], ["2x + 20", "x + 40"]), step: ["x + 40 + 2x + 20 = 180", "3x + 60 = 180", "x = 40: 80° and 100°"][k], cap: "an angle fact is an equation" }; },
  tri: (t) => { const k = Math.floor(t / 1.2) % 3; return { spec: TRID7(40, 60, ["x", "x + 20", "2x"]), step: ["x + x + 20 + 2x = 180", "4x + 20 = 180", "x = 40: 40°, 60°, 80°"][k], cap: "the angles add up to 180°" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDB7(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label });
    const ok = (...A) => A.every((a) => a > 0 && a < 180);
    const L1 = () => pick(["x", "x", "n", "t", "k", "m", "y"]);
    const G = {
      "0-green-0": () => { const k = int(2, 4), X = int(10, 60), c = 180 - k * X; if (c < 20 || c > 160) return null; return { q: `Use the diagram. Angles on a straight line are ${k}x and ${c}°. Find x.`, a: `${X}`, parts: [N(X, "x")], graph: SLINE7([k * X], [k + "x", c + "°"]) }; },
      "0-green-1": () => { const X = int(20, 70), p = int(5, 40), qq = 180 - 2 * X - p; if (qq < 1 || qq === p) return null; return { q: `Angles on a straight line are x + ${p} and x + ${qq}. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-green-2": () => { const X = int(95, 140), c = 360 - 2 * X; return { q: `Three angles at a point are x, x and ${c}°. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-green-3": () => { const k = int(2, 5), X = int(10, 40), c = k * X; if (c > 170) return null; return { q: `Vertically opposite angles are ${k}x and ${c}°. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-green-4": () => { const [m, n] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [1, 5], [4, 5], [2, 7], [3, 7], [1, 8], [3, 2], [5, 1], [7, 2]]), v = L1(), X = 180 / (m + n), big = Math.max(m, n) * X; return { q: `Angles on a straight line are ${EXB7(m, 0, v)} and ${EXB7(n, 0, v)}. Find the larger angle.`, a: `${big}°`, parts: [N(big, "Angle")] }; },
      "0-yellow-0": () => { const a = int(1, 4), b = int(1, 4), X = int(10, 40), p = int(0, 30), qq = 180 - (a + b) * X - p; if (Math.abs(qq) > 60 || !qq || !ok(a * X + p, b * X + qq)) return null; return { q: `Angles on a straight line are ${EXB7(a, p)} and ${EXB7(b, qq)}. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-yellow-1": () => { const C = [int(1, 5), int(1, 5), int(1, 5), int(1, 5)], s = C.reduce((a, b) => a + b, 0); if (360 % s) return null; const X = 360 / s; if (!ok(...C.map((c) => c * X))) return null; return { q: `Four angles at a point are ${C.map((c) => EXB7(c, 0)).join(", ").replace(/, ([^,]*)$/, " and $1")}. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-yellow-2": () => { const a = int(3, 6), b = int(1, a - 1), X = int(10, 40), p = int(5, 40), qq = (a - b) * X - p; if (qq < 1 || !ok(a * X - p)) return null; return { q: `Vertically opposite angles are ${EXB7(a, -p)} and ${EXB7(b, qq)}. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-yellow-3": () => { const a = int(1, 4), b = int(1, 4), c = int(2, 5), s = a + b + c, p = int(5, 20); if (360 % s) return null; const X = 360 / s, A = [a * X, b * X + p, c * X - p]; if (!ok(...A)) return null; const big = Math.max(...A); return { q: `Three angles at a point are ${EXB7(a, 0)}, ${EXB7(b, p)} and ${EXB7(c, -p)}. Find the largest angle.`, a: `${big}°`, parts: [N(big, "Angle")] }; },
      "0-yellow-4": () => { const k = pick([2, 3, 4, 5, 8, 9, 11]), X = 180 / (k + 1), big = R() < 0.5, A = big ? k * X : X, w = pick(["a straight line", "a straight line", "a point"]), T = w === "a point" ? 360 : 180, Y = T / (k + 1), B = big ? k * Y : Y; if (B >= 180 && w === "a point") return null; return { q: `Two angles ${w === "a point" ? "at a point" : "on a straight line"} make ${w === "a point" ? "a full turn" : "a half-turn"}: one is ${k} times the other. Find the ${big ? "larger" : "smaller"} angle.`, a: `${B}°`, parts: [N(B, "Angle")] }; },
      "0-red-0": () => { const a = int(3, 7), b = int(1, a - 1), X = int(8, 30), p = int(5, 30), qq = (a - b) * X - p, A = a * X - p; if (qq < 1 || !ok(A)) return null; return { q: `Vertically opposite angles are ${EXB7(a, -p)} and ${EXB7(b, qq)}. Find the angle.`, a: `${A}°`, parts: [N(A, "Angle")] }; },
      "0-red-1": () => { const k = int(2, 3), m = int(2, 4), X = int(10, 30), p = int(2, 15), qq = (k + m) * X + k * p - 180; if (qq < 1 || !ok(k * (X + p), m * X - qq)) return null; return { q: `Angles on a straight line are ${k}(x + ${p}) and ${EXB7(m, -qq)}. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-red-2": () => { const a = int(2, 5), b = int(1, 4), X = int(10, 30), p = int(5, 30), qq = 180 - (a + b) * X - p; if (qq < 1 || qq > 60 || !ok(a * X + p, b * X + qq)) return null; return { q: `Two lines cross. One angle is ${EXB7(a, p)} and the angle next to it is ${EXB7(b, qq)}. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "0-red-3": () => { const C = [int(1, 3), int(1, 4), int(2, 5), int(2, 6)], p = int(5, 40), s = C.reduce((a, b) => a + b, 0); if ((360 + p) % s) return null; const X = (360 + p) / s, A = [C[0] * X, C[1] * X, C[2] * X, C[3] * X - p], big = Math.max(...A); if (!ok(...A)) return null; return { q: `Four angles at a point are ${EXB7(C[0], 0)}, ${EXB7(C[1], 0)}, ${EXB7(C[2], 0)} and ${EXB7(C[3], -p)}. Find the largest angle.`, a: `${big}°`, parts: [N(big, "Angle")] }; },
      "0-red-4": () => { const a = int(4, 8), b = int(2, a - 1), X = int(8, 25), p = int(5, 30); const ang = a * X - p; const Bq = (a - b) * X - p; if (Bq < 1 || !ok(ang)) return null; const nb = 180 - ang; return { q: `Two lines cross. Opposite angles are ${EXB7(b, Bq)} and ${EXB7(a, -p)}. Find the angle next to them.`, a: `${nb}°`, parts: [N(nb, "Angle")] }; },
      "1-green-0": () => { const X = int(25, 75), c = 180 - 2 * X; if (c < 20) return null; return { q: `Use the diagram. A triangle has angles x, x and ${c}°. Find x.`, a: `${X}`, parts: [N(X, "x")], graph: TRID7(X, X, ["x", "x", c + "°"], [1, 2]) }; },
      "1-green-1": () => { const C = pick([[1, 2, 3], [1, 1, 2], [1, 2, 6], [2, 3, 4], [1, 3, 5], [1, 4, 5], [2, 3, 5], [1, 2, 2], [1, 1, 3], [3, 4, 5], [1, 1, 4], [2, 2, 5], [1, 3, 6], [3, 3, 4]]), v = L1(), X = 180 / C.reduce((a, b) => a + b, 0); if (X !== Math.round(X)) return null; return { q: `A triangle has angles ${C.map((c) => EXB7(c, 0, v)).join(", ").replace(/, ([^,]*)$/, " and $1")}. Find ${v}.`, a: `${X}`, parts: [N(X, v)] }; },
      "1-green-2": () => { const X = int(10, 35), p = int(1, 20), qq = 90 - 2 * X - p; if (qq < 1) return null; return { q: `A triangle has angles x + ${p}, x + ${qq} and 90°. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-green-3": () => { const c = int(60, 130), X = 180 - c; return { q: `A quadrilateral has angles x, x, ${c}° and ${c}°. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-green-4": () => { const k = int(2, 4), X = int(10, 40), c = k * X; if (c >= 90) return null; return { q: `An isosceles triangle has base angles ${k}x and ${c}°. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-0": () => { const a = int(1, 3), b = int(1, 3), c = int(1, 3), X = int(10, 35), p = int(5, 30), qq = 180 - (a + b + c) * X - p; if (qq < 1 || qq > 60) return null; return { q: `A triangle has angles ${EXB7(a, p)}, ${EXB7(b, 0)} and ${EXB7(c, qq)}. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-1": () => { const a = int(3, 6), b = int(1, a - 1), X = int(8, 30), p = int(5, 30), qq = (a - b) * X - p, A = a * X - p; if (qq < 1 || A <= 0 || A >= 90) return null; return { q: `An isosceles triangle has base angles ${EXB7(a, -p)} and ${EXB7(b, qq)}. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-2": () => { const C = [int(1, 3), int(1, 4), int(2, 4), int(2, 6)], s = C.reduce((a, b) => a + b, 0), v = L1(); if (360 % s) return null; const X = 360 / s, big = Math.max(...C) * X; if (big >= 180) return null; return { q: `A quadrilateral has angles ${C.map((c) => EXB7(c, 0, v)).join(", ").replace(/, ([^,]*)$/, " and $1")}. Find the largest angle.`, a: `${big}°`, parts: [N(big, "Angle")] }; },
      "1-yellow-3": () => { const a = int(1, 3), b = int(1, 3), X = int(5, 25), p = 90 - (a + b) * X; if (p < 1 || p > 40) return null; return { q: `A right-angled triangle has angles 90°, ${EXB7(a, 0)} and ${EXB7(b, p)}. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-yellow-4": () => { const k = int(2, 4), X = int(10, 30), r = 180 - (k + 2) * X; if (r < 2 || r % 2) return null; const p = r / 2, th = k * X; return { q: `An isosceles triangle has base angles of x + ${p} each and a third angle of ${k}x. Find the third angle.`, a: `${th}°`, parts: [N(th, "Angle")] }; },
      "1-red-0": () => { const a = int(3, 6), b = int(1, a - 1), X = int(5, 25), p = int(2, 20), qq = (a - b) * X - p, B = a * X - p; if (qq < 1 || B <= 0 || B >= 90) return null; const th = 180 - 2 * B; return { q: `An isosceles triangle has base angles ${EXB7(a, -p)} and ${EXB7(b, qq)}. Find the third angle.`, a: `${th}°`, parts: [N(th, "Angle")] }; },
      "1-red-1": () => { const a = int(1, 4), k = int(2, 3), b = int(2, 4), c = 1, X = int(15, 35), p = int(5, 20), qq = int(5, 20), r = 360 - (a + k + b + c) * X - k * p + qq; if (r < 1 || r > 60) return null; const A = [a * X, k * (X + p), b * X - qq, X + r]; if (!ok(...A)) return null; return { q: `A quadrilateral has angles ${EXB7(a, 0)}, ${k}(x + ${p}), ${EXB7(b, -qq)} and x + ${r}. Find x.`, a: `${X}`, parts: [N(X, "x")] }; },
      "1-red-2": () => { const m = int(2, 3), X = int(20, 40), p = 180 - (m + 2) * X; if (p < 5 || p > 60) return null; return { q: `In a triangle, one angle is ${m === 2 ? "twice" : "three times"} the smallest, and the third angle is ${p}° more than the smallest. Find the smallest angle.`, a: `${X}°`, parts: [N(X, "Angle")] }; },
      "1-red-3": () => { const C = [int(1, 4), int(2, 5), int(2, 5), int(3, 7)], p = int(5, 30), s = C.reduce((a, b) => a + b, 0); if ((360 - p) % s) return null; const X = (360 - p) / s, A = [C[0] * X + p, C[1] * X, C[2] * X, C[3] * X], big = Math.max(...A); if (!ok(...A)) return null; return { q: `The angles of a quadrilateral are ${EXB7(C[0], p)}, ${EXB7(C[1], 0)}, ${EXB7(C[2], 0)} and ${EXB7(C[3], 0)}. Find the largest angle.`, a: `${big}°`, parts: [N(big, "Angle")] }; },
      "1-red-4": () => { const X = int(10, 30), qq = int(5, 40), p = 180 - 4 * X - 2 * qq; if (p < 1) return null; const top = 2 * X + p; return { q: `An isosceles triangle has a top angle of 2x + ${p}. Each base angle is x + ${qq}. Find the top angle.`, a: `${top}°`, parts: [N(top, "Angle")] }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "The two angles add up to 180°.", look: [/straight line/] }, "0-green-1": { how: 0, t: "Add the expressions and set the total to 180.", look: [/straight line/] }, "0-green-2": { how: 1, t: "The angles add up to 360°.", look: [/at a point/] },
    "0-green-3": { how: 2, t: "Opposite angles are equal.", look: [/opposite/] }, "0-green-4": { how: 0, t: "Add the x's and set the total to 180. Then find the larger angle.", look: [/larger/] },
    "0-yellow-0": { how: 0, t: "Collect the x's and the numbers, then set the total to 180.", look: [/straight line/] }, "0-yellow-1": { how: 1, t: "Add all the x's and set the total to 360.", look: [/at a point/] }, "0-yellow-2": { how: 2, t: "Set the two expressions equal.", look: [/opposite/] },
    "0-yellow-3": { how: 1, t: "Find x, then substitute into every angle.", look: [/largest/] }, "0-yellow-4": { how: 0, t: "Call the smaller angle x. The other is a multiple of x.", look: [/times/] },
    "0-red-0": { how: 2, t: "Set them equal, solve, then substitute.", look: [/opposite/] }, "0-red-1": { how: 0, t: "Expand the bracket first.", look: [/\(/] }, "0-red-2": { how: 0, t: "Angles next to each other make a straight line.", look: [/next to/] },
    "0-red-3": { how: 1, t: "Total 360, then substitute into every angle.", look: [/largest/] }, "0-red-4": { how: 2, t: "Find the opposite angle, then take it from 180.", look: [/next to/] },
    "1-green-0": { how: 0, t: "The angles in a triangle add up to 180°.", look: [/triangle/] }, "1-green-1": { how: 0, t: "Add the x's and set the total to 180.", look: [/triangle/] }, "1-green-2": { how: 0, t: "Take the 90° away first: the other two add up to 90.", look: [/90°/] },
    "1-green-3": { how: 2, t: "The angles in a quadrilateral add up to 360°.", look: [/quadrilateral/] }, "1-green-4": { how: 1, t: "The base angles are equal.", look: [/isosceles/] },
    "1-yellow-0": { how: 0, t: "Collect the x's and the numbers, then set the total to 180.", look: [/triangle/] }, "1-yellow-1": { how: 1, t: "Set the base angles equal.", look: [/isosceles/] }, "1-yellow-2": { how: 2, t: "Total 360, then substitute.", look: [/largest/] },
    "1-yellow-3": { how: 0, t: "The two other angles add up to 90°.", look: [/right-angled/] }, "1-yellow-4": { how: 1, t: "Two base angles plus the third angle make 180.", look: [/each/] },
    "1-red-0": { how: 1, t: "Set the base angles equal, then take two of them from 180.", look: [/third/] }, "1-red-1": { how: 2, t: "Expand the bracket, then set the total to 360.", look: [/\(/] }, "1-red-2": { how: 0, t: "Call the smallest angle x and write the other two with x.", look: [/smallest/] },
    "1-red-3": { how: 2, t: "Add the x's and set the total to 360.", look: [/largest/] }, "1-red-4": { how: 1, t: "Top angle + two base angles = 180.", look: [/top angle/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Solving geometric problems", intro: "A new question every time. Pick your level.",
  note: "Easy: a straight line. Medium: a triangle. Hard: an isosceles triangle's third angle.",
  make(level) {
    const R = SEEDB7(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    for (let k = 0; k < 200; k++) {
      if (level === "easy") { const a = int(1, 4), b = int(1, 4), X = int(10, 40), p = int(0, 30), qq = 180 - (a + b) * X - p; if (qq < 1 || qq > 60) continue; return { q: `Two angles on a straight line are ${EXB7(a, p)} and ${EXB7(b, qq)}. Find x.`, ans: X, work: `${EXB7(a + b, p + qq)} = 180; x = ${X}.` }; }
      if (level === "medium") { const a = int(1, 3), b = int(1, 3), c = int(1, 3), X = int(10, 35), p = int(5, 30), qq = 180 - (a + b + c) * X - p; if (qq < 1 || qq > 60) continue; return { q: `A triangle has angles ${EXB7(a, p)}, ${EXB7(b, 0)} and ${EXB7(c, qq)}. Find x.`, ans: X, work: `${EXB7(a + b + c, p + qq)} = 180; x = ${X}.` }; }
      const a = int(3, 6), b = int(1, a - 1), X = int(5, 25), p = int(2, 20), qq = (a - b) * X - p, B = a * X - p; if (qq < 1 || B <= 0 || B >= 90) continue;
      return { q: `An isosceles triangle has base angles ${EXB7(a, -p)} and ${EXB7(b, qq)}. Find the third angle.`, ans: 180 - 2 * B, work: `${EXB7(a, -p)} = ${EXB7(b, qq)}, so x = ${X}; base angles ${B}°; third angle ${180 - 2 * B}°.` };
    }
    return { q: "Two angles on a straight line are x + 40 and 2x + 20. Find x.", ans: 40, work: "3x + 60 = 180; x = 40." };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 3, Silver 3 and Gold 2 use these diagrams.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }, { label: "Silver 3", spec: L.tiered.silver[2][3].graph }, { label: "Gold 2", spec: L.tiered.gold[1][3].graph }] };

// ---------- Build it up: a triangle's equation ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDB7(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1));
    for (let k = 0; k < 200; k++) { const a = i(1, 3), b = i(1, 3), c = i(1, 3), X = i(10, 35), p = i(5, 30), qq = 180 - (a + b + c) * X - p; if (qq < 1 || qq > 60) continue; return { a, b, c, X, p, qq }; }
    return { a: 1, b: 1, c: 2, X: 40, p: 20, qq: 0 }; };
  const s1 = (M) => ({ kind: "num", ans: M.a + M.b + M.c, label: "Collect the x terms: □x. What is □?", why: () => `${M.a} + ${M.b} + ${M.c}`, hint: "add the numbers in front of x" });
  const s2 = (M) => ({ kind: "num", ans: M.p + M.qq, label: "Collect the numbers:", why: () => `${M.p} + ${M.qq}`, hint: "add the numbers on their own" });
  const s3 = (M) => ({ kind: "num", ans: M.X, label: "Set the total to 180 and solve: x =", why: () => `(180 − ${M.p + M.qq}) ÷ ${M.a + M.b + M.c}`, hint: "take away, then divide" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(), A = [M.a * M.X + M.p, M.b * M.X, M.c * M.X + M.qq];
    return { q: `A triangle has angles ${EXB7(M.a, M.p)}, ${EXB7(M.b, 0)} and ${EXB7(M.c, M.qq)}. Find x.`, spec: TRID7(A[0], A[1], [EXB7(M.a, M.p), EXB7(M.b, 0), EXB7(M.c, M.qq)]), steps: steps(M) }; } });
  return { 1: { title: "a triangle's equation", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Collect the x's", "New: add the x terms.", (M) => [s1(M)]), card("Collect the numbers", "New: add the numbers.", (M) => [s1(M), s2(M)]), card("Solve", "New: set the total to 180 and solve.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
