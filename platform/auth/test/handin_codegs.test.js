// Hand-ins, results, class figures and the book, side by side with today's: the same made-up work is handed in to the
// real src/live/Code.gs (read, never changed; run here with pretend Google services) and to the new server, and the two
// books must match for every student. The only differences allowed are the ones J agreed, each listed where it's checked.
import { test, before, after } from "node:test";
import { toToday, fromToday } from "./today.js";
import assert from "node:assert/strict";
import vm from "node:vm";
import crypto from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { start, signInWithProvider, googleClaims, bucket } from "./harness.js";

const CODE = readFileSync(fileURLToPath(new URL("../../../src/live/Code.gs", import.meta.url)), "utf8");
const CLASS = "8X2";

// ---------- pretend Google services: one spreadsheet, Drive, the cache and the script's properties, all in memory ----------
class Sheet {
  constructor() { this.v = []; }
  getDataRange() { return { getValues: () => this.v.map((r) => r.slice()) }; }
  getLastRow() { return this.v.length; }
  appendRow(r) { this.v.push(r.slice()); }
  getRange(r, c, nr = 1, nc = 1) {
    return {
      getValue: () => this.v[r - 1]?.[c - 1] ?? "",
      getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => this.v[r - 1 + i]?.[c - 1 + j] ?? "")),
      setValues: (rows) => rows.forEach((row, i) => row.forEach((x, j) => { (this.v[r - 1 + i] ||= [])[c - 1 + j] = x; })),
    };
  }
}
function codeGs() {
  const sheets = { Books: new Sheet(), Classes: new Sheet() };
  sheets.Books.appendRow(["Handed in", "Unit", "Unit title", "Class", "Name", "Lesson", "Lesson title", "File", "Summary", "Progress"]);
  sheets.Classes.appendRow(["Class", "Name", "Book code", "Student ID"]);
  const book = { getSheetByName: (n) => sheets[n] || null, insertSheet: (n) => (sheets[n] = new Sheet()) };
  const files = {}, cache = {}, props = {};
  let clock = Date.parse("2026-12-01T09:00:00Z");
  const items = (list) => ({ i: 0, hasNext() { return this.i < list.length; }, next() { return list[this.i++]; } });
  const file = (blob) => {
    const f = { id: crypto.randomUUID(), name: blob.name, text: blob.text, getId: () => f.id, isTrashed: () => false, getUrl: () => `pretend:${f.id}`, setSharing: () => f, setContent: (x) => { f.text = x; }, getBlob: () => ({ getDataAsString: () => f.text }) };
    return (files[f.id] = f);
  };
  const folder = () => {
    const f = { id: crypto.randomUUID(), dirs: {}, files: [], getId: () => f.id, isTrashed: () => false,
      getFoldersByName: (n) => items(f.dirs[n] ? [f.dirs[n]] : []), createFolder: (n) => (f.dirs[n] = folder()),
      getFilesByName: (n) => items(f.files.filter((x) => x.name === n)), createFile: (b) => { const x = file(b); f.files.push(x); return x; } };
    return (files[f.id] = f);
  };
  const root = folder(), get = (id) => { if (!files[id]) throw new Error("gone"); return files[id]; };
  const blob = (text, type, name) => ({ text, name, getAs() { return this; }, setName(n) { this.name = n; return this; } });
  class Clock extends Date { constructor(...a) { if (a.length) super(...a); else super(clock); } static now() { return clock; } }
  const ctx = {
    console, Date: Clock,
    CacheService: { getScriptCache: () => ({ get: (k) => cache[k] ?? null, put: (k, v) => { cache[k] = v; }, getAll: (ks) => Object.fromEntries(ks.filter((k) => k in cache).map((k) => [k, cache[k]])), putAll: (o) => Object.assign(cache, o), remove: (k) => { delete cache[k]; }, removeAll: (ks) => ks.forEach((k) => delete cache[k]) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock: () => {}, hasLock: () => true, releaseLock: () => {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, setProperty: (k, v) => { props[k] = v; }, deleteProperty: (k) => { delete props[k]; }, getProperties: () => props }) },
    SpreadsheetApp: { flush: () => {} },
    DriveApp: { getRootFolder: () => root, getFolderById: get, getFileById: get, Access: {}, Permission: {} },
    Utilities: { newBlob: blob, formatDate: (d) => d.toISOString(), getUuid: () => crypto.randomUUID() },
  };
  vm.createContext(ctx);
  vm.runInContext(CODE, ctx);
  // sign-in is another part's work: here everyone is who they say they are, and "staff" means the class's teacher.
  // Strengths and Mind the Gap (parts 4 and 5 of step 4) and the hand-ins log are left out.
  Object.assign(ctx, { records: () => book, canRead: () => true, canView: () => true, who: (p) => (p && p.key ? { role: "owner", user: "teacher" } : null), log: () => {}, mastSafe: () => null });
  return { ctx, sheets, tick: (ms) => { clock += ms; }, now: () => clock };
}

// ---------- made-up work: the shape of chapterStats() on today's lesson pages, from a fixed seed ----------
let seed = 20261221;
const rand = () => { seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const upTo = (n) => Math.floor(rand() * n);
const LESSONS = [
  { lesson: "MA-Y8-U1-L2", unit: "MA-Y8-U1", unitTitle: "Place value", title: "Sum pyramids" },
  { lesson: "MA-Y8-U14-L9", unit: "MA-Y8-U14", unitTitle: "3D shapes", title: "Faces, edges and vertices" },
  { lesson: "MA-Y8-U14-L10", unit: "MA-Y8-U14", unitTitle: "3D shapes", title: "Cross-sections" },
  { lesson: "MA-Y8-U14-L2", unit: "MA-Y8-U14", unitTitle: "3D shapes", title: "What might it be?" },
];
const KEYS = ["dn0", "dn1", "cc0", "a0-green-0", "a0-green-1", "a0-yellow-0", "a1-red-0", "tp-bronze-0", "exA0"];
function stats() {
  const t0 = Date.parse("2026-12-01T09:00:00Z") + upTo(3e6);
  let at = t0;
  const qs = KEYS.map((k) => {
    const r = upTo(4), x = { k, s: k.startsWith("a1") ? "L.O.2" : k.startsWith("a0") ? "L.O.1" : k.startsWith("dn") ? "DO NOW" : "PRACTICE", l: `Question ${k}`, r, n: r ? 1 + upTo(4) : 0, g: r && rand() < 0.8 ? upTo(240) : null };
    if (r) { x.t0 = at += upTo(200000); if (rand() < 0.7) x.t1 = at += upTo(100000); }
    if (rand() < 0.3) x.o = 1 + upTo(2);
    return x;
  });
  return { v: 5, qs, time: rand() < 0.8 ? { from: t0, to: at + upTo(60000) } : null };
}

let t, old, teacher, students;
const post = async (who, path, body) => {
  const r = await t.request(path, { token: who, body });
  assert.equal(r.status, 200, `${path}: ${JSON.stringify(r.json).slice(0, 200)}`);
  return r.json;
};
const mins = 60_000;

before(async () => {
  t = await start();
  await bucket.deleteFiles();
  await t.admin.query("delete from handins"); // the test data's own hand-ins aren't in Code.gs's sheets
  old = codeGs();
  students = (await t.admin.query("select s.id, s.name from students s join enrolments e on e.student_id = s.id and e.until_at is null join classes c on c.id = e.class_id where s.school_id = 'testa' and c.name = $1 order by s.id", [CLASS])).rows;
  assert.ok(students.length >= 5);
  for (const s of students) {
    old.sheets.Classes.appendRow([CLASS, s.name, "x", s.id]);
    s.token = (await t.codeSignIn(`acode${s.id.slice(-3)}xx`)).idToken;
    s.no = {};
  }
  await t.admin.query("update staff set email = 'teacher.x@testa.example.invalid' where id = $1", [t.data.a.teacher.id]);
  teacher = (await signInWithProvider("google", googleClaims("g-teacher", "teacher.x@testa.example.invalid", "testa.example.invalid"))).idToken;
});
after(async () => t && t.stop());

async function both(s, L, st, { draft = false, summary = "Exit A 2-3" } = {}) {
  const html = `<h3>${L.title}</h3><p>${crypto.randomUUID()}</p>`;
  const chapter = { unit: L.unit, unitTitle: L.unitTitle, title: L.title, summary, html, stats: st };
  old.tick(5 * mins);
  const d = toToday({ lesson: L.lesson, cls: CLASS, name: s.name, score: summary, html: "the PDF", chapter });
  if (draft) old.ctx.saveChapter(d, CLASS, s.name, true); else assert.equal(old.ctx.handin(d).ok, true);
  const base = s.no[L.lesson] || 0;
  if (draft) assert.equal((await post(s.token, "/api/lesson/in-progress", { lesson: L.lesson, version: "v1", base, chapter })).kept, true);
  else s.no[L.lesson] = (await post(s.token, "/api/lesson/hand-in", { lesson: L.lesson, state: `{"t":"${html.length}"}`, whiteboard: "", version: "v1", base, id: crypto.randomUUID(), chapter })).no;
}

// the parts of a book that must match, in the same words. at: only the order is compared (the two clocks differ).
const plain = (x) => JSON.parse(JSON.stringify(x));
const figures = (cs) => cs && plain(cs);
const shapeOf = (b, htmlOf) => ({
  unit: b.unit, unitTitle: b.unitTitle, cls: b.cls, name: b.name, canSet: b.canSet, redo: plain(b.redo), hist: plain(b.hist).map((h) => [h.lesson, h.pct]),
  chapters: plain(b.chapters).map((c) => ({
    lesson: c.lesson, title: c.title, handIns: c.times.length, inOrder: c.times.every((x, i) => !i || x >= c.times[i - 1]), summary: c.summary, stats: c.stats, html: htmlOf(c), qf: c.qf, cs: figures(c.cs),
    versions: c.versions.map((v) => ({ summary: v.summary, draft: v.draft, stats: v.stats, html: htmlOf(v), shown: v.id === c.id })),
  })),
});

async function compare(label) {
  let books = 0;
  for (const s of students) for (const unit of ["MA-Y8-U1", "MA-Y8-U14"]) {
    const theirs = fromToday(old.ctx.readBook({ unit: toToday(unit), cls: CLASS, name: s.name, key: "x" }));
    const ours = await post(teacher, "/api/book/unit", { unit, student: s.id });
    const html = new Map();
    for (const v of ours.chapters.flatMap((c) => c.versions)) html.set(v.id, (await post(teacher, "/api/book/page", { id: v.id })).html);
    // agreed difference: titles keep their punctuation (Code.gs strips it)
    for (const c of ours.chapters) {
      assert.equal(c.title, LESSONS.find((l) => l.lesson === c.lesson).title);
      c.title = old.ctx.clean(c.title, 80);
    }
    assert.deepEqual(shapeOf(ours, (x) => html.get(x.id)), shapeOf(theirs, (x) => old.ctx.readVersion({ id: x.id, key: "x" }).html), `${label}: ${s.name}, ${unit}`);
    if (ours.chapters.length) books++;
  }
  return books;
}

test("the same work gives the same book, results and class figures as Code.gs", async () => {
  // everyone hands in most lessons, some twice, some leave a lesson in progress; a few never start it
  for (const round of [0, 1, 2]) for (const s of students) for (const L of LESSONS) {
    if (rand() < [0.2, 0.55, 0.7][round]) continue;
    await both(s, L, stats(), { draft: rand() < 0.35, summary: `Round ${round + 1}` });
  }
  assert.ok((await compare("after three rounds")) >= students.length);
  const kinds = (await t.admin.query("select count(*) filter (where draft)::int as drafts, count(*) filter (where not draft)::int as handed from handins")).rows[0];
  assert.ok(kinds.drafts >= 3 && kinds.handed >= 10, `enough of each to mean something: ${JSON.stringify(kinds)}`);
});

test("odd results: none sent, an empty question list, nothing tried, and a later hand-in without results", async () => {
  const [a, b, c, d] = students, [L] = LESSONS;
  await both(a, L, stats());
  await both(a, L, {}); // the results from the one before still count, as today
  await both(b, L, { qs: [] });
  await both(c, L, { v: 5, qs: KEYS.map((k) => ({ k, s: "L.O.1", r: 0, n: 0 })) });
  await both(d, L, { v: 5, qs: [null, {}, { s: "no key", r: 1 }, { k: "a1", s: "L.O.1", r: 1, n: 1, t0: 1 }] });
  await compare("odd results");
});

test("hand-ins from before results were kept: worked out from what was saved with them, as Code.gs does", async () => {
  const L = { lesson: "MA-Y8-U1-L7", unit: "MA-Y8-U1", unitTitle: "Place value", title: "Older work" };
  LESSONS.push(L);
  for (const s of students.slice(0, 4)) {
    const st = stats(), id = crypto.randomUUID();
    old.tick(mins);
    // a row in the Books tab with nothing in Results; imported, it has no id, version or results
    const f = old.ctx.folderPath(["older"]).createFile({ text: "old page", name: id });
    old.sheets.Books.appendRow([new Date(old.now()), toToday(L.unit), L.unitTitle, CLASS, s.name, toToday(L.lesson), L.title, f.getId(), "Older", JSON.stringify(st)]);
    const path = `testa/books/${s.id}/${L.lesson}/${id}.html`;
    await bucket.file(path).save("old page");
    await t.admin.query("insert into handins (school_id, student_id, lesson_id, unit, unit_title, lesson_title, summary, stats, book_path, handed_in_at) values ('testa', $1, $2, $3, $4, $5, 'Older', $6, $7, clock_timestamp())",
      [s.id, L.lesson, L.unit, L.unitTitle, L.title, JSON.stringify(st), path]);
  }
  old.ctx.scache().remove("bookindex");
  await compare("older work");
});
