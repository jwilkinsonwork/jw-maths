// The teacher's marking on notepads, and ✓ or ✗ on written exit tickets (build step 5, part 3c). Decisions:
// platform/DECISIONS.md, "Part 3c".
//
//   The teacher's page writes marking to the live database, where the student sees it at once, and puts it on a list there of
//   what isn't saved. A few seconds later it asks for it to be saved here (save). Once a minute, whatever is still on the list
//   is saved (saveMissed): the page may have closed, or PostgreSQL been out of reach. Then it comes off the list.
//   Each member of staff's marking on each notepad is a row of its own. An older copy never replaces a newer one.
//   A ✓ or ✗ counts straight away as the teacher's mark on that question (settleVerdict).
import { Refused } from "./requests.js";
import { NotSignedIn } from "./db.js";
import { lessonId, lockSaved, contents } from "./lessons.js";
import { lockStudent, beforeChange, afterMark } from "./checks.js";
import { whatsNeeded, parse, obj } from "./completion.js";
import { studentToRead } from "./access.js";
import { picked, lookingAt } from "./liveLessons.js";
import { dayOf, lastMidnight } from "./london.js";
import { LONGEST, EXIT } from "../public/marking.js";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const SOON = 10_000; // the teacher's own page saves what it has just written: the once-a-minute check leaves that alone
const date = (ms) => new Date(ms);
const plain = (k) => { try { return decodeURIComponent(k); } catch { return k; } }; // a notepad's name, from its place in the live database

// ---------- saving it ----------

const verdictOf = { right: 1, wrong: 0, none: null };
// a teacher's page could have been changed: only what the lesson page can draw is kept
function clean({ ink, label, mark } = {}) {
  const good = (v) => { const o = obj(parse(v)); return Array.isArray(o.s) && Array.isArray(o.w); };
  return {
    ink: ink && typeof ink.data === "string" && ink.data.length <= LONGEST && good(ink.data) && Number.isSafeInteger(ink.at) ? ink : null,
    label: typeof label === "string" && label.isWellFormed() ? label.replaceAll("\0", "").slice(0, 80) : null,
    mark: mark && Object.hasOwn(verdictOf, mark.v) && Number.isSafeInteger(mark.at) ? mark : null,
  };
}

// x: { student, cls, lesson, place, staff, day, at }, off the live database's list. value: what's there. Saves whichever of the
// writing and the verdict is newer than what's saved. Marking on someone who wasn't in that class that day isn't kept
async function keep(t, x, value) {
  const { db } = t, { ink, label, mark } = clean(value), place = plain(x.place);
  let lesson;
  try { lesson = lessonId(x.lesson); } catch { return; }
  if ((!ink && !mark) || !place || place.length > 60 || place.includes("\0") || !UUID.test(x.cls) || !UUID.test(x.staff)) return;
  const here = (await db.query(
    `select 1 from enrolments where student_id = $1 and class_id = $2 and from_at <= $4 and (until_at is null or until_at >= $3)`, [x.student, x.cls, date(lastMidnight(Date.parse(`${x.day}T12:00:00Z`))), date(x.at)])).rows[0];
  if (!here) return;
  await lockStudent(t, x.student);
  const cur = await lockSaved(t, lesson, x.student); // it hangs on the student's work, and goes with it
  const staff = (await db.query("select id from staff where id = $1", [x.staff])).rows[0]?.id ?? null; // null: deleted since
  const was = (await db.query("select * from notepad_marking where student_id = $1 and lesson_id = $2 and place = $3 and (by_staff_id = $4 or ($4::uuid is null and by_staff_id is null and ink_at is not distinct from $5 and verdict_at is not distinct from $6))",
    [x.student, lesson, place, staff, ink && date(ink.at), mark && date(mark.at)])).rows[0];
  const newInk = ink && ink.at > (was?.ink_at?.getTime() ?? 0), newMark = mark && EXIT.test(place) && mark.at > (was?.verdict_at?.getTime() ?? 0);
  if (!newInk && !newMark) return;
  if (newMark) await beforeChange(t, x.student, lesson, cur); // if its due date has passed, the work is checked first, as it stood then
  const next = {
    label: label ?? was?.label ?? null, ink: newInk ? ink.data : was?.ink ?? null, ink_at: newInk ? date(ink.at) : was?.ink_at ?? null, finished: newInk ? ink.final === true : was?.finished ?? false,
    verdict: newMark ? verdictOf[mark.v] : was?.verdict ?? null, verdict_at: newMark ? date(mark.at) : was?.verdict_at ?? null,
  }, values = [next.label, next.ink, next.ink_at, next.finished, next.verdict, next.verdict_at];
  if (was) await db.query("update notepad_marking set label = $2, ink = $3, ink_at = $4, finished = $5, verdict = $6, verdict_at = $7, class_id = $8, saved_at = $9 where id = $1", [was.id, ...values, x.cls, date(t.now())]);
  else await db.query(
    `insert into notepad_marking (school_id, student_id, lesson_id, place, by_staff_id, class_id, saved_at, label, ink, ink_at, finished, verdict, verdict_at)
     values (app_school_id(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`, [x.student, lesson, place, staff, x.cls, date(t.now()), ...values]);
  if (newMark) await settleVerdict(t, { student: x.student, lesson, place, cur, was });
}

