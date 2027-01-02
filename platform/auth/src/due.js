// When each lesson is due (build step 4, part 4). Decisions: platform/DECISIONS.md, "How part 4 works", 4 and 5.
//   set        the date a teacher gave the class (none, if they took it off)
//   automatic  taught but not set: 8am the next Monday, skipping holidays. Taught: noticed live, or a teacher says so
//              (taught.js), or more than half the class has handed it in
//   none       the teacher says it was done on paper (J, 31 Dec 2026), whatever else is known about it
//   own        a student who first opened it after the class's date, and wasn't checked at it: 8am the next Monday after that
import { settingsFor } from "./settings.js";
import { classToRead, classTaughtBy, studentToRead, HAS_LEFT } from "./access.js";
import { Refused } from "./requests.js";
import { lessonId } from "./lessons.js";
import { settleChecks } from "./checks.js";
import { namesIn, aboutClass, FOR_CLASS, LESSON_CLASS } from "./classes.js";
import { inLondon } from "./london.js";

const DAY = 864e5;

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

// ---------- a lesson marked "Don't count it" (J, 1 Jan 2027) ----------
// Whatever said it was taught before that was the mistake, so it's passed over. It counts as taught again, from then, when:
//   a teacher marks it as taught; or
//   it's noticed live on a later day than it was dismissed. Never that day, when the class may still be in it by mistake; or
//   a teacher has set it since (so it's like any set lesson that hasn't been taught yet), and it's then noticed live, that day too,
//     or handed in by more than half the class.
// The "Don't count it" is kept, so taking "Mark as taught" back is all that its Undo has to do. For a lesson a teacher had already
// set it does nothing: that counts whatever is pressed (step 4).
// These go in queries. Each x, y... is a row's name there, with a class_id, a lesson_id and a time (at): a row of taught, or any other
// date for a lesson. Anything that says when a class did a lesson has to ask COUNTS of it, as the Do Now does (doNow.js).
const SAME = (a, b) => `${a}.class_id = ${b}.class_id and upper(${a}.lesson_id) = upper(${b}.lesson_id)`;
const ALREADY_SET = (n) => `exists (select 1 from set_lessons had where ${SAME("had", n)} and had.set_at <= ${n}.at)`;
const SET_SINCE = (n, by = "") => `exists (select 1 from set_lessons later where ${SAME("later", n)} and later.set_at > ${n}.at ${by && `and later.set_at <= ${by}`})`;
const PRESSED_SINCE = (n, by = "") => `exists (select 1 from taught tap where ${SAME("tap", n)} and tap.how = 'button' and tap.at > ${n}.at ${by && `and tap.at <= ${by}`})`;
const DAY_OF = (at) => `(${at} at time zone 'Europe/London')::date`;
const NOTICED_SINCE = (n, by = "") => `exists (select 1 from taught seen where ${SAME("seen", n)} and seen.how = 'live' and ${DAY_OF("seen.at")} > ${DAY_OF(`${n}.at`)} ${by && `and seen.at <= ${by}`})`;
// Has this "Don't count it" been overtaken, by this time? n: its row
export const OVERTAKEN = (n, by = "", { press = true } = {}) => `(${SET_SINCE(n, by)} or ${NOTICED_SINCE(n, by)} ${press ? `or ${PRESSED_SINCE(n, by)}` : ""})`;
// Does this count, as the lesson stands? press: false leaves out "Mark as taught": would it still count if that was taken back?
export const COUNTS = (x, { press = true } = {}) => `not exists (select 1 from not_counted gone where ${SAME("gone", x)} and not ${ALREADY_SET("gone")} and not ${OVERTAKEN("gone", `${x}.at`, { press })})`;

