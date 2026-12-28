// Handing in and the student's book (build step 4, part 2). Decisions: platform/DECISIONS.md, 21 Dec 2026.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { start, signInWithProvider, googleClaims, bucket, auth, invoke } from "./harness.js";
import { makeFiles } from "../src/files.js";
import { buildApp } from "../src/app.js";

let t, me, other, bStudent, teacher, leader, admin, parent;
const V = "test";
const files = makeFiles(() => bucket);
const post = (who, path, body) => t.request(path, { token: who, body });
const ok = async (who, path, body) => {
  const r = await post(who, path, body);
  assert.equal(r.status, 200, `${path}: ${JSON.stringify(r.json).slice(0, 200)}`);
  return r.json;
};
const no = async (who, path, body, status, error) => {
  const r = await post(who, path, body);
  assert.deepEqual([r.status, r.json.error], [status, error], `${path} ${JSON.stringify(body).slice(0, 80)}`);
};
const rows = async (sql, p = []) => (await t.admin.query(sql, p)).rows;
const page = (n) => `page-${n}-0000`;
const key = (n) => `handin-${n}-0000`;
const stored = async (path) => (await bucket.file(path).download())[0].toString("utf8");
const paths = async (prefix) => (await bucket.getFiles({ prefix }))[0].map((f) => f.name);

const Q = (k, r, x = {}) => ({ k, s: "L.O.1", l: "Q", r, n: r ? 1 : 0, t0: 0, t1: 0, g: null, ...x });
const chapter = (text, x = {}) => ({ unit: "MA-Y8-U2", unitTitle: "Fractions", title: "Faces, edges and vertices", summary: "Exit A 2/3", html: `<h3>${text}</h3>`, stats: { v: 5, qs: [Q("a0-green-0", 1), Q("a0-green-1", 3)] }, ...x });
const work = (lesson, text, x = {}) => ({ lesson, state: JSON.stringify({ text }), whiteboard: "[]", version: V, seen: { tabs: ["p1"], questions: ["a0-green-0"], slides: ["s1"] }, ...x });
const save = (who, lesson, text, x) => ok(who, "/api/lesson/save", work(lesson, text, x));
const handIn = (who, lesson, text, x = {}) => ok(who, "/api/lesson/hand-in", { ...work(lesson, text), id: key(Math.random().toString(36).slice(2)), chapter: chapter(text), ...x });
const book = (who, unit, x = {}) => ok(who, "/api/book/unit", { unit, ...x });
const handins = (lesson, st = "satest001") => rows("select * from handins where student_id = $1 and lesson_id = $2 and not draft order by handed_in_at, id", [st, lesson]);

async function staff(role, uid) {
  const id = t.data.a[role].id;
  await t.admin.query("update staff set email = $2 where id = $1", [id, `${role}.x@testa.example.invalid`]);
  const s = await signInWithProvider("google", googleClaims(uid, `${role}.x@testa.example.invalid`, "testa.example.invalid"));
  assert.ok(s.idToken, s.error);
  return s.idToken;
}

before(async () => {
  t = await start();
  await bucket.deleteFiles();
  await t.admin.query(`insert into settings (school_id, scope, key, value) values ('testa', 'school', 'parentOn', 'true')`);
  me = (await t.codeSignIn("acode001xx")).idToken;
  other = (await t.codeSignIn("acode003xx")).idToken;
  bStudent = (await t.codeSignIn("bcode001xx")).idToken;
  parent = (await t.codeSignIn("aprnt001xx")).idToken;
  teacher = await staff("teacher", "g-teacher");
  leader = await staff("leader", "g-leader");
  admin = await staff("admin", "g-admin");
});
after(async () => t && t.stop());

