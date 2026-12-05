// ---------- Draw graphs: graph paper with a pen, ruler, points and rubber; draw the line for each equation ----------
// A lesson can set DRAWQ = (level) => ({ text, A, B, C }) for lines A·x + B·y = C; the default is y = mx + c.
(() => { const st = document.createElement("style"); st.textContent = `
.dg { display: grid; grid-template-columns: minmax(0, 560px) minmax(260px, 1fr); gap: 18px; align-items: start; }
@media (max-width: 900px) { .dg { grid-template-columns: 1fr; } }
.dg-paper { position: relative; border: 2px solid var(--ink); border-radius: 6px; background: #FFFEF8; box-shadow: 4px 4px 0 var(--ink); touch-action: none; user-select: none; -webkit-user-select: none; }
.dg-paper svg { display: block; width: 100%; height: auto; touch-action: none; }
.dg-side { display: flex; flex-direction: column; gap: 12px; }
.dg-card { border: 2px solid var(--ink); border-radius: 8px; background: #fff; padding: 12px 14px; box-shadow: 3px 3px 0 var(--ink); }
.dg-lv { display: flex; gap: 6px; }
.dg-lv button, .dg-tools button, .dg-act button { font: 800 15px var(--body); padding: 7px 12px; border-radius: 8px; border: 2px solid var(--ink); background: #fff; color: var(--ink); cursor: pointer; }
.dg-lv button.on, .dg-tools button.on { background: var(--ink); color: #fff; }
.dg-eq { font-size: 34px; text-align: center; padding: 8px 0 4px; }
.dg-eq .lbl { display: block; font: 800 13px var(--body); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
.dg-tools { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.dg-tools button { padding: 8px 4px; font-size: 14px; }
.dg-act { display: flex; gap: 8px; flex-wrap: wrap; }
.dg-act button.go { background: var(--green); border-color: var(--green); color: #fff; }
.dg-act button.nx { background: var(--ink); color: #fff; }
.dg-fb { font: 700 16px/1.4 var(--body); min-height: 22px; }
.dg-fb.ok { color: var(--green); } .dg-fb.no { color: var(--red); }
.dg-score { display: flex; gap: 14px; font: 800 15px var(--body); color: var(--ink2); }
.dg-score b { font-size: 22px; color: var(--ink); }
.dg-tip { font-size: 14px; color: var(--ink2); line-height: 1.4; }
.dg-hint { background: #FFF6DA; border-radius: 8px; padding: 8px 10px; font-size: 15px; line-height: 1.4; }
mark.look { background: none; color: inherit; padding: 0 1px; border-radius: 5px; transition: background .3s, box-shadow .3s; }
.hinting mark.look, mark.look.on { background: #FFE27A; box-shadow: 0 0 0 3px #FFE27A; animation: lookpulse 1.1s ease-in-out 3; }
@keyframes lookpulse { 50% { box-shadow: 0 0 0 7px rgba(255,214,77,.55); } }
.hinting .svgwrap.lookg { outline: 4px solid #FFD64D; outline-offset: 3px; border-radius: 10px; animation: lookpulse 1.1s ease-in-out 3; }
.bu-step.hinting .bu-lab b { background: #FFE27A; box-shadow: 0 0 0 3px #FFE27A; border-radius: 4px; animation: lookpulse 1.1s ease-in-out 3; }
`; document.head.appendChild(st); })();

