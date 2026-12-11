p="/home/claude/web/lesson.html"; s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:100]); s=s.replace(a,b)
helpers = r'''// ---- a mistake the teacher tagged (misconception tags): under the question, what went wrong, why, and a question like it to fix it ----
// state.mt: this lesson's tags for this student (from the live class script); the fix-it question is `${key}~m1`, the same numbers after a reload
function mtHash(s) { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 100003; return h; }
function mtFixQ(b, id) {
  const n = 40 + (mtHash(id) % 50), am = b.match(/^a(\d+)-(\w+)-(\d+)$/); let Q = null;
  try { if (am) Q = SIM.make(`${am[1]}-${am[2]}-${am[3]}`, n); else if (/^tp-/.test(b) && PCHAIN.can(b)) { const f = PCHAIN.fresh(b, n, (QTEXT[b] || {}).q || ""); if (f) Q = PCHAIN.build(b, f); } } catch (e) { Q = null; }
  return Q && Q.q ? Q : null;
}
function mtLatest() { const by = {}; (state.mt || []).forEach((t) => { if (!by[t.k] || t.at > by[t.k].at) by[t.k] = t; }); return by; }
function mtCards(root) {
  if (!root || !state.mt || !state.mt.length) return; const by = mtLatest();
  Object.keys(by).forEach((b) => { const t = by[b];
    const q = [...root.querySelectorAll(".q[data-key]")].find((e) => { const k = e.dataset.key; return (k === b || (k.split("~")[0] === b && !/~(t|c\d+|m\d+)$/.test(k))) && !e.closest(".mt-card") && !e.closest(".rd-old"); });
    if (!q) return; const anchor = q.closest(".rd-pair") || q; if (anchor.nextElementSibling && anchor.nextElementSibling.classList.contains("mt-card")) return;
    const fx = state.mtFix || (state.mtFix = {}), fk = `${b}~m1`; if (fx[b] !== t.id) { delete state[fk]; fx[b] = t.id; save(); }
    const done = t.st === "done" || (state.mtDone || {})[t.id], Q = mtFixQ(b, t.id), c = document.createElement("div"); c.className = "mt-card" + (done ? " done" : ""); c.dataset.mt = t.id;
    c.innerHTML = `<div class="mt-h">${done ? "✓ Mistake fixed" : "🏷 Your teacher spotted a mistake"}</div><div class="mt-tag"><b>${esc(t.tag)}</b>${t.ans ? ` · you put <code>${esc(t.ans)}</code>` : ""}</div><p class="mt-why">${esc(t.why || "")}</p>`
      + (Q ? `<div class="mt-fix">Fix it: try this one.</div>` : `<div class="mt-fix">Look at the question again with this in mind, then press the button.</div><button type="button" class="mt-ok" data-mtok${done ? " disabled" : ""}>${done ? "Done" : "I've put it right"}</button>`);
    if (Q) { const card = qCard(fk, "🏷", "var(--coral)", Q.q, Q.a, Q.parts || null, Q.graph ? `<div class="svgwrap" style="max-width:300px;background:#fff;border-radius:12px;padding:6px">${graph(Q.graph, 300)}</div>` : ""); c.appendChild(card); }
    anchor.after(c); const ok = c.querySelector("[data-mtok]"); if (ok) ok.onclick = () => mtDone(t, c);
  });
}
function mtDone(t, c) {
  const d = state.mtDone || (state.mtDone = {}); if (d[t.id]) return; d[t.id] = Date.now(); save();
  if (c) { c.classList.add("done"); const h = c.querySelector(".mt-h"); if (h) h.textContent = "✓ Mistake fixed"; const b = c.querySelector("[data-mtok]"); if (b) { b.disabled = true; b.textContent = "Done"; } }
  try { if (LIVE.url && state.code) fetch(LIVE.url, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ t: "mtdone", id: t.id, cls: state.cls, name: state.name, code: state.code, lesson: L.id }) }).catch(() => {}); } catch (e) { /* told next time */ }
}
async function mtPull() {
  if (!LIVE.url || !state.name || !state.code) return;
  try { const j = await (await fetch(`${LIVE.url}?` + new URLSearchParams({ t: "mtget", lesson: L.id, cls: state.cls, name: state.name, code: state.code }))).json(); if (!j || !j.ok || !Array.isArray(j.tags)) return;
    const had = new Set((state.mt || []).map((t) => t.id)), fresh = j.tags.filter((t) => !had.has(t.id)); state.mt = j.tags; state.mtAt = Date.now(); save();
    document.querySelectorAll(".mt-card").forEach((x) => x.remove()); mtCards(document.getElementById("student"));
    if (fresh.length) { const d = document.createElement("div"); d.className = "cc-toast"; d.textContent = `🏷 Your teacher has left feedback on ${fresh.length === 1 ? "a question" : fresh.length + " questions"}. Look for the yellow box under ${fresh.length === 1 ? "it" : "them"}.`; document.body.appendChild(d); setTimeout(() => d.remove(), 8000); }
  } catch (e) { /* next time */ }
}
setInterval(() => { // the fix-it question answered right: tell the teacher
  if (!state.mt || !state.mt.length) return; const by = mtLatest();
  Object.values(by).forEach((t) => { const st = state[`${t.k}~m1`]; if (st && st.ok && !(state.mtDone || {})[t.id] && t.st !== "done") mtDone(t, document.querySelector(`.mt-card[data-mt="${CSS.escape(t.id)}"]`)); });
}, 2500);
'''
rep("function redoNew(k) {", helpers + "function redoNew(k) {")
rep("""box.innerHTML = ""; box.appendChild(make[k]()); try { redoPairs(box); } catch (e) { /* the questions still work */ }""",
    """box.innerHTML = ""; box.appendChild(make[k]()); try { redoPairs(box); mtCards(box); } catch (e) { /* the questions still work */ }""")
