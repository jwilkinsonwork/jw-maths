// Saved boards (build step 5, part 4d). Decisions: platform/DECISIONS.md, "Decided for part 4", 6, and "How part 4d works".
//
//   A shared board is only in the live database, and goes at midnight, unless a teacher saves it. One who teaches the class can save it
//   while it's open, and until midnight once it has ended (save), or save all of theirs (always). It's saved for each class that was on it, a copy each: what the class saw, as strokes, with nobody's name.
//   Saved before it ended, it's on a list in the live database and is saved again when it does (finishSaved, once a minute). It's also saved again
//   once no teacher has it open, so if one shuts their laptop without closing the board, the class has all of it within a minute or two.
//   Who can see one: the class's students and teachers now, and nobody else. No leader or school admin, unless they teach the class. The
//   database's own rule holds that too (migration 0025, in_this_class), so what's read here needs no check of its own.
//   It goes when a teacher of the class deletes it, or after 31 August (clearOld).
import { Refused } from "./requests.js";
import { NotSignedIn } from "./db.js";
import { lessonId } from "./lessons.js";
import { dayOf } from "./london.js";
import { cleanWriting, layersOf } from "../public/board.js";
import { packInk, readInk } from "../public/ink.js";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i, SOON = 10_000;
const LONGEST = 200_000; // characters of one person's writing: the table holds it too. A page can't send that much, unless it has been changed
const date = (ms) => new Date(ms);
const staffOnly = ({ ctx }) => { if (ctx.kind !== "staff") throw new Refused(403, "staff-only"); };
const words = (v, most) => (typeof v === "string" && v.isWellFormed() ? v.replaceAll("\0", "").slice(0, most) : "") || null;

// the last day a board made on this day can be opened: 31 August
export const keepUntil = (day) => `${Number(day.slice(0, 4)) + (day.slice(5) > "08-31" ? 1 : 0)}-08-31`;

// What the class saw, from a board as the live database has it: [{ staff or student: id, ink }], bottom to top. It's the teacher's own screen: their
// writing, what students wrote when they were called to the board, and, working together, everyone who's still on it
export function whatTheySaw(value) {
  const pages = new Map();
  for (const kind of ["t", "c", "s"]) for (const [id, v] of Object.entries(value[kind] || {})) {
    let is = null;
    try { is = readInk(v)?.page; } catch { /* not writing at all */ }
    const page = is && cleanWriting(is, kind === "t");
    if (page && (page.s.length || page.objs || page.paper)) pages.set(`${kind}:${id}`, page);
  }
  const on = Object.entries(value.who || {}).filter(([, w]) => w.off !== true).map(([id]) => id).sort();
  return layersOf(pages.keys(), { teacher: true, mode: value.about.mode, who: on }).flatMap((name) => {
    const page = pages.get(name), ink = packInk(page), [kind, id] = name.split(":");
    if (ink.length > LONGEST) { console.error(`${name} has too much on a board to save.`); return []; }
    return [{ ...(kind === "t" ? { staff: id } : { student: id }), ink, some: page.s.length > 0 || !!page.objs }];
  });
}

// what's on a saved copy: all of it, in place of what was there
async function fill(db, id, layers) {
  await db.query("delete from saved_board_ink where saved_board_id = $1", [id]);
  for (const [place, l] of layers.entries()) {
    // a student who has been deleted since isn't put back
    await db.query(
      `insert into saved_board_ink (school_id, saved_board_id, place, staff_id, student_id, ink)
       select app_school_id(), $1, $2, (select s.id from staff s where s.id = $3), $4, $5 where $4::text is null or exists (select 1 from students where id = $4)`,
      [id, place, UUID.test(l.staff) ? l.staff : null, l.student ?? null, l.ink]);
  }
}

// ---------- saving ----------

const boardOf = (v) => { if (typeof v !== "string" || !/^[a-z0-9]{8,24}$/.test(v)) throw new Refused(400, "board"); return v; };

