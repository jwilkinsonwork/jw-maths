// When a lesson counts as taught (build step 5, part 2). Decisions: platform/DECISIONS.md, "How part 2 works" under build step 5.
//   noticed   in school hours, once a minute: more than half the class has the lesson open at that moment, whether or not a
//             teacher has anything open; or 3 or more, while one of the class's own teachers has a live screen open for it
//   said so   a teacher taps "Mark as taught", for a lesson done on paper or on shared devices. They say whether the work is
//             handed in online, or was done on paper: then it has no deadline (J, 31 Dec 2026)
//   (handed   more than half the class has handed it in: due.js)
// It then has an automatic due date, unless it was set or the class has no deadline (due.js). The teacher is asked about
// students who never opened it, unless their own tap is the only thing that says it was taught (attendance.js). So each of
// the three is recorded even when the teacher has already tapped.
// A lesson marked "Don't count it" can be noticed again from the next school day, or as soon as it's been set or marked as taught.
// Only opening it since then counts (J, 1 and 2 Jan 2027; due.js says what counts, and from when).
import { Refused } from "./requests.js";
import { classTaughtBy, HAS_LEFT } from "./access.js";
import { lessonId } from "./lessons.js";
import { settingsFor } from "./settings.js";
import { holidaysOf, lockTaught, COUNTS, DISMISSED_TODAY, OPENS_FROM } from "./due.js";
import { settleChecks } from "./checks.js";
import { namesIn } from "./classes.js";
import { lessonOf } from "./attendance.js";
import { inSchoolHours, lastMidnight } from "./london.js";

const WITH_TEACHER = 3; // with a teacher's live screen open for the lesson
const enough = (size) => Math.floor(size / 2) + 1; // more than half
const date = (ms) => new Date(ms);

// ---------- noticing it ----------

// Every school with students in lessons today. One school's failure doesn't stop the others, but is still reported.
// -> [{ school, cls, lesson }] newly counted as taught
export async function noticeTaught({ db, live, now = Date.now }) {
  const found = [], failed = [];
  for (const school of await db.schoolsInLessons()) {
    try {
      found.push(...(await noticeIn({ db, live, now }, school)).map((x) => ({ school, ...x })));
    } catch (e) {
      console.error(`noticing taught lessons for ${school}:`, e);
      failed.push(school);
    }
  }
  if (failed.length) throw new Error(`Taught lessons weren't looked for in: ${failed.join(", ")}`);
  return found;
}

async function noticeIn({ db, live, now }, school) {
  const at = now();
  const open = await db.forSchool(school, (q) => openLessons(q, at));
  const taught = (await Promise.all(open.map(async (o) => { // the live database is asked outside any transaction
    const { students, screens } = await live.whosIn({ school, cls: o.cls, lesson: o.lesson, at });
    const inNow = o.students.filter((s) => (students.has(s) && (!o.again || o.opened.includes(s))) || o.cant.includes(s)).length;
    return (inNow >= enough(o.students.length) || (inNow >= WITH_TEACHER && o.teachers.some((s) => screens.has(s)))) && o;
  }))).filter(Boolean);
  return taught.length ? db.forSchool(school, async (q) => {
    const made = [];
    for (const x of taught) if (await noteLive(q, x, at)) made.push({ cls: x.cls, lesson: x.lesson });
    return made;
  }) : [];
}

