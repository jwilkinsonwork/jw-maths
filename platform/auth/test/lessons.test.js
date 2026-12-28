// Saving and loading a lesson (build step 4, part 1). J, 21 Dec 2026: an older save never replaces a newer one, the
// refused copy is kept for staff to bring back, and no work is ever lost.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { start, signInWithProvider, googleClaims, bucket } from "./harness.js";
import { makeFiles } from "../src/files.js";

let t, me, other, bStudent, teacher, leader, admin, parent;
const L = "MA-Y8-U1-L3"; // nobody has saved work for it in the test data
const V = "test";

const files = makeFiles(() => bucket);
const post = (who, path, body) => t.request(path, { token: who, body });
const save = async (who, lesson, text, x = {}) => (await post(who, "/api/lesson/save", { lesson, state: JSON.stringify({ text }), whiteboard: "[]", version: V, seen: { tabs: [], questions: [], slides: [] }, ...x })).json;
const load = async (who, lesson) => (await post(who, "/api/lesson/load", { lesson })).json;
const textOf = (r) => JSON.parse(r.work.state).text;
const rows = async (sql, p = []) => (await t.admin.query(sql, p)).rows;
const page = (n) => `page-${n}-0000`;
const paths = async (prefix = "") => (await bucket.getFiles({ prefix }))[0].map((f) => f.name);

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

test("nothing saved yet; then a save comes back exactly as sent, on any device", async () => {
  const { leaving, ...first } = await load(me, L);
  assert.deepEqual(first, { ok: true, work: null, copy: null, otherCopies: [], redo: [], need: null, due: null, doNow: null, marking: {} });
  assert.ok(leaving === null || leaving.from < leaving.to, "today's school hours, if today is a school day (leaving.test.js has the rest)");
  const state = JSON.stringify({ qs: [1, null], text: "½ × π ≈ 1.57 “quoted” \u0000 😀" });
  const r = (await post(me, "/api/lesson/save", { lesson: "ma-y8-u1-l3", state, whiteboard: '[{"p":[1,2]}]', version: V, base: 0, page: page(1), seq: 1 })).json;
  assert.deepEqual([r.saved, r.no], [true, 1]);
  const l = await load(me, L);
  assert.deepEqual([l.work.state, l.work.whiteboard, l.work.no, l.work.version, l.copy], [state, '[{"p":[1,2]}]', 1, V, "latest"]);
});

test("every version and everything seen is recorded, version by version, and only ever grows", async () => {
  const lesson = "MA-Y8-U1-L4";
  await save(me, lesson, "a", { base: 0, seen: { tabs: ["donow", "p1"], questions: ["dn0"], slides: ["s1", "s2"] } });
  await save(me, lesson, "ab", { base: 1, seen: { tabs: ["p1", "exit"], questions: ["dn1"], slides: [] } });
  await save(me, lesson, "abc", { base: 2, version: "newer1", seen: { tabs: ["p1"], questions: ["dn0"], slides: ["s9"] } });
  const r = (await rows("select version, seen from lesson_progress where student_id = 'satest001' and lesson_id = $1", [lesson]))[0];
  assert.equal(r.version, "newer1");
  assert.deepEqual(r.seen, {
    test: { tabs: ["donow", "p1", "exit"], questions: ["dn0", "dn1"], slides: ["s1", "s2"] },
    newer1: { tabs: ["p1"], questions: ["dn0"], slides: ["s9"] },
  });
});

test("a missing or unknown version, or a bad 'seen', never stops a save; an unknown version is logged once", async () => {
  const lesson = "MA-Y8-U1-L2";
  for (const [i, x] of [{ version: undefined, seen: "rubbish" }, { version: "__proto__", seen: { tabs: "x", questions: [1, null, {}], slides: [["s1"]] } }, { version: "constructor", seen: null }, { version: "constructor" }].entries()) {
    assert.equal((await save(other, lesson, `try ${i}`, { base: i, ...x })).saved, true, JSON.stringify(x));
  }
  const e = await rows("select version from errors where student_id = 'satest003' and place = 'lesson' order by at, version");
  assert.deepEqual(e.map((x) => x.version).sort(), ["constructor", "unknown"]);
});

