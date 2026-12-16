// ---------- the staff area: the teacher (everything) and admins such as the head of department (read-only) ----------
const STAFF = (() => {
  const { E, when, day, lnum } = HOME, app = document.getElementById("app");
  const store = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* storage not available */ } };
  const read = (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  const key = () => read("jw-live-key"), user = () => read("jw-live-user");
  const setKey = (k, u) => { store("jw-live-key", k); store("jw-live-user", k ? u : ""); };
  const get = (q) => HOME.get(Object.assign({ user: user() }, q)), post = (b) => HOME.post(Object.assign({ user: user() }, b)); // every request says who's asking
  let S = null, tab = "", ROLE = "";
  const T = () => ROLE !== "leader"; // the owner and teachers can mark, send notes and set up classes (teachers only their own)
  const OWN = () => ROLE === "owner";
  const PERM = (k) => OWN() || ((S && S.perms) || []).includes(k); // what the school admin has let this person do
  const SUPPORT = () => !!(S && S.support), CO = () => !!(S && S.company) && !SUPPORT(); // the company: in its own school, or inside another (support)
  const roleName = () => SUPPORT() ? "Company (support)" : OWN() ? (S && S.admin ? "School admin" : "Owner") : ROLE === "teacher" ? "Teacher" : "Read-only";
  const nk = (c, n) => String(c || "").toUpperCase() + "|" + String(n || "").trim().toLowerCase();
  const firstLast = (n) => { const p = String(n).split(","); return p.length > 1 ? `${p[1].trim()} ${p[0].trim()}` : n; };

  async function open(msg, session) {
    if (session && session.key) setKey(session.key, session.user); // signed in on another page of the site today
    if (!key() || !user()) { if (!msg && !session) { HOME.page(`<section class="wait">Checking whether you're signed in…</section>`); const m = await SIGNIN.read(); if (m && m.staff && m.staff.key) return open("", m.staff); } return askKey(msg); }
    HOME.waitBar("Opening the staff area…", "staff");
    ANALYSIS.prefetch(key(), user()); // the department view loads at the same time
    try { const j = await get({ t: "staff", key: key() });
      if (!j.ok && /^school/.test(j.error || "") && window.__SC) { try { window.__SC = ""; sessionStorage.removeItem("jw-sc"); } catch (x) { /* this tab only */ } return open(); } // that school isn't open to you (support mode left behind): back to your own
      if (!j.ok) { setKey(""); HOME.hsWrite("staff", null); SIGNIN.staffOut(); return askKey("That username and key don't match. Try again."); } S = j; ROLE = j.role; store("jw-live-sk", j.live || ""); }
    catch (e) { return HOME.page(`<section class="card msg">${e.message === "old-script" ? "The live class script needs updating first: paste the new Code.gs and deploy a new version." : "Couldn't reach the live class script. Try again in a moment."} <button type="button" class="link" data-back>Back</button></section>`), (app.querySelector("[data-back]").onclick = () => HOME.access()); }
    HOME.hsWrite("staff", { user: S.user || user(), key: key(), role: ROLE, name: S.name, at: Date.now() }); // lessons opened from here know who you are
    let back = ""; try { const r = JSON.parse(sessionStorage.getItem("jw-reload") || "null"); sessionStorage.removeItem("jw-reload"); if (r && Date.now() - r.at < 120000) back = r.tab || ""; } catch (e) { /* none */ }
    show(tab || back || "home");
  }
  function askKey(msg) {
    HOME.split("staff", `<div class="access"><button type="button" class="link sp-back" data-back>Back to student sign-in</button><h1>Teachers and staff</h1><p class="sp-sub">Sign in with your username and key.</p><div class="note${msg ? " bad" : ""}" role="status">${E(msg || "")}</div><div class="signin"><label for="tu">Username</label><input id="tu" autocomplete="username" autocapitalize="none" spellcheck="false" value="${E(read("jw-live-user-last"))}">${HOME.pwBox("tk", "Key", 'autocomplete="current-password"')}<button type="button" class="go" data-go>Sign in</button><button type="button" class="link sp-forgot" data-forgot>Forgot your key?</button></div></div>`);
    app.querySelector("[data-forgot]").onclick = () => forgotKey(app.querySelector("#tu").value.trim().toLowerCase());
    const u = app.querySelector("#tu"), i = app.querySelector("#tk"); (u.value ? i : u).focus();
    const go = async () => { if (!u.value.trim()) return u.focus(); if (!i.value.trim()) return i.focus();
      const un = u.value.trim().toLowerCase(), k = i.value.trim(); app.querySelector("[data-go]").disabled = true; const done = HOME.loading(["Loading…", "Ready to succeed?", "Opening the staff area…", "Nearly there…"]);
      try { const j = await HOME.get({ t: "whoami", user: un, key: k }); if (!j.ok) { done(); app.querySelector("[data-go]").disabled = false; return askKey("That username and key don't match. Try again."); } setKey(k, j.user || un); store("jw-live-user-last", j.user || un); SIGNIN.staff(j.user || un, k); await open(); done(); }
      catch (e) { done(); app.querySelector("[data-go]").disabled = false; askKey(e.message === "old-script" ? "The live class script needs updating first." : "Couldn't reach the live class script. Try again in a moment."); } };
    app.querySelector("[data-go]").onclick = go; [u, i].forEach((x) => x.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); })); app.querySelector("[data-back]").onclick = () => HOME.access();
  }
  // a teacher or leader who has forgotten their key: a reset code by email, then they choose a new key
  const KEYRULE = "At least 8 characters, with letters and numbers.";
  const keyOK = (k) => k.length >= 8 && /[a-z]/i.test(k) && /[0-9]/.test(k);
  function forgotKey(un, sent) {
    HOME.split("staff", `<div class="access"><button type="button" class="link sp-back" data-back>Back to sign in</button><h1>Forgot your key?</h1><div class="note" data-n>${sent ? "If that username has an email address saved, a 6-digit reset code is on its way. It works for 15 minutes; check your junk folder too." : "Type your username. We'll email a reset code to the address the owner saved for you."}</div>
      <div class="signin"><label for="fu">Username</label><input id="fu" autocapitalize="none" spellcheck="false" value="${E(un || "")}"${sent ? " readonly" : ""}>
      ${sent ? `<label for="ft">Reset code from the email</label><input id="ft" inputmode="numeric" autocomplete="one-time-code" maxlength="6"><label for="fk">New key</label><input id="fk" type="password" autocomplete="new-password"><label for="fk2">New key again</label><input id="fk2" type="password" autocomplete="new-password"><div class="muted" style="font-size:14px">${KEYRULE}</div><button type="button" class="go" data-set>Set my new key</button><button type="button" class="link" data-again>Send another code</button>` : `<button type="button" class="go" data-send>Email me a reset code</button>`}
      </div></div>`);
    const n = app.querySelector("[data-n]"), u = app.querySelector("#fu"); app.querySelector("[data-back]").onclick = () => askKey();
    if (!sent) { u.focus(); const send = async () => { const v = u.value.trim().toLowerCase(); if (!v) return u.focus(); n.textContent = "Sending…";
        try { const j = await HOME.post({ t: "sforgot", user: v }); if (!j.ok) throw new Error(j.error === "unknown" ? "The live class script needs updating first." : "Couldn't send. Try again."); forgotKey(v, true); } catch (e) { n.className = "note bad"; n.textContent = e.message; } };
      app.querySelector("[data-send]").onclick = send; u.onkeydown = (e) => { if (e.key === "Enter") send(); }; return; }
    const t = app.querySelector("#ft"), k1 = app.querySelector("#fk"), k2 = app.querySelector("#fk2"); t.focus();
    app.querySelector("[data-again]").onclick = () => forgotKey(un);
    const set = async () => { const tok = t.value.replace(/\D/g, ""), k = k1.value;
      if (tok.length !== 6) { n.className = "note bad"; n.textContent = "Type the 6-digit code from the email."; return t.focus(); }
      if (!keyOK(k)) { n.className = "note bad"; n.textContent = KEYRULE; return k1.focus(); }
      if (k !== k2.value) { n.className = "note bad"; n.textContent = "The two keys don't match."; return k2.focus(); }
      n.className = "note"; n.textContent = "Saving…";
      try { const j = await HOME.post({ t: "sreset", user: un, token: tok, newKey: k });
        if (!j.ok) { n.className = "note bad"; n.textContent = j.error === "wrong" ? `That code isn't right. ${j.left} ${j.left === 1 ? "try" : "tries"} left.` : j.error === "weak" ? KEYRULE : "That code has run out. Press Send another code."; return; }
        setKey(k, j.user || un); store("jw-live-user-last", j.user || un); SIGNIN.staff(j.user || un, k); open(); }
      catch (e) { n.className = "note bad"; n.textContent = "Couldn't reach the live class script. Try again."; } };
    app.querySelector("[data-set]").onclick = set; [t, k1, k2].forEach((x) => x.addEventListener("keydown", (e) => { if (e.key === "Enter") set(); }));
  }
  // a teacher or leader changes their own key (the owner's key is the teacher key in the live class script)
  function myKeyBox(forced) {
    const ov = document.createElement("div"); ov.className = "kb-ov"; ov.innerHTML = `<section class="card signin narrow" role="dialog" aria-label="Change my key"><h2>${forced ? "Choose your own key" : "Change my key"}</h2><div class="note" data-n>${forced ? "Your key was set by the owner. Choose your own now: only you will know it." : "Only you know your key: it's kept scrambled, so not even the owner can see it."}</div>
      <label for="mk0">Current key</label><input id="mk0" type="password" autocomplete="current-password"><label for="mk1">New key</label><input id="mk1" type="password" autocomplete="new-password"><label for="mk2">New key again</label><input id="mk2" type="password" autocomplete="new-password"><div class="muted" style="font-size:14px">${KEYRULE}</div>
      <button type="button" class="go" data-ok>Save my new key</button><button type="button" class="link" data-x>${forced ? "Later" : "Cancel"}</button></section>`;
    document.body.appendChild(ov); const n = ov.querySelector("[data-n]"), [k0, k1, k2] = ["#mk0", "#mk1", "#mk2"].map((q) => ov.querySelector(q)); k0.focus();
    ov.querySelector("[data-x]").onclick = () => ov.remove();
    const save = async () => { const k = k1.value;
      if (k0.value !== key()) { n.className = "note bad"; n.textContent = "Your current key isn't right."; return k0.focus(); }
      if (!keyOK(k)) { n.className = "note bad"; n.textContent = KEYRULE; return k1.focus(); }
      if (k !== k2.value) { n.className = "note bad"; n.textContent = "The two new keys don't match."; return k2.focus(); }
      n.className = "note"; n.textContent = "Saving…";
      try { const j = await post({ t: "mykey", key: key(), newKey: k }); if (!j.ok) throw new Error(j.error === "same" ? "That's the key you have now. Choose a different one." : j.error === "weak" ? KEYRULE : j.error === "unknown" ? "The live class script needs updating first." : "Couldn't save. Try again.");
        setKey(k, user()); SIGNIN.staff(user(), k); HOME.hsWrite("staff", { user: S.user || user(), key: k, role: ROLE, name: S.name, at: Date.now() }); S.mustChange = false;
        ov.querySelector("section").innerHTML = `<h2>✓ Key changed</h2><p>Use your new key next time you sign in, on any device.</p><button type="button" class="go" data-x>Done</button>`; ov.querySelector("[data-x]").onclick = () => { ov.remove(); show(tab); }; }
      catch (e) { n.className = "note bad"; n.textContent = e.message; } };
    ov.querySelector("[data-ok]").onclick = save; [k0, k1, k2].forEach((x) => x.addEventListener("keydown", (e) => { if (e.key === "Enter") save(); }));
  }
  async function refresh() { try { const j = await get({ t: "staff", key: key() }); if (j.ok) { S = j; store("jw-live-sk", j.live || ""); } } catch (e) { /* keep */ } }
  // the side menu, in groups (set-up is the owner's only); TABS is every page in it
  const NAVG = () => [
    ["", [["home", "Home"], ...(T() ? [["teach", "Teach a lesson"]] : [])]],
    ["Marking and feedback", [...(T() ? [["mark", "To mark", T() ? waiting().length + stuckOpen().length + fixToMark().length : 0]] : []), ["due", "Outstanding work"], ["notes", "Notes to students"]]],
    ["Classes and students", [["shelf", T() ? "Books" : "Bookshelf"], ...(T() || PERM("students") ? [["students", "Students"]] : []), ["dept", "Class analysis"], ["tests", "Unit tests"], ["gap", "Mind the Gap"], ["visits", "Sign-ins"], ["leave", "Leaving lessons"]]],
    ...(OWN() ? [["Set-up", [["lessons", "Lessons"], ["access", "Staff accounts"], ["perms", "Permissions"], ["settings", "Settings"], ["school", "School"], ["health", "Health"]]]] : []),
    ...(CO() ? [["Company", [["company", "Schools"]]]] : [])];
  const TABS = () => NAVG().flatMap((g) => g[1]);
  const navCount = () => { const b = app.querySelector('.side [data-t="mark"]'); if (!b || !T()) return; const n = waiting().length + stuckOpen().length + fixToMark().length; let c = b.querySelector(".snc");
    if (!n) { if (c) c.remove(); return; } if (!c) { c = document.createElement("span"); c.className = "snc"; b.appendChild(c); } c.textContent = n; };
  const SICON = { home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', teach: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>', mark: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    due: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', notes: '<path d="M5 4h14v12l-4 4H5z"/><path d="M15 20v-4h4"/>', shelf: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
    students: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.9.8 3.1 2.6 3.5 5.2"/>', dept: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    tests: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>', leave: '<rect x="3" y="4" width="13" height="16" rx="2"/><path d="M12 12h9M18 9l3 3-3 3"/>', gap: '<path d="M3 7h5M16 7h5M3 17h18"/><path d="M8 7a4 4 0 0 0 8 0"/>', visits: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', lessons: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', access: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
    perms: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', school: '<path d="M3 10l9-6 9 6M5 10v10h14V10M10 20v-5h4v5"/>', company: '<path d="M4 21V5l8-3 8 3v16M9 21v-4h6v4M8 8h2M14 8h2M8 12h2M14 12h2"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>', health: '<path d="M3 12h4l3-7 4 14 3-7h4"/>' };
  const waiting = () => []; // book questions were retired (15 Dec 2026): what was handed in stays in the records sheet
  const stuckOpen = () => (S.stuck || []).filter((x) => x.status === "open");
  function show(t, blank) { // blank: just the page frame (the student view fills it)
    tab = t; window.__jwTab = t; // a Refresh comes back to this tab
    const nav = NAVG().map(([h, items]) => `${h ? `<div class="sgrp">${E(h)}</div>` : ""}${items.map(([k, l, n]) => `<button type="button" data-t="${k}"${k === tab ? ' aria-current="page"' : ""}><svg class="sni" viewBox="0 0 24 24" aria-hidden="true">${SICON[k] || ""}</svg><span class="snl">${E(l)}</span>${n ? `<span class="snc">${n}</span>` : ""}</button>`).join("")}`).join("");
    app.innerHTML = `<div class="shell sh-staff"><aside class="side"><div class="logo">${HOME.mark(36)}<span class="sh-wm"><span class="wm">Succeed<sup>Ed</sup></span><span class="sh-tag">${E((S && S.school) || "Staff area")}</span></span></div><nav aria-label="Staff area">${nav}</nav>
      <div class="sfoot"><b>${E(OWN() ? (S.user || "Owner") : S.name)}</b><small>${roleName()}</small><div class="sbtns">${HOME.reloadBtn()}${HOME.darkBtn()}</div>${OWN() ? "" : `<button type="button" class="ghost out sh-key" data-mykey>My key</button>`}<button type="button" class="ghost out" data-off>Sign out</button></div></aside>
      <div class="mainw">${SUPPORT() ? `<div class="kb-warn sup-bar">You're inside <b>${E(S.school || "another school")}</b> as the company. Every change you make here is logged, and the school's admin can see it. <button type="button" class="link" data-unsup>Back to my school</button></div>` : ""}${!OWN() && S.mustChange ? `<div class="kb-warn">Your key was set by the owner. <button type="button" class="link" data-mykey2>Choose your own key</button></div>` : ""}<main class="wide" data-main></main><footer>© J. Wilkinson 2026 · All rights reserved · version ${E(window.JWBUILT || "")}</footer></div></div>`;
    app.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => show(b.dataset.t)));
    const mk = app.querySelector("[data-mykey]"); if (mk) mk.onclick = () => myKeyBox(false);
    const us = app.querySelector("[data-unsup]"); if (us) us.onclick = () => enterSchool("");
    const mk2 = app.querySelector("[data-mykey2]"); if (mk2) mk2.onclick = () => myKeyBox(true);
    app.querySelector("[data-off]").onclick = async (e) => { e.target.disabled = true; HOME.hsWrite("staff", null); await SIGNIN.staffOut(); setKey(""); S = null; tab = ""; HOME.access("You've signed out of the staff area, on every page of the site."); };
    const m = app.querySelector("[data-main]");
    if (!TABS().some(([k]) => k === t)) t = tab = "home";
    if (blank) return;
    ({ home: () => homeTab(m), teach: () => teachTab(m), dept: () => ANALYSIS.mount(m, key(), S, user()), due: () => DUE.mount(m, { get, post, key, own: OWN }), mark: () => marking(m), shelf: () => booksTab(m), perms: () => permsTab(m), school: () => schoolTab(m), company: () => companyTab(m), notes: () => notesTab(m), tests: () => testsTab(m), gap: () => ANALYSIS.gapTab(m, { key: key(), user: user(), classes: Object.keys(S.classes || {}), canEdit: T() || OWN(), canThr: OWN() || (T() && PERM("set:gap") && !((S.settings || {}).locks || {}).gap), open: (cls, name) => ANALYSIS.student(m, cls, name, { key: key(), user: user(), staff: S, back: () => show("gap") }) }), leave: () => leaveTab(m), visits: () => visitsTab(m), lessons: () => lessonsTab(m), students: () => studentsTab(m), access: () => accessTab(m), settings: () => settingsTab(m), health: () => healthTab(m) })[t]();
  }
  // the bookshelf, opened on one class or with a name searched (set after it draws, so books.js, which every lesson carries, is unchanged)
  const books = (o) => { o = o || {}; if (o.cls) BK.cls = o.cls; BK.q = o.q || ""; show("shelf"); };

  // ---- Books: one class at a time, inside the staff area, from the data fetched at sign-in (no loading page) ----
  // Each student: their latest lesson handed in or not, a square per lesson in the book, right first time over their last five lessons,
  // what needs you (each one opens the place you mark it), then Open book and Profile.
  const BK = { cls: "", unit: "", sort: "az", q: "" };
  (() => { const st = document.createElement("style"); st.textContent = `
.bkt-top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;margin:0 0 20px}.bkt-top h1{font-size:38px;line-height:1.1;margin:0}.bkt-top p{margin:12px 0 0;color:#4F6267;max-width:720px}
.bkt-acts{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.bkt-acts .sh-find{height:44px;min-width:250px}
.bkt-btn{min-height:44px;padding:0 16px;border-radius:10px;border:1.5px solid #0F3D45;background:#fff;color:#0F3D45;font-weight:600;font-size:14.5px;font-family:inherit;cursor:pointer}.bkt-btn:hover{background:#E7F0F1}
.bkt-bar{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0 0 16px}.bkt-bar .sp{flex:1}
.bkt-tabs{display:flex;flex-wrap:wrap;gap:6px;padding:4px;background:#fff;border:1px solid #DCE3E5;border-radius:12px}.bkt-tabs button{border:0;background:transparent;padding:8px 16px;border-radius:9px;font-weight:600;font-size:15px;font-family:inherit;color:#0F3D45;cursor:pointer}.bkt-tabs button span{font-weight:400;color:#4F6267;margin-left:4px}.bkt-tabs button[aria-pressed=true]{background:#0F3D45;color:#fff}.bkt-tabs button[aria-pressed=true] span{color:#C9DDE0}
.bkt-unit{min-height:44px;padding:0 12px;border:1.5px solid #C9D3D6;border-radius:10px;background:#fff;font-weight:500;font-size:15px;font-family:inherit;color:#0B1F24}
.bkt-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 16px}.bkt-tile{display:flex;flex-direction:column;gap:3px;padding:14px 16px;background:#fff;border:1px solid #DCE3E5;border-radius:12px}.bkt-tile span{font-size:13px;color:#4F6267}.bkt-tile b{font-size:24px;line-height:1.2}.bkt-tile b.low{color:#B0362A}.bkt-tile small{font-size:12.5px;color:#33464B}
.bkt-card{background:#fff;border:1px solid #DCE3E5;border-radius:12px;overflow:hidden}.bkt-ch{display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:14px 20px}.bkt-ch h2{margin:0;font-size:18px}.bkt-ch .sp{flex:1}.bkt-ch .muted{font-size:14px}
.bkt-sort{display:flex;border:1.5px solid #C9D3D6;border-radius:9px;overflow:hidden}.bkt-sort button{border:0;background:#fff;padding:7px 12px;font-weight:600;font-size:13.5px;font-family:inherit;color:#0F3D45;cursor:pointer}.bkt-sort button[aria-pressed=true]{background:#0F3D45;color:#fff}
.bkt-row{display:grid;grid-template-columns:minmax(170px,1.3fr) 130px 150px 160px minmax(150px,1fr) 214px;align-items:center;gap:14px;padding:12px 20px;border-top:1px solid #E6EDEE}.bkt-row.hd{padding:8px 20px;background:#F6F9F9;font-size:12.5px;color:#4F6267}
.bkt-nm{font-size:15.5px;font-weight:600;color:#0B1F24;background:none;border:0;padding:0;text-align:left;cursor:pointer;font-family:inherit}.bkt-nm:hover{text-decoration:underline}.bkt-nm small{display:block;font-weight:400;font-size:12.5px;color:#4F6267}
.bkt-st{font-size:13px;font-weight:600;padding:3px 9px;border-radius:999px;white-space:nowrap}.bkt-st.y{background:#E6F4EC;color:#1F6B45}.bkt-st.n{background:#FBE9E6;color:#B0362A}
.bkt-sq{display:flex;flex-wrap:wrap;gap:4px}.bkt-sq i{width:14px;height:14px;border-radius:4px;box-sizing:border-box;background:#0F3D45}.bkt-sq i.no{background:transparent;border:2px dashed #9FB3B7}
.bkt-rf{display:flex;align-items:center;gap:10px}.bkt-rf b{font-size:15px}.bkt-rf b.low{color:#B0362A}.bkt-rf .none{color:#8A9A9E}
.bkt-need{display:flex;flex-wrap:wrap;gap:6px}.bkt-need button,.bkt-need span{font-weight:600;font-size:12.5px;font-family:inherit;padding:4px 10px;border-radius:999px;border:0;background:#FDF3DC;color:#7A5000;white-space:nowrap}.bkt-need button{cursor:pointer}.bkt-need button:hover{background:#F8E3B0;text-decoration:underline}.bkt-need button.bad{background:#FBE9E6;color:#B0362A}.bkt-need .wait{background:#EEF2F3;color:#4A5F64}.bkt-need .nothing{background:none;color:#8A9A9E;font-weight:400;padding:4px 0}
.bkt-go{display:flex;gap:8px;justify-content:flex-end}.bkt-go button{min-height:38px;padding:0 14px;border-radius:8px;font-weight:600;font-size:14px;font-family:inherit;cursor:pointer;border:1.5px solid #0F3D45;background:#fff;color:#0F3D45;white-space:nowrap}.bkt-go button.solid{background:#0F3D45;color:#fff;border-color:#0F3D45}
.bkt-foot{padding:12px 20px;border-top:1px solid #E6EDEE;font-size:13.5px;color:#4F6267}
@media(max-width:1100px){.bkt-row{grid-template-columns:minmax(150px,1fr) 120px 140px 214px}.bkt-row>:nth-child(3),.bkt-row>:nth-child(5){display:none}.bkt-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}`; document.head.appendChild(st); })();
  const rfOf = (st) => { const q = (st && st.qs) || [], t = q.filter((x) => x.r); return t.length ? Math.round((100 * t.filter((x) => x.r === 1).length) / t.length) : null; };
  const medOf = (a) => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };
  const sparkOf = (v, low) => { if (v.length < 2) return `<svg width="96" height="28" aria-hidden="true"></svg>`; const W = 96, H = 28, x = (i) => 4 + (i * (W - 8)) / (v.length - 1), y = (p) => H - 4 - ((H - 8) * p) / 100;
    return `<svg width="${W}" height="${H}" role="img" aria-label="Right first time, last ${v.length} lessons: ${v.join("%, ")}%"><polyline points="${v.map((p, i) => x(i) + "," + y(p)).join(" ")}" fill="none" stroke="#9FB3B7" stroke-width="1.8"></polyline>${v.map((p, i) => `<circle cx="${x(i)}" cy="${y(p)}" r="${i === v.length - 1 ? 3.5 : 2.2}" fill="${i === v.length - 1 && low ? "#B0362A" : "#0F3D45"}"></circle>`).join("")}</svg>`; };
  async function booksTab(m) {
    let A = ANALYSIS.peek ? ANALYSIS.peek() : null;
    if (!A) { m.innerHTML = `<div class="bkt-top"><div><h1>Books</h1><div class="sh-rule"></div></div></div><p class="muted">Getting the classes' work…</p>`; A = await ANALYSIS.data(key(), user()); if (!m.isConnected || tab !== "shelf") return; }
    if (!A) { m.innerHTML = `<div class="bkt-top"><div><h1>Books</h1><div class="sh-rule"></div></div></div><section class="card msg">Couldn't load the classes' work. Try Refresh.</section>`; return; }
    const classes = Object.keys(A.classes || {}).sort(); if (!classes.includes(BK.cls)) BK.cls = classes[0] || "";
    const allCh = (A.chapters || []).filter((x) => x.handed);
    const back = () => { document.querySelectorAll(".bk-ov").forEach((x) => x.remove()); refresh().then(() => { tab = "shelf"; show("shelf"); }); };
    // what needs you, for one student: each kind once, with how many, opening the oldest
    const needs = (c, n) => { if (!T()) return [];
      const me = (x) => x.cls === c && nk(x.cls, x.name) === nk(c, n), out = [];
      const pr = practiceToMark(A).filter(me); if (pr.length) out.push({ t: `${pr.length} to mark`, x: pr[0], go: "prac", bad: false, n: pr.length });
      const fx = fixToMark().filter(me), by = (k) => fx.filter((x) => x.kind === k);
      [["fixans", (k) => `${k} fix${k === 1 ? "" : "es"} to mark`], ["redoans", (k) => `${k} redone to mark`], ["reply", (k) => `${k} repl${k === 1 ? "y" : "ies"} to read`], ["skip", () => "Asked to skip"]].forEach(([k, l]) => { const a = by(k); if (a.length) out.push({ t: l(a.length), x: a[0], go: k, n: a.length }); });
      const bq = waiting().filter(me); if (bq.length) out.push({ t: `${bq.length} book question${bq.length === 1 ? "" : "s"}`, x: bq[0], go: "bq", n: bq.length });
      const sk = stuckOpen().filter(me); if (sk.length) out.push({ t: "Stuck on practice", x: sk[0], go: "stuck", bad: true, n: sk.length });
      return out; };
    const draw = () => {
      const q = BK.q.trim().toLowerCase(), names = (A.classes[BK.cls] || []).slice();
      const units = [...new Set(allCh.filter((x) => x.cls === BK.cls).map((x) => x.unit))].sort((a, b) => lnum(a) - lnum(b));
      const latestCh = allCh.filter((x) => x.cls === BK.cls).sort((a, b) => b.at - a.at)[0];
      if (!units.includes(BK.unit)) BK.unit = latestCh ? latestCh.unit : units[units.length - 1] || "";
      const uch = allCh.filter((x) => x.cls === BK.cls && x.unit === BK.unit), uTitle = (uch[0] && uch[0].unitTitle) || "";
      const lessons = [...new Set(uch.map((x) => x.lesson))].sort((a, b) => lnum(a) - lnum(b)), last = uch.slice().sort((a, b) => b.at - a.at)[0], L = last && last.lesson;
      const rows = names.map((n) => { const mine = uch.filter((x) => nk(x.cls, x.name) === nk(BK.cls, n)), has = new Set(mine.map((x) => x.lesson));
        const byL = lessons.map((l) => { const ch = mine.filter((x) => x.lesson === l).sort((a, b) => b.at - a.at)[0]; return ch ? rfOf(ch.stats) : null; }).filter((v) => v !== null), v5 = byL.slice(-5);
        const lastP = L && has.has(L) ? (() => { const ch = mine.filter((x) => x.lesson === L).sort((a, b) => b.at - a.at)[0]; return rfOf(ch.stats); })() : null;
        const prev = byL.slice(0, -1), usual = medOf(prev), low = lastP !== null && usual !== null && lastP < usual - 10, nd = needs(BK.cls, n);
        return { n, has, in: !!(L && has.has(L)), v5, lastP, low, nd }; });
      const pcts = rows.filter((r) => r.lastP !== null).map((r) => r.lastP), med = medOf(pcts), hd = rows.filter((r) => r.in).length, ndAll = rows.reduce((a, r) => a + r.nd.reduce((b, x) => b + (x.n || 1), 0), 0);
      const ndKinds = {}; rows.forEach((r) => r.nd.forEach((x) => (ndKinds[x.go] = (ndKinds[x.go] || 0) + (x.n || 1))));
      let shown = rows; if (BK.sort === "need") shown = rows.slice().sort((a, b) => b.nd.length - a.nd.length || a.n.localeCompare(b.n)); else if (BK.sort === "out") shown = rows.slice().sort((a, b) => a.in - b.in || a.n.localeCompare(b.n)); else if (BK.sort === "low") shown = rows.slice().sort((a, b) => (a.lastP === null ? 999 : a.lastP) - (b.lastP === null ? 999 : b.lastP) || a.n.localeCompare(b.n)); else shown = rows.slice().sort((a, b) => a.n.localeCompare(b.n));
      // a search looks in every class
      let found = null; if (q) { found = []; classes.forEach((c) => (A.classes[c] || []).forEach((n) => { if (n.toLowerCase().includes(q) || firstLast(n).toLowerCase().includes(q)) found.push({ c, n }); })); }
      const hf = (c, n) => { try { const x = ANALYSIS.homeFlag && ANALYSIS.homeFlag(c, n); return x && x.flag ? `<small class="bkt-home" title="Right first time: ${x.inR}% in school, ${x.outR}% out of hours (class's usual gap ${x.norm > 0 ? "+" : ""}${x.norm} points)">Much better out of hours</small>` : ""; } catch (e) { return ""; } };
      const rowHTML = (r, c) => `<div class="bkt-row"><button type="button" class="bkt-nm" data-prof="${E(c)}|${E(r.n)}">${E(r.n)}${c !== BK.cls ? `<small>${E(c)}</small>` : ""}${hf(c, r.n)}</button>
          <div>${L && !r.nos ? `<span class="bkt-st ${r.in ? "y" : "n"}">${r.in ? "Handed in" : "Not handed in"}</span>` : ""}</div>
          <div class="bkt-sq" aria-label="Lessons in the book">${lessons.map((l) => `<i class="${r.has.has(l) ? "" : "no"}" title="${E(l)}: ${r.has.has(l) ? "handed in" : "not handed in"}"></i>`).join("")}</div>
          <div class="bkt-rf">${sparkOf(r.v5, r.low)}${r.lastP !== null ? `<b class="${r.low ? "low" : ""}">${r.lastP}%</b>` : `<span class="none">–</span>`}</div>
          <div class="bkt-need">${r.nd.length ? r.nd.map((x, i) => `<button type="button" class="${x.bad ? "bad" : ""}" data-need="${E(c)}|${E(r.n)}|${i}" title="Open it to mark">${E(x.t)}</button>`).join("") : `<span class="nothing">Nothing</span>`}</div>
          <div class="bkt-go"><button type="button" class="solid" data-book="${E(c)}|${E(r.n)}">Open book</button><button type="button" data-prof="${E(c)}|${E(r.n)}">Profile</button></div></div>`;
      const head = `<div class="bkt-row hd"><span>Student</span><span>Latest lesson</span><span>Lessons in the book</span><span>Right first time</span><span>Needs you</span><span></span></div>`;
      m.innerHTML = `<div class="bkt-top"><div><h1>Books</h1><div class="sh-rule"></div><p>Every student's book for the unit. Open a book to see the lessons, or their profile for everything they've done.</p></div>
          <div class="bkt-acts"><label class="sh-find"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" placeholder="Find a student" aria-label="Find a student" data-bq value="${E(BK.q)}"></label>${T() ? `<button type="button" class="bkt-btn" data-adm="lists">Class lists</button><button type="button" class="bkt-btn" data-adm="codes">Book codes</button>` : ""}</div></div>
        ${classes.length ? "" : `<section class="card msg">No classes yet. ${T() ? "Add them in Class lists." : ""}</section>`}
        ${found ? `<div class="bkt-card"><div class="bkt-ch"><h2>Students matching “${E(BK.q)}”</h2><span class="muted">${found.length} in all your classes</span></div>${found.length ? head : `<div class="bkt-foot">Nobody matches. Check the spelling, or try their surname.</div>`}</div>` : `
        <div class="bkt-bar"><div class="bkt-tabs" role="group" aria-label="Class">${classes.map((c) => `<button type="button" data-cls="${E(c)}" aria-pressed="${c === BK.cls}">${E(c)}<span>${(A.classes[c] || []).length}</span></button>`).join("")}</div><span class="sp"></span>
          ${units.length ? `<select class="bkt-unit" data-unit aria-label="Unit">${units.map((u) => { const t = (allCh.find((x) => x.unit === u) || {}).unitTitle || ""; return `<option value="${E(u)}"${u === BK.unit ? " selected" : ""}>${E(String(u).replace(/^U(\d+)$/i, "Unit $1"))}${t ? ": " + E(t) : ""}</option>`; }).join("")}</select>` : ""}</div>
        <div class="bkt-tiles"><div class="bkt-tile"><span>Latest lesson</span><b>${L ? E(L) : "–"}</b><small>${L ? `${E(last.title || "")}${last.at ? ", " + E(new Date(last.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })) : ""}` : "Nothing handed in yet"}</small></div>
          <div class="bkt-tile"><span>Handed in</span><b class="${L && hd < names.length ? "low" : ""}">${L ? `${hd} of ${names.length}` : "–"}</b><small>${L ? (hd < names.length ? `${names.length - hd} still to hand it in` : "Everyone") : ""}</small></div>
          <div class="bkt-tile"><span>Right first time</span><b>${med === null ? "–" : med + "%"}</b><small>${L ? `Class middle score in ${E(L)}` : ""}</small></div>
          <div class="bkt-tile"><span>Needs you</span><b>${T() ? ndAll : "–"}</b><small>${T() ? ([ndKinds.prac ? `${ndKinds.prac} practice to mark` : "", ndKinds.fixans || ndKinds.redoans ? `${(ndKinds.fixans || 0) + (ndKinds.redoans || 0)} fix${(ndKinds.fixans || 0) + (ndKinds.redoans || 0) === 1 ? "" : "es"} waiting` : "", ndKinds.bq ? `${ndKinds.bq} book question${ndKinds.bq === 1 ? "" : "s"}` : "", ndKinds.reply ? `${ndKinds.reply} repl${ndKinds.reply === 1 ? "y" : "ies"}` : "", ndKinds.stuck ? `${ndKinds.stuck} stuck` : ""].filter(Boolean).join(", ") || "Nothing waiting") : "Read-only"}</small></div></div>
        <div class="bkt-card"><div class="bkt-ch"><h2>${E(BK.cls)}</h2><span class="muted">${names.length} student${names.length === 1 ? "" : "s"}</span><span class="sp"></span><span class="muted">Show first</span>
          <div class="bkt-sort" role="group" aria-label="Order">${[["az", "A to Z"], ...(T() ? [["need", "Needs you"]] : []), ["out", "Not handed in"], ["low", "Lowest score"]].map(([k, l]) => `<button type="button" data-sort="${k}" aria-pressed="${BK.sort === k}">${l}</button>`).join("")}</div></div>
          ${names.length ? head + shown.map((r) => rowHTML(r, BK.cls)).join("") : `<div class="bkt-foot">No students in this class yet.</div>`}</div>`}`;
      if (found && found.length) { const card = m.querySelector(".bkt-card"); card.insertAdjacentHTML("beforeend", found.map(({ c, n }) => { const mine = allCh.filter((x) => x.cls === c && nk(x.cls, x.name) === nk(c, n)), has = new Set(mine.filter((x) => x.unit === BK.unit).map((x) => x.lesson));
          return rowHTML({ nos: true, n, has, in: false, v5: mine.sort((a, b) => a.at - b.at).map((x) => rfOf(x.stats)).filter((v) => v !== null).slice(-5), lastP: null, low: false, nd: needs(c, n) }, c); }).join("")); }
      // what each button does
      const inp = m.querySelector("[data-bq]"); inp.oninput = () => { BK.q = inp.value; const pos = inp.selectionStart; draw(); const i2 = m.querySelector("[data-bq]"); i2.focus(); try { i2.setSelectionRange(pos, pos); } catch (e) { /* not a text box */ } };
      m.querySelectorAll("[data-cls]").forEach((b) => (b.onclick = () => { BK.cls = b.dataset.cls; BK.unit = ""; draw(); }));
      const us = m.querySelector("[data-unit]"); if (us) us.onchange = () => { BK.unit = us.value; draw(); };
      m.querySelectorAll("[data-sort]").forEach((b) => (b.onclick = () => { BK.sort = b.dataset.sort; draw(); }));
      m.querySelectorAll("[data-adm]").forEach((b) => (b.onclick = () => BOOKS.admin(b.dataset.adm, back)));
      m.querySelectorAll("[data-prof]").forEach((b) => (b.onclick = () => { const [c, n] = b.dataset.prof.split("|"); openStudent(c, n); }));
      m.querySelectorAll("[data-book]").forEach((b) => (b.onclick = () => { const [c, n] = b.dataset.book.split("|"), u = BK.unit || ((allCh.filter((x) => x.cls === c && nk(x.cls, x.name) === nk(c, n)).sort((a, z) => z.at - a.at)[0]) || {}).unit;
        if (!u) { b.disabled = true; b.textContent = "No lessons yet"; return; } BOOKS.book({ unit: u, cls: c, name: n, key: key() }, back); }));
      m.querySelectorAll("[data-need]").forEach((b) => (b.onclick = () => { const [c, n, i] = b.dataset.need.split("|"), x = needs(c, n)[+i]; if (!x) return draw(); const it = x.x, redraw = () => { tab = "shelf"; show("shelf"); };
        if (x.go === "prac") BOOKS.book({ unit: it.unit, cls: it.cls, name: it.name, key: key(), focusK: it.k }, back, it.lesson);
        else if (x.go === "fixans" || x.go === "redoans") markFix(it, redraw);
        else if (x.go === "skip") skipAnswer(it, redraw);
        else if (x.go === "reply") replyView(it, redraw);
        else if (x.go === "bq") { show("mark"); const mm = app.querySelector("[data-main]"), r = mm.querySelector(`.mrow[data-id="${CSS.escape(it.id)}"]`); if (r) r.click(); }
        else if (x.go === "stuck") { show("mark"); const mm = app.querySelector("[data-main]"), s2 = mm.querySelector(`[data-seen="${CSS.escape(it.id)}"]`); if (s2) s2.scrollIntoView({ block: "center" }); } }));
    };
    draw();
    // Keep the page fresh: straight away if the data is over 2 minutes old, then every 2 minutes while Books is showing.
    // Skipped while a book or dialog is open, while typing in the search, or while the browser tab is hidden.
    const fresh = (force) => { if (booksTab.busy || !m.isConnected || tab !== "shelf") return; if (!force && Date.now() - ((ANALYSIS.peek() || A)._at || 0) < (window.__bkEvery || 120000) - 500) return;
      if (document.hidden || document.querySelector(".bk-ov, .qt-ov, dialog[open], .sd-ov") || (document.activeElement && document.activeElement.matches && document.activeElement.matches("[data-bq]"))) return;
      booksTab.busy = 1; Promise.all([ANALYSIS.reload(key(), user()), refresh()]).then(([A2]) => { booksTab.busy = 0; navCount();
        if (A2 && m.isConnected && tab === "shelf" && !document.querySelector(".bk-ov, .qt-ov")) { const y = scrollY; booksTab(m).then(() => scrollTo(0, y)); } }).catch(() => { booksTab.busy = 0; }); };
    clearInterval(booksTab.timer); booksTab.timer = setInterval(() => { if (!m.isConnected || tab !== "shelf") return clearInterval(booksTab.timer); fresh(false); }, Math.min(window.__bkEvery || 120000, 60000));
    if (Date.now() - (A._at || 0) > (window.__bkEvery || 120000)) fresh(true);
  }

  // ---- practice questions the student marked less than fully right, and Fix my mistakes answers: the teacher looks at each one ----
  const rlWhat = (x) => x.status === "retry" ? `relearned on attempt ${((String(x.text || "").match(/attempt (\d+)/) || [])[1]) || "2+"}` : x.status === "guessed" ? "relearned, but guessed" : x.status === "stuck" ? "still stuck after relearning" : "relearned";
  const qName = (k) => { k = String(k || ""); let m = k.match(/^tp-(\w+)-(\d+)/); if (m) return `Practice ${m[1]} Q${+m[2] + 1}`; m = k.match(/^ex([AB])(\d+)/); if (m) return `Exit ticket ${m[1]} Q${+m[2] + 1}`; m = k.match(/^dn(\d+)/); if (m) return `Do Now Q${+m[1] + 1}`; m = k.match(/^a(\d+)-(\w+)-(\d+)/); if (m) return `L.O.${+m[1] + 1} ${m[2]} Q${+m[3] + 1}`; return k; };
  const handled = (c, n, lesson, k) => (S.qf || []).some((x) => x.cls === c && nk(x.cls, x.name) === nk(c, n) && String(x.lesson).toUpperCase() === String(lesson).toUpperCase() && x.k === k && x.kind === "done"); // a practice question stays on To mark until you press Finished marking in their book
  // the book's Finished marking button: this student's practice questions still on To mark for the lesson on screen, and taking them off once finished
  if (typeof BOOKS !== "undefined" && BOOKS.setFinish) BOOKS.setFinish({
    keys: (c, n, lesson) => { try { return practiceToMark(ANALYSIS.peek ? ANALYSIS.peek() : null).filter((x) => x.cls === c && nk(x.cls, x.name) === nk(c, n) && String(x.lesson).toUpperCase() === String(lesson).toUpperCase()).map((x) => x.k); } catch (e) { return []; } },
    acted: (c, n, lesson, k, kind) => { S.qf = (S.qf || []).concat([{ cls: c, name: n, lesson: String(lesson).toUpperCase(), k, kind, at: Date.now() }]); },
    done: (c, n, lesson, ks) => { S.qf = (S.qf || []).concat(ks.map((k) => ({ cls: c, name: n, lesson: String(lesson).toUpperCase(), k, kind: "done", at: Date.now() }))); try { navCount(); } catch (e) { /* the count catches up */ } } });
  function practiceToMark(A) {
    const out = []; if (!A || !A.chapters) return out;
    A.chapters.forEach((c) => { const st = c.stats; if (!st || !Array.isArray(st.req)) return;
      st.req.forEach((r) => { const k = r[0]; if (!/^tp-/.test(k) || String(k).includes("~") || !r[1] || r[2] !== 0) return; if (handled(c.cls, c.name, c.lesson, k)) return;
        out.push({ kind: "prac", cls: c.cls, name: c.name, lesson: c.lesson, unit: c.unit, title: c.title, k, at: c.at }); }); });
    return out.sort((a, b) => a.at - b.at);
  }
  const fixToMark = () => (S.qf || []).filter((x) => ((x.kind === "fixans" || x.kind === "redoans") && x.status === "waiting") || (x.kind === "skip" && x.status === "asked") || (x.kind === "reply" && x.status === "new") || (x.kind === "relearn" && ["stuck", "guessed", "retry"].includes(x.status))).sort((a, b) => a.at - b.at);
  const markedYet = (x) => (S.qf || []).some((y) => nk(y.cls, y.name) === nk(x.cls, x.name) && String(y.lesson).toUpperCase() === String(x.lesson).toUpperCase() && y.k === x.k && ["fb", "fix", "redo", "ok"].includes(y.kind));
  const tmRow = (x) => x.kind === "prac" ? `<button type="button" class="sh-row sh-rowb" data-prac="${E(x.cls)}|${E(x.name)}|${E(x.unit)}|${E(x.lesson)}|${E(x.k)}"><div><b>${E(x.name)}</b> <span class="muted">· ${E(x.lesson)} ${E(qName(x.k))}</span><small>${E(x.cls)} · they marked it not fully right · handed in ${E(when(x.at))}${markedYet(x) ? ` · <b>you've marked it: press Finished marking in their book</b>` : ""}</small></div><span class="sh-pill ${markedYet(x) ? "" : "bad"}">${markedYet(x) ? "Marked" : "Practice"}</span></button>`
    : x.kind === "reply" ? `<button type="button" class="sh-row sh-rowb" data-reply="${E(x.id)}"><div><b>${E(x.name)}</b> <span class="muted">· ${E(x.lesson)} ${E(qName(x.k))}</span><small>${E(x.cls)} · wrote back about your feedback · ${E(when(x.at))}</small></div><span class="sh-pill">Reply</span></button>`
    : x.kind === "relearn" ? `<button type="button" class="sh-row sh-rowb" data-relearn="${E(x.id)}"><div><b>${E(x.name)}</b> <span class="muted">· ${E(x.lesson)} ${E(qName(x.k))}</span><small>${E(x.cls)} · ${E(rlWhat(x))} · ${E(when(x.at))}</small></div><span class="sh-pill">Still stuck</span></button>`
    : x.kind === "skip" ? `<button type="button" class="sh-row sh-rowb" data-skip="${E(x.id)}"><div><b>${E(x.name)}</b> <span class="muted">· ${E(x.lesson)}</span><small>${E(x.cls)} · asked to skip a Fix my mistakes question · ${E(when(x.at))}</small></div><span class="sh-pill">Asked to skip</span></button>`
    : `<button type="button" class="sh-row sh-rowb" data-fixans="${E(x.id)}"><div><b>${E(x.name)}</b> <span class="muted">· ${E(x.lesson)} ${E(qName(x.k))}</span><small>${E(x.cls)} · answered ${E(when(x.at))}</small></div><span class="sh-pill">${x.kind === "redoans" ? "Redone" : "Fix it"}</span></button>`;
  function wireToMark(m, redraw) {
    m.querySelectorAll("[data-prac]").forEach((b) => (b.onclick = () => { const [c, n, u, l, k] = b.dataset.prac.split("|"); BOOKS.book({ unit: u, cls: c, name: n, key: key(), focusK: k }, () => { document.querySelectorAll(".bk-ov").forEach((x) => x.remove()); refresh().then(() => redraw && redraw()); }, l); }));
    m.querySelectorAll("[data-fixans]").forEach((b) => (b.onclick = () => markFix((S.qf || []).find((x) => x.id === b.dataset.fixans), redraw)));
    m.querySelectorAll("[data-skip]").forEach((b) => (b.onclick = () => skipAnswer((S.qf || []).find((x) => x.id === b.dataset.skip), redraw)));
    m.querySelectorAll("[data-reply]").forEach((b) => (b.onclick = () => replyView((S.qf || []).find((x) => x.id === b.dataset.reply), redraw)));
    m.querySelectorAll("[data-relearn]").forEach((b) => (b.onclick = () => stuckView((S.qf || []).find((x) => x.id === b.dataset.relearn), redraw)));
  }
  // a student wrote back about feedback, on the Feedback page: read it, add a word if you like, mark it seen
  // a student went through Relearn and was still wrong 3 times: what they did in it, their book, and "seen"
  function stuckView(x, redraw) {
    if (!x) return; const ov = document.createElement("div"); ov.className = "qt-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Still stuck after relearning");
    ov.innerHTML = `<div class="qt-win"><div class="qt-head"><b>${E(x.name)} · ${E(x.lesson)} ${E(qName(x.k))} · ${E(rlWhat(x))}</b><span class="sp"></span><button type="button" data-x>Close</button></div>${x.q ? `<p class="qt-q">${E(x.q)}</p>` : ""}
      <p class="muted">${x.status === "retry" ? "They were stuck before, had another go, and this time got the run of right answers. Worth a quick check that it's stuck." : x.status === "guessed" ? "They finished, but clicked too fast to read, or made 3 or more wrong picks on the way. Check they can really do it." : "They went through the method and the common mistakes, then got 3 of the new questions wrong. It needs you now: a word in class, or sit with them."}</p>${x.text ? `<p style="white-space:pre-line">${E(x.text)}</p>` : ""}
      <div class="qt-foot"><span class="qt-n" data-n></span><span class="sp"></span><button type="button" data-book>Open their book at this question</button><button type="button" class="go" data-ok>✓ Seen: I'll help them</button></div></div>`;
    document.body.appendChild(ov); const n = ov.querySelector("[data-n]"), shut = () => ov.remove(); ov.querySelector("[data-x]").onclick = shut;
    ov.querySelector("[data-book]").onclick = () => { const ch = ((typeof A !== "undefined" && A && A.chapters) || []).filter((c) => nk(c.cls, c.name) === nk(x.cls, x.name) && String(c.lesson).toUpperCase() === x.lesson)[0]; shut(); BOOKS.book({ unit: ch ? ch.unit : String(x.lesson).split("-")[0], cls: x.cls, name: x.name, key: key(), focusK: x.k }, () => { document.querySelectorAll(".bk-ov").forEach((o) => o.remove()); }, x.lesson); };
    ov.querySelector("[data-ok]").onclick = async (e) => { e.target.disabled = true; n.textContent = "Saving…";
      try { const j = await post({ t: "qact", key: key(), kind: "stuckseen", cls: x.cls, name: x.name, lesson: x.lesson, k: x.k, of: x.id }); if (!j.ok) throw new Error(j.error || "no");
        x.status = "seen"; n.textContent = "✓ Seen."; setTimeout(() => { shut(); if (redraw) redraw(); }, 900); }
      catch (er) { e.target.disabled = false; n.textContent = "Couldn't save: is the new Code.gs deployed?"; } };
  }
  function replyView(x, redraw) {
    if (!x) return; const ov = document.createElement("div"); ov.className = "qt-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Their reply");
    ov.innerHTML = `<div class="qt-win"><div class="qt-head"><b>${E(x.name)} · ${E(x.lesson)} ${E(qName(x.k))} · their reply</b><span class="sp"></span><button type="button" data-x>Close</button></div>${x.q ? `<p class="qt-q">${E(x.q)}</p>` : ""}
      ${x.text ? `<p><b>They wrote:</b> ${E(x.text)}</p>` : ""}${x.ink && x.ink.length > 2 ? `<div class="qt-l">What they wrote on their work</div><div data-pad></div>` : ""}
      <label class="qt-l" for="rp-t">A word back</label><textarea id="rp-t" rows="2" placeholder="Optional. They see it on their Feedback page."></textarea>
      <div class="qt-foot"><span class="qt-n" data-n></span><span class="sp"></span><button type="button" class="go" data-ok>✓ Seen</button></div></div>`;
    document.body.appendChild(ov); const host = ov.querySelector("[data-pad]"), pad = host ? PAD.mount(host, { base: x.ink, pens: [["#1E8E3E", "Green"]] }) : null, n = ov.querySelector("[data-n]");
    const shut = () => { if (pad && pad.destroy) pad.destroy(); ov.remove(); }; ov.querySelector("[data-x]").onclick = shut; ov.querySelector("[data-ok]").focus();
    ov.querySelector("[data-ok]").onclick = async (e) => { e.target.disabled = true; n.textContent = "Saving…";
      try { const j = await post({ t: "qact", key: key(), kind: "replyseen", cls: x.cls, name: x.name, lesson: x.lesson, k: x.k, of: x.id, ch: x.id, text: ov.querySelector("#rp-t").value.trim() }); if (!j.ok) throw new Error(j.error || "no");
        x.status = "seen"; n.textContent = "✓ Marked as seen."; setTimeout(() => { shut(); if (redraw) redraw(); }, 1000); }
      catch (er) { e.target.disabled = false; n.textContent = "Couldn't save. Try again."; } };
  }
  // a student asks to skip a Fix my mistakes question: let them, or say they must do it
  function skipAnswer(x, redraw) {
    if (!x) return; const ov = document.createElement("div"); ov.className = "qt-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Asked to skip a question");
    ov.innerHTML = `<div class="qt-win"><div class="qt-head"><b>${E(x.name)} · ${E(x.lesson)} · asked to skip</b><span class="sp"></span><button type="button" data-x>Close</button></div>
      <p>${E(x.name)} says they understand this one now and has asked to take it off their Fix my mistakes page.</p><p class="qt-q">${E(x.q || "")}</p>
      ${x.text ? `<p><b>What they put in the lesson:</b> ${E(x.text)}</p>` : ""}${x.a ? `<p class="qt-q"><b>Right answer:</b> ${E(x.a)}</p>` : ""}
      <label class="qt-l" for="sk-t">A note for them</label><textarea id="sk-t" rows="2" placeholder="Optional. They see it if you say they must do it."></textarea>
      <div class="qt-foot"><span class="qt-n" data-n></span><span class="sp"></span><button type="button" data-r="0">They must do it</button><button type="button" class="go" data-r="1">Let them skip it</button></div></div>`;
    document.body.appendChild(ov); const n = ov.querySelector("[data-n]"); ov.querySelector("[data-x]").onclick = () => ov.remove(); ov.querySelector("[data-r='1']").focus();
    ov.querySelectorAll("[data-r]").forEach((b) => (b.onclick = async () => { ov.querySelectorAll("[data-r]").forEach((z) => (z.disabled = true)); n.textContent = "Saving…"; const ok = b.dataset.r === "1";
      try { const j = await post({ t: "qact", key: key(), kind: ok ? "skipok" : "skipno", cls: x.cls, name: x.name, lesson: x.lesson, of: x.id, ch: x.id, text: ov.querySelector("#sk-t").value.trim() }); if (!j.ok) throw new Error(j.error || "no");
        x.status = ok ? "allowed" : "refused"; n.textContent = ok ? "✓ Done: it's off their Fix my mistakes page." : "✓ Done: it stays on their Fix my mistakes page, with your note."; setTimeout(() => { ov.remove(); if (redraw) redraw(); }, 1400); }
      catch (e) { ov.querySelectorAll("[data-r]").forEach((z) => (z.disabled = false)); n.textContent = "Couldn't save. Try again."; } }));
  }
  // marking a Fix my mistakes answer: their working and answer, the right answer, then right or not yet (with feedback)
  function markFix(x, redraw) {
    if (!x) return; const ov = document.createElement("div"); ov.className = "qt-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Mark their answer");
    const fx = (S.qf || []).find((y) => y.id === x.ch) || {}, twice = x.kind === "fixans" && (S.qf || []).filter((y) => y.kind === "fixmark" && y.ch === x.ch && y.status === "wrong").length >= 2; // wrong twice: offer Relearn instead
    ov.innerHTML = `<div class="qt-win"><div class="qt-head"><b>${E(x.name)} · ${E(x.lesson)} ${E(qName(x.k))}</b><span class="sp"></span><button type="button" data-x>Close</button></div><p class="qt-q">${E(x.q || "")}</p>
      <p><b>Their answer:</b> ${x.text ? E(x.text) : "<i>no typed answer</i>"}</p>${x.a ? `<p class="qt-q"><b>Right answer:</b> ${E(x.a)}</p>` : ""}<div class="qt-l">Their working: write on it in green if you want</div><div data-pad></div>
      <label class="qt-l" for="fm-t">Comment</label><textarea id="fm-t" rows="2" placeholder="Optional"></textarea>
      <div class="qt-foot"><span class="qt-n" data-n></span><span class="sp"></span>${twice ? `<button type="button" data-rl title="Closes this Fix. They go back into the lesson: the method, the common mistakes, then new numbers until 3 right in a row.">↻ Send them back into the lesson instead</button>` : ""}<button type="button" data-r="0">✗ Not yet: send it back</button><button type="button" class="go" data-r="1">✓ Right</button></div></div>`;
    document.body.appendChild(ov); const pad = PAD.mount(ov.querySelector("[data-pad]"), { base: x.ink || null, pens: [["#1E8E3E", "Green"], ["#C62828", "Red"]] }), n = ov.querySelector("[data-n]");
    ov.querySelector("[data-x]").onclick = () => { pad.destroy(); ov.remove(); };
    const rl = ov.querySelector("[data-rl]"); if (rl) rl.onclick = async () => { ov.querySelectorAll("button").forEach((z) => (z.disabled = true)); n.textContent = "Saving…";
      try { const j = await post({ t: "qact", key: key(), kind: "redo", from: x.ch, ans: x.id, cls: x.cls, name: x.name, lesson: x.lesson, k: x.k, ch: fx.ch || "", label: qName(x.k), q: x.q, a: x.a, text: ov.querySelector("textarea").value.trim() }); if (!j.ok) throw new Error();
        x.status = "marked"; pad.destroy(); ov.remove(); await refresh(); if (redraw) redraw(); }
      catch (e) { ov.querySelectorAll("button").forEach((z) => (z.disabled = false)); n.textContent = "Couldn't save. Is the new Code.gs deployed?"; } };
    ov.querySelectorAll("[data-r]").forEach((b) => (b.onclick = async () => { ov.querySelectorAll("[data-r]").forEach((z) => (z.disabled = true)); n.textContent = "Saving…";
      try { const j = await post({ t: "qact", key: key(), kind: "fixmark", cls: x.cls, name: x.name, lesson: x.lesson, k: x.k, of: x.ch, ans: x.id, right: b.dataset.r === "1", text: ov.querySelector("textarea").value.trim(), ink: pad.empty() ? "" : pad.get(), q: x.q, a: x.a }); if (!j.ok) throw new Error();
        x.status = "marked"; pad.destroy(); ov.remove(); await refresh(); if (redraw) redraw(); }
      catch (e) { ov.querySelectorAll("[data-r]").forEach((z) => (z.disabled = false)); n.textContent = "Couldn't save. Is the new Code.gs deployed?"; } })); }

  // ---- home: what needs the teacher today, their classes, and the work set this week ----
  function homeTab(m) {
    const h = new Date().getHours(), nm = /^owner$/i.test(String(S.name || "").trim()) ? "" : String(S.name || "").trim().split(/[\s,.]+/)[0], cls = Object.keys(S.classes || {}).sort();
    const wait = waiting().sort((a, b) => a.at - b.at), stuck = stuckOpen().sort((a, b) => b.at - a.at), days = (t) => Math.max(0, Math.floor((Date.now() - t) / 864e5)), fixw = T() ? fixToMark() : [];
    const tile = (go, n, label, sub, tone) => `<button type="button" class="sh-tile${tone ? " " + tone : ""}" data-go="${go}"><b>${n === null ? "…" : n}</b><span>${E(label)}</span><small data-sub="${go}">${E(sub)}</small></button>`;
    m.innerHTML = `<div class="sh-head"><div><h1>${h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"}${nm ? ", " + E(nm) : ""}</h1><div class="sh-rule"></div>
        <p>${E(new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }))} · ${cls.length} class${cls.length === 1 ? "" : "es"}</p></div>
        <div class="sh-acts"><label class="sh-find"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" placeholder="Find a student" aria-label="Find a student" data-find></label>${T() ? `<button type="button" class="sh-teach" data-go="teach">Teach a lesson</button>` : ""}</div></div>
      <section class="sh-sec" aria-labelledby="sh-needs"><h2 id="sh-needs">Needs you</h2><div class="sh-tiles">
        ${T() ? tile("mark", null, "To mark", "Practice and Fix my mistakes answers", "dark") : ""}
        ${tile("stuck", stuck.length, "Stuck on practice", stuck.length ? "3 wrong in a row: they've been told you know" : "Nobody stuck", stuck.length ? "red" : "")}
        ${tile("due", null, "Redos not done yet", "Loading…", "")}
        ${tile("late", null, "Overdue lessons", "Loading…", "amber")}</div></section>
      <div class="sh-two">
        <section class="sh-card" aria-labelledby="sh-stuck" id="sh-stuckc"><div class="sh-ch"><h2 id="sh-stuck">Stuck on practice</h2>${stuck.length > 4 ? `<button type="button" class="link" data-go="mark">See all ${stuck.length}</button>` : ""}</div>
          ${stuck.length ? stuck.slice(0, 4).map((x) => `<div class="sh-row"><div><b>${E(x.name)}</b> <span class="muted">${E(x.cls)}</span><small>${E(x.lesson)} · ${E(x.q)} · ${x.n} wrong in a row · ${E(when(x.at))}</small></div><button type="button" class="sh-btn" data-stu="${E(x.cls)}" data-nm="${E(x.name)}">Open their work</button></div>`).join("") : `<p class="muted sh-none">Nobody is stuck on practice.</p>`}</section>
        <section class="sh-card" aria-labelledby="sh-mark"><div class="sh-ch"><h2 id="sh-mark">Next to mark</h2>${wait.length || fixw.length > 3 ? `<button type="button" class="link" data-go="mark">See all</button>` : ""}</div><div data-tm>${fixw.slice(0, 3).map(tmRow).join("")}</div>
          ${wait.length ? wait.slice(0, 4).map((b) => `<button type="button" class="sh-row sh-rowb" data-bq="${E(b.id)}"><div><b>${E(b.name)}</b> <span class="muted">· ${E(b.lesson)} book question</span><small>${E(b.cls)} · attempt ${b.attempt} · handed in ${E(when(b.at))}</small></div><span class="sh-pill ${b.auto === "matches" ? "ok" : b.auto === "doesn't match" ? "bad" : ""}">${b.auto === "matches" ? "Answer matches" : b.auto === "doesn't match" ? "Doesn't match" : "Check by hand"}</span></button>`).join("") : (fixw.length ? "" : `<p class="muted sh-none" data-none>Nothing to mark.</p>`)}</section></div>
      <section class="sh-sec" aria-labelledby="sh-cls"><div class="sh-ch"><h2 id="sh-cls">${T() ? "My classes" : "Classes"}</h2><button type="button" class="link" data-go="dept">Compare classes</button></div><div class="sh-classes" data-classes><p class="muted">Loading the classes' work…</p></div></section>
      <section class="sh-card" aria-labelledby="sh-set"><div class="sh-ch"><h2 id="sh-set">Lessons to complete</h2><button type="button" class="link" data-go="due">${T() ? "Set work" : "See all"}</button></div><div data-sets><p class="muted">Loading the set lessons…</p></div></section>`;
    const go = (k) => { if (k === "stuck") { const c = m.querySelector("#sh-stuckc"); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" }); return; } if (k === "late") k = "due"; show(k); };
    m.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => go(b.dataset.go)));
    m.querySelectorAll("[data-stu]").forEach((b) => (b.onclick = () => openStudent(b.dataset.stu, b.dataset.nm)));
    m.querySelectorAll("[data-bq]").forEach((b) => (b.onclick = () => { show("mark"); const mm = app.querySelector("[data-main]"), r = mm.querySelector(`.mrow[data-id="${CSS.escape(b.dataset.bq)}"]`); if (r) r.click(); }));
    const f = m.querySelector("[data-find]"); f.onkeydown = (e) => { if (e.key === "Enter" && f.value.trim()) books({ q: f.value.trim() }); };
    // the classes: each one's latest lesson, how many handed it in, and how many answers were right first time
    ANALYSIS.data(key(), user()).then((A) => { const box = m.querySelector("[data-classes]"); if (!box || !box.isConnected) return;
      if (T()) { const pr = practiceToMark(A), tm = m.querySelector("[data-tm]"), t = m.querySelector('.sh-tile[data-go="mark"]'), tot = wait.length + pr.length + fixw.length;
        if (tm) { tm.insertAdjacentHTML("beforeend", pr.slice(0, 4).map(tmRow).join("")); if (pr.length) { const nn = m.querySelector("[data-none]"); if (nn) nn.remove(); } wireToMark(tm, () => show("home")); }
        if (t) { t.querySelector("b").textContent = tot; t.querySelector("small").textContent = tot ? `${pr.length} practice, ${fixw.length} Fix my mistakes` : "Nothing waiting"; } }
      if (!A) { box.innerHTML = `<p class="muted">Couldn't load the classes' work. Try Refresh.</p>`; return; }
      const names = Object.keys(A.classes || {}).sort(); if (!names.length) { box.innerHTML = `<p class="muted">No classes yet. Add class lists in Books.</p>`; return; }
      box.innerHTML = names.map((c) => { const ch = A.chapters.filter((x) => x.cls === c), n = (A.classes[c] || []).length;
        const last = ch.slice().sort((a, b) => b.at - a.at)[0], L = last && last.lesson, these = ch.filter((x) => x.lesson === L), hd = new Set(these.filter((x) => x.handed).map((x) => nk(c, x.name))).size;
        let tr = 0, f1 = 0; these.forEach((x) => (x.stats && x.stats.los || []).forEach((o) => { tr += o.tried || 0; f1 += o.first || 0; })); const rft = tr ? Math.round((100 * f1) / tr) : null, hp = n ? Math.round((100 * hd) / n) : 0;
        return `<article class="sh-card sh-class"><div class="sh-ch"><h3>${E(c)}</h3><span class="muted">${n} student${n === 1 ? "" : "s"}</span></div>
          <p class="sh-latest"><span class="muted">Latest lesson</span><br><b>${L ? `${E(L)} ${E(last.title || "")}` : "No work yet"}</b></p>
          ${L ? `<div class="sh-meter"><div><span>Handed in</span><b>${hd} of ${n}</b></div><i><u style="width:${hp}%"></u></i></div><div class="sh-meter gold"><div><span>Right first time</span><b>${rft === null ? "–" : rft + "%"}</b></div><i><u style="width:${rft || 0}%"></u></i></div>` : ""}
          <div class="sh-two-btn"><button type="button" class="sh-solid" data-cbooks="${E(c)}">Open books</button><button type="button" class="sh-line" data-cdept="${E(c)}">Class analysis</button></div></article>`; }).join("");
      box.querySelectorAll("[data-cbooks]").forEach((b) => (b.onclick = () => books({ cls: b.dataset.cbooks })));
      box.querySelectorAll("[data-cdept]").forEach((b) => (b.onclick = () => { ANALYSIS.setClass(b.dataset.cdept); show("dept"); })); });
    // set work: overdue lessons, open redo requests, and each set lesson's progress
    DUE.summary({ get, post, key, own: OWN }).then((U) => { if (!m.isConnected) return; const late = U.rows.filter((r) => r.overdue), lc = new Set(late.map((r) => r.set.cls));
      const put = (k, n, sub) => { const t = m.querySelector(`.sh-tile[data-go="${k}"]`); if (t) { t.querySelector("b").textContent = n; t.querySelector("small").textContent = sub; } };
      put("due", U.redo.length, U.redo.length ? `Asked of ${new Set(U.redo.map((r) => nk(r.cls, r.name))).size} student${new Set(U.redo.map((r) => nk(r.cls, r.name))).size === 1 ? "" : "s"}` : "None waiting");
      put("late", late.length, late.length ? `Across ${lc.size} class${lc.size === 1 ? "" : "es"}` : "Nothing overdue");
      const box = m.querySelector("[data-sets]"), wk = Date.now() - 7 * 864e5;
      const sets = U.sets.filter((s) => !s.due || s.due >= wk || U.rows.some((r) => r.set === s && r.overdue)).sort((a, b) => (a.due || 9e15) - (b.due || 9e15));
      box.innerHTML = !sets.length ? `<p class="muted sh-none">No lessons set at the moment.</p>` : `<div class="sh-scroll"><table class="sh-table"><thead><tr><th>Class</th><th>Lesson</th><th>Due</th><th class="sh-wcol">Finished</th><th>Overdue</th></tr></thead><tbody>${sets.map((s) => {
        const rs = U.rows.filter((r) => r.set === s), done = rs.filter((r) => r.status === "complete" || r.status === "excused").length, od = rs.filter((r) => r.overdue).length, p = rs.length ? Math.round((100 * done) / rs.length) : 0;
        return `<tr><td><b>${E(s.cls)}</b></td><td>${E(U.lname(s.lesson))}</td><td>${s.due ? E(new Date(s.due).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })) : "No deadline"}</td><td><div class="sh-mini"><i><u style="width:${p}%"></u></i><span>${done}/${rs.length}</span></div></td><td${od ? ' class="sh-od"' : ""}>${od}</td></tr>`; }).join("")}</tbody></table></div>`;
    }).catch(() => { if (!m.isConnected) return; const b = m.querySelector("[data-sets]"); if (b) b.innerHTML = `<p class="muted">Couldn't load the set lessons. Try Refresh.</p>`; ["due", "late"].forEach((k) => { const t = m.querySelector(`.sh-tile[data-go="${k}"]`); if (t) { t.querySelector("b").textContent = "–"; t.querySelector("small").textContent = "Couldn't load"; } }); });
  }
  const classOpts = (sel, all) => `${all ? `<option value="">${all}</option>` : ""}${Object.keys(S.classes).sort().map((c) => `<option${c === sel ? " selected" : ""}>${E(c)}</option>`).join("")}`;
  const lessonTitle = (id) => { const l = (S.links || []).find((x) => x.id === id); return l ? l.title : (window.BQBANK && window.BQBANK[id] ? window.BQBANK[id].title : ""); };

  // ---- book questions: mark the working in green, then correct or set another ----
  // one student's whole record, from Books and classes or the department view
  function openStudent(cls, name) {
    const back = tab || "home"; show(back, true); const m = app.querySelector("[data-main]"); app.querySelectorAll("[data-t]").forEach((b) => b.removeAttribute("aria-current"));
    ANALYSIS.student(m, cls, name, { key: key(), user: user(), staff: S, back: () => show(back), mark: (c, n) => { show("mark"); marking(app.querySelector("[data-main]"), { cls: c, lesson: "", show: "waiting", name: n }); } });
  }
  function marking(m, filt) {
    filt = filt || { cls: "", lesson: "", show: T() ? "waiting" : "all" };
    const list = [];
    m.innerHTML = `<div class="shead"><div><h1>To mark</h1><p>${T() ? "Practice questions and the answers to questions you sent back. Open one to see the working." : "Teachers mark their own classes' work here."}</p></div></div>
      <div class="filters"><select data-f="cls" aria-label="Class">${classOpts(filt.cls, "All classes")}</select></div>
      ${stuckHTML()}${T() ? `<section class="card" data-tmc><h2>Practice and Fix my mistakes</h2><p class="muted">Practice questions students marked less than fully right, and answers to questions you sent to Fix my mistakes. A practice question stays here until you press <b>Finished marking</b> at the top of the student's book; what you marked stays in their book.</p><div data-tml><p class="muted">Loading…</p></div></section>` : ""}`;
    const tml = m.querySelector("[data-tml]"), fx0 = fixToMark().filter((x) => (!filt.cls || x.cls === filt.cls) && (!filt.name || x.name === filt.name));
    if (tml && fx0.length) { tml.innerHTML = `<div class="sh-list">${fx0.map(tmRow).join("")}</div><p class="muted small">Loading practice to mark…</p>`; wireToMark(tml, () => marking(m, filt)); }
    if (tml) ANALYSIS.data(key(), user()).then((A) => { if (!tml.isConnected) return; const L2 = fixToMark().concat(practiceToMark(A)).filter((x) => (!filt.cls || x.cls === filt.cls) && (!filt.name || x.name === filt.name));
      tml.innerHTML = L2.length ? `<div class="sh-list">${L2.map(tmRow).join("")}</div>` : `<p class="muted">Nothing waiting.</p>`; wireToMark(tml, () => marking(m, filt)); });
    m.querySelectorAll("[data-f]").forEach((s) => (s.onchange = () => { filt[s.dataset.f] = s.value; marking(m, filt); }));
    m.querySelectorAll("[data-show]").forEach((b) => (b.onclick = () => { filt.show = b.dataset.show; marking(m, filt); }));
    m.querySelectorAll("[data-id]").forEach((b) => (b.onclick = () => markOne(m, list, list.findIndex((x) => x.id === b.dataset.id), filt)));
    m.querySelectorAll("[data-seen]").forEach((b) => (b.onclick = async () => { b.disabled = true; b.textContent = "Saving…";
      try { const j = await post({ t: "stuckseen", key: key(), id: b.dataset.seen }); if (!j.ok) throw new Error(); const x = (S.stuck || []).find((y) => y.id === b.dataset.seen); if (x) { x.status = "seen"; x.seen = Date.now(); } marking(m, filt); navCount(); } catch (e) { b.disabled = false; b.textContent = "Couldn't save. Try again"; } }));
  }
  // students who got 3 similar practice questions wrong in a row: they've been told their teacher knows
  function stuckHTML() {
    const L0 = stuckOpen().sort((a, b) => b.at - a.at); if (!L0.length || !T()) return "";
    return `<section class="card stuck"><h2>Stuck on practice (${L0.length})</h2><p>These students got 3 similar questions wrong in a row on a practice question. They've been told you know, and they're still trying. Check their notepad in the lesson, or leave them a note, then mark it seen.</p>
      <div class="mlist">${L0.map((x) => `<div class="mrow"><span class="who2"><b>${E(x.name)}</b><small>${E(x.cls)}</small></span><span><b>${E(x.lesson)}</b> ${E(lessonTitle(x.lesson))}<small>${E(x.q)} · ${x.n} wrong in a row · ${when(x.at)}</small></span><button type="button" class="go" data-seen="${E(x.id)}">Seen</button></div>`).join("")}</div></section>`;
  }
  async function markOne(m, list, i, filt) {
    const b = list[i]; if (!b) return marking(m, filt);
    const can = T() && b.status === "waiting";
    m.innerHTML = `<div class="mone"><div class="mtop"><button type="button" class="ghost dark" data-back>← Back to the list</button><span class="sp"></span>${i > 0 ? `<button type="button" class="ghost dark" data-prev>← Previous</button>` : ""}${i < list.length - 1 ? `<button type="button" class="ghost dark" data-next>Next →</button>` : ""}</div>
      <div class="mgrid"><aside class="card"><h2>${E(firstLast(b.name))}</h2><p class="muted">${E(b.cls)} · ${E(b.lesson)} ${E(lessonTitle(b.lesson))} · attempt ${b.attempt}<br>Handed in ${when(b.at)}</p>
        <h3>Question</h3><p class="q">${E(b.q)}</p><h3>Model answer</h3><p class="muted">${E(b.model)}</p>
        <h3>Their final answer</h3><p class="fa">${E(b.ans)} <span class="auto ${b.auto === "matches" ? "y" : b.auto === "doesn't match" ? "n" : ""}">${b.auto === "matches" ? "matches" : b.auto === "doesn't match" ? "doesn't match" : "check by hand"}</span></p>
        <p class="tiny">The automatic check only looks at the final number. Students don't see it: they only see your mark.</p>
        ${can ? `<h3>Feedback</h3><div class="chips">${["Show every step of your working.", "Check your rounding: look at the next digit.", "Great working: well done.", "Read the question again: what is it asking for?"].map((t) => `<button type="button" data-chip>${E(t)}</button>`).join("")}</div><textarea data-fb rows="4" placeholder="Feedback the student will see"></textarea>
          <div class="mbtn"><button type="button" class="go ok" data-ok>✓ Correct</button><button type="button" class="go no" data-no>✗ Not yet: set another question</button></div><div class="err" data-err></div>`
          : `<h3>Mark</h3><p><span class="st ${b.status === "correct" ? "done" : b.status === "waiting" ? "going" : "bad"}">${b.status === "correct" ? "✓ Correct" : b.status === "waiting" ? "Not marked yet" : "Not yet: another question set"}</span>${b.markedAt ? ` <span class="muted">${when(b.markedAt)}</span>` : ""}</p>${b.fb ? `<h3>Feedback</h3><p>${E(b.fb)}</p>` : ""}`}</aside>
        <section class="card"><h2>Their working${can ? `: mark it in green` : ""}</h2><div data-ink><span class="ldg">Loading the working…</span></div></section></div></div>`;
    m.querySelector("[data-back]").onclick = () => marking(m, filt);
    const pv = m.querySelector("[data-prev]"), nx = m.querySelector("[data-next]"); if (pv) pv.onclick = () => markOne(m, list, i - 1, filt); if (nx) nx.onclick = () => markOne(m, list, i + 1, filt);
    let pad = null, data = null; const host = m.querySelector("[data-ink]");
    try { const j = await get({ t: "bqink", id: b.id, key: key() }); if (!j.ok) throw new Error(); data = j.data; } catch (e) { host.textContent = "Couldn't load the working."; }
    if (data) { if (can) pad = PAD.mount(host, { base: data.ink, ink: data.fb, pens: [["#1E8E3E", "Green"], ["#0B6B2B", "Dark green"], ["#4CAF50", "Light green"]] }); else host.replaceChildren(PAD.canvas(data.ink, data.fb, 720)); }
    if (!can) return;
    const fb = m.querySelector("[data-fb]"), er = m.querySelector("[data-err]");
    m.querySelectorAll("[data-chip]").forEach((c) => (c.onclick = () => { fb.value = (fb.value ? fb.value.trim() + " " : "") + c.textContent; fb.focus(); }));
    const send = async (ok) => {
      if (!ok && !fb.value.trim()) { er.textContent = "Say what they need to work on, so the next question helps."; return fb.focus(); }
      m.querySelectorAll(".mbtn button").forEach((x) => (x.disabled = true)); er.textContent = "Saving…";
      try { const j = await post({ t: "bqmark", key: key(), id: b.id, ok, fb: fb.value.trim(), fbInk: pad && !pad.empty() ? pad.get() : "" }); if (!j.ok) throw new Error();
        b.status = ok ? "correct" : "try again"; b.fb = fb.value.trim(); b.markedAt = Date.now(); const sb = S.bq.find((x) => x.id === b.id); if (sb) Object.assign(sb, { status: b.status, fb: b.fb, markedAt: b.markedAt });
        const rest = list.filter((x) => x.status === "waiting"); if (rest.length) markOne(m, rest, 0, filt); else marking(m, filt); updateTabs(); }
      catch (e) { m.querySelectorAll(".mbtn button").forEach((x) => (x.disabled = false)); er.textContent = "Couldn't save the mark. Try again."; }
    };
    m.querySelector("[data-ok]").onclick = () => send(true); m.querySelector("[data-no]").onclick = () => send(false);
  }
  const updateTabs = () => navCount();
  let lastFresh = Date.now(); const freshen = async () => { if (!S || !T()) return; lastFresh = Date.now(); await refresh(); navCount(); };
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && Date.now() - lastFresh > 120000) freshen(); });
  window.addEventListener("sd-marked", () => freshen());

  // ---- notes to students, outside lessons ----
  // ---- the sign-in record: when students signed in, came back, and opened and closed lessons ----
  const VS = { cls: "", days: 7, who: "" };
  async function visitsTab(m) {
    m.innerHTML = `<div class="shead"><div><h1>Sign-ins</h1><p>When each student signed in, came back to the site already signed in, and opened and closed lessons, by the server's clock. Times out of school hours (Settings → School hours) are marked. A lesson counts as opened again after 20 minutes away; "closed" is only recorded when the page closes normally, so a lid shut or a dropped connection leaves no close time.</p></div></div><div data-vs><p class="ldg">Loading…</p></div>`;
    const box = m.querySelector("[data-vs]"); let j;
    try { j = await get({ t: "visits", key: key() }); if (!j.ok) throw new Error(j.error); } catch (e) { box.innerHTML = `<section class="card msg">Couldn't load the sign-in record. ${e.message === "key" ? "" : "If this keeps happening, the live class script may need updating (version m or later)."}</section>`; return; }
    const R = j.rows || [], H = (j.settings && j.settings.hours) || {}, HOL = j.holidays || [], cs = Object.keys(S.classes).sort(); if (!cs.includes(VS.cls)) VS.cls = cs[0] || "";
    const p2 = (n) => String(n).padStart(2, "0"), ymd = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
    const school = (t) => { const d = new Date(t), h = H[d.getDay()] || H[String(d.getDay())]; if (!h || h.length !== 2) return false; const hm = `${p2(d.getHours())}:${p2(d.getMinutes())}`, day = ymd(d); return hm >= h[0] && hm < h[1] && !HOL.some((x) => x.from <= day && day <= (x.to || x.from)); };
    const dt = (t) => { const d = new Date(t); return `${d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}, ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
    const draw = () => {
      const from = VS.days ? (VS.days === 1 ? new Date(new Date().setHours(0, 0, 0, 0)).getTime() : Date.now() - VS.days * 86400000) : 0;
      const ev = R.filter((r) => r.cls === VS.cls && r.at >= from), names = (S.classes[VS.cls] || []).slice().sort();
      const rows = names.map((n) => { const mine = ev.filter((r) => nk(r.cls, r.name) === nk(VS.cls, n)), all = R.filter((r) => nk(r.cls, r.name) === nk(VS.cls, n));
        const last = all.reduce((a, r) => Math.max(a, r.at), 0), ins = mine.filter((r) => r.what === "Signed in" || r.what === "Came back").length, op = mine.filter((r) => r.what === "Opened lesson").length;
        const mins = mine.filter((r) => r.what === "Closed lesson" && r.mins != null).reduce((a, r) => a + r.mins, 0), out = mine.filter((r) => r.what !== "Closed lesson" && !school(r.at)).length, closed = mine.some((r) => r.what === "Closed lesson" && r.mins != null); return { n, mine, last, ins, op, mins, out, closed }; });
      const grid = {}, hrs = new Set(); ev.filter((r) => r.what !== "Closed lesson").forEach((r) => { const d = new Date(r.at), k = d.getDay() + "|" + d.getHours(); hrs.add(d.getHours()); grid[k] = (grid[k] || 0) + 1; });
      const hs = [...hrs].sort((a, b) => a - b), mx = Math.max(1, ...Object.values(grid)), dn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const inSch = (wd, h) => { const x = H[wd] || H[String(wd)]; return !!(x && x.length === 2 && `${p2(h)}:59` >= x[0] && `${p2(h)}:00` < x[1]); };
      box.innerHTML = `<div class="row lv-f"><label>Class <select data-vc>${cs.map((c) => `<option${c === VS.cls ? " selected" : ""}>${E(c)}</option>`).join("")}</select></label>
          <label>Show <select data-vd>${[[1, "Today"], [7, "The last 7 days"], [30, "The last 30 days"], [0, "Everything"]].map(([v, t]) => `<option value="${v}"${v === VS.days ? " selected" : ""}>${t}</option>`).join("")}</select></label></div>
        <section class="card"><table class="ttab lv-t"><thead><tr><th>Student</th><th>Last on</th><th>Signed in or came back</th><th>Lessons opened</th><th>Time in lessons</th><th>Out of school hours</th><th></th></tr></thead><tbody>${rows.map((r) => `<tr><td><b>${E(r.n)}</b></td><td>${r.last ? E(dt(r.last)) : `<span class="muted">Never</span>`}</td><td>${r.ins || "–"}</td><td>${r.op || "–"}</td><td>${r.mins ? `${r.mins >= 60 ? `${Math.floor(r.mins / 60)} h ` : ""}${r.mins % 60} min` : r.closed ? "under 1 min" : "–"}</td><td>${r.out || "–"}</td><td>${r.mine.length ? `<button type="button" class="link" data-vw="${E(r.n)}">${VS.who === r.n ? "Hide" : "Every time"}</button>` : ""}</td></tr>${VS.who === r.n ? `<tr class="tdet"><td colspan="7">${r.mine.slice().sort((a, b) => b.at - a.at).map((x) => `<div class="tatt"><b>${E(dt(x.at))}</b> · ${E(x.what)}${x.lesson ? ` · ${E(x.lesson)}` : ""}${x.what === "Closed lesson" && x.mins != null ? ` · after ${x.mins ? `${x.mins} min` : "under 1 min"}` : ""}${x.what !== "Closed lesson" && !school(x.at) ? ` · <span class="tstop">out of school hours</span>` : ""}</div>`).join("")}</td></tr>` : ""}`).join("")}</tbody></table></section>
        <section class="card"><h2>When they're on</h2><p class="muted">Sign-ins, coming back and lessons opened in ${E(VS.cls)}, by day and hour. School hours are outlined.</p>${hs.length ? `<table class="lv-g"><thead><tr><th></th>${hs.map((h) => `<th>${p2(h)}:00</th>`).join("")}</tr></thead><tbody>${[1, 2, 3, 4, 5, 6, 0].map((wd) => `<tr><th>${dn[wd]}</th>${hs.map((h) => { const v = grid[wd + "|" + h] || 0; return `<td class="${inSch(wd, h) ? "vs-in" : ""}" style="background:rgba(15,110,120,${(v / mx) * 0.7})" title="${v}">${v || ""}</td>`; }).join("")}</tr>`).join("")}</tbody></table>` : `<p>Nothing recorded yet.</p>`}</section>`;
      box.querySelector("[data-vc]").onchange = (e) => { VS.cls = e.target.value; VS.who = ""; draw(); };
      box.querySelector("[data-vd]").onchange = (e) => { VS.days = +e.target.value; draw(); };
      box.querySelectorAll("[data-vw]").forEach((b) => (b.onclick = () => { VS.who = VS.who === b.dataset.vw ? "" : b.dataset.vw; draw(); }));
    };
    draw();
  }
  // ---- leaving lessons: when students left a lesson in school hours (recorded only when switched on in Settings) ----
  const LV = { cls: "", lesson: "", n: 5, min: 3, who: "" };
  try { const x = JSON.parse(localStorage.getItem("jw-leave") || "{}"); if (x.n) LV.n = x.n; if (x.min) LV.min = x.min; } catch (e) { /* defaults */ }
  async function leaveTab(m) {
    m.innerHTML = `<div class="shead"><div><h1>Leaving lessons</h1><p>When it's switched on in Settings, lessons record each time a student leaves during school hours: going to another tab or app, or minimising, and spending a minute or more in another window with the lesson still on screen (split screen). Closing the lid is recorded separately and isn't counted. Nothing is recorded out of school hours. It can't see which site they went to, or a phone.</p></div></div><div data-lv><p class="ldg">Loading…</p></div>`;
    const box = m.querySelector("[data-lv]"); let j;
    try { j = await get({ t: "offtab", key: key() }); if (!j.ok) throw new Error(j.error); } catch (e) { box.innerHTML = `<section class="card msg">Couldn't load this. ${e.message === "key" ? "" : "If this keeps happening, the live class script may need updating."}</section>`; return; }
    const R = j.rows || [], A = ANALYSIS.peek ? ANALYSIS.peek() : null, cs = Object.keys(S.classes).sort(); if (!cs.includes(LV.cls)) LV.cls = cs[0] || "";
    const mins = (s) => (s >= 60 ? `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ""}` : `${s} s`), dt = (t) => { const d = new Date(t); return `${d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
    const kindTxt = { tab: "Another tab or app", win: "Another window, lesson on screen", lid: "Lid closed or asleep" };
    const draw = () => {
      const names = (S.classes[LV.cls] || []).slice().sort(), ev = R.filter((r) => r.cls === LV.cls), lessons = [...new Set(ev.map((r) => r.lesson))].sort((a, b) => HOME.lnum(a) - HOME.lnum(b));
      const use = ev.filter((r) => !LV.lesson || r.lesson === LV.lesson), cnt = use.filter((r) => r.k !== "lid");
      const lessonsOf = (n) => { const set = new Set(ev.filter((r) => nk(r.cls, r.name) === nk(LV.cls, n)).map((r) => r.lesson)); if (A) A.chapters.filter((c) => nk(c.cls, c.name) === nk(LV.cls, n)).forEach((c) => set.add(c.lesson)); return LV.lesson ? 1 : Math.max(1, set.size); };
      const rows = names.map((n) => { const mine = cnt.filter((r) => nk(r.cls, r.name) === nk(LV.cls, n)), lid = use.filter((r) => r.k === "lid" && nk(r.cls, r.name) === nk(LV.cls, n)).length, L = lessonsOf(n);
        const secs = mine.reduce((a, r) => a + r.secs, 0), per = mine.length / L, perMin = secs / 60 / L, bySec = {}; mine.forEach((r) => (bySec[r.sec || "–"] = (bySec[r.sec || "–"] || 0) + 1));
        const top = Object.entries(bySec).sort((a, b) => b[1] - a[1])[0]; return { n, mine, lid, L, secs, per, perMin, win: mine.filter((r) => r.k === "win").length, longest: mine.reduce((a, r) => Math.max(a, r.secs), 0), top: top ? top[0] : "", flag: mine.length && (per >= LV.n || perMin >= LV.min) }; })
        .sort((a, b) => b.flag - a.flag || b.per - a.per || a.n.localeCompare(b.n));
      // when it happens: school days by hour, and by section
      const grid = {}, hrs = new Set(); cnt.forEach((r) => { const d = new Date(r.at), wd = d.getDay(), h = d.getHours(); if (wd < 1 || wd > 5) return; hrs.add(h); grid[wd + "|" + h] = (grid[wd + "|" + h] || 0) + 1; });
      const hs = [...hrs].sort((a, b) => a - b), mx = Math.max(1, ...Object.values(grid)), secAll = {}; cnt.forEach((r) => (secAll[r.sec || "–"] = (secAll[r.sec || "–"] || 0) + 1));
      box.innerHTML = `${j.on ? "" : `<section class="card msg lv-off"><b>Switched off: nothing is being recorded.</b> ${OWN() ? `Switch it on in <button type="button" class="link" data-goset>Settings</button>` : "The owner can switch it on in Settings"} once your school's data protection officer has agreed. Anything shown below was recorded while it was on.</section>`}
        <div class="row lv-f"><label>Class <select data-lc>${cs.map((c) => `<option${c === LV.cls ? " selected" : ""}>${E(c)}</option>`).join("")}</select></label><label>Lesson <select data-ll><option value="">All lessons (average per lesson)</option>${lessons.map((l) => `<option${l === LV.lesson ? " selected" : ""}>${E(l)}</option>`).join("")}</select></label>
          <label>Flag when a student leaves <input type="number" min="1" max="50" data-ln value="${LV.n}"> times or <input type="number" min="1" max="60" data-lm value="${LV.min}"> minutes in a lesson</label></div>
        <section class="card"><table class="ttab lv-t"><thead><tr><th>Student</th><th>${LV.lesson ? "Times left" : "Times left per lesson"}</th><th>${LV.lesson ? "Time away" : "Time away per lesson"}</th><th>Longest</th><th>Another window</th><th>Most often in</th><th>Lid closed</th><th></th></tr></thead><tbody>${rows.map((r) => `<tr${r.flag ? ' class="lv-flag"' : ""}><td><b>${E(r.n)}</b>${r.flag ? ' <span class="bkt-home lvf">Leaves often</span>' : ""}</td><td>${r.mine.length ? (LV.lesson ? r.mine.length : (Math.round(r.per * 10) / 10)) : 0}${!LV.lesson && r.mine.length ? ` <small class="muted">(${r.mine.length} in ${r.L} lesson${r.L === 1 ? "" : "s"})</small>` : ""}</td><td>${r.secs ? mins(Math.round(LV.lesson ? r.secs : r.secs / r.L)) : "–"}</td><td>${r.longest ? mins(r.longest) : "–"}</td><td>${r.win || "–"}</td><td>${E(r.top || "–")}</td><td class="muted">${r.lid || "–"}</td><td>${r.mine.length || r.lid ? `<button type="button" class="link" data-lw="${E(r.n)}">${LV.who === r.n ? "Hide" : "Every time"}</button>` : ""}</td></tr>${LV.who === r.n ? `<tr class="tdet"><td colspan="8">${use.filter((x) => nk(x.cls, x.name) === nk(LV.cls, r.n)).sort((a, b) => b.at - a.at).map((x) => `<div class="tatt${x.k === "lid" ? " muted" : ""}"><b>${E(dt(x.at))}</b> · ${E(x.lesson)} · ${E(x.sec || "–")} · ${E(kindTxt[x.k])}${x.nw ? " (window narrowed)" : ""} · ${mins(x.secs)}${x.q ? ` · on ${E(x.q)}` : ""}${x.k === "lid" ? " · not counted" : ""}</div>`).join("")}</td></tr>` : ""}`).join("")}</tbody></table></section>
        <div class="two"><section class="card"><h2>When it happens</h2><p class="muted">Times students in ${E(LV.cls)} left${LV.lesson ? ` ${E(LV.lesson)}` : ""}, by school day and hour (lid closes not counted).</p>${hs.length ? `<table class="lv-g"><thead><tr><th></th>${hs.map((h) => `<th>${String(h).padStart(2, "0")}:00</th>`).join("")}</tr></thead><tbody>${["", "Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => i ? `<tr><th>${d}</th>${hs.map((h) => { const v = grid[i + "|" + h] || 0; return `<td style="background:rgba(192,57,43,${(v / mx) * 0.75})" title="${v}">${v || ""}</td>`; }).join("")}</tr>` : "").join("")}</tbody></table>` : `<p>Nothing recorded yet.</p>`}</section>
          <section class="card"><h2>Which part of the lesson</h2>${Object.keys(secAll).length ? `<ul class="facts">${Object.entries(secAll).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<li><b>${v}</b> ${E(k)}</li>`).join("")}</ul>` : `<p>Nothing recorded yet.</p>`}</section></div>`;
      box.querySelector("[data-lc]").onchange = (e) => { LV.cls = e.target.value; LV.lesson = ""; LV.who = ""; draw(); };
      box.querySelector("[data-ll]").onchange = (e) => { LV.lesson = e.target.value; draw(); };
      const keep = () => { try { localStorage.setItem("jw-leave", JSON.stringify({ n: LV.n, min: LV.min })); } catch (e) { /* this time only */ } };
      box.querySelector("[data-ln]").onchange = (e) => { LV.n = Math.max(1, +e.target.value || 5); keep(); draw(); }; box.querySelector("[data-lm]").onchange = (e) => { LV.min = Math.max(1, +e.target.value || 3); keep(); draw(); };
      box.querySelectorAll("[data-lw]").forEach((b) => (b.onclick = () => { LV.who = LV.who === b.dataset.lw ? "" : b.dataset.lw; draw(); }));
      const gs = box.querySelector("[data-goset]"); if (gs) gs.onclick = () => show("settings");
    };
    draw();
  }
  // ---- unit tests: every attempt by every student, best and latest, and each attempt question by question ----
  async function testsTab(m) {
    m.innerHTML = `<div class="shead"><div><h1>Unit tests</h1><p>Students take a unit test from their home page: 15 questions from the lessons released so far (5 easy, 6 medium, 4 hard), aiming for 30 minutes. Each answer box is right or wrong, and a right final answer gets every mark. Some medium and hard questions show their steps, each with a mark; the same kinds of question come without steps in other attempts. The group compares the two over all a student's attempts (it needs at least two). They can take it as often as they like, with different questions each time. "At 30 min" is what they had scored when 30 minutes were up. Tests are taken in one go, full screen: if a student leaves (another tab or app, the lid, full screen, split screen, refreshing), the test stops and that attempt has no score; it shows here as <b>Stopped</b>, with when, why and how far they got. Students in the <b>Rest breaks</b> group (Students page) get a pause instead.</p></div></div><div data-tb><p class="wait">Loading the results…</p></div>`;
    const box = m.querySelector("[data-tb]"); let R, V = [];
    try { const j = await get({ t: "utests", key: key() }); if (!j.ok) throw new Error(j.error); R = j.rows; V = j.voids || []; } catch (e) { box.innerHTML = `<section class="card msg">Couldn't load the unit tests. ${e.message === "key" ? "" : "If this keeps happening, the live class script may need updating."}</section>`; return; }
    if (!R.length && !V.length) { box.innerHTML = `<section class="card msg">No unit tests taken yet.</section>`; return; }
    const RV = R.concat(V), cls = [...new Set(RV.map((r) => r.cls))].sort(), units = [...new Set(RV.map((r) => r.unit))].sort(), F = { c: cls[0], u: units[units.length - 1] };
    const pc = (a, b) => (b ? Math.round((a / b) * 100) : 0), mm = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    // My mistakes: how many of the unit's mistakes each student has marked "got it" (from their lessons' records, Do Now left out)
    let A = null; ANALYSIS.data(key(), user()).then((a) => { A = a || null; if (box.isConnected && A) draw(); }).catch(() => { /* the column says so */ });
    const revFor = (n) => { if (!A || !A.chapters) return null; const nk = String(n).toLowerCase(), S = {}, st = {};
      A.chapters.forEach((c) => { if (c.cls === F.c && String(c.name).toLowerCase() === nk && c.stats) S[c.lesson] = { title: c.title, s: c.stats }; });
      const items = HOME.revItems(S, F.u), ids = new Set(items.map(HOME.revId));
      (A.rev || []).forEach((r) => { if (r.cls !== F.c || String(r.name).toLowerCase() !== nk) return; const id = HOME.revId(r); if (ids.has(id) && (!st[id] || r.at > st[id].at)) st[id] = r; });
      return { n: items.length, got: items.filter((x) => (st[HOME.revId(x)] || {}).st === "got").length, last: Math.max(0, ...Object.values(st).map((r) => r.at)) }; };
    const revCell = (n) => { const r = revFor(n); if (!r) return `<td class="muted">${A ? "–" : "…"}</td>`; if (!r.n) return `<td class="muted" title="Everything handed in from this unit was right first time">None</td>`;
      return `<td class="${r.got === r.n ? "trev-all" : r.got ? "" : "muted"}" title="${r.last ? `Last revised ${E(HOME.when(r.last))}` : "Hasn't started revising"}"><b>${r.got}</b> of ${r.n}</td>`; };
    const draw = () => {
      const rows = R.filter((r) => r.cls === F.c && r.unit === F.u), by = {}; rows.forEach((r) => (by[r.name] = by[r.name] || []).push(r));
      const vs = V.filter((r) => r.cls === F.c && r.unit === F.u), vby = {}; vs.forEach((r) => (vby[r.name] = vby[r.name] || []).push(r));
      const revNames = A ? [...new Set((A.rev || []).filter((r) => r.cls === F.c && r.unit === F.u).map((r) => r.name))] : [];
      const names = [...new Set(Object.keys(by).concat(Object.keys(vby), revNames))].sort(), done = names.filter((n) => by[n]), lat = done.map((n) => by[n][by[n].length - 1]);
      const avg = lat.length ? Math.round(lat.reduce((a, r) => a + pc(r.score, r.max), 0) / lat.length) : 0, grp = {}; done.forEach((n) => (grp[n] = HOME.diagGroup(by[n])));
      const gc = {}; done.forEach((n) => (gc[grp[n].title] = (gc[grp[n].title] || 0) + 1));
      box.innerHTML = `<div class="row" style="display:flex;gap:18px;flex-wrap:wrap"><label>Class <select data-fc>${cls.map((c) => `<option${c === F.c ? " selected" : ""}>${E(c)}</option>`).join("")}</select></label><label>Unit <select data-fu>${units.map((u) => `<option value="${E(u)}"${u === F.u ? " selected" : ""}>${E((RV.find((r) => r.unit === u) || {}).unitName || u)}</option>`).join("")}</select></label></div>
        <p>${done.length} student${done.length === 1 ? " has" : "s have"} taken it · ${rows.length} attempt${rows.length === 1 ? "" : "s"} · average latest score ${avg}%${vs.length ? ` · <b class="tstop">${vs.length} stopped</b> (left the test, so no score)` : ""}</p><p class="tgrp">${Object.keys(gc).map((k) => `<span>${E(k)}: <b>${gc[k]}</b></span>`).join("")}</p>
        <table class="ttab"><thead><tr><th>Student</th><th>Group</th><th title="Mistakes from the unit's lessons the student has revised on their My mistakes page and marked 'Got it'">Mistakes revised</th><th>Attempts</th><th>Stopped</th><th>Best</th><th>Latest</th><th>At 30 min</th><th>When</th><th></th></tr></thead><tbody>${names.map((n) => { const nv = (vby[n] || []).length; if (!by[n]) return `<tr><td><b>${E(n)}</b></td><td>–</td>${revCell(n)}<td>0</td><td><b class="tstop">${nv}</b></td><td colspan="4" class="muted">No finished attempt yet</td><td><button type="button" class="link" data-tn="${E(n)}">See attempts</button></td></tr><tr class="tdet" data-td="${E(n)}" hidden><td colspan="10"></td></tr>`;
          const a = by[n], l = a[a.length - 1], b = a.reduce((x, y) => (pc(y.score, y.max) > pc(x.score, x.max) ? y : x));
          const G = grp[n]; return `<tr><td><b>${E(n)}</b></td><td><span class="tg g-${G.g}" title="${E(G.text)}${G.g !== "wait" ? ` Stepped fully right ${Math.round(G.sr * 100)}%, without steps ${Math.round(G.pr * 100)}%.${G.step ? ` Step: ${G.step}.` : ""}` : ""}">${E(G.title)}</span></td>${revCell(n)}<td>${a.length}</td><td>${nv ? `<b class="tstop">${nv}</b>` : "0"}</td><td>${b.score}/${b.max} (${pc(b.score, b.max)}%)</td><td>${l.score}/${l.max}</td><td>${l.inTime}/${l.max} · ${mm(l.secs)}</td><td>${E(HOME.when(l.at))}</td><td><button type="button" class="link" data-tn="${E(n)}">See attempts</button></td></tr><tr class="tdet" data-td="${E(n)}" hidden><td colspan="10"></td></tr>`; }).join("")}</tbody></table>`;
      box.querySelector("[data-fc]").onchange = (e) => { F.c = e.target.value; draw(); }; box.querySelector("[data-fu]").onchange = (e) => { F.u = e.target.value; draw(); };
      box.querySelectorAll("[data-tn]").forEach((b) => (b.onclick = () => { const tr = box.querySelector(`[data-td="${CSS.escape(b.dataset.tn)}"]`), td = tr.firstElementChild; tr.hidden = !tr.hidden; if (tr.hidden) return;
        const nm = b.dataset.tn, all = (by[nm] || []).map((r) => ({ r, at: r.at })).concat((vby[nm] || []).map((r) => ({ r, at: r.at, v: 1 }))).sort((x, y) => y.at - x.at);
        td.innerHTML = all.map(({ r, v }) => v ? `<div class="tatt tvoid"><b>Stopped</b> · ${E(HOME.when(r.at))} · ${E(r.why)} · got to question ${r.reached || 1} of ${r.of || "?"} · ${r.answered} answered · after ${mm(r.secs)} · no score</div>` : `<div class="tatt"><b>Attempt ${r.attempt}</b> · ${E(HOME.when(r.at))} · ${r.score}/${r.max} · at 30 min ${r.inTime}/${r.max} · ${mm(r.secs)}${r.calc ? " · calculator" : ""} <button type="button" class="link" data-ti="${E(r.id)}">Question by question</button><div data-tq="${E(r.id)}"></div></div>`).join("");
        td.querySelectorAll("[data-ti]").forEach((x) => (x.onclick = async () => { const host = td.querySelector(`[data-tq="${CSS.escape(x.dataset.ti)}"]`); host.innerHTML = `<span class="ldg">Loading…</span>`;
          try { const j = await get({ t: "utest", id: x.dataset.ti, key: key() }); if (!j.ok) throw new Error();
            host.innerHTML = `<ol class="tq">${j.items.map((it) => `<li class="${it.got === it.m ? "ok" : it.got ? "part" : "no"}"><span>${it.got}/${it.m}</span><span>${E(it.l === "X" ? "Cross-topic" : it.l)}${it.v === "s" ? " · with steps" : it.v === "p" ? " · without steps" : ""} · ${E(it.q)}</span><span>put <b>${E((it.a || []).join(", ") || "—")}</b>${it.got === it.m ? "" : ` · answer <b>${E((it.r || []).join(", "))}</b>`}</span></li>`).join("")}</ol>`; }
          catch (e) { host.textContent = "Couldn't load it."; } })); }));
    };
    draw();
  }
  function notesTab(m, sent) {
    const reps = S.replies || [], groups = {}; S.notes.forEach((n) => { const k = n.text + "|" + n.cls + "|" + Math.round(n.at / 60000) + "|" + n.ask; (groups[k] = groups[k] || []).push(n); });
    const sentList = Object.values(groups).sort((a, b) => b[0].at - a[0].at);
    m.innerHTML = `<div class="shead"><div><h1>Notes</h1><p>${T() ? "Leave a note for a student, a few students or the whole class: help, feedback, or a question to answer. It shows at the top of their home page and they can reply." : "Notes the teacher has sent to students, with their replies. Read-only."}</p></div></div>
      ${T() ? `<section class="card compose"><h2>New note</h2><div class="row"><label>Class <select data-c>${classOpts("", "")}</select></label><label>Lesson (optional) <select data-l><option value="">None</option>${(S.links || []).map((l) => `<option value="${E(l.id)}">${E(l.id)} ${E(l.title)}</option>`).join("")}</select></label></div>
        <fieldset><legend>Send to</legend><label class="radio"><input type="radio" name="to" value="all" checked> The whole class</label><label class="radio"><input type="radio" name="to" value="some"> Some students</label><div class="picks" data-picks hidden></div></fieldset>
        <label for="nt">Note</label><textarea id="nt" rows="4" placeholder="e.g. Great work on rounding today. Before next lesson, try this: round 0.04567 to 2 significant figures."></textarea>
        <label class="check"><input type="checkbox" data-ask> They need to answer it</label><div class="row end"><span class="err" data-err></span>${sent ? `<span class="okmsg">✓ Sent</span>` : ""}<button type="button" class="go" data-send>Send note</button></div></section>` : ""}
      <h2 class="sec">Sent notes</h2>${sentList.length ? sentList.map((g) => { const n = g[0], all = !n.name, who = all ? `${n.cls} (whole class)` : g.length > 1 ? `${g.length} students in ${n.cls}` : `${firstLast(n.name)} (${n.cls})`;
        const ids = g.map((x) => x.id), rs = reps.filter((r) => ids.includes(r.id)), seen = rs.filter((r) => r.seen).length, ans = rs.filter((r) => r.text), size = all ? (S.classes[n.cls] || []).length : g.length;
        return `<details class="card sent"><summary><span class="when">${when(n.at)}</span><b>${E(who)}</b>${n.lesson ? ` <span class="muted">${E(n.lesson)}</span>` : ""}<span class="sp"></span><span class="pill">Seen ${seen}/${size}</span>${n.ask ? `<span class="pill ${ans.length ? "y" : ""}">Answered ${ans.length}/${size}</span>` : ""}</summary><p class="nt">${E(n.text)}</p>
          ${ans.length ? `<h3>Answers</h3>${ans.map((r) => `<div class="ans"><b>${E(firstLast(r.name))}</b> <span class="muted">${when(r.at)}</span><p>${E(r.text)}</p></div>`).join("")}` : n.ask ? `<p class="muted">No answers yet.</p>` : ""}
          ${T() ? `<button type="button" class="link danger" data-del="${E(ids.join(","))}">Delete this note</button>` : ""}</details>`; }).join("") : `<p class="empty">No notes sent yet.</p>`}`;
    m.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => { if (!confirm("Delete this note? Students won't see it any more.")) return; for (const id of b.dataset.del.split(",")) await post({ t: "notedel", key: key(), id }); await refresh(); notesTab(m); }));
    if (!T()) return;
    const cSel = m.querySelector("[data-c]"), picks = m.querySelector("[data-picks]");
    const drawPicks = () => { picks.innerHTML = (S.classes[cSel.value] || []).map((n) => `<label class="pick"><input type="checkbox" value="${E(n)}"> ${E(n)}</label>`).join("") || "<span class='muted'>No students in this class.</span>"; };
    cSel.onchange = drawPicks; drawPicks();
    m.querySelectorAll('[name="to"]').forEach((r) => (r.onchange = () => { picks.hidden = m.querySelector('[name="to"]:checked').value !== "some"; }));
    m.querySelector("[data-send]").onclick = async () => {
      const text = m.querySelector("#nt").value.trim(), er = m.querySelector("[data-err]"), some = m.querySelector('[name="to"]:checked').value === "some", names = some ? [...picks.querySelectorAll("input:checked")].map((x) => x.value) : [];
      if (!cSel.value) return (er.textContent = "Choose a class."); if (some && !names.length) return (er.textContent = "Tick at least one student."); if (!text) return m.querySelector("#nt").focus();
      er.textContent = "Sending…"; try { const j = await post({ t: "note", key: key(), cls: cSel.value, names, text, ask: m.querySelector("[data-ask]").checked, lesson: m.querySelector("[data-l]").value }); if (!j.ok) throw new Error(); await refresh(); notesTab(m, true); }
      catch (e) { er.textContent = "Couldn't send it. Try again."; }
    };
  }

  // ---- the lessons students see on the home page: a library of every published lesson, by unit ----
  let LIB = null; // the Lessons tab as you're editing it (kept if you switch tabs before saving)
  const UOPEN = new Set(), LOPEN = new Set();
  function libBuild() {
    const P = HOME.pid, CAT = HOME.catalogue(), yearOf = (u) => (String(u).match(/Year\s*(\d+)/i) || [])[1] || "";
    const items = {}, others = [], unitOrder = [], seenU = {};
    CAT.forEach((c, ci) => (items[P(c.id)] = { id: c.id, title: c.title, unit: c.unit || "Other lessons", year: yearOf(c.unit), on: false, classes: "", bq: "auto", at: 0, ci, saved: false }));
    (S.links || []).forEach((x) => { const it = items[P(x.id)];
      if (it) { if (it.saved) return; Object.assign(it, { on: !x.hide, classes: x.classes || "", bq: x.bq || "auto", at: x.at || 0, saved: true }); if (!seenU[it.unit]) { seenU[it.unit] = 1; unitOrder.push(it.unit); } }
      else if (x.id) others.push({ id: x.id, title: x.title || "", unit: x.unit || "", url: x.url || "", year: x.year || "", classes: x.classes || "", bq: x.bq || "auto", at: x.at || 0, on: !x.hide }); });
    CAT.forEach((c) => { const u = items[P(c.id)].unit; if (!seenU[u]) { seenU[u] = 1; unitOrder.push(u); } });
    const savedOrder = (S.links || []).map((x) => items[P(x.id)]).filter(Boolean);
    const units = unitOrder.map((name) => {
      const ls = []; savedOrder.forEach((it) => { if (it.unit === name && !ls.includes(it)) ls.push(it); });
      Object.values(items).filter((it) => it.unit === name && !it.saved).sort((a, b) => a.ci - b.ci).forEach((it) => { // new lessons go in their place in the scheme
        let at = -1; ls.forEach((x, i) => { if (x.ci < it.ci) at = i; }); ls.splice(at + 1, 0, it); });
      return { name, ls, fresh: ls.some((it) => !it.saved) };
    });
    HOME.unitSort(units); // units are always in order (Unit 1, Unit 2, …); only lessons within a unit can be moved
    return { units, others, dirty: false };
  }
  function lessonsTab(m, note) {
    if (!LIB || !LIB.dirty) LIB = libBuild();
    const days = S.settings.bqDays, U = LIB.units, P = HOME.pid;
    const bqOpts = [["auto", days ? `${days} day${days === 1 ? "" : "s"} after the lesson` : "Straight after the lesson"], ["now", "Open now"], ["off", "Off"]];
    const allCls = Object.keys(S.classes || {}).sort(), clsFor = (y) => allCls.filter((c) => !y || (String(c).match(/^(\d+)/) || [])[1] === y);
    const setOf = (v) => String(v || "").toUpperCase().split(/[,;]+/).map((c) => c.trim()).filter(Boolean);
    const same = (arr, f) => arr.length && arr.every((x) => f(x) === f(arr[0])) ? f(arr[0]) : null;
    const chips = (y, cur, attr, mixed) => { const cs = clsFor(y), on = setOf(cur); return cs.length ? `<span class="chips">${cs.map((c) => `<button type="button" class="chip" ${attr}="${E(c)}" aria-pressed="${on.includes(c.toUpperCase())}">${E(c)}</button>`).join("")}</span>${mixed ? "" : `<small class="muted">${on.length ? "Only the classes picked" : `None picked: all Year ${E(y || "")} classes`}</small>`}` : `<small class="muted">All Year ${E(y || "")} classes (no class lists yet)</small>`; };
    const shown = U.reduce((n, u) => n + u.ls.filter((x) => x.on).length, 0) + LIB.others.filter((x) => x.on).length;
    m.innerHTML = `<div class="shead"><div><h1>Lessons</h1><p>Every lesson that's been published is here, in its unit. Switch a lesson on to show it to students. Units are always in order, Unit 1 first. Drag <b>⠿</b> (or use ▲▼) to change the order of lessons in a unit: students and the Teach tab follow your order. Then press <b>Save</b>.</p></div></div>
      <div class="lib-bar"><span class="pill y">${shown} showing to students</span><button type="button" class="ghost dark" data-xall="1">Open all units</button><button type="button" class="ghost dark" data-xall="0">Close all</button><span class="sp"></span><span class="note${LIB.dirty ? " bad" : ""}" data-note role="status">${E(LIB.dirty ? "Unsaved changes" : note || "")}</span><button type="button" class="go" data-save${LIB.dirty ? "" : " disabled"}>Save</button></div>
      <div class="lib" data-units>${U.map((u, ui) => { const n = u.ls.filter((x) => x.on).length, open = UOPEN.has(u.name), y = (u.ls[0] || {}).year || "";
        const uc = same(u.ls, (x) => setOf(x.classes).join(", ")), ub = same(u.ls, (x) => x.bq);
        return `<section class="lib-unit${open ? " is-open" : ""}" data-u="${ui}"><header class="lu-head">
          <button type="button" class="lu-tog" data-utog aria-expanded="${open}"><span class="chev" aria-hidden="true">▸</span><b>${E(u.name)}</b><span class="pill ${n === u.ls.length ? "y" : n ? "part" : ""}">${n === u.ls.length ? `All ${n} showing` : n ? `${n} of ${u.ls.length} showing` : `${u.ls.length} lessons, hidden`}</span>${u.fresh ? `<span class="pill new">New lessons</span>` : ""}</button>
          <span class="lu-acts"><button type="button" class="ghost dark sm" data-uall="1">Show all</button><button type="button" class="ghost dark sm" data-uall="0">Hide all</button></span></header>
          <div class="lu-body">
            <div class="lu-set"><div><b>Classes</b> ${uc === null ? `<small class="muted">Different for different lessons. Picking here sets them all.</small>` : ""}${chips(y, uc || "", "data-ucls", uc === null)}</div>
              </div>
            <ol class="lu-list">${u.ls.map((x, li) => { const k = P(x.id), cl = setOf(x.classes), diff = (uc === null && cl.length) ;
              return `<li class="li-row${x.on ? " on" : ""}" data-l="${E(k)}"><button type="button" class="grip" data-lgrip aria-label="Drag to move ${E(x.title)}">⠿</button><span class="num">${li + 1}</span>
                <span class="tt"><b>${E(x.title || x.id)}</b><small>${E(x.id)}${cl.length ? ` · only ${E(cl.join(", "))}` : ""}${x.saved ? "" : " · <i class=\"newtag\">new</i>"}</small></span>
                <label class="sw"><input type="checkbox" data-lon${x.on ? " checked" : ""}><span class="track" aria-hidden="true"></span><span class="lab">${x.on ? "Showing" : "Hidden"}</span></label>
                <button type="button" class="more" data-lmore aria-expanded="${LOPEN.has(k)}" aria-label="Settings for ${E(x.title)}">⋯</button>
                <span class="mvs"><button type="button" class="mv" data-lmv="-1" aria-label="Move up"${li ? "" : " disabled"}>▲</button><button type="button" class="mv" data-lmv="1" aria-label="Move down"${li < u.ls.length - 1 ? "" : " disabled"}>▼</button></span>
                <div class="li-more"${LOPEN.has(k) ? "" : " hidden"}><div><b>Classes for this lesson</b> ${chips(y, x.classes, "data-lcls")}</div></div></li>`; }).join("")}</ol>
          </div></section>`; }).join("") || `<p class="empty">No lessons have been published yet.</p>`}</div>
      ${LIB.others.length ? `<section class="card lib-other"><h2>Other lessons (added by link)</h2><p class="muted">These aren't in the lesson library. Students open them from the link.</p><ul>${LIB.others.map((x, i) => `<li><span class="tt"><b>${E(x.title || x.id)}</b><small>${E(x.id)}${x.unit ? " · " + E(x.unit) : ""}${x.url ? "" : " · no link"}</small></span><label class="sw"><input type="checkbox" data-oon="${i}"${x.on ? " checked" : ""}><span class="track" aria-hidden="true"></span><span class="lab">${x.on ? "Showing" : "Hidden"}</span></label><button type="button" class="x" data-odel="${i}" aria-label="Remove ${E(x.id)}">✕</button></li>`).join("")}</ul></section>` : ""}`;
    const dirty = (focus) => { LIB.dirty = true; const keepY = scrollY; lessonsTab(m); scrollTo(0, keepY); if (focus) { const f = m.querySelector(focus); if (f) f.focus(); } };
    const unitEl = (el) => U[+el.closest("[data-u]").dataset.u], itemEl = (el) => { const u = unitEl(el); return [u, u.ls.find((x) => P(x.id) === el.closest("[data-l]").dataset.l)]; };
    const toggleCls = (cur, c) => { const s2 = setOf(cur), k = c.toUpperCase(); return (s2.includes(k) ? s2.filter((z) => z !== k) : s2.concat(k)).join(", "); };
    m.querySelectorAll("[data-xall]").forEach((b) => (b.onclick = () => { U.forEach((u) => (b.dataset.xall === "1" ? UOPEN.add(u.name) : UOPEN.delete(u.name))); lessonsTab(m, note); }));
    m.querySelectorAll("[data-utog]").forEach((b) => (b.onclick = () => { const u = unitEl(b); UOPEN.has(u.name) ? UOPEN.delete(u.name) : UOPEN.add(u.name); const sec = b.closest(".lib-unit"); sec.classList.toggle("is-open"); b.setAttribute("aria-expanded", sec.classList.contains("is-open")); }));
    m.querySelectorAll("[data-uall]").forEach((b) => (b.onclick = () => { unitEl(b).ls.forEach((x) => (x.on = b.dataset.uall === "1")); dirty(); }));
    m.querySelectorAll("[data-ucls]").forEach((b) => (b.onclick = () => { const u = unitEl(b), cur = same(u.ls, (x) => setOf(x.classes).join(", ")) || "", nv = toggleCls(cur, b.dataset.ucls); u.ls.forEach((x) => (x.classes = nv)); dirty(); }));
    m.querySelectorAll("[data-ubq]").forEach((s2) => (s2.onchange = () => { if (!s2.value) return; unitEl(s2).ls.forEach((x) => (x.bq = s2.value)); dirty(); }));
    m.querySelectorAll("[data-lon]").forEach((c) => (c.onchange = () => { itemEl(c)[1].on = c.checked; dirty(); }));
    m.querySelectorAll("[data-lmore]").forEach((b) => (b.onclick = () => { const li = b.closest("li"), box = li.querySelector(".li-more"); box.hidden = !box.hidden; b.setAttribute("aria-expanded", !box.hidden); box.hidden ? LOPEN.delete(li.dataset.l) : LOPEN.add(li.dataset.l); }));
    m.querySelectorAll("[data-lcls]").forEach((b) => (b.onclick = () => { const it = itemEl(b)[1]; it.classes = toggleCls(it.classes, b.dataset.lcls); dirty(); }));
    m.querySelectorAll("[data-lbq]").forEach((s2) => (s2.onchange = () => { itemEl(s2)[1].bq = s2.value; dirty(); }));
    m.querySelectorAll("[data-lmv]").forEach((b) => (b.onclick = () => { const [u, it] = itemEl(b), i = u.ls.indexOf(it), j = i + +b.dataset.lmv; if (j < 0 || j >= u.ls.length) return; [u.ls[i], u.ls[j]] = [u.ls[j], u.ls[i]]; dirty(); }));
    m.querySelectorAll("[data-oon]").forEach((c) => (c.onchange = () => { LIB.others[+c.dataset.oon].on = c.checked; dirty(); }));
    m.querySelectorAll("[data-odel]").forEach((b) => (b.onclick = () => { LIB.others.splice(+b.dataset.odel, 1); dirty(); }));
    // drag with a mouse, a finger or a pen: hold ⠿ and move a lesson within its unit (units stay in number order)
    const drag = (grip, item, list, sel, done) => { grip.onpointerdown = (e) => { if (e.button > 0) return; e.preventDefault(); grip.focus({ preventScroll: true });
      const r0 = item.getBoundingClientRect(), dy = e.clientY - r0.top; item.classList.add("dragging"); list.classList.add("sorting");
      const r1 = item.getBoundingClientRect(); if (Math.abs(r1.top - r0.top) > 2) scrollBy(0, r1.top - r0.top); // units fold up while you drag one: keep it under your finger
      let lastY = e.clientY;
      const mv = (ev) => { const y = (lastY = ev.clientY); let before = null; for (const sib of list.querySelectorAll(sel)) { if (sib === item || sib.parentNode !== list) continue; const r = sib.getBoundingClientRect(); if (y < r.top + r.height / 2) { before = sib; break; } } if (before !== item.nextSibling && before !== item) list.insertBefore(item, before); };
      const tick = setInterval(() => { if (lastY < 70) scrollBy(0, -12); else if (lastY > innerHeight - 70) scrollBy(0, 12); }, 30);
      const up = () => { clearInterval(tick); removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); item.classList.remove("dragging"); list.classList.remove("sorting"); done([...list.querySelectorAll(sel)].filter((x) => x.parentNode === list)); };
      addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up); dy; };
      grip.onkeydown = (e) => { const d = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0; if (!d) return; e.preventDefault(); const els = [...list.querySelectorAll(sel)].filter((x) => x.parentNode === list), i = els.indexOf(item), j = i + d; if (j < 0 || j >= els.length) return; d < 0 ? list.insertBefore(item, els[j]) : list.insertBefore(els[j], item); done([...list.querySelectorAll(sel)].filter((x) => x.parentNode === list), true); }; };
    const units = m.querySelector("[data-units]");
    m.querySelectorAll("[data-lgrip]").forEach((g) => { const list = g.closest(".lu-list"); drag(g, g.closest(".li-row"), list, ".li-row", (els, key) => { const u = unitEl(g), id = g.closest("[data-l]").dataset.l, order = els.map((el) => u.ls.find((x) => P(x.id) === el.dataset.l)); if (order.every((x, i) => x === u.ls[i])) return; u.ls = order; dirty(key ? `[data-l="${id}"] [data-lgrip]` : ""); }); });
    m.querySelector("[data-save]").onclick = async () => {
      const nt = m.querySelector("[data-note]"), now = Date.now();
      const rows = LIB.units.flatMap((u) => u.ls.map((x) => ({ id: x.id, title: x.title, unit: x.unit, year: x.year, classes: x.classes, bq: x.bq, at: x.at || now, hide: !x.on })))
        .concat(LIB.others.map((x) => ({ id: x.id, title: x.title, unit: x.unit, url: x.url, year: x.year, classes: x.classes, bq: x.bq, at: x.at || now, hide: !x.on })));
      nt.className = "note"; nt.textContent = "Saving…";
      try { let j = await post({ t: "links", key: key(), links: rows }).catch(() => ({ ok: false, error: "no answer" })); if (!j.ok && j.error !== "key" && rows.some((r) => r.hide)) j = { ok: true }; if (!j.ok) throw new Error(j.error); // an older script may not manage the full list: the next step saves just the lessons switched on
        let warn = "";
        if (!j.hides && rows.some((r) => r.hide)) { // an older script: it would show hidden lessons, so save only the ones switched on
          j = await post({ t: "links", key: key(), links: rows.filter((r) => !r.hide) }); if (!j.ok) throw new Error(j.error);
          warn = " Your Apps Script is an older version, so it saved only the lessons switched on (in your order). Paste in the new Code.gs and deploy a new version to keep hidden lessons in their place."; }
        S.links = j.links; LIB = null; const n = S.links.filter((x) => !x.hide && (x.url || HOME.inside(x.id))).length;
        lessonsTab(m, `Saved. ${n} lesson${n === 1 ? "" : "s"} showing to students.${warn}`); }
      catch (e) { nt.className = "note bad"; nt.textContent = e.message === "key" ? "Your teacher key wasn't accepted." : `Couldn't save (${e.message || "no answer"}). Nothing has changed for students.`; }
    };
  }
  // ---- students: groups for the department view, and parent codes ----
  const GROUPS = ["PP", "SEND", "EAL", "HA", "Rest breaks"]; // Rest breaks: in unit tests, leaving pauses the test instead of ending it
  function studentsTab(m, cls, note) {
    const cs = Object.keys(S.classes).sort(); cls = cls || cs[0] || ""; const names = S.classes[cls] || [], G = {};
    names.forEach((n) => (G[n] = (S.groups[nk(cls, n)] || []).slice()));
    const extra = [...new Set(Object.values(S.groups).flat().filter((g) => !GROUPS.includes(g)))];
    m.innerHTML = `${PERM("students") ? "" : `<div class="kb-warn">Your school admin hasn't given you permission to change class lists or sign-in codes, so changes here won't save. Ask them under Permissions.</div>`}<div class="shead"><div><h1>Students</h1><p><b>Groups</b> let the department view compare groups of students, e.g. Pupil Premium (PP), SEND, EAL or higher attainers (HA). This is sensitive information: only add it if your school is happy for you to. <b>Rest breaks</b> is for students allowed rest breaks in tests: if they leave a unit test, it pauses instead of ending. <b>Parent codes</b> let parents read their child's book, once you turn parent access on in Settings (it's ${S.settings.parentOn ? "<b>on</b>" : "<b>off</b>"} now).</p></div></div>
      <div class="filters"><select data-c aria-label="Class">${classOpts(cls)}</select><label class="muted">Another group <input data-newg placeholder="e.g. Looked after" style="width:160px"></label><button type="button" class="ghost dark" data-addg>Add group</button><span class="sp"></span><button type="button" class="ghost dark" data-pc>Make parent codes</button></div>
      <div class="card"><table class="groups"><thead><tr><th>Student</th>${GROUPS.concat(extra).map((g) => `<th>${E(g)}</th>`).join("")}<th>Parent code</th></tr></thead><tbody>${names.map((n) => `<tr data-n="${E(n)}"><td>${E(n)}</td>${GROUPS.concat(extra).map((g) => `<td><input type="checkbox" aria-label="${E(n)}: ${E(g)}" data-g="${E(g)}"${G[n].includes(g) ? " checked" : ""}></td>`).join("")}<td><code>${E((S.pcodes || {})[nk(cls, n)] || "–")}</code></td></tr>`).join("")}</tbody></table>
      <div class="lrow"><span class="sp"></span><span class="note" data-note>${E(note || "")}</span><button type="button" class="go" data-save>Save groups</button></div></div>`;
    m.querySelector("[data-c]").onchange = (e) => studentsTab(m, e.target.value);
    m.querySelector("[data-addg]").onclick = () => { const g = m.querySelector("[data-newg]").value.trim().slice(0, 20); if (!g) return; const k = nk(cls, names[0] || ""); S.groups[k] = (S.groups[k] || []); if (!extra.includes(g) && !GROUPS.includes(g)) { extra.push(g); S.groups["_x|" + g] = [g]; } studentsTab(m, cls); };
    m.querySelector("[data-pc]").onclick = async (e) => { e.target.disabled = true; try { await post({ t: "parentcodes", key: key() }); await refresh(); studentsTab(m, cls, "Parent codes made for every student who didn't have one."); } catch (x) { e.target.disabled = false; } };
    m.querySelector("[data-save]").onclick = async () => {
      const rows = [...m.querySelectorAll("tbody tr")].map((tr) => ({ cls, name: tr.dataset.n, groups: [...tr.querySelectorAll("[data-g]:checked")].map((c) => c.dataset.g) }));
      m.querySelector("[data-note]").textContent = "Saving…";
      try { const j = await post({ t: "groups", key: key(), rows }); if (!j.ok) throw new Error(); await refresh(); studentsTab(m, cls, "Saved."); } catch (e) { m.querySelector("[data-note]").textContent = "Couldn't save. Try again."; }
    };
  }

  // ---- accounts: teachers (their own classes) and leaders (read-only, every class), each with a username and key ----
  function accessTab(m, note, fresh) {
    const A = (S.accounts || []).map((a) => Object.assign({ key: "" }, a)), owners = Object.assign({}, S.owners || {}), shown = fresh || {};
    const make = () => { const a = "abcdefghjkmnpqrstuvwxyz", d = "23456789", all = a + d, r = new Uint32Array(12); let k = "";
      do { crypto.getRandomValues(r); k = [...r].map((x) => all[x % all.length]).join(""); } while (!/[a-z]/.test(k) || !/[0-9]/.test(k)); return k; }; // a temporary key: they choose their own when they sign in
    const draw = () => {
      const teachers = A.filter((a) => a.role === "teacher" && a.user);
      m.innerHTML = `<div class="shead"><div><h1>Accounts</h1><p>Everyone signs in under "Teachers and staff" on the home page with a <b>username</b> and their own <b>key</b>. You're the owner (username <b>${E(S.user)}</b>): you can do everything.</p>
          <ul class="facts"><li><b>Teacher</b>: sets up their own classes (class lists, book codes, groups, parent codes), sees only their classes' books and results, marks their classes' work and sends notes to their classes.</li><li><b>Leader</b> (head of department, headteacher): reads every class's books, notes and the department view. Can't see book codes or parent codes, mark or change anything.</li></ul></div></div>
        <div class="card"><table class="links"><thead><tr><th>Username</th><th>Name</th><th>Email (for a forgotten key)</th><th>Account</th><th>Key</th><th></th></tr></thead><tbody>${A.map((a, i) => `<tr data-i="${i}"><td><input data-f="user" value="${E(a.user)}" placeholder="e.g. mokoro" autocapitalize="none" spellcheck="false"${a.at ? " readonly" : ""}></td><td><input data-f="name" value="${E(a.name)}" placeholder="e.g. Mrs Okoro"></td><td><input data-f="email" type="email" value="${E(a.email || "")}" placeholder="their school email"></td><td><select data-f="role"><option value="teacher"${a.role === "teacher" ? " selected" : ""}>Teacher</option><option value="leader"${a.role === "leader" || !a.role ? " selected" : ""}>Leader (read-only)</option><option value="admin"${a.role === "admin" ? " selected" : ""}>School admin</option></select></td><td>${a.key ? `<input data-f="key" value="${E(a.key)}"><small class="muted">A temporary key: give it to them now. Once saved it's kept scrambled and can't be shown again; they'll be asked to choose their own when they sign in.</small>` : shown[a.user] ? `<code>${E(shown[a.user])}</code>` : `${a.mc ? `<small class="muted">Temporary key (not changed yet)</small> ` : `<small class="muted">Their own key</small> `}<button type="button" class="ghost dark" data-newkey="${i}">Reset their key</button>`}</td><td><button type="button" class="x" data-del="${i}" aria-label="Remove ${E(a.user)}">✕</button></td></tr>`).join("") || `<tr><td colspan="6" class="muted">No accounts yet.</td></tr>`}</tbody></table>
          <div class="lrow"><button type="button" class="ghost dark" data-add>+ Add a person</button></div></div>
        ${(S.allClasses || []).length ? `<section class="card"><h2>Whose classes</h2><p class="muted">Each class belongs to you unless you give it to a teacher here. Teachers can also add classes of their own. Removing a teacher gives their classes back to you; their students' books stay.</p><div class="owners">${S.allClasses.map((c) => `<label>${E(c)} <select data-own="${E(c)}"><option value="">You</option>${teachers.map((t) => `<option value="${E(t.user)}"${owners[c] === t.user ? " selected" : ""}>${E(t.name || t.user)}</option>`).join("")}</select></label>`).join("")}</div></section>` : ""}
        <div class="lrow"><span class="sp"></span><span class="note" data-note>${E(note || "")}</span><button type="button" class="go" data-save>Save accounts</button></div>`;
      const rd = () => { m.querySelectorAll("tbody tr[data-i]").forEach((tr) => tr.querySelectorAll("[data-f]").forEach((inp) => (A[+tr.dataset.i][inp.dataset.f] = inp.dataset.f === "user" ? inp.value.trim().toLowerCase() : inp.value.trim()))); m.querySelectorAll("[data-own]").forEach((sel) => (owners[sel.dataset.own] = sel.value)); };
      m.querySelector("[data-add]").onclick = () => { rd(); A.push({ user: "", name: "", role: "teacher", key: make() }); draw(); const ins = m.querySelectorAll("tbody tr:last-child input"); if (ins[0]) ins[0].focus(); };
      m.querySelectorAll("[data-del]").forEach((b) => (b.onclick = () => { rd(); const a = A[+b.dataset.del]; if (a.at && !confirm(`Remove ${a.name || a.user}? Their key stops working straight away.`)) return; A.splice(+b.dataset.del, 1); draw(); }));
      m.querySelectorAll("[data-newkey]").forEach((b) => (b.onclick = () => { rd(); A[+b.dataset.newkey].key = make(); draw(); }));
      m.querySelectorAll("[data-f=role]").forEach((sel) => (sel.onchange = () => { rd(); draw(); }));
      m.querySelector("[data-save]").onclick = async () => { rd(); const nt = m.querySelector("[data-note]");
        const EM = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[a-z]{2,}$/i;
        const bad = A.find((a) => !/^[a-z0-9._-]{2,30}$/.test(a.user)) || A.find((a) => a.key && !keyOK(a.key)) || A.find((a) => a.email && !EM.test(a.email)); if (bad) { nt.className = "note bad"; nt.textContent = !/^[a-z0-9._-]{2,30}$/.test(bad.user) ? "Usernames use letters, numbers, dots or dashes, 2 to 30 characters." : bad.email && !EM.test(bad.email) ? `${bad.user}'s email doesn't look right.` : `${bad.user}'s key: ${KEYRULE.toLowerCase()}`; return; }
        nt.className = "note"; nt.textContent = "Saving…"; const given = {}; A.forEach((a) => { if (a.key) given[a.user] = a.key; });
        try { const j = await post({ t: "accounts", key: key(), accounts: A.map((a) => ({ user: a.user, name: a.name, email: a.email || "", role: a.role, key: a.key })), owners }); if (!j.ok) throw new Error(j.error === "user" ? `The username "${j.user}" is used twice, or is yours.` : j.error === "newkey" ? `${j.user} needs a key.` : j.error === "keyshort" ? `${j.user}'s key: ${KEYRULE.toLowerCase()} (and not your teacher key).` : j.error === "email" ? `${j.user}'s email doesn't look right.` : "Couldn't save.");
          S.accounts = j.accounts; S.owners = j.owners; accessTab(m, `Saved. ${j.accounts.length} account${j.accounts.length === 1 ? "" : "s"}.${Object.keys(given).length ? " Give each new key to its owner now: it can't be shown again after you leave this page." : ""}`, given); }
        catch (e) { nt.className = "note bad"; nt.textContent = e.message; } };
    };
    draw();
  }
  function settingsTab(m, note) {
    const st = S.settings;
    m.innerHTML = `<div class="shead"><div><h1>Settings</h1></div></div>
      <section class="card set"><h2>Parent access</h2><p>When this is on, parents can sign in on the home page with their child's class, name and parent code (Students tab), and read their child's book, lessons and notes. They can't change anything. <b>Only turn this on once your school has agreed.</b></p>
        <label class="switch"><input type="checkbox" data-po${st.parentOn ? " checked" : ""}> Parents can sign in</label></section>
      
      <section class="card set"><h2>Practice: similar questions</h2><p>When a student doesn't get full marks on a practice question, similar questions with new numbers follow until they get 3 right in a row. They always write their method in the notepad. Choose how those similar questions are marked. If a student gets 3 wrong in a row, you'll see them under <b>To mark</b>, and they're told you know.</p>
        <label class="switch"><input type="radio" name="pmark" value="box" data-pm${st.pmark !== "self" ? " checked" : ""}${(st.locks || {}).pmark ? " disabled" : ""}> They type the answer and the page checks it</label><br>
        <label class="switch"><input type="radio" name="pmark" value="self" data-pm${st.pmark === "self" ? " checked" : ""}${(st.locks || {}).pmark ? " disabled" : ""}> They mark their own work against the answer</label>${(st.locks || {}).pmark ? `<p class="muted">Locked by the company.</p>` : ""}</section>
      ${levelsCard(st)}
      <section class="card set"><h2>Leaving lessons</h2><p>When this is on, lessons record each time a student leaves during school hours (another tab or app, minimising, or a long spell in another window). You see it under <b>Leaving lessons</b>. Nothing is recorded out of school hours. <b>Only turn this on once your school's data protection officer has agreed</b>, and tell students and parents it's happening.</p>
        <label class="switch"><input type="checkbox" data-offtab${st.offtab ? " checked" : ""}> Record when students leave a lesson (school hours only)</label></section>
      <section class="card set"><h2>School hours</h2><p>Used to compare each student's work in school with their work out of hours (on their profile, in Class analysis and in Books). Weekends and the holidays you've entered under Outstanding work count as out of hours.</p>
        <table class="hrs"><tbody>${["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((dn, i) => { const h = (st.hours || {})[i + 1] || (st.hours || {})[String(i + 1)] || ["08:30", "15:30"], off = !h.length;
          return `<tr data-hd="${i + 1}"><th>${dn}</th><td><input type="time" data-h0 value="${off ? "08:30" : E(h[0])}"${off ? " disabled" : ""} aria-label="${dn} start"> to <input type="time" data-h1 value="${off ? "15:30" : E(h[1])}"${off ? " disabled" : ""} aria-label="${dn} end"></td><td><label class="check"><input type="checkbox" data-hoff${off ? " checked" : ""}> No school</label></td></tr>`; }).join("")}</tbody></table></section>
      <div class="lrow"><span class="sp"></span><span class="note" data-note>${E(note || "")}</span><button type="button" class="go" data-save>Save settings</button></div>
      ${mailCard(S.mail)}`;
    m.querySelectorAll("[data-hoff]").forEach((c) => (c.onchange = () => c.closest("tr").querySelectorAll("input[type=time]").forEach((x) => (x.disabled = c.checked))));
    mailWire(m);
    const hoursIn = () => { const o = {}; m.querySelectorAll("[data-hd]").forEach((tr) => { const d = tr.dataset.hd, a = tr.querySelector("[data-h0]").value, b = tr.querySelector("[data-h1]").value; o[d] = tr.querySelector("[data-hoff]").checked ? [] : [a, b]; }); return o; };
    m.querySelector("[data-save]").onclick = async () => { const nt = m.querySelector("[data-note]"); nt.textContent = "Saving…";
      const bad = [...m.querySelectorAll("[data-hd]")].find((tr) => !tr.querySelector("[data-hoff]").checked && !(tr.querySelector("[data-h0]").value < tr.querySelector("[data-h1]").value));
      if (bad) { nt.textContent = `${bad.querySelector("th").textContent}: the end of the school day must be after the start.`; return; }
      try { const j = await post({ t: "settings", key: key(), parentOn: m.querySelector("[data-po]").checked, bqDays: +(S.settings && S.settings.bqDays) || 0, pmark: (S.settings.locks || {}).pmark ? undefined : (m.querySelector("[data-pm]:checked") || {}).value || "box", hours: hoursIn(), offtab: m.querySelector("[data-offtab]").checked, ...levelsIn(m) }); if (!j.ok) throw new Error(); S.settings = j.settings; settingsTab(m, "Saved."); } catch (e) { nt.textContent = "Couldn't save. Try again."; } };
  }
  // ---- settings that come in levels: the company's default, then the school's own value (blank = the default); a company lock wins ----
  const LEVELS = [["gapF", "Mind the Gap: right first time", "%", "gap"], ["gapD", "Mind the Gap: questions answered", "%", "gap"], ["effort", "Working: flag when a student writes less than the markscheme by more than", "%", "effort"]];
  function levelsCard(st) {
    const sc = st.school || {}, D = st.defaults || {}, L = st.locks || {};
    return `<section class="card set"><h2>Thresholds</h2><p>Leave a box empty to use the company's default. Teachers can change their own classes' Mind the Gap thresholds if you allow it under <b>Permissions</b>.</p>
      <table class="hrs"><tbody>${LEVELS.map(([k, l, u, lk]) => `<tr><th>${E(l)}</th><td>${L[lk] ? `<b>${E(String(D[k]))}${u}</b> <span class="muted">Locked by the company</span>` : `<input type="number" min="0" max="100" data-lv="${k}" value="${E(String(sc[k] === undefined ? "" : sc[k]))}" placeholder="${E(String(D[k]))}" style="width:90px" aria-label="${E(l)}"> ${u} <span class="muted">Company default: ${E(String(D[k]))}${u}</span>`}</td></tr>`).join("")}</tbody></table></section>`;
  }
  const levelsIn = (m) => { const o = {}; m.querySelectorAll("[data-lv]").forEach((x) => (o[x.dataset.lv] = x.value.trim())); return o; };
  // ---- Permissions: what teachers and leaders may do beyond their usual, for everyone in a role and for one person (a person's setting wins) ----
  const PERMS = [["students", "Manage students and sign-in codes", "Class lists, codes, parent codes, moving and renaming students"], ["set:pmark", "Practice marking mode", "", "pmark"], ["set:gap", "Mind the Gap thresholds", "For their own classes", "gap"], ["set:effort", "Working (effort) threshold", "", "effort"]];
  async function permsTab(m, note) {
    m.innerHTML = `<div class="shead"><div><h1>Permissions</h1></div></div><p class="muted">Loading…</p>`;
    let j; try { j = await get({ t: "perms", key: key() }); if (!j.ok) throw new Error(); } catch (e) { m.innerHTML = `<section class="card msg">Couldn't load permissions. Update the live class script, then try again.</section>`; return; }
    const P = j.perms, L = (S.settings && S.settings.locks) || {}, people = (j.accounts || []).filter((a) => a.role === "teacher" || a.role === "leader");
    const box = (on, attrs, dis) => `<input type="checkbox" ${attrs}${on ? " checked" : ""}${dis ? " disabled" : ""}>`;
    m.innerHTML = `<div class="shead"><div><h1>Permissions</h1><p>What teachers and leaders may do beyond their usual. Set it for everyone in a role, then change it for one person if you need to: a person's setting wins.</p></div></div>
      <section class="card"><h2>By role</h2><table class="links"><thead><tr><th>Permission</th><th>Teachers</th><th>Leaders</th></tr></thead><tbody>${PERMS.map(([k, l, h, lk]) => `<tr><td><b>${E(l)}</b>${h ? `<br><small class="muted">${E(h)}</small>` : ""}${lk && L[lk] ? `<br><small class="muted">Locked by the company: nobody can change it.</small>` : ""}</td>${["teacher", "leader"].map((r) => `<td>${box(((P.roles || {})[r] || {})[k], `data-r="${r}" data-k="${k}" aria-label="${E(l)}: ${r}s"`, lk && L[lk])}</td>`).join("")}</tr>`).join("")}</tbody></table></section>
      <section class="card"><h2>For one person</h2>${people.length ? `<div style="overflow-x:auto"><table class="links"><thead><tr><th>Person</th>${PERMS.map(([, l]) => `<th>${E(l)}</th>`).join("")}</tr></thead><tbody>${people.map((a) => `<tr><td><b>${E(a.name || a.user)}</b><br><small class="muted">${a.role === "teacher" ? "Teacher" : "Leader"}</small></td>${PERMS.map(([k, l]) => { const v = ((P.people || {})[a.user] || {})[k];
        return `<td><select style="width:140px" data-u="${E(a.user)}" data-k="${k}" aria-label="${E(l)}: ${E(a.name || a.user)}"><option value=""${v === undefined ? " selected" : ""}>As their role</option><option value="1"${v === 1 ? " selected" : ""}>Yes</option><option value="0"${v === 0 ? " selected" : ""}>No</option></select></td>`; }).join("")}</tr>`).join("")}</tbody></table></div>` : `<p class="muted">No teachers or leaders yet. Add them under Staff accounts.</p>`}</section>
      <div class="lrow"><span class="sp"></span><span class="note" data-note>${E(note || "")}</span><button type="button" class="go" data-save>Save permissions</button></div>`;
    m.querySelector("[data-save]").onclick = async () => { const nt = m.querySelector("[data-note]"); nt.className = "note"; nt.textContent = "Saving…";
      const roles = { teacher: {}, leader: {} }, ppl = {};
      m.querySelectorAll("[data-r]").forEach((c) => (roles[c.dataset.r][c.dataset.k] = c.checked ? 1 : 0));
      m.querySelectorAll("[data-u]").forEach((x) => { if (x.value !== "") (ppl[x.dataset.u] = ppl[x.dataset.u] || {})[x.dataset.k] = +x.value; });
      try { const r = await post({ t: "perms", key: key(), roles, people: ppl }); if (!r.ok) throw new Error(); permsTab(m, "Saved."); } catch (e) { nt.className = "note bad"; nt.textContent = "Couldn't save. Try again."; } };
  }
  // ---- School: the school's data to keep (a zip), and every change the company has made here ----
  const COLOG = { settings: "Changed settings", setcode: "Changed a sign-in code", newcodes: "Made new sign-in codes", classes: "Changed class lists", accounts: "Changed staff accounts", perms: "Changed permissions",
    rename: "Moved or renamed a student", sidlink: "Matched a student's record", parentcodes: "Made parent codes", classrule: "Changed a class setting", gapthr: "Changed Mind the Gap thresholds", gaptarget: "Changed a Mind the Gap target",
    level: "Changed a student's level", emails: "Changed students' emails", links: "Changed the lessons list", holidays: "Changed holidays", excuse: "Excused a student", note: "Sent a note", notedel: "Deleted a note", export: "Downloaded the school's data", mail: "Changed the email settings", groups: "Changed groups" };
  async function schoolTab(m) {
    m.innerHTML = `<div class="shead"><div><h1>${E(S.school || "Your school")}</h1><p>Download everything your school has recorded, and see any change the company has made while helping you.</p></div></div>
      <section class="card set"><h2>Download your school's data</h2><p>Every sheet of your school's records (classes, sign-in codes, hand-ins, marks, notes, Mind the Gap and more), as spreadsheet files in one zip. Students' books stay in your Drive folders.</p>
        <div class="lrow"><span class="sp"></span><span class="note" data-xn></span><button type="button" class="go" data-x>Download</button></div></section>
      <section class="card"><h2>Changes made by the company</h2><div data-log><p class="muted">Loading…</p></div></section>`;
    m.querySelector("[data-x]").onclick = async (e) => { const nt = m.querySelector("[data-xn]"); e.target.disabled = true; nt.textContent = "Preparing…";
      try { const j = await post({ t: "export", key: key() }); if (!j.ok) throw new Error();
        const b = Uint8Array.from(atob(j.zip), (c) => c.charCodeAt(0)), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([b], { type: "application/zip" })); a.download = j.name; document.body.appendChild(a); a.click(); a.remove(); nt.textContent = "Downloaded."; }
      catch (x) { nt.className = "note bad"; nt.textContent = "Couldn't prepare the download. Try again."; } e.target.disabled = false; };
    try { const j = await get({ t: "colog", key: key() }); const L = m.querySelector("[data-log]"); if (!j.ok) throw new Error();
      L.innerHTML = j.rows.length ? `<table class="links"><thead><tr><th>When</th><th>What</th><th>Details</th><th>Result</th></tr></thead><tbody>${j.rows.map((r) => `<tr><td class="nowrap">${E(new Date(r.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }))}</td><td>${E(COLOG[r.t] || r.t)}</td><td>${E(r.what)}</td><td>${E(r.result)}</td></tr>`).join("")}</tbody></table>` : `<p class="muted">The company hasn't changed anything in your school.</p>`; }
    catch (e) { m.querySelector("[data-log]").innerHTML = `<p class="muted">Couldn't load the log.</p>`; }
  }
  // ---- Company: every school, its admin and subscription; the defaults and locks every school starts from; support (going inside a school) ----
  function enterSchool(sc) { try { window.__SC = sc; if (sc) sessionStorage.setItem("jw-sc", sc); else sessionStorage.removeItem("jw-sc"); } catch (e) { /* this tab only */ } S = null; tab = ""; open(); }
  async function companyTab(m, note) {
    const co = (o) => post(Object.assign({ t: "co", key: key(), user: user() }, o));
    let j; try { j = await co({ op: "list" }); if (!j.ok) throw new Error(); } catch (e) { m.innerHTML = `<section class="card msg">Couldn't load the schools. Update the live class script, then try again.</section>`; return; }
    const D = j.defaults, L = j.locks, live = j.schools.filter((x) => !x.deleted), day = (t) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    const mk = () => { const a = "abcdefghjkmnpqrstuvwxyz23456789", r = new Uint32Array(12); let k = ""; do { crypto.getRandomValues(r); k = [...r].map((x) => a[x % a.length]).join(""); } while (!/[a-z]/.test(k) || !/[0-9]/.test(k)); return k; };
    m.innerHTML = `<div class="shead"><div><h1>Schools</h1><p>Every school on SucceedEd. Each one's classes, students and records are kept apart; only you can go inside another school, and everything you change there is logged for its admin.</p></div></div>
      <section class="card"><table class="links"><thead><tr><th>School</th><th>Since</th><th>Subscription</th><th></th></tr></thead><tbody>${live.map((x) => `<tr><td><b>${E(x.name || (x.id === "s1" ? "Your school" : x.id))}</b><br><small class="muted">School code ${E(x.id)}</small></td><td>${x.at ? day(x.at) : ""}</td>
        <td>${x.off ? `Ended ${day(x.offAt)}. Data deleted ${day(x.offAt + 90 * 864e5)} unless renewed.` : "Active"}</td>
        <td class="nowrap"><button type="button" class="ghost dark" data-ren="${E(x.id)}">Rename</button> ${x.id !== "s1" ? `<button type="button" class="ghost dark" data-in="${E(x.id)}">Go inside</button> <button type="button" class="ghost dark" data-sub="${E(x.id)}" data-on="${x.off ? 1 : 0}">${x.off ? "Renew" : "End subscription"}</button>` : `<small class="muted">Your own school</small>`}</td></tr>`).join("")}</tbody></table></section>
      <section class="card set"><h2>Add a school</h2><p>The school's admin signs in with this username and temporary key, then chooses their own key.</p>
        <label>School name <input data-n maxlength="80" style="width:280px"></label> <label>Admin username <input data-u autocapitalize="none" spellcheck="false" style="width:160px"></label> <label>Admin name <input data-an style="width:180px"></label> <label>Admin email <input data-ae type="email" style="width:240px"></label>
        <p>Temporary key: <code data-k>${mk()}</code></p><div class="lrow"><span class="sp"></span><button type="button" class="go" data-add>Add school</button></div></section>
      <section class="card set"><h2>Defaults and locks</h2><p>Every school starts from these. A school can set its own value unless you lock it; a lock applies to every school.</p>
        <table class="hrs"><tbody><tr><th>Practice marking mode</th><td><select data-d="pmark"><option value="box"${D.pmark !== "self" ? " selected" : ""}>They type the answer and the page checks it</option><option value="self"${D.pmark === "self" ? " selected" : ""}>They mark their own work</option></select></td><td><label class="check"><input type="checkbox" data-l="pmark"${L.pmark ? " checked" : ""}> Lock</label></td></tr>
        <tr><th>Mind the Gap: right first time</th><td><input type="number" data-d="gapF" value="${E(String(D.gapF))}" style="width:90px"> %</td><td rowspan="2"><label class="check"><input type="checkbox" data-l="gap"${L.gap ? " checked" : ""}> Lock both</label></td></tr>
        <tr><th>Mind the Gap: questions answered</th><td><input type="number" data-d="gapD" value="${E(String(D.gapD))}" style="width:90px"> %</td></tr>
        <tr><th>Working: flag when more than this % below the markscheme</th><td><input type="number" data-d="effort" value="${E(String(D.effort))}" style="width:90px"> %</td><td><label class="check"><input type="checkbox" data-l="effort"${L.effort ? " checked" : ""}> Lock</label></td></tr></tbody></table>
        <div class="lrow"><span class="sp"></span><span class="note" data-note>${E(note || "")}</span><button type="button" class="go" data-dsave>Save defaults and locks</button></div></section>`;
    const nt = m.querySelector("[data-note]");
    m.querySelectorAll("[data-in]").forEach((b) => (b.onclick = () => enterSchool(b.dataset.in)));
    m.querySelectorAll("[data-ren]").forEach((b) => (b.onclick = async () => { const x = live.find((y) => y.id === b.dataset.ren), n = prompt("The school's name, as its staff will see it:", x.name || ""); if (n === null || !n.trim()) return;
      const r = await co({ op: "rename", sc: x.id, name: n.trim() }); if (x.id === "s1" && r.ok) S.school = n.trim(); companyTab(m, r.ok ? "Renamed." : "Couldn't rename."); }));
    m.querySelectorAll("[data-sub]").forEach((b) => (b.onclick = async () => { const x = live.find((y) => y.id === b.dataset.sub), on = b.dataset.on === "1";
      if (!on && !confirm(`End ${x.name}'s subscription? Its staff and students can't sign in from now. Its data is kept for 90 days in case they renew, then deleted for good.`)) return;
      const r = await co({ op: on ? "on" : "off", sc: x.id }); companyTab(m, r.ok ? (on ? `${x.name} renewed.` : `${x.name}'s subscription ended.`) : "Couldn't change that."); }));
    m.querySelector("[data-add]").onclick = async () => { const v = (a) => m.querySelector(a).value.trim(), k = m.querySelector("[data-k]").textContent;
      if (!v("[data-n]") || !/^[a-z0-9._-]{2,30}$/.test(v("[data-u]").toLowerCase())) { nt.className = "note bad"; nt.textContent = "Give the school a name and its admin a username."; return; }
      const r = await co({ op: "add", name: v("[data-n]"), admin: v("[data-u]").toLowerCase(), adminName: v("[data-an]"), adminEmail: v("[data-ae]"), adminKey: k });
      companyTab(m, r.ok ? `Added ${v("[data-n]")} (school code ${r.id}). Give its admin the username ${v("[data-u]").toLowerCase()} and the key ${k} now: the key can't be shown again.` : "Couldn't add the school: check the username and try again."); };
    m.querySelector("[data-dsave]").onclick = async () => { const defaults = {}, locks = {}; m.querySelectorAll("[data-d]").forEach((x) => (defaults[x.dataset.d] = x.value)); m.querySelectorAll("[data-l]").forEach((x) => (locks[x.dataset.l] = x.checked ? 1 : 0));
      const a = await co({ op: "defaults", defaults }), b = await co({ op: "locks", locks }); companyTab(m, a.ok && b.ok ? "Saved." : "Couldn't save."); };
  }
  // ---- who students' emails (forgotten book codes) come from ----
  const MAILRE = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[a-z]{2,}$/i;
  function mailNote(r, mm) {
    if (!r) return "";
    if (r === "owner") return `✓ Emails are sent from ${E(mm.me || "this Google account")}.`;
    if (r === "alias") return `✓ Emails are sent from ${E(mm.from)}.`;
    return `⚠ ${E(mm.from)} isn't set up yet, so for now emails come from ${E(mm.me || "the script's Google account")} and replies go to ${E(mm.replyTo || mm.from)}. To send from ${E(mm.from)}: in Gmail (${E(mm.me || "the account that owns the script")}) open Settings → See all settings → Accounts → “Send mail as” → Add another email address, follow the steps to verify it, then press Save and check here again.`;
  }
  function mailCard(mm) {
    if (!mm) return `<section class="card set"><h2>Emails to students</h2><p class="muted">Update your live class script to choose who students' emails come from.</p></section>`;
    return `<section class="card set" data-mail><h2>Emails to students</h2><p>Students who forget their book code get a reset code by email. Choose the address it comes from: your school email, or a company address later. If it isn't ${E(mm.me || "the Google account that owns the script")}, Gmail needs it added as a “Send mail as” address first; this page tells you if it isn't.</p>
      <label>Send from <input type="email" data-mf value="${E(mm.from)}" placeholder="${E(mm.me || "you@school.org.uk")}" style="width:300px"></label>
      <label>Sender name <input data-mn value="${E(mm.name || "SucceedEd")}" maxlength="60" style="width:220px"></label>
      <label>Replies go to (optional) <input type="email" data-mr value="${E(mm.replyTo)}" placeholder="Same as Send from" style="width:300px"></label>
      <div class="lrow"><span class="sp"></span><button type="button" data-mtest style="white-space:nowrap;flex:none">Send me a test</button><button type="button" class="go" data-msave style="white-space:nowrap;flex:none">Save and check</button></div><p class="note" data-mnote style="margin:8px 0 0"></p></section>`;
  }
  function mailWire(m) {
    const c = m.querySelector("[data-mail]"); if (!c) return; const nt = c.querySelector("[data-mnote]");
    c.querySelector("[data-msave]").onclick = async () => {
      const from = c.querySelector("[data-mf]").value.trim(), replyTo = c.querySelector("[data-mr]").value.trim(), name = c.querySelector("[data-mn]").value.trim();
      if ((from && !MAILRE.test(from)) || (replyTo && !MAILRE.test(replyTo))) { nt.className = "note bad"; nt.textContent = "That doesn't look like an email address."; return; }
      nt.className = "note"; nt.textContent = "Saving and checking…";
      try { const j = await post({ t: "mail", key: key(), from, replyTo, name }); if (!j.ok) throw new Error(j.error === "unknown" ? "Update your live class script first." : "Couldn't save.");
        S.mail = j.mail; nt.className = j.route === "fallback" ? "note bad" : "note"; nt.innerHTML = mailNote(j.route, j.mail); }
      catch (e) { nt.className = "note bad"; nt.textContent = e.message || "Couldn't save. Try again."; } };
    c.querySelector("[data-mtest]").onclick = async () => { nt.className = "note"; nt.textContent = "Sending…";
      try { const j = await post({ t: "mailtest", key: key() }); if (!j.ok) throw new Error(j.error === "unknown" ? "Update your live class script first." : "Couldn't send: " + (j.detail || "check the address and try again."));
        nt.innerHTML = `Test sent to ${E(j.to)}. ${j.route === "fallback" ? mailNote("fallback", S.mail) : "Check that inbox (and junk)."}`; nt.className = j.route === "fallback" ? "note bad" : "note"; }
      catch (e) { nt.className = "note bad"; nt.textContent = e.message; } };
  }
  // ---- teach: open a lesson right here, already signed in (your teacher key goes with it) ----
  async function teachTab(m) {
    m.innerHTML = `<div class="shead"><div><h1>Teach</h1><p>Open a lesson here and it's ready to teach: you're signed in, so Live class, live screens and the board work straight away.${OWN() ? "" : " (Live class, live screens and the board use the owner's teacher key for now.)"}</p></div></div><section class="card exg" data-exg><h2>Groups from the last exit ticket</h2><p class="muted">Loading the exit tickets…</p></section><div data-tl class="muted">Loading the lessons…</div>`;
    exitGroups(m.querySelector("[data-exg]"));
    await HOME.pagesReady(); const links = S.links || [], seen = {}, L = [];
    const add = (x) => { const k = HOME.pid(x.id); if (seen[k]) return; seen[k] = 1; L.push(x); };
    const cat = (id) => HOME.catalogue().find((c) => HOME.pid(c.id) === HOME.pid(id)), fix = (x) => { const c = cat(x.id); return c ? Object.assign({}, x, { title: c.title || x.title, unit: c.unit || x.unit }) : x; };
    links.filter((x) => HOME.inside(x.id)).map(fix).forEach(add); HOME.catalogue().forEach((c) => add({ id: c.id, title: c.title, unit: c.unit })); // in the order of the Lessons tab, then any not in it yet
    const other = links.filter((x) => x.url && !HOME.inside(x.id));
    const units = []; L.forEach((x) => { let u = units.find((v) => v.name === (x.unit || "Lessons")); if (!u) units.push((u = { name: x.unit || "Lessons", ls: [] })); u.ls.push(x); }); HOME.unitSort(units);
    m.querySelector("[data-tl]").innerHTML = (units.map((u) => `<section class="unit"><h2>${E(u.name)}</h2><ol class="lessons">${u.ls.map((x, i) => `<li><span class="num">${i + 1}</span><span class="tt"><b>${E(x.title || x.id)}</b><small>${E(x.id)}</small></span><span></span><button type="button" class="opn" data-teachit="${E(x.id)}">Open to teach</button></li>`).join("")}</ol></section>`).join("") || `<p class="empty">No lessons are published to open here yet.</p>`)
      + (other.length ? `<p class="muted">Still pasted the old way (open them from your site): ${other.map((x) => E(x.id)).join(", ")}.</p>` : "");
    m.querySelectorAll("[data-teachit]").forEach((b) => (b.onclick = () => HOME.openLesson(L.find((x) => x.id === b.dataset.teachit), "teacher")));
  }
  // ---- exit ticket groups: who's ready to move on, who needs a check, who needs reteaching (from the last lesson's exit ticket) ----
  const EG = { cls: "", lesson: "" };
  function exitSort(c) { // one student's exit ticket for one lesson → { g: "ready" | "check" | "reteach" | "none", why: [] }
    const st = c && c.stats, xs = (st && st.exit) || [], B = (st && st.exitB) || [];
    if (!xs.some((x) => x.res)) return { g: "none", why: [] };
    const why = [], res = xs.map((x) => { let r = x.res; const b = B.find((y) => y.lo === x.lo); if (r === 3 && b && b.res === 1) r = 2; return { lo: x.lo, r, conf: x.conf || 0, b: r === 2 && x.res === 3 }; });
    const not = res.filter((x) => x.r === 3), later = res.filter((x) => x.r === 2), skip = res.filter((x) => !x.r), guess = res.filter((x) => x.r === 1 && x.conf === 1), sure = not.filter((x) => x.conf === 3);
    if (not.length) { why.push(`not right: ${not.map((x) => "L.O." + x.lo).join(", ")}`); if (sure.length) why.push("certain but wrong"); return { g: "reteach", why }; }
    if (later.length) why.push(`right after a retry: ${later.map((x) => "L.O." + x.lo + (x.b ? " (on exit ticket B)" : "")).join(", ")}`);
    if (guess.length) why.push(`right but guessing: ${guess.map((x) => "L.O." + x.lo).join(", ")}`);
    if (skip.length) why.push(`didn't answer: ${skip.map((x) => "L.O." + x.lo).join(", ")}`);
    return { g: why.length ? "check" : "ready", why };
  }
  async function exitGroups(box) {
    let A = ANALYSIS.peek ? ANALYSIS.peek() : null; if (!A) A = await ANALYSIS.data(key(), user()); if (!box.isConnected) return;
    if (!A) { box.innerHTML = `<h2>Groups from the last exit ticket</h2><p class="muted">Couldn't load the exit tickets. Try Refresh.</p>`; return; }
    const ch = (A.chapters || []).filter((c) => c.stats && (c.stats.exit || []).some((x) => x.res)), classes = Object.keys(A.classes || {}).filter((c) => ch.some((x) => x.cls === c)).sort();
    if (!classes.length) { box.innerHTML = `<h2>Groups from the last exit ticket</h2><p class="muted">No exit tickets yet. After a lesson, the students who did its exit ticket are sorted here into ready to move on, needs a check and needs reteaching.</p>`; return; }
    const latest = (c) => ch.filter((x) => x.cls === c).sort((a, b) => b.at - a.at)[0];
    if (!classes.includes(EG.cls)) EG.cls = (ch.slice().sort((a, b) => b.at - a.at)[0] || {}).cls || classes[0];
    const lessons = [...new Set(ch.filter((x) => x.cls === EG.cls).sort((a, b) => b.at - a.at).map((x) => x.lesson))];
    if (!lessons.includes(EG.lesson)) EG.lesson = (latest(EG.cls) || {}).lesson || lessons[0];
    const title = (l) => (ch.find((x) => x.lesson === l) || {}).title || l, roster = (A.classes[EG.cls] || []).slice().sort((a, b) => a.localeCompare(b));
    const mine = {}; (A.chapters || []).filter((x) => x.cls === EG.cls && x.lesson === EG.lesson).forEach((x) => { const k = nk(x.cls, x.name), o = mine[k]; if (!o || (x.handed && !o.handed) || (x.handed === o.handed && x.at > o.at)) mine[k] = x; });
    const G = { ready: [], check: [], reteach: [], none: [] };
    roster.forEach((n) => { const r = exitSort(mine[nk(EG.cls, n)]); G[r.g].push({ n, why: r.why }); });
    const los = {}; Object.values(mine).forEach((c) => ((c.stats && c.stats.exit) || []).forEach((x) => { if (!x.res) return; const o = (los[x.lo] = los[x.lo] || { n: 0, f: 0 }); o.n++; if (x.res === 1) o.f++; }));
    const col = (k, h, hint) => `<div class="exg-col exg-${k}"><h3>${h} <span>${G[k].length}</span></h3><p class="muted">${hint}</p>${G[k].length ? `<ul>${G[k].map((x) => `<li><b>${E(x.n)}</b>${x.why.length ? `<small>${E(x.why.join(" · "))}</small>` : ""}</li>`).join("")}</ul>` : `<p class="exg-none">Nobody</p>`}</div>`;
    box.innerHTML = `<div class="exg-h"><h2>Groups from the last exit ticket</h2><label>Class <select data-egc>${classes.map((c) => `<option${c === EG.cls ? " selected" : ""}>${E(c)}</option>`).join("")}</select></label><label>Lesson <select data-egl>${lessons.map((l) => `<option value="${E(l)}"${l === EG.lesson ? " selected" : ""}>${E(l)} ${E(title(l))}</option>`).join("")}</select></label><span class="exg-sp"></span><button type="button" class="exg-wcf" data-wcf>📝 Whole-class feedback</button><button type="button" data-egcopy>Copy the lists</button><button type="button" data-egprint>Print</button></div>
      <p class="exg-los">${Object.keys(los).sort((a, b) => a - b).map((lo) => { const o = los[lo], p = Math.round((100 * o.f) / o.n); return `<span class="${p < 50 ? "bad" : p < 75 ? "mid" : "ok"}">L.O.${lo}: ${o.f} of ${o.n} right first time</span>`; }).join("")}</p>
      <div class="exg-cols">${col("ready", "✅ Ready to move on", "Right first time on every question, and not guessing.")}${col("check", "🟠 Needs a check", "Got there after a retry, guessed, or left a question out.")}${col("reteach", "🔴 Needs reteaching", "Still not right on at least one objective.")}</div>
      ${G.none.length ? `<p class="muted exg-nt"><b>No exit ticket for this lesson (${G.none.length}):</b> ${G.none.map((x) => E(x.n)).join(", ")}</p>` : ""}`;
    box.querySelector("[data-egc]").onchange = (e) => { EG.cls = e.target.value; EG.lesson = ""; exitGroups(box); };
    box.querySelector("[data-egl]").onchange = (e) => { EG.lesson = e.target.value; exitGroups(box); };
    box.querySelector("[data-wcf]").onclick = () => wcfOpen(A, EG.cls, EG.lesson, title(EG.lesson), roster, mine);
    const text = () => [`${EG.cls} · ${EG.lesson} ${title(EG.lesson)}: groups from the exit ticket`, ...[["ready", "Ready to move on"], ["check", "Needs a check"], ["reteach", "Needs reteaching"], ["none", "No exit ticket"]].map(([k, h]) => `\n${h} (${G[k].length}):\n${G[k].map((x) => `- ${x.n}${x.why.length ? ` (${x.why.join("; ")})` : ""}`).join("\n") || "- nobody"}`)].join("\n");
    box.querySelector("[data-egcopy]").onclick = async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(text()); b.textContent = "Copied ✓"; } catch (err) { b.textContent = "Couldn't copy"; } setTimeout(() => (b.textContent = "Copy the lists"), 2000); };
    box.querySelector("[data-egprint]").onclick = () => { const w = window.open("", "_blank"); if (!w) return; w.document.write(`<!doctype html><title>Exit ticket groups</title><style>body{font:14px system-ui,sans-serif;margin:24px}h1{font-size:20px}h2{font-size:16px;margin:18px 0 6px}li{margin:3px 0}small{color:#555}</style><h1>${E(EG.cls)} · ${E(EG.lesson)} ${E(title(EG.lesson))}: groups from the exit ticket</h1>${[["ready", "Ready to move on"], ["check", "Needs a check"], ["reteach", "Needs reteaching"], ["none", "No exit ticket"]].map(([k, h]) => `<h2>${h} (${G[k].length})</h2><ul>${G[k].map((x) => `<li>${E(x.n)}${x.why.length ? ` <small>(${E(x.why.join("; "))})</small>` : ""}</li>`).join("") || "<li>Nobody</li>"}</ul>`).join("")}`); w.document.close(); w.print(); };
  }
  // ---- whole-class feedback: one sheet for the board and print (no names unless you choose), and a personal copy for each student ----
  async function wcfOpen(A, cls, lesson, ltitle, roster, mine) {
    document.querySelectorAll(".wcf-ov").forEach((x) => x.remove());
    const chs = Object.values(mine), K = `jw-wcf:${cls}|${lesson}`, unit = (chs[0] || {}).unit || "";
    const res = (c, k) => { const q = ((c && c.stats && c.stats.qs) || []).find((x) => x.k === k || String(x.k).split("~")[0] === k); return q ? q.r || 0 : 0; };
    // every question with a right or wrong answer, most "not right first time" first
    const Q = {}; chs.forEach((c) => ((c.stats && c.stats.qs) || []).forEach((x) => { const k = String(x.k).split("~")[0]; if (/^(mc|kwmatch|bu|peer|wd)/.test(k)) return; const o = (Q[k] = Q[k] || { k, lab: `${x.s} · ${x.l}`, n: 0, f: 0, later: 0, not: 0 }); if (!x.r) return; o.n++; if (x.r === 1) o.f++; else if (x.r === 2) o.later++; else o.not++; }));
    const ranked = Object.values(Q).filter((o) => o.n >= Math.min(3, chs.length)).sort((a, b) => (b.not + b.later) / b.n - (a.not + a.later) / a.n || b.not - a.not || b.n - a.n);
    // objectives that went well
    const los = {}; chs.forEach((c) => ((c.stats && c.stats.los) || []).forEach((o) => { const x = (los[o.n] = los[o.n] || { n: o.n, head: o.head, t: 0, f: 0 }); x.t += o.tried; x.f += o.first; }));
    const good = Object.values(los).filter((o) => o.t).map((o) => Object.assign(o, { p: Math.round((100 * o.f) / o.t) })).sort((a, b) => b.p - a.p);
    // praise ideas: best right first time, and the biggest rise since their last lesson
    const rft = (c) => { const q = ((c && c.stats && c.stats.qs) || []).filter((x) => x.r); return q.length >= 4 ? q.filter((x) => x.r === 1).length / q.length : null; };
    const before = (n) => (A.chapters || []).filter((x) => x.cls === cls && nk(x.cls, x.name) === nk(cls, n) && x.lesson !== lesson && x.at < ((mine[nk(cls, n)] || {}).at || 0)).sort((a, b) => b.at - a.at)[0];
    const scored = roster.map((n) => ({ n, r: rft(mine[nk(cls, n)]), prev: rft(before(n)) })).filter((x) => x.r !== null);
    const praise0 = [...new Set([...scored.slice().sort((a, b) => b.r - a.r).slice(0, 3).filter((x) => x.r >= 0.75).map((x) => x.n), ...scored.filter((x) => x.prev !== null && x.r - x.prev >= 0.2).sort((a, b) => b.r - b.prev - (a.r - a.prev)).slice(0, 1).map((x) => x.n)])];
    let D = null; try { D = JSON.parse(localStorage.getItem(K) || "null"); } catch (e) { D = null; }
    if (!D) D = { well: good.filter((o) => o.p >= 70).slice(0, 2).map((o) => `L.O.${o.n} ${o.head}: ${o.f} of ${o.t} answers right first time.`).join("\n") || (good[0] ? `L.O.${good[0].n} ${good[0].head} went best: ${good[0].p}% right first time.` : ""),
      errs: ranked.slice(0, 3).map((o) => ({ k: o.k, mis: "", fix: "" })), praise: praise0, praiseMsg: "Great work in this lesson. Keep it up!", showNames: false,
      tasks: { reteach: "Sit with me: we'll go through the mistakes together, then redo them.", check: "Do the fix-it question for the one you got wrong.", ready: "Try the challenge question." }, lit: "", sent: 0 };
    // misconception tags you've sent for this lesson and class: the most common one on each question fills in "the mistake" and "the fix" (only where you haven't written your own)
    const topTag = (k) => { const ts = (A.tags || []).filter((t) => t.lesson === String(lesson).toUpperCase() && String(t.k).split("~")[0] === k && t.cls === cls), by = {};
      ts.forEach((t) => { const x = (by[t.tag] = by[t.tag] || { tag: t.tag, why: t.why || "", n: 0, ans: {} }); x.n++; if (t.ans) x.ans[t.ans] = (x.ans[t.ans] || 0) + 1; });
      const best = Object.values(by).sort((p, q) => q.n - p.n)[0]; if (!best) return null; const a = Object.entries(best.ans).sort((p, q) => q[1] - p[1])[0]; return Object.assign(best, { a: a ? a[0] : "" }); };
    D.errs.forEach((e) => { const t = topTag(e.k); if (!t) return; if (!e.mis) e.mis = `${t.tag}${t.a ? ` (the most common wrong answer was ${t.a})` : ""}.`; if (!e.fix && t.why) e.fix = t.why; });
    { const tagged = [...new Set((A.tags || []).filter((t) => t.lesson === String(lesson).toUpperCase() && t.cls === cls).map((t) => String(t.k).split("~")[0]))].filter((k) => !D.errs.some((e) => e.k === k) && Q[k]);
      if (D.errs.length < 3) tagged.slice(0, 3 - D.errs.length).forEach((k) => { const t = topTag(k); D.errs.push({ k, mis: `${t.tag}${t.a ? ` (the most common wrong answer was ${t.a})` : ""}.`, fix: t.why || "" }); }); }
    const save = () => { try { localStorage.setItem(K, JSON.stringify(D)); } catch (e) { /* not kept */ } };
    // the questions' words and answers, from the students' own handed-in books
    const QA = {};
    const ov = document.createElement("div"); ov.className = "wcf-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Whole-class feedback");
    ov.innerHTML = `<div class="wcf-h"><b>📝 Whole-class feedback · ${E(cls)} · ${E(lesson)} ${E(ltitle)}</b><span class="wcf-sp"></span><button type="button" data-board>🖥 Show on board</button><button type="button" data-print>🖨 Print</button><button type="button" class="wcf-go" data-send>📨 Send a personal copy to each student</button><button type="button" class="wcf-x" data-x>✕ Close</button></div><div class="wcf-body"><p class="muted">Getting the questions from the students' books…</p></div>`;
    document.body.appendChild(ov);
    const body = ov.querySelector(".wcf-body"), close = () => { save(); ov.remove(); removeEventListener("keydown", esc, true); }, esc = (e) => { if (e.key === "Escape" && !document.querySelector(".wcf-board")) { e.preventDefault(); close(); } };
    addEventListener("keydown", esc, true); ov.querySelector("[data-x]").onclick = close;
    const want = () => [...new Set([...D.errs.map((e) => e.k), ...ranked.slice(0, 8).map((o) => o.k)])];
    for (const c of chs.slice().sort((a, b) => (b.handed ? 1 : 0) - (a.handed ? 1 : 0)).slice(0, 4)) { if (want().every((k) => QA[k])) break;
      try { const b = await get({ t: "book", unit: c.unit || unit, cls, name: c.name, key: key() }); const ch = b && b.ok && (b.chapters || []).find((x) => x.lesson === lesson); if (!ch || !ch.html) continue;
        const doc = new DOMParser().parseFromString(`<body>${ch.html}</body>`, "text/html"); doc.querySelectorAll("[data-k]").forEach((el) => { const k = String(el.dataset.k).split("~")[0]; if (!QA[k] && (el.dataset.q || el.dataset.a)) QA[k] = { q: el.dataset.q || "", a: el.dataset.a || "" }; }); } catch (e) { /* try the next book */ } }
    if (!ov.isConnected) return;
    const qOf = (k) => (QA[k] && QA[k].q) || (Q[k] || {}).lab || k, aOf = (k) => (QA[k] && QA[k].a) || "", labOf = (k) => (Q[k] || {}).lab || k;
    const groupOf = (n) => { const g = exitSort(mine[nk(cls, n)]).g; return g === "none" ? "check" : g; };
    const GN = { reteach: "🔴 Needs reteaching", check: "🟠 Needs a check", ready: "✅ Ready to move on" };
    const you = (r) => (r === 1 ? "✓ You got this right first time." : r === 2 ? "✓ You got there after a retry." : r === 3 ? "✗ You haven't got this right yet: read the fix." : "– You didn't try this one.");
    function sheet(forBoard) {
      const names = D.showNames && D.praise.length ? `<p class="wcf-names">⭐ ${D.praise.map((n) => E(firstLast(n))).join(" · ")}</p>` : "";
      return `<div class="wcf-sheet${forBoard ? " big" : ""}"><h1>Whole-class feedback</h1><div class="wcf-sub">${E(cls)} · ${E(lesson)} ${E(ltitle)}</div>
        <section class="wcf-s ok"><h2>⭐ What went well</h2><p>${E(D.well || "")}</p>${names}</section>
        <section class="wcf-s bad"><h2>❌ The most common mistakes</h2>${D.errs.map((e, i) => `<div class="wcf-err"><div class="wcf-q"><b>${i + 1}.</b> ${E(qOf(e.k))}${aOf(e.k) ? ` <span class="wcf-a">Answer: ${E(aOf(e.k))}</span>` : ""}</div>${e.mis ? `<p><b>The mistake:</b> ${E(e.mis)}</p>` : ""}${e.fix ? `<p><b>The fix:</b> ${E(e.fix)}</p>` : ""}</div>`).join("")}</section>
        <section class="wcf-s"><h2>📋 What to do now</h2><p class="muted">Your book tells you which colour you are.</p><ul class="wcf-t">${["reteach", "check", "ready"].map((g) => `<li><b>${GN[g]}:</b> ${E(D.tasks[g])}</li>`).join("")}</ul></section>
        ${D.lit ? `<section class="wcf-s"><h2>✏️ Remember</h2><p>${E(D.lit)}</p></section>` : ""}</div>`;
    }
    function personal(n) {
      const c = mine[nk(cls, n)], g = groupOf(n), L = [`Whole-class feedback · ${lesson} ${ltitle}`, "", "⭐ What went well", D.well || "", "", "❌ The most common mistakes"];
      D.errs.forEach((e, i) => { L.push(`${i + 1}. ${qOf(e.k)}${aOf(e.k) ? ` (answer: ${aOf(e.k)})` : ""}`, `   ${you(res(c, e.k))}`); if (e.mis) L.push(`   The mistake: ${e.mis}`); if (e.fix) L.push(`   The fix: ${e.fix}`); });
      L.push("", `📋 Your task (${GN[g]}): ${D.tasks[g]}`); if (D.praise.includes(n)) L.push("", `⭐ ${D.praiseMsg}`); if (D.lit) L.push("", `✏️ ${D.lit}`);
      return L.join("\n").slice(0, 1990);
    }
    function draw() {
      const opts = (sel) => ranked.map((o) => `<option value="${E(o.k)}"${o.k === sel ? " selected" : ""}>${E(o.lab)}: ${o.not + o.later} of ${o.n} not right first time</option>`).join("");
      const cnt = { reteach: 0, check: 0, ready: 0 }; roster.forEach((n) => cnt[groupOf(n)]++);
      body.innerHTML = `<div class="wcf-ed">
        <section class="card"><h2>⭐ What went well</h2><textarea data-well rows="3">${E(D.well)}</textarea>
          <h3>Praise <small class="muted">(only these students see a praise line in their copy)</small></h3><div class="wcf-chips">${D.praise.map((n) => `<span class="wcf-chip">${E(firstLast(n))}<button type="button" data-unp="${E(n)}" aria-label="Remove">×</button></span>`).join("") || `<span class="muted">Nobody yet.</span>`}<select data-addp><option value="">＋ Add a student</option>${roster.filter((n) => !D.praise.includes(n)).map((n) => `<option value="${E(n)}">${E(firstLast(n))}</option>`).join("")}</select></div>
          <label>Their praise line <input data-pmsg value="${E(D.praiseMsg)}"></label>
          <label class="check"><input type="checkbox" data-shown${D.showNames ? " checked" : ""}> Show the praise names on the board and print too</label></section>
        <section class="card"><h2>❌ The most common mistakes</h2>${D.errs.map((e, i) => `<div class="wcf-ee"><label>Mistake ${i + 1} <select data-ek="${i}">${opts(e.k)}</select></label><div class="wcf-qq">${E(qOf(e.k))}${aOf(e.k) ? ` <b>Answer: ${E(aOf(e.k))}</b>` : ""}</div>
          <label>The mistake <input data-mis="${i}" value="${E(e.mis)}" placeholder="e.g. Rounded to the nearest 10 instead of 100"></label><label>The fix <input data-fix="${i}" value="${E(e.fix)}" placeholder="e.g. Look at the tens digit: 4 means round down, so 7300"></label><button type="button" class="link" data-edel="${i}">Remove this mistake</button></div>`).join("")}${D.errs.length < 3 && ranked.length > D.errs.length ? `<button type="button" data-eadd>＋ Add a mistake</button>` : ""}${ranked.length ? "" : `<p class="muted">No questions with enough answers yet.</p>`}</section>
        <section class="card"><h2>📋 What each group does</h2>${["reteach", "check", "ready"].map((g) => `<label>${GN[g]} <small class="muted">(${cnt[g]} student${cnt[g] === 1 ? "" : "s"})</small><input data-task="${g}" value="${E(D.tasks[g])}"></label>`).join("")}<p class="muted">Groups come from the exit ticket. Students with no exit ticket get the 🟠 task.</p>
          <label>✏️ Literacy or presentation (optional) <input data-lit value="${E(D.lit)}" placeholder="e.g. Show your working on every line"></label></section>
        </div><div class="wcf-prev"><h2 class="muted">The class version (board and print)</h2>${sheet(false)}<h2 class="muted">One student's copy, for example</h2><pre class="wcf-pc">${E(personal(roster.find((n) => mine[nk(cls, n)]) || roster[0] || ""))}</pre></div>`;
      const on = (sel, ev, f) => body.querySelectorAll(sel).forEach((x) => x.addEventListener(ev, f));
      const prev = () => { save(); body.querySelector(".wcf-prev").innerHTML = `<h2 class="muted">The class version (board and print)</h2>${sheet(false)}<h2 class="muted">One student's copy, for example</h2><pre class="wcf-pc">${E(personal(roster.find((n) => mine[nk(cls, n)]) || roster[0] || ""))}</pre>`; };
      on("[data-well]", "input", (e) => { D.well = e.target.value; prev(); }); on("[data-pmsg]", "input", (e) => { D.praiseMsg = e.target.value; prev(); }); on("[data-lit]", "input", (e) => { D.lit = e.target.value; prev(); });
      on("[data-shown]", "change", (e) => { D.showNames = e.target.checked; prev(); });
      on("[data-mis]", "input", (e) => { D.errs[+e.target.dataset.mis].mis = e.target.value; prev(); }); on("[data-fix]", "input", (e) => { D.errs[+e.target.dataset.fix].fix = e.target.value; prev(); });
      on("[data-task]", "input", (e) => { D.tasks[e.target.dataset.task] = e.target.value; prev(); });
      on("[data-ek]", "change", (e) => { D.errs[+e.target.dataset.ek] = { k: e.target.value, mis: "", fix: "" }; save(); draw(); });
      on("[data-edel]", "click", (e) => { D.errs.splice(+e.target.dataset.edel, 1); save(); draw(); });
      on("[data-eadd]", "click", () => { const k = (ranked.find((o) => !D.errs.some((e) => e.k === o.k)) || {}).k; if (k) D.errs.push({ k, mis: "", fix: "" }); save(); draw(); });
      on("[data-unp]", "click", (e) => { D.praise = D.praise.filter((n) => n !== e.currentTarget.dataset.unp); save(); draw(); });
      on("[data-addp]", "change", (e) => { if (e.target.value) D.praise.push(e.target.value); save(); draw(); });
    }
    draw();
    ov.querySelector("[data-board]").onclick = () => { const b = document.createElement("div"); b.className = "wcf-board"; b.innerHTML = `<button type="button" class="wcf-bx">✕ Close (Esc)</button>${sheet(true)}`; document.body.appendChild(b);
      const off = () => { b.remove(); removeEventListener("keydown", k2, true); }, k2 = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); off(); } }; addEventListener("keydown", k2, true); b.querySelector(".wcf-bx").onclick = off; try { const fp = b.requestFullscreen && b.requestFullscreen(); if (fp && fp.catch) fp.catch(() => {}); } catch (e) { /* full screen isn't allowed here: the board still fills the page */ } };
    ov.querySelector("[data-print]").onclick = () => { const w = window.open("", "_blank"); if (!w) return; w.document.write(`<!doctype html><title>Whole-class feedback</title><style>body{font:15px system-ui,sans-serif;margin:24px;color:#0B1F24}h1{font-size:24px;margin:0}h2{font-size:18px;margin:18px 0 6px}.wcf-sub{color:#555;margin-bottom:8px}.wcf-err{margin:8px 0 12px}.wcf-q{font-weight:600}.wcf-a{font-weight:400;color:#1F6B45;margin-left:8px}p{margin:4px 0}.muted{color:#666;font-size:13px}ul{padding-left:20px}li{margin:4px 0}</style>${sheet(false)}`); w.document.close(); w.print(); };
    ov.querySelector("[data-send]").onclick = async (e) => {
      const btn = e.currentTarget, who = roster.filter((n) => mine[nk(cls, n)] || true);
      if (D.sent && !btn.dataset.sure) { btn.dataset.sure = 1; btn.textContent = `Already sent ${new Date(D.sent).toLocaleString()}: press again to send again`; return; }
      if (!btn.dataset.sure2) { btn.dataset.sure2 = 1; btn.textContent = `Send to all ${who.length} students in ${cls}? Press again`; return; }
      btn.disabled = true; let done = 0, bad = 0; const q = who.slice();
      const one = async () => { while (q.length) { const n = q.shift(); try { const j = await post({ t: "note", key: key(), cls, names: [n], text: personal(n), ask: false, lesson }); if (!j.ok) bad++; } catch (err) { bad++; } done++; btn.textContent = `Sending… ${done} of ${who.length}`; } };
      await Promise.all([one(), one(), one()]);
      if (!bad) { D.sent = Date.now(); save(); }
      btn.textContent = bad ? `${bad} didn't send: press to try again` : `✓ Sent to ${who.length} students`; btn.disabled = false; delete btn.dataset.sure; delete btn.dataset.sure2;
    };
  }
  // ---- health: which version each page is on, problems the pages have reported, and a load test with a pretend class ----
  async function healthTab(m) {
    m.innerHTML = `<div class="shead"><div><h1>Health</h1><p>Every lesson page (U5-L5 onwards) and the home page load the current version through your live class script, so a fix reaches them all without pasting again. Problems they hit are reported here.</p></div></div>
      <section class="card"><h2>Pages</h2><div data-pages class="muted">Checking…</div><div class="lrow"><span class="sp"></span><span class="note" data-pn></span><button type="button" class="ghost dark" data-refresh>Check for updates now</button></div></section>
      <section class="card"><h2>Problems reported</h2><div data-errs class="muted"><span class="ldg">Loading…</span></div></section>
      <section class="card"><h2>Load test</h2><p>A pretend class (called ZZLOAD) does what a real class does, all at the same moment: opens the lesson, signs in, autosaves, saves their book and hands in. You see how long each step takes and whether anything failed. Everything it creates is removed at the end. Run it when no class is using the lessons.</p>
        <div class="filters"><label>Students <input type="number" data-n value="30" min="5" max="40" style="width:80px"></label><label><input type="checkbox" data-hand checked> Include hand-ins (the heaviest step)</label><span class="sp"></span><button type="button" class="go" data-run>Run the load test</button></div><div data-lt></div></section>`;
    const ids = [...new Set((S.links || []).map((x) => String(x.id).toLowerCase()))].concat(["home"]);
    Promise.all(ids.map((id) => HOME.get({ t: "lessonv", id }).then((j) => [id, j]).catch(() => [id, null]))).then((rs) => {
      const on = rs.filter(([, j]) => j && j.ok), built = on.length ? on[0][1].built : "";
      m.querySelector("[data-pages]").innerHTML = on.length ? `<p>Last update published ${E(built || "")}.</p><ul class="facts">${on.map(([id, j]) => `<li><b>${E(id === "home" ? "Home page" : id.toUpperCase())}</b>: version ${E(j.v)}</li>`).join("")}</ul><p class="muted">Lessons not listed here are still pasted the old way (a full copy in Google Sites).</p>` : `<p>No pages are loading through the script yet. ${rs.some(([, j]) => j && j.error === "source") ? "The script couldn't reach the published pages: check it has permission to connect to external services (run any function in the editor and allow it)." : ""}</p>`;
    });
    m.querySelector("[data-refresh]").onclick = async (e) => { e.target.disabled = true; const n = m.querySelector("[data-pn]"); n.textContent = "Checking…"; try { const j = await post({ t: "refresh", key: key() }); n.textContent = j.ok && j.manifest ? `Up to date: published ${j.manifest.built}.` : "Couldn't reach the published pages."; } catch (x) { n.textContent = "Couldn't check."; } e.target.disabled = false; };
    // problems, grouped by what went wrong
    const drawErrs = async () => { const el = m.querySelector("[data-errs]"); let rows = [];
      try { const j = await get({ t: "errors", key: key() }); if (!j.ok) throw new Error(); rows = j.rows; } catch (e) { el.textContent = "Couldn't load the reports."; return; }
      if (!rows.length) { el.innerHTML = `<p>No problems reported. 🎉</p>`; return; }
      const g = {}; rows.forEach((x) => { const k = x.where.split(" ")[0] + "|" + x.msg; const o = g[k] || (g[k] = { where: x.where.split(" ")[0], msg: x.msg, n: 0, last: 0, who: new Set(), dev: new Set(), v: new Set(), ex: x }); o.n++; if (x.at > o.last) { o.last = x.at; o.ex = x; } if (x.who) o.who.add(x.who); o.dev.add(device(x.ua)); o.v.add(x.v); });
      const list = Object.values(g).sort((a, b) => b.last - a.last);
      el.innerHTML = `<p class="muted">${rows.length} report${rows.length === 1 ? "" : "s"}, ${list.length} different problem${list.length === 1 ? "" : "s"}. Newest first.</p>${list.map((o) => `<details class="sent"><summary><span class="when">${when(o.last)}</span><b>${E(o.msg)}</b><span class="sp"></span><span class="pill">${E(o.where)}</span><span class="pill ${o.n > 5 ? "" : "y"}">${o.n}×</span></summary><p class="muted">Who: ${E([...o.who].slice(0, 8).join(", ") || "–")}${o.who.size > 8 ? "…" : ""}<br>Devices: ${E([...o.dev].join(", "))}<br>Version: ${E([...o.v].join(", "))}</p>${o.ex.detail ? `<pre class="det">${E(o.ex.detail)}</pre>` : ""}</details>`).join("")}<div class="lrow"><span class="sp"></span><button type="button" class="ghost dark" data-clr>Clear all reports</button></div>`;
      el.querySelector("[data-clr]").onclick = async () => { if (!confirm("Clear every problem report?")) return; await post({ t: "errclear", key: key() }); drawErrs(); }; };
    drawErrs();
    m.querySelector("[data-run]").onclick = (e) => loadTest(m, Math.max(5, Math.min(40, +m.querySelector("[data-n]").value || 30)), m.querySelector("[data-hand]").checked, e.target);
  }
  const device = (ua) => { ua = String(ua || ""); const os = /CrOS/.test(ua) ? "Chromebook" : /iPad|iPhone/.test(ua) ? "iPad/iPhone" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "Mac" : "other"; const br = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : /Firefox\//.test(ua) ? "Firefox" : ""; return os + (br ? " " + br : ""); };
  async function loadTest(m, n, hand, btn) {
    const out = m.querySelector("[data-lt]"), url = window.BOOKS_URL, lid = "U5-L5", page = "u5-l5", steps = [];
    btn.disabled = true; const say = (t) => (out.innerHTML = `<p class="muted">${t}</p>` + table());
    const ms = (x) => (x < 1000 ? Math.round(x) + " ms" : (x / 1000).toFixed(1) + " s"), med = (a) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)] || 0; };
    const table = () => (steps.length ? `<table class="cmp lt"><thead><tr><th>Step (${n} students at once)</th><th>Worked</th><th>Failed</th><th>Typical wait</th><th>Slowest</th></tr></thead><tbody>${steps.map((x) => { const ok = x.rs.filter((r) => r.ok), bad = x.rs.length - ok.length, sl = Math.max(...x.rs.map((r) => r.ms)); return `<tr><th>${E(x.label)}</th><td>${ok.length}</td><td class="${bad ? "warn" : ""}">${bad}</td><td>${ms(med(x.rs.map((r) => r.ms)))}</td><td class="${sl > 15000 ? "warn" : ""}">${ms(sl)}</td></tr>`; }).join("")}</tbody></table>` : "");
    const raw = async (body) => { const r = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(body) }); if (!r.ok) throw new Error("HTTP " + r.status); const t = await r.text(); try { return JSON.parse(t); } catch (e) { throw new Error(/too many|limit|busy/i.test(t) ? "the script was too busy" : "unexpected reply"); } };
    const pad = (k) => "x".repeat(k);
    const state = JSON.stringify({ answers: Array.from({ length: 120 }, (_, i) => ({ k: "a" + i, v: [String(i * 7)], log: [{ t: Date.now(), ok: true }] })), np: pad(20000) }); // about the size of a real lesson's work
    const chapter = (s) => ({ unit: "U5", unitTitle: "Accuracy and estimation", title: "Load test", summary: "Load test", stats: {}, html: `<h1>Load test</h1><p>${s.name}</p>${pad(60000)}` });
    let students = [];
    const run = async (label, fn) => { say(`${label}…`); const rs = await Promise.all(students.map(async (s, i) => { await new Promise((ok) => setTimeout(ok, Math.random() * 400)); const a = performance.now(); try { const j = await fn(s, i); return { ms: performance.now() - a, ok: !!(j && j.ok), err: (j && j.error) || "" }; } catch (e) { return { ms: performance.now() - a, ok: false, err: e.message }; } })); steps.push({ label, rs }); say(""); };
    try {
      say("Adding the pretend class…"); const j = await post({ t: "loadsetup", key: key(), n }); if (!j.ok) throw new Error(j.error || "setup failed"); students = j.students;
      await run("Open the lesson", async () => { const v = await HOME.get({ t: "lessonv", id: page }); if (!v.ok) return { ok: false, error: v.error === "source" ? "couldn't reach the published pages" : "this lesson isn't published" }; const t = await (await fetch(`${url}?t=lessonsrc&id=${page}`)).text(); return { ok: t.length > 1000, error: t.length > 1000 ? "" : "empty page" }; });
      await run("Sign in with book codes", (s) => HOME.get({ t: "check", cls: s.cls, name: s.name, code: s.code }));
      await run("Autosave their work", (s) => raw({ t: "save", lesson: lid, cls: s.cls, name: s.name, code: s.code, at: Date.now(), st: state, wb: "[]" }));
      await run("Save the book (in progress)", (s) => raw({ t: "draft", lesson: lid, cls: s.cls, name: s.name, code: s.code, chapter: chapter(s) }));
      if (hand) await run("Hand in (PDF and book)", (s) => raw({ t: "handin", lesson: lid, name: s.name, cls: s.cls, code: s.code, score: "Load test", html: `<h1>Load test</h1><p>${s.name}</p>${pad(80000)}`, chapter: chapter(s) }));
    } catch (e) { steps.push({ label: "Stopped: " + e.message, rs: [] }); }
    say("Removing the pretend class and everything it made…");
    let cleaned = false; try { cleaned = !!(await post({ t: "loadclean", key: key() })).ok; } catch (e) { cleaned = false; }
    const fails = steps.flatMap((x) => x.rs.filter((r) => !r.ok).map((r) => `${x.label}: ${r.err || "no reply"}`)), slow = steps.some((x) => x.rs.some((r) => r.ms > 15000));
    const errs = [...new Set(fails)].slice(0, 8);
    out.innerHTML = `${table()}<p class="${fails.length ? "warnline" : slow ? "warnline" : "okline"}">${fails.length ? `${fails.length} request${fails.length === 1 ? "" : "s"} failed. The lessons retry autosaves and hand-ins automatically, but send me these results.` : slow ? "Nothing failed, but some steps were slow (over 15 seconds). Send me these results." : `Everything worked for ${n} students at once.`}</p>${errs.length ? `<ul class="facts">${errs.map((x) => `<li>${E(x)}</li>`).join("")}</ul>` : ""}<p class="muted">${cleaned ? "The pretend class and everything it made have been removed." : "Couldn't remove the pretend class: run the test again, or delete the class ZZLOAD in Class lists."}</p>`;
    btn.disabled = false;
  }
  return { open, key };
})();
