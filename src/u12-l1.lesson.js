// U12-L1 Introduction to bearings: lesson-specific interactive code
const SEEDB1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const B3B1 = (b) => String(Math.round(((b % 360) + 360) % 360)).padStart(3, "0") + "°";
const B3DB1 = (b) => { const v = ((b % 360) + 360) % 360; return Number.isInteger(v) ? B3B1(v) : (v < 100 ? "0" : "") + v + "°"; };
const GOB1 = (p, b, d) => { const v = BRG(b); return [+(p[0] + v[0] * d).toFixed(4), +(p[1] + v[1] * d).toFixed(4)]; };
const CPB1 = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 }, CPNB1 = { N: "north", NE: "north-east", E: "east", SE: "south-east", S: "south", SW: "south-west", W: "west", NW: "north-west" };
const ONEB1 = (b, t) => BEAR({ pts: [{ n: "A", at: [0, 0], north: true, lp: (b + 180) % 360 }, { n: "B", at: GOB1([0, 0], b, 2), lp: b }], lines: [{ a: "A", b: "B" }], bears: [{ at: "A", to: "B", t: t == null ? B3B1(b) : t }] });
const ROSEB1 = (b, t) => BEAR(Object.assign({ compass: { at: [0, 0], r: 1, eight: true }, pts: [] }, b == null ? {} : { rays: [{ at: [0, 0], b, len: 1, c: "#E5484D" }], bears: [{ at: [0, 0], to: b, t, r: 1.4 }] }));
// walking a regular polygon clockwise: side i on bearing start + i × 360 / n
const WALKB1 = (n, start, show = 2) => { const V = [[0, 0]]; for (let i = 0; i < n - 1; i++) V.push(GOB1(V[i], start + (i * 360) / n, 1)); const c = [V.reduce((s, v) => s + v[0], 0) / n, V.reduce((s, v) => s + v[1], 0) / n], nm = V.map((_, i) => String.fromCharCode(65 + i));
  return BEAR({ pts: V.map((v, i) => ({ n: nm[i], at: v, north: i < show, lp: Math.round(BRGOF(c, v)) })), lines: V.map((_, i) => ({ a: nm[i], b: nm[(i + 1) % n], arrow: true })), bears: [...Array(show).keys()].map((i) => ({ at: nm[i], to: nm[(i + 1) % n], t: B3B1(start + (i * 360) / n) })), nl: 0.55 }); };

