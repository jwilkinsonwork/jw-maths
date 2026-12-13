// U12-L7 Bearing intersections: lesson-specific interactive code
const SEEDB7 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const B3B7 = (b) => String(Math.round(((b % 360) + 360) % 360)).padStart(3, "0") + "°";
const M360B7 = (b) => ((b % 360) + 360) % 360;
const GOB7 = (p, b, d) => { const v = BRG(b); return [+(p[0] + v[0] * d).toFixed(4), +(p[1] + v[1] * d).toFixed(4)]; };
const GAPB7 = (dirs) => { const d = dirs.map(M360B7).sort((a, b) => a - b); let best = -1, at = 0; d.forEach((a, i) => { const b = d[(i + 1) % d.length] + (i === d.length - 1 ? 360 : 0), g = b - a; if (g > best) { best = g; at = M360B7(a + g / 2); } }); return Math.round(at); };
const FB7 = (v) => { v = Math.round(v * 1e4) / 1e4; return String(v).replace("-", "−"); };
const LABB7 = (n, p) => `${n} (${FB7(p[0])}, ${FB7(p[1])})`;
const CO7 = (p) => `(${FB7(p[0])}, ${FB7(p[1])})`;
// where the line from p on bearing a meets the line from q on bearing b: { C, t, s } (t, s: distances along each line), or null if parallel
const MEETB7 = (p, a, q, b) => { const u = BRG(a), v = BRG(b), det = u[0] * -v[1] - u[1] * -v[0]; if (Math.abs(det) < 1e-9) return null;
  const t = ((q[0] - p[0]) * -v[1] - (q[1] - p[1]) * -v[0]) / det, s = (u[0] * (q[1] - p[1]) - u[1] * (q[0] - p[0])) / det; return { C: [+(p[0] + u[0] * t).toFixed(4), +(p[1] + u[1] * t).toFixed(4)], t, s }; };
const ADIFB7 = (x, y) => Math.abs(((x - y + 540) % 360) - 180); // the angle between two directions
// B due east of A (d apart); lines on a from A and b from B meet at C
const CROSSB7 = (a, b, o = {}) => { const d = o.d || 6, A = [0, 0], B = [d, 0], C = MEETB7(A, a, B, b).C;
  return BEAR({ pts: [{ n: "A", at: A, north: true, lp: GAPB7([0, 90, a, a / 2]) }, { n: "B", at: B, north: true, lp: GAPB7([0, 270, b, b / 2]) }, { n: "C", at: C, lp: Math.round(BRGOF([d / 2, 0], C)) }],
    lines: [{ a: "A", b: "B", c: "#8A93B0", w: 1 }, { a: "A", b: "C", arrow: true, c: "#3E7BFA", w: 1.5 }, { a: "B", b: "C", arrow: true, c: "#3E7BFA", w: 1.5 }],
    bears: [{ at: "A", to: "C", t: o.la || B3B7(a) }, { at: "B", to: "C", t: o.lb || B3B7(b), r: 0.8 }], nl: 1.6, pad: 3.2 }); };
// A and B on a square grid, lines on a from A and b from B meeting at C
const GRIDB7 = (A, B, a, b, o = {}) => { const C = MEETB7(A, a, B, b).C, all = [A, B, C], xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const x0 = Math.min(...xs) - 1, x1 = Math.max(...xs) + 1, y0 = Math.min(...ys) - 1, y1 = Math.max(...ys) + 1, showC = o.showC !== false;
  const pts = [{ n: "A", at: A, lab: LABB7("A", A), lp: GAPB7([a, a + 180, 0]) }, { n: "B", at: B, lab: LABB7("B", B), lp: GAPB7([b, 0]) }];
  if (showC) pts.push({ n: "C", at: C, lp: Math.round(BRGOF([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], C)) });
  return BEAR({ grid: { kind: "sq", x0, x1, y0, y1, axes: true }, pts, lines: [{ a: "A", b: C, c: "#3E7BFA", w: 1.5, arrow: true }, { a: "B", b: C, c: "#3E7BFA", w: 1.5, arrow: true }],
    texts: [{ at: GOB7(A, a + 22, 1.5), t: B3B7(a), c: "#E5484D", s: 0.7 }, { at: GOB7(B, b - 22, 1.5), t: B3B7(b), c: "#E5484D", s: 0.7 }],
    aspect: Math.max(1, Math.min(1.6, (x1 - x0) / Math.max(1, y1 - y0))), pad: 1.6 }); };
