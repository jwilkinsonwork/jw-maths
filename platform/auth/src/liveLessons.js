// Who's in a live lesson (build step 5, parts 1 and 3a). Decisions: platform/DECISIONS.md, "How part 1 works" and "How part 3 works".
//   open          a page opens a lesson: "Opened lesson" is recorded for a student, and they get a pass to the live
//                 database for the class they're doing it in. Staff get one for the classes they teach or have picked.
//   close         a student's page closes: "Closed lesson", with the minutes
//   cantConnect   a page that can't reach the live database says so, once
//   saved         a student's last saved work, for the Live class when their live copy can't be shown
//   classes       the classes a member of staff can pick from
//   connection    checking that a school's network lets lessons through
import { Refused } from "./requests.js";
import { lessonId, contents } from "./lessons.js";
import { opened } from "./checks.js";
import { lessonClasses, theirClass } from "./classes.js";
import { HAS_LEFT } from "./access.js";
import { savedIn } from "./boards.js";
import { settingsFor } from "./settings.js";
import { holidaysOf } from "./due.js";
import { dayOf, endOfSchoolDay, lastMidnight, nextMidnight } from "./london.js";
import { NEAR, FAR } from "../public/ink.js";

const MINUTE = 60_000;
const AWAY = 20 * MINUTE; // Code.gs: away this long and coming back is a new visit; and one "Opened lesson" in this time
const FORGOTTEN = 180 * MINUTE; // Code.gs: a page that hasn't been heard from for this long closes without a record
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const pageOf = (v) => {
  if (typeof v !== "string" || !/^[A-Za-z0-9-]{8,64}$/.test(v)) throw new Refused(400, "page");
  return v;
};
const date = (ms) => new Date(ms);

// ---------- a student's visits, as Code.gs's check-ins kept them ----------

const record = ({ ctx, db }, what, v, lesson, at, minutes = null) => db.query(
  `insert into sign_ins (school_id, student_id, class_id, what, lesson_id, minutes, at) values (app_school_id(), $1, $2, $3, $4, $5, $6)`,
  [ctx.personId, v.class_id, what, lesson, minutes, date(at)]);

async function enter(t, classId, lesson, at) {
  const { ctx, db, live } = t, who = [ctx.personId, lesson, classId];
  const made = (await db.query(
    `insert into lesson_visits (school_id, student_id, lesson_id, class_id, started_at, seen_at) values (app_school_id(), $1, $2, $3, $4, $4)
     on conflict (student_id, lesson_id, class_id) do nothing returning id`, [...who, date(at)])).rows[0];
  if (!made) {
    const v = (await db.query("select * from lesson_visits where student_id = $1 and lesson_id = $2 and class_id is not distinct from $3 for update", who)).rows[0];
    let seen = v.seen_at.getTime();
    if (!v.left_at && at - seen > AWAY && classId) {
      // the last we heard was when it opened: the live database knows if a page of theirs was connected since
      const here = await live.lastHere({ school: ctx.schoolId, cls: classId, lesson, student: ctx.personId, at }).catch((e) => console.error("last here:", e));
      seen = Math.max(seen, here?.at || 0);
    }
    const fresh = !!v.left_at || at - seen > AWAY;
    await db.query("update lesson_visits set started_at = case when $2 then $3 else started_at end, seen_at = $3, left_at = null, cant_connect_at = null where id = $1", [v.id, fresh, date(at)]);
    if (!fresh) return;
  }
  const lately = (await db.query(
    "select 1 from sign_ins where student_id = $1 and lesson_id = $2 and class_id is not distinct from $3 and what = 'Opened lesson' and at > $4 limit 1", [...who, date(at - AWAY)])).rows[0];
  if (!lately) await record(t, "Opened lesson", { class_id: classId }, lesson, at);
}

// ---------- passes ----------

// Gives this account a pass, and puts it on the list of passes. Never stops the request: without the live database the
// lesson still opens, saves and hands in. -> true if they have it
async function give(t, { until, lesson, classes, pass, watching = false }) {
  const { ctx, db, live, undo } = t, day = dayOf(t.now()), student = ctx.kind === "student";
  const made = (await db.query(
    `insert into live_passes (school_id, person, student_id, uid, day, watching, until_at) values (app_school_id(), $1, $2, $3, $4, $5, $6)
     on conflict (person) do nothing returning id`, [ctx.personId, student ? ctx.personId : null, ctx.uid, day, watching, date(until)])).rows[0];
  // someone with two pages open keeps the classes of both, unless the pass they had no longer stands
  const was = made ? null : (await db.query("select id, uid, to_char(day, 'YYYY-MM-DD') as day, watching, remove_since from live_passes where person = $1 for update", [ctx.personId])).rows[0];
  const fresh = !was || !!was.remove_since || was.uid !== ctx.uid || was.day !== day;
  if (was) {
    await db.query("update live_passes set uid = $2, day = $3, watching = $4, until_at = $5, remove_since = null where id = $1",
      [was.id, ctx.uid, day, watching || (!fresh && was.watching), date(until)]);
  }
  undo(() => live.removePasses([{ school_id: ctx.schoolId, day, person: ctx.personId, uid: ctx.uid }])); // if this request isn't saved after all
  try {
    await live.givePass({ school: ctx.schoolId, day, uid: ctx.uid, person: ctx.personId, pass, classes, lesson, fresh, was });
    return true;
  } catch (e) {
    console.error("giving a live pass:", e);
    await db.query("update live_passes set remove_since = now() where person = $1", [ctx.personId]); // it may still arrive: take it away again
    return false;
  }
}

