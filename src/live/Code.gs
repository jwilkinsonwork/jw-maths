/**
 * SucceedEd · live class and hand-in
 * Students' lessons send their progress here every few seconds; your Live class view reads it.
 * Hand-ins are saved as PDFs in your Drive, in "JW Maths hand-ins / <lesson> / <class>", with a log sheet.
 *
 * Setup: Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the web app URL.
 */
const TEACHER_KEY_HERE = "CHANGE-THIS-WORD";   // your key. Type it here once: the script remembers it, so later versions can be pasted in without retyping it.
const FOLDER_NAME = "JW Maths hand-ins";
const SCRIPT_VERSION = "16 Dec 2026 a (multi-school ready: schools, school admins, permissions, settings in levels with company locks, support log, export; includes z, y, w, v, u, t, s, r, q, p, o, n, m, l, k, j and i)";
// where the lessons themselves come from: built once, then every lesson page fetches the current copy through this script
const TEACHER_KEY = teacherKey();
function teacherKey() { // a key typed on line 8 is saved; when line 8 still says CHANGE-THIS-WORD, the saved key is used
  const pr = PropertiesService.getScriptProperties(), saved = pr.getProperty("TEACHER_KEY"), typed = String(TEACHER_KEY_HERE || "").trim();
  if (typed && typed !== "CHANGE-THIS-WORD") { if (saved !== typed) pr.setProperty("TEACHER_KEY", typed); return typed; }
  return saved || "CHANGE-THIS-WORD";
}

// ===== Schools: one system, many schools. Each request is for one school, and everything it reads or writes is that school's. =====
// The first school ("s1") keeps every name it had before schools existed: its records file, folders, settings and caches.
// Every other school has its own records file and folders (under "SucceedEd schools/<id>"), and its own settings and caches.
// The company (the teacher key on line 8, with its username) creates schools, sets defaults and locks, and can enter any school.
const S1 = "s1";
let SCH = S1; // the school this request is for
const CO_PROPS = { TEACHER_KEY: 1, SCHOOLS: 1, CO_USER: 1, CO_DEFAULTS: 1, CO_LOCKS: 1, CO_SWEEP: 1, K_SET: 1, BD_RULES: 1, SB_RULES: 1, HOSTED: 1, HOSTED_AT: 1, HOSTED_ERR: 1, HOSTING_BUSY: 1 };
function pk(name) { return SCH === S1 || CO_PROPS[String(name).split(":")[0]] ? name : "S|" + SCH + "|" + name; } // a school's own copy of a setting
function schools() { let s = {}; try { s = JSON.parse(PropertiesService.getScriptProperties().getProperty("SCHOOLS") || "{}") || {}; } catch (e) { s = {}; } if (!s[S1]) s[S1] = { name: "", at: 0 }; return s; }
function saveSchools(s) { PropertiesService.getScriptProperties().setProperty("SCHOOLS", JSON.stringify(s)); }
function cleanSc(x) { return String(x || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12); }
function useSchool(sc) { SCH = sc; RECORDS = null; Object.keys(PROP_SEEN).forEach(function (k) { delete PROP_SEEN[k]; }); }
function schoolName() { return String((schools()[SCH] || {}).name || ""); }
function companyUser() { const pr = PropertiesService.getScriptProperties(); return pr.getProperty("CO_USER") || pr.getProperty("OWNER_USER") || ""; }
function isCompany(p) { const u = cleanUser(p && p.user); return !!p && String(p.key || "") === TEACHER_KEY && (!u || u === companyUser()); }
// which school a request is for: ?sc= on the address (the pages add it), or sc in what they send. None: the first school.
function enterSchool(p, q) {
  const sc = cleanSc((q && q.sc) || (p && p.sc)) || S1, s = schools()[sc];
  if (!s || s.deleted) return { ok: false, error: "school" };
  useSchool(sc);
  if (s.off && !isCompany(p)) return { ok: false, error: "school off" }; // the subscription has ended
  return null;
}
function forEachSchool(fn) { const all = schools(), was = SCH; Object.keys(all).forEach(function (sc) { if (all[sc].deleted || all[sc].off) return; useSchool(sc); try { fn(sc); } catch (e) { /* the next school still runs */ } }); useSchool(was); }

// ---------- what leaders and teachers may do beyond their usual: the school admin sets it per role, and per person (a person's setting wins) ----------
const PERM_KEYS = ["students", "set:pmark", "set:gap", "set:effort"];
function perms() { let P = null; try { P = JSON.parse(propGet("PERMS") || "null"); } catch (e) { P = null; }
  if (!P) P = SCH === S1 ? { roles: { teacher: { students: 1, "set:gap": 1 } }, people: {} } : { roles: {}, people: {} }; // the first school: teachers keep what they could already do
  P.roles = P.roles || {}; P.people = P.people || {}; return P; }
function can(w, perm) { if (!w) return false; if (w.role === "owner") return true;
  const P = perms(), me = P.people[w.user] || {}; if (me[perm] !== undefined) return !!me[perm]; return !!((P.roles[w.role] || {})[perm]); }
function mayStudents(w, cls) { if (!w) return false; if (w.role === "owner") return true; if (!can(w, "students")) return false; return w.role === "leader" || mayEdit(w, cls); }
function savePerms(d) {
  const w = who(d); if (!w || w.role !== "owner") return { ok: false, error: "key" };
  const tidy = function (o) { const r = {}; PERM_KEYS.forEach(function (k) { if (o && o[k] !== undefined && o[k] !== null && o[k] !== "") r[k] = o[k] ? 1 : 0; }); return r; };
  const P = { roles: { teacher: tidy((d.roles || {}).teacher), leader: tidy((d.roles || {}).leader) }, people: {} }, known = {};
  accounts().forEach(function (a) { known[a.u] = 1; });
  Object.keys(d.people || {}).slice(0, 200).forEach(function (u) { u = cleanUser(u); const t = tidy(d.people[u]); if (known[u] && Object.keys(t).length) P.people[u] = t; });
  propSet("PERMS", JSON.stringify(P)); return { ok: true, perms: P };
}

// ---------- settings in levels: the company's default, then the school, then the class (where the school allows it). A company lock wins. ----------
const CO_DEF0 = { pmark: "box", gapF: 70, gapD: 70, effort: 20 };
const LOCK_OF = { pmark: "pmark", gapF: "gap", gapD: "gap", effort: "effort" }; // which lock covers which setting
function coDefaults() { let o = {}; try { o = JSON.parse(PropertiesService.getScriptProperties().getProperty("CO_DEFAULTS") || "{}") || {}; } catch (e) { o = {}; } return Object.assign({}, CO_DEF0, o); }
function coLocks() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty("CO_LOCKS") || "{}") || {}; } catch (e) { return {}; } }
function locked(key) { return !!coLocks()[LOCK_OF[key] || key]; }
function given(x) { return x !== undefined && x !== null && x !== ""; }
function chain(key, schoolVal, classVal) { const D = coDefaults(); if (locked(key)) return D[key]; if (given(classVal)) return classVal; if (given(schoolVal)) return schoolVal; return D[key]; }
function pct(x, lo) { return Math.max(lo || 0, Math.min(100, Math.round(+x || 0))); }

// ---------- the company: schools, defaults and locks ----------
function companyAct(d) {
  if (!isCompany(d) || !cleanUser(d.user)) return { ok: false, error: "key" };
  const pr = PropertiesService.getScriptProperties(); if (!pr.getProperty("CO_USER")) pr.setProperty("CO_USER", cleanUser(d.user));
  const all = schools(), op = String(d.op || "list"), sc = cleanSc(d.sc);
  if (op === "add") {
    const name = clean(d.name, 80), u = cleanUser(d.admin), key = String(d.adminKey || "").trim(); if (!name) return { ok: false, error: "name" };
    if (!u || !keyOK(key) || key === TEACHER_KEY) return { ok: false, error: "admin" };
    let n = 2; while (all["s" + n]) n++; const id = "s" + n;
    all[id] = { name: name, at: Date.now() }; saveSchools(all);
    const was = SCH; useSchool(id); const salt = Utilities.getUuid();
    propSet("ACCOUNTS", JSON.stringify([{ u: u, name: clean(d.adminName, 60) || u, role: "admin", s: salt, h: hashKey(salt, key), at: Date.now(), e: String(d.adminEmail || "").trim().toLowerCase().slice(0, 120), mc: 1 }]));
    liveSecret(); useSchool(was);
    return { ok: true, id: id, schools: schoolList() };
  }
  if (op === "rename") { if (!all[sc]) return { ok: false, error: "school" }; all[sc].name = clean(d.name, 80); saveSchools(all); return { ok: true, schools: schoolList() }; }
  if (op === "off" || op === "on") {
    if (!all[sc] || all[sc].deleted) return { ok: false, error: "school" }; if (sc === S1) return { ok: false, error: "own" }; // the company's own school can't be switched off
    if (op === "off") { all[sc].off = 1; all[sc].offAt = Date.now(); } else { delete all[sc].off; delete all[sc].offAt; }
    saveSchools(all); return { ok: true, schools: schoolList() };
  }
  if (op === "defaults") { const o = {}, D = d.defaults || {}; if (given(D.pmark)) o.pmark = D.pmark === "self" ? "self" : "box"; if (given(D.gapF)) o.gapF = pct(D.gapF, 10); if (given(D.gapD)) o.gapD = pct(D.gapD, 10); if (given(D.effort)) o.effort = pct(D.effort, 0);
    pr.setProperty("CO_DEFAULTS", JSON.stringify(o)); }
  if (op === "locks") { const o = {}; ["pmark", "gap", "effort"].forEach(function (k) { if ((d.locks || {})[k]) o[k] = 1; }); pr.setProperty("CO_LOCKS", JSON.stringify(o)); }
  return { ok: true, schools: schoolList(), defaults: coDefaults(), locks: coLocks() };
}
function schoolList() { const all = schools(); return Object.keys(all).map(function (k) { const x = all[k]; return { id: k, name: x.name || "", at: x.at || 0, off: x.off ? 1 : 0, offAt: x.offAt || 0, deleted: x.deleted || 0 }; }); }
// every change the company makes inside another school is written down, and that school's admin can read it
function companyLog(d, res) {
  if (/^(beat|bye|err|save|draft|mv|np)$/.test(String(d.t))) return; // not changes
  let ok = false, err = ""; try { const j = JSON.parse(res.getContent()); ok = !!j.ok; err = j.error || ""; } catch (e) { /* not JSON */ }
  const skip = { t: 1, key: 1, user: 1, sc: 1, newKey: 1, token: 1, adminKey: 1, accounts: 1 }, bits = Object.keys(d).filter(function (k) { return !skip[k] && given(d[k]); }).slice(0, 12).map(function (k) {
    const v = d[k]; return k + ": " + (typeof v === "object" ? (Array.isArray(v) ? v.length + " item" + (v.length === 1 ? "" : "s") : Object.keys(v).slice(0, 6).join(", ")) : String(v).slice(0, 60)); });
  if (d.t === "accounts" && Array.isArray(d.accounts)) bits.unshift("staff: " + d.accounts.map(function (a) { return cleanUser(a.user); }).join(", ").slice(0, 200));
  try { sheetOf("Company actions", COLOG_HEAD).appendRow([new Date(), String(d.t), bits.join("; "), ok ? "done" : "refused " + err]); } catch (e) { /* the change itself still stands */ }
}
const COLOG_HEAD = ["When", "Request", "Details", "Result"];
function companyLogRows(p) { const w = who(p); if (!w || w.role !== "owner") return { ok: false, error: "key" };
  return { ok: true, rows: rowsOf("Company actions", COLOG_HEAD).slice(-500).reverse().map(function (r) { return { at: new Date(r[0]).getTime(), t: r[1], what: r[2], result: r[3] }; }) }; }
// the school's data, to keep: every sheet of its records as a CSV file, in one zip
function exportSchool(d) {
  const w = who(d); if (!w || w.role !== "owner") return { ok: false, error: "key" };
  const csv = function (v) { return v.map(function (r) { return r.map(function (x) { x = x instanceof Date ? x.toISOString() : String(x === null || x === undefined ? "" : x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(","); }).join("\n"); };
  const blobs = records().getSheets().map(function (sh) { return Utilities.newBlob(csv(sh.getDataRange().getValues()), "text/csv", sh.getName().replace(/[\\/:*?"<>|]/g, "_") + ".csv"); });
  const z = Utilities.zip(blobs, "SucceedEd export.zip");
  return { ok: true, name: "SucceedEd export " + Utilities.formatDate(new Date(), "Europe/London", "yyyy-MM-dd") + ".zip", zip: Utilities.base64Encode(z.getBytes()) };
}
// a school's subscription ended more than 90 days ago: its data is deleted for good, and its admins and the company are told (once a day)
function companySweep() {
  const pr = PropertiesService.getScriptProperties(), day = Utilities.formatDate(new Date(), "Europe/London", "yyyy-MM-dd"); if (pr.getProperty("CO_SWEEP") === day) return; pr.setProperty("CO_SWEEP", day);
  const all = schools(), was = SCH;
  Object.keys(all).forEach(function (sc) { const x = all[sc]; if (sc === S1 || !x.off || x.deleted || Date.now() - (+x.offAt || 0) < 90 * 864e5) return;
    useSchool(sc); const to = accounts().filter(function (a) { return a.role === "admin" && a.e; }).map(function (a) { return a.e; });
    try { folderPath([]).setTrashed(true); } catch (e) { /* nothing saved yet */ }
    pr.getKeys().forEach(function (k) { if (k.indexOf("S|" + sc + "|") === 0) pr.deleteProperty(k); });
    try { fbRest("delete", "/S/" + sc + ".json"); fbRest("delete", "/ks/" + sc + ".json"); } catch (e) { /* the live database is tidied next time */ }
    x.deleted = Date.now(); saveSchools(all);
    const body = "SucceedEd: the data for " + (x.name || sc) + " has now been permanently deleted, 90 days after its subscription ended.";
    try { if (to.length) MailApp.sendEmail(to.join(","), "SucceedEd: your school's data has been deleted", body); MailApp.sendEmail(Session.getEffectiveUser().getEmail(), "SucceedEd: " + (x.name || sc) + " deleted", body); } catch (e) { /* the deletion still stands */ }
  });
  useSchool(was);
}
// the key a school's live lessons use in the live database (the first school uses the teacher key, as before)
function liveSecret() { if (SCH === S1) return TEACHER_KEY; let k = propGet("LIVE_SECRET"); if (!k) { k = Utilities.getUuid().replace(/-/g, ""); propSet("LIVE_SECRET", k); try { fbRest("put", "/ks/" + SCH + ".json", JSON.stringify(k)); } catch (e) { propSet("LIVE_SECRET_FB", "0"); } } return k; }

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out({ ok: false, error: "bad request" }); }
  if (d && d.t === "co") return out(companyAct(d)); // the company: schools, defaults, locks
  const no = enterSchool(d, e && e.parameter); if (no) return out(no);
  const res = doPostRoute(d);
  if (SCH !== S1 && d.key && isCompany(d)) companyLog(d, res); // the company changed something in a school
  return res;
}
function doPostRoute(d) {
  if (d.t === "beat" || d.t === "bye") return out(beat(d));
  if (d.t === "handin") return out(handin(d));
  if (d.t === "np") return out(notepad(d));
  if (d.t === "fb") return out(feedback(d));
  if (d.t === "marked") return out(marked(d));
  if (d.t === "classes") return out(saveClasses(d));
  if (d.t === "setcode") return out(setCode(d));
  if (d.t === "newcodes") return out(newClassCodes(d));
  if (d.t === "emails") return out(saveEmails(d));
  if (d.t === "forgot") return out(forgotCode(d));
  if (d.t === "reset") return out(resetCode(d));
  if (d.t === "mail") return out(saveMail(d));
  if (d.t === "mykey") return out(myKey(d));
  if (d.t === "sforgot") return out(staffForgot(d));
  if (d.t === "sreset") return out(staffReset(d));
  if (d.t === "mailtest") return out(mailTest(d));
  if (d.t === "rename") return out(renameStudent(d));
  if (d.t === "mon") return out(monitor(d));
  if (d.t === "save") return out(saveWork(d));
  if (d.t === "draft") { if (!canRead(d)) return out({ ok: false, error: "code" }); saveChapter(d, cleanCls(d.cls), cleanName(d.name), true); return out({ ok: true }); }
  if (d.t === "mv") return out(screen(d));
  if (d.t === "reveal") return out(reveal(d));
  if (d.t === "gb") return out(boardCtl(d));
  if (d.t === "gbw") return out(boardLayer(d));
  if (d.t === "links") return out(saveLinks(d));
  if (d.t === "err") return out(logError(d)); // a lesson or the home page hit a problem
  if (d.t === "errclear") return out(clearErrors(d));
  if (d.t === "loadclean") return out(loadClean(d));
  if (d.t === "loadsetup") return out(loadSetup(d));
  if (d.t === "hosting") { if (!isOwner(d)) return out({ ok: false, error: "key" }); PropertiesService.getScriptProperties().deleteProperty("HOSTED"); return out(hostingCheck()); } // copy the pages to Firebase now
  if (d.t === "refresh") { if (!isOwner(d)) return out({ ok: false, error: "key" }); scache().remove("manifest"); return out({ ok: true, manifest: manifest() }); }
  if (d.t === "bqsubmit") return out(bqSubmit(d));
  if (d.t === "utest") return out(utSubmit(d)); // a student finished a unit test
  if (d.t === "utvoid") return out(utVoid(d)); // a unit test stopped because the student left it: recorded, no score
  if (d.t === "bqmark") return out(bqMark(d));
  if (d.t === "note") return out(noteSend(d));
  if (d.t === "stuck") return out(stuckFlag(d)); // a student is stuck on a practice question's similar questions
  if (d.t === "stuckseen") return out(stuckSeen(d));
  if (d.t === "redo") return out(redoSet(d));
  if (d.t === "tag") return out(tagSave(d)); // the teacher tags a wrong answer with the misconception behind it
  if (d.t === "mtdone") return out(tagDone(d)); // a student got the fix-it question right
  if (d.t === "qact") return out(qAct(d)); // the teacher, on one question of a hand-in: feedback on the working, Fix my mistakes, redo in the lesson, or fine as it is
  if (d.t === "fixans") return out(fixAnswer(d)); // a student answers a question their teacher sent to Fix my mistakes
  if (d.t === "relearn") return out(relearnSave(d)); // a student finished a Relearn (done), or is still stuck after it
  if (d.t === "qreply") return out(qReply(d)); // a student answers feedback on the Feedback page: a reply on their work, or a redo done there
  if (d.t === "skipask") return out(skipAsk(d)); // a student asks to skip a Fix my mistakes question: the teacher says yes or no
  if (d.t === "redomany") return out(redoMany(d));
  if (d.t === "setlesson") return out(setLesson(d));
  if (d.t === "unsetlesson") return out(unsetLesson(d));
  if (d.t === "setdue") return out(setDue(d));
  if (d.t === "classrule") return out(saveRule(d));
  if (d.t === "sidlink") return out(sidLink(d)); // the teacher says which earlier student this is
  if (d.t === "dnmode") return out(dnMode(d)); // the teacher switches one lesson's Do Now for a class
  if (d.t === "dnretaught") return out(dnReteachDone(d)); // a Reteach question has been retaught
  if (d.t === "autoask") { const w = who(d), c = cleanCls(d.cls); if (!mayEdit(w, c)) return out({ ok: false, error: "key" }); return out(autoAsk(c, d.days === undefined ? null : +d.days)); } // the teacher's "Ask now"
  if (d.t === "level") return out(saveLevel(d));
  if (d.t === "holidays") return out(saveHolidays(d));
  if (d.t === "excuse") return out(excuse(d));
  if (d.t === "qmark") return out(qMark(d));
  if (d.t === "redocancel") return out(redoCancel(d));
  if (d.t === "notedel") return out(noteDelete(d));
  if (d.t === "notereply") return out(noteReply(d));
  if (d.t === "rev") return out(revSave(d));
  if (d.t === "gapans") return out(gapAnswer(d)); // Mind the Gap: one answer
  if (d.t === "gaprm") return out(gapRemove(d)); // Mind the Gap: the student takes a subtopic off their list
  if (d.t === "gaptarget") return out(gapSetTarget(d)); // Mind the Gap: the teacher sets target levels
  if (d.t === "gapthr") return out(gapSetThr(d)); // Mind the Gap: the class's percentages
  if (d.t === "mcheck") return out(masteryCheck(d)); // a student's Revise check on an objective that's due
  if (d.t === "mjudge") return out(masteryJudge(d)); // the teacher's own judgement on one objective for one student
  if (d.t === "mbackfill") return out(masteryBackfill(d)); // owner: the mastery record from everything recorded before it existed
  if (d.t === "mrebuild") return out(masteryRebuild(d)); // owner: every status worked out again (after the rules change)
  if (d.t === "groups") return out(saveGroups(d));
  if (d.t === "parentcodes") return out(parentCodes(d));
  if (d.t === "settings") return out(saveSettings(d));
  if (d.t === "accounts") return out(saveAccounts(d));
  if (d.t === "perms") return out(savePerms(d)); // the school admin: what leaders and teachers may do
  if (d.t === "export") return out(exportSchool(d)); // the school admin: all the school's records, as a zip
  return out({ ok: false, error: "unknown" });
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const no = enterSchool(p, p); if (no) return out(no);
  if (p.t === "perms") { const w = who(p); if (!w || w.role !== "owner") return out({ ok: false, error: "key" }); return out({ ok: true, perms: perms(), keys: PERM_KEYS, accounts: accountList() }); }
  if (p.t === "colog") return out(companyLogRows(p)); // what the company changed in this school
  if (p.t === "auth") return authPage(p);
  if (p.t === "pages") { const m = manifest(), o = {}; if (m && m.files) Object.keys(m.files).forEach(function (k) { o[k] = m.files[k].v; }); return out({ ok: !!m, pages: o }); } // the lessons that open inside the home page
  if (p.t === "lessonv") { const m = manifest(), x = m && m.files && m.files[String(p.id)]; return out(x ? { ok: true, v: x.v, built: m.built } : { ok: false, error: m ? "id" : "source" }); }
  if (p.t === "lessonsrc") return lessonSource(String(p.id || ""));
  if (p.t === "source") return out(sourceCheck()); // the whole lesson page, current version
  if (p.t === "errors") { if (!isOwner(p)) return out({ ok: false, error: "key" }); return out({ ok: true, rows: errorRows() }); } // the JW Maths sign-in, shared by the home page and every lesson
  if (p.t === "links") return out({ ok: true, links: lessonLinks() }); // the lessons on the home page
  if (p.t === "outstanding") return out(outstanding(p)); // set lessons, deadlines and how complete each student's work is
  if (p.t === "qview") return out(qView(p)); // one question: what every student in a class wrote, for the teacher to pass or fail
  if (p.t === "classes") return out({ ok: true, classes: classLists() }); // names only, for students to pick from
  if (p.t === "check") return out({ ok: !!(p.code && canRead({ cls: p.cls, name: p.name, code: p.code })) }); // a student's book code, when they join a lesson
  if (p.t === "codes") { const w = who(p); if (!w || (w.role !== "owner" && !can(w, "students"))) return out({ ok: false, error: "key" }); return out({ ok: true, rows: codeRows(w) }); }
  if (p.t === "roster") { const w = who(p); if (!w) return out({ ok: false, error: "key" }); return out({ ok: true, role: w.role, user: w.user, classes: rosterFor(w) }); }
  if (p.t === "shelf") { const w = who(p); if (!w) return out({ ok: false, error: "key" }); return out({ ok: true, rows: bookIndex().filter(function (r) { return maySee(w, r[3]); }) }); }
  if (p.t === "mybooks") { if (!canView(p)) return out({ ok: false, error: "code" }); return out({ ok: true, rows: bookIndex().filter(function (r) { return r[3] === cleanCls(p.cls) && nameKey(r[4]) === nameKey(p.name); }) }); }
  if (p.t === "chapterv") return out(readVersion(p)); // one earlier hand-in of a lesson, for the book
  if (p.t === "book") { if (!canView(p)) return out({ ok: false, error: p.key ? "key" : "code" }); return out(readBook(p)); }
  if (p.t === "whoami") { const w = who(p, true); return out(w ? { ok: true, role: w.role, name: w.name, user: w.user, school: schoolName(), sc: SCH, company: !!w.company, support: !!w.support, perms: PERM_KEYS.filter(function (k) { return can(w, k); }), live: SCH !== S1 && w.role === "owner" ? liveSecret() : undefined } : { ok: false, error: "key" }); }
  if (p.t === "settings") return out({ ok: true, settings: settings() }); // whether parents can sign in, and when book questions open
  if (p.t === "mine") return out(mine(p));
  if (p.t === "tags") { const w = who(p); if (!w) return out({ ok: false, error: "key" }); const l = String(p.lesson || "").toUpperCase(), k = String(p.q || ""); let r = []; try { r = tagRows().filter(function (x) { return x.lesson === l && (!k || x.k === k); }); } catch (e) { r = []; } // earlier tags on this question, from any class: the suggestions (names only for your own classes)
    return out({ ok: true, tags: r.slice(-400).map(function (x) { return { at: x.at, k: x.k, ans: x.ans, tag: x.tag, why: x.why, cls: x.cls, name: maySee(w, x.cls) ? x.name : "", st: x.st }; }) }); }
  if (p.t === "mtget") { if (p.code && !canView(p)) return out({ ok: false, error: "code" }); const cls = cleanCls(p.cls), name = cleanName(p.name), l = String(p.lesson || "").toUpperCase(); let r = []; try { r = tagRows().filter(function (x) { return x.cls === cls && nameKey(x.name) === nameKey(name) && x.lesson === l; }).map(function (x) { return { id: x.id, k: x.k, ans: x.ans, tag: x.tag, why: x.why, at: x.at, st: x.st }; }); } catch (e) { r = []; } return out({ ok: true, tags: r }); } // a student's tags in this lesson
  if (p.t === "qfb") { if (!canView(p)) return out({ ok: false, error: "code" }); const cls = cleanCls(p.cls), name = cleanName(p.name), l = String(p.lesson || "").toUpperCase(); let r = []; try { r = qfRows().filter(function (x) { return x.cls === cls && nameKey(x.name) === nameKey(name) && x.lesson === l && x.kind === "fb"; }).map(function (x) { return { id: x.id, k: x.k, at: x.at, text: x.text, ink: x.ink }; }); } catch (e) { r = []; } return out({ ok: true, fb: r }); } // the teacher's feedback from the book, for the lesson's notepads // a student's (or parent's) home page: their lessons, notes and book questions
  if (p.t === "staff") return out(staffData(p)); // the teacher's (or an admin's) lists: book questions to mark, notes, groups
  if (p.t === "bqink") return out(bqInk(p)); // the handwriting for one book question
  if (p.t === "offtab") return out(offRows(p));
  if (p.t === "visits") return out(visitRows(p)); // the sign-in record // when students left their lessons (school hours, if switched on)
  if (p.t === "gap") return out(gapGet(p)); // Mind the Gap: one student's list
  if (p.t === "gapclass") return out(gapClass(p)); // Mind the Gap: the teacher's tab
  if (p.t === "mastery") return out(masteryGet(p)); // one student's objectives: status, how it was reached, history (staff: and the evidence)
  if (p.t === "masteryclass") return out(masteryClass(p)); // a class's students, how many objectives each has in each status
  if (p.t === "utests") return out(utList(p)); // the unit test results a teacher may see
  if (p.t === "utest") return out(utOne(p)); // one attempt, question by question
  if (p.t === "dnset") return out(dnSet(p)); // a class's Do Now for a lesson: spaced, our mistakes or a mix
  if (p.t === "analysis") return out(analysisData(p)); // everything the department view needs
  if (p.t === "ack") { // the teacher pressed "On my way" for a student's help request
    if (p.key !== TEACHER_KEY) return out({ ok: false, error: "key" });
    const cache = scache(), lesson = clean(p.lesson, 10), id = nid(p.id), lock = LockService.getScriptLock();
    if (!lock.tryLock(5000)) return out({ ok: false, busy: true });
    try { if (cache.get(stKey(lesson, id))) tkEdit(cache, lesson, id, function (t) { t.ack = Date.now(); }); } finally { lock.releaseLock(); }
    return out({ ok: true });
  }
  if (p.t === "nps") { // all of one student's notepads, with any feedback already given
    if (p.key !== TEACHER_KEY) return out({ ok: false, error: "key" });
    const lesson = clean(p.lesson, 10), m = liveMap(scache(), lesson, [nid(p.id)]), s = m[nid(p.id)];
    if (!s) return out({ ok: true, pads: {}, fbs: {} });
    const qs = Object.keys(s.np || {}), cache = scache();
    const got = cache.getAll(qs.map(function (q) { return padKey(lesson, nid(p.id), q); }).concat(qs.map(function (q) { return fbKey(lesson, nid(p.id), q); })));
    const pads = {}, fbs = {};
    qs.forEach(function (q) { const a = got[padKey(lesson, nid(p.id), q)], b = got[fbKey(lesson, nid(p.id), q)]; if (a) pads[q] = JSON.parse(a); if (b) fbs[q] = JSON.parse(b); });
    return out({ ok: true, pads: pads, fbs: fbs });
  }
  if (p.t === "fbget") { // a student collecting the teacher's writing on one notepad (live while the teacher has it open)
    const lesson = clean(p.lesson, 10), id = nid(p.id), q = String(p.q || "").slice(0, 60), cache = scache();
    const got = cache.getAll([fbKey(lesson, id, q), tkKey(lesson, id)]), b = got[fbKey(lesson, id, q)], t = JSON.parse(got[tkKey(lesson, id)] || "{}");
    return out({ ok: true, fb: b ? JSON.parse(b) : null, until: (t.wt && t.wt[q]) || 0, now: Date.now() });
  }
  if (p.t === "ans") { // everything one student has answered so far
    if (p.key !== TEACHER_KEY) return out({ ok: false, error: "key" });
    const a = scache().get(ansKey(clean(p.lesson, 10), nid(p.id)));
    return out({ ok: true, ans: a ? JSON.parse(a) : {} });
  }
  if (p.t === "pad") { // one notepad (it may not exist yet: the teacher can write on a fresh page)
    if (p.key !== TEACHER_KEY) return out({ ok: false, error: "key" });
    const lesson = clean(p.lesson, 10), id = nid(p.id), q = String(p.q || "").slice(0, 60), got = scache().getAll([padKey(lesson, id, q), fbKey(lesson, id, q)]);
    return out({ ok: true, pad: got[padKey(lesson, id, q)] ? JSON.parse(got[padKey(lesson, id, q)]) : null, fb: got[fbKey(lesson, id, q)] ? JSON.parse(got[fbKey(lesson, id, q)]) : null });
  }
  if (p.t === "gb") { // a shared board: the layers that changed since the caller last looked (students get only the layers they may see)
    const lesson = clean(p.lesson, 10), b = gbId(p.b), cache = scache(), T = !!p.key;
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
    if (T) { const m = liveMap(cache, lesson, ses.mem); res.mem = ses.mem.map(function (id) { return { id: id, name: m[id] ? m[id].name : id.split("|")[1], cls: m[id] ? m[id].cls : id.split("|")[0], here: !!(m[id] && m[id].int === b) }; }); }
    return out(res);
  }
  if (p.t === "wall") { // every student's most recently used notepad, for the teacher's notepads wall
    if (p.key !== TEACHER_KEY) return out({ ok: false, error: "key" });
    const lesson = clean(p.lesson, 10), cls = String(p.cls || "").toUpperCase(), cache = scache(), m = liveMap(cache, lesson);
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
    const v = scache().get("mv:" + clean(p.lesson, 10) + ":" + nid(p.id));
    return out({ ok: true, mv: v ? JSON.parse(v) : null, now: Date.now() });
  }
  if (p.t === "live") {
    if (p.key !== TEACHER_KEY) return out({ ok: false, error: "key" });
    const cache_ = scache(), lsn = clean(p.lesson, 10), st_ = liveMap(cache_, lsn); try { noteTaught(cache_, lsn, st_); } catch (e) { /* the live view still works */ }
    return out({ ok: true, now: Date.now(), students: st_ });
  }
  return out({ ok: true, hello: "SucceedEd live class is running.", version: SCRIPT_VERSION });
}

// ---------- who is asking: the teacher, an admin (head of department, headteacher: read-only), a parent ----------
// staff accounts: you (the owner: everything), teachers (their own classes) and leaders (read-only, every class).
// Each signs in on the home page with a username and their own key. Keys are kept scrambled (hashed), never as typed.
// settings kept in script properties are read once per request (a class list or a mark book can ask whose class it is hundreds of times)
const PROP_SEEN = {};
// the cache: the first school's keys as before; another school's keys carry its id, so nothing is shared by accident
function scache() { const c = CacheService.getScriptCache(); if (SCH === S1) return c; const p = "S|" + SCH + "|", k = function (x) { return p + x; };
  return { get: function (x) { return c.get(k(x)); }, put: function (x, v, t) { return t === undefined ? c.put(k(x), v) : c.put(k(x), v, t); },
    getAll: function (xs) { const o = c.getAll(xs.map(k)), r = {}; xs.forEach(function (x) { if (o[k(x)] !== undefined && o[k(x)] !== null) r[x] = o[k(x)]; }); return r; },
    putAll: function (o, t) { const r = {}; Object.keys(o).forEach(function (x) { r[k(x)] = o[x]; }); return t === undefined ? c.putAll(r) : c.putAll(r, t); },
    remove: function (x) { return c.remove(k(x)); }, removeAll: function (xs) { return c.removeAll(xs.map(k)); } }; }
function propGet(name) { const k = pk(name); if (!Object.prototype.hasOwnProperty.call(PROP_SEEN, k)) PROP_SEEN[k] = PropertiesService.getScriptProperties().getProperty(k); return PROP_SEEN[k]; }
function propSet(name, v) { const k = pk(name); PropertiesService.getScriptProperties().setProperty(k, v); PROP_SEEN[k] = v; }
function accounts() { try { return JSON.parse(propGet("ACCOUNTS") || "[]"); } catch (e) { return []; } }
function ownerUser() { return propGet("OWNER_USER") || ""; }
function cleanUser(u) { return String(u || "").trim().toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 30); }
function hashKey(salt, key) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + "|" + key).map(function (b) { return ("0" + ((b + 256) % 256).toString(16)).slice(-2); }).join(""); }
// who is asking. The lessons send your teacher key alone (that's you); the home page sends a username and key.
function who(p, login) {
  const key = String(p.key || ""), user = cleanUser(p.user); if (!key) return null;
  if (key === TEACHER_KEY) {
    if (SCH !== S1) { const cu = companyUser(); return !user || user === cu ? { role: "owner", user: cu || "company", name: "Company", company: true, support: true } : null; } // the company, inside another school
    const ou = ownerUser(); if (!user || user === ou) return { role: "owner", user: ou, name: "Owner", company: true };
    if (!ou && login) { propSet("OWNER_USER", user); return { role: "owner", user: user, name: "Owner", company: true }; } // the first username you sign in with becomes yours
    return null;
  }
  if (SCH !== S1 && key === liveSecret() && !user) return { role: "owner", user: "live", name: "Live lesson", live: true }; // a school admin's live lesson
  if (!user) return null;
  const a = accounts().filter(function (x) { return x.u === user; })[0];
  return a && hashKey(a.s, key) === a.h ? { role: a.role === "teacher" ? "teacher" : a.role === "admin" ? "owner" : "leader", admin: a.role === "admin", user: a.u, name: a.name, mc: !!a.mc } : null;
}
function isOwner(p) { const w = who(p); return !!w && w.role === "owner"; }
function classOwners() { try { return JSON.parse(propGet("CLASS_OWNERS") || "{}"); } catch (e) { return {}; } }
function mayEdit(w, cls) { if (!w) return false; if (w.role === "owner") return true; return w.role === "teacher" && classOwners()[cleanCls(cls)] === w.user; } // set up, mark, send notes
function maySee(w, cls) { if (!w) return false; return w.role !== "teacher" || classOwners()[cleanCls(cls)] === w.user; } // read books and results
function saveAccounts(d) {
  if (!isOwner(d)) return { ok: false, error: "key" };
  const old = {}; accounts().forEach(function (a) { old[a.u] = a; }); const seen = {}, list = [], ou = ownerUser();
  for (const a of (Array.isArray(d.accounts) ? d.accounts : []).slice(0, 80)) {
    const u = cleanUser(a.user), was = old[u], key = String(a.key || "").trim();
    if (!u || u === ou || seen[u]) return { ok: false, error: "user", user: u || "(empty)" }; seen[u] = 1;
    if (!was && !key) return { ok: false, error: "newkey", user: u };
    if (key && (!keyOK(key) || key === TEACHER_KEY)) return { ok: false, error: "keyshort", user: u };
    const em = String(a.email || "").trim().toLowerCase(); if (em && !okEmail(em)) return { ok: false, error: "email", user: u };
    const salt = key ? Utilities.getUuid() : was.s;
    list.push({ u: u, name: clean(a.name, 60) || u, role: a.role === "teacher" ? "teacher" : a.role === "admin" ? "admin" : "leader", s: salt, h: key ? hashKey(salt, key) : was.h, at: key ? Date.now() : was.at || Date.now(), e: em, mc: key ? 1 : (was.mc || 0) });
  }
  propSet("ACCOUNTS", JSON.stringify(list));
  const own = classOwners(); Object.keys(own).forEach(function (c) { if (!seen[own[c]] || list.filter(function (a) { return a.u === own[c]; })[0].role !== "teacher") delete own[c]; }); // a removed teacher's classes come back to you
  if (d.owners) Object.keys(d.owners).forEach(function (c) { const u = cleanUser(d.owners[c]); if (!u || u === ou) delete own[cleanCls(c)]; else if (list.some(function (a) { return a.u === u && a.role === "teacher"; })) own[cleanCls(c)] = u; });
  propSet("CLASS_OWNERS", JSON.stringify(own));
  return { ok: true, accounts: accountList(), owners: own };
}
function accountList() { return accounts().map(function (a) { return { user: a.u, name: a.name, role: a.role, at: a.at, email: a.e || "", mc: a.mc ? 1 : 0 }; }); }
// staff keys: at least 8 characters, with a letter and a number. Kept scrambled: nobody (the owner included) can read them back
function keyOK(k) { k = String(k || ""); return k.length >= 8 && k.length <= 64 && /[a-z]/i.test(k) && /[0-9]/.test(k); }
function setStaffKey(u, key, mustChange) { const list = accounts(), a = list.filter(function (x) { return x.u === u; })[0]; if (!a) return false;
  a.s = Utilities.getUuid(); a.h = hashKey(a.s, key); a.at = Date.now(); a.mc = mustChange ? 1 : 0; propSet("ACCOUNTS", JSON.stringify(list)); return true; }
// a teacher or leader changes their own key (signed in, with their current key)
function myKey(d) {
  const w = who(d); if (!w) return { ok: false, error: "key" };
  if (w.role === "owner") return { ok: false, error: "owner" };
  const k = String(d.newKey || ""); if (!keyOK(k) || k === TEACHER_KEY) return { ok: false, error: "weak" }; if (k === String(d.key)) return { ok: false, error: "same" };
  setStaffKey(w.user, k, false); return { ok: true, user: w.user };
}
// a teacher or leader who has forgotten their key: a 6-digit code to the email the owner saved for them. The reply is the same whether or not the username exists
function staffForgot(d) {
  const u = cleanUser(d.user), a = accounts().filter(function (x) { return x.u === u; })[0], cache = scache();
  if (!a || !a.e) return { ok: true };
  const rk = "sfn|" + u, sent = JSON.parse(cache.get(rk) || "[]").filter(function (t) { return t > Date.now() - 3600000; });
  if ((sent.length && sent[sent.length - 1] > Date.now() - 60000) || sent.length >= 3 || MailApp.getRemainingDailyQuota() < 1) return { ok: true };
  const dig = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Date.now());
  let n = 0; for (let i = 0; i < 6; i++) n = n * 10 + ((dig[i] + 256) % 10); const t = ("000000" + n).slice(-6);
  try { sendMail(a.e, "SucceedEd: your staff reset code is " + t, "Hello " + a.name + ",\n\nYour SucceedEd staff reset code is " + t + "\n\nType it on the SucceedEd sign-in page (Teachers and staff), then choose your new key. The code works for 15 minutes.\n\nIf you didn't ask for this, ignore this email: your key hasn't changed."); } catch (e) { return { ok: true }; }
  sent.push(Date.now()); cache.put(rk, JSON.stringify(sent), 3600);
  cache.put("srs|" + u, JSON.stringify({ h: resetHash("s|" + u, t), until: Date.now() + 900000, n: 0 }), 900);
  return { ok: true };
}
function staffReset(d) {
  const u = cleanUser(d.user), cache = scache(), ck = "srs|" + u, k = String(d.newKey || "");
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const r = JSON.parse(cache.get(ck) || "null"); if (!r || r.until < Date.now()) return { ok: false, error: "expired" };
    if (resetHash("s|" + u, String(d.token || "").replace(/\D/g, "")) !== r.h) {
      r.n++; if (r.n >= 5) { cache.remove(ck); return { ok: false, error: "expired" }; }
      cache.put(ck, JSON.stringify(r), Math.max(1, Math.round((r.until - Date.now()) / 1000))); return { ok: false, error: "wrong", left: 5 - r.n }; }
    if (!keyOK(k) || k === TEACHER_KEY) return { ok: false, error: "weak" };
    if (!setStaffKey(u, k, false)) return { ok: false, error: "expired" };
    cache.remove(ck); return { ok: true, user: u };
  } finally { lock.releaseLock(); }
}
function settingsRaw() { try { return JSON.parse(propGet("SETTINGS") || "{}") || {}; } catch (e) { return {}; } } // what the school itself has set
function settings() { const s = settingsRaw(); return { parentOn: !!s.parentOn, bqDays: s.bqDays === undefined ? 7 : Math.max(0, Math.min(60, +s.bqDays || 0)), pmark: chain("pmark", s.pmark) === "self" ? "self" : "box", hours: schoolHours(s.hours), offtab: !!s.offtab,
  gapF: pct(chain("gapF", s.gapF), 10), gapD: pct(chain("gapD", s.gapD), 10), effort: pct(chain("effort", s.effort), 0), // the settings that come in levels: what applies, after the company's default and locks
  school: { pmark: given(s.pmark) ? s.pmark : "", gapF: given(s.gapF) ? s.gapF : "", gapD: given(s.gapD) ? s.gapD : "", effort: given(s.effort) ? s.effort : "" }, defaults: coDefaults(), locks: coLocks() }; }
// is this moment in school hours (the school hours setting, not a weekend, not in the holidays list)? In the script's time zone.
function schoolAt(ms, st) { st = st || settings(); const f = Utilities.formatDate(new Date(ms), Session.getScriptTimeZone(), "u|HH:mm|yyyy-MM-dd").split("|"), h = st.hours[+f[0]];
  if (!h || h.length !== 2 || f[1] < h[0] || f[1] >= h[1]) return false; return !holidays().some(function (x) { return x.from <= f[2] && f[2] <= (x.to || x.from); }); }
// ---------- leaving the lesson (switched on in Settings; school hours only): another tab or app or minimised, another window with the lesson still on screen (split screen), and the lid closed (kept apart, not counted) ----------
const OFF_HEAD = ["Left", "Class", "Name", "Lesson", "Section", "Kind", "Seconds", "Question", "Window narrowed", "Back"];
function offStore(d, cls, name, lesson) { // events the lesson sends with its check-in; returns the ones it can forget
  const list = (Array.isArray(d.off) ? d.off : []).slice(0, 60), done = list.map(function (e) { return +e.t0 || 0; }); if (!list.length) return done;
  const st = settings(); if (!st.offtab || !canRead({ cls: cls, name: name, code: d.code })) return done; // off, or not this student: nothing is kept
  const rows = list.filter(function (e) { return (e.k === "tab" || e.k === "lid" || e.k === "win") && +e.t0 > 0 && +e.t1 >= +e.t0 && schoolAt(+e.t0, st); })
    .map(function (e) { return [new Date(+e.t0), cls, name, lesson, clean(e.sec, 30), e.k === "tab" ? "Another tab or app" : e.k === "lid" ? "Lid closed or asleep" : "Another window (lesson on screen)", Math.round((+e.t1 - +e.t0) / 1000), String(e.q || "").slice(0, 60), e.nw ? "yes" : "", new Date(+e.t1)]; });
  if (!rows.length) return done; const lock = LockService.getScriptLock(); if (!lock.tryLock(8000)) return [];
  try { const sh = sheetOf("Leaving lessons", OFF_HEAD); sh.getRange(sh.getLastRow() + 1, 1, rows.length, OFF_HEAD.length).setValues(rows); } finally { lock.releaseLock(); }
  return done; }
function offRows(p) { const w = who(p); if (!w) return { ok: false, error: "key" }; const st = settings();
  let rows = []; try { rows = rowsOf("Leaving lessons", OFF_HEAD).filter(function (r) { return maySee(w, cleanCls(r[1])); }).map(function (r) { return { at: new Date(r[0]).getTime(), cls: cleanCls(r[1]), name: String(r[2]), lesson: String(r[3]), sec: String(r[4]), k: String(r[5]).indexOf("Lid") === 0 ? "lid" : String(r[5]).indexOf("Another window") === 0 ? "win" : "tab", secs: +r[6] || 0, q: String(r[7]), nw: r[8] === "yes" }; }); } catch (e) { rows = []; }
  return { ok: true, on: st.offtab, rows: rows }; }
// the school day, Monday (1) to Friday (5): [start, end] as "HH:MM", or [] for no school that day. Weekends and the holidays list are out of school.
function schoolHours(h) { const def = { 1: ["08:30", "15:30"], 2: ["08:30", "15:30"], 3: ["08:30", "15:30"], 4: ["08:30", "15:30"], 5: ["08:30", "15:30"] }, ok = function (t) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(t || "")); }, o = {};
  if (!h || typeof h !== "object") return def;
  [1, 2, 3, 4, 5].forEach(function (d) { const x = h[d] || h[String(d)]; o[d] = Array.isArray(x) && x.length === 2 && ok(x[0]) && ok(x[1]) && x[0] < x[1] ? [x[0], x[1]] : Array.isArray(x) && !x.length ? [] : def[d]; }); return o; }
