// U12-L5 Bearings: finding missing angles: lesson-specific interactive code
const SEEDB5 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const B3B5 = (b) => String(Math.round(((b % 360) + 360) % 360)).padStart(3, "0") + "°";
const M360B5 = (b) => ((b % 360) + 360) % 360;
const GOB5 = (p, b, d) => { const v = BRG(b); return [+(p[0] + v[0] * d).toFixed(4), +(p[1] + v[1] * d).toFixed(4)]; };
// the middle of the widest gap between directions: where a label fits
const GAPB5 = (dirs) => { const d = dirs.map(M360B5).sort((a, b) => a - b); let best = -1, at = 0; d.forEach((a, i) => { const b = d[(i + 1) % d.length] + (i === d.length - 1 ? 360 : 0), g = b - a; if (g > best) { best = g; at = M360B5(a + g / 2); } }); return Math.round(at); };
// lines from A to named points on given bearings; bears [[name, label, r]]; angs [[from, to, label]] clockwise from → to
const STARB5 = (rays, bears = [], angs = [], r = 2.4) => { const bb = Object.fromEntries(rays), dof = (n) => (n === "N" ? 0 : bb[n]), mids = [...bears.map(([n]) => dof(n) / 2), ...angs.map(([f, t]) => dof(f) + M360B5(dof(t) - dof(f)) / 2)];
  return BEAR({ pts: [{ n: "A", at: [0, 0], north: true, lp: GAPB5([0, ...rays.map((x) => x[1]), ...mids]) }, ...rays.map(([n, b]) => ({ n, at: GOB5([0, 0], b, r), lp: b }))],
  lines: rays.map(([n]) => ({ a: "A", b: n })), bears: bears.map(([n, t, rr]) => ({ at: "A", to: n, t, r: rr || 0.9 })),
  angs: angs.map(([f, t, lab]) => ({ at: "A", from: f, to: t, t: lab, ...(bears.length ? { r: 2.7 } : {}) })), nl: 1.25 }); };
// A and B with their parallel north lines, AB on bearing b; o.x: the co-interior angle at B; o.C [bearing, length, label]; o.abc: label for angle ABC; o.back: label for the bearing of A from B
const PARB5 = (b, o = {}) => {
  const Bp = GOB5([0, 0], b, o.d || 3), x = "x" in o ? o.x : "x", pts = [{ n: "A", at: [0, 0], north: true, lp: GAPB5([0, b]) }, { n: "B", at: Bp, north: true, lp: GAPB5([0, b + 180, ...(o.C ? [o.C[0], o.C[0] / 2] : []), ...(o.back ? [M360B5(b + 180) / 2] : [])]) }];
  const lines = [{ a: "A", b: "B", arrow: true, c: "#3E7BFA", w: 1.5 }], bears = [{ at: "A", to: "B", t: o.lab || B3B5(b) }], angs = [];
  if (x) angs.push(b < 180 ? { at: "B", from: "A", to: "N", t: x } : { at: "B", from: "N", to: "A", t: x });
  if (o.back) bears.push({ at: "B", to: "A", t: o.back, r: 0.75 });
  if (o.C) { const [cb, cd, clab] = o.C; pts.push({ n: "C", at: GOB5(Bp, cb, cd), lp: cb }); lines.push({ a: "B", b: "C", arrow: true, c: "#3E7BFA", w: 1.5 }); if (clab) bears.push({ at: "B", to: "C", t: clab, r: 0.9 });
    if (o.abc) { const cw = M360B5(b + 180 - cb); angs.push(cw <= 180 ? { at: "B", from: "C", to: "A", t: o.abc } : { at: "B", from: "A", to: "C", t: o.abc }); } }
  return BEAR({ pts, lines, bears, angs, nl: 1.25 });
};
const COB5 = (b) => (b < 180 ? 180 - b : b - 180); // the angle at B between north and BA

