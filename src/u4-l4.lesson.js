// U4-L4 Lattice points: lesson-specific interactive code (lattice points in a region; writing inequalities for a region)
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NEG4 = (v) => (v < 0 ? "−" + Math.abs(v) : String(v));
const XY4 = (x, y) => `(${NEG4(x)}, ${NEG4(y)})`;
const SOLID4 = (s) => s === "≤" || s === "≥";
const STRIP8 = ["< x <", "≤ x <", "< x ≤", "≤ x ≤", "< y <", "≤ y <", "< y ≤", "≤ y ≤"];
const N4 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const CH4 = (opts, v, label) => ({ t: "choice", opts, v, label });
const YN4 = (v, label = "In the region?") => ({ t: "yn", v, label });
const STRIPP = (v, sa, a, sb, b) => [N4(a, "From"), CH4(STRIP8, STRIP8.indexOf(`${sa} ${v} ${sb}`), "Inequality"), N4(b, "To")];
const STR4 = (v, sa, a, sb, b) => `${NEG4(a)} ${sa} ${v} ${sb} ${NEG4(b)}`;
// the integers v with a sa v sb b (sa, sb are "<" or "≤")
const INTS = (a, sa, sb, b) => { const o = []; for (let v = Math.ceil(a); v <= Math.floor(b); v++) if ((sa === "≤" ? a <= v : a < v) && (sb === "≤" ? v <= b : v < b)) o.push(v); return o; };
const LAT = (xs, ys) => xs.flatMap((x) => ys.map((y) => [x, y]));
const LIST4 = (P) => P.map((p) => XY4(...p)).join(", ");
const SET4 = (P, label = "Lattice points") => ({ t: "coords", set: P.map((p) => p.slice()), label, ph: "e.g. (1, 2), (2, 2)" });
const RECTP = (x1, sx1, sx2, x2, y1, sy1, sy2, y2) => [...STRIPP("x", sx1, x1, sx2, x2), ...STRIPP("y", sy1, y1, sy2, y2)];
const RECT4 = (x1, sx1, sx2, x2, y1, sy1, sy2, y2) => `${STR4("x", sx1, x1, sx2, x2)} and ${STR4("y", sy1, y1, sy2, y2)}`;
const WORDS4 = (n) => ["no", "one", "two", "three", "four", "five", "six"][n] || String(n);
const LISTW4 = (a) => (a.length < 2 ? a.map(NEG4).join("") : a.slice(0, -1).map(NEG4).join(", ") + " and " + NEG4(a[a.length - 1]));
// a shaded region: o = {xa, xb, ya, yb} limits (undefined: none), sxa, sxb, sya, syb true where that edge is solid; pts: plotted points
function REG4(o, R = 6) {
  const lo = -R, hi = R, x1 = o.xa ?? lo, x2 = o.xb ?? hi, y1 = o.ya ?? lo, y2 = o.yb ?? hi, segs = [];
  [["xa", "sxa"], ["xb", "sxb"]].forEach(([k, s]) => { if (o[k] !== undefined) segs.push({ x1: o[k], y1: lo, x2: o[k], y2: hi, color: "accent3", ...(o[s] ? {} : { dash: true }) }); });
  [["ya", "sya"], ["yb", "syb"]].forEach(([k, s]) => { if (o[k] !== undefined) segs.push({ x1: lo, y1: o[k], x2: hi, y2: o[k], color: "accent3", ...(o[s] ? {} : { dash: true }) }); });
  return { xr: [lo, hi, 1], yr: [lo, hi, 1], polys: [{ pts: [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], color: "accent4", fill: 0.28, width: 0.01 }], segs, ...(o.pts ? { pts: o.pts } : {}) };
}
// a rectangle region from its limits and symbols, optionally with its lattice points as dots
const RREG = (x1, sx1, sx2, x2, y1, sy1, sy2, y2, o = {}) => REG4({ xa: x1, sxa: sx1 === "≤", xb: x2, sxb: sx2 === "≤", ya: y1, sya: sy1 === "≤", yb: y2, syb: sy2 === "≤",
  pts: [...(o.dots ? LAT(INTS(x1, sx1, sx2, x2), INTS(y1, sy1, sy2, y2)).map(([x, y]) => ({ x, y, color: "accent2" })) : []), ...(o.pts || [])] }, o.R || 6);
const DOTS4 = (P, color = "accent2") => P.map(([x, y]) => ({ x, y, color }));