function saveSettings(d) {
  if (!isOwner(d)) return { ok: false, error: "key" };
  const s = settingsRaw(); if (d.parentOn !== undefined) s.parentOn = !!d.parentOn; if (d.bqDays !== undefined) s.bqDays = Math.max(0, Math.min(60, +d.bqDays || 0)); if (d.hours !== undefined) s.hours = schoolHours(d.hours); if (d.offtab !== undefined) s.offtab = !!d.offtab;
  // the school's own value for a setting that comes in levels ("" = the company's default); a locked one can't be changed
  if (d.pmark !== undefined && !locked("pmark")) { if (given(d.pmark)) s.pmark = d.pmark === "self" ? "self" : "box"; else delete s.pmark; }
  [["gapF", 10], ["gapD", 10], ["effort", 0]].forEach(function (x) { const k = x[0]; if (d[k] === undefined || locked(k)) return; if (given(d[k])) s[k] = pct(d[k], x[1]); else delete s[k]; });
  propSet("SETTINGS", JSON.stringify(s)); return { ok: true, settings: settings() };
}
// students' groups (for the department view, e.g. PP, SEND, EAL) and parent codes, kept beside the class lists
function extraSheet() { const ss = records(); let sh = ss.getSheetByName("Students"); if (!sh) { sh = ss.insertSheet("Students"); sh.appendRow(["Class", "Name", "Groups", "Parent code", "Email", "Level"]); } return sh; }
function extras() {
  const cache = scache(), hit = cache.get("extras"); if (hit) return JSON.parse(hit);
  const o = {}; extraSheet().getDataRange().getValues().slice(1).forEach(function (r) { if (r[0] && r[1]) o[cleanCls(r[0]) + "|" + nameKey(r[1])] = { groups: String(r[2] || "").split(",").map(function (g) { return clean(g, 20); }).filter(String), pcode: String(r[3] || "").trim().toLowerCase(), email: String(r[4] || "").trim().toLowerCase(), level: r[5] === "" || r[5] === null || r[5] === undefined || isNaN(+r[5]) ? null : Math.max(0, Math.min(3, +r[5])) }; });
  cache.put("extras", JSON.stringify(o), 600); return o;
}
function writeExtras(o) {
  const rows = []; classRows().forEach(function (r) { const e = o[r.cls + "|" + nameKey(r.name)]; if (e && (e.groups.length || e.pcode || e.email || e.level !== null && e.level !== undefined)) rows.push([r.cls, r.name, e.groups.join(", "), e.pcode || "", e.email || "", e.level === null || e.level === undefined ? "" : e.level]); });
  const sh = extraSheet(); sh.clearContents(); sh.appendRow(["Class", "Name", "Groups", "Parent code", "Email", "Level"]); if (rows.length) sh.getRange(2, 1, rows.length, 6).setValues(rows);
  scache().remove("extras");
}
function saveGroups(d) {
  const w = who(d); if (!w || w.role === "leader") return { ok: false, error: "key" };
  const o = extras(); (Array.isArray(d.rows) ? d.rows : []).filter(function (r) { return mayEdit(w, r.cls); }).forEach(function (r) { const k = cleanCls(r.cls) + "|" + nameKey(r.name), e = o[k] || (o[k] = { groups: [], pcode: "" });
    e.groups = (Array.isArray(r.groups) ? r.groups : String(r.groups || "").split(",")).map(function (g) { return clean(g, 20); }).filter(String).slice(0, 8); });
  writeExtras(o); return { ok: true, extras: extras() };
}
function parentCodes(d) { // makes a parent code for every student who hasn't got one (or a new one for one student)
  const w = who(d); if (!w || (w.role !== "owner" && !can(w, "students"))) return { ok: false, error: "key" };
  const o = extras(), used = {}; Object.keys(o).forEach(function (k) { if (o[k].pcode) used[o[k].pcode] = 1; }); classRows().forEach(function (r) { used[r.code] = 1; });
  classRows().filter(function (r) { return mayStudents(w, r.cls); }).forEach(function (r) { const k = r.cls + "|" + nameKey(r.name), e = o[k] || (o[k] = { groups: [], pcode: "" });
    const one = d.cls && cleanCls(d.cls) === r.cls && nameKey(d.name) === nameKey(r.name); if (!e.pcode || one) e.pcode = "p-" + newCode(used); });
  writeExtras(o); return { ok: true, extras: extras() };
}
function parentOK(p) { if (!p.pcode || !settings().parentOn) return false; const e = extras()[cleanCls(p.cls) + "|" + nameKey(p.name)]; return !!(e && e.pcode && e.pcode === String(p.pcode).trim().toLowerCase()); }
// reading (never writing) a student's book: the student, the teacher, an admin, or a parent when parent access is on
function canView(p) { return canRead(p) || maySee(who(p), p.cls) || parentOK(p); }
function sheetOf(name, head) { const ss = records(); let sh = ss.getSheetByName(name); if (!sh) { sh = ss.insertSheet(name); sh.appendRow(head); } return sh; }
const BQ_HEAD = ["ID", "Submitted", "Class", "Name", "Lesson", "Attempt", "Question ID", "Question", "Model answer", "Final answer", "Auto check", "Handwriting file", "Status", "Feedback", "Marked"];
const NOTE_HEAD = ["ID", "Sent", "Class", "Name (empty = whole class)", "Note", "Needs an answer", "Lesson"];
const REPLY_HEAD = ["Note ID", "Class", "Name", "Answer", "Answered", "Seen"];
const REDO_HEAD = ["ID", "Set", "Class", "Name", "Lesson", "Lesson title", "Parts", "Note", "Status", "Done", "Set by", "Question names"];
function rowsOf(name, head) { return sheetOf(name, head).getDataRange().getValues().slice(1).filter(function (r) { return r[0]; }); }
function bqRows() { return rowsOf("Book questions", BQ_HEAD).map(function (r) { return { id: String(r[0]), at: new Date(r[1]).getTime(), cls: cleanCls(r[2]), name: cleanName(r[3]), lesson: String(r[4]), attempt: +r[5] || 1, qid: String(r[6]), q: String(r[7]), model: String(r[8]), ans: String(r[9]), auto: String(r[10]), file: String(r[11]), status: String(r[12] || "waiting"), fb: String(r[13] || ""), markedAt: r[14] ? new Date(r[14]).getTime() : 0 }; }); }
const STUCK_HEAD = ["ID", "Flagged", "Class", "Name", "Lesson", "Question", "Wrong in a row", "Status", "Seen", "Question key"];
function stuckRows() { return rowsOf("Stuck", STUCK_HEAD).map(function (r) { return { id: String(r[0]), at: new Date(r[1]).getTime(), cls: cleanCls(r[2]), name: cleanName(r[3]), lesson: String(r[4]), q: String(r[5] || ""), n: +r[6] || 0, status: String(r[7] || "open"), seen: r[8] ? new Date(r[8]).getTime() : 0, k: String(r[9] || "") }; }); }
// a student keeps getting a practice question's similar questions wrong: one row per question (updated, not repeated), until the teacher marks it seen
function stuckFlag(d) {
  if (!canRead(d)) return { ok: false, error: "code" };
  const cls = cleanCls(d.cls), name = cleanName(d.name), lesson = clean(d.lesson, 10), k = clean(d.k, 40), q = clean(d.q, 80), n = Math.max(0, Math.min(999, Math.round(+d.n || 0)));
  if (!cls || !name || !lesson || !k) return { ok: false, error: "empty" };
  const lock = LockService.getScriptLock(); if (!lock.tryLock(8000)) return { ok: false, busy: true };
  try {
    const sh = sheetOf("Stuck", STUCK_HEAD), v = sh.getDataRange().getValues();
    for (let i = 1; i < v.length; i++) if (v[i][0] && cleanCls(v[i][2]) === cls && nameKey(v[i][3]) === nameKey(name) && String(v[i][4]) === lesson && String(v[i][9]) === k && String(v[i][7]) === "open") {
      sh.getRange(i + 1, 2).setValue(new Date()); sh.getRange(i + 1, 7).setValue(Math.max(n, +v[i][6] || 0)); return { ok: true, id: String(v[i][0]) }; }
    const id = newId(); sh.appendRow([id, new Date(), cls, name, lesson, q, n, "open", "", k]); return { ok: true, id: id };
  } finally { lock.releaseLock(); }
}
function stuckSeen(d) {
  const w = who(d); if (!w || w.role === "leader") return { ok: false, error: "key" };
  const ids = (Array.isArray(d.ids) ? d.ids : [d.id]).map(String), sh = sheetOf("Stuck", STUCK_HEAD), v = sh.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (ids.indexOf(String(v[i][0])) >= 0 && maySee(w, cleanCls(v[i][2]))) { sh.getRange(i + 1, 8).setValue("seen"); sh.getRange(i + 1, 9).setValue(new Date()); }
  return { ok: true };
}
function noteRows() { return rowsOf("Notes", NOTE_HEAD).map(function (r) { return { id: String(r[0]), at: new Date(r[1]).getTime(), cls: cleanCls(r[2]), name: cleanName(r[3]), text: String(r[4]), ask: r[5] === true || String(r[5]).toLowerCase() === "yes", lesson: String(r[6] || "") }; }); }
function replyRows() { return rowsOf("Note replies", REPLY_HEAD).map(function (r) { return { id: String(r[0]), cls: cleanCls(r[1]), name: cleanName(r[2]), text: String(r[3] || ""), at: r[4] ? new Date(r[4]).getTime() : 0, seen: r[5] ? new Date(r[5]).getTime() : 0 }; }); }
const newId = function () { return Utilities.getUuid().slice(0, 13); };
// ---------- outstanding work: the lessons set for each class, their deadlines, each student's level, and the teacher's pass/fail ----------
// Levels: 0 none (the concept checks, key words and exit ticket only), 1 green (+ bronze practice), 2 up to yellow (+ silver), 3 up to red (+ gold).
const SET_HEAD = ["ID", "Set", "Class", "Lesson", "Lesson title", "Unit", "Due", "Set by"];
const EXC_HEAD = ["Class", "Name", "Lesson", "By", "At"];
const MARK_HEAD = ["Class", "Name", "Lesson", "Question", "Verdict", "By", "At"];
function classRules() { try { return JSON.parse(propGet("CLASS_RULES") || "{}"); } catch (e) { return {}; } }
function ruleOf(cls) { const r = classRules()[cleanCls(cls)] || {};
  return { level: [0, 1, 2, 3].indexOf(+r.level) >= 0 && r.level !== undefined && r.level !== null ? +r.level : 1, due: r.due === "none" ? "none" : "monday", thr: r.thr === undefined || r.thr === null ? 60 : Math.max(0, Math.min(100, +r.thr || 0)), ask: Math.max(0, Math.min(14, Math.round(+r.ask || 0))), dnMode: DN_MODES.indexOf(r.dnMode) >= 0 ? r.dnMode : "spaced", dnThr: r.dnThr === undefined || r.dnThr === null ? 30 : Math.max(5, Math.min(100, Math.round(+r.dnThr || 0))), relearnPush: r.relearnPush === undefined ? true : !!r.relearnPush, gapF: pct(chain("gapF", settingsRaw().gapF, r.gapF), 10), gapD: pct(chain("gapD", settingsRaw().gapD, r.gapD), 10) }; }
function holidays() { try { return JSON.parse(propGet("HOLIDAYS") || "[]"); } catch (e) { return []; } }
// the next Monday at 8am (London) after the lesson was set, skipping any Monday that falls in a holiday
function nextMonday(ms) {
  const ld = Utilities.formatDate(new Date(ms), "Europe/London", "yyyy-MM-dd-u").split("-"), y = +ld[0], m = +ld[1] - 1, dd = +ld[2], wd = +ld[3];
  let add = 8 - wd; const hol = holidays();
  for (let i = 0; i < 30; i++) { const day = Utilities.formatDate(new Date(Date.UTC(y, m, dd + add, 12)), "UTC", "yyyy-MM-dd");
    if (!hol.some(function (h) { return day >= h.from && day <= h.to; })) break; add += 7; }
  const noon = new Date(Date.UTC(y, m, dd + add, 12)), z = Utilities.formatDate(noon, "Europe/London", "Z"), off = (z[0] === "-" ? -1 : 1) * (+z.slice(1, 3) * 60 + +z.slice(3, 5));
  return Date.UTC(y, m, dd + add, 8) - off * 60000;
}
// ---------- lessons taught to a class: they count in Outstanding work like a set lesson ----------
// taught = you taught it live to the class (3 or more of its students in the lesson at once), you set it, or more than half the class has handed it in
const TAUGHT_HEAD = ["Time", "Class", "Lesson"], SKIP_HEAD = ["Time", "Class", "Lesson", "By"];
function noteTaught(cache, lesson, live) {
  const n = {}; Object.keys(live || {}).forEach(function (id) { const c = cleanCls(String(id).split("|")[0]); if (c) n[c] = (n[c] || 0) + 1; });
  const L = String(lesson).toUpperCase(); Object.keys(n).forEach(function (c) { if (n[c] < 3) return; const k = ("taught:" + c + "|" + L).slice(0, 240); if (cache.get(k)) return;
    const have = rowsOf("Taught", TAUGHT_HEAD).some(function (r) { return cleanCls(r[1]) === c && String(r[2]).toUpperCase() === L; }); if (!have) sheetOf("Taught", TAUGHT_HEAD).appendRow([new Date(), c, L]); cache.put(k, "1", 21600); });
}
function taughtSets(classes, real) { // the lessons each class has been taught that aren't set already, as sets with the class's usual deadline
  const out = {}, add = function (c, L, at, how) { if (!classes[c] || real[c + "|" + L]) return; const k = c + "|" + L; if (!out[k] || at < out[k].at) out[k] = { cls: c, lesson: L, at: at, how: how }; };
  rowsOf("Taught", TAUGHT_HEAD).forEach(function (r) { add(cleanCls(r[1]), String(r[2]).toUpperCase(), new Date(r[0]).getTime(), "live"); });
  const by = {}; bookIndex().forEach(function (r) { if (String(r[8]).indexOf("In progress") === 0) return; const c = r[3], L = String(r[5]).toUpperCase(); if (!classes[c]) return; const k = c + "|" + L, b = by[k] || (by[k] = {}), nk2 = nameKey(r[4]); if (!b[nk2] || r[0] < b[nk2]) b[nk2] = r[0]; });
  Object.keys(by).forEach(function (k) { const c = k.split("|")[0], L = k.split("|")[1], times = Object.keys(by[k]).map(function (x) { return by[k][x]; }).sort(function (a, b) { return a - b; }), half = Math.floor((classes[c] || []).length / 2) + 1;
    if ((classes[c] || []).length && times.length >= half) add(c, L, times[half - 1], "handed"); });
  const skip = {}; rowsOf("Not counted", SKIP_HEAD).forEach(function (r) { skip[cleanCls(r[1]) + "|" + String(r[2]).toUpperCase()] = 1; });
  return Object.keys(out).filter(function (k) { return !skip[k]; }).map(function (k) { const x = out[k], r = ruleOf(x.cls); return { id: "t:" + k, at: x.at, cls: x.cls, lesson: x.lesson, title: "", unit: "", due: r.due === "none" ? 0 : nextMonday(x.at), by: x.how === "live" ? "taught live" : "most of the class handed in", auto: x.how }; });
}
function setRows() { return rowsOf("Set lessons", SET_HEAD).map(function (r) { return { id: String(r[0]), at: new Date(r[1]).getTime(), cls: cleanCls(r[2]), lesson: String(r[3]).toUpperCase(), title: String(r[4] || ""), unit: String(r[5] || ""), due: r[6] ? new Date(r[6]).getTime() : 0, by: String(r[7] || "") }; }); }
function rowIndex(name, head, id) { const sh = sheetOf(name, head), v = sh.getDataRange().getValues(); for (let i = 1; i < v.length; i++) if (String(v[i][0]) === String(id)) return { sh: sh, row: i + 1, v: v[i] }; return null; }
function setLesson(d) {
  const w = who(d), cls = cleanCls(d.cls), lesson = clean(d.lesson, 10).toUpperCase(); if (!mayEdit(w, cls)) return { ok: false, error: "key" }; if (!lesson) return { ok: false, error: "lesson" };
  const have = setRows().filter(function (r) { return r.cls === cls && r.lesson === lesson; })[0]; if (have) return { ok: true, set: have, already: true };
  const now = Date.now(), due = +d.due > 0 ? +d.due : ruleOf(cls).due === "none" ? 0 : nextMonday(now), id = newId();
  sheetOf("Set lessons", SET_HEAD).appendRow([id, new Date(now), cls, lesson, clean(d.title, 80), clean(d.unit, 12), due ? new Date(due) : "", w.user]);
  return { ok: true, set: { id: id, at: now, cls: cls, lesson: lesson, title: clean(d.title, 80), unit: clean(d.unit, 12), due: due, by: w.user } };
}
function autoId(d) { const m = String(d.id || "").match(/^t:([^|]+)\|(.+)$/); return m ? { cls: cleanCls(m[1]), lesson: clean(m[2], 10).toUpperCase() } : null; }
function unsetLesson(d) { const t = autoId(d); if (t) { const w = who(d); if (!mayEdit(w, t.cls)) return { ok: false, error: "key" }; sheetOf("Not counted", SKIP_HEAD).appendRow([new Date(), t.cls, t.lesson, w.user || "owner"]); return { ok: true }; }
  const w = who(d), x = rowIndex("Set lessons", SET_HEAD, d.id); if (!x) return { ok: true }; if (!mayEdit(w, x.v[2])) return { ok: false, error: "key" }; x.sh.deleteRow(x.row); return { ok: true }; }
function setDue(d) { const t = autoId(d); if (t) { const at = +d.at > 0 ? +d.at : Date.now(), r = setLesson({ key: d.key, user: d.user, cls: t.cls, lesson: t.lesson, title: d.title || "", due: d.due === "monday" ? nextMonday(at) : +d.due > 0 ? +d.due : 0 });
    if (r.ok && r.set && d.due !== "monday" && !(+d.due > 0)) { const y = rowIndex("Set lessons", SET_HEAD, r.set.id); if (y) y.sh.getRange(y.row, 7).setValue(""); r.set.due = 0; } return r.ok ? { ok: true, due: r.set.due, set: r.set } : r; }
  const w = who(d), x = rowIndex("Set lessons", SET_HEAD, d.id); if (!x) return { ok: false, error: "id" }; if (!mayEdit(w, x.v[2])) return { ok: false, error: "key" };
  const due = d.due === "monday" ? nextMonday(new Date(x.v[1]).getTime()) : +d.due > 0 ? +d.due : 0; x.sh.getRange(x.row, 7).setValue(due ? new Date(due) : ""); return { ok: true, due: due }; }
function saveRule(d) { const w = who(d), cls = cleanCls(d.cls); if (!mayEdit(w, cls)) return { ok: false, error: "key" };
  const all = classRules(), r = Object.assign({}, all[cls] || {}); if (d.level !== undefined) r.level = Math.max(0, Math.min(3, +d.level || 0)); if (d.due !== undefined) r.due = d.due === "none" ? "none" : "monday"; if (d.thr !== undefined) r.thr = Math.max(0, Math.min(100, Math.round(+d.thr || 0))); if (d.ask !== undefined) r.ask = Math.max(0, Math.min(14, Math.round(+d.ask || 0)));
  if (d.dnMode !== undefined && DN_MODES.indexOf(d.dnMode) >= 0) r.dnMode = d.dnMode; if (d.dnThr !== undefined) r.dnThr = Math.max(5, Math.min(100, Math.round(+d.dnThr || 0))); if (d.relearnPush !== undefined) r.relearnPush = !!d.relearnPush;
  all[cls] = r; propSet("CLASS_RULES", JSON.stringify(all)); return { ok: true, rule: ruleOf(cls) }; }
function saveLevel(d) { const w = who(d), cls = cleanCls(d.cls); if (!mayEdit(w, cls)) return { ok: false, error: "key" };
  const o = extras(), names = Array.isArray(d.names) ? d.names : [d.name], lv = d.level === "" || d.level === null || d.level === undefined ? null : Math.max(0, Math.min(3, +d.level || 0));
  names.forEach(function (n) { const k = cls + "|" + nameKey(cleanName(n)), e = o[k] || (o[k] = { groups: [], pcode: "", email: "" }); e.level = lv; });
  writeExtras(o); return { ok: true }; }
function saveHolidays(d) { if (!isOwner(d)) return { ok: false, error: "key" };
  const list = (Array.isArray(d.list) ? d.list : []).map(function (h) { return { from: String(h.from || "").slice(0, 10), to: String(h.to || h.from || "").slice(0, 10), name: clean(h.name, 40) }; })
    .filter(function (h) { return /^\d{4}-\d{2}-\d{2}$/.test(h.from) && /^\d{4}-\d{2}-\d{2}$/.test(h.to) && h.to >= h.from; }).slice(0, 40);
  propSet("HOLIDAYS", JSON.stringify(list)); return { ok: true, list: list }; }
function excuse(d) { const w = who(d), cls = cleanCls(d.cls), name = cleanName(d.name), lesson = clean(d.lesson, 10).toUpperCase(); if (!mayEdit(w, cls)) return { ok: false, error: "key" };
  const sh = sheetOf("Excused", EXC_HEAD), v = sh.getDataRange().getValues();
  for (let i = v.length - 1; i >= 1; i--) if (cleanCls(v[i][0]) === cls && nameKey(v[i][1]) === nameKey(name) && String(v[i][2]).toUpperCase() === lesson) sh.deleteRow(i + 1);
  if (d.on) sh.appendRow([cls, name, lesson, w.user, new Date()]); return { ok: true }; }
