// U5-L8 Applying rounding and estimating knowledge to solve problems: lesson-specific interactive code
const { fmt: F, fix: FX, roundTo: rnd, bounds: BND, boundsLine: BLN } = U5;
const EXPO = (x) => Math.floor(Math.log10(Math.abs(x)) + 1e-9);
const R1 = (x) => rnd(x, FX(10 ** EXPO(x))); // round to 1 significant figure
const UP = (x) => Math.ceil(FX(x) - 1e-9); // round up to whole items
const P2 = (x) => FX(Math.round(FX(x * 100)) / 100); // to the nearest penny
const SQ = "square metres";
// the area of each kind of shape, exactly or with every length rounded to 1 s.f.
const AREA = {
  rect: (o, f = (x) => x) => FX(f(o.w) * f(o.h)),
  tri: (o, f = (x) => x) => FX(0.5 * f(o.w) * f(o.h)),
  L: (o, f = (x) => x) => FX(f(o.a[0]) * f(o.a[1]) + f(o.b[0]) * f(o.b[1])),
  rectcut: (o, f = (x) => x) => FX(f(o.w) * f(o.h) - 0.5 * f(o.tw) * f(o.th)),
};
const areaOf = (o) => AREA[o.kind](o), estOf = (o) => AREA[o.kind](o, R1);

