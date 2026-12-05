  // ---- one board on screen. role: "t" (teacher) or "s" (student) ----
  // Every board is a session with one or more students. Each person writes on their own layer:
  //   "t"      the teacher's writing that every student on the board sees
  //   "p:<id>" the teacher's writing on one student's board only
  //   "s:<id>" a student's writing (in "copy" mode only that student and the teacher see it; in "collab" mode everyone does)
  //   "o"      the paper and the grids, dot paper and tables (teacher only)
  // io: { send(layer, data) → { ok, at }, poll(since) → { ok, on, mode, n, me, mem, now, L: { layer: "at|data" } } }
  // opts: { mode, members: [{ id, name, cls }], ctl: { setMode, add, remove, wipe }, onEnd, onHide, onMin }
  function open(role, title, io, opts = {}) {
    const T = role === "t";
    const S = { paper: "squared", objs: [], L: {} };
    let me = "", mode = opts.mode || "copy", members = opts.members || [], view = "", target = "t";
    let pen = (T ? TPEN : SPEN)[T ? 1 : 0], size = 4, tool = "pen", cur = null, hist = [], sel = null, alive = true, pushT = {}, last = {}, since = 0, every = 1500;
    const seenAt = {}, wrote = new Set(), act = {}, dirty = new Set();
    let wipeSeen = "", objImg = null, allOpen = false;
    const lay = (n) => S.L[n] || (S.L[n] = []);
    const myLayer = () => (T ? target : "s:" + me);
    const nameOf = (id) => { const m = members.find((x) => x.id === id); return m ? m.name : String(id).split("|")[1] || id; };
    const first = (id) => esc(nameOf(id).split(" ")[0]);
    const ov = document.createElement("div"); ov.className = "sb-ov";
    ov.innerHTML = `<div class="sb-win" role="dialog" aria-label="Shared board"><div class="sb-head"><b data-title>${esc(title)}</b><span class="st" data-st>Connecting…</span><span data-hc></span>${T ? `<button type="button" data-min title="Hide the board and go back to the Live class. It stays open on the students' screens.">— Hide</button><button type="button" data-end>✕ End for everyone</button>` : `<button type="button" data-hide>✕ Close</button>`}</div>
      <div class="sb-tools"><button type="button" data-t="pen" class="on">✏️ Pen</button><button type="button" data-t="rub">🧽 Rubber</button>${T ? `<button type="button" data-t="move">✋ Move / resize</button>` : ""}<button type="button" data-u>↶ Undo</button><button type="button" data-clr>🗑 Clear my writing</button>
        <span class="sep"></span><span data-sw></span>${T ? `<span class="sep"></span><button type="button" data-add="grid">➕ Coordinate grid</button><button type="button" data-add="sq">➕ Square dots</button><button type="button" data-add="iso">➕ Isometric dots</button><button type="button" data-add="table">➕ Table</button>` : ""}<span class="sep"></span><button type="button" data-set>⚙ Settings</button></div>
      <div class="sb-view" data-view></div>
      <div class="sb-body"><div class="sb-stage"><div class="sb-board"><canvas class="bg"></canvas><svg viewBox="0 0 ${BW} ${BH}" preserveAspectRatio="none"></svg><canvas class="ink"></canvas></div></div>${T ? `<aside class="sb-side" data-side hidden></aside>` : ""}</div></div>`;
    document.body.appendChild(ov);
    const q = (x) => ov.querySelector(x), board = q(".sb-board"), bg = q("canvas.bg"), ink = q("canvas.ink"), svg = q("svg"), stage = q(".sb-stage");
    const status = (t, c) => { q("[data-st]").textContent = t; q("[data-st]").style.color = c || ""; };
    const liveMsg = () => (T ? (members.length === 1 ? "● Live on their screen" : `● Live on ${members.length} screens`) : "● Live with your teacher");
    let k = 1;
    function fit() { const r = stage.getBoundingClientRect(), sc = Math.max(0.05, Math.min((r.width - 16) / BW, (r.height - 16) / BH)); board.style.width = BW * sc + "px"; board.style.height = BH * sc + "px"; const d = window.devicePixelRatio || 1; k = sc * d; [bg, ink].forEach((c) => { c.width = BW * k; c.height = BH * k; }); drawAll(); }
    // which layers this screen shows, bottom to top
    function visible() {
      const out = ["t"];
      if (T) { if (mode === "collab") members.forEach((m) => out.push("s:" + m.id)); else if (view) out.push("s:" + view); if (view) out.push("p:" + view); }
      else { if (mode === "collab") Object.keys(S.L).forEach((n) => { if (n.startsWith("s:") && n !== "s:" + me) out.push(n); }); out.push("p:" + me, "s:" + me); }
      return out;
    }
    function drawAll() { paper(bg.getContext("2d"), S.paper, k); svg.innerHTML = S.objs.map((o) => objSVG(o, T && tool === "move" && sel === o.id)).join(""); inkDraw(); bindObjs(); }
    function inkDraw() { const c = ink.getContext("2d"); c.clearRect(0, 0, ink.width, ink.height); visible().forEach((n) => strokes(c, S.L[n], k)); if (cur) strokes(c, [cur], k); }
    const swatches = () => { q("[data-sw]").innerHTML = (T ? TPEN : SPEN).map((c) => `<button type="button" class="sw${c === pen ? " on" : ""}" data-pen="${c}" style="background:${c}" aria-label="Pen colour"></button>`).join(""); q("[data-sw]").querySelectorAll("[data-pen]").forEach((b) => (b.onclick = () => { pen = b.dataset.pen; if (tool !== "pen") setTool("pen"); swatches(); })); };
    function setTool(t) { tool = t; ov.querySelectorAll("[data-t]").forEach((b) => b.classList.toggle("on", b.dataset.t === t)); board.classList.toggle("moving", t === "move"); ink.style.pointerEvents = t === "move" ? "none" : "auto"; if (t !== "move") sel = null; drawAll(); }
    const pos = (e) => { const r = ink.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / r.width) * BW), Math.round(((e.clientY - r.top) / r.height) * BH)]; };
    const snap = () => { const n = myLayer(); hist.push(JSON.stringify({ n, m: lay(n), o: T ? S.objs : null, p: S.paper })); if (hist.length > 50) hist.shift(); };
    // which boards a change to a layer shows up on (for the teacher's thumbnails)
    const touch = (n) => { if (!T) return; if (n === "t" || n === "o") members.forEach((m) => dirty.add(m.id)); else dirty.add(n.slice(2)); };
    // send a layer I write; my copy is the one that counts from now on
    function push(n) {
      wrote.add(n); touch(n); if (n === "o") objImg = null; clearTimeout(pushT[n]);
      pushT[n] = setTimeout(async () => { if (!alive) return; const data = n === "o" ? JSON.stringify({ paper: S.paper, objs: S.objs }) : JSON.stringify(lay(n)); if (data === last[n]) return;
        try { const r = await io.send(n, data);
          if (r && r.ok) { last[n] = data; if (r.at) seenAt[n] = r.at; status(liveMsg(), "#1F9D55"); }
          else if (r && r.error === "big") status(T ? "This board is full. Clear some writing to keep sending." : "Your board is full. Rub out or clear some writing.", "#D93A3A");
          else if (r && r.error === "ended") status("This board has ended.", "#8A93A8");
          else throw new Error("no"); }
        catch (e) { status("Can't reach the live server. Trying again…", "#D93A3A"); pushT[n] = setTimeout(() => push(n), 2000); } }, 300);
    }
    ink.addEventListener("pointerdown", (e) => { if (tool === "move") return; e.preventDefault(); ink.setPointerCapture(e.pointerId); snap(); const [x, y] = pos(e);
      if (tool === "rub") { cur = { rub: true }; const o = eraseIn(lay(myLayer()), x, y, size * 3 + 14); if (o) { S.L[myLayer()] = o; inkDraw(); } return; }
      cur = { c: pen, w: size, p: [x, y] }; inkDraw(); });
    ink.addEventListener("pointermove", (e) => { if (!cur) return; const [x, y] = pos(e); if (cur.rub) { const o = eraseIn(lay(myLayer()), x, y, size * 3 + 14); if (o) { S.L[myLayer()] = o; inkDraw(); } return; } const n = cur.p.length; if ((cur.p[n - 2] - x) ** 2 + (cur.p[n - 1] - y) ** 2 > 4) { cur.p.push(x, y); inkDraw(); } });
    const up = () => { if (!cur) return; if (!cur.rub && cur.p.length >= 2) lay(myLayer()).push(cur); cur = null; inkDraw(); push(myLayer()); };
    ink.addEventListener("pointerup", up); ink.addEventListener("pointercancel", up);
