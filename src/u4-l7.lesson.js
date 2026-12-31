// U4-L7 Gradient: lesson-specific interactive code (gradient as the change for each 1 across; gradient from two points and from the equation)
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NEG4 = (v) => (v < 0 ? "−" + Math.abs(v) : String(v));
const SGN4 = (v) => (v < 0 ? "−" + Math.abs(v) : "+" + v);
const XY4 = (x, y) => `(${NEG4(x)}, ${NEG4(y)})`;
const N4 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const CH4 = (opts, v, label) => ({ t: "choice", opts, v, label });
const YN4 = (v, label) => ({ t: "yn", v, label });
const LISTW4 = (a) => a.slice(0, -1).map(NEG4).join(", ") + " and " + NEG4(a[a.length - 1]);
const PLIST4 = (P) => P.slice(0, -1).map((p) => XY4(...p)).join(", ") + " and " + XY4(...P[P.length - 1]);
const GCD4 = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
// a gradient as text: an integer, or a fraction in its simplest form (½, ⅓, ⅔, ¼, ¾ written as one character)
const FR4 = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = GCD4(n, d); n /= g; d /= g; if (d === 1) return NEG4(n); const s = n < 0 ? "−" : "", a = Math.abs(n), U = { "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾", "1/5": "⅕" }; return s + (U[`${a}/${d}`] || `${a}/${d}`); };
const ALG4 = (k, c) => `y = ${k === 1 ? "x" : k === -1 ? "−x" : NEG4(k) + "x"}${c ? (c > 0 ? ` + ${c}` : ` − ${-c}`) : ""}`;
const ALGR4 = (k, c) => `y = ${c} ${k < 0 ? "−" : "+"} ${Math.abs(k) === 1 ? "" : Math.abs(k)}x`; // y = 5 − 2x
const GRID4 = (R = 6) => ({ xr: [-R, R, 1], yr: [-R, R, 1] });
const DOT4 = (x, y, o = {}) => ({ x, y, color: o.color || "accent2", ...(o.label === false ? {} : { label: XY4(x, y), left: x > 2 }) });
// o.fit: size the grid to the points (±6, ±12 or ±20; the ±20 grid has lines every 2)
const FIT4 = (P) => { const M = Math.max(1, ...P.flat().map(Math.abs)); return M <= 5 ? GRID4(6) : M <= 11 ? GRID4(12) : { xr: [-20, 20, 2], yr: [-20, 20, 2] }; };
const LINEG = (m, c, P = [], o = {}) => ({ ...(o.fit ? FIT4(P) : GRID4(o.R)), lines: [{ m, c, color: "accent3" }], pts: P.map(([x, y]) => DOT4(x, y, o)), ...(o.tris ? { tris: o.tris } : {}) });
const TRI4 = (x1, y1, x2, y2) => ({ x1, y1, x2, y2, color: "accent1", runL: SGN4(x2 - x1), riseL: SGN4(y2 - y1) });

