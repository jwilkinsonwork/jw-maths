// ---------- a handwriting pad: students write their working with a pen (no typing); the teacher marks over it in green ----------
// ink: { w, h, s: [{ c, w, p: [x, y, x, y, ...] }] } in page units (800 wide)
const PAD = (() => {
  const W = 800;
  const parse = (j) => { if (!j) return { w: W, h: 700, s: [] }; if (typeof j === "string") { try { j = JSON.parse(j); } catch (e) { return { w: W, h: 700, s: [] }; } } return { w: W, h: j.h || 700, s: Array.isArray(j.s) ? j.s : [], set: j.set && typeof j.set === "object" ? j.set : null }; };
  // the student's notepad settings from the lesson (paper colour, lined/squared/dots/isometric/plain, line spacing, pen): their page looks the same here,
  // for them and for the teacher marking over it. Kept inside the ink, so it travels with their answer.
  const PAPERS = { white: "#FFFFFF", cream: "#FFFBEA", yellow: "#FFF5B8", blue: "#E3F0FF", green: "#E4F6E4", pink: "#FBE6EF", grey: "#EFEFEF" };
  const SET_KEYS = ["paper", "style", "gap", "pen", "size", "left", "font", "steady"];
  const cleanSet = (o) => { if (!o || typeof o !== "object") return null; const r = {}; SET_KEYS.forEach((k) => { if (o[k] !== undefined && o[k] !== null) r[k] = o[k]; }); return Object.keys(r).length ? r : null; };
  function stroke(x, s, k) {
    const p = s.p; if (!p || p.length < 2) return;
    x.strokeStyle = s.c; x.fillStyle = s.c; x.lineWidth = s.w * k; x.lineCap = "round"; x.lineJoin = "round";
    if (p.length === 2) { x.beginPath(); x.arc(p[0] * k, p[1] * k, (s.w * k) / 2, 0, Math.PI * 2); x.fill(); return; }
    x.beginPath(); x.moveTo(p[0] * k, p[1] * k);
    for (let i = 2; i < p.length - 2; i += 2) { const mx = (p[i] + p[i + 2]) / 2, my = (p[i + 1] + p[i + 3]) / 2; x.quadraticCurveTo(p[i] * k, p[i + 1] * k, mx * k, my * k); }
    x.lineTo(p[p.length - 2] * k, p[p.length - 1] * k); x.stroke();
  }
  function paper(x, w, h, k, set) {
    if (set) { const S = Object.assign({ paper: "cream", style: "lined", gap: 40 }, set), g = (+S.gap || 40) * k;
      x.fillStyle = PAPERS[S.paper] || PAPERS.cream; x.fillRect(0, 0, w, h);
      if (S.style === "squared") { x.strokeStyle = "rgba(120,160,210,.45)"; x.lineWidth = Math.max(1, k); for (let y = g / 2; y < h; y += g / 2) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } for (let xx = g / 2; xx < w; xx += g / 2) { x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx, h); x.stroke(); } return; }
      if (S.style === "dots" || S.style === "iso") { x.fillStyle = "rgba(70,90,130,.75)"; const r = Math.max(1.6, 2.4 * k), hh = S.style === "iso" ? g * Math.sqrt(3) / 2 : g;
        for (let row = 0, y = (S.style === "iso" ? hh / 2 : g / 2); y < h; row++, y += hh) for (let xx = g / 2 + (S.style === "iso" && row % 2 ? g / 2 : 0); xx < w; xx += g) { x.beginPath(); x.arc(xx, y, r, 0, Math.PI * 2); x.fill(); } return; }
      if (S.style === "plain") return;
      x.strokeStyle = "rgba(110,150,205,.75)"; x.lineWidth = Math.max(1, 1.5 * k); for (let y = 56 * k + g; y < h; y += g) { x.beginPath(); x.moveTo(0, y - 0.75 * k); x.lineTo(w, y - 0.75 * k); x.stroke(); }
      x.strokeStyle = "#E79A9A"; x.lineWidth = Math.max(1, 1.5 * k); x.beginPath(); x.moveTo(75 * k, 0); x.lineTo(75 * k, h); x.stroke(); return; }
    x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.strokeStyle = "#E3EBF0"; x.lineWidth = 1; for (let y = 48 * k; y < h; y += 40 * k) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } x.strokeStyle = "#F3C9C4"; x.beginPath(); x.moveTo(56 * k, 0); x.lineTo(56 * k, h); x.stroke(); }
  // a picture of the page (for reading back, or the marking list)
  function canvas(base, fb, width) {
    const b = parse(base), f = parse(fb), set = b.set || f.set, h = Math.max(b.h, f.h, bottom(b), bottom(f)), k = width / W, dpr = Math.min(2, window.devicePixelRatio || 1), c = document.createElement("canvas");
    c.width = width * dpr; c.height = h * k * dpr; c.style.width = width + "px"; c.style.maxWidth = "100%"; c.style.height = "auto"; const x = c.getContext("2d");
    paper(x, c.width, c.height, k * dpr, set); b.s.forEach((s) => stroke(x, s, k * dpr)); f.s.forEach((s) => stroke(x, s, k * dpr)); return c;
  }
  const bottom = (d) => { let y = 0; d.s.forEach((s) => { for (let i = 1; i < s.p.length; i += 2) y = Math.max(y, s.p[i]); }); return y ? y + 40 : 0; };
  // a pad to write on. opts: { base (read-only ink underneath), ink (this layer), pens: [[colour, name]], set (the student's notepad settings), onChange }
  function mount(host, opts) {
    const base = parse(opts.base), me = parse(opts.ink), set = cleanSet(opts.set) || base.set || me.set; me.h = Math.max(me.h, base.h, opts.img ? 200 : 640);
    const mine = !opts.pens; // the student's own pad: their pen colour and size too (the teacher keeps their green and red)
    let bg = null, bgH = 0; // a picture of their page to write over (the book's copy of their notepad)
    if (opts.img) { bg = new Image(); bg.onload = () => { bgH = (bg.naturalHeight * W) / (bg.naturalWidth || W); me.h = Math.max(me.h, bgH + 40); size_(); }; bg.src = opts.img; }
    const pens = opts.pens || (set && set.pen && !/^#1D4ED8$/i.test(set.pen) ? [[set.pen, "Your own"], ["#14213D", "Black"]] : [["#14213D", "Black"], ["#1D4ED8", "Blue"]]);
    const SIZES = set ? [[2, "Thin"], [3, "Medium"], [5, "Thick"], [8, "Extra thick"]] : [[2, "Thin"], [4, "Thick"]], size0 = mine && set && SIZES.some((z) => z[0] === +set.size) ? +set.size : SIZES[0][0];
    host.innerHTML = `<div class="pad"><div class="pad-tools" role="toolbar" aria-label="Pen">${pens.map((p, i) => `<button type="button" class="pad-pen${i ? "" : " on"}" data-pen="${i}" aria-label="${p[1]} pen" title="${p[1]} pen"><span style="background:${p[0]}"></span></button>`).join("")}
      <span class="pad-sep"></span>${SIZES.map(([v, t]) => `<button type="button" data-size="${v}" aria-label="${t} pen"${v === size0 ? ' class="on"' : ""}>${t}</button>`).join("")}
      <span class="pad-sep"></span><button type="button" data-rub aria-label="Rubber">Rubber</button><button type="button" data-undo>Undo</button><button type="button" data-clear>Clear</button><span class="pad-sp"></span><button type="button" data-more>More space</button></div>
      <div class="pad-page"><canvas></canvas></div></div>`;
    const cv = host.querySelector("canvas"), page = host.querySelector(".pad-page"), x = cv.getContext("2d");
    let pen = pens[0][0], size = size0, rub = false, cur = null; const undo = [];
    // their notepad's steady pen (on unless they turned it off): the line follows a little behind the pointer, more when it moves slowly, so shaky writing comes out smooth
    const steady = mine && set && set.steady !== "off"; let fx = 0, fy = 0, lt = 0, sv = 0, last = null;
    if (mine && set && set.left) host.querySelector(".pad").classList.add("pad-left"); // left-handed: the tools on the right, out from under their hand
    function size_() { const w = page.clientWidth || 600, k = w / W, dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = w * dpr; cv.height = me.h * k * dpr; cv.style.width = w + "px"; cv.style.height = me.h * k + "px"; draw(); }
    function draw() { const k = cv.width / W; paper(x, cv.width, cv.height, k, set); if (bg && bgH) x.drawImage(bg, 0, 0, cv.width, bgH * k); base.s.forEach((s) => stroke(x, s, k)); me.s.forEach((s) => stroke(x, s, k)); if (cur) stroke(x, cur, k); }
    const at = (e) => { const r = cv.getBoundingClientRect(), k = W / r.width; return [Math.round((e.clientX - r.left) * k * 10) / 10, Math.round((e.clientY - r.top) * k * 10) / 10]; };
    const changed = () => { if (opts.onChange) opts.onChange(); };
    function eraseAt(p) { const before = me.s.length, keep = me.s.filter((s) => { for (let i = 0; i < s.p.length; i += 2) if (Math.hypot(s.p[i] - p[0], s.p[i + 1] - p[1]) < 14) return false; return true; }); if (keep.length !== before) { undo.push(me.s); me.s = keep; draw(); changed(); } }
    cv.addEventListener("pointerdown", (e) => { if (e.button > 0) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); const p = at(e); if (rub) { eraseAt(p); cur = { rub: 1 }; return; } cur = { c: pen, w: size, p: p.slice() }; fx = p[0]; fy = p[1]; lt = e.timeStamp; sv = 0; last = p; draw(); });
    cv.addEventListener("pointermove", (e) => { if (!cur) return; let p = at(e); if (cur.rub) return eraseAt(p); last = p;
      if (steady) { const dt = Math.max(1, Math.min(60, e.timeStamp - lt || 8)), sp = (Math.hypot(p[0] - fx, p[1] - fy) / dt) * 1000; sv = sv ? sv * 0.6 + sp * 0.4 : sp; lt = e.timeStamp;
        const tau = 4 + 10 * Math.exp(-sv / 400), a = 1 - Math.exp(-dt / tau); fx += a * (p[0] - fx); fy += a * (p[1] - fy); p = [Math.round(fx * 10) / 10, Math.round(fy * 10) / 10]; }
      const q = cur.p; if (Math.hypot(p[0] - q[q.length - 2], p[1] - q[q.length - 1]) < 1.5) return; q.push(p[0], p[1]); draw(); });
    const end = () => { if (!cur) return; if (!cur.rub && steady && last && cur.p.length > 2) { const q = cur.p; if (Math.hypot(last[0] - q[q.length - 2], last[1] - q[q.length - 1]) >= 0.5) q.push(last[0], last[1]); } // the line ends where the pen lifted
      if (!cur.rub) { undo.push(me.s); me.s = me.s.concat([cur]); if (cur.p[cur.p.length - 1] > me.h - 60) { me.h += 240; size_(); } } cur = null; draw(); changed(); };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end); cv.addEventListener("lostpointercapture", end);
    host.querySelectorAll("[data-pen]").forEach((b) => (b.onclick = () => { pen = pens[+b.dataset.pen][0]; rub = false; host.querySelectorAll("[data-pen],[data-rub]").forEach((z) => z.classList.toggle("on", z === b)); }));
    host.querySelectorAll("[data-size]").forEach((b) => (b.onclick = () => { size = +b.dataset.size; host.querySelectorAll("[data-size]").forEach((z) => z.classList.toggle("on", z === b)); }));
    host.querySelector("[data-rub]").onclick = (e) => { rub = !rub; e.currentTarget.classList.toggle("on", rub); host.querySelectorAll("[data-pen]").forEach((z, i) => z.classList.toggle("on", !rub && pens[i][0] === pen)); };
    host.querySelector("[data-undo]").onclick = () => { if (!undo.length) return; me.s = undo.pop(); draw(); changed(); };
    host.querySelector("[data-clear]").onclick = () => { if (!me.s.length) return; undo.push(me.s); me.s = []; draw(); changed(); };
    host.querySelector("[data-more]").onclick = () => { me.h += 320; size_(); };
    const ro = new ResizeObserver(() => size_()); ro.observe(page); size_();
    return { get: () => JSON.stringify(Object.assign({ w: W, h: me.h, s: me.s }, set ? { set } : {})), set, empty: () => !me.s.length, inked: () => me.s.reduce((n, s) => n + s.p.length / 2, 0), destroy: () => ro.disconnect() };
  }
  const CSS = `.pad{border:1.5px solid #C9D3D6;border-radius:12px;overflow:hidden;background:#fff}
.pad-tools{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 10px;background:#F4F7F8;border-bottom:1px solid #DCE3E5}
.pad-tools button{font:600 14px inherit;font-family:inherit;height:34px;padding:0 12px;border-radius:8px;border:1.5px solid #C9D3D6;background:#fff;cursor:pointer;color:#0B1F24}
.pad-tools button.on{border-color:#0F3D45;box-shadow:inset 0 0 0 1px #0F3D45;background:#E7F0F1}
.pad-pen{width:38px;padding:0!important;display:grid;place-items:center}.pad-pen span{width:18px;height:18px;border-radius:50%;display:block}
.pad-sep{width:1px;height:24px;background:#DCE3E5;margin:0 2px}.pad-sp{flex:1}
.pad-left .pad-tools{flex-direction:row-reverse}
.pad-page{max-height:62vh;overflow:auto;touch-action:none}.pad-page canvas{display:block;touch-action:none;cursor:crosshair}`;
  (() => { const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st); })();
  // the notepad settings a lesson's hand-in recorded (its stats), as an object or a JSON string
  const fromStats = (st) => { try { const o = typeof st === "string" ? JSON.parse(st) : st; return cleanSet(o && o.np); } catch (e) { return null; } };
  return { mount, canvas, parse, fromStats, PAPERS };
})();