// The last time a class marked this lesson "Don't count it", if it did anything. cls and lesson: as the query has them
const LATEST = (what, cls, lesson) => `(select ${what} from not_counted gone where gone.class_id = ${cls} and upper(gone.lesson_id) = ${lesson} and not ${ALREADY_SET("gone")} order by gone.at desc limit 1)`;
export const DISMISSED_AT = (cls, lesson) => LATEST("gone.at", cls, lesson);
export const DISMISSED_BY = (cls, lesson) => LATEST("gone.id", cls, lesson); // the row itself
// From when does opening it count as being there? From the next school day after it was dismissed; or from when a teacher set it or
// marked it as taught, if that was sooner (J, 2 Jan 2027, seventh round, 2)
export const OPENS_FROM = (cls, lesson) => LATEST(`least(next_school_day(gone.school_id, gone.at), (select min(said.at) from (
  select later.set_at as at from set_lessons later where ${SAME("later", "gone")} and later.set_at > gone.at
  union all select tap.at from taught tap where ${SAME("tap", "gone")} and tap.how = 'button' and tap.at > gone.at) said))`, cls, lesson);
// When did this student first hand it in, or finish it? Whenever that was, they count as there once the lesson counts again (J, 2 Jan
// 2027, seventh round, 1): their work isn't lost, and nobody has to say whether they were absent
export const DONE_AT = (student, lesson, cls) => `least((select min(had.handed_in_at) from handins had where had.student_id = ${student} and upper(had.lesson_id) = ${lesson} and not had.draft), completed_for(${student}, ${lesson}, ${cls}))`;
// Is it still dismissed: not marked as taught or noticed since, and not set at all?
const STILL = (cls, lesson, too = "") => `exists (select 1 from not_counted gone where gone.class_id = ${cls} and upper(gone.lesson_id) = ${lesson} ${too} and not ${ALREADY_SET("gone")} and not ${OVERTAKEN("gone")})`;
export const IS_DISMISSED = (cls, lesson) => STILL(cls, lesson);
// and was that today? Then it can't be noticed yet (J, 1 Jan 2027, sixth round). now: this moment
export const DISMISSED_TODAY = (cls, lesson, now) => STILL(cls, lesson, `and ${DAY_OF("gone.at")} >= ${DAY_OF(`${now}::timestamptz`)}`);
// Has nothing said it was taught since? So it's still dismissed, or it's been set and not taught yet
export const NOT_TAUGHT_SINCE = (cls, lesson) => `(${DISMISSED_AT(cls, lesson)} is not null and not exists (select 1 from taught sign where sign.class_id = ${cls} and upper(sign.lesson_id) = ${lesson} and ${COUNTS("sign")}))`;

// Was "Mark as taught" pressed to make it count again? Then that's taken back before "Don't count it" can be (J, 2 Jan 2027, seventh round,
// 3). Not if it had been noticed already, and the teacher only changed how it's handed in. taught: from classDates
export const pressedSince = (taught) => { const tap = taught.find((x) => x.how === "button"); return !!tap && !taught.some((x) => x !== tap && x.at <= tap.at); };

// The same for students: what happened in a lesson before it was dismissed was the mistake, so opening it then isn't being there, and
// nothing that came of it lasts (J, 1 Jan 2027, D2 and D3). Only the lesson's own class counts, for a student in two in one subject.
// lessons: null for all. -> Map("student lesson" -> { id, at: when it was last dismissed, still: it is now, from: OPENS_FROM, done:
// DONE_AT, if it counts again }), empty for nearly everyone
export async function dismissals(db, students, lessons = null) {
  const rows = (await db.query(
    `select x.student_id, x.lesson, x.id, x.at, ${IS_DISMISSED("x.class_id", "x.lesson")} as still, ${OPENS_FROM("x.class_id", "x.lesson")} as opens, ${DONE_AT("x.student_id", "x.lesson", "x.class_id")} as done from (
       select distinct on (m.student_id, n.class_id, upper(n.lesson_id)) m.student_id, n.class_id, upper(n.lesson_id) as lesson, n.id, n.at
         from not_counted n join class_students m on m.class_id = n.class_id
        where m.student_id = any($1) and ($2::text[] is null or upper(n.lesson_id) = any($2)) and not ${ALREADY_SET("n")}
          and (not exists (select 1 from class_students o where o.student_id = m.student_id and o.class_id <> m.class_id) or n.class_id = ${LESSON_CLASS("m.student_id", "upper(n.lesson_id)")})
        order by m.student_id, n.class_id, upper(n.lesson_id), n.at desc) x`, [students, lessons])).rows;
  return new Map(rows.map((r) => [`${r.student_id} ${r.lesson}`, { id: r.id, at: r.at.getTime(), still: r.still, from: r.opens.getTime(), done: r.still ? undefined : r.done?.getTime() }]));
}
// Since when have they been there, if this is when they opened it? gone: from that, or undefined. -> a time, or undefined: they weren't.
// Work they'd done by mistake counts from before the lesson was taught, so it has the class's own deadline, even if they open it again later
export const thereSince = (gone, openedAt) => (!gone ? openedAt.getTime() : gone.done < gone.from ? gone.at : openedAt.getTime() >= gone.from ? openedAt.getTime() : gone.done);

