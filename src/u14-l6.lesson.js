// U14-L6 Nets of prisms: lesson-specific interactive code
const SEEDD6 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const CSD6 = "#9DBDFC", CS3D6 = "#3E7BFA";
const NAMED6 = { 3: "triangle", 4: "square", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon" };
const ADJD6 = { 3: "triangular", 4: "square", 5: "pentagonal", 6: "hexagonal", 7: "heptagonal", 8: "octagonal", 9: "nonagonal", 10: "decagonal" };
const TRID6 = [[0, 0], [4, 0], [2, 3]], LSHD6 = [[0, 0], [5, 0], [5, 1.8], [1.8, 1.8], [1.8, 4], [0, 4]];
const RPD6 = (n, r = 2) => REGPOLY3(n, r, -Math.PI / 2 - Math.PI / n);
// every net the lesson folds
const NETSD6 = {
  tri: { name: "Triangular prism", kind: "prism", poly: TRID6, L: 6, a: 1 }, pent: { name: "Pentagonal prism", kind: "prism", poly: RPD6(5), L: 4, a: 2 },
  hex: { name: "Hexagonal prism", kind: "prism", poly: RPD6(6), L: 3, a: 2 }, lsh: { name: "L-shaped prism", kind: "prism", poly: LSHD6, L: 3, a: 0 },
  sqpy: { name: "Square-based pyramid", kind: "pyramid", base: [[-2, -2], [2, -2], [2, 2], [-2, 2]], h: 3 }, tet: { name: "Triangular-based pyramid", kind: "pyramid", base: REGPOLY3(3, 2.3, Math.PI / 2), h: 2.5 },
  pentpy: { name: "Pentagonal-based pyramid", kind: "pyramid", base: REGPOLY3(5, 2.2, Math.PI / 2), h: 3 }, bad: { name: "Mystery net", kind: "prism", poly: TRID6, L: 6, a: 0, ends: [[0, "top"], [2, "top"]] },
};
const BUILDD6 = (S, ends) => { const N = S.kind === "prism" ? PRISMNET3(S.poly, S.L, S.a, ends || S.ends) : PYRNET3(S.base, S.h), n = S.kind === "prism" ? S.poly.length : 0, fc = {}, fc3 = {};
  if (S.kind === "prism") { fc[n] = fc[n + 1] = CSD6; fc3[n] = fc3[n + 1] = CS3D6; } else { fc[0] = CSD6; fc3[0] = CS3D6; } return { ...N, fc, fc3 }; };
const FOLDSPECD6 = (S, t, o = {}) => { const B = BUILDD6(S, o.ends), sh = NETFOLD3(B.net, t), xs = [].concat(...B.faces.map((f) => f.p.map((p) => p[0]))), ys = [].concat(...B.faces.map((f) => f.p.map((p) => p[1]))), m = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  return SOLID({ ...sh, paint: true, fc: B.fc3, az: o.az != null ? o.az : -30, el: o.el != null ? o.el : 32, aspect: 1.15, k: (200 / m) * (1 + 0.7 * t) }); };
const WAVED6 = (t, sp = 0.9) => 0.5 - 0.5 * Math.cos(t * sp);

// ---------- explorer: fold the net ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const STEPS = [
    { k: "prism", t: "A prism's net", how: "Fold this net all the way up with the slider. Count the faces: what are the blue ones? What are the rest?", net: "tri" },
    { k: "pyr", t: "A pyramid's net", how: "Now fold this one. How is it different from the prism's net?", net: "sqpy" },
    { k: "which", t: "What will it make?", how: "Before you fold each net, decide: prism, pyramid, or won't fold? Then fold it to check.", net: "pentpy" },
    { k: "ends", t: "Move the ends", how: "Move the two blue triangles to other rectangles, above or below the strip, and fold each time. Find one new way that works and one that doesn't.", net: "tri" },
  ];
  const WHICH = ["pentpy", "lsh", "bad"];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl></div>
    <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr) minmax(0,.85fr);gap:14px;align-items:start">
    <div><div data-flat style="background:#fff;border-radius:16px;aspect-ratio:1/1"></div><div data-read style="margin-top:6px;font-size:15px"></div></div>
    <div><div data-solid style="background:#fff;border-radius:16px;touch-action:none;cursor:grab;aspect-ratio:1.15/1"></div>
      <div style="display:flex;gap:8px;align-items:center;margin-top:6px"><span style="font-weight:800">Fold</span><input data-t type="range" min="0" max="100" value="0" style="flex:1;min-width:60px"><button type="button" data-b="up" style="white-space:nowrap">Fold up</button><button type="button" data-b="flat">Unfold</button></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-pred style="display:none;gap:6px;margin-bottom:6px;flex-wrap:wrap"><button type="button" data-p="prism">Prism</button><button type="button" data-p="pyramid">Pyramid</button><button type="button" data-p="no">Won't fold</button></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), flat = q("[data-flat]"), sol = q("[data-solid]"), slider = q("[data-t]");
  let key = "tri", ends = null, t = 0, az = -30, el = 32, step = 0, done = false, freeMode = false, fb = "", pred = null, judged = false, wi = 0, wok = 0, good = new Set(), bad = false, anim = null, drag = null;
  const S = () => NETSD6[key], K = () => (freeMode ? "free" : STEPS[step].k), B = () => BUILDD6(S(), ends);
  const endsNow = () => ends || S().ends || [[S().a, "top"], [S().a, "bottom"]];
  function drawFlat() { const b = B(); flat.innerHTML = graph(NET({ faces: b.faces, fc: b.fc, aspect: 1, pad: 0.8 }), 300);
    const n = S().kind === "prism" ? S().poly.length : S().base.length;
    q("[data-read]").innerHTML = K() === "which" && t < 0.98 ? "" : S().kind === "prism" ? `<b>${b.net.length}</b> faces: <b style="color:#3E7BFA">2 ends</b> + <b>${n} rectangles</b>` : `<b>${b.net.length}</b> faces: <b style="color:#3E7BFA">1 base</b> + <b>${n} triangles</b>`; }
  function drawSolid() { sol.innerHTML = graph(FOLDSPECD6(S(), t, { ends, az, el }), 300); }
  function ctl() { const top = q("[data-ctl]"); let h = `<b>${K() === "which" && !done ? "Net " + (wi + 1) + " of 3" : S().name}</b>`;
    if ((K() === "ends" || K() === "free") && S().kind === "prism") { const n = S().poly.length, E = endsNow();
      h += E.map(([j, w], k) => `<span style="margin-left:8px">End ${k + 1} on rectangle <select data-er="${k}">${[...Array(n).keys()].map((i) => `<option value="${i}"${i === j ? " selected" : ""}>${i + 1}</option>`).join("")}</select> <select data-ew="${k}"><option${w === "top" ? " selected" : ""}>top</option><option${w === "bottom" ? " selected" : ""}>bottom</option></select></span>`).join(""); }
    if (K() === "free") h += `<select data-sol style="font-size:15px;padding:3px 6px;border-radius:8px;margin-left:8px">${Object.entries(NETSD6).filter(([k]) => k !== "bad").map(([k, v]) => `<option value="${k}"${k === key ? " selected" : ""}>${v.name}</option>`).join("")}</select>`;
    top.innerHTML = h;
    top.querySelectorAll("[data-er],[data-ew]").forEach((el2) => (el2.onchange = () => { const E = endsNow().map((x) => [...x]), k = +(el2.dataset.er ?? el2.dataset.ew); if (el2.dataset.er != null) E[k][0] = +el2.value; else E[k][1] = el2.value; ends = E; setFlat(); }));
    const sel = top.querySelector("[data-sol]"); if (sel) sel.onchange = () => { key = sel.value; ends = null; setFlat(); }; }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Fold any net. For the prisms, move the ends around: which places work?" : STEPS[step].how;
    q("[data-pred]").style.display = K() === "which" && !done ? "flex" : "none";
    host.querySelectorAll("[data-p]").forEach((b) => (b.style.cssText = pred === b.dataset.p ? "background:#23264A;color:#fff;border-color:#23264A" : ""));
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
    slider.disabled = K() === "which" && !done && !pred;
  }
  function check() { const full = t > 0.98;
    if (K() === "prism" && full) { done = true; fb = "✓ 5 faces: 2 congruent triangles (the ends, blue) and 3 rectangles that wrap round between them."; }
    if (K() === "pyr" && full) { done = true; fb = "✓ 5 faces: a square base and 4 triangles that fold up to meet at the apex. No rectangles, and no second end."; }
    if (K() === "which" && full && pred && !done && !judged) { judged = true; const ok = NETCHECK3(B().net), truth = !ok ? "no" : S().kind, right = pred === truth;
      if (right) wok++; fb = `${right ? "✓" : "✗"} ${truth === "no" ? "It won't fold: both triangles land on the same end, and the other end is left open." : truth === "prism" ? "A prism: two congruent L-shaped ends joined by rectangles." : "A pyramid: one base, and triangles meeting at the apex."}`;
      if (wi < WHICH.length - 1) fb += " Press <b>Next net</b>."; else { done = true; fb += ` <b>${wok} of 3</b> right.`; } }
    if (K() === "ends" && full) { const ok = NETCHECK3(B().net), sig = JSON.stringify(endsNow()); if (ok && sig !== JSON.stringify([[1, "top"], [1, "bottom"]])) good.add(sig); if (!ok) bad = true;
      fb = ok ? `✓ That works.` : `✗ That doesn't fold: ${endsNow()[0][1] === endsNow()[1][1] ? "both ends are on the same side of the strip, so they land on the same end" : "the end doesn't meet the edges it should"}.`;
      if (good.size >= 1 && bad) { done = true; fb += " ✓ The ends must go one above the strip and one below, but on any rectangles."; } else fb += good.size ? " Now find one that doesn't work." : bad ? " Now find a new one that works." : ""; }
    if (K() === "free" && full) fb = NETCHECK3(B().net) ? "✓ It closes up." : "✗ It doesn't close up: look for faces landing in the same place."; }
  function render() { ctl(); drawFlat(); drawSolid(); check(); panel(); }
  const setT = (v) => { t = v; slider.value = Math.round(v * 100); drawSolid(); drawFlat(); check(); panel(); };
  const setFlat = () => { if (anim) cancelAnimationFrame(anim); t = 0; slider.value = 0; fb = K() === "ends" ? "Now fold it." : ""; render(); };
  const go = (to) => { if (anim) cancelAnimationFrame(anim); if (slider.disabled) { fb = "Choose first: prism, pyramid, or won't fold?"; panel(); return; } const a = t, s0 = performance.now(); const f = (now) => { const u = Math.min(1, (now - s0) / 1000); setT(a + (to - a) * u); if (u < 1) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); };
  slider.oninput = () => { if (anim) cancelAnimationFrame(anim); setT(+slider.value / 100); };
  q('[data-b="up"]').onclick = () => go(1); q('[data-b="flat"]').onclick = () => go(0);
  host.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { pred = b.dataset.p; fb = "Now fold it to check."; panel(); }));
  sol.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, az, el }; sol.setPointerCapture(e.pointerId); });
  sol.addEventListener("pointermove", (e) => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.6; el = Math.max(-85, Math.min(85, drag.el + (e.clientY - drag.y) * 0.5)); drawSolid(); });
  const up = () => (drag = null); sol.addEventListener("pointerup", up); sol.addEventListener("pointercancel", up);
  const load = () => { const st = STEPS[step]; key = st.net; ends = null; t = 0; slider.value = 0; done = false; fb = ""; pred = null; judged = false; wi = 0; wok = 0; good = new Set(); bad = false; az = -30; el = 32; };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && K() === "which" && !done && t > 0.98 && pred && wi < WHICH.length - 1) { wi++; key = WHICH[wi]; pred = null; judged = false; t = 0; slider.value = 0; fb = ""; render(); return; }
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; fb = ""; ends = null; } else load(); }
    if (k === "free") { freeMode = true; fb = ""; if (key === "bad") key = "tri"; ends = null; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  // in the "which" step the Next button also moves to the next net
  const nb = q('[data-b="next"]'); const panel0 = panel; panel = function () { panel0(); if (K() === "which" && !done) { nb.disabled = !(t > 0.98 && pred); nb.textContent = "Next net"; } else nb.textContent = "Next step"; };
  load(); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  net: (t) => ({ spec: FOLDSPECD6(NETSD6.tri, WAVED6(t)), cap: "a prism opened out flat" }),
  prism: (t) => { const k = ["tri", "pent", "hex"][Math.floor(t / (2 * Math.PI / 0.9)) % 3]; return { spec: FOLDSPECD6(NETSD6[k], WAVED6(t)), cap: "2 congruent ends + a strip of rectangles" }; },
  "cross-section": (t) => ({ spec: FOLDSPECD6(NETSD6.pent, 0.35 + 0.65 * WAVED6(t, 0.8), { az: -30 + 12 * Math.sin(t * 0.5) }), cap: "the two blue faces: the cross-section" }),
  pyramid: (t) => ({ spec: FOLDSPECD6(NETSD6.sqpy, WAVED6(t)), cap: "a base + triangles meeting at the apex" }),
  apex: (t) => ({ spec: FOLDSPECD6(NETSD6.pentpy, 0.55 + 0.45 * WAVED6(t)), cap: "the triangles' tips meet at the apex" }),
};