// The lessons worth asking the live database about, in school hours: opened today by enough of a class, and not noticed yet.
// -> [{ cls, lesson, again: it's been marked "Don't count it" before, opened: [ids: since then, if so], students: [ids in the
//    class now], cant: [those whose page can't reach the live database], teachers: [ids] }]
async function openLessons(q, at) {
  if (!inSchoolHours(at, (await settingsFor(q, []))(null).hours, await holidaysOf(q))) return [];
  const rows = (await q.query(
    `select v.class_id as cls, upper(v.lesson_id) as lesson, o.opens is not null as again, array_agg(distinct v.student_id) as opened, coalesce(array_agg(distinct v.student_id) filter (where v.cant_connect_at is not null), '{}') as cant
       from lesson_visits v cross join lateral (select ${OPENS_FROM("v.class_id", "upper(v.lesson_id)")} as opens) o
      where v.class_id is not null and v.left_at is null and v.seen_at >= $1 and not ${DISMISSED_TODAY("v.class_id", "upper(v.lesson_id)", "$2")}
        and not exists (select 1 from taught y where y.class_id = v.class_id and upper(y.lesson_id) = upper(v.lesson_id) and y.how = 'live' and ${COUNTS("y")})
        and (o.opens is null or v.started_at >= o.opens or exists (select 1 from lesson_checks k where k.student_id = v.student_id and k.lesson_id = upper(v.lesson_id) and k.opened_at >= o.opens))
      group by 1, 2, 3`,
    [date(lastMidnight(at)), date(at)])).rows;
  if (!rows.length) return [];
  const classes = [...new Set(rows.map((r) => r.cls))], by = (list, cls) => list.filter((x) => x.class_id === cls).map((x) => x.id);
  const students = (await q.query(`select st.id, m.class_id from students st join class_students m on m.student_id = st.id where m.class_id = any($1) and not ${HAS_LEFT}`, [classes])).rows;
  const teachers = (await q.query("select staff_id as id, class_id from class_staff where class_id = any($1)", [classes])).rows;
  return rows.map((r) => ({ cls: r.cls, lesson: r.lesson, again: r.again, cant: r.cant, opened: r.opened, students: by(students, r.cls), teachers: by(teachers, r.cls) }))
    .filter((r) => r.students.filter((s) => r.opened.includes(s)).length >= Math.min(WITH_TEACHER, enough(r.students.length)));
}

// once for each class and lesson, however many times or places notice it. -> whether this was the first
async function noteLive(q, { cls, lesson }, at) {
  await lockTaught(q, cls, lesson);
  return (await q.query(
    `insert into taught (school_id, class_id, lesson_id, at, how) select app_school_id(), $1, $2, $3, 'live'
      where not ${DISMISSED_TODAY("$1", "$2", "$3")} and not exists (select 1 from taught y where y.class_id = $1 and upper(y.lesson_id) = $2 and y.how = 'live' and ${COUNTS("y")})`, [cls, lesson, date(at)])).rowCount > 0;
}

// ---------- "Mark as taught" ----------

// Staff who teach the class, and the school admin: { cls, lesson, taught: true, paper: true or false (as it is without it) } says
// it's been taught, from now, and that it was done on paper, or is handed in online. Said again, it changes that choice, and
// never when it was taught. taught: false takes it all back, but never what was noticed or handed in: the lesson is then
// handed in online. -> as attendance.js's lessonView. At any time of day.
// Said of a lesson marked "Don't count it", it counts again, from now (J, 1 Jan 2027; due.js). Taking it back leaves the lesson as it
// was before: dismissed, or set and not taught yet.
export async function button(t) {
  const { ctx, db, input } = t;
  const cls = await classTaughtBy(t, input.cls), lesson = lessonId(input.lesson), { taught, paper = false } = input;
  if (typeof taught !== "boolean") throw new Refused(400, "taught");
  if (typeof paper !== "boolean") throw new Refused(400, "paper");
  if (!(await db.query("select 1 from lessons where id = lower($1) and version is not null", [lesson])).rows.length) throw new Refused(404, "no-lesson");
  if (!taught || paper) await settleChecks(t, (await namesIn(db, cls.id)).map((p) => p.id)); // anything its date made due already was checked then, and stays checked
  await lockTaught(db, cls.id, lesson);
  const signs = (await db.query( // only the ones that count: anything from before a "Don't count it" is over
    `select y.id, y.how, y.paper, y.online_from, ${COUNTS("y", { press: false })} as alone from taught y where y.class_id = $1 and upper(y.lesson_id) = $2 and ${COUNTS("y")} order by y.at desc`, [cls.id, lesson])).rows;
  const tap = signs.find((x) => x.how === "button"), seen = signs.some((x) => x.how !== "button" && x.alone), now = date(t.now());
  const choose = () => db.query("update taught set paper = $2, online_from = $3, by_staff_id = $4 where id = $1", [tap.id, paper && taught, paper && taught ? null : now, ctx.personId]);
  if (tap && taught) { if (tap.paper !== paper) await choose(); }
  // noticed already, so a tap adds nothing, unless it was on paper: only the teacher can say that
  else if (taught && (paper || !signs.some((x) => x.how === "live"))) {
    await db.query("insert into taught (school_id, class_id, lesson_id, at, how, paper, by_staff_id) values (app_school_id(), $1, $2, $3, 'button', $4, $5)", [cls.id, lesson, now, paper, ctx.personId]);
  } else if (tap && seen && tap.paper) await choose(); // still taught, and handed in online from now
  else if (tap && !(seen && tap.online_from)) await db.query("delete from taught where id = $1", [tap.id]);
  return lessonOf(t, cls, lesson);
}
