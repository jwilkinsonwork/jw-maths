/**
 * JW Maths · live class and hand-in
 * Students' lessons send their progress here every few seconds; your Live class view reads it.
 * Hand-ins are saved as PDFs in your Drive, in "JW Maths hand-ins / <lesson> / <class>", with a log sheet.
 *
 * Setup: Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the web app URL.
 */
const TEACHER_KEY_HERE = "CHANGE-THIS-WORD";   // your key. Type it here once: the script remembers it, so later versions can be pasted in without retyping it.
const FOLDER_NAME = "JW Maths hand-ins";
const SCRIPT_VERSION = "3 Dec 2026 (home page sign-in)";
const TEACHER_KEY = teacherKey();
function teacherKey() { // a key typed on line 8 is saved; when line 8 still says CHANGE-THIS-WORD, the saved key is used
  const pr = PropertiesService.getScriptProperties(), saved = pr.getProperty("TEACHER_KEY"), typed = String(TEACHER_KEY_HERE || "").trim();
  if (typed && typed !== "CHANGE-THIS-WORD") { if (saved !== typed) pr.setProperty("TEACHER_KEY", typed); return typed; }
  return saved || "CHANGE-THIS-WORD";
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out({ ok: false, error: "bad request" }); }
  if (d.t === "beat" || d.t === "bye") return out(beat(d));
  if (d.t === "handin") return out(handin(d));
  if (d.t === "np") return out(notepad(d));
  if (d.t === "fb") return out(feedback(d));
  if (d.t === "marked") return out(marked(d));
  if (d.t === "classes") return out(saveClasses(d));
  if (d.t === "setcode") return out(setCode(d));
  if (d.t === "rename") return out(renameStudent(d));
  if (d.t === "mon") return out(monitor(d));
  if (d.t === "save") return out(saveWork(d));
  if (d.t === "draft") { if (!canRead(d)) return out({ ok: false, error: "code" }); saveChapter(d, cleanCls(d.cls), cleanName(d.name), true); return out({ ok: true }); }
  if (d.t === "mv") return out(screen(d));
  if (d.t === "reveal") return out(reveal(d));
  if (d.t === "gb") return out(boardCtl(d));
  if (d.t === "gbw") return out(boardLayer(d));
  if (d.t === "links") return out(saveLinks(d));
  return out({ ok: false, error: "unknown" });
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.t === "auth") return authPage(p); // the JW Maths sign-in, shared by the home page and every lesson
  if (p.t === "links") return out({ ok: true, links: lessonLinks() }); // the lessons on the home page
  if (p.t === "classes") return out({ ok: true, classes: classLists() }); // names only, for students to pick from
  if (p.t === "check") return out({ ok: !!(p.code && canRead({ cls: p.cls, name: p.name, code: p.code })) }); // a student's book code, when they join a lesson
  if (p.t === "codes") { if (p.key !== TEACHER_KEY) return out({ ok: false, error: "key" }); return out({ ok: true, rows: classRows() }); }
  if (p.t === "shelf") { if (p.key !== TEACHER_KEY) return out({ ok: false, error: "key" }); return out({ ok: true, rows: bookIndex() }); }
  if (p.t === "mybooks") { if (!canRead(p)) return out({ ok: false, error: "code" }); return out({ ok: true, rows: bookIndex().filter(function (r) { return r[3] === cleanCls(p.cls) && nameKey(r[4]) === nameKey(p.name); }) }); }
  if (p.t === "book") { if (!canRead(p)) return out({ ok: false, error: p.key ? "key" : "code" }); return out(readBook(p)); }
  if (p.t === "ack") { // the teacher pressed "On my way" for a student's help request
    if (p.key !== TEACHER_KEY) return out({ ok: false, error: "key" });
    const cache = CacheService.getScriptCache(), key = "live:" + clean(p.lesson, 10), lock = LockService.getScriptLock();
    if (!lock.tryLock(5000)) return out({ ok: false, busy: true });
    try { const m = JSON.parse(cache.get(key) || "{}"); if (m[nid(p.id)]) { m[nid(p.id)].ack = Date.now(); cache.put(key, JSON.stringify(m), 21600); } } finally { lock.releaseLock(); }
    return out({ ok: true });
  }
  if (p.t === "nps") { // all of one student's notepads, with any feedback already given
    if (p.key !== TEACHER_KEY) return out({ ok: false, error: "key" });
    const lesson = clean(p.lesson, 10), m = JSON.parse(CacheService.getScriptCache().get("live:" + lesson) || "{}"), s = m[nid(p.id)];
    if (!s) return out({ ok: true, pads: {}, fbs: {} });
    const qs = Object.keys(s.np || {}), cache = CacheService.getScriptCache();
    const got = cache.getAll(qs.map(function (q) { return padKey(lesson, nid(p.id), q); }).concat(qs.map(function (q) { return fbKey(lesson, nid(p.id), q); })));
    const pads = {}, fbs = {};
    qs.forEach(function (q) { const a = got[padKey(lesson, nid(p.id), q)], b = got[fbKey(lesson, nid(p.id), q)]; if (a) pads[q] = JSON.parse(a); if (b) fbs[q] = JSON.parse(b); });
    return out({ ok: true, pads: pads, fbs: fbs });
  }
  if (p.t === "fbget") { // a student collecting the teacher's writing on one notepad (live while the teacher has it open)
    const lesson = clean(p.lesson, 10), id = nid(p.id), q = String(p.q || "").slice(0, 60), cache = CacheService.getScriptCache();
    const got = cache.getAll([fbKey(lesson, id, q), "live:" + lesson]), b = got[fbKey(lesson, id, q)], m = JSON.parse(got["live:" + lesson] || "{}");
    return out({ ok: true, fb: b ? JSON.parse(b) : null, until: (m[id] && m[id].wt && m[id].wt[q]) || 0, now: Date.now() });
  }
  if (p.t === "ans") { // everything one student has answered so far
    if (p.key !== TEACHER_KEY) return out({ ok: false, error: "key" });
    const a = CacheService.getScriptCache().get(ansKey(clean(p.lesson, 10), nid(p.id)));
    return out({ ok: true, ans: a ? JSON.parse(a) : {} });
  }
  if (p.t === "pad") { // one notepad (it may not exist yet: the teacher can write on a fresh page)
    if (p.key !== TEACHER_KEY) return out({ ok: false, error: "key" });
    const lesson = clean(p.lesson, 10), id = nid(p.id), q = String(p.q || "").slice(0, 60), got = CacheService.getScriptCache().getAll([padKey(lesson, id, q), fbKey(lesson, id, q)]);
    return out({ ok: true, pad: got[padKey(lesson, id, q)] ? JSON.parse(got[padKey(lesson, id, q)]) : null, fb: got[fbKey(lesson, id, q)] ? JSON.parse(got[fbKey(lesson, id, q)]) : null });
  }
  if (p.t === "gb") { // a shared board: the layers that changed since the caller last looked (students get only the layers they may see)
    const lesson = clean(p.lesson, 10), b = gbId(p.b), cache = CacheService.getScriptCache(), T = !!p.key;
    if (T && p.key !== TEACHER_KEY) return out({ ok: false, error: "key" });
    const ses = JSON.parse(cache.get(gbSes(lesson, b)) || "null");
    if (!ses || !ses.on) return out({ ok: true, on: 0 });
    const me = T ? "" : sid(p.cls, p.name);
    if (!T && ses.mem.indexOf(me) < 0) return out({ ok: true, on: 0 });
    const names = ["t", "o"]; ses.mem.forEach(function (id) { names.push("c:" + id); }); // "c:<id>": what a student wrote when called to the board, which everyone sees
    if (T) ses.mem.forEach(function (id) { names.push("s:" + id, "p:" + id); });
    else { names.push("p:" + me); if (ses.mode === "collab") ses.mem.forEach(function (id) { names.push("s:" + id); }); else names.push("s:" + me); }
    const keys = names.map(function (n) { return gbKey(lesson, b, n); }), got = cache.getAll(keys), since = +p.since || 0, L = {};
    names.forEach(function (n, i) { const v = got[keys[i]]; if (!v) return; const at = +v.slice(v.charAt(0) === "w" ? 1 : 0, v.indexOf("|")); if (at > since) L[n] = v; });
    const res = { ok: true, on: 1, mode: ses.mode, n: ses.mem.length, me: me, now: Date.now(), L: L, bg: ses.bg || "", title: ses.title || "", nom: T ? (ses.nom || []) : ((ses.nom || []).indexOf(me) >= 0 ? 1 : 0) };
    if (T) { const m = JSON.parse(cache.get("live:" + lesson) || "{}"); res.mem = ses.mem.map(function (id) { return { id: id, name: m[id] ? m[id].name : id.split("|")[1], cls: m[id] ? m[id].cls : id.split("|")[0], here: !!(m[id] && m[id].int === b) }; }); }
    return out(res);
  }
  if (p.t === "wall") { // every student's most recently used notepad, for the teacher's notepads wall
    if (p.key !== TEACHER_KEY) return out({ ok: false, error: "key" });
    const lesson = clean(p.lesson, 10), cls = String(p.cls || "").toUpperCase(), cache = CacheService.getScriptCache(), m = JSON.parse(cache.get("live:" + lesson) || "{}");
    const ids = Object.keys(m).filter(function (id) { return m[id].npl && m[id].npl.k && (!cls || m[id].cls === cls); }).slice(0, 60);
    const keys = ids.map(function (id) { return padKey(lesson, id, m[id].npl.k); }), got = keys.length ? cache.getAll(keys) : {};
    return out({ ok: true, now: Date.now(), pads: ids.map(function (id, i) { return { id: id, name: m[id].name, cls: m[id].cls, q: m[id].npl.k, at: m[id].npl.at, pad: got[keys[i]] ? JSON.parse(got[keys[i]]) : null }; }) });
  }
  if (p.t === "watch") { // the teacher has a student's notepad open: the student checks it every 2 seconds until this runs out
    if (p.key !== TEACHER_KEY) return out({ ok: false, error: "key" });
    const lesson = clean(p.lesson, 10), id = nid(p.id), q = String(p.q || "").slice(0, 60), until = p.stop ? 0 : Date.now() + 25000;
    setWatch(lesson, id, q, until);
    return out({ ok: true, until: until });
  }
  if (p.t === "load") return out(loadWork(p));
  if (p.t === "mv") { // one student's lesson screen, for the teacher's Live screens
    if (p.key !== TEACHER_KEY) return out({ ok: false, error: "key" });
    const v = CacheService.getScriptCache().get("mv:" + clean(p.lesson, 10) + ":" + nid(p.id));
    return out({ ok: true, mv: v ? JSON.parse(v) : null, now: Date.now() });
  }
  if (p.t === "live") {
    if (p.key !== TEACHER_KEY) return out({ ok: false, error: "key" });
    const m = JSON.parse(CacheService.getScriptCache().get("live:" + clean(p.lesson, 10)) || "{}");
    return out({ ok: true, now: Date.now(), students: m });
  }
  return out({ ok: true, hello: "JW Maths live class is running.", version: SCRIPT_VERSION });
}

