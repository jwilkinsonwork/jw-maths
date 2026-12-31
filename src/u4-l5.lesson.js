// U4-L5 Relating ordinates: lesson-specific interactive code (coordinates from a relationship; drawing the graph of a relationship)
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NEG4 = (v) => (v < 0 ? "−" + Math.abs(v) : String(v));
const XY4 = (x, y) => `(${NEG4(x)}, ${NEG4(y)})`;
const N4 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const CH4 = (opts, v, label) => ({ t: "choice", opts, v, label });
const YN4 = (v, label) => ({ t: "yn", v, label });
const PT4 = (x, y, label = "Point") => ({ t: "coords", rule: `x = ${x}`, both: `y = ${y}`, label, ph: "(x, y)" });
// a rule y = kx + c; k = −1 is written as "x + y = c" (the coordinates add up to c)
const Y4 = (k, c, x) => k * x + c;
const ALG4 = (k, c) => (k === -1 ? `x + y = ${NEG4(c)}` : `y = ${k === 1 ? "x" : k + "x"}${c ? (c > 0 ? ` + ${c}` : ` − ${-c}`) : ""}`);
const PLAIN4 = (k, c) => ALG4(k, c).replace(/−/g, "-"); // for the engine's line checks
const WORDS4 = (k, c) => { if (k === -1) return `x + y = ${NEG4(c)}`; if (k === 1) return c > 0 ? `y is ${c} more than x` : c < 0 ? `y is ${-c} less than x` : "y is the same as x";
  const nm = k === 2 ? "double x" : `${k} times x`; return c > 0 ? `y is ${nm}, add ${c}` : c < 0 ? `y is ${nm}, subtract ${-c}` : `y is ${nm}`; };
const QW4 = (k, c) => (k === -1 ? WORDS4(k, c) : `"${WORDS4(k, c)}"`); // a rule in words, quoted inside a sentence
const LINEG = (k, c, xs = [], o = {}) => { const R = o.R || 6; return { xr: [-R, R, 1], yr: [-R, R, 1], lines: o.noLine ? [] : [{ m: k, c, color: "accent3" }], pts: xs.map((x) => ({ x, y: Y4(k, c, x), color: o.color || "accent2", ...(o.labels === false ? {} : { label: XY4(x, Y4(k, c, x)), left: x > 2 }) })) }; };
const onGrid = (k, c, x, R = 6) => Math.abs(Y4(k, c, x)) <= R && Math.abs(x) <= R;
// the wrong rule (k2, c2) checked against a point on the right line: why it doesn't fit
const WHY4 = (k2, c2, P) => { const p = P.find(([x, y]) => Y4(k2, c2, x) !== y); if (!p) return `${ALG4(k2, c2)} doesn't fit every point.`;
  return k2 === -1 ? `Check ${XY4(...p)}: ${NEG4(p[0])} + ${p[1] < 0 ? `(${NEG4(p[1])})` : p[1]} = ${NEG4(p[0] + p[1])}, not ${NEG4(c2)}.` : `Check ${XY4(...p)}: ${ALG4(k2, c2)} gives y = ${NEG4(Y4(k2, c2, p[0]))} when x = ${NEG4(p[0])}, not ${NEG4(p[1])}.`; };
// four rules for a line: the right one first, then three that don't fit
function OPTS4(k, c, P, R) {
  const cand = [[k, -c], [c, k], [k === -1 ? 1 : -1, c], [k + 1, c], [k === 1 ? 2 : 1, c], [k, c + 1], [k, c - 1]].filter(([a, b]) => [1, 2, 3, 4, -1].includes(a) && !(a === k && b === c));
  const out = [[k, c]], seen = new Set([ALG4(k, c)]);
  for (const r of (R ? cand.sort(() => R() - 0.5) : cand)) { const s = ALG4(...r); if (!seen.has(s) && P.some(([x, y]) => Y4(r[0], r[1], x) !== y)) { seen.add(s); out.push(r); } if (out.length === 4) break; }
  return out;
}

