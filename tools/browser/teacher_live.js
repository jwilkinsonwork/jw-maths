const TPENS = ["#0B5D2A", "#1E8E3E", "#34B05C", "#7CC242", "#00897B"]; // the teacher's greens: students' pens have none
const liveKey = () => { try { return localStorage.getItem("jw-live-key") || ""; } catch (e) { return ""; } };
async function liveGet(params) { const r = await fetch(`${LIVE.url}?` + new URLSearchParams(Object.assign({ lesson: L.id, key: liveKey() }, params))); return r.json(); }
async function livePost(body) { const r = await fetch(LIVE.url, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(Object.assign({ lesson: L.id, key: liveKey() }, body)) }); return r.json(); }

// a student's graph, drawn small for the teacher: their lines and points on a grid, and the right line faintly behind
function drawThumb(items, lines, size = 260) {
  const R = 6, PAD = 0.6, s = size / (2 * (R + PAD)), X = (x) => (x + R + PAD) * s, Y = (y) => (R + PAD - y) * s;
  let g = ""; for (let i = -R; i <= R; i++) g += `<line x1="${X(i)}" y1="${Y(-R)}" x2="${X(i)}" y2="${Y(R)}" stroke="${i ? "#DCE3EE" : "#23264A"}" stroke-width="${i ? 1 : 1.6}"/><line x1="${X(-R)}" y1="${Y(i)}" x2="${X(R)}" y2="${Y(i)}" stroke="${i ? "#DCE3EE" : "#23264A"}" stroke-width="${i ? 1 : 1.6}"/>`;
  const right = (lines || []).map((q) => { if (!q || q.B === undefined) return ""; if (Math.abs(q.B) < 1e-9) { const x = q.C / q.A; return `<line x1="${X(x)}" y1="${Y(-R)}" x2="${X(x)}" y2="${Y(R)}" stroke="#1F9D55" stroke-width="6" stroke-opacity=".22"/>`; } const yAt = (x) => (q.C - q.A * x) / q.B; return `<line x1="${X(-R)}" y1="${Y(yAt(-R))}" x2="${X(R)}" y2="${Y(yAt(R))}" stroke="#1F9D55" stroke-width="6" stroke-opacity=".22"/>`; }).join("");
  const mine = (items || []).map((it) => it.k === "ln" ? `<line x1="${X(it.a.x)}" y1="${Y(it.a.y)}" x2="${X(it.b.x)}" y2="${Y(it.b.y)}" stroke="#2B3A8C" stroke-width="2"/>` : it.k === "pt" ? `<circle cx="${X(it.x)}" cy="${Y(it.y)}" r="3.2" fill="#2B3A8C"/>` : it.p ? `<polyline points="${it.p.map((p) => `${X(p.x)},${Y(p.y)}`).join(" ")}" fill="none" stroke="#2B3A8C" stroke-width="2"/>` : "").join("");
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="background:#FFFEF8;border:1px solid #C9CFDB;border-radius:4px"><defs><clipPath id="tc"><rect width="${size}" height="${size}"/></clipPath></defs><g clip-path="url(#tc)">${g}${right}${mine}</g></svg>`;
}

// the teacher writes on a student's notepad in green. Everything shows on the student's screen as it is written;
// "Finished" tells the student it's done and closes the alert for that question.
function npTeacherOne(s, k, o = {}) {
  const id = s.cls + "|" + s.name, fb = { s: (o.fb && o.fb.s) || [], w: (o.fb && o.fb.w) || [] };
  let d = o.pad && o.pad.data ? JSON.parse(o.pad.data) : { s: [], t: "", h: 1000 }, lastData = o.pad ? o.pad.data : "", extra = 0;
  const ov = document.createElement("div"); ov.className = "np-ov";
  const qHTML = o.q ? `<div class="np-qlab">${esc(o.label || "")}</div>${tex(o.q)}` : `<div class="np-qlab">${esc(o.label || k)}</div><span class="muted">The question will show here once ${esc(s.name)} has started it.</span>`;
  ov.innerHTML = `<div class="np-win" role="dialog" aria-label="Student notepad"><div class="np-head"><b>📝 ${esc(s.name)} · ${esc(s.cls)}</b><span class="np-saved" data-st>Opening…</span><button type="button" data-fin class="np-send">✅ Finished</button><button type="button" data-x>✕ Close</button></div>
    <div class="np-q">${qHTML}</div>
    <div class="np-tools"><button type="button" data-t="pen" class="on">🖍 Pen</button><button type="button" data-t="type">⌨ Write words</button><button type="button" data-t="ok">✓</button><button type="button" data-t="half">½</button><button type="button" data-t="no">✗</button><button type="button" data-t="rub">🧽 Rubber</button><button type="button" data-t="scroll">✋ Scroll</button><button type="button" data-u>↶ Undo</button>
      ${TPENS.map((c, i) => `<button type="button" class="sw${i === 1 ? " on" : ""}" data-tc="${c}" style="background:${c}" aria-label="Green shade ${i + 1}"></button>`).join("")}</div>
    <div class="np-scroll"><div class="np-thelp">Everything you write appears on ${esc(s.name)}'s screen as you write it. Press <b>✅ Finished</b> when you're done: it closes the alert for this question. Use <b>✋ Scroll</b> to move up and down with a finger.</div><div data-pg style="position:relative;max-width:860px;margin:0 auto"></div><button type="button" class="np-more" data-more>＋ More paper</button></div></div>`;
  document.body.appendChild(ov);
  const host = ov.querySelector("[data-pg]"), st = ov.querySelector("[data-st]"), scroller = ov.querySelector(".np-scroll");
  let cv, tool = "pen", cur = null, hist = [], tcol = TPENS[1], alive = true, pushT = null, dirty = false, busy = false;
  const H = () => Math.max(d.h || 1000, NP.extent(fb) + 200, (d.h || 1000) + extra);
  const status = (t, c) => { st.textContent = t; st.style.color = c || ""; };
  const snap = () => hist.push(JSON.stringify(fb));
  async function push(final) { // send the teacher's layer; the student sees it within a couple of seconds
    clearTimeout(pushT); dirty = false; busy = true;
    try { const j = await livePost({ t: "fb", id, q: k, fb, label: o.label || "", final: final ? 1 : 0 }); if (!j.ok) throw new Error(j.error); status(final ? "✓ Finished" : "● Live on their screen", "#1F9D55"); return true; }
    catch (e) { status("Couldn't reach the live server. Trying again…", "#D93A3A"); dirty = true; pushT = setTimeout(() => push(false), 3000); return false; }
    finally { busy = false; }
  }
  const changed = () => { dirty = true; status("Sending…", "#B8860B"); clearTimeout(pushT); pushT = setTimeout(() => push(false), 500); };
  const draw = () => { const w = host.clientWidth; host.querySelectorAll("canvas").forEach((c) => c.remove()); cv = npCanvas(Object.assign({}, d, { h: H() }), fb, w); cv.style.touchAction = tool === "scroll" ? "pan-y" : "none"; cv.style.cursor = tool === "type" ? "text" : tool === "scroll" ? "grab" : "crosshair"; host.prepend(cv); bind(); };
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / r.width) * NP.W), Math.round(((e.clientY - r.top) / r.height) * H())]; };
  const STAMP = { ok: "✓", half: "½", no: "✗" };
  function words(x, y) { // a box on the page to write a comment in; Enter or tapping away puts it on the page
    const old = host.querySelector(".np-tin"); if (old) old.blur();
    const k2 = cv.clientWidth / NP.W, z = 26, t = document.createElement("textarea"); t.className = "np-tin"; t.rows = 1;
    Object.assign(t.style, { left: x * k2 + "px", top: (y - z * 0.9) * k2 + "px", width: Math.max(160, (NP.W - x - 10) * k2) + "px", fontSize: z * k2 + "px", lineHeight: z * 1.15 * k2 + "px", color: tcol });
    host.appendChild(t); setTimeout(() => t.focus(), 0);
    let done = false; const fin = () => { if (done) return; done = true; const v = t.value.replace(/\s+$/, ""); t.remove(); if (v) { snap(); fb.w.push({ x, y, s: v, c: tcol, z }); changed(); } draw(); };
    t.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); fin(); } if (e.key === "Escape") { t.value = ""; fin(); } });
    t.addEventListener("input", () => { t.style.height = "auto"; t.style.height = t.scrollHeight + "px"; });
    t.addEventListener("blur", fin);
  }
  function bind() {
    cv.onpointerdown = (e) => { if (tool === "scroll") return; e.preventDefault(); const [x, y] = pos(e);
      if (tool === "type") return words(x, y);
      if (STAMP[tool]) { snap(); fb.w.push({ x: x - 14, y: y + 16, s: STAMP[tool], c: tcol, z: 46, k: 1 }); changed(); return draw(); }
      cv.setPointerCapture(e.pointerId); snap(); if (tool === "rub") { rub(x, y); cur = { rub: 1 }; return; } cur = { c: tcol, w: 3, p: [x, y] }; };
    cv.onpointermove = (e) => { if (!cur) return; const [x, y] = pos(e); if (cur.rub) return rub(x, y); cur.p.push(x, y); const ctx = cv.getContext("2d"), k2 = cv.width / NP.W; NP.paint(ctx, { s: [{ c: cur.c, w: cur.w, p: cur.p.slice(-4) }] }, k2); };
    cv.onpointerup = cv.onpointercancel = () => { if (cur && !cur.rub && cur.p.length > 1) { fb.s.push(cur); changed(); } cur = null; draw(); };
  }
  function rub(x, y) { // rubs out the teacher's own marks only; the student's work can't be touched
    const n = fb.s.length + fb.w.length;
    fb.s = fb.s.filter((q) => { for (let i = 0; i < q.p.length; i += 2) if ((q.p[i] - x) ** 2 + (q.p[i + 1] - y) ** 2 < 300) return false; return true; });
    fb.w = fb.w.filter((it) => { const ls = String(it.s).split("\n"), wd = Math.max(...ls.map((l) => l.length)) * it.z * 0.5 + 10; return !(x > it.x - 6 && x < it.x + wd && y > it.y - it.z && y < it.y + (ls.length - 1) * it.z * 1.15 + 8); });
    if (fb.s.length + fb.w.length !== n) { changed(); draw(); } }
  const setTool = (t) => { tool = t; ov.querySelectorAll("[data-t]").forEach((x) => x.classList.toggle("on", x.dataset.t === t)); if (cv) { cv.style.touchAction = t === "scroll" ? "pan-y" : "none"; cv.style.cursor = t === "type" ? "text" : t === "scroll" ? "grab" : "crosshair"; } };
  ov.querySelectorAll("[data-tc]").forEach((b) => (b.onclick = () => { tcol = b.dataset.tc; ov.querySelectorAll("[data-tc]").forEach((x) => x.classList.toggle("on", x === b)); if (tool === "rub" || tool === "scroll") setTool("pen"); }));
  ov.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => setTool(b.dataset.t)));
  ov.querySelector("[data-u]").onclick = () => { const h = hist.pop(); if (h) { const o2 = JSON.parse(h); fb.s = o2.s; fb.w = o2.w; changed(); draw(); } };
  ov.querySelector("[data-more]").onclick = () => { extra += 500; draw(); scroller.scrollBy({ top: 400, behavior: "smooth" }); };
  // keep the student's own writing up to date while this is open, and keep their screen checking for this teacher's writing
  async function follow() {
    let n = 0;
    while (alive) {
      try {
        if (n % 4 === 0) await liveGet({ t: "watch", id, q: k });
        const j = await liveGet({ t: "pad", id, q: k });
        if (j && j.ok && j.pad && j.pad.data !== lastData && !cur && !host.querySelector(".np-tin")) { lastData = j.pad.data; d = JSON.parse(j.pad.data || "{}"); const top = scroller.scrollTop; draw(); scroller.scrollTop = top; }
        if (st.textContent === "Opening…") status("● Live on their screen", "#1F9D55");
      } catch (e) { /* try again */ }
      n++; await new Promise((res) => setTimeout(res, 2500));
    }
  }
  const shut = async () => { alive = false; clearTimeout(pushT); ov.remove(); if (dirty) await push(false); try { await liveGet({ t: "watch", id, q: k, stop: 1 }); } catch (e) { /* it runs out by itself */ } if (o.onClose) o.onClose(); };
  ov.querySelector("[data-x]").onclick = shut;
  ov.querySelector("[data-fin]").onclick = async () => { const t = host.querySelector(".np-tin"); if (t) t.blur(); status("Finishing…"); if (await push(true)) { alive = false; ov.remove(); if (o.onFinish) o.onFinish(); if (o.onClose) o.onClose(); } };
  ov.addEventListener("keydown", (e) => { if (e.key === "Escape" && !e.target.closest(".np-tin")) shut(); });
  requestAnimationFrame(() => { draw(); follow(); });
  if (o.onOpen) o.onOpen();
  return { close: shut };
}

// ---------- the teacher's live class view ----------
function liveStatus(s, now) {
  const age = Math.max(0, (now - s.at) / 1000), idle = (s.idle || 0) + age, min = (x) => (x < 120 ? `${Math.round(x / 60) || 1} min` : `${Math.round(x / 60)} mins`);
  if (s.left && s.left >= s.at) return ["gone", "Left the lesson", "#8A93A8"];
  if (age > 40) return ["gone", "Not connected", "#8A93A8"];
  if (s.vis === "hidden") return ["away", "On another tab", "#E8833A"];
  if (!s.focus) return ["away", "Not on the lesson", "#E8833A"];
  if (idle >= LIVE_IDLE) return ["idle", `Idle for ${min(idle)}`, "#D9A400"];
  return ["ok", "Working", "#1F9D55"];
}
function openLive() {
  if (!studentBuilt) { studentBuilt = true; buildStudent(); } // so every question's text is known here too
  const ov = document.createElement("div"); ov.className = "lv-ov";
  ov.innerHTML = `<div class="lv-p" role="dialog" aria-label="Live class"><div class="lv-h"><b class="t">📡 Live class · ${esc(L.id)}</b><label class="small">Class <select data-cls><option value="">All</option></select></label><label class="snd"><input type="checkbox" data-snd checked> 🔔 Sound</label><button type="button" data-key>🔑 Key</button><button type="button" data-x>✕ Close</button></div><div class="lv-counts"></div><div class="lv-alerts" aria-live="polite"></div><div class="lv-grid"><div class="lv-empty">Connecting…</div></div><div class="lv-det" hidden></div><div class="lv-note">✋ = a student asked for help. ⚠️ = 3 wrong answers in a row on the same question. Click a name in an alert to open their work for that question; ✕ hides an alert. Click a student, then any question, to see their answer and write on their notepad. Updates every 5 seconds.</div></div>`;
  document.body.appendChild(ov);
  const grid = ov.querySelector(".lv-grid"), counts = ov.querySelector(".lv-counts"), det = ov.querySelector(".lv-det"), sel = ov.querySelector("[data-cls]"), alerts = ov.querySelector(".lv-alerts");
  const seenAlerts = new Set(); let firstPoll = true, ac = null, title0 = document.title;
  function chime() { if (!ov.querySelector("[data-snd]").checked) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime; [880, 1320].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.type = "sine"; g.gain.setValueAtTime(0.0001, t + i * 0.16); g.gain.exponentialRampToValueAtTime(0.25, t + i * 0.16 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.16 + 0.5); o.connect(g).connect(ac.destination); o.start(t + i * 0.16); o.stop(t + i * 0.16 + 0.55); }); } catch (e) { /* no sound */ } }
  const STUCK = 3; // wrong answers in a row on one question before it counts as stuck
  const ago = (ms) => { const s2 = Math.max(0, Math.round(ms / 1000)); return s2 < 60 ? `${s2}s ago` : `${Math.round(s2 / 60)} min ago`; };
  async function ack(id) { try { await liveGet({ t: "ack", id }); } catch (e) { /* try again next poll */ } poll(); }
  const labels = gather().map((r) => [r.sec, r.label]), labelText = (i) => (labels[i] ? `${labels[i][0]} · ${labels[i][1]}` : `Question ${+i + 1}`);
  const byLabel = {}; Object.entries(QLABEL).forEach(([k, lab]) => { byLabel[lab] = byLabel[lab] || k; });
  const keysByLabel = labels.map(([sec, lab]) => byLabel[`${sec} · ${lab}`]);
  const npKey = (s, base) => base && Object.keys(s.np || {}).filter((k) => k.split("~")[0] === base).sort((a, b) => (s.np[b] || 0) - (s.np[a] || 0))[0];
  // alerts the teacher has dealt with: student + question → how many wrong answers there were when it was dealt with
  const HK = `jw-live-handled-${L.id}`;
  let handled = (() => { try { return JSON.parse(localStorage.getItem(HK)) || {}; } catch (e) { return {}; } })();
  const saveHandled = () => { try { localStorage.setItem(HK, JSON.stringify(handled)); } catch (e) { /* storage not available */ } };
  const looking = new Set(), answers = {}; // id → { base: { k, q, a, ok, t, w, dr } }
  let data = {}, picked = null, tm = null, alive = true, openRows = new Set();
  const sid = (s) => s.cls + "|" + s.name;
  function askKey(msg) {
    grid.innerHTML = `<div class="lv-empty">${msg || "Type your teacher key (the word you set in the script)."}<br><br><input type="password" data-lvk style="font:700 16px var(--body);padding:6px 10px;border:2px solid var(--ink);border-radius:6px"> <button type="button" data-lvks style="font:800 15px var(--body);padding:6px 14px;border-radius:6px;border:2px solid var(--ink);background:var(--ink);color:#fff">Save</button></div>`;
    const k = grid.querySelector("[data-lvk]"); k.focus();
    const go = () => { try { localStorage.setItem("jw-live-key", k.value.trim()); } catch (e) { /* storage not available */ } poll(); };
    grid.querySelector("[data-lvks]").onclick = go; k.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
  }
  async function poll() {
    clearTimeout(tm); if (!alive) return;
    if (!liveKey()) return askKey();
    try {
      const j = await liveGet({ t: "live" });
      if (!j.ok && j.error === "key") return askKey("That key wasn't right. Type it again.");
      data = j; if (picked) await loadAnswers(picked); draw();
    } catch (e) { counts.innerHTML = `<span class="lv-chip" style="color:#D93A3A">Can't reach the live server. Trying again…</span>`; }
    tm = setTimeout(poll, 5000);
  }
  async function loadAnswers(id) { try { const j = await liveGet({ t: "ans", id }); if (j && j.ok) answers[id] = j.ans || {}; } catch (e) { /* keep the last copy */ } }
  // open a student's notepad for question row i (from an alert or their answers)
  async function openPad(s, i) {
    const id = sid(s), base = keysByLabel[i]; if (!base) return;
    if (!answers[id]) await loadAnswers(id);
    const an = (answers[id] || {})[base], k = (an && an.k) || npKey(s, base) || base, lk = `${id}|${i}`;
    let pad = null, fb = null; try { const j = await liveGet({ t: "pad", id, q: k }); if (j && j.ok) { pad = j.pad; fb = j.fb; } } catch (e) { /* open a fresh page */ }
    npTeacherOne(s, k, { label: labelText(i), q: (an && an.q) || (QTEXT[k] || QTEXT[base] || {}).q || "", pad, fb,
      onOpen: () => { looking.add(lk); draw(); },
      onClose: () => { looking.delete(lk); draw(); },
      onFinish: () => { handled[lk] = Math.max(1, +((s.w || "")[i] || 0)); saveHandled(); if (s.help && s.help.q === labelText(i)) ack(id); else poll(); } });
  }
  function draw() {
    const now = data.now || Date.now(), all = Object.values(data.students || {});
    const classes = [...new Set(all.map((s) => s.cls))].sort(); const cur = sel.value;
    sel.innerHTML = `<option value="">All</option>` + classes.map((c) => `<option${c === cur ? " selected" : ""}>${esc(c)}</option>`).join("");
    const list = all.filter((s) => !sel.value || s.cls === sel.value).sort((a, b) => a.name.localeCompare(b.name));
    const st = list.map((s) => [s, liveStatus(s, now)]), n = (k) => st.filter(([, x]) => x[0] === k).length;
    counts.innerHTML = [["ok", "Working", "#1F9D55"], ["idle", "Idle", "#D9A400"], ["away", "Elsewhere", "#E8833A"], ["gone", "Gone", "#8A93A8"]].map(([k, t, c]) => `<span class="lv-chip"><i style="background:${c}"></i>${t}: ${n(k)}</span>`).join("") + `<span class="lv-chip">${list.length} student${list.length === 1 ? "" : "s"}</span>`;
    // alerts: help requests first, then questions students are stuck on. Dealt-with students drop off.
    const helpers = list.filter((s) => s.help && s.help.at && !(s.ack >= s.help.at) && liveStatus(s, now)[0] !== "gone").sort((a, b) => a.help.at - b.help.at);
    const stuck = {}, isStuck = (s, i) => { const w = +((s.w || "")[i] || 0); return w >= STUCK && (s.r || "")[i] !== "1" && !(handled[`${sid(s)}|${i}`] >= w); };
    list.forEach((s) => { for (let i = 0; i < (s.w || "").length; i++) if (isStuck(s, i)) (stuck[i] || (stuck[i] = [])).push(s); });
    const fresh = [], eye = (s, i) => (looking.has(`${sid(s)}|${i}`) ? ` <span class="lv-eye">👀 open</span>` : "");
    const html = helpers.map((s) => { const id = `h|${sid(s)}|${s.help.at}`, nw = !seenAlerts.has(id), i = labels.findIndex((_, j) => labelText(j) === s.help.q); if (nw) { seenAlerts.add(id); fresh.push(id); }
      return `<div class="lv-al help${nw && !firstPoll ? " new" : ""}">✋ <span><b>${esc(s.name)}</b> (${esc(s.cls)}) needs help with <b>${esc(s.help.q)}</b>${i > -1 ? eye(s, i) : ""} <span class="ago">${ago(now - s.help.at)}</span></span><span class="sp"></span>${i > -1 ? `<button type="button" data-open="${esc(sid(s))}" data-i="${i}">📝 Open their work</button>` : ""}<button type="button" data-ack="${esc(sid(s))}">✓ On my way</button><button type="button" class="x" data-ack="${esc(sid(s))}" title="Hide this alert">✕</button></div>`; }).concat(
      Object.entries(stuck).sort((a, b) => b[1].length - a[1].length).map(([i, ss]) => { const id = `s|${i}|${ss.map((x) => x.name).sort().join(",")}`, nw = !seenAlerts.has(id); if (nw) { seenAlerts.add(id); fresh.push(id); }
        return `<div class="lv-al stuck${nw && !firstPoll ? " new" : ""}">⚠️ <span><b>${ss.length === 1 ? "1 student is" : ss.length + " students are"}</b> stuck on <b>${esc(labelText(i))}</b>: ${ss.map((x) => `<button type="button" class="nm" data-open="${esc(sid(x))}" data-i="${i}" title="Open their work">${esc(x.name)}</button>${eye(x, i)}`).join(" ")}</span><span class="sp"></span><button type="button" class="x" data-dis="${i}" title="Hide this alert">✕</button></div>`; })).join("");
    alerts.innerHTML = html;
    alerts.querySelectorAll("[data-ack]").forEach((b) => (b.onclick = () => { b.disabled = true; ack(b.dataset.ack); }));
    alerts.querySelectorAll("[data-dis]").forEach((b) => (b.onclick = () => { const i = +b.dataset.dis; (stuck[i] || []).forEach((s) => (handled[`${sid(s)}|${i}`] = +((s.w || "")[i] || 0))); saveHandled(); draw(); }));
    alerts.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => { const s = list.find((x) => sid(x) === b.dataset.open); if (s) openPad(s, +b.dataset.i); }));
    if (fresh.length && !firstPoll) { chime(); document.title = `(${helpers.length || "!"}) ${title0}`; setTimeout(() => (document.title = title0), 8000); }
    firstPoll = false;
    if (!list.length) { grid.innerHTML = `<div class="lv-empty">No students yet. They appear when they type their name and class at the top of the lesson.</div>`; det.hidden = true; return; }
    grid.innerHTML = st.map(([s, x]) => { const code = s.r || "", ok = (code.match(/1/g) || []).length, bad = (code.match(/2/g) || []).length, stk = [...(s.w || "")].map((c, i) => (isStuck(s, i) ? labels[i] ? labels[i][1] : `Q${i + 1}` : null)).filter(Boolean);
      return `<div class="lv-card${sid(s) === picked ? " on" : ""}" data-id="${esc(sid(s))}" style="border-left-color:${x[2]}"><div class="n">${esc(s.name)}<span>${esc(s.cls)}</span></div><div class="s" style="color:${x[2]}">● ${x[1]}</div><div class="m">${s.sec ? `On <b>${esc(s.sec)}</b>` : ""}${s.bu ? ` · Build it up ${esc(s.bu)}` : ""}</div><div class="m">${ok} right · ${bad} wrong · ${code.length - ok - bad} not tried</div>${s.help && !(s.ack >= s.help.at) ? `<div class="hl">✋ Asked for help: ${esc(s.help.q)}</div>` : ""}${stk.length ? `<div class="st">⚠️ Stuck on ${stk.map(esc).join(", ")}</div>` : ""}${s.np && Object.keys(s.np).length ? `<div class="m">📝 ${Object.keys(s.np).length} notepad${Object.keys(s.np).length === 1 ? "" : "s"}</div>` : ""}<div class="lv-bar">${[...code].map((c) => `<i class="${c === "1" ? "k" : c === "2" ? "w" : ""}"></i>`).join("")}</div></div>`; }).join("");
    grid.querySelectorAll(".lv-card").forEach((c) => (c.onclick = async () => { if (picked !== c.dataset.id) openRows = new Set(); picked = c.dataset.id; grid.querySelectorAll(".lv-card").forEach((x) => x.classList.toggle("on", x === c)); detail(); await loadAnswers(picked); detail(); }));
    detail();
  }
  // one student: every question, what they answered, and their notepad for it
  function detail() {
    const s = Object.values(data.students || {}).find((x) => sid(x) === picked); if (!s) { det.hidden = true; return; }
    const code = s.r || "", id = sid(s), an = answers[id] || {}; det.hidden = false;
    const nps = Object.keys(s.np || {}), top = det.scrollTop;
    const res = (i) => (code[i] === "1" ? `<span class="ok">✓ Correct</span>` : code[i] === "2" ? `<span class="no">✗ Not right yet</span>` : `<span class="muted">Not tried</span>`);
    det.innerHTML = `<div class="lv-dh"><b>${esc(s.name)} · ${esc(s.cls)}</b><span class="muted small">Click a question to see their answer and write on their notepad.</span>${nps.length ? `<button type="button" data-all>📝 All written work (${nps.length})</button>` : ""}<button type="button" data-c>Close</button></div>
      <table class="lv-qs"><tr><th>Section</th><th>Question</th><th>So far</th><th>Their answer</th><th></th></tr>${labels.map(([sec, lab], i) => { const b = keysByLabel[i], a = b && an[b], hasPad = !!npKey(s, b), open = openRows.has(i);
        return `<tr class="lv-qr${open ? " open" : ""}" data-row="${i}"><td>${esc(sec)}</td><td>${esc(lab)}</td><td>${res(i)}${a && a.w ? ` <span class="small muted">(${a.w} wrong)</span>` : a && a.t > 1 && a.ok === 1 ? ` <span class="small muted">(${a.t} tries)</span>` : ""}</td><td class="lv-ans">${a && a.a ? esc(a.a) : a && a.dr ? "📈 graph" : ""}</td><td>${hasPad ? "📝" : ""}${looking.has(`${id}|${i}`) ? " 👀" : ""}</td></tr>${open ? `<tr class="lv-qx"><td colspan="5">${rowDetail(s, i, a)}</td></tr>` : ""}`; }).join("")}</table>`;
    det.scrollTop = top;
    if (det.querySelector("[data-all]")) det.querySelector("[data-all]").onclick = async () => { try { npTeacherDoc(s, await npFetch(id)); } catch (e) { alert("Couldn't load the notepads."); } };
    det.querySelectorAll("[data-row]").forEach((r) => (r.onclick = () => { const i = +r.dataset.row; openRows.has(i) ? openRows.delete(i) : openRows.add(i); detail(); }));
    det.querySelectorAll("[data-pad]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); openPad(s, +b.dataset.pad); }));
    det.querySelector("[data-c]").onclick = () => { picked = null; det.hidden = true; grid.querySelectorAll(".lv-card").forEach((x) => x.classList.remove("on")); };
  }
  function rowDetail(s, i, a) {
    const base = keysByLabel[i], q = (a && a.q) || (QTEXT[base] || {}).q || "", hasPad = !!npKey(s, base);
    const dr = a && a.dr ? `<div class="lv-dr">${a.dr.map((it, j) => it ? `<div><div class="small"><b>${esc(((a.lines || [])[j] || {}).text || "Their graph")}</b> ${it.ok ? `<span class="ok">✓ drawn correctly</span>` : `<span class="no">not right yet</span>`}</div>${drawThumb(it.items, [(a.lines || [])[j]])}</div>` : "").join("")}</div>` : "";
    return `<div class="lv-qd">${q ? `<div class="lv-qq">${tex(q)}</div>` : `<div class="muted">They haven't opened this question yet.</div>`}
      ${a ? `<div class="lv-qa"><b>Their answer:</b> ${a.a ? esc(a.a) : `<span class="muted">nothing typed</span>`}${a.t ? ` <span class="small muted">· ${a.t} ${a.t === 1 ? "check" : "checks"}${a.sh ? " · looked at the answer" : ""}</span>` : ""}</div>` : ""}${dr}
      <div class="lv-qb"><button type="button" data-pad="${i}">📝 ${hasPad ? "Open their notepad" : "Write a note on their notepad"}</button></div></div>`;
  }
  sel.onchange = draw;
  ov.querySelector("[data-key]").onclick = () => askKey();
  const close = () => { alive = false; clearTimeout(tm); ov.remove(); document.title = title0; };
  ov.querySelector("[data-x]").onclick = close; ov.addEventListener("click", (e) => { if (e.target === ov) close(); });
  poll();
}

