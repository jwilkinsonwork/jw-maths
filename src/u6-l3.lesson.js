// U6-L3 Sharing in a ratio: lesson-specific interactive code
const { R: rI, pick: pK, fr: FR6, rat: RAT, bar: BAR, whole: WHOLE, simp: SIMP, gcd: GCD, gcdAll: GCDA, fmt: FMT } = U6;
// a triangle drawn to scale from its two base angles; a rectangle; labels inside
const TRI = (A, B, labels) => { const ta = Math.tan((A * Math.PI) / 180), tb = Math.tan((B * Math.PI) / 180), x = (10 * tb) / (ta + tb), y = x * ta, P = [[0, 0], [10, 0], [x, y]], cx = (10 + x) / 3, cy = y / 3;
  const at = (i, f) => [P[i][0] + (cx - P[i][0]) * f, P[i][1] + (cy - P[i][1]) * f];
  return { sketch: true, noAxes: true, axisAtMin: true, xr: [-0.4, 10.4, 1], yr: [y / 2 - 5.4, y / 2 + 5.4, 1], polys: [{ pts: P, color: "accent3", fill: 0.12 }],
    txt: labels.map((t, i) => { const [lx, ly] = at(i, i === 2 ? 0.45 : 0.42); return { x: lx, y: ly, t, color: "accent1", size: 1.05 }; }) }; };
const RECT = (l, w, ll, wl) => ({ sketch: true, noAxes: true, axisAtMin: true, xr: [-0.6, l + 3.4, 1], yr: [w / 2 - (l + 4) / 2, w / 2 + (l + 4) / 2, 1], polys: [{ pts: [[0, 0], [l, 0], [l, w], [0, w]], color: "accent3", fill: 0.12 }],
  txt: [{ x: l / 2, y: -0.7, t: ll, color: "accent1" }, { x: l + 0.1, y: w / 2, t: wl, color: "accent1", anchor: "start" }] });
const PARTS = (n) => `${n} part${n === 1 ? "" : "s"}`;
// ratios whose parts add to a number that divides the total exactly
const fits = (tot, k, lo = 1, hi = 9) => { const out = []; const go = (v) => { if (v.length === k) { const s = v.reduce((a, b) => a + b, 0); if (tot % s === 0 && new Set(v).size > 1) out.push(v.slice()); return; } for (let x = lo; x <= hi; x++) { v.push(x); go(v); v.pop(); } }; go([]); return out.filter((v) => GCDA(v) === 1); };

