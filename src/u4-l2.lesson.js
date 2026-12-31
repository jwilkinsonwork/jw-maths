// U4-L2 Coordinate grid geometry: lesson-specific interactive code (equations of horizontal and vertical lines; lines, points and shapes)
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NEG4 = (v) => (v < 0 ? "−" + Math.abs(v) : String(v));
const XY4 = (x, y) => `(${NEG4(x)}, ${NEG4(y)})`;
const G4 = (pts = [], o = {}) => ({ xr: o.xr || [-6, 6, 1], yr: o.yr || [-6, 6, 1], pts, ...(o.lines ? { lines: o.lines } : {}), ...(o.polys ? { polys: o.polys } : {}) });
const VL = (k, o = {}) => ({ vx: k, color: "accent3", ...o }), HL = (k, o = {}) => ({ m: 0, c: k, color: "accent2", ...o });
const EQ4 = (s) => s.replace(/-/g, "−");
const EQP = (v, label = "Equation") => ({ t: "eq", v, label }); // typed like x = 3
const PT4 = (x, y, label = "Point") => ({ t: "coords", rule: `x = ${x}`, both: `y = ${y}`, label, ph: "(x, y)" });
const RULE4 = (rule, min, label, exclude) => ({ t: "coords", rule, min, label, ...(exclude ? { exclude } : {}) });
const N4 = (v, label) => ({ t: "num", v, label });
const CH4 = (opts, v, label) => ({ t: "choice", opts, v, label });
const YN4 = (v, label) => ({ t: "yn", v, label });
const REC4 = (x1, x2, y1, y2) => ({ pts: [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], color: "accent4", fill: 0.25 });