// ---------- one sign-in for the whole JW Maths site ----------
// Each Google Sites embed keeps its own storage, so the sign-in is kept by this small page instead: the home page and
// every lesson open it out of sight, and it tells them who is signed in on this device today (or that they signed out).
function authPage(p) {
  const op = ["read", "set", "out"].indexOf(p.op) >= 0 ? p.op : "read", rid = String(p.rid || "").replace(/[^\w]/g, "").slice(0, 24);
  let set = null;
  if (op === "set" && p.code && canRead({ cls: p.cls, name: p.name, code: p.code })) {
    const now = Date.now(); set = { cls: cleanCls(p.cls), name: cleanName(p.name), code: String(p.code).trim().slice(0, 40), at: now, until: Math.min(Number(p.until) || 0, now + 86400000) };
  }
  const J = function (x) { return JSON.stringify(x).replace(/</g, "\\u003c"); };
  const html = '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><script>(function () {' +
    'var K = "jw-signin", op = ' + J(op) + ', set = ' + J(set) + ', m = { jwSignin: 1, rid: ' + J(rid) + ', op: op, s: null, out: 0, ok: true };' +
    'try { var v = JSON.parse(localStorage.getItem(K) || "{}") || {};' +
    ' if (op === "out") v = { out: Date.now() }; else if (op === "set") { if (set) v = { s: set, out: v.out || 0 }; else m.bad = 1; }' +
    ' if (v.s && !(v.s.until > Date.now())) v.s = null;' +
    ' localStorage.setItem(K, JSON.stringify(v)); m.s = v.s || null; m.out = v.out || 0; } catch (e) { m.ok = false; }' +
    'var w = window; for (var i = 0; i < 10 && w !== w.parent; i++) { w = w.parent; try { w.postMessage(m, "*"); } catch (e) {} }' +
    '})();<\/script></body></html>';
  return HtmlService.createHtmlOutput(html).setTitle("JW Maths sign-in").setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
// the lessons listed on the home page: [{ id, title, unit, url }], set by the teacher from the home page
function lessonLinks() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty("LESSON_LINKS") || "[]"); } catch (e) { return []; } }
function saveLinks(d) {
  if (d.key !== TEACHER_KEY) return { ok: false, error: "key" };
  const rows = (Array.isArray(d.links) ? d.links : []).slice(0, 200).map(function (r) {
    const url = String(r.url || "").trim().slice(0, 500);
    return { id: clean(r.id, 12), title: clean(r.title, 80), unit: clean(r.unit, 80), url: /^https:\/\//.test(url) ? url : "" };
  }).filter(function (r) { return r.id; });
  PropertiesService.getScriptProperties().setProperty("LESSON_LINKS", JSON.stringify(rows));
  return { ok: true, links: rows };
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function padKey(lesson, id, q) { return ("np:" + lesson + ":" + id + ":" + q).slice(0, 240); }
function fbKey(lesson, id, q) { return ("fb:" + lesson + ":" + id + ":" + q).slice(0, 240); }
// the teacher pressed Show the Verdict on a multiple-choice or hinge question: show the answer on students' pages (on: false hides it again)
function reveal(d) {
  if (d.key !== TEACHER_KEY) return { ok: false, error: "key" };
  const lesson = clean(d.lesson, 10), q = String(d.q || "").slice(0, 8), cls = clean(d.cls, 12).toUpperCase(), cache = CacheService.getScriptCache(), lock = LockService.getScriptLock();
  if (!lesson || !q || !lock.tryLock(5000)) return { ok: false };
  try { const rv = JSON.parse(cache.get("rev:" + lesson) || "{}"); if (d.on) rv[q] = { at: Date.now(), cls: cls }; else delete rv[q]; cache.put("rev:" + lesson, JSON.stringify(rv), 21600); return { ok: true }; }
  finally { lock.releaseLock(); }
}
// ---- shared boards: one or more students. Each person writes their own layer, so nobody overwrites anyone else.
// "t" the teacher's writing for every board, "p:<id>" the teacher's writing on one student's board, "s:<id>" a student's writing, "o" the paper and objects.
// Mode "copy" (I do, you do): a student sees t, o, their own p and s. Mode "collab": a student also sees every student's s.
function gbId(b) { return String(b || "").replace(/[^a-z0-9]/gi, "").slice(0, 24); }
function gbSes(lesson, b) { return "gbs:" + lesson + ":" + b; }
function gbKey(lesson, b, n) { return ("gb:" + lesson + ":" + b + ":" + n).slice(0, 240); }
// the teacher starts or ends a board, changes its mode, adds or removes students, or clears a student's writing
function boardCtl(d) {
  if (d.key !== TEACHER_KEY) return { ok: false, error: "key" };
  const lesson = clean(d.lesson, 10), b = gbId(d.b), cache = CacheService.getScriptCache(), lock = LockService.getScriptLock();
  if (!lesson || !b) return { ok: false };
  if (!lock.tryLock(5000)) return { ok: false, busy: true };
  try {
    const m = JSON.parse(cache.get("live:" + lesson) || "{}"), sk = gbSes(lesson, b), ids = (d.ids || []).slice(0, 80).map(nid);
    let ses = JSON.parse(cache.get(sk) || "null");
    if (d.op === "start") { ses = { mode: d.mode === "collab" ? "collab" : "copy", mem: [], on: 1, at: Date.now(), bg: String(d.bg || "").slice(0, 40), title: clean(d.title, 60), nom: [], out: [], all: d.all ? 1 : 0 }; if (d.all) cache.put("gball:" + lesson, b, 21600); }
    if (!ses) return { ok: false, error: "no board" };
    if (d.op === "start" || d.op === "add") ids.forEach(function (id) { if (!m[id]) return; if (ses.mem.indexOf(id) < 0) ses.mem.push(id); m[id].int = b; });
    if (d.op === "remove") ids.forEach(function (id) { ses.mem = ses.mem.filter(function (x) { return x !== id; }); ses.nom = (ses.nom || []).filter(function (x) { return x !== id; }); ses.out = (ses.out || []).concat([id]); if (m[id] && m[id].int === b) m[id].int = 0; });
    if (d.op === "add") ses.out = (ses.out || []).filter(function (x) { return ids.indexOf(x) < 0; });
    if (d.op === "nom") ids.forEach(function (id) { ses.nom = (ses.nom || []).filter(function (x) { return x !== id; }); if (d.on && ses.mem.indexOf(id) >= 0) ses.nom.push(id); }); // "come to the board"
    if (d.op === "mode") ses.mode = d.mode === "collab" ? "collab" : "copy";
    if (d.op === "end") { ses.on = 0; ses.mem.forEach(function (id) { if (m[id] && m[id].int === b) m[id].int = 0; }); if (cache.get("gball:" + lesson) === b) cache.remove("gball:" + lesson); }
    if (d.op === "wipe") ids.forEach(function (id) { if (ses.mem.indexOf(id) >= 0) cache.put(gbKey(lesson, b, "s:" + id), "w" + Date.now() + "|[]", 21600); });
    cache.put(sk, JSON.stringify(ses), 21600); cache.put("live:" + lesson, JSON.stringify(m), 21600);
    return { ok: true, mode: ses.mode, mem: ses.mem, nom: ses.nom || [] };
  } finally { lock.releaseLock(); }
}
// writing a layer: the teacher (with the key) writes t, o or p:<id>; a student on the board writes their own s:<id>
function boardLayer(d) {
  const lesson = clean(d.lesson, 10), b = gbId(d.b), data = String(d.data || "");
  if (!lesson || !b) return { ok: false };
  if (data.length > 95000) return { ok: false, error: "big" };
  const cache = CacheService.getScriptCache(), ses = JSON.parse(cache.get(gbSes(lesson, b)) || "null");
  if (!ses || !ses.on) return { ok: false, error: "ended" };
  let n = "";
  if (d.key) { if (d.key !== TEACHER_KEY) return { ok: false, error: "key" }; const w = String(d.who || ""); n = w === "t" || w === "o" ? w : (w.indexOf("p:") === 0 && ses.mem.indexOf(w.slice(2)) >= 0 ? w : ""); }
  else { const me = sid(d.cls, d.name); if (ses.mem.indexOf(me) < 0) return { ok: false, error: "ended" }; n = d.who === "c" && (ses.nom || []).indexOf(me) >= 0 ? "c:" + me : "s:" + me; }
  if (!n) return { ok: false };
  const at = Date.now(); cache.put(gbKey(lesson, b, n), at + "|" + data, 21600);
  return { ok: true, at: String(at) };
}
function ansKey(lesson, id) { return ("ans:" + lesson + ":" + id).slice(0, 240); }
function setWatch(lesson, id, q, until) {
  const cache = CacheService.getScriptCache(), lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try { const m = JSON.parse(cache.get("live:" + lesson) || "{}"); if (m[id]) { const w = m[id].wt || {}; if (until) w[q] = until; else delete w[q]; m[id].wt = w; cache.put("live:" + lesson, JSON.stringify(m), 21600); } } finally { lock.releaseLock(); }
}

// a student's notepad (their written working), kept for 6 hours; the hand-in PDF is the permanent copy
function notepad(d) {
  const lesson = clean(d.lesson, 10), id = sid(d.cls, d.name), data = String(d.data || "");
  if (!lesson || data.length > 98000) return { ok: false };
  CacheService.getScriptCache().put(padKey(lesson, id, String(d.q).slice(0, 60)), JSON.stringify({ label: clean(d.label, 80), data: data }), 21600);
  return { ok: true };
}
// the teacher's feedback on one notepad: a comment, a mark and red pen
function feedback(d) {
  if (d.key !== TEACHER_KEY) return { ok: false, error: "key" };
  const lesson = clean(d.lesson, 10), id = nid(d.id), q = String(d.q || "").slice(0, 60), fb = d.fb || {};
  const w = Array.isArray(fb.w) ? fb.w.slice(0, 150).map(function (it) { return { x: +it.x || 0, y: +it.y || 0, s: String(it.s || "").slice(0, 400), c: String(it.c || "#1E8E3E").slice(0, 9), z: Math.min(60, +it.z || 26), k: it.k ? 1 : 0 }; }) : [];
  const keep = { s: Array.isArray(fb.s) ? fb.s.slice(0, 300) : [], w: w, at: Date.now(), final: d.final ? 1 : 0 }; // the teacher's green marks, written on the student's page
  const json = JSON.stringify(keep); if (json.length > 98000) return { ok: false, error: "too big" };
  const cache = CacheService.getScriptCache(); cache.put(fbKey(lesson, id, q), json, 21600);
  const lock = LockService.getScriptLock();
  if (lock.tryLock(5000)) { try { const m = JSON.parse(cache.get("live:" + lesson) || "{}"); if (m[id]) { m[id].fbi = m[id].fbi || {}; m[id].fbi[q] = keep.at; m[id].wt = m[id].wt || {}; if (d.final) delete m[id].wt[q]; else m[id].wt[q] = Date.now() + 25000;
      if (d.final && m[id].help && d.label && m[id].help.q === clean(d.label, 80)) m[id].ack = Date.now();
      cache.put("live:" + lesson, JSON.stringify(m), 21600); } } finally { lock.releaseLock(); } }
  return { ok: true };
}

function clean(s, n) { return String(s || "").replace(/[^\w \-'.:·()=+−\/]/g, "").trim().slice(0, n || 40); }

// one entry per student, kept for 6 hours in the script's cache (nothing is written to a sheet)
function beat(d) {
  const lesson = clean(d.lesson, 10), cls = clean(d.cls, 12).toUpperCase(), name = cleanName(d.name);
  if (!lesson || !name) return { ok: false };
  const cache = CacheService.getScriptCache(), key = "live:" + lesson, lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return { ok: false, busy: true };
  try {
    const m = JSON.parse(cache.get(key) || "{}"), id = cls + "|" + name, now = Date.now(), was = m[id] || {};
    if (d.t === "bye") { if (m[id]) m[id].left = now; }
    else m[id] = { name: name, cls: cls, at: now, vis: d.vis === "hidden" ? "hidden" : "visible", focus: !!d.focus, idle: Math.max(0, +d.idle || 0), sec: clean(d.sec, 24), bu: clean(d.bu, 30), vq: String(d.vq || "").slice(0, 60), vqt: String(d.vqt || "").slice(0, 100), ty: String(d.ty || "").slice(0, 60), npo: String(d.npo || "").slice(0, 60),
      r: String(d.r || "").replace(/[^012]/g, "").slice(0, 200), w: String(d.w || "").replace(/[^0-9]/g, "").slice(0, 200),
      help: d.help && d.help.at ? { q: clean(d.help.q, 80), at: +d.help.at } : null, ack: was.ack || 0, left: 0,
      np: (function () { const o = {}; Object.keys(d.np || {}).slice(0, 80).forEach(function (k) { o[String(k).slice(0, 60)] = +d.np[k] || 1; }); return o; })(), fbi: was.fbi || {}, wt: was.wt || {}, int: was.int || 0, mc: (function () { const o = {}; Object.keys(d.mc || {}).slice(0, 40).forEach(function (k) { const v = d.mc[k]; if (Array.isArray(v) && v[0] >= 0 && v[0] < 6) o[String(k).slice(0, 8)] = [Math.floor(v[0]), +v[1] || 0]; }); return o; })(), npl: d.npl && d.npl.k ? { k: String(d.npl.k).slice(0, 60), at: +d.npl.at || 0 } : was.npl || null };
    const all = cache.get("gball:" + lesson); // a whole-class board (the slide whiteboard): students who join late are put on it too
    if (all && m[id] && d.t !== "bye") { const sk2 = gbSes(lesson, all), s2 = JSON.parse(cache.get(sk2) || "null"); if (s2 && s2.on) { if (s2.mem.indexOf(id) < 0 && (s2.out || []).indexOf(id) < 0) { s2.mem.push(id); cache.put(sk2, JSON.stringify(s2), 21600); } if (s2.mem.indexOf(id) >= 0 && !m[id].int) m[id].int = all; } }
    Object.keys(m).forEach(function (k) { if (now - m[k].at > 3 * 3600e3) delete m[k]; });
    cache.put(key, JSON.stringify(m), 21600);
    if (d.ans && typeof d.ans === "object") { const a = JSON.stringify(d.ans); if (a.length < 95000) cache.put(ansKey(lesson, id), a, 21600); }
    const wt = {}; Object.keys((m[id] && m[id].wt) || {}).forEach(function (q) { if (m[id].wt[q] > now) wt[q] = m[id].wt[q]; });
    const rv = JSON.parse(cache.get("rev:" + lesson) || "{}"), rev = {}; // multiple-choice answers the teacher has revealed to this student's class
    Object.keys(rv).forEach(function (q) { if (!rv[q].cls || rv[q].cls === cls) rev[q] = rv[q].at; });
    const mo = JSON.parse(cache.get("mon:" + lesson) || "null"), mon = { on: mo && mo.until > now ? 1 : 0, me: mo && mo.until > now && mo.focus === id ? 1 : 0 };
    return { ok: true, ack: (m[id] && m[id].ack) || 0, fb: (m[id] && m[id].fbi) || {}, wt: wt, rev: rev, int: (m[id] && m[id].int) || 0, mon: mon, now: now };
  } finally { lock.releaseLock(); }
}

function folder(parent, name) { const it = parent.getFoldersByName(name); return it.hasNext() ? it.next() : parent.createFolder(name); }

function handin(d) {
  const lesson = clean(d.lesson, 10) || "Lesson", cls = clean(d.cls, 12).toUpperCase() || "No class", name = cleanName(d.name) || "No name";
  const root = folder(DriveApp.getRootFolder(), FOLDER_NAME), dir = folder(folder(root, lesson), cls);
  const when = Utilities.formatDate(new Date(), "Europe/London", "yyyy-MM-dd HH.mm");
  const pdf = Utilities.newBlob(String(d.html || "").slice(0, 12000000), "text/html", "handin.html").getAs("application/pdf").setName(lesson + " " + cls + " " + name + " " + when + ".pdf");
  const file = dir.createFile(pdf);
  // let the student open their own copy (school accounts: anyone in the school with the link)
  try { file.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {
    try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e2) { /* sharing restricted: the teacher still has it */ } }
  const checked = canRead({ cls: d.cls, name: d.name, code: d.code });
  log(root, [new Date(), lesson, cls, name, clean(d.score, 200) + (classRows().length && !checked ? " · NAME NOT CHECKED (no valid book code)" : ""), file.getUrl()]);
  // only the right book code puts a lesson in a student's book; without it the PDF is still saved, marked as not checked
  if (d.chapter && d.chapter.html && checked) { try { saveChapter(d, cleanCls(d.cls), cleanName(d.name)); } catch (err) { /* the PDF is safe even if the book copy fails */ } }
  return { ok: true, url: file.getUrl() };
}

// a marked notepad page (the student's working with your green marking), saved next to that class's hand-ins
function marked(d) {
  if (d.key !== TEACHER_KEY) return { ok: false, error: "key" };
  const img = String(d.img || ""); if (!/^data:image\/(jpeg|png);base64,/.test(img) || img.length > 6000000) return { ok: false, error: "image" };
  const lesson = clean(d.lesson, 10) || "Lesson", cls = clean(d.cls, 12).toUpperCase() || "No class", name = cleanName(d.name) || "No name", label = clean(d.label, 80) || "a question";
  const esc = function (t) { return String(t || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  const words = (Array.isArray(d.words) ? d.words : []).slice(0, 40).map(function (t) { return esc(String(t).slice(0, 400)); });
  const root = folder(DriveApp.getRootFolder(), FOLDER_NAME), dir = folder(folder(root, lesson), cls);
  const when = Utilities.formatDate(new Date(), "Europe/London", "yyyy-MM-dd HH.mm");
  const html = '<html><body style="font-family:Arial,sans-serif"><h2 style="margin:0 0 4px">' + esc(lesson) + ' · ' + esc(name) + ' · ' + esc(cls) + '</h2>' +
    '<p style="margin:0 0 10px;color:#1E6B34"><b>Teacher feedback</b> on ' + esc(label) + ', ' + esc(when) + (d.marks ? ' <b>' + esc(String(d.marks).slice(0, 60)) + '</b>' : '') + '</p>' +
    (words.length ? '<div style="border-left:4px solid #1E8E3E;padding:4px 10px;margin:0 0 10px;color:#1E5E2E">' + words.join('<br>') + '</div>' : '') +
    '<img src="' + img + '" style="width:16cm;border:1px solid #ccc"><p style="font-size:9pt;color:#666">© J. Wilkinson 2026 · All rights reserved</p></body></html>';
  const pdf = Utilities.newBlob(html, "text/html", "marked.html").getAs("application/pdf").setName(lesson + " " + cls + " " + name + " feedback " + label.replace(/[·:]/g, "-").slice(0, 40) + " " + when + ".pdf");
  const file = dir.createFile(pdf);
  try { file.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { /* sharing restricted: the teacher still has it */ }
  log(root, [new Date(), lesson, cls, name, "Teacher feedback: " + label, file.getUrl()]);
  return { ok: true, url: file.getUrl() };
}

function log(root, row) {
  const it = root.getFilesByName("Hand-in log");
  let ss;
  if (it.hasNext()) ss = SpreadsheetApp.open(it.next());
  else { ss = SpreadsheetApp.create("Hand-in log"); DriveApp.getFileById(ss.getId()).moveTo(root); ss.getSheets()[0].appendRow(["Time", "Lesson", "Class", "Name", "Score", "PDF"]); }
  ss.getSheets()[0].appendRow(row);
}


// ===== Student books: every hand-in also becomes a chapter in that student's book for the unit =====
// A spreadsheet "JW Maths records" (in your hand-ins folder) holds your class lists, each student's book code, and an index of chapters.
// The chapters themselves are saved in "JW Maths books / <unit> / <class> / <name>".
function records() {
  const root = folder(DriveApp.getRootFolder(), FOLDER_NAME), it = root.getFilesByName("JW Maths records");
  if (it.hasNext()) return SpreadsheetApp.open(it.next());
  const ss = SpreadsheetApp.create("JW Maths records"); DriveApp.getFileById(ss.getId()).moveTo(root);
  const c = ss.getSheets()[0]; c.setName("Classes"); c.appendRow(["Class", "Name", "Book code"]);
  ss.insertSheet("Books").appendRow(["Handed in", "Unit", "Unit title", "Class", "Name", "Lesson", "Lesson title", "File", "Summary", "Progress"]);
  return ss;
}
function cleanCls(c) { return clean(c, 12).toUpperCase(); }
function cleanName(n) { return String(n || "").replace(/[^\p{L}\p{N} \-'.,]/gu, "").replace(/\s+/g, " ").replace(/\s*,\s*/g, ", ").replace(/^[ ,]+|[ ,]+$/g, "").slice(0, 40); }
function flip(n) { n = cleanName(n); if (!n || n.indexOf(",") >= 0) return n; const w = n.split(" "); return w.length < 2 ? n : w[w.length - 1] + ", " + w.slice(0, -1).join(" "); }
function nameKey(n) { return flip(n).toLowerCase(); } // "Nia Cole" and "Cole, Nia" are the same student
function sid(cls, name) { return cleanCls(cls) + "|" + cleanName(name); } // a student's id: CLASS|Name
function nid(id) { id = String(id || ""); const i = id.indexOf("|"); return (i < 0 ? id : sid(id.slice(0, i), id.slice(i + 1))).slice(0, 60); } // keeps accents (Zoë, Siân)
function classRows() {
  const cache = CacheService.getScriptCache(), hit = cache.get("classrows"); if (hit) return JSON.parse(hit);
  const v = records().getSheetByName("Classes").getDataRange().getValues().slice(1)
    .filter(function (r) { return r[0] && r[1]; }).map(function (r) { return { cls: cleanCls(r[0]), name: cleanName(r[1]), code: String(r[2] || "").trim().toLowerCase() }; });
  cache.put("classrows", JSON.stringify(v), 600); return v;
}
function classLists() { const o = {}; classRows().forEach(function (r) { (o[r.cls] = o[r.cls] || []).push(r.name); }); Object.keys(o).forEach(function (k) { o[k].sort(function (a, b) { return a.localeCompare(b, "en", { sensitivity: "base" }); }); }); return o; }
const CODE_WORDS = ["owl", "fox", "elm", "oak", "kite", "moon", "star", "wave", "leaf", "bear", "lynx", "hawk", "pine", "rain", "sun", "reef", "wolf", "fern", "lark", "jade"];
function newCode(used) { let c; do { c = CODE_WORDS[Math.floor(Math.random() * CODE_WORDS.length)] + "-" + (10 + Math.floor(Math.random() * 90)); } while (used[c]); used[c] = 1; return c; }
// replace the class lists (keeping everyone's existing book code)
function saveClasses(d) {
  if (d.key !== TEACHER_KEY) return { ok: false, error: "key" };
  const lists = d.classes || {}, old = {}, used = {}, rows = [], moved = [];
  classRows().forEach(function (r) { old[r.cls + "|" + nameKey(r.name)] = r; used[r.code] = 1; });
  Object.keys(lists).forEach(function (k) { const cls = cleanCls(k); if (!cls) return;
    (lists[k] || []).map(flip).filter(String).forEach(function (n) { const id = cls + "|" + nameKey(n); if (rows.some(function (r) { return r[0] + "|" + nameKey(r[1]) === id; })) return; const was = old[id];
      if (was && was.name !== n) moved.push([cls, was.name, cls, n]); rows.push([cls, n, was ? was.code : newCode(used)]); }); });
  const sh = records().getSheetByName("Classes"); sh.clearContents(); sh.appendRow(["Class", "Name", "Book code"]);
  if (rows.length) sh.getRange(2, 1, rows.length, 3).setValues(rows);
  CacheService.getScriptCache().remove("classrows");
  moved.forEach(function (m) { moveBooks(m[0], m[1], m[2], m[3]); });
  return { ok: true, rows: classRows() };
}
// Live screens: the teacher has it open (students check in faster), and which student they're looking at
function monitor(d) {
  if (d.key !== TEACHER_KEY) return { ok: false, error: "key" };
  const now = Date.now();
  CacheService.getScriptCache().put("mon:" + clean(d.lesson, 10), JSON.stringify({ until: d.on ? now + 40000 : 0, focus: d.on && d.focus ? nid(d.focus) : "" }), 600);
  return { ok: true };
}
// the student the teacher is looking at sends what's on their lesson screen; kept for 10 minutes
function screen(d) {
  const lesson = clean(d.lesson, 10), id = sid(d.cls, d.name); if (!lesson || !cleanName(d.name)) return { ok: false };
  const cache = CacheService.getScriptCache(), mo = JSON.parse(cache.get("mon:" + lesson) || "null");
  if (!mo || mo.until < Date.now() || mo.focus !== id) return { ok: true, stop: 1 }; // nobody is looking
  let s = JSON.stringify({ v: d.v || {}, st: d.st || {}, at: Date.now() });
  if (s.length > 98000) { const st = Object.assign({}, d.st || {}); delete st.np; s = JSON.stringify({ v: d.v || {}, st: st, at: Date.now() }); }
  if (s.length > 98000) s = JSON.stringify({ v: d.v || {}, st: {}, at: Date.now(), big: 1 });
  cache.put("mv:" + lesson + ":" + id, s, 600);
  return { ok: true };
}
// rename a student, or move them to another class: they keep their book code and their book
function renameStudent(d) {
  if (d.key !== TEACHER_KEY) return { ok: false, error: "key" };
  const cls = cleanCls(d.cls), name = cleanName(d.name), toCls = cleanCls(d.toCls || d.cls), to = flip(d.to);
  if (!toCls || !to) return { ok: false, error: "empty" };
  const sh = records().getSheetByName("Classes"), v = sh.getDataRange().getValues(); let row = -1;
  for (let i = 1; i < v.length; i++) { const same = cleanCls(v[i][0]) === cls && nameKey(v[i][1]) === nameKey(name);
    if (same) row = i; else if (cleanCls(v[i][0]) === toCls && nameKey(v[i][1]) === nameKey(to)) return { ok: false, error: "taken" }; }
  if (row < 0) return { ok: false, error: "name" };
  const was = cleanName(v[row][1]);
  sh.getRange(row + 1, 1, 1, 2).setValues([[toCls, to]]); SpreadsheetApp.flush();
  CacheService.getScriptCache().remove("classrows");
  moveBooks(cls, was, toCls, to);
  return { ok: true, rows: classRows() };
}
// point a student's handed-in lessons at their new name or class (the files themselves stay where they are)
function moveBooks(cls, name, toCls, to) {
  const sh = records().getSheetByName("Books"), n = sh.getLastRow() - 1; if (n < 1) return;
  const r = sh.getRange(2, 4, n, 2), v = r.getValues(); let hit = false;
  v.forEach(function (x) { if (cleanCls(x[0]) === cls && nameKey(x[1]) === nameKey(name)) { x[0] = toCls; x[1] = to; hit = true; } });
  if (hit) { r.setValues(v); SpreadsheetApp.flush(); CacheService.getScriptCache().remove("bookindex"); }
}
// give one student a new book code (typed by the teacher, or made up); the old one stops working at once
function setCode(d) {
  if (d.key !== TEACHER_KEY) return { ok: false, error: "key" };
  const cls = cleanCls(d.cls), name = nameKey(d.name); let code = String(d.code || "").trim().toLowerCase();
  if (code && !/^[a-z0-9-]{4,20}$/.test(code)) return { ok: false, error: "format" };
  const sh = records().getSheetByName("Classes"), v = sh.getDataRange().getValues(), used = {}; let row = -1;
  for (let i = 1; i < v.length; i++) { const c = String(v[i][2] || "").trim().toLowerCase(); if (cleanCls(v[i][0]) === cls && nameKey(v[i][1]) === name) row = i; else if (c) used[c] = 1; }
  if (row < 0) return { ok: false, error: "name" };
  if (code && used[code]) return { ok: false, error: "taken" };
  if (!code) code = newCode(used);
  sh.getRange(row + 1, 3).setValue(code); SpreadsheetApp.flush();
  CacheService.getScriptCache().remove("classrows");
  return { ok: true, code: code, rows: classRows() };
}
function canRead(p) {
  if (p.key && p.key === TEACHER_KEY) return true;
  const code = String(p.code || "").trim().toLowerCase(); if (!code) return false;
  const cls = cleanCls(p.cls), name = nameKey(p.name);
  return classRows().some(function (r) { return r.cls === cls && nameKey(r.name) === name && r.code === code; });
}
// a student's lesson as they work: kept in "JW Maths saves" on the teacher's Drive, so a refresh or another Chromebook loses nothing
function saveDir(lesson, cls) { return folder(folder(folder(DriveApp.getRootFolder(), "JW Maths saves"), lesson), cls); }
function saveWork(d) {
  if (!canRead(d)) return { ok: false, error: "code" };
  const lesson = clean(d.lesson, 10), cls = cleanCls(d.cls), name = cleanName(d.name); if (!lesson || !name) return { ok: false };
  const s = JSON.stringify({ at: +d.at || Date.now(), st: String(d.st || ""), wb: String(d.wb || "") }), fn = name + ".json", dir = saveDir(lesson, cls), it = dir.getFilesByName(fn);
  if (it.hasNext()) it.next().setContent(s); else dir.createFile(fn, s, "application/json");
  const cache = CacheService.getScriptCache(), ck = "sv:" + lesson + ":" + cls + "|" + nameKey(name);
  try { if (s.length < 95000) cache.put(ck, s, 21600); else cache.remove(ck); } catch (e) { cache.remove(ck); }
  return { ok: true };
}
function loadWork(p) {
  if (!canRead(p)) return { ok: false, error: "code" };
  const lesson = clean(p.lesson, 10), cls = cleanCls(p.cls), name = cleanName(p.name), cache = CacheService.getScriptCache(), hit = cache.get("sv:" + lesson + ":" + cls + "|" + nameKey(name));
  if (hit) return { ok: true, sv: JSON.parse(hit) };
  const it = saveDir(lesson, cls).getFilesByName(name + ".json");
  return { ok: true, sv: it.hasNext() ? JSON.parse(it.next().getBlob().getDataAsString()) : null };
}
// a chapter of the student's book: each hand-in adds one; while they work, one "in progress" chapter is kept up to date
function saveChapter(d, cls, name, draft) {
  const c = d.chapter, unit = clean(c.unit, 12) || "Unit", unitTitle = clean(c.unitTitle, 80), lesson = clean(d.lesson, 10), title = clean(c.title, 80);
  const books = folder(DriveApp.getRootFolder(), "JW Maths books"), dir = folder(folder(folder(books, unit + (unitTitle ? " " + unitTitle : "")), cls), name);
  const when = Utilities.formatDate(new Date(), "Europe/London", "yyyy-MM-dd HH.mm"), html = String(c.html).slice(0, 15000000);
  const stats = JSON.stringify(c.stats || {}).slice(0, 45000), summary = (draft ? "In progress · " : "") + clean(c.summary, 280), sh = records().getSheetByName("Books");
  if (draft) {
    const fn = lesson + " (in progress).html", it = dir.getFilesByName(fn), f = it.hasNext() ? it.next() : dir.createFile(Utilities.newBlob("", "text/html", fn)); f.setContent(html);
    const v = sh.getDataRange().getValues(); let row = -1; for (let i = 1; i < v.length; i++) if (String(v[i][7]) === f.getId()) row = i;
    if (row > 0) sh.getRange(row + 1, 1, 1, 10).setValues([[new Date(), unit, unitTitle, cls, name, lesson, title, f.getId(), summary, stats]]);
    else sh.appendRow([new Date(), unit, unitTitle, cls, name, lesson, title, f.getId(), summary, stats]);
  } else {
    const f = dir.createFile(Utilities.newBlob(html, "text/html", lesson + " " + when + ".html"));
    sh.appendRow([new Date(), unit, unitTitle, cls, name, lesson, title, f.getId(), summary, stats]);
  }
  CacheService.getScriptCache().remove("bookindex");
}
function bookIndex() { // [time, unit, unit title, class, name, lesson, lesson title, file id, summary]
  const cache = CacheService.getScriptCache(), hit = cache.get("bookindex"); if (hit) return JSON.parse(hit);
  const v = records().getSheetByName("Books").getDataRange().getValues().slice(1).filter(function (r) { return r[7]; })
    .map(function (r) { return [new Date(r[0]).getTime(), String(r[1]), String(r[2]), cleanCls(r[3]), cleanName(r[4]), String(r[5]), String(r[6]), String(r[7]), String(r[8] || "")]; });
  try { cache.put("bookindex", JSON.stringify(v), 300); } catch (e) { /* too big to cache: read each time */ }
  return v;
}
// one student's book for one unit: the latest hand-in of each lesson, in lesson order
function readBook(p) {
  const unit = String(p.unit || ""), cls = cleanCls(p.cls), name = cleanName(p.name), rows = bookIndex().filter(function (r) { return r[1] === unit && r[3] === cls && nameKey(r[4]) === nameKey(name); });
  const prog = {}; records().getSheetByName("Books").getDataRange().getValues().slice(1).forEach(function (r) { if (r[7]) prog[String(r[7])] = String(r[9] || ""); });
  const draft = function (r) { return String(r[8]).indexOf("In progress") === 0; };
  const by = {}; rows.forEach(function (r) { const k = r[5]; if (!by[k]) by[k] = { n: 0, at: [] }; if (!draft(r)) { by[k].n++; by[k].at.push(r[0]); }
    const cur = by[k].row; if (!cur || (draft(cur) && !draft(r)) || (draft(cur) === draft(r) && r[0] > cur[0])) by[k].row = r; });
  const num = function (l) { const m = String(l).match(/(\d+)\D*$/); return m ? +m[1] : 0; };
  const chapters = Object.keys(by).sort(function (a, b) { return num(a) - num(b); }).map(function (k) { const r = by[k].row;
    let html = ""; try { html = DriveApp.getFileById(r[7]).getBlob().getDataAsString(); } catch (e) { html = "<p>This chapter's file could not be opened.</p>"; }
    let stats = null; try { stats = prog[r[7]] ? JSON.parse(prog[r[7]]) : null; } catch (e) { stats = null; }
    return { lesson: k, title: r[6], at: r[0], times: by[k].at.sort(), summary: r[8], html: html, stats: stats }; });
  return { ok: true, unit: unit, unitTitle: rows.length ? rows[0][2] : "", cls: cls, name: name, chapters: chapters };
}

// Run this once from the editor (select "setup", press Run) to give the script permission to use your Drive.
function setup() { folder(DriveApp.getRootFolder(), FOLDER_NAME); Logger.log("Ready. Now deploy it as a web app."); }
