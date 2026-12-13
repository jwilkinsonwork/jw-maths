// Runs the real Code.gs mastery record: a hand-in, Revise, unit tests, a gap that closes only after an independent check a week on,
// the teacher's marks and judgement, the class view, a busy moment (rebuilt on reading), backfill from older sheets, and a full rebuild.
const fs = require("fs"), vm = require("vm"), crypto = require("crypto");
const src = fs.readFileSync("/home/claude/web/live/Code.gs", "utf8");
class Sheet { constructor(n) { this.n = n; this.v = []; }
  getDataRange() { const s = this; return { getValues: () => s.v.map((r) => r.slice()) }; }
  appendRow(r) { this.v.push(r.slice()); } getLastRow() { return this.v.length; } clearContents() { this.v = []; }
  deleteRow(i) { this.v.splice(i - 1, 1); }
  getRange(r, c, nr = 1, nc = 1) { const s = this; return { setValues: (vals) => { vals.forEach((row, i) => row.forEach((x, j) => { while (s.v.length < r + i) s.v.push([]); s.v[r - 1 + i][c - 1 + j] = x; })); }, setValue: (x) => { while (s.v.length < r) s.v.push([]); s.v[r - 1][c - 1] = x; },
    getValue: () => (s.v[r - 1] || [])[c - 1] ?? "",
    getValues: () => s.v.slice(r - 1, r - 1 + nr).map((row) => { const o = []; for (let j = 0; j < nc; j++) o.push(row[c - 1 + j] ?? ""); return o; }),
    createTextFinder: (t) => { const f = { matchEntireCell: () => f, findAll: () => { const out = []; for (let i = r - 1; i < Math.min(s.v.length, r - 1 + nr); i++) for (let j = c - 1; j < c - 1 + nc; j++) if (String(s.v[i][j] ?? "") === t) out.push({ getRow: () => i + 1 }); return out; } }; return f; } }; } }
const SS = { sh: {}, getSheetByName(n) { return this.sh[n] || null; }, insertSheet(n) { return (this.sh[n] = new Sheet(n)); } };
const cacheStore = {}, props = {}; let BUSY = false;
let NOW = Date.UTC(2026, 9, 5, 10); const RealDate = Date; class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(NOW); } static now() { return NOW; } }
const ctx = { console, Date: FakeDate, JSON, Math,
  CacheService: { getScriptCache: () => ({ get: (k) => cacheStore[k] ?? null, put: (k, v) => { cacheStore[k] = v; }, getAll: () => ({}), putAll: (o) => Object.assign(cacheStore, o), remove: (k) => delete cacheStore[k], removeAll: (ks) => ks.forEach((k) => delete cacheStore[k]) }) },
  LockService: { getScriptLock: () => ({ tryLock: () => !BUSY, hasLock: () => false, releaseLock: () => {} }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, setProperty: (k, v) => { props[k] = v; }, deleteProperty: (k) => delete props[k] }) },
  SpreadsheetApp: { flush: () => {} },
  Utilities: { getUuid: () => crypto.randomUUID(), computeDigest: () => [...crypto.randomBytes(32)].map((b) => (b > 127 ? b - 256 : b)), DigestAlgorithm: {} } };
vm.createContext(ctx); vm.runInContext(src, ctx);
Object.assign(ctx, { records: () => SS, who: () => ({ role: "owner", user: "jw" }), mayEdit: () => true, maySee: () => true, canView: () => true, canRead: () => true, isOwner: () => true, bookIndex: () => [], logError: (d) => console.log("  logged:", d.msg) });
SS.insertSheet("Classes").v = [["Class", "Name", "Book code"], ["8X2", "Brown, Zoe", "zoe1code22"], ["8X2", "Cole, Nia", "nia1code22"], ["8X2", "Lee, Sam", "sam1code22"]];
ctx.classRows(); // gives everyone a Student ID
const day = 864e5, D = (t) => new RealDate(t).toISOString().slice(0, 10), st = (cls, name) => Object.fromEntries(ctx.mastRows(ctx.mastSid(cls, name), true).map((r) => [r.o, r]));
const show = (r) => r ? `${r.st} (score ${r.s}${r.flag ? ", flagged " + D(r.flag) : ""}${r.due ? ", check due " + D(r.due) : ""}${r.over ? ", OVERDUE" : ""})` : "none";
let ok = true; const expect = (what, got, want) => { const p = got === want; if (!p) ok = false; console.log(`   ${p ? "✓" : "✗"} ${what}: ${got}${p ? "" : " (wanted " + want + ")"}`); };