// The dates these classes' lessons are due, and when each was set and taught.
// -> of(class id, lesson): { at, kind: "set" | "automatic" } or null (no date)
//    about(class id, lesson): { due: the same, setAt (or null), taught: [{ at, how: "live" | "button" | "handed", alone }], the first of
//      each that counts (alone: it would without "Mark as taught" too), paper: it was done on paper,
//      counted: false if it's marked "Don't count it", and nothing has said it was taught since }
export async function classDates(db, classIds, lessons) {
  const ids = [...new Set(classIds.filter(Boolean))];
  const none = { due: null, setAt: null, taught: [], paper: false, counted: true };
  if (!ids.length || !lessons.length) return { of: () => null, about: () => none, holidays: [] };
  const rows = (await db.query(
    `select 'set' as kind, x.class_id, upper(x.lesson_id) as lesson, x.due as at, x.set_at as made, false as alone, false as paper, null::timestamptz as online_from from set_lessons x where x.class_id = any($1) and upper(x.lesson_id) = any($2)
      union all select x.how, x.class_id, upper(x.lesson_id), min(x.at), null, bool_or(${COUNTS("x", { press: false })}), bool_or(x.paper), max(x.online_from)
        from taught x where x.class_id = any($1) and upper(x.lesson_id) = any($2) and ${COUNTS("x")} group by 1, 2, 3
      union all select distinct 'dismissed', x.class_id, upper(x.lesson_id), null::timestamptz, null::timestamptz, false, false, null::timestamptz
        from not_counted x where x.class_id = any($1) and upper(x.lesson_id) = any($2) and ${NOT_TAUGHT_SINCE("x.class_id", "upper(x.lesson_id)")}
      order by made desc nulls last, at`, [ids, lessons])).rows;
  const holidays = await holidaysOf(db), settings = await settingsFor(db, ids);
  const made = new Map();
  for (const r of rows) {
    const key = `${r.class_id} ${r.lesson}`, had = made.get(key), x = had || { ...none, taught: [] };
    made.set(key, x);
    if (r.kind === "dismissed") { x.counted = false; continue; }
    if (r.kind === "set") {
      if (!had) Object.assign(x, { due: r.at && { at: r.at.getTime(), kind: "set" }, setAt: r.made.getTime() }); // the newest one
      continue;
    }
    // a taught lesson has a date of its own only where nobody has set it: from the first time it counted as taught
    if (!x.setAt && !x.due && settings(r.class_id).due !== "none") x.due = { at: nextMonday(r.at.getTime(), holidays), kind: "automatic" };
    x.taught.push({ at: r.at.getTime(), how: r.kind, alone: r.alone });
    if (r.paper) x.paper = true;
    if (r.online_from) x.onlineFrom = r.online_from.getTime();
  }
  for (const x of made.values()) {
    if (x.paper) x.due = null;
    else if (x.due && x.onlineFrom >= x.due.at) x.due = { ...x.due, at: nextMonday(x.onlineFrom, holidays) }; // it passed while the lesson was on paper: nobody is suddenly late
  }
  const about = (classId, lesson) => made.get(`${classId} ${lesson}`) || none;
  return { of: (classId, lesson) => about(classId, lesson).due, about, holidays };
}
export async function holidaysOf(db) {
  const v = (await db.query("select value from settings where scope = 'school' and key = 'holidays'")).rows[0]?.value;
  return (Array.isArray(v) ? v : []).filter((h) => isDay(h?.from) && isDay(h?.to));
}