test("an older save never replaces a newer one: it's kept, and the student is told which copy is which", async () => {
  const lesson = "MA-Y8-U2-L1";
  await save(me, lesson, "start", { base: 0, page: page("A"), seq: 1 });
  // two devices both open save 1
  const b = await save(me, lesson, "start, tablet", { base: 1, page: page("B"), seq: 1 });
  assert.deepEqual([b.saved, b.no], [true, 2]);
  const c = await save(me, lesson, "start, chromebook", { base: 1, page: page("C"), seq: 1 });
  assert.deepEqual([c.saved, c.why, c.kept, c.newest.no], [false, "older", true, 2]);
  const l = await load(me, lesson);
  assert.equal(textOf(l), "start, tablet");
  assert.equal(l.copy, "latest");
  assert.equal(l.otherCopies.length, 1, "told that another copy is kept");
  // the refused page stays open and goes on saving: its one kept copy moves on with it
  await save(me, lesson, "start, chromebook, more", { base: 1, page: page("C"), seq: 2 });
  const k = await rows("select why, state from lesson_save_backups where student_id = 'satest001' and lesson_id = $1", [lesson]);
  assert.deepEqual(k.map((x) => [x.why, JSON.parse(x.state).text]), [["older", "start, chromebook, more"]]);
});

test("a page that never loaded the saved work can't blank it", async () => {
  const lesson = "MA-Y8-U2-L2";
  await save(me, lesson, "an hour of work", { base: 0 });
  assert.equal((await save(me, lesson, "", { base: 0, page: page("blank"), seq: 1 })).saved, false);
  assert.equal((await save(me, lesson, "", { base: undefined })).saved, false);
  assert.equal((await save(me, lesson, "", { base: 99 })).saved, false, "a number that never existed");
  for (const state of [undefined, "", "  ", 7, null]) {
    const r = await post(me, "/api/lesson/save", { lesson, state, base: 1 });
    assert.deepEqual([r.status, r.json.error], [400, "no-work"]);
  }
  assert.equal(textOf(await load(me, lesson)), "an hour of work");
});

test("a lost reply: the retry counts once, and the same page carries on", async () => {
  const lesson = "MA-Y8-U2-L3", p = page("R");
  await save(me, lesson, "one", { base: 0, page: p, seq: 1 }); // the reply never arrives
  assert.deepEqual(pick(await save(me, lesson, "one", { base: 0, page: p, seq: 2 })), [true, 1], "the same work again");
  assert.deepEqual(pick(await save(me, lesson, "one two", { base: 0, page: p, seq: 3 })), [true, 2], "the same page, still on its old number");
  // a save sent earlier turns up late: it doesn't go backwards, and it's still kept
  const late = await save(me, lesson, "one t", { base: 0, page: p, seq: 2 });
  assert.deepEqual([late.saved, late.why], [false, "late"]);
  assert.equal(textOf(await load(me, lesson)), "one two");
  assert.equal((await load(me, lesson)).otherCopies.length, 0, "the student isn't told about late arrivals from their own page");
});
const pick = (r) => [r.saved, r.no];

test("staff bring a kept copy back; the copy it replaces is kept too, and an open page can't undo it", async () => {
  const lesson = "MA-Y8-U2-L1"; // from the test above: saved "start, tablet", kept "start, chromebook, more"
  const list = (await post(teacher, "/api/lesson/copies", { student: "satest001", lesson })).json;
  assert.equal(list.kept.length, 1);
  const seen = (await post(teacher, "/api/lesson/copy", { student: "satest001", lesson, id: list.kept[0].id })).json;
  assert.equal(JSON.parse(seen.state).text, "start, chromebook, more", "they can look before bringing it back");
  const r = await post(teacher, "/api/lesson/recover", { student: "satest001", lesson, id: list.kept[0].id });
  assert.deepEqual([r.status, r.json.recovered, r.json.no], [200, true, 3]);
  const l = await load(me, lesson);
  assert.deepEqual([textOf(l), l.copy, l.otherCopies.length], ["start, chromebook, more", "recovered", 1]);
  // the tablet is still open on save 2
  assert.equal((await save(me, lesson, "start, tablet, more", { base: 2, page: page("B"), seq: 2 })).saved, false);
  const all = (await post(admin, "/api/lesson/copies", { student: "satest001", lesson })).json;
  assert.equal(all.kept.length, 3);
  const row = (await rows("select recovered_by_staff_id from lesson_progress where student_id = 'satest001' and lesson_id = $1", [lesson]))[0];
  assert.equal(row.recovered_by_staff_id, t.data.a.teacher.id, "who brought it back is recorded");
  // the student carries on from it
  assert.deepEqual(pick(await save(me, lesson, "start, chromebook, more, done", { base: 3, page: page("D"), seq: 1 })), [true, 4]);
  assert.equal((await load(me, lesson)).copy, "latest");
});

