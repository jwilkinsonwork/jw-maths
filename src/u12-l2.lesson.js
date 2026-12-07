// U12-L2 Bearings and the Cartesian plane: lesson-specific interactive code
const SEEDB2 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const B3B2 = (b) => String(Math.round(((b % 360) + 360) % 360)).padStart(3, "0") + "°";
const CO2 = (p) => `(${p[0] < 0 ? "−" + -p[0] : p[0]}, ${p[1] < 0 ? "−" + -p[1] : p[1]})`;
// points on a square grid: pts [[name, [x, y], label bearing]], lines [[a, b, dash]], bears [[at, to, t]]
const GRIDB2 = (pts, lines = [], bears = [], o = {}) => { const xs = pts.map((p) => p[1][0]), ys = pts.map((p) => p[1][1]), north = o.north || ["A"];
  return BEAR({ grid: { kind: "sq", x0: o.x0 != null ? o.x0 : Math.min(...xs) - 1, x1: o.x1 != null ? o.x1 : Math.max(...xs) + 1, y0: o.y0 != null ? o.y0 : Math.min(...ys) - 1, y1: o.y1 != null ? o.y1 : Math.max(...ys) + 2 },
    pts: pts.map(([n, at, lp]) => ({ n, at, north: north.includes(n), lp })), lines: lines.map(([a, b, dash]) => ({ a, b, dash })), bears: bears.map(([at, to, t]) => ({ at, to, t })), nl: 1.2 }); };
const ABB2 = (A, B, t = "?") => GRIDB2([["A", A, 225], ["B", B, Math.round(BRGOF(A, B))]], [["A", "B"]], [["A", "B", t]]);
const QUADB2 = (B, C, D, E) => GRIDB2([["A", [0, 0], 225], ["B", B, Math.round(BRGOF([0, 0], B))], ["C", C, Math.round(BRGOF([0, 0], C))], ["D", D, Math.round(BRGOF([0, 0], D))], ["E", E, Math.round(BRGOF([0, 0], E))]], [], [], { x0: -5, x1: 5, y0: -4, y1: 5 });
const DIRB2 = { 0: [0, 1], 45: [1, 1], 90: [1, 0], 135: [1, -1], 180: [0, -1], 225: [-1, -1], 270: [-1, 0], 315: [-1, 1] };

// ---------- explorer: move the point ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px"><span style="font-weight:800">Move B:</span><button type="button" data-m="-1,0">◀</button><button type="button" data-m="0,1">▲</button><button type="button" data-m="0,-1">▼</button><button type="button" data-m="1,0">▶</button></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:center"><div data-pic></div><div data-why class="u6x-why" style="font-size:19px"></div></div></div>`;
  const q = (s) => host.querySelector(s); let B = [3, 2];
  const CP = ["N", "NE", "E", "SE", "S", "SW", "W", "NW", "N"];
  function draw() { const b = BRGOF([0, 0], B), r = Math.round(b * 10) / 10, exact = Math.abs(b / 45 - Math.round(b / 45)) < 1e-9, lo = Math.floor(b / 45) * 45;
    q("[data-pic]").innerHTML = graph(GRIDB2([["A", [0, 0], 225], ["B", B, Math.round(b)]], [["A", "B"]], [["A", "B", B3B2(b)]], { x0: -5, x1: 5, y0: -5, y1: 5 }), 380).replace("<svg ", '<svg style="width:100%;max-height:50vh" ');
    q("[data-why]").innerHTML = `B is at ${CO2(B)}: ${B[0] ? Math.abs(B[0]) + (B[0] > 0 ? " right" : " left") : ""}${B[0] && B[1] ? ", " : ""}${B[1] ? Math.abs(B[1]) + (B[1] > 0 ? " up" : " down") : ""}.<br><br>Bearing of B from A: <b style="font-size:28px">${exact ? B3B2(b) : r + "°"}</b><br><br>` +
      (exact ? `Exactly on <b>${CP[Math.round(b / 45)]}</b>.` : `Between ${CP[lo / 45]} and ${CP[lo / 45 + 1]}:<br><b>${B3B2(lo)} &lt; bearing &lt; ${B3B2(lo + 45)}</b>`); }
  host.querySelectorAll("[data-m]").forEach((x) => (x.onclick = () => { const [dx, dy] = x.dataset.m.split(",").map(Number), nb = [B[0] + dx, B[1] + dy]; if (Math.abs(nb[0]) <= 5 && Math.abs(nb[1]) <= 5 && (nb[0] || nb[1])) { B = nb; draw(); } }));
  draw();
}

