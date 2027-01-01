// When a lesson counts as complete (build step 4, part 3). Decisions: platform/DECISIONS.md, 21 Dec 2026, "How part 3 works".
//
// The rules are in one place (NEEDED) and belong to types of lesson section. The catalogue (lesson_versions) says which
// questions are in which section, so no lesson has rules of its own. The numbers are settings (settings.js).
//
// At each save the work is counted section by section (lesson_completion.counts) and judged. Once a lesson is complete it
// stays complete: later changes to the student's level or to a setting only reach lessons that weren't. The one exception is a
// lesson that was only complete because of a teacher's mark that's since been changed or rubbed out (uncomplete).
import { settingsFor, COMPLETION } from "./settings.js";
import { classToRead, studentToRead, HAS_LEFT } from "./access.js";
import { Refused } from "./requests.js";
import { contents, lessonId } from "./lessons.js";
import { lessonClass, lessonClasses, peopleIn, aboutClass } from "./classes.js";
import { MISTAKEN } from "./due.js";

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

// complete stays complete; then excused; then a lesson the class did on paper (J, 31 Dec 2026), whatever they've done of it online;
// then, for a student with no level set, nothing is expected.
// "unknown": the lesson version isn't in the catalogue yet, so it can't be judged.
function statusOf({ completed, excused, paper, level, started, counts, saved = true }) {
  if (completed) return "complete";
  if (excused) return "excused";
  if (paper) return "on-paper";
  if (!level) return "not-set";
  if (saved && !counts) return "unknown";
  return started ? "incomplete" : "not-started";
}

// in a query: this class did this lesson on paper (taught.js)
const ON_PAPER = (cls, lesson) => `exists (select 1 from taught y where y.class_id = ${cls} and upper(y.lesson_id) = ${lesson} and y.paper and not ${MISTAKEN("y")})`;

const usedBy = (level, settings) => JSON.stringify({ ...Object.fromEntries(COMPLETION.map((k) => [k, settings[k]])), level });

// ---------- one lesson, as it's saved, loaded or brought back ----------

// Counts the student's saved copy, and judges it by the settings of each class they do the lesson in (classes.js). Records both,
// and gives what the student still has to do, for the class the lesson belongs to:
//   { status, level, parts: [{ type, colour, need, done, of }], passMark, completedAt }, or null for a student with no level set.
//   parts: only what their level needs, both L.O.s together; empty once complete.
// saved: { version, save_no, state } or null if nothing's been saved: judged on the lesson's current version, and nothing's recorded.
// marked: { question, was, at }, a teacher's mark that's just been changed or rubbed out: what it was, and when they'd given it.
export async function countLesson({ db }, studentId, lesson, saved, marked = null) {
  const s = (await db.query(
    `select (select v.content -> 'parts' from lesson_versions v
              where v.lesson_id = $2 and v.version = coalesce($3, (select l.version from lessons l where l.id = $2))) as parts,
            (select jsonb_object_agg(m.question, m.verdict) from marks m where m.student_id = $1 and m.lesson_id = $4) as marks,
            exists (select 1 from excused x where x.student_id = $1 and x.lesson_id = $4) as excused`, [studentId, lesson.toLowerCase(), saved ? saved.version ?? "" : null, lesson])).rows[0];
  const classes = await lessonClasses(db, studentId, lesson);
  const work = s.parts ? countWork(saved ? parse(saved.state) : {}, s.parts, s.marks || {}) : { started: true, counts: null };
  const judged = classes.map((c) => ({ ...c, j: work.counts ? judge(work.counts, c.level, c.settings) : { met: false, parts: [], passMark: null } }));
  const [{ class_id: cls, level, j }] = judged;
  if (saved) {
    if (marked && s.parts) await uncomplete(db, studentId, lesson, parse(saved.state), s.parts, s.marks || {}, marked);
    const counted = (await db.query( // none if a newer save has been counted since this copy was read: that one stands
      `insert into lesson_completion (school_id, student_id, lesson_id, version, save_no, started, counts) values (app_school_id(), $1, $2, $3, $4, $5, $6)
       on conflict (student_id, lesson_id) do update set version = excluded.version, save_no = excluded.save_no, started = excluded.started, counts = excluded.counts
         where lesson_completion.save_no <= excluded.save_no returning id`,
      [studentId, lesson, saved.version ?? "", saved.save_no, work.started, work.counts && JSON.stringify(work.counts)])).rows.length > 0;
    if (counted && work.started) await complete(db, judged.filter((c) => c.j.met).map((c) => ({ ...c, lesson })));
  }
  const { at, paper } = (await db.query(`select completed_for($1, $2, $3) as at, ${ON_PAPER("$3", "$2")} as paper`, [studentId, lesson, cls])).rows[0], completed = saved ? at : null;
  if (!level) return null;
  return {
    status: statusOf({ completed, excused: s.excused, paper, level, ...work }), level,
    parts: completed ? [] : j.parts, passMark: completed ? null : j.passMark, completedAt: completed,
  };
}
// These lessons are complete, by these classes' settings: [{ id, class_id, lesson, level, settings }]. One that was already stays as it was
const complete = (db, met) => met.length && db.query(
  `insert into lesson_completed (school_id, student_id, lesson_id, class_id, completed_at, level, rules)
   select app_school_id(), m.student_id, m.lesson_id, m.class_id, now(), m.level, m.rules from unnest($1::text[], $2::text[], $3::uuid[], $4::smallint[], $5::jsonb[]) as m (student_id, lesson_id, class_id, level, rules)
    where completed_for(m.student_id, m.lesson_id, m.class_id) is null order by 2, 3, 4 on conflict (student_id, lesson_id, class_id) do nothing`, // always in the same order, so two at once can't block each other
  [met.map((m) => m.id), met.map((m) => m.lesson), met.map((m) => m.class_id), met.map((m) => m.level), met.map((m) => usedBy(m.level, m.settings))]);
