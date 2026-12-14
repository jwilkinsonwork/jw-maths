// The real Code.gs mastery code behind the local mock: the mock forwards mastery requests here (port 8788).
const fs = require("fs"), vm = require("vm"), crypto = require("crypto"), http = require("http");
const src = fs.readFileSync("/home/claude/web/live/Code.gs", "utf8");
class Sheet { constructor(n) { this.n = n; this.v = []; }
  getDataRange() { const s = this; return { getValues: () => s.v.map((r) => r.slice()) }; }
  appendRow(r) { this.v.push(r.slice()); } getLastRow() { return this.v.length; } clearContents() { this.v = []; } deleteRow(i) { this.v.splice(i - 1, 1); }
  getRange(r, c, nr = 1, nc = 1) { const s = this; return { setValues: (vals) => { vals.forEach((row, i) => row.forEach((x, j) => { while (s.v.length < r + i) s.v.push([]); s.v[r - 1 + i][c - 1 + j] = x; })); }, setValue: (x) => { while (s.v.length < r) s.v.push([]); s.v[r - 1][c - 1] = x; },
    getValue: () => (s.v[r - 1] || [])[c - 1] ?? "", getValues: () => s.v.slice(r - 1, r - 1 + nr).map((row) => { const o = []; for (let j = 0; j < nc; j++) o.push(row[c - 1 + j] ?? ""); return o; }),
    createTextFinder: (t) => { const f = { matchEntireCell: () => f, findAll: () => { const out = []; for (let i = r - 1; i < Math.min(s.v.length, r - 1 + nr); i++) for (let j = c - 1; j < c - 1 + nc; j++) if (String(s.v[i][j] ?? "") === t) out.push({ getRow: () => i + 1 }); return out; } }; return f; } }; } }
let SS, cacheStore, props, OFF = 0; const RealDate = Date; class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + OFF); } static now() { return RealDate.now() + OFF; } }
let ctx;
function boot() { SS = { sh: {}, getSheetByName(n) { return this.sh[n] || null; }, insertSheet(n) { return (this.sh[n] = new Sheet(n)); } }; cacheStore = {}; props = {}; OFF = 0;
  ctx = { console, Date: FakeDate, JSON, Math,
    CacheService: { getScriptCache: () => ({ get: (k) => cacheStore[k] ?? null, put: (k, v) => { cacheStore[k] = v; }, getAll: () => ({}), putAll: (o) => Object.assign(cacheStore, o), remove: (k) => delete cacheStore[k], removeAll: (ks) => ks.forEach((k) => delete cacheStore[k]) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, hasLock: () => false, releaseLock: () => {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, setProperty: (k, v) => { props[k] = v; }, deleteProperty: (k) => delete props[k] }) },
    SpreadsheetApp: { flush: () => {} }, Utilities: { getUuid: () => crypto.randomUUID(), computeDigest: () => [...crypto.randomBytes(32)].map((b) => (b > 127 ? b - 256 : b)), DigestAlgorithm: {} } };
  vm.createContext(ctx); vm.runInContext(src, ctx);
  Object.assign(ctx, { records: () => SS, who: (p) => (p && p.key ? { role: p.role || "owner", user: "jw" } : null), mayEdit: (w) => !!w && w.role !== "leader", maySee: (w) => !!w, canView: () => true, canRead: (p) => !p.key, isOwner: (p) => !!p.key && (p.role || "owner") === "owner", bookIndex: () => [], logError: (d) => console.log("logged:", d.msg) });
  SS.insertSheet("Classes").v = [["Class", "Name", "Book code"]]; }
boot();
http.createServer((rq, rs) => { let b = ""; rq.on("data", (c) => (b += c)); rq.on("end", () => { let out;
  try { const { f, a } = JSON.parse(b || "{}");
    if (f === "__reset") { boot(); out = { ok: true }; } else if (f === "__days") { OFF += (+a.days || 0) * 864e5; out = { ok: true, now: FakeDate.now() }; }
    else if (f === "__handin") out = { ok: true, n: ctx.mastAdd(a.cls, a.name, ctx.mastFromStats(a.cls, a.name, a.lesson, a.stats || {}, FakeDate.now()), a.name) };
    else if (f === "__gaphandin") { ctx.gapFromStats(a.cls, a.name, a.lesson, a.stats || {}, FakeDate.now()); out = { ok: true }; }
    else if (f === "__gaptest") { ctx.gapFromTest(a.cls, a.name, a.items || [], FakeDate.now()); out = { ok: true }; }
    else if (f === "__gaptype") { ctx.gapType(a.cls, a.name, a.lesson, a.k, !!a.ok); out = { ok: true }; }
    else if (f === "__level") { out = ctx.saveLevel(Object.assign({ key: "k" }, a)); }
    else if (f === "__classes") { SS.sh["Classes"].v = [["Class", "Name", "Book code"]].concat(a.rows); ctx.classRows(); out = { ok: true, rows: ctx.classRows().length }; }
    else if (f === "__rows") out = { ok: true, rows: ctx.mastRows(ctx.mastSid(a.cls, a.name), !!a.full) };
    else out = ctx[f](a); } catch (e) { out = { ok: false, error: String(e && e.stack || e).slice(0, 400) }; }
  rs.writeHead(200, { "Content-Type": "application/json" }); rs.end(JSON.stringify(out)); }); }).listen(8788, () => console.log("mastery on 8788"));
