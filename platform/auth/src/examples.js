// Step 3's example requests: enough to prove the wrappers, not the real endpoints (those come in step 4).
// None of them reads a school, role or person from input; they use ctx (from the account) and app_school_id().

// who am I: the account's school, role and person, with the school's and person's names
export async function me({ ctx, db }) {
  const school = (await db.query("select id, name from schools")).rows; // the school role sees its own school row only
  const person = ctx.kind === "staff"
    ? (await db.query("select name from staff where id = $1", [ctx.personId])).rows[0]
    : (await db.query("select name from students where id = $1", [ctx.personId])).rows[0];
  return {
    kind: ctx.kind, role: ctx.role, school: ctx.schoolId, person: ctx.personId,
    schoolNames: school.map((s) => s.name), name: person?.name ?? null,
  };
}

// my sign-ins: a student sees their own; staff see their school's count; parents see their child's
export async function mySignIns({ ctx, db }) {
  if (ctx.kind === "staff") {
    const r = (await db.query("select count(*)::int as n, count(distinct school_id)::int as schools from sign_ins")).rows[0];
    return { count: r.n, schools: r.schools };
  }
  const rows = (await db.query("select student_id, what from sign_ins where student_id = $1 order by at", [ctx.personId])).rows;
  return { count: rows.length, students: [...new Set(rows.map((r) => r.student_id))] };
}

// a write: report an error. The school and person come from the account; only the message comes from input.
export async function reportError({ ctx, db, input }) {
  const r = (await db.query(
    `insert into errors (school_id, student_id, staff_id, place, message)
     values (app_school_id(), $1, $2, 'example', $3) returning school_id, student_id, staff_id`,
    [ctx.kind === "staff" ? null : ctx.personId, ctx.kind === "staff" ? ctx.personId : null, String(input.message || "").slice(0, 500)],
  )).rows[0];
  return { saved: r };
}

// the console: who am I (the company user comes from the account)
export async function consoleMe({ ctx, db }) {
  const u = (await db.query("select id, name from company_users where id = $1", [ctx.companyUserId])).rows[0];
  return { kind: ctx.kind, companyUser: u.id, name: u.name };
}
