// U4-L3 Coordinate grid inequalities: lesson-specific interactive code (regions from one inequality; regions from two inequalities)
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NEG4 = (v) => (v < 0 ? "−" + Math.abs(v) : String(v));
const XY4 = (x, y) => `(${NEG4(x)}, ${NEG4(y)})`;
const OPS4 = { "<": (a, b) => a < b, "≤": (a, b) => a <= b, ">": (a, b) => a > b, "≥": (a, b) => a >= b };
const FLIP4 = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
const SOLID4 = (s) => s === "≤" || s === "≥";
const ONE8 = ["x <", "x ≤", "x >", "x ≥", "y <", "y ≤", "y >", "y ≥"];
const STRIP8 = ["< x <", "≤ x <", "< x ≤", "≤ x ≤", "< y <", "≤ y <", "< y ≤", "≤ y ≤"];
const N4 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const CH4 = (opts, v, label) => ({ t: "choice", opts, v, label });
const YN4 = (v, label = "In the region?") => ({ t: "yn", v, label });
const ONEP = (v, s, k) => [CH4(ONE8, ONE8.indexOf(`${v} ${s}`), "Inequality"), N4(k, "Number")];
const STRIPP = (v, sa, a, sb, b) => [N4(a, "From"), CH4(STRIP8, STRIP8.indexOf(`${sa} ${v} ${sb}`), "Inequality"), N4(b, "To")];
const INQ4 = (v, s, k) => `${v} ${s} ${NEG4(k)}`;
const STR4 = (v, sa, a, sb, b) => `${NEG4(a)} ${sa} ${v} ${sb} ${NEG4(b)}`;
const IN4 = (p, conds) => conds.every(([v, s, k]) => OPS4[s](v === "x" ? p[0] : p[1], k));
// a shaded region: o = {xa, xb, ya, yb} limits (undefined: none) and sxa, sxb, sya, syb true where that edge is solid
function REG4(o, R = 6) {
  const lo = -R, hi = R, x1 = o.xa ?? lo, x2 = o.xb ?? hi, y1 = o.ya ?? lo, y2 = o.yb ?? hi, segs = [];
  [["xa", "sxa"], ["xb", "sxb"]].forEach(([k, s]) => { if (o[k] !== undefined) segs.push({ x1: o[k], y1: lo, x2: o[k], y2: hi, color: "accent3", ...(o[s] ? {} : { dash: true }) }); });
  [["ya", "sya"], ["yb", "syb"]].forEach(([k, s]) => { if (o[k] !== undefined) segs.push({ x1: lo, y1: o[k], x2: hi, y2: o[k], color: "accent3", ...(o[s] ? {} : { dash: true }) }); });
  return { xr: [lo, hi, 1], yr: [lo, hi, 1], polys: [{ pts: [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], color: "accent4", fill: 0.28, width: 0.01 }], segs, ...(o.pts ? { pts: o.pts } : {}) };
}
// one inequality v s k as a region
const ONEREG = (v, s, k, R = 6) => { const up = s === ">" || s === "≥", so = SOLID4(s); return REG4(v === "x" ? (up ? { xa: k, sxa: so } : { xb: k, sxb: so }) : up ? { ya: k, sya: so } : { yb: k, syb: so }, R); };
const STRIPREG = (v, sa, a, sb, b, R = 6) => REG4(v === "x" ? { xa: a, sxa: SOLID4(sa), xb: b, sxb: SOLID4(sb) } : { ya: a, sya: SOLID4(sa), yb: b, syb: SOLID4(sb) }, R);

