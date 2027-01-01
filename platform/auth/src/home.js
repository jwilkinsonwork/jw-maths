// What the staff site's Home shows (build step 6b). Decisions: platform/DECISIONS.md, "Design direction" (Teacher Home) and
// "Step 6b". Read only. It puts together what the other parts already work out, so one request fills the page.
import { Refused } from "./requests.js";
import { CLASS_IS, FOR_CLASS, aboutClass, namesIn } from "./classes.js";
import { HAS_LEFT } from "./access.js";
import { classDates, dueDates, COUNTS, openedBy, showDue } from "./due.js";
import { classStatuses } from "./completion.js";
import { lessonName } from "./lessonIds.js";
import { IS_NEW } from "./notes.js";
import { countsFrom, toSupport } from "./support.js";

const REPLIES = 3; // how many are shown
const MOST = 200; // lessons in one question to completion.js
const byName = (a, b) => a.name.localeCompare(b.name, "en", { numeric: true }) || (a.id < b.id ? -1 : 1); // 8X2 before 10X1
const staffOnly = (ctx) => { if (ctx.kind !== "staff") throw new Refused(403, "staff-only"); };

// a lesson as the page shows it: { id, name: "Unit 5, Lesson 1: Rounding" }. row: from lesson_info, or null if it isn't in the catalogue
const shown = (id, row, year, title = null) => ({ id, name: lessonName(row && { year: row.year_group, unitPlace: row.unit_place, place: row.place }, year, row?.title ?? title) || id });

// Staff -> { classes: [{ ...what the class is, students: how many, last, next, set, overdue, support }], replies, newReplies }
//   The classes are the ones this person teaches, whatever their role.
//   last: the lesson that counted as taught most recently, however it was noticed (taught.js), passing over any marked "Don't
//     count it" (J, 1 Jan 2027: one opened by mistake mustn't steer the card), until "Mark as taught" is pressed for it:
//     { id, name, at }, or null
//   next: the one after it in the same subject and year, skipping any that aren't published: { id, name }, or null
//   set: the newest lesson a teacher set: { id, name, due: { at, kind } or null, paper: it was done on paper, finished, of }, or
//     null. finished: complete or excused, as today. of: the students in the class with a level set
//   overdue: how many lessons set before that one are past their deadline with someone still to finish (Q4). Not one
//     done on paper: it has no deadline
//   support: { unit: "Unit 5", count }: support.js, in one unit (unitOf, below). unit null: nothing taught, and no work yet
//   replies: answers to notes in those classes, new ones first, then the newest: [{ id, student: { id, name }, cls: { id, name },
//     note: what it answers, answer, at, new }]. newReplies: how many are new, shown or not (notes.js)
export async function teacher(t) {
  const { ctx, db } = t, now = t.now();
  staffOnly(ctx);
  const classes = (await db.query(
    `select ${CLASS_IS} from classes c join class_staff cs on cs.class_id = c.id and cs.staff_id = $1
      where exists (select 1 from class_students m where m.class_id = c.id)`, [ctx.personId])).rows.sort(byName);
  const ids = classes.map((c) => c.id), of = (rows) => { const by = Map.groupBy(rows, (r) => r.class_id); return (id) => by.get(id) || []; };
  // each lesson the first time it counted as taught, the latest first; and each lesson set, the latest first. counts: false for what was
  // said of a lesson before it was marked "Don't count it" (due.js)
  const taught = of((await db.query(
    `select x.class_id, x.lesson, x.counts, x.at, i.title, i.place, i.unit, i.unit_place, i.year_group, i.subject
       from (select y.class_id, upper(y.lesson_id) as lesson, ${COUNTS("y")} as counts, min(y.at) as at from taught y where y.class_id = any($1) group by 1, 2, 3) x left join lesson_info i on i.lesson_id = x.lesson
      order by x.at desc, i.unit_place desc nulls last, i.place desc nulls last, x.lesson`, [ids])).rows);
  const sets = of((await db.query(
    `select * from (select distinct on (s.class_id, upper(s.lesson_id)) s.class_id, upper(s.lesson_id) as lesson, s.set_at, s.id, s.lesson_title, i.title, i.place, i.unit_place, i.year_group
        from set_lessons s left join lesson_info i on i.lesson_id = upper(s.lesson_id) where s.class_id = any($1) order by s.class_id, upper(s.lesson_id), s.set_at desc, s.id) x order by set_at desc, id`, [ids])).rows);
  const dates = await classDates(db, ids, [...new Set(ids.flatMap((id) => [...sets(id), ...taught(id)].map((s) => s.lesson)))]);
  const counted = new Map(ids.map((id) => [id, taught(id).filter((r) => r.counts)]));
  const names = new Map();
  for (const c of classes) names.set(c.id, await namesIn(db, c.id));
  const support = await supportIn(db, { classes, names, taught, counted, dates, now });
  const out = [];
  for (const c of classes) {
    const [last] = counted.get(c.id), [set, ...older] = sets(c.id);
    const past = older.filter((s) => dates.of(c.id, s.lesson)?.at < now).slice(0, MOST - 1);
    const done = set ? await finished(t, c.id, [set, ...past].map((s) => s.lesson)) : null;
    out.push({
      ...aboutClass(c), students: names.get(c.id).length,
      last: last ? { ...shown(last.lesson, last.place && last, c.year_group, last.title), at: last.at } : null,
      next: last?.place ? await after(db, last, c) : null,
      set: set ? { ...shown(set.lesson, set.place && set, c.year_group, set.lesson_title), due: showDue(dates.of(c.id, set.lesson)), paper: dates.about(c.id, set.lesson).paper, ...done(set.lesson) } : null,
      overdue: past.filter((s) => done(s.lesson).finished < done(s.lesson).of).length,
      support: support(c),
    });
  }
  const replies = (await db.query(
    `select x.*, count(*) filter (where x.new) over ()::int as all_new from (
       select r.id, st.id as student, st.name, c.id as class_id, c.name as class_name, n.text as note, r.answer, r.answered_at, ${IS_NEW("r", "$2")} as new
         from note_replies r join notes n on n.id = r.note_id join classes c on c.id = n.class_id join students st on st.id = r.student_id
        where n.class_id = any($1) and r.answer <> '' and r.answered_at is not null and not ${HAS_LEFT}) x
      order by x.new desc, x.answered_at desc, x.id limit ${REPLIES}`, [ids, ctx.personId])).rows;
  return {
    classes: out, newReplies: replies[0]?.all_new ?? 0,
    replies: replies.map((r) => ({ id: r.id, student: { id: r.student, name: r.name }, cls: { id: r.class_id, name: r.class_name }, note: r.note, answer: r.answer, at: r.answered_at, new: r.new })),
  };
}

