// U1-L6 Tracking calculations (dot chains): lesson-specific interactive code
const SEEDA6 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ORDA6 = (n) => n + ([11, 12, 13].includes(n % 100) ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
const TA6 = (a, d, n) => a + (n - 1) * d;
const GRA6 = (a, d, nn = "n") => { const c = a - d; return `${d} × ${nn}${c > 0 ? ` + ${c}` : c < 0 ? ` − ${-c}` : ""}`; };
const DCA6 = (a, d, k = 4, view = "start", o = {}) => ({ dchain: { a, d, k, view, ...o } });

// the dot-chain diagram: term i = a dots, then i − 1 groups of d ("start"), or i groups of d with dots missing (hollow) or extra ("groups")
Object.assign(EXTRA_GRAPHS, {
  dchain(o, px) {
    const a = o.a, d = o.d, k = o.k || 4, view = o.view || "start", c = a - d, f = (v) => v.toFixed(1);
    const rowUnits = (i) => (view === "start" ? a + (i - 1) * d + (i - 1) * 0.7 : Math.max(c, 0) + i * d + (i - (c > 0 ? 0 : 1)) * 0.7);
    const maxU = Math.max(...Array.from({ length: k }, (_, i) => rowUnits(i + 1))), W = px * (o.aspect || 2.3), kk = Math.max(k, o.kmin || 4);
    const spOf = (lab, tot) => Math.min((W - lab - tot - 16) / maxU, (px * 0.95) / (kk * 1.5));
    let lab = o.nolab ? 0 : W * 0.13, tot = o.nolab ? 0 : W * 0.1, sp = spOf(lab, tot);
    if (!o.nolab) { const fs0 = Math.max(11, sp * 0.62); lab = Math.max(lab, fs0 * 3.6); tot = Math.max(tot, fs0 * 2.4); sp = spOf(lab, tot); }
    const rh = sp * 1.5, H = k * rh + 10, r = sp * 0.34;
    let g = `<svg viewBox="0 0 ${f(W)} ${f(H)}" role="img" aria-label="Dot chain" style="font-family:var(--body,sans-serif)"><rect x="0" y="0" width="${f(W)}" height="${f(H)}" rx="10" fill="#fff"/>`;
    for (let i = 1; i <= k; i++) { const y = 5 + (i - 1) * rh + rh / 2, val = TA6(a, d, i); let x = lab + 8 + sp / 2;
      if (o.sel === i) g += `<rect x="${f(2)}" y="${f(y - rh / 2 + 2)}" width="${f(W - 4)}" height="${f(rh - 4)}" rx="8" fill="#FFF4DC"/>`;
      if (o.tap) g += `<rect x="0" y="${f(y - rh / 2)}" width="${f(W)}" height="${f(rh)}" fill="transparent" data-row="${i}" style="cursor:pointer"/>`;
      if (!o.nolab) g += `<text x="${f(lab)}" y="${f(y + sp * 0.2)}" text-anchor="end" font-size="${f(Math.max(11, sp * 0.62))}" font-weight="800" fill="#6B7280" pointer-events="none">term ${i}</text>`;
      const dot = (fill, stroke, hollow) => { g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${hollow ? "#fff" : fill}" stroke="${stroke}" stroke-width="${hollow ? 1.8 : 1}" ${hollow ? 'stroke-dasharray="2 2"' : ""} pointer-events="none"/>`; x += sp; };
      const box = (n0, col) => { g += `<rect x="${f(x - sp / 2 - 1)}" y="${f(y - sp * 0.55)}" width="${f(n0 * sp + 2)}" height="${f(sp * 1.1)}" rx="${f(sp * 0.4)}" fill="none" stroke="${col}" stroke-width="1.6" pointer-events="none"/>`; };
      if (view === "start") { box(a, "#2A7F8E"); for (let j = 0; j < a; j++) dot("#5FB7C6", "#2A7F8E"); x += sp * 0.7;
        for (let gI = 1; gI < i; gI++) { box(d, "#C26A12"); for (let j = 0; j < d; j++) dot(gI % 2 ? "#FFB870" : "#FFD3A6", "#C26A12"); x += sp * 0.7; } }
      else { if (c > 0) { box(c, "#2A7F8E"); for (let j = 0; j < c; j++) dot("#5FB7C6", "#2A7F8E"); x += sp * 0.7; }
        for (let gI = 1; gI <= i; gI++) { box(d, "#C26A12"); for (let j = 0; j < d; j++) { const miss = c < 0 && gI === 1 && j >= d + c; if (miss) dot("", "#E5484D", true); else dot(gI % 2 ? "#FFB870" : "#FFD3A6", "#C26A12"); } x += sp * 0.7; } }
      if (!o.nolab) g += `<text x="${f(W - 6)}" y="${f(y + sp * 0.22)}" text-anchor="end" font-size="${f(Math.max(12, sp * 0.7))}" font-weight="900" fill="#23264A" pointer-events="none">${o.hideTot && o.hideTot.includes(i) ? "?" : val}</text>`; }
    return g + "</svg>";
  },
});

// ---------- explorer: dot chain builder ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const K5 = 5;
  const STEPS = [
    { k: "count", t: "Count the dots", how: "The chain starts with 3 dots and adds a group of 4 each time. Tap term 4. How many dots does it have?", load: () => go(3, 4), ask: [["v", "Dots in term 4"]] },
    { k: "add", t: "What is added?", how: "Look at the orange groups. How many dots are added each time? That is the difference.", load: () => go(3, 4), ask: [["d", "Dots added each time"]] },
    { k: "far", t: "Term 10", how: "Only 5 terms fit. Term 10 has the first 3 dots and how many groups of 4? Type term 10.", load: () => go(3, 4), ask: [["v", "Dots in term 10"]] },
    { k: "regroup", t: "Another way", how: "Press 'groups of the difference'. Now every group is 4 dots. How many dots are missing from each term?", load: () => go(3, 4), ask: [["m", "Dots missing"]] },
    { k: "match", t: "Match a chain", how: "Drag the sliders to make the chain 5, 8, 11, 14, … Then write it as groups of 3: 3 × n + □.", load: () => go(2, 2), ask: [["c", "3 × n +"]] },
  ];
  host.innerHTML = `<div class="u6x"><div style="display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;margin-bottom:6px;font-weight:800">
      <label style="display:flex;gap:6px;align-items:center;color:#2A7F8E">first chain <input data-s="a" type="range" min="1" max="10" step="1" style="width:130px"> <span data-sv="a"></span></label>
      <label style="display:flex;gap:6px;align-items:center;color:#C26A12">group added <input data-s="d" type="range" min="1" max="8" step="1" style="width:130px"> <span data-sv="d"></span></label></div>
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><b>Group the dots:</b> <button type="button" data-v="start">first chain + groups</button> <button type="button" data-v="groups">groups of the difference</button></div>
      <div data-g style="background:#fff;border-radius:16px;padding:6px;user-select:none"></div>
      <div data-read style="margin-top:6px;font-size:16px;line-height:1.5"></div><div data-ask style="display:none;margin-top:6px;font-size:16px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), gEl = q("[data-g]"), sa = q('[data-s="a"]'), sd = q('[data-s="d"]');
  let a = 3, d = 4, view = "start", sel = null, step = 0, done = false, freeMode = false, fb = "";
  function go(na, nd) { a = na; d = nd; view = "start"; }
  const K = () => (freeMode ? "free" : STEPS[step].k), c = () => a - d;
  function draw() { const hide = !done && K() === "count" ? [4] : [];
    gEl.innerHTML = EXTRA_GRAPHS.dchain({ a, d, k: K5, view, tap: true, sel, hideTot: hide }, 300); const s = gEl.querySelector("svg"); if (s) { s.style.width = "100%"; s.style.height = "auto"; }
    sa.value = a; sd.value = d; q('[data-sv="a"]').textContent = a; q('[data-sv="d"]').textContent = d;
    host.querySelectorAll("[data-v]").forEach((b) => { const on = b.dataset.v === view; b.style.background = on ? "#23264A" : ""; b.style.color = on ? "#fff" : ""; b.style.borderColor = on ? "#23264A" : ""; }); }
  function read() { const k = K(), hideStart = !done && ["count", "add", "far"].includes(k), hideG = !done && ["regroup", "match"].includes(k) || ["count", "add", "far"].includes(k) && !freeMode;
    let s = `Terms: <b>${Array.from({ length: K5 }, (_, i) => (k === "count" && !done && i === 3 ? "?" : TA6(a, d, i + 1))).join(", ")}, …</b> · adds <b>${k === "count" || (!done && k === "add") ? "?" : d}</b> each time`;
    s += `<br>First chain + groups: <b>${hideStart ? "?" : `${a} + (n − 1) × ${d}`}</b>`;
    s += `<br>Groups of the difference: <b>${hideG ? "?" : GRA6(a, d)}</b>${c() < 0 && !hideG ? ` (${-c()} missing)` : c() > 0 && !hideG ? ` (${c()} extra)` : ""}`;
    if (sel && !(k === "count" && !done)) s += `<br><span style="color:#3E7BFA">Term ${sel}: ${hideStart ? "" : `${a} + ${sel - 1} × ${d} = ${TA6(a, d, sel)}`}${hideStart || hideG ? "" : " · "}${hideG ? "" : `${GRA6(a, d, sel)} = ${TA6(a, d, sel)}`}</span>`;
    q("[data-read]").innerHTML = s; }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Make your own chains and switch between the groupings. When are there dots missing, and when extra? Can you make a chain with no dots missing or extra?" : STEPS[step].how;
    const ask = q("[data-ask]"), want = !freeMode && !done && ready();
    if (want) { if (ask.dataset.k !== K()) { ask.dataset.k = K(); ask.style.display = ""; ask.innerHTML = STEPS[step].ask.map(([k, l]) => `${l} <input data-a="${k}" type="number" style="width:4.5em">`).join(" ") + ` <button type="button" data-b="chk">Check</button>`;
      ask.querySelector('[data-b="chk"]').onclick = chk; ask.querySelectorAll("input").forEach((i) => (i.onkeydown = (e) => { if (e.key === "Enter") chk(); })); } }
    else { ask.style.display = "none"; ask.dataset.k = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  const at34 = () => a === 3 && d === 4;
  function ready() { const k = K(); if (k === "count") return at34() && sel === 4; if (k === "add" || k === "far") return at34(); if (k === "regroup") return at34() && view === "groups"; if (k === "match") return a === 5 && d === 3; return false; }
  function check() { if (done || freeMode) return; const k = K();
    if (k === "match") { fb = a === 5 && d === 3 ? (view === "groups" ? "Each term is groups of 3 and some extra dots. How many extra?" : "That's 5, 8, 11, 14. Switch to groups of the difference to see the extra dots.") : `Your chain is ${TA6(a, d, 1)}, ${TA6(a, d, 2)}, ${TA6(a, d, 3)}: ${a !== 5 ? "the first chain needs 5 dots" : "the groups need 3 dots"}.`; return; }
    if (!at34()) { fb = "Set the sliders back to 3 and 4."; return; }
    fb = k === "count" ? (sel === 4 ? "Count the dots in term 4, or count the groups." : "Tap term 4.") : k === "add" ? "Count the dots in one orange group." : k === "far" ? "Term 10: the first 3 dots and 9 groups of 4." : view !== "groups" ? "Press 'groups of the difference'." : "Look for the hollow dots."; }
  function chk() { const v = (n) => parseFloat((q(`[data-a="${n}"]`) || {}).value), k = K();
    if (k === "count") { if (v("v") === 15) { done = true; fb = "✓ <b>15</b>: 3 dots and 3 groups of 4."; } else fb = v("v") === 19 ? "That's 4 groups added. Term 4 has 3 groups after the first chain." : "3 dots, then the orange groups."; }
    if (k === "add") { if (v("d") === 4) { done = true; fb = "✓ <b>4</b> each time: the difference. 3, 7, 11, 15, 19."; } else fb = "Count one orange group."; }
    if (k === "far") { if (v("v") === 39) { done = true; fb = "✓ <b>3 + 9 × 4 = 39</b>: term n has n − 1 groups, so the tracking calculation is 3 + (n − 1) × 4."; } else fb = v("v") === 43 ? "10 groups is one too many: term 1 has none." : "3 + 9 × 4."; }
    if (k === "regroup") { if (v("m") === 1) { done = true; fb = "✓ Term n is n groups of 4 with <b>1 missing</b>: <b>4 × n − 1</b>. Term 10: 40 − 1 = 39, the same as before."; } else fb = "Count the hollow dots."; }
    if (k === "match") { if (v("c") === 2) { done = true; view = "groups"; fb = "✓ 5 = 3 + 2: term n is n groups of 3 plus <b>2 extra</b>: <b>3 × n + 2</b>. And 5 + (n − 1) × 3 gives the same terms."; } else fb = v("c") === 5 ? "One group of 3 is already in the 5: only 2 extra." : "5 dots is one group of 3 and some more."; }
    render(); }
  function render() { draw(); read(); panel(); }
  [sa, sd].forEach((el) => el.addEventListener("input", () => { if (el === sa) a = +sa.value; else d = +sd.value; check(); render(); }));
  host.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => { view = b.dataset.v; check(); render(); }));
  gEl.addEventListener("pointerdown", (e) => { const t = e.target.dataset || {}; if (t.row == null) return; sel = +t.row; check(); render(); });
  const load = () => { STEPS[step].load(); sel = null; done = false; fb = ""; check(); };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; fb = ""; sel = null; } else load(); }
    if (k === "free") { freeMode = true; fb = ""; sel = null; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  "tracking calculation": (t) => { const k = 1 + (Math.floor(t / 1) % 4); return { spec: DCA6(3, 4, k), cap: `term ${k}: 3 + ${k - 1} × 4 = ${TA6(3, 4, k)}` }; },
  term: (t) => { const k = 1 + (Math.floor(t / 0.8) % 4); return { spec: DCA6(2, 3, k), cap: `${k} term${k > 1 ? "s" : ""}: ${Array.from({ length: k }, (_, i) => TA6(2, 3, i + 1)).join(", ")}` }; },
  "constant difference": (t) => { const k = 2 + (Math.floor(t / 0.9) % 3); return { spec: DCA6(3, 4, k), cap: `term ${k}: one more group of 4 than term ${k - 1}` }; },
  "position-to-term rule": (t) => { const ph = Math.floor(t / 1.6) % 2; return { spec: DCA6(3, 4, 3, ph ? "groups" : "start"), cap: ph ? "n groups of 4, 1 missing: 4n − 1" : "3 + (n − 1) × 4" }; },
  generalise: (t) => { const k = Math.floor(t / 1.1) % 4; return { spec: DCA6(3, 4, Math.min(k + 1, 3)), cap: k < 3 ? `term ${k + 1}: 3 + ${k} × 4` : "term n: 3 + (n − 1) × 4" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  chain: (t) => { const k = 1 + (Math.floor(t / 1.1) % 4); return { spec: DCA6(3, 4, k), step: `term ${k}`, cap: `3 + ${k - 1} × 4 = ${TA6(3, 4, k)}` }; },
  groups: (t) => { const ph = Math.floor(t / 1.8) % 2; return { spec: DCA6(3, 4, 3, ph ? "groups" : "start"), step: ph ? "groups of 4" : "start + groups", cap: ph ? "4 × n − 1" : "3 + (n − 1) × 4" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDA6(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label) => ({ t: "num", v, label }), YN = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label });
    const L3 = (a, d) => `${a}, ${a + d}, ${a + 2 * d}, …`, nm = () => pick(["Lily", "Raj", "Mo", "Amy", "Noah"]);
    const G = {
      "0-green-0": () => { const a = int(1, 6), d = int(2, 4), k = pick([3, 4]); return { q: `Use the dot chain. How many dots are in term ${k}?`, a: `${TA6(a, d, k)}`, parts: [N(TA6(a, d, k), `Dots in term ${k}`)], graph: DCA6(a, d, 4, "start", { hideTot: [k] }) }; },
      "0-green-1": () => { const a = int(1, 6), d = int(2, 5); return { q: "Use the dot chain. How many dots are added each time?", a: `${d}`, parts: [N(d, "Dots added")], graph: DCA6(a, d, 3) }; },
      "0-green-2": () => { const a = int(1, 6), d = int(2, 5), k = int(12, 30); return { q: `Use the dot chain. Write a tracking calculation for term ${k}, and work it out.`, a: `${a} + ${k - 1} × ${d} = ${TA6(a, d, k)}`, parts: [N(TA6(a, d, k), `Term ${k}`)], graph: DCA6(a, d, 3) }; },
      "0-yellow-0": () => { const a = int(2, 12), d = int(2, 9), k = int(8, 25); return { q: `A dot chain starts with ${a} dots and adds ${d} dots each time. How many dots are in term ${k}?`, a: `${a} + ${k - 1} × ${d} = ${TA6(a, d, k)}`, parts: [N(TA6(a, d, k), `Term ${k}`)] }; },
      "0-yellow-1": () => { const a = int(2, 15), d = int(2, 9); if (a === d) return null; return { q: `A dot chain has ${L3(a, d)} dots. Complete its tracking calculation: □ + (n − 1) × □.`, a: `${a} + (n − 1) × ${d}`, parts: [N(a, "□"), N(d, "(n − 1) × □")] }; },
      "0-yellow-2": () => { const a = int(2, 12), d = int(3, 9), k = int(8, 30), X = TA6(a, d, k); return { q: `A dot chain starts with ${a} dots and adds ${d} each time. Which term has ${X} dots?`, a: `${X - a} ÷ ${d} = ${k - 1} groups: term ${k}`, parts: [N(k, "Term")] }; },
      "0-red-0": () => { const a = int(2, 15), d = int(3, 9), p = int(2, 4), r = p + int(2, 4); return { q: `Term ${p} of a dot chain has ${TA6(a, d, p)} dots and term ${r} has ${TA6(a, d, r)}. How many dots does term 1 have?`, a: `${a} (it adds ${d})`, parts: [N(a, "Term 1")] }; },
      "0-red-1": () => { const who = nm(), a = int(2, 8), d = int(4, 9), M = int(60, 150), k = Math.floor((M - a) / d) + 1, used = TA6(a, d, k); return { q: `${who} has ${M} dots and builds a chain that starts with ${a} dots and adds ${d} each time. What is the biggest term ${who} can make, and how many dots are left?`, a: `Term ${k} (${used} dots), ${M - used} left`, parts: [N(k, "Term"), N(M - used, "Left over")] }; },
      "0-red-2": () => { const d1 = int(1, 4), d2 = d1 + int(2, 4), k = int(3, 9), a2 = int(1, 6), a1 = a2 + (d2 - d1) * k; return { q: `Chain A starts with ${a1} dots and adds ${d1}. Chain B starts with ${a2} dots and adds ${d2}. In which term do they have the same number of dots?`, a: `Term ${k + 1} (${a1 + k * d1} dots)`, parts: [N(k + 1, "Term")] }; },
      "1-green-0": () => { const d = int(2, 4), a = d + pick([-1, 1, 2]), k = pick([3, 4]); if (a < 1) return null; return { q: `Use the diagram. Each term is made of groups of ${d}. How many groups are in term ${k}?`, a: `${k}`, parts: [N(k, "Groups")], graph: DCA6(a, d, 4, "groups") }; },
      "1-green-1": () => { const d = int(2, 5), cc = pick([-2, -1, 1, 2, 3]), a = d + cc; if (a < 1 || -cc >= d) return null; return { q: `Use the diagram. How many ${cc > 0 ? "extra" : "missing"} dots are there in every term?`, a: `${Math.abs(cc)}`, parts: [N(Math.abs(cc), cc > 0 ? "Extra dots" : "Missing dots")], graph: DCA6(a, d, 4, "groups") }; },
      "1-green-2": () => { const d = int(2, 5), cc = pick([-1, 1, 2]), a = d + cc, k = int(20, 40); if (a < 1) return null; return { q: `Use the diagram. Use ${GRA6(a, d)} to find term ${k}.`, a: `${GRA6(a, d, k)} = ${TA6(a, d, k)}`, parts: [N(TA6(a, d, k), `Term ${k}`)], graph: DCA6(a, d, 3, "groups") }; },
      "1-yellow-0": () => { const d = int(3, 9), cc = int(1, 9), a = d + cc; return { q: `A chain has ${L3(a, d)} dots. Write term n as groups of ${d}: ${d} × n + □.`, a: GRA6(a, d), parts: [N(cc, `${d} × n +`)] }; },
      "1-yellow-1": () => { const d = int(3, 9), cc = int(1, d - 1), a = d - cc; return { q: `A chain has ${L3(a, d)} dots. Write term n as groups of ${d}: ${d} × n − □.`, a: GRA6(a, d), parts: [N(cc, `${d} × n −`)] }; },
      "1-yellow-2": () => { const d = int(2, 8), a = int(1, 15), k = int(20, 60), ok = R() < 0.65, c = a - d, w = ok ? c : c + pick([d, -d, 1, -1]); const B = `${d} × n${w > 0 ? ` + ${w}` : w < 0 ? ` − ${-w}` : ""}`;
        return { q: `Use ${a} + (n − 1) × ${d} to find term ${k}. Does ${B} give the same term?`, a: `${TA6(a, d, k)}; ${ok ? "yes" : `no: ${d * k + w}`}`, parts: [N(TA6(a, d, k), `Term ${k}`), YN(ok, "The same?")] }; },
      "1-red-0": () => { const A = nm(), B = pick(["Raj", "Ella", "Kai"].filter((x) => x !== A)), d = int(2, 9), a = int(d + 1, d + 12), ok = R() < 0.5, w = ok ? a - d : a; return { q: `${A} writes ${a} + (n − 1) × ${d} for a chain. ${B} writes ${d}n + ${w}. Do they describe the same chain?`, a: ok ? `Yes: both give ${a}, ${a + d}, …` : `No: ${B}'s starts at ${d + w}`, parts: [YN(ok, "The same chain?")] }; },
      "1-red-1": () => { const d = int(3, 9), cc = int(-d + 1, 9), L0 = pick([100, 150, 200, 250]), k = Math.floor((L0 - cc) / d) + 1; if (cc === 0) return null; return { q: `Which is the first term of the chain ${GRA6(d + cc, d).replace(" × n", "n")} with more than ${L0} dots? Give the term number and the dots.`, a: `Term ${k}: ${d * k + cc}`, parts: [N(k, "Term"), N(d * k + cc, "Dots")] }; },
      "1-red-2": () => { const d = int(3, 9), cc = int(1, d - 1), m = int(8, 20), X = d * m - cc; return { q: `Term ${m} of a chain has ${X} dots, and it adds ${d} dots each time. Write its rule: ${d}n − □.`, a: `${d}n − ${cc}`, parts: [N(cc, `${d}n −`)] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["0-yellow-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Count the first chain, then the groups.", look: [/term/] }, "0-green-1": { how: 0, t: "Count one orange group.", look: [/added/] }, "0-green-2": { how: 1, t: "The term number minus 1 groups.", look: [/term/] },
    "0-yellow-0": { how: 1, t: "First chain + (term − 1) groups.", look: [/term/] }, "0-yellow-1": { how: 2, t: "The first chain, then the group size.", look: [/tracking/] }, "0-yellow-2": { how: 1, t: "Take off the first chain, divide by the group size, add 1.", look: [/Which term/] },
    "0-red-0": { how: 1, t: "Find the group size from the two terms first.", look: [/term/] }, "0-red-1": { how: 1, t: "How many groups fit after the first chain?", look: [/biggest/] }, "0-red-2": { how: 1, t: "How much does B catch up each term?", look: [/same/] },
    "1-green-0": { how: 0, t: "Term n has n groups.", look: [/groups/] }, "1-green-1": { how: 0, t: "Look for the hollow or the extra dots.", look: [/dots/] }, "1-green-2": { how: 2, t: "Put the term number in for n.", look: [/Use/] },
    "1-yellow-0": { how: 0, t: "How much more than one group is the first term?", look: [/groups/] }, "1-yellow-1": { how: 0, t: "How much less than one group is the first term?", look: [/groups/] }, "1-yellow-2": { how: 1, t: "Work out both for the same term.", look: [/same/] },
    "1-red-0": { how: 1, t: "Try term 1 in both.", look: [/writes/] }, "1-red-1": { how: 2, t: "Undo the rule with the limit, then the next whole term.", look: [/more than/] }, "1-red-2": { how: 0, t: "Groups of the difference: how far below the multiple is the term?", look: [/rule/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Dot chains", intro: "A new question every time. Pick your level.",
  note: "Easy: dots in a term. Medium: which term? Hard: term 100.",
  make(level) {
    const R = SEEDA6(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), a = int(2, 15), d = int(2, 9);
    if (level === "easy") { const k = int(8, 30); return { q: `A dot chain starts with ${a} dots and adds ${d} each time. How many dots are in term ${k}?`, ans: TA6(a, d, k), work: `${a} + ${k - 1} × ${d} = ${TA6(a, d, k)}.` }; }
    if (level === "medium") { const k = int(10, 50), X = TA6(a, d, k); return { q: `A dot chain starts with ${a} dots and adds ${d} each time. Which term has ${X} dots?`, ans: k, work: `${X} − ${a} = ${X - a} = ${k - 1} groups of ${d}: term ${k}.` }; }
    return { q: `A chain has ${a}, ${a + d}, ${a + 2 * d}, … dots. How many dots are in term 100?`, ans: TA6(a, d, 100), work: `As groups of ${d}: ${GRA6(a, d, 100)} = ${TA6(a, d, 100)}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1 uses this diagram.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }] };

// ---------- Build it up: groups of the difference ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDA6(Math.floor(Math.random() * 1e9)); const d = 3 + Math.floor(R() * 6), cc = [-2, -1, 1, 2, 3][Math.floor(R() * 5)]; return { d, a: d + cc, cc }; };
  const s1 = (M) => ({ kind: "num", ans: M.d, label: "Dots in each group", why: () => `the difference, ${M.a + M.d} − ${M.a}`, hint: "how many are added each time" });
  const s2 = (M) => ({ kind: "num", ans: M.cc, label: "Extra dots (negative if missing)", why: () => `${M.a} − ${M.d}`, hint: "compare the first term with one group" });
  const s3 = (M) => ({ kind: "num", ans: M.d * 100 + M.cc, label: "Term 100", why: () => GRA6(M.a, M.d, 100), hint: "100 groups, then adjust" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `A chain has ${M.a}, ${M.a + M.d}, ${M.a + 2 * M.d}, … dots. How many dots are in term 100?`, spec: DCA6(M.a, M.d, 3, "groups"), steps: steps(M) }; } });
  return { 1: { title: "groups of the difference", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Group size", "New: the difference is the group size.", (M) => [s1(M)]), card("Extra or missing", "New: compare term 1 with one group.", (M) => [s1(M), s2(M)]), card("Term 100", "New: 100 groups, then adjust.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
