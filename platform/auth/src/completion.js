// When a lesson counts as complete (build step 4, part 3). Decisions: platform/DECISIONS.md, 21 Dec 2026, "How part 3 works".
//
// The rules are in one place (NEEDED) and belong to types of lesson section. The catalogue (lesson_versions) says which
// questions are in which section, so no lesson has rules of its own. The numbers are settings (settings.js).
//
// At each save the work is counted section by section (lesson_completion.counts) and judged. Once a lesson is complete it
// stays complete: later changes to the student's level or to a setting only reach lessons that weren't.
import { settingsFor, COMPLETION } from "./settings.js";
import { classToRead, studentToRead, HAS_LEFT } from "./access.js";
import { Refused } from "./requests.js";
import { contents, lessonId } from "./lessons.js";

const ALL = 100;
const NO = null; // not needed
// the percent of a section's questions needed at levels 1 Emerging, 2 Expected and 3 Exceeding (0 Not set: nothing).
// A percent is rounded up to whole questions, and a section's L.O.s are counted together.
const NEEDED = {
  donow: (s) => s.doneDoNow,
  keywords: () => [ALL, ALL, ALL],
  concept: () => [ALL, ALL, ALL],
  green: (s) => [s.doneGreen, ALL, NO],                             // activity, and practice on its own
  yellow: (s) => [NO, s.doneYellow, ALL],
  red: (s) => [NO, s.doneExpectedRed ? s.doneRed : NO, s.doneRed],
  exitA: () => [ALL, ALL, ALL],
};
// the percent of one kind of section a level needs, or null for none: section is a colour, or a type without one
export const percentNeeded = (section, level, settings) => (level ? NEEDED[section](settings)[level - 1] : NO);
const ORDER = ["donow", "keywords", "concept", "activity", "practice", "exitA"];

// ---------- reading a student's saved work ----------

const BLANK = "(left blank)"; // how the lesson page writes an empty answer
export const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
export const at = (state, k) => (Object.prototype.hasOwnProperty.call(state, k) ? obj(state[k]) : {});
export const list = (v) => (Array.isArray(v) ? v : []);
const real = (a) => { const s = String(a ?? "").trim(); return s !== "" && s !== BLANK; };
// they pressed Check with a real answer at least once, right or wrong. A blank answer doesn't count.
// everyPart: only a check with every part filled in counts
const realCheck = (x, everyPart) => !Array.isArray(x?.v) || (x.v.some(real) && (!everyPart || x.v.every(real)));
function answered(st, everyPart = false) {
  if (!(st.tries > 0)) return false;
  const log = list(st.log);
  return !log.length || log.some((x) => realCheck(x, everyPart));
}
// how it went: 0 not answered, 1 right first time, 2 right after more tries, 3 not right yet. Blank checks don't count as tries.
export function went(st, everyPart = false) {
  if (!answered(st, everyPart)) return 0;
  const tries = list(st.log).filter((x) => realCheck(x, everyPart));
  if (!tries.length) return st.ok ? (st.tries === 1 ? 1 : 2) : 3;
  return tries[0].ok ? 1 : st.ok || tries.some((x) => x.ok) ? 2 : 3;
}
// one question: { done, right: true | false | null (not marked yet) }
export const READ = {
  // every part has to be filled in (J, 23 Dec 2026). The page itself insists on that in activities and exit tickets, but not here.
  donow: (state, k) => auto(at(state, k), true),
  keywords: (state, k) => allRight(at(state, k)),
  concept: (state, k) => allRight(at(state, k)),
  // "try a similar question" keeps the first go in hist and starts k~1, k~2 ...: right on any go counts
  activity: (state, k) => {
    const base = at(state, k);
    const now = base.ver ? at(state, `${k}~${base.ver}`) : base;
    const goes = [...list(base.hist).filter((h) => h?.tried).map((h) => !!h.ok), ...(answered(now) ? [!!now.ok] : [])];
    return { done: goes.length > 0, right: goes.length ? goes.some(Boolean) : null };
  },
  // written practice is done once they've marked their own work, on the question or its twin; right if either is, or the similar questions after it are
  practice: (state, k) => {
    const st = at(state, k), twin = at(state, `${k}~t`);
    const done = !!st.markedAt || !!twin.markedAt || answered(st);
    return { done, right: done ? !!(st.ok || twin.ok || obj(st.ch).done) : null };
  },
  exitA: (state, k) => {
    const st = at(state, k);
    return st.sub ? { done: true, right: st.tries > 0 ? !!st.ok : null } : auto(st); // written: the teacher marks it later
  },
};
const auto = (st, everyPart) => { const done = answered(st, everyPart); return { done, right: done ? !!st.ok : null }; };
const allRight = (st) => (st.ok ? { done: true, right: true } : { done: false, right: answered(st) ? false : null });