// the next published lesson after this one, in the same subject and year. A class on one tier or route skips the other's
async function after(db, last, cls) {
  const r = (await db.query(
    `select lesson_id, title, place, unit_place, year_group from lesson_info where version is not null and subject = $1 and year_group = $2 and (unit_place, place) > ($3, $4)
        and (tier is null or $5::text is null or tier = $5) and (science_route is null or $6::text is null or science_route = $6) order by unit_place, place limit 1`,
    [last.subject, last.year_group, last.unit_place, last.place, cls.tier, cls.science_route])).rows[0];
  return r ? shown(r.lesson_id, r, cls.year_group) : null;
}

// -> (lesson) => { finished, of }
async function finished(t, cls, lessons) {
  const { counts } = await classStatuses({ ...t, input: { cls, lessons } });
  return (lesson) => ({ finished: counts[lesson].complete + counts[lesson].excused, of: counts[lesson].of });
}

// Each student's work in these classes, in each class's subject: their latest hand-in of a lesson, or the copy in progress if
// they haven't handed it in (as Code.gs's analysisData)
const workOf = async (db, ids) => (await db.query(
  `select distinct on (m.class_id, h.student_id, upper(h.lesson_id)) m.class_id as cls, h.student_id as student, upper(h.lesson_id) as lesson, u.id as unit, u.place as unit_place, u.year_group,
          not h.draft as handed, h.stats -> 'los' as los, h.stats -> 'exit' as exit
     from handins h join class_students m on m.student_id = h.student_id join lesson_info i on i.lesson_id = upper(h.lesson_id) and i.subject = m.subject join units u on u.id = i.unit
    where m.class_id = any($1) and ${FOR_CLASS("h", "m.class_id")}
    order by m.class_id, h.student_id, upper(h.lesson_id), h.draft, h.handed_in_at desc, h.created_at desc, h.id`, [ids])).rows;

