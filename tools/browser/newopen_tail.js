    ov.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => setTool(b.dataset.t)));
    q("[data-u]").onclick = () => { const h = hist.pop(); if (!h) return; const o = JSON.parse(h); S.L[o.n] = o.m; if (T && JSON.stringify(o.o) !== JSON.stringify(S.objs)) { S.objs = o.o; S.paper = o.p; push("o"); } else if (T && o.p !== S.paper) { S.paper = o.p; push("o"); } drawAll(); push(o.n); };
    q("[data-clr]").onclick = () => { if (!lay(myLayer()).length) return; snap(); S.L[myLayer()] = []; inkDraw(); push(myLayer()); };
    q("[data-set]").onclick = settings;
    ov.querySelectorAll("[data-add]").forEach((b) => (b.onclick = () => (b.dataset.add === "table" ? tableAsk() : b.dataset.add === "grid" ? gridAsk() : add(b.dataset.add))));
    const shut = () => { alive = false; ov.remove(); removeEventListener("resize", fit); removeEventListener("keydown", keys); };
    if (T) { q("[data-end]").onclick = () => { if (members.length > 1 && !confirm(`End the board for all ${members.length} students?`)) return; shut(); opts.onEnd && opts.onEnd(); };
      q("[data-min]").onclick = () => { ov.style.display = "none"; opts.onMin && opts.onMin(); }; }
    else q("[data-hide]").onclick = () => { ov.style.display = "none"; opts.onHide && opts.onHide(); };

    // ---- the teacher: mode, who is on the board, and whose board you are looking at ----
    function head() {
      if (!T) { q("[data-title]").textContent = mode === "collab" ? "🤝 Class board: everyone writes together" : "🖐 Your teacher's board";
        const v = q("[data-view]"); v.className = "sb-view " + mode; v.textContent = mode === "collab" ? "Everyone on this board can see what you write." : "Your teacher's writing appears here. What you write stays on your board: only your teacher can see it."; return; }
      const many = members.length > 1;
      q("[data-hc]").innerHTML = `${many ? `<span class="sb-mode" role="group" aria-label="How the board works"><button type="button" data-mode="copy" class="${mode === "copy" ? "on" : ""}" title="Your writing goes on every board. Each student's writing stays on their own board.">✍ I do, you do</button><button type="button" data-mode="collab" class="${mode === "collab" ? "on" : ""}" title="Everyone writes on one board and sees everyone's writing.">🤝 Work together</button></span>` : ""}<button type="button" data-addst>➕ Add students</button>`;
      q("[data-hc]").querySelectorAll("[data-mode]").forEach((b) => (b.onclick = async () => { if (b.dataset.mode === mode) return; const was = mode; mode = b.dataset.mode; head(); banner(); drawAll(); members.forEach((m) => dirty.add(m.id)); tiles();
        try { const r = await opts.ctl.setMode(mode); if (!r || !r.ok) throw new Error("no"); } catch (e) { mode = was; head(); banner(); drawAll(); status("Couldn't change it. Try again.", "#D93A3A"); } }));
      q("[data-addst]").onclick = async () => { const got = await opts.ctl.add(members.map((m) => m.id)); if (got && got.length) { got.forEach((m) => { if (!members.find((x) => x.id === m.id)) members.push(m); }); if (members.length > 1 && view && target === "t") target = "p:" + view; head(); side(); banner(); status(liveMsg(), "#1F9D55"); } };
      q(".sb-side").hidden = !many; requestAnimationFrame(fit);
    }
    function setView(id) {
      view = id || ""; target = view && members.length > 1 ? "p:" + view : "t"; if (tool === "rub" && !view) setTool("pen");
      banner(); drawAll(); ov.querySelectorAll(".sb-tile").forEach((t) => t.classList.toggle("on", t.dataset.id === view)); const t = q(`.sb-side .sb-tile[data-id="${CSS.escape(view)}"]`); if (t) t.scrollIntoView({ block: "nearest" });
    }
    function banner() {
      const v = q("[data-view]"); if (!T) return head();
      if (members.length <= 1) { v.className = "sb-view"; v.innerHTML = members[0] ? `👀 You and <b>${esc(nameOf(members[0].id))}</b> both see everything on this board.` : ""; return; }
      if (!view) { v.className = "sb-view all"; v.innerHTML = `🧑‍🏫 <b>Your board.</b> What you write goes on all ${members.length} boards. ${mode === "collab" ? "Everyone's writing is shown." : "Students' writing stays on their own boards:"} <b>click a student on the right</b> to look at theirs. <span class="sp"></span><button type="button" data-allb>⊞ See all boards</button>`; }
      else { const i = members.findIndex((m) => m.id === view);
        v.className = "sb-view one"; v.innerHTML = `<button type="button" data-prev title="Previous student">◀</button><button type="button" data-next title="Next student">▶</button> 👀 <b>${esc(nameOf(view))}</b>'s board <span class="muted">(${i + 1} of ${members.length})</span> · Your pen writes on <span class="sb-mode"><button type="button" data-tg="p" class="${target !== "t" ? "on" : ""}">Only ${first(view)}'s board</button><button type="button" data-tg="t" class="${target === "t" ? "on" : ""}">Everyone's boards</button></span><span class="sp"></span><button type="button" data-wipe title="Remove everything ${first(view)} has written">🗑 Clear ${first(view)}'s writing</button><button type="button" data-allb>⊞ See all</button><button type="button" data-back>✕ Back to my board</button>`;
        v.querySelectorAll("[data-tg]").forEach((b) => (b.onclick = () => { target = b.dataset.tg === "t" ? "t" : "p:" + view; banner(); }));
        const step = (d) => { const j = (i + d + members.length) % members.length; setView(members[j].id); };
        v.querySelector("[data-prev]").onclick = () => step(-1); v.querySelector("[data-next]").onclick = () => step(1);
        v.querySelector("[data-back]").onclick = () => setView("");
        v.querySelector("[data-wipe]").onclick = async () => { const id = view; if (!confirm(`Clear everything ${nameOf(id)} has written on the board?`)) return; S.L["s:" + id] = []; touch("s:" + id); inkDraw(); tiles(); try { await opts.ctl.wipe(id); } catch (e) { status("Couldn't clear it. Try again.", "#D93A3A"); } }; }
      const ab = v.querySelector("[data-allb]"); if (ab) ab.onclick = seeAll;
    }
    // live thumbnails of every student's board
    function drawTile(cv, id) {
      const kk = cv.width / BW, c = cv.getContext("2d"); paper(c, S.paper, kk);
      if (S.objs.length) { if (!objImg) { objImg = new Image(); objImg.onload = () => { members.forEach((m) => dirty.add(m.id)); tiles(); }; objImg.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${BW} ${BH}">${S.objs.map((o) => objSVG(o, false)).join("").replace(/var\(--[a-z]+\)/g, "#2F5BD3")}</svg>`); } else if (objImg.complete) c.drawImage(objImg, 0, 0, cv.width, cv.height); }
      ["t", ...(mode === "collab" ? members.map((m) => "s:" + m.id) : ["s:" + id]), "p:" + id].forEach((n) => strokes(c, S.L[n], kk));
    }
    const tileState = (id) => { const t = act[id] || 0, n = (S.L["s:" + id] || []).length; return Date.now() - t < 6000 ? ["writing", "✏️ writing now"] : n ? ["done", "✓ has written"] : ["none", "nothing yet"]; };
    const tileHTML = (m, big) => `<div class="sb-tile${m.id === view ? " on" : ""}" data-id="${esc(m.id)}" role="button" tabindex="0" title="Look at ${esc(m.name)}'s board"><canvas width="${big ? 480 : 320}" height="${big ? 300 : 200}"></canvas><div class="nm"><b>${esc(m.name)}</b>${m.here === false ? `<span class="gone">closed it</span>` : `<span class="ws"></span>`}${big ? "" : `<button type="button" class="rm" data-rm title="Take ${esc(m.name)} off the board">✕</button>`}</div></div>`;
    function bindTiles(root, after) {
      root.querySelectorAll(".sb-tile").forEach((t) => { const go = () => { setView(t.dataset.id); after && after(); }; t.onclick = (e) => { if (e.target.closest("[data-rm]")) return; go(); }; t.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
        const rm = t.querySelector("[data-rm]"); if (rm) rm.onclick = async (e) => { e.stopPropagation(); const id = t.dataset.id; if (!confirm(`Take ${nameOf(id)} off the board? It closes on their screen.`)) return; try { const r = await opts.ctl.remove(id); if (!r || !r.ok) throw new Error("no"); members = members.filter((m) => m.id !== id); if (view === id) setView(""); head(); side(); banner(); } catch (er) { status("Couldn't take them off. Try again.", "#D93A3A"); } }; });
    }
    function side() {
      const el = q(".sb-side"); if (!el) return;
      el.innerHTML = `<div class="sb-sh"><b>Students (${members.length})</b><button type="button" data-me class="${view ? "" : "on"}">🧑‍🏫 My board</button></div>${members.map((m) => tileHTML(m)).join("")}`;
      el.querySelector("[data-me]").onclick = () => { setView(""); side(); };
      bindTiles(el); members.forEach((m) => dirty.add(m.id)); tiles();
    }
    function tiles() {
      ov.querySelectorAll(".sb-tile").forEach((t) => { const id = t.dataset.id; if (dirty.has(id) || t.closest(".sb-all")) drawTile(t.querySelector("canvas"), id); const ws = t.querySelector(".ws"); if (ws) { const [c, txt] = tileState(id); ws.className = "ws " + c; ws.textContent = txt; } });
      dirty.clear(); const me2 = q(".sb-side [data-me]"); if (me2) me2.classList.toggle("on", !view);
    }
    function seeAll() {
      if (q(".sb-all")) return; allOpen = true;
      const w = document.createElement("div"); w.className = "sb-all";
      w.innerHTML = `<div class="sb-ah"><b>⊞ All ${members.length} boards</b><span class="muted small">Updating live. Click a board to look at it and write on it.</span><span class="sp"></span><button type="button" data-x>✕ Close</button></div><div class="sb-ag">${members.map((m) => tileHTML(m, true)).join("")}</div>`;
      q(".sb-win").appendChild(w); const close = () => { allOpen = false; w.remove(); };
      w.querySelector("[data-x]").onclick = close; bindTiles(w, close); tiles();
    }
    function keys(e) { if (!T || ov.style.display === "none" || members.length < 2 || /input|textarea/i.test((e.target.tagName || ""))) return; if (e.key === "Escape" && q(".sb-all")) { q(".sb-all [data-x]").click(); return; }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const i = members.findIndex((m) => m.id === view), d = e.key === "ArrowRight" ? 1 : -1; setView(members[i < 0 ? (d > 0 ? 0 : members.length - 1) : (i + d + members.length) % members.length].id); } }
    addEventListener("keydown", keys);

    // ---- what arrives: other people's writing, the paper and objects, who's on the board, the mode ----
    async function follow() {
      while (alive) {
        try { const j = await io.poll(since); if (!alive) break;
          if (j && j.ok) {
            if (!j.on) { if (!T) { shut(); opts.onEnd && opts.onEnd(); break; } status("This board has ended.", "#8A93A8"); }
            else {
              if (j.me) me = j.me;
              every = T ? (j.n > 15 ? 2000 : 1500) : (j.n > 8 ? 2500 : 1500);
              let redraw = false, refit = false;
              if (j.mode && j.mode !== mode && !T) { mode = j.mode; head(); redraw = true; }
              if (T && j.mem) { const was = members.map((m) => m.id + (m.here === false ? "-" : "")).join(","); members = j.mem.map((m) => Object.assign({}, members.find((x) => x.id === m.id) || {}, m)); if (members.map((m) => m.id + (m.here === false ? "-" : "")).join(",") !== was) { if (view && !members.find((m) => m.id === view)) view = ""; head(); side(); banner(); } }
              if (j.now) since = Math.max(0, j.now - 3000);
              Object.entries(j.L || {}).forEach(([n, v]) => {
                const i = v.indexOf("|"), at = v.slice(0, i), data = v.slice(i + 1); if (seenAt[n] === at) return; seenAt[n] = at;
                const mine2 = T ? n === "t" || n === "o" || n.startsWith("p:") : n === "s:" + me;
                if (mine2 && wrote.has(n)) { if (!T && at[0] === "w" && at !== wipeSeen) { wipeSeen = at; S.L[n] = []; last[n] = "[]"; redraw = true; } return; } // I'm the one writing this; only a teacher's "clear" overrides it
                if (n === "o") { try { const o = JSON.parse(data || "{}"); S.paper = o.paper || "squared"; S.objs = o.objs || []; objImg = null; } catch (e) { /* ignore */ } refit = true; touch("o"); return; }
                try { S.L[n] = JSON.parse(data || "[]"); } catch (e) { return; }
                if (mine2) { wrote.add(n); last[n] = data; if (at[0] === "w") wipeSeen = at; } // picked up my own earlier work (after a reload)
                if (n.startsWith("s:") && T) act[n.slice(2)] = Date.now(); touch(n); redraw = true;
              });
              if (refit) fit(); else if (redraw) inkDraw();
              if (T) tiles();
              if (/Connecting|Trying|ended/.test(q("[data-st]").textContent)) status(liveMsg(), "#1F9D55");
            } } }
        catch (e) { status("Can't reach the live server. Trying again…", "#D93A3A"); }
        await new Promise((r) => setTimeout(r, every));
      }
    }
    addEventListener("resize", fit); swatches(); head(); if (T) { side(); setView(members.length === 1 ? members[0].id : ""); }
    requestAnimationFrame(() => { fit(); follow(); });
    return {
      show() { ov.style.display = ""; fit(); },
      close: shut,
      get alive() { return alive; },
      get count() { return members.length; },
      image() { const c = document.createElement("canvas"), kk = 0.5; c.width = BW * kk; c.height = BH * kk; const x = c.getContext("2d"); paper(x, S.paper, kk); const ink2 = () => visible().forEach((n) => strokes(x, S.L[n], kk));
        const img = new Image(); return new Promise((res) => { img.onload = () => { x.drawImage(img, 0, 0, c.width, c.height); ink2(); res(c.toDataURL("image/jpeg", 0.75)); }; img.onerror = () => { ink2(); res(c.toDataURL("image/jpeg", 0.75)); };
          img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${BW} ${BH}">${S.objs.map((o) => objSVG(o, false)).join("").replace(/var\(--[a-z]+\)/g, "#2F5BD3")}</svg>`); }); },
    };
  }