function qMark(d) { // the teacher's pass (1) or fail (0) for one question (d.q), for one student or many; "" takes it away
  const w = who(d), cls = cleanCls(d.cls), lesson = clean(d.lesson, 10).toUpperCase(), key = String(d.q || "").replace(/[^\w~-]/g, "").slice(0, 40); if (!mayEdit(w, cls)) return { ok: false, error: "key" }; if (!lesson || !key) return { ok: false, error: "q" };
  const sh = sheetOf("Marks", MARK_HEAD), v = sh.getDataRange().getValues(), at = {}; for (let i = 1; i < v.length; i++) at[cleanCls(v[i][0]) + "|" + nameKey(v[i][1]) + "|" + String(v[i][2]).toUpperCase() + "|" + v[i][3]] = i + 1;
  const add = [], gone = [];
  (Array.isArray(d.marks) ? d.marks : []).slice(0, 80).forEach(function (m) { const name = cleanName(m.name), k = cls + "|" + nameKey(name) + "|" + lesson + "|" + key, row = at[k], val = m.v === 1 || m.v === 0 ? m.v : "";
    if (val === "") { if (row) gone.push(row); return; }
    if (row) sh.getRange(row, 5, 1, 3).setValues([[val, w.user, new Date()]]); else add.push([cls, name, lesson, key, val, w.user, new Date()]); });
  gone.sort(function (a, b) { return b - a; }).forEach(function (r) { sh.deleteRow(r); });
  if (add.length) sh.getRange(sh.getLastRow() + 1, 1, add.length, 7).setValues(add);
  mastSafe(function () { const ex = /^ex([AB])(\d+)$/.exec(key), src = ex ? (ex[1] === "A" ? "exit" : "exitB") : "marked", ref = (ex ? "E:" : "M:") + lesson + ":" + key;
    (Array.isArray(d.marks) ? d.marks : []).slice(0, 80).forEach(function (m) { const val = m.v === 1 || m.v === 0 ? m.v : null;
      mastAdd(cls, m.name, [{ obj: mastObj(lesson, key, d.o), src: src, right: val === 1 ? 1 : 0, out: val === null ? 0 : 1, ref: ref, detail: val === null ? "Teacher's mark taken away" : "Marked by the teacher: " + (val ? "pass" : "not yet") }], w.user || "owner"); }); });
  return { ok: true }; }
function markMap(classes) { const o = {}; rowsOf("Marks", MARK_HEAD).forEach(function (r) { const c = cleanCls(r[0]); if (!classes[c]) return; const k = c + "|" + nameKey(r[1]) + "|" + String(r[2]).toUpperCase(); (o[k] = o[k] || {})[String(r[3])] = +r[4]; }); return o; }
// a hand-in from before the per-question record: rebuilt from its question list (practice from tiers not chosen then is missing)
function reqFromQs(st) { return (st && st.qs || []).filter(function (q) { return /^(cc\d|a\d|tp-|exA)/.test(q.k); }).map(function (q) { return [q.k, q.r ? 1 : 0, q.r === 1 || q.r === 2 ? 1 : q.r === 3 ? 0 : -1, /^tp-/.test(q.k) ? "s" : "a"]; }); }
function outstanding(p) {
  const w = who(p); if (!w) return { ok: false, error: "key" };
  const cl = classLists(), classes = {}; Object.keys(cl).forEach(function (c) { if (maySee(w, c) && (!p.cls || cleanCls(p.cls) === c)) classes[c] = cl[c]; });
  const real = setRows().filter(function (r) { return classes[r.cls]; }), have = {}; real.forEach(function (s) { have[s.cls + "|" + s.lesson] = 1; });
  let auto = []; try { auto = taughtSets(classes, have); } catch (e) { auto = []; }
  const sets = real.concat(auto), want = {}; sets.forEach(function (s) { want[s.cls + "|" + s.lesson] = 1; });
  const ex = extras(), rules = {}, students = {}; Object.keys(classes).forEach(function (c) { rules[c] = ruleOf(c); students[c] = classes[c].map(function (n) { const e = ex[c + "|" + nameKey(n)]; return { name: n, level: e && e.level !== undefined ? e.level : null }; }); });
  const latest = {}, hand = {}; bookIndex().forEach(function (r) { const L = String(r[5]).toUpperCase(); if (!want[r[3] + "|" + L]) return; const k = r[3] + "|" + nameKey(r[4]) + "|" + L, draft = String(r[8]).indexOf("In progress") === 0;
    if (!latest[k] || r[0] > latest[k][0]) latest[k] = r; if (!draft) { const h = hand[k] || (hand[k] = { n: 0, last: 0 }); h.n++; h.last = Math.max(h.last, r[0]); } });
  const rows = Object.keys(latest).map(function (k) { return latest[k]; }); let prog = {}; try { prog = rowStats(rows); } catch (e) { prog = {}; }
  const work = Object.keys(latest).map(function (k) { const r = latest[k]; let st = null; try { st = prog[r[7]] ? JSON.parse(prog[r[7]]) : null; } catch (e) { st = null; }
    const h = hand[k] || { n: 0, last: 0 }; return { cls: r[3], name: r[4], lesson: String(r[5]).toUpperCase(), at: r[0], handed: h.n, handedAt: h.last, v: st ? st.v || 0 : 0, req: st ? (st.req && st.req.length ? st.req : reqFromQs(st)) : [] }; });
  const exc = rowsOf("Excused", EXC_HEAD).filter(function (r) { return classes[cleanCls(r[0])]; }).map(function (r) { return cleanCls(r[0]) + "|" + nameKey(r[1]) + "|" + String(r[2]).toUpperCase(); });
  let redo = []; try { redo = redoRows().filter(function (r) { return r.status === "open" && classes[r.cls]; }).map(function (r) { return { cls: r.cls, name: r.name, lesson: String(r.lesson).toUpperCase(), at: r.at, parts: r.parts, auto: String(r.by).indexOf("auto") === 0 ? 1 : 0 }; }); } catch (e) { redo = []; }
  let last = null; try { last = JSON.parse(propGet("AUTOASK_LAST") || "null"); } catch (e) { last = null; }
  let dn = {}; try { dn = dnInfo(classes); } catch (e) { dn = {}; }
  return { ok: true, now: Date.now(), autoLast: last, redo: redo, dn: dn, canEdit: Object.keys(classes).filter(function (c) { return mayEdit(w, c); }), rules: rules, holidays: holidays(), sets: sets, students: students, work: work, excused: exc, marks: markMap(classes), links: lessonLinks().filter(function (l) { return !l.hide; }).map(function (l) { return { id: l.id, title: l.title || "", unit: l.unit || "", url: l.url || "" }; }) };
}
// what this student must do in this lesson: shown to them in the lesson and checked before they hand in
function needFor(cls, name, lesson) {
  const L = String(lesson).toUpperCase(), s = setRows().filter(function (r) { return r.cls === cls && r.lesson === L; })[0], r = ruleOf(cls), e = extras()[cls + "|" + nameKey(name)];
  const ex = s ? rowsOf("Excused", EXC_HEAD).some(function (x) { return cleanCls(x[0]) === cls && nameKey(x[1]) === nameKey(name) && String(x[2]).toUpperCase() === L; }) : false;
  return { set: !!s, due: s ? s.due : 0, level: e && e.level !== null && e.level !== undefined ? e.level : r.level, thr: r.thr, excused: ex, pm: settings().pmark };
}
// one question across a class: each student's saved answer, working and own mark, for the teacher's pass/fail
function qView(p) {
  const w = who(p), cls = cleanCls(p.cls), lesson = clean(p.lesson, 10), LU = lesson.toUpperCase(), key = String(p.q || "").replace(/[^\w~-]/g, "").slice(0, 40); if (!maySee(w, cls)) return { ok: false, error: "key" };
  const names = classLists()[cls] || [], ex = extras(), mk = markMap((function () { const o = {}; o[cls] = 1; return o; })()), cache = scache();
  const exc = {}; rowsOf("Excused", EXC_HEAD).forEach(function (r) { if (cleanCls(r[0]) === cls && String(r[2]).toUpperCase() === LU) exc[nameKey(r[1])] = 1; });
  const rows = names.map(function (n) { let sv = null; const hit = cache.get("sv:" + lesson + ":" + cls + "|" + nameKey(n));
    if (hit) { try { sv = JSON.parse(hit); } catch (e) { sv = null; } }
    else { try { const f = knownFile(("svf:" + lesson + ":" + cls + "|" + nameKey(n)).slice(0, 240), function () { const it = saveDir(lesson, cls).getFilesByName(n + ".json"); return it.hasNext() ? it.next() : null; }); sv = f ? JSON.parse(f.getBlob().getDataAsString() || "null") : null; } catch (e) { sv = null; } }
    let st = {}; try { st = sv && sv.st ? JSON.parse(sv.st) : {}; } catch (e) { st = {}; }
    const np = st.np || {}, fb = st.npFb || {}, e = ex[cls + "|" + nameKey(n)], m = mk[cls + "|" + nameKey(n) + "|" + LU] || {};
    return { name: n, level: e && e.level !== undefined ? e.level : null, excused: !!exc[nameKey(n)], at: sv ? sv.at || 0 : 0, q: st[key] || null, cur: st[key] && st[key].ver ? st[key + "~" + st[key].ver] || null : null, twin: st[key + "~t"] || null, np: np[key] || null, npt: np[key + "~t"] || null, fb: fb[key] || null, fbt: fb[key + "~t"] || null, set: st.npSet || null, mark: m[key] === 1 || m[key] === 0 ? m[key] : null }; });
  return { ok: true, rule: ruleOf(cls), rows: rows, canEdit: mayEdit(w, cls) };
}
// ---------- student categories and auto-set ----------
// What each category must do: 0 no category, 1 Bronze, 2 Silver, 3 Gold. Each rule: [question keys, 0 = all of them, 1 = at least one]. The same rules are in the lesson, the home page and Outstanding work.
const CAT_RULES = (function () { const base = [[/^dn\d+$/, 0], [/^kwmatch$/, 0], [/^cc\d+$/, 0], [/^exA\d+$/, 0]], G = /^a\d+-green-/, Y = /^a\d+-yellow-/, R = /^a(\d+)-red-/, B = /^tp-bronze-/, S = /^tp-silver-/, Au = /^tp-gold-/;
  return [base, base.concat([[G, 0], [B, 0]]), base.concat([[G, 0], [Y, 0], [R, 1], [B, 0], [S, 0], [Au, 1]]), base.concat([[Y, 0], [R, 0], [S, 0], [Au, 0]])]; })();
function catReq(req, lv) { const out = []; (CAT_RULES[lv] || CAT_RULES[0]).forEach(function (rule) { const g = req.filter(function (x) { return rule[0].test(x[0]); }); if (!g.length) return;
  if (!rule[1]) { Array.prototype.push.apply(out, g); return; } const by = {}; g.forEach(function (x) { const m = rule[0].exec(x[0]), k = (m && m[1]) || ""; (by[k] = by[k] || []).push(x); }); // "at least one": per L.O. for activities, per lesson for practice
  Object.keys(by).forEach(function (k) { const d = by[k].filter(function (x) { return x[1]; }); Array.prototype.push.apply(out, d.length ? d : by[k].slice(0, 1)); }); }); return out; }
function qNameOf(k) { let m = k.match(/^a(\d+)-(\w+)-(\d+)/); if (m) return "L.O." + (+m[1] + 1) + " " + m[2] + " Q" + (+m[3] + 1); m = k.match(/^tp-(\w+)-(\d+)/); if (m) return "Practice " + m[1] + " Q" + (+m[2] + 1);
  m = k.match(/^exA(\d+)/); if (m) return "Exit ticket Q" + (+m[1] + 1); m = k.match(/^dn(\d+)/); if (m) return "Do Now Q" + (+m[1] + 1); m = k.match(/^cc(\d+)/); if (m) return "Concept check L.O." + (+m[1] + 1); return k === "kwmatch" ? "Key words" : k; }
// Auto-set: for each class with it on, each counted lesson (set, or taught) at least N days old, each student who hasn't done what their category needs
// gets a redo request for exactly what's missing (the whole lesson if they haven't started). Once per student per lesson; never over an open request.
function autoAsk(only, days) {
  const cl = classLists(), now = Date.now(), classes = {}; Object.keys(cl).forEach(function (c) { if (only ? c === only : ruleOf(c).ask > 0) classes[c] = cl[c]; });
  if (!Object.keys(classes).length) return { ok: true, n: 0, who: [] };
  const real = setRows().filter(function (r) { return classes[r.cls]; }), have = {}; real.forEach(function (x) { have[x.cls + "|" + x.lesson] = 1; });
  let auto = []; try { auto = taughtSets(classes, have); } catch (e) { auto = []; }
  const sets = real.concat(auto).filter(function (x) { const n = days === null || days === undefined || isNaN(days) ? ruleOf(x.cls).ask : Math.max(0, days); return now - x.at >= n * 864e5; });
  if (!sets.length) return { ok: true, n: 0, who: [] };
  const want = {}; sets.forEach(function (x) { want[x.cls + "|" + x.lesson] = 1; });
  const latest = {}; bookIndex().forEach(function (r) { const L = String(r[5]).toUpperCase(); if (!want[r[3] + "|" + L]) return; const k = r[3] + "|" + nameKey(r[4]) + "|" + L; if (!latest[k] || r[0] > latest[k][0]) latest[k] = r; });
  let prog = {}; try { prog = rowStats(Object.keys(latest).map(function (k) { return latest[k]; })); } catch (e) { prog = {}; }
  const exc = {}; rowsOf("Excused", EXC_HEAD).forEach(function (r) { exc[cleanCls(r[0]) + "|" + nameKey(r[1]) + "|" + String(r[2]).toUpperCase()] = 1; });
  const marks = markMap(classes), ex = extras(), asked = {}; redoRows().forEach(function (r) { const k = r.cls + "|" + nameKey(r.name) + "|" + String(r.lesson).toUpperCase(); if (r.status === "open") { asked[k] = 1; asked[k + "|wrong"] = 1; } if (r.by === "auto") asked[k] = 1; if (r.by === "auto:wrong") asked[k + "|wrong"] = 1; }); // one "finish it" and one "have another go" each, per lesson
  const titles = {}; lessonLinks().forEach(function (l) { titles[String(l.id).toUpperCase()] = l.title || ""; });
  const rows = [], who_ = [];
  sets.forEach(function (x) { (classes[x.cls] || []).forEach(function (n) { const k = x.cls + "|" + nameKey(n) + "|" + x.lesson; if (exc[k] || (asked[k] && asked[k + "|wrong"])) return;
    const e = ex[x.cls + "|" + nameKey(n)], lv = e && e.level !== null && e.level !== undefined ? e.level : ruleOf(x.cls).level, r = latest[k], mk = marks[k] || {};
    let st = null; try { st = r && prog[r[7]] ? JSON.parse(prog[r[7]]) : null; } catch (er) { st = null; }
    const all0 = st ? (st.req && st.req.length ? st.req : reqFromQs(st)) : [], req = catReq(all0.map(function (q) { const t = mk[q[0]]; return t === 1 || t === 0 ? [q[0], 1, t, "t"] : q; }), lv);
    const started = all0.some(function (q) { return q[1]; }), miss = req.filter(function (q) { return !q[1]; }).map(function (q) { return q[0]; });
    if (started && !miss.length) { // done what their category needs: Mostly wrong (marked answers under the class's pass mark) gets the wrong ones again
      if (asked[k + "|wrong"]) return; const wrong = req.filter(function (q) { return q[1] && q[2] === 0; }).map(function (q) { return q[0]; }), right = req.filter(function (q) { return q[1] && q[2] === 1; }).length;
      if (!wrong.length || Math.round((100 * right) / (right + wrong.length)) >= ruleOf(x.cls).thr) return;
      const lw = {}; wrong.forEach(function (q) { lw["q:" + q] = qNameOf(q); });
      rows.push([newId(), new Date(), x.cls, n, x.lesson, titles[x.lesson] || x.title || "", wrong.slice(0, 120).map(function (q) { return "q:" + q; }).join(","), "Please have another go at these. They weren't right yet.", "open", "", "auto:wrong", JSON.stringify(lw)]);
      who_.push({ cls: x.cls, name: n, lesson: x.lesson, parts: wrong.length, wrong: 1 }); asked[k + "|wrong"] = 1; return; }
    if (asked[k]) return;
    const parts = started ? miss.slice(0, 120).map(function (q) { return "q:" + q; }) : ["all"], labels = {}; if (started) miss.forEach(function (q) { labels["q:" + q] = qNameOf(q); });
    const note = started ? "Please finish these. They're what you still need to do in this lesson." : "Please do this lesson. It's set for your class and it isn't started yet.";
    rows.push([newId(), new Date(), x.cls, n, x.lesson, titles[x.lesson] || x.title || "", parts.join(","), note, "open", "", "auto", JSON.stringify(labels)]); who_.push({ cls: x.cls, name: n, lesson: x.lesson, parts: parts.length }); asked[k] = 1; }); });
  if (rows.length) { const sh = sheetOf("Redo", REDO_HEAD); sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows); }
  return { ok: true, n: rows.length, who: who_ };
}
// once a day, from 7am (London): run by the 10-minute check the script already has, so there's nothing extra to switch on
function autoAskDaily() {
  const pr = PropertiesService.getScriptProperties(), now = new Date(), day = Utilities.formatDate(now, "Europe/London", "yyyy-MM-dd"), hr = +Utilities.formatDate(now, "Europe/London", "H");
  if (hr < 7 || pr.getProperty(pk("AUTOASK_DAY")) === day) return; pr.setProperty(pk("AUTOASK_DAY"), day);
  try { const r = autoAsk(null, null); pr.setProperty(pk("AUTOASK_LAST"), JSON.stringify({ at: Date.now(), n: r.n })); } catch (e) { pr.setProperty(pk("AUTOASK_LAST"), JSON.stringify({ at: Date.now(), error: String(e.message || e).slice(0, 200) })); }
}
// ---------- redo: the teacher asks a student to do a lesson again, or some parts of it ----------
// Parts: "all", or the lesson's sections: donow, p1, p2 (and so on), practice, exit. When the student next opens the lesson those parts
// start again (what they handed in before stays in their book); the next hand-in of that lesson marks the redo done.
const REDO_PARTS = /^(all|donow|p\d{1,2}|practice|exit|ext|q:[\w~-]{1,40})$/; // q:<question key> is one question
function redoRows() { return rowsOf("Redo", REDO_HEAD).map(function (r) { return { id: String(r[0]), at: new Date(r[1]).getTime(), cls: cleanCls(r[2]), name: cleanName(r[3]), lesson: String(r[4]), title: String(r[5] || ""), parts: String(r[6] || "all").split(",").filter(String), note: String(r[7] || ""), status: String(r[8] || "open"), done: r[9] ? new Date(r[9]).getTime() : 0, by: String(r[10] || ""), labels: (function () { try { return JSON.parse(r[11] || "{}") || {}; } catch (e) { return {}; } })() }; }); }
// ---------- misconception tags: the teacher tags a wrong answer with the mistake behind it; those students get the explanation and a question to fix it ----------
const TAG_HEAD = ["When", "Lesson", "Question", "Answer", "Misconception", "Why", "Class", "Student", "By", "Id", "Status", "Done"];
function tagRows() { return rowsOf("Tags", TAG_HEAD).map(function (r) { return { at: new Date(r[0]).getTime(), lesson: String(r[1]).toUpperCase(), k: String(r[2] || ""), ans: String(r[3] || ""), tag: String(r[4] || ""), why: String(r[5] || ""), cls: cleanCls(r[6]), name: cleanName(r[7]), by: String(r[8] || ""), id: String(r[9] || ""), st: String(r[10] || "open"), done: r[11] ? new Date(r[11]).getTime() : 0 }; }); }
function tagSave(d) {
  const w = who(d); if (!w) return { ok: false, error: "key" };
  const lesson = clean(d.lesson, 10).toUpperCase(), k = String(d.q || "").replace(/[^\w\-~.]/g, "").slice(0, 40), tag = String(d.tag || "").trim().slice(0, 120), why = String(d.why || "").trim().slice(0, 600), ans = String(d.ans || "").slice(0, 120);
  if (!lesson || !k || !tag) return { ok: false, error: "empty" };
  const ps = (Array.isArray(d.pupils) ? d.pupils : []).slice(0, 60).map(function (x) { return { cls: cleanCls(x && x.cls), name: cleanName(x && x.name) }; }).filter(function (x) { return x.name && mayEdit(w, x.cls); });
  if (!ps.length) return { ok: false, error: "pupils" };
  const now = new Date(), rows = ps.map(function (x) { return [now, lesson, k, ans, tag, why, x.cls, x.name, w.user || "owner", newId(), "open", ""]; });
  const lock = LockService.getScriptLock(); if (!lock.tryLock(10000)) return { ok: false, error: "busy" };
  try { const sh = sheetOf("Tags", TAG_HEAD); sh.getRange(sh.getLastRow() + 1, 1, rows.length, TAG_HEAD.length).setValues(rows);
    const cache = scache(); ps.forEach(function (x) { tkEdit(cache, lesson, x.cls + "|" + x.name, function (t) { t.mt = now.getTime(); }); }); // their open lesson collects it at its next check-in
    if (d.redo) { const rs = sheetOf("Redo", REDO_HEAD); ps.forEach(function (x) { rs.appendRow([newId(), new Date(), x.cls, x.name, lesson, clean(d.title, 80), "q:" + k, ("Your teacher's feedback: " + tag).slice(0, 600), "open", "", w.user || "owner", JSON.stringify({ ["q:" + k]: String(d.label || "").slice(0, 80) })]); }); }
  } finally { lock.releaseLock(); }
  return { ok: true, n: ps.length };
}
function tagDone(d) {
  if (d.key || (d.code && !canRead(d))) return { ok: false, error: "code" };
  const cls = cleanCls(d.cls), name = cleanName(d.name), id = String(d.id || "");
  const lock = LockService.getScriptLock(); if (!lock.tryLock(10000)) return { ok: false, error: "busy" };
  try { const sh = sheetOf("Tags", TAG_HEAD), v = sh.getDataRange().getValues();
    const src = String(d.src || "").split("|"), L = String(src[0] || "").toUpperCase(), q = String(src[1] || ""); // d.src: "LESSON|question", from a Do Now question right first time: every open tag on it
    for (let i = v.length - 1; i >= 1; i--) { if (cleanCls(v[i][6]) !== cls || nameKey(v[i][7]) !== nameKey(name)) continue;
      if (id && String(v[i][9]) === id) { sh.getRange(i + 1, 11, 1, 2).setValues([["done", new Date()]]); break; }
      if (!id && q && String(v[i][1]).toUpperCase() === L && String(v[i][2]).split("~")[0] === q && String(v[i][10] || "open") !== "done") sh.getRange(i + 1, 11, 1, 2).setValues([["done", new Date()]]); }
  } finally { lock.releaseLock(); }
  return { ok: true };
}
function redoSet(d) {
  const w = who(d), cls = cleanCls(d.cls), name = cleanName(d.name), lesson = clean(d.lesson, 10);
  if (!mayEdit(w, cls)) return { ok: false, error: "key" }; if (!lesson || !name) return { ok: false, error: "lesson" };
  let parts = (Array.isArray(d.parts) ? d.parts : []).map(String).filter(function (x) { return REDO_PARTS.test(x); }); if (!parts.length || parts.indexOf("all") >= 0) parts = ["all"];
  const sh = sheetOf("Redo", REDO_HEAD), v = sh.getDataRange().getValues(); // a new request replaces one still open for the same lesson
  for (let i = v.length - 1; i >= 1; i--) if (cleanCls(v[i][2]) === cls && nameKey(v[i][3]) === nameKey(name) && String(v[i][4]) === lesson && String(v[i][8] || "open") === "open") sh.getRange(i + 1, 9).setValue("replaced");
  const labels = {}; if (d.labels && typeof d.labels === "object") parts.forEach(function (x) { if (/^q:/.test(x) && d.labels[x]) labels[x] = String(d.labels[x]).slice(0, 80); });
  if (d.push !== undefined) labels._push = d.push ? "1" : "0"; // Relearn: finish with a harder question (the class's setting)
  sh.appendRow([newId(), new Date(), cls, name, lesson, clean(d.title, 80), parts.slice(0, 120).join(","), String(d.note || "").slice(0, 600), "open", "", w.user || "owner", JSON.stringify(labels)]);
  return { ok: true, redo: redoRows().filter(mineOf(cls, name)) };
}
// ---------- the teacher's actions on one question of a hand-in ----------
// fb: feedback on the working (typed words and green ink over their notepad page, in notepad units: 800 wide), kept with that hand-in for good
// fix: sent to the student's Fix my mistakes, to answer again on their home page (fixans: their answer; fixmark: the teacher's mark of it)
// redo: the question opens again in the lesson (a redo request for that one question), their old working kept on the notepad
// ok: fine as it is (it leaves the to-mark list)
const QF_HEAD = ["Time", "Class", "Name", "Lesson", "Chapter", "Key", "Kind", "Text", "Ink", "By", "Id", "Status", "Question", "Answer"];
function qfRows() { return rowsOf("Question feedback", QF_HEAD).map(function (r) { return { at: new Date(r[0]).getTime(), cls: cleanCls(r[1]), name: cleanName(r[2]), lesson: String(r[3]).toUpperCase(), ch: String(r[4] || ""), k: String(r[5] || ""), kind: String(r[6] || ""), text: String(r[7] || ""), ink: String(r[8] || ""), by: String(r[9] || ""), id: String(r[10] || ""), status: String(r[11] || ""), q: String(r[12] || ""), a: String(r[13] || "") }; }); }
function qAct(d) {
  const w = who(d), cls = cleanCls(d.cls), name = cleanName(d.name), lesson = clean(d.lesson, 10).toUpperCase(), kind = String(d.kind || ""), k = String(d.k || "").replace(/[^\w~-]/g, "").slice(0, 60);
  if (!mayEdit(w, cls)) return { ok: false, error: "key" }; if (!name || !lesson || ["fb", "fix", "redo", "ok", "fixmark", "skipok", "skipno", "replyseen", "done", "stuckseen"].indexOf(kind) < 0) return { ok: false, error: "empty" };
  const id = newId(), sh = sheetOf("Question feedback", QF_HEAD);
  if (kind === "stuckseen") { const v = sh.getDataRange().getValues(); for (let i = 1; i < v.length; i++) if (String(v[i][10]) === String(d.of) && String(v[i][6]) === "relearn") sh.getRange(i + 1, 12).setValue("seen"); return { ok: true }; } // "still stuck after relearning": the teacher has seen it
  if (kind === "done") { // the teacher pressed Finished marking: these practice questions come off To mark (nothing changes for the student; the work stays in their book)
    const ks = (Array.isArray(d.keys) ? d.keys : []).map(function (x) { return String(x || "").replace(/[^\w~-]/g, "").slice(0, 60); }).filter(String).slice(0, 60); if (!ks.length) return { ok: false, error: "empty" };
    const now = new Date(), rows = ks.map(function (kk) { return [now, cls, name, lesson, String(d.ch || "").slice(0, 80), kk, "done", "", "", w.user || "owner", newId(), "", "", ""]; });
    while (rows[0].length < QF_HEAD.length) rows.forEach(function (r) { r.push(""); }); rows.forEach(function (r) { r.length = QF_HEAD.length; });
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, QF_HEAD.length).setValues(rows);
    return { ok: true, done: ks, qf: qfRows().filter(function (x) { return x.cls === cls && nameKey(x.name) === nameKey(name) && x.lesson === lesson; }) }; }
  if (kind === "fixmark") { // marking the student's answer to a Fix my mistakes question: right closes it, not yet sends it back to them
    const v = sh.getDataRange().getValues(); let wasRedo = false; for (let i = 1; i < v.length; i++) if (String(v[i][10]) === String(d.of) && (String(v[i][6]) === "fix" || String(v[i][6]) === "redo")) { sh.getRange(i + 1, 12).setValue(d.right ? "done" : "open"); if (String(v[i][6]) === "redo") wasRedo = true; }
    for (let i = 1; i < v.length; i++) if (String(v[i][10]) === String(d.ans) && (String(v[i][6]) === "fixans" || String(v[i][6]) === "redoans")) sh.getRange(i + 1, 12).setValue("marked");
    if (wasRedo && d.right && k) try { redoDropPart(cls, name, lesson, "q:" + k); } catch (e) { /* the mark is saved */ }
    if (k) mastSafe(function () { mastAdd(cls, name, [{ obj: mastObj(lesson, k.split("~")[0], d.o), src: "fix", right: d.right ? 1 : 0, out: 1, ref: "F:" + lesson + ":" + k.split("~")[0], detail: "Fix it, marked " + (d.right ? "right" : "not yet") }], w.user || "owner"); });
    if (k) mastSafe(function () { gapType(cls, name, lesson, k, !!d.right); });
  }
  if (kind === "replyseen") { const v = sh.getDataRange().getValues(); for (let i = 1; i < v.length; i++) if (String(v[i][10]) === String(d.of) && String(v[i][6]) === "reply") sh.getRange(i + 1, 12).setValue("seen"); }
  if (kind === "skipok" || kind === "skipno") { // the teacher's answer to a request to skip a Fix my mistakes question
    const v = sh.getDataRange().getValues(); for (let i = 1; i < v.length; i++) if (String(v[i][10]) === String(d.of) && String(v[i][6]) === "skip") sh.getRange(i + 1, 12).setValue(kind === "skipok" ? "allowed" : "refused");
  }
  sh.appendRow([new Date(), cls, name, lesson, String(d.ch || d.of || "").slice(0, 80), k, kind, String(d.text || "").slice(0, 3000), String(d.ink || "").slice(0, 45000), w.user || "owner", id, kind === "fix" ? "open" : kind === "fixmark" ? (d.right ? "right" : "wrong") : "", String(d.q || "").slice(0, 2000), String(d.a || "").slice(0, 1000)]);
  if (kind === "redo") { // one more question for an open redo of this lesson, or a new redo of just this question
    if (d.from) { const vv = sh.getDataRange().getValues(); for (let i = 1; i < vv.length; i++) { // a Fix wrong twice, sent to Relearn instead: the Fix closes, their last answer counts as marked
      if (String(vv[i][10]) === String(d.from) && String(vv[i][6]) === "fix") sh.getRange(i + 1, 12).setValue("relearn");
      if (d.ans && String(vv[i][10]) === String(d.ans) && String(vv[i][6]) === "fixans") sh.getRange(i + 1, 12).setValue("marked"); } }
    const open = redoRows().filter(function (r) { return r.cls === cls && nameKey(r.name) === nameKey(name) && String(r.lesson).toUpperCase() === lesson && r.status === "open"; })[0];
    const parts = (open && open.parts.indexOf("all") < 0 ? open.parts : []).concat(["q:" + k]).filter(function (x, i, a) { return a.indexOf(x) === i; });
    const labels = Object.assign({}, open && open.labels || {}); labels["q:" + k] = String(d.label || k).slice(0, 80);
    const r = redoSet({ key: d.key, user: d.user, push: ruleOf(cls).relearnPush, cls: cls, name: name, lesson: lesson, title: d.title || "", parts: open && open.parts.indexOf("all") >= 0 ? ["all"] : parts, labels: labels, note: open ? open.note : "Have another go at this question. Your working and my feedback are on your notepad." });
    if (!r.ok) return r;
  }
  return { ok: true, id: id, qf: qfRows().filter(function (x) { return x.cls === cls && nameKey(x.name) === nameKey(name) && x.lesson === lesson; }) };
}
function qReply(d) {
  if (!canRead(d)) return { ok: false, error: "code" };
  const cls = cleanCls(d.cls), name = cleanName(d.name), lesson = clean(d.lesson, 10).toUpperCase(), kind = String(d.kind || ""), of = String(d.of || ""), k = String(d.k || "").replace(/[^\w~-]/g, "").slice(0, 60);
  if (!name || !lesson || ["reply", "redoans"].indexOf(kind) < 0) return { ok: false, error: "empty" }; if (!String(d.text || "").trim() && !String(d.ink || "").trim()) return { ok: false, error: "empty" };
  const sh = sheetOf("Question feedback", QF_HEAD), id = newId(); let q = String(d.q || d.where || ""), a = "";
  if (kind === "redoans") { const src = qfRows().filter(function (x) { return x.id === of && x.kind === "redo" && x.cls === cls && nameKey(x.name) === nameKey(name); })[0]; if (!src) return { ok: false, error: "id" };
    q = src.q || q; a = src.a || ""; const v = sh.getDataRange().getValues(); for (let i = 1; i < v.length; i++) if (String(v[i][10]) === of) sh.getRange(i + 1, 12).setValue("answered"); }
  sh.appendRow([new Date(), cls, name, lesson, of, k, kind, String(d.text || "").slice(0, 3000), String(d.ink || "").slice(0, 45000), name, id, kind === "redoans" ? "waiting" : "new", q.slice(0, 2000), a.slice(0, 1000)]);
  return { ok: true, id: id };
}
// ---------- Relearn: the student went through the method, the common mistakes and new questions in the lesson's Relearn box ----------
// done: 3 right in a row (and the harder one, if the class has it on): the question leaves their redo, To redo and Do next.
// retry: done, but not on the first attempt (it was stuck before): on the To mark list so you know. Any earlier attempt's item is marked seen.
// guessed: done, but with 3+ wrong picks or clicks too fast to read: cleared like done, and on the To mark list so you see it.
// stuck: wrong 3 times in the box: it goes on the teacher's To mark list as "Still stuck after relearning".
function relearnSave(d) {
  if (!canRead(d)) return { ok: false, error: "code" };
  const cls = cleanCls(d.cls), name = cleanName(d.name), lesson = clean(d.lesson, 10).toUpperCase(), k = String(d.k || "").replace(/[^\w~-]/g, "").slice(0, 60), st = ["stuck", "guessed", "retry"].indexOf(d.status) >= 0 ? d.status : "done";
  if (!name || !lesson || !k) return { ok: false, error: "empty" };
  const sh = sheetOf("Question feedback", QF_HEAD), id = newId();
  { const v = sh.getDataRange().getValues(); for (let i = 1; i < v.length; i++) if (String(v[i][6]) === "relearn" && cleanCls(v[i][1]) === cls && nameKey(v[i][2]) === nameKey(name) && String(v[i][3]).toUpperCase() === lesson && String(v[i][5]).split("~")[0] === k.split("~")[0] && ["stuck", "guessed", "retry"].indexOf(String(v[i][11])) >= 0) sh.getRange(i + 1, 12).setValue("seen"); } // an earlier attempt: this one tells the story now
  const row = [new Date(), cls, name, lesson, "", k, "relearn", String(d.text || "").slice(0, 3000), "", name, id, st, String(d.q || "").slice(0, 2000), String(d.a || "").slice(0, 500)];
  row.length = QF_HEAD.length; sh.appendRow(row);
  if (st !== "retry") mastSafe(function () { mastAdd(cls, name, [{ obj: mastObj(lesson, k.split("~")[0], d.o), src: "relearn", right: st === "done" ? 1 : 0, out: 1, ref: "L:" + lesson + ":" + k.split("~")[0], detail: "Relearn: " + (st === "done" ? "done (3 right in a row)" : st === "stuck" ? "still stuck" : "guessed") }], name); });
  if (st === "done" || st === "stuck") mastSafe(function () { gapType(cls, name, lesson, k, st === "done"); });
  if (st !== "stuck") { const v = sh.getDataRange().getValues(); for (let i = 1; i < v.length; i++) if (String(v[i][6]) === "redo" && cleanCls(v[i][1]) === cls && nameKey(v[i][2]) === nameKey(name) && String(v[i][3]).toUpperCase() === lesson && String(v[i][5]).split("~")[0] === k.split("~")[0] && String(v[i][11] || "open") !== "done") sh.getRange(i + 1, 12).setValue("done");
    try { redoDropPart(cls, name, lesson, "q:" + k.split("~")[0]); } catch (e) { /* saved */ }
    // every wrong question in a section (the exit ticket, say) now relearned: that section is done too
    (Array.isArray(d.drop) ? d.drop : []).slice(0, 8).forEach(function (p) { p = String(p); if (/^(donow|p\d{1,2}|practice|exit|ext)$/.test(p)) try { redoDropPart(cls, name, lesson, p); } catch (e) { /* saved */ } }); }
  return { ok: true, id: id };
}
function redoDropPart(cls, name, lesson, part) { // a question redone on the Feedback page and marked right: it's no longer part of the lesson redo
  const sh = sheetOf("Redo", REDO_HEAD), v = sh.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (cleanCls(v[i][2]) === cls && nameKey(v[i][3]) === nameKey(name) && String(v[i][4]).toUpperCase() === lesson && String(v[i][8] || "open") === "open") {
    const parts = String(v[i][6] || "").split(",").filter(String); if (parts.indexOf(part) < 0) continue; const left = parts.filter(function (x) { return x !== part; });
    if (left.length) sh.getRange(i + 1, 7).setValue(left.join(",")); else sh.getRange(i + 1, 9, 1, 2).setValues([["done", new Date()]]); }
}
function skipAsk(d) {
  if (!canRead(d)) return { ok: false, error: "code" };
  const cls = cleanCls(d.cls), name = cleanName(d.name), lesson = clean(d.lesson, 10).toUpperCase(), ch = String(d.id || "").replace(/[^\w~-]/g, "").slice(0, 80); if (!name || !lesson || !ch) return { ok: false, error: "empty" };
  const had = qfRows().filter(function (x) { return x.kind === "skip" && x.ch === ch && x.cls === cls && nameKey(x.name) === nameKey(name) && x.status === "asked"; })[0]; if (had) return { ok: true, id: had.id, already: true };
  const id = newId(); sheetOf("Question feedback", QF_HEAD).appendRow([new Date(), cls, name, lesson, ch, "", "skip", String(d.gave || "").slice(0, 300), "", name, id, "asked", String(d.q || "").slice(0, 2000), String(d.a || "").slice(0, 1000)]);
  return { ok: true, id: id };
}
function fixAnswer(d) {
  if (!canRead(d)) return { ok: false, error: "code" };
  const cls = cleanCls(d.cls), name = cleanName(d.name), of = String(d.of || ""), fix = qfRows().filter(function (x) { return x.id === of && x.kind === "fix" && x.cls === cls && nameKey(x.name) === nameKey(name); })[0];
  if (!fix) return { ok: false, error: "id" };
  const sh = sheetOf("Question feedback", QF_HEAD), v = sh.getDataRange().getValues(); for (let i = 1; i < v.length; i++) if (String(v[i][10]) === of) sh.getRange(i + 1, 12).setValue("answered");
  const id = newId(); sh.appendRow([new Date(), cls, name, fix.lesson, of, fix.k, "fixans", String(d.text || "").slice(0, 3000), String(d.ink || "").slice(0, 45000), name, id, "waiting", fix.q, fix.a]);
  return { ok: true, id: id };
}
function redoMany(d) { // "ask them to finish this" for several students at once
  const list = (Array.isArray(d.items) ? d.items : []).slice(0, 60); let n = 0;
  list.forEach(function (x) { const r = redoSet({ key: d.key, user: d.user, cls: x.cls, name: x.name, lesson: x.lesson, title: x.title, parts: x.parts, labels: x.labels, note: x.note }); if (r.ok) n++; });
  return { ok: true, n: n };
}
function redoCancel(d) {
  const w = who(d), sh = sheetOf("Redo", REDO_HEAD), v = sh.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === String(d.id)) { if (!mayEdit(w, v[i][2])) return { ok: false, error: "key" }; sh.getRange(i + 1, 9).setValue("cancelled"); return { ok: true, redo: redoRows().filter(mineOf(v[i][2], v[i][3])) }; }
  return { ok: false, error: "id" };
}
function redoDoneOnHandin(cls, name, lesson) { // a hand-in after the request: done
  const sh = sheetOf("Redo", REDO_HEAD), v = sh.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (cleanCls(v[i][2]) === cls && nameKey(v[i][3]) === nameKey(name) && String(v[i][4]) === lesson && String(v[i][8] || "open") === "open") {
    // the sections are done by handing in again; a question to relearn stays until it's relearned
    const left = String(v[i][6] || "").split(",").filter(function (p) { return /^q:/.test(p); });
    if (left.length) sh.getRange(i + 1, 7).setValue(left.join(",")); else sh.getRange(i + 1, 9, 1, 2).setValues([["done", new Date()]]); }
}
const mineOf = function (cls, name) { return function (r) { return r.cls === cleanCls(cls) && nameKey(r.name) === nameKey(name); }; };

