p = "/home/claude/web/home.js"; s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (c, a[:100]); s = s.replace(a, b)
# reload can return somewhere other than home
rep("if (j.ok) D = j; } catch (e) { /* keep what's shown */ } home(); }", "if (j.ok) D = j; } catch (e) { /* keep what's shown */ } (typeof then === \"function\" ? then : home)(); }")
rep("  async function reload() { try {", "  async function reload(then) { try {")
# openLesson: jump to a question, and come back to where they were
rep("if (view !== \"teacher\" && me) reload(); };", "if (view !== \"teacher\" && me) reload(x.after); };")
rep('f.src = blob + (view === "teacher" ? "#teacher" : "#student");', 'f.src = blob + (view === "teacher" ? "#teacher" : x.q ? "#student-q=" + encodeURIComponent(x.q) : "#student");')
# test cards: the nudge
rep("going = lsGet(tKey(u.k), null), G = diagGroup(t);", "going = lsGet(tKey(u.k), null), G = diagGroup(t), rl = revLeft(u.k).length;")
rep("""<span class="ut-btns">${G.g === "planning" ? `<button type="button" class="link" data-plan="${E(u.k)}">Practise planning</button>` : ""}<button type="button" class="opn" data-ut""",
    """<span class="ut-btns">${rl ? `<button type="button" class="link ut-revb" data-rev="${E(u.k)}">🔁 Revise ${rl} mistake${rl === 1 ? "" : "s"} first</button>` : ""}${G.g === "planning" ? `<button type="button" class="link" data-plan="${E(u.k)}">Practise planning</button>` : ""}<button type="button" class="opn" data-ut""")
