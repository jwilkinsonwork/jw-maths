// U4-L6 Linear graphs: lesson-specific interactive code (linear and non-linear graphs; patterns in the coordinates of linear graphs)
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NEG4 = (v) => (v < 0 ? "−" + Math.abs(v) : String(v));
const SGN4 = (v) => (v < 0 ? "−" + Math.abs(v) : "+" + v);
const XY4 = (x, y) => `(${NEG4(x)}, ${NEG4(y)})`;
const N4 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const CH4 = (opts, v, label) => ({ t: "choice", opts, v, label });
const YN4 = (v, label) => ({ t: "yn", v, label });
const SET4 = (P, label = "Points") => ({ t: "coords", set: P.map((p) => p.slice()), label, ph: "e.g. (1, 2), (3, 4)" });
const LISTW4 = (a) => a.slice(0, -1).map(NEG4).join(", ") + " and " + NEG4(a[a.length - 1]);
const PLIST4 = (P) => P.slice(0, -1).map((p) => XY4(...p)).join(", ") + " and " + XY4(...P[P.length - 1]);
const STEPS4 = (ys) => ys.slice(1).map((y, i) => y - ys[i]);
const LIN4 = (ys) => new Set(STEPS4(ys)).size === 1;
const ALG4 = (k, c) => `y = ${k === 1 ? "x" : k === -1 ? "−x" : NEG4(k) + "x"}${c ? (c > 0 ? ` + ${c}` : ` − ${-c}`) : ""}`;
const SQ4 = (c, b = 0) => `y = x²${b ? (b > 0 ? ` + ${b === 1 ? "" : b}x` : ` − ${b === -1 ? "" : -b}x`) : ""}${c ? (c > 0 ? ` + ${c}` : ` − ${-c}`) : ""}`;
const CURVE4 = (f, x0, x1, color = "accent1", n = 60) => { const o = []; for (let i = 0; i < n; i++) { const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n; o.push({ x1: a, y1: f(a), x2: b, y2: f(b), color, width: 2.6 }); } return o; };
const DOTS4 = (P, o = {}) => P.map(([x, y]) => ({ x, y, color: o.color || "accent2", ...(o.labels ? { label: XY4(x, y), left: x > 2 } : {}) }));
const GRID4 = (R = 6) => ({ xr: [-R, R, 1], yr: [-R, R, 1] });
const LINEG = (k, c, P = [], o = {}) => ({ ...GRID4(o.R), lines: [{ m: k, c, color: "accent3" }], pts: DOTS4(P, o) });
const CURVEG = (f, P = [], o = {}) => ({ ...GRID4(o.R), segs: CURVE4(f, -(o.R || 6), o.R || 6), pts: DOTS4(P, o) });
const PTSG = (P, o = {}) => ({ ...GRID4(o.R), pts: DOTS4(P, o) });

