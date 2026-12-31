// U4-L8 Equation of a line (1): lesson-specific interactive code (points that fit an equation; the gradient from a graph, and matching a line to its equation)
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NEG4 = (v) => (v < 0 ? "−" + Math.abs(v) : String(v));
const SGN4 = (v) => (v < 0 ? "−" + Math.abs(v) : "+" + v);
const XY4 = (x, y) => `(${NEG4(x)}, ${NEG4(y)})`;
const N4 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const CH4 = (opts, v, label) => ({ t: "choice", opts, v, label });
const YN4 = (v, label) => ({ t: "yn", v, label });
const GCD4 = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const FR4 = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = GCD4(n, d); n /= g; d /= g; if (d === 1) return NEG4(n); const s = n < 0 ? "−" : "", a = Math.abs(n), U = { "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾", "1/5": "⅕" }; return s + (U[`${a}/${d}`] || `${a}/${d}`); };
const MX4 = (k) => (k === 1 ? "x" : k === -1 ? "−x" : NEG4(k) + "x"); // the x term: x, −x, 3x, −2x
const ALG4 = (k, c) => `y = ${MX4(k)}${c ? (c > 0 ? ` + ${c}` : ` − ${-c}`) : ""}`;
const ALGR4 = (k, c) => `y = ${c} ${k < 0 ? "−" : "+"} ${Math.abs(k) === 1 ? "" : Math.abs(k)}x`; // y = 5 − 2x
const XS4 = (x) => (x < 0 ? `(${NEG4(x)})` : String(x));
// the working when x is substituted into y = kx + c, e.g. "3 × (−2) − 1"
const SUB4 = (k, c, x) => `${k === 1 ? XS4(x) : k === -1 ? "−" + XS4(x) : NEG4(k) + " × " + XS4(x)}${c ? (c > 0 ? " + " + c : " − " + -c) : ""}`;
// the working for y = c − kx (k > 0), e.g. "5 − 2 × (−3)"
const SUBR4 = (c, k, x) => `${c} − ${k === 1 ? XS4(x) : k + " × " + XS4(x)}`;
const GRID4 = (R = 6) => ({ xr: [-R, R, 1], yr: [-R, R, 1] });
const DOT4 = (x, y, o = {}) => ({ x, y, color: o.color || "accent2", ...(o.label === false ? {} : { label: XY4(x, y), left: x > 2 }) });
const FIT4 = (P) => { const M = Math.max(1, ...P.flat().map(Math.abs)); return M <= 5 ? GRID4(6) : M <= 11 ? GRID4(12) : { xr: [-20, 20, 2], yr: [-20, 20, 2] }; };
const LINEG = (m, c, P = [], o = {}) => ({ ...(o.fit ? FIT4(P) : GRID4(o.R)), lines: [{ m, c, color: "accent3" }], pts: P.map(([x, y]) => DOT4(x, y, o)), ...(o.tris ? { tris: o.tris } : {}) });
const TRI4 = (x1, y1, x2, y2) => ({ x1, y1, x2, y2, color: "accent1", runL: SGN4(x2 - x1), riseL: SGN4(y2 - y1) });
const SHUF4 = (a, R = Math.random) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// ---------- explorer: the equation matcher ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const PX = 440, LO = -6, HI = 6;
  const fails = (k, c, P) => P.find(([x, y]) => k * x + c !== y);
  // match: a line through two marked points; choose its equation from four
  const match = (p, q, extra) => { const m = (q[1] - p[1]) / (q[0] - p[0]), c = p[1] - m * p[0];
    const cand = [[m, c]]; const add = (k, cc) => { if (k && Number.isInteger(cc) && !cand.some(([a, b]) => a === k && b === cc)) cand.push([k, cc]); };
    add(m, c + (c > 2 ? -2 : 2)); add(m + (m > 0 ? 1 : -1), p[1] - (m + (m > 0 ? 1 : -1)) * p[0]); if (c && c !== m) add(c, m); add(-m, c); add(m, c - (c > 2 ? -3 : 3));
    const opts = cand.slice(0, 4).map(([k, cc]) => ALG4(k, cc));
    const why = cand.slice(0, 4).map(([k, cc], i) => { if (!i) return null; const f = fails(k, cc, [p, q]); const pre = `At x = ${NEG4(f[0])} it gives y = ${SUB4(k, cc, f[0])} = ${NEG4(k * f[0] + cc)}, not ${NEG4(f[1])}.`;
      return k === m ? `${pre} The gradient is right, but the line is in the wrong place.` : k === -m ? `${pre} Check the direction: the line goes ${m > 0 ? "up" : "down"}, so the gradient is ${m > 0 ? "positive" : "negative"}.` : `${pre} Its gradient is ${NEG4(k)}; the line's gradient is ${NEG4(m)}.`; });
    return { kind: "match", p, q, m, c, cand: cand.slice(0, 4), opts, why, ...extra }; };
  // click: an equation; click two points that lie on its line
  const click = (m, c, extra) => ({ kind: "click", m, c, eq: ALG4(m, c), ...extra });
  const STEPS = [
    match([1, 1], [3, 5], { t: "Which equation?", win: "Gradient: up 4 while across 2, so 2. Then (1, 1): 2 × 1 − 1 = 1 ✓. The equation is y = 2x − 1." }),
    click(3, -2, { t: "Points that fit", win: "Every point that fits y = 3x − 2 is on one straight line: the line of that equation." }),
    match([0, 4], [2, 0], { t: "A negative gradient", win: "Gradient: down 4 while across 2, so −2. Then (0, 4): −2 × 0 + 4 = 4 ✓. The equation is y = −2x + 4." }),
    click(-1, 5, { eq: "y = 5 − x", rev: true, t: "Points that fit, again", win: "y = 5 − x: x and y always add up to 5, so (1, 4), (2, 3) and (3, 2) all fit." }),
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;align-items:start">
    <div data-g style="background:#fff;border-radius:16px;padding:4px;max-width:${PX}px"></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-task style="font-size:21px;font-weight:900;margin:4px 0 6px"></div><div data-how style="font-size:16px;margin-bottom:8px"></div>
      <div data-opts style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:4.5em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b2="next">Next step</button><button type="button" data-b2="free">Skip to free play</button><button type="button" data-b2="new">New one</button><button type="button" data-b2="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, T = null, order = [], tried = new Set(), wrong = null, got = [], miss = null, fb = "", done = false;
  function load(t) { T = t; order = SHUF4([0, 1, 2, 3]); tried = new Set(); wrong = null; got = []; miss = null; fb = ""; done = false; }
  function spec() {
    if (T.kind === "match") { const g = LINEG(T.m, T.c, [T.p, T.q]); if (wrong) g.lines.push({ m: wrong[0], c: wrong[1], color: "accent1", dash: true }); if (done) g.tris = [TRI4(...T.p, ...T.q)]; return g; }
    const g = { ...GRID4(), pts: got.map((p) => DOT4(...p)), lines: [] };
    if (miss) g.pts.push(DOT4(...miss, { color: "accent1" }));
    if (done) g.lines.push({ m: T.m, c: T.c, color: "accent3" });
    return g;
  }
  function render() {
    q("[data-g]").innerHTML = graph(spec(), PX); q("[data-g]").style.cursor = T.kind === "click" && !done ? "crosshair" : "default";
    host.dataset.task = JSON.stringify({ kind: T.kind, m: T.m, c: T.c, p: T.p, q: T.q, opts: T.opts }); // for the tests
    q("[data-task]").innerHTML = T.kind === "match" ? tex(`Which is the equation of the line through ${XY4(...T.p)} and ${XY4(...T.q)}?`) : tex(`Click two points that lie on ${T.eq}.`);
    q("[data-how]").textContent = done ? (freeMode ? "Press New one for another." : "Then press Next step.") : T.kind === "match" ? "Choose one." : `Click the grid where the lines cross.${got.length ? " One more." : ""}`;
    q("[data-opts]").style.display = T.kind === "match" ? "" : "none";
    q("[data-opts]").innerHTML = T.kind !== "match" ? "" : order.filter((i) => i < T.opts.length).map((i) => `<button type="button" data-o="${i}" style="font-size:19px;padding:8px 10px${tried.has(i) ? ";opacity:.45" : ""}${done && i === 0 ? ";background:#D6F5EC;border-color:#0F6E5C" : ""}"${done || tried.has(i) ? " disabled" : ""}>${tex(T.opts[i])}</button>`).join("");
    q("[data-opts]").querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => { pickOpt(+b.dataset.o); render(); }));
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !done; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; }
  function pickOpt(i) {
    if (done || tried.has(i)) return;
    if (i === 0) { done = true; wrong = null; const dx = T.q[0] - T.p[0], dy = T.q[1] - T.p[1];
      fb = `✓ ${freeMode ? tex(`Gradient ${NEG4(dy)} ÷ ${dx} = ${NEG4(T.m)}, and ${XY4(...T.p)}: ${SUB4(T.m, T.c, T.p[0])} = ${NEG4(T.p[1])}.`) : `<b>${tex(STEPS[step].win)}</b>`}`; }
    else { tried.add(i); wrong = T.cand[i]; fb = `✗ ${tex(T.opts[i] + ": " + T.why[i])}`; }
  }
  function hit(x, y) {
    if (done || T.kind !== "click") return; const v = T.m * x + T.c, W = (x) => (T.rev ? SUBR4(T.c, -T.m, x) : SUB4(T.m, T.c, x));
    if (got.some(([a, b]) => a === x && b === y)) { fb = `${tex("You already have that point. Find a different one.")}`; return; }
    if (y === v) { got.push([x, y]); miss = null; if (got.length >= 2) { done = true; fb = `✓ ${freeMode ? tex(`${XY4(...got[0])} and ${XY4(...got[1])} both fit ${T.eq}: the line goes through them.`) : `<b>${tex(STEPS[step].win)}</b>`}`; }
      else fb = `✓ ${tex(`x = ${NEG4(x)}: y = ${W(x)} = ${NEG4(v)}. ${XY4(x, y)} fits. Find one more.`)}`; return; }
    miss = [x, y]; fb = `✗ ${tex(`x = ${NEG4(x)} gives y = ${W(x)} = ${NEG4(v)}, not ${NEG4(y)}.${x === T.m * y + T.c ? " Check: x first, then y." : ""}`)}`;
  }
  q("[data-g]").addEventListener("click", (e) => {
    if (!T || T.kind !== "click") return; const sv = q("[data-g] svg"); if (!sv) return; const r = sv.getBoundingClientRect(), k = PX / r.width, pad = 26, iw = PX - 2 * pad;
    const sx = (e.clientX - r.left) * k, sy = (e.clientY - r.top) * k, x = Math.round(LO + ((sx - pad) / iw) * (HI - LO)), y = Math.round(HI - ((sy - pad) / iw) * (HI - LO));
    if (x < LO || x > HI || y < LO || y > HI) return; hit(x, y); render(); });
  const rnd = () => { const R = Math.random, i = (a, b) => a + Math.floor(R() * (b - a + 1)), M = [1, 2, 3, -1, -2, -3];
    for (let t = 0; t < 300; t++) {
      if (R() < 0.5) { const m = M[i(0, 5)], p = [i(-3, 2), i(-4, 4)], dx = i(1, 3), q2 = [p[0] + dx, p[1] + m * dx]; if (Math.abs(q2[1]) > 5 || q2[0] > 5 || Math.abs(p[1] - m * p[0]) > 8) continue; return match(p, q2, {}); }
      const m = M[i(0, 5)], c = i(-4, 4); return click(m, c, {}); }
    return match([0, 0], [2, 4], {}); };
  host.querySelectorAll("[data-b2]").forEach((el) => (el.onclick = () => { const k = el.dataset.b2;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; load(rnd()); } else load(STEPS[step]); }
    if (k === "free") { freeMode = true; load(rnd()); }
    if (k === "new") load(rnd());
    if (k === "guide") { freeMode = false; step = 0; load(STEPS[0]); }
    render(); }));
  load(STEPS[0]); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  substitute: (t) => { const k = Math.floor(t / 1.3) % 2; return { spec: LINEG(2, 1, k ? [[2, 5]] : [], { R: 6 }), cap: k ? "y = 2 × 2 + 1 = 5" : "substitute x = 2 into y = 2x + 1" }; },
  "lies on": () => ({ spec: { ...GRID4(5), lines: [{ m: 1, c: 1, color: "accent3" }], pts: [DOT4(2, 3, { label: false }), DOT4(3, 2, { color: "accent1", label: false })] }, cap: "(2, 3) lies on y = x + 1; (3, 2) doesn't" }),
  unique: () => ({ spec: LINEG(2, -1, [[1, 1], [3, 5]], { R: 6, label: false }), cap: "only y = 2x − 1 goes through (1, 1) and (3, 5)" }),
  term: () => ({ spec: LINEG(3, -2, [[0, -2], [1, 1]], { R: 5, label: false }), cap: "y = 3x − 2: the terms are 3x and −2" }),
  variable: (t) => { const x = (Math.floor(t / 0.8) % 5) - 1; return { spec: LINEG(2, -1, [[x, 2 * x - 1]], { R: 6, label: false }), cap: `x = ${NEG4(x)}, y = ${NEG4(2 * x - 1)}` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  fit: (t) => { const n = Math.floor(t / 0.9) % 4, P = [[0, -1], [1, 1], [2, 3]].slice(0, n); return { spec: { ...GRID4(4), lines: n === 3 ? [{ m: 2, c: -1, color: "accent3" }] : [], pts: P.map((p) => DOT4(...p, { label: false })) }, step: n ? `x = ${n - 1}: y = ${2 * (n - 1) - 1}` : "y = 2x − 1", cap: "every point fits the equation" }; },
  match: (t) => { const k = Math.floor(t / 1.3) % 2; return { spec: LINEG(2, -1, [[1, 1], [3, 5]], { R: 6, label: false, tris: k ? [TRI4(1, 1, 3, 5)] : [] }), step: k ? "gradient 2, and (1, 1) fits" : "which equation?", cap: "y = 2x − 1" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    const onQ = (k, c, x, y) => `Does ${XY4(x, y)} lie on ${ALG4(k, c)}?`;
    const onA = (k, c, x, y) => { const v = k * x + c; return v === y ? `Yes: ${SUB4(k, c, x)} = ${NEG4(v)}` : `No: ${SUB4(k, c, x)} = ${NEG4(v)}`; };
    const two = (A, B) => (R() < 0.5 ? [[A, B], 0] : [[B, A], 1]);
    const three = (A, B, C) => { const O = SHUF4([A, B, C], R); return [O, O.indexOf(A)]; };
    const cx = (k) => (k === 1 ? "" : k === -1 ? "−" : NEG4(k)); // y = 3x + c, y = −x + c
    const G = {
      // part 1: points and the equation
      "0-green-0": () => { const k = int(2, 5), c = nz(-6, 6), x = int(1, 5), yes = R() < 0.5, y = k * x + c + (yes ? 0 : pick([1, -1, 2, -2])); return { q: onQ(k, c, x, y), a: onA(k, c, x, y), parts: [YN4(yes, "Lies on it?")] }; },
      "0-green-1": () => { const k = int(2, 5), c = nz(-6, 8), x = int(1, 5), b = k * x + c; return { q: `(${x}, b) lies on ${ALG4(k, c)}. Find b.`, a: NEG4(b), parts: [N4(b, "b")] }; },
      "0-green-2": () => { const k = int(1, 4), c = int(8, 20), x = int(1, 5), b = c - k * x; return { q: `(${x}, b) lies on ${ALGR4(-k, c)}. Find b.`, a: NEG4(b), parts: [N4(b, "b")] }; },
      "0-green-3": () => { const c = nz(-5, 6), a = int(1, 6), A = [a, a + c], B = [a + c, a]; if (a + c < 0 || B[0] === B[1]) return null; const [O, v] = two(XY4(...A), XY4(...B)); return { q: `Which point lies on ${ALG4(1, c)}: ${O[0]} or ${O[1]}?`, a: XY4(...A), parts: [CH4(O, v, "Point")] }; },
      "0-green-4": () => { const k = int(2, 4), c = nz(-4, 5), x = int(1, 4), y = k * x + c, A = [x, y], B = [y, x], C = [x, y + pick([1, -1])]; if (k * y + c === x || B[0] === x) return null; const [O, v] = three(XY4(...A), XY4(...B), XY4(...C)); return { q: `Which point lies on ${ALG4(k, c)}: ${O[0]}, ${O[1]} or ${O[2]}?`, a: XY4(...A), parts: [CH4(O, v, "Point")] }; },
      "0-yellow-0": () => { const k = int(2, 5), c = nz(-5, 6), x = -int(1, 4), yes = R() < 0.5, y = k * x + c + (yes ? 0 : pick([1, -1, -2 * k * x])); if (!yes && y === k * x + c) return null; return { q: onQ(k, c, x, y), a: onA(k, c, x, y), parts: [YN4(yes, "Lies on it?")] }; },
      "0-yellow-1": () => { const k = int(1, 4), c = int(2, 9), x = -int(1, 4), v = c - k * x, yes = R() < 0.5, y = yes ? v : pick([c + k * x, v + 1, v - 1]); return { q: `Does ${XY4(x, y)} lie on ${ALGR4(-k, c)}?`, a: `${yes ? "Yes" : "No"}: ${SUBR4(c, k, x)} = ${NEG4(v)}`, parts: [YN4(yes, "Lies on it?")] }; },
      "0-yellow-2": () => { const k = int(2, 5), a = int(1, 6), c = nz(-6, 8), y = k * a + c; return { q: `(a, ${NEG4(y)}) lies on ${ALG4(k, c)}. Find a.`, a: String(a), parts: [N4(a, "a")] }; },
      "0-yellow-3": () => { const k = int(2, 5), a = -int(1, 5), c = nz(-4, 8), y = k * a + c; return { q: `(a, ${NEG4(y)}) lies on ${ALG4(k, c)}. Find a.`, a: NEG4(a), parts: [N4(a, "a")] }; },
      "0-yellow-4": () => { const k = nz(-3, 4), c = int(-4, 5), x = int(1, 4), y = k * x + c; let k2; do k2 = nz(-3, 4); while (k2 === k); const c2 = y - k2 * x + pick([1, -1, 2, -2]), [O, v] = two(ALG4(k, c), ALG4(k2, c2)); return { q: `Which line does ${XY4(x, y)} lie on: ${O[0]} or ${O[1]}?`, a: ALG4(k, c), parts: [CH4(O, v, "Line")] }; },
      "0-red-0": () => { const k = int(2, 4), a = int(1, 5), c = int(5, 15), y = c - k * a; return { q: `(a, ${NEG4(y)}) lies on ${ALGR4(-k, c)}. Find a.`, a: String(a), parts: [N4(a, "a")] }; },
      "0-red-1": () => { const m = int(2, 5), k = nz(-4, 6), c = k * (1 - m); return { q: `(k, k) lies on ${ALG4(m, c)}. Find k.`, a: NEG4(k), parts: [N4(k, "k")] }; },
      "0-red-2": () => { const m = nz(-4, 5), x = nz(-3, 4), c = nz(-5, 6), y = m * x + c; return { q: `${XY4(x, y)} lies on y = mx ${c > 0 ? "+ " + c : "− " + -c}. Find m.`, a: NEG4(m), parts: [N4(m, "m")] }; },
      "0-red-3": () => { const k = nz(-4, 5), x = nz(-3, 4), c = nz(-6, 8), y = k * x + c; return { q: `${XY4(x, y)} lies on y = ${cx(k)}x + c. Find c.`, a: NEG4(c), parts: [N4(c, "c")] }; },
      "0-red-4": () => { const x = int(-2, 3), y = int(-3, 5), a = nz(-3, 4); let d; do d = nz(-3, 4); while (d === a); const b = y - a * x, yes = R() < 0.5, e = y - d * x + (yes ? 0 : pick([1, -1])); return { q: `Does ${XY4(x, y)} lie on both ${ALG4(a, b)} and ${ALG4(d, e)}?`, a: yes ? `Yes: both give y = ${NEG4(y)}` : `No: ${ALG4(d, e)} gives ${SUB4(d, e, x)} = ${NEG4(d * x + e)}`, parts: [YN4(yes, "On both?")] }; },
      // part 2: the gradient and the equation
      "1-green-0": () => { const k = pick([1, 2, 3, -1, -2, -3]), c = int(-3, 3), x0 = int(-2, 1), X = [x0, x0 + pick([1, 2])]; if (X.some((x) => Math.abs(k * x + c) > 6)) return null; return { q: "Find the gradient of the line.", a: NEG4(k), parts: [N4(k, "Gradient")], graph: LINEG(k, c, X.map((x) => [x, k * x + c])) }; },
      "1-green-1": () => { const k = int(2, 6), c = nz(-5, 5), x = int(1, 4), yes = R() < 0.5, y = k * x + c + (yes ? 0 : pick([1, -1, k])); return { q: onQ(k, c, x, y), a: onA(k, c, x, y), parts: [YN4(yes, "Lies on it?")] }; },
      "1-green-2": () => { const m = pick([2, 3, 4, 5, 6, 7, -2, -3, -4]), c = int(1, 9); if (c === Math.abs(m)) return null; const [O, v] = two(ALG4(m, c), ALG4(c, m)); return { q: `A line has gradient ${NEG4(m)}. Which could be its equation: ${O[0]} or ${O[1]}?`, a: ALG4(m, c), parts: [CH4(O, v, "Equation")] }; },
      "1-green-3": () => { const m = int(2, 5), x = int(1, 3), c = nz(-4, 6), y = m * x + c, c2 = y === c ? c + 2 : y, [O, v] = two(ALG4(m, c), ALG4(m, c2)); return { q: `${XY4(x, y)} lies on a line with gradient ${m}. Which is its equation: ${O[0]} or ${O[1]}?`, a: ALG4(m, c), parts: [CH4(O, v, "Equation")] }; },
      "1-green-4": () => { const m = int(1, 4), c = int(-3, 4), x1 = int(0, 2), x2 = x1 + int(1, 3), yes = R() < 0.5, P = [x1, m * x1 + c], Q = [x2, m * x2 + c + (yes ? 0 : pick([1, -1, 2]))]; return { q: `Is ${ALG4(m, c)} the equation of the line through ${XY4(...P)} and ${XY4(...Q)}?`, a: yes ? "Yes: both points fit" : `No: ${XY4(...Q)} gives ${SUB4(m, c, x2)} = ${NEG4(m * x2 + c)}`, parts: [YN4(yes, "Its equation?")] }; },
      "1-yellow-0": () => { const m = nz(-4, 4), p = [int(-2, 2), int(-4, 4)], dx = int(1, 3), q2 = [p[0] + dx, p[1] + m * dx]; return { q: `A line goes through ${XY4(...p)} and ${XY4(...q2)}. Find its gradient.`, a: NEG4(m), parts: [N4(m, "Gradient")] }; },
      "1-yellow-1": () => { const m = nz(-3, 4), p = [int(1, 3), int(-3, 6)], dx = int(1, 3), q2 = [p[0] + dx, p[1] + m * dx], c = p[1] - m * p[0], m2 = m + pick([1, -1]); if (!m2) return null; const cA = p[1] - m2 * p[0], cB = c + pick([1, 2, -1, -2]); const [O, v] = three(ALG4(m, c), ALG4(m2, cA), ALG4(m, cB)); return { q: `A line goes through ${XY4(...p)} and ${XY4(...q2)}. Which is its equation: ${O[0]}, ${O[1]} or ${O[2]}?`, a: ALG4(m, c), parts: [CH4(O, v, "Equation")] }; },
      "1-yellow-2": () => { const m = nz(-3, 3), c = nz(-4, 4), x1 = int(-3, 0), x2 = x1 + int(2, 4), yes = R() < 0.5, P = [x1, m * x1 + c], Q = [x2, m * x2 + c + (yes ? 0 : pick([1, -1, -2 * m]))]; if (!yes && Q[1] === m * x2 + c) return null; return { q: `Is ${ALG4(m, c)} the equation of the line through ${XY4(...P)} and ${XY4(...Q)}?`, a: yes ? "Yes: both points fit" : `No: ${XY4(...Q)} gives ${SUB4(m, c, x2)} = ${NEG4(m * x2 + c)}`, parts: [YN4(yes, "Its equation?")] }; },
      "1-yellow-3": () => { const k = int(1, 3), x = int(1, 3), y = int(1, 6), c = y + k * x, cw = y - k * x; if (y === c) return null; const [O, v] = three(ALGR4(-k, c), ALGR4(-k, y), ALG4(k, cw)); return { q: `${XY4(x, y)} lies on a line with gradient ${NEG4(-k)}. Which is its equation: ${O[0]}, ${O[1]} or ${O[2]}?`, a: ALGR4(-k, c), parts: [CH4(O, v, "Equation")] }; },
      "1-yellow-4": () => { const m = nz(-3, 4), c = int(-4, 6), d = int(1, 3), x = d + int(1, 3), b = m * x + c; return { q: `(${x}, b) lies on the line through ${XY4(0, c)} and ${XY4(d, m * d + c)}. Find b.`, a: NEG4(b), parts: [N4(b, "b")] }; },
      "1-red-0": () => { const m = nz(-4, 5), x = int(1, 4), c = int(-6, 8), y = m * x + c; return { q: `A line has gradient ${NEG4(m)} and goes through ${XY4(x, y)}. Find y when x = 0.`, a: NEG4(c), parts: [N4(c, "y")] }; },
      "1-red-1": () => { const m = nz(-4, 4), x = -int(1, 4), c = nz(-6, 6), y = m * x + c; return { q: `The line y = ${cx(m)}x + c goes through ${XY4(x, y)}. Find c.`, a: NEG4(c), parts: [N4(c, "c")] }; },
      "1-red-2": () => { const m = -int(1, 5), x = int(1, 4), c = nz(-5, 6), y = m * x + c; return { q: `The line y = mx ${c > 0 ? "+ " + c : "− " + -c} goes through ${XY4(x, y)}. Find m.`, a: NEG4(m), parts: [N4(m, "m")] }; },
      "1-red-3": () => { const m = nz(-5, 5), x = int(1, 3), c = nz(-8, 8), y = m * x + c; return { q: `Write the equation of the line with gradient ${NEG4(m)} that goes through ${XY4(x, y)}.`, a: ALG4(m, c), parts: [{ t: "eq", v: ALG4(m, c).replace(/−/g, "-"), label: "Equation" }] }; },
      "1-red-4": () => { const a = nz(-4, 5), b = int(-6, 6), same = R() < 0.5; let d = a, e = b; if (same) { do e = int(-6, 6); while (e === b); } else { do d = nz(-4, 5); while (d === a); e = int(-6, 6); } return { q: `Can a point lie on both ${ALG4(a, b)} and ${ALG4(d, e)}?`, a: same ? `No: for every x, the y-values differ by ${Math.abs(b - e)}` : "Yes: the gradients are different, so the lines cross", parts: [YN4(!same, "On both?")] }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Substitute the x-coordinate. Do you get the y-coordinate?", look: [/lie on/] }, "0-green-1": { how: 1, t: "Substitute x, then work out y.", look: [/Find b/] },
    "0-green-2": { how: 1, t: "Substitute x. Take care: it is the number take away the x term.", look: [/Find b/] }, "0-green-3": { how: 0, t: "Check each point: x first, then y.", look: [/point/] },
    "0-green-4": { how: 0, t: "Substitute each x-coordinate. Which gives its own y-coordinate?", look: [/point/] },
    "0-yellow-0": { how: 0, t: "Substitute the negative x carefully, in brackets.", look: [/lie on/] }, "0-yellow-1": { how: 0, t: "Taking away a negative adds.", look: [/lie on/] },
    "0-yellow-2": { how: 1, t: "Put y in, then solve for a.", look: [/Find a/] }, "0-yellow-3": { how: 1, t: "Put y in, then solve for a. It can be negative.", look: [/Find a/] },
    "0-yellow-4": { how: 2, t: "Substitute x into each equation. Which gives the y-coordinate?", look: [/lie on/] },
    "0-red-0": { how: 1, t: "Put y in, then solve: the x term is taken away.", look: [/Find a/] }, "0-red-1": { how: 1, t: "Both coordinates are k: put k in for x and for y, then solve.", look: [/Find k/] },
    "0-red-2": { how: 1, t: "Put the coordinates in, then solve for m.", look: [/Find m/] }, "0-red-3": { how: 1, t: "Put the coordinates in, then solve for c.", look: [/Find c/] },
    "0-red-4": { how: 2, t: "Substitute into both equations.", look: [/both/] },
    "1-green-0": { how: 0, t: "Two points at grid corners: change in y ÷ change in x.", look: [/line/] }, "1-green-1": { how: 0, t: "Substitute the x-coordinate. Do you get the y-coordinate?", look: [/lie on/] },
    "1-green-2": { how: 1, t: "The gradient is the coefficient of x.", look: [/gradient/] }, "1-green-3": { how: 1, t: "Both have the right gradient: check the point in each.", look: [/equation/] },
    "1-green-4": { how: 2, t: "Check both points.", look: [/equation/] },
    "1-yellow-0": { how: 0, t: "Change in y ÷ change in x.", look: [/gradient/] }, "1-yellow-1": { how: 1, t: "Find the gradient, then check a point in the ones left.", look: [/equation/] },
    "1-yellow-2": { how: 2, t: "Check both points: one fitting is not enough.", look: [/equation/] }, "1-yellow-3": { how: 1, t: "The x term must be −x times the gradient. Then check the point.", look: [/equation/] },
    "1-yellow-4": { how: 0, t: "Find the gradient, then keep adding it as x goes up 1.", look: [/Find b/] },
    "1-red-0": { how: 0, t: "Go back to x = 0: take the gradient away once for each 1 back.", look: [/x = 0/] }, "1-red-1": { how: 2, t: "Put the coordinates in, then solve for c.", look: [/Find c/] },
    "1-red-2": { how: 2, t: "Put the coordinates in, then solve for m.", look: [/Find m/] }, "1-red-3": { how: 1, t: "y = (gradient)x + c. Put the point in to find c.", look: [/equation/] },
    "1-red-4": { how: 1, t: "Compare the gradients. Same gradient: what happens to the y-values?", look: [/both/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Equation of a line", intro: "A new question every time. Pick your level.", visLabel: "Show the line",
  note: "Easy: find a missing y-coordinate. Medium: find a missing x-coordinate. Hard: from two points, find y when x = 0.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    if (level === "easy") { const k = nz(-5, 6), x = nz(-4, 5), c = int(-8, 8), b = k * x + c; if (Math.abs(b) > 20) return this.make(level); return { q: `(${NEG4(x)}, b) lies on ${ALG4(k, c)}. Find b.`, ans: b, work: `x = ${NEG4(x)}: b = ${SUB4(k, c, x)} = ${NEG4(b)}.`, spec: LINEG(k, c, [[x, b]], { fit: true }) }; }
    if (level === "medium") { const k = nz(-5, 5), a = nz(-5, 5), c = int(-8, 8), y = k * a + c; if (Math.abs(y) > 20) return this.make(level); return { q: `(a, ${NEG4(y)}) lies on ${ALG4(k, c)}. Find a.`, ans: a, work: `${MX4(k).replace("x", "a")}${c ? (c > 0 ? " + " + c : " − " + -c) : ""} = ${NEG4(y)}, so ${MX4(k).replace("x", "a")} = ${NEG4(y - c)} and a = ${NEG4(a)}.`, spec: LINEG(k, c, [[a, y]], { fit: true }) }; }
    const m = nz(-4, 4), c = int(-8, 8), x1 = int(1, 3), x2 = x1 + int(1, 3), P = [x1, m * x1 + c], Q = [x2, m * x2 + c]; if ([P, Q].some((p) => Math.abs(p[1]) > 20)) return this.make(level);
    return { q: `A line goes through ${XY4(...P)} and ${XY4(...Q)}. Find y when x = 0.`, ans: c, work: `Gradient ${NEG4(Q[1] - P[1])} ÷ ${x2 - x1} = ${NEG4(m)}. From ${XY4(...P)}, go back ${x1} to x = 0: y = ${NEG4(P[1])} ${m > 0 ? "−" : "+"} ${Math.abs(m) * x1} = ${NEG4(c)}.`, spec: LINEG(m, c, [P, Q], { fit: true, tris: [TRI4(...P, ...Q)] }) };
  },
});

const GRAPHQ = { "1-green": 0 };
const PRACTICE_VIS = { title: "practice grid", sub: "Bronze 3 uses this grid.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }] };

// ---------- Build it up: match a line to its equation ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const m = pick([1, 2, 3, -1, -2, -3]), p = [i(-3, 1), i(-4, 3)], dx = i(1, 3), q = [p[0] + dx, p[1] + m * dx], c = p[1] - m * p[0];
    if (Math.abs(q[1]) > 5 || q[0] > 5 || Math.abs(c) > 9) return mix();
    const m2 = m + pick([1, -1]); if (!m2) return mix(); const E = SHUF4([[m, c, "ok"], [m2, p[1] - m2 * p[0], "A"], [m, c + pick([1, 2, -1, -2]), "B"]], R).map(([k, cc, tag]) => ({ k, c: cc, tag, eq: ALG4(k, cc) }));
    if (new Set(E.map((e) => e.eq)).size < 3) return mix(); return { m, c, p, q, dx, E }; };
  const s1 = (M) => ({ kind: "num", ans: M.m, label: "What is the gradient of the line?", why: (v) => (v === -M.m ? "Check the direction: does the line go up or down from left to right?" : Math.abs(v - 1 / M.m) < 1e-9 && Math.abs(M.m) !== 1 ? "That's the wrong way up: change in y ÷ change in x." : `From ${XY4(...M.p)} to ${XY4(...M.q)}: ${NEG4(M.m * M.dx)} ÷ ${M.dx}`), hint: "change in y ÷ change in x" });
  const s2 = (M) => { const P = [[0, 1], [0, 2], [1, 2]], keep = M.E.map((e, i) => (e.k === M.m ? i : -1)).filter((i) => i >= 0).join("-");
    return { kind: "pick", label: "Which two equations have that gradient?", options: P.map(([a, b]) => ({ t: `${M.E[a].eq} and ${M.E[b].eq}`, v: `${a}-${b}` })), ans: keep, why: () => `The gradient is the coefficient of x: you need ${MX4(M.m)}.`, hint: "the coefficient of x is the gradient" }; };
  const s3 = (M) => { const two = M.E.map((e, i) => [e, i]).filter(([e]) => e.k === M.m);
    return { kind: "pick", label: `Check the point ${XY4(...M.p)}: which equation fits it?`, options: two.map(([e, i]) => ({ t: e.eq, v: String(i) })), ans: String(M.E.findIndex((e) => e.tag === "ok")), why: (raw) => { const e = M.E[+raw]; return e ? `${e.eq}: at x = ${NEG4(M.p[0])} it gives y = ${SUB4(e.k, e.c, M.p[0])} = ${NEG4(e.k * M.p[0] + e.c)}, not ${NEG4(M.p[1])}.` : "Substitute the x-coordinate into each."; }, hint: `substitute x = ${NEG4(M.p[0])}` }; };
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Which is the equation of the line: ${M.E[0].eq}, ${M.E[1].eq} or ${M.E[2].eq}?`, spec: LINEG(M.m, M.c, [M.p, M.q]), steps: steps(M) }; } });
  return { 1: { title: "match a line to its equation", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Gradient", "New: the gradient from the graph", (M) => [s1(M)]), card("Narrow it down", "New: keep the equations with that gradient", (M) => [s1(M), s2(M)]), card("Check a point", "New: substitute a point", (M) => [s1(M), s2(M), s3(M)])] } };
})();

// No Draw graphs tab yet: its assisted steps start from the y-intercept, which comes in U4-L10.
const DRAWQ = false;