console.log("1) 5 Oct: Zoe hands in U14-L10. L.O.1: 1 of 4 right first time, exit A wrong; L.O.2: all right, exit A right");
const qs = [["a0-green-0", 1], ["a0-yellow-0", 3], ["a0-yellow-1", 3], ["a0-red-0", 3], ["a1-green-0", 1], ["a1-yellow-0", 1], ["a1-red-0", 1], ["tp-silver-1", 1, 2]].map(([k, r, o]) => ({ k, r, o }));
const stats = { los: [{ head: "Why length × width × height?" }, { head: "Explaining and working backwards" }], qs, exit: [{ lo: 1, res: 3 }, { lo: 2, res: 1 }], exitB: [] };
ctx.mastAdd("8X2", "Brown, Zoe", ctx.mastFromStats("8X2", "Brown, Zoe", "U14-L10", stats, NOW), "Brown, Zoe");
let S = st("8X2", "Brown, Zoe"); console.log("   L.O.1:", show(S["U14-L10#1"]), "| L.O.2:", show(S["U14-L10#2"]), "| title:", S["U14-L10#1"].title);
expect("L.O.1", S["U14-L10#1"].st, "needs"); expect("L.O.2", S["U14-L10#2"].st, "secure");

console.log("2) 7 Oct: Revise — Zoe marks two L.O.1 mistakes 'Got it'");
NOW += 2 * day; ctx.revSave({ cls: "8X2", name: "Brown, Zoe", unit: "U14", lesson: "U14-L10", k: "a0-yellow-0", st: "got" }); ctx.revSave({ cls: "8X2", name: "Brown, Zoe", unit: "U14", lesson: "U14-L10", k: "a0-yellow-1", st: "got" });
S = st("8X2", "Brown, Zoe"); console.log("   L.O.1:", show(S["U14-L10#1"]));
expect("still needs work (self-marking alone counts for little)", S["U14-L10#1"].st, "needs");
NOW += 1 * day; ctx.relearnSave({ cls: "8X2", name: "Brown, Zoe", lesson: "U14-L10", k: "a0-red-0", status: "done" });
S = st("8X2", "Brown, Zoe"); console.log("   8 Oct after a Relearn done:", show(S["U14-L10#1"]));
expect("improving after Revise + Relearn", S["U14-L10#1"].st, "improving");

console.log("3) 10 Oct: unit test — L.O.1 question right (independent, but only 5 days after the gap was flagged)");
NOW += 2 * day; ctx.utSubmit({ cls: "8X2", name: "Brown, Zoe", unit: "U14", unitName: "Volume", items: [{ l: "U14-L10", s: "0-red-1", m: 2, got: 2 }, { l: "U14-L10", s: "st-U14L10-vol", o: 1, m: 3, got: 3 }, { l: "X", s: "xt-U14-equation", m: 3, got: 0 }], dg: [] });
S = st("8X2", "Brown, Zoe"); console.log("   L.O.1:", show(S["U14-L10#1"]));
expect("still improving: too soon to close the gap", S["U14-L10#1"].st, "improving");
console.log("4) 20 Oct: check due? Revise should see it as overdue");
NOW += 10 * day; S = st("8X2", "Brown, Zoe"); expect("overdue flag", S["U14-L10#1"].over, 1);
console.log("5) 20 Oct: another unit test, L.O.1 right again (12 days after flagging)");
ctx.utSubmit({ cls: "8X2", name: "Brown, Zoe", unit: "U14", unitName: "Volume", items: [{ l: "U14-L10", s: "0-yellow-2", m: 1, got: 1 }, { l: "U14-L10", s: "1-red-0", m: 2, got: 2 }], dg: [] });
S = st("8X2", "Brown, Zoe"); console.log("   L.O.1:", show(S["U14-L10#1"]), "resolved", D(S["U14-L10#1"].res));
expect("resolved: secure", S["U14-L10#1"].st, "secure");
console.log("   history:", S["U14-L10#1"].hist.map((h) => `${D(h[0])} ${h[1]} (${h[2]}, ${h[3]})`).join(" → "));
console.log("   how it was reached:", JSON.stringify(S["U14-L10#1"].by));

