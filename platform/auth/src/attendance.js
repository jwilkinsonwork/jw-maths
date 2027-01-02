// Students who never opened a lesson, and who was absent (build step 5, part 2). Decisions: platform/DECISIONS.md, "How
// part 2 works" under build step 5.
//
//   A lesson that was taught: nobody who never opened it is sent to Mind the Gap until a teacher says whether they were
//     Absent or Here. Here: they count as a student who didn't finish, checked at the due date.
//   Homework that wasn't taught in a lesson: at its due date they're checked the same way, unless they've been marked Absent.
//
// It isn't a register. Teachers are asked only about students who never opened a lesson that was taught, and not where the
// only sign of that is their own "Mark as taught": it was done on paper or on shared devices, so not opening it says nothing.
// They can still mark someone Here, who is then checked. A lesson marked as "Done on paper" has no deadline, so nobody is asked
// about or checked, even if it was noticed as well.
// Once a lesson has been marked "Don't count it", only opening it since then counts, and only what a teacher has said since then
// about who was there (J, 1 Jan 2027, D2). A student who only opened it by mistake is one who never opened it.
import { Refused } from "./requests.js";
import { classToRead, classTaughtBy } from "./access.js";
import { lessonId } from "./lessons.js";
import { classDates, dismissals, pressedSince, showDue, DISMISSED_AT, DISMISSED_BY, DONE_AT, OPENS_FROM } from "./due.js";
import { peopleIn, aboutClass } from "./classes.js";
import { gapRows, saveRow, lockStudent, settleChecks, keepAll, keepMark } from "./checks.js";
import { takeOffUnfinished } from "./gapRules.js";

const date = (ms) => new Date(ms);

// ---------- who never opened what ----------

// Any sign that they've opened it: on this platform, or in what the import brought over. l.opens: if the class has marked it
// "Don't count it", from when opening it counts (due.js); or null. Then the work they have may be from the mistake, so it's only a
// sign if they'd handed it in or finished it
const neverOpenedIs = () => `not exists (select 1 from lesson_checks k where k.student_id = p.id and k.lesson_id = l.lesson and k.opened_at is not null and (l.opens is null or k.opened_at >= l.opens))
  and not exists (select 1 from lesson_progress s where s.student_id = p.id and upper(s.lesson_id) = l.lesson and s.save_no > 0 and l.opens is null)
  and not exists (select 1 from handins h where h.student_id = p.id and upper(h.lesson_id) = l.lesson and l.opens is null)
  and (l.opens is null or ${DONE_AT("p.id", "l.lesson", "p.class_id")} is null)
  and not exists (select 1 from sign_ins i where i.student_id = p.id and upper(i.lesson_id) = l.lesson and i.what = 'Opened lesson' and (l.opens is null or i.at >= l.opens))`;

// Of these students ([{ id, class_id }], one for each class they're in), who never opened which of that class's lessons, set or taught.
// lessons: null for all of them. -> [{ id, class_id, lesson, joined, mark: "absent" | "here" | null, counted }]
async function neverOpened(db, people, lessons) {
  const those = people.filter((p) => p.class_id);
  if (!those.length) return [];
  return (await db.query(
    `with p as (select * from unnest($1::text[], $2::uuid[]) as x (id, class_id)),
          l as (select y.class_id, y.lesson, ${DISMISSED_AT("y.class_id", "y.lesson")} as off, ${OPENS_FROM("y.class_id", "y.lesson")} as opens
                  from (select class_id, upper(lesson_id) as lesson from set_lessons where class_id = any($2) union select class_id, upper(lesson_id) from taught where class_id = any($2)) y)
     select p.id, p.class_id, l.lesson, e.joined, a.mark, c.counted_at is not null and (l.opens is null or c.counted_at >= l.opens) as counted
       from l join p on p.class_id = l.class_id
       join class_students e on e.student_id = p.id and e.class_id = p.class_id
       left join absences a on a.student_id = p.id and a.class_id = p.class_id and a.lesson_id = l.lesson and (l.off is null or a.at >= l.off)
       left join lesson_checks c on c.student_id = p.id and c.lesson_id = l.lesson
      where ($3::text[] is null or l.lesson = any($3)) and ${neverOpenedIs()} order by l.lesson, p.id`,
    [those.map((p) => p.id), those.map((p) => p.class_id), lessons])).rows;
}

