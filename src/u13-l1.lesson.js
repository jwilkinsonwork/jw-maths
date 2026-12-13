// U13-L1 Anatomy of a circle: lesson-specific interactive code
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NC1 = (v) => { v = Math.round(v * 100) / 100; return String(v); };
const BLUEC1 = "#3E7BFA", REDC1 = "#E5484D", TEALC1 = "#0F9D8A";
// a circle centre O with some of: radius OA, diameter BC, chord DE, tangent at F, sector, segment, arc. lab: { part: label }
const ANATC1 = (parts, lab = {}, names = true) => { const R = 4, O = [0, 0], pts = [{ n: "O", at: O, lp: 250 }], segs = [], x = {}, nm = (n) => (names ? n : "");
  if (parts.includes("radius")) { pts.push({ n: "A", at: OC(O, R, 25), lp: 25, lab: nm("A") }); segs.push({ a: "O", b: "A", c: BLUEC1, w: 1.6, t: lab.radius, side: -1 }); }
  if (parts.includes("diameter")) { pts.push({ n: "B", at: OC(O, R, 120), lp: 120, lab: nm("B") }, { n: "C", at: OC(O, R, 300), lp: 300, lab: nm("C") }); segs.push({ a: "B", b: "C", c: REDC1, w: 1.6, t: lab.diameter, side: 1, tf: 0.7 }); }
  if (parts.includes("chord")) { pts.push({ n: "D", at: OC(O, R, 195), lp: 195, lab: nm("D") }, { n: "E", at: OC(O, R, 255), lp: 255, lab: nm("E") }); segs.push({ a: "D", b: "E", c: TEALC1, w: 1.6, t: lab.chord, side: 1 }); }
  if (parts.includes("tangent")) { const F = OC(O, R, 65); pts.push({ n: "F", at: F, lp: 65, lab: nm("F") }); segs.push({ a: OC(F, 2.6, 155), b: OC(F, 2.6, 335), c: "#8B5CF6", w: 1.6, t: lab.tangent, side: -1 }); }
  if (parts.includes("sector")) (x.sectors = x.sectors || []).push({ c: "O", r: R, from: 130, to: 190, t: lab.sector });
  if (parts.includes("segment")) (x.csegs = x.csegs || []).push({ c: "O", r: R, from: 280, to: 20, t: lab.segment });
  if (parts.includes("arc")) (x.arcs = x.arcs || []).push({ c: "O", r: R, from: 340, to: 20, t: lab.arc });
  return CIRC({ circles: [{ c: "O", r: R }], pts, segs, pad: 1.8, ...x }); };
// circle centre O; A, B on the circle with angle AOB = theta, chord AB at the top
const TRIC1 = (theta, o = {}) => { const R = 4, O = [0, 0], [on, an, bn] = o.names || ["O", "A", "B"], A = OC(O, R, 90 + theta / 2), B = OC(O, R, 90 - theta / 2), tk = o.ticks === false ? 0 : 1;
  const angs = []; if (o.atO) angs.push({ at: on, a: an, b: bn, t: o.atO, c: REDC1 }); if (o.atA) angs.push({ at: an, a: on, b: bn, t: o.atA }); if (o.atB) angs.push({ at: bn, a: on, b: an, t: o.atB });
  return CIRC({ circles: [{ c: on, r: R }], pts: [{ n: on, at: O, lp: 270 }, { n: an, at: A, lp: 90 + theta / 2 }, { n: bn, at: B, lp: 90 - theta / 2 }],
    segs: [{ a: on, b: an, c: BLUEC1, w: 1.4, ticks: tk, t: o.r, side: 1 }, { a: on, b: bn, c: BLUEC1, w: 1.4, ticks: tk }, { a: an, b: bn, c: TEALC1, w: 1.4, t: o.ab, side: 1 }], angs, pad: 1.8 }); };
// two circles of radius r through each other's centres A and B, crossing at C (and D)
const TWOC1 = (r, o = {}) => { const h = (r * Math.sqrt(3)) / 2, segs = [{ a: "A", b: "B", c: BLUEC1, w: 1.3 }, { a: "A", b: "C", c: BLUEC1, w: 1.3 }, { a: "B", b: "C", c: BLUEC1, w: 1.3 }];
  if (o.rh) segs.push({ a: "A", b: "D", c: BLUEC1, w: 1.3 }, { a: "B", b: "D", c: BLUEC1, w: 1.3 });
  return CIRC({ circles: [{ c: "A", r }, { c: "B", r }], pts: [{ n: "A", at: [0, 0], lp: 180 }, { n: "B", at: [r, 0], lp: 0 }, { n: "C", at: [r / 2, h], lp: 90 }, { n: "D", at: [r / 2, -h], lp: 270 }], segs, pad: 1.6, aspect: 1.35 }); };