const PARB7 = (a) => BEAR({ pts: [{ n: "A", at: [0, 0], north: true, lp: 225 }, { n: "B", at: [6, 0], north: true, lp: 135 }], lines: [{ a: "A", b: "B", c: "#8A93B0", w: 1 }],
  rays: [{ at: "A", b: a, len: 5 }, { at: "B", b: a, len: 5 }], bears: [{ at: "A", to: a, t: B3B7(a) }, { at: "B", to: a, t: B3B7(a) }], nl: 1.6, pad: 2.4 });

// ---------- explorer: two bearings meeting ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation()); host.addEventListener("keydown", (e) => e.stopPropagation());
  const btn = (w, d) => `<button type="button" data-w="${w}" data-d="${d}">${d > 0 ? "+" : "−"}${Math.abs(d)}°</button>`;
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center"><span style="font-weight:800">Turn A:</span>${btn("a", -15)}${btn("a", -5)}${btn("a", 5)}${btn("a", 15)}<span style="font-weight:800;margin-left:10px">Turn B:</span>${btn("b", -15)}${btn("b", -5)}${btn("b", 5)}${btn("b", 15)}</div>
    <div style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px;align-items:center"><div data-pic></div><div data-why class="u6x-why" style="font-size:18px"></div></div></div>`;
  const q = (s) => host.querySelector(s); let a = 50, b = 320;
  function draw() {
    const A = [0, 0], B = [6, 0], m = MEETB7(A, a, B, b), ok = m && m.t > 1e-6 && m.s > 1e-6 && Math.hypot(...m.C) < 30;
    const spec = { pts: [{ n: "A", at: A, north: true, lp: GAPB7([0, 90, a, a / 2]) }, { n: "B", at: B, north: true, lp: GAPB7([0, 270, b, b / 2]) }], lines: [{ a: "A", b: "B", c: "#8A93B0", w: 1 }],
      bears: [{ at: "A", to: a, t: B3B7(a) }, { at: "B", to: b, t: B3B7(b), r: 0.8 }], box: [[-4, -4], [10, 6]], nl: 1.6, pad: 1.4 };
    if (ok && Math.abs(m.C[0] - 3) <= 9 && Math.abs(m.C[1]) <= 8) { spec.pts.push({ n: "C", at: m.C, lp: Math.round(BRGOF([3, 0], m.C)) }); spec.lines.push({ a: "A", b: "C", c: "#3E7BFA", w: 1.5 }, { a: "B", b: "C", c: "#3E7BFA", w: 1.5 }); }
    else spec.rays = [{ at: "A", b: a, len: 4 }, { at: "B", b: b, len: 4 }];
    q("[data-pic]").innerHTML = graph(BEAR(spec), 380).replace("<svg ", '<svg style="width:100%;max-height:50vh" ');
    let t = `<b>From A:</b> ${B3B7(a)}<br><b>From B:</b> ${B3B7(b)}<br>`;
    if (a === b) t += "The same bearing: the lines are <b>parallel</b>. They never meet.";
    else if (ok) { const pA = ADIFB7(a, 90), pB = ADIFB7(b, 270); t += `They meet <b>once</b>, at C.<br>Angle at A: ${Math.round(pA)}°<br>Angle at B: ${Math.round(pB)}°<br>Angle at C: ${Math.round(180 - pA - pB)}°`; }
    else t += "They point away from each other: they <b>never meet</b>.";
    q("[data-why]").innerHTML = t;
  }
  host.querySelectorAll("[data-w]").forEach((x) => (x.onclick = () => { if (x.dataset.w === "a") a = M360B7(a + +x.dataset.d); else b = M360B7(b + +x.dataset.d); draw(); }));
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  intersection: () => ({ spec: CROSSB7(50, 310), cap: "the two lines meet at <b>one</b> point, C" }),
  "compass point": () => ({ spec: CROSSB7(45, 315), cap: "C is <b>NE</b> of A and <b>NW</b> of B" }),
  "parallel lines": () => ({ spec: PARB7(40), cap: "the same bearing: <b>parallel</b>, they never meet" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  meet: (t) => { const a = [30, 45, 60, 70][Math.floor(t / 1.4) % 4], b = 315; const pA = 90 - a, pB = 45; return { spec: CROSSB7(a, b), step: `${B3B7(a)} and ${B3B7(b)}`, cap: `they meet once: angle C = ${180 - pA - pB}°` }; },
  grid: (t) => { const k = [2, 3, 4, 5][Math.floor(t / 1.4) % 4]; return { spec: GRIDB7([0, 0], [2 * k, 0], 45, 315), step: `B (${2 * k}, 0)`, cap: `C (${k}, ${k})` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDB7(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), f5 = (a, b) => 5 * int(Math.ceil(a / 5), Math.floor(b / 5)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), BL = "Bearing (°)", AL = "Angle (°)", XY = (p) => [N(p[0], "x"), N(p[1], "y")];
    const G = {
      "0-green-0": () => { const a = f5(15, 75), b = f5(285, 345); if (a - b + 360 < 30) return null; return { q: "Use the diagram. B is due east of A. Find angle CAB.", a: `${90 - a}°`, parts: [N(90 - a, AL)], graph: CROSSB7(a, b) }; },
      "0-green-1": () => { const a = f5(15, 75), b = f5(285, 345); if (a - b + 360 < 30) return null; return { q: "Use the diagram. B is due east of A. Find angle CBA.", a: `${b - 270}°`, parts: [N(b - 270, AL)], graph: CROSSB7(a, b) }; },
      "0-green-2": () => { const a = f5(15, 75), b = f5(285, 345), c = a - b + 360; if (c < 30) return null; return { q: "Use the diagram. B is due east of A. Find angle ACB.", a: `${c}°`, parts: [N(c, AL)], graph: CROSSB7(a, b) }; },
      "0-yellow-0": () => { const n = R() < 0.5, [pa, pb] = n ? ["north-east", "north-west"] : ["south-east", "south-west"], [ba, bb] = n ? [45, 315] : [135, 225], k = int(0, 2);
        const ask = ["the bearing of C from A", "the bearing of C from B", "angle ACB"][k], v = [ba, bb, 90][k];
        return { q: `B is due east of A. C is ${pa} of A and ${pb} of B. Find ${ask}.`, a: k < 2 ? B3B7(v) : "90°", parts: [N(v, k < 2 ? BL : AL)] }; },
      "0-yellow-1": () => { const a = f5(10, 80), b = f5(280, 350), c = a - b + 360; if (c < 20) return null; return { q: `B is due east of A. C is on a bearing of ${B3B7(a)} from A and ${B3B7(b)} from B. Find angle ACB.`, a: `${c}°`, parts: [N(c, AL)] }; },
      "0-yellow-2": () => { const a = f5(10, 80), yes = R() < 0.5, b = yes ? f5(280, 350) : a; return { q: `B is due east of A. Does a line on ${B3B7(a)} from A meet a line on ${B3B7(b)} from B?`, a: yes ? "Yes, once" : "No: they're parallel", parts: [{ t: "yn", v: yes, label: "Do they meet?" }] }; },
      "0-red-0": () => { const a = f5(40, 85), b = f5(5, a - 15); return { q: `B is due east of A. A line on ${B3B7(a)} from A meets a line on ${B3B7(b)} from B at C. Find angle ACB.`, a: `${a - b}°`, parts: [N(a - b, AL)] }; },
      "0-red-1": () => { const b = f5(280, 350), c = f5(40, 120), cab = 180 - c - (b - 270); if (cab < 10 || cab > 80) return null; const x = 90 - cab;
        return { q: `B is due east of A. C is on a bearing of x° from A and ${B3B7(b)} from B. Angle ACB = ${c}°. Find x.`, a: `${x}`, parts: [N(x, "x")] }; },
      "0-red-2": () => { const a = f5(10, 80), b = f5(a + 20, 170); return { q: `B is due north of A. C is on a bearing of ${B3B7(a)} from A and ${B3B7(b)} from B. Find angle ACB.`, a: `${b - a}°`, parts: [N(b - a, AL)] }; },
      "1-green-0": () => { const k = int(2, 5), n = R() < 0.5, C = [k, n ? k : -k]; return { q: "Use the diagram. Write the coordinates of C.", a: CO7(C), parts: XY(C), graph: GRIDB7([0, 0], [2 * k, 0], n ? 45 : 135, n ? 315 : 225) }; },
      "1-green-1": () => { const k = int(2, 5), n = R() < 0.5, v = n ? 315 : 225; return { q: "Use the diagram. What is the bearing of C from B?", a: B3B7(v), parts: [N(v, BL)], graph: GRIDB7([0, 0], [2 * k, 0], n ? 45 : 135, v) }; },
      "1-green-2": () => { const k = int(2, 5), n = R() < 0.5, v = n ? 135 : 45; return { q: "Use the diagram. What is the bearing of B from C?", a: B3B7(v), parts: [N(v, BL)], graph: GRIDB7([0, 0], [2 * k, 0], n ? 45 : 135, n ? 315 : 225) }; },
      "1-yellow-0": () => { const k = int(2, 6), n = R() < 0.5, C = [k, n ? k : -k]; return { q: `A is at (0, 0) and B is at (${2 * k}, 0). C is on a bearing of ${n ? "045°" : "135°"} from A and ${n ? "315°" : "225°"} from B. Find C.`, a: CO7(C), parts: XY(C) }; },
      "1-yellow-1": () => { const p = int(2, 8), q = int(2, 8), n = R() < 0.5, C = n ? [0, q] : [p, 0];
        return { q: `A is at (0, 0) and B is at (${p}, ${q}). C is ${n ? "due north of A and due west of B" : "due east of A and due south of B"}. Find C.`, a: CO7(C), parts: XY(C) }; },
      "1-yellow-2": () => { if (R() < 0.5) { const k = int(2, 7); return { q: `A is at (0, 0) and B is at (${k}, 0). C is on a bearing of 000° from A and 315° from B. Find C.`, a: CO7([0, k]), parts: XY([0, k]) }; }
        const p = int(1, 4), q = int(2, 7); return { q: `A is at (0, 0) and B is at (${p}, ${q}). C is on a bearing of 090° from A and 135° from B. Find C.`, a: CO7([p + q, 0]), parts: XY([p + q, 0]) }; },
      "1-red-0": () => { const a1 = int(0, 3), a2 = int(0, 3), d = int(2, 5), B = [a1 + d + int(2, 5), a2 + d], C = [a1 + d, a2 + d];
        return { q: `A is at (${a1}, ${a2}) and B is at (${B[0]}, ${B[1]}). C is on a bearing of 045° from A and 270° from B. Find C.`, a: CO7(C), parts: XY(C) }; },
      "1-red-1": () => { const k = int(2, 5), m = int(2, 5), up = R() < 0.5, D = up ? [k, k + m] : [k + m, k], v = up ? 180 : 270;
        return { q: `A is at (0, 0) and B is at (${2 * k}, 0). C is on a bearing of 045° from A and 315° from B. D is at (${D[0]}, ${D[1]}). Find the bearing of C from D.`, a: B3B7(v), parts: [N(v, BL)] }; },
      "1-red-2": () => { const p = int(1, 5), q = int(3, 8); return { q: `A is at (0, 0) and B is at (${p}, ${q}). C is on a bearing of 090° from A and 135° from B. Find C.`, a: CO7([p + q, 0]), parts: XY([p + q, 0]) }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-1"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 1, t: "Angle CAB is measured from AB (east, 090°): 90 − the bearing.", look: [/CAB/] }, "0-green-1": { how: 1, t: "Angle CBA is measured from BA (west, 270°): the bearing − 270.", look: [/CBA/] },
    "0-green-2": { how: 1, t: "Find angles CAB and CBA, then use angles in a triangle.", look: [/ACB/] }, "0-yellow-0": { how: 0, t: "NE 045°, SE 135°, SW 225°, NW 315°.", look: [/of A/] },
    "0-yellow-1": { how: 1, t: "90 − the bearing from A, and the bearing from B − 270. Then 180 − both.", look: [/ACB/] }, "0-yellow-2": { how: 2, t: "The same bearing means parallel lines.", look: [/meet/] },
    "0-red-0": { how: 2, t: "Angle at A = 90 − bearing; angle at B = 90 + bearing. C = 180 − both.", look: [/ACB/] }, "0-red-1": { how: 1, t: "Find angle CBA, then angle CAB, then x = 90 − angle CAB.", look: [/Find x/] },
    "0-red-2": { how: 1, t: "AB points north now: angle CAB is the bearing from A, angle ABC = 180 − the bearing from B.", look: [/ACB/] }, "1-green-0": { how: 0, t: "Read across, then up.", look: [/coordinates/] },
    "1-green-1": { how: 0, t: "Which compass point is the line from B?", look: [/from B/] }, "1-green-2": { how: 2, t: "The bearing back of the bearing of C from B.", look: [/from C/] },
    "1-yellow-0": { how: 0, t: "Step along both lines: 045° is 1 right, 1 up; 315° is 1 left, 1 up.", look: [/Find C/] }, "1-yellow-1": { how: 1, t: "Due north of A: x stays the same as A's. Due west of B: y stays the same as B's.", look: [/due/] },
    "1-yellow-2": { how: 1, t: "One line is straight along or up: one coordinate is fixed. Step along the other.", look: [/Find C/] }, "1-red-0": { how: 1, t: "270° from B: y stays the same as B's.", look: [/Find C/] },
    "1-red-1": { how: 2, t: "Find C first, then sketch D and C.", look: [/from D/] }, "1-red-2": { how: 1, t: "090° from A: y = 0. Step 1 right, 1 down from B.", look: [/Find C/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Where bearings meet", intro: "A new question every time. Pick your level.",
  note: "Easy: angle ACB. Medium: a missing bearing. Hard: B due north of A.",
  make(level) {
    const R = SEEDB7(Math.floor(Math.random() * 1e9)), f5 = (a, b) => 5 * (Math.ceil(a / 5) + Math.floor(R() * (Math.floor(b / 5) - Math.ceil(a / 5) + 1)));
    if (level === "easy") { const a = f5(10, 80), b = f5(280, 350), c = a - b + 360; if (c < 20) return this.make(level);
      return { q: `B is due east of A. C is on a bearing of ${B3B7(a)} from A and ${B3B7(b)} from B. Find angle ACB.`, ans: c, work: `Angle CAB = 90 − ${a} = ${90 - a}°. Angle CBA = ${b} − 270 = ${b - 270}°. Angle ACB = 180 − ${90 - a} − ${b - 270} = ${c}°.`, spec: CROSSB7(a, b) }; }
    if (level === "medium") { const b = f5(280, 350), c = f5(40, 120), cab = 180 - c - (b - 270); if (cab < 10 || cab > 80) return this.make(level);
      return { q: `B is due east of A. C is on a bearing of x° from A and ${B3B7(b)} from B. Angle ACB = ${c}°. Find x.`, ans: 90 - cab, work: `Angle CBA = ${b} − 270 = ${b - 270}°. Angle CAB = 180 − ${c} − ${b - 270} = ${cab}°. x = 90 − ${cab} = ${90 - cab}.` }; }
    const a = f5(10, 80), b = f5(a + 20, 170);
    return { q: `B is due north of A. C is on a bearing of ${B3B7(a)} from A and ${B3B7(b)} from B. Find angle ACB.`, ans: b - a, work: `Angle CAB = ${a}°. Angle ABC = 180 − ${b} = ${180 - b}°. Angle ACB = 180 − ${a} − ${180 - b} = ${b - a}°.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 2 uses this diagram.", items: [{ label: "Practice diagram", spec: L.tiered.bronze[1][3].graph }] };

// ---------- Build it up: angle ACB from two bearings ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDB7(Math.floor(Math.random() * 1e9)); for (;;) { const a = 5 * (2 + Math.floor(R() * 15)), b = 5 * (56 + Math.floor(R() * 15)); if (a - b + 360 >= 25) return { a, b }; } };
  const s1 = (M) => ({ kind: "num", ans: 90 - M.a, label: "Angle CAB (°)", why: () => `90 − ${M.a}`, hint: "AB points east (090°): 90 − the bearing from A" });
  const s2 = (M) => ({ kind: "num", ans: M.b - 270, label: "Angle CBA (°)", why: () => `${M.b} − 270`, hint: "BA points west (270°): the bearing from B − 270" });
  const s3 = (M) => ({ kind: "num", ans: M.a - M.b + 360, label: "Angle ACB (°)", why: () => `180 − ${90 - M.a} − ${M.b - 270}`, hint: "angles in a triangle add up to 180°" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `B is due east of A. C is on a bearing of ${B3B7(M.a)} from A and ${B3B7(M.b)} from B. Find angle ACB.`, spec: CROSSB7(M.a, M.b), steps: steps(M) }; } });
  return { 0: { title: "angle ACB from two bearings", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The angle at A", "New: angle CAB.", (M) => [s1(M)]), card("The angle at B", "New: angle CBA.", (M) => [s1(M), s2(M)]), card("The angle at C", "New: angle ACB.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
