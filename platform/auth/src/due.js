// When each lesson is due (build step 4, part 4). Decisions: platform/DECISIONS.md, "How part 4 works", 4 and 5.
//   set        the date a teacher gave the class (none, if they took it off)
//   automatic  taught but not set: 8am the next Monday, skipping holidays. Taught: 3 or more of the class in the lesson live
//              at once (step 5), or more than half the class has handed it in
//   own        a student who first opened it after the class's date: 8am the next Monday after that
import { settingsFor } from "./settings.js";
import { classToRead, classTaughtBy, studentToRead } from "./access.js";
import { Refused } from "./requests.js";
import { lessonId } from "./lessons.js";
import { settleChecks } from "./checks.js";
import { inClass } from "./strengths.js";

const DAY = 864e5;
const london = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" });
const inLondon = (ms) => Object.fromEntries(london.formatToParts(new Date(ms)).map((p) => [p.type, Number(p.value)]));

// 8am in London on the next Monday after this moment (a Monday gives the one after), skipping any in a holiday.
// holidays: [{ from: "2026-12-21", to: "2027-01-03" }]
export function nextMonday(at, holidays = []) {
  const { year, month, day } = inLondon(at);
  let noon = Date.UTC(year, month - 1, day, 12);
  noon += (((8 - new Date(noon).getUTCDay()) % 7) || 7) * DAY;
  const off = (d) => holidays.some((h) => d >= h.from && d <= h.to);
  for (let i = 0; i < 30 && off(new Date(noon).toISOString().slice(0, 10)); i++) noon += 7 * DAY;
  return noon - 4 * 36e5 - (inLondon(noon).hour - 12) * 36e5; // 8am by London's clock, summer or winter
}

const isDay = (v) => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v);

// The dates these classes' lessons are due. -> (class id, lesson) => { at, kind: "set" | "automatic" } or null (no date)
async function classDates(db, classIds, lessons) {
  const ids = [...new Set(classIds.filter(Boolean))];
  if (!ids.length || !lessons.length) return { of: () => null, holidays: [] };
  const rows = (await db.query(
    `select 'set' as kind, x.class_id, upper(x.lesson_id) as lesson, x.due as at, x.set_at as made from set_lessons x where x.class_id = any($1) and upper(x.lesson_id) = any($2)
      union all select 'taught', x.class_id, upper(x.lesson_id), min(x.at), null from taught x where x.class_id = any($1) and upper(x.lesson_id) = any($2)
        and not exists (select 1 from not_counted n where n.class_id = x.class_id and upper(n.lesson_id) = upper(x.lesson_id)) group by 2, 3
      order by made desc nulls last`, [ids, lessons])).rows;
  const holidays = await holidaysOf(db), settings = await settingsFor(db, ids);
  const made = new Map();
  for (const r of rows) {
    const key = `${r.class_id} ${r.lesson}`;
    if (made.has(key)) continue; // the newest set row; a taught lesson counts only where nobody has set it
    if (r.kind === "set") made.set(key, r.at && { at: r.at.getTime(), kind: "set" });
    else if (settings(r.class_id).due !== "none") made.set(key, { at: nextMonday(r.at.getTime(), holidays), kind: "automatic" });
  }
  return { of: (classId, lesson) => made.get(`${classId} ${lesson}`) || null, holidays };
}
async function holidaysOf(db) {
  const v = (await db.query("select value from settings where scope = 'school' and key = 'holidays'")).rows[0]?.value;
  return (Array.isArray(v) ? v : []).filter((h) => isDay(h?.from) && isDay(h?.to));
}

// people: [{ id, class_id }]. opened: when each student first opened a lesson, [{ student_id, lesson_id, opened_at }].
// -> (student id, lesson) => { at, kind } or null
export async function dueDates(db, people, lessons, opened) {
  const { of, holidays } = await classDates(db, people.map((p) => p.class_id), lessons);
  const cls = new Map(people.map((p) => [p.id, p.class_id])), when = new Map(opened.map((o) => [`${o.student_id} ${o.lesson_id}`, o.opened_at.getTime()]));
  return (studentId, lesson) => {
    const due = of(cls.get(studentId), lesson), at = when.get(`${studentId} ${lesson}`);
    return due && at > due.at ? { at: nextMonday(at, holidays), kind: "own" } : due;
  };
}
const openedBy = async (db, students, lessons) => (await db.query(
  "select student_id, lesson_id, opened_at from lesson_checks where student_id = any($1) and lesson_id = any($2)", [students, lessons])).rows;