// classes: each student with each class they're in, [{ id, class_id, class_name }]. opened: when each student first opened a
// lesson, or counted as having (attendance.js): [{ student_id, lesson_id, opened_at }].
// -> (student id, lesson) => [{ at, kind, cls: { id, name } }], first date first: one for each of their classes that has a date for it
export async function dueDates(db, classes, lessons, opened) {
  const { of, holidays } = await classDates(db, classes.map((c) => c.class_id), lessons);
  const theirs = Map.groupBy(classes, (c) => c.id), when = new Map(opened.map((o) => [`${o.student_id} ${o.lesson_id}`, o.opened_at.getTime()]));
  return (studentId, lesson) => (theirs.get(studentId) || []).flatMap((c) => {
    const due = of(c.class_id, lesson), at = when.get(`${studentId} ${lesson}`);
    return due ? [{ ...(at > due.at ? { at: nextMonday(at, holidays), kind: "own" } : due), cls: { id: c.class_id, name: c.class_name } }] : [];
  }).sort((a, b) => a.at - b.at);
}
export const OPENED = "least(opened_at, counted_at)"; // either can be empty (attendance.js)
// not by mistake: that isn't opening it (dismissals, above)
export async function openedBy(db, students, lessons) {
  const gone = await dismissals(db, students, lessons);
  return (await db.query(`select student_id, lesson_id, ${OPENED} as opened_at from lesson_checks where student_id = any($1) and lesson_id = any($2)`, [students, lessons])).rows
    .flatMap((r) => { const at = r.opened_at && thereSince(gone.get(`${r.student_id} ${r.lesson_id}`), r.opened_at); return at ? [{ ...r, opened_at: new Date(at) }] : []; });
}
// one student's. classes: as classesOf gives them
export async function dueFor(db, classes, lesson) {
  const [{ id }] = classes;
  return (await dueDates(db, classes, [lesson], await openedBy(db, [id], [lesson])))(id, lesson);
}

// whatever says a class has been taught a lesson takes turns, so each way is written once
export const lockTaught = (db, classId, lesson) => db.query("select pg_advisory_xact_lock(hashtextextended($1, 4))", [`taught ${classId} ${lesson}`]);

// more than half the class has handed the lesson in (for this class, not another they're in too): it counts as taught, from the moment that hand-in arrived. Recorded even
// if the teacher has already tapped "Mark as taught", because it's more than their word (attendance.js). For a lesson that was marked
// "Don't count it": not while it still is, and only what's been handed in since. That's from when opening it counts again, so not what the
// class handed in from the same mistaken lesson, later that day (J's rules, 2 Jan 2027). From when it was set again, if that was later
export async function noteTaught(db, classId, lesson) {
  if (!classId) return;
  await lockTaught(db, classId, lesson); // two hand-ins at once each count the other
  await db.query(
    `with now_in as (select m.student_id from class_students m join students st on st.id = m.student_id where m.class_id = $1 and not ${HAS_LEFT}),
          off as (select ${DISMISSED_AT("$1", "$2")} as at, ${OPENS_FROM("$1", "$2")} as opens),
          back as (select min(y.at) as at from (select set_at as at from set_lessons where class_id = $1 and upper(lesson_id) = $2
                     union all select at from taught where class_id = $1 and upper(lesson_id) = $2 and how = 'button') y where y.at > (select at from off)),
          firsts as (select min(h.handed_in_at) as at from handins h join now_in n on n.student_id = h.student_id
                      where upper(h.lesson_id) = $2 and not h.draft and ${FOR_CLASS("h", "$1")} and h.handed_in_at >= coalesce((select opens from off), '-infinity') group by h.student_id)
     insert into taught (school_id, class_id, lesson_id, at, how)
     select app_school_id(), $1, $2, greatest(x.at, (select at from back)), 'handed' from (select at, row_number() over (order by at) as n from firsts) x
      where x.n = (select count(*) / 2 + 1 from now_in) and not ${IS_DISMISSED("$1", "$2")}
        and not exists (select 1 from taught y where y.class_id = $1 and upper(y.lesson_id) = $2 and y.how <> 'button' and ${COUNTS("y")})`, [classId, lesson]);
}

