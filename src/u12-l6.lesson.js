// U12-L6 Generalising A from B and B from A: lesson-specific interactive code
const SEEDB6 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const B3B6 = (b) => String(Math.round(((b % 360) + 360) % 360)).padStart(3, "0") + "°";
const M360B6 = (b) => ((b % 360) + 360) % 360;
const GOB6 = (p, b, d) => { const v = BRG(b); return [+(p[0] + v[0] * d).toFixed(4), +(p[1] + v[1] * d).toFixed(4)]; };
// the middle of the widest gap between directions: where a label fits
const GAPB6 = (dirs) => { const d = dirs.map(M360B6).sort((a, b) => a - b); let best = -1, at = 0; d.forEach((a, i) => { const b = d[(i + 1) % d.length] + (i === d.length - 1 ? 360 : 0), g = b - a; if (g > best) { best = g; at = M360B6(a + g / 2); } }); return Math.round(at); };
// lines from A to named points on given bearings; bears [[name, label, r]]; angs [[from, to, label]] clockwise from → to
const STARB6 = (rays, bears = [], angs = [], r = 2.4) => { const bb = Object.fromEntries(rays), dof = (n) => (n === "N" ? 0 : bb[n]), mids = [...bears.map(([n]) => dof(n) / 2), ...angs.map(([f, t]) => dof(f) + M360B6(dof(t) - dof(f)) / 2)];
  return BEAR({ pts: [{ n: "A", at: [0, 0], north: true, lp: GAPB6([0, ...rays.map((x) => x[1]), ...mids]) }, ...rays.map(([n, b]) => ({ n, at: GOB6([0, 0], b, r), lp: b }))],
  lines: rays.map(([n]) => ({ a: "A", b: n })), bears: bears.map(([n, t, rr]) => ({ at: "A", to: n, t, r: rr || 0.9 })),
  angs: angs.map(([f, t, lab]) => ({ at: "A", from: f, to: t, t: lab, ...(bears.length ? { r: 2.7 } : {}) })), nl: 1.25 }); };
// A and B with their parallel north lines, AB on bearing b; o.x: the co-interior angle at B; o.C [bearing, length, label]; o.abc: label for angle ABC; o.back: label for the bearing of A from B
const PARB6 = (b, o = {}) => {
  const Bp = GOB6([0, 0], b, o.d || 3), x = "x" in o ? o.x : "x", pts = [{ n: "A", at: [0, 0], north: true, lp: GAPB6([0, b]) }, { n: "B", at: Bp, north: true, lp: GAPB6([0, b + 180, ...(o.C ? [o.C[0], o.C[0] / 2] : []), ...(o.back ? [M360B6(b + 180) / 2] : [])]) }];
  const lines = [{ a: "A", b: "B", arrow: true, c: "#3E7BFA", w: 1.5 }], bears = [{ at: "A", to: "B", t: o.lab || B3B6(b) }], angs = [];
  if (x) angs.push(b < 180 ? { at: "B", from: "A", to: "N", t: x } : { at: "B", from: "N", to: "A", t: x });
  if (o.back) bears.push({ at: "B", to: "A", t: o.back, r: 0.75 });
  if (o.C) { const [cb, cd, clab] = o.C; pts.push({ n: "C", at: GOB6(Bp, cb, cd), lp: cb }); lines.push({ a: "B", b: "C", arrow: true, c: "#3E7BFA", w: 1.5 }); if (clab) bears.push({ at: "B", to: "C", t: clab, r: 0.9 });
    if (o.abc) { const cw = M360B6(b + 180 - cb); angs.push(cw <= 180 ? { at: "B", from: "C", to: "A", t: o.abc } : { at: "B", from: "A", to: "C", t: o.abc }); } }
  return BEAR({ pts, lines, bears, angs, nl: 1.25, ...(o.back ? { pad: 3.4 } : {}) });
};
const COB6 = (b) => (b < 180 ? 180 - b : b - 180); // the angle at B between north and BA

