// The real Code.gs, run in Node with in-memory stand-ins for Google's services, served like the deployed web app.
// GET/POST http://127.0.0.1:<port>/exec  ->  doGet / doPost.   POST /__ { f: "...", a: {...} } runs test helpers.
// Usage: node gassrv.js [path/to/Code.gs] [port]
const fs = require("fs"), vm = require("vm"), crypto = require("crypto"), http = require("http"), url = require("url"), zlib = require("zlib");
const SRC = process.argv[2] || __dirname + "/../../live/Code.gs", PORT = +(process.argv[3] || 8787);
let W; // the whole fake world, rebuilt by __reset
let OFF = 0; const RealDate = Date;
class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + OFF); } static now() { return RealDate.now() + OFF; } }
const ID = () => crypto.randomBytes(12).toString("base64url");
const iter = (a) => { let i = 0; return { hasNext: () => i < a.length, next: () => a[i++] }; };

// ---------- blobs ----------
function blob(data, mime, name) {
  let buf = Buffer.isBuffer(data) ? data : Array.isArray(data) ? Buffer.from(data.map((b) => (b + 256) % 256)) : Buffer.from(String(data == null ? "" : data), "utf8");
  const b = { _buf: buf, _mime: mime || "application/octet-stream", _name: name || "",
    getBytes: () => [...b._buf].map((x) => (x > 127 ? x - 256 : x)), getDataAsString: () => b._buf.toString("utf8"),
    getContentType: () => b._mime, setContentType: (m) => { b._mime = m; return b; }, getName: () => b._name, setName: (n) => { b._name = n; return b; },
    getAs: (m) => blob(b._buf, m, b._name), copyBlob: () => blob(b._buf, b._mime, b._name) };
  return b;
}
function zipStore(files) { // a plain (stored, not compressed) zip: enough to test what's inside
  const parts = [], dir = []; let off = 0;
  files.forEach((f) => { const nm = Buffer.from(f.name, "utf8"), crc = zlib.crc32(f.buf) >>> 0, h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt32LE(crc, 14); h.writeUInt32LE(f.buf.length, 18); h.writeUInt32LE(f.buf.length, 22); h.writeUInt16LE(nm.length, 26);
    parts.push(h, nm, f.buf); const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt32LE(crc, 16); c.writeUInt32LE(f.buf.length, 20); c.writeUInt32LE(f.buf.length, 24); c.writeUInt16LE(nm.length, 28); c.writeUInt32LE(off, 42);
    dir.push(c, nm); off += 30 + nm.length + f.buf.length; });
  const cd = Buffer.concat(dir), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16);
  return Buffer.concat(parts.concat([cd, e]));
}
// ---------- spreadsheets ----------
class Sheet {
  constructor(n, ss) { this.n = n; this.v = []; this.ss = ss; }
  getName() { return this.n; } setName(n) { delete this.ss.sh[this.n]; this.n = n; this.ss.sh[n] = this; return this; }
  getDataRange() { const s = this; return { getValues: () => s.v.map((r) => { const o = r.slice(); while (o.length < s.width()) o.push(""); return o; }) }; }
  width() { return this.v.reduce((m, r) => Math.max(m, r.length), 0); }
  appendRow(r) { this.v.push(r.map((x) => (x === undefined || x === null ? "" : x))); return this; }
  getLastRow() { return this.v.length; } getLastColumn() { return this.width(); } getMaxRows() { return Math.max(1000, this.v.length); }
  clearContents() { this.v = []; return this; } clear() { this.v = []; return this; }
  deleteRow(i) { this.v.splice(i - 1, 1); } deleteRows(i, n) { this.v.splice(i - 1, n); }
  setFrozenRows() {} setColumnWidth() {} autoResizeColumns() {}
  getRange(r, c, nr, nc) {
    if (typeof r === "string") { const m = r.match(/^([A-Z]+)(\d+)(?::([A-Z]+)(\d+))?$/); const col = (s) => s.split("").reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0);
      r = +m[2]; c = col(m[1]); nr = m[4] ? +m[4] - r + 1 : 1; nc = m[3] ? col(m[3]) - c + 1 : 1; }
    nr = nr || 1; nc = nc || 1; const s = this;
    const put = (i, j, x) => { while (s.v.length < r + i) s.v.push([]); const row = s.v[r - 1 + i]; while (row.length < c - 1 + j) row.push(""); row[c - 1 + j] = x === undefined || x === null ? "" : x; };
    const rg = { getRow: () => r, getColumn: () => c, getNumRows: () => nr,
      setValues: (vals) => { vals.forEach((row, i) => row.forEach((x, j) => put(i, j, x))); return rg; }, setValue: (x) => { put(0, 0, x); return rg; },
      getValue: () => { const v = (s.v[r - 1] || [])[c - 1]; return v === undefined ? "" : v; },
      getValues: () => { const out = []; for (let i = 0; i < nr; i++) { const row = s.v[r - 1 + i] || [], o = []; for (let j = 0; j < nc; j++) o.push(row[c - 1 + j] === undefined ? "" : row[c - 1 + j]); out.push(o); } return out; },
      setNumberFormat: () => rg, setFontWeight: () => rg, setBackground: () => rg, setWrap: () => rg, clearContent: () => { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) put(i, j, ""); return rg; },
      sort: (spec) => { const rows = s.v.slice(r - 1, r - 1 + nr), k = typeof spec === "number" ? { column: spec, ascending: true } : Array.isArray(spec) ? spec[0] : spec; const ci = (k.column || 1) - c;
        rows.sort((a, b) => (a[ci] < b[ci] ? -1 : a[ci] > b[ci] ? 1 : 0) * (k.ascending === false ? -1 : 1)); rows.forEach((row, i) => (s.v[r - 1 + i] = row)); return rg; },
      createTextFinder: (t) => { let whole = false; const f = { matchEntireCell: (b) => { whole = b !== false; return f; }, matchCase: () => f,
        findAll: () => { const out = []; for (let i = r - 1; i < Math.min(s.v.length, r - 1 + nr); i++) for (let j = c - 1; j < c - 1 + nc; j++) { const x = String((s.v[i] || [])[j] ?? ""); if (whole ? x === String(t) : x.includes(String(t))) out.push(s.getRange(i + 1, j + 1)); } return out; },
        findNext: () => f.findAll()[0] || null }; return f; } };
    return rg;
  }
}
function spreadsheet(name) {
  const file = driveFile(name, "", "application/vnd.google-apps.spreadsheet"), ss = { sh: {}, file, getId: () => file.getId(), getUrl: () => "https://docs.google.com/spreadsheets/d/" + file.getId(), getName: () => file.getName(),
    getSheetByName(n) { return this.sh[n] || null; }, insertSheet(n) { n = n || "Sheet" + (Object.keys(this.sh).length + 1); return (this.sh[n] = new Sheet(n, this)); },
    getSheets() { return Object.values(this.sh); }, deleteSheet(s) { delete this.sh[s.n]; }, getSpreadsheetTimeZone: () => "Europe/London" };
  ss.insertSheet("Sheet1"); file._ss = ss; W.sheets[file.getId()] = ss; return ss;
}
// ---------- Drive ----------
function driveFile(name, content, mime) {
  const id = ID(), f = { _id: id, _name: name, _blob: blob(content, mime, name), _parents: [], _trashed: false, _at: new FakeDate(), _kind: "file",
    getId: () => id, getName: () => f._name, setName: (n) => { f._name = n; return f; }, getUrl: () => "https://drive.google.com/file/d/" + id + "/view",
    getBlob: () => f._blob, getAs: (m) => f._blob.getAs(m), getMimeType: () => f._blob.getContentType(), getSize: () => f._blob._buf.length, setContent: (s) => { f._blob = blob(s, f._blob._mime, f._name); return f; },
    getDateCreated: () => f._at, getLastUpdated: () => f._at, isTrashed: () => f._trashed, setTrashed: (b) => { f._trashed = !!b; return f; },
    setSharing: () => f, setDescription: () => f, getDescription: () => "", addViewer: () => f,
    moveTo: (dir) => { f._parents.forEach((p) => (p._files = p._files.filter((x) => x !== f))); f._parents = [dir]; dir._files.push(f); return f; },
    getParents: () => iter(f._parents.slice()), makeCopy: (n, dir) => { const g = driveFile(n || f._name, f._blob._buf, f._blob._mime); if (f._ss) { const s2 = spreadsheetCopy(f._ss, g); g._ss = s2; } (dir || f._parents[0] || W.root).addFile(g); return g; } };
  W.files[id] = f; return f;
}
function spreadsheetCopy(ss, g) { const c = { sh: {}, file: g, getId: () => g.getId(), getSheetByName: ss.getSheetByName, insertSheet: ss.insertSheet, getSheets: ss.getSheets, getUrl: ss.getUrl };
  Object.keys(ss.sh).forEach((n) => { const s = new Sheet(n, c); s.v = ss.sh[n].v.map((r) => r.slice()); c.sh[n] = s; }); W.sheets[g.getId()] = c; return c; }
