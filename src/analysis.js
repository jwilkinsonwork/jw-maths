// ---------- the department view: how classes, groups and students are doing, by unit, lesson and objective ----------
// Built from what the lessons record as students work (each student's latest copy of each lesson), the book questions and the notes.
const ANALYSIS = (() => {
  const { E, when, day, lnum, get } = HOME;
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : null), P = (v) => (v === null || v === undefined || isNaN(v) ? "–" : v + "%");
  const nk = (c, n) => String(c || "").toUpperCase() + "|" + String(n || "").trim().toLowerCase();
  const med = (a) => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const rag = (v) => (v === null ? "none" : v >= 75 ? "g" : v >= 50 ? "a" : "r");
  const firstLast = (n) => { const p = String(n).split(","); return p.length > 1 ? `${p[1].trim()} ${p[0].trim()}` : n; };
  let A = null, KEY = "", STAFF_DATA = null, PRE = null, USER = "";
  const prefetch = (key, user) => { PRE = get({ t: "analysis", key, user: user || "" }).then((j) => { if (j) j._at = Date.now(); return j; }).catch(() => null); };
  const F = { unit: "", cls: "", lesson: "", group: "" };
  // the staff home reads the same data (the request made at sign-in, so it isn't fetched twice)
  async function data(key, user) { if (A) return A; try { const j = (PRE && (await PRE)) || (await get({ t: "analysis", key, user: user || "" })); PRE = null; if (j && j.ok) { j._at = j._at || Date.now(); A = j; } } catch (e) { /* the home shows what it can */ } return A; }
  const setClass = (c) => { F.cls = c || ""; };
  async function reload(key, user) { try { const j = await get({ t: "analysis", key, user: user || "" }); if (j && j.ok) { j._at = Date.now(); A = j; } } catch (e) { /* keep what we have */ } return A; } // the Books tab freshens itself in the background

  async function mount(host, key, staff, user) {
    KEY = key; STAFF_DATA = staff; USER = user || "";
    host.innerHTML = `<div class="shead"><div><h1>Class analysis</h1><p class="ldg">Loading the classes' work…</p></div></div>`;
    try { const j = (PRE && (await PRE)) || (await get({ t: "analysis", key, user: user || "" })); PRE = null; if (!j.ok) throw new Error(j.error); A = j; } catch (e) { host.innerHTML = `<section class="card msg">Couldn't load the department view. ${e.message === "old-script" ? "The live class script needs updating." : "Try again in a moment."}</section>`; return; }
    const units = [...new Set(A.chapters.map((c) => c.unit))].sort((a, b) => lnum(a) - lnum(b));
    if (!F.unit || !units.includes(F.unit)) F.unit = units[units.length - 1] || "";
    draw(host);
  }

  // ---- the numbers, for whatever the filters select ----
  function compute(f) {
    const groupOf = (c, n) => (A.groups[nk(c, n)] || []);
    const inGroup = (c, n) => !f.group || (f.group.startsWith("not:") ? !groupOf(c, n).includes(f.group.slice(4)) : groupOf(c, n).includes(f.group));
    const classes = Object.keys(A.classes).filter((c) => !f.cls || c === f.cls).sort();
    const roster = []; classes.forEach((c) => (A.classes[c] || []).forEach((n) => { if (inGroup(c, n)) roster.push({ cls: c, name: n, k: nk(c, n) }); }));
    const onRoll = new Set(roster.map((r) => r.k));
    const ch = A.chapters.filter((c) => (!f.unit || c.unit === f.unit) && (!f.lesson || c.lesson === f.lesson) && onRoll.has(nk(c.cls, c.name)));
    const unitTitle = (A.chapters.find((c) => c.unit === f.unit) || {}).unitTitle || "";
    const lessons = [...new Set(A.chapters.filter((c) => !f.unit || c.unit === f.unit).map((c) => c.lesson))].sort((a, b) => lnum(a) - lnum(b));
    const title = (l) => ((A.chapters.find((c) => c.lesson === l) || {}).title || (A.links.find((x) => x.id === l) || {}).title || l);
    // lessons each class has started (at least one student has work in it)
    const taught = {}; classes.forEach((c) => (taught[c] = new Set(A.chapters.filter((x) => x.cls === c && (!f.unit || x.unit === f.unit) && (!f.lesson || x.lesson === f.lesson)).map((x) => x.lesson))));
    const expected = roster.reduce((n, r) => n + taught[r.cls].size, 0), handed = ch.filter((c) => c.handed).length, started = ch.length;
    // answer-box questions, by objective
    const objs = {}; let tried = 0, first = 0, later = 0, not = 0, shown = 0, help = 0;
    ch.forEach((c) => (c.stats && c.stats.los || []).forEach((o) => { const k = c.lesson + "|" + o.n, ob = objs[k] || (objs[k] = { lesson: c.lesson, n: o.n, head: o.head, tried: 0, first: 0, later: 0, not: 0, ex: 0, exOk: 0, by: {} });
      ob.tried += o.tried; ob.first += o.first; ob.later += o.later; ob.not += o.not; tried += o.tried; first += o.first; later += o.later; not += o.not; shown += o.shown || 0; help += o.help || 0;
      const bc = ob.by[c.cls] || (ob.by[c.cls] = { tried: 0, first: 0, ex: 0, exOk: 0, secure: 0, n: 0 }); bc.tried += o.tried; bc.first += o.first;
      const ex = (c.stats.exit || []).find((x) => x.lo === o.n); if (ex && ex.res) { ob.ex++; bc.ex++; if (ex.res === 1) { ob.exOk++; bc.exOk++; } }
      bc.n++; if (ex && ex.res === 1 && (!o.tried || o.first / o.tried >= 0.6)) bc.secure++; }));
    // exit tickets, confidence, exit B
    const exit = { n: 0, first: 0, later: 0, wrong: 0, sureWrong: 0, guessRight: 0, conf: { 1: [0, 0], 2: [0, 0], 3: [0, 0] }, b: 0, bOk: 0 };
    ch.forEach((c) => { (c.stats && c.stats.exit || []).forEach((x) => { if (!x.res) return; exit.n++; if (x.res === 1) exit.first++; else if (x.res === 2) exit.later++; else exit.wrong++;
      if (x.conf) { exit.conf[x.conf][x.res === 1 ? 0 : 1]++; if (x.conf === 3 && x.res !== 1) exit.sureWrong++; if (x.conf === 1 && x.res === 1) exit.guessRight++; } });
      (c.stats && c.stats.exitB || []).forEach((x) => { if (!x.res) return; exit.b++; if (x.res === 1) exit.bOk++; }); });
    // Do Now: retrieval by how long ago it was taught
    const dn = {}; ch.forEach((c) => (c.stats && c.stats.dn || []).forEach((d) => { if (!d.res) return; const w = (d.when || "").toLowerCase().replace(/\b\w/g, (x) => x.toUpperCase()) || "Other", r = dn[w] || (dn[w] = { n: 0, ok: 0, topics: {} }); r.n++; if (d.res === 1) r.ok++; const t = r.topics[d.topic] || (r.topics[d.topic] = { n: 0, ok: 0 }); t.n++; if (d.res === 1) t.ok++; }));
    // multiple choice and hinge: misconceptions
    const mcq = {}; ch.forEach((c) => (c.stats && c.stats.mc || []).forEach((m) => { const k = c.lesson + "|" + m.kind + "|" + m.lo + "|" + m.n, q = mcq[k] || (mcq[k] = { lesson: c.lesson, kind: m.kind, lo: m.lo, n: m.n, q: m.q, ans: m.ans, tot: 0, ok: 0, picks: {} }); q.tot++; if (m.ok) q.ok++; else { const p = q.picks[m.first] || (q.picks[m.first] = { n: 0, why: m.why }); p.n++; } }));
    // green, yellow, red
    const tiers = { green: { n: 0, tried: 0, first: 0 }, yellow: { n: 0, tried: 0, first: 0 }, red: { n: 0, tried: 0, first: 0 } }, reachedRed = new Set(), withTiers = new Set();
    ch.forEach((c) => (c.stats && c.stats.tiers || []).forEach((t) => { withTiers.add(nk(c.cls, c.name) + c.lesson); ["green", "yellow", "red"].forEach((k) => { const x = t[k]; if (!x) return; tiers[k].n += x.n; tiers[k].tried += x.tried; tiers[k].first += x.first; if (k === "red" && x.tried) reachedRed.add(nk(c.cls, c.name) + c.lesson); }); }));
    // effort and independence
    const mins = [], pads = [], ext = []; ch.forEach((c) => { const s = c.stats || {}; if (s.time && s.time.to > s.time.from) mins.push((s.time.to - s.time.from) / 60000); if (s.pads !== undefined) pads.push(s.pads); if (s.ext) ext.push(s.ext.tried || 0); });
    // book questions (spaced retrieval), notes, feedback
    const bq = A.bq.filter((b) => onRoll.has(nk(b.cls, b.name)) && (!f.lesson || b.lesson === f.lesson) && (!f.unit || lessons.includes(b.lesson) || !A.chapters.some((c) => c.lesson === b.lesson)));
    const bqFirst = bq.filter((b) => b.attempt === 1), bqMarked = bq.filter((b) => b.status !== "waiting"), turn = bqMarked.filter((b) => b.markedAt).map((b) => (b.markedAt - b.at) / 3600000);
    const notes = A.notes.filter((n) => (!f.cls || n.cls === f.cls)), replies = A.replies.filter((r) => onRoll.has(nk(r.cls, r.name)));
    const fbItems = ch.reduce((n, c) => n + (typeof (c.stats || {}).fb === "number" ? c.stats.fb : 0), 0);
    // each student
    const students = roster.map((r) => { const mine = ch.filter((c) => nk(c.cls, c.name) === r.k); let t = 0, f1 = 0, en = 0, eo = 0, sec = 0, obn = 0;
      mine.forEach((c) => (c.stats && c.stats.los || []).forEach((o) => { t += o.tried; f1 += o.first; obn++; const ex = (c.stats.exit || []).find((x) => x.lo === o.n); if (ex && ex.res === 1 && (!o.tried || o.first / o.tried >= 0.6)) sec++; }));
      mine.forEach((c) => (c.stats && c.stats.exit || []).forEach((x) => { if (x.res) { en++; if (x.res === 1) eo++; } }));
      const b = A.bq.filter((x) => nk(x.cls, x.name) === r.k && (!f.lesson || x.lesson === f.lesson)), bAgain = b.filter((x) => x.status === "try again").length, bOk = b.filter((x) => x.status === "correct").length;
      const tg = taught[r.cls].size, hd = mine.filter((c) => c.handed).length, rft = pct(f1, t), exr = pct(eo, en);
      const flags = []; if (tg && hd < tg) flags.push(`${tg - hd} lesson${tg - hd === 1 ? "" : "s"} not handed in`); if (t >= 5 && rft < 50) flags.push("low right-first-time"); if (en >= 2 && exr < 50) flags.push("exit tickets"); if (bAgain >= 2) flags.push("book questions");
      return { ...r, groups: groupOf(r.cls, r.name), taught: tg, handed: hd, started: mine.length, tried: t, rft, ex: en, exr, secure: sec, objN: obn, bOk, bAgain, bWait: b.filter((x) => x.status === "waiting").length, flags, support: flags.length > 0 && (mine.length > 0 || tg > 0), star: t >= 5 && rft >= 85 && (en === 0 || exr === 100) };
    });
    return { f, classes, roster, ch, unitTitle, lessons, title, taught, expected, handed, started, objs: Object.values(objs).sort((a, b) => lnum(a.lesson) - lnum(b.lesson) || a.n - b.n), tried, first, later, not, shown, help, exit, dn, mcq: Object.values(mcq), tiers, reachedRed, withTiers, mins, pads, ext, bq, bqFirst, bqMarked, turn, notes, replies, fbItems, students };
  }
  const rftOf = (o) => pct(o.first, o.tried);

  // ---- small charts (no outside libraries: school networks block most of them) ----
  function bars(rows, o = {}) { // rows: [{ label, v (0-100), sub }]
    const w = o.w || 560, bh = 24, gap = 22, lw = o.lw || 150, tw = w - lw - 54, h = rows.length * (bh + gap) + 4;
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${E(o.label || "Bar chart")}">${rows.map((r, i) => { const y = i * (bh + gap), bw = r.v === null ? 0 : (tw * r.v) / 100;
      return `<text x="${lw - 8}" y="${y + bh / 2 + 5}" text-anchor="end" class="cl">${E(r.label)}</text><rect x="${lw}" y="${y}" width="${tw}" height="${bh}" rx="4" class="track"/><rect x="${lw}" y="${y}" width="${Math.max(0, bw)}" height="${bh}" rx="4" class="b ${r.cls || rag(r.v)}"/><text x="${lw + tw + 6}" y="${y + bh / 2 + 5}" class="cv b2">${r.v === null ? "–" : r.v + "%"}</text>${r.sub ? `<text x="${lw}" y="${y + bh + 14}" class="cv">${E(r.sub)}</text>` : ""}`; }).join("")}</svg>`;
  }
  function line(series, labels, o = {}) { // series: [{ name, vs: [0-100 | null] }]
    const w = 640, h = 240, l = 40, r = 120, t = 14, b = 34, X = (i) => l + (labels.length < 2 ? (w - l - r) / 2 : (i * (w - l - r)) / (labels.length - 1)), Y = (v) => t + ((100 - v) * (h - t - b)) / 100;
    const pal = ["#0F3D45", "#C98A0B", "#2F7D5B", "#7A4EA0", "#B0362A", "#3D6FB0"];
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${E(o.label || "Line chart")}">${[0, 25, 50, 75, 100].map((v) => `<line x1="${l}" x2="${w - r}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="${l - 6}" y="${Y(v) + 4}" text-anchor="end" class="ax">${v}%</text>`).join("")}
      ${labels.map((s, i) => `<text x="${X(i)}" y="${h - 12}" text-anchor="middle" class="ax">${E(s)}</text>`).join("")}
      ${(() => { const ends = series.map((s, si) => { const pts = s.vs.map((v, i) => (v === null ? null : [X(i), Y(v)])), last = pts.filter(Boolean).pop(); return { si, y: last ? last[1] : null }; }).filter((e) => e.y !== null).sort((a, b) => a.y - b.y);
        for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 16) ends[i].y = ends[i - 1].y + 16; const ly = {}; ends.forEach((e) => (ly[e.si] = e.y));
        return series.map((s, si) => { const pts = s.vs.map((v, i) => (v === null ? null : [X(i), Y(v)])), c = pal[si % pal.length]; let d = "", on = false; pts.forEach((p) => { if (!p) { on = false; return; } d += (on ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); on = true; });
        const last = pts.filter(Boolean).pop(); return `<path d="${d}" fill="none" stroke="${c}" stroke-width="3"/>${pts.filter(Boolean).map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${c}"/>`).join("")}${last ? `<text x="${last[0] + 10}" y="${ly[si] + 4}" class="cl" fill="${c}">${E(s.name)}</text>` : ""}`; }).join(""); })()}</svg>`;
  }
  const tile = (v, label, sub, k) => `<div class="kpi ${k || ""}"><b>${v}</b><span>${E(label)}</span>${sub ? `<small>${sub}</small>` : ""}</div>`;
  const cell = (v, title) => `<td class="hm ${rag(v)}" title="${E(title || "")}">${P(v)}</td>`;

  // ---- in school vs out of hours: right first time on the same kinds of question, in school hours and outside them ----
  const HRS = { 1: ["08:30", "15:30"], 2: ["08:30", "15:30"], 3: ["08:30", "15:30"], 4: ["08:30", "15:30"], 5: ["08:30", "15:30"] };
  const hoursNow = () => (STAFF_DATA && STAFF_DATA.settings && STAFF_DATA.settings.hours) || (A && A.settings && A.settings.hours) || HRS; // the staff copy changes when Settings are saved
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function inSchool(ms) { const d = new Date(ms), h = hoursNow()[d.getDay()] || hoursNow()[String(d.getDay())]; if (!h || h.length !== 2) return false;
    const t = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`, day = ymd(d); if (t < h[0] || t >= h[1]) return false;
    return !((A && A.holidays) || []).some((x) => x.from <= day && day <= (x.to || x.from)); }
  const kindOf = (k) => { k = String(k || ""); let m; if (/^dn/.test(k)) return "Do Now"; if ((m = k.match(/^a\d+-(green|yellow|red)/))) return "L.O. " + m[1]; if ((m = k.match(/^tp-(bronze|silver|gold)/))) return "Practice " + m[1]; if (/^ex/.test(k)) return "Exit ticket"; return "Other"; };
  const HMIN = 15, HGAP = 25, HTOP = 80; // at least 15 answers each way; flagged when the gap is 25+ points above the class's usual gap and they get 80%+ out of hours
  function homeGap(chs) { const S = {};
    chs.forEach((c) => ((c.stats && c.stats.qs) || []).forEach((q) => { if (!q.r || !q.t0) return; const b = inSchool(q.t0) ? "i" : "o", k = kindOf(q.k), x = S[k] || (S[k] = { i: { n: 0, f: 0 }, o: { n: 0, f: 0 } }); x[b].n++; if (q.r === 1) x[b].f++; }));
    let w = 0, wi = 0, wo = 0, ni = 0, no = 0, ai = 0, ao = 0; const kinds = [];
    Object.keys(S).forEach((k) => { const x = S[k]; ai += x.i.n; ao += x.o.n; if (!x.i.n || !x.o.n) return; const ww = Math.min(x.i.n, x.o.n); w += ww; wi += (ww * x.i.f) / x.i.n; wo += (ww * x.o.f) / x.o.n; ni += x.i.n; no += x.o.n; kinds.push(k); });
    const inR = w ? Math.round((100 * wi) / w) : null, outR = w ? Math.round((100 * wo) / w) : null;
    return { ni, no, ai, ao, inR, outR, gap: w ? outR - inR : null, enough: ni >= HMIN && no >= HMIN, kinds }; }
  let HG = null; // per analysis data: every student's gap, and each class's usual gap
  function homeGaps() { const hk = JSON.stringify(hoursNow()); if (HG && HG.A === A && HG.hk === hk) return HG; const by = {}, cls = {}; (A ? A.chapters : []).forEach((c) => (by[nk(c.cls, c.name)] = by[nk(c.cls, c.name)] || []).push(c));
    const g = {}; Object.keys(by).forEach((k) => { g[k] = homeGap(by[k]); const c = k.split("|")[0]; if (g[k].enough) (cls[c] = cls[c] || []).push(g[k].gap); });
    const norm = {}; Object.keys(cls).forEach((c) => (norm[c] = cls[c].length >= 3 ? med(cls[c]) : 0)); HG = { A, g, norm, hk }; return HG; }
  function homeFlag(cls, name) { if (!A) return null; const H = homeGaps(), k = nk(cls, name), x = H.g[k]; if (!x) return null; const norm = Math.max(0, H.norm[String(cls).toUpperCase()] || 0);
    return Object.assign({}, x, { norm, flag: x.enough && x.gap - norm >= HGAP && x.outR >= HTOP }); }
  const hoursText = () => { const h = hoursNow(), d = ["", "Mon", "Tue", "Wed", "Thu", "Fri"], same = [1, 2, 3, 4, 5].every((i) => JSON.stringify(h[i] || h[String(i)]) === JSON.stringify(h[1] || h["1"]));
    return same ? `Mon–Fri ${(h[1] || h["1"] || []).join("–")}` : [1, 2, 3, 4, 5].map((i) => { const x = h[i] || h[String(i)] || []; return `${d[i]} ${x.length ? x.join("–") : "no school"}`; }).join(", "); };
  function homeCard(cls, name) { const x = homeFlag(cls, name); if (!x) return "";
    const head = `<section class="card hgap${x.flag ? " hflag" : ""}"><h2>In school vs out of hours</h2><p class="muted">Right first time on the same kinds of question (${x.kinds.length ? E(x.kinds.join(", ")) : "none yet"}), in school hours (${E(hoursText())}, not in holidays) and outside them.</p>`;
    if (!x.enough) return head + `<p>Not enough to compare yet: ${x.ni} answer${x.ni === 1 ? "" : "s"} in school and ${x.no} out of hours on the same kinds of question. It needs ${HMIN} of each.</p></section>`;
    return head + `<div class="hg2"><div><b>${x.inR}%</b><span>In school</span><small>${x.ni} answers</small></div><div><b>${x.outR}%</b><span>Out of hours</span><small>${x.no} answers</small></div><div><b>${x.gap > 0 ? "+" : ""}${x.gap}</b><span>Gap (points)</span><small>Class's usual gap ${x.norm > 0 ? "+" : ""}${x.norm}</small></div></div>
      ${x.flag ? `<p class="hgflag">⚑ <b>Much better out of hours than in school</b>, by far more than the rest of the class. It isn't proof of anything (help at home looks the same), but worth checking: ask them to do a similar question in class.</p>` : `<p class="muted">No big difference compared with the class.</p>`}</section>`; }

  function draw(host) {
    const units = [...new Set(A.chapters.map((c) => c.unit))].sort((a, b) => lnum(a) - lnum(b));
    const unitName = (u) => { const c = A.chapters.find((x) => x.unit === u); return c ? `${u}${c.unitTitle ? " · " + c.unitTitle : ""}` : u; };
    const groupsAll = [...new Set(Object.values(A.groups).flat())].sort();
    const R = compute(F), cls = R.classes, single = !!F.cls;
    const lessonsIn = [...new Set(A.chapters.filter((c) => c.unit === F.unit).map((c) => c.lesson))].sort((a, b) => lnum(a) - lnum(b));
    const rft = pct(R.first, R.tried), exr = pct(R.exit.first, R.exit.n), hand = pct(R.handed, R.expected), bq1 = pct(R.bqFirst.filter((b) => b.status === "correct").length, R.bqFirst.filter((b) => b.status !== "waiting").length);
    const sup = R.students.filter((s) => s.support), stars = R.students.filter((s) => s.star);
    const scope = `${F.cls || "All classes"}${F.lesson ? ` · ${F.lesson} ${R.title(F.lesson)}` : F.unit ? ` · ${unitName(F.unit)}` : ""}${F.group ? ` · ${F.group.startsWith("not:") ? "not " + F.group.slice(4) : F.group}` : ""}`;
    if (!A.chapters.length) { host.innerHTML = `<div class="shead"><div><h1>Class analysis</h1><p>No lesson work has been recorded yet. As soon as students work in a lesson (U5-L5 onwards), their results appear here: by class, unit, lesson, objective, group and student.</p></div></div>`; return; }

    // strengths and areas to improve, written out
    const classLines = (single ? [F.cls] : cls).map((c) => { const os = R.objs.map((o) => ({ o, b: o.by[c] })).filter((x) => x.b && x.b.tried >= 3).map((x) => ({ ...x, r: pct(x.b.first, x.b.tried) })).sort((a, b) => b.r - a.r);
      if (os.length < 2) return `<li><b>${E(c)}</b>: not enough answers yet to say.</li>`;
      const top = os.slice(0, 2), low = os.slice(-2).reverse().filter((x) => !top.includes(x));
      return `<li><b>${E(c)}</b> is strongest on ${top.map((x) => `<i>${E(x.o.head)}</i> (${x.o.lesson}, ${x.r}% right first time)`).join(" and ")}${low.length ? `, and needs the most work on ${low.map((x) => `<i>${E(x.o.head)}</i> (${x.o.lesson}, ${x.r}%)`).join(" and ")}` : ""}.</li>`; }).join("");
    const misc = R.mcq.map((q) => { const w = Object.entries(q.picks).sort((a, b) => b[1].n - a[1].n)[0]; return w ? { q, pick: w[0], n: w[1].n, why: w[1].why, share: pct(w[1].n, q.tot) } : null; }).filter((x) => x && x.n >= 1).sort((a, b) => b.share - a.share);
    const tierRows = ["green", "yellow", "red"].map((k) => ({ label: { green: "Green (building up)", yellow: "Yellow (standard)", red: "Red (reasoning)" }[k], v: pct(R.tiers[k].first, R.tiers[k].tried), sub: `${pct(R.tiers[k].tried, R.tiers[k].n) ?? "–"}% of questions tried` }));
    const dnOrder = ["Yesterday", "Last Week", "Last Month", "Last Year"], dnKeys = Object.keys(R.dn).sort((a, b) => (dnOrder.indexOf(a) + 1 || 9) - (dnOrder.indexOf(b) + 1 || 9));
    // the trend through the unit, per class
    const trend = (single ? [F.cls] : cls).map((c) => ({ name: c, vs: lessonsIn.map((l) => { let t = 0, f1 = 0; A.chapters.filter((x) => x.cls === c && x.lesson === l && (!F.group || R.roster.some((r) => r.k === nk(x.cls, x.name)))).forEach((x) => (x.stats && x.stats.los || []).forEach((o) => { t += o.tried; f1 += o.first; })); return t ? pct(f1, t) : null; }) }));
    // groups compared with everyone else
    const gaps = groupsAll.map((g) => { const a = compute({ ...F, group: g }), b = compute({ ...F, group: "not:" + g }); const m = (x) => ({ n: x.roster.length, rft: pct(x.first, x.tried), ex: pct(x.exit.first, x.exit.n), hand: pct(x.handed, x.expected), bq: pct(x.bqFirst.filter((y) => y.status === "correct").length, x.bqFirst.filter((y) => y.status !== "waiting").length) }); return { g, a: m(a), b: m(b) }; });
    const classCmp = cls.map((c) => { const x = compute({ ...F, cls: c }); return { c, n: x.roster.length, hand: pct(x.handed, x.expected), rft: pct(x.first, x.tried), ex: pct(x.exit.first, x.exit.n), conf: pct(x.exit.sureWrong, x.exit.n), red: pct(x.reachedRed.size, x.withTiers.size), bq: pct(x.bqFirst.filter((y) => y.status === "correct").length, x.bqFirst.filter((y) => y.status !== "waiting").length), shown: x.started ? (x.shown / x.started).toFixed(1) : "–", sup: x.students.filter((s) => s.support).length }; });
    const gap = (a, b) => (a === null || b === null ? "–" : `${a - b > 0 ? "+" : ""}${a - b}`);

    host.innerHTML = `<div class="shead dv"><div><h1>Class analysis</h1><p>${E(scope)} · ${R.roster.length} student${R.roster.length === 1 ? "" : "s"} · updated ${when(A.at)}</p></div><div class="dvbtn"><button type="button" class="ghost dark" data-csv>⬇ Students (CSV)</button><button type="button" class="ghost dark" data-print>🖨 Print report</button></div></div>
      <div class="filters dvf"><label>Unit <select data-f="unit">${units.map((u) => `<option value="${E(u)}"${u === F.unit ? " selected" : ""}>${E(unitName(u))}</option>`).join("")}</select></label>
        <label>Class <select data-f="cls"><option value="">All classes</option>${Object.keys(A.classes).sort().map((c) => `<option${c === F.cls ? " selected" : ""}>${E(c)}</option>`).join("")}</select></label>
        <label>Lesson <select data-f="lesson"><option value="">Whole unit</option>${lessonsIn.map((l) => `<option value="${E(l)}"${l === F.lesson ? " selected" : ""}>${E(l)} ${E(R.title(l))}</option>`).join("")}</select></label>
        ${groupsAll.length ? `<label>Group <select data-f="group"><option value="">Everyone</option>${groupsAll.map((g) => `<option value="${E(g)}"${g === F.group ? " selected" : ""}>${E(g)}</option><option value="not:${E(g)}"${"not:" + g === F.group ? " selected" : ""}>Not ${E(g)}</option>`).join("")}</select></label>` : ""}</div>

      <section class="kpis">${tile(P(hand), "Lessons handed in", `${R.handed} of ${R.expected} expected${R.started > R.handed ? ` · ${R.started - R.handed} in progress` : ""}`, rag(hand))}${tile(P(rft), "Right first time", `${R.first} of ${R.tried} answers`, rag(rft))}${tile(P(exr), "Exit tickets right", `${R.exit.first} of ${R.exit.n}${R.exit.b ? ` · second chance ${pct(R.exit.bOk, R.exit.b)}%` : ""}`, rag(exr))}${tile(P(bq1), "Book questions right first time", `${R.bqFirst.length} answered · ${R.bq.filter((b) => b.status === "waiting").length} to mark`, rag(bq1))}${tile(R.fbItems + R.bqMarked.length + R.notes.length, "Pieces of feedback", `${R.fbItems} in lessons · ${R.bqMarked.length} book questions · ${R.notes.length} notes`)}${tile(sup.length, "Students to support", `${stars.length} working above expectations`, sup.length ? "a" : "g")}</section>

      <section class="card"><h2>Strengths and areas to improve</h2><ul class="lines">${classLines}</ul>${misc.length ? `<p><b>Most common misconception:</b> ${misc[0].share}% of answers to “${E(misc[0].q.q)}” (${misc[0].q.lesson}) chose ${E(misc[0].pick)}${misc[0].why ? `: ${E(misc[0].why)}` : ""}.</p>` : ""}${R.exit.sureWrong ? `<p><b>Confident but wrong:</b> ${R.exit.sureWrong} exit ticket answer${R.exit.sureWrong === 1 ? " was" : "s were"} wrong although the student was certain. These are the misconceptions most worth reteaching.</p>` : ""}</section>

      <div data-mgrid></div>

      <section class="card"><h2>Objectives${single ? "" : " by class"}</h2><p class="muted">Percentage of answers right first time for each lesson objective, then exit tickets. Green 75%+, amber 50–74%, red below 50%.</p>
        <div class="tscroll"><table class="hmt"><thead><tr><th>Objective</th>${(single ? [F.cls] : cls).map((c) => `<th>${E(c)}</th>`).join("")}${single ? "" : "<th>All</th>"}<th>Exit ticket</th></tr></thead><tbody>${R.objs.map((o) => `<tr><th><small>${E(o.lesson)} · L.O.${o.n}</small>${E(o.head)}</th>${(single ? [F.cls] : cls).map((c) => { const b = o.by[c]; return cell(b ? pct(b.first, b.tried) : null, b ? `${b.first} of ${b.tried} right first time; ${b.secure} of ${b.n} students secure` : "No answers yet"); }).join("")}${single ? "" : cell(rftOf(o), `${o.first} of ${o.tried}`)}${cell(pct(o.exOk, o.ex), `${o.exOk} of ${o.ex} right first time`)}</tr>`).join("") || `<tr><td colspan="9" class="muted">No answers yet.</td></tr>`}</tbody></table></div></section>

      <div class="two"><section class="card"><h2>Exit tickets and confidence</h2>${bars([{ label: "Right first time", v: pct(R.exit.first, R.exit.n) }, { label: "Right after a retry", v: pct(R.exit.later, R.exit.n), cls: "n" }, { label: "Not right", v: pct(R.exit.wrong, R.exit.n), cls: "n" }, ...(R.exit.b ? [{ label: "Second chance (B)", v: pct(R.exit.bOk, R.exit.b) }] : [])], { label: "Exit ticket results" })}
          <table class="conf"><thead><tr><th>Confidence</th><th>Right</th><th>Not right</th></tr></thead><tbody>${[[3, "Certain"], [2, "Fairly sure"], [1, "Guessing"]].map(([k, l]) => `<tr><th>${l}</th><td>${R.exit.conf[k][0]}</td><td class="${k === 3 && R.exit.conf[k][1] ? "warn" : ""}">${R.exit.conf[k][1]}</td></tr>`).join("")}</tbody></table><p class="muted">Certain but wrong points to a misconception; guessing but right points to knowledge that isn't secure yet.</p></section>
        <section class="card"><h2>Remembering over time</h2><p class="muted">Do Now questions, by how long ago the topic was taught (spaced retrieval), and the book questions set days after each lesson.</p>${bars(dnKeys.map((k) => ({ label: k, v: pct(R.dn[k].ok, R.dn[k].n), sub: `${R.dn[k].n} answers` })).concat(R.bqFirst.length ? [{ label: "Book questions", v: bq1, sub: `${R.bqFirst.filter((b) => b.status !== "waiting").length} marked` }] : []), { label: "Retrieval" })}</section></div>

      <div class="two"><section class="card"><h2>Practice: green, yellow and red</h2><p class="muted">Right first time at each level, and how much of each level students tried. ${R.withTiers.size ? `${pct(R.reachedRed.size, R.withTiers.size)}% of lesson records reached the red (reasoning) questions.` : ""}</p>${bars(tierRows, { label: "Practice levels" })}</section>
        <section class="card"><h2>Independence and effort</h2><ul class="facts"><li><b>${R.started ? (R.shown / R.started).toFixed(1) : "–"}</b> answers revealed per lesson, per student (shown after three tries)</li><li><b>${R.help}</b> help requests to the teacher</li><li><b>${R.mins.length ? Math.round(med(R.mins)) + " min" : "–"}</b> typical time answering in a lesson</li><li><b>${R.pads.length ? (R.pads.reduce((a, b) => a + b, 0) / R.pads.length).toFixed(1) : "–"}</b> notepads of written working per lesson</li><li><b>${R.ext.length ? R.ext.reduce((a, b) => a + b, 0) : 0}</b> extra practice questions tried in the extension</li></ul></section></div>

      ${misc.length ? `<section class="card"><h2>Misconceptions from multiple choice and hinge questions</h2><p class="muted">The wrong option chosen most often for each question, and the misconception behind it.</p><div class="tscroll"><table class="mis"><thead><tr><th>Lesson</th><th>Question</th><th>Right first time</th><th>Most common wrong answer</th></tr></thead><tbody>${misc.slice(0, 12).map((m) => `<tr><td>${E(m.q.lesson)}<br><small>${m.q.kind === "hinge" ? "Hinge" : "Multiple choice"} · L.O.${m.q.lo}</small></td><td>${E(m.q.q)}</td>${cell(pct(m.q.ok, m.q.tot), `${m.q.ok} of ${m.q.tot}`)}<td><b>${E(m.pick)}</b> (${m.share}%)${m.why ? `: ${E(m.why)}` : ""}</td></tr>`).join("")}</tbody></table></div></section>` : ""}

      ${lessonsIn.length > 1 && !F.lesson ? `<section class="card"><h2>Through the unit</h2><p class="muted">Right first time in each lesson${single ? "" : ", by class"}.</p>${line(trend, lessonsIn, { label: "Right first time by lesson" })}</section>` : ""}

      ${!single && cls.length > 1 ? `<section class="card"><h2>Classes compared</h2><div class="tscroll"><table class="cmp"><thead><tr><th>Class</th><th>Students</th><th>Handed in</th><th>Right first time</th><th>Exit tickets</th><th>Certain but wrong</th><th>Reached red</th><th>Book questions</th><th>Answers revealed</th><th>To support</th></tr></thead><tbody>${classCmp.map((x) => `<tr><th>${E(x.c)}</th><td>${x.n}</td>${cell(x.hand)}${cell(x.rft)}${cell(x.ex)}<td>${P(x.conf)}</td><td>${P(x.red)}</td>${cell(x.bq)}<td>${x.shown}</td><td>${x.sup}</td></tr>`).join("")}</tbody></table></div></section>` : ""}

      ${gaps.length ? `<section class="card"><h2>Groups</h2><p class="muted">Each group compared with the rest of the students selected. A negative gap means the group is behind.</p><div class="tscroll"><table class="cmp"><thead><tr><th>Group</th><th>Students</th><th>Handed in</th><th>Right first time</th><th>Exit tickets</th><th>Book questions</th></tr></thead><tbody>${gaps.map((x) => `<tr><th>${E(x.g)}</th><td>${x.a.n} <small class="muted">(others ${x.b.n})</small></td>${["hand", "rft", "ex", "bq"].map((k) => `<td>${P(x.a[k])} <small class="muted">vs ${P(x.b[k])}</small> <b class="gap ${x.a[k] !== null && x.b[k] !== null && x.a[k] < x.b[k] ? "neg" : ""}">${gap(x.a[k], x.b[k])}</b></td>`).join("")}</tr>`).join("")}</tbody></table></div></section>` : ""}

      <section class="card"><h2>Feedback and marking</h2><ul class="facts"><li><b>${R.fbItems}</b> questions with teacher feedback written in lessons (green pen)</li><li><b>${R.bqMarked.length}</b> book questions marked${R.turn.length ? `, typically within <b>${med(R.turn) < 24 ? Math.max(1, Math.round(med(R.turn))) + " hours" : Math.round(med(R.turn) / 24) + " days"}</b>` : ""}; ${R.bq.filter((b) => b.status === "try again").length} sent back with a new question</li><li><b>${R.notes.length}</b> notes sent to students outside lessons; ${R.replies.filter((r) => r.answered).length} answers received</li></ul></section>

      ${(() => { try { const ks = R.students.map((s) => ({ s, x: homeFlag(s.cls, s.name) })).filter((y) => y.x), fl = ks.filter((y) => y.x.flag), en = ks.filter((y) => y.x.enough).length;
        return `<section class="card hgap"><h2>In school vs out of hours</h2><p class="muted">Right first time on the same kinds of question in school hours (${E(hoursText())}, not in holidays) and outside them. A student is flagged when they do far better out of hours than in school, by ${HGAP}+ points more than their class's usual gap. ${en} of ${ks.length} students have enough answers both ways to compare. School hours are set in Settings.</p>
          ${fl.length ? `<ul class="facts">${fl.map(({ s, x }) => `<li><button type="button" class="link" data-hk="${E(s.k)}">${E(firstLast(s.name))}</button> <span class="muted">${E(s.cls)}</span> · in school <b>${x.inR}%</b> (${x.ni}) · out of hours <b>${x.outR}%</b> (${x.no}) · gap +${x.gap}, class usual ${x.norm > 0 ? "+" : ""}${x.norm}</li>`).join("")}</ul>` : `<p>No one stands out.</p>`}</section>`; } catch (e) { return ""; } })()}

      <section class="card"><h2>Students</h2><p class="muted">Select a student to see their lessons, objectives, book questions and notes. ⚑ marks students who may need support; ★ students working above expectations.</p>
        <div class="filters"><input type="search" data-sq placeholder="Search a name" aria-label="Search a name"><div class="seg">${[["all", "Everyone"], ["sup", `To support (${sup.length})`], ["star", `Above expectations (${stars.length})`]].map(([k, l]) => `<button type="button" data-sv="${k}" aria-pressed="${k === "all"}">${l}</button>`).join("")}</div></div>
        <div class="tscroll"><table class="sts"><thead><tr><th data-sort="name">Student</th><th data-sort="cls">Class</th><th data-sort="handed">Handed in</th><th data-sort="rft">Right first time</th><th data-sort="exr">Exit tickets</th><th data-sort="secure">Secure objectives</th><th data-sort="bOk">Book questions</th><th>Why flagged</th></tr></thead><tbody data-st></tbody></table></div></section>`;

    MGRID.mount(host, F, A, { key: KEY, user: USER, open: (cls, name, o) => student(host, cls, name, { key: KEY, user: USER, staff: STAFF_DATA, focus: o, back: () => draw(host) }) });
    host.querySelectorAll("[data-f]").forEach((s) => (s.onchange = () => { F[s.dataset.f] = s.value; if (s.dataset.f === "unit") F.lesson = ""; draw(host); }));
    host.querySelector("[data-print]").onclick = () => window.print();
    host.querySelector("[data-csv]").onclick = () => { const rows = [["Student", "Class", "Groups", "Lessons taught", "Handed in", "Right first time %", "Exit tickets %", "Secure objectives", "Objectives", "Book questions correct", "Book questions to retry", "Flags"]].concat(R.students.map((s) => [s.name, s.cls, s.groups.join(" "), s.taught, s.handed, s.rft ?? "", s.exr ?? "", s.secure, s.objN, s.bOk, s.bAgain, s.flags.join("; ")]));
      const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n"), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `SucceedEd ${scope.replace(/[^\w ·-]/g, "")}.csv`; document.body.appendChild(a); a.click(); a.remove(); };
    let view = "all", sortK = "name", dir = 1;
    const st = () => { const q = host.querySelector("[data-sq]").value.trim().toLowerCase(), list = R.students.filter((s) => (view === "all" || (view === "sup" ? s.support : s.star)) && (!q || s.name.toLowerCase().includes(q)))
      .sort((a, b) => { const x = a[sortK], y = b[sortK]; return (x === null ? -1 : y === null ? 1 : typeof x === "string" ? x.localeCompare(y) : x - y) * dir; });
      host.querySelector("[data-st]").innerHTML = list.map((s) => `<tr data-k="${E(s.k)}" tabindex="0"><th>${s.support ? `<span class="flag" title="${E(s.flags.join(", "))}">⚑</span>` : s.star ? `<span class="star">★</span>` : ""}${E(s.name)}${s.groups.length ? ` <small class="muted">${E(s.groups.join(", "))}</small>` : ""}</th><td>${E(s.cls)}</td><td>${s.handed}/${s.taught}</td>${cell(s.rft, `${s.tried} answers`)}${cell(s.exr, `${s.ex} exit questions`)}<td>${s.secure}/${s.objN}</td><td>${s.bOk ? `✓ ${s.bOk}` : ""}${s.bAgain ? ` · ✗ ${s.bAgain}` : ""}${s.bWait ? ` · ${s.bWait} to mark` : ""}</td><td>${E(s.flags.join(", "))}</td></tr>`).join("") || `<tr><td colspan="8" class="muted">No students match.</td></tr>`;
      host.querySelectorAll("[data-st] tr[data-k]").forEach((tr) => { const go = () => { const s = R.students.find((x) => x.k === tr.dataset.k); student(host, s.cls, s.name, { key: KEY, user: USER, staff: STAFF_DATA, back: () => draw(host) }); }; tr.onclick = go; tr.onkeydown = (e) => { if (e.key === "Enter") go(); }; }); };
    host.querySelector("[data-sq]").oninput = st;
    host.querySelectorAll("[data-hk]").forEach((b) => (b.onclick = () => { const s = R.students.find((x) => x.k === b.dataset.hk); if (s) student(host, s.cls, s.name, { key: KEY, user: USER, staff: STAFF_DATA, back: () => draw(host) }); }));
    host.querySelectorAll("[data-sv]").forEach((b) => (b.onclick = () => { view = b.dataset.sv; host.querySelectorAll("[data-sv]").forEach((z) => z.setAttribute("aria-pressed", z === b)); st(); }));
    host.querySelectorAll("[data-sort]").forEach((th) => (th.onclick = () => { const k = th.dataset.sort; dir = sortK === k ? -dir : k === "name" || k === "cls" ? 1 : -1; sortK = k; st(); }));
    st();
  }

  // ---- one student ----
  function profile(s) {
    const ch = A.chapters.filter((c) => nk(c.cls, c.name) === s.k).sort((a, b) => lnum(a.lesson) - lnum(b.lesson)), bq = A.bq.filter((b) => nk(b.cls, b.name) === s.k), notes = A.notes.filter((n) => n.cls === s.cls && (!n.name || nk(n.cls, n.name) === s.k));
    const ov = document.createElement("div"); ov.className = "bq-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    const verdict = (o, ex) => { const r = o.tried ? o.first / o.tried : null; if (ex && ex.res === 1 && (r === null || r >= 0.6)) return ["done", "Secure"]; if ((ex && ex.res === 3) || (o.tried >= 2 && r < 0.4)) return ["bad", "Needs work"]; if (!o.tried && (!ex || !ex.res)) return ["new", "Not enough yet"]; return ["going", "Getting there"]; };
    ov.innerHTML = `<div class="bq-win wide"><div class="bq-head"><div><b>${E(firstLast(s.name))}</b><span>${E(s.cls)}${s.groups.length ? ` · ${E(s.groups.join(", "))}` : ""}</span></div><button type="button" class="ghost dark" data-book>📚 Open their book</button><button type="button" class="ghost dark" data-x>✕ Close</button></div><div class="bq-body">
      <section class="kpis small">${tile(`${s.handed}/${s.taught}`, "Lessons handed in")}${tile(P(s.rft), "Right first time", "", rag(s.rft))}${tile(P(s.exr), "Exit tickets", "", rag(s.exr))}${tile(`${s.secure}/${s.objN}`, "Secure objectives")}</section>
      ${s.flags.length ? `<p class="warnline">⚑ ${E(s.flags.join(" · "))}</p>` : ""}
      ${ch.map((c) => `<section class="card"><h3>${E(c.lesson)} ${E(c.title)} <span class="st ${c.handed ? "done" : "going"}">${c.handed ? "Handed in " + day(c.at) : "In progress"}</span></h3>${(c.stats && c.stats.los || []).map((o) => { const ex = (c.stats.exit || []).find((x) => x.lo === o.n), [k, l] = verdict(o, ex); return `<div class="objrow"><span class="st ${k}">${l}</span><b>${E(o.head)}</b><small>${o.first}/${o.tried} right first time${ex && ex.res ? ` · exit ticket ${ex.res === 1 ? "right" : ex.res === 2 ? "right after a retry" : "not right"}${ex.conf ? ` (${["", "guessing", "fairly sure", "certain"][ex.conf]})` : ""}` : ""}${o.shown ? ` · ${o.shown} answers revealed` : ""}</small></div>`; }).join("") || `<p class="muted">No results recorded for this lesson.</p>`}</section>`).join("") || `<p class="muted">No lessons recorded yet.</p>`}
      ${bq.length ? `<section class="card"><h3>Book questions</h3>${bq.sort((a, b) => a.at - b.at).map((b) => `<div class="objrow"><span class="st ${b.status === "correct" ? "done" : b.status === "waiting" ? "going" : "bad"}">${b.status === "correct" ? "Correct" : b.status === "waiting" ? "To mark" : "Not yet"}</span><b>${E(b.lesson)}</b><small>attempt ${b.attempt} · ${when(b.at)}</small></div>`).join("")}</section>` : ""}
      ${notes.length ? `<section class="card"><h3>Notes from the teacher</h3>${notes.map((n) => { const r = A.replies.find((x) => nk(x.cls, x.name) === s.k && x.answered); return `<div class="objrow"><b>${when(n.at)}</b><small>${n.name ? "To this student" : "To the whole class"}${n.ask ? " · needs an answer" : ""}</small></div>`; }).join("")}</section>` : ""}
      </div></div>`;
    document.body.appendChild(ov); document.body.style.overflow = "hidden";
    const close = () => { ov.remove(); document.body.style.overflow = ""; };
    ov.querySelector("[data-x]").onclick = close; ov.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    ov.querySelector("[data-book]").onclick = () => { const u = ch.length ? ch[ch.length - 1].unit : F.unit; close(); BOOKS.book({ unit: u, cls: s.cls, name: s.name, key: KEY }); };
  }
  // ---- one student: every lesson's work, exit tickets, book questions, notes and what to work on ----
  // ---- Strengths and weaknesses: the student's mastery record (one status per objective, built by the live class script from classwork,
  // exit tickets, the teacher's marks, unit tests, Revise, Relearn, Fix it and the teacher's own judgement). Revise reads and writes the same record.
  const MAST = (() => {
    const NAME = { needs: "Needs work", improving: "Improving", developing: "Developing", secure: "Secure", none: "Not checked yet" }, ORDER = ["needs", "improving", "developing", "secure", "none"];
    const SRC = { lesson: "Classwork", exit: "Exit ticket", exitB: "Exit ticket B", marked: "Your marks", fix: "Fix it", test: "Unit test", check: "Revise check", relearn: "Relearn", revise: "Revise", teacher: "Teacher's judgement" };
    const dt = (t) => (t ? new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit" }) : "");
    (() => { const st = document.createElement("style"); st.textContent = `
.ms-card h2{margin:0}.ms-top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px;margin:0 0 12px}.ms-top p{margin:4px 0 0;color:#4F6267;font-size:14px;max-width:760px}
.ms-sum{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}.ms-sum button{border:1.5px solid #DCE3E5;background:#fff;border-radius:999px;padding:6px 14px;font:inherit;font-weight:600;font-size:14px;cursor:pointer;color:#0B1F24}.ms-sum button[aria-pressed=true]{border-color:#0F3D45;box-shadow:0 0 0 1px #0F3D45}
.ms-sum b{margin-right:6px}.ms-dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:0}
.ms-st{display:inline-block;font-size:12.5px;font-weight:700;border-radius:999px;padding:3px 10px;white-space:nowrap}
.st-needs .ms-dot,.ms-st.needs{background:#C2412D}.ms-st.needs{background:#FDECE9;color:#A8321F}.st-improving .ms-dot{background:#D99A1E}.ms-st.improving{background:#FFF3DC;color:#8A5A00}.st-developing .ms-dot{background:#4A6FB5}.ms-st.developing{background:#EAF0FB;color:#2E4C8F}.st-secure .ms-dot{background:#1F8A5B}.ms-st.secure{background:#E3F6EC;color:#1F6E46}.st-none .ms-dot{background:#B7C3C6}.ms-st.none{background:#F0F3F4;color:#5A6A6E}
.ms-unit{margin:16px 0 6px;font-size:13px;font-weight:700;color:#4F6267;text-transform:none}
.ms-row{display:grid;grid-template-columns:minmax(220px,2.2fr) 120px 110px minmax(180px,1.6fr) 96px;gap:12px;align-items:center;padding:10px 12px;border-top:1px solid #E6EDEE;cursor:pointer;background:#fff;border-left:0;border-right:0;border-bottom:0;width:100%;text-align:left;font:inherit;color:inherit}
.ms-row:hover{background:#F7FAFA}.ms-row .t b{display:block;font-size:14.5px}.ms-row .t small{color:#4F6267;font-size:12.5px}
.ms-bar{height:8px;border-radius:6px;background:#E8EEEF;overflow:hidden}.ms-bar i{display:block;height:100%;border-radius:6px;background:#0F3D45}.ms-pc{font-size:12px;color:#4F6267;margin-top:3px}
.ms-src{display:flex;flex-wrap:wrap;gap:4px}.ms-src span{font-size:11.5px;font-weight:600;border-radius:6px;padding:2px 7px;background:#F0F4F5;color:#33464B;white-space:nowrap}.ms-src span.ind{background:#E4EEF0;color:#0F3D45}
.ms-when{font-size:12.5px;color:#4F6267}.ms-when.over{color:#A8321F;font-weight:700}
.ms-more{padding:4px 14px 14px;border-top:1px dashed #DCE3E5;background:#FAFCFC}
.ms-hist{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:10px 0}.ms-hist .ar{color:#9FB3B7}.ms-hist small{color:#4F6267}
.ms-ev{width:100%;border-collapse:collapse;font-size:13px;margin:6px 0 0}.ms-ev th,.ms-ev td{text-align:left;padding:5px 8px;border-top:1px solid #E6EDEE;vertical-align:top}.ms-ev th{font-size:12px;color:#4F6267;font-weight:600}
.ms-judge{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0 0}.ms-judge input{min-width:240px;height:36px;border:1.5px solid #C9D3D6;border-radius:8px;padding:0 10px;font:inherit}
.ms-judge button{min-height:36px;padding:0 12px;border-radius:8px;border:1.5px solid #0F3D45;background:#fff;color:#0F3D45;font:inherit;font-weight:600;cursor:pointer}
.ms-empty{color:#4F6267}.ms-key{font-size:12.5px;color:#4F6267;margin:12px 0 0}
@media(max-width:900px){.ms-row{grid-template-columns:1fr 110px}.ms-row>:nth-child(3),.ms-row>:nth-child(4),.ms-row>:nth-child(5){display:none}}`; document.head.appendChild(st); })();
    function title(o, r) { const [l, n] = String(o).split("#"), b = (window.BQBANK || {})[l]; return (b && b.objectives && b.objectives[+n - 1]) || (r && r.title) || (+n ? `L.O.${n}` : "The lesson as a whole"); }
    function lessonOf(o, links) { const l = String(o).split("#")[0], x = (links || []).find((y) => String(y.id).toUpperCase() === l), b = (window.BQBANK || {})[l]; return { id: l, title: (x && x.title) || (b && b.title) || l, unit: (x && x.unit) || l.replace(/-L\d+$/, "") }; }
    const srcChips = (by) => Object.keys(SRC).filter((k) => by[k]).map((k) => `<span class="${["exit", "marked", "fix", "test", "check", "teacher"].includes(k) ? "ind" : ""}" title="${E(SRC[k])}: ${by[k][0]} of ${by[k][1]} (${by[k][2]} time${by[k][2] === 1 ? "" : "s"}, latest ${dt(by[k][3])})">${E(SRC[k])} ${Math.round((100 * by[k][0]) / Math.max(1, by[k][1]))}%</span>`).join("");
    const whenLine = (r) => r.st === "needs" ? `Since ${dt(r.flag || r.nd)}` : r.st === "improving" ? (r.over ? `Check overdue (${dt(r.due)})` : `Check due ${dt(r.due)}`) : r.st === "secure" && r.res ? `Resolved ${dt(r.res)}` : r.hist && r.hist.length ? `Since ${dt(r.hist[r.hist.length - 1][0])}` : "";
    async function mount(host, cls, name, ctx) {
      const box = host.querySelector("[data-mast]"); if (!box) return;
      box.innerHTML = `<section class="card ms-card"><h2>Strengths and weaknesses</h2><p class="muted">Loading their record…</p></section>`;
      let j = null; try { j = await HOME.get({ t: "mastery", key: ctx.key, user: ctx.user, cls, name, ev: 1 }); } catch (e) { j = null; }
      if (!box.isConnected) return;
      if (!j || !j.ok || j.hello) { box.innerHTML = !j || j.hello || j.error === "unknown" ? `<section class="card ms-card"><h2>Strengths and weaknesses</h2><p class="ms-empty">This needs the updated live class script (13 Dec 2026 x). Until it's deployed, "What to work on" below comes from their latest hand-ins only.</p></section>` : ""; return; }
      const rows = j.rows || [], ev = j.ev || [], F = { st: "" };
      // What to work on and the objectives tile now read the same record
      const work = host.querySelector("[data-mwork]"), tileH = host.querySelector("[data-mobj]");
      if (rows.length) {
        const need = rows.filter((r) => r.st === "needs").sort((a, b) => (a.flag || 0) - (b.flag || 0)), due = rows.filter((r) => r.st === "improving").sort((a, b) => b.over - a.over || a.due - b.due);
        if (work) work.innerHTML = `<h2>What to work on</h2>${need.length + due.length ? `<ul class="facts">${need.concat(due).slice(0, 8).map((r) => { const L = lessonOf(r.o, ctx.links); return `<li><span class="ms-st ${r.st}">${NAME[r.st]}</span> <b>${E(title(r.o, r))}</b> <span class="muted">${E(L.id)} · ${E(whenLine(r))}</span></li>`; }).join("")}</ul><p class="tiny">From their mastery record: the same list Revise works through with them.</p>` : `<p class="muted">Nothing needs work right now.</p>`}`;
        if (tileH) tileH.innerHTML = `<div class="kpi"><b>${rows.filter((r) => r.st === "secure").length}/${rows.filter((r) => r.st !== "none").length}</b><span>Secure objectives</span><small>${rows.filter((r) => r.st === "needs").length} need work</small></div>`;
      }
      const draw = () => {
        const n = {}; rows.forEach((r) => (n[r.st] = (n[r.st] || 0) + 1));
        const list = rows.filter((r) => !F.st || r.st === F.st).sort((a, b) => { const la = lessonOf(a.o, ctx.links), lb = lessonOf(b.o, ctx.links); return lnum(la.id) - lnum(lb.id) || la.id.localeCompare(lb.id) || a.o.localeCompare(b.o); });
        const units = [...new Set(list.map((r) => lessonOf(r.o, ctx.links).unit))];
        box.innerHTML = `<section class="card ms-card"><div class="ms-top"><div><h2>Strengths and weaknesses</h2><p>Every objective they've met, from all their work: classwork, exit tickets, your marks, unit tests and Revise. Revise works through the same record with them. Click an objective to see how it got there.</p></div>${ctx.own && !rows.length ? `<button type="button" class="ghost dark" data-mbf>Build the record from earlier work</button>` : ""}</div>
          ${rows.length ? `<div class="ms-sum">${[["", "All", rows.length]].concat(ORDER.filter((k) => n[k]).map((k) => [k, NAME[k], n[k]])).map(([k, l, c]) => `<button type="button" class="st-${k || "all"}" data-mf="${k}" aria-pressed="${F.st === k}">${k ? '<span class="ms-dot"></span>' : ""}<b>${c}</b>${E(l)}</button>`).join("")}</div>
          ${units.map((u) => `<div class="ms-unit">${E(u)}</div>${list.filter((r) => lessonOf(r.o, ctx.links).unit === u).map((r) => { const L = lessonOf(r.o, ctx.links), sc = r.s === null || r.s === undefined ? null : Math.round(r.s * 100);
            return `<button type="button" class="ms-row" data-mo="${E(r.o)}" aria-expanded="false"><span class="t"><b>${E(title(r.o, r))}</b><small>${E(L.id)} · ${E(L.title)}${+r.o.split("#")[1] ? ` · L.O.${r.o.split("#")[1]}` : ""}</small></span><span><span class="ms-st ${r.st}">${NAME[r.st]}</span></span>
              <span>${sc === null ? "" : `<div class="ms-bar"><i style="width:${sc}%"></i></div><div class="ms-pc">${sc}%</div>`}</span><span class="ms-src">${srcChips(r.by || {})}</span><span class="ms-when${r.over ? " over" : ""}">${E(whenLine(r))}</span></button><div class="ms-more" data-mm="${E(r.o)}" hidden></div>`; }).join("")}`).join("")}
          <p class="ms-key">Needs work: under ${Math.round(100 * j.rules.needs)}%. Secure: ${Math.round(100 * j.rules.secure)}% or more. Once something needs work, it only counts as secure again after a check they can't mark themselves (an exit ticket, your marks, a unit test or a Revise check marked by the computer) at least ${j.rules.gapDays} days after it was flagged; until then it shows as Improving. Your own judgement counts straight away. Highlighted sources are those checks.</p>`
          : `<p class="ms-empty">Nothing recorded yet. Their record fills in as they hand in lessons, take unit tests and revise.${ctx.own ? " To include work from before the record existed, use the button." : ""}</p>`}</section>`;
        box.querySelectorAll("[data-mf]").forEach((b) => (b.onclick = () => { F.st = b.dataset.mf; draw(); }));
        box.querySelectorAll("[data-mo]").forEach((b) => (b.onclick = () => { const o = b.dataset.mo, m = box.querySelector(`[data-mm="${CSS.escape(o)}"]`), open = m.hidden; m.hidden = !open; b.setAttribute("aria-expanded", String(open)); if (open) more(m, rows.find((r) => r.o === o)); }));
        const bf = box.querySelector("[data-mbf]"); if (bf) bf.onclick = async () => { bf.disabled = true; bf.textContent = "Building… (this can take a minute)";
          try { const r = await HOME.post({ t: "mbackfill", key: ctx.key, user: ctx.user }); if (!r.ok && r.error !== "done") throw new Error(); mount(host, cls, name, ctx); } catch (e) { bf.disabled = false; bf.textContent = "Couldn't build it: try again"; } };
      };
      const more = (m, r) => {
        const h = (r.hist || []).map((x) => `<span class="ms-st ${x[1]}">${NAME[x[1]] || x[1]}</span><small>${dt(x[0])} · ${E(SRC[x[2]] || x[2])}</small>`).join('<span class="ar">→</span>');
        const mine = ev.filter((e) => e.o === r.o).slice().reverse();
        m.innerHTML = `<div class="ms-hist">${h || '<small>No changes yet.</small>'}</div>
          <table class="ms-ev"><thead><tr><th>When</th><th>From</th><th>Result</th><th>Detail</th></tr></thead><tbody>${mine.map((e) => `<tr><td>${dt(e.t)}</td><td>${E(SRC[e.src] || e.src)}</td><td>${e.out ? `${+(+e.right).toFixed(1)} of ${e.out}` : "taken back"}</td><td>${E(e.d || "")}${e.by && e.by !== name && e.src !== "lesson" ? ` <span class="muted">· ${E(e.by)}</span>` : ""}</td></tr>`).join("")}</tbody></table>
          ${ctx.canEdit ? `<div class="ms-judge"><input type="text" maxlength="200" placeholder="A note on your judgement (optional)" data-jn><button type="button" data-jv="secure">They're secure on this</button><button type="button" data-jv="needs">This needs work</button>${(r.by || {}).teacher ? `<button type="button" data-jv="">Take back my judgement</button>` : ""}<span class="err" data-je></span></div>` : ""}`;
        m.querySelectorAll("[data-jv]").forEach((b) => (b.onclick = async () => { const er = m.querySelector("[data-je]"); er.textContent = "Saving…";
          try { const x = await HOME.post({ t: "mjudge", key: ctx.key, user: ctx.user, cls, name, o: r.o, v: b.dataset.jv, note: m.querySelector("[data-jn]").value.trim() }); if (!x || !x.ok) throw new Error(); mount(host, cls, name, ctx); } catch (e) { er.textContent = "Couldn't save. Try again."; } }));
      };
      draw();
      if (ctx.focus) { const b = box.querySelector(`.ms-row[data-mo="${CSS.escape(ctx.focus)}"]`); if (b) { b.click(); b.scrollIntoView({ block: "center" }); } } // opened from the class grid
    }
    return { mount };
  })();
  // ---- The class grid: every student against every objective, from the same mastery record (one class at a time) ----
  const MGRID = (() => {
    const NAME = { needs: "Needs work", improving: "Improving", developing: "Developing", secure: "Secure", none: "Not checked yet" }, CACHE = {};
    const S = { sort: "order" };
    (() => { const st = document.createElement("style"); st.textContent = `
.mg-top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px;margin:0 0 10px}.mg-top p{margin:4px 0 0;color:#4F6267;font-size:14px;max-width:820px}
.mg-key{display:flex;flex-wrap:wrap;gap:12px;font-size:13px;color:#33464B;margin:0 0 10px}.mg-key span{display:inline-flex;align-items:center;gap:6px}
.mg-c{display:inline-block;width:22px;height:22px;border-radius:5px;vertical-align:middle;position:relative}.mg-c.needs{background:#C2412D}.mg-c.improving{background:#E3A62F}.mg-c.developing{background:#6F8FCB}.mg-c.secure{background:#1F8A5B}.mg-c.none{background:#E3E9EB}
.mg-c.over::after{content:"";position:absolute;right:-3px;top:-3px;width:9px;height:9px;border-radius:50%;background:#7A1F12;border:2px solid #fff}
.mg-wrap{overflow:auto;max-height:70vh;border:1px solid #E6EDEE;border-radius:10px}
.mg{border-collapse:separate;border-spacing:0;font-size:13px}.mg th,.mg td{padding:4px 5px;text-align:center;background:#fff;border-bottom:1px solid #EEF2F3}
.mg thead th{position:sticky;top:0;z-index:2;background:#F6F9F9;font-weight:600;color:#33464B;vertical-align:bottom}.mg thead tr.l2 th{top:30px}.mg thead tr.l3 th{top:var(--mg3,94px)}
.mg th.nm{position:sticky;left:0;z-index:1;text-align:left;white-space:nowrap;font-weight:600;padding-right:14px;background:#fff}.mg thead th.nm{z-index:3;background:#F6F9F9}
.mg .les{border-left:2px solid #DCE3E5;font-size:12px;white-space:nowrap}.mg .ob{writing-mode:vertical-rl;transform:rotate(180deg);height:120px;max-height:120px;overflow:hidden;text-overflow:ellipsis;font-weight:500;font-size:12px;text-align:left;line-height:1.15}
.mg td.first,.mg th.first{border-left:2px solid #DCE3E5}.mg td button{border:0;background:none;padding:0;cursor:pointer;line-height:0}.mg td button:focus-visible{outline:2px solid #0F3D45;outline-offset:2px;border-radius:6px}
.mg .pc{font-weight:700;font-size:12px}.mg .pc.hi{color:#A8321F}.mg .pc.md{color:#8A5A00}.mg .pc.lo{color:#1F6E46}.mg .pc small{display:block;font-weight:400;color:#6B7680}
.mg-top3{margin:0 0 12px;padding:0;list-style:none}.mg-top3 li{margin:4px 0;font-size:14px}.mg-top3 b{color:#A8321F}
.mg-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.mg-bar .seg button{font-size:13px}`; document.head.appendChild(st); })();
    const title = (o) => { const [l, n] = o.split("#"), b = (window.BQBANK || {})[l]; return (b && b.objectives && b.objectives[+n - 1]) || (+n ? `L.O.${n}` : "The lesson as a whole"); };
    const lesTitle = (l) => { const b = (window.BQBANK || {})[l]; return (b && b.title) || ""; };
    const fullName = (n) => { const m = String(n).split(", "); return m.length === 2 ? `${m[1]} ${m[0]}` : n; };
    async function mount(host, F, A, ctx) {
      const box = host.querySelector("[data-mgrid]"); if (!box) return;
      const head = `<h2>Objectives across the class</h2>`;
      if (!F.cls) { const cs = Object.keys((A && A.classes) || {}).sort();
        box.innerHTML = `<section class="card">${head}<p class="muted">Every student against every objective, from their mastery record. Choose a class to see it.</p>${cs.length ? `<div class="mg-bar">${cs.map((c) => `<button type="button" class="ghost dark" data-mgc="${E(c)}">${E(c)}</button>`).join("")}</div>` : ""}</section>`;
        box.querySelectorAll("[data-mgc]").forEach((b) => (b.onclick = () => { const s = host.querySelector('[data-f="cls"]'); if (s) { s.value = b.dataset.mgc; s.dispatchEvent(new Event("change")); } })); return; }
      box.innerHTML = `<section class="card">${head}<p class="muted">Loading the class's record…</p></section>`;
      let j = CACHE[F.cls] && Date.now() - CACHE[F.cls].at < 120000 ? CACHE[F.cls].j : null;
      if (!j) { try { j = await HOME.get({ t: "masteryclass", key: ctx.key, user: ctx.user, cls: F.cls }); } catch (e) { j = null; } if (j && j.ok && !j.hello) CACHE[F.cls] = { at: Date.now(), j }; }
      if (!box.isConnected) return;
      if (!j || !j.ok || j.hello || !(j.students || []).every((x) => x.o)) { box.innerHTML = `<section class="card">${head}<p class="muted">This needs the updated live class script (13 Dec 2026 y).</p></section>`; return; }
      const inScope = (o) => { const l = o.split("#")[0]; return F.lesson ? l === F.lesson.toUpperCase() : !F.unit || l.split("-")[0] === String(F.unit).toUpperCase(); };
      const kids = j.students.slice().sort((a, b) => String(a.name).localeCompare(String(b.name)));
      let objs = [...new Set([].concat(...kids.map((k) => Object.keys(k.o))))].filter(inScope);
      const col = (o) => { const n = { needs: 0, improving: 0, developing: 0, secure: 0, none: 0 }; let seen = 0; kids.forEach((k) => { const x = k.o[o]; if (x) { n[x[0]] = (n[x[0]] || 0) + 1; if (x[0] !== "none") seen++; } else n.none++; }); return { n, seen, p: seen ? Math.round((100 * n.needs) / seen) : null }; };
      const C = {}; objs.forEach((o) => (C[o] = col(o)));
      const order = (a, b) => { const [la, na] = a.split("#"), [lb, nb] = b.split("#"); return lnum(la) - lnum(lb) || la.localeCompare(lb) || +na - +nb; };
      const draw = () => {
        const list = objs.slice().sort(S.sort === "weak" ? (a, b) => (C[b].p ?? -1) - (C[a].p ?? -1) || order(a, b) : order);
        const top = objs.filter((o) => C[o].n.needs).sort((a, b) => C[b].n.needs - C[a].n.needs || order(a, b)).slice(0, 3);
        if (!list.length) { box.innerHTML = `<section class="card">${head}<p class="muted">Nothing recorded for ${E(F.cls)}${F.lesson ? ` in ${E(F.lesson)}` : F.unit ? ` in this unit` : ""} yet. It fills in as they hand in lessons, take unit tests and revise.</p></section>`; return; }
        const lessons = []; list.forEach((o, i) => { const l = o.split("#")[0]; if (S.sort === "order" && lessons.length && lessons[lessons.length - 1].l === l) lessons[lessons.length - 1].n++; else lessons.push({ l, n: 1, i }); });
        const firsts = new Set(lessons.map((x) => x.i));
        box.innerHTML = `<section class="card"><div class="mg-top"><div>${head}<p>${E(F.cls)} · every student against every objective${F.lesson ? ` in ${E(F.lesson)}` : F.unit ? " in this unit" : ""}, from their mastery record (classwork, exit tickets, your marks, unit tests and Revise). Click a square to open that student on that objective.</p></div>
            <div class="mg-bar"><div class="seg">${[["order", "Lesson order"], ["weak", "Most needing work first"]].map(([k, l]) => `<button type="button" data-mgs="${k}" aria-pressed="${S.sort === k}">${l}</button>`).join("")}</div></div></div>
          ${top.length ? `<ul class="mg-top3">${top.map((o) => `<li><b>${C[o].n.needs} of ${C[o].seen}</b> need work on <b style="color:inherit">${E(title(o))}</b> <span class="muted">${E(o.split("#")[0])}${C[o].n.improving ? ` · ${C[o].n.improving} improving` : ""}</span></li>`).join("")}</ul>` : `<p class="muted">No objective needs work for anyone here right now.</p>`}
          <div class="mg-key">${["needs", "improving", "developing", "secure", "none"].map((k) => `<span><i class="mg-c ${k}"></i>${NAME[k]}</span>`).join("")}<span><i class="mg-c improving over"></i>Check overdue</span></div>
          <div class="mg-wrap"><table class="mg"><thead>
            ${S.sort === "order" ? `<tr><th class="nm"></th>${lessons.map((x) => `<th class="les" colspan="${x.n}" title="${E(lesTitle(x.l))}">${E(x.l)}</th>`).join("")}</tr>` : ""}
            <tr class="${S.sort === "order" ? "l2" : ""}"><th class="nm">Student</th>${list.map((o, i) => `<th class="${firsts.has(i) ? "first" : ""}" title="${E(o.split("#")[0])} · ${E(title(o))}"><div class="ob">${S.sort === "order" ? "" : E(o.split("#")[0]) + " · "}${E(title(o))}</div></th>`).join("")}</tr>
            <tr class="l3"><th class="nm">Need work</th>${list.map((o, i) => { const c = C[o]; return `<th class="${firsts.has(i) ? "first" : ""}"><span class="pc ${c.p === null ? "" : c.p >= 30 ? "hi" : c.p >= 10 ? "md" : "lo"}">${c.p === null ? "–" : c.p + "%"}<small>${c.n.needs}/${c.seen}</small></span></th>`; }).join("")}</tr></thead>
          <tbody>${kids.map((k) => `<tr><th class="nm">${E(fullName(k.name))}</th>${list.map((o, i) => { const x = k.o[o], st = x ? x[0] : "none";
            return `<td class="${firsts.has(i) ? "first" : ""}"><button type="button" data-mo="${E(o)}" data-sn="${E(k.name)}" aria-label="${E(fullName(k.name))}, ${E(title(o))}: ${NAME[st]}" title="${E(fullName(k.name))} · ${E(title(o))}
${NAME[st]}${x && x[1] !== null ? ` (${Math.round(x[1] * 100)}%)` : ""}${x && x[2] ? " · check overdue" : ""}"><i class="mg-c ${st}${x && x[2] ? " over" : ""}"></i></button></td>`; }).join("")}</tr>`).join("")}</tbody></table></div></section>`;
        { const t = box.querySelector(".mg thead tr.l2 th"), t3 = box.querySelector(".mg thead tr.l2"); if (t && t3) box.querySelector(".mg").style.setProperty("--mg3", 30 + t3.getBoundingClientRect().height + "px"); else { const r2 = box.querySelector(".mg thead tr:first-child"); if (r2) box.querySelector(".mg").style.setProperty("--mg3", r2.getBoundingClientRect().height + "px"); } }
        box.querySelectorAll("[data-mgs]").forEach((b) => (b.onclick = () => { S.sort = b.dataset.mgs; draw(); }));
        box.querySelectorAll(".mg td button").forEach((b) => (b.onclick = () => ctx.open(F.cls, b.dataset.sn, b.dataset.mo)));
      };
      draw();
    }
    return { mount };
  })();
  async function student(host, cls, name, ctx) {
    KEY = ctx.key; USER = ctx.user || ""; STAFF_DATA = ctx.staff || STAFF_DATA;
    host.innerHTML = `<div class="shead"><div><h1>${E(firstLast(name))}</h1><p class="ldg">Loading their work…</p></div></div>`;
    if (!A) { try { const j = (PRE && (await PRE)) || (await get({ t: "analysis", key: KEY, user: USER })); PRE = null; if (!j.ok) throw new Error(); A = j; } catch (e) { host.innerHTML = `<section class="card msg">Couldn't load their work. Try again in a moment.</section>`; return; } }
    const k = nk(cls, name), S = STAFF_DATA || {}, canEdit = S.role !== "leader", groups = A.groups[k] || [];
    const yr = (String(cls).match(/^(\d{1,2})/) || [])[1] || "";
    const links = (A.links || []).filter((x) => !x.hide && (x.classes ? x.classes.split(/[,\s]+/).map((c) => c.toUpperCase()).includes(String(cls).toUpperCase()) : !x.year || !yr || String(x.year) === yr));
    const mine = A.chapters.filter((c) => nk(c.cls, c.name) === k), classDid = {}; A.chapters.filter((c) => c.cls === String(cls).toUpperCase()).forEach((c) => { classDid[c.lesson] = Math.min(classDid[c.lesson] || Infinity, c.at); });
    const bqs = (S.bq || A.bq).filter((b) => nk(b.cls, b.name) === k), notes = (S.notes || A.notes).filter((n) => n.cls === String(cls).toUpperCase() && (!n.name || nk(n.cls, n.name) === k)), reps = (S.replies || A.replies).filter((r) => nk(r.cls, r.name) === k);
    const ids = [...new Set(links.map((x) => x.id).concat(mine.map((c) => c.lesson)))].sort((a, b) => lnum(a) - lnum(b) || String(a).localeCompare(b));
    const info = (id) => { const l = links.find((x) => x.id === id) || {}, c = mine.find((x) => x.lesson === id); return { id, title: (c && c.title) || l.title || id, unit: (c && (c.unitTitle ? `${c.unit} · ${c.unitTitle}` : c.unit)) || l.unit || "Lessons", unitKey: (c && c.unit) || l.unit || "", c }; };
    const rows = ids.map(info), units = [...new Set(rows.map((r) => r.unit))];
    const st = (r) => (r.c ? (r.c.handed ? "done" : "going") : classDid[r.id] ? "missed" : "new");
    const stLabel = { done: "Handed in", going: "In progress", missed: "Missed (class did it)", new: "Not started" };
    const rft = (c) => { let t = 0, f = 0; ((c && c.stats && c.stats.los) || []).forEach((o) => { t += o.tried; f += o.first; }); return t ? pct(f, t) : null; };
    const exitChips = (c) => ((c && c.stats && c.stats.exit) || []).map((x) => `<span class="xc ${x.res === 1 ? "g" : x.res === 2 ? "a" : x.res === 3 ? "r" : "n"}" title="L.O.${x.lo}: ${x.res === 1 ? "right first time" : x.res === 2 ? "right after a retry" : x.res === 3 ? "not right" : "not answered"}${x.conf ? `, ${["", "guessing", "fairly sure", "certain"][x.conf]}` : ""}">L.O.${x.lo} ${x.res === 1 ? "✓" : x.res === 2 ? "✓*" : x.res === 3 ? "✗" : "–"}${x.conf === 3 ? " ●" : ""}</span>`).join(" ") || `<span class="muted">–</span>`;
    const bqChip = (id) => { const t = bqs.filter((b) => b.lesson === id).sort((a, b) => a.attempt - b.attempt), l = t[t.length - 1]; if (!l) return `<span class="muted">–</span>`; return `<span class="st ${l.status === "correct" ? "done" : l.status === "waiting" ? "going" : "bad"}">${l.status === "correct" ? "✓ Correct" : l.status === "waiting" ? "To mark" : "Not yet"}${t.length > 1 ? ` (${t.length} tries)` : ""}</span>`; };
    // objectives across their lessons, with a verdict, and what to work on
    const objs = []; mine.forEach((c) => ((c.stats && c.stats.los) || []).forEach((o) => { const ex = ((c.stats.exit) || []).find((x) => x.lo === o.n), r = o.tried ? o.first / o.tried : null;
      const v = ex && ex.res === 1 && (r === null || r >= 0.6) ? "done" : (ex && ex.res === 3) || (o.tried >= 2 && r < 0.4) ? "bad" : !o.tried && (!ex || !ex.res) ? "new" : "going"; objs.push({ lesson: c.lesson, head: o.head, o, ex, v }); }));
    const todo = objs.filter((x) => x.v === "bad").concat(objs.filter((x) => x.v === "going")).slice(0, 6);
    const tot = mine.reduce((a, c) => { ((c.stats && c.stats.los) || []).forEach((o) => { a.t += o.tried; a.f += o.first; }); ((c.stats && c.stats.exit) || []).forEach((x) => { if (x.res) { a.e++; if (x.res === 1) a.eo++; } }); return a; }, { t: 0, f: 0, e: 0, eo: 0 });
    const F = { u: "", s: "" };
    host.innerHTML = `<div class="shead"><div><button type="button" class="link" data-back>← Back</button><h1>${E(firstLast(name))}</h1><p>${E(cls)}${groups.length ? ` · ${E(groups.join(", "))}` : ""}</p></div><div class="dvbtn"><button type="button" class="ghost dark" data-book>📚 Their book</button>${canEdit ? `<button type="button" class="ghost dark" data-note>✉ Send a note</button>` : ""}</div></div>
      <section class="kpis small">${tile(`${mine.filter((c) => c.handed).length}/${rows.filter((r) => st(r) !== "new" || r.c).length || rows.length}`, "Lessons handed in")}${tile(P(pct(tot.f, tot.t)), "Right first time", `${tot.f} of ${tot.t} answers`, rag(pct(tot.f, tot.t)))}${tile(P(pct(tot.eo, tot.e)), "Exit tickets right", `${tot.eo} of ${tot.e}`, rag(pct(tot.eo, tot.e)))}${`<div data-mobj>${tile(`${objs.filter((x) => x.v === "done").length}/${objs.length}`, "Secure objectives")}</div>`}</section>
      <div data-compose></div>
      <div data-mast></div><div data-gapp></div>
      ${(() => { try { return homeCard(cls, name); } catch (e) { return ""; } })()}
      <section class="card"><div class="allh"><h2>Lessons</h2><div class="lfil">${units.length > 1 ? `<select data-fu aria-label="Unit"><option value="">All units</option>${units.map((u) => `<option>${E(u)}</option>`).join("")}</select>` : ""}<div class="seg">${[["", "All"], ["done", "Handed in"], ["going", "In progress"], ["missed", "Missed"], ["new", "Not started"]].map(([v, l]) => `<button type="button" data-fs="${v}" aria-pressed="${v === ""}">${l}</button>`).join("")}</div></div></div>
        <div class="tscroll"><table class="sts stud"><thead><tr><th>Lesson</th><th>Status</th><th>Right first time</th><th>Exit ticket</th><th>Book question</th><th>Feedback</th><th></th></tr></thead><tbody data-rows></tbody></table></div><p class="tiny">Exit ticket: ✓ right first time · ✓* right after a retry · ✗ not right · ● the student was certain (a ✗ with ● points to a misconception).</p></section>
      <div class="two"><section class="card" data-mwork><h2>What to work on</h2>${todo.length ? `<ul class="facts">${todo.map((x) => `<li><span class="st ${x.v}">${x.v === "bad" ? "Needs work" : "Getting there"}</span> <b>${E(x.head)}</b> <span class="muted">${E(x.lesson)} · ${x.o.first}/${x.o.tried} right first time${x.ex && x.ex.res ? `, exit ticket ${x.ex.res === 1 ? "right" : x.ex.res === 2 ? "right after a retry" : "not right"}` : ""}</span></li>`).join("")}</ul>` : `<p class="muted">${objs.length ? "Every objective so far is secure." : "Nothing recorded yet."}</p>`}</section>
        <section class="card"><h2>Book questions</h2>${bqs.length ? `<ul class="facts">${bqs.sort((a, b) => b.at - a.at).map((b) => `<li><b>${E(b.lesson)}</b> attempt ${b.attempt} · ${when(b.at)} <span class="st ${b.status === "correct" ? "done" : b.status === "waiting" ? "going" : "bad"}">${b.status === "correct" ? "Correct" : b.status === "waiting" ? "To mark" : "Not yet"}</span>${b.fb ? `<br><span class="muted">“${E(b.fb)}”</span>` : ""}</li>`).join("")}</ul>${canEdit && bqs.some((b) => b.status === "waiting") ? `<button type="button" class="ghost dark" data-markit>Mark their book questions</button>` : ""}` : `<p class="muted">None answered yet.</p>`}</section></div>
      <section class="card"><h2>Notes</h2>${notes.length ? notes.sort((a, b) => b.at - a.at).map((n) => { const r = reps.find((x) => x.id === n.id); return `<div class="objrow"><b>${when(n.at)}</b><small>${n.name ? "To them" : "To the class"}${n.ask ? " · needs an answer" : ""}${r && r.seen ? " · seen" : ""}</small><p class="nt" style="flex-basis:100%;margin:2px 0 4px">${E(n.text || "")}</p>${r && r.text ? `<p style="flex-basis:100%;margin:0" class="muted"><b>Their answer:</b> ${E(r.text)}</p>` : ""}</div>`; }).join("") : `<p class="muted">No notes yet.</p>`}</section>`;
    const drawRows = () => { const list = rows.filter((r) => (!F.u || r.unit === F.u) && (!F.s || st(r) === F.s));
      host.querySelector("[data-rows]").innerHTML = list.map((r) => { const s = st(r), c = r.c, fb = c && c.stats ? (typeof c.stats.fb === "number" ? c.stats.fb : (c.stats.fb || []).length) : 0;
        return `<tr><th><small>${E(r.id)}</small>${E(r.title)}</th><td><span class="st ${s === "done" ? "done" : s === "going" ? "going" : s === "missed" ? "bad" : "new"}">${stLabel[s]}${c ? ` · ${day(c.at)}` : ""}</span></td>${c ? cell(rft(c)) : "<td class='muted'>–</td>"}<td>${exitChips(c)}</td><td>${bqChip(r.id)}</td><td>${fb ? `${fb} 🖊` : "–"}</td><td>${c ? `<button type="button" class="link" data-open="${E(r.id)}" data-unit="${E(c.unit)}">Open their work</button>` : ""}</td></tr>`; }).join("") || `<tr><td colspan="7" class="muted">No lessons match.</td></tr>`;
      host.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => BOOKS.book({ unit: b.dataset.unit, cls, name, key: KEY }, null, b.dataset.open))); };
    const fu = host.querySelector("[data-fu]"); if (fu) fu.onchange = () => { F.u = fu.value; drawRows(); };
    host.querySelectorAll("[data-fs]").forEach((b) => (b.onclick = () => { F.s = b.dataset.fs; host.querySelectorAll("[data-fs]").forEach((z) => z.setAttribute("aria-pressed", z === b)); drawRows(); }));
    drawRows();
    MAST.mount(host, cls, name, { canEdit, own: S.role === "owner" || !S.role || ctx.own, links, key: KEY, user: USER, focus: ctx.focus });
    GAPT.profile(host, cls, name, { canEdit, key: KEY, user: USER });
    host.querySelector("[data-back]").onclick = () => (ctx.back ? ctx.back() : null);
    host.querySelector("[data-book]").onclick = () => { const u = mine.length ? mine[mine.length - 1].unit : (rows[0] && rows[0].unitKey) || ""; BOOKS.book({ unit: u, cls, name, key: KEY }); };
    const mk = host.querySelector("[data-markit]"); if (mk && ctx.mark) mk.onclick = () => ctx.mark(cls, name);
    const nb = host.querySelector("[data-note]"); if (nb) nb.onclick = () => { const c = host.querySelector("[data-compose]");
      c.innerHTML = `<section class="card compose"><h2>Note to ${E(firstLast(name))}</h2><textarea rows="3" data-nt placeholder="Help, feedback, or a question for them to answer"></textarea><label class="check"><input type="checkbox" data-ask> They need to answer it</label><div class="row end"><span class="err" data-ne></span><button type="button" class="go" data-send>Send note</button></div></section>`;
      c.querySelector("[data-nt]").focus();
      c.querySelector("[data-send]").onclick = async () => { const t = c.querySelector("[data-nt]").value.trim(), er = c.querySelector("[data-ne]"); if (!t) return;
        er.textContent = "Sending…"; try { const j = await HOME.post({ t: "note", key: KEY, user: USER, cls, names: [name], text: t, ask: c.querySelector("[data-ask]").checked }); if (!j.ok) throw new Error(); c.innerHTML = `<p class="okline">✓ Sent. It's at the top of their home page.</p>`; } catch (e) { er.textContent = "Couldn't send it. Try again."; } }; };
  }
  // ---- Mind the Gap, staff side: each class's targets and percentages (its own tab), and one student's list (on their profile) ----
  const GAPT = (() => {
    const LV = ["Emerging", "Expected", "Exceeding"], C = ["#A8DCCB", "#4FB394", "#12806E"], N = () => window.GAPNAMES || {};
    const bars = (got) => `<span class="mg-bars" style="width:96px;display:inline-flex">${[0, 1, 2].map((i) => `<i style="${got > i ? `background:${C[i]}` : ""}"></i>`).join("")}</span>`;
    const sel = (v, attrs) => `<select ${attrs}>${LV.map((l, i) => `<option value="${i}"${i === v ? " selected" : ""}>${l}</option>`).join("")}</select>`;
    const name = (o) => { const x = N()[o]; return x ? x.n : o; };
    // how each question type is going, from Mind the Gap: weak (a recent wrong), strong (3 or more right since), or still to show
    const types = (r) => { const x = N()[r.o], out = { weak: [], strong: [] }; if (!x) return out;
      Object.keys(r.typ || {}).forEach((k) => { const [lv, t] = k.split(":").map(Number), v = r.typ[k], lab = `${x.t[t] || "Type " + (t + 1)} (${LV[lv]})`; if (v[1] >= 2) out.weak.push(lab); else if (v[1] < 1) out.strong.push(lab); }); return out; };
    async function tab(m, ctx) { // ctx: { key, user, classes, canEdit, open(cls, name) }
      const cs = ctx.classes.slice().sort(); let cls = (() => { try { return localStorage.getItem("jw-gapcls") || ""; } catch (e) { return ""; } })(); if (!cs.includes(cls)) cls = cs[0] || "";
      m.innerHTML = `<div class="shead"><div><h1>Mind the Gap</h1><p>Set the level each student has to reach. Once a topic on their Mind the Gap list reaches it, the student can remove it. A lesson section adds a topic when a student gets less than the first percentage right first time, or answers less than the second percentage of it.</p></div></div>
        <section class="card"><div class="mg-row"><label>Class <select data-c>${cs.map((c) => `<option${c === cls ? " selected" : ""}>${E(c)}</option>`).join("")}</select></label><span class="mg-row" data-thr></span></div></section><div data-g><p class="ldg">Loading…</p></div>`;
      const box = m.querySelector("[data-g]"), thrBox = m.querySelector("[data-thr]");
      const draw = async () => { box.innerHTML = `<p class="ldg">Loading…</p>`; let j; try { j = await get({ t: "gapclass", key: ctx.key, user: ctx.user, cls }); if (!j || !j.ok) throw new Error(j && j.error); } catch (e) { box.innerHTML = `<section class="card msg">${e.message === "key" ? "You can't see this class." : "Couldn't load this. Mind the Gap needs the updated live class script."}</section>`; return; }
        thrBox.innerHTML = ctx.canEdit ? `<label>Right first time below <input type="number" min="10" max="100" step="5" value="${j.thr.f}" data-f>%</label><label>Answered below <input type="number" min="10" max="100" step="5" value="${j.thr.d}" data-d>%</label><button type="button" class="sh-line" data-st>Save</button><span class="muted" data-sm></span>` : `<span class="muted">Right first time below ${j.thr.f}% · answered below ${j.thr.d}%</span>`;
        const st = thrBox.querySelector("[data-st]"); if (st) st.onclick = async () => { st.disabled = true; const sm = thrBox.querySelector("[data-sm]"); try { const r = await HOME.post({ t: "gapthr", key: ctx.key, user: ctx.user, cls, f: +thrBox.querySelector("[data-f]").value, d: +thrBox.querySelector("[data-d]").value }); if (!r || !r.ok) throw new Error(); sm.textContent = `✓ Saved: ${r.thr.f}% and ${r.thr.d}%.`; } catch (e) { sm.textContent = "Couldn't save: try again."; } st.disabled = false; };
        const S = j.students || [];
        box.innerHTML = `${ctx.canEdit ? `<section class="card"><div class="mg-row"><label>Set the whole class to ${sel(1, "data-all")}</label><button type="button" class="sh-solid" data-apply>Apply</button><span class="muted" data-am></span></div></section>` : ""}
          <div class="card" style="padding:0;overflow-x:auto"><table class="mg-t"><thead><tr><th scope="col" style="width:30%">Student</th><th scope="col" style="width:22%">Target level</th><th scope="col">On their list</th><th scope="col">At target</th><th scope="col">Removed</th></tr></thead>
          <tbody>${S.map((s, i) => `<tr><th scope="row"><button type="button" class="link" data-open="${i}">${E(firstLast(s.name))}</button></th><td>${ctx.canEdit ? sel(s.target, `data-t="${i}" aria-label="Target level for ${E(firstLast(s.name))}"`) : LV[s.target]}</td><td>${s.on}</td><td>${s.at}</td><td>${s.rm}</td></tr>`).join("") || `<tr><td colspan="5" class="muted">No students in this class.</td></tr>`}</tbody></table></div>
          <p class="muted">Changing a level here also changes it on the student's profile, and the other way round.</p>`;
        box.querySelectorAll("[data-t]").forEach((s) => (s.onchange = async () => { s.disabled = true; try { const r = await HOME.post({ t: "gaptarget", key: ctx.key, user: ctx.user, cls, names: [S[+s.dataset.t].name], target: +s.value }); if (!r || !r.ok) throw new Error(); } catch (e) { alert("Couldn't save that. Try again."); } s.disabled = false; }));
        box.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => ctx.open && ctx.open(cls, S[+b.dataset.open].name)));
        const ap = box.querySelector("[data-apply]"); if (ap) ap.onclick = async () => { ap.disabled = true; const am = box.querySelector("[data-am]"); try { const r = await HOME.post({ t: "gaptarget", key: ctx.key, user: ctx.user, cls, names: S.map((s) => s.name), target: +box.querySelector("[data-all]").value }); if (!r || !r.ok) throw new Error(); draw(); } catch (e) { am.textContent = "Couldn't save: try again."; ap.disabled = false; } };
      };
      m.querySelector("[data-c]").onchange = (e) => { cls = e.target.value; try { localStorage.setItem("jw-gapcls", cls); } catch (x) { /* fine */ } draw(); };
      draw();
    }
    async function profile(host, cls, nm, ctx) { // the section on a student's profile
      const box = host.querySelector("[data-gapp]"); if (!box) return;
      box.innerHTML = `<section class="card"><h2>Mind the Gap</h2><p class="muted">Loading…</p></section>`;
      let j; try { j = await get({ t: "gap", key: ctx.key, user: ctx.user, cls, name: nm }); if (!j || !j.ok) throw new Error(); } catch (e) { box.innerHTML = `<section class="card"><h2>Mind the Gap</h2><p class="muted">Mind the Gap needs the updated live class script.</p></section>`; return; }
      if (!box.isConnected) return;
      const rows = (j.rows || []).filter((r) => r.in || r.rm).sort((a, b) => (b.in - a.in) || a.o.localeCompare(b.o));
      box.innerHTML = `<section class="card"><div class="mg-row" style="justify-content:space-between"><h2 style="margin:0">Mind the Gap</h2><label>Target level ${ctx.canEdit ? sel(j.target, "data-pt") : `<b>${LV[j.target]}</b>`}</label></div>
        ${rows.length ? `<div style="overflow-x:auto"><table class="mg-t"><thead><tr><th scope="col" style="width:34%">Topic</th><th scope="col" style="width:26%">Level reached</th><th scope="col">Question types</th><th scope="col" style="width:16%">Status</th></tr></thead><tbody>
          ${rows.map((r) => { const t = types(r), why = Object.keys(r.why || {}).map((k) => ({ lesson: "lesson", exit: "exit ticket", dn: "Do Now", test: "unit test" })[k] || k).join(", ");
            return `<tr><th scope="row"><small class="muted">${E(r.o.split("#")[0])}</small><br>${E(name(r.o))}</th><td>${bars(r.got)} ${r.got ? LV[r.got - 1] : "Not yet"}</td>
              <td>${t.weak.length ? `<div><b style="color:#9A2E1F">Weak:</b> ${E(t.weak.join(", "))}</div>` : ""}${t.strong.length ? `<div><b style="color:#1F6B45">Strong:</b> ${E(t.strong.join(", "))}</div>` : ""}${!t.weak.length && !t.strong.length ? `<span class="muted">${r.n ? "Not enough answers yet" : "Not started"}</span>` : ""}</td>
              <td>${r.in ? `${r.got >= j.target + 1 ? "<b style='color:#0F6E5E'>At target</b> · " : ""}on their list<br><small class="muted">from ${E(why)}</small>` : `Removed by them · ${day(r.rm)}`}</td></tr>`; }).join("")}</tbody></table></div>` : `<p class="muted">Nothing on their list yet. Topics are added from Do Now, exit tickets, unit tests and lesson sections.</p>`}</section>`;
      const pt = box.querySelector("[data-pt]"); if (pt) pt.onchange = async () => { pt.disabled = true; try { const r = await HOME.post({ t: "gaptarget", key: ctx.key, user: ctx.user, cls, names: [nm], target: +pt.value }); if (!r || !r.ok) throw new Error(); profile(host, cls, nm, ctx); } catch (e) { alert("Couldn't save that. Try again."); pt.disabled = false; } };
    }
    (() => { const s = document.createElement("style"); s.textContent = `.mg-row{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center}.mg-row label{display:flex;gap:8px;align-items:center;font-weight:600}.mg-row input[type=number]{width:70px}
.mg-t{width:100%;border-collapse:separate;border-spacing:0}.mg-t th,.mg-t td{text-align:left;padding:10px 14px;border-bottom:1px solid var(--rule,#E1E8EA);vertical-align:top}.mg-t thead th{background:var(--soft,#EEF3F4);font-size:13px}
.mg-t tbody tr:last-child th,.mg-t tbody tr:last-child td{border-bottom:0}.mg-bars{display:flex;gap:4px}.mg-bars i{display:block;height:10px;flex:1;border-radius:999px;background:#E3E9EB}`; document.head.appendChild(s); })();
    return { tab, profile };
  })();
  return { mount, prefetch, student, data, setClass, reload, peek: () => A, homeFlag, gapTab: GAPT.tab };
})();
