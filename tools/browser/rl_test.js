// Runs the real Code.gs Student ID code: first IDs, a year's rollover, an unclear name, a rename, and the Do Now reaching last year's records.
const fs = require("fs"), vm = require("vm"), crypto = require("crypto");
const src = fs.readFileSync("/home/claude/web/live/Code.gs", "utf8");
class Sheet { constructor(n) { this.n = n; this.v = []; }
  getDataRange() { const s = this; return { getValues: () => s.v.map((r) => r.slice()) }; }
  appendRow(r) { this.v.push(r.slice()); } getLastRow() { return this.v.length; } clearContents() { this.v = []; }
  deleteRow(i) { this.v.splice(i - 1, 1); }
  getRange(r, c, nr = 1, nc = 1) { const s = this; return { setValues: (vals) => { vals.forEach((row, i) => row.forEach((x, j) => { while (s.v.length < r + i) s.v.push([]); s.v[r - 1 + i][c - 1 + j] = x; })); }, setValue: (x) => { while (s.v.length < r) s.v.push([]); s.v[r - 1][c - 1] = x; }, getValues: () => s.v.slice(r - 1, r - 1 + nr).map((row) => { const o = []; for (let j = 0; j < nc; j++) o.push(row[c - 1 + j] ?? ""); return o; }) }; } }
const SS = { sh: {}, getSheetByName(n) { return this.sh[n] || null; }, insertSheet(n) { return (this.sh[n] = new Sheet(n)); } };
const cacheStore = {}, props = {};
const ctx = { console, Date, JSON, Math,
  CacheService: { getScriptCache: () => ({ get: (k) => cacheStore[k] ?? null, put: (k, v) => { cacheStore[k] = v; }, getAll: (ks) => { const o = {}; ks.forEach((k) => { if (k in cacheStore) o[k] = cacheStore[k]; }); return o; }, putAll: (o) => Object.assign(cacheStore, o), remove: (k) => delete cacheStore[k], removeAll: (ks) => ks.forEach((k) => delete cacheStore[k]) }) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, setProperty: (k, v) => { props[k] = v; } }) },
  SpreadsheetApp: { flush: () => {} },
  Utilities: { getUuid: () => crypto.randomUUID(), computeDigest: () => [...crypto.randomBytes(32)].map((b) => (b > 127 ? b - 256 : b)), DigestAlgorithm: {} } };
vm.createContext(ctx); vm.runInContext(src, ctx);
const BANK = JSON.parse(fs.readFileSync("/home/claude/web/recap_bank.json", "utf8"));
Object.assign(ctx, { records: () => SS, who: () => ({ role: "owner", user: "jw" }), mayEdit: () => true, canRead: () => true, maySee: () => true });
const C = SS.insertSheet("Classes"); C.v = [["Class", "Name", "Book code"], ["8X2", "Brown, Zoe", "zoe1code22"]];
ctx.saveRule({ cls: "8X2", relearnPush: false }); console.log("1) rule:", JSON.stringify(ctx.ruleOf("8X2")));
let j = ctx.qAct({ key: "k", kind: "redo", cls: "8X2", name: "Zoe Brown", lesson: "U12-L2", k: "a0-green-0", label: "L.O.1 Q1", q: "q", a: "090°", ch: "c1" });
console.log("2) redo:", j.ok, JSON.stringify(ctx.redoRows().map((r) => [r.parts, r.status, r.labels])));
ctx.saveRule({ cls: "8X2", relearnPush: true });
j = ctx.qAct({ key: "k", kind: "redo", cls: "8X2", name: "Zoe Brown", lesson: "U12-L2", k: "a1-red-2", label: "L.O.2 Q3", q: "q", a: "1", ch: "c1" });
console.log("   second:", JSON.stringify(ctx.redoRows().filter((r) => r.status === "open").map((r) => [r.parts, r.labels])));
j = ctx.relearnSave({ cls: "8X2", name: "Zoe Brown", lesson: "U12-L2", k: "a1-red-2", status: "stuck", text: "Questions: ✗ ✗ ✗" });
console.log("3) stuck:", j.ok, JSON.stringify(ctx.redoRows().filter((r) => r.status === "open").map((r) => r.parts)), JSON.stringify(ctx.qfRows().map((x) => [x.kind, x.k, x.status])));
j = ctx.relearnSave({ cls: "8X2", name: "Zoe Brown", lesson: "U12-L2", k: "a0-green-0", status: "done", text: "ok" });
console.log("4) done a0:", JSON.stringify(ctx.redoRows().map((r) => [r.parts, r.status])), JSON.stringify(ctx.qfRows().map((x) => [x.kind, x.k, x.status])));
j = ctx.relearnSave({ cls: "8X2", name: "Zoe Brown", lesson: "U12-L2", k: "a1-red-2", status: "done", text: "ok" });
console.log("5) done a1:", JSON.stringify(ctx.redoRows().map((r) => [r.parts, r.status])));
const stuck = ctx.qfRows().find((x) => x.kind === "relearn" && x.status === "stuck"); j = ctx.qAct({ key: "k", kind: "stuckseen", cls: "8X2", name: "Zoe Brown", lesson: "U12-L2", k: "a1-red-2", of: stuck.id });
console.log("6) seen:", j.ok, ctx.qfRows().find((x) => x.id === stuck.id).status);
// a Fix marked wrong twice, sent to Relearn instead
j = ctx.qAct({ key: "k", kind: "fix", cls: "8X2", name: "Zoe Brown", lesson: "U12-L2", k: "exA0", q: "q", a: "a", ch: "c1" }); const fid = ctx.qfRows().find((x) => x.kind === "fix").id;
SS.sh["Question feedback"].appendRow([new Date(), "8X2", "Zoe Brown", "U12-L2", fid, "exA0", "fixans", "12", "", "Zoe Brown", "ans1", "waiting", "q", ""]);
j = ctx.qAct({ key: "k", kind: "redo", from: fid, ans: "ans1", cls: "8X2", name: "Zoe Brown", lesson: "U12-L2", k: "exA0", label: "Exit Q1", q: "q", a: "a", ch: "c1" });
console.log("7) fix→relearn:", j.ok, JSON.stringify(ctx.qfRows().filter((x) => ["fix", "fixans"].includes(x.kind)).map((x) => [x.kind, x.status])), JSON.stringify(ctx.redoRows().filter((r) => r.status === "open").map((r) => r.parts)));
console.log("version:", ctx.SCRIPT_VERSION || "");
