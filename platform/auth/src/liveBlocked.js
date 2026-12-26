// The answers shown to a class, for a student in it whose page can't reach the live database ("Live blocked"): they come with the
// reply to each save (J, 26 Dec 2026). Everyone else's page gets them from the live database itself.
import { FROM_STUDENTS } from "./completion.js";
import { lastMidnight } from "./london.js";

// -> { shown: { <question>: { at, until } }, now }, as the class's own place has them; or undefined: their page hasn't said it can't
// connect, or the live database can't be reached from here either. Never stops the save
export async function shownToBlocked({ ctx, db, live, now }, lesson) {
  const at = now();
  const v = (await db.query( // the class they're in now, and only if their page said so today
    `select v.class_id as cls from lesson_visits v where v.student_id = $1 and v.lesson_id = $2 and v.left_at is null and v.cant_connect_at >= $3
        and v.class_id in (select cl.class_id ${FROM_STUDENTS} where st.id = $1)`, [ctx.personId, lesson, new Date(lastMidnight(at))])).rows[0];
  if (!v) return undefined;
  try { return { shown: await live.shown({ school: ctx.schoolId, cls: v.cls, lesson, at }), now: at }; } catch (e) { console.error("shown answers:", e); return undefined; }
}