// Had the lesson been taught by its due date, so that it's for a teacher to say who was there? about: from classDates. When most
// of a class hands in a lesson nobody set, that counts as well: it's what gave them a date at all. -> { at, how } or undefined
const taughtBy = ({ due, taught }) => ["live", "button", ...(due?.kind === "automatic" ? ["handed"] : [])]
  .map((how) => taught.find((x) => x.how === how && (!due || x.at <= due.at))).filter(Boolean).sort((a, b) => (a.how === "handed") - (b.how === "handed") || a.at - b.at)[0];
// Is there more to say it was taught than the teacher's own tap: noticed, or most of the class handed it in? (as taughtBy, but a
// lesson nobody set is due from the first sign of it, so a later one still counts)
const moreThanTap = ({ due, taught }) => !!due && taught.some((x) => (due.kind === "automatic" ? x.how !== "button" : x.how === "live" && x.at <= due.at));
// a student who joined the class after it was taught, or after the homework was set, doesn't count as there (J, 26 Dec 2026)
const wasInClass = (r, about) => r.joined.getTime() <= (taughtBy(about)?.at ?? about.setAt);

// Counts these students as having opened every lesson that was due by now, that they never opened, and that they're to be
// checked for. The check itself is made as for anyone who opened it and didn't finish (checks.js).
export async function countNeverOpened(db, people, lessons, now) {
  const from = (await db.query("select due_checks_from from schools")).rows[0]?.due_checks_from;
  if (!from) return;
  const rows = (await neverOpened(db, people, lessons)).filter((r) => !r.counted && r.mark !== "absent");
  if (!rows.length) return;
  const { about } = await classDates(db, rows.map((r) => r.class_id), [...new Set(rows.map((r) => r.lesson))]);
  const count = rows.map((r) => ({ ...r, about: about(r.class_id, r.lesson) }))
    .filter((r) => r.about.due && r.about.due.at >= from.getTime() && r.about.due.at <= now && (taughtBy(r.about) ? r.mark === "here" : wasInClass(r, r.about)));
  if (!count.length) return;
  count.sort((a, b) => a.about.due.at - b.about.due.at); // in more than one class that has it: from the first date
  // what's there from before the lesson was dismissed gives way
  const gone = await dismissals(db, count.map((r) => r.id), [...new Set(count.map((r) => r.lesson))]), again = count.filter((r) => gone.has(`${r.id} ${r.lesson}`));
  if (again.length) {
    await keepAll(db, again.map((r) => { const { id, from: opens } = gone.get(`${r.id} ${r.lesson}`); return [id, r.id, r.lesson, date(opens)]; }));
    await db.query(
      `update lesson_checks k set opened_at = null, counted_at = x.at, checked_at = null, checked_why = null, save_no = null
         from (select distinct on (student_id, lesson) * from unnest($1::text[], $2::text[], $3::timestamptz[], $4::timestamptz[]) as u (student_id, lesson, at, opens) order by student_id, lesson, at) x
        where k.student_id = x.student_id and k.lesson_id = x.lesson and least(k.opened_at, k.counted_at) < x.opens`,
      [again.map((r) => r.id), again.map((r) => r.lesson), again.map((r) => date(r.about.due.at)), again.map((r) => date(gone.get(`${r.id} ${r.lesson}`).from))]);
  }
  await db.query(
    `insert into lesson_checks (school_id, student_id, lesson_id, counted_at) select app_school_id(), * from unnest($1::text[], $2::text[], $3::timestamptz[])
     on conflict (student_id, lesson_id) do nothing`, [count.map((r) => r.id), count.map((r) => r.lesson), count.map((r) => date(r.about.due.at))]);
}

// Marked absent after they'd been checked without opening it: that check is undone. What it put on their list for not
// finishing comes off at once, whatever the clearing setting (J, 26 Dec 2026); wrong answers they've given since stay. If they
// have opened it since, they get their own due date from then, like anyone who opens a lesson late.
async function undoCount(t, studentId, lesson) {
  const { db } = t, now = t.now();
  const k = (await db.query("select opened_at, counted_at from lesson_checks where student_id = $1 and lesson_id = $2 and counted_at is not null for update", [studentId, lesson])).rows[0];
  if (!k || k.counted_at < (await dismissals(db, [studentId], [lesson])).get(`${studentId} ${lesson}`)?.from) return; // from before it was dismissed: that's gone already (checks.js)
  if (k.opened_at) await db.query("update lesson_checks set counted_at = null, checked_at = null, checked_why = null, save_no = null where student_id = $1 and lesson_id = $2", [studentId, lesson]);
  else await db.query("delete from lesson_checks where student_id = $1 and lesson_id = $2", [studentId, lesson]);
  const gapLevel = (await db.query("select gap_level_for($1, $2) as level", [studentId, lesson])).rows[0].level;
  for (const [topic, g] of await gapRows(db, studentId)) if (topic.startsWith(`${lesson}#`) && takeOffUnfinished(g, lesson, now, gapLevel)) await saveRow(db, studentId, topic, g, now);
}

