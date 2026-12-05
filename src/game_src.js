// ===== Gradient Slash: a slicing game. Generic engine; each lesson supplies GAME (rules and tiles). =====
// GAME = { title, kicker, stages: [{ name, desc, trap }], makeRule(stage, prev), makeTile(rule, stage, wantCorrect, focus) }
// A rule is { kind, label, refTex, target, hintTex }. A tile is { tex, ok, why, trap, okText, missWhy }.
const ROBOT_SHEET = "/*ROBOT_SHEET*/";
const ROBOT_META = /*ROBOT_META*/null;
const GX = (() => {
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const VUL = { "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾", "1/5": "⅕", "2/5": "⅖", "3/5": "⅗", "4/5": "⅘", "1/6": "⅙", "5/6": "⅚", "1/8": "⅛", "3/8": "⅜" };
  const frac = (v) => { for (let q = 1; q <= 12; q++) { const p = Math.round(v * q); if (Math.abs(p / q - v) < 1e-9) { const g = gcd(Math.abs(p), q) || 1; return [p / g, q / g]; } } return [v, 1]; };
  const num = (v) => { const [p, q] = frac(v), s = p < 0 ? "−" : ""; if (q === 1) return s + Math.abs(p); return s + (VUL[`${Math.abs(p)}/${q}`] || `${Math.abs(p)}/${q}`); };
  const coefTex = (a) => { const [p, q] = frac(Math.abs(a)); if (q === 1) return p === 1 ? "" : String(p); return `\\tfrac{${p}}{${q}}`; };
  const numTex = (a) => { const [p, q] = frac(Math.abs(a)); return q === 1 ? String(p) : `\\tfrac{${p}}{${q}}`; };
  const xTerm = (m, lead) => (m === 0 ? "" : `${m < 0 ? "-" : lead ? "" : "+ "}${coefTex(m)}x`);
  const cTerm = (c) => (c === 0 ? "" : ` ${c < 0 ? "-" : "+"} ${numTex(c)}`);
  function lineTex(m, c, form = "std") {
    if (form && form.k) { const k = form.k; return `${k}y = ${xTerm(k * m, true)}${cTerm(k * c)}`; }
    if (form === "rev" && c !== 0) return `y = ${c < 0 ? "-" : ""}${numTex(c)} ${m < 0 ? "-" : "+"} ${coefTex(m)}x`;
    return `y = ${xTerm(m, true)}${cTerm(c)}`;
  }
  const lineText = (m, c, form) => lineTex(m, c, form).replace(/\\tfrac\{(\d+)\}\{(\d+)\}/g, (_, p, q) => VUL[`${p}/${q}`] || `${p}/${q}`).replace(/-/g, "−");
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  return { num, frac, lineTex, lineText, close };
})();

// ----- sound: everything is synthesised, no audio files -----
const SFX = (() => {
  let ctx = null, master = null, noiseBuf = null;
  let on = (() => { try { return localStorage.getItem("game-sound") !== "off"; } catch (e) { return true; } })();
  function init() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.3; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tone(f0, f1, dur, type = "sine", vol = 0.3, delay = 0) {
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.03);
  }
  function noise(dur, f0, f1, vol = 0.3, type = "bandpass", q = 1, delay = 0) {
    const t = ctx.currentTime + delay, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(master); src.start(t); src.stop(t + dur + 0.03);
  }
  const SOUNDS = {
    swoosh: () => noise(0.16, 700, 2800, 0.22, "bandpass", 0.9),
    slice: (n = 0) => { const k = Math.pow(2, Math.min(n, 12) / 24); noise(0.07, 5000, 3000, 0.18, "highpass"); tone(1500 * k, 1100 * k, 0.12, "triangle", 0.22); tone(2600 * k, 2500 * k, 0.32, "sine", 0.09, 0.02); },
    wrong: () => { tone(190, 85, 0.3, "sawtooth", 0.18); noise(0.18, 900, 200, 0.28, "lowpass"); },
    pop: () => tone(260, 520, 0.08, "sine", 0.06),
    leap: () => noise(0.32, 300, 1700, 0.2, "bandpass", 0.7),
    shing: () => { noise(0.1, 6000, 3500, 0.2, "highpass"); tone(2200, 1900, 0.4, "sine", 0.12); tone(3300, 3200, 0.3, "sine", 0.06, 0.01); },
    flip: () => { noise(0.14, 400, 1600, 0.16, "bandpass"); tone(420, 840, 0.1, "square", 0.04); },
    ding: () => { tone(1320, 1320, 0.25, "sine", 0.12); tone(1760, 1760, 0.3, "sine", 0.1, 0.09); },
    poof: () => noise(0.4, 1400, 250, 0.26, "lowpass"),
    tick: () => tone(1050, 1000, 0.05, "square", 0.05),
    count: () => tone(660, 660, 0.14, "triangle", 0.18),
    go: () => { tone(880, 1320, 0.35, "triangle", 0.2); noise(0.25, 900, 3000, 0.15); },
    combo: (lv = 1) => [0, 1, 2].forEach((i) => tone(660 * Math.pow(1.26, i + lv - 1), 660 * Math.pow(1.26, i + lv - 1), 0.16, "triangle", 0.13, i * 0.065)),
    stage: () => { tone(440, 880, 0.3, "triangle", 0.14); tone(660, 1320, 0.35, "triangle", 0.12, 0.12); },
    stamp: () => { tone(130, 55, 0.3, "sine", 0.5); noise(0.09, 1200, 300, 0.3, "lowpass"); },
    end: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.22, "triangle", 0.12, i * 0.09)),
  };
  return {
    init, get on() { return on; },
    toggle() { on = !on; try { localStorage.setItem("game-sound", on ? "on" : "off"); } catch (e) {} if (on) init(); return on; },
    play(name, arg) { if (!on || !ctx) return; try { SOUNDS[name](arg); } catch (e) {} },
  };
})();

// ----- the bamboo forest, drawn once (seeded so it looks the same every time) -----
function bambooForest() {
  let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const leaf = (x, y, ang, len, col) => `<path d="M0 0 Q${len * 0.45} ${-len * 0.13} ${len} 0 Q${len * 0.45} ${len * 0.13} 0 0Z" fill="${col}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})"/>`;
  function stalk(x, w, lean, cols, leafCol, leafy, H = 760) {
    const top = -40, id = `bg${Math.floor(R() * 1e9)}`;
    let g = `<g transform="rotate(${lean.toFixed(2)} ${x} ${H})">`;
    g += `<rect x="${x - w / 2}" y="${top}" width="${w}" height="${H - top}" fill="url(#${cols})"/>`;
    let y = H - 40 - R() * 60;
    while (y > top + 20) {
      g += `<rect x="${x - w / 2 - 1.5}" y="${y.toFixed(1)}" width="${w + 3}" height="${Math.max(2, w * 0.14).toFixed(1)}" rx="1.5" fill="rgba(20,50,20,.35)"/>`;
      g += `<rect x="${x - w / 2 - 1}" y="${(y - 2).toFixed(1)}" width="${w + 2}" height="1.6" fill="rgba(255,255,255,.25)"/>`;
      if (leafy && R() < 0.42) { const side = R() < 0.5 ? -1 : 1, n = 2 + Math.floor(R() * 3); for (let i = 0; i < n; i++) g += leaf(x + side * w * 0.4, y, side < 0 ? 180 + 15 + R() * 40 : -15 - R() * 40, 30 + R() * 34 + w, leafCol); }
      y -= 70 + R() * 70 + w;
    }
    return g + "</g>";
  }
  const grads = `<defs>
    <linearGradient id="bgFar" x1="0" x2="1"><stop offset="0" stop-color="#C3DCB6"/><stop offset=".5" stop-color="#D6E8CB"/><stop offset="1" stop-color="#B8D3AA"/></linearGradient>
    <linearGradient id="bgMid" x1="0" x2="1"><stop offset="0" stop-color="#7BAA68"/><stop offset=".35" stop-color="#A7CC8F"/><stop offset="1" stop-color="#6E9C5C"/></linearGradient>
    <linearGradient id="bgNear" x1="0" x2="1"><stop offset="0" stop-color="#2F5E2E"/><stop offset=".3" stop-color="#5E9A4F"/><stop offset=".55" stop-color="#447C3C"/><stop offset="1" stop-color="#244A24"/></linearGradient>
  </defs>`;
  let far = "", mid = "", nearL = "", nearR = "";
  for (let i = 0; i < 26; i++) far += stalk(20 + i * 50 + R() * 30, 8 + R() * 6, (R() - 0.5) * 3, "bgFar", "#BBD6AC", R() < 0.5);
  for (let i = 0; i < 11; i++) mid += stalk(40 + i * 120 + R() * 60, 14 + R() * 8, (R() - 0.5) * 4, "bgMid", "#86B672", true);
  for (let i = 0; i < 3; i++) nearL += stalk(10 + i * 62 + R() * 20, 26 + R() * 12, (R() - 0.3) * 4, "bgNear", "#4D8A43", true);
  for (let i = 0; i < 3; i++) nearR += stalk(1110 + i * 64 + R() * 20, 26 + R() * 12, (R() - 0.7) * 4, "bgNear", "#4D8A43", true);
  const svg = (inner, cls) => `<svg class="gs-bgl ${cls}" viewBox="0 0 1280 720" preserveAspectRatio="none">${grads}${inner}</svg>`;
  const leaves = Array.from({ length: 8 }, (_, i) => `<i class="gs-fall" style="left:${(8 + i * 12 + R() * 6).toFixed(1)}%;animation-duration:${(9 + R() * 8).toFixed(1)}s,${(2.4 + R() * 1.6).toFixed(1)}s;animation-delay:${(-R() * 14).toFixed(1)}s,0s"><svg viewBox="0 0 40 14"><path d="M0 7 Q18 0 40 7 Q18 14 0 7Z" fill="${i % 2 ? "#6FA85C" : "#9CC77F"}"/></svg></i>`).join("");
  return `<div class="gs-bg"><div class="gs-sky"></div><div class="gs-rays"></div>${svg(far, "far")}<div class="gs-mist m1"></div>${svg(mid, "mid")}${svg(nearL, "nearL")}${svg(nearR, "nearR")}<div class="gs-mist m2"></div>${leaves}</div>`;
}