// { lesson, board: its id in the live lesson, auto } -> { saved: [class id] }. It's read here, from the live database, not sent by the page.
// auto: the page saves all of its teacher's boards. Then one whose copy has been deleted isn't saved again
export async function save(t) {
  staffOnly(t);
  const { ctx, db, live, input, after } = t, at = t.now(), x = { school: ctx.schoolId, day: dayOf(at), lesson: lessonId(input.lesson), board: boardOf(input.board) };
  const value = await live.board(x), on = Object.values(value?.cls || {}).filter((c) => UUID.test(c));
  // a class they don't teach: the same answer as for a board that isn't there
  let classes = value?.about ? (await db.query("select class_id as id from class_staff where staff_id = $1 and class_id = any($2)", [ctx.personId, on])).rows.map((r) => r.id) : [];
  if (!classes.length) throw new Refused(409, "gone");
  if (value.about.one) throw new Refused(409, "one-student"); // it's kept in that student's own work
  const layers = whatTheySaw(value), empty = !layers.some((l) => l.some), finished = !!value.about.ended;
  if (input.auto === true) { const list = await live.boardList(x); classes = classes.filter((c) => list[c] !== "no"); }
  if (empty && finished) { if (input.auto === true) return { saved: [] }; throw new Refused(409, "empty"); }
  if (!finished && classes.length) await live.saveBoardLater(x, classes, at); // first: without it, what's written from now on would never be saved
  for (const cls of classes) {
    const made = (await db.query(
      `insert into saved_boards (school_id, class_id, lesson_id, board, title, slide, mode, started_at, saved_by_staff_id, read_at, finished, empty, keep_until)
       values (app_school_id(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       on conflict (class_id, board) do update set mode = excluded.mode, read_at = excluded.read_at, finished = excluded.finished, empty = excluded.empty
         where not saved_boards.finished and saved_boards.read_at <= excluded.read_at returning id`,
      [cls, x.lesson, x.board, words(value.about.title, 60), words(value.about.bg, 40), value.about.mode, date(value.about.at), ctx.personId, date(at), finished, empty, keepUntil(x.day)])).rows[0];
    if (made) await fill(db, made.id, layers); // none: a newer copy is saved already
    after(() => live.savedChanged({ school: x.school, cls, lesson: x.lesson, at }));
  }
  return { saved: classes };
}

// Once a minute: the ones that have ended, those that no teacher has open any more, and any still open at midnight. Each on its own, so that one
// problem doesn't stop the rest. -> how many were saved
export async function finishSaved({ db, live, now = Date.now }) {
  const list = (await live.boardsToSave()).filter((x) => x.at <= now() - SOON), today = dayOf(now()), failed = [];
  let done = 0;
  const one = async (x) => {
    try {
      const finished = x.day !== today || (await live.boardEnded(x));
      if (!finished) {
        const there = await live.boardStaffed(x, now());
        if (there && x.classes.left) await live.boardLeft(x, false); // they're back
        if (there || x.classes.left) return;
      }
      const at = now(), value = await live.board(x);
      let classes = [];
      if (value?.about) {
        const layers = whatTheySaw(value), some = layers.some((l) => l.some);
        await db.forBoard(x.school, x.board, async (q) => {
          classes = (await q.query("update saved_boards set mode = $2, read_at = $3, finished = $4, empty = $5 where board = $1 and not finished returning id, class_id", [x.board, value.about.mode, date(at), finished, !some])).rows;
          if (some || !finished) for (const c of classes) await fill(q, c.id, layers);
          else await q.query("delete from saved_boards where id = any($1)", [classes.map((c) => c.id)]); // nobody wrote anything on it
        }).catch((e) => { if (!(e instanceof NotSignedIn)) throw e; }); // every copy has been deleted since
      }
      if (finished) await live.boardDone(x); else await live.boardLeft(x, true);
      for (const c of classes) await live.savedChanged({ school: x.school, cls: c.class_id, lesson: x.lesson, at }).catch((e) => console.error("telling pages about a saved board:", e));
      done += classes.length ? 1 : 0;
    } catch (e) {
      console.error("finishing a saved board:", e);
      failed.push(x.school);
    }
  };
  for (let i = 0; i < list.length; i += 10) await Promise.all(list.slice(i, i + 10).map(one));
  if (failed.length) throw new Error(`Some boards aren't finished saving yet, for: ${[...new Set(failed)].join(", ")}`);
  return done;
}

