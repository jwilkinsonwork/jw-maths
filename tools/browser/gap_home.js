  // ---------- Mind the Gap: questions picked from the subtopics a student needs to work on (their list comes from Code.gs) ----------
  // Levels: 0 Emerging, 1 Expected, 2 Exceeding. 5 right in a row reaches a level and moves up. Each question type is weighted:
  // a wrong answer makes it come up twice as often, 3 right half as often, 6 right a quarter (never less), a wrong after that back to normal.
  const GAP = { bank: null, rows: null, target: 1, units: [], at: 0 };
  const GAPL = ["Emerging", "Expected", "Exceeding"], GAPC = ["#A8DCCB", "#4FB394", "#12806E"];
  (() => { const st = document.createElement("style"); st.textContent = `
.mg-key{display:flex;flex-wrap:wrap;gap:10px 22px;align-items:center;background:var(--card,#fff);border:1px solid var(--rule,#DCE3E5);border-radius:14px;padding:12px 16px;margin:0 0 16px}
.mg-key .sp{margin-left:auto}
.mg-bars{display:flex;gap:4px}.mg-bars i{display:block;height:10px;flex:1;border-radius:999px;background:#E3E9EB}
.mg-key .mg-bars{width:110px}
.mg-mix{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;background:#0F3D45;color:#fff;border-radius:16px;padding:20px 24px;margin:0 0 18px}
.mg-mix h2{margin:0;font-size:22px;color:#fff}.mg-mix p{margin:4px 0 0;opacity:.9}.mg-mix .go{margin-left:auto;background:#F2B33D;color:#0B1F24}
.mg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px}
.mg-card{background:var(--card,#fff);border:1px solid var(--rule,#DCE3E5);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:9px}
.mg-top{display:flex;justify-content:space-between;align-items:center;gap:8px}
.mg-ls{font-size:13px;font-weight:800;color:#0F3D45;background:#EEF3F4;border-radius:6px;padding:3px 8px}
.mg-name{font-size:18px;font-weight:800;line-height:1.3}.mg-st{font-size:14px;color:var(--muted,#5B6E73)}
.mg-acts{display:flex;flex-wrap:wrap;gap:8px}
.mg-pop{position:fixed;inset:0;background:rgba(11,31,36,.55);display:flex;align-items:flex-start;justify-content:center;padding:70px 16px;z-index:60}
.mg-pop>div{background:var(--card,#fff);border-radius:18px;max-width:620px;width:100%;padding:22px 24px;display:flex;flex-direction:column;gap:12px;max-height:80vh;overflow:auto}
.mg-ex{border:1px solid var(--rule,#DCE3E5);border-radius:12px;padding:10px 12px}
.mg-ex b{font-size:13px;color:#0F6E5E;display:flex;gap:8px;align-items:center}.mg-ex b i{width:28px;height:8px;border-radius:999px;display:inline-block}
.mg-run{display:flex;gap:6px;align-items:center;justify-content:center;font-size:15px;color:var(--muted,#5B6E73);margin:6px 0 14px}
.mg-run i{width:14px;height:14px;border-radius:999px;background:#E3E9EB;display:inline-block}.mg-run i.on{background:#12806E}
.mg-q{background:var(--card,#fff);border:2px solid #12806E;border-radius:20px;padding:22px 24px;max-width:680px;margin:0 auto;display:flex;flex-direction:column;gap:14px}
.mg-qh{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center}
.mg-qt{font-size:21px;font-weight:700;line-height:1.4;margin:0}
.mg-fb{border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:8px}
.mg-fb.ok{background:#E6F4EC;color:#1F4D36}.mg-fb.no{background:#FDF3DC;color:#5C3D00}.mg-fb h3{margin:0;font-size:19px}
.mg-note{font-size:14px;color:var(--muted,#5B6E73);text-align:center;margin-top:14px}`; document.head.appendChild(st); })();
  const gapBars = (got) => `<span class="mg-bars" aria-label="${got ? GAPL[Math.min(2, got - 1)] + " reached" : "No level reached yet"}">${[0, 1, 2].map((i) => `<i style="${got > i ? `background:${GAPC[i]}` : ""}"></i>`).join("")}</span>`;
  const gapStatus = (r) => (r.got >= 3 ? "Exceeding reached" : r.got ? `${GAPL[r.got - 1]} reached · working on ${GAPL[r.lv]}` : `Working on ${GAPL[r.lv]}`);
  async function gapLoad() {
    const units = [...new Set(visibleLessons().map((x) => unitKey(x.id)).filter(Boolean))].filter((k) => inside(k + "-gap"));
    if (!GAP.bank || GAP.units.join() !== units.join()) { const subs = [];
      for (const k of units) { try { const t = await lessonHTML(k + "-gap"), a = t.indexOf('id="bank">'), b = t.lastIndexOf("<\/script>"); if (a > 0 && b > a) subs.push(...JSON.parse(t.slice(a + 10, b)).subtopics); } catch (e) { /* this unit's questions aren't there yet */ } }
      GAP.bank = Object.fromEntries(subs.map((x) => [x.id, x])); GAP.units = units; }
    const j = await get({ t: "gap", cls: me.cls, name: me.name, code: me.code });
    if (!j || !j.ok) throw new Error(j && j.error || "gap");
    GAP.rows = j.rows || []; GAP.target = j.target === undefined ? 1 : j.target; GAP.at = Date.now();
  }
  const gapTopics = () => (GAP.rows || []).filter((r) => r.in && GAP.bank[r.o]);
  async function gapView() {
    const body = view("Mind the Gap", "Questions picked for you. Get 5 right in a row to move up a level.", `<p class="ldg">Loading your questions…</p>`);
    try { await gapLoad(); } catch (e) { body.innerHTML = `<section class="card msg">${e.message === "gap" || e.message === "old-script" ? "Mind the Gap needs your teacher to update the live class script." : "Couldn't load your questions. Check your connection and try again."}</section>`; return; }
    if (!Object.keys(GAP.bank).length) { body.innerHTML = `<section class="card msg">There are no Mind the Gap questions for your lessons yet.</section>`; return; }
    const T = gapTopics();
    if (!T.length) { body.innerHTML = `<section class="card"><h2>You're all caught up</h2><p>Here's a mix of questions from everything you've learned so far.</p><div class="mg-acts"><button type="button" class="go" data-mix>Start mixed questions</button></div></section>`;
      body.querySelector("[data-mix]").onclick = () => gapRun(null); return; }
    body.innerHTML = `<div class="mg-key">${gapBars(3)}<span>Emerging, Expected, Exceeding</span><span class="sp">Your target: <b>${GAPL[GAP.target]}</b>. When a topic reaches it, you can remove it.</span></div>
      <section class="mg-mix"><div><h2>Mixed</h2><p>Questions from all your topics, in a random order.</p></div><button type="button" class="go" data-mix>Start mixed</button></section>
      <h2>Or choose a topic</h2><div class="mg-grid">${T.map((r, i) => { const B = GAP.bank[r.o]; return `<div class="mg-card"><div class="mg-top"><span class="mg-ls">${E(B.lesson)}</span><button type="button" class="ghost" data-pv="${i}">Preview</button></div>
        <div class="mg-name">${E(B.name)}</div>${gapBars(r.got)}<div class="mg-st">${E(gapStatus(r))}</div>
        <div class="mg-acts"><button type="button" class="go" data-go="${i}">Practise</button>${r.got >= GAP.target + 1 ? `<button type="button" class="ghost" data-rm="${i}">Remove from my list</button>` : ""}</div></div>`; }).join("")}</div>`;
    body.querySelector("[data-mix]").onclick = () => gapRun(null);
    body.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => gapRun(T[+b.dataset.go].o)));
    body.querySelectorAll("[data-pv]").forEach((b) => (b.onclick = () => gapPreview(GAP.bank[T[+b.dataset.pv].o], T[+b.dataset.pv].o)));
    body.querySelectorAll("[data-rm]").forEach((b) => (b.onclick = async () => { b.disabled = true; try { const j = await post({ t: "gaprm", cls: me.cls, name: me.name, code: me.code, o: T[+b.dataset.rm].o }); if (!j || !j.ok) throw new Error(); gapView(); } catch (e) { b.disabled = false; b.textContent = "Couldn't remove it: try again"; } }));
  }
  function gapPreview(B, o) {
    const ov = document.createElement("div"); ov.className = "mg-pop";
    ov.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Preview: ${E(B.name)}"><div class="mg-top"><div><div class="mg-ls" style="display:inline-block">${E(B.lesson)}</div><h2 style="margin:6px 0 0">${E(B.name)}</h2></div><button type="button" class="ghost" data-x aria-label="Close">×</button></div>
      <p style="margin:0">Questions in this topic look like these.</p>${B.preview.map((q, i) => `<div class="mg-ex"><b><i style="background:${GAPC[i]}"></i>${GAPL[i]}</b><div>${E(q)}</div></div>`).join("")}
      <div class="mg-acts"><button type="button" class="go" data-go>Practise this topic</button></div></div>`;
    const close = () => ov.remove(); ov.onclick = (e) => { if (e.target === ov) close(); }; ov.querySelector("[data-x]").onclick = close; ov.querySelector("[data-go]").onclick = () => { close(); gapRun(o); };
    document.body.appendChild(ov); ov.querySelector("[data-x]").focus();
  }
  // the weight of each type at a level: the student's own record, or the types to work on first (from what put it on the list)
  function gapWeights(r, B) { const typ = r.typ || {};
    if (!r.upDone) { (r.up || []).forEach((u) => { const t = /^t:(\d+)$/.exec(u) ? +u.slice(2) : /^s:/.test(u) && B.slot ? B.slot[u.slice(2)] : undefined; const k = `${r.lv}:${t}`; if (t !== undefined && t >= 0 && !typ[k]) typ[k] = [0, 2]; }); r.upDone = 1; }
    r.typ = typ; const w = {}; B.types.forEach((_, t) => (w[t] = (typ[`${r.lv}:${t}`] || [0, 1])[1])); w[-1] = 1; return w; }
  function gapPick(r, B, seen) {
    const lv = r ? r.lv : GAP.target, pool = B.items.filter((it) => it.lv === lv), w = r ? gapWeights(r, B) : null;
    const types = [...new Set(pool.map((it) => it.t))], tw = types.map((t) => (w ? w[t] || 1 : 1));
    let x = Math.random() * tw.reduce((a, b) => a + b, 0), t = types[types.length - 1]; for (let i = 0; i < types.length; i++) { x -= tw[i]; if (x < 0) { t = types[i]; break; } }
    let c = pool.filter((it) => it.t === t && !seen.has(it.k)); if (!c.length) c = pool.filter((it) => !seen.has(it.k)); if (!c.length) c = pool;
    return c[Math.floor(Math.random() * c.length)];
  }
  // one answer (the same rules as Code.gs's gapStep, so the screen moves at once; the server keeps the record)
  function gapStep(r, it, ok) {
    const k = `${r.lv}:${it.t}`, e = it.t >= 0 ? (r.typ[k] || (r.typ[k] = [0, 1])) : null;
    if (e) { if (ok) { e[0]++; e[1] = e[0] >= 6 ? 0.25 : e[0] >= 3 ? 0.5 : e[1]; } else if (e[1] < 1) { e[0] = 0; e[1] = 1; } else e[1] = 2; }
    let up = false, down = false;
    if (ok) { r.run++; if (r.run >= 5) { r.got = Math.max(r.got, r.lv + 1); if (r.lv < 2) r.lv++; r.run = 0; r.prov = 0; r.tries = 0; up = true; } }
    else { r.run = 0; if (r.prov && r.lv === 1) { r.tries++; if (r.tries >= 2) { r.lv = 0; r.got = 0; r.prov = 0; r.tries = 0; down = true; } } }
    r.seen = (r.seen || []).concat([it.k]); return { up, down };
  }
  function gapRun(only) {
    const T = gapTopics(), seen = new Set(T.flatMap((r) => r.seen || [])), mixAll = !T.length, ids = Object.keys(GAP.bank); let n = 0, cur = null;
    const next = () => { const r = only ? T.find((x) => x.o === only) : mixAll ? null : T[Math.floor(Math.random() * T.length)], o = r ? r.o : ids[Math.floor(Math.random() * ids.length)], B = GAP.bank[o], it = gapPick(r, B, seen);
      seen.add(it.k); n++; cur = { r, B, it, o }; draw(); };
    const head = only ? (() => { const B = GAP.bank[only]; return `${E(B.lesson)} · ${E(B.name)}`; })() : mixAll ? "Mixed questions" : "Mixed: all your topics";
    const body = view("Mind the Gap", head, `<div data-mg></div>`), host = body.querySelector("[data-mg]");
    app.querySelector("[data-back]").textContent = "← Back"; app.querySelector("[data-back]").onclick = () => gapView();
    function draw(fb) { const { r, B, it } = cur, item = { q: it, m: 1 };
      host.innerHTML = `${r ? `<div class="mg-run" aria-label="${r.run} right in a row">In a row ${[0, 1, 2, 3, 4].map((i) => `<i class="${i < r.run ? "on" : ""}"></i>`).join("")} <b>${r.run} of 5</b></div>` : ""}
        <section class="mg-q"><div class="mg-qh"><span><span class="mg-ls">${E(B.lesson)}</span> <b>${E(B.name)}</b></span>${r ? `<span style="display:flex;gap:8px;align-items:center">${gapBars(r.got)}<span class="mg-st">${E(gapStatus(r))}</span></span>` : ""}</div>
        <div class="mg-st">Question ${n}</div><p class="mg-qt">${E(it.q)}</p>${it.svg ? `<div class="ut-svg">${it.svg}</div>` : ""}
        ${fb ? fb : `<div class="ut-parts">${partsHTML(partsOf(item), "mg")}</div><div class="mg-acts"><button type="button" class="go" data-check>Check</button></div><p class="mg-st" style="margin:0">Work it out on paper or in your notepad, then put in your answer.</p>`}</section>
        <p class="mg-note">Every question is new and marked for you. Stop whenever you like: your progress is saved.</p>`;
      if (fb) { const nb = host.querySelector("[data-next]"); if (nb) { nb.onclick = next; nb.focus(); } const rb = host.querySelector("[data-rm]"); if (rb) rb.onclick = async () => { rb.disabled = true; try { await post({ t: "gaprm", cls: me.cls, name: me.name, code: me.code, o: cur.o }); } catch (e) { /* the list shows it again next time */ } gapView(); }; return; }
      const ans = [], ps = partsOf(item);
      host.querySelectorAll(".ut-p").forEach((pe) => { const j = +pe.dataset.j, inp = pe.querySelector("input");
        if (inp) { inp.oninput = () => (ans[j] = inp.value.trim()); inp.onkeydown = (e) => { if (e.key === "Enter") host.querySelector("[data-check]").click(); }; }
        pe.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => { ans[j] = JSON.parse(b.dataset.v); pe.querySelectorAll("[data-v]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); })); });
      const first = host.querySelector(".ut-p input"); if (first) first.focus();
      host.querySelector("[data-check]").onclick = () => {
        if (ps.some((_, j) => ans[j] === undefined || ans[j] === "")) { host.querySelector("[data-check]").textContent = "Answer every part first"; return; }
        const ok = markParts(item, ans)[0] >= 1;
        let res = { up: false, down: false }; if (r) { res = gapStep(r, it, ok); post({ t: "gapans", cls: me.cls, name: me.name, code: me.code, o: cur.o, k: it.k, ok, typ: r.typ }).catch(() => {}); }
        const right = ps.map((p) => rightAns(p)).join(", ");
        const atTarget = r && res.up && r.got >= GAP.target + 1;
        draw(ok ? `<div class="mg-fb ok"><h3>${res.up ? `5 in a row: ${GAPL[r.got - 1]} reached.` : "Right."}</h3>${res.up && r.got < 3 ? `<div>The next questions are at ${GAPL[r.lv]}.</div>` : ""}${atTarget ? `<div>This topic has reached your target, so you can remove it from your list or keep going.</div>` : ""}
            <div class="mg-acts"><button type="button" class="go" data-next>${atTarget ? "Keep going" : "Next question"}</button>${atTarget ? `<button type="button" class="ghost" data-rm>Remove from my list</button>` : ""}</div></div>`
          : `<div class="mg-fb no"><h3>Not quite. The answer is ${E(right)}.</h3>${it.a ? `<div>${E(it.a)}</div>` : ""}${it.h ? `<div><b>How to do it:</b> ${E(it.h)}</div>` : ""}${res.down ? `<div>Let's go back to ${GAPL[0]} questions for this topic first.</div>` : ""}
            <div class="mg-acts"><button type="button" class="go" data-next>Next question</button></div></div>`);
      };
    }
    next();
  }

