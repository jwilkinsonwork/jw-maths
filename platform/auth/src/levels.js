// A class's level, and each student's own: 0 Not set, 1 Emerging, 2 Expected, 3 Exceeding (today Bronze, Silver and Gold). A
// student without their own has their class's. It says how much of a lesson they're expected to do (completion.js). A student's
// is for the class's subject, so it goes with them to any other class they're in for it. Their Mind the Gap level is gap.js's.
import { Refused } from "./requests.js";
import { classToRead, classTaughtBy } from "./access.js";
import { namesIn, aboutClass, peopleIn } from "./classes.js";
import { settingsFor, lockedIn, store } from "./settings.js";
import { lockStudent, settleChecks } from "./checks.js";
import { settle } from "./completion.js";

const levelFrom = (v) => { if (v !== null && ![0, 1, 2, 3].includes(v)) throw new Refused(400, "level"); return v; };

// Staff who may look at the class: { cls } -> { cls, level: the class's, own: whether it was set for the class,
//   students: [{ id, name, level: what applies, own: theirs, or null if they have the class's }], may: whether you can change them }
export async function view(t) {
  const { db } = t, cls = await classToRead(t, t.input.cls);
  const set = (await db.query("select 1 from settings where scope = 'class' and class_id = $1 and key = 'level'", [cls.id])).rowCount > 0;
  const own = new Map((await db.query("select student_id, level from student_levels where subject = $2 and student_id in (select student_id from class_students where class_id = $1)", [cls.id, cls.subject])).rows.map((r) => [r.student_id, r.level]));
  const people = await peopleIn(db, [cls.id]);
  return {
    cls: aboutClass(cls), level: (await settingsFor(db, [cls.id]))(cls.id).level, own: set, may: cls.teaches,
    students: people.map((p) => ({ id: p.id, name: p.name, level: p.level, own: own.get(p.id) ?? null })),
  };
}

// Both changes apply from now on. What was due before is checked as it was, a lesson that's complete stays complete, and
// unfinished ones are judged again straight away.
async function changing(t, ids, write) {
  for (const id of [...ids].sort()) await lockStudent(t, id); // in the same order as settleChecks, so two at once can't block each other
  await settleChecks(t, ids);
  await write();
  await settle(t, { students: ids });
  return view(t);
}

// Staff who teach the class, and the school admin: { cls, level: 0 to 3, or null for the company's } -> what view gives
export async function changeClass(t) {
  const { db, input } = t, cls = await classTaughtBy(t, input.cls), level = levelFrom(input.level);
  if ((await lockedIn(db, ["level"])).length) throw new Refused(403, "locked");
  return changing(t, (await namesIn(db, cls.id)).map((p) => p.id), () => store(db, cls.id, "level", level));
}

// The same people: { cls, students: [ids], all in the class now, level: 0 to 3, or null for the class's } -> what view gives
export async function changeStudents(t) {
  const { ctx, db, input } = t, cls = await classTaughtBy(t, input.cls), level = levelFrom(input.level);
  if (!Array.isArray(input.students) || !input.students.length || input.students.length > 200) throw new Refused(400, "students");
  const ids = [...new Set(input.students)], here = new Set((await namesIn(db, cls.id)).map((p) => p.id));
  if (ids.some((id) => !here.has(id))) throw new Refused(403, "not-your-student");
  return changing(t, ids, () => db.query(
    `insert into student_levels (school_id, student_id, subject, level, level_set_by_staff_id, level_set_at) select app_school_id(), id, $2, $3, $4, $5 from unnest($1::text[]) id
     on conflict (student_id, subject) do update set level = excluded.level, level_set_by_staff_id = excluded.level_set_by_staff_id, level_set_by_label = null, level_set_at = excluded.level_set_at`,
    [ids, cls.subject, level, ctx.personId, new Date(t.now())]));
}