// ---------- explorer: the gradient finder ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const PX = 440, LO = -6, HI = 6;
  // two: a line through two marked points; choose its gradient
  const two = (p, q, extra) => { const dx = q[0] - p[0], dy = q[1] - p[1], m = dy / dx;
    const cand = [[FR4(dy, dx), null], [FR4(dx, dy), "That is the change in x ÷ the change in y. Gradient is the change in y ÷ the change in x."], [FR4(-dy, dx), `Check the direction: the line goes ${dy > 0 ? "up" : "down"} from left to right, so the gradient is ${dy > 0 ? "positive" : "negative"}.`], [NEG4(dy), `${NEG4(dy)} is the change in y. Divide it by the change in x, ${dx}.`], [FR4(-dx, dy), "That is upside down, and the sign is wrong too."]];
    const seen = new Set(), C = []; cand.forEach((c) => { if (!seen.has(c[0])) { seen.add(c[0]); C.push(c); } });
    return { kind: "two", p, q, m, c: p[1] - m * p[0], opts: C.slice(0, 4).map((c) => c[0]), why: C.slice(0, 4).map((c) => c[1]), dx, dy, ...extra }; };
  // pick: click a point so the line from p has gradient m
  const pick = (p, m, extra) => ({ kind: "pick", p, m, ...extra });
  const STEPS = [
    two([1, 1], [3, 5], { t: "Gradient from two points", win: "Up 4 while across 2: 4 ÷ 2 = 2. The line goes up 2 for each 1 across." }),
    two([-2, 3], [2, 1], { t: "A negative fraction", win: "Down 2 while across 4: −2 ÷ 4 = −½. The line goes down ½ for each 1 across." }),
    pick([0, -2], 3, { t: "Make a gradient", win: "Up 3 for each 1 across, from (0, −2): (1, 1), (2, 4) and so on." }),
    pick([1, 4], -2, { t: "Make a negative gradient", win: "Down 2 for each 1 across: (2, 2), (3, 0) and so on." }),
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;align-items:start">
    <div data-g style="background:#fff;border-radius:16px;padding:4px;max-width:${PX}px"></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-task style="font-size:21px;font-weight:900;margin:4px 0 6px"></div><div data-how style="font-size:16px;margin-bottom:8px"></div>
      <div data-opts style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:4.5em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b2="next">Next step</button><button type="button" data-b2="free">Skip to free play</button><button type="button" data-b2="new">New one</button><button type="button" data-b2="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, T = null, order = [], tried = new Set(), miss = null, got = null, fb = "", done = false;
  function load(t) { T = t; order = [0, 1, 2, 3].sort(() => Math.random() - 0.5); tried = new Set(); miss = null; got = null; fb = ""; done = false; }
  function spec() {
    if (T.kind === "two") return LINEG(T.m, T.c, [T.p, T.q], { tris: done ? [TRI4(...T.p, ...T.q)] : [] });
    const g = { ...GRID4(), pts: [DOT4(...T.p)], lines: [], segs: [] };
    if (miss) { g.pts.push(DOT4(...miss, { color: "accent1" })); g.segs.push({ x1: T.p[0], y1: T.p[1], x2: miss[0], y2: miss[1], color: "accent1", dash: true }); }
    if (done) { g.pts.push(DOT4(...got)); g.lines.push({ m: T.m, c: T.p[1] - T.m * T.p[0], color: "accent3" }); g.tris = [TRI4(...T.p, ...got)]; }
    return g;
  }
  function render() {
    q("[data-g]").innerHTML = graph(spec(), PX); q("[data-g]").style.cursor = T.kind === "pick" && !done ? "crosshair" : "default"; host.dataset.task = JSON.stringify({ kind: T.kind, p: T.p, m: T.m }); // for the tests
    q("[data-task]").innerHTML = T.kind === "two" ? tex(`What is the gradient of the line through ${XY4(...T.p)} and ${XY4(...T.q)}?`) : tex(`Click a second point so that the line from ${XY4(...T.p)} has gradient ${NEG4(T.m)}.`);
    q("[data-how]").textContent = done ? (freeMode ? "Press New one for another." : "Then press Next step.") : T.kind === "two" ? "Choose one." : "Click the grid where the lines cross.";
    q("[data-opts]").style.display = T.kind === "two" ? "" : "none";
    q("[data-opts]").innerHTML = T.kind !== "two" ? "" : order.filter((i) => i < T.opts.length).map((i) => `<button type="button" data-o="${i}" style="font-size:20px;padding:8px 10px${tried.has(i) ? ";opacity:.45" : ""}${done && i === 0 ? ";background:#D6F5EC;border-color:#0F6E5C" : ""}"${done || tried.has(i) ? " disabled" : ""}>${tex(T.opts[i])}</button>`).join("");
    q("[data-opts]").querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => { pickOpt(+b.dataset.o); render(); }));
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !done; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; }
  function pickOpt(i) {
    if (done || tried.has(i)) return;
    if (i === 0) { done = true; fb = `✓ ${freeMode ? tex(`Change in y ${SGN4(T.dy)}, change in x ${SGN4(T.dx)}: ${NEG4(T.dy)} ÷ ${T.dx} = ${T.opts[0]}.`) : `<b>${tex(STEPS[step].win)}</b>`}`; }
    else { tried.add(i); fb = `✗ ${tex(T.why[i])}`; }
  }
  function hit(x, y) {
    if (done || T.kind !== "pick") return; const dx = x - T.p[0], dy = y - T.p[1];
    if (!dx) { miss = [x, y]; fb = `✗ ${tex(`That point is straight ${dy > 0 ? "above" : dy < 0 ? "below" : "on"} ${XY4(...T.p)}: you need to go across as well.`)}`; return; }
    if (dy === T.m * dx) { done = true; got = [x, y]; miss = null; fb = `✓ ${freeMode ? tex(`${NEG4(dy)} ÷ ${NEG4(dx)} = ${NEG4(T.m)}.`) : `<b>${tex(STEPS[step].win)}</b>`}`; return; }
    miss = [x, y]; fb = `✗ ${tex(`From ${XY4(...T.p)} to ${XY4(x, y)}: ${NEG4(dy)} ÷ ${NEG4(dx)} = ${FR4(dy, dx)}, not ${NEG4(T.m)}. ${dy * T.m < 0 ? "Check the direction: up or down?" : `Go ${dx > 0 ? "1 across" : "1 back"}, then ${T.m > 0 === dx > 0 ? "up" : "down"} ${Math.abs(T.m)}.`}`)}`;
  }
  q("[data-g]").addEventListener("click", (e) => {
    if (!T || T.kind !== "pick") return; const sv = q("[data-g] svg"); if (!sv) return; const r = sv.getBoundingClientRect(), k = PX / r.width, pad = 26, iw = PX - 2 * pad;
    const sx = (e.clientX - r.left) * k, sy = (e.clientY - r.top) * k, x = Math.round(LO + ((sx - pad) / iw) * (HI - LO)), y = Math.round(HI - ((sy - pad) / iw) * (HI - LO));
    if (x < LO || x > HI || y < LO || y > HI) return; hit(x, y); render(); });
  const rnd = () => { const R = Math.random, i = (a, b) => a + Math.floor(R() * (b - a + 1));
    for (let t = 0; t < 300; t++) {
      if (R() < 0.5) { const p = [i(-4, 2), i(-4, 4)], dx = i(1, 4), dy = [i(-6, -1), i(1, 6)][i(0, 1)], q2 = [p[0] + dx, p[1] + dy]; if (Math.abs(q2[1]) > 5 || q2[0] > 5 || Math.abs(dy) === Math.abs(dx)) continue; return two(p, q2, {}); }
      const m = [1, 2, 3, -1, -2, -3][i(0, 5)], p = [i(-3, 2), i(-3, 3)]; if (Math.abs(p[1] + m) > 5) continue; return pick(p, m, {}); }
    return two([0, 0], [2, 4], {}); };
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
  gradient: () => ({ spec: LINEG(2, -1, [[0, -1], [1, 1]], { R: 5, label: false, tris: [TRI4(0, -1, 1, 1)] }), cap: "gradient 2: up 2 for each 1 across" }),
  steepness: (t) => { const k = Math.floor(t / 1.3) % 2; return { spec: { ...GRID4(5), lines: [{ m: k ? 4 : 1, c: 0, color: "accent3" }] }, cap: k ? "gradient 4: steep" : "gradient 1: less steep" }; },
  "positive gradient": () => ({ spec: LINEG(2, 1, [], { R: 5 }), cap: "y = 2x + 1: up from left to right" }),
  "negative gradient": () => ({ spec: LINEG(-3, 5, [], { R: 5 }), cap: "y = 5 − 3x: down from left to right" }),
  coefficient: () => ({ spec: LINEG(4, -3, [[0, -3], [1, 1]], { R: 5, label: false, tris: [TRI4(0, -3, 1, 1)] }), cap: "y = 4x − 3: the coefficient of x is 4" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  step: (t) => { const n = Math.floor(t / 0.9) % 4; return { spec: LINEG(2, -1, [[0, -1], [1, 1], [2, 3]], { R: 4, label: false, tris: [TRI4(0, -1, 1, 1), TRI4(1, 1, 2, 3)].slice(0, Math.min(n, 2)) }), step: n ? "+2 for each 1 across" : "how steep?", cap: "gradient 2" }; },
  divide: (t) => { const k = Math.floor(t / 1.3) % 2; return { spec: LINEG(3, -1, [[1, 2], [4, 11]], { R: 12, label: false, tris: k ? [TRI4(1, 2, 4, 11)] : [] }), step: k ? "9 ÷ 3 = 3" : "(1, 2) and (4, 11)", cap: "change in y ÷ change in x" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    const tabQ = (xs, ys) => `x = ${LISTW4(xs)} gives y = ${LISTW4(ys)}`;
    const twoQ = (p, q2) => `Find the gradient of the line through ${XY4(...p)} and ${XY4(...q2)}.`;
    const frac = (n, d) => { const g = GCD4(n, d); return [n / g, d / g]; };
    const fracAns = (n, d) => { const [a, b] = frac(n, d); return { a: FR4(a, b), v: a / b }; };
    const G = {
      // part 1: gradient as the change for each 1 across
      "0-green-0": () => { const k = int(1, 6), c = int(-3, 6), xs = [0, 1, 2, 3]; return { q: `${tabQ(xs, xs.map((x) => k * x + c))}. Find the gradient.`, a: String(k), parts: [N4(k, "Gradient")] }; },
      "0-green-1": () => { const k = -int(1, 5), c = int(6, 16), xs = [0, 1, 2, 3]; return { q: `${tabQ(xs, xs.map((x) => k * x + c))}. Find the gradient.`, a: NEG4(k), parts: [N4(k, "Gradient")] }; },
      "0-green-2": () => { const k = pick([1, 2, 3, -1, -2, -3]), c = int(-3, 3), x0 = int(-2, 1), X = [x0, x0 + 2]; if (X.some((x) => Math.abs(k * x + c) > 6)) return null; return { q: "Find the gradient of the line.", a: NEG4(k), parts: [N4(k, "Gradient")], graph: LINEG(k, c, X.map((x) => [x, k * x + c])) }; },
      "0-green-3": () => { const m = nz(-8, 8); return { q: `A line has gradient ${NEG4(m)}. Does it go up or down from left to right?`, a: m > 0 ? "Up" : "Down", parts: [CH4(["up", "down"], m > 0 ? 0 : 1, "Direction")] }; },
      "0-green-4": () => { const a = int(1, 9); let b; do b = int(1, 9); while (b === a); return { q: `Which is steeper: a line with gradient ${a} or a line with gradient ${b}?`, a: `Gradient ${Math.max(a, b)}`, parts: [CH4([`gradient ${a}`, `gradient ${b}`], a > b ? 0 : 1, "Steeper")] }; },
      "0-yellow-0": () => { const k = int(2, 6), c = int(-12, -4), x0 = int(1, 2), xs = [x0, x0 + 1, x0 + 2, x0 + 3]; return { q: `${tabQ(xs, xs.map((x) => k * x + c))}. Find the gradient.`, a: String(k), parts: [N4(k, "Gradient")] }; },
      "0-yellow-1": () => { const k = -int(2, 5), c = int(-3, 3), xs = [-2, -1, 0, 1]; return { q: `${tabQ(xs, xs.map((x) => k * x + c))}. Find the gradient.`, a: NEG4(k), parts: [N4(k, "Gradient")] }; },
      "0-yellow-2": () => { const k = nz(-7, 9), c = int(-5, 6); return { q: `A line goes through ${XY4(0, c)} and ${XY4(1, k + c)}. Find its gradient.`, a: NEG4(k), parts: [N4(k, "Gradient")] }; },
      "0-yellow-3": () => { const a = int(2, 9); let b; do b = int(1, 9); while (b === a); const neg = R() < 0.5, A = neg ? -a : a, B = neg ? b : -b, steep = a > b ? 0 : 1; return { q: `Which is steeper: a line with gradient ${NEG4(A)} or a line with gradient ${NEG4(B)}?`, a: `Gradient ${NEG4([A, B][steep])}`, parts: [CH4([`gradient ${NEG4(A)}`, `gradient ${NEG4(B)}`], steep, "Steeper")] }; },
      "0-yellow-4": () => { const m = nz(-5, 6), p = int(-3, 4), q2 = int(-5, 6); return { q: `A line has gradient ${NEG4(m)} and goes through ${XY4(p, q2)}. Find y when x = ${NEG4(p + 1)}.`, a: NEG4(q2 + m), parts: [N4(q2 + m, "y")] }; },
      "0-red-0": () => { const m = -int(1, 4), p = int(-2, 3), q2 = int(2, 9), n = int(2, 4); return { q: `A line has gradient ${NEG4(m)} and goes through ${XY4(p, q2)}. Find y when x = ${NEG4(p + n)}.`, a: NEG4(q2 + m * n), parts: [N4(q2 + m * n, "y")] }; },
      "0-red-1": () => { const k = nz(-4, 5), c = int(-3, 5), xs = [0, 2, 4, 6]; return { q: `${tabQ(xs, xs.map((x) => k * x + c))}. Find the gradient.`, a: NEG4(k), parts: [N4(k, "Gradient")] }; },
      "0-red-2": () => { const m = nz(-5, 6), p = int(1, 4), c = int(-6, 6); return { q: `A line has gradient ${NEG4(m)} and goes through ${XY4(p, m * p + c)}. Find y when x = 0.`, a: NEG4(c), parts: [N4(c, "y")] }; },
      "0-red-3": () => { const m = nz(-4, 6), c = int(-5, 5), x = int(2, 4), yes = R() < 0.5, y = m * x + c + (yes ? 0 : pick([1, -1, m])); if (!yes && y === m * x + c) return null; return { q: `A line has gradient ${NEG4(m)} and goes through ${XY4(0, c)}. Does it go through ${XY4(x, y)}?`, a: yes ? "Yes" : `No: at x = ${x}, y = ${NEG4(m * x + c)}`, parts: [YN4(yes, "Goes through it?")] }; },
      "0-red-4": () => { const m = pick([0.5, 1.5, 2.5]), c = int(-2, 4), xs = [0, 1, 2, 3]; return { q: `${tabQ(xs, xs.map((x) => m * x + c))}. Find the gradient.`, a: m === 0.5 ? "½" : String(m), parts: [N4(m, "Gradient")] }; },
      // part 2: two points and the equation
      "1-green-0": () => { const m = int(1, 5), p = [int(0, 3), int(-2, 4)], dx = int(1, 3), q2 = [p[0] + dx, p[1] + m * dx]; return { q: twoQ(p, q2), a: String(m), parts: [N4(m, "Gradient")] }; },
      "1-green-1": () => { const m = -int(1, 5), p = [int(0, 2), int(4, 10)], dx = int(1, 3), q2 = [p[0] + dx, p[1] + m * dx]; return { q: twoQ(p, q2), a: NEG4(m), parts: [N4(m, "Gradient")] }; },
      "1-green-2": () => { const k = int(2, 9), c = nz(-8, 8); return { q: `What is the gradient of ${ALG4(k, c)}?`, a: String(k), parts: [N4(k, "Gradient")] }; },
      "1-green-3": () => { const k = -int(1, 9), c = nz(-8, 8); return { q: `What is the gradient of ${ALG4(k, c)}?`, a: NEG4(k), parts: [N4(k, "Gradient")] }; },
      "1-green-4": () => { const d = pick([2, 3, 4]), p = [int(0, 3), int(-2, 3)], n = pick([2, 3]), q2 = [p[0] + d * n, p[1] + n]; const f = fracAns(n, d * n); return { q: twoQ(p, q2) + (f.v * 1000 % 1 ? " Give it as a fraction." : ""), a: f.a, parts: [N4(f.v, "Gradient")] }; },
      "1-yellow-0": () => { const m = int(2, 4), p = [int(-4, -1), int(-6, -1)], dx = int(2, 4), q2 = [p[0] + dx, p[1] + m * dx]; return { q: twoQ(p, q2), a: String(m), parts: [N4(m, "Gradient")] }; },
      "1-yellow-1": () => { const m = -int(2, 4), p = [int(-2, 2), int(3, 8)], dx = 3, q2 = [p[0] + dx, p[1] + m * dx]; return { q: twoQ(p, q2), a: NEG4(m), parts: [N4(m, "Gradient")] }; },
      "1-yellow-2": () => { const k = int(2, 7), c = int(2, 12); return { q: `What is the gradient of ${ALGR4(-k, c)}?`, a: NEG4(-k), parts: [N4(-k, "Gradient")] }; },
      "1-yellow-3": () => { const [n, d] = pick([[1, 2], [1, 3], [1, 4], [2, 3], [3, 4]]), k = pick([1, 2]), p = [int(-2, 1), int(-2, 3)], q2 = [p[0] + d * k, p[1] + n * k], f = fracAns(n, d); return { q: twoQ(p, q2) + (f.v * 1000 % 1 ? " Give it as a fraction." : ""), a: f.a, parts: [N4(f.v, "Gradient")] }; },
      "1-yellow-4": () => { const a = int(1, 6); let b; do b = int(1, 7); while (b === a); const L1 = ALG4(a, int(-6, 8)), L2 = ALG4(-b, int(-6, 8)), O = R() < 0.5 ? [L1, L2] : [L2, L1], st = a > b ? L1 : L2; return { q: `Which line is steeper: ${O[0]} or ${O[1]}?`, a: st, parts: [CH4(O, O.indexOf(st), "Steeper")] }; },
      "1-red-0": () => { const [n, d] = pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5]]), k = pick([1, 2]), p = [int(-4, -1), int(1, 5)], q2 = [p[0] + d * k, p[1] - n * k], f = fracAns(-n, d); return { q: twoQ(p, q2) + (f.v * 1000 % 1 ? " Give it as a fraction." : ""), a: f.a, parts: [N4(f.v, "Gradient")] }; },
      "1-red-1": () => { const m = nz(-4, 5), p = [int(-2, 3), int(-4, 5)], dx = int(2, 4), k = p[1] + m * dx; return { q: `The line through ${XY4(...p)} and (${NEG4(p[0] + dx)}, k) has gradient ${NEG4(m)}. Find k.`, a: NEG4(k), parts: [N4(k, "k")] }; },
      "1-red-2": () => { const m = nz(-4, 4), p = [int(-2, 2), int(-3, 4)], dx = int(2, 5), a = p[0] + dx, y = p[1] + m * dx; return { q: `The line through ${XY4(...p)} and (a, ${NEG4(y)}) has gradient ${NEG4(m)}. Find a.`, a: NEG4(a), parts: [N4(a, "a")] }; },
      "1-red-3": () => { const m = nz(-5, 6), c = nz(-8, 8); return { q: `Write the equation of the line with gradient ${NEG4(m)} that goes through ${XY4(0, c)}.`, a: ALG4(m, c), parts: [{ t: "eq", v: ALG4(m, c).replace(/−/g, "-"), label: "Equation" }] }; },
      "1-red-4": () => { const m = nz(-4, 5), x0 = int(-2, 2), c = int(-4, 6), d = pick([1, 2, 3]), yes = R() < 0.5, P = [0, 1, 2].map((i) => [x0 + i * d, m * (x0 + i * d) + c + (i === 2 && !yes ? pick([1, -1]) : 0)]), ask = yes ? m : m; return { q: `Do ${PLIST4(P)} lie on one line with gradient ${NEG4(ask)}?`, a: yes ? `Yes: ${NEG4(m * d)} ÷ ${d} = ${NEG4(m)} both times` : "No: the gradients are different", parts: [YN4(yes, "One line?")] }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "x goes up 1 each time. How much does y go up?", look: [/gradient/] }, "0-green-1": { how: 0, t: "y goes down, so the gradient is negative.", look: [/gradient/] },
    "0-green-2": { how: 1, t: "Start at a point on the line, go 1 across, then up or down to the line.", look: [/line/] }, "0-green-3": { how: 2, t: "Positive: up. Negative: down.", look: [/gradient/] },
    "0-green-4": { how: 2, t: "The bigger gradient is steeper.", look: [/steeper/] },
    "0-yellow-0": { how: 0, t: "Find the step in y for each 1 across.", look: [/gradient/] }, "0-yellow-1": { how: 0, t: "The step in y, with its sign.", look: [/gradient/] },
    "0-yellow-2": { how: 0, t: "From x = 0 to x = 1, how much does y change?", look: [/gradient/] }, "0-yellow-3": { how: 2, t: "Ignore the signs: the bigger number is steeper.", look: [/steeper/] },
    "0-yellow-4": { how: 0, t: "One more across: add the gradient once.", look: [/Find y/] },
    "0-red-0": { how: 0, t: "Count how many across, then add the gradient that many times.", look: [/Find y/] }, "0-red-1": { how: 0, t: "x goes up 2 each time: halve the step in y.", look: [/gradient/] },
    "0-red-2": { how: 0, t: "Go back to x = 0: take the gradient away once for each 1 back.", look: [/x = 0/] }, "0-red-3": { how: 0, t: "Start at (0, c) and add the gradient once for each 1 across.", look: [/go through/] },
    "0-red-4": { how: 0, t: "The step in y can be a decimal.", look: [/gradient/] },
    "1-green-0": { how: 0, t: "Change in y ÷ change in x.", look: [/gradient/] }, "1-green-1": { how: 0, t: "Change in y ÷ change in x. y goes down, so it's negative.", look: [/gradient/] },
    "1-green-2": { how: 2, t: "The gradient is the coefficient of x.", look: [/gradient/] }, "1-green-3": { how: 2, t: "The coefficient of x, with its sign.", look: [/gradient/] },
    "1-green-4": { how: 1, t: "Change in y ÷ change in x. Simplify the fraction.", look: [/gradient/] },
    "1-yellow-0": { how: 0, t: "Take care with the negatives: subtract carefully.", look: [/gradient/] }, "1-yellow-1": { how: 0, t: "Change in y ÷ change in x.", look: [/gradient/] },
    "1-yellow-2": { how: 2, t: "Find the x term. Its coefficient is the gradient.", look: [/gradient/] }, "1-yellow-3": { how: 1, t: "Change in y ÷ change in x, as a fraction.", look: [/gradient/] },
    "1-yellow-4": { how: 2, t: "Find each gradient. Ignore the signs: the bigger is steeper.", look: [/steeper/] },
    "1-red-0": { how: 1, t: "Change in y ÷ change in x. Negative, and a fraction.", look: [/gradient/] }, "1-red-1": { how: 0, t: "Change in y = gradient × change in x.", look: [/Find k/] },
    "1-red-2": { how: 0, t: "Change in x = change in y ÷ gradient.", look: [/Find a/] }, "1-red-3": { how: 2, t: "The gradient goes in front of x; the line goes through (0, c), so y = c when x = 0.", look: [/equation/] },
    "1-red-4": { how: 0, t: "Find the gradient between each pair of points.", look: [/one line/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Gradient", intro: "A new question every time. Pick your level.", visLabel: "Show the line",
  note: "Easy: gradient from a table. Medium: gradient from two points. Hard: a fraction gradient from two points.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    if (level === "easy") { const k = nz(-6, 6), c = int(-5, 8), xs = [0, 1, 2, 3]; if (Math.abs(3 * k + c) > 20) return this.make(level); return { q: `x = ${LISTW4(xs)} gives y = ${LISTW4(xs.map((x) => k * x + c))}. Find the gradient.`, ans: k, work: `y changes by ${SGN4(k)} each time x goes up 1: gradient ${NEG4(k)}.`, spec: LINEG(k, c, xs.map((x) => [x, k * x + c]), { fit: true, label: false }) }; }
    if (level === "medium") { const m = nz(-5, 5), p = [int(-4, 2), int(-5, 5)], dx = int(2, 5), q2 = [p[0] + dx, p[1] + m * dx]; if (Math.abs(q2[1]) > 20) return this.make(level); return { q: `Find the gradient of the line through ${XY4(...p)} and ${XY4(...q2)}.`, ans: m, work: `Change in y ${SGN4(m * dx)}, change in x ${SGN4(dx)}: ${NEG4(m * dx)} ÷ ${dx} = ${NEG4(m)}.`, spec: LINEG(m, p[1] - m * p[0], [p, q2], { fit: true, tris: [TRI4(...p, ...q2)] }) }; }
    const [n, d] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 2], [5, 2]]), s = pick([1, -1]), p = [int(-5, 1), int(-4, 4)], q2 = [p[0] + 2 * d, p[1] + 2 * s * n];
    return { q: `Find the gradient of the line through ${XY4(...p)} and ${XY4(...q2)}. ${d % 3 ? "Give it as a fraction or a decimal." : "Give it as a fraction."}`, ans: (s * n) / d, work: `Change in y ${SGN4(2 * s * n)}, change in x +${2 * d}: ${NEG4(2 * s * n)} ÷ ${2 * d} = ${FR4(s * n, d)}.`, spec: LINEG((s * n) / d, p[1] - ((s * n) / d) * p[0], [p, q2], { fit: true, tris: [TRI4(...p, ...q2)] }) };
  },
});