const ROWC1 = (n, d) => { const r = d / 2, W = n * d;
  return CIRC({ circles: Array.from({ length: n }, (_, i) => ({ c: [r + i * d, r], r, col: BLUEC1 })), segs: [[[0, 0], [W, 0]], [[W, 0], [W, d]], [[W, d], [0, d]], [[0, d], [0, 0]]].map(([a, b]) => ({ a, b, w: 1.2 })), pad: 1.2, aspect: Math.min(2.4, Math.max(1.2, n * 0.8)) }); };

// ---------- explorer: two radii and a chord ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation()); host.addEventListener("keydown", (e) => e.stopPropagation());
  const B = (k, t) => `<button type="button" data-k="${k}">${t}</button>`;
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center"><span style="font-weight:800">Move A:</span>${B("a-10", "−10°")}${B("a10", "+10°")}<span style="font-weight:800;margin-left:8px">Move B:</span>${B("b-10", "−10°")}${B("b10", "+10°")}<span style="font-weight:800;margin-left:8px">Radius:</span>${B("r-1", "−1")}${B("r1", "+1")}</div>
    <div style="display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:center"><div data-pic></div><div data-why class="u6x-why" style="font-size:18px"></div></div></div>`;
  const q = (s) => host.querySelector(s); let a = 125, b = 55, r = 5;
  function draw() {
    const O = [0, 0], A = OC(O, r, a), Bp = OC(O, r, b); let th = (((a - b) % 360) + 360) % 360; if (th > 180) th = 360 - th;
    const ab = 2 * r * Math.sin((th * Math.PI) / 360), base = (180 - th) / 2, flat = Math.abs(th - 180) < 1e-6;
    const spec = CIRC({ circles: [{ c: "O", r }], pts: [{ n: "O", at: O, lp: (a + b) / 2 + 180 }, { n: "A", at: A, lp: a }, { n: "B", at: Bp, lp: b }],
      segs: [{ a: "O", b: "A", c: BLUEC1, w: 1.4, ticks: 1 }, { a: "O", b: "B", c: BLUEC1, w: 1.4, ticks: 1 }, { a: "A", b: "B", c: TEALC1, w: 1.4 }],
      angs: flat ? [] : [{ at: "O", a: "A", b: "B", t: `${Math.round(th)}°`, c: REDC1 }, { at: "A", a: "O", b: "B", t: `${NC1(base)}°`, r: 0.9 }, { at: "B", a: "O", b: "A", t: `${NC1(base)}°`, r: 0.9 }], box: [[-5.6, -5.6], [5.6, 5.6]], pad: 1.4 });
    q("[data-pic]").innerHTML = graph(spec, 440).replace("<svg ", '<svg style="width:100%;max-height:52vh" ');
    q("[data-why]").innerHTML = `<b>OA = OB = ${r}</b> (radii)<br><b>AB:</b> ${NC1(ab)}<br><br><b>Angle AOB:</b> ${Math.round(th)}°<br>` +
      (flat ? "A, O and B are in a straight line: AB is a <b>diameter</b>, 2 × " + r + " = " + 2 * r + "." : `<b>Angle OAB:</b> ${NC1(base)}°<br><b>Angle OBA:</b> ${NC1(base)}°`);
  }
  host.querySelectorAll("[data-k]").forEach((x) => (x.onclick = () => { const k = x.dataset.k, v = +k.slice(1);
    if (k[0] === "a") { const n = a + v; if ((((n - b) % 360) + 360) % 360 !== 0) a = n; } if (k[0] === "b") { const n = b + v; if ((((a - n) % 360) + 360) % 360 !== 0) b = n; }
    if (k[0] === "r") r = Math.max(3, Math.min(5, r + v)); draw(); }));
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  radius: () => ({ spec: ANATC1(["radius"], { radius: "radius" }), cap: "from the <b>centre</b> to the circle" }),
  diameter: () => ({ spec: ANATC1(["diameter"], { diameter: "diameter" }), cap: "across, through the centre: <b>2 radii</b>" }),
  chord: () => ({ spec: ANATC1(["chord", "diameter"], { chord: "chord", diameter: "longest chord" }, false), cap: "joins two points on the circle" }),
  arc: () => ({ spec: ANATC1(["arc"], { arc: "arc" }), cap: "<b>part</b> of the circumference" }),
  "isosceles triangle": () => ({ spec: TRIC1(60, { atA: "60°", atB: "60°" }), cap: "OA = OB, so the base angles are equal" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  parts: (t) => { const p = ["radius", "diameter", "chord", "arc", "sector", "segment", "tangent"][Math.floor(t / 1.3) % 7]; return { spec: ANATC1([p], { [p]: p }, false), step: p, cap: `a <b>${p}</b>` }; },
  radii: (t) => { const th = [40, 70, 100, 140][Math.floor(t / 1.5) % 4]; return { spec: TRIC1(th, { atO: `${th}°`, atA: `${(180 - th) / 2}°`, atB: `${(180 - th) / 2}°` }), step: `angle AOB = ${th}°`, cap: `base angles: (180 − ${th}) ÷ 2 = ${(180 - th) / 2}°` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const LINES = ["A radius", "A diameter", "A chord", "A tangent"], REGS = ["A sector", "A segment", "An arc"];
  const LET = [["O", "A", "B"], ["O", "P", "Q"], ["O", "X", "Y"], ["O", "M", "N"], ["O", "R", "S"]];
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], half = (a, b) => int(2 * a, 2 * b) / 2;
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), CM = "Length (cm)", AN = "Angle (°)";
    const G = {
      "0-green-0": () => { const k = int(0, 2), nm = [["OA", "radius"], ["BC", "diameter"], ["DE", "chord"]][k]; return { q: `Use the diagram. O is the centre. What is the line ${nm[0]} called?`, a: LINES[k], parts: [{ t: "choice", opts: LINES, v: k, label: "It is…" }], graph: ANATC1(["radius", "diameter", "chord"]) }; },
      "0-green-1": () => { const k = int(0, 2), part = ["sector", "segment", "arc"][k]; return { q: k === 2 ? "Use the diagram. What is the red curve called?" : "Use the diagram. What is the shaded part called?", a: REGS[k], parts: [{ t: "choice", opts: REGS, v: k, label: "It is…" }], graph: ANATC1([part]) }; },
      "0-green-2": () => { const r = half(2, 12); return { q: `Use the diagram. O is the centre and the radius OA is ${NC1(r)} cm. Find the diameter.`, a: `${NC1(2 * r)} cm`, parts: [N(2 * r, CM)], graph: ANATC1(["radius", "diameter"], { radius: `${NC1(r)} cm` }) }; },
      "0-yellow-0": () => { const r = half(3, 20); return { q: `A circle has radius ${NC1(r)} cm. Find its diameter.`, a: `${NC1(2 * r)} cm`, parts: [N(2 * r, CM)] }; },
      "0-yellow-1": () => { const d = int(5, 40); return { q: `A circle has diameter ${d} cm. Find its radius.`, a: `${NC1(d / 2)} cm`, parts: [N(d / 2, CM)] }; },
      "0-yellow-2": () => { const r = half(3, 10), d = 2 * r, c = pick([d - 2, d - 1, d - 0.5, d + 0.5, d + 1, d + 2]), yes = c <= d;
        return { q: `A circle has radius ${NC1(r)} cm. Can a chord be ${NC1(c)} cm long?`, a: yes ? `Yes: the longest chord is ${NC1(d)} cm` : `No: the longest chord is ${NC1(d)} cm`, parts: [{ t: "yn", v: yes, label: "Can it?" }] }; },
      "0-red-0": () => { const r1 = int(2, 6), r2 = int(r1 + 2, 14), useD = R() < 0.5; return { q: `Two circles have the same centre. The small one has radius ${r1} cm. The big one has ${useD ? `diameter ${2 * r2}` : `radius ${r2}`} cm. How far apart are the two circles?`, a: `${r2 - r1} cm`, parts: [N(r2 - r1, CM)] }; },
      "0-red-1": () => { const n = int(2, 6), d = int(2, 9), useR = R() < 0.5, per = R() < 0.5, ans = per ? 2 * (n * d + d) : n * d;
        return { q: `${["", "", "Two", "Three", "Four", "Five", "Six"][n]} circles, each of ${useR ? `radius ${NC1(d / 2)}` : `diameter ${d}`} cm, sit in a row, touching, inside a rectangle that fits them exactly. Find the ${per ? "perimeter" : "length"} of the rectangle.`, a: `${ans} cm`, parts: [N(ans, CM)] }; },
      "0-red-2": () => { const c = int(5, 30); return { q: `The longest chord of a circle is ${c} cm. Find the radius.`, a: `${NC1(c / 2)} cm`, parts: [N(c / 2, CM)] }; },
      "1-green-0": () => { const [o, a, b] = pick(LET), k = int(0, 2), opts = [`${o}${a} and ${o}${b}`, `${o}${a} and ${a}${b}`, `${o}${b} and ${a}${b}`]; return { q: `Use the diagram. ${o} is the centre. Which two sides of triangle ${o}${a}${b} are equal?`, a: opts[0], parts: [{ t: "choice", opts, v: 0, label: "Equal sides" }], graph: TRIC1(int(4, 14) * 10, { names: [o, a, b] }) }; },
      "1-green-1": () => { const th = int(2, 16) * 10; return { q: `Use the diagram. O is the centre. Angle AOB = ${th}°. Find angle OAB.`, a: `${(180 - th) / 2}°`, parts: [N((180 - th) / 2, AN)], graph: TRIC1(th, { atO: `${th}°`, atA: "?" }) }; },
      "1-green-2": () => { const r = int(3, 12), ab = int(2, 2 * r - 1); return { q: `Use the diagram. O is the centre. The radius is ${r} cm and AB is ${ab} cm. Find the perimeter of triangle OAB.`, a: `${2 * r + ab} cm`, parts: [N(2 * r + ab, CM)], graph: TRIC1((360 / Math.PI) * Math.asin(ab / (2 * r)), { r: `${r} cm`, ab: `${ab} cm` }) }; },
      "1-yellow-0": () => { const th = int(2, 34) * 5; if (th % 2) return null; return { q: `O is the centre. Angle AOB = ${th}°. Find angle OAB.`, a: `${(180 - th) / 2}°`, parts: [N((180 - th) / 2, AN)] }; },
      "1-yellow-1": () => { const b = int(2, 17) * 5; return { q: `O is the centre. Angle OAB = ${b}°. Find angle AOB.`, a: `${180 - 2 * b}°`, parts: [N(180 - 2 * b, AN)] }; },
      "1-yellow-2": () => { const r = int(3, 15), ab = int(2, 2 * r - 1); return { q: `O is the centre. The radius is ${r} cm and triangle OAB has perimeter ${2 * r + ab} cm. Find AB.`, a: `${ab} cm`, parts: [N(ab, CM)] }; },
      "1-red-0": () => { const r = half(2, 12); return R() < 0.5 ? { q: `A regular hexagon has its six corners on a circle of radius ${NC1(r)} cm. Find the perimeter of the hexagon.`, a: `${NC1(6 * r)} cm`, parts: [N(6 * r, CM)] }
        : { q: `A regular hexagon has perimeter ${NC1(6 * r)} cm. Its six corners are on a circle. Find the radius of the circle.`, a: `${NC1(r)} cm`, parts: [N(r, CM)] }; },
      "1-red-1": () => { const r = half(2, 10), k = int(0, 2), t = `Two circles of radius ${NC1(r)} cm pass through each other's centres A and B. They cross at C and D.`;
        return [{ q: `${t} Find the perimeter of ACBD.`, a: `${NC1(4 * r)} cm`, parts: [N(4 * r, CM)] }, { q: `${t} Find the perimeter of triangle ABC.`, a: `${NC1(3 * r)} cm`, parts: [N(3 * r, CM)] }, { q: `${t} Find angle CAD.`, a: "120°", parts: [N(120, AN)] }][k]; },
      "1-red-2": () => { const x = int(5, 16) * 10, y = int(5, 16) * 10; if (x + y >= 340 || x + y <= 180) return null;
        return { q: `O is the centre. A, B and C are on the circle, with O inside triangle ABC. Angle AOB = ${x}° and angle BOC = ${y}°. Find angle ABC.`, a: `${(180 - x) / 2 + (180 - y) / 2}°`, parts: [N((180 - x) / 2 + (180 - y) / 2, AN)] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 1, t: "Through the centre? From the centre? Both ends on the circle?", look: [/called/] }, "0-green-1": { how: 1, t: "A sector is a slice between two radii; a segment is cut off by a chord; an arc is part of the circle.", look: [/called/] },
    "0-green-2": { how: 0, t: "The diameter is 2 radii.", look: [/diameter/] }, "0-yellow-0": { how: 0, t: "Diameter = 2 × radius.", look: [/diameter/] },
    "0-yellow-1": { how: 0, t: "Radius = diameter ÷ 2.", look: [/radius/] }, "0-yellow-2": { how: 2, t: "The longest chord is the diameter.", look: [/chord/] },
    "0-red-0": { how: 0, t: "Both radii start at the centre: subtract them.", look: [/apart/] }, "0-red-1": { how: 0, t: "Each circle takes up one diameter of the length; the width is one diameter.", look: [/rectangle/] },
    "0-red-2": { how: 2, t: "The longest chord is the diameter.", look: [/radius/] }, "1-green-0": { how: 0, t: "Which sides go from the centre to the circle?", look: [/equal/] },
    "1-green-1": { how: 0, t: "Take angle AOB from 180°, then halve it.", look: [/OAB/] }, "1-green-2": { how: 1, t: "Two radii plus the chord.", look: [/perimeter/] },
    "1-yellow-0": { how: 0, t: "(180 − angle AOB) ÷ 2.", look: [/OAB/] }, "1-yellow-1": { how: 0, t: "Angle OBA is the same as angle OAB.", look: [/AOB/] },
    "1-yellow-2": { how: 1, t: "Take the two radii off the perimeter.", look: [/Find AB/] }, "1-red-0": { how: 2, t: "The hexagon splits into 6 equilateral triangles: each side is a radius.", look: [/hexagon/] },
    "1-red-1": { how: 2, t: "AB, AC, BC, AD and BD are all radii.", look: [/radius/] }, "1-red-2": { how: 0, t: "Find the base angles in triangles OAB and OBC, then add the two at B.", look: [/ABC/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Anatomy of a circle", intro: "A new question every time. Pick your level.",
  note: "Easy: radius and diameter. Medium: base angles. Hard: an angle made of two triangles.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const r = int(6, 40) / 2; return R() < 0.5 ? { q: `A circle has radius ${NC1(r)} cm. Find its diameter, in cm.`, ans: 2 * r, work: `2 × ${NC1(r)} = ${NC1(2 * r)} cm.` } : { q: `A circle has diameter ${NC1(2 * r)} cm. Find its radius, in cm.`, ans: r, work: `${NC1(2 * r)} ÷ 2 = ${NC1(r)} cm.` }; }
    if (level === "medium") { const th = int(1, 17) * 10; return { q: `O is the centre. Angle AOB = ${th}°. Find angle OAB.`, ans: (180 - th) / 2, work: `OA = OB, so the base angles are equal: (180 − ${th}) ÷ 2 = ${(180 - th) / 2}°.`, spec: TRIC1(th, { atO: `${th}°`, atA: "?" }) }; }
    for (;;) { const x = int(5, 16) * 10, y = int(5, 16) * 10; if (x + y >= 340 || x + y <= 180) continue;
      return { q: `O is the centre. A, B and C are on the circle, with O inside triangle ABC. Angle AOB = ${x}° and angle BOC = ${y}°. Find angle ABC.`, ans: (180 - x) / 2 + (180 - y) / 2, work: `Angle OBA = (180 − ${x}) ÷ 2 = ${(180 - x) / 2}°. Angle OBC = (180 − ${y}) ÷ 2 = ${(180 - y) / 2}°. Angle ABC = ${(180 - x) / 2 + (180 - y) / 2}°.` }; }
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 2, Silver 5 and Gold 2 use these diagrams.", items: [
  { label: "Bronze 2", spec: L.tiered.bronze[1][3].graph }, { label: "Silver 5", spec: L.tiered.silver[4][3].graph }, { label: "Gold 2", spec: L.tiered.gold[1][3].graph }] };

// ---------- Build it up: base angles ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)); return { th: (2 + Math.floor(R() * 15)) * 10 }; };
  const s1 = (M) => ({ kind: "num", ans: 180 - M.th, label: "The two base angles together (°)", why: () => `180 − ${M.th}`, hint: "angles in a triangle add up to 180°" });
  const s2 = (M) => ({ kind: "num", ans: (180 - M.th) / 2, label: "Angle OAB (°)", why: () => `${180 - M.th} ÷ 2`, hint: "OA = OB, so the two base angles are equal" });
  const s3 = (M) => ({ kind: "num", ans: (180 - M.th) / 2, label: "Angle OBA (°)", why: () => "the same as angle OAB", hint: "base angles of an isosceles triangle are equal" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `O is the centre. Angle AOB = ${M.th}°. Find angles OAB and OBA.`, spec: TRIC1(M.th, { atO: `${M.th}°` }), steps: steps(M) }; } });
  return { 1: { title: "base angles", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("What's left", "New: 180 − angle AOB.", (M) => [s1(M)]), card("Share it", "New: angle OAB.", (M) => [s1(M), s2(M)]), card("The other one", "New: angle OBA.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