const QUESTION = /^(dn|cc|mc|hinge|peer|prob|wd|a|ex[AB])\d|^(kwmatch|tp-|ext)/;

// state: the saved text. parts: the lesson version's sections. marks: { question: 1 pass | 0 fail }, the teacher's own,
// which settle a question whatever the page says. -> { started, counts: [{ type, colour, lo, of, done, right, wrong }] }
export function countWork(state, parts, marks = {}) {
  const s = obj(state);
  let started = Object.keys(marks).length > 0 || Object.keys(s).some((k) => { const st = at(s, k); return QUESTION.test(k) && (answered(st) || !!st.markedAt || !!st.sub || (st.tries === undefined && list(st.log).length > 0)); });
  const counts = parts.map(({ type, colour, lo, questions }) => {
    const c = { type, ...(colour && { colour }), ...(lo && { lo }), of: questions.length, done: 0, right: 0, wrong: 0 };
    for (const k of questions) {
      const q = Object.hasOwn(marks, k) ? { done: true, right: marks[k] === 1 } : READ[type](s, k);
      if (q.done) { c.done++; started = true; }
      if (q.right === true) c.right++;
      if (q.right === false) c.wrong++;
    }
    return c;
  });
  return { started, counts };
}

// ---------- judging it ----------

// counts at a level, with the settings that apply -> { met, parts: [{ type, colour, need, done, of }], passMark: null or { need, now } }
export function judge(counts, level, settings) {
  const parts = [];
  let right = 0, marked = 0;
  for (const c of counts) {
    const percent = percentNeeded(c.colour || c.type, level, settings);
    if (percent === NO) continue;
    let p = parts.find((x) => x.type === c.type && x.colour === c.colour);
    if (!p) parts.push(p = { type: c.type, ...(c.colour && { colour: c.colour }), percent, done: 0, of: 0 });
    p.of += c.of;
    p.done += c.done;
    right += c.right;
    marked += c.right + c.wrong;
  }
  for (const p of parts) {
    p.need = Math.ceil((p.of * p.percent) / 100);
    delete p.percent;
  }
  parts.sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type));
  const pass = settings.donePassMark;
  return {
    met: level > 0 && parts.every((p) => p.done >= p.need) && (!pass || !marked || right * 100 >= pass * marked),
    parts, passMark: pass ? { need: pass, now: marked ? Math.floor((right * 100) / marked) : null } : null,
  };
}

// complete stays complete; then excused; then, for a student with no level set, nothing is expected.
// "unknown": the lesson version isn't in the catalogue yet, so it can't be judged.
function statusOf({ completed, excused, level, started, counts, saved = true }) {
  if (completed) return "complete";
  if (excused) return "excused";
  if (!level) return "not-set";
  if (saved && !counts) return "unknown";
  return started ? "incomplete" : "not-started";
}

// ---------- students, their levels and settings ----------

export const PERSON = "st.id, st.name, st.level, st.gap_level, cl.class_id";
export const FROM_STUDENTS = `from students st
  left join lateral (select e.class_id from enrolments e where e.student_id = st.id and e.until_at is null order by e.from_at desc, e.id limit 1) cl on true`;
// their own level, or their class's
export async function withSettings(db, students) {
  const of = await settingsFor(db, students.map((s) => s.class_id));
  return new Map(students.map((s) => { const settings = of(s.class_id); return [s.id, { ...s, level: s.level ?? settings.level, settings }]; }));
}
const usedBy = (level, settings) => JSON.stringify({ ...Object.fromEntries(COMPLETION.map((k) => [k, settings[k]])), level });

// ---------- one lesson, as it's saved, loaded or brought back ----------