// ---------- objective title animations ----------
const SECVIZ = {
  pfold: (t) => { const k = ["tri", "sqpy", "lsh", "tet"][Math.floor(t / (2 * Math.PI / 0.8)) % 4]; return { spec: FOLDSPECD6(NETSD6[k], WAVED6(t, 0.8)), step: NETSD6[k].name, cap: NETSD6[k].kind === "prism" ? "2 ends + rectangles" : "base + triangles" }; },
  which: (t) => { const k = Math.floor(t / (2 * Math.PI / 0.8)) % 2; return { spec: FOLDSPECD6(NETSD6.tri, WAVED6(t, 0.8), { ends: k ? [[0, "top"], [2, "top"]] : [[0, "top"], [2, "bottom"]] }), step: k ? "both ends on top" : "one above, one below", cap: k ? "won't fold" : "folds" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDD6(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label }), YN = (yes, l = "Answer") => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: l });
    const P = () => { if (R() < 0.2) return { n: 6, S: { kind: "prism", poly: LSHD6, L: 3, a: 0 } }; const n = int(3, 8); return { n, S: { kind: "prism", poly: n === 4 ? [[0, 0], [3, 0], [3, 2], [0, 2]] : RPD6(n), L: 3.5, a: Math.min(1, n - 1) } }; };
    const Y = () => { const n = int(3, 7); return { n, S: { kind: "pyramid", base: n === 4 ? [[-2, -2], [2, -2], [2, 2], [-2, 2]] : REGPOLY3(n, 2.2, Math.PI / 2), h: 3 } }; };
    const NG = (S) => { const b = BUILDD6(S); return NET({ faces: b.faces, fc: b.fc, aspect: 1.2 }); };
    const G = {
      "0-green-0": () => { const { n, S } = P(); return { q: "Use the diagram. How many rectangles are in the net?", a: `${n}`, parts: [N(n, "Rectangles")], graph: NG(S) }; },
      "0-green-1": () => { const { n, S } = P(); return { q: "Use the diagram. How many faces does the prism have?", a: `${n + 2}`, parts: [N(n + 2, "Faces")], graph: NG(S) }; },
      "0-green-2": () => { const { n, S } = Y(); return { q: "Use the diagram. How many triangles are in this pyramid's net?", a: `${n}`, parts: [N(n, "Triangles")], graph: NG(S) }; },
      "0-yellow-0": () => { const n = int(3, 10); return { q: `How many rectangles are in the net of a ${ADJD6[n]} prism?`, a: `${n}`, parts: [N(n, "Rectangles")] }; },
      "0-yellow-1": () => { const n = int(3, 10); return { q: `How many triangles are in the net of a ${n === 4 ? "square" : NAMED6[n]}-based pyramid?`, a: `${n}`, parts: [N(n, "Triangles")] }; },
      "0-yellow-2": () => { const a = int(2, 9), b = int(2, 9), c = int(Math.max(a, b) - Math.min(a, b) + 1, a + b - 1), L = int(3, 15), m = Math.max(a, b, c); return { q: `A prism is ${L} cm long. Its cross-section is a triangle with sides ${a} cm, ${b} cm and ${c} cm. Find the area of the largest rectangle in its net.`, a: `${m * L} cm²`, parts: [N(m * L, "Area (cm²)")] }; },
      "0-red-0": () => { const n = int(4, 14); return { q: `A prism's net has ${n + 2} faces. How many of them are rectangles?`, a: `${n}`, parts: [N(n, "Rectangles")] }; },
      "0-red-1": () => { const n = int(4, 14); return { q: `A pyramid's net has ${n + 1} faces. How many of them are triangles?`, a: `${n}`, parts: [N(n, "Triangles")] }; },
      "0-red-2": () => { const n = int(5, 8), s = int(2, 9), L = int(4, 15); return { q: `A prism is ${L} cm long. Its cross-section is a regular ${NAMED6[n]} with sides ${s} cm. Find the total area of the rectangles in its net.`, a: `${n * s * L} cm²`, parts: [N(n * s * L, "Area (cm²)")] }; },
      "1-green-0": () => { const r = R(); let S, ans; if (r < 0.35) { S = P().S; ans = "A prism"; } else if (r < 0.7) { S = Y().S; ans = "A pyramid"; } else { S = { ...NETSD6.bad }; ans = "It won't fold"; } const opts = ["A prism", "A pyramid", "It won't fold"];
        return { q: "Use the diagram. What does this net make?", a: ans, parts: [{ t: "choice", opts, v: opts.indexOf(ans), label: "It makes" }], graph: NG(S) }; },
      "1-green-1": () => { const X = R() < 0.5 ? P() : Y(), v = X.S.kind === "prism" ? X.n + 2 : X.n + 1; return { q: "Use the diagram. How many faces does the shape it makes have?", a: `${v}`, parts: [N(v, "Faces")], graph: NG(X.S) }; },
      "1-green-2": () => { const X = R() < 0.5 ? P() : Y(), v = X.S.kind === "prism" ? 2 * X.n : X.n + 1; return { q: "Use the diagram. How many vertices does the shape have once it's folded?", a: `${v}`, parts: [N(v, "Vertices")], graph: NG(X.S) }; },
      "1-yellow-0": () => { const n = int(3, 9), ok = R() < 0.5, m = ok ? n : n + pick([-1, 1]); return { q: `A net has two congruent ${NAMED6[n]}s and ${m} rectangles. Will it make a prism?`, a: ok ? "Yes" : "No", parts: [YN(ok, "Prism?")] }; },
      "1-yellow-1": () => { const n = int(3, 10); return { q: `A net has one ${NAMED6[n]} and ${n} triangles. How many vertices does the shape it makes have?`, a: `${n + 1}`, parts: [N(n + 1, "Vertices")] }; },
      "1-yellow-2": () => { const ok = R() < 0.5; return { q: `A net of a triangular prism has its triangles ${ok ? "one above and one below" : "both above"} the strip of rectangles. Will it fold into a prism?`, a: ok ? "Yes" : "No", parts: [YN(ok, "Folds?")] }; },
      "1-red-0": () => { const a = int(2, 9), b = int(2, 9), c = int(Math.max(a, b) - Math.min(a, b) + 1, a + b - 1), L = int(4, 15); return { q: `A prism's net has rectangles ${a} cm by ${L} cm, ${b} cm by ${L} cm and ${c} cm by ${L} cm. What is the perimeter of the cross-section?`, a: `${a + b + c} cm`, parts: [N(a + b + c, "Perimeter (cm)")] }; },
      "1-red-1": () => { const a = int(2, 9), b = int(2, 9), c = int(Math.max(a, b) - Math.min(a, b) + 1, a + b - 1), L = int(4, 15); if (L === a || L === b || L === c) return null; return { q: `A prism's net has rectangles ${a} cm by ${L} cm, ${b} cm by ${L} cm and ${c} cm by ${L} cm. How long is the prism?`, a: `${L} cm`, parts: [N(L, "Length (cm)")] }; },
      "1-red-2": () => { const Pm = int(10, 40), L = int(4, 15); if (L === Pm) return null; return { q: `The rectangles in a prism's net fit together into one big rectangle ${Pm} cm by ${L} cm, with the ${L} cm side as the prism's length. What is the perimeter of the cross-section?`, a: `${Pm} cm`, parts: [N(Pm, "Perimeter (cm)")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Everything except the two blue ends.", look: [/rectangles/] }, "0-green-1": { how: 0, t: "2 ends + the rectangles.", look: [/faces/] }, "0-green-2": { how: 2, t: "One triangle per side of the base.", look: [/triangles/] },
    "0-yellow-0": { how: 0, t: "One rectangle per side of the cross-section.", look: [/rectangles/] }, "0-yellow-1": { how: 2, t: "One triangle per side of the base.", look: [/triangles/] }, "0-yellow-2": { how: 1, t: "Longest side × length.", look: [/largest/] },
    "0-red-0": { how: 0, t: "Take away the 2 ends.", look: [/rectangles/] }, "0-red-1": { how: 2, t: "Take away the base.", look: [/triangles/] }, "0-red-2": { how: 1, t: "n rectangles, each side × length.", look: [/total/] },
    "1-green-0": { how: 0, t: "Two congruent ends, one each side of the strip: prism. One base with triangles: pyramid.", look: [/makes|make/] }, "1-green-1": { how: 0, t: "Count every face of the net.", look: [/faces/] }, "1-green-2": { how: 0, t: "Prism: corners of both ends. Pyramid: base corners + apex.", look: [/vertices/] },
    "1-yellow-0": { how: 0, t: "One rectangle for each side of the end.", look: [/prism/] }, "1-yellow-1": { how: 0, t: "The base's corners and the apex.", look: [/vertices/] }, "1-yellow-2": { how: 1, t: "The ends must be on opposite sides of the strip.", look: [/fold/] },
    "1-red-0": { how: 2, t: "The widths are the sides of the cross-section.", look: [/perimeter/] }, "1-red-1": { how: 2, t: "Every rectangle is as long as the prism.", look: [/long/] }, "1-red-2": { how: 2, t: "The strip's width goes once round the cross-section.", look: [/perimeter/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Nets of prisms", intro: "A new question every time. Pick your level.",
  note: "Easy: count the faces. Medium: the rectangles' sizes. Hard: work back to the cross-section.",
  make(level) {
    const R = SEEDD6(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), n = int(5, 12), s = int(2, 9), L = int(5, 15);
    if (level === "easy") return { q: `A prism's net has 2 congruent ends and ${n} rectangles. How many vertices does the prism have?`, ans: 2 * n, work: `${n}-sided ends: ${n} + ${n} = ${2 * n}.` };
    if (level === "medium") return { q: `A prism is ${L} cm long; its cross-section is a regular ${n}-sided polygon with sides ${s} cm. Total area of the rectangles (cm²)?`, ans: n * s * L, work: `${n} × ${s} × ${L} = ${n * s * L} cm².` };
    return { q: `The rectangles of a prism's net make one strip ${n * s} cm wide and ${L} cm long. The cross-section is a regular ${n}-sided polygon. How long is each side (cm)?`, ans: s, work: `${n * s} ÷ ${n} = ${s} cm.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1, Bronze 5 and Silver 1 use these diagrams.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }, { label: "Bronze 5", spec: L.tiered.bronze[4][3].graph }, { label: "Silver 1", spec: L.tiered.silver[0][3].graph }] };

// ---------- Build it up: the rectangles in a prism's net ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDD6(Math.floor(Math.random() * 1e9)); return { n: [5, 6, 8][Math.floor(R() * 3)], s: 2 + Math.floor(R() * 6), L: 5 + Math.floor(R() * 8) }; };
  const s1 = (M) => ({ kind: "num", ans: M.n, label: "How many rectangles", why: () => `one per side of the ${NAMED6[M.n]}`, hint: "count the sides" });
  const s2 = (M) => ({ kind: "num", ans: M.s * M.L, label: "Area of one (cm²)", why: () => `${M.s} × ${M.L}`, hint: "side × length" });
  const s3 = (M) => ({ kind: "num", ans: M.n * M.s * M.L, label: "Total (cm²)", why: () => `${M.n} × ${M.s * M.L}`, hint: "all of them" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); const b = BUILDD6({ kind: "prism", poly: RPD6(M.n), L: 3.5, a: 1 }); return { q: `A prism is ${M.L} cm long. Its cross-section is a regular ${NAMED6[M.n]} with sides ${M.s} cm. Find the total area of the rectangles in its net.`, spec: NET({ faces: b.faces, fc: b.fc, aspect: 1.2 }), steps: steps(M) }; } });
  return { 0: { title: "the rectangles in a prism's net", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("How many", "New: count the rectangles.", (M) => [s1(M)]), card("One rectangle", "New: its area.", (M) => [s1(M), s2(M)]), card("All of them", "New: the total.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
