// Checking a student's work for the strengths record and Mind the Gap (build step 4, part 4). Decisions:
// platform/DECISIONS.md, "How part 4 works".
//
// A lesson is first checked at the hand-in or when its due date passes, whichever comes first; after that, at every save.
// Nothing has to run at the moment a date passes: the check is made, as at that moment, before the next save replaces the
// work and before anyone reads a list or a record. So it always sees exactly what was saved when the date passed. A student
// who never opened the lesson is checked then too, if they were there or it was homework (attendance.js).
//
// A lesson that's marked "Don't count it" puts nothing on a list. What it had put there comes off, and it's checked afresh if it
// counts again later (setAside, below). It's all kept, so that undoing "Don't count it" puts it back (putBack). The strengths record isn't touched: it goes by the work, whenever that was done.
//
// A unit test counts when it's handed in (part 5). A Do Now is part of its lesson's work, about earlier topics (part 6).
//
// A problem here never stops a save or a hand-in. It's reported to the company, and the lesson is checked again next time.
import { parse } from "./completion.js";
import { classesOf, lessonClass, levelsIn, LESSON_CLASS } from "./classes.js";
import { contents } from "./lessons.js";
import { readLesson, answeredIn, swappedIn } from "./reading.js";
import { lessonEvidence, takenAway, marksIn, doNowEvidence, testEvidence, addAll, addClear, secureNow } from "./strengths.js";
import { newRow, lessonFindings, doNowFinding, testFinding, bringUpToDate, markChanged, settleRow, arrive, takeOffDismissed, putBackDismissed } from "./gapRules.js";
import { tickTags } from "./doNow.js";
import { settingsFor } from "./settings.js";
import { dueDates, dueFor, dismissals, noteTaught, showDues, thereSince, OPENED } from "./due.js";
import { countNeverOpened } from "./attendance.js";

// Everything that changes one student's lists and records takes turns: this comes first, before any of their rows are locked.
// Reading takes no lock, so somebody looking never blocks a save, or fails because of one.
export const lockStudent = ({ db }, studentId) => db.query("select pg_advisory_xact_lock(hashtextextended($1, 16))", [`student ${studentId}`]);

async function quietly({ db }, studentId, lesson, version, fn, place = "lesson") {
  await db.query("savepoint checking");
  try {
    const r = await fn();
    await db.query("release savepoint checking");
    return r;
  } catch (e) {
    await db.query("rollback to savepoint checking");
    console.error("checking work:", e);
    await db.query(
      `insert into errors (school_id, student_id, place, version, message, detail) select app_school_id(), $1, $5, $2, $3, $4
        where not exists (select 1 from errors where student_id = $1 and message = $3 and detail = $4 and at > now() - interval '1 day')`,
      [studentId, version || null, "Work couldn't be checked for the strengths record and Mind the Gap", lesson, place]);
    return null;
  }
}

// ---------- the student's Mind the Gap rows ----------

const ms = (d) => (d ? d.getTime() : null), date = (v) => (v ? new Date(v) : null);
export async function gapRows(db, studentId, topics = null) {
  const rows = (await db.query("select * from gap where student_id = $1 and ($2::text[] is null or objective = any($2)) order by objective", [studentId, topics])).rows;
  return new Map(rows.map((r) => {
    const g = newRow();
    Object.assign(g, {
      listed: !!r.in_list, level: r.level, reached: r.reached ?? 0, reasons: { ...r.reasons }, held: { ...r.held }, waiting: r.waiting,
      addedAt: ms(r.added_at), clearedAt: ms(r.cleared_at), clearedLevel: r.cleared_level, removedAt: ms(r.removed_at), question: r.question,
    });
    Object.assign(g.s, r.state);
    return [r.objective, g];
  }));
}
// each topic's own subject has its own level: Map(topic -> 0 to 3), for every topic they have a row for
export const gapLevels = async (db, studentId) => new Map((await db.query("select objective, gap_level_for(student_id, objective) as level from gap where student_id = $1", [studentId])).rows.map((r) => [r.objective, r.level]));
export async function saveRow(db, studentId, topic, g, t) {
  await db.query(
    `insert into gap (school_id, student_id, objective, in_list, level, reached, reasons, held, waiting, added_at, cleared_at, cleared_level, removed_at, question, state, updated_at)
     values (app_school_id(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
     on conflict (student_id, objective) do update set in_list = excluded.in_list, level = excluded.level, reached = excluded.reached, reasons = excluded.reasons, held = excluded.held,
       waiting = excluded.waiting, added_at = excluded.added_at, cleared_at = excluded.cleared_at, cleared_level = excluded.cleared_level, removed_at = excluded.removed_at,
       question = excluded.question, state = excluded.state, updated_at = excluded.updated_at`,
    [studentId, topic, g.listed, g.level, g.reached, JSON.stringify(g.reasons), Object.keys(g.held).length ? JSON.stringify(g.held) : null, g.waiting,
      date(g.addedAt), date(g.clearedAt), g.clearedLevel, date(g.removedAt), g.question, JSON.stringify(g.s), date(t)]);
}
export const topicsWithQuestions = async (db, topics) => new Map((await db.query("select id, title, lesson_id, preview, slots from gap_topics where id = any($1)", [topics])).rows.map((r) => [r.id, r]));