// ---------- the student's home page: lessons done, notes from the teacher, book questions ----------
function mine(p) {
  if (!canView(p)) return { ok: false, error: "code" };
  const cls = cleanCls(p.cls), name = cleanName(p.name), me = mineOf(cls, name), parent = !canRead(p) && parentOK(p);
  if (!parent && !p.key && (p.ev === "in" || p.ev === "back")) { try { visit(cls, name, p.ev === "in" ? "Signed in" : "Came back", "", ""); } catch (e) { /* the page still opens */ } }
  const replies = replyRows().filter(me), notes = noteRows().filter(function (n) { return n.cls === cls && (!n.name || nameKey(n.name) === nameKey(name)); })
    .map(function (n) { const r = replies.filter(function (x) { return x.id === n.id; })[0]; return { id: n.id, at: n.at, text: n.text, ask: n.ask, lesson: n.lesson, all: !n.name, reply: r ? r.text : "", replyAt: r ? r.at : 0, seen: r ? r.seen : 0 }; });
  if (!parent && !p.key) { const unseen = notes.filter(function (n) { return !n.seen; }); if (unseen.length) { const lock = LockService.getScriptLock(); if (lock.tryLock(5000)) { try { const sh = sheetOf("Note replies", REPLY_HEAD), v = sh.getDataRange().getValues();
    unseen.forEach(function (n) { let row = -1; for (let i = 1; i < v.length; i++) if (String(v[i][0]) === n.id && cleanCls(v[i][1]) === cls && nameKey(v[i][2]) === nameKey(name)) row = i;
      if (row > 0) sh.getRange(row + 1, 6).setValue(new Date()); else sh.appendRow([n.id, cls, name, "", "", new Date()]); }); } finally { lock.releaseLock(); } } } }
  const bq = bqRows().filter(me).map(function (b) { return { id: b.id, at: b.at, lesson: b.lesson, attempt: b.attempt, qid: b.qid, q: b.q, ans: b.ans, status: b.status, fb: b.fb, markedAt: b.markedAt, model: b.status === "waiting" ? "" : b.model }; });
  const idx = bookIndex(), done = {}; idx.forEach(function (r) { if (r[3] !== cls) return; const d = done[r[5]] || (done[r[5]] = { at: r[0], who: {} }); d.at = Math.min(d.at, r[0]); d.who[nameKey(r[4])] = 1; });
  const classLessons = {}; Object.keys(done).forEach(function (l) { const n = Object.keys(done[l].who).length; if (n >= 2) classLessons[l] = { at: done[l].at, n: n }; });
  let mp = {}; try { mp = sidPairs([sidOf(cls, name)]); } catch (e) { mp = {}; } // their lessons in earlier classes too (same Student ID)
  const own = idx.filter(function (r) { return (r[3] === cls && nameKey(r[4]) === nameKey(name)) || mp[r[3] + "|" + nameKey(r[4])]; });
  let stats = {}; try { stats = rowStats(own); } catch (e) { /* the page still works without progress */ }
  let tests = []; try { tests = utRows().filter(function (r) { return r.cls === cls && nameKey(r.name) === nameKey(name); }).map(function (r) { return { unit: r.unit, at: r.at, score: r.score, max: r.max, inTime: r.inTime, secs: r.secs, dg: r.dg }; }); } catch (e) { /* no tests yet */ }
  let redo = []; try { redo = redoRows().filter(me).filter(function (r) { return r.status === "open" || r.status === "done"; }); } catch (e) { /* none yet */ }
  let due = null; try { // the lessons set for their class, their deadlines and this student's level: the home page's "due" card and week ring
    const r = ruleOf(cls), e = extras()[cls + "|" + nameKey(name)], exc = {};
    rowsOf("Excused", EXC_HEAD).forEach(function (x) { if (cleanCls(x[0]) === cls && nameKey(x[1]) === nameKey(name)) exc[String(x[2]).toUpperCase()] = 1; });
    due = { level: e && e.level !== null && e.level !== undefined ? e.level : r.level, thr: r.thr, sets: setRows().filter(function (x) { return x.cls === cls && !exc[x.lesson]; }).map(function (x) { return { lesson: x.lesson, title: x.title, at: x.at, due: x.due }; }) };
  } catch (e) { due = null; }
  let qf = []; try { qf = qfRows().filter(me).filter(function (x) { return x.kind !== "ok" && x.kind !== "done"; }).map(function (x) { return Object.assign({}, x, { ink: x.ink ? "1" : "" }); }); } catch (e) { /* none yet */ } // ink stays out: the Feedback page reads it from the book when a card is opened
  let rest = false; try { const ex = extras()[cls + "|" + nameKey(name)]; rest = !!(ex && (ex.groups || []).some(function (g) { return String(g).toLowerCase() === "rest breaks"; })); } catch (e) { rest = false; } // allowed rest breaks in tests: leaving pauses the test
  let rev = []; try { rev = revRows().filter(me); } catch (e) { /* none yet */ }
  let mastery = []; try { mastery = mastRows(mastSid(cls, name), false); } catch (e) { mastery = []; } // their objectives: what Revise works on
  return { ok: true, mastery: mastery, parent: parent, rest: rest, rows: own, stats: stats, notes: notes, bq: bq, tests: tests, redo: redo, links: lessonLinks(), settings: settings(), classLessons: classLessons, due: due, qf: qf, rev: rev };
}
// each chapter's progress record (the Books sheet's last column), by file id. Kept in the cache (6 hours) so a whole class
// signing in doesn't read the sheet each time; on a miss the sheet's last three columns are read once and cached for everyone.
function rowStats(rows) {
  const cache = scache(), out = {}; if (!rows.length) return out;
  const got = getMany(cache, rows.map(function (r) { return "bst:" + r[7]; })); let miss = false;
  rows.forEach(function (r) { const v = got["bst:" + r[7]]; if (v !== undefined && v !== null) { if (v) out[r[7]] = v; } else miss = true; });
  if (!miss) return out;
  const sh = records().getSheetByName("Books"), n = sh.getLastRow(); if (n < 2) return out;
  const v = sh.getRange(2, 8, n - 1, 3).getValues(), want = {}, put = {}; rows.forEach(function (r) { want[r[7]] = 1; });
  v.forEach(function (x) { const id = String(x[0] || ""); if (!id) return; const st = String(x[2] || ""); if (st.length < 90000) put["bst:" + id] = st; if (want[id] && st) out[id] = st; });
  const ks = Object.keys(put); for (let i = 0; i < ks.length; i += 50) { const part = {}; ks.slice(i, i + 50).forEach(function (k) { part[k] = put[k]; }); try { cache.putAll(part, 21600); } catch (e) { /* too big: read next time */ } }
  return out;
}
function bqDir(cls) { return folderPath(["JW Maths book questions", cleanCls(cls) || "Class"]); }
function bqSubmit(d) {
  if (!canRead(d) || d.key) return { ok: false, error: "code" };
  const cls = cleanCls(d.cls), name = cleanName(d.name), lesson = clean(d.lesson, 10); if (!lesson || !name) return { ok: false };
  const ink = String(d.ink || ""); if (ink.length < 20) return { ok: false, error: "ink" };
  const mine = bqRows().filter(mineOf(cls, name)).filter(function (b) { return b.lesson === lesson; });
  if (mine.some(function (b) { return b.status === "waiting" || b.status === "correct"; })) return { ok: false, error: "done" };
  const id = newId(), attempt = mine.length + 1, f = bqDir(cls).createFile(lesson + " " + name + " " + attempt + ".json", JSON.stringify({ ink: ink, fb: "" }), "application/json");
  const n = d.n === "" || d.n === null || d.n === undefined ? NaN : +d.n, a = parseFloat(String(d.ans || "").replace(/,/g, "").replace(/[^\d.\-]/g, ""));
  const auto = isFinite(n) && isFinite(a) ? (Math.abs(a - n) < 1e-9 ? "matches" : "doesn't match") : "check by hand";
  sheetOf("Book questions", BQ_HEAD).appendRow([id, new Date(), cls, name, lesson, attempt, clean(d.qid, 30), String(d.q || "").slice(0, 600), String(d.model || "").slice(0, 300), String(d.ans || "").slice(0, 80), auto, f.getId(), "waiting", "", ""]);
  return { ok: true, id: id, attempt: attempt };
}
function bqInk(p) {
  const b = bqRows().filter(function (x) { return x.id === String(p.id); })[0]; if (!b) return { ok: false, error: "id" };
  if (!maySee(who(p), b.cls) && !canView({ cls: b.cls, name: b.name, code: p.code, pcode: p.pcode })) return { ok: false, error: "code" };
  try { return { ok: true, data: JSON.parse(DriveApp.getFileById(b.file).getBlob().getDataAsString()) }; } catch (e) { return { ok: false, error: "file" }; }
}
function bqMark(d) {
  const w = who(d); if (!w || w.role === "leader") return { ok: false, error: "key" };
  const sh = sheetOf("Book questions", BQ_HEAD), v = sh.getDataRange().getValues(); let row = -1; for (let i = 1; i < v.length; i++) if (String(v[i][0]) === String(d.id)) row = i;
  if (row < 0) return { ok: false, error: "id" }; if (!mayEdit(w, v[row][2])) return { ok: false, error: "key" };
  sh.getRange(row + 1, 13, 1, 3).setValues([[d.ok ? "correct" : "try again", String(d.fb || "").slice(0, 1000), new Date()]]);
  if (d.fbInk) { try { const f = DriveApp.getFileById(String(v[row][11])), j = JSON.parse(f.getBlob().getDataAsString()); j.fb = String(d.fbInk).slice(0, 400000); f.setContent(JSON.stringify(j)); } catch (e) { /* the marks in words still count */ } }
  return { ok: true };
}
// ---------- notes from the teacher, outside lessons ----------
function noteSend(d) {
  const text = String(d.text || "").trim().slice(0, 2000), cls = cleanCls(d.cls); if (!text || !cls) return { ok: false, error: "empty" };
  if (!mayEdit(who(d), cls)) return { ok: false, error: "key" };
  const names = Array.isArray(d.names) && d.names.length ? d.names.map(cleanName).filter(String) : [""], sh = sheetOf("Notes", NOTE_HEAD);
  names.forEach(function (n) { sh.appendRow([newId(), new Date(), cls, n, text, d.ask ? "yes" : "no", clean(d.lesson, 10)]); });
  return { ok: true };
}
function noteDelete(d) {
  const w = who(d); if (!w || w.role === "leader") return { ok: false, error: "key" };
  const sh = sheetOf("Notes", NOTE_HEAD), v = sh.getDataRange().getValues(); for (let i = v.length - 1; i >= 1; i--) if (String(v[i][0]) === String(d.id) && mayEdit(w, v[i][2])) sh.deleteRow(i + 1);
  return { ok: true };
}
// ---------- My mistakes: each student marks the questions they've revised ("got it" or "not yet") ----------
const REV_HEAD = ["When", "Class", "Student", "Unit", "Lesson", "Question", "Status"];
function revRows() { return rowsOf("Revision", REV_HEAD).map(function (r) { return { at: new Date(r[0]).getTime(), cls: cleanCls(r[1]), name: cleanName(r[2]), unit: String(r[3] || ""), lesson: String(r[4] || ""), k: String(r[5] || ""), st: String(r[6] || "") }; }); }
function revSave(d) {
  if (!canRead(d) || d.key) return { ok: false, error: "code" };
  const cls = cleanCls(d.cls), name = cleanName(d.name), lesson = clean(d.lesson, 12), k = String(d.k || "").replace(/[^\w\-~.]/g, "").slice(0, 40), st = d.st === "got" ? "got" : "not"; if (!lesson || !k) return { ok: false, error: "empty" };
  const lock = LockService.getScriptLock(); if (!lock.tryLock(10000)) return { ok: false, error: "busy" };
  try { const sh = sheetOf("Revision", REV_HEAD), v = sh.getDataRange().getValues(); let row = -1;
    for (let i = 1; i < v.length; i++) if (cleanCls(v[i][1]) === cls && nameKey(v[i][2]) === nameKey(name) && String(v[i][4]) === lesson && String(v[i][5]) === k) row = i;
    const vals = [new Date(), cls, name, clean(d.unit, 8), lesson, k, st]; if (row > 0) sh.getRange(row + 1, 1, 1, 7).setValues([vals]); else sh.appendRow(vals);
    mastSafe(function () { mastAdd(cls, name, [{ obj: mastObj(lesson, k, d.o), src: "revise", right: st === "got" ? 1 : 0, out: 1, ref: "R:" + lesson.toUpperCase() + ":" + k, detail: st === "got" ? "Revise: got it" : "Revise: not yet" }], name); });
  } finally { lock.releaseLock(); }
  return { ok: true };
}
function noteReply(d) {
  if (!canRead(d) || d.key) return { ok: false, error: "code" };
  const cls = cleanCls(d.cls), name = cleanName(d.name), text = String(d.text || "").trim().slice(0, 2000); if (!text) return { ok: false, error: "empty" };
  if (!noteRows().some(function (n) { return n.id === String(d.id) && n.cls === cls && (!n.name || nameKey(n.name) === nameKey(name)); })) return { ok: false, error: "id" };
  const sh = sheetOf("Note replies", REPLY_HEAD), v = sh.getDataRange().getValues(); let row = -1;
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === String(d.id) && cleanCls(v[i][1]) === cls && nameKey(v[i][2]) === nameKey(name)) row = i;
  if (row > 0) sh.getRange(row + 1, 4, 1, 2).setValues([[text, new Date()]]); else sh.appendRow([String(d.id), cls, name, text, new Date(), new Date()]);
  return { ok: true };
}
// ---------- the teacher's (and admins') lists ----------
function staffData(p) {
  const w = who(p); if (!w) return { ok: false, error: "key" };
  const see = function (x) { return maySee(w, x.cls); }, cl = classLists(), classes = {}; Object.keys(cl).forEach(function (c) { if (maySee(w, c)) classes[c] = cl[c]; });
  const ex = extras(), out_ = { ok: true, role: w.role, name: w.name, user: w.user, mustChange: !!w.mc, classes: classes, settings: settings(), links: lessonLinks(),
    school: schoolName(), sc: SCH, company: !!w.company, support: !!w.support, admin: !!w.admin, perms: PERM_KEYS.filter(function (k) { return can(w, k); }), live: SCH !== S1 && w.role === "owner" ? liveSecret() : undefined, // which school, and what this person may do
    bq: bqRows().filter(see), notes: noteRows().filter(see), replies: replyRows().filter(see), groups: {} };
  try { out_.qf = qfRows().filter(see).map(function (x) { return (x.kind === "fixans" || x.kind === "redoans") && x.status === "waiting" || x.kind === "reply" && x.status === "new" ? x : Object.assign({}, x, { ink: "" }); }); } catch (e) { out_.qf = []; }
  try { out_.stuck = stuckRows().filter(function (x) { return see(x) && (x.status === "open" || Date.now() - x.seen < 14 * 864e5); }); } catch (e) { out_.stuck = []; }
  Object.keys(ex).forEach(function (k) { if (maySee(w, k.split("|")[0])) out_.groups[k] = ex[k].groups; });
  if (w.role !== "leader") { out_.pcodes = {}; Object.keys(ex).forEach(function (k) { if (ex[k].pcode && mayEdit(w, k.split("|")[0])) out_.pcodes[k] = ex[k].pcode; }); }
  if (w.role === "owner") { out_.mail = mailSettings(); out_.accounts = accountList(); out_.owners = classOwners(); out_.allClasses = Object.keys(cl).sort(); }
  return out_;
}
// ---------- the department view: every student's lessons with their results, book questions, notes and groups ----------
function analysisData(p) {
  const w = who(p); if (!w) return { ok: false, error: "key" };
  const v = records().getSheetByName("Books").getDataRange().getValues().slice(1).filter(function (x) { return x[7]; }), best = {};
  v.forEach(function (x) { const draft = String(x[8]).indexOf("In progress") === 0, k = cleanCls(x[3]) + "|" + nameKey(x[4]) + "|" + x[5], cur = best[k], at = new Date(x[0]).getTime();
    if (!cur || (cur.draft && !draft) || (cur.draft === draft && at > cur.at)) best[k] = { draft: draft, at: at, x: x }; });
  const chapters = Object.keys(best).filter(function (k) { return maySee(w, k.split("|")[0]); }).map(function (k) { const b = best[k], x = b.x; let st = null; try { st = x[9] ? JSON.parse(x[9]) : null; } catch (e) { st = null; }
    if (st) { (st.los || []).forEach(function (o) { delete o.look; }); (st.exit || []).forEach(function (o) { delete o.look; }); (st.dn || []).forEach(function (o) { delete o.look; }); if (st.fb) st.fb = st.fb.length; }
    return { cls: cleanCls(x[3]), name: cleanName(x[4]), unit: String(x[1]), unitTitle: String(x[2]), lesson: String(x[5]), title: String(x[6]), at: b.at, handed: !b.draft, summary: String(x[8]), stats: st }; });
  const ex = extras(), groups = {}, see = function (x) { return maySee(w, x.cls); }; Object.keys(ex).forEach(function (k) { if (maySee(w, k.split("|")[0])) groups[k] = ex[k].groups; });
  const cl = classLists(), classes = {}; Object.keys(cl).forEach(function (c) { if (maySee(w, c)) classes[c] = cl[c]; });
  return { ok: true, at: Date.now(), classes: classes, groups: groups, links: lessonLinks(), chapters: chapters, settings: settings(), holidays: holidays(),
    bq: bqRows().filter(see).map(function (b) { return { cls: b.cls, name: b.name, lesson: b.lesson, attempt: b.attempt, status: b.status, at: b.at, markedAt: b.markedAt, auto: b.auto }; }),
    rev: (function () { try { return revRows().filter(see); } catch (e) { return []; } })(),
    tags: (function () { try { return tagRows().filter(see).map(function (x) { return { at: x.at, lesson: x.lesson, k: x.k, ans: x.ans, tag: x.tag, why: x.why, cls: x.cls, name: x.name, st: x.st }; }); } catch (e) { return []; } })(),
    notes: noteRows().filter(see).map(function (n) { return { cls: n.cls, name: n.name, at: n.at, ask: n.ask }; }), replies: replyRows().filter(see).map(function (x) { return { cls: x.cls, name: x.name, at: x.at, answered: !!x.text }; }) };
}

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
  const want = lessons.filter(function (L, i) { return L && lessons.indexOf(L) === i; }), cache = scache(), keys = want.map(function (L) { return "rb:" + x.v + ":" + L; }), got = keys.length ? cache.getAll(keys) : {}; let miss = false;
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
  const latest = {}, starts = {}, at = {}, P = classPairs(cls); // the class's students' records in this class and their earlier classes (Student IDs)
  bookIndex().forEach(function (r) { const pid = P[r[3] + "|" + nameKey(r[4])]; if (!pid) return; const L = String(r[5]).toUpperCase(), n = pid, k = n + "|" + L; if (!latest[k] || r[0] > latest[k][0]) latest[k] = r; const s = starts[L] || (starts[L] = {}); if (!s[n] || r[0] < s[n]) s[n] = r[0]; });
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
  const P = classPairs(cls); try { tagRows().forEach(function (x) { if (!P[x.cls + "|" + nameKey(x.name)] || x.st === "done" || x.lesson === cur) return; const k = x.k.split("~")[0], src = x.lesson + "|" + k; if (!B[x.lesson] || !B[x.lesson].i[k]) return; add(src, { tags: ((c[src] || {}).tags || 0) + 1 }); if (!S.at[x.lesson]) S.at[x.lesson] = x.at; }); } catch (e) { /* no tags yet */ } // a tagged lesson with no records yet: dated by the tag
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
    const S = dnClassStats(cls), lessons = Object.keys(S.at); try { const P = classPairs(cls); tagRows().forEach(function (x) { if (P[x.cls + "|" + nameKey(x.name)]) lessons.push(x.lesson); }); } catch (e) { /* no tags */ }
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
  const cache = scache(), ck = "dnset:" + cls + "|" + cur; let s = JSON.parse(cache.get(ck) || "null");
  if (!s) { const lock = LockService.getScriptLock(); if (!lock.tryLock(25000)) return { ok: false, busy: true };
    try { s = JSON.parse(cache.get(ck) || "null"); if (!s) { const R = dnSetRows(cls), was = R.rows.filter(function (x) { return x.lesson === cur; })[0];
      s = was ? { mode: was.mode, made: was.made, qs: was.qs } : dnMake(cls, cur, "", R); cache.putAll({ [ck]: JSON.stringify(s), ["dnv:" + cls + "|" + cur]: String(s.made) }, 21600); } } finally { lock.releaseLock(); } }
  return Object.assign({ ok: true, cls: cls, def: ruleOf(cls).dnMode }, dnFull(s));
}
function dnMode(d) { // the teacher switches this lesson's Do Now for a class ("" = the class's usual)
  const w = who(d), cls = cleanCls(d.cls), cur = String(d.lesson || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 10); if (!mayEdit(w, cls)) return { ok: false, error: "key" }; if (!cur) return { ok: false, error: "empty" };
  const lock = LockService.getScriptLock(); if (!lock.tryLock(25000)) return { ok: false, error: "busy" };
  let s; try { s = dnMake(cls, cur, String(d.mode || "")); scache().putAll({ ["dnset:" + cls + "|" + cur]: JSON.stringify(s), ["dnv:" + cls + "|" + cur]: String(s.made) }, 21600); } finally { lock.releaseLock(); }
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

// ---------- one engine for every lesson ----------
// Each lesson's Google Sites embed is a small loader. It asks here for its lesson's current version and fetches the page,
// so a fix reaches every lesson without pasting anything again. The pages are kept in your Drive (manifest.json) and copied to Firebase Hosting.
function manifest() { // which version of each page is current: the newest manifest.json in your Drive folder "JW Maths lesson pages"
  const cache = scache(), hit = cache.get("manifest"); if (hit) return JSON.parse(hit);
  const m = driveManifest(); if (m) cache.put("manifest", JSON.stringify(m), 300);
  return m;
}
function pagesFolder() { return folder(DriveApp.getRootFolder(), "JW Maths lesson pages"); }
function driveManifest() {
  try { const it = pagesFolder().getFilesByName("manifest.json"); let best = null;
    while (it.hasNext()) { const f = it.next(); if (!best || f.getDateCreated() > best.getDateCreated()) best = f; } // the newest one wins
    return best ? JSON.parse(best.getBlob().getDataAsString("UTF-8")) : null; } catch (e) { return null; }
}
function sourceCheck() { // ?t=source: where the lesson pages come from, for checking a problem
  const d = driveManifest(), pr = PropertiesService.getScriptProperties();
  return { ok: !!d, version: SCRIPT_VERSION, drive: d ? { built: d.built, pages: Object.keys(d.files || {}) } : "none",
    hosting: { url: FB_PAGES, copied: pr.getProperty("HOSTED_AT") || "not yet", problem: pr.getProperty("HOSTED_ERR") || "" } };
}
function lessonSource(id) {
  const m = manifest(), x = m && m.files && m.files[id]; if (!x) return ContentService.createTextOutput("").setMimeType(ContentService.MimeType.TEXT);
  const cache = scache(), base = "src:" + id + ":" + x.v, n = +cache.get(base + ":n");
  if (n) { const keys = []; for (let i = 0; i < n; i++) keys.push(base + ":" + i); const got = cache.getAll(keys); if (keys.every(function (k) { return got[k] !== undefined && got[k] !== null; })) return ContentService.createTextOutput(keys.map(function (k) { return got[k]; }).join("")).setMimeType(ContentService.MimeType.TEXT); }
  let text = "";
  const dir = pagesFolder(), fn = id + " " + x.v + ".html", it = dir.getFilesByName(fn);
  if (it.hasNext()) text = it.next().getBlob().getDataAsString("UTF-8");
  else return ContentService.createTextOutput("").setMimeType(ContentService.MimeType.TEXT);
  try { const parts = {}, size = 40000; let k = 0; for (let i = 0; i < text.length; i += size) parts[base + ":" + k++] = text.slice(i, i + size); parts[base + ":n"] = String(k); cache.putAll(parts, 21600); } catch (e) { /* too big for the cache: Drive still has it */ }
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.TEXT);
}
// ---------- error reports: lessons and the home page send any problem here, so you see what failed, where and on which device ----------
const ERR_HEAD = ["Time", "Where", "Version", "Message", "Detail", "Who", "Device"];
function logError(d) {
  const cache = scache(), k = "errn:" + Math.floor(Date.now() / 60000), n = +(cache.get(k) || 0); if (n > 200) return { ok: true, skipped: 1 }; cache.put(k, String(n + 1), 120); // a storm of reports can't swamp the sheet
  const sh = sheetOf("Errors", ERR_HEAD);
  sh.appendRow([new Date(), clean(d.where, 40), clean(d.v, 20), String(d.msg || "").slice(0, 300), String(d.detail || "").slice(0, 1200), clean(d.who, 60), String(d.ua || "").slice(0, 200)]);
  if (sh.getLastRow() > 3000) sh.deleteRows(2, 500); // keep the most recent reports
  return { ok: true };
}
function errorRows() { const sh = records().getSheetByName("Errors"); if (!sh) return []; return sh.getDataRange().getValues().slice(1).slice(-1000).map(function (r) { return { at: new Date(r[0]).getTime(), where: String(r[1]), v: String(r[2]), msg: String(r[3]), detail: String(r[4]), who: String(r[5]), ua: String(r[6]) }; }); }
function clearErrors(d) { if (!isOwner(d)) return { ok: false, error: "key" }; const sh = records().getSheetByName("Errors"); if (sh && sh.getLastRow() > 1) sh.deleteRows(2, sh.getLastRow() - 1); return { ok: true }; }
// ---------- the load test: a pretend class (ZZLOAD) works at once, then everything it made is removed ----------
const LOAD_CLASS = "ZZLOAD";
function loadSetup(d) { // adds the pretend class, leaving every real class as it is
  if (!isOwner(d)) return { ok: false, error: "key" };
  loadClean(d); const used = {}; classRows().forEach(function (r) { used[r.code] = 1; });
  const n = Math.max(1, Math.min(40, +d.n || 30)), rows = []; for (let i = 1; i <= n; i++) rows.push([LOAD_CLASS, "Student" + ("0" + i).slice(-2) + ", Test", "zz-" + newCode(used), "zz-s" + i]);
  const sh = records().getSheetByName("Classes"); sh.getRange(sh.getLastRow() + 1, 1, rows.length, 4).setValues(rows); scache().remove("classrows");
  return { ok: true, students: rows.map(function (r) { return { cls: r[0], name: r[1], code: r[2] }; }) };
}
function loadClean(d) {
  if (!isOwner(d)) return { ok: false, error: "key" };
  let files = 0; const trashDir = function (parent, name) { const it = parent.getFoldersByName(name); while (it.hasNext()) { it.next().setTrashed(true); files++; } };
  ["JW Maths saves", FOLDER_NAME].forEach(function (top) { const it = folderPath([]).getFoldersByName(top); if (!it.hasNext()) return; const root = it.next(), ls = root.getFolders(); while (ls.hasNext()) trashDir(ls.next(), LOAD_CLASS); });
  const bk = folderPath([]).getFoldersByName("JW Maths books"); if (bk.hasNext()) { const units = bk.next().getFolders(); while (units.hasNext()) trashDir(units.next(), LOAD_CLASS); }
  const sh = records().getSheetByName("Books"); if (sh) { const v = sh.getDataRange().getValues(); for (let i = v.length - 1; i >= 1; i--) if (cleanCls(v[i][3]) === LOAD_CLASS) sh.deleteRow(i + 1); }
  const cl = records().getSheetByName("Classes"); if (cl) { const v = cl.getDataRange().getValues(); for (let i = v.length - 1; i >= 1; i--) if (cleanCls(v[i][0]) === LOAD_CLASS) cl.deleteRow(i + 1); }
  const lg = folderPath([]).getFoldersByName(FOLDER_NAME); if (lg.hasNext()) { const f = lg.next().getFilesByName("Hand-in log"); if (f.hasNext()) { const ls = SpreadsheetApp.open(f.next()).getSheets()[0], v = ls.getDataRange().getValues(); for (let i = v.length - 1; i >= 1; i--) if (cleanCls(v[i][2]) === LOAD_CLASS) ls.deleteRow(i + 1); } }
  scache().removeAll(["classrows", "bookindex"]);
  return { ok: true, folders: files };
}