export async function dueFor(db, person, lesson) {
  return (await dueDates(db, [person], [lesson], await openedBy(db, [person.id], [lesson])))(person.id, lesson);
}

// more than half the class has handed the lesson in: it counts as taught, from the moment that hand-in arrived
export async function noteTaught(db, classId, lesson) {
  if (!classId) return;
  await db.query("select pg_advisory_xact_lock(hashtextextended($1, 4))", [`taught ${classId} ${lesson}`]); // two hand-ins at once each count the other
  await db.query(
    `with now_in as (select e.student_id from enrolments e join students st on st.id = e.student_id where e.class_id = $1 and e.until_at is null and (st.left_at is null or st.left_at > now())),
          firsts as (select min(h.handed_in_at) as at from handins h join now_in n on n.student_id = h.student_id where upper(h.lesson_id) = $2 and not h.draft group by h.student_id)
     insert into taught (school_id, class_id, lesson_id, at, how)
     select app_school_id(), $1, $2, x.at, 'handed' from (select at, row_number() over (order by at) as n from firsts) x
      where x.n = (select count(*) / 2 + 1 from now_in) and not exists (select 1 from taught t where t.class_id = $1 and upper(t.lesson_id) = $2)`, [classId, lesson]);
}

// ---------- requests ----------

const wanted = (v) => {
  if (!Array.isArray(v) || !v.length || v.length > 200) throw new Refused(400, "lessons");
  return [...new Set(v.map(lessonId))];
};
export const showDue = (d) => d && { at: new Date(d.at), kind: d.kind };

// { student (staff only), lessons: [ids] } -> { due: { lesson: { at, kind } or null } }: a student sees an automatic date
// just like a set one. Parents get it too: it's the date on their child's lessons.
export async function student(t) {
  const { db, input } = t;
  const lessons = wanted(input.lessons), st = await studentToRead(t, input.student);
  const of = await dueDates(db, [{ id: st.id, class_id: st.cls?.id }], lessons, await openedBy(db, [st.id], lessons));
  return { due: Object.fromEntries(lessons.map((l) => [l, showDue(of(st.id, l))])) };
}

// Staff: { cls, lessons: [ids] } -> { cls, due: { lesson: { at, kind } or null } }
export async function classView(t) {
  const lessons = wanted(t.input.lessons), cls = await classToRead(t, t.input.cls);
  const { of } = await classDates(t.db, [cls.id], lessons);
  return { cls: { id: cls.id, name: cls.name }, due: Object.fromEntries(lessons.map((l) => [l, showDue(of(cls.id, l))])) };
}

// Staff who teach the class, and the school admin: { cls, lesson, due: a time ("2027-01-18T08:00:00Z"), or null to take the
// date off } -> as classView gives. Set or automatic, any lesson's date can be changed or taken off (J, 25 Dec 2026). If the
// old date has already passed, the work was checked then, and stays checked.
export async function change(t) {
  const { ctx, db, input } = t;
  const cls = await classTaughtBy(t, input.cls), lesson = lessonId(input.lesson);
  const due = input.due === null ? null : typeof input.due === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)$/.test(input.due) ? new Date(input.due) : undefined;
  if (due === undefined || (due && Number.isNaN(due.getTime()))) throw new Refused(400, "due");
  await settleChecks(t, (await inClass(db, cls.id)).map((p) => p.id)); // anything the old date made due, before it moves
  const had = (await db.query("select id from set_lessons where class_id = $1 and upper(lesson_id) = $2 order by set_at desc limit 1 for update", [cls.id, lesson])).rows[0];
  if (had) await db.query("update set_lessons set due = $2 where id = $1", [had.id, due]);
  else {
    await db.query(
      `insert into set_lessons (school_id, class_id, lesson_id, lesson_title, unit, due, set_by_staff_id) values (app_school_id(), $1, $2, (select title from lessons where id = lower($2)), (select unit from lessons where id = lower($2)), $3, $4)`,
      [cls.id, lesson, due, ctx.personId]);
  }
  return classView({ ...t, input: { cls: cls.id, lessons: [lesson] } });
}
