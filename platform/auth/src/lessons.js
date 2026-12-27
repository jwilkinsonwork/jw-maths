// Saving and loading a student's lesson (build step 4, part 1). Decisions: platform/DECISIONS.md, 21 Dec 2026.
//
// Work is never thrown away. Each save says which save it started from (base). If a newer one has been saved since by
// another page, the older one doesn't replace it: it's kept in lesson_save_backups, where staff can bring it back.
// Problems with anything but the work itself (an unknown lesson version, a bad "seen" list) never stop a save.
//
// "Older" goes by save number, not by the time on the device: a Chromebook's clock can be wrong.
import { createHash } from "node:crypto";
import { Refused } from "./requests.js";
import { LESSON } from "./lessonIds.js";
import { studentTaughtBy, mayFor } from "./access.js";
import { whatsNeeded } from "./completion.js";
import { lockStudent, opened, beforeChange, afterChange } from "./checks.js";
import { madeAt } from "./doNow.js";
import { shownToBlocked } from "./liveBlocked.js";
import { theirClass } from "./classes.js";
import { watching } from "./leaving.js";
import { markingFor } from "./marking.js";

const BIG = 1_000_000; // bytes: over this, the work goes to Cloud Storage and the row holds its path
export const UNKNOWN = "unknown";

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export const wholeNumber = (v) => (Number.isSafeInteger(Number(v)) && v !== null && v !== "" && Number(v) >= 0 ? Number(v) : null);

export function lessonId(v) {
  const id = typeof v === "string" ? v.trim().toUpperCase() : "";
  if (!LESSON.test(id)) throw new Refused(400, "lesson"); // one of today's names (U5-L1) too: saved under both, a student's work would be split in two
  return id;
}
export const versionOf = (v) => (typeof v === "string" && /^[A-Za-z0-9][A-Za-z0-9.-]{0,63}$/.test(v) ? v : UNKNOWN);
const names = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === "string" && x && x.length <= 80 && !x.includes("\0") && x.isWellFormed()))].slice(0, 1000) : []);
const seenOf = (v) => ({ tabs: names(v?.tabs), questions: names(v?.questions), slides: names(v?.slides) });

// what was seen only ever grows: both lists, version by version
export function mergeSeen(a = {}, b = {}) {
  const out = { ...a };
  for (const [version, s] of Object.entries(b)) {
    const was = own(out, version) ? out[version] : {};
    out[version] = {
      tabs: names([...(was.tabs || []), ...(s.tabs || [])]),
      questions: names([...(was.questions || []), ...(s.questions || [])]),
      slides: names([...(was.slides || []), ...(s.slides || [])]),
    };
  }
  return out;
}

const hashOf = (state, whiteboard) => createHash("sha256").update(JSON.stringify([state, whiteboard])).digest("hex");

// where the work goes: in the row, or in a new file
async function place({ ctx, files }, lesson, work) {
  const { state, whiteboard } = work;
  const big = Buffer.byteLength(state) + Buffer.byteLength(whiteboard) > BIG || (state + whiteboard).includes("\0");
  if (!big) return { state, whiteboard, path: null };
  return { state: null, whiteboard: null, path: await files.putSave(ctx.schoolId, ctx.personId, lesson, { state, whiteboard }) };
}

export async function contents({ ctx, files }, row) {
  if (!row.storage_path) return { state: row.state ?? "", whiteboard: row.whiteboard ?? "" };
  return files.getSave(ctx.schoolId, row.storage_path);
}