function driveFolder(name) {
  const id = ID(), d = { _id: id, _name: name, _files: [], _dirs: [], _trashed: false, _kind: "folder",
    getId: () => id, getName: () => d._name, setName: (n) => { d._name = n; return d; }, isTrashed: () => d._trashed, setTrashed: (b) => { d._trashed = !!b; return d; }, getUrl: () => "https://drive.google.com/drive/folders/" + id,
    getFilesByName: (n) => iter(d._files.filter((f) => f._name === n && !f._trashed)), getFoldersByName: (n) => iter(d._dirs.filter((f) => f._name === n && !f._trashed)),
    getFiles: () => iter(d._files.filter((f) => !f._trashed)), getFolders: () => iter(d._dirs.filter((f) => !f._trashed)),
    createFolder: (n) => { const x = driveFolder(n); d._dirs.push(x); return x; },
    createFile: (a, b, c) => { const f = a && a._buf ? driveFile(a._name || "file", a._buf, a._mime) : driveFile(a, b, c); f._parents = [d]; d._files.push(f); return f; },
    addFile: (f) => { if (!d._files.includes(f)) d._files.push(f); f._parents = [d]; return d; }, removeFile: (f) => { d._files = d._files.filter((x) => x !== f); return d; },
    setSharing: () => d, moveTo: () => d };
  W.dirs[id] = d; return d;
}