// a topic they've had 5 in a row at their level in: in the strengths record too
export const recordClear = (t, studentId, topic, g, title) => addClear(t, studentId, { topic, title, t: g.clearedAt, addedAt: g.addedAt, level: g.clearedLevel });

// ---------- checking one lesson ----------

// copy: the saved work, { version, state, save_no, saved_at }, or null if nothing's been saved. at: when the work is judged
// (the hand-in, the save, or the due date). why: "handed-in" or "due" for a first check; null just notes what's been answered.
// marked: { question, was }, the exit ticket question a teacher has just marked and their mark before (1, 0 or null). It counts there
// and then even if the rest hasn't been checked.
async function checkLesson(t, studentId, lesson, copy, { at, why, answeredAt = at, marked = null }) {
  const { db } = t;
  const c = (await db.query(
    `select v.content -> 'parts' as parts, v.content -> 'topics' as topics, k.checked_at, k.answered,
            (select jsonb_object_agg(m.question, m.verdict) from marks m where m.student_id = $1 and m.lesson_id = $4) as marks,
            (select array_agg(distinct n.place) from notepad_marking n where n.student_id = $1 and n.lesson_id = $4 and n.verdict_at is not null and n.verdict is null) as rubbed,
            exists (select 1 from excused x where x.student_id = $1 and x.lesson_id = $4) as excused,
            exists (select 1 from handins h where h.student_id = $1 and h.lesson_id = $4 and h.handin_key is not null) as handed,
            completed_for($1, $4, ${LESSON_CLASS("$1", "$4")}) as completed
       from lesson_checks k left join lesson_versions v on v.lesson_id = $2 and v.version = coalesce($3, (select l.version from lessons l where l.id = $2))
      where k.student_id = $1 and k.lesson_id = $4 for update of k`, [studentId, lesson.toLowerCase(), copy ? copy.version ?? "" : null, lesson])).rows[0];
  if (!c?.parts || !c.topics) return; // this version isn't in the catalogue yet: tried again when it is
  const gone = (await dismissals(db, [studentId], [lesson])).get(`${studentId} ${lesson}`), dismissed = !!gone?.still;
  if (isMistake(gone, c.checked_at)) { await setAside(t, studentId, new Map([[lesson, gone]])); c.checked_at = null; }
  const state = copy ? parse(copy.state) : {}, r = readLesson(state, c.parts, c.topics, c.marks || {}, lesson, await practiceIn(db, swappedIn(state, lesson)));
  const answered = { ...c.answered }, now = answeredIn(r);
  // a Do Now question that isn't answered any more (it was switched, and the page cleared the answer) starts afresh if it comes back
  for (const k of Object.keys(answered)) if (/^dn\d/.test(k) && !now.includes(k)) delete answered[k];
  for (const k of now) answered[k] ??= answeredAt;
  const again = r.donow.filter((q) => q.src && q.went);
  await tickTags(db, studentId, again.filter((q) => q.went === 1).map((q) => ({ src: q.src, at: answered[q.key] })));
  const first = !c.checked_at;
  if (!first || why || (dismissed && c.handed)) await judgeWork(t, studentId, lesson, r, { ...c, answered, marked, gone }, at);
  else if (marked) await judgeWork(t, studentId, lesson, justThat(r, marked.question), { ...c, answered, marked, only: true, gone }, at);
  await db.query(
    "update lesson_checks set answered = $3, save_no = case when $5 then $4 else save_no end, checked_at = coalesce(checked_at, $6), checked_why = coalesce(checked_why, $7), do_now = coalesce($8, do_now) where student_id = $1 and lesson_id = $2",
    [studentId, lesson, JSON.stringify(answered), copy?.save_no ?? 0, !first || !!why, first && why && !dismissed ? date(at) : null, first && !dismissed ? why : null, // dismissed: it's still to be checked, if it counts again
      copy && JSON.stringify(Object.fromEntries(again.map((q) => [q.src, q.went])))]);
}
// The work with only this exit ticket question to judge. Ticket B's others stay for putting a wrong A right (gapRules.js)
const justThat = (r, k) => { const one = (list) => list.filter((q) => q.k === k); return { ...r, work: [], donow: [], exitA: one(r.exitA), exitB: r.exitB.map((q) => ({ ...q, aside: q.k !== k })) }; };
// which L.O. each practice question of these questions' lessons is about: { "MA-Y8-U5-L3": { "tp-bronze-0": 1 } }
async function practiceIn(db, srcs) {
  const lessons = [...new Set(srcs.filter((s) => s?.includes("|tp-")).map((s) => s.split("|")[0].toLowerCase()))];
  if (!lessons.length) return {};
  return Object.fromEntries((await db.query(
    "select upper(l.id) as lesson, v.content -> 'topics' -> 'practice' as practice from lessons l join lesson_versions v on v.lesson_id = l.id and v.version = l.version where l.id = any($1)", [lessons])).rows.map((r) => [r.lesson, r.practice || {}]));
}