// ---------- explorer: the lattice point finder ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const PX = 440, LO = -6, HI = 6;
  const find = (x1, sx1, sx2, x2, y1, sy1, sy2, y2, extra) => { const xs = INTS(x1, sx1, sx2, x2), ys = INTS(y1, sy1, sy2, y2);
    return { kind: "find", R: [x1, sx1, sx2, x2, y1, sy1, sy2, y2], xs, ys, need: xs.length * ys.length, ...extra }; };
  const name = (x1, x2, y1, y2, lt, extra) => { // the lattice points x1..x2 by y1..y2; lt: the right answer uses < at both ends
    const F = (a, b, c, d, s) => RECT4(a, s, s, b, c, s, s, d), o = lt ? 1 : 0;
    const opts = [F(x1 - o, x2 + o, y1 - o, y2 + o, lt ? "<" : "≤"), F(y1 - o, y2 + o, x1 - o, x2 + o, lt ? "<" : "≤"), F(x1 - o, x2 + o, y1 - o, y2 + o, lt ? "≤" : "<"), lt ? F(x1, x2 + 1, y1 - 1, y2 + 1, "<") : F(x1, x2 + 1, y1, y2, "≤")];
    const why = [null, `x and y are swapped: the dots' x-coordinates go from ${NEG4(x1)} to ${NEG4(x2)}.`,
      lt ? "With ≤ the end values are in too: that adds a ring of extra points round these." : "With < the end values are left out: that misses the dots on the edge.",
      lt ? `${NEG4(x1)} < x leaves out x = ${NEG4(x1)}: that misses the left-hand column of dots.` : `x ≤ ${NEG4(x2 + 1)} lets x be ${NEG4(x2 + 1)} too: that adds a column with no dots.`];
    return { kind: "name", x1, x2, y1, y2, lt, P: LAT(INTS(x1, "≤", "≤", x2), INTS(y1, "≤", "≤", y2)), opts, why, ...extra }; };
  const STEPS = [
    find(1, "≤", "≤", 3, 1, "≤", "≤", 2, { t: "Find the lattice points", win: "Solid edges count: 3 values of x times 2 values of y is 6." }),
    find(-3, "<", "≤", 1, -1, "<", "<", 2, { t: "Dashed edges", win: "Points on a dashed edge don't count: 4 values of x times 2 values of y is 8." }),
    name(1, 3, 1, 2, false, { t: "Name the region", win: "x from 1 to 3 and y from 1 to 2, with ≤ so the dots on the edge count." }),
    name(-1, 0, 0, 2, true, { t: "Using <", win: "With <, each limit is one further out: −2 < x < 1 allows −1 and 0." }),
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;align-items:start">
    <div data-g style="background:#fff;border-radius:16px;padding:4px;max-width:${PX}px"></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-task style="font-size:21px;font-weight:900;margin:4px 0 6px"></div><div data-how style="font-size:16px;margin-bottom:8px"></div>
      <div data-opts style="display:grid;grid-template-columns:1fr;gap:8px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:4.5em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b2="next">Next step</button><button type="button" data-b2="free">Skip to free play</button><button type="button" data-b2="new">New one</button><button type="button" data-b2="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, T = null, found = [], miss = null, order = [], tried = new Set(), fb = "", done = false;
  function load(t) { T = t; found = []; miss = null; order = [0, 1, 2, 3].sort(() => Math.random() - 0.5); tried = new Set(); fb = ""; done = false; }
  function spec() {
    if (T.kind === "find") return RREG(...T.R, { pts: [...DOTS4(found), ...(miss ? [{ x: miss[0], y: miss[1], color: "accent1", label: XY4(...miss), left: miss[0] > 2 }] : [])] });
    if (done) return RREG(T.lt ? T.x1 - 1 : T.x1, T.lt ? "<" : "≤", T.lt ? "<" : "≤", T.lt ? T.x2 + 1 : T.x2, T.lt ? T.y1 - 1 : T.y1, T.lt ? "<" : "≤", T.lt ? "<" : "≤", T.lt ? T.y2 + 1 : T.y2, { pts: DOTS4(T.P) });
    return { xr: [LO, HI, 1], yr: [LO, HI, 1], pts: DOTS4(T.P) };
  }
  function render() {
    q("[data-g]").innerHTML = graph(spec(), PX); q("[data-g]").style.cursor = T.kind === "find" && !done ? "crosshair" : "default";
    q("[data-task]").innerHTML = T.kind === "find" ? tex(`Click every lattice point in the region ${RECT4(...T.R)}.`) : "Which region contains exactly these lattice points?";
    q("[data-how]").textContent = done ? (freeMode ? "Press New one for another." : "Then press Next step.") : T.kind === "find" ? `Click the grid where the lines cross. ${found.length} found so far.` : "Choose one.";
    q("[data-opts]").style.display = T.kind === "name" ? "" : "none";
    q("[data-opts]").innerHTML = T.kind !== "name" ? "" : order.map((i) => `<button type="button" data-o="${i}" style="font-size:18px;padding:8px 10px${tried.has(i) ? ";opacity:.45" : ""}${done && i === 0 ? ";background:#D6F5EC;border-color:#0F6E5C" : ""}"${done || tried.has(i) ? " disabled" : ""}>${tex(T.opts[i])}</button>`).join("");
    q("[data-opts]").querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => { pickOpt(+b.dataset.o); render(); }));
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !done; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; }
  function fails(x, y) { // why (x, y) is not in the region
    const [x1, sx1, sx2, x2, y1, sy1, sy2, y2] = T.R, out = [];
    const one = (v, a, s, b, c) => { if (!(s === "≤" ? a <= b : a < b)) out.push(`${NEG4(a)} ${s} ${NEG4(b)} is false${s === "<" && a === b ? `: ${XY4(x, y)} is on the dashed edge ${c} = ${NEG4(a)}` : ""}`); };
    one("x", x1, sx1, x, "x"); one("x", x, sx2, x2, "x"); one("y", y1, sy1, y, "y"); one("y", y, sy2, y2, "y");
    return out.join(", and ");
  }
  function hit(x, y) {
    if (done || T.kind !== "find") return;
    if (found.some((p) => p[0] === x && p[1] === y)) { fb = tex(`You already have ${XY4(x, y)}.`); return; }
    if (T.xs.includes(x) && T.ys.includes(y)) { found.push([x, y]); miss = null; fb = `✓ ${tex(`${XY4(x, y)} satisfies both inequalities.`)}`;
      if (found.length === T.need) { done = true; const vs = (a) => `${a.length} value${a.length === 1 ? "" : "s"}`; fb = `✓ ${tex(`That's all ${T.need}. x can be ${LISTW4(T.xs)}: ${vs(T.xs)}. y can be ${LISTW4(T.ys)}: ${vs(T.ys)}. ${T.xs.length} × ${T.ys.length} = ${T.need}.`)}${freeMode ? "" : `<br><b>${tex(STEPS[step].win)}</b>`}`; } }
    else { miss = [x, y]; fb = `✗ ${tex(`${XY4(x, y)} is not in the region: ${fails(x, y)}.`)}`; }
  }
  function pickOpt(i) {
    if (done || tried.has(i)) return;
    if (i === 0) { done = true; fb = `✓ ${tex(`Right: ${T.opts[0]}.`)}${freeMode ? "" : `<br><b>${tex(STEPS[step].win)}</b>`}`; }
    else { tried.add(i); fb = `✗ ${tex(T.why[i])}`; }
  }
  q("[data-g]").addEventListener("click", (e) => {
    if (!T || T.kind !== "find") return; const sv = q("[data-g] svg"); if (!sv) return; const r = sv.getBoundingClientRect(), k = PX / r.width, pad = 26, iw = PX - 2 * pad;
    const sx = (e.clientX - r.left) * k, sy = (e.clientY - r.top) * k, x = Math.round(LO + ((sx - pad) / iw) * (HI - LO)), y = Math.round(HI - ((sy - pad) / iw) * (HI - LO));
    if (x < LO || x > HI || y < LO || y > HI) return; hit(x, y); render(); });
  const rnd = () => { const R = Math.random, i = (a, b) => a + Math.floor(R() * (b - a + 1)), s = () => (R() < 0.5 ? "<" : "≤");
    if (R() < 0.5) { for (let k = 0; k < 100; k++) { const x1 = i(-5, 2), x2 = x1 + i(2, 5), y1 = i(-5, 2), y2 = y1 + i(2, 4), S = [s(), s(), s(), s()], t = find(x1, S[0], S[1], x2, y1, S[2], S[3], y2, {}); if (t.need >= 2 && t.need <= 12) return t; } }
    let x1, x2, y1, y2; do { x1 = i(-4, 3); x2 = x1 + i(0, 2); y1 = i(-4, 3); y2 = y1 + i(0, 2); } while ((x1 === y1 && x2 === y2) || (x2 - x1 === 0 && y2 - y1 === 0));
    return name(x1, x2, y1, y2, R() < 0.5, {}); };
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
  "lattice point": (t) => { const k = Math.floor(t / 1.3) % 2; return { spec: { xr: [-4, 4, 1], yr: [-4, 4, 1], pts: [k ? { x: 1.5, y: 2, color: "accent1", label: "(1.5, 2)" } : { x: 1, y: 2, color: "accent2", label: "(1, 2)" }] }, cap: k ? "(1.5, 2) is not a lattice point" : "(1, 2) is a lattice point" }; },
  integer: (t) => { const n = 1 + (Math.floor(t / 0.7) % 5); return { spec: { xr: [-4, 4, 1], yr: [-4, 4, 1], pts: [-2, -1, 0, 1, 2].slice(0, n).map((x) => ({ x, y: 0, color: "accent2", label: NEG4(x) })) }, cap: "−2, −1, 0, 1 and 2 are integers" }; },
  satisfy: () => ({ spec: REG4({ xa: 2, pts: [{ x: 3, y: 1, color: "accent2", label: "(3, 1)" }] }, 4), cap: "(3, 1) satisfies x > 2, because 3 > 2" }),
  vertex: (t) => { const V = [[1, -1], [3, -1], [3, 2], [1, 2]], k = Math.floor(t / 1) % 4; return { spec: RREG(1, "≤", "≤", 3, -1, "≤", "≤", 2, { R: 4, pts: [{ x: V[k][0], y: V[k][1], color: "accent1", label: XY4(...V[k]), left: k === 0 || k === 3 }] }), cap: `a vertex: ${XY4(...V[k])}` }; },
  rectangle: () => ({ spec: RREG(1, "≤", "≤", 3, -1, "≤", "≤", 2, { R: 4, dots: true }), cap: "1 ≤ x ≤ 3 and −1 ≤ y ≤ 2: a rectangle" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  find: (t) => { const D = LAT([1, 2, 3], [0, 1]), k = Math.floor(t / 0.7) % (D.length + 3), n = Math.min(k, D.length);
    return { spec: RREG(1, "≤", "≤", 3, -1, "<", "≤", 1, { R: 4, pts: DOTS4(D.slice(0, n)) }), step: `${n} lattice point${n === 1 ? "" : "s"}`, cap: n === D.length ? "3 × 2 = 6" : "count the dots" }; },
  name: (t) => { const k = Math.floor(t / 1.4) % 2, D = DOTS4(LAT([1, 2, 3], [1, 2]));
    return { spec: k ? RREG(0, "<", "<", 4, 0, "<", "<", 3, { R: 4, pts: D }) : RREG(1, "≤", "≤", 3, 1, "≤", "≤", 2, { R: 4, pts: D }), step: k ? "0 < x < 4 and 0 < y < 3" : "1 ≤ x ≤ 3 and 1 ≤ y ≤ 2", cap: "the same 6 lattice points" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], sym = () => pick(["<", "≤"]);
    const IN = (p, x1, sx1, sx2, x2, y1, sy1, sy2, y2) => INTS(x1, sx1, sx2, x2).includes(p[0]) && INTS(y1, sy1, sy2, y2).includes(p[1]);
    const verts = (x1, x2, y1, y2) => `${XY4(x1, y1)}, ${XY4(x2, y1)}, ${XY4(x2, y2)} and ${XY4(x1, y2)}`;
    const three = (x1, x2, y1, y2) => { // three points whose smallest rectangle is x1..x2 by y1..y2
      for (let k = 0; k < 50; k++) { const P = [[x1, int(y1, y2)], [x2, int(y1, y2)], [int(x1, x2), pick([y1, y2])]]; if (!P.some((p) => p[1] === y1) || !P.some((p) => p[1] === y2)) continue;
        const T = P.map((p) => XY4(...p)); if (new Set(T).size === 3) return P.sort(() => R() - 0.5); }
      return null; };
    const G = {
      // part 1: lattice points in a region
      "0-green-0": () => { const a = int(-6, 6), b = int(-6, 6), k = int(0, 2), A = k === 1 ? a + 0.5 : a, B = k === 2 ? b + 0.5 : b, yes = k === 0;
        return { q: `Is ${XY4(A, B)} a lattice point?`, a: yes ? `Yes: ${NEG4(A)} and ${NEG4(B)} are both integers` : `No: ${NEG4(k === 1 ? A : B)} is not an integer`, parts: [YN4(yes, "Lattice point?")] }; },
      "0-green-1": () => { const x1 = int(-3, 2), x2 = x1 + int(1, 3), y1 = int(-3, 2), y2 = y1 + int(1, 3), S = [sym(), sym(), sym(), sym()], p = [int(x1 - 1, x2 + 1), int(y1 - 1, y2 + 1)], yes = IN(p, x1, S[0], S[1], x2, y1, S[2], S[3], y2);
        return { q: `Is ${XY4(...p)} in the region ${RECT4(x1, S[0], S[1], x2, y1, S[2], S[3], y2)}?`, a: yes ? "Yes" : "No", parts: [YN4(yes)] }; },
      "0-green-2": () => { const a = int(-5, 3), b = a + int(2, 5), sa = sym(), sb = sym(), n = INTS(a, sa, sb, b); if (!n.length) return null;
        return { q: `How many integers x satisfy ${STR4("x", sa, a, sb, b)}?`, a: `${n.length}: ${LISTW4(n)}`, parts: [N4(n.length, "How many")] }; },
      "0-green-3": () => { const x1 = int(-4, 2), x2 = x1 + int(1, 2), y1 = int(-4, 2), y2 = y1 + int(1, 2), S = [sym(), sym(), sym(), sym()], P = LAT(INTS(x1, S[0], S[1], x2), INTS(y1, S[2], S[3], y2)); if (P.length < 2 || P.length > 6) return null;
        return { q: "List the lattice points in the shaded region.", a: LIST4(P), parts: [SET4(P)], graph: RREG(x1, S[0], S[1], x2, y1, S[2], S[3], y2) }; },
      "0-green-4": () => { const x1 = int(-3, 2), x2 = x1 + int(1, 3), y1 = int(-3, 2), y2 = y1 + int(1, 2), n = (x2 - x1 + 1) * (y2 - y1 + 1);
        return { q: `How many lattice points are in the region ${RECT4(x1, "≤", "≤", x2, y1, "≤", "≤", y2)}?`, a: String(n), parts: [N4(n, "How many")] }; },
      "0-yellow-0": () => { const x1 = int(-4, 2), x2 = x1 + int(2, 3), y1 = int(-4, 2), y2 = y1 + int(1, 3), S = [sym(), sym(), sym(), sym()], P = LAT(INTS(x1, S[0], S[1], x2), INTS(y1, S[2], S[3], y2)); if (P.length < 2 || P.length > 6) return null;
        return { q: `List the lattice points in the region ${RECT4(x1, S[0], S[1], x2, y1, S[2], S[3], y2)}.`, a: LIST4(P), parts: [SET4(P)] }; },
      "0-yellow-1": () => { const x1 = int(-4, 1), x2 = x1 + int(2, 5), y1 = int(-4, 1), y2 = y1 + int(2, 4), S = [sym(), sym(), sym(), sym()], n = INTS(x1, S[0], S[1], x2).length * INTS(y1, S[2], S[3], y2).length; if (!n) return null;
        return { q: `How many lattice points are in the region ${RECT4(x1, S[0], S[1], x2, y1, S[2], S[3], y2)}?`, a: String(n), parts: [N4(n, "How many")] }; },
      "0-yellow-2": () => { const x1 = int(-4, 1), x2 = x1 + int(3, 6), y1 = int(-4, 1), y2 = y1 + int(3, 5), S = pick([["<", "<", "<", "≤"], ["<", "≤", "<", "<"], ["≤", "<", "<", "<"], ["<", "<", "≤", "<"]]), n = INTS(x1, S[0], S[1], x2).length * INTS(y1, S[2], S[3], y2).length;
        return { q: `How many lattice points are in the region ${RECT4(x1, S[0], S[1], x2, y1, S[2], S[3], y2)}?`, a: String(n), parts: [N4(n, "How many")] }; },
      "0-yellow-3": () => { const x1 = int(-3, 1), x2 = x1 + int(2, 4), y1 = int(-3, 1), y2 = y1 + int(2, 4), S = [sym(), sym(), sym(), sym()], xs = INTS(x1, S[0], S[1], x2), ys = INTS(y1, S[2], S[3], y2); if (!xs.length || !ys.length) return null;
        const good = [pick(xs), pick(ys)], outs = [], tries = [[x1 - 1, pick(ys)], [x2 + 1, pick(ys)], [pick(xs), y1 - 1], [pick(xs), y2 + 1]];
        if (S[0] === "<") tries.push([x1, pick(ys)]); if (S[1] === "<") tries.push([x2, pick(ys)]); if (S[2] === "<") tries.push([pick(xs), y1]); if (S[3] === "<") tries.push([pick(xs), y2]);
        tries.sort(() => R() - 0.5).forEach((p) => { if (outs.length < 3 && !outs.some((o) => o[0] === p[0] && o[1] === p[1])) outs.push(p); });
        const P = [good, ...outs], txt = P.map((p) => XY4(...p)); if (new Set(txt).size < 4) return null; const ord = [0, 1, 2, 3].sort(() => R() - 0.5), O = ord.map((i) => txt[i]);
        return { q: `Which of ${O.slice(0, 3).join(", ")} and ${O[3]} is a lattice point in the region ${RECT4(x1, S[0], S[1], x2, y1, S[2], S[3], y2)}?`, a: txt[0], parts: [CH4(O, ord.indexOf(0), "Point")] }; },
      "0-yellow-4": () => { const x1 = int(-3, 2), w = int(2, 5), y1 = int(-3, 2), h = int(2, 4), n = (w + 1) * (h + 1) - (w - 1) * (h - 1);
        return { q: `How many lattice points are on the edges of the region ${RECT4(x1, "≤", "≤", x1 + w, y1, "≤", "≤", y1 + h)}?`, a: String(n), parts: [N4(n, "How many")] }; },
      "0-red-0": () => { const x1 = int(-5, 0), x2 = x1 + int(4, 7), y1 = int(-5, 0), y2 = y1 + int(3, 6), S = [sym(), sym(), sym(), sym()], n = INTS(x1, S[0], S[1], x2).length * INTS(y1, S[2], S[3], y2).length;
        return { q: `How many lattice points are in the region ${RECT4(x1, S[0], S[1], x2, y1, S[2], S[3], y2)}?`, a: String(n), parts: [N4(n, "How many")] }; },
      "0-red-1": () => { const x1 = int(-3, 2), w = int(2, 6), y1 = int(-3, 2), sy = sym(), k = y1 + int(1, 4), nx = w + 1, ny = INTS(y1, sy, "≤", k).length, N = nx * ny;
        return { q: `The region ${STR4("x", "≤", x1, "≤", x1 + w)} and ${NEG4(y1)} ${sy} y ≤ k contains ${N} lattice points, and k is an integer. Find k.`, a: NEG4(k), parts: [N4(k, "k")] }; },
      "0-red-2": () => { const x1 = int(-3, 1), w = int(3, 7), y1 = int(-3, 1), h = int(3, 5), n = (w - 1) * (h - 1);
        return { q: `How many lattice points are inside the region ${RECT4(x1, "≤", "≤", x1 + w, y1, "≤", "≤", y1 + h)}, not on its edges?`, a: String(n), parts: [N4(n, "How many")] }; },
      "0-red-3": () => { const c = int(-3, 1), a = c + int(2, 6), y1 = int(-3, 1), y2 = y1 + int(2, 4), N = INTS(c, "<", "<", a).length * INTS(y1, "<", "<", y2).length;
        return { q: `The region ${NEG4(c)} < x < a and ${STR4("y", "<", y1, "<", y2)} contains ${N} lattice points, and a is an integer. Find a.`, a: NEG4(a), parts: [N4(a, "a")] }; },
      "0-red-4": () => { const a1 = int(-3, 0), a2 = a1 + int(3, 5), b1 = int(-3, 0), b2 = b1 + int(3, 5), c1 = a1 + int(1, 3), c2 = c1 + int(3, 5), d1 = b1 + int(1, 3), d2 = d1 + int(3, 5);
        const nx = Math.max(0, Math.min(a2, c2) - Math.max(a1, c1) + 1), ny = Math.max(0, Math.min(b2, d2) - Math.max(b1, d1) + 1), n = nx * ny; if (!n) return null;
        return { q: `How many lattice points are in both ${STR4("x", "≤", a1, "≤", a2)}, ${STR4("y", "≤", b1, "≤", b2)} and ${STR4("x", "≤", c1, "≤", c2)}, ${STR4("y", "≤", d1, "≤", d2)}?`, a: String(n), parts: [N4(n, "How many")] }; },
      // part 2: writing inequalities
      "1-green-0": () => { const x1 = int(-4, 2), x2 = x1 + int(2, 5), y1 = int(-4, 2), y2 = y1 + int(1, 4);
        return { q: `Write inequalities for the rectangle with vertices ${verts(x1, x2, y1, y2)}, edges included.`, a: RECT4(x1, "≤", "≤", x2, y1, "≤", "≤", y2), parts: RECTP(x1, "≤", "≤", x2, y1, "≤", "≤", y2) }; },
      "1-green-1": () => { const x1 = int(-4, 1), x2 = x1 + int(2, 4), y1 = int(-4, 1), y2 = y1 + int(2, 4), S = [sym(), sym(), sym(), sym()];
        return { q: "Write inequalities for the shaded rectangle.", a: RECT4(x1, S[0], S[1], x2, y1, S[2], S[3], y2), parts: RECTP(x1, S[0], S[1], x2, y1, S[2], S[3], y2), graph: RREG(x1, S[0], S[1], x2, y1, S[2], S[3], y2) }; },
      "1-green-2": () => { const x1 = int(-2, 2), x2 = x1 + int(2, 4), y1 = int(-2, 2), y2 = y1 + int(2, 4), P = three(x1, x2, y1, y2); if (!P) return null;
        return { q: `Using ≤, write inequalities for the smallest rectangle containing ${P.map((p) => XY4(...p)).slice(0, 2).join(", ")} and ${XY4(...P[2])}.`, a: RECT4(x1, "≤", "≤", x2, y1, "≤", "≤", y2), parts: RECTP(x1, "≤", "≤", x2, y1, "≤", "≤", y2) }; },
      "1-green-3": () => { const a = int(-4, 3), b = a + int(1, 4);
        return { q: `Using <, write an inequality with the same integers as ${STR4("x", "≤", a, "≤", b)}.`, a: STR4("x", "<", a - 1, "<", b + 1), parts: STRIPP("x", "<", a - 1, "<", b + 1) }; },
      "1-green-4": () => { const a = int(-5, 2), b = a + int(2, 5);
        return { q: `Using ≤, write an inequality with the same integers as ${STR4("y", "<", a, "<", b)}.`, a: STR4("y", "≤", a + 1, "≤", b - 1), parts: STRIPP("y", "≤", a + 1, "≤", b - 1) }; },
      "1-yellow-0": () => { const x1 = int(-4, 2), s = int(2, 5), y1 = int(-4, 2);
        return { q: `Write inequalities for the square with vertices ${verts(x1, x1 + s, y1, y1 + s)}, edges not included.`, a: RECT4(x1, "<", "<", x1 + s, y1, "<", "<", y1 + s), parts: RECTP(x1, "<", "<", x1 + s, y1, "<", "<", y1 + s) }; },
      "1-yellow-1": () => { const x1 = int(-3, 2), x2 = x1 + int(1, 2), y1 = int(-3, 2), y2 = y1 + int(1, 2), P = LAT(INTS(x1, "≤", "≤", x2), INTS(y1, "≤", "≤", y2)).sort((p, q0) => p[1] - q0[1] || p[0] - q0[0]);
        return { q: `Using ≤, write inequalities whose only lattice points are ${P.slice(0, -1).map((p) => XY4(...p)).join(", ")} and ${XY4(...P[P.length - 1])}.`, a: RECT4(x1, "≤", "≤", x2, y1, "≤", "≤", y2), parts: RECTP(x1, "≤", "≤", x2, y1, "≤", "≤", y2) }; },
      "1-yellow-2": () => { const x1 = int(-5, 0), x2 = x1 + int(4, 8), y1 = int(-5, 0), y2 = y1 + int(3, 6), P = three(x1, x2, y1, y2); if (!P) return null;
        return { q: `Using ≤, write inequalities for the smallest rectangle containing ${P.map((p) => XY4(...p)).slice(0, 2).join(", ")} and ${XY4(...P[2])}.`, a: RECT4(x1, "≤", "≤", x2, y1, "≤", "≤", y2), parts: RECTP(x1, "≤", "≤", x2, y1, "≤", "≤", y2) }; },
      "1-yellow-3": () => { const x1 = int(-4, 2), s = int(2, 5), y1 = int(-4, 2), up = R() < 0.5, ya = up ? y1 : y1 - s, yb = up ? y1 + s : y1;
        return { q: `Write inequalities for the square, edges included, whose ${up ? "bottom" : "top"} edge goes from ${XY4(x1, y1)} to ${XY4(x1 + s, y1)}.`, a: RECT4(x1, "≤", "≤", x1 + s, ya, "≤", "≤", yb), parts: RECTP(x1, "≤", "≤", x1 + s, ya, "≤", "≤", yb) }; },
      "1-yellow-4": () => { const x1 = int(-4, 2), x2 = x1 + int(1, 4), y1 = int(-4, 2), y2 = y1 + int(1, 4);
        return { q: `Using <, write inequalities with the same lattice points as ${RECT4(x1, "≤", "≤", x2, y1, "≤", "≤", y2)}.`, a: RECT4(x1 - 1, "<", "<", x2 + 1, y1 - 1, "<", "<", y2 + 1), parts: RECTP(x1 - 1, "<", "<", x2 + 1, y1 - 1, "<", "<", y2 + 1) }; },
      "1-red-0": () => { const x1 = int(-3, 2), x2 = x1 + int(1, 2), y1 = int(-3, 2), y2 = y1 + int(1, 2), P = LAT(INTS(x1, "≤", "≤", x2), INTS(y1, "≤", "≤", y2)).sort((p, q0) => p[1] - q0[1] || p[0] - q0[0]);
        return { q: `Using <, write inequalities whose only lattice points are ${P.slice(0, -1).map((p) => XY4(...p)).join(", ")} and ${XY4(...P[P.length - 1])}.`, a: RECT4(x1 - 1, "<", "<", x2 + 1, y1 - 1, "<", "<", y2 + 1), parts: RECTP(x1 - 1, "<", "<", x2 + 1, y1 - 1, "<", "<", y2 + 1) }; },
      "1-red-1": () => { const b = int(-2, 5), s = int(2, 6), c = int(-4, 2), k = int(0, 1);
        return k ? { q: `The region a ≤ x ≤ ${NEG4(b)} and ${STR4("y", "≤", c, "≤", c + s)} is a square. Find a.`, a: NEG4(b - s), parts: [N4(b - s, "a")] }
          : { q: `The region ${STR4("x", "≤", b - s, "≤", b)} and ${NEG4(c)} ≤ y ≤ k is a square. Find k.`, a: NEG4(c + s), parts: [N4(c + s, "k")] }; },
      "1-red-2": () => { const p = int(-4, 2), q0 = int(-4, 2), n = int(2, 5);
        return { q: `A square has lattice-point vertices, bottom-left ${XY4(p, q0)}, and exactly ${n * n} lattice points. Write its inequalities using ≤.`, a: RECT4(p, "≤", "≤", p + n - 1, q0, "≤", "≤", q0 + n - 1), parts: RECTP(p, "≤", "≤", p + n - 1, q0, "≤", "≤", q0 + n - 1) }; },
      "1-red-3": () => { const x1 = int(-4, 1), x2 = x1 + int(2, 4), y1 = int(-4, 1), y2 = y1 + int(2, 3), d = int(1, 3), dir = pick(["to the right", "to the left", "upwards", "downwards"]);
        const X1 = dir === "to the left" ? x1 - d : x1, X2 = dir === "to the right" ? x2 + d : x2, Y1 = dir === "downwards" ? y1 - d : y1, Y2 = dir === "upwards" ? y2 + d : y2;
        return { q: `Stretch ${RECT4(x1, "≤", "≤", x2, y1, "≤", "≤", y2)} by ${d} unit${d === 1 ? "" : "s"} ${dir}. Write the new inequalities.`, a: RECT4(X1, "≤", "≤", X2, Y1, "≤", "≤", Y2), parts: RECTP(X1, "≤", "≤", X2, Y1, "≤", "≤", Y2) }; },
      "1-red-4": () => { const a1 = int(-3, 0), a2 = a1 + int(3, 5), b1 = int(-3, 0), b2 = b1 + int(3, 5), c1 = a1 + int(1, 3), c2 = c1 + int(3, 5), d1 = b1 + int(1, 3), d2 = d1 + int(3, 5);
        const X1 = Math.max(a1, c1), X2 = Math.min(a2, c2), Y1 = Math.max(b1, d1), Y2 = Math.min(b2, d2); if (X1 > X2 || Y1 > Y2) return null;
        return { q: `Using ≤, write inequalities for the overlap of ${STR4("x", "≤", a1, "≤", a2)}, ${STR4("y", "≤", b1, "≤", b2)} and ${STR4("x", "≤", c1, "≤", c2)}, ${STR4("y", "≤", d1, "≤", d2)}.`, a: RECT4(X1, "≤", "≤", X2, Y1, "≤", "≤", Y2), parts: RECTP(X1, "≤", "≤", X2, Y1, "≤", "≤", Y2) }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-yellow-1"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "A lattice point has two integer coordinates.", look: [/lattice point/] }, "0-green-1": { how: 0, t: "Check the x inequality, then the y inequality. Both must be true.", look: [/region/] },
    "0-green-2": { how: 1, t: "≤ includes the end number; < leaves it out. List them.", look: [/integers/] }, "0-green-3": { how: 1, t: "Solid edges count, dashed edges don't. List the x values and the y values, then pair them up.", look: [/shaded/] },
    "0-green-4": { how: 2, t: "Count the integers for x and for y, then multiply.", look: [/How many/] },
    "0-yellow-0": { how: 1, t: "List the integers x can be and y can be, then pair every x with every y.", look: [/List/] }, "0-yellow-1": { how: 2, t: "Count the integers for x and for y, then multiply. Watch < and ≤.", look: [/How many/] },
    "0-yellow-2": { how: 2, t: "< leaves out the end number. Count, then multiply.", look: [/How many/] }, "0-yellow-3": { how: 0, t: "Test each point in both inequalities; a point on a dashed edge is out.", look: [/Which/] },
    "0-yellow-4": { how: 2, t: "Count all the lattice points, then take away the ones inside.", look: [/edges/] },
    "0-red-0": { how: 2, t: "Count the integers for x and for y, then multiply.", look: [/How many/] }, "0-red-1": { how: 2, t: "Divide by the number of x values to get the number of y values.", look: [/Find k/] },
    "0-red-2": { how: 2, t: "Inside means not on an edge: leave out both end values each way.", look: [/inside/] }, "0-red-3": { how: 2, t: "How many y values are there? So how many x values must there be?", look: [/Find a/] },
    "0-red-4": { how: 2, t: "The overlap is a rectangle too: the bigger of the lower limits to the smaller of the upper limits.", look: [/both/] },
    "1-green-0": { how: 0, t: "x from the left side to the right side, y from the bottom to the top. Edges included: ≤.", look: [/rectangle/] }, "1-green-1": { how: 0, t: "Read the four edges, and whether each is solid (≤) or dashed (<). On the grid, solid means included.", look: [/shaded/] },
    "1-green-2": { how: 1, t: "The smallest and largest x, and the smallest and largest y.", look: [/smallest/] }, "1-green-3": { how: 2, t: "With <, each limit is one further out.", look: [/Using/] },
    "1-green-4": { how: 2, t: "With ≤, use the first and last integers themselves.", look: [/Using/] },
    "1-yellow-0": { how: 0, t: "x from the left side to the right side, y from the bottom to the top. Not including edges: <.", look: [/square/] }, "1-yellow-1": { how: 1, t: "The smallest and largest x, and the smallest and largest y, with ≤.", look: [/exactly/] },
    "1-yellow-2": { how: 1, t: "The smallest and largest x, and the smallest and largest y.", look: [/smallest/] }, "1-yellow-3": { how: 0, t: "The side is the length of the edge you are given. Go that far up or down.", look: [/square/] },
    "1-yellow-4": { how: 2, t: "Move each limit one further out.", look: [/Using/] },
    "1-red-0": { how: 2, t: "With ≤ it would be the smallest to the largest. With <, one further out.", look: [/exactly/] }, "1-red-1": { how: 0, t: "A square: the width equals the height.", look: [/square/] },
    "1-red-2": { how: 0, t: "n × n lattice points means n values each way, starting at the bottom-left vertex.", look: [/square/] }, "1-red-3": { how: 0, t: "Only one limit changes.", look: [/Stretch/] },
    "1-red-4": { how: 1, t: "The overlap: the bigger of the lower limits to the smaller of the upper limits.", look: [/overlap/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Lattice points", intro: "A new question every time. Pick your level.", visLabel: "Show the region",
  note: "Easy: count the lattice points in a rectangle. Medium: the lattice points on its edges. Hard: a missing limit from the count.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    if (level === "easy") { const x1 = int(-5, 1), x2 = x1 + int(2, 6), y1 = int(-5, 1), y2 = y1 + int(2, 5), S = [pick(["<", "≤"]), pick(["<", "≤"]), pick(["<", "≤"]), pick(["<", "≤"])], xs = INTS(x1, S[0], S[1], x2), ys = INTS(y1, S[2], S[3], y2);
      return { q: `How many lattice points are in the region ${RECT4(x1, S[0], S[1], x2, y1, S[2], S[3], y2)}?`, ans: xs.length * ys.length, work: `x: ${xs.length} values; y: ${ys.length} values; ${xs.length} × ${ys.length} = ${xs.length * ys.length}.`, spec: RREG(x1, S[0], S[1], x2, y1, S[2], S[3], y2, { R: 8, dots: true }) }; }
    if (level === "medium") { const x1 = int(-5, 0), w = int(2, 7), y1 = int(-5, 0), h = int(2, 6), all = (w + 1) * (h + 1), ins = (w - 1) * (h - 1);
      return { q: `How many lattice points are on the edges of the region ${RECT4(x1, "≤", "≤", x1 + w, y1, "≤", "≤", y1 + h)}?`, ans: all - ins, work: `All: ${w + 1} × ${h + 1} = ${all}. Inside: ${w - 1} × ${h - 1} = ${ins}. On the edges: ${all} − ${ins} = ${all - ins}.`, spec: RREG(x1, "≤", "≤", x1 + w, y1, "≤", "≤", y1 + h, { R: 8, dots: true }) }; }
    const x1 = int(-4, 1), w = int(2, 6), y1 = int(-5, 0), k = y1 + int(2, 6), N = (w + 1) * (k - y1 + 1);
    return { q: `The region ${STR4("x", "≤", x1, "≤", x1 + w)} and ${NEG4(y1)} ≤ y ≤ k contains ${N} lattice points, and k is an integer. Find k.`, ans: k, work: `x has ${w + 1} values, so y has ${N} ÷ ${w + 1} = ${k - y1 + 1}: from ${NEG4(y1)} to ${NEG4(k)}.`, spec: RREG(x1, "≤", "≤", x1 + w, y1, "≤", "≤", k, { R: 8, dots: true }) };
  },
});

const GRAPHQ = { "0-green": 3 };
const PRACTICE_VIS = { title: "practice grid", sub: "Bronze 3 uses this grid.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }] };

// ---------- Build it up: counting lattice points ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1)), s = () => (R() < 0.5 ? "<" : "≤");
    for (let k = 0; k < 100; k++) { const x1 = i(-4, 1), x2 = x1 + i(2, 5), y1 = i(-4, 1), y2 = y1 + i(2, 4), S = [s(), s(), s(), s()], xs = INTS(x1, S[0], S[1], x2), ys = INTS(y1, S[2], S[3], y2); if (xs.length && ys.length) return { r: [x1, S[0], S[1], x2, y1, S[2], S[3], y2], xs, ys }; } };
  const miss = (n, v, gap, w) => (v === n + 1 ? "One too many: < leaves the end number out." : v === n - 1 ? "One too few: ≤ includes the end number." : v === gap ? "That's the gap between the limits. Count the integers themselves: list them." : `List the integers ${w} can be, then count them.`);
  const s1 = (M) => ({ kind: "num", ans: M.xs.length, label: "How many integers can x be?", why: (v) => miss(M.xs.length, v, M.r[3] - M.r[0], "x"), hint: "≤ includes the end number; < leaves it out" });
  const s2 = (M) => ({ kind: "num", ans: M.ys.length, label: "How many integers can y be?", why: (v) => miss(M.ys.length, v, M.r[7] - M.r[4], "y"), hint: "≤ includes the end number; < leaves it out" });
  const s3 = (M) => ({ kind: "num", ans: M.xs.length * M.ys.length, label: "So how many lattice points are there?", why: (v) => (v === M.xs.length + M.ys.length ? "Every x value goes with every y value: multiply, don't add." : `${M.xs.length} values of x, each with ${M.ys.length} values of y.`), hint: "every x value goes with every y value: multiply" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `How many lattice points are in the region ${RECT4(...M.r)}?`, spec: RREG(...M.r), steps: steps(M) }; } });
  return { 0: { title: "counting lattice points", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Count x", "New: the integers x can be", (M) => [s1(M)]), card("Count y", "New: the integers y can be", (M) => [s1(M), s2(M)]), card("Multiply", "New: every x with every y", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
