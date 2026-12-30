// What the staff site's Home shows (build step 6b). Decisions: platform/DECISIONS.md, "Design direction" (Teacher Home) and
// "Step 6b". Read only. It puts together what the other parts already work out, so one request fills the page.
import { Refused } from "./requests.js";
import { CLASS_IS, FOR_CLASS, aboutClass, namesIn } from "./classes.js";
import { HAS_LEFT } from "./access.js";
import { classDates, showDue } from "./due.js";
import { classStatuses } from "./completion.js";
import { lessonName } from "./lessonIds.js";
import { toSupport } from "./support.js";

const REPLIES = 3; // the newest few
const byName = (a, b) => a.name.localeCompare(b.name, "en", { numeric: true }) || (a.id < b.id ? -1 : 1); // 8X2 before 10X1
const staffOnly = (ctx) => { if (ctx.kind !== "staff") throw new Refused(403, "staff-only"); };

// a lesson as the page shows it: { id, name: "Unit 5, Lesson 1: Rounding" }. row: from lesson_info, or null if it isn't in the catalogue
const shown = (id, row, year, title = null) => ({ id, name: lessonName(row && { year: row.year_group, unitPlace: row.unit_place, place: row.place }, year, row?.title ?? title) || id });

// Staff -> { classes: [{ ...what the class is, students: how many, last, next, set, support }], replies: [{ student: { id, name }, cls: { id, name }, answer, at }] }
//   The classes are the ones this person teaches, whatever their role.
//   last: the lesson that counted as taught most recently, however it was noticed (taught.js): { id, name, at }, or null
//   next: the one after it in the same subject and year, skipping any that aren't published: { id, name }, or null
//   set: the newest lesson a teacher set: { id, name, due: { at, kind } or null, finished, of }, or null. finished: complete or
//     excused, as today. of: the students in the class with a level set
//   support: { unit: "Unit 5", count }: support.js, in the newest unit they have work in. unit null: no work yet
//   replies: the newest answers to notes in those classes. Whether a teacher has read one isn't recorded yet
export async function teacher(t) {
  const { ctx, db } = t;
  staffOnly(ctx);
  const classes = (await db.query(
    `select ${CLASS_IS} from classes c join class_staff cs on cs.class_id = c.id and cs.staff_id = $1
      where exists (select 1 from class_students m where m.class_id = c.id)`, [ctx.personId])).rows.sort(byName);
  const ids = classes.map((c) => c.id);
  const lasts = by((await db.query(
    `select distinct on (x.class_id) x.class_id, x.lesson, x.at, i.title, i.place, i.unit_place, i.year_group, i.subject
       from (select class_id, upper(lesson_id) as lesson, min(at) as at from taught where class_id = any($1) group by 1, 2) x left join lesson_info i on i.lesson_id = x.lesson
      order by x.class_id, x.at desc, i.unit_place desc nulls last, i.place desc nulls last, x.lesson`, [ids])).rows);
  const sets = by((await db.query(
    "select distinct on (s.class_id) s.class_id, upper(s.lesson_id) as lesson, s.lesson_title, i.title, i.place, i.unit_place, i.year_group from set_lessons s left join lesson_info i on i.lesson_id = upper(s.lesson_id) where s.class_id = any($1) order by s.class_id, s.set_at desc, s.id", [ids])).rows);
  const dates = await classDates(db, ids, [...new Set([...sets.values()].map((s) => s.lesson))]);
  const work = Map.groupBy(await workOf(db, ids), (r) => r.cls);
  const out = [];
  for (const c of classes) {
    const last = lasts.get(c.id), set = sets.get(c.id), students = await namesIn(db, c.id);
    out.push({
      ...aboutClass(c), students: students.length,
      last: last ? { ...shown(last.lesson, last.place && last, c.year_group, last.title), at: last.at } : null,
      next: last?.place ? await after(db, last, c) : null,
      set: set ? { ...shown(set.lesson, set.place && set, c.year_group, set.lesson_title), due: showDue(dates.of(c.id, set.lesson)), ...await finished(t, c.id, set.lesson) } : null,
      support: support(students, work.get(c.id) || [], c.year_group),
    });
  }
  const replies = (await db.query(
    `select st.id, st.name, c.id as class_id, c.name as class_name, r.answer, r.answered_at from note_replies r join notes n on n.id = r.note_id join classes c on c.id = n.class_id join students st on st.id = r.student_id
      where n.class_id = any($1) and r.answer <> '' and r.answered_at is not null and not ${HAS_LEFT} order by r.answered_at desc, r.id limit ${REPLIES}`, [ids])).rows;
  return { classes: out, replies: replies.map((r) => ({ student: { id: r.id, name: r.name }, cls: { id: r.class_id, name: r.class_name }, answer: r.answer, at: r.answered_at })) };
}
const by = (rows) => new Map(rows.map((r) => [r.class_id, r]));