// ---------- shapes: rectangles, triangles, L-shapes and a rectangle with a corner cut off ----------
// spec.shape: { kind, w, h | a: [w, h], b: [w, h] | tw, th; est: true draws the 1 s.f. shape dashed on top; grid: true draws 1-unit squares }
function shapeSVG(o, px = 300) {
  const W = px * 1.6, H = px * 0.95, fs = Math.max(13, W / 21), pad = fs * 2.5, u = o.unit ?? " m", lab = (v) => F(v) + u, e = !!o.est;
  const blue = "var(--blue)", coral = "var(--coral)";
  let bw, bh;
  if (o.kind === "L") { bw = Math.max(o.a[0], o.b[0], e ? R1(o.a[0]) : 0, e ? R1(o.b[0]) : 0); bh = Math.max(o.a[1] + o.b[1], e ? R1(o.a[1]) + R1(o.b[1]) : 0); }
  else { bw = Math.max(o.w, e ? R1(o.w) : 0); bh = Math.max(o.h, e ? R1(o.h) : 0); }
  const tw = (t) => (t ? String(t).length * fs * 0.56 + fs * 0.6 : fs * 0.6); // room for the labels at the sides
  const left = o.kind === "tri" ? `height ${lab(o.h)}` : o.kind === "L" ? lab(o.b[1]) : lab(o.h), right = o.kind === "L" ? lab(o.a[1]) : o.kind === "rectcut" ? lab(o.th) : e && o.kind === "rect" ? `≈ ${F(R1(o.h))}` : "";
  const lp = tw(left), rp = tw(right), s = Math.min((W - lp - rp) / bw, (H - 2 * pad) / bh), x0 = lp + (W - lp - rp - bw * s) / 2, y0 = (H - bh * s) / 2, X = (x) => x0 + x * s, Y = (y) => y0 + y * s;
  const T = (x, y, t, c = "var(--ink)", a = "middle", w = 800, k = 1) => `<text x="${x}" y="${y}" font-size="${fs * k}" text-anchor="${a}" font-weight="${w}" fill="${c}">${esc(t)}</text>`;
  const R = (x, y, w, h, st, fill, dash) => `<rect x="${X(x)}" y="${Y(y)}" width="${w * s}" height="${h * s}" fill="${fill}" stroke="${st}" stroke-width="${W / 220}"${dash ? ` stroke-dasharray="${fs * 0.5} ${fs * 0.35}"` : ""}/>`;
  const poly = (pts, st, fill, dash) => `<polygon points="${pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")}" fill="${fill}" stroke="${st}" stroke-width="${W / 220}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${fs * 0.5} ${fs * 0.35}"` : ""}/>`;
  let g = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.kind === "tri" ? `Triangle, base ${lab(o.w)}, height ${lab(o.h)}` : o.kind === "L" ? "L-shape made of two rectangles" : `Rectangle ${lab(o.w)} by ${lab(o.h)}`)}" style="font-family:Nunito,sans-serif"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${fs * 0.6}" fill="#fff"/>`;
  if (o.kind === "rect" || o.kind === "rectcut") {
    g += R(0, 0, o.w, o.h, blue, "rgba(47,91,211,.12)");
    if (o.grid) for (let i = 1; i < o.w; i++) g += `<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(o.h)}" stroke="${blue}" stroke-opacity=".35"/>`;
    if (o.grid) for (let j = 1; j < o.h; j++) g += `<line x1="${X(0)}" y1="${Y(j)}" x2="${X(o.w)}" y2="${Y(j)}" stroke="${blue}" stroke-opacity=".35"/>`;
    if (o.kind === "rectcut") { g += poly([[o.w - o.tw, 0], [o.w, 0], [o.w, o.th]], "var(--amber)", "rgba(232,163,23,.45)");
      g += T(X(o.w - o.tw / 2), Y(0) - fs * 0.45, lab(o.tw), "#8A5A00") + T(X(o.w) + fs * 0.35, Y(o.th / 2) + fs * 0.35, lab(o.th), "#8A5A00", "start"); }
    if (e) g += R(0, 0, R1(o.w), R1(o.h), coral, "none", true);
    g += T(X(o.kind === "rectcut" ? (o.w - o.tw) / 2 : o.w / 2), Y(0) - fs * 0.45, lab(o.w), blue) + T(X(0) - fs * 0.35, Y(o.h / 2) + fs * 0.35, lab(o.h), blue, "end");
    if (e) g += T(X(R1(o.w) / 2), Y(Math.max(o.h, R1(o.h))) + fs * 1.15, `≈ ${F(R1(o.w))}`, coral) + T(X(Math.max(o.w, R1(o.w))) + fs * 0.35, Y(R1(o.h) / 2) + fs * 0.35, `≈ ${F(R1(o.h))}`, coral, "start");
  } else if (o.kind === "tri") { // a right-angled triangle: the height is the left side
    const tri = (w, h) => [[0, bh], [w, bh], [0, bh - h]];
    g += poly(tri(o.w, o.h), blue, "rgba(47,91,211,.12)");
    g += `<rect x="${X(0)}" y="${Y(bh) - fs * 0.7}" width="${fs * 0.7}" height="${fs * 0.7}" fill="none" stroke="${blue}" stroke-width="${W / 400}"/>`;
    if (e) g += poly(tri(R1(o.w), R1(o.h)), coral, "none", true);
    g += T(X(o.w / 2), Y(bh) + fs * 1.15, `base ${lab(o.w)}`, blue) + T(X(0) - fs * 0.35, Y(bh - o.h / 2) + fs * 0.35, `height ${lab(o.h)}`, blue, "end");
    if (e) g += T(X(Math.max(o.w, R1(o.w)) * 0.55) + fs * 0.4, Y(bh - Math.max(o.h, R1(o.h)) * 0.55), `≈ ½ × ${F(R1(o.w))} × ${F(R1(o.h))}`, coral, "start", 800, 0.85);
  } else if (o.kind === "L") {
    const [aw, ah] = o.a, [bw2, bh2] = o.b, top = bh - ah - bh2; // B sits on top of A, lined up on the left
    g += R(0, top + bh2, aw, ah, blue, "rgba(47,91,211,.12)") + R(0, top, bw2, bh2, "var(--teal)", "rgba(25,150,130,.12)");
    if (e) { const ea = [R1(aw), R1(ah)], eb = [R1(bw2), R1(bh2)]; g += R(0, bh - ea[1], ea[0], ea[1], coral, "none", true) + R(0, bh - ea[1] - eb[1], eb[0], eb[1], coral, "none", true); }
    g += T(X(aw / 2), Y(top + bh2 + ah / 2) + fs * 0.35, "A", blue, "middle", 900, 1.2) + T(X(bw2 / 2), Y(top + bh2 / 2) + fs * 0.35, "B", "var(--teal)", "middle", 900, 1.2);
    g += T(X(aw / 2), Y(bh) + fs * 1.15, lab(aw), blue) + T(X(aw) + fs * 0.35, Y(top + bh2 + ah / 2) + fs * 0.35, lab(ah), blue, "start");
    g += T(X(bw2 / 2), Y(top) - fs * 0.45, lab(bw2), "var(--teal)") + T(X(0) - fs * 0.35, Y(top + bh2 / 2) + fs * 0.35, lab(bh2), "var(--teal)", "end");
  }
  return g + `</svg>`;
}
// let the lesson's graph() draw shapes too
graph = ((orig) => function (spec = {}, px = 300) { return spec && spec.shape ? shapeSVG(spec.shape, px) : orig(spec, px); })(graph);
const SH = (kind, o = {}) => ({ shape: Object.assign({ kind }, o) });
const working = (o) => o.kind === "rect" ? `${F(R1(o.w))} × ${F(R1(o.h))}` : o.kind === "tri" ? `½ × ${F(R1(o.w))} × ${F(R1(o.h))}` : o.kind === "L" ? `${F(R1(o.a[0]))} × ${F(R1(o.a[1]))} + ${F(R1(o.b[0]))} × ${F(R1(o.b[1]))}` : "";
const exactW = (o) => o.kind === "rect" ? `${F(o.w)} × ${F(o.h)}` : o.kind === "tri" ? `½ × ${F(o.w)} × ${F(o.h)}` : o.kind === "L" ? `${F(o.a[0])} × ${F(o.a[1])} + ${F(o.b[0])} × ${F(o.b[1])}` : "";