rep("""        redoPairs(list);
      };""","""        redoPairs(list); try { mtCards(list); } catch (e) { /* the questions still work */ }
      };""")
rep("checked = true; state.owner = me; setTimeout(bookFeedback, 800);","checked = true; state.owner = me; setTimeout(bookFeedback, 800); setTimeout(mtPull, 1200);")
rep("if (j && j.fb) NP.pullFeedback(j.fb);","if (j && j.fb) NP.pullFeedback(j.fb); if (j && j.mt && j.mt > (state.mtAt || 0)) mtPull();")
rep("""      if (r.key) used.add(r.key);
      if (!h) missed.push(r.label);""","""      if (r.key) used.add(r.key);
      if (r.key && state[r.key + "~m1"] && (state[r.key + "~m1"].tries || state[r.key + "~m1"].ok !== undefined)) { used.add(r.key + "~m1"); h = (h || "") + qRecord(r.key + "~m1", `${title} · fix-it question (your teacher's feedback)`, plain); }
      if (!h) missed.push(r.label);""")
rep("#student .rd-pair { display: grid;","""#student .mt-card { background: #FFF6DA; border: 2px solid #E9B949; border-radius: 14px; padding: 12px 16px; margin: -6px 0 18px; color: #3B3426; }
#student .mt-card.done { background: #EEF7F0; border-color: #8CC49B; } #student .mt-h { font-weight: 800; color: #8A5A00; margin: 0 0 4px; } #student .mt-card.done .mt-h { color: #1E6B3A; }
#student .mt-tag code { background: #FDECEA; padding: 1px 6px; border-radius: 4px; } #student .mt-why { margin: 6px 0 8px; font-size: 16px; line-height: 1.5; } #student .mt-fix { font-weight: 700; margin: 4px 0 6px; }
#student .mt-card > .q { margin: 6px 0 0; } #student .mt-ok { border: 1.5px solid #0F3D45; background: #fff; color: #0F3D45; border-radius: 8px; padding: 6px 12px; font-weight: 700; cursor: pointer; }
#student .rd-pair { display: grid;""")
open(p,"w").write(s); print("ok")
