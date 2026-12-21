// What a staff member may do for a student, inside their own school (the database already keeps schools apart).
import { Refused } from "./requests.js";

// the school admin, or staff who teach the student's class now. Returns the student { id, name }.
// The answer is the same for another class's student, another school's and one who doesn't exist.
export async function studentTaughtBy({ ctx, db }, studentId) {
  if (ctx.kind !== "staff") throw new Refused(403, "staff-only");
  const r = typeof studentId !== "string" ? null : (await db.query(
    `select st.id, st.name from students st
      where st.id = $1
        and ($2 = 'admin' or exists (
          select 1 from enrolments e join class_staff cs on cs.school_id = e.school_id and cs.class_id = e.class_id
           where e.student_id = st.id and e.until_at is null and cs.staff_id = $3))`,
    [studentId, ctx.role, ctx.personId])).rows[0];
  if (!r) throw new Refused(403, "not-your-student");
  return r;
}