// ---------- key words ----------
const KWVIZ = {
  bearing: (t) => { const B = [[3, 2], [2, -3], [-3, -1], [-1, 3]][Math.floor(t / 1.4) % 4]; return { spec: ABB2([0, 0], B, B3B2(BRGOF([0, 0], B))), cap: `B at ${CO2(B)}: <b>${B3B2(BRGOF([0, 0], B))}</b>` }; },
  "compass point": (t) => { const b = [45, 135, 225, 315][Math.floor(t / 1.4) % 4], B = DIRB2[b].map((v) => v * 3); return { spec: ABB2([0, 0], B, B3B2(b)), cap: `Equal across and up/down: <b>${B3B2(b)}</b>` }; },
  "parallel lines": () => ({ spec: GRIDB2([["A", [0, 0], 270], ["B", [3, 3], 45], ["C", [1, -3], 180], ["D", [4, 0], 90]], [["A", "B"], ["C", "D"]], [["A", "B", "045°"], ["C", "D", "045°"]], { north: ["A", "C"] }), cap: "Same bearing: parallel" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  quarters: (t) => { const B = [[3, 2], [2, -3], [-3, -1], [-1, 3]][Math.floor(t / 1.4) % 4], b = BRGOF([0, 0], B), lo = Math.floor(b / 90) * 90; return { spec: ABB2([0, 0], B), step: `${B3B2(lo)} to ${B3B2(lo + 90)}`, cap: `about <b>${Math.round(b)}°</b>` }; },
  par: (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: GRIDB2([["A", [0, 0], 270], ["B", [3, 3], 45], ["C", [1, -3], 180], ["D", k ? [-2, -6] : [4, 0], k ? 225 : 90]], [["A", "B"], ["C", "D"]], [["A", "B", "045°"], ["C", "D", k ? "225°" : "045°"]], { north: ["A", "C"] }), step: k ? "180° apart" : "the same bearing", cap: "parallel" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDB2(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label }), BL = "Bearing (°)";
    const shuf = (opts) => { const o = opts.map((t, i) => ({ t, i })); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { opts: o.map((x) => x.t), v: o.findIndex((x) => x.i === 0) }; };
    const off = () => { let a, b; do { a = int(-4, 4); b = int(-4, 4); } while (!a || !b || Math.abs(a) === Math.abs(b)); return [a, b]; };
    const quadQ = () => { const B = off(), b = BRGOF([0, 0], B), lo = Math.floor(b / 90) * 90, ud = B[1] > 0 ? "up" : "down", lr = B[0] > 0 ? "right" : "left";
      return { q: `Use the diagram. B is ${ud} and to the ${lr} of A. The bearing of B from A is between ${B3B2(lo)} and what?`, a: B3B2(lo + 90), parts: [N(lo + 90, BL)], graph: QUADB2(B, [2, -3], [-4, 0], [-2, 3]) }; };
    const G = {
      "0-green-0": quadQ, "0-green-1": quadQ,
      "0-green-2": () => { const b = pick([0, 90, 180, 270]), k = int(2, 4), D = DIRB2[b].map((v) => v * k); return { q: `Use the diagram. D is straight ${{ 0: "up from", 90: "to the right of", 180: "down from", 270: "to the left of" }[b]} A. What is the bearing of D from A?`, a: B3B2(b), parts: [N(b, BL)], graph: QUADB2([3, 2], [2, -3], D, [-2, 3]) }; },
      "0-yellow-0": () => { const b = pick([45, 135, 225, 315]), k = int(2, 5), B = DIRB2[b].map((v) => v * k); return { q: `A is at (0, 0) and B is at ${CO2(B)}. What is the bearing of B from A?`, a: B3B2(b), parts: [N(b, BL)] }; },
      "0-yellow-1": () => { const b = pick([0, 90, 180, 270, 45, 135, 225, 315]), k = int(2, 6), A = [int(-3, 3), int(-3, 3)], B = [A[0] + DIRB2[b][0] * k, A[1] + DIRB2[b][1] * k]; return { q: `A is at ${CO2(A)} and B is at ${CO2(B)}. What is the bearing of B from A?`, a: B3B2(b), parts: [N(b, BL)] }; },
      "0-yellow-2": () => { const B = off(), b = BRGOF([0, 0], B), lo = Math.floor(b / 45) * 45, d = (v, w, n1, n2) => (v ? `${Math.abs(v)} ${v > 0 ? n1 : n2}` : ""); return { q: `B is ${d(B[0], 0, "right", "left")} and ${d(B[1], 0, "up", "down")} from A. Its bearing from A is between ${B3B2(lo)} and what?`, a: B3B2(lo + 45), parts: [N(lo + 45, BL)] }; },
      "0-red-0": () => { const b = pick([45, 135, 225, 315]), k = int(2, 5), A = [int(-3, 3), int(-3, 3)], B = [A[0] + DIRB2[b][0] * k, A[1] + DIRB2[b][1] * k]; return { q: `A is at ${CO2(A)} and B is at ${CO2(B)}. What is the bearing of B from A?`, a: B3B2(b), parts: [N(b, BL)] }; },
      "0-red-1": () => { const ref = pick([45, 135, 225, 315]), B = off(), b = BRGOF([0, 0], B); if (Math.floor(b / 90) !== Math.floor(ref / 90)) return null; const more = b > ref, opts = [`More than ${B3B2(ref)}`, `Less than ${B3B2(ref)}`], ans = more ? 0 : 1;
        return { q: `A is at (0, 0) and B is at ${CO2(B)}. Is the bearing of B from A more or less than ${B3B2(ref)}?`, a: opts[ans], parts: [C(opts, ans, "Answer")] }; },
      "0-red-2": () => { const b = pick([45, 135, 225, 315]), A = [int(-3, 4), int(1, 5) * (DIRB2[b][1] < 0 ? 1 : -1)], k = Math.abs(A[1]), x = A[0] + DIRB2[b][0] * k; return { q: `From A${CO2(A)}, a boat sails on a bearing of ${B3B2(b)} until it reaches the x-axis. What is its x-coordinate there?`, a: x < 0 ? `−${-x}` : `${x}`, parts: [N(x, "x")] }; },
      "1-green-0": () => { const b = pick([0, 45, 90, 135, 180, 225, 270, 315]), k = int(2, 3), B = DIRB2[b].map((v) => v * k); return { q: "Use the diagram. What is the bearing of B from A?", a: B3B2(b), parts: [N(b, BL)], graph: GRIDB2([["A", [0, 0], (b + 180) % 360], ["B", B, b]], [["A", "B"]], []) }; },
      "1-green-1": () => { const b = pick([0, 45, 90, 135, 180, 225, 270, 315]), k = int(2, 3), C0 = [int(-2, 2), int(-2, 2)], D = [C0[0] + DIRB2[b][0] * k, C0[1] + DIRB2[b][1] * k]; return { q: "Use the diagram. What is the bearing of D from C?", a: B3B2(b), parts: [N(b, BL)], graph: GRIDB2([["C", C0, (b + 180) % 360], ["D", D, b]], [["C", "D"]], [], { north: ["C"] }) }; },
      "1-green-2": () => { const b = pick([0, 90, 180, 270]), k = int(2, 4), E = [int(-2, 2), int(-2, 2)], F = [E[0] + DIRB2[b][0] * k, E[1] + DIRB2[b][1] * k]; return { q: "Use the diagram. What is the bearing of F from E?", a: B3B2(b), parts: [N(b, BL)], graph: GRIDB2([["E", E, (b + 180) % 360], ["F", F, b]], [["E", "F"]], [], { north: ["E"] }) }; },
      "1-yellow-0": () => { const b = pick([45, 135]), o = b === 45 ? 135 : 45, S = shuf(["CD", "EF", "GH"]); const ans = S.opts.indexOf("CD"); return { q: `AB is on a bearing of ${B3B2(b)}. CD is on ${B3B2(b + 180)}, EF is on ${B3B2(o)} and GH is on ${B3B2(o + 90)}. Which line is parallel to AB?`, a: "CD", parts: [C(S.opts, ans, "Line")] }; },
      "1-yellow-1": () => { const b = 5 * int(1, 35); return { q: `A line PQ is on a bearing of ${B3B2(b)}. Lines parallel to PQ are on ${B3B2(b)} or on what other bearing?`, a: B3B2(b + 180), parts: [N((b + 180) % 360, BL)] }; },
      "1-yellow-2": () => { const b = pick([45, 135, 225, 315]), k = int(2, 4), A = [int(0, 6), int(0, 6)], E = [A[0] + DIRB2[b][0] * k, A[1] + DIRB2[b][1] * k]; return { q: `From A${CO2(A)}, go ${k} diagonal steps on a bearing of ${B3B2(b)}. Where do you end up?`, a: CO2(E), parts: [N(E[0], "x"), N(E[1], "y")] }; },
      "1-red-0": () => { const b = pick([45, 135, 225, 315]), A = [int(2, 7), int(1, 6)], k = int(2, 4), E = [A[0] + DIRB2[b][0] * k, A[1] + DIRB2[b][1] * k]; return { q: `From A${CO2(A)}, go on a bearing of ${B3B2(b)} until x = ${E[0] < 0 ? "−" + -E[0] : E[0]}. What is the y-coordinate there?`, a: `${E[1]}`, parts: [N(E[1], "y")] }; },
      "1-red-1": () => { const b = 5 * int(1, 71); return { q: `AB and CD are parallel. AB is on a bearing of ${B3B2(b)}. CD points the other way. What is the bearing of D from C?`, a: B3B2(b + 180), parts: [N((b + 180) % 360, BL)] }; },
      "1-red-2": () => { const [a, b] = pick([[90, 0], [90, 180], [270, 0], [270, 180], [0, 90], [0, 270], [180, 90], [180, 270]]), k = int(2, 6), v = [(DIRB2[a][0] + DIRB2[b][0]) * k, (DIRB2[a][1] + DIRB2[b][1]) * k], r = BRGOF([0, 0], v);
        return { q: `Q is ${k} squares from P on a bearing of ${B3B2(a)}. R is ${k} squares from Q on a bearing of ${B3B2(b)}. What is the bearing of R from P?`, a: B3B2(r), parts: [N(Math.round(r) % 360, BL)] }; },
    };
    let out = null; for (let k = 0; k < 60 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Up and right: N to E. Down and right: E to S…", look: [/between/] }, "0-green-1": { how: 0, t: "Which quarter is B in?", look: [/between/] },
    "0-green-2": { how: 0, t: "Straight up 000°, right 090°, down 180°, left 270°.", look: [/straight/] }, "0-yellow-0": { how: 2, t: "Equal across and up/down: a diagonal compass point.", look: [/bearing/] },
    "0-yellow-1": { how: 2, t: "Find how B moves from A.", look: [/bearing/] }, "0-yellow-2": { how: 0, t: "Quarter first, then compare across with up/down.", look: [/between/] },
    "0-red-0": { how: 2, t: "Across and up/down from A: equal, so a diagonal.", look: [/bearing/] }, "0-red-1": { how: 0, t: "Compare across with up/down.", look: [/more or less/] },
    "0-red-2": { how: 2, t: "A diagonal bearing: same steps across as down.", look: [/x-coordinate/] }, "1-green-0": { how: 0, t: "Grid line or diagonal?", look: [/bearing/] },
    "1-green-1": { how: 0, t: "Grid line or diagonal?", look: [/bearing/] }, "1-green-2": { how: 0, t: "Along a grid line.", look: [/bearing/] },
    "1-yellow-0": { how: 1, t: "Same bearing or 180° apart.", look: [/parallel/] }, "1-yellow-1": { how: 1, t: "Add or take off 180°.", look: [/parallel/] },
    "1-yellow-2": { how: 2, t: "Each step: 1 across and 1 up/down.", look: [/end up/] }, "1-red-0": { how: 2, t: "Count the steps to reach that x.", look: [/y-coordinate/] },
    "1-red-1": { how: 1, t: "The other way: 180° apart.", look: [/other way/] }, "1-red-2": { how: 2, t: "Sketch it: equal across and up/down.", look: [/R from P/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Bearings on a grid", intro: "A new question every time. Pick your level.",
  note: "Easy: along a grid line. Medium: along a diagonal. Hard: parallel lines.",
  make(level) {
    const R = SEEDB2(Math.floor(Math.random() * 1e9)), k = 2 + Math.floor(R() * 4);
    if (level === "easy") { const b = [0, 90, 180, 270][Math.floor(R() * 4)], B = DIRB2[b].map((v) => v * k); return { q: `A is at (0, 0) and B is at ${CO2(B)}. What is the bearing of B from A?`, ans: b, work: `${B3B2(b)}.` }; }
    if (level === "medium") { const b = [45, 135, 225, 315][Math.floor(R() * 4)], B = DIRB2[b].map((v) => v * k); return { q: `A is at (0, 0) and B is at ${CO2(B)}. What is the bearing of B from A?`, ans: b, work: `Equal across and up/down: ${B3B2(b)}.` }; }
    const b = 5 * (1 + Math.floor(R() * 35)); return { q: `AB is on a bearing of ${B3B2(b)}. What other bearing gives a line parallel to AB?`, ans: (b + 180) % 360, work: `${b} + 180 = ${b + 180}: ${B3B2(b + 180)}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1], ["1-yellow-0", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Shapes 1: where is B? Shapes 2: the bearing of each line.", items: [
  { label: "Shapes 1", spec: BEARS([[1, 3], [3, -1], [-1, -3], [-1, 3]].map((B) => ABB2([0, 0], B).bear), { cols: 2 }) },
  { label: "Shapes 2", spec: BEARS([45, 90, 225, 315].map((b) => GRIDB2([["A", [0, 0], (b + 180) % 360], ["B", DIRB2[b].map((v) => v * 3), b]], [["A", "B"]], []).bear), { cols: 2 }) }] };

// ---------- Build it up: estimating a bearing ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDB2(Math.floor(Math.random() * 1e9)); let a, b; do { a = Math.floor(R() * 9) - 4; b = Math.floor(R() * 9) - 4; } while (!a || !b || Math.abs(a) === Math.abs(b)); const br = BRGOF([0, 0], [a, b]); return { B: [a, b], br, lo90: Math.floor(br / 90) * 90, lo45: Math.floor(br / 45) * 45 }; };
  const s1 = (M) => ({ kind: "num", ans: M.lo90, label: "Quarter: from (°)", why: () => `from ${B3B2(M.lo90)} to ${B3B2(M.lo90 + 90)}`, hint: "which quarter?" });
  const s2 = (M) => ({ kind: "num", ans: M.lo45, label: "Narrower: from (°)", why: () => `between ${B3B2(M.lo45)} and ${B3B2(M.lo45 + 45)}`, hint: "compare across with up/down" });
  const s3 = (M) => ({ kind: "num", ans: M.lo45 + 45, label: "… up to (°)", why: () => `${B3B2(M.lo45)} < bearing < ${B3B2(M.lo45 + 45)}`, hint: "45° more" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A is at (0, 0) and B is at ${CO2(M.B)}. Narrow down the bearing of B from A.`, spec: ABB2([0, 0], M.B), steps: steps(M) }; } });
  return { 0: { title: "narrowing down a bearing", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Quarter", "New: which quarter.", (M) => [s1(M)]), card("Half of it", "New: compare.", (M) => [s1(M), s2(M)]), card("Inequality", "New: write it.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