// ---------- requests ----------

// Who is the teacher asked about? Nobody, if only their own tap says it was taught. And would the answer change anything? Not with no due date, one from before work is checked, no level set, or an excused student.
async function whoToAsk(db, cls, lessons) {
  const people = await peopleIn(db, [cls.id]), of = new Map(people.map((p) => [p.id, p]));
  const rows = await neverOpened(db, people, lessons), from = (await db.query("select due_checks_from from schools")).rows[0]?.due_checks_from;
  const { about } = await classDates(db, [cls.id], lessons || [...new Set(rows.map((r) => r.lesson))]);
  const excused = new Set((await db.query("select student_id, upper(lesson_id) as lesson from excused where student_id = any($1)", [people.map((p) => p.id)])).rows.map((x) => `${x.student_id} ${x.lesson}`));
  for (const r of rows) {
    const a = about(cls.id, r.lesson);
    r.name = of.get(r.id).name;
    r.ask = !r.mark && !r.counted && moreThanTap(a) && !!from && a.due.at >= from.getTime() && wasInClass(r, a) && !!of.get(r.id).level && !excused.has(`${r.id} ${r.lesson}`);
  }
  return { people: of, rows, about };
}
const titles = async (db, lessons) => new Map((await db.query("select upper(id) as lesson, title from lessons where upper(id) = any($1)", [lessons])).rows.map((r) => [r.lesson, r.title]));

// Staff: { cls } -> { cls, may (change it), asks: [{ lesson, title, taughtAt, due, students: [{ id, name }] }] }, newest first: the lessons that
// were taught (by more than the teacher's own tap) and still have students who never opened them, whom nobody has marked ("3 students never opened MA-Y8-U5-L3. Who
// was absent?"). A lesson stays until every one of them is marked, or has opened it.
export async function classView(t) {
  const { db } = t, cls = await classToRead(t, t.input.cls);
  const { rows, about } = await whoToAsk(db, cls, null), asked = rows.filter((r) => r.ask), lessons = [...new Set(asked.map((r) => r.lesson))];
  const title = await titles(db, lessons), byName = (a, b) => a.name.localeCompare(b.name) || (a.id < b.id ? -1 : 1);
  return {
    cls: aboutClass(cls), may: cls.teaches,
    asks: lessons.map((lesson) => {
      const { due } = about(cls.id, lesson);
      return { lesson, title: title.get(lesson) ?? null, taughtAt: date(taughtBy(about(cls.id, lesson)).at), due: showDue(due), students: asked.filter((r) => r.lesson === lesson).sort(byName).map(({ id, name }) => ({ id, name })) };
    }).sort((a, b) => b.taughtAt - a.taughtAt || (a.lesson < b.lesson ? -1 : 1)),
  };
}

