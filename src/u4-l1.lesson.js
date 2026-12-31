// U4-L1 Coordinate grids: lesson-specific interactive code (reading and plotting in four quadrants; coordinates that share a relationship)
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NEG4 = (v) => (v < 0 ? "−" + Math.abs(v) : String(v));
const PN4 = (v) => (v < 0 ? `(${NEG4(v)})` : NEG4(v)); // a negative number in brackets after a sign
const XY4 = (x, y) => `(${NEG4(x)}, ${NEG4(y)})`;
const G4 = (pts = [], o = {}) => ({ xr: o.xr || [-6, 6, 1], yr: o.yr || [-6, 6, 1], pts, ...(o.lines ? { lines: o.lines } : {}), ...(o.segs ? { segs: o.segs } : {}), ...(o.polys ? { polys: o.polys } : {}) });
const PT4 = (x, y, label = "Point") => ({ t: "coords", rule: `x = ${x}`, both: `y = ${y}`, label, ph: "(x, y)" }); // one exact point, typed as (x, y)
const RULE4 = (rule, min, label, exclude) => ({ t: "coords", rule, min, label, ...(exclude ? { exclude } : {}) }); // any points that fit the rule
const N4 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const CH4 = (opts, v, label) => ({ t: "choice", opts, v, label });
const Q4 = ["top left", "top right", "bottom left", "bottom right"];
const QOF4 = (x, y) => (y > 0 ? (x < 0 ? 0 : 1) : x < 0 ? 2 : 3);
const LR4 = (d) => (d < 0 ? `${-d} left` : `${d} right`), UD4 = (d) => (d < 0 ? `${-d} down` : `${d} up`);
const RULESTR4 = (r) => (r.k === "add" ? `y = x ${r.c < 0 ? "−" : "+"} ${Math.abs(r.c)}` : r.k === "times" ? `y = ${r.c === -1 ? "−" : NEG4(r.c)}x` : `x + y = ${NEG4(r.c)}`);
const RULEFN4 = (r) => (r.k === "add" ? (x) => x + r.c : r.k === "times" ? (x) => r.c * x : (x) => r.c - x);

