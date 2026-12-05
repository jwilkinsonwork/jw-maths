// ---------- Build it up: a step-by-step carousel before the first I do / We do ----------
// A lesson defines BUILDUP[partIndex] = { title, intro, cards: [{ title, sub, make() }] }.
// make() returns { q, line: { m, c }, tri: [p, q] | null, free: bool, steps: [...] }.
// Step kinds: "num" (pre, ans or ans(ctx), why(v, ctx), loneMinus), "eq" (pre "y =", m, c), "tri" (draw a triangle on the line).
// Each card adds one step to the ones before it; a card opens only when the one before it is done.
(() => { const st = document.createElement("style"); st.textContent = `
.bu { display: flex; flex-direction: column; gap: 10px; height: 100%; min-height: 0; }
.bu-top { display: flex; align-items: center; gap: 14px; }
.bu-intro { flex: 1; font-size: 16px; color: var(--ink2); line-height: 1.35; }
.bu-nav { display: flex; align-items: center; gap: 8px; flex: none; }
.bu-arr { width: 40px; height: 40px; border-radius: 50%; border: 2px solid var(--ink); background: #fff; font: 800 22px/1 var(--body); cursor: pointer; color: var(--ink); padding: 0; }
.bu-arr:disabled { opacity: .3; cursor: default; }
.bu-dots { display: flex; gap: 6px; }
.bu-dot { width: 32px; height: 32px; border-radius: 50%; border: 2px solid var(--ink); background: #fff; font: 800 14px var(--body); display: grid; place-items: center; cursor: pointer; padding: 0; color: var(--ink); transition: transform .2s; }
.bu-dot.done { background: var(--green); color: #fff; border-color: var(--green); }
.bu-dot.cur { outline: 3px solid var(--blue); outline-offset: 2px; }
.bu-dot.lock { opacity: .4; cursor: not-allowed; }
.bu-dot.nudge { animation: bunudge .4s; }
@keyframes bunudge { 30% { transform: translateX(-5px); } 60% { transform: translateX(5px); } }
.bu-view { overflow: hidden; flex: 1; min-height: 0; border: 2px solid var(--ink); border-radius: 8px; background: #fff; box-shadow: 4px 4px 0 var(--ink); touch-action: pan-y; }
.bu-track { display: flex; height: 100%; transition: transform .55s cubic-bezier(.6,0,.3,1); }
.bu-card { flex: 0 0 100%; min-width: 0; padding: 12px 18px 14px; display: flex; flex-direction: column; gap: 8px; }
.bu-head { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.bu-num { font: 800 13px var(--body); letter-spacing: .06em; text-transform: uppercase; color: #fff; background: var(--green); border-radius: 20px; padding: 3px 10px; }
.bu-head b { font: 800 22px var(--display); }
.bu-new { font-size: 16px; color: var(--coral); font-weight: 700; }
.bu-body { display: flex; gap: 20px; flex: 1; min-height: 0; align-items: flex-start; }
.bu-g { flex: none; width: 390px; max-width: 100%; }
.bu-svg { width: 100%; height: auto; display: block; touch-action: none; user-select: none; -webkit-user-select: none; }
.bu-side { flex: 1; display: flex; flex-direction: column; gap: 7px; min-width: 0; }
.bu-q { font: 800 20px/1.3 var(--body); }
.bu-step { display: grid; grid-template-columns: 30px 1fr; gap: 5px 10px; align-items: center; padding: 7px 10px; border-radius: 8px; border: 2px solid var(--line); background: #fff; transition: background .2s, border-color .2s; }
.bu-step.locked { opacity: .38; }
.bu-step.active { border-color: var(--blue); background: #F1F5FF; }
.bu-step.done { border-color: var(--green); background: #EFFAF3; }
.bu-sn { width: 28px; height: 28px; border-radius: 50%; background: var(--ink); color: #fff; display: grid; place-items: center; font: 800 14px var(--body); }
.bu-step.done .bu-sn { background: var(--green); }
.bu-lab { font-size: 17px; line-height: 1.3; }
.bu-in { grid-column: 2; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.bu-step:not(.active):not(.done) .bu-in, .bu-step:not(.active) .bu-fb:empty, .bu-step.done .bu-in button { display: none; }
.bu-in label { font: italic 700 21px "STIX Two Text", "Cambria Math", serif; }
.bu-in input { width: 110px; font: 700 19px var(--body); padding: 4px 8px; border: 2px solid var(--ink); border-radius: 6px; background: #fff; }
.bu-in input.eq { width: 190px; }
.bu-in input:disabled { background: transparent; border-color: var(--green); color: var(--green); }
.bu-in button, .bu-end button { font: 800 15px var(--body); padding: 6px 14px; border-radius: 6px; border: 2px solid var(--ink); background: var(--ink); color: #fff; cursor: pointer; }
.bu-end button.alt { background: #fff; color: var(--ink); }
.bu-fb { grid-column: 2; font-size: 15px; line-height: 1.35; font-weight: 700; }
.bu-fb.bad { color: var(--red); } .bu-fb.good { color: var(--green); }
.bu-fb .bu-hint { display: block; margin-top: 4px; font-weight: 600; color: var(--ink); background: #FFF6DA; border-radius: 6px; padding: 5px 8px; }
.bu-tries { font-size: 13px; color: var(--muted); font-weight: 700; }
.bu-end { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 9px 12px; background: #EFFAF3; border: 2px solid var(--green); border-radius: 8px; font: 800 17px var(--body); color: var(--green); animation: buin .35s; }
.bu-end .sp { flex: 1; }
@keyframes buin { from { transform: translateY(8px); opacity: 0; } }
.bu-gl { stroke: #DCE2EE; stroke-width: 1; }
.bu-ax { stroke: var(--ink); stroke-width: 2; }
.bu-tn { font: 700 12px var(--body); fill: var(--ink2); }
.bu-axl { font: italic 700 16px "STIX Two Text", serif; fill: var(--ink); }
.bu-line { stroke: var(--coral); stroke-width: 3.5; stroke-linecap: round; }
.bu-ll { font: italic 800 17px "STIX Two Text", serif; fill: var(--coral); }
.bu-run { stroke: var(--blue); stroke-width: 4; } .bu-rise { stroke: var(--purple); stroke-width: 4; }
.bu-rl { font: 800 14px var(--body); } .bu-rl.r { fill: var(--blue); } .bu-rl.u { fill: var(--purple); }
.bu-pt { fill: var(--ink); stroke: #fff; stroke-width: 2; }
.bu-ring { fill: none; stroke: var(--blue); stroke-width: 2; stroke-dasharray: 3 3; }
.bu-hov { fill: var(--blue); opacity: .25; }
.bu-svg.picking { cursor: crosshair; }
.bu-flash { animation: buflash .8s 3; }
@keyframes buflash { 50% { stroke: var(--amber); stroke-width: 8; } }
.bu-yax.bu-flash { animation: buflash .8s 3; }
.bu.big .bu-g { width: 430px; }
.bu.big .bu-q { font-size: 22px; } .bu.big .bu-lab { font-size: 19px; } .bu.big .bu-intro { font-size: 17px; }
#student .bu-view { height: auto; }
#student .bu-track { align-items: flex-start; }
@media (max-width: 860px) { .bu-body { flex-direction: column; align-items: stretch; } .bu-g { width: 100%; max-width: 460px; align-self: center; } .bu-top { flex-direction: column; align-items: stretch; } }
`; document.head.appendChild(st); })();

