  // ---- Mind the Gap, staff side: each class's targets and percentages (its own tab), and one student's list (on their profile) ----
  const GAPT = (() => {
    const LV = ["Emerging", "Expected", "Exceeding"], C = ["#A8DCCB", "#4FB394", "#12806E"], N = () => window.GAPNAMES || {};
    const bars = (got) => `<span class="mg-bars" style="width:96px;display:inline-flex">${[0, 1, 2].map((i) => `<i style="${got > i ? `background:${C[i]}` : ""}"></i>`).join("")}</span>`;
    const sel = (v, attrs) => `<select ${attrs}>${LV.map((l, i) => `<option value="${i}"${i === v ? " selected" : ""}>${l}</option>`).join("")}</select>`;
    const name = (o) => { const x = N()[o]; return x ? x.n : o; };
    // how each question type is going, from Mind the Gap: weak (a recent wrong), strong (3 or more right since), or still to show
    const types = (r) => { const x = N()[r.o], out = { weak: [], strong: [] }; if (!x) return out;
      Object.keys(r.typ || {}).forEach((k) => { const [lv, t] = k.split(":").map(Number), v = r.typ[k], lab = `${x.t[t] || "Type " + (t + 1)} (${LV[lv]})`; if (v[1] >= 2) out.weak.push(lab); else if (v[1] < 1) out.strong.push(lab); }); return out; };
    async function tab(m, ctx) { // ctx: { key, user, classes, canEdit, open(cls, name) }
      const cs = ctx.classes.slice().sort(); let cls = (() => { try { return localStorage.getItem("jw-gapcls") || ""; } catch (e) { return ""; } })(); if (!cs.includes(cls)) cls = cs[0] || "";
      m.innerHTML = `<div class="shead"><div><h1>Mind the Gap</h1><p>Set the level each student has to reach. Once a topic on their Mind the Gap list reaches it, the student can remove it. A lesson section adds a topic when a student gets less than the first percentage right first time, or answers less than the second percentage of it.</p></div></div>
        <section class="card"><div class="mg-row"><label>Class <select data-c>${cs.map((c) => `<option${c === cls ? " selected" : ""}>${E(c)}</option>`).join("")}</select></label><span data-thr></span></div></section><div data-g><p class="ldg">Loading…</p></div>`;
      const box = m.querySelector("[data-g]"), thrBox = m.querySelector("[data-thr]");
      const draw = async () => { box.innerHTML = `<p class="ldg">Loading…</p>`; let j; try { j = await get({ t: "gapclass", key: ctx.key, user: ctx.user, cls }); if (!j || !j.ok) throw new Error(j && j.error); } catch (e) { box.innerHTML = `<section class="card msg">${e.message === "key" ? "You can't see this class." : "Couldn't load this. Mind the Gap needs the updated live class script."}</section>`; return; }
        thrBox.innerHTML = ctx.canEdit ? `<label>Right first time below <input type="number" min="10" max="100" step="5" value="${j.thr.f}" data-f>%</label><label>Answered below <input type="number" min="10" max="100" step="5" value="${j.thr.d}" data-d>%</label><button type="button" class="sh-line" data-st>Save</button><span class="muted" data-sm></span>` : `<span class="muted">Right first time below ${j.thr.f}% · answered below ${j.thr.d}%</span>`;
        const st = thrBox.querySelector("[data-st]"); if (st) st.onclick = async () => { st.disabled = true; const sm = thrBox.querySelector("[data-sm]"); try { const r = await post({ t: "gapthr", key: ctx.key, user: ctx.user, cls, f: +thrBox.querySelector("[data-f]").value, d: +thrBox.querySelector("[data-d]").value }); if (!r || !r.ok) throw new Error(); sm.textContent = `✓ Saved: ${r.thr.f}% and ${r.thr.d}%.`; } catch (e) { sm.textContent = "Couldn't save: try again."; } st.disabled = false; };
        const S = j.students || [];
        box.innerHTML = `${ctx.canEdit ? `<section class="card"><div class="mg-row"><label>Set the whole class to ${sel(1, "data-all")}</label><button type="button" class="sh-solid" data-apply>Apply</button><span class="muted" data-am></span></div></section>` : ""}
          <div class="card" style="padding:0;overflow-x:auto"><table class="mg-t"><thead><tr><th scope="col" style="width:30%">Student</th><th scope="col" style="width:22%">Target level</th><th scope="col">On their list</th><th scope="col">At target</th><th scope="col">Removed</th></tr></thead>
          <tbody>${S.map((s, i) => `<tr><th scope="row"><button type="button" class="link" data-open="${i}">${E(firstLast(s.name))}</button></th><td>${ctx.canEdit ? sel(s.target, `data-t="${i}" aria-label="Target level for ${E(firstLast(s.name))}"`) : LV[s.target]}</td><td>${s.on}</td><td>${s.at}</td><td>${s.rm}</td></tr>`).join("") || `<tr><td colspan="5" class="muted">No students in this class.</td></tr>`}</tbody></table></div>
          <p class="muted">Changing a level here also changes it on the student's profile, and the other way round.</p>`;
        box.querySelectorAll("[data-t]").forEach((s) => (s.onchange = async () => { s.disabled = true; try { const r = await post({ t: "gaptarget", key: ctx.key, user: ctx.user, cls, names: [S[+s.dataset.t].name], target: +s.value }); if (!r || !r.ok) throw new Error(); } catch (e) { alert("Couldn't save that. Try again."); } s.disabled = false; }));
        box.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => ctx.open && ctx.open(cls, S[+b.dataset.open].name)));
        const ap = box.querySelector("[data-apply]"); if (ap) ap.onclick = async () => { ap.disabled = true; const am = box.querySelector("[data-am]"); try { const r = await post({ t: "gaptarget", key: ctx.key, user: ctx.user, cls, names: S.map((s) => s.name), target: +box.querySelector("[data-all]").value }); if (!r || !r.ok) throw new Error(); draw(); } catch (e) { am.textContent = "Couldn't save: try again."; ap.disabled = false; } };
      };
      m.querySelector("[data-c]").onchange = (e) => { cls = e.target.value; try { localStorage.setItem("jw-gapcls", cls); } catch (x) { /* fine */ } draw(); };
      draw();
    }
    async function profile(host, cls, nm, ctx) { // the section on a student's profile
      const box = host.querySelector("[data-gapp]"); if (!box) return;
      box.innerHTML = `<section class="card"><h2>Mind the Gap</h2><p class="muted">Loading…</p></section>`;
      let j; try { j = await get({ t: "gap", key: ctx.key, user: ctx.user, cls, name: nm }); if (!j || !j.ok) throw new Error(); } catch (e) { box.innerHTML = `<section class="card"><h2>Mind the Gap</h2><p class="muted">Mind the Gap needs the updated live class script.</p></section>`; return; }
      if (!box.isConnected) return;
      const rows = (j.rows || []).filter((r) => r.in || r.rm).sort((a, b) => (b.in - a.in) || a.o.localeCompare(b.o));
      box.innerHTML = `<section class="card"><div class="mg-row" style="justify-content:space-between"><h2 style="margin:0">Mind the Gap</h2><label>Target level ${ctx.canEdit ? sel(j.target, "data-pt") : `<b>${LV[j.target]}</b>`}</label></div>
        ${rows.length ? `<div style="overflow-x:auto"><table class="mg-t"><thead><tr><th scope="col" style="width:34%">Topic</th><th scope="col" style="width:26%">Level reached</th><th scope="col">Question types</th><th scope="col" style="width:16%">Status</th></tr></thead><tbody>
          ${rows.map((r) => { const t = types(r), why = Object.keys(r.why || {}).map((k) => ({ lesson: "lesson", exit: "exit ticket", dn: "Do Now", test: "unit test" })[k] || k).join(", ");
            return `<tr><th scope="row"><small class="muted">${E(r.o.split("#")[0])}</small><br>${E(name(r.o))}</th><td>${bars(r.got)} ${r.got ? LV[r.got - 1] : "Not yet"}</td>
              <td>${t.weak.length ? `<div><b style="color:#9A2E1F">Weak:</b> ${E(t.weak.join(", "))}</div>` : ""}${t.strong.length ? `<div><b style="color:#1F6B45">Strong:</b> ${E(t.strong.join(", "))}</div>` : ""}${!t.weak.length && !t.strong.length ? `<span class="muted">${r.n ? "Not enough answers yet" : "Not started"}</span>` : ""}</td>
              <td>${r.in ? `${r.got >= j.target + 1 ? "<b style='color:#0F6E5E'>At target</b> · " : ""}on their list<br><small class="muted">from ${E(why)}</small>` : `Removed by them · ${day(r.rm)}`}</td></tr>`; }).join("")}</tbody></table></div>` : `<p class="muted">Nothing on their list yet. Topics are added from Do Now, exit tickets, unit tests and lesson sections.</p>`}</section>`;
      const pt = box.querySelector("[data-pt]"); if (pt) pt.onchange = async () => { pt.disabled = true; try { const r = await post({ t: "gaptarget", key: ctx.key, user: ctx.user, cls, names: [nm], target: +pt.value }); if (!r || !r.ok) throw new Error(); profile(host, cls, nm, ctx); } catch (e) { alert("Couldn't save that. Try again."); pt.disabled = false; } };
    }
    (() => { const s = document.createElement("style"); s.textContent = `.mg-row{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center}.mg-row label{display:flex;gap:8px;align-items:center;font-weight:600}.mg-row input[type=number]{width:70px}
.mg-t{width:100%;border-collapse:separate;border-spacing:0}.mg-t th,.mg-t td{text-align:left;padding:10px 14px;border-bottom:1px solid var(--rule,#E1E8EA);vertical-align:top}.mg-t thead th{background:var(--soft,#EEF3F4);font-size:13px}
.mg-t tbody tr:last-child th,.mg-t tbody tr:last-child td{border-bottom:0}.mg-bars{display:flex;gap:4px}.mg-bars i{display:block;height:10px;flex:1;border-radius:999px;background:#E3E9EB}`; document.head.appendChild(s); })();
    return { tab, profile };
  })();