// how often this school's pages send writing, in milliseconds: near, what somebody is watching; far, everything else. Only the company
// console can change them
async function speedsOf(db) {
  const { live_near: near, live_every_ms: far } = (await db.query("select live_near, live_every_ms from schools where id = app_school_id()")).rows[0];
  return { near: near ? Math.round(1000 / near) : NEAR, far: far ?? FAR };
}

// ---------- opening ----------

// { lesson, page, classes (staff: the ones picked; none = their own), cls (student: the class it's for) } ->
//   student: { live: { database, path, until, me, speeds } }, or { live: null, why: "no-class" | "unavailable" }, or, for one in more than
//     one class in the lesson's subject who hasn't said which, { live: null, why: "which-class", classes: [{ id, name }] }: ask, then
//     open again with cls
//   staff: { live: { database, until, ends, me, speeds }, or null with why; classes: [{ id, name, subject, may: "run" | "view", shown, path, students: [{ id, name }] }];
//     viewers: [{ id, name }], for "Ms Reed is viewing" }
//   both, once they're in: savedBoards: { boards, always }: this lesson's saved boards (boards.js, saved)
//     shown: they don't teach this class, so the teacher is shown that they're viewing
//     speeds: how often to send writing, in milliseconds: { near: while somebody is watching it, far: otherwise }
//     ends: when school ends today, or null if it has ended or there's none. An answer that's shown stays until then (or until)
// page: a random id the page makes each time it opens.
export async function open(t) {
  const { ctx, db, live, input } = t, at = t.now(), lesson = lessonId(input.lesson);
  if (ctx.kind === "staff") return openStaff(t, lesson, at);
  if (ctx.kind !== "student") throw new Refused(403, "students-only");
  pageOf(input.page);
  const said = await theirClass(t, input.cls, lesson), classes = await lessonClasses(db, ctx.personId, lesson), cls = said ?? classes[0].class_id;
  if (!said && classes.length > 1) return { live: null, why: "which-class", classes: classes.map((c) => ({ id: c.class_id, name: c.class_name })) };
  if (said) await opened(t, ctx.personId, lesson, said); // from now on, that's the class the lesson belongs to
  await enter(t, cls, lesson, at);
  if (!cls) return { live: null, why: "no-class" };
  const left = (await db.query("select left_at from students where id = $1", [ctx.personId])).rows[0].left_at;
  const until = Math.min(nextMidnight(at), left ? left.getTime() : Infinity);
  const ok = await give(t, { until, lesson, classes: [cls], pass: { until, in: [cls] } }), savedBoards = await savedIn(t, lesson);
  return ok ? { live: { database: live.url, path: live.lessonAt(ctx.schoolId, dayOf(at), cls, lesson), until, me: ctx.personId, speeds: await speedsOf(db) }, savedBoards } : { live: null, why: "unavailable", savedBoards };
}

// The classes to open: [{ id, name, subject, may }]. A teacher's own; any for the school admin; a leader's own, and any to look at
// while Leader learning walk is on. With none picked: the ones they teach that have students now.
export async function picked({ ctx, db }, wanted) {
  if (ctx.kind !== "staff") throw new Refused(403, "staff-only");
  const some = wanted !== undefined && wanted !== null;
  if (some && (!Array.isArray(wanted) || !wanted.length || wanted.length > 50 || !wanted.every((c) => typeof c === "string" && UUID.test(c)))) throw new Refused(400, "classes");
  const ids = some ? [...new Set(wanted.map((c) => c.toLowerCase()))] : null;
  const rows = (await db.query(
    `select c.id, c.name, c.subject, cs.id is not null as own from classes c
       left join class_staff cs on cs.class_id = c.id and cs.staff_id = $1
      where case when $2::uuid[] is null then cs.id is not null and exists (select 1 from enrolments e where e.class_id = c.id and e.until_at is null)
                 else c.id = any($2) end order by c.name, c.id`, [ctx.personId, ids])).rows;
  const walk = ctx.role === "leader" && (await settingsFor(db, []))(null).leaderWalk;
  if (some && (rows.length !== ids.length || !rows.every((c) => c.own || ctx.role === "admin" || walk))) throw new Refused(403, "not-your-class");
  return rows.map((c) => ({ id: c.id, name: c.name, subject: c.subject, may: c.own || ctx.role === "admin" ? "run" : "view", shown: !c.own }));
}

