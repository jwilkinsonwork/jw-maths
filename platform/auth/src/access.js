// What a staff member may do for a student, and whose work each person may read, inside their own school (the database
// already keeps schools apart).
import { Refused } from "./requests.js";

// Permissions a school admin can switch per role or per person (J, 21 Dec 2026). These two are on for the class's
// teachers unless switched off, and the school admin always has them.
export const ON_BY_DEFAULT = {
  "hand-in-for": "Hand in a student's saved work for them",
  "bring-back": "Bring back a student's backup copy",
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

// which of the permissions above this staff member has: their own setting first, then their role's, then on
export async function permissionsOf({ ctx, db }) {
  const has = Object.fromEntries(Object.keys(ON_BY_DEFAULT).map((k) => [k, true]));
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

// whether a student (st) has left: the same test signing in uses
export const HAS_LEFT = "(st.left_at is not null and st.left_at <= now())";

// Whose book this is, for reading it: a student's own, a parent's child's (their sign-in only works while parent access
// is on), any student for the school admin and leaders, and a teacher's own classes. A student who has left stays in
// their last class's books, so its teachers can still read theirs, as today (J, 21 Dec 2026). For students and parents,
// whatever the request names is ignored. Returns { id, name, cls: { id, name } or null, teaches }: cls is the class now,
// or the last one if they've left; teaches is about now, so it's what handing in for them needs.
export async function studentToRead({ ctx, db }, studentId) {
  const staff = ctx.kind === "staff";
  const id = staff ? studentId : ctx.personId;
  const r = typeof id !== "string" ? null : (await db.query(
    `select st.id, st.name, c.id as class_id, c.name as class_name, $2 and ($4 = 'admin' or ${teaches}) as teaches,
            ${HAS_LEFT} and exists (select 1 from class_staff cs where cs.class_id = c.id and cs.staff_id = $3) as taught_last
       from students st
       left join lateral (select e.class_id from enrolments e where e.student_id = st.id and (e.until_at is null or ${HAS_LEFT})
                           order by e.until_at desc nulls first, e.from_at desc, e.id limit 1) cl on true
       left join classes c on c.id = cl.class_id
      where st.id = $1`, [id, staff, staff ? ctx.personId : null, ctx.role])).rows[0];
  if (!r || (staff && !r.teaches && !r.taught_last && ctx.role !== "leader")) throw new Refused(403, "not-your-student");
  return { id: r.id, name: r.name, cls: r.class_id ? { id: r.class_id, name: r.class_name } : null, teaches: r.teaches };
}