// ---------- explorer: the region reader ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const PX = 440, dir = (v, s) => (v === "x" ? (s === ">" || s === "≥" ? "to the right of" : "to the left of") : s === ">" || s === "≥" ? "above" : "below");
  const sw = (s) => ({ "<": "≤", "≤": "<", ">": "≥", "≥": ">" }[s]);
  const oneTask = (v, s, k, extra) => { const o = v === "x" ? "y" : "x";
    return { kind: "one", spec: ONEREG(v, s, k), opts: [INQ4(v, s, k), INQ4(v, sw(s), k), INQ4(v, FLIP4[s], k), INQ4(o, s, k)],
      why: [null, `The line is ${SOLID4(s) ? "solid, so the line is included: use ≤ or ≥" : "dashed, so the line is not included: use < or >"}.`, `The shading is ${dir(v, s)} the line, so ${v} is ${s === ">" || s === "≥" ? "bigger" : "smaller"} than ${NEG4(k)}.`, `The boundary is ${v === "x" ? "vertical" : "horizontal"}: it is the line ${v} = ${NEG4(k)}, so the inequality is about ${v}.`], ...extra }; };
  const stripTask = (v, sa, a, sb, b, extra) => { const o = v === "x" ? "y" : "x";
    return { kind: "strip", spec: STRIPREG(v, sa, a, sb, b), opts: [STR4(v, sa, a, sb, b), STR4(v, sw(sa), a, sw(sb), b), STR4(o, sa, a, sb, b), `${v} ${FLIP4[sa]} ${NEG4(a)} or ${v} ${FLIP4[sb]} ${NEG4(b)}`],
      why: [null, "Look at which line is solid (≤) and which is dashed (<).", `The lines are ${v === "x" ? "vertical" : "horizontal"}, so the inequality is about ${v}.`, "That describes the two outside parts. The shaded strip is between the lines."], ...extra }; };
  const ptTask = (a, sa, b, sb, extra) => { // x sa a and y sb b; options: inside, y fails (on a dashed edge or just past a solid one), x fails, both fail
    const conds = [["x", sa, a], ["y", sb, b]], up = (s) => s === ">" || s === "≥", inS = (s, k, d) => (up(s) ? k + d : k - d), outS = (s, k, d) => (up(s) ? k - d : k + d);
    const P = [[inS(sa, a, 2), inS(sb, b, 2)], [inS(sa, a, 1), SOLID4(sb) ? outS(sb, b, 1) : b], [SOLID4(sa) ? outS(sa, a, 1) : a, inS(sb, b, 1)], [outS(sa, a, 2), outS(sb, b, 2)]];
    const fails = (p, i) => `${NEG4(p[i])} ${conds[i][1]} ${NEG4(conds[i][2])} is false${!SOLID4(conds[i][1]) && p[i] === conds[i][2] ? ": the point is on the dashed line" : ""}`;
    return { kind: "pt", spec: REG4({ ...(up(sa) ? { xa: a, sxa: SOLID4(sa) } : { xb: a, sxb: SOLID4(sa) }), ...(up(sb) ? { ya: b, sya: SOLID4(sb) } : { yb: b, syb: SOLID4(sb) }) }), conds, P, opts: P.map((p) => XY4(...p)),
      why: [null, `Check y: ${fails(P[1], 1)}.`, `Check x: ${fails(P[2], 0)}.`, `Neither works: ${fails(P[3], 0)}, and ${fails(P[3], 1)}.`], ...extra }; };
  const STEPS = [
    oneTask("x", ">", 2, { t: "Read a region", win: "Dashed line, shaded to the right: x > 2. Points on the line don't count." }),
    oneTask("y", "≤", -1, { t: "Solid or dashed?", win: "Solid line, shaded below: y ≤ −1. Points on the line count." }),
    stripTask("x", "≤", -2, "<", 3, { t: "A strip", win: "Between the lines: −2 ≤ x < 3. The left line is solid, the right one dashed." }),
    ptTask(1, "≥", 2, "<", { t: "Two inequalities", win: "Inside means both are true: x ≥ 1 and y < 2." }),
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;align-items:start">
    <div data-g style="background:#fff;border-radius:16px;padding:4px;max-width:${PX}px"></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-task style="font-size:21px;font-weight:900;margin:4px 0 8px"></div>
      <div data-opts style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px"></div>
      <div data-fb class="u6x-why" style="font-size:17px;min-height:4.5em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b2="next">Next step</button><button type="button" data-b2="free">Skip to free play</button><button type="button" data-b2="new">New one</button><button type="button" data-b2="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let step = 0, freeMode = false, T = null, order = [], fb = "", done = false, tried = new Set();
  function load(t) { T = t; order = [0, 1, 2, 3].sort(() => Math.random() - 0.5); fb = ""; done = false; tried = new Set(); }
  function spec() { if (T.kind !== "pt") return T.spec; const pts = [...tried, ...(done ? [0] : [])].map((i) => ({ x: T.P[i][0], y: T.P[i][1], color: i === 0 ? "accent2" : "accent1", label: XY4(...T.P[i]), left: T.P[i][0] > 2 })); return { ...T.spec, pts }; }
  function render() {
    q("[data-g]").innerHTML = graph(spec(), PX);
    q("[data-task]").innerHTML = T.kind === "pt" ? tex(`Which point is in the region ${INQ4(...T.conds[0])} and ${INQ4(...T.conds[1])}?`) : "Which inequality describes the shaded region?";
    q("[data-opts]").innerHTML = order.map((i) => `<button type="button" data-o="${i}" style="font-size:19px;padding:8px 10px${tried.has(i) ? ";opacity:.45" : ""}${done && i === 0 ? ";background:#D6F5EC;border-color:#0F6E5C" : ""}"${done || tried.has(i) ? " disabled" : ""}>${tex(T.opts[i])}</button>`).join("");
    q("[data-opts]").querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => { pickOpt(+b.dataset.o); render(); }));
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !done; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; }
  function pickOpt(i) {
    if (done || tried.has(i)) return;
    if (i === 0) { done = true; fb = `✓ ${tex(`Right: ${T.opts[0]}.`)}${freeMode ? "" : `<br><b>${tex(STEPS[step].win)}</b>`}`; }
    else { tried.add(i); fb = `✗ ${tex(T.why[i])}`; }
  }
  const rnd = () => { const R = Math.random, i = (a, b) => a + Math.floor(R() * (b - a + 1)), S = ["<", "≤", ">", "≥"], kind = i(0, 2), v = R() < 0.5 ? "x" : "y";
    if (kind === 0) return oneTask(v, S[i(0, 3)], i(-4, 4), {});
    if (kind === 1) { const a = i(-5, 1), b = a + i(2, 5); return stripTask(v, ["<", "≤"][i(0, 1)], a, ["<", "≤"][i(0, 1)], b, {}); }
    let sb; do sb = S[i(0, 3)]; while (SOLID4(sb) && R() < 0.5); return ptTask(i(-2, 2), S[i(0, 3)], i(-2, 2), sb, {}); };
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
  region: (t) => { const k = Math.floor(t / 1.3) % 2; return { spec: k ? ONEREG("y", "<", 1, 4) : ONEREG("x", ">", 2, 4), cap: k ? "y < 1: the region below y = 1" : "x > 2: the region to the right of x = 2" }; },
  boundary: () => ({ spec: ONEREG("y", "≤", 2, 4), cap: "y ≤ 2: the boundary is the line y = 2" }),
  inequality: (t) => { const k = Math.floor(t / 1.2) % 3, I = [["x", "≥", -1], ["y", ">", 1], ["x", "<", 2]][k]; return { spec: ONEREG(...I, 4), cap: INQ4(...I) }; },
  "dashed line": () => ({ spec: ONEREG("x", ">", 2, 4), cap: "x > 2: dashed, the line is not included" }),
  "solid line": () => ({ spec: ONEREG("x", "≥", 2, 4), cap: "x ≥ 2: solid, the line is included" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  one: (t) => { const k = Math.floor(t / 1.2) % 3, I = [["x", ">", 2], ["x", "≥", 2], ["y", "≤", -1]][k]; return { spec: ONEREG(...I, 4), step: INQ4(...I), cap: ["dashed: the line is out", "solid: the line is in", "below a solid line"][k] }; },
  two: (t) => { const k = Math.floor(t / 1.2) % 3, O = [{ xa: 1, sxa: true }, { yb: 2 }, { xa: 1, sxa: true, yb: 2 }][k]; return { spec: REG4(O, 4), step: ["x ≥ 1", "y < 2", "x ≥ 1 and y < 2"][k], cap: ["the first region", "the second region", "both: the overlap"][k] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    const S = ["<", "≤", ">", "≥"], V = () => (R() < 0.5 ? "x" : "y"), up = (s) => s === ">" || s === "≥";
    const words = (v, s, k) => { const side = v === "x" ? (up(s) ? "to the right of" : "to the left of") : up(s) ? "above" : "below"; return SOLID4(s) ? `on or ${side} the line ${v} = ${NEG4(k)}` : `${side} the dashed line ${v} = ${NEG4(k)}`; };
    const ptIn = (p, c) => IN4(p, c);
    const G = {
      // part 1: one inequality
      "0-green-0": () => { const v = V(), s = pick(S), k = int(-4, 4); return { q: "Write the inequality for the shaded region.", a: INQ4(v, s, k), parts: ONEP(v, s, k), graph: ONEREG(v, s, k) }; },
      "0-green-1": () => { const v = V(), s = pick(S), k = int(-6, 6); return { q: `Is the boundary of ${INQ4(v, s, k)} solid or dashed?`, a: SOLID4(s) ? "solid" : "dashed", parts: [CH4(["solid", "dashed"], SOLID4(s) ? 0 : 1, "Boundary")] }; },
      "0-green-2": () => { const v = V(), s = pick(S), k = int(-5, 5), p = [int(-6, 6), int(-6, 6)], c = [[v, s, k]]; if ((v === "x" ? p[0] : p[1]) === k) return null; const yes = ptIn(p, c); return { q: `Is ${XY4(...p)} in the region ${INQ4(v, s, k)}?`, a: yes ? "Yes" : "No", parts: [YN4(yes)] }; },
      "0-green-3": () => { const v = V(), s = pick(S), k = int(-5, 5), o = int(-6, 6), p = v === "x" ? [k, o] : [o, k], yes = SOLID4(s); return { q: `Is ${XY4(...p)} in the region ${INQ4(v, s, k)}?`, a: yes ? "Yes: it is on the solid line" : "No: it is on the dashed line", parts: [YN4(yes)] }; },
      "0-green-4": () => { const v = V(), s = pick(S), k = int(-5, 5), opts = ["left", "right", "above", "below"], ans = v === "x" ? (up(s) ? 1 : 0) : up(s) ? 2 : 3; return { q: `Is the region ${INQ4(v, s, k)} to the left of, to the right of, above or below the line ${v} = ${NEG4(k)}?`, a: opts[ans], parts: [CH4(opts, ans, "Side")] }; },
      "0-yellow-0": () => { const v = V(), s = pick(S), k = nz(-6, 6); return { q: `Write the inequality for the region ${words(v, s, k)}.`, a: INQ4(v, s, k), parts: ONEP(v, s, k) }; },
      "0-yellow-1": () => { const v = V(), s = pick(S), k = int(-4, 4); return { q: "Write the inequality for the shaded region.", a: INQ4(v, s, k), parts: ONEP(v, s, k), graph: ONEREG(v, s, k) }; },
      "0-yellow-2": () => { const v = V(), s = pick(S), k = int(-4, 4), c = [[v, s, k]], P = []; for (let i = 0; i < 4; i++) { const w = i === 0 ? k : int(-6, 6), o = int(-6, 6); P.push(v === "x" ? [w, o] : [o, w]); }
        const Q = P.sort(() => R() - 0.5), txt = Q.map((p) => XY4(...p)); if (new Set(txt).size < 4) return null; const n = Q.filter((p) => ptIn(p, c)).length;
        return { q: `How many of ${txt.slice(0, 3).join(", ")} and ${txt[3]} are in the region ${INQ4(v, s, k)}?`, a: String(n), parts: [N4(n, "How many")] }; },
      "0-yellow-3": () => { const v = V(), s = pick(S), k = int(-3, 3), c = [[v, s, k]], o = () => int(-5, 5), at = (w) => (v === "x" ? [w, o()] : [o(), w]);
        const good = at(up(s) ? k + int(1, 3) : k - int(1, 3)), edge = at(k), bad1 = at(up(s) ? k - int(1, 3) : k + int(1, 3)), bad2 = at(up(s) ? k - int(1, 3) : k + int(1, 3));
        const P = SOLID4(s) ? [good, bad1, bad2, at(up(s) ? k - 4 : k + 4)] : [good, edge, bad1, bad2], txt = P.map((p) => XY4(...p)); if (new Set(txt).size < 4) return null;
        const ord = [0, 1, 2, 3].sort(() => R() - 0.5), O = ord.map((i) => txt[i]); return { q: `Which point is in the region ${INQ4(v, s, k)}: ${O.slice(0, 3).join(", ")} or ${O[3]}?`, a: txt[0], parts: [CH4(O, ord.indexOf(0), "Point")] }; },
      "0-yellow-4": () => { const lo = int(-5, 3), ins = lo + int(1, 4), A = []; for (let a = lo; a < ins; a++) A.push(a); /* x > a holds at ins but not at lo: lo ≤ a < ins */ const v = A[Math.floor(A.length / 2)];
        return { q: `The region x > a contains ${XY4(ins, 0)} but not ${XY4(lo, 0)}. Give a whole-number value of a.`, a: A.length === 1 ? NEG4(A[0]) : A.map(NEG4).join(", ").replace(/, ([^,]*)$/, " or $1"), parts: [N4(v, "a", { alt: A.filter((x) => x !== v) })] }; },
      "0-red-0": () => { const a = int(-4, 3), b = a + int(2, 6), s = pick(["<", "≤"]); const K = []; for (let k = -20; k <= 20; k++) if (ptIn([1, a], [["y", s, k]]) && !ptIn([1, b], [["y", s, k]])) K.push(k);
        return { q: `The region y ${s} k contains ${XY4(1, a)} but not ${XY4(1, b)}. How many whole-number values could k be?`, a: `${K.length}: ${K.map(NEG4).join(", ")}`, parts: [N4(K.length, "How many")] }; },
      "0-red-1": () => { const c = pick([["x", "<", "to the left of the y-axis, not including the axis"], ["x", "≤", "on or to the left of the y-axis"], ["x", ">", "to the right of the y-axis, not including the axis"], ["x", "≥", "on or to the right of the y-axis"], ["y", "<", "below the x-axis, not including the axis"], ["y", "≤", "on or below the x-axis"], ["y", ">", "above the x-axis, not including the axis"], ["y", "≥", "on or above the x-axis"]]);
        return { q: `Write the inequality for the region ${c[2]}.`, a: INQ4(c[0], c[1], 0), parts: ONEP(c[0], c[1], 0) }; },
      "0-red-2": () => { const k = int(2, 4), m = int(-9, 12), n = int(-5, 5), s = pick(["≤", "<"]); let best = null; for (let a = -30; a <= 30; a++) if (OPS4[s](k * a, m)) best = a;
        return { q: `(${k}a, ${NEG4(n)}) is in the region x ${s} ${NEG4(m)}, and a is a whole number. What is the largest value a can take?`, a: NEG4(best), parts: [N4(best, "a")] }; },
      "0-red-3": () => { const v = V(), s = pick(S), k = int(-4, 4), d = int(1, 5), mv = v === "x" ? pick([["right", d], ["left", -d]]) : pick([["up", d], ["down", -d]]); return { q: `The region ${INQ4(v, s, k)} has its boundary moved ${d} ${mv[0]}. Write the new inequality.`, a: INQ4(v, s, k + mv[1]), parts: ONEP(v, s, k + mv[1]) }; },
      "0-red-4": () => { const k = int(2, 3), b = int(-5, 5), m = int(-6, 8), s = pick([">", "≥"]); let best = null; for (let a = 30; a >= -30; a--) if (OPS4[s](k * a + b, m)) best = a;
        return { q: `(${k}a ${b < 0 ? "−" : "+"} ${Math.abs(b)}, 1) is in the region x ${s} ${NEG4(m)}, and a is a whole number. What is the smallest value a can take?`, a: NEG4(best), parts: [N4(best, "a")] }; },
      // part 2: two inequalities
      "1-green-0": () => { const a = int(-3, 3), b = int(-3, 3), sa = pick(S), sb = pick(S), p = [int(-5, 5), int(-5, 5)]; if (p[0] === a || p[1] === b) return null; const yes = ptIn(p, [["x", sa, a], ["y", sb, b]]);
        return { q: `Is ${XY4(...p)} in the region ${INQ4("x", sa, a)} and ${INQ4("y", sb, b)}?`, a: yes ? "Yes" : "No", parts: [YN4(yes)] }; },
      "1-green-1": () => { const a = int(-3, 3), b = int(-3, 3), sa = pick(S), sb = pick(S), onX = R() < 0.5, c = [["x", sa, a], ["y", sb, b]];
        const p = onX ? [a, up(sb) ? b + int(1, 3) : b - int(1, 3)] : [up(sa) ? a + int(1, 3) : a - int(1, 3), b], yes = ptIn(p, c);
        return { q: `Is ${XY4(...p)} in the region ${INQ4("x", sa, a)} and ${INQ4("y", sb, b)}?`, a: yes ? "Yes: it is on a solid edge" : "No: it is on a dashed edge", parts: [YN4(yes)] }; },
      "1-green-2": () => { const v = V(), a = int(-6, 2), b = a + int(2, 7), sa = pick(["<", "≤"]), sb = pick(["<", "≤"]), d = (s) => (SOLID4(s) ? "solid" : "dashed");
        const desc = sa === sb ? `the ${d(sa)} lines ${v} = ${NEG4(a)} and ${v} = ${NEG4(b)}` : `the ${d(sa)} line ${v} = ${NEG4(a)} and the ${d(sb)} line ${v} = ${NEG4(b)}`;
        return { q: `Write the inequality for the strip between ${desc}.`, a: STR4(v, sa, a, sb, b), parts: STRIPP(v, sa, a, sb, b) }; },
      "1-green-3": () => { const v = V(), a = int(-4, 1), b = a + int(2, 5), sa = pick(["<", "≤"]), sb = pick(["<", "≤"]), c = [[v, FLIP4[sa], a], [v, sb, b]], o = () => int(-5, 5), at = (w) => (v === "x" ? [w, o()] : [o(), w]);
        const inside = at(int(a + 1, b - 1)), P = [inside, at(SOLID4(sa) ? a - 1 : a), at(SOLID4(sb) ? b + 1 : b), at(pick([a - 2, b + 2]))], txt = P.map((p) => XY4(...p)); if (new Set(txt).size < 4 || P.slice(1).some((p) => ptIn(p, c))) return null;
        const ord = [0, 1, 2, 3].sort(() => R() - 0.5), O = ord.map((i) => txt[i]); return { q: `Which point is in the strip ${STR4(v, sa, a, sb, b)}: ${O.slice(0, 3).join(", ")} or ${O[3]}?`, a: txt[0], parts: [CH4(O, ord.indexOf(0), "Point")] }; },
      "1-green-4": () => { const v = V(), a = int(-5, 1), b = a + int(2, 5), sa = pick(["<", "≤"]), sb = pick(["<", "≤"]); return { q: "Write the inequality for the shaded strip.", a: STR4(v, sa, a, sb, b), parts: STRIPP(v, sa, a, sb, b), graph: STRIPREG(v, sa, a, sb, b) }; },
      "1-yellow-0": () => { const x1 = int(-4, 1), x2 = x1 + int(2, 5), y1 = int(-4, 1), y2 = y1 + int(2, 5), s = [pick(["<", "≤"]), pick(["<", "≤"]), pick(["<", "≤"]), pick(["<", "≤"])], c = [["x", FLIP4[s[0]], x1], ["x", s[1], x2], ["y", FLIP4[s[2]], y1], ["y", s[3], y2]];
        const P = []; for (let i = 0; i < 4; i++) P.push(i === 0 ? [pick([x1, x2]), int(y1, y2)] : [int(x1 - 1, x2 + 1), int(y1 - 1, y2 + 1)]); const Q = P.sort(() => R() - 0.5), txt = Q.map((p) => XY4(...p)); if (new Set(txt).size < 4) return null;
        const n = Q.filter((p) => ptIn(p, c)).length; return { q: `How many of ${txt.slice(0, 3).join(", ")} and ${txt[3]} are in the region ${STR4("x", s[0], x1, s[1], x2)} and ${STR4("y", s[2], y1, s[3], y2)}?`, a: String(n), parts: [N4(n, "How many")] }; },
      "1-yellow-1": () => { const a = int(-4, 4), b = int(-4, 4), sa = pick(S), sb = pick(S), p = [a + nz(-2, 2), b + int(-2, 2)], yes = ptIn(p, [["x", sa, a], ["y", sb, b]]); return { q: `Is ${XY4(...p)} in the region ${INQ4("x", sa, a)} and ${INQ4("y", sb, b)}?`, a: yes ? "Yes" : "No", parts: [YN4(yes)] }; },
      "1-yellow-2": () => { const v = V(), a = int(-6, 1), b = a + int(2, 6), sa = pick(["<", "≤"]), sb = pick(["<", "≤"]), d = int(1, 4), right = R() < 0.5, side = v === "x" ? (right ? "right" : "left") : right ? "top" : "bottom", na = right ? a : a - d, nb = right ? b + d : b;
        return { q: `The strip ${STR4(v, sa, a, sb, b)} has its ${side} boundary moved ${d} ${v === "x" ? (right ? "to the right" : "to the left") : right ? "up" : "down"}. Write the new inequality.`, a: STR4(v, sa, na, sb, nb), parts: STRIPP(v, sa, na, sb, nb) }; },
      "1-yellow-3": () => { const x1 = int(-5, 2), w = int(2, 7), y1 = int(-5, 2), h = int(2, 6); return { q: `Find the area of the region ${STR4("x", "≤", x1, "≤", x1 + w)} and ${STR4("y", "≤", y1, "≤", y1 + h)}.`, a: String(w * h), parts: [N4(w * h, "Area")] }; },
      "1-yellow-4": () => { const a = int(-5, 1), b = a + int(2, 5), sa = pick(["<", "≤"]), sb = pick(["<", "≤"]); return { q: "Write the inequality for the shaded strip.", a: STR4("y", sa, a, sb, b), parts: STRIPP("y", sa, a, sb, b), graph: STRIPREG("y", sa, a, sb, b) }; },
      "1-red-0": () => { const x1 = int(-3, 1), x2 = x1 + int(2, 5), y1 = int(-3, 1), y2 = y1 + int(2, 4), s = [pick(["<", "≤"]), pick(["<", "≤"]), pick(["<", "≤"]), pick(["<", "≤"])], c = [["x", FLIP4[s[0]], x1], ["x", s[1], x2], ["y", FLIP4[s[2]], y1], ["y", s[3], y2]];
        let n = 0; for (let x = -10; x <= 10; x++) for (let y = -10; y <= 10; y++) if (ptIn([x, y], c)) n++; if (!n) return null;
        return { q: `How many points with whole-number coordinates are in the region ${STR4("x", s[0], x1, s[1], x2)} and ${STR4("y", s[2], y1, s[3], y2)}?`, a: String(n), parts: [N4(n, "How many")] }; },
      "1-red-1": () => { const x1 = int(-4, 2), s = int(2, 6), y1 = int(-4, 2); return { q: `The region ${STR4("x", "≤", x1, "≤", x1 + s)} and ${NEG4(y1)} ≤ y ≤ k is a square. Find k.`, a: NEG4(y1 + s), parts: [N4(y1 + s, "k")] }; },
      "1-red-2": () => { const m = int(2, 6), ins = int(-2, 1), out = ins - int(2, 3), A = []; for (let a = out; a < ins; a++) A.push(a); const v = A[A.length - 1];
        return { q: `The region a < x < ${m} contains ${XY4(ins, 0)} but not ${XY4(out, 0)}. Give a whole-number value of a.`, a: A.map(NEG4).join(", ").replace(/, ([^,]*)$/, " or $1"), parts: [N4(v, "a", { alt: A.filter((x) => x !== v) })] }; },
      "1-red-3": () => { const x1 = int(-5, 1), x2 = x1 + int(2, 6), y1 = int(-5, 1), y2 = y1 + int(2, 6), inc = R() < 0.5, s = inc ? "≤" : "<";
        return { q: `Write two inequalities for the rectangle with corners ${XY4(x1, y1)} and ${XY4(x2, y2)}, ${inc ? "including" : "not including"} its edges.`, a: `${STR4("x", s, x1, s, x2)} and ${STR4("y", s, y1, s, y2)}`, parts: [...STRIPP("x", s, x1, s, x2), ...STRIPP("y", s, y1, s, y2)] }; },
      "1-red-4": () => { const x1 = int(-5, 1), w = int(2, 6), y1 = int(-4, 1), h = int(2, 5), d = int(1, 4), taller = R() < 0.5, A = taller ? w * (h + d) : (w + d) * h;
        return { q: `The region ${STR4("x", "≤", x1, "≤", x1 + w)} and ${STR4("y", "≤", y1, "≤", y1 + h)} is made ${d} units ${taller ? "taller" : "wider"}. Find its new area.`, a: String(A), parts: [N4(A, "Area")] }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 2, t: "Find the boundary line, decide solid (≤, ≥) or dashed (<, >), then see which side is shaded.", look: [/shaded/] }, "0-green-1": { how: 0, t: "≤ and ≥ include the line: solid. < and > don't: dashed.", look: [/boundary/] },
    "0-green-2": { how: 0, t: "Put the point's coordinate into the inequality: is it true?", look: [/region/] }, "0-green-3": { how: 0, t: "The point is on the boundary. Does the symbol include the line?", look: [/region/] },
    "0-green-4": { how: 0, t: "> and ≥ mean bigger: right for x, above for y.", look: [/region/] },
    "0-yellow-0": { how: 2, t: "Which variable? Which side? Solid or dashed?", look: [/region/] }, "0-yellow-1": { how: 2, t: "Find the boundary, decide solid or dashed, then which side is shaded.", look: [/shaded/] },
    "0-yellow-2": { how: 0, t: "Test each point in the inequality.", look: [/How many/] }, "0-yellow-3": { how: 0, t: "Test each point; a point on a dashed line is not in the region.", look: [/Which point/] },
    "0-yellow-4": { how: 0, t: "The first point must give x > a; the second must not.", look: [/contains/] },
    "0-red-0": { how: 0, t: "Write down what each point tells you about k, then count the whole numbers that fit both.", look: [/contains/] }, "0-red-1": { how: 2, t: "The y-axis is x = 0; the x-axis is y = 0. Not including the axis: < or >.", look: [/axis/] },
    "0-red-2": { how: 0, t: "Try values of a: the x-coordinate must fit the inequality.", look: [/largest/] }, "0-red-3": { how: 0, t: "Move the number; the symbol stays.", look: [/moved/] },
    "0-red-4": { how: 0, t: "Try values of a: the x-coordinate must fit the inequality.", look: [/smallest/] },
    "1-green-0": { how: 2, t: "Check the x inequality, then the y inequality. Both must be true.", look: [/region/] }, "1-green-1": { how: 2, t: "The point is on an edge: is that edge solid or dashed?", look: [/region/] },
    "1-green-2": { how: 0, t: "Solid lines use ≤, dashed lines use <. The variable is the one the lines are about.", look: [/strip/] }, "1-green-3": { how: 2, t: "Test each point in both parts of the strip.", look: [/strip/] },
    "1-green-4": { how: 0, t: "Read the two boundaries and whether each is solid or dashed.", look: [/strip/] },
    "1-yellow-0": { how: 2, t: "Test each point in all the inequalities.", look: [/How many/] }, "1-yellow-1": { how: 2, t: "Both inequalities must be true.", look: [/region/] },
    "1-yellow-2": { how: 0, t: "Only one end of the strip changes.", look: [/moved/] }, "1-yellow-3": { how: 2, t: "Width from the x limits, height from the y limits.", look: [/area/] },
    "1-yellow-4": { how: 0, t: "Horizontal lines: the inequality is about y.", look: [/strip/] },
    "1-red-0": { how: 2, t: "List the whole numbers allowed for x, then for y, and multiply.", look: [/How many/] }, "1-red-1": { how: 2, t: "A square: the height equals the width.", look: [/square/] },
    "1-red-2": { how: 0, t: "a must be less than the first x but not less than the second.", look: [/contains/] }, "1-red-3": { how: 0, t: "x from one corner to the other, then y. Including edges: ≤.", look: [/rectangle/] },
    "1-red-4": { how: 2, t: "Find the new width and height, then multiply.", look: [/area/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Coordinate grid inequalities", intro: "A new question every time. Pick your level.", visLabel: "Show the region",
  note: "Easy: the area of a region. Medium: how many points in a strip row. Hard: whole-number points in a region.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    if (level === "easy") { const x1 = int(-5, 1), w = int(2, 7), y1 = int(-5, 1), h = int(2, 6); return { q: `What is the area of the region ${STR4("x", "≤", x1, "≤", x1 + w)} and ${STR4("y", "≤", y1, "≤", y1 + h)}?`, ans: w * h, work: `Width ${w}, height ${h}: ${w * h}.`, spec: REG4({ xa: x1, sxa: true, xb: x1 + w, sxb: true, ya: y1, sya: true, yb: y1 + h, syb: true }, 8) }; }
    if (level === "medium") { const a = int(-5, 1), b = a + int(2, 6), sa = pick(["<", "≤"]), sb = pick(["<", "≤"]); let n = 0; for (let x = -20; x <= 20; x++) if (OPS4[FLIP4[sa]](x, a) && OPS4[sb](x, b)) n++;
      return { q: `How many whole numbers x satisfy ${STR4("x", sa, a, sb, b)}?`, ans: n, work: `From ${SOLID4(sa) ? NEG4(a) : NEG4(a + 1)} to ${SOLID4(sb) ? NEG4(b) : NEG4(b - 1)}: ${n}.`, spec: STRIPREG("x", sa, a, sb, b, 8) }; }
    const x1 = int(-3, 1), x2 = x1 + int(2, 5), y1 = int(-3, 1), y2 = y1 + int(2, 4), s = [pick(["<", "≤"]), pick(["<", "≤"]), pick(["<", "≤"]), pick(["<", "≤"])], c = [["x", FLIP4[s[0]], x1], ["x", s[1], x2], ["y", FLIP4[s[2]], y1], ["y", s[3], y2]];
    let n = 0; for (let x = -10; x <= 10; x++) for (let y = -10; y <= 10; y++) if (IN4([x, y], c)) n++;
    return { q: `How many points with whole-number coordinates are in the region ${STR4("x", s[0], x1, s[1], x2)} and ${STR4("y", s[2], y1, s[3], y2)}?`, ans: n, work: `Count the whole numbers allowed for x and for y, then multiply: ${n}.`, spec: REG4({ xa: x1, sxa: SOLID4(s[0]), xb: x2, sxb: SOLID4(s[1]), ya: y1, sya: SOLID4(s[2]), yb: y2, syb: SOLID4(s[3]) }, 8) };
  },
});

const GRAPHQ = { "0-green": 0 };
const PRACTICE_VIS = { title: "practice grid", sub: "Bronze 3 uses this grid.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }] };

// ---------- Build it up: is a point in a region? ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1)), S = ["<", "≤", ">", "≥"]; const a = i(-3, 3), b = i(-3, 3), sa = S[i(0, 3)], sb = S[i(0, 3)], p = [a + i(-2, 2), b + i(-2, 2)]; return { a, b, sa, sb, p, ox: OPS4[sa](p[0], a), oy: OPS4[sb](p[1], b) }; };
  const s1 = (M) => ({ kind: "pick", label: `Is ${NEG4(M.p[0])} ${M.sa} ${NEG4(M.a)}?`, options: [{ t: "True", v: "t" }, { t: "False", v: "f" }], ans: M.ox ? "t" : "f", why: () => (M.ox ? "true" : "false"), hint: "compare the x-coordinate with the number" });
  const s2 = (M) => ({ kind: "pick", label: `Is ${NEG4(M.p[1])} ${M.sb} ${NEG4(M.b)}?`, options: [{ t: "True", v: "t" }, { t: "False", v: "f" }], ans: M.oy ? "t" : "f", why: () => (M.oy ? "true" : "false"), hint: "compare the y-coordinate with the number" });
  const s3 = (M) => ({ kind: "pick", label: "So the point is", options: [{ t: "in the region", v: "i" }, { t: "not in the region", v: "o" }], ans: M.ox && M.oy ? "i" : "o", why: () => (M.ox && M.oy ? "both are true" : "at least one is false"), hint: "both must be true" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); const up = (s) => s === ">" || s === "≥"; return { q: `Is ${XY4(...M.p)} in the region ${INQ4("x", M.sa, M.a)} and ${INQ4("y", M.sb, M.b)}?`, spec: REG4({ ...(up(M.sa) ? { xa: M.a, sxa: SOLID4(M.sa) } : { xb: M.a, sxb: SOLID4(M.sa) }), ...(up(M.sb) ? { ya: M.b, sya: SOLID4(M.sb) } : { yb: M.b, syb: SOLID4(M.sb) }), pts: [{ x: M.p[0], y: M.p[1], color: "accent1" }] }), steps: steps(M) }; } });
  return { 1: { title: "is a point in the region?", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Check x", "New: test the x inequality", (M) => [s1(M)]), card("Check y", "New: test the y inequality", (M) => [s1(M), s2(M)]), card("Decide", "New: both must be true", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
