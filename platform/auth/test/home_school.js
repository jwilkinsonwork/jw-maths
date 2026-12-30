// A made-up school for the staff site's Home (build step 6b): three teachers, with no classes, one class and five. Used by
// home.test.js here, and by platform/sites for its browser tests and for the answers the testing site shows. Every person is
// made up. The lessons are real names from a fixed list, not from dist/, so publishing a lesson never changes these tests.
import { readFileSync } from "node:fs";
import { saveListed } from "../../db/scripts/names.js";

// the lessons published on 30 Dec 2026: { "MA-Y8-U1-L1": "Number grid sequences", ... }
const LESSONS = JSON.parse(readFileSync(new URL("home_lessons.json", import.meta.url), "utf8"));
export const HD = "testa.example.invalid"; // school A's Google domain, as seeded
export const TEACHERS = {
  none: { name: "Kit Marlowby", email: `kit.marlowby@${HD}` },
  one: { name: "Alex Brightwen", email: `alex.brightwen@${HD}` },
  five: { name: "Robin Tallowmere", email: `robin.tallowmere@${HD}` },
};
// taught, set: a unit and a lesson's place in it. due: days from this Monday, at 8am. finished: how many are complete.
// missing: students who haven't handed in the last lesson. low: right first time under half. exits: exit tickets wrong
// older: work set before that, the same way. support: how many that makes to support (the missing ones only once it's due)
export const CLASSES = [
  { teacher: "five", name: "8A", year: 8, size: 28, taught: [5, 5], set: [5, 5], due: 7, finished: 18, missing: 2, low: 1, exits: 3, support: 4 },
  { teacher: "five", name: "8B", year: 8, size: 27, taught: [6, 2], set: [6, 2], due: 0, finished: 21, missing: 5, low: 2, exits: 0, support: 7, older: { set: [6, 1], due: -7, finished: 24 } },
  { teacher: "five", name: "8C", year: 8, size: 30, taught: [5, "last"], set: [5, "last"], due: null, finished: 30, missing: 0, low: 0, exits: 0, support: 0, older: { set: [5, 1], due: -21, finished: 30 } },
  { teacher: "five", name: "8D", year: 8, size: 26, taught: [14, "last"], set: [14, 1], due: 7, finished: 0, missing: 0, low: 3, exits: 1, support: 4 },
  { teacher: "five", name: "7B", year: 7, size: 24, taught: null, set: null, support: 0 },
  { teacher: "one", name: "8E", year: 8, size: 25, taught: [3, 1], set: [3, 1], due: 7, finished: 9, missing: 4, low: 0, exits: 2, support: 2 },
];
// class, what the teacher's note said, the answer, and whether Robin has opened it. The oldest first
const ANSWERS = [
  ["8A", "Look at question 3 again. What did you round to?", "I checked question 3 again and I get 4.8 now.", true],
  ["8A", "Can you stay behind for ten minutes this week? I'd like to go over estimating with you.", "Yes, I can stay behind on Thursday.", false],
  ["8B", "Your ratio is upside down in question 5. Can you see why?", "I was mixing up the two units. I see it now.", false],
  ["8C", "Try rounding each number first, then multiply.", "Thank you, I'll use that method.", true],
];

const FIRST = ["Ada", "Bram", "Cleo", "Dev", "Esme", "Finn", "Gia", "Hugo", "Isla", "Jude", "Kai", "Lena", "Milo", "Nia", "Omar", "Pia", "Quin", "Rosa", "Sami", "Tess"];
const START = ["Ash", "Brindle", "Cor", "Dellow", "Ember", "Farrow", "Gallow", "Hazel", "Iron", "Juniper", "Kestrel", "Larch", "Moss"], END = ["combe", "wick", "mere", "fen", "croft", "holt", "stow"];
const nameOf = (n) => `${START[n % START.length]}${END[Math.floor(n / START.length) % END.length]}, ${FIRST[(n * 7) % FIRST.length]}`;

const many = (db, table, columns, rows) => rows.length && db.query(
  `insert into ${table} (${Object.keys(columns).join(", ")}) select ${Object.keys(columns).join(", ")} from jsonb_to_recordset($1::jsonb) as x (${Object.entries(columns).map(([k, v]) => `${k} ${v}`).join(", ")})`, [JSON.stringify(rows)]);
const DAY = 864e5;