// ---------- one sign-in for the whole SucceedEd site ----------
// Each Google Sites embed keeps its own storage, so the sign-in is kept by this small page instead: the home page and
// every lesson open it out of sight, and it tells them who is signed in on this device today (or that they signed out).
function authPage(p) {
  const op = ["read", "set", "out", "staff", "staffout"].indexOf(p.op) >= 0 ? p.op : "read", rid = String(p.rid || "").replace(/[^\w]/g, "").slice(0, 24), now = Date.now();
  let set = null, staff = null;
  if (op === "set" && p.code && canRead({ cls: p.cls, name: p.name, code: p.code })) set = { cls: cleanCls(p.cls), name: cleanName(p.name), code: String(p.code).trim().slice(0, 40), at: now, until: Math.min(Number(p.until) || 0, now + 86400000) };
  if (op === "staff") { const w = who({ user: p.user, key: p.key }); if (w) staff = { user: w.user, key: String(p.key), role: w.role, name: w.name, at: now, until: Math.min(Number(p.until) || 0, now + 86400000) }; } // staff stay signed in across the site too
  const J = function (x) { return JSON.stringify(x).replace(/</g, "\\u003c"); };
  const html = '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><script>(function () {' +
    'var K = "jw-signin", op = ' + J(op) + ', set = ' + J(set) + ', staff = ' + J(staff) + ', m = { jwSignin: 1, rid: ' + J(rid) + ', op: op, s: null, out: 0, staff: null, ok: true };' +
    'try { var v = JSON.parse(localStorage.getItem(K) || "{}") || {};' +
    ' if (op === "out") { v.s = null; v.out = Date.now(); } else if (op === "set") { if (set) v.s = set; else m.bad = 1; }' +
    ' else if (op === "staffout") v.staff = null; else if (op === "staff") { if (staff) v.staff = staff; else m.bad = 1; }' +
    ' if (v.s && !(v.s.until > Date.now())) v.s = null; if (v.staff && !(v.staff.until > Date.now())) v.staff = null;' +
    ' localStorage.setItem(K, JSON.stringify(v)); m.s = v.s || null; m.out = v.out || 0; m.staff = v.staff || null; } catch (e) { m.ok = false; }' +
    'var w = window; for (var i = 0; i < 10 && w !== w.parent; i++) { w = w.parent; try { w.postMessage(m, "*"); } catch (e) {} }' +
    '})();<\/script></body></html>';
  return HtmlService.createHtmlOutput(html).setTitle("SucceedEd sign-in").setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
// the lessons listed on the home page: [{ id, title, unit, url }], set by the teacher from the home page
function lessonLinks() { // saved in pieces (one script property holds about 9 KB): LESSON_LINKS, LESSON_LINKS_1, … ; LESSON_LINKS_N says how many
  try { const p = PropertiesService.getScriptProperties(), own = p.getProperty(pk("LESSON_LINKS")) !== null, K = function (x) { return own ? pk(x) : x; }; // a new school starts with the first school's list
    const n = +(p.getProperty(K("LESSON_LINKS_N")) || 1); let s = p.getProperty(K("LESSON_LINKS")) || "[]";
    for (let i = 1; i < n; i++) s += p.getProperty(K("LESSON_LINKS_" + i)) || ""; return JSON.parse(s); } catch (e) { return []; } }
function saveLinks(d) {
  if (!isOwner(d)) return { ok: false, error: "key" };
  const rows = (Array.isArray(d.links) ? d.links : []).slice(0, 400).map(function (r) {
    const url = String(r.url || "").trim().slice(0, 500), o = { id: clean(r.id, 12), bq: ["auto", "now", "off"].indexOf(r.bq) >= 0 ? r.bq : "auto", year: clean(r.year, 4), at: +r.at || Date.now() };
    const title = clean(r.title, 80), unit = clean(r.unit, 80), classes = String(r.classes || "").split(/[,;]+/).map(cleanCls).filter(String).slice(0, 30).join(", ");
    if (title) o.title = title; if (unit) o.unit = unit; if (/^https:\/\//.test(url)) o.url = url; if (classes) o.classes = classes; if (r.hide) o.hide = 1; // empty fields left out to keep it small
    return o;
  }).filter(function (r) { return r.id; });
  const json = JSON.stringify(rows), p = PropertiesService.getScriptProperties(), size = 8000, parts = [];
  for (let i = 0; i < json.length; i += size) parts.push(json.slice(i, i + size)); if (!parts.length) parts.push("[]");
  const oldN = +(p.getProperty(pk("LESSON_LINKS_N")) || 1), set = {}; set[pk("LESSON_LINKS")] = parts[0]; set[pk("LESSON_LINKS_N")] = String(parts.length);
  for (let i = 1; i < parts.length; i++) set[pk("LESSON_LINKS_" + i)] = parts[i];
  p.setProperties(set); for (let i = parts.length; i < oldN; i++) p.deleteProperty(pk("LESSON_LINKS_" + i));
  return { ok: true, links: rows, hides: true };
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function padKey(lesson, id, q) { return ("np:" + lesson + ":" + id + ":" + q).slice(0, 240); }
function fbKey(lesson, id, q) { return ("fb:" + lesson + ":" + id + ":" + q).slice(0, 240); }
// the teacher pressed Show the Verdict on a multiple-choice or hinge question: show the answer on students' pages (on: false hides it again)
function reveal(d) {
  if (d.key !== TEACHER_KEY) return { ok: false, error: "key" };
  const lesson = clean(d.lesson, 10), q = String(d.q || "").slice(0, 8), cls = clean(d.cls, 12).toUpperCase(), cache = scache(), lock = LockService.getScriptLock();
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
  const lesson = clean(d.lesson, 10), b = gbId(d.b), cache = scache(), lock = LockService.getScriptLock();
  if (!lesson || !b) return { ok: false };
  if (!lock.tryLock(5000)) return { ok: false, busy: true };
  try {
    const sk = gbSes(lesson, b), ids = (d.ids || []).slice(0, 80).map(nid);
    let ses = JSON.parse(cache.get(sk) || "null");
    const m = liveMap(cache, lesson, ids.concat(ses && d.op !== "start" ? ses.mem : [])), tk = {}; // what changes for each student is written once at the end
    const setInt = function (id, v) { tk[id] = v; m[id].int = v; };
    if (d.op === "start") { ses = { mode: d.mode === "collab" ? "collab" : "copy", mem: [], on: 1, at: Date.now(), bg: String(d.bg || "").slice(0, 40), title: clean(d.title, 60), nom: [], out: [], all: d.all ? 1 : 0 }; if (d.all) cache.put("gball:" + lesson, b, 21600); }
    if (!ses) return { ok: false, error: "no board" };
    if (d.op === "start" || d.op === "add") ids.forEach(function (id) { if (!m[id]) return; if (ses.mem.indexOf(id) < 0) ses.mem.push(id); setInt(id, b); });
    if (d.op === "remove") ids.forEach(function (id) { ses.mem = ses.mem.filter(function (x) { return x !== id; }); ses.nom = (ses.nom || []).filter(function (x) { return x !== id; }); ses.out = (ses.out || []).concat([id]); if (m[id] && m[id].int === b) setInt(id, 0); });
    if (d.op === "add") ses.out = (ses.out || []).filter(function (x) { return ids.indexOf(x) < 0; });
    if (d.op === "nom") ids.forEach(function (id) { ses.nom = (ses.nom || []).filter(function (x) { return x !== id; }); if (d.on && ses.mem.indexOf(id) >= 0) ses.nom.push(id); }); // "come to the board"
    if (d.op === "mode") ses.mode = d.mode === "collab" ? "collab" : "copy";
    if (d.op === "end") { ses.on = 0; ses.mem.forEach(function (id) { if (m[id] && m[id].int === b) setInt(id, 0); }); if (cache.get("gball:" + lesson) === b) cache.remove("gball:" + lesson); }
    if (d.op === "wipe") ids.forEach(function (id) { if (ses.mem.indexOf(id) >= 0) cache.put(gbKey(lesson, b, "s:" + id), "w" + Date.now() + "|[]", 21600); });
    cache.put(sk, JSON.stringify(ses), 21600); Object.keys(tk).forEach(function (id) { tkEdit(cache, lesson, id, function (t) { t.int = tk[id]; }); });
    return { ok: true, mode: ses.mode, mem: ses.mem, nom: ses.nom || [] };
  } finally { lock.releaseLock(); }
}
// writing a layer: the teacher (with the key) writes t, o or p:<id>; a student on the board writes their own s:<id>
function boardLayer(d) {
  const lesson = clean(d.lesson, 10), b = gbId(d.b), data = String(d.data || "");
  if (!lesson || !b) return { ok: false };
  if (data.length > 95000) return { ok: false, error: "big" };
  const cache = scache(), ses = JSON.parse(cache.get(gbSes(lesson, b)) || "null");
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
  const cache = scache(), lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try { if (cache.get(stKey(lesson, id))) tkEdit(cache, lesson, id, function (t) { const w = t.wt || {}; if (until) w[q] = until; else delete w[q]; t.wt = w; }); } finally { lock.releaseLock(); }
}

// a student's notepad (their written working), kept for 6 hours; the hand-in PDF is the permanent copy
function notepad(d) {
  const lesson = clean(d.lesson, 10), id = sid(d.cls, d.name), data = String(d.data || "");
  if (!lesson || data.length > 98000) return { ok: false };
  scache().put(padKey(lesson, id, String(d.q).slice(0, 60)), JSON.stringify({ label: clean(d.label, 80), data: data }), 21600);
  return { ok: true };
}
// the teacher's feedback on one notepad: a comment, a mark and red pen
function feedback(d) {
  if (d.key !== TEACHER_KEY) return { ok: false, error: "key" };
  const lesson = clean(d.lesson, 10), id = nid(d.id), q = String(d.q || "").slice(0, 60), fb = d.fb || {};
  const w = Array.isArray(fb.w) ? fb.w.slice(0, 150).map(function (it) { return { x: +it.x || 0, y: +it.y || 0, s: String(it.s || "").slice(0, 400), c: String(it.c || "#1E8E3E").slice(0, 9), z: Math.min(60, +it.z || 26), k: it.k ? 1 : 0 }; }) : [];
  const keep = { s: Array.isArray(fb.s) ? fb.s.slice(0, 300) : [], w: w, at: Date.now(), final: d.final ? 1 : 0 }; // the teacher's green marks, written on the student's page
  const json = JSON.stringify(keep); if (json.length > 98000) return { ok: false, error: "too big" };
  const cache = scache(); cache.put(fbKey(lesson, id, q), json, 21600);
  const lock = LockService.getScriptLock();
  if (lock.tryLock(5000)) { try { const st = JSON.parse(cache.get(stKey(lesson, id)) || "null"); if (st) tkEdit(cache, lesson, id, function (t) { t.fbi = t.fbi || {}; t.fbi[q] = keep.at; t.wt = t.wt || {}; if (d.final) delete t.wt[q]; else t.wt[q] = Date.now() + 25000;
      if (d.final && st.help && d.label && st.help.q === clean(d.label, 80)) t.ack = Date.now(); }); } finally { lock.releaseLock(); } }
  return { ok: true };
}

function clean(s, n) { return String(s || "").replace(/[^\w \-'.:·()=+−\/]/g, "").trim().slice(0, n || 40); }

// ---------- the live class ----------
// Each student has their own record ("st:", what their Chromebook last sent) and a small record of what the teacher has set for them ("tk:":
// help acknowledged, notepads being watched, feedback, which board they're on). "ro:" lists who has checked in to the lesson.
// A check-in writes only that student's own record, so check-ins never wait for each other. The script-wide lock is used only when
// someone new arrives, and by the teacher's actions (which are few).
function stKey(lesson, id) { return ("st:" + lesson + ":" + id).slice(0, 240); }
function tkKey(lesson, id) { return ("tk:" + lesson + ":" + id).slice(0, 240); }
function roKey(lesson) { return "ro:" + lesson; }
function roster(cache, lesson) { try { return JSON.parse(cache.get(roKey(lesson)) || "[]"); } catch (e) { return []; } }
function tkEdit(cache, lesson, id, fn) { const t = JSON.parse(cache.get(tkKey(lesson, id)) || "{}"); fn(t); cache.put(tkKey(lesson, id), JSON.stringify(t), 21600); } // call with the lock held
function getMany(cache, keys) { const o = {}; for (let i = 0; i < keys.length; i += 100) { const g = cache.getAll(keys.slice(i, i + 100)); Object.keys(g).forEach(function (k) { o[k] = g[k]; }); } return o; }
// the class as one list, the same shape the live screen has always had: { "CLASS|Name": record, with the teacher's settings in it }
function liveMap(cache, lesson, only) {
  const ids = only || roster(cache, lesson), m = {}, now = Date.now(); if (!ids.length) return m;
  const keys = []; ids.forEach(function (id) { keys.push(stKey(lesson, id), tkKey(lesson, id)); });
  const got = getMany(cache, keys); let gone = 0;
  ids.forEach(function (id) {
    const s = got[stKey(lesson, id)]; if (!s) { gone++; return; }
    const r = JSON.parse(s); if (now - r.at > 3 * 3600e3) { gone++; return; }
    const t = JSON.parse(got[tkKey(lesson, id)] || "{}"); r.ack = t.ack || 0; r.fbi = t.fbi || {}; r.wt = t.wt || {}; r.int = t.int || 0; m[id] = r;
  });
  if (!only && gone > 20) { const lock = LockService.getScriptLock(); if (lock.tryLock(200)) { try { cache.put(roKey(lesson), JSON.stringify(roster(cache, lesson).filter(function (id) { return m[id] || ids.indexOf(id) < 0; })), 21600); } finally { lock.releaseLock(); } } } // tidy the list now and then
  return m;
}
function beat(d) {
  const lesson = clean(d.lesson, 10), cls = clean(d.cls, 12).toUpperCase(), name = cleanName(d.name);
  if (!lesson || !name) return { ok: false };
  const cache = scache(), id = cls + "|" + name, now = Date.now(), sk = stKey(lesson, id);
  const dnk = "dnv:" + cls + "|" + String(lesson).toUpperCase(), got = cache.getAll([sk, tkKey(lesson, id), roKey(lesson), "gball:" + lesson, "rev:" + lesson, "mon:" + lesson, dnk]);
  const was = JSON.parse(got[sk] || "{}"); let t = JSON.parse(got[tkKey(lesson, id)] || "{}");
  if (d.t === "bye") { if (got[sk]) { if (!was.left) { try { visit(cls, name, "Closed lesson", lesson, (now - (was.st || was.at || now)) / 60000); } catch (e) { /* not recorded */ } } was.left = now; cache.put(sk, JSON.stringify(was), 10800); } }
  else {
    const rec = { name: name, cls: cls, at: now, vis: d.vis === "hidden" ? "hidden" : "visible", focus: !!d.focus, idle: Math.max(0, +d.idle || 0), sec: clean(d.sec, 24), bu: clean(d.bu, 30), vq: String(d.vq || "").slice(0, 60), vqt: String(d.vqt || "").slice(0, 100), ty: String(d.ty || "").slice(0, 60), npo: String(d.npo || "").slice(0, 60),
      r: String(d.r || "").replace(/[^012]/g, "").slice(0, 200), w: String(d.w || "").replace(/[^0-9]/g, "").slice(0, 200),
      help: d.help && d.help.at ? { q: clean(d.help.q, 80), at: +d.help.at } : null, left: 0,
      np: (function () { const o = {}; Object.keys(d.np || {}).slice(0, 80).forEach(function (k) { o[String(k).slice(0, 60)] = +d.np[k] || 1; }); return o; })(), mc: (function () { const o = {}; Object.keys(d.mc || {}).slice(0, 40).forEach(function (k) { const v = d.mc[k]; if (Array.isArray(v) && v[0] >= 0 && v[0] < 6) o[String(k).slice(0, 8)] = [Math.floor(v[0]), +v[1] || 0]; }); return o; })(), npl: d.npl && d.npl.k ? { k: String(d.npl.k).slice(0, 60), at: +d.npl.at || 0 } : was.npl || null,
      wd: (function () { const o = {}; Object.keys(d.wd || {}).slice(0, 30).forEach(function (k) { const v = d.wd[k]; if (Array.isArray(v) && String(v[0] || "").trim()) o[String(k).replace(/[^\w-]/g, "").slice(0, 16)] = [String(v[0]).slice(0, 60), +v[1] || 0, (Array.isArray(v[2]) ? v[2] : []).slice(-5).map(function (h) { return [String((h || [])[0] || "").slice(0, 60), +(h || [])[1] || 0]; })]; }); return o; })() }; // We do answers sent to the teacher: the class's tally on the We do slide
    const fresh = !was.at || was.left || now - was.at > 20 * 60000; rec.st = fresh ? now : (was.st || was.at); // a new visit to this lesson: not here before, closed it, or away 20+ minutes
    cache.put(sk, JSON.stringify(rec), 10800);
    if (fresh) { try { visit(cls, name, "Opened lesson", lesson, ""); } catch (e) { /* not recorded */ } }
    let ro = []; try { ro = JSON.parse(got[roKey(lesson)] || "[]"); } catch (e) { ro = []; }
    const all = got["gball:" + lesson]; let s2 = null, joinBoard = false; // a whole-class board (the slide whiteboard): students who join late are put on it too
    if (all) { s2 = JSON.parse(cache.get(gbSes(lesson, all)) || "null"); joinBoard = !!(s2 && s2.on && ((s2.mem.indexOf(id) < 0 && (s2.out || []).indexOf(id) < 0) || (s2.mem.indexOf(id) >= 0 && !t.int))); }
    if (ro.indexOf(id) < 0 || joinBoard) { // someone new: the only time a check-in waits for the lock
      const lock = LockService.getScriptLock();
      if (lock.tryLock(5000)) { try {
        const r2 = roster(cache, lesson); if (r2.indexOf(id) < 0) { r2.push(id); cache.put(roKey(lesson), JSON.stringify(r2.slice(-400)), 21600); }
        if (all) { const sk2 = gbSes(lesson, all); s2 = JSON.parse(cache.get(sk2) || "null"); if (s2 && s2.on) { if (s2.mem.indexOf(id) < 0 && (s2.out || []).indexOf(id) < 0) { s2.mem.push(id); cache.put(sk2, JSON.stringify(s2), 21600); }
          t = JSON.parse(cache.get(tkKey(lesson, id)) || "{}"); if (s2.mem.indexOf(id) >= 0 && !t.int) tkEdit(cache, lesson, id, function (x) { x.int = all; t = x; }); } }
      } finally { lock.releaseLock(); } }
    }
  }
  if (d.ans && typeof d.ans === "object") { const a = JSON.stringify(d.ans); if (a.length < 95000) cache.put(ansKey(lesson, id), a, 21600); }
  const here = d.t !== "bye" || !!got[sk];
  const wt = {}; if (here) Object.keys(t.wt || {}).forEach(function (q) { if (t.wt[q] > now) wt[q] = t.wt[q]; });
  const rv = JSON.parse(got["rev:" + lesson] || "{}"), rev = {}; // multiple-choice answers the teacher has revealed to this student's class
  Object.keys(rv).forEach(function (q) { if (!rv[q].cls || rv[q].cls === cls) rev[q] = rv[q].at; });
  const mo = JSON.parse(got["mon:" + lesson] || "null"), mon = { on: mo && mo.until > now ? 1 : 0, me: mo && mo.until > now && mo.focus === id ? 1 : 0 };
  let offok = [], offon = false; try { const st = settings(); offon = st.offtab && schoolAt(now, st); if (d.off) offok = offStore(d, cls, name, lesson); } catch (e) { offok = []; }
  return { ok: true, ack: (here && t.ack) || 0, mt: (here && t.mt) || 0, fb: (here && t.fbi) || {}, wt: wt, rev: rev, int: (here && t.int) || 0, mon: mon, now: now, offon: offon, offok: offok, dnv: +got[dnk] || 0 };
}

function folder(parent, name) { const it = parent.getFoldersByName(name); return it.hasNext() ? it.next() : parent.createFolder(name); }

function handin(d) {
  const lesson = clean(d.lesson, 10) || "Lesson", cls = clean(d.cls, 12).toUpperCase() || "No class", name = cleanName(d.name) || "No name";
  const dir = folderPath([FOLDER_NAME, lesson, cls]); // remembered by id: a whole class handing in doesn't search Drive 30 times
  const when = Utilities.formatDate(new Date(), "Europe/London", "yyyy-MM-dd HH.mm");
  const pdf = Utilities.newBlob(String(d.html || "").slice(0, 12000000), "text/html", "handin.html").getAs("application/pdf").setName(lesson + " " + cls + " " + name + " " + when + ".pdf");
  const file = dir.createFile(pdf);
  // let the student open their own copy (school accounts: anyone in the school with the link)
  try { file.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {
    try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e2) { /* sharing restricted: the teacher still has it */ } }
  const checked = canRead({ cls: d.cls, name: d.name, code: d.code });
  log([new Date(), lesson, cls, name, clean(d.score, 200) + (classRows().length && !checked ? " · NAME NOT CHECKED (no valid book code)" : ""), file.getUrl()]);
  // only the right book code puts a lesson in a student's book; without it the PDF is still saved, marked as not checked
  if (d.chapter && d.chapter.html && checked) { try { saveChapter(d, cleanCls(d.cls), cleanName(d.name)); } catch (err) { /* the PDF is safe even if the book copy fails */ } }
  if (checked) { try { redoDoneOnHandin(cleanCls(d.cls), cleanName(d.name), clean(d.lesson, 10)); } catch (err) { /* the hand-in is saved either way */ } }
  return { ok: true, url: file.getUrl() };
}

// a marked notepad page (the student's working with your green marking), saved next to that class's hand-ins
function marked(d) {
  if (d.key !== TEACHER_KEY) return { ok: false, error: "key" };
  const img = String(d.img || ""); if (!/^data:image\/(jpeg|png);base64,/.test(img) || img.length > 6000000) return { ok: false, error: "image" };
  const lesson = clean(d.lesson, 10) || "Lesson", cls = clean(d.cls, 12).toUpperCase() || "No class", name = cleanName(d.name) || "No name", label = clean(d.label, 80) || "a question";
  const esc = function (t) { return String(t || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  const words = (Array.isArray(d.words) ? d.words : []).slice(0, 40).map(function (t) { return esc(String(t).slice(0, 400)); });
  const dir = folderPath([FOLDER_NAME, lesson, cls]);
  const when = Utilities.formatDate(new Date(), "Europe/London", "yyyy-MM-dd HH.mm");
  const html = '<html><body style="font-family:Arial,sans-serif"><h2 style="margin:0 0 4px">' + esc(lesson) + ' · ' + esc(name) + ' · ' + esc(cls) + '</h2>' +
    '<p style="margin:0 0 10px;color:#1E6B34"><b>Teacher feedback</b> on ' + esc(label) + ', ' + esc(when) + (d.marks ? ' <b>' + esc(String(d.marks).slice(0, 60)) + '</b>' : '') + '</p>' +
    (words.length ? '<div style="border-left:4px solid #1E8E3E;padding:4px 10px;margin:0 0 10px;color:#1E5E2E">' + words.join('<br>') + '</div>' : '') +
    '<img src="' + img + '" style="width:16cm;border:1px solid #ccc"><p style="font-size:9pt;color:#666">© J. Wilkinson 2026 · All rights reserved</p></body></html>';
  const pdf = Utilities.newBlob(html, "text/html", "marked.html").getAs("application/pdf").setName(lesson + " " + cls + " " + name + " feedback " + label.replace(/[·:]/g, "-").slice(0, 40) + " " + when + ".pdf");
  const file = dir.createFile(pdf);
  try { file.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { /* sharing restricted: the teacher still has it */ }
  log([new Date(), lesson, cls, name, "Teacher feedback: " + label, file.getUrl()]);
  return { ok: true, url: file.getUrl() };
}

function log(row) {
  const f = knownFile("rec:handinlog", function () { const it = folderPath([FOLDER_NAME]).getFilesByName("Hand-in log"); return it.hasNext() ? it.next() : null; });
  let ss;
  if (f) ss = SpreadsheetApp.open(f);
  else { ss = SpreadsheetApp.create("Hand-in log"); DriveApp.getFileById(ss.getId()).moveTo(folderPath([FOLDER_NAME])); ss.getSheets()[0].appendRow(["Time", "Lesson", "Class", "Name", "Score", "PDF"]); }
  ss.getSheets()[0].appendRow(row);
}


// ===== Student books: every hand-in also becomes a chapter in that student's book for the unit =====
// A spreadsheet "JW Maths records" (in your hand-ins folder) holds your class lists, each student's book code, and an index of chapters.
// The chapters themselves are saved in "JW Maths books / <unit> / <class> / <name>".
let RECORDS = null; // opened once per request
function records() {
  if (RECORDS) return RECORDS;
  const f = knownFile("rec:records", function () { const it = folderPath([FOLDER_NAME]).getFilesByName("JW Maths records"); return it.hasNext() ? it.next() : null; });
  if (f) return (RECORDS = SpreadsheetApp.open(f));
  const root = folderPath([FOLDER_NAME]), ss = SpreadsheetApp.create("JW Maths records"); DriveApp.getFileById(ss.getId()).moveTo(root); RECORDS = ss;
  const c = ss.getSheets()[0]; c.setName("Classes"); c.appendRow(["Class", "Name", "Book code", "Student ID"]);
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
  const cache = scache(), hit = cache.get("classrows"); if (hit) return JSON.parse(hit);
  sidEnsure(); // every student has a Student ID (column D)
  const v = records().getSheetByName("Classes").getDataRange().getValues().slice(1)
    .filter(function (r) { return r[0] && r[1]; }).map(function (r) { return { cls: cleanCls(r[0]), name: cleanName(r[1]), code: String(r[2] || "").trim().toLowerCase(), id: String(r[3] || "") }; });
  cache.put("classrows", JSON.stringify(v), 600); return v;
}
function classLists() { const o = {}; classRows().forEach(function (r) { (o[r.cls] = o[r.cls] || []).push(r.name); }); Object.keys(o).forEach(function (k) { o[k].sort(function (a, b) { return a.localeCompare(b, "en", { sensitivity: "base" }); }); }); return o; }
// book codes: 10 random characters, lowercase letters and numbers, at least 2 of each (no i, l, o, 0 or 1: easy to misread on a slip)
const CODE_ABC = "abcdefghjkmnpqrstuvwxyz", CODE_NUM = "23456789";
function rndCode(n) { const all = CODE_ABC + CODE_NUM; let c = "";
  while (true) { c = ""; const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Math.random());
    for (let i = 0; i < n; i++) c += all.charAt(((b[i] + 256) % 256) % all.length);
    const d = c.replace(/[^0-9]/g, "").length; if (d >= 2 && n - d >= 2) return c; } }
function newCode(used) { let c; do { c = rndCode(10); } while (used[c]); used[c] = 1; return c; }
// ---------- a Student ID that stays the same across classes and years ----------
// Column D of Classes. A student keeps it when they're renamed or moved, and when next year's lists are saved: a name in a new class
// takes the ID of the same name in this year's class or the year below (8X2 → 9X2), as long as only one student could be meant;
// otherwise the teacher is asked which. "Student history" keeps every class and name each ID has had, so their records from
// earlier classes stay theirs (the Do Now's mix reaches back to them, and so do their own lesson records).
const SIDH_HEAD = ["Student ID", "Class", "Name", "From", "Until"];
function newSid(used) { let c; do { c = "s" + rndCode(8); } while (used[c]); used[c] = 1; return c; }
function clsYear(c) { const m = String(c || "").match(/^(\d{1,2})/); return m ? +m[1] : null; }
function sidEnsure() { // gives a Student ID to any student without one (once: the first time after this version is deployed, and for rows typed into the sheet)
  const sh = records().getSheetByName("Classes"); if (!sh) return; const v = sh.getDataRange().getValues(); if (v.length < 2) return;
  if (String(v[0][3] || "") !== "Student ID") sh.getRange(1, 4).setValue("Student ID");
  const miss = []; for (let i = 1; i < v.length; i++) if (v[i][0] && v[i][1] && !String(v[i][3] || "")) miss.push(i); if (!miss.length) return;
  const lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) return;
  try { const w = sh.getDataRange().getValues(), used = {}, h = sheetOf("Student history", SIDH_HEAD), add = [], now = new Date();
    for (let i = 1; i < w.length; i++) { const id = String(w[i][3] || ""); if (id) used[id] = 1; }
    for (let i = 1; i < w.length; i++) { if (!w[i][0] || !w[i][1] || String(w[i][3] || "")) continue; const id = newSid(used); w[i][3] = id; add.push([id, cleanCls(w[i][0]), cleanName(w[i][1]), now, ""]); } // each its own: two students can share a name
    sh.getRange(1, 1, w.length, 4).setValues(w.map(function (r) { return [r[0], r[1], r[2], r[3]]; })); if (add.length) h.getRange(h.getLastRow() + 1, 1, add.length, 5).setValues(add); SpreadsheetApp.flush();
    scache().removeAll(["classrows", "sidhist"]);
  } finally { lock.releaseLock(); }
}
function sidHist() { const cache = scache(), hit = cache.get("sidhist"); if (hit) return JSON.parse(hit);
  const v = rowsOf("Student history", SIDH_HEAD).map(function (r) { return { id: String(r[0]), cls: cleanCls(r[1]), name: cleanName(r[2]), from: r[3] ? new Date(r[3]).getTime() : 0, until: r[4] ? new Date(r[4]).getTime() : 0 }; });
  try { cache.put("sidhist", JSON.stringify(v), 600); } catch (e) { /* too big to cache: read each time */ } return v; }
function sidOf(cls, name) { const c = cleanCls(cls), k = nameKey(name), r = classRows().filter(function (x) { return x.cls === c && nameKey(x.name) === k; })[0]; if (r && r.id) return r.id;
  const h = sidHist().filter(function (x) { return x.cls === c && nameKey(x.name) === k; }).sort(function (a, b) { return b.from - a.from; })[0]; return h ? h.id : ""; }
function sidPairs(ids) { // every "CLASS|name" these Student IDs have had → the ID
  const want = {}, o = {}; ids.forEach(function (i) { if (i) want[i] = 1; });
  sidHist().forEach(function (x) { if (want[x.id]) o[x.cls + "|" + nameKey(x.name)] = x.id; });
  classRows().forEach(function (x) { if (want[x.id]) o[x.cls + "|" + nameKey(x.name)] = x.id; });
  return o;
}
function classPairs(cls) { // the class's current students, with every class and name each has had
  const c = cleanCls(cls), cur = classRows().filter(function (r) { return r.cls === c; }), o = sidPairs(cur.map(function (r) { return r.id; }));
  cur.forEach(function (r) { o[r.cls + "|" + nameKey(r.name)] = r.id || (r.cls + "|" + nameKey(r.name)); }); return o;
}
function sidHistWrite(open, close) { // open: [[id, cls, name]] new pairs; close: [[id, cls, name]] pairs that ended
  if (!open.length && !close.length) return; const h = sheetOf("Student history", SIDH_HEAD), now = new Date();
  if (close.length) { const v = h.getDataRange().getValues(); close.forEach(function (c) { for (let i = v.length - 1; i >= 1; i--) if (String(v[i][0]) === c[0] && cleanCls(v[i][1]) === cleanCls(c[1]) && nameKey(v[i][2]) === nameKey(c[2]) && !v[i][4]) { h.getRange(i + 1, 5).setValue(now); break; } }); }
  if (open.length) h.getRange(h.getLastRow() + 1, 1, open.length, 5).setValues(open.map(function (o) { return [o[0], cleanCls(o[1]), cleanName(o[2]), now, ""]; }));
  scache().remove("sidhist");
}
function sidLink(d) { // the teacher says which earlier student this is: { cls, name, fromCls, fromName }, or { cls, name, fresh: 1 } for a different student
  const w = who(d), cls = cleanCls(d.cls); if (!mayStudents(w, cls)) return { ok: false, error: "key" };
  const id = d.fresh ? newSid({}) : sidOf(d.fromCls, d.fromName || d.name); if (!id) return { ok: false, error: "none" }; // fresh: not the student it was matched with
  const sh = records().getSheetByName("Classes"), v = sh.getDataRange().getValues(); let row = -1, was = "";
  for (let i = 1; i < v.length; i++) if (cleanCls(v[i][0]) === cls && nameKey(v[i][1]) === nameKey(d.name)) { row = i; was = String(v[i][3] || ""); }
  if (row < 0) return { ok: false, error: "name" };
  sh.getRange(row + 1, 4).setValue(id); SpreadsheetApp.flush();
  const h = sheetOf("Student history", SIDH_HEAD), hv = h.getDataRange().getValues(); for (let i = 1; i < hv.length; i++) if (String(hv[i][0]) === was && cleanCls(hv[i][1]) === cls) h.getRange(i + 1, 1).setValue(id);
  scache().removeAll(["classrows", "sidhist"]);
  return { ok: true, id: id };
}
// replace the class lists (keeping everyone's book code and Student ID)
function saveClasses(d) {
  const w = who(d); if (!w || (w.role !== "owner" && !can(w, "students"))) return { ok: false, error: "key" };
  const lists = d.classes || {}, old = {}, used = {}, rows = [], moved = [], own = classOwners(), mine = {};
  Object.keys(lists).forEach(function (k) { const c = cleanCls(k); if (c) mine[c] = 1; });
  if (w.role === "teacher") { // a teacher can't take a class that belongs to someone else
    const clash = Object.keys(mine).filter(function (c) { return (own[c] && own[c] !== w.user) || (!own[c] && classRows().some(function (r) { return r.cls === c; })); });
    if (clash.length) return { ok: false, error: "taken", classes: clash };
  }
  const before = classRows(), sids = {}, linked = [], check = [], hist = sidHist();
  before.forEach(function (r) { old[r.cls + "|" + nameKey(r.name)] = r; used[r.code] = 1; if (r.id) sids[r.id] = 1; }); hist.forEach(function (x) { sids[x.id] = 1; });
  if (w.role === "teacher") before.forEach(function (r) { if (!mayEdit(w, r.cls)) rows.push([r.cls, r.name, r.code, r.id]); }); // everyone else's classes stay as they are
  const kept = {}; Object.keys(lists).forEach(function (k) { const cls = cleanCls(k); (lists[k] || []).map(flip).filter(String).forEach(function (n) { kept[cls + "|" + nameKey(n)] = 1; }); });
  const ask = function (cls, n) { // the Student ID a new name in a class should have: the same student in this year's class or the year below, if only one could be meant
    const nk = nameKey(n), y = clsYear(cls), ok = function (c) { const a = clsYear(c); return y !== null && a !== null && (y === a || y === a + 1); }, ids = {};
    before.forEach(function (r) { if (nameKey(r.name) === nk && r.id && r.cls !== cls && ok(r.cls) && (clsYear(r.cls) !== y || !kept[r.cls + "|" + nk])) ids[r.id] = (ids[r.id] || []).concat([r.cls]); }); // the same year: only a student leaving their class (a move)
    hist.forEach(function (x) { if (nameKey(x.name) === nk && x.cls !== cls && ok(x.cls) && !before.some(function (r) { return r.id === x.id; })) ids[x.id] = (ids[x.id] || []).concat([x.cls]); });
    return ids; };
  Object.keys(lists).forEach(function (k) { const cls = cleanCls(k); if (!cls) return;
    (lists[k] || []).map(flip).filter(String).forEach(function (n) { const key = cls + "|" + nameKey(n); if (rows.some(function (r) { return r[0] + "|" + nameKey(r[1]) === key; })) return; const was = old[key];
      if (was) { if (was.name !== n) moved.push([cls, was.name, cls, n]); rows.push([cls, n, was.code, was.id || newSid(sids)]); return; }
      const ids = ask(cls, n), list = Object.keys(ids);
      if (list.length === 1) { const id = list[0], from = before.filter(function (r) { return r.id === id; })[0], leaving = from && !kept[from.cls + "|" + nameKey(from.name)];
        rows.push([cls, n, leaving ? from.code : newCode(used), id]); linked.push({ name: n, cls: cls, from: ids[id].filter(function (c, j, a) { return a.indexOf(c) === j; }).join(", ") }); return; }
      if (list.length > 1) check.push({ name: n, cls: cls, options: list.map(function (id) { return ids[id][0]; }).filter(function (c, j, a) { return a.indexOf(c) === j; }) });
      rows.push([cls, n, newCode(used), newSid(sids)]); }); });
  const sh = records().getSheetByName("Classes"); sh.clearContents(); sh.appendRow(["Class", "Name", "Book code", "Student ID"]);
  if (rows.length) sh.getRange(2, 1, rows.length, 4).setValues(rows);
  const now = {}; rows.forEach(function (r) { now[r[0] + "|" + nameKey(r[1])] = r[3]; });
  sidHistWrite(rows.filter(function (r) { return !old[r[0] + "|" + nameKey(r[1])]; }).map(function (r) { return [r[3], r[0], r[1]]; }),
    before.filter(function (r) { return !now[r.cls + "|" + nameKey(r.name)]; }).map(function (r) { return [r.id, r.cls, r.name]; }));
  scache().remove("classrows");
  if (w.role === "teacher") Object.keys(mine).forEach(function (c) { own[c] = w.user; });
  const left = {}; rows.forEach(function (r) { left[r[0]] = 1; }); Object.keys(own).forEach(function (c) { if (!left[c]) delete own[c]; }); // a deleted class forgets whose it was
  propSet("CLASS_OWNERS", JSON.stringify(own));
  moved.forEach(function (m) { moveBooks(m[0], m[1], m[2], m[3]); });
  return { ok: true, linked: linked, check: check, rows: classRows().filter(function (r) { return mayEdit(w, r.cls); }) };
}
// Live screens: the teacher has it open (students check in faster), and which student they're looking at
function monitor(d) {
  if (d.key !== TEACHER_KEY) return { ok: false, error: "key" };
  const now = Date.now();
  scache().put("mon:" + clean(d.lesson, 10), JSON.stringify({ until: d.on ? now + 40000 : 0, focus: d.on && d.focus ? nid(d.focus) : "" }), 600);
  return { ok: true };
}
// the student the teacher is looking at sends what's on their lesson screen; kept for 10 minutes
function screen(d) {
  const lesson = clean(d.lesson, 10), id = sid(d.cls, d.name); if (!lesson || !cleanName(d.name)) return { ok: false };
  const cache = scache(), mo = JSON.parse(cache.get("mon:" + lesson) || "null");
  if (!mo || mo.until < Date.now() || mo.focus !== id) return { ok: true, stop: 1 }; // nobody is looking
  let s = JSON.stringify({ v: d.v || {}, st: d.st || {}, at: Date.now() });
  if (s.length > 98000) { const st = Object.assign({}, d.st || {}); delete st.np; s = JSON.stringify({ v: d.v || {}, st: st, at: Date.now() }); }
  if (s.length > 98000) s = JSON.stringify({ v: d.v || {}, st: {}, at: Date.now(), big: 1 });
  cache.put("mv:" + lesson + ":" + id, s, 600);
  return { ok: true };
}
// rename a student, or move them to another class: they keep their book code and their book
function renameStudent(d) {
  const cls = cleanCls(d.cls), name = cleanName(d.name), toCls = cleanCls(d.toCls || d.cls), to = flip(d.to), w = who(d);
  if (!mayStudents(w, cls) || !mayStudents(w, toCls)) return { ok: false, error: "key" };
  if (!toCls || !to) return { ok: false, error: "empty" };
  const sh = records().getSheetByName("Classes"), v = sh.getDataRange().getValues(); let row = -1;
  for (let i = 1; i < v.length; i++) { const same = cleanCls(v[i][0]) === cls && nameKey(v[i][1]) === nameKey(name);
    if (same) row = i; else if (cleanCls(v[i][0]) === toCls && nameKey(v[i][1]) === nameKey(to)) return { ok: false, error: "taken" }; }
  if (row < 0) return { ok: false, error: "name" };
  const was = cleanName(v[row][1]), id = String(v[row][3] || "");
  sh.getRange(row + 1, 1, 1, 2).setValues([[toCls, to]]); SpreadsheetApp.flush();
  if (id) sidHistWrite([[id, toCls, to]], [[id, cls, was]]); // the same Student ID, a new class or name
  scache().remove("classrows");
  moveBooks(cls, was, toCls, to);
  return { ok: true, rows: codeRows(w) };
}
// point a student's handed-in lessons at their new name or class (the files themselves stay where they are)
function moveBooks(cls, name, toCls, to) {
  [["Books", 4], ["Book questions", 3], ["Notes", 3], ["Note replies", 2], ["Students", 1]].forEach(function (t) {
    const sh = records().getSheetByName(t[0]); if (!sh) return; const n = sh.getLastRow() - 1; if (n < 1) return;
    const r = sh.getRange(2, t[1], n, 2), v = r.getValues(); let hit = false;
    v.forEach(function (x) { if (cleanCls(x[0]) === cls && x[1] && nameKey(x[1]) === nameKey(name)) { x[0] = toCls; x[1] = to; hit = true; } });
    if (hit) { r.setValues(v); SpreadsheetApp.flush(); }
  });
  scache().removeAll(["bookindex", "extras"]);
}
// give one student a new book code (typed by the teacher, or made up); the old one stops working at once
function setCode(d) {
  const w = who(d); if (!mayStudents(w, d.cls)) return { ok: false, error: "key" };
  const r = writeCode(d.cls, d.name, d.code); if (!r.ok) return r;
  return { ok: true, code: r.code, rows: codeRows(w) };
}
// new book codes for a whole class at once (the old ones stop working straight away)
function newClassCodes(d) {
  const w = who(d), cls = cleanCls(d.cls); if (!cls || !mayStudents(w, cls)) return { ok: false, error: "key" };
  const sh = records().getSheetByName("Classes"), v = sh.getDataRange().getValues(), used = {}; let n = 0;
  for (let i = 1; i < v.length; i++) { const c = String(v[i][2] || "").trim().toLowerCase(); if (c && cleanCls(v[i][0]) !== cls) used[c] = 1; }
  for (let i = 1; i < v.length; i++) if (cleanCls(v[i][0]) === cls && v[i][1]) { v[i][2] = newCode(used); n++; }
  if (n) { sh.getRange(1, 1, v.length, v[0].length).setValues(v); SpreadsheetApp.flush(); scache().remove("classrows"); }
  return { ok: true, n: n, rows: codeRows(w) };
}
// writes one student's book code (blank: one is made up); used by the teacher's Change code and by a student's own reset
function writeCode(cls_, name_, code_) {
  const cls = cleanCls(cls_), name = nameKey(name_); let code = String(code_ || "").trim().toLowerCase();
  if (code && !/^[a-z0-9-]{4,20}$/.test(code)) return { ok: false, error: "format" };
  const sh = records().getSheetByName("Classes"), v = sh.getDataRange().getValues(), used = {}; let row = -1;
  for (let i = 1; i < v.length; i++) { const c = String(v[i][2] || "").trim().toLowerCase(); if (cleanCls(v[i][0]) === cls && nameKey(v[i][1]) === name) row = i; else if (c) used[c] = 1; }
  if (row < 0) return { ok: false, error: "name" };
  if (code && used[code]) return { ok: false, error: "taken" };
  if (!code) code = newCode(used);
  sh.getRange(row + 1, 3).setValue(code); SpreadsheetApp.flush();
  scache().remove("classrows");
  return { ok: true, code: code };
}
// the teacher's book-codes list, with each student's email (for resetting a forgotten code)
function codeRows(w) { const ex = extras(); return classRows().filter(function (r) { return mayStudents(w, r.cls); }).map(function (r) { const e = ex[r.cls + "|" + nameKey(r.name)]; return { cls: r.cls, name: r.name, code: r.code, email: (e && e.email) || "" }; }); }
// ---------- students' emails, and a student resetting a forgotten book code ----------
function okEmail(e) { return /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[a-z]{2,}$/i.test(e) && e.length <= 120; }
function saveEmails(d) { // the teacher adds, changes or clears emails: rows [{cls, name, email}]
  const w = who(d); if (!w || w.role === "leader") return { ok: false, error: "key" };
  const o = extras(), known = {}, bad = []; classRows().forEach(function (r) { known[r.cls + "|" + nameKey(r.name)] = 1; });
  (Array.isArray(d.rows) ? d.rows : []).slice(0, 2000).forEach(function (r) {
    const k = cleanCls(r.cls) + "|" + nameKey(r.name), em = String(r.email || "").trim().toLowerCase();
    if (!known[k] || !mayEdit(w, r.cls)) return; if (em && !okEmail(em)) { bad.push(r.name); return; }
    const e = o[k] || (o[k] = { groups: [], pcode: "" }); e.email = em; });
  writeExtras(o); return { ok: true, bad: bad, rows: codeRows(w) };
}
function maskEmail(e) { const a = e.split("@"); return a[0].charAt(0) + "•••" + (a[0].length > 1 ? a[0].charAt(a[0].length - 1) : "") + "@" + a[1]; }
function resetHash(k, t) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, "reset|" + k + "|" + t)); }
// a student who has forgotten their code: a 6-digit reset code goes to the email their teacher added
function forgotCode(d) {
  const cls = cleanCls(d.cls), k = cls + "|" + nameKey(d.name);
  if (!classRows().some(function (r) { return r.cls === cls && nameKey(r.name) === nameKey(d.name); })) return { ok: false, error: "name" };
  const e = extras()[k]; if (!e || !e.email) return { ok: false, error: "noemail" };
  const cache = scache(), rk = "fgn|" + k, sent = JSON.parse(cache.get(rk) || "[]").filter(function (t) { return t > Date.now() - 3600000; });
  if (sent.length && sent[sent.length - 1] > Date.now() - 60000) return { ok: false, error: "wait" }; // one email a minute
  if (sent.length >= 3) return { ok: false, error: "many" };                                              // three an hour
  if (MailApp.getRemainingDailyQuota() < 1) return { ok: false, error: "quota" };
  const dig = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Date.now());
  let n = 0; for (let i = 0; i < 6; i++) n = n * 10 + ((dig[i] + 256) % 10); const t = ("000000" + n).slice(-6);
  sendMail(e.email, "SucceedEd: your reset code is " + t,
    "Hello " + cleanName(d.name).split(",").reverse().join(" ").trim() + ",\n\nYour SucceedEd reset code is " + t + "\n\nType it on the SucceedEd page, then choose your new book code. The reset code works for 15 minutes.\n\nIf you didn't ask for this, you can ignore this email: your book code hasn't changed.");
  sent.push(Date.now()); cache.put(rk, JSON.stringify(sent), 3600);
  cache.put("rst|" + k, JSON.stringify({ h: resetHash(k, t), until: Date.now() + 900000, n: 0 }), 900);
  return { ok: true, to: maskEmail(e.email) };
}
// the student types the reset code and gets a new made-up book code; five wrong tries and the reset code stops working
function resetCode(d) {
  const cls = cleanCls(d.cls), k = cls + "|" + nameKey(d.name), cache = scache(), ck = "rst|" + k;
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const r = JSON.parse(cache.get(ck) || "null"); if (!r || r.until < Date.now()) return { ok: false, error: "expired" };
    if (resetHash(k, String(d.token || "").replace(/\D/g, "")) !== r.h) {
      r.n++; if (r.n >= 5) { cache.remove(ck); return { ok: false, error: "expired" }; }
      cache.put(ck, JSON.stringify(r), Math.max(1, Math.round((r.until - Date.now()) / 1000))); return { ok: false, error: "wrong", left: 5 - r.n }; }
    const c = writeCode(cls, d.name, ""); if (!c.ok) return c; // always a new made-up code: students don't choose their own
    cache.remove(ck); return { ok: true, code: c.code };
  } finally { lock.releaseLock(); }
}
// ---------- who students' emails come from (Settings tab in the staff area) ----------
// from: an address you own. If it isn't this Google account, Gmail must know it as a "Send mail as" address (Gmail > Settings > Accounts),
// otherwise emails come from this account, with replies going to it. name: the sender's name. replyTo: where replies go (optional).
function mailSettings() { let m = {}; try { m = JSON.parse(propGet("MAIL") || "{}") || {}; } catch (e) { m = {}; } return { from: String(m.from || ""), name: String(m.name || "SucceedEd"), replyTo: String(m.replyTo || ""), me: ownerEmail() }; }
function ownerEmail() { try { return Session.getEffectiveUser().getEmail(); } catch (e) { return ""; } }
function aliasOK(a) { try { return GmailApp.getAliases().map(function (x) { return String(x).toLowerCase(); }).indexOf(a) >= 0; } catch (e) { return false; } }
function mailRoute(m) { const me = String(m.me || "").toLowerCase(); if (!m.from || m.from === me) return "owner"; return aliasOK(m.from) ? "alias" : "fallback"; }
function saveMail(d) {
  if (!isOwner(d)) return { ok: false, error: "key" };
  const from = String(d.from || "").trim().toLowerCase(), replyTo = String(d.replyTo || "").trim().toLowerCase(), name = clean(d.name, 60) || "SucceedEd";
  if ((from && !okEmail(from)) || (replyTo && !okEmail(replyTo))) return { ok: false, error: "email" };
  propSet("MAIL", JSON.stringify({ from: from, name: name, replyTo: replyTo }));
  const m = mailSettings(); return { ok: true, mail: m, route: mailRoute(m) };
}
function sendMail(to, subject, body) {
  const m = mailSettings(), route = mailRoute(m), reply = m.replyTo || (route === "fallback" ? m.from : "");
  if (route === "alias") { const o = { from: m.from, name: m.name }; if (reply) o.replyTo = reply; GmailApp.sendEmail(to, subject, body, o); }
  else { const o = { to: to, subject: subject, body: body, name: m.name }; if (reply) o.replyTo = reply; MailApp.sendEmail(o); }
  return route;
}
function mailTest(d) { // the owner checks it: a test email to the address it's sent from
  if (!isOwner(d)) return { ok: false, error: "key" };
  const m = mailSettings(), to = m.from || m.me;
  try { const route = sendMail(to, "SucceedEd: test email", "This is how students' reset-code emails will look.\n\nSent from: " + (mailRoute(m) === "alias" ? m.from : m.me) + (m.replyTo || mailRoute(m) === "fallback" ? "\nReplies go to: " + (m.replyTo || m.from) : "") + "\nEmails left today: " + MailApp.getRemainingDailyQuota());
    return { ok: true, to: to, route: route }; }
  catch (e) { return { ok: false, error: "send", detail: String(e.message || e).slice(0, 200) }; }
}
// run this once from the editor after pasting: it asks you to allow the script to send email, and sends you a test
function testEmail() { const m = mailSettings(), route = sendMail(m.from || m.me, "SucceedEd: email works", "Students can now reset a forgotten book code by email. Emails left today: " + MailApp.getRemainingDailyQuota()); Logger.log("Sent to " + (m.from || m.me) + (route === "fallback" ? " (from " + m.me + ": " + m.from + " isn't a Send mail as address in Gmail yet)" : "")); }
function canRead(p) {
  if (p.key && p.key === TEACHER_KEY) return true;
  const code = String(p.code || "").trim().toLowerCase(); if (!code) return false;
  const cls = cleanCls(p.cls), name = nameKey(p.name);
  return classRows().some(function (r) { return r.cls === cls && nameKey(r.name) === name && r.code === code; });
}
// a student's lesson as they work: kept in "JW Maths saves" on the teacher's Drive, so a refresh or another Chromebook loses nothing
function saveDir(lesson, cls) { return folderPath(["JW Maths saves", lesson, cls]); }
// Drive is slow to search by name, so a folder or file is looked up by name once, then found straight from its id (remembered 6 hours)
function folderPath(names) { // another school's folders sit under "SucceedEd schools/<id>"
  if (SCH !== S1) names = ["SucceedEd schools", SCH].concat(names);
  const cache = scache(), key = ("dir:" + names.join("/")).slice(0, 240), id = cache.get(key);
  if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { /* gone: look it up again */ } }
  let f = DriveApp.getRootFolder(); names.forEach(function (n) { f = folder(f, n); });
  if (names.indexOf(LOAD_CLASS) < 0) cache.put(key, f.getId(), 21600); // the load test's pretend class is deleted afterwards: never remembered
  return f;
}
function knownFile(key, find) { // find() is the slow way (a folder search): it returns a file, or null
  const cache = scache(), id = cache.get(key);
  if (id) { try { const f = DriveApp.getFileById(id); if (!f.isTrashed()) return f; } catch (e) { /* gone */ } }
  const f = find(); if (f && key.indexOf(LOAD_CLASS) < 0) cache.put(key, f.getId(), 21600); return f;
}
function saveWork(d) {
  if (!canRead(d)) return { ok: false, error: "code" };
  const lesson = clean(d.lesson, 10), cls = cleanCls(d.cls), name = cleanName(d.name); if (!lesson || !name) return { ok: false };
  const s = JSON.stringify({ at: +d.at || Date.now(), st: String(d.st || ""), wb: String(d.wb || "") }), fn = name + ".json";
  const f = knownFile(("svf:" + lesson + ":" + cls + "|" + nameKey(name)).slice(0, 240), function () { const dir = saveDir(lesson, cls), it = dir.getFilesByName(fn); return it.hasNext() ? it.next() : dir.createFile(fn, "{}", "application/json"); });
  f.setContent(s);
  const cache = scache(), ck = "sv:" + lesson + ":" + cls + "|" + nameKey(name);
  try { if (s.length < 95000) cache.put(ck, s, 21600); else cache.remove(ck); } catch (e) { cache.remove(ck); }
  return { ok: true };
}
function loadWork(p) {
  if (!canRead(p)) return { ok: false, error: "code" };
  const lesson = clean(p.lesson, 10), cls = cleanCls(p.cls), name = cleanName(p.name), cache = scache(), hit = cache.get("sv:" + lesson + ":" + cls + "|" + nameKey(name));
  let redo = []; try { redo = redoRows().filter(function (r) { return r.cls === cls && nameKey(r.name) === nameKey(name) && r.lesson === lesson && r.status === "open"; }).map(function (r) { return { id: r.id, at: r.at, parts: r.parts, note: r.note, labels: r.labels }; }); } catch (e) { /* none */ }
  let need = null; try { need = needFor(cls, name, lesson); } catch (e) { need = null; }
  if (hit) return { ok: true, sv: JSON.parse(hit), redo: redo, need: need };
  const f = knownFile(("svf:" + lesson + ":" + cls + "|" + nameKey(name)).slice(0, 240), function () { const it = saveDir(lesson, cls).getFilesByName(name + ".json"); return it.hasNext() ? it.next() : null; });
  return { ok: true, sv: f ? JSON.parse(f.getBlob().getDataAsString() || "null") : null, redo: redo, need: need };
}
// a chapter of the student's book: each hand-in adds one; while they work, one "in progress" chapter is kept up to date
function saveChapter(d, cls, name, draft) {
  const c = d.chapter, unit = clean(c.unit, 12) || "Unit", unitTitle = clean(c.unitTitle, 80), lesson = clean(d.lesson, 10), title = clean(c.title, 80);
  const path = ["JW Maths books", unit + (unitTitle ? " " + unitTitle : ""), cls, name], dir = function () { return folderPath(path); };
  const when = Utilities.formatDate(new Date(), "Europe/London", "yyyy-MM-dd HH.mm"), html = String(c.html).slice(0, 15000000);
  const stats = JSON.stringify(c.stats || {}).slice(0, 45000), summary = (draft ? "In progress · " : "") + clean(c.summary, 280), sh = records().getSheetByName("Books");
  if (draft) {
    const fn = lesson + " (in progress).html", fk = ("drf:" + path.join("/") + "/" + lesson).slice(0, 240);
    const f = knownFile(fk, function () { const d0 = dir(), it = d0.getFilesByName(fn); return it.hasNext() ? it.next() : d0.createFile(Utilities.newBlob("", "text/html", fn)); }); f.setContent(html);
    const rowVals = [[new Date(), unit, unitTitle, cls, name, lesson, title, f.getId(), summary, stats]], cache = scache(), rk = ("drr:" + f.getId()).slice(0, 240);
    let row = +cache.get(rk) || 0; // the sheet row is remembered too, and checked before it's written over (rows can move)
    if (row > 1 && row <= sh.getLastRow() && String(sh.getRange(row, 8).getValue()) === f.getId()) { /* still the right row */ }
    else { row = 0; const ids = sh.getRange(1, 8, Math.max(1, sh.getLastRow()), 1).getValues(); for (let i = 1; i < ids.length; i++) if (String(ids[i][0]) === f.getId()) row = i + 1; }
    if (row > 1) sh.getRange(row, 1, 1, 10).setValues(rowVals); else { sh.appendRow(rowVals[0]); row = sh.getLastRow(); }
    if (cls !== LOAD_CLASS) cache.put(rk, String(row), 21600);
    try { if (String(stats).length < 90000) cache.put("bst:" + f.getId(), String(stats), 21600); } catch (e) { /* read from the sheet next time */ }
  } else {
    const f = dir().createFile(Utilities.newBlob(html, "text/html", lesson + " " + when + ".html"));
    sh.appendRow([new Date(), unit, unitTitle, cls, name, lesson, title, f.getId(), summary, stats]);
    try { scache().put("bst:" + f.getId(), String(stats), 21600); } catch (e) { /* read from the sheet next time */ }
    try { saveResult(cls, name, lesson, c.stats || {}); scache().remove(("cst:" + cls + "|" + lesson).slice(0, 240)); } catch (e) { /* the hand-in is saved either way */ }
    mastSafe(function () { mastAdd(cls, name, mastFromStats(cls, name, lesson, c.stats || {}, Date.now()), name); });
    mastSafe(function () { gapFromStats(cls, name, lesson, c.stats || {}, Date.now()); });
  }
  scache().remove("bookindex");
}
function bookIndex() { // [time, unit, unit title, class, name, lesson, lesson title, file id, summary]
  const cache = scache(), hit = cache.get("bookindex"); if (hit) return JSON.parse(hit);
  const v = records().getSheetByName("Books").getDataRange().getValues().slice(1).filter(function (r) { return r[7]; })
    .map(function (r) { return [new Date(r[0]).getTime(), String(r[1]), String(r[2]), cleanCls(r[3]), cleanName(r[4]), String(r[5]), String(r[6]), String(r[7]), String(r[8] || "")]; });
  try { cache.put("bookindex", JSON.stringify(v), 300); } catch (e) { /* too big to cache: read each time */ }
  return v;
}
// ---------- results: one row per student per lesson (their latest hand-in), so class figures are read, not worked out ----------
// Data: { at, rf: right first time, tot: questions tried, tq: tries per question, min: minutes answering, sec: { part: { f, t, q, m } }, q: { key: [result 1 first|2 later|3 not, tries, seconds since the answer before] } }
const RESULTS_HEAD = ["Time", "Class", "Name", "Lesson", "Data"];
function compactOf(st, at) {
  const qs = (st && st.qs) || [], q = {}, sec = {}; let f = 0, tot = 0, n = 0, nn = 0;
  qs.forEach(function (x) { if (!x || !x.k) return; q[x.k] = [x.r || 0, x.n || 0, x.g === undefined || x.g === null ? -1 : x.g]; if (x.o) q[x.k].push(+x.o);
    const s = sec[x.s] || (sec[x.s] = { f: 0, t: 0, q: 0, a: 0, b: 0 }); s.q++;
    if (x.r) { tot++; s.t++; if (x.r === 1) { f++; s.f++; } } if (x.n) { n += x.n; nn++; }
    if (x.t0) { s.a = s.a ? Math.min(s.a, x.t0) : x.t0; s.b = Math.max(s.b, x.t1 || x.t0); } });
  const out = {}; Object.keys(sec).forEach(function (k) { const s = sec[k]; out[k] = { f: s.f, t: s.t, q: s.q, m: s.a && s.b ? Math.max(1, Math.round((s.b - s.a) / 60000)) : null }; });
  const tm = st && st.time && st.time.to ? Math.max(1, Math.round((st.time.to - st.time.from) / 60000)) : null;
  return { at: at || Date.now(), rf: f, tot: tot, tq: nn ? Math.round(n / nn * 10) / 10 : null, min: tm, sec: out, q: q };
}
function saveResult(cls, name, lesson, stats, at) {
  if (!stats || !stats.qs) return; const sh = sheetOf("Results", RESULTS_HEAD), data = JSON.stringify(compactOf(stats, at)).slice(0, 45000), v = sh.getDataRange().getValues();
  for (let i = v.length - 1; i >= 1; i--) if (cleanCls(v[i][1]) === cls && nameKey(v[i][2]) === nameKey(name) && String(v[i][3]) === lesson) { sh.getRange(i + 1, 1, 1, 5).setValues([[new Date(at || Date.now()), cls, name, lesson, data]]); scache().remove("results"); return; }
  sh.appendRow([new Date(at || Date.now()), cls, name, lesson, data]); scache().remove("results");
}
function resultRows() { // [{ cls, name, lesson, d }]
  const cache = scache(), hit = cache.get("results"); if (hit) { try { return JSON.parse(hit); } catch (e) { /* read the sheet */ } }
  const out = rowsOf("Results", RESULTS_HEAD).map(function (r) { let d = null; try { d = JSON.parse(String(r[4] || "")); } catch (e) { d = null; } return d ? { cls: cleanCls(r[1]), name: cleanName(r[2]), lesson: String(r[3]), d: d } : null; }).filter(Boolean);
  try { const j = JSON.stringify(out); if (j.length < 95000) cache.put("results", j, 600); } catch (e) { /* too big to keep: read each time */ }
  return out;
}
// hand-ins from before results were kept: filled in from the stats already saved with each hand-in, the first time a class's lesson is looked at
function fillResults(cls, lesson) {
  const pk = "RF:" + cls + "|" + lesson; if (propGet(pk)) return false;
  const rows = bookIndex().filter(function (r) { return r[3] === cls && r[5] === lesson && String(r[8]).indexOf("In progress") !== 0; }); if (!rows.length) { propSet(pk, "1"); return false; }
  const latest = {}; rows.forEach(function (r) { const k = nameKey(r[4]); if (!latest[k] || r[0] > latest[k][0]) latest[k] = r; });
  const have = {}; resultRows().forEach(function (x) { if (x.cls === cls && x.lesson === lesson) have[nameKey(x.name)] = 1; });
  const todo = Object.keys(latest).filter(function (k) { return !have[k]; }).map(function (k) { return latest[k]; }); let prog = {}; try { prog = rowStats(todo); } catch (e) { prog = {}; }
  todo.forEach(function (r) { let st = null; try { st = prog[r[7]] ? JSON.parse(prog[r[7]]) : null; } catch (e) { st = null; } if (st && st.qs) saveResult(cls, r[4], lesson, st, r[0]); });
  propSet(pk, "1"); return true;
}
const median = function (a) { const v = a.filter(function (x) { return x !== null && x !== undefined && !isNaN(x); }).sort(function (x, y) { return x - y; }); if (!v.length) return null; const m = Math.floor(v.length / 2); return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
function classStats(cls, lesson) {
  const ck = ("cst:" + cls + "|" + lesson).slice(0, 240), cache = scache(), hit = cache.get(ck); if (hit) { try { return JSON.parse(hit); } catch (e) { /* work it out */ } }
  try { fillResults(cls, lesson); } catch (e) { /* only what's stored */ }
  const rs = resultRows().filter(function (x) { return x.cls === cls && x.lesson === lesson; }); if (!rs.length) return null;
  const sec = {}, q = {};
  rs.forEach(function (x) { const d = x.d; Object.keys(d.sec || {}).forEach(function (k) { const s = sec[k] || (sec[k] = { f: [], m: [], q: 0 }); s.f.push(d.sec[k].f); if (d.sec[k].m) s.m.push(d.sec[k].m); s.q = Math.max(s.q, d.sec[k].q); });
    Object.keys(d.q || {}).forEach(function (k) { const r = d.q[k][0]; if (!r) return; const o = q[k] || (q[k] = [0, 0]); o[1]++; if (r === 1) o[0]++; }); });
  const out = { n: rs.length, rf: median(rs.map(function (x) { return x.d.tot ? 100 * x.d.rf / x.d.tot : null; })), min: median(rs.map(function (x) { return x.d.min; })), tq: median(rs.map(function (x) { return x.d.tq; })), sec: {}, q: {} };
  Object.keys(sec).forEach(function (k) { const s = sec[k]; out.sec[k] = { f: Math.round(10 * s.f.reduce(function (a, b) { return a + b; }, 0) / s.f.length) / 10, m: median(s.m), q: s.q }; });
  Object.keys(q).forEach(function (k) { out.q[k] = Math.round(100 * q[k][0] / q[k][1]); });
  try { cache.put(ck, JSON.stringify(out), 600); } catch (e) { /* work it out next time */ }
  return out;
}
// each student's right-first-time % lesson by lesson (for the book's sidebar, the last-five line and "their usual")
function historyOf(cls, name) { return resultRows().filter(function (x) { return x.cls === cls && nameKey(x.name) === nameKey(name); }).map(function (x) { return { lesson: x.lesson, at: x.d.at, pct: x.d.tot ? Math.round(100 * x.d.rf / x.d.tot) : null }; }).sort(function (a, b) { return a.at - b.at; }); }
// the classes and students a member of staff can see, for the book's class and student lists and search
function rosterFor(w) {
  const own = classOwners(), acc = {}; accounts().forEach(function (a) { acc[a.u] = a.name || a.u; }); const ou = ownerUser(), lists = classLists(), out = [];
  let qf = []; try { qf = qfRows(); } catch (e) { qf = []; }
  const handed = {}; bookIndex().forEach(function (r) { if (String(r[8]).indexOf("In progress") === 0) return; const k = r[3] + "|" + nameKey(r[4]); (handed[k] = handed[k] || {})[r[5]] = Math.max((handed[k] || {})[r[5]] || 0, r[0]); });
  const pct = {}; resultRows().forEach(function (x) { const k = x.cls + "|" + nameKey(x.name); (pct[k] = pct[k] || {})[x.lesson] = x.d.tot ? Math.round(100 * x.d.rf / x.d.tot) : null; });
  Object.keys(lists).sort().forEach(function (c) { if (!maySee(w, c)) return; const ow = own[c] || ou;
    out.push({ cls: c, owner: ow, ownerName: ow === ou ? "Owner" : acc[ow] || ow, mine: ow === w.user || (w.role === "owner" && !own[c]),
      students: lists[c].map(function (n) { const k = c + "|" + nameKey(n), mine = qf.filter(function (x) { return x.cls === c && nameKey(x.name) === nameKey(n); });
        return { name: n, h: handed[k] || {}, p: pct[k] || {}, need: mine.filter(function (x) { return (x.kind === "fixans" || x.kind === "redoans") && x.status === "waiting" || x.kind === "reply" && x.status === "new" || x.kind === "skip" && x.status === "asked" || x.kind === "relearn" && (x.status === "stuck" || x.status === "guessed" || x.status === "retry"); }).length, wait: mine.filter(function (x) { return x.kind === "fix" && x.status === "open"; }).length }; }) }); });
  return out;
}
// one student's book for one unit: the latest hand-in of each lesson, in lesson order
function readBook(p) {
  const unit = String(p.unit || ""), cls = cleanCls(p.cls), name = cleanName(p.name), rows = bookIndex().filter(function (r) { return r[1] === unit && r[3] === cls && nameKey(r[4]) === nameKey(name); });
  let prog = {}; try { prog = rowStats(rows); } catch (e) { records().getSheetByName("Books").getDataRange().getValues().slice(1).forEach(function (r) { if (r[7]) prog[String(r[7])] = String(r[9] || ""); }); } // each chapter's progress (remembered for 6 hours)
  const draft = function (r) { return String(r[8]).indexOf("In progress") === 0; };
  const by = {}; rows.forEach(function (r) { const k = r[5]; if (!by[k]) by[k] = { n: 0, at: [] }; if (!draft(r)) { by[k].n++; by[k].at.push(r[0]); }
    const cur = by[k].row; if (!cur || (draft(cur) && !draft(r)) || (draft(cur) === draft(r) && r[0] > cur[0])) by[k].row = r; });
  let QF = []; try { QF = qfRows().filter(function (x) { return x.cls === cls && nameKey(x.name) === nameKey(name); }); } catch (e) { /* none yet */ }
  const num = function (l) { const m = String(l).match(/(\d+)\D*$/); return m ? +m[1] : 0; };
  const chapters = Object.keys(by).sort(function (a, b) { return num(a) - num(b); }).map(function (k) { const r = by[k].row;
    let html = ""; try { html = DriveApp.getFileById(r[7]).getBlob().getDataAsString(); } catch (e) { html = "<p>This chapter's file could not be opened.</p>"; }
    let stats = null; try { stats = prog[r[7]] ? JSON.parse(prog[r[7]]) : null; } catch (e) { stats = null; }
    const versions = rows.filter(function (x) { return x[5] === k && (!draft(x) || x === r); }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) {
      let st = null; try { st = prog[x[7]] ? JSON.parse(prog[x[7]]) : null; } catch (e) { st = null; } return { id: x[7], at: x[0], summary: x[8], draft: draft(x), stats: st }; });
    return { lesson: k, title: r[6], at: r[0], times: by[k].at.sort(), summary: r[8], html: html, stats: stats, id: r[7], versions: versions, qf: QF.filter(function (x) { return x.lesson === String(k).toUpperCase() && ["fb", "fix", "redo", "ok", "done", "fixans", "fixmark", "reply", "replyseen", "redoans", "relearn"].indexOf(x.kind) >= 0; }) }; }); // fixans: their later answer, shown under the question
  let redo = []; try { redo = redoRows().filter(function (r) { return r.cls === cls && nameKey(r.name) === nameKey(name) && r.status !== "replaced"; }); } catch (e) { /* none */ }
  const wh = p.key ? who(p) : null; let hist = [];
  if (wh) { chapters.forEach(function (c) { try { c.cs = classStats(cls, c.lesson); } catch (e) { c.cs = null; } }); try { hist = historyOf(cls, name); } catch (e) { hist = []; } } // class figures are for staff only
  return { ok: true, unit: unit, unitTitle: rows.length ? rows[0][2] : "", cls: cls, name: name, chapters: chapters, redo: redo, canSet: mayEdit(who(p), cls), hist: hist };
}

function readVersion(p) {
  const id = String(p.id || ""), row = bookIndex().filter(function (r) { return r[7] === id; })[0]; if (!row) return { ok: false, error: "id" };
  if (!maySee(who(p), row[3]) && !canView({ cls: row[3], name: row[4], code: p.code, pcode: p.pcode })) return { ok: false, error: "key" };
  let html = ""; try { html = DriveApp.getFileById(id).getBlob().getDataAsString(); } catch (e) { html = "<p>This hand-in's file could not be opened.</p>"; }
  return { ok: true, html: html };
}
// Run this once from the editor (select "setup", press Run) to give the script permission to use your Drive.
function setup() { folder(DriveApp.getRootFolder(), FOLDER_NAME); Logger.log("Ready. Now deploy it as a web app."); }


// ---------- Firebase Hosting: the lesson pages, served from Firebase so a whole school can open them at once ----------
// Your Drive folder "JW Maths lesson pages" stays the master copy. Every 10 minutes the script checks it; when there's a newer set,
// it copies the pages to https://jw-maths-live.web.app/pages/ . Lessons and the home page fetch from there, and from this script if that fails.
const FB_SITE = "jw-maths-live", FB_PAGES = "https://" + FB_SITE + ".web.app/pages/";
function setupFirebaseHosting() { // run this ONCE from the editor (pick it in the list at the top, then Run). It asks for permission the first time.
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "hostingCheck") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("hostingCheck").timeBased().everyMinutes(10).create();
  let db; try { db = firebaseDbSetup(); Logger.log("Live database: " + db); } catch (e) { Logger.log("Problem with the live database: " + (e.message || e)); return { ok: false, error: String(e.message || e) }; }
  PropertiesService.getScriptProperties().deleteProperty("HOSTED");
  const r = hostingCheck(); Logger.log(r.more ? "Started: " + r.done + " pages ready, " + r.left + " to go. It carries on by itself every minute." : r.ok ? "Done: the lesson pages are on " + FB_PAGES : "Problem: " + r.error); return r;
}
function copyLessonsNow() { // run this from the editor to copy the newest lessons to the lesson website straight away (and see how it went)
  const pr = PropertiesService.getScriptProperties(); pr.deleteProperty("HOSTING_BUSY"); pr.deleteProperty("HOSTED");
  const r = hostingCheck();
  Logger.log(r.more ? "Part done: " + r.done + " ready, " + r.left + " still to copy. It carries on by itself in a minute: no need to run this again." : r.ok ? "Done: every lesson is on the lesson website. Reload the Google Sites page." : "Problem: " + r.error);
  return r;
}
function hostingCheck() {
  try { forEachSchool(function () { autoAskDaily(); }); } catch (e) { /* the copy below carries on */ }
  try { companySweep(); } catch (e) { /* tomorrow */ }
  try { firebaseSchoolRules(); } catch (e) { PropertiesService.getScriptProperties().setProperty("HOSTED_ERR", "live database school rules: " + String(e.message || e).slice(0, 300)); }
  const pr = PropertiesService.getScriptProperties(), busy = +pr.getProperty("HOSTING_BUSY") || 0;
  if (Date.now() - busy < 7 * 60e3) return { ok: false, error: "already copying" }; // another copy is under way (a run that was cut off leaves this for 7 minutes)
  let f = null; const it = pagesFolder().getFilesByName("manifest.json"); while (it.hasNext()) { const x = it.next(); if (!f || x.getDateCreated() > f.getDateCreated()) f = x; }
  if (!f) return { ok: false, error: "no manifest.json in JW Maths lesson pages" };
  try { if (pr.getProperty("K_SET") !== keyTag()) firebaseKey(); } catch (e) { pr.setProperty("HOSTED_ERR", "live database key: " + String(e.message || e).slice(0, 300)); } // a changed teacher key reaches the live database too
  try { firebaseBoardRules(); } catch (e) { pr.setProperty("HOSTED_ERR", "live database board rules: " + String(e.message || e).slice(0, 300)); } // Live drawing on boards: once, by itself
  if (pr.getProperty("HOSTED") === f.getId()) return { ok: true, same: true };
  pr.setProperty("HOSTING_BUSY", String(Date.now()));
  try { const r = hostingDeploy(JSON.parse(f.getBlob().getDataAsString("UTF-8")));
    if (r.more) { pr.setProperty("HOSTED_ERR", ""); hostingSoon(); return { ok: true, more: true, done: r.done, left: r.left }; } // too much for one run: carry on in a minute
    pr.setProperties({ HOSTED: f.getId(), HOSTED_AT: new Date().toISOString(), HOSTED_ERR: "" }); return { ok: true, pages: r.n }; }
  catch (e) { pr.setProperty("HOSTED_ERR", String(e.message || e).slice(0, 500)); return { ok: false, error: String(e.message || e) }; }
  finally { pr.deleteProperty("HOSTING_BUSY"); }
}
// a big copy (every lesson changed at once) is done over several runs: each run stops well inside the script's 6-minute limit
function hostingSoon() { try { ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "hostingMore") ScriptApp.deleteTrigger(t); }); ScriptApp.newTrigger("hostingMore").timeBased().after(60 * 1000).create(); } catch (e) { /* the 10-minute check carries on anyway */ } }
function hostingMore() { ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "hostingMore") ScriptApp.deleteTrigger(t); }); hostingCheck(); }
function hostingDeploy(m) { // Firebase Hosting's own upload steps: a new version, its files (gzipped), finalise, release
  // (billed to and allowed by your Firebase project, jw-maths-live, where Hosting is switched on; not the script's hidden project)
  const t0 = Date.now(), BUDGET = 4 * 60e3, pr = PropertiesService.getScriptProperties();
  const api = "https://firebasehosting.googleapis.com/v1beta1/", site = "sites/" + FB_SITE, tok = ScriptApp.getOAuthToken();
  const call = function (method, url, body) {
    const r = UrlFetchApp.fetch(url, { method: method, contentType: "application/json", payload: body ? JSON.stringify(body) : "", headers: { Authorization: "Bearer " + tok, "X-Goog-User-Project": FB_SITE }, muteHttpExceptions: true });
    const c = r.getResponseCode(), t = r.getContentText(); if (c >= 300) throw new Error("Firebase said " + c + " to " + url.replace(api, "") + ": " + t.slice(0, 300)); return t ? JSON.parse(t) : {};
  };
  const hex = function (b) { return b.map(function (x) { return ("0" + ((x + 256) % 256).toString(16)).slice(-2); }).join(""); };
  const dir = pagesFolder(), files = {}, src = {};
  // each page's gzipped fingerprint is worked out once and kept: a page's version never changes, so later copies only read the new pages
  let known = {}; try { known = JSON.parse(pr.getProperty("HOSTED_HASHES") || "{}"); } catch (e) { known = {}; }
  const gzOf = function (bytes) { const z = Utilities.gzip(Utilities.newBlob(bytes)).getBytes(); return { z: z, h: hex(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, z)) }; };
  const pageBytes = function (id, x) { const it = dir.getFilesByName(id + " " + x.v + ".html"); if (!it.hasNext()) throw new Error("the Drive folder is missing " + id + " " + x.v + ".html"); return it.next().getBlob().getBytes(); };
  const ids = Object.keys(m.files || {}), keep = {}; let left = 0;
  ids.forEach(function (id) { const x = m.files[id], key = id + " " + x.v, path = "/pages/" + x.file; src[path] = { id: id, x: x, key: key };
    if (!known[key] && Date.now() - t0 < BUDGET) { const g = gzOf(pageBytes(id, x)); known[key] = g.h; src[path].z = g.z; }
    if (known[key]) { files[path] = known[key]; keep[key] = known[key]; } else left++; });
  pr.setProperty("HOSTED_HASHES", JSON.stringify(keep)); // only the current pages
  if (left) return { more: true, done: ids.length - left, left: left };
  const small = {};
  [["/pages/manifest.json", Utilities.newBlob(JSON.stringify(m)).getBytes()], ["/index.html", Utilities.newBlob('<!DOCTYPE html><html lang="en-GB"><meta charset="utf-8"><title>SucceedEd</title><p style="font-family:sans-serif">JW Maths lesson pages.</p></html>').getBytes()]]
    .forEach(function (p) { const g = gzOf(p[1]); files[p[0]] = g.h; small[g.h] = g.z; });
  const open = { "Access-Control-Allow-Origin": "*" };
  const v = call("post", api + site + "/versions", { config: { headers: [
    { glob: "/pages/*.html", headers: Object.assign({ "Cache-Control": "public, max-age=31536000, immutable" }, open) }, // a version's file never changes
    { glob: "/pages/manifest.json", headers: Object.assign({ "Cache-Control": "no-cache" }, open) } ] } });
  const pop = call("post", api + v.name + ":populateFiles", { files: files }), need = pop.uploadRequiredHashes || [], byHash = {};
  Object.keys(files).forEach(function (p) { byHash[files[p]] = p; });
  for (let i = 0; i < need.length; i++) { // Firebase keeps what was uploaded, so if this run stops early the next one only sends the rest
    if (Date.now() - t0 > BUDGET + 60e3) return { more: true, done: i, left: need.length - i };
    const h = need[i], p = byHash[h], s = src[p]; let z = small[h] || (s && s.z);
    if (!z && s) { const g = gzOf(pageBytes(s.id, s.x)); if (g.h !== h) { delete known[s.key]; pr.setProperty("HOSTED_HASHES", JSON.stringify(known)); throw new Error("a page changed while copying: it will be copied again next time"); } z = g.z; }
    const r = UrlFetchApp.fetch(pop.uploadUrl + "/" + h, { method: "post", contentType: "application/octet-stream", payload: z, headers: { Authorization: "Bearer " + tok, "X-Goog-User-Project": FB_SITE }, muteHttpExceptions: true });
    if (r.getResponseCode() >= 300) throw new Error("upload failed: " + r.getResponseCode() + " " + r.getContentText().slice(0, 200));
  }
  call("patch", api + v.name + "?update_mask=status", { status: "FINALIZED" });
  call("post", api + site + "/releases?versionName=" + encodeURIComponent(v.name));
  return { n: Object.keys(files).length };
}


