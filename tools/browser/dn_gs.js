// ---------- the Do Now: spaced (the lesson's own four questions), our mistakes, or a mix of both ----------
// Each class has a default (Outstanding work → the class's card) and the teacher can switch for one lesson on the Do Now slide.
// "Our mistakes" and the mix use the class's records: a question is a class mistake when at least the class's threshold (30% unless
// changed) got it wrong first time (at least 3 tried), or someone in the class has an open misconception tag on it. Each question then
// follows a cycle, kept in the sheet "Do Now cycle": right next time → Secured, then back once after 2 weeks as a check → Done;
// still wrong → Resting for 2 lessons, then back; still wrong after 3 times → Reteach (listed on the class's card, no longer used).
// The questions come from the recap bank (recap <version>.json beside the lesson pages): each lesson's auto-marked questions, with new numbers.
const DNS_HEAD = ["Class", "Lesson", "Made", "Mode", "Questions", "Checked"];
const DNC_HEAD = ["Class", "Question", "Lesson title", "Which question", "Status", "Times shown", "Last shown", "Last % wrong first time", "Next check", "Updated"];
const DN_MODES = ["spaced", "mistakes", "mix"];
function dnBank(lessons) { // { LESSON: { t: title, u: unit, i: { key: { l: label, v: [versions] } } } } for the lessons asked for
  const m = manifest(), x = m && m.recap, out = {}; if (!x) return out;
  const want = lessons.filter(function (L, i) { return L && lessons.indexOf(L) === i; }), cache = CacheService.getScriptCache(), keys = want.map(function (L) { return "rb:" + x.v + ":" + L; }), got = keys.length ? cache.getAll(keys) : {}; let miss = false;
  want.forEach(function (L, i) { const v = got[keys[i]]; if (v) { if (v !== "-") out[L] = JSON.parse(v); } else miss = true; });
  if (!miss) return out;
  const it = pagesFolder().getFilesByName("recap " + x.v + ".json"); if (!it.hasNext()) return out;
  const all = JSON.parse(it.next().getBlob().getDataAsString("UTF-8")), put = {};
  Object.keys(all).forEach(function (L) { const s = JSON.stringify(all[L]); if (s.length < 95000) put["rb:" + x.v + ":" + L] = s; });
  want.forEach(function (L) { if (!all[L]) put["rb:" + x.v + ":" + L] = "-"; });
  const ks = Object.keys(put); for (let i = 0; i < ks.length; i += 20) { const part = {}; ks.slice(i, i + 20).forEach(function (k) { part[k] = put[k]; }); try { cache.putAll(part, 21600); } catch (e) { /* read the file again next time */ } }
  want.forEach(function (L) { if (all[L]) out[L] = all[L]; });
  return out;
}
function dnCycle(cls) {
  const sh = sheetOf("Do Now cycle", DNC_HEAD), v = sh.getDataRange().getValues(), o = {};
  for (let i = 1; i < v.length; i++) if (cleanCls(v[i][0]) === cls) o[String(v[i][1])] = { row: i + 1, st: String(v[i][4] || ""), shown: +v[i][5] || 0, last: v[i][6] ? new Date(v[i][6]).getTime() : 0, pct: v[i][7] === "" || v[i][7] === null ? null : +v[i][7], next: v[i][8] ? new Date(v[i][8]).getTime() : 0, title: String(v[i][2] || ""), label: String(v[i][3] || "") };
  return { sh: sh, o: o };
}
function dnCycleSet(C, cls, src, x) { // one question's row in "Do Now cycle"
  const was = C.o[src] || {}, y = Object.assign({}, was, x);
  const row = [cls, src, y.title || "", y.label || "", y.st || "", y.shown || 0, y.last ? new Date(y.last) : "", y.pct === null || y.pct === undefined ? "" : y.pct, y.next ? new Date(y.next) : "", new Date()];
  if (was.row) C.sh.getRange(was.row, 1, 1, row.length).setValues([row]); else { C.sh.appendRow(row); y.row = C.sh.getLastRow(); }
  C.o[src] = y;
}
function dnClassStats(cls) { // the lessons this class has done: when (taught live, or the second student's first record) and each student's latest record
  const latest = {}, starts = {}, at = {};
  bookIndex().forEach(function (r) { if (r[3] !== cls) return; const L = String(r[5]).toUpperCase(), n = nameKey(r[4]), k = n + "|" + L; if (!latest[k] || r[0] > latest[k][0]) latest[k] = r; const s = starts[L] || (starts[L] = {}); if (!s[n] || r[0] < s[n]) s[n] = r[0]; });
  Object.keys(starts).forEach(function (L) { const t = Object.keys(starts[L]).map(function (n) { return starts[L][n]; }).sort(function (a, b) { return a - b; }); at[L] = t[Math.min(1, t.length - 1)]; });
  rowsOf("Taught", TAUGHT_HEAD).forEach(function (r) { if (cleanCls(r[1]) !== cls) return; const L = String(r[2]).toUpperCase(), t = new Date(r[0]).getTime(); if (!at[L] || t < at[L]) at[L] = t; });
  const rows = Object.keys(latest).map(function (k) { return latest[k]; }); let prog = {}; try { prog = rowStats(rows); } catch (e) { prog = {}; }
  const stats = {}; rows.forEach(function (r) { let st = null; try { st = prog[r[7]] ? JSON.parse(prog[r[7]]) : null; } catch (e) { st = null; } if (st) (stats[String(r[5]).toUpperCase()] = stats[String(r[5]).toUpperCase()] || []).push(st); });
  return { at: at, stats: stats };
}
function dnSetRows(cls) { const sh = sheetOf("Do Now sets", DNS_HEAD), v = sh.getDataRange().getValues(), out = [];
  for (let i = 1; i < v.length; i++) if (cleanCls(v[i][0]) === cls) { let qs = []; try { qs = JSON.parse(v[i][4] || "[]"); } catch (e) { qs = []; } out.push({ row: i + 1, lesson: String(v[i][1]).toUpperCase(), made: new Date(v[i][2]).getTime(), mode: String(v[i][3] || "spaced"), qs: qs, checked: !!v[i][5] }); }
  return { sh: sh, rows: out };
}
function dnEvaluate(cls, cur, S, C, R, thr) { // the results of earlier Do Nows: each question moves on in its cycle
  const now = Date.now();
  R.rows.forEach(function (s) { if (s.checked || s.lesson === cur) return; const recs = S.stats[s.lesson] || [], old = now - s.made > 7 * 864e5; let open = false, changed = false;
    s.qs.forEach(function (q, slot) { if (!q || !q.src || q.ev) return; let n = 0, w = 0; recs.forEach(function (st) { const d = (st.dn || [])[slot]; if (!d || !d.res) return; n++; if (d.res > 1) w++; });
      const x = C.o[q.src] || { shown: 1 };
      if (n < 3) { if (!old) { open = true; return; } q.ev = 1; changed = true; dnCycleSet(C, cls, q.src, x.st === "Checking" ? { st: "Secured", next: now + 7 * 864e5 } : { st: "Resting" }); return; } // too few answers after a week: it rests and comes back
      const pct = Math.round(100 * w / n); q.ev = 1; changed = true;
      if (pct < thr) dnCycleSet(C, cls, q.src, x.st === "Checking" ? { st: "Done", pct: pct, next: 0 } : { st: "Secured", pct: pct, next: now + 14 * 864e5 });
      else dnCycleSet(C, cls, q.src, { st: (x.shown || 1) >= 3 ? "Reteach" : "Resting", pct: pct, next: 0 }); });
    if (changed || !open) R.sh.getRange(s.row, 5, 1, 2).setValues([[JSON.stringify(s.qs), open ? "" : new Date()]]); });
}
function dnSince(R, t) { const seen = {}; R.rows.forEach(function (s) { if (s.made > t) seen[s.lesson] = 1; }); return Object.keys(seen).length; } // lessons the class has opened since
function dnEligible(x, R, now) { // "new", "check" (2 weeks after it was secured), "again" (after resting), or null
  if (!x || !x.st) return "new"; if (x.st === "Secured") return x.next && now >= x.next ? "check" : null;
  if (x.st === "Resting") return dnSince(R, x.last) >= 2 ? "again" : null; return null; // Showing, Checking (waiting for results), Reteach, Done
}
function dnCandidates(cls, cur, S, C, R, B, thr) {
  const now = Date.now(), done = Object.keys(S.at).filter(function (L) { return L !== cur && B[L] && S.at[L] < now; }).sort(function (a, b) { return S.at[b] - S.at[a]; });
  const recent = done.slice(0, 5), c = {}, add = function (src, o) { if (!c[src]) c[src] = { src: src, L: src.split("|")[0], k: src.split("|")[1], pct: 0, n: 0, tags: 0, recent: false }; Object.assign(c[src], o); };
  done.forEach(function (L) { const t = {}; (S.stats[L] || []).forEach(function (st) { const seen = {}; (st.qs || []).forEach(function (q) { const k = String(q.k || "").split("~")[0]; if (!q.r || seen[k] || !B[L].i[k]) return; seen[k] = 1; const x = t[k] || (t[k] = { n: 0, w: 0 }); x.n++; if (q.r > 1) x.w++; }); });
    Object.keys(t).forEach(function (k) { const x = t[k]; if (x.n < 3) return; const pct = Math.round(100 * x.w / x.n); if (pct >= thr) add(L + "|" + k, { pct: pct, n: x.n, recent: recent.indexOf(L) >= 0 }); }); });
  try { tagRows().forEach(function (x) { if (x.cls !== cls || x.st === "done" || x.lesson === cur) return; const k = x.k.split("~")[0], src = x.lesson + "|" + k; if (!B[x.lesson] || !B[x.lesson].i[k]) return; add(src, { tags: ((c[src] || {}).tags || 0) + 1 }); }); } catch (e) { /* no tags yet */ }
  const list = [];
  Object.keys(c).forEach(function (src) { const x = c[src], e = dnEligible(C.o[src], R, now); if (!e || (e === "new" && !x.recent && !x.tags)) return; x.why = e === "check" ? "check" : e === "again" ? "again" : x.tags ? "tag" : "mistake"; list.push(x); });
  Object.keys(C.o).forEach(function (src) { if (c[src]) return; const L = src.split("|")[0], k = src.split("|")[1], e = dnEligible(C.o[src], R, now); if (L === cur || !B[L] || !B[L].i[k] || (e !== "check" && e !== "again")) return; list.push({ src: src, L: L, k: k, pct: C.o[src].pct || 0, n: 0, tags: 0, why: e }); });
  const rank = { tag: 0, mistake: 1, again: 2, check: 3 };
  list.sort(function (a, b) { return rank[a.why] - rank[b.why] || b.tags - a.tags || b.pct - a.pct; });
  return { list: list, last: done[0] || "" };
}
function dnPick(mode, cand, at) { // four slots; null = the lesson's own question for that slot
  const out = [null, null, null, null], used = {}, now = Date.now(), day = 864e5;
  if (mode === "mistakes") { let i = 0; cand.list.forEach(function (x) { if (i < 4 && !used[x.L]) { used[x.L] = 1; out[i++] = x; } }); return out; }
  const win = [null, [5, 13], [20, 50], [300, 800]]; // the mix: last lesson, last week, last month, last year, each with that time's worst mistake
  win.forEach(function (w, s) { const x = cand.list.filter(function (y) { if (used[y.L]) return false; if (!w) return y.L === cand.last; const a = (now - (at[y.L] || 0)) / day; return a >= w[0] && a <= w[1]; })[0]; if (x) { used[x.L] = 1; out[s] = x; } });
  return out;
}
const DN_WHY = { tag: "MISCONCEPTION", mistake: "OUR MISTAKES", again: "ONE MORE GO", check: "2-WEEK CHECK" }, DN_SLOT = ["LAST LESSON", "LAST WEEK", "LAST MONTH", "LAST YEAR"];
function dnName(L, B) { const m = String(L).match(/^U(\d+)-L(\d+)$/); return (m ? "U" + m[1] + " L" + m[2] : L) + (B[L] && B[L].t ? " " + String(B[L].t).replace(/\$[^$]*\$/g, "").trim() : ""); }
function dnMake(cls, cur, mode, R) { // a new Do Now for this class and lesson, recorded in "Do Now sets"
  mode = DN_MODES.indexOf(mode) >= 0 ? mode : ruleOf(cls).dnMode; const thr = ruleOf(cls).dnThr, now = Date.now(); let qs = [null, null, null, null];
  R = R || dnSetRows(cls); const C = dnCycle(cls);
  const prev = R.rows.filter(function (s) { return s.lesson === cur; })[0];
  if (prev) prev.qs.forEach(function (q) { if (q && q.src && q.was && !q.ev) dnCycleSet(C, cls, q.src, q.was); }); // a remade Do Now: the questions it had go back to how they were
  if (mode !== "spaced") {
    const S = dnClassStats(cls), lessons = Object.keys(S.at); try { tagRows().forEach(function (x) { if (x.cls === cls) lessons.push(x.lesson); }); } catch (e) { /* no tags */ }
    Object.keys(C.o).forEach(function (src) { lessons.push(src.split("|")[0]); });
    const B = dnBank(lessons); dnEvaluate(cls, cur, S, C, R, thr);
    const pick = dnPick(mode, dnCandidates(cls, cur, S, C, R, B, thr), S.at);
    qs = pick.map(function (x, s) { if (!x) return null; const was = C.o[x.src] ? { st: C.o[x.src].st, shown: C.o[x.src].shown, last: C.o[x.src].last, next: C.o[x.src].next } : { st: "", shown: 0, last: 0, next: 0 }, b = B[x.L].i[x.k];
      dnCycleSet(C, cls, x.src, { st: x.why === "check" ? "Checking" : "Showing", shown: (was.shown || 0) + 1, last: now, pct: C.o[x.src] && C.o[x.src].pct !== null && C.o[x.src].pct !== undefined ? C.o[x.src].pct : x.pct, next: 0, title: B[x.L].t, label: b.l });
      return { src: x.src, why: x.why, ver: Math.min(was.shown || 0, b.v.length - 1), tag: (mode === "mix" ? DN_SLOT[s] : DN_WHY[x.why]) + " · " + dnName(x.L, B), was: was }; });
  }
  const row = [cls, cur, new Date(now), mode, JSON.stringify(qs), ""];
  if (prev) R.sh.getRange(prev.row, 1, 1, row.length).setValues([row]); else R.sh.appendRow(row);
  return { mode: mode, made: now, qs: qs };
}
function dnFull(s) { // a Do Now with each question's words, answer, checks and diagram, for the lesson
  const B = dnBank(s.qs.filter(Boolean).map(function (q) { return q.src.split("|")[0]; }));
  return { mode: s.mode, made: s.made, qs: s.qs.map(function (q) { if (!q) return null; const L = q.src.split("|")[0], k = q.src.split("|")[1], b = B[L] && B[L].i[k]; if (!b) return null; const v = b.v[Math.min(q.ver || 0, b.v.length - 1)];
    return { src: q.src, why: q.why, tag: q.tag, q: v.q, a: v.a, parts: v.p, graph: v.g || null, line: v.line || null }; }) };
}
function dnSet(p) { // ?t=dnset&cls=&lesson=: this class's Do Now for this lesson (made the first time anyone asks, then the same for everyone)
  const cls = cleanCls(p.cls), cur = String(p.lesson || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 10); if (!cls || !cur) return { ok: false, error: "empty" };
  if (!classLists()[cls]) return { ok: false, error: "class" };
  const cache = CacheService.getScriptCache(), ck = "dnset:" + cls + "|" + cur; let s = JSON.parse(cache.get(ck) || "null");
  if (!s) { const lock = LockService.getScriptLock(); if (!lock.tryLock(25000)) return { ok: false, busy: true };
    try { s = JSON.parse(cache.get(ck) || "null"); if (!s) { const R = dnSetRows(cls), was = R.rows.filter(function (x) { return x.lesson === cur; })[0];
      s = was ? { mode: was.mode, made: was.made, qs: was.qs } : dnMake(cls, cur, "", R); cache.putAll({ [ck]: JSON.stringify(s), ["dnv:" + cls + "|" + cur]: String(s.made) }, 21600); } } finally { lock.releaseLock(); } }
  return Object.assign({ ok: true, cls: cls, def: ruleOf(cls).dnMode }, dnFull(s));
}
function dnMode(d) { // the teacher switches this lesson's Do Now for a class ("" = the class's usual)
  const w = who(d), cls = cleanCls(d.cls), cur = String(d.lesson || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 10); if (!mayEdit(w, cls)) return { ok: false, error: "key" }; if (!cur) return { ok: false, error: "empty" };
  const lock = LockService.getScriptLock(); if (!lock.tryLock(25000)) return { ok: false, error: "busy" };
  let s; try { s = dnMake(cls, cur, String(d.mode || "")); CacheService.getScriptCache().putAll({ ["dnset:" + cls + "|" + cur]: JSON.stringify(s), ["dnv:" + cls + "|" + cur]: String(s.made) }, 21600); } finally { lock.releaseLock(); }
  return Object.assign({ ok: true, cls: cls, def: ruleOf(cls).dnMode }, dnFull(s));
}
function dnInfo(classes) { // for each class's card: the questions to reteach, and how many are in the cycle
  const o = {}; Object.keys(classes).forEach(function (c) { o[c] = { reteach: [], active: 0, secured: 0, done: 0 }; });
  const sh = records().getSheetByName("Do Now cycle"); if (!sh) return o;
  sh.getDataRange().getValues().slice(1).forEach(function (r) { const c = cleanCls(r[0]); if (!o[c]) return; const st = String(r[4] || "");
    if (st === "Reteach") o[c].reteach.push({ src: String(r[1]), title: String(r[2] || ""), label: String(r[3] || ""), pct: r[7] === "" ? null : +r[7], shown: +r[5] || 0, at: r[6] ? new Date(r[6]).getTime() : 0 });
    else if (st === "Done") o[c].done++; else if (st === "Secured") o[c].secured++; else o[c].active++; });
  return o;
}
function dnReteachDone(d) { // the teacher has retaught it: it leaves the list (and can come back as a class mistake later)
  const w = who(d), cls = cleanCls(d.cls); if (!mayEdit(w, cls)) return { ok: false, error: "key" };
  const C = dnCycle(cls), src = String(d.src || ""); if (!C.o[src]) return { ok: false, error: "none" };
  dnCycleSet(C, cls, src, { st: "Secured", next: Date.now() + 7 * 864e5 }); return { ok: true };
}

