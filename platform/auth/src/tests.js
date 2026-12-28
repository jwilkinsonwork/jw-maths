// Unit tests, for the student taking one (build step 4, part 5). Decisions: platform/DECISIONS.md, "How part 5 works".
// The server picks the questions, marks the answers and keeps the test while it's being taken. The page is never sent an
// answer, or an id that could lead to one, before the test is handed in. Staff's side is in testViews.js.
//
// A test is running until it's handed in (finished) or they leave it (stopped: no score, and it feeds neither record). For a
// student in the Rest breaks group, leaving pauses it instead. That one fact about them is read here, when it's needed, and
// is told only to their own test page (J, 25 Dec 2026).
//
// page: which open page is taking the test, a random id the page makes. Every reply about a test has its state:
//   running, paused, finished, stopped (with why), or elsewhere: another page has taken it over.
import { Refused } from "./requests.js";
import { UNIT } from "./lessonIds.js";
import { lockStudent, settleChecks, recordTest } from "./checks.js";
import { toClear } from "./gap.js";
import { PLAN, LIMIT, CALCULATOR_YEAR, LEVEL_NAMES, lessonsFor, listedId, buildTest, planningPair } from "./testBuild.js";
import { boxesOf, markQuestion, rightAnswer } from "./testMarking.js";
import { markTest, detailsOf, stepsOf, reviewOf, byLesson, groupOf, reachedIn } from "./testResults.js";

// why a test stopped, as staff see it: today's words, and one new one
const LEFT = {
  away: "Left the page (another tab or app, minimised, or the lid closed)", "full-screen": "Left full screen", narrow: "Made the window smaller (split screen)",
  closed: "Closed or refreshed the page", left: "Left the test page",
};
const NEW_TEST = "Started a new test";

const studentsOnly = (t) => { if (t.ctx.kind !== "student") throw new Refused(403, "students-only"); return t.ctx.personId; };
export function unitId(v) {
  const id = typeof v === "string" ? v.trim().toUpperCase() : "";
  if (!UNIT.test(id)) throw new Refused(400, "unit");
  return id;
}
export const testId = (v) => { if (typeof v !== "string" || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v)) throw new Refused(400, "test"); return v.toLowerCase(); };
const pageId = (v) => { if (typeof v !== "string" || !/^[\w-]{16,64}$/.test(v)) throw new Refused(400, "page"); return v; };

// ---------- the student, and the lessons they've had ----------

// In each of their classes, the lessons that are on that class's pages, in the class's subject
async function about(db, id) {
  const s = (await db.query(
    `select exists (select 1 from student_groups g where g.student_id = $1 and lower(g.group_name) = 'rest breaks') as rest, (select value from settings where scope = 'school' and key = 'lessons') as list`, [id])).rows[0];
  const classes = (await db.query(
    `select c.id, c.name, c.year_group as year, c.subject from class_students m join classes c on c.id = m.class_id join subjects s on s.id = c.subject
      where m.student_id = $1 order by s.place, m.joined desc, c.id`, [id])).rows;
  const named = Array.isArray(s.list) ? [...new Set(s.list.map(listedId).filter(Boolean))] : [];
  const known = new Map((await db.query("select lesson_id, unit from lesson_info where lesson_id = any($1) and version is not null", [named])).rows.map((r) => [r.lesson_id, r.unit]));
  // a unit has a test once questions from one of their lessons have been loaded
  const asked = new Map((await db.query("select distinct lesson_id, unit from test_questions where lesson_id = any($1)", [named])).rows.map((r) => [r.lesson_id, r.unit]));
  const all = new Map((await db.query("select id, subject, title, place from units")).rows.map((u) => [u.id, u])), units = new Map();
  for (const c of classes.length ? classes : [null]) {
    for (const l of lessonsFor(s.list, c, known)) {
      const u = all.get(known.get(l) ?? asked.get(l));
      if (!u || (c && u.subject !== c.subject)) continue;
      if (!units.has(u.id)) units.set(u.id, { unit: u.id, subject: u.subject, name: u.title || `Unit ${u.place}`, classId: c?.id ?? null, lessons: new Set() });
      units.get(u.id).lessons.add(l);
    }
  }
  return {
    rest: s.rest, choose: classes.some((c) => (c.year || 0) >= CALCULATOR_YEAR),
    units: [...units.values()].map((u) => ({ ...u, lessons: [...u.lessons], asked: [...u.lessons].filter((l) => asked.has(l)) })).filter((u) => u.asked.length),
  };
}
const unitFor = (me, unit) => { const u = me.units.find((x) => x.unit === unit); if (!u) throw new Refused(404, "no-unit"); return u; };

