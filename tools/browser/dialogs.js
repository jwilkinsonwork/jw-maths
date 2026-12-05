    // teacher: move, resize and delete objects
    function bindObjs() {
      if (!T || tool !== "move") return;
      svg.querySelectorAll(".sb-obj").forEach((g) => {
        g.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); const o = S.objs.find((x) => x.id === g.dataset.id); if (!o) return;
          if (e.target.closest(".sb-edit")) { sel = o.id; drawAll(); return o.k === "grid" ? gridAsk(o) : tableAsk(o); }
          if (e.target.closest(".sb-del")) { snap(); S.objs = S.objs.filter((x) => x !== o); sel = null; drawAll(); push("o"); return; }
          snap(); sel = o.id; S.objs = S.objs.filter((x) => x !== o).concat(o); const resize = !!e.target.closest(".sb-h"), r = svg.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, start = { ...o }, sc = BW / r.width;
          svg.setPointerCapture(e.pointerId);
          svg.onpointermove = (ev) => { const dx = (ev.clientX - x0) * sc, dy = (ev.clientY - y0) * sc;
            if (resize) { o.w = Math.max(120, Math.min(BW - o.x, start.w + dx)); o.h = Math.max(100, Math.min(BH - o.y, start.h + dy)); }
            else { o.x = Math.max(0, Math.min(BW - o.w, start.x + dx)); o.y = Math.max(0, Math.min(BH - o.h, start.y + dy)); }
            o.x = Math.round(o.x); o.y = Math.round(o.y); o.w = Math.round(o.w); o.h = Math.round(o.h); svg.innerHTML = S.objs.map((x) => objSVG(x, x.id === sel)).join(""); };
          svg.onpointerup = () => { svg.onpointermove = null; svg.onpointerup = null; drawAll(); push("o"); };
          drawAll(); };
      });
    }
    function add(kind, extra = {}) {
      snap(); const id = "o" + Date.now().toString(36), n = S.objs.length, base = { grid: [560, 560], sq: [560, 400], iso: [560, 420], table: [600, 300] }[kind];
      S.objs.push(Object.assign({ id, k: kind, x: 60 + (n % 4) * 60, y: 60 + (n % 4) * 40, w: base[0], h: base[1] }, extra)); sel = id; setTool("move"); push("o");
    }
    // settings: paper (teacher), pen size; always closeable
    function settings() {
      if (q(".sb-pop")) return q(".sb-pop").remove();
      const p = document.createElement("div"); p.className = "sb-pop";
      p.innerHTML = `<div class="h"><b>⚙ Settings</b><button type="button" data-x>✕ Close</button></div>
        ${T ? `<div class="row"><span>Paper (for both of you)</span>${PAPERS.map(([v, t]) => `<button type="button" data-paper="${v}" class="${S.paper === v ? "on" : ""}">${t}</button>`).join("")}</div>` : `<div class="row"><span>Paper</span>Your teacher chooses the paper.</div>`}
        <div class="row"><span>Pen size</span>${[[2, "Fine"], [4, "Medium"], [7, "Thick"], [11, "Marker"]].map(([v, t]) => `<button type="button" data-size="${v}" class="${size === v ? "on" : ""}">${t}</button>`).join("")}</div>
        <div class="row"><span>Pen colour</span>${(T ? TPEN : SPEN).map((c) => `<button type="button" data-pc="${c}" class="${pen === c ? "on" : ""}" style="width:34px;height:34px;padding:0;border-radius:50%;background:${c};border-color:${pen === c ? "var(--ink)" : "#fff"};box-shadow:0 0 0 2px #C9CFDB" aria-label="Pen colour"></button>`).join("")}</div>
        <div class="row"><span>Rubber</span><button type="button" data-rub>🧽 Use the rubber</button> <span style="width:auto;text-transform:none;letter-spacing:0;font-size:13px">It rubs out only your own writing.</span></div>`;
      q(".sb-win").appendChild(p);
      p.querySelector("[data-x]").onclick = () => p.remove();
      p.querySelectorAll("[data-paper]").forEach((b) => (b.onclick = () => { snap(); S.paper = b.dataset.paper; drawAll(); push("o"); p.remove(); settings(); }));
      p.querySelectorAll("[data-size]").forEach((b) => (b.onclick = () => { size = +b.dataset.size; p.remove(); settings(); }));
      p.querySelectorAll("[data-pc]").forEach((b) => (b.onclick = () => { pen = b.dataset.pc; setTool("pen"); swatches(); p.remove(); settings(); }));
      p.querySelector("[data-rub]").onclick = () => { setTool("rub"); p.remove(); };
      p.addEventListener("keydown", (e) => { if (e.key === "Escape") p.remove(); });
    }
    function tableAsk(ed) {
      if (q(".sb-pop")) q(".sb-pop").remove();
      const p = document.createElement("div"); p.className = "sb-pop";
      p.innerHTML = `<div class="h"><b>${ed ? "⚙ Change the table" : "➕ Table"}</b><button type="button" data-x>✕ Close</button></div><div class="row"><label>Rows <input type="number" min="1" max="12" value="${ed ? ed.rows : 3}" data-r></label><label>Columns <input type="number" min="1" max="10" value="${ed ? ed.cols : 4}" data-c></label></div><div class="row"><label><input type="checkbox" data-hd ${!ed || ed.head ? "checked" : ""}> Heading row</label></div><div class="row"><button type="button" data-ok class="on">${ed ? "Change it" : "Add the table"}</button></div>`;
      q(".sb-win").appendChild(p); p.querySelector("[data-x]").onclick = () => p.remove();
      p.addEventListener("keydown", (e) => { if (e.key === "Escape") p.remove(); });
      p.querySelector("[data-ok]").onclick = () => { const R = Math.max(1, Math.min(12, +p.querySelector("[data-r]").value || 3)), C = Math.max(1, Math.min(10, +p.querySelector("[data-c]").value || 3)), hd = p.querySelector("[data-hd]").checked;
        if (ed) { snap(); Object.assign(ed, { rows: R, cols: C, head: hd }); drawAll(); push("o"); } else add("table", { rows: R, cols: C, head: hd, w: Math.min(1400, C * 150), h: Math.min(900, R * 70) }); p.remove(); };
    }
    // coordinate grid: choose each axis
    const GPRESETS = [["−6 to 6", [-6, 6, -6, 6, 1, 1, 1, 1]], ["−10 to 10", [-10, 10, -10, 10, 1, 1, 2, 2]], ["0 to 10", [0, 10, 0, 10, 1, 1, 1, 1]], ["0 to 20", [0, 20, 0, 20, 1, 1, 2, 2]], ["0 to 100 (tens)", [0, 100, 0, 100, 10, 10, 10, 10]], ["x 0–10, y 0–50", [0, 10, 0, 50, 1, 5, 1, 5]]];
    function gridAsk(ed) {
      if (q(".sb-pop")) q(".sb-pop").remove();
      const P = ed ? gridSpec(ed) : { x0: -6, x1: 6, y0: -6, y1: 6, xs: 1, ys: 1, xn: 1, yn: 1, eq: true, xl: "x", yl: "y" };
      const p = document.createElement("div"); p.className = "sb-pop sb-gpop";
      const inp = (k, v) => `<input type="number" step="any" value="${v}" data-g="${k}">`;
      p.innerHTML = `<div class="h"><b>${ed ? "⚙ Change the grid" : "➕ Coordinate grid"}</b><button type="button" data-x>✕ Close</button></div>
        <div class="row"><span>Quick start</span>${GPRESETS.map(([t], i) => `<button type="button" data-pre="${i}">${t}</button>`).join("")}</div>
        <div class="row gax"><span>x-axis (across)</span><label>From ${inp("x0", P.x0)}</label><label>To ${inp("x1", P.x1)}</label><label>Grid line every ${inp("xs", P.xs)}</label><label>Number every ${inp("xn", P.xn)}</label><label class="lbl">Label <input type="text" maxlength="30" value="${String(P.xl || "").replace(/"/g, "&quot;")}" data-g="xl" placeholder="x"></label></div>
        <div class="row gax"><span>y-axis (up)</span><label>From ${inp("y0", P.y0)}</label><label>To ${inp("y1", P.y1)}</label><label>Grid line every ${inp("ys", P.ys)}</label><label>Number every ${inp("yn", P.yn)}</label><label class="lbl">Label <input type="text" maxlength="30" value="${String(P.yl || "").replace(/"/g, "&quot;")}" data-g="yl" placeholder="y"></label></div>
        <div class="row"><label><input type="checkbox" data-g="eq" ${P.eq ? "checked" : ""}> Same scale on both axes (square boxes)</label></div>
        <div class="row"><b class="gerr" style="color:var(--coral)"></b></div>
        <div class="row"><button type="button" data-ok class="on">${ed ? "Change it" : "Add the grid"}</button></div>`;
      q(".sb-win").appendChild(p);
      const f = (k) => p.querySelector(`[data-g="${k}"]`);
      p.querySelector("[data-x]").onclick = () => p.remove();
      p.addEventListener("keydown", (e) => { if (e.key === "Escape") p.remove(); if (e.key === "Enter") p.querySelector("[data-ok]").click(); });
      p.querySelectorAll("[data-pre]").forEach((b) => (b.onclick = () => { const v = GPRESETS[+b.dataset.pre][1]; ["x0", "x1", "y0", "y1", "xs", "ys", "xn", "yn"].forEach((k, i) => (f(k).value = v[i])); f("eq").checked = v[0] === v[2] && v[1] === v[3]; }));
      p.querySelector("[data-ok]").onclick = () => {
        const g = {}; ["x0", "x1", "y0", "y1", "xs", "ys", "xn", "yn"].forEach((k) => (g[k] = parseFloat(String(f(k).value).replace("−", "-"))));
        const bad = (m) => (p.querySelector(".gerr").textContent = m);
        if (Object.values(g).some((v) => !isFinite(v))) return bad("Fill in every box with a number.");
        if (g.x1 <= g.x0 || g.y1 <= g.y0) return bad("Each axis needs 'To' bigger than 'From'.");
        if (g.xs <= 0 || g.ys <= 0 || g.xn <= 0 || g.yn <= 0) return bad("The 'every' boxes must be more than 0.");
        if ((g.x1 - g.x0) / g.xs > 60 || (g.y1 - g.y0) / g.ys > 60) return bad("That's more than 60 grid lines on one axis. Make 'Grid line every' bigger.");
        if ((g.x1 - g.x0) / g.xn > 30 || (g.y1 - g.y0) / g.yn > 30) return bad("That's more than 30 numbers on one axis. Make 'Number every' bigger.");
        g.eq = f("eq").checked; g.xl = f("xl").value.trim(); g.yl = f("yl").value.trim();
        if (g.eq) { const W0 = ed ? ed.w : 600, asp = (g.y1 - g.y0) / (g.x1 - g.x0); let gw = W0, gh = Math.round(W0 * asp + 90); if (gh > 860) { gh = 860; gw = Math.round((gh - 90) / asp + 110); } g.w = Math.max(240, Math.min(1500, gw)); g.h = Math.max(200, gh); if (ed) { g.w = Math.min(g.w, BW - ed.x); g.h = Math.min(g.h, BH - ed.y); } }
        else if (!ed) { g.w = 640; g.h = 520; }
        if (ed) { snap(); delete ed.r; Object.assign(ed, g); drawAll(); push("o"); } else add("grid", g);
        p.remove(); };
      f("x0").focus();
    }
