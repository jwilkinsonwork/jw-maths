
  // ================= unit tests: 15 questions from the whole unit, easy to hard, marked at once with how to solve each one =================
  const TEST_N = { easy: 5, medium: 5, hard: 5 }, TEST_M = { easy: 1, medium: 2, hard: 3 }, TEST_MIN = 30;
  const unitKey = (id) => (String(id).toLowerCase().match(/^(u\d+)/) || [])[1] || "";
  const testUnits = (L) => { const u = []; L.forEach((x) => { const k = unitKey(x.id); if (!k || !inside(k + "-test")) return; let g = u.find((y) => y.k === k); if (!g) u.push((g = { k, name: x.unit || k.toUpperCase(), ls: [] })); g.ls.push(x); }); return u; };
  const BANKS = {};
  async function testBank(k) { if (BANKS[k]) return BANKS[k]; const t = await lessonHTML(k + "-test"), a = t.indexOf('id="bank">'), b = t.lastIndexOf("</script>"); if (a < 0 || b < a) throw new Error("bank");
    return (BANKS[k] = JSON.parse(t.slice(a + 10, b))); }
  const tKey = (k) => `jw-test:${myKey()}:${k}`, tHist = (k) => `jw-testhist:${myKey()}:${k}`;
  const yearOf = () => +classYear(me.cls) || 0;
  const rnd = (n) => Math.floor(Math.random() * n), shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // choose 15: every lesson in the unit at least once, easy then medium then hard, no question type twice, types from the last two tests avoided where possible
  function buildTest(bank, ids, calc) {
    const recent = new Set([].concat(...lsGet(tHist(bank.unit), []).slice(-2))), used = new Set(), picks = [];
    const order = []; while (order.length < 15) order.push(...shuffle(ids.slice())); const lv = ["easy", "medium", "hard"];
    let pos = 0; lv.forEach((level) => { for (let i = 0; i < TEST_N[level]; i++) {
      let got = null; for (let tries = 0; tries < ids.length && !got; tries++) { const lid = order[(pos + tries) % order.length], B = bank.lessons[lid]; if (!B) continue;
        const pool = (B[level] || []).filter((q) => (calc || !/calculator/i.test(q.q + " " + q.p.map((p) => p.l).join(" "))) && !used.has(lid + "|" + q.s));
        if (!pool.length) continue; const fresh = pool.filter((q) => !recent.has(lid + "|" + q.s)), from = fresh.length ? fresh : pool, types = [...new Set(from.map((q) => q.s))], s = types[rnd(types.length)], inst = from.filter((q) => q.s === s);
        got = { lid, level, m: TEST_M[level], q: inst[rnd(inst.length)] }; used.add(lid + "|" + s); }
      pos++; if (got) picks.push(got); } });
    return picks;
  }
  // marking one question: each part right, half for the right value written the wrong way (a missing zero), nothing otherwise
  const numOf = (v) => { const t = String(v == null ? "" : v).replace(/[−–]/g, "-").replace(/[,\s£≈~]/g, "").replace(/^=/, ""); return t && /^-?\d*\.?\d+$/.test(t) ? Number(t) : NaN; };
  function partScore(p, v) {
    if (v === undefined || v === null || v === "") return 0;
    if (p.t !== "num") return v === p.v ? 1 : 0;
    const x = numOf(v); if (!isFinite(x)) return 0; if ((p.alt || []).some((y) => Math.abs(x - y) < 1e-6)) return 1;
    const tol = p.v && Math.abs(p.v) < 0.01 ? Math.abs(p.v) * 1e-4 : 1e-6; if (Math.abs(x - p.v) >= tol) return 0;
    if (p.k) { const t = String(v).trim().replace(/[−–]/g, "-").replace(/\s+/g, "").replace(/^(-?)£/, "$1").replace(/,/g, "").replace(/^(-?)0+(?=\d)/, "$1"); return t === String(p.k).replace(/,/g, "") ? 1 : 0.5; }
    return 1;
  }
  const markQ = (it, ans) => { const s = it.q.p.reduce((a, p, i) => a + partScore(p, (ans || [])[i]), 0) / it.q.p.length; return Math.floor(it.m * s + 1e-9); };
  const showAns = (p, v) => (v === undefined || v === null || v === "" ? "—" : p.t === "yn" ? (v ? "Yes" : "No") : p.t === "choice" ? (p.o || [])[v] || "—" : String(v));
  const rightAns = (p) => (p.t === "yn" ? (p.v ? "Yes" : "No") : p.t === "choice" ? (p.o || [])[p.v] : p.k || String(p.v));
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  function testsView(L) {
    const U = testUnits(L), mine = D.tests || [];
    const body = view("Unit tests", `${TEST_N.easy + TEST_N.medium + TEST_N.hard} questions from the lessons you've had in a unit, easy first and harder at the end. Out of ${TEST_N.easy * TEST_M.easy + TEST_N.medium * TEST_M.medium + TEST_N.hard * TEST_M.hard} marks; aim to finish in ${TEST_MIN} minutes. It marks itself and shows you how to do any you get wrong. Take it as often as you like: the questions change every time.`,
      U.length ? U.map((u) => { const t = mine.filter((x) => x.unit === u.k), best = t.length ? Math.max(...t.map((x) => x.score)) : null, last = t[t.length - 1], going = lsGet(tKey(u.k), null);
        return `<section class="ut"><div><h3>${E(u.name)}</h3><p>${u.ls.length} lesson${u.ls.length === 1 ? "" : "s"} · ${t.length ? `${t.length} attempt${t.length === 1 ? "" : "s"} · best ${best}/${last.max} · last ${day(last.at)}` : "not tried yet"}</p></div><button type="button" class="open" data-ut="${E(u.k)}">${going ? "Carry on" : t.length ? "Try again" : "Start"}</button></section>`; }).join("")
        : `<section class="card msg">No unit tests yet. They appear here when your teacher has put lessons on your page.</section>`);
    body.querySelectorAll("[data-ut]").forEach((b) => (b.onclick = () => testStart(L, U.find((u) => u.k === b.dataset.ut))));
  }
  async function testStart(L, u) {
    if (me.parent) return;
    const going = lsGet(tKey(u.k), null); if (going && going.items && going.items.length) return testRun(L, u, going);
    const y = yearOf(), choose = y >= 10;
    const body = view(`${u.name}: unit test`, `${TEST_N.easy + TEST_N.medium + TEST_N.hard} questions · ${TEST_N.easy * TEST_M.easy + TEST_N.medium * TEST_M.medium + TEST_N.hard * TEST_M.hard} marks · aim for ${TEST_MIN} minutes`,
      `<section class="card ut-start"><ul><li>Questions get harder as you go: 1 mark each at the start, 2 in the middle, 3 at the end.</li><li>A timer shows how long you've taken. You can keep going after ${TEST_MIN} minutes; your results show the marks you had at ${TEST_MIN} minutes and at the end.</li><li>Write any working on paper or a mini whiteboard${choose ? "" : ". <b>No calculator.</b>"}</li><li>When you press <b>Finish and mark</b>, every question is marked, with how to do the ones you got wrong.</li></ul>
        ${choose ? `<div class="ut-calc" role="radiogroup" aria-label="Calculator"><label><input type="radio" name="calc" value="0" checked> Non-calculator</label><label><input type="radio" name="calc" value="1"> Calculator allowed</label></div>` : ""}
        <button type="button" class="go" data-begin>Start the test</button><div class="err" data-err role="alert"></div></section>`);
    body.querySelector("[data-begin]").onclick = async (e) => { const er = body.querySelector("[data-err]"); e.target.disabled = true; er.textContent = "Getting your questions…";
      try { const bank = await testBank(u.k), calc = choose && body.querySelector('input[name="calc"]:checked').value === "1", ids = u.ls.map((x) => x.id).filter((id) => bank.lessons[id]);
        if (!ids.length) throw new Error("none"); const items = buildTest(bank, ids, calc);
        const st = { unit: u.k, name: u.name, calc, start: Date.now(), items, ans: items.map(() => []), at: items.map(() => 0), snap: null }; lsSet(tKey(u.k), st); testRun(L, u, st); }
      catch (x) { e.target.disabled = false; er.textContent = "Couldn't get the questions. Check you're online and try again."; } };
  }
  function testRun(L, u, st) {
    const total = st.items.reduce((a, it) => a + it.m, 0), lim = TEST_MIN * 60;
    const body = view(`${u.name}: unit test`, `${st.items.length} questions · ${total} marks${st.calc ? " · calculator allowed" : " · no calculator"}`,
      `<div class="ut-bar" role="timer" aria-live="off"><span data-clock>0:00</span><span class="ut-of">of ${TEST_MIN}:00</span><span class="sp"></span><span data-done>0 of ${st.items.length} answered</span></div>
      <ol class="ut-qs">${st.items.map((it, i) => `<li class="ut-q ${it.level}" data-i="${i}"><div class="ut-qh"><span class="ut-n">${i + 1}</span><p>${E(it.q.q)}</p><span class="ut-m">[${it.m} mark${it.m > 1 ? "s" : ""}]</span></div>${it.q.svg ? `<div class="ut-svg">${it.q.svg}</div>` : ""}
        <div class="ut-parts">${it.q.p.map((p, j) => `<div class="ut-p" data-j="${j}">${p.l ? `<label for="u${i}-${j}">${E(p.l)}</label>` : ""}${p.t === "num" ? `<input id="u${i}-${j}" type="text" inputmode="decimal" autocomplete="off" placeholder="Answer">`
          : p.t === "yn" ? `<span class="ut-pick"><button type="button" data-v="true">Yes</button><button type="button" data-v="false">No</button></span>` : `<span class="ut-pick">${(p.o || []).map((o, k) => `<button type="button" data-v="${k}">${E(o)}</button>`).join("")}</span>`}</div>`).join("")}</div></li>`).join("")}</ol>
      <div class="ut-end"><button type="button" class="go" data-finish>Finish and mark</button><span class="err" data-ferr></span></div>`);
    // put back anything already answered (a reloaded page)
    body.querySelectorAll(".ut-q").forEach((li) => { const i = +li.dataset.i; li.querySelectorAll(".ut-p").forEach((pe) => { const j = +pe.dataset.j, v = (st.ans[i] || [])[j], inp = pe.querySelector("input");
      if (inp && v !== undefined) inp.value = v; pe.querySelectorAll("[data-v]").forEach((b) => b.setAttribute("aria-pressed", String(v !== undefined && JSON.stringify(v) === b.dataset.v))); }); });
    const keep = () => lsSet(tKey(u.k), st), count = () => { const n = st.ans.filter((a, i) => st.items[i].q.p.every((_, j) => a[j] !== undefined && a[j] !== "")).length; body.querySelector("[data-done]").textContent = `${n} of ${st.items.length} answered`; return n; };
    const setA = (i, j, v) => { st.ans[i] = st.ans[i] || []; st.ans[i][j] = v; st.at[i] = Date.now(); keep(); count(); };
    body.querySelectorAll(".ut-p input").forEach((inp) => { const pe = inp.closest(".ut-p"), i = +pe.closest(".ut-q").dataset.i, j = +pe.dataset.j; inp.oninput = () => setA(i, j, inp.value.trim()); });
    body.querySelectorAll(".ut-pick [data-v]").forEach((b) => { const pe = b.closest(".ut-p"), i = +pe.closest(".ut-q").dataset.i, j = +pe.dataset.j;
      b.onclick = () => { pe.querySelectorAll("[data-v]").forEach((z) => z.setAttribute("aria-pressed", String(z === b))); setA(i, j, JSON.parse(b.dataset.v)); }; });
    const clock = body.querySelector("[data-clock]"), bar = body.querySelector(".ut-bar");
    const tick = () => { if (!app.contains(clock)) return clearInterval(tm); const s = (Date.now() - st.start) / 1000; clock.textContent = mmss(s);
      if (s >= lim) { bar.classList.add("over"); if (!st.snap) { st.snap = JSON.parse(JSON.stringify(st.ans)); keep(); } } }; // the answers as they stood at the time limit
    const tm = setInterval(tick, 1000); tick(); count();
    body.querySelector("[data-finish]").onclick = () => { const left = st.items.length - count(), er = body.querySelector("[data-ferr]");
      if (left && !er.dataset.sure) { er.dataset.sure = "1"; er.textContent = `${left} question${left === 1 ? " isn't" : "s aren't"} answered. Press again to finish anyway.`; return; }
      clearInterval(tm); testFinish(L, u, st); };
  }
  async function testFinish(L, u, st) {
    const end = Date.now(), secs = Math.round((end - st.start) / 1000), lim = TEST_MIN * 60, snap = st.snap || st.ans;
    const marks = st.items.map((it, i) => markQ(it, st.ans[i])), inTime = st.items.reduce((a, it, i) => a + markQ(it, snap[i]), 0), score = marks.reduce((a, b) => a + b, 0), max = st.items.reduce((a, it) => a + it.m, 0);
    const res = { unit: st.unit, unitName: st.name, score, max, inTime: secs > lim ? inTime : score, secs, calc: !!st.calc, items: st.items.map((it, i) => ({ l: it.lid, s: it.q.s, lv: it.level, m: it.m, got: marks[i], q: it.q.q, a: (st.ans[i] || []).map((v, j) => showAns(it.q.p[j], v)), r: it.q.p.map(rightAns) })) };
    lsSet(tHist(st.unit), lsGet(tHist(st.unit), []).concat([st.items.map((it) => it.lid + "|" + it.q.s)]).slice(-4)); lsSet(tKey(st.unit), null);
    const send = async () => { const j = await post(Object.assign({ t: "utest", cls: me.cls, name: me.name, code: me.code }, res)); if (!j || !j.ok) throw new Error(j && j.error); };
    let sent = true; try { await send(); } catch (e) { sent = false; lsSet("jw-testq:" + myKey(), lsGet("jw-testq:" + myKey(), []).concat([res])); } // kept, and sent next time they open their page
    D.tests = (D.tests || []).concat([{ unit: res.unit, at: end, score, max, inTime: res.inTime, secs }]);
    // by lesson: where the marks came and went
    const by = {}; st.items.forEach((it, i) => { const b = by[it.lid] || (by[it.lid] = { got: 0, max: 0, title: (L.find((x) => x.id === it.lid) || {}).title || it.lid }); b.got += marks[i]; b.max += it.m; });
    const pct = Math.round((score / max) * 100), over = secs > lim;
    const body = view(`${u.name}: your results`, "",
      `<section class="ut-score"><div><b>${over ? res.inTime : score}<span>/${max}</span></b><small>${over ? `at ${TEST_MIN} minutes` : `in ${mmss(secs)}`}</small></div>${over ? `<div><b>${score}<span>/${max}</span></b><small>at the end (${mmss(secs)})</small></div>` : ""}
        <p>${over ? (score > res.inTime ? `You got <b>${score - res.inTime} more mark${score - res.inTime === 1 ? "" : "s"}</b> after the ${TEST_MIN} minutes. In a real test those wouldn't count, so practise working a bit faster.` : `You went over ${TEST_MIN} minutes but didn't gain marks after it.`) : `${pct}%. You finished inside ${TEST_MIN} minutes.`}${sent ? "" : " <b>Not sent to your teacher yet</b>: it will send next time you're online."}</p></section>
      <section class="ut-by"><h2>By lesson</h2>${Object.keys(by).sort((a, b) => lnum(a) - lnum(b)).map((lid) => { const b = by[lid], k = b.got === b.max ? "done" : b.got >= b.max / 2 ? "going" : "bad";
        return `<div><span class="st ${k}">${b.got}/${b.max}</span><b>${E(lid)} · ${E(b.title)}</b>${b.got < b.max && inside(lid) ? `<button type="button" class="link" data-open="${E(lid)}">Look at this lesson again</button>` : ""}</div>`; }).join("")}</section>
      <h2>Every question</h2><ol class="ut-qs done">${st.items.map((it, i) => { const k = marks[i] === it.m ? "ok" : marks[i] ? "part" : "no";
        return `<li class="ut-q ${k}"><div class="ut-qh"><span class="ut-n">${i + 1}</span><p>${E(it.q.q)}</p><span class="ut-m">${marks[i]}/${it.m}</span></div>${it.q.svg ? `<div class="ut-svg">${it.q.svg}</div>` : ""}
          <div class="ut-res">${it.q.p.map((p, j) => `<div>${p.l ? `<span class="muted">${E(p.l)}:</span> ` : ""}You put <b>${E(showAns(p, (st.ans[i] || [])[j]))}</b>${partScore(p, (st.ans[i] || [])[j]) === 1 ? ' <span class="okt">✓</span>' : ` · the answer is <b>${E(rightAns(p))}</b>${partScore(p, (st.ans[i] || [])[j]) === 0.5 ? " (right value: keep the zero to show the accuracy)" : ""}`}</div>`).join("")}</div>
          ${k !== "ok" ? `<div class="ut-how"><b>How to do it</b>${it.q.h ? `<p>${E(it.q.h)}</p>` : ""}${it.q.w ? `<p>${E(it.q.w)}</p>` : ""}${it.q.a ? `<p>Answer: ${E(it.q.a)}</p>` : ""}</div>` : ""}</li>`; }).join("")}</ol>
      <div class="ut-end"><button type="button" class="go" data-again>Try another test</button><button type="button" class="link" data-all>All unit tests</button></div>`);
    body.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => openLesson(L.find((x) => x.id === b.dataset.open), "student")));
    body.querySelector("[data-again]").onclick = () => testStart(L, u); body.querySelector("[data-all]").onclick = () => testsView(L);
  }
  async function testFlush() { const q = lsGet("jw-testq:" + myKey(), []); if (!q.length || me.parent) return; const left = [];
    for (const r of q) { try { const j = await post(Object.assign({ t: "utest", cls: me.cls, name: me.name, code: me.code }, r)); if (!j || !j.ok) left.push(r); } catch (e) { left.push(r); } }
    lsSet("jw-testq:" + myKey(), left); }
