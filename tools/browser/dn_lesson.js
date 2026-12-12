// ---- the Do Now a class gets: this lesson's own four questions (spaced), the class's own mistakes, or a mix of both ----
// Code.gs makes it the first time anyone in the class opens the lesson (the class's usual choice), the same for everyone; the teacher
// can switch it on the Do Now slide. Each question is a whole question from an earlier lesson, with new numbers where it has them.
const DNSET = (() => {
  const own = L.doNow.map((d) => Object.assign({}, d)), ownC = (CHECKS.doNow || []).map((c) => c), MODES = { spaced: "Spaced", mistakes: "Our mistakes", mix: "Mix" };
  let cur = null, busy = false, tCls = "", classes = null;
  const isT = () => { const t = document.getElementById("teacher"); return !!t && !t.classList.contains("hidden"); };
  const cardsHTML = () => L.doNow.map((d, i) => `<div class="card"><div class="small" style="color:var(--blue);font-weight:800">${i + 1} · ${esc(d.tag)}</div><div class="mid">${tex(d.q)}</div>${d.line ? `<div class="svgwrap" style="max-width:460px">${numberLine(d.line)}</div>` : ""}${d.graph ? `<div class="svgwrap" style="max-width:300px;background:#fff;border-radius:12px;padding:4px">${graph(d.graph, 300)}</div>` : ""}<div class="ans rv" style="margin-top:8px">${tex(d.a)}</div></div>`).join("");
  function set(s, quiet) { // s: { mode, made, qs: [question or null] × 4 } (null: the lesson's own question)
    cur = s && s.qs ? s : null;
    L.doNow.forEach((_, i) => { const q = cur && cur.qs[i]; L.doNow[i] = q ? { tag: q.tag, q: q.q, a: q.a, graph: q.graph || null, line: q.line || null, src: q.src, why: q.why } : Object.assign({}, own[i]); CHECKS.doNow[i] = q ? q.parts : ownC[i]; });
    if (!quiet) redraw();
  }
  function keep(s) { // a student's Do Now changed: answers to questions that are no longer there are cleared
    const was = state.dnQ || own.map((d) => d.q); set(s); const now = L.doNow.map((d) => d.q);
    now.forEach((q, i) => { if (was[i] !== q) Object.keys(state).forEach((k) => { if (k === `dn${i}` || k.indexOf(`dn${i}~`) === 0) delete state[k]; }); });
    state.dnQ = now; state.dnSet = s ? Object.assign({ lesson: L.id }, s) : null; save();
  }
  function redraw() {
    const sl = slides.find((s) => s.kind === "donow"); if (sl) sl.html = sl.html.replace(/(<div class="grid2 fit dn-grid"[^>]*>)[\s\S]*$/, `$1${cardsHTML()}</div>`);
    document.querySelectorAll(".dn-grid").forEach((g) => { g.innerHTML = cardsHTML(); }); ctl();
    if (!isT() && state.sec === "donow") { const b = document.querySelector('#student .tabs button[data-sec="donow"]'); if (b) b.click(); }
  }
  function ctl() { // the teacher's switch on the Do Now slide
    document.querySelectorAll("[data-dnpick]").forEach((box) => {
      if (!LIVE.url) { box.innerHTML = ""; return; }
      const m = cur ? cur.mode : "spaced", opts = (classes || []).map((c) => `<option${c === tCls ? " selected" : ""}>${esc(c)}</option>`).join("");
      box.innerHTML = `<label class="dn-pk-c">Do Now for <select data-dncls aria-label="Class for this Do Now">${tCls ? "" : `<option value="">class…</option>`}${opts}</select></label>${tCls ? `<span class="dn-pk-m" role="group" aria-label="Which Do Now">${Object.keys(MODES).map((k) => `<button type="button" data-dnmode="${k}" aria-pressed="${m === k}">${MODES[k]}</button>`).join("")}</span>${busy ? `<span class="dn-pk-n">Making it…</span>` : cur && cur.def && cur.def !== m ? `<span class="dn-pk-n">${esc(tCls)} usually has ${MODES[cur.def]}</span>` : ""}` : ""}`;
    });
  }
  async function load(force) { // a student: their class's Do Now for this lesson
    if (!LIVE.url || !state.name || !state.cls || isT()) return;
    try { const j = await (await fetch(`${LIVE.url}?` + new URLSearchParams({ t: "dnset", cls: String(state.cls).toUpperCase(), lesson: L.id }))).json(); if (!j || !j.ok) return;
      const had = state.dnSet || {}; if (!force && had.made === j.made && had.lesson === L.id) return; keep(j.mode === "spaced" ? { mode: "spaced", made: j.made, qs: [null, null, null, null] } : j);
      if (had.made && had.made !== j.made) { const d = document.createElement("div"); d.className = "cc-toast"; d.textContent = "📋 Your teacher has changed the Do Now."; document.body.appendChild(d); setTimeout(() => d.remove(), 5000); }
    } catch (e) { /* the lesson's own Do Now stays */ }
  }
  async function teacher(cls, mode) { // the teacher picks a class (and a Do Now for it)
    tCls = cls || ""; try { localStorage.setItem("jw-dncls", tCls); } catch (e) { /* this time only */ }
    if (!tCls) { set(null); return; }
    busy = true; ctl();
    try { const j = mode ? await BOOKS.api.post({ t: "dnmode", key: BOOKS.api.key(), cls: tCls, lesson: L.id, mode }) : await BOOKS.api.get({ t: "dnset", cls: tCls, lesson: L.id });
      busy = false; if (!j || !j.ok) { set(cur); alertBox(j && j.error === "key" ? `Only ${tCls}'s teacher can change its Do Now. Sign in as the teacher first (🔑).` : j && j.error === "unknown" ? "This needs the new Code.gs deployed." : "Couldn't get the Do Now. Try again."); return; }
      set(j); if (mode) RT.teacher().then((ok) => ok && RT.update(RT.root() + "/mon", { dn: { at: Date.now(), cls: tCls } })).catch(() => {});
    } catch (e) { busy = false; set(cur); alertBox("Couldn't reach the live class. Try again."); }
  }
  async function teacherInit() {
    if (!LIVE.url || classes) return; classes = [];
    try { const j = await (await fetch(`${LIVE.url}?t=classes`)).json(); classes = Object.keys((j && j.classes) || {}).sort(); } catch (e) { classes = []; }
    let c = ""; try { c = localStorage.getItem("jw-dncls") || ""; } catch (e) { c = ""; }
    if (c && classes.includes(c)) teacher(c); else ctl();
  }
  document.addEventListener("change", (e) => { const s = e.target.closest && e.target.closest("[data-dncls]"); if (s) teacher(s.value); });
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-dnmode]"); if (!b || busy) return; e.stopPropagation(); teacher(tCls, b.dataset.dnmode); }, true);
  // a question from a misconception tag, right first time: the student's tag on it is ticked off
  setInterval(() => { if (isT() || !LIVE.url || !state.name) return; L.doNow.forEach((d, i) => { const st = state[`dn${i}`] || {}; if (!d.src || !st.log || !st.log.length || !st.log[0].ok) return; const t = state.dnTick || (state.dnTick = {}); if (t[d.src]) return; t[d.src] = Date.now(); save();
    fetch(LIVE.url, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(Object.assign({ t: "mtdone", src: d.src, cls: state.cls, name: state.name, lesson: L.id }, state.code ? { code: state.code } : {})) }).catch(() => {}); }); }, 4000);
  if (state.dnSet && state.dnSet.lesson === L.id && Array.isArray(state.dnSet.qs)) set(state.dnSet, true); // straight away from this device, then checked with the server
  return { cardsHTML, load, teacherInit, ctl, made: () => (state.dnSet && state.dnSet.lesson === L.id ? state.dnSet.made : 0), nudge: (m) => { if (m && m.cls === String(state.cls || "").toUpperCase() && m.at !== state.dnNudge) { state.dnNudge = m.at; save(); setTimeout(() => load(), 300 + Math.random() * 1500); } } };
})();