// ---------- the world ----------
function boot() {
  OFF = 0; W = { sheets: {}, files: {}, dirs: {}, cache: {}, props: {}, mail: [], fetches: [], triggers: [], log: [] };
  W.root = driveFolder("My Drive");
  W.props.TEACHER_KEY = "owl12345"; // line 8 stays CHANGE-THIS-WORD, so the saved key is used
  const fetchStub = (u, o) => { W.fetches.push({ url: u, method: (o && o.method) || "get", body: o && o.payload }); return { getResponseCode: () => 200, getContentText: () => (/rules\.json/.test(u) ? JSON.stringify(W.fbRules || { rules: { L: { $lid: {} } } }) : "{}") }; };
  const cache = { get: (k) => (k in W.cache ? W.cache[k] : null), put: (k, v) => { W.cache[k] = String(v); }, getAll: (ks) => { const o = {}; ks.forEach((k) => { if (k in W.cache) o[k] = W.cache[k]; }); return o; },
    putAll: (o) => { Object.keys(o).forEach((k) => (W.cache[k] = String(o[k]))); }, remove: (k) => { delete W.cache[k]; }, removeAll: (ks) => ks.forEach((k) => delete W.cache[k]) };
  const props = { getProperty: (k) => (k in W.props ? W.props[k] : null), setProperty: (k, v) => { W.props[k] = String(v); return props; }, deleteProperty: (k) => { delete W.props[k]; return props; },
    getProperties: () => Object.assign({}, W.props), setProperties: (o) => { Object.keys(o).forEach((k) => (W.props[k] = String(o[k]))); return props; }, getKeys: () => Object.keys(W.props) };
  const two = (n) => String(n).padStart(2, "0");
  const fmt = (d, tz, f) => { d = new RealDate(+d); const p = new Intl.DateTimeFormat("en-GB", { timeZone: tz || "Europe/London", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", weekday: "short", hourCycle: "h23" }).formatToParts(d).reduce((o, x) => ((o[x.type] = x.value), o), {});
    const wd = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[p.weekday], mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][+p.month - 1];
    return f.replace(/yyyy|MMM|MM|dd|EEE|HH|H|mm|ss|u|d|M/g, (t) => ({ yyyy: p.year, MMM: mon, MM: p.month, dd: p.day, EEE: p.weekday, HH: p.hour, H: String(+p.hour), mm: p.minute, ss: p.second, u: String(wd), d: String(+p.day), M: String(+p.month) }[t])); };
  W.ctx = { console, Date: FakeDate, JSON, Math, Intl, Buffer: undefined,
    CacheService: { getScriptCache: () => cache, getUserCache: () => cache },
    LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock: () => {}, hasLock: () => true, releaseLock: () => {} }) },
    PropertiesService: { getScriptProperties: () => props },
    SpreadsheetApp: { flush: () => {}, open: (f) => W.sheets[f.getId()] || (W.sheets[f.getId()] = spreadsheetCopy({ sh: {}, getSheetByName() {}, insertSheet() {}, getSheets() { return []; }, getUrl() {} }, f)), openById: (id) => W.sheets[id],
      create: (n) => { const ss = spreadsheet(n); W.root.addFile(ss.file); return ss; } },
    DriveApp: { getRootFolder: () => W.root, getFileById: (id) => { if (!W.files[id]) throw new Error("no file " + id); return W.files[id]; }, getFolderById: (id) => { if (!W.dirs[id]) throw new Error("no folder " + id); return W.dirs[id]; },
      createFile: (a, b, c) => W.root.createFile(a, b, c), createFolder: (n) => W.root.createFolder(n), getFilesByName: (n) => iter(Object.values(W.files).filter((f) => f._name === n && !f._trashed)),
      Access: { ANYONE_WITH_LINK: 1, DOMAIN_WITH_LINK: 2, PRIVATE: 3 }, Permission: { VIEW: 1, EDIT: 2 } },
    Utilities: { getUuid: () => crypto.randomUUID(), sleep: () => {}, DigestAlgorithm: { SHA_256: "sha256", MD5: "md5" }, Charset: { UTF_8: "utf8" },
      computeDigest: (alg, s) => [...crypto.createHash(alg || "sha256").update(typeof s === "string" ? Buffer.from(s, "utf8") : Buffer.from(s.map((b) => (b + 256) % 256))).digest()].map((b) => (b > 127 ? b - 256 : b)),
      base64Encode: (x) => (typeof x === "string" ? Buffer.from(x, "utf8") : Buffer.from(x.map((b) => (b + 256) % 256))).toString("base64"),
      base64EncodeWebSafe: (x) => (typeof x === "string" ? Buffer.from(x, "utf8") : Buffer.from(x.map((b) => (b + 256) % 256))).toString("base64url"),
      base64Decode: (s) => [...Buffer.from(s, "base64")].map((b) => (b > 127 ? b - 256 : b)),
      newBlob: (d, m, n) => blob(d, m, n), zip: (bs, name) => blob(zipStore(bs.map((x) => ({ name: x._name || "file", buf: x._buf }))), "application/zip", name || "archive.zip"), formatDate: (d, tz, f) => fmt(d, tz, f), gzip: (b) => blob(zlib.gzipSync(b._buf), "application/x-gzip", b._name), ungzip: (b) => blob(zlib.gunzipSync(b._buf)) },
    ContentService: { createTextOutput: (s) => { const o = { _s: String(s || ""), setMimeType: () => o, getContent: () => o._s }; return o; }, MimeType: { JSON: "json", TEXT: "text", JAVASCRIPT: "js" } },
    HtmlService: { createHtmlOutput: (s) => { const o = { _s: String(s || ""), setTitle: () => o, setXFrameOptionsMode: () => o, addMetaTag: () => o, getContent: () => o._s }; return o; }, XFrameOptionsMode: { ALLOWALL: 1 } },
    MailApp: { getRemainingDailyQuota: () => 100, sendEmail: (...a) => { W.mail.push(a); } }, GmailApp: { sendEmail: (...a) => { W.mail.push(a); }, getAliases: () => [] },
    Session: { getScriptTimeZone: () => "Europe/London", getEffectiveUser: () => ({ getEmail: () => "owner@example.com" }), getActiveUser: () => ({ getEmail: () => "" }) },
    ScriptApp: { getProjectTriggers: () => W.triggers, deleteTrigger: () => {}, getOAuthToken: () => "tok", newTrigger: (fn) => { const t = { timeBased: () => t, everyMinutes: () => t, everyDays: () => t, after: () => t, atHour: () => t, create: () => { W.triggers.push({ getHandlerFunction: () => fn }); return t; } }; return t; } },
    UrlFetchApp: { fetch: fetchStub, fetchAll: (rs) => rs.map((r) => fetchStub(r.url, r)) },
    Logger: { log: (...a) => W.log.push(a.join(" ")) } };
  vm.createContext(W.ctx); vm.runInContext(fs.readFileSync(SRC, "utf8"), W.ctx, { filename: "Code.gs" });
}
boot();
const call = (fn, arg) => { const o = W.ctx[fn](arg); const s = o && o.getContent ? o.getContent() : o; try { return JSON.parse(s); } catch (e) { return s; } };
http.createServer((rq, rs) => {
  const u = url.parse(rq.url, true); let b = "";
  rq.on("data", (c) => (b += c)); rq.on("end", () => {
    let out, type = "application/json";
    try {
      if (u.pathname.startsWith("/page/")) { // test pages, served over http like Google Sites
        const f = (process.env.DIST || "/tmp/ms/page") + "/" + require("path").basename(u.pathname); rs.writeHead(fs.existsSync(f) ? 200 : 404, { "Content-Type": "text/html; charset=utf-8" }); rs.end(fs.existsSync(f) ? fs.readFileSync(f) : "missing"); return; }
      if (u.pathname === "/rt") { // the live database in test mode: a plain store (no rules)
        const parts = (p) => String(p || "").split("/").filter(Boolean), at = (p, mk) => { let o = W.rt = W.rt || {}; const ps = parts(p); for (let i = 0; i < ps.length - 1; i++) { if (o[ps[i]] === undefined || o[ps[i]] === null || typeof o[ps[i]] !== "object") { if (!mk) return [null, null]; o[ps[i]] = {}; } o = o[ps[i]]; } return [o, ps[ps.length - 1]]; };
        if (rq.method === "GET") { if (!u.query.path) out = { v: W.rt || null }; else { const [o, k] = at(u.query.path, false); out = { v: o && k in o ? o[k] : null }; } }
        else { const d = JSON.parse(b || "{}"), [o, k] = at(d.path, true); if (d.op === "update") { o[k] = Object.assign(typeof o[k] === "object" && o[k] ? o[k] : {}, d.v); Object.keys(o[k]).forEach((x) => { if (o[k][x] === null) delete o[k][x]; }); } else if (d.v === null) delete o[k]; else o[k] = d.v; out = { ok: true }; }
        rs.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }); rs.end(JSON.stringify(out)); return; }
      if (u.pathname === "/exec" && ["pages", "lessonv", "lessonsrc"].includes(u.query.t) && fs.existsSync((process.env.DIST || "/tmp/ms/page") + "/manifest.json")) { // test pages: straight from the test folder
        const D = process.env.DIST || "/tmp/ms/page", m = JSON.parse(fs.readFileSync(D + "/manifest.json", "utf8")), x = m.files[u.query.id];
        if (u.query.t === "pages") out = { ok: true, pages: Object.fromEntries(Object.entries(m.files).map(([k, v]) => [k, v.v])) };
        else if (u.query.t === "lessonv") out = x ? { ok: true, v: x.v, built: m.built } : { ok: false, error: "id" };
        else { rs.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); rs.end(x ? fs.readFileSync(D + "/" + x.file) : ""); return; }
      } else if (u.pathname === "/__") { const { f, a } = JSON.parse(b || "{}");
        if (f === "reset") { boot(); out = { ok: true }; }
        else if (f === "days") { OFF += (+a.days || 0) * 864e5; out = { ok: true, now: FakeDate.now() }; }
        else if (f === "props") out = W.props;
        else if (f === "setprops") { Object.assign(W.props, a); out = { ok: true }; }
        else if (f === "sheets") { out = {}; Object.values(W.sheets).forEach((ss) => { out[(ss.file && ss.file.getName()) + " " + ss.getId()] = Object.keys(ss.sh).reduce((o, n) => ((o[n] = ss.sh[n].v), o), {}); }); }
        else if (f === "tree") { const walk = (d, p) => d._dirs.filter((x) => !x._trashed).flatMap((x) => [p + x._name + "/"].concat(walk(x, p + x._name + "/"))).concat(d._files.filter((x) => !x._trashed).map((x) => p + x._name)); out = walk(W.root, ""); }
        else if (f === "mail") out = W.mail; else if (f === "fetches") out = W.fetches; else if (f === "log") out = W.log;
        else if (f === "run") out = W.ctx[a.fn].apply(null, a.args || []);
        else if (f === "eval") out = vm.runInContext(a.code, W.ctx);
        else out = { ok: false, error: "no helper " + f };
      } else if (rq.method === "POST") out = call("doPost", { postData: { contents: b, type: "text/plain" }, parameter: u.query, parameters: {} });
      else out = call("doGet", { parameter: u.query, parameters: {} });
      if (typeof out === "string") type = /^\s*</.test(out) ? "text/html" : "text/plain";
    } catch (e) { out = { ok: false, error: String((e && e.stack) || e).slice(0, 800) }; }
    rs.writeHead(200, { "Content-Type": type, "Access-Control-Allow-Origin": "*" }); rs.end(typeof out === "string" ? out : JSON.stringify(out === undefined ? null : out));
  });
}).listen(PORT, "127.0.0.1", () => console.log("Code.gs on " + PORT));