async function judgeWork(t, studentId, lesson, r, { topics, answered, excused, completed, checked_at, rubbed, marked = null, only = false, gone }, at) {
  const { db } = t, dismissed = !!gone?.still, had = {}; // had: each topic as it was, for the Undo of "Don't count it"
  const p = await lessonClass(db, studentId, lesson), person = { level: p.level, gapLevel: p.gap_level, settings: p.settings }; // what applies in the lesson's subject and class
  const about = only ? new Set([...r.exitA, ...r.exitB].filter((q) => !q.aside).map((q) => q.lo)) : null; // the L.O.s to look at, or all
  const own = topics.objectives.map((_, i) => `${lesson}#${i + 1}`).filter((_, i) => !about || about.has(i + 1)), loOf = (topic) => Number(topic.split("#")[1]);
  const all = [...new Set([...own, ...r.donow.map((q) => q.topic).filter(Boolean)])];
  const rows = await gapRows(db, studentId, all);
  // once a topic has been cleared, only answers first given after that count (for a list or a record)
  const counts = (topic, k) => { const g = rows.get(topic); return !g?.clearedAt || answered[k] > g.clearedAt; };

  await addAll(t, studentId, [...lessonEvidence(lesson, r, topics.objectives, counts), ...takenAway(lesson, r, topics.objectives, rubbed || [])].map((e) => ({ ...e, t: at })), { marks: marksIn(lesson, r, at) });
  await addAll(t, studentId, doNowEvidence(lesson, r, person, counts, answered));

  const known = await topicsWithQuestions(db, all);
  for (const topic of all) {
    const g = rows.get(topic) || newRow(), was = rows.has(topic) ? structuredClone(g) : null, isOwn = own.includes(topic), lo = loOf(topic), says = [];
    const x = { t: at, lesson, gapLevel: person.gapLevel, stays: person.settings.gapStays, hasQuestions: known.has(topic) };
    if (isOwn) {
      // unfinished work it was sent for before (or could have been) doesn't bring back a topic they've since cleared
      const unfinished = !only && !excused && !completed && !(g.clearedAt && checked_at && ms(checked_at) < g.clearedAt);
      const answers = r.work.filter((q) => q.colour && q.lo === lo && q.went).map((q) => ({ type: r.types[q.k], level: { green: 1, yellow: 2, red: 3 }[q.colour], right: q.went === 1 }));
      says.push({ ...lessonFindings(r, lo, person, { counts: (k) => counts(topic, k), unfinished }), own: only ? "exit" : true, excused, answers });
    }
    const doNow = doNowFinding(g, lesson, r.donow.filter((q) => q.topic === topic && q.went > 1 && counts(topic, q.key)), person.gapLevel);
    if (doNow) says.push({ found: [doNow], own: false });
    if (dismissed) for (const a of says) a.found = a.found.filter((f) => g.reasons[f.why] || g.held[f.why]); // nothing new. What they'd started can still be put right
    const update = () => says.reduce((changed, a) => bringUpToDate(g, a, x) || changed, false);
    const changed = marked && isOwn ? markChanged(g, r, marked, x, update) : update();
    if (changed) { await saveRow(db, studentId, topic, g, at); had[topic] = was; }
  }
  if (gone && !dismissed && Object.keys(had).length) await keepFirst(db, studentId, lesson, gone, had);
}

// ---------- a unit test ----------