function buGrid(host, line, size) {
  const NS = "http://www.w3.org/2000/svg", R = 5.6, s = size / (2 * R), X = (x) => (x + R) * s, Y = (y) => (R - y) * s, uid = "bu" + Math.random().toString(36).slice(2, 8);
  let g = `<defs><clipPath id="${uid}"><rect x="${X(-5.3)}" y="${Y(5.3)}" width="${10.6 * s}" height="${10.6 * s}"/></clipPath></defs>`;
  for (let i = -5; i <= 5; i++) g += `<line class="bu-gl" x1="${X(i)}" y1="${Y(-5.3)}" x2="${X(i)}" y2="${Y(5.3)}"/><line class="bu-gl" x1="${X(-5.3)}" y1="${Y(i)}" x2="${X(5.3)}" y2="${Y(i)}"/>`;
  g += `<line class="bu-ax" x1="${X(-5.4)}" y1="${Y(0)}" x2="${X(5.4)}" y2="${Y(0)}"/><line class="bu-ax bu-yax" x1="${X(0)}" y1="${Y(-5.4)}" x2="${X(0)}" y2="${Y(5.4)}"/>`;
  g += `<text class="bu-axl" x="${X(5.45)}" y="${Y(0) - 6}" text-anchor="end">x</text><text class="bu-axl" x="${X(0) + 7}" y="${Y(5.25)}">y</text>`;
  for (let i = -5; i <= 5; i++) if (i) g += `<text class="bu-tn" x="${X(i)}" y="${Y(0) + 15}" text-anchor="middle">${String(i).replace("-", "−")}</text><text class="bu-tn" x="${X(0) - 6}" y="${Y(i) + 4}" text-anchor="end">${String(i).replace("-", "−")}</text>`;
  g += `<text class="bu-tn" x="${X(0) - 6}" y="${Y(0) + 15}" text-anchor="end">0</text>`;
  const { m, c } = line, lx = [4.4, -4.4, 3.4, -3.4, 2.4, -2.4, 1.4].find((x) => Math.abs(m * x + c) <= 4.4);
  g += `<g clip-path="url(#${uid})"><line class="bu-line" x1="${X(-6)}" y1="${Y(-6 * m + c)}" x2="${X(6)}" y2="${Y(6 * m + c)}"/></g>`;
  if (lx !== undefined) g += `<text class="bu-ll" x="${X(lx) + 8}" y="${Y(m * lx + c) - 8}">L</text>`;
  g += `<g class="bu-hot"></g><g class="bu-tri"></g><g class="bu-picks"></g><circle class="bu-hov" r="9" cx="-50" cy="-50"/>`;
  host.innerHTML = `<svg class="bu-svg" viewBox="0 0 ${size} ${size}" xmlns="${NS}" role="img" aria-label="Line L on a coordinate grid">${g}</svg>`;
  const svg = host.firstElementChild, $g = (c) => svg.querySelector(c), onLine = (p) => Math.abs(m * p.x + c - p.y) < 1e-9;
  const api = {
    tri: null, onLine,
    lattice() { const out = []; for (let x = -5; x <= 5; x++) { const y = m * x + c; if (Math.abs(y - Math.round(y)) < 1e-9 && Math.abs(y) <= 5) out.push({ x, y: Math.round(y) }); } return out; },
    drawTri(p, q) {
      const [a, b] = p.x < q.x ? [p, q] : [q, p], up = b.y >= a.y;
      api.tri = { a, b, run: b.x - a.x, rise: b.y - a.y };
      $g(".bu-tri").innerHTML = `<line class="bu-run" x1="${X(a.x)}" y1="${Y(a.y)}" x2="${X(b.x)}" y2="${Y(a.y)}"/><line class="bu-rise" x1="${X(b.x)}" y1="${Y(a.y)}" x2="${X(b.x)}" y2="${Y(b.y)}"/>` +
        `<text class="bu-rl r" x="${X((a.x + b.x) / 2)}" y="${Y(a.y) + (up ? 18 : -8)}" text-anchor="middle">run</text><text class="bu-rl u" x="${X(b.x) + 7}" y="${Y((a.y + b.y) / 2) + 5}">rise</text>` +
        `<circle class="bu-pt" cx="${X(a.x)}" cy="${Y(a.y)}" r="6"/><circle class="bu-pt" cx="${X(b.x)}" cy="${Y(b.y)}" r="6"/>`;
      $g(".bu-picks").innerHTML = "";
    },
    mark(p) { $g(".bu-picks").innerHTML = `<circle class="bu-pt" cx="${X(p.x)}" cy="${Y(p.y)}" r="7"/>`; },
    clear() { api.tri = null; $g(".bu-tri").innerHTML = ""; $g(".bu-picks").innerHTML = ""; },
    rings(on) { $g(".bu-hot").innerHTML = on ? api.lattice().map((p) => `<circle class="bu-ring" cx="${X(p.x)}" cy="${Y(p.y)}" r="10"/>`).join("") : ""; },
    flash(what) {
      const el = what === "yaxis" ? $g(".bu-yax") : what === "run" ? $g(".bu-run") : what === "rise" ? $g(".bu-rise") : null;
      if (what === "lattice") return api.rings(true);
      if (!el) return; el.classList.remove("bu-flash"); void el.getBoundingClientRect(); el.classList.add("bu-flash");
    },
    pick: null, // set to a function(p) to receive clicks on grid corners
  };
  const toUnit = (e) => { const r = svg.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 2 * R - R, y: R - ((e.clientY - r.top) / r.height) * 2 * R }; };
  svg.addEventListener("pointermove", (e) => { const h = $g(".bu-hov"); if (!api.pick) { h.setAttribute("cx", -50); return; } const u = toUnit(e), p = { x: Math.round(u.x), y: Math.round(u.y) }; const near = Math.hypot(u.x - p.x, u.y - p.y) < 0.4 && Math.abs(p.x) <= 5 && Math.abs(p.y) <= 5; h.setAttribute("cx", near ? X(p.x) : -50); h.setAttribute("cy", near ? Y(p.y) : -50); });
  svg.addEventListener("pointerleave", () => $g(".bu-hov").setAttribute("cx", -50));
  svg.addEventListener("pointerdown", (e) => { if (!api.pick) return; e.preventDefault(); const u = toUnit(e), p = { x: Math.round(u.x), y: Math.round(u.y) }; if (Math.hypot(u.x - p.x, u.y - p.y) > 0.45 || Math.abs(p.x) > 5 || Math.abs(p.y) > 5) return api.pick(null); api.pick(p); });
  api.setPicking = (on) => svg.classList.toggle("picking", !!on);
  return api;
}

