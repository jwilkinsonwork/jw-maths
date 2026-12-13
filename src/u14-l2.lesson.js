// U14-L2 Nets of cubes: lesson-specific interactive code
const SEEDD2 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const BLUED2 = "#3E7BFA", REDD2 = "#E5484D", INKD2 = "#23264A", TEALD2 = "#0F9D8A";
const CROSSD2 = [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 3]], TNETD2 = [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2], [1, 3]];
// the 11 nets of a cube, and some arrangements of 6 squares that aren't nets
const GOODD2 = [[[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [0, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [1, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [2, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [3, 2]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [2, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]], [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]]];
const BADD2 = [[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]], [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [1, 0]], [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [2, 0]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [3, 0]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [2, 1]], [[0, 0], [1, 0], [1, 1], [2, 1], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2], [1, 2]]];
const CANOND2 = (cells) => { let best = null; for (let t = 0; t < 8; t++) { const p = cells.map(([x, y]) => { for (let k = 0; k < t % 4; k++) [x, y] = [y, -x]; return t >= 4 ? [-x, y] : [x, y]; }); const mx = Math.min(...p.map((q) => q[0])), my = Math.min(...p.map((q) => q[1]));
  const key = p.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((q) => q.join(",")).join(" "); if (best == null || key < best) best = key; } return best; };
const GOODKD2 = new Set(GOODD2.map(CANOND2));
const TRANSD2 = (cells, R) => { const t = Math.floor(R() * 8); const p = cells.map(([x, y]) => { for (let k = 0; k < t % 4; k++) [x, y] = [y, -x]; return t >= 4 ? [-x, y] : [x, y]; }); const mx = Math.min(...p.map((q) => q[0])), my = Math.min(...p.map((q) => q[1])); return p.map(([x, y]) => [x - mx, y - my]); };
const ROOTD2 = (cells) => { const at = new Set(cells.map((c) => c.join(","))); let best = 0, bn = -1; cells.forEach(([x, y], i) => { const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => at.has(`${x + dx},${y + dy}`)).length; if (n > bn) { bn = n; best = i; } }); return best; };
// fold fully and read off: does it close into a cube, which squares are opposite, where an edge lands
const FOLDD2 = (cells) => { const root = ROOTD2(cells), S = NETFOLD3(SQNET3(cells, root), 1), C = S.f.map((f) => f.reduce((s, i) => V3.add(s, S.v[i]), [0, 0, 0]).map((x) => +(x / 4).toFixed(3)));
  const ok = cells.length === 6 && new Set(C.map((c) => c.join(","))).size === 6, opp = {};
  if (ok) C.forEach((a, i) => C.forEach((b, j) => { if (i !== j && Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - 1) < 1e-3) opp[i] = j; }));
  return { ok, opp, S, root }; };
// edge e of cell i (0 top, 1 right, 2 bottom, 3 left): which other cell's edge it joins when folded
const MEETD2 = (cells, i, e) => { const { S } = FOLDD2(cells), key = (j, k) => { const f = S.f[j], a = S.v[f[k]], b = S.v[f[(k + 1) % 4]]; return [a, b].map((p) => p.map((x) => x.toFixed(3)).join(",")).sort().join("|"); }, K = key(i, e);
  for (let j = 0; j < cells.length; j++) for (let k = 0; k < 4; k++) if (j !== i && key(j, k) === K) return [j, k]; return null; };
const EDGED2 = ([c, r], e) => [[[c, r], [c + 1, r]], [[c + 1, r], [c + 1, r + 1]], [[c, r + 1], [c + 1, r + 1]], [[c, r], [c, r + 1]]][e];
const LETD2 = "ABCDEF";

