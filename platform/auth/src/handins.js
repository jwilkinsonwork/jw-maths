// Handing in (build step 4, part 2). Decisions: platform/DECISIONS.md, 21 Dec 2026.
//   handIn      a student hands in the lesson they have open
//   inProgress  the "In progress" book page, kept up to date while they work
//   handInFor   staff hand in a student's last saved work, unchanged
//
// Handing in saves the work first, by the same rules as any save, so it can't put older work over newer. Each hand-in
// keeps the answers themselves, the lesson version and what was seen, the results, and the book page as the lesson drew
// it. Nothing is cut short: work that's too long is refused, and the student is told.
import { Refused } from "./requests.js";
import { studentTaughtBy, mayFor } from "./access.js";
import { lessonId, versionOf, copyOf, pageOf, wholeNumber, lockSaved, saveCopy, mergeSeen, contents, UNKNOWN } from "./lessons.js";
import { resultsOf } from "./results.js";
import { lockStudent, afterHandIn } from "./checks.js";
import { LESSON_CLASS } from "./classes.js";

const BOOK_MAX = 15_000_000;   // characters, as today
const RESULTS_MAX = 1_000_000; // characters (today: cut at 45,000)

function keyOf(v) {
  if (typeof v !== "string" || !/^[A-Za-z0-9_-]{8,64}$/.test(v)) throw new Refused(400, "id");
  return v;
}

// text the database can hold: no NUL, and no half of an emoji (answers are cut to length by the page, so one can turn up)
const text = (v) => v.replaceAll("\0", "").toWellFormed();
function tidy(v) {
  if (typeof v === "string") return text(v);
  if (Array.isArray(v)) return v.map(tidy);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [text(k), tidy(x)]));
  return v;
}
const label = (v) => (typeof v === "string" ? text(v).trim().slice(0, 1000) || null : null); // titles and the summary line come from the lesson

// what the lesson page draws: { unit, unitTitle, title, summary, html, stats }, as today's bookChapter()
function chapterOf(c) {
  if (!c || typeof c !== "object" || typeof c.html !== "string" || !c.html.trim()) throw new Refused(400, "no-book-page");
  const stats = tidy(c.stats && typeof c.stats === "object" && !Array.isArray(c.stats) ? c.stats : {});
  const size = JSON.stringify(stats).length;
  return {
    unit: label(c.unit) || "Unit", unitTitle: label(c.unitTitle), title: label(c.title), summary: label(c.summary), html: c.html, stats,
    tooLong: c.html.length > BOOK_MAX ? { part: "book", size: c.html.length } : size > RESULTS_MAX ? { part: "results", size } : null,
  };
}

// the company hears about work that's too long, at most once a day for each student and lesson
async function logTooLong(db, studentId, lesson, version, { part, size }) {
  await db.query(
    `insert into errors (school_id, student_id, place, version, message, detail)
     select app_school_id(), $1, 'hand-in', $2, $3, $4
      where not exists (select 1 from errors where student_id = $1 and place = 'hand-in' and message = $3 and detail like $5 || ':%' and at > now() - interval '1 day')`,
    [studentId, version, `Work too long to hand in (${part})`, `${lesson}: ${size} characters`, lesson]);
}

const THIS_CLASS = LESSON_CLASS("$1", "$2"); // handed in to the class the lesson belongs to
const ITS_UNIT = "coalesce((select unit from lessons where id = lower($2)), $3)"; // the catalogue's, or what the page says for a lesson that isn't in it
const already = async (db, studentId, lesson, key) => (await db.query(
  "select id, handed_in_at, save_no from handins where student_id = $1 and lesson_id = $2 and handin_key = $3", [studentId, lesson, key])).rows[0];
const done = (r) => ({ handedIn: true, id: r.id, at: r.handed_in_at, no: r.save_no });

async function record(t, studentId, lesson, key, chapter, work, byStaffId = null) {
  const { ctx, db, files } = t;
  const [book, answers] = await Promise.all([
    files.putBook(ctx.schoolId, studentId, lesson, chapter.html),
    files.putHandedIn(ctx.schoolId, studentId, lesson, { state: work.state, whiteboard: work.whiteboard }),
  ]);
  const at = new Date(t.now());
  const made = (await db.query(
    `insert into handins (school_id, student_id, class_id, lesson_id, unit, unit_title, lesson_title, draft, summary, stats, results, book_path, handed_in_at,
                          handin_key, version, page_version, seen, save_no, work_path, work_saved_at, by_staff_id)
     values (app_school_id(), $1, ${THIS_CLASS}, $2, ${ITS_UNIT}, $4, $5, false, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
     returning id, handed_in_at, save_no`,
    [studentId, lesson, chapter.unit, chapter.unitTitle, chapter.title, chapter.summary, JSON.stringify(chapter.stats),
      JSON.stringify(resultsOf(chapter.stats, at.getTime())), book, at, key, work.version, work.pageVersion, JSON.stringify(work.seen),
      work.no, answers, work.savedAt ?? at, byStaffId])).rows[0];
  await afterHandIn(t, studentId, lesson); // the strengths record and Mind the Gap
  return made;
}