// Students to support in each class, in one unit. taught: each class's lessons when they first counted as taught. counted: the
// same, without what was said of a lesson before it was marked "Don't count it". dates: from classDates. A lesson's deadline is the class's, or the student's own if
// they have a later one (due.js).
// Work missing leaves out (J, 30 and 31 Dec 2026): a lesson done on paper or marked "Don't count it", for everyone; and for one
// student, a lesson they're excused from, or that was taught before they joined the class. -> (class) => { unit, count }
async function supportIn(db, { classes, names, taught, counted, dates, now }) {
  const ids = classes.map((c) => c.id), work = Map.groupBy(await workOf(db, ids), (r) => r.cls);
  const first = new Map(ids.map((id) => [id, new Map(counted.get(id).map((r) => [r.lesson, r.at.getTime()]))]));
  const isDue = (c, lesson, due) => { const from = countsFrom(lesson, first.get(c.id), due ?? null); return from !== null && from <= now; };
  // The furthest unit with a lesson that's due. So the count stays on the old unit until the new one's first lesson is due. A
  // lesson done on paper has no deadline (due.js), so like any other with none it's "due" once the next lesson has been taught,
  // though it's never missing. With nothing due yet, the furthest they've been taught anything in; and with nothing taught, that
  // they have work in. A lesson marked "Don't count it" never moves the count on: one opened by mistake would hide the students
  // who need support. It's only gone by when there's nothing else (J, 31 Dec 2026)
  const furthest = (rows) => rows.reduce((a, r) => (!a || r.year_group > a.year_group || (r.year_group === a.year_group && r.unit_place > a.unit_place) ? r : a), null);
  const inAUnit = (r) => r.unit;
  const unitOf = (c) => {
    const known = counted.get(c.id).filter(inAUnit);
    return furthest(known.filter((r) => isDue(c, r.lesson, dates.of(c.id, r.lesson)?.at))) || furthest(known) || furthest((work.get(c.id) || []).filter((r) => dates.about(c.id, r.lesson).counted)) || furthest(taught(c.id).filter(inAUnit));
  };
  const unit = new Map(classes.map((c) => [c.id, unitOf(c)]));
  const inUnit = (c) => counted.get(c.id).filter((r) => inAUnit(r) && r.unit === unit.get(c.id)?.unit && !dates.about(c.id, r.lesson).paper).map((r) => r.lesson);
  const lessons = [...new Set(classes.flatMap(inUnit))];
  const people = classes.flatMap((c) => names.get(c.id).map((s) => ({ id: s.id, class_id: c.id, class_name: c.name }))), who = [...new Set(people.map((p) => p.id))];
  const due = await dueDates(db, people, lessons, await openedBy(db, who, lessons));
  const excused = new Set((await db.query("select student_id, upper(lesson_id) as lesson from excused where student_id = any($1) and upper(lesson_id) = any($2)", [who, lessons])).rows.map((r) => `${r.student_id} ${r.lesson}`));
  const joined = new Map((await db.query("select class_id, student_id, joined from class_students where class_id = any($1)", [ids])).rows.map((r) => [`${r.class_id} ${r.student_id}`, r.joined.getTime()]));
  return (c) => {
    const u = unit.get(c.id);
    if (!u) return { unit: null, count: 0 };
    const here = new Set(names.get(c.id).map((s) => s.id)), theirs = inUnit(c); // here: not the ones who've left
    const expected = (id) => theirs.filter((l) => joined.get(`${c.id} ${id}`) <= first.get(c.id).get(l) && !excused.has(`${id} ${l}`) && isDue(c, l, due(id, l).find((d) => d.cls.id === c.id)?.at));
    return {
      unit: `${u.year_group === c.year_group ? "" : `Year ${u.year_group}, `}Unit ${u.unit_place}`,
      count: Object.keys(toSupport([...here], (work.get(c.id) || []).filter((r) => here.has(r.student) && r.unit === u.unit), expected)).length,
    };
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