const SLOT = /^\d+-(green|yellow|red)-\d+$/; // one of the lesson's own activity questions: which kind it is in Mind the Gap
// A test that's been handed in. Questions with no L.O., and problems on more than one topic, are in its score only.
export const recordTest = (t, studentId, testId) => quietly(t, studentId, `unit test ${testId}`, null, async () => {
  const { db } = t;
  const test = (await db.query("select id, unit, class_id, questions, details, ended_at from unit_tests where id = $1 and student_id = $2 and outcome = 'finished' and recorded_at is null for update", [testId, studentId])).rows[0];
  if (!test) return; // done already
  const p = await testLevels(db, studentId, test), at = ms(test.ended_at);
  const asked = test.questions.flatMap((q, i) => (q.lesson && q.lo ? [{ topic: `${q.lesson}#${q.lo}`, level: q.level, marks: q.marks, got: test.details[i].got, slot: q.kind.split("|")[1] }] : []));
  const topics = [...new Set(asked.map((q) => q.topic))].sort();
  const rows = await gapRows(db, studentId, topics), known = await topicsWithQuestions(db, topics), titles = await titlesOf(db, topics);
  const past = (topic) => { const cleared = rows.get(topic)?.clearedAt; return !!cleared && at <= cleared; }; // handed in offline, before they cleared it

  await addAll(t, studentId, testEvidence(test.id, asked.map((q) => ({ ...q, title: titles.get(q.topic) })), { level: p.level, gapLevel: p.gap_level }).map((e) => ({ ...e, t: at, past: past(e.topic) })));
  for (const topic of topics) {
    const g = rows.get(topic) || newRow(), wrong = asked.filter((q) => q.topic === topic && q.got < q.marks).map((q) => ({ level: q.level, up: SLOT.test(q.slot) ? [`s:${q.slot}`] : [] }));
    const found = past(topic) ? null : testFinding(g, test.id, wrong, p.gap_level);
    if (found && bringUpToDate(g, { found: [found], own: false }, { t: at, lesson: null, gapLevel: p.gap_level, stays: false, hasQuestions: known.has(topic) })) await saveRow(db, studentId, topic, g, at);
  }
  await db.query("update unit_tests set recorded_at = $2 where id = $1", [test.id, date(t.now())]);
}, "unit test");
// the levels that apply to a test: the student's in the unit's subject, or its class's where theirs is the class's
async function testLevels(db, studentId, test) {
  const subject = (await db.query("select coalesce((select subject from units where id = $2), (select subject from classes where id = $3), subject_for($1, $2)) as id", [studentId, test.unit, test.class_id])).rows[0].id;
  const mine = await levelsIn(db, studentId, subject), classes = (await classesOf(db, [studentId])).filter((c) => c.subject === subject);
  const cls = classes.find((c) => c.class_id === test.class_id) || classes[0];
  return { level: mine.level ?? cls?.level ?? (await settingsFor(db, []))(null).level, gap_level: mine.gap_level };
}
const titlesOf = async (db, topics) => new Map((await db.query(
  `select x.topic, coalesce(g.title, v.content -> 'topics' -> 'objectives' ->> (split_part(x.topic, '#', 2)::int - 1)) as title
     from unnest($1::text[]) as x (topic) left join gap_topics g on g.id = x.topic
     left join lessons l on l.id = lower(split_part(x.topic, '#', 1)) left join lesson_versions v on v.lesson_id = l.id and v.version = l.version`, [topics])).rows.map((r) => [r.topic, r.title]));

// ---------- when ----------

// the student has opened the lesson, for this class if they or the page said which (classes.js, theirClass). -> when it's due for them (due.js, showDues)
export async function opened(t, studentId, lesson, cls = null) {
  return quietly(t, studentId, lesson, null, async () => {
    const classes = await classesOf(t.db, [studentId]);
    await noteOpened(t, classes, lesson, { at: t.now(), loaded: true });
    if (cls) await t.db.query("update lesson_checks set class_id = $3 where student_id = $1 and lesson_id = $2 and class_id is distinct from $3", [studentId, lesson, cls]);
    return showDues(await dueFor(t.db, classes, lesson));
  });
}
// classes: the student's, as classesOf gives them. loaded: the page has just asked for the work. If not, it's being saved or handed in
async function noteOpened({ ctx, db, now }, classes, lesson, { at, loaded = false }) {
  const [{ id }] = classes, had = (await db.query(`select opened_at, ${OPENED} as since from lesson_checks where student_id = $1 and lesson_id = $2`, [id, lesson])).rows[0];
  const gone = had && (await dismissals(db, [id], [lesson])).get(`${id} ${lesson}`);
  // Opened by mistake, before the lesson was marked "Don't count it" (D2), or too soon after. This is opening it, from the next school
  // day on (due.js, OPENS_FROM). So is a student's own save from a page that was open already; a teacher's marking never is
  const again = !!gone && ms(had.since) < gone.from && now() >= gone.from;
  if (had?.opened_at && !again) return;
  if (again) {
    if (!loaded && ctx.kind !== "student") return;
    at = now();
  }
  if (!had || again) await countNeverOpened(db, classes, [lesson], at); // it was due before they opened it: opening it now doesn't move that
  if (again) {
    await keepFirst(db, id, lesson, gone);
    // a check made since it was dismissed stands: they'd handed it in before, and its deadline has passed
    await db.query(
      `update lesson_checks set opened_at = $3, counted_at = null, checked_at = case when checked_at >= $5 then checked_at end, checked_why = case when checked_at >= $5 then checked_why end, save_no = case when checked_at >= $5 then save_no end
        where student_id = $1 and lesson_id = $2 and ${OPENED} < $4`, [id, lesson, date(at), date(gone.from), date(gone.at)]);
  }
  await db.query(
    `insert into lesson_checks (school_id, student_id, lesson_id, opened_at) values (app_school_id(), $1, $2, $3)
     on conflict (student_id, lesson_id) do update set opened_at = excluded.opened_at where lesson_checks.opened_at is null`, [id, lesson, date(at)]);
}