test("handing in saves the work and records everything: answers, version, what was seen, results and book page", async () => {
  const L = "MA-Y8-U2-L1";
  await save(me, L, "start", { base: 0, page: page("A"), seq: 1, seen: { tabs: ["donow"], questions: [], slides: [] } });
  const r = await handIn(me, "ma-y8-u2-l1", "start, done", { base: 1, page: page("A"), seq: 2 });
  assert.deepEqual([r.handedIn, r.no], [true, 2]);
  assert.equal(JSON.parse((await ok(me, "/api/lesson/load", { lesson: L })).work.state).text, "start, done", "it's saved too");
  const [h] = await handins(L);
  assert.deepEqual([h.id, h.version, h.page_version, h.save_no, h.by_staff_id, h.unit, h.unit_title, h.lesson_title], [r.id, V, V, 2, null, "MA-Y8-U2", "Fractions", "Faces, edges and vertices"]);
  assert.deepEqual(h.seen, { test: { tabs: ["donow", "p1"], questions: ["a0-green-0"], slides: ["s1"] } }, "everything seen since they started");
  assert.equal(h.class_id, t.data.a.classes.c8.id);
  assert.deepEqual([h.results.rf, h.results.tot, h.results.at], [1, 2, new Date(r.at).getTime()]);
  assert.match(h.book_path, /^testa\/books\/satest001\/MA-Y8-U2-L1\/[0-9a-f-]+\.html$/);
  assert.equal(await stored(h.book_path), "<h3>start, done</h3>");
  assert.deepEqual(JSON.parse(await stored(h.work_path)), { state: '{"text":"start, done"}', whiteboard: "[]" });
});

test("a retry counts once: same id, one after another or all at once; a new press is a new hand-in", async () => {
  const L = "MA-Y8-U2-L2", id = key("retry");
  const body = { base: 0, page: page("R"), seq: 1, id };
  const first = await handIn(me, L, "one", body); // the reply never arrives
  const again = await handIn(me, L, "one", body);
  assert.deepEqual([again.handedIn, again.id, again.at], [true, first.id, first.at]);
  // they carry on, then the lost request turns up again: still once, and nothing goes backwards
  await save(me, L, "one two", { base: first.no, page: page("R"), seq: 2 });
  assert.equal((await handIn(me, L, "one", body)).id, first.id);
  assert.equal(JSON.parse((await ok(me, "/api/lesson/load", { lesson: L })).work.state).text, "one two");
  const ids = new Set((await Promise.all(Array.from({ length: 6 }, () => handIn(me, L, "one two three", { base: 2, page: page("R"), seq: 3, id: key("at-once") })))).map((r) => r.id));
  assert.equal(ids.size, 1);
  assert.equal((await handins(L)).length, 2);
  await handIn(me, L, "one two three", { base: 3, page: page("R"), seq: 4 });
  assert.equal((await handins(L)).length, 3, "pressing Hand in again, as today, is another hand-in");
  assert.equal((await paths("testa/books/satest001/MA-Y8-U2-L2/")).length, 6, "two files each and none left over from retries");
});

test("a slow hand-in overtaken by the same page's next save is still handed in, as it was", async () => {
  const L = "MA-Y8-U2-L3";
  await save(me, L, "newer", { base: 0, page: page("S"), seq: 5 });
  const r = await handIn(me, L, "as handed in", { base: 0, page: page("S"), seq: 4 });
  assert.deepEqual([r.handedIn, r.no], [true, null]);
  assert.equal(JSON.parse(JSON.parse(await stored((await handins(L))[0].work_path)).state).text, "as handed in");
  assert.equal(JSON.parse((await ok(me, "/api/lesson/load", { lesson: L })).work.state).text, "newer");
});

test("from an older copy: not handed in, the work is kept, and pressing again on the newer copy works", async () => {
  const L = "MA-Y8-U2-L4";
  await save(me, L, "from home", { base: 0, page: page("H"), seq: 1 });
  const r = await handIn(me, L, "old tab at school", { base: 0, page: page("O"), seq: 1 });
  assert.deepEqual([r.handedIn, r.why, r.kept, r.newest.no], [false, "older", true, 1]);
  assert.equal((await handins(L)).length, 0);
  const kept = (await ok(teacher, "/api/lesson/copies", { student: "satest001", lesson: L })).kept;
  assert.equal(kept.length, 1, "their teacher can get it back");
  assert.equal((await handIn(me, L, "from home", { base: 1, page: page("O2"), seq: 1 })).handedIn, true);
});

