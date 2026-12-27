// The answers shown to a class, and teachers' marking, for a student in it whose page can't reach the live database ("Live
// blocked"): they come with the reply to each save (J, 26 and 27 Dec 2026). Everyone else's page gets them from the live
// database itself.
import { lastMidnight } from "./london.js";
import { newMarking } from "./marking.js";

// -> { shown: { <question>: { at, until } }, marking (what their page doesn't have yet), now }, as the class's own place has them; or
// undefined: their page hasn't said it can't connect. shown is left out if the live database can't be reached from here
// either. Never stops the save
export async function shownToBlocked({ ctx, db, live, now, input }, lesson) {
  const at = now();
  const v = (await db.query( // a class they're in now, and only if their page said so today
    `select v.class_id as cls from lesson_visits v where v.student_id = $1 and v.lesson_id = $2 and v.left_at is null and v.cant_connect_at >= $3
        and v.class_id in (select m.class_id from class_students m where m.student_id = $1) order by v.seen_at desc, v.id limit 1`, [ctx.personId, lesson, new Date(lastMidnight(at))])).rows[0];
  if (!v) return undefined;
  const shown = await live.shown({ school: ctx.schoolId, cls: v.cls, lesson, at }).catch((e) => { console.error("shown answers:", e); });
  return { ...(shown && { shown }), marking: await newMarking(db, ctx.personId, lesson, input.marked), now: at };
}
