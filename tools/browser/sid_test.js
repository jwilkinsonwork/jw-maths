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
let BOOK = [], STATS = {}, fid = 0;
Object.assign(ctx, { records: () => SS, who: () => ({ role: "owner", user: "jw" }), mayEdit: () => true, bookIndex: () => BOOK, rowStats: (rows) => { const o = {}; rows.forEach((r) => { if (STATS[r[7]]) o[r[7]] = STATS[r[7]]; }); return o; },
  manifest: () => ({ recap: { v: "t1" } }), pagesFolder: () => ({ getFilesByName: () => { let d = false; return { hasNext: () => !d, next: () => { d = true; return { getBlob: () => ({ getDataAsString: () => JSON.stringify(BANK) }) }; } }; } }) });
const C = SS.insertSheet("Classes"); C.v = [["Class", "Name", "Book code"], ["8X2", "Brown, Zoe", "zoe1code22"], ["8X2", "Cole, Nia", "nia1code22"], ["8X2", "Lee, Sam", "sam1code22"], ["8X2", "Ade, Ola", "ola1code22"], ["8Y1", "Lee, Sam", "sam2code22"], ["8Y1", "Patel, Raj", "raj1code22"]];
const show = () => ctx.classRows().map((r) => `${r.cls} ${r.name} ${r.code} ${r.id}`).join("\n  ");
console.log("1) after deploying (IDs given):\n  " + show()); const id0 = Object.fromEntries(ctx.classRows().map((r) => [r.cls + " " + r.name, r.id]));
// Zoe and Nia's Year 8 records: a0-red-0 wrong for both, a year ago
const day = 864e5, NOW = Date.now(); [["Brown, Zoe", 3], ["Cole, Nia", 2], ["Lee, Sam", 2], ["Ade, Ola", 1]].forEach(([n, r], i) => { const id = "f" + ++fid; BOOK.push([NOW - 330 * day + i * 1000, "", "", "8X2", n, "U12-L1", "", id, "Handed in"]); STATS[id] = JSON.stringify({ qs: [{ k: "a0-red-0", r }], dn: [] }); });
// September: 9X2 replaces 8X2 and 8Y1 (an owner saving every class); Sam Lee is in both Year 8 classes, so 9Y1's Sam Lee is unclear
let j = ctx.saveClasses({ classes: { "9X2": ["Zoe Brown", "Nia Cole", "Amy New", "Ola Ade"], "9Y1": ["Sam Lee", "Raj Patel"] } });
console.log("2) rollover:", j.ok, "\n   linked:", JSON.stringify(j.linked), "\n   check:", JSON.stringify(j.check), "\n  " + show());
const rows = Object.fromEntries(ctx.classRows().map((r) => [r.cls + " " + r.name, r]));
console.log("   Zoe kept ID and code:", rows["9X2 Brown, Zoe"].id === id0["8X2 Brown, Zoe"], rows["9X2 Brown, Zoe"].code === "zoe1code22", "| Raj:", rows["9Y1 Patel, Raj"].id === id0["8Y1 Patel, Raj"], "| Amy new:", !Object.values(id0).includes(rows["9X2 New, Amy"].id), "| Sam new for now:", !Object.values(id0).includes(rows["9Y1 Lee, Sam"].id));
j = ctx.sidLink({ cls: "9Y1", name: "Lee, Sam", fromCls: "8Y1" }); console.log("3) teacher links 9Y1 Sam Lee to 8Y1:", j.ok, j.id === id0["8Y1 Lee, Sam"]);
console.log("   history:\n  " + SS.sh["Student history"].v.map((r) => r.slice(0, 3).join(" ") + (r[4] ? " (ended)" : "")).join("\n  "));
const P = ctx.classPairs("9X2"); console.log("4) 9X2's students' classes:", Object.keys(P).join(", "));
const S = ctx.dnClassStats("9X2"); console.log("   Do Now sees last year's lesson:", Object.keys(S.stats), "records:", (S.stats["U12-L1"] || []).length);
ctx.saveRule({ cls: "9X2", dnMode: "mix" }); const d = ctx.dnSet({ cls: "9X2", lesson: "U1-L1" });
console.log("5) 9X2's mix:", (d.qs || []).map((x) => (x ? x.tag : "(own)")).join(" | "));
j = ctx.renameStudent({ cls: "9X2", name: "Cole, Nia", toCls: "9Y1", to: "Nia Cole" }); console.log("6) Nia moved to 9Y1:", j.ok, "ID kept:", ctx.classRows().find((r) => r.name === "Cole, Nia").id === id0["8X2 Cole, Nia"]);
const mp = ctx.sidPairs([ctx.sidOf("9Y1", "Cole, Nia")]); console.log("   her classes:", Object.keys(mp).join(", "));