test("too long: refused and saved, never cut; the company hears once; nothing is handed in", async () => {
  const L = "MA-Y8-U2-L5";
  const r = await handIn(me, L, "lots", { base: 0, chapter: chapter("x", { html: "x".repeat(15_000_001) }) });
  assert.deepEqual([r.handedIn, r.why, r.part, r.saved, r.no], [false, "too-long", "book", true, 1]);
  const s = await handIn(me, L, "lots more", { base: 1, chapter: chapter("x", { stats: { qs: [Q("a", 1, { l: "x".repeat(1_000_001) })] } }) });
  assert.deepEqual([s.handedIn, s.why, s.part], [false, "too-long", "results"]);
  await handIn(me, L, "lots more", { base: 2, chapter: chapter("x", { html: "x".repeat(15_000_001) }) });
  assert.equal(JSON.parse((await ok(me, "/api/lesson/load", { lesson: L })).work.state).text, "lots more", "the work is saved");
  assert.equal((await handins(L)).length, 0);
  assert.equal((await paths("testa/books/satest001/MA-Y8-U2-L5/")).length, 0);
  const e = await rows("select message, detail, student_id from errors where place = 'hand-in' order by message");
  assert.deepEqual(e.map((x) => [x.message, x.detail]), [["Work too long to hand in (book)", "MA-Y8-U2-L5: 15000001 characters"], ["Work too long to hand in (results)", e[1].detail]]);
  // results over today's 45,000 cut are kept whole; so is a book page right at the limit
  const long = Array.from({ length: 150 }, (_, i) => Q(`a${i}`, 1, { l: "y".repeat(400) }));
  assert.equal((await handIn(me, L, "fits", { base: 2, chapter: chapter("x", { html: "x".repeat(15_000_000), stats: { qs: long } }) })).handedIn, true);
  const [h] = await handins(L);
  assert.equal(h.stats.qs.length, 150);
  assert.equal((await stored(h.book_path)).length, 15_000_000);
});

test("odd characters don't stop a hand-in: half an emoji, a NUL, built-in names as question ids", async () => {
  const L = "MA-Y8-U2-L6";
  const bad = JSON.parse('{"v":5,"qs":[{"k":"__proto__","s":"__proto__","r":1,"n":1,"t0":5},{"k":"constructor","s":"constructor","r":3,"n":2},{"k":"a1","s":"toString","r":1}]}');
  bad.gave = "😀".slice(0, 1) + "\0";
  const r = await handIn(me, L, "½ × π \0 😀", { base: 0, chapter: chapter("😀".slice(0, 1), { title: "What might it be?\0", stats: bad }), seen: { tabs: ["\ud800"], questions: [], slides: [] } });
  assert.equal(r.handedIn, true);
  const [h] = await handins(L);
  assert.deepEqual([h.lesson_title, h.results.rf, h.results.tot], ["What might it be?", 2, 3]);
  assert.equal(JSON.parse(JSON.parse(await stored(h.work_path)).state).text, "½ × π \0 😀", "the answers are exactly as sent");
  assert.deepEqual([{}.q, {}.f, Object.q], [undefined, undefined, undefined], "nothing leaks into the server");
  assert.equal((await book(teacher, "MA-Y8-U2", { student: "satest001" })).chapters.find((c) => c.lesson === L).cs.n, 1);
});

test("what a hand-in must have", async () => {
  const b = { ...work("MA-Y8-U2-L7", "x"), id: key("must"), chapter: chapter("x") };
  await no(me, "/api/lesson/hand-in", { ...b, id: undefined }, 400, "id");
  await no(me, "/api/lesson/hand-in", { ...b, id: "../x" }, 400, "id");
  await no(me, "/api/lesson/hand-in", { ...b, state: "" }, 400, "no-work");
  await no(me, "/api/lesson/hand-in", { ...b, chapter: chapter("x", { html: " " }) }, 400, "no-book-page");
  await no(me, "/api/lesson/hand-in", { ...b, chapter: "x" }, 400, "no-book-page");
  await no(me, "/api/lesson/hand-in", { ...b, lesson: "../x" }, 400, "lesson");
  assert.equal((await t.request("/api/lesson/hand-in", { token: me })).status, 405);
  assert.equal((await t.request("/api/lesson/hand-in", { body: b })).status, 401);
  assert.equal((await handins("MA-Y8-U2-L7")).length, 0);
});

test("if a file can't be stored, nothing is handed in and the retry works", async () => {
  const L = "MA-Y8-U2-L8", body = { ...work(L, "x"), base: 0, page: page("F"), seq: 1, id: key("fails"), chapter: chapter("x") };
  const broken = buildApp({ db: t.db, auth, files: { ...files, putHandedIn: async () => { throw new Error("storage is down (test)"); } } });
  const quiet = console.error;
  console.error = () => {};
  try {
    assert.equal((await invoke(broken.api, { path: "/api/lesson/hand-in", token: me, body })).status, 500);
  } finally {
    console.error = quiet;
  }
  assert.equal((await handins(L)).length, 0);
  assert.equal((await ok(me, "/api/lesson/hand-in", body)).handedIn, true);
  assert.equal((await handins(L)).length, 1);
});