// { on } -> saves every board they start from now on, or stops. For themselves only
export async function always(t) {
  staffOnly(t);
  if (typeof t.input.on !== "boolean") throw new Refused(400, "on");
  await t.db.query("update staff set save_boards = $2 where id = $1", [t.ctx.personId, t.input.on]);
  return { always: t.input.on };
}

// Every night: the ones from the last school year. -> how many
export const clearOld = ({ db }) => db.clearOldBoards();

// ---------- opening and deleting ----------

const forTheClass = ({ ctx }) => { if (ctx.kind !== "staff" && ctx.kind !== "student") throw new Refused(403, "not-allowed"); };

const forStudents = ({ cls, clsName, empty, ...b }) => b;
// { lesson } -> { boards: [{ id, board, title, slide, mode, at }] }: this lesson's, for the classes they teach or are in now, the oldest first.
// board: its id in the live lesson. Staff also get cls, clsName, empty (it's still open and nothing's on it yet) and always
export async function saved(t) {
  forTheClass(t);
  return savedIn(t, lessonId(t.input.lesson));
}
// the same, with a live lesson's pass (liveLessons.js)
export async function savedIn(t, lesson) {
  const { ctx, db } = t, staff = ctx.kind === "staff", seen = new Set();
  const rows = (await db.query(
    `select b.id, b.board, b.class_id as cls, c.name as "clsName", b.title, b.slide, b.mode, b.started_at as at, b.empty from saved_boards b join classes c on c.id = b.class_id
      where b.lesson_id = $1 and b.keep_until >= $2 and ($3 or not b.empty) order by b.started_at, c.name, b.id`, [lesson, dayOf(t.now()), staff])).rows;
  const one = rows.filter((b) => staff || (!seen.has(b.board) && seen.add(b.board))); // a student in both of a board's classes sees it once
  return { boards: one.map((b) => (staff ? b : forStudents(b))),
    ...(staff ? { always: (await db.query("select save_boards from staff where id = $1", [ctx.personId])).rows[0].save_boards } : {}) };
}

// { id } -> { board: as in the list, layers: [each person's writing, as ink.js packs it, bottom to top] }. It says nothing about whose each is
export async function open(t) {
  forTheClass(t);
  const { db, input } = t, b = !UUID.test(input.id) ? null : (await db.query(
    `select b.id, b.class_id as cls, c.name as "clsName", b.lesson_id as lesson, b.title, b.slide, b.mode, b.started_at as at from saved_boards b join classes c on c.id = b.class_id where b.id = $1 and b.keep_until >= $2`, [input.id, dayOf(t.now())])).rows[0];
  if (!b) throw new Refused(404, "gone");
  return { board: t.ctx.kind === "staff" ? b : forStudents(b), layers: (await db.query("select ink from saved_board_ink where saved_board_id = $1 order by place", [b.id])).rows.map((r) => r.ink) };
}

// { id } -> deletes one class's copy
export async function remove(t) {
  staffOnly(t);
  const { ctx, db, live, input, after } = t, at = t.now();
  const b = !UUID.test(input.id) ? null : (await db.query("delete from saved_boards where id = $1 returning class_id, lesson_id, board, started_at", [input.id])).rows[0];
  if (!b) throw new Refused(404, "gone");
  after(() => live.savedChanged({ school: ctx.schoolId, cls: b.class_id, lesson: b.lesson_id, at, gone: dayOf(b.started_at.getTime()) === dayOf(at) ? b.board : null }));
  return {};
}