// The mark that counts for this question: whichever teacher's ✓ or ✗ was pressed last, of those not rubbed out since. was: the
// row as it stood before this change. A mark given anywhere else (the marking pages) stands unless one of these is newer.
async function settleVerdict(t, { student, lesson, place, cur, was }) {
  const { db } = t, where = "student_id = $1 and lesson_id = $2", which = [student, lesson, place];
  const now = (await db.query(`select id, verdict, by_staff_id, at from marks where ${where} and question = $3 for update`, which)).rows[0];
  const best = (await db.query(`select class_id, by_staff_id, verdict, verdict_at as at from notepad_marking where ${where} and place = $3 and verdict is not null order by verdict_at desc, id limit 1`, which)).rows[0];
  const same = now && was && was.verdict !== null && was.by_staff_id === now.by_staff_id && was.verdict_at?.getTime() === now.at.getTime(); // the one that has just been changed
  if (now && !same && !(best && best.at > now.at)) return;
  if (best) {
    await db.query(
      `insert into marks (school_id, student_id, class_id, lesson_id, question, verdict, by_staff_id, at) values (app_school_id(), $1, $4, $2, $3, $5, $6, $7)
       on conflict (student_id, lesson_id, question) do update set class_id = excluded.class_id, verdict = excluded.verdict, by_staff_id = excluded.by_staff_id, by_label = null, at = excluded.at`,
      [...which, best.class_id, best.verdict, best.by_staff_id, best.at]);
  } else if (now) await db.query("delete from marks where id = $1", [now.id]);
  if ((best?.verdict ?? null) === (now?.verdict ?? null)) return; // someone else has given the same mark
  await db.query(`update lesson_checks set save_no = null where ${where}`, [student, lesson]); // if anything goes wrong below, it's checked again next time
  await whatsNeeded(t, student, lesson, cur.save_no ? cur : null, { row: !!cur.save_no, marked: now && { question: place, was: now.verdict, at: now.at } });
  await afterMark(t, student, lesson, place, now?.verdict ?? null);
}

// Staff with the controls for this class: { cls, lesson, student } -> { saved: how many }. The teacher's page asks for this a few
// seconds after writing, and at once for a ✓ or ✗ and for Finished. It sends no marking: the server reads it from the live
// database, whose rules have already checked who wrote it.
export async function save(t) {
  const { ctx, live, input, after } = t, lesson = lessonId(input.lesson);
  const [c] = await picked(t, [input.cls]);
  if (c.may !== "run") throw new Refused(403, "view-only");
  if (typeof input.student !== "string" || !/^s[a-z0-9]{8}$/.test(input.student)) throw new Refused(400, "student");
  const list = await live.unsaved({ school: ctx.schoolId, student: input.student, day: dayOf(t.now()), cls: c.id, lesson });
  const all = await Promise.all(list.map(async (x) => [x, await live.marking(x)])); // before anything is locked
  for (const [x, value] of all) if (value) await keep(t, x, value);
  after(() => Promise.all(list.map((x) => live.markingSaved(x))));
  return { saved: list.length };
}