test("in-progress copies: one per lesson, replaced as they work, and never by a page that's behind", async () => {
  const L = "MA-Y8-U3-L1";
  const draft = (text, x) => ok(me, "/api/lesson/in-progress", { lesson: L, version: V, chapter: chapter(text, { unit: "MA-Y8-U3", summary: "In progress" }), ...x });
  await save(me, L, "one", { base: 0, page: page("A"), seq: 1 });
  assert.equal((await draft("one", { base: 1 })).kept, true);
  await save(me, L, "one two", { base: 1, page: page("A"), seq: 2 });
  assert.equal((await draft("one two", { base: 1, page: page("A") })).kept, true, "the same page, on its old number");
  assert.deepEqual(pick(await draft("behind", { base: 1, page: page("B") })), [false, "older"]);
  assert.deepEqual(pick(await draft("x", { base: 2, chapter: chapter("x", { html: "x".repeat(15_000_001) }) })), [false, "too-long"]);
  assert.equal((await paths(`testa/books/satest001/${L}/`)).length, 1, "the replaced page is tidied away");
  let b = await book(me, "MA-Y8-U3");
  assert.deepEqual([b.chapters.length, b.chapters[0].draft, b.chapters[0].summary, b.chapters[0].times, b.chapters[0].versions.length], [1, true, "In progress · ", [], 1]);
  assert.equal((await ok(me, "/api/book/page", { id: b.chapters[0].id })).html, "<h3>one two</h3>");
  // once handed in, the hand-in is what shows, even if they go on working
  await handIn(me, L, "one two three", { base: 2, chapter: chapter("handed in", { unit: "MA-Y8-U3" }) });
  await draft("still going", { base: 3 });
  b = await book(me, "MA-Y8-U3");
  assert.deepEqual([b.chapters[0].draft, b.chapters[0].versions.length], [false, 1]);
  assert.equal((await ok(me, "/api/book/page", { id: b.chapters[0].id })).html, "<h3>handed in</h3>");
});
const pick = (r) => [r.kept, r.why];

// ---------- handing in for a student ----------
const open = (who, lesson, st = "satest001") => ok(who, "/api/lesson/copy", { student: st, lesson });
const handInFor = (who, lesson, x = {}) => post(who, "/api/lesson/hand-in-for", { student: "satest001", lesson, id: key(Math.random().toString(36).slice(2)), version: "newer-page", chapter: chapter("drawn from the saved work", { unit: "MA-Y8-U4" }), ...x });

test("a teacher hands in the last saved work: the server's own copy, unchanged, shown with their name, and counted the same", async () => {
  const L = "MA-Y8-U4-L1";
  await save(me, L, "their own answers", { base: 0, page: page("A"), seq: 1 });
  const c = await open(teacher, L);
  assert.deepEqual([c.no, c.version, JSON.parse(c.state).text], [1, V, "their own answers"]);
  // whatever answers, version, seen or name the request carries, they're ignored
  const r = (await handInFor(teacher, L, { no: c.no, state: '{"text":"changed"}', whiteboard: "changed", seen: { tabs: ["changed"] }, by: "Someone Else", by_staff_id: t.data.a.admin.id })).json;
  assert.equal(r.handedIn, true, JSON.stringify(r));
  const [h] = await handins(L);
  assert.deepEqual(JSON.parse(await stored(h.work_path)), { state: '{"text":"their own answers"}', whiteboard: "[]" });
  assert.deepEqual([h.by_staff_id, h.version, h.page_version, h.save_no], [t.data.a.teacher.id, V, "newer-page", 1]);
  assert.deepEqual(h.seen, { test: { tabs: ["p1"], questions: ["a0-green-0"], slides: ["s1"] } });
  const saved = (await rows("select save_no, saved_at from lesson_progress where student_id = 'satest001' and lesson_id = $1", [L]))[0];
  assert.equal(saved.save_no, 1, "the student's saved work isn't touched");
  assert.equal(h.work_saved_at.getTime(), saved.saved_at.getTime());
  // the student, their parent and staff all see who handed it in, and when the work was saved
  for (const [who, x] of [[me, {}], [parent, {}], [teacher, { student: "satest001" }]]) {
    const ch = (await book(who, "MA-Y8-U4", x)).chapters[0];
    assert.deepEqual([ch.by, ch.draft, ch.times.length, ch.savedAt], ["Test Teacher A", false, 1, saved.saved_at.getTime()]);
  }
  // counted as their own: results, class figures, history
  const b = await book(teacher, "MA-Y8-U4", { student: "satest001" });
  assert.deepEqual([b.chapters[0].cs.n, b.chapters[0].cs.rf, b.hist.find((x) => x.lesson === L).pct], [1, 50, 50]);
  // the student can still carry on and hand in themselves
  await handIn(me, L, "their own answers, finished", { base: 1, chapter: chapter("mine", { unit: "MA-Y8-U4" }) });
  const ch = (await book(me, "MA-Y8-U4")).chapters[0];
  assert.deepEqual([ch.by, ch.versions.map((v) => v.by)], [null, ["Test Teacher A", null]]);
});

