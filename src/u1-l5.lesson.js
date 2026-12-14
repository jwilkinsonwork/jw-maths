// U1-L5 Number grid sequences (descending): lesson-specific interactive code
const SEEDA5 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SQA5 = (terms, o = {}) => ({ seq: { terms, diff: true, ...o } });
const NGA5 = (cols, o = {}) => ({ ngrid: { cols, rows: 5, start: 1, hl: [], ...o } });
const ANA5 = (n) => (/^(8|11|18)$/.test(String(n)) ? "An" : "A");
const ORDA5 = (n) => n + ([11, 12, 13].includes(n % 100) ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
const MNA5 = (v) => (v < 0 ? "−" + -v : String(v));
const LSA5 = (s) => s.map(MNA5).join(", ");
const RLA5 = (z, d) => (d > 0 ? `${z} − ${d === 1 ? "" : d}n` : `${-d === 1 ? "" : -d}n${z > 0 ? ` + ${z}` : z < 0 ? ` − ${-z}` : ""}`); // z − d n (d > 0 means it goes down)
const DSA5 = (z, d, k = 4) => Array.from({ length: k }, (_, i) => z - d * (i + 1));

// ---------- explorer: upside-down grid ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const MAXC = 10, ROWS = 5, S = 44, GX = 30, GY = 52, W = GX + MAXC * S + 20, H = GY + ROWS * S + 14;
  const STEPS = [
    { k: "up", t: "Read upwards", how: "Tap 28 at the bottom of column 4, then press ↑ up. What is the difference now?", c: 6, ask: [["d", "Difference"]] },
    { k: "past", t: "Past the top", how: "The column runs out at 4. Keep the sequence going: what comes next?", c: 6, ask: [["v", "Next term after 4"]] },
    { k: "zero", t: "The zero term", how: "The zero term is one step before 28. Going back means going up the other way. Type it.", c: 6, ask: [["z", "Zero term"]] },
    { k: "use", t: "Use the rule", how: "The rule is 34 − 6n. Type the 20th term.", c: 6, ask: [["v", "20th term"]] },
    { k: "mult", t: "Multiply it", how: "Press × 2 to double every term. What happens to the difference and the zero term?", c: 6, ask: [["d", "New difference"], ["z", "New zero term"]] },
  ];
  host.innerHTML = `<div class="u6x"><div class="u6x-top" style="flex-wrap:wrap;gap:8px;align-items:center" data-ctl></div>
    <div style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><svg data-g viewBox="0 0 ${W} ${H}" style="width:100%;flex:none;aspect-ratio:${W}/${H};height:auto;background:#fff;border-radius:16px;user-select:none;touch-action:none" role="img" aria-label="Number grid: drag the handle to change the columns; tap a number to start a sequence down or up its column"></svg>
      <div data-read style="margin-top:6px;font-size:16px;line-height:1.5"></div><div data-ask style="display:none;margin-top:6px;font-size:16px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:2px"></div><div data-how style="font-size:15px;margin-bottom:6px"></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Start the guide again</button></div></div></div></div>`;
  const q = (s) => host.querySelector(s), svg = q("[data-g]");
  let cols = 6, start = null, dir = 1, mult = 1, step = 0, done = false, freeMode = false, fb = "", hd = null;
  const K = () => (freeMode ? "free" : STEPS[step].k), cell = (v) => [Math.floor((v - 1) / cols), (v - 1) % cols];
  const terms = (k = 6) => (start == null ? [] : Array.from({ length: k }, (_, i) => (start + dir * cols * i) * mult));
  const D = () => dir * cols * mult, Z = () => (start == null ? null : (start - dir * cols) * mult);
  const ruleTxt = () => RLA5(Z(), -D());
  function ctl() { const b = (a, l, on) => `<button type="button" data-${a} style="${on ? "background:#23264A;color:#fff;border-color:#23264A" : ""}">${l}</button>`;
    q("[data-ctl]").innerHTML = `<b>Read the column:</b> ${b('dir="1"', "↓ down", dir === 1)} ${b('dir="-1"', "↑ up", dir === -1)} <span style="margin-left:10px"><b>Multiply every term:</b></span> ${[1, 2, 3].map((m) => b(`m="${m}"`, "× " + m, mult === m)).join(" ")}`;
    host.querySelectorAll("[data-dir]").forEach((x) => (x.onclick = () => { dir = +x.dataset.dir; check(); render(); }));
    host.querySelectorAll("[data-m]").forEach((x) => (x.onclick = () => { mult = +x.dataset.m; check(); render(); })); }
  function draw() { let g = `<text x="${GX}" y="18" font-size="13" font-weight="800" fill="#6B7280">columns: drag the handle →</text>`;
    for (let n = 1; n <= MAXC; n++) g += `<rect x="${GX + (n - 1) * S}" y="24" width="${S}" height="18" fill="${n <= cols ? "#FFE2C2" : "#F3F5F9"}" stroke="#fff" data-n="${n}" style="cursor:ew-resize"/>`;
    g += `<rect x="${GX + cols * S - 7}" y="18" width="14" height="30" rx="7" fill="#F28C28" stroke="#23264A" stroke-width="2" pointer-events="none"/>`;
    const on = new Set(), base = start == null ? null : start; if (base != null) for (let i = 0; i < ROWS; i++) { const v = base + dir * cols * i; if (v >= 1 && v <= cols * ROWS) on.add(v); }
    for (let r = 0; r < ROWS; r++) for (let k = 0; k < cols; k++) { const v = r * cols + k + 1, x = GX + k * S, y = GY + r * S, hit = on.has(v);
      g += `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${hit ? (dir < 0 ? "#FBD5D5" : "#FCE7B2") : "#fff"}" stroke="#9AA3B5" stroke-width="1.3" data-v="${v}" style="cursor:pointer"/>`;
      g += `<text x="${x + S / 2}" y="${y + S / 2 + 6}" text-anchor="middle" font-size="17" font-weight="${hit ? 900 : 600}" fill="#23264A" pointer-events="none">${v}</text>`;
      if (v === start) g += `<circle cx="${x + S / 2}" cy="${y + S / 2}" r="${S * 0.42}" fill="none" stroke="#23264A" stroke-width="3" pointer-events="none"/>`; }
    if (start != null) { const [r0, k0] = cell(start), x = GX + k0 * S + S - 5; for (let i = 0; i < ROWS - 1; i++) { const r1 = r0 + dir * i, r2 = r1 + dir; if (r2 < 0 || r2 >= ROWS) break; const y1 = GY + r1 * S + S / 2, y2 = GY + r2 * S + S / 2;
      g += `<path d="M${x} ${y1 + 8 * dir} Q${x - 10} ${(y1 + y2) / 2} ${x} ${y2 - 8 * dir}" fill="none" stroke="${dir < 0 ? "#E5484D" : "#3E7BFA"}" stroke-width="2.2" pointer-events="none"/><path d="M${x} ${y2 - 8 * dir} l-5 ${-5 * dir} l6 -1 z" fill="${dir < 0 ? "#E5484D" : "#3E7BFA"}" pointer-events="none"/>`; } }
    svg.innerHTML = g; }
  function read() { const el = q("[data-read]"), k = K(); if (start == null) { el.innerHTML = `${cols} columns. Tap a number to start a sequence.`; return; }
    const T = terms(6), hideD = !done && k === "up", hidePast = k === "up" || (!done && k === "past"), hideZ = k === "up" || k === "past" || (!done && (k === "zero" || k === "mult")), hideMul = !done && k === "mult" && mult !== 1;
    const shown = T.map((v, i) => (hidePast && i >= 5 ? "?" : MNA5(v)));
    let s = `Sequence${mult > 1 ? ` (× ${mult})` : ""}: <b>${hidePast ? shown.slice(0, 6).join(", ") : shown.join(", ")}, …</b>`;
    s += ` · difference <b>${hideD || hideMul ? "?" : (D() > 0 ? "+" : "") + MNA5(D())}</b> ${D() < 0 && !hideD && !hideMul ? "(descending)" : ""}`;
    s += `<br>Zero term (one step before the 1st): <b>${hideZ ? "?" : MNA5(Z())}</b> · rule: <b>${hideZ || hideD ? "?" : ruleTxt()}</b>`;
    if (k === "free" || (k === "use" && done)) s += `<br><span style="color:#3E7BFA">20th term: ${MNA5(Z())} ${D() < 0 ? "−" : "+"} ${Math.abs(D())} × 20 = ${MNA5(Z() + D() * 20)}</span>`;
    el.innerHTML = s; }
  function panel() {
    q("[data-dots]").innerHTML = STEPS.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!freeMode && i === step ? "background:#23264A;color:#fff" : i < step || freeMode ? "background:#D6F5EC;color:#0F6E5C" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") +
      `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${freeMode ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = freeMode ? "Free play" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].t}`;
    q("[data-how]").textContent = freeMode ? "Make your own descending sequences. Which column, read upwards, has the rule 42 − 8n? What does × 3 do to the rule?" : STEPS[step].how;
    const ask = q("[data-ask]"), want = !freeMode && !done && ready();
    if (want) { if (ask.dataset.k !== K()) { ask.dataset.k = K(); ask.style.display = ""; ask.innerHTML = STEPS[step].ask.map(([k, l]) => `${l} <input data-a="${k}" type="text" inputmode="numeric" style="width:4.5em">`).join(" ") + ` <button type="button" data-b="chk">Check</button>`;
      ask.querySelector('[data-b="chk"]').onclick = chk; ask.querySelectorAll("input").forEach((i) => (i.onkeydown = (e) => { if (e.key === "Enter") chk(); })); } }
    else { ask.style.display = "none"; ask.dataset.k = ""; }
    q("[data-fb]").innerHTML = fb; q('[data-b="next"]').style.display = freeMode ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = freeMode ? "none" : ""; q('[data-b="guide"]').style.display = freeMode ? "" : "none"; }
  const at28up = () => cols === 6 && start === 28 && dir === -1;
  function ready() { const k = K(); if (k === "mult") return at28up() && mult === 2; return at28up() && mult === 1; }
  function check() { if (done || freeMode) return; const k = K();
    if (cols !== 6) { fb = "Drag the handle back to 6 columns."; return; }
    if (start !== 28) { fb = "Tap 28: the bottom of column 4."; return; }
    if (dir !== -1) { fb = "Press ↑ up to read the column upwards."; return; }
    fb = k === "mult" ? (mult === 2 ? "Compare the new terms with the old ones." : "Press × 2.") : mult !== 1 ? "Press × 1 to go back to the plain column." : k === "up" ? "Each step up takes away the number of columns." : k === "past" ? "4 − 6 = ?" : k === "zero" ? "Step back from 28: the column goes down by 6, so going back adds 6." : "34 − 6 × 20."; }
  const num = (n) => parseFloat(String((q(`[data-a="${n}"]`) || {}).value || "").replace(/[−–]/g, "-"));
  function chk() { const k = K();
    if (k === "up") { if (num("d") === -6) { done = true; fb = "✓ <b>−6</b>: 28, 22, 16, 10, 4 goes down by 6 each time. Still linear, just descending."; } else fb = num("d") === 6 ? "It goes down by 6, so the difference is negative: −6." : "Subtract: 22 − 28."; }
    if (k === "past") { if (num("v") === -2) { done = true; fb = "✓ 4 − 6 = <b>−2</b>. Descending sequences carry on below zero: −2, −8, −14, …"; } else fb = num("v") === 2 ? "4 − 6 goes below zero: it's −2, not 2." : "Take 6 away from 4."; }
    if (k === "zero") { if (num("z") === 34) { done = true; fb = "✓ One step before 28 is <b>34</b>, so the rule is <b>34 − 6n</b>. Check: 34 − 6 × 1 = 28."; } else fb = num("z") === 22 ? "22 is the 2nd term. Go the other way: 28 + 6." : "Going back one step means adding the 6 back."; }
    if (k === "use") { if (num("v") === -86) { done = true; fb = "✓ 34 − 120 = <b>−86</b>. Rules for descending sequences can give negative terms."; } else fb = num("v") === 86 ? "34 − 120 is negative: −86." : "6 × 20 = 120, then 34 − 120."; }
    if (k === "mult") { if (num("d") === -12 && num("z") === 68) { done = true; fb = "✓ Doubling every term doubles the difference (<b>−12</b>) and the zero term (<b>68</b>): the rule becomes <b>68 − 12n</b>."; } else fb = num("d") === -6 ? "The terms are 56, 44, 32: what is the difference now?" : num("z") === 34 ? "The zero term doubles too: 34 × 2." : "Look at 56, 44, 32: difference, then one step before 56."; }
    render(); }
  function render() { ctl(); draw(); read(); panel(); }
  const pt = (e) => { const R = svg.getBoundingClientRect(); return [((e.clientX - R.left) / R.width) * W, ((e.clientY - R.top) / R.height) * H]; };
  const setCols = (e) => { const [x] = pt(e), n = Math.max(3, Math.min(MAXC, Math.ceil((x - GX) / S))); if (n !== cols) { cols = n; if (start != null && start > cols * ROWS) start = null; check(); render(); } };
  svg.addEventListener("pointerdown", (e) => { const t = e.target.dataset || {}, [, y] = pt(e);
    if (t.v != null) { start = +t.v; check(); render(); return; }
    if (y < GY - 2) { hd = true; svg.setPointerCapture && svg.setPointerCapture(e.pointerId); setCols(e); } });
  svg.addEventListener("pointermove", (e) => hd && setCols(e));
  ["pointerup", "pointercancel"].forEach((ev) => svg.addEventListener(ev, () => (hd = null)));
  const load = () => { const k = STEPS[step].k; cols = 6; mult = 1; done = false; fb = ""; if (k === "up") { start = null; dir = 1; } else { start = 28; dir = -1; } check(); };
  host.querySelectorAll('[data-b="next"],[data-b="free"],[data-b="guide"]').forEach((b) => (b.onclick = () => { const k = b.dataset.b;
    if (k === "next" && done) { step++; if (step >= STEPS.length) { freeMode = true; fb = ""; } else load(); }
    if (k === "free") { freeMode = true; fb = ""; }
    if (k === "guide") { freeMode = false; step = 0; load(); }
    render(); }));
  load(); render();
}

