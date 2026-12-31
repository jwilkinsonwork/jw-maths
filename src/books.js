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
.bk-pick { flex: none; display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px 14px; padding: 10px 20px 12px; background: #fff; border-bottom: 1px solid #DCE3E5; position: relative; z-index: 5; color: #0B1F24; }
.bk-pick .f { display: flex; flex-direction: column; gap: 3px; position: relative; } .bk-pick label, .bk-pick .lb { font-size: 12px; font-weight: 600; color: #4F6267; }
.bk-pick .dd { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 42px; padding: 0 12px; background: #fff; border: 1.5px solid #9FB3B7; border-radius: 8px; font-family: inherit; font-weight: 500; font-size: 15px; color: #0B1F24; cursor: pointer; text-align: left; }
.bk-pick .dd[aria-expanded="true"] { border-color: #0F3D45; border-width: 2px; } .bk-pick .dd small { color: #4F6267; font-weight: 400; }
.bk-pick .nb { min-height: 42px; padding: 0 14px; background: #fff; border: 1.5px solid #0F3D45; border-radius: 8px; color: #0F3D45; font-family: inherit; font-weight: 600; font-size: 14px; cursor: pointer; } .bk-pick .nb:disabled { opacity: .45; cursor: default; }
.bk-pick .cnt { font-size: 13px; color: #4F6267; align-self: center; } .bk-pick .sp { flex: 1; }
.bk-pick .srch { display: flex; align-items: center; gap: 8px; min-height: 42px; padding: 0 12px; background: #F4F7F8; border: 1.5px solid #9FB3B7; border-radius: 8px; width: min(340px, 80vw); box-sizing: border-box; }
.bk-pick .srch input { flex: 1; min-width: 0; border: 0; background: transparent; font: inherit; font-size: 15px; color: #0B1F24; outline: none; }
.bk-pick .srch:focus-within { border-color: #0F3D45; background: #fff; }
.bk-pop { position: absolute; top: calc(100% + 6px); left: 0; min-width: 300px; max-width: min(420px, 92vw); max-height: 60vh; overflow: auto; background: #fff; border: 1px solid #C9D3D6; border-radius: 10px; box-shadow: 0 8px 24px rgba(11,31,36,.16); padding: 6px; z-index: 20; display: flex; flex-direction: column; gap: 2px; }
.bk-pop.r { left: auto; right: 0; } .bk-pop .g { padding: 9px 10px 3px; font-size: 12px; font-weight: 600; color: #4F6267; } .bk-pop .ft { margin-top: 4px; padding: 8px 10px 4px; border-top: 1px solid #E6EDEE; font-size: 12.5px; color: #4F6267; }
.bk-pop [role=option] { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 6px 10px; border-radius: 6px; cursor: pointer; } .bk-pop [role=option]:hover, .bk-pop [role=option]:focus { background: #F0F5F6; outline: none; }
.bk-pop [role=option][aria-selected="true"] { background: #E8F1F2; font-weight: 600; } .bk-pop .o { flex: 1; min-width: 0; display: flex; flex-direction: column; } .bk-pop .o span { font-size: 15px; } .bk-pop .o small { font-size: 12.5px; color: #4F6267; font-weight: 400; } .bk-pop mark { background: #FDF3DC; color: inherit; font-weight: 700; }
.bk-chip { font-size: 12px; font-weight: 600; padding: 3px 9px; border-radius: 999px; white-space: nowrap; } .bk-chip.need { background: #FCEBE8; color: #9E2F24; } .bk-chip.fix { background: #FDF3DC; color: #7A5000; } .bk-chip.ok { background: #E6F4EC; color: #1F6B45; } .bk-chip.none { background: #EEF2F3; color: #4F6267; }
.bk-pop .seg { display: flex; gap: 6px; padding: 4px 6px 6px; } .bk-pop .seg button { font-family: inherit; font-weight: 600; font-size: 12.5px; padding: 5px 10px; border-radius: 999px; border: 1.5px solid #9FB3B7; background: #fff; color: #0F3D45; cursor: pointer; } .bk-pop .seg button[aria-pressed="true"] { background: #0F3D45; border-color: #0F3D45; color: #fff; }
.bk-role { font-size: 12px; padding: 3px 10px; border-radius: 999px; background: #1E5560; color: #fff; white-space: nowrap; }
.bk-top b { font-size: 17px; font-weight: 600; white-space: nowrap; } .bk-top .sub { font-size: 14px; color: #BFD3D6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bk-top input, .bk-top select { font: 500 14px inherit; font-family: inherit; height: 34px; border-radius: 8px; border: 1px solid rgba(255,255,255,.3); background: rgba(255,255,255,.1); color: #fff; padding: 0 10px; }
.bk-top input::placeholder { color: #BFD3D6; } .bk-top select option { color: #0B1F24; }
.bk-top button, .bk-btn { font: 600 13px inherit; font-family: inherit; height: 34px; padding: 0 14px; border-radius: 8px; border: 1px solid rgba(255,255,255,.3); background: transparent; color: #fff; cursor: pointer; white-space: nowrap; }
.bk-top button.gold { background: #F2B33D; color: #0B1F24; border-color: #F2B33D; }
.bk-top button.bk-fin { background: #1E6B45; color: #fff; border-color: #1E6B45; } .bk-top button.bk-fin:disabled { opacity: .7; }
.bk-toast { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); z-index: 2147483000; background: #1E6B45; color: #fff; font: 600 15px "IBM Plex Sans", Arial, sans-serif; padding: 12px 18px; border-radius: 10px; box-shadow: 0 6px 24px rgba(0,0,0,.25); max-width: 90vw; }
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
.bk-top b { font-size: 17px; font-weight: 600; white-space: nowrap; } .bk-top .sub { font-size: 14px; color: #BFD3D6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bk-top input, .bk-top select { font: 500 14px inherit; font-family: inherit; height: 34px; border-radius: 8px; border: 1px solid rgba(255,255,255,.3); background: rgba(255,255,255,.1); color: #fff; padding: 0 10px; }
.bk-top input::placeholder { color: #BFD3D6; } .bk-top select option { color: #0B1F24; }
.bk-top button, .bk-btn { font: 600 13px inherit; font-family: inherit; height: 34px; padding: 0 14px; border-radius: 8px; border: 1px solid rgba(255,255,255,.3); background: transparent; color: #fff; cursor: pointer; white-space: nowrap; }
.bk-top button.gold { background: #F2B33D; color: #0B1F24; border-color: #F2B33D; }
.bk-top button.bk-fin { background: #1E6B45; color: #fff; border-color: #1E6B45; } .bk-top button.bk-fin:disabled { opacity: .7; }
.bk-toast { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); z-index: 2147483000; background: #1E6B45; color: #fff; font: 600 15px "IBM Plex Sans", Arial, sans-serif; padding: 12px 18px; border-radius: 10px; box-shadow: 0 6px 24px rgba(0,0,0,.25); max-width: 90vw; }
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
.bk-sum { border: 1px solid #DCE3E5; border-radius: 12px; padding: 14px 16px; margin: 0 0 16px; background: #FBFCFC; }
.bk-sum .top { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px 16px; justify-content: space-between; margin: 0 0 10px; } .bk-sum .top p { margin: 0; color: #3E5A60; font-size: 14px; }
.bk-spark { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #4F6267; text-align: right; line-height: 1.3; }
.bk-tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; }
.bk-tile { background: #fff; border: 1px solid #E1E8EA; border-radius: 10px; padding: 9px 12px; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.bk-tile .l { font-size: 12.5px; color: #4F6267; } .bk-tile .v { font: 600 20px Lexend, "IBM Plex Sans", sans-serif; color: #0B1F24; } .bk-tile .v.low { color: #B0362A; } .bk-tile .s { font-size: 12.5px; color: #4F6267; line-height: 1.35; }
.bk-out { margin: 12px 0 0; } .bk-out h3 { margin: 0 0 4px; font-size: 15px; color: #0F3D45; } .bk-out ul { margin: 0; padding-left: 20px; line-height: 1.5; font-size: 14px; } .bk-out .acts { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 0; }
.bk-out .acts button { font-family: inherit; font-weight: 600; font-size: 14px; min-height: 38px; padding: 0 14px; border-radius: 8px; border: 1.5px solid #0F3D45; background: #fff; color: #0F3D45; cursor: pointer; } .bk-out .acts button.go { background: #0F3D45; color: #fff; } .bk-out .acts button:disabled { opacity: .75; cursor: default; }
.bk-toc button span b { font-weight: 700; color: #0F3D45; } .bk-toc button span b.low { color: #B0362A; }

/* the on-screen book, as agreed on the design canvas (On-screen book: lesson overview) */
.bk-book.bk2 { grid-template-columns: minmax(240px, 300px) minmax(0, 1fr); gap: 24px; max-width: none; margin: 0; }
.bk2 .bk-toc { padding: 14px; gap: 4px; border-color: #DCE3E5; }
.bk2 .bk-toc button { display: flex; justify-content: space-between; gap: 10px; padding: 10px 12px; color: #0B1F24; font-size: 14px; font-weight: 500; }
.bk2 .bk-toc button.ww { display: flex; flex-direction: column; justify-content: flex-start; gap: 0; padding: 8px 12px; font-size: 15px; font-weight: 400; }
.bk2 .bk-toc button span { color: #4F6267; } .bk2 .bk-toc .ls .t { display: flex; flex-direction: column; min-width: 0; font-size: 14px; color: #0B1F24; } .bk2 .bk-toc .ls .t span { font-size: 12px; color: #4F6267; font-weight: 400; }
.bk2 .bk-toc .ls > b { font-size: 13px; font-weight: 600; color: #0F3D45; white-space: nowrap; } .bk2 .bk-toc .ls > b.low { color: #B0362A; }
.bk2 .bk-toc button.on { background: #E9F0F1; box-shadow: inset 3px 0 0 #F2B33D; font-weight: 600; } .bk2 .bk-toc button.on .t { font-weight: 600; }
.bk2 .bk-toc .lh { display: flex; justify-content: space-between; padding: 12px 12px 4px; font-size: 12px; color: #4F6267; }
.bk2 .bk-page.bare { background: transparent; border: 0; box-shadow: none; padding: 0; min-height: 0; }
.bk2 .bk-sum { display: flex; flex-direction: column; gap: 16px; padding: 22px 24px; margin: 0 0 18px; background: #fff; border: 1px solid #DCE3E5; border-radius: 12px; }
.bk2 .bk-sum .top { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 12px; margin: 0; }
.bk2 .bk-sum .ttl { display: flex; flex-direction: column; gap: 4px; } .bk2 .bk-sum h1 { margin: 0; font: 600 28px Lexend, "IBM Plex Sans", sans-serif; letter-spacing: -0.3px; color: #0B1F24; } .bk2 .bk-sum .ttl > span { font-size: 14px; color: #4F6267; }
.bk2 .bk-sum h1::after { content: none; display: none; }
.bk2 .bk-sum .old { margin: 0; color: #4F6267; } .bk2 .bk-sum .old:empty { display: none; }
.bk2 .bk-spark { gap: 10px; font-size: 12.5px; line-height: 1.35; }
.bk2 .bk-tiles { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
.bk2 .bk-tile { background: #F6F9F9; border: 0; border-radius: 8px; padding: 12px 14px; gap: 3px; } .bk2 .bk-tile .s { color: #33464B; }
.bk2 .bk-out { margin: 0; padding-top: 4px; display: flex; flex-direction: column; gap: 8px; } .bk2 .bk-out h2 { margin: 0; font: 600 16px Lexend, "IBM Plex Sans", sans-serif; color: #0F3D45; }
.bk2 .bk-out ul { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 6px; font-size: 14.5px; line-height: 1.5; }
.bk2 .bk-out .acts { display: flex; flex-wrap: wrap; gap: 10px; padding-top: 6px; margin: 0; align-items: center; }
.bk2 .bk-out .acts > button, .bk2 .bk-out .acts .bk-rbtns button { min-height: 44px; height: auto; padding: 0 16px; border-radius: 8px; border: 1.5px solid #0F3D45; background: #fff; color: #0F3D45; font: 600 14.5px inherit; font-family: inherit; cursor: pointer; }
.bk2 .bk-out .acts > button.go { border: 0; background: #0F3D45; color: #fff; } .bk2 .bk-out .acts button:disabled { cursor: default; opacity: .75; }
.bk2 .acts .bk-redo, .bk2 .acts .bk-rbtns { display: contents; } .bk2 .acts .bk-rs, .bk2 .acts .bk-rform { flex-basis: 100%; }
.bk2 .bk-redo { background: transparent; border: 0; padding: 0; margin: 0; } .bk2 .bk-rs { font-size: 14px; }
.bk2 [data-vers].one .bk-ver { border: 0; border-radius: 0; overflow: visible; }
.bk2 .bk-vb iframe, .bk2 .bk-page iframe { background: transparent; }
@media (max-width: 800px) { .bk-book.bk2 { grid-template-columns: 1fr; } }
@media (max-width: 800px) { .bk-book { grid-template-columns: 1fr; } .bk-toc { position: static; } .bk-page { padding: 18px; } }
`; document.head.appendChild(st); })();

  let FIN = null; // set by the staff area: which practice questions are still on To mark for a student's lesson, and what to do once they're finished
  const toast = (t) => { document.querySelectorAll(".bk-toast").forEach((x) => x.remove()); const d = document.createElement("div"); d.className = "bk-toast"; d.setAttribute("role", "status"); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 5000); };
  function overlay(title, sub, tools, onX) { // onX: also run when it's closed with ← Back or Escape (so the page underneath catches up)
    document.querySelectorAll(".bk-ov").forEach((x) => x.remove());
    const ov = document.createElement("div"); ov.className = "bk-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", title);
    ov.innerHTML = `<div class="bk-top"><b>📚 ${E(title)}</b><span class="sub" data-sub>${E(sub || "")}</span><span style="flex:1"></span><span data-tools style="display:flex;gap:8px;align-items:center">${tools || ""}</span><button type="button" data-x aria-label="Back">← Back</button></div><div class="bk-body" data-b></div>`;
    document.body.appendChild(ov);
    const close = () => { ov.remove(); removeEventListener("keydown", keys, true); if (onX) onX(); };
    const keys = (e) => { if (e.key === "Escape" && !e.target.closest("textarea, input") && !document.querySelector(".bk-pop")) { e.stopPropagation(); close(); } }; // an open class or student list closes first
    addEventListener("keydown", keys, true); ov.querySelector("[data-x]").onclick = close;
    return { ov, body: ov.querySelector("[data-b]"), tools: ov.querySelector("[data-tools]"), sub: ov.querySelector("[data-sub]"), close };
  }
  const busy = (b, t) => (b.innerHTML = `<div class="bk-msg">${E(t || "Loading…")}</div>`);

  // ---- the teacher's bookshelf ----
  // the staff area's Books tab opens Class lists and Book codes from here; their "← Books" goes back to it
  let BACK = null; const toShelf = () => { if (!BACK) return shelf(); document.querySelectorAll(".bk-ov").forEach((x) => x.remove()); BACK(); };
  async function admin(what, back) { BACK = back || null; const o = overlay(what === "lists" ? "Class lists" : "Book codes", "", `<button type="button" data-back>← Books</button>`); o.tools.querySelector("[data-back]").onclick = toShelf; busy(o.body);
    try { const j = await get({ t: "codes", key: tkey() }); if (!j.ok) throw new Error(j.error || "no"); (what === "lists" ? lists : codes)(j.rows); } catch (e) { o.body.innerHTML = `<div class="bk-msg">Couldn't load the class lists. Try again in a moment.</div>`; } }
  async function shelf(opt) {
    opt = opt || {}; BACK = null; const ADM = !!opt.admin; // an admin (read-only): no class lists or book codes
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
      o.body.innerHTML = Object.keys(byC).sort().map((k) => `<section class="bk-cls"><h3>${E(k)} <span style="font-weight:500;color:#5B6E73;font-size:14px">${byC[k].length} student${byC[k].length === 1 ? "" : "s"}</span></h3><div class="bk-grid">${byC[k].sort((a, b) => a.name.localeCompare(b.name)).map((p) => `<div class="bk-st">${opt.onStudent ? `<button type="button" class="bk-who" data-who="${E(p.cls)}|${E(p.name)}">${E(p.name)} <span>Profile →</span></button>` : `<b>${E(p.name)}</b>`}${Object.keys(p.units).length ? Object.keys(p.units).sort((a, b) => lnum(a) - lnum(b)).map((u) => `<button type="button" class="bk-unit" data-u="${E(u)}" data-c="${E(p.cls)}" data-n="${E(p.name)}">📘 ${E(unitName(u, ""))}<span class="n">${p.units[u].lessons.size} lesson${p.units[u].lessons.size === 1 ? "" : "s"} · ${day(p.units[u].last)}</span></button>`).join("") : `<span class="none">Nothing handed in yet</span>`}</div>`).join("")}</div></section>`).join("");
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
    o.tools.querySelector("[data-back]").onclick = toShelf; if (BACK) o.tools.querySelector("[data-back]").textContent = "← Books";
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

    // after saving class lists: who kept their Student ID (and records) from an earlier class, and any name that could be more than one student
    function sidMsg(j) {
      const L = j.linked || [], C = j.check || [], btn = (x, t) => `<button type="button" class="bk-alt" style="padding:3px 10px;font-size:13px" data-sl="${E(JSON.stringify(x))}">${t}</button>`;
      return (L.length ? `<details style="margin:6px 0"><summary>${L.length} student${L.length === 1 ? "" : "s"} kept their records from an earlier class</summary><ul style="margin:6px 0 0 18px">${L.map((x) => `<li>${E(x.name)} (${E(x.cls)}) ← ${E(x.from)} ${btn({ cls: x.cls, name: x.name, fresh: 1 }, "Not the same student")}</li>`).join("")}</ul></details>` : "")
        + (C.length ? `<div class="bk-err" style="background:#FFF7E0;border-color:#E9C46A;color:#5C4400"><b>Which student is this?</b> These names were in more than one class last time. Pick the one they were, so their records come with them.<ul style="margin:6px 0 0 18px">${C.map((x) => `<li>${E(x.name)} (${E(x.cls)}): ${x.options.map((o) => btn({ cls: x.cls, name: x.name, fromCls: o }, `The one in ${E(o)}`)).join(" ")} ${btn({ cls: x.cls, name: x.name, fresh: 1 }, "Neither")}</li>`).join("")}</ul></div>` : "");
    }    o.body.querySelector("[data-save]").onclick = async () => {
      const classes = {}; blocks.querySelectorAll(".bk-cl").forEach((b) => { const c = b.querySelector("[data-cn]").value.trim().toUpperCase(); if (!c) return; classes[c] = (classes[c] || []).concat(b.querySelector("[data-cs]").value.split(/\n/).map((x) => x.trim()).filter(Boolean)); });
      const m = o.body.querySelector("[data-m]"); m.innerHTML = `<p>Saving…</p>`;
      try { const j = await post({ t: "classes", key: tkey(), classes }); if (!j.ok) throw new Error(j.error === "taken" ? "taken:" + (j.classes || []).join(", ") : j.error);
        try { const d = JSON.parse(localStorage.getItem("jw-class-lists") || "{}"); d.list = d.list || {}; Object.keys(classes).forEach((c) => { const was = d.list[c] || {}; d.list[c] = { names: classes[c], used: (was.used || []).filter((x) => classes[c].includes(x)) }; }); localStorage.setItem("jw-class-lists", JSON.stringify(d)); } catch (e) { /* the name picker keeps its own lists */ }
        roster.splice(0, roster.length, ...j.rows); lists(roster); // show the lists as saved (surname first, in order)
        const m2 = document.querySelector(".bk-ov [data-m]") || m; m2.innerHTML = `<p style="color:#1F8A5B;font-weight:600">✓ Saved: ${j.rows.length} students in ${Object.keys(classes).length} class${Object.keys(classes).length === 1 ? "" : "es"}. Each new student has a book code (Book codes, top right).</p>${sidMsg(j)}`;
        m2.querySelectorAll("[data-sl]").forEach((b) => (b.onclick = async () => { const x = JSON.parse(b.dataset.sl); b.disabled = true;
          try { const r = await post(Object.assign({ t: "sidlink", key: tkey() }, x)); const li = b.closest("li"); li.innerHTML = r.ok ? `✓ ${E(x.name)} (${E(x.cls)}): ${x.fresh ? "a different student, with records of their own" : `the same student as ${E(x.fromCls)}'s, with their records`}` : `Couldn't save that. ${r.error === "unknown" ? "Deploy the latest Code.gs first." : "Try again."}`; }
          catch (e) { b.disabled = false; } })); }
      catch (e) { m.innerHTML = `<div class="bk-err">Couldn't save. ${/^taken:/.test(e.message) ? `${E(e.message.slice(6))} already belong${e.message.includes(",") ? "" : "s"} to someone else. Use a different class name, or ask the owner to give it to you (Accounts).` : e.message === "key" ? "Your teacher key wasn't right." : "Check the connection and that the latest script is deployed."}</div>`; }
    };
  }
  function codes(roster) {
    const o = overlay("Book codes", "Each student uses their code to open their own book.", `<button type="button" data-back>← Bookshelf</button><button type="button" class="gold" data-print>🖨 Print slips</button><button type="button" data-emails>✉ Add emails</button>`);
    o.tools.querySelector("[data-back]").onclick = toShelf; if (BACK) o.tools.querySelector("[data-back]").textContent = "← Books";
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


  // ---- the teacher's summary at the top of a lesson: how it went against the class and against their own usual, and what stands out ----
  const SECOF = (part) => part === "donow" ? "Do Now" : /^p\d+$/.test(part) ? "L.O." + part.slice(1) : part === "practice" ? "Practice" : part === "exit" ? "Exit ticket A" : "";
  const qsIn = (st, sec) => ((st && st.qs) || []).filter((x) => x.s === sec || (sec === "Exit ticket A" && /^Exit ticket/.test(x.s || "")));
  const pctOf = (a, b) => (b ? Math.round((100 * a) / b) : null);
  const r1 = (x) => (Math.round(x * 10) / 10).toString();
  function usual(b, lesson) { const v = (b.hist || []).filter((h) => h.lesson !== lesson && h.pct !== null).map((h) => h.pct).sort((x, y) => x - y); if (!v.length) return null; const m = Math.floor(v.length / 2); return v.length % 2 ? v[m] : Math.round((v[m - 1] + v[m]) / 2); }
  function spark(b) { const v = (b.hist || []).filter((h) => h.pct !== null).slice(-5); if (v.length < 2) return ""; const W = 158, H = 40, x = (i) => 4 + (i * (W - 8)) / (v.length - 1), y = (p) => H - 4 - ((H - 8) * p) / 100;
    return `<div class="bk-spark"><span>Right first time,<br>last ${v.length} lessons</span><svg width="${W}" height="${H}" role="img" aria-label="Right first time in the last ${v.length} lessons: ${v.map((h) => h.pct + "%").join(", ")}"><polyline points="${v.map((h, i) => x(i) + "," + y(h.pct)).join(" ")}" fill="none" stroke="#9FB3B7" stroke-width="2"></polyline>${v.map((h, i) => `<circle cx="${x(i)}" cy="${y(h.pct)}" r="${i === v.length - 1 ? 4 : 2.5}" fill="${i === v.length - 1 ? "#B0362A" : "#0F3D45"}"></circle>`).join("")}</svg></div>`; }
  const LABEL = (x) => (x.s && x.l ? `${x.s} ${x.l}` : x.l || x.k);
  function needsYou(c) { const rows = c.qf || [], st = c.stats || {}, acted = new Set(rows.filter((x) => ["fb", "fix", "redo", "ok", "done"].includes(x.kind)).map((x) => x.k));
    const mark = qsIn(st, "Practice").filter((x) => x.r === 3 && !acted.has(x.k)).length, fixes = rows.filter((x) => x.kind === "fixans" && x.status === "waiting").length, open = rows.filter((x) => x.kind === "fix" && x.status === "open").length;
    return { mark, fixes, open, n: mark + fixes }; }
  function standsOut(c, b) { const st = c.stats || {}, cs = c.cs, out = [];
    const mcw = (st.mc || []).filter((m) => !m.ok && m.why); if (mcw.length) { const m = mcw[0]; out.push(`${m.kind === "hinge" ? "Hinge" : "Multiple choice " + m.n} in L.O.${m.lo}: picked ${m.first}. ${m.why}`); }
    const parts = ["L.O.1", "L.O.2", "L.O.3", "L.O.4", "Practice"].map((s) => { const q = qsIn(st, s), tried = q.filter((x) => x.r), f = q.filter((x) => x.r === 1).length, cf = cs && cs.sec && cs.sec[s]; return { s, q, tried: tried.length, f, cf: cf ? cf.f : null, cq: cf ? cf.q : 0, m: (st.qs || []).length ? null : null, cm: cf ? cf.m : null }; }).filter((x) => x.tried >= 2);
    const weak = parts.filter((x) => x.f / x.tried < 0.6).sort((a, b2) => a.f / a.tried - b2.f / b2.tried)[0];
    if (weak) out.push(`The gap is ${weak.s}: ${weak.f} of ${weak.tried} right first time${weak.cf !== null && weak.cq ? ` (${Math.round((100 * weak.f) / weak.tried)}%), against ${Math.round((100 * weak.cf) / weak.cq)}% for the class` : ""}.${weak.q.filter((x) => x.r === 3).length ? ` Not right yet: ${weak.q.filter((x) => x.r === 3).map((x) => x.l).slice(0, 3).join(", ")}.` : ""}`);
    const dn = st.dn || [], dw = dn.filter((d) => d.res > 1); if (dw.length) out.push(`Do Now: ${dw.map((d) => `${d.topic || "a question"}${d.when ? ` (${d.when.toLowerCase()})` : ""}`).join(" and ")} ${dw.length === 1 ? "was" : "were"} not right first time.${dn.length > dw.length ? ` The other ${dn.length - dw.length} ${dn.length - dw.length === 1 ? "was" : "were"} right.` : ""}`);
    const quick = (st.qs || []).filter((x) => x.r && x.g !== null && x.g !== undefined && x.g >= 0 && x.g < 10), qw = quick.filter((x) => x.r !== 1).length; if (quick.length >= 2 && qw >= 2) out.push(`${quick.length} answers came within 10 seconds of the one before, and ${qw} of them were wrong: possibly rushing.`);
    const ex = (st.exit || []).filter((e) => e.res === 3 && e.conf === 3); if (ex.length) out.push(`Exit ticket: certain but wrong on question ${ex.map((e) => e.lo).join(" and ")}. Worth talking through.`);
    return { lines: out.slice(0, 3).map((x) => (/[.!?]$/.test(x.trim()) ? x : x + ".")), weak: weak ? weak.s : null };
  }
  const handedIn = (t) => { const d = new Date(+t); return `${d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} at ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`; };
  // the first practice question still to mark: its label, for the "Mark …" button
  const toMark = (c) => { const rows = c.qf || [], acted = new Set(rows.filter((x) => ["fb", "fix", "redo", "ok", "done"].includes(x.kind)).map((x) => x.k)); return qsIn(c.stats || {}, "Practice").find((x) => x.r === 3 && !acted.has(x.k)) || null; };
  const markLabel = (x) => { const m = String(x.l || "").match(/(Bronze|Silver|Gold)\D*(\d+)/i); return m ? `${m[1].toLowerCase()} question ${m[2]}` : x.l || "the practice"; };
  function summaryHTML(c, b, staff, nv) { const st = c.stats || {}, cs = c.cs, qs = st.qs || [];
    const head = `<div class="top"><div class="ttl"><h1>${E(c.lesson)} ${E(c.title)}</h1><span>${nv > 1 ? `Handed in ${nv} times. Latest ${E(handedIn(c.at))}` : `Handed in ${E(handedIn(c.at))}`}</span></div>${staff ? spark(b) : ""}</div>`;
    const redo = staff || (b.redo || []).some((r) => r.lesson === c.lesson) ? `<div class="bk-redo" data-redo></div>` : "";
    const tile = (l, v, sub, bad) => `<div class="bk-tile"><span class="l">${l}</span><span class="v${bad ? " low" : ""}">${v}</span><span class="s">${sub || ""}</span></div>`;
    if (!qs.length) return `<section class="bk-sum">${head}<p class="old">${staff ? "This hand-in was made before the lesson summary was recorded. Hand-ins from now on show it here." : ""}</p>${redo}</section>`;
    const tried = qs.filter((x) => x.r), f = tried.filter((x) => x.r === 1).length, p = pctOf(f, tried.length), u = staff ? usual(b, c.lesson) : null, low = (cs && cs.rf !== null && p !== null && p < cs.rf - 10) || (u !== null && p !== null && p < u - 10);
    const ex = st.exit || [], exf = ex.filter((e) => e.res === 1).length, sec = ex.map((e) => `L.O.${e.lo} ${e.res === 1 ? "secure" : e.res ? "not yet" : "not done"}`).join(", ");
    if (!staff) return `<section class="bk-sum">${head}<div class="bk-tiles">${tile("Right first time", `${f} of ${tried.length}`, p !== null ? `${p}%` : "")}${ex.length ? tile("Exit ticket", `${exf} of ${ex.length}`, sec) : ""}</div>${redo}</section>`;
    const mins = st.time && st.time.to ? Math.max(1, Math.round((st.time.to - st.time.from) / 60000)) : null;
    const tn = qs.filter((x) => x.n), tq = tn.length ? tn.reduce((a, x) => a + x.n, 0) / tn.length : null;
    const quick = qs.filter((x) => x.r && x.g !== null && x.g !== undefined && x.g >= 0 && x.g < 10), qw = quick.filter((x) => x.r !== 1).length, nd = needsYou(c), so = standsOut(c, b), tm = toMark(c);
    return `<section class="bk-sum">${head}<div class="bk-tiles">
      ${tile("Right first time", `${f} of ${tried.length}`, `${p}%.${cs && cs.rf !== null && cs.rf !== undefined ? ` Class ${Math.round(cs.rf)}%` : ""}${u !== null ? `${cs && cs.rf !== null && cs.rf !== undefined ? "," : ""} their usual ${u}%` : ""}`, low)}
      ${tile("Exit ticket", ex.length ? `${exf} of ${ex.length}` : "–", ex.length ? sec : "Not done", ex.length && exf < ex.length)}
      ${tile("Time in lesson", mins ? `${mins} min` : "–", cs && cs.min ? `Class median ${Math.round(cs.min)} min` : "", mins && cs && cs.min && mins > cs.min * 1.4)}
      ${tile("Tries per question", tq !== null ? r1(tq) : "–", cs && cs.tq ? `Class ${r1(cs.tq)}` : "", tq !== null && cs && cs.tq && tq > cs.tq * 1.3)}
      ${tile("Answered in under 10 s", String(quick.length), quick.length ? `${qw} of them wrong` : "None", qw >= 2)}
      ${tile("Needs you", String(nd.n), [nd.mark ? `${nd.mark} to mark` : "", nd.fixes ? `${nd.fixes} fix${nd.fixes === 1 ? "" : "es"} waiting` : "", nd.open ? `${nd.open} waiting on them` : ""].filter(Boolean).join(", ") || "Nothing waiting")}
    </div><div class="bk-out">${so.lines.length ? `<h2>What stands out</h2><ul>${so.lines.map((l) => `<li>${E(l)}</li>`).join("")}</ul>` : ""}
      <div class="acts">${so.weak && b.canSet ? `<button type="button" class="go" data-weak="${E(so.weak)}">Set a redo of ${E(so.weak)}</button>` : ""}${tm ? `<button type="button" data-markk="${E(tm.k)}">Mark ${E(markLabel(tm))}</button>` : ""}${redo}</div></div></section>`;
  }
  function wireSummary(box, c, b, q, docOf) {
    const mb = box.querySelector("[data-markk]"); if (mb) mb.onclick = () => { const d = docOf && docOf(), el = d && d.querySelector(`[data-k="${mb.dataset.markk.replace(/"/g, "")}"]`); if (!el) return; const pt = el.closest("details"); if (pt) pt.open = true;
      setTimeout(() => { const fr = [...document.querySelectorAll(".bk-ver.open iframe")].find((f) => f.contentDocument === d); if (fr && fr._fit) fr._fit(); let sc = fr && fr.parentElement; while (sc && sc !== document.body) { const o = getComputedStyle(sc).overflowY; if ((o === "auto" || o === "scroll") && sc.scrollHeight > sc.clientHeight) break; sc = sc.parentElement; }
        if (sc && fr) sc.scrollTop += fr.getBoundingClientRect().top + el.getBoundingClientRect().top - sc.getBoundingClientRect().top - 100; el.classList.add("sx-hl"); setTimeout(() => el.classList.remove("sx-hl"), 2500); }, 120); };
    const bt = box.querySelector("[data-weak]"); if (!bt) return; const sec = bt.dataset.weak, part = sec === "Practice" ? "practice" : "p" + sec.replace(/\D/g, "");
    const open = (b.redo || []).find((r) => r.status === "open" && r.lesson === c.lesson && (r.parts || []).some((x) => x === part || x === "all")); if (open) { bt.disabled = true; bt.textContent = `✓ Redo of ${sec} set · ${day(open.at)}`; return; }
    bt.onclick = async () => { bt.disabled = true; bt.textContent = "Sending…";
      try { const j = await post({ t: "redo", key: tkey(), cls: b.cls, name: b.name, lesson: c.lesson, title: c.title, parts: [part], labels: {}, note: `Have another go at ${sec}. What you handed in before stays in your book.` }); if (!j.ok) throw new Error(); b.redo = j.redo; bt.textContent = `✓ Redo of ${sec} set. They'll see it under To redo and at the top of the lesson.`; }
      catch (e) { bt.disabled = false; bt.textContent = "Couldn't send. Try again"; } }; }

  // ---- choosing a class and a student from inside a book: a teacher sees their own classes, the owner and leaders every class ----
  let ROSTER = null, SORT = "az";
  const rosterGet = async () => { if (ROSTER && Date.now() - ROSTER.at < 300000) return ROSTER; const j = await get({ t: "roster", key: tkey() }); if (!j.ok) throw new Error(j.error || "no"); ROSTER = Object.assign(j, { at: Date.now() }); return ROSTER; };
  function picker(o, q, back, lessonNow) {
    const bar = document.createElement("div"); bar.className = "bk-pick"; bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Choose a class and a student");
    bar.innerHTML = `<div class="bk-msg" style="padding:6px 0;margin:0;font-size:13px">Loading your classes…</div>`; o.ov.querySelector(".bk-top").after(bar);
    rosterGet().then((R) => draw(R)).catch(() => bar.remove());
    const chev = `<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="#0F3D45" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const esc = (t) => E(t), mark = (t, k) => { const i = t.toLowerCase().indexOf(k); return i < 0 || !k ? esc(t) : esc(t.slice(0, i)) + `<mark>${esc(t.slice(i, i + k.length))}</mark>` + esc(t.slice(i + k.length)); };
    let close = () => {};
    function popup(anchor, html, right) { close(); const p = document.createElement("div"); p.className = "bk-pop" + (right ? " r" : ""); p.innerHTML = html; anchor.parentElement.appendChild(p);
      const btn = anchor.tagName === "BUTTON" ? anchor : null; if (btn) btn.setAttribute("aria-expanded", "true");
      const outside = (e) => { if (!p.contains(e.target) && e.target !== anchor && !anchor.contains(e.target)) close(); };
      const keys = (e) => { const opts = [...p.querySelectorAll("[role=option]")], i = opts.indexOf(document.activeElement);
        if (e.key === "Escape") { e.stopPropagation(); close(); anchor.focus(); } else if (e.key === "ArrowDown") { e.preventDefault(); (opts[i + 1] || opts[0]) && (opts[i + 1] || opts[0]).focus(); } else if (e.key === "ArrowUp") { e.preventDefault(); (opts[i - 1] || opts[opts.length - 1]) && (opts[i - 1] || opts[opts.length - 1]).focus(); } else if ((e.key === "Enter" || e.key === " ") && i >= 0) { e.preventDefault(); opts[i].click(); } };
      const escK = (e) => { if (e.key === "Escape" && !p.contains(e.target)) { close(); } };
      setTimeout(() => document.addEventListener("click", outside, true), 0); p.addEventListener("keydown", keys, true); document.addEventListener("keydown", escK);
      close = () => { p.remove(); document.removeEventListener("click", outside, true); document.removeEventListener("keydown", escK); if (btn) btn.setAttribute("aria-expanded", "false"); close = () => {}; };
      return p; }
    function draw(R) {
      const C = R.classes || [], me = C.find((c) => c.cls === String(q.cls).toUpperCase()) || C[0]; if (!me) { bar.remove(); return; }
      const roleTxt = R.role === "teacher" ? "Teacher view" : R.role === "leader" ? "Leader view" : "Admin view", top = o.ov.querySelector(".bk-top .sub");
      if (top && !o.ov.querySelector(".bk-role")) top.insertAdjacentHTML("afterend", `<span class="bk-role">${roleTxt}</span>`);
      const lessonOf = () => (lessonNow && lessonNow()) || "";
      const latest = (st) => { const ls = Object.keys(st.h || {}).sort((a, b) => st.h[b] - st.h[a]); return ls[0] || ""; };
      const chip = (st) => { const L = lessonOf(); return st.need ? `<span class="bk-chip need">${st.need} need${st.need === 1 ? "s" : ""} you</span>` : st.wait ? `<span class="bk-chip fix">${st.wait} fix waiting</span>` : L && st.h && st.h[L] ? `<span class="bk-chip ok">Handed in</span>` : L ? `<span class="bk-chip none">Not in</span>` : ""; };
      const subOf = (st) => { const L = lessonOf() || latest(st); if (!L) return "Nothing handed in yet"; if (!(st.h || {})[L]) return `${L} not handed in`; const p = (st.p || {})[L]; return `Latest: ${L}${p !== null && p !== undefined ? `, ${p}% first time` : ""}`; };
      const order = (list) => { const a = list.slice().sort((x, y) => x.name.localeCompare(y.name)); return SORT === "need" ? a.sort((x, y) => (y.need * 10 + y.wait) - (x.need * 10 + x.wait)) : a; };
      const studs = order(me.students), at = studs.findIndex((s) => s.name.toLowerCase() === String(q.name).toLowerCase());
      bar.innerHTML = `<div class="f"><span class="lb" id="bkpc">Class</span><button type="button" class="dd" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="bkpc" data-pc style="min-width:190px"><span>${esc(me.cls)} <small>(${me.students.length} students)</small></span>${chev}</button></div>
        <div class="f"><span class="lb" id="bkps">Student</span><button type="button" class="dd" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="bkps" data-ps style="min-width:230px"><span>${esc(q.name)}</span>${chev}</button></div>
        <button type="button" class="nb" data-prv ${at <= 0 ? "disabled" : ""}>Previous</button><button type="button" class="nb" data-nxt ${at < 0 || at >= studs.length - 1 ? "disabled" : ""}>Next student</button><span class="cnt">${at >= 0 ? `${at + 1} of ${studs.length}` : ""}</span>
        <span class="sp"></span><div class="f"><label for="bkfind">Find a student in ${R.role === "teacher" ? "your classes" : "any class"}</label><div class="srch"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="#4F6267" stroke-width="2"/><path d="M16 16l4.5 4.5" stroke="#4F6267" stroke-width="2" stroke-linecap="round"/></svg><input id="bkfind" type="search" placeholder="Type a name" autocomplete="off" aria-autocomplete="list"></div></div>`;
      const go = (cls, name) => { close(); o.close(); book({ unit: q.unit, cls, name, key: q.key }, back, lessonOf() || undefined); };
      const opt = (main, sub, sel, ch, data) => `<div role="option" tabindex="-1" aria-selected="${sel ? "true" : "false"}" ${data}><div class="o"><span>${main}</span><small>${sub}</small></div>${ch || ""}</div>`;
      bar.querySelector("[data-pc]").onclick = (e) => { const b0 = e.currentTarget; if (b0.getAttribute("aria-expanded") === "true") return close();
        const mine = C.filter((c) => c.mine), others = C.filter((c) => !c.mine), byT = {}; others.forEach((c) => (byT[c.ownerName] = byT[c.ownerName] || []).push(c));
        const row = (c) => opt(esc(c.cls), `${c.students.length} students`, c.cls === me.cls, "", `data-c="${esc(c.cls)}"`);
        const p = popup(b0, (mine.length ? (others.length ? `<div class="g">Your classes</div>` : "") + mine.map(row).join("") : "") + Object.keys(byT).sort().map((t) => `<div class="g">${esc(t)}</div>` + byT[t].map(row).join("")).join("") + `<div class="ft">${R.role === "teacher" ? "Only the classes you teach are listed." : `All ${C.length} class${C.length === 1 ? "" : "es"}${others.length ? ", grouped by teacher" : ""}.`}</div>`);
        p.querySelectorAll("[data-c]").forEach((x) => (x.onclick = () => { const c = C.find((y) => y.cls === x.dataset.c); close(); if (c.cls === me.cls) return; const first = order(c.students)[0]; if (first) go(c.cls, first.name); }));
        const sel = p.querySelector('[aria-selected="true"]') || p.querySelector("[role=option]"); if (sel) sel.focus(); };
      bar.querySelector("[data-ps]").onclick = (e) => { const b0 = e.currentTarget; if (b0.getAttribute("aria-expanded") === "true") return close();
        const list = order(me.students), p = popup(b0, `<div class="seg" role="group" aria-label="Order"><button type="button" data-o="az" aria-pressed="${SORT === "az"}">A to Z</button><button type="button" data-o="need" aria-pressed="${SORT === "need"}">Needs you first</button></div>` + list.map((st) => opt(esc(st.name), esc(subOf(st)), st.name.toLowerCase() === String(q.name).toLowerCase(), chip(st), `data-n="${esc(st.name)}"`)).join("") + `<div class="ft">${list.length} students. Previous and Next follow this order.</div>`);
        p.querySelectorAll("[data-n]").forEach((x) => (x.onclick = () => go(me.cls, x.dataset.n)));
        p.querySelectorAll("[data-o]").forEach((x) => (x.onclick = (ev) => { ev.stopPropagation(); SORT = x.dataset.o; close(); draw(R); bar.querySelector("[data-ps]").click(); }));
        const sel = p.querySelector('[aria-selected="true"]'); if (sel) { sel.focus(); sel.scrollIntoView({ block: "nearest" }); } };
      bar.querySelector("[data-prv]").onclick = () => at > 0 && go(me.cls, studs[at - 1].name);
      bar.querySelector("[data-nxt]").onclick = () => at < studs.length - 1 && go(me.cls, studs[at + 1].name);
      const inp = bar.querySelector("#bkfind");
      const find = () => { const k = inp.value.trim().toLowerCase(); if (!k) return close(); const hits = []; C.forEach((c) => c.students.forEach((st) => { if (st.name.toLowerCase().includes(k)) hits.push({ c, st }); }));
        const p = popup(inp, hits.length ? hits.slice(0, 30).map((h) => opt(mark(h.st.name, k), `${esc(h.c.cls)}. ${esc(subOf(h.st))}`, false, chip(h.st), `data-fc="${esc(h.c.cls)}" data-fn="${esc(h.st.name)}"`)).join("") + `<div class="ft">${hits.length} match${hits.length === 1 ? "" : "es"} in ${R.role === "teacher" ? `your ${C.length} class${C.length === 1 ? "" : "es"}` : `all ${C.length} class${C.length === 1 ? "" : "es"}`}. Enter opens the first.</div>` : `<div class="ft" style="border:0;margin:0">No student matches “${esc(inp.value.trim())}”.</div>`, true);
        p.querySelectorAll("[data-fn]").forEach((x) => (x.onclick = () => go(x.dataset.fc, x.dataset.fn))); inp.focus(); };
      inp.oninput = find; inp.onkeydown = (e) => { if (e.key === "Enter") { const f = bar.querySelector(".bk-pop [data-fn]"); if (f) f.click(); } else if (e.key === "ArrowDown") { const f = bar.querySelector(".bk-pop [role=option]"); if (f) { e.preventDefault(); f.focus(); } } else if (e.key === "Escape") { inp.value = ""; close(); } };
    }
  }

  // ---- the book as a PDF: a student copy (their work, the teacher's marking, what they put right later) and, for staff, a teacher copy (adds times, tries, what was done and class figures) ----
  // the PDF uses the page's own built-in fonts (copied from its @font-face rules), so nothing is fetched from Google (30 Dec 2026)
  const pageFonts = (fams) => { let out = ""; for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch (e) { continue; }
    for (const r of rules) if (r.type === 5 && fams.includes(r.style.getPropertyValue("font-family").replace(/["']/g, "").trim())) out += r.cssText + "\n"; } return out ? `<style>${out}</style>` : ""; };
  const PDFCSS = `<style>
@page{size:A4;margin:14mm 14mm 16mm}body{font-family:"IBM Plex Sans",Arial,sans-serif;color:#0B1F24;font-size:10.5pt}.pb{page-break-before:always}.pk{page-break-inside:avoid}
.wm{font:700 15pt Lexend,Arial,sans-serif;color:#0F3D45}.wm span{color:#B07A12}.rh{display:flex;justify-content:space-between;align-items:baseline;font-size:9pt;color:#4F6267;border-bottom:1px solid #DCE3E5;padding-bottom:4px;margin-bottom:10px}
.cv h1{font:600 40pt/1.05 Lexend,Arial,sans-serif;margin:6px 0 4px;letter-spacing:-.5px}.cv .u{display:flex;align-items:center;gap:12px;margin:26px 0 22px;font:500 17pt Lexend,Arial,sans-serif;color:#0F3D45}.cv .u i{display:block;width:44px;height:5px;background:#F2B33D;border-radius:3px}
table.ct{width:100%;border-collapse:collapse;font-size:10pt}table.ct th{text-align:left;font-size:9pt;color:#4F6267;border-bottom:1.5px solid #0F3D45;padding:0 6px 5px}table.ct td{border-bottom:1px solid #DCE3E5;padding:8px 6px;vertical-align:middle}
.bars{display:flex;gap:3px;width:120px}.bars b{flex:1;height:8px;border-radius:2px;background:#E3EAEC;position:relative;overflow:hidden;display:block}.bars b i{position:absolute;top:0;bottom:0;left:0;background:#0F3D45}.bars b em{position:absolute;top:0;bottom:0;background:#F2B33D}
.key{display:grid;grid-template-columns:1fr 1fr;gap:8px 24px;font-size:9.5pt;margin-top:18px}.key div{display:flex;gap:8px;align-items:flex-start}
.lh h1{font:600 19pt Lexend,Arial,sans-serif;margin:2px 0}.lh .s{font-size:9.5pt;color:#4F6267}.rib{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:10px 0 14px}.rib div{font-size:8.5pt;color:#0B1F24}.rib .bar{height:7px;border-radius:2px;background:#E3EAEC;position:relative;overflow:hidden;margin-bottom:3px}.rib .bar i{position:absolute;top:0;bottom:0;left:0;background:#0F3D45}.rib .bar em{position:absolute;top:0;bottom:0;background:#F2B33D}
.tstrip{background:#0F3D45;color:#fff;border-radius:5px;padding:5px 10px;font-size:9pt;display:flex;justify-content:space-between;margin-bottom:12px}.tstrip b{font-family:Lexend,Arial,sans-serif}
table.tt{width:100%;border-collapse:collapse;font-size:9pt}table.tt th{text-align:left;color:#4F6267;border-bottom:1.5px solid #0F3D45;padding:0 4px 4px}table.tt td{border-bottom:1px solid #DCE3E5;padding:6px 4px}table.tt td.n{white-space:nowrap}
h2.sec{font:600 13pt Lexend,Arial,sans-serif;color:#0F3D45;margin:18px 0 6px}.wl li{margin:3px 0}
details.qt-part>summary{font-family:Lexend,Arial,sans-serif;font-size:12.5pt;color:#0F3D45;border-bottom:2px solid #0F3D45 !important;margin-bottom:6px}
details.qt-part>summary::before,details.qt-part[open]>summary::before{content:none !important}details.qt-part{border:0 !important;padding:0 !important}.qt-tn{margin:6px 0 2px;padding:6px 9px;border-left:3px solid #9FB3B7;background:#F7FAFA;font-size:9pt;color:#33464B}.qt-tn b{color:#0B1F24}
</style>`;
  const segs = (st) => { const P = [["Do Now", "Do Now"], ["L.O.1", "L.O.1"], ["L.O.2", "L.O.2"], ["L.O.3", "L.O.3"], ["Practice", "Practice"], ["Exit ticket A", "Exit ticket"]];
    return P.map(([sec, name]) => { const q = qsIn(st, sec); if (!q.length) return null; return { name, q: q.length, f: q.filter((x) => x.r === 1).length, l: q.filter((x) => x.r === 2).length, tried: q.filter((x) => x.r).length }; }).filter(Boolean); };
  const barHTML = (g) => `<b><i style="width:${g.q ? Math.round((100 * g.f) / g.q) : 0}%"></i><em style="left:${g.q ? Math.round((100 * g.f) / g.q) : 0}%;width:${g.q ? Math.round((100 * g.l) / g.q) : 0}%"></em></b>`;
  const lessonNo = (l) => { const m = String(l).match(/L(\d+)$/i); return m ? m[1] : l; };
  async function pdfBook(b, teacher, you) {
    const ch = b.chapters, today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const ready = async (c) => { const doc = new DOMParser().parseFromString(`<!DOCTYPE html><html><head></head><body>${clean(c.html)}</body></html>`, "text/html");
      try { await decorate(doc, { c, v: { id: c.id, stats: c.stats }, b, staff: teacher, print: true }); } catch (e) { /* the plain hand-in */ }
      if (teacher) doc.querySelectorAll("[data-k]").forEach((el) => { const k = el.dataset.k, sq = ((c.stats || {}).qs || []).find((x) => x.k === k), acts = (c.qf || []).filter((x) => x.k === k || (x.kind === "fixans" || x.kind === "fixmark")).filter((x) => x.k === k).sort((a, z) => a.at - z.at);
        const NAMES = { fb: "feedback sent", fix: "sent to Fix it", redo: "sent to Relearn", ok: "marked as fine", fixans: "they sent their fix", fixmark: "you marked their fix", relearn: "relearned in the lesson" };
        const bits = []; if (sq) { if (sq.r) bits.push(`${sq.r === 1 ? "Right first time" : sq.r === 2 ? `Right after ${sq.n || 2} tries` : `Not right${sq.n ? ` after ${sq.n} tr${sq.n === 1 ? "y" : "ies"}` : ""}`}`); if (sq.t0) bits.push(`first answer ${new Date(sq.t0).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`); if (sq.g !== null && sq.g !== undefined && sq.g >= 0) bits.push(`${sq.g < 120 ? sq.g + " s" : Math.round(sq.g / 60) + " min"} after the answer before`); }
        const cp = c.cs && c.cs.q ? c.cs.q[k] : undefined; if (cp !== undefined) bits.push(`class ${cp}% right first time`);
        if (!bits.length && !acts.length) return; const d = doc.createElement("div"); d.className = "qt-tn"; d.innerHTML = `<b>Teacher's note:</b> ${E(bits.join(" · "))}${acts.length ? `<br><b>What happened:</b> ${acts.map((x) => `${E(new Date(x.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))} ${E(NAMES[x.kind] || x.kind)}`).join("; ")}` : ""}`; el.appendChild(d); });
      doc.querySelectorAll("details").forEach((d) => (d.open = true)); doc.querySelectorAll(".qt-cls").forEach((x) => x.remove());
      return { c, html: doc.head.innerHTML + doc.body.innerHTML }; };
    const parts = await Promise.all(ch.map(ready));
    const head = (pg) => `<div class="rh"><span class="wm">Succeed<span>Ed</span></span><span>${E(b.name)}, ${E(b.cls)}${teacher ? " · Teacher copy" : ""}</span></div>`;
    const strip = teacher ? `<div class="tstrip"><b>Teacher copy</b><span>Has times, tries, what was done and class figures. Keep it with staff.</span></div>` : "";
    const rows = ch.map((c) => { const st = c.stats || {}, q = st.qs || [], tr = q.filter((x) => x.r), f = tr.filter((x) => x.r === 1).length, later = tr.filter((x) => x.r === 2).length; return { c, g: segs(st), f, later, tried: tr.length, has: !!q.length }; });
    const cover = teacher
      ? `${strip}<div class="cv"><div class="wm">Succeed<span>Ed</span></div><h1>${E(b.name)}</h1><div>${E(b.cls)}. ${E(unitName(b.unit, b.unitTitle))}</div></div>
        <h2 class="sec">Lessons at a glance</h2><table class="tt"><tr><th>Lesson</th><th>In</th><th>Time</th>${["Do Now", "L.O.1", "L.O.2", "Practice", "Exit"].map((h) => `<th>${h}</th>`).join("")}<th>Class</th><th>Fixes</th></tr>
        ${rows.map((r) => { const st = r.c.stats || {}, mins = st.time && st.time.to ? Math.max(1, Math.round((st.time.to - st.time.from) / 60000)) + " min" : "–", cell = (sec) => { const q = qsIn(st, sec); return q.length ? `${q.filter((x) => x.r === 1).length}/${q.length}` : "–"; }, fx = (r.c.qf || []).filter((x) => x.kind === "fix"), open = fx.filter((x) => x.status === "open").length;
          return `<tr><td><b>${E(r.c.lesson)}</b> ${E(r.c.title)}</td><td class="n">${E(day(r.c.at))}</td><td class="n">${mins}</td>${["Do Now", "L.O.1", "L.O.2", "Practice", "Exit ticket A"].map((sec) => `<td class="n">${cell(sec)}</td>`).join("")}<td class="n">${r.c.cs && r.c.cs.rf !== null && r.c.cs.rf !== undefined ? Math.round(r.c.cs.rf) + "%" : "–"}</td><td class="n">${fx.length ? `${fx.length}${open ? `, ${open} waiting` : ""}` : "–"}</td></tr>`; }).join("")}</table>
        <p style="font-size:9pt;color:#4F6267">Right first time out of the questions in each part. Class: the class's middle right-first-time score for that lesson.</p>
        <h2 class="sec">Waiting</h2>${(() => { const w = []; ch.forEach((c) => { (c.qf || []).filter((x) => x.kind === "fix" && x.status === "open").forEach((x) => w.push(`${c.lesson}: ${x.q ? x.q.slice(0, 80) : x.k} is on their Fix my mistakes page, not answered yet.`)); (c.qf || []).filter((x) => x.kind === "fixans" && x.status === "waiting").forEach((x) => w.push(`${c.lesson}: a fix to mark.`)); const n = needsYou(c).mark; if (n) w.push(`${c.lesson}: ${n} practice question${n === 1 ? "" : "s"} to mark.`); }); return w.length ? `<ul class="wl">${w.map((x) => `<li>${E(x)}</li>`).join("")}</ul>` : "<p>Nothing waiting.</p>"; })()}
        <p style="margin-top:28px;font-size:9pt;color:#4F6267">Printed ${E(today)}. Pages follow the same order as ${E(b.name)}'s own copy.</p>`
      : `<div class="cv"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="wm">Succeed<span>Ed</span></span><span style="font-size:10pt;color:#4F6267">Maths book</span></div>
        <div style="margin-top:70px;font-size:11pt;color:#4F6267">This book belongs to</div><h1>${E(b.name)}</h1><div style="font-size:12pt">Class ${E(b.cls)}</div><div class="u"><i></i>${E(unitName(b.unit, b.unitTitle))}</div></div>
        <table class="ct"><tr><th>Lesson</th><th>Title</th><th>The parts</th><th>Right first time</th></tr>${rows.map((r) => `<tr><td><b style="font-family:Lexend,Arial;color:#0F3D45">${E(lessonNo(r.c.lesson))}</b></td><td>${E(r.c.title)}<br><span style="font-size:8.5pt;color:#4F6267">Handed in ${E(day(r.c.at))}</span></td><td>${r.g.length ? `<div class="bars">${r.g.map(barHTML).join("")}</div>` : ""}</td><td>${r.has ? `${r.f} of ${r.tried}${r.later ? `, ${r.later} put right` : ""}` : ""}</td></tr>`).join("")}</table>
        <div class="key"><div><span style="font:600 13pt cursive;color:#1F3E8F;width:34px">abc</span><span>Your own working, as you wrote it.</span></div><div><span style="font:600 13pt cursive;color:#1E8E3E;width:34px">abc</span><span>Your teacher's pen and comments.</span></div>
        <div><span style="display:flex;gap:3px;padding-top:3px;width:34px"><i style="width:14px;height:8px;background:#0F3D45;border-radius:2px;display:block"></i><i style="width:14px;height:8px;background:#F2B33D;border-radius:2px;display:block"></i></span><span>Each bar is one part of the lesson. Dark: right first time. Gold: right after another try.</span></div>
        <div><span style="width:34px;height:14px;border:1.5px dashed #6F8A90;border-radius:4px;display:block"></span><span>A dashed box under a question is the fix you sent in later.</span></div></div>
        <p style="margin-top:22px;font-size:9pt;color:#4F6267">Printed ${E(today)}</p>`;
    const lessons = parts.map((x, i) => { const r = rows[i], st = x.c.stats || {}, fixed = (x.c.qf || []).filter((y) => y.kind === "fixmark" && y.status === "right").length;
      return `<div class="pb">${strip}${head()}<div class="lh"><div class="s">${E(unitName(b.unit, b.unitTitle))}, lesson ${E(lessonNo(x.c.lesson))}</div><h1>${E(x.c.title)}</h1><div class="s">Handed in ${E(day(x.c.at))}.${r.has ? ` ${r.f} of ${r.tried} right first time${fixed ? `, ${fixed} put right later` : ""}.` : ""}${teacher && x.c.cs && x.c.cs.rf !== null && x.c.cs.rf !== undefined ? ` Class: ${Math.round(x.c.cs.rf)}%.` : ""}</div></div>
        ${r.g.length ? `<div class="rib">${r.g.map((g) => `<div><div class="bar"><i style="width:${Math.round((100 * g.f) / g.q)}%"></i><em style="left:${Math.round((100 * g.f) / g.q)}%;width:${Math.round((100 * g.l) / g.q)}%"></em></div><b>${E(g.name)}</b><br>${g.f} of ${g.q} first time</div>`).join("")}</div>` : ""}${x.html}</div>`; }).join("");
    const next = `<div class="pb">${head()}${progressHTML(b, you)}</div>`;
    return `${pageFonts(["Lexend", "IBM Plex Sans"])}${PDFCSS}<div>${cover}${lessons}${next}</div>`;
  }

  // ---- one question from a book, as the book shows it (their working, the teacher's pen and words, what they did later), for the Feedback page ----
  const QBOOK = {};
  async function question(host, o) {
    host.innerHTML = `<p class="muted" style="margin:6px 0">Getting your work…</p>`;
    try { const ck = [o.cls, o.name, o.unit].join("|"); const b = QBOOK[ck] && Date.now() - QBOOK[ck].at < 120000 ? QBOOK[ck].b : await get(Object.assign({ t: "book", unit: o.unit, cls: o.cls, name: o.name }, o.pcode ? { pcode: o.pcode } : { code: o.code }));
      if (!b.ok) throw new Error(b.error || "no"); QBOOK[ck] = { b, at: Date.now() };
      const c = (b.chapters || []).find((x) => String(x.lesson).toUpperCase() === String(o.lesson).toUpperCase()); if (!c) { host.innerHTML = `<p class="muted">This lesson isn't in your book yet.</p>`; return null; }
      const doc = new DOMParser().parseFromString(`<!DOCTYPE html><html><head></head><body>${clean(c.html)}</body></html>`, "text/html");
      await decorate(doc, { c, v: { id: c.id, stats: c.stats }, b, staff: false, print: true });
      let el = o.k ? doc.querySelector(`[data-k="${String(o.k).replace(/"/g, "")}"]`) : null;
      if (!el && o.where) { const w = String(o.where).replace(/\s+/g, " ").trim().toLowerCase(); el = [...doc.querySelectorAll("[data-k], div > p > b:first-child")].map((x) => (x.matches("[data-k]") ? x : x.parentElement.parentElement)).find((x) => { const t = ((x.querySelector("p b") || {}).textContent || "").replace(/\s+/g, " ").trim().toLowerCase(); return t && (t === w || t.startsWith(w) || w.startsWith(t)); }); }
      if (!el) { host.innerHTML = `<p class="muted">Couldn't find this question in your book. Open your book to see it.</p>`; return null; }
      const img = el.querySelector("img"), work = img ? img.getAttribute("src") : "";
      const fr = document.createElement("iframe"); fr.className = "fb-qframe"; fr.title = "Your work and your teacher's marking"; fr.setAttribute("sandbox", "allow-same-origin"); fr.style.cssText = "width:100%;border:0;display:block;min-height:120px";
      host.innerHTML = ""; host.appendChild(fr); frame(fr, doc.head.innerHTML + el.outerHTML);
      return { work, q: el.dataset.q || "", a: el.dataset.a || "", k: el.dataset.k || o.k || "" };
    } catch (e) { host.innerHTML = `<p class="muted">Couldn't get your work just now. Try again in a moment, or open your book.</p>`; return null; }
  }
  // ---- reading a book: cover, then one lesson per page ----
  async function book(q, back, startAt) {
    const o = overlay(q.name, `${q.cls} · ${unitName(q.unit, "")}`, `${back ? `<button type="button" data-back>← ${q.key ? "Books" : q.pcode ? "Their work" : "My work"}</button>` : ""}<button type="button" class="gold" data-pdf>⬇ Download book (PDF)</button>`, back && q.key ? () => back() : null);
    if (back) o.tools.querySelector("[data-back]").onclick = back;
    let curLesson = typeof startAt === "string" ? startAt : ""; if (q.key) picker(o, q, back, () => curLesson);
    // Finished marking (staff): takes this student's practice questions for the lesson on screen off To mark. Their work stays in the book.
    const fin = document.createElement("button"); fin.type = "button"; fin.className = "bk-fin"; fin.hidden = true; if (q.key && FIN) o.tools.prepend(fin);
    const finSync = () => { if (!q.key || !FIN || !curLesson || !bk) { fin.hidden = true; return; } const ks = FIN.keys(bk.cls, bk.name, curLesson); fin.hidden = !ks.length; fin.disabled = false;
      fin.textContent = `✓ Finished marking ${curLesson}${ks.length > 1 ? ` (${ks.length} questions)` : ""}`; fin.title = "Takes this lesson off your To mark list. Everything you've marked stays in their book."; };
    let bk = null; fin.onclick = async () => { const ks = FIN.keys(bk.cls, bk.name, curLesson); if (!ks.length) return finSync();
      const c0 = (bk.chapters || []).find((x) => x.lesson === curLesson), left = ks.filter((k) => !((c0 && c0.qf) || []).some((x) => x.k === k && ["fb", "fix", "redo", "ok"].includes(x.kind)));
      if (left.length && !fin.dataset.sure) { fin.dataset.sure = "1"; fin.textContent = `${left.length} of ${ks.length} not marked yet. Press again to finish anyway`; setTimeout(() => { if (fin.isConnected && !fin.disabled) { delete fin.dataset.sure; finSync(); } }, 5000); return; }
      delete fin.dataset.sure; fin.disabled = true; fin.textContent = "Saving…";
      try { const j = await post({ t: "qact", key: q.key, cls: bk.cls, name: bk.name, lesson: curLesson, kind: "done", keys: ks }); if (!j.ok) throw new Error(j.error || "no");
        FIN.done(bk.cls, bk.name, curLesson, ks); const c = (bk.chapters || []).find((x) => x.lesson === curLesson); if (c && j.qf) c.qf = j.qf;
        toast(`Finished marking ${bk.name.split(",").reverse().join(" ").trim()}'s ${curLesson}. It's off To mark and still in their book.`); if (back) back(); else finSync(); }
      catch (e) { fin.disabled = false; fin.textContent = e.message === "empty" ? "Couldn't save: is the new Code.gs deployed?" : "Couldn't save. Try again"; } };
    busy(o.body, "Opening the book…");
    let b; try { b = await get(Object.assign({ t: "book" }, q)); if (!b.ok) throw new Error(b.error); } catch (e) { o.body.innerHTML = `<div class="bk-msg">Couldn't open this book.</div>`; return; }
    bk = b;
    o.sub.textContent = `${b.cls} · ${unitName(b.unit, b.unitTitle)}`;
    const ch = b.chapters, pages = ["progress", ...ch.map((_, i) => i)], you = !q.key && !q.pcode;
    const cover = () => `<div class="bk-cover"><div class="k">${E(unitName(b.unit, b.unitTitle))}</div><h1>${E(b.name)}</h1><div class="k">${E(b.cls)}</div><div class="line"></div>
      <p style="margin:0;color:#3E5A60;line-height:1.5">This book holds the work handed in for each lesson of the unit, in lesson order. Each chapter is the record made from the student's own answers: the questions, every answer given with the time, their working and the teacher's marking.</p>
      <table><tr><th>Lesson</th><th>Title</th><th>Handed in</th><th>Summary</th></tr>${ch.map((c, i) => `<tr><td><a href="#" data-pg="${i + 1}">${E(c.lesson)}</a></td><td>${E(c.title)}</td><td>${E(dt(c.at))}${c.times.length > 1 ? `<br><span style="color:#5B6E73;font-size:12px">${c.times.length} hand-ins: latest shown</span>` : ""}</td><td>${E(c.summary)}</td></tr>`).join("")}</table>
      ${ch.length ? "" : "<p>No lessons handed in yet.</p>"}</div>`;
    const lowOf = (h) => { const u = usual(b, h.lesson); return u !== null && h.pct < u - 10; };
    o.body.innerHTML = `<div class="bk-book bk2"><nav class="bk-toc" aria-label="Lessons in this book"><button type="button" class="ww" data-p="0">What to work on<span>Gaps across the unit</span></button>
      <div class="lh"><span>Lessons</span>${q.key ? "<span>Right first time</span>" : ""}</div>${ch.map((c, i) => { const h = q.key ? (b.hist || []).find((x) => x.lesson === c.lesson) : null; return `<button type="button" class="ls" data-p="${i + 1}"><span class="t">${E(c.lesson)} ${E(c.title)}<span>${E(new Date(+c.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }))}</span></span>${h && h.pct !== null ? `<b class="${lowOf(h) ? "low" : ""}">${h.pct}%</b>` : ""}</button>`; }).join("")}</nav><div><div class="bk-page" data-page></div></div></div>`;
    const pg = o.body.querySelector("[data-page]");
    let at = 0;
    const show = (i) => {
      at = Math.max(0, Math.min(pages.length - 1, i));
      o.body.querySelectorAll("[data-p]").forEach((x) => x.classList.toggle("on", +x.dataset.p === at));
      pg.classList.toggle("bare", at > 0);
      if (at === 0) { pg.innerHTML = progressHTML(b, you); curLesson = ""; finSync(); }
      else { const c = ch[at - 1]; curLesson = c.lesson; finSync(); const vs = c.versions && c.versions.length ? c.versions : [{ id: c.id, at: c.at, summary: c.summary, stats: c.stats }];
        pg.innerHTML = `${summaryHTML(c, b, !!q.key, vs.length)}
          ${vs.length > 1 ? `<div class="bk-vsort"><span>Show</span><div class="bk-seg"><button type="button" data-ord="new" aria-pressed="${VORD === "new"}">Newest first</button><button type="button" data-ord="old" aria-pressed="${VORD === "old"}">Oldest first</button></div></div>` : ""}<div data-vers class="${vs.length > 1 ? "" : "one"}"></div>`;
        const rb = pg.querySelector("[data-redo]"); if (rb) redoPanel(rb, b, c, q); const sb = pg.querySelector(".bk-sum"); if (sb) wireSummary(sb, c, b, q, () => { const fr = pg.querySelector(".bk-ver.open iframe"); return fr && fr.contentDocument; });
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
    const keys = (e) => { if (!document.body.contains(o.ov)) return removeEventListener("keydown", keys); if (e.target.closest("input, textarea, select")) return; if (e.key === "ArrowRight") show(at + 1); if (e.key === "ArrowLeft") show(at - 1); };
    addEventListener("keydown", keys);
    const ready = async (c) => { const doc = new DOMParser().parseFromString(`<!DOCTYPE html><html><head></head><body>${clean(c.html)}</body></html>`, "text/html"); try { await decorate(doc, { c, v: { id: c.id }, staff: false, print: true }); } catch (e) { /* the plain hand-in */ } return { c, html: doc.head.innerHTML + doc.body.innerHTML }; };
    o.tools.querySelector("[data-pdf]").onclick = async (e) => {
      const make = async (teacher) => { const w0 = typeof printCopy === "function" ? null : window.open("", "_blank"); if (w0) w0.document.write("<p style='font-family:Arial;padding:20px'>Getting the book ready…</p>");
        printDoc(await pdfBook(b, teacher, you), `${b.name} ${b.cls} ${unitName(b.unit, "")}${teacher ? " teacher copy" : ""}`, w0); };
      if (!q.key) return make(false);
      const bt = e.currentTarget, open = o.ov.querySelector(".bk-pdfm"); if (open) return open.remove();
      const m = document.createElement("div"); m.className = "bk-pop r bk-pdfm"; m.style.cssText = "position:fixed;top:52px;right:20px;left:auto;min-width:280px";
      m.innerHTML = `<div role="option" tabindex="0" data-cp="s"><div class="o"><span>Student copy</span><small>Their work, your marking and what they put right</small></div></div><div role="option" tabindex="0" data-cp="t"><div class="o"><span>Teacher copy</span><small>Adds times, tries, what you did and class figures</small></div></div>`;
      o.ov.appendChild(m); m.querySelector("[role=option]").focus();
      m.querySelectorAll("[data-cp]").forEach((x) => { x.onclick = () => { m.remove(); make(x.dataset.cp === "t"); }; x.onkeydown = (ev) => { if (ev.key === "Enter") x.click(); if (ev.key === "Escape") m.remove(); }; });
      setTimeout(() => document.addEventListener("click", function off(ev) { if (!m.contains(ev.target) && ev.target !== bt) { m.remove(); document.removeEventListener("click", off, true); } }, true), 0); };
    // where it opens: a lesson asked for, What to work on (0), or the latest lesson
    if (typeof startAt === "string") { const i = ch.findIndex((c) => String(c.lesson).toUpperCase() === String(startAt).toUpperCase()); startAt = i >= 0 ? i + 1 : ch.length; }
    else if (typeof startAt === "number") startAt = startAt >= 2 ? startAt - 1 : startAt === 1 ? Math.min(1, ch.length) : 0;
    else startAt = ch.length;
    show(Math.min(startAt, pages.length - 1));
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
  const ACTED = { fix: "✓ Sent to Fix it", redo: "✓ Sent to Relearn", ok: "✓ Marked as fine" };
  const FLASH = { fb: "✓ Feedback sent. They'll see it on their Feedback page and on their notepad in the lesson.", fix: "✓ Sent to Fix it: they do this exact question again with working. Their answer will appear here for you to mark.", redo: "✓ Sent to Relearn: back into the lesson with the method, the common mistakes and new numbers. It marks itself, and what they did appears here.", ok: "✓ Marked as fine. It's off your to-mark list." };
  const inkImg = (ink, w0) => { let d = ink; if (typeof d === "string") { try { d = JSON.parse(d); } catch (e) { return ""; } } if (!d || !(d.s || []).length) return ""; // a drawing on a blank page, as a picture
    let h = 120; d.s.forEach((st) => { for (let i = 1; i < (st.p || []).length; i += 2) h = Math.max(h, st.p[i] + 30); });
    if (d.set && typeof PAD !== "undefined" && PAD.canvas) try { return PAD.canvas({ s: d.s, h, set: d.set }, null, w0 || 800).toDataURL("image/png"); } catch (e) { /* plain paper below */ } // on their own paper (lined, squared, colour)
    const k = (w0 || 800) / 800, cv = document.createElement("canvas"); cv.width = 800 * k; cv.height = h * k;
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
  const mins = (q) => { const t = q.filter((x) => x.t0); if (!t.length) return null; return Math.max(1, Math.round((Math.max(...t.map((x) => x.t1 || x.t0)) - Math.min(...t.map((x) => x.t0))) / 60000)); };
  function partLine(part, q, st) { // one sentence on what went wrong in a part, readable without opening it
    const wrong = q.filter((x) => x.r === 3), later = q.filter((x) => x.r === 2), none = q.filter((x) => !x.r), bits = [];
    if (part === "donow") { const dn = st.dn || [], w = dn.filter((d) => d.res > 1); if (w.length) bits.push(`${w.map((d) => `${d.topic || "a question"}${d.when ? ` (${d.when.toLowerCase()})` : ""}`).join(" and ")} not right first time.`); if (w.length && dn.length > w.length) bits.push(`The other ${dn.length - w.length} right.`); }
    const lo = /^p(\d+)$/.exec(part); if (lo) (st.mc || []).filter((m) => m.lo === +lo[1] && !m.ok).forEach((m) => bits.push(`${m.kind === "hinge" ? "Hinge" : "Multiple choice " + m.n}: picked ${m.first}.${m.why ? " " + m.why : ""}`));
    if (part !== "donow" && wrong.length) bits.push(`Not right yet: ${wrong.map((x) => x.l).slice(0, 4).join(", ")}${wrong.length > 4 ? ` and ${wrong.length - 4} more` : ""}.`);
    if (later.length && !wrong.length && part !== "donow") bits.push(`Right after more tries: ${later.map((x) => x.l).slice(0, 3).join(", ")}.`);
    if (none.length && q.length > none.length) bits.push(`${none.length} not answered.`);
    const quick = q.filter((x) => x.r && x.r !== 1 && x.g !== null && x.g !== undefined && x.g >= 0 && x.g < 10); if (quick.length) bits.push(`${quick.length} wrong answer${quick.length === 1 ? "" : "s"} came within 10 s of the one before.`);
    return bits.map((x) => (/[.!?]$/.test(x.trim()) ? x : x + ".")).join(" ");
  }
  function partTools(doc, X) {
    const pf = X.c._pflash; X.c._pflash = null; const st = (X.v && X.v.stats) || X.c.stats || {}, cs = X.staff ? X.c.cs : null, rows = X.c.qf || [];
    const fixRight = new Set(rows.filter((x) => x.kind === "fixmark" && x.status === "right").map((x) => x.ch)), putRight = new Set(rows.filter((x) => x.kind === "fix" && fixRight.has(x.id)).map((x) => x.k));
    const acted = new Set(rows.filter((x) => ["fb", "fix", "redo", "ok"].includes(x.kind)).map((x) => x.k));
    doc.querySelectorAll("details.qt-part").forEach((d) => {
      const sm = d.querySelector("summary"), part = PARTOF((sm.textContent || "").trim()); if (!part) return;
      const miss = [...d.querySelectorAll(":scope > p")].map((p) => ((p.textContent || "").match(/^Not attempted:\s*(.+)$/) || [])[1]).filter(Boolean).join(", ").split(/,\s*/).filter(Boolean).length;
      const other = [...d.children].filter((e) => e !== sm && !(e.tagName === "P" && (/^Not attempted:/.test(e.textContent || "") || e.dataset.empty))).length;
      const state = !other ? "Not started" : miss ? `${miss} not done` : "";
      sm.innerHTML = `<span class="qt-st">${sm.innerHTML}</span>`;
      const sec = SECOF(part), q = sec ? qsIn(st, sec) : [];
      if (q.length && !q.some((x) => x.r)) d.classList.add("qt-bad"); // nothing answered: the part just says Not started
      if (q.length && q.some((x) => x.r)) { const f = q.filter((x) => x.r === 1).length, cf = cs && cs.sec && cs.sec[sec], m = mins(q), bad = q.some((x) => x.r !== 1);
        if (bad) d.classList.add("qt-bad");
        const dots = doc.createElement("span"); dots.className = "qt-dots"; dots.setAttribute("aria-label", "Each question, in order");
        dots.innerHTML = q.map((x) => { const k = putRight.has(x.k) ? "rf" : "r" + (x.r || 0), t = k === "rf" ? "Put right later" : x.r === 1 ? "Right first time" : x.r === 2 ? `Right after ${x.n || 2} tries` : x.r === 3 ? "Not right" : "Not answered";
          return `<span class="qt-d ${k}" title="${E(x.l)}: ${t}">${k === "r2" ? Math.min(x.n || 2, 9) : k === "r3" ? "✕" : k === "rf" ? "✓" : ""}</span>`; }).join("");
        sm.appendChild(dots);
        const sc = doc.createElement("span"); sc.className = "qt-num" + (cf && f < cf.f - 1 ? " low" : ""); sc.innerHTML = `${f} of ${q.length}${cf ? `<small>Class ${r1(cf.f)} of ${cf.q || q.length}</small>` : "<small>right first time</small>"}`; sm.appendChild(sc);
        if (m) { const tm = doc.createElement("span"); tm.className = "qt-num" + (cf && cf.m && m > cf.m * 1.4 ? " low" : ""); tm.innerHTML = `${m} min${cf && cf.m ? `<small>Class ${Math.round(cf.m)} min</small>` : ""}`; sm.appendChild(tm); }
        if (X.staff && part === "practice") { const n = q.filter((x) => x.r === 3 && !acted.has(x.k)).length; if (n) { const t = doc.createElement("span"); t.className = "qt-tag"; t.textContent = `${n} to mark`; sm.appendChild(t); } }
      } else if (state) d.classList.add("qt-bad");
      const meta = doc.createElement("span"); meta.className = "qt-meta" + (state ? " no" : ""); meta.textContent = state || (q.length ? "" : "All done"); if (meta.textContent) sm.appendChild(meta);
      if (pf === part) { const f = doc.createElement("div"); f.className = "qt-flash"; f.setAttribute("role", "status"); f.textContent = `✓ Asked to finish ${PNAME(part)}. They'll see it under To redo on their home page and at the top of the lesson. What they've done stays.`; sm.after(f); d.open = true; }
      const addLine = () => { if (!X.staff || !q.length) return; const t = partLine(part, q, st); if (!t) return; const ln = doc.createElement("span"); ln.className = "qt-line"; ln.textContent = t; sm.appendChild(ln); };
      if (!X.staff || X.print || !state || !X.b) return addLine();
      const ask = (X.b.redo || []).find((r) => r.status === "open" && r.lesson === X.c.lesson && (r.parts || []).some((p) => p === part || p === "all"));
      const bt = doc.createElement("button"); bt.type = "button"; bt.className = "qt-ask";
      if (ask) { bt.disabled = true; bt.textContent = `✓ Asked to finish · ${day(ask.at)}`; sm.appendChild(bt); return addLine(); }
      bt.textContent = "Ask them to finish this part"; sm.appendChild(bt); addLine();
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
.qt-flash{margin:10px 0 0;padding:9px 12px;border-radius:8px;background:#1E6B45;color:#fff;font:600 14px Arial,sans-serif}.qt-later{margin:12px 0 0;padding:10px 12px;border:1.5px dashed #9FB3B7;border-radius:8px;background:#FAFCFC}.qt-later h4{margin:0 0 6px;font-size:11.5pt}.qt-mk{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}.qt-mk input{flex:1 1 220px;font:14px Arial,sans-serif;padding:6px 8px;border:1.5px solid #9FB3B7;border-radius:7px}.qt-mk button{font:600 13px Arial,sans-serif;padding:6px 11px;border-radius:7px;border:1.5px solid #0F3D45;background:#fff;color:#0F3D45;cursor:pointer}.qt-mk button.main{background:#0F3D45;color:#fff}.qt-mk [data-n]{font:13px Arial,sans-serif;color:#3E5A60}.qt-reply{border-color:#7FA6C9;background:#F6FAFD}.qt-seen{font:600 13px Arial,sans-serif;padding:5px 12px;border-radius:7px;border:1.5px solid #0F3D45;background:#fff;color:#0F3D45;cursor:pointer}
details.qt-part{border:1px solid #DCE5E6;border-radius:10px;margin:0 0 10px;padding:0 12px;background:#fff}details.qt-part>summary{cursor:pointer;list-style:none;font-weight:bold;font-size:13pt;padding:10px 0;display:flex;align-items:center;gap:8px}
details.qt-part>summary::-webkit-details-marker{display:none}details.qt-part>summary::before{content:"▸";color:#0F3D45}details.qt-part[open]>summary::before{content:"▾"}details.qt-part[open]>summary{border-bottom:1px solid #E6EEEF;margin-bottom:8px}
details.qt-part>summary{flex-wrap:wrap}.qt-st{flex:1 1 200px;min-width:0}.qt-dots{display:inline-flex;gap:4px;align-items:center;flex-wrap:wrap;max-width:240px}.qt-d{width:15px;height:15px;border-radius:50%;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;font:700 9px Arial,sans-serif;line-height:1}.qt-d.r1{background:#0F3D45}.qt-d.r2{border:2px solid #0F3D45;color:#0F3D45}.qt-d.r3{background:#B0362A;color:#fff}.qt-d.r0{border:1.5px dashed #8FA3A8}.qt-d.rf{background:#F2B33D;color:#0B1F24}.qt-num{display:flex;flex-direction:column;font:600 13px Arial,sans-serif;min-width:78px;line-height:1.3}.qt-num small{font-weight:400;color:#4F6267;font-size:11.5px}.qt-num.low{color:#B0362A}.qt-line{flex-basis:100%;font:400 13px Arial,sans-serif;color:#33464B;padding:0 0 4px 18px;line-height:1.45}.qt-tag{font:600 12px Arial,sans-serif;padding:3px 9px;border-radius:999px;background:#FDF3DC;color:#7A5000;white-space:nowrap}.qt-cls{margin:2px 0 6px;font:400 12.5px Arial,sans-serif;color:#4F6267}.qt-cls b{color:#B0362A}.qt-meta{margin-left:auto;font:500 12.5px Arial,sans-serif;color:#3E5A60}.qt-meta.no{color:#A3261C;font-weight:600}.qt-ask{font:600 12.5px Arial,sans-serif;padding:6px 11px;border-radius:7px;border:1.5px solid #0F3D45;background:#fff;color:#0F3D45;cursor:pointer}.qt-ask:hover:not(:disabled){background:#E7F0F1}.qt-ask:disabled{cursor:default;color:#1E6B45;border-color:#9FC5B0}.qt-fold{display:flex;gap:8px;margin:0 0 10px}.qt-fold button{font:600 13px Arial,sans-serif;padding:5px 11px;border-radius:7px;border:1.5px solid #0F3D45;background:#fff;color:#0F3D45;cursor:pointer}
@media print{details.qt-part{border:0;padding:0}details.qt-part>summary::before{content:none}.qt-bar,.qt-fold,.qt-flash,.qt-ask,.qt-cls{display:none}}`; doc.head.appendChild(st);
    addMissing(doc); const rehomed = rehome(doc, X.c.lesson); fold(doc, X.print); partTools(doc, X);
    if (!X.print && parts > 1) { const bar = doc.createElement("div"); bar.className = "qt-fold"; bar.innerHTML = `<button type="button" data-f="1">Open every part</button><button type="button" data-f="0">Close every part</button>${doc.querySelector("details.qt-bad") ? `<button type="button" data-f="m">Open only parts with mistakes or gaps</button>` : ""}`;
      const first = doc.querySelector("details.qt-part"); if (first) first.parentNode.insertBefore(bar, first);
      bar.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => { doc.querySelectorAll("details.qt-part").forEach((d) => (d.open = b.dataset.f === "1" || (b.dataset.f === "m" && d.classList.contains("qt-bad")))); if (X.fit) X.fit(); })); }
    if (X.fit) doc.addEventListener("toggle", () => X.fit(), true);
    const rows = X.c.qf || [], here = rows.filter((x) => ["fb", "fix", "redo", "ok"].includes(x.kind) && (!x.ch || x.ch === X.v.id)), fixIds = new Set(here.filter((x) => x.kind === "fix" || x.kind === "redo").map((x) => x.id));
    const later = rows.filter((x) => (x.kind === "fixans" || x.kind === "redoans" || x.kind === "fixmark") && fixIds.has(x.ch)), jobs = [];
    doc.querySelectorAll("[data-k]").forEach((el) => { const k = el.dataset.k, mine = here.filter((x) => x.k === k).sort((a, b) => a.at - b.at), fbs = mine.filter((x) => x.kind === "fb"), img = el.querySelector("img");
      if (fbs.length && img) jobs.push(loadImg(img.getAttribute("src")).then((im) => { if (!im || !im.naturalWidth) return; const w = im.naturalWidth, k2 = w / 800; let hh = im.naturalHeight;
        fbs.forEach((f) => { try { (JSON.parse(f.ink || "{}").s || []).forEach((s2) => { for (let i = 1; i < (s2.p || []).length; i += 2) hh = Math.max(hh, s2.p[i] * k2 + 20); }); } catch (e) { /* words only */ } });
        const cv = document.createElement("canvas"); cv.width = w; cv.height = hh; const x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, w, hh); x.drawImage(im, 0, 0); fbs.forEach((f) => inkDraw(x, f.ink, k2));
        img.dataset.orig = img.getAttribute("src"); img.setAttribute("src", cv.toDataURL("image/png")); img.setAttribute("alt", "Their working, with the teacher's marking in green"); img.style.height = "auto"; })); // drawn here and shown as a picture: the hand-in page runs no scripts
      const words = fbs.map((f) => f.text).filter((t) => t && t.trim());
      if (words.length) { const d = doc.createElement("div"); d.className = "qt-fb"; d.innerHTML = `<b>Teacher:</b> ${words.map(E).join("<br>")}`; el.appendChild(d); }
      mine.filter((x) => x.kind === "fix" || x.kind === "redo").forEach((fx) => { const ans = later.filter((y) => (y.kind === "fixans" || y.kind === "redoans") && y.ch === fx.id).sort((a, b) => a.at - b.at), mk = later.filter((y) => y.kind === "fixmark" && y.ch === fx.id).sort((a, b) => a.at - b.at);
        ans.forEach((a, i) => { const nxt = ans[i + 1], m = mk.find((y) => y.at > a.at && (!nxt || y.at < nxt.at)), box = doc.createElement("div"); box.className = "qt-later";
          const pic = a.ink ? inkImg(a.ink, 640) : "";
          box.innerHTML = `<h4>${a.kind === "redoans" ? "Done again" : "Fixed later"}${ans.length > 1 ? ` (try ${i + 1})` : ""} · ${E(day(a.at))}</h4>${pic ? `<img src="${pic}" alt="Their working when they fixed it" style="max-width:100%;width:520px;border:1px solid #ccc">` : ""}<p style="margin:6px 0 0"><b>Their answer:</b> ${a.text ? E(a.text) : "<i>no typed answer</i>"}</p>
            <p style="margin:4px 0 0">${m ? (m.status === "right" ? `<b style="color:#1E6B45">✓ Marked right</b>` : `<b style="color:#A3261C">✗ Not yet</b>`) + (m.text ? ` · ${E(m.text)}` : "") : `<span style="color:#3E5A60">Waiting for the teacher to mark it</span>`}</p>`;
          el.appendChild(box);
          if (!m && X.staff && !X.print) { const mk2 = doc.createElement("div"); mk2.className = "qt-mk"; const twice = fx.kind === "fix" && mk.filter((y) => y.status === "wrong" && y.at < a.at).length >= 2; // wrong twice already: the same question again isn't working
            mk2.innerHTML = `<input type="text" placeholder="Comment for them (optional)" aria-label="Comment for them"><button type="button" data-r="1" class="main">✓ Right</button><button type="button" data-r="0">✗ Not yet: send it back</button>${twice ? `<button type="button" data-rl title="Closes this Fix. They go back into the lesson: the method, the common mistakes, then new numbers until 3 right in a row.">↻ Send them back into the lesson instead</button>` : ""}<span data-n></span>`;
            box.appendChild(mk2); const rl = mk2.querySelector("[data-rl]");
            if (rl) rl.addEventListener("click", async () => { const n = mk2.querySelector("[data-n]"); mk2.querySelectorAll("button").forEach((z) => (z.disabled = true)); n.textContent = "Saving…";
              try { const j = await post({ t: "qact", key: X.key, kind: "redo", from: fx.id, ans: a.id, cls: X.b.cls, name: X.b.name, lesson: X.c.lesson, title: X.c.title, ch: X.v.id, k, label: fx.label || (el.querySelector("p b") || {}).textContent || k, q: fx.q || el.dataset.q || "", a: fx.a || el.dataset.a || "", text: mk2.querySelector("input").value.trim() }); if (!j.ok) throw new Error(j.error || "no");
                a.status = "marked"; fx.status = "relearn"; box.querySelector("p:last-of-type").innerHTML = `<b style="color:#0F3D45">↻ Sent to Relearn instead</b>`; mk2.remove(); try { window.dispatchEvent(new Event("sd-marked")); } catch (e) { /* only the staff page listens */ } }
              catch (e) { mk2.querySelectorAll("button").forEach((z) => (z.disabled = false)); n.textContent = "Couldn't save. Is the new Code.gs deployed?"; } });
            mk2.querySelectorAll("[data-r]").forEach((bt) => bt.addEventListener("click", async () => { const right = bt.dataset.r === "1", txt = mk2.querySelector("input").value.trim(), n = mk2.querySelector("[data-n]"); mk2.querySelectorAll("button").forEach((z) => (z.disabled = true)); n.textContent = "Saving…";
              try { const j = await post({ t: "qact", key: X.key, kind: "fixmark", cls: X.b.cls, name: X.b.name, lesson: X.c.lesson, k, of: fx.id, ans: a.id, right, text: txt, q: fx.q || el.dataset.q || "", a: fx.a || el.dataset.a || "" }); if (!j.ok) throw new Error(j.error || "no");
                a.status = "marked"; (X.c.qf = X.c.qf || []).push({ kind: "fixmark", ch: fx.id, id: "local" + Date.now(), status: right ? "right" : "wrong", text: txt, at: Date.now(), k, lesson: X.c.lesson });
                box.querySelector("p:last-of-type").innerHTML = (right ? `<b style="color:#1E6B45">✓ Marked right</b>` : `<b style="color:#A3261C">✗ Not yet</b>`) + (txt ? ` · ${E(txt)}` : ""); mk2.remove(); try { window.dispatchEvent(new Event("sd-marked")); } catch (e) { /* only the staff page listens */ } }
              catch (e) { mk2.querySelectorAll("button").forEach((z) => (z.disabled = false)); n.textContent = "Couldn't save. Try again."; } })); } }); });
      rows.filter((x) => x.kind === "reply" && x.k === k).sort((a, b) => a.at - b.at).forEach((r) => { const seen = rows.filter((y) => y.kind === "replyseen" && y.ch === r.id).sort((a, b) => a.at - b.at).pop(), box = doc.createElement("div"); box.className = "qt-later qt-reply";
        const pic = r.ink && r.ink.length > 2 ? inkImg(r.ink, 640) : "";
        box.innerHTML = `<h4>${X.staff ? "Their reply" : "Your reply"} · ${E(day(r.at))}</h4>${pic ? `<img src="${pic}" alt="What they wrote back" style="max-width:100%;width:520px;border:1px solid #ccc">` : ""}${r.text ? `<p style="margin:6px 0 0">${E(r.text)}</p>` : ""}
          <p style="margin:4px 0 0">${seen || r.status === "seen" ? `<b style="color:#1E6B45">✓ Read by the teacher</b>${seen && seen.text ? ` · ${E(seen.text)}` : ""}` : X.staff && !X.print ? `<button type="button" class="qt-seen" data-seen="${E(r.id)}">✓ Seen</button>` : `<span style="color:#3E5A60">Sent to the teacher</span>`}</p>`;
        el.appendChild(box); const sb = box.querySelector("[data-seen]");
        if (sb) sb.addEventListener("click", async () => { sb.disabled = true; sb.textContent = "Saving…"; try { const j = await post({ t: "qact", key: X.key, kind: "replyseen", cls: X.b.cls, name: X.b.name, lesson: X.c.lesson, k, of: r.id, ch: r.id, text: "" }); if (!j.ok) throw new Error(); r.status = "seen"; sb.outerHTML = `<b style="color:#1E6B45">✓ Read</b>`; } catch (e) { sb.disabled = false; sb.textContent = "Couldn't save. Try again"; } }); });
      const done = mine.filter((x) => ACTED[x.kind]);
      if (done.length && !X.staff) { const d = doc.createElement("div"); d.innerHTML = done.map((x) => `<span class="qt-done">${E(ACTED[x.kind].slice(2))} · ${E(day(x.at))}</span>`).join(""); el.appendChild(d); }
      if (X.flash && X.flash.k === k) { const f = doc.createElement("div"); f.className = "qt-flash"; f.setAttribute("role", "status"); f.textContent = FLASH[X.flash.kind] || "✓ Saved."; el.appendChild(f); }
      if (!X.staff) return;
      { const sq = (((X.v && X.v.stats) || X.c.stats || {}).qs || []).find((x) => x.k === k), cp = X.c.cs && X.c.cs.q ? X.c.cs.q[k] : undefined, quick = sq && sq.r && sq.r !== 1 && sq.g !== null && sq.g !== undefined && sq.g >= 0 && sq.g < 10;
        if (cp !== undefined || quick) { const ln = doc.createElement("div"); ln.className = "qt-cls"; ln.innerHTML = [cp !== undefined ? `Class: ${cp}% right first time` : "", quick ? `<b>Answered ${sq.g} s after the one before</b>` : ""].filter(Boolean).join(" · "); const p0 = el.querySelector("p"); if (p0) p0.after(ln); else el.prepend(ln); } }
      const has = (kd) => done.some((x) => x.kind === kd), bar = doc.createElement("div"); bar.className = "qt-bar";
      bar.innerHTML = `<button type="button" class="main" data-a="fb">✎ ${fbs.length ? "More feedback on their working" : "Feedback on their working"}</button>${[["fix", "Fix it: same question", "They do this exact question again with working. You mark it."], ["redo", "Relearn it: new numbers", "Back into the lesson with the examples. Marks itself. Side by side in their book."], ["ok", "Fine as it is", ""]].map(([kd, l, tip]) => has(kd) ? `<button type="button" disabled>${ACTED[kd]}</button>` : `<button type="button" data-a="${kd}"${tip ? ` title="${tip}"` : ""}>${l}</button>`).join("")}`;
      el.appendChild(bar); const label = (el.querySelector("p b") || {}).textContent || k;
      bar.querySelectorAll("[data-a]").forEach((bt) => bt.addEventListener("click", () => X.onAct(bt.dataset.a, { k, label, q: el.dataset.q || "", a: el.dataset.a || "", img: img && (img.dataset.orig || img.getAttribute("src")), el, bt })));
    });
    if (rehomed) jobs.push(rehomed); await Promise.all(jobs);
    if (!X.print) try { screenLook(doc, X); } catch (e) { console.error(e); } // on screen: the agreed layout (the PDF keeps the printed one)
    const go = X.flash ? X.flash.k : X.focusK, tgt = go && doc.querySelector(`[data-k="${String(go).replace(/"/g, "")}"]`);
    if (tgt) { const d = tgt.closest("details"); if (d) d.open = true; if (X.focusK && !X.flash) { tgt.style.outline = "3px solid #F2B33D"; tgt.style.outlineOffset = "4px"; } }
    return tgt;
  }

  // ---- on screen, the hand-in laid out as agreed on the design canvas: one row per part that reads while closed
  // (a dot per question, right first time against the class, time, what needs the teacher, one line on what went wrong),
  // and inside a part, each question with its number and dot, the tries as chips, the working beside them, the actions under ----
  const FONTS = () => { try { return [...document.styleSheets].flatMap((x) => { try { return [...x.cssRules]; } catch (e) { return []; } }).filter((r) => r.type === 5).map((r) => r.cssText).join("\n"); } catch (e) { return ""; } };
  const ORD = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  const secs = (x) => x < 60 ? `${Math.max(1, Math.round(x))} s` : `${Math.floor(x / 60)} min${Math.round(x % 60) ? ` ${Math.round(x % 60)} s` : ""}`;
  const DOTK = (d) => d.put ? ["rf", "Put right later", "✓"] : d.r === 1 ? ["r1", "Right first time", ""] : d.r === 2 ? ["r2", `Right after ${d.n || 2} tries`, String(Math.min(d.n || 2, 9))] : d.r === 3 ? ["r3", "Not right", "×"] : ["r0", "Not answered", ""];
  const dotHTML = (d) => { const [k, t, x] = DOTK(d); return `<span class="sx-d ${k}" title="${E((d.l ? d.l + ": " : "") + t)}">${x}</span>`; };
  function screenLook(doc, X) {
    const st = (X.v && X.v.stats) || X.c.stats || {}, cs = X.staff ? X.c.cs : null, rows = X.c.qf || [];
    const fixRight = new Set(rows.filter((x) => x.kind === "fixmark" && x.status === "right").map((x) => x.ch)), putRight = new Set(rows.filter((x) => x.kind === "fix" && fixRight.has(x.id)).map((x) => x.k));
    const acted = new Set(rows.filter((x) => ["fb", "fix", "redo", "ok", "done"].includes(x.kind)).map((x) => x.k));
    const sty = doc.createElement("style"); sty.textContent = FONTS() + `
body.sx{margin:0;background:transparent;font-family:"IBM Plex Sans",system-ui,sans-serif;font-size:15px;color:#0B1F24}
.sx-qh{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin:0 0 10px}.sx-qh h2{margin:0;font:600 20px Lexend,"IBM Plex Sans",sans-serif}.sx-qh .sp{flex:1}
.sx-qh button,.sx-btn{min-height:40px;padding:0 14px;border-radius:8px;border:1.5px solid #0F3D45;background:#fff;color:#0F3D45;font:600 14px "IBM Plex Sans",sans-serif;cursor:pointer}.sx-qh button:hover,.sx-btn:hover{background:#E7F0F1}
.sx-key{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:12.5px;color:#33464B;margin:0 0 10px}.sx-key>span{display:flex;align-items:center;gap:6px}
.sx-cols{display:flex;flex-wrap:wrap;gap:10px 18px;padding:0 18px;margin:0 0 10px;font-size:12px;color:#4F6267}
.sx-d{width:18px;height:18px;border-radius:9px;box-sizing:border-box;flex:none;display:inline-flex;align-items:center;justify-content:center;font:700 11px "IBM Plex Sans",sans-serif;line-height:1}
.sx-d.r1{background:#0F3D45}.sx-d.r2{border:2px solid #0F3D45;color:#0F3D45}.sx-d.r3{background:#B0362A;color:#fff}.sx-d.rf{background:#F2B33D;color:#0B1F24}.sx-d.r0{border:2px dashed #8A9CA0}
.c1{flex:1 1 280px;min-width:0}.c2{flex:1 1 200px;min-width:0}.c3{width:108px}.c4{width:84px}.c5{width:172px;text-align:right}
details.qt-part{border:1px solid #DCE3E5;border-radius:10px;margin:0 0 10px;padding:0;background:#fff}details.qt-part[open]{border-color:#0F3D45}
details.qt-part>summary{display:flex;flex-direction:column;align-items:stretch;text-align:left;gap:8px;padding:14px 18px;margin:0;border:0;font:inherit;cursor:pointer;list-style:none}details.qt-part>summary::before,details.qt-part[open]>summary::before{content:none;display:none}details.qt-part[open]>summary{border-bottom:1px solid #E6EDEE;margin:0}
.sx-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px;width:100%}
.sx-t{display:flex;align-items:center;gap:10px}.sx-t svg{flex:none;transition:transform .15s}details[open]>summary .sx-t svg{transform:rotate(90deg)}.sx-t b{display:block;font:600 16.5px Lexend,"IBM Plex Sans",sans-serif;color:#0B1F24}.sx-t small{display:block;font-size:12.5px;color:#4F6267}
.sx-dots{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.sx-none{font-size:13px;color:#4F6267}
.sx-n{display:flex;flex-direction:column}.sx-n b{font-size:15px;font-weight:600}.sx-n small{font-size:12px;color:#4F6267}.sx-n.low b{color:#B0362A}
.sx-tags{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}.sx-tag{font-size:12.5px;font-weight:600;padding:3px 9px;border-radius:999px;background:#FDF3DC;color:#7A5000;white-space:nowrap}.sx-tag.bad{background:#FBE9E6;color:#B0362A}
.sx-line{font-size:13.5px;line-height:1.45;color:#33464B;padding-left:24px}
.sx-body{padding:0 18px 4px}.sx-ask{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 0;border-bottom:1px solid #E6EDEE;font-size:14px;color:#33464B}.sx-ask .qt-ask{min-height:40px;padding:0 14px;border-radius:8px;border:1.5px solid #0F3D45;background:#fff;color:#0F3D45;font:600 14px "IBM Plex Sans",sans-serif;cursor:pointer}
.sx-q{display:grid;grid-template-columns:34px minmax(0,1fr);column-gap:12px;padding:16px 0;border-top:1px solid #E6EDEE;margin:0!important;border-radius:0!important;border-left:0!important;border-right:0!important;border-bottom:0!important}.sx-body>.sx-q:first-child,.sx-ask+.sx-q{border-top:0}
.sx-q.sx-hl{background:#FFF8E6}
.sx-g{display:flex;flex-direction:column;align-items:center;gap:6px;padding-top:2px}.sx-g span:first-child{font-size:12.5px;color:#4F6267}
.sx-m{display:flex;flex-direction:column;gap:10px;min-width:0}
.sx-top{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 14px}.sx-top .qq{flex:1 1 360px;font-size:15px;line-height:1.45}.sx-top .lbl{display:block;font-size:12px;color:#4F6267;margin-bottom:2px}.sx-cl{font-size:12.5px;color:#4F6267}.sx-quick{font-size:12.5px;font-weight:600;padding:3px 9px;border-radius:999px;background:#FBE9E6;color:#B0362A;white-space:nowrap}
.sx-w{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start}.sx-pic{flex:none;width:210px}.sx-pic img{width:210px!important;max-width:100%!important;height:auto;border:1px solid #DCE3E5!important;border-radius:8px;display:block;cursor:zoom-in;background:#fff}.sx-pic.big{width:100%}.sx-pic.big img{width:100%!important;max-width:640px!important;cursor:zoom-out}
.sx-r{flex:1 1 320px;display:flex;flex-direction:column;gap:10px;min-width:0}
.sx-chips{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.sx-chip{display:flex;align-items:baseline;gap:6px;padding:4px 10px;border-radius:6px;background:#FBE9E6;font-size:13px}.sx-chip.ok{background:#E6F4EC}.sx-chip .o{color:#4F6267}.sx-chip .a{font-weight:600;font-size:16px;line-height:1.1;color:#1F3E8F}.sx-chip .m{color:#B0362A;font-weight:700}.sx-chip.ok .m{color:#1F6B45}.sx-chip .s{color:#4F6267}.sx-arr{color:#8A9CA0}
.sx-note{font-size:13.5px;color:#33464B}.sx-note p{margin:0}.sx-note table{border-collapse:collapse;width:100%;font-size:13px}.sx-note td,.sx-note th{border:1px solid #DCE3E5!important;padding:4px 8px!important}
.sx-r .qt-bar{margin:0;gap:8px}.sx-r .qt-bar button{min-height:40px;padding:0 12px;border-radius:8px;border:1.5px solid #0F3D45;background:#fff;color:#0F3D45;font:600 13px "IBM Plex Sans",sans-serif}.sx-r .qt-bar button.main{background:#fff;color:#0F3D45}.sx-r .qt-bar button:disabled{background:#1E6B45;border-color:#1E6B45;color:#fff;opacity:1}
.sx-r .qt-fb{margin:0;border-radius:0 6px 6px 0;font-size:14px}.sx-r .qt-later{margin:0}.sx-r .qt-flash{margin:0}.sx-r .qt-done{margin:0 6px 0 0}
.sx-old{padding:12px 0;font-size:14px;color:#4F6267}`;
    doc.head.appendChild(sty); doc.body.classList.add("sx");
    // the printed introduction is for the PDF: on screen the lesson card above says it
    const first = doc.querySelector("details.qt-part"); if (first) { let n = first.previousSibling; while (n) { const pv = n.previousSibling; if (n.nodeType !== 1 || /^(P|H2|DIV)$/.test(n.tagName)) n.remove(); n = pv; } }
    const parts = [...doc.querySelectorAll("details.qt-part")]; if (!parts.length) return;
    const head = doc.createElement("div"); head.innerHTML = `<div class="sx-qh"><h2>Question by question</h2><span class="sp"></span><button type="button" data-f="1">Open every part</button>${parts.some((d) => d.classList.contains("qt-bad")) ? `<button type="button" data-f="m">Open only parts with mistakes</button>` : ""}</div>
      <div class="sx-key">${[{ r: 1 }, { r: 2, n: 2 }, { r: 3 }, { put: 1 }, { r: 0 }].map((d) => `<span>${dotHTML(d)}<span>${DOTK(d)[1]}</span></span>`).join("")}</div>
      <div class="sx-cols"><span class="c1">Part</span><span class="c2">Each question, in order</span><span class="c3">Right first time</span>${X.staff ? `<span class="c4">Time</span><span class="c5">Needs you</span>` : ""}</div>`;
    first.parentNode.insertBefore(head, first);
    const allBtn = head.querySelector('[data-f="1"]');
    const setAll = () => { allBtn.textContent = parts.every((d) => d.open) ? "Close every part" : "Open every part"; };
    head.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => { const m = b.dataset.f === "m", close = !m && parts.every((d) => d.open); parts.forEach((d) => (d.open = m ? d.classList.contains("qt-bad") : !close)); setAll(); if (X.fit) X.fit(); }));
    doc.addEventListener("toggle", setAll, true);
    const CHEV = `<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M5 3 L9 7 L5 11" fill="none" stroke="#0F3D45" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;
    parts.forEach((d) => {
      const sm = d.querySelector("summary"), tEl = sm.querySelector(".qt-st"), title = ((tEl || sm).textContent || "").trim(), part = PARTOF(title), sec = SECOF(part);
      const ask = sm.querySelector(".qt-ask"), flash = d.querySelector(":scope > .qt-flash"), meta = sm.querySelector(".qt-meta"), state = meta && meta.classList.contains("no") ? meta.textContent : "";
      // the dots: multiple choice and the hinge first (they come first in the lesson), then each answer-box question
      let dots = sec ? qsIn(st, sec).map((x) => ({ r: x.r || 0, n: x.n, l: x.l, put: putRight.has(x.k), k: x.k, x })) : [];
      const lo = /^p(\d+)$/.exec(part); if (lo) (st.mc || []).filter((m) => m.lo === +lo[1] && m.kind === "hinge").forEach((m) => { // the hinge isn't in the question list: it goes after the multiple choice
        const at = dots.map((x) => /^mc/.test(x.k || "")).lastIndexOf(true) + 1; dots.splice(at, 0, { r: m.ok ? 1 : m.last === m.ans ? 2 : 3, n: 2, l: "Hinge", mc: m }); });
      if (part === "q:kwmatch") { const tb = d.querySelector("table"); if (tb) dots = [...tb.querySelectorAll("tr")].slice(1).map((tr) => { const c = tr.cells[tr.cells.length - 1], ok = /✓/.test(c ? c.textContent : ""); return { r: ok ? 1 : 3, l: ((tr.cells[0] || {}).textContent || "").trim() }; }); }
      const tried = dots.filter((x) => x.r), f = dots.filter((x) => x.r === 1).length, n = dots.length, qOnly = dots.filter((x) => x.x).map((x) => x.x);
      const cf = cs && cs.sec && sec ? cs.sec[sec] : null, hasMc = dots.some((x) => x.mc), m = qOnly.length ? mins(qOnly) : null;
      const clsTxt = cf ? (hasMc || cf.q !== n ? `Class ${Math.round((100 * cf.f) / (cf.q || 1))}%` : `Class ${r1(cf.f)} of ${cf.q}`) : "", lowF = cf && n && f / n < cf.f / (cf.q || 1) - 0.15;
      const tags = []; if (X.staff) {
        if (state) tags.push(["bad", state === "Not started" ? "Not started" : state]);
        if (lo && (st.mc || []).some((mm) => mm.lo === +lo[1] && mm.kind === "hinge" && !mm.ok)) tags.push(["bad", "Hinge wrong"]);
        if (part === "practice") { const k = qOnly.filter((x) => x.r === 3 && !acted.has(x.k)).length; if (k) tags.push(["", `${k} to mark`]); }
        const ks = new Set(qOnly.map((x) => x.k)), fixes = rows.filter((x) => x.kind === "fix" && ks.has(x.k)).map((x) => x.id), w = rows.filter((x) => x.kind === "fixans" && x.status === "waiting" && fixes.includes(x.ch)).length; if (w) tags.push(["", `${w} fix${w === 1 ? "" : "es"} waiting`]); }
      const sub = part === "donow" ? (n ? `${["", "One question", "Two questions", "Three questions", "Four questions", "Five questions"][n] || n + " questions"} from earlier topics` : "") : lo ? `Part ${lo[1]}` : part === "practice" ? [...new Set([...d.querySelectorAll("[data-k^='tp-']")].map((e) => (e.dataset.k.match(/^tp-([a-z]+)/) || [])[1]).filter(Boolean))].map((t, i) => (i ? t : cap(t))).join(", then ") : "";
      const pics = d.querySelectorAll("img").length, line = X.staff && qOnly.length ? partLine(part, qOnly, st) : "";
      sm.innerHTML = `<div class="sx-row"><div class="sx-t c1">${CHEV}<div><b>${E(title)}</b>${sub ? `<small>${E(sub)}</small>` : ""}</div></div>
        <div class="c2">${n ? `<div class="sx-dots" aria-label="Each question, in order">${dots.map(dotHTML).join("")}</div>` : `<span class="sx-none">${state ? "Nothing done" : "No questions"}</span>`}</div>
        <div class="sx-n c3${lowF ? " low" : ""}">${n ? `<b>${f} of ${n}</b>${clsTxt ? `<small>${clsTxt}</small>` : ""}` : pics ? `<b>${pics} picture${pics === 1 ? "" : "s"}</b>` : ""}</div>
        ${X.staff ? `<div class="sx-n c4${cf && cf.m && m && m > cf.m * 1.4 ? " low" : ""}">${m ? `<b>${m} min</b>${cf && cf.m ? `<small>Class ${Math.round(cf.m)} min</small>` : ""}` : ""}</div><div class="sx-tags c5">${tags.map(([k, t]) => `<span class="sx-tag ${k}">${E(t)}</span>`).join("")}</div>` : ""}</div>${line ? `<div class="sx-line">${E(line)}</div>` : ""}`;
      // the part's contents: the finish button first, then each question
      const body = doc.createElement("div"); body.className = "sx-body"; [...d.childNodes].filter((x) => x !== sm).forEach((x) => body.appendChild(x)); d.appendChild(body);
      if (ask) { const a = doc.createElement("div"); a.className = "sx-ask"; a.innerHTML = `<span>${state ? `${E(state)}.` : ""} What they've done so far stays.</span>`; a.appendChild(ask); body.prepend(a); }
      if (flash) body.prepend(flash);
      let i = 0; [...body.children].forEach((el) => { if (el.tagName !== "DIV" || el.classList.contains("sx-ask") || el.classList.contains("qt-flash") || !el.querySelector(":scope > p > b")) return; i++; shapeQ(doc, el, i, X, st, putRight); });
      body.querySelectorAll(":scope > p").forEach((p) => p.classList.add("sx-old"));
    });
  }
  function shapeQ(doc, el, i, X, st, putRight) { // one question, laid out as on the design
    const k = el.dataset.k || "", sq = k ? (st.qs || []).find((x) => x.k === k) : null, tl = el.querySelector(":scope > p"), label = ((tl.querySelector("b") || {}).textContent || "").trim();
    const mcm = !k && /Multiple choice (\d+)/.exec(label), lo = (label.match(/^L\.O\.(\d+)/) || [])[1], mc = mcm && (st.mc || []).find((m) => m.kind === "mc" && m.n === +mcm[1] && m.lo === +lo);
    const dot = sq ? { r: sq.r || 0, n: sq.n, put: putRight.has(k) } : mc ? { r: mc.ok ? 1 : mc.last === mc.ans ? 2 : 3, n: 2 } : null;
    const result = tl.cloneNode(true); result.querySelector("b").remove(); const resTxt = (result.textContent || "").replace(/^\s*·\s*/, "").trim();
    const kids = [...el.children].filter((x) => x !== tl), qp = kids.find((x) => x.tagName === "P" && !x.querySelector("span") && (x.textContent || "").trim()), tb = el.querySelector(":scope > table");
    const work = kids.find((x) => x.tagName === "DIV" && x.querySelector(":scope > img")), img = work && work.querySelector("img");
    const later = kids.filter((x) => x.classList && (x.classList.contains("qt-fb") || x.classList.contains("qt-later") || x.classList.contains("qt-flash") || (x.tagName === "DIV" && x.querySelector(".qt-done")))), bar = el.querySelector(":scope > .qt-bar"), cls = el.querySelector(".qt-cls");
    const rest = kids.filter((x) => x !== qp && x !== tb && x !== work && x !== bar && x !== cls && !later.includes(x));
    // the tries, as chips: what they put, right or not, and how long it took
    let chips = ""; if (tb) { const hd = [...tb.rows[0].cells].map((c) => c.textContent.trim()), ti = hd.indexOf("Time"), ts = String(el.dataset.ts || "").split(",").filter(Boolean).map(Number);
      chips = [...tb.rows].slice(1).map((tr, j) => { const c = [...tr.cells], mk = c[c.length - 1], ok = /✓/.test(mk.textContent), ans = c[c.length - 2], from = +((c[0].textContent.match(/^(\d+)/) || [])[1] || j + 1);
        const dur = ts.length > j ? (j ? (ts[j] - ts[j - 1]) / 1000 : sq && sq.g !== null && sq.g !== undefined && sq.g >= 0 && sq.g < 3600 ? sq.g : null) : null, tm = dur !== null && dur >= 0 ? secs(dur) : ti >= 0 ? c[ti].textContent.trim() : "";
        return `${j ? `<span class="sx-arr" aria-hidden="true">›</span>` : ""}<span class="sx-chip${ok ? " ok" : ""}"><span class="o">${ORD(hd[0] === "Check" ? from : j + 1)}</span><span class="a">${ans.innerHTML}</span><span class="m">${ok ? "✓" : "×"}</span>${tm ? `<span class="s">${E(tm)}</span>` : ""}</span>`; }).join(""); }
    const cp = X.staff && X.c.cs && X.c.cs.q && k ? X.c.cs.q[k] : undefined, quick = X.staff && sq && sq.r && sq.r !== 1 && sq.g !== null && sq.g !== undefined && sq.g >= 0 && sq.g < 10;
    const sim = /similar question/.test(label) ? label.replace(/^.*?·\s*/, "") : "";
    if (tb && tb.rows.length > 1 && dot && !dot.put) { const oks = [...tb.rows].slice(1).map((tr) => /✓/.test(tr.cells[tr.cells.length - 1].textContent)), firstN = +(((tb.rows[1].cells[0] || {}).textContent || "").match(/^\d+[–-](\d+)/) || [])[1] || 0; // the dot says what the tries beside it say
      const at = oks.indexOf(true); dot.r = at === 0 && !firstN ? 1 : at >= 0 ? 2 : 3; if (dot.r === 2) dot.n = Math.max(dot.n || 0, at + 1); }
    const g = doc.createElement("div"); g.className = "sx-g"; g.title = label; g.innerHTML = `<span>${i}</span>${dot ? dotHTML(dot) : ""}`;
    const m = doc.createElement("div"); m.className = "sx-m";
    m.innerHTML = `<div class="sx-top"><span class="qq">${sim ? `<span class="lbl">${E(sim)}</span>` : ""}${qp ? qp.innerHTML : `<b>${E(label.replace(/^.*?·\s*/, ""))}</b>`}</span>${cp !== undefined ? `<span class="sx-cl">Class: ${cp}% first time</span>` : ""}${quick ? `<span class="sx-quick">Answered in ${sq.g} s</span>` : ""}</div><div class="sx-w"></div>`;
    const w = m.querySelector(".sx-w"); if (img) { const pc = doc.createElement("div"); pc.className = "sx-pic"; pc.appendChild(img); img.title = "Click to see it bigger"; img.addEventListener("click", () => { pc.classList.toggle("big"); if (X.fit) X.fit(); }); w.appendChild(pc); }
    const r = doc.createElement("div"); r.className = "sx-r"; w.appendChild(r);
    if (chips) r.insertAdjacentHTML("beforeend", `<div class="sx-chips">${chips}</div>`);
    if (!chips && resTxt) r.insertAdjacentHTML("beforeend", `<div class="sx-note">${result.innerHTML.replace(/^\s*·\s*/, "")}</div>`);
    rest.forEach((x) => { const nt = doc.createElement("div"); nt.className = "sx-note"; nt.appendChild(x); r.appendChild(nt); });
    later.forEach((x) => r.appendChild(x)); if (bar) r.appendChild(bar);
    if (cls) cls.remove(); if (qp) qp.remove(); if (tb) tb.remove(); if (work) work.remove(); tl.remove();
    el.removeAttribute("style"); el.classList.add("sx-q"); el.prepend(g); el.appendChild(m);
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
  // older hand-ins listed some questions' working under "Other working", with no question: move each to its own part, under its question, titled and with the question's words
  const SUPM = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻", "−": "⁻", "+": "⁺", "n": "ⁿ", "(": "⁽", ")": "⁾" };
  function mathPlain(x) { let s = String(x);
    for (let i = 0; i < 4; i++) s = s.replace(/\\[td]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (m, a, b) => `${a.length > 1 ? "(" + a + ")" : a}/${b.length > 1 ? "(" + b + ")" : b}`);
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, "√($1)").replace(/\^\{([^{}]*)\}|\^(.)/g, (m, a, b) => [...(a !== undefined ? a : b)].map((c) => SUPM[c] || c).join("")).replace(/_\{([^{}]*)\}/g, "$1").replace(/\\(text|mathrm|mathbf|textbf|operatorname|mathit)\{([^{}]*)\}/g, "$2")
      .replace(/\\times/g, "×").replace(/\\div/g, "÷").replace(/\\cdot/g, "·").replace(/\\pm/g, "±").replace(/\\leq?\b/g, "≤").replace(/\\geq?\b/g, "≥").replace(/\\neq/g, "≠").replace(/\\approx/g, "≈").replace(/\\pi/g, "π").replace(/\\lt/g, "<").replace(/\\gt/g, ">")
      .replace(/\\(left|right|quad|qquad)/g, " ").replace(/\\[,;!]/g, " ").replace(/\{,\}/g, ",").replace(/\\%/g, "%").replace(/\\[a-zA-Z]+/g, "").replace(/[{}]/g, "").replace(/(^|[^a-z])-/gi, "$1−");
    return s.replace(/\s+/g, " ").trim(); }
  const texPlain = (t) => String(t == null ? "" : t).replace(/\$\$?([^$]+)\$\$?/g, (m, x) => mathPlain(x)).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const TIERS = { bronze: 0, silver: 1, gold: 2, green: 0, yellow: 1, red: 2 }, cap = (t) => t[0].toUpperCase() + t.slice(1);
  function whereOf(k) { let m; // the part a question belongs to, its title, and its place in that part
    if ((m = k.match(/^tp-(bronze|silver|gold)-(\d+)(?:~c(\d+))?$/))) return { part: /^Practice/, fam: "tp-", ord: TIERS[m[1]] * 1e4 + +m[2] * 100 + +(m[3] || 0), title: `Practice · ${cap(m[1])} Q${+m[2] + 1}${m[3] ? ` · similar question ${m[3]}` : ""}`, sim: !!m[3] };
    if ((m = k.match(/^a(\d+)-(green|yellow|red)-(\d+)(?:~(\d+))?$/))) return { part: new RegExp(`^L\\.O\\.${+m[1] + 1}(?!\\d)`), fam: `a${m[1]}-`, ord: TIERS[m[2]] * 1e4 + +m[3] * 100 + +(m[4] || 0), title: `L.O.${+m[1] + 1} · Activity Q${TIERS[m[2]] * 3 + +m[3] + 1} (${m[2]})${m[4] ? ` · similar question ${+m[4] + 1} (new numbers)` : ""}`, sim: !!m[4] };
    if ((m = k.match(/^exA(\d+)$/))) return { part: /^Exit ticket A/, fam: "exA", ord: +m[1], title: `Exit ticket A · Q${+m[1] + 1}` };
    return null; }
  function rehome(doc, lesson) {
    const oh = [...doc.querySelectorAll("h3")].find((h) => /^Other working/.test((h.textContent || "").trim())); if (!oh) return null;
    const stop = (n) => !n || (n.nodeType === 1 && (n.tagName === "H3" || n.tagName === "H2")), strays = [];
    for (let n = oh.nextElementSibling; !stop(n); n = n.nextElementSibling) strays.push(n);
    const asks = [];
    strays.forEach((el) => { const b = el.querySelector("p > b:first-child"); let k = el.dataset.k || ""; if (!k && b) { const t = (b.textContent || "").trim(), m = t.match(/^(tp-(?:bronze|silver|gold)-\d+(?:~c\d+)?|a\d+-(?:green|yellow|red)-\d+(?:~\d+)?|exA\d+)$/); if (m) k = m[1];
        else { const m2 = t.match(/^Practice · (Bronze|Silver|Gold) Q(\d+)(?: · similar question (\d+))?/); if (m2) k = `tp-${m2[1].toLowerCase()}-${+m2[2] - 1}${m2[3] ? `~c${m2[3]}` : ""}`; } }
      const W = k && whereOf(k); if (!W) return; const h = [...doc.querySelectorAll("h3")].find((x) => x !== oh && W.part.test((x.textContent || "").trim())); if (!h) return;
      const inPart = []; for (let n = h.nextElementSibling; !stop(n); n = n.nextElementSibling) inPart.push(n);
      const fam = inPart.filter((x) => x.dataset && x.dataset.k && x.dataset.k.startsWith(W.fam) && whereOf(x.dataset.k)), before = fam.filter((x) => whereOf(x.dataset.k).ord <= W.ord).pop();
      let at = null; // insert before this (null: end of the part)
      if (before) { at = before.nextElementSibling; while (!stop(at) && !at.dataset.k && at.tagName === "P" && /right in a row|Run finished/.test(at.textContent || "")) at = at.nextElementSibling; }
      else { at = fam.find((x) => whereOf(x.dataset.k).ord > W.ord) || inPart.find((x) => x.dataset && /^prob/.test(x.dataset.k || "")) || inPart.find((x) => x.tagName === "P" && /^Not attempted/.test((x.textContent || "").trim())) || null; }
      if (stop(at)) at = null;
      if (at) at.parentNode.insertBefore(el, at); else { const nx = inPart.length ? inPart[inPart.length - 1].nextSibling : h.nextSibling; h.parentNode.insertBefore(el, nx); }
      inPart.filter((x) => x.dataset && x.dataset.empty).forEach((x) => x.remove());
      el.dataset.k = k; if (b) b.textContent = W.title;
      if (!el.dataset.q && b) { const qp = doc.createElement("p"); qp.setAttribute("style", "margin:2px 0 6px"); b.parentElement.after(qp);
        if (W.sim) qp.innerHTML = `<i style="color:#555">A similar question with new numbers. This hand-in didn't keep its wording.</i>`;
        else { qp.innerHTML = `<i style="color:#555">Loading the question…</i>`; asks.push((typeof HOME !== "undefined" && HOME.lessonQ ? HOME.lessonQ(lesson, k) : Promise.resolve(null)).catch(() => null).then((r) => {
          if (r && r.q) { const q = texPlain(r.q); qp.textContent = q; el.dataset.q = q.slice(0, 600); if (r.a && !el.dataset.a) el.dataset.a = texPlain(r.a).slice(0, 300); } else qp.innerHTML = `<i style="color:#555">The question's wording isn't in this hand-in.</i>`; })); } } });
    if (stop(oh.nextElementSibling)) oh.remove();
    return asks.length ? Promise.all(asks) : null;
  }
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
    const send = async (extra) => { if (kind === "fix") await qWords(Q, X.c.lesson); const j = await post(Object.assign({ t: "qact", key: X.q.key, cls: X.b.cls, name: X.b.name, lesson: X.c.lesson, title: X.c.title, ch: X.v.id, k: Q.k, label: Q.label, q: Q.q, a: Q.a, kind }, extra || {})); if (!j.ok) throw new Error(j.error || "no"); X.c.qf = j.qf || X.c.qf; if (FIN && FIN.acted) try { FIN.acted(X.b.cls, X.b.name, X.c.lesson, Q.k, kind); } catch (e) { /* the list catches up on refresh */ } X.c._flash = { k: Q.k, kind }; return j; };
    if (kind !== "fb") { const was = Q.bt.textContent; Q.bt.disabled = true; Q.bt.textContent = "Sending…"; try { await send(); X.redraw(); } catch (e) { Q.bt.disabled = false; Q.bt.textContent = e.message === "old-script" || e.message === "no" ? "Couldn't save: is the new Code.gs deployed?" : "Couldn't save. Try again"; setTimeout(() => { Q.bt.textContent = was; }, 5000); } return; }
    // feedback: write on their notepad page in green, and type a comment
    const ov = document.createElement("div"); ov.className = "qt-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Feedback on their working");
    ov.innerHTML = `<div class="qt-win"><div class="qt-head"><b>Feedback · ${E(Q.label)}</b><span class="sp"></span><button type="button" data-x>Cancel</button></div>${Q.q ? `<p class="qt-q">${E(Q.q)}</p>` : ""}
      <div data-pad></div><label class="qt-l" for="qt-t">Comment</label><textarea id="qt-t" rows="3" placeholder="What did they do well? What should they do next?"></textarea>
      <div class="qt-foot"><span class="qt-n" data-n></span><span class="sp"></span><button type="button" class="go" data-save>Send feedback</button></div></div>`;
    document.body.appendChild(ov); const host = ov.querySelector("[data-pad]"), note = ov.querySelector("[data-n]"); let pad = null;
    if (typeof PAD !== "undefined" && PAD.mount) pad = PAD.mount(host, { img: Q.img || null, set: PAD.fromStats ? PAD.fromStats(X.c.stats) : null, pens: [["#1E8E3E", "Green"], ["#0B6B2B", "Dark green"], ["#C62828", "Red"]] }); else host.remove();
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
  return { shelf, mine, book, home, forgot, question, admin, setFinish: (f) => { FIN = f; }, api: { get, post, overlay, key: tkey } };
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