const PAIRB6 = (b, la, lb = "?", x = null) => PARB6(b, { x, lab: la, back: lb });
const LINE3B6 = (b) => { const B = GOB6([0, 0], b, 2.4), C = GOB6(B, b, 2.4);
  return BEAR({ pts: [{ n: "A", at: [0, 0], north: true, lp: GAPB6([0, b]) }, { n: "B", at: B, north: true, lp: GAPB6([0, b, b + 180]) }, { n: "C", at: C, north: true, lp: GAPB6([0, b + 180]) }],
    lines: [{ a: "A", b: "B", arrow: true, c: "#3E7BFA", w: 1.5 }, { a: "B", b: "C", arrow: true, c: "#3E7BFA", w: 1.5 }], bears: [{ at: "A", to: "B", t: B3B6(b) }, { at: "B", to: "C", t: B3B6(b), r: 0.9 }], nl: 1.1 }); };
const BACKB6 = (b) => M360B6(b + 180);
const EXB6 = (a, c) => `${a === 1 ? "" : a}x${c > 0 ? ` + ${c}` : c < 0 ? ` − ${-c}` : ""}`; // "3x − 40"

// ---------- explorer: pairs of bearings ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation()); host.addEventListener("keydown", (e) => e.stopPropagation());
  const btn = (d) => `<button type="button" data-d="${d}">${d > 0 ? "+" : "−"}${Math.abs(d)}°</button>`;
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center"><span style="font-weight:800">Turn AB:</span>${btn(-30)}${btn(-10)}${btn(-5)}${btn(5)}${btn(10)}${btn(30)}<button type="button" data-rec>Record</button><button type="button" data-clr>Clear</button></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:center"><div data-pic></div><div data-why class="u6x-why" style="font-size:18px"></div></div></div>`;
  const q = (s) => host.querySelector(s); let b = 60, rows = [];
  function draw() {
    const k = BACKB6(b);
    q("[data-pic]").innerHTML = graph(PAIRB6(b, B3B6(b), B3B6(k)), 380).replace("<svg ", '<svg style="width:100%;max-height:50vh" ');
    q("[data-why]").innerHTML = `<b>B from A:</b> ${B3B6(b)}<br><b>A from B:</b> ${B3B6(k)}<br>${b < 180 ? `${b} + 180 = ${k}` : `${b} − 180 = ${k}`}` +
      (rows.length ? `<table style="margin-top:10px;border-collapse:collapse;font-size:16px"><tr><th style="padding:2px 10px">B from A</th><th style="padding:2px 10px">A from B</th><th style="padding:2px 10px">Difference</th><th style="padding:2px 10px">Total</th></tr>${rows.map(([p, r]) => `<tr><td style="padding:2px 10px">${B3B6(p)}</td><td style="padding:2px 10px">${B3B6(r)}</td><td style="padding:2px 10px">${Math.abs(r - p)}°</td><td style="padding:2px 10px">${p + r}°</td></tr>`).join("")}</table>` : "<br><br>Press <b>Record</b> to keep this pair.");
  }
  host.querySelectorAll("[data-d]").forEach((x) => (x.onclick = () => { b = M360B6(b + +x.dataset.d); draw(); }));
  q("[data-rec]").onclick = () => { if (rows.length < 8 && !rows.some((r) => r[0] === b)) rows.push([b, BACKB6(b)]); draw(); };
  q("[data-clr]").onclick = () => { rows = []; draw(); };
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  "pair of bearings": (t) => { const b = [65, 130, 250, 320][Math.floor(t / 1.4) % 4]; return { spec: PAIRB6(b, B3B6(b), B3B6(BACKB6(b))), cap: `${B3B6(b)} and ${B3B6(BACKB6(b))}: <b>180°</b> apart` }; },
  "back bearing": () => ({ spec: PAIRB6(60, "060°", "240°"), cap: "there on <b>060°</b>, back on <b>240°</b>" }),
  equation: () => ({ spec: PAIRB6(110, "x", "3x − 40"), cap: "<b>3x − 40 = x + 180</b>, so x = 110" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  flip: (t) => { const b = [65, 130, 215, 300][Math.floor(t / 1.6) % 4], back = Math.floor(t / 0.8) % 2 === 1;
    return { spec: PAIRB6(b, B3B6(b), back ? B3B6(BACKB6(b)) : null), step: back ? "the bearing back" : "the bearing there", cap: back ? `${b} ${b < 180 ? "+" : "−"} 180 = ${B3B6(BACKB6(b))}` : `B from A: ${B3B6(b)}` }; },
  algebra: (t) => { const x = [40, 70, 110, 150][Math.floor(t / 1.6) % 4]; return { spec: PAIRB6(x, "x", "x + 180"), step: `x = ${x}`, cap: `${x} and ${x + 180}: 180° apart` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const CP = [["north", 0], ["north-east", 45], ["east", 90], ["south-east", 135], ["south", 180], ["south-west", 225], ["west", 270], ["north-west", 315]];
  function make(slot, seed) {
    const R = SEEDB6(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), f5 = (a, b) => 5 * int(Math.ceil(a / 5), Math.floor(b / 5)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), BL = "Bearing (°)", XL = "x";
    const G = {
      "0-green-0": () => { const b = f5(20, 160); return { q: `Use the diagram. The bearing of B from A is ${B3B6(b)}. Find angle x.`, a: `${180 - b}°`, parts: [N(180 - b, "Angle x (°)")], graph: PAIRB6(b, null, "?", "x") }; },
      "0-green-1": () => { const b = f5(20, 160); return { q: "Use the diagram. What is the bearing of A from B?", a: B3B6(b + 180), parts: [N(b + 180, BL)], graph: PAIRB6(b, null, "?", "x") }; },
      "0-green-2": () => { const b = f5(20, 160); return { q: "Use the diagram. What is the difference between the bearing of A from B and the bearing of B from A?", a: "180°", parts: [N(180, "Difference (°)")], graph: PAIRB6(b, null, "?", "x") }; },
      "0-yellow-0": () => { const b = f5(5, 175); return { q: `The bearing of B from A is ${B3B6(b)}. Find the bearing of A from B.`, a: B3B6(b + 180), parts: [N(b + 180, BL)] }; },
      "0-yellow-1": () => { const b = f5(185, 355); return { q: `The bearing of A from B is ${B3B6(b)}. Find the bearing of B from A.`, a: B3B6(b - 180), parts: [N(b - 180, BL)] }; },
      "0-yellow-2": () => { const a = f5(10, 170), yes = R() < 0.5, d = yes ? 180 : pick([170, 175, 185, 190, 160, 200]), b = a + d; if (b >= 360) return null;
        return { q: `Are ${B3B6(a)} and ${B3B6(b)} a pair of bearings?`, a: yes ? "Yes: they differ by 180°" : `No: they differ by ${d}°`, parts: [{ t: "yn", v: yes, label: "A pair?" }] }; },
      "0-red-0": () => { const x = f5(10, 170), T = 2 * x + 180; return { q: `A bearing and its pair add up to ${T}°. What are the two bearings?`, a: `${B3B6(x)} and ${B3B6(x + 180)}`, parts: [N(x, "Smaller bearing (°)"), N(x + 180, "Larger bearing (°)")] }; },
      "0-red-1": () => { const [nm, b] = pick(CP); return { q: `P is due ${nm} of Q. What is the bearing of Q from P?`, a: B3B6(b + 180), parts: [N(BACKB6(b), BL)] }; },
      "0-red-2": () => { const k = pick([3, 4, 5, 7, 10]), x = 180 / (k - 1); return { q: `The bearing of B from A is x°, where x is less than 180. The bearing of A from B is ${k}x°. Find x.`, a: `${x}`, parts: [N(x, XL)] }; },
      "1-green-0": () => { const v = f5(10, 170); return { q: `Use the diagram. The bearing of B from A is x°. When x = ${v}, what is the bearing of A from B?`, a: B3B6(v + 180), parts: [N(v + 180, BL)], graph: PAIRB6(70, "x", "x + 180") }; },
      "1-green-1": () => { const w = f5(190, 350); return { q: `Use the diagram. The bearing of A from B is ${w}°. What is x?`, a: `${w - 180}`, parts: [N(w - 180, XL)], graph: PAIRB6(70, "x", "x + 180") }; },
      "1-green-2": () => { const x = f5(10, 170); return { q: `Use the diagram. The two bearings add up to ${2 * x + 180}°. Find x.`, a: `${x}`, parts: [N(x, XL)], graph: PAIRB6(70, "x", "x + 180") }; },
      "1-yellow-0": () => { const a = pick([2, 3]), x = f5(10, 170), c = x + 180 - a * x; if (!c || Math.abs(c) > 200) return null;
        return { q: `The bearing of B from A is x°. The bearing of A from B is (${EXB6(a, c)})°. Find x.`, a: `${x}`, parts: [N(x, XL)] }; },
      "1-yellow-1": () => { const x = f5(10, 170); return { q: `A pair of bearings add up to ${2 * x + 180}°. Find the smaller bearing.`, a: B3B6(x), parts: [N(x, "Smaller bearing (°)")] }; },
      "1-yellow-2": () => { const a = pick([2, 3, 4]), x = f5(10, 170), p = (a - 1) * x - 180; if (p <= 0 || x + p >= 180) return null;
        return { q: `The bearing of B from A is (x + ${p})°. The bearing of A from B is ${a}x°. Find x.`, a: `${x}`, parts: [N(x, XL)] }; },
      "1-red-0": () => { const [a, b] = pick([[5, 2], [6, 2], [7, 3], [9, 3], [5, 1]]), x = 180 / (a - b); return { q: `The bearing of B from A is ${a}x°. The bearing of A from B is ${b === 1 ? "" : b}x°. Find x.`, a: `${x}`, parts: [N(x, XL)] }; },
      "1-red-1": () => { const k = pick([3, 4, 5, 7, 10]), x = 180 / (k - 1); return { q: `In a pair of bearings, one is ${k} times the other. Find both bearings.`, a: `${B3B6(x)} and ${B3B6(k * x)}`, parts: [N(x, "Smaller bearing (°)"), N(k * x, "Larger bearing (°)")] }; },
      "1-red-2": () => { const b = f5(10, 350); if (b % 180 === 0) return null; return { q: `B is on a bearing of ${B3B6(b)} from A, and C is on a bearing of ${B3B6(b)} from B. What is the bearing of A from C?`, a: B3B6(b + 180), parts: [N(BACKB6(b), BL)] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Co-interior angles add up to 180°.", look: [/angle x/] }, "0-green-1": { how: 0, t: "Less than 180°: add 180°.", look: [/A from B/] },
    "0-green-2": { how: 2, t: "Subtract the smaller bearing from the larger.", look: [/difference/] }, "0-yellow-0": { how: 0, t: "Less than 180°: add 180°.", look: [/A from B/] },
    "0-yellow-1": { how: 1, t: "180° or more: subtract 180°.", look: [/B from A/] }, "0-yellow-2": { how: 2, t: "A pair differs by exactly 180°.", look: [/pair/] },
    "0-red-0": { how: 2, t: "Call them x and x + 180: they add up to 2x + 180.", look: [/add up/] }, "0-red-1": { how: 0, t: "Write the bearing of P from Q first, then the bearing back.", look: [/due/] },
    "0-red-2": { how: 2, t: "The larger = the smaller + 180.", look: [/Find x/] }, "1-green-0": { how: 0, t: "Put x into x + 180.", look: [/x =/] },
    "1-green-1": { how: 1, t: "x + 180 = the bearing of A from B.", look: [/What is x/] }, "1-green-2": { how: 2, t: "x + x + 180 = the total.", look: [/add up/] },
    "1-yellow-0": { how: 1, t: "Larger = smaller + 180: write the equation.", look: [/Find x/] }, "1-yellow-1": { how: 2, t: "2x + 180 = the total.", look: [/add up/] },
    "1-yellow-2": { how: 1, t: "Which expression is larger? Larger = smaller + 180.", look: [/Find x/] }, "1-red-0": { how: 1, t: "The larger one = the smaller one + 180.", look: [/Find x/] },
    "1-red-1": { how: 1, t: "Call them x and kx: kx = x + 180.", look: [/times/] }, "1-red-2": { how: 0, t: "A, B and C are on one straight line.", look: [/from C/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Pairs of bearings", intro: "A new question every time. Pick your level.",
  note: "Easy: the bearing back. Medium: a pair from its total. Hard: solve for x.",
  make(level) {
    const R = SEEDB6(Math.floor(Math.random() * 1e9)), f5 = (a, b) => 5 * (Math.ceil(a / 5) + Math.floor(R() * (Math.floor(b / 5) - Math.ceil(a / 5) + 1)));
    if (level === "easy") { const b = f5(5, 355); if (b === 180) return this.make(level); return { q: `The bearing of B from A is ${B3B6(b)}. Find the bearing of A from B.`, ans: BACKB6(b), work: `${b} ${b < 180 ? "+" : "−"} 180 = ${BACKB6(b)}: ${B3B6(BACKB6(b))}.` }; }
    if (level === "medium") { const x = f5(10, 170), T = 2 * x + 180; return { q: `A pair of bearings add up to ${T}°. What is the larger bearing?`, ans: x + 180, work: `x + x + 180 = ${T}, so 2x = ${T - 180} and x = ${x}. The pair is ${B3B6(x)} and ${B3B6(x + 180)}.` }; }
    for (let k = 0; k < 50; k++) { const a = 2 + Math.floor(R() * 3), x = f5(10, 170), c = x + 180 - a * x; if (!c || Math.abs(c) > 200) continue;
      return { q: `The bearing of B from A is x°. The bearing of A from B is (${EXB6(a, c)})°. Find x.`, ans: x, work: `${EXB6(a, c)} = x + 180, so ${a - 1 === 1 ? "" : a - 1}x = ${180 - c} and x = ${x}.` }; }
    return { q: "The bearing of B from A is x°. The bearing of A from B is (3x − 40)°. Find x.", ans: 110, work: "3x − 40 = x + 180, so 2x = 220 and x = 110." };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 5 and Gold 3 use these diagrams.", items: [{ label: "Practice diagrams", spec: BEARS([L.tiered.bronze[4][3].graph.bear, L.tiered.gold[2][3].graph.bear], { cols: 2, pa: 1.1 }) }] };

// ---------- Build it up: a pair from its total ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDB6(Math.floor(Math.random() * 1e9)); const x = 5 * (2 + Math.floor(R() * 33)); return { x, T: 2 * x + 180 }; };
  const s1 = (M) => ({ kind: "num", ans: M.T - 180, label: "2x = ? (°)", why: () => `${M.T} − 180`, hint: "the pair is x and x + 180, so 2x + 180 = the total" });
  const s2 = (M) => ({ kind: "num", ans: M.x, label: "x (the smaller bearing)", why: () => `${M.T - 180} ÷ 2`, hint: "halve 2x" });
  const s3 = (M) => ({ kind: "num", ans: M.x + 180, label: "The larger bearing (°)", why: () => `${M.x} + 180`, hint: "the larger = the smaller + 180" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A pair of bearings add up to ${M.T}°. Find the two bearings.`, spec: PAIRB6(70, "x", "x + 180"), steps: steps(M) }; } });
  return { 1: { title: "a pair from its total", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Take off 180", "New: 2x.", (M) => [s1(M)]), card("Halve it", "New: x.", (M) => [s1(M), s2(M)]), card("The pair", "New: the larger bearing.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