// ---------- explorer: the sharing machine ----------
function mountExplorer(host) {
  const v = { a: 2, b: 5, k: 5, mode: 0 }, MODES = ["You know the total", "You know the first share", "You know the difference"];
  host.innerHTML = `<div class="u6x"><div class="u6x-top">
    ${[["a", "First part", "accent1"], ["b", "Second part", "accent3"], ["k", "£ in one part", "accent5"]].map(([id, n, c]) => `<div class="u6x-ctl"><b style="color:${COL[c]}">${n}</b><button type="button" data-d="${id}:-1" aria-label="less">−</button><span data-n="${id}"></span><button type="button" data-d="${id}:1" aria-label="more">+</button></div>`).join("")}
    <button type="button" data-mode></button></div>
    <div class="u6x-pic" style="grid-template-columns:1fr"><div data-bar style="width:min(100%,640px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pw"><b>Parts in the whole</b><span data-t></span></div><div class="u6pp"><b>One part</b><span data-o></span></div><div class="u6pp"><b>The shares</b><span data-s></span></div><div class="u6pw"><b>Difference</b><span data-df></span></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s), lim = { a: [1, 9], b: [1, 9], k: [1, 12] };
  function draw() {
    const { a, b, k, mode } = v, t = a + b, A = a * k, B = b * k, d = Math.abs(A - B);
    host.querySelectorAll("[data-n]").forEach((e) => (e.textContent = v[e.dataset.n]));
    q("[data-mode]").textContent = "🔁 " + MODES[mode];
    const spec = BAR([a, b], { names: ["First", "Second"], txt: [`£${k}`, `£${k}`], brace: mode === 0 ? `£${A + B}` : undefined, right: mode === 1 ? [`£${A}`, ""] : mode === 2 ? (a > b ? ["", `£${d} less`] : ["", `£${d} more`]) : undefined });
    q("[data-bar]").innerHTML = graph(spec, 520);
    q("[data-t]").textContent = t; q("[data-o]").textContent = `£${k}`; q("[data-s]").textContent = `£${A} and £${B}`; q("[data-df]").textContent = `£${d}`;
    const why = [`You know the total: £${A + B} fills all ${t} boxes, so one box is £${A + B} ÷ ${t} = £${k}.`,
      `You know the first share: £${A} fills ${PARTS(a)}, so one box is £${A} ÷ ${a} = £${k}.`,
      a === b ? "The parts are equal, so there's no difference: you can't find one box from it." : `You know the difference: £${d} fills the ${PARTS(Math.abs(a - b))} extra, so one box is £${d} ÷ ${Math.abs(a - b)} = £${k}.`][mode];
    q("[data-why]").innerHTML = why + ` Then the shares are ${a} × £${k} = <b>£${A}</b> and ${b} × £${k} = <b>£${B}</b>.`;
  }
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, d] = bt.dataset.d.split(":"); v[id] = Math.min(lim[id][1], Math.max(lim[id][0], v[id] + +d)); draw(); }));
  q("[data-mode]").onclick = () => { v.mode = (v.mode + 1) % 3; draw(); };
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "share in a ratio": (t) => { const C = [[2, 5, 5], [3, 1, 6], [1, 2, 4]], [a, b, k] = C[Math.floor(t / 3) % C.length];
    return { spec: BAR([a, b], { names: ["A", "B"], txt: [`£${k}`, `£${k}`], brace: `£${(a + b) * k}` }), cap: `£${(a + b) * k} in the ratio ${a} : ${b}: <b>£${a * k}</b> and <b>£${b * k}</b>` }; },
  total: (t) => { const n = 1 + (Math.floor(t / 1) % 7);
    return { spec: { bar: { rows: [{ label: "A", segs: [{ n: Math.min(n, 2), color: "accent1", txt: "£5" }, { n: 2 - Math.min(n, 2), color: "accent1", blank: true }] }, { label: "B", segs: [{ n: Math.max(0, n - 2), color: "accent3", txt: "£5" }, { n: 5 - Math.max(0, n - 2), color: "accent3", blank: true }] }], brace: "£35" } }, cap: `The total fills every box: ${n} of 7 so far` }; },
  difference: (t) => { const on = Math.floor(t / 1.5) % 2;
    return { spec: { bar: { rows: [{ label: "A", segs: [{ n: 2, color: "accent1", txt: "£5" }] }, { label: "B", segs: [{ n: 2, color: "accent3", txt: "£5" }, { n: 3, color: on ? "accent4" : "accent3", txt: "£5" }] }] } }, cap: "B has <b>3 extra boxes</b> = the difference, £15" }; },
  "angles in a triangle": (t) => { const C = [[40, 60], [30, 60], [36, 72]], [A, B] = C[Math.floor(t / 3) % C.length];
    return { spec: TRI(A, B, [`${A}°`, `${B}°`, `${180 - A - B}°`]), cap: `${A}° + ${B}° + ${180 - A - B}° = <b>180°</b>` }; },
  perimeter: (t) => { const C = [[6, 4], [8, 2], [5, 5]], [l, w] = C[Math.floor(t / 3) % C.length];
    return { spec: RECT(l, w, `${l} cm`, `${w} cm`), cap: `${l} + ${w} + ${l} + ${w} = <b>${2 * (l + w)} cm</b>; half of it is one length + one width` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // £35 falling into 7 equal boxes
  share: (t) => { const n = Math.floor(t / 0.8) % 9, f = Math.min(n, 7);
    return { spec: { bar: { rows: [{ label: "Ali", segs: [{ n: Math.min(f, 2), color: "accent1", txt: "£5" }, { n: 2 - Math.min(f, 2), color: "accent1", blank: true }] }, { label: "Ben", segs: [{ n: Math.max(0, f - 2), color: "accent3", txt: "£5" }, { n: 5 - Math.max(0, f - 2), color: "accent3", blank: true }] }], brace: "£35", bh: 90, fs: 26, square: true } },
      step: f < 7 ? `${f} of 7 boxes` : "£10 and £25", cap: f < 7 ? "£35 shared in the ratio 2 : 5: every box gets the same, <b>£5</b>" : "Ali gets <b>£10</b>, Ben gets <b>£25</b>" }; },
  // a triangle whose angles are always in the ratio 2 : 3 : 4
  shapes: (t) => { const k = Math.floor(t / 2.2) % 3, C = [[40, 60, "2 : 3 : 4"], [30, 60, "1 : 2 : 3"], [36, 72, "1 : 2 : 2"]], [A, B, r] = C[k];
    return { spec: TRI(A, B, [`${A}°`, `${B}°`, `${180 - A - B}°`]), step: r, cap: `Angles in the ratio ${r}: 180° shared in ${r.split(" : ").reduce((a, b) => a + +b, 0)} parts` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const NAMES = [["Ali", "Bea"], ["Cat", "Dan"], ["Eve", "Fay"], ["Gus", "Hal"], ["Ivy", "Jay"]];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const cop = (lo, hi) => { let a, b; do { a = int(lo, hi); b = int(lo, hi); } while (a === b || GCD(a, b) !== 1); return [a, b]; };
    const share = (v, tot, unit = "") => v.map((x, i) => ({ t: "num", v: (x * tot) / v.reduce((a, b) => a + b, 0), label: `Share ${i + 1}${unit}` }));
    const G = {
      "0-green-0": () => { const b = int(2, 5), k = int(2, 9), tot = (1 + b) * k; return { q: `Share £${tot} in the ratio 1 : ${b}. (1 + ${b} = ${1 + b} parts.)`, a: `£${tot} ÷ ${1 + b} = £${k}: £${k} and £${b * k}`, parts: share([1, b], tot, " (£)"), graph: BAR([1, b], { names: ["A", "B"], brace: `£${tot}` }) }; },
      "0-green-1": () => { const [a, b] = cop(1, 5), k = int(2, 9), tot = (a + b) * k; return { q: `Share ${tot} sweets in the ratio ${a} : ${b}.`, a: `${a + b} parts, ${k} each: ${a * k} and ${b * k}`, parts: share([a, b], tot) }; },
      "0-green-2": () => { const v = pick([[1, 2, 3], [1, 1, 2], [1, 2, 2], [2, 3, 1], [1, 3, 4], [1, 2, 5]]), s = v[0] + v[1] + v[2], k = int(2, 8); return { q: `Share £${s * k} in the ratio ${v.join(" : ")}.`, a: `${s} parts, £${k} each: ${v.map((x) => "£" + x * k).join(", ")}`, parts: share(v, s * k, " (£)") }; },
      "0-yellow-0": () => { const [a, b] = cop(2, 9), k = int(6, 15), tot = (a + b) * k; return { q: `Share £${tot} in the ratio ${a} : ${b}.`, a: `${a + b} parts, £${k} each: £${a * k} and £${b * k}`, parts: share([a, b], tot, " (£)") }; },
      "0-yellow-1": () => { const [p, q] = pick(NAMES), [a, b] = cop(2, 9), k = int(3, 12); return { q: `${p} and ${q} share money in the ratio ${a} : ${b}. ${p} gets £${a * k}. How much does ${q} get?`, a: `${a} parts = £${a * k}, 1 part = £${k}: ${q} gets £${b * k}`, parts: [{ t: "num", v: b * k, label: `${q} (£)` }] }; },
      "0-yellow-2": () => { let v; do { v = [int(1, 6), int(1, 6), int(1, 6)]; } while (new Set(v).size < 3 || GCDA(v) > 1); const s = v[0] + v[1] + v[2], k = pick([5, 10, 15, 20, 25]); return { q: `Share ${s * k} ml in the ratio ${v.join(" : ")}.`, a: `${s} parts, ${k} ml each: ${v.map((x) => x * k + " ml").join(", ")}`, parts: share(v, s * k, " (ml)") }; },
      "0-red-0": () => { const [p, q] = pick(NAMES); let a, b; do { [a, b] = cop(1, 9); } while (b - a < 2); const k = int(3, 9); return { q: `${p} and ${q} share sweets in the ratio ${a} : ${b}. ${q} gets ${(b - a) * k} more sweets than ${p}. How many sweets are there altogether?`, a: `${b - a} extra parts = ${(b - a) * k}, 1 part = ${k}: ${a + b} × ${k} = ${(a + b) * k}`, parts: [{ t: "num", v: (a + b) * k, label: "Altogether" }] }; },
      "0-red-1": () => { let a, c, k; do { a = int(3, 9); c = int(2, a - 1); k = int(2, 12); } while ((a * k) % c !== 0 || (a * k) / c <= k || (1 + a) * k > 120); const red = k, blue = a * k, need = blue / c;
        return { q: `A bag has ${red + blue} counters. Red : blue = 1 : ${a}. How many red counters must be added to make the ratio 1 : ${c}?`, a: `Red ${red}, blue ${blue}. For 1 : ${c} with ${blue} blue, red must be ${need}: add ${need - red}`, parts: [{ t: "num", v: need - red, label: "Red to add" }] }; },
      "0-red-2": () => { const [l, w] = pick([[5, 1], [3, 1], [4, 1], [3, 2], [5, 2], [4, 3], [7, 2]]), k = int(2, 8), P = 2 * (l + w) * k; return { q: `A ${P} cm piece of wire is bent into a rectangle. Its length : width = ${l} : ${w}. How long is the rectangle?`, a: `Length + width = ${P / 2} cm, ${l + w} parts, ${k} cm each: length ${l * k} cm`, parts: [{ t: "num", v: l * k, label: "Length (cm)" }] }; },
      "1-green-0": () => { const [a, b] = cop(1, 9), k = int(2, 9), tot = (a + b) * k; return { q: `A ${tot} cm stick is cut into two pieces in the ratio ${a} : ${b}. How long is each piece?`, a: `${a + b} parts, ${k} cm each: ${a * k} cm and ${b * k} cm`, parts: share([a, b], tot, " (cm)"), graph: WHOLE([a, b], { top: `${tot} cm` }) }; },
      "1-green-1": () => { const b = pick([2, 3, 4, 5, 8, 9, 11, 14, 17, 19]); return { q: `Two angles on a straight line are in the ratio 1 : ${b}. Find both angles. (Angles on a line add to 180°.)`, a: `${1 + b} parts, ${180 / (1 + b)}° each: ${180 / (1 + b)}° and ${(180 * b) / (1 + b)}°`, parts: share([1, b], 180, " (°)") }; },
      "1-green-2": () => { const v = pick([[1, 2, 3], [1, 1, 4], [1, 2, 6], [1, 1, 2], [1, 3, 5], [1, 2, 2], [2, 3, 4], [1, 1, 7], [1, 4, 4], [2, 2, 5], [1, 5, 6], [3, 4, 5]]); return { q: `The angles in a triangle are in the ratio ${v.join(" : ")}. Find each angle.`, a: `${v.reduce((a, b) => a + b, 0)} parts: ${v.map((x) => (180 * x) / v.reduce((a, b) => a + b, 0) + "°").join(", ")}`, parts: share(v, 180, " (°)") }; },
      "1-yellow-0": () => { const v = pick(fits(180, 3, 1, 9).filter((x) => x[0] < x[1] && x[1] < x[2])), s = v[0] + v[1] + v[2]; return { q: `The angles in a triangle are in the ratio ${v.join(" : ")}. Find the largest angle.`, a: `${s} parts, ${180 / s}° each: ${(180 * v[2]) / s}°`, parts: [{ t: "num", v: (180 * v[2]) / s, label: "Largest angle (°)" }] }; },
      "1-yellow-1": () => { const [l, w] = pick([[4, 1], [3, 1], [5, 2], [3, 2], [7, 3], [5, 3], [2, 1]]), k = int(2, 9), P = 2 * (l + w) * k; return { q: `A rectangle has length : width = ${l} : ${w}. Its perimeter is ${P} cm. Find its length and width.`, a: `Length + width = ${P / 2} cm, ${l + w} parts: ${l * k} cm and ${w * k} cm`, parts: [{ t: "num", v: l * k, label: "Length (cm)" }, { t: "num", v: w * k, label: "Width (cm)" }] }; },
      "1-yellow-2": () => { const v = pick(fits(360, 3, 1, 9).filter((x) => x[0] < x[1] && x[1] < x[2])), s = v[0] + v[1] + v[2]; return { q: `Three angles around a point are in the ratio ${v.join(" : ")}. Find the smallest angle.`, a: `${s} parts, ${360 / s}° each: ${(360 * v[0]) / s}°`, parts: [{ t: "num", v: (360 * v[0]) / s, label: "Smallest angle (°)" }] }; },
      "1-red-0": () => { const [a, b] = pick([[2, 5], [1, 7], [3, 4], [4, 1], [2, 1], [1, 4], [3, 2], [5, 8]].filter((x) => 180 % (2 * x[0] + x[1]) === 0)), s = 2 * a + b, big = Math.max(a, b) * 180 / s;
        const yes = r() < 0.5, w = yes ? pick([[2, 3, 2], [4, 1, 1], [3, 3, 4], [1, 5, 5]]) : pick([[1, 2, 3], [2, 3, 4], [1, 3, 5], [2, 3, 5]]);
        return { q: `An isosceles triangle has angles in the ratio ${a} : ${a} : ${b}. Find the largest angle. Could an isosceles triangle have angles in the ratio ${w.join(" : ")}?`, a: `${s} parts, ${180 / s}° each: ${big}°. ${yes ? "Yes: two of the parts are equal, so two angles are equal" : "No: all three parts are different, so no two angles are equal"}`, parts: [{ t: "num", v: big, label: "Largest angle (°)" }, { t: "yn", v: yes, label: "Could it be isosceles?" }] }; },
      "1-red-1": () => { const [l, w] = pick([[3, 2], [4, 1], [5, 3], [2, 1], [5, 2], [4, 3]]), k = int(2, 7), P = 2 * (l + w) * k; return { q: `A rectangle has length : width = ${l} : ${w} and a perimeter of ${P} cm. Find its area.`, a: `Length + width = ${P / 2} cm, ${l + w} parts of ${k} cm: ${l * k} cm × ${w * k} cm = ${l * w * k * k} cm²`, parts: [{ t: "num", v: l * w * k * k, label: "Area (cm²)" }] }; },
      "1-red-2": () => { const v = pick(fits(360, 4, 1, 6).filter((x) => x[0] <= x[1] && x[1] <= x[2] && x[2] <= x[3] && (360 * x[3]) / x.reduce((a, b) => a + b, 0) < 180)), s = v.reduce((a, b) => a + b, 0); return { q: `The angles of a quadrilateral are in the ratio ${v.join(" : ")}. What is the largest angle?`, a: `Angles in a quadrilateral add to 360°: ${s} parts, ${360 / s}° each: ${(360 * v[3]) / s}°`, parts: [{ t: "num", v: (360 * v[3]) / s, label: "Largest angle (°)" }] }; },
    };
    return (G[slot] || G["0-green-1"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Divide the total by the number of parts. That's one part.", look: [/\d+ parts/] },
    "0-green-1": { how: 0, t: "Add the parts, then divide the sweets by that.", look: [/ratio \d+ : \d+/] },
    "0-green-2": { how: 0, t: "Three parts to add this time.", look: [/\d+ : \d+ : \d+/] },
    "0-yellow-0": { how: 0, t: "Add the parts, find one part, then multiply.", look: [/ratio \d+ : \d+/] },
    "0-yellow-1": { how: 1, t: "The share you know fills its boxes. How much is one box?", look: [/gets £\d+/] },
    "0-yellow-2": { how: 0, t: "Add all three parts for the number of boxes.", look: [/\d+ : \d+ : \d+/] },
    "0-red-0": { how: 2, t: "The difference fills the extra boxes in the bigger share.", look: [/\d+ more/] },
    "0-red-1": { how: 0, t: "Find the red and blue first. The blue doesn't change.", look: [/1 : \d+\. How/, /ratio 1 : \d+\?/] },
    "0-red-2": { how: 0, t: "The wire is the perimeter. One length plus one width is half of it.", look: [/\d+ cm piece/] },
    "1-green-0": { how: 0, t: "Share the whole length in the ratio.", look: [/\d+ cm stick/] },
    "1-green-1": { how: 2, t: "Share 180° in the ratio.", look: [/180°/] },
    "1-green-2": { how: 0, t: "Share 180° in the ratio.", look: [/\d+ : \d+ : \d+/] },
    "1-yellow-0": { how: 0, t: "Share 180°, then take the biggest part.", look: [/\d+ : \d+ : \d+/] },
    "1-yellow-1": { how: 1, t: "Halve the perimeter first.", look: [/perimeter is \d+/] },
    "1-yellow-2": { how: 2, t: "Angles around a point add to 360°.", look: [/around a point/] },
    "1-red-0": { how: 0, t: "Isosceles: two angles are equal. Share 180° in the ratio.", look: [/isosceles/] },
    "1-red-1": { how: 1, t: "Find the length and width first, then multiply.", look: [/perimeter of \d+/] },
    "1-red-2": { how: 2, t: "The angles of a quadrilateral add to 360°.", look: [/quadrilateral/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: sharing generator ----------
const EXT = u6Ext({
  title: "Sharing generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: share a total in a ratio. Medium: three parts, one share given, or the difference given. Hard: angles and rectangles.",
  make(level) {
    const R = U6.R, P = U6.pick; let a, b; do { a = R(1, 9); b = R(1, 9); } while (a === b || GCD(a, b) > 1);
    if (level === "easy") { const k = R(2, 12), big = Math.random() < 0.5; return { q: `Share £${(a + b) * k} in the ratio ${a} : ${b}. What is the ${big ? "larger" : "smaller"} share?`, ans: (big ? Math.max(a, b) : Math.min(a, b)) * k, spec: BAR([a, b], { names: ["A", "B"], brace: `£${(a + b) * k}` }), work: `${a + b} parts, £${k} each: £${a * k} and £${b * k}.` }; }
    if (level === "medium") { const kind = P(["three", "one", "diff"]), k = R(3, 12);
      if (kind === "three") { let v; do { v = [R(1, 6), R(1, 6), R(1, 6)]; } while (new Set(v).size < 3); const s = v[0] + v[1] + v[2]; return { q: `Share ${s * k} kg in the ratio ${v.join(" : ")}. What is the largest share in kg?`, ans: Math.max(...v) * k, spec: BAR(v, { names: ["A", "B", "C"], brace: `${s * k} kg` }), work: `${s} parts, ${k} kg each: ${v.map((x) => x * k).join(", ")} kg.` }; }
      if (kind === "one") return { q: `A and B share money in the ratio ${a} : ${b}. A gets £${a * k}. How much is shared altogether?`, ans: (a + b) * k, spec: BAR([a, b], { names: ["A", "B"], right: [`£${a * k}`, "?"] }), work: `${a} parts = £${a * k}, 1 part = £${k}: ${a + b} × £${k} = £${(a + b) * k}.` };
      const lo = Math.min(a, b), hi = Math.max(a, b); return { q: `A and B share sweets in the ratio ${lo} : ${hi}. B gets ${(hi - lo) * k} more than A. How many does A get?`, ans: lo * k, spec: BAR([lo, hi], { names: ["A", "B"] }), work: `${hi - lo} extra parts = ${(hi - lo) * k}, 1 part = ${k}: A gets ${lo} × ${k} = ${lo * k}.` }; }
    const kind = P(["tri", "rect", "point"]);
    if (kind === "tri") { const v = P(fits(180, 3, 1, 9)), s = v[0] + v[1] + v[2], i = R(0, 2); return { q: `The angles in a triangle are in the ratio ${v.join(" : ")}. Find the angle that is ${v[i]} part${v[i] > 1 ? "s" : ""}. (Give it in degrees.)`, ans: (180 * v[i]) / s, work: `180° in ${s} parts, ${180 / s}° each: ${v[i]} × ${180 / s}° = ${(180 * v[i]) / s}°.` }; }
    if (kind === "rect") { const [l, w] = P([[3, 2], [4, 1], [5, 3], [2, 1], [5, 2], [7, 3]]), k = R(2, 8), Pm = 2 * (l + w) * k, area = Math.random() < 0.5; return { q: `A rectangle has length : width = ${l} : ${w}. Its perimeter is ${Pm} cm. What is its ${area ? "area in cm²" : "width in cm"}?`, ans: area ? l * w * k * k : w * k, spec: RECT(l * 2, w * 2, `${l} parts`, `${w} parts`), work: `Length + width = ${Pm / 2} cm, ${l + w} parts of ${k} cm: ${l * k} cm by ${w * k} cm${area ? `, area ${l * w * k * k} cm²` : ""}.` }; }
    const v = P(fits(360, 3, 1, 9)), s = v[0] + v[1] + v[2]; return { q: `Three angles around a point are in the ratio ${v.join(" : ")}. What is the largest angle in degrees?`, ans: (360 * Math.max(...v)) / s, work: `360° in ${s} parts, ${360 / s}° each: ${Math.max(...v)} × ${360 / s}° = ${(360 * Math.max(...v)) / s}°.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "practice bar model", sub: "Bar model 1 is for Bronze question 3.", items: [{ label: "Bar model 1", spec: BAR([2, 3], { names: ["A", "B"], brace: "£50" }) }] };