// ---------- the live database (Firebase Realtime Database): who may read and write what ----------
// Students sign in anonymously; each one writes only their own records. The teacher is whoever has written the teacher key
// to t/<their id>; the key itself is kept in "k", which nobody can read (only this script sets it). These rules are set by this script.
const FB_DB = "https://jw-maths-live-default-rtdb.europe-west1.firebasedatabase.app";
function lessonRules(T) { // one lesson's live data: T says who counts as the teacher
  const me = "auth != null && auth.uid === $uid";
  return {
      ".read": T, ".write": T, // the teacher: everything in a lesson
      mon: { ".read": "auth != null" }, // what the teacher is doing (Live screens on, a board, revealed answers): every student reads it
      p: { $uid: { ".write": me } }, // each student: who they are and where they are in the lesson
      s: { $uid: { ".write": me } }, // their screen, while the teacher has Live screens open
      a: { $uid: { ".write": me, ".validate": "newData.isString() && newData.val().length < 100000" } }, // what they've answered
      fb: { $uid: { ".read": me } }, // the teacher's marking on their notepads
      ts: { $uid: { ".read": me } }, // what the teacher has set for them ("On my way", which board)
      bd: boardRules() // shared boards with Live drawing on: the lines as they're drawn
  };
}
// every school other than the first: its lessons under S/<school>/L, its key in ks/<school>, its teachers' claims in tk/<school>
function schoolRules() {
  const me = "auth != null && auth.uid === $uid", T = "auth != null && root.child('ks').child($sc).exists() && root.child('tk').child($sc).child(auth.uid).val() === root.child('ks').child($sc).val()";
  return { ks: { ".read": false, ".write": false },
    tk: { $sc: { $uid: { ".read": me, ".write": me + " && (!newData.exists() || (root.child('ks').child($sc).exists() && newData.val() === root.child('ks').child($sc).val()))" } } },
    S: { $sc: { L: { $lid: lessonRules(T) } } } };
}
function firebaseSchoolRules() { // ADDS the schools' part to the rules that are there now, changing nothing else (runs by itself from hostingCheck)
  const pr = PropertiesService.getScriptProperties(), want = schoolRules(), tag = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, JSON.stringify(want))).slice(0, 16);
  if (pr.getProperty("SB_RULES") === tag) return "school rules already there";
  if (Object.keys(schools()).length < 2) return "only one school"; // nothing to add until a second school exists
  const was = fbRest("get", "/.settings/rules.json"); let r;
  try { r = JSON.parse(was); } catch (e) { throw new Error("the live database rules have comments in them, so they weren't changed. Run firebaseDbSetup once from the editor."); }
  r.rules = r.rules || {}; let changed = false;
  Object.keys(want).forEach(function (k) { if (JSON.stringify(r.rules[k]) !== JSON.stringify(want[k])) { r.rules[k] = want[k]; changed = true; } });
  if (changed) { DriveApp.getRootFolder().createFile("JW Maths Firebase rules before " + Utilities.formatDate(new Date(), "Europe/London", "yyyy-MM-dd HH.mm") + ".json", was, "application/json"); fbRest("put", "/.settings/rules.json", JSON.stringify(r, null, 2)); }
  const all = schools(), was2 = SCH; Object.keys(all).forEach(function (sc) { if (sc === S1 || all[sc].deleted) return; useSchool(sc); const k = liveSecret(); try { fbRest("put", "/ks/" + sc + ".json", JSON.stringify(k)); } catch (e) { /* next time */ } }); useSchool(was2);
  pr.setProperty("SB_RULES", tag); return "school rules added";
}
function fbRules() {
  const me = "auth != null && auth.uid === $uid", T = "auth != null && root.child('k').exists() && root.child('t').child(auth.uid).val() === root.child('k').val()";
  return { rules: Object.assign({
    k: { ".read": false, ".write": false },
    t: { $uid: { ".read": me, ".write": me + " && (!newData.exists() || (root.child('k').exists() && newData.val() === root.child('k').val()))" } },
    L: { $lid: lessonRules(T) } }, Object.keys(schools()).length > 1 ? schoolRules() : {}) };
}
function boardRules() { // a board's lines: anyone signed in reads them (like mon); each student writes only their own
  const me = "auth != null && auth.uid === $uid", own = { ".write": me, ".validate": "newData.child('n').isString() && newData.child('n').val().length < 200" };
  return { $b: { ".read": "auth != null", u: { $uid: own }, c: { $uid: own } } };
}
function firebaseBoardRules() { // ADDS the board rules to the rules that are there now, changing nothing else (runs by itself from hostingCheck)
  const pr = PropertiesService.getScriptProperties(), want = boardRules(), tag = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, JSON.stringify(want))).slice(0, 16);
  if (pr.getProperty("BD_RULES") === tag) return "board rules already there";
  const was = fbRest("get", "/.settings/rules.json"); let r;
  try { r = JSON.parse(was); } catch (e) { throw new Error("the live database rules have comments in them, so they weren't changed. Run firebaseDbSetup once from the editor."); }
  const L = r && r.rules && r.rules.L, lid = L && Object.keys(L).find(function (k) { return k.charAt(0) === "$"; });
  if (!lid) throw new Error("the live database rules don't have the lesson part (L/$lid), so they weren't changed. Run firebaseDbSetup once from the editor.");
  if (JSON.stringify(L[lid].bd) !== JSON.stringify(want)) {
    DriveApp.getRootFolder().createFile("JW Maths Firebase rules before " + Utilities.formatDate(new Date(), "Europe/London", "yyyy-MM-dd HH.mm") + ".json", was, "application/json");
    L[lid].bd = want; fbRest("put", "/.settings/rules.json", JSON.stringify(r, null, 2));
  }
  pr.setProperty("BD_RULES", tag); return "board rules added";
}
function keyTag() { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, "jw|" + TEACHER_KEY)).slice(0, 16); }
function fbRest(method, path, body) {
  const r = UrlFetchApp.fetch(FB_DB + path + "?access_token=" + encodeURIComponent(ScriptApp.getOAuthToken()), { method: method, contentType: "application/json", payload: body === undefined ? "" : body, muteHttpExceptions: true });
  if (r.getResponseCode() >= 300) throw new Error("the live database said " + r.getResponseCode() + " to " + path + ": " + r.getContentText().slice(0, 300));
  return r.getContentText();
}
function firebaseKey() { fbRest("put", "/k.json", JSON.stringify(TEACHER_KEY)); PropertiesService.getScriptProperties().setProperty("K_SET", keyTag()); }
function firebaseDbSetup() { // keeps a copy of the rules that were there, then sets these
  const was = fbRest("get", "/.settings/rules.json"), want = JSON.stringify(fbRules(), null, 2);
  let same = false; try { same = JSON.stringify(JSON.parse(was)) === JSON.stringify(fbRules()); } catch (e) { /* the old rules had comments: different */ }
  firebaseKey();
  if (same) return "rules already up to date";
  DriveApp.getRootFolder().createFile("JW Maths Firebase rules before " + Utilities.formatDate(new Date(), "Europe/London", "yyyy-MM-dd HH.mm") + ".json", was, "application/json");
  fbRest("put", "/.settings/rules.json", want);
  return "rules updated (the old ones are saved in your Drive)";
}
function restoreFirebaseRules() { // if something goes wrong: puts back the rules saved before the last change
  let f = null; const it = DriveApp.getRootFolder().searchFiles("title contains 'JW Maths Firebase rules before'"); while (it.hasNext()) { const x = it.next(); if (!f || x.getDateCreated() > f.getDateCreated()) f = x; }
  if (!f) { Logger.log("No saved rules found."); return; }
  fbRest("put", "/.settings/rules.json", f.getBlob().getDataAsString()); Logger.log("Put back: " + f.getName());
}