console.log("6) Nia: teacher marks her exit ticket A L.O.1 (written) not yet, then pass; teacher judgement on L.O.2");
ctx.qMark({ cls: "8X2", lesson: "U14-L10", q: "exA0", marks: [{ name: "Cole, Nia", v: 0 }] }); let N = st("8X2", "Cole, Nia"); expect("mark not yet → needs", N["U14-L10#1"].st, "needs");
NOW += 1 * day; ctx.qMark({ cls: "8X2", lesson: "U14-L10", q: "exA0", marks: [{ name: "Cole, Nia", v: 1 }] }); N = st("8X2", "Cole, Nia");
expect("same mark changed to pass replaces it (gap stays open until a week on)", N["U14-L10#1"].st, "improving");
const j = ctx.masteryJudge({ cls: "8X2", name: "Cole, Nia", o: "U14-L10#2", v: "needs", note: "couldn't explain it" }); expect("teacher judgement", j.rows.find((r) => r.o === "U14-L10#2").st, "needs");

console.log("7) busy moment: Sam's hand-in arrives while the script is locked");
BUSY = true; ctx.mastAdd("8X2", "Lee, Sam", ctx.mastFromStats("8X2", "Lee, Sam", "U14-L10", stats, NOW), "Lee, Sam"); BUSY = false;
const sid = ctx.mastSid("8X2", "Lee, Sam"); expect("marked to work out later", props["MDIRTY:" + sid], "1");
const Sm = st("8X2", "Lee, Sam"); expect("worked out when read", Sm["U14-L10#1"] && Sm["U14-L10#1"].st, "needs"); expect("flag cleared", props["MDIRTY:" + sid], undefined);

console.log("8) class view");
const c = ctx.masteryClass({ cls: "8X2" }); c.students.forEach((x) => console.log(`   ${x.name}: ${JSON.stringify(x.n)} needs: ${x.needs.join(", ")}`));
const g = ctx.masteryGet({ cls: "8X2", name: "Brown, Zoe", key: "k", ev: 1 }); console.log("   Zoe's evidence rows:", g.ev.length, "| first:", g.ev[0].src, g.ev[0].d);

console.log("9) rebuild from the evidence gives the same statuses");
const before = JSON.stringify(["Brown, Zoe", "Cole, Nia", "Lee, Sam"].map((n) => ctx.mastRows(ctx.mastSid("8X2", n), true).map((r) => [r.o, r.st, r.s, r.hist]))); ctx.masteryRebuild({});
const after = JSON.stringify(["Brown, Zoe", "Cole, Nia", "Lee, Sam"].map((n) => ctx.mastRows(ctx.mastSid("8X2", n), true).map((r) => [r.o, r.st, r.s, r.hist]))); expect("same after rebuild", before === after, true);

console.log("10) backfill from older sheets (fresh evidence)");
const R = SS.sh["Results"] || SS.insertSheet("Results"); R.v = [ctx.RESULTS_HEAD || ["Time", "Class", "Name", "Lesson", "Data"], [new RealDate(NOW - 30 * day), "8X2", "Lee, Sam", "U14-L9", JSON.stringify({ at: NOW - 30 * day, q: { "a0-green-0": [1, 1, -1], "a0-red-0": [3, 3, -1], "a1-yellow-0": [1, 1, -1], "exA0": [3, 1, -1], "exA1": [1, 1, -1], "tp-gold-0": [1, 1, -1, 2] } })]];
cacheStore.results && delete cacheStore.results;
const bf = ctx.masteryBackfill({ force: 1 }); console.log("   ", JSON.stringify(bf));
const Sb = st("8X2", "Lee, Sam"); console.log("   Sam U14-L9 L.O.1:", show(Sb["U14-L9#1"]), "| L.O.2:", show(Sb["U14-L9#2"]));
const Zb = st("8X2", "Brown, Zoe"); expect("Zoe's unit tests came back from their own sheet (6 of 6 marks, 2 attempts, the stepped one via its L.O.)", JSON.stringify(Zb["U14-L10#1"].by.test.slice(0, 3)), "[6,6,2]");
expect("and her Revise marks", JSON.stringify(Zb["U14-L10#1"].by.revise.slice(0, 3)), "[2,2,2]");
console.log(ok ? "\nALL PASS" : "\nSOME FAILED");