rep("""    body.querySelectorAll("[data-plan]").forEach((b) => (b.onclick = () => planView(L, U.find((u) => u.k === b.dataset.plan))));
  }""", """    body.querySelectorAll("[data-plan]").forEach((b) => (b.onclick = () => planView(L, U.find((u) => u.k === b.dataset.plan))));
    body.querySelectorAll("[data-rev]").forEach((b) => (b.onclick = () => revView(L, U.find((u) => u.k === b.dataset.rev))));
  }
  // ---- My mistakes: before a unit test, the questions from the unit's lessons that weren't right first time (Do Now left out) ----
  // Each student gets them in their own random order, still-wrong ones first. They try each on paper, check the answer and say whether they got it.
  // "Got it" is saved (on the device and to the live class script) so the teacher can see how much they revised before the test.
  const REV_SKIP = /^(dn|mc|hinge|kw|bu|peer|wd)/, REVQ = {};
  function revItems(S, uk) {
    const out = []; Object.keys(S).forEach((lid) => { if (unitKey(lid) !== uk) return;
      arr((S[lid].s || {}).qs).forEach((x) => { if (!x || !x.k || (x.r !== 2 && x.r !== 3) || REV_SKIP.test(String(x.k).split("~")[0])) return; out.push({ lesson: lid, title: S[lid].title, k: String(x.k), r: x.r }); }); });
    return out;
  }
  const revId = (x) => String(x.lesson).toUpperCase() + "|" + x.k, revKey = () => "jw-rev:" + myKey();
  function revState() {
    const m = {}; (D.rev || []).forEach((r) => { const id = revId(r); if (!m[id] || r.at > m[id].at) m[id] = { st: r.st, at: r.at, sent: 1 }; });
    const loc = lsGet(revKey(), {}); Object.keys(loc).forEach((id) => { if (!m[id] || loc[id].at > m[id].at) m[id] = loc[id]; }); return m;
  }
  const revLeft = (uk) => { if (me.parent || !hasStats()) return []; const st = revState(); return revItems(myStats(), uk).filter((x) => !(st[revId(x)] && st[revId(x)].st === "got")); };
  function revSend(x, unit, rec) {
    return post({ t: "rev", cls: me.cls, name: me.name, code: me.code, unit, lesson: x.lesson, k: x.k, st: rec.st }).then((j) => { if (!j || !j.ok) return;
      const loc = lsGet(revKey(), {}), id = revId(x); if (loc[id] && loc[id].at === rec.at) { loc[id].sent = 1; lsSet(revKey(), loc); } }).catch(() => { /* sent again next time */ });
  }
  function revView(L, u) {
    if (!u || me.parent) return;
    const all = revItems(myStats(), u.k), st = revState(), isGot = (x) => !!x && !!st[revId(x)] && st[revId(x)].st === "got", left = () => all.filter((x) => !isGot(x));
    Object.keys(st).forEach((id) => { const r = st[id]; if (r.sent) return; const x = all.find((y) => revId(y) === id); if (x) revSend(x, u.k, r); }); // anything saved while offline
    const round = () => { const l = left(); return shuffle(l.filter((x) => x.r === 3)).concat(shuffle(l.filter((x) => x.r === 2))).map(revId); };
    const R = REVQ[u.k] || (REVQ[u.k] = { ids: round(), i: 0 }); // the order is kept while the page is open, so coming back from a lesson carries on
    const body = view(`My mistakes: ${u.name}`, "The questions from this unit's lessons you didn't get right first time (Do Now questions aren't included). Work each one out on paper, then check the answer and say whether you got it. Revising these is the quickest way to pick up marks in the unit test.", `<div data-rv></div>`);
    const host = body.querySelector("[data-rv]"), lessonOf = (id) => L.find((y) => pid(y.id) === pid(id)) || { id, title: "" }, byId = (id) => all.find((y) => revId(y) === id);
    const test = () => testStart(L, u);
    const draw = () => {
      if (!hasStats()) { host.innerHTML = noStats; return; }
      const got = all.length - left().length, bar = `<div class="rv-top"><div class="rv-bar"><i style="width:${all.length ? Math.round((100 * got) / all.length) : 0}%"></i></div><span><b>${got}</b> of ${all.length} sorted</span></div>`;
      if (!all.length) { host.innerHTML = `<section class="card rv-done"><h2>Nothing to revise</h2><p>Everything you've handed in from this unit was right first time. You're ready for the test.</p><div class="rv-acts"><button type="button" class="go" data-test>Start the test</button></div></section>`; host.querySelector("[data-test]").onclick = test; return; }
      while (R.i < R.ids.length && (!byId(R.ids[R.i]) || isGot(byId(R.ids[R.i])))) R.i++;
      const x = byId(R.ids[R.i]);
      if (!x) { const n = left().length;
        host.innerHTML = bar + (n ? `<section class="card rv-done"><h2>Round finished</h2><p>${n} still to sort. Go round again: they come in a new order.</p><div class="rv-acts"><button type="button" class="go" data-again>Go round again</button><button type="button" class="link" data-test>Start the test</button></div></section>`
          : `<section class="card rv-done"><h2>All ${all.length} sorted ✓</h2><p>You've been back over every mistake from this unit. You're ready for the test.</p><div class="rv-acts"><button type="button" class="go" data-test>Start the test</button></div></section>`);
        const ag = host.querySelector("[data-again]"); if (ag) ag.onclick = () => { R.ids = round(); R.i = 0; draw(); }; host.querySelector("[data-test]").onclick = test; return; }
      const red = x.r === 3;
      host.innerHTML = bar + `<article class="rv-card"><div class="rv-h"><span class="rv-tag ${red ? "red" : "amb"}">${red ? "Not right yet" : "Right after more tries"}</span><span class="rv-where">${E(x.lesson)} · ${E(x.title || "")} · ${E(qName(x.k))}</span><span class="rv-n">${R.i + 1} of ${R.ids.length}</span></div>
        <p class="rv-q" data-q>Getting the question…</p><p class="rv-tip">Work it out on paper first.</p><div class="rv-a" data-a hidden></div><div class="rv-work" data-work hidden></div><div class="rv-wq" data-wq aria-hidden="true"></div>
        <div class="rv-acts" data-acts><button type="button" class="go" data-show>Show the answer</button><button type="button" class="link" data-seew>See my work</button><button type="button" class="link" data-prac>Practise it in the lesson</button><button type="button" class="link" data-skip>Skip for now</button></div>
        <div class="rv-acts rv-mark" data-mark hidden><span>Did you get it right?</span><button type="button" class="go" data-got>✓ Got it</button><button type="button" class="no" data-not>✗ Not yet</button></div></article>`;
      const card = host.querySelector(".rv-card"), qEl = card.querySelector("[data-q]"), aEl = card.querySelector("[data-a]"), wk = card.querySelector("[data-work]");
      const row = (D.rows || []).find((r) => String(r[5]).toUpperCase() === String(x.lesson).toUpperCase());
      const o = { unit: row ? row[1] : unitKey(x.lesson).toUpperCase(), cls: me.cls, name: me.name, lesson: x.lesson, k: x.k, code: me.code };
      let QA = null; const getQA = async () => { if (QA) return QA;
        let r = null; try { r = await BOOKS.question(card.querySelector("[data-wq]"), o); } catch (e) { r = null; }
        if (!r || !r.q || !r.a) { try { const t = await lessonQ(x.lesson, x.k); if (t) r = { q: (r && r.q) || t.q || "", a: (r && r.a) || t.a || "" }; } catch (e) { /* the book still shows it */ } }
        return (QA = r || {}); };
      const seeWork = () => { if (!wk.hidden) return; wk.hidden = false; const b = card.querySelector("[data-seew]"); if (b) b.remove(); BOOKS.question(wk, o); };
      getQA().then((r) => { if (!card.isConnected) return; if (r.q) qEl.textContent = r.q; else { qEl.textContent = "This question is in your work below."; seeWork(); } });
      card.querySelector("[data-seew]").onclick = seeWork;
      card.querySelector("[data-show]").onclick = async (e) => { const b = e.currentTarget; b.disabled = true; const r = await getQA(); if (!card.isConnected) return; aEl.hidden = false;
        if (r.a) aEl.innerHTML = `<b>Answer:</b> ${E(r.a)}`; else { aEl.textContent = "The answer is with your work below: look at how it was marked."; seeWork(); }
        b.remove(); card.querySelector("[data-mark]").hidden = false; card.querySelector("[data-got]").focus(); };
      const mark = (v) => { const rec = { st: v, at: Date.now() }, id = revId(x), loc = lsGet(revKey(), {}); st[id] = rec; loc[id] = rec; lsSet(revKey(), loc); revSend(x, u.k, rec); R.i++; draw(); window.scrollTo(0, 0); };
      card.querySelector("[data-got]").onclick = () => mark("got"); card.querySelector("[data-not]").onclick = () => mark("not");
      card.querySelector("[data-skip]").onclick = () => { R.ids.push(R.ids.splice(R.i, 1)[0]); draw(); };
      card.querySelector("[data-prac]").onclick = () => openLesson(Object.assign({}, lessonOf(x.lesson), { q: x.k, after: () => revView(L, u) }), "student");
    };
    draw();
  }""")
# test start screen: the nudge (not a lock)
rep("""        <button type="button" class="go" data-begin>Start the test</button><div class="err" data-err role="alert"></div></section>`);""",
    """        ${nRev ? `<div class="ut-rev"><p><b>🔁 You have ${nRev} mistake${nRev === 1 ? "" : "s"} from this unit to revise.</b> Going over them first is the quickest way to pick up marks.</p><button type="button" class="go" data-rev>Revise my mistakes first</button></div>` : ""}
        <button type="button" class="${nRev ? "link ut-anyway" : "go"}" data-begin>${nRev ? "Start the test anyway" : "Start the test"}</button><div class="err" data-err role="alert"></div></section>`);
    { const rb = body.querySelector("[data-rev]"); if (rb) rb.onclick = () => revView(L, u); }""")
rep("""    const y = yearOf(), choose = y >= 10;
    const body = view(`${u.name}: unit test`""", """    const y = yearOf(), choose = y >= 10, nRev = revLeft(u.k).length;
    const body = view(`${u.name}: unit test`""")
# shared with the staff page
rep("pid, inside, diagGroup };", "pid, inside, diagGroup, revItems, revId };")
open(p, "w").write(s); print("ok")
