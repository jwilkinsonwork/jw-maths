// ---------- SucceedEd home page: students sign in once here; every lesson they open today is already signed in ----------
// Also: notes from the teacher, the book question for each lesson, parents (when the school turns it on) and the staff area.
const HOME = (() => {
  const url = window.BOOKS_URL || "";
  const app = document.getElementById("app");
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // dark mode: each person's own choice on their device (the lessons use the same setting)
  const darkOn = () => { try { return localStorage.getItem("jw-dark") === "1"; } catch (e) { return false; } };
  const darkApply = () => { const on = darkOn(); document.documentElement.classList.toggle("jw-dark", on); document.querySelectorAll("[data-dark]").forEach((b) => b.setAttribute("aria-pressed", String(on))); };
  // Refresh without signing out. This page runs in a Google Sites embed frame that has no web address of its own, so location.reload()
  // leaves the frame blank. Instead: fetch the newest copy of this page (Firebase Hosting first, the live class script if not), keep it on
  // this device for next time, and open it in this frame from a blob: address. That's the same origin, so the sign-in (kept for the day)
  // and saved work carry straight over, and the page opens back on the same tab.
  const reloadBtn = () => `<button type="button" class="ghost bar-reload" data-reload title="Get the newest lessons and data without signing out">↻ Refresh</button>`;
  async function relaunch() {
    try { sessionStorage.setItem("jw-reload", JSON.stringify({ tab: window.__jwTab || "", at: Date.now() })); } catch (x) { /* opens on the first tab */ }
    const ok = (t) => t && t.length > 1000 && t.indexOf("<html") >= 0;
    let html = "", v = null;
    try { if (!GH) throw new Error("off"); const m = await within(fetch(GH + "manifest.json?r=" + Date.now()).then((r) => r.json()), 6000), x = m && m.files && m.files.home;
      if (!x) throw new Error("not listed"); const t = await within(fetch(GH + x.file).then((r) => r.text()), 25000); if (ok(t)) { html = t; v = x.v; } } catch (e) { /* try the script */ }
    if (!html) try { const t = await within(fetch(url + "?t=lessonsrc&id=home").then((r) => r.text()), 30000); if (ok(t)) html = t; } catch (e) { /* use this device's copy */ }
    const d = await idb();
    if (html && v) try { if (d) d.transaction("p", "readwrite").objectStore("p").put({ v, html, at: Date.now() }, "home"); } catch (e) { /* next time fetches it again */ }
    if (!html && d) html = await new Promise((res) => { try { const q = d.transaction("p").objectStore("p").get("home"); q.onsuccess = () => res((q.result && q.result.html) || ""); q.onerror = () => res(""); } catch (e) { res(""); } });
    if (!html) return false;
    if (window.__SC) html = html.replace(/<head([^>]*)>/i, (m) => m + "<script>window.__SC=" + JSON.stringify(window.__SC) + "</" + "script>"); // the same school after the refresh
    location.replace(URL.createObjectURL(new Blob([html], { type: "text/html" })));
    return true;
  }
  document.addEventListener("click", async (e) => { const b = e.target.closest && e.target.closest("[data-reload]"); if (!b) return; b.disabled = true; b.textContent = "Refreshing…";
    if (!(await relaunch())) { b.disabled = false; b.textContent = "↻ Refresh"; alert("Couldn't refresh: check you're online, then try again."); } });
  const darkBtn = () => `<button type="button" class="ghost dk" data-dark aria-pressed="${darkOn()}" title="Dark mode: on or off for this device" aria-label="Dark mode"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z" fill="currentColor"/></svg></button>`;
  document.addEventListener("click", (e) => { if (!e.target.closest("[data-dark]")) return; try { localStorage.setItem("jw-dark", darkOn() ? "0" : "1"); } catch (x) { /* storage not available */ } darkApply(); });
  addEventListener("storage", (e) => { if (e.key === "jw-dark") darkApply(); }); darkApply();
  const first = (n) => { const s = String(n || "").trim(), i = s.indexOf(","); return (i > 0 ? s.slice(0, i) : s.split(/\s+/)[0]).trim(); }; // class lists are "First name, Surname": greet by the first name
  const day = (t) => new Date(+t).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const when = (t) => new Date(+t).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const lnum = (l) => { const m = String(l).match(/(\d+)\D*$/); return m ? +m[1] : 0; };
  async function get(q) { const t0 = Date.now(), j = await (await fetch(url + "?" + new URLSearchParams(q))).json(); slow(q.t, t0); if (j && j.hello) throw new Error("old-script"); return j; }
  const slow = (what, t0) => { const s = (Date.now() - t0) / 1000; if (s > 8 && window.JWREPORT) window.JWREPORT(`Slow: "${what}" took ${Math.round(s)} seconds`, ""); }; // shows in Health, so slow parts can be fixed
  const post = async (b) => { const t0 = Date.now(), j = await (await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(b) })).json(); slow(b.t, t0); if (j && j.hello) throw new Error("old-script"); return j; };
  let CL = null, SET = { parentOn: false, bqDays: 7 }, me = null, D = null, PAGES = {}; // D: the student's lessons, notes and book questions; PAGES: lessons that open inside this page
  const CAT = (window.JW_CATALOGUE || []); // the lessons built into this page's engine, listed even if the script doesn't answer
  const pid = (id) => { const k = String(id || "").toLowerCase().replace(/\s+/g, "-"), m = k.match(/(?:(y[79])-?)?u\d+-?l\d+/); return m ? (m[1] ? m[1] + "-" : "") + m[0].replace(/^y[79]-?/, "").replace(/(u\d+)-?(l\d+)/, "$1-$2") : k; }; // "Y8-U5-L1", "U5 L1" and "u5-l1" are the same lesson; Year 7 and 9 keep their prefix ("y7-u1-l1"), so they never match a Year 8 lesson
  const inside = (id) => { const k = pid(id); return k in PAGES || CAT.some((c) => pid(c.id) === k); };
  // units always in the scheme's order: by year, then unit number (from the lesson ids: U1-L3 is unit 1), whatever order lessons were published or saved in
  const unitRank = (u) => { const ls = u.ls || [], yr = +((String(u.name || "").match(/Year\s*(\d+)/i) || [])[1] || (ls[0] && ls[0].year) || 99), ns = ls.map((x) => +((pid(x.id).match(/(?:^|-)u(\d+)-/) || [])[1] || 999)); return [yr, ns.length ? Math.min(...ns) : 999]; };
  const unitSort = (units) => { const r = new Map(units.map((u, i) => [u, unitRank(u).concat(i)])); return units.sort((a, b) => { const x = r.get(a), y = r.get(b); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; }); };
  // the lesson pages come from Firebase Hosting (built for a whole school opening them at once); the live class script is the fallback
  const GH = window.JW_PAGES || "", GHF = {}, within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("no answer in " + ms / 1000 + " s")), ms))]);
  const ghNote = (e) => { try { const k = "jw-gh-note", d = new Date().toDateString(); if (localStorage.getItem(k) === d) return; localStorage.setItem(k, d); } catch (x) { /* note it anyway */ } post({ t: "err", where: "home", v: window.JWBUILT || "", msg: "Firebase Hosting not reachable, used the script: " + String((e && e.message) || e).slice(0, 120), detail: "", who: "", ua: navigator.userAgent }).catch(() => {}); };
  const ghManifest = () => !GH ? Promise.reject(new Error("off")) : within(fetch(GH + "manifest.json?m=" + Math.floor(Date.now() / 60000)).then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }), 6000)
    .then((m) => { const o = {}; Object.keys((m && m.files) || {}).forEach((k) => { o[pid(k)] = m.files[k].v; GHF[pid(k)] = m.files[k].file; }); if (!Object.keys(o).length) throw new Error("empty list"); return o; });
  const pages = ghManifest().catch((e) => { if (GH) ghNote(e); return get({ t: "pages" }).then((j) => { const o = {}; Object.keys((j && j.ok && j.pages) || {}).forEach((k) => (o[pid(k)] = j.pages[k])); return o; }); }).then((o) => (PAGES = o)).catch(() => (PAGES = {}));
  // who's signed in, shared with the lessons opened inside this page (same storage, so nothing to check and no waiting)
  const HS = "jw-home-session", endOfDay = () => { const d = new Date(); d.setHours(23, 59, 0, 0); return d.getTime(); };
  const hsRead = () => { try { const v = JSON.parse(localStorage.getItem(HS) || "null"); return v && v.until > Date.now() ? v : null; } catch (e) { return null; } };
  const hsWrite = (part, val) => { try { const v = hsRead() || { until: endOfDay() }; if (val) v[part] = val; else delete v[part]; v.until = endOfDay(); if (part === "s" && !val) v.out = Date.now(); localStorage.setItem(HS, JSON.stringify(v)); } catch (e) { /* storage not available */ } };
  const lists = get({ t: "classes" }).then((j) => (CL = (j && j.ok && j.classes) || {})).catch(() => (CL = null));
  const sets = get({ t: "settings" }).then((j) => { if (j && j.ok) SET = j.settings; }).catch(() => {});
  const oldScript = (e) => e && e.message === "old-script";

  // A filling bar for the sign-in waits. These waits are a reply from the live class script, which can't report its own progress,
  // so the bar fills on a time estimate learned from this device's last few waits of the same kind, and jumps to the end the moment the page is ready.
  // signing in: the page fades, a large spinner in the middle, and a few lines that fade in and out. Returns a function that closes it
  function loading(lines) {
    lines = lines || ["Loading…", "Ready to succeed?", "Finding your book…", "Getting your lessons ready…", "Nearly there…"];
    const ov = document.createElement("div"); ov.className = "ld-ov"; ov.setAttribute("role", "status"); ov.setAttribute("aria-live", "polite");
    ov.innerHTML = `<div class="ld-box"><div class="ld-spin" aria-hidden="true"></div><p class="ld-msg">${E(lines[0])}</p></div>`; document.body.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add("on"));
    const m = ov.querySelector(".ld-msg"); let i = 0;
    const iv = setInterval(() => { m.classList.add("out"); setTimeout(() => { i = (i + 1) % lines.length; m.textContent = lines[i]; m.classList.remove("out"); }, 350); }, 1900);
    return () => { clearInterval(iv); ov.classList.remove("on"); setTimeout(() => ov.remove(), 250); };
  }
  function waitBar(msg, key) {
    page(`<section class="wait wbar"><p>${E(msg)}</p><div class="pbar" role="progressbar" aria-label="${E(msg)}" aria-valuemin="0" aria-valuemax="100"><i></i></div><div class="pc"></div></section>`);
    const el = app.querySelector(".wbar"), bar = el.querySelector(".pbar i"), pc = el.querySelector(".pc"), t0 = Date.now(), K = "jw-wait-ms";
    let hist = {}; try { hist = JSON.parse(localStorage.getItem(K) || "{}"); } catch (e) { /* none */ }
    const past = hist[key] || [], exp = past.length ? past.reduce((a, b) => a + b, 0) / past.length : 3500;
    const tick = () => {
      if (!el.isConnected) { const ms = Date.now() - t0; if (ms > 150) { hist[key] = past.concat([ms]).slice(-5); try { localStorage.setItem(K, JSON.stringify(hist)); } catch (e) { /* none */ } } return; } // the page is ready: remember how long it took
      const f = 0.95 * (1 - Math.exp((-1.6 * (Date.now() - t0)) / exp)); // about 75% at the usual time, then slower, never stuck at 100% before it's done
      bar.style.width = (f * 100).toFixed(1) + "%"; el.querySelector(".pbar").setAttribute("aria-valuenow", Math.round(f * 100)); pc.textContent = Math.round(f * 100) + "%";
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  // signed in: a side menu (design D); signed out or loading: the plain top bar
  let NAV = "home";
  // the logo: a tick with a raised dot, and "Succeed" with a raised "Ed" (like a power)
  const MARK = (px, bg, tick) => `<svg class="sxmk" viewBox="0 0 64 64" width="${px}" height="${px}" aria-hidden="true"><rect width="64" height="64" rx="15" fill="${bg || "#1D5866"}"/><path d="M14 34.5l9.5 9.5L42 24" fill="none" stroke="${tick || "#fff"}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="15" r="5.5" fill="#F2B33D"/></svg>`;
  const BRAND = (px) => `<span class="brand">${MARK(px)}<span class="wm">Succeed<sup>Ed</sup></span></span>`;
  const ICON = { home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>', all: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
    redo: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 3v5h5"/>', book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="M8 7h7"/>', fix: '<path d="M4 12l5 5L20 6"/>',
    kw: '<path d="M3 19l5-14 5 14"/><path d="M5 14h6"/><path d="M15 12a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM18 11v8"/>', how: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    ut: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 11h6M9 15h4"/>', fb: '<path d="M4 5h16v11H9l-5 4z"/>', gap: '<path d="M3 7h5M16 7h5M3 17h18"/><path d="M8 7a4 4 0 0 0 8 0"/>' };
  function page(inner, who, plain) {
    if (RUN && !RUN.allow) RUN.stop("left", "Left the test page");
    if (!who || plain) {
      app.innerHTML = `<header class="bar">${BRAND(30)}<span class="sp"></span>${who ? reloadBtn() : ""}${darkBtn()}${who ? `<span class="who">${who.parent ? "Parent of " : ""}${E(who.name)} · ${E(who.cls)}</span><button type="button" class="ghost" data-out>Sign out</button>` : ""}</header><main>${inner}</main><footer>© J. Wilkinson 2026 · All rights reserved</footer>`;
    } else {
      const P = !!who.parent, nRedo = (D && D.redo || []).filter((r) => r.status === "open").length;
      let nFb = 0; try { nFb = P ? 0 : fbNew(); } catch (e) { /* no feedback yet */ }
      const items = [["home", "Home"], ["all", "All lessons"], ["redo", "To redo", nRedo], ["book", P ? "Their book" : "My book"]]
        .concat(P ? [] : [["fix", "Fix my mistakes", (D && D.qf || []).filter((x) => x.kind === "fix" && x.status === "open").length], ["gap", "Mind the Gap"], ["kw", "Key words"], ["how", "How am I doing"], ["ut", "Unit tests"], ["fb", "Feedback", nFb]]);
      app.innerHTML = `<div class="shell"><aside class="side"><div class="logo">${MARK(36)}<span class="wm">Succeed<sup>Ed</sup></span></div><nav aria-label="Menu">${items.map(([k, t, n]) => `<button type="button" data-nav="${k}"${NAV === k ? ' aria-current="page"' : ""}><svg class="sni" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg><span class="snl">${t}</span>${n ? `<span class="snc">${n}</span>` : ""}</button>`).join("")}</nav>
        <div class="sfoot"><b>${P ? "Parent of " : ""}${E(who.name)}</b><small>${E(who.cls)}</small><div class="sbtns">${reloadBtn()}${darkBtn()}</div><button type="button" class="ghost out" data-out>Sign out</button></div></aside>
        <div class="mainw"><main>${inner}</main><footer>© J. Wilkinson 2026 · All rights reserved</footer></div></div>`;
      app.querySelectorAll("[data-nav]").forEach((b) => (b.onclick = () => go(b.dataset.nav)));
    }
    const o = app.querySelector("[data-out]"); if (o) o.onclick = signOut;
  }

  // signed out (design A): a teal squared-paper panel beside the form
  const SPLIT = {
    student: { h: "Every lesson.\nEvery answer.\nSaved in your book.", f: [["book", "Every lesson for your class, in order"], ["chat", "Your teacher's feedback, kept in one place"], ["todo", "A clear list of what to do next"]] },
    parent: { h: "See your child's\nmaths as they\ndo it.", f: [["book", "Their book and every lesson they've done"], ["chat", "Notes and feedback from their teacher"], ["eye", "Read only: nothing can be changed"]] },
    staff: { h: "Teach, mark\nand follow up,\nin one place.", f: [["cal", "Set lessons with Monday deadlines"], ["tick", "Mark by question across the class"], ["people", "See who still has work to finish"]] } };
  const SICON = { book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="M8 7h7"/>', chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    todo: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11"/><circle cx="5" cy="18" r="1.2"/>', eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', tick: '<path d="M4 12.5l5 5L20 6.5"/>',
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.6c2.6.2 4.5 2 4.5 4.9"/>' };
  function split(role, inner) {
    const b = SPLIT[role] || SPLIT.student;
    app.innerHTML = `<div class="split"><aside class="sp-brand"><div class="sp-in"><div class="sp-logo">${MARK(84, "#fff", "#0F3D45")}<span class="wm">Succeed<sup>Ed</sup></span></div><h2>${E(b.h)}</h2>
      <ul class="sp-f">${b.f.map(([k, t]) => `<li><span class="sp-i" aria-hidden="true"><svg viewBox="0 0 24 24">${SICON[k]}</svg></span><span>${E(t)}</span></li>`).join("")}</ul></div></aside>
      <main class="sp-form"><div class="sp-top">${darkBtn()}</div><div class="sp-box">${inner}</div><footer>© J. Wilkinson 2026 · All rights reserved</footer></main></div>`;
    app.querySelectorAll("[data-show]").forEach((b) => (b.onclick = () => { const i = app.querySelector("#" + b.dataset.show), on = i.type === "password"; i.type = on ? "text" : "password"; b.textContent = on ? "Hide" : "Show"; b.setAttribute("aria-pressed", on); i.focus(); }));
  }
  const pwBox = (id, label, attrs) => `<label for="${id}">${label}</label><div class="pw"><input id="${id}" type="password" aria-describedby="${id}-e" ${attrs}><button type="button" class="pw-show" data-show="${id}" aria-pressed="false" aria-label="Show ${label.toLowerCase()}">Show</button></div><p class="fld-err" id="${id}-e" role="alert" hidden></p>`;
  const fldErr = (inp, msg) => { const e = app.querySelector("#" + inp.id + "-e"); if (!e) return; e.textContent = msg || ""; e.hidden = !msg; inp.classList.toggle("bad", !!msg); };
  const selBox = (id, label, inner) => `<label for="${id}">${label}</label><div class="selw"><select id="${id}" disabled>${inner}</select><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></div>`;

  // a forgotten book code (home page): a reset code by email, then a new book code, in the sign-in layout
  const FGSAY = { noemail: "Your teacher hasn't added your email yet. Ask your teacher for a new book code.", wait: "We've just sent one. Wait a minute, then try again.", many: "You've asked for three reset codes this hour. Check your email, or ask your teacher.", quota: "No more reset emails can be sent today. Ask your teacher for a new book code.", unknown: "Your teacher needs to update the live class script first. Ask your teacher for a new book code.", name: "Your name isn't on the class list. Ask your teacher." };
  function forgotView(p, mode, info) {
    const back = `<button type="button" class="link sp-back" data-back>Back to sign in</button>`, who = `<div class="sp-who"><span aria-hidden="true">${E(String(first(p.name))[0] || "")}</span>${E(p.name)} · ${E(p.cls)}</div>`;
    const inner = mode === "ask" ? `${back}<h1>Forgot your book code?</h1><p class="sp-sub">We'll email a 6-digit reset code to your school email. Then you get a new book code.</p>${who}<div class="signin"><button type="button" class="go" data-send>Email me a reset code</button><div class="err" data-m role="alert"></div></div>`
      : mode === "code" ? `${back}<h1>Check your email</h1><p class="sp-sub">We've sent a 6-digit reset code to <b>${E(info.to)}</b>. It works for 15 minutes. It can take a minute to arrive, so check your junk folder too.</p><div class="signin"><label id="otpL">Reset code</label><div class="otp" role="group" aria-labelledby="otpL">${[0, 1, 2, 3, 4, 5].map((i) => `<input inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="${i ? "off" : "one-time-code"}" aria-label="Digit ${i + 1} of 6" data-d="${i}">`).join("")}</div><button type="button" class="go" data-set>Get my new book code</button><div class="err" data-m role="alert"></div><p class="sp-small">No email? <button type="button" class="link" data-again>Send another code</button></p></div>`
      : `<h1>Your new book code</h1><div class="newcode" aria-label="Your new book code">${E(info.code)}</div><p class="sp-sub">Copy it carefully into the back of your exercise book. Your old code doesn't work any more.</p><div class="signin"><button type="button" class="go" data-in>Sign in with it</button></div>`;
    split("student", `<div class="access">${inner}</div>`);
    const m = app.querySelector("[data-m]"), b = app.querySelector("[data-back]"); if (b) b.onclick = () => access("", false, "student", { cls: p.cls, name: p.name });
    const send = async () => { const bt = app.querySelector("[data-send]"); if (bt) bt.disabled = true; if (m) m.textContent = "Sending…";
      try { const j = await post({ t: "forgot", cls: p.cls, name: p.name }); if (!j.ok) { if (bt) bt.disabled = false; if (m) m.textContent = FGSAY[j.error] || "Couldn't send the email. Ask your teacher for a new book code."; return; } forgotView(p, "code", { to: j.to }); }
      catch (e) { if (bt) bt.disabled = false; if (m) m.textContent = "Couldn't reach the class records. Try again in a moment."; } };
    if (mode === "ask") { app.querySelector("[data-send]").onclick = send; return; }
    if (mode === "done") { const i = app.querySelector("[data-in]"); i.onclick = () => access("", false, "student", { cls: p.cls, name: p.name, code: info.code }); i.focus(); return; }
    // the six boxes: type, paste, backspace
    const ds = [...app.querySelectorAll(".otp input")], code = () => ds.map((d) => d.value).join("");
    ds.forEach((d, i) => {
      d.addEventListener("input", () => { const v = d.value.replace(/\D/g, ""); if (v.length > 1) { fill(v, i); return; } d.value = v; if (v && ds[i + 1]) ds[i + 1].focus(); m.textContent = ""; });
      d.addEventListener("keydown", (e) => { if (e.key === "Backspace" && !d.value && ds[i - 1]) { ds[i - 1].focus(); ds[i - 1].value = ""; e.preventDefault(); } else if (e.key === "Enter") set(); else if (e.key === "ArrowLeft" && ds[i - 1]) ds[i - 1].focus(); else if (e.key === "ArrowRight" && ds[i + 1]) ds[i + 1].focus(); });
      d.addEventListener("paste", (e) => { const v = ((e.clipboardData || window.clipboardData).getData("text") || "").replace(/\D/g, ""); if (v) { e.preventDefault(); fill(v, 0); } });
    });
    function fill(v, from) { v.slice(0, 6 - from).split("").forEach((ch, j) => (ds[from + j].value = ch)); (ds[Math.min(5, from + v.length)] || ds[5]).focus(); }
    ds[0].focus();
    async function set() { const t = code(); if (t.length !== 6) { m.textContent = "Type all 6 digits of the reset code from the email."; return (ds.find((d) => !d.value) || ds[0]).focus(); }
      m.textContent = "Checking…"; const bt = app.querySelector("[data-set]"); bt.disabled = true;
      try { const j = await post({ t: "reset", cls: p.cls, name: p.name, token: t });
        if (!j.ok) { bt.disabled = false; m.textContent = { wrong: `That reset code isn't right. ${j.left} ${j.left === 1 ? "try" : "tries"} left.`, expired: "That reset code has run out. Press Send another code." }[j.error] || "Couldn't change your code. Ask your teacher."; ds.forEach((d) => (d.value = "")); ds[0].focus(); return; }
        forgotView(p, "done", { code: j.code }); }
      catch (e) { bt.disabled = false; m.textContent = "Couldn't reach the class records. Try again in a moment."; } }
    app.querySelector("[data-set]").onclick = set;
    app.querySelector("[data-again]").onclick = () => forgotView(p, "ask");
  }
  // the side menu's places
  function go(k) {
    const L = visibleLessons(), P = !!me.parent;
    if (k === "book") return BOOKS.home(P ? { cls: me.cls, name: me.name, pcode: me.pcode } : me, D.rows);
    NAV = k; window.scrollTo(0, 0);
    ({ home: () => home(), all: () => lessonsView(), redo: () => redoView(), fix: () => fixView(L), fb: () => fbView(L), kw: () => kwView(L), how: () => howView(L), ut: () => testsView(L), gap: () => gapView() })[k]();
  }

  // ---- first: is someone already signed in on this device today? ----
  async function start() {
    if (!url) return page(`<section class="card msg">This page needs the live class link.</section>`);
    const h = hsRead(); // signed in on this page earlier today: straight in
    if (h && h.staff && h.staff.key && (!h.s || (h.staff.at || 0) >= (h.s.at || 0))) return STAFF.open("", h.staff);
    if (h && h.s && h.s.code) return enter(h.s, false);
    access(); // the sign-in boxes straight away; if another page of the site already knows who this is, go in when it answers
    const m = await SIGNIN.read(), touched = app.querySelector(".access") && app.querySelector(".access").dataset.touched;
    if (!m || touched || !app.querySelector(".access")) return;
    const st = m.staff, stu = m.s && m.s.code ? m.s : null;
    if (st && st.key && (!stu || (st.at || 0) >= (stu.at || 0))) return STAFF.open("", st); // a teacher (or leader) signed in on another page of the site today
    if (stu) return enter(stu, false);
  }

  // ---- the access screen ----
  async function access(note, bad, mode, pre) {
    await sets; mode = SET.parentOn && mode === "parent" ? "parent" : "student";
    const P = mode === "parent";
    split(P ? "parent" : "student", `<div class="access">${SET.parentOn ? `<div class="who-pick" role="tablist" aria-label="Who is signing in"><button type="button" role="tab" aria-selected="${!P}" data-mode="student">Student</button><button type="button" role="tab" aria-selected="${P}" data-mode="parent">Parent</button></div>` : ""}
      <h1>${P ? "Parents and carers" : "Sign in"}</h1><p class="sp-sub">${P ? "Choose your child's class and name, then type the parent code their teacher gave you." : "Choose your class and your name, then type your book code."}</p>
      <div class="note${bad ? " bad" : ""}" data-note role="status">${E(note || "")}</div>
      <div class="signin">${selBox("hC", "Class", "<option>Loading the classes…</option>")}${selBox("hN", P ? "Your child's name" : "Name", `<option value="">Choose the class first</option>`)}${pwBox("hK", P ? "Parent code" : "Book code", `autocomplete="off" placeholder="${P ? "The parent code from their teacher" : "Your book code"}"`)}
        <button type="button" class="go" data-go>${P ? "See their work" : "Sign in"}</button>${P ? `<p class="sp-small">No parent code? Ask your child's maths teacher.</p>` : `<button type="button" class="link sp-forgot" data-forgot>Forgot your book code?</button>`}
        <div class="err" data-err role="alert"></div></div>
      <div class="sp-staff">Teacher or staff? <button type="button" class="link" data-teach>Sign in here</button></div></div>`);
    app.querySelectorAll("[data-mode]").forEach((b) => (b.onclick = () => access("", false, b.dataset.mode)));
    const c = app.querySelector("#hC"), n = app.querySelector("#hN"), k = app.querySelector("#hK"), err = app.querySelector("[data-err]"), acc = app.querySelector(".access");
    acc.addEventListener("input", () => (acc.dataset.touched = "1")); acc.addEventListener("click", () => (acc.dataset.touched = "1"));
    app.querySelector("[data-teach]").onclick = () => STAFF.open();
    await lists;
    if (!app.contains(c)) return;
    if (!CL) { c.innerHTML = `<option>Couldn't load the classes</option>`; err.innerHTML = `Couldn't reach the class list. Check you're online. <button type="button" class="link" data-retry>Try again</button>`; err.querySelector("[data-retry]").onclick = () => relaunch(); return; }
    const cs = Object.keys(CL).sort();
    if (!cs.length) { c.innerHTML = `<option>No classes yet</option>`; err.textContent = "The classes haven't been set up yet."; return; }
    c.disabled = false; c.innerHTML = `<option value="">Choose the class</option>` + cs.map((x) => `<option>${E(x)}</option>`).join("");
    c.onchange = () => { const l = CL[c.value] || []; n.innerHTML = `<option value="">${c.value ? "Choose the name" : "Choose the class first"}</option>` + l.map((x) => `<option>${E(x)}</option>`).join(""); n.disabled = !c.value; };
    const was = P ? null : lsGet("jw-me", null); // the last student who signed in on this Chromebook: their class and name are ready
    if (was && CL[was.cls] && CL[was.cls].includes(was.name) && !acc.dataset.touched) { c.value = was.cls; c.onchange(); n.value = was.name; k.focus();
      const nt = app.querySelector("[data-note]"); nt.innerHTML = `Welcome back, ${E(first(was.name))}. Type your book code. <button type="button" class="link" data-notme>Not you?</button>`;
      nt.querySelector("[data-notme]").onclick = () => { lsSet("jw-me", null); c.value = ""; c.onchange(); nt.textContent = ""; c.focus(); }; }
    const go = async () => {
      if (!c.value) return c.focus(); if (!n.value) return n.focus(); if (!k.value.trim()) return k.focus();
      fldErr(k, ""); err.textContent = ""; const done = loading(P ? ["Loading…", "Opening their book…", "Ready to succeed?", "Nearly there…"] : undefined);
      const s = P ? { cls: c.value, name: n.value, pcode: k.value.trim(), parent: true } : { cls: c.value, name: n.value, code: k.value.trim() };
      try { const j = await get(Object.assign({ t: "mine", ev: "in" }, s)); if (!j.ok) { done(); err.textContent = ""; fldErr(k, P ? "That parent code isn't right for that name. Check it carefully, or ask your child's maths teacher." : "That book code isn't right. Check it carefully, or press Forgot your book code."); k.select(); k.focus(); return; } D = j; }
      catch (e) { done(); err.textContent = oldScript(e) ? "Your teacher needs to update the live class script before you can sign in here." : "Couldn't check the code. Try again in a moment."; return; }
      setTimeout(done, 300);
      if (P) { me = s; return home(); }
      me = s; hsWrite("s", Object.assign({ at: Date.now() }, s)); lsSet("jw-me", { cls: s.cls, name: s.name }); SIGNIN.set(s); home(); // other pages of the site learn it too, where the school allows it
    };
    const fg = app.querySelector("[data-forgot]"); if (fg) fg.onclick = () => { if (!c.value || !n.value) { err.textContent = "Choose your class and your name first, then press Forgot your book code?"; return; }
      forgotView({ cls: c.value, name: n.value }, "ask"); };
    k.addEventListener("input", () => fldErr(k, ""));
    if (pre && CL[pre.cls] && CL[pre.cls].includes(pre.name)) { c.value = pre.cls; c.onchange(); n.value = pre.name; if (pre.code) { k.value = pre.code; go(); } else k.focus(); }
    app.querySelector("[data-go]").onclick = go; k.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
  }

  // ---- signed in: their lessons, book questions, notes and work ----
  async function enter(s) {
    waitBar("Opening your lessons…", "lessons");
    try { const j = await get({ t: "mine", ev: "back", cls: s.cls, name: s.name, code: s.code }); if (!j.ok) { await SIGNIN.out(); return access("Your teacher has given you a new book code. Sign in again with it.", true); } D = j; SET = j.settings || SET; }
    catch (e) { return access(oldScript(e) ? "Your teacher needs to update the live class script." : "Couldn't open your lessons. Check you're online, then sign in.", true); }
    me = s; hsWrite("s", Object.assign({ at: s.at || Date.now() }, s)); home();
  }
  // a relearn finished in the open lesson: off To redo and Feedback straight away, even before the server's copy catches up
  const RLDONE = [];
  function patchRedo() { if (!D || !Array.isArray(D.redo)) return; RLDONE.forEach((x) => D.redo.forEach((r) => { if (r.status !== "open" || String(r.lesson).toUpperCase() !== x.lesson) return;
    const left = (r.parts || []).filter((p) => p !== "q:" + x.k && !x.drop.includes(p)); if (left.length !== (r.parts || []).length) { r.parts = left; if (!left.length) { r.status = "done"; r.done = Date.now(); } } })); }
  window.addEventListener("message", (e) => { const f = document.querySelector(".lesson-ov iframe"), m = e.data || {}; if (!f || e.source !== f.contentWindow || typeof m !== "object") return;
    if (m.jw === "relearned" && m.lesson && m.k) { RLDONE.push({ lesson: String(m.lesson).toUpperCase(), k: String(m.k), drop: Array.isArray(m.drop) ? m.drop.map(String) : [] }); patchRedo(); }
    if (m.jw === "close" && openNow) openNow(); });
  async function reload(then) { try { const j = await get(Object.assign({ t: "mine" }, me.parent ? { cls: me.cls, name: me.name, pcode: me.pcode } : { cls: me.cls, name: me.name, code: me.code })); if (j.ok) { D = j; patchRedo(); } } catch (e) { /* keep what's shown */ } (typeof then === "function" ? then : home)(); }
  const classYear = (c) => (String(c || "").match(/^(\d{1,2})/) || [])[1] || "";
  function visibleLessons() {
    const cls = String(me.cls || "").toUpperCase(), yr = classYear(cls);
    const forMe = (list) => { // "Only for classes": class names can have spaces (8T/IB MA1), so they're separated by commas
      const L2 = String(list).toUpperCase(); if (L2.split(/[,;]+/).map((c) => c.trim()).includes(cls)) return true;
      const words = L2.split(/[,;\s]+/).filter(Boolean); return cls.split(/\s+/).every((w) => words.includes(w)); }; // also lists saved by older scripts, which split at spaces
    const cat = (id) => CAT.find((c) => pid(c.id) === pid(id)); // titles and units come from the lessons themselves, in the order saved in the Lessons tab
    return (D.links || []).filter((x) => !x.hide && (x.url || inside(x.id)) && (x.classes ? forMe(x.classes) : !x.year || !yr || String(x.year) === yr))
      .map((x) => { const c = cat(x.id); return c ? Object.assign({}, x, { title: c.title || x.title, unit: c.unit || x.unit }) : x; });
  }
  function status(id) {
    const mine = D.rows.filter((r) => r[5] === id), done = mine.filter((r) => !/^In progress/.test(r[8])), going = mine.filter((r) => /^In progress/.test(r[8]));
    if (done.length) return ["done", `Handed in ${day(Math.max(...done.map((r) => r[0])))}`];
    if (going.length) return ["going", "In progress"];
    return ["new", "Not started"];
  }
  // the book question for a lesson: when it opens, and where they are with it
  function bqState(x) {
    return null; // book questions were retired (15 Dec 2026): no new ones open; what was marked stays on the Feedback page
    const bank = (window.BQBANK || {})[x.id], mode = x.bq || "auto"; if (!bank || mode === "off") return null;
    const tries = D.bq.filter((b) => b.lesson === x.id).sort((a, b) => a.attempt - b.attempt), last = tries[tries.length - 1];
    if (last && last.status === "correct") return { k: "ok", label: "✓ Book question done", tries };
    if (last && last.status === "waiting") return { k: "wait", label: "Waiting for your teacher to mark it", tries };
    if (last && last.status === "try again") return { k: "again", label: "Try again: a new question", tries, open: true };
    if (mode === "now") return { k: "open", label: "Answer the book question", tries, open: true };
    const at = D.rows.filter((r) => r[5] === x.id).map((r) => r[0]); if (!at.length) return { k: "later", label: "Opens after the lesson", tries };
    const d = new Date(Math.min(...at)); d.setHours(0, 0, 0, 0); const opens = d.getTime() + (SET.bqDays || 0) * 86400000;
    return Date.now() >= opens ? { k: "open", label: "Answer the book question", tries, open: true } : { k: "later", label: `Book question opens ${day(opens)}`, tries };
  }
  // what home and the lessons list both need
  function homeData() {
    const P = !!me.parent, L = visibleLessons(), CLx = D.classLessons || {};
    // the latest lesson: the one their class did most recently (or, before any, the first one they haven't finished)
    const byClass = L.filter((x) => CLx[x.id]).sort((a, b) => CLx[b.id].at - CLx[a.id].at), latest = byClass[0] || L.find((x) => status(x.id)[0] !== "done") || null;
    const missed = P ? [] : byClass.filter((x) => x !== latest && status(x.id)[0] === "new"); // lessons their class has done that they haven't
    const units = []; L.forEach((x) => { let u = units.find((v) => v.name === (x.unit || "Lessons")); if (!u) units.push((u = { name: x.unit || "Lessons", ls: [], last: 0 })); u.ls.push(x); u.last = Math.max(u.last, CLx[x.id] ? CLx[x.id].at : 0); });
    unitSort(units); // Unit 1, Unit 2, … in order; lessons stay in the order saved in the Lessons tab
    units.cur = latest ? (units.find((u) => u.ls.includes(latest)) || {}).name || "" : ""; // the unit they're on: opened first in the lists
    const openBtn = (x, k) => { if (P) return ""; const label = k === "done" ? "Look again" : k === "going" ? "Carry on" : "Open"; return inside(x.id) ? `<button type="button" class="opn" data-open="${E(x.id)}">${label}</button>` : `<a class="opn" href="${E(x.url)}" target="_blank" rel="noopener">${label}</a>`; };
    const bqRow = (x) => { const b = bqState(x); if (!b || (b.k === "later" && !b.tries.length && !/\d/.test(b.label))) return ""; return `<button type="button" class="bq ${b.k}" data-bq="${E(x.id)}"${!b.open && !b.tries.length ? " disabled" : ""}>✎ ${E(P && b.open ? (b.tries.length ? "Book question: not right yet" : "Book question: not answered yet") : b.label)}</button>`; };
    return { P, L, CLx, latest, missed, units, openBtn, bqRow };
  }

  // ---- the work their teacher has set: what this student must do at their level ----
  const CAT_RULES = (() => { const base = [[/^dn\d+$/, 0], [/^kwmatch$/, 0], [/^cc\d+$/, 0], [/^exA\d+$/, 0]], G = /^a\d+-green-/, Y = /^a\d+-yellow-/, R = /^a(\d+)-red-/, B = /^tp-bronze-/, S = /^tp-silver-/, Au = /^tp-gold-/;
    return [base, base.concat([[G, 0], [B, 0]]), base.concat([[G, 0], [Y, 0], [R, 1], [B, 0], [S, 0], [Au, 1]]), base.concat([[Y, 0], [R, 0], [S, 0], [Au, 0]])]; })(); // 0 no category, 1 Bronze, 2 Silver, 3 Gold: [question keys, 0 all of them / 1 at least one]
  const catReq = (req, lv) => { const out = []; (CAT_RULES[lv] || CAT_RULES[0]).forEach(([re, one]) => { const g = req.filter((x) => re.test(x[0])); if (!g.length) return; if (!one) { out.push(...g); return; } const by = {}; g.forEach((x) => { const m = re.exec(x[0]); (by[(m && m[1]) || ""] = by[(m && m[1]) || ""] || []).push(x); }); Object.values(by).forEach((p) => { const d = p.filter((x) => x[1]); out.push(...(d.length ? d : p.slice(0, 1))); }); }); return out; }; // "at least one" is per L.O. for activities, per lesson for practice
  const grpOf = (k) => { if (k === "kwmatch") return "key words"; if (/^dn\d/.test(k)) return "Do Now"; let m = k.match(/^cc(\d+)/); if (m) return `concept check ${+m[1] + 1}`;
    m = k.match(/^a(\d+)-(\w+)-/); if (m) return `L.O.${+m[1] + 1} ${m[2]}`; m = k.match(/^tp-(\w+)-/); if (m) return `${m[1]} practice`; return /^exA/.test(k) ? "exit ticket" : k; };
  const TARGET = ["the Do Now, key words, concept checks and exit ticket", "Bronze (every green question and all the bronze practice)", "Silver (every green and yellow question, at least one red in each L.O., all the bronze and silver practice and at least one gold)", "Gold (every yellow and red question, and all the silver and gold practice)"];
  const dueWhen = (ms) => { const d = new Date(+ms), h = d.getHours(), m = d.getMinutes(); return `${d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}, ${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}`; };
  // how far a student is through one lesson: the questions it asks of them at level lv, from their latest saved record of it
  function progOf(id, lv, thr) {
    id = String(id).toUpperCase(); const rows = D.rows.filter((r) => String(r[5]).toUpperCase() === id).sort((a, b) => b[0] - a[0]);
    let st = null; for (const r of rows) { try { const j = JSON.parse((D.stats || {})[r[7]] || "null"); if (j && j.req) { st = j; break; } } catch (e) { /* a damaged record */ } }
    const handed = rows.some((r) => !/^In progress/.test(r[8])), req = st ? catReq(st.req, lv) : [];
    const done = req.filter((q) => q[1]).length, right = req.filter((q) => q[1] && q[2] === 1).length, wrong = req.filter((q) => q[1] && q[2] === 0).length;
    const miss = []; req.forEach((q) => { if (!q[1]) { const g = grpOf(q[0]); if (!miss.includes(g)) miss.push(g); } });
    const pct = right + wrong ? Math.round((100 * right) / (right + wrong)) : null;
    const k = req.length ? (!done ? "new" : done < req.length ? "going" : pct !== null && pct < thr ? "check" : "done") : handed ? "done" : rows.length ? "going" : "new";
    return { req: req.length, done, miss, pct, k, handed, rows: rows.length, frac: k === "done" ? 1 : req.length ? done / req.length : 0 };
  }
  function setWork(L) {
    const due = D.due; if (!due || !due.sets || !due.sets.length) return null;
    const lv = due.level === null || due.level === undefined ? 1 : +due.level, now = Date.now();
    const all = due.sets.map((s) => {
      const id = String(s.lesson).toUpperCase(), g = progOf(id, lv, due.thr);
      const x = L.find((l) => String(l.id).toUpperCase() === id) || (D.links || []).find((l) => String(l.id).toUpperCase() === id) || null;
      return Object.assign({ s, id, x, title: (x && x.title) || s.title || "", late: !!(s.due && s.due < now && g.k !== "done") }, g);
    });
    // this week: anything still to do, and anything due from now on
    const week = all.filter((i) => i.k !== "done" || (i.s.due && i.s.due >= now)).sort((a, b) => (a.k === "done") - (b.k === "done") || (b.late - a.late) || ((a.s.due || 9e15) - (b.s.due || 9e15)));
    const pct = week.length ? Math.round((100 * week.reduce((t, i) => t + i.frac, 0)) / week.length) : 100;
    const next = week.find((i) => i.k !== "done") || null, dues = week.map((i) => i.s.due).filter((d) => d && d >= now).sort((a, b) => a - b);
    return { lv, thr: due.thr, week, pct, next, nextDue: (next && next.s.due) || dues[0] || null };
  }
  const CHIP = { new: "Not started", going: "In progress", check: "Check your answers", done: "Complete" };
  function dueHTML(W, P) {
    const i = W.next; if (!i) return "";
    const others = W.week.filter((o) => o !== i), lab = i.title ? `${E(i.id)} · ${E(i.title)}` : E(i.id);
    const left = i.req ? (i.k === "check" ? `All ${i.req} done, but only ${i.pct}% right. Check the ones you got wrong.` : `${i.done} of ${i.req} done${i.miss.length ? ` · still to do: ${E(i.miss.join(", "))}` : ""}`) : i.k === "going" ? "Started" : "Not started yet";
    const can = !P && i.x && (inside(i.x.id) || i.x.url);
    return `<section class="duecard${i.late ? " late" : ""}"><div class="dc-top">${i.s.due ? `<span class="dc-chip">${i.late ? "Overdue: was due" : "Due"} ${E(dueWhen(i.s.due))}</span>` : `<span class="dc-chip">Set by your teacher</span>`}<span class="dc-tgt">${P ? "Their" : "Your"} target: ${E(TARGET[W.lv] || TARGET[1])}</span></div>
      <h2>${lab}</h2><div class="dc-bar" role="progressbar" aria-label="How much is done" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(i.frac * 100)}"><i style="width:${Math.round(i.frac * 100)}%"></i></div>
      <div class="dc-row"><p>${left}</p>${can ? (inside(i.x.id) ? `<button type="button" class="dc-go" data-open="${E(i.x.id)}">${i.k === "new" ? "Start" : "Carry on"}</button>` : `<a class="dc-go" href="${E(i.x.url)}" target="_blank" rel="noopener">${i.k === "new" ? "Start" : "Carry on"}</a>`) : ""}</div>
      ${others.length ? `<div class="dc-also"><span>Also set this week:</span>${others.map((o) => `<span class="dc-item">${o.x && !P && inside(o.x.id) && o.k !== "done" ? `<button type="button" class="link" data-open="${E(o.x.id)}">${E(o.id)}${o.title ? " " + E(o.title) : ""}</button>` : `${E(o.id)}${o.title ? " " + E(o.title) : ""}`} <i class="${o.late ? "late" : o.k}">${o.late ? "Overdue" : CHIP[o.k]}</i></span>`).join("")}</div>` : ""}</section>`;
  }
  function ringHTML(W, P) {
    if (!W) return "";
    const pc = W.pct, msg = !W.week.length ? "Nothing set this week" : pc >= 100 ? `All of this week's work done` : `of this week's work done`;
    return `<div class="ring" role="img" aria-label="${pc}% of this week's work done"><div class="rg" style="--p:${pc}"><b>${pc}%</b></div><div><b>${pc >= 100 || !W.week.length ? (pc >= 100 ? "✓ " : "") + msg : `${pc}% ${msg}`}</b>${W.nextDue ? `<small>Due ${E(dueWhen(W.nextDue))}</small>` : ""}</div></div>`;
  }
  // when nothing is set: their latest lesson, ready to carry on
  function latestCard(latest, P) {
    if (!latest || P) return "";
    const lv = D.due && D.due.level !== null && D.due.level !== undefined ? +D.due.level : 1, g = progOf(latest.id, lv, (D.due && D.due.thr) || 0), pc = Math.round(g.frac * 100);
    const k = g.handed && g.k !== "check" ? "done" : g.k === "new" && g.rows ? "going" : g.k, label = k === "done" ? "Look again" : k === "new" ? "Open" : "Carry on";
    const note = k === "done" ? (g.req && g.done < g.req ? `Handed in · ${g.done} of ${g.req} done` : "Handed in. Well done!") : k === "check" ? `All ${g.req} done, but only ${g.pct}% right. Check the ones you got wrong.`
      : g.req ? `${g.done} of ${g.req} done${g.miss.length ? ` · still to do: ${E(g.miss.join(", "))}` : ""}` : k === "going" ? "You've started this one." : "You haven't started this one yet.";
    const btn = inside(latest.id) ? `<button type="button" class="dc-go" data-open="${E(latest.id)}">${label}</button>` : latest.url ? `<a class="dc-go" href="${E(latest.url)}" target="_blank" rel="noopener">${label}</a>` : "";
    return `<section class="duecard soft"><div class="dc-top"><span class="dc-chip">${(D.classLessons || {})[latest.id] ? "Your class's latest lesson" : "Up next"}</span></div><h2>${E(latest.id)} · ${E(latest.title || "")}</h2>
      <div class="dc-bar" role="progressbar" aria-label="How much of this lesson is done" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}"><i style="width:${pc}%"></i></div>
      <div class="dc-row"><p>${note}</p>${btn}</div></section>`;
  }


  function home(notShared) {
    NAV = "home"; if (me && !me.parent && !RUN) { try { leftovers(); } catch (e) { /* the page still works */ } } // a test left running (closed or refreshed) is stopped before the page lists it
    const H = homeData(), { P, L, CLx, latest, missed, units, bqRow, openBtn } = H;
    const notes = (D.notes || []).slice().sort((a, b) => b.at - a.at), fresh = notes.filter((n) => !n.seen).length, todo = notes.filter((n) => n.ask && !n.reply).length;
    let W = null; try { W = setWork(L); } catch (e) { if (window.JWREPORT) window.JWREPORT("Set work: " + e.message, ""); }
    const hero = W && W.next ? dueHTML(W, P) : latestCard(latest, P), heroIds = W && W.next ? W.week.map((i) => i.id) : latest ? [String(latest.id).toUpperCase()] : [];
    const more = P ? "" : (() => { try { return nextHTML(L, latest && !heroIds.includes(String(latest.id).toUpperCase()) ? latest : null, missed.filter((x) => !heroIds.includes(String(x.id).toUpperCase())), true); } catch (e) { if (window.JWREPORT) window.JWREPORT("Also to do: " + e.message, ""); return ""; } })();
    page(`<section class="hello2"><div><h1>${P ? `${E(first(me.name))}'s work` : `Hi ${E(first(me.name))}`}</h1><p>${P ? "You can read everything here, but not change it." : notShared ? "You're signed in on this page. Lessons may ask you to sign in again." : "You're signed in until the end of today. Any lesson you open, from here or from the menu, is ready for you."}</p></div>${ringHTML(W, P)}</section>
      ${hero}
      ${more}
      ${P ? `${P && latest ? (() => { const [k, t] = status(latest.id), c = CLx[latest.id]; return `<section class="latest"><span class="eyebrow">${c ? "Latest lesson" : "Up next"}</span><div class="lt"><div><h2>${E(latest.title || latest.id)}</h2><p>${E(latest.id)}${latest.unit ? ` · ${E(latest.unit)}` : ""}${c ? ` · your class did this on ${day(c.at)}` : ""}</p>${bqRow(latest)}</div><div class="lr"><span class="st ${k}">${E(t)}</span>${openBtn(latest, k)}</div></div></section>`; })() : ""}
      ${P && missed.length ? `<section class="missed"><h2>${missed.length === 1 ? "A lesson you missed" : `${missed.length} lessons you missed`}</h2><p>Your class has done ${missed.length === 1 ? "this lesson" : "these lessons"}. Catch up so your book is complete.</p><ol class="lessons">${missed.map((x) => `<li class="new"><span class="num">${E(String(x.id).replace(/^.*?L/i, ""))}</span><span class="tt"><b>${E(x.title || x.id)}</b><small>${E(x.id)} · your class did it on ${day(CLx[x.id].at)}</small></span><span class="st bad">Not started</span>${openBtn(x, "new")}</li>`).join("")}</ol></section>` : ""}` : ""}
      <div class="cols"><div class="colL">${(() => { try { return redoHTML(L, P); } catch (e) { return ""; } })()}
      ${notes.length ? `<section class="notes"><h2>${P ? "Notes from the teacher" : "From your teacher"}${fresh && !P ? ` <span class="new">${fresh} new</span>` : ""}${todo && !P ? ` <span class="ask">${todo} to answer</span>` : ""}</h2>${notes.map((n) => `<article class="note-card${!n.seen && !P ? " unseen" : ""}" data-note="${E(n.id)}"><div class="nh"><span>${when(n.at)}${n.lesson ? ` · ${E(n.lesson)}` : ""}${n.all ? " · to the whole class" : ""}</span>${n.ask ? `<b class="tag">Needs an answer</b>` : ""}</div><p class="nt">${E(n.text)}</p>
        ${n.reply ? `<div class="reply"><b>${P ? "Their answer" : "Your answer"}</b> <span>${when(n.replyAt)}</span><p>${E(n.reply)}</p>${P ? "" : `<button type="button" class="link" data-edit>Change my answer</button>`}</div>` : ""}
        ${n.ask && !P ? `<div class="answer"${n.reply ? " hidden" : ""}><label class="sr" for="r-${E(n.id)}">Your answer</label><textarea id="r-${E(n.id)}" rows="3" placeholder="Type your answer to your teacher">${E(n.reply)}</textarea><button type="button" class="go small" data-send>Send my answer</button><span class="err" data-nerr></span></div>` : ""}</article>`).join("")}</section>` : ""}</div>
      <div class="colR">${(() => { try { return chartHTML(units); } catch (e) { if (window.JWREPORT) window.JWREPORT("Progress chart: " + e.message, ""); return ""; } })()}</div></div>
      ${L.length ? "" : `<section class="card msg">${P ? "There are no lessons listed yet." : "Your teacher hasn't put any lessons here yet. Open your lesson from the menu: you're already signed in."}</section>`}`, me);
    try { bindNext(L); } catch (e) { /* the rest of the page still works */ }
    try { bindChart(units); } catch (e) { /* the rest of the page still works */ }
    try { bindRedo(L, P); } catch (e) { /* the rest of the page still works */ }
    if (!P) { testFlush(); sendVoids(); }
    app.querySelectorAll(".duecard [data-open]").forEach((b) => (b.onclick = () => openLesson(L.find((x) => x.id === b.dataset.open) || (D.links || []).find((x) => x.id === b.dataset.open), "student")));
    app.querySelectorAll(".latest [data-bq]").forEach((b) => (b.onclick = () => bookQuestion(L.find((x) => x.id === b.dataset.bq))));
    app.querySelectorAll(".latest [data-open], .missed [data-open]").forEach((b) => (b.onclick = () => openLesson(L.find((x) => x.id === b.dataset.open), "student")));
    app.querySelectorAll(".note-card").forEach((card) => {
      const id = card.dataset.note, send = card.querySelector("[data-send]"), ed = card.querySelector("[data-edit]");
      if (ed) ed.onclick = () => { card.querySelector(".answer").hidden = false; ed.hidden = true; card.querySelector("textarea").focus(); };
      if (send) send.onclick = async () => { const t = card.querySelector("textarea").value.trim(), er = card.querySelector("[data-nerr]"); if (!t) return card.querySelector("textarea").focus();
        send.disabled = true; er.textContent = "Sending…"; try { const j = await post({ t: "notereply", id, cls: me.cls, name: me.name, code: me.code, text: t }); if (!j.ok) throw new Error(j.error); reload(); } catch (e) { send.disabled = false; er.textContent = "Couldn't send it. Try again."; } };
    });
  }
  // every lesson: search, filter by unit and by how far they've got
  function lessonsView() {
    NAV = "all";
    const { P, L, CLx, latest, units, openBtn, bqRow } = homeData();
    page(`<section class="hello2"><div><h1>All ${P ? "their" : "your"} lessons</h1><p>${P ? "Every lesson for their class, unit by unit." : "Every lesson for your class, unit by unit. Search, or show only the ones you haven't finished."}</p></div></section>
      ${L.length ? `<section class="all"><div class="allh"><span></span><div class="lfil"><input type="search" data-q placeholder="Search lessons" aria-label="Search lessons">${units.length > 1 ? `<select data-u aria-label="Unit"><option value="">All units</option>${units.map((u) => `<option>${E(u.name)}</option>`).join("")}</select>` : ""}<div class="seg">${[["", "All"], ["new", "Not started"], ["going", "In progress"], ["done", "Handed in"]].map(([k, l]) => `<button type="button" data-k="${k}" aria-pressed="${k === ""}">${l}</button>`).join("")}</div></div></div><div data-list></div></section>`
        : `<section class="card msg">${P ? "There are no lessons listed yet." : "Your teacher hasn't put any lessons here yet. Open your lesson from the menu: you're already signed in."}</section>`}`, me);
    const list = app.querySelector("[data-list]"), F = { q: "", u: "", k: "" };
    const drawList = () => { if (!list) return; const q = F.q.toLowerCase(); let n = 0;
      list.innerHTML = units.filter((u) => !F.u || u.name === F.u).map((u, ui) => { const ls = u.ls.filter((x) => (!F.k || status(x.id)[0] === F.k) && (!q || `${x.id} ${x.title} ${x.unit}`.toLowerCase().includes(q))); n += ls.length; if (!ls.length) return "";
        return `<details class="unit"${(units.cur ? u.name === units.cur : ui === 0) || q || F.u || F.k ? " open" : ""}><summary><h3>${E(u.name)}</h3><span class="muted">${ls.length} lesson${ls.length === 1 ? "" : "s"}</span></summary><ol class="lessons">${ls.map((x) => { const [k, t] = status(x.id); return `<li class="${k}${x === latest ? " next" : ""}"><span class="num">${u.ls.indexOf(x) + 1}</span><span class="tt"><b>${E(x.title || x.id)}</b><small>${E(x.id)}${CLx[x.id] ? ` · class lesson ${day(CLx[x.id].at)}` : ""}</small>${bqRow(x)}</span><span class="st ${k}">${E(t)}</span>${openBtn(x, k) || "<span></span>"}</li>`; }).join("")}</ol></details>`; }).join("") || `<p class="empty">No lessons match.</p>`;
      list.querySelectorAll("[data-bq]").forEach((b) => (b.onclick = () => bookQuestion(L.find((x) => x.id === b.dataset.bq))));
      list.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => openLesson(L.find((x) => x.id === b.dataset.open), "student")));
      list.querySelectorAll("[data-rlopen]").forEach((b) => (b.onclick = () => { const [id, k] = b.dataset.rlopen.split("|"), x = L.find((l) => l.id === id); if (x) openLesson(Object.assign({}, x, { relearn: k }), "student"); })); };
    if (list) { app.querySelector("[data-q]").oninput = (e) => { F.q = e.target.value.trim(); drawList(); }; const us = app.querySelector("[data-u]"); if (us) us.onchange = () => { F.u = us.value; drawList(); };
      app.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { F.k = b.dataset.k; app.querySelectorAll("[data-k]").forEach((z) => z.setAttribute("aria-pressed", z === b)); drawList(); })); drawList(); }
  }
  function redoView() {
    NAV = "redo";
    const L = visibleLessons(), P = !!me.parent;
    page(`<section class="hello2"><div><h1>To redo</h1><p>${P ? "Work their teacher has asked them to finish or redo." : "Work your teacher has asked you to finish or redo."}</p></div></section>${redoHTML(L, P)}`, me);
    try { bindRedo(L, P); } catch (e) { /* the rest of the page still works */ }
  }

  // ---- lessons the teacher has asked them to redo (all of it, or some parts) ----
  const PARTNAME = (p, lab) => /^q:/.test(p) ? ((lab && lab[p]) || p.slice(2)) : p === "all" ? "The whole lesson" : p === "donow" ? "Do Now" : p === "practice" ? "Practice" : p === "exit" ? "Exit ticket" : p === "ext" ? "Extension" : /^p\d+$/.test(p) ? `L.O.${p.slice(1)}` : p;
  let REDOF = "open"; // the To redo section shows what's still to do, or what they've redone and handed in
  function redoHTML(L, P) {
    const R = (D.redo || []).slice().sort((a, b) => (b.done || b.at) - (a.done || a.at)), open = R.filter((r) => r.status === "open"), done = R.filter((r) => r.status === "done"), show = REDOF === "done" ? done : open;
    const row = (r) => { const x = L.find((l) => l.id === r.lesson), can = !P && r.status === "open" && x && inside(x.id);
      return `<li class="${r.status}"><div><b>${E(r.lesson)} ${E((x && x.title) || r.title || "")}</b><span class="parts">${r.parts.map((p) => `<span>${E(PARTNAME(p, r.labels))}</span>`).join("")}</span>${r.note ? `<p>“${E(r.note)}”</p>` : ""}<small>${r.status === "open" ? `Asked ${day(r.at)}` : `Asked ${day(r.at)} · ✓ ${r.parts.length ? "redone and handed in" : "done"} ${day(r.done)}`}</small></div>
        <div class="rb">${can && /^Please (finish|do this lesson)/.test(r.note || "") ? `<button type="button" class="opn" data-open="${E(x.id)}">Finish it</button>` : can && r.parts.length ? `<button type="button" class="opn" data-rlopen="${E(x.id)}|${E(r.parts.map((p) => /^q:/.test(p) ? p.slice(2) : "@" + p).join(","))}" title="Pick each part and relearn it, right here">Start</button>` : ""}${can && r.parts.length ? `` : r.status === "open" && x && x.url && !P ? `<a class="opn" href="${E(x.url)}" target="_blank" rel="noopener">Redo it</a>` : ""}${r.status === "done" ? `<button type="button" class="opn alt" data-inbook="${E(r.lesson)}">See it in ${P ? "their" : "my"} book</button>` : ""}</div></li>`; };
    return `<section class="redo${open.length ? " has" : ""}" data-redosec><div class="rh"><h2>To redo${open.length ? ` <span class="ask">${open.length}</span>` : ""}</h2><div class="seg" role="group" aria-label="Show"><button type="button" data-rf="open" aria-pressed="${REDOF === "open"}">To do (${open.length})</button><button type="button" data-rf="done" aria-pressed="${REDOF === "done"}">Redone (${done.length})</button></div></div>
      ${show.length ? `<p class="muted">${REDOF === "done" ? (P ? "Work they redid and handed in again. Their book keeps every hand-in." : "Work you redid and handed in again. Your book keeps every hand-in, newest first.") : P ? "Their teacher has asked them to finish or redo these." : "Your teacher has asked you to redo these. Press Start, then pick each part to relearn it, right here. What you handed in before stays in your book."}</p><ol>${show.map(row).join("")}</ol>`
        : `<p class="none">${REDOF === "done" ? "Nothing redone yet." : P ? "Nothing to redo." : "Nothing to redo. Well done!"}</p>`}</section>`;
  }
  function bindRedo(L, P) {
    const sec = app.querySelector("[data-redosec]"); if (!sec) return;
    sec.querySelectorAll("[data-rf]").forEach((b) => (b.onclick = () => { REDOF = b.dataset.rf; const n = document.createElement("div"); n.innerHTML = redoHTML(L, P); sec.replaceWith(n.firstElementChild); bindRedo(L, P); }));
    sec.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => openLesson(L.find((x) => x.id === b.dataset.open), "student")));
    sec.querySelectorAll("[data-rlopen]").forEach((b) => (b.onclick = () => { const [id, k] = b.dataset.rlopen.split("|"), x = L.find((l) => l.id === id); if (x) openLesson(Object.assign({}, x, { relearn: k }), "student"); }));
    sec.querySelectorAll("[data-inbook]").forEach((b) => (b.onclick = () => { const r = (D.rows || []).find((x) => x[5] === b.dataset.inbook); if (!r) return;
      const who = P ? { cls: me.cls, name: me.name, pcode: me.pcode } : { cls: me.cls, name: me.name, code: me.code }; BOOKS.book(Object.assign({ unit: r[1] }, who), null, b.dataset.inbook); }));
  }
  // ---- my progress: % of questions right in each lesson of a unit, first time or in the end ----
  function lessonPct(id, final) {
    const S = myStats()[id]; if (!S) return null; const s = S.s || {}; let n = 0, ok = 0;
    arr(s.los).forEach((o) => { n += Math.max(+o.qn || 0, +o.tried || 0); ok += (+o.first || 0) + (final ? +o.later || 0 : 0); });
    if (s.prac) { n += Math.max(+s.prac.qn || 0, +s.prac.tried || 0); ok += (+s.prac.first || 0) + (final ? +s.prac.later || 0 : 0); }
    arr(s.exit).forEach((e) => { n++; if (e.res === 1 || (final && e.res === 2)) ok++; });
    return n ? Math.min(100, Math.round((100 * ok) / n)) : null;
  }
  const CH = { u: "", final: false };
  function chartUnits(units) { // the units in the lesson list, plus any lesson in their book that isn't listed (by the unit in their book)
    const out = units.map((u) => ({ name: u.name, ls: u.ls.slice() })), seen = {}; out.forEach((u) => u.ls.forEach((x) => (seen[x.id] = 1)));
    (D.rows || []).slice().sort((a, b) => String(a[5]).localeCompare(String(b[5]), undefined, { numeric: true })).forEach((r) => { if (seen[r[5]]) return; seen[r[5]] = 1;
      const nm = `${String(r[1]).replace(/^U(\d+)$/i, "Unit $1")}${r[2] ? ": " + r[2] : ""}`; let u = out.find((v) => v.name === nm) || out.find((v) => v.ls.some((x) => String(x.id).split("-")[0] === String(r[5]).split("-")[0]));
      if (!u) out.push((u = { name: nm, ls: [] })); u.ls.push({ id: r[5], title: r[6] }); });
    return out.filter((u) => u.ls.length);
  }
  function chartHTML(units) {
    const cur0 = units.cur; units = chartUnits(units); if (!hasStats() || !units.length) return "";
    if (!CH.u || !units.some((u) => u.name === CH.u)) CH.u = cur0 && units.some((u) => u.name === cur0) ? cur0 : units[0].name; // the unit they're on
    return `<section class="progress"><div class="ph"><h2>${me.parent ? "Their progress" : "My progress"}</h2><div class="pf">${units.length > 1 ? `<select data-pu aria-label="Unit">${units.map((u) => `<option${u.name === CH.u ? " selected" : ""}>${E(u.name)}</option>`).join("")}</select>` : ""}<div class="seg" role="group" aria-label="Which answers"><button type="button" data-pm="first" aria-pressed="${!CH.final}">First try</button><button type="button" data-pm="final" aria-pressed="${CH.final}">Final answers</button></div></div></div>
      <p class="muted" data-pexp></p><div class="pchart" data-pchart></div></section>`;
  }
  function bindChart(units) {
    const box = app.querySelector("[data-pchart]"); if (!box) return; units = chartUnits(units);
    const draw = () => {
      const u = units.find((x) => x.name === CH.u) || units[0], ls = u.ls, W = Math.max(320, ls.length * 78 + 60), H = 270, top = 22, bot = 52, left = 44, ch = H - top - bot, bw = Math.min(46, (W - left - 10) / ls.length * 0.62);
      const vals = ls.map((x) => lessonPct(x.id, CH.final)), y = (v) => top + ch - (ch * v) / 100, col = (v) => (v >= 80 ? "#1F8A5B" : v >= 50 ? "#E0A12A" : "#D0563F");
      const grid = [0, 25, 50, 75, 100].map((v) => `<line x1="${left}" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}" stroke="${v ? "#E3E9EB" : "#9FB0B4"}"/><text x="${left - 8}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="#5B6E73">${v}%</text>`).join("");
      const bars = ls.map((x, i) => { const cx = left + ((W - left - 10) / ls.length) * (i + 0.5), v = vals[i], lab = `L${String(x.id).replace(/^.*?L/i, "")}`;
        const body = v === null ? `<text x="${cx}" y="${y(0) - 8}" text-anchor="middle" font-size="12" fill="#8A9A9E">not done</text>` : `<rect x="${cx - bw / 2}" y="${y(v)}" width="${bw}" height="${Math.max(2, y(0) - y(v))}" rx="5" fill="${col(v)}"><title>${E(x.title || x.id)}: ${v}%</title></rect><text x="${cx}" y="${y(v) - 6}" text-anchor="middle" font-size="14" font-weight="700" fill="#0B1F24">${v}%</text>`;
        return `${body}<text x="${cx}" y="${H - bot + 18}" text-anchor="middle" font-size="13" font-weight="700" fill="#0B1F24">${E(lab)}</text><text x="${cx}" y="${H - bot + 34}" text-anchor="middle" font-size="11" fill="#5B6E73">${E(String(x.title || "").slice(0, 12))}${String(x.title || "").length > 12 ? "…" : ""}</text>`; }).join("");
      box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px" role="img" aria-label="Questions right in each lesson of ${E(u.name)}, ${CH.final ? "final answers" : "first try"}">${grid}${bars}</svg>`;
      const done = vals.filter((v) => v !== null);
      app.querySelector("[data-pexp]").textContent = (CH.final ? "Final answers: the questions you got right in the end, including after another go." : "First try: the questions you got right the first time you answered.") + (done.length ? ` Average across ${done.length} lesson${done.length === 1 ? "" : "s"}: ${Math.round(done.reduce((a, b) => a + b, 0) / done.length)}%.` : "") + " Questions you didn't answer count as not right.";
    };
    const us = app.querySelector("[data-pu]"); if (us) us.onchange = () => { CH.u = us.value; draw(); };
    app.querySelectorAll("[data-pm]").forEach((b) => (b.onclick = () => { CH.final = b.dataset.pm === "final"; app.querySelectorAll("[data-pm]").forEach((z) => z.setAttribute("aria-pressed", z === b)); draw(); }));
    draw();
  }
  // ---- the book question: written by hand, with a final answer; the teacher marks it ----
  const hash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  function pickQ(lesson, tries) {
    const bank = window.BQBANK[lesson], used = new Set(tries.map((t) => t.qid)), left = bank.qs.filter((q) => !used.has(q.id)), exit = left.filter((q) => q.src === "exit");
    const pool = exit.length ? exit : left.length ? left : bank.qs; // the lesson's exit ticket questions first, then similar new ones
    return pool[hash(`${me.cls}|${me.name.toLowerCase()}|${lesson}|${tries.length}`) % pool.length];
  }
  function bookQuestion(x) {
    const b = bqState(x), P = !!me.parent, bank = window.BQBANK[x.id], ov = document.createElement("div"); ov.className = "bq-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Book question");
    const q = b.open && !P ? pickQ(x.id, b.tries) : null;
    ov.innerHTML = `<div class="bq-win"><div class="bq-head"><div><b>Book question</b><span>${E(x.id)} · ${E(x.title || bank.title)}</span></div><button type="button" class="ghost dark" data-x>✕ Close</button></div><div class="bq-body">
      ${b.tries.slice().reverse().map((t) => `<section class="bq-try ${t.status === "correct" ? "ok" : t.status === "waiting" ? "wait" : "no"}"><div class="bq-th"><b>Attempt ${t.attempt}</b><span>${when(t.at)}</span><span class="st ${t.status === "correct" ? "done" : t.status === "waiting" ? "going" : "bad"}">${t.status === "correct" ? "✓ Correct" : t.status === "waiting" ? "Waiting for marking" : "Not right yet"}</span></div><p class="bq-q">${E(t.q)}</p><p><b>Final answer:</b> ${E(t.ans)}</p>${t.fb ? `<div class="bq-fb"><b>Your teacher says</b><p>${E(t.fb)}</p></div>` : ""}<div class="bq-ink" data-ink="${E(t.id)}"><span class="ldg">Loading the working…</span></div></section>`).join("")}
      ${q ? `<section class="bq-now">${b.k === "again" && b.tries[b.tries.length - 1].fb ? `<div class="bq-fb"><b>Your teacher says about your last answer</b><p>${E(b.tries[b.tries.length - 1].fb)}</p></div>` : ""}<h2>${b.tries.length ? "Your new question" : "Your question"}</h2><p class="bq-q big">${E(q.q)}</p><p class="bq-how">Write your working by hand below, with the pen. Then type your final answer. Your teacher checks your working, not just the answer.</p><div data-pad></div>
        <div class="bq-final"><label for="bqA">Final answer</label><input id="bqA" type="text" autocomplete="off" inputmode="text"><button type="button" class="go" data-submit disabled>Hand it in</button></div><div class="err" data-berr role="alert"></div></section>` : b.k === "later" && !b.tries.length ? `<p class="msg">${E(b.label)}.</p>` : ""}
      </div></div>`;
    document.body.appendChild(ov); document.body.style.overflow = "hidden";
    const close = () => { if (pad) pad.destroy(); ov.remove(); document.body.style.overflow = ""; };
    ov.querySelector("[data-x]").onclick = close; ov.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    ov.querySelectorAll("[data-ink]").forEach(async (el) => { try { const j = await get(Object.assign({ t: "bqink", id: el.dataset.ink }, P ? { cls: me.cls, name: me.name, pcode: me.pcode } : { code: me.code })); if (!j.ok) throw new Error(); el.replaceChildren(PAD.canvas(j.data.ink, j.data.fb, 640)); } catch (e) { el.textContent = "Couldn't load the working."; } });
    let pad = null;
    if (q) {
      const sub = ov.querySelector("[data-submit]"), ans = ov.querySelector("#bqA"), er = ov.querySelector("[data-berr]");
      const ready = () => { sub.disabled = !(pad && pad.inked() > 25 && ans.value.trim()); };
      pad = PAD.mount(ov.querySelector("[data-pad]"), { onChange: ready }); ans.oninput = ready;
      sub.onclick = async () => {
        if (!pad || pad.inked() < 25) { er.textContent = "Write your working with the pen first."; return; }
        sub.disabled = true; er.textContent = "Handing it in…";
        try { const j = await post({ t: "bqsubmit", cls: me.cls, name: me.name, code: me.code, lesson: x.id, qid: q.id, q: q.q, model: q.a, n: q.n === null || q.n === undefined ? "" : q.n, ans: ans.value.trim(), ink: pad.get() });
          if (!j.ok) throw new Error(j.error); close(); reload(); }
        catch (e) { sub.disabled = false; er.textContent = e.message === "done" ? "You've already handed this one in." : "Couldn't hand it in. Check you're online and try again."; }
      };
      setTimeout(() => ov.querySelector(".bq-now").scrollIntoView({ block: "start" }), 50);
    }
  }
  // ================= the student's own tools: what to do next, fixing mistakes, feedback, key words, progress =================
  const myKey = () => `${me.cls}|${me.name}`;
  const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v === null ? d : v; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage not available */ } };
  // the notepad settings they used in that lesson (paper, lines or squares, spacing, pen, typing font): Fix my mistakes uses the same page, and so does the teacher marking it
  const npSetOf = (lesson) => { try { const rs = (D.rows || []).filter((r) => String(r[5]).toUpperCase() === String(lesson || "").toUpperCase()).sort((a, b) => b[0] - a[0]); for (const r of rs) { const s = PAD.fromStats((D.stats || {})[r[7]]); if (s) return s; } const o = JSON.parse(localStorage.getItem(String(lesson || "").toLowerCase() + "-student") || "null"); if (o && o.npSet) return PAD.fromStats({ np: Object.assign({ paper: "cream", style: "lined", gap: 40 }, o.npSet) }); } catch (e) { /* plain paper */ } return null; }; // older hand-ins: the settings saved on this Chromebook
  const answerFont = (inp, set) => { if (inp && set && set.font === "dys") inp.style.fontFamily = "'Atkinson Hyperlegible', Verdana, sans-serif"; };
  const hasStats = () => !!(D && D.stats); // the script sends each chapter's progress (from the 4 Dec update)
  // each lesson's most recent chapter and its progress record
  function myStats() {
    const out = {}; if (!hasStats()) return out;
    D.rows.slice().sort((a, b) => a[0] - b[0]).forEach((r) => { const s = D.stats[r[7]]; if (!s) return; try { out[r[5]] = { at: r[0], title: r[6], s: JSON.parse(s) }; } catch (e) { /* a damaged record: skip */ } });
    return out;
  }
  const qhash = (s) => String(hash(String(s)));
  const arr = (x) => (Array.isArray(x) ? x : []); // older records can have a count where a list is expected
  // the questions they got wrong, from their books, newest lessons first; ones they've since fixed are left out
  function mistakes() {
    const S = myStats(), fixed = lsGet("jw-fixed:" + myKey(), {}), out = [];
    Object.keys(S).sort((a, b) => lnum(b) - lnum(a)).forEach((lid) => { const s = S[lid].s, add = (x, where) => { if (!x || !x.q) return; const id = qhash(lid + "|" + x.q); if (fixed[id] || out.some((m) => m.id === id)) return; out.push({ id, lid, title: S[lid].title, where, q: x.q, a: x.a, gave: x.gave }); };
      arr(s.exit).forEach((e) => add(e && e.look, `Exit ticket · L.O.${e && e.lo}`));
      arr(s.los).forEach((o) => arr(o && o.look).forEach((x) => add(x, `L.O.${o.n}: ${o.head}`)));
      arr(s.dn).forEach((d) => add(d && d.look, `Do Now · ${(d && d.topic) || "recap"}`)); });
    return out;
  }
  // everything their teacher has said or marked, newest first
  const qName = (k) => { k = String(k || ""); let m = k.match(/^tp-(\w+)-(\d+)(~c(\d+))?/); if (m) return `Practice ${m[1]} Q${+m[2] + 1}${m[4] ? ` (similar question ${m[4]})` : ""}`; m = k.match(/^a(\d+)-(\w+)-(\d+)/); if (m) return `L.O.${+m[1] + 1} ${m[2]} activity Q${+m[3] + 1}`; m = k.match(/^exA(\d+)/); if (m) return `Exit ticket Q${+m[1] + 1}`; m = k.match(/^dn(\d+)/); if (m) return `Do Now Q${+m[1] + 1}`; return k; };
  function feedbackItems() {
    const items = [], S = myStats();
    (D.notes || []).forEach((n) => items.push({ at: +n.at, kind: "note", lesson: n.lesson || "", title: n.ask ? "A note to answer" : "A note from your teacher", text: n.text, extra: n.reply ? `Your answer: ${n.reply}` : n.ask ? "Not answered yet: answer it on your home page." : "" }));
    (D.bq || []).filter((b) => b.status === "correct" || b.status === "try again").forEach((b) => items.push({ at: +b.markedAt || +b.at, kind: b.status === "correct" ? "ok" : "again", lesson: b.lesson, title: `Book question ${b.status === "correct" ? "✓ correct" : "· not right"}`, text: b.fb || (b.status === "correct" ? "Marked correct." : "Your teacher marked this one not right."), extra: b.q ? `The question: ${b.q}` : "" }));
    const Q = D.qf || [], src = (id) => Q.find((y) => y.id === id) || {}, RLG = {};
    Q.forEach((x) => { const where = `${qName(x.k)}`, base = { lesson: x.lesson, k: x.k, src: x };
      if (x.kind === "fb") items.push(Object.assign({ at: +x.at, kind: "pad", act: "reply", title: `On your working · ${where}`, text: x.text || "Your teacher wrote on your working.", extra: "" }, base));
      else if (x.kind === "fix") items.push(Object.assign({ at: +x.at, kind: "again", act: "fix", title: `Fix this question · ${where}`, text: x.status === "answered" ? "You've answered it. Your teacher will mark it." : x.status === "done" ? "Fixed and marked right." : x.status === "relearn" ? "Your teacher has moved this one to Relearn in the lesson instead." : "Do this exact question again, with your working. Your teacher will mark it.", extra: "" }, base));
      else if (x.kind === "redo" && x.status !== "done" && x.status !== "answered") { const g = RLG[x.lesson] || (RLG[x.lesson] = Object.assign({ at: +x.at, kind: "again", act: "redo", ks: [], title: "", text: "", extra: "" }, base)); g.ks.push(x.k); g.at = Math.max(g.at, +x.at); }
      else if (x.kind === "redo") items.push(Object.assign({ at: +x.at, kind: "again", act: "redo", title: `Relearn this question · ${where}`, text: x.status === "answered" ? "You've done it again. Your teacher will mark it." : x.status === "done" ? "Done: relearned in the lesson." : "Back into the lesson: the method, the common mistakes, then new numbers until you get 3 right in a row.", extra: "" }, base));
      else if (x.kind === "fixmark") { const of = src(x.ch); items.push(Object.assign({ at: +x.at, kind: x.status === "right" ? "ok" : "again", act: x.status === "right" ? "" : of.kind === "redo" ? "redo" : "fix", title: `${of.kind === "redo" ? "Redone" : "Fixed"} question ${x.status === "right" ? "✓ right" : "· not yet"} · ${where}`, text: x.text || (x.status === "right" ? "Marked right." : "Not right yet: have another go."), extra: "" }, base, { src: of.id ? of : x })); }
      else if (x.kind === "replyseen") { const r = src(x.ch); items.push(Object.assign({ at: +x.at, kind: "ok", act: "", title: `Your teacher read your reply · ${qName(r.k || x.k)}`, text: x.text || "Your teacher has read what you wrote back.", extra: "" }, base, { k: r.k || x.k })); } });
    Object.values(RLG).forEach((g) => { g.ks = [...new Set(g.ks)]; g.title = `Relearn ${g.ks.length === 1 ? "a question" : `${g.ks.length} questions`} · ${g.lesson}`; g.text = `Your teacher wants you to relearn: ${g.ks.map(qName).join("; ")}.`; items.push(g); });
    Object.keys(S).forEach((lid) => arr(S[lid].s.fb).forEach((f) => { if (!f || (!f.words && !f.marks)) return; items.push({ at: S[lid].at, kind: "pad", act: "reply", lesson: lid, where: f.where, title: `On your notepad · ${f.where}`, text: f.words || "Your teacher wrote on this page.", extra: "" }); }));
    return items.sort((a, b) => b.at - a.at);
  }
  const fbNew = () => { const seen = lsGet("jw-fbseen:" + myKey(), 0); return feedbackItems().filter((x) => x.at > seen).length; };
  // how secure each learning objective is, from the exit ticket and the questions in the lesson
  function loLevels(s) {
    return arr(s.los).map((o, i) => {
      const ex = arr(s.exit)[i] || {}, right = o.tried ? (o.first + o.later) / o.tried : null;
      let k = "none"; if (o.tried || ex.res) k = ex.res === 1 && (right === null || right >= 0.7) ? "secure" : (ex.res && ex.res <= 2) || (right !== null && right >= 0.5) ? "nearly" : "notyet";
      const exT = ex.res === 1 ? "exit ticket right first time" : ex.res === 2 ? "exit ticket right on a later try" : ex.res === 3 ? "exit ticket not right yet" : "exit ticket not done";
      return { n: o.n, head: o.head, k, detail: `${exT}${o.tried ? ` · ${o.first + o.later} of ${o.tried} questions right` : ""}` };
    });
  }
  const LV = { secure: ["Secure", "done"], nearly: ["Nearly", "going"], notyet: ["Not yet", "bad"], none: ["Not tried", "new"] };

  // ---- the "Do next" list at the top of the page ----
  function nextHTML(L, latest, missed, compact) {
    const it = [], add = (icon, text, sub, btn, attr, k) => it.push(`<li class="dn-${k || "go"}"><span class="dn-i" aria-hidden="true">${icon}</span><span class="dn-t"><b>${E(text)}</b>${sub ? `<small>${E(sub)}</small>` : ""}</span><button type="button" class="opn" ${attr}>${E(btn)}</button></li>`);
    if (latest) { const [k] = status(latest.id); if (k !== "done") add(k === "going" ? "▶" : "★", `${k === "going" ? "Carry on" : "Today's lesson"}: ${latest.title || latest.id}`, latest.id, k === "going" ? "Carry on" : "Open", `data-open="${E(latest.id)}"`); }
    if (!me.parent && hasStats()) { const t0 = new Date(); t0.setHours(0, 0, 0, 0); // Exit ticket B opens the day after Exit ticket A went wrong
      L.forEach((x) => { const S = myStats()[x.id]; if (!S || !S.s || S.at >= t0.getTime()) return; const done = new Set(arr(S.s.exitB).filter((e) => e && e.res).map((e) => e.lo)), due = arr(S.s.exit).filter((e) => e && e.res === 3 && !done.has(e.lo)).map((e) => e.lo);
        if (due.length) add("🎟", `Exit ticket B: ${x.title || x.id}`, `Question${due.length > 1 ? "s" : ""} ${due.join(" and ")} ${due.length > 1 ? "are" : "is"} ready. Open the lesson's Exit ticket (do the fix-it first if you haven't).`, "Open", `data-open="${E(x.id)}"`, "warn"); }); }
    missed.forEach((x) => add("↺", `Catch up: ${x.title || x.id}`, `Your class did this on ${day((D.classLessons || {})[x.id].at)}`, "Open", `data-open="${E(x.id)}"`, "warn"));
    L.forEach((x) => { const b = bqState(x); if (b && b.open) add("✎", b.k === "again" ? `Book question: try again (${x.id})` : `Book question: ${x.title || x.id}`, b.k === "again" ? "Your teacher sent it back with a new question" : "A question from this lesson, written by hand", "Answer it", `data-bq="${E(x.id)}"`, b.k === "again" ? "warn" : "go"); });
    const ask = (D.notes || []).filter((n) => n.ask && !n.reply).length; if (ask) add("✉", `Answer your teacher's note${ask > 1 ? "s" : ""}`, `${ask} waiting for your answer`, "Go to it", "data-gonotes", "warn");
    const nf = fbNew(); if (nf) add("💬", `${nf} new piece${nf > 1 ? "s" : ""} of feedback`, "From your teacher", "Read it", `data-tool="fb"`);
    testUnits(L).forEach((u) => { if (diagGroup((D.tests || []).filter((t) => t.unit === u.k)).g === "planning") add("🧭", `Practise planning the steps: ${u.name}`, "Your unit tests show you can do the maths when it's broken into steps", "Practise", `data-tool="ut"`, "warn"); });
    testUnits(L).forEach((u) => { const done = u.ls.filter((x) => status(x.id)[0] === "done").length, tried = (D.tests || []).some((t) => t.unit === u.k), going = lsGet(tKey(u.k), null);
      if (going) add("⏱", `Carry on your unit test: ${u.name}`, "You started it and haven't finished", "Carry on", `data-tool="ut"`, "warn"); else if (done >= 3 && !tried) add("📝", `Try the unit test: ${u.name}`, `${done} lessons done: see how much you remember`, "Try it", `data-tool="ut"`); });
    const nm = mistakes().length; if (nm) add("✓", `Fix ${nm} mistake${nm > 1 ? "s" : ""}`, "Questions you got wrong, and new ones like them", "Fix them", `data-tool="fix"`);
    const tools = [["fix", "Fix my mistakes", nm ? `${nm} to fix` : "Practise any lesson"], ["fb", "Feedback", nf ? `${nf} new` : "Everything your teacher said"], ["kw", "My key words", "With your home language"], ["how", "How am I doing", "Each learning objective"], ["ut", "Unit tests", "Practise for a real test"]];
    if (compact) return it.length ? `<section class="donext compact"><h2>Also to do</h2><ol class="dn-list">${it.join("")}</ol></section>` : "";
    return `<section class="donext"><h2>Do next</h2>${it.length ? `<ol class="dn-list">${it.join("")}</ol>` : `<p class="dn-done">✓ You're all caught up. Use <b>Fix my mistakes</b> or <b>My key words</b> to get ahead.</p>`}
      <div class="tools">${tools.map(([k, t, s]) => `<button type="button" class="tool" data-tool="${k}"><b>${t}</b><small>${E(s)}</small></button>`).join("")}</div></section>`;
  }
  function bindNext(L) {
    app.querySelectorAll(".donext [data-open]").forEach((b) => (b.onclick = () => openLesson(L.find((x) => x.id === b.dataset.open), "student")));
    app.querySelectorAll(".donext [data-bq]").forEach((b) => (b.onclick = () => bookQuestion(L.find((x) => x.id === b.dataset.bq))));
    const gn = app.querySelector("[data-gonotes]"); if (gn) gn.onclick = () => { const n = app.querySelector(".notes"); if (n) n.scrollIntoView({ behavior: "smooth" }); };
    app.querySelectorAll("[data-tool]").forEach((b) => (b.onclick = () => go(b.dataset.tool)));
  }
  function view(title, sub, inner) {
    page(`<section class="xview"><button type="button" class="link" data-back>← Home</button><h1>${E(title)}</h1>${sub ? `<p>${sub}</p>` : ""}<div class="xbody">${inner}</div></section>`, me);
    app.querySelector("[data-back]").onclick = () => { home(); window.scrollTo(0, 0); }; window.scrollTo(0, 0);
    return app.querySelector(".xbody");
  }
  const noStats = `<section class="card msg">This will fill up as you hand in lessons. (If you've handed lessons in and still see this, your teacher needs to update the live class script.)</section>`;

  // ---- fix my mistakes: the question they got wrong, then new ones like it that mark themselves ----
  const bankFor = (lid) => { const b = (window.BQBANK || {})[lid]; return b ? b.qs.filter((q) => q.src !== "exit" && q.n !== null && q.n !== undefined) : []; };
  const norm = (s) => String(s || "").replace(/[,\s≈~]/g, "").replace(/^=/, "");
  function checkAns(q, v) {
    const t = norm(v); if (!t) return null; const x = Number(t); if (!isFinite(x)) return { ok: false, msg: "Type a number." };
    if (Math.abs(x - q.n) > 1e-9 * Math.max(1, Math.abs(q.n))) return { ok: false, msg: "Not quite." };
    if (q.keep && t !== norm(q.keep)) return { ok: false, msg: `Right value, but write it as ${q.keep} (keep the zero: it shows how accurate it is).` };
    return { ok: true, msg: "Correct!" };
  }
  // questions most like a given one, from every lesson's bank: the same words matter most ("round", "decimal places", "nearest 10"), same lesson breaks ties
  const words = (t) => new Set(String(t).toLowerCase().replace(/[0-9.,]+/g, " ").split(/[^a-z]+/).filter((w) => w.length > 2 && !/^(the|and|what|which|is|its|this|that|for|you|your|are|with)$/.test(w)));
  function likeQs(m) { const W = words(m.q), all = [];
    Object.keys(window.BQBANK || {}).forEach((lid) => bankFor(lid).forEach((q) => { let n = 0; words(q.q).forEach((w) => { if (W.has(w)) n++; }); all.push({ q, s: n + (lid === m.lid ? 0.5 : 0) }); }));
    all.sort((a, b) => b.s - a.s); const top = all.filter((x) => x.s >= Math.max(1, all.length ? all[0].s - 1 : 0)).slice(0, 8); return (top.length ? top : all.slice(0, 8)).map((x) => x.q); }
  const pickFrom = (list, seed) => (list.length ? list[hash(myKey() + seed) % list.length] : null);
  function practiceHTML(q) { if (!q) return "";
    return `<div class="px" data-qid="${E(q.id)}"><p class="px-q">${E(q.q)}</p><div class="px-row"><input type="text" inputmode="decimal" autocomplete="off" aria-label="Your answer" placeholder="Your answer"><button type="button" class="go small" data-chk>Check</button><button type="button" class="link" data-how>Show me how</button></div><div class="px-fb" role="status"></div><div class="px-how" hidden>${E(q.a)}</div></div>`; }
  function bindPractice(root, q, onRight) {
    const px = root.querySelector(".px"); if (!px || !q) return; const inp = px.querySelector("input"), fb = px.querySelector(".px-fb");
    const go = () => { const r = checkAns(q, inp.value); if (!r) return inp.focus(); fb.className = "px-fb " + (r.ok ? "ok" : "no"); fb.textContent = r.msg; if (r.ok) { inp.disabled = true; px.querySelector("[data-chk]").disabled = true; if (onRight) onRight(); } else px.querySelector(".px-how").hidden = false; };
    px.querySelector("[data-chk]").onclick = go; inp.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
    px.querySelector("[data-how]").onclick = () => (px.querySelector(".px-how").hidden = false);
  }
  // questions the teacher sent from the book: answer with working and an answer; the teacher marks it
  function fixFromTeacher(body) {
    const Q = (D.qf || []).filter((x) => x.kind === "fix" && (x.status === "open" || x.status === "answered")).sort((a, b) => b.at - a.at); if (!Q.length || me.parent) return;
    const fbOf = (x) => (D.qf || []).filter((y) => y.kind === "fb" && y.lesson === x.lesson && y.k === x.k && y.text).map((y) => y.text);
    const lastMark = (x) => (D.qf || []).filter((y) => y.kind === "fixmark" && y.ch === x.id).sort((a, b) => b.at - a.at)[0];
    const sec = document.createElement("section"); sec.className = "fx-teach";
    sec.innerHTML = `<h2 class="px-h">From your teacher</h2>${Q.map((x, i) => { const fb = fbOf(x), lm = lastMark(x); return `<article class="fix" data-q="${i}" data-fixid="${E(x.id)}"><div class="fx-h"><span>${E(x.lesson)} · ${E(qName(x.k))}</span><span>${E(when(x.at))}</span></div><p class="fx-q">${E(x.q || "")}</p><p class="small"><button type="button" class="link" data-mybook="${i}">See my first try and my teacher's marking in my book</button></p>
      ${fb.length ? `<p class="fx-tfb"><b>Your teacher:</b> ${fb.map(E).join("<br>")}</p>` : ""}${lm && lm.status === "wrong" ? `<p class="fx-tfb"><b>Not right yet.</b> ${E(lm.text || "Have another go.")}</p>` : ""}
      ${x.status === "answered" ? `<p class="fx-sent">✓ Sent. Your teacher will mark it.</p>` : `<p class="small muted">Write your working with the pen, then type your answer.</p><div data-pad></div><label class="fx-l">Your answer <input type="text" data-ans autocomplete="off"></label><div class="fx-btns"><span class="fx-n" data-n></span><button type="button" class="go small" data-send>Send to my teacher</button></div>`}</article>`; }).join("")}`;
    body.prepend(sec);
    sec.querySelectorAll("[data-q]").forEach((card) => { const x = Q[+card.dataset.q]; if (x.q) return; const p = card.querySelector(".fx-q"); p.textContent = "Getting the question…";
      lessonQ(x.lesson, x.k).then((r) => { if (r && r.q) { x.q = r.q; p.textContent = r.q; } else p.textContent = "Open your book to see this question: it's under " + qName(x.k) + "."; }).catch(() => { p.textContent = "Open your book to see this question: it's under " + qName(x.k) + "."; }); });
    sec.querySelectorAll("[data-mybook]").forEach((b) => (b.onclick = () => { const x = Q[+b.dataset.mybook]; const r = (D.rows || []).find((y) => String(y[5]).toUpperCase() === String(x.lesson).toUpperCase()); if (!r) return; BOOKS.book({ unit: r[1], cls: me.cls, name: me.name, code: me.code, focusK: x.k }, null, r[5]); }));
    sec.querySelectorAll("[data-q]").forEach((card) => { const x = Q[+card.dataset.q], host = card.querySelector("[data-pad]"); if (!host) return;
      const set = npSetOf(x.lesson), pad = PAD.mount(host, { set }), n = card.querySelector("[data-n]"); answerFont(card.querySelector("[data-ans]"), set);
      card.querySelector("[data-send]").onclick = async (e) => { const a = card.querySelector("[data-ans]").value.trim(); if (pad.empty() && !a) { n.textContent = "Write your working or type your answer first."; return; }
        e.target.disabled = true; n.textContent = "Sending…";
        try { const j = await post({ t: "fixans", cls: me.cls, name: me.name, code: me.code, of: x.id, text: a, ink: pad.empty() ? "" : pad.get() }); if (!j.ok) throw new Error(); x.status = "answered"; card.querySelector("[data-pad]").remove(); card.querySelector(".fx-l").remove(); card.querySelector(".fx-btns").outerHTML = `<p class="fx-sent">✓ Sent. Your teacher will mark it.</p>`; }
        catch (er) { e.target.disabled = false; n.textContent = "Couldn't send. Try again."; } }; });
  }
  function fixView(L) {
    const M = mistakes(), fixedKey = "jw-fixed:" + myKey(), lessons = L.filter((x) => bankFor(x.id).length);
    const body = view("Fix my mistakes", M.length ? "These are questions you got wrong in your lessons. Look at the right answer, then try a new one like it. Get it right and it's fixed." : "No mistakes waiting to be fixed. Practise any lesson below: every question marks itself.",
      `${!hasStats() ? noStats : ""}${M.map((m, i) => `<article class="fix" data-i="${i}"><div class="fx-h"><span>${E(m.lid)} · ${E(m.title || "")}</span><span>${E(m.where)}</span></div><p class="fx-q">${E(m.q)}</p>${m.gave ? `<p class="fx-gave">You put: <b>${E(m.gave)}</b></p>` : ""}<details><summary>Show the right answer</summary><p class="fx-a">${E(m.a)}</p></details><div class="fx-try" data-try></div><div class="fx-btns"><button type="button" class="go small" data-new>Try a new one like it</button><button type="button" class="link" data-done>I understand it now: ask to skip it</button></div><p class="fx-skip" data-skipmsg hidden></p></article>`).join("")}
      <h2 class="px-h">Practise a lesson</h2><div class="px-lessons">${lessons.map((x) => `<button type="button" class="tool" data-prac="${E(x.id)}"><b>${E(x.title || x.id)}</b><small>${E(x.id)}</small></button>`).join("") || `<p>No practice questions yet.</p>`}</div><div data-prac-area></div>`);
    const fixIt = (m, card) => { const f = lsGet(fixedKey, {}); f[m.id] = Date.now(); lsSet(fixedKey, f); card.classList.add("fixed"); card.querySelector(".fx-btns").innerHTML = `<span class="st done">✓ Fixed</span>`; };
    body.querySelectorAll(".fix").forEach((card) => { const m = M[+card.dataset.i]; let n = 0;
      const nw = card.querySelector("[data-new]"), like = likeQs(m); if (!like.length) nw.hidden = true;
      nw.onclick = () => { const t = card.querySelector("[data-try]"), q = pickFrom(like, m.id + ":" + n++); t.innerHTML = practiceHTML(q); nw.textContent = "Another one"; bindPractice(t, q, () => fixIt(m, card)); const i = t.querySelector("input"); if (i) i.focus(); };
      // skipping needs the teacher's say-so: the request goes to them, and the question stays until they agree
      const sk = (D.qf || []).filter((x) => x.kind === "skip" && x.ch === m.id).sort((a, b) => b.at - a.at)[0], dn = card.querySelector("[data-done]"), msg = card.querySelector("[data-skipmsg]");
      const note = (x) => { const r = (D.qf || []).filter((y) => y.kind === "skipno" && y.ch === x.id && y.text).sort((a, b) => b.at - a.at)[0]; return r ? ` “${r.text}”` : ""; };
      const show = (t, cls) => { msg.hidden = false; msg.className = "fx-skip " + (cls || ""); msg.textContent = t; };
      if (sk && sk.status === "allowed") { fixIt(m, card); card.querySelector(".fx-btns").innerHTML = `<span class="st done">✓ Your teacher let you skip it</span>`; return; }
      if (sk && sk.status === "asked") { dn.remove(); show("You've asked your teacher if you can skip this one. Until they answer, it stays here: you can still fix it by getting a new one right."); }
      if (sk && sk.status === "refused") { dn.remove(); show("Your teacher wants you to do this one." + note(sk) + " Get a new one like it right to fix it.", "no"); }
      if (dn.isConnected) dn.onclick = async () => { dn.disabled = true; dn.textContent = "Asking…";
        try { const j = await post({ t: "skipask", cls: me.cls, name: me.name, code: me.code, lesson: m.lid, id: m.id, q: m.q, a: m.a, gave: m.gave || "" }); if (!j.ok) throw new Error();
          (D.qf = D.qf || []).push({ kind: "skip", ch: m.id, id: j.id, status: "asked", at: Date.now(), lesson: String(m.lid).toUpperCase() }); dn.remove(); show("✓ Asked. Your teacher will say whether you can skip it. Until then it stays here: you can still fix it by getting a new one right."); }
        catch (e) { dn.disabled = false; dn.textContent = "Couldn't ask. Try again"; } }; });
    fixFromTeacher(body);
    body.querySelectorAll("[data-prac]").forEach((b) => { let n = 0; b.onclick = () => { const lid = b.dataset.prac, area = body.querySelector("[data-prac-area]");
      const next = () => { const q = pickFrom(bankFor(lid), lid + "p" + n); area.innerHTML = `<article class="fix"><div class="fx-h"><span>${E(lid)} · practice</span><span>question ${n + 1}</span></div><div data-try>${practiceHTML(q)}</div><div class="fx-btns"><button type="button" class="go small" data-next>Next question</button></div></article>`; bindPractice(area, q); area.querySelector("[data-next]").onclick = () => { n++; next(); }; const i = area.querySelector("input"); if (i) i.focus(); };
      body.querySelectorAll("[data-prac]").forEach((z) => z.classList.toggle("on", z === b)); next(); area.scrollIntoView({ behavior: "smooth", block: "nearest" }); }; });
  }

  // one piece of feedback, opened: their work as the book shows it, then what they can do about it right here
  async function fbOpen(x, host) {
    if (x.ks) { const L = (D.links || []).find((l) => pid(l.id) === pid(x.lesson)), ok = L && inside(L.id) && !me.parent;
      host.innerHTML = `<ul class="rl-parts">${x.ks.map((k) => `<li>${E(qName(k))}</li>`).join("")}</ul><div class="fb-acts">${ok ? `<button type="button" class="go small" data-rl>${x.ks.length === 1 ? "Relearn it now" : `Relearn these ${x.ks.length} now`}</button>` : `<span class="muted small">Open this lesson from your class's lessons to relearn these.</span>`}</div>`;
      const b = host.querySelector("[data-rl]"); if (b) b.onclick = () => openLesson(Object.assign({}, L, { relearn: x.ks.join(",") }), "student"); return; }
    const r = (D.rows || []).find((y) => String(y[5]).toUpperCase() === String(x.lesson).toUpperCase()); if (!r) { host.innerHTML = `<p class="muted">This lesson isn't in your book yet.</p>`; return; }
    host.innerHTML = `<div data-qv></div><div class="fb-acts" data-acts></div>`;
    const got = await BOOKS.question(host.querySelector("[data-qv]"), Object.assign({ unit: r[1], cls: me.cls, name: me.name, lesson: x.lesson, k: x.k, where: x.where }, me.parent ? { pcode: me.pcode } : { code: me.code }));
    const acts = host.querySelector("[data-acts]"), s0 = x.src || {}, L = (D.links || []).find((l) => pid(l.id) === pid(x.lesson));
    if (me.parent) return;
    const btns = []; const k = (got && got.k) || x.k || "";
    if (x.act === "reply") btns.push(`<button type="button" class="go small" data-do="reply">Reply on my work</button>`);
    if (x.act === "fix") { const f = s0.kind === "fix" ? s0 : null; if (f && f.status !== "done") btns.push(f.status === "answered" ? `<span class="fx-sent">✓ Answered: your teacher will mark it.</span>` : `<button type="button" class="go small" data-do="fix">Fix this question</button>`); }
    if (x.act === "redo") { const rd = s0.kind === "redo" ? s0 : null; if (rd && rd.status === "answered") btns.push(`<span class="fx-sent">✓ Done again: your teacher will mark it.</span>`); else if (rd && rd.status !== "done" && L && inside(L.id)) btns.push(`<button type="button" class="go small" data-do="relearn">Relearn it now</button>`); }
    btns.push(`<button type="button" class="link" data-do="book">Open my book at this question</button>`);
    acts.innerHTML = btns.join("");
    const go0 = go, btn = (dk) => acts.querySelector(`[data-do="${dk}"]`) || {};
    btn("book").onclick = () => BOOKS.book({ unit: r[1], cls: me.cls, name: me.name, code: me.code, focusK: k }, null, r[5]);
    btn("lesson").onclick = () => openLesson(L, "student");
    btn("relearn").onclick = () => openLesson(Object.assign({}, L, { relearn: k }), "student");
    btn("fix").onclick = () => { const id = s0.id; go0("fix"); setTimeout(() => { const c = app.querySelector(`.fx-teach [data-fixid="${id}"]`); if (c) { c.scrollIntoView({ behavior: "smooth", block: "start" }); c.classList.add("hl"); const i = c.querySelector("[data-ans]"); if (i) setTimeout(() => i.focus(), 500); } }, 400); };
    const editor = (mode) => { acts.innerHTML = `<div class="fb-write"><p class="small muted">${mode === "redo" ? "Do the question again. Write your working with the pen, then type your answer." : "Write back on your work with the pen, or type a message, or both."}</p><div data-pad></div>
        <label class="fx-l">${mode === "redo" ? "Your answer" : "Your message"} <input type="text" data-txt autocomplete="off"></label><div class="fx-btns"><span class="fx-n" data-n></span><button type="button" class="link" data-cancel>Cancel</button><button type="button" class="go small" data-send>${mode === "redo" ? "Send to my teacher" : "Send my reply"}</button></div></div>`;
      const set = npSetOf(x.lesson), pad = PAD.mount(acts.querySelector("[data-pad]"), Object.assign(got && got.work ? { img: got.work } : {}, { set })), n = acts.querySelector("[data-n]"); answerFont(acts.querySelector("[data-txt]"), set);
      acts.querySelector("[data-cancel]").onclick = () => { if (pad.destroy) pad.destroy(); fbOpen(x, host); };
      acts.querySelector("[data-send]").onclick = async (e) => { const t = acts.querySelector("[data-txt]").value.trim(); if (pad.empty() && !t) { n.textContent = mode === "redo" ? "Write your working or type your answer first." : "Write or type something first."; return; }
        e.target.disabled = true; n.textContent = "Sending…";
        try { const j = await post({ t: "qreply", kind: mode === "redo" ? "redoans" : "reply", cls: me.cls, name: me.name, code: me.code, lesson: x.lesson, k, of: mode === "redo" ? s0.id : s0.id || "", where: x.where || "", q: (got && got.q) || "", text: t, ink: pad.empty() ? "" : pad.get() }); if (!j.ok) throw new Error();
          if (mode === "redo") { s0.status = "answered"; (D.qf = D.qf || []).push({ kind: "redoans", ch: s0.id, id: j.id, status: "waiting", at: Date.now(), lesson: x.lesson, k }); }
          else (D.qf = D.qf || []).push({ kind: "reply", ch: s0.id || "", id: j.id, status: "new", at: Date.now(), lesson: x.lesson, k });
          if (pad.destroy) pad.destroy(); acts.innerHTML = `<p class="fx-sent">✓ Sent. ${mode === "redo" ? "Your teacher will mark it, and it goes in your book under your first try." : "Your teacher will see it, and it goes in your book under this question."}</p>`; }
        catch (er) { e.target.disabled = false; n.textContent = "Couldn't send. Try again."; } }; };
    btn("reply").onclick = () => editor("reply"); btn("redo").onclick = () => editor("redo");
  }
  // ---- feedback: all of it in one place ----
  function fbView() {
    const items = feedbackItems(), seen = lsGet("jw-fbseen:" + myKey(), 0);
    const body = view("Feedback", "Everything your teacher has said about your work, newest first. Open one to see your work with your teacher's marking, and what to do next.", items.length ? items.map((x, i) => { const open = !!(x.lesson && (x.k || x.where));
      const head = `<div class="fx-h"><span>${E(x.title)}${x.at > seen ? ` <span class="new">new</span>` : ""}</span><span>${x.lesson ? E(x.lesson) + " · " : ""}${x.at ? when(x.at) : ""}</span></div><p class="fbt">${E(x.text)}</p>${x.extra ? `<p class="fbx">${E(x.extra)}</p>` : ""}`;
      return open ? `<details class="fbi fbd ${x.kind}${x.at > seen ? " fresh" : ""}" data-fi="${i}"><summary>${head}<span class="fb-more" aria-hidden="true"></span></summary><div class="fb-body" data-fb></div></details>` : `<article class="fbi ${x.kind}${x.at > seen ? " fresh" : ""}">${head}</article>`; }).join("") : `<section class="card msg">No feedback yet. When your teacher marks your work or writes to you, it shows here.</section>`);
    body.querySelectorAll("details[data-fi]").forEach((d) => d.addEventListener("toggle", () => { if (d.open && !d.dataset.got) { d.dataset.got = "1"; fbOpen(items[+d.dataset.fi], d.querySelector("[data-fb]")); } }));
    if (!me.parent) lsSet("jw-fbseen:" + myKey(), Date.now());
  }
  // ---- key words: every word from their lessons, with a translation in the language they choose ----
  const LANGS = { "": "No translation", ar: "Arabic · العربية", bn: "Bengali · বাংলা", zh: "Chinese · 中文", fr: "French · Français", pl: "Polish · Polski", pt: "Portuguese · Português", ro: "Romanian · Română", es: "Spanish · Español", tr: "Turkish · Türkçe", uk: "Ukrainian · Українська", ur: "Urdu · اردو" };
  function kwView(L) {
    const KW = window.JW_KW || {}, ls = L.filter((x) => KW[pid(x.id)]).sort((a, b) => lnum(a.id) - lnum(b.id));
    const body = view("My key words", "The key words from your lessons. Choose your home language to see each word in it too.",
      `<div class="kw-bar"><input type="search" data-kq placeholder="Search key words" aria-label="Search key words"><label>Language <select data-lang>${Object.keys(LANGS).map((k) => `<option value="${k}">${E(LANGS[k])}</option>`).join("")}</select></label></div><div data-kw></div>`);
    const sel = body.querySelector("[data-lang]"), q = body.querySelector("[data-kq]"), out = body.querySelector("[data-kw]"); sel.value = lsGet("jw-lang", "");
    const draw = () => { const t = q.value.trim().toLowerCase(), lg = sel.value, rtl = lg === "ar" || lg === "ur"; let n = 0;
      out.innerHTML = ls.map((x) => { const ws = KW[pid(x.id)].words.filter((w) => !t || `${w.word} ${w.meaning} ${(w.tr || {})[lg] || ""}`.toLowerCase().includes(t)); n += ws.length; if (!ws.length) return "";
        return `<section class="kw-l"><h3>${E(x.id)} · ${E(x.title || "")}</h3><dl>${ws.map((w) => `<div class="kw"><dt>${E(w.word)}${lg && w.tr && w.tr[lg] ? ` <span class="kw-tr" lang="${lg}" dir="${rtl ? "rtl" : "ltr"}">${E(w.tr[lg])}</span>` : ""}</dt><dd>${E(w.meaning)}${w.eg ? `<small>For example: ${E(w.eg)}</small>` : ""}</dd></div>`).join("")}</dl></section>`; }).join("") || `<section class="card msg">${t ? "No key words match that." : "No key words yet."}</section>`; };
    sel.onchange = () => { lsSet("jw-lang", sel.value); draw(); }; q.oninput = draw; draw();
  }
  // ---- how am I doing: each learning objective, secure / nearly / not yet ----
  function howView(L) {
    const S = myStats(), ls = L.filter((x) => S[x.id]).sort((a, b) => lnum(a.id) - lnum(b.id));
    const body = view("How am I doing", "For each lesson you've handed in: how secure you are on each learning objective, from your exit ticket and the questions in the lesson.",
      !hasStats() || !ls.length ? noStats : `<div class="lv-key">${["secure", "nearly", "notyet"].map((k) => `<span class="st ${LV[k][1]}">${LV[k][0]}</span>`).join(" ")}</div>` + ls.map((x) => `<section class="how"><h3>${E(x.id)} · ${E(x.title || "")}</h3><ul>${loLevels(S[x.id].s).map((o) => `<li><span class="st ${LV[o.k][1]}">${LV[o.k][0]}</span><span class="how-t"><b>L.O.${o.n}: ${E(o.head)}</b><small>${E(o.detail)}</small></span>${!me.parent && (o.k === "nearly" || o.k === "notyet") && bankFor(x.id).length ? `<button type="button" class="link" data-prac="${E(x.id)}">Practise this</button>` : ""}</li>`).join("")}</ul></section>`).join(""));
    body.querySelectorAll("[data-prac]").forEach((b) => (b.onclick = () => { fixView(L); const t = app.querySelector(`[data-prac="${b.dataset.prac}"]`); if (t) t.click(); }));
  }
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
    const k = 2 + rnd(2); for (let i = 0; i < k + 2; i++) take("medium", (t) => t.st && (i < k || n("medium", (x) => x.wd) >= 2 || t.wd)); // k to show stepped, up to 2 more shown plain to compare with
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
  function planFaults(t) { // how far a test is from the plan
    const lv = (l) => t.filter((p) => p.level === l), c = (a, f) => a.filter(f).length, m = lv("medium"), h = lv("hard"), ms = c(m, (p) => p.v === "s");
    return (ms < 2 || ms > 3 ? 1 : 0) + (c(m, (p) => p.q.wd) < 2 ? 1 : 0) + (c(m, (p) => p.q.ao === "R") < 1 ? 1 : 0) + (c(h, (p) => p.v === "s") !== 2 ? 1 : 0) + (c(h, (p) => p.q.ao === "R") < 1 ? 1 : 0) + (c(t, (p) => p.q.xt) !== 1 ? 1 : 0) + (c(t, (p) => p.v === "p") < 2 ? 1 : 0);
  }
  function buildTest(bank, ids, calc) {
    const P = testPools(bank, ids, calc), recent = new Set([].concat(...lsGet(tHist(bank.unit), []).slice(-2))), ver = lsGet(tVer(bank.unit), {}), tot = (t) => t.reduce((a, x) => a + x.m, 0);
    const lessons = (t) => new Set(t.filter((p) => p.lid !== "X").map((p) => p.lid)).size, all = []; for (let i = 0; i < 200; i++) all.push(oneTest(P, ids, recent, ver));
    const full = Math.max(...all.map((t) => t.length)), cover = Math.max(...all.map(lessons)), ok0 = all.filter((t) => t.length === full && lessons(t) === cover), best = Math.min(...ok0.map(planFaults)), ok = ok0.filter((t) => planFaults(t) === best);
    const ts = ok.map(tot).sort((a, b) => a - b), mid = ts[Math.floor(ts.length / 2)], exact = ok.filter((t) => tot(t) === mid), near = exact.length ? exact : ok.filter((t) => Math.abs(tot(t) - mid) <= 1), from = near.length ? near : ok;
    const t = from[rnd(from.length)]; return t.map((p) => ({ lid: p.lid, level: p.level, key: p.key, v: p.v, m: p.m, q: p.q }));
  }
  // ---- marking: every box right or wrong. A right final answer earns every mark of the question, steps or not.
  // In a stepped question, each right step earns its mark, and the final answer also earns its mark when it follows from the student's own steps (follow-through).
  // numbers, fractions (3/8, ³⁄₈) and mixed numbers (1 3/8); a % sign or units symbol is ignored
  const SUPD = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUBD = "₀₁₂₃₄₅₆₇₈₉";
  const numOf = (v) => { let t = String(v == null ? "" : v).replace(/[⁰-⁹]/g, (c) => SUPD.indexOf(c)).replace(/[₀-₉]/g, (c) => SUBD.indexOf(c)).replace(/[¹²³]/g, (c) => SUPD.indexOf(c)).replace(/[⁄∕÷]/g, "/")
      .replace(/[−–]/g, "-").replace(/[,£≈~°%]/g, "").replace(/^\s*=/, "").trim();
    let m = t.match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/); if (m) return +m[4] ? (m[1] ? -1 : 1) * (+m[2] + m[3] / m[4]) : NaN;
    m = t.match(/^(-?\d+)\s*\/\s*(\d+)$/); if (m) return +m[2] ? m[1] / m[2] : NaN;
    t = t.replace(/\s/g, ""); return t && /^-?\d*\.?\d+$/.test(t) ? Number(t) : NaN; };
  const close = (x, y) => Math.abs(x - y) <= Math.max(1e-9, Math.abs(y) * 1e-7);
  const sameVal = (p, v) => { const x = numOf(v); if (!isFinite(x)) return false; if ((p.alt || []).some((y) => close(x, y))) return true; return close(x, p.v); };
  const formOK = (p, v) => !p.k || String(v).trim().replace(/[−–]/g, "-").replace(/\s+/g, "").replace(/^(-?)£/, "$1").replace(/,/g, "").replace(/^(-?)0+(?=\d)/, "$1") === String(p.k).replace(/,/g, "");
  const exOK = (p, v) => { const x = numOf(v); if (!isFinite(x)) return false; if (p.whole && !Number.isInteger(x)) return false;
    if (p.dp != null && ((String(v).split(".")[1] || "").replace(/\s/g, "").length !== p.dp)) return false;
    return (p.in || []).some(([a, b]) => x >= a - 1e-9 && x < b - 1e-9) && !(p.out || []).some(([a, b]) => x >= a - 1e-9 && x < b - 1e-9); };
  // a ratio: "3 : 5", "3:5", "3 to 5"; equivalent ratios are right unless the question needs the simplest form
  const ratioOK = (p, v) => { const got = String(v).replace(/[−–]/g, "-").split(/\s*(?::|to|∶)\s*/i).map(numOf), w = p.v; if (got.length !== w.length || got.some((x) => !isFinite(x) || x <= 0)) return false;
    const k = got[0] / w[0]; if (!got.every((x, i) => close(x, w[i] * k))) return false; if (p.form === "exact") return got.every((x, i) => close(x, w[i]));
    if (p.form === "simplest") { const g = got.reduce((a, b) => { a = Math.round(a); b = Math.round(b); while (b) [a, b] = [b, a % b]; return a; }); return got.every(Number.isInteger) && g === 1; } return true; };
  function partOK(p, v) { if (v === undefined || v === null || v === "") return false; if (p.t === "ex") return exOK(p, v); if (p.t === "ratio") return ratioOK(p, v); if (p.t !== "num") return v === p.v; return sameVal(p, v) && formOK(p, v); }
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
  const rightAns = (p) => (p.t === "yn" ? (p.v ? "Yes" : "No") : p.t === "choice" ? (p.o || [])[p.v] : p.t === "ex" ? `for example ${p.eg}` : p.t === "ratio" ? p.v.join(" : ") : p.k || (/fraction/i.test(p.l || "") ? fracText(p.v) : String(+(+p.v).toFixed(6))));
  // a fraction answer reads better as a fraction: 0.375 → 3/8 (when the denominator is small)
  function fracText(v) { if (typeof v !== "number" || Number.isInteger(v)) return String(v); for (let d = 2; d <= 60; d++) { const n = Math.round(v * d); if (Math.abs(n / d - v) < 1e-9) return `${n}/${d}`; } return String(+v.toFixed(6)); }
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
      U.length ? U.map((u) => { const t = mine.filter((x) => x.unit === u.k), best = t.length ? Math.max(...t.map((x) => x.score)) : null, last = t[t.length - 1], going = lsGet(tKey(u.k), null), G = diagGroup(t), rl = revLeft(u.k).length;
        return `<section class="ut"><div><h3>${E(u.name)}</h3><p>${u.ls.length} lesson${u.ls.length === 1 ? "" : "s"} · ${t.length ? `${t.length} attempt${t.length === 1 ? "" : "s"} · best ${best}/${last.max} · last ${day(last.at)}` : "not tried yet"}${t.length ? ` · <b>${E(G.title)}</b>` : ""}</p></div><span class="ut-btns">${rl ? `<button type="button" class="link ut-revb" data-rev="${E(u.k)}">🔁 Revise first: ${rl} to work on</button>` : ""}${G.g === "planning" ? `<button type="button" class="link" data-plan="${E(u.k)}">Practise planning</button>` : ""}<button type="button" class="opn" data-ut="${E(u.k)}">${going ? "Carry on" : t.length ? "Try again" : "Start"}</button></span></section>`; }).join("")
        : `<section class="card msg">No unit tests yet. They appear here when your teacher has put lessons on your page.</section>`);
    body.querySelectorAll("[data-ut]").forEach((b) => (b.onclick = () => testStart(L, U.find((u) => u.k === b.dataset.ut))));
    body.querySelectorAll("[data-plan]").forEach((b) => (b.onclick = () => planView(L, U.find((u) => u.k === b.dataset.plan))));
    body.querySelectorAll("[data-rev]").forEach((b) => (b.onclick = () => revView(L, U.find((u) => u.k === b.dataset.rev))));
  }
  // ---- My mistakes (Revise): what to work on comes from the student's mastery record, one status per objective (the same record the
  // teacher's Student profile shows). Needs work first (oldest first), then objectives whose week-on check is due, then the rest still
  // improving or developing. A mistake on an objective that's now secure is done with. An objective that needs work but has no mistake of
  // its own here (it showed up in a unit test) gets a question from its lesson. A due check is two fresh questions from the unit test bank,
  // marked by the computer: that's what can close a gap (Revise "Got it" on its own only takes it as far as Improving).
  // Without the record (an older live class script), it works as before: every question not right first time.
  const REV_SKIP = /^(dn|mc|hinge|kw|bu|peer|wd)/, REVQ = {};
  const MST = () => (Array.isArray(D.mastery) && D.mastery.length ? D.mastery : null);
  const objKey = (lesson, k, o) => { lesson = String(lesson || "").toUpperCase(); if (o) return lesson + "#" + o; const m = /^(?:a|prob|exA|exB|mc|peer|hinge|cc)(\d+)/.exec(String(k || "")); return lesson + "#" + (m ? +m[1] + 1 : 0); };
  const objTitle = (o) => { const [l, n] = String(o).split("#"), b = (window.BQBANK || {})[l], r = (MST() || []).find((x) => x.o === o); return (b && b.objectives && b.objectives[+n - 1]) || (r && r.title) || (+n ? `L.O.${n}` : "the lesson as a whole"); };
  const ST_NAME = { needs: "Needs work", improving: "Improving", developing: "Developing", secure: "Secure", none: "Not checked yet" };
  function revItems(S, uk) {
    const raw = []; Object.keys(S).forEach((lid) => { if (unitKey(lid) !== uk) return;
      arr((S[lid].s || {}).qs).forEach((x) => { if (!x || !x.k || (x.r !== 2 && x.r !== 3) || REV_SKIP.test(String(x.k).split("~")[0])) return; raw.push({ lesson: lid, title: S[lid].title, k: String(x.k), r: x.r, o: objKey(lid, String(x.k).split("~")[0], x.o) }); }); });
    const M = MST(); if (!M) return raw;
    const by = {}; M.forEach((r) => (by[r.o] = r));
    const items = raw.filter((x) => !by[x.o] || by[x.o].st !== "secure"); // mistakes on an objective that's secure now are done with
    M.forEach((r) => { const [lid, n] = r.o.split("#"); if (r.st !== "needs" || !+n || unitKey(lid) !== uk || items.some((x) => x.o === r.o)) return;
      items.push({ lesson: lid, title: (S[lid] && S[lid].title) || "", k: `a${+n - 1}-yellow-0`, r: 3, o: r.o, fresh: 1 }); }); // needs work from a unit test: a question from its lesson
    items.forEach((x) => { const r = by[x.o]; x.rank = !r ? 2 : r.st === "needs" ? 0 : r.st === "improving" ? 3 : 4; x.flag = r ? r.flag || r.nd || 0 : 0; x.nd = r ? r.nd || 0 : 0; });
    return items;
  }
  // objectives in this unit whose week-on check is due: Revise checks them with fresh, computer-marked questions
  const revChecks = (uk) => (MST() || []).filter((r) => r.st === "improving" && r.over && unitKey(r.o.split("#")[0]) === uk && +r.o.split("#")[1] > 0).map((r) => ({ check: 1, o: r.o, lesson: r.o.split("#")[0], rank: 1, flag: r.flag || 0 }));
  const revId = (x) => (x.check ? "C|" + x.o : String(x.lesson).toUpperCase() + "|" + x.k), revKey = () => "jw-rev:" + myKey();
  function revState() {
    const m = {}; (D.rev || []).forEach((r) => { const id = revId(r); if (!m[id] || r.at > m[id].at) m[id] = { st: r.st, at: r.at, sent: 1 }; });
    const loc = lsGet(revKey(), {}); Object.keys(loc).forEach((id) => { if (!m[id] || loc[id].at > m[id].at) m[id] = loc[id]; }); return m;
  }
  const isGotIn = (st, x) => { const r = !!x && !x.check && st[revId(x)]; return !!r && r.st === "got" && !(x.nd && r.at < x.nd); }; // "Got it" before the objective last went back to needs work doesn't count
  const revLeft = (uk) => { if (me.parent || !hasStats()) return []; const st = revState(); return revItems(myStats(), uk).filter((x) => !isGotIn(st, x)).concat(revChecks(uk)); };
  function revSend(x, unit, rec) {
    return post({ t: "rev", cls: me.cls, name: me.name, code: me.code, unit, lesson: x.lesson, k: x.k, o: x.o ? +String(x.o).split("#")[1] : undefined, st: rec.st }).then((j) => { if (!j || !j.ok) return;
      const loc = lsGet(revKey(), {}), id = revId(x); if (loc[id] && loc[id].at === rec.at) { loc[id].sent = 1; lsSet(revKey(), loc); } }).catch(() => { /* sent again next time */ });
  }
  // two fresh questions on one objective from the unit test bank (no calculator unless the year group chooses), the easier levels first
  async function checkQs(uk, o) {
    const [lid, n] = o.split("#"), bank = await testBank(uk), B = bank.lessons[lid]; if (!B) return [];
    const pool = (lv) => shuffle((B[lv] || []).filter((q) => +q.lo === +n && !noCalc(q) && !q.xt)), out = [], seenS = new Set();
    ["easy", "medium", "hard"].forEach((lv) => pool(lv).forEach((q) => { if (out.length < 2 && !seenS.has(q.s)) { seenS.add(q.s); out.push({ q, v: q.sp ? "p" : "", m: q.m || 1, level: lv }); } }));
    return out;
  }
  function revView(L, u) {
    if (!u || me.parent) return;
    const items = () => revItems(myStats(), u.k).concat(revChecks(u.k)), st = revState(), done = {}, isGot = (x) => !!x && (x.check ? !!done[revId(x)] : isGotIn(st, x));
    let all = items(); const left = () => all.filter((x) => !isGot(x));
    Object.keys(st).forEach((id) => { const r = st[id]; if (r.sent) return; const x = all.find((y) => revId(y) === id); if (x) revSend(x, u.k, r); }); // anything saved while offline
    const round = () => { const l = left(), rk = (x) => x.rank || 0, grp = (r) => shuffle(l.filter((x) => rk(x) === r && !x.check && x.r === 3)).concat(shuffle(l.filter((x) => rk(x) === r && !x.check && x.r !== 3)));
      return [0, 1, 2, 3, 4].map((r) => (r === 1 ? shuffle(l.filter((x) => x.check)) : grp(r))).reduce((a, b) => a.concat(b), []).map(revId); };
    const R = REVQ[u.k] || (REVQ[u.k] = { ids: round(), i: 0 }); // the order is kept while the page is open, so coming back from a lesson carries on
    { const now = new Set(all.map(revId)); R.ids = R.ids.filter((id) => now.has(id)).concat(round().filter((id) => !R.ids.includes(id))); } // the record may have changed since
    const body = view(`My mistakes: ${u.name}`, MST() ? "What to work on in this unit, from everything you've done: your lessons, exit tickets, unit tests and revision. The things that need most work come first. Work each one out on paper, then check the answer and say whether you got it. When something has been getting better for a week, you'll get a quick check marked for you." : "The questions from this unit's lessons you didn't get right first time (Do Now questions aren't included). Work each one out on paper, then check the answer and say whether you got it. Revising these is the quickest way to pick up marks in the unit test.", `<div data-rv></div>`);
    const host = body.querySelector("[data-rv]"), lessonOf = (id) => L.find((y) => pid(y.id) === pid(id)) || { id, title: "" }, byId = (id) => all.find((y) => revId(y) === id);
    const test = () => testStart(L, u);
    const objLine = (x) => { const r = (MST() || []).find((y) => y.o === x.o); return r ? `<span class="rv-obj st-${r.st}">${E(objTitle(x.o))} · ${E(ST_NAME[r.st] || r.st)}${r.over ? " · check due" : ""}</span>` : ""; };
    const draw = () => {
      if (!hasStats()) { host.innerHTML = noStats; return; }
      const got = all.length - left().length, bar = `<div class="rv-top"><div class="rv-bar"><i style="width:${all.length ? Math.round((100 * got) / all.length) : 0}%"></i></div><span><b>${got}</b> of ${all.length} sorted</span></div>`;
      if (!all.length) { host.innerHTML = `<section class="card rv-done"><h2>Nothing to revise</h2><p>${MST() ? "Nothing in this unit needs work right now." : "Everything you've handed in from this unit was right first time."} You're ready for the test.</p><div class="rv-acts"><button type="button" class="go" data-test>Start the test</button></div></section>`; host.querySelector("[data-test]").onclick = test; return; }
      while (R.i < R.ids.length && (!byId(R.ids[R.i]) || isGot(byId(R.ids[R.i])))) R.i++;
      const x = byId(R.ids[R.i]);
      if (!x) { const n = left().length;
        host.innerHTML = bar + (n ? `<section class="card rv-done"><h2>Round finished</h2><p>${n} still to sort. Go round again: they come in a new order.</p><div class="rv-acts"><button type="button" class="go" data-again>Go round again</button><button type="button" class="link" data-test>Start the test</button></div></section>`
          : `<section class="card rv-done"><h2>All ${all.length} sorted ✓</h2><p>You've been back over everything for this unit. You're ready for the test.</p><div class="rv-acts"><button type="button" class="go" data-test>Start the test</button></div></section>`);
        const ag = host.querySelector("[data-again]"); if (ag) ag.onclick = () => { R.ids = round(); R.i = 0; draw(); }; host.querySelector("[data-test]").onclick = test; return; }
      if (x.check) return drawCheck(x, bar);
      const red = x.r === 3;
      host.innerHTML = bar + `<article class="rv-card"><div class="rv-h"><span class="rv-tag ${red ? "red" : "amb"}">${x.fresh ? "Needs work" : red ? "Not right yet" : "Right after more tries"}</span><span class="rv-where">${E(x.lesson)} · ${E(x.title || "")} · ${E(x.fresh ? "a question from the lesson" : qName(x.k))}</span><span class="rv-n">${R.i + 1} of ${R.ids.length}</span></div>${objLine(x)}
        <p class="rv-q" data-q>Getting the question…</p><p class="rv-tip">Work it out on paper first.</p><div class="rv-a" data-a hidden></div><div class="rv-work" data-work hidden></div><div class="rv-wq" data-wq aria-hidden="true"></div>
        <div class="rv-acts" data-acts><button type="button" class="go" data-show>Show the answer</button>${x.fresh ? "" : `<button type="button" class="link" data-seew>See my work</button>`}<button type="button" class="link" data-prac>Practise it in the lesson</button><button type="button" class="link" data-skip>Skip for now</button></div>
        <div class="rv-acts rv-mark" data-mark hidden><span>Did you get it right?</span><button type="button" class="go" data-got>✓ Got it</button><button type="button" class="go no" data-not>✗ Not yet</button></div></article>`;
      const card = host.querySelector(".rv-card"), qEl = card.querySelector("[data-q]"), aEl = card.querySelector("[data-a]"), wk = card.querySelector("[data-work]");
      const row = (D.rows || []).find((r) => String(r[5]).toUpperCase() === String(x.lesson).toUpperCase());
      const o = { unit: row ? row[1] : unitKey(x.lesson).toUpperCase(), cls: me.cls, name: me.name, lesson: x.lesson, k: x.k, code: me.code };
      let QA = null; const getQA = async () => { if (QA) return QA;
        let r = null; if (!x.fresh) { try { r = await BOOKS.question(card.querySelector("[data-wq]"), o); } catch (e) { r = null; } }
        if (!r || !r.q || !r.a) { try { const t = await lessonQ(x.lesson, x.k); if (t) r = { q: (r && r.q) || t.q || "", a: (r && r.a) || t.a || "" }; } catch (e) { /* the book still shows it */ } }
        return (QA = r || {}); };
      const seeWork = () => { if (!wk.hidden || x.fresh) return; wk.hidden = false; const b = card.querySelector("[data-seew]"); if (b) b.remove(); BOOKS.question(wk, o); };
      getQA().then((r) => { if (!card.isConnected) return; if (r.q) qEl.textContent = r.q; else { qEl.textContent = "This question is in your work below."; seeWork(); } });
      { const sw = card.querySelector("[data-seew]"); if (sw) sw.onclick = seeWork; }
      card.querySelector("[data-show]").onclick = async (e) => { const b = e.currentTarget; b.disabled = true; const r = await getQA(); if (!card.isConnected) return; aEl.hidden = false;
        if (r.a) aEl.innerHTML = `<b>Answer:</b> ${E(r.a)}`; else { aEl.textContent = "The answer is with your work below: look at how it was marked."; seeWork(); }
        b.remove(); card.querySelector("[data-mark]").hidden = false; card.querySelector("[data-got]").focus(); };
      const mark = (v) => { const rec = { st: v, at: Date.now() }, id = revId(x), loc = lsGet(revKey(), {}); st[id] = rec; loc[id] = rec; lsSet(revKey(), loc); revSend(x, u.k, rec); R.i++; draw(); window.scrollTo(0, 0); };
      card.querySelector("[data-got]").onclick = () => mark("got"); card.querySelector("[data-not]").onclick = () => mark("not");
      card.querySelector("[data-skip]").onclick = () => { R.ids.push(R.ids.splice(R.i, 1)[0]); draw(); };
      card.querySelector("[data-prac]").onclick = () => openLesson(Object.assign({}, lessonOf(x.lesson), { q: x.k, after: () => revView(L, u) }), "student");
    };
    // a due check: two fresh questions, typed answers, marked by the computer; the result goes into the mastery record
    const drawCheck = async (x, bar) => {
      host.innerHTML = bar + `<article class="rv-card rv-check"><div class="rv-h"><span class="rv-tag chk">Check</span><span class="rv-where">${E(x.lesson)} · ${E(objTitle(x.o))}</span><span class="rv-n">${R.i + 1} of ${R.ids.length}</span></div>
        <p class="rv-tip">You've been getting better at this for a week. Two fresh questions to check it has stuck: type your answers, and they're marked for you.</p><div data-cq>Getting the questions…</div></article>`;
      const box = host.querySelector("[data-cq]"); let qs = []; try { qs = await checkQs(u.k, x.o); } catch (e) { qs = []; }
      if (!box.isConnected) return;
      if (!qs.length) { box.innerHTML = `<p>There aren't check questions for this one yet. Your next unit test will check it.</p><div class="rv-acts"><button type="button" class="go" data-next>Next</button></div>`; box.querySelector("[data-next]").onclick = () => { done[revId(x)] = 1; R.i++; draw(); }; return; }
      const ans = qs.map(() => []);
      box.innerHTML = `<ol class="ut-qs">${qs.map((it, i) => `<li class="ut-q" data-i="${i}"><div class="ut-qh"><span class="ut-n">${i + 1}</span><p>${E(it.q.q)}</p><span class="ut-m">[${it.m} mark${it.m > 1 ? "s" : ""}]</span></div>${it.q.svg ? `<div class="ut-svg">${it.q.svg}</div>` : ""}<div class="ut-parts">${partsHTML(partsOf(it), "c" + i)}</div><div class="rv-res" data-res hidden></div></li>`).join("")}</ol>
        <div class="rv-acts"><button type="button" class="go" data-mk>Mark my answers</button><span class="err" data-cerr></span></div>`;
      box.querySelectorAll(".ut-p input").forEach((inp) => { const pe = inp.closest(".ut-p"), i = +pe.closest(".ut-q").dataset.i, j = +pe.dataset.j; inp.oninput = () => (ans[i][j] = inp.value.trim()); });
      box.querySelectorAll(".ut-pick [data-v]").forEach((b) => { const pe = b.closest(".ut-p"), i = +pe.closest(".ut-q").dataset.i, j = +pe.dataset.j; b.onclick = () => { pe.querySelectorAll("[data-v]").forEach((z) => z.setAttribute("aria-pressed", String(z === b))); ans[i][j] = JSON.parse(b.dataset.v); }; });
      box.querySelector("[data-mk]").onclick = async (e) => { const b = e.currentTarget, er = box.querySelector("[data-cerr]");
        if (qs.some((it, i) => partsOf(it).some((_, j) => ans[i][j] === undefined || ans[i][j] === "")) && !er.dataset.sure) { er.dataset.sure = "1"; er.textContent = "Some boxes are empty. Press again to mark anyway."; return; }
        b.disabled = true; let got = 0, max = 0;
        qs.forEach((it, i) => { const [m, ok] = markParts(it, ans[i]); got += m; max += it.m; const li = box.querySelector(`.ut-q[data-i="${i}"]`), res = li.querySelector("[data-res]"); li.classList.add(m === it.m ? "ok" : m ? "part" : "no");
          li.querySelectorAll("input, .ut-pick button").forEach((z) => (z.disabled = true)); res.hidden = false;
          res.innerHTML = `<b>${m === it.m ? "✓ Right" : m ? `${m} of ${it.m}` : "✗ Not this time"}</b>${m === it.m ? "" : ` · the answer: ${partsOf(it).map((p) => E(rightAns(p))).join(", ")}`}${it.q.a && m !== it.m ? `<br><small>${E(it.q.a)}</small>` : ""}`; void ok; });
        er.textContent = "Saving…";
        try { const j = await post({ t: "mcheck", cls: me.cls, name: me.name, code: me.code, o: x.o, got, max, q: qs.map((it) => it.q.s).join(", ") }); if (!j || !j.ok) throw new Error("save");
          if (Array.isArray(j.rows)) D.mastery = j.rows; er.textContent = ""; } catch (z) { er.textContent = "Couldn't save the check: it'll count next time you're online."; }
        const r = (MST() || []).find((y) => y.o === x.o), verdict = !r ? "" : r.st === "secure" ? "✓ Secure now: well done, that gap is closed." : r.st === "needs" ? "This still needs work: it's back at the top of your list." : "Getting there: keep going and it'll come round again.";
        done[revId(x)] = 1; const nx = document.createElement("div"); nx.className = "rv-acts"; nx.innerHTML = `<span><b>${got} of ${max}</b>${verdict ? " · " + E(verdict) : ""}</span><button type="button" class="go" data-next>Next</button>`; box.appendChild(nx);
        nx.querySelector("[data-next]").onclick = () => { all = items(); R.ids = R.ids.filter((id) => byId(id) || id === revId(x)); R.i++; draw(); window.scrollTo(0, 0); }; };
    };
    draw();
  }
  async function testStart(L, u) {
    if (me.parent) return;
    const going = lsGet(tKey(u.k), null);
    if (going && going.items && going.items.length && going.v === 2) return testRun(L, u, going); // started before the uninterrupted rule
    if (going && going.items && going.items.length && going.v === 3) { if (!D.rest) return testVoided(L, u, going, going.why || "Left the test page"); return testPaused(L, u, going); }
    const y = yearOf(), choose = y >= 10, nRev = revLeft(u.k).length;
    const body = view(`${u.name}: unit test`, `${TEST_N.easy + TEST_N.medium + TEST_N.hard} questions · aim for ${TEST_MIN} minutes`,
      `<section class="card ut-start"><ul><li>Questions get harder as you go. Each one shows how many marks it's worth.</li><li>You won't see whether an answer is right until you hand in the whole test.</li><li>Some questions are broken into steps, each with its own box and mark. A right final answer gets all the marks.</li><li>When a question asks "Is … right?", you need the Yes/No <b>and</b> the number that shows it: the Yes/No mark only counts if your number is right.</li><li>A timer shows how long you've taken. You can keep going after ${TEST_MIN} minutes; your results show the marks you had at ${TEST_MIN} minutes and at the end.</li><li>Write any working on paper or a mini whiteboard${choose ? "" : ". <b>No calculator.</b>"}</li></ul>
        ${D.rest ? `<div class="ut-warn rest"><b>You can take rest breaks.</b> The test opens full screen. If you leave it (another tab, minimising, closing the lid or leaving full screen), the test pauses and the clock stops. Come back to carry on.</div>`
          : `<div class="ut-warn"><b>Take the test in one go.</b> It opens full screen. Once you start, stay on it until you hand in. Switching to another tab or app, minimising, closing the lid, refreshing the page or leaving full screen <b>ends the test</b>: that attempt won't count, and your teacher sees that it was stopped. You can then start a new test with different questions.</div>`}
        ${choose ? `<div class="ut-calc" role="radiogroup" aria-label="Calculator"><label><input type="radio" name="calc" value="0" checked> Non-calculator</label><label><input type="radio" name="calc" value="1"> Calculator allowed</label></div>` : ""}
        ${nRev ? `<div class="ut-rev"><p><b>🔁 You have ${nRev} thing${nRev === 1 ? "" : "s"} to work on in this unit.</b> Going over them first is the quickest way to pick up marks.</p><button type="button" class="go" data-rev>Revise first</button></div>` : ""}
        <button type="button" class="${nRev ? "link ut-anyway" : "go"}" data-begin>${nRev ? "Start the test anyway" : "Start the test"}</button><div class="err" data-err role="alert"></div></section>`);
    { const rb = body.querySelector("[data-rev]"); if (rb) rb.onclick = () => revView(L, u); }
    body.querySelector("[data-begin]").onclick = async (e) => { const er = body.querySelector("[data-err]");
      const fs = await goFull(); if (!fs && narrow()) { er.textContent = "Make the window full size first (not split screen), then press Start."; return; }
      e.target.disabled = true; er.textContent = "Getting your questions…";
      try { const bank = await testBank(u.k), calc = choose && body.querySelector('input[name="calc"]:checked').value === "1", ids = u.ls.map((x) => x.id).filter((id) => bank.lessons[id]);
        if (!ids.length) throw new Error("none"); const items = buildTest(bank, ids, calc);
        const st = { v: 3, unit: u.k, name: u.name, calc, start: Date.now(), items, ans: items.map(() => []), at: items.map(() => 0), snap: null, fs, paused: 0 }; lsSet(tKey(u.k), st); testRun(L, u, st); }
      catch (x) { e.target.disabled = false; er.textContent = "Couldn't get the questions. Check you're online and try again."; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } };
  }
  // ---- taking a test in one go: full screen, and leaving it (tab, app, lid, refresh, full screen, split screen) ends it, or pauses it for students with rest breaks ----
  let RUN = null;
  const narrow = () => { try { const w = window.outerWidth; return screen.availWidth > 0 && w > 0 && w < screen.availWidth * 0.8; } catch (e) { return false; } }; // the browser window much narrower than the screen: split screen
  async function goFull() { const el = document.documentElement; if (!document.fullscreenEnabled || !el.requestFullscreen) return false; if (document.fullscreenElement) return true;
    try { await el.requestFullscreen(); return !!document.fullscreenElement; } catch (e) { return false; } }
  const elapsed = (st) => Date.now() - st.start - (st.paused || 0);
  function guard(L, u, st) {
    const on = (t, ev, f) => (t.addEventListener(ev, f), () => t.removeEventListener(ev, f)), offs = [];
    if (st.v !== 3) return { st, allow: false, done: false }; // tests started before the rule: as before
    const R = RUN = { st, allow: false, done: false, stop: (kind, why) => { if (R.done) return; R.done = true; offs.forEach((f) => f()); if (R.offs) R.offs(); RUN = null; clearInterval(R.tm);
      if (D.rest) { st.leftAt = Date.now(); st.why = why; lsSet(tKey(u.k), st); return testPaused(L, u, st); }
      st.why = why; lsSet(tKey(u.k), st); return testVoided(L, u, st, why); } };
    offs.push(on(document, "visibilitychange", () => { if (document.hidden) R.stop("away", "Left the page (another tab or app, minimised, or the lid closed)"); }));
    offs.push(on(document, "fullscreenchange", () => { if (st.fs && !document.fullscreenElement) R.stop("away", "Left full screen"); }));
    offs.push(on(window, "resize", () => { if (!st.fs && narrow()) R.stop("away", "Made the window smaller (split screen)"); }));
    offs.push(on(window, "pagehide", () => { st.why = "Closed or refreshed the page"; lsSet(tKey(u.k), st); }));
    return R;
  }
  function voidRec(st, why) { const ans = st.at.map((t, i) => (t ? i : -1)).filter((i) => i >= 0);
    return { unit: st.unit, unitName: st.name, why, reached: ans.length ? Math.max(...ans) + 1 : 0, answered: ans.length, of: st.items.length, secs: Math.round(elapsed(st) / 1000), started: st.start }; }
  async function sendVoids() { const q = lsGet("jw-voidq:" + myKey(), []); if (!q.length || me.parent) return; const left = [];
    for (const r of q) { try { const j = await post(Object.assign({ t: "utvoid", cls: me.cls, name: me.name, code: me.code }, r)); if (!j || !j.ok) left.push(r); } catch (e) { left.push(r); } }
    lsSet("jw-voidq:" + myKey(), left); }
  function voidIt(st, why) { // keeps a record (no score), and the questions count as seen so the next test is different
    lsSet("jw-voidq:" + myKey(), lsGet("jw-voidq:" + myKey(), []).concat([voidRec(st, why)]));
    lsSet(tHist(st.unit), lsGet(tHist(st.unit), []).concat([st.items.map((it) => it.key)]).slice(-4)); lsSet(tKey(st.unit), null);
    D.voids = (D.voids || []).concat([{ unit: st.unit, at: Date.now(), why }]); sendVoids(); }
  function testVoided(L, u, st, why) {
    voidIt(st, why); if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    const body = view(`${u.name}: test stopped`, "", `<section class="card ut-void"><h2>This attempt doesn't count</h2><p>The test stopped because: <b>${E(why)}</b>.</p><p>Unit tests have to be taken in one go, so this attempt has no score. Your teacher can see that it was stopped and when.</p><p>When you're ready, start a new test. It has different questions. Stay on it until you hand in.</p>
      <div class="ut-end"><button type="button" class="go" data-again>Start a new test</button><button type="button" class="link" data-all>All unit tests</button></div></section>`);
    body.querySelector("[data-again]").onclick = () => testStart(L, u); body.querySelector("[data-all]").onclick = () => testsView(L);
  }
  function testPaused(L, u, st) { // students with rest breaks: the clock stopped when they left
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    const body = view(`${u.name}: test paused`, "", `<section class="card ut-void rest"><h2>Your test is paused</h2><p>The clock stopped when you left the test. Your answers are saved.</p><p>It's on ${mmss(elapsed(st) / 1000 - (st.leftAt ? (Date.now() - st.leftAt) / 1000 : 0))}. Carry on when you're ready.</p>
      <div class="ut-end"><button type="button" class="go" data-carry>Carry on with the test</button><span class="err" data-err></span></div></section>`);
    body.querySelector("[data-carry]").onclick = async () => { const fs = await goFull(); if (!fs && narrow()) { body.querySelector("[data-err]").textContent = "Make the window full size first (not split screen)."; return; }
      if (st.leftAt) { st.paused = (st.paused || 0) + (Date.now() - st.leftAt); st.leftAt = 0; } st.fs = fs; st.why = ""; lsSet(tKey(u.k), st); testRun(L, u, st); };
  }
  const boxHTML = (p, id) => (p.t === "num" || p.t === "ex" || p.t === "ratio" ? `<input id="${id}" type="text" ${p.t === "ratio" ? "" : 'inputmode="decimal" '}autocomplete="off" placeholder="${p.t === "ratio" ? "e.g. 3 : 5" : "Answer"}">`
    : p.t === "yn" ? `<span class="ut-pick"><button type="button" data-v="true">Yes</button><button type="button" data-v="false">No</button></span>` : `<span class="ut-pick">${(p.o || []).map((o, k) => `<button type="button" data-v="${k}">${E(o)}</button>`).join("")}</span>`);
  const partsHTML = (ps, pre) => ps.map((p, j) => `<div class="ut-p${j === ps.length - 1 && ps.length > 1 && ps[0].sk ? " fin" : ""}" data-j="${j}">${p.l ? `<label for="${pre}-${j}">${E(p.l)}</label>` : ""}${boxHTML(p, `${pre}-${j}`)}</div>`).join("");
  function testRun(L, u, st) {
    const total = st.items.reduce((a, it) => a + it.m, 0), lim = TEST_MIN * 60;
    if (RUN) { RUN.allow = true; RUN.done = true; RUN = null; }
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
    const tick = () => { if (!app.contains(clock)) return clearInterval(tm); const s = elapsed(st) / 1000; clock.textContent = mmss(s);
      if (s >= lim) { bar.classList.add("over"); if (!st.snap) { st.snap = JSON.parse(JSON.stringify(st.ans)); keep(); } } };
    const tm = setInterval(tick, 1000); tick(); count(); const G = guard(L, u, st); G.tm = tm;
    if (st.v === 3) { // the menu, Home, Refresh and Sign out need a second press during the test
      let armed = null, tmo = 0; const warnEl = document.createElement("div"); warnEl.className = "ut-leave"; warnEl.setAttribute("role", "alert"); warnEl.hidden = true; bar.after(warnEl);
      const cap = (e) => { const t = e.target.closest && e.target.closest("[data-nav], .xview [data-back], [data-out], [data-reload]"); if (!t || !RUN) return;
        if (armed === t) { armed = null; return; } e.preventDefault(); e.stopImmediatePropagation(); armed = t; clearTimeout(tmo);
        warnEl.textContent = D.rest ? "Leaving pauses your test. Press it again to leave." : "Leaving ends your test and it won't count. Press it again to leave, or carry on with the test."; warnEl.hidden = false;
        tmo = setTimeout(() => { armed = null; warnEl.hidden = true; }, 5000); };
      app.addEventListener("click", cap, true); G.offs = () => app.removeEventListener("click", cap, true); }
    body.querySelector("[data-finish]").onclick = () => { const left = st.items.length - count(), er = body.querySelector("[data-ferr]");
      if (left && !er.dataset.sure) { er.dataset.sure = "1"; er.textContent = `${left} question${left === 1 ? " isn't" : "s aren't"} fully answered. Press again to hand in anyway.`; return; }
      clearInterval(tm); G.allow = true; G.done = true; if (G.offs) G.offs(); RUN = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); testFinish(L, u, st); };
  }
  async function testFinish(L, u, st) {
    const end = Date.now(), secs = Math.round(elapsed(st) / 1000), lim = TEST_MIN * 60, snap = st.snap || st.ans;
    const M = st.items.map((it, i) => markParts(it, st.ans[i])), marks = M.map((x) => x[0]), inTime = st.items.reduce((a, it, i) => a + markQ(it, snap[i]), 0), score = marks.reduce((a, b) => a + b, 0), max = st.items.reduce((a, it) => a + it.m, 0);
    const dg = st.items.map((it, i) => { const ps = partsOf(it), miss = it.v === "s" ? ps.findIndex((p, j) => j < ps.length - 1 && !M[i][1][j]) : -1; return [it.level, it.q.sp ? it.v : "", marks[i] === it.m ? 1 : 0, miss >= 0 ? ps[miss].sk || "" : "", it.key]; });
    const res = { unit: st.unit, unitName: st.name, score, max, inTime: secs > lim ? inTime : score, secs, calc: !!st.calc, dg,
      items: st.items.map((it, i) => ({ l: it.lid, o: it.q.lo, s: it.q.s, lv: it.level, v: it.q.sp ? it.v : "", m: it.m, got: marks[i], q: it.q.q, a: partsOf(it).map((p, j) => showAns(p, (st.ans[i] || [])[j])), r: partsOf(it).map(rightAns) })) };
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
          ${it.q.mk === "dep" && k !== "ok" ? `<p class="muted ut-dep">${it.q.p[it.q.d] && it.q.p[it.q.d].t === "choice" ? "The choice" : "The Yes/No"} mark only counts when the number that justifies it is right.</p>` : ""}${k !== "ok" ? `<div class="ut-how"><b>How to do it</b>${it.q.h ? `<p>${E(it.q.h)}</p>` : ""}${it.q.w ? `<p>${E(it.q.w)}</p>` : ""}${it.q.a ? `<p>${it.q.p[0] && it.q.p[0].t === "ex" ? "" : "Answer: "}${E(it.q.a)}</p>` : ""}</div>` : ""}</li>`; }).join("")}</ol>
      <div class="ut-end"><button type="button" class="go" data-again>Try another test</button><button type="button" class="link" data-all>All unit tests</button></div>`);
    body.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => openLesson(L.find((x) => x.id === b.dataset.open), "student")));
    body.querySelectorAll("[data-plan]").forEach((b) => (b.onclick = () => planView(L, u)));
    body.querySelector("[data-again]").onclick = () => testStart(L, u); body.querySelector("[data-all]").onclick = () => testsView(L);
  }
  function leftovers() { // a test still marked as running when the home page opens was closed or refreshed: it doesn't count (with rest breaks it waits, paused)
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!k || k.indexOf(`jw-test:${myKey()}:`) !== 0) continue; const st = lsGet(k, null);
      if (!st || st.v !== 3 || !st.items || !st.items.length) continue;
      if (D.rest) { if (!st.leftAt) { st.leftAt = Date.now(); st.why = st.why || "Closed or refreshed the page"; lsSet(k, st); } continue; }
      voidIt(st, st.why || "Closed or refreshed the page"); i = -1; }
    sendVoids(); }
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
      const t = pickType(), A = t.qs[rnd(t.qs.length)], sig = (q) => q.sp.map((p) => p.l.replace(/[£\d.,]+/g, "#")).join("|"), same = t.qs.filter((q) => q.q !== A.q && sig(q) === sig(A)), others = same.length ? same : t.qs.filter((q) => q.q !== A.q), B = others[rnd(others.length)], a = { q: A, v: "s", m: A.m }, b = { q: B, v: "p", m: B.m };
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
          out.innerHTML = `<div class="pv-help"><p>Not yet. On the last question you went: ${A.sp.map((p, j) => `${E(p.l.replace(/\s*\(.*?\)\s*$/, ""))} <b>${E(rightAns(A.sp[j]))}</b>`).join(" → ")}.</p><p>Try the same steps here.</p></div>`;
        } else { S.streak = 0; e.target.remove();
          out.innerHTML = `<div class="pv-help"><p>The answer is <b>${E(rightAns(B.p[0]))}</b>. The steps were: ${B.sp.map((p) => `${E(p.l.replace(/\s*\(.*?\)\s*$/, ""))} <b>${E(String(p.k || p.v))}</b>`).join(" → ")}.</p></div><div class="ut-end"><button type="button" class="go" data-more>Next pair</button></div>`; }
        const m = out.querySelector("[data-more]"), bk = out.querySelector("[data-back]"); if (m) m.onclick = pair; if (bk) bk.onclick = () => testsView(L); };
    };
    pair();
  }
  async function signOut() { const o = app.querySelector("[data-out]"); if (o) { o.disabled = true; o.textContent = "Signing out…"; } if (!me || !me.parent) { hsWrite("s", null); await SIGNIN.out(); } const wasParent = me && me.parent; me = null; D = null; access(wasParent ? "You've signed out." : "You've signed out. Lessons on this device are signed out too.", false, wasParent ? "parent" : "student"); }
  // ---- a lesson, opened inside this page: it shares the sign-in, so students and staff go straight in ----
  function idb() { return new Promise((ok) => { try { const r = indexedDB.open("jw-pages", 1); r.onupgradeneeded = () => r.result.createObjectStore("p"); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch (e) { ok(null); } }); }
  const idbGet = (d, k) => new Promise((ok) => { if (!d) return ok(null); try { const q = d.transaction("p").objectStore("p").get(k); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); } catch (e) { ok(null); } });
  const idbPut = (d, k, v) => { try { if (d) d.transaction("p", "readwrite").objectStore("p").put(v, k); } catch (e) { /* the page still opens */ } };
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
.mg-mix h2{margin:0;font-size:22px;color:#fff}.mg-mix p{margin:4px 0 0;color:#E3EEF0}.mg-mix .go{margin-left:auto;background:#F2B33D;color:#0B1F24}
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
.mg-qt{font-size:21px;font-weight:700;line-height:1.4;margin:0;color:var(--ink,#0B1F24)}
.mg-qh .mg-bars{width:96px}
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

  async function lessonHTML(id, onTry) {
    await pages; let v = PAGES[id]; const d = await idb(), c = await idbGet(d, id);
    if (!v) { try { const j = await get({ t: "lessonv", id }); if (j && j.ok) v = PAGES[id] = j.v; } catch (e) { /* use what we have */ } }
    if (c && c.html && v && c.v === v) return c.html;
    const ok = (t) => t && t.length > 1000 && t.indexOf("<html") >= 0 && t.indexOf("const BUILD") >= 0;
    if (GHF[id] && v && GHF[id].indexOf(v) >= 0) { // the quick way: Firebase Hosting
      try { const t = await within(fetch(GH + GHF[id]).then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); }), 25000); if (ok(t)) { idbPut(d, id, { v, html: t, at: Date.now() }); return t; } throw new Error("incomplete page"); }
      catch (e) { ghNote(e); }
    }
    // a whole class opening a lesson at once can make the script turn some away: try again, a little later each time, at a random moment
    let t = "";
    for (let i = 0; i < 4; i++) {
      if (i) { if (onTry) onTry(i); await new Promise((r) => setTimeout(r, 1500 * i + Math.random() * 2500 * i)); }
      try { t = await (await fetch(url + "?t=lessonsrc&id=" + encodeURIComponent(id))).text(); } catch (e) { t = ""; }
      if (ok(t)) break;
      t = "";
    }
    if (!t) { if (c && c.html) return c.html; throw new Error("empty page"); }
    idbPut(d, id, { v, html: t, at: Date.now() }); return t;
  }
  // a question's words from the lesson itself (for hand-ins that didn't keep them): practice tp-<colour>-<n>, L.O. activity a<n>-<colour>-<n>, exit ticket exA<n>
  const LQ = {};
  async function lessonQ(lesson, k) {
    const id = pid(lesson); let L = LQ[id];
    if (!L) { const t = await lessonHTML(id), i = t.indexOf("const L = "); if (i < 0) return null; // the lesson's data: one JSON object, on one line or many
      let d = 0, q = false, e = -1; for (let j = i + 10; j < t.length; j++) { const ch = t[j]; if (q) { if (ch === "\\") j++; else if (ch === '"') q = false; continue; } if (ch === '"') q = true; else if (ch === "{") d++; else if (ch === "}" && --d === 0) { e = j + 1; break; } }
      if (e < 0) return null; try { L = LQ[id] = JSON.parse(t.slice(i + 10, e)); } catch (er) { return null; } }
    const it = (x) => (!x ? null : Array.isArray(x) ? { q: x[1], a: x[2] } : { q: x.q, a: x.a });
    k = String(k || "").replace(/~.*$/, ""); let m;
    if ((m = k.match(/^tp-(\w+)-(\d+)$/))) return it(((L.tiered || {})[m[1]] || [])[+m[2]]);
    if ((m = k.match(/^a(\d+)-(\w+)-(\d+)$/))) { const c = (L.cycles || [])[+m[1]], t = c && (c.activity || {}).tiers; return it(t && (t[m[2]] || [])[+m[3]]); }
    if ((m = k.match(/^exA(\d+)$/))) return it((L.exitA || [])[+m[1]]);
    return null;
  }
  let openNow = null;
  async function openLesson(x, view) {
    if (!x) return; const id = pid(x.id);
    const ov = document.createElement("div"); ov.className = "lesson-ov";
    ov.innerHTML = `<div class="lesson-bar"><button type="button" data-back>← ${view === "teacher" ? "Back to the staff area" : "Back to my lessons"}</button><b>${x.relearn ? "Relearn · " : ""}${E(x.id)} · ${E(x.title || "")}</b><span class="sp"></span><span class="lmsg" data-lm>Opening…</span><button type="button" data-relesson title="If the lesson has stopped working: open it again. Your work is kept.">↻ Reload lesson</button></div><div class="lesson-host"></div>`;
    document.body.appendChild(ov); document.body.style.overflow = "hidden";
    let blob = ""; const close = () => { const f = ov.querySelector("iframe"); if (f) f.remove(); if (blob) setTimeout(() => URL.revokeObjectURL(blob), 2000); ov.remove(); document.body.style.overflow = ""; openNow = null; if (view !== "teacher" && me) reload(x.after); };
    ov.querySelector("[data-back]").onclick = close; openNow = close;
    ov.querySelector("[data-relesson]").onclick = () => { close(); openLesson(x, view); }; // the lesson keeps its work on this device after every change, so it comes straight back
    const lm = ov.querySelector("[data-lm]"), host = ov.querySelector(".lesson-host");
    host.innerHTML = `<div class="lesson-wait"><div class="lw-spin"></div><p data-lw>Opening the lesson…</p></div>`;
    try {
      const html = await lessonHTML(id, (i) => { const w = ov.querySelector("[data-lw]"); if (w) w.textContent = `The lesson is busy. Trying again (${i + 1} of 4)…`; }); host.innerHTML = ""; blob = URL.createObjectURL(new Blob([html], { type: "text/html" }));
      const f = document.createElement("iframe"); f.title = x.title || x.id; f.allow = "fullscreen; clipboard-write"; f.src = blob + (view === "teacher" ? "#teacher" : x.relearn ? "#student-relearn=" + encodeURIComponent(x.relearn) : x.q ? "#student-q=" + encodeURIComponent(x.q) : "#student");
      ov.querySelector(".lesson-host").appendChild(f); f.onload = () => { const m = ov.querySelector("[data-lm]"); if (m) m.textContent = ""; };
    } catch (e) { lm.textContent = ""; host.innerHTML = `<div class="lesson-wait"><p><b>The lesson didn't open.</b><br>Lots of people may be opening it at once. Wait a few seconds, then try again.</p><button type="button" class="primary" data-again>Try again</button></div>`;
      host.querySelector("[data-again]").onclick = () => { close(); openLesson(x, view); }; }
  }
  return { loading, lessonQ, brand: (px) => BRAND(px || 30), mark: (px) => MARK(px || 36), split, pwBox, relaunch, start, access, page, waitBar, get, post, E, when, day, lnum, first, openLesson, hsWrite, darkBtn, reloadBtn, pagesReady: () => pages.then(() => PAGES), catalogue: () => CAT, pid, inside, unitSort, diagGroup, revItems, revId };
})();
