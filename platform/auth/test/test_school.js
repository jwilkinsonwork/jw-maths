// The made-up school the unit test tests share: gap_school.js's, with a unit of made-up test questions (U9, two lessons).
import assert from "node:assert/strict";
import { gapSchool } from "./gap_school.js";
import { saveBank } from "../../db/scripts/test_banks.js";
import { boxesOf } from "../src/testMarking.js";

const num = (v, l = "", x = {}) => ({ t: "num", l, v, ...x });
// each lesson: 4 easy kinds, 4 medium (2 with steps) and 3 hard (2 with steps), 3 questions of each, on L.O.1 (0-...) or L.O.2 (1-...),
// and one easy kind with no L.O.; and one problem on more than one topic
export function testBank(unit, lessons) {
  const questions = [];
  const add = (lesson, slot, level, lo, x = {}) => {
    for (let i = 0; i < 3; i++) {
      const a = 10 * level + i, stepped = !!x.stepped, text = `Work out ${a} x 2 + 1. (${slot.length}${slot.at(-1)})`;
      questions.push({
        id: `${unit}-${questions.length}`, unit, place: questions.length, lesson_id: lesson, needs: lesson ? [] : lessons, kind: `${lesson || "X"}|${slot}`, level, lo, marks: stepped ? 2 : level === 3 ? 2 : 1, skill: x.skill || "F", worded: !!x.worded,
        cross_topic: !lesson, stepped, calculator: !!x.calculator, content: {
          text, svg: null, parts: !stepped && level === 3 ? [num(a, "a"), num(2 * a + 1, "b")] : [num(2 * a + 1)], steps: stepped ? [num(2 * a, "Double it", { sk: "Doubling" }), num(2 * a + 1, "Add one")] : null, follow: stepped ? "s[0]+1" : null,
          marking: stepped || level < 3 ? "all" : "each", weights: null, depends: null, hint: "HINT", working: "WORKING", answer: String(2 * a + 1),
        },
      });
    }
  };
  for (const l of lessons) {
    for (const slot of ["0-green-0", "0-green-1", "1-green-0", "1-green-1"]) add(l, slot, 1, Number(slot[0]) + 1);
    add(l, "tp-bronze-0", 1, null);
    for (const lo of [1, 2]) add(l, `${lo - 1}-yellow-0`, 2, lo, { stepped: true, worded: true });
    add(l, "0-yellow-1", 2, 1, { skill: "R", worded: true });
    add(l, "1-yellow-1", 2, 2, { worded: true });
    for (const lo of [1, 2]) add(l, `${lo - 1}-red-0`, 3, lo, { stepped: true });
    add(l, "0-red-1", 3, 1, { skill: "R" });
    add(l, "1-red-9", 3, 2, { skill: "R", calculator: true });
  }
  add(null, "both", 3, null, { skill: "P" });
  return { unit, questions };
}

export async function testSchool() {
  const s = await gapSchool();
  const lessons = ["MA-Y8-U9-L1", "MA-Y8-U9-L2"];
  for (const l of lessons) await s.lesson(l);
  await s.t.admin.query("update units set title = 'Year 8 · Made up'");
  await s.t.admin.query("delete from unit_tests");
  await saveBank(s.t.admin, testBank("MA-Y8-U9", lessons));
  await s.bank("MA-Y8-U9", lessons);
  await s.t.admin.query("delete from student_groups");
  Object.assign(s, {
    links: async (list, school = "testa") => {
      await s.t.admin.query("delete from settings where school_id = $1 and key = 'lessons'", [school]);
      await s.t.admin.query("insert into settings (school_id, scope, key, value) values ($1, 'school', 'lessons', $2)", [school, JSON.stringify(list)]);
    },
    restBreaks: (n, on) => (on ? s.t.admin.query("insert into student_groups (school_id, student_id, group_name) values ('testa', $1, 'Rest breaks')", [s.id(n)]) : s.t.admin.query("delete from student_groups where student_id = $1", [s.id(n)])),
    page: () => crypto.randomUUID(),
    testRow: async (test) => (await s.rows("select * from unit_tests where id = $1", [test]))[0],
    begin: async (n, x = {}) => { const page = x.page || s.page(), r = await s.ok(n, "/test/start", { unit: "MA-Y8-U9", page, ...x }); return { ...r, page }; },
    // the answers to a test: right where good(question, i) says so (or "half" for its first box only), wrong elsewhere, null for no answer
    answers: async (test, good = () => true) => (await s.testRow(test)).questions.map((q, i) => {
      const g = good(q, i);
      return g === null ? [] : boxesOf(q).map((p, j) => String(g === true || (g === "half" && !j) ? p.v : 9999));
    }),
    sit: async (n, good, x = {}) => {
      const b = await s.begin(n);
      s.clock.now += (x.minutes ?? 20) * 6e4;
      return s.ok(n, "/test/hand-in", { test: b.test, page: b.page, answers: await s.answers(b.test, good), seconds: (x.minutes ?? 20) * 60, ...x.send });
    },
    evidence: (n) => s.rows("select objective as topic, got_right::float as right, out_of::float as out, ref, detail, at from mastery_evidence where student_id = $1 and source = 'test' order by objective, at", [s.id(n)]),
  });
  await s.links(lessons.map((id) => ({ id, year: "8" })));
  return s;
}
