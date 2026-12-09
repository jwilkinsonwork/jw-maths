// ===BOOKS_START===
// ---------- Student books: every hand-in is a chapter in the student's book for that unit ----------
// The teacher opens the bookshelf (teacher key); a student opens their own book with their book code.
const BOOKS = (() => {
  const url = () => (typeof LIVE !== "undefined" && LIVE.url) || window.BOOKS_URL || "";
  const tkey = () => { try { return localStorage.getItem("jw-live-key") || ""; } catch (e) { return ""; } };
  const setKey = (k) => { try { localStorage.setItem("jw-live-key", k); } catch (e) { /* storage not available */ } };
  // an older copy of the script answers every request with "hello": treat that as out of date, not as success
  const tuser = () => { try { return localStorage.getItem("jw-live-user") || ""; } catch (e) { return ""; } }; // the home page's staff sign-in (lessons use the key alone)
  const withUser = (o) => (o && o.key && tuser() && !o.user ? Object.assign({ user: tuser() }, o) : o);
  const get = async (q) => { q = withUser(q); const j = await (await fetch(url() + "?" + new URLSearchParams(q))).json(); if (j && j.hello) throw new Error("old-script"); if (j && j.ok && q.key && (q.t === "codes" || q.t === "shelf")) { try { localStorage.setItem("jw-key-ok", q.key); } catch (e) { /* storage not available */ } } return j; };
  const post = async (b) => (await fetch(url(), { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(withUser(b)) })).json();
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const day = (t) => new Date(+t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const dt = (t) => new Date(+t).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const unitName = (u, t) => `${String(u).replace(/^U(\d+)$/i, "Unit $1")}${t ? ": " + t : ""}`;
  const lnum = (l) => { const m = String(l).match(/(\d+)\D*$/); return m ? +m[1] : 0; };
  // chapters come from students' devices: strip anything that could run before showing or printing them
  function clean(html) {
    const d = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
    d.querySelectorAll("script, iframe, object, embed, link, meta, base, form").forEach((x) => x.remove());
    d.querySelectorAll("*").forEach((x) => [...x.attributes].forEach((a) => { if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value) || (a.name === "src" && !/^data:image\/(jpeg|png);/i.test(a.value) && !/^https:/i.test(a.value))) x.removeAttribute(a.name); }));
    return d.body.firstChild.innerHTML;
  }
  (() => { const st = document.createElement("style"); st.textContent = `
.qt-ov { position: fixed; inset: 0; z-index: 9950; background: rgba(11,31,36,.55); display: flex; align-items: flex-start; justify-content: center; padding: 24px 12px; overflow: auto; font-family: "IBM Plex Sans", system-ui, sans-serif; }
.qt-win { background: #fff; border-radius: 14px; width: min(860px, 100%); padding: 16px 18px; display: flex; flex-direction: column; gap: 10px; color: #0B1F24; }
.qt-head { display: flex; align-items: center; gap: 10px; font-size: 17px; } .qt-head .sp, .qt-foot .sp { flex: 1; } .qt-q { margin: 0; color: #3E5A60; }
.qt-win textarea { font: inherit; border: 1.5px solid #C9D3D6; border-radius: 10px; padding: 8px 10px; resize: vertical; } .qt-l { font-weight: 600; font-size: 14px; }
.qt-foot { display: flex; align-items: center; gap: 10px; } .qt-n { color: #A3261C; font-size: 14px; }
.qt-win button { font: 600 14px inherit; font-family: inherit; height: 40px; padding: 0 16px; border-radius: 9px; border: 1.5px solid #0F3D45; background: #fff; color: #0F3D45; cursor: pointer; } .qt-win button.go { background: #0F3D45; color: #fff; }
.bk-ov { position: fixed; inset: 0; z-index: 9900; background: #F4F7F8; display: flex; flex-direction: column; font-family: "IBM Plex Sans", system-ui, sans-serif; color: #0B1F24; }
.bk-top { flex: none; height: 56px; display: flex; align-items: center; gap: 12px; padding: 0 20px; background: #0F3D45; color: #fff; }
.bk-top b { font-size: 17px; font-weight: 600; white-space: nowrap; } .bk-top .sub { font-size: 14px; color: #BFD3D6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bk-top input, .bk-top select { font: 500 14px inherit; font-family: inherit; height: 34px; border-radius: 8px; border: 1px solid rgba(255,255,255,.3); background: rgba(255,255,255,.1); color: #fff; padding: 0 10px; }
.bk-top input::placeholder { color: #BFD3D6; } .bk-top select option { color: #0B1F24; }
.bk-top button, .bk-btn { font: 600 13px inherit; font-family: inherit; height: 34px; padding: 0 14px; border-radius: 8px; border: 1px solid rgba(255,255,255,.3); background: transparent; color: #fff; cursor: pointer; white-space: nowrap; }
.bk-top button.gold { background: #F2B33D; color: #0B1F24; border-color: #F2B33D; }
.bk-body { flex: 1; min-height: 0; overflow: auto; padding: 22px 24px 40px; }
.bk-msg { max-width: 640px; margin: 40px auto; background: #fff; border: 1px solid #E1E8EA; border-radius: 14px; padding: 24px 28px; font-size: 16px; line-height: 1.5; }
.bk-msg h2 { margin: 0 0 8px; font-size: 24px; } .bk-msg label { display: block; font-weight: 600; font-size: 14px; margin: 12px 0 4px; }
.bk-msg input, .bk-msg select, .bk-msg textarea { font: 500 16px inherit; font-family: inherit; width: 100%; height: 42px; border: 1.5px solid #C9D3D6; border-radius: 8px; padding: 0 12px; box-sizing: border-box; }
.bk-msg textarea { height: 180px; padding: 8px 12px; line-height: 1.4; }
.bk-go { font: 600 15px inherit; font-family: inherit; height: 42px; padding: 0 18px; border-radius: 8px; border: 1px solid #0F3D45; background: #0F3D45; color: #fff; cursor: pointer; margin-top: 14px; }
.bk-alt { font: 600 14px inherit; font-family: inherit; height: 38px; padding: 0 14px; border-radius: 8px; border: 1px solid #C9D3D6; background: #fff; color: #0B1F24; cursor: pointer; }
.bk-err { color: #C2412D; font-weight: 600; margin-top: 10px; }
.bk-redo { margin: 0 0 12px; padding: 10px 14px; background: #F4F8FF; border: 1px solid #C9D8F5; border-radius: 10px; font-size: 15px; line-height: 1.45; }
.bk-redo .bk-rs.open { color: #8A4B00; } .bk-redo .bk-rs.done { color: #1F8A5B; } .bk-rbtns { margin-top: 6px; }
.bk-rform { margin-top: 10px; } .bk-rall { display: inline-flex; gap: 6px; align-items: center; margin: 6px 16px 0 0; font-weight: 400; } .bk-rparts { display: flex; flex-wrap: wrap; gap: 6px 16px; margin: 6px 0 0 24px; } .bk-rparts label { display: inline-flex; gap: 5px; align-items: center; }
.bk-rqs { margin: 6px 0 0 24px; } .bk-rqh { font-size: 14px; color: #5B6E73; margin-bottom: 6px; } .bk-rqh .bk-alt { height: auto; padding: 3px 10px; font-size: 13px; }
.bk-rg { margin: 6px 0; } .bk-rg > b { display: block; font-size: 14px; margin-bottom: 2px; } .bk-rg label { display: flex; gap: 6px; align-items: center; font-size: 14px; padding: 2px 0; }
.mk { font-size: 12px; font-weight: 700; border-radius: 99px; padding: 0 8px; } .mk.ok { background: #E6F4EC; color: #1F6B45; } .mk.ok2 { background: #EAF4EF; color: #2F7A55; } .mk.no { background: #FCE8E5; color: #B0362A; } .mk.nt { background: #EEF2F3; color: #5B6E73; }
.bk-vsort { display: flex; gap: 10px; align-items: center; margin: 4px 0 10px; font-size: 14px; color: #5B6E73; } .bk-seg { display: inline-flex; border: 1.5px solid #C9D3D6; border-radius: 8px; overflow: hidden; } .bk-seg button { border: 0; background: #fff; padding: 5px 12px; font: 600 13px inherit; font-family: inherit; cursor: pointer; } .bk-seg button[aria-pressed="true"] { background: #0F3D45; color: #fff; }
.bk-ver { border: 1px solid #E1E8EA; border-radius: 10px; margin: 0 0 12px; overflow: hidden; } .bk-vh { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; padding: 8px 12px; background: #F7F9FA; font-size: 14px; } .bk-vh .sp { flex: 1; } .bk-vh .bk-alt { height: auto; padding: 4px 10px; font-size: 13px; }
.bk-vh .tag { font-size: 12px; font-weight: 700; border-radius: 99px; padding: 1px 9px; background: #EEF2F3; color: #3E5A60; } .bk-vh .tag.new { background: #E6F4EC; color: #1F6B45; } .bk-vh .tag.redo { background: #FFF4D6; color: #8A4B00; } .bk-vb iframe { width: 100%; border: 0; display: block; }
.bk-rform textarea { width: 100%; box-sizing: border-box; font: inherit; border: 1.5px solid #C9D3D6; border-radius: 8px; padding: 6px 10px; }
.bk-cls { margin: 0 0 22px; } .bk-cls h3 { margin: 0 0 10px; font-size: 18px; padding-bottom: 6px; border-bottom: 2px solid #0F3D45; }
.bk-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 10px; }
.bk-st { background: #fff; border: 1px solid #E1E8EA; border-radius: 12px; padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; }
.bk-st b { font-size: 16px; } .bk-who { text-align: left; border: 0; background: none; padding: 0; font: 700 16px inherit; font-family: inherit; color: #0B1F24; cursor: pointer; display: flex; justify-content: space-between; gap: 8px; align-items: baseline; } .bk-who span { font-size: 13px; font-weight: 600; color: #0F3D45; text-decoration: underline; } .bk-who:hover span { color: #C98A0B; } .bk-st .none { font-size: 13px; color: #8A9A9E; }
.bk-unit { display: flex; align-items: center; gap: 8px; text-align: left; font: 500 14px inherit; font-family: inherit; padding: 8px 10px; border-radius: 8px; border: 1px solid #C9D3D6; background: #EEF3F4; color: #0B1F24; cursor: pointer; }
.bk-unit:hover { border-color: #0F3D45; } .bk-unit .n { margin-left: auto; font-size: 12px; color: #5B6E73; white-space: nowrap; }
.bk-book { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 20px; max-width: 1240px; margin: 0 auto; }
.bk-toc { position: sticky; top: 0; align-self: start; background: #fff; border: 1px solid #E1E8EA; border-radius: 12px; padding: 10px; display: flex; flex-direction: column; gap: 2px; }
.bk-toc button { text-align: left; font: 500 14px inherit; font-family: inherit; padding: 8px 10px; border: 0; border-radius: 8px; background: transparent; color: #3E5A60; cursor: pointer; line-height: 1.3; }
.bk-toc button span { display: block; font-size: 12px; color: #8A9A9E; } .bk-toc button.on { background: #EEF3F4; color: #0B1F24; font-weight: 700; box-shadow: inset 4px 0 0 #F2B33D; }
.bk-page { background: #fff; border: 1px solid #E1E8EA; border-radius: 6px; box-shadow: 0 10px 30px rgba(11,31,36,.08); padding: 34px 44px; min-height: 70vh; }
.bk-page iframe { width: 100%; border: 0; display: block; min-height: 300px; }
.bk-ph { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; border-bottom: 2px solid #0F3D45; padding-bottom: 8px; margin-bottom: 14px; }
.bk-ph h2 { margin: 0; font-size: 26px; } .bk-ph span { color: #5B6E73; font-size: 14px; }
.bk-nav { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 14px 0 0; }
.bk-cover h1 { font-size: 40px; line-height: 1.1; margin: 10px 0 6px; letter-spacing: -0.01em; } .bk-cover .k { color: #5B6E73; font-weight: 600; }
.bk-cover .line { width: 72px; height: 6px; border-radius: 3px; background: #F2B33D; margin: 14px 0 18px; }
.bk-cover table { border-collapse: collapse; width: 100%; margin-top: 14px; } .bk-cover td, .bk-cover th { text-align: left; border-bottom: 1px solid #E1E8EA; padding: 8px 6px; font-size: 14px; vertical-align: top; } .bk-cover th { color: #5B6E73; font-size: 13px; }
.bk-codes table { border-collapse: collapse; width: 100%; } .bk-codes td, .bk-codes th { border-bottom: 1px solid #E1E8EA; padding: 6px 8px; text-align: left; font-size: 15px; } .bk-codes code { font: 600 16px ui-monospace, monospace; }
@media (max-width: 800px) { .bk-book { grid-template-columns: 1fr; } .bk-toc { position: static; } .bk-page { padding: 18px; } }
`; document.head.appendChild(st); })();

  function overlay(title, sub, tools) {
    document.querySelectorAll(".bk-ov").forEach((x) => x.remove());
    const ov = document.createElement("div"); ov.className = "bk-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", title);
    ov.innerHTML = `<div class="bk-top"><b>📚 ${E(title)}</b><span class="sub" data-sub>${E(sub || "")}</span><span style="flex:1"></span><span data-tools style="display:flex;gap:8px;align-items:center">${tools || ""}</span><button type="button" data-x aria-label="Back">← Back</button></div><div class="bk-body" data-b></div>`;
    document.body.appendChild(ov);
    const close = () => { ov.remove(); removeEventListener("keydown", keys, true); };
    const keys = (e) => { if (e.key === "Escape" && !e.target.closest("textarea, input")) { e.stopPropagation(); close(); } };
    addEventListener("keydown", keys, true); ov.querySelector("[data-x]").onclick = close;
    return { ov, body: ov.querySelector("[data-b]"), tools: ov.querySelector("[data-tools]"), sub: ov.querySelector("[data-sub]"), close };
  }
  const busy = (b, t) => (b.innerHTML = `<div class="bk-msg">${E(t || "Loading…")}</div>`);

  // ---- the teacher's bookshelf ----
  async function shelf(opt) {
    opt = opt || {}; const ADM = !!opt.admin; // an admin (read-only): no class lists or book codes
    if (!url()) return alertBox("Student books need the live class link. Set it up in Settings first.");
    if (!tkey()) return askKey(() => shelf(opt));
    const o = overlay("Student books", "", `<input type="search" placeholder="Search a name" aria-label="Search a name" data-q style="width:200px"><select aria-label="Class" data-c><option value="">All classes</option></select><button type="button" data-lists>Class lists</button><button type="button" data-codes>Book codes</button>`);
    busy(o.body);
    let rows, roster;
    if (ADM) o.tools.querySelectorAll("[data-lists],[data-codes]").forEach((b) => b.remove());
    try { const [a, b] = await Promise.all([get({ t: "shelf", key: tkey() }), ADM ? get({ t: "classes" }).then((j) => ({ ok: j.ok, rows: Object.keys(j.classes || {}).flatMap((c) => j.classes[c].map((n) => ({ cls: c, name: n }))) })) : get({ t: "codes", key: tkey() })]); if (!a.ok || !b.ok) { if (a.error === "key" || b.error === "key") { setKey(""); o.close(); return askKey(() => shelf(opt), "That key wasn't right."); } throw new Error("server"); } rows = a.rows; roster = b.rows; }
    catch (e) { o.body.innerHTML = e.message === "old-script" ? `<div class="bk-msg"><h2>Your script needs updating</h2>The live class script that's running is an older version, so it doesn't have student books yet.<ol style="text-align:left;line-height:1.6"><li>Open the script, select everything in Code.gs and paste the new version over it. Put your teacher key back in on line 8.</li><li>Save (Ctrl+S).</li><li>Deploy → Manage deployments → the pencil icon → Version: <b>New version</b> → Deploy.</li></ol>Don't use "New deployment": that makes a new link the lessons don't know about.</div>` : `<div class="bk-msg">Couldn't reach your live class script. Check the internet connection and try again.</div>`; return; }
    const people = {}; // class|name → { cls, name, units: { unit: { title, lessons:Set, last } } }
    const who = (c, n) => people[c + "|" + n.toLowerCase()] || (people[c + "|" + n.toLowerCase()] = { cls: c, name: n, units: {} });
    roster.forEach((r) => who(r.cls, r.name));
    rows.forEach((r) => { const p = who(r[3], r[4]), u = p.units[r[1]] || (p.units[r[1]] = { title: r[2], lessons: new Set(), last: 0 }); u.lessons.add(r[5]); u.last = Math.max(u.last, r[0]); });
    const classes = [...new Set(Object.values(people).map((p) => p.cls))].sort(), cSel = o.tools.querySelector("[data-c]"), qIn = o.tools.querySelector("[data-q]");
    cSel.innerHTML += classes.map((c) => `<option>${E(c)}</option>`).join("");
    const draw = () => {
      const q = qIn.value.trim().toLowerCase(), c = cSel.value, list = Object.values(people).filter((p) => (!c || p.cls === c) && (!q || p.name.toLowerCase().includes(q)));
      if (!Object.keys(people).length) { o.body.innerHTML = `<div class="bk-msg"><h2>No books yet</h2>Add your class lists first (Class lists, top right). Students then pick their name when they join a lesson, and each lesson they hand in becomes a chapter in their book for that unit.</div>`; return; }
      if (!list.length) { o.body.innerHTML = `<div class="bk-msg">No student matches “${E(qIn.value)}”.</div>`; return; }
      const byC = {}; list.forEach((p) => (byC[p.cls] = byC[p.cls] || []).push(p));
      o.body.innerHTML = Object.keys(byC).sort().map((k) => `<section class="bk-cls"><h3>${E(k)} <span style="font-weight:500;color:#5B6E73;font-size:14px">${byC[k].length} student${byC[k].length === 1 ? "" : "s"}</span></h3><div class="bk-grid">${byC[k].sort((a, b) => a.name.localeCompare(b.name)).map((p) => `<div class="bk-st">${opt.onStudent ? `<button type="button" class="bk-who" data-who="${E(p.cls)}|${E(p.name)}">${E(p.name)} <span>All their work →</span></button>` : `<b>${E(p.name)}</b>`}${Object.keys(p.units).length ? Object.keys(p.units).sort((a, b) => lnum(a) - lnum(b)).map((u) => `<button type="button" class="bk-unit" data-u="${E(u)}" data-c="${E(p.cls)}" data-n="${E(p.name)}">📘 ${E(unitName(u, ""))}<span class="n">${p.units[u].lessons.size} lesson${p.units[u].lessons.size === 1 ? "" : "s"} · ${day(p.units[u].last)}</span></button>`).join("") : `<span class="none">Nothing handed in yet</span>`}</div>`).join("")}</div></section>`).join("");
      o.body.querySelectorAll("[data-u]").forEach((b) => (b.onclick = () => book({ unit: b.dataset.u, cls: b.dataset.c, name: b.dataset.n, key: tkey() }, () => shelf(opt))));
      o.body.querySelectorAll("[data-who]").forEach((b) => (b.onclick = () => { const [c, ...n] = b.dataset.who.split("|"); o.close(); opt.onStudent(c, n.join("|")); }));
    };
    qIn.oninput = draw; cSel.onchange = draw; draw(); setTimeout(() => qIn.focus(), 0);
    if (!ADM) { o.tools.querySelector("[data-lists]").onclick = () => lists(roster); o.tools.querySelector("[data-codes]").onclick = () => codes(roster); }
  }
  function askKey(then, err) {
    const o = overlay("Student books", "Teacher only");
    o.body.innerHTML = `<div class="bk-msg"><h2>Your teacher key</h2>Type the key you use for the Live class view.<label for="bkKey">Teacher key</label><input id="bkKey" type="password" autocomplete="off">${err ? `<div class="bk-err">${E(err)}</div>` : ""}<button type="button" class="bk-go" data-go>Open the bookshelf</button></div>`;
    const go = () => { const v = o.body.querySelector("#bkKey").value.trim(); if (!v) return; setKey(v); o.close(); then(); };
    o.body.querySelector("[data-go]").onclick = go; o.body.querySelector("#bkKey").onkeydown = (e) => { if (e.key === "Enter") go(); }; setTimeout(() => o.body.querySelector("#bkKey").focus(), 0);
  }
  function alertBox(t) { const o = overlay("Student books", ""); o.body.innerHTML = `<div class="bk-msg">${E(t)}</div>`; }

  // ---- class lists: one name per line; book codes are made for new names ----
  function lists(roster) {
    const o = overlay("Class lists", "One student per line. Students choose from these when they join a lesson.", `<button type="button" data-back>← Bookshelf</button>`);
    o.tools.querySelector("[data-back]").onclick = () => shelf();
    const by = {}; roster.forEach((r) => (by[r.cls] = by[r.cls] || []).push(r.name));
    let local = {}; try { local = (JSON.parse(localStorage.getItem("jw-class-lists") || "{}").list) || {}; } catch (e) { /* none */ }
    const block = (c, names) => `<div class="bk-cl" style="margin:0 0 16px"><div style="display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:160px"><label>Class</label><input data-cn value="${E(c)}" placeholder="e.g. 8X2" style="max-width:200px"></div><button type="button" class="bk-alt" data-delcls style="color:#B0362A">Delete this class</button></div><label>Names</label><textarea data-cs placeholder="One student per line, e.g.&#10;Nia Cole&#10;Amir Khan">${E(names.join("\n"))}</textarea></div>`;
    o.body.innerHTML = `<div class="bk-msg" style="max-width:760px"><h2>Class lists</h2><p style="margin:0;color:#5B6E73;line-height:1.5">Type names as normal, one per line: “Nia Cole” is saved as “Cole, Nia”, so lists are in surname order. If a surname is more than one word, type it surname first with a comma yourself, for example “De Souza, Ana”. To correct a name or move a student to another class, use Rename on the Book codes page: they keep their code and their book. Taking a name off a list doesn't delete their book.</p><div data-blocks style="margin-top:12px">${(Object.keys(by).length ? Object.keys(by).sort() : [""]).map((c) => block(c, (by[c] || []).sort())).join("")}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="bk-alt" data-add>+ Add a class</button>${Object.keys(local).length ? `<button type="button" class="bk-alt" data-local>Copy my name-picker lists (${Object.keys(local).length})</button>` : ""}</div>
      <button type="button" class="bk-go" data-save>Save class lists</button><div data-m></div></div>`;
    const blocks = o.body.querySelector("[data-blocks]");
    o.body.querySelector("[data-add]").onclick = () => { blocks.insertAdjacentHTML("beforeend", block("", [])); blocks.lastElementChild.querySelector("[data-cn]").focus(); };
    blocks.addEventListener("click", (e) => { const d = e.target.closest("[data-delcls]"); if (!d) return; const b = d.closest(".bk-cl"), c = b.querySelector("[data-cn]").value.trim().toUpperCase() || "this class";
      if (!confirm(`Delete ${c}? Its students won't be able to sign in any more, but their books stay saved. Press "Save class lists" afterwards to make it final.`)) return; b.remove(); const m = o.body.querySelector("[data-m]"); m.innerHTML = `<p style="color:#8A5A00;font-weight:600">${E(c)} removed from the list. Press "Save class lists" to delete it.</p>`; });
    const lb = o.body.querySelector("[data-local]"); if (lb) lb.onclick = () => { Object.keys(local).forEach((c) => { const ex = [...blocks.querySelectorAll(".bk-cl")].find((b) => b.querySelector("[data-cn]").value.trim().toUpperCase() === c.toUpperCase()); if (ex) return; const v = local[c]; blocks.insertAdjacentHTML("beforeend", block(c, Array.isArray(v) ? v : (v && v.names) || [])); }); };
    o.body.querySelector("[data-save]").onclick = async () => {
      const classes = {}; blocks.querySelectorAll(".bk-cl").forEach((b) => { const c = b.querySelector("[data-cn]").value.trim().toUpperCase(); if (!c) return; classes[c] = (classes[c] || []).concat(b.querySelector("[data-cs]").value.split(/\n/).map((x) => x.trim()).filter(Boolean)); });
      const m = o.body.querySelector("[data-m]"); m.innerHTML = `<p>Saving…</p>`;
      try { const j = await post({ t: "classes", key: tkey(), classes }); if (!j.ok) throw new Error(j.error === "taken" ? "taken:" + (j.classes || []).join(", ") : j.error);
        try { const d = JSON.parse(localStorage.getItem("jw-class-lists") || "{}"); d.list = d.list || {}; Object.keys(classes).forEach((c) => { const was = d.list[c] || {}; d.list[c] = { names: classes[c], used: (was.used || []).filter((x) => classes[c].includes(x)) }; }); localStorage.setItem("jw-class-lists", JSON.stringify(d)); } catch (e) { /* the name picker keeps its own lists */ }
        roster.splice(0, roster.length, ...j.rows); lists(roster); // show the lists as saved (surname first, in order)
        const m2 = document.querySelector(".bk-ov [data-m]") || m; m2.innerHTML = `<p style="color:#1F8A5B;font-weight:600">✓ Saved: ${j.rows.length} students in ${Object.keys(classes).length} class${Object.keys(classes).length === 1 ? "" : "es"}. Each new student has a book code (Book codes, top right).</p>`; }
      catch (e) { m.innerHTML = `<div class="bk-err">Couldn't save. ${/^taken:/.test(e.message) ? `${E(e.message.slice(6))} already belong${e.message.includes(",") ? "" : "s"} to someone else. Use a different class name, or ask the owner to give it to you (Accounts).` : e.message === "key" ? "Your teacher key wasn't right." : "Check the connection and that the latest script is deployed."}</div>`; }
    };
  }
  function codes(roster) {
    const o = overlay("Book codes", "Each student uses their code to open their own book.", `<button type="button" data-back>← Bookshelf</button><button type="button" class="gold" data-print>🖨 Print slips</button><button type="button" data-emails>✉ Add emails</button>`);
    o.tools.querySelector("[data-back]").onclick = () => shelf();
    o.tools.querySelector("[data-emails]").onclick = () => emails(roster);
    const by = {}; roster.forEach((r) => (by[r.cls] = by[r.cls] || []).push(r));
    const html = Object.keys(by).sort().map((c) => `<h3 style="margin:18px 0 8px;display:flex;gap:12px;align-items:center">${E(c)} <button type="button" class="bk-alt" style="padding:3px 10px;font-size:13px;height:auto" data-newall="${E(c)}">New codes for ${E(c)}</button></h3><table><tr><th>Name</th><th>Book code</th><th>Email (for a forgotten code)</th><th></th></tr>${by[c].sort((a, b) => a.name.localeCompare(b.name)).map((r) => `<tr data-row="${E(r.cls)}|${E(r.name)}"><td>${E(r.name)}</td><td style="white-space:nowrap"><code>${E(r.code)}</code></td><td style="font-size:14px;word-break:break-all">${r.email ? E(r.email) : `<span style="color:#8A9A9E">None yet</span>`} <button type="button" class="bk-alt" style="padding:2px 8px;font-size:12px;height:auto" data-em>${r.email ? "Change" : "Add"}</button></td><td style="text-align:right;white-space:nowrap"><button type="button" class="bk-alt" style="padding:4px 10px;font-size:13px" data-ren>Rename</button> <button type="button" class="bk-alt" style="padding:4px 10px;font-size:13px" data-chg>Change code</button></td></tr>`).join("")}</table>`).join("");
    o.body.innerHTML = `<div class="bk-msg bk-codes" style="max-width:860px"><h2>Book codes</h2><p style="margin:0;color:#5B6E73">Print the slips, cut them up and have students stick theirs in the back of their exercise book. If a student forgets their code or someone else finds it out, press Change code to give them a new one: the old code stops working straight away. Students with an email here can also reset a forgotten code themselves: they press “Forgot your code?”, get a 6-digit reset code by email, and are given a new book code (10 random letters and numbers). You see the new code here. You can still change anyone's code here at any time. Rename corrects a name or moves a student to another class; they keep their code and their book.</p>${html || "<p>No class lists yet.</p>"}</div>`;
    // rename a student or move them to another class: same code, same book
    o.body.querySelectorAll("[data-ren]").forEach((btn) => (btn.onclick = () => {
      const tr = btn.closest("tr"), [cls, name] = tr.dataset.row.split("|"), cell = tr.children[0], was = cell.innerHTML;
      cell.innerHTML = `<input data-rn value="${E(name)}" aria-label="Name" style="width:200px;padding:5px 8px;border:1px solid #C9D3D6;border-radius:6px;font:inherit"> <input data-rc value="${E(cls)}" aria-label="Class" style="width:70px;padding:5px 8px;border:1px solid #C9D3D6;border-radius:6px;font:inherit"> <button type="button" class="bk-go" style="margin:0;padding:5px 12px;font-size:13px;height:auto;background:#0F3D45;color:#fff;border-color:#0F3D45" data-ok>Save</button> <button type="button" class="bk-alt" style="padding:5px 10px;font-size:13px" data-no>Cancel</button><div data-e style="color:#B0362A;font-size:13px"></div>`;
      tr.querySelectorAll("[data-ren],[data-chg]").forEach((b) => (b.hidden = true)); const inp = cell.querySelector("[data-rn]"); inp.focus(); inp.select();
      cell.querySelector("[data-no]").onclick = () => { cell.innerHTML = was; tr.querySelectorAll("[data-ren],[data-chg]").forEach((b) => (b.hidden = false)); };
      const save = async () => { const to = inp.value.trim(), toCls = cell.querySelector("[data-rc]").value.trim().toUpperCase(), e = cell.querySelector("[data-e]");
        if (!to || !toCls) { e.textContent = "Type a name and a class."; return; }
        e.textContent = "Saving…";
        try { const j = await post({ t: "rename", key: tkey(), cls, name, to, toCls }); if (!j.ok) { e.textContent = j.error === "taken" ? "There's already a student with that name in that class." : "Couldn't rename them."; return; } codes(j.rows); }
        catch (err) { e.textContent = "Couldn't reach the book store. Try again."; } };
      cell.querySelector("[data-ok]").onclick = save; cell.querySelectorAll("input").forEach((x) => (x.onkeydown = (ev) => { if (ev.key === "Enter") save(); }));
    }));
    // new codes for a whole class (e.g. to move everyone onto 10-character codes): asks first, then print new slips
    o.body.querySelectorAll("[data-newall]").forEach((btn) => (btn.onclick = async () => {
      const c = btn.dataset.newall;
      if (btn.dataset.sure !== "1") { btn.dataset.sure = "1"; btn.textContent = `Sure? Every ${c} code changes now`; btn.style.borderColor = "#C2412D"; btn.style.color = "#C2412D"; setTimeout(() => { if (btn.isConnected) { btn.dataset.sure = ""; btn.textContent = `New codes for ${c}`; btn.style.borderColor = btn.style.color = ""; } }, 5000); return; }
      btn.disabled = true; btn.textContent = "Making new codes…";
      let j = null;
      try { j = await post({ t: "newcodes", key: tkey(), cls: c }); if (!j.ok) throw new Error(); codes(j.rows); }
      catch (e) { btn.disabled = false; btn.textContent = j && j.error === "unknown" ? "Update the live class script first" : "Couldn't do it. Try again"; }
    }));
    // add, change or clear one student's email
    o.body.querySelectorAll("[data-em]").forEach((btn) => (btn.onclick = () => {
      const tr = btn.closest("tr"), [cls, name] = tr.dataset.row.split("|"), cell = tr.children[2], was = cell.innerHTML, cur = (roster.find((r) => r.cls === cls && r.name === name) || {}).email || "";
      cell.innerHTML = `<input data-ne type="email" value="${E(cur)}" placeholder="Their school email" aria-label="Email" style="width:230px;padding:5px 8px;border:1px solid #C9D3D6;border-radius:6px;font:inherit"> <button type="button" class="bk-go" style="margin:0;padding:5px 12px;font-size:13px;height:auto;background:#0F3D45;color:#fff;border-color:#0F3D45" data-ok>Save</button> <button type="button" class="bk-alt" style="padding:5px 10px;font-size:13px;height:auto" data-no>Cancel</button><div data-e style="color:#B0362A;font-size:13px"></div>`;
      const inp = cell.querySelector("[data-ne]"); inp.focus(); cell.querySelector("[data-no]").onclick = () => { cell.innerHTML = was; codes(roster); };
      const save = async () => { const email = inp.value.trim().toLowerCase(), e = cell.querySelector("[data-e]");
        if (email && !EMAIL.test(email)) { e.textContent = "That doesn't look like an email address."; return; }
        e.textContent = "Saving…";
        try { const j = await post({ t: "emails", key: tkey(), rows: [{ cls, name, email }] }); if (!j.ok || (j.bad || []).length) { e.textContent = j.error === "unknown" ? "Your teacher script needs updating first." : "Couldn't save that email."; return; } codes(j.rows); }
        catch (err) { e.textContent = "Couldn't reach the book store. Try again."; } };
      cell.querySelector("[data-ok]").onclick = save; inp.onkeydown = (ev) => { if (ev.key === "Enter") save(); };
    }));
    // change one student's code: type one, or have one made up
    o.body.querySelectorAll("[data-chg]").forEach((btn) => (btn.onclick = () => {
      const tr = btn.closest("tr"), [cls, name] = tr.dataset.row.split("|"), cell = tr.children[1], was = cell.innerHTML;
      cell.innerHTML = `<input data-nc placeholder="Leave blank for a random code" style="width:190px;padding:5px 8px;border:1px solid #C9D3D6;border-radius:6px;font:inherit"> <button type="button" class="bk-go" style="margin:0;padding:5px 12px;font-size:13px;height:auto;background:#0F3D45;color:#fff;border-color:#0F3D45" data-ok>Save</button> <button type="button" class="bk-alt" style="padding:5px 10px;font-size:13px" data-no>Cancel</button><div data-e style="color:#B0362A;font-size:13px"></div>`;
      btn.hidden = true; const inp = cell.querySelector("[data-nc]"); inp.focus();
      cell.querySelector("[data-no]").onclick = () => { cell.innerHTML = was; btn.hidden = false; };
      const save = async () => { const code = inp.value.trim().toLowerCase(), e = cell.querySelector("[data-e]");
        if (code && !/^[a-z0-9-]{4,20}$/.test(code)) { e.textContent = "Use 4 to 20 letters, numbers or dashes."; return; }
        e.textContent = "Saving…";
        try { const j = await post({ t: "setcode", key: tkey(), cls, name, code }); if (!j.ok) { e.textContent = j.error === "taken" ? "Another student has that code. Try a different one." : "Couldn't save that code."; return; } codes(j.rows); }
        catch (err) { e.textContent = "Couldn't reach the book store. Try again."; } };
      cell.querySelector("[data-ok]").onclick = save; inp.onkeydown = (ev) => { if (ev.key === "Enter") save(); };
    }));
    o.tools.querySelector("[data-print]").onclick = () => printDoc(`<h2 style="font-family:Arial">Book codes</h2>${Object.keys(by).sort().map((c) => by[c].sort((a, b) => a.name.localeCompare(b.name)).map((r) => `<div style="display:inline-block;width:46%;margin:0 2% 10px 0;padding:10px 12px;border:1px dashed #999;font-family:Arial;page-break-inside:avoid"><div style="font-size:11pt">${E(r.name)} · ${E(c)}</div><div style="font-size:9pt;color:#555">My maths book code</div><div style="font:bold 18pt monospace">${E(r.code)}</div></div>`).join("")).join("")}`, "Book codes");
  }

  // ---- students' emails, pasted in one go: one student per line, a name and an email in any order (a class too, if two students share a name) ----
  const EMAIL = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[a-z]{2,}$/i;
  const words = (n) => String(n).toLowerCase().replace(/[^a-z' -]/g, " ").replace(/[-']/g, "").split(/\s+/).filter(Boolean).sort().join(" ");
  function emails(roster) {
    const o = overlay("Students' emails", "So students can reset a forgotten book code", `<button type="button" data-back>← Book codes</button>`);
    o.tools.querySelector("[data-back]").onclick = () => codes(roster);
    const have = roster.filter((r) => r.email).length;
    o.body.innerHTML = `<div class="bk-msg" style="max-width:760px"><h2>Add students' emails</h2><p style="margin:0;color:#5B6E73;line-height:1.5">Paste one student per line: their name and their school email, in any order, separated by a tab, a comma or spaces. Copying two columns from a spreadsheet works. “Nia Cole” and “Cole, Nia” are both fine. If two of your students share a name, add their class on the line too. Emails you paste replace ones already saved; students you leave out keep theirs.</p>
      <p style="margin:10px 0 0;color:#5B6E73">${have} of ${roster.length} students have an email saved.</p>
      <label for="bkE">Names and emails</label><textarea id="bkE" placeholder="Nia Cole	n.cole@school.org.uk&#10;Cole, Sam, s.cole@school.org.uk"></textarea>
      <button type="button" class="bk-go" data-save>Save emails</button><div data-m></div></div>`;
    o.body.querySelector("[data-save]").onclick = async () => {
      const m = o.body.querySelector("[data-m]"), rows = [], miss = [], seen = {};
      o.body.querySelector("#bkE").value.split(/\n/).map((l) => l.trim()).filter(Boolean).forEach((l) => {
        const em = (l.match(/[^\s@,;<>"]+@[^\s@,;<>"]+\.[a-z]{2,}/i) || [])[0];
        if (!em) { miss.push(`${l} (no email on this line)`); return; }
        let rest = l.replace(em, " "); const cl = roster.map((r) => r.cls).find((c) => new RegExp(`(^|[\\s,;])${c.replace(/[^\w]/g, "")}($|[\\s,;])`, "i").test(rest));
        if (cl) rest = rest.replace(new RegExp(cl.replace(/[^\w]/g, ""), "i"), " ");
        const k = words(rest), hits = roster.filter((r) => words(r.name) === k && (!cl || r.cls === cl));
        if (hits.length !== 1) { miss.push(`${l} (${hits.length ? "two students have that name: add the class" : "no student with that name"})`); return; }
        const id = hits[0].cls + "|" + hits[0].name; if (seen[id]) return; seen[id] = 1; rows.push({ cls: hits[0].cls, name: hits[0].name, email: em.toLowerCase() }); });
      if (!rows.length) { m.innerHTML = `<div class="bk-err">No emails matched your students.${miss.length ? `<br>${miss.map(E).join("<br>")}` : ""}</div>`; return; }
      m.innerHTML = "<p>Saving…</p>";
      try { const j = await post({ t: "emails", key: tkey(), rows }); if (!j.ok) { m.innerHTML = `<div class="bk-err">${j.error === "unknown" ? "Update your live class script first (it needs the email part)." : "Couldn't save the emails."}</div>`; return; }
        roster = j.rows; const n = rows.length - (j.bad || []).length;
        m.innerHTML = `<p style="color:#1F8A5B;font-weight:600">✓ Saved ${n} email${n === 1 ? "" : "s"}. ${roster.filter((r) => r.email).length} of ${roster.length} students now have one.</p>${miss.length || (j.bad || []).length ? `<div class="bk-err">Not saved:<br>${miss.concat((j.bad || []).map((b) => `${b} (email not accepted)`)).map(E).join("<br>")}</div>` : ""}`; }
      catch (e) { m.innerHTML = `<div class="bk-err">Couldn't reach the book store. Try again.</div>`; } };
  }
  // ---- a student who has forgotten their book code: a reset code by email, then a new book code ----
  function forgot(p, done) {
    if (!url()) return alertBox("This needs your teacher's live class link.");
    const o = overlay("Forgot your book code?", `${p.name} · ${p.cls}`);
    const first = () => { o.body.innerHTML = `<div class="bk-msg"><h2>Forgot your book code?</h2>We'll email a 6-digit reset code to <b>${E(p.name)}</b>'s school email. Then you get a new book code.
      <button type="button" class="bk-go" data-send>Email me a reset code</button> <button type="button" class="bk-alt" data-no style="margin-top:14px">Cancel</button><div data-m></div></div>`;
      o.body.querySelector("[data-no]").onclick = o.close; o.body.querySelector("[data-send]").onclick = send; };
    const say = (j) => ({ noemail: "Your teacher hasn't added your email yet. Ask your teacher for a new book code.", wait: "We've just sent one. Wait a minute, then try again.", many: "You've asked for three reset codes this hour. Check your email, or ask your teacher.", quota: "No more reset emails can be sent today. Ask your teacher for a new book code.", unknown: "Your teacher needs to update the live class script first. Ask your teacher for a new book code.", name: "Your name isn't on the class list. Ask your teacher." }[j.error] || "Couldn't send the email. Ask your teacher for a new book code.");
    async function send() {
      const m = o.body.querySelector("[data-m]"); m.innerHTML = "<p>Sending…</p>";
      try { const j = await post({ t: "forgot", cls: p.cls, name: p.name }); if (!j.ok) { m.innerHTML = `<div class="bk-err">${E(say(j))}</div>`; return; } enter(j.to); }
      catch (e) { m.innerHTML = `<div class="bk-err">Couldn't reach your teacher's book store. Try again in a moment.</div>`; }
    }
    function enter(to) {
      o.body.innerHTML = `<div class="bk-msg"><h2>Check your email</h2>We've sent a reset code to <b>${E(to)}</b>. It works for 15 minutes. It can take a minute to arrive; check your junk folder too.
        <label for="bkT">Reset code from the email</label><input id="bkT" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 digits">
        <button type="button" class="bk-go" data-set>Get my new book code</button> <button type="button" class="bk-alt" data-again style="margin-top:14px">Send another email</button><div data-m></div></div>`;
      const t = o.body.querySelector("#bkT"), m = o.body.querySelector("[data-m]"); t.focus();
      o.body.querySelector("[data-again]").onclick = () => { first(); send(); };
      const set = async () => {
        const token = t.value.replace(/\D/g, "");
        if (token.length !== 6) { m.innerHTML = `<div class="bk-err">Type the 6-digit reset code from the email.</div>`; return t.focus(); }
        m.innerHTML = "<p>Saving…</p>";
        try { const j = await post({ t: "reset", cls: p.cls, name: p.name, token });
          if (!j.ok) { m.innerHTML = `<div class="bk-err">${E({ wrong: `That reset code isn't right. ${j.left} ${j.left === 1 ? "try" : "tries"} left.`, expired: "That reset code has run out. Press Send another email.", }[j.error] || "Couldn't change your code. Ask your teacher.")}</div>`; return; }
          o.body.innerHTML = `<div class="bk-msg"><h2>✓ Your new book code</h2><p style="font:700 28px ui-monospace,monospace;margin:10px 0;letter-spacing:.5px">${E(j.code)}</p>Copy it carefully into the back of your exercise book. Your old code doesn't work any more.<br><button type="button" class="bk-go" data-in>Sign in with it</button></div>`;
          o.body.querySelector("[data-in]").onclick = () => { o.close(); if (done) done(j.code); }; }
        catch (e) { m.innerHTML = `<div class="bk-err">Couldn't reach your teacher's book store. Try again in a moment.</div>`; } };
      o.body.querySelector("[data-set]").onclick = set; t.onkeydown = (ev) => { if (ev.key === "Enter") set(); };
    }
    first();
  }
  // ---- a student opens their own work: class, then name, then their book code ----
  async function mine(prefill) {
    if (!url()) return alertBox("Your work needs your teacher's live class link.");
    const o = overlay("My work", "");
    let saved = ""; try { saved = localStorage.getItem("jw-book-code") || ""; } catch (e) { /* none */ }
    const p = prefill || {}; busy(o.body);
    let lists = {}; try { const j = await get({ t: "classes" }); if (j.ok) lists = j.classes || {}; } catch (e) { /* type instead */ }
    const has = Object.keys(lists).length, cs = Object.keys(lists).sort(), pc = String(p.cls || "").toUpperCase();
    o.body.innerHTML = `<div class="bk-msg"><h2>My work</h2>Every lesson you've handed in, with your teacher's marking and what to work on next.
      <label for="bkC">Class</label>${has ? `<select id="bkC"><option value="">Choose your class</option>${cs.map((c) => `<option${c === pc ? " selected" : ""}>${E(c)}</option>`).join("")}</select>` : `<input id="bkC" value="${E(p.cls || "")}" placeholder="e.g. 8X2">`}
      <label for="bkN">Name</label>${has ? `<select id="bkN"></select>` : `<input id="bkN" value="${E(p.name || "")}" placeholder="Your name as your teacher wrote it">`}
      <label for="bkK">Book code</label><input id="bkK" type="password" value="${E(p.code || saved)}" placeholder="Your book code" autocomplete="off"><button type="button" class="bk-go" data-go>Open my work</button> <button type="button" class="bk-alt" data-forgot style="margin-top:14px">Forgot your code?</button><div data-m></div></div>`;
    const cSel = o.body.querySelector("#bkC"), nSel = o.body.querySelector("#bkN");
    if (has) { const names = () => { const l = lists[cSel.value] || []; nSel.innerHTML = `<option value="">${cSel.value ? "Choose your name" : "Choose your class first"}</option>` + l.map((n) => `<option${n === p.name ? " selected" : ""}>${E(n)}</option>`).join(""); nSel.disabled = !cSel.value; }; names(); cSel.onchange = names; }
    const go = async () => {
      const cls = cSel.value.trim(), name = nSel.value.trim(), code = o.body.querySelector("#bkK").value.trim(), m = o.body.querySelector("[data-m]");
      if (!cls || !name || !code) { m.innerHTML = `<div class="bk-err">Choose your class and name, and type your book code.</div>`; return; }
      m.innerHTML = "<p>Opening…</p>";
      try { const j = await get({ t: "mybooks", cls, name, code }); if (!j.ok) { m.innerHTML = `<div class="bk-err">That name and book code don't match. Check your code, or ask your teacher.</div>`; return; }
        try { localStorage.setItem("jw-book-code", code); } catch (e) { /* not kept */ }
        home({ cls, name, code }, j.rows);
      } catch (e) { m.innerHTML = `<div class="bk-err">${e.message === "old-script" ? "Your teacher needs to update the live class script before this page works." : "Couldn't reach your teacher's book store. Try again in a moment."}</div>`; }
    };
    o.body.querySelector("[data-forgot]").onclick = () => { const cls = cSel.value.trim(), name = nSel.value.trim(); if (!cls || !name) { o.body.querySelector("[data-m]").innerHTML = `<div class="bk-err">Choose your class and your name first, then press Forgot your code?</div>`; return; }
      forgot({ cls, name }, (code) => mine({ cls, name, code })); };
    o.body.querySelector("[data-go]").onclick = go; o.body.querySelector("#bkK").onkeydown = (e) => { if (e.key === "Enter") go(); };
  }
  // a student's home: each unit's book, and every lesson in it, to open by unit or by lesson
  function home(q, rows) {
    const o = overlay(q.name, q.cls);
    const units = {}; rows.forEach((r) => { const u = units[r[1]] || (units[r[1]] = { title: r[2], lessons: {} }); const l = u.lessons[r[5]]; if (!l || r[0] > l.at) u.lessons[r[5]] = { title: r[6], at: r[0] }; });
    const ks = Object.keys(units).sort((a, b) => lnum(a) - lnum(b));
    o.body.innerHTML = ks.length ? `<div style="max-width:900px;margin:0 auto">${ks.map((u) => { const ls = Object.keys(units[u].lessons).sort((a, b) => lnum(a) - lnum(b));
      return `<section class="bk-cls"><h3>📘 ${E(unitName(u, units[u].title))}</h3><div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px"><button type="button" class="bk-go" style="margin:0" data-u="${E(u)}" data-at="0">What to work on</button><button type="button" class="bk-alt" data-u="${E(u)}" data-at="1">The whole book</button></div><div class="bk-grid">${ls.map((l, i) => `<button type="button" class="bk-unit" data-u="${E(u)}" data-at="${i + 2}">${E(l)} ${E(units[u].lessons[l].title)}<span class="n">${E(day(units[u].lessons[l].at))}</span></button>`).join("")}</div></section>`; }).join("")}</div>`
      : `<div class="bk-msg">You haven't handed in a lesson yet. Hand one in and it will appear here.</div>`;
    o.body.querySelectorAll("[data-u]").forEach((b) => (b.onclick = () => book(Object.assign({ unit: b.dataset.u }, q), () => home(q, rows), +b.dataset.at)));
  }

  // ---- "What to work on": each objective from each lesson, judged from the questions and the exit ticket ----
  function verdict(o, ex) {
    const rate = o && o.tried ? o.first / o.tried : null;
    if (ex && ex.res === 1 && (rate === null || rate >= 0.6)) return ["secure", "Secure"];
    if ((ex && ex.res === 3) || (o && o.tried >= 2 && rate < 0.4)) return ["work", "Needs work"];
    if ((!o || !o.tried) && (!ex || !ex.res)) return ["none", "Not enough work yet"];
    return ["dev", "Getting there"];
  }
  const CHIP = { secure: "background:#E6F4EC;color:#1F6B45", dev: "background:#FDF3DC;color:#8A5A00", work: "background:#FBE9E5;color:#B0362A", none: "background:#EEF3F4;color:#5B6E73" };
  function progressHTML(b, you) {
    const Y = you ? "you" : "they", Yr = you ? "your" : "their";
    const items = [], revisit = [], fbs = [];
    b.chapters.forEach((c) => { const s = c.stats; if (!s) return;
      (s.los || []).forEach((o) => { const ex = (s.exit || []).find((x) => x.lo === o.n); const [k, label] = verdict(o, ex); items.push({ c, o, ex, k, label }); });
      (s.dn || []).forEach((d) => { if (d.res > 1 && d.look) revisit.push({ c, d }); });
      (Array.isArray(s.fb) ? s.fb : []).forEach((f) => { if (f.words || f.marks) fbs.push({ c, f }); }); });
    if (!items.length) return `<p>No lessons with progress information yet. Lessons handed in from now on will show it here.</p>`;
    const n = (k) => items.filter((x) => x.k === k).length;
    const exLine = (ex) => !ex || !ex.res ? "Exit ticket: not done." : `Exit ticket: ${ex.res === 1 ? "right first time" : ex.res === 2 ? "right after another try" : "not right"}${ex.conf ? ` (${["", "guessing", "fairly sure", "certain"][ex.conf]})` : ""}.`;
    const qLine = (o) => !o.tried ? "No questions tried." : `Questions: ${o.first} of ${o.tried} right first time${o.later ? `, ${o.later} right after more tries` : ""}${o.not ? `, ${o.not} not right yet` : ""}.`;
    const look = (x) => `<li style="margin:4px 0">${E(x.q)}<br><span style="color:#5B6E73">${x.gave ? `${you ? "You" : "They"} put: ${E(x.gave)} · ` : ""}Answer: ${E(x.a)}</span></li>`;
    const next = items.filter((x) => x.k === "work").concat(items.filter((x) => x.k === "dev"));
    return `<div class="bk-ph"><h2>What to work on</h2><span>${E(unitName(b.unit, b.unitTitle))}</span></div>
      <p style="margin:0 0 12px;line-height:1.5">Across ${b.chapters.length} lesson${b.chapters.length === 1 ? "" : "s"}: <b style="${CHIP.secure};padding:2px 8px;border-radius:6px">${n("secure")} secure</b> <b style="${CHIP.dev};padding:2px 8px;border-radius:6px">${n("dev")} getting there</b> <b style="${CHIP.work};padding:2px 8px;border-radius:6px">${n("work")} need work</b></p>
      ${next.length ? `<h3 style="margin:16px 0 6px">${you ? "Your next steps" : "Next steps"}</h3><ol style="margin:0 0 6px;padding-left:22px;line-height:1.6">${next.map((x) => `<li><b>${E(x.o.head)}</b> <span style="color:#5B6E73">(${E(x.c.lesson)}, L.O.${x.o.n})</span> <span style="${CHIP[x.k]};padding:1px 7px;border-radius:6px;font-size:12px;font-weight:600">${x.label}</span></li>`).join("")}</ol>` : `<p style="color:#1F6B45;font-weight:600">Every objective so far is secure.</p>`}
      ${revisit.length ? `<h3 style="margin:16px 0 6px">Earlier topics to revisit</h3><p style="margin:0 0 4px;color:#5B6E73">From Do Now questions ${Y} didn't get right first time.</p><ul style="margin:0;padding-left:22px">${revisit.map((r) => `<li style="margin:4px 0"><b>${E(r.d.topic || r.d.when)}</b> <span style="color:#5B6E73">(${E(r.d.when.toLowerCase())}, in ${E(r.c.lesson)})</span><br>${E(r.d.look.q)} <span style="color:#5B6E73">Answer: ${E(r.d.look.a)}</span></li>`).join("")}</ul>` : ""}
      ${fbs.length ? `<h3 style="margin:16px 0 6px">${you ? "What your teacher said" : "Teacher feedback"}</h3><ul style="margin:0;padding-left:22px">${fbs.map((x) => `<li style="margin:4px 0"><span style="color:#5B6E73">${E(x.c.lesson)} · ${E(x.f.where)}:</span> ${x.f.marks ? `<b style="color:#1E8E3E">${E(x.f.marks)}</b> ` : ""}<span style="color:#1E5E2E">${E(x.f.words)}</span></li>`).join("")}</ul>` : ""}
      <h3 style="margin:20px 0 6px">Objective by objective</h3>
      ${items.map((x) => `<div style="border:1px solid #E1E8EA;border-radius:10px;padding:10px 14px;margin:0 0 10px"><div style="display:flex;gap:10px;align-items:baseline;flex-wrap:wrap"><span style="${CHIP[x.k]};padding:2px 8px;border-radius:6px;font-size:13px;font-weight:700">${x.label}</span><b>${E(x.o.head)}</b><span style="color:#5B6E73;font-size:13px">${E(x.c.lesson)} ${E(x.c.title)} · L.O.${x.o.n}</span></div>
        <p style="margin:6px 0 0;color:#3E5A60">${exLine(x.ex)} ${qLine(x.o)}${x.o.shown ? ` Answers shown: ${x.o.shown}.` : ""}${x.o.help ? ` Help used: ${x.o.help}.` : ""}${x.ex && x.ex.conf === 3 && x.ex.res === 3 ? ` <b style="color:#B0362A">${you ? "You were" : "They were"} certain but wrong: worth talking through.</b>` : ""}</p>
        ${x.k !== "secure" && (x.o.look.length || (x.ex && x.ex.look)) ? `<div style="margin-top:6px"><b style="font-size:14px">Look at these again</b><ul style="margin:2px 0 0;padding-left:22px;font-size:14px">${[...(x.ex && x.ex.look ? [x.ex.look] : []), ...x.o.look].slice(0, 3).map(look).join("")}</ul></div>` : ""}</div>`).join("")}`;
  }

  // ---- reading a book: cover, then one lesson per page ----
  async function book(q, back, startAt) {
    const o = overlay(q.name, `${q.cls} · ${unitName(q.unit, "")}`, `${back ? `<button type="button" data-back>← ${q.key ? "Bookshelf" : q.pcode ? "Their work" : "My work"}</button>` : ""}<button type="button" class="gold" data-pdf>⬇ Download book (PDF)</button>`);
    if (back) o.tools.querySelector("[data-back]").onclick = back;
    busy(o.body, "Opening the book…");
    let b; try { b = await get(Object.assign({ t: "book" }, q)); if (!b.ok) throw new Error(b.error); } catch (e) { o.body.innerHTML = `<div class="bk-msg">Couldn't open this book.</div>`; return; }
    o.sub.textContent = `${b.cls} · ${unitName(b.unit, b.unitTitle)}`;
    const ch = b.chapters, pages = ["progress", "cover", ...ch.map((_, i) => i)], you = !q.key && !q.pcode;
    const cover = () => `<div class="bk-cover"><div class="k">${E(unitName(b.unit, b.unitTitle))}</div><h1>${E(b.name)}</h1><div class="k">${E(b.cls)}</div><div class="line"></div>
      <p style="margin:0;color:#3E5A60;line-height:1.5">This book holds the work handed in for each lesson of the unit, in lesson order. Each chapter is the record made from the student's own answers: the questions, every answer given with the time, their working and the teacher's marking.</p>
      <table><tr><th>Lesson</th><th>Title</th><th>Handed in</th><th>Summary</th></tr>${ch.map((c, i) => `<tr><td><a href="#" data-pg="${i + 1}">${E(c.lesson)}</a></td><td>${E(c.title)}</td><td>${E(dt(c.at))}${c.times.length > 1 ? `<br><span style="color:#5B6E73;font-size:12px">${c.times.length} hand-ins: latest shown</span>` : ""}</td><td>${E(c.summary)}</td></tr>`).join("")}</table>
      ${ch.length ? "" : "<p>No lessons handed in yet.</p>"}</div>`;
    o.body.innerHTML = `<div class="bk-book"><nav class="bk-toc" aria-label="Contents"><button type="button" data-p="0">What to work on<span>Gaps and next steps</span></button><button type="button" data-p="1">Contents<span>Every lesson</span></button>${ch.map((c, i) => `<button type="button" data-p="${i + 2}">${E(c.lesson)} ${E(c.title)}<span>${E(day(c.at))}</span></button>`).join("")}</nav><div><div class="bk-page" data-page></div><div class="bk-nav"><button type="button" class="bk-alt" data-prev>← Previous</button><span data-pn style="color:#5B6E73;font-size:14px"></span><button type="button" class="bk-alt" data-next>Next →</button></div></div></div>`;
    const pg = o.body.querySelector("[data-page]");
    let at = 0;
    const show = (i) => {
      at = Math.max(0, Math.min(pages.length - 1, i));
      o.body.querySelectorAll("[data-p]").forEach((x) => x.classList.toggle("on", +x.dataset.p === at));
      o.body.querySelector("[data-pn]").textContent = `Page ${at + 1} of ${pages.length}`;
      o.body.querySelector("[data-prev]").disabled = at === 0; o.body.querySelector("[data-next]").disabled = at === pages.length - 1;
      if (at === 0) pg.innerHTML = progressHTML(b, you);
      else if (at === 1) { pg.innerHTML = cover(); pg.querySelectorAll("[data-pg]").forEach((a) => (a.onclick = (e) => { e.preventDefault(); show(+a.dataset.pg + 1); })); }
      else { const c = ch[at - 2], vs = c.versions && c.versions.length ? c.versions : [{ id: c.id, at: c.at, summary: c.summary, stats: c.stats }];
        pg.innerHTML = `<div class="bk-ph"><h2>${E(c.lesson)} ${E(c.title)}</h2><span>${vs.length > 1 ? `Handed in ${vs.length} times · latest ${E(dt(c.at))}` : `Handed in ${E(dt(c.at))}`}</span></div>${q.key || (b.redo || []).some((r) => r.lesson === c.lesson) ? `<div class="bk-redo" data-redo></div>` : ""}
          ${vs.length > 1 ? `<div class="bk-vsort"><span>Show</span><div class="bk-seg"><button type="button" data-ord="new" aria-pressed="${VORD === "new"}">Newest first</button><button type="button" data-ord="old" aria-pressed="${VORD === "old"}">Oldest first</button></div></div>` : ""}<div data-vers></div>`;
        const rb = pg.querySelector("[data-redo]"); if (rb) redoPanel(rb, b, c, q);
        const draw = () => { const box = pg.querySelector("[data-vers]"), order = vs.map((v, i) => i); if (VORD === "new") order.reverse();
          box.innerHTML = order.map((i) => { const v = vs[i], last = i === vs.length - 1, rd = redoFor(b, c.lesson, v, i);
            return `<section class="bk-ver${last ? " open" : ""}" data-i="${i}">${vs.length > 1 ? `<div class="bk-vh"><b>Hand-in ${i + 1} of ${vs.length}</b><span>${E(dt(v.at))}</span>${last ? `<span class="tag new">Latest</span>` : i === 0 ? `<span class="tag">First hand-in</span>` : ""}${rd ? `<span class="tag redo">↻ Redo: ${E(partsText(rd.parts, rd.labels))}</span>` : ""}${v.draft ? `<span class="tag">In progress</span>` : ""}<span class="sp"></span><button type="button" class="bk-alt" data-tog>${last ? "Hide" : "Show this hand-in"}</button></div>` : ""}<div class="bk-vb"${last ? "" : " hidden"}></div></section>`; }).join("");
          box.querySelectorAll(".bk-ver").forEach((sec) => { const i = +sec.dataset.i, v = vs[i], body = sec.querySelector(".bk-vb"), tg = sec.querySelector("[data-tog]");
            const fill = async () => { if (body.dataset.done) return; body.dataset.done = 1; let html = i === vs.length - 1 ? c.html : VCACHE[v.id];
              if (!html) { body.innerHTML = "<p>Opening this hand-in…</p>"; try { const j = await get(Object.assign({}, q, { t: "chapterv", id: v.id })); if (!j.ok) throw new Error(); html = VCACHE[v.id] = j.html; } catch (e) { body.innerHTML = "<p>Couldn't open this hand-in. Try again.</p>"; body.dataset.done = ""; return; } }
              body.innerHTML = `<iframe title="${E(c.lesson)} hand-in ${i + 1}" sandbox="allow-same-origin"></iframe>`; frame(body.querySelector("iframe"), html, (fr) => qTools(fr, { b, c, v, q, staff: !!(q.key && b.canSet), redraw: () => { body.dataset.done = ""; fill(); } })); };
            if (!body.hidden) fill();
            if (tg) tg.onclick = () => { body.hidden = !body.hidden; sec.classList.toggle("open", !body.hidden); tg.textContent = body.hidden ? "Show this hand-in" : "Hide"; if (!body.hidden) fill(); }; }); };
        pg.querySelectorAll("[data-ord]").forEach((x) => (x.onclick = () => { VORD = x.dataset.ord; pg.querySelectorAll("[data-ord]").forEach((y) => y.setAttribute("aria-pressed", y === x)); draw(); }));
        draw();
      }
      o.body.scrollTop = 0;
    };
    o.body.querySelectorAll("[data-p]").forEach((x) => (x.onclick = () => show(+x.dataset.p)));
    o.body.querySelector("[data-prev]").onclick = () => show(at - 1); o.body.querySelector("[data-next]").onclick = () => show(at + 1);
    const keys = (e) => { if (!document.body.contains(o.ov)) return removeEventListener("keydown", keys); if (e.target.closest("input, textarea, select")) return; if (e.key === "ArrowRight") show(at + 1); if (e.key === "ArrowLeft") show(at - 1); };
    addEventListener("keydown", keys);
    const ready = async (c) => { const doc = new DOMParser().parseFromString(`<!DOCTYPE html><html><head></head><body>${clean(c.html)}</body></html>`, "text/html"); try { await decorate(doc, { c, v: { id: c.id }, staff: false, print: true }); } catch (e) { /* the plain hand-in */ } return { c, html: doc.head.innerHTML + doc.body.innerHTML }; };
    o.tools.querySelector("[data-pdf]").onclick = async () => { const w0 = typeof printCopy === "function" ? null : window.open("", "_blank"); if (w0) w0.document.write("<p style='font-family:Arial;padding:20px'>Getting the book ready…</p>"); printDoc(`<div style="font-family:Arial,sans-serif"><div style="page-break-after:always">${progressHTML(b, you)}</div><div style="padding-top:40mm"><div style="color:#555;font-weight:bold">${E(unitName(b.unit, b.unitTitle))}</div><h1 style="font-size:34pt;margin:8px 0">${E(b.name)}</h1><div style="color:#555">${E(b.cls)}</div><table style="border-collapse:collapse;width:100%;margin-top:30px">${ch.map((c) => `<tr><td style="border-bottom:1px solid #ccc;padding:6px">${E(c.lesson)} ${E(c.title)}</td><td style="border-bottom:1px solid #ccc;padding:6px">${E(dt(c.at))}</td><td style="border-bottom:1px solid #ccc;padding:6px">${E(c.summary)}</td></tr>`).join("")}</table></div>${(await Promise.all(ch.map((c) => ready(c)))).map((x) => `<div style="page-break-before:always"><h2 style="border-bottom:2px solid #0F3D45;padding-bottom:4px">${E(x.c.lesson)} ${E(x.c.title)} <span style="font-size:10pt;color:#555;font-weight:normal">· handed in ${E(dt(x.c.at))}</span></h2>${x.html}</div>`).join("")}</div>`, `${b.name} ${b.cls} ${unitName(b.unit, "")}`, w0); };
    if (typeof startAt === "string") { const i = ch.findIndex((c) => c.lesson === startAt); startAt = i >= 0 ? i + 2 : 0; } // open at a lesson
    show(Math.min(startAt || 0, pages.length - 1));
  }
  let VORD = "new"; const VCACHE = {}; // the order hand-ins are shown in; earlier hand-ins once opened
  const frame = (fr, html, after) => { fr.srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;font-family:Arial,sans-serif;font-size:11pt;color:#222}img{max-width:100%}h2{font-size:16pt}h3{font-size:13pt}</style></head><body>${clean(html)}</body></html>`;
    const fit = () => { try { fr.style.height = fr.contentDocument.documentElement.scrollHeight + 20 + "px"; } catch (e) { fr.style.height = "70vh"; } };
    fr.onload = () => { if (after) { try { after(fr); } catch (e) { /* the hand-in still shows */ } } fit(); fr._fit = fit; }; };
  // ---- the teacher's actions on one question of a hand-in, and what they've already done, shown inside the hand-in ----
  // (feedback: green ink over the notepad page, in notepad units, 800 wide, and typed words)
  const inkDraw = (x, ink, k) => { let d = ink; if (typeof d === "string") { try { d = JSON.parse(d); } catch (e) { return; } } ((d && d.s) || []).forEach((s) => { const p = s.p || []; if (p.length < 2) return; x.strokeStyle = s.c || "#1E8E3E"; x.fillStyle = x.strokeStyle; x.lineWidth = (s.w || 3) * k; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); x.moveTo(p[0] * k, p[1] * k); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i] * k, p[i + 1] * k); if (p.length === 2) { x.arc(p[0] * k, p[1] * k, (s.w || 3) * k / 2, 0, 7); x.fill(); } else x.stroke(); }); };
  // ---- one hand-in, made ready to read: each part of the lesson folds; under each question, the teacher's feedback (green ink on the working and words),
  // what they did with it, and the student's later answer from Fix my mistakes; for the teacher, the tools. Used for the book on screen and for the PDF ----
  const ACTED = { fix: "✓ Sent to Fix my mistakes", redo: "✓ Asked to redo it in the lesson", ok: "✓ Marked as fine" };
  const FLASH = { fb: "✓ Feedback sent. They'll see it on their Feedback page and on their notepad in the lesson.", fix: "✓ Sent to their Fix my mistakes page. Their answer will appear here, under this question.", redo: "✓ They've been asked to redo this question in the lesson. Their old working and your feedback are on their notepad.", ok: "✓ Marked as fine. It's off your to-mark list." };
  const inkImg = (ink, w0) => { let d = ink; if (typeof d === "string") { try { d = JSON.parse(d); } catch (e) { return ""; } } if (!d || !(d.s || []).length) return ""; // a drawing on a blank page, as a picture
    let h = 120; d.s.forEach((st) => { for (let i = 1; i < (st.p || []).length; i += 2) h = Math.max(h, st.p[i] + 30); }); const k = (w0 || 800) / 800, cv = document.createElement("canvas"); cv.width = 800 * k; cv.height = h * k;
    const x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height); x.strokeStyle = "#E3E8EA"; x.lineWidth = 1; for (let y = 40 * k; y < cv.height; y += 40 * k) { x.beginPath(); x.moveTo(0, y); x.lineTo(cv.width, y); x.stroke(); }
    inkDraw(x, d, k); return cv.toDataURL("image/png"); };
  const loadImg = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
  function fold(doc, open) { // each part of the lesson (each h3 and what follows it, up to the next) folds
    [...doc.querySelectorAll("h3")].forEach((h) => { if (h.closest("details")) return; const d = doc.createElement("details"); d.className = "qt-part"; if (open) d.open = true; const sm = doc.createElement("summary"); sm.innerHTML = h.innerHTML; h.parentNode.insertBefore(d, h); d.appendChild(sm);
      let n = h.nextSibling; h.remove(); while (n && !(n.nodeType === 1 && (n.tagName === "H3" || n.tagName === "H2"))) { const nx = n.nextSibling; d.appendChild(n); n = nx; } });
  }
  // hand-ins from before every part was listed: a Practice part with nothing in it, so a missing Practice shows
  function addMissing(doc) {
    const hs = [...doc.querySelectorAll("h3")], t = (h) => (h.textContent || "").trim(); if (!hs.length || hs.some((h) => /^Practice/.test(t(h)))) return;
    const ex = hs.find((h) => /^Exit ticket/.test(t(h))); if (!ex) return;
    const h = doc.createElement("h3"); h.setAttribute("style", ex.getAttribute("style") || ""); h.textContent = "Practice questions";
    const p = doc.createElement("p"); p.dataset.empty = "1"; p.innerHTML = "<b>Nothing done in this part.</b>"; ex.parentNode.insertBefore(h, ex); ex.parentNode.insertBefore(p, ex);
  }
  // each lesson part says, while closed, whether it was done; for the teacher, a button to ask the student to finish it (their work stays)
  const PARTOF = (t) => { const m = t.match(/^L\.O\.(\d+)/); return /^Do Now/.test(t) ? "donow" : /^Key words/.test(t) ? "q:kwmatch" : m ? "p" + m[1] : /^Practice/.test(t) ? "practice" : /^Exit ticket/.test(t) ? "exit" : /^Extension/.test(t) ? "ext" : ""; };
  const PNAME = (p, lab) => p === "q:kwmatch" ? "Key words" : /^q:/.test(p) ? (lab && lab[p]) || p.slice(2) : p === "all" ? "the whole lesson" : p === "donow" ? "Do Now" : p === "practice" ? "Practice" : p === "exit" ? "Exit ticket" : p === "ext" ? "Extension" : /^p\d+$/.test(p) ? "L.O." + p.slice(1) : p;
  const PORD = (p) => p === "donow" ? 0 : p === "q:kwmatch" ? 1 : /^p\d+$/.test(p) ? 1 + +p.slice(1) : p === "practice" ? 50 : p === "exit" ? 60 : p === "ext" ? 70 : 40; // lesson order
  const andList = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  function partTools(doc, X) {
    const pf = X.c._pflash; X.c._pflash = null;
    doc.querySelectorAll("details.qt-part").forEach((d) => {
      const sm = d.querySelector("summary"), part = PARTOF((sm.textContent || "").trim()); if (!part) return;
      const miss = [...d.querySelectorAll(":scope > p")].map((p) => ((p.textContent || "").match(/^Not attempted:\s*(.+)$/) || [])[1]).filter(Boolean).join(", ").split(/,\s*/).filter(Boolean).length;
      const other = [...d.children].filter((e) => e !== sm && !(e.tagName === "P" && (/^Not attempted:/.test(e.textContent || "") || e.dataset.empty))).length;
      const state = !other ? "Not started" : miss ? `${miss} not done` : "";
      const meta = doc.createElement("span"); meta.className = "qt-meta" + (state ? " no" : ""); meta.textContent = state || "All done"; sm.appendChild(meta);
      if (pf === part) { const f = doc.createElement("div"); f.className = "qt-flash"; f.setAttribute("role", "status"); f.textContent = `✓ Asked to finish ${PNAME(part)}. They'll see it under To redo on their home page and at the top of the lesson. What they've done stays.`; sm.after(f); d.open = true; }
      if (!X.staff || X.print || !state || !X.b) return;
      const ask = (X.b.redo || []).find((r) => r.status === "open" && r.lesson === X.c.lesson && (r.parts || []).some((p) => p === part || p === "all"));
      const bt = doc.createElement("button"); bt.type = "button"; bt.className = "qt-ask";
      if (ask) { bt.disabled = true; bt.textContent = `✓ Asked to finish · ${day(ask.at)}`; sm.appendChild(bt); return; }
      bt.textContent = "Ask them to finish this part"; sm.appendChild(bt);
      bt.addEventListener("click", async (e) => { e.preventDefault(); e.stopPropagation(); bt.disabled = true; bt.textContent = "Sending…";
        const open = (X.b.redo || []).find((r) => r.status === "open" && r.lesson === X.c.lesson), parts = [...new Set([...(open ? open.parts || [] : []), part])].sort((x, y) => PORD(x) - PORD(y)), labels = Object.assign({}, (open && open.labels) || {});
        if (part === "q:kwmatch") labels["q:kwmatch"] = "Key words";
        const note = open && !/^Please finish/.test(open.note || "") ? open.note : `Please finish ${andList(parts.map((p) => PNAME(p, labels)))}.`;
        try { const j = await post({ t: "redo", key: X.key, cls: X.b.cls, name: X.b.name, lesson: X.c.lesson, title: X.c.title, parts, labels, note }); if (!j.ok) throw new Error(j.error || "no");
          X.b.redo = j.redo; X.c._pflash = part; if (X.redraw) X.redraw(); } catch (er) { bt.disabled = false; bt.textContent = "Couldn't send. Try again"; } });
    });
  }
  async function decorate(doc, X) { // X: { c, v, staff, print, flash, focusK, fit, onAct }
    legacyKeys(doc); const parts = doc.querySelectorAll("h3").length;
    const st = doc.createElement("style"); st.textContent = `.qt-bar{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 2px}.qt-bar button{font:600 13px Arial,sans-serif;padding:6px 11px;border-radius:7px;border:1.5px solid #0F3D45;background:#fff;color:#0F3D45;cursor:pointer}.qt-bar button.main{background:#0F3D45;color:#fff}.qt-bar button:hover:not(:disabled){background:#E7F0F1}.qt-bar button.main:hover{background:#0F4C5C}.qt-bar button:disabled{cursor:default;border-color:#9FB3B7;color:#3E5A60;background:#EEF2F3}
.qt-fb{margin:8px 0 2px;padding:6px 10px;border-left:4px solid #1E8E3E;background:#F3FAF5;color:#1E5E2E}.qt-done{display:inline-block;margin:6px 6px 0 0;font:600 12px Arial,sans-serif;border-radius:999px;padding:3px 10px;background:#EEF2F3;color:#3E5A60}
.qt-flash{margin:10px 0 0;padding:9px 12px;border-radius:8px;background:#1E6B45;color:#fff;font:600 14px Arial,sans-serif}.qt-later{margin:12px 0 0;padding:10px 12px;border:1.5px dashed #9FB3B7;border-radius:8px;background:#FAFCFC}.qt-later h4{margin:0 0 6px;font-size:11.5pt}
details.qt-part{border:1px solid #DCE5E6;border-radius:10px;margin:0 0 10px;padding:0 12px;background:#fff}details.qt-part>summary{cursor:pointer;list-style:none;font-weight:bold;font-size:13pt;padding:10px 0;display:flex;align-items:center;gap:8px}
details.qt-part>summary::-webkit-details-marker{display:none}details.qt-part>summary::before{content:"▸";color:#0F3D45}details.qt-part[open]>summary::before{content:"▾"}details.qt-part[open]>summary{border-bottom:1px solid #E6EEEF;margin-bottom:8px}
.qt-meta{margin-left:auto;font:500 12.5px Arial,sans-serif;color:#3E5A60}.qt-meta.no{color:#A3261C;font-weight:600}.qt-ask{font:600 12.5px Arial,sans-serif;padding:6px 11px;border-radius:7px;border:1.5px solid #0F3D45;background:#fff;color:#0F3D45;cursor:pointer}.qt-ask:hover:not(:disabled){background:#E7F0F1}.qt-ask:disabled{cursor:default;color:#1E6B45;border-color:#9FC5B0}.qt-fold{display:flex;gap:8px;margin:0 0 10px}.qt-fold button{font:600 13px Arial,sans-serif;padding:5px 11px;border-radius:7px;border:1.5px solid #0F3D45;background:#fff;color:#0F3D45;cursor:pointer}
@media print{details.qt-part{border:0;padding:0}details.qt-part>summary::before{content:none}.qt-bar,.qt-fold,.qt-flash,.qt-ask{display:none}}`; doc.head.appendChild(st);
    addMissing(doc); fold(doc, X.print); partTools(doc, X);
    if (!X.print && parts > 1) { const bar = doc.createElement("div"); bar.className = "qt-fold"; bar.innerHTML = `<button type="button" data-f="1">Open every part</button><button type="button" data-f="0">Close every part</button>`;
      const first = doc.querySelector("details.qt-part"); if (first) first.parentNode.insertBefore(bar, first);
      bar.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => { doc.querySelectorAll("details.qt-part").forEach((d) => (d.open = b.dataset.f === "1")); if (X.fit) X.fit(); })); }
    if (X.fit) doc.addEventListener("toggle", () => X.fit(), true);
    const rows = X.c.qf || [], here = rows.filter((x) => ["fb", "fix", "redo", "ok"].includes(x.kind) && (!x.ch || x.ch === X.v.id)), fixIds = new Set(here.filter((x) => x.kind === "fix").map((x) => x.id));
    const later = rows.filter((x) => (x.kind === "fixans" || x.kind === "fixmark") && fixIds.has(x.ch)), jobs = [];
    doc.querySelectorAll("[data-k]").forEach((el) => { const k = el.dataset.k, mine = here.filter((x) => x.k === k).sort((a, b) => a.at - b.at), fbs = mine.filter((x) => x.kind === "fb"), img = el.querySelector("img");
      if (fbs.length && img) jobs.push(loadImg(img.getAttribute("src")).then((im) => { if (!im || !im.naturalWidth) return; const w = im.naturalWidth, k2 = w / 800; let hh = im.naturalHeight;
        fbs.forEach((f) => { try { (JSON.parse(f.ink || "{}").s || []).forEach((s2) => { for (let i = 1; i < (s2.p || []).length; i += 2) hh = Math.max(hh, s2.p[i] * k2 + 20); }); } catch (e) { /* words only */ } });
        const cv = document.createElement("canvas"); cv.width = w; cv.height = hh; const x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, w, hh); x.drawImage(im, 0, 0); fbs.forEach((f) => inkDraw(x, f.ink, k2));
        img.dataset.orig = img.getAttribute("src"); img.setAttribute("src", cv.toDataURL("image/png")); img.setAttribute("alt", "Their working, with the teacher's marking in green"); img.style.height = "auto"; })); // drawn here and shown as a picture: the hand-in page runs no scripts
      const words = fbs.map((f) => f.text).filter((t) => t && t.trim());
      if (words.length) { const d = doc.createElement("div"); d.className = "qt-fb"; d.innerHTML = `<b>Teacher:</b> ${words.map(E).join("<br>")}`; el.appendChild(d); }
      mine.filter((x) => x.kind === "fix").forEach((fx) => { const ans = later.filter((y) => y.kind === "fixans" && y.ch === fx.id).sort((a, b) => a.at - b.at), mk = later.filter((y) => y.kind === "fixmark" && y.ch === fx.id).sort((a, b) => a.at - b.at);
        ans.forEach((a, i) => { const nxt = ans[i + 1], m = mk.find((y) => y.at > a.at && (!nxt || y.at < nxt.at)), box = doc.createElement("div"); box.className = "qt-later";
          const pic = a.ink ? inkImg(a.ink, 640) : "";
          box.innerHTML = `<h4>Fixed later${ans.length > 1 ? ` (try ${i + 1})` : ""} · ${E(day(a.at))}</h4>${pic ? `<img src="${pic}" alt="Their working when they fixed it" style="max-width:100%;width:520px;border:1px solid #ccc">` : ""}<p style="margin:6px 0 0"><b>Their answer:</b> ${a.text ? E(a.text) : "<i>no typed answer</i>"}</p>
            <p style="margin:4px 0 0">${m ? (m.status === "right" ? `<b style="color:#1E6B45">✓ Marked right</b>` : `<b style="color:#A3261C">✗ Not yet</b>`) + (m.text ? ` · ${E(m.text)}` : "") : `<span style="color:#3E5A60">Waiting for the teacher to mark it</span>`}</p>`;
          el.appendChild(box); }); });
      const done = mine.filter((x) => ACTED[x.kind]);
      if (done.length && !X.staff) { const d = doc.createElement("div"); d.innerHTML = done.map((x) => `<span class="qt-done">${E(ACTED[x.kind].slice(2))} · ${E(day(x.at))}</span>`).join(""); el.appendChild(d); }
      if (X.flash && X.flash.k === k) { const f = doc.createElement("div"); f.className = "qt-flash"; f.setAttribute("role", "status"); f.textContent = FLASH[X.flash.kind] || "✓ Saved."; el.appendChild(f); }
      if (!X.staff) return;
      const has = (kd) => done.some((x) => x.kind === kd), bar = doc.createElement("div"); bar.className = "qt-bar";
      bar.innerHTML = `<button type="button" class="main" data-a="fb">✎ ${fbs.length ? "More feedback on their working" : "Feedback on their working"}</button>${[["fix", "Send to Fix my mistakes"], ["redo", "Redo it in the lesson"], ["ok", "Fine as it is"]].map(([kd, l]) => has(kd) ? `<button type="button" disabled>${ACTED[kd]}</button>` : `<button type="button" data-a="${kd}">${l}</button>`).join("")}`;
      el.appendChild(bar); const label = (el.querySelector("p b") || {}).textContent || k;
      bar.querySelectorAll("[data-a]").forEach((bt) => bt.addEventListener("click", () => X.onAct(bt.dataset.a, { k, label, q: el.dataset.q || "", a: el.dataset.a || "", img: img && (img.dataset.orig || img.getAttribute("src")), el, bt })));
    });
    await Promise.all(jobs);
    const go = X.flash ? X.flash.k : X.focusK, tgt = go && doc.querySelector(`[data-k="${String(go).replace(/"/g, "")}"]`);
    if (tgt) { const d = tgt.closest("details"); if (d) d.open = true; if (X.focusK && !X.flash) { tgt.style.outline = "3px solid #F2B33D"; tgt.style.outlineOffset = "4px"; } }
    return tgt;
  }
  function qTools(fr, X) {
    const doc = fr.contentDocument; if (!doc) return; const fit = () => { if (fr._fit) fr._fit(); };
    const flash = X.c._flash; X.c._flash = null; const focusK = !X.focused ? X.q.focusK : null; if (focusK) { X.focused = 1; delete X.q.focusK; }
    decorate(doc, { c: X.c, v: X.v, b: X.b, key: X.q.key, redraw: X.redraw, staff: X.staff, flash, focusK, fit, onAct: (kind, Q) => act(kind, Q, X) }).then((tgt) => { fit();
      if (!tgt) return; setTimeout(() => { fit(); let sc = fr.parentElement; while (sc && sc !== document.body) { const o = getComputedStyle(sc).overflowY; if ((o === "auto" || o === "scroll") && sc.scrollHeight > sc.clientHeight) break; sc = sc.parentElement; }
        if (sc && sc !== document.body) sc.scrollTop += fr.getBoundingClientRect().top + tgt.getBoundingClientRect().top - sc.getBoundingClientRect().top - 90; }, 200); });
  }
  // the question's words, from the lesson itself, when the hand-in didn't keep them
  async function qWords(Q, lesson) { if (Q.q || typeof HOME === "undefined" || !HOME.lessonQ) return; try { const x = await HOME.lessonQ(lesson, Q.k); if (x) { Q.q = x.q || ""; Q.a = Q.a || x.a || ""; } } catch (e) { /* send without it */ } }
  // hand-ins made before the book had question markers: work out each block's question from its title, so the tools work on older work too
  function legacyKeys(doc) {
    if (doc.querySelector("[data-k]")) return; const TI = ["green", "yellow", "red"];
    doc.querySelectorAll("div > p > b:first-child").forEach((b) => { const p = b.parentElement, el = p.parentElement; if (!el || el.dataset.k || el === doc.body) return;
      const t = (b.textContent || "").trim(); let k = "", m;
      if ((m = t.match(/^(tp-(?:bronze|silver|gold)-\d+(?:~c\d+)?|a\d+-(?:green|yellow|red)-\d+(?:~\d+)?)$/))) k = m[1]; // listed as loose working: the title is the key
      else if ((m = t.match(/^Practice · (Bronze|Silver|Gold) Q(\d+)(?: · similar question (\d+))?/))) k = `tp-${m[1].toLowerCase()}-${+m[2] - 1}${m[3] ? `~c${m[3]}` : ""}`;
      else if ((m = t.match(/^L\.O\.(\d+) · Activity Q(\d+) \((green|yellow|red)\)(?: · similar question (\d+))?/))) { const q = +m[2] - 1 - 3 * TI.indexOf(m[3]); k = `a${+m[1] - 1}-${m[3]}-${q >= 0 && q < 3 ? q : (+m[2] - 1) % 3}${m[4] ? `~${+m[4] - 1}` : ""}`; }
      else if ((m = t.match(/^Exit ticket A · Q(\d+)/))) k = `exA${+m[1] - 1}`;
      if (!k || !el.querySelector("img")) return; // the tools need their working
      el.dataset.k = k; const qp = p.nextElementSibling; if (qp && qp.tagName === "P" && !/Working in the notepad/.test(qp.textContent)) el.dataset.q = qp.textContent.trim().slice(0, 600); });
  }
  async function act(kind, Q, X) {
    const send = async (extra) => { if (kind === "fix") await qWords(Q, X.c.lesson); const j = await post(Object.assign({ t: "qact", key: X.q.key, cls: X.b.cls, name: X.b.name, lesson: X.c.lesson, title: X.c.title, ch: X.v.id, k: Q.k, label: Q.label, q: Q.q, a: Q.a, kind }, extra || {})); if (!j.ok) throw new Error(j.error || "no"); X.c.qf = j.qf || X.c.qf; X.c._flash = { k: Q.k, kind }; return j; };
    if (kind !== "fb") { const was = Q.bt.textContent; Q.bt.disabled = true; Q.bt.textContent = "Sending…"; try { await send(); X.redraw(); } catch (e) { Q.bt.disabled = false; Q.bt.textContent = e.message === "old-script" || e.message === "no" ? "Couldn't save: is the new Code.gs deployed?" : "Couldn't save. Try again"; setTimeout(() => { Q.bt.textContent = was; }, 5000); } return; }
    // feedback: write on their notepad page in green, and type a comment
    const ov = document.createElement("div"); ov.className = "qt-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Feedback on their working");
    ov.innerHTML = `<div class="qt-win"><div class="qt-head"><b>Feedback · ${E(Q.label)}</b><span class="sp"></span><button type="button" data-x>Cancel</button></div>${Q.q ? `<p class="qt-q">${E(Q.q)}</p>` : ""}
      <div data-pad></div><label class="qt-l" for="qt-t">Comment</label><textarea id="qt-t" rows="3" placeholder="What did they do well? What should they do next?"></textarea>
      <div class="qt-foot"><span class="qt-n" data-n></span><span class="sp"></span><button type="button" class="go" data-save>Send feedback</button></div></div>`;
    document.body.appendChild(ov); const host = ov.querySelector("[data-pad]"), note = ov.querySelector("[data-n]"); let pad = null;
    if (typeof PAD !== "undefined" && PAD.mount) pad = PAD.mount(host, { img: Q.img || null, pens: [["#1E8E3E", "Green"], ["#0B6B2B", "Dark green"], ["#C62828", "Red"]] }); else host.remove();
    ov.querySelector("[data-x]").onclick = () => { if (pad && pad.destroy) pad.destroy(); ov.remove(); };
    ov.querySelector("[data-save]").onclick = async (e) => { const t = ov.querySelector("textarea").value.trim(), ink = pad && !pad.empty() ? pad.get() : "";
      if (!t && !ink) { note.textContent = "Write on their working or type a comment first."; return; }
      e.target.disabled = true; note.textContent = "Sending…";
      try { await send({ text: t, ink }); if (pad && pad.destroy) pad.destroy(); ov.remove(); X.redraw(); } catch (er) { e.target.disabled = false; note.textContent = er.message === "old-script" || er.message === "no" ? "Couldn't save. Is the new Code.gs deployed?" : "Couldn't save. Try again."; } };
  }
  // the redo request a hand-in answered (handed in while it was open, so it was marked done then)
  const redoFor = (b, lesson, v, i) => i === 0 ? null : (b.redo || []).filter((r) => r.lesson === lesson && r.status === "done" && Math.abs(r.done - v.at) < 15 * 60000)[0] || null;
  // ---- redo: the teacher asks the student to do the lesson again, some parts of it, or single questions; the student sees it on their home page ----
  const PARTNAME = (p, lab) => /^q:/.test(p) ? ((lab && lab[p]) || p.slice(2)) : p === "all" ? "the whole lesson" : p === "donow" ? "Do Now" : p === "practice" ? "Practice" : p === "exit" ? "Exit ticket" : p === "ext" ? "Extension" : /^p\d+$/.test(p) ? `L.O.${p.slice(1)}` : p;
  const partsText = (ps, lab) => (ps || ["all"]).map((p) => PARTNAME(p, lab)).join(", ");
  function redoPanel(box, b, c, q) {
    const mine = (b.redo || []).filter((r) => r.lesson === c.lesson).sort((x, y) => y.at - x.at), open = mine.find((r) => r.status === "open"), last = mine.find((r) => r.status === "done");
    const nLo = c.stats && Array.isArray(c.stats.los) && c.stats.los.length ? c.stats.los.length : 2;
    const parts = [["donow", "Do Now"], ...Array.from({ length: nLo }, (_, i) => [`p${i + 1}`, `L.O.${i + 1}`]), ["practice", "Practice"], ["exit", "Exit ticket"]];
    const latest = (c.versions && c.versions.length ? c.versions[c.versions.length - 1].stats : c.stats) || {}, qs = Array.isArray(latest.qs) ? latest.qs : [];
    const MARK = (r) => r === 1 ? `<span class="mk ok">✓</span>` : r === 2 ? `<span class="mk ok2">✓ after another go</span>` : r === 3 ? `<span class="mk no">✗</span>` : `<span class="mk nt">not tried</span>`;
    const groups = []; qs.forEach((x) => { let g = groups.find((y) => y.s === x.s); if (!g) groups.push((g = { s: x.s, qs: [] })); g.qs.push(x); });
    const state = open ? `<div class="bk-rs open">↻ <b>Redo asked ${E(day(open.at))}:</b> ${E(partsText(open.parts, open.labels))}.${open.note ? ` “${E(open.note)}”` : ""} <i>Waiting for ${q.key ? "them" : "you"} to hand it in again.</i></div>`
      : last ? `<div class="bk-rs done">✓ Redone: handed in again ${E(day(last.done))} (${E(partsText(last.parts, last.labels))}).</div>` : "";
    if (!q.key || !b.canSet) { box.innerHTML = state; return; }
    box.innerHTML = `${state}<div class="bk-rbtns"><button type="button" class="bk-alt" data-ask>${open ? "Change the redo" : "↻ Ask them to redo this lesson"}</button>${open ? ` <button type="button" class="bk-alt" data-cancel>Cancel the redo</button>` : ""}</div>
      <div class="bk-rform" hidden><b>What should ${E(String(b.name).split(",").reverse().join(" ").trim())} redo?</b>
        <label class="bk-rall"><input type="radio" name="rw" value="all" checked> The whole lesson</label><label class="bk-rall"><input type="radio" name="rw" value="some"> Some parts</label>${qs.length ? `<label class="bk-rall"><input type="radio" name="rw" value="qs"> Some questions</label>` : ""}
        <div class="bk-rparts" data-w="some" hidden>${parts.map(([k, t]) => `<label><input type="checkbox" value="${k}"> ${t}</label>`).join("")}</div>
        ${qs.length ? `<div class="bk-rqs" data-w="qs" hidden><div class="bk-rqh">From their latest hand-in. <button type="button" class="bk-alt" data-wrong>Tick the wrong ones</button> <button type="button" class="bk-alt" data-untried>Tick the not tried</button> <button type="button" class="bk-alt" data-none>Clear</button></div>${groups.map((g) => `<div class="bk-rg"><b>${E(g.s)}</b>${g.qs.map((x) => `<label><input type="checkbox" value="q:${E(x.k)}" data-r="${x.r}" data-l="${E(x.s + " · " + x.l)}"> ${E(x.l)} ${MARK(x.r)}</label>`).join("")}</div>`).join("")}</div>` : ""}
        <label for="rn" style="display:block;margin-top:8px;font-weight:600">A note for them (optional)</label><textarea id="rn" rows="2" maxlength="600" placeholder="e.g. Most of the practice wasn't finished. Have another go, showing your working.">${open ? E(open.note) : ""}</textarea>
        <div class="bk-rbtns"><button type="button" class="bk-go" data-send style="margin-top:8px">Send</button> <button type="button" class="bk-alt" data-no style="margin-top:8px">Cancel</button> <span data-m></span></div></div>`;
    const form = box.querySelector(".bk-rform"), m = box.querySelector("[data-m]"), mode = () => form.querySelector('input[name="rw"]:checked').value;
    const showW = () => form.querySelectorAll("[data-w]").forEach((w) => (w.hidden = w.dataset.w !== mode()));
    form.querySelectorAll('input[name="rw"]').forEach((r) => (r.onchange = showW));
    const qb = () => [...form.querySelectorAll(".bk-rqs input")];
    const wr = form.querySelector("[data-wrong]"); if (wr) wr.onclick = () => qb().forEach((x) => (x.checked = x.checked || x.dataset.r === "3"));
    const un = form.querySelector("[data-untried]"); if (un) un.onclick = () => qb().forEach((x) => (x.checked = x.checked || x.dataset.r === "0"));
    const nn = form.querySelector("[data-none]"); if (nn) nn.onclick = () => qb().forEach((x) => (x.checked = false));
    if (open && open.parts[0] !== "all") { const isQ = open.parts.some((p) => /^q:/.test(p)) && qs.length; form.querySelector(`input[value="${isQ ? "qs" : "some"}"]`).checked = true; form.querySelectorAll(".bk-rparts input, .bk-rqs input").forEach((x) => (x.checked = open.parts.includes(x.value))); }
    showW();
    box.querySelector("[data-ask]").onclick = () => { form.hidden = false; box.querySelector("[data-ask]").hidden = true; };
    form.querySelector("[data-no]").onclick = () => redoPanel(box, b, c, q);
    form.querySelector("[data-send]").onclick = async () => {
      const md = mode(), ticked = md === "all" ? [] : [...form.querySelectorAll(md === "qs" ? ".bk-rqs input" : ".bk-rparts input")].filter((x) => x.checked), ps = md === "all" ? ["all"] : ticked.map((x) => x.value);
      const labels = {}; ticked.forEach((x) => { if (x.dataset.l) labels[x.value] = x.dataset.l; });
      if (!ps.length) { m.className = "bk-err"; m.textContent = md === "qs" ? "Tick at least one question." : "Tick at least one part."; return; }
      m.className = ""; m.textContent = "Sending…";
      try { const j = await post({ t: "redo", key: tkey(), cls: b.cls, name: b.name, lesson: c.lesson, title: c.title, parts: ps, labels, note: form.querySelector("textarea").value.trim() }); if (!j.ok) throw new Error(j.error);
        b.redo = j.redo; redoPanel(box, b, c, q); }
      catch (e) { m.className = "bk-err"; m.textContent = e.message === "unknown" ? "Update the live class script first." : e.message === "key" ? "Only the class's teacher can do this." : "Couldn't send it. Try again."; } };
    const cn = box.querySelector("[data-cancel]"); if (cn) cn.onclick = async () => { cn.disabled = true;
      try { const j = await post({ t: "redocancel", key: tkey(), id: open.id }); if (!j.ok) throw new Error(); b.redo = j.redo; redoPanel(box, b, c, q); } catch (e) { cn.disabled = false; cn.textContent = "Couldn't cancel. Try again"; } };
  }
  function printDoc(inner, title, w0) {
    if (!w0 && typeof printCopy === "function" && printCopy(inner, title, "")) return;
    const w = w0 || window.open("", "_blank"); if (!w) return alertBox("Printing is blocked here. Open the page in its own tab and try again.");
    w.document.open(); w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${E(title)}</title></head><body>${inner}<script>setTimeout(function(){print()},400)<\/script></body></html>`); w.document.close();
  }
  return { shelf, mine, book, home, forgot, api: { get, post, overlay, key: tkey } };
})();
// ---- one sign-in for the whole SucceedEd site ----
// Each Google Sites embed has storage of its own, so the sign-in is kept by a small page from the live class script.
// The home page and every lesson open it out of sight: it says who is signed in on this device today, or stores a new sign-in.
const SIGNIN = (() => {
  const url = () => (typeof LIVE !== "undefined" && LIVE.url) || window.BOOKS_URL || "";
  const wait = {}; let n = 0;
  addEventListener("message", (e) => { const d = e.data; if (!d || !d.jwSignin || !wait[d.rid]) return; const w = wait[d.rid]; delete wait[d.rid]; clearTimeout(w.t); w.f.remove(); w.done(d); });
  // if the sign-in page doesn't answer (some school setups block it), stop asking for the rest of the day rather than keep everyone waiting
  const off = () => { try { return +(localStorage.getItem("jw-signin-off") || 0) > Date.now(); } catch (e) { return false; } };
  const giveUp = () => { try { localStorage.setItem("jw-signin-off", String(Date.now() + 6 * 3600000)); } catch (e) { /* storage not available */ } };
  function ask(op, extra) {
    return new Promise((done) => {
      if (!url() || !document.body || (op === "read" && off())) return done(null);
      const rid = "r" + Date.now().toString(36) + n++, f = document.createElement("iframe");
      f.setAttribute("aria-hidden", "true"); f.tabIndex = -1; f.title = "Sign-in"; f.style.cssText = "position:absolute;left:-9999px;top:0;width:1px;height:1px;border:0;opacity:0";
      f.src = url() + "?" + new URLSearchParams(Object.assign({ t: "auth", op, rid }, extra || {}));
      wait[rid] = { f, done, t: setTimeout(() => { delete wait[rid]; f.remove(); if (op === "read") giveUp(); done(null); }, 4000) };
      document.body.appendChild(f);
    });
  }
  const endOfDay = () => { const d = new Date(); d.setHours(23, 59, 0, 0); return d.getTime(); }; // signed in until midnight, or until they sign out
  const same = (a, b) => !!a && !!b && String(a.cls || "").toUpperCase() === String(b.cls || "").toUpperCase() && String(a.name || "").trim().toLowerCase() === String(b.name || "").trim().toLowerCase();
  return { read: () => ask("read"), set: (s) => ask("set", { cls: s.cls, name: s.name, code: s.code, until: endOfDay() }), out: () => ask("out"), same,
    staff: (u, k) => ask("staff", { user: u, key: k, until: endOfDay() }), staffOut: () => ask("staffout") }; // staff stay signed in across the site until the end of the day
})();
// ===BOOKS_END===