// One lesson of a class: { cls, lesson, title, may, taught: { at, how } or null, paper: it was done on paper, undo: "Mark as taught" is
// the only sign it was taught, so taking that back means it wasn't, due, students: [{ id, name, mark, openedAt, ask }] }.
// One marked "Don't count it" isn't taught here, whatever had noticed it, until something says so again (due.js). dismissedAt: when
// that was pressed, or null. While it's there it can be undone (dontCount.js), even if the lesson has been noticed again since.
// students: those who never opened it, or were checked without opening it, or have a mark. ask: a teacher needs to say.
export async function lessonOf(t, cls, lesson) {
  const { db } = t;
  const { people, rows, about } = await whoToAsk(db, cls, [lesson]), { due, taught: ways, paper } = about(cls.id, lesson);
  const taught = taughtBy(about(cls.id, lesson)) || ways.find((x) => x.how !== "handed") || ways[0];
  const { off, opens } = (await db.query(`select ${DISMISSED_AT("$1", "$2")} as off, ${OPENS_FROM("$1", "$2")} as opens`, [cls.id, lesson])).rows[0], since = (at, when = opens) => (at && !(at < when) ? at : null);
  const marks = (await db.query("select student_id, mark, at from absences where class_id = $1 and lesson_id = $2", [cls.id, lesson])).rows.filter((m) => people.has(m.student_id) && since(m.at, off));
  const checks = new Map((await db.query("select student_id, opened_at, counted_at from lesson_checks where lesson_id = $1 and student_id = any($2)", [lesson, [...people.keys()]])).rows
    .map((r) => [r.student_id, { opened_at: since(r.opened_at), counted_at: since(r.counted_at) }]));
  const never = new Map(rows.map((r) => [r.id, r])), mark = new Map(marks.map((m) => [m.student_id, m.mark]));
  return {
    cls: aboutClass(cls), lesson, title: (await titles(db, [lesson])).get(lesson) ?? null, may: cls.teaches,
    taught: taught ? { at: date(taught.at), how: taught.how } : null, paper, undo: !!taught && ways.every((x) => x.how === "button" || !x.alone), dismissedAt: pressedSince(ways) ? null : off, due: showDue(due),
    students: [...people.values()].filter((p) => never.has(p.id) || mark.has(p.id) || checks.get(p.id)?.counted_at)
      .map((p) => ({ id: p.id, name: p.name, mark: mark.get(p.id) ?? null, openedAt: checks.get(p.id)?.opened_at ?? null, ask: !!never.get(p.id)?.ask })),
  };
}
export async function lessonView(t) {
  const lesson = lessonId(t.input.lesson);
  return lessonOf(t, await classToRead(t, t.input.cls), lesson);
}

// Staff who teach the class, and the school admin: { cls, lesson, marks: { student id: "absent" | "here" } } -> as lessonView.
// Only for students who never opened it, or who have a mark or a check to put right: anyone who has opened it since is left
// as they are.
export async function mark(t) {
  const { ctx, db, input } = t;
  const cls = await classTaughtBy(t, input.cls), lesson = lessonId(input.lesson), marks = input.marks;
  const ids = marks && typeof marks === "object" && !Array.isArray(marks) ? Object.keys(marks).sort() : [];
  if (!ids.length || ids.length > 200 || !ids.every((id) => ["absent", "here"].includes(marks[id]))) throw new Refused(400, "marks");
  const people = await peopleIn(db, [cls.id]), inIt = new Set(people.map((p) => p.id));
  if (!ids.every((id) => inIt.has(id))) throw new Refused(403, "not-your-student");
  const { taught, setAt } = (await classDates(db, [cls.id], [lesson])).about(cls.id, lesson);
  if (!taught.length && !setAt) throw new Refused(409, "not-taught-or-set");
  for (const id of ids) await lockStudent(t, id); // in the same order as settleChecks, so two at once can't block each other
  const may = new Set([
    ...(await neverOpened(db, people.filter((p) => marks[p.id]), [lesson])).map((r) => r.id),
    ...(await db.query(
      `select student_id from absences where class_id = $1 and lesson_id = $2 and student_id = any($3)
        union select student_id from lesson_checks where lesson_id = $2 and student_id = any($3) and counted_at is not null`, [cls.id, lesson, ids])).rows.map((r) => r.student_id)]);
  const gone = (await db.query(`select ${DISMISSED_BY("$1", "$2")} as id, ${OPENS_FROM("$1", "$2")} as opens`, [cls.id, lesson])).rows[0];
  for (const id of ids.filter((x) => may.has(x))) {
    if (gone.id) await keepMark(db, id, cls.id, lesson, gone);
    await db.query(
      `insert into absences (school_id, student_id, class_id, lesson_id, mark, by_staff_id, at) values (app_school_id(), $1, $2, $3, $4, $5, $6)
       on conflict (student_id, class_id, lesson_id) do update set mark = excluded.mark, by_staff_id = excluded.by_staff_id, at = excluded.at where absences.mark <> excluded.mark or absences.at < ${DISMISSED_AT("absences.class_id", "absences.lesson_id")}`,
      [id, cls.id, lesson, marks[id], ctx.personId, date(t.now())]);
    if (marks[id] === "absent") await undoCount(t, id, lesson);
  }
  await settleChecks(t, ids); // Here, after the due date: checked straight away
  return lessonOf(t, cls, lesson);
}