// keep a copy that isn't becoming the saved one
async function keep(t, lesson, why, copy, newest) {
  const { ctx, db, files, after } = t;
  const had = (await db.query(
    `select id, content_hash, page, page_seq, storage_path, seen, why, recovered_at from lesson_save_backups
      where student_id = $1 and lesson_id = $2 order by created_at for update`, [ctx.personId, lesson])).rows;
  if (had.some((b) => b.content_hash === copy.hash)) return; // the same work is already kept
  const at = await place(t, lesson, copy);
  // a page that stays open goes on saving: its next refused copy holds everything its last one did, so it takes its place
  const mine = copy.page && why === "older"
    && had.find((b) => b.page === copy.page && b.why === "older" && !b.recovered_at && b.page_seq !== null && copy.seq !== null && Number(b.page_seq) < copy.seq);
  if (mine) {
    await db.query(
      `update lesson_save_backups set state = $2, whiteboard = $3, storage_path = $4, content_hash = $5, version = $6, seen = $7,
              based_on = $8, newest_then = $9, page_seq = $10, saved_at = now() where id = $1`,
      [mine.id, at.state, at.whiteboard, at.path, copy.hash, copy.version, JSON.stringify(mergeSeen(mine.seen, copy.seen)), copy.base, newest, copy.seq]);
    if (mine.storage_path) after(() => files.remove(ctx.schoolId, mine.storage_path));
    return;
  }
  await db.query(
    `insert into lesson_save_backups (school_id, student_id, lesson_id, why, state, whiteboard, storage_path, content_hash, version, seen, based_on, newest_then, page, page_seq)
     values (app_school_id(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
    [ctx.personId, lesson, why, at.state, at.whiteboard, at.path, copy.hash, copy.version, JSON.stringify(copy.seen), copy.base, newest, copy.page, copy.seq]);
}

// a version the catalogue doesn't have: the work is still saved, and the company hears about it once per student and lesson
async function checkVersion({ ctx, db }, lesson, version) {
  const known = version !== UNKNOWN && (await db.query("select 1 from lesson_versions where lesson_id = $1 and version = $2", [lesson.toLowerCase(), version])).rows.length;
  if (known) return;
  await db.query(
    `insert into errors (school_id, student_id, place, version, message, detail) values (app_school_id(), $1, 'lesson', $2, 'Saved work from a lesson version that isn''t in the catalogue', $3)`,
    [ctx.personId, version, lesson]);
}

// POST { lesson, state, whiteboard, version, seen: { tabs, questions, slides }, base, page, seq }
//   state, whiteboard: text, kept exactly as sent. base: the save number it was loaded with (0 or none: nothing loaded).
//   page: a random id made each time the page opens. seq: 1, 2, 3 ... for each save that page sends.
// -> { saved: true, no, savedAt, need, doNow } or, when it didn't become the saved copy,
//    { saved: false, why: "older" | "late", kept: true, newest: { no, savedAt } }
//   need: what the student still has to do for the lesson to be complete (completion.js, countLesson)
//   doNow: when their class's Do Now for this lesson was made, or null. If it isn't the one the page is showing, the teacher
//     has switched it: ask for it again (doNow.js)
//   leaving: today's school hours, if leaving the lesson is recorded then, or null (leaving.js)
//   live: { shown, marking, now }, only for a student whose page can't reach the live database (liveBlocked.js): give the reply
//     to joinLive's fromSave. Their page sends marked: which marking it has already (its marked())
export async function save(t) {
  const { ctx, input } = t;
  if (ctx.kind !== "student") throw new Refused(403, "students-only");
  const lesson = lessonId(input.lesson);
  const copy = copyOf(input);
  await lockStudent(t, ctx.personId);
  const r = await saveCopy(t, lesson, copy), live = await shownToBlocked(t, lesson);
  return { ...r, leaving: await leavingHours(t), ...(r.saved ? { doNow: await madeAt(t.db, ctx.personId, lesson) } : {}), ...(live ? { live } : {}) };
}

// a problem here never stops a save, or undoes one
async function leavingHours(t) {
  await t.db.query("savepoint leaving");
  try { return await watching(t); } catch (e) {
    await t.db.query("rollback to savepoint leaving");
    console.error("leaving the lesson:", e);
    return null;
  }
}

// the work a page sends, as saving and handing in both take it
export function copyOf(input) {
  if (typeof input.state !== "string" || !input.state.trim()) throw new Refused(400, "no-work");
  const version = versionOf(input.version);
  const copy = {
    state: input.state, whiteboard: typeof input.whiteboard === "string" ? input.whiteboard : "",
    version, seen: { [version]: seenOf(input.seen) }, base: wholeNumber(input.base) ?? 0, page: pageOf(input.page), seq: wholeNumber(input.seq),
  };
  if (copy.base > 2147483647) copy.base = 0;
  copy.hash = hashOf(copy.state, copy.whiteboard);
  return copy;
}
export const pageOf = (v) => (typeof v === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(v) ? v : null);

// the row is made first (save 0: nothing saved yet) and locked, so two saves at once are taken one after the other
export async function lockSaved({ ctx, db }, lesson, student = ctx.personId) {
  await db.query(
    `insert into lesson_progress (school_id, student_id, lesson_id, save_no) values (app_school_id(), $1, $2, 0)
     on conflict (student_id, lesson_id) do nothing`, [student, lesson]);
  return (await db.query("select * from lesson_progress where student_id = $1 and lesson_id = $2 for update", [student, lesson])).rows[0];
}

export async function saveCopy(t, lesson, copy) {
  const { ctx, db, files, after } = t;
  const { version } = copy;
  const cur = await lockSaved(t, lesson);
  const samePage = !!copy.page && cur.page === copy.page && copy.seq !== null && cur.page_seq !== null;
  const newSeen = JSON.stringify(mergeSeen(cur.seen, copy.seen));

  // the same work again (a retry after a lost reply, or nothing changed)
  if (cur.save_no > 0 && cur.content_hash === copy.hash) {
    await db.query("update lesson_progress set seen = $2, page_seq = $3 where id = $1",
      [cur.id, newSeen, samePage ? Math.max(Number(cur.page_seq), copy.seq) : cur.page_seq]);
    return { saved: true, no: cur.save_no, savedAt: cur.saved_at, need: await whatsNeeded(t, ctx.personId, lesson, { ...cur, state: copy.state }) };
  }

  const newer = samePage ? copy.seq > Number(cur.page_seq) : copy.base === cur.save_no;
  if (!newer) {
    const why = samePage ? "late" : "older";
    await keep(t, lesson, why, copy, cur.save_no);
    return { saved: false, why, kept: true, newest: { no: cur.save_no, savedAt: cur.saved_at } };
  }

  await beforeChange(t, ctx.personId, lesson, cur); // if its due date has passed, the work as it stood is checked first
  if (!own(cur.seen, version)) await checkVersion(t, lesson, version);
  const at = await place(t, lesson, copy);
  const r = (await db.query(
    `update lesson_progress set state = $2, whiteboard = $3, storage_path = $4, content_hash = $5, version = $6, seen = $7, page = $8, page_seq = $9,
            save_no = save_no + 1, saved_at = $10, recovered_at = null, recovered_by_staff_id = null
      where id = $1 returning save_no, saved_at`,
    [cur.id, at.state, at.whiteboard, at.path, copy.hash, version, newSeen, copy.page, copy.seq, new Date(t.now())])).rows[0];
  if (cur.storage_path) after(() => files.remove(ctx.schoolId, cur.storage_path));
  const saved = { version, save_no: r.save_no, state: copy.state };
  const need = await whatsNeeded(t, ctx.personId, lesson, saved);
  await afterChange(t, ctx.personId, lesson, saved);
  return { saved: true, no: r.save_no, savedAt: r.saved_at, need };
}

// { lesson, cls: the class it's opened for, for a student in several } -> the student's saved work and which copy it is.
//   work: { no, savedAt, version, state, whiteboard } or null; copy: "latest", or "recovered" (staff brought it back)
//   otherCopies: when other copies were saved that aren't this one (staff can bring them back)
//   need: what the student still has to do for the lesson to be complete (completion.js, countLesson)
//   due: when it's due for them, { at, kind: "set" | "automatic" | "own" }, or null for no date; classes too, where more than one of
//     their classes has a date for it (due.js, showDues)
//   doNow: when their class's Do Now for this lesson was made, or null (as save)
//   marking: everything teachers have written on their notepads in this lesson, and their ✓ and ✗ (marking.js): give the reply to
//     joinLive's fromLoad
//   leaving: as save
// redo is a placeholder until step 9.
export async function load(t) {
  const { ctx, db } = t;
  if (ctx.kind !== "student") throw new Refused(403, "students-only");
  const lesson = lessonId(t.input.lesson);
  const due = await opened(t, ctx.personId, lesson, await theirClass(t, t.input.cls, lesson)); // the page asks for the work when it opens
  const doNow = await madeAt(db, ctx.personId, lesson), marking = await markingFor(db, ctx.personId, lesson), leaving = await leavingHours(t);
  for (let tries = 1; ; tries++) {
    const row = (await db.query("select * from lesson_progress where student_id = $1 and lesson_id = $2", [ctx.personId, lesson])).rows[0];
    if (!row) return { work: null, copy: null, otherCopies: [], redo: [], need: await whatsNeeded(t, ctx.personId, lesson, null), due, doNow, marking, leaving };
    let work;
    try {
      work = await contents(t, row);
    } catch (e) {
      if (tries < 3) continue; // a save landed in between and tidied the old file away: read again
      throw e;
    }
    const others = (await db.query(
      `select saved_at from lesson_save_backups where student_id = $1 and lesson_id = $2 and why in ('older', 'replaced')
          and recovered_at is null and content_hash is distinct from $3 order by saved_at desc`, [ctx.personId, lesson, row.content_hash])).rows;
    return {
      work: { no: row.save_no, savedAt: row.saved_at, version: row.version, state: work.state, whiteboard: work.whiteboard },
      copy: row.recovered_at ? "recovered" : "latest", recoveredAt: row.recovered_at,
      otherCopies: others.map((o) => ({ savedAt: o.saved_at })), redo: [],
      need: await whatsNeeded(t, ctx.personId, lesson, row.save_no ? { ...row, state: work.state } : null), due, doNow, marking, leaving,
    };
  }
}

// Staff who teach the student's class, and the school admin, with the "Bring back a student's backup copy" permission
// (copies, recover, and looking at a kept copy). { student, lesson } -> the saved copy and every kept one
export async function copies(t) {
  const { db, input } = t;
  const lesson = lessonId(input.lesson);
  const st = await studentTaughtBy(t, input.student);
  await mayFor(t, "bring-back");
  const cur = (await db.query("select save_no, saved_at, version, recovered_at from lesson_progress where student_id = $1 and lesson_id = $2", [st.id, lesson])).rows[0];
  const kept = (await db.query(
    `select id, why, saved_at, version, recovered_at from lesson_save_backups where student_id = $1 and lesson_id = $2 order by saved_at desc`, [st.id, lesson])).rows;
  return {
    student: st,
    saved: cur ? { no: cur.save_no, savedAt: cur.saved_at, version: cur.version, recoveredAt: cur.recovered_at } : null,
    kept: kept.map((k) => ({ id: k.id, why: k.why, savedAt: k.saved_at, version: k.version, recoveredAt: k.recovered_at })),
  };
}

const uuid = (v) => {
  if (typeof v !== "string" || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v)) throw new Refused(404, "no-copy");
  return v;
};

// Staff: { student, lesson } -> the saved copy's work, to hand in for the student or to compare (either permission);
// with id, that kept copy's work, to look at before bringing it back.
export async function copy(t) {
  const { db, input } = t;
  const lesson = lessonId(input.lesson);
  const st = await studentTaughtBy(t, input.student);
  await mayFor(t, ...(input.id ? ["bring-back"] : ["bring-back", "hand-in-for"]));
  const row = (input.id
    ? await db.query("select * from lesson_save_backups where student_id = $1 and lesson_id = $2 and id = $3", [st.id, lesson, uuid(input.id)])
    : await db.query("select * from lesson_progress where student_id = $1 and lesson_id = $2", [st.id, lesson])).rows[0];
  if (!row || row.save_no === 0) throw new Refused(404, "no-copy");
  return { ...(input.id ? {} : { no: row.save_no }), savedAt: row.saved_at, version: row.version, ...(await contents(t, row)) };
}

// Staff: { student, lesson, id } -> that kept copy becomes the saved one, unchanged. The copy it replaces is kept too.
// Any page the student still has open is now older, so it can't write over what was brought back.
export async function recover(t) {
  const { ctx, db, files, input } = t;
  const lesson = lessonId(input.lesson);
  const st = await studentTaughtBy(t, input.student);
  await mayFor(t, "bring-back");
  await lockStudent(t, st.id);
  // the saved row first, then the kept copy: the order saves lock them in
  const cur = (await db.query("select * from lesson_progress where student_id = $1 and lesson_id = $2 for update", [st.id, lesson])).rows[0];
  const b = (await db.query("select * from lesson_save_backups where student_id = $1 and lesson_id = $2 and id = $3 for update", [st.id, lesson, uuid(input.id)])).rows[0];
  if (!cur || !b) throw new Refused(404, "no-copy");
  if (cur.content_hash && cur.content_hash === b.content_hash) return { recovered: true, no: cur.save_no };
  await beforeChange(t, st.id, lesson, cur);
  await db.query(
    `insert into lesson_save_backups (school_id, student_id, lesson_id, why, state, whiteboard, storage_path, content_hash, version, seen, newest_then, page, page_seq, saved_at)
     values (app_school_id(), $1, $2, 'replaced', $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
    [st.id, lesson, cur.state, cur.whiteboard, cur.storage_path, cur.content_hash, cur.version, JSON.stringify(cur.seen), cur.save_no, cur.page, cur.page_seq, cur.saved_at]);
  // its own copy of the file: the next save tidies away the saved copy's file, and the kept copy must still have one
  const path = b.storage_path ? await files.copySave(ctx.schoolId, b.storage_path, st.id, lesson) : null;
  const r = (await db.query(
    `update lesson_progress set state = $2, whiteboard = $3, storage_path = $4, content_hash = $5, version = $6, seen = $7, page = null, page_seq = null,
            save_no = save_no + 1, saved_at = $8, recovered_at = now(), recovered_by_staff_id = $9
      where id = $1 returning save_no`,
    [cur.id, b.state, b.whiteboard, path, b.content_hash, b.version, JSON.stringify(mergeSeen(cur.seen, b.seen)), b.saved_at, ctx.personId])).rows[0];
  await db.query("update lesson_save_backups set recovered_at = now(), recovered_by_staff_id = $2 where id = $1", [b.id, ctx.personId]);
  await whatsNeeded(t, st.id, lesson, { ...b, save_no: r.save_no }, { row: true });
  await afterChange(t, st.id, lesson, { version: b.version, save_no: r.save_no, state: (await contents(t, b)).state });
  return { recovered: true, no: r.save_no };
}