// ---------- explorer: bearing dial ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation()); host.addEventListener("keydown", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center"><span style="font-weight:800">Turn:</span><input data-b type="range" min="0" max="359" value="65" style="width:280px" aria-label="Bearing">
    ${Object.keys(CPB1).map((k) => `<button type="button" data-cp="${k}">${k}</button>`).join("")}</div>
    <div style="display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:center"><div data-pic></div><div data-why class="u6x-why" style="font-size:20px"></div></div></div>`;
  const q = (s) => host.querySelector(s), inp = q("[data-b]");
  function draw() { const b = +inp.value, near = Object.keys(CPB1).reduce((best, k) => { const d = (x) => Math.min(Math.abs(b - CPB1[x]), 360 - Math.abs(b - CPB1[x])); return d(k) < d(best) ? k : best; }, "N");
    q("[data-pic]").innerHTML = graph(ROSEB1(b, B3B1(b)), 380).replace("<svg ", '<svg style="width:100%;max-height:50vh" ');
    q("[data-why]").innerHTML = `Turned <b>${b}°</b> clockwise from north.<br><br>Three-figure bearing: <b style="font-size:30px">${B3B1(b)}</b><br><br>Nearest compass point: <b>${near}</b> (${CPNB1[near]}, ${B3B1(CPB1[near])})`; }
  inp.oninput = draw; host.querySelectorAll("[data-cp]").forEach((x) => (x.onclick = () => { inp.value = CPB1[x.dataset.cp]; draw(); }));
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  bearing: (t) => { const b = Math.round((t * 40) % 360); return { spec: ONEB1(b), cap: `Clockwise from north: <b>${B3B1(b)}</b>` }; },
  north: () => ({ spec: ONEB1(120), cap: "Measure from the north line at A" }),
  "three-figure bearing": (t) => { const b = [8, 45, 90, 120, 300][Math.floor(t / 1.4) % 5]; return { spec: ONEB1(b), cap: `${b}° is written <b>${B3B1(b)}</b>` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  dial: (t) => { const b = Math.round((t * 45) % 360 / 5) * 5; return { spec: ROSEB1(b, B3B1(b)), step: "clockwise from north", cap: `bearing <b>${B3B1(b)}</b>` }; },
  walk: (t) => { const k = 1 + (Math.floor(t / 1.2) % 6); return { spec: WALKB1(6, 90, k), step: `${k} side${k > 1 ? "s" : ""}`, cap: `each turn: + 60°` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const PG = { 3: "equilateral triangle", 4: "square", 5: "regular pentagon", 6: "regular hexagon", 8: "regular octagon", 9: "regular nonagon", 10: "regular decagon", 12: "regular dodecagon" };
  const ORD = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];
  function make(slot, seed) {
    const R = SEEDB1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label }), BL = "Bearing (°)";
    const shuf = (opts) => { const o = opts.map((t, i) => ({ t, i })); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { opts: o.map((x) => x.t), v: o.findIndex((x) => x.i === 0) }; };
    const cpQ = () => { const k = pick(Object.keys(CPB1).filter((x) => x !== "N")); return { q: `Use the diagram. What is the bearing of ${CPNB1[k]}?`, a: B3B1(CPB1[k]), parts: [N(CPB1[k], BL)], graph: ROSEB1() }; };
    const wk = () => { const n = pick([3, 4, 5, 6, 8]), s = 5 * int(0, 71), e = 360 / n; return { n, s, e }; };
    const G = {
      "0-green-0": cpQ, "0-green-2": cpQ,
      "0-green-1": () => { const k = pick(Object.keys(CPB1)), o = (CPB1[k] + 180) % 360; return { q: `Use the diagram. What is the bearing of the direction opposite ${CPNB1[k]}?`, a: B3B1(o), parts: [N(o, BL)], graph: ROSEB1() }; },
      "0-yellow-0": () => { const k = int(5, 99); return { q: `B is ${k}° clockwise from north at A. Write the bearing of B from A.`, a: B3B1(k), parts: [N(k, BL)] }; },
      "0-yellow-1": () => { const ks = Object.keys(CPB1), i = int(0, 7), a = ks[i], b = ks[(i + 1) % 8], v = (CPB1[a] + (CPB1[b] || 360)) / 2; return { q: `What bearing is exactly halfway between ${CPNB1[a]} and ${CPNB1[b]}?`, a: B3DB1(v), parts: [N(v, BL)] }; },
      "0-yellow-2": () => { const [nm, base] = pick([["east", 90], ["south", 180], ["west", 270]]), k = 5 * int(1, 17); return { q: `A ship sails ${k}° clockwise past ${nm}. What is its bearing?`, a: B3B1(base + k), parts: [N((base + k) % 360, BL)] }; },
      "0-red-0": () => { const b = 5 * int(37, 71); return { q: `A plane flies on a bearing of ${B3B1(b)}. How many degrees anticlockwise from north is that?`, a: `${360 - b}°`, parts: [N(360 - b, "Angle (°)")] }; },
      "0-red-1": () => { const k = pick(Object.keys(CPB1)), S = shuf([k, ...Object.keys(CPB1).filter((x) => x !== k).sort(() => R() - 0.5).slice(0, 3)]); return { q: `Which compass point is on a bearing of ${B3B1(CPB1[k])}?`, a: k, parts: [C(S.opts, S.v, "Compass point")] }; },
      "0-red-2": () => { const b = 5 * int(20, 70), t = 5 * int(10, 40), nb = (b + t) % 360; return { q: `A boat faces a bearing of ${B3B1(b)}. It turns ${t}° clockwise. What is its new bearing?`, a: B3B1(nb), parts: [N(nb, BL)] }; },
      "1-green-0": () => { const { n, s } = wk(); return { q: `Use the diagram. A ${PG[n]} is walked clockwise from A. What is the bearing of the first side, AB?`, a: B3B1(s), parts: [N(s % 360, BL)], graph: WALKB1(n, s, 2) }; },
      "1-green-1": () => { const { n, s, e } = wk(); return { q: "Use the diagram. What is the bearing of the second side, BC?", a: B3B1(s + e), parts: [N((s + e) % 360, BL)], graph: WALKB1(n, s, 2) }; },
      "1-green-2": () => { const { n, s, e } = wk(); return { q: "Use the diagram. By how many degrees does the bearing go up at each corner?", a: `${e}°`, parts: [N(e, "Angle (°)")], graph: WALKB1(n, s, 2) }; },
      "1-yellow-0": () => { const n = pick([5, 6, 8, 9, 10, 12]), s = 5 * int(0, 30), k = int(2, Math.min(n, 6)), v = (s + (k - 1) * (360 / n)) % 360; return Number.isInteger(v) && { q: `A ${PG[n]} is walked clockwise, starting on a bearing of ${B3B1(s)}. What is the bearing of the ${ORD[k - 1]} side?`, a: B3B1(v), parts: [N(v, BL)] }; },
      "1-yellow-1": () => { const n = pick([4, 6, 8]), s = 5 * int(0, 30), k = int(3, n), v = (s + (k - 1) * (360 / n)) % 360; return { q: `A ${PG[n]} is walked clockwise, starting on a bearing of ${B3B1(s)}. What is the bearing of the ${ORD[k - 1]} side?`, a: B3B1(v), parts: [N(v, BL)] }; },
      "1-yellow-2": () => { const n = pick([3, 4, 5, 6, 8]), s = 5 * int(10, 70), v = (s + (n - 1) * (360 / n)) % 360; return Number.isInteger(v) && { q: `A ${PG[n]} is walked clockwise, starting on a bearing of ${B3B1(s)}. What is the bearing of the last side?`, a: B3B1(v), parts: [N(v, BL)] }; },
      "1-red-0": () => { const n = pick([5, 6, 8, 9, 10, 12, 15, 18]), e = 360 / n, s = int(1, 30); return { q: `The sides of a regular polygon walked clockwise are on bearings ${B3B1(s)}, ${B3B1(s + e)}, ${B3B1(s + 2 * e)}, … How many sides does it have?`, a: `${n}`, parts: [N(n, "Sides")] }; },
      "1-red-1": () => { const s = 5 * int(20, 70), v = (s + 240) % 360; return { q: `An equilateral triangle is walked clockwise, starting on a bearing of ${B3B1(s)}. What is the bearing of the third side?`, a: B3B1(v), parts: [N(v, BL)] }; },
      "1-red-2": () => { const n = pick([5, 8, 9, 10, 12]), ks = [...Array(n).keys()].filter((k) => k > 1 && ((a, b) => { while (b) [a, b] = [b, a % b]; return a; })(k, n) === 1), k = pick(ks), B = (k * 360) / n; return Number.isInteger(B) && { q: `A regular polygon walked clockwise from 000° has a side on a bearing of ${B3B1(B)}. What is the fewest sides it could have?`, a: `${n}`, parts: [N(n, "Sides")] }; },
    };
    let out = null; for (let k = 0; k < 60 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 2, t: "Clockwise from north: E is a quarter turn.", look: [/bearing/] }, "0-green-1": { how: 2, t: "Opposite means half a turn: add or take off 180°.", look: [/opposite/] },
    "0-green-2": { how: 2, t: "Count quarter turns of 90°.", look: [/bearing/] }, "0-yellow-0": { how: 0, t: "Three figures: put zeros in front.", look: [/bearing/] },
    "0-yellow-1": { how: 2, t: "Add the two bearings and halve.", look: [/halfway/] }, "0-yellow-2": { how: 1, t: "The main point's bearing + the extra angle.", look: [/past/] },
    "0-red-0": { how: 1, t: "360 − the bearing.", look: [/anticlockwise/] }, "0-red-1": { how: 2, t: "N 000, E 090, S 180, W 270, and halfway between.", look: [/compass/] },
    "0-red-2": { how: 1, t: "Add, then take off 360 if it's 360 or more.", look: [/new bearing/] }, "1-green-0": { how: 0, t: "Clockwise from the north line at A.", look: [/AB/] },
    "1-green-1": { how: 0, t: "Add the exterior angle.", look: [/BC/] }, "1-green-2": { how: 0, t: "360 ÷ the number of sides.", look: [/go up/] },
    "1-yellow-0": { how: 0, t: "Add 360 ÷ n for each corner.", look: [/side/] }, "1-yellow-1": { how: 1, t: "Keep adding; past 360, take 360 off.", look: [/side/] },
    "1-yellow-2": { how: 1, t: "(n − 1) turns after the first side.", look: [/last/] }, "1-red-0": { how: 2, t: "The change is the exterior angle: 360 ÷ it.", look: [/sides/] },
    "1-red-1": { how: 1, t: "Two turns of 120°.", look: [/third/] }, "1-red-2": { how: 2, t: "Which exterior angle fits into the bearing a whole number of times?", look: [/fewest/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Bearings", intro: "A new question every time. Pick your level.",
  note: "Easy: compass points. Medium: turning. Hard: regular polygon walks.",
  make(level) {
    const R = SEEDB1(Math.floor(Math.random() * 1e9));
    if (level === "easy") { const k = Object.keys(CPB1)[Math.floor(R() * 8)]; return { q: `What is the bearing of ${CPNB1[k]}?`, ans: CPB1[k], work: `${CPNB1[k]} is ${B3B1(CPB1[k])}.` }; }
    if (level === "medium") { const b = 5 * (10 + Math.floor(R() * 60)), t = 5 * (5 + Math.floor(R() * 40)); return { q: `A ship faces ${B3B1(b)} and turns ${t}° clockwise. What is its new bearing?`, ans: (b + t) % 360, work: `${b} + ${t} = ${b + t}${b + t >= 360 ? ` − 360 = ${(b + t) % 360}` : ""}: ${B3B1(b + t)}.` }; }
    const n = [4, 5, 6, 8, 9, 10][Math.floor(R() * 6)], s = 5 * Math.floor(R() * 72), k = 2 + Math.floor(R() * Math.min(n - 1, 4)), v = (s + (k - 1) * (360 / n)) % 360;
    return { q: `A regular polygon with ${n} sides is walked clockwise from ${B3B1(s)}. What is the bearing of side ${k}?`, ans: v, work: `${k - 1} turns of ${360 / n}°: ${s} + ${(k - 1) * (360 / n)} → ${B3B1(v)}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Shapes 1: the bearing of B from A. Shapes 2: regular polygons walked clockwise; the first side's bearing is shown.", items: [
  { label: "Shapes 1", spec: BEARS([40, 115, 200, 330].map((b) => ONEB1(b, "?").bear), { cols: 2 }) },
  { label: "Shapes 2", spec: BEARS([[3, 0], [4, 0], [5, 0], [8, 0]].map(([n, s]) => WALKB1(n, s, 1).bear), { cols: 2 }) }] };