async function openStaff(t, lesson, at) {
  const { ctx, db, live } = t, day = dayOf(at), until = nextMidnight(at);
  const classes = await picked(t, t.input.classes), ids = classes.map((c) => c.id);
  const students = (await db.query(`select st.id, st.name, m.class_id from students st join class_students m on m.student_id = st.id where m.class_id = any($1) and not ${HAS_LEFT} order by st.name, st.id`, [ids])).rows;
  const viewers = (await db.query("select id, name from staff where role in ('leader', 'admin') and active order by name, id")).rows;
  const those = (test) => classes.filter(test).map((c) => c.id), walking = classes.some((c) => c.may === "view");
  const ends = endOfSchoolDay(at, (await settingsFor(db, []))(null).hours, await holidaysOf(db));
  const ok = !!ids.length && await give(t, { until, lesson, classes: ids, watching: walking,
    pass: { until, ends, staff: ctx.personId, run: those((c) => c.may === "run"), watch: those((c) => c.shown) } });
  return {
    live: ok ? { database: live.url, until, ends, me: ctx.personId, speeds: await speedsOf(db) } : null,
    savedBoards: await savedIn(t, lesson),
    ...(ok ? {} : { why: ids.length ? "unavailable" : "no-class" }),
    classes: classes.map((c) => ({
      ...c, path: live.lessonAt(ctx.schoolId, day, c.id, lesson), students: students.filter((s) => s.class_id === c.id).map((s) => ({ id: s.id, name: s.name })),
    })),
    viewers,
  };
}

// ---------- closing ----------

// { lesson, page } -> { closed, minutes }. As Code.gs: once per visit, with the minutes since it began. If they still have
// the lesson open on another page, that's a new visit from now.
export async function close(t) {
  const { ctx, db, live, input, after } = t, at = t.now(), lesson = lessonId(input.lesson), page = pageOf(input.page);
  if (ctx.kind !== "student") throw new Refused(403, "students-only");
  const v = (await db.query(
    "select * from lesson_visits where student_id = $1 and lesson_id = $2 and left_at is null order by seen_at desc, id limit 1 for update", [ctx.personId, lesson])).rows[0];
  if (!v) return { closed: false };
  const here = !v.class_id ? null : await live.lastHere({ school: ctx.schoolId, cls: v.class_id, lesson, student: ctx.personId, page, at }).catch((e) => console.error("last here:", e));
  await db.query("update lesson_visits set left_at = $2, seen_at = $2 where id = $1", [v.id, date(at)]);
  const cant = v.cant_connect_at?.getTime();
  if (cant && v.class_id && dayOf(cant) === dayOf(at)) after(() => live.blocked({ school: ctx.schoolId, cls: v.class_id, lesson, student: ctx.personId, at: cant, gone: at }));
  if (here?.at && at - Math.max(here.at, v.seen_at.getTime()) > FORGOTTEN) return { closed: false };
  const minutes = Math.max(0, Math.round((at - v.started_at.getTime()) / MINUTE));
  await record(t, "Closed lesson", v, lesson, at, minutes);
  if (here?.others) await enter(t, v.class_id, lesson, at);
  return { closed: true, minutes };
}

// ---------- when a page can't reach the live database ----------

// A page sends this once, and doesn't ask again.
//   student { lesson } -> their class's teachers see "Live blocked" on their card
//   staff { classes } -> { students: [{ id, cls, lesson, at }] }: today's students who can't connect, for a teacher whose
//     own page can't either
export async function cantConnect(t) {
  const { ctx, db, live, input, after } = t, at = t.now();
  if (ctx.kind === "staff") {
    const classes = await picked(t, input.classes), today = lastMidnight(at);
    const rows = (await db.query(
      `select v.student_id as id, v.class_id as cls, v.lesson_id as lesson, v.cant_connect_at as at from lesson_visits v
        where v.class_id = any($1) and v.left_at is null and v.cant_connect_at >= $2 order by v.cant_connect_at, v.student_id`, [classes.map((c) => c.id), date(today)])).rows;
    return { students: rows };
  }
  if (ctx.kind !== "student") throw new Refused(403, "students-only");
  const lesson = lessonId(input.lesson);
  const v = (await db.query(
    "select id, class_id, cant_connect_at from lesson_visits where student_id = $1 and lesson_id = $2 and left_at is null order by seen_at desc, id limit 1 for update", [ctx.personId, lesson])).rows[0];
  if (!v) throw new Refused(409, "not-open");
  if (v.cant_connect_at) return { noted: true }; // already said, since the page opened
  await db.query("update lesson_visits set cant_connect_at = $2 where id = $1", [v.id, date(at)]);
  if (v.class_id) after(() => live.blocked({ school: ctx.schoolId, cls: v.class_id, lesson, student: ctx.personId, at }));
  return { noted: true };
}