const openTests = async (db, id) => (await db.query("select * from unit_tests where student_id = $1 and outcome in ('running', 'paused') order by id for update", [id])).rows;
// a paused test whose student is no longer allowed rest breaks: it stopped when they left it, as today
const settlePaused = (db, id, rest) => (rest ? null : db.query("update unit_tests set outcome = 'stopped', ended_at = saved_at where student_id = $1 and outcome = 'paused'", [id]));

// ---------- the student's unit tests page ----------

// Students: -> { questions: 15, minutes: 30, calculatorChoice, restBreaks, units: [{ unit, subject, name, lessons: how many, attempts, best, latest: { score, outOf, at },
//   group: { group, title, text, stepped, plain, step }, toClear: topics to work on in Mind the Gap, open: null or { test, state, seconds } }] }
// open: a test that's not finished. If the page has it, it was closed: it says so with /test/leave. If it hasn't, it's on another
// computer: a student with rest breaks can carry on here; for anyone else, starting a new one stops it.
export async function units(t) {
  const { db } = t, id = studentsOnly(t);
  await settleChecks(t, [id]);
  const me = await about(db, id);
  await settlePaused(db, id, me.rest);
  const rows = (await db.query("select id, unit, outcome, score, out_of, seconds, steps, ended_at from unit_tests where student_id = $1 and outcome <> 'stopped' order by ended_at, id", [id])).rows;
  const clear = (await toClear(db, [id])).get(id);
  return {
    questions: Object.values(PLAN).reduce((a, b) => a + b, 0), minutes: LIMIT / 60, calculatorChoice: me.choose, restBreaks: me.rest,
    units: me.units.map((u) => {
      const mine = rows.filter((r) => r.unit === u.unit), done = mine.filter((r) => r.outcome === "finished"), open = mine.find((r) => r.outcome !== "finished"), last = done.at(-1);
      return {
        unit: u.unit, subject: u.subject, name: u.name, lessons: u.lessons.length, attempts: done.length, best: last ? Math.max(...done.map((r) => Number(r.score))) : null,
        latest: last ? { score: Number(last.score), outOf: Number(last.out_of), at: last.ended_at } : null, group: groupOf(done.map((r) => r.steps)),
        toClear: clear[u.subject]?.[u.unit] || 0, open: open ? { test: open.id, state: open.outcome, seconds: open.seconds } : null,
      };
    }),
  };
}

// ---------- taking a test ----------

// what the page needs to show a test: no answers, no ids of questions, nothing about how a question is marked but its marks
const taking = (r, me) => ({
  state: "running", test: r.id, unit: r.unit, name: r.unit_name, calculator: r.calculator, restBreaks: me.rest, minutes: LIMIT / 60, seconds: r.seconds,
  outOf: r.questions.reduce((n, q) => n + q.marks, 0), answers: r.answers,
  questions: r.questions.map((q) => ({
    text: q.content.text, svg: q.content.svg, marks: q.marks, level: LEVEL_NAMES[q.level], steps: q.shown === "s", parts: boxesOf(q).map(({ t, l, o }) => ({ t, l: l || "", ...(o && { o }) })),
  })),
});