// Has the due date passed with the work not checked? In more than one class with a date for it: the first of them.
// classes: these students', as classesOf gives them. -> [{ studentId, lesson, at: when it was due }]
async function overdue(db, classes, lessons, now, known = null) {
  const ids = [...new Set(classes.map((c) => c.id))], gone = known || await dismissals(db, ids, lessons); // known: it's been asked for already
  const from = (await db.query("select due_checks_from from schools")).rows[0]?.due_checks_from;
  const rows = (await db.query(
    `select student_id, lesson_id, ${OPENED} as opened_at, checked_at from lesson_checks where student_id = any($1) and (checked_at is null or student_id || ' ' || lesson_id = any($3)) and ($2::text[] is null or lesson_id = any($2))`, [ids, lessons, [...gone.keys()]])).rows
    .flatMap((r) => {
      const g = gone.get(`${r.student_id} ${r.lesson_id}`), since = !g?.still && (!r.checked_at || isMistake(g, r.checked_at)) && thereSince(g, r.opened_at);
      return since ? [{ ...r, opened_at: date(since) }] : [];
    });
  if (!from || !rows.length) return [];
  const due = await dueDates(db, classes, [...new Set(rows.map((r) => r.lesson_id))], rows);
  return rows.map((r) => ({ studentId: r.student_id, lesson: r.lesson_id, at: due(r.student_id, r.lesson_id)[0]?.at })).filter((r) => r.at >= from.getTime() && r.at <= now).sort((a, b) => a.at - b.at);
}

// before a save, a hand-in or a recovery changes the saved work: if its due date has passed, the work as it stood is checked
// first. cur: the lesson_progress row (save_no 0: nothing saved yet)
export async function beforeChange(t, studentId, lesson, cur) {
  await quietly(t, studentId, lesson, cur.version, async () => {
    const classes = await classesOf(t.db, [studentId]);
    await noteOpened(t, classes, lesson, { at: cur.save_no ? Math.min(ms(cur.saved_at), t.now()) : t.now() });
    const [late] = await overdue(t.db, classes, [lesson], t.now());
    if (late) await checkLesson(t, studentId, lesson, await copyOf(t, cur), { at: late.at, why: "due", answeredAt: cur.save_no ? ms(cur.saved_at) : undefined });
  });
}
const copyOf = async (t, row) => (row?.save_no ? { version: row.version, save_no: row.save_no, saved_at: row.saved_at, state: (await contents(t, row)).state } : null);

// after a save or a recovery. saved: { version, save_no, state }
export const afterChange = (t, studentId, lesson, saved) => quietly(t, studentId, lesson, saved.version, () => checkLesson(t, studentId, lesson, saved, { at: t.now(), why: null }));

// A teacher has marked this written exit ticket question, or changed or taken back their mark (marking.js). It counts straight
// away. If the lesson has been checked already, all of it is looked at again, as after a save; if not, only this question.
// was: the mark that counted before, 1, 0 or null
export const afterMark = (t, studentId, lesson, question, was) => check(t, studentId, lesson, { at: t.now(), why: null, marked: { question, was } });

// after a hand-in: it may also be the one that makes it more than half the class
export async function afterHandIn(t, studentId, lesson) {
  await quietly(t, studentId, lesson, null, async () => {
    await noteOpened(t, await classesOf(t.db, [studentId]), lesson, { at: t.now() });
    const cur = (await t.db.query("select p.*, k.checked_at, k.save_no as checked_no from lesson_progress p join lesson_checks k on k.student_id = p.student_id and k.lesson_id = p.lesson_id where p.student_id = $1 and p.lesson_id = $2", [studentId, lesson])).rows[0];
    if (!cur.checked_at || cur.checked_no !== cur.save_no) await checkLesson(t, studentId, lesson, await copyOf(t, cur), { at: t.now(), why: "handed-in" });
  });
  await quietly(t, studentId, lesson, null, async () => noteTaught(t.db, (await lessonClass(t.db, studentId, lesson)).class_id, lesson));
}