// db: an admin connection to a seeded test database. monday: 8am on the Monday of the week the school is in, in milliseconds.
// Everything that has happened was before it, so the page reads sensibly on any day of the week.
// -> { classes: { "8A": id }, teachers: { none: id }, students: { "8A": [ids] } }
export async function homeSchool(db, { monday }) {
  const school = "testa", lessons = Object.entries(LESSONS).map(([id, title]) => { const [, unit, place] = /^(.*)-L(\d+)$/.exec(id); return { id, unit, place: Number(place), title }; });
  await saveListed(db);
  await db.query("update lessons l set title = x.title, version = 'v1' from jsonb_to_recordset($1::jsonb) as x (id text, title text) where l.id = lower(x.id)", [JSON.stringify(lessons)]);
  const at = (days, hours = 2) => new Date(monday + days * DAY + hours * 36e5).toISOString();
  const placed = (unit, place) => { const all = lessons.filter((l) => l.unit === `MA-Y8-U${unit}`).sort((a, b) => a.place - b.place); return all.find((l) => l.place === (place === "last" ? all.at(-1).place : place)); };
  const teachers = {}, classes = {}, students = {};
  for (const [key, x] of Object.entries(TEACHERS)) teachers[key] = (await db.query("insert into staff (school_id, name, email, role) values ($1, $2, $3, 'teacher') returning id", [school, x.name, x.email])).rows[0].id;
  let n = 0;
  for (const [i, c] of CLASSES.entries()) {
    const cls = classes[c.name] = `00000000-0000-4000-8000-0000000006b${i}`; // fixed, so the testing site's answers come out the same every time
    await db.query("insert into classes (id, school_id, name, subject, key_stage, year_group, academic_year) values ($1, $2, $3, 'maths', 3, $4, 2026)", [cls, school, c.name, c.year]);
    await db.query("insert into class_staff (school_id, class_id, staff_id) values ($1, $2, $3)", [school, cls, teachers[c.teacher]]);
    const who = students[c.name] = Array.from({ length: c.size }, () => { n++; return { id: `shome${String(n).padStart(4, "0")}`, name: nameOf(n) }; });
    await many(db, "students", { school_id: "text", id: "text", name: "text" }, who.map((s) => ({ school_id: school, ...s })));
    await many(db, "enrolments", { school_id: "text", student_id: "text", class_id: "uuid", name_then: "text", from_at: "timestamptz" }, who.map((s) => ({ school_id: school, student_id: s.id, class_id: cls, name_then: s.name, from_at: at(-100) })));
    if (!c.taught) continue;
    const last = placed(...c.taught), set = placed(...c.set), unit = lessons.filter((l) => l.unit === last.unit && l.place <= last.place).sort((a, b) => a.place - b.place);
    await many(db, "taught", { school_id: "text", class_id: "uuid", lesson_id: "text", at: "timestamptz" }, unit.map((l, i) => ({ school_id: school, class_id: cls, lesson_id: l.id, at: at(-3 * (unit.length - i)) })));
    for (const x of [{ ...c, lesson: set, on: -3 }, ...(c.older ? [{ ...c.older, lesson: placed(...c.older.set), on: c.older.due - 7 }] : [])]) {
      await db.query("insert into set_lessons (school_id, class_id, lesson_id, lesson_title, unit, due, set_by_staff_id, set_at) values ($1, $2, $3, $4, $5, $6, $7, $8)", [school, cls, x.lesson.id, x.lesson.title, x.lesson.unit, x.due === null ? null : at(x.due, 0), teachers[c.teacher], at(x.on)]);
      await many(db, "lesson_completed", { school_id: "text", student_id: "text", lesson_id: "text", class_id: "uuid", completed_at: "timestamptz", level: "smallint", rules: "jsonb" },
        who.slice(c.size - x.finished).map((s) => ({ school_id: school, student_id: s.id, lesson_id: x.lesson.id, class_id: cls, completed_at: at(-2), level: 1, rules: {} })));
    }
    const work = who.flatMap((s, i) => unit.filter((l) => l !== last || i >= c.missing).map((l) => {
      const low = i >= c.missing && i < c.missing + c.low, exits = i >= c.missing + c.low && i < c.missing + c.low + c.exits;
      return { school_id: school, student_id: s.id, class_id: cls, lesson_id: l.id, unit: l.unit, lesson_title: l.title, draft: false, handed_in_at: at(-2),
        stats: { los: [1, 2].map((lo) => ({ n: lo, tried: 5, first: low ? 2 : 4, later: 1, not: low ? 2 : 0 })), exit: [1, 2].map((lo) => ({ lo, res: exits ? 3 : 1, conf: 2 })) } };
    }));
    await many(db, "handins", { school_id: "text", student_id: "text", class_id: "uuid", lesson_id: "text", unit: "text", lesson_title: "text", draft: "boolean", handed_in_at: "timestamptz", stats: "jsonb" }, work);
  }
  for (const [i, [name, asked, answer, opened]] of ANSWERS.entries()) {
    const s = students[name][5 + i], note = (await db.query("insert into notes (school_id, class_id, student_id, text, needs_answer, sent_by_staff_id, sent_at) values ($1, $2, $3, $4, true, $5, $6) returning id", [school, classes[name], s.id, asked, teachers.five, at(-4)])).rows[0].id;
    const reply = `00000000-0000-4000-8000-0000000006c${i}`; // fixed, as the classes are
    await db.query("insert into note_replies (id, school_id, note_id, student_id, answer, answered_at) values ($1, $2, $3, $4, $5, $6)", [reply, school, note, s.id, answer, at(-3 + i * 0.5)]);
    if (opened) await db.query("insert into note_replies_opened (school_id, student_id, reply_id, staff_id, opened_at) values ($1, $2, $3, $4, $5)", [school, s.id, reply, teachers.five, at(-1)]);
  }
  return { classes, teachers, students };
}