// Students: { unit, page, calculator: true or false (from Year 10; ignored before) } -> the test, as taking() gives it.
// It opens at once, so any test they had running stops ("Started a new test"), or pauses if they have rest breaks. With a test
// still open in this unit, a student with rest breaks has to carry on with it: 409 carry-on. The same page asking twice (a
// lost reply) gets the same test.
export async function start(t) {
  const { db, input } = t, id = studentsOnly(t), unit = unitId(input.unit), page = pageId(input.page), now = new Date(t.now());
  await lockStudent(t, id);
  const me = await about(db, id), same = (await db.query("select * from unit_tests where student_id = $1 and page = $2", [id, page])).rows[0];
  if (same) {
    if (same.outcome === "running" && same.unit === unit) return taking(same, me);
    throw new Refused(409, same.outcome);
  }
  const u = unitFor(me, unit);
  await settlePaused(db, id, me.rest);
  const open = await openTests(db, id);
  if (me.rest && open.some((r) => r.unit === unit)) throw new Refused(409, "carry-on");
  for (const r of open) if (r.outcome === "running") await leaveTest(db, r, { why: NEW_TEST, rest: me.rest, now });

  const bank = (await db.query("select id, kind, lesson_id, needs, level, marks, skill, worded, cross_topic, stepped, calculator from test_questions where unit = $1 order by place", [unit])).rows;
  const calculator = me.choose && input.calculator === true;
  const picked = buildTest(bank, u.asked, { calculator, ...await history(db, id, unit) });
  if (!picked.length) throw new Refused(404, "no-unit");
  const full = new Map((await db.query("select * from test_questions where id = any($1)", [picked.map((p) => p.id)])).rows.map((q) => [q.id, q]));
  const questions = picked.map(({ id: qid, shown }) => { const q = full.get(qid); return { id: qid, kind: q.kind, lesson: q.lesson_id, lo: q.lo, level: q.level, marks: q.marks, shown, content: q.content }; });
  const r = (await db.query(
    `insert into unit_tests (school_id, student_id, class_id, unit, unit_name, outcome, calculator, page, questions, answers, seconds, started_at, saved_at)
     values (app_school_id(), $1, $2, $3, $4, 'running', $5, $6, $7, $8, 0, $9, $9) returning *`,
    [id, u.classId, unit, u.name, calculator, page, JSON.stringify(questions), JSON.stringify(questions.map(() => [])), now])).rows[0];
  return taking(r, me);
}
// what their last two tests in the unit asked (stopped ones too), and how each kind with steps was last shown
async function history(db, id, unit) {
  const rows = (await db.query(
    "select outcome, steps, jsonb_path_query_array(questions, '$[*].kind') as kinds from unit_tests where student_id = $1 and unit = $2 and outcome in ('finished', 'stopped') order by ended_at, id", [id, unit])).rows;
  const shownLast = {};
  for (const r of rows) if (r.outcome === "finished") for (const [, shown, , , kind] of r.steps || []) if (shown) shownLast[kind] = shown;
  return { recent: new Set(rows.slice(-2).flatMap((r) => r.kinds || (r.steps || []).map((s) => s[4]))), shownLast };
}

// their own test, to change it: { row, me } or { state } if there's nothing this page can do to it
async function mine(t) {
  const { db, input } = t, id = studentsOnly(t), test = testId(input.test), page = pageId(input.page);
  await lockStudent(t, id);
  const row = (await db.query("select * from unit_tests where id = $1 and student_id = $2 and questions is not null for update", [test, id])).rows[0];
  if (!row) throw new Refused(404, "no-test");
  return { id, row, page, here: row.page === page };
}
const stateOf = (r, here = true) => (["finished", "stopped"].includes(r.outcome) || here ? { state: r.outcome, ...(r.outcome === "stopped" && { why: r.why_stopped }) } : { state: "elsewhere" });

