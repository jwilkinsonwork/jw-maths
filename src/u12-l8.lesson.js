// U12-L8 Bearings and loci: lesson-specific interactive code
const SEEDB8 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const B3B8 = (b) => String(Math.round(((b % 360) + 360) % 360)).padStart(3, "0") + "°";
const FB8 = (v) => { v = Math.round(v * 10) / 10; return String(v).replace("-", "−"); };
const LABB8 = (n, p) => `${n} (${FB8(p[0])}, ${FB8(p[1])})`;
const CO8 = (p) => `(${FB8(p[0])}, ${FB8(p[1])})`;
const DIRB8 = { 0: [0, 1], 90: [1, 0], 180: [0, -1], 270: [-1, 0] };
const NAMEB8 = { 0: "north", 90: "east", 180: "south", 270: "west" };
// where the line from p going due b (0, 90, 180, 270) crosses the circle centre c, radius r: points in order along the line
const HITSB8 = (c, r, p, b) => { const v = DIRB8[b], dx = p[0] - c[0], dy = p[1] - c[1], B = 2 * (dx * v[0] + dy * v[1]), C = dx * dx + dy * dy - r * r, D = B * B - 4 * C;
  if (D < -1e-9) return []; const s = Math.sqrt(Math.max(0, D)), ts = [...new Set([(-B - s) / 2, (-B + s) / 2].map((t) => +t.toFixed(6)))].sort((x, y) => x - y);
  return ts.filter((t) => t > 1e-9).map((t) => [+(p[0] + v[0] * t).toFixed(4), +(p[1] + v[1] * t).toFixed(4)]); };
// points the same distance r from A (0, 0) and B
const TWOPTSB8 = (B, r) => { const d = Math.hypot(B[0], B[1]); if (d > 2 * r + 1e-9) return []; const m = [B[0] / 2, B[1] / 2]; if (Math.abs(d - 2 * r) < 1e-9) return [m];
  const h = Math.sqrt(r * r - (d * d) / 4), u = [-B[1] / d, B[0] / d]; return [[+(m[0] + u[0] * h).toFixed(4), +(m[1] + u[1] * h).toFixed(4)], [+(m[0] - u[0] * h).toFixed(4), +(m[1] - u[1] * h).toFixed(4)]]; };
// circles [[name, centre, r]], rays [[name, from, bearing, length]], pts [[name, at]], dots [points]; box [x0, x1, y0, y1]
const LOCB8 = (o) => { const ps = [], seen = new Set(), lp = o.lp || {}, add = (n, p) => { if (seen.has(n)) return; seen.add(n); ps.push({ n, at: p, lab: LABB8(n, p), lp: lp[n] != null ? lp[n] : 225 }); };
  (o.circles || []).forEach(([n, c]) => add(n, c)); (o.rays || []).forEach(([n, p]) => add(n, p)); (o.pts || []).forEach(([n, p]) => add(n, p));
  let [x0, x1, y0, y1] = o.box || [0, 0, 0, 0];
  if (!o.box) { const all = []; (o.circles || []).forEach(([, c, r]) => all.push([c[0] - r, c[1] - r], [c[0] + r, c[1] + r])); (o.rays || []).forEach(([, p, b, L]) => { all.push(p, [p[0] + DIRB8[b][0] * L, p[1] + DIRB8[b][1] * L]); }); (o.pts || []).forEach(([, p]) => all.push(p));
    x0 = Math.min(...all.map((p) => p[0])) - 1; x1 = Math.max(...all.map((p) => p[0])) + 1; y0 = Math.min(...all.map((p) => p[1])) - 1; y1 = Math.max(...all.map((p) => p[1])) + 1; }
  (o.dots || []).forEach((d, i) => ps.push({ n: `x${i}`, at: d, lab: "" }));
  return BEAR({ grid: { kind: "sq", x0, x1, y0, y1, axes: true }, pts: ps, circles: (o.circles || []).map(([n, , r]) => ({ c: n, r, col: "#8B5CF6" })),
    rays: (o.rays || []).map(([n, , b, L]) => ({ at: n, b, len: L, c: "#3E7BFA" })), aspect: Math.max(1, Math.min(1.6, (x1 - x0) / Math.max(1, y1 - y0))), pad: 1.6 }); };
