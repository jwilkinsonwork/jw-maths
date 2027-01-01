// Each class's Do Now, lesson by lesson: getting it, making it, switching it, and the questions to reteach (build step 4,
// part 6). Decisions: platform/DECISIONS.md, "How part 6 works". The rules are in doNowRules.js; what a student's answers do
// to the strengths record and Mind the Gap is in checks.js.
//
// A Do Now is made the first time the class's teacher, the school admin or one of its students asks for it. After that it's
// the same for everyone, whatever is published since, until a teacher switches it. The exception: one made by mistake, for a lesson
// that was then marked "Don't count it", isn't used again once that day is over (J, 1 Jan 2027, D1).
import { Refused } from "./requests.js";
import { classToRead, classTaughtBy } from "./access.js";
import { settingsFor } from "./settings.js";
import { COUNTS, DISMISSED_AT, DISMISSED_BY, NOT_TAUGHT_SINCE } from "./due.js";
import { lastMidnight } from "./london.js";
import { lessonId } from "./lessons.js";
import { namesIn, aboutClass, CLASS_IS, FOR_CLASS, LESSON_CLASS } from "./classes.js";
import { lessonName } from "./lessonIds.js";
import { MODES, RETAUGHT, split, lessonsDone, moveOn, candidates, pick, undo, usedAgain, putOnShow } from "./doNowRules.js";

const ms = (d) => (d ? new Date(d).getTime() : 0), date = (v) => (v ? new Date(v) : null);
const OWN = [null, null, null, null]; // the lesson's own four questions

// one at a time for a class: thirty students opening a lesson together make one Do Now between them
const lockClass = (db, classId) => db.query("select pg_advisory_xact_lock(hashtextextended($1, 18))", [`do now ${classId}`]);
const setOf = async (db, classId, lesson) => (await db.query("select lesson_id, mode, questions, made_at, checked_at from do_now_sets where class_id = $1 and lesson_id = $2", [classId, lesson])).rows[0];
// The one to use now: not one made by mistake, on the day its lesson was marked "Don't count it" or before, once that day is over (D1)
async function current({ db, now }, classId, lesson) {
  const set = await setOf(db, classId, lesson), off = set && ms((await db.query(`select ${DISMISSED_AT("$1", "$2")} as at`, [classId, lesson])).rows[0].at);
  return off && lastMidnight(now()) > off && lastMidnight(ms(set.made_at)) <= off ? undefined : set;
}
const usual = async (db, classId) => { const s = (await settingsFor(db, [classId]))(classId); return { mode: s.dnMode, threshold: s.dnThr }; };

// ---------- misconception tags (their table is provisional until step 9: only these two touch it) ----------

const openTags = async (db, students, classId) => (await db.query(
  `select upper(x.lesson_id) as lesson, x.question, x.at from tags x where x.student_id = any($1) and x.question is not null and coalesce(x.status, 'open') <> 'done' and ${FOR_CLASS("x", "$2")} order by x.at, x.created_at, x.id`, [students, classId])).rows
  .map((x) => ({ ...x, at: ms(x.at) }));
// a question brought back that they got right first time ticks off their open tags on it. right: [{ src, at: when }]
export async function tickTags(db, studentId, right) {
  for (const { src, at } of right) {
    const [lesson, question] = split(src);
    await db.query(
      `update tags set status = 'done', done_at = $4 where student_id = $1 and upper(lesson_id) = $2 and split_part(question, '~', 1) = $3
          and coalesce(status, 'open') <> 'done' and at <= $4`, [studentId, lesson, question, date(at)]); // a tag given since that answer stays open
  }
}

// ---------- making one ----------

const array = (v) => (Array.isArray(v) ? v : []);
const plainTitle = (title) => (title || "").replace(/\$[^$]*\$/g, "").trim(); // no algebra: the label over a question can't show it