// ---------- Build it up: share a total in a ratio, one step at a time ----------
const BUILDUP = (() => {
  const R = U6.R;
  const mix = () => { let a, b; do { a = R(1, 9); b = R(1, 9); } while (a === b || GCD(a, b) > 1); const k = R(2, 12); return { a, b, k, T: (a + b) * k }; };
  const pic = (M) => BAR([M.a, M.b], { names: ["A", "B"], brace: `£${M.T}` });
  const tp = (M) => ({ kind: "num", ans: M.a + M.b, label: "How many <b>parts</b> make the whole?", why: () => "Add the parts of the ratio.", hint: `${M.a} + ${M.b}` });
  const op = (M) => ({ kind: "num", ans: M.k, label: "How much is <b>one part</b>? (£)", why: () => "Divide the total by the number of parts.", hint: `£${M.T} ÷ ${M.a + M.b}` });
  const sA = (M) => ({ kind: "num", ans: M.a * M.k, label: "How much does <b>A</b> get? (£)", why: () => "Multiply one part by A's parts.", hint: `${M.a} × one part` });
  const sB = (M) => ({ kind: "num", ans: M.b * M.k, label: "How much does <b>B</b> get? (£)", why: () => "Multiply one part by B's parts.", hint: `${M.b} × one part` });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Share £${M.T} between A and B in the ratio ${M.a} : ${M.b}.`, spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Parts in the whole", "New: add the parts.", (M) => [tp(M)]),
    card("One part", "New: divide the total by the parts.", (M) => [tp(M), op(M)]),
    card("The first share", "New: multiply one part for A.", (M) => [tp(M), op(M), sA(M)]),
    card("Both shares", "New: multiply for B, and check they add up.", (M) => [tp(M), op(M), sA(M), sB(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: `Share £${M.T} between A and B in the ratio ${M.a} : ${M.b}.`, spec: pic(M), steps: [
      { kind: "page", label: "Write one part, then each share. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "one part: £", ans: M.k, why: () => "Total ÷ parts.", hint: "Divide." },
        { kind: "num", pre: "A: £", ans: M.a * M.k, why: () => "A's parts × one part.", hint: "Multiply." },
        { kind: "num", pre: "B: £", ans: M.b * M.k, why: () => "B's parts × one part.", hint: "Multiply." }] }] }; } },
  ];
  return { 0: { title: "share in a ratio", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
