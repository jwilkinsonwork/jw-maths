// Notes to students, so far only what the staff Home needs (build step 6b). The rest comes with its screen.
// A reply is new until the teacher opens it (J, 30 Dec 2026). Kept for each member of staff who teaches the class. If the
// student has answered again since, it's new again. One the import brought over counts as opened already (J, 31 Dec 2026).
import { Refused } from "./requests.js";
import { classTaughtBy } from "./access.js";

// in a query: whether reply r is new to this member of staff
export const IS_NEW = (r, staff) => `coalesce(${r}.opened_before < ${r}.answered_at, true) and not exists (select 1 from note_replies_opened o where o.reply_id = ${r}.id and o.staff_id = ${staff} and o.opened_at >= ${r}.answered_at)`;

// Staff who teach the class, and the school admin: { reply: its id } -> { opened: when }. Only the first time since the
// student answered is kept
export async function openReply(t) {
  const { ctx, db, input } = t;
  if (ctx.kind !== "staff") throw new Refused(403, "staff-only");
  const id = typeof input.reply === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(input.reply) ? input.reply : null;
  const r = id && (await db.query("select r.id, r.student_id, r.answered_at, n.class_id from note_replies r join notes n on n.id = r.note_id where r.id = $1 and r.answer <> '' and r.answered_at is not null", [id])).rows[0];
  await classTaughtBy(t, r?.class_id); // the same answer for another teacher's, another school's and one that doesn't exist
  const { opened_at } = (await db.query(
    `insert into note_replies_opened as o (school_id, student_id, reply_id, staff_id, opened_at) values (app_school_id(), $5, $1, $2, $3)
     on conflict (reply_id, staff_id) do update set opened_at = case when o.opened_at < $4 then excluded.opened_at else o.opened_at end returning opened_at`,
    [r.id, ctx.personId, new Date(t.now()), r.answered_at, r.student_id])).rows[0];
  return { opened: opened_at };
}
