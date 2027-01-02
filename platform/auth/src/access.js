// What a staff member may do for a student, and whose work each person may read, inside their own school (the database
// already keeps schools apart).
import { Refused } from "./requests.js";
import { CLASS_IS } from "./classes.js";

// Permissions a school admin can switch per role or per person (J, 21 Dec 2026). The school admin always has them.
// on: whether staff have it until the admin says otherwise. settings: the group of settings it opens (settings.js). Once the company
// has locked all of those, it can't be given (permissions.js). (At J's own school the import switches set:completion on for teachers.)
export const PERMISSIONS = {
  "hand-in-for": { what: "Hand in a student's saved work for them", on: true },
  "bring-back": { what: "Bring back a student's backup copy", on: true },
  "set:completion": { what: "Change what counts as complete", on: false, settings: "completion" },
  "set:gap": { what: "Change the Mind the Gap settings", on: false, settings: "gap" }, // today's permission; J's school's teachers have it
};

const teaches = `exists (select 1 from enrolments e join class_staff cs on cs.school_id = e.school_id and cs.class_id = e.class_id
           where e.student_id = st.id and e.until_at is null and cs.staff_id = $3)`;

// the school admin, or staff who teach the student's class now. Returns the student { id, name }.
// The answer is the same for another class's student, another school's and one who doesn't exist.
export async function studentTaughtBy({ ctx, db }, studentId) {
  if (ctx.kind !== "staff") throw new Refused(403, "staff-only");
  const r = typeof studentId !== "string" ? null : (await db.query(
    `select st.id, st.name from students st where st.id = $1 and ($2 = 'admin' or ${teaches})`, [studentId, ctx.role, ctx.personId])).rows[0];
  if (!r) throw new Refused(403, "not-your-student");
  return r;
}

// which of the permissions above this staff member has: their own setting first, then their role's, then the default
export async function permissionsOf({ ctx, db }) {
  const has = Object.fromEntries(Object.entries(PERMISSIONS).map(([k, p]) => [k, p.on || ctx.role === "admin"]));
  if (ctx.role === "admin") return has;
  const rows = (await db.query(
    `select permission, allowed from permissions where permission = any($1) and (role = $2 or staff_id = $3)
      order by staff_id nulls first`, [Object.keys(has), ctx.role, ctx.personId])).rows;
  for (const r of rows) has[r.permission] = r.allowed; // the person's own row comes last, so it wins
  return has;
}

// stops unless the staff member has one of these permissions. Call it after studentTaughtBy: it says nothing about whose class.
export async function mayFor(t, ...permissions) {
  const has = await permissionsOf(t);
  if (!permissions.some((p) => has[p])) throw new Refused(403, "not-allowed");
}

// A class this staff member may look at (as classes.js's CLASS_IS gives it, and teaches): any for the school admin and leaders, a teacher's own.
// The answer is the same for another teacher's class, another school's and one that doesn't exist.
export async function classToRead({ ctx, db }, classId) {
  if (ctx.kind !== "staff") throw new Refused(403, "staff-only");
  const r = typeof classId !== "string" || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(classId) ? null : (await db.query(
    `select ${CLASS_IS}, $2 = 'admin' or exists (select 1 from class_staff cs where cs.class_id = c.id and cs.staff_id = $3) as teaches
       from classes c where c.id = $1`, [classId, ctx.role, ctx.personId])).rows[0];
  if (!r || (!r.teaches && ctx.role !== "leader")) throw new Refused(403, "not-your-class");
  return r;
}
// the same, for changing something: the school admin, or staff who teach the class
export async function classTaughtBy(t, classId) {
  const c = await classToRead(t, classId);
  if (!c.teaches) throw new Refused(403, "not-your-class");
  return c;
}

// whether a student (st) has left: the same test signing in uses
export const HAS_LEFT = "(st.left_at is not null and st.left_at <= now())";

// Whose book this is, for reading it: a student's own, a parent's child's (their sign-in only works while parent access
// is on), any student for the school admin and leaders, and a teacher's own classes. A student who has left stays in
// the books of the class (or classes) they were in last, so its teachers can still read theirs, as today (J, 21 Dec 2026). For
// students and parents, whatever the request names is ignored. Returns { id, name, classes: [{ id, name, subject }], teaches }:
// classes are the ones they're in now, or were in last if they've left; teaches is about now, so it's what handing in for them needs.
export async function studentToRead({ ctx, db }, studentId) {
  const staff = ctx.kind === "staff";
  const id = staff ? studentId : ctx.personId;
  const r = typeof id !== "string" ? null : (await db.query(
    `with mine as (
       select c.id, c.name, c.subject, s.place, max(e.from_at) as joined from enrolments e join students st on st.id = e.student_id join classes c on c.id = e.class_id join subjects s on s.id = c.subject
        where st.id = $1 and (e.until_at is null or (${HAS_LEFT} and not exists (select 1 from enrolments l where l.student_id = st.id and (l.until_at is null or l.until_at > e.until_at)))) group by 1, 2, 3, 4)
     select st.id, st.name, $2 and ($4 = 'admin' or ${teaches}) as teaches,
            coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'name', m.name, 'subject', m.subject) order by m.place, m.joined desc, m.id) from mine m), '[]') as classes,
            ${HAS_LEFT} and exists (select 1 from mine m join class_staff cs on cs.class_id = m.id where cs.staff_id = $3) as taught_last
       from students st where st.id = $1`, [id, staff, staff ? ctx.personId : null, ctx.role])).rows[0];
  if (!r || (staff && !r.teaches && !r.taught_last && ctx.role !== "leader")) throw new Refused(403, "not-your-student");
  return { id: r.id, name: r.name, classes: r.classes, teaches: r.teaches };
}