// Everything these students' lists and records are waiting for: due dates that have passed, work a problem kept from being
// checked (a unit test's too), their Mind the Gap level changing, and questions arriving for a unit. Run it before reading or changing either.
export async function settleChecks(t, studentIds) {
  const { db } = t, now = t.now();
  const ids = [...new Set(studentIds)].sort(); // always in the same order, so two at once can't block each other
  if (!ids.length) return;
  const classes = await classesOf(db, ids);
  await countNeverOpened(db, classes, null, now);
  const aside = await toSetAside(db, ids), late = await overdue(db, classes, null, now, aside.gone);
  // saved or handed in, but not checked: a problem at the time, a lesson version that wasn't in the catalogue yet, or a
  // mark or an excuse since (whatever saves one empties lesson_checks.save_no to ask for another check)
  const unchecked = (await db.query(
    `select k.student_id, k.lesson_id, k.checked_at, ${OPENED} as opened_at, h.last, case when k.checked_at is null then h.at end as handed_in
       from lesson_checks k join lesson_progress p on p.student_id = k.student_id and p.lesson_id = k.lesson_id
       left join lateral (select min(h.handed_in_at) as at, max(h.handed_in_at) as last from handins h where h.student_id = k.student_id and h.lesson_id = k.lesson_id and h.handin_key is not null) h on true
      where k.student_id = any($1) and p.save_no > 0 and case when k.checked_at is null then h.at is not null else p.save_no is distinct from k.save_no end`, [ids])).rows;
  const again = unchecked.filter((r) => notDismissed(r, aside.gone));
  // handed in before the lesson was dismissed, or later that day: checked at the deadline, now that it counts again (J, 2 Jan 2027, seventh round, 1).
  // That's overdue, above. With no deadline it's now, as a hand-in is checked straight away
  const early = unchecked.filter((r) => { const g = aside.gone.get(`${r.student_id} ${r.lesson_id}`); return g?.done && !r.checked_at && ms(r.last) < g.from; });
  if (early.length) { const due = await dueDates(db, classes, [...new Set(early.map((r) => r.lesson_id))], early); again.push(...early.filter((r) => !due(r.student_id, r.lesson_id).length).map((r) => ({ ...r, handed_in: date(now) }))); }
  const tests = (await db.query("select id, student_id from unit_tests where student_id = any($1) and outcome = 'finished' and arrived_at is not null and recorded_at is null order by ended_at, id", [ids])).rows;
  const moved = (await db.query(
    `select distinct g.student_id from gap g cross join lateral (select gap_level_for(g.student_id, g.objective) as gap_level offset 0) st where g.student_id = any($1) and g.in_list and st.gap_level > 0
        and ((g.waiting and exists (select 1 from gap_topics q where q.id = g.objective))
          or (not g.waiting and (g.reached >= st.gap_level) <> coalesce((g.state ->> 'cleared')::boolean, false))
          or (not g.waiting and g.reached < st.gap_level and g.level > st.gap_level))`, [ids])).rows.map((r) => r.student_id);
  for (const id of ids) {
    const mine = late.filter((l) => l.studentId === id), redo = again.filter((l) => l.student_id === id), handedIn = tests.filter((x) => x.student_id === id);
    if (!mine.length && !redo.length && !handedIn.length && !moved.includes(id) && !aside.students.has(id)) continue;
    await lockStudent(t, id);
    if (aside.students.has(id)) await quietly(t, id, "", null, () => setAside(t, id, lessonsOf(aside.gone, id)));
    for (const { lesson, at } of mine) await check(t, id, lesson, { at, why: "due" });
    for (const { lesson_id: lesson, handed_in: at } of redo) await check(t, id, lesson, at ? { at: at.getTime(), why: "handed-in" } : { at: now, why: null });
    for (const x of handedIn) await recordTest(t, id, x.id);
    if (mine.length || redo.length || moved.includes(id)) await quietly(t, id, "", null, () => settleRows(t, id, now));
  }
}

// ---------- a lesson marked "Don't count it" (J, 1 Jan 2027, D2 and D3) ----------
// gone: from due.js's dismissals, { id, at, still, from, done }