// one answer for each box: text, true or false, or a place in the options. Anything else is no answer.
function tidy(answers, questions) {
  if (!Array.isArray(answers) || answers.length !== questions.length) throw new Refused(400, "answers");
  const one = (v) => (typeof v === "string" ? v.replaceAll("\0", "").toWellFormed().trim().slice(0, 100) : typeof v === "boolean" || Number.isFinite(v) ? v : null);
  return answers.map((a, i) => (Array.isArray(a) && a.length ? boxesOf(questions[i]).map((_, j) => one(a[j])) : []));
}
// What the page says the clock's on: never less than at the last save, or more than the time since the test started. The
// page's own clock is used because it goes on when the wifi doesn't.
const clock = (row, said, now, otherwise) => {
  const since = Math.floor((now - row.started_at) / 1000), v = typeof said === "number" && Number.isFinite(said) ? Math.round(said) : otherwise;
  return Math.max(row.seconds, Math.min(v, since));
};
// what's changed since the last save: { answers, seconds, limit: the answers when 30 minutes were up, or null }
function progress(row, input, now, otherwise = row.seconds) {
  const answers = input.answers === undefined || input.answers === null ? row.answers : tidy(input.answers, row.questions), seconds = clock(row, input.seconds, now, otherwise);
  // the page says what they were. If it doesn't, they're what was last saved before then
  const limit = row.answers_at_limit || (seconds < LIMIT ? null : Array.isArray(input.atLimit) ? tidy(input.atLimit, row.questions) : row.seconds < LIMIT ? row.answers : answers);
  return { answers, seconds, limit };
}
const running = (row, now) => row.seconds + Math.max(0, Math.floor((now - row.saved_at) / 1000));
const store = (v) => (v === null ? null : JSON.stringify(v));

// Students: { test, page, no: the page's count of its saves, answers: [[one for each box] for each question], seconds,
//   atLimit: the answers when 30 minutes were up (once they are) } -> { state, saved, seconds }
// The page saves every few seconds and after each answer. One that arrives after a newer one is left out.
export async function save(t) {
  const { db, input } = t, now = t.now(), { row, here } = await mine(t);
  if (!here || row.outcome !== "running") return stateOf(row, here);
  if (!Number.isSafeInteger(input.no) || input.no < 1) throw new Refused(400, "no");
  if (input.no <= row.save_no) return { state: "running", saved: false, seconds: row.seconds };
  const p = progress(row, input, now, running(row, now));
  await db.query("update unit_tests set answers = $2, seconds = $3, answers_at_limit = $4, save_no = $5, saved_at = $6 where id = $1", [row.id, store(p.answers), p.seconds, store(p.limit), Math.min(input.no, 2147483647), new Date(now)]);
  return { state: "running", saved: true, seconds: p.seconds };
}

// Something that happened offline is dated by the device's own time only if that falls between the test's start and when it
// arrives here. Otherwise the device's clock is wrong, so it's when it arrived (J, 25 Dec 2026).
const happenedAt = (row, at, now) => (typeof at === "number" && Number.isFinite(at) && at >= row.started_at.getTime() && at <= now ? at : now);

async function leaveTest(db, row, { why, rest, now, p = { answers: row.answers, seconds: row.seconds, limit: row.answers_at_limit } }) {
  const { reached, answered } = reachedIn(p.answers);
  return (await db.query(
    `update unit_tests set outcome = $2::text, why_stopped = $3, reached = $4, answered = $5, details = $6, answers = $7, seconds = $8, answers_at_limit = $9, saved_at = $10::timestamptz, ended_at = case when $2::text = 'stopped' then $10::timestamptz end
      where id = $1 returning *`, [row.id, rest ? "paused" : "stopped", why, reached, answered, JSON.stringify({ questions: row.questions.length }), store(p.answers), p.seconds, store(p.limit), new Date(now)])).rows[0];
}
// Students: { test, page, reason: away | full-screen | narrow | closed | left, answers, seconds, atLimit, at: the device's time, if this was
//   kept to send later } -> { state: "stopped" with why, or "paused", seconds }
// Whether they have rest breaks is looked at now, the moment they leave.
export async function leave(t) {
  const { db, input } = t, now = t.now(), { id, row, here } = await mine(t);
  if (!Object.hasOwn(LEFT, input.reason)) throw new Refused(400, "reason");
  if (!here || row.outcome !== "running") return { ...stateOf(row, here), seconds: row.seconds };
  const rest = (await about(db, id)).rest;
  const r = await leaveTest(db, row, { why: LEFT[input.reason], rest, now: happenedAt(row, input.at, now), p: progress(row, input, now) });
  return { ...stateOf(r), seconds: r.seconds };
}

