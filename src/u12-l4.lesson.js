// U12-L4 Finding your bearings: lesson-specific interactive code (journeys on isometric grids)
const SEEDB4 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const B3B4 = (b) => String(Math.round(((b % 360) + 360) % 360)).padStart(3, "0") + "°";
const HB4 = Math.sqrt(3) / 2, DIRSB4 = [30, 90, 150, 210, 270, 330];
const LATB4 = (i, j) => [i + (j % 2 ? 0.5 : 0), +(j * HB4).toFixed(4)];
const GOB4 = (p, b, d) => { const v = BRG(b); return [+(p[0] + v[0] * d).toFixed(4), +(p[1] + v[1] * d).toFixed(4)]; };
const WALKB4 = (start, legs) => { const out = [start]; legs.forEach(([d, b]) => out.push(GOB4(out[out.length - 1], b, d))); return out; };
const LEGB4 = (d, b) => `${d} unit${d === 1 ? "" : "s"} on ${B3B4(b)}`;
const JOURNEYB4 = (legs) => legs.map(([d, b]) => LEGB4(d, b)).join(", then ");
const BACKB4 = (legs) => legs.slice().reverse().map(([d, b]) => [d, (b + 180) % 360]);
const FITB4 = (pts, n = 5) => pts.every((p) => Math.abs(p[0]) <= n - 0.4 && Math.abs(p[1]) <= n * HB4 - 0.3);
const CMEANB4 = (a, b) => { const x = Math.sin((a * Math.PI) / 180) + Math.sin((b * Math.PI) / 180), y = Math.cos((a * Math.PI) / 180) + Math.cos((b * Math.PI) / 180); return Math.abs(x) + Math.abs(y) > 1e-6 ? ((Math.atan2(x, y) * 180) / Math.PI + 360) % 360 : (a + 90) % 360; };
// a box round the points (so diagrams use their space), the grid size that covers it, and a north arrow at the top left
const FITBOXB4 = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); let x0 = Math.min(...xs) - 1.2, x1 = Math.max(...xs) + 1.2, y0 = Math.min(...ys) - 1, y1 = Math.max(...ys) + 1;
  if (x1 - x0 < 4.6) { const c = (x0 + x1) / 2; x0 = c - 2.3; x1 = c + 2.3; } if (y1 - y0 < 3.6) { const c = (y0 + y1) / 2; y0 = c - 1.8; y1 = c + 1.8; }
  return { box: [[x0, y0], [x1, y1]], n: Math.ceil(Math.max(Math.abs(x0), Math.abs(x1), Math.abs(y0) / HB4, Math.abs(y1) / HB4)) + 1, aspect: Math.max(0.9, Math.min(1.6, (x1 - x0) / (y1 - y0))), mark: { n: "north", at: [x0 + 0.3, y1 - 1.25], north: true, dot: false, lab: "" } }; };
const SHIFTB4 = (a, b, k = 0.16) => { const dx = b[0] - a[0], dy = b[1] - a[1], L0 = Math.hypot(dx, dy) || 1, nx = (dy / L0) * k, ny = (-dx / L0) * k; return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny]]; };
// a journey on an isometric grid: legs [[distance, bearing]] drawn as arrows; o.back adds the way back (red, dashed, beside it); o.extra: other named dots
const JYB4 = (start, legs, o = {}) => {
  const names = o.names || "ABCDEFG", xy = WALKB4(start, legs);
  const pts = xy.map((p, i) => { const bi = i ? legs[i - 1][1] : null, bo = i < legs.length ? legs[i][1] : null;
    const lp = bi === null ? (bo + 180) % 360 : bo === null ? bi : (CMEANB4((bi + 180) % 360, bo) + 180) % 360, home = i > 0 && Math.hypot(p[0] - xy[0][0], p[1] - xy[0][1]) < 1e-3;
    return { n: names[i], at: p, lp: Math.round(lp), ...(home ? { lab: "" } : {}) }; });
  const lines = legs.map((_, i) => ({ a: names[i], b: names[i + 1], arrow: true, c: "#3E7BFA", w: 1.5 }));
  if (o.back) legs.forEach((_, i) => { const [a2, b2] = SHIFTB4(xy[i + 1], xy[i]); lines.push({ a: a2, b: b2, arrow: true, c: "#E5484D", w: 1.1, dash: true }); });
  (o.extra || []).forEach(([nm, at, lp]) => pts.push({ n: nm, at, lp: lp == null ? 45 : lp }));
  const F = FITBOXB4([...xy, ...(o.extra || []).map((e) => e[1])]);
  return BEAR({ grid: { kind: "iso", n: F.n }, pts: o.north === false ? pts : [...pts, F.mark], lines, box: F.box, aspect: F.aspect, pad: 1.1, nl: 0.9 });
};
// a random journey that stays on the grid
const RJB4 = (R, nLegs, o = {}) => {
  for (let t = 0; t < 200; t++) {
    const legs = []; let prev = null;
    for (let k = 0; k < nLegs; k++) { let b; do { b = DIRSB4[Math.floor(R() * 6)]; } while (prev !== null && (b === prev || b === (prev + 180) % 360)); prev = b; legs.push([1 + Math.floor(R() * (o.max || 4)), b]); }
    const start = LATB4(-3 + Math.floor(R() * 4), -3 + Math.floor(R() * 4));
    if (FITB4(WALKB4(start, legs))) return { start, legs };
  }
  return { start: LATB4(-2, -2), legs: [[2, 90], [2, 30]].slice(0, nLegs) };
};

