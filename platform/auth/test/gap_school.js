// The made-up school the part 4 tests share: a clock they set, lessons and questions, and students doing work through the
// real requests. In the test data 8X2 has satest001-006 and 7Y1 has 007-010.
import assert from "node:assert/strict";
import { start, signInWithProvider, googleClaims, bucket } from "./harness.js";
import { saveBank } from "../../db/scripts/gap_banks.js";
import { addUnit, addLesson, setLevels } from "./catalogue.js";
import { PARTS, topicsOf, did, bankOf } from "./gap_fixture.js";

export async function gapSchool() {
  const clock = { now: Date.parse("2027-01-12T10:00:00Z") }; // Tue 12 Jan 2027
  const t = await start({ now: () => clock.now });
  await bucket.deleteFiles();
  const rows = async (sql, p = []) => (await t.admin.query(sql, p)).rows;
  const id = (n) => `satest${String(n).padStart(3, "0")}`;
  const who = {};
  await t.admin.query("insert into settings (school_id, scope, key, value) values ('testa', 'school', 'parentOn', 'true')");
  for (let n = 1; n <= 10; n++) who[n] = (await t.codeSignIn(`acode${String(n).padStart(3, "0")}xx`)).idToken;
  for (const [name, school, role] of [["teacher", "a", "teacher"], ["leader", "a", "leader"], ["admin", "a", "admin"], ["bAdmin", "b", "admin"]]) {
    const email = `${role}.g@test${school}.example.invalid`;
    await t.admin.query("update staff set email = $2 where id = $1", [t.data[school][role].id, email]);
    const s = await signInWithProvider("google", googleClaims(`g4-${name}`, email, `test${school}.example.invalid`));
    assert.ok(s.idToken, s.error);
    who[name] = s.idToken;
  }
  who.parent = (await t.codeSignIn("aprnt002xx")).idToken;
  await t.admin.query("update schools set due_checks_from = '2027-01-01T00:00:00Z'");
  await t.admin.query("delete from gap");
  await t.admin.query("delete from mastery");
  await t.admin.query("delete from mastery_evidence");
  await t.admin.query("delete from lesson_checks");

  const s = {
    about8X2: { id: t.data.a.classes.c8.id, name: "8X2", subject: "maths", keyStage: 3, yearGroup: 8, specification: null, tier: null, scienceRoute: null }, // what a report on it says it is
    t, clock, rows, id, who, c8: t.data.a.classes.c8.id, c7: t.data.a.classes.c7.id,
    at: (iso) => { clock.now = Date.parse(iso); },
    post: (name, path, body = {}) => t.request(`/api${path}`, { token: who[name], body }),
    ok: async (name, path, body = {}) => {
      const r = await s.post(name, path, body);
      assert.equal(r.status, 200, `${path} as ${name}: ${JSON.stringify(r.json).slice(0, 300)}`);
      return r.json;
    },
    no: async (name, path, body, status, error) => {
      const r = await s.post(name, path, body);
      assert.deepEqual([r.status, r.json.error], [status, error], `${path} as ${name} ${JSON.stringify(body).slice(0, 120)}`);
    },
    // about: its unit, if it isn't Year 8 maths (catalogue.js)
    lesson: async (lesson, { version = "v1", topics = topicsOf(), parts = PARTS, ...about } = {}) => {
      await addLesson(t.admin, lesson, version, about);
      await t.admin.query(
      `insert into lesson_versions (lesson_id, version, content) values (lower($1), $2, $3) on conflict (lesson_id, version) do update set content = excluded.content`, [lesson, version, JSON.stringify({ sections: [], slides: [], questions: [], parts, topics })]);
    },
    bank: async (unit, lessons) => { await addUnit(t.admin, unit); await saveBank(t.admin, bankOf(unit, lessons)); },
    levels: (n, level, gapLevel) => setLevels(t.admin, id(n), { level, gapLevel }),
    set: (cls, lesson, due) => t.admin.query("insert into set_lessons (school_id, class_id, lesson_id, due, set_at) values ('testa', $1, $2, $3, $4)", [cls, lesson, due && new Date(due), new Date(clock.now)]),
    taughtLive: (cls, lesson) => t.admin.query("insert into taught (school_id, class_id, lesson_id, at) values ('testa', $1, $2, $3)", [cls, lesson, new Date(clock.now)]),
    saves: {},
    // work: sections as gap_fixture's did() takes them, or the saved work itself
    save: async (n, lesson, work, x = {}) => {
      const r = await s.ok(n, "/lesson/save", { lesson, state: JSON.stringify(x.raw ? work : did(work)), whiteboard: "", version: "v1", seen: {}, base: s.saves[`${n} ${lesson}`] || 0 });
      assert.equal(r.saved, true);
      s.saves[`${n} ${lesson}`] = r.no;
      return r;
    },
    handIn: async (n, lesson, work, x = {}) => {
      const r = await s.ok(n, "/lesson/hand-in", {
        lesson, state: JSON.stringify(x.raw ? work : did(work)), whiteboard: "", version: "v1", seen: {}, base: s.saves[`${n} ${lesson}`] || 0,
        id: crypto.randomUUID(), chapter: { unit: "MA-Y8-U9", title: lesson, html: "<p>page</p>", ...x.chapter },
      });
      s.saves[`${n} ${lesson}`] = r.no ?? s.saves[`${n} ${lesson}`];
      return r;
    },
    open: (n, lesson) => s.ok(n, "/lesson/load", { lesson }),
    // what's on a student's list and why, as their teacher or admin sees it: { "MA-Y8-U9-L1#2": "unfinished-yellow" }
    list: async (n, lesson = "") => Object.fromEntries((await s.ok("admin", "/gap/list", { student: id(n) })).topics.filter((x) => x.topic.startsWith(lesson && `${lesson}#`)).map((x) => [x.topic, x.why.map((w) => w.why).sort().join(" ")])),
    row: async (n, topic) => (await s.ok("admin", "/gap/list", { student: id(n) })).topics.find((x) => x.topic === topic),
    strength: async (n, topic) => (await s.ok("admin", "/strengths/student", { student: id(n), evidence: true })).topics.find((x) => x.topic === topic),
    // answers the next question on a topic, rightly or not, as the page does
    answer: async (n, topic, right = true) => {
      const q = await s.ok(n, "/gap/next", { topic });
      const [{ parts }] = await rows("select parts from gap_questions where topic_id = $1 and id = $2", [q.topic, q.question]);
      return s.ok(n, "/gap/answer", { topic: q.topic, question: q.question, answers: [String(parts[0].v + (right ? 0 : 1))] });
    },
    five: async (n, topic) => { let r; for (let i = 0; i < 5; i++) r = await s.answer(n, topic); return r; },
  };
  return s;
}