// Counts and judges the student's saved copy, records it, and gives what the student still has to do:
//   { status, level, parts: [{ type, colour, need, done, of }], passMark, completedAt }, or null for a student with no level set.
//   parts: only what their level needs, both L.O.s together; empty once complete.
// saved: { version, save_no, state } or null if nothing's been saved: judged on the lesson's current version, and nothing's recorded.
export async function countLesson({ db }, studentId, lesson, saved) {
  const s = (await db.query(
    `select ${PERSON},
            (select v.content -> 'parts' from lesson_versions v
              where v.lesson_id = $2 and v.version = coalesce($3, (select l.version from lessons l where l.id = $2))) as parts,
            (select jsonb_object_agg(m.question, m.verdict) from marks m where m.student_id = st.id and m.lesson_id = $4) as marks,
            exists (select 1 from excused x where x.student_id = st.id and x.lesson_id = $4) as excused
       ${FROM_STUDENTS} where st.id = $1`, [studentId, lesson.toLowerCase(), saved ? saved.version ?? "" : null, lesson])).rows[0];
  const { level, settings } = (await withSettings(db, [s])).get(studentId);
  const work = s.parts ? countWork(saved ? parse(saved.state) : {}, s.parts, s.marks || {}) : { started: true, counts: null };
  const j = work.counts ? judge(work.counts, level, settings) : { met: false, parts: [], passMark: null };
  const met = j.met && work.started;
  let completed = null;
  if (saved) {
    const row = (await db.query(
      `insert into lesson_completion (school_id, student_id, lesson_id, version, save_no, started, counts, completed_at, completed_level, completed_rules)
       values (app_school_id(), $1, $2, $3, $4, $5, $6, case when $7 then now() end, case when $7 then $8::smallint end, case when $7 then $9::jsonb end)
       on conflict (student_id, lesson_id) do update set version = excluded.version, save_no = excluded.save_no, started = excluded.started, counts = excluded.counts,
         completed_at = excluded.completed_at, completed_level = excluded.completed_level, completed_rules = excluded.completed_rules
         where lesson_completion.save_no <= excluded.save_no
       returning completed_at`, // a lesson that was complete already stays as it was: the database sees to that
      [studentId, lesson, saved.version ?? "", saved.save_no, work.started, work.counts && JSON.stringify(work.counts), met, level, usedBy(level, settings)])).rows[0]
      // a newer save has been counted since this copy was read: that one stands
      ?? (await db.query("select completed_at from lesson_completion where student_id = $1 and lesson_id = $2", [studentId, lesson])).rows[0];
    completed = row.completed_at;
  }
  if (!level) return null;
  return {
    status: statusOf({ completed, excused: s.excused, level, ...work }), level,
    parts: completed ? [] : j.parts, passMark: completed ? null : j.passMark, completedAt: completed,
  };
}
export function parse(text) {
  try { return JSON.parse(text); } catch { return {}; }
}

// the same, for a save, a load or a recovery: a problem here never stops the work itself. It's reported to the company,
// at most once a day for each student and lesson, and the lesson is counted again the next time its status is read.
// saved: as countLesson takes it, or a lesson_progress row with its work still to be read (row: true): one file that can't
// be opened mustn't stop everything else.
export async function whatsNeeded(t, studentId, lesson, saved, { row = false } = {}) {
  const { db } = t;
  await db.query("savepoint counting");
  try {
    const need = await countLesson(t, studentId, lesson, row ? { ...saved, state: (await contents(t, saved)).state } : saved);
    await db.query("release savepoint counting");
    return need;
  } catch (e) {
    await db.query("rollback to savepoint counting");
    console.error("counting a lesson:", e);
    await db.query(
      `insert into errors (school_id, student_id, place, version, message, detail) select app_school_id(), $1, 'lesson', $2, $3, $4
        where not exists (select 1 from errors where student_id = $1 and message = $3 and detail = $4 and at > now() - interval '1 day')`,
      [studentId, saved?.version ?? null, "Saved work couldn't be checked for completion", lesson]);
    return null;
  }
}

// ---------- many lessons at once ----------

// Judges every unfinished lesson of these students by the level and settings that apply now, and records the ones that
// are now complete. Run it after a level or a setting changes (it applies from then on), and before showing statuses.
// who: { students: [ids] }, { cls } (the class now) or {} (the whole school). lessons: just these.
export async function settle(t, { students = null, cls = null } = {}, lessons = null) {
  const { db } = t;
  const people = await withSettings(db, (await db.query(
    `select ${PERSON} ${FROM_STUDENTS} where ($1::text[] is null or st.id = any($1)) and ($2::uuid is null or cl.class_id = $2) and not ${HAS_LEFT}`, [students, cls])).rows);
  const rows = (await db.query(
    `select p.student_id, p.lesson_id, c.id, c.started, c.counts,
            c.id is null or c.save_no <> p.save_no
              or (c.counts is null and exists (select 1 from lesson_versions v where v.lesson_id = lower(p.lesson_id) and v.version = p.version and v.content ? 'parts')) as count_again
       from lesson_progress p left join lesson_completion c on c.student_id = p.student_id and c.lesson_id = p.lesson_id
      where p.save_no > 0 and c.completed_at is null and p.student_id = any($1) and ($2::text[] is null or p.lesson_id = any($2))
      order by p.student_id, p.lesson_id`, [[...people.keys()], lessons])).rows;
  const met = [];
  for (const r of rows) {
    if (r.count_again) {
      const saved = (await db.query("select * from lesson_progress where student_id = $1 and lesson_id = $2", [r.student_id, r.lesson_id])).rows[0];
      await whatsNeeded(t, r.student_id, r.lesson_id, saved, { row: true });
      continue;
    }
    const { level, settings } = people.get(r.student_id);
    if (r.started && r.counts && judge(r.counts, level, settings).met) met.push({ id: r.id, level, rules: usedBy(level, settings) });
  }
  if (!met.length) return;
  const ids = met.map((m) => m.id);
  await db.query("select 1 from lesson_completion where id = any($1) order by id for update", [ids]); // always in the same order, so two at once can't block each other
  await db.query(
    `update lesson_completion c set completed_at = now(), completed_level = m.level, completed_rules = m.rules
       from unnest($1::uuid[], $2::smallint[], $3::jsonb[]) as m (id, level, rules) where c.id = m.id`, [ids, met.map((m) => m.level), met.map((m) => m.rules)]);
}

