// Runs the real Code.gs Do Now functions against in-memory sheets, a fake class's records and the real recap bank.
const fs = require("fs"), vm = require("vm");
const src = fs.readFileSync("/home/claude/web/live/Code.gs", "utf8");
const BANK = JSON.parse(fs.readFileSync("/home/claude/web/recap_bank.json", "utf8"));
class Sheet { constructor(n) { this.n = n; this.v = []; }
  getDataRange() { const s = this; return { getValues: () => s.v.map((r) => r.slice()) }; }
  appendRow(r) { this.v.push(r.slice()); } getLastRow() { return this.v.length; }
  getRange(r, c, nr = 1, nc = 1) { const s = this; return { setValues: (vals) => { vals.forEach((row, i) => row.forEach((x, j) => { while (s.v.length < r + i) s.v.push([]); s.v[r - 1 + i][c - 1 + j] = x; })); }, setValue: (x) => { s.v[r - 1][c - 1] = x; }, getValues: () => s.v.slice(r - 1, r - 1 + nr).map((row) => row.slice(c - 1, c - 1 + nc)) }; } }
const SS = { sh: {}, getSheetByName(n) { return this.sh[n] || null; }, insertSheet(n) { return (this.sh[n] = new Sheet(n)); } };
const cacheStore = {}, props = {};
const ctx = { console, Date, JSON, Math,
  CacheService: { getScriptCache: () => ({ get: (k) => cacheStore[k] ?? null, put: (k, v) => { cacheStore[k] = v; }, getAll: (ks) => { const o = {}; ks.forEach((k) => { if (k in cacheStore) o[k] = cacheStore[k]; }); return o; }, putAll: (o) => Object.assign(cacheStore, o), remove: (k) => delete cacheStore[k] }) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, setProperty: (k, v) => { props[k] = v; } }) },
  Utilities: {}, ContentService: { createTextOutput: (t) => ({ setMimeType: () => t }), MimeType: {} } };
vm.createContext(ctx); vm.runInContext(src, ctx);
const day = 864e5, NOW = Date.now();
let clock = NOW; ctx.Date = class extends Date { constructor(...a) { if (a.length) super(...a); else super(clock); } static now() { return clock; } };
vm.runInContext("Date = this.Date", ctx);
const names = ["Ava", "Ben", "Cal", "Dee", "Eli", "Fay"];
let BOOK = [], STATS = {}, fid = 0;
function rec(L, at, qsFor, dnFor) { names.forEach((n, i) => { const id = "f" + (++fid); BOOK.push([at + i * 1000, "", "", "8X2", n, L, "", id, "Handed in"]); STATS[id] = JSON.stringify({ qs: qsFor(i), dn: dnFor ? dnFor(i) : [] }); }); }
Object.assign(ctx, { records: () => SS, manifest: () => ({ recap: { v: "t1" } }), pagesFolder: () => ({ getFilesByName: () => { let done = false; return { hasNext: () => !done, next: () => { done = true; return { getBlob: () => ({ getDataAsString: () => JSON.stringify(BANK) }) }; } }; } }),
  classLists: () => ({ "8X2": names }), bookIndex: () => BOOK, rowStats: (rows) => { const o = {}; rows.forEach((r) => { if (STATS[r[7]]) o[r[7]] = STATS[r[7]]; }); return o; },
  who: () => ({ role: "owner", user: "jw" }), mayEdit: () => true });