test("a teacher's hand-in: retries count once, newer work is never missed, and a copy they brought back is what's handed in", async () => {
  const L = "MA-Y8-U4-L2";
  await no(teacher, "/api/lesson/hand-in-for", { student: "satest001", lesson: L, id: key("none"), no: 0, chapter: chapter("x") }, 404, "nothing-saved");
  await save(me, L, "one", { base: 0, page: page("A"), seq: 1 });
  await save(me, L, "one two", { base: 1, page: page("A"), seq: 2 });
  const late = (await handInFor(teacher, L, { no: 1 })).json; // the student saved again after the teacher opened it
  assert.deepEqual([late.handedIn, late.why, late.newest.no], [false, "changed", 2]);
  const id = key("teacher-retry");
  const a = (await handInFor(teacher, L, { no: 2, id })).json, b = (await handInFor(teacher, L, { no: 2, id })).json;
  assert.deepEqual([a.handedIn, b.id], [true, a.id]);
  assert.equal((await handins(L)).length, 1);
  assert.deepEqual((await handInFor(teacher, L, { no: 2, chapter: chapter("x", { html: "x".repeat(15_000_001) }) })).json.why, "too-long");
  // over 1 MB: the saved work is in a file
  await save(me, L, "big " + "x".repeat(1_200_000), { base: 2, page: page("A"), seq: 3 });
  await save(me, L, "other device", { base: 1, page: page("B"), seq: 1 });
  assert.equal((await handInFor(admin, L, { no: 3 })).json.handedIn, true);
  assert.equal(JSON.parse(JSON.parse(await stored((await handins(L))[1].work_path)).state).text.length, 1_200_004);
  const k = (await ok(teacher, "/api/lesson/copies", { student: "satest001", lesson: L })).kept.find((x) => x.why === "older");
  await ok(teacher, "/api/lesson/recover", { student: "satest001", lesson: L, id: k.id });
  assert.equal((await handInFor(teacher, L, { no: 4 })).json.handedIn, true);
  assert.equal(JSON.parse(JSON.parse(await stored((await handins(L))[2].work_path)).state).text, "other device");
});

test("two separate permissions, each on by default; switching one off leaves the other", async () => {
  const L = "MA-Y8-U4-L3", st = { student: "satest001", lesson: L };
  await save(me, L, "one", { base: 0, page: page("A"), seq: 1 });
  await save(me, L, "two", { base: 0, page: page("B"), seq: 1 });
  const kept = (await ok(teacher, "/api/lesson/copies", st)).kept[0].id;
  const may = async (who) => (await book(who, "MA-Y8-U4", { student: "satest001" })).may;
  const set = (row) => t.admin.query("insert into permissions (school_id, role, staff_id, permission, allowed) values ('testa', $1, $2, $3, $4)", [row.role ?? null, row.staff ?? null, row.p, row.on]);
  const clear = () => t.admin.query("delete from permissions where permission in ('hand-in-for', 'bring-back')");
  assert.deepEqual(await may(teacher), { handInFor: true, bringBack: true });
  assert.deepEqual(await may(leader), { handInFor: false, bringBack: false }, "a leader who doesn't teach the class");

  await set({ role: "teacher", p: "hand-in-for", on: false });
  assert.deepEqual(await may(teacher), { handInFor: false, bringBack: true });
  await no(teacher, "/api/lesson/hand-in-for", { ...st, id: key("off"), no: 1, chapter: chapter("x") }, 403, "not-allowed");
  assert.equal((await ok(teacher, "/api/lesson/copy", { ...st, id: kept })).version, V, "backups still work");
  assert.equal((await handInFor(admin, L, { no: 1 })).json.handedIn, true, "the school admin always can");
  await set({ staff: t.data.a.teacher.id, p: "hand-in-for", on: true }); // this teacher's own setting beats their role's
  assert.equal((await handInFor(teacher, L, { no: 1 })).json.handedIn, true);

  await clear();
  await set({ staff: t.data.a.teacher.id, p: "bring-back", on: false });
  assert.deepEqual(await may(teacher), { handInFor: true, bringBack: false });
  for (const [path, x] of [["copies", {}], ["copy", { id: kept }], ["recover", { id: kept }]]) await no(teacher, `/api/lesson/${path}`, { ...st, ...x }, 403, "not-allowed");
  assert.equal((await handInFor(teacher, L, { no: (await open(teacher, L)).no })).json.handedIn, true, "handing in still works");

  await set({ role: "teacher", p: "hand-in-for", on: false });
  await no(teacher, "/api/lesson/copy", st, 403, "not-allowed"); // neither: they can't open the saved work this way
  // a permission never reaches past the classes someone teaches
  await set({ role: "leader", p: "hand-in-for", on: true });
  await no(leader, "/api/lesson/hand-in-for", { ...st, id: key("lead"), no: 1, chapter: chapter("x") }, 403, "not-your-student");
  await clear();
});