// ---------- explorer: folding nets ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const GW = 7, GH = 5, SZ = 44, NW = GW * SZ + 20, NH = GH * SZ + 20;
  const STEPS = [
    { k: "fold", t: "Fold it", how: "This is a net. Drag the slider (or press Fold up) to fold it all the way. What do you get?", cells: CROSSD2 },
    { k: "will", t: "Will it fold?", how: "Will this one fold into a cube? Choose Yes or No, then fold it to check.", cells: [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [1, 0]] },
    { k: "opp", t: "Opposite faces", how: "Tap the square that will end up opposite the blue one. Then fold it to check.", cells: [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]], blue: 1 },
    { k: "own", t: "Make your own", how: "Tap squares on the grid to make a different net (not a cross). Then fold it to check it makes a cube.", cells: [] },
  ];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl></div>
    <div style="display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.2fr) minmax(0,.85fr);gap:14px;align-items:start">
    <div><svg data-grid viewBox="0 0 ${NW} ${NH}" style="width:100%;flex:none;aspect-ratio:${NW}/${NH};height:auto;touch-action:none;user-select:none;background:#fff;border-radius:16px" role="img" aria-label="Squared paper for a net"></svg><div data-read style="margin-top:6px;font-size:15px"></div></div>
    <div><div data-solid style="background:#fff;border-radius:16px;touch-action:none;cursor:grab;aspect-ratio:1.15/1"></div>
      <div style="display:flex;gap:8px;align-items:center;margin-top:6px"><span style="font-weight:800">Fold</span><input data-t type="range" min="0" max="100" value="0" style="flex:1;min-width:60px"><button type="button" data-b="up" style="white-space:nowrap">Fold up</button><button type="button" data-b="flat">Unfold</button></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-pred style="display:none;gap:8px;margin-bottom:6px"><button type="button" data-p="yes">Yes</button><button type="button" data-p="no">No</button></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), grid = q("[data-grid]"), sol = q("[data-solid]"), slider = q("[data-t]");
  let cells = [], blue = -1, pick = -1, t = 0, az = -30, el = 34, step = 0, done = false, freeMode = false, fb = "", pred = null, found = new Set(), lastNew = "", anim = null, drag = null;
  const OFF = (cs) => { if (!cs.length) return cs; const w = Math.max(...cs.map((c) => c[0])) + 1, h = Math.max(...cs.map((c) => c[1])) + 1, ox = Math.floor((GW - w) / 2), oy = Math.floor((GH - h) / 2); return cs.map(([x, y]) => [x + ox, y + oy]); };
  const connected = () => { if (!cells.length) return false; const at = new Set(cells.map((c) => c.join(","))), seen = new Set([cells[0].join(",")]), st = [cells[0]];
    while (st.length) { const [x, y] = st.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const k = `${x + dx},${y + dy}`; if (at.has(k) && !seen.has(k)) { seen.add(k); st.push([x + dx, y + dy]); } }); } return seen.size === cells.length; };
  const status = () => { if (cells.length !== 6) return { n: cells.length, ok: false, why: cells.length < 6 ? `${cells.length} squares: a net of a cube needs 6.` : `${cells.length} squares: that's too many.` };
    if (!connected()) return { n: 6, ok: false, why: "The squares must all join edge to edge." }; const F = FOLDD2(cells); return { n: 6, ok: F.ok, F, why: F.ok ? "" : "Two squares fold onto the same face, so one face is left open." }; };
  const building = () => freeMode || STEPS[step].k === "own";
  function drawGrid() {
    let g = ""; for (let x = 0; x <= GW; x++) g += `<line x1="${10 + x * SZ}" y1="10" x2="${10 + x * SZ}" y2="${10 + GH * SZ}" stroke="#E3E8F0"/>`; for (let y = 0; y <= GH; y++) g += `<line x1="10" y1="${10 + y * SZ}" x2="${10 + GW * SZ}" y2="${10 + y * SZ}" stroke="#E3E8F0"/>`;
    const S = cells.length === 6 && connected() ? FOLDD2(cells) : null;
    cells.forEach(([c, r], i) => { const col = i === blue ? "#9DBDFC" : i === pick ? (S && S.ok && S.opp[blue] === i ? "#9FE3D2" : "#F9C0C2") : "#F7D58B";
      g += `<rect x="${10 + c * SZ}" y="${10 + r * SZ}" width="${SZ}" height="${SZ}" fill="${col}" stroke="${INKD2}" stroke-width="2.5"/>`; });
    if (building()) for (let x = 0; x < GW; x++) for (let y = 0; y < GH; y++) g += `<rect x="${10 + x * SZ}" y="${10 + y * SZ}" width="${SZ}" height="${SZ}" fill="transparent" data-c="${x},${y}" style="cursor:pointer"/>`;
    else cells.forEach(([c, r], i) => (g += `<rect x="${10 + c * SZ}" y="${10 + r * SZ}" width="${SZ}" height="${SZ}" fill="transparent" data-i="${i}" style="cursor:pointer"/>`));
    grid.innerHTML = g;
    const st = status(); q("[data-read]").innerHTML = `<b>${cells.length}</b> square${cells.length === 1 ? "" : "s"}` + (cells.length === 6 && t > 0.98 ? (st.ok ? ` · <b style="color:${TEALD2}">it makes a cube ✓</b>` : ` · <b style="color:${REDD2}">not a net ✗</b>`) : "") + (freeMode ? ` · nets found: <b>${found.size}</b> of 11` : "");
  }
  function drawSolid() {
    if (!cells.length) { sol.innerHTML = `<div style="display:grid;place-items:center;height:100%;color:#6B7280;font-size:15px;padding:20px;text-align:center">Tap squares on the grid to start a net.</div>`; return; }
    if (!connected()) { sol.innerHTML = `<div style="display:grid;place-items:center;height:100%;color:#6B7280;font-size:15px;padding:20px;text-align:center">The squares must join edge to edge before they can fold.</div>`; return; }
    const root = ROOTD2(cells), sh = NETFOLD3(SQNET3(cells, root), t), fc = {}; if (blue >= 0) fc[blue] = BLUED2; if (pick >= 0) fc[pick] = TEALD2;
    sol.innerHTML = EXTRA_GRAPHS.solid({ ...sh, paint: true, auto: true, fc, az, el, k: 52 + 46 * t, aspect: 1.15 }, 300); }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}. ${x.t}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play: find all 11" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Make nets on the grid and fold them. Each new net that makes a cube is counted (turning or flipping one doesn't count as new). Can you find all 11?" : STEPS[step].how;
    q("[data-pred]").style.display = !freeMode && STEPS[step].k === "will" ? "flex" : "none";
    host.querySelectorAll("[data-p]").forEach((b) => (b.style.cssText = pred === b.dataset.p ? "background:#23264A;color:#fff;border-color:#23264A" : ""));
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none";
    slider.disabled = !freeMode && STEPS[step].k === "will" && !pred;
    const top = q("[data-ctl]"); top.innerHTML = building() ? `<span style="font-weight:800">Tap squares to add or remove them.</span><button type="button" data-b="clear">Clear the grid</button>` : `<span style="font-weight:800">Drag the cube to turn it round.</span>`;
    const cl = top.querySelector('[data-b="clear"]'); if (cl) cl.onclick = () => { cells = []; t = 0; slider.value = 0; fb = ""; render(); };
  }
  function check() {
    const st = status(), full = t > 0.98;
    if (freeMode) { if (st.ok && full) { const k = CANOND2(cells); if (!found.has(k)) { found.add(k); lastNew = k; fb = `✓ A new net! ${found.size} of 11 found.${found.size === 11 ? " You've found them all!" : ""}`; } else if (k !== lastNew) fb = "That one's a net, but you've found it already (perhaps turned or flipped)."; } else if (full && cells.length === 6) fb = st.why; return; }
    const K = STEPS[step].k;
    if (K === "fold" && full) { done = true; fb = "✓ It closes up into a cube: each of the 6 squares becomes a different face."; }
    if (K === "will") { if (!pred) fb = "Choose Yes or No first."; else if (full) { done = true; fb = (pred === "no" ? "✓ Right: it " : "No: it ") + "doesn't make a cube. The 2 by 2 block folds two squares onto the same face, and one face is left open."; } else fb = "Now fold it to check."; }
    if (K === "opp") { if (pick < 0) fb = ""; else if (st.F.opp[blue] === pick) { fb = full ? "✓ They end up opposite each other. In the net, the blue and green squares are in a row with one square between them." : "Now fold it to check."; done = full; } else fb = "Not that one: it touches the blue face once it's folded. Fold it up to see, then try again."; }
    if (K === "own") { if (cells.length === 6 && full) { if (!st.ok) fb = st.why + " Try changing it."; else if (CANOND2(cells) === CANOND2(CROSSD2)) fb = "That's a cross (turned round, maybe). Make a different one."; else { done = true; fb = "✓ A new net of a cube. There are 11 altogether: find more in free play."; } } else if (!full) fb = cells.length === 6 ? "Now fold it up." : ""; }
  }
  function render() { drawGrid(); drawSolid(); panel(); }
  const setT = (v) => { t = v; slider.value = Math.round(v * 100); drawSolid(); check(); drawGrid(); panel(); };
  slider.oninput = () => { if (anim) cancelAnimationFrame(anim); setT(+slider.value / 100); };
  const go = (to) => { if (anim) cancelAnimationFrame(anim); if (slider.disabled) { check(); panel(); return; } const t0 = t, s0 = performance.now(); const f = (now) => { const u = Math.min(1, (now - s0) / 900); setT(t0 + (to - t0) * u); if (u < 1) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); };
  q('[data-b="up"]').onclick = () => go(1); q('[data-b="flat"]').onclick = () => go(0);
  host.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { pred = b.dataset.p; check(); panel(); }));
  grid.addEventListener("click", (e) => { const d = e.target.dataset || {};
    if (d.c != null) { const [x, y] = d.c.split(",").map(Number), i = cells.findIndex((c) => c[0] === x && c[1] === y); if (i >= 0) cells.splice(i, 1); else if (cells.length < 6) cells.push([x, y]); else { fb = "A net of a cube has 6 squares: tap one to remove it first."; panel(); return; } t = 0; slider.value = 0; fb = ""; lastNew = ""; check(); render(); }
    if (d.i != null && !freeMode && STEPS[step].k === "opp") { const i = +d.i; if (i !== blue) { pick = i; check(); render(); } } });
  sol.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, az, el }; sol.setPointerCapture(e.pointerId); });
  sol.addEventListener("pointermove", (e) => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.6; el = Math.max(-85, Math.min(85, drag.el + (e.clientY - drag.y) * 0.5)); drawSolid(); });
  const up = () => (drag = null); sol.addEventListener("pointerup", up); sol.addEventListener("pointercancel", up);
  const load = () => { const S = STEPS[step]; cells = OFF(S.cells.map((c) => [...c])); blue = S.blue != null ? S.blue : -1; pick = -1; pred = null; t = 0; slider.value = 0; done = false; fb = ""; az = -30; el = 34; };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; cells = []; blue = pick = -1; t = 0; slider.value = 0; fb = "Clear the grid and start building."; } else load(); }
    if (k === "free") { freeMode = true; blue = pick = -1; fb = ""; t = 0; slider.value = 0; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const WAVED2 = (t, sp = 0.9) => 0.5 - 0.5 * Math.cos(t * sp);
const KWVIZ = {
  net: (t) => ({ spec: NET({ cells: CROSSD2, root: 2, fold: WAVED2(t), az: -30 + 8 * Math.sin(t * 0.5), el: 34, aspect: 1.15 }), cap: "a cube opened out flat" }),
  cube: (t) => ({ spec: SOLID({ ...CUBOID3(3, 3, 3), az: -32 + t * 30, el: 22 + 6 * Math.sin(t) }), cap: "6 identical square faces" }),
  face: (t) => { const k = Math.floor(t / 0.9) % 6; return { spec: NET({ cells: TNETD2, hl: [k], labs: ["", "", "", "", "", ""].map((x, i) => (i === k ? "face" : "")) }), cap: "each square of the net becomes one face" }; },
  edge: (t) => { const P = [[[0, 1], [1, 1], [1, 0], [1, 1]], [[0, 2], [1, 2], [1, 2], [1, 3]], [[2, 1], [3, 1], [2, 0], [2, 1]], [[2, 2], [3, 2], [2, 2], [2, 3]]], p = P[Math.floor(t / 1.2) % 4];
    return { spec: NET({ cells: CROSSD2, em: [{ a: p[0], b: p[1] }, { a: p[2], b: p[3] }] }), cap: "the two red edges meet when it's folded" }; },
  "opposite faces": (t) => { const pairs = [[0, 4], [1, 3], [2, 5]], k = Math.floor(t / 1.4) % 3; return { spec: NET({ cells: CROSSD2, labs: [..."ABCDEF"], hl: pairs[k] }), cap: `${"ABCDEF"[pairs[k][0]]} and ${"ABCDEF"[pairs[k][1]]} are <b>opposite</b>: they never touch` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  fold: (t) => { const k = Math.floor(t / (2 * Math.PI / 0.8)) % 3, N = [CROSSD2, TNETD2, GOODD2[10]][k]; return { spec: NET({ cells: N, root: ROOTD2(N), fold: WAVED2(t, 0.8), az: -30, el: 34, aspect: 1.15 }), step: ["the cross", "the T", "the staircase"][k], cap: "fold it up: a cube" }; },
  opp: (t) => ({ spec: NET({ cells: CROSSD2, root: 2, fold: WAVED2(t, 0.7), fc: { 0: "#3E7BFA", 4: "#3E7BFA", 1: "#E5484D", 3: "#E5484D", 2: "#0F9D8A", 5: "#0F9D8A" }, az: -30 + 10 * Math.sin(t * 0.4), el: 34, aspect: 1.15 }), step: "same colours", cap: "the same colours end up opposite" }),
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDD2(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label }), YN = (yes) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: "Will it fold?" });
    const CH = (right, pool, label = "Answer") => { const o = [right]; for (const p of pool.sort(() => R() - 0.5)) if (!o.includes(p) && o.length < 4) o.push(p); const s = o.sort(() => R() - 0.5); return { t: "choice", opts: s, v: s.indexOf(right), label }; };
    const goodNet = () => TRANSD2(pick(GOODD2), R), anyNet = () => (R() < 0.5 ? goodNet() : TRANSD2(pick(BADD2), R));
    const WORDS = [["Four squares are in a row, with one square above the 1st and one below the 4th.", true], ["Four squares are in a row, with one square above the 2nd and one below the 3rd.", true], ["Four squares are in a row, with one square above the 1st and one above the 2nd.", false],
      ["Four squares are in a row, with one square above the 1st and one above the 4th.", false], ["Six squares are in a row.", false], ["Six squares make a 2 by 3 rectangle.", false], ["Four squares are in a row, with one square above the 2nd and one below the 2nd.", true], ["Five squares are in a row, with one square above the 3rd.", false]];
    const facts = [["How many squares are there in a net of a cube?", 6, "Squares"], ["When a net is folded into a cube, how many faces meet at each vertex?", 3, "Faces"], ["When a net is folded into a cube, how many faces meet along each edge?", 2, "Faces"], ["How many folds are there in a net of a cube?", 5, "Folds"]];
    const dice = () => { for (let k = 0; k < 40; k++) { const c = goodNet(), F = FOLDD2(c); const a = 0, nb = [0, 1, 2, 3, 4, 5].filter((i) => i !== a && i !== F.opp[a]), b = nb[0], cc = nb.find((i) => i !== b && i !== F.opp[b]);
        const lab = Array(6).fill(""), ones = [a, b, cc].sort(() => R() - 0.5); ones.forEach((i, n) => { lab[i] = String(n + 1); lab[F.opp[i]] = String(6 - n); }); const blank = F.opp[pick(ones)], v = +lab[blank]; lab[blank] = "?"; return { c, lab, v }; } };
    const G = {
      "0-green-0": () => { const c = anyNet(); return { q: "Use the diagram. Will this net fold to make a cube?", a: FOLDD2(c).ok ? "Yes" : "No", parts: [YN(FOLDD2(c).ok)], graph: NET({ cells: c }) }; },
      "0-yellow-0": () => { const a = int(2, 12); return { q: `A cube has edges ${a} cm long. What is the area of one square in its net?`, a: `${a * a} cm²`, parts: [N(a * a, "Area (cm²)")] }; },
      "0-yellow-1": () => { const a = int(2, 12); return { q: `A cube has edges ${a} cm long. Find the area of its net.`, a: `${6 * a * a} cm²`, parts: [N(6 * a * a, "Area (cm²)")] }; },
      "0-yellow-2": () => { const [w, ok] = pick(WORDS); return { q: `${w} Will they fold to make a cube?`, a: ok ? "Yes" : "No", parts: [YN(ok)] }; },
      "0-red-0": () => { const a = int(2, 15); return { q: `A net of a cube is made of squares with sides of ${a} cm. What is the total area of the net?`, a: `${6 * a * a} cm²`, parts: [N(6 * a * a, "Area (cm²)")] }; },
      "0-red-1": () => { const a = int(2, 15); return { q: `The total area of a net of a cube is ${6 * a * a} cm². How long is each edge of the cube?`, a: `${a} cm`, parts: [N(a, "Edge (cm)")] }; },
      "0-red-2": () => { const a = int(2, 8), p = int(3 * a, 5 * a), qq = int(2 * a + 1, 4 * a); if (p * qq <= 6 * a * a) return null; return { q: `A cube with edges ${a} cm is made from a net cut from a ${p} cm by ${qq} cm sheet of card. What area of card is wasted?`, a: `${p * qq - 6 * a * a} cm²`, parts: [N(p * qq - 6 * a * a, "Wasted (cm²)")] }; },
      "1-green-0": () => { const c = goodNet(), F = FOLDD2(c), i = int(0, 5); return { q: `Use the diagram. Which face is opposite face ${LETD2[i]}?`, a: LETD2[F.opp[i]], parts: [CH(LETD2[F.opp[i]], [...LETD2].filter((x) => x !== LETD2[i]), "Face")], graph: NET({ cells: c, labs: [...LETD2] }) }; },
      "1-green-1": () => { const c = goodNet(), F = FOLDD2(c), i = int(0, 5), j = F.opp[i]; return { q: `Use the diagram. The net is folded with face ${LETD2[i]} on the bottom. Which face is on the top?`, a: LETD2[j], parts: [CH(LETD2[j], [...LETD2].filter((x) => x !== LETD2[i]), "Face")], graph: NET({ cells: c, labs: [...LETD2] }) }; },
      "1-green-2": () => { const c = goodNet(), at = new Set(c.map((x) => x.join(","))), D = [[0, -1], [1, 0], [0, 1], [-1, 0]], cand = []; c.forEach(([x, y], i) => D.forEach(([dx, dy], e) => { if (!at.has(`${x + dx},${y + dy}`)) cand.push([i, e]); }));
        const [i, e] = pick(cand), m = MEETD2(c, i, e); if (!m) return null; const [a, b] = EDGED2(c[i], e);
        return { q: "Use the diagram. When the net is folded, which face does the red edge join?", a: LETD2[m[0]], parts: [CH(LETD2[m[0]], [...LETD2].filter((x) => x !== LETD2[i]), "Face")], graph: NET({ cells: c, labs: [...LETD2], em: [{ a, b }] }) }; },
      "1-yellow-0": () => { const n = int(1, 6); return { q: `On a dice, opposite faces add up to 7. What number is opposite the ${n}?`, a: `${7 - n}`, parts: [N(7 - n, "Number")] }; },
      "1-yellow-1": () => { const [qq, v, l] = pick(facts); return { q: qq, a: `${v}`, parts: [N(v, l)] }; },
      "1-yellow-2": () => { const k = int(1, 4), o = ((k + 1) % 4) + 1, nm = ["1st", "2nd", "3rd", "4th"]; return { q: `Four squares in a row fold round to make 4 faces of a cube. Which square is opposite the ${nm[k - 1]} square?`, a: `The ${nm[o - 1]}`, parts: [CH(`The ${nm[o - 1]}`, nm.filter((x, i) => i !== k - 1).map((x) => `The ${x}`), "Square")] }; },
      "1-red-0": () => { const [qq, v, l] = pick([["A net of a cube is folded up. How many pairs of edges get joined together (not counting the folds)?", 7, "Pairs"], ["How many edges are there round the outside of a net of a cube?", 14, "Edges"], ["The 6 squares of a net of a cube have how many edges altogether, counting each square's edges separately?", 24, "Edges"]]); return { q: qq, a: `${v}`, parts: [N(v, l)] }; },
      "1-red-1": () => { const a = int(1, 6), b = pick([1, 2, 3, 4, 5, 6].filter((x) => x !== a && x !== 7 - a)), c = pick([1, 2, 3, 4, 5, 6].filter((x) => ![a, 7 - a, b, 7 - b].includes(x)));
        return { q: `A dice net has four squares in a row, numbered ${a}, ${b}, ${7 - a} and ${7 - b}. The other two squares are ${c} and what number?`, a: `${7 - c}`, parts: [N(7 - c, "Number")] }; },
      "1-red-2": () => { const D = dice(); if (!D) return null; return { q: "This is the net of a dice. Opposite faces add up to 7. What number goes on the square marked ?", a: `${D.v}`, parts: [N(D.v, "Number")], graph: NET({ cells: D.c, labs: D.lab }) }; },
    };
    G["0-green-1"] = G["0-green-0"]; G["0-green-2"] = G["0-green-0"];
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Pick a base square and fold the others up in your head. Look for a 2 by 2 block or a row of five.", look: [/fold/] }, "0-green-1": { how: 1, t: "Look for a 2 by 2 block, a row of five, or two squares on the same side of a row of four.", look: [/fold/] },
    "0-green-2": { how: 0, t: "Choose a base. Do the other five squares each land on a different face?", look: [/fold/] }, "0-yellow-0": { how: 2, t: "Area of a square = edge × edge.", look: [/area/] },
    "0-yellow-1": { how: 2, t: "6 squares, each edge × edge.", look: [/area/] }, "0-yellow-2": { how: 1, t: "Sketch it. Look for 2 by 2 blocks, rows of five, or two flaps on the same side.", look: [/fold/] },
    "0-red-0": { how: 2, t: "6 × edge × edge.", look: [/area/] }, "0-red-1": { how: 2, t: "Divide by 6 to get one square, then find the edge.", look: [/edge/] },
    "0-red-2": { how: 2, t: "Card area − net area.", look: [/wasted/] }, "1-green-0": { how: 0, t: "Find a row of three: the 1st and 3rd are opposite.", look: [/opposite/] },
    "1-green-1": { how: 0, t: "The top is opposite the bottom.", look: [/top/] }, "1-green-2": { how: 2, t: "Find the corner the net bends round: the edges either side of it meet.", look: [/edge/] },
    "1-yellow-0": { how: 1, t: "7 − the number.", look: [/opposite/] }, "1-yellow-1": { how: 0, t: "Picture a cube: count at one corner or along one edge.", look: [/meet|squares|folds/] },
    "1-yellow-2": { how: 0, t: "Skip one square.", look: [/opposite/] }, "1-red-0": { how: 2, t: "6 squares × 4 edges = 24; each fold uses 2.", look: [/edges/] },
    "1-red-1": { how: 1, t: "The last two squares are opposite each other.", look: [/dice/] }, "1-red-2": { how: 1, t: "Find which square is opposite the ?, then 7 − that number.", look: [/dice/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Nets of cubes", intro: "A new question every time. Pick your level.",
  note: "Easy: the area of a net. Medium: work backwards to the edge. Hard: dice nets.",
  make(level) {
    const R = SEEDD2(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const a = int(2, 12); return { q: `A cube has edges ${a} cm long. Find the area of its net (cm²).`, ans: 6 * a * a, work: `${a} × ${a} = ${a * a}; 6 × ${a * a} = ${6 * a * a} cm².` }; }
    if (level === "medium") { const a = int(2, 15); return { q: `The area of a net of a cube is ${6 * a * a} cm². How long is each edge (cm)?`, ans: a, work: `${6 * a * a} ÷ 6 = ${a * a}, and ${a} × ${a} = ${a * a}, so ${a} cm.` }; }
    const a = int(1, 6), b = [1, 2, 3, 4, 5, 6].filter((x) => x !== a && x !== 7 - a)[int(0, 3)], c = [1, 2, 3, 4, 5, 6].filter((x) => ![a, 7 - a, b, 7 - b].includes(x))[int(0, 1)];
    return { q: `A dice net has four squares in a row: ${a}, ${b}, ${7 - a}, ${7 - b}. The other two squares are ${c} and what?`, ans: 7 - c, work: `The two flaps are opposite each other: 7 − ${c} = ${7 - c}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1, Bronze 3 and Silver 1 use these diagrams.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }, { label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }, { label: "Silver 1", spec: L.tiered.silver[0][3].graph }] };

// ---------- Build it up: the area of a net ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDD2(Math.floor(Math.random() * 1e9)); return { a: 2 + Math.floor(R() * 11) }; };
  const s1 = (M) => ({ kind: "num", ans: M.a * M.a, label: "One square (cm²)", why: () => `${M.a} × ${M.a}`, hint: "edge × edge" });
  const s2 = (M) => ({ kind: "num", ans: 6, label: "Squares in the net", why: () => "one for each face", hint: "how many faces has a cube?" });
  const s3 = (M) => ({ kind: "num", ans: 6 * M.a * M.a, label: "Area of the net (cm²)", why: () => `6 × ${M.a * M.a}`, hint: "6 × one square" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A cube has edges ${M.a} cm long. Find the area of its net.`, spec: NET({ cells: CROSSD2, dims: [{ a: [1, 0], b: [2, 0], t: `${M.a} cm` }] }), steps: steps(M) }; } });
  return { 0: { title: "the area of a net", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("One square", "New: the area of one square.", (M) => [s1(M)]), card("How many", "New: count the squares.", (M) => [s1(M), s2(M)]), card("The whole net", "New: the total.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