// ---------- explorer: the rule plotter ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const PX = 440, LO = -6, HI = 6;
  const plot = (k, c, extra) => ({ kind: "plot", k, c, need: 3, ...extra });
  const line = (k, c, xs, extra) => { const P = xs.map((x) => [x, Y4(k, c, x)]), O = OPTS4(k, c, P); return { kind: "line", k, c, xs, P, opts: O.map((r) => ALG4(...r)), why: O.map((r, i) => (i ? WHY4(r[0], r[1], P) : null)), ...extra }; };
  const STEPS = [
    plot(1, 2, { t: "Plot points that fit a rule", win: "They lie in a straight line, and every point on that line fits y = x + 2." }),
    plot(2, -1, { t: "A two-step rule", win: "Double x, then subtract 1. The points still lie in a straight line: y = 2x − 1." }),
    line(1, -3, [0, 1, 2], { t: "Read the rule from a line", win: "Each y is 3 less than its x: y = x − 3." }),
    line(-1, 2, [0, 1, 3], { t: "A line going down", win: "Each pair of coordinates adds up to 2: x + y = 2. This line goes down from left to right." }),
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;align-items:start">
    <div data-g style="background:#fff;border-radius:16px;padding:4px;max-width:${PX}px"></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-task style="font-size:21px;font-weight:900;margin:4px 0 6px"></div><div data-how style="font-size:16px;margin-bottom:8px"></div>
      <div data-opts style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:4.5em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b2="next">Next step</button><button type="button" data-b2="free">Skip to free play</button><button type="button" data-b2="new">New one</button><button type="button" data-b2="clear">Clear</button><button type="button" data-b2="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, T = null, clicks = [], order = [], tried = new Set(), fb = "", done = false;
  function load(t) { T = t; clicks = []; order = [0, 1, 2, 3].sort(() => Math.random() - 0.5); tried = new Set(); fb = ""; done = false; }
  function spec() {
    if (T.kind === "plot") { const pts = clicks.map((p, i) => ({ x: p.x, y: p.y, color: p.ok ? "accent2" : "accent1", ...(i === clicks.length - 1 ? { label: XY4(p.x, p.y), left: p.x > 2 } : {}) }));
      return { xr: [LO, HI, 1], yr: [LO, HI, 1], pts, lines: done ? [{ m: T.k, c: T.c, color: "accent3" }] : [] }; }
    return LINEG(T.k, T.c, T.xs);
  }
  function render() {
    q("[data-g]").innerHTML = graph(spec(), PX); q("[data-g]").style.cursor = T.kind === "plot" && !done ? "crosshair" : "default"; host.dataset.rule = `${T.kind},${T.k},${T.c}`; // the rule, for the tests
    q("[data-task]").innerHTML = T.kind === "plot" ? tex(`Plot 3 points that fit the rule: ${WORDS4(T.k, T.c)}.`) : "Which rule does the line show?";
    q("[data-how]").textContent = done ? (freeMode ? "Press New one for another." : "Then press Next step.") : T.kind === "plot" ? `Click the grid where a point goes. ${clicks.filter((p) => p.ok).length} of ${T.need} so far.` : "Choose one.";
    q("[data-opts]").style.display = T.kind === "line" ? "" : "none";
    q("[data-opts]").innerHTML = T.kind !== "line" ? "" : order.map((i) => `<button type="button" data-o="${i}" style="font-size:19px;padding:8px 10px${tried.has(i) ? ";opacity:.45" : ""}${done && i === 0 ? ";background:#D6F5EC;border-color:#0F6E5C" : ""}"${done || tried.has(i) ? " disabled" : ""}>${tex(T.opts[i])}</button>`).join("");
    q("[data-opts]").querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => { pickOpt(+b.dataset.o); render(); }));
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !done; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; q('[data-b2="clear"]').style.display = T.kind === "plot" && !done ? "" : "none"; }
  function why(x, y) { const want = Y4(T.k, T.c, x);
    if (T.k === -1) return `${NEG4(x)} + ${y < 0 ? `(${NEG4(y)})` : y} = ${NEG4(x + y)}, not ${NEG4(T.c)}.`;
    if (T.k > 1 && y === -T.k * x + T.c && x !== 0) return `for x = ${NEG4(x)} the rule gives y = ${NEG4(want)}. Check the sign: ${T.k} × ${x < 0 ? `(${NEG4(x)})` : x} = ${NEG4(T.k * x)}.`;
    return `for x = ${NEG4(x)} the rule gives y = ${NEG4(want)}, not ${NEG4(y)}.`; }
  function hit(x, y) {
    if (done || T.kind !== "plot") return;
    if (clicks.some((p) => p.ok && p.x === x && p.y === y)) { fb = tex(`You already have ${XY4(x, y)}. Find a different point.`); return; }
    clicks = clicks.filter((p) => p.ok);
    if (Y4(T.k, T.c, x) === y) { clicks.push({ x, y, ok: true }); fb = `✓ ${tex(`${XY4(x, y)} fits: ${WORDS4(T.k, T.c)}.`)}`;
      if (clicks.length >= T.need) { done = true; fb += freeMode ? ` ${tex(`They lie in a straight line: ${ALG4(T.k, T.c)}.`)}` : `<br><b>${tex(STEPS[step].win)}</b>`; } }
    else { clicks.push({ x, y, ok: false }); fb = `✗ ${tex(`${XY4(x, y)} doesn't fit: ${why(x, y)}`)}`; }
  }
  function pickOpt(i) {
    if (done || tried.has(i)) return;
    if (i === 0) { done = true; fb = `✓ ${tex(`Right: ${T.opts[0]}.`)}${freeMode ? "" : `<br><b>${tex(STEPS[step].win)}</b>`}`; }
    else { tried.add(i); fb = `✗ ${tex(T.why[i])}`; }
  }
  q("[data-g]").addEventListener("click", (e) => {
    if (!T || T.kind !== "plot") return; const sv = q("[data-g] svg"); if (!sv) return; const r = sv.getBoundingClientRect(), k = PX / r.width, pad = 26, iw = PX - 2 * pad;
    const sx = (e.clientX - r.left) * k, sy = (e.clientY - r.top) * k, x = Math.round(LO + ((sx - pad) / iw) * (HI - LO)), y = Math.round(HI - ((sy - pad) / iw) * (HI - LO));
    if (x < LO || x > HI || y < LO || y > HI) return; hit(x, y); render(); });
  const rnd = () => { const R = Math.random, i = (a, b) => a + Math.floor(R() * (b - a + 1));
    for (let t = 0; t < 200; t++) { const k = [1, 2, 3, -1][i(0, 3)], c = i(-4, 4); if (k !== -1 && c === 0 && k === 1) continue;
      const xs = []; for (let x = -6; x <= 6; x++) if (onGrid(k, c, x)) xs.push(x); if (xs.length < 4) continue;
      if (R() < 0.5) return plot(k, c, {}); const a = i(0, xs.length - 3), pick = [xs[a], xs[a + 1], xs[Math.min(xs.length - 1, a + 2 + i(0, 1))]]; return line(k, c, [...new Set(pick)].length === 3 ? pick : xs.slice(0, 3), {}); }
    return plot(1, 1, {}); };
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
  ordinate: () => ({ spec: { xr: [-2, 6, 1], yr: [-2, 6, 1], pts: [{ x: 3, y: 5, color: "accent2", label: "(3, 5)" }], segs: [{ x1: 3, y1: 0, x2: 3, y2: 5, color: "accent3", dash: true }, { x1: 0, y1: 5, x2: 3, y2: 5, color: "accent3", dash: true }] }, cap: "(3, 5): the ordinates are 3 and 5" }),
  "table of values": (t) => { const n = 1 + (Math.floor(t / 0.8) % 5), xs = [-2, -1, 0, 1, 2].slice(0, n), x = xs[xs.length - 1]; return { spec: LINEG(1, 2, xs, { R: 4, noLine: true, labels: false }), cap: `y = x + 2: x = ${NEG4(x)} gives y = ${NEG4(x + 2)}` }; },
  plot: () => ({ spec: { xr: [-2, 6, 1], yr: [-2, 6, 1], pts: [{ x: 2, y: 5, color: "accent2", label: "(2, 5)" }], segs: [{ x1: 0, y1: 0, x2: 2, y2: 0, color: "accent1" }, { x1: 2, y1: 0, x2: 2, y2: 5, color: "accent1" }] }, cap: "plot (2, 5): 2 across, then 5 up" }),
  "straight line": () => ({ spec: LINEG(2, 1, [0, 1, 2], { R: 6, labels: false }), cap: "(0, 1), (1, 3) and (2, 5) lie on a straight line" }),
  linear: (t) => { const k = Math.floor(t / 1.4) % 2; return { spec: k ? LINEG(-1, 3, [0, 1, 2], { R: 5, labels: false }) : LINEG(2, 1, [-1, 0, 1], { R: 5, labels: false }), cap: k ? "x + y = 3 is linear" : "y = 2x + 1 is linear" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  table: (t) => { const n = Math.floor(t / 0.8) % 7, xs = [-1, 0, 1, 2, 3].slice(0, Math.min(n, 5)), x = xs[xs.length - 1];
    return { spec: LINEG(2, -1, xs, { R: 5, noLine: true }), step: xs.length ? `x = ${NEG4(x)}: y = ${NEG4(2 * x - 1)}` : "choose x", cap: "y is double x, subtract 1" }; },
  draw: (t) => { const k = Math.floor(t / 1.3) % 3, base = LINEG(2, -1, [0, 1, 2], { R: 5, noLine: k === 0, labels: false });
    if (k === 2) base.pts.push({ x: 1.5, y: 2, color: "accent1", label: "(1.5, 2)" });
    return { spec: base, step: ["plot the points", "rule the line", "(1.5, 2) is on it too"][k], cap: "y = 2x − 1" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    const xsOf = (k, c) => { const o = []; for (let x = -6; x <= 6; x++) if (onGrid(k, c, x)) o.push(x); return o; };
    const two = () => [pick([2, 3]), nz(-5, 5)]; // a two-step rule
    const tab = (k, c, xs) => xs.map((x) => N4(Y4(k, c, x), `y when x = ${NEG4(x)}`));
    const choose4 = (k, c, P) => { const O = OPTS4(k, c, P, R); if (O.length < 4) return null; const ord = [0, 1, 2, 3].sort(() => R() - 0.5); return { opts: ord.map((i) => ALG4(...O[i])), v: ord.indexOf(0) }; };
    const listW = (a) => `${a.slice(0, -1).join(", ")} or ${a[a.length - 1]}`;
    const G = {
      // part 1: coordinates from a relationship
      "0-green-0": () => { const c = nz(-6, 6), x = int(-5, 8), y = x + c; return { q: `${WORDS4(1, c)}. Find y when x = ${NEG4(x)}.`, a: NEG4(y), parts: [N4(y, "y")] }; },
      "0-green-1": () => { const k = pick([2, 3, 4]), x = nz(-6, 6), y = k * x; return { q: `${WORDS4(k, 0)}. Find y when x = ${NEG4(x)}.`, a: NEG4(y), parts: [N4(y, "y")] }; },
      "0-green-2": () => { const c = nz(-5, 5), x0 = int(-3, 2), xs = [x0, x0 + 1, x0 + 2]; return { q: `${WORDS4(1, c)}. Complete the table of values for x = ${NEG4(xs[0])}, ${NEG4(xs[1])} and ${NEG4(xs[2])}.`, a: xs.map((x) => NEG4(x + c)).join(", "), parts: tab(1, c, xs) }; },
      "0-green-3": () => { const k = pick([2, 3, 4]), x = nz(-4, 5), yes = R() < 0.5, y = yes ? k * x : k * x + pick([1, -1, k]); return { q: `Does ${XY4(x, y)} fit the rule ${QW4(k, 0)}?`, a: yes ? `Yes: ${k} × ${x < 0 ? `(${NEG4(x)})` : x} = ${NEG4(y)}` : `No: ${k} × ${x < 0 ? `(${NEG4(x)})` : x} = ${NEG4(k * x)}, not ${NEG4(y)}`, parts: [YN4(yes, "Fits?")] }; },
      "0-green-4": () => { const s = int(2, 9), x = int(0, s); return { q: `x + y = ${s}. Find y when x = ${x}.`, a: NEG4(s - x), parts: [N4(s - x, "y")] }; },
      "0-yellow-0": () => { const [k, c] = two(), x0 = int(-2, 1), xs = [x0, x0 + 1, x0 + 3]; return { q: `${WORDS4(k, c)}. Complete the table of values for x = ${NEG4(xs[0])}, ${NEG4(xs[1])} and ${NEG4(xs[2])}.`, a: xs.map((x) => NEG4(Y4(k, c, x))).join(", "), parts: tab(k, c, xs) }; },
      "0-yellow-1": () => { const s = int(-3, 8), x = int(-5, -1); return { q: `x + y = ${NEG4(s)}. Find y when x = ${NEG4(x)}.`, a: NEG4(s - x), parts: [N4(s - x, "y")] }; },
      "0-yellow-2": () => { const k = pick([1, 1, 2, 3]), c = k === 1 ? nz(-6, 6) : int(-4, 4); return { q: `Write two coordinates that fit ${QW4(k, c)}.`, a: `Any two, like ${XY4(0, c)} and ${XY4(1, k + c)}`, parts: [{ t: "coords", rule: PLAIN4(k, c), min: 2, label: "Coordinates" }] }; },
      "0-yellow-3": () => { const [k, c] = two(), x = nz(-4, 4), yes = R() < 0.5, y = yes ? Y4(k, c, x) : pick([-k * x + c, k * x - c, Y4(k, c, x) + 1]); if (!yes && y === Y4(k, c, x)) return null;
        return { q: `Does ${XY4(x, y)} fit the rule ${QW4(k, c)}?`, a: yes ? `Yes: ${k} × ${x < 0 ? `(${NEG4(x)})` : x} ${c < 0 ? "−" : "+"} ${Math.abs(c)} = ${NEG4(y)}` : `No: ${k} × ${x < 0 ? `(${NEG4(x)})` : x} ${c < 0 ? "−" : "+"} ${Math.abs(c)} = ${NEG4(Y4(k, c, x))}, not ${NEG4(y)}`, parts: [YN4(yes, "Fits?")] }; },
      "0-yellow-4": () => { const c = nz(-6, 6), y = int(-5, 8), x = y - c; return { q: `${WORDS4(1, c)}. Find x when y = ${NEG4(y)}.`, a: NEG4(x), parts: [N4(x, "x")] }; },
      "0-red-0": () => { const [k, c] = two(), x = int(-4, -1), y = Y4(k, c, x); return { q: `${WORDS4(k, c)}. Find y when x = ${NEG4(x)}.`, a: NEG4(y), parts: [N4(y, "y")] }; },
      "0-red-1": () => { const [k, c] = two(), x = nz(-5, 5), y = Y4(k, c, x); return { q: `${WORDS4(k, c)}. Find x when y = ${NEG4(y)}.`, a: NEG4(x), parts: [N4(x, "x")] }; },
      "0-red-2": () => { const [k, c] = two(), a = nz(-4, 6), y = Y4(k, c, a); return { q: `The point (a, ${NEG4(y)}) fits ${QW4(k, c)}. Find a.`, a: NEG4(a), parts: [N4(a, "a")] }; },
      "0-red-3": () => { const s = int(-4, 6), x = int(-3, 9), b = s - x; return { q: `The point (${NEG4(x)}, b) fits x + y = ${NEG4(s)}. Find b.`, a: NEG4(b), parts: [N4(b, "b")] }; },
      "0-red-4": () => { const kind = int(0, 2), k = [-1, 1, pick([2, 3])][kind], c = kind === 2 ? int(-3, 3) : nz(-5, 5), xs = xsOf(k, c); if (xs.length < 5) return null;
        const X = xs.sort(() => R() - 0.5).slice(0, 4), bad = int(0, 3), P = X.map((x, i) => [x, Y4(k, c, x) + (i === bad ? pick([1, -1, 2]) : 0)]), txt = P.map((p) => XY4(...p));
        return { q: `Which of ${txt.slice(0, 3).join(", ")} and ${txt[3]} does not fit ${QW4(k, c)}?`, a: txt[bad], parts: [CH4(txt, bad, "Point")] }; },
      // part 2: drawing the graph
      "1-green-0": () => { const k = pick([1, 1, 2, 3, -1]), c = k === 1 ? nz(-4, 4) : int(-3, 3), xs = xsOf(k, c); if (xs.length < 4) return null; const a = int(0, xs.length - 3), X = [xs[a], xs[a + 1], xs[a + 2]], P = X.map((x) => [x, Y4(k, c, x)]), C = choose4(k, c, P); if (!C) return null;
        return { q: `Which rule does the line show: ${listW(C.opts)}?`, a: ALG4(k, c), parts: [CH4(C.opts, C.v, "Rule")], graph: LINEG(k, c, X) }; },
      "1-green-1": () => { const k = pick([1, 1, 2, 3]), c = k === 1 ? nz(-5, 5) : int(-3, 3), x = nz(-4, 5), yes = R() < 0.5, y = yes ? Y4(k, c, x) : Y4(k, c, x) + pick([1, -1, 2]);
        return { q: `Is ${XY4(x, y)} on the line ${ALG4(k, c)}?`, a: yes ? "Yes" : `No: when x = ${NEG4(x)}, y = ${NEG4(Y4(k, c, x))}`, parts: [YN4(yes, "On the line?")] }; },
      "1-green-2": () => { const k = pick([2, 3, 4, 5]), x = nz(-5, 6), y = k * x; return { q: `The line ${ALG4(k, 0)} goes through (${NEG4(x)}, a). Find a.`, a: NEG4(y), parts: [N4(y, "a")] }; },
      "1-green-3": () => { const k = pick([1, 2, 3, -1]), c = k === 1 ? nz(-4, 4) : int(-3, 3), X = [0, 1, 2], P = X.map((x) => [x, Y4(k, c, x)]), C = choose4(k, c, P); if (!C) return null;
        return { q: `Which rule fits ${P.map((p) => XY4(...p)).slice(0, 2).join(", ")} and ${XY4(...P[2])}: ${listW(C.opts)}?`, a: ALG4(k, c), parts: [CH4(C.opts, C.v, "Rule")] }; },
      "1-green-4": () => { const k = pick([1, 2, 3]), c = nz(-6, 6); return { q: `Write the coordinates of the point where the line ${ALG4(k, c)} crosses the y-axis.`, a: XY4(0, c), parts: [PT4(0, c)] }; },
      "1-yellow-0": () => { const [k, c] = two(), x0 = int(-2, 0), X = [x0, x0 + 1, x0 + 2, x0 + 3], P = X.map((x) => [x, Y4(k, c, x)]); if (P.some((p) => Math.abs(p[1]) > 12)) return null; const C = choose4(k, c, P); if (!C) return null;
        return { q: `Which rule fits ${P.map((p) => XY4(...p)).slice(0, 3).join(", ")} and ${XY4(...P[3])}: ${listW(C.opts)}?`, a: ALG4(k, c), parts: [CH4(C.opts, C.v, "Rule")] }; },
      "1-yellow-1": () => { const s = int(-3, 8), y = int(-5, -1), a = s - y; return { q: `The line x + y = ${NEG4(s)} goes through (a, ${NEG4(y)}). Find a.`, a: NEG4(a), parts: [N4(a, "a")] }; },
      "1-yellow-2": () => { const k = pick([1, 1, 2, 3]), r = nz(-4, 5), c = -k * r; return { q: `Write the coordinates of the point where the line ${ALG4(k, c)} crosses the x-axis.`, a: XY4(r, 0), parts: [PT4(r, 0)] }; },
      "1-yellow-3": () => { const [k, c] = two(); return { q: `Write two points on the line ${ALG4(k, c)}.`, a: `Any two, like ${XY4(0, c)} and ${XY4(1, k + c)}`, parts: [{ t: "coords", rule: PLAIN4(k, c), min: 2, label: "Points" }] }; },
      "1-yellow-4": () => { const [k, c] = [pick([2, 3]), nz(-3, 3)], xs = xsOf(k, c); if (xs.length < 3) return null; const a = xs[0], b = xs[xs.length - 1];
        return { q: `Draw the graph of ${ALG4(k, c)} for x from ${NEG4(a)} to ${NEG4(b)}.`, a: `A straight line through ${XY4(a, Y4(k, c, a))}, ${XY4(0, c)} and ${XY4(b, Y4(k, c, b))}`, parts: [] }; },
      "1-red-0": () => { const k1 = pick([1, 2]), k2 = k1 + pick([1, 2]), x = nz(-3, 4), c1 = int(-4, 4), y = k1 * x + c1, c2 = y - k2 * x; if (Math.abs(c2) > 9) return null;
        return { q: `Find the point where the lines ${ALG4(k1, c1)} and ${ALG4(k2, c2)} cross.`, a: XY4(x, y), parts: [{ t: "coords", rule: PLAIN4(k1, c1), both: PLAIN4(k2, c2), label: "Point", ph: "(x, y)" }] }; },
      "1-red-1": () => { const k = pick([2, 3, 4]), r = nz(-4, 4), c = -k * r; return { q: `Find the point where the line ${ALG4(k, c)} crosses the x-axis.`, a: XY4(r, 0), parts: [PT4(r, 0)] }; },
      "1-red-2": () => { const k = pick([2, 3, 4]), c = nz(-6, 6), x = nz(-3, 4), y = k * x + c; return { q: `The line y = ${k}x + c goes through ${XY4(x, y)}. Find c.`, a: NEG4(c), parts: [N4(c, "c")] }; },
      "1-red-3": () => { const k = pick([1, 2, 3]), c = int(-5, 5), x2 = int(1, 3); return { q: `Write a rule for a line through ${XY4(0, c)} and ${XY4(x2, k * x2 + c)}.`, a: ALG4(k, c), parts: [{ t: "eq", v: PLAIN4(k, c), label: "Rule" }] }; },
      "1-red-4": () => { const s = int(2, 8), k = pick([1, 2]), x = int(0, 3), y = s - x, c = y - k * x, yes = R() < 0.6, p = yes ? [x, y] : [x, y + pick([1, -1])];
        return { q: `Is ${XY4(...p)} on both the line ${ALG4(k, c)} and the line x + y = ${s}?`, a: yes ? `Yes: it fits both` : `No: it doesn't fit both`, parts: [YN4(yes, "On both?")] }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Put x into the rule: add or subtract the number.", look: [/Find y/] }, "0-green-1": { how: 0, t: "Multiply. A positive times a negative is negative.", look: [/Find y/] },
    "0-green-2": { how: 0, t: "Put each x into the rule, one at a time.", look: [/table/] }, "0-green-3": { how: 2, t: "Put the x-coordinate into the rule. Is the answer the y-coordinate?", look: [/fit/] },
    "0-green-4": { how: 0, t: "x and y add up to the number: y = the number − x.", look: [/Find y/] },
    "0-yellow-0": { how: 1, t: "Do the steps in order: multiply first, then add or subtract.", look: [/table/] }, "0-yellow-1": { how: 0, t: "y = the total − x. Take away a negative: add.", look: [/Find y/] },
    "0-yellow-2": { how: 0, t: "Choose any x, then work out y.", look: [/two/] }, "0-yellow-3": { how: 2, t: "Multiply, then add or subtract. Compare with the y-coordinate.", look: [/fit/] },
    "0-yellow-4": { how: 0, t: "Work backwards: undo the add or subtract.", look: [/Find x/] },
    "0-red-0": { how: 1, t: "Multiply first, watching the sign, then add or subtract.", look: [/Find y/] }, "0-red-1": { how: 1, t: "Work backwards: undo the add or subtract, then divide.", look: [/Find x/] },
    "0-red-2": { how: 1, t: "The rule must give that y-value. Work backwards to find x.", look: [/Find a/] }, "0-red-3": { how: 0, t: "x + y is the total, so y = the total − x.", look: [/Find b/] },
    "0-red-4": { how: 2, t: "Test each point in the rule.", look: [/not fit/] },
    "1-green-0": { how: 1, t: "Read the points on the line, then test each rule with them.", look: [/line show/] }, "1-green-1": { how: 1, t: "Put x into the rule. Do you get the y-coordinate?", look: [/on the line/] },
    "1-green-2": { how: 0, t: "Put x into the rule to find y.", look: [/Find a/] }, "1-green-3": { how: 1, t: "Test each rule with all three points.", look: [/fits/] },
    "1-green-4": { how: 2, t: "On the y-axis, x = 0. Put x = 0 into the rule.", look: [/y-axis/] },
    "1-yellow-0": { how: 1, t: "Test each rule with every point.", look: [/fits/] }, "1-yellow-1": { how: 0, t: "x + y is the total: x = the total − y.", look: [/Find a/] },
    "1-yellow-2": { how: 2, t: "On the x-axis, y = 0. Which x gives y = 0?", look: [/x-axis/] }, "1-yellow-3": { how: 0, t: "Choose any x, then work out y.", look: [/two points/] },
    "1-yellow-4": { how: 0, t: "Make a table of values, plot the points, then rule the line.", look: [/Draw/] },
    "1-red-0": { how: 2, t: "Where they cross, both rules give the same y: set them equal.", look: [/cross/] }, "1-red-1": { how: 2, t: "On the x-axis, y = 0. Solve for x.", look: [/x-axis/] },
    "1-red-2": { how: 1, t: "Put the point in: the y-coordinate equals k times x, plus c.", look: [/Find c/] }, "1-red-3": { how: 1, t: "At x = 0 the line is at the number added. How much does y go up for each 1 across?", look: [/rule/] },
    "1-red-4": { how: 1, t: "Test the point in both rules.", look: [/both/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Relating ordinates", intro: "A new question every time. Pick your level.", visLabel: "Show the line",
  note: "Easy: y from x. Medium: x from y. Hard: where two lines cross.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    if (level === "easy") { const k = pick([2, 3, 4]), c = nz(-6, 6), x = nz(-5, 5), y = k * x + c; return { q: `${WORDS4(k, c)}. Find y when x = ${NEG4(x)}.`, ans: y, work: `${k} × ${x < 0 ? `(${NEG4(x)})` : x} = ${NEG4(k * x)}, then ${c > 0 ? "add" : "subtract"} ${Math.abs(c)}: ${NEG4(y)}.`, spec: LINEG(k, c, [x].filter((v) => Math.abs(y) <= 8), { R: 8 }) }; }
    if (level === "medium") { const k = pick([2, 3, 4]), c = nz(-6, 6), x = nz(-5, 5), y = k * x + c; return { q: `${WORDS4(k, c)}. Find x when y = ${NEG4(y)}.`, ans: x, work: `${c > 0 ? "Subtract" : "Add"} ${Math.abs(c)}: ${NEG4(y - c)}. Divide by ${k}: ${NEG4(x)}.`, spec: LINEG(k, c, Math.abs(y) <= 8 ? [x] : [], { R: 8 }) }; }
    for (let t = 0; t < 200; t++) { const k1 = pick([1, 2]), k2 = k1 + pick([1, 2, 3]), x = nz(-4, 4), c1 = int(-5, 5), y = k1 * x + c1, c2 = y - k2 * x; if (Math.abs(c2) > 9 || Math.abs(y) > 8) continue;
      return { q: `The lines ${ALG4(k1, c1)} and ${ALG4(k2, c2)} cross. What is the x-coordinate of the point where they cross?`, ans: x, work: `Both give the same y: ${ALG4(k1, c1).slice(4)} = ${ALG4(k2, c2).slice(4)}, so x = ${NEG4(x)} (and y = ${NEG4(y)}).`, spec: { xr: [-8, 8, 1], yr: [-8, 8, 1], lines: [{ m: k1, c: c1, color: "accent3" }, { m: k2, c: c2, color: "accent1" }], pts: [{ x, y, color: "accent2", label: XY4(x, y) }] } }; }
    return { q: "The lines y = x + 1 and y = 2x − 2 cross. What is the x-coordinate of the point where they cross?", ans: 3, work: "x + 1 = 2x − 2, so x = 3.", spec: LINEG(1, 1, [3], { R: 8 }) };
  },
});

const GRAPHQ = { "1-green": 0 };
const PRACTICE_VIS = { title: "practice grid", sub: "Bronze 3 uses this grid.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }] };

// ---------- Build it up: does a point fit the rule? ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1));
    const k = [2, 3][i(0, 1)]; let c; do c = i(-5, 5); while (!c); let x; do x = i(-3, 4); while (!x); const fits = R() < 0.5, y = fits ? k * x + c : k * x + c + [1, -1, 2][i(0, 2)]; return { k, c, x, y, fits }; };
  const s1 = (M) => ({ kind: "num", ans: Y4(M.k, M.c, M.x), label: `Put x = ${NEG4(M.x)} into the rule. What does it give?`, why: (v) => (v === -M.k * M.x + M.c ? `Check the sign: ${M.k} × ${M.x < 0 ? `(${NEG4(M.x)})` : M.x} = ${NEG4(M.k * M.x)}.` : v === M.k * M.x - M.c || v === M.k * M.x ? "Multiply first, then do the add or subtract the rule says." : "Multiply x first, then add or subtract."), hint: "multiply, then add or subtract" });
  const s2 = (M) => ({ kind: "pick", label: `Is that the y-coordinate, ${NEG4(M.y)}?`, options: [{ t: "Yes", v: "y" }, { t: "No", v: "n" }], ans: M.fits ? "y" : "n", why: () => (M.fits ? "they are the same" : "they are different"), hint: "compare the two numbers" });
  const s3 = (M) => ({ kind: "pick", label: "So the point", options: [{ t: "fits the rule", v: "f" }, { t: "doesn't fit", v: "d" }], ans: M.fits ? "f" : "d", why: () => (M.fits ? "the rule gives its y-coordinate" : "the rule gives a different y"), hint: "the same means it fits" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Does ${XY4(M.x, M.y)} fit the rule "${WORDS4(M.k, M.c)}"?`, spec: { xr: [-8, 8, 1], yr: [-8, 8, 1], pts: Math.abs(M.y) <= 8 ? [{ x: M.x, y: M.y, color: "accent1", label: XY4(M.x, M.y) }] : [] }, steps: steps(M) }; } });
  return { 0: { title: "does a point fit the rule?", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Use the rule", "New: put x into the rule", (M) => [s1(M)]), card("Compare", "New: is it the y-coordinate?", (M) => [s1(M), s2(M)]), card("Decide", "New: fits or doesn't fit", (M) => [s1(M), s2(M), s3(M)])] } };
})();

// No Draw graphs tab: its assisted steps use the y-intercept and the gradient, which come in U4-L7 and U4-L8.
// The questions that say "Draw the graph of …" still get the engine's Draw it button.
const DRAWQ = false;
