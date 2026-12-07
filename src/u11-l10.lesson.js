// U11-L10 Interior and exterior angles of regular polygons: lesson-specific interactive code
const SEEDL10 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const RNAME10 = { 3: "equilateral triangle", 4: "square", 5: "regular pentagon", 6: "regular hexagon", 7: "regular heptagon", 8: "regular octagon", 9: "regular nonagon", 10: "regular decagon", 12: "regular dodecagon" };
const RN10 = (n) => RNAME10[n] || `regular polygon with ${n} sides`;
const ART10 = (n) => (/^[aeiou]/.test(RN10(n)) ? "an " : "a ") + RN10(n);
const DP10 = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1));
// regular n-gon with a flat base; o.i / o.e label the interior / exterior angle at the bottom-left corner
const RP10 = (n, o = {}) => POLY(REG(n, 1, 270 - 180 / n), { angs: o.i ? [{ at: 0, t: o.i }] : [], ext: o.e ? [{ at: 0, t: o.e, len: 0.3 }] : [], eq: [...Array(n).keys()] });

// ---------- explorer: regular polygon angles ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation()); host.addEventListener("keydown", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:10px;align-items:center"><span style="font-weight:800">Sides:</span><button type="button" data-d="-1">−</button><input data-n type="range" min="3" max="24" value="6" style="width:260px" aria-label="Number of sides"><button type="button" data-d="1">+</button><b data-nv style="font-size:22px;min-width:40px">6</b></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:center"><div data-pic></div><div data-why class="u6x-why" style="font-size:18px"></div></div></div>`;
  const q = (s) => host.querySelector(s), inp = q("[data-n]");
  function draw() {
    const n = +inp.value, e = 360 / n, i = 180 - e, S = (n - 2) * 180; q("[data-nv]").textContent = n;
    q("[data-pic]").innerHTML = graph(RP10(n, { i: `${DP10(i)}°`, e: `${DP10(e)}°` }), 380).replace("<svg ", '<svg style="width:100%;max-height:50vh" ');
    q("[data-why]").innerHTML = `<b>${RN10(n)[0].toUpperCase() + RN10(n).slice(1)}</b><br><br>Each exterior angle: 360 ÷ ${n} = <b>${DP10(e)}°</b>${Number.isInteger(e) ? "" : " (not a whole number)"}<br>Each interior angle: 180 − ${DP10(e)} = <b>${DP10(i)}°</b><br><br>Check with the mean: ${S} ÷ ${n} = <b>${DP10(S / n)}°</b>`;
  }
  inp.oninput = draw; host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { inp.value = Math.min(24, Math.max(3, +inp.value + +b.dataset.d)); draw(); }));
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  "regular polygon": (t) => { const n = 3 + (Math.floor(t / 1.2) % 7); return { spec: RP10(n), cap: `${RN10(n)}: all sides and all angles equal` }; },
  "exterior angle": (t) => { const n = [5, 6, 8, 9, 10, 12][Math.floor(t / 1.4) % 6]; return { spec: RP10(n, { e: `${360 / n}°` }), cap: `360 ÷ ${n} = <b>${360 / n}°</b>` }; },
  "interior angle": (t) => { const n = [5, 6, 8, 9, 10, 12][Math.floor(t / 1.4) % 6]; return { spec: RP10(n, { i: `${180 - 360 / n}°`, e: `${360 / n}°` }), cap: `180 − ${360 / n} = <b>${180 - 360 / n}°</b>` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  each: (t) => { const n = [3, 4, 5, 6, 8, 9, 10, 12][Math.floor(t / 1.3) % 8]; return { spec: RP10(n, { i: `${180 - 360 / n}°`, e: `${360 / n}°` }), step: `${n} sides`, cap: `exterior <b>${360 / n}°</b>, interior <b>${180 - 360 / n}°</b>` }; },
  back: (t) => { const e = [72, 60, 45, 40, 36, 30, 24, 20][Math.floor(t / 1.3) % 8], n = 360 / e; return { spec: RP10(n, { e: `${e}°` }), step: `exterior ${e}°`, cap: `360 ÷ ${e} = <b>${n} sides</b>` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const NICE = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20], BIG = [20, 24, 30, 36, 40, 45, 60, 72, 90];
  function make(slot, seed) {
    const R = SEEDL10(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label });
    const shuf = (opts) => { const o = opts.map((t, i) => ({ t, i })); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { opts: o.map((x) => x.t), v: o.findIndex((x) => x.i === 0) }; };
    const RNm = (n) => (RNAME10[n] ? RNAME10[n].replace(/^regular /, "") : `${n}-sided polygon`);
    const G = {
      "0-green-0": () => { const n = pick([5, 6, 8, 9, 10, 12]); return { q: `Use the diagram. The shape is ${ART10(n)}. What is its angle sum?`, a: `${(n - 2) * 180}°`, parts: [N((n - 2) * 180, "Angle sum (°)")], graph: RP10(n, { i: "?", e: "?" }) }; },
      "0-green-1": () => { const n = pick([5, 6, 8, 9, 10, 12]); return { q: `Use the diagram. Find each exterior angle of the ${RN10(n)}.`, a: `${360 / n}°`, parts: [N(360 / n, "Angle (°)")], graph: RP10(n, { i: "?", e: "?" }) }; },
      "0-green-2": () => { const n = pick([5, 6, 8, 9, 10, 12]); return { q: `Use the diagram. Find each interior angle of the ${RN10(n)}.`, a: `${180 - 360 / n}°`, parts: [N(180 - 360 / n, "Angle (°)")], graph: RP10(n, { i: "?", e: "?" }) }; },
      "0-yellow-0": () => { const n = pick(NICE.slice(2)); return { q: `Find each interior angle of ${ART10(n)}.`, a: `${180 - 360 / n}°`, parts: [N(180 - 360 / n, "Angle (°)")] }; },
      "0-yellow-1": () => { const n = pick(NICE.slice(2)); return { q: `Find each exterior angle of ${ART10(n)}.`, a: `${360 / n}°`, parts: [N(360 / n, "Angle (°)")] }; },
      "0-yellow-2": () => { const n = int(4, 6), b = ((n - 2) * 180) / n, A = []; let s = 0; for (let i = 0; i < n - 1; i++) { const d = 5 * int(-5, 5); A.push(b + d); s += d; } A.push(b - s); return A.every((a) => a > 40 && a < 175) && { q: `A ${["", "", "", "", "quadrilateral", "pentagon", "hexagon"][n]} has angles ${A.slice(0, -1).join("°, ")}° and ${A[n - 1]}°. Find the mean angle.`, a: `${b}°`, parts: [N(b, "Mean (°)")] }; },
      "0-red-0": () => { const n = pick(BIG); return { q: `Find each interior angle of a regular polygon with ${n} sides.`, a: `${180 - 360 / n}°`, parts: [N(180 - 360 / n, "Angle (°)")] }; },
      "0-red-1": () => { const n = pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]); return { q: `The mean interior angle of a polygon is ${180 - 360 / n}°. How many sides does it have?`, a: `${n}`, parts: [N(n, "Sides")] }; },
      "0-red-2": () => { const k = pick([2, 3, 4, 5, 8, 9, 11, 14, 17]); return { q: `Each interior angle of a regular polygon is ${k} times each exterior angle. How many sides does it have?`, a: `${2 * (k + 1)}`, parts: [N(2 * (k + 1), "Sides")] }; },
      "1-green-0": () => { const n = pick([5, 6, 8, 9, 10, 12, 15]); return { q: `Use the diagram. Each exterior angle of this regular polygon is ${360 / n}°. How many sides does it have?`, a: `${n}`, parts: [N(n, "Sides")], graph: RP10(n, { e: `${360 / n}°` }) }; },
      "1-green-1": () => { const n = pick([5, 6, 8, 9, 10, 12, 15]); return { q: "Use the diagram. Find each interior angle of the polygon.", a: `${180 - 360 / n}°`, parts: [N(180 - 360 / n, "Angle (°)")], graph: RP10(n, { e: `${360 / n}°` }) }; },
      "1-green-2": () => { const n = pick([5, 6, 8, 9, 10, 12]); return { q: "Use the diagram. What do the interior angles of the polygon add up to?", a: `${(n - 2) * 180}°`, parts: [N((n - 2) * 180, "Total (°)")], graph: RP10(n, { e: `${360 / n}°` }) }; },
      "1-yellow-0": () => { const n = pick([8, 9, 10, 12, 15, 18, 20, 24, 30, 36]); return { q: `Each exterior angle of a regular polygon is ${360 / n}°. How many sides does it have?`, a: `${n}`, parts: [N(n, "Sides")] }; },
      "1-yellow-1": () => { const n = pick([8, 9, 10, 12, 15, 18, 20, 24, 30, 36]); return { q: `Each interior angle of a regular polygon is ${180 - 360 / n}°. How many sides does it have?`, a: `${n}`, parts: [N(n, "Sides")] }; },
      "1-yellow-2": () => { const n = pick(BIG); return { q: `A regular polygon has ${n} sides. Find each interior angle.`, a: `${180 - 360 / n}°`, parts: [N(180 - 360 / n, "Angle (°)")] }; },
      "1-red-0": () => { const i = 5 * int(22, 35), e = 180 - i, ok = 360 % e === 0, n = 360 / e;
        const opts = ok ? [`Yes: ${n} sides`, `No: 360 ÷ ${e} isn't a whole number`, `Yes: ${Math.round(360 / i * 10) / 10} sides`, `No: ${i} isn't a multiple of 180`] : [`No: 360 ÷ ${e} isn't a whole number`, `Yes: ${Math.round(n)} sides`, `Yes: ${Math.round(n) + 1} sides`, `No: ${i} isn't a multiple of 180`];
        const S = shuf(opts); return { q: `Could a regular polygon have interior angles of ${i}°?`, a: opts[0], parts: [C(S.opts, S.v, "Answer")] }; },
      "1-red-1": () => { const [a, b] = pick([[7, 2], [5, 1], [4, 1], [3, 1], [8, 1], [3, 2], [2, 1], [11, 1], [7, 1], [13, 2]]), x = 180 / (a + b), n = 360 / (b * x); return Number.isInteger(n) && { q: `Each interior angle of a regular polygon is ${a}x and each exterior angle is ${b === 1 ? "x" : b + "x"}. How many sides does it have?`, a: `${n}`, parts: [N(n, "Sides")] }; },
      "1-red-2": () => { const n = pick([24, 30, 36, 40, 45, 60, 72, 90, 120, 180]); return { q: `Each interior angle of a regular polygon is ${180 - 360 / n}°. How many sides does it have?`, a: `${n}`, parts: [N(n, "Sides")] }; },
    };
    let out = null; for (let k = 0; k < 60 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "(n − 2) × 180.", look: [/angle sum/] }, "0-green-1": { how: 1, t: "360 ÷ the number of sides.", look: [/exterior/] },
    "0-green-2": { how: 1, t: "180 − the exterior angle.", look: [/interior/] }, "0-yellow-0": { how: 1, t: "360 ÷ n, then 180 − that.", look: [/interior/] },
    "0-yellow-1": { how: 1, t: "360 ÷ n.", look: [/exterior/] }, "0-yellow-2": { how: 2, t: "Add them and divide by how many.", look: [/mean/] },
    "0-red-0": { how: 1, t: "360 ÷ n, then 180 − that.", look: [/interior/] }, "0-red-1": { how: 2, t: "180 − mean = 360 ÷ n.", look: [/sides/] },
    "0-red-2": { how: 1, t: "k parts + 1 part = 180°: find the exterior angle.", look: [/sides/] }, "1-green-0": { how: 0, t: "360 ÷ the exterior angle.", look: [/sides/] },
    "1-green-1": { how: 0, t: "180 − the exterior angle.", look: [/interior/] }, "1-green-2": { how: 0, t: "Sides first, then (n − 2) × 180.", look: [/add up/] },
    "1-yellow-0": { how: 0, t: "360 ÷ the exterior angle.", look: [/sides/] }, "1-yellow-1": { how: 1, t: "Exterior angle first: 180 − interior.", look: [/sides/] },
    "1-yellow-2": { how: 0, t: "360 ÷ n, then 180 − that.", look: [/interior/] }, "1-red-0": { how: 2, t: "Exterior angle, then 360 ÷ it: whole number?", look: [/regular/] },
    "1-red-1": { how: 1, t: "Interior + exterior = 180°: find x.", look: [/sides/] }, "1-red-2": { how: 1, t: "Exterior angle first: 180 − interior.", look: [/sides/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Regular polygons", intro: "A new question every time. Pick your level.",
  note: "Easy: each exterior angle. Medium: each interior angle. Hard: the number of sides from an interior angle.",
  make(level) {
    const R = SEEDL10(Math.floor(Math.random() * 1e9)), n = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60][Math.floor(R() * 15)], e = 360 / n;
    if (level === "easy") return { q: `Find each exterior angle of a regular polygon with ${n} sides.`, ans: e, work: `360 ÷ ${n} = ${e}°.` };
    if (level === "medium") return { q: `Find each interior angle of a regular polygon with ${n} sides.`, ans: 180 - e, work: `360 ÷ ${n} = ${e}; 180 − ${e} = ${180 - e}°.` };
    return { q: `Each interior angle of a regular polygon is ${180 - e}°. How many sides does it have?`, ans: n, work: `180 − ${180 - e} = ${e}; 360 ÷ ${e} = ${n}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U11ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice shapes", sub: "Shapes 1: four regular polygons. Shapes 2: four regular polygons, each with its exterior angle shown.", items: [
  { label: "Shapes 1", spec: POLYS([3, 4, 5, 6].map((n) => RP10(n, { i: "?" }).poly), { cols: 2 }) },
  { label: "Shapes 2", spec: POLYS([8, 10, 12, 9].map((n) => RP10(n, { e: `${360 / n}°` }).poly), { cols: 2 }) }] };

// ---------- Build it up: each angle of a regular polygon ----------
const BUILDUP = (() => {
  const mix = () => ({ n: [5, 6, 8, 9, 10, 12][Math.floor(Math.random() * 6)] });
  const s1 = (M) => ({ kind: "num", ans: 360 / M.n, label: "Each exterior angle (°)", why: () => `360 ÷ ${M.n} = ${360 / M.n}`, hint: "360 ÷ n" });
  const s2 = (M) => ({ kind: "num", ans: 180 - 360 / M.n, label: "Each interior angle (°)", why: () => `180 − ${360 / M.n} = ${180 - 360 / M.n}`, hint: "180 − exterior" });
  const s3 = (M) => ({ kind: "num", ans: (M.n - 2) * 180, label: "Angle sum (°)", why: () => `${M.n} × ${180 - 360 / M.n} = ${(M.n - 2) * 180}`, hint: "n × each angle" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `The shape is ${ART10(M.n)}.`, spec: RP10(M.n, { i: "?", e: "?" }), steps: steps(M) }; } });
  return { 0: { title: "each angle of a regular polygon", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Exterior", "New: 360 ÷ n.", (M) => [s1(M)]), card("Interior", "New: 180 −.", (M) => [s1(M), s2(M)]), card("Angle sum", "New: n × each angle.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