test("who may hand in, and who may read a book", async () => {
  const L = "MA-Y8-U5-L1", f = { lesson: L, id: key("who"), no: 1, chapter: chapter("x", { unit: "MA-Y8-U5" }) };
  await save(me, L, "mine", { base: 0 });
  await handIn(me, L, "mine, done", { base: 1, chapter: chapter("mine", { unit: "MA-Y8-U5" }) });
  await handIn(other, L, "theirs", { base: 0, chapter: chapter("theirs", { unit: "MA-Y8-U5" }), student: "satest001", student_id: "satest001", school: "testb" });
  assert.equal((await handins(L)).length, 1, "naming someone else changes nothing");
  assert.equal((await handins(L, "satest003")).length, 1);
  for (const who of [parent, teacher, admin]) {
    await no(who, "/api/lesson/hand-in", { ...work(L, "x"), id: key("who"), chapter: chapter("x") }, 403, "students-only");
    await no(who, "/api/lesson/in-progress", { lesson: L, chapter: chapter("x") }, 403, "students-only");
  }
  for (const who of [me, parent]) await no(who, "/api/lesson/hand-in-for", { ...f, student: "satest001" }, 403, "staff-only");
  await no(leader, "/api/lesson/hand-in-for", { ...f, student: "satest001" }, 403, "not-your-student");
  await no(teacher, "/api/lesson/hand-in-for", { ...f, student: "satest009" }, 403, "not-your-student");
  await no(admin, "/api/lesson/hand-in-for", { ...f, student: "sbtest001" }, 403, "not-your-student");

  // reading: themselves, their parent, their teacher, leaders and the admin
  const id = (await handins(L))[0].id;
  for (const [who, x] of [[me, {}], [parent, {}], [teacher, { student: "satest001" }], [leader, { student: "satest001" }], [admin, { student: "satest001" }]]) {
    const b = await book(who, "MA-Y8-U5", x);
    assert.deepEqual([b.name, b.cls, b.chapters.length], ["Quillby, Ada", "8X2", 1]);
    assert.equal((await ok(who, "/api/book/page", { id })).html, "<h3>mine</h3>");
    assert.ok((await ok(who, "/api/book/lessons", x)).rows.some((r) => r.id === id));
  }
  // class figures, history and what staff may do are for staff only
  for (const who of [me, parent]) {
    const b = await book(who, "MA-Y8-U5", { student: "satest003" });
    assert.equal(b.name, "Quillby, Ada", "a student or parent gets their own book, whoever they name");
    assert.deepEqual([b.canSet, b.hist, b.may, "cs" in b.chapters[0]], [false, [], undefined, false]);
  }
  assert.deepEqual([(await book(teacher, "MA-Y8-U5", { student: "satest001" })).canSet, (await book(leader, "MA-Y8-U5", { student: "satest001" })).canSet], [true, false]);
  // nobody else
  for (const who of [other, bStudent]) await no(who, "/api/book/page", { id }, 404, "no-hand-in");
  for (const path of ["/api/book/lessons", "/api/book/unit"]) {
    await no(teacher, path, { unit: "MA-Y8-U5", student: "satest009" }, 403, "not-your-student"); // 7Y1: not their class
    for (const who of [teacher, leader, admin]) for (const student of ["sbtest001", undefined, ["satest001"]]) await no(who, path, { unit: "MA-Y8-U5", student }, 403, "not-your-student");
  }
  await t.admin.query("insert into handins (school_id, student_id, lesson_id, unit, book_path) values ('testa', 'satest009', 'MA-Y8-U5-L1', 'MA-Y8-U5', 'testa/books/satest009/x.html'), ('testb', 'sbtest001', 'MA-Y8-U5-L1', 'MA-Y8-U5', 'testb/books/sbtest001/x.html')");
  const [nine] = await handins(L, "satest009"), [bee] = await handins(L, "sbtest001");
  await no(teacher, "/api/book/page", { id: nine.id }, 404, "no-hand-in");
  for (const who of [teacher, leader, admin]) await no(who, "/api/book/page", { id: bee.id }, 404, "no-hand-in");
  await no(admin, "/api/book/page", { id: "x" }, 404, "no-hand-in");
  // parent access off: the parent sees nothing
  await t.admin.query("update settings set value = 'false' where school_id = 'testa' and key = 'parentOn'");
  await no(parent, "/api/book/unit", { unit: "MA-Y8-U5" }, 403, "parent-off");
  await t.admin.query("update settings set value = 'true' where school_id = 'testa' and key = 'parentOn'");
});