// what the class has done, as today: every student in the class now, with their work from earlier classes, in-progress copies
// included. Only its own subject, and not what they've done for another class they're in
async function historyOf(db, classId, lesson, { sets, cycle, now }) {
  const students = (await namesIn(db, classId)).map((p) => p.id);
  const elsewhere = new Set((await db.query("select lesson_id from lesson_info where subject <> (select subject from classes where id = $1)", [classId])).rows.map((r) => r.lesson_id)); // another subject's lessons
  const inBank = new Set((await db.query("select distinct lesson_id from do_now_questions")).rows.map((r) => r.lesson_id));
  // when the class did each lesson: taught in a lesson (noticed, or their teacher said so), or when the second student started (the only one, if there's one).
  // One marked "Don't count it" that counts again: only from when it was noticed live again, marked as taught, or handed in by more than
  // half the class, never from the work students left in it (J, 1 Jan 2027). Until then nothing from it goes in a Do Now: not as a recent
  // lesson, nor a question that's due back, nor one with a misconception tag. Today's code does use it, which J agreed to change (1 Jan 2027, D4)
  const dismissed = new Set((await db.query(`select distinct upper(y.lesson_id) as lesson from not_counted y where y.class_id = $1 and ${NOT_TAUGHT_SINCE("y.class_id", "upper(y.lesson_id)")}`, [classId])).rows.map((r) => r.lesson));
  const leftOut = (l) => elsewhere.has(l) || dismissed.has(l);
  const started = new Map();
  for (const r of (await db.query(
    `select lesson_id as lesson, min(at) as at from (
       select $2::uuid as class_id, lesson as lesson_id, at, false as said from (select lesson, at, row_number() over (partition by lesson order by at) as n, count(*) over (partition by lesson) as students
         from (select upper(h.lesson_id) as lesson, min(h.handed_in_at) as at from handins h where h.student_id = any($1) and ${FOR_CLASS("h", "$2")} group by h.student_id, 1) firsts) x where n = least(2, students)
       union all select class_id, upper(lesson_id), at, true from taught z where class_id = $2 and (how in ('live', 'button') or ${DISMISSED_AT("z.class_id", "upper(z.lesson_id)")} is not null)) y
      where ${COUNTS("y")} and (said or ${DISMISSED_AT("y.class_id", "upper(y.lesson_id)")} is null) group by 1`, [students, classId])).rows) if (inBank.has(r.lesson) && !leftOut(r.lesson)) started.set(r.lesson, ms(r.at));
  const tags = (await openTags(db, students, classId)).filter((x) => !leftOut(x.lesson));

  // the lessons that can matter: the last five, tagged ones, and ones with a question in the cycle
  const lessons = [...new Set([...lessonsDone(started, lesson, now).slice(0, 5), ...tags.map((x) => x.lesson), ...[...cycle.keys()].map((q) => split(q)[0])])];
  const waiting = sets.filter((s) => !s.checked && s.lesson !== lesson).map((s) => s.lesson);
  const latest = (await db.query(
    `select lesson, student_id, case when lesson = any($2::text[]) and jsonb_typeof(stats -> 'qs') = 'array' then (select jsonb_agg(jsonb_build_array(q -> 'k', q -> 'r') order by n) from jsonb_array_elements(stats -> 'qs') with ordinality as x (q, n)) end as results,
            case when lesson = any($3::text[]) then stats -> 'dn' end as do_now
       from (select distinct on (student_id, upper(lesson_id)) student_id, upper(lesson_id) as lesson, stats, min(handed_in_at) over (partition by student_id, upper(lesson_id)) as first
               from handins h where student_id = any($1) and upper(lesson_id) = any($2::text[] || $3::text[]) and ${FOR_CLASS("h", "$4")} order by student_id, upper(lesson_id), handed_in_at desc, created_at desc, id) h
      order by first, student_id`, [students, lessons, waiting, classId])).rows;
  const results = new Map(lessons.map((l) => [l, []]));
  for (const r of latest) if (r.results) results.get(r.lesson).push(r.results);

  // how each student did on the questions they were given: as the server read their saved work or, for imported work, the hand-in's own results
  const did = new Map(); // "lesson student" -> { question: 1 | 2 | 3 }
  for (const r of latest) did.set(`${r.lesson} ${r.student_id}`, Object.fromEntries(array(r.do_now).filter((d) => d?.src && d.res).map((d) => [d.src, d.res])));
  for (const r of (await db.query("select student_id, lesson_id, do_now from lesson_checks where student_id = any($1) and lesson_id = any($2) and do_now is not null", [students, waiting])).rows) did.set(`${r.lesson_id} ${r.student_id}`, r.do_now);
  const answers = (l, question) => students.map((id) => did.get(`${l} ${id}`)?.[question]).filter(Boolean);

  const words = new Map((await db.query(
    `select q.lesson_id, q.question, q.lesson_title as title, q.label, jsonb_array_length(q.versions) as versions, c.year_group as class_year,
            case when i.place is not null then jsonb_build_object('unitPlace', i.unit_place, 'place', i.place, 'year', i.year_group) end as place
       from do_now_questions q join classes c on c.id = $2 left join lesson_info i on i.id = lower(q.lesson_id) where q.lesson_id = any($1)`, [lessons, classId])).rows
    .map((r) => [`${r.lesson_id}|${r.question}`, { ...r, name: lessonName(r.place, r.class_year, plainTitle(r.title)) }]));
  return { started, results, tags, answers, bank: (src) => (dismissed.has(split(src)[0]) ? undefined : words.get(src)) };
}