function mountGame(host, G) {
  const LIDK = typeof LID === "string" ? LID : "lesson";
  const PBKEY = `${LIDK}-game`, store = (() => { try { return JSON.parse(localStorage.getItem(PBKEY)) || {}; } catch (e) { return {}; } })();
  if (typeof store.pb === "number") store.pb = { 120: store.pb };
  store.pb = store.pb || {};
  const saveStore = () => { try { localStorage.setItem(PBKEY, JSON.stringify(store)); } catch (e) {} };
  const K = (t) => katex.renderToString(t, { throwOnError: false });
  const W = 1280, H = 720;
  let WARN = 3;
  // per stage: rise, hang and fall times (s), spawn gap (s), max lines in the air, rule length (s), hint shown for (s)
  const PACE = [
    { rise: 0.85, hang: 2.3, fall: 0.8, gap: 1.55, max: 2, ruleLen: 15, hint: true },
    { rise: 0.75, hang: 2.0, fall: 0.75, gap: 1.3, max: 3, ruleLen: 13, hint: true },
    { rise: 0.68, hang: 1.7, fall: 0.7, gap: 1.08, max: 4, ruleLen: 11, hint: false },
    { rise: 0.62, hang: 1.45, fall: 0.65, gap: 0.92, max: 5, ruleLen: 10, hint: false },
  ];
  let dur = (() => { try { return +localStorage.getItem("game-dur") || 180; } catch (e) { return 180; } })();
  const ICON = { sound: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', mute: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' };
  host.innerHTML = `<div class="gs-wrap"><div class="gs-scaler"><div class="gs-field">
    ${bambooForest()}
    <div class="gs-banner" data-banner hidden></div>
    <div class="gs-hud"><div class="gs-brand">${esc(G.title)}</div>
      <div class="gs-stat"><small>Time</small><b data-time>3:00</b></div><div class="gs-stat"><small>Score</small><b data-score>0</b></div>
      <div class="gs-stat"><small>Streak</small><b data-streak>×1</b></div><div class="gs-stat"><small>Accuracy</small><b data-acc>–</b></div>
      <div class="gs-stat"><small>Strikes</small><span class="gs-strikes" data-strikes><i></i><i></i><i></i></span></div>
      <div class="gs-tools"><button data-a="sound" title="Sound" aria-label="Sound on or off">${SFX.on ? ICON.sound : ICON.mute}</button><button data-a="pause" title="Pause" aria-label="Pause">❚❚</button><button data-a="full" title="Full screen" aria-label="Full screen">⛶</button></div></div>
    <div class="gs-rule" data-rule hidden><div class="gs-board" data-board></div></div>
    <div class="gs-stage" data-stagebar hidden><span data-stagename></span><div class="gs-bar"><div data-stagefill></div></div></div>
    <div class="gs-tiles" data-tiles></div><div class="gs-fx" data-fx></div>
    <canvas class="gs-trail" width="${W}" height="${H}"></canvas>
    <div class="gs-hurt" data-hurt></div>
    <div class="gs-switch" data-switch hidden></div>
    <div class="gs-pops" data-pops></div>
    <div class="gs-over" data-over></div>
  </div></div></div>`;
  const $ = (q) => host.querySelector(q);
  const wrap = $(".gs-wrap"), scaler = $(".gs-scaler"), field = $(".gs-field"), tilesEl = $("[data-tiles]"), fxEl = $("[data-fx]"), over = $("[data-over]"), ruleEl = $("[data-rule]"), board = $("[data-board]"), sw = $("[data-switch]"), pops = $("[data-pops]");
  const cv = $(".gs-trail"), cx = cv.getContext("2d");
  let k = 1;
  const fit = () => { const r = wrap.getBoundingClientRect(); k = Math.min(r.width / W, r.height / H) || 1; scaler.style.transform = `translate(${(r.width - W * k) / 2}px, ${(r.height - H * k) / 2}px) scale(${k})`; };
  const ro = window.ResizeObserver ? new ResizeObserver(fit) : null; ro && ro.observe(wrap); fit();
  // Full screen: the game always fills the window (this works everywhere), and also asks for real full screen,
  // which some viewers (such as claude.ai or Google Sites) block. Esc or the ✕ button leaves.
  let realFs = false;
  function setMax(on) {
    wrap.classList.toggle("gs-max", on);
    document.documentElement.classList.toggle("gs-noscroll", on);
    const b = host.querySelector('[data-a="full"]'); if (b) { b.textContent = on ? "✕" : "⛶"; b.title = on ? "Exit full screen" : "Full screen"; }
    if (on && document.fullscreenElement !== wrap && wrap.requestFullscreen) wrap.requestFullscreen().catch(() => {});
    if (!on && document.fullscreenElement === wrap) document.exitFullscreen().catch(() => {});
    requestAnimationFrame(fit); setTimeout(fit, 200);
  }
  const onFs = () => {
    if (document.fullscreenElement === wrap) realFs = true;
    else if (realFs) { realFs = false; if (wrap.classList.contains("gs-max")) setMax(false); }
    requestAnimationFrame(fit);
  };
  const onEsc = (e) => { if (e.key === "Escape" && wrap.classList.contains("gs-max") && !realFs) setMax(false); };
  document.addEventListener("fullscreenchange", onFs); document.addEventListener("keydown", onEsc);
  const calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ----- state -----
  let S = null, raf = 0, last = 0;
  function newState(mode, stage, focus) {
    return { mode, round: dur, fixedStage: stage, focus: focus || [], t: 0, score: 0, shown: 0, streak: 0, bestStreak: 0, good: 0, bad: 0, missed: 0, strikes: 0, tiles: [], nextSpawn: 0.6,
      rule: null, ruleT: 0, warn: 0, nextRule: null, mistakes: [], misses: [], paused: false, over: false, stageMax: 0, lastStage: -1, freeze: 0, nj: {}, lastTick: -1 };
  }
  const stageLen = () => S.round / 4;
  const stageNow = () => (S.mode === "practice" ? S.fixedStage : Math.min(3, Math.floor(S.t / stageLen())));
  function ruleHTML(r, hint) {
    const tip = typeof G.hint === "function" ? G.hint(r) : "";
    return `<small>Slash lines</small><div><b class="${r.kind}">${esc(r.label)}</b> to ${K(r.refTex)}</div>${hint && tip ? `<button class="gs-hintbtn" data-a="hint" title="Show a hint">💡 Hint</button><div class="gs-hint" data-tip hidden>${tex(tip)}</div>` : ""}`;
  }
  const hintsOn = () => S && (S.mode === "practice" || PACE[stageNow()].hint);
  function setRule(r) { S.rule = r; S.ruleT = 0; ruleEl.hidden = false; board.classList.remove("dim"); board.innerHTML = ruleHTML(r, hintsOn()); }
  function hud() {
    const left = S.mode === "practice" ? null : Math.max(0, S.round - S.t);
    const tEl = $("[data-time]"); tEl.textContent = left === null ? "∞" : `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, "0")}`;
    tEl.classList.toggle("hurry", left !== null && left <= 10 && !S.over);
    const mult = S.streak >= 10 ? 3 : S.streak >= 5 ? 2 : 1;
    $("[data-streak]").innerHTML = `×${mult}${S.streak >= 3 ? ` <span class="gs-flame">${S.streak}</span>` : ""}`;
    const n = S.good + S.bad; $("[data-acc]").textContent = n ? `${Math.round((100 * S.good) / n)}%` : "–";
    $("[data-strikes]").innerHTML = S.mode === "practice" ? "<em>off</em>" : [0, 1, 2].map((i) => `<i class="${i < S.strikes ? "used" : ""}"></i>`).join("");
    const st = stageNow(); $("[data-stagebar]").hidden = false;
    $("[data-stagename]").textContent = `Stage ${st + 1} · ${G.stages[st].name}${S.mode === "practice" ? " · practice" : ""}`;
    $("[data-stagefill]").style.width = S.mode === "practice" ? "100%" : `${Math.min(100, ((S.t % stageLen()) / stageLen()) * 100)}%`;
  }
  // the score counts up rather than jumping
  function scoreTick(dt) {
    if (S.shown === S.score) return;
    const d = S.score - S.shown, step = Math.sign(d) * Math.max(1, Math.ceil(Math.abs(d) * dt * 10));
    S.shown = Math.abs(step) >= Math.abs(d) ? S.score : S.shown + step; $("[data-score]").textContent = S.shown;
  }
  const bump = (sel) => { const e = $(sel); e.classList.remove("bump"); void e.offsetWidth; e.classList.add("bump"); };

  // ----- particles and flashes, drawn on the canvas -----
  let P = [], flashes = [];
  function burst(x, y, kind, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = (kind === "spark" ? 260 : 160) + Math.random() * 260;
      P.push({ kind, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (kind === "leaf" ? 120 : 40), life: 0, max: kind === "spark" ? 0.35 + Math.random() * 0.2 : 0.8 + Math.random() * 0.5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12, s: kind === "ink" ? 5 + Math.random() * 9 : 6 + Math.random() * 6, col: kind === "leaf" ? (Math.random() < 0.5 ? "#6FBF5C" : "#A6D98A") : kind === "ink" ? "#C2323E" : kind === "chip" ? (Math.random() < 0.5 ? "#C9944F" : "#8C5E2A") : "#FFFFFF" });
    }
  }
  function flashLine(a, b, cxp, cyp) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, L = 190;
    flashes.push({ x0: cxp - ux * L, y0: cyp - uy * L, x1: cxp + ux * L, y1: cyp + uy * L, life: 0 });
  }
  function drawFX(now, dt) {
    cx.clearRect(0, 0, W, H);
    // blade trail: a soft glow with a bright core
    pts = pts.filter((p) => now - p.t < 150);
    if (pts.length >= 2) {
      const poly = (wmul) => { const L = [], Rr = []; pts.forEach((p, i) => { const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)], ddx = q.x - o.x, ddy = q.y - o.y, d = Math.hypot(ddx, ddy) || 1, w = wmul * (1 - (now - p.t) / 150) * Math.sin((Math.PI * (i + 1)) / (pts.length + 1)) + 0.4; L.push([p.x - (ddy / d) * w, p.y + (ddx / d) * w]); Rr.push([p.x + (ddy / d) * w, p.y - (ddx / d) * w]); }); cx.beginPath(); cx.moveTo(...L[0]); L.forEach((p) => cx.lineTo(...p)); Rr.reverse().forEach((p) => cx.lineTo(...p)); cx.closePath(); cx.fill(); };
      cx.save(); cx.shadowColor = "rgba(150,255,235,.95)"; cx.shadowBlur = 22; cx.fillStyle = "rgba(170,255,240,.45)"; poly(15); cx.restore();
      cx.fillStyle = "#FFFFFF"; poly(6);
    }
    flashes = flashes.filter((f) => (f.life += dt) < 0.22);
    for (const f of flashes) { const u = f.life / 0.22; cx.save(); cx.globalAlpha = 1 - u; cx.strokeStyle = f.teal ? "#C9FFF8" : "#fff"; cx.shadowColor = f.teal ? "#3FE6D4" : "#BFFFF2"; cx.shadowBlur = 16; cx.lineWidth = 7 * (1 - u) + 1; cx.lineCap = "round"; cx.beginPath(); cx.moveTo(f.x0, f.y0); cx.lineTo(f.x1, f.y1); cx.stroke(); cx.restore(); }
    P = P.filter((p) => (p.life += dt) < p.max);
    for (const p of P) {
      const u = p.life / p.max; p.vy += (p.kind === "spark" ? 500 : p.kind === "leaf" ? 220 : 700) * dt; p.vx *= p.kind === "leaf" ? 0.97 : 0.99; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      cx.save(); cx.globalAlpha = 1 - u * u;
      if (p.kind === "spark") { cx.strokeStyle = "#FFF7C2"; cx.shadowColor = "#FFE66D"; cx.shadowBlur = 10; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); cx.stroke(); }
      else if (p.kind === "leaf") { cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.col; cx.beginPath(); cx.ellipse(0, 0, p.s * 1.6, p.s * 0.55, 0, 0, Math.PI * 2); cx.fill(); }
      else if (p.kind === "chip") { cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.col; cx.fillRect(-p.s, -p.s * 0.35, p.s * 2, p.s * 0.7); }
      else { cx.fillStyle = p.col; cx.beginPath(); cx.arc(p.x, p.y, p.s * (1 - u * 0.4), 0, Math.PI * 2); cx.fill(); }
      cx.restore();
    }
  }
  function shake(power) { if (calm) return; const p = power; field.animate([{ translate: "0 0" }, { translate: `${-p}px ${p * 0.6}px` }, { translate: `${p * 0.8}px ${-p * 0.5}px` }, { translate: `${-p * 0.5}px ${p * 0.3}px` }, { translate: "0 0" }], { duration: 260 + p * 10 }); }
  function hurt() { $("[data-hurt]").animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 480, easing: "ease-out" }); }
  function pop(text, cls, y = 300) {
    const e = document.createElement("div"); e.className = `gs-pop ${cls || ""}`; e.textContent = text; e.style.top = `${y}px`; pops.appendChild(e); setTimeout(() => e.remove(), 1300);
  }

  // ----- tiles -----
  function spawn() {
    const st = stageNow(), trapRate = G.stages[st].trap, Pc = PACE[st];
    if (S.tiles.filter((t) => !t.dead).length >= Pc.max) return;
    const warm = S.mode === "round" && S.t < 7;
    let tile, tries = 0;
    do { tile = G.makeTile(S.rule, st, warm || Math.random() >= trapRate, S.focus); tries++; } while (tries < 8 && S.tiles.some((t) => !t.dead && t.tex === tile.tex));
    const el = document.createElement("div"); el.className = "gs-tile"; el.innerHTML = K(tile.tex); tilesEl.appendChild(el);
    const w = el.offsetWidth, h = el.offsetHeight;
    let x0 = 0, bestGap = -1;
    for (let i = 0; i < 8; i++) { const cand = 150 + Math.random() * (W - 300 - w), gap = Math.min(9999, ...S.tiles.filter((o) => !o.dead).map((o) => Math.abs(o.x + o.w / 2 - (cand + w / 2)) - (o.w + w) / 2)); if (gap > bestGap) { bestGap = gap; x0 = cand; } if (gap > 40) break; }
    const apex = 222 + Math.random() * 150, vx = ((W / 2 - (x0 + w / 2)) / W) * 70 + (Math.random() - 0.5) * 30;
    Object.assign(tile, { el, w, h, x0, x: x0, y: H + 20, apex, vx, age: 0, rot: (Math.random() - 0.5) * 16, vr: (Math.random() < 0.5 ? -1 : 1) * (18 + Math.random() * 30), dead: false, ruleAt: S.rule, P: Pc, pvx: 0, pvy: 0 });
    S.tiles.push(tile); SFX.play("pop");
  }
  const easeOut = (u) => 1 - Math.pow(1 - u, 3), easeIn = (u) => u * u;
  function moveTile(t, dt) {
    t.age += dt; const { rise, hang, fall } = t.P, px = t.x, py = t.y;
    if (t.age < rise) { t.y = H + 20 + (t.apex - H - 20) * easeOut(t.age / rise); t.rot += t.vr * dt * 1.2; }
    else if (t.age < rise + hang) { const u = (t.age - rise) / hang; t.y = t.apex + 30 * Math.pow(u, 1.6); t.rot += t.vr * dt * 0.12; }
    else { const u = Math.min(1, (t.age - rise - hang) / fall); t.y = t.apex + 30 + (H + 80 - t.apex - 30) * easeIn(u); t.rot += t.vr * dt * 0.8; }
    t.x = t.x0 + t.vx * t.age;
    if (dt > 0) { t.pvx = (t.x - px) / dt; t.pvy = (t.y - py) / dt; }
    // settle the tilt so the equation is easy to read while it hangs
    if (t.age > rise && t.age < rise + hang) t.rot *= Math.pow(0.04, dt);
    t.el.style.transform = `translate(${t.x}px, ${t.y}px) rotate(${t.rot}deg) scale(${t.age < 0.15 ? 0.7 + 2 * t.age : 1})`;
    return t.age >= rise + hang + fall;
  }
  function badge(x, y, ok, big, small) {
    const b = document.createElement("div"); b.className = `gs-badge ${ok ? "ok" : "bad"}`;
    b.innerHTML = `<b>${esc(big)}</b><span>${esc(small)}</span>`;
    let top = Math.max(210, y - 70); const left = Math.min(W - 340, Math.max(10, x));
    for (const o of fxEl.querySelectorAll(".gs-badge")) { const ol = parseFloat(o.style.left), ot = parseFloat(o.style.top); if (Math.abs(ol - left) < 330 && Math.abs(ot - top) < 62) top = Math.max(70, ot - 66); }
    b.style.left = `${left}px`; b.style.top = `${top}px`; fxEl.appendChild(b);
    setTimeout(() => b.remove(), ok ? 1300 : 2600);
  }
  let FX = [];
  // split the card along the actual swipe
  function halves(t, ok, a, b) {
    const cxm = t.x + t.w / 2, cym = t.y + t.h / 2, rr = (-t.rot * Math.PI) / 180, co = Math.cos(rr), si = Math.sin(rr);
    const loc = (p) => { const dx = p.x - cxm, dy = p.y - cym; return [dx * co - dy * si + t.w / 2, dx * si + dy * co + t.h / 2]; };
    const A = loc(a), B = loc(b), dx = B[0] - A[0], dy = B[1] - A[1];
    const side = (p) => (p[0] - A[0]) * dy - (p[1] - A[1]) * dx;
    const rect = [[0, 0], [t.w, 0], [t.w, t.h], [0, t.h]];
    const clip = (sg) => { const out = []; for (let i = 0; i < 4; i++) { const Pp = rect[i], Q = rect[(i + 1) % 4], sp = sg * side(Pp), sq = sg * side(Q); if (sp >= 0) out.push(Pp); if ((sp >= 0) !== (sq >= 0)) { const u = sp / (sp - sq); out.push([Pp[0] + (Q[0] - Pp[0]) * u, Pp[1] + (Q[1] - Pp[1]) * u]); } } return out; };
    const fdx = b.x - a.x, fdy = b.y - a.y, fl = Math.hypot(fdx, fdy) || 1, ux = fdx / fl, uy = fdy / fl;
    [1, -1].forEach((sg) => {
      const poly = clip(sg); if (poly.length < 3) return;
      const h = document.createElement("div"); h.className = `gs-tile gs-half ${ok ? "ok" : "bad"}`; h.innerHTML = t.el.innerHTML;
      h.style.clipPath = `polygon(${poly.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;
      fxEl.appendChild(h);
      const nx = -uy * sg, ny = ux * sg, push = 170, follow = 140;
      const p = { x: t.x, y: t.y, vx: t.pvx * 0.3 + nx * push + ux * follow, vy: Math.min(t.pvy, 0) * 0.2 + ny * push + uy * follow - 80, r: t.rot, vr: sg * (dx * dy >= 0 ? 1 : -1) * 90, life: 0 };
      const step = (dt) => { p.life += dt; p.vy += 1100 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; h.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg)`; h.style.opacity = String(p.life < 0.5 ? 1 : Math.max(0, 1 - (p.life - 0.5) / 0.55)); return p.life < 1.05; };
      FX.push({ step, el: h });
    });
  }
  let stroke = { id: 0, good: 0 };
  function slash(t, a, b) {
    if (t.dead || S.warn > 0 || S.over) return;
    t.dead = true; t.el.remove();
    const cxp = t.x + t.w / 2, cyp = t.y + t.h / 2;
    flashLine(a, b, cxp, cyp);
    if (t.ok) {
      S.good++; S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak); stroke.good++;
      const mult = S.streak >= 10 ? 3 : S.streak >= 5 ? 2 : 1, pts10 = 10 * mult; S.score += pts10;
      badge(t.x, t.y, true, `+${pts10}`, t.okText || "Correct ✓");
      burst(cxp, cyp, "spark", 14); burst(cxp, cyp, "leaf", 10);
      S.freeze = 0.045; shake(4); SFX.play("slice", S.streak); bump("[data-score]"); buddy("happy", undefined, 700);
      if (S.streak === 5) { pop("Combo ×2", "combo"); SFX.play("combo", 1); buddy("wink", undefined, 1200); }
      if (S.streak === 10) { pop("Combo ×3", "combo big"); SFX.play("combo", 2); }
      if (S.streak === 20) { pop("Unstoppable!", "combo big"); SFX.play("combo", 3); }
      if (stroke.good === 2) { S.score += 5; pop("Double slash +5", "multi", 380); }
      if (stroke.good === 3) { S.score += 10; pop("Triple slash +10", "multi", 380); }
    } else {
      S.bad++; S.streak = 0; S.score = Math.max(0, S.score - 20);
      if (S.mode !== "practice") S.strikes++;
      S.mistakes.push({ tex: t.tex, rule: `${t.ruleAt.label.toLowerCase()} to`, ruleTex: t.ruleAt.refTex, why: t.why, trap: t.trap });
      badge(t.x, t.y, false, S.mode === "practice" ? "Not this one" : "−20 · Strike", t.why);
      burst(cxp, cyp, "ink", 16); S.freeze = 0.09; shake(12); hurt(); SFX.play("wrong"); buddy(S.strikes >= 3 ? "dizzy" : "panic", undefined, 1400);
    }
    halves(t, t.ok, a, b);
    hud();
    if (S.strikes >= 3) setTimeout(end, 800);
  }
  // ----- input: swipe or tap -----
  let down = false, pts = [], lastP = null, swooshAt = 0;
  const toField = (e) => { const r = field.getBoundingClientRect(); return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k, t: performance.now() }; };
  const hitTile = (t, a, b) => {
    const x0 = t.x + 6, y0 = t.y + 6, x1 = t.x + t.w - 6, y1 = t.y + t.h - 6;
    if (Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5) return a.x > x0 && a.x < x1 && a.y > y0 && a.y < y1;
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
      const back = pts.length > 3 ? pts[Math.max(0, pts.length - 6)] : a;
      const start = Math.hypot(b.x - back.x, b.y - back.y) > 4 ? back : { x: b.x - 30, y: b.y + 10 };
      slash(t, start, b);
    }
  }
  field.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, input, a, .gs-card")) return;
    if (!S || S.over || S.paused) return;
    e.preventDefault(); field.setPointerCapture(e.pointerId); down = true; stroke = { id: stroke.id + 1, good: 0 };
    const p = toField(e); pts = [p]; lastP = p; cutAlong(p, p);
  });
  field.addEventListener("pointermove", (e) => {
    if (!down) return; const p = toField(e); pts.push(p);
    const sp = Math.hypot(p.x - lastP.x, p.y - lastP.y) / Math.max(1, p.t - lastP.t);
    if (sp > 1.4 && p.t - swooshAt > 220) { swooshAt = p.t; SFX.play("swoosh"); }
    cutAlong(lastP, p); lastP = p;
  });
  const up = () => { down = false; };
  field.addEventListener("pointerup", up); field.addEventListener("pointercancel", up);

  // ----- the robot samurai: rockets in, draws his sword, slices the old sign in half, a new sign drops in, poses, blasts off -----
  const ROBOT = `/*ROBOT_SVG*/`;
  // ----- the real robot footage (from the Veo clip, green screen removed). The drawn robot is the backup. -----
  // moves in the clip, in seconds: raise and slash, thumbs-up wink, panic, happy jump, proud idle
  const MV = { slash: [0.4, 2.35], hitAt: 1.28, thumbs: [2.55, 3.12], panic: [3.3, 4.05], jump: [4.1, 5.3], idle: [5.5, 7.9] };
  // The robot's moves are frames taken from the Veo footage (green screen removed), played like a flipbook on a canvas.
  // They are ordinary pictures, so they work where video is blocked. The drawn robot is the backup if pictures fail too.
  const SM = ROBOT_META;
  let VID = null;   // set to true once the frames have loaded
  function probeVideo() {
    if (window.__robotProbe) return window.__robotProbe;
    window.__robotProbe = new Promise((resolve) => {
      if (!ROBOT_SHEET || ROBOT_SHEET.length < 1000) return resolve(null);
      const img = new Image(); let done = false;
      const fin = (ok) => { if (done) return; done = true; clearTimeout(t); window.__robotSheet = ok ? img : null; resolve(ok ? true : null); };
      const t = setTimeout(() => fin(false), 5000);
      img.onload = () => fin(img.naturalWidth > 0); img.onerror = () => fin(false);
      img.src = "data:image/webp;base64," + ROBOT_SHEET;
    });
    return window.__robotProbe;
  }
  const VIDS = new Set();
  function botHTML() { return VID ? `<canvas class="rb-vid" width="${SM.fw}" height="${SM.fh}"></canvas>` : ROBOT; }
  const frameAt = (t) => Math.max(0, Math.min(SM.n - 1, Math.round((t - SM.t0) * SM.fps)));
  function drawFrame(cv, k) {
    const img = window.__robotSheet; if (!cv || !img) return;
    const g = cv._g || (cv._g = cv.getContext("2d")), c = SM.cols;
    g.clearRect(0, 0, SM.fw, SM.fh); g.drawImage(img, (k % c) * SM.fw, Math.floor(k / c) * SM.fh, SM.fw, SM.fh, 0, 0, SM.fw, SM.fh);
    cv._k = k; cv.currentTime = k < SM.n ? SM.t0 + k / SM.fps : 99;
  }
  // play part of the footage (times in seconds of the original clip); loop it, hold the last frame, or run "then" at the end
  function playSeg(cv, [a, b], o = {}) {
    if (!cv) return;
    const list = a === MV.idle[0] ? SM.idle.slice() : (() => { const r = []; for (let k = frameAt(a); k <= frameAt(b); k++) r.push(k); return r; })();
    cv._seg = { list, i: 0, acc: 0, fps: (a === MV.idle[0] ? 3 : SM.fps) * (o.rate || 1), loop: !!o.loop, then: o.then || null };
    VIDS.add(cv); drawFrame(cv, list[0]);
  }
  function holdAt(cv, t) { if (!cv) return; cv._seg = null; drawFrame(cv, frameAt(t)); }
  function vidTick(dt) {
    for (const cv of VIDS) {
      if (!cv.isConnected) { VIDS.delete(cv); continue; }
      const sg = cv._seg; if (!sg) continue;
      if (S && S.paused && field.contains(cv) && !over.contains(cv)) continue;
      sg.acc += dt * sg.fps;
      while (sg.acc >= 1) {
        sg.acc -= 1; sg.i++;
        if (sg.i >= sg.list.length) { if (sg.loop) sg.i = 0; else { sg.i = sg.list.length - 1; cv._seg = null; drawFrame(cv, sg.list[sg.i]); if (sg.then) sg.then(); break; } }
        drawFrame(cv, sg.list[sg.i]);
      }
    }
  }
  const idle = (v) => playSeg(v, MV.idle, { loop: true });
  const EYES = ["normal", "blink", "determined", "happy", "wink", "panic", "dizzy"];
  function eyes(root, name) { if (!root) return; EYES.forEach((e) => { const g = root.querySelector(`.e-${e}`); if (g) g.setAttribute("opacity", e === name ? 1 : 0); }); }
  const part = (root, sel, on) => { const g = root && root.querySelector(sel); if (g) g.setAttribute("opacity", on ? 1 : 0); };
  let rb = null, halvesEls = [];
  const anim = (el, kf, o) => { const a = el.animate(kf, Object.assign({ fill: "forwards" }, o)); (S.nj.anims || (S.nj.anims = [])).push(a); return a; };
  function steamPuff(x, y, n = 4) { for (let i = 0; i < n; i++) smoke(x + (Math.random() - 0.5) * 30, y + Math.random() * 10, 0.55); }
  function smoke(x, y, scale = 1) {
    const c = document.createElement("i"); c.className = "gs-smoke"; const s = (34 + Math.random() * 30) * scale, a = Math.random() * Math.PI * 2, r = 20 + Math.random() * 26;
    c.style.left = `${x - s / 2}px`; c.style.top = `${y - s / 2}px`; c.style.width = c.style.height = `${s}px`; field.appendChild(c);
    c.animate([{ transform: "translate(0,0) scale(.3)", opacity: 0.95 }, { transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r * 0.6 + 14}px) scale(1.3)`, opacity: 0 }], { duration: 600 + Math.random() * 300, easing: "ease-out", fill: "forwards" }).onfinish = () => c.remove();
  }
  function newSignHTML() { return ruleHTML(S.nextRule, false); }
  // cut the hanging sign into two pieces along the slash and let them fall
  function splitSign() {
    const r = ruleEl.getBoundingClientRect(), f = field.getBoundingClientRect();
    [["polygon(0 0, 64% 0, 36% 100%, 0 100%)", -1], ["polygon(64% 0, 100% 0, 100% 100%, 36% 100%)", 1]].forEach(([clip, dir]) => {
      const h = ruleEl.cloneNode(true); h.removeAttribute("data-rule"); h.classList.add("gs-rule-half"); h.querySelector(".gs-board").removeAttribute("data-board"); h.querySelector(".gs-board").classList.remove("dim"); h.querySelectorAll("[data-a], [data-tip]").forEach((x) => x.remove());
      h.style.clipPath = clip; field.appendChild(h); halvesEls.push(h);
      anim(h, [{ translate: "0 0", rotate: "0deg", opacity: 1 }, { translate: `${dir * 70}px 40px`, rotate: `${dir * 14}deg`, opacity: 1, offset: 0.3 }, { translate: `${dir * 160}px 560px`, rotate: `${dir * 50}deg`, opacity: 1 }], { duration: 950, easing: "cubic-bezier(.4,0,.9,.6)" });
    });
    const cx0 = (r.left + r.width / 2 - f.left) / k, cy0 = (r.top + r.height / 2 - f.top) / k;
    burst(cx0, cy0, "chip", 22); burst(cx0, cy0, "spark", 14);
    ruleEl.style.visibility = "hidden";
  }
  function dropSign() {
    board.innerHTML = newSignHTML(); board.classList.remove("dim"); ruleEl.style.visibility = "";
    anim(ruleEl, [{ translate: "0 -260px" }, { translate: "0 14px", offset: 0.6 }, { translate: "0 -6px", offset: 0.8 }, { translate: "0 0" }], { duration: 520, easing: "cubic-bezier(.3,.8,.4,1)" });
    SFX.play("flip");
  }
  function robotStepVid(el) {
    const N = S.nj;
    if (!N.in) {
      N.in = true;
      rb = document.createElement("div"); rb.className = "gs-robot vid"; rb.innerHTML = botHTML(); field.appendChild(rb);
      const r = ruleEl.getBoundingClientRect(), f = field.getBoundingClientRect(); rb.style.left = `${Math.min(W - 330, (r.right - f.left) / k - 40)}px`;
      N.v = rb.querySelector("canvas"); holdAt(N.v, MV.slash[0]); SFX.play("leap"); buddy(null, true);
      anim(rb, [{ transform: "translate(60px, -460px) rotate(8deg)" }, { transform: "translate(0, 0) rotate(0deg) scale(1.1, .86)", offset: 0.82 }, { transform: "translate(0, 0) scale(.97, 1.04)", offset: 0.92 }, { transform: "translate(0, 0) scale(1)" }], { duration: 380, easing: "cubic-bezier(.5,0,.7,1)" });
    }
    if (!N.land && el > 0.33) { N.land = true; shake(6); SFX.play("stamp"); const b = rb.getBoundingClientRect(), f2 = field.getBoundingClientRect(); for (let i = 0; i < 6; i++) smoke((b.left + b.width * (0.25 + i * 0.1) - f2.left) / k, (b.bottom - f2.top) / k - 10, 0.6); }
    if (!N.go && el > 0.42) { N.go = true; SFX.play("shing"); playSeg(N.v, MV.slash, { rate: 1.15, then: () => playSeg(N.v, MV.thumbs, { rate: 1.15 }) }); }
    if (N.go && !N.slash && N.v && N.v.currentTime >= MV.hitAt) {
      N.slash = true; SFX.play("slice", 6);
      const r = ruleEl.getBoundingClientRect(), f = field.getBoundingClientRect(), x0 = (r.left + r.width * 0.68 - f.left) / k + 30, y0 = (r.top - f.top) / k - 24, x1 = (r.left + r.width * 0.32 - f.left) / k - 30, y1 = (r.bottom - f.top) / k + 26;
      flashes.push({ x0, y0, x1, y1, life: 0, teal: true }); splitSign();
    }
    if (!N.slash && el > 1.6) { N.slash = true; splitSign(); }
    if (!N.drop && el > 1.62) { N.drop = true; dropSign(); }
    if (!N.ding && el > 2.3) { N.ding = true; SFX.play("ding"); }
    if (!N.out && el > 2.8) {
      N.out = true; SFX.play("leap"); playSeg(N.v, MV.jump, { rate: 1.4 });
      const b = rb.getBoundingClientRect(), f2 = field.getBoundingClientRect(); for (let i = 0; i < 6; i++) smoke((b.left + b.width / 2 - f2.left) / k + (i - 2.5) * 14, (b.bottom - f2.top) / k - 8, 0.9);
      anim(rb, [{ transform: "translate(0,0)" }, { transform: "translate(0, 10px) scale(1.04, .92)", offset: 0.15 }, { transform: "translate(-30px, -640px)" }], { duration: 560, easing: "cubic-bezier(.5,0,.9,.4)" });
    }
  }
  function robotStep(el) {
    if (S.nj.vid === undefined) S.nj.vid = !!VID;
    if (S.nj.vid) return robotStepVid(el);
    const N = S.nj;
    if (calm) { if (!N.swap && el > 0.3) { N.swap = true; board.innerHTML = newSignHTML(); board.classList.remove("dim"); } return; }
    if (!N.in) {
      N.in = true; N.variant = Math.random() < 0.55 ? "thumbs" : "proud";
      rb = document.createElement("div"); rb.className = "gs-robot"; rb.innerHTML = ROBOT; field.appendChild(rb);
      const r = ruleEl.getBoundingClientRect(), f = field.getBoundingClientRect(); rb.style.left = `${Math.min(W - 220, (r.right - f.left) / k - 10)}px`;
      part(rb, ".rb-jets", true); eyes(rb, "normal"); SFX.play("leap"); buddy(null, true);
      anim(rb, [{ transform: "translate(520px, -40px) rotate(-14deg)" }, { transform: "translate(160px, -70px) rotate(-8deg)", offset: 0.5 }, { transform: "translate(0, 0) rotate(0deg) scale(1.12, .84)", offset: 0.86 }, { transform: "translate(0, 0) scale(.96, 1.05)", offset: 0.94 }, { transform: "translate(0, 0) scale(1)" }], { duration: 560, easing: "cubic-bezier(.25,.7,.4,1)" });
      N.trail = setInterval(() => { if (!rb || S.paused) return; const b = rb.getBoundingClientRect(), f2 = field.getBoundingClientRect(); smoke((b.left + b.width * 0.5 - f2.left) / k, (b.bottom - f2.top) / k - 8, 0.6); }, 60);
    }
    if (!N.land && el > 0.5) { N.land = true; clearInterval(N.trail); part(rb, ".rb-jets", false); eyes(rb, "determined"); shake(5); SFX.play("stamp"); const b = rb.getBoundingClientRect(), f2 = field.getBoundingClientRect(); steamPuff((b.left + b.width / 2 - f2.left) / k, (b.bottom - f2.top) / k - 10, 5); }
    if (!N.draw && el > 0.62) {
      N.draw = true; part(rb, ".rb-hilt", false); part(rb, ".rb-sword", true); SFX.play("shing");
      anim(rb.querySelector(".rb-arm"), [{ transform: "rotate(0deg)" }, { transform: "rotate(150deg)" }], { duration: 150, easing: "ease-out" });
    }
    if (!N.slash && el > 0.82) {
      N.slash = true; SFX.play("slice", 6);
      anim(rb.querySelector(".rb-arm"), [{ transform: "rotate(150deg)" }, { transform: "rotate(38deg)" }], { duration: 120, easing: "cubic-bezier(.6,0,.9,.6)" });
      anim(rb, [{ transform: "translate(0,0)" }, { transform: "translate(-26px, 6px)" }], { duration: 120, easing: "ease-out" });
      const r = ruleEl.getBoundingClientRect(), f = field.getBoundingClientRect(), x0 = (r.left + r.width * 0.68 - f.left) / k + 30, y0 = (r.top - f.top) / k - 24, x1 = (r.left + r.width * 0.32 - f.left) / k - 30, y1 = (r.bottom - f.top) / k + 26;
      flashes.push({ x0, y0, x1, y1, life: 0, teal: true });
      splitSign();
    }
    if (!N.drop && el > 1.08) { N.drop = true; dropSign(); }
    if (!N.pose && el > 1.35) {
      N.pose = true;
      part(rb, ".rb-sword", false); part(rb, ".rb-hilt", true);
      if (N.variant === "thumbs") {
        eyes(rb, "wink"); part(rb, ".rb-fist", false); part(rb, ".rb-thumb", true); rb.querySelector(".rb-thumb-in").setAttribute("transform", "rotate(-105)");
        anim(rb.querySelector(".rb-arm"), [{ transform: "rotate(38deg)" }, { transform: "rotate(105deg)" }], { duration: 180, easing: "ease-out" });
        SFX.play("ding");
      } else {
        eyes(rb, "happy"); SFX.play("ding");
        anim(rb.querySelector(".rb-arm"), [{ transform: "rotate(38deg)" }, { transform: "rotate(0deg)" }], { duration: 180, easing: "ease-out" });
        const b = rb.getBoundingClientRect(), f2 = field.getBoundingClientRect(); burst((b.left + b.width * 0.5 - f2.left) / k, (b.top + b.height * 0.25 - f2.top) / k, "spark", 10);
      }
      anim(rb.querySelector(".rb-all"), [{ transform: "translateY(0)" }, { transform: "translateY(-14px)", offset: 0.3 }, { transform: "translateY(0)", offset: 0.6 }, { transform: "translateY(-5px)", offset: 0.8 }, { transform: "translateY(0)" }], { duration: 620 });
    }
    if (!N.out && el > 2.25) {
      N.out = true; eyes(rb, "happy"); part(rb, ".rb-jets", true); SFX.play("leap");
      const b = rb.getBoundingClientRect(), f2 = field.getBoundingClientRect(); for (let i = 0; i < 6; i++) smoke((b.left + b.width / 2 - f2.left) / k + (i - 2.5) * 12, (b.bottom - f2.top) / k - 6, 0.9);
      anim(rb, [{ transform: "translate(-26px, 6px)" }, { transform: "translate(-26px, 14px) scale(1.05, .9)", offset: 0.15 }, { transform: "translate(-10px, -620px) scale(.95, 1.1)" }], { duration: 560, easing: "cubic-bezier(.5,0,.9,.4)" });
      N.trail = setInterval(() => { if (!rb || S.paused) return; const bb = rb.getBoundingClientRect(), f3 = field.getBoundingClientRect(); smoke((bb.left + bb.width / 2 - f3.left) / k, (bb.bottom - f3.top) / k - 8, 0.7); }, 50);
    }
  }
  function robotGone() {
    if (S && S.nj) clearInterval(S.nj.trail);
    if (rb) { rb.remove(); rb = null; }
    halvesEls.forEach((h) => h.remove()); halvesEls = [];
    ruleEl.style.visibility = ""; ruleEl.getAnimations().forEach((a) => a.cancel());
    if (S && !S.over) buddy(null, false);
  }
  // the small robot in the corner who reacts to every slash
  const buddyEl = document.createElement("div"); buddyEl.className = "gs-buddy"; buddyEl.innerHTML = botHTML(); field.appendChild(buddyEl);
  let buddyV = buddyEl.querySelector("canvas.rb-vid"); if (buddyV) idle(buddyV);
  let buddyT = 0, buddyMood = "normal";
  function buddy(mood, hide, hold = 900) {
    if (hide !== undefined) buddyEl.classList.toggle("away", hide);
    if (!mood) return;
    if (buddyV) { const m = { happy: MV.thumbs, wink: MV.jump, panic: MV.panic, dizzy: MV.panic }[mood]; if (m) playSeg(buddyV, m, { rate: mood === "happy" ? 1.3 : 1.1, then: () => idle(buddyV) }); return; }
    buddyMood = mood; eyes(buddyEl, mood); part(buddyEl, ".rb-steam", mood === "panic"); buddyT = hold / 1000;
    buddyEl.animate([{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }], { duration: 300 });
  }
  function buddyTick(dt) {
    if (buddyV) return;
    if (buddyT > 0) { buddyT -= dt; if (buddyT <= 0) { const late = S && S.mode !== "practice" && S.round - S.t <= 10; eyes(buddyEl, late ? "determined" : "normal"); part(buddyEl, ".rb-steam", false); buddyMood = "normal"; } return; }
    if (Math.random() < dt * 0.35) { eyes(buddyEl, "blink"); setTimeout(() => { if (buddyMood === "normal") eyes(buddyEl, S && S.mode !== "practice" && S.round - S.t <= 10 ? "determined" : "normal"); }, 130); }
  }
  eyes(buddyEl, "normal");

  // ----- stage banner -----
  function stageBanner(st) {
    const b = $("[data-banner]"); b.hidden = false; b.innerHTML = `<small>Stage ${st + 1}</small><b>${esc(G.stages[st].name)}</b>`;
    SFX.play("stage");
    b.animate([{ transform: "translateX(-110%) skewX(-12deg)", opacity: 1 }, { transform: "translateX(0) skewX(-12deg)", offset: 0.22 }, { transform: "translateX(2%) skewX(-12deg)", offset: 0.8, opacity: 1 }, { transform: "translateX(110%) skewX(-12deg)", opacity: 1 }], { duration: 1700, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => { b.hidden = true; };
  }

  // ----- loop -----
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    vidTick(dt);
    FX = FX.filter((f) => { const alive = f.step(dt); if (!alive) f.el.remove(); return alive; });
    drawFX(now, dt);
    if (!S || S.paused || S.over) return;
    scoreTick(dt); buddyTick(dt);
    if (S.freeze > 0) { S.freeze -= dt; return; }
    S.t += dt; S.ruleT += dt;
    const st = stageNow(); S.stageMax = Math.max(S.stageMax, st);
    if (S.mode === "round" && st !== S.lastStage) { if (S.lastStage >= 0) stageBanner(st); S.lastStage = st; }
    if (S.mode !== "practice") {
      const left = S.round - S.t;
      if (left <= 10 && Math.ceil(left) !== S.lastTick) { S.lastTick = Math.ceil(left); SFX.play("tick"); }
      if (left <= 0) { end(); return; }
    }
    const hb = board.querySelector("[data-a=hint]"); if (hb && !hintsOn()) hb.remove();
    if (S.warn > 0) {
      S.warn -= dt; robotStep(WARN - S.warn);
      const n = Math.max(1, Math.ceil(S.warn)); const cEl = sw.querySelector(".gs-count"); if (cEl && cEl.textContent !== String(n)) cEl.textContent = n;
      if (S.warn <= 0) { sw.hidden = true; robotGone(); setRule(S.nextRule); S.nextSpawn = 0.3; }
    } else if (S.ruleT >= PACE[st].ruleLen && !(S.mode !== "practice" && S.t > S.round - WARN - 1)) {
      S.nextRule = G.makeRule(st, S.rule); S.warn = WARN; S.nj = {}; board.classList.add("dim");
      sw.hidden = false; sw.innerHTML = `<span>New rule in</span><b class="gs-count">${WARN}</b>`;
      S.tiles.forEach((t) => { if (!t.dead) { t.dead = true; t.el.classList.add("gs-frozen"); setTimeout(() => t.el.remove(), 600); } });
    } else {
      S.nextSpawn -= dt; if (S.nextSpawn <= 0) { spawn(); S.nextSpawn = PACE[st].gap * (0.8 + Math.random() * 0.4); }
    }
    for (const t of S.tiles) {
      if (t.dead) continue;
      if (moveTile(t, dt)) {
        t.dead = true; t.el.remove();
        if (t.ok) { S.missed++; S.streak = 0; S.misses.push({ tex: t.tex, why: t.missWhy || t.okText }); buddy("panic", undefined, 700); }
      }
    }
    S.tiles = S.tiles.filter((t) => !t.dead);
    if (Math.floor(S.t * 4) !== Math.floor((S.t - dt) * 4)) hud();
  }

  // ----- screens -----
  function card(html, cls = "") { over.className = `gs-over ${cls}`; over.innerHTML = `<div class="gs-card">${html}</div>`; over.hidden = false; }
  const durLabel = (d) => `${d / 60} minute${d === 60 ? "" : "s"}`;
  function startScreen() {
    clearInterval(pendingCd); S = null; ruleEl.hidden = true; $("[data-stagebar]").hidden = true; sw.hidden = true; robotGone(); buddy(null, true);
    const pb = store.pb[dur] || 0, bars = G.stages.map((s, i) => `<div><i style="height:${14 + s.trap * 70}px">${Math.round(s.trap * 100)}%</i><b>Stage ${i + 1} · ${esc(s.name)}</b><span>${tex(s.desc)}</span></div>`).join("");
    card(`<div class="gs-card-robot">${botHTML()}</div><div class="gs-kick">${esc(G.kicker)}</div><h1>${esc(G.title)}</h1>
      <p class="gs-lead">Lines fly up through the bamboo. Slash only the ones that follow the rule. The robot samurai keeps slicing the sign and changing the rule, so keep reading the gradient.</p>
      <div class="gs-how"><div><b>1</b><span>Read the sign at the top: <em>parallel</em> or <em>perpendicular</em> to a line.</span></div>
      <div><b>2</b><span>Swipe through a line to slash it, or tap it. Let wrong lines fall. Slash two at once for a bonus.</span></div>
      <div><b>3</b><span>Accuracy beats speed. A wrong slash costs 20 points and a strike. Three strikes ends the round.</span></div></div>
      <div class="gs-ladder">${bars}</div><div class="gs-ladcap">Bars show the share of wrong lines in each stage. Each stage lasts a quarter of the round.</div>
      <div class="gs-go"><div class="gs-dur" role="group" aria-label="Round length">${[60, 120, 180].map((d) => `<button data-a="dur" data-d="${d}" class="${d === dur ? "on" : ""}">${d / 60} min</button>`).join("")}</div>
      <button class="primary" data-a="start">Start · ${durLabel(dur)}</button><button data-a="practice">Practice mode</button>
      <div class="gs-pb">Best (${dur / 60} min) <b>${pb}</b></div></div>
      <div class="gs-prac" data-prac hidden><span>Practice a stage (no timer, no strikes):</span>${G.stages.map((s, i) => `<button data-a="pstage" data-s="${i}">${i + 1} · ${esc(s.name)}</button>`).join("")}</div>`, "menu");
    over.dataset.bot = "menu";
    if (VID) { playSeg(over.querySelector(".gs-card-robot canvas.rb-vid"), MV.jump, { loop: true }); } else { const cr = over.querySelector(".gs-card-robot"); eyes(cr, "happy"); part(cr, ".rb-fist", false); part(cr, ".rb-thumb", true); cr.querySelector(".rb-arm").setAttribute("transform", "rotate(105 78 158)"); cr.querySelector(".rb-thumb-in").setAttribute("transform", "rotate(-105)"); }
  }
  let pendingCd = 0;
  function countdown(then) {
    const seq = ["3", "2", "1", "Slash!"]; let i = 0;
    const show = () => { card(`<div class="gs-cd ${i === 3 ? "go" : ""}">${seq[i]}</div>`, "gs-clear"); SFX.play(i === 3 ? "go" : "count"); };
    show();
    pendingCd = setInterval(() => { i++; if (i >= seq.length) { clearInterval(pendingCd); over.hidden = true; then(); } else show(); }, 620);
  }
  function begin(mode, stage, focus) {
    SFX.init(); clearInterval(pendingCd); tilesEl.innerHTML = ""; fxEl.innerHTML = ""; FX = []; P = []; robotGone(); buddy("normal", false);
    S = newState(mode, stage || 0, focus); setRule(G.makeRule(stageNow(), null)); hud(); $("[data-score]").textContent = "0";
    S.paused = true; countdown(() => { if (S) { S.paused = false; last = 0; } });
  }
  function rankFor(score, acc, round) {
    const perMin = score / (round / 60);
    const R = [[0, "Trainee"], [55, "Apprentice"], [110, "Blade"], [180, "Samurai"], [260, "Gradient Master"]];
    let r = R.filter(([min]) => perMin >= min).pop()[1];
    if (acc < 80 && (r === "Samurai" || r === "Gradient Master")) r = "Blade";
    return r;
  }
  function end() {
    if (!S || S.over) return;
    S.over = true; S.tiles.forEach((t) => t.el.remove()); S.tiles = []; sw.hidden = true; robotGone(); buddy(null, true); S.shown = S.score; hud(); $("[data-score]").textContent = S.score;
    const n = S.good + S.bad, acc = n ? Math.round((100 * S.good) / n) : 0, timed = S.mode === "round";
    let isPB = false;
    if (timed) { store.plays = (store.plays || 0) + 1; if (S.score > (store.pb[S.round] || 0)) { store.pb[S.round] = S.score; isPB = S.score > 0; } store.last = { score: S.score, acc, stage: S.stageMax + 1, round: S.round, at: Date.now() }; saveStore(); }
    const seen = new Set(), mis = S.mistakes.filter((m) => !seen.has(m.tex) && seen.add(m.tex)).slice(0, 5);
    const rows = mis.map((m) => `<tr><td>${K(m.tex)}</td><td>${esc(m.rule[0].toUpperCase() + m.rule.slice(1))} ${K(m.ruleTex)}</td><td>${esc(m.why)}</td></tr>`).join("");
    const missTxt = S.missed ? `<p class="gs-missed"><b>${S.missed} correct line${S.missed > 1 ? "s" : ""} fell.</b> ${S.misses.slice(0, 2).map((m) => `${K(m.tex)}: ${esc(m.why)}`).join(" ")}</p>` : "";
    const reason = S.strikes >= 3 ? "Three strikes" : timed ? "Time's up" : "Practice ended";
    const focus = [...new Set(S.mistakes.map((m) => m.trap).filter(Boolean))];
    const nm = (() => { try { return localStorage.getItem("game-name") || ""; } catch (e) { return ""; } })();
    const rank = timed ? rankFor(S.score, acc, S.round) : "";
    card(`<div class="gs-card-robot res">${botHTML()}</div><div class="gs-rtop"><div><div class="gs-kick">${reason} · reached Stage ${S.stageMax + 1}</div><h2><span data-count>0</span> points${isPB ? ' <span class="gs-new">New personal best!</span>' : ""}</h2></div>
      ${rank ? `<div class="gs-stamp" data-stamp><small>Rank</small>${esc(rank)}</div>` : ""}
      <div class="gs-nums"><div><b>${n ? acc + "%" : "–"}</b><small>accuracy<br>(${S.good} of ${n} slashes)</small></div><div><b>${S.bestStreak}</b><small>best streak</small></div><div><b>${S.hints || 0}</b><small>hints used</small></div>${timed ? `<div><b>${store.pb[S.round] || 0}</b><small>best (${S.round / 60} min)</small></div>` : ""}</div></div>
      ${rows ? `<h3>Your wrong slashes</h3><table>${rows}</table>` : `<h3>No wrong slashes. ${n ? "Sharp reading." : ""}</h3>`}${missTxt}
      <div class="gs-go"><button class="primary" data-a="start">Play again</button>${focus.length ? `<button data-a="mistakes">Practise my mistakes</button>` : ""}<button data-a="home">Menu</button>
      ${timed ? `<span class="gs-send"><input data-name placeholder="Your name" value="${esc(nm)}" aria-label="Your name"><button data-a="send">Send score to class sheet</button></span>` : ""}</div><p class="gs-note" data-note></p>`);
    over.dataset.focus = JSON.stringify(focus); over.dataset.stage = String(Math.max(1, S.stageMax));
    over.dataset.bot = S.strikes >= 3 ? "panic" : (["Samurai", "Gradient Master"].includes(rank) || isPB) ? "jump" : "thumbs";
    if (VID) { const cv2 = over.querySelector(".gs-card-robot canvas.rb-vid"); if (over.dataset.bot === "thumbs") playSeg(cv2, MV.thumbs); else playSeg(cv2, MV[over.dataset.bot], { loop: true }); } else
    { const cr = over.querySelector(".gs-card-robot"), good = ["Samurai", "Gradient Master"].includes(rank) || isPB;
      if (S.strikes >= 3) { eyes(cr, "dizzy"); } else if (good) { eyes(cr, "happy"); } else { eyes(cr, "wink"); part(cr, ".rb-fist", false); part(cr, ".rb-thumb", true); cr.querySelector(".rb-arm").setAttribute("transform", "rotate(105 78 158)"); cr.querySelector(".rb-thumb-in").setAttribute("transform", "rotate(-105)"); } }
    over.dataset.result = JSON.stringify({ score: S.score, acc, stage: S.stageMax + 1, streak: S.bestStreak, round: S.round, rank });
    SFX.play("end");
    // count the score up, then stamp the rank
    const cEl = over.querySelector("[data-count]"), target = S.score, t0 = performance.now();
    const cnt = (now) => { const u = Math.min(1, (now - t0) / 900); cEl.textContent = Math.round(target * (1 - Math.pow(1 - u, 3))); if (u < 1) requestAnimationFrame(cnt); };
    requestAnimationFrame(cnt);
    const st = over.querySelector("[data-stamp]");
    if (st) setTimeout(() => { st.classList.add("on"); SFX.play("stamp"); if (!calm) shake(6); }, 1000);
  }
  function sendScore() {
    const note = over.querySelector("[data-note]"), name = (over.querySelector("[data-name]").value || "").trim(), R = JSON.parse(over.dataset.result || "{}");
    try { localStorage.setItem("game-name", name); } catch (e) {}
    const F = typeof GAMEFORM === "object" ? GAMEFORM : { url: "" };
    if (!F.url) { note.textContent = "Your teacher hasn't connected the class sheet yet. Your personal best is saved on this device."; return; }
    if (!name) { note.textContent = "Type your name first."; return; }
    const q = new URLSearchParams(); q.set(F.name, name); q.set(F.lesson, `${typeof L === "object" ? L.id : ""} ${G.title} (${R.round / 60} min)`); q.set(F.score, R.score); q.set(F.accuracy, `${R.acc}%`); q.set(F.stage, R.stage);
    window.open(`${F.url}?${q}`, "_blank", "noopener"); note.textContent = "A form has opened with your score filled in. Press Submit there.";
  }
  const pauseAnims = (on) => { ((S && S.nj && S.nj.anims) || []).forEach((x) => (on ? x.pause() : x.play())); };
  host.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-a]"); if (!b) return; e.stopPropagation();
    const a = b.dataset.a;
    if (["start", "pstage", "mistakes"].includes(a) && !document.fullscreenElement) wrap.scrollIntoView({ block: "end", behavior: "smooth" });
    if (a === "dur") { dur = +b.dataset.d; try { localStorage.setItem("game-dur", dur); } catch (e2) {} startScreen(); }
    if (a === "start") begin("round", 0);
    if (a === "practice") { const p = over.querySelector("[data-prac]"); if (p) p.hidden = !p.hidden; }
    if (a === "pstage") begin("practice", +b.dataset.s);
    if (a === "mistakes") begin("practice", +over.dataset.stage, JSON.parse(over.dataset.focus || "[]"));
    if (a === "home") startScreen();
    if (a === "hint" && S && !S.over) { const t = board.querySelector("[data-tip]"); if (t && t.hidden) { t.hidden = false; b.remove(); S.hints = (S.hints || 0) + 1; SFX.play("pop"); } }
    if (a === "send") sendScore();
    if (a === "sound") { const on = SFX.toggle(); b.innerHTML = on ? ICON.sound : ICON.mute; }
    if (a === "pause" && S && !S.over && over.hidden) { S.paused = !S.paused; pauseAnims(S.paused); b.textContent = S.paused ? "▶" : "❚❚"; if (S.paused) card(`<h2>Paused</h2><div class="gs-go"><button class="primary" data-a="resume">Resume</button>${S.mode === "practice" ? `<button data-a="endp">End practice</button>` : ""}<button data-a="home">Quit to menu</button></div>`); }
    if (a === "resume" && S) { S.paused = false; pauseAnims(false); last = 0; over.hidden = true; $('[data-a="pause"]').textContent = "❚❚"; }
    if (a === "endp" && S) { over.hidden = true; S.paused = false; end(); }
    if (a === "full") setMax(!wrap.classList.contains("gs-max"));
  });
  ["keydown", "wheel"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation()));
  const vis = () => { if (document.hidden && S && !S.over && !S.paused && over.hidden) $('[data-a="pause"]').click(); };
  document.addEventListener("visibilitychange", vis);
  startScreen();
  probeVideo().then((src) => {
    if (!src || !host.isConnected) return;
    VID = src; if (!calm) WARN = 3.4;
    buddyEl.innerHTML = botHTML(); buddyV = buddyEl.querySelector("canvas.rb-vid"); idle(buddyV);
    const cr = over.querySelector(".gs-card-robot"), mood = over.dataset.bot;
    if (cr && mood) { cr.innerHTML = botHTML(); const v = cr.querySelector("canvas.rb-vid"); if (mood === "menu") playSeg(v, MV.jump, { loop: true }); else if (mood === "thumbs") playSeg(v, MV.thumbs); else playSeg(v, MV[mood], { loop: true }); }
  });
  raf = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(raf); raf = 0; clearInterval(pendingCd); ro && ro.disconnect(); document.removeEventListener("visibilitychange", vis); document.removeEventListener("fullscreenchange", onFs); document.removeEventListener("keydown", onEsc); if (wrap.classList.contains("gs-max")) setMax(false); };
}