// ---------- a student's saved work, in the Live class ----------

// For a student whose page can't connect, and for a notepad or answers too long to send live. { cls, lesson, student, notepad }
//   notepad: one place -> { savedAt, notepad }, as the live copy has it, or null
//   none: everything -> { savedAt, work }, as the page saved it
//   savedAt null: nothing saved yet
// Anyone who may see the class's Live class. A leader, or the school admin in a class they don't teach, must be shown as
// viewing it, as for everything live.
export async function saved(t) {
  const { db, input } = t, { student, lesson } = await lookingAt(t), place = input.notepad;
  if (place !== undefined && (typeof place !== "string" || !place || place.length > 60)) throw new Refused(400, "notepad");
  let row, work;
  for (let tries = 1; !work; tries++) {
    row = (await db.query("select * from lesson_progress where student_id = $1 and lesson_id = $2 and save_no > 0", [student, lesson])).rows[0];
    if (!row) return { savedAt: null };
    try { work = parse((await contents(t, row)).state); } catch (e) { if (tries === 3) throw e; } // as load: a save landed in between
  }
  if (place === undefined) return { savedAt: row.saved_at, work };
  const pad = Object.hasOwn(work.np || {}, place) ? work.np[place] : null;
  return { savedAt: row.saved_at, notepad: pad && { ...pad, set: work.npSet || null } };
}
// Whoever may see this class's Live class now, looking at one student in it: { cls, lesson, student }. -> the ids
export async function lookingAt(t) {
  const { ctx, db, live, input } = t, lesson = lessonId(input.lesson);
  const [c] = await picked(t, [input.cls]);
  if (c.shown && !(await live.isViewing({ school: ctx.schoolId, cls: c.id, lesson, staff: ctx.personId, at: t.now() }).catch((e) => console.error("who's viewing:", e)))) throw new Refused(403, "not-viewing");
  const st = typeof input.student !== "string" ? null : (await db.query(`select st.id from students st join class_students m on m.student_id = st.id where st.id = $1 and m.class_id = $2 and not ${HAS_LEFT}`, [input.student, c.id])).rows[0];
  if (!st) throw new Refused(403, "not-your-student");
  return { cls: c.id, lesson, student: st.id };
}
// what a page saved, without the student's sign-in code: work saved on today's platform can hold it
function parse(state) {
  let work;
  try { work = JSON.parse(state); } catch { return {}; }
  if (!work || typeof work !== "object" || Array.isArray(work)) return {};
  const { code, ...rest } = work;
  return rest;
}

// ---------- staff: what to pick from ----------

// -> { classes: [{ id, name, subject, own, may }] }: a teacher's own; every class for the school admin, and for leaders while
// Leader learning walk is on
export async function classes({ ctx, db }) {
  if (ctx.kind !== "staff") throw new Refused(403, "staff-only");
  const all = ctx.role === "admin" || (ctx.role === "leader" && (await settingsFor(db, []))(null).leaderWalk);
  const rows = (await db.query(
    `select c.id, c.name, c.subject, cs.id is not null as own from classes c left join class_staff cs on cs.class_id = c.id and cs.staff_id = $1
      where (cs.id is not null or $2) and exists (select 1 from enrolments e where e.class_id = c.id and e.until_at is null) order by c.name, c.id`, [ctx.personId, all])).rows;
  return { classes: rows.map((c) => ({ ...c, may: c.own || ctx.role === "admin" ? "run" : "view" })) };
}

// ---------- checking a school's connection ----------

// The school admin, from a computer in the school. {} -> { database, last }: the address to try, and the last check.
// { worked: true or false } records one.
export async function connection({ ctx, db, live, input, now }) {
  if (ctx.kind !== "staff" || ctx.role !== "admin") throw new Refused(403, "not-allowed");
  if (input.worked !== undefined) {
    if (typeof input.worked !== "boolean") throw new Refused(400, "result");
    await db.query("insert into connection_checks (school_id, by_staff_id, worked, at) values (app_school_id(), $1, $2, $3)", [ctx.personId, input.worked, date(now())]);
  }
  const last = (await db.query("select c.worked, c.at, s.name as by from connection_checks c left join staff s on s.id = c.by_staff_id order by c.at desc, c.id limit 1")).rows[0];
  return { database: live.url, last: last ?? null };
}