// J, 27 Dec 2026: changing or rubbing out a mark always undoes its effect. So the lesson isn't complete any more if it became
// complete once that mark was there, and is only complete with it: by the level and the numbers it was judged by then.
async function uncomplete(db, studentId, lesson, state, parts, marks, { question, was, at }) {
  const rows = (await db.query("select id, level, rules from lesson_completed where student_id = $1 and lesson_id = $2 and completed_at >= $3::timestamptz - interval '1 minute'", [studentId, lesson, at])).rows; // two clocks: the live database gave the mark its time
  if (!rows.length) return;
  const met = (all) => { const { counts } = countWork(state, parts, all); return (r) => judge(counts, r.level, r.rules).met; };
  const withIt = met({ ...marks, [question]: was }), now = met(marks), gone = rows.filter((r) => withIt(r) && !now(r)).map((r) => r.id);
  if (gone.length) await db.query("delete from lesson_completed where id = any($1)", [gone]);
}
export function parse(text) {
  try { return JSON.parse(text); } catch { return {}; }
}

// the same, for a save, a load or a recovery: a problem here never stops the work itself. It's reported to the company,
// at most once a day for each student and lesson, and the lesson is counted again the next time its status is read.
// saved: as countLesson takes it, or a lesson_progress row with its work still to be read (row: true): one file that can't
// be opened mustn't stop everything else.
export async function whatsNeeded(t, studentId, lesson, saved, { row = false, marked = null } = {}) {
  const { db } = t;
  await db.query("savepoint counting");
  try {
    const need = await countLesson(t, studentId, lesson, row ? { ...saved, state: (await contents(t, saved)).state } : saved, marked);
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

// Judges every unfinished lesson of these students by the levels and settings that apply now, for each class they do it in, and
// records the ones that are now complete. Run it after a level or a setting changes (it applies from then on), and before
// showing statuses. who: { students: [ids] }, { cls } (the class now) or {} (the whole school). lessons: just these.
export async function settle(t, { students = null, cls = null } = {}, lessons = null) {
  const { db } = t;
  const rows = (await db.query(
    `with work as (
       select p.student_id, p.lesson_id, p.save_no, p.version, coalesce((select i.subject from lesson_info i where i.id = lower(p.lesson_id)), subject_for(p.student_id, p.lesson_id)) as subject
         from lesson_progress p join students st on st.id = p.student_id
        where p.save_no > 0 and not ${HAS_LEFT} and ($1::text[] is null or st.id = any($1)) and ($3::text[] is null or p.lesson_id = any($3))
          and ($2::uuid is null or exists (select 1 from class_students x where x.student_id = st.id and x.class_id = $2)))
     select w.student_id as id, w.lesson_id as lesson, m.class_id, v.level, c.started, c.counts,
            c.id is null or c.save_no <> w.save_no
              or (c.counts is null and exists (select 1 from lesson_versions x where x.lesson_id = lower(w.lesson_id) and x.version = w.version and x.content ? 'parts')) as count_again
       from work w left join class_students m on m.student_id = w.student_id and m.subject = w.subject
       left join student_levels v on v.student_id = w.student_id and v.subject = w.subject
       left join lesson_completion c on c.student_id = w.student_id and c.lesson_id = w.lesson_id
      where completed_for(w.student_id, w.lesson_id, m.class_id) is null and ($2::uuid is null or m.class_id is null or m.class_id = $2) order by 1, 2, 3`, [students, cls, lessons])).rows;
  const of = await settingsFor(db, rows.map((r) => r.class_id)), met = [], again = new Map();
  for (const r of rows) {
    if (r.count_again) { again.set(`${r.id} ${r.lesson}`, r); continue; }
    const settings = of(r.class_id), level = r.level ?? settings.level;
    if (r.started && r.counts && judge(r.counts, level, settings).met) met.push({ ...r, level, settings });
  }
  for (const r of again.values()) { // counts it for every class they do it in
    const saved = (await db.query("select * from lesson_progress where student_id = $1 and lesson_id = $2", [r.id, r.lesson])).rows[0];
    await whatsNeeded(t, r.id, r.lesson, saved, { row: true });
  }
  await complete(db, met);
}

const wanted = (v) => {
  if (!Array.isArray(v) || !v.length || v.length > 200) throw new Refused(400, "lessons");
  return [...new Set(v.map(lessonId))];
};

// who: [{ id, lesson, class_id, level }] -> the same, each with its { status, completedAt, handedInAt }. Handing in is shown
// separately, and isn't needed to be complete
async function statuses(t, who) {
  const { db } = t;
  await settle(t, { students: [...new Set(who.map((w) => w.id))] }, [...new Set(who.map((w) => w.lesson))]);
  const rows = (await db.query(
    `select c.started, c.counts is not null as counted, completed_for(w.student_id, w.lesson_id, w.class_id) as completed_at, p.save_no > 0 as saved,
            exists (select 1 from excused x where x.student_id = w.student_id and x.lesson_id = w.lesson_id) as excused, ${ON_PAPER("w.class_id", "w.lesson_id")} as paper,
            (select max(h.handed_in_at) from handins h where h.student_id = w.student_id and h.lesson_id = w.lesson_id and not h.draft) as handed_in_at
       from unnest($1::text[], $2::text[], $3::uuid[]) with ordinality as w (student_id, lesson_id, class_id, n)
       left join lesson_completion c on c.student_id = w.student_id and c.lesson_id = w.lesson_id
       left join lesson_progress p on p.student_id = w.student_id and p.lesson_id = w.lesson_id order by w.n`, [who.map((w) => w.id), who.map((w) => w.lesson), who.map((w) => w.class_id)])).rows;
  return who.map((w, i) => {
    const r = rows[i];
    return {
      ...w, status: statusOf({ completed: r.completed_at, excused: r.excused, paper: r.paper, level: w.level, started: r.started, counts: r.counted, saved: r.saved || !!r.handed_in_at }),
      completedAt: r.completed_at, handedInAt: r.handed_in_at,
    };
  });
}

// The student's own statuses, or staff who may read their book: { student (staff only), lessons: [ids] }
//   -> { lessons: { id: { status, completedAt, handedInAt, level, cls: { id, name } or null } } }: by the settings of the class the lesson
//      belongs to, with their level in its subject. A student with no level set there sees nothing: null.
// A parent gets their child's, status only: { lessons: { id: { status } } } (J, 25 Dec 2026), and nothing where the child sees nothing.
export async function student(t) {
  const { ctx, db, input } = t;
  const lessons = wanted(input.lessons);
  const st = await studentToRead(t, input.student);
  const who = [];
  for (const lesson of lessons) who.push({ ...await lessonClass(db, st.id, lesson), lesson });
  const show = (r) => {
    if (ctx.kind !== "staff" && !r.level) return null;
    if (ctx.kind === "parent") return { status: r.status };
    return { status: r.status, completedAt: r.completedAt, handedInAt: r.handedInAt, level: r.level, cls: r.class_id && { id: r.class_id, name: r.class_name } };
  };
  return { lessons: Object.fromEntries((await statuses(t, who)).map((r) => [r.lesson, show(r)])) };
}

// Staff: { cls, lessons: [ids] } -> each student in the class now, with their statuses by this class's settings, and how many are at each status.
// counts: { lesson: { of, complete, incomplete, "not-started", excused, "on-paper", unknown } }. Students with no level set aren't in them.
export async function classStatuses(t) {
  const { db, input } = t;
  const cls = await classToRead(t, input.cls);
  const lessons = wanted(input.lessons);
  const people = await peopleIn(db, [cls.id]), of = new Map(people.map((p) => [p.id, {}]));
  const counts = Object.fromEntries(lessons.map((l) => [l, { of: 0, complete: 0, incomplete: 0, "not-started": 0, excused: 0, "on-paper": 0, unknown: 0 }]));
  for (const r of await statuses(t, people.flatMap((p) => lessons.map((lesson) => ({ id: p.id, class_id: cls.id, level: p.level, lesson }))))) {
    of.get(r.id)[r.lesson] = { status: r.status, completedAt: r.completedAt, handedInAt: r.handedInAt };
    if (r.level) { counts[r.lesson].of++; counts[r.lesson][r.status]++; }
  }
  return { cls: aboutClass(cls), students: people.map((p) => ({ id: p.id, name: p.name, level: p.level, lessons: of.get(p.id) })), counts };
}