// ---------- explorer: the area estimator ----------
function mountExplorer(host) {
  let kind = "rect", o = { kind: "rect", w: 18.7, h: 6.2 };
  const NAMES = { rect: "Rectangle", tri: "Triangle", L: "L-shape" };
  host.innerHTML = `<div class="u5x"><div class="u5x-top"><span class="lbl">Shape</span>${Object.keys(NAMES).map((k) => `<button type="button" data-k="${k}">${NAMES[k]}</button>`).join("")}<span style="flex:1"></span><button type="button" data-rand>🎲 New lengths</button></div>
    <div class="u5x-line u8-pic" data-pic></div>
    <div class="u5x-read"><div><b>Exact area</b><span data-x></span></div><div><b>Estimate</b><span data-e></span></div><div><b>Out by</b><span data-d></span></div><div class="ans"><b>The estimate is</b><span data-v></span></div></div>
    <div class="u5x-why" data-why></div></div>`;
  const q = (x) => host.querySelector(x);
  const d1 = (a, b) => FX(U5.R(a * 10, b * 10) / 10);
  const fresh = () => { o = kind === "rect" ? { kind, w: d1(2, 60), h: d1(1.5, 30) } : kind === "tri" ? { kind, w: d1(2, 30), h: d1(1.5, 20) } : { kind, a: [d1(4, 12), d1(2, 6)], b: [d1(1.5, 4), d1(1.5, 4)] }; };
  function draw() {
    host.querySelectorAll("[data-k]").forEach((b) => b.classList.toggle("on", b.dataset.k === kind));
    const X = areaOf(o), E = estOf(o), off = FX(E - X), pc = Math.round(Math.abs(off) / X * 100);
    q("[data-pic]").innerHTML = graph(SH(o.kind, Object.assign({}, o, { est: true })), 420);
    q("[data-x]").textContent = F(FX(+X.toFixed(2))); q("[data-e]").textContent = F(E); q("[data-d]").textContent = `${F(FX(Math.abs(+off.toFixed(2))))} (${pc}%)`; q("[data-v]").textContent = Math.abs(off) < 1e-9 ? "exact" : off > 0 ? "too big" : "too small";
    q("[data-why]").innerHTML = `Exact: ${exactW(o)} = <b>${F(FX(+X.toFixed(2)))}</b> ${SQ}. Estimate: ${working(o)} = <b>${F(E)}</b> ${SQ}. ` + (o.kind === "L" ? "Estimate each rectangle, then add." : (R1(o.w) >= o.w && R1(o.h) >= o.h ? "Both lengths were rounded up, so the estimate is too big." : R1(o.w) <= o.w && R1(o.h) <= o.h ? "Both lengths were rounded down, so the estimate is too small." : "One length went up and one went down: compare with the exact answer to see which way it went."));
  }
  host.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { kind = b.dataset.k; o = kind === "rect" ? { kind, w: 18.7, h: 6.2 } : kind === "tri" ? { kind, w: 9.8, h: 4.3 } : { kind, a: [7.8, 4.1], b: [3.2, 2.9] }; draw(); }));
  q("[data-rand]").onclick = () => { fresh(); draw(); };
  draw();
}
(() => { const st = document.createElement("style"); st.textContent = `.u8-pic { cursor: default; } .u8-pic svg { max-width: 560px; } .slide .u8-pic svg { max-width: 420px; }`; document.head.appendChild(st); })();

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  area: (t) => { const C = [[6, 4], [5, 3], [8, 2]], [w, h] = C[Math.floor(t / 3) % C.length]; return { spec: SH("rect", { w, h, grid: true }), cap: `${w} × ${h} = <b>${w * h}</b> squares: the area is ${w * h} ${SQ}` }; },
  "square metre": (t) => { const C = [[1, 1], [3, 2], [5, 2]], [w, h] = C[Math.floor(t / 3) % C.length]; return { spec: SH("rect", { w, h, grid: true }), cap: w === 1 ? "A square 1 metre by 1 metre: <b>1 square metre</b> (1 m²)" : `${w} metres by ${h} metres: <b>${w * h} square metres</b>` }; },
  estimate: (t) => { const C = [[18.7, 6.2], [41.5, 28.9], [3.8, 2.1]], [w, h] = C[Math.floor(t / 3) % C.length], o = { kind: "rect", w, h }; return { spec: SH("rect", { w, h, est: true }), cap: `${F(w)} × ${F(h)} ≈ ${working(o)} = <b>${F(estOf(o))}</b>` }; },
  "upper bound": (t) => { const C = [[4, 1], [9, 1], [12, 1]], [r, s] = C[Math.floor(t / 3) % C.length], N = BLN(r, s, { unit: 0, label: `${F(r - 0.5)} ≤ length < ${F(r + 0.5)}` }); N.nl.halves[0].label = "";
    return { spec: { nl: N.nl }, cap: `${r} metres to the nearest metre could be almost <b>${F(r + 0.5)} metres</b>` }; },
  "compound shape": (t) => { const C = [[[7.8, 4.1], [3.2, 2.9]], [[5.9, 3.8], [2.2, 1.7]]], [a, b] = C[Math.floor(t / 3) % C.length], o = { kind: "L", a, b };
    return { spec: SH("L", { a, b }), cap: `A + B: ${exactW(o)} = <b>${F(FX(+areaOf(o).toFixed(2)))}</b>` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // real and rounded shapes: the dashed one is the estimate
  area: (t) => { const C = [{ kind: "rect", w: 18.7, h: 6.2 }, { kind: "tri", w: 9.8, h: 4.3 }, { kind: "L", a: [7.8, 4.1], b: [3.2, 2.9] }, { kind: "rect", w: 41.5, h: 28.9 }], o = C[Math.floor(t / 2.5) % C.length];
    return { spec: SH(o.kind, Object.assign({}, o, { est: true })), step: `≈ ${F(estOf(o))}`, cap: `${working(o)} = <b>${F(estOf(o))}</b> (exact ${F(FX(+areaOf(o).toFixed(2)))})` }; },
  // how many tins? the area needed against whole tins
  enough: (t) => { const C = [[15, 4, "tins"], [24, 5, "packs"], [18, 5, "tins"], [74, 10, "rolls"]], [A, c, it] = C[Math.floor(t / 2.5) % C.length], n = UP(A / c);
    return { spec: { nl: { from: 0, to: (n + 1) * c, major: c, minor: c / 5, dp: U5.dpOf(c), hl: { from: 0, to: A, color: "accent3" }, marks: [{ v: A, label: `estimate ${F(A)}`, color: "accent3" }, { v: n * c, label: `${n} ${it} ✓`, color: "accent2", lift: 2.3 }] } }, step: `${n} ${it}`, cap: `${F(A)} ÷ ${F(c)} = ${F(FX(+(A / c).toFixed(2)))}…: round <b>up</b> to ${n} ${it}` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)], who = pick(["Ben", "Mia", "Ava", "Leo", "Sam", "Isla"]);
    const d1 = (a, b) => FX(int(a * 10, b * 10) / 10), nonHalf = (a, b) => { let x; do { x = d1(a, b); } while (Math.abs(x - Math.round(x) ) < 1e-9 || Math.abs((x % 1) - 0.5) < 1e-9); return x; };
    const est = (n, label) => ({ t: "num", v: n, label: label || `Estimate (${SQ})` });
    const G = {
      "0-green-0": () => { const o = { kind: "rect", w: nonHalf(2.1, 9.4), h: nonHalf(1.1, 4.4) }; return { q: `A rug is ${F(o.w)} metres by ${F(o.h)} metres. ${F(o.w)} rounds to ${F(R1(o.w))} and ${F(o.h)} rounds to ${F(R1(o.h))}. Estimate the area of the rug.`, a: `${working(o)} = ${F(estOf(o))} ${SQ}`, parts: [est(estOf(o))], graph: SH("rect", { w: o.w, h: o.h }) }; },
      "0-green-1": () => { const o = { kind: "tri", w: nonHalf(2.1, 9.4), h: nonHalf(2.1, 9.4) }; return { q: `A triangle has a base of ${F(o.w)} metres and a height of ${F(o.h)} metres. Round both, multiply, then halve. Estimate its area.`, a: `${working(o)} = ${F(estOf(o))} ${SQ}`, parts: [est(estOf(o))] }; },
      "0-green-2": () => { const o = { kind: "L", a: [nonHalf(3.1, 9.4), nonHalf(2.1, 4.4)], b: [nonHalf(1.1, 2.9), nonHalf(1.1, 2.9)] }, A = R1(o.a[0]) * R1(o.a[1]), B = R1(o.b[0]) * R1(o.b[1]);
        return { q: `An L-shape is made of a ${F(o.a[0])} by ${F(o.a[1])} rectangle and a ${F(o.b[0])} by ${F(o.b[1])} rectangle (metres). Estimate each area, then add.`, a: `${A} and ${B}, so about ${A + B} ${SQ}`, parts: [{ t: "num", v: A, label: `${F(o.a[0])} by ${F(o.a[1])} ≈` }, { t: "num", v: B, label: `${F(o.b[0])} by ${F(o.b[1])} ≈` }, { t: "num", v: A + B, label: "Total ≈" }] }; },
      "0-yellow-0": () => { const o = { kind: "rect", w: d1(11, 99), h: d1(11, 79) }, it = pick(["sports pitch", "car park", "field", "playground"]); return { q: `A ${it} is ${F(o.w)} metres by ${F(o.h)} metres. Estimate its area.`, a: `${working(o)} = ${F(estOf(o))} ${SQ}`, parts: [est(estOf(o))] }; },
      "0-yellow-1": () => { const o = { kind: "tri", w: nonHalf(2.1, 9.4), h: nonHalf(2.1, 9.4) }; return { q: `The triangular end of a roof has a base of ${F(o.w)} metres and a height of ${F(o.h)} metres. Estimate its area.`, a: `${working(o)} = ${F(estOf(o))} ${SQ}`, parts: [est(estOf(o))] }; },
      "0-yellow-2": () => { const o = { kind: "L", a: [nonHalf(3.1, 9.4), nonHalf(2.1, 4.4)], b: [nonHalf(1.1, 3.4), nonHalf(1.1, 2.9)] }; return { q: `An L-shaped floor is made of a ${F(o.a[0])} by ${F(o.a[1])} rectangle and a ${F(o.b[0])} by ${F(o.b[1])} rectangle (metres). Estimate the floor area.`, a: `${working(o)} = ${F(estOf(o))} ${SQ}`, parts: [est(estOf(o))] }; },
      "0-red-0": () => { const up = r() < 0.5, A = int(2, 9) * 10, B = int(2, 9) * 10, w = up ? A - int(1, 4) - int(1, 9) / 10 : A + int(1, 4) + int(1, 9) / 10, h = up ? B - int(1, 4) : B + int(1, 4), o = { kind: "rect", w: FX(w), h };
        return { q: `A field is ${F(o.w)} metres by ${F(o.h)} metres. Estimate its area. Is your estimate too big or too small?`, a: `${working(o)} = ${F(estOf(o))} ${SQ}. Both lengths were rounded ${up ? "up, so it's too big" : "down, so it's too small"} (exact ${F(FX(+areaOf(o).toFixed(2)))})`, parts: [est(estOf(o)), { t: "choice", opts: ["too big", "too small"], v: up ? 0 : 1, label: "The estimate is" }] }; },
      "0-red-1": () => { const a = FX(pick([0.4, 0.5]) + int(1, 9) / 100 - 0.05), b = FX(pick([0.6, 0.7, 0.8]) + int(1, 4) / 100), E = FX(R1(a) * R1(b));
        return { q: `${who} estimates the area of a tile ${F(a)} metres by ${F(b)} metres as 0 × 1 = 0. What should the estimate be?`, a: `${F(R1(a))} × ${F(R1(b))} = ${F(E)} ${SQ}`, parts: [est(E)] }; },
      "0-red-2": () => { let w, h, c, eT, need; do { w = nonHalf(3.1, 6.4); h = nonHalf(2.1, 3.4); c = pick([4, 5, 6]); eT = UP(R1(w) * R1(h) / c); need = UP(w * h / c); } while (false);
        return { q: `A wall is ${F(w)} metres by ${F(h)} metres. One tin of paint covers ${c} ${SQ}. Use an estimate to say how many tins are needed. Is your estimate definitely enough?`, a: `${F(R1(w))} × ${F(R1(h))} = ${F(R1(w) * R1(h))}, so ${eT} tin${eT === 1 ? "" : "s"}. Exact area ${F(FX(w * h))}, which needs ${need}: ${eT >= need ? "yes, enough" : "no, not enough"}`, parts: [{ t: "num", v: eT, label: "Estimate (tins)" }, { t: "yn", v: eT >= need, label: "Definitely enough?" }] }; },
      "1-green-0": () => { const x = FX(int(1, 5) + int(1, 9) / 10), it = pick(["tins of paint", "packs of tiles", "rolls of turf"]); return { q: `A job needs ${F(x)} ${it}. You can only buy whole ones. How many must you buy?`, a: `${UP(x)}`, parts: [{ t: "num", v: UP(x), label: "How many?" }], graph: { nl: { from: 0, to: UP(x) + 1, major: 1, minor: 0.1, dp: 0, marks: [{ v: x, label: F(x) }], arrows: [{ from: x, to: UP(x) }] } } }; },
      "1-green-1": () => { const A = FX(int(1, 4) * 10 + pick([1, 2, 3, 4, 6, 7, 8, 9]) + int(1, 9) / 10), p = FX(int(2, 9) + pick([0.15, 0.2, 0.25, 0.75, 0.8, 0.85, 0.95])), it = pick([["Carpet", "a room needs", "carpet"], ["Turf", "a lawn needs", "turf"], ["Flooring", "a hall needs", "flooring"]]), E = FX(R1(A) * R1(p));
        return { q: `${it[0]} costs £${F(p, { dp: 2 })} per square metre. ${it[1][0].toUpperCase() + it[1].slice(1)} ${F(A)} ${SQ} of ${it[2]}. Estimate the cost.`, a: `${F(R1(A))} × £${F(R1(p))} = £${F(E)}`, parts: [{ t: "num", v: E, label: "Estimate (£)" }] }; },
      "1-green-2": () => { const c = pick([2, 4, 5, 6]); let A; do { A = int(9, 29); } while (A % c === 0); const n = UP(A / c);
        return { q: `A wall is about ${A} ${SQ}. One tin of paint covers ${c} ${SQ}. How many tins must you buy?`, a: `${A} ÷ ${c} = ${F(FX(+(A / c).toFixed(2)))}…, so ${n} tins`, parts: [{ t: "num", v: n, label: "Tins" }] }; },
      "1-yellow-0": () => { let w, h, c, E, n; do { w = nonHalf(3.1, 8.4); h = nonHalf(2.1, 3.9); c = pick([2, 4, 5, 6]); E = FX(R1(w) * R1(h)); n = UP(E / c); } while (UP(w * h / c) > n);
        const it = pick([["wall", "One tin of paint", "tins"], ["floor", "One pack of tiles", "packs"]]);
        return { q: `A ${it[0]} is ${F(w)} metres by ${F(h)} metres. ${it[1]} covers ${c} ${SQ}. Estimate how many ${it[2]} you need.`, a: `${F(R1(w))} × ${F(R1(h))} = ${F(E)}; ${F(E)} ÷ ${c} = ${F(FX(+(E / c).toFixed(2)))}, so ${n} ${it[2]}`, parts: [est(E), { t: "num", v: n, label: it[2][0].toUpperCase() + it[2].slice(1) }], graph: SH("rect", { w, h, est: true }) }; },
      "1-yellow-1": () => { const w = nonHalf(3.1, 9.4), h = nonHalf(2.1, 5.4), p = FX(int(2, 5) + pick([0.15, 0.2, 0.25, 0.75, 0.8, 0.85])), A = FX(R1(w) * R1(h)), E = FX(A * R1(p)), it = pick([["Turf", "A lawn", "turf"], ["Carpet", "A room", "carpet"]]);
        return { q: `${it[0]} costs £${F(p, { dp: 2 })} per square metre. ${it[1]} is ${F(w)} metres by ${F(h)} metres. Estimate the cost of the ${it[2]}.`, a: `${F(R1(w))} × ${F(R1(h))} = ${F(A)}; ${F(A)} × £${F(R1(p))} = £${F(E)}`, parts: [est(A), { t: "num", v: E, label: "Estimate (£)" }], graph: SH("rect", { w, h, est: true }) }; },
      "1-yellow-2": () => { const w = nonHalf(2.1, 9.4), h = nonHalf(2.1, 6.4), X = FX(w * h), k = pick([10, 0.1, 1]), V = FX(X * k), E = FX(R1(w) * R1(h)), ok = k === 1;
        return { q: `${who} works out that a floor ${F(w)} metres by ${F(h)} metres has an area of ${F(V)} ${SQ}. Use an estimate to check. Is ${who} right?`, a: `${F(R1(w))} × ${F(R1(h))} = ${F(E)}, so the area is about ${F(E)} ${SQ}. ${ok ? `Yes: ${F(V)} is close to ${F(E)}` : `No: ${F(V)} is ten times too ${k > 1 ? "big" : "small"} (it's ${F(X)})`}`, parts: [est(E), { t: "yn", v: ok, label: `Is ${who} right?` }] }; },
      "1-red-0": () => { const down = r() < 0.5, c = pick([4, 5, 6]), it = pick([["wall", "One tin of paint", "tins"], ["floor", "One pack of tiles", "packs"]]); let w, h, E, n, m;
        do { w = down ? FX(int(3, 8) + int(1, 4) / 10) : FX(int(2, 7) + int(6, 9) / 10); h = down ? FX(int(2, 3) + int(1, 4) / 10) : FX(int(1, 3) + int(6, 9) / 10); E = FX(R1(w) * R1(h)); n = UP(E / c); m = UP(w * h / c); } while (down ? m <= n : false);
        return { q: `A ${it[0]} is ${F(w)} metres by ${F(h)} metres. ${it[1]} covers ${c} ${SQ}. ${who} estimates ${n} ${it[2]}. Is that definitely enough?`, a: `${F(R1(w))} × ${F(R1(h))} = ${F(E)}, so ${n} ${it[2]}. Both lengths were rounded ${down ? `down, so the real ${it[0]} is bigger than ${F(E)}. No: it's ${F(FX(w * h))}, which needs ${m}` : `up, so the real ${it[0]} is smaller than ${F(E)}. Yes: ${n} ${it[2]} are definitely enough`}`, parts: [{ t: "choice", opts: ["up", "down"], v: down ? 1 : 0, label: "Both lengths were rounded" }, { t: "yn", v: !down, label: "Definitely enough?" }], graph: SH("rect", { w, h, est: true }) }; },
      "1-red-1": () => { let w, h, E; do { w = FX(int(2, 6) + int(6, 9) / 10); h = FX(int(1, 4) + int(6, 9) / 10); E = FX(R1(w) * R1(h)); } while (E % 10 !== 0);
        const c = pick([2, 3, 4, 5]), T = FX(E * 1.1), n = UP(T / c);
        return { q: `A floor is ${F(w)} metres by ${F(h)} metres. Tiles come in packs that cover ${c} ${SQ}. You need 10% extra for cutting. Estimate how many packs to buy.`, a: `${F(R1(w))} × ${F(R1(h))} = ${F(E)}; 10% extra makes ${F(T)}; ${F(T)} ÷ ${c} = ${F(FX(+(T / c).toFixed(2)))}, so ${n} packs`, parts: [est(E), { t: "num", v: T, label: `With 10% extra (${SQ})` }, { t: "num", v: n, label: "Packs" }] }; },
      "1-red-2": () => { const a = int(4, 9), b = int(2, 3), mx = FX((a + 0.5) * (b + 0.5)), g = pick([a * b + 1, a * b + 2, Math.ceil(mx) + 1, Math.ceil(mx) + 2]), ok = mx <= g, it = pick(["path", "patio", "yard"]);
        return { q: `A ${it} is ${a} metres by ${b} metres, each to the nearest metre. Paving slabs cover ${g} ${SQ}. Is that definitely enough?`, a: `It could be ${a + 0.5} × ${b + 0.5} = ${F(mx)} ${SQ}: ${ok ? "yes" : "no"}`, parts: [{ t: "num", v: mx, label: `Largest possible area (${SQ})` }, { t: "yn", v: ok, label: "Definitely enough?" }] }; },
    };
    return (G[slot] || G["0-yellow-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Multiply the rounded lengths.", look: [/rounds to [\d.]+/] },
    "0-green-1": { how: 1, t: "A triangle is half a rectangle: halve at the end.", look: [/halve/] },
    "0-green-2": { how: 2, t: "Find each rectangle's estimate on its own, then add.", look: [/each area/] },
    "0-yellow-0": { how: 0, t: "Round each length to 1 significant figure first.", look: [/[\d.]+ metres by [\d.]+ metres/] },
    "0-yellow-1": { how: 1, t: "Round the base and the height, multiply, then halve.", look: [/base/, /height/] },
    "0-yellow-2": { how: 2, t: "Split it into the two rectangles.", look: [/rectangle and a/] },
    "0-red-0": { how: 0, t: "Were both lengths rounded up, or both down?", look: [/[\d.]+ metres by [\d.]+ metres/] },
    "0-red-1": { how: 0, t: "Round each decimal to 1 significant figure, not to the nearest whole number.", look: [/0 × 1 = 0/] },
    "0-red-2": { how: 0, t: "Estimate the area, then divide by what one tin covers. Then find the exact area.", look: [/covers \d+/] },
    "1-green-0": { how: 0, t: "Round up: the part left over still needs a whole one.", look: [/only buy whole/] },
    "1-green-1": { how: 1, t: "Round the area and the price to 1 significant figure, then multiply.", look: [/per square metre/] },
    "1-green-2": { how: 0, t: "Divide by what one tin covers, then round up.", look: [/covers \d+/] },
    "1-yellow-0": { how: 0, t: "Round each length to 1 s.f. and multiply. Divide by what one covers, then round up.", look: [/covers \d+/] },
    "1-yellow-1": { how: 1, t: "Estimate the area first. Then round the price to 1 s.f. and multiply.", look: [/per square metre/] },
    "1-yellow-2": { how: 0, t: "Round both lengths to 1 s.f. and multiply. Is their answer close to yours?", look: [/area of [\d.,]+/] },
    "1-red-0": { how: 2, t: "Were both lengths rounded up or down? If down, the real area is bigger than the estimate.", look: [/estimates \d+/] },
    "1-red-1": { how: 0, t: "Estimate the area, add 10% of it, then divide by one pack and round up.", look: [/10% extra/] },
    "1-red-2": { how: 2, t: "Use the upper bounds: half a metre more on each length.", look: [/nearest metre/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: estimate it, buy it ----------
const EXT = u5Ext({
  title: "Estimate it, buy it", visLabel: "Show the diagram", intro: "A new job every time. Estimate an area, or work out how much to buy. Then check. Pick your level.",
  note: "Easy: estimate the area of a rectangle. Medium: triangles and L-shapes. Hard: estimate how many tins or packs to buy, and the largest possible area.",
  make(level) {
    const R = U5.R, P = U5.pick, d1 = (a, b) => FX(R(a * 10, b * 10) / 10);
    const ask = (o) => ({ q: `Estimate the area of ${o.kind === "rect" ? `a rectangle ${F(o.w)} metres by ${F(o.h)} metres` : o.kind === "tri" ? `a triangle with base ${F(o.w)} metres and height ${F(o.h)} metres` : `an L-shape made of a ${F(o.a[0])} by ${F(o.a[1])} rectangle and a ${F(o.b[0])} by ${F(o.b[1])} rectangle (metres)`}.`, ans: estOf(o), spec: SH(o.kind, Object.assign({}, o, { est: true })), work: `${working(o)} = ${F(estOf(o))} ${SQ}. The exact area is ${F(FX(+areaOf(o).toFixed(2)))} ${SQ}.` });
    if (level === "easy") return ask({ kind: "rect", w: d1(2, 60), h: d1(1.5, 30) });
    if (level === "medium") return P([() => ask({ kind: "tri", w: d1(2, 30), h: d1(1.5, 20) }), () => ask({ kind: "L", a: [d1(4, 12), d1(2, 6)], b: [d1(1.5, 4), d1(1.5, 4)] })])();
    return P([
      () => { const w = d1(3, 8), h = d1(2, 3.4), c = P([2, 4, 5, 6]), it = P(["tins of paint", "packs of tiles"]), E = FX(R1(w) * R1(h)), n = UP(E / c); return { q: `A wall is ${F(w)} metres by ${F(h)} metres. One of the ${it} covers ${F(c)} ${SQ}. Estimate how many ${it} you need.`, ans: n, spec: SH("rect", { w, h, est: true }), work: `Estimate: ${F(R1(w))} × ${F(R1(h))} = ${F(E)}. ${F(E)} ÷ ${F(c)} = ${F(FX(+(E / c).toFixed(2)))}, so round up to ${n}.` }; },
      () => { const a = R(3, 9), b = R(2, 3), mx = FX((a + 0.5) * (b + 0.5)); return { q: `A room is ${a} metres by ${b} metres, each to the nearest metre. What is the largest its area could be?`, ans: mx, spec: { nl: BLN(a, 1, { unit: 0 }).nl }, work: `Upper bounds: ${a + 0.5} and ${b + 0.5}. ${a + 0.5} × ${b + 0.5} = ${F(mx)} ${SQ}.` }; },
    ])();
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "diagrams", sub: "Diagram 1 is for Bronze question 1. Diagram 2 is for Bronze question 2.", items: [{ label: "Diagram 1", spec: SH("rect", { w: 6.8, h: 3.1 }) }, { label: "Diagram 2", spec: SH("tri", { w: 8.2, h: 5.9 }) }] };

// ---------- Build it up: estimating an area, one step at a time ----------
const BUILDUP = (() => {
  const R = U5.R, P = U5.pick, d1 = (a, b) => { let x; do { x = FX(R(a * 10, b * 10) / 10); } while (Math.abs((x * 10) % 10) < 1e-9 || Math.abs((x % 1) - 0.5) < 1e-9); return x; };
  const mk = (kind, dir) => { if (kind === "L") return { kind, a: [d1(3, 9.4), d1(2, 4.4)], b: [d1(1.1, 2.9), d1(1.1, 2.9)] };
    if (dir) { let w, h; do { w = d1(2.1, 9.4); h = d1(2.1, 9.4); } while (!(dir === "up" ? R1(w) > w && R1(h) > h : R1(w) < w && R1(h) < h)); return { kind, w, h }; }
    return { kind, w: d1(2.1, 9.4), h: d1(1.1, 9.4) }; };
  const qtext = (o) => o.kind === "rect" ? `Estimate the area of a rectangle ${F(o.w)} metres by ${F(o.h)} metres.` : o.kind === "tri" ? `Estimate the area of a triangle with base ${F(o.w)} metres and height ${F(o.h)} metres.` : `Estimate the area of an L-shape made of a ${F(o.a[0])} by ${F(o.a[1])} rectangle (A) and a ${F(o.b[0])} by ${F(o.b[1])} rectangle (B).`;
  const rw = (o) => ({ kind: "num", ans: R1(o.w), label: `Round <b>${F(o.w)}</b> to 1 s.f.:`, why: () => "Which is it nearer?", hint: "Nearest whole number." });
  const rh = (o) => ({ kind: "num", ans: R1(o.h), label: `Round <b>${F(o.h)}</b> to 1 s.f.:`, why: () => "Which is it nearer?", hint: "Nearest whole number." });
  const mul = (o) => ({ kind: "num", ans: FX(R1(o.w) * R1(o.h)), label: `${F(R1(o.w))} × ${F(R1(o.h))} =`, why: () => "Times tables.", hint: `${F(R1(o.w))} × ${F(R1(o.h))}` });
  const half = (o) => ({ kind: "num", ans: estOf(o), label: `Halve it for the triangle:`, why: (x) => (Math.abs(x - R1(o.w) * R1(o.h)) < 1e-9 ? "A triangle is half the rectangle: halve it." : "Halve the product."), hint: `${F(R1(o.w) * R1(o.h))} ÷ 2` });
  const dir = (o) => ({ kind: "pick", ans: R1(o.w) > o.w ? "big" : "small", options: [{ v: "big", t: "Too big" }, { v: "small", t: "Too small" }], label: "Both lengths were rounded the same way. Is the estimate too big or too small?", why: () => "Rounded up makes the rectangle bigger; rounded down makes it smaller.", hint: "Did the lengths go up or down?" });
  const part = (o, k) => { const [w, h] = o[k]; return { kind: "num", ans: R1(w) * R1(h), label: `Rectangle <b>${k.toUpperCase()}</b>: ${F(w)} × ${F(h)} ≈`, why: () => "Round both lengths to 1 s.f., then multiply.", hint: `${F(R1(w))} × ${F(R1(h))}` }; };
  const tot = (o, lab) => ({ kind: "num", ans: estOf(o), label: lab || "Add them: the area ≈", why: () => "A + B.", hint: "Add the two estimates." });
  const card = (title, sub, kind, steps, d) => ({ title, sub, make() { const o = mk(kind, d); return { q: qtext(o), spec: SH(o.kind, Object.assign({}, o)), steps: steps(o) }; } });
  const cards = [
    card("Round one", "New: round a length to 1 significant figure.", "rect", (o) => [rw(o)]),
    card("Round both", "New: round the other length too.", "rect", (o) => [rw(o), rh(o)]),
    card("The estimate", "New: multiply the rounded lengths.", "rect", (o) => [rw(o), rh(o), mul(o)]),
    card("Triangles", "New: halve at the end.", "tri", (o) => [rw(o), rh(o), mul(o), half(o)]),
    card("Too big or too small?", "New: which way did the lengths go?", "rect", (o) => [rw(o), rh(o), mul(o), dir(o)], () => P(["up", "down"])),
    card("Compound shapes", "New: estimate each rectangle, then add.", "L", (o) => [part(o, "a"), part(o, "b"), tot(o)]),
    card("Fewer prompts", "New: you decide the in-between steps.", "rect", (o) => [{ kind: "num", ans: estOf(o), label: `Estimate: ${F(o.w)} × ${F(o.h)} ≈`, why: () => "Round each length to 1 s.f. first.", hint: "Round, then multiply." }]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const o = mk(P(["rect", "tri"])); return { q: qtext(o), spec: SH(o.kind, Object.assign({}, o)), steps: [
      { kind: "page", label: "Write both rounded lengths and your estimate. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: `${F(o.w)} →`, ans: R1(o.w), why: () => "Round to 1 s.f.", hint: "Which is it nearer?" },
        { kind: "num", pre: `${F(o.h)} →`, ans: R1(o.h), why: () => "Round to 1 s.f.", hint: "Which is it nearer?" },
        { kind: "num", pre: "area ≈", ans: estOf(o), why: () => (o.kind === "tri" ? "Multiply, then halve." : "Multiply the rounded lengths."), hint: o.kind === "tri" ? "½ × base × height" : "length × width" }] }] }; } },
  ];
  // card 5 needs a direction: pass it through
  cards[4].make = function () { const o = mk("rect", P(["up", "down"])); return { q: qtext(o), spec: SH("rect", { w: o.w, h: o.h }), steps: [rw(o), rh(o), mul(o), dir(o)] }; };
  return { 0: { title: "estimating an area", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
