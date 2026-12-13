// ---------- Outstanding work (staff): the lessons set for each class, their deadlines, and who hasn't done enough ----------
// A lesson counts once the teacher sets it for a class. Each student's level says how much of it they must do:
// 0 none (concept checks, key words and exit ticket only), 1 green (+ bronze practice), 2 up to yellow (+ silver), 3 up to red (+ gold).
const DUE = (() => {
  const LV = ["No category", "Bronze", "Silver", "Gold"];
  const ST = { check: "Handed in: check", notstarted: "Not started", incomplete: "Incomplete", wrong: "Mostly wrong", complete: "Complete", excused: "Excused" };
  let D = null, C = null, F = { cls: "", unit: "", lesson: "", status: "action", miss: "", when: "all" }, box = null, note = "";
  const E = (s) => HOME.E(s), nk = (c, n) => { n = String(n || "").replace(/\s+/g, " ").replace(/\s*,\s*/g, ", ").trim(); if (n.indexOf(",") < 0) { const w = n.split(" "); if (w.length > 1) n = w[w.length - 1] + ", " + w.slice(0, -1).join(" "); } return String(c || "").toUpperCase() + "|" + n.toLowerCase(); }; // the same as the script's nameKey
  const lnum = (id) => { const m = String(id).match(/u(\d+)-l(\d+)/i); return m ? +m[1] * 1000 + +m[2] : 0; };
  const unitOf = (id) => (String(id).match(/^(u\d+)/i) || ["", ""])[1].toUpperCase();
  const linkOf = (id) => (D.links || []).find((x) => String(x.id).toUpperCase() === String(id).toUpperCase());
  const lname = (id) => { const l = linkOf(id), s = D.sets.find((x) => x.lesson === id); return `${String(id).toUpperCase()}${(l && l.title) || (s && s.title) ? " " + ((l && l.title) || s.title) : ""}`; };
  const when = (ms) => { if (!ms) return "No deadline"; const d = new Date(ms), h = d.getHours(), m = d.getMinutes();
    return `${d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}, ${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}`; };
  const may = (c) => (D.canEdit || []).includes(c);
  // which saved answers a student at this level must do
  const CAT_RULES = (() => { const base = [[/^dn\d+$/, 0], [/^kwmatch$/, 0], [/^cc\d+$/, 0], [/^exA\d+$/, 0]], G = /^a\d+-green-/, Y = /^a\d+-yellow-/, R = /^a(\d+)-red-/, B = /^tp-bronze-/, S = /^tp-silver-/, Au = /^tp-gold-/;
    return [base, base.concat([[G, 0], [B, 0]]), base.concat([[G, 0], [Y, 0], [R, 1], [B, 0], [S, 0], [Au, 1]]), base.concat([[Y, 0], [R, 0], [S, 0], [Au, 0]])]; })(); // 0 no category, 1 Bronze, 2 Silver, 3 Gold: [question keys, 0 all of them / 1 at least one]
  const catReq = (req, lv) => { const out = []; (CAT_RULES[lv] || CAT_RULES[0]).forEach(([re, one]) => { const g = req.filter((x) => re.test(x[0])); if (!g.length) return; if (!one) { out.push(...g); return; } const by = {}; g.forEach((x) => { const m = re.exec(x[0]); (by[(m && m[1]) || ""] = by[(m && m[1]) || ""] || []).push(x); }); Object.values(by).forEach((p) => { const d = p.filter((x) => x[1]); out.push(...(d.length ? d : p.slice(0, 1))); }); }); return out; }; // "at least one" is per L.O. for activities, per lesson for practice
  const group = (k) => { if (k === "kwmatch") return "Key words"; if (/^dn\d/.test(k)) return "Do Now"; let m = k.match(/^cc(\d+)/); if (m) return `Concept check L.O.${+m[1] + 1}`;
    m = k.match(/^a(\d+)-(\w+)-/); if (m) return `L.O.${+m[1] + 1} ${m[2]}`; m = k.match(/^tp-(\w+)-/); if (m) return `Practice ${m[1]}`; return /^exA/.test(k) ? "Exit ticket" : k; };
  const qname = (k) => { let m = k.match(/^a(\d+)-(\w+)-(\d+)/); if (m) return `L.O.${+m[1] + 1} ${m[2]} Q${+m[3] + 1}`; m = k.match(/^tp-(\w+)-(\d+)/); if (m) return `Practice ${m[1]} Q${+m[2] + 1}`; m = k.match(/^exA(\d+)/); if (m) return `Exit ticket Q${+m[1] + 1}`; return group(k); };
  const levelOf = (c, n) => { const s = (D.students[c] || []).find((x) => nk(c, x.name) === nk(c, n)); return s && s.level !== null && s.level !== undefined ? s.level : D.rules[c].level; };
  // one student, one set lesson
  function judge(set, name) {
    const c = set.cls, k = nk(c, name), lv = levelOf(c, name), w = D.work.find((x) => x.cls === c && nk(c, x.name) === k && x.lesson === set.lesson);
    const marks = D.marks[`${k}|${set.lesson}`] || {}, thr = D.rules[c].thr, ex = D.excused.includes(`${k}|${set.lesson}`);
    const r = { set, name, lv, w, ex, handed: w ? w.handed : 0, old: !!(w && w.v < 5), miss: {}, missN: 0, missK: [], req: 0, right: 0, wrong: [], unmarked: 0,
      asked: (D.redo || []).filter((x) => x.cls === c && nk(c, x.name) === k && x.lesson === set.lesson).sort((a, b) => b.at - a.at)[0] || null };
    if (w) catReq((w.req || []).map(([q, d, ok, by]) => { const t = marks[q]; return t === 1 || t === 0 ? [q, 1, t, "t"] : [q, d, ok, by]; }), lv).forEach(([q, d, ok, by]) => { r.req++;
      if (!d) { const g = group(q); r.miss[g] = r.miss[g] || [0, 0]; r.miss[g][1]++; r.missN++; r.missK.push(q); return; }
      const g = group(q); if (r.miss[g]) r.miss[g][0]++; else r.miss[g] = [1, 1, true];
      if (ok === 1) r.right++; else if (ok === 0) r.wrong.push(q); else r.unmarked++; });
    Object.keys(r.miss).forEach((g) => { if (r.miss[g][2]) { delete r.miss[g]; } });
    const marked = r.right + r.wrong.length; r.pct = marked ? Math.round((100 * r.right) / marked) : null;
    r.status = ex ? "excused" : w && w.handed && !(w.req || []).some((x) => x[1]) ? "check" : !w || !(w.req || []).some((x) => x[1]) ? "notstarted" : r.missN ? "incomplete" : r.pct !== null && r.pct < thr ? "wrong" : "complete";
    r.overdue = set.due && set.due < D.now && !["complete", "excused"].includes(r.status);
    return r;
  }
  // done-of-total for each part still missing (counting the ones already done in that part)
  function missText(r) {
    if (!r.w) return "Not opened yet";
    const mk = D.marks[`${nk(r.set.cls, r.name)}|${r.set.lesson}`] || {}, tot = {}; catReq((r.w.req || []).map(([q, d, ok, by]) => [q, d || [0, 1].includes(mk[q]) ? 1 : 0, ok, by]), r.lv).forEach(([q, d]) => { const g = group(q), t = tot[g] || (tot[g] = [0, 0]); t[1]++; if (d) t[0]++; });
    return Object.keys(tot).filter((g) => tot[g][0] < tot[g][1]).map((g) => `<div class="du-ml">${E(g)}: <b>${tot[g][0]} of ${tot[g][1]}</b></div>`).join("");
  }
  function allRows() {
    const out = []; D.sets.forEach((s) => (D.students[s.cls] || []).forEach((st) => out.push(judge(s, st.name))));
    return out.sort((a, b) => (b.overdue - a.overdue) || ((a.set.due || 9e15) - (b.set.due || 9e15)) || a.set.cls.localeCompare(b.set.cls) || lnum(a.set.lesson) - lnum(b.set.lesson) || a.name.localeCompare(b.name));
  }
  const fits = (r) => (!F.cls || r.set.cls === F.cls) && (!F.unit || unitOf(r.set.lesson) === F.unit) && (!F.lesson || r.set.lesson === F.lesson) &&
    (F.when === "all" || (F.when === "overdue" ? r.set.due && r.set.due < D.now : !r.set.due || r.set.due >= D.now)) &&
    (!F.miss || Object.keys(r.miss).some((g) => g.toLowerCase().indexOf(F.miss) >= 0));
  const lvSel = (v, dflt, attrs) => `<select ${attrs}>${dflt !== undefined ? `<option value=""${v === null || v === undefined ? " selected" : ""}>Class category (${E(LV[dflt])})</option>` : ""}${LV.map((l, i) => `<option value="${i}"${v === i ? " selected" : ""}>${E(l)}</option>`).join("")}</select>`;

  async function load(c, keepNote) {
    if (!keepNote) note = "";
    box.innerHTML = `<section class="wait">Loading set lessons and everyone's work…</section>`;
    try { const j = await C.get({ t: "outstanding", key: C.key() }); if (!j.ok) throw new Error(j.error || "no"); D = j; }
    catch (e) { box.innerHTML = `<div class="card msg">${e.message === "old-script" ? "The live class script needs updating first: paste the new Code.gs and deploy a new version." : "Couldn't load the outstanding work. Is the new Code.gs deployed?"} <button type="button" class="ghost dark" data-again>Try again</button></div>`; box.querySelector("[data-again]").onclick = () => load(); return; }
    if (c !== undefined) F.cls = c; if (F.cls && !D.students[F.cls]) F.cls = "";
    if (!F.cls && Object.keys(D.students).length === 1) F.cls = Object.keys(D.students)[0];
    draw();
  }
  function draw() {
    const rows = allRows(), cs = Object.keys(D.students).sort(), base = rows.filter(fits), shown = base.filter((r) => F.status === "all" || (F.status === "action" ? ["notstarted", "incomplete", "wrong"].includes(r.status) : r.status === F.status));
    const n = (s) => base.filter((r) => r.status === s).length, units = [...new Set(D.sets.filter((s) => !F.cls || s.cls === F.cls).map((s) => unitOf(s.lesson)))].sort((a, b) => lnum(a + "-l0") - lnum(b + "-l0"));
    const lessons = [...new Set(D.sets.filter((s) => (!F.cls || s.cls === F.cls) && (!F.unit || unitOf(s.lesson) === F.unit)).map((s) => s.lesson))].sort((a, b) => lnum(a) - lnum(b));
    box.innerHTML = `<div class="shead"><div><h1>Outstanding work</h1><p>Lessons count once you <b>set</b> them for a class. Each student's category says how much they must do. Everyone: the Do Now, key words, concept checks and exit ticket. <b>Bronze</b>: every green question and all the bronze practice. <b>Silver</b>: every green and yellow question, at least one red in each L.O., all the bronze and silver practice and at least one gold. <b>Gold</b>: every yellow and red question, and all the silver and gold practice. <b>Mostly wrong</b> means fewer of their marked answers are right than the class's pass mark. Your pass or fail on a question always counts over the computer's or the student's own mark.</p></div></div>
      ${note ? `<div class="note good du-note">${E(note)}</div>` : ""}
      <div class="filters du-f"><select data-f="cls" aria-label="Class"><option value="">All classes</option>${cs.map((c) => `<option${c === F.cls ? " selected" : ""}>${E(c)}</option>`).join("")}</select>
        <select data-f="unit" aria-label="Unit"><option value="">All units</option>${units.map((u) => `<option${u === F.unit ? " selected" : ""}>${E(u)}</option>`).join("")}</select>
        <select data-f="lesson" aria-label="Lesson"><option value="">All set lessons</option>${lessons.map((l) => `<option value="${E(l)}"${l === F.lesson ? " selected" : ""}>${E(lname(l))}</option>`).join("")}</select>
        <select data-f="when" aria-label="Deadline"><option value="all">Any deadline</option><option value="overdue"${F.when === "overdue" ? " selected" : ""}>Deadline passed</option><option value="upcoming"${F.when === "upcoming" ? " selected" : ""}>Deadline still to come</option></select>
        <select data-f="miss" aria-label="Missing"><option value="">Missing anything</option>${[["key words", "Missing key words"], ["concept check", "Missing a concept check"], ["l.o.", "Missing L.O. activities"], ["practice", "Missing practice"], ["exit", "Missing the exit ticket"]].map(([v, l]) => `<option value="${v}"${F.miss === v ? " selected" : ""}>${l}</option>`).join("")}</select></div>
      <div class="chips du-chips">${[["action", `Needs action (${n("notstarted") + n("incomplete") + n("wrong")})`], ["notstarted", `Not started (${n("notstarted")})`], ["incomplete", `Incomplete (${n("incomplete")})`], ["wrong", `Mostly wrong (${n("wrong")})`], ["complete", `Complete (${n("complete")})`], ...(n("check") ? [["check", `Handed in: check (${n("check")})`]] : []), ["excused", `Excused (${n("excused")})`], ["all", "Everyone"]].map(([v, l]) => `<button type="button" data-st="${v}" aria-pressed="${F.status === v}">${E(l)}</button>`).join("")}</div>
      ${F.cls ? classCard(F.cls) : `<div class="card du-hint">Choose a class to set lessons, change deadlines, put each student in a category and turn on auto-set.</div>`}
      <div class="card du-list">${!D.sets.filter((s) => !F.cls || s.cls === F.cls).length ? `<p class="muted">No lessons are set${F.cls ? ` for ${E(F.cls)}` : ""} yet.</p>` : !shown.length ? `<p class="muted">Nobody here. ${F.status === "action" ? "Everyone has done enough." : ""}</p>` :
        `${shown.filter(canAsk).length > 1 ? `<div class="lrow du-bulk"><span class="muted">${shown.filter(canAsk).length} students here still need to do something.</span><span class="sp"></span><button type="button" class="go" data-askall>Ask all ${shown.filter(canAsk).length} to finish</button></div>` : ""}<table class="du-t"><thead><tr><th>Student</th><th>Lesson</th><th>Deadline</th><th>Status</th><th>Still to do</th><th>Level</th><th></th></tr></thead><tbody>${shown.map(rowHTML).join("")}</tbody></table>`}</div>
      ${C.own() ? holidaysCard() : ""}`;
    wire();
  }
  // a redo request for exactly what's missing and what's wrong (the whole lesson if they haven't started)
  function finishItem(r) {
    const keys = r.status === "notstarted" ? [] : [...r.missK, ...r.wrong], parts = keys.length ? keys.slice(0, 120).map((k) => "q:" + k) : ["all"], labels = {};
    keys.forEach((k) => (labels["q:" + k] = qname(k)));
    const due = r.set.due && r.set.due > D.now ? ` by ${when(r.set.due)}` : "";
    return { cls: r.set.cls, name: r.name, lesson: r.set.lesson, title: (linkOf(r.set.lesson) || {}).title || r.set.title || "", parts, labels,
      note: parts[0] === "all" ? `Please do this lesson${due}. It's set for your class.` : `Please finish these${due}${r.wrong.length ? ", and have another go at the ones that weren't right" : ""}.` };
  }
  const canAsk = (r) => may(r.set.cls) && ["notstarted", "incomplete", "wrong"].includes(r.status);
  function rowHTML(r) {
    const c = r.set.cls, l = linkOf(r.set.lesson), wr = r.wrong.length ? `${r.wrong.length} wrong${r.pct !== null ? ` (${r.pct}% right)` : ""}` : r.pct !== null ? `${r.pct}% right` : "";
    const stuck = r.status === "check" ? `Handed in${r.handed > 1 ? ` ${r.handed} times` : ""}, but from before the platform recorded each question, so it can't tell what's missing. Open their book to check, or ask them to open the lesson once: it updates then.` : r.status === "incomplete" ? missText(r) : E(r.status === "notstarted" ? (r.w ? "Opened, nothing answered" : "Not opened yet") : r.status === "wrong" ? `${wr}: ${r.wrong.slice(0, 6).map(qname).join(", ")}${r.wrong.length > 6 ? "…" : ""}` : wr);
    return `<tr data-c="${E(c)}" data-n="${E(r.name)}" data-l="${E(r.set.lesson)}" class="du-${r.status}${r.overdue ? " late" : ""}"><td><b>${E(r.name)}</b>${F.cls ? "" : `<span class="muted"> ${E(c)}</span>`}</td><td><b>${E(r.set.lesson)}</b><div class="muted small">${E(((linkOf(r.set.lesson) || {}).title) || r.set.title || "")}</div></td>
      <td class="du-due">${E(when(r.set.due))}${r.overdue ? ` <span class="tag late">Overdue</span>` : ""}</td><td><span class="tag ${r.status}">${ST[r.status]}</span>${r.status !== "excused" && r.w ? `<div class="muted small">${r.handed ? `Handed in${r.handed > 1 ? ` ${r.handed} times` : ""}` : "Not handed in"}</div>` : ""}${r.asked ? `<div class="small du-asked">↻ ${r.asked.auto ? "Auto-set" : "Asked to finish"} ${E(new Date(r.asked.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }))}</div>` : ""}</td>
      <td class="du-miss">${stuck}${r.status === "incomplete" && r.wrong.length ? `<div class="muted small">${E(wr)} so far</div>` : ""}${r.unmarked ? `<div class="muted small">${r.unmarked} waiting for your marking</div>` : ""}${r.old && r.status !== "check" ? `<div class="muted small">From an older hand-in: practice tiers they didn't choose then aren't recorded. It updates when they next open the lesson.</div>` : ""}</td>
      <td>${may(c) ? lvSel((D.students[c].find((x) => nk(c, x.name) === nk(c, r.name)) || {}).level, D.rules[c].level, `data-lv aria-label="Category for ${E(r.name)}"`) : E(LV[r.lv])}</td>
      <td class="du-act">${canAsk(r) ? `<button type="button" class="go du-ask" data-ask>${r.asked ? "Ask again" : "Ask them to finish this"}</button>` : ""}${may(c) ? `<button type="button" class="ghost dark" data-ex>${r.ex ? "Not excused" : "Excuse"}</button>` : ""}${l && l.url ? `<a class="ghost dark btn" href="${E(l.url)}#markq=${encodeURIComponent(c)}" target="_blank" rel="noopener">Mark questions</a>` : ""}</td></tr>`;
  }
  function classCard(c) {
    const R = D.rules[c], ed = may(c), sets = D.sets.filter((s) => s.cls === c).sort((a, b) => lnum(a.lesson) - lnum(b.lesson)), free = (D.links || []).filter((l) => !sets.some((s) => s.lesson === String(l.id).toUpperCase())).sort((a, b) => lnum(a.id) - lnum(b.id));
    return `<div class="card du-class"><h2>${E(c)}</h2>
      <div class="du-rules">${ed ? `<label>Category for the class ${lvSel(R.level, undefined, `data-rl`)}</label>
        <label>Deadline <select data-rd><option value="monday"${R.due === "monday" ? " selected" : ""}>The next Monday, 8am</option><option value="none"${R.due === "none" ? " selected" : ""}>No deadline</option></select></label>
        <label>Mostly wrong below <input type="number" min="0" max="100" step="5" value="${R.thr}" data-rt style="width:72px">% right</label>` : `<span>Category: <b>${E(LV[R.level])}</b> · Deadline: <b>${R.due === "none" ? "none" : "the next Monday, 8am"}</b> · Mostly wrong below <b>${R.thr}%</b></span>`}</div>
      ${autoCard(c, ed)}
      ${dnCard(c, ed)}
      ${rlCard(c, ed)}
      <h3>Lessons counted for ${E(c)}</h3><p class="muted small">Lessons you set, and lessons taught to the class: taught live with you, or handed in by more than half the class. A lesson a student only opened early doesn't count until then.</p>${sets.length ? `<table class="du-sets"><thead><tr><th>Lesson</th><th>Set</th><th>Deadline</th>${ed ? "<th></th>" : ""}</tr></thead><tbody>${sets.map((s) => `<tr data-id="${E(s.id)}" data-at="${s.at}"><td>${E(lname(s.lesson))}</td><td>${E(new Date(s.at).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }))}${s.auto ? `<div class="muted small">${s.auto === "live" ? "Taught live" : "Most of the class handed in"}</div>` : ""}</td>
        <td>${ed ? `<input type="date" data-dd value="${s.due ? new Date(s.due).toLocaleDateString("en-CA") : ""}" aria-label="Deadline for ${E(s.lesson)}"> <button type="button" class="link" data-dm>Next Monday</button> <button type="button" class="link" data-dn>No deadline</button>` : E(when(s.due))}</td>${ed ? `<td><button type="button" class="ghost dark" data-un>${s.auto ? "Don't count it" : "Unset"}</button></td>` : ""}</tr>`).join("")}</tbody></table>` : `<p class="muted">None yet.</p>`}
      ${ed ? `<div class="lrow du-setrow"><select data-pick aria-label="Lesson to set"><option value="">Choose a lesson to set…</option>${free.map((l) => `<option value="${E(l.id)}">${E(l.id.toUpperCase())} ${E(l.title || "")}</option>`).join("")}</select><button type="button" class="go" data-set>Set it</button><span class="muted small">${R.due === "none" ? "No deadline." : "Due the next Monday at 8am (skipping holidays)."}</span></div>` : ""}
      ${ed ? `<details class="du-levels" open><summary>Each student's category</summary><p class="muted small">Students without one use the class's category. Bronze: green questions and bronze practice. Silver: green and yellow, at least one red in each L.O., bronze and silver practice and at least one gold. Gold: yellow and red, silver and gold practice. Everyone also does the Do Now, key words, concept checks and exit ticket.</p><table><tbody>${(D.students[c] || []).map((s) => `<tr data-n="${E(s.name)}"><td>${E(s.name)}</td><td>${lvSel(s.level, R.level, `data-lv aria-label="Category for ${E(s.name)}"`)}</td></tr>`).join("")}</tbody></table></details>` : ""}</div>`;
  }
  // auto-set: unfinished work set for each student by itself, a number of days after the lesson was set or taught
  function autoCard(c, ed) {
    const R = D.rules[c], n = R.ask || 0, L = D.autoLast, last = L && L.at ? `Last run ${E(new Date(L.at).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}${L.error ? " (it hit a problem)" : `: ${L.n} request${L.n === 1 ? "" : "s"} sent`}.` : "";
    return `<div class="du-auto"><h3>Auto-set unfinished work</h3><p class="muted small">Each morning from 7am, for each lesson counted for ${E(c)}: anyone who hasn't done what their category needs is sent a request for exactly what's missing (the whole lesson if they haven't started), and anyone Mostly wrong is asked to have another go at the ones they got wrong. Each is sent once per lesson, and never on top of a request that's still open. It shows on their home page and in the lesson. ${last}</p>
      ${ed ? `<div class="lrow"><label>Send it <select data-ak aria-label="Auto-set for ${E(c)}"><option value="0"${!n ? " selected" : ""}>Off</option>${[1, 2, 3, 4, 5, 7, 10, 14].map((d) => `<option value="${d}"${n === d ? " selected" : ""}>${d} day${d === 1 ? "" : "s"} after the lesson</option>`).join("")}</select></label><button type="button" class="go" data-an>Ask now</button><span class="muted small">${n ? `Ask now sends it to anyone with a lesson ${n} day${n === 1 ? "" : "s"} old or more.` : "Ask now sends it for every counted lesson."}</span></div>` : `<p>${n ? `On: ${n} day${n === 1 ? "" : "s"} after the lesson.` : "Off."}</p>`}</div>`;
  }
  // the Do Now: spaced, the class's mistakes, or a mix; the threshold for a class mistake; the questions to reteach
  // Relearn (a question sent back into the lesson): after 3 right in a row, one question from the level above
  function rlCard(c, ed) {
    const on = D.rules[c].relearnPush !== false;
    return `<div class="du-auto"><h3>Relearn</h3><p class="muted small">When you send a question back into the lesson, they go over the method and the common mistakes, then answer new questions until they get 3 right in a row.</p>
      ${ed ? `<label class="lrow"><input type="checkbox" data-rp${on ? " checked" : ""}> Finish with one harder question (green to yellow, yellow to red, bronze to silver, silver to gold)</label>` : `<p class="small">Finish with a harder question: <b>${on ? "on" : "off"}</b></p>`}</div>`;
  }
  function dnCard(c, ed) {
    const R = D.rules[c], I = (D.dn || {})[c] || { reteach: [], active: 0, secured: 0, done: 0 }, mode = R.dnMode || "spaced", thr = R.dnThr === undefined ? 30 : R.dnThr;
    const M = { spaced: "Spaced: each lesson's own four questions", mistakes: "Our mistakes: this class's recent mistakes", mix: "Mix: the spaced times, each with that time's worst mistake" };
    return `<div class="du-auto"><h3>Do Now</h3><p class="muted small">Our mistakes uses the last 5 lessons ${E(c)} did, open misconception tags first, one question per lesson, with new numbers where the question has them. A question the class gets right is secured and comes back once 2 weeks later as a check; one still wrong rests for 2 lessons and comes back; wrong 3 times, it comes off the Do Now and is listed here to reteach. You can switch for one lesson on the Do Now slide.</p>
      ${ed ? `<div class="lrow"><label>Usually <select data-dm aria-label="Usual Do Now for ${E(c)}">${Object.keys(M).map((k) => `<option value="${k}"${mode === k ? " selected" : ""}>${E(M[k])}</option>`).join("")}</select></label><label>A class mistake: <input type="number" min="5" max="100" step="5" value="${thr}" data-dt style="width:72px" aria-label="Percent wrong first time for a class mistake"> % or more wrong first time</label></div>` : `<span>Usually <b>${E(M[mode])}</b> · a class mistake: <b>${thr}%</b> or more wrong first time</span>`}
      ${mode !== "spaced" || I.active || I.secured || I.done || I.reteach.length ? `<p class="small">${I.active} question${I.active === 1 ? "" : "s"} in the cycle · ${I.secured} secured · ${I.done} done${I.reteach.length ? ` · <b>${I.reteach.length} to reteach</b>` : ""}</p>` : ""}
      ${I.reteach.length ? `<h4 style="margin:10px 0 4px">Reteach, not recap</h4><p class="muted small">Still wrong after 3 Do Nows: another starter won't fix these. Once you've retaught one, press the button and it comes back as a check in a week.</p><ul class="dn-rt">${I.reteach.map((x) => `<li><b>${E(x.src.split("|")[0])}${x.title ? " " + E(x.title) : ""}</b> · ${E(x.label)}${x.pct !== null && x.pct !== undefined ? ` · ${x.pct}% wrong first time last time` : ""}${ed ? ` <button type="button" class="link" data-rtd="${E(x.src)}">I've retaught it</button>` : ""}</li>`).join("")}</ul>` : ""}</div>`;
  }
  function holidaysCard() {
    const H = (D.holidays || []).slice();
    return `<details class="card du-hol"${H.length ? "" : " open"}><summary><b>Term dates: holidays</b> <span class="muted">Deadlines skip any Monday inside these dates.</span></summary>
      <table><tbody data-hl>${H.map((h) => holRow(h)).join("")}</tbody></table><div class="lrow"><button type="button" class="ghost dark" data-ha>Add a holiday</button><span class="sp"></span><button type="button" class="go" data-hs>Save holidays</button></div></details>`;
  }
  const holRow = (h) => `<tr><td><input data-hn placeholder="e.g. Christmas" value="${E(h.name || "")}" style="width:160px"></td><td><input type="date" data-hf value="${E(h.from || "")}" aria-label="First day"></td><td>to <input type="date" data-ht value="${E(h.to || "")}" aria-label="Last day"></td><td><button type="button" class="link" data-hx>Remove</button></td></tr>`;
  async function send(b, msg) { try { const j = await C.post(Object.assign({ key: C.key() }, b)); if (!j.ok) throw new Error(j.error); await load(undefined, true); note = msg; draw(); } catch (e) { note = "That didn't save. Try again."; draw(); } }
  function wire() {
    box.querySelectorAll("[data-f]").forEach((s) => (s.onchange = () => { F[s.dataset.f] = s.value; if (s.dataset.f === "cls") { F.unit = ""; F.lesson = ""; } if (s.dataset.f === "unit") F.lesson = ""; note = ""; draw(); }));
    box.querySelectorAll("[data-st]").forEach((b) => (b.onclick = () => { F.status = b.dataset.st; note = ""; draw(); }));
    const c = F.cls, q = (s) => box.querySelector(s);
    if (q("[data-rl]")) q("[data-rl]").onchange = (e) => send({ t: "classrule", cls: c, level: +e.target.value }, `${c}'s category is now ${LV[+e.target.value]}.`);
    if (q("[data-rd]")) q("[data-rd]").onchange = (e) => send({ t: "classrule", cls: c, due: e.target.value }, "Saved. New lessons you set get this deadline.");
    if (q("[data-ak]")) q("[data-ak]").onchange = (e) => send({ t: "classrule", cls: c, ask: +e.target.value }, +e.target.value ? `Auto-set is on for ${c}: ${e.target.value} day${+e.target.value === 1 ? "" : "s"} after each lesson, checked every morning from 7am.` : `Auto-set is off for ${c}.`);
    if (q("[data-an]")) q("[data-an]").onclick = async (e) => { const b = e.target; b.disabled = true; b.textContent = "Checking…";
      try { const j = await C.post({ t: "autoask", key: C.key(), cls: c }); if (!j.ok) throw new Error(j.error); await load(undefined, true); note = j.n ? `Sent ${j.n} request${j.n === 1 ? "" : "s"}: ${[...new Set(j.who.map((x) => x.name))].slice(0, 8).join(", ")}${j.who.length > 8 ? "…" : ""}.` : "Nobody to ask: everyone has done what their category needs and isn't Mostly wrong, or has already been asked."; draw(); }
      catch (er) { note = er.message === "old-script" || er.message === "no" ? "Ask now needs the new Code.gs deployed." : "That didn't work. Try again."; draw(); } };
    if (q("[data-rp]")) q("[data-rp]").onchange = (e) => send({ t: "classrule", cls: c, relearnPush: e.target.checked }, e.target.checked ? `${c}'s relearns now finish with a harder question.` : `${c}'s relearns now stop at 3 right in a row.`);
    if (q("[data-dm]")) q("[data-dm]").onchange = (e) => send({ t: "classrule", cls: c, dnMode: e.target.value }, `${c}'s Do Now is now ${({ spaced: "Spaced", mistakes: "Our mistakes", mix: "the Mix" })[e.target.value]}, from the next lesson anyone in the class opens.`);
    if (q("[data-dt]")) q("[data-dt]").onchange = (e) => send({ t: "classrule", cls: c, dnThr: +e.target.value }, `A class mistake for ${c} is now ${Math.round(+e.target.value)}% or more wrong first time.`);
    box.querySelectorAll("[data-rtd]").forEach((b) => (b.onclick = () => send({ t: "dnretaught", cls: c, src: b.dataset.rtd }, "Done. It comes back in the Do Now as a check in a week.")));
    if (q("[data-rt]")) q("[data-rt]").onchange = (e) => send({ t: "classrule", cls: c, thr: +e.target.value }, `Mostly wrong now means under ${Math.round(+e.target.value)}% right.`);
    if (q("[data-set]")) q("[data-set]").onclick = (e) => { const id = q("[data-pick]").value; if (!id) return q("[data-pick]").focus(); const l = linkOf(id) || {}; e.target.disabled = true;
      send({ t: "setlesson", cls: c, lesson: id, title: l.title || "", unit: unitOf(id) }, `${id.toUpperCase()} is set for ${c}.`); };
    box.querySelectorAll(".du-sets tr[data-id]").forEach((tr) => { const id = tr.dataset.id, x = (s) => tr.querySelector(s);
      const at = +tr.dataset.at || 0;
      if (x("[data-un]")) x("[data-un]").onclick = () => send({ t: "unsetlesson", id }, /^t:/.test(id) ? "It no longer counts as outstanding." : "Unset. It no longer counts as outstanding.");
      if (x("[data-dm]")) x("[data-dm]").onclick = () => send({ t: "setdue", id, at, due: "monday" }, "Deadline set to the next Monday, 8am.");
      if (x("[data-dn]")) x("[data-dn]").onclick = () => send({ t: "setdue", id, due: 0 }, "No deadline for that lesson.");
      if (x("[data-dd]")) x("[data-dd]").onchange = (e) => { if (!e.target.value) return; const [y, m, d] = e.target.value.split("-").map(Number); send({ t: "setdue", id, due: new Date(y, m - 1, d, 8).getTime() }, `Deadline moved to ${when(new Date(y, m - 1, d, 8).getTime())}.`); }; });
    box.querySelectorAll("[data-lv]").forEach((s) => (s.onchange = () => { const tr = s.closest("tr"), cl = tr.dataset.c || c, name = tr.dataset.n;
      send({ t: "level", cls: cl, name, level: s.value === "" ? "" : +s.value }, `${name}: ${s.value === "" ? "back to the class category" : LV[+s.value]}.`); }));
    const rowOf = (tr) => allRows().find((x) => x.set.cls === tr.dataset.c && nk(x.set.cls, x.name) === nk(tr.dataset.c, tr.dataset.n) && x.set.lesson === tr.dataset.l);
    box.querySelectorAll(".du-t [data-ask]").forEach((b) => (b.onclick = () => { const r = rowOf(b.closest("tr")); if (!r) return; b.disabled = true;
      const it = finishItem(r); send(Object.assign({ t: "redo" }, it), `${r.name} has been asked to finish ${r.set.lesson}: ${it.parts[0] === "all" ? "the whole lesson" : `${it.parts.length} question${it.parts.length > 1 ? "s" : ""}`}. It shows on their home page and in the lesson.`); }));
    const all = q("[data-askall]");
    if (all) all.onclick = () => { if (all.dataset.sure !== "1") { all.dataset.sure = "1"; all.textContent = `Click again to ask all ${all.textContent.match(/\d+/)[0]}`; return; }
      const items = allRows().filter(fits).filter((r) => F.status === "all" || (F.status === "action" ? ["notstarted", "incomplete", "wrong"].includes(r.status) : r.status === F.status)).filter(canAsk).map(finishItem);
      all.disabled = true; all.textContent = "Sending…"; send({ t: "redomany", items }, `Asked ${items.length} students to finish their work. Each one sees exactly what's left on their home page and in the lesson.`); };
    box.querySelectorAll(".du-t [data-ex]").forEach((b) => (b.onclick = () => { const tr = b.closest("tr"), on = b.textContent === "Excuse";
      send({ t: "excuse", cls: tr.dataset.c, name: tr.dataset.n, lesson: tr.dataset.l, on }, on ? `${tr.dataset.n} is excused from ${tr.dataset.l.toUpperCase()}.` : `${tr.dataset.n} is no longer excused.`); }));
    const hl = q("[data-hl]");
    if (hl) {
      const bindX = () => hl.querySelectorAll("[data-hx]").forEach((b) => (b.onclick = () => b.closest("tr").remove())); bindX();
      q("[data-ha]").onclick = () => { hl.insertAdjacentHTML("beforeend", holRow({})); bindX(); };
      q("[data-hs]").onclick = () => send({ t: "holidays", list: [...hl.querySelectorAll("tr")].map((tr) => ({ name: tr.querySelector("[data-hn]").value, from: tr.querySelector("[data-hf]").value, to: tr.querySelector("[data-ht]").value || tr.querySelector("[data-hf]").value })) }, "Holidays saved. Deadlines you set from now on skip them.");
    }
  }
  // for the staff home: every set lesson judged for every student, plus the redo requests still open
  async function summary(ctx) { C = ctx; const j = await C.get({ t: "outstanding", key: C.key() }); if (!j.ok) throw new Error(j.error || "no"); D = j; return { rows: allRows(), sets: D.sets, redo: D.redo || [], students: D.students, now: D.now, lname }; }
  return { mount(m, ctx) { box = m; C = ctx; load(); }, summary };
})();