// ---------- explorer: build a journey ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation()); host.addEventListener("keydown", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center"><span style="font-weight:800">Bearing:</span>${DIRSB4.map((b) => `<button type="button" data-b="${b}">${B3B4(b)}</button>`).join("")}
    <span style="font-weight:800;margin-left:6px">Distance:</span>${[1, 2, 3, 4].map((d) => `<button type="button" data-d="${d}">${d}</button>`).join("")}<button type="button" data-add>Add leg</button><button type="button" data-undo>Undo it</button><button type="button" data-clr>Clear</button></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:16px;align-items:center"><div data-pic></div><div data-why class="u6x-why" style="font-size:18px"></div></div></div>`;
  const q = (s) => host.querySelector(s); let b = 90, d = 2, legs = [], back = false; const start = LATB4(-2, -2);
  function draw() {
    host.querySelectorAll("[data-b]").forEach((x) => (x.style.background = +x.dataset.b === b ? "#F2B33D" : ""));
    host.querySelectorAll("[data-d]").forEach((x) => (x.style.background = +x.dataset.d === d ? "#F2B33D" : ""));
    q("[data-pic]").innerHTML = graph(JYB4(start, legs, { back }), 380).replace("<svg ", '<svg style="width:100%;max-height:50vh" ');
    const end = WALKB4(start, legs).pop(), home = Math.hypot(end[0] - start[0], end[1] - start[1]) < 1e-3;
    q("[data-why]").innerHTML = legs.length ? `<b>The journey:</b><br>${legs.map(([dd, bb], i) => `${i + 1}. ${LEGB4(dd, bb)}`).join("<br>")}` + (back ? `<br><br><b style="color:#E5484D">The way back:</b><br>${BACKB4(legs).map(([dd, bb], i) => `${i + 1}. ${LEGB4(dd, bb)}`).join("<br>")}` : "") + (home ? "<br><br>✓ This journey ends where it started." : "")
      : "Choose a bearing and a distance, then press <b>Add leg</b>.";
  }
  host.querySelectorAll("[data-b]").forEach((x) => (x.onclick = () => { b = +x.dataset.b; draw(); }));
  host.querySelectorAll("[data-d]").forEach((x) => (x.onclick = () => { d = +x.dataset.d; draw(); }));
  q("[data-add]").onclick = () => { const next = [...legs, [d, b]]; if (legs.length < 6 && FITB4(WALKB4(start, next))) { legs = next; back = false; } draw(); };
  q("[data-undo]").onclick = () => { back = !back && legs.length > 0; draw(); };
  q("[data-clr]").onclick = () => { legs = []; back = false; draw(); };
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  journey: (t) => { const k = Math.floor(t / 1.2) % 3, legs = [[3, 90], [2, 30], [2, 330]].slice(0, k + 1); return { spec: JYB4(LATB4(-3, -2), legs), cap: JOURNEYB4(legs) }; },
  "isometric grid": () => ({ spec: BEAR({ grid: { kind: "iso", n: 3 }, pts: [{ n: "O", at: [0, 0], north: true, lp: 200 }], rays: DIRSB4.map((b) => ({ at: "O", b, len: 2.2, c: "#3E7BFA" })), texts: DIRSB4.map((b) => ({ at: GOB4([0, 0], b, 2.75), t: B3B4(b), s: 0.7 })), box: [[-3, -3 * HB4], [3, 3 * HB4]], aspect: 1.15, pad: 1.1 }), cap: "lines on bearings <b>60° apart</b>" }),
  "back bearing": () => ({ spec: JYB4(LATB4(-2, -3), [[4, 30]], { back: true }), cap: "there on <b>030°</b>, back on <b>210°</b>" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  trip: (t) => { const L3 = [[[3, 90], [2, 30]], [[2, 330], [4, 90]], [[2, 150], [3, 90], [1, 30]]][Math.floor(t / 1.6) % 3]; return { spec: JYB4(LATB4(-3, -1), L3), step: `${L3.length} legs`, cap: JOURNEYB4(L3) }; },
  undo: (t) => { const L3 = [[[3, 90], [2, 30]], [[4, 150], [1, 270]], [[3, 30], [2, 90]]][Math.floor(t / 1.6) % 3], back = Math.floor(t / 0.8) % 2 === 1;
    return { spec: JYB4(LATB4(-3, 0), L3, { back }), step: back ? "the way back" : "the journey", cap: back ? JOURNEYB4(BACKB4(L3)) : JOURNEYB4(L3) }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDB4(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), DL = "Distance (units)", BL = "Bearing (°)";
    const leg2 = ([d, b]) => [N(d, DL), N(b % 360, BL)];
    const eq = () => { const b = pick(DIRSB4), turn = pick([120, -120]), d = int(2, 4); return { d, legs: [[d, b], [d, (b + turn + 360) % 360]] }; }; // two sides of an equilateral triangle
    const G = {
      "0-green-0": () => { const J = RJB4(R, 3); return { q: "Use the diagram. Describe the leg from A to B.", a: LEGB4(...J.legs[0]), parts: leg2(J.legs[0]), graph: JYB4(J.start, J.legs) }; },
      "0-green-1": () => { const J = RJB4(R, 3); return { q: "Use the diagram. Describe the leg from B to C.", a: LEGB4(...J.legs[1]), parts: leg2(J.legs[1]), graph: JYB4(J.start, J.legs) }; },
      "0-green-2": () => { const J = RJB4(R, 3), t = J.legs.reduce((s, l) => s + l[0], 0); return { q: "Use the diagram. How far is the journey from A to D altogether?", a: `${t} units`, parts: [N(t, DL)], graph: JYB4(J.start, J.legs) }; },
      "0-yellow-0": () => { const legs = [[int(2, 5), pick(DIRSB4)], [int(2, 5), pick(DIRSB4)]], t = legs[0][0] + legs[1][0]; return { q: `A journey goes ${JOURNEYB4(legs)}. How far is it altogether?`, a: `${t} units`, parts: [N(t, DL)] }; },
      "0-yellow-1": () => { const lo = pick([0, 60, 120, 180, 240, 300]), v = lo + 30; return { q: `An isometric grid has lines on 090°. Which grid-line bearing is between ${B3B4(lo)} and ${B3B4(lo + 60)}?`, a: B3B4(v), parts: [N(v, BL)] }; },
      "0-yellow-2": () => { const legs = [[int(1, 4), pick(DIRSB4)], [int(1, 4), pick(DIRSB4)], [int(1, 4), pick(DIRSB4)]], t = legs.reduce((s, l) => s + l[0], 0); return { q: `Ali walks ${JOURNEYB4(legs)}. How far does he walk?`, a: `${t} units`, parts: [N(t, DL)] }; },
      "0-red-0": () => { const E = eq(), home = (E.legs[1][1] + (E.legs[1][1] === (E.legs[0][1] + 120) % 360 ? 120 : 240)) % 360; return { q: `Ali goes ${JOURNEYB4(E.legs)}. What is the bearing of his start from where he finishes?`, a: B3B4(home), parts: [N(home, BL)] }; },
      "0-red-1": () => { const E = eq(); return { q: `A journey goes ${JOURNEYB4(E.legs)}. How far is the end from the start, in a straight line?`, a: `${E.d} units`, parts: [N(E.d, DL)] }; },
      "0-red-2": () => { const E = eq(), e = WALKB4([0, 0], E.legs).pop(), v = Math.round(BRGOF([0, 0], e)) % 360; return { q: `Bo walks ${JOURNEYB4(E.legs)}. On what bearing is her end from her start?`, a: B3B4(v), parts: [N(v, BL)] }; },
      "1-green-0": () => { const J = RJB4(R, 2); return { q: "Use the diagram. What is the bearing of the leg back from B to A?", a: B3B4(J.legs[0][1] + 180), parts: [N((J.legs[0][1] + 180) % 360, BL)], graph: JYB4(J.start, J.legs, { back: true }) }; },
      "1-green-1": () => { const J = RJB4(R, 2); return { q: "Use the diagram. What is the bearing of the leg back from C to B?", a: B3B4(J.legs[1][1] + 180), parts: [N((J.legs[1][1] + 180) % 360, BL)], graph: JYB4(J.start, J.legs, { back: true }) }; },
      "1-green-2": () => { const J = RJB4(R, 2), t = J.legs[0][0] + J.legs[1][0]; return { q: "Use the diagram. How far is the journey back from C to A, through B?", a: `${t} units`, parts: [N(t, DL)], graph: JYB4(J.start, J.legs, { back: true }) }; },
      "1-yellow-0": () => { const b = pick(DIRSB4), d = int(2, 7); return { q: `A journey is ${LEGB4(d, b)}. What is the bearing of the journey back?`, a: B3B4(b + 180), parts: [N((b + 180) % 360, BL)] }; },
      "1-yellow-1": () => { const legs = [[int(1, 5), pick(DIRSB4)], [int(1, 5), pick(DIRSB4)]], f = BACKB4(legs)[0]; return { q: `A journey goes ${JOURNEYB4(legs)}. Describe the first leg of the journey back.`, a: LEGB4(...f), parts: leg2(f) }; },
      "1-yellow-2": () => { const legs = [[int(1, 5), pick(DIRSB4)], [int(1, 5), pick(DIRSB4)]], s = BACKB4(legs)[1]; return { q: `A journey goes ${JOURNEYB4(legs)}. Describe the second leg of the journey back.`, a: LEGB4(...s), parts: leg2(s) }; },
      "1-red-0": () => { const E = eq(), e = WALKB4([0, 0], E.legs).pop(), v = Math.round(BRGOF(e, [0, 0])) % 360; return { q: `A journey goes ${JOURNEYB4(E.legs)}. Describe the leg that takes it straight back to the start.`, a: LEGB4(E.d, v), parts: [N(E.d, DL), N(v, BL)] }; },
      "1-red-1": () => { const b = pick(DIRSB4), d = int(2, 4), turn = pick([120, 240]), legs = [0, 1, 2].map((k) => [d, (b + k * turn) % 360]); return { q: `A journey goes ${JOURNEYB4(legs)}. How far does it end from the start?`, a: "0 units: it ends at the start", parts: [N(0, DL)] }; },
      "1-red-2": () => { const legs = [[int(1, 3), pick(DIRSB4)], [int(1, 3), pick(DIRSB4)], [int(1, 3), pick(DIRSB4)]], v = (legs[0][1] + 180) % 360; return { q: `Undo the journey ${JOURNEYB4(legs)}. What is the bearing of the last leg of the journey back?`, a: B3B4(v), parts: [N(v, BL)] }; },
    };
    let out = null; for (let k = 0; k < 60 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Count the dots along the leg; which grid line is it on?", look: [/A to B/] }, "0-green-1": { how: 0, t: "Start where the first leg ends.", look: [/B to C/] },
    "0-green-2": { how: 2, t: "Add the lengths of all the legs.", look: [/altogether/] }, "0-yellow-0": { how: 2, t: "Add the distances.", look: [/altogether/] },
    "0-yellow-1": { how: 0, t: "The lines are 60° apart: 030°, 090°, 150°, …", look: [/between/] }, "0-yellow-2": { how: 2, t: "Add the distances.", look: [/far/] },
    "0-red-0": { how: 0, t: "Sketch it: an equilateral triangle.", look: [/start/] }, "0-red-1": { how: 0, t: "Equal legs, 60° angles: an equilateral triangle.", look: [/straight line/] },
    "0-red-2": { how: 0, t: "Sketch it: which grid line joins the start to the end?", look: [/bearing/] }, "1-green-0": { how: 0, t: "The back bearing: ± 180°.", look: [/B to A/] },
    "1-green-1": { how: 0, t: "The back bearing: ± 180°.", look: [/C to B/] }, "1-green-2": { how: 1, t: "The way back is as long as the way there.", look: [/far/] },
    "1-yellow-0": { how: 0, t: "Add 180°, or subtract if it's 180° or more.", look: [/back/] }, "1-yellow-1": { how: 1, t: "The first leg back undoes the LAST leg.", look: [/first leg/] },
    "1-yellow-2": { how: 1, t: "Reverse the order, then back bearings.", look: [/second leg/] }, "1-red-0": { how: 2, t: "Sketch it: an equilateral triangle.", look: [/straight back/] },
    "1-red-1": { how: 2, t: "Each leg turns through 120°.", look: [/end/] }, "1-red-2": { how: 1, t: "The last leg back undoes the FIRST leg.", look: [/last leg/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Journeys", intro: "A new question every time. Pick your level.",
  note: "Easy: one back bearing. Medium: how far altogether. Hard: the first leg back.",
  make(level) {
    const R = SEEDB4(Math.floor(Math.random() * 1e9)), pick = (a) => a[Math.floor(R() * a.length)];
    if (level === "easy") { const b = 10 * Math.floor(R() * 36); return { q: `A leg is on a bearing of ${B3B4(b)}. What is the bearing of the leg back?`, ans: (b + 180) % 360, work: `${b} ${b < 180 ? "+" : "−"} 180 = ${(b + 180) % 360}: ${B3B4(b + 180)}.` }; }
    if (level === "medium") { const ds = [1, 2, 3].map(() => 1 + Math.floor(R() * 6)), bs = ds.map(() => pick(DIRSB4)), t = ds.reduce((a, b) => a + b, 0); return { q: `A journey goes ${ds.map((d, i) => LEGB4(d, bs[i])).join(", then ")}. How far is the journey there and back altogether?`, ans: 2 * t, work: `${ds.join(" + ")} = ${t}, and the way back is the same: 2 × ${t} = ${2 * t} units.` }; }
    const legs = [[1 + Math.floor(R() * 5), pick(DIRSB4)], [1 + Math.floor(R() * 5), pick(DIRSB4)]], f = BACKB4(legs)[0];
    return { q: `A journey goes ${JOURNEYB4(legs)}. What is the bearing of the first leg of the journey back?`, ans: f[1], work: `The first leg back undoes the last leg: ${legs[1][1]} ${legs[1][1] < 180 ? "+" : "−"} 180 = ${f[1]}: ${B3B4(f[1])}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1 and 5 and Silver 2 use these grids.", items: [
  { label: "Practice diagrams", spec: BEARS([L.tiered.bronze[0][3].graph.bear, L.tiered.bronze[4][3].graph.bear, L.tiered.silver[1][3].graph.bear], { cols: 3, pa: 1.15 }) }] };

// ---------- Build it up: undoing a journey ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDB4(Math.floor(Math.random() * 1e9)); const J = RJB4(R, 2); return { J, B: BACKB4(J.legs) }; };
  const s1 = (M) => ({ kind: "num", ans: M.B[0][0], label: "First leg back: distance (units)", why: () => `the last leg there was ${M.J.legs[1][0]} units`, hint: "you meet the last leg first" });
  const s2 = (M) => ({ kind: "num", ans: M.B[0][1], label: "First leg back: bearing (°)", why: () => `${M.J.legs[1][1]} ${M.J.legs[1][1] < 180 ? "+" : "−"} 180`, hint: "the back bearing of the last leg" });
  const s3 = (M) => ({ kind: "num", ans: M.B[1][1], label: "Second leg back: bearing (°)", why: () => `${M.J.legs[0][1]} ${M.J.legs[0][1] < 180 ? "+" : "−"} 180`, hint: "the back bearing of the first leg" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A journey goes ${JOURNEYB4(M.J.legs)}. Undo it.`, spec: JYB4(M.J.start, M.J.legs), steps: steps(M) }; } });
  return { 1: { title: "undoing a journey", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Order", "New: the first leg back undoes the last leg.", (M) => [s1(M)]), card("Back bearing", "New: its back bearing.", (M) => [s1(M), s2(M)]), card("The rest", "New: the second leg back.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