function mountBuildUp(host, B, { big = false, store = null } = {}) {
  const N = B.cards.length, saved = (store && store.load()) || {}, st = { done: Math.min(N, saved.done || 0) };
  let cur = Math.min(st.done, N - 1);
  host.innerHTML = `<div class="bu${big ? " big" : ""}"><div class="bu-top"><div class="bu-intro">${tex(B.intro || "")}</div><div class="bu-nav"><button class="bu-arr" data-d="-1" type="button" aria-label="Previous card">‹</button><div class="bu-dots"></div><button class="bu-arr" data-d="1" type="button" aria-label="Next card">›</button></div></div><div class="bu-view"><div class="bu-track"></div></div></div>`;
  const root = host.firstElementChild, track = root.querySelector(".bu-track"), dots = root.querySelector(".bu-dots");
  const cards = B.cards.map((spec) => { const el = document.createElement("div"); el.className = "bu-card"; track.appendChild(el); return { spec, el, built: false }; });
  dots.innerHTML = cards.map((c, i) => `<button class="bu-dot" type="button" data-i="${i}" title="Card ${i + 1}: ${esc(c.spec.title)}">${i + 1}</button>`).join("");
  const save = () => { if (store) store.save({ done: st.done }); };
  function paint() {
    dots.querySelectorAll(".bu-dot").forEach((d, i) => { d.className = "bu-dot" + (i < st.done ? " done" : "") + (i === cur ? " cur" : "") + (i > st.done ? " lock" : ""); d.textContent = i < st.done ? "✓" : i > st.done ? "🔒" : i + 1; });
    root.querySelector('[data-d="-1"]').disabled = cur === 0; root.querySelector('[data-d="1"]').disabled = cur >= Math.min(st.done, N - 1);
    cards.forEach((c, i) => { c.el.inert = i !== cur; });
  }
  function go(i) {
    if (i < 0 || i >= N) return;
    if (i > st.done) { const d = dots.children[st.done]; if (d) { d.classList.remove("nudge"); void d.offsetWidth; d.classList.add("nudge"); } return; }
    cur = i; if (!cards[i].built) build(i); track.style.transform = `translateX(${-100 * i}%)`; paint();
  }
  root.querySelectorAll(".bu-arr").forEach((b) => (b.onclick = () => go(cur + +b.dataset.d)));
  dots.onclick = (e) => { const d = e.target.closest(".bu-dot"); if (d) go(+d.dataset.i); };
  // swipe between cards (not on the graph, inputs or buttons)
  let sx = null; const view = root.querySelector(".bu-view");
  view.addEventListener("pointerdown", (e) => { sx = e.target.closest("input,button,svg") ? null : e.clientX; });
  view.addEventListener("pointerup", (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 60) go(cur + (dx < 0 ? 1 : -1)); });

  function build(i) {
    const c = cards[i], Q = c.spec.make(); c.built = true;
    c.el.innerHTML = `<div class="bu-head"><span class="bu-num">Card ${i + 1} of ${N}</span><b>${tex(c.spec.title)}</b>${c.spec.sub ? `<span class="bu-new">${tex(c.spec.sub)}</span>` : ""}</div><div class="bu-body"><div class="bu-g"></div><div class="bu-side"><div class="bu-q">${tex(Q.q)}</div><div class="bu-steps"></div><div class="bu-endslot"></div></div></div>`;
    const G = buGrid(c.el.querySelector(".bu-g"), Q.line, big ? 430 : 390), ctx = { Q, G };
    if (Q.tri) G.drawTri(Q.tri[0], Q.tri[1]);
    const box = c.el.querySelector(".bu-steps"), rows = [];
    Q.steps.forEach((s, k) => {
      const r = document.createElement("div"); r.className = "bu-step locked";
      const input = s.kind === "tri" ? "" : `<label>${tex(s.pre || "")}</label><input type="text" class="${s.kind === "eq" ? "eq" : ""}" autocomplete="off" spellcheck="false" inputmode="text" aria-label="${esc((s.pre || "answer").replace("=", "").trim())}"><button type="button">Check</button><span class="bu-tries"></span>`;
      r.innerHTML = `<span class="bu-sn">${k + 1}</span><span class="bu-lab">${s.label}</span><div class="bu-in">${input}</div><div class="bu-fb"></div>`;
      box.appendChild(r); rows.push(r);
      s.wrong = 0;
      if (s.kind !== "tri") { const inp = r.querySelector("input"); r.querySelector("button").onclick = () => check(k); inp.addEventListener("keydown", (e) => { if (e.key === "Enter") check(k); }); }
    });
    const fb = (k, html, cls) => { const f = rows[k].querySelector(".bu-fb"); f.className = "bu-fb " + (cls || ""); f.innerHTML = html; };
    function wrong(k, msg) {
      const s = Q.steps[k]; s.wrong++;
      const t = rows[k].querySelector(".bu-tries"); if (t) t.textContent = `✗ ${s.wrong}`;
      let html = esc(msg || "Not yet. Look at the graph again.");
      if (s.wrong >= 2 && s.hint) { html += `<span class="bu-hint">💡 ${tex(s.hint)}</span>`; if (s.flash) G.flash(s.flash); }
      fb(k, html, "bad");
    }
    function activate(k) {
      if (k >= Q.steps.length) return finish();
      const s = Q.steps[k]; rows[k].className = "bu-step active";
      if (s.kind === "tri") {
        G.clear(); let first = null; G.setPicking(true);
        fb(k, "Click the first point.", "");
        G.pick = (p) => {
          if (!p) return fb(k, "Click exactly on a grid corner (where two grid lines cross).", "bad");
          if (!G.onLine(p)) return wrong(k, `(${String(p.x).replace("-", "−")}, ${String(p.y).replace("-", "−")}) is not on line L. Pick a corner the line goes exactly through.`);
          if (!first) { first = p; G.mark(p); return fb(k, "Good. Now click a second point on the line.", "good"); }
          if (p.x === first.x) return fb(k, "Pick a different point on the line.", "bad");
          G.drawTri(first, p); G.pick = null; G.setPicking(false); G.rings(false); done(k);
        };
      } else { const inp = rows[k].querySelector("input"); if (!big || i === cur) setTimeout(() => { if (cards[cur] === c) inp.focus({ preventScroll: true }); }, 560); }
    }
    function check(k) {
      const s = Q.steps[k], inp = rows[k].querySelector("input"), raw = inp.value.trim();
      if (!raw) return fb(k, "Type your answer first.", "bad");
      if (s.kind === "num") {
        const a = typeof s.ans === "function" ? s.ans(ctx) : s.ans;
        let v = s.loneMinus && /^[-−–]$/.test(raw) ? -1 : parseNum(raw);
        if (!isFinite(v)) return fb(k, "Type a number, like 3, −2 or 1/2.", "bad");
        if (Math.abs(v - a) < 1e-6) return done(k);
        return wrong(k, s.why && s.why(v, ctx));
      }
      if (s.kind === "eq") {
        const t = /=/.test(raw) ? raw : "y=" + raw, L2 = parseLine(t);
        if (L2.error || Math.abs(L2.B) < 1e-12) return fb(k, "Write it like y = 2x + 1.", "bad");
        const m2 = -L2.A / L2.B, c2 = L2.C / L2.B, mOK = Math.abs(m2 - s.m) < 1e-6, cOK = Math.abs(c2 - s.c) < 1e-6;
        if (mOK && cOK) return done(k);
        if (Math.abs(m2 - s.c) < 1e-6 && Math.abs(c2 - s.m) < 1e-6) return wrong(k, "m and c are swapped: m goes with x, c is the number on its own.");
        return wrong(k, mOK ? "Your gradient is right. Check c." : cOK ? "Your c is right. Check the gradient." : "Find c first, then the gradient, then write y = mx + c.");
      }
    }
    function done(k) {
      const s = Q.steps[k]; rows[k].className = "bu-step done";
      const inp = rows[k].querySelector("input"); if (inp) inp.disabled = true;
      fb(k, s.kind === "tri" ? "✓ Triangle drawn." : "✓ Correct.", "good");
      activate(k + 1);
    }
    function finish() {
      const last = i === N - 1, slot = c.el.querySelector(".bu-endslot");
      if (i + 1 > st.done) { st.done = i + 1; save(); }
      if (Q.free) { G.setPicking(true); let first = null; G.pick = (p) => { if (!p || !G.onLine(p)) return; if (!first) { first = p; G.mark(p); } else if (p.x !== first.x) { G.drawTri(first, p); first = null; } }; }
      slot.innerHTML = `<div class="bu-end">${last ? "✓ You can do the whole thing on your own!" : "✓ Card done!"}<span class="sp"></span><button type="button" class="alt" data-again>↻ Another like this</button>${last ? "" : `<button type="button" data-next>Next card →</button>`}</div>`;
      slot.querySelector("[data-again]").onclick = () => { build(i); };
      const nx = slot.querySelector("[data-next]"); if (nx) nx.onclick = () => go(i + 1);
      paint();
    }
    if (Q.free && !Q.steps.length) finish();
    // free drawing while answering (last card): any two points on the line make a triangle
    if (Q.free) { G.setPicking(true); let first = null; G.pick = (p) => { if (!p || !G.onLine(p)) return; if (!first) { first = p; G.clear(); G.mark(p); } else if (p.x !== first.x) { G.drawTri(first, p); first = null; } }; }
    activate(0);
  }
  build(cur); track.style.transition = "none"; track.style.transform = `translateX(${-100 * cur}%)`; void track.offsetWidth; track.style.transition = ""; paint();
}