// ---------- unit tests: each attempt a row in "Unit tests" (the question-by-question detail in the last column) ----------
const UT_HEAD = ["ID", "Finished", "Class", "Name", "Unit", "Unit name", "Attempt", "Score", "Out of", "Score at the time limit", "Seconds", "Calculator", "Details", "Steps"];
// "Steps": for each question [level, "s" stepped / "p" plain / "" no steps, 1 if fully right, the step first got wrong, question type]: what the student groups are worked out from
function utDg(v) { let a = []; try { a = JSON.parse(v || "[]"); } catch (e) { return []; } return Array.isArray(a) ? a : []; }
function utRows() {
  const sh = records().getSheetByName("Unit tests"); if (!sh || sh.getLastRow() < 2) return [];
  const head = sh.getRange(1, 14).getValue(); if (head !== "Steps") sh.getRange(1, 14).setValue("Steps"); // sheets made before the column existed
  const n = sh.getLastRow() - 1, a = sh.getRange(2, 1, n, 12).getValues(), st = sh.getRange(2, 14, n, 1).getValues(), out = []; // column 13 (each question in full) is only read for one attempt
  const v = a.map(function (r, i) { return r.concat(["", st[i][0]]); });
  v.forEach(function (r) { if (!r[0]) return; out.push({ id: String(r[0]), at: new Date(r[1]).getTime(), cls: cleanCls(r[2]), name: cleanName(r[3]), unit: String(r[4]), unitName: String(r[5]), attempt: +r[6] || 1, score: +r[7] || 0, max: +r[8] || 0, inTime: +r[9] || 0, secs: +r[10] || 0, calc: String(r[11]) === "yes", dg: utDg(r[13]) }); });
  return out;
}
function utSubmit(d) {
  if (!canRead(d) || d.key) return { ok: false, error: "code" };
  const cls = cleanCls(d.cls), name = cleanName(d.name), unit = clean(d.unit, 12); if (!name || !unit) return { ok: false };
  const items = (Array.isArray(d.items) ? d.items : []).slice(0, 30).map(function (x) { return { l: clean(x.l, 10), o: x.o === undefined || x.o === null || x.o === "" || isNaN(+x.o) ? undefined : +x.o, s: String(x.s || "").slice(0, 70), lv: clean(x.lv, 8), v: x.v === "s" || x.v === "p" ? x.v : "", m: +x.m || 0, got: +x.got || 0, q: String(x.q || "").slice(0, 400), a: (x.a || []).slice(0, 6).map(function (v) { return String(v).slice(0, 40); }), r: (x.r || []).slice(0, 6).map(function (v) { return String(v).slice(0, 40); }) }; });
  const dg = (Array.isArray(d.dg) ? d.dg : []).slice(0, 30).map(function (x) { x = Array.isArray(x) ? x : []; return [clean(x[0], 8), x[1] === "s" || x[1] === "p" ? x[1] : "", x[2] ? 1 : 0, String(x[3] || "").slice(0, 60), String(x[4] || "").slice(0, 80)]; });
  const max = items.reduce(function (a, x) { return a + x.m; }, 0), score = Math.min(max, items.reduce(function (a, x) { return a + Math.min(x.got, x.m); }, 0)), inTime = Math.min(score, Math.max(0, +d.inTime || 0));
  const lock = LockService.getScriptLock(); if (!lock.tryLock(10000)) return { ok: false, error: "busy" };
  let tid = "";
  try { const sh = sheetOf("Unit tests", UT_HEAD), n = utRows().filter(function (r) { return r.cls === cls && nameKey(r.name) === nameKey(name) && r.unit === unit; }).length + 1; tid = newId();
    sh.appendRow([tid, new Date(), cls, name, unit, clean(d.unitName, 80), n, score, max, inTime, Math.max(0, Math.round(+d.secs || 0)), d.calc ? "yes" : "no", JSON.stringify(items).slice(0, 45000), JSON.stringify(dg)]);
    mastSafe(function () { mastAdd(cls, name, mastFromTest(tid, Date.now(), items), name); });
    mastSafe(function () { gapFromTest(cls, name, items, Date.now()); });
    return { ok: true, attempt: n }; } finally { lock.releaseLock(); }
}
function utList(p) { const w = who(p); if (!w) return { ok: false, error: "key" }; let voids = []; try { voids = voidRows().filter(function (r) { return maySee(w, r.cls); }); } catch (e) { voids = []; }
  return { ok: true, rows: utRows().filter(function (r) { return maySee(w, r.cls); }), voids: voids }; }
// unit tests that stopped because the student left them (another tab or app, the lid, full screen, split screen, refreshing): when, why and how far they got. No score.
// ---------- the sign-in record: when each student signed in, came back (already signed in), opened a lesson and closed it (server time) ----------
const VISIT_HEAD = ["When", "Class", "Name", "What", "Lesson", "Minutes"];
function visit(cls, name, what, lesson, mins) { // "Came back" and "Opened lesson" at most once every 20 minutes per student (and lesson)
  if (what === "Came back" || what === "Opened lesson") { const c = scache(), k = "vis:" + what.charAt(0) + ":" + cls + "|" + nameKey(name) + "|" + (lesson || ""); if (c.get(k)) return; c.put(k, "1", 1200); }
  sheetOf("Sign-ins", VISIT_HEAD).appendRow([new Date(), cls, name, what, lesson || "", mins === "" || mins === undefined ? "" : Math.max(0, Math.round(mins))]); }
function visitRows(p) { const w = who(p); if (!w) return { ok: false, error: "key" }; let rows = [];
  try { rows = rowsOf("Sign-ins", VISIT_HEAD).filter(function (r) { return maySee(w, cleanCls(r[1])); }).map(function (r) { return { at: new Date(r[0]).getTime(), cls: cleanCls(r[1]), name: String(r[2]), what: String(r[3]), lesson: String(r[4]), mins: r[5] === "" ? null : +r[5] }; }); } catch (e) { rows = []; }
  return { ok: true, rows: rows, settings: settings(), holidays: holidays() }; }
const VOID_HEAD = ["ID", "Stopped", "Class", "Name", "Unit", "Unit name", "Why", "Got to question", "Answered", "Questions", "Seconds", "Started"];
function utVoid(d) {
  if (!canRead(d) || d.key) return { ok: false, error: "code" };
  const cls = cleanCls(d.cls), name = cleanName(d.name), unit = clean(d.unit, 12); if (!name || !unit) return { ok: false };
  const started = +d.started || 0, lock = LockService.getScriptLock(); if (!lock.tryLock(10000)) return { ok: false, error: "busy" };
  try { const sh = sheetOf("Test voids", VOID_HEAD);
    if (started && voidRows().some(function (r) { return r.cls === cls && nameKey(r.name) === nameKey(name) && r.unit === unit && r.started === started; })) return { ok: true, dup: true }; // sent twice
    sh.appendRow([newId(), new Date(), cls, name, unit, clean(d.unitName, 80), String(d.why || "").slice(0, 80), Math.max(0, +d.reached || 0), Math.max(0, +d.answered || 0), Math.max(0, +d.of || 0), Math.max(0, Math.round(+d.secs || 0)), started ? new Date(started) : ""]);
    return { ok: true }; } finally { lock.releaseLock(); }
}
function voidRows() { return rowsOf("Test voids", VOID_HEAD).map(function (r) { return { id: String(r[0]), at: r[1] instanceof Date ? r[1].getTime() : +r[1] || 0, cls: cleanCls(r[2]), name: String(r[3]), unit: String(r[4]), unitName: String(r[5]), why: String(r[6]), reached: +r[7] || 0, answered: +r[8] || 0, of: +r[9] || 0, secs: +r[10] || 0, started: r[11] instanceof Date ? r[11].getTime() : +r[11] || 0 }; }); }
function utOne(p) {
  const sh = records().getSheetByName("Unit tests"); if (!sh) return { ok: false, error: "id" };
  const v = sh.getRange(2, 1, Math.max(1, sh.getLastRow() - 1), 13).getValues(); let row = null; for (let i = 0; i < v.length; i++) if (String(v[i][0]) === String(p.id)) row = v[i];
  if (!row) return { ok: false, error: "id" };
  const w = who(p); if (!maySee(w, row[2]) && !canView({ cls: row[2], name: row[3], code: p.code, pcode: p.pcode })) return { ok: false, error: "key" };
  let items = []; try { items = JSON.parse(row[12] || "[]"); } catch (e) { /* damaged */ } return { ok: true, items: items };
}

// ---------- MASTERY: one record of each student's strengths and weaknesses, objective by objective ----------
// Every piece of evidence about a student on an objective (classwork, exit tickets, the teacher's marks, unit tests, Revise,
// Relearn, Fix it, the teacher's own judgement) goes through mastAdd into "Mastery evidence", and is never changed: that sheet is the history.
// One function, mastApply, turns the evidence into a status. "Mastery" keeps each student's current status per objective, every change of status
// and how it was reached, so screens read it quickly; it can always be rebuilt from the evidence (mastRebuild).
// An objective is a lesson and its L.O. number: "U14-L10#1". "#0" is the lesson as a whole (a question that isn't tied to one L.O.).
// Statuses: none (not checked yet), needs (needs work), developing, improving (was needs work, getting better), secure.
const MEV_HEAD = ["When", "Student ID", "Class", "Name", "Objective", "Source", "Right", "Out of", "Ref", "Detail", "By"];
const MST_HEAD = ["Student ID", "Class", "Name", "Objective", "Title", "Status", "Score", "Flagged", "Due", "Updated", "State"];
const MAST = {
  w: { lesson: 1, exitB: 1, exit: 2, marked: 2, fix: 2, test: 3, check: 2, relearn: 1.5, revise: 0.5, teacher: 4 }, // how much each kind of evidence counts
  indep: { exit: 1, marked: 1, fix: 1, test: 1, check: 1, teacher: 1 }, // checks the student can't mark for themselves (check: Revise's fresh questions, marked by the computer)
  half: 60 * 864e5, // evidence counts half as much 60 days before the newest evidence
  secure: 0.75, needs: 0.5, // score at or above: secure; below: needs work
  gap: 7 * 864e5 // a gap (needs work) only closes with an independent check at least this long after it was flagged; Revise "Got it" sets a check this long ahead
};
function mastObj(lesson, k, o) { // which objective a question key belongs to
  lesson = String(lesson || "").toUpperCase(); if (!lesson) return ""; if (o !== undefined && o !== null && o !== "" && !isNaN(+o)) return lesson + "#" + Math.max(0, Math.round(+o));
  const m = /^(?:a|prob|exA|exB|mc|peer|hinge|cc)(\d+)/.exec(String(k || "")); return lesson + "#" + (m ? +m[1] + 1 : 0); }
function mastNew() { return { act: {}, st: "none", s: null, flag: 0, due: 0, res: 0, hist: [] }; }
function mastScore(S) {
  const a = S.act, refs = Object.keys(a); let latest = 0, num = 0, den = 0; refs.forEach(function (r) { latest = Math.max(latest, a[r][0]); });
  refs.forEach(function (r) { const e = a[r]; if (!(e[3] > 0)) return; const w = (MAST.w[e[1]] || 1) * Math.pow(0.5, (latest - e[0]) / MAST.half); num += w * Math.min(1, e[2] / e[3]); den += w; });
  return den ? num / den : null; }
// one more piece of evidence (ev: {t, src, right, out, ref}): the same ref again replaces the earlier one (a later hand-in of the same lesson, a mark changed)
function mastApply(S, ev) {
  S.act[ev.ref] = [ev.t, ev.src, ev.right, ev.out];
  const s = mastScore(S), was = S.st || "none"; let st;
  if (ev.src === "teacher" && ev.out > 0) st = ev.right >= ev.out ? "secure" : "needs"; // the teacher's own judgement decides, there and then (later evidence can move it again)
  else if (s === null) st = "none";
  else if (s < MAST.needs) st = "needs";
  else if (S.flag) { // a gap is open: it closes only when they're secure again AND an independent check, a week or more after the gap was flagged, was right
    const late = Object.keys(S.act).some(function (r) { const e = S.act[r]; return MAST.indep[e[1]] && e[3] > 0 && e[2] / e[3] >= MAST.secure && e[0] >= S.flag + MAST.gap; });
    st = s >= MAST.secure && late ? "secure" : "improving"; }
  else st = s >= MAST.secure ? "secure" : "developing";
  if (st === "needs") { if (!S.flag) S.flag = ev.t; S.due = 0; }
  if (st === "improving" && was !== "improving") S.due = ev.t + MAST.gap; // check it again a week on
  if (st === "secure" && S.flag) { S.res = ev.t; S.flag = 0; S.due = 0; } // resolved
  S.s = s === null ? null : Math.round(s * 100) / 100;
  if (st !== was) S.hist.push([ev.t, st, ev.src, S.s]);
  S.st = st; return S; }
function mastSid(cls, name) { let id = ""; try { id = sidOf(cls, name); } catch (e) { id = ""; } return id || (cleanCls(cls) + "|" + nameKey(name)); }
// evs: [{obj, src, right, out, ref, t, detail, title}] for one student. by: who (the teacher's username, or the student)
function mastAdd(cls, name, evs, by) {
  cls = cleanCls(cls); name = cleanName(name); evs = (evs || []).filter(function (e) { return e && e.obj && e.src && e.ref && isFinite(+e.out); }); if (!name || !evs.length) return 0;
  const sid = mastSid(cls, name), now = Date.now();
  evs.forEach(function (e) { e.t = +e.t || now; e.right = Math.max(0, +e.right || 0); e.out = Math.max(0, +e.out || 0); });
  evs.sort(function (a, b) { return a.t - b.t; });
  const rows = evs.map(function (e) { return [new Date(e.t), sid, cls, name, e.obj, e.src, e.right, e.out, String(e.ref).slice(0, 80), String(e.detail || "").slice(0, 200), String(by || "").slice(0, 40)]; });
  const ev = sheetOf("Mastery evidence", MEV_HEAD); ev.getRange(ev.getLastRow() + 1, 1, rows.length, MEV_HEAD.length).setValues(rows);
  const L = LockService.getScriptLock(), had = L.hasLock(); if (!had && !L.tryLock(15000)) { propSet("MDIRTY:" + sid, "1"); return rows.length; } // busy: worked out next time it's read
  try { const T = mastLoad(sid), titles = {}; evs.forEach(function (e) { if (e.title) titles[e.obj] = String(e.title).slice(0, 160); });
    evs.forEach(function (e) { const r = T.rows[e.obj] || (T.rows[e.obj] = { at: 0, S: mastNew(), title: "" }); mastApply(r.S, e); r.dirty = 1; if (titles[e.obj] && !r.title) r.title = titles[e.obj]; });
    mastSave(T, sid, cls, name); } finally { if (!had) L.releaseLock(); }
  return rows.length; }
// one student's rows of "Mastery" (found with a text search on the Student ID, so the whole sheet isn't read)
function mastLoad(sid) {
  const sh = sheetOf("Mastery", MST_HEAD), T = { sh: sh, rows: {} }; if (sh.getLastRow() < 2) return T;
  sh.getRange(2, 1, sh.getLastRow() - 1, 1).createTextFinder(sid).matchEntireCell(true).findAll().forEach(function (c) { const i = c.getRow(), v = sh.getRange(i, 1, 1, MST_HEAD.length).getValues()[0];
    let S = null; try { S = JSON.parse(String(v[10] || "")); } catch (e) { S = null; } if (!S || !S.act) return; T.rows[String(v[3])] = { at: i, S: S, title: String(v[4] || "") }; });
  return T; }