// ---------- explorer: turn the lines ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation()); host.addEventListener("keydown", (e) => e.stopPropagation());
  const btn = (k, d) => `<button type="button" data-k="${k}" data-d="${d}">${d > 0 ? "+" : "−"}${Math.abs(d)}°</button>`;
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center"><span style="font-weight:800">B:</span>${btn("b", -10)}${btn("b", -5)}${btn("b", 5)}${btn("b", 10)}
    <span style="font-weight:800;margin-left:10px">C:</span>${btn("c", -10)}${btn("c", -5)}${btn("c", 5)}${btn("c", 10)}</div>
    <div style="display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:16px;align-items:center"><div data-pic></div><div data-why class="u6x-why" style="font-size:18px"></div></div></div>`;
  const q = (s) => host.querySelector(s); let b = 60, c = 150;
  function draw() {
    const Bp = GOB5([0, 0], b, 2.4), Cp = GOB5([0, 0], c, 2.4), diff = M360B5(c - b), bac = diff <= 180 ? diff : 360 - diff, co = COB5(b);
    const spec = BEAR({ pts: [{ n: "A", at: [0, 0], north: true, lp: GAPB5([0, b, c]) }, { n: "B", at: Bp, north: true, lp: GAPB5([0, b + 180]) }, { n: "C", at: Cp, lp: c }],
      lines: [{ a: "A", b: "B" }, { a: "A", b: "C" }], bears: [{ at: "A", to: "B", t: B3B5(b), r: 0.7 }],
      angs: [diff <= 180 ? { at: "A", from: "B", to: "C", t: `${bac}°` } : { at: "A", from: "C", to: "B", t: `${bac}°` }, b < 180 ? { at: "B", from: "A", to: "N", t: `${co}°` } : { at: "B", from: "N", to: "A", t: `${co}°` }], nl: 1.2 });
    q("[data-pic]").innerHTML = graph(spec, 380).replace("<svg ", '<svg style="width:100%;max-height:50vh" ');
    q("[data-why]").innerHTML = `<b>Bearing of B from A:</b> ${B3B5(b)}<br><b>Bearing of C from A:</b> ${B3B5(c)}<br><b>Angle BAC:</b> ${diff <= 180 ? `${Math.max(b, c)} − ${Math.min(b, c)}` : `360 − ${Math.abs(c - b)}`} = ${bac}°<br><br><b>Angle at B</b> between north and BA: ${co}°<br>${b < 180 ? `${b} + ${co} = 180: co-interior` : `the angle at A anticlockwise from north is ${360 - b}°, and ${360 - b} + ${co} = 180`}<br><b>Bearing of A from B:</b> ${B3B5(b + 180)}`;
  }
  host.querySelectorAll("[data-k]").forEach((x) => (x.onclick = () => { const d = +x.dataset.d; if (x.dataset.k === "b") b = M360B5(b + d); else c = M360B5(c + d); if (b === c) c = M360B5(c + d); draw(); }));
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  "angles at a point": (t) => { const s = Math.floor(t / 1.4) % 3, sets = [[30, 150, 250], [70, 160, 290], [10, 130, 250]][s], [p, q, r] = sets;
    return { spec: STARB5([["B", p], ["C", q], ["D", r]], [], [["B", "C", `${q - p}°`], ["C", "D", `${r - q}°`], ["D", "B", `${360 - r + p}°`]]), cap: `${q - p} + ${r - q} + ${360 - r + p} = <b>360°</b>` }; },
  "parallel lines": () => ({ spec: PARB5(65, { x: null }), cap: "the north lines at A and B are <b>parallel</b>" }),
  "co-interior angles": (t) => { const b = [70, 40, 125][Math.floor(t / 1.4) % 3]; return { spec: PARB5(b, { x: `${180 - b}°` }), cap: `${b} + ${180 - b} = <b>180°</b>` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  sweep: (t) => { const c = 40 + ((Math.floor(t * 30) % 300) + 300) % 300, d = M360B5(c - 40), a = d <= 180 ? d : 360 - d;
    return { spec: STARB5([["B", 40], ["C", c]], [["B", "040°", 0.75]], [d <= 180 ? ["B", "C", `${a}°`] : ["C", "B", `${a}°`]]), step: `C on ${B3B5(c)}`, cap: `angle BAC = ${a}°` }; },
  cshape: (t) => { const b = [70, 40, 125, 150][Math.floor(t / 1.6) % 4], back = Math.floor(t / 0.8) % 2 === 1;
    return { spec: PARB5(b, { x: `${180 - b}°`, back: back ? B3B5(b + 180) : null }), step: back ? "the bearing back" : "co-interior angles", cap: back ? `360 − ${180 - b} = ${B3B5(b + 180)}` : `${b} + ${180 - b} = 180` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDB5(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), f5 = (a, b) => 5 * int(Math.ceil(a / 5), Math.floor(b / 5)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), BL = "Bearing (°)", AL = (n) => `Angle ${n} (°)`;
    const three = () => { const a = f5(20, 60), d1 = f5(60, 110), d2 = f5(80, 130); if (a + d1 + d2 > 340) return null; return { a, c: a + d1, d: a + d1 + d2, g: STARB5([["B", a], ["C", a + d1], ["D", a + d1 + d2]], [], [["N", "B", `${a}°`], ["B", "C", `${d1}°`], ["C", "D", `${d2}°`]]) }; };
    const G = {
      "0-green-0": () => { const T = three(); return T && { q: `Use the diagram. The angle from north to B is ${T.a}°. What is the bearing of B from A?`, a: B3B5(T.a), parts: [N(T.a, BL)], graph: T.g }; },
      "0-green-1": () => { const T = three(); return T && { q: "Use the diagram. What is the bearing of C from A?", a: B3B5(T.c), parts: [N(T.c, BL)], graph: T.g }; },
      "0-green-2": () => { const T = three(); return T && { q: "Use the diagram. What is the bearing of D from A?", a: B3B5(T.d), parts: [N(T.d, BL)], graph: T.g }; },
      "0-yellow-0": () => { const p = f5(10, 170), d = f5(40, 175), q = p + d; return { q: `The bearings of P and Q from O are ${B3B5(p)} and ${B3B5(q)}. Find angle POQ.`, a: `${d}°`, parts: [N(d, AL("POQ"))] }; },
      "0-yellow-1": () => { const b = f5(10, 200), a = f5(30, 120); if (b + a >= 360) return null; return { q: `The bearing of B from A is ${B3B5(b)}. Angle BAC = ${a}°, with C clockwise from B. Find the bearing of C from A.`, a: B3B5(b + a), parts: [N(b + a, BL)] }; },
      "0-yellow-2": () => { const b = f5(10, 80), a = b + f5(10, 90), v = 360 + b - a; return { q: `The bearing of B from A is ${B3B5(b)}. Angle BAC = ${a}°, with C anticlockwise from B. Find the bearing of C from A.`, a: B3B5(v), parts: [N(v, BL)] }; },
      "0-red-0": () => { const p = f5(10, 70), q = f5(280, 340), v = p + 360 - q; return { q: `From a lighthouse, ship P is on ${B3B5(p)} and ship Q is on ${B3B5(q)}. Find the angle between the two ships, as seen from the lighthouse.`, a: `${v}°`, parts: [N(v, AL("between them"))] }; },
      "0-red-1": () => { const b = f5(5, 110); return { q: `Lines from A to B, C and D split the angles at A into three equal angles. B is on ${B3B5(b)} and C is on ${B3B5(b + 120)}. What is the bearing of D from A?`, a: B3B5(b + 240), parts: [N(b + 240, BL)] }; },
      "0-red-2": () => { const b = f5(20, 160); return { q: `The bearing of B from A is ${B3B5(b)}. The north lines at A and B are parallel. What is the bearing of A from B?`, a: B3B5(b + 180), parts: [N(b + 180, BL)] }; },
      "1-green-0": () => { const b = f5(30, 80), abc = f5(50, 130), c = b + 180 - abc; return { q: `Use the diagram. The bearing of B from A is ${B3B5(b)}. Find angle x.`, a: `${180 - b}°`, parts: [N(180 - b, AL("x"))], graph: PARB5(b, { C: [c, 2.6, B3B5(c)] }) }; },
      "1-green-1": () => { const b = f5(30, 80), abc = f5(50, 130), c = b + 180 - abc; return { q: "Use the diagram. What is the bearing of A from B?", a: B3B5(b + 180), parts: [N(b + 180, BL)], graph: PARB5(b, { C: [c, 2.6, B3B5(c)] }) }; },
      "1-green-2": () => { const b = f5(30, 80), abc = f5(50, 130), c = b + 180 - abc; return { q: `Use the diagram. The bearing of C from B is ${B3B5(c)}. Find angle ABC.`, a: `${abc}°`, parts: [N(abc, AL("ABC"))], graph: PARB5(b, { C: [c, 2.6, B3B5(c)] }) }; },
      "1-yellow-0": () => { const b = f5(10, 170); return { q: `The bearing of Q from P is ${B3B5(b)}. Find the bearing of P from Q.`, a: B3B5(b + 180), parts: [N(b + 180, BL)] }; },
      "1-yellow-1": () => { const b = f5(20, 170); return { q: `The bearing of B from A is ${B3B5(b)}. Find the angle at B between north and the line BA.`, a: `${180 - b}°`, parts: [N(180 - b, AL("at B"))] }; },
      "1-yellow-2": () => { const b = f5(20, 90), abc = f5(40, 130), c = b + 180 - abc; return { q: `The bearing of B from A is ${B3B5(b)}. The bearing of C from B is ${B3B5(c)}. Find angle ABC.`, a: `${abc}°`, parts: [N(abc, AL("ABC"))] }; },
      "1-red-0": () => { const x = f5(190, 350); return { q: `The bearing of A from B is ${B3B5(x)}. Find the bearing of B from A.`, a: B3B5(x - 180), parts: [N(x - 180, BL)] }; },
      "1-red-1": () => { const b1 = f5(20, 90), t = f5(60, 130); return { q: `A ship sails from P on ${B3B5(b1)} to Q, then turns and sails on ${B3B5(b1 + t)} to R. Through what angle does the ship turn at Q?`, a: `${t}°`, parts: [N(t, AL("of the turn"))] }; },
      "1-red-2": () => { const A = f5(40, 80), B = f5(40, 80), C = 180 - A - B; if (C < 35) return null; const b1 = f5(20, 100), b2 = M360B5(b1 + 180 - B), b3 = M360B5(b2 + 180 - C);
        return { q: `The bearing of B from A is ${B3B5(b1)}, the bearing of C from B is ${B3B5(b2)} and the bearing of A from C is ${B3B5(b3)}. Find angle BCA.`, a: `${C}°`, parts: [N(C, AL("BCA"))] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "A bearing is the angle clockwise from north.", look: [/north to B/] }, "0-green-1": { how: 1, t: "Add angle BAC to the bearing of B.", look: [/bearing of C/] },
    "0-green-2": { how: 1, t: "Add angle CAD to the bearing of C.", look: [/bearing of D/] }, "0-yellow-0": { how: 0, t: "Subtract the smaller bearing from the larger.", look: [/angle POQ/] },
    "0-yellow-1": { how: 1, t: "Clockwise: add the angle.", look: [/clockwise/] }, "0-yellow-2": { how: 2, t: "Anticlockwise: subtract. Negative? Add 360.", look: [/anticlockwise/] },
    "0-red-0": { how: 2, t: "Go through north: from Q round to north, then on to P.", look: [/angle between/] }, "0-red-1": { how: 1, t: "Angles at a point add up to 360°: three equal angles.", look: [/three equal/] },
    "0-red-2": { how: 1, t: "Sketch the north line at B: co-interior angles add up to 180°.", look: [/parallel/] }, "1-green-0": { how: 0, t: "Co-interior angles add up to 180°.", look: [/angle x/] },
    "1-green-1": { how: 1, t: "Clockwise from north at B round to BA: 360 − x.", look: [/A from B/] }, "1-green-2": { how: 2, t: "Bearing of A from B, minus the bearing of C from B.", look: [/ABC/] },
    "1-yellow-0": { how: 1, t: "Add 180°, or subtract it if the bearing is 180° or more.", look: [/P from Q/] }, "1-yellow-1": { how: 0, t: "Co-interior angles: 180 − the bearing.", look: [/at B/] },
    "1-yellow-2": { how: 2, t: "Back bearing of A from B first.", look: [/ABC/] }, "1-red-0": { how: 1, t: "It's more than 180°: subtract 180°.", look: [/B from A/] },
    "1-red-1": { how: 2, t: "The turn is the change in bearing.", look: [/turn/] }, "1-red-2": { how: 2, t: "At C: the bearing of B from C is the back bearing of the second leg.", look: [/BCA/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Missing angles", intro: "A new question every time. Pick your level.",
  note: "Easy: the angle between two bearings. Medium: a bearing past north. Hard: the angle at a turn.",
  make(level) {
    const R = SEEDB5(Math.floor(Math.random() * 1e9)), f5 = (a, b) => 5 * (Math.ceil(a / 5) + Math.floor(R() * (Math.floor(b / 5) - Math.ceil(a / 5) + 1)));
    if (level === "easy") { const p = f5(10, 170), d = f5(40, 175); return { q: `The bearings of B and C from A are ${B3B5(p)} and ${B3B5(p + d)}. Find angle BAC.`, ans: d, work: `${p + d} − ${p} = ${d}°.` }; }
    if (level === "medium") { const b = f5(10, 80), a = b + f5(10, 90), v = 360 + b - a; return { q: `The bearing of B from A is ${B3B5(b)}. Angle BAC = ${a}°, with C anticlockwise from B. Find the bearing of C from A.`, ans: v, work: `${b} − ${a} = ${b - a}: past north, so ${b - a} + 360 = ${v}: ${B3B5(v)}.` }; }
    const b = f5(20, 160), abc = f5(40, 140), c = M360B5(b + 180 - abc);
    return { q: `The bearing of B from A is ${B3B5(b)}. The bearing of C from B is ${B3B5(c)}. Find angle ABC.`, ans: abc, work: `The bearing of A from B is ${b} + 180 = ${b + 180}°. ${b + 180} − ${c} = ${abc}°.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagram", sub: "Bronze 5 uses this diagram.", items: [{ label: "Bronze 5", spec: L.tiered.bronze[4][3].graph }] };

