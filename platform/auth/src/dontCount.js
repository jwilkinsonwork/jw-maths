// "Don't count it": a lesson counted as taught when it wasn't, as when a class opens one by mistake (J, 1 Jan 2027, platform/DECISIONS.md,
// "Step 6b"). What that changes is in due.js (what counts as taught), checks.js (who was there, and Mind the Gap) and doNow.js. Its Undo is
// here: everything goes back as if it had never been pressed. The button's screen isn't built: where it goes is still open.
import { Refused } from "./requests.js";
import { classTaughtBy } from "./access.js";
import { lessonId } from "./lessons.js";
import { classDates, dismissals, lockTaught, pressedSince, noteTaught, DISMISSED_AT, OVERTAKEN } from "./due.js";
import { lockStudent, settleChecks, putBack as putBackStudent } from "./checks.js";
import { putBack as putBackDoNow } from "./doNow.js";
import { namesIn } from "./classes.js";
import { lessonOf } from "./attendance.js";

const date = (ms) => new Date(ms), ms = (d) => d.getTime();

// Staff who teach the class, and the school admin: { cls, lesson, dismissed: true } presses it, { ..., dismissed: false } undoes it.
// -> as attendance.js's lessonView. As today, it's only for a lesson that counted by itself: one a teacher has set says "set", and
// one that hasn't been taught "not-taught". It can be undone until "Mark as taught" is pressed ("taught-since": they take that back
// first), even after the lesson has been noticed again (J, 2 Jan 2027, seventh round, 3). Pressing either twice changes nothing more.
export async function change(t) {
  const { db, ctx, input } = t;
  const cls = await classTaughtBy(t, input.cls), lesson = lessonId(input.lesson), { dismissed } = input;
  if (typeof dismissed !== "boolean") throw new Refused(400, "dismissed");
  const ids = (await namesIn(db, cls.id)).map((p) => p.id);
  if (dismissed) await settleChecks(t, ids); // anything that was due already is checked as it stands, and kept if it goes
  else await lockAll(t, cls, lesson, ids);
  await lockTaught(db, cls.id, lesson);
  const { taught, setAt, counted } = (await classDates(db, [cls.id], [lesson])).about(cls.id, lesson);
  const at = dismissed ? null : (await db.query(`select ${DISMISSED_AT("$1::uuid", "$2::text")} as at`, [cls.id, lesson])).rows[0].at;
  if (dismissed && counted) {
    if (setAt !== null) throw new Refused(409, "set");
    if (!taught.length) throw new Refused(409, "not-taught");
    await db.query("insert into not_counted (school_id, class_id, lesson_id, by_staff_id, at) values (app_school_id(), $1, $2, $3, $4)", [cls.id, lesson, ctx.personId, date(t.now())]);
  } else if (at) {
    if (pressedSince(taught)) throw new Refused(409, "taught-since");
    await undo(t, cls, lesson, ids, at);
  }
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
// at: when it was last pressed
async function undo(t, cls, lesson, ids, at) {
  const { db } = t, kept = await keptFor(db, cls, lesson), changed = await dismissals(db, ids, [lesson]); // only students whose lesson this class's is
  // pressed twice with nothing in between (today's system let that happen): both go. Not one that had been overtaken before the last
  const gone = (await db.query(`delete from not_counted n where n.class_id = $1 and upper(n.lesson_id) = $2 and not ${OVERTAKEN("n", "$3")} returning id, at, do_now`, [cls.id, lesson, at])).rows.sort((a, b) => b.at - a.at);
  const since = gone.at(-1).at, rows = new Map(gone.map((n) => [n.id, []]));
  // Noticed, or handed in by more than half the class, since then: that goes too, with any change to how it's handed in, so the lesson
  // keeps the date it had
  await db.query("delete from taught where class_id = $1 and upper(lesson_id) = $2 and at > $3", [cls.id, lesson, since]);
  for (const k of kept) rows.get(k.not_counted_id)?.push(k);
  const mine = Map.groupBy([...rows.values()].flat(), (k) => k.student_id);
  for (const id of new Set([...mine.keys(), ...ids.filter((x) => gone.some((n) => n.id === changed.get(`${x} ${lesson}`)?.id))].sort())) {
    for (const k of mine.get(id) || [undefined]) await putBackStudent(t, id, cls.id, lesson, k, ms(since));
  }
  for (const n of gone) if (n.do_now) await putBackDoNow(t, cls.id, lesson, n.do_now);
  await noteTaught(db, cls.id, lesson); // enough may have handed it in meanwhile
}