test("the test data's older rows: a hand-in with no results, an in-progress copy, and files still in Drive or gone", async () => {
  const list = (await ok(me, "/api/book/lessons", {})).rows.filter((r) => r.unit === "MA-Y8-U1");
  assert.deepEqual(list.map((r) => [r.lesson, r.draft, r.summary, r.by]), [["MA-Y8-U1-L1", false, "7 of 9 right first time", null], ["MA-Y8-U1-L2", true, "In progress · ", null], ["MA-Y8-U1-L3", false, "2 of 9 right first time", "Test Teacher A"]]);
  const gone = await ok(me, "/api/book/page", { id: list[0].id });
  assert.deepEqual([gone.html, gone.missing], ["<p>This hand-in's file could not be opened.</p>", true]);
  await t.admin.query("update handins set book_path = 'drive:abc' where id = $1", [list[0].id]);
  assert.equal((await ok(me, "/api/book/page", { id: list[0].id })).missing, true);
  await t.admin.query(`update handins set stats = '"{\\"qs\\":[{"', results = null where id = $1`, [list[0].id]); // cut short in today's sheet
  const c = (await book(teacher, "MA-Y8-U1", { student: "satest001" })).chapters[0];
  assert.deepEqual([c.lesson, c.stats, c.cs.n], ["MA-Y8-U1-L1", null, 1], "no results of their own; the classmate's still count");
});

test("a class change: the book and results follow the student, and the old class's figures no longer count them", async () => {
  const L = "MA-Y8-U6-L1";
  await handIn(me, L, "a", { base: 0, chapter: chapter("a", { unit: "MA-Y8-U6", stats: { qs: [Q("a", 1)] } }) });
  await handIn(other, L, "b", { base: 0, chapter: chapter("b", { unit: "MA-Y8-U6", stats: { qs: [Q("a", 3)] } }) });
  const cs = async (who, student) => (await book(who, "MA-Y8-U6", { student })).chapters[0].cs;
  assert.deepEqual([(await cs(teacher, "satest001")).n, (await cs(teacher, "satest001")).rf], [2, 50]);
  await t.admin.query("update enrolments set until_at = now() where student_id = 'satest003' and until_at is null");
  await t.admin.query("insert into enrolments (school_id, student_id, class_id, name_then, from_at) values ('testa', 'satest003', $1, 'x', now())", [t.data.a.classes.c7.id]);
  await no(teacher, "/api/book/unit", { unit: "MA-Y8-U6", student: "satest003" }, 403, "not-your-student");
  await no(teacher, "/api/book/page", { id: (await handins(L, "satest003"))[0].id }, 404, "no-hand-in");
  assert.deepEqual([(await cs(teacher, "satest001")).n, (await cs(teacher, "satest001")).rf], [1, 100]);
  const b = await book(admin, "MA-Y8-U6", { student: "satest003" });
  assert.deepEqual([b.cls, b.chapters[0].cs.n, b.chapters[0].cs.rf, b.hist.length > 0], ["7Y1", 1, 0, true]);
  assert.equal((await handins(L, "satest003"))[0].class_id, t.data.a.classes.c8.id, "the hand-in still says which class it was handed in from");
});