// the circle of radius r round L (0, 0) and the line due b from P
const SHIPB8 = (P, b, o = {}) => { const r = o.r || 5, x0 = Math.min(-r - 1, P[0] - 1), x1 = Math.max(r + 1, P[0] + 1), y0 = Math.min(-r - 1, P[1] - 1), y1 = Math.max(r + 1, P[1] + 1);
  const L = { 0: y1 - P[1], 90: x1 - P[0], 180: P[1] - y0, 270: P[0] - x0 }[b], Pn = o.n || "P";
  return LOCB8({ circles: [["L", [0, 0], r]], rays: [[Pn, P, b, L]], dots: o.show ? HITSB8([0, 0], r, P, b) : [], box: [x0, x1, y0, y1], lp: { [Pn]: (b + 180) % 360, L: b === 270 ? 315 : 225 } }); };
const TWOB8 = (B, r, o = {}) => { const v = B[0] === 0; return LOCB8({ circles: [["A", [0, 0], r], ["B", B, o.rb || r]], dots: o.show ? TWOPTSB8(B, r) : [], lp: { A: v ? 270 : 180, B: v ? 90 : 0 } }); };

// ---------- explorer: a line and a circle ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation()); host.addEventListener("keydown", (e) => e.stopPropagation());
  const B = (k, t) => `<button type="button" data-k="${k}">${t}</button>`;
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center"><span style="font-weight:800">Move P:</span>${B("l", "←")}${B("r", "→")}${B("u", "↑")}${B("d", "↓")}
    <span style="font-weight:800;margin-left:8px">P points:</span>${B("b0", "N")}${B("b90", "E")}${B("b180", "S")}${B("b270", "W")}<span style="font-weight:800;margin-left:8px">Radius:</span>${B("rm", "−1")}${B("rp", "+1")}</div>
    <div style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px;align-items:center"><div data-pic></div><div data-why class="u6x-why" style="font-size:18px"></div></div></div>`;
  const q = (s) => host.querySelector(s); let P = [-8, 3], b = 90, r = 5;
  function draw() {
    const box = [-10, 10, -9, 9], L = { 0: box[3] - P[1], 90: box[1] - P[0], 180: P[1] - box[2], 270: P[0] - box[0] }[b], h = HITSB8([0, 0], r, P, b);
    q("[data-pic]").innerHTML = graph(LOCB8({ circles: [["L", [0, 0], r]], rays: L > 0.05 ? [["P", P, b, L]] : [], pts: L > 0.05 ? [] : [["P", P]], dots: h, box, lp: { P: (b + 180) % 360 } }), 380).replace("<svg ", '<svg style="width:100%;max-height:52vh" ');
    q("[data-why]").innerHTML = `<b>Radius:</b> ${r} km round L<br><b>From P ${CO8(P)}:</b> due ${NAMEB8[b]}<br><br>` +
      (h.length === 2 ? `It crosses the circle <b>twice</b>:<br>${h.map(CO8).join(" and ")}` : h.length === 1 ? `It meets the circle <b>once</b>:<br>${CO8(h[0])}` : "It <b>misses</b> the circle: no points.");
  }
  host.querySelectorAll("[data-k]").forEach((x) => (x.onclick = () => { const k = x.dataset.k;
    if (k === "l") P[0] = Math.max(-9, P[0] - 1); if (k === "r") P[0] = Math.min(9, P[0] + 1); if (k === "u") P[1] = Math.min(8, P[1] + 1); if (k === "d") P[1] = Math.max(-8, P[1] - 1);
    if (k[0] === "b") b = +k.slice(1); if (k === "rm") r = Math.max(1, r - 1); if (k === "rp") r = Math.min(8, r + 1); draw(); }));
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  locus: (t) => { const r = [2, 3, 4][Math.floor(t / 1.4) % 3]; return { spec: LOCB8({ circles: [["A", [0, 0], r]], box: [-5, 5, -5, 5] }), cap: `all the points <b>${r} km</b> from A: a circle` }; },
  distance: () => ({ spec: SHIPB8([0, 0], 90, { show: true, n: "L" }), cap: "<b>5 km</b> from L, due east: (5, 0)" }),
  intersection: () => ({ spec: TWOB8([6, 0], 5, { show: true }), cap: "the circles <b>intersect</b> at (3, 4) and (3, −4)" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  circle: (t) => { const y = [7, 5, 4, 0][Math.floor(t / 1.4) % 4], n = HITSB8([0, 0], 5, [-8, y], 90).length; return { spec: SHIPB8([-8, y], 90, { show: true }), step: `P (−8, ${y})`, cap: n === 2 ? "crosses twice" : n === 1 ? "touches once" : "misses" }; },
  two: (t) => { const d = [12, 10, 8, 6][Math.floor(t / 1.4) % 4], n = TWOPTSB8([d, 0], 5).length; return { spec: TWOB8([d, 0], 5, { show: true }), step: `AB = ${d} km`, cap: n === 2 ? "5 + 5 > AB: cross twice" : n === 1 ? "5 + 5 = AB: touch once" : "5 + 5 < AB: never meet" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const LAT5 = [[0, 5], [3, 4], [4, 3], [5, 0]]; // (a, b) with a² + b² = 25
  const LATT = [[[6, 0], 5, [[3, 4], [3, -4]]], [[8, 0], 5, [[4, 3], [4, -3]]], [[0, 6], 5, [[4, 3], [-4, 3]]], [[0, 8], 5, [[3, 4], [-3, 4]]]];
  function make(slot, seed) {
    const R = SEEDB8(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], sg = () => (R() < 0.5 ? 1 : -1);
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), XY = (p) => [N(p[0], "x"), N(p[1], "y")], CL = "How many positions?";
    const G = {
      "0-green-0": () => { const y = pick([-6, -5, -4, -3, 0, 3, 4, 5, 6, 7]), n = HITSB8([0, 0], 5, [-8, y], 90).length; return { q: "Use the diagram. How many points are 5 km from L and due east of P?", a: `${n}`, parts: [N(n, CL)], graph: SHIPB8([-8, y], 90) }; },
      "0-green-1": () => { const y = pick([-4, -3, 3, 4]), h = HITSB8([0, 0], 5, [-8, y], 90); return { q: "Use the diagram. Write the coordinates of the crossing nearer to P.", a: CO8(h[0]), parts: XY(h[0]), graph: SHIPB8([-8, y], 90, { show: true }) }; },
      "0-green-2": () => { const x = pick([-4, -3, 3, 4]), h = HITSB8([0, 0], 5, [x, -8], 0); return { q: "Use the diagram. Write the coordinates of the crossing further from Q.", a: CO8(h[1]), parts: XY(h[1]), graph: SHIPB8([x, -8], 0, { show: true, n: "Q" }) }; },
      "0-yellow-0": () => { const r = int(2, 9), b = pick([0, 90, 180, 270]), p = [DIRB8[b][0] * r, DIRB8[b][1] * r];
        return { q: `L is at (0, 0). A ship is ${r} km from L, on a bearing of ${B3B8(b)} from L. Where is the ship?`, a: CO8(p), parts: XY(p) }; },
      "0-yellow-1": () => { const r = int(3, 8), x = int(-r - 3, r + 3), n = Math.abs(x) < r ? 2 : Math.abs(x) === r ? 1 : 0, y0 = -(r + int(2, 5));
        return { q: `L is at (0, 0). A ship is ${r} km from L and due north of Q (${FB8(x)}, ${FB8(y0)}). How many positions are possible?`, a: `${n}`, parts: [N(n, CL)] }; },
      "0-yellow-2": () => { const [a, c] = pick(LAT5.slice(0, 3)), y = sg() * c; const px = pick([-a - 2, -a - 1, ...(a > 1 ? [-a + 1, 0, a - 1] : [0]), a + 1, a + 2]), n = HITSB8([0, 0], 5, [px, y], 90).length;
        return { q: `L is at (0, 0). A ship is 5 km from L and due east of P (${FB8(px)}, ${FB8(y)}). How many positions are possible?`, a: `${n}`, parts: [N(n, CL)] }; },
      "0-red-0": () => { const [a, c] = pick(LAT5), x = sg() * a, north = R() < 0.5, py = int(-c + 1, c - 1), s = [x, north ? c : -c];
        if (c < 2) return null; return { q: `L is at (0, 0). A ship is 5 km from L and due ${north ? "north" : "south"} of P (${FB8(x)}, ${FB8(py)}). Find the ship.`, a: CO8(s), parts: XY(s) }; },
      "0-red-1": () => { const r = int(3, 9), m = int(r + 2, r + 5); return R() < 0.5
        ? { q: `L is at (0, 0). P is at (−${m}, k). Find the two values of k for which exactly one point is ${r} km from L and due east of P.`, a: `k = ${r} or k = −${r}`, parts: [N(r, "Larger k"), N(-r, "Smaller k")] }
        : { q: `L is at (0, 0). Q is at (k, −${m}). Find the two values of k for which exactly one point is ${r} km from L and due north of Q.`, a: `k = ${r} or k = −${r}`, parts: [N(r, "Larger k"), N(-r, "Smaller k")] }; },
      "0-red-2": () => { const [a, c] = pick(LAT5.slice(1, 3)), y = sg() * c, ne = R() < 0.5, s = [ne ? a : -a, y], range = y > 0 ? (ne ? ["000°", "090°"] : ["270°", "360°"]) : ne ? ["090°", "180°"] : ["180°", "270°"];
        return { q: `L is at (0, 0). A ship is 5 km from L, due east of P (−${int(6, 8)}, ${FB8(y)}), and on a bearing between ${range[0]} and ${range[1]} from L. Find the ship.`, a: CO8(s), parts: XY(s) }; },
      "1-green-0": () => { const r = int(3, 6), d = pick([2 * r - 2, 2 * r, 2 * r + 2]), n = TWOPTSB8([d, 0], r).length; return { q: `Use the diagram. How many points are ${r} km from A and ${r} km from B?`, a: `${n}`, parts: [N(n, "How many points?")], graph: TWOB8([d, 0], r) }; },
      "1-green-1": () => { const [B, r, ps] = pick(LATT), v = B[0] === 0, p = ps[0]; return { q: `Use the diagram. Write the coordinates of the point ${v ? "east" : "north"} of AB.`, a: CO8(p), parts: XY(p), graph: TWOB8(B, r, { show: true }) }; },
      "1-green-2": () => { const [B, r, ps] = pick(LATT), v = B[0] === 0, p = ps[1]; return { q: `Use the diagram. Write the coordinates of the point ${v ? "west" : "south"} of AB.`, a: CO8(p), parts: XY(p), graph: TWOB8(B, r, { show: true }) }; },
      "1-yellow-0": () => { const r = int(2, 9), d = int(2, 20), n = 2 * r > d ? 2 : 2 * r === d ? 1 : 0; return { q: `A and B are ${d} km apart. How many points are ${r} km from A and ${r} km from B?`, a: `${n}`, parts: [N(n, "How many points?")] }; },
      "1-yellow-1": () => { const [B, r, ps] = pick(LATT), k = pick([1, 2]), v = B[0] === 0, i = int(0, 1), p = ps[i].map((x) => x * k), side = v ? ["east", "west"][i] : ["north", "south"][i];
        return { q: `A is at (0, 0) and B is at (${B[0] * k}, ${B[1] * k}). C is ${r * k} km from A and ${r * k} km from B, and ${side} of AB. Find C.`, a: CO8(p), parts: XY(p) }; },
      "1-yellow-2": () => { const m = int(2, 7), a1 = int(-3, 3), a2 = int(-3, 3), p = [a1 + m, a2];
        return { q: `A is at (${FB8(a1)}, ${FB8(a2)}) and B is at (${FB8(a1 + 2 * m)}, ${FB8(a2)}). There is only one point that is ${m} km from A and ${m} km from B. Find it.`, a: CO8(p), parts: XY(p) }; },
      "1-red-0": () => { const r1 = int(2, 8), r2 = int(2, 8), d = int(Math.abs(r1 - r2) + 1, r1 + r2 + 4), n = r1 + r2 > d ? 2 : r1 + r2 === d ? 1 : 0;
        return { q: `A and B are ${d} km apart. How many points are ${r1} km from A and ${r2} km from B?`, a: `${n}`, parts: [N(n, "How many points?")] }; },
      "1-red-1": () => { const [B, r, ps] = pick(LATT.slice(0, 2)), i = int(0, 1), p = ps[i], range = i === 0 ? ["000°", "090°"] : ["090°", "180°"];
        return { q: `A is at (0, 0) and B is at (${B[0]}, ${B[1]}). C is ${r} km from A, ${r} km from B, and on a bearing between ${range[0]} and ${range[1]} from A. Find C.`, a: CO8(p), parts: XY(p) }; },
      "1-red-2": () => { const [B, r, ps] = pick(LATT), k = pick([1, 2]), d = Math.hypot(ps[0][0] - ps[1][0], ps[0][1] - ps[1][1]) * k;
        return { q: `A is at (0, 0) and B is at (${B[0] * k}, ${B[1] * k}). Find the distance between the two points that are ${r * k} km from A and ${r * k} km from B.`, a: `${d} km`, parts: [N(d, "Distance (km)")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-1"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 1, t: "Follow the line from P. Count where it crosses the circle.", look: [/How many/] }, "0-green-1": { how: 1, t: "The first crossing you reach going from P.", look: [/nearer/] },
    "0-green-2": { how: 1, t: "The second crossing you reach going from Q.", look: [/further/] }, "0-yellow-0": { how: 0, t: "Go the distance along the compass direction from L.", look: [/Where/] },
    "0-yellow-1": { how: 2, t: "Due north of Q: x stays the same. Is that x inside, on the edge of, or outside the circle?", look: [/How many/] }, "0-yellow-2": { how: 2, t: "Find both crossings of the whole line, then keep only the ones east of P.", look: [/How many/] },
    "0-red-0": { how: 2, t: "Find both crossings, then keep the one on the right side of P.", look: [/Find the ship/] }, "0-red-1": { how: 2, t: "Exactly one point: the line just touches the circle.", look: [/one point/] },
    "0-red-2": { how: 2, t: "Find both crossings, then use the bearing range to pick one.", look: [/between/] }, "1-green-0": { how: 1, t: "Add the two distances and compare with AB.", look: [/How many/] },
    "1-green-1": { how: 0, t: "Read the crossing on that side of AB.", look: [/coordinates/] }, "1-green-2": { how: 0, t: "Read the crossing on that side of AB.", look: [/coordinates/] },
    "1-yellow-0": { how: 1, t: "More than AB: 2. Equal: 1. Less: 0.", look: [/How many/] }, "1-yellow-1": { how: 2, t: "Sketch both circles, find the two crossings, then pick the side.", look: [/Find C/] },
    "1-yellow-2": { how: 1, t: "One point: the circles touch halfway between A and B.", look: [/Find it/] }, "1-red-0": { how: 1, t: "Add the two distances and compare with AB.", look: [/How many/] },
    "1-red-1": { how: 2, t: "Find both crossings, then use the bearing range from A.", look: [/between/] }, "1-red-2": { how: 0, t: "Find both points, then count the squares between them.", look: [/distance/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Bearings and loci", intro: "A new question every time. Pick your level.",
  note: "Easy: a line and a circle. Medium: two circles. Hard: touching.",
  make(level) {
    const R = SEEDB8(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const r = int(3, 8), x = int(-r - 3, r + 3), n = Math.abs(x) < r ? 2 : Math.abs(x) === r ? 1 : 0;
      return { q: `L is at (0, 0). How many points are ${r} km from L and due north of Q (${FB8(x)}, −${r + 3})?`, ans: n, work: `Due north of Q: the line x = ${FB8(x)}. The circle reaches x = −${r} to x = ${r}. ${n === 2 ? "Inside that range: it crosses twice." : n === 1 ? "On the edge: it just touches once." : "Outside that range: it misses."}`, spec: SHIPB8([x, -r - 3], 0, { r, n: "Q" }) }; }
    if (level === "medium") { const r1 = int(2, 8), r2 = int(2, 8), d = int(Math.abs(r1 - r2) + 1, r1 + r2 + 4), n = r1 + r2 > d ? 2 : r1 + r2 === d ? 1 : 0;
      return { q: `A and B are ${d} km apart. How many points are ${r1} km from A and ${r2} km from B?`, ans: n, work: `${r1} + ${r2} = ${r1 + r2}, ${r1 + r2 > d ? "more than" : r1 + r2 === d ? "the same as" : "less than"} ${d}: ${n === 2 ? "the circles cross twice" : n === 1 ? "they just touch" : "they never meet"}.` }; }
    const d = 2 * int(3, 12); return { q: `A and B are ${d} km apart. C is the same distance from A and from B, and there is only one possible point. How far is C from A, in km?`, ans: d / 2, work: `One point: the circles just touch, halfway between A and B. d + d = ${d}, so d = ${d / 2}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 3 and Silver 5 use these diagrams.", items: [{ label: "Practice diagrams", spec: BEARS([L.tiered.bronze[2][3].graph.bear, L.tiered.silver[4][3].graph.bear], { cols: 2, pa: 1.1 }) }] };

// ---------- Build it up: a line from P and the circle ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDB8(Math.floor(Math.random() * 1e9)), [a, c] = [[4, 3], [3, 4]][Math.floor(R() * 2)], y = R() < 0.5 ? c : -c, px = [-a - 3, -a + 1, a + 1][Math.floor(R() * 3)]; return { a, y, px, n: HITSB8([0, 0], 5, [px, y], 90).length }; };
  const s1 = (M) => ({ kind: "num", ans: M.y, label: "The line due east of P: y =", why: () => `${FB8(M.y)}`, hint: "due east: y stays the same as P's" });
  const s2 = (M) => ({ kind: "num", ans: M.a, label: "The right-hand crossing: x =", why: () => `(${M.a}, ${FB8(M.y)}) is on the circle`, hint: `the circle of radius 5 passes through (±${M.a}, ${FB8(M.y)})` });
  const s3 = (M) => ({ kind: "num", ans: M.n, label: "How many crossings are east of P?", why: () => `x > ${FB8(M.px)}`, hint: "keep only the crossings to the right of P" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `L is at (0, 0). A ship is 5 km from L and due east of P (${FB8(M.px)}, ${FB8(M.y)}). How many positions are possible?`, spec: SHIPB8([M.px, M.y], 90), steps: steps(M) }; } });
  return { 0: { title: "a line from P and the circle", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The line", "New: the line's equation.", (M) => [s1(M)]), card("The crossings", "New: where it crosses.", (M) => [s1(M), s2(M)]), card("Which way?", "New: count the ones east of P.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