// ---------- key words (animated) ----------
const KWVIZ = {
  descending: (t) => { const n = 1 + (Math.floor(t / 0.7) % 5), T = [28, 22, 16, 10, 4].slice(0, n); return { spec: SQA5(T.concat(n < 5 ? ["…"] : [])), cap: "going down: −6 each time" }; },
  "constant difference": (t) => { const k = Math.floor(t / 0.9) % 3, s = [20, 17, 14, 11]; return { spec: SQA5(s, { hl: k + 1 }), cap: `${s[k + 1]} − ${s[k]} = −3 every time` }; },
  "linear sequence": (t) => { const ph = Math.floor(t / 1.2) % 2; return { spec: SQA5(ph ? [20, 17, 14, 11] : [5, 8, 11, 14]), cap: ph ? "−3 each time: linear (descending)" : "+3 each time: linear (ascending)" }; },
  "position-to-term rule": (t) => { const k = Math.floor(t / 1) % 4; return { spec: SQA5([40, 37, 34, 31], { pos: true, diff: false, hl: k }), cap: `43 − 3 × ${k + 1} = ${40 - 3 * k}` }; },
  term: (t) => { const k = Math.floor(t / 0.8) % 5, T = [14, 10, 6, 2, -2]; return { spec: SQA5(T, { diff: false, hl: k }), cap: `term ${k + 1}: ${MNA5(T[k])}` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  up: (t) => { const k = Math.floor(t / 1) % 5, v = 28 - 6 * k; return { spec: NGA5(6, { hl: [3], ring: [v], arrows: true, up: true }), step: `term ${k + 1}`, cap: k ? `${v + 6} − 6 = ${v}` : "start at 28, go up" }; },
  neg: (t) => { const k = Math.floor(t / 1.1) % 4; return { spec: SQA5([40, 37, 34, 31], { pos: true, hl: k }), step: `n = ${k + 1}`, cap: `43 − 3 × ${k + 1} = ${40 - 3 * k}` }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDA5(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    const N = (v, label) => ({ t: "num", v, label }), YN = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label });
    const AR = (a, d, k) => Array.from({ length: k }, (_, i) => a - d * i), L4 = (s) => LSA5(s) + ", …";
    const gcol = () => { const c = int(4, 8), k = int(1, c), rows = 5, s = Array.from({ length: rows }, (_, r) => k + (rows - 1 - r) * c); return { c, k, s, g: NGA5(c, { hl: [k - 1], arrows: true, up: true }) }; };
    const G = {
      "0-green-0": () => { const { s, g } = gcol(); return { q: `Use the diagram. Read the shaded column upwards, starting at ${s[0]}. Write the first three terms.`, a: LSA5(s.slice(0, 3)), parts: [N(s[0], "1st"), N(s[1], "2nd"), N(s[2], "3rd")], graph: g }; },
      "0-green-1": () => { const { c, s, g } = gcol(); return { q: `Use the diagram. Read the shaded column upwards from ${s[0]}. How much does the sequence go down by each time?`, a: `${c}`, parts: [N(c, "Goes down by")], graph: g }; },
      "0-green-2": () => { const { c, k, s, g } = gcol(); return { q: `Use the diagram. Read the shaded column upwards from ${s[0]} and keep going past the top. What are the next two terms after ${k}?`, a: LSA5([k - c, k - 2 * c]), parts: [N(k - c, "Next"), N(k - 2 * c, "Then")], graph: g }; },
      "0-yellow-0": () => { const d = int(2, 9), a = int(d + 1, 6 * d), s = AR(a, d, 7); return { q: `Write the next three terms of ${L4(s.slice(0, 4))}`, a: LSA5(s.slice(4)), parts: [N(s[4], "5th"), N(s[5], "6th"), N(s[6], "7th")] }; },
      "0-yellow-1": () => { const yes = R() < 0.35, a = int(40, 90); let s, nx; if (yes) { const d = int(3, 9); s = AR(a, d, 5); nx = s[4]; } else { const d = int(5, 9), g = int(1, 2); s = [a]; for (let i = 0; i < 4; i++) s.push(s[i] - (d - i * g)); nx = s[4]; }
        return { q: `Is ${L4(s.slice(0, 4))} linear? If the pattern of differences carries on, what is the next term?`, a: `${yes ? "Yes" : "No"}; ${MNA5(nx)}`, parts: [YN(yes, "Linear?"), N(nx, "Next term")] }; },
      "0-yellow-2": () => { const d = int(3, 12), a = int(3 * d + 2, 3 * d + 60); return { q: `Fill in the gaps in the linear sequence ${a}, □, □, ${a - 3 * d}.`, a: `${a - d}, ${a - 2 * d}`, parts: [N(a - d, "2nd"), N(a - 2 * d, "3rd")] }; },
      "0-red-0": () => { const c = int(5, 9), rows = int(5, 7), k = int(1, c), X = k + (rows - 1) * c; return { q: `${ANA5(c)} ${c}-column grid starts at 1 and has ${rows} rows. Read the column that starts at ${X} upwards. What is its 2nd term, and the last term in the grid?`, a: `${X - c}; ${k}`, parts: [N(X - c, "2nd term"), N(k, "Last term in the grid")] }; },
      "0-red-1": () => { const d = int(3, 12), a = int(4 * d + 1, 4 * d + 60); return { q: `A descending linear sequence has 1st term ${a} and 5th term ${a - 4 * d}. What is its 3rd term?`, a: `${a - 2 * d} (difference −${d})`, parts: [N(a - 2 * d, "3rd term")] }; },
      "0-red-2": () => { const d = int(3, 9), a = int(30, 100), n = Math.floor((a - 1) / d) + 1; return { q: `How many positive terms does ${L4(AR(a, d, 4))} have?`, a: `${n} (the last is ${a - (n - 1) * d})`, parts: [N(n, "Positive terms")] }; },
      "1-green-0": () => { const d = int(2, 8), z = int(4 * d + 2, 60); return { q: "Use the diagram. How much does the sequence go down by each time? The rule has − □n.", a: `${d}`, parts: [N(d, "Goes down by")], graph: SQA5(DSA5(z, d), { pos: true }) }; },
      "1-green-1": () => { const d = int(2, 8), z = int(4 * d + 2, 60); return { q: "Use the diagram. What is the zero term, the term before the 1st?", a: `${z}`, parts: [N(z, "Zero term")], graph: SQA5(DSA5(z, d), { pos: true }) }; },
      "1-green-2": () => { const d = int(2, 8), z = int(4 * d + 2, 60), k = int(8, 20); return { q: `Use the diagram. The rule is ${RLA5(z, d)}. Find the ${ORDA5(k)} term.`, a: `${z} − ${d * k} = ${MNA5(z - d * k)}`, parts: [N(z - d * k, `${ORDA5(k)} term`)], graph: SQA5(DSA5(z, d), { pos: true }) }; },
      "1-yellow-0": () => { const d = int(2, 12), z = int(4 * d + 1, 4 * d + 60); return { q: `Find the rule for ${L4(DSA5(z, d))}: □ − □n.`, a: RLA5(z, d), parts: [N(z, "□"), N(d, "− □n")] }; },
      "1-yellow-1": () => { const d = int(2, 9), z = int(20, 120), k = int(10, 40); return { q: `Find the ${ORDA5(k)} term of ${RLA5(z, d)}.`, a: `${z} − ${d * k} = ${MNA5(z - d * k)}`, parts: [N(z - d * k, `${ORDA5(k)} term`)] }; },
      "1-yellow-2": () => { const d = int(3, 9), z = int(d + 1, 3 * d), s = DSA5(z, d, 3); return { q: `Write the first three terms of ${RLA5(z, d)}.`, a: LSA5(s), parts: [N(s[0], "1st"), N(s[1], "2nd"), N(s[2], "3rd")] }; },
      "1-red-0": () => { const d = int(3, 9), z = int(30, 150); if (z % d === 0) return null; const n = Math.floor(z / d) + 1; return { q: `Which is the first negative term of ${RLA5(z, d)}? Give its position and the term.`, a: `${ORDA5(n)}: ${MNA5(z - d * n)}`, parts: [N(n, "Position"), N(z - d * n, "Term")] }; },
      "1-red-1": () => { const d = int(2, 7), c = int(1, 9), m = int(2, 5); return { q: `Multiply every term of ${d}n + ${c} by ${m}. What is the new rule: □n + □?`, a: `${m * d}n + ${m * c}`, parts: [N(m * d, "× n"), N(m * c, "+")] }; },
      "1-red-2": () => { const d = int(3, 9), z = int(10, 60), yes = R() < 0.6, n = int(Math.ceil(z / d) + 2, Math.ceil(z / d) + 15), X = yes ? z - d * n : z - d * n - int(1, d - 1);
        return { q: `Is ${MNA5(X)} in the sequence ${RLA5(z, d)}? If so, which term is it?`, a: yes ? `Yes: ${d}n = ${z - X}, the ${ORDA5(n)}` : `No: ${d}n = ${z - X}, and ${z - X} ÷ ${d} isn't whole`, parts: yes ? [YN(true, "In the sequence?"), N(n, "Position")] : [YN(false, "In the sequence?")] }; },
    };
    let out = null; for (let k = 0; k < 80 && !out; k++) out = (G[slot] || G["1-yellow-1"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Going up a row takes away the number of columns.", look: [/upwards/] }, "0-green-1": { how: 0, t: "The number of columns.", look: [/down/] }, "0-green-2": { how: 1, t: "Keep taking it away, even below zero.", look: [/past/] },
    "0-yellow-0": { how: 1, t: "Keep taking away the same amount, past zero if you need to.", look: [/terms/] }, "0-yellow-1": { how: 0, t: "Write each difference. Are they the same?", look: [/linear/] }, "0-yellow-2": { how: 2, t: "Share the change between three jumps.", look: [/gaps/] },
    "0-red-0": { how: 0, t: "Going up takes away the columns; the top row holds the smallest number.", look: [/column/] }, "0-red-1": { how: 2, t: "Four jumps from the 1st to the 5th term.", look: [/term/] }, "0-red-2": { how: 1, t: "Keep going down until the next one would be 0 or less.", look: [/positive/] },
    "1-green-0": { how: 0, t: "Subtract a term from the one before it.", look: [/down/] }, "1-green-1": { how: 0, t: "Go back one step: add the amount it goes down by.", look: [/zero/] }, "1-green-2": { how: 1, t: "Multiply the position, then take it from the zero term.", look: [/rule/] },
    "1-yellow-0": { how: 0, t: "How much does it go down by? Then one step back up.", look: [/rule/] }, "1-yellow-1": { how: 1, t: "Multiply first, then subtract from the zero term.", look: [/term/] }, "1-yellow-2": { how: 1, t: "n = 1, 2, 3.", look: [/terms/] },
    "1-red-0": { how: 1, t: "When does the multiple pass the zero term?", look: [/negative/] }, "1-red-1": { how: 2, t: "The difference and the zero term are both multiplied.", look: [/Multiply/] }, "1-red-2": { how: 1, t: "zero term − term = the multiple. Is it a whole number of steps?", look: [/sequence/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Descending sequences", intro: "A new question every time. Pick your level.",
  note: "Easy: a term further on. Medium: use a rule. Hard: which term?",
  make(level) {
    const R = SEEDA5(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), d = int(2, 12), z = int(20, 150);
    if (level === "easy") { const k = int(6, 12), s = DSA5(z, d, 4); return { q: `What is the ${ORDA5(k)} term of ${LSA5(s)}, …?`, ans: z - d * k, work: `−${d} each time: ${MNA5(s[0])} − ${k - 1} × ${d} = ${MNA5(z - d * k)}.` }; }
    if (level === "medium") { const k = int(10, 60); return { q: `What is the ${ORDA5(k)} term of ${RLA5(z, d)}?`, ans: z - d * k, work: `${d} × ${k} = ${d * k}; ${z} − ${d * k} = ${MNA5(z - d * k)}.` }; }
    const k = int(Math.ceil(z / d) + 1, Math.ceil(z / d) + 40), X = z - d * k; return { q: `Which term of ${RLA5(z, d)} is ${MNA5(X)}?`, ans: k, work: `${d}n = ${z} − (${MNA5(X)}) = ${z - X}; n = ${z - X} ÷ ${d} = ${k}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
U12ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["1-green-0", 1], ["1-green-1", 1], ["1-green-2", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 1 uses this diagram.", items: [{ label: "Bronze 1", spec: L.tiered.bronze[0][3].graph }] };

// ---------- Build it up: the rule for a sequence going down ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDA5(Math.floor(Math.random() * 1e9)); const d = 2 + Math.floor(R() * 8); return { d, z: 4 * d + 2 + Math.floor(R() * 50), k: 15 + Math.floor(R() * 30) }; };
  const s1 = (M) => ({ kind: "num", ans: M.d, label: "How much it goes down by", why: () => `${M.z - M.d} − ${M.z - 2 * M.d}`, hint: "subtract a term from the one before" });
  const s2 = (M) => ({ kind: "num", ans: M.z, label: "The zero term", why: () => `${M.z - M.d} + ${M.d}`, hint: "one step back goes up" });
  const s3 = (M) => ({ kind: "num", ans: M.z - M.d * M.k, label: `The ${ORDA5(M.k)} term`, why: () => `${M.z} − ${M.d} × ${M.k}`, hint: "zero term − amount × position" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Find the rule for ${LSA5(DSA5(M.z, M.d))}, …, then its ${ORDA5(M.k)} term.`, spec: SQA5(DSA5(M.z, M.d), { pos: true }), steps: steps(M) }; } });
  return { 1: { title: "the rule going down", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Going down by", "New: the amount it goes down by.", (M) => [s1(M)]), card("Zero term", "New: one step back up.", (M) => [s1(M), s2(M)]), card("Use it", "New: a term far along.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