test("a student who has left: out of the class's figures now, but their results, history and book all stay", async () => {
  const L = "MA-Y8-U6-L2", st = "satest004";
  const leaver = (await t.codeSignIn("acode004xx")).idToken;
  await handIn(me, L, "a", { base: 0, chapter: chapter("a", { unit: "MA-Y8-U6", stats: { qs: [Q("a", 1)] } }) });
  await handIn(leaver, L, "b", { base: 0, chapter: chapter("b", { unit: "MA-Y8-U6", stats: { qs: [Q("a", 3)] } }) });
  const cs = async () => { const c = (await book(teacher, "MA-Y8-U6", { student: "satest001" })).chapters.find((x) => x.lesson === L).cs; return [c.n, c.rf]; };
  // everything kept about the leaver, as staff see it (class figures, and what may be done for them now, aside)
  const kept = async (who) => {
    const { cls, hist, chapters } = await book(who, "MA-Y8-U6", { student: st });
    const { rows: list } = await ok(who, "/api/book/lessons", { student: st });
    return { cls, hist, list, chapters: chapters.map(({ cs: _, ...c }) => c), html: (await ok(who, "/api/book/page", { id: chapters[0].id })).html };
  };
  const [forAdmin, forLeader, forTeacher] = [await kept(admin), await kept(leader), await kept(teacher)], row = (await handins(L, st))[0];
  assert.deepEqual([forAdmin.cls, forAdmin.hist.some((x) => x.lesson === L && x.pct === 0), forAdmin.chapters.length, forAdmin.html], ["8X2", true, 1, "<h3>b</h3>"]);
  assert.deepEqual(await cs(), [2, 50]);
  // marked as left, whether or not their place in the class has been closed yet
  await t.admin.query("update students set left_at = now() + interval '1 day' where id = $1", [st]);
  assert.deepEqual(await cs(), [2, 50], "leaving tomorrow: still in the class today");
  await t.admin.query("update students set left_at = now() where id = $1", [st]);
  assert.deepEqual(await cs(), [1, 100]);
  await t.admin.query("update enrolments set until_at = now() where student_id = $1 and until_at is null", [st]);
  assert.deepEqual(await cs(), [1, 100]);
  assert.deepEqual([await kept(admin), await kept(leader), await kept(teacher)], [forAdmin, forLeader, forTeacher], "their last class's teacher too, as today");
  await no(teacher, "/api/lesson/hand-in-for", { student: st, lesson: L, id: key("left"), no: 1, chapter: chapter("x") }, 403, "not-your-student"); // reading only
  // another class's teacher gets nothing more than before
  const classes = (await rows("select class_id from class_staff where staff_id = $1", [t.data.a.teacher.id])).map((r) => r.class_id);
  await t.admin.query("delete from class_staff where staff_id = $1", [t.data.a.teacher.id]);
  await no(teacher, "/api/book/unit", { unit: "MA-Y8-U6", student: st }, 403, "not-your-student");
  for (const c of classes) await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c, t.data.a.teacher.id]);
  assert.deepEqual((await handins(L, st))[0], row, "the hand-in, its results and its class then are untouched");
});

test("a whole class handing in at the same moment, each with a 1 MB book page and a retry", async () => {
  const L = "MA-Y8-U7-L1", tokens = [];
  await t.admin.query("update students set left_at = null where id = 'satest004'"); // back, for this test
  for (let i = 1; i <= 10; i++) tokens.push((await t.codeSignIn(`acode${String(i).padStart(3, "0")}xx`)).idToken);
  const html = "x".repeat(1_000_000);
  const all = await Promise.all(tokens.flatMap((who, i) => [0, 1].map(() => handIn(who, L, `s${i}`, { base: 0, page: page(`c${i}`), seq: 1, id: key(`class-${i}`), chapter: chapter("x", { unit: "MA-Y8-U7", html }) }))));
  assert.ok(all.every((r) => r.handedIn));
  const n = (await rows("select count(*)::int as n, count(distinct student_id)::int as s from handins where lesson_id = $1", [L]))[0];
  assert.deepEqual(n, { n: 10, s: 10 });
});

test("deleting a student removes their hand-ins' files too, and nobody else's", async () => {
  assert.ok((await paths("testa/books/satest001/")).length > 10);
  const theirs = (await paths("testa/books/satest003/")).length;
  await t.admin.query("delete from students where id = 'satest001'");
  await files.deleteStudentFiles("testa", "satest001");
  assert.deepEqual([(await paths("testa/books/satest001/")).length, (await paths("testa/books/satest003/")).length], [0, theirs]);
  assert.equal((await rows("select count(*)::int as n from handins where student_id = 'satest001'"))[0].n, 0);
});