const q = (k, r) => ({ k, r });
// U11-L10, 25 days ago: a0-yellow-1 wrong first time for 3 of 6 (50%)
rec("U11-L10", NOW - 25 * day, (i) => [q("a0-yellow-1", i < 3 ? 2 : 1), q("a0-green-0", 1)]);
// U12-L1, 8 days ago: a0-red-0 4/6 wrong (67%), a1-green-0 1/6 (17%), exA0 2/6 (33%)
rec("U12-L1", NOW - 8 * day, (i) => [q("a0-red-0", i < 4 ? 3 : 1), q("a1-green-0", i < 1 ? 2 : 1), q("exA0", i < 2 ? 2 : 1)]);
// U12-L2, 2 days ago: a1-yellow-0 2/6 (33%)
rec("U12-L2", NOW - 2 * day, (i) => [q("a1-yellow-0", i < 2 ? 2 : 1), q("a0-green-1", 1)]);
// an open tag on U11-L5 a1-red-2 (Ben)
ctx.sheetOf("Tags", vm.runInContext("TAG_HEAD", ctx)).appendRow([new Date(NOW - 30 * day), "U11-L5", "a1-red-2", "12", "Adds instead of multiplies", "", "8X2", "Ben", "jw", "t1", "open", ""]);
const show = (r) => (r.qs || []).map((x, i) => x ? `${i}: [${x.why}] ${x.src} · ${x.tag} · ${String(x.q).slice(0, 60)}` : `${i}: (the lesson's own)`).join("\n  ");
const cyc = () => ctx.dnCycle("8X2").o;
let r = ctx.dnSet({ cls: "8X2", lesson: "U12-L3" }); console.log("1) default mode:", r.mode, r.def, "\n  " + show(r));
ctx.saveRule({ cls: "8X2", dnMode: "mistakes" }); console.log("rule now:", JSON.stringify(ctx.ruleOf("8X2")));
r = ctx.dnMode({ cls: "8X2", lesson: "U12-L3", mode: "" }); console.log("2) mistakes:\n  " + show(r));
console.log("   cycle:", JSON.stringify(Object.fromEntries(Object.entries(cyc()).map(([k, x]) => [k, x.st + "/" + x.shown]))));
// the class does U12-L3's Do Now today: slot results per student (res 1 right first time, 2 later)
const slotRes = [[1, 1, 1, 1, 1, 2], [2, 2, 2, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 2, 1, 1, 1, 1]]; // 17%, 50%, 0%, 17%
rec("U12-L3", NOW + 1000, () => [], (i) => slotRes.map((s) => ({ res: s[i] })));
clock = NOW + 2 * day; delete cacheStore["dnset:8X2|U12-L4"];
r = ctx.dnSet({ cls: "8X2", lesson: "U12-L4" }); console.log("3) next lesson (U12-L4):\n  " + show(r));
console.log("   cycle:", JSON.stringify(Object.fromEntries(Object.entries(cyc()).map(([k, x]) => [k, x.st + "/" + x.shown + "/" + x.pct + "%"]))));
// two more lessons later the resting one comes back; 15 days later the secured ones come back as checks
rec("U12-L4", clock + 1000, () => [], (i) => [0, 1, 2, 3].map(() => ({ res: 1 })));
for (const [L, plus] of [["U5-L1", 3], ["U5-L2", 4], ["U5-L3", 17]]) { clock = NOW + plus * day; r = ctx.dnSet({ cls: "8X2", lesson: L }); console.log(`4) ${L} (+${plus} days):\n  ` + show(r)); }
console.log("   cycle:", JSON.stringify(Object.fromEntries(Object.entries(cyc()).map(([k, x]) => [k, x.st + "/" + x.shown]))));
// mix
ctx.saveRule({ cls: "8X2", dnMode: "mix" }); clock = NOW; r = ctx.dnMode({ cls: "8X2", lesson: "U6-L1", mode: "mix" }); console.log("5) mix:\n  " + show(r));
// a Do Now question right first time ticks Ben's tag
ctx.tagDone({ cls: "8X2", name: "Ben", src: "U11-L5|a1-red-2" }); console.log("6) Ben's tag now:", ctx.tagRows()[0].st);
console.log("7) class card:", JSON.stringify(ctx.dnInfo({ "8X2": 1 })));
// a fresh class state for the mix
SS.sh["Do Now cycle"] = undefined; SS.sh["Do Now sets"] = undefined; for (const k of Object.keys(cacheStore)) delete cacheStore[k]; SS.sh.Tags.v[1][10] = "open";
clock = NOW; r = ctx.dnMode({ cls: "8X2", lesson: "U6-L2", mode: "mix" }); console.log("8) mix, fresh:\n  " + show(r));