// a question's words, answer, checks and diagram
async function copyOf(db, { src, ver }) {
  const v = (await db.query("select versions -> least($3::int, jsonb_array_length(versions) - 1) as v from do_now_questions where lesson_id = $1 and question = $2", [...split(src), ver || 0])).rows[0]?.v;
  return v && { q: v.q, a: v.a, parts: v.p, graph: v.g || null, line: v.line || null };
}

// every Do Now the class has had, and where each question is in its cycle (doNowRules.js)
async function soFar(db, classId) {
  const sets = (await db.query("select lesson_id, questions, made_at, checked_at from do_now_sets where class_id = $1 order by made_at, id", [classId])).rows
    .map((r) => ({ lesson: r.lesson_id, made: ms(r.made_at), questions: r.questions, checked: ms(r.checked_at) }));
  const cycle = new Map((await db.query("select * from do_now_cycle where class_id = $1 order by created_at, id", [classId])).rows.map((r) => [r.question, {
    status: r.status, shown: r.times_shown || 0, last: ms(r.last_shown), pct: r.last_pct_wrong === null ? null : Number(r.last_pct_wrong), next: ms(r.next_check), title: r.lesson_title, label: r.which_question,
  }]));
  return { sets, cycle };
}
async function saveCycle(db, classId, cycle, now) {
  for (const [question, x] of cycle) {
    if (!x.changed) continue;
    await db.query(
      `insert into do_now_cycle (school_id, class_id, question, lesson_title, which_question, status, times_shown, last_shown, last_pct_wrong, next_check, updated_at, created_at)
       values (app_school_id(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, clock_timestamp())
       on conflict (class_id, question) do update set lesson_title = excluded.lesson_title, which_question = excluded.which_question, status = excluded.status, times_shown = excluded.times_shown,
         last_shown = excluded.last_shown, last_pct_wrong = excluded.last_pct_wrong, next_check = excluded.next_check, updated_at = excluded.updated_at`,
      [classId, question, x.title, x.label, x.status, x.shown, date(x.last), x.pct, date(x.next), date(now)]);
  }
}
const useSet = async (db, classId, lesson, { mode, questions, made, checked = 0 }) => (await db.query(
  `insert into do_now_sets (school_id, class_id, lesson_id, mode, questions, made_at, checked_at) values (app_school_id(), $1, $2, $3, $4, $5, $6)
   on conflict (class_id, lesson_id) do update set mode = excluded.mode, questions = excluded.questions, made_at = excluded.made_at, checked_at = excluded.checked_at
   returning lesson_id, mode, questions, made_at, checked_at`, [classId, lesson, mode, JSON.stringify(questions), date(made), date(checked)])).rows[0];
const tellPages = ({ ctx, live, after, now }, classId, lesson, set) => after(() => live.doNow({ school: ctx.schoolId, cls: classId, lesson, made: ms(set.made_at), at: now() }));