// was this check made before the lesson was dismissed? While it still is, every check goes: "Mark as taught" has been undone
const isMistake = (gone, checkedAt) => !!gone && !!checkedAt && (gone.still || ms(checkedAt) < gone.at);
const lessonsOf = (gone, id) => new Map([...gone].filter(([k]) => k.startsWith(`${id} `)).map(([k, g]) => [k.slice(id.length + 1), g]));
// Work to check again (settleChecks): not in a lesson that's dismissed, nor if it was only opened or handed in by mistake
function notDismissed(r, gone) {
  const g = gone.get(`${r.student_id} ${r.lesson_id}`);
  if (!g) return true;
  if (g.still || !thereSince(g, r.opened_at) || isMistake(g, r.checked_at)) return false;
  if (!r.checked_at) r.handed_in = r.last;
  return !!r.checked_at || ms(r.last) >= g.from;
}
// -> { gone, students: who has a check to forget, or a topic to take off. Not a topic they've started, which stays }
async function toSetAside(db, ids) {
  const gone = await dismissals(db, ids);
  if (!gone.size) return { gone, students: new Set() };
  const all = [...gone].map(([k, g]) => [...k.split(" "), date(g.at), g.still]), columns = [0, 1, 2, 3].map((i) => all.map((x) => x[i]));
  const rows = (await db.query(
    `with d as (select * from unnest($1::text[], $2::text[], $3::timestamptz[], $4::boolean[]) as x (student_id, lesson, at, still))
     select d.student_id from d join lesson_checks k on k.student_id = d.student_id and k.lesson_id = d.lesson where k.checked_at is not null and (d.still or k.checked_at < d.at)
      union select d.student_id from d join gap g on g.student_id = d.student_id
        cross join lateral (select value, false as held from jsonb_each(g.reasons) union all select value, true from jsonb_each(coalesce(g.held, '{}'))) r
       where r.value ->> 'lesson' = d.lesson and (d.still or coalesce((r.value ->> 'at')::numeric, 0) < extract(epoch from d.at) * 1000)
         and (r.held or (g.in_list and not coalesce((g.state ->> 'cleared')::boolean, false) and coalesce((g.state ->> 'n')::int, 0) <= coalesce((g.state ->> 'from')::int, 0)))`, columns)).rows;
  return { gone, students: new Set(rows.map((r) => r.student_id)) };
}
// The student must be locked. lessons: Map(lesson -> { at, still })
async function setAside(t, studentId, lessons) {
  const { db } = t, now = t.now(), rows = await gapRows(db, studentId), levels = await gapLevels(db, studentId), changed = new Set();
  for (const [lesson, gone] of lessons) {
    const before = gone.still ? Infinity : gone.at, which = "student_id = $1 and lesson_id = $2 and checked_at is not null and ($3 or checked_at < $4)", from = [studentId, lesson, gone.still, date(gone.at)], had = {};
    for (const [topic, g] of rows) {
      const was = structuredClone(g);
      if (takeOffDismissed(g, lesson, { goes: (at) => at < before, own: topic.startsWith(`${lesson}#`), t: now, gapLevel: levels.get(topic) })) { had[topic] = was; changed.add(topic); }
    }
    if (Object.keys(had).length || (await db.query(`select 1 from lesson_checks where ${which}`, from)).rows.length) await keepFirst(db, studentId, lesson, gone, had);
    await db.query(`update lesson_checks set checked_at = null, checked_why = null, save_no = null where ${which}`, from);
  }
  for (const topic of changed) await saveRow(db, studentId, topic, rows.get(topic), now);
}

// How it stood before a dismissal changes it, or before the lesson counting again does, for that button's Undo. Only the first time:
// what's there after that is from since then. Their row of lesson_checks only if it's from before then too: otherwise they had none.
// gone: from due.js's dismissals (id and from are enough). topics: { topic: its row, or null if there isn't one }. absence: what the teacher had said, or {}
const keepFirst = (db, studentId, lesson, gone, topics = {}, absence = null) => db.query(
  `insert into not_counted_kept as kept (school_id, not_counted_id, student_id, opened_at, counted_at, checked_at, checked_why, save_no, topics, absence)
   select app_school_id(), $3, $1, k.opened_at, k.counted_at, k.checked_at, k.checked_why, k.save_no, $4, $6
     from (select 1) one left join lesson_checks k on k.student_id = $1 and k.lesson_id = $2 and ${OPENED} < $5
   on conflict (not_counted_id, student_id) do update set topics = excluded.topics || kept.topics, absence = coalesce(kept.absence, excluded.absence)`,
  [studentId, lesson, gone.id, JSON.stringify(topics), date(gone.from), absence && JSON.stringify(absence)]);
// The same for students counted as there without opening it (attendance.js). opens: from when opening it counts again
export const keepAll = (db, list) => db.query(
  `insert into not_counted_kept (school_id, not_counted_id, student_id, opened_at, counted_at, checked_at, checked_why, save_no)
   select distinct on (x.gone, k.student_id) app_school_id(), x.gone, k.student_id, k.opened_at, k.counted_at, k.checked_at, k.checked_why, k.save_no
     from unnest($1::uuid[], $2::text[], $3::text[], $4::timestamptz[]) as x (gone, student_id, lesson, opens) join lesson_checks k on k.student_id = x.student_id and k.lesson_id = x.lesson and ${OPENED} < x.opens
   on conflict (not_counted_id, student_id) do nothing`, [0, 1, 2, 3].map((i) => list.map((x) => x[i])));
// and for what the teacher is about to say about who was there
export async function keepMark(db, studentId, cls, lesson, { id, opens }) {
  const was = (await db.query("select mark, by_staff_id, at from absences where student_id = $1 and class_id = $2 and lesson_id = $3", [studentId, cls, lesson])).rows[0];
  await keepFirst(db, studentId, lesson, { id, from: opens }, {}, was || {});
}