// ---------- Build it up: the angle at a turn ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDB5(Math.floor(Math.random() * 1e9)), f5 = (a, b) => 5 * (Math.ceil(a / 5) + Math.floor(R() * (Math.floor(b / 5) - Math.ceil(a / 5) + 1))); const b = f5(30, 90), abc = f5(50, 130); return { b, abc, c: b + 180 - abc }; };
  const s1 = (M) => ({ kind: "num", ans: 180 - M.b, label: "Angle x at B (°)", why: () => `180 − ${M.b}`, hint: "co-interior angles add up to 180°" });
  const s2 = (M) => ({ kind: "num", ans: M.b + 180, label: "Bearing of A from B (°)", why: () => `360 − ${180 - M.b}, or ${M.b} + 180`, hint: "clockwise from north at B, round to BA" });
  const s3 = (M) => ({ kind: "num", ans: M.abc, label: "Angle ABC (°)", why: () => `${M.b + 180} − ${M.c}`, hint: "the bearing of A from B minus the bearing of C from B" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `The bearing of B from A is ${B3B5(M.b)}. The bearing of C from B is ${B3B5(M.c)}. Find angle ABC.`, spec: PARB5(M.b, { C: [M.c, 2.6, B3B5(M.c)] }), steps: steps(M) }; } });
  return { 1: { title: "the angle at a turn", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Co-interior", "New: the angle x at B.", (M) => [s1(M)]), card("The bearing back", "New: the bearing of A from B.", (M) => [s1(M), s2(M)]), card("Angle ABC", "New: the difference.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
