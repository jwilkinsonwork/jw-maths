// ---------- teacher: a student's notepads, one at a time or as one document, with live feedback ----------
async function npFetch(id) {
  const key = (() => { try { return localStorage.getItem("jw-live-key") || ""; } catch (e) { return ""; } })();
  const r = await fetch(`${LIVE.url}?t=nps&lesson=${encodeURIComponent(L.id)}&id=${encodeURIComponent(id)}&key=${encodeURIComponent(key)}`); return r.json();
}
function npCanvas(d, fb, width) {
  const set = Object.assign({}, d.set || {}), k = width / NP.W, cv = document.createElement("canvas"), h = d.h || 1000, dpr = window.devicePixelRatio || 1;
  cv.width = width * dpr; cv.height = h * k * dpr; cv.style.width = width + "px"; cv.style.height = h * k + "px";
  NP.paint(cv.getContext("2d"), d, k * dpr, { paper: true, text: true, set, fb }); return cv;
}
function npTeacherDoc(s, data) { // every notepad, in question order, as one document
  const ov = document.createElement("div"); ov.className = "np-ov";
  const keys = Object.keys(data.pads || {});
  ov.innerHTML = `<div class="np-win"><div class="np-head"><b>📝 ${esc(s.name)} · ${esc(s.cls)} · all written work</b><button type="button" data-p>🖨 Print / PDF</button><button type="button" data-x>✕ Close</button></div><div class="np-scroll" data-list></div></div>`;
  document.body.appendChild(ov);
  const list = ov.querySelector("[data-list]"), w = Math.min(760, list.clientWidth - 40);
  if (!keys.length) list.innerHTML = `<p style="font:700 17px var(--body);text-align:center">No written work yet.</p>`;
  keys.forEach((k) => { const p = data.pads[k], d = JSON.parse(p.data || "{}"), fb = (data.fbs || {})[k];
    const box = document.createElement("div"); box.style.cssText = "max-width:800px;margin:0 auto 22px";
    box.innerHTML = `<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><b style="font:800 17px var(--body);flex:1">${esc(p.label || k)}</b>${fb ? `<span style="color:#D93A3A;font:700 14px var(--body)">Feedback sent ${fb.mark ? (fb.mark === "ok" ? "✓" : fb.mark === "no" ? "✗" : "½") : ""}</span>` : ""}<button type="button" style="font:800 13px var(--body);padding:5px 10px;border-radius:6px;border:2px solid var(--ink);background:#fff">✏️ Feedback</button></div>`;
    box.appendChild(npCanvas(d, fb, w)); box.querySelector("button").onclick = () => npTeacherOne(s, k, p, fb, () => { ov.remove(); npFetch(s.cls + "|" + s.name).then((j) => npTeacherDoc(s, j)); });
    list.appendChild(box); });
  ov.querySelector("[data-x]").onclick = () => ov.remove();
  ov.querySelector("[data-p]").onclick = () => { const html = `<h2>${esc(L.id)} · ${esc(s.name)} · ${esc(s.cls)}</h2>` + [...list.children].map((b) => { const c = b.querySelector("canvas"); return c ? `<div style="page-break-inside:avoid;margin-bottom:14px"><p><b>${esc(b.querySelector("b").textContent)}</b></p><img src="${c.toDataURL("image/jpeg", 0.85)}" style="width:100%"></div>` : ""; }).join(""); if (!printCopy(html, `${L.id} ${s.name}`, "")) alert("Printing is blocked here."); };
}
function npTeacherOne(s, k, p, fb0, after) { // one notepad, with a red pen, a mark and a comment for the student
  const d = JSON.parse(p.data || "{}"), fb = { s: (fb0 && fb0.s) || [], text: (fb0 && fb0.text) || "", mark: (fb0 && fb0.mark) || "" };
  const ov = document.createElement("div"); ov.className = "np-ov";
  ov.innerHTML = `<div class="np-win"><div class="np-head"><b>📝 ${esc(s.name)} · ${esc(p.label || k)}</b><button type="button" data-x>✕ Close</button></div>
    <div class="np-tools"><button type="button" data-t="pen" class="on">🖍 Red pen</button><button type="button" data-t="rub">🧽 Rubber</button><button type="button" data-u>↶ Undo</button><span class="sp"></span>
      <button type="button" data-m="ok">✓ Correct</button><button type="button" data-m="half">½ Partly</button><button type="button" data-m="no">✗ Not yet</button></div>
    <div class="np-scroll"><div style="max-width:820px;margin:0 auto 12px;display:flex;gap:8px"><input data-c type="text" placeholder="Comment for the student, e.g. Check the sign of the gradient" style="flex:1;font:600 16px var(--body);padding:8px 10px;border:2px solid var(--ink);border-radius:8px"><button type="button" data-send style="font:800 15px var(--body);padding:8px 14px;border-radius:8px;border:2px solid #D93A3A;background:#D93A3A;color:#fff">Send feedback</button></div><div data-pg style="position:relative;max-width:820px;margin:0 auto"></div><p data-st style="text-align:center;font:700 14px var(--body)"></p></div></div>`;
  document.body.appendChild(ov);
  const host = ov.querySelector("[data-pg]"); let cv, tool = "pen", cur = null, hist = [];
  const draw = () => { const w = host.clientWidth; host.innerHTML = ""; cv = npCanvas(d, fb, w); cv.style.touchAction = "none"; cv.style.cursor = "crosshair"; host.appendChild(cv); bind(); };
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / r.width) * NP.W), Math.round(((e.clientY - r.top) / r.height) * (d.h || 1000))]; };
  function bind() {
    cv.onpointerdown = (e) => { e.preventDefault(); cv.setPointerCapture(e.pointerId); hist.push(JSON.stringify(fb.s)); const [x, y] = pos(e); if (tool === "rub") { rub(x, y); cur = { rub: 1 }; return; } cur = { c: "#D93A3A", w: 3, p: [x, y] }; };
    cv.onpointermove = (e) => { if (!cur) return; const [x, y] = pos(e); if (cur.rub) return rub(x, y); cur.p.push(x, y); const ctx = cv.getContext("2d"), k = cv.width / NP.W; NP.paint(ctx, { s: [{ c: cur.c, w: cur.w, p: cur.p.slice(-4) }] }, k); };
    cv.onpointerup = () => { if (cur && !cur.rub) fb.s.push(cur); cur = null; draw(); };
  }
  function rub(x, y) { const n = fb.s.length; fb.s = fb.s.filter((st) => { for (let i = 0; i < st.p.length; i += 2) if ((st.p[i] - x) ** 2 + (st.p[i + 1] - y) ** 2 < 300) return false; return true; }); if (fb.s.length !== n) draw(); }
  ov.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { tool = b.dataset.t; ov.querySelectorAll("[data-t]").forEach((x) => x.classList.toggle("on", x === b)); }));
  const markUI = () => ov.querySelectorAll("[data-m]").forEach((b) => b.classList.toggle("on", b.dataset.m === fb.mark));
  ov.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { fb.mark = fb.mark === b.dataset.m ? "" : b.dataset.m; markUI(); }));
  ov.querySelector("[data-u]").onclick = () => { const h = hist.pop(); if (h) { fb.s = JSON.parse(h); draw(); } };
  const c = ov.querySelector("[data-c]"); c.value = fb.text;
  ov.querySelector("[data-send]").onclick = async () => {
    const st = ov.querySelector("[data-st]"); st.textContent = "Sending…"; fb.text = c.value.trim(); fb.at = Date.now();
    const key = (() => { try { return localStorage.getItem("jw-live-key") || ""; } catch (e) { return ""; } })();
    try { const r = await fetch(LIVE.url, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ t: "fb", key, lesson: L.id, id: s.cls + "|" + s.name, q: k, fb }) }); const j = await r.json(); if (!j.ok) throw new Error(j.error);
      st.textContent = "✓ Sent. It appears on their notepad within a few seconds."; st.style.color = "#1F9D55"; } catch (e) { st.textContent = "Couldn't send. Check the key and try again."; st.style.color = "#D93A3A"; }
  };
  ov.querySelector("[data-x]").onclick = () => { ov.remove(); if (after) after(); };
  markUI(); requestAnimationFrame(draw);
}