// Once a minute: whatever is still on the list, in every school, from today or kept from before midnight. Each on its own, so
// that one problem doesn't stop the rest. If PostgreSQL can't be reached, the rest wait for the next time. -> how many were saved
export async function saveMissed({ db, live, files, now = Date.now }) {
  let saved = 0;
  const failed = [];
  for (const x of await live.unsaved()) {
    if (x.at > now() - SOON) continue;
    try {
      const value = await live.marking(x), later = [];
      if (value) {
        await db.forMarking(x.school, x.student, (ctx, q) => keep({ ctx, db: q, files, live, now, after: (fn) => later.push(fn), undo() {} }, x, value))
          .catch((e) => { if (!(e instanceof NotSignedIn)) throw e; }); // no such student in that school: deleted since, and the marking goes too
        for (const fn of later) await fn();
      }
      await live.markingSaved(x);
      saved++;
    } catch (e) {
      console.error("saving marking:", e);
      failed.push(x.school);
      if (/^(ECONN|ETIMEDOUT|ENOTFOUND|EHOSTUNREACH|EPIPE|08|57P|53)/.test(e.code || "") || /didn't answer|left alone|terminated/.test(e.message)) break;
    }
  }
  if (failed.length) throw new Error(`Some marking isn't saved yet, for: ${[...new Set(failed)].join(", ")}`);
  return saved;
}

// ---------- reading it ----------

// rows of notepad_marking -> { notepad: { staff id: { ink: { at, data, final }, mark: { v, at }, label } } }, the same as the live database has it
const show = (rows) => {
  const out = {};
  for (const r of rows) {
    (out[r.place] ||= {})[r.by_staff_id ?? r.id] = {
      ...(r.ink_at && { ink: { at: r.ink_at.getTime(), data: r.ink, final: r.finished } }), ...(r.label && { label: r.label }),
      ...(r.verdict_at && { mark: { v: r.verdict === null ? "none" : r.verdict ? "right" : "wrong", at: r.verdict_at.getTime() } }),
    };
  }
  return out;
};
const rowsOf = async (db, student, lesson, place = null) => (await db.query("select * from notepad_marking where student_id = $1 and lesson_id = $2 and ($3::text is null or place = $3) order by place, created_at, id", [student, lesson, place])).rows;

// everything saved on a student's notepads in this lesson, for when they open it
export const markingFor = async (db, student, lesson) => show(await rowsOf(db, student, lesson));
// The same, for a student whose page can't reach the live database: only what's newer than their page has.
// has: { "<notepad> <staff id>": [when the writing it has was from, and the verdict] }
export async function newMarking(db, student, lesson, has) {
  const had = obj(has), at = (k, i) => (Array.isArray(had[k]) && Number(had[k][i])) || 0;
  return show((await rowsOf(db, student, lesson)).filter((r) => { const k = `${r.place} ${r.by_staff_id ?? r.id}`; return (r.ink_at?.getTime() ?? 0) > at(k, 0) || (r.verdict_at?.getTime() ?? 0) > at(k, 1); }));
}

// Anyone who may see the class's Live class: { cls, lesson, student, notepad (or none: all of them) } -> { marking, names }: what's
// saved, and the names of the staff who may have written it. The rest is in the live database.
export async function saved(t) {
  const { db, input } = t, { cls, student, lesson } = await lookingAt(t), place = input.notepad ?? null;
  if (place !== null && (typeof place !== "string" || !place || place.length > 60)) throw new Refused(400, "notepad");
  const rows = await rowsOf(db, student, lesson, place);
  const names = (await db.query(
    `select id, name from staff s where id = any($1) or exists (select 1 from class_staff c where c.staff_id = s.id and c.class_id = $2) or (role = 'admin' and active)`, [rows.map((r) => r.by_staff_id).filter(Boolean), cls])).rows;
  return { marking: show(rows), names: Object.fromEntries(names.map((s) => [s.id, s.name])) };
}

// Whoever may read the student's book: { student (staff only), lesson } -> { pages: [{ place, label, pad, marking, names }] }: each notepad
// that has been marked, as the student last saved it, with everyone's marking. names: for staff. Students and parents see it as
// their teacher's, as today.
export async function book(t) {
  const { ctx, db, input } = t, st = await studentToRead(t, input.student), lesson = lessonId(input.lesson);
  const rows = (await rowsOf(db, st.id, lesson));
  if (!rows.length) return { pages: [] };
  let work;
  for (let tries = 1; !work; tries++) {
    const row = (await db.query("select * from lesson_progress where student_id = $1 and lesson_id = $2", [st.id, lesson])).rows[0];
    try { work = obj(parse((await contents(t, row)).state)); } catch (e) { if (tries === 3) throw e; } // a save landed in between
  }
  const pads = obj(work.np), names = ctx.kind !== "staff" ? null : Object.fromEntries((await db.query("select id, name from staff where id = any($1)", [rows.map((r) => r.by_staff_id).filter(Boolean)])).rows.map((s) => [s.id, s.name]));
  return {
    pages: Object.entries(show(rows)).map(([place, marking]) => ({
      place, label: rows.findLast((r) => r.place === place && r.label)?.label ?? null, pad: Object.hasOwn(pads, place) ? { ...obj(pads[place]), set: work.npSet || null } : null, marking, ...(names && { names }),
    })),
  };
}