// the next published lesson after this one, in the same subject and year. A class on one tier or route skips the other's
async function after(db, last, cls) {
  const r = (await db.query(
    `select lesson_id, title, place, unit_place, year_group from lesson_info where version is not null and subject = $1 and year_group = $2 and (unit_place, place) > ($3, $4)
        and (tier is null or $5::text is null or tier = $5) and (science_route is null or $6::text is null or science_route = $6) order by unit_place, place limit 1`,
    [last.subject, last.year_group, last.unit_place, last.place, cls.tier, cls.science_route])).rows[0];
  return r ? shown(r.lesson_id, r, cls.year_group) : null;
}

async function finished(t, cls, lesson) {
  const n = (await classStatuses({ ...t, input: { cls, lessons: [lesson] } })).counts[lesson];
  return { finished: n.complete + n.excused, of: n.of };
}

// Each student's work in these classes, in each class's subject: their latest hand-in of a lesson, or the copy in progress if
// they haven't handed it in (as Code.gs's analysisData)
const workOf = async (db, ids) => (await db.query(
  `select distinct on (m.class_id, h.student_id, upper(h.lesson_id)) m.class_id as cls, h.student_id as student, upper(h.lesson_id) as lesson, u.id as unit, u.place as unit_place, u.year_group as unit_year,
          not h.draft as handed, h.stats -> 'los' as los, h.stats -> 'exit' as exit
     from handins h join class_students m on m.student_id = h.student_id join lesson_info i on i.lesson_id = upper(h.lesson_id) and i.subject = m.subject join units u on u.id = i.unit
    where m.class_id = any($1) and ${FOR_CLASS("h", "m.class_id")}
    order by m.class_id, h.student_id, upper(h.lesson_id), h.draft, h.handed_in_at desc, h.created_at desc, h.id`, [ids])).rows;

function support(students, work, year) {
  const newest = work.reduce((a, r) => (!a || r.unit_year > a.unit_year || (r.unit_year === a.unit_year && r.unit_place > a.unit_place) ? r : a), null);
  if (!newest) return { unit: null, count: 0 };
  const here = new Set(students.map((s) => s.id)); // not the ones who've left
  return {
    unit: `${newest.unit_year === year ? "" : `Year ${newest.unit_year}, `}Unit ${newest.unit_place}`,
    count: Object.keys(toSupport([...here], work.filter((r) => here.has(r.student)), newest.unit)).length,
  };
}

// Staff -> everything the search box looks through, so it can answer as they type: { students: [{ id, name, classes: [names] }],
// classes: [{ id, name, subject, yearGroup }], lessons: [{ id, name }] }. Students and classes: a teacher's own, and the whole
// school for leaders and the school admin, as they may read (access.js). Students who have left aren't in it. Lessons: every published one.
export async function find(t) {
  const { ctx, db } = t;
  staffOnly(ctx);
  const every = ctx.role === "admin" || ctx.role === "leader";
  const classes = (await db.query(
    `select ${CLASS_IS} from classes c where ($2 or exists (select 1 from class_staff cs where cs.class_id = c.id and cs.staff_id = $1)) and exists (select 1 from class_students m where m.class_id = c.id)`,
    [ctx.personId, every])).rows.sort(byName);
  const students = (await db.query(
    `select st.id, st.name, array_agg(c.name order by c.name) as classes from students st join class_students m on m.student_id = st.id join classes c on c.id = m.class_id
      where m.class_id = any($1) and not ${HAS_LEFT} group by st.id, st.name order by st.name, st.id`, [classes.map((c) => c.id)])).rows;
  const lessons = (await db.query("select i.lesson_id, i.title, i.place, i.unit_place, i.year_group from lesson_info i join subjects s on s.id = i.subject where i.version is not null order by s.place, i.year_group, i.unit_place, i.place")).rows;
  return {
    students, classes: classes.map(aboutClass).map(({ id, name, subject, yearGroup }) => ({ id, name, subject, yearGroup })),
    lessons: lessons.map((r) => shown(r.lesson_id, r, null)),
  };
}