// A new Do Now for this class and lesson, in place of the one it had. The class must be locked.
async function make(t, classId, lesson, mode, threshold) {
  const { db } = t, now = t.now(), { sets, cycle } = await soFar(db, classId);
  undo({ cycle }, sets.find((s) => s.lesson === lesson));
  let questions = OWN;
  if (mode !== "spaced") {
    const h = await historyOf(db, classId, lesson, { sets, cycle, now }), cls = { sets, cycle, ...h };
    moveOn(cls, lesson, h.answers, { now, threshold });
    questions = putOnShow(cls, mode, pick(mode, candidates(cls, lesson, { now, threshold }), now), now);
    for (const q of questions) if (q) Object.assign(q, await copyOf(db, q)); // its own copy: publishing doesn't change it (J, 25 Dec 2026)
  }
  await saveCycle(db, classId, cycle, now);
  for (const s of sets) if (s.changed) await db.query("update do_now_sets set questions = $3, checked_at = $4 where class_id = $1 and lesson_id = $2", [classId, s.lesson, JSON.stringify(s.questions), date(s.checked)]);
  return useSet(db, classId, lesson, { mode, questions, made: now });
}
// It's about to be replaced because it was made by mistake (D1): kept with the "Don't count it", for that button's Undo
const keepOld = (db, classId, lesson) => db.query(
  `update not_counted set do_now = (select jsonb_build_object('mode', s.mode, 'questions', s.questions, 'made', s.made_at, 'checked', s.checked_at) from do_now_sets s where s.class_id = $1 and s.lesson_id = $2)
    where id = ${DISMISSED_BY("$1", "$2")}`, [classId, lesson]);
// Has anyone in the class answered this one? Only from when it was made: a page that still had the one before may have been sending
// answers to that. answered: when the server first saw each answer (checks.js)
const isAnswered = async (db, classId, lesson, set) => (await db.query(
  `select 1 from lesson_checks k cross join lateral jsonb_each_text(k.answered) a where k.lesson_id = $2 and a.key = any($3) and a.value::numeric >= $4 and ${LESSON_CLASS("k.student_id", "$2")} = $1 limit 1`,
  [classId, lesson, OWN.map((_, i) => [`dn${i}`, set.questions[i]?.src].filter(Boolean).join(" ")), set.made])).rows.length > 0;
// "Don't count it" has been taken back (dontCount.js): the lesson has the Do Now it had before, unless somebody has answered the one
// it has now. Then that stays, with its answers (J, 1 Jan 2027, sixth round). kept: as keepOld has it
export async function putBack(t, classId, lesson, kept) {
  const { db } = t, set = { ...kept, made: ms(kept.made), checked: ms(kept.checked) };
  await lockClass(db, classId);
  const { sets, cycle } = await soFar(db, classId), now = sets.find((s) => s.lesson === lesson);
  if (now && await isAnswered(db, classId, lesson, now)) return;
  undo({ cycle }, now);
  usedAgain({ cycle }, set);
  await saveCycle(db, classId, cycle, t.now());
  tellPages(t, classId, lesson, await useSet(db, classId, lesson, set));
}

// ---------- requests ----------

// what a page gets: { made, mode, def, qs }. made is null when there isn't one. qs: for each of the four, null (the lesson's
// own question) or { src, why, tag, q, a, parts, graph, line }. The answers go too: the page marks it, like the rest of the lesson.
async function show(db, set, def) {
  const qs = [];
  for (const q of set.questions.length ? set.questions : OWN) {
    const words = q?.src && (q.q ? q : await copyOf(db, q)); // an imported one has no copy of its own
    qs.push(words ? { src: q.src, why: q.why, tag: q.tag, q: words.q, a: words.a, parts: words.parts, graph: words.graph, line: words.line } : null);
  }
  return { made: ms(set.made_at), mode: set.mode, def, qs };
}
// only lessons that are published: a made-up one would count as a lesson the class has opened
async function realLesson(db, v) {
  const lesson = lessonId(v);
  if (!(await db.query("select 1 from lessons where id = lower($1) and version is not null", [lesson])).rows.length) throw new Refused(404, "no-lesson");
  return lesson;
}