function drawQ(level) {
  if (typeof DRAWQ === "function") { try { const q = DRAWQ(level); if (q) return q; } catch (e) { /* fall back to y = mx + c */ } }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const M = { easy: [1, 2, 3, -1, -2], medium: [1, 2, 3, 4, -1, -2, -3, -4], hard: [0.5, -0.5, 1.5, -1.5, 1 / 3, -1 / 3, 2 / 3, -2 / 3, 2, -3] }[level] || [1, 2];
  const Cs = level === "easy" ? [-3, -2, -1, 1, 2, 3] : [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  for (let t = 0; t < 200; t++) {
    const m = pick(M), c = pick(Cs); if (!c && level === "easy") continue;
    // keep enough of the line on the grid to draw it properly
    let pts = 0; for (let x = -6; x <= 6; x += 0.25) if (Math.abs(m * x + c) <= 6) pts++; if (pts < 24) continue;
    const fr = (v) => { const s = v < 0 ? "−" : "", a = Math.abs(v); const F = { 0.5: "½", 1.5: "3/2" }; if (Math.abs(a - 1 / 3) < 1e-9) return s + "⅓"; if (Math.abs(a - 2 / 3) < 1e-9) return s + "2/3"; return s + (F[a] || a); };
    const mx = m === 1 ? "x" : m === -1 ? "−x" : `${fr(m)}x`, cs = !c ? "" : c > 0 ? ` + ${c}` : ` − ${-c}`;
    const swap = level !== "easy" && Math.random() < 0.25 && c;
    const text = swap ? `y = ${c < 0 ? "−" + -c : c} ${m < 0 ? "−" : "+"} ${Math.abs(m) === 1 ? "x" : fr(Math.abs(m)) + "x"}` : `y = ${mx}${cs}`;
    return { text, A: -m, B: 1, C: c, m, c };
  }
  return { text: "y = 2x + 1", A: -2, B: 1, C: 1, m: 2, c: 1 };
}

function mountDrawGraphs(host) {
  const R = 6, S = 560, PAD = 0.6, s = S / (2 * (R + PAD)), X = (x) => (x + R + PAD) * s, Y = (y) => (R + PAD - y) * s;
  const ux = (px) => px / s - R - PAD, uy = (py) => R + PAD - py / s;
  const st = state.draw || (state.draw = { right: 0, tried: 0, streak: 0, best: 0, level: "easy" });
  let level = st.level || "easy", Q = drawQ(level), tool = "ruler", items = [], hintN = 0, wrongN = 0, solved = false;
  host.innerHTML = `<div class="dg"><div class="dg-paper"><svg viewBox="0 0 ${S} ${S}" role="img" aria-label="Graph paper"></svg></div>
    <div class="dg-side">
      <div class="dg-card"><div class="dg-lv">${["easy", "medium", "hard"].map((l) => `<button type="button" data-lv="${l}" class="${l === level ? "on" : ""}">${l[0].toUpperCase() + l.slice(1)}</button>`).join("")}</div>
        <div class="dg-eq"><span class="lbl">Draw the line</span><span data-eq></span></div>
        <div class="dg-score"><span>Right <b data-r>0</b></span><span>Streak <b data-s>0</b></span><span>Best <b data-b>0</b></span></div></div>
      <div class="dg-card"><div class="dg-tools">
        <button type="button" data-t="ruler">📏 Ruler</button><button type="button" data-t="point">✖ Point</button><button type="button" data-t="pen">✏️ Pen</button>
        <button type="button" data-t="rubber">🧽 Rubber</button><button type="button" data-u>↶ Undo</button><button type="button" data-c>🗑 Clear</button></div>
        <p class="dg-tip" data-tip></p></div>
      <div class="dg-card"><div class="dg-act"><button type="button" class="go" data-go>✓ Check my line</button><button type="button" data-h>💡 Hint</button><button type="button" class="nx" data-n>Next equation ▶</button></div>
        <div class="dg-fb" data-fb></div><div class="dg-hint" data-hint hidden></div></div>
    </div></div>`;
  const svg = host.querySelector("svg"), q = (sel) => host.querySelector(sel);
  const TIPS = { ruler: "Press where the line starts and drag to where it ends. The ruler snaps to your points.", point: "Tap to plot a point. Points snap to the grid corners.", pen: "Draw freehand. For a straight line, use the ruler.", rubber: "Drag over anything to rub it out." };
  // graph paper
  let g = `<defs><pattern id="dgsm" width="${s / 5}" height="${s / 5}" patternUnits="userSpaceOnUse" x="${X(0)}" y="${Y(0)}"><path d="M ${s / 5} 0 L 0 0 0 ${s / 5}" fill="none" stroke="#E3ECF5" stroke-width=".6"/></pattern></defs>`;
  g += `<rect x="${X(-R)}" y="${Y(R)}" width="${2 * R * s}" height="${2 * R * s}" fill="url(#dgsm)"/>`;
  for (let i = -R; i <= R; i++) g += `<line x1="${X(i)}" y1="${Y(-R)}" x2="${X(i)}" y2="${Y(R)}" stroke="#BCD0E4" stroke-width="1"/><line x1="${X(-R)}" y1="${Y(i)}" x2="${X(R)}" y2="${Y(i)}" stroke="#BCD0E4" stroke-width="1"/>`;
  g += `<line class="dg-yax" x1="${X(0)}" y1="${Y(-R - .3)}" x2="${X(0)}" y2="${Y(R + .3)}" stroke="#23264A" stroke-width="2"/><line x1="${X(-R - .3)}" y1="${Y(0)}" x2="${X(R + .3)}" y2="${Y(0)}" stroke="#23264A" stroke-width="2"/>`;
  for (let i = -R; i <= R; i++) if (i) g += `<text x="${X(i)}" y="${Y(0) + 16}" text-anchor="middle" font-size="12" font-weight="700" fill="#4A5070">${String(i).replace("-", "−")}</text><text x="${X(0) - 7}" y="${Y(i) + 4}" text-anchor="end" font-size="12" font-weight="700" fill="#4A5070">${String(i).replace("-", "−")}</text>`;
  g += `<text x="${X(0) - 7}" y="${Y(0) + 16}" text-anchor="end" font-size="12" font-weight="700" fill="#4A5070">0</text><text x="${X(R + .45)}" y="${Y(0) + 5}" font-size="17" font-style="italic" font-weight="700" fill="#23264A">x</text><text x="${X(0) + 6}" y="${Y(R + .35)}" font-size="17" font-style="italic" font-weight="700" fill="#23264A">y</text>`;
  svg.innerHTML = g + `<g data-ans></g><g data-items></g><g data-live></g><circle data-hy r="13" fill="none" stroke="#FFC93C" stroke-width="4" cx="-99" cy="-99"/>`;
  const layer = svg.querySelector("[data-items]"), live = svg.querySelector("[data-live]"), ans = svg.querySelector("[data-ans]");
  const toU = (e) => { const r = svg.getBoundingClientRect(); return { x: ux(((e.clientX - r.left) / r.width) * S), y: uy(((e.clientY - r.top) / r.height) * S) }; };
  const snapGrid = (p, d) => { const g2 = { x: Math.round(p.x), y: Math.round(p.y) }; return Math.hypot(g2.x - p.x, g2.y - p.y) < d ? g2 : p; };
  const snapPts = (p) => { let best = null, bd = 0.4; for (const it of items) if (it.k === "pt") { const d = Math.hypot(it.x - p.x, it.y - p.y); if (d < bd) { bd = d; best = { x: it.x, y: it.y }; } } return best || snapGrid(p, 0.18); };
  function draw() {
    layer.innerHTML = items.map((it) => it.k === "ln" ? `<line x1="${X(it.a.x)}" y1="${Y(it.a.y)}" x2="${X(it.b.x)}" y2="${Y(it.b.y)}" stroke="#2B3A8C" stroke-width="2.4" stroke-linecap="round"/>`
      : it.k === "pt" ? `<path d="M ${X(it.x) - 6} ${Y(it.y) - 6} L ${X(it.x) + 6} ${Y(it.y) + 6} M ${X(it.x) + 6} ${Y(it.y) - 6} L ${X(it.x) - 6} ${Y(it.y) + 6}" stroke="#2B3A8C" stroke-width="2.4" stroke-linecap="round"/>`
      : `<polyline points="${it.p.map((p) => `${X(p.x)},${Y(p.y)}`).join(" ")}" fill="none" stroke="#2B3A8C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
  }
  function ruler(a, b) { // a clear plastic ruler lying along the line being drawn
    const L = Math.hypot(b.x - a.x, b.y - a.y) * s, ang = (Math.atan2(-(b.y - a.y), b.x - a.x) * 180) / Math.PI, ext = 30, W = L + 2 * ext;
    let ticks = ""; for (let i = 0; i <= W; i += s / 5) { const big = Math.round(i / (s / 5)) % 5 === 0; ticks += `<line x1="${i}" y1="0" x2="${i}" y2="${big ? 12 : 7}" stroke="#4E6E8E" stroke-width="1"/>`; }
    return `<g transform="translate(${X(a.x)} ${Y(a.y)}) rotate(${ang}) translate(${-ext} 0)"><rect x="0" y="0" width="${W}" height="38" rx="3" fill="rgba(190,225,250,.45)" stroke="#6E94B8" stroke-width="1.2"/>${ticks}</g><line x1="${X(a.x)}" y1="${Y(a.y)}" x2="${X(b.x)}" y2="${Y(b.y)}" stroke="#2B3A8C" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  let cur = null;
  svg.addEventListener("pointerdown", (e) => {
    e.preventDefault(); svg.setPointerCapture(e.pointerId); const p = toU(e); if (solved) return;
    if (tool === "point") { const sp = snapGrid(p, 0.3); items.push({ k: "pt", x: sp.x, y: sp.y }); draw(); fbSet(""); return; }
    if (tool === "ruler") cur = { k: "ln", a: snapPts(p), b: snapPts(p) };
    else if (tool === "pen") cur = { k: "pen", p: [p] };
    else { cur = { k: "rub" }; rub(p); }
  });
  svg.addEventListener("pointermove", (e) => {
    if (!cur) return; const p = toU(e);
    if (cur.k === "ln") { cur.b = snapPts(p); live.innerHTML = ruler(cur.a, cur.b); }
    else if (cur.k === "pen") { const l = cur.p[cur.p.length - 1]; if (Math.hypot(p.x - l.x, p.y - l.y) > 0.05) { cur.p.push(p); live.innerHTML = `<polyline points="${cur.p.map((q2) => `${X(q2.x)},${Y(q2.y)}`).join(" ")}" fill="none" stroke="#2B3A8C" stroke-width="2.4" stroke-linecap="round"/>`; } }
    else rub(p);
  });
  const end = () => {
    if (!cur) return;
    if (cur.k === "ln" && Math.hypot(cur.b.x - cur.a.x, cur.b.y - cur.a.y) > 0.4) items.push({ k: "ln", a: cur.a, b: cur.b });
    if (cur.k === "pen" && cur.p.length > 2) items.push(cur);
    cur = null; live.innerHTML = ""; draw(); fbSet("");
  };
  svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
  function rub(p) {
    const near = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2)); return Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y) < 0.3; };
    const n = items.length;
    items = items.filter((it) => it.k === "pt" ? Math.hypot(it.x - p.x, it.y - p.y) > 0.35 : it.k === "ln" ? !near(it.a, it.b) : !it.p.some((q2, i) => i && near(it.p[i - 1], q2)));
    if (items.length !== n) draw();
  }
  // ---- marking ----
  function fitStroke(pts) { // a freehand stroke counts as a line if it is straight enough
    if (pts.length < 3) return null; const n = pts.length, mx = pts.reduce((a, p) => a + p.x, 0) / n, my = pts.reduce((a, p) => a + p.y, 0) / n;
    let sxx = 0, syy = 0, sxy = 0; pts.forEach((p) => { sxx += (p.x - mx) ** 2; syy += (p.y - my) ** 2; sxy += (p.x - mx) * (p.y - my); });
    const th = 0.5 * Math.atan2(2 * sxy, sxx - syy), dx = Math.cos(th), dy = Math.sin(th);
    let lo = Infinity, hi = -Infinity, dev = 0; pts.forEach((p) => { const t = (p.x - mx) * dx + (p.y - my) * dy, d = Math.abs(-(p.x - mx) * dy + (p.y - my) * dx); lo = Math.min(lo, t); hi = Math.max(hi, t); dev = Math.max(dev, d); });
    return { a: { x: mx + lo * dx, y: my + lo * dy }, b: { x: mx + hi * dx, y: my + hi * dy }, wobble: dev };
  }
  function check() {
    if (solved) return;
    const segs = items.filter((it) => it.k === "ln").map((it) => ({ a: it.a, b: it.b, ruled: true }));
    items.filter((it) => it.k === "pen").forEach((it) => { const f = fitStroke(it.p); if (f) segs.push({ a: f.a, b: f.b, wobble: f.wobble }); });
    if (!segs.length) return fbSet(items.some((it) => it.k === "pt") ? "Now use the ruler to draw a straight line through your points." : "Draw your line first. Use the ruler.", "no");
    const len = (sg) => Math.hypot(sg.b.x - sg.a.x, sg.b.y - sg.a.y), seg = segs.sort((p1, p2) => len(p2) - len(p1))[0];
    st.tried++; save();
    if (seg.wobble > 0.35) return wrong("Your line is wobbly. Use the ruler to draw it straight.", true);
    const nrm = Math.hypot(Q.A, Q.B), dist = (p) => Math.abs(Q.A * p.x + Q.B * p.y - Q.C) / nrm, tol = 0.3;
    const onLine = dist(seg.a) <= tol && dist(seg.b) <= tol;
    if (onLine && len(seg) < 5) return wrong("You're on the right line. Make it longer: rule it right across the grid.", true);
    const badPt = items.find((it) => it.k === "pt" && dist(it) > tol);
    if (onLine) {
      solved = true; st.right++; st.streak++; st.best = Math.max(st.best, st.streak); save(); score();
      ans.innerHTML = `<line x1="${X(-R)}" y1="${Y(yAt(-R))}" x2="${X(R)}" y2="${Y(yAt(R))}" stroke="#1F9D55" stroke-width="7" stroke-opacity=".35" stroke-linecap="round"/>`;
      return fbSet(`✓ Correct! That's ${Q.text}.${badPt ? " (One of your points isn't on the line, though.)" : ""} Press Next equation for another.`, "ok");
    }
    if (Math.abs(seg.b.x - seg.a.x) < 0.2) return wrong("Your line is vertical. Lines like this one slope across. Plot c first, then use the gradient.");
    const ms = (seg.b.y - seg.a.y) / (seg.b.x - seg.a.x), cs = seg.a.y - ms * seg.a.x, mOK = Math.abs(ms - Q.m) < 0.2, cOK = Math.abs(cs - Q.c) < 0.35;
    if (mOK && !cOK) return wrong("The steepness is right, but your line crosses the y-axis in the wrong place. Look at c.");
    if (cOK && Math.sign(ms) !== Math.sign(Q.m) && Math.abs(Q.m) > 0.01) return wrong("It crosses the y-axis in the right place, but it slopes the wrong way. Look at the sign of m.");
    if (cOK) return wrong("It crosses the y-axis in the right place. Now check the steepness: m tells you the rise for each 1 across.");
    wrong("Not quite. Start by plotting where it crosses the y-axis (c), then step along with the gradient (m).");
  }
  const yAt = (x) => (Q.C - Q.A * x) / Q.B;
  function wrong(msg, soft) { if (!soft) { wrongN++; st.streak = 0; save(); score(); } fbSet(msg, "no"); if (wrongN >= 2 && hintN === 0) showHint(); }
  function fbSet(t, cls) { const f = q("[data-fb]"); f.textContent = t; f.className = "dg-fb " + (cls || ""); }
  function score() { q("[data-r]").textContent = st.right; q("[data-s]").textContent = st.streak; q("[data-b]").textContent = st.best; }
  // hints point at the part of the equation to use, one step at a time
  function eqHTML(look) {
    if (typeof Q.m !== "number") return tex(Q.text);
    const m = Q.text.match(/^(y\s*=\s*)(.*)$/), terms = m[2].match(/[+−-]?\s*[^+−-]+/g) || [m[2]];
    return tex(m[1].trim()) + " " + terms.map((t) => { const h = tex(t.trim()), isX = /x/.test(t); return (isX && look === "m") || (!isX && look === "c") ? `<mark class="look on">${h}</mark>` : h; }).join(" ");
  }
  function showHint() {
    hintN = Math.min(hintN + 1, 2); const h = q("[data-hint]"); h.hidden = false;
    if (typeof Q.m !== "number") { h.innerHTML = "💡 Find two points that fit the equation, plot them, then rule a line through them."; return; }
    if (hintN === 1) { q("[data-eq]").innerHTML = eqHTML("c"); h.innerHTML = `💡 Start with the highlighted part: it's <b>c</b>, where your line crosses the <i>y</i>-axis. ${Q.c ? "" : "(No number on its own means c = 0.)"} Plot that point first.`; const yx = svg.querySelector(".dg-yax"); yx.setAttribute("stroke", "#F2B200"); yx.setAttribute("stroke-width", "6"); setTimeout(() => { yx.setAttribute("stroke", "#23264A"); yx.setAttribute("stroke-width", "2"); }, 2500); }
    else { q("[data-eq]").innerHTML = eqHTML("m"); h.innerHTML = `💡 Now the highlighted part: it's <b>m</b>, the gradient. From your first point, go 1 across and ${Q.m < 0 ? "<b>down</b>" : "up"} by m${Number.isInteger(Q.m) ? "" : " (for a fraction, rise over run: ½ is 2 across, 1 up)"}. Plot a few points, then rule a line through them.`; }
  }
  function newQ(keep) {
    if (!keep) Q = drawQ(level); items = []; hintN = 0; wrongN = 0; solved = false; ans.innerHTML = ""; draw();
    q("[data-eq]").innerHTML = tex(Q.text); q("[data-hint]").hidden = true; fbSet("");
  }
  host.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { tool = b.dataset.t; host.querySelectorAll("[data-t]").forEach((x) => x.classList.toggle("on", x === b)); q("[data-tip]").textContent = TIPS[tool]; }));
  host.querySelectorAll("[data-lv]").forEach((b) => (b.onclick = () => { level = st.level = b.dataset.lv; save(); host.querySelectorAll("[data-lv]").forEach((x) => x.classList.toggle("on", x === b)); newQ(); }));
  q("[data-u]").onclick = () => { if (solved) return; items.pop(); draw(); fbSet(""); };
  q("[data-c]").onclick = () => { if (solved) return; items = []; draw(); fbSet(""); };
  q("[data-go]").onclick = check; q("[data-h]").onclick = showHint; q("[data-n]").onclick = () => newQ();
  host.querySelector('[data-t="ruler"]').click(); score(); newQ(true);
  return { check, get Q() { return Q; }, items: () => items, setItems: (a) => { items = a; draw(); } };
}