function mastSave(T, sid, cls, name) {
  const add = [], now = new Date(), line = function (o, r) { return [sid, cls, name, o, r.title || "", r.S.st, r.S.s === null ? "" : r.S.s, r.S.flag ? new Date(r.S.flag) : "", r.S.due ? new Date(r.S.due) : "", now, JSON.stringify(r.S).slice(0, 49000)]; };
  Object.keys(T.rows).forEach(function (o) { const r = T.rows[o]; if (!r.dirty) return; if (r.at) T.sh.getRange(r.at, 1, 1, MST_HEAD.length).setValues([line(o, r)]); else add.push(line(o, r)); });
  if (add.length) T.sh.getRange(T.sh.getLastRow() + 1, 1, add.length, MST_HEAD.length).setValues(add); }
function mastEvRows(sid) { // one student's evidence, oldest first
  const sh = sheetOf("Mastery evidence", MEV_HEAD); if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 2, sh.getLastRow() - 1, 1).createTextFinder(sid).matchEntireCell(true).findAll().map(function (c) { const v = sh.getRange(c.getRow(), 1, 1, MEV_HEAD.length).getValues()[0];
    return { t: new Date(v[0]).getTime(), sid: String(v[1]), cls: cleanCls(v[2]), name: cleanName(v[3]), obj: String(v[4]), src: String(v[5]), right: +v[6] || 0, out: +v[7] || 0, ref: String(v[8]), detail: String(v[9] || ""), by: String(v[10] || "") }; })
    .sort(function (a, b) { return a.t - b.t; }); }
// rebuild one student's statuses from their evidence (after a busy moment, or when the rules change)
function mastRebuildStudent(sid) {
  const ev = mastEvRows(sid); if (!ev.length) { propDel("MDIRTY:" + sid); return 0; }
  const T = mastLoad(sid), cls = ev[ev.length - 1].cls, name = ev[ev.length - 1].name;
  Object.keys(T.rows).forEach(function (o) { T.rows[o].S = mastNew(); T.rows[o].dirty = 1; });
  ev.forEach(function (e) { const r = T.rows[e.obj] || (T.rows[e.obj] = { at: 0, S: mastNew(), title: "" }); mastApply(r.S, e); r.dirty = 1; });
  mastSave(T, sid, cls, name); propDel("MDIRTY:" + sid); return ev.length; }
function propDel(name) { const k = pk(name); PropertiesService.getScriptProperties().deleteProperty(k); delete PROP_SEEN[k]; }
// what screens read: a student's objectives (dirty ones worked out first)
function mastRows(sid, full) {
  if (propGet("MDIRTY:" + sid)) { const L = LockService.getScriptLock(); if (L.tryLock(15000)) { try { mastRebuildStudent(sid); } finally { L.releaseLock(); } } }
  const T = mastLoad(sid), now = Date.now();
  return Object.keys(T.rows).sort().map(function (o) { const r = T.rows[o], S = r.S, by = {};
    Object.keys(S.act).forEach(function (k) { const e = S.act[k]; if (!(e[3] > 0)) return; const b = by[e[1]] || (by[e[1]] = [0, 0, 0, 0]); b[0] += e[2]; b[1] += e[3]; b[2]++; b[3] = Math.max(b[3], e[0]); });
    let nd = 0; (S.hist || []).forEach(function (h) { if (h[1] === "needs") nd = Math.max(nd, h[0]); }); // when it last became "needs work": Revise's "Got it" from before then no longer counts
    const x = { o: o, title: r.title, st: S.st, s: S.s, flag: S.flag || 0, due: S.due || 0, over: S.st === "improving" && S.due && S.due <= now ? 1 : 0, res: S.res || 0, nd: nd, by: by };
    if (full) x.hist = S.hist; return x; }); }
// the evidence each status rests on, for the profile page (one student, newest last)
function mastEvidence(sid) { return mastEvRows(sid).map(function (e) { return { t: e.t, o: e.obj, src: e.src, right: e.right, out: e.out, ref: e.ref, d: e.detail, by: e.by }; }); }

// ---- the writers: each turns what happened into evidence ----
// a hand-in: classwork per L.O. (activity, problem solving, practice), exit ticket A and B question by question
function mastFromStats(cls, name, lesson, stats, at) {
  lesson = String(lesson || "").toUpperCase(); if (!stats || !lesson) return [];
  const per = {}, evs = [], heads = (stats.los || []).map(function (o) { return o && o.head; });
  (stats.qs || []).forEach(function (x) { if (!x || !x.k) return; const k = String(x.k); if (!/^(a\d|prob\d|tp-)/.test(k)) return; const r = +x.r; if (r < 1 || r > 3) return;
    const o = mastObj(lesson, k, x.o), p = per[o] || (per[o] = [0, 0, 0, 0, 0]); p[0] += r === 1 ? 1 : r === 2 ? 0.5 : 0; p[1]++; p[r + 1]++; });
  Object.keys(per).forEach(function (o) { const p = per[o], n = +o.split("#")[1]; evs.push({ obj: o, src: "lesson", right: p[0], out: p[1], ref: "H:" + o, t: at, title: heads[n - 1] || "", detail: p[2] + " right first time, " + p[3] + " after more tries, " + p[4] + " not yet" }); });
  (stats.exit || []).forEach(function (x, i) { const r = +x.res; if (r < 1 || r > 3) return; const o = lesson + "#" + (+x.lo || i + 1);
    evs.push({ obj: o, src: "exit", right: r === 1 ? 1 : r === 2 ? 0.5 : 0, out: 1, ref: "E:" + lesson + ":exA" + ((+x.lo || i + 1) - 1), t: at, title: heads[(+x.lo || i + 1) - 1] || "", detail: "Exit ticket A: " + (r === 1 ? "right" : r === 2 ? "right after another try" : "not yet") + (x.conf ? " (confidence " + x.conf + ")" : "") }); });
  (stats.exitB || []).forEach(function (x) { const r = +x.res; if (r < 1 || r > 3) return; const o = lesson + "#" + (+x.lo || 1);
    evs.push({ obj: o, src: "exitB", right: r === 1 ? 1 : r === 2 ? 0.5 : 0, out: 1, ref: "E:" + lesson + ":exB" + ((+x.lo || 1) - 1), t: at, detail: "Exit ticket B: " + (r === 1 ? "right" : r === 2 ? "right after another try" : "not yet") }); });
  return evs; }
// a unit test attempt: each objective's marks
function mastFromTest(id, at, items) {
  const per = {}; (items || []).forEach(function (x) { if (!x || !x.l || x.l === "X") return; let o = x.o;
    if (o === undefined || o === null || o === "") { const m = /^(\d+)-(green|yellow|red)-\d+$/.exec(String(x.s || "")); o = m ? +m[1] + 1 : 0; }
    const ob = mastObj(x.l, "", o), p = per[ob] || (per[ob] = [0, 0, 0]); p[0] += Math.min(+x.got || 0, +x.m || 0); p[1] += +x.m || 0; p[2]++; });
  return Object.keys(per).filter(function (o) { return per[o][1] > 0; }).map(function (o) { const p = per[o]; return { obj: o, src: "test", right: p[0], out: p[1], ref: "T:" + id + ":" + o, t: at, detail: "Unit test: " + p[0] + " of " + p[1] + " marks (" + p[2] + " question" + (p[2] === 1 ? "" : "s") + ")" }; }); }
function mastSafe(fn) { try { return fn(); } catch (e) { try { logError({ msg: "Mastery: " + (e && e.message), where: "Code.gs" }); } catch (x) { /* nothing more to do */ } return null; } }

// ---- the readers ----
function masteryGet(p) { // a student's objectives: the student (Revise), their parent, or staff who may see the class (with history and evidence)
  if (!canView(p)) return { ok: false, error: p.key ? "key" : "code" };
  const cls = cleanCls(p.cls), name = cleanName(p.name), sid = mastSid(cls, name), staff = !!p.key && !!who(p);
  return { ok: true, sid: sid, rows: mastRows(sid, staff), ev: staff && p.ev ? mastEvidence(sid) : undefined, rules: { secure: MAST.secure, needs: MAST.needs, gapDays: MAST.gap / 864e5 } }; }
function masteryClass(p) { // a class at a glance: every student's count of each status, and what needs work
  const w = who(p), cls = cleanCls(p.cls); if (!maySee(w, cls)) return { ok: false, error: "key" };
  const kids = classRows().filter(function (r) { return r.cls === cls; }), ids = {}; kids.forEach(function (r) { ids[r.id || (cls + "|" + nameKey(r.name))] = r.name; });
  const sh = sheetOf("Mastery", MST_HEAD), out = {}, now = Date.now(); Object.keys(ids).forEach(function (id) { out[id] = { name: ids[id], n: { none: 0, needs: 0, developing: 0, improving: 0, secure: 0 }, over: 0, needs: [], o: {} }; });
  if (sh.getLastRow() >= 2) sh.getRange(2, 1, sh.getLastRow() - 1, 9).getValues().forEach(function (v) { const x = out[String(v[0])]; if (!x) return; const st = String(v[5]) || "none"; x.n[st] = (x.n[st] || 0) + 1;
    const ov = st === "improving" && v[8] && new Date(v[8]).getTime() <= now ? 1 : 0; if (st === "needs") x.needs.push(String(v[3])); if (ov) x.over++;
    x.o[String(v[3])] = [st, v[6] === "" ? null : +v[6], ov, v[7] ? new Date(v[7]).getTime() : 0]; }); // each objective: status, score, check overdue, when flagged (the class grid)
  return { ok: true, cls: cls, students: Object.keys(out).map(function (id) { return Object.assign({ sid: id }, out[id]); }) }; }
function masteryCheck(d) { // Revise's check on an objective that's due: fresh questions from the unit test bank, marked by the computer
  if (!canRead(d) || d.key) return { ok: false, error: "code" };
  const cls = cleanCls(d.cls), name = cleanName(d.name), o = String(d.o || "").toUpperCase().replace(/[^\w\-#]/g, "").slice(0, 20), max = Math.max(0, Math.min(20, +d.max || 0)), got = Math.max(0, Math.min(max, +d.got || 0));
  if (!name || !/^[A-Z0-9-]+#\d+$/.test(o) || !max) return { ok: false, error: "empty" };
  mastAdd(cls, name, [{ obj: o, src: "check", right: got, out: max, ref: "C:" + o + ":" + Date.now(), detail: "Revise check: " + got + " of " + max + " marks (fresh questions, marked by the computer)" + (d.q ? " · " + String(d.q).slice(0, 120) : "") }], name);
  return { ok: true, rows: mastRows(mastSid(cls, name), false) }; }
function masteryJudge(d) { // the teacher's own judgement on one objective: secure, needs work, or "" to take it back
  const w = who(d), cls = cleanCls(d.cls), name = cleanName(d.name), o = String(d.o || "").toUpperCase().replace(/[^\w\-#]/g, "").slice(0, 20);
  if (!mayEdit(w, cls)) return { ok: false, error: "key" }; if (!name || !/^[A-Z0-9-]+#\d+$/.test(o)) return { ok: false, error: "empty" };
  const v = d.v === "secure" ? 1 : d.v === "needs" ? 0 : null, note = String(d.note || "").slice(0, 200);
  mastAdd(cls, name, [{ obj: o, src: "teacher", right: v === 1 ? 1 : 0, out: v === null ? 0 : 1, ref: "J:" + o, detail: v === null ? "Teacher's judgement taken back" : (v ? "Teacher: secure" : "Teacher: needs work") + (note ? " · " + note : "") }], w.user || "owner");
  return { ok: true, rows: mastRows(mastSid(cls, name), true) }; }
// once: evidence from everything recorded before the mastery record existed, then every status worked out. Owner only; run again with force to start over.
function masteryBackfill(d) {
  if (!isOwner(d)) return { ok: false, error: "key" };
  const ev = sheetOf("Mastery evidence", MEV_HEAD), ms = sheetOf("Mastery", MST_HEAD);
  if (ev.getLastRow() > 1 && !d.force) return { ok: false, error: "done", rows: ev.getLastRow() - 1 };
  if (d.force) { ev.clearContents(); ev.appendRow(MEV_HEAD); }
  ms.clearContents(); ms.appendRow(MST_HEAD);
  const by = {}, add = function (cls, name, e) { if (!e) return; const k = cleanCls(cls) + "|" + nameKey(name); (by[k] = by[k] || { cls: cleanCls(cls), name: cleanName(name), evs: [] }).evs.push(e); };
  resultRows().forEach(function (x) { const q = (x.d && x.d.q) || {}, qs = Object.keys(q).map(function (k) { return { k: k, r: q[k][0], o: q[k][3] }; });
    mastFromStats(x.cls, x.name, x.lesson, { qs: qs, exit: [], exitB: [] }, x.d.at).forEach(function (e) { add(x.cls, x.name, e); });
    Object.keys(q).forEach(function (k) { const m = /^ex([AB])(\d+)$/.exec(k), r = +q[k][0]; if (!m || r < 1 || r > 3) return;
      add(x.cls, x.name, { obj: x.lesson.toUpperCase() + "#" + (+m[2] + 1), src: m[1] === "A" ? "exit" : "exitB", right: r === 1 ? 1 : r === 2 ? 0.5 : 0, out: 1, ref: "E:" + x.lesson.toUpperCase() + ":ex" + m[1] + m[2], t: x.d.at, detail: "Exit ticket " + m[1] + " (from earlier records)" }); }); });
  const ut = records().getSheetByName("Unit tests");
  if (ut && ut.getLastRow() > 1) ut.getRange(2, 1, ut.getLastRow() - 1, 13).getValues().forEach(function (r) { if (!r[0]) return; let items = []; try { items = JSON.parse(r[12] || "[]"); } catch (e) { items = []; }
    mastFromTest(String(r[0]), new Date(r[1]).getTime(), items).forEach(function (e) { add(r[2], r[3], e); }); });
  revRows().forEach(function (r) { add(r.cls, r.name, { obj: mastObj(r.lesson, r.k), src: "revise", right: r.st === "got" ? 1 : 0, out: 1, ref: "R:" + String(r.lesson).toUpperCase() + ":" + r.k, t: r.at, detail: r.st === "got" ? "Revise: got it" : "Revise: not yet" }); });
  qfRows().forEach(function (x) { if (x.kind === "relearn" && ["done", "stuck", "guessed"].indexOf(x.status) >= 0) add(x.cls, x.name, { obj: mastObj(x.lesson, x.k.split("~")[0]), src: "relearn", right: x.status === "done" ? 1 : 0, out: 1, ref: "L:" + x.lesson + ":" + x.k.split("~")[0], t: x.at, detail: "Relearn: " + (x.status === "done" ? "done (3 right in a row)" : x.status === "stuck" ? "still stuck" : "guessed") });
    if (x.kind === "fixmark" && (x.status === "right" || x.status === "wrong")) add(x.cls, x.name, { obj: mastObj(x.lesson, x.k.split("~")[0]), src: "fix", right: x.status === "right" ? 1 : 0, out: 1, ref: "F:" + x.lesson + ":" + x.k.split("~")[0], t: x.at, detail: "Fix it, marked " + x.status }); });
  rowsOf("Marks", MARK_HEAD).forEach(function (r) { const key = String(r[3]), v = +r[4], lesson = String(r[2]).toUpperCase(), ex = /^ex([AB])(\d+)$/.exec(key);
    add(r[0], r[1], { obj: mastObj(lesson, key), src: ex ? (ex[1] === "A" ? "exit" : "exitB") : "marked", right: v ? 1 : 0, out: 1, ref: (ex ? "E:" : "M:") + lesson + ":" + key, t: r[6] ? new Date(r[6]).getTime() : Date.now(), detail: "Marked by the teacher: " + (v ? "pass" : "not yet") }); });
  let n = 0; Object.keys(by).forEach(function (k) { const g = by[k]; n += mastAdd(g.cls, g.name, g.evs, "earlier records"); });
  return { ok: true, evidence: n, students: Object.keys(by).length }; }
function masteryRebuild(d) { // the rules changed: every status worked out again from the evidence
  if (!isOwner(d)) return { ok: false, error: "key" };
  const ev = sheetOf("Mastery evidence", MEV_HEAD); if (ev.getLastRow() < 2) return { ok: true, students: 0 };
  const ids = {}; ev.getRange(2, 2, ev.getLastRow() - 1, 1).getValues().forEach(function (r) { if (r[0]) ids[String(r[0])] = 1; });
  const ms = sheetOf("Mastery", MST_HEAD); ms.clearContents(); ms.appendRow(MST_HEAD);
  Object.keys(ids).forEach(function (id) { mastRebuildStudent(id); }); return { ok: true, students: Object.keys(ids).length }; }

// ======================= Mind the Gap =======================
// Each student's list of subtopics (objectives, "U5-L8#1") to work on, with the level they're working at.
// Added by: a Do Now or exit ticket A question wrong (starts at Expected, but two failed tries at Expected drop it to Emerging),
// a unit test question wrong (starts at that question's level), and a weak lesson section (green, yellow or red: under the class's
// "right first time" or "answered" percentage; a section only adds when it's at or below the student's target level).
// Taken off by: a good yellow after a weak green (same lesson), exit ticket B right (for an exit-ticket reason), or the student,
// once the subtopic has reached their target level. 5 right in a row in Mind the Gap reaches the level and moves them up.
const GAP_UNITS = ["U5"]; // the units Mind the Gap has questions for (a trial: Unit 5 first)
const GAP_HEAD = ["Student ID", "Class", "Name", "Objective", "In", "Level", "Reached", "Reasons", "Updated", "State"];
const GT_HEAD = ["Class", "Name", "Target", "Updated", "By"];
const GAP_LV = ["Emerging", "Expected", "Exceeding"];
function gapOn(o) { const m = /^U(\d+)-L\d+#[1-9]\d*$/.exec(String(o || "")); return !!m && GAP_UNITS.indexOf("U" + m[1]) >= 0; }
function gapThr(cls) { const r = ruleOf(cls); return { f: r.gapF, d: r.gapD }; }
function gapTargets(cls) { const o = {}; rowsOf("Gap targets", GT_HEAD).forEach(function (r) { if (cleanCls(r[0]) === cleanCls(cls)) o[nameKey(r[1])] = Math.max(0, Math.min(2, +r[2] || 0)); }); return o; }
function gapTarget(cls, name) { const t = gapTargets(cls)[nameKey(name)]; return t === undefined ? 1 : t; } // Expected unless the teacher says otherwise
function gapCategory(cls, name) { const e = extras()[cleanCls(cls) + "|" + nameKey(name)]; const lv = e && e.level !== null && e.level !== undefined && e.level !== "" ? +e.level : ruleOf(cls).level; return lv; }
function gapNew() { return { in: 0, why: {}, lv: 0, got: 0, prov: 0, tries: 0, run: 0, typ: {}, seen: [], n: 0, ok: 0, rm: 0, at: 0, hist: [] }; }
// a reason to work on it, starting at level lv (0-2); prov: a starting guess (Do Now, exit ticket); up: type refs to weight up first
function gapEnter(S, why, lv, prov, up, t, lesson) {
  if (!S.in) { S.in = 1; S.why = {}; S.lv = lv; S.got = lv; S.prov = prov ? 1 : 0; S.tries = 0; S.run = 0; S.typ = {}; S.rm = 0; S.hist.push([t, "in", why, lv]); }
  else if (lv < S.lv) { S.lv = lv; S.got = Math.min(S.got, lv); S.prov = prov ? 1 : 0; S.tries = 0; S.run = 0; S.hist.push([t, "down", why, lv]); }
  S.why[why] = lesson || 1; S.up = (S.up || []).concat(up || []).slice(-12); S.at = t; return S; }
function gapLeave(S, why, t) { if (!S.in || !S.why[why]) return S; delete S.why[why]; if (!Object.keys(S.why).length) { S.in = 0; S.hist.push([t, "out", why, S.lv]); } return S; }
// one answer of a question type at a level, wherever it was (Mind the Gap, a lesson, Fix my mistakes, Relearn): [rights, weight]
function gapTypeHit(S, lv, t, ok) { if (!(t >= 0)) return; const k = lv + ":" + t, e = S.typ[k] || (S.typ[k] = [0, 1]);
  if (ok) { e[0]++; e[1] = e[0] >= 6 ? 0.25 : e[0] >= 3 ? 0.5 : e[1]; } else if (e[1] < 1) { e[0] = 0; e[1] = 1; } else e[1] = 2; }
// a lesson question marked later (Fix my mistakes, Relearn): its type, from the map the lesson sends with each hand-in
function gapType(cls, name, lesson, k, ok) { lesson = String(lesson || "").toUpperCase(); let map = {}; try { map = JSON.parse(propGet("GAPQT:" + lesson) || "{}"); } catch (e) { map = {}; }
  const m = map[String(k || "").split("~")[0]]; if (!m) return; const ob = lesson + "#" + m[0]; if (!gapOn(ob)) return;
  gapEdit(cls, name, function (get, T) { if (!T.rows[ob] || !T.rows[ob].S.in) return; gapTypeHit(get(ob), m[2], m[1], ok); }); }
// one answer in Mind the Gap (the same rules as home.js's gapStep)
function gapStep(S, ok) {
  S.n++; if (ok) S.ok++;
  if (ok) { S.run++; if (S.run >= 5) { S.got = Math.max(S.got, S.lv + 1); S.hist.push([Date.now(), "up", "", S.lv]); if (S.lv < 2) S.lv++; S.run = 0; S.prov = 0; S.tries = 0; } }
  else { S.run = 0; if (S.prov && S.lv === 1) { S.tries++; if (S.tries >= 2) { S.lv = 0; S.got = 0; S.prov = 0; S.tries = 0; S.hist.push([Date.now(), "down", "tries", 0]); } } }
  return S; }
function gapLoad(sid) {
  const sh = sheetOf("Gap", GAP_HEAD), T = { sh: sh, rows: {} }; if (sh.getLastRow() < 2) return T;
  sh.getRange(2, 1, sh.getLastRow() - 1, 1).createTextFinder(sid).matchEntireCell(true).findAll().forEach(function (c) { const i = c.getRow(), v = sh.getRange(i, 1, 1, GAP_HEAD.length).getValues()[0];
    let S = null; try { S = JSON.parse(String(v[9] || "")); } catch (e) { S = null; } if (S) T.rows[String(v[3])] = { at: i, S: S }; });
  return T; }
function gapSave(T, sid, cls, name) {
  const add = [], now = new Date(), line = function (o, S) { if (S.seen && S.seen.length > 400) S.seen = S.seen.slice(-400); if (S.hist && S.hist.length > 60) S.hist = S.hist.slice(-60);
    return [sid, cls, name, o, S.in ? "yes" : "no", GAP_LV[S.lv], S.got, Object.keys(S.why || {}).join(", "), now, JSON.stringify(S).slice(0, 49000)]; };
  Object.keys(T.rows).forEach(function (o) { const r = T.rows[o]; if (!r.dirty) return; if (r.at) T.sh.getRange(r.at, 1, 1, GAP_HEAD.length).setValues([line(o, r.S)]); else add.push(line(o, r.S)); });
  if (add.length) T.sh.getRange(T.sh.getLastRow() + 1, 1, add.length, GAP_HEAD.length).setValues(add); }
function gapEdit(cls, name, fn) { // fn(get) where get(o) gives that subtopic's state, made if new
  cls = cleanCls(cls); name = cleanName(name); if (!name) return null; const sid = mastSid(cls, name), L = LockService.getScriptLock(), had = L.hasLock(); if (!had && !L.tryLock(15000)) return null;
  try { const T = gapLoad(sid); fn(function (o) { const r = T.rows[o] || (T.rows[o] = { at: 0, S: gapNew() }); r.dirty = 1; return r.S; }, T); gapSave(T, sid, cls, name); return T; } finally { if (!had) L.releaseLock(); } }
// a hand-in: the lesson's sections, exit tickets and Do Now
function gapFromStats(cls, name, lesson, st, t) {
  lesson = String(lesson || "").toUpperCase(); if (!st || !lesson) return;
  const tg = gapTarget(cls, name), cat = gapCategory(cls, name), thr = gapThr(cls), F = thr.f / 100, D = thr.d / 100;
  const giv = [[], ["green"], ["green", "yellow", "red"], ["yellow", "red"]][Math.max(0, Math.min(3, cat))], TIERS = ["green", "yellow", "red"];
  gapEdit(cls, name, function (get, T) {
    (st.tiers || []).forEach(function (o, ci) { const ob = lesson + "#" + (ci + 1); if (!gapOn(ob)) return; let weak = null, seen = 0;
      TIERS.forEach(function (tr, lv) { const r = o && o[tr]; if (!r || !(+r.n > 0)) return; if (giv.indexOf(tr) < 0 && !(+r.tried > 0)) return; seen = 1;
        const fp = (+r.first || 0) / r.n, dp = (+r.tried || 0) / r.n;
        if (lv === 1 && weak === 0 && fp >= F) { weak = null; return; } // a good yellow after a weak green: they've got it now
        if ((fp < F || dp < D) && lv <= tg) weak = weak === null ? lv : Math.min(weak, lv); });
      if (!seen) return;
      if (weak !== null) gapEnter(get(ob), "lesson", weak, 0, [], t, lesson);
      else if (T.rows[ob] && T.rows[ob].S.why && T.rows[ob].S.why.lesson === lesson) gapLeave(get(ob), "lesson", t); }); // finished the lesson well
    (st.exit || []).forEach(function (x, i) { const ob = lesson + "#" + (+x.lo || i + 1); if (!gapOn(ob)) return;
      if (+x.res === 3) gapEnter(get(ob), "exit", 1, 1, x.gt !== undefined && +x.gt >= 0 ? ["t:" + (+x.gt)] : [], t, lesson); });
    (st.exitB || []).forEach(function (x) { const ob = lesson + "#" + (+x.lo || 1); if (!gapOn(ob)) return;
      if (+x.res === 1 && T.rows[ob] && T.rows[ob].S.why && T.rows[ob].S.why.exit) gapLeave(get(ob), "exit", t); }); // exit ticket B right: put right
    (st.dn || []).forEach(function (x) { const r = +x.res; if (r !== 2 && r !== 3) return; // wrong first time
      let ob = String(x.o || ""), up = x.gt !== undefined && +x.gt >= 0 ? ["t:" + (+x.gt)] : [];
      if (!ob && x.src) { const p = String(x.src).split("|"); ob = mastObj(p[0], p[1]); up = ["s:" + String(p[1] || "").replace(/^a/, "")]; }
      if (gapOn(ob)) gapEnter(get(ob), "dn", 1, 1, up, t, lesson); });
    const gq = st.gq && typeof st.gq === "object" ? st.gq : null; // each lesson question's subtopic, type and level: the answers here count for the types too
    if (gq) (st.qs || []).forEach(function (x) { const m = gq[String(x && x.k || "").split("~")[0]], r = +(x && x.r); if (!m || r < 1 || r > 3) return; const ob = lesson + "#" + m[0];
      if (T.rows[ob] && T.rows[ob].S.in) gapTypeHit(get(ob), m[2], m[1], r === 1); });
  });
  if (st.gq && typeof st.gq === "object") { const g = JSON.stringify(st.gq).slice(0, 8000); if (propGet("GAPQT:" + lesson) !== g) propSet("GAPQT:" + lesson, g); } }
// a unit test: each question wrong, at its level
function gapFromTest(cls, name, items, t) {
  const LV = { easy: 0, medium: 1, hard: 2 };
  gapEdit(cls, name, function (get) { (items || []).forEach(function (x) { if (!x || !x.l || !(x.m > 0) || x.got >= x.m) return; let o = x.o;
    if (o === undefined || o === null || o === "") { const m = /^(\d+)-(green|yellow|red)-\d+$/.exec(String(x.s || "")); o = m ? +m[1] + 1 : 0; }
    const ob = mastObj(x.l, "", o); if (!gapOn(ob)) return; const lv = LV[x.lv] !== undefined ? LV[x.lv] : 1;
    gapEnter(get(ob), "test", lv, 0, /^\d+-(green|yellow|red)-\d+$/.test(String(x.s || "")) ? ["s:" + x.s] : [], t); }); }); }
function gapRows(cls, name) { const T = gapLoad(mastSid(cls, name)); return Object.keys(T.rows).sort().map(function (o) { const S = T.rows[o].S;
  return { o: o, in: S.in, why: S.why, lv: S.lv, got: S.got, prov: S.prov, tries: S.tries, run: S.run, typ: S.typ || {}, up: S.up || [], seen: S.seen || [], rm: S.rm || 0, n: S.n || 0, ok: S.ok || 0, at: S.at || 0 }; }); }
// ---- what the screens call ----
function gapGet(p) { // the student (their own list), or staff who may see the class (a student's list, for the profile)
  if (!canView(p)) return { ok: false, error: p.key ? "key" : "code" };
  const cls = cleanCls(p.cls), name = cleanName(p.name); return { ok: true, units: GAP_UNITS, target: gapTarget(cls, name), thr: gapThr(cls), rows: gapRows(cls, name) }; }
function gapAnswer(d) { // one answer in Mind the Gap: { o, k (the question), ok, typ (the type weights for this subtopic) }
  if (!canRead(d) || d.key) return { ok: false, error: "code" };
  const o = String(d.o || "").toUpperCase().replace(/[^\w\-#]/g, "").slice(0, 20); if (!gapOn(o)) return { ok: false, error: "empty" };
  let out = null; const T = gapEdit(d.cls, d.name, function (get, T) { const S = get(o); if (!S.in) { out = S; return; }
    gapStep(S, !!d.ok); if (d.k) { S.seen = (S.seen || []).concat([String(d.k).slice(0, 12)]); }
    if (d.typ && typeof d.typ === "object") { const ty = {}; Object.keys(d.typ).slice(0, 40).forEach(function (k) { const v = d.typ[k]; if (/^[0-2]:\d$/.test(k) && Array.isArray(v)) ty[k] = [Math.max(0, Math.min(99, +v[0] || 0)), [0.25, 0.5, 1, 2].indexOf(+v[1]) >= 0 ? +v[1] : 1]; }); S.typ = ty; }
    out = S; });
  return T ? { ok: true, row: out } : { ok: false, error: "busy" }; }
function gapRemove(d) { // the student takes a subtopic off their list: only once it has reached their target level
  if (!canRead(d) || d.key) return { ok: false, error: "code" };
  const o = String(d.o || "").toUpperCase().replace(/[^\w\-#]/g, "").slice(0, 20), tg = gapTarget(d.cls, d.name); let res = "no";
  gapEdit(d.cls, d.name, function (get) { const S = get(o); if (S.in && S.got >= tg + 1) { S.in = 0; S.why = {}; S.rm = Date.now(); S.hist.push([S.rm, "removed", "student", S.lv]); res = "ok"; } });
  return res === "ok" ? { ok: true } : { ok: false, error: "target" }; }
function gapClass(p) { // the teacher's tab: each student's target and counts, and the class's percentages
  const w = who(p), cls = cleanCls(p.cls); if (!maySee(w, cls)) return { ok: false, error: "key" };
  const tg = gapTargets(cls), kids = classRows().filter(function (r) { return r.cls === cls; }), out = {};
  kids.forEach(function (r) { out[nameKey(r.name)] = { name: r.name, target: tg[nameKey(r.name)] === undefined ? 1 : tg[nameKey(r.name)], on: 0, at: 0, rm: 0 }; });
  const sh = sheetOf("Gap", GAP_HEAD); if (sh.getLastRow() >= 2) sh.getRange(2, 1, sh.getLastRow() - 1, GAP_HEAD.length).getValues().forEach(function (v) { if (cleanCls(v[1]) !== cls) return; const x = out[nameKey(v[2])]; if (!x) return;
    let S = null; try { S = JSON.parse(String(v[9] || "")); } catch (e) { S = null; } if (!S) return; if (S.in) { x.on++; if (S.got >= x.target + 1) x.at++; } else if (S.rm) x.rm++; });
  return { ok: true, cls: cls, thr: gapThr(cls), students: Object.keys(out).map(function (k) { return out[k]; }).sort(function (a, b) { return nameKey(a.name) < nameKey(b.name) ? -1 : 1; }) }; }
function gapSetTarget(d) { // the teacher sets the target for one student, several, or the whole class (names: [] or one name)
  const w = who(d), cls = cleanCls(d.cls); if (!mayEdit(w, cls)) return { ok: false, error: "key" };
  const v = Math.max(0, Math.min(2, Math.round(+d.target))), names = (Array.isArray(d.names) ? d.names : [d.name]).map(cleanName).filter(String); if (!names.length || isNaN(v)) return { ok: false, error: "empty" };
  const sh = sheetOf("Gap targets", GT_HEAD), vals = sh.getDataRange().getValues(), at = {}; for (let i = 1; i < vals.length; i++) if (cleanCls(vals[i][0]) === cls) at[nameKey(vals[i][1])] = i + 1;
  const add = []; names.forEach(function (n) { const row = [cls, n, v, new Date(), w.user || "owner"], i = at[nameKey(n)]; if (i) sh.getRange(i, 1, 1, GT_HEAD.length).setValues([row]); else add.push(row); });
  if (add.length) sh.getRange(sh.getLastRow() + 1, 1, add.length, GT_HEAD.length).setValues(add);
  return { ok: true, target: v, n: names.length }; }
function gapSetThr(d) { // the class's two percentages
  const w = who(d), cls = cleanCls(d.cls); if (!mayEdit(w, cls) || !can(w, "set:gap")) return { ok: false, error: "key" }; if (locked("gapF")) return { ok: false, error: "locked" };
  const all = classRules(), r = Object.assign({}, all[cls] || {}), pc = function (x) { return Math.max(10, Math.min(100, Math.round(+x || 0))); };
  if (d.f !== undefined) { if (given(d.f)) r.gapF = pc(d.f); else delete r.gapF; } if (d.d !== undefined) { if (given(d.d)) r.gapD = pc(d.d); else delete r.gapD; } all[cls] = r; propSet("CLASS_RULES", JSON.stringify(all)); return { ok: true, thr: gapThr(cls) }; }