// { lesson, cls (staff only) } -> { lesson, cls: { id, name } or null, made, mode, def, qs }: the class's Do Now for this lesson.
// A student gets their class's; with no class, the lesson's own four. Whoever looks first makes it, except a leader who
// doesn't teach the class: they get made: null, qs: null ("Not made yet") until somebody has. The same goes for one that was made by
// mistake (D1): the first to look on a later day than the lesson was dismissed gets a new one, made then.
export async function get(t) {
  const { ctx, db, input } = t;
  if (ctx.kind === "parent") throw new Refused(403, "not-allowed");
  const lesson = await realLesson(db, input.lesson);
  const cls = ctx.kind === "staff" ? await classToRead(t, input.cls)
    : (await db.query(`select ${CLASS_IS}, true as teaches from classes c where c.id = ${LESSON_CLASS("$1", "$2")}`, [ctx.personId, lesson])).rows[0];
  if (!cls) return { lesson, cls: null, made: null, mode: "spaced", def: null, qs: OWN };
  const { mode, threshold } = await usual(db, cls.id), about = { lesson, cls: aboutClass(cls) };
  let set = await current(t, cls.id, lesson);
  if (!set && !cls.teaches) return { ...about, made: null, mode: null, def: mode, qs: null };
  if (!set) {
    await lockClass(db, cls.id);
    set = await current(t, cls.id, lesson);
    if (!set) { await keepOld(db, cls.id, lesson); set = await make(t, cls.id, lesson, mode, threshold); }
  }
  return { ...about, ...(await show(db, set, mode)) };
}

// Staff who teach the class, and the school admin: { cls, lesson, mode: "spaced" | "mistakes" | "mix", or null for the class's
// usual } -> as get. Students who have the lesson open are told at once through the live database, and by their next save if
// that can't be reached.
export async function change(t) {
  const { db, input } = t;
  const cls = await classTaughtBy(t, input.cls), lesson = await realLesson(db, input.lesson);
  const wanted = input.mode ?? null;
  if (wanted !== null && !MODES.includes(wanted)) throw new Refused(400, "mode");
  await lockClass(db, cls.id);
  const { mode, threshold } = await usual(db, cls.id);
  const set = await make(t, cls.id, lesson, wanted ?? mode, threshold);
  await db.query("update not_counted set do_now = null where class_id = $1 and upper(lesson_id) = $2 and do_now is not null", [cls.id, lesson]); // their choice stands, whatever is undone
  tellPages(t, cls.id, lesson, set);
  return { lesson, cls: aboutClass(cls), ...(await show(db, set, mode)) };
}

// for a page that has the lesson open: when their class's Do Now was made (null: it hasn't been, or the one it had isn't used any
// more). Different from the one it's showing: ask for it again.
export async function madeAt(t, studentId, lesson) {
  const cls = (await t.db.query(`select ${LESSON_CLASS("$1", "$2")} as id`, [studentId, lesson])).rows[0].id, set = cls && await current(t, cls, lesson);
  return set ? ms(set.made_at) : null;
}

// Staff: { cls } -> the class's usual Do Now, how many questions are in the cycle, and the ones to reteach (still wrong after
// three Do Nows): [{ question, lesson, title, label, pct: wrong first time, the last time, shown, at }]
export async function classView(t) {
  const { db, input } = t;
  const cls = await classToRead(t, input.cls);
  const rows = (await db.query("select * from do_now_cycle where class_id = $1 order by created_at, id", [cls.id])).rows;
  const n = (...st) => rows.filter((r) => st.includes(r.status)).length, reteach = rows.filter((r) => r.status === "Reteach");
  return {
    cls: { ...aboutClass(cls), teaches: cls.teaches }, ...(await usual(db, cls.id)),
    active: rows.length - n("Reteach", "Secured", "Done"), secured: n("Secured"), done: n("Done"),
    reteach: reteach.map((r) => ({ question: r.question, lesson: split(r.question)[0], title: r.lesson_title || "", label: r.which_question || "", pct: r.last_pct_wrong === null ? null : Number(r.last_pct_wrong), shown: r.times_shown, at: r.last_shown })),
  };
}

// Staff who teach the class, and the school admin: { cls, question } -> as classView. They've retaught it, so it leaves the
// list and comes back as a check in a week. Pressing it twice changes nothing more.
export async function retaught(t) {
  const { db, input } = t;
  const cls = await classTaughtBy(t, input.cls);
  await lockClass(db, cls.id);
  const row = typeof input.question !== "string" ? null : (await db.query("select status from do_now_cycle where class_id = $1 and question = $2", [cls.id, input.question])).rows[0];
  if (!row) throw new Refused(404, "no-question");
  const { status, next } = RETAUGHT(t.now());
  await db.query("update do_now_cycle set status = $3, next_check = $4, updated_at = $5 where class_id = $1 and question = $2 and status = 'Reteach'", [cls.id, input.question, status, date(next), date(t.now())]);
  return classView(t);
}