test("who may do what", async () => {
  const lesson = "MA-Y8-U2-L1";
  const id = (await post(teacher, "/api/lesson/copies", { student: "satest001", lesson })).json.kept[0].id;
  const no = async (who, path, body, status, error) => {
    const r = await post(who, path, body);
    assert.deepEqual([r.status, r.json.error], [status, error], `${path} ${JSON.stringify(body).slice(0, 80)}`);
  };
  // only students save and load their own; naming someone else changes nothing
  for (const who of [parent, teacher, admin]) {
    await no(who, "/api/lesson/save", { lesson, state: "{}", base: 4 }, 403, "students-only");
    await no(who, "/api/lesson/load", { lesson }, 403, "students-only");
  }
  await save(other, lesson, "mine", { base: 0, student: "satest001", student_id: "satest001", personId: "satest001", school: "testb" });
  assert.equal(textOf(await load(other, lesson)), "mine");
  assert.equal(textOf(await load(me, lesson)), "start, chromebook, more, done");
  assert.equal((await load(bStudent, lesson)).work, null, "another school's student sees none of it");
  // kept copies: the class's teachers and the school admin only
  for (const path of ["/api/lesson/copies", "/api/lesson/copy", "/api/lesson/recover"]) {
    for (const who of [me, parent]) await no(who, path, { student: "satest001", lesson, id }, 403, "staff-only");
    await no(leader, path, { student: "satest001", lesson, id }, 403, "not-your-student");
    await no(teacher, path, { student: "satest009", lesson, id }, 403, "not-your-student"); // 7Y1: not their class
    await no(admin, path, { student: "sbtest001", lesson, id }, 403, "not-your-student"); // another school
    await no(teacher, path, { student: ["satest001"], lesson, id }, 403, "not-your-student");
  }
  await no(teacher, "/api/lesson/recover", { student: "satest003", lesson, id }, 404, "no-copy"); // someone else's copy
  await no(teacher, "/api/lesson/recover", { student: "satest001", lesson, id: "x" }, 404, "no-copy");
  await no(me, "/api/lesson/save", { lesson: "../x", state: "{}" }, 400, "lesson");
  assert.equal((await t.request("/api/lesson/save?lesson=MA-Y8-U1-L1&state=x", { token: me })).status, 405, "a save must be a POST");
  assert.equal((await t.request("/api/lesson/load", { body: { lesson } })).status, 401);
});

test("a class change moves the right to bring work back with the student", async () => {
  const q = { student: "satest003", lesson: "MA-Y8-U2-L1" };
  assert.equal((await post(teacher, "/api/lesson/copies", q)).status, 200);
  await t.admin.query("update enrolments set until_at = now() where student_id = 'satest003' and until_at is null");
  await t.admin.query("insert into enrolments (school_id, student_id, class_id, name_then, from_at) values ('testa', 'satest003', $1, 'x', now())", [t.data.a.classes.c7.id]);
  assert.equal((await post(teacher, "/api/lesson/copies", q)).status, 403);
  assert.equal((await post(admin, "/api/lesson/copies", q)).status, 200);
});

const big = (s) => s + "x".repeat(1_200_000);