// ---------- explorer: the line namer ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const PX = 440;
  // a task: what's on the grid, the options (first is right), and why each wrong one is wrong
  const ptsTask = (vert, k, others, extra) => { const P = others.map((o) => (vert ? [k, o] : [o, k]));
    const right = vert ? `x = ${NEG4(k)}` : `y = ${NEG4(k)}`, swap = vert ? `y = ${NEG4(k)}` : `x = ${NEG4(k)}`, o1 = vert ? `x = ${NEG4(others[0])}` : `y = ${NEG4(others[0])}`, o2 = vert ? `y = ${NEG4(others[2])}` : `x = ${NEG4(others[2])}`;
    return { kind: "pts", vert, k, P, opts: [right, swap, o1, o2], why: [null, `The ${vert ? "y" : "x"}-coordinates change. It's the ${vert ? "x" : "y"}-coordinate that stays ${NEG4(k)}, so the line is ${right}.`, `Not every point has ${vert ? "x" : "y"}-coordinate ${NEG4(others[0])}. Which coordinate is the same in all three?`, `Look at which coordinate stays the same: ${vert ? "x" : "y"} is ${NEG4(k)} every time.`], ...extra }; };
  const lineTask = (vert, k, extra) => ({ kind: "line", vert, k, opts: [vert ? `x = ${NEG4(k)}` : `y = ${NEG4(k)}`, vert ? `y = ${NEG4(k)}` : `x = ${NEG4(k)}`, vert ? `x = ${NEG4(-k)}` : `y = ${NEG4(-k)}`, vert ? `y = ${NEG4(-k)}` : `x = ${NEG4(-k)}`],
    why: [null, `It's ${vert ? "vertical" : "horizontal"}: every point on it has ${vert ? "x" : "y"}-coordinate ${NEG4(k)}, like ${vert ? XY4(k, 0) : XY4(0, k)}.`, `Check the sign: it crosses the ${vert ? "x" : "y"}-axis at ${NEG4(k)}.`, `Two things to fix: it's ${vert ? "vertical" : "horizontal"}, and it crosses the axis at ${NEG4(k)}.`], ...extra });
  const crossTask = (a, b, extra) => ({ kind: "cross", a, b, opts: [XY4(a, b), XY4(b, a), XY4(a, -b), XY4(-a, b)],
    why: [null, `x comes first: the vertical line x = ${NEG4(a)} gives x, and y = ${NEG4(b)} gives y.`, `Check the sign of y: the horizontal line is y = ${NEG4(b)}.`, `Check the sign of x: the vertical line is x = ${NEG4(a)}.`], ...extra });
  const STEPS = [
    ptsTask(true, 3, [-4, 0, 5], { t: "Points with something in common", win: "The x-coordinate is always 3: they are on the vertical line x = 3." }),
    ptsTask(false, 2, [-5, 0, 4], { t: "Points side by side", win: "The y-coordinate is always 2: they are on the horizontal line y = 2." }),
    lineTask(false, -1, { t: "Name the line", win: "Every point on it has y-coordinate −1, like (0, −1) and (4, −1)." }),
    crossTask(2, -3, { t: "Where lines cross", win: "The crossing point is on both lines: x = 2 and y = −3, so (2, −3)." }),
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
  function spec() {
    if (T.kind === "pts") return G4(T.P.map(([x, y]) => ({ x, y, color: "accent1", label: XY4(x, y), left: x > 2 })), done ? { lines: [T.vert ? VL(T.k, { dash: true }) : HL(T.k, { dash: true })] } : {});
    if (T.kind === "line") return G4([], { lines: [T.vert ? VL(T.k) : HL(T.k)] });
    return G4(done ? [{ x: T.a, y: T.b, color: "accent1", label: XY4(T.a, T.b), left: T.a > 2 }] : [], { lines: [VL(T.a, { label: `x = ${NEG4(T.a)}`, lx: T.a + 0.25, ly: 5.2 }), HL(T.b, { label: `y = ${NEG4(T.b)}`, lx: -5.8, ly: T.b + 0.45 })] });
  }
  function render() {
    q("[data-g]").innerHTML = graph(spec(), PX);
    q("[data-task]").innerHTML = T.kind === "pts" ? "Which line are these points on?" : T.kind === "line" ? "What is the equation of this line?" : tex(`Where do x = ${NEG4(T.a)} and y = ${NEG4(T.b)} cross?`);
    q("[data-opts]").innerHTML = order.map((i) => `<button type="button" data-o="${i}" style="font-size:20px;padding:8px 10px${tried.has(i) ? ";opacity:.45" : ""}${done && i === 0 ? ";background:#D6F5EC;border-color:#0F6E5C" : ""}"${done || tried.has(i) ? " disabled" : ""}>${tex(EQ4(T.opts[i]))}</button>`).join("");
    q("[data-opts]").querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => { pickOpt(+b.dataset.o); render(); }));
    q("[data-fb]").innerHTML = fb;
    q("[data-dots]").innerHTML = STEPS.map((s0, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q('[data-b2="next"]').style.display = freeMode ? "none" : ""; q('[data-b2="next"]').disabled = !done; q('[data-b2="free"]').style.display = freeMode ? "none" : "";
    q('[data-b2="new"]').style.display = freeMode ? "" : "none"; q('[data-b2="guide"]').style.display = freeMode ? "" : "none"; }
  function pickOpt(i) {
    if (done || tried.has(i)) return;
    if (i === 0) { done = true; fb = `✓ ${tex(`Right: ${EQ4(T.opts[0])}.`)}${freeMode ? "" : `<br><b>${tex(STEPS[step].win)}</b>`}`; }
    else { tried.add(i); fb = `✗ ${tex(T.why[i])}`; }
  }
  const rnd = () => { const R = Math.random, i = (a, b) => a + Math.floor(R() * (b - a + 1)), nz = (a, b) => { let v; do v = i(a, b); while (v === 0); return v; }, kind = i(0, 3);
    if (kind === 0 || kind === 1) { const k = nz(-5, 5), s = new Set(); while (s.size < 3) { const v = i(-5, 5); if (v !== k && v !== -k) s.add(v); } return ptsTask(kind === 0, k, [...s], {}); }
    if (kind === 2) return lineTask(R() < 0.5, nz(-5, 5), {});
    let a, b; do { a = nz(-5, 5); b = nz(-5, 5); } while (Math.abs(a) === Math.abs(b)); return crossTask(a, b, {}); };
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
  horizontal: (t) => { const k = [2, -1, 3][Math.floor(t / 1.2) % 3]; return { spec: G4([], { xr: [-4, 4, 1], yr: [-4, 4, 1], lines: [HL(k, { width: 4 })] }), cap: `y = ${NEG4(k)}: horizontal` }; },
  vertical: (t) => { const k = [3, -2, 1][Math.floor(t / 1.2) % 3]; return { spec: G4([], { xr: [-4, 4, 1], yr: [-4, 4, 1], lines: [VL(k, { width: 4 })] }), cap: `x = ${NEG4(k)}: vertical` }; },
  "equation of a line": (t) => { const k = Math.floor(t / 0.9) % 4, P = [[3, -2], [3, 0], [3, 3]].slice(0, Math.min(k, 3)); return { spec: G4(P.map(([x, y]) => ({ x, y, color: "accent1" })), { xr: [-4, 4, 1], yr: [-4, 4, 1], lines: [VL(3)] }), cap: k ? `x = 3: ${XY4(...P[P.length - 1])} fits` : "x = 3" }; },
  intersection: () => ({ spec: G4([{ x: 2, y: -3, color: "accent1", label: "(2, −3)" }], { xr: [-4, 4, 1], yr: [-4, 4, 1], lines: [VL(2), HL(-3)] }), cap: "x = 2 and y = −3 cross at (2, −3)" }),
  parallel: (t) => { const k = Math.floor(t / 1.2) % 2; return { spec: G4([], { xr: [-4, 4, 1], yr: [-4, 4, 1], lines: k ? [VL(-2), VL(3)] : [HL(1), HL(-3)] }), cap: k ? "x = −2 and x = 3: parallel" : "y = 1 and y = −3: parallel" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  hv: (t) => { const k = Math.floor(t / 1.2) % 3; return { spec: G4([], { xr: [-4, 4, 1], yr: [-4, 4, 1], lines: [[VL(3)], [HL(-2)], [VL(3), HL(-2)]][k] }), step: ["x = 3", "y = −2", "x = 3, y = −2"][k], cap: ["vertical", "horizontal", "they cross at (3, −2)"][k] }; },
  meet: (t) => { const k = Math.floor(t / 1.1) % 3; return { spec: G4([], { xr: [-4, 4, 1], yr: [-4, 4, 1], lines: [VL(-1, { dash: true }), VL(3, { dash: true }), HL(1, { dash: true }), HL(-2, { dash: true })], polys: k === 2 ? [REC4(-1, 3, -2, 1)] : [] }), step: "x = −1, x = 3, y = −2, y = 1", cap: ["four lines", "they cross at four points", "a rectangle 4 by 3"][k] }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    const L0 = () => pick(["A", "B", "C", "P", "Q"]);
    const named = (vert) => { const k = nz(-5, 5), n = L0(); return { q: `Write the equation of line ${n}.`, a: `${vert ? "x" : "y"} = ${NEG4(k)}`, parts: [EQP(`${vert ? "x" : "y"} = ${k}`)], graph: G4([], { xr: [-6, 6, 1], yr: [-6, 6, 1], lines: [vert ? VL(k, { label: n, lx: k + 0.3, ly: 5.2 }) : HL(k, { label: n, lx: -5.7, ly: k + 0.45 })] }) }; };
    const G = {
      // part 1: equations of horizontal and vertical lines
      "0-green-0": () => named(true),
      "0-green-1": () => named(false),
      "0-green-2": () => { const a = nz(-8, 8), b = int(-8, 8); return { q: `Write the equation of the vertical line through ${XY4(a, b)}.`, a: `x = ${NEG4(a)}`, parts: [EQP(`x = ${a}`)] }; },
      "0-green-3": () => { const a = int(-8, 8), b = nz(-8, 8); return { q: `Write the equation of the horizontal line through ${XY4(a, b)}.`, a: `y = ${NEG4(b)}`, parts: [EQP(`y = ${b}`)] }; },
      "0-green-4": () => { const vert = R() < 0.5, k = nz(-5, 5), n = L0(); return { q: `Is line ${n} horizontal or vertical? Write its equation.`, a: `${vert ? "vertical" : "horizontal"}: ${vert ? "x" : "y"} = ${NEG4(k)}`, parts: [CH4(["horizontal", "vertical"], vert ? 1 : 0, "Line"), EQP(`${vert ? "x" : "y"} = ${k}`)], graph: G4([], { lines: [vert ? VL(k, { label: n, lx: k + 0.3, ly: 5.2 }) : HL(k, { label: n, lx: -5.7, ly: k + 0.45 })] }) }; },
      "0-yellow-0": () => { const k = nz(-9, 9), a = int(-9, 3), b = a + int(2, 9); return { q: `Write the equation of the line through ${XY4(k, b)} and ${XY4(k, a)}.`, a: `x = ${NEG4(k)}`, parts: [EQP(`x = ${k}`)] }; },
      "0-yellow-1": () => { const k = nz(-9, 9), a = int(-9, 3), b = a + int(2, 9); return { q: `Write the equation of the line through ${XY4(a, k)} and ${XY4(b, k)}.`, a: `y = ${NEG4(k)}`, parts: [EQP(`y = ${k}`)] }; },
      "0-yellow-2": () => { const vert = R() < 0.5, k = nz(-9, 9), a = int(-5, 0), b = int(1, 6); return { q: `Write two points on the line ${vert ? "x" : "y"} = ${NEG4(k)}.`, a: `e.g. ${vert ? XY4(k, a) : XY4(a, k)}, ${vert ? XY4(k, b) : XY4(b, k)}`, parts: [RULE4(`${vert ? "x" : "y"} = ${k}`, 2, "Two points")] }; },
      "0-yellow-3": () => { const vert = R() < 0.5, k = nz(-5, 5), P = []; const n = int(1, 3); for (let i = 0; i < 4; i++) { const on = i < n, o = int(-6, 6); let w = on ? k : int(-6, 6); if (!on && w === k) w = k + pick([1, -1]); P.push(vert ? [w, o] : [o, w]); }
        const S = P.sort(() => R() - 0.5), c = S.filter((p) => (vert ? p[0] : p[1]) === k).length, txt = S.map((p) => XY4(...p)); if (new Set(txt).size < 4) return null;
        return { q: `How many of ${txt.slice(0, 3).join(", ")} and ${txt[3]} are on ${vert ? "x" : "y"} = ${NEG4(k)}?`, a: String(c), parts: [N4(c, "How many")] }; },
      "0-yellow-4": () => { const a = int(-8, 4), b = a + 2 * int(1, 6), vert = R() < 0.5, m = (a + b) / 2, v = vert ? "x" : "y"; return { q: `Write the equation of the line halfway between ${v} = ${NEG4(a)} and ${v} = ${NEG4(b)}.`, a: `${v} = ${NEG4(m)}`, parts: [EQP(`${v} = ${m}`)] }; },
      "0-red-0": () => { const a = int(-9, 3), b = a + int(2, 12), m = (a + b) / 2, v = R() < 0.5 ? "x" : "y"; if (!Number.isInteger(m * 2)) return null; return { q: `Write the equation of the line halfway between ${v} = ${NEG4(b)} and ${v} = ${NEG4(a)}.`, a: `${v} = ${NEG4(m)}`, parts: [EQP(`${v} = ${m}`)] }; },
      "0-red-1": () => { const av = nz(-6, 6), k = int(2, 4), m = -(k - 1) * av, n = nz(-6, 6), vert = R() < 0.5, ex = `${k}a ${m < 0 ? "−" : "+"} ${Math.abs(m)}`; if (m === 0) return null; return { q: vert ? `(${ex}, ${NEG4(n)}) is on the line x = a. Find a.` : `(${NEG4(n)}, ${ex}) is on the line y = a. Find a.`, a: NEG4(av), parts: [N4(av, "a")] }; },
      "0-red-2": () => { const vert = R() < 0.5, k = int(-5, 5), d = int(2, 7), up = R() < 0.5, nk = k + (up ? d : -d), w = vert ? (up ? "to its right" : "to its left") : up ? "above it" : "below it", v = vert ? "x" : "y"; return { q: `Line P is ${v} = ${NEG4(k)}. Line Q is parallel to P and ${d} units ${w}. Write the equation of Q.`, a: `${v} = ${NEG4(nk)}`, parts: [EQP(`${v} = ${nk}`)] }; },
      "0-red-3": () => { const x1 = int(-6, 2), x2 = x1 + 2 * int(1, 5), y1 = int(-6, 2), y2 = y1 + 2 * int(1, 4), vert = R() < 0.5; if (x2 - x1 === y2 - y1) return null; return { q: `A rectangle has vertices ${XY4(x1, y1)}, ${XY4(x2, y1)}, ${XY4(x2, y2)} and ${XY4(x1, y2)}. Write the equation of its ${vert ? "vertical" : "horizontal"} line of symmetry.`, a: vert ? `x = ${NEG4((x1 + x2) / 2)}` : `y = ${NEG4((y1 + y2) / 2)}`, parts: [EQP(vert ? `x = ${(x1 + x2) / 2}` : `y = ${(y1 + y2) / 2}`)] }; },
      "0-red-4": () => { const vert = R() < 0.5, k = nz(-6, 6), a = int(-6, 0), b = a + int(3, 9), v = vert ? "x" : "y", o = vert ? "y" : "x"; return { q: `How many points with whole-number coordinates are on ${v} = ${NEG4(k)} from ${o} = ${NEG4(a)} to ${o} = ${NEG4(b)}, including both ends?`, a: String(b - a + 1), parts: [N4(b - a + 1, "How many")] }; },
      // part 2: lines, points and shapes
      "1-green-0": () => { const a = nz(-7, 7), b = nz(-7, 7); return { q: `Where do x = ${NEG4(a)} and y = ${NEG4(b)} cross?`, a: XY4(a, b), parts: [PT4(a, b)] }; },
      "1-green-1": () => { const a = nz(-7, 7), b = nz(-7, 7); if (a === b) return null; return { q: `Where do y = ${NEG4(b)} and x = ${NEG4(a)} cross?`, a: XY4(a, b), parts: [PT4(a, b)] }; },
      "1-green-2": () => { const k = nz(-7, 7), on = R() < 0.5, p = int(-7, 7), qy = on ? k : pick([p, -k, k + 1, k - 1].filter((v) => v !== k)), sw = !on && R() < 0.5; const P = sw ? [k, p === k ? p + 1 : p] : [p, qy]; const yes = P[1] === k; return { q: `Is ${XY4(...P)} on the line y = ${NEG4(k)}?`, a: yes ? "Yes" : "No", parts: [YN4(yes, "On the line?")] }; },
      "1-green-3": () => { const k = nz(-7, 7), on = R() < 0.5, p = int(-7, 7), sw = !on && R() < 0.5; const P = on ? [k, p] : sw ? [p === k ? p + 1 : p, k] : [pick([-k, k + 1, k - 1]), p]; const yes = P[0] === k; return { q: `Is ${XY4(...P)} on the line x = ${NEG4(k)}?`, a: yes ? "Yes" : "No", parts: [YN4(yes, "On the line?")] }; },
      "1-green-4": () => { const vert = R() < 0.5, k = nz(-5, 5), j = nz(-6, 6), v = vert ? "x" : "y", w = vert ? "y" : "x"; if (j === k) return null; const opts = [`${v} = ${NEG4(j)}`, `${w} = ${NEG4(k)}`, `${w} = ${NEG4(j)}`], ord = [0, 1, 2].sort(() => R() - 0.5), O = ord.map((i) => opts[i]); return { q: `Which line is parallel to ${v} = ${NEG4(k)}: ${O[0]}, ${O[1]} or ${O[2]}?`, a: opts[0], parts: [CH4(O, ord.indexOf(0), "Line")] }; },
      "1-yellow-0": () => { const a = nz(-8, 8), b = nz(-8, 8); return { q: `Write the equations of the vertical and horizontal lines through ${XY4(a, b)}.`, a: `x = ${NEG4(a)} and y = ${NEG4(b)}`, parts: [EQP(`x = ${a}`, "Vertical"), EQP(`y = ${b}`, "Horizontal")] }; },
      "1-yellow-1": () => { const x1 = int(-6, 3), x2 = x1 + int(2, 8), y1 = int(-6, 3), y2 = y1 + int(2, 7); return { q: `The lines x = ${NEG4(x1)}, x = ${NEG4(x2)}, y = ${NEG4(y1)} and y = ${NEG4(y2)} make a ${x2 - x1 === y2 - y1 ? "square" : "rectangle"}. Find its area.`, a: String((x2 - x1) * (y2 - y1)), parts: [N4((x2 - x1) * (y2 - y1), "Area")] }; },
      "1-yellow-2": () => { const x1 = int(-6, 3), x2 = x1 + int(2, 8), y1 = int(-6, 3), y2 = y1 + int(2, 7), p = 2 * (x2 - x1 + y2 - y1); return { q: `The lines x = ${NEG4(x1)}, x = ${NEG4(x2)}, y = ${NEG4(y1)} and y = ${NEG4(y2)} make a ${x2 - x1 === y2 - y1 ? "square" : "rectangle"}. Find its perimeter.`, a: String(p), parts: [N4(p, "Perimeter")] }; },
      "1-yellow-3": () => { const vert = R() < 0.5, k = nz(-6, 6), a = int(-8, 8), b = int(-8, 8); if ((vert ? a : b) === k) return null; const v = vert ? "x" : "y", ans = vert ? a : b; return { q: `Write the equation of the line parallel to ${v} = ${NEG4(k)} through ${XY4(a, b)}.`, a: `${v} = ${NEG4(ans)}`, parts: [EQP(`${v} = ${ans}`)] }; },
      "1-yellow-4": () => { const v = R() < 0.5 ? "x" : "y", a = int(-9, 2), b = a + int(3, 14); return { q: `How far apart are the parallel lines ${v} = ${NEG4(a)} and ${v} = ${NEG4(b)}?`, a: String(b - a), parts: [N4(b - a, "Distance")] }; },
      "1-red-0": () => { const x1 = int(-6, 2), w = int(2, 8), h = int(2, 7), y1 = int(-6, 2), k = y1 + h, A = w * h; return { q: `The lines x = ${NEG4(x1)}, x = ${NEG4(x1 + w)}, y = ${NEG4(y1)} and y = k make a rectangle with area ${A}, and k > ${NEG4(y1)}. Find k.`, a: NEG4(k), parts: [N4(k, "k")] }; },
      "1-red-1": () => { const a = int(-6, 2), s = int(2, 7), c = int(-6, 3), up = R() < 0.5, vert = R() < 0.5;
        if (vert) return { q: `A square has sides on y = ${NEG4(a)}, y = ${NEG4(a + s)} and x = ${NEG4(c)}. Its fourth side is ${up ? "to the right of" : "to the left of"} x = ${NEG4(c)}. Write its equation.`, a: `x = ${NEG4(up ? c + s : c - s)}`, parts: [EQP(`x = ${up ? c + s : c - s}`)] };
        return { q: `A square has sides on x = ${NEG4(a)}, x = ${NEG4(a + s)} and y = ${NEG4(c)}. Its fourth side is ${up ? "above" : "below"} y = ${NEG4(c)}. Write its equation.`, a: `y = ${NEG4(up ? c + s : c - s)}`, parts: [EQP(`y = ${up ? c + s : c - s}`)] }; },
      "1-red-2": () => { const x1 = int(-6, 2), x2 = x1 + 2 * int(1, 5), y1 = int(-6, 2), y2 = y1 + 2 * int(1, 4); if (x2 - x1 === y2 - y1) return null; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; return { q: `Write the equations of the two lines of symmetry of the rectangle made by x = ${NEG4(x1)}, x = ${NEG4(x2)}, y = ${NEG4(y1)} and y = ${NEG4(y2)}.`, a: `x = ${NEG4(mx)} and y = ${NEG4(my)}`, parts: [EQP(`x = ${mx}`, "Vertical"), EQP(`y = ${my}`, "Horizontal")] }; },
      "1-red-3": () => { const vertCut = R() < 0.5, x1 = int(-6, 1), x2 = x1 + int(3, 9), y1 = int(-6, 1), y2 = y1 + int(3, 8), w = x2 - x1, h = y2 - y1;
        if (vertCut) { const c = x1 + int(1, w - 1), A1 = (c - x1) * h, A2 = (x2 - c) * h; return { q: `The lines x = ${NEG4(x1)}, x = ${NEG4(x2)}, y = ${NEG4(y1)} and y = ${NEG4(y2)} make a rectangle. The line x = ${NEG4(c)} cuts it in two. Find the area of each part.`, a: `left ${A1}, right ${A2}`, parts: [N4(A1, "Left part"), N4(A2, "Right part")] }; }
        const c = y1 + int(1, h - 1), A1 = (c - y1) * w, A2 = (y2 - c) * w; return { q: `The lines x = ${NEG4(x1)}, x = ${NEG4(x2)}, y = ${NEG4(y1)} and y = ${NEG4(y2)} make a rectangle. The line y = ${NEG4(c)} cuts it in two. Find the area of each part.`, a: `below ${A1}, above ${A2}`, parts: [N4(A1, "Lower part"), N4(A2, "Upper part")] }; },
      "1-red-4": () => { const vert = R() < 0.5, k = nz(-7, 7), a = int(-7, -1), b = int(1, 7); return vert ? { q: `A${XY4(k, b)} and B${XY4(k, a)} are on a line. Write its equation, and where it crosses the x-axis.`, a: `x = ${NEG4(k)}; ${XY4(k, 0)}`, parts: [EQP(`x = ${k}`), PT4(k, 0, "Crosses the x-axis")] } : { q: `A${XY4(a, k)} and B${XY4(b, k)} are on a line. Write its equation, and where it crosses the y-axis.`, a: `y = ${NEG4(k)}; ${XY4(0, k)}`, parts: [EQP(`y = ${k}`), PT4(0, k, "Crosses the y-axis")] }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Read two points on the line: which coordinate stays the same?", look: [/line/] }, "0-green-1": { how: 0, t: "Read two points on the line: which coordinate stays the same?", look: [/line/] },
    "0-green-2": { how: 0, t: "A vertical line keeps the x-coordinate: x = that number.", look: [/vertical/] }, "0-green-3": { how: 0, t: "A horizontal line keeps the y-coordinate: y = that number.", look: [/horizontal/] },
    "0-green-4": { how: 0, t: "Vertical lines are x = a number; horizontal lines are y = a number.", look: [/horizontal or vertical/] },
    "0-yellow-0": { how: 0, t: "Which coordinate is the same in both points?", look: [/through/] }, "0-yellow-1": { how: 0, t: "Which coordinate is the same in both points?", look: [/through/] },
    "0-yellow-2": { how: 1, t: "Keep that coordinate fixed; the other can be anything.", look: [/points on/] }, "0-yellow-3": { how: 0, t: "Check just the one coordinate the equation is about.", look: [/How many/] },
    "0-yellow-4": { how: 0, t: "Find the number halfway between the two values.", look: [/halfway/] },
    "0-red-0": { how: 0, t: "Halfway: add the two values and halve.", look: [/halfway/] }, "0-red-1": { how: 0, t: "The coordinate must equal a: set up an equation and solve it.", look: [/Find a/] },
    "0-red-2": { how: 0, t: "Parallel means the same kind of line. Move the number by the distance.", look: [/parallel/] }, "0-red-3": { how: 0, t: "The line of symmetry is halfway across (or halfway up) the rectangle.", look: [/symmetry/] },
    "0-red-4": { how: 1, t: "List the whole numbers from one end to the other, including both.", look: [/How many/] },
    "1-green-0": { how: 0, t: "The vertical line gives x; the horizontal line gives y.", look: [/cross/] }, "1-green-1": { how: 0, t: "x comes first: take it from the x = line.", look: [/cross/] },
    "1-green-2": { how: 1, t: "On y = a number, every point has that y-coordinate.", look: [/on the line/] }, "1-green-3": { how: 1, t: "On x = a number, every point has that x-coordinate.", look: [/on the line/] },
    "1-green-4": { how: 0, t: "Parallel lines go the same way: both horizontal or both vertical.", look: [/parallel/] },
    "1-yellow-0": { how: 0, t: "Vertical: x = the x-coordinate. Horizontal: y = the y-coordinate.", look: [/through/] }, "1-yellow-1": { how: 2, t: "Width from the x values, height from the y values, then multiply.", look: [/area/] },
    "1-yellow-2": { how: 2, t: "Width and height from the lines, then add all four sides.", look: [/perimeter/] }, "1-yellow-3": { how: 0, t: "Parallel: the same kind of line, through the point's coordinate.", look: [/parallel/] },
    "1-yellow-4": { how: 2, t: "Find the difference between the two numbers.", look: [/apart/] },
    "1-red-0": { how: 2, t: "Find the width, then the height = area ÷ width.", look: [/area/] }, "1-red-1": { how: 2, t: "A square's sides are equal: use the distance between the two parallel sides.", look: [/square/] },
    "1-red-2": { how: 2, t: "The lines of symmetry are halfway across and halfway up.", look: [/symmetry/] }, "1-red-3": { how: 2, t: "Find each part's width and height separately.", look: [/cuts/] },
    "1-red-4": { how: 1, t: "The points share a coordinate. The line crosses the axis where the other coordinate is 0.", look: [/crosses/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Coordinate grid geometry", intro: "A new question every time. Pick your level.", visLabel: "Show the grid",
  note: "Easy: halfway between two lines. Medium: a rectangle's area. Hard: a missing side from the area.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const a = int(-8, 2), b = a + 2 * int(1, 6), v = R() < 0.5 ? "x" : "y"; return { q: `The line halfway between ${v} = ${NEG4(a)} and ${v} = ${NEG4(b)} is ${v} = ?`, ans: (a + b) / 2, work: `${NEG4(a)} and ${NEG4(b)} are ${b - a} apart; halfway is ${NEG4(a)} + ${(b - a) / 2} = ${NEG4((a + b) / 2)}.`, spec: G4([], { xr: [-10, 10, 1], yr: [-10, 10, 1], lines: v === "x" ? [VL(a), VL(b)] : [HL(a), HL(b)] }) }; }
    const x1 = int(-6, 2), w = int(2, 8), y1 = int(-6, 2), h = int(2, 7);
    if (level === "medium") return { q: `The lines x = ${NEG4(x1)}, x = ${NEG4(x1 + w)}, y = ${NEG4(y1)} and y = ${NEG4(y1 + h)} make a rectangle. What is its area?`, ans: w * h, work: `Width ${w}, height ${h}: ${w} × ${h} = ${w * h}.`, spec: G4([], { xr: [-10, 10, 1], yr: [-10, 10, 1], polys: [REC4(x1, x1 + w, y1, y1 + h)] }) };
    return { q: `The lines x = ${NEG4(x1)}, x = ${NEG4(x1 + w)}, y = ${NEG4(y1)} and y = k make a rectangle with area ${w * h}, and k > ${NEG4(y1)}. What is k?`, ans: y1 + h, work: `Width ${w}, so the height is ${w * h} ÷ ${w} = ${h}: k = ${NEG4(y1)} + ${h} = ${NEG4(y1 + h)}.`, spec: G4([], { xr: [-10, 10, 1], yr: [-10, 10, 1], lines: [VL(x1), VL(x1 + w), HL(y1)] }) };
  },
});

const GRAPHQ = { "0-green": 0 };
const PRACTICE_VIS = { title: "practice grid", sub: "Bronze 3 uses this grid.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }] };

// ---------- Build it up: a rectangle made by four lines ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1)); const x1 = i(-6, 1), w = i(2, 8), y1 = i(-6, 1), h = i(2, 7); return { x1, x2: x1 + w, y1, y2: y1 + h, w, h }; };
  const s1 = (M) => ({ kind: "num", ans: M.w, label: `Width: ${NEG4(M.x2)} − ${M.x1 < 0 ? `(${NEG4(M.x1)})` : M.x1} =`, why: () => `from ${NEG4(M.x1)} to ${NEG4(M.x2)} is ${M.w}`, hint: "the difference between the x values" });
  const s2 = (M) => ({ kind: "num", ans: M.h, label: `Height: ${NEG4(M.y2)} − ${M.y1 < 0 ? `(${NEG4(M.y1)})` : M.y1} =`, why: () => `from ${NEG4(M.y1)} to ${NEG4(M.y2)} is ${M.h}`, hint: "the difference between the y values" });
  const s3 = (M) => ({ kind: "num", ans: M.w * M.h, label: "Area =", why: () => `${M.w} × ${M.h} = ${M.w * M.h}`, hint: "width × height" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `The lines x = ${NEG4(M.x1)}, x = ${NEG4(M.x2)}, y = ${NEG4(M.y1)} and y = ${NEG4(M.y2)} make a rectangle. Find its area.`, spec: G4([], { xr: [-8, 8, 1], yr: [-8, 8, 1], lines: [VL(M.x1, { dash: true }), VL(M.x2, { dash: true }), HL(M.y1, { dash: true }), HL(M.y2, { dash: true })], polys: [REC4(M.x1, M.x2, M.y1, M.y2)] }), steps: steps(M) }; } });
  return { 1: { title: "the area of a rectangle made by four lines", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The width", "New: the difference between the x values", (M) => [s1(M)]), card("The height", "New: the difference between the y values", (M) => [s1(M), s2(M)]), card("The area", "New: width × height", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
