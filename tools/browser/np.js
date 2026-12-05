// ---------- Notepads: one ruled notepad per question for written working, typed or handwritten ----------
// Saved in state.np[key] as { s: strokes, t: typed text, h: page height, v: version }. Strokes are { c: colour, w: width, p: [x, y, x, y, ...] }
// in page units (the page is 800 units wide). Teacher feedback arrives in state.npFb[key] = { text, mark, s, at, seen }.
const NP = (() => {
  const W = 800, TOP = 56, MARGIN = 78;
  const PAPERS = { white: "#FFFFFF", cream: "#FFFBEA", yellow: "#FFF5B8", blue: "#E3F0FF", green: "#E4F6E4", pink: "#FBE6EF", grey: "#EFEFEF" };
  const PENS = ["#1D2C7A", "#111111", "#1F7A4D", "#7A2BB5", "#B05A00", "#0B6E99"];
  const FONTS = { hand: "var(--hand), 'Comic Sans MS', cursive", clear: "var(--body), Arial, sans-serif", dys: "'Comic Sans MS', 'Comic Neue', Verdana, sans-serif" };
  const DEF = { pen: PENS[0], size: 3, paper: "cream", style: "lined", gap: 40, font: "hand", text: 1, left: false };
  const set = () => Object.assign({}, DEF, state.npSet || {});
  const pad = (key) => state.np && state.np[key];
  const has = (key) => { const d = pad(key); return !!(d && ((d.s && d.s.length) || (d.t && d.t.trim()))); };
  (() => { const st = document.createElement("style"); st.textContent = `
.npbtn { float: right; margin: -2px 0 4px 8px; font: 800 13px var(--body); padding: 4px 10px; border-radius: 20px; border: 2px solid var(--ink); background: #fff; color: var(--ink); cursor: pointer; position: relative; }
.npbtn.has { background: #EEF3FF; border-color: var(--blue); }
.npbtn .dot { position: absolute; top: -6px; right: -6px; min-width: 18px; height: 18px; border-radius: 9px; background: var(--red); color: #fff; font: 800 11px/18px var(--body); padding: 0 4px; }
.np-ov { position: fixed; inset: 0; z-index: 8500; background: rgba(20,24,40,.6); display: flex; justify-content: center; align-items: stretch; padding: 14px; }
.np-win { width: min(980px, 100%); display: flex; flex-direction: column; background: #EEE9DA; border: 2px solid var(--ink); border-radius: 12px; box-shadow: 6px 6px 0 var(--ink); overflow: hidden; }
.np-head { display: flex; align-items: center; gap: 10px; padding: 8px 12px; background: #fff; border-bottom: 2px solid var(--ink); }
.np-head b { font: 800 17px var(--body); flex: 1; min-width: 0; }
.np-q { padding: 8px 14px; background: #fff; border-bottom: 1px solid var(--line); font-size: 16px; line-height: 1.4; max-height: 22vh; overflow: auto; }
.np-q .svgwrap svg { max-height: 18vh; width: auto; }
.np-tools { display: flex; gap: 6px; padding: 8px 12px; flex-wrap: wrap; align-items: center; background: #F7F3E6; border-bottom: 1px solid #D8D0B8; }
.np-win.left .np-tools { flex-direction: row-reverse; }
.np-tools button, .np-head button { font: 800 14px var(--body); padding: 7px 11px; border-radius: 8px; border: 2px solid var(--ink); background: #fff; color: var(--ink); cursor: pointer; }
.np-tools button.on { background: var(--ink); color: #fff; }
.np-tools .sw { width: 26px; height: 26px; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 0 0 2px var(--ink); cursor: pointer; padding: 0; }
.np-tools .sw.on { box-shadow: 0 0 0 3px var(--blue); }
.np-tools .sp { flex: 1; }
.np-scroll { flex: 1; overflow: auto; padding: 18px; }
.np-page { position: relative; margin: 0 auto; width: 100%; max-width: 860px; border-radius: 4px; box-shadow: 0 2px 0 #D9D2BC, 0 4px 0 #F6F1E2, 0 5px 0 #D9D2BC, 3px 9px 18px rgba(35,38,74,.25); touch-action: none; }
.np-page::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: calc(var(--u) * 26px); background: repeating-linear-gradient(90deg, transparent 0 calc(var(--u) * 30px), rgba(60,60,60,.55) calc(var(--u) * 30px) calc(var(--u) * 42px), transparent calc(var(--u) * 42px) calc(var(--u) * 54px)); -webkit-mask: radial-gradient(circle at 50% 60%, #000 45%, transparent 50%) 0 0 / calc(var(--u) * 54px) 100%; mask: radial-gradient(circle at 50% 60%, #000 45%, transparent 50%) 0 0 / calc(var(--u) * 54px) 100%; pointer-events: none; }
.np-page canvas { position: absolute; inset: 0; touch-action: none; }
.np-page textarea { position: absolute; border: 0; outline: 0; resize: none; background: transparent; padding: 0; margin: 0; overflow: hidden; white-space: pre-wrap; }
.np-page.mode-type textarea { z-index: 3; cursor: text; } .np-page.mode-type canvas.ink { pointer-events: none; }
.np-page:not(.mode-type) textarea { pointer-events: none; }
.np-more { display: block; margin: 14px auto 0; font: 800 14px var(--body); padding: 7px 14px; border-radius: 8px; border: 2px dashed var(--ink2); background: transparent; cursor: pointer; }
.np-fb { margin: 0 auto 14px; max-width: 860px; border: 2px solid #D93A3A; background: #FFF1F1; border-radius: 8px; padding: 10px 12px; font: 600 16px/1.4 var(--body); }
.np-fb b { color: #D93A3A; }
.np-set { position: absolute; right: 14px; top: 110px; z-index: 5; width: min(360px, calc(100% - 28px)); background: #fff; border: 2px solid var(--ink); border-radius: 10px; box-shadow: 4px 4px 0 var(--ink); padding: 12px 14px; font: 600 14px var(--body); display: flex; flex-direction: column; gap: 10px; }
.np-set .row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.np-set .row > span { width: 100%; font-weight: 800; }
.np-set button { font: 700 13px var(--body); padding: 5px 9px; border-radius: 6px; border: 2px solid var(--line); background: #fff; cursor: pointer; }
.np-set button.on { border-color: var(--ink); background: var(--ink); color: #fff; }
.np-saved { font: 700 12px var(--body); color: var(--muted); }
`; document.head.appendChild(st); })();

  function paperCSS(S, u) {
    const g = S.gap * u, top = TOP * u, col = S.style === "squared" ? "rgba(120,160,210,.45)" : "rgba(110,150,205,.75)";
    const lines = S.style === "plain" ? "" : S.style === "squared"
      ? `repeating-linear-gradient(180deg, transparent 0 ${g / 2 - 1}px, ${col} ${g / 2 - 1}px ${g / 2}px), repeating-linear-gradient(90deg, transparent 0 ${g / 2 - 1}px, ${col} ${g / 2 - 1}px ${g / 2}px),`
      : `linear-gradient(90deg, transparent ${MARGIN * u - 4}px, #E79A9A ${MARGIN * u - 4}px ${MARGIN * u - 2.5}px, transparent ${MARGIN * u - 2.5}px), repeating-linear-gradient(180deg, transparent 0 ${g - 1.5}px, ${col} ${g - 1.5}px ${g}px),`;
    return { background: `${lines} ${PAPERS[S.paper] || PAPERS.cream}`, pos: S.style === "lined" ? `0 0, 0 ${top}px` : "0 0, 0 0" };
  }
  // draw a notepad (and any teacher feedback) onto a canvas context, at scale k (page units → pixels)
  function paint(ctx, d, k, opts = {}) {
    const S = Object.assign({}, DEF, (opts.set || {})), h = (d && d.h) || 1000;
    if (opts.paper) {
      ctx.fillStyle = PAPERS[S.paper] || "#FFFBEA"; ctx.fillRect(0, 0, W * k, h * k);
      if (S.style !== "plain") { ctx.strokeStyle = "rgba(110,150,205,.7)"; ctx.lineWidth = Math.max(1, k);
        const g = S.style === "squared" ? S.gap / 2 : S.gap, y0 = S.style === "squared" ? 0 : TOP;
        for (let y = y0 + g; y < h; y += g) { ctx.beginPath(); ctx.moveTo(0, y * k); ctx.lineTo(W * k, y * k); ctx.stroke(); }
        if (S.style === "squared") for (let x = g; x < W; x += g) { ctx.beginPath(); ctx.moveTo(x * k, 0); ctx.lineTo(x * k, h * k); ctx.stroke(); }
        else { ctx.strokeStyle = "#E79A9A"; ctx.beginPath(); ctx.moveTo((MARGIN - 3) * k, 0); ctx.lineTo((MARGIN - 3) * k, h * k); ctx.stroke(); } }
    }
    const strokes = (list) => (list || []).forEach((s) => { const p = s.p; if (!p || p.length < 2) return; ctx.strokeStyle = s.c; ctx.lineWidth = s.w * k; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(p[0] * k, p[1] * k); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i] * k, p[i + 1] * k); if (p.length === 2) ctx.lineTo(p[0] * k + 0.1, p[1] * k); ctx.stroke(); });
    if (d && d.t && opts.text) { // typed text, wrapped onto the lines
      const fs = S.gap * 0.58 * S.text; ctx.fillStyle = d.tc || S.pen; ctx.font = `${fs * k}px ${S.font === "hand" ? "Kalam, 'Comic Sans MS', cursive" : S.font === "dys" ? "'Comic Sans MS', Verdana, sans-serif" : "Lexend, Arial, sans-serif"}`;
      let y = TOP + S.gap - S.gap * 0.28; const maxW = (W - MARGIN - 24) * k;
      for (const para of d.t.split("\n")) { let line = ""; for (const w of para.split(" ")) { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, (MARGIN + 6) * k, y * k); y += S.gap; line = w; } else line = t; } ctx.fillText(line, (MARGIN + 6) * k, y * k); y += S.gap; }
    }
    strokes(d && d.s);
    if (opts.fb && opts.fb.s) strokes(opts.fb.s);
  }
  function image(key, scale = 0.6, type = "image/jpeg") { // for the hand-in PDF
    const d = pad(key); if (!d) return null; const cv = document.createElement("canvas"), h = d.h || 1000; cv.width = W * scale; cv.height = h * scale;
    paint(cv.getContext("2d"), d, scale, { paper: true, text: true, set: state.npSet, fb: state.npFb && state.npFb[key] }); return cv.toDataURL(type, 0.8);
  }

  // ---- the notepad window ----
  function open(key, label, qHTML) {
    const S = set(); state.np = state.np || {};
    const d = state.np[key] || (state.np[key] = { s: [], t: "", h: 1000, v: 0 });
    const fb = state.npFb && state.npFb[key];
    const ov = document.createElement("div"); ov.className = "np-ov";
    ov.innerHTML = `<div class="np-win${S.left ? " left" : ""}" role="dialog" aria-label="Notepad">
      <div class="np-head"><b>📝 Notepad · ${esc(label)}</b><span class="np-saved" data-saved>Saved</span><button type="button" data-close>✓ Done</button></div>
      <div class="np-q">${qHTML || ""}</div>
      <div class="np-tools"><button type="button" data-tool="pen">✏️ Pen</button><button type="button" data-tool="type">⌨ Type</button><button type="button" data-tool="erase">🧽 Rubber</button>
        <span data-sw></span><button type="button" data-undo>↶ Undo</button><button type="button" data-clear>🗑 Clear</button><span class="sp"></span><button type="button" data-set>⚙ Settings</button></div>
      <div class="np-scroll">${fb && (fb.text || fb.mark) ? `<div class="np-fb"><b>Teacher:</b> ${fb.mark ? `<b>${fb.mark === "ok" ? "✓" : fb.mark === "no" ? "✗" : "½"}</b> ` : ""}${esc(fb.text || "")}</div>` : ""}<div class="np-page"><canvas class="fbl"></canvas><canvas class="ink"></canvas><textarea aria-label="Type your working" spellcheck="false"></textarea></div><button type="button" class="np-more" data-more>＋ More paper</button></div>
    </div>`;
    document.body.appendChild(ov);
    if (fb && !fb.seen) { fb.seen = Date.now(); save(); badges(); }
    const win = ov.querySelector(".np-win"), page = ov.querySelector(".np-page"), cv = ov.querySelector("canvas.ink"), fcv = ov.querySelector("canvas.fbl"), ta = ov.querySelector("textarea"), ctx = cv.getContext("2d");
    let tool = "pen", u = 1, hist = [], cur = null, erasing = false, saveT = null;
    const snap = () => JSON.stringify({ s: d.s, t: d.t });
    const push = () => { hist.push(snap()); if (hist.length > 40) hist.shift(); };
    const saved = (t) => (ov.querySelector("[data-saved]").textContent = t);
    function persist() { d.v = (d.v || 0) + 1; d.upd = Date.now(); saved("Saving…"); clearTimeout(saveT); saveT = setTimeout(() => { save(); saved("Saved"); sync(key); badges(); }, 600); }
    function layout() {
      const S2 = set(); u = page.clientWidth / W; page.style.setProperty("--u", u);
      page.style.height = d.h * u + "px"; const P = paperCSS(S2, u); page.style.background = P.background; page.style.backgroundPosition = P.pos;
      const k = window.devicePixelRatio || 1;
      [cv, fcv].forEach((c) => { c.width = page.clientWidth * k; c.height = d.h * u * k; c.style.width = page.clientWidth + "px"; c.style.height = d.h * u + "px"; });
      const fs = S2.gap * 0.58 * S2.text * u;
      Object.assign(ta.style, { left: (MARGIN + 6) * u + "px", top: (TOP + S2.gap * 0.18) * u + "px", width: (W - MARGIN - 24) * u + "px", height: (d.h - TOP - 10) * u + "px", fontSize: fs + "px", lineHeight: S2.gap * u + "px", fontFamily: FONTS[S2.font], color: d.tc || S2.pen });
      ta.value = d.t || ""; win.classList.toggle("left", !!S2.left); render();
    }
    function render() {
      const k = (window.devicePixelRatio || 1) * u;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); paint(ctx, d, k);
      const f2 = fcv.getContext("2d"); f2.setTransform(1, 0, 0, 1, 0, 0); f2.clearRect(0, 0, fcv.width, fcv.height); if (fb && fb.s) paint(f2, { s: fb.s }, k);
      if (cur && cur.p.length) paint(ctx, { s: [cur] }, k);
    }
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / r.width) * W * 2) / 2, Math.round(((e.clientY - r.top) / r.height) * d.h * 2) / 2]; };
    function eraseAt(x, y) { // rub out only the bits under the rubber, so work can be amended rather than restarted
      const R2 = (set().size * 3 + 10) ** 2; let changed = false; const out = [];
      for (const s of d.s) { let seg = []; const p = s.p;
        for (let i = 0; i < p.length; i += 2) { if ((p[i] - x) ** 2 + (p[i + 1] - y) ** 2 <= R2) { changed = true; if (seg.length > 2) out.push({ c: s.c, w: s.w, p: seg }); seg = []; } else seg.push(p[i], p[i + 1]); }
        if (seg.length >= 2) out.push({ c: s.c, w: s.w, p: seg }); }
      if (changed) { d.s = out; render(); }
      return changed;
    }
    cv.addEventListener("pointerdown", (e) => {
      if (tool === "type") return; e.preventDefault(); cv.setPointerCapture(e.pointerId); push(); const [x, y] = pos(e);
      if (tool === "erase") { erasing = true; if (!eraseAt(x, y)) hist.pop(); return; }
      const S2 = set(); cur = { c: S2.pen, w: S2.size, p: [x, y] }; render();
    });
    cv.addEventListener("pointermove", (e) => {
      if (erasing) { const [x, y] = pos(e); eraseAt(x, y); return; }
      if (!cur) return; const [x, y] = pos(e), n = cur.p.length; if ((cur.p[n - 2] - x) ** 2 + (cur.p[n - 1] - y) ** 2 > 2) { cur.p.push(x, y); render(); }
    });
    const end = () => { if (erasing) { erasing = false; persist(); return; } if (!cur) return; d.s.push(cur); cur = null; render(); persist(); };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    let typing = null; ta.addEventListener("input", () => { if (!typing) push(); clearTimeout(typing); typing = setTimeout(() => (typing = null), 1200); d.t = ta.value; d.tc = set().pen;
      // keep adding paper while they type
      if (ta.scrollHeight > ta.clientHeight - 4) { d.h += 400; layout(); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } persist(); });
    function setTool(t) { tool = t; ov.querySelectorAll("[data-tool]").forEach((b) => b.classList.toggle("on", b.dataset.tool === t)); page.classList.toggle("mode-type", t === "type"); cv.style.cursor = t === "erase" ? "cell" : "crosshair"; if (t === "type") ta.focus(); }
    function swatches() { const S2 = set(); ov.querySelector("[data-sw]").innerHTML = PENS.map((c) => `<button type="button" class="sw${c === S2.pen ? " on" : ""}" data-pen="${c}" style="background:${c}" aria-label="Pen colour"></button>`).join(""); ov.querySelectorAll("[data-pen]").forEach((b) => (b.onclick = () => { state.npSet = Object.assign(set(), { pen: b.dataset.pen }); save(); swatches(); ta.style.color = b.dataset.pen; if (tool === "erase") setTool("pen"); })); }
    ov.querySelectorAll("[data-tool]").forEach((b) => (b.onclick = () => setTool(b.dataset.tool)));
    ov.querySelector("[data-undo]").onclick = () => { const h = hist.pop(); if (!h) return; const o = JSON.parse(h); d.s = o.s; d.t = o.t; ta.value = d.t; render(); persist(); };
    ov.querySelector("[data-clear]").onclick = () => { if (!d.s.length && !d.t) return; if (!confirmIn(ov, "Clear everything on this notepad?", () => { push(); d.s = []; d.t = ""; ta.value = ""; render(); persist(); })) return; };
    ov.querySelector("[data-more]").onclick = () => { d.h += 500; layout(); persist(); ov.querySelector(".np-scroll").scrollBy({ top: 400, behavior: "smooth" }); };
    ov.querySelector("[data-set]").onclick = () => settings(ov, () => { layout(); swatches(); });
    const close = () => { clearTimeout(saveT); save(); sync(key); badges(); ov.remove(); removeEventListener("resize", layout); };
    ov.querySelector("[data-close]").onclick = close; ov.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    addEventListener("resize", layout); swatches(); setTool(d.t && !d.s.length ? "type" : "pen"); requestAnimationFrame(layout);
    return { close, d };
  }
  // a small yes/no box inside the notepad, instead of a browser dialog (those are blocked inside Google Sites)
  function confirmIn(ov, msg, yes) {
    const b = document.createElement("div"); b.className = "np-set"; b.style.top = "60px";
    b.innerHTML = `<div>${esc(msg)}</div><div class="row"><button type="button" class="on" data-y>Yes, clear it</button><button type="button" data-n>No</button></div>`;
    ov.querySelector(".np-win").appendChild(b); b.querySelector("[data-y]").onclick = () => { b.remove(); yes(); }; b.querySelector("[data-n]").onclick = () => b.remove(); return false;
  }
  function settings(ov, done) {
    const old = ov.querySelector(".np-set.cfg"); if (old) { old.remove(); return; }
    const b = document.createElement("div"); b.className = "np-set cfg";
    const row = (title, keyName, opts) => `<div class="row"><span>${title}</span>${opts.map(([v, t]) => `<button type="button" data-k="${keyName}" data-v="${v}" class="${String(set()[keyName]) === String(v) ? "on" : ""}">${t}</button>`).join("")}</div>`;
    b.innerHTML = row("Pen size", "size", [[2, "Thin"], [3, "Medium"], [5, "Thick"], [8, "Extra thick"]]) +
      row("Paper colour", "paper", Object.keys(PAPERS).map((p) => [p, `<i style="display:inline-block;width:12px;height:12px;border-radius:3px;border:1px solid #999;background:${PAPERS[p]};margin-right:4px;vertical-align:-1px"></i>${p[0].toUpperCase() + p.slice(1)}`])) +
      row("Paper", "style", [["lined", "Lined"], ["squared", "Squared"], ["plain", "Plain"]]) +
      row("Line spacing", "gap", [[32, "Narrow"], [40, "Normal"], [52, "Wide"], [64, "Extra wide"]]) +
      row("Typing font", "font", [["hand", "Handwriting"], ["clear", "Clear"], ["dys", "Easy-read"]]) +
      row("Typing size", "text", [[0.85, "Small"], [1, "Normal"], [1.2, "Large"]]) +
      row("Tools on the", "left", [["false", "Right-handed"], ["true", "Left-handed"]]) +
      `<div class="row"><button type="button" data-ok class="on">Done</button></div>`;
    ov.querySelector(".np-win").appendChild(b);
    b.querySelectorAll("[data-k]").forEach((x) => (x.onclick = () => { const v = x.dataset.v, k = x.dataset.k; state.npSet = Object.assign(set(), { [k]: k === "left" ? v === "true" : isNaN(+v) ? v : +v }); save(); b.querySelectorAll(`[data-k="${k}"]`).forEach((y) => y.classList.toggle("on", y === x)); done(); }));
    b.querySelector("[data-ok]").onclick = () => b.remove();
  }
  // the 📝 buttons: show which questions have work, and which have new feedback
  function badges() {
    document.querySelectorAll("[data-np]").forEach((b) => {
      const k = b.dataset.np, f = state.npFb && state.npFb[k], fresh = f && !f.seen;
      b.classList.toggle("has", has(k)); b.innerHTML = `📝 Notepad${fresh ? `<span class="dot">1</span>` : ""}`; b.title = fresh ? "Your teacher left feedback" : has(k) ? "Open your working" : "Open a notepad for your working";
    });
  }
  // live: send a notepad to the teacher a moment after it changes
  const syncT = {};
  function sync(key) {
    if (!window.__live || !LIVE.url || !String(state.name || "").trim()) return;
    clearTimeout(syncT[key]);
    syncT[key] = setTimeout(() => { const d = pad(key); if (!d) return; const body = JSON.stringify({ t: "np", lesson: L.id, name: state.name, cls: state.cls, q: key, label: (QLABEL[key] || QLABEL[key.split("~")[0]] || key), data: JSON.stringify({ s: d.s, t: d.t, h: d.h, tc: d.tc, v: d.v, set: state.npSet || null }).slice(0, 95000) });
      try { fetch(LIVE.url, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body }).catch(() => {}); } catch (e) { /* offline */ } }, 1800);
  }
  function index() { const o = {}; Object.keys(state.np || {}).forEach((k) => { if (has(k)) o[k] = state.np[k].v || 1; }); return o; }
  async function pullFeedback(fbIndex) { // the teacher has written on some notepads: fetch what's new
    for (const [k, at] of Object.entries(fbIndex || {})) {
      const mine = state.npFb && state.npFb[k]; if (mine && mine.at >= at) continue;
      try { const r = await fetch(`${LIVE.url}?t=fbget&lesson=${encodeURIComponent(L.id)}&id=${encodeURIComponent(String(state.cls).toUpperCase() + "|" + state.name)}&q=${encodeURIComponent(k)}`), j = await r.json();
        if (j && j.ok && j.fb) { state.npFb = state.npFb || {}; state.npFb[k] = Object.assign(j.fb, { seen: 0 }); save(); badges(); fbPill(k); } } catch (e) { /* try next time */ }
    }
  }
  function fbPill(k) {
    let p = document.getElementById("fbPill"); if (!p) { p = document.createElement("div"); p.id = "fbPill"; document.body.appendChild(p); }
    p.innerHTML = `<span>💬 Your teacher left feedback on <b>${esc(QLABEL[k] || QLABEL[k.split("~")[0]] || "a question")}</b>.</span><button type="button" data-o>Open</button><button type="button" data-x>✕</button>`;
    p.querySelector("[data-x]").onclick = () => p.remove();
    p.querySelector("[data-o]").onclick = () => { p.remove(); const b = document.querySelector(`[data-np="${CSS.escape(k)}"]`); if (b) { b.closest(".q") && b.closest(".q").scrollIntoView({ block: "center" }); b.click(); } };
  }
  return { open, paint, image, has, badges, sync, index, pullFeedback, W, pad, set, PAPERS };
})();
// open a question's notepad from its 📝 button
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-np]"); if (!b) return;
  e.preventDefault(); e.stopPropagation(); gather();
  const k = b.dataset.np, q = b.closest(".q"), qt = q && q.querySelector(".qt"), clone = qt ? qt.cloneNode(true) : null;
  if (clone) clone.querySelectorAll("button, .wrongs").forEach((x) => x.remove());
  const graph = q && q.querySelector(".svgwrap");
  NP.open(k, QLABEL[k] || QLABEL[k.split("~")[0]] || "Question", (clone ? clone.innerHTML : "") + (graph ? graph.outerHTML : ""));
}, true);