test("work over 1 MB goes to the school's own folder, comes back whole, and old files are tidied only when replaced", async () => {
  const lesson = "MA-Y8-U3-L1", dir = `testa/saves/satest001/${lesson}/`;
  assert.equal((await save(me, lesson, big("one "), { base: 0 })).saved, true);
  assert.equal((await save(me, lesson, big("two "), { base: 1 })).saved, true);
  assert.equal(textOf(await load(me, lesson)), big("two "));
  assert.equal((await paths(dir)).length, 1, "the replaced file is tidied away");
  assert.equal((await save(me, lesson, big("older "), { base: 1, page: page("big"), seq: 1 })).saved, false);
  assert.equal((await save(me, lesson, big("older still going "), { base: 1, page: page("big"), seq: 2 })).saved, false);
  assert.equal((await paths(dir)).length, 2);
  const id = (await post(teacher, "/api/lesson/copies", { student: "satest001", lesson })).json.kept[0].id;
  assert.equal((await post(teacher, "/api/lesson/recover", { student: "satest001", lesson, id })).status, 200);
  assert.equal(textOf(await load(me, lesson)), big("older still going "));
  // replacing the recovered copy must not take the kept copies' files with it
  assert.equal((await save(me, lesson, "small now", { base: 3 })).saved, true);
  const kept = (await post(teacher, "/api/lesson/copies", { student: "satest001", lesson })).json.kept;
  const texts = [];
  for (const k of kept) texts.push(JSON.parse((await post(teacher, "/api/lesson/copy", { student: "satest001", lesson, id: k.id })).json.state).text.slice(0, 20));
  assert.deepEqual(texts.map((x) => x.replace(/x+$/, "")).sort(), ["older still going ", "two "]);
  assert.equal((await rows("select count(*)::int as n from lesson_progress where storage_path is not null and storage_path not like school_id || '/%'"))[0].n, 0);
  // nobody reaches a file without going through the server
  const host = process.env.FIREBASE_STORAGE_EMULATOR_HOST;
  const f = (await paths(dir))[0];
  for (const token of [null, me, teacher]) {
    const r = await fetch(`http://${host}/v0/b/${bucket.name}/o/${encodeURIComponent(f)}?alt=media`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
    assert.equal(r.status, 403, "the file itself is closed to everyone");
  }
});

test("if the file can't be stored, the save fails and the last saved work is untouched", async () => {
  const lesson = "MA-Y8-U3-L2";
  await save(me, lesson, "safe", { base: 0 });
  const { buildApp } = await import("../src/app.js");
  const { auth, invoke } = await import("./harness.js");
  const broken = buildApp({ db: t.db, auth, files: { ...files, putSave: async () => { throw new Error("storage is down (test)"); } } });
  const quiet = console.error;
  console.error = () => {};
  try {
    const r = await invoke(broken.api, { path: "/api/lesson/save", token: me, body: { lesson, state: JSON.stringify({ text: big("") }), base: 1 } });
    assert.equal(r.status, 500, "the page is told, so it keeps the work and tries again");
  } finally {
    console.error = quiet;
  }
  const l = await load(me, lesson);
  assert.deepEqual([textOf(l), l.work.no], ["safe", 1]);
});

test("eight devices saving at the same instant from the same copy: exactly one is saved, the other seven are kept", async () => {
  const lesson = "MA-Y8-U3-L3";
  for (let round = 0; round < 6; round++) {
    const base = round; // each round starts from the last round's saved copy
    const all = await Promise.all(Array.from({ length: 8 }, (_, i) => save(me, lesson, `r${round} d${i}`, { base, page: page(`r${round}d${i}`), seq: 1 })));
    assert.equal(all.filter((r) => r.saved).length, 1, `round ${round}`);
    assert.equal(all.filter((r) => !r.saved && r.kept).length, 7);
  }
  const have = new Set([textOf(await load(me, lesson)), ...(await rows("select state from lesson_save_backups where student_id = 'satest001' and lesson_id = $1", [lesson])).map((r) => JSON.parse(r.state).text)]);
  // the winners of rounds 0 to 4 were replaced by a save that started from them; every other save is still there
  assert.equal(have.size, 6 * 7 + 1);
});

// The main test: devices opening, saving, retrying, losing replies, arriving late and saving at the same moment, with
// staff bringing copies back in between. Every piece of work the server ever received must still be somewhere.
const covered = { saved: 0, older: 0, late: 0, recovered: 0 };
const RUNS = [1, 2, 3, 4, 5, 6, 7, 8];
for (const seed of RUNS) {
  test(`no work is ever lost, whatever order things arrive in (run ${seed})`, async () => {
    let s = seed * 7919;
    const rnd = (n) => { s = (s * 1103515245 + 12345) & 0x7fffffff; return (s >> 8) % n; };
    const lesson = `MA-Y8-U9-L${seed}`;
    const pages = [];
    const sent = new Set();
    let n = 0, reloads = 0;
    const got = { saved: 0, older: 0, late: 0, recovered: 0 };
    const open = async () => {
      const l = await load(me, lesson);
      pages.push({ id: page(`${seed}x${pages.length}`), base: l.work ? l.work.no : 0, seq: 0, items: l.work ? JSON.parse(l.work.state).items : [], delayed: [] });
    };
    const reload = async (p) => {
      const l = await load(me, lesson);
      Object.assign(p, { id: page(`${seed}r${++reloads}`), base: l.work.no, seq: 0, items: JSON.parse(l.work.state).items });
    };
    const send = async (p, body, loseReply) => {
      const r = (await post(me, "/api/lesson/save", body)).json;
      assert.equal(r.ok, true, JSON.stringify(r));
      for (const x of JSON.parse(body.state).items) sent.add(x);
      if (r.saved) { got.saved++; if (!loseReply) p.base = Math.max(p.base, r.no); } else {
        got[r.why]++;
        if (r.why === "older" && rnd(3) === 0) await reload(p); // told there's a newer copy, the student reloads
      }
    };
    const write = (p) => { // each save adds one new piece of work; now and then it's over 1 MB
      p.items = [...p.items, `w${++n}`];
      const pad = rnd(12) === 0 ? "x".repeat(1_100_000) : "";
      return { lesson, state: JSON.stringify({ items: p.items, pad }), whiteboard: "", version: V, base: p.base, page: p.id, seq: ++p.seq };
    };
    await open();
    for (let i = 0; i < 90; i++) {
      const p = pages[rnd(pages.length)];
      const what = rnd(20);
      if (what < 2 && pages.length < 8) await open();
      else if (what < 11) await send(p, write(p), rnd(5) === 0);
      else if (what < 12) p.delayed.push(write(p)); // sent, but slow to arrive
      else if (what < 13) { const slow = write(p); await send(p, write(p)); await send(p, slow, true); } // overtaken by the next one
      else if (what < 15 && p.delayed.length) await send(p, p.delayed.shift(), true);
      else if (what < 17) { const b = write(p); await Promise.all([send(p, b, true), send(p, b, true)]); } // sent twice at once
      else if (what < 19) { const q = pages[rnd(pages.length)]; if (q !== p) await Promise.all([send(p, write(p)), send(q, write(q))]); }
      else {
        const k = (await post(teacher, "/api/lesson/copies", { student: "satest001", lesson })).json.kept;
        if (k.length) { assert.equal((await post(teacher, "/api/lesson/recover", { student: "satest001", lesson, id: k[rnd(k.length)].id })).status, 200); got.recovered++; }
      }
    }
    for (const p of pages) for (const b of p.delayed) await send(p, b, true);
    // everything received is in the saved copy or a kept one, read back through the staff requests
    const have = new Set(JSON.parse((await load(me, lesson)).work.state).items);
    const kept = (await post(teacher, "/api/lesson/copies", { student: "satest001", lesson })).json.kept;
    for (const k of kept) {
      const c = await post(teacher, "/api/lesson/copy", { student: "satest001", lesson, id: k.id });
      assert.equal(c.status, 200, "every kept copy can be opened");
      for (const x of JSON.parse(c.json.state).items) have.add(x);
    }
    const lost = [...sent].filter((x) => !have.has(x));
    assert.deepEqual(lost, [], `lost ${lost.length} of ${sent.size}`);
    assert.ok(sent.size > 40, `pieces of work sent: ${sent.size}`);
    for (const k of Object.keys(covered)) covered[k] += got[k];
  });
}

test("those runs covered every case, many times", (c) => {
  c.diagnostic(`across ${RUNS.length} runs: ${JSON.stringify(covered)}`);
  assert.ok(covered.saved > 100 && covered.older > 100 && covered.late >= 10 && covered.recovered >= 10, JSON.stringify(covered));
});

test("deleting a student, then a school, removes their files and nobody else's", async () => {
  await save(other, "MA-Y8-U3-L1", big("keep "), { base: 0 });
  await save(bStudent, "MA-Y8-U3-L1", big("b "), { base: 0 });
  for (const p of ["testa/books/satest001/u1.html", "testa/handwriting/satest001/q.png", "testa/books/satest003/u1.html"]) await bucket.file(p).save("made up", { resumable: false });
  assert.ok((await paths("testa/saves/satest001/")).length > 0);
  await t.admin.query("delete from students where id = 'satest001'");
  await files.deleteStudentFiles("testa", "satest001");
  assert.deepEqual((await paths()).filter((p) => p.includes("satest001")), []);
  assert.equal((await rows("select count(*)::int as n from lesson_save_backups where student_id = 'satest001'"))[0].n > 0, false);
  assert.equal(textOf(await load(other, "MA-Y8-U3-L1")), big("keep "));
  assert.ok((await paths()).includes("testa/books/satest003/u1.html"));
  await files.deleteSchoolFiles("testa");
  assert.deepEqual((await paths()).filter((p) => p.startsWith("testa/")), []);
  assert.equal(textOf(await load(bStudent, "MA-Y8-U3-L1")), big("b "));
  await assert.rejects(files.deleteStudentFiles("testa", ""), /Which student/);
  await assert.rejects(files.deleteSchoolFiles(""), /Which school/);
  await assert.rejects(files.getSave("testa", "testb/saves/x.json"), /outside the school/);
});