// "Don't count it" has been taken back (dontCount.js): as if it had never been pressed. What the lesson did by counting again goes
// first: when they were checked or counted as there, the topics it put on their list (unless they've started one), and what was said about
// whether they were there. Then what was there before goes back: they opened it when they first did, and were checked when they were.
// The work they've done since stands, and it's checked again by the lesson's own dates. kept: their row of not_counted_kept, or undefined
// if nothing of theirs was changed. at: when it was pressed. The student must be locked
export async function putBack(t, studentId, cls, lesson, kept, at) {
  const { db } = t, id = studentId, now = t.now(), rows = await gapRows(db, id), levels = await gapLevels(db, id), changed = new Set();
  for (const [topic, g] of rows) if (takeOffDismissed(g, lesson, { goes: (x) => x >= at, own: topic.startsWith(`${lesson}#`), t: now, gapLevel: levels.get(topic) })) changed.add(topic);
  await db.query(
    `update lesson_checks set checked_at = case when checked_at < $3 then checked_at end, checked_why = case when checked_at < $3 then checked_why end, save_no = case when checked_at < $3 then save_no end,
        counted_at = case when counted_at < $3 then counted_at end where student_id = $1 and lesson_id = $2 and (checked_at >= $3 or counted_at >= $3)`, [id, lesson, date(at)]);
  await db.query("delete from lesson_checks where student_id = $1 and lesson_id = $2 and opened_at is null and counted_at is null", [id, lesson]);
  await db.query(
    `insert into lesson_checks as k (school_id, student_id, lesson_id, opened_at, counted_at, checked_at, checked_why, save_no) select app_school_id(), $1, $2, $3, $4, $5, $6, $7 where $3::timestamptz is not null or $4::timestamptz is not null
     on conflict (student_id, lesson_id) do update set opened_at = least(excluded.opened_at, k.opened_at), counted_at = case when excluded.opened_at is null or excluded.counted_at is not null then coalesce(excluded.counted_at, k.counted_at) end,
       checked_at = coalesce(excluded.checked_at, k.checked_at), checked_why = coalesce(excluded.checked_why, k.checked_why), save_no = case when excluded.checked_at is null then k.save_no else excluded.save_no end`,
    [id, lesson, kept?.opened_at, kept?.counted_at, kept?.checked_at, kept?.checked_why, kept?.save_no]);
  // a teacher's mark since then, given or rubbed out: their work is looked at again
  await db.query(
    `update lesson_checks set save_no = null where student_id = $1 and lesson_id = $2 and (exists (select 1 from marks m where m.student_id = $1 and upper(m.lesson_id) = $2 and m.at >= $3)
       or exists (select 1 from notepad_marking m where m.student_id = $1 and upper(m.lesson_id) = $2 and m.verdict_at >= $3))`, [id, lesson, date(at)]);
  if (kept?.absence) {
    await db.query("delete from absences where student_id = $1 and class_id = $2 and lesson_id = $3", [id, cls, lesson]);
    if (kept.absence.mark) await db.query("insert into absences (school_id, student_id, class_id, lesson_id, mark, by_staff_id, at) values (app_school_id(), $1, $2, $3, $4, (select s.id from staff s where s.id = $5), $6)", [id, cls, lesson, kept.absence.mark, kept.absence.by_staff_id, kept.absence.at]);
  }
  const topics = Object.entries(kept?.topics || {}), known = await topicsWithQuestions(db, topics.map(([topic]) => topic));
  for (const [topic, was] of topics) {
    const g = rows.get(topic) || newRow();
    if (was) putBackDismissed(g, was, { t: now, gapLevel: levels.get(topic), hasQuestions: known.has(topic) });
    else if (nothingLeft(g)) { await db.query("delete from gap where student_id = $1 and objective = $2", [id, topic]); changed.delete(topic); continue; }
    rows.set(topic, g); changed.add(topic);
  }
  for (const topic of changed) await saveRow(db, id, topic, rows.get(topic), now);
}
// a topic that only ever went on the list because of this, and has come off again: two lines in its history, and no answers
const nothingLeft = (g) => !g.listed && !g.s.n && !g.clearedAt && !g.removedAt && !Object.keys(g.held).length && g.s.hist.length <= 2;

// checked by somebody else while this waited for its turn: checking the same saved work again changes nothing
const check = (t, studentId, lesson, how) => quietly(t, studentId, lesson, null, async () => {
  const cur = (await t.db.query("select * from lesson_progress where student_id = $1 and lesson_id = $2", [studentId, lesson])).rows[0];
  await checkLesson(t, studentId, lesson, await copyOf(t, cur), { ...how, answeredAt: cur?.save_no ? Math.min(ms(cur.saved_at), how.at) : how.at });
});
async function settleRows(t, studentId, now) {
  const rows = await gapRows(t.db, studentId), levels = await gapLevels(t.db, studentId);
  const topics = [...rows.keys()], known = await topicsWithQuestions(t.db, topics), secure = await secureNow(t.db, studentId, topics);
  for (const [topic, g] of rows) {
    const gapLevel = levels.get(topic);
    if (!g.listed || !gapLevel) continue; // while it's off, the list waits too
    const was = JSON.stringify(g);
    if (g.waiting && known.has(topic)) arrive(g, { t: now, gapLevel, secure: secure.has(topic) });
    if (settleRow(g, { t: now, gapLevel })) await recordClear(t, studentId, topic, g, known.get(topic)?.title);
    if (JSON.stringify(g) !== was) await saveRow(t.db, studentId, topic, g, now);
  }
}