const GRAPHQ = { "0-green": 2 };
const PRACTICE_VIS = { title: "practice grid", sub: "Bronze 3 uses this grid.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }] };

// ---------- Build it up: gradient from two points ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1)); let m; do m = i(-4, 4); while (!m); const p = [i(-4, 2), i(-4, 4)], dx = i(2, 4); if (Math.abs(p[1] + m * dx) > 10) return mix(); return { m, p, q: [p[0] + dx, p[1] + m * dx], dx, dy: m * dx }; };
  const s1 = (M) => ({ kind: "num", ans: M.dx, label: "What is the change in x?", why: (v) => (v === -M.dx ? "Second x take away first x." : `From ${NEG4(M.p[0])} to ${NEG4(M.q[0])}.`), hint: "the second x minus the first x" });
  const s2 = (M) => ({ kind: "num", ans: M.dy, label: "What is the change in y?", why: (v) => (v === -M.dy ? `Check the sign: does y go up or down from ${NEG4(M.p[1])} to ${NEG4(M.q[1])}?` : `From ${NEG4(M.p[1])} to ${NEG4(M.q[1])}.`), hint: "the second y minus the first y" });
  const s3 = (M) => ({ kind: "num", ans: M.m, label: "So what is the gradient?", why: (v) => (Math.abs(v - M.dx / M.dy) < 1e-9 ? "That's the wrong way up: change in y ÷ change in x." : `${NEG4(M.dy)} ÷ ${M.dx}`), hint: "change in y ÷ change in x" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Find the gradient of the line through ${XY4(...M.p)} and ${XY4(...M.q)}.`, spec: LINEG(M.m, M.p[1] - M.m * M.p[0], [M.p, M.q], { fit: true }), steps: steps(M) }; } });
  return { 1: { title: "gradient from two points", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Across", "New: the change in x", (M) => [s1(M)]), card("Up or down", "New: the change in y", (M) => [s1(M), s2(M)]), card("Divide", "New: change in y ÷ change in x", (M) => [s1(M), s2(M), s3(M)])] } };
})();

// No Draw graphs tab yet: its assisted steps start from the y-intercept, which comes in U4-L10.
const DRAWQ = false;