// ---------- Build it up: walking a regular polygon ----------
const BUILDUP = (() => {
  const mix = () => { const n = [4, 5, 6, 8][Math.floor(Math.random() * 4)]; return { n, s: 5 * Math.floor(Math.random() * 72) }; };
  const s1 = (M) => ({ kind: "num", ans: 360 / M.n, label: "Turn at each corner (°)", why: () => `360 ÷ ${M.n} = ${360 / M.n}`, hint: "360 ÷ n" });
  const s2 = (M) => ({ kind: "num", ans: (M.s + 360 / M.n) % 360, label: "Second side's bearing (°)", why: () => `${M.s} + ${360 / M.n} → ${B3B1(M.s + 360 / M.n)}`, hint: "add the turn" });
  const s3 = (M) => ({ kind: "num", ans: (M.s + 2 * (360 / M.n)) % 360, label: "Third side's bearing (°)", why: () => `→ ${B3B1(M.s + 720 / M.n)}`, hint: "add it again; past 360, take 360 off" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A regular polygon with ${M.n} sides is walked clockwise, starting on ${B3B1(M.s)}.`, spec: WALKB1(M.n, M.s, 1), steps: steps(M) }; } });
  return { 1: { title: "walking a regular polygon", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Turn", "New: 360 ÷ n.", (M) => [s1(M)]), card("Second side", "New: add the turn.", (M) => [s1(M), s2(M)]), card("Third side", "New: and again.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
