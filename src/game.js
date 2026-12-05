// ===== Gradient Slash: a slicing game. Generic engine; each lesson supplies GAME (rules and tiles). =====
// GAME = { title, kicker, stages: [{ name, desc, trap }], makeRule(stage, prev), makeTile(rule, stage, wantCorrect, focus) }
// A rule is { kind, label, refTex, target, hint }. A tile is { tex, ok, why, trap }.
const GX = (() => {
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const VUL = { "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾", "1/5": "⅕", "2/5": "⅖", "3/5": "⅗", "4/5": "⅘", "1/6": "⅙", "5/6": "⅚", "1/8": "⅛", "3/8": "⅜" };
  // a value as a fraction [p, q], q > 0
  const frac = (v) => { for (let q = 1; q <= 12; q++) { const p = Math.round(v * q); if (Math.abs(p / q - v) < 1e-9) { const g = gcd(Math.abs(p), q) || 1; return [p / g, q / g]; } } return [v, 1]; };
  // plain text: 2, −3, ½, −⅔, 3/2
  const num = (v) => { const [p, q] = frac(v), s = p < 0 ? "−" : ""; if (q === 1) return s + Math.abs(p); return s + (VUL[`${Math.abs(p)}/${q}`] || `${Math.abs(p)}/${q}`); };
  // LaTeX coefficient of x (with sign handled by caller): 1 → "", ½ → \tfrac{1}{2}
  const coefTex = (a) => { const [p, q] = frac(Math.abs(a)); if (q === 1) return p === 1 ? "" : String(p); return `\\tfrac{${p}}{${q}}`; };
  const numTex = (a) => { const [p, q] = frac(Math.abs(a)); return q === 1 ? String(p) : `\\tfrac{${p}}{${q}}`; };
  // y = mx + c in LaTeX. form: "std" (y = mx + c), "rev" (y = c + mx), or { k } for ky = (km)x + kc
  function lineTex(m, c, form = "std") {
    if (form && form.k) { const k = form.k; return `${k}y = ${xTerm(k * m, true)}${cTerm(k * c, true)}`.replace("= +", "= "); }
    if (form === "rev" && c !== 0) return `y = ${c < 0 ? "-" : ""}${numTex(c)} ${m < 0 ? "-" : "+"} ${coefTex(m)}x`;
    return `y = ${xTerm(m, true)}${cTerm(c, false)}`;
  }
  const xTerm = (m, lead) => (m === 0 ? "" : `${m < 0 ? "-" : lead ? "" : "+ "}${coefTex(m)}x`);
  const cTerm = (c, lead) => (c === 0 ? "" : ` ${c < 0 ? "-" : "+"} ${numTex(c)}`);
  const lineText = (m, c, form) => { // plain text version for messages
    const t = lineTex(m, c, form).replace(/\\tfrac\{(\d+)\}\{(\d+)\}/g, (_, p, q) => VUL[`${p}/${q}`] || `${p}/${q}`).replace(/-/g, "−");
    return t;
  };
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  return { num, frac, lineTex, lineText, close };
})();