// ---------- requests ----------

const wanted = (v) => {
  if (!Array.isArray(v) || !v.length || v.length > 200) throw new Refused(400, "lessons");
  return [...new Set(v.map(lessonId))];
};
export const showDue = (d) => (d ? { at: new Date(d.at), kind: d.kind } : null);
// a student's: the first date, and each class's own where more than one has one: { at, kind, classes: [{ id, name, at, kind }] }
export const showDues = (all) => (all.length > 1 ? { ...showDue(all[0]), classes: all.map((d) => ({ ...d.cls, ...showDue(d) })) } : showDue(all[0]));

// { student (staff only), lessons: [ids] } -> { due: { lesson: { at, kind } or null } }, with classes where more than one of
// their classes has a date for it (showDues). A student sees an automatic date just like a set one. Parents get it too: it's the date on their child's lessons.
export async function student(t) {
  const { db, input } = t;
  const lessons = wanted(input.lessons), st = await studentToRead(t, input.student);
  const of = await dueDates(db, st.classes.map((c) => ({ id: st.id, class_id: c.id, class_name: c.name })), lessons, await openedBy(db, [st.id], lessons));
  return { due: Object.fromEntries(lessons.map((l) => [l, showDues(of(st.id, l))])) };
}

// Staff: { cls, lessons: [ids] } -> { cls, due: { lesson: { at, kind } or null } }
export async function classView(t) {
  const lessons = wanted(t.input.lessons), cls = await classToRead(t, t.input.cls);
  const { of } = await classDates(t.db, [cls.id], lessons);
  return { cls: aboutClass(cls), due: Object.fromEntries(lessons.map((l) => [l, showDue(of(cls.id, l))])) };
}

// Staff who teach the class, and the school admin: { cls, lesson, due: a time ("2027-01-18T08:00:00Z"), or null to take the
// date off } -> as classView gives. Set or automatic, any lesson's date can be changed or taken off (J, 25 Dec 2026). One done on
// paper can't be given a date: "Mark as taught" has to say "Hand in online" first. If the old date has already passed, the work was checked then, and stays checked.
export async function change(t) {
  const { ctx, db, input } = t;
  const cls = await classTaughtBy(t, input.cls), lesson = lessonId(input.lesson);
  const due = input.due === null ? null : typeof input.due === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)$/.test(input.due) ? new Date(input.due) : undefined;
  if (due === undefined || (due && Number.isNaN(due.getTime()))) throw new Refused(400, "due");
  if (due && (await classDates(db, [cls.id], [lesson])).about(cls.id, lesson).paper) throw new Refused(409, "on-paper");
  await settleChecks(t, (await namesIn(db, cls.id)).map((p) => p.id)); // anything the old date made due, before it moves
  const had = (await db.query("select id from set_lessons where class_id = $1 and upper(lesson_id) = $2 order by set_at desc limit 1 for update", [cls.id, lesson])).rows[0];
  if (had) await db.query("update set_lessons set due = $2 where id = $1", [had.id, due]);
  else {
    await db.query(
      `insert into set_lessons (school_id, class_id, lesson_id, lesson_title, unit, due, set_by_staff_id, set_at) values (app_school_id(), $1, $2, (select title from lessons where id = lower($2)), (select unit from lessons where id = lower($2)), $3, $4, $5)`,
      [cls.id, lesson, due, ctx.personId, new Date(t.now())]);
    await noteTaught(db, cls.id, lesson); // one marked "Don't count it" counts again once it's set, if enough have handed it in since
  }
  return classView({ ...t, input: { cls: cls.id, lessons: [lesson] } });
}