// Students with rest breaks: { test, page: a new one, or the page's own if it's the one that left } -> the test, as start gives it, with
// what they'd answered. On any computer; the page that had it can't save to it any more. The clock starts from where it stopped.
export async function carryOn(t) {
  const { db, input } = t, now = t.now(), id = studentsOnly(t);
  await lockStudent(t, id);
  const me = await about(db, id);
  await settlePaused(db, id, me.rest);
  const { row, page, here } = await mine(t);
  if (["finished", "stopped"].includes(row.outcome)) return stateOf(row);
  if (row.outcome === "running" && here) return taking(row, me); // asked twice
  if (!me.rest) throw new Refused(403, "no-rest-breaks");
  for (const r of await openTests(db, id)) if (r.id !== row.id && r.outcome === "running") await leaveTest(db, r, { why: LEFT.left, rest: true, now });
  // the page that left may have carried on without the wifi, so its clock can be ahead
  const seconds = here ? clock(row, input.seconds, now, row.seconds) : row.seconds;
  const r = (await db.query(
    "update unit_tests set outcome = 'running', page = $2, save_no = case when page = $2 then save_no else 0 end, seconds = $3, saved_at = $4, why_stopped = null, reached = null, answered = null, details = null where id = $1 returning *",
    [row.id, page, seconds, new Date(now)])).rows[0];
  return taking(r, me);
}

// Students: { test, page, answers, seconds, atLimit, at: the device's time, if it was handed in offline and kept to send } ->
//   { state: "finished", test, unit, name, score, outOf, atLimit, over: they took more than 30 minutes, seconds, attempt, group, lessons: [{ lesson, title, got, of }], questions }
//   questions: what they put, what was right, and how to do any they got wrong (testResults.js, reviewOf)
// Sent twice (a lost reply), it counts once and gives the same marks. A test that was paused, and carried on without the
// wifi, can be handed in. So can one that stopped only because they started another, if they'd handed it in before that.
export async function handIn(t) {
  const { db, input } = t, now = t.now(), { id, row, here } = await mine(t);
  if (!here) return stateOf(row, here);
  if (row.outcome === "finished") return resultsOf(db, id, row);
  const at = happenedAt(row, input.at, now);
  if (row.outcome === "stopped" && !(row.why_stopped === NEW_TEST && at < row.ended_at.getTime())) return stateOf(row);
  if (input.answers === undefined) throw new Refused(400, "answers");
  const p = progress(row, input, now, row.outcome === "running" ? running(row, at) : row.seconds);
  const done = { ...row, answers: p.answers, answers_at_limit: p.limit, seconds: p.seconds }, m = markTest(done);
  const r = (await db.query(
    `update unit_tests set outcome = 'finished', answers = $2, answers_at_limit = $3, seconds = $4, score = $5, out_of = $6, score_at_time_limit = $7, details = $8, steps = $9, ended_at = $10, arrived_at = $11,
       saved_at = $11, why_stopped = null, reached = null, answered = null where id = $1 returning *`,
    [row.id, store(p.answers), store(p.limit), p.seconds, m.score, m.outOf, Math.min(m.score, m.atLimit), JSON.stringify(detailsOf(row.questions, p.answers, m.marked)), JSON.stringify(stepsOf(row.questions, m.marked)), new Date(at), new Date(now)])).rows[0];
  await recordTest(t, id, row.id);
  return resultsOf(db, id, r);
}
async function resultsOf(db, id, r) {
  const m = markTest(r), all = (await db.query("select id, steps from unit_tests where student_id = $1 and unit = $2 and outcome = 'finished' order by ended_at, id", [id, r.unit])).rows;
  const known = (await db.query("select lesson_id as id, title, place from lesson_info where lesson_id = any($1)", [r.questions.map((q) => q.lesson)])).rows;
  const lessons = byLesson(r.questions, m.marked, new Map(known.map((l) => [l.id, l.place]))), titles = new Map(known.map((l) => [l.id, l.title]));
  return {
    state: "finished", test: r.id, unit: r.unit, name: r.unit_name, score: m.score, outOf: m.outOf, atLimit: m.atLimit, over: m.over, seconds: r.seconds, attempt: all.findIndex((x) => x.id === r.id) + 1,
    group: groupOf(all.map((x) => x.steps)), lessons: lessons.map((l) => ({ ...l, title: titles.get(l.lesson) ?? null })), questions: reviewOf(r.questions, r.answers, m.marked),
  };
}

