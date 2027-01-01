// "Don't count it": a lesson counted as taught when it wasn't, as when a class opens one by mistake (J, 1 Jan 2027, platform/DECISIONS.md,
// "Step 6b"). What that changes is in due.js (what counts as taught), checks.js (who was there, and Mind the Gap) and doNow.js. Its Undo is
// here: everything goes back as if it had never been pressed. The button's screen isn't built: where it goes is still open.
import { Refused } from "./requests.js";
import { classTaughtBy } from "./access.js";
import { lessonId } from "./lessons.js";
import { classDates, lockTaught, noteTaught, DISMISSED_AT, OVERTAKEN } from "./due.js";
import { lockStudent, settleChecks, putBack as putBackStudent } from "./checks.js";
import { putBack as putBackDoNow } from "./doNow.js";
import { namesIn } from "./classes.js";
import { lessonOf } from "./attendance.js";

const date = (ms) => new Date(ms);

// Staff who teach the class, and the school admin: { cls, lesson, dismissed: true } presses it, { ..., dismissed: false } undoes it.
// -> as attendance.js's lessonView. As today, it's only for a lesson that counted by itself: one a teacher has set says "set", and
// one that hasn't been taught "not-taught". It can be undone until the lesson has been taught since ("taught-since"): a teacher who
// has pressed "Mark as taught" takes that back first. Pressing either twice changes nothing more.
export async function change(t) {
  const { db, ctx, input } = t;
  const cls = await classTaughtBy(t, input.cls), lesson = lessonId(input.lesson), { dismissed } = input;
  if (typeof dismissed !== "boolean") throw new Refused(400, "dismissed");
  const ids = (await namesIn(db, cls.id)).map((p) => p.id);
  if (dismissed) await settleChecks(t, ids); // anything that was due already is checked as it stands, and kept if it goes
  else await lockAll(t, cls, lesson, ids);
  await lockTaught(db, cls.id, lesson);
  const { taught, setAt, counted } = (await classDates(db, [cls.id], [lesson])).about(cls.id, lesson);
  if (dismissed && counted) {
    if (setAt !== null) throw new Refused(409, "set");
    if (!taught.length) throw new Refused(409, "not-taught");
    await db.query("insert into not_counted (school_id, class_id, lesson_id, by_staff_id, at) values (app_school_id(), $1, $2, $3, $4)", [cls.id, lesson, ctx.personId, date(t.now())]);
  } else if (!dismissed && !counted) await undo(t, cls, lesson);
  else if (!dismissed && (await db.query(`select ${DISMISSED_AT("$1::uuid", "$2::text")} as at`, [cls.id, lesson])).rows[0].at) throw new Refused(409, "taught-since");
  if (!dismissed) await settleChecks(t, ids); // what its deadline would have checked by now
  return lessonOf(t, cls, lesson);
}
const keptFor = async (db, cls, lesson) => (await db.query(
  "select k.*, n.at from not_counted_kept k join not_counted n on n.id = k.not_counted_id where n.class_id = $1 and upper(n.lesson_id) = $2 order by n.at desc", [cls.id, lesson])).rows;
// every student it could change, in the same order as settleChecks, so two at once can't block each other
async function lockAll(t, cls, lesson, ids) {
  const all = [...new Set([...ids, ...(await keptFor(t.db, cls, lesson)).map((k) => k.student_id)])].sort();
  for (const id of all) await lockStudent(t, id);
}
async function undo(t, cls, lesson) {
  const { db } = t, kept = await keptFor(db, cls, lesson);
  // pressed twice with nothing in between (today's system let that happen): both go. Not one that had been overtaken before the last
  const last = (await db.query(`select ${DISMISSED_AT("$1::uuid", "$2::text")} as at`, [cls.id, lesson])).rows[0].at;
  const gone = (await db.query(`delete from not_counted n where n.class_id = $1 and upper(n.lesson_id) = $2 and not ${OVERTAKEN("n", "$3")} returning id, at, do_now`, [cls.id, lesson, last])).rows.sort((a, b) => b.at - a.at);
  const ids = new Set(gone.map((n) => n.id));
  for (const k of kept) if (ids.has(k.not_counted_id)) await putBackStudent(t, lesson, k, k.at);
  for (const n of gone) if (n.do_now) await putBackDoNow(t, cls.id, lesson, n.do_now);
  await noteTaught(db, cls.id, lesson); // enough may have handed it in meanwhile
}