// ---------- explorer: linear or not? ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const PX = 440, LO = -6, HI = 6;
  // judge: points that are linear or not; f draws the line or curve through them once answered
  const judge = (P, lin, f, extra) => ({ kind: "judge", P, lin, f, ...extra });
  const nxt = (k, c, xs, tx, extra) => ({ kind: "next", k, c, P: xs.map((x) => [x, k * x + c]), tx, ty: k * tx + c, ...extra });
  const STEPS = [
    judge([-1, 0, 1, 2, 3].map((x) => [x, 2 * x - 1]), true, { m: 2, c: -1 }, { t: "Linear or not?", win: "The steps are +2 every time: constant, so one straight line goes through all the points." }),
    judge([-2, -1, 0, 1, 2].map((x) => [x, x * x - 3]), false, (x) => x * x - 3, { t: "A curve", win: "The steps are −3, −1, +1, +3: they change, so the points lie on a curve." }),
    nxt(3, -4, [0, 1, 2], 3, { t: "Predict the next point", win: "The step is +3: from (2, 2), the next point is (3, 5)." }),
    nxt(-2, 3, [1, 2, 3], 0, { t: "Going backwards", win: "Going back one step undoes −2: from (1, 1) back to (0, 3)." }),
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;align-items:start">
    <div data-g style="background:#fff;border-radius:16px;padding:4px;max-width:${PX}px"></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-task style="font-size:21px;font-weight:900;margin:4px 0 6px"></div><div data-tab style="margin-bottom:6px"></div><div data-how style="font-size:16px;margin-bottom:8px"></div>
      <div data-opts style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:4.5em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b2="next">Next step</button><button type="button" data-b2="free">Skip to free play</button><button type="button" data-b2="new">New one</button><button type="button" data-b2="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, T = null, miss = null, tried = new Set(), fb = "", done = false;
  function load(t) { T = t; miss = null; tried = new Set(); fb = ""; done = false; }
  const OPTS = ["linear", "non-linear"];
  function spec() {
    if (T.kind === "judge") { const g = PTSG(T.P); if (done) { if (T.lin) g.lines = [{ ...T.f, color: "accent3" }]; else if (T.f) g.segs = CURVE4(T.f, LO, HI); } return g; } // a bumped set of points has no curve to draw
    const g = PTSG(T.P, { labels: true }); if (miss) g.pts.push({ x: miss[0], y: miss[1], color: "accent1", label: XY4(...miss), left: miss[0] > 2 });
    if (done) { g.pts.push({ x: T.tx, y: T.ty, color: "accent2", label: XY4(T.tx, T.ty), left: T.tx > 2 }); g.lines = [{ m: T.k, c: T.c, color: "accent3" }]; } return g;
  }
  const tab = (P) => `<table style="border-collapse:collapse;font-size:17px">${["x", "y"].map((r, j) => `<tr><th style="padding:2px 8px;border:1px solid #C9CFDB;background:#EEF1F6">${tex(r)}</th>${P.map((p) => `<td style="padding:2px 9px;border:1px solid #C9CFDB;text-align:center">${tex(NEG4(p[j]))}</td>`).join("")}</tr>`).join("")}</table>`;
  function render() {
    q("[data-g]").innerHTML = graph(spec(), PX); q("[data-g]").style.cursor = T.kind === "next" && !done ? "crosshair" : "default"; host.dataset.task = JSON.stringify({ kind: T.kind, lin: T.lin, tx: T.tx, ty: T.ty }); // for the tests
    q("[data-task]").innerHTML = T.kind === "judge" ? "Are these points linear or non-linear?" : tex(`These points are on a straight line. Click where the point with x = ${NEG4(T.tx)} goes.`);
    q("[data-tab]").innerHTML = tab(T.P);
    q("[data-how]").textContent = done ? (freeMode ? "Press New one for another." : "Then press Next step.") : T.kind === "judge" ? "Look at the steps in y, then choose." : "Click the grid where the lines cross.";
    q("[data-opts]").style.display = T.kind === "judge" ? "" : "none";
    q("[data-opts]").innerHTML = T.kind !== "judge" ? "" : OPTS.map((o, i) => { const right = (i === 0) === T.lin; return `<button type="button" data-o="${i}" style="font-size:19px;padding:8px 10px${tried.has(i) ? ";opacity:.45" : ""}${done && right ? ";background:#D6F5EC;border-color:#0F6E5C" : ""}"${done || tried.has(i) ? " disabled" : ""}>${o}</button>`; }).join("");
    q("[data-opts]").querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => { pickOpt(+b.dataset.o); render(); }));
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !done; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; }
  function pickOpt(i) {
    if (done || tried.has(i)) return; const st = STEPS4(T.P.map((p) => p[1])).map(SGN4).join(", ");
    if ((i === 0) === T.lin) { done = true; fb = `✓ ${freeMode ? tex(T.lin ? `The steps are ${st}: all the same, so the points lie on a straight line.` : `The steps are ${st}: they change, so the points don't lie on a straight line.`) : `<b>${tex(STEPS[step].win)}</b>`}`; }
    else { tried.add(i); fb = `✗ ${tex(T.lin ? `Check the steps in y: ${st}. They are all the same, so a ruler goes through every point.` : `Check the steps in y: ${st}. They aren't all the same, so no ruler goes through every point.`)}`; }
  }
  function hit(x, y) {
    if (done || T.kind !== "next") return;
    if (x === T.tx && y === T.ty) { done = true; miss = null; fb = `✓ ${tex(`${XY4(x, y)} is on the line.`)}${freeMode ? "" : `<br><b>${tex(STEPS[step].win)}</b>`}`; return; }
    miss = [x, y]; const k = T.k;
    fb = `✗ ${tex(x !== T.tx ? `That point has x = ${NEG4(x)}. The point you want has x = ${NEG4(T.tx)}.` : `x = ${NEG4(x)} is right, but check y. The step is ${SGN4(k)} each time x goes up 1${T.tx < T.P[0][0] ? ", so going back you do the opposite" : ""}.`)}`;
  }
  q("[data-g]").addEventListener("click", (e) => {
    if (!T || T.kind !== "next") return; const sv = q("[data-g] svg"); if (!sv) return; const r = sv.getBoundingClientRect(), k = PX / r.width, pad = 26, iw = PX - 2 * pad;
    const sx = (e.clientX - r.left) * k, sy = (e.clientY - r.top) * k, x = Math.round(LO + ((sx - pad) / iw) * (HI - LO)), y = Math.round(HI - ((sy - pad) / iw) * (HI - LO));
    if (x < LO || x > HI || y < LO || y > HI) return; hit(x, y); render(); });
  const rnd = () => { const R = Math.random, i = (a, b) => a + Math.floor(R() * (b - a + 1));
    for (let t = 0; t < 300; t++) {
      const kind = i(0, 2);
      if (kind === 0) { const k = [1, 2, -1, -2, 3][i(0, 4)], c = i(-3, 3), x0 = i(-3, 0), P = [0, 1, 2, 3].map((d) => [x0 + d, k * (x0 + d) + c]); if (P.some((p) => Math.abs(p[1]) > 6)) continue;
        if (R() < 0.5) return judge(P, true, { m: k, c }, {});
        const j = i(1, 2), Q = P.map((p, n) => (n === j ? [p[0], p[1] + [1, -1][i(0, 1)]] : p)); if (Q.some((p) => Math.abs(p[1]) > 6)) continue; return judge(Q, false, null, { bumped: true }); }
      if (kind === 1) { if (R() < 0.6) { const c = i(-4, 2), P = [-2, -1, 0, 1, 2].map((x) => [x, x * x + c]); return judge(P, false, (x) => x * x + c, {}); }
        const c = i(1, 2), P = [0, 1, 2, 3].map((x) => [x, 2 ** x - c]); return judge(P, false, (x) => 2 ** x - c, {}); }
      const k = [1, 2, -1, -2, 3][i(0, 4)], c = i(-3, 3), x0 = i(-2, 1), xs = [x0, x0 + 1, x0 + 2], back = R() < 0.4, tx = back ? x0 - 1 : x0 + 3;
      if ([...xs, tx].some((x) => Math.abs(k * x + c) > 6)) continue; return nxt(k, c, xs, tx, {}); }
    return nxt(2, 0, [0, 1, 2], 3, {}); };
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
  "non-linear": () => ({ spec: CURVEG((x) => x * x - 2, [-2, -1, 0, 1, 2].map((x) => [x, x * x - 2]), { R: 4 }), cap: "y = x² − 2 is non-linear: a curve" }),
  curve: (t) => { const n = 10 + (Math.floor(t * 20) % 50), g = { ...GRID4(4), segs: CURVE4((x) => x * x - 2, -2.8, 2.8).slice(0, n) }; return { spec: g, cap: "a curve bends" }; },
  difference: () => ({ spec: { ...GRID4(6), pts: DOTS4([[1, 2], [2, 5]], { labels: true }), tris: [{ x1: 1, y1: 2, x2: 2, y2: 5, color: "accent1", runL: "+1", riseL: "+3" }] }, cap: "from y = 2 to y = 5 the difference is +3" }),
  constant: () => { const g = LINEG(2, -1, [0, 1, 2, 3].map((x) => [x, 2 * x - 1]), { R: 6 }); g.tris = [0, 1, 2].map((x) => ({ x1: x, y1: 2 * x - 1, x2: x + 1, y2: 2 * x + 1, color: "accent1", runL: "+1", riseL: "+2" })); return { spec: g, cap: "a constant step of +2" }; },
  predict: () => { const g = LINEG(1, 1, [0, 1, 2].map((x) => [x, x + 1]), { R: 6 }); g.pts.push({ x: 4, y: 5, color: "accent1", label: "(4, 5)" }); return { spec: g, cap: "steps of +1: predict (4, 5)" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  judge: (t) => { const k = Math.floor(t / 1.4) % 2; return k ? { spec: CURVEG((x) => x * x - 2, [-2, -1, 0, 1, 2].map((x) => [x, x * x - 2]), { R: 4 }), step: "non-linear", cap: "a curve" } : { spec: LINEG(2, -1, [-1, 0, 1, 2].map((x) => [x, 2 * x - 1]), { R: 4 }), step: "linear", cap: "a straight line" }; },
  steps: (t) => { const n = Math.floor(t / 0.9) % 5, g = LINEG(3, -1, [0, 1, 2].map((x) => [x, 3 * x - 1]), { R: 6 }); g.tris = [0, 1].slice(0, Math.min(n, 2)).map((x) => ({ x1: x, y1: 3 * x - 1, x2: x + 1, y2: 3 * x + 2, color: "accent1", runL: "+1", riseL: "+3" }));
    return { spec: g, step: n ? ["+3", "+3, +3", "+3, +3", "+3, +3"][n - 1] : "find the step", cap: "the same step each time" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    const K = () => pick([1, 2, 3, 4, -1, -2, -3]);
    const linPts = (k, c, xs) => xs.map((x) => [x, k * x + c]);
    const bump = (P) => { const j = int(1, P.length - 2), d = pick([1, -1, 2]); return P.map((p, n) => (n === j ? [p[0], p[1] + d] : p)); };
    const nonLin = () => pick([() => { const c = int(-3, 3); return [0, 1, 2, 3].map((x) => [x, x * x + c]); }, () => { const c = int(-2, 2); return [0, 1, 2, 3].map((x) => [x, 2 ** x + c]); }, () => { const c = int(-3, 3); return [-1, 0, 1, 2].map((x) => [x, x * x + c]); }])();
    const tabQ = (xs, ys) => `x = ${LISTW4(xs)} gives y = ${LISTW4(ys)}`;
    const G = {
      // part 1: linear or not?
      "0-green-0": () => { const lin = R() < 0.5;
        if (lin) { const k = pick([1, 2, 3, -1, -2]), c = int(-3, 3); return { q: "Is the graph linear or non-linear?", a: "Linear: it is a straight line", parts: [CH4(["linear", "non-linear"], 0, "Graph")], graph: LINEG(k, c) }; }
        const f = pick([((c) => (x) => x * x + c)(int(-4, 1)), ((c) => (x) => 2 ** x + c)(int(-3, 0)), ((c) => (x) => c - x * x)(int(-1, 4))]); return { q: "Is the graph linear or non-linear?", a: "Non-linear: it is a curve", parts: [CH4(["linear", "non-linear"], 1, "Graph")], graph: CURVEG(f) }; },
      "0-green-1": () => { const k = pick([1, 2, 3]), c = int(-3, 5), P0 = linPts(k, c, [0, 1, 2, 3]), yes = R() < 0.7, P = yes ? P0 : bump(P0); return { q: `Do ${PLIST4(P)} lie on a straight line?`, a: yes ? `Yes: ${SGN4(k)} each time` : "No", parts: [YN4(yes, "Straight line?")] }; },
      "0-green-2": () => { const yes = R() < 0.2, P = yes ? linPts(pick([1, 2, 3]), int(-2, 3), [0, 1, 2, 3]) : nonLin(); return { q: `Do ${PLIST4(P)} lie on a straight line?`, a: yes ? "Yes" : "No", parts: [YN4(yes, "Straight line?")] }; },
      "0-green-3": () => { const yes = R() < 0.5, k = nz(-4, 5), c = int(-6, 6), t = yes ? pick([ALG4(k, c), `x + y = ${int(2, 9)}`]) : SQ4(c); return { q: `Is ${t} linear?`, a: yes ? "Yes" : "No: it has x²", parts: [YN4(yes, "Linear?")] }; },
      "0-green-4": () => { const c = pick([0, 0, int(-5, 5)]), x = nz(-6, 6), y = x * x + c; return { q: `${SQ4(c)}. Find y when x = ${NEG4(x)}.`, a: NEG4(y), parts: [N4(y, "y")] }; },
      "0-yellow-0": () => { const c = nz(-5, 5), xs = pick([[-2, 0, 2], [-3, -1, 1], [-1, 1, 3], [-2, 1, 3]]); return { q: `${SQ4(c)}. Complete the table of values for x = ${xs.map(NEG4).slice(0, 2).join(", ")} and ${NEG4(xs[2])}.`, a: xs.map((x) => NEG4(x * x + c)).join(", "), parts: xs.map((x) => N4(x * x + c, `y when x = ${NEG4(x)}`)) }; },
      "0-yellow-1": () => { const k = pick([-1, -2, -3]), c = int(2, 6), P0 = linPts(k, c, [-1, 0, 1, 2]), yes = R() < 0.6, P = yes ? P0 : bump(P0); return { q: `Do ${PLIST4(P)} lie on a straight line?`, a: yes ? `Yes: ${SGN4(k)} each time` : "No", parts: [YN4(yes, "Straight line?")] }; },
      "0-yellow-2": () => { const L = [ALG4(pick([2, 3, 4]), nz(-6, 6)), `y = ${int(5, 12)} − x`, `x + y = ${int(2, 9)}`, ALG4(pick([-2, -3]), int(1, 6)), `y = ${int(2, 5)}x`].sort(() => R() - 0.5).slice(0, 3), N = SQ4(nz(-6, 6)), j = int(0, 3), O = [...L]; O.splice(j, 0, N);
        return { q: `Which of ${O.slice(0, 3).join(", ")} and ${O[3]} is non-linear?`, a: N, parts: [CH4(O, j, "Rule")] }; },
      "0-yellow-3": () => { if (R() < 0.6) { const k = pick([1, 2, 3, -1, -2]), P = [[0, 0], [k, k * k]].sort((a, b) => a[0] - b[0]); return { q: `At which two points do y = x² and ${ALG4(k, 0)} meet?`, a: `${XY4(...P[0])} and ${XY4(...P[1])}`, parts: [SET4(P)] }; }
        const n = pick([1, 2, 3]), P = [[-n, n * n], [n, n * n]]; return { q: `At which two points do y = x² and y = ${n * n} meet?`, a: `${XY4(...P[0])} and ${XY4(...P[1])}`, parts: [SET4(P)] }; },
      "0-yellow-4": () => { const yes = R() < 0.3, N = pick([12, 24]), P = yes ? linPts(pick([-1, -2, -3]), int(8, 14), [1, 2, 3, 4]) : [1, 2, 3, 4].map((x) => [x, N / x]); return { q: `Do ${PLIST4(P)} lie on a straight line?`, a: yes ? "Yes" : "No", parts: [YN4(yes, "Straight line?")] }; },
      "0-red-0": () => { const b = nz(-3, 3), x = int(-4, -1), y = x * x + b * x; return { q: `${SQ4(0, b)}. Find y when x = ${NEG4(x)}.`, a: NEG4(y), parts: [N4(y, "y")] }; },
      "0-red-1": () => { const r1 = int(-3, 1), r2 = r1 + int(1, 4), k = r1 + r2, c = -r1 * r2; if (k === 0 && c === 0) return null; if (Math.max(r1 * r1, r2 * r2) > 16) return null; const P = [[r1, r1 * r1], [r2, r2 * r2]];
        return { q: `At which two points do y = x² and ${k === 0 ? `y = ${NEG4(c)}` : ALG4(k, c)} meet?`, a: `${XY4(...P[0])} and ${XY4(...P[1])}`, parts: [SET4(P)] }; },
      "0-red-2": () => { const k = nz(-3, 4), c = int(-3, 4), P0 = linPts(k, c, [0, 1, 2, 3]), j = int(0, 3), d = pick([1, -1]), P = P0.map((p, n) => (n === j ? [p[0], p[1] + d] : p)), txt = P.map((p) => XY4(...p));
        return { q: `Which of ${txt.slice(0, 3).join(", ")} and ${txt[3]} is not on the straight line through the others?`, a: txt[j], parts: [CH4(txt, j, "Point")] }; },
      "0-red-3": () => { const n = int(1, 5), P = [[-n, 0], [n, 0]]; return { q: `${SQ4(-n * n)} crosses the x-axis at two points. Write them.`, a: `${XY4(-n, 0)} and ${XY4(n, 0)}`, parts: [SET4(P)] }; },
      "0-red-4": () => { const k = nz(-4, 5), a = int(-5, 6), P = linPts(k, a, [1, 2, 3]); return { q: `(0, a), ${PLIST4(P)} lie on a straight line. Find a.`, a: NEG4(a), parts: [N4(a, "a")] }; },
      // part 2: patterns in coordinates
      "1-green-0": () => { const k = nz(-4, 5), c = int(-4, 6), xs = [0, 1, 2, 3], ys = xs.map((x) => k * x + c); return { q: `${tabQ(xs, ys)}. What is the step in y?`, a: SGN4(k), parts: [N4(k, "Step")] }; },
      "1-green-1": () => { const yes = R() < 0.3, xs = [0, 1, 2, 3], ys = yes ? xs.map((x) => pick([2, 3]) * x + 1) : nonLin().map((p) => p[1]); if (yes && !LIN4(ys)) return null; return { q: `${tabQ(xs, ys)}. Is it linear?`, a: yes ? "Yes" : `No: the steps are ${STEPS4(ys).map(SGN4).join(", ")}`, parts: [YN4(LIN4(ys), "Linear?")] }; },
      "1-green-2": () => { const k = pick([1, 2, 3, 4, 5]), c = int(-3, 6), P = linPts(k, c, [1, 2, 3]); return { q: `${PLIST4(P)} are on a straight line. Find y when x = 4.`, a: NEG4(4 * k + c), parts: [N4(4 * k + c, "y")] }; },
      "1-green-3": () => { const k = pick([-1, -2, -3]), c = int(6, 14), P = linPts(k, c, [0, 1, 2]); return { q: `${PLIST4(P)} are on a straight line. Find y when x = 3.`, a: NEG4(3 * k + c), parts: [N4(3 * k + c, "y")] }; },
      "1-green-4": () => { const lin = R() < 0.7, xs = [0, 1, 2, 3], k = nz(-3, 3), c = int(-5, 3), ys0 = xs.map((x) => k * x + c), ys = lin ? ys0 : bump(xs.map((x, i) => [x, ys0[i]])).map((p) => p[1]); return { q: `${tabQ(xs, ys)}. Is it linear?`, a: LIN4(ys) ? `Yes: ${SGN4(k)} each time` : `No: the steps are ${STEPS4(ys).map(SGN4).join(", ")}`, parts: [YN4(LIN4(ys), "Linear?")] }; },
      "1-yellow-0": () => { const k = nz(-4, 5), c = int(-5, 6), P = linPts(k, c, [1, 2, 3]); return { q: `${PLIST4(P)} are on a straight line. Find y when x = 0.`, a: NEG4(c), parts: [N4(c, "y")] }; },
      "1-yellow-1": () => { const k = pick([-1, -2, -3, -4]), c = int(6, 16), P = linPts(k, c, [2, 3, 4]); return { q: `${PLIST4(P)} are on a straight line. Find y when x = 6.`, a: NEG4(6 * k + c), parts: [N4(6 * k + c, "y")] }; },
      "1-yellow-2": () => { const k = nz(-4, 4), c = int(-4, 8), P = linPts(k, c, [0, 2, 4]), x = pick([1, 3]); return { q: `${PLIST4(P)} are on a straight line. Find y when x = ${x}.`, a: NEG4(k * x + c), parts: [N4(k * x + c, "y")] }; },
      "1-yellow-3": () => { const yes = R() < 0.3, xs = [1, 2, 3, 4], c = int(-3, 4), ys = yes ? xs.map((x) => pick([3, 4]) * x + c) : xs.map((x) => x * x + c); if (yes && !LIN4(ys)) return null; return { q: `${tabQ(xs, ys)}. Is it linear?`, a: LIN4(ys) ? "Yes" : `No: the steps are ${STEPS4(ys).map(SGN4).join(", ")}`, parts: [YN4(LIN4(ys), "Linear?")] }; },
      "1-yellow-4": () => { const k = nz(-4, 5), p = int(1, 4), c = int(-6, 6), a = k * p + c, b = k * (p + 1) + c, x = p + int(3, 7); return { q: `${XY4(p, a)} and ${XY4(p + 1, b)} are on a straight line. Find y when x = ${x}.`, a: NEG4(k * x + c), parts: [N4(k * x + c, "y")] }; },
      "1-red-0": () => { const k = nz(-3, 3), c = int(-4, 12), P = linPts(k, c, [0, 3, 6]), x = pick([1, 2, 4]); return { q: `${PLIST4(P)} are on a straight line. Find y when x = ${x}.`, a: NEG4(k * x + c), parts: [N4(k * x + c, "y")] }; },
      "1-red-1": () => { const k = nz(-4, 4), c = int(-6, 6), x1 = int(1, 3), x2 = x1 + int(2, 4); return { q: `${XY4(x1, k * x1 + c)} and ${XY4(x2, k * x2 + c)} are on a straight line. Find y when x = 0.`, a: NEG4(c), parts: [N4(c, "y")] }; },
      "1-red-2": () => { const k = nz(-5, 5), c = int(-5, 6), P = linPts(k, c, [2, 3]); return { q: `(1, a), ${PLIST4(P)} are on a straight line. Find a.`, a: NEG4(k + c), parts: [N4(k + c, "a")] }; },
      "1-red-3": () => { const k = nz(-6, 6), c = int(-6, 6), n = int(4, 9), y = k * n + c; return { q: `A straight line goes ${k > 0 ? "up" : "down"} ${Math.abs(k)} in y for every 1 in x, and goes through ${XY4(0, c)}. Find y when x = ${n}.`, a: NEG4(y), parts: [N4(y, "y")] }; },
      "1-red-4": () => { const k = nz(-4, 4), c = int(-5, 5), x1 = int(0, 2), d = pick([2, 3]), y3 = k * (x1 + 2 * d) + c; return { q: `${XY4(x1, k * x1 + c)}, ${XY4(x1 + d, k * (x1 + d) + c)} and (${NEG4(x1 + 2 * d)}, k) are on a straight line. Find k.`, a: NEG4(y3), parts: [N4(y3, "k")] }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-green-4"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Straight line: linear. Curve: non-linear.", look: [/graph/] }, "0-green-1": { how: 1, t: "Find the step in y each time. All the same means a straight line.", look: [/straight/] },
    "0-green-2": { how: 1, t: "Find the steps in y. Do they change?", look: [/straight/] }, "0-green-3": { how: 0, t: "x² makes a curve. A rule with only x, numbers and no powers makes a straight line.", look: [/linear/] },
    "0-green-4": { how: 0, t: "Square x first: a negative number squared is positive.", look: [/Find y/] },
    "0-yellow-0": { how: 0, t: "Square each x, then add or subtract.", look: [/table/] }, "0-yellow-1": { how: 1, t: "Find the steps in y. Going down by the same amount still counts.", look: [/straight/] },
    "0-yellow-2": { how: 0, t: "Which one has x²?", look: [/non-linear/] }, "0-yellow-3": { how: 2, t: "Make a table for each rule and find where the y-values are the same.", look: [/meet/] },
    "0-yellow-4": { how: 1, t: "Find the steps in y. Are they all the same?", look: [/straight/] },
    "0-red-0": { how: 0, t: "Square x, then add the other term. Watch the signs.", look: [/Find y/] }, "0-red-1": { how: 2, t: "Make a table for each rule and look for the same y.", look: [/meet/] },
    "0-red-2": { how: 1, t: "Find the steps. Which point breaks the pattern?", look: [/not on/] }, "0-red-3": { how: 0, t: "On the x-axis, y = 0. Which x-values give 0?", look: [/x-axis/] },
    "0-red-4": { how: 1, t: "Find the step, then go back one step from x = 1.", look: [/Find a/] },
    "1-green-0": { how: 0, t: "Take each y away from the next one.", look: [/step/] }, "1-green-1": { how: 0, t: "Find each step in y. Are they all the same?", look: [/linear/] },
    "1-green-2": { how: 1, t: "Find the step, then add it once more.", look: [/Find y/] }, "1-green-3": { how: 1, t: "The step is negative: keep going down.", look: [/Find y/] },
    "1-green-4": { how: 0, t: "Find each step in y. Are they all the same?", look: [/linear/] },
    "1-yellow-0": { how: 1, t: "Go back one step from x = 1.", look: [/x = 0/] }, "1-yellow-1": { how: 1, t: "Count how many steps from x = 4 to x = 6.", look: [/Find y/] },
    "1-yellow-2": { how: 2, t: "x goes up 2 each time: halve the step in y.", look: [/Find y/] }, "1-yellow-3": { how: 0, t: "Find the steps in y. Are they constant?", look: [/linear/] },
    "1-yellow-4": { how: 1, t: "Find the step, then count the steps to the new x.", look: [/Find y/] },
    "1-red-0": { how: 2, t: "x goes up 3 each time: share the step in y between 3.", look: [/Find y/] }, "1-red-1": { how: 2, t: "Find the step for 1 in x, then go back to x = 0.", look: [/x = 0/] },
    "1-red-2": { how: 1, t: "Find the step, then go back one.", look: [/Find a/] }, "1-red-3": { how: 1, t: "Start at x = 0 and add the step once for every 1 in x.", look: [/Find y/] },
    "1-red-4": { how: 2, t: "The x-values go up by the same amount, so the y-values do too.", look: [/Find k/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Linear graphs", intro: "A new question every time. Pick your level.", visLabel: "Show the graph",
  note: "Easy: predict a point. Medium: y when x = 0 from two points. Hard: where y = x² meets a straight line.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    if (level === "easy") { const k = nz(-4, 5), c = int(-4, 6), n = int(5, 9), P = [1, 2, 3].map((x) => [x, k * x + c]); return { q: `${PLIST4(P)} are on a straight line. Find y when x = ${n}.`, ans: k * n + c, work: `The step is ${SGN4(k)}. From x = 3 that is ${n - 3} more steps: ${NEG4(3 * k + c)} ${k < 0 ? "−" : "+"} ${n - 3} × ${Math.abs(k)} = ${NEG4(k * n + c)}.`, spec: LINEG(k, c, P, { R: 10 }) }; }
    if (level === "medium") { const k = nz(-4, 4), c = int(-6, 6), x1 = int(1, 3), x2 = x1 + int(2, 4); return { q: `${XY4(x1, k * x1 + c)} and ${XY4(x2, k * x2 + c)} are on a straight line. Find y when x = 0.`, ans: c, work: `y changes by ${NEG4(k * (x2 - x1))} over ${x2 - x1} in x: ${SGN4(k)} for each 1. Back ${x1} step${x1 === 1 ? "" : "s"} from x = ${x1}: ${NEG4(c)}.`, spec: LINEG(k, c, [[x1, k * x1 + c], [x2, k * x2 + c]], { R: 12 }) }; }
    for (let t = 0; t < 100; t++) { const r1 = int(-3, 1), r2 = r1 + int(1, 4), k = r1 + r2, c = -r1 * r2; if (k === 0 && c === 0) continue;
      return { q: `y = x² and ${k === 0 ? `y = ${NEG4(c)}` : ALG4(k, c)} meet at two points. What is the larger x-coordinate?`, ans: r2, work: `Make both tables: at x = ${NEG4(r1)} and x = ${NEG4(r2)} they give the same y. The larger is ${NEG4(r2)}.`, spec: { ...GRID4(10), lines: [{ m: k, c, color: "accent3" }], segs: CURVE4((x) => x * x, -4, 4), pts: DOTS4([[r1, r1 * r1], [r2, r2 * r2]], { labels: true }) } }; }
    return { q: "y = x² and y = x + 2 meet at two points. What is the larger x-coordinate?", ans: 2, work: "x = −1 and x = 2 both give the same y.", spec: GRID4(10) };
  },
});

const GRAPHQ = { "0-green": 0 };
const PRACTICE_VIS = { title: "practice grid", sub: "Bronze 3 uses this grid.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }] };

// ---------- Build it up: predict a point ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1)); let k; do k = i(-4, 5); while (!k); const c = i(-4, 6), tx = i(5, 8); return { k, c, P: [1, 2, 3].map((x) => [x, k * x + c]), tx, ty: k * tx + c }; };
  const s1 = (M) => ({ kind: "num", ans: M.k, label: "What is the step in y each time x goes up 1?", why: (v) => (v === -M.k ? "Check the sign: is y going up or down?" : "Take the first y-value away from the second."), hint: "the second y minus the first" });
  const s2 = (M) => ({ kind: "num", ans: M.tx - 3, label: `How many steps is it from x = 3 to x = ${M.tx}?`, why: (v) => (v === M.tx ? "Count from x = 3, not from 0." : `${M.tx} − 3`), hint: "the difference in x" });
  const s3 = (M) => ({ kind: "num", ans: M.ty, label: `So what is y when x = ${M.tx}?`, why: (v) => (v === M.k * M.tx ? "Start from the y-value at x = 3, then add the steps." : `${NEG4(M.P[2][1])} and ${M.tx - 3} steps of ${SGN4(M.k)}.`), hint: "the last y-value, plus the steps" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `${PLIST4(M.P)} are on a straight line. Find y when x = ${M.tx}.`, spec: LINEG(M.k, M.c, M.P, { R: 10 }), steps: steps(M) }; } });
  return { 1: { title: "predict a point", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The step", "New: the step in y", (M) => [s1(M)]), card("Count the steps", "New: how far to the new x", (M) => [s1(M), s2(M)]), card("Predict", "New: add the steps on", (M) => [s1(M), s2(M), s3(M)])] } };
})();

// No Draw graphs tab: its assisted steps use the y-intercept and the gradient, which come in U4-L7 and U4-L8.
const DRAWQ = false;
