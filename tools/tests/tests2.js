  // ================= unit tests: 15 questions from the lessons released so far, easy to hard, marked when the whole test is handed in =================
  // The plan every test follows (as far as the released lessons allow):
  //   5 easy: basic fluency, never stepped.   6 medium: 2–3 stepped, at least 2 worded, at least 1 reasoning.
  //   4 hard: 1 cross-topic problem, 2 stepped, at least 1 reasoning.   A question type that has steps is stepped in one test and plain in the next.
  const TEST_N = { easy: 5, medium: 6, hard: 4 }, TEST_MIN = 30;
  const unitKey = (id) => (String(id).toLowerCase().match(/^(u\d+)/) || [])[1] || "";
  const testUnits = (L) => { const u = []; L.forEach((x) => { const k = unitKey(x.id); if (!k || !inside(k + "-test")) return; let g = u.find((y) => y.k === k); if (!g) u.push((g = { k, name: x.unit || k.toUpperCase(), ls: [] })); g.ls.push(x); }); return u; };
  const BANKS = {};
  async function testBank(k) { if (BANKS[k]) return BANKS[k]; const t = await lessonHTML(k + "-test"), a = t.indexOf('id="bank">'), b = t.lastIndexOf("<\/script>"); if (a < 0 || b < a) throw new Error("bank");
    return (BANKS[k] = JSON.parse(t.slice(a + 10, b))); }
  const tKey = (k) => `jw-test:${myKey()}:${k}`, tHist = (k) => `jw-testhist:${myKey()}:${k}`, tVer = (k) => `jw-testver:${myKey()}:${k}`;
  const yearOf = () => +classYear(me.cls) || 0;
  const rnd = (n) => Math.floor(Math.random() * n), shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const noCalc = (q) => q.calc || /calculator/i.test(q.q + " " + q.p.map((p) => p.l || "").join(" "));
  const partsOf = (it) => (it.v === "s" ? it.q.sp : it.q.p);
  // every question type the student can be given from this unit, with its instances
  function testPools(bank, ids, calc) {
    const P = { easy: [], medium: [], hard: [] }, add = (lv, lid, q) => { if (!calc && noCalc(q)) return; const key = lid + "|" + q.s; let t = P[lv].find((x) => x.key === key); if (!t) P[lv].push((t = { key, lid, lv, qs: [], st: !!q.sp, xt: !!q.xt, ao: q.ao, wd: q.wd })); t.qs.push(q); };
    ids.forEach((lid) => { const B = bank.lessons[lid]; if (B) ["easy", "medium", "hard"].forEach((lv) => (B[lv] || []).forEach((q) => add(lv, lid, q))); });
    (bank.cross || []).forEach((q) => { if ((q.needs || []).every((n) => ids.includes(n))) add("hard", "X", q); });
    return P;
  }
  function oneTest(P, ids, recent, ver) {
    const used = new Set(), per = {}, picks = [];
    const take = (lv, ok) => { const c = P[lv].filter((t) => !used.has(t.key) && ok(t)); if (!c.length) return null;
      const sc = (t) => (t.lid === "X" ? 0 : (per[t.lid] || 0) * 10) + (recent.has(t.key) ? 6 : 0) + Math.random() * 4, t = c.reduce((a, b) => (sc(b) < sc(a) ? b : a));
      used.add(t.key); if (t.lid !== "X") per[t.lid] = (per[t.lid] || 0) + 1; const pk = { lid: t.lid, level: lv, key: t.key, t, q: t.qs[rnd(t.qs.length)], v: "" }; picks.push(pk); return pk; };
    const n = (lv, f) => picks.filter((p) => p.level === lv && f(p.t)).length;
    for (let i = 0; i < TEST_N.easy; i++) take("easy", (t) => !t.xt);
    const k = 2 + rnd(2); for (let i = 0; i < k; i++) take("medium", (t) => t.st);
    if (!n("medium", (t) => t.ao === "R")) take("medium", (t) => t.ao === "R");
    while (n("medium", (t) => t.wd) < 2 && picks.filter((p) => p.level === "medium").length < TEST_N.medium && take("medium", (t) => t.wd && !t.st));
    while (picks.filter((p) => p.level === "medium").length < TEST_N.medium && take("medium", (t) => !t.st));
    while (picks.filter((p) => p.level === "medium").length < TEST_N.medium && take("medium", () => true));
    take("hard", (t) => t.xt);
    while (n("hard", (t) => t.st) < 3 && take("hard", (t) => t.st && !t.xt));
    if (!n("hard", (t) => t.ao === "R")) take("hard", (t) => t.ao === "R" && !t.xt);
    while (picks.filter((p) => p.level === "hard").length < TEST_N.hard && take("hard", (t) => !t.xt));
    while (picks.filter((p) => p.level === "hard").length > TEST_N.hard) { const i = picks.map((p) => p.level === "hard" && !p.t.xt && p.t.ao !== "R").lastIndexOf(true); if (i < 0) break; used.delete(picks[i].key); picks.splice(i, 1); }
    // stepped or plain: k of the medium ones and 2 of the hard ones stepped, choosing first the types that were plain last time
    const choose = (lv, want) => { const st = shuffle(picks.filter((p) => p.level === lv && p.t.st)).sort((a, b) => (ver[a.key] === "p" ? 0 : ver[a.key] ? 2 : 1) - (ver[b.key] === "p" ? 0 : ver[b.key] ? 2 : 1));
      st.forEach((p, i) => (p.v = i < want ? "s" : "p")); };
    choose("medium", k); choose("hard", 2);
    picks.forEach((p) => (p.m = p.q.m || 1));
    const out = []; ["easy", "medium", "hard"].forEach((lv) => out.push(...picks.filter((p) => p.level === lv).sort((a, b) => (a.t.xt - b.t.xt) || (a.m - b.m)))); // harder later; the cross-topic one last
    return out;
  }
  function buildTest(bank, ids, calc) {
    const P = testPools(bank, ids, calc), recent = new Set([].concat(...lsGet(tHist(bank.unit), []).slice(-2))), ver = lsGet(tVer(bank.unit), {}), tot = (t) => t.reduce((a, x) => a + x.m, 0);
    const lessons = (t) => new Set(t.filter((p) => p.lid !== "X").map((p) => p.lid)).size, all = []; for (let i = 0; i < 200; i++) all.push(oneTest(P, ids, recent, ver));
    const full = Math.max(...all.map((t) => t.length)), cover = Math.max(...all.map(lessons)), ok = all.filter((t) => t.length === full && lessons(t) === cover);
    const ts = ok.map(tot).sort((a, b) => a - b), mid = ts[Math.floor(ts.length / 2)], exact = ok.filter((t) => tot(t) === mid), near = exact.length ? exact : ok.filter((t) => Math.abs(tot(t) - mid) <= 1), from = near.length ? near : ok;
    const t = from[rnd(from.length)]; return t.map((p) => ({ lid: p.lid, level: p.level, key: p.key, v: p.v, m: p.m, q: p.q }));
  }
  // ---- marking: every box right or wrong. A right final answer earns every mark of the question, steps or not.
  // In a stepped question, each right step earns its mark, and the final answer also earns its mark when it follows from the student's own steps (follow-through).
  const numOf = (v) => { const t = String(v == null ? "" : v).replace(/[−–]/g, "-").replace(/[,\s£≈~°]/g, "").replace(/^=/, ""); return t && /^-?\d*\.?\d+$/.test(t) ? Number(t) : NaN; };
  const close = (x, y) => Math.abs(x - y) <= Math.max(1e-9, Math.abs(y) * 1e-7);
  const sameVal = (p, v) => { const x = numOf(v); if (!isFinite(x)) return false; if ((p.alt || []).some((y) => close(x, y))) return true; return close(x, p.v); };
  const formOK = (p, v) => !p.k || String(v).trim().replace(/[−–]/g, "-").replace(/\s+/g, "").replace(/^(-?)£/, "$1").replace(/,/g, "").replace(/^(-?)0+(?=\d)/, "$1") === String(p.k).replace(/,/g, "");
  const exOK = (p, v) => { const x = numOf(v); if (!isFinite(x)) return false; if (p.whole && !Number.isInteger(x)) return false;
    if (p.dp != null && ((String(v).split(".")[1] || "").replace(/\s/g, "").length !== p.dp)) return false;
    return (p.in || []).some(([a, b]) => x >= a - 1e-9 && x < b - 1e-9) && !(p.out || []).some(([a, b]) => x >= a - 1e-9 && x < b - 1e-9); };
  function partOK(p, v) { if (v === undefined || v === null || v === "") return false; if (p.t === "ex") return exOK(p, v); if (p.t !== "num") return v === p.v; return sameVal(p, v) && formOK(p, v); }
  const FX = {}; const fxOf = (fx) => FX[fx] || (FX[fx] = new Function("s", "return " + fx)); // fx comes from the question bank, never from a student
  function follows(it, ans) { const sp = it.q.sp, n = sp.length - 1, s = sp.slice(0, n).map((_, i) => numOf((ans || [])[i])), x = numOf((ans || [])[n]);
    if (!it.q.fx || !isFinite(x) || s.some((y) => !isFinite(y))) return false; try { const y = fxOf(it.q.fx)(s); return isFinite(y) && close(x, y); } catch (e) { return false; } }
  function markParts(it, ans) { // [marks, which boxes are right, final mark by follow-through]
    const ps = partsOf(it), ok = ps.map((p, i) => partOK(p, (ans || [])[i])), q = it.q;
    if (q.sp) { const f = ps.length - 1; if (ok[f]) return [it.m, ok, false]; if (it.v !== "s") return [0, ok, false];
      const ft = follows(it, ans); return [ok.slice(0, f).filter(Boolean).length + (ft ? 1 : 0), ok, ft]; }
    if (q.mk === "each") { const w = q.pw || ps.map(() => 1); return [ok.reduce((a, r, i) => a + (r ? w[i] : 0), 0), ok, false]; }
    if (q.mk === "dep") { const just = ok.filter((_, i) => i !== q.d), all = just.every(Boolean); return [just.filter(Boolean).length + (all && ok[q.d] ? 1 : 0), ok, false]; }
    return [ok.every(Boolean) ? it.m : 0, ok, false];
  }
  const markQ = (it, ans) => markParts(it, ans)[0];
  const showAns = (p, v) => (v === undefined || v === null || v === "" ? "—" : p.t === "yn" ? (v ? "Yes" : "No") : p.t === "choice" ? (p.o || [])[v] || "—" : String(v));
  const rightAns = (p) => (p.t === "yn" ? (p.v ? "Yes" : "No") : p.t === "choice" ? (p.o || [])[p.v] : p.t === "ex" ? `for example ${p.eg}` : p.k || String(p.v));
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  // ---- what the stepped and plain questions show, over all of a student's tests in a unit
  // dg rows: [level, "s" stepped | "p" plain, 1 if fully right, the step first got wrong, question type]
  function diagGroup(tests) {
    const done = (tests || []).filter((t) => (t.dg || []).length), all = [].concat(...done.map((t) => t.dg)).filter((d) => d[1] === "s" || d[1] === "p");
    const S = all.filter((d) => d[1] === "s"), Pl = all.filter((d) => d[1] === "p"), rate = (a) => (a.length ? a.filter((d) => d[2]).length / a.length : 0);
    const out = { stepped: S.length, plain: Pl.length, sr: rate(S), pr: rate(Pl) };
    if (done.length < 2 || S.length < 4 || Pl.length < 4) return Object.assign(out, { g: "wait", title: "Not enough tests yet", text: `After ${done.length < 2 ? "another test" : "one more test"} you'll see what to work on.` });
    const miss = {}; S.forEach((d) => d[3] && (miss[d[3]] = (miss[d[3]] || 0) + 1)); const top = Object.keys(miss).sort((a, b) => miss[b] - miss[a])[0];
    if (out.sr >= 0.75 && out.pr >= 0.75) return Object.assign(out, { g: "secure", title: "Secure", text: "You get multi-step questions right with or without the steps. You can plan them on your own." });
    if (out.sr >= 0.6 && out.sr - out.pr >= 0.3) return Object.assign(out, { g: "planning", title: "Work on planning", text: "You get questions right when they're broken into steps, but not when you have to plan the steps yourself. You know the maths: practise planning the steps." });
    if (top && miss[top] >= 3) return Object.assign(out, { g: "step", title: "One step keeps going wrong", text: `You often go wrong at the same step: ${top}. Look at that step in the lesson again.`, step: top });
    if (out.sr < 0.5) return Object.assign(out, { g: "content", title: "Go back over the lessons", text: "You're losing marks even when the steps are shown, so go back over the lessons in your marks by lesson." });
    return Object.assign(out, { g: "mixed", title: "No clear pattern yet", text: "Your marks don't point to one thing to work on yet. Keep going." });
  }
  const groupCard = (G, uk) => `<section class="ut-grp g-${G.g}"><b>${E(G.title)}</b><p>${E(G.text)}</p>${G.g !== "wait" ? `<small>Stepped questions fully right: ${Math.round(G.sr * 100)}% · without steps: ${Math.round(G.pr * 100)}%</small>` : ""}${G.g === "planning" ? `<button type="button" class="go" data-plan="${E(uk)}">Practise planning the steps</button>` : ""}</section>`;

  function testsView(L) {
    const U = testUnits(L), mine = D.tests || [];
    const body = view("Unit tests", `${TEST_N.easy + TEST_N.medium + TEST_N.hard} questions from the lessons you've had in a unit, easy first and harder at the end; harder questions are worth more marks. Aim to finish in ${TEST_MIN} minutes. Nothing is marked until you hand in the whole test; then you see your marks and how to do any you got wrong. Take it as often as you like: the questions change every time.`,
      U.length ? U.map((u) => { const t = mine.filter((x) => x.unit === u.k), best = t.length ? Math.max(...t.map((x) => x.score)) : null, last = t[t.length - 1], going = lsGet(tKey(u.k), null), G = diagGroup(t);
        return `<section class="ut"><div><h3>${E(u.name)}</h3><p>${u.ls.length} lesson${u.ls.length === 1 ? "" : "s"} · ${t.length ? `${t.length} attempt${t.length === 1 ? "" : "s"} · best ${best}/${last.max} · last ${day(last.at)}` : "not tried yet"}${t.length ? ` · <b>${E(G.title)}</b>` : ""}</p></div><span class="ut-btns">${G.g === "planning" ? `<button type="button" class="link" data-plan="${E(u.k)}">Practise planning</button>` : ""}<button type="button" class="open" data-ut="${E(u.k)}">${going ? "Carry on" : t.length ? "Try again" : "Start"}</button></span></section>`; }).join("")
        : `<section class="card msg">No unit tests yet. They appear here when your teacher has put lessons on your page.</section>`);
    body.querySelectorAll("[data-ut]").forEach((b) => (b.onclick = () => testStart(L, U.find((u) => u.k === b.dataset.ut))));
    body.querySelectorAll("[data-plan]").forEach((b) => (b.onclick = () => planView(L, U.find((u) => u.k === b.dataset.plan))));
  }
  async function testStart(L, u) {
    if (me.parent) return;
    const going = lsGet(tKey(u.k), null); if (going && going.items && going.items.length && going.v === 2) return testRun(L, u, going);
    const y = yearOf(), choose = y >= 10;
    const body = view(`${u.name}: unit test`, `${TEST_N.easy + TEST_N.medium + TEST_N.hard} questions · aim for ${TEST_MIN} minutes`,
      `<section class="card ut-start"><ul><li>Questions get harder as you go. Each one shows how many marks it's worth.</li><li>You won't see whether an answer is right until you hand in the whole test.</li><li>Some questions are broken into steps, each with its own box and mark. A right final answer gets all the marks.</li><li>When a question asks "Is … right?", you need the Yes/No <b>and</b> the number that shows it: the Yes/No mark only counts if your number is right.</li><li>A timer shows how long you've taken. You can keep going after ${TEST_MIN} minutes; your results show the marks you had at ${TEST_MIN} minutes and at the end.</li><li>Write any working on paper or a mini whiteboard${choose ? "" : ". <b>No calculator.</b>"}</li></ul>
        ${choose ? `<div class="ut-calc" role="radiogroup" aria-label="Calculator"><label><input type="radio" name="calc" value="0" checked> Non-calculator</label><label><input type="radio" name="calc" value="1"> Calculator allowed</label></div>` : ""}
        <button type="button" class="go" data-begin>Start the test</button><div class="err" data-err role="alert"></div></section>`);
    body.querySelector("[data-begin]").onclick = async (e) => { const er = body.querySelector("[data-err]"); e.target.disabled = true; er.textContent = "Getting your questions…";
      try { const bank = await testBank(u.k), calc = choose && body.querySelector('input[name="calc"]:checked').value === "1", ids = u.ls.map((x) => x.id).filter((id) => bank.lessons[id]);
        if (!ids.length) throw new Error("none"); const items = buildTest(bank, ids, calc);
        const st = { v: 2, unit: u.k, name: u.name, calc, start: Date.now(), items, ans: items.map(() => []), at: items.map(() => 0), snap: null }; lsSet(tKey(u.k), st); testRun(L, u, st); }
      catch (x) { e.target.disabled = false; er.textContent = "Couldn't get the questions. Check you're online and try again."; } };
  }
  const boxHTML = (p, id) => (p.t === "num" || p.t === "ex" ? `<input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="Answer">`
    : p.t === "yn" ? `<span class="ut-pick"><button type="button" data-v="true">Yes</button><button type="button" data-v="false">No</button></span>` : `<span class="ut-pick">${(p.o || []).map((o, k) => `<button type="button" data-v="${k}">${E(o)}</button>`).join("")}</span>`);
  const partsHTML = (ps, pre) => ps.map((p, j) => `<div class="ut-p${j === ps.length - 1 && ps.length > 1 && ps[0].sk ? " fin" : ""}" data-j="${j}">${p.l ? `<label for="${pre}-${j}">${E(p.l)}</label>` : ""}${boxHTML(p, `${pre}-${j}`)}</div>`).join("");
  function testRun(L, u, st) {
    const total = st.items.reduce((a, it) => a + it.m, 0), lim = TEST_MIN * 60;
    const body = view(`${u.name}: unit test`, `${st.items.length} questions · ${total} marks${st.calc ? " · calculator allowed" : " · no calculator"}`,
      `<div class="ut-bar" role="timer" aria-live="off"><span data-clock>0:00</span><span class="ut-of">of ${TEST_MIN}:00</span><span class="sp"></span><span data-done>0 of ${st.items.length} answered</span></div>
      <ol class="ut-qs">${st.items.map((it, i) => `<li class="ut-q ${it.level}" data-i="${i}"><div class="ut-qh"><span class="ut-n">${i + 1}</span><p>${E(it.q.q)}</p><span class="ut-m">[${it.m} mark${it.m > 1 ? "s" : ""}]</span></div>${it.q.svg ? `<div class="ut-svg">${it.q.svg}</div>` : ""}
        <div class="ut-parts">${partsHTML(partsOf(it), "u" + i)}</div></li>`).join("")}</ol>
      <div class="ut-end"><button type="button" class="go" data-finish>Hand in and mark</button><span class="err" data-ferr></span></div>`);
    body.querySelectorAll(".ut-q").forEach((li) => { const i = +li.dataset.i; li.querySelectorAll(".ut-p").forEach((pe) => { const j = +pe.dataset.j, v = (st.ans[i] || [])[j], inp = pe.querySelector("input");
      if (inp && v !== undefined) inp.value = v; pe.querySelectorAll("[data-v]").forEach((b) => b.setAttribute("aria-pressed", String(v !== undefined && JSON.stringify(v) === b.dataset.v))); }); });
    const keep = () => lsSet(tKey(u.k), st), count = () => { const n = st.ans.filter((a, i) => { const ps = partsOf(st.items[i]); return a[ps.length - 1] !== undefined && a[ps.length - 1] !== "" && ps.every((_, j) => a[j] !== undefined && a[j] !== ""); }).length;
      body.querySelector("[data-done]").textContent = `${n} of ${st.items.length} answered`; return n; };
    const setA = (i, j, v) => { st.ans[i] = st.ans[i] || []; st.ans[i][j] = v; st.at[i] = Date.now(); keep(); count(); };
    body.querySelectorAll(".ut-p input").forEach((inp) => { const pe = inp.closest(".ut-p"), i = +pe.closest(".ut-q").dataset.i, j = +pe.dataset.j; inp.oninput = () => setA(i, j, inp.value.trim()); });
    body.querySelectorAll(".ut-pick [data-v]").forEach((b) => { const pe = b.closest(".ut-p"), i = +pe.closest(".ut-q").dataset.i, j = +pe.dataset.j;
      b.onclick = () => { pe.querySelectorAll("[data-v]").forEach((z) => z.setAttribute("aria-pressed", String(z === b))); setA(i, j, JSON.parse(b.dataset.v)); }; });
    const clock = body.querySelector("[data-clock]"), bar = body.querySelector(".ut-bar");
    const tick = () => { if (!app.contains(clock)) return clearInterval(tm); const s = (Date.now() - st.start) / 1000; clock.textContent = mmss(s);
      if (s >= lim) { bar.classList.add("over"); if (!st.snap) { st.snap = JSON.parse(JSON.stringify(st.ans)); keep(); } } };
    const tm = setInterval(tick, 1000); tick(); count();
    body.querySelector("[data-finish]").onclick = () => { const left = st.items.length - count(), er = body.querySelector("[data-ferr]");
      if (left && !er.dataset.sure) { er.dataset.sure = "1"; er.textContent = `${left} question${left === 1 ? " isn't" : "s aren't"} fully answered. Press again to hand in anyway.`; return; }
      clearInterval(tm); testFinish(L, u, st); };
  }
  async function testFinish(L, u, st) {
    const end = Date.now(), secs = Math.round((end - st.start) / 1000), lim = TEST_MIN * 60, snap = st.snap || st.ans;
    const M = st.items.map((it, i) => markParts(it, st.ans[i])), marks = M.map((x) => x[0]), inTime = st.items.reduce((a, it, i) => a + markQ(it, snap[i]), 0), score = marks.reduce((a, b) => a + b, 0), max = st.items.reduce((a, it) => a + it.m, 0);
    const dg = st.items.map((it, i) => { const ps = partsOf(it), miss = it.v === "s" ? ps.findIndex((p, j) => j < ps.length - 1 && !M[i][1][j]) : -1; return [it.level, it.q.sp ? it.v : "", marks[i] === it.m ? 1 : 0, miss >= 0 ? ps[miss].sk || "" : "", it.key]; });
    const res = { unit: st.unit, unitName: st.name, score, max, inTime: secs > lim ? inTime : score, secs, calc: !!st.calc, dg,
      items: st.items.map((it, i) => ({ l: it.lid, s: it.q.s, lv: it.level, v: it.q.sp ? it.v : "", m: it.m, got: marks[i], q: it.q.q, a: partsOf(it).map((p, j) => showAns(p, (st.ans[i] || [])[j])), r: partsOf(it).map(rightAns) })) };
    lsSet(tHist(st.unit), lsGet(tHist(st.unit), []).concat([st.items.map((it) => it.key)]).slice(-4));
    const ver = lsGet(tVer(st.unit), {}); st.items.forEach((it) => { if (it.q.sp) ver[it.key] = it.v; }); lsSet(tVer(st.unit), ver); lsSet(tKey(st.unit), null);
    let sent = true; try { const j = await post(Object.assign({ t: "utest", cls: me.cls, name: me.name, code: me.code }, res)); if (!j || !j.ok) throw new Error(j && j.error); }
    catch (e) { sent = false; lsSet("jw-testq:" + myKey(), lsGet("jw-testq:" + myKey(), []).concat([res])); } // kept, and sent next time they open their page
    D.tests = (D.tests || []).concat([{ unit: res.unit, at: end, score, max, inTime: res.inTime, secs, dg }]);
    const G = diagGroup(D.tests.filter((t) => t.unit === u.k));
    const by = {}; st.items.forEach((it, i) => { const k = it.lid === "X" ? "X" : it.lid, b = by[k] || (by[k] = { got: 0, max: 0, title: k === "X" ? "Problem solving (more than one topic)" : (L.find((x) => x.id === it.lid) || {}).title || it.lid }); b.got += marks[i]; b.max += it.m; });
    const pct = Math.round((score / max) * 100), over = secs > lim;
    const body = view(`${u.name}: your results`, "",
      `<section class="ut-score"><div><b>${over ? res.inTime : score}<span>/${max}</span></b><small>${over ? `at ${TEST_MIN} minutes` : `in ${mmss(secs)}`}</small></div>${over ? `<div><b>${score}<span>/${max}</span></b><small>at the end (${mmss(secs)})</small></div>` : ""}
        <p>${over ? (score > res.inTime ? `You got <b>${score - res.inTime} more mark${score - res.inTime === 1 ? "" : "s"}</b> after the ${TEST_MIN} minutes. In a real test those wouldn't count, so practise working a bit faster.` : `You went over ${TEST_MIN} minutes but didn't gain marks after it.`) : `${pct}%. You finished inside ${TEST_MIN} minutes.`}${sent ? "" : " <b>Not sent to your teacher yet</b>: it will send next time you're online."}</p></section>
      ${groupCard(G, u.k)}
      <section class="ut-by"><h2>By lesson</h2>${Object.keys(by).sort((a, b) => (a === "X") - (b === "X") || lnum(a) - lnum(b)).map((lid) => { const b = by[lid], k = b.got === b.max ? "done" : b.got >= b.max / 2 ? "going" : "bad";
        return `<div><span class="st ${k}">${b.got}/${b.max}</span><b>${lid === "X" ? "" : E(lid) + " · "}${E(b.title)}</b>${b.got < b.max && lid !== "X" && inside(lid) ? `<button type="button" class="link" data-open="${E(lid)}">Look at this lesson again</button>` : ""}</div>`; }).join("")}</section>
      <h2>Every question</h2><ol class="ut-qs done">${st.items.map((it, i) => { const k = marks[i] === it.m ? "ok" : marks[i] ? "part" : "no", ps = partsOf(it), ok = M[i][1], ft = M[i][2];
        return `<li class="ut-q ${k}"><div class="ut-qh"><span class="ut-n">${i + 1}</span><p>${E(it.q.q)}</p><span class="ut-m">${marks[i]}/${it.m}</span></div>${it.q.svg ? `<div class="ut-svg">${it.q.svg}</div>` : ""}
          <div class="ut-res">${ps.map((p, j) => { const v = (st.ans[i] || [])[j], fin = j === ps.length - 1;
            return `<div>${p.l ? `<span class="muted">${E(p.l)}:</span> ` : ""}You put <b>${E(showAns(p, v))}</b>${ok[j] ? ' <span class="okt">✓</span>' : ` · the answer is <b>${E(rightAns(p))}</b>${p.t === "num" && sameVal(p, v) && !formOK(p, v) ? ` (right value, but it must be written ${E(p.k)})` : ""}${fin && ft ? ' <span class="okt">✓ mark for following on from your own working</span>' : ""}`}</div>`; }).join("")}</div>
          ${it.q.mk === "dep" && k !== "ok" ? `<p class="muted ut-dep">The Yes/No mark only counts when the number that justifies it is right.</p>` : ""}${k !== "ok" ? `<div class="ut-how"><b>How to do it</b>${it.q.h ? `<p>${E(it.q.h)}</p>` : ""}${it.q.w ? `<p>${E(it.q.w)}</p>` : ""}${it.q.a ? `<p>${it.q.p[0] && it.q.p[0].t === "ex" ? "" : "Answer: "}${E(it.q.a)}</p>` : ""}</div>` : ""}</li>`; }).join("")}</ol>
      <div class="ut-end"><button type="button" class="go" data-again>Try another test</button><button type="button" class="link" data-all>All unit tests</button></div>`);
    body.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => openLesson(L.find((x) => x.id === b.dataset.open), "student")));
    body.querySelectorAll("[data-plan]").forEach((b) => (b.onclick = () => planView(L, u)));
    body.querySelector("[data-again]").onclick = () => testStart(L, u); body.querySelector("[data-all]").onclick = () => testsView(L);
  }
  async function testFlush() { const q = lsGet("jw-testq:" + myKey(), []); if (!q.length || me.parent) return; const left = [];
    for (const r of q) { try { const j = await post(Object.assign({ t: "utest", cls: me.cls, name: me.name, code: me.code }, r)); if (!j || !j.ok) left.push(r); } catch (e) { left.push(r); } }
    lsSet("jw-testq:" + myKey(), left); }

  // ---- practise planning: a question with its steps, then the same kind of question with new numbers and no steps
  async function planView(L, u) {
    const host = view(`${u.name}: practise planning the steps`, "First a question with its steps shown. Then the same kind of question with new numbers and no steps: use the same steps yourself.", `<div data-pv><p class="wait">Getting your questions…</p></div>`), box = host.querySelector("[data-pv]");
    let bank; try { bank = await testBank(u.k); } catch (e) { box.innerHTML = `<section class="card msg">Couldn't get the questions. Check you're online and try again.</section>`; return; }
    const ids = u.ls.map((x) => x.id).filter((id) => bank.lessons[id]), P = testPools(bank, ids, false), types = [...P.medium, ...P.hard].filter((t) => t.st && t.qs.length > 1);
    if (!types.length) { box.innerHTML = `<section class="card msg">There are no questions with steps in the lessons you've had yet.</section>`; return; }
    const missed = new Set([].concat(...(D.tests || []).filter((t) => t.unit === u.k).map((t) => (t.dg || []).filter((d) => d[1] === "p" && !d[2]).map((d) => d[4]))));
    const S = { streak: 0, last: "" };
    const pickType = () => { const pref = types.filter((t) => missed.has(t.key) && t.key !== S.last), from = pref.length && Math.random() < 0.7 ? pref : types.filter((t) => t.key !== S.last).length ? types.filter((t) => t.key !== S.last) : types; const t = from[rnd(from.length)]; S.last = t.key; return t; };
    const read = (root, ps) => ps.map((p, j) => { const pe = root.querySelector(`.ut-p[data-j="${j}"]`), inp = pe && pe.querySelector("input"); return inp ? inp.value.trim() : undefined; });
    const pair = () => {
      const t = pickType(), A = t.qs[rnd(t.qs.length)], others = t.qs.filter((q) => q.q !== A.q), B = others[rnd(others.length)], a = { q: A, v: "s", m: A.m }, b = { q: B, v: "p", m: B.m };
      box.innerHTML = `<section class="card pv"><h3>With the steps</h3><p class="pv-q">${E(A.q)}</p><div class="ut-parts" data-a>${partsHTML(A.sp, "pa")}</div><div class="ut-end"><button type="button" class="go" data-ca>Check</button></div><div data-ra></div></section><div data-b></div>`;
      box.querySelector("[data-ca]").onclick = (e) => { const ans = read(box.querySelector("[data-a]"), A.sp), [, ok, ft] = markParts(a, ans); e.target.remove();
        box.querySelector("[data-ra]").innerHTML = `<div class="ut-res">${A.sp.map((p, j) => `<div><span class="muted">${E(p.l)}:</span> ${ok[j] || (j === A.sp.length - 1 && ft) ? '<span class="okt">✓</span>' : `the answer is <b>${E(rightAns(p))}</b>`}</div>`).join("")}</div>
          <p class="pv-steps"><b>The steps:</b> ${A.sp.slice(0, -1).map((p) => E(p.l.replace(/\s*\(.*?\)\s*$/, "").replace(/\s*≈\s*$/, ""))).join(" → ")} → ${E(A.sp[A.sp.length - 1].l.replace(/\s*\(.*?\)\s*$/, ""))}</p><button type="button" class="go" data-nb>Now one on your own</button>`;
        box.querySelector("[data-nb]").onclick = () => plain(A, a, ans, B, b); };
    };
    const plain = (A, a, ansA, B, b) => { let tries = 0; const host = box.querySelector("[data-b]"); box.querySelector("[data-nb]").remove();
      host.innerHTML = `<section class="card pv"><h3>On your own</h3><p class="pv-q">${E(B.q)}</p><div class="ut-parts" data-bb>${partsHTML(B.p, "pb")}</div><div class="ut-end"><button type="button" class="go" data-cb>Check</button></div><div data-rb></div></section>`;
      host.querySelector("[data-cb]").onclick = (e) => { const ans = read(host.querySelector("[data-bb]"), B.p), right = markQ(b, ans) === b.m, out = host.querySelector("[data-rb]"); tries++;
        if (right) { S.streak++; e.target.remove();
          out.innerHTML = S.streak >= 2 ? `<p class="pv-ok"><b>You've got it.</b> Two in a row planned on your own. Your next unit test will show it.</p><div class="ut-end"><button type="button" class="go" data-more>Keep practising</button><button type="button" class="link" data-back>Back to unit tests</button></div>`
            : `<p class="pv-ok"><b>Right, on your own.</b> One more like that and you've got it.</p><div class="ut-end"><button type="button" class="go" data-more>Next pair</button></div>`;
        } else if (tries === 1) {
          out.innerHTML = `<div class="pv-help"><p>Not yet. On the last question you went: ${A.sp.map((p, j) => `${E(p.l.replace(/\s*\(.*?\)\s*$/, ""))} <b>${E(String(A.sp[j].k || A.sp[j].v))}</b>`).join(" → ")}.</p><p>Try the same steps here.</p></div>`;
        } else { S.streak = 0; e.target.remove();
          out.innerHTML = `<div class="pv-help"><p>The answer is <b>${E(rightAns(B.p[0]))}</b>. The steps were: ${B.sp.map((p) => `${E(p.l.replace(/\s*\(.*?\)\s*$/, ""))} <b>${E(String(p.k || p.v))}</b>`).join(" → ")}.</p></div><div class="ut-end"><button type="button" class="go" data-more>Next pair</button></div>`; }
        const m = out.querySelector("[data-more]"), bk = out.querySelector("[data-back]"); if (m) m.onclick = pair; if (bk) bk.onclick = () => testsView(L); };
    };
    pair();
  }
