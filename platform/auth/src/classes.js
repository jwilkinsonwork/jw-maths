// Which classes a student is in, and what applies to them in each. A student can be in any number of classes, in any subject,
// such as 8X2 and a maths group; each class has its own settings, due dates and live view, and a student's two levels are
// separate for each subject (J, 27 Dec 2026).
//
// The class a lesson belongs to, for a student in several in its subject, is the one they last opened it for (lesson_classes
// in the database). Its settings, Do Now and live lesson are the ones that apply, and work is handed in to it.
import { settingsFor } from "./settings.js";
import { HAS_LEFT } from "./access.js";
import { Refused } from "./requests.js";

// the class a student's lesson belongs to, in a query. Null: they're in no class in its subject
export const LESSON_CLASS = (student, lesson) => `(select k.class_id from lesson_classes(${student}, ${lesson}) k where k.n = 1)`;
// Is this piece of work (h) this class's? Not if it was done for another class the student is still in. Work from before they
// joined comes with them, as always
export const FOR_CLASS = (h, cls) => `not exists (select 1 from class_students o where o.student_id = ${h}.student_id and o.class_id = ${h}.class_id and o.class_id <> ${cls})`;

const WHO = "st.id, st.name, m.class_id, m.class_name, m.joined, m.subject, v.level, coalesce(v.gap_level, 2) as gap_level";
const LEVELS = "left join student_levels v on v.student_id = st.id and v.subject = m.subject";
// their own level in the subject, or their class's; and the class's settings
async function withSettings(db, rows) {
  const of = await settingsFor(db, rows.map((r) => r.class_id));
  return rows.map((r) => { const settings = of(r.class_id); return { ...r, level: r.level ?? settings.level, settings }; });
}

// One row for each student and class: { id, name, class_id, class_name, joined, subject, level, gap_level, settings }

// the students in these classes now
export const peopleIn = async (db, classIds) => withSettings(db, (await db.query(
  `select ${WHO} from (select m.*, c.name as class_name from class_students m join classes c on c.id = m.class_id where m.class_id = any($1)) m
     join students st on st.id = m.student_id ${LEVELS} where not ${HAS_LEFT} order by st.name, st.id`, [classIds])).rows);
// every class each of these students is in. One in none has a row with no class
export const classesOf = async (db, studentIds) => withSettings(db, (await db.query(
  `select ${WHO} from students st left join (select m.*, c.name as class_name from class_students m join classes c on c.id = m.class_id) m on m.student_id = st.id ${LEVELS}
    where st.id = any($1) order by st.id, m.joined desc, m.class_id`, [studentIds])).rows);
// the classes one student does this lesson in: the one it belongs to first. At least one row
export const lessonClasses = async (db, studentId, lesson) => withSettings(db, (await db.query(
  `select ${WHO} from students st cross join lateral (
      select k.*, c.name as class_name, (select s.joined from class_students s where s.student_id = st.id and s.class_id = k.class_id) as joined
        from lesson_classes(st.id, $2) k left join classes c on c.id = k.class_id) m ${LEVELS}
    where st.id = $1 order by m.n`, [studentId, lesson])).rows);
export const lessonClass = async (db, studentId, lesson) => (await lessonClasses(db, studentId, lesson))[0];

// The class a student's page says a lesson is for: its id. Null if the page didn't say, or it's one they aren't in (any more) or
// isn't in the lesson's subject: then it's worked out as if nothing was said, so moving class never stops a lesson opening
export async function theirClass({ ctx, db }, cls, lesson) {
  if (typeof cls !== "string" || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(cls)) return null;
  return (await db.query("select class_id from class_students where student_id = $1 and class_id = $2 and subject = subject_for($1, $3)", [ctx.personId, cls, lesson])).rows[0]?.class_id ?? null;
}

export const namesIn = async (db, classId) => (await db.query(
  `select st.id, st.name from students st join class_students m on m.student_id = st.id where m.class_id = $1 and not ${HAS_LEFT} order by st.name, st.id`, [classId])).rows;

// ---------- subjects ----------

// a student's, with the ones they're in a class for now first: [{ id, name }]. At least one
export const subjectsOf = async (db, studentId) => (await db.query(
  `select s.id, s.name from subjects s
     left join (select c.subject, bool_or(e.until_at is null) as now from enrolments e join classes c on c.id = e.class_id where e.student_id = $1 group by 1) mine on mine.subject = s.id
    where mine.subject is not null or not exists (select 1 from enrolments e where e.student_id = $1) order by mine.now desc nulls last, s.place`, [studentId])).rows;
// the subject a request is about: the one it names, or else their first. Refused if it isn't one of theirs
export function pickSubject(subjects, asked) {
  if (asked === undefined || asked === null) return subjects[0].id;
  if (!subjects.some((s) => s.id === asked)) throw new Refused(400, "subject");
  return asked;
}
export const levelsIn = async (db, studentId, subject) => (await db.query(
  "select level, coalesce(gap_level, 2) as gap_level from (select 1) x left join student_levels v on v.student_id = $1 and v.subject = $2", [studentId, subject])).rows[0];

// ---------- what a class is ----------

export const CLASS_IS = `c.id, c.name, c.subject, c.key_stage, c.year_group, c.tier, c.science_route,
  (select jsonb_build_object('id', x.id, 'examBoard', x.exam_board, 'name', x.name, 'code', x.code) from specifications x where x.id = c.specification) as specification`;
// as every report on a class gives it. Null: not known, or this subject or year has none
export const aboutClass = (c) => ({
  id: c.id, name: c.name, subject: c.subject, keyStage: c.key_stage, yearGroup: c.year_group, specification: c.specification, tier: c.tier, scienceRoute: c.science_route,
});