const wanted = (v) => {
  if (!Array.isArray(v) || !v.length || v.length > 200) throw new Refused(400, "lessons");
  return [...new Set(v.map(lessonId))];
};

// { student id: { lesson: { status, completedAt, handedInAt } } }: handing in is shown separately, and isn't needed to be complete
async function statuses(t, people, lessons) {
  const { db } = t;
  const ids = people.map((p) => p.id);
  await settle(t, { students: ids }, lessons);
  const levels = await withSettings(db, people);
  const rows = (await db.query(
    `select s.id as student_id, l.lesson_id, c.started, c.counts is not null as counted, c.completed_at, p.save_no > 0 as saved,
            exists (select 1 from excused x where x.student_id = s.id and x.lesson_id = l.lesson_id) as excused,
            (select max(h.handed_in_at) from handins h where h.student_id = s.id and h.lesson_id = l.lesson_id and not h.draft) as handed_in_at
       from unnest($1::text[]) as s (id) cross join unnest($2::text[]) as l (lesson_id)
       left join lesson_completion c on c.student_id = s.id and c.lesson_id = l.lesson_id
       left join lesson_progress p on p.student_id = s.id and p.lesson_id = l.lesson_id`, [ids, lessons])).rows;
  const out = Object.fromEntries(ids.map((id) => [id, {}]));
  for (const r of rows) {
    out[r.student_id][r.lesson_id] = {
      status: statusOf({ completed: r.completed_at, excused: r.excused, level: levels.get(r.student_id).level, started: r.started, counts: r.counted, saved: r.saved || !!r.handed_in_at }),
      completedAt: r.completed_at, handedInAt: r.handed_in_at,
    };
  }
  return { out, levels };
}

// The student's own statuses, or staff who may read their book: { student (staff only), lessons: [ids] }
//   -> { level, lessons: { id: { status, completedAt, handedInAt } } }. A student with no level set sees nothing: lessons is null.
// A parent gets their child's, status only: { lessons: { id: { status } } } (J, 25 Dec 2026), and nothing where the child sees nothing.
export async function student(t) {
  const { ctx, db, input } = t;
  const lessons = wanted(input.lessons);
  const st = await studentToRead(t, input.student);
  const person = (await db.query(`select ${PERSON} ${FROM_STUDENTS} where st.id = $1`, [st.id])).rows;
  const { out, levels } = await statuses(t, person, lessons);
  const { level } = levels.get(st.id);
  if (ctx.kind === "parent") return { lessons: level ? Object.fromEntries(Object.entries(out[st.id]).map(([id, { status }]) => [id, { status }])) : null };
  return ctx.kind === "student" && !level ? { level: null, lessons: null } : { level, lessons: out[st.id] };
}

// Staff: { cls, lessons: [ids] } -> each student in the class now, with their statuses, and how many are at each status.
// counts: { lesson: { of, complete, incomplete, "not-started", excused, unknown } }. Students with no level set aren't in them.
export async function classStatuses(t) {
  const { db, input } = t;
  const cls = await classToRead(t, input.cls);
  const lessons = wanted(input.lessons);
  const people = (await db.query(`select ${PERSON} ${FROM_STUDENTS} where cl.class_id = $1 and not ${HAS_LEFT} order by st.name, st.id`, [cls.id])).rows;
  const { out, levels } = await statuses(t, people, lessons);
  const counts = Object.fromEntries(lessons.map((l) => [l, { of: 0, complete: 0, incomplete: 0, "not-started": 0, excused: 0, unknown: 0 }]));
  for (const p of people) {
    if (!levels.get(p.id).level) continue;
    for (const l of lessons) { counts[l].of++; counts[l][out[p.id][l].status]++; }
  }
  return { cls: { id: cls.id, name: cls.name }, students: people.map((p) => ({ id: p.id, name: p.name, level: levels.get(p.id).level, lessons: out[p.id] })), counts };
}