function mountGame(host, G) {
  const LIDK = typeof LID === "string" ? LID : "lesson";
  const PBKEY = `${LIDK}-game`, store = (() => { try { return JSON.parse(localStorage.getItem(PBKEY)) || {}; } catch (e) { return {}; } })();
  const saveStore = () => { try { localStorage.setItem(PBKEY, JSON.stringify(store)); } catch (e) {} };
  const K = (t) => katex.renderToString(t, { throwOnError: false });
  const ROUND = 120, STAGE_LEN = 30, WARN = 3, W = 1280, H = 720;
  // per stage: gravity (px/s²), spawn gap (s), max tiles on screen, rule length (s), hint shown for (s; Infinity = always)
  const PACE = [
    { g: 105, gap: 2.1, max: 2, ruleLen: 15, hint: Infinity },
    { g: 130, gap: 1.7, max: 3, ruleLen: 13, hint: 5 },
    { g: 155, gap: 1.35, max: 4, ruleLen: 11, hint: 0 },
    { g: 180, gap: 1.1, max: 5, ruleLen: 10, hint: 0 },
  ];
  host.innerHTML = `<div class="gs-wrap"><div class="gs-scaler"><div class="gs-field">
    <div class="gs-hud"><div class="gs-brand">${esc(G.title)}</div>
      <div class="gs-stat"><small>Time</small><b data-time>2:00</b></div><div class="gs-stat"><small>Score</small><b data-score>0</b></div>
      <div class="gs-stat"><small>Streak</small><b data-streak>×1</b></div><div class="gs-stat"><small>Accuracy</small><b data-acc>–</b></div>
      <div class="gs-stat"><small>Strikes</small><span class="gs-strikes" data-strikes><i></i><i></i><i></i></span></div>
      <div class="gs-tools"><button data-a="pause" title="Pause" aria-label="Pause">❚❚</button><button data-a="full" title="Full screen" aria-label="Full screen">⛶</button></div></div>
    <div class="gs-rule" data-rule hidden></div>
    <div class="gs-stage" data-stagebar hidden><span data-stagename></span><div class="gs-bar"><div data-stagefill></div></div></div>
    <div class="gs-tiles" data-tiles></div><div class="gs-fx" data-fx></div>
    <canvas class="gs-trail" width="${W}" height="${H}"></canvas>
    <div class="gs-switch" data-switch hidden></div>
    <div class="gs-over" data-over></div>
  </div></div></div>`;
  const $ = (q) => host.querySelector(q);
  const wrap = $(".gs-wrap"), scaler = $(".gs-scaler"), field = $(".gs-field"), tilesEl = $("[data-tiles]"), fxEl = $("[data-fx]"), over = $("[data-over]"), ruleEl = $("[data-rule]"), sw = $("[data-switch]");
  const cv = $(".gs-trail"), cx = cv.getContext("2d");
  let k = 1;
  const fit = () => { const r = wrap.getBoundingClientRect(); k = Math.min(r.width / W, r.height / H) || 1; scaler.style.transform = `translate(${(r.width - W * k) / 2}px, ${(r.height - H * k) / 2}px) scale(${k})`; };
  const ro = window.ResizeObserver ? new ResizeObserver(fit) : null; ro && ro.observe(wrap); fit();

  // ----- game state -----
  let S = null, raf = 0, last = 0;
  function newState(mode, stage, focus) {
    return { mode, fixedStage: stage, focus: focus || [], t: 0, score: 0, streak: 0, bestStreak: 0, good: 0, bad: 0, missed: 0, strikes: 0, tiles: [], nextSpawn: 0.8,
      rule: null, ruleT: 0, warn: 0, nextRule: null, mistakes: [], misses: [], paused: false, over: false, stageMax: 0 };
  }
  const stageNow = () => (S.mode === "practice" ? S.fixedStage : Math.min(3, Math.floor(S.t / STAGE_LEN)));
  function setRule(r) {
    S.rule = r; S.ruleT = 0;
    const st = stageNow(), showHint = PACE[st].hint > 0;
    ruleEl.hidden = false; ruleEl.classList.remove("dim");
    ruleEl.innerHTML = `<small>Slash lines</small><div><b class="${r.kind}">${esc(r.label)}</b> to ${K(r.refTex)}</div>${showHint ? `<div class="gs-hint" data-hint>Hint: you want gradient ${K(r.hintTex)}</div>` : ""}`;
  }
  function hud() {
    const left = S.mode === "practice" ? null : Math.max(0, ROUND - S.t);
    $("[data-time]").textContent = left === null ? "∞" : `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, "0")}`;
    $("[data-score]").textContent = S.score;
    const mult = S.streak >= 10 ? 3 : S.streak >= 5 ? 2 : 1;
    $("[data-streak]").textContent = `×${mult}${S.streak >= 3 ? ` · ${S.streak} in a row` : ""}`;
    const n = S.good + S.bad; $("[data-acc]").textContent = n ? `${Math.round((100 * S.good) / n)}%` : "–";
    $("[data-strikes]").innerHTML = S.mode === "practice" ? "<em>off</em>" : [0, 1, 2].map((i) => `<i class="${i < S.strikes ? "used" : ""}"></i>`).join("");
    const st = stageNow(); $("[data-stagebar]").hidden = false;
    $("[data-stagename]").textContent = `Stage ${st + 1} · ${G.stages[st].name}${S.mode === "practice" ? " · practice" : ""}`;
    $("[data-stagefill]").style.width = S.mode === "practice" ? "100%" : `${Math.min(100, ((S.t % STAGE_LEN) / STAGE_LEN) * 100)}%`;
  }
  // ----- tiles -----
  function spawn() {
    const st = stageNow(), trapRate = G.stages[st].trap;
    if (S.tiles.filter((t) => !t.dead).length >= PACE[st].max) return;
    let tile, tries = 0;
    // the first few lines of a timed round are always correct, so everyone gets going
    const warm = S.mode === "round" && S.t < 7;
    do { tile = G.makeTile(S.rule, st, warm || Math.random() >= trapRate, S.focus); tries++; } while (tries < 8 && S.tiles.some((t) => !t.dead && t.tex === tile.tex));
    const el = document.createElement("div"); el.className = "gs-tile"; el.innerHTML = K(tile.tex); tilesEl.appendChild(el);
    const w = el.offsetWidth, h = el.offsetHeight, P = PACE[st];
    // keep new lines away from ones already in the air so they don't overlap
    let x = 0, bestGap = -1;
    for (let i = 0; i < 8; i++) { const cand = 90 + Math.random() * (W - 180 - w), gap = Math.min(9999, ...S.tiles.filter((o) => !o.dead).map((o) => Math.abs(o.x + o.w / 2 - (cand + w / 2)) - (o.w + w) / 2)); if (gap > bestGap) { bestGap = gap; x = cand; } if (gap > 40) break; }
    const apex = 225 + Math.random() * 120, y = H + 10;
    const vy = -Math.sqrt(2 * P.g * (y - apex)), toward = (W / 2 - (x + w / 2)) / W;
    Object.assign(tile, { el, w, h, x, y, vx: toward * 120 + (Math.random() - 0.5) * 50, vy, rot: (Math.random() - 0.5) * 10, vr: (Math.random() - 0.5) * 14, dead: false, ruleAt: S.rule });
    S.tiles.push(tile);
  }
  function place(t) { t.el.style.transform = `translate(${t.x}px, ${t.y}px) rotate(${t.rot}deg)`; }
  function badge(x, y, ok, big, small) {
    const b = document.createElement("div"); b.className = `gs-badge ${ok ? "ok" : "bad"}`;
    b.innerHTML = `<b>${esc(big)}</b><span>${esc(small)}</span>`;
    let top = Math.max(70, y - 70); const left = Math.min(W - 340, Math.max(10, x));
    // stack above any badge already showing nearby
    for (const o of fxEl.querySelectorAll('.gs-badge')) { const ol = parseFloat(o.style.left), ot = parseFloat(o.style.top); if (Math.abs(ol - left) < 330 && Math.abs(ot - top) < 62) top = Math.max(70, ot - 66); }
    b.style.left = `${left}px`; b.style.top = `${top}px`; fxEl.appendChild(b);
    setTimeout(() => b.remove(), ok ? 1300 : 2600);
  }
  // split the card along the actual swipe: a and b are points on the swipe, in field coordinates
  function halves(t, ok, a, b) {
    const cxm = t.x + t.w / 2, cym = t.y + t.h / 2, rr = (-t.rot * Math.PI) / 180, co = Math.cos(rr), si = Math.sin(rr);
    // into the card's own (unrotated) coordinates
    const loc = (p) => { const dx = p.x - cxm, dy = p.y - cym; return [dx * co - dy * si + t.w / 2, dx * si + dy * co + t.h / 2]; };
    const A = loc(a), B = loc(b), dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy) || 1;
    const side = (p) => (p[0] - A[0]) * dy - (p[1] - A[1]) * dx;
    const rect = [[0, 0], [t.w, 0], [t.w, t.h], [0, t.h]];
    const clip = (sg) => { const out = []; for (let i = 0; i < 4; i++) { const P = rect[i], Q = rect[(i + 1) % 4], sp = sg * side(P), sq = sg * side(Q); if (sp >= 0) out.push(P); if ((sp >= 0) !== (sq >= 0)) { const u = sp / (sp - sq); out.push([P[0] + (Q[0] - P[0]) * u, P[1] + (Q[1] - P[1]) * u]); } } return out; };
    // the swipe direction in field coordinates, and the push-apart direction across it
    const fdx = b.x - a.x, fdy = b.y - a.y, fl = Math.hypot(fdx, fdy) || 1, ux = fdx / fl, uy = fdy / fl;
    [1, -1].forEach((sg) => {
      const poly = clip(sg); if (poly.length < 3) return;
      const h = document.createElement("div"); h.className = `gs-tile gs-half ${ok ? "ok" : "bad"}`; h.innerHTML = t.el.innerHTML;
      h.style.clipPath = `polygon(${poly.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;
      fxEl.appendChild(h);
      // which way is "this side" in field coordinates: the normal to the swipe, signed to match the local test
      const nx = -uy * sg, ny = ux * sg, push = 150, follow = 120;
      const p = { x: t.x, y: t.y, vx: t.vx * 0.4 + nx * push + ux * follow, vy: Math.min(t.vy, 0) * 0.25 + ny * push + uy * follow - 60, r: t.rot, vr: sg * (dx * dy >= 0 ? 1 : -1) * 70, life: 0 };
      const step = (dt) => { p.life += dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; h.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg)`; h.style.opacity = String(p.life < 0.45 ? 1 : Math.max(0, 1 - (p.life - 0.45) / 0.6)); return p.life < 1.05; };
      FX.push({ step, el: h });
    });
  }
  let FX = [];
  function slash(t, a, b) {
    if (t.dead || S.warn > 0 || S.over) return;
    t.dead = true; t.el.remove();
    const st = stageNow();
    if (t.ok) {
      S.good++; S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak);
      const mult = S.streak >= 10 ? 3 : S.streak >= 5 ? 2 : 1, pts = 10 * mult; S.score += pts;
      badge(t.x, t.y, true, `+${pts}`, t.okText || "Correct ✓");
    } else {
      S.bad++; S.streak = 0; S.score = Math.max(0, S.score - 20);
      if (S.mode !== "practice") S.strikes++;
      S.mistakes.push({ tex: t.tex, rule: `${t.ruleAt.label.toLowerCase()} to`, ruleTex: t.ruleAt.refTex, why: t.why, trap: t.trap });
      badge(t.x, t.y, false, S.mode === "practice" ? "Not this one" : "−20 · Strike", t.why);
      field.classList.remove("gs-shake"); void field.offsetWidth; field.classList.add("gs-shake");
    }
    halves(t, t.ok, a, b);
    hud();
    if (S.strikes >= 3) setTimeout(end, 700);
  }
  // ----- input: swipe or tap -----
  let down = false, pts = [], lastP = null;
  const toField = (e) => { const r = field.getBoundingClientRect(); return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k, t: performance.now() }; };
  const hitTile = (t, a, b) => {
    // segment a→b against the tile's box (slightly shrunk)
    const x0 = t.x + 6, y0 = t.y + 6, x1 = t.x + t.w - 6, y1 = t.y + t.h - 6;
    if (a === b || (Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5)) return a.x > x0 && a.x < x1 && a.y > y0 && a.y < y1;
    let t0 = 0, t1 = 1; const dx = b.x - a.x, dy = b.y - a.y;
    for (const [p, q] of [[-dx, a.x - x0], [dx, x1 - a.x], [-dy, a.y - y0], [dy, y1 - a.y]]) {
      if (p === 0) { if (q < 0) return false; continue; }
      const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
    }
    return true;
  };
  function cutAlong(a, b) {
    if (!S || S.paused || S.over) return;
    for (const t of S.tiles) if (!t.dead && hitTile(t, a, b)) {
      // use the recent swipe for the cut direction; a plain tap cuts on a slight diagonal
      const back = pts.length > 3 ? pts[Math.max(0, pts.length - 6)] : a;
      const start = Math.hypot(b.x - back.x, b.y - back.y) > 4 ? back : { x: b.x - 30, y: b.y + 10 };
      slash(t, start, b);
    }
  }
  field.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, input, a, .gs-over .gs-card")) return;
    if (!S || S.over || S.paused) return;
    e.preventDefault(); field.setPointerCapture(e.pointerId); down = true; const p = toField(e); pts = [p]; lastP = p; cutAlong(p, p);
  });
  field.addEventListener("pointermove", (e) => { if (!down) return; const p = toField(e); pts.push(p); cutAlong(lastP, p); lastP = p; });
  const up = () => { down = false; };
  field.addEventListener("pointerup", up); field.addEventListener("pointercancel", up);
  function drawTrail(now) {
    cx.clearRect(0, 0, W, H);
    pts = pts.filter((p) => now - p.t < 170);
    if (pts.length < 2) return;
    cx.fillStyle = "rgba(31,42,68,.92)"; cx.beginPath();
    const L = [], R = [];
    pts.forEach((p, i) => {
      const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)], dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1;
      const w = 7 * (1 - (now - p.t) / 170) * Math.sin((Math.PI * (i + 1)) / (pts.length + 1)) + 0.5;
      L.push([p.x - (dy / d) * w, p.y + (dx / d) * w]); R.push([p.x + (dy / d) * w, p.y - (dx / d) * w]);
    });
    cx.moveTo(...L[0]); L.forEach((p) => cx.lineTo(...p)); R.reverse().forEach((p) => cx.lineTo(...p)); cx.closePath(); cx.fill();
  }
  // ----- loop -----
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    FX = FX.filter((f) => { const alive = f.step(dt); if (!alive) f.el.remove(); return alive; });
    drawTrail(now);
    if (!S || S.paused || S.over) return;
    S.t += dt; S.ruleT += dt;
    const st = stageNow(); S.stageMax = Math.max(S.stageMax, st);
    if (S.mode !== "practice" && S.t >= ROUND) { end(); return; }
    // hide the hint after its time
    const hintEl = ruleEl.querySelector("[data-hint]"); if (hintEl && S.ruleT > PACE[st].hint) hintEl.remove();
    // rule changes with a warning
    if (S.warn > 0) {
      S.warn -= dt; ninjaStep(WARN - S.warn);
      const n = Math.max(1, Math.ceil(S.warn)); const cEl = sw.querySelector(".gs-count"); if (cEl && cEl.textContent !== String(n)) cEl.textContent = n;
      if (S.warn <= 0) { sw.hidden = true; ninjaGone(); setRule(S.nextRule); S.nextSpawn = 0.4; }
    } else if (S.ruleT >= PACE[st].ruleLen && !(S.mode !== "practice" && S.t > ROUND - WARN - 1)) {
      S.nextRule = G.makeRule(st, S.rule); S.warn = WARN; S.nj = {}; ruleEl.classList.add("dim");
      sw.hidden = false; sw.innerHTML = `<span>New rule in</span><b class="gs-count">${WARN}</b>`;
      S.tiles.forEach((t) => { if (!t.dead) { t.dead = true; t.fading = true; t.el.classList.add("gs-frozen"); setTimeout(() => t.el.remove(), 600); } });
    } else {
      S.nextSpawn -= dt; if (S.nextSpawn <= 0) { spawn(); S.nextSpawn = PACE[st].gap * (0.8 + Math.random() * 0.4); }
    }
    for (const t of S.tiles) {
      if (t.dead) continue;
      t.vy += PACE[st].g * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.rot += t.vr * dt;
      if (t.x < 10 || t.x + t.w > W - 10) t.vx *= -1;
      if (t.y > H + 20 && t.vy > 0) {
        t.dead = true; t.el.remove();
        if (t.ok) { S.missed++; S.streak = 0; S.misses.push({ tex: t.tex, why: t.missWhy || t.okText }); }
      } else place(t);
    }
    S.tiles = S.tiles.filter((t) => !t.dead);
    if (Math.floor(S.t * 4) !== Math.floor((S.t - dt) * 4)) hud();
  }
  // ----- the ninja: leaps in, slashes, flips the sign over to the new rule, leaps away -----
  const NINJA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -6 230 214"><path d="M104 128 L132 150 L160 192 L176 196 L172 204 L150 202 L122 162 L96 146 Z" fill="#1F2A44"/><path d="M78 64 L118 60 L122 92 L112 132 L86 134 L76 98 Z" fill="#1F2A44"/><path d="M84 118 L114 116 L113 126 L85 128 Z" fill="#E8505B"/><path d="M88 128 L110 134 L96 168 L70 196 L54 198 L54 190 L80 166 Z" fill="#1F2A44"/><path d="M112 66 L132 84 L140 110 L132 112 L122 92 L106 80 Z" fill="#1F2A44"/><g transform="translate(100 62) scale(.8) translate(-100 -62)"><path d="M118 30 C140 22 156 30 176 20 C160 34 146 34 120 38 Z" fill="#E8505B"/><path d="M118 36 C138 38 150 50 170 48 C152 56 138 50 118 42 Z" fill="#C93F49"/><path d="M80 34 C80 14 96 6 108 8 C122 10 128 24 124 44 C122 56 112 62 100 62 C88 62 80 52 80 34 Z" fill="#1F2A44"/><path d="M80 24 L126 26 L126 34 L80 32 Z" fill="#E8505B"/><path d="M82 38 L100 42 L99 47 L84 45 Z" fill="#FEFEFC"/><path d="M106 42 L120 38 L119 44 L107 47 Z" fill="#FEFEFC"/><path d="M86 42 L91 43 L90.5 46 L86 45.5 Z" fill="#1F2A44"/><path d="M108 43.5 L113 42.5 L112.5 45.8 L108 46.4 Z" fill="#1F2A44"/></g><g class="gs-arm"><path d="M94 64 L80 74 L60 70 L56 62 L62 60 L78 64 L88 58 Z" fill="#1F2A44"/><path d="M60 66 L40 54" stroke="#1F2A44" stroke-width="7" stroke-linecap="round"/><rect x="34" y="44" width="16" height="6" rx="2" fill="#E8505B" transform="rotate(30 42 47)"/><path d="M40 48 L-28 8 L-34 2 L-24 4 L44 42 Z" fill="#DCE2EE" stroke="#1F2A44" stroke-width="2" stroke-linejoin="round"/></g></svg>`;
  const calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let nj = null;
  const anim = (el, kf, o) => { const a = el.animate(kf, Object.assign({ fill: "forwards" }, o)); (S.nj.anims || (S.nj.anims = [])).push(a); return a; };
  const ruleBase = "translateX(-50%) rotate(-1deg)";
  function flipCard() {
    const r = S.nextRule, html = `<small>Slash lines</small><div><b class="${r.kind}">${esc(r.label)}</b> to ${K(r.refTex)}</div>`;
    if (calm) { ruleEl.innerHTML = html; ruleEl.classList.remove("dim"); return; }
    const a = anim(ruleEl, [{ transform: `${ruleBase} perspective(700px) rotateX(0deg)` }, { transform: `${ruleBase} perspective(700px) rotateX(90deg)` }], { duration: 160, easing: "ease-in" });
    a.onfinish = () => {
      ruleEl.innerHTML = html; ruleEl.classList.remove("dim");
      const b = anim(ruleEl, [{ transform: `${ruleBase} perspective(700px) rotateX(-90deg)` }, { transform: `${ruleBase} perspective(700px) rotateX(12deg)`, offset: 0.7 }, { transform: `${ruleBase} perspective(700px) rotateX(0deg)` }], { duration: 300, easing: "ease-out" });
      b.onfinish = () => { b.cancel(); a.cancel(); };
    };
  }
  function ninjaStep(el) {
    const N = S.nj;
    if (calm) { if (!N.flip && el > 0.3) { N.flip = true; flipCard(); } return; }
    if (!N.in) {
      N.in = true; nj = document.createElement("div"); nj.className = "gs-ninja"; nj.innerHTML = NINJA; field.appendChild(nj);
      { const r = ruleEl.getBoundingClientRect(), f = field.getBoundingClientRect(); nj.style.left = `${Math.min(W - 215, (r.right - f.left) / k + 4)}px`; }
      anim(nj, [{ transform: "translate(420px, 180px) rotate(28deg)" }, { transform: "translate(170px, -70px) rotate(-12deg)", offset: 0.55 }, { transform: "translate(0, 0) rotate(0deg)" }], { duration: 520, easing: "cubic-bezier(.3,.7,.4,1)" });
    }
    if (!N.slash && el > 0.62) {
      N.slash = true;
      // slash down through the sign, then hold the blade pointed at the new rule
      anim(nj.querySelector(".gs-arm"), [{ transform: "rotate(0deg)" }, { transform: "rotate(-112deg)", offset: 0.35, easing: "ease-out" }, { transform: "rotate(-112deg)", offset: 0.6 }, { transform: "rotate(-28deg)" }], { duration: 560, easing: "cubic-bezier(.6,0,.9,.6)" });
      anim(nj, [{ transform: "translate(0, 0)" }, { transform: "translate(-34px, 8px)" }], { duration: 170, easing: "ease-out" });
      // the blade's streak across the sign
      const r = ruleEl.getBoundingClientRect(), f = field.getBoundingClientRect(), x0 = (r.right - f.left) / k + 10, y0 = (r.top - f.top) / k - 12, x1 = (r.left - f.left) / k - 10, y1 = (r.bottom - f.top) / k + 14;
      const n = 22, L = [], R = [], ddx = x1 - x0, ddy = y1 - y0, dl = Math.hypot(ddx, ddy), qx = -ddy / dl, qy = ddx / dl;
      for (let i = 0; i <= n; i++) { const u = i / n, w = 9 * Math.sin(Math.PI * u) ** 0.7, px = x0 + ddx * u, py = y0 + ddy * u; L.push(`${(px + qx * w).toFixed(1)},${(py + qy * w).toFixed(1)}`); R.unshift(`${(px - qx * w).toFixed(1)},${(py - qy * w).toFixed(1)}`); }
      const st = document.createElementNS("http://www.w3.org/2000/svg", "svg"); st.setAttribute("class", "gs-streak"); st.setAttribute("viewBox", `0 0 ${W} ${H}`);
      st.innerHTML = `<polygon points="${L.concat(R).join(" ")}" fill="#1F2A44"/>`; field.appendChild(st);
      anim(st, [{ opacity: 1, clipPath: "inset(0 0 0 100%)" }, { opacity: 1, clipPath: "inset(0 0 0 0)", offset: 0.35 }, { opacity: 0, clipPath: "inset(0 0 0 0)" }], { duration: 520, easing: "ease-out" }).onfinish = () => st.remove();
      ruleEl.animate([{ translate: "0 0" }, { translate: "-8px 3px" }, { translate: "6px -2px" }, { translate: "0 0" }], { duration: 260, delay: 120 });
    }
    if (!N.flip && el > 0.78) { N.flip = true; flipCard(); }
    if (!N.out && el > 2.15) {
      N.out = true;
      anim(nj, [{ transform: "translate(-34px, 8px) rotate(0deg)" }, { transform: "translate(-10px, 20px) rotate(4deg)", offset: 0.2 }, { transform: "translate(260px, -260px) rotate(-30deg)" }], { duration: 480, easing: "cubic-bezier(.5,0,.8,.4)" });
    }
  }
  function ninjaGone() { if (nj) { nj.remove(); nj = null; } }
  // ----- screens -----
  function card(html) { over.innerHTML = `<div class="gs-card">${html}</div>`; over.hidden = false; }
  function startScreen() {
    stopRound(); S = null; ruleEl.hidden = true; $("[data-stagebar]").hidden = true; sw.hidden = true;
    const pb = store.pb || 0, bars = G.stages.map((s, i) => `<div><i style="height:${14 + s.trap * 70}px">${Math.round(s.trap * 100)}%</i><b>Stage ${i + 1} · ${esc(s.name)}</b><span>${tex(s.desc)}</span></div>`).join("");
    card(`<div class="gs-kick">${esc(G.kicker)}</div><h1>${esc(G.title)}</h1>
      <p class="gs-lead">Lines fly up the screen. Slash only the ones that follow the rule. The rule keeps changing, so keep reading the gradient.</p>
      <div class="gs-how"><div><b>1</b><span>Read the rule at the top: <em>parallel</em> or <em>perpendicular</em> to a line.</span></div>
      <div><b>2</b><span>Drag across a line to slash it, or tap it. Let wrong lines fall.</span></div>
      <div><b>3</b><span>Accuracy beats speed. A wrong slash costs 20 points and a strike. Three strikes ends the round.</span></div></div>
      <div class="gs-ladder">${bars}</div><div class="gs-ladcap">Bars show the share of wrong lines in each stage. Each stage lasts 30 seconds.</div>
      <div class="gs-go"><button class="primary" data-a="start">Start · 2 minutes</button><button data-a="practice">Practice mode</button>
      <div class="gs-pb">Personal best <b>${pb}</b></div></div>
      <div class="gs-prac" data-prac hidden><span>Practice a stage (no timer, no strikes):</span>${G.stages.map((s, i) => `<button data-a="pstage" data-s="${i}">${i + 1} · ${esc(s.name)}</button>`).join("")}</div>`);
  }
  function countdown(then) {
    let n = 3; card(`<div class="gs-cd">${n}</div><p class="gs-cdcap">Get ready</p>`); over.classList.add("gs-clear");
    const tick = setInterval(() => { n--; if (n <= 0) { clearInterval(tick); over.hidden = true; over.classList.remove("gs-clear"); then(); } else over.querySelector(".gs-cd").textContent = n; }, 700);
    pendingCd = tick;
  }
  let pendingCd = 0;
  function begin(mode, stage, focus) {
    stopRound(); tilesEl.innerHTML = ""; fxEl.innerHTML = ""; FX = [];
    S = newState(mode, stage || 0, focus); setRule(G.makeRule(stageNow(), null)); hud();
    S.paused = true; countdown(() => { if (S) { S.paused = false; last = 0; } });
    if (!raf) { last = 0; raf = requestAnimationFrame(loop); }
  }
  function stopRound() { clearInterval(pendingCd); }
  function end() {
    if (!S || S.over) return;
    S.over = true; S.tiles.forEach((t) => t.el.remove()); S.tiles = []; sw.hidden = true; hud();
    const n = S.good + S.bad, acc = n ? Math.round((100 * S.good) / n) : 0, timed = S.mode === "round";
    let isPB = false;
    if (timed) { store.plays = (store.plays || 0) + 1; if (S.score > (store.pb || 0)) { store.pb = S.score; isPB = true; } store.last = { score: S.score, acc, stage: S.stageMax + 1, at: Date.now() }; saveStore(); }
    const seen = new Set(), mis = S.mistakes.filter((m) => !seen.has(m.tex) && seen.add(m.tex)).slice(0, 5);
    const rows = mis.map((m) => `<tr><td>${K(m.tex)}</td><td>${esc(m.rule[0].toUpperCase() + m.rule.slice(1))} ${K(m.ruleTex)}</td><td>${esc(m.why)}</td></tr>`).join("");
    const missTxt = S.missed ? `<p class="gs-missed"><b>${S.missed} correct line${S.missed > 1 ? "s" : ""} fell.</b> ${S.misses.slice(0, 2).map((m) => `${K(m.tex)}: ${esc(m.why)}`).join(" ")}</p>` : "";
    const reason = S.strikes >= 3 ? "Three strikes" : timed ? "Time's up" : "Practice ended";
    const focus = [...new Set(S.mistakes.map((m) => m.trap).filter(Boolean))];
    const nm = (() => { try { return localStorage.getItem("game-name") || ""; } catch (e) { return ""; } })();
    card(`<div class="gs-rtop"><div><div class="gs-kick">${reason} · reached Stage ${S.stageMax + 1}</div><h2>${S.score} points${isPB ? ' <span class="gs-new">New personal best!</span>' : ""}</h2></div>
      <div class="gs-nums"><div><b>${n ? acc + "%" : "–"}</b><small>accuracy<br>(${S.good} of ${n} slashes)</small></div><div><b>${S.bestStreak}</b><small>best streak</small></div><div><b>${store.pb || 0}</b><small>personal best</small></div></div></div>
      ${rows ? `<h3>Your wrong slashes</h3><table>${rows}</table>` : `<h3>No wrong slashes. ${n ? "Sharp reading." : ""}</h3>`}${missTxt}
      <div class="gs-go"><button class="primary" data-a="start">Play again</button>${focus.length ? `<button data-a="mistakes">Practise my mistakes</button>` : ""}<button data-a="home">Menu</button>
      ${timed ? `<span class="gs-send"><input data-name placeholder="Your name" value="${esc(nm)}" aria-label="Your name"><button data-a="send">Send score to class sheet</button></span>` : ""}</div><p class="gs-note" data-note></p>`);
    over.dataset.focus = JSON.stringify(focus); over.dataset.stage = String(Math.max(1, S.stageMax));
    over.dataset.result = JSON.stringify({ score: S.score, acc, stage: S.stageMax + 1, streak: S.bestStreak });
  }
  function sendScore() {
    const note = over.querySelector("[data-note]"), name = (over.querySelector("[data-name]").value || "").trim(), R = JSON.parse(over.dataset.result || "{}");
    try { localStorage.setItem("game-name", name); } catch (e) {}
    const F = typeof GAMEFORM === "object" ? GAMEFORM : { url: "" };
    if (!F.url) { note.textContent = "Your teacher hasn't connected the class sheet yet. Your personal best is saved on this device."; return; }
    if (!name) { note.textContent = "Type your name first."; return; }
    const q = new URLSearchParams(); q.set(F.name, name); q.set(F.lesson, `${typeof L === "object" ? L.id : ""} ${G.title}`); q.set(F.score, R.score); q.set(F.accuracy, `${R.acc}%`); q.set(F.stage, R.stage);
    window.open(`${F.url}?${q}`, "_blank", "noopener"); note.textContent = "A form has opened with your score filled in. Press Submit there.";
  }
  host.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-a]"); if (!b) return; e.stopPropagation();
    const a = b.dataset.a;
    if (["start", "pstage", "mistakes"].includes(a) && !document.fullscreenElement) wrap.scrollIntoView({ block: "end", behavior: "smooth" });
    if (a === "start") begin("round", 0);
    if (a === "practice") { const p = over.querySelector("[data-prac]"); if (p) p.hidden = !p.hidden; }
    if (a === "pstage") begin("practice", +b.dataset.s);
    if (a === "mistakes") begin("practice", +over.dataset.stage, JSON.parse(over.dataset.focus || "[]"));
    if (a === "home") startScreen();
    if (a === "send") sendScore();
    if (a === "pause" && S && !S.over && over.hidden) { S.paused = !S.paused; ((S.nj && S.nj.anims) || []).forEach((x) => (S.paused ? x.pause() : x.play())); b.textContent = S.paused ? "▶" : "❚❚"; if (S.paused) card(`<h2>Paused</h2><div class="gs-go"><button class="primary" data-a="resume">Resume</button>${S.mode === "practice" ? `<button data-a="endp">End practice</button>` : ""}<button data-a="home">Quit to menu</button></div>`); }
    if (a === "resume" && S) { S.paused = false; ((S.nj && S.nj.anims) || []).forEach((x) => x.play()); last = 0; over.hidden = true; $('[data-a="pause"]').textContent = "❚❚"; }
    if (a === "endp" && S) { over.hidden = true; S.paused = false; end(); }
    if (a === "full") { if (document.fullscreenElement) document.exitFullscreen(); else wrap.requestFullscreen && wrap.requestFullscreen().catch(() => {}); }
  });
  ["keydown", "wheel"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation()));
  const vis = () => { if (document.hidden && S && !S.over && !S.paused && over.hidden) $('[data-a="pause"]').click(); };
  document.addEventListener("visibilitychange", vis);
  startScreen();
  raf = requestAnimationFrame(loop);
  // stop everything when the tab is closed
  return () => { cancelAnimationFrame(raf); raf = 0; stopRound(); ro && ro.disconnect(); document.removeEventListener("visibilitychange", vis); };
}

