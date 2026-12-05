// U8-L7 Inverse proportion (1): lesson-specific interactive code
const r3 = (x) => Math.round(x * 1000) / 1000;
const d = (x) => `${r3(x)}`;
const HYP = (k, x0, x1, n = 30) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / n; return [r3(x), r3(k / x)]; });

// ---------- explorer: same product ----------
function mountExplorer(host) {
  const KS = [12, 24, 36, 48, 60], v = { i: 1, x: 3 };
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><div class="u6x-ctl"><b style="min-width:auto">Product</b><button type="button" data-d="i:-1" aria-label="less">−</button><span data-n="k"></span><button type="button" data-d="i:1" aria-label="more">+</button></div>
    <div class="u6x-ctl"><b style="min-width:auto">x</b><button type="button" data-d="x:-1" aria-label="less">−</button><span data-n="x"></span><button type="button" data-d="x:1" aria-label="more">+</button></div></div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,400px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>y</b><span data-y></span></div><div class="u6pw"><b>x × y</b><span data-p></span></div><div class="u6pp"><b>Double x</b><span data-dbl></span></div><div class="u6pw"><b>y ÷ x (direct?)</b><span data-q></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const k = KS[v.i], y = k / v.x, top = Math.min(k, 30), X = Math.min(k, 24);
    q('[data-n="k"]').textContent = k; q('[data-n="x"]').textContent = v.x;
    q("[data-g]").innerHTML = graph(RLG([0, X, X > 12 ? 2 : 1], niceAxis(top, 6), "x", "y", { curves: [{ pts: HYP(k, k / top, X), color: "accent3" }], dots: [DT(v.x, Math.min(y, top), `(${v.x}, ${d(y)})`, "accent1", { dx: 1.8, dy: 0.6 })] }), 400);
    q("[data-y]").textContent = `${k} ÷ ${v.x} = ${d(y)}`; q("[data-p]").textContent = `${v.x} × ${d(y)} = ${k}`;
    q("[data-dbl]").textContent = `x = ${2 * v.x}: y = ${d(y / 2)}`; q("[data-q]").textContent = `${d(y)} ÷ ${v.x} = ${d(y / v.x)}`;
    q("[data-why]").innerHTML = `Doubling x <b>halves</b> y, so x × y stays at <b>${k}</b>. y ÷ x keeps changing, so this is not direct proportion. The curve gets close to the axes but never touches them.`;
  }
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, dd] = bt.dataset.d.split(":"); if (id === "i") v.i = Math.min(KS.length - 1, Math.max(0, v.i + +dd)); else v.x = Math.min(24, Math.max(1, v.x + +dd)); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "inversely proportional": (t) => { const x = [1, 2, 3, 4, 6][Math.floor(t / 1.2) % 5]; return { spec: RLG([0, 12, 2], [0, 12, 2], "x", "y", { curves: [{ pts: HYP(12, 1, 12), color: "accent3" }], dots: [DT(x, 12 / x, `(${x}, ${12 / x})`, "accent1", { dx: 1.8 })] }), cap: `${x} × ${12 / x} = <b>12</b>` }; },
  product: (t) => { const [a, b] = [[1, 24], [2, 12], [3, 8], [4, 6]][Math.floor(t / 1.2) % 4]; return { spec: PT(["x", "y"], [[a, b]]), cap: `${a} × ${b}: the product is <b>24</b>` }; },
  "directly proportional": (t) => { const x = 1 + (Math.floor(t / 1.2) % 4); return { spec: RLG([0, 4, 1], [0, 12, 3], "x", "y", { lines: [LN([[0, 0], [4, 12]], "accent1")], dots: [DT(x, 3 * x, `(${x}, ${3 * x})`, "accent1", { dx: -1.8 })] }), cap: `${3 * x} ÷ ${x} = <b>3</b>` }; },
  reciprocal: (t) => { const x = [2, 4, 8][Math.floor(t / 1.4) % 3]; return { spec: PT(["x", "y"], [[1, 8], [x, 8 / x]], { down: [{ from: 0, to: 1, t: `× ${x}` }] }), cap: `x × ${x}, so y × <b>1/${x}</b>` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  product: (t) => { const k = Math.floor(t / 1.4) % 4, rows = [[1, 24], [2, 12], [3, 8], [4, 6]]; return { spec: PT(["x", "y"], rows.slice(0, k + 1)), step: `${rows[k][0]} × ${rows[k][1]}`, cap: `${rows[k][0]} × ${rows[k][1]} = <b>24</b>` }; },
  compare: (t) => { const k = Math.floor(t / 2) % 2; return { spec: RLG([0, 12, 2], [0, 12, 2], "x", "y", k ? { curves: [{ pts: HYP(12, 1, 12), color: "accent3" }] } : { lines: [LN([[0, 0], [4, 12]], "accent1")] }), step: k ? "inverse" : "direct", cap: k ? "Inverse: <b>x × y</b> is constant" : "Direct: <b>y ÷ x</b> is constant" }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const KS = [12, 18, 20, 24, 30, 36, 40, 48, 60, 72];
  const facs = (k) => { const f = []; for (let i = 1; i <= k; i++) if (k % i === 0) f.push(i); return f; };
  const IN = ["Direct", "Inverse"];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const two = (k) => { const f = facs(k).filter((x) => x > 1 && x < k); const a = pick(f); let b; do { b = pick(f); } while (b === a); return [a, b]; };
    const G = {
      "0-green-0": () => { const k = pick(KS), [x] = two(k); return { q: `x × y = ${k}. Find y when x = ${x}.`, a: `${k / x}`, parts: [{ t: "num", v: k / x, label: "y" }] }; },
      "0-green-1": () => { const k = pick(KS), [w] = two(k); return { q: `A rectangle has area ${k} cm². Its width is ${w} cm. Find its length.`, a: `${k / w} cm`, parts: [{ t: "num", v: k / w, label: "Length (cm)" }] }; },
      "0-green-2": () => { const k = pick(KS), [a, b] = two(k); return { q: `Look at the table. x and y are in inverse proportion. Find x × y, then the missing y.`, a: `${k}; ${k / b}`, parts: [{ t: "num", v: k, label: "x × y" }, { t: "num", v: k / b, label: "y" }], graph: PT(["x", "y"], [[a, k / a], [b, "?"]]) }; },
      "0-yellow-0": () => { const k = pick(KS.filter((k) => facs(k).length > 5)), [a, b] = two(k); let c; do { c = pick(facs(k).filter((x) => x > 1 && x < k)); } while (c === a || c === b); return { q: `x = ${a} goes with y = ${k / a}, in inverse proportion. Find y when x = ${b} and when x = ${c}.`, a: `${k / b}; ${k / c}`, parts: [{ t: "num", v: k / b, label: `x = ${b}` }, { t: "num", v: k / c, label: `x = ${c}` }] }; },
      "0-yellow-1": () => { const k = pick([24, 40, 48, 60, 80]), a = pick([1, 2]), xs = [a, 2 * a, 4 * a], X = pick(facs(k).filter((x) => !xs.includes(x) && x > 1 && x < k)); return { q: `x is ${xs.join(", ")}. y is ${xs.map((x) => k / x).join(", ")}. Find the product. Find y when x = ${X}.`, a: `${k}; ${k / X}`, parts: [{ t: "num", v: k, label: "Product" }, { t: "num", v: k / X, label: "y" }] }; },
      "0-yellow-2": () => { const m = pick([2, 3, 4, 5]), x = int(2, 4), y = m * int(2, 6), ops = [`× ${m}`, `÷ ${m}`, `+ ${m}`, `− ${m}`]; return { q: `x and y are in inverse proportion, and x is multiplied by ${m}. What happens to y: ${ops.join(", ")}? When x = ${x}, y = ${y}. Find y when x = ${x * m}.`, a: `÷ ${m}; ${y / m}`, parts: [{ t: "choice", opts: ops, v: 1, label: "y" }, { t: "num", v: y / m, label: "y" }] }; },
      "0-red-0": () => { const [x, y] = pick([[2.5, 8], [1.5, 12], [0.5, 24], [2.5, 12], [1.5, 8]]), k = x * y, b = pick(facs(k).filter((f) => f > 1 && f !== y)), Y = pick([2.5, 1.5, 0.5, 4, 5].filter((z) => Number.isInteger(k / z) && k / z !== b)); return { q: `x = ${x} goes with y = ${y}, in inverse proportion. Find y when x = ${b}. Find x when y = ${Y}.`, a: `${d(k / b)}; ${d(k / Y)}`, parts: [{ t: "num", v: r3(k / b), label: "y" }, { t: "num", v: r3(k / Y), label: "x" }] }; },
      "0-red-1": () => { const w = pick([2, 3, 4, 5, 6]), L = 2 * int(3, 9), m = pick([2, 3]); return { q: `A rectangle has area ${w * L} cm² and width ${w} cm. The width is multiplied by ${m} but the area stays the same. What is the new length?`, a: `${d(L / m)} cm`, parts: [{ t: "num", v: r3(L / m), label: "Length (cm)" }] }; },
      "0-red-2": () => { const k = pick([60, 72, 48, 36, 90]), [a, b] = two(k), Y = pick(facs(k).filter((f) => f > 1 && f < k && f !== k / a && f !== k / b)); return { q: `x = ${a} goes with y = ${k / a}, in inverse proportion. Find y when x = ${b}. Find x when y = ${Y}.`, a: `${k / b}; ${k / Y}`, parts: [{ t: "num", v: k / b, label: "y" }, { t: "num", v: k / Y, label: "x" }] }; },
      "1-green-0": () => { const m = int(2, 9), a = int(1, 3), xs = [a, 2 * a, 3 * a]; return { q: `x is ${xs.join(", ")}. y is ${xs.map((x) => m * x).join(", ")}. Direct or inverse? What is y ÷ x?`, a: `Direct; ${m}`, parts: [{ t: "choice", opts: IN, v: 0, label: "Type" }, { t: "num", v: m, label: "y ÷ x" }] }; },
      "1-green-1": () => { const k = pick([12, 24, 36, 48, 60]), a = pick([1, 2]), xs = [a, 2 * a, 3 * a].filter((x) => k % x === 0); return { q: `x is ${xs.join(", ")}. y is ${xs.map((x) => k / x).join(", ")}. Direct or inverse? What is x × y?`, a: `Inverse; ${k}`, parts: [{ t: "choice", opts: IN, v: 1, label: "Type" }, { t: "num", v: k, label: "x × y" }] }; },
      "1-green-2": () => { const inv = r() < 0.6, k = pick([6, 8, 12, 16]), m = pick([2, 3]); const spec = inv ? RLG([0, 12, 2], [0, 12, 2], "x", "y", { curves: [{ pts: HYP(k, k / 12, 12), color: "accent3" }], dots: [DT(2, k / 2, `(2, ${k / 2})`, "accent1", { dx: 1.8 }), DT(4, k / 4, `(4, ${k / 4})`, "accent1", { dx: 1.8 })] }) : RLG([0, 12, 2], [0, 12, 2], "x", "y", { lines: [LN([[0, 0], [12 / m, 12]], "accent1")], dots: [DT(2, 2 * m, `(2, ${2 * m})`, "accent1", { dx: -1.8 })] }); return { q: inv ? "Look at the graph. Is it direct or inverse proportion? What is x × y?" : "Look at the graph. Is it direct or inverse proportion? What is y ÷ x?", a: inv ? `Inverse; ${k}` : `Direct; ${m}`, parts: [{ t: "choice", opts: IN, v: inv ? 1 : 0, label: "Type" }, { t: "num", v: inv ? k : m, label: inv ? "x × y" : "y ÷ x" }], graph: spec }; },
      "1-yellow-0": () => { const [a, b] = pick([[4, 6], [2, 6], [3, 6], [4, 12], [6, 9], [2, 8], [8, 12]]), y = (a * b) / 2 * int(1, 2) * (a === 8 ? 1 : 1); const Y = y; return { q: `x = ${a} goes with y = ${Y}. Find y when x = ${b} if it is direct, and if it is inverse.`, a: `${d((Y * b) / a)}; ${d((Y * a) / b)}`, parts: [{ t: "num", v: r3((Y * b) / a), label: "Direct" }, { t: "num", v: r3((Y * a) / b), label: "Inverse" }] }; },
      "1-yellow-1": () => { const k = pick([36, 72, 108]), a = pick([3, 6]), xs = [a, 2 * a, 3 * a], X = pick([2, 4, 12, 18].filter((x) => k % x === 0 && !xs.includes(x))); return { q: `x is ${xs.join(", ")}. y is ${xs.map((x) => k / x).join(", ")}. Direct or inverse? Find y when x = ${X}.`, a: `Inverse; ${k / X}`, parts: [{ t: "choice", opts: IN, v: 1, label: "Type" }, { t: "num", v: k / X, label: "y" }] }; },
      "1-yellow-2": () => { const dir = r() < 0.5, x = int(2, 6), y = int(3, 9), m = pick([2, 3, 4]); return { q: dir ? `When x doubles, y doubles. Direct or inverse? x = ${x} goes with y = ${y}. Find y when x = ${x * m}.` : `When x doubles, y halves. Direct or inverse? x = ${x} goes with y = ${y * m}. Find y when x = ${x * m}.`, a: dir ? `Direct; ${y * m}` : `Inverse; ${y}`, parts: [{ t: "choice", opts: IN, v: dir ? 0 : 1, label: "Type" }, { t: "num", v: dir ? y * m : y, label: "y" }] }; },
      "1-red-0": () => { const [a, b, y] = pick([[8, 12, 3], [4, 6, 9], [6, 9, 12], [4, 10, 5], [10, 4, 2], [3, 12, 8], [12, 8, 6], [5, 10, 6], [6, 4, 10], [9, 6, 4]]); return { q: `x = ${a} goes with y = ${y}. Find y when x = ${b} if it is inverse, and if it is direct.`, a: `${d((a * y) / b)}; ${d((y * b) / a)}`, parts: [{ t: "num", v: r3((a * y) / b), label: "Inverse" }, { t: "num", v: r3((y * b) / a), label: "Direct" }] }; },
      "1-red-1": () => { const kind = int(0, 2), k = pick([12, 24, 36]); let ys; if (kind === 0) ys = [k, k / 2, k / 3]; else if (kind === 1) { const m = int(2, 6); ys = [m, 2 * m, 3 * m]; } else ys = [k, k / 2, k / 4]; return { q: `x is 1, 2 and 3. y is ${ys.join(", ")}. Direct, inverse or neither? Find x × y for the last pair.`, a: `${["Inverse", "Direct", "Neither"][kind]}; ${3 * ys[2]}`, parts: [{ t: "choice", opts: ["Direct", "Inverse", "Neither"], v: [1, 0, 2][kind], label: "Type" }, { t: "num", v: 3 * ys[2], label: "x × y" }] }; },
      "1-red-2": () => { const k = pick([10, 20, 30, 40]), X = pick([20, 40, 80].filter((x) => x > k)); return { q: `x × y = ${k}. Find y when x = ${X}. Can y ever be 0?`, a: `${d(k / X)}; No`, parts: [{ t: "num", v: r3(k / X), label: "y" }, { t: "choice", opts: ["Yes", "No"], v: 1, label: "Can y be 0?" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Divide the product by x.", look: [/x × y =/] },
    "0-green-1": { how: 0, t: "Area ÷ width.", look: [/rectangle/] },
    "0-green-2": { how: 0, t: "Multiply the full row. Then divide.", look: [/Look at the table/] },
    "0-yellow-0": { how: 0, t: "Find x × y first.", look: [/goes with/] },
    "0-yellow-1": { how: 1, t: "Multiply a pair. Then divide by the new x.", look: [/x is/] },
    "0-yellow-2": { how: 2, t: "Do the opposite to y.", look: [/multiplied by/] },
    "0-red-0": { how: 0, t: "Product first. It works for decimals too.", look: [/goes with/] },
    "0-red-1": { how: 2, t: "Width × something, so length ÷ the same.", look: [/rectangle/] },
    "0-red-2": { how: 0, t: "Product first. Divide by whichever value you know.", look: [/goes with/] },
    "1-green-0": { how: 0, t: "Divide each pair. Multiply each pair.", look: [/x is/] },
    "1-green-1": { how: 0, t: "Which stays the same: y ÷ x or x × y?", look: [/x is/] },
    "1-green-2": { how: 2, t: "Straight through (0, 0) or a curve?", look: [/Look at the graph/] },
    "1-yellow-0": { how: 1, t: "Direct: use y ÷ x. Inverse: use x × y.", look: [/goes with/] },
    "1-yellow-1": { how: 0, t: "Test the products.", look: [/x is/] },
    "1-yellow-2": { how: 1, t: "Same direction or opposite?", look: [/When x doubles/] },
    "1-red-0": { how: 1, t: "Inverse: product. Direct: quotient.", look: [/goes with/] },
    "1-red-1": { how: 0, t: "Test both: y ÷ x and x × y.", look: [/x is 1/] },
    "1-red-2": { how: 2, t: "x × 0 is 0, not the product.", look: [/x × y =/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Inverse proportion generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: use the product. Medium: x is scaled. Hard: decimals.",
  make(level) {
    const R = U8.R, P = U8.pick;
    if (level === "easy") { const k = P([24, 36, 48, 60]), x = P([2, 3, 4, 6, 12]); return { q: `x × y = ${k}. Find y when x = ${x}.`, ans: k / x, work: `${k} ÷ ${x} = ${k / x}.` }; }
    if (level === "medium") { const x = R(2, 5), m = P([2, 3, 4]), y = m * R(2, 8); return { q: `x = ${x} goes with y = ${y}, in inverse proportion. Find y when x = ${x * m}.`, ans: y / m, spec: PT(["x", "y"], [[x, y], [x * m, "?"]], { down: [{ from: 0, to: 1, t: `× ${m}` }] }), work: `x × ${m}, so y ÷ ${m}: ${y} ÷ ${m} = ${y / m}.` }; }
    const [x, y] = P([[2.5, 8], [1.5, 12], [0.5, 24], [2.5, 4]]), k = x * y, b = P([2, 4, 5, 10].filter((v) => v !== x)); return { q: `x = ${x} goes with y = ${y}, in inverse proportion. Find y when x = ${b}.`, ans: r3(k / b), work: `x × y = ${k}. ${k} ÷ ${b} = ${d(k / b)}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice table", sub: "Table 1 is for Bronze 1–3, Silver 1 and 4, and Gold 1.", items: [{ label: "Table 1: x and y in inverse proportion", spec: PT(["x", "y"], [[1, 12], [2, "?"], [3, 4], [4, "?"], [6, "?"], [12, 1]]) }] };

// ---------- Build it up: missing values with a constant product ----------
const BUILDUP = (() => {
  const R = U8.R, P = U8.pick;
  const mix = () => { const k = P([24, 36, 48, 60, 72]), f = []; for (let i = 2; i < k; i++) if (k % i === 0) f.push(i); const a = P(f); let b; do { b = P(f); } while (b === a); return { k, a, b, ya: k / a, yb: k / b }; };
  const pic = (M) => PT(["x", "y"], [[M.a, M.ya], [M.b, "?"]]);
  const q = (M) => `x = ${M.a} goes with y = ${M.ya}, in inverse proportion. Find y when x = ${M.b}.`;
  const s1 = (M) => ({ kind: "num", ans: M.k, label: "The product x × y", why: () => "Multiply the pair you know.", hint: `${M.a} × ${M.ya}` });
  const s2 = (M) => ({ kind: "num", ans: M.yb, label: "y", why: () => "Divide the product by the new x.", hint: `${M.k} ÷ ${M.b}` });
  const s3 = (M) => ({ kind: "num", ans: M.k, label: "Check: new x × new y", why: () => "It must be the same product.", hint: `${M.b} × ${M.yb}` });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("The product", "New: multiply the pair you know.", (M) => [s1(M)]),
    card("Divide", "New: find the missing value.", (M) => [s1(M), s2(M)]),
    card("Check", "New: check the product.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "x × y =", ans: M.k, why: () => "Product.", hint: "multiply" },
        { kind: "num", pre: "y =", ans: M.yb, why: () => "Divide.", hint: "divide" }] }] }; } },
  ];
  return { 0: { title: "using the product", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