// POST: what a save sends (lesson, state, whiteboard, version, seen, base, page, seq), and
//   id: made when Hand in is pressed, and sent again with every retry (each press of the button has its own)
//   chapter: { unit, unitTitle, title, summary, html, stats }
// -> { handedIn: true, id, at, no }: no is the save number, for the page's next save
//    { handedIn: false, why: "older", kept: true, newest }: newer work was saved elsewhere. This page's work is kept as a
//      backup; the page shows the newer copy and tells the student, and they press Hand in again.
//    { handedIn: false, why: "too-long", part: "book" | "results", saved: true, no }: the work is saved, not handed in
export async function handIn(t) {
  const { ctx, db, input } = t;
  if (ctx.kind !== "student") throw new Refused(403, "students-only");
  const lesson = lessonId(input.lesson);
  const key = keyOf(input.id);
  const copy = copyOf(input);
  const chapter = chapterOf(input.chapter);

  await lockStudent(t, ctx.personId);
  await lockSaved(t, lesson); // two tries at once are taken one after the other
  const had = await already(db, ctx.personId, lesson, key);
  if (had) return done(had);

  const r = await saveCopy(t, lesson, copy);
  if (!r.saved && r.why === "older") return { handedIn: false, why: "older", kept: true, newest: r.newest };
  if (chapter.tooLong) {
    await logTooLong(db, ctx.personId, lesson, copy.version, chapter.tooLong);
    return { handedIn: false, why: "too-long", part: chapter.tooLong.part, saved: true, no: r.saved ? r.no : r.newest.no };
  }
  // "late" (the same page has saved again since this was sent): handed in as it was when they pressed the button
  const seen = (await db.query("select seen from lesson_progress where student_id = $1 and lesson_id = $2", [ctx.personId, lesson])).rows[0].seen;
  return done(await record(t, ctx.personId, lesson, key, chapter, {
    state: copy.state, whiteboard: copy.whiteboard, version: copy.version, pageVersion: copy.version, seen: mergeSeen(seen, copy.seen),
    no: r.saved ? r.no : null, savedAt: r.saved ? r.savedAt : null,
  }));
}

// POST { lesson, chapter, version, base, page } -> { kept: true } or { kept: false, why: "older" | "too-long" }
// One "In progress" book page per lesson. Only the page whose work is the saved copy may replace it.
export async function inProgress(t) {
  const { ctx, db, files, after, input } = t;
  if (ctx.kind !== "student") throw new Refused(403, "students-only");
  const lesson = lessonId(input.lesson);
  const chapter = chapterOf(input.chapter);
  const version = versionOf(input.version);
  const cur = (await db.query("select save_no, page from lesson_progress where student_id = $1 and lesson_id = $2 for update", [ctx.personId, lesson])).rows[0];
  const page = pageOf(input.page);
  if (cur && cur.save_no > 0 && !(page && page === cur.page) && wholeNumber(input.base) !== cur.save_no) return { kept: false, why: "older" };
  if (chapter.tooLong) {
    await logTooLong(db, ctx.personId, lesson, version, chapter.tooLong);
    return { kept: false, why: "too-long" };
  }
  const was = (await db.query("select book_path from handins where student_id = $1 and lesson_id = $2 and draft for update", [ctx.personId, lesson])).rows[0];
  const path = await files.putBook(ctx.schoolId, ctx.personId, lesson, chapter.html);
  await db.query(
    `insert into handins (school_id, student_id, class_id, lesson_id, unit, unit_title, lesson_title, draft, summary, stats, book_path, version, page_version, handed_in_at)
     values (app_school_id(), $1, ${THIS_CLASS}, $2, ${ITS_UNIT}, $4, $5, true, $6, $7, $8, $9, $9, $10)
     on conflict (student_id, lesson_id) where draft do update set class_id = excluded.class_id, unit = excluded.unit, unit_title = excluded.unit_title,
       lesson_title = excluded.lesson_title, summary = excluded.summary, stats = excluded.stats, book_path = excluded.book_path,
       version = excluded.version, page_version = excluded.page_version, handed_in_at = excluded.handed_in_at`,
    [ctx.personId, lesson, chapter.unit, chapter.unitTitle, chapter.title, chapter.summary, JSON.stringify(chapter.stats), path, version, new Date(t.now())]);
  if (was?.book_path && !was.book_path.startsWith("drive:")) after(() => files.remove(ctx.schoolId, was.book_path));
  return { kept: true };
}

// Staff who teach the student's class, and the school admin, with the "Hand in a student's saved work for them" permission.
// POST { student, lesson, id, no, version, chapter }: chapter is drawn by the staff member's own page from the saved work
// that /lesson/copy gave it, and no is that copy's number. The answers handed in are the server's own copy: any answers in
// the request are ignored. It counts exactly as the student's own hand-in does.
// -> { handedIn: true, id, at, no } or { handedIn: false, why: "changed", newest } (the student has saved since: open it again)
//    or { handedIn: false, why: "too-long", part }
export async function handInFor(t) {
  const { ctx, db, input } = t;
  const lesson = lessonId(input.lesson);
  const st = await studentTaughtBy(t, input.student);
  await mayFor(t, "hand-in-for");
  const key = keyOf(input.id);
  const chapter = chapterOf(input.chapter);
  await lockStudent(t, st.id);
  const cur = (await db.query("select * from lesson_progress where student_id = $1 and lesson_id = $2 for update", [st.id, lesson])).rows[0];
  if (!cur || cur.save_no === 0) throw new Refused(404, "nothing-saved");
  const had = await already(db, st.id, lesson, key);
  if (had) return done(had);
  if (wholeNumber(input.no) !== cur.save_no) return { handedIn: false, why: "changed", newest: { no: cur.save_no, savedAt: cur.saved_at } };
  if (chapter.tooLong) {
    await logTooLong(db, st.id, lesson, versionOf(input.version), chapter.tooLong);
    return { handedIn: false, why: "too-long", part: chapter.tooLong.part };
  }
  const work = await contents(t, cur);
  return done(await record(t, st.id, lesson, key, chapter, {
    ...work, version: cur.version || UNKNOWN, pageVersion: versionOf(input.version), seen: cur.seen, no: cur.save_no, savedAt: cur.saved_at,
  }, ctx.personId));
}