// ---------- explorer: the point plotter ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const PX = 440, LO = -6, HI = 6;
  const RU = {
    sum: (s) => ({ txt: `x + y = ${NEG4(s)}`, ok: (x, y) => x + y === s, why: (x, y) => `${NEG4(x)} + ${PN4(y)} = ${NEG4(x + y)}, not ${NEG4(s)}.`, line: { m: -1, c: s } }),
    samex: (k) => ({ txt: `the x-coordinate is ${NEG4(k)}`, ok: (x) => x === k, why: (x) => `its x-coordinate is ${NEG4(x)}, not ${NEG4(k)}.`, line: { vx: k } }),
    samey: (k) => ({ txt: `the y-coordinate is ${NEG4(k)}`, ok: (x, y) => y === k, why: (x, y) => `its y-coordinate is ${NEG4(y)}, not ${NEG4(k)}.`, line: { m: 0, c: k } }),
    more: (c) => ({ txt: c === 0 ? "y is the same as x" : c > 0 ? `y is ${c} more than x` : `y is ${-c} less than x`, ok: (x, y) => y === x + c, why: (x, y) => `for x = ${NEG4(x)}, y should be ${NEG4(x + c)}, not ${NEG4(y)}.`, line: { m: 1, c } }),
    times: (k) => ({ txt: `y is ${k === 2 ? "double" : `${k} times`} x`, ok: (x, y) => y === k * x, why: (x, y) => `${k} × ${PN4(x)} = ${NEG4(k * x)}, not ${NEG4(y)}.`, line: { m: k, c: 0 } }),
  };
  const STEPS = [
    { kind: "plot", x: 4, y: 3, t: "Plot a point", win: "Across 4, then up 3: that's (4, 3)." },
    { kind: "plot", x: -5, y: 2, t: "A negative x-coordinate", win: "A negative x-coordinate means left: 5 left, then 2 up." },
    { kind: "plot", x: 3, y: -4, t: "A negative y-coordinate", win: "3 right, then 4 down. (−4, 3) would be a different point." },
    { kind: "rule", rule: RU.sum(4), need: 3, t: "Points that share a rule", win: "Every point where x + y = 4 lies on one straight line." },
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;align-items:start">
    <div data-g style="background:#fff;border-radius:16px;padding:4px;cursor:crosshair;max-width:${PX}px"></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-task style="font-size:22px;font-weight:900;margin:4px 0 6px"></div><div data-how style="font-size:16px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:4.5em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b2="next">Next step</button><button type="button" data-b2="free">Skip to free play</button><button type="button" data-b2="new">New one</button><button type="button" data-b2="clear">Clear</button><button type="button" data-b2="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, T = null, clicks = [], fb = "", done = false;
  function load(t) { T = t; clicks = []; fb = ""; done = false; }
  function spec() {
    const pts = clicks.map((c, i) => ({ x: c.x, y: c.y, color: c.ok ? "accent2" : "accent1", ...(i === clicks.length - 1 ? { label: XY4(c.x, c.y), left: c.x > 2 } : {}) })); // only the latest point is labelled, so labels don't pile up
    return G4(pts, done && T.kind === "rule" ? { lines: [{ ...T.rule.line, color: "accent3", dash: true }] } : {});
  }
  function render() {
    q("[data-g]").innerHTML = graph(spec(), PX);
    q("[data-task]").innerHTML = T.kind === "plot" ? tex(`Plot ${XY4(T.x, T.y)}.`) : tex(`Plot ${T.need} points where ${T.rule.txt}.`);
    q("[data-how]").textContent = done ? (freeMode ? "Press New one for another." : "Then press Next step.") : T.kind === "plot" ? "Click the grid where the point goes." : `Click a point that fits the rule. ${clicks.filter((c) => c.ok).length} of ${T.need} so far.`;
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !done; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; q('[data-b2="clear"]').style.display = T.kind === "rule" && !done ? "" : "none"; }
  function plotWhy(x, y) {
    const X = T.x, Y = T.y;
    if (x === Y && y === X && X !== Y) return `You plotted ${XY4(x, y)}: x and y are swapped. Go across first (x = ${NEG4(X)}), then up or down (y = ${NEG4(Y)}).`;
    if (Math.abs(x) === Math.abs(X) && Math.abs(y) === Math.abs(Y)) return `You plotted ${XY4(x, y)}. Check the signs: ${X < 0 ? "a negative x-coordinate means left" : "a positive x-coordinate means right"}, and ${Y < 0 ? "a negative y-coordinate means down" : "a positive y-coordinate means up"}.`;
    return `You plotted ${XY4(x, y)}. Start at the origin: ${LR4(X)}, then ${UD4(Y)}.`;
  }
  function hit(x, y) {
    if (done) return;
    if (T.kind === "plot") {
      clicks = clicks.filter((c) => c.ok);
      if (x === T.x && y === T.y) { clicks.push({ x, y, ok: true }); done = true; fb = `✓ ${tex(`Right: ${XY4(x, y)} is ${LR4(x)} and ${UD4(y)}.`)}${freeMode ? "" : `<br><b>${tex(STEPS[step].win)}</b>`}`; }
      else { clicks.push({ x, y, ok: false }); fb = `✗ ${tex(plotWhy(x, y))}`; }
      return;
    }
    if (clicks.some((c) => c.ok && c.x === x && c.y === y)) { fb = tex(`You already have ${XY4(x, y)}. Find a different point.`); return; }
    clicks = clicks.filter((c) => c.ok);
    if (T.rule.ok(x, y)) { clicks.push({ x, y, ok: true }); const n = clicks.length; fb = `✓ ${tex(`${XY4(x, y)} fits: ${T.rule.txt}.`)}`;
      if (n >= T.need) { done = true; fb += ` ${tex("They all lie on a straight line.")}${freeMode ? "" : `<br><b>${tex(STEPS[step].win)}</b>`}`; } }
    else { clicks.push({ x, y, ok: false }); fb = `✗ ${tex(`${XY4(x, y)} doesn't fit: ${T.rule.why(x, y)}`)}`; }
  }
  q("[data-g]").addEventListener("click", (e) => {
    const sv = q("[data-g] svg"); if (!sv) return; const r = sv.getBoundingClientRect(), k = PX / r.width, pad = 26, iw = PX - 2 * pad;
    const sx = (e.clientX - r.left) * k, sy = (e.clientY - r.top) * k, x = Math.round(LO + ((sx - pad) / iw) * (HI - LO)), y = Math.round(HI - ((sy - pad) / iw) * (HI - LO));
    if (x < LO || x > HI || y < LO || y > HI) return; hit(x, y); render(); });
  const rnd = () => { const R = Math.random, i = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (R() < 0.5) { let x, y; do { x = i(-6, 6); y = i(-6, 6); } while (x === 0 || y === 0 || (x > 0 && y > 0)); return { kind: "plot", x, y }; }
    const pick = i(0, 4), rule = [RU.sum(i(-3, 7)), RU.samex(i(-5, 5)), RU.samey(i(-5, 5)), RU.more(i(-3, 4)), RU.times(i(2, 3))][pick];
    return { kind: "rule", rule, need: 3 }; };
  host.querySelectorAll("[data-b2]").forEach((el) => (el.onclick = () => { const k = el.dataset.b2;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; load(rnd()); } else load(STEPS[step]); }
    if (k === "free") { freeMode = true; load(rnd()); }
    if (k === "new") load(rnd());
    if (k === "clear") { clicks = []; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; load(STEPS[0]); }
    render(); }));
  load(STEPS[0]); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  coordinates: (t) => { const k = Math.floor(t / 1.1) % 3, o = { xr: [-1, 5, 1], yr: [-1, 5, 1] }; return { spec: G4(k ? [{ x: k === 2 ? 3 : 3, y: k === 2 ? 2 : 0, color: k === 2 ? "accent1" : "accent3", label: k === 2 ? "(3, 2)" : "" }] : [{ x: 0, y: 0, color: "accent3" }], { ...o, segs: k ? [{ x1: 0, y1: 0, x2: 3, y2: 0, color: "accent3" }, ...(k === 2 ? [{ x1: 3, y1: 0, x2: 3, y2: 2, color: "accent3" }] : [])] : [] }), cap: ["start at the origin", "3 across", "then 2 up: (3, 2)"][k] }; },
  axis: (t) => { const k = Math.floor(t / 1.3) % 2; return { spec: G4([], { xr: [-4, 4, 1], yr: [-4, 4, 1], lines: [k ? { vx: 0, color: "accent1", width: 5 } : { m: 0, c: 0, color: "accent1", width: 5 }] }), cap: k ? "the y-axis goes up" : "the x-axis goes across" }; },
  origin: () => ({ spec: G4([{ x: 0, y: 0, color: "accent1", label: "(0, 0)" }], { xr: [-4, 4, 1], yr: [-4, 4, 1] }), cap: "the origin: where the axes cross" }),
  quadrant: (t) => { const k = Math.floor(t / 1.2) % 4, Q = [[0, 0], [4, 0], [4, 4], [0, 4]], sx = [1, -1, -1, 1][k], sy = [1, 1, -1, -1][k];
    return { spec: G4([], { xr: [-4, 4, 1], yr: [-4, 4, 1], polys: [{ pts: Q.map(([x, y]) => [x * sx, y * sy]), color: "accent4", fill: 0.3 }] }), cap: ["top right: x and y positive", "top left: x negative, y positive", "bottom left: both negative", "bottom right: x positive, y negative"][k] }; },
  relationship: (t) => { const k = Math.floor(t / 0.9) % 6, P = [[0, 3], [1, 2], [2, 1], [3, 0], [4, -1]].slice(0, Math.min(k + 1, 5));
    return { spec: G4(P.map(([x, y]) => ({ x, y, color: "accent2" })), { xr: [-2, 5, 1], yr: [-2, 5, 1], lines: k >= 5 ? [{ m: -1, c: 3, color: "accent3", dash: true }] : [] }), cap: k >= 5 ? "x + y = 3: they line up" : `x + y = 3: ${XY4(...P[P.length - 1])}` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  plot: (t) => { const k = Math.floor(t / 1.2) % 3, segs = [{ x1: 0, y1: 0, x2: 3, y2: 0, color: "accent3" }, { x1: 3, y1: 0, x2: 3, y2: -2, color: "accent3" }].slice(0, k);
    return { spec: G4(k === 2 ? [{ x: 3, y: -2, color: "accent1", label: "(3, −2)" }] : [{ x: k ? 3 : 0, y: 0, color: "accent3" }], { xr: [-4, 4, 1], yr: [-4, 4, 1], segs }), step: ["(3, −2)", "3 right", "2 down"][k], cap: ["start at the origin", "x first: across", "then y: up or down"][k] }; },
  rel: (t) => { const k = Math.floor(t / 1) % 6, P = [[0, 4], [1, 3], [2, 2], [3, 1], [5, -1]].slice(0, Math.min(k + 1, 5));
    return { spec: G4(P.map(([x, y]) => ({ x, y, color: "accent2" })), { xr: [-2, 6, 1], yr: [-2, 6, 1], lines: k >= 5 ? [{ m: -1, c: 4, color: "accent3", dash: true }] : [] }), step: "x + y = 4", cap: k >= 5 ? "they lie on a straight line" : XY4(...P[P.length - 1]) }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    const letter = () => pick(["A", "B", "C", "P", "Q", "R"]);
    const read = (x, y) => { const L0 = letter(); return { q: `Write the coordinates of ${L0}.`, a: XY4(x, y), parts: [PT4(x, y, L0)], graph: G4([{ x, y, color: "accent1", label: L0, left: x > 3 }]) }; };
    const G = {
      // part 1: reading and plotting
      "0-green-0": () => read(int(1, 6), int(1, 6)),
      "0-green-1": () => R() < 0.5 ? read(nz(-6, -1), int(1, 6)) : read(int(1, 6), nz(-6, -1)),
      "0-green-2": () => read(nz(-6, -1), nz(-6, -1)),
      "0-green-3": () => { const x = nz(-6, 6), y = nz(-6, 6); return { q: `Write the coordinates of the point ${LR4(x)} and ${UD4(y)} from the origin.`, a: XY4(x, y), parts: [PT4(x, y)] }; },
      "0-green-4": () => { const onX = R() < 0.5, v = nz(-6, 6), x = onX ? v : 0, y = onX ? 0 : v, L0 = letter(); return { q: `Which axis is ${L0} on? Write its coordinates.`, a: `the ${onX ? "x" : "y"}-axis: ${XY4(x, y)}`, parts: [CH4(["the x-axis", "the y-axis"], onX ? 0 : 1, "Axis"), PT4(x, y, L0)], graph: G4([{ x, y, color: "accent1", label: L0 }]) }; },
      "0-yellow-0": () => { const a = int(-5, 5), b = nz(-5, 5), h = nz(-8, 8), x = a + h; if (Math.abs(x) > 9) return null; return { q: `Start at ${XY4(a, b)}. Move ${LR4(h)}. Where are you now?`, a: XY4(x, b), parts: [PT4(x, b)] }; },
      "0-yellow-1": () => { const a = nz(-5, 5), b = int(-5, 5), v = nz(-8, 8), y = b + v; if (Math.abs(y) > 9) return null; return { q: `Start at ${XY4(a, b)}. Move ${UD4(v)}. Where are you now?`, a: XY4(a, y), parts: [PT4(a, y)] }; },
      "0-yellow-2": () => { const x = nz(-9, 9), y = nz(-9, 9); return { q: `Which quadrant is ${XY4(x, y)} in: top left, top right, bottom left or bottom right?`, a: Q4[QOF4(x, y)], parts: [CH4(Q4, QOF4(x, y), "Quadrant")] }; },
      "0-yellow-3": () => { const a = int(-5, 5), b = int(-5, 5), h = nz(-5, 5), v = nz(-5, 5), L0 = letter(); return { q: `${L0} is at ${XY4(a, b)}. The next point is ${LR4(h)} and ${UD4(v)} from ${L0}. Write its coordinates.`, a: XY4(a + h, b + v), parts: [PT4(a + h, b + v)] }; },
      "0-yellow-4": () => { const vert = R() < 0.5, c = int(-5, 5), a = int(-6, 2), b = a + int(2, 9); return vert ? { q: `How far is it from ${XY4(c, a)} to ${XY4(c, b)}?`, a: String(b - a), parts: [N4(b - a, "Distance")] } : { q: `How far is it from ${XY4(a, c)} to ${XY4(b, c)}?`, a: String(b - a), parts: [N4(b - a, "Distance")] }; },
      "0-red-0": () => { const a = int(-5, 3), b = int(-5, 3), s = int(2, 5) * pick([1, -1]), V = [[a, b], [a + s, b], [a + s, b + s], [a, b + s]], r = int(0, 3), W = [0, 1, 2, 3].map((i) => V[(i + r) % 4]); return { q: `A square has vertices ${XY4(...W[0])}, ${XY4(...W[1])} and ${XY4(...W[2])}. Find the fourth vertex.`, a: XY4(...W[3]), parts: [PT4(...W[3], "Fourth vertex")] }; },
      "0-red-1": () => { const a = int(-5, 3), b = int(-5, 3), w = nz(-7, 7), h = nz(-6, 6); if (Math.abs(w) === Math.abs(h) || Math.abs(w) < 2 || Math.abs(h) < 2) return null; const V = [[a, b], [a + w, b], [a + w, b + h], [a, b + h]], r = int(0, 3), W = [0, 1, 2, 3].map((i) => V[(i + r) % 4]); return { q: `A rectangle has vertices ${XY4(...W[0])}, ${XY4(...W[1])} and ${XY4(...W[2])}. Find the fourth vertex.`, a: XY4(...W[3]), parts: [PT4(...W[3], "Fourth vertex")] }; },
      "0-red-2": () => { const k = int(2, 4), av = nz(-5, 5), m = -k * av, n = nz(-6, 6), ex = `${k}a ${m < 0 ? "−" : "+"} ${Math.abs(m)}`, onY = R() < 0.5; return { q: onY ? `(${ex}, ${NEG4(n)}) is on the y-axis. What is a?` : `(${NEG4(n)}, ${ex}) is on the x-axis. What is a?`, a: NEG4(av), parts: [N4(av, "a")] }; },
      "0-red-3": () => { const x1 = int(-6, 4), y1 = int(-6, 4), x2 = x1 + 2 * int(-3, 4), y2 = y1 + 2 * int(-3, 4); if (x1 === x2 && y1 === y2) return null; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; return { q: `A is ${XY4(x1, y1)} and B is ${XY4(x2, y2)}. Find the midpoint of AB.`, a: XY4(mx, my), parts: [PT4(mx, my, "Midpoint")] }; },
      "0-red-4": () => { const a = nz(-5, 5), b = nz(-5, 5), h = nz(-7, 7), v = nz(-7, 7), x = a + h, y = b + v; if (x === 0 || y === 0 || Math.abs(x) > 8 || Math.abs(y) > 8) return null; return { q: `${XY4(a, b)} moves ${LR4(h)} and ${UD4(v)}. Where is it now, and which quadrant is that?`, a: `${XY4(x, y)}: ${Q4[QOF4(x, y)]}`, parts: [PT4(x, y, "Now at"), CH4(Q4, QOF4(x, y), "Quadrant")] }; },
      // part 2: coordinates that share a relationship
      "1-green-0": () => { const k = nz(-5, 5), a = int(-5, 5), b = a + int(1, 5), c = b + int(1, 3); return { q: `Write another point with the same x-coordinate as ${XY4(k, a)} and ${XY4(k, b)}.`, a: `any point (${NEG4(k)}, y), e.g. ${XY4(k, c)}`, parts: [RULE4(`x = ${k}`, 1, "Point", [[k, a], [k, b]])] }; },
      "1-green-1": () => { const k = nz(-6, 6), a = int(-5, 0), b = a + int(2, 6); return { q: `Write two points with y-coordinate ${NEG4(k)}.`, a: `e.g. ${XY4(a, k)} and ${XY4(b, k)}`, parts: [RULE4(`y = ${k}`, 2, "Two points")] }; },
      "1-green-2": () => { const s = int(2, 9), xs = new Set(); while (xs.size < 4) xs.add(int(-2, 9)); const X = [...xs], bad = int(0, 3), d = pick([-1, 1]), P = X.map((x, i) => [x, s - x + (i === bad ? d : 0)]), opts = P.map((p) => XY4(...p)); return { q: `Which of ${opts.slice(0, 3).join(", ")} and ${opts[3]} does not have x + y = ${s}?`, a: opts[bad], parts: [CH4(opts, bad, "Point")] }; },
      "1-green-3": () => { const s = int(-4, 10), a = int(0, 3), b = int(5, 9); return { q: `Find two points where x + y = ${NEG4(s)}.`, a: `e.g. ${XY4(a, s - a)} and ${XY4(b, s - b)}`, parts: [RULE4(`x + y = ${s}`, 2, "Two points")] }; },
      "1-green-4": () => { const s = int(-3, 12), a = int(-5, 9), first = R() < 0.5; return { q: first ? `(${NEG4(a)}, ?) has x + y = ${NEG4(s)}. Find the missing coordinate.` : `(?, ${NEG4(a)}) has x + y = ${NEG4(s)}. Find the missing coordinate.`, a: NEG4(s - a), parts: [N4(s - a, "Missing coordinate")] }; },
      "1-yellow-0": () => { const c = nz(-5, 6), a = int(-3, 0), b = int(2, 5); return { q: c > 0 ? `Find two points where y is ${c} more than x.` : `Find two points where y is ${-c} less than x.`, a: `e.g. ${XY4(a, a + c)} and ${XY4(b, b + c)}`, parts: [RULE4(`y = x ${c < 0 ? "-" : "+"} ${Math.abs(c)}`, 2, "Two points")] }; },
      "1-yellow-1": () => { const a = nz(-6, 6), s = int(-4, 10); return { q: `Find the point with x-coordinate ${NEG4(a)} where x + y = ${NEG4(s)}.`, a: XY4(a, s - a), parts: [PT4(a, s - a)] }; },
      "1-yellow-2": () => { const k = int(2, 4), a = int(-3, -1), b = int(1, 3); return { q: `Find two points where y is ${k === 2 ? "double" : `${k} times`} x.`, a: `e.g. ${XY4(a, k * a)} and ${XY4(b, k * b)}`, parts: [RULE4(`y = ${k}x`, 2, "Two points")] }; },
      "1-yellow-3": () => { const kind = pick(["add", "times", "sum"]), r = kind === "add" ? { k: "add", c: nz(-4, 5) } : kind === "times" ? { k: "times", c: int(2, 4) } : { k: "sum", c: int(3, 10) };
        const f = RULEFN4(r), X = [1, 2, 3], P = X.map((x) => [x, f(x)]), [x1, y1] = P[0];
        const cands = [{ k: "add", c: y1 - x1 }, { k: "times", c: y1 / x1 }, { k: "sum", c: x1 + y1 }, { k: "add", c: -(y1 - x1) }, { k: "times", c: y1 + 1 }, { k: "sum", c: x1 + y1 + 1 }]
          .filter((d) => d.c !== 0 && Number.isInteger(d.c) && !(d.k === r.k && d.c === r.c) && !(d.k === "times" && d.c === 1) && !P.every(([x, y]) => RULEFN4(d)(x) === y));
        const seen = new Set([RULESTR4(r)]), wrong = []; for (const d of cands) { const s0 = RULESTR4(d); if (!seen.has(s0)) { seen.add(s0); wrong.push(s0); } if (wrong.length === 3) break; }
        if (wrong.length < 3) return null; const opts = [RULESTR4(r), ...wrong], ord = [0, 1, 2, 3].sort(() => R() - 0.5), O = ord.map((i) => opts[i]);
        return { q: `Which rule do ${XY4(...P[0])}, ${XY4(...P[1])} and ${XY4(...P[2])} share: ${O.slice(0, 3).join(", ")} or ${O[3]}?`, a: RULESTR4(r), parts: [CH4(O, ord.indexOf(0), "Rule")] }; },
      "1-yellow-4": () => { const b = int(-6, 6), c = int(-6, 6), a = int(-6, 6); if (a === b || a === c) return null; return R() < 0.5 ? { q: `(${NEG4(a)}, ?) is on the same horizontal line as ${XY4(b, c)}. Find the missing coordinate.`, a: NEG4(c), parts: [N4(c, "Missing coordinate")] } : { q: `(?, ${NEG4(a)}) is on the same vertical line as ${XY4(b, c)}. Find the missing coordinate.`, a: NEG4(b), parts: [N4(b, "Missing coordinate")] }; },
      "1-red-0": () => { const k = int(2, 3), x = nz(-3, 4), s = (1 + k) * x; return { q: `Find the point where x + y = ${NEG4(s)} and y is ${k === 2 ? "double" : `${k} times`} x.`, a: XY4(x, k * x), parts: [PT4(x, k * x)] }; },
      "1-red-1": () => { const t = nz(-7, 7); return { q: `Find the point where x = y and x + y = ${NEG4(2 * t)}.`, a: XY4(t, t), parts: [PT4(t, t)] }; },
      "1-red-2": () => { const s = int(3, 12), zero = R() < 0.5, n = zero ? s + 1 : s - 1; return { q: zero ? `How many points with whole-number coordinates from 0 to ${s} have x + y = ${s}?` : `How many points have positive whole-number coordinates and x + y = ${s}?`, a: String(n), parts: [N4(n, "How many")] }; },
      "1-red-3": () => { const m = nz(-3, 4), c = int(-4, 6), n = int(6, 12), f = (x) => m * x + c; return { q: `${XY4(1, f(1))}, ${XY4(2, f(2))} and ${XY4(3, f(3))} share a rule. Find the y-coordinate when x = ${n}.`, a: NEG4(f(n)), parts: [N4(f(n), "y")] }; },
      "1-red-4": () => { const k = nz(-5, 5), a = int(-6, 0), b = int(2, 6), vert = R() < 0.5; return vert ? { q: `A is ${XY4(k, b)} and B is ${XY4(k, a)}. Write a point C on the same straight line as A and B.`, a: `any point (${NEG4(k)}, y), e.g. ${XY4(k, 1)}`, parts: [RULE4(`x = ${k}`, 1, "C", [[k, a], [k, b]])] } : { q: `A is ${XY4(a, k)} and B is ${XY4(b, k)}. Write a point C on the same straight line as A and B.`, a: `any point (x, ${NEG4(k)}), e.g. ${XY4(1, k)}`, parts: [RULE4(`y = ${k}`, 1, "C", [[a, k], [b, k]])] }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "How far across from the origin? Then how far up? Write (x, y).", look: [/coordinates/] }, "0-green-1": { how: 0, t: "Left means a negative x-coordinate; down means a negative y-coordinate.", look: [/coordinates/] },
    "0-green-2": { how: 0, t: "Left and down: both coordinates are negative.", look: [/coordinates/] }, "0-green-3": { how: 1, t: "x first: right is positive, left is negative. Then y: up is positive, down is negative.", look: [/origin/] },
    "0-green-4": { how: 2, t: "x-coordinate 0: on the y-axis. y-coordinate 0: on the x-axis.", look: [/axis/] },
    "0-yellow-0": { how: 1, t: "Moving left or right changes only the x-coordinate.", look: [/Move/] }, "0-yellow-1": { how: 1, t: "Moving up or down changes only the y-coordinate.", look: [/Move/] },
    "0-yellow-2": { how: 1, t: "A negative x-coordinate is left of the y-axis; a negative y-coordinate is below the x-axis.", look: [/quadrant/] }, "0-yellow-3": { how: 1, t: "Add the moves: right and up add, left and down take away.", look: [/from/] },
    "0-yellow-4": { how: 0, t: "Only one coordinate changes. Count from one to the other.", look: [/far/] },
    "0-red-0": { how: 0, t: "A square's sides go across and up: the fourth vertex shares an x-coordinate with one vertex and a y-coordinate with another.", look: [/square/] }, "0-red-1": { how: 0, t: "The fourth vertex shares its x-coordinate with one vertex and its y-coordinate with another.", look: [/rectangle/] },
    "0-red-2": { how: 2, t: "On the y-axis the x-coordinate is 0; on the x-axis the y-coordinate is 0. Make the expression equal 0.", look: [/axis/] }, "0-red-3": { how: 0, t: "Halfway between the x-coordinates, and halfway between the y-coordinates.", look: [/midpoint/] },
    "0-red-4": { how: 1, t: "Add the moves to each coordinate, then look at the signs.", look: [/moves/] },
    "1-green-0": { how: 0, t: "Keep the x-coordinate the same; the y-coordinate can be anything.", look: [/same/] }, "1-green-1": { how: 0, t: "Keep the y-coordinate the same; the x-coordinate can be anything.", look: [/y-coordinate/] },
    "1-green-2": { how: 1, t: "Add the coordinates of each point.", look: [/x \+ y/] }, "1-green-3": { how: 1, t: "Choose x, then work out y so they add to the number.", look: [/x \+ y/] },
    "1-green-4": { how: 1, t: "The two coordinates add to the number: take away the one you know.", look: [/missing/] },
    "1-yellow-0": { how: 2, t: "Choose x, then add or take away to get y.", look: [/y is/] }, "1-yellow-1": { how: 1, t: "Put the x-coordinate into x + y and work out y.", look: [/x \+ y/] },
    "1-yellow-2": { how: 2, t: "Choose x, then multiply to get y.", look: [/times|double/] }, "1-yellow-3": { how: 2, t: "Test each rule on all three points.", look: [/rule/] },
    "1-yellow-4": { how: 0, t: "A horizontal line keeps the y-coordinate; a vertical line keeps the x-coordinate.", look: [/line/] },
    "1-red-0": { how: 2, t: "Try values of x: work out y from the second rule, then check the first.", look: [/x \+ y/] }, "1-red-1": { how: 1, t: "x and y are the same, so each is half the total.", look: [/x = y/] },
    "1-red-2": { how: 1, t: "List them: x = 0, 1, 2, … and work out y each time.", look: [/How many/] }, "1-red-3": { how: 2, t: "How much does y go up each time x goes up by 1?", look: [/rule/] },
    "1-red-4": { how: 0, t: "A and B share a coordinate: keep it the same.", look: [/same straight line/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Coordinate grids", intro: "A new question every time. Pick your level.", visLabel: "Show the grid",
  note: "Easy: move a point. Medium: a missing coordinate. Hard: a point that fits two rules.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    if (level === "easy") { const a = int(-4, 4), b = int(-4, 4), h = nz(-6, 6); return { q: `Start at ${XY4(a, b)}. Move ${LR4(h)}. What is the new x-coordinate?`, ans: a + h, work: `Only x changes: ${NEG4(a)} ${h < 0 ? "−" : "+"} ${Math.abs(h)} = ${NEG4(a + h)}.`, spec: G4([{ x: a, y: b, color: "accent3", label: XY4(a, b) }], { xr: [-10, 10, 1], yr: [-10, 10, 1] }) }; }
    if (level === "medium") { const s = int(-5, 12), a = int(-6, 9); return { q: `(${NEG4(a)}, ?) has x + y = ${NEG4(s)}. What is the missing coordinate?`, ans: s - a, work: `${NEG4(s)} − ${PN4(a)} = ${NEG4(s - a)}.`, spec: G4([], { lines: [{ m: -1, c: s, color: "accent3", dash: true }], xr: [-10, 10, 1], yr: [-10, 10, 1] }) }; }
    const k = int(2, 4), x = nz(-3, 3), s = (1 + k) * x;
    return { q: `Find the y-coordinate of the point where x + y = ${NEG4(s)} and y is ${k === 2 ? "double" : `${k} times`} x.`, ans: k * x, work: `x + ${k}x = ${k + 1}x = ${NEG4(s)}, so x = ${NEG4(x)} and y = ${NEG4(k * x)}.`, spec: G4([{ x, y: k * x, color: "accent1" }], { lines: [{ m: -1, c: s, color: "accent3", dash: true }, { m: k, c: 0, color: "accent2", dash: true }], xr: [-12, 12, 2], yr: [-12, 12, 2] }) };
  },
});

const GRAPHQ = { "0-green": 0 };
const PRACTICE_VIS = { title: "practice grid", sub: "Bronze 3 uses this grid.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }] };

// ---------- Build it up: a point that fits x + y = a number ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1)); let s, a; do { s = i(-3, 9); a = i(-5, 9); } while (a === 0 || a === s - a); return { s, a, y: s - a }; };
  const s1 = (M) => ({ kind: "num", ans: M.y, label: `x = ${NEG4(M.a)}: ${NEG4(M.a)} + y = ${NEG4(M.s)}, so y =`, why: () => `${NEG4(M.s)} − ${PN4(M.a)} = ${NEG4(M.y)}`, hint: `${NEG4(M.s)} − ${PN4(M.a)}` });
  const s2 = (M) => ({ kind: "pick", label: "So the point is", options: [{ t: XY4(M.a, M.y), v: "r" }, { t: XY4(M.y, M.a), v: "w" }], ans: "r", why: () => "x first, then y", hint: "which coordinate comes first?" });
  const s3 = (M) => ({ kind: "pick", label: `Check: ${NEG4(M.a)} + ${PN4(M.y)} = ${NEG4(M.s)}?`, options: [{ t: "True", v: "t" }, { t: "False", v: "f" }], ans: "t", why: () => `true: the point fits x + y = ${NEG4(M.s)}`, hint: "add the coordinates" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Find the point with x-coordinate ${NEG4(M.a)} where x + y = ${NEG4(M.s)}.`, spec: G4([], { xr: [-10, 10, 1], yr: [-10, 10, 1] }), steps: steps(M) }; } });
  return { 1: { title: "a point that fits x + y = a number", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Work out y", "New: put x into the rule", (M) => [s1(M)]), card("Write the point", "New: x first, then y", (M) => [s1(M), s2(M)]), card("Check it", "New: add the coordinates", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