(() => {
  const st = document.createElement("style");
  st.textContent = `
.gs-wrap { position: relative; width: min(100%, calc((100vh - 150px) * 16 / 9)); margin: 0 auto; aspect-ratio: 16 / 9; border: 3px solid var(--ink); border-radius: 16px; overflow: hidden; box-shadow: 6px 6px 0 var(--ink); background: #E9E6DC; user-select: none; }
.gs-wrap:fullscreen { border: 0; border-radius: 0; box-shadow: none; aspect-ratio: auto; width: 100vw; height: 100vh; }
.gs-scaler { position: absolute; left: 0; top: 0; width: 1280px; height: 720px; transform-origin: 0 0; }
.gs-field { position: absolute; inset: 0; overflow: hidden; touch-action: none; cursor: crosshair; background-color: #FEFEFC; background-image: linear-gradient(#EFF2F7 1px, transparent 1px), linear-gradient(90deg, #EFF2F7 1px, transparent 1px); background-size: 24px 24px; font-family: var(--body); color: var(--ink); }
.gs-field .katex { white-space: nowrap; }
.gs-field [hidden] { display: none !important; }
.gs-hud { position: absolute; inset: 0 0 auto 0; height: 64px; background: var(--ink); color: #fff; display: flex; align-items: center; gap: 28px; padding: 0 18px 0 26px; z-index: 5; }
.gs-brand { font: 700 26px var(--display); flex: 1; }
.gs-stat { display: flex; flex-direction: column; line-height: 1.1; } .gs-stat small { font-size: 12px; opacity: .7; text-transform: uppercase; letter-spacing: .06em; } .gs-stat b { font: 700 21px var(--body); }
.gs-strikes { display: flex; gap: 6px; margin-top: 3px; } .gs-strikes i { width: 16px; height: 16px; border-radius: 50%; border: 2px solid #fff; } .gs-strikes i.used { background: #E8505B; border-color: #E8505B; } .gs-strikes em { font-size: 15px; opacity: .8; }
.gs-tools { display: flex; gap: 8px; } .gs-tools button { background: transparent; color: #fff; border: 2px solid rgba(255,255,255,.4); border-radius: 10px; width: 40px; height: 38px; padding: 0; font-size: 16px; }
.gs-rule { position: absolute; left: 50%; top: 82px; transform: translateX(-50%) rotate(-1deg); background: #FFE66D; border: 3px solid var(--ink); border-radius: 14px; box-shadow: 5px 5px 0 var(--ink); padding: 8px 26px 10px; text-align: center; font: 500 28px var(--body); min-width: 520px; z-index: 3; transition: opacity .3s; }
.gs-rule small { display: block; font: 700 13px var(--body); letter-spacing: .12em; text-transform: uppercase; color: #4A5578; }
.gs-rule .katex { font-size: 1.15em; } .gs-rule.dim { opacity: .35; }
.gs-rule b.parallel, .gs-next b.parallel { color: #3A6FE0; } .gs-rule b.perpendicular { color: #E8505B; } .gs-next b.perpendicular { color: #FF8A73; } .gs-next b.parallel { color: #8FB3FF; }
.gs-hint { font-size: 17px; color: #4A5578; margin-top: 2px; }
.gs-stage { position: absolute; left: 24px; bottom: 16px; display: flex; align-items: center; gap: 12px; font: 700 15px var(--body); color: #4A5578; z-index: 3; }
.gs-bar { width: 200px; height: 10px; border-radius: 6px; background: #fff; border: 2px solid var(--ink); } .gs-bar div { height: 100%; background: var(--ink); border-radius: 4px; }
.gs-tiles, .gs-fx { position: absolute; inset: 0; pointer-events: none; }
.gs-fx { z-index: 4; }
.gs-tile { position: absolute; left: 0; top: 0; background: #fff; border: 3px solid var(--ink); border-radius: 14px; box-shadow: 4px 4px 0 var(--ink); padding: 12px 22px; font-size: 34px; white-space: nowrap; will-change: transform; }
.gs-tile.gs-frozen { filter: grayscale(1); opacity: .25; transition: opacity .5s; }
.gs-half.ok { background: #E3F6F1; border-color: #12A188; box-shadow: 4px 4px 0 #12A188; } .gs-half.bad { background: #FCE5E5; border-color: #D64545; box-shadow: 4px 4px 0 #D64545; }
.gs-badge { position: absolute; padding: 6px 12px; border-radius: 10px; color: #fff; font: 500 15px var(--body); display: flex; flex-direction: column; line-height: 1.25; transform: rotate(-2deg); max-width: 330px; animation: gsUp 1.3s ease-out forwards; z-index: 6; }
.gs-badge.bad { animation-duration: 2.6s; } .gs-badge b { font: 700 22px var(--body); } .gs-badge.ok { background: #12A188; } .gs-badge.bad { background: #D64545; }
@keyframes gsUp { 0% { opacity: 0; translate: 0 10px; } 12% { opacity: 1; translate: 0 0; } 75% { opacity: 1; } 100% { opacity: 0; translate: 0 -24px; } }
.gs-shake { animation: gsShake .3s; } @keyframes gsShake { 25% { translate: -6px 0; } 50% { translate: 5px 0; } 75% { translate: -3px 0; } }
.gs-trail { position: absolute; inset: 0; pointer-events: none; z-index: 7; }
.gs-switch { position: absolute; left: 50%; top: 205px; transform: translateX(-50%); background: var(--ink); color: #fff; display: flex; align-items: center; gap: 12px; padding: 8px 10px 8px 20px; border-radius: 999px; font: 700 19px var(--body); z-index: 8; }
.gs-count { width: 40px; height: 40px; border-radius: 50%; background: #FFE66D; color: var(--ink); display: grid; place-items: center; font: 700 24px var(--body); }
.gs-ninja { position: absolute; left: 905px; top: 74px; width: 210px; z-index: 8; pointer-events: none; transform-origin: 50% 90%; }
.gs-ninja svg { width: 100%; display: block; overflow: visible; }
.gs-arm { transform-box: view-box; transform-origin: 128px 68px; }
.gs-streak { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 7; }
.gs-switch small { font: 700 14px var(--body); letter-spacing: .14em; text-transform: uppercase; opacity: .75; } .gs-next { font: 500 34px var(--body); }
.gs-over { position: absolute; inset: 0; display: grid; place-items: center; background: rgba(254,254,252,.72); z-index: 9; }
.gs-over[hidden] { display: none; } .gs-over.gs-clear { background: transparent; } .gs-over.gs-clear .gs-card { background: transparent; border: 0; box-shadow: none; text-align: center; }
.gs-card { background: #fff; border: 3px solid var(--ink); border-radius: 20px; box-shadow: 7px 7px 0 var(--ink); padding: 26px 36px; width: 1080px; max-height: 690px; overflow: auto; }
.gs-cd { font: 700 160px var(--display); line-height: 1; } .gs-cdcap { font: 700 24px var(--body); margin: 0; }
.gs-kick { font: 700 14px var(--body); letter-spacing: .12em; text-transform: uppercase; color: #E8505B; }
.gs-card h1 { font: 700 62px var(--display); margin: 0; line-height: 1.05; } .gs-card h2 { font: 700 54px var(--display); margin: 0; line-height: 1.05; }
.gs-lead { font-size: 20px; margin: 6px 0 14px; max-width: 840px; }
.gs-how { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 16px; } .gs-how div { display: flex; gap: 12px; align-items: flex-start; background: #F4F6FB; border-radius: 12px; padding: 12px; } .gs-how b { flex: none; width: 32px; height: 32px; border-radius: 50%; background: var(--ink); color: #fff; display: grid; place-items: center; } .gs-how span { font-size: 16px; }
.gs-ladder { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; align-items: end; } .gs-ladder div { display: flex; flex-direction: column; gap: 3px; font-size: 14px; color: #4A5578; }
.gs-ladder i { display: block; background: #E8505B; color: #fff; font: 700 13px var(--body); font-style: normal; padding: 2px 8px; border-radius: 6px 6px 0 0; margin-bottom: 6px; } .gs-ladder b { color: var(--ink); font-size: 16px; }
.gs-ladcap { font-size: 13px; color: #4A5578; margin-top: 6px; }
.gs-go { display: flex; gap: 12px; align-items: center; margin-top: 16px; flex-wrap: wrap; } .gs-go button, .gs-prac button { font: 700 18px var(--body); border: 3px solid var(--ink); border-radius: 12px; background: #fff; color: var(--ink); padding: 11px 20px; box-shadow: 4px 4px 0 var(--ink); }
.gs-go button.primary { background: var(--ink); color: #fff; } .gs-pb { margin-left: auto; font-size: 18px; } .gs-pb b { font-size: 26px; }
.gs-prac { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-top: 14px; font-size: 16px; } .gs-prac[hidden] { display: none; } .gs-prac button { font-size: 15px; padding: 7px 12px; box-shadow: 3px 3px 0 var(--ink); }
.gs-rtop { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #E1E6F0; padding-bottom: 12px; gap: 20px; }
.gs-new { font: 700 18px var(--body); background: #FFE66D; padding: 4px 10px; border-radius: 8px; vertical-align: middle; }
.gs-nums { display: flex; gap: 28px; } .gs-nums div { display: flex; flex-direction: column; } .gs-nums b { font: 700 36px var(--body); } .gs-nums small { color: #4A5578; font-size: 14px; line-height: 1.3; }
.gs-card h3 { font: 700 22px var(--body); margin: 14px 0 6px; }
.gs-card table { width: 100%; border-collapse: collapse; font-size: 16px; } .gs-card td { padding: 8px 10px; border-top: 1px solid #E1E6F0; vertical-align: middle; } .gs-card td:first-child { font-size: 22px; white-space: nowrap; color: #D64545; } .gs-card td:nth-child(2) { color: #4A5578; width: 270px; }
.gs-missed { background: #F4F6FB; border-radius: 12px; padding: 10px 14px; margin: 12px 0 0; }
.gs-send { display: flex; gap: 8px; margin-left: auto; } .gs-send input { font: 400 17px var(--body); border: 2px solid var(--ink); border-radius: 10px; padding: 8px 12px; width: 170px; }
.gs-note { margin: 8px 0 0; color: #4A5578; font-size: 15px; min-height: 1em; }
`;
  document.head.appendChild(st);
})();