// ---------- practise planning: a question with its steps, then the same kind with new numbers and no steps. Not recorded ----------

const showSteps = (steps) => steps.map((p) => ({ l: p.l || "", answer: String(rightAnswer(p)) }));
const asked = (q, shown) => { const c = q.content; return { question: q.id, text: c.text, svg: c.svg, parts: (shown === "s" ? c.steps : c.parts).map(({ t, l, o }) => ({ t, l: l || "", ...(o && { o }) })) }; };

// Students: { unit, last: the kind they've just had } -> { kind, withSteps: { question, text, svg, parts }, alone: the same }, or { kind: null }
// if none of the lessons they've had has questions with steps
export async function planning(t) {
  const { db, input } = t, id = studentsOnly(t), unit = unitId(input.unit), u = unitFor(await about(db, id), unit);
  const bank = (await db.query(
    `select id, kind, lesson_id, needs, level, skill, worded, cross_topic, stepped, calculator, content ->> 'text' as text,
            (select string_agg(regexp_replace(s.p ->> 'l', '[£0-9.,]+', '#', 'g'), '|' order by s.n) from jsonb_array_elements(content -> 'steps') with ordinality as s (p, n)) as shape
       from test_questions where unit = $1 and level > 1 and stepped order by place`, [unit])).rows;
  const steps = (await db.query("select steps from unit_tests where student_id = $1 and unit = $2 and outcome = 'finished'", [id, unit])).rows.flatMap((r) => r.steps || []);
  const pair = planningPair(bank, u.asked, { missed: new Set(steps.filter((s) => s[1] === "p" && !s[2]).map((s) => s[4])), last: typeof input.last === "string" ? input.last : null });
  if (!pair) return { kind: null };
  const full = new Map((await db.query("select * from test_questions where id = any($1)", [Object.values(pair)])).rows.map((q) => [q.id, q]));
  return { kind: full.get(pair.alone).kind, withSteps: asked(full.get(pair.withSteps), "s"), alone: asked(full.get(pair.alone), "p") };
}
// Students: { question, answers, steps: true for the one with its steps, show: true to be shown it (a second wrong try) } ->
//   with steps: { right, steps: [{ l, answer, right }] }. Alone: { right }, and with show, { right, answer, steps: [{ l, answer }] }
export async function planningCheck(t) {
  const { db, input } = t;
  studentsOnly(t);
  const row = typeof input.question !== "string" ? null : (await db.query("select * from test_questions where id = $1 and stepped", [input.question])).rows[0];
  if (!row) throw new Refused(404, "no-question");
  const shown = input.steps === true ? "s" : "p", q = { marks: row.marks, shown, content: row.content }, [answers] = tidy([input.answers], [q]);
  const m = markQuestion(q, answers), right = m.got === q.marks, steps = showSteps(q.content.steps);
  if (shown === "s") return { right, steps: steps.map((s, i) => ({ ...s, right: m.right[i] || (m.followed && i === steps.length - 1) })) };
  return { right, ...(!right && input.show === true && { answer: String(rightAnswer(q.content.parts[0])), steps }) };
}
