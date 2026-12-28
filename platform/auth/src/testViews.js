// Unit tests, for staff (build step 4, part 5): a class's results, one student's attempts, and one attempt question by
// question. The rules on who may see whom are access.js's. Parents don't see unit tests, as today.
//
// A test that isn't finished is only ever "open", with when it started. Whether it's paused is never in a reply here: that
// would tell staff who has rest breaks (J, 25 Dec 2026).
import { Refused } from "./requests.js";
import { classToRead, studentToRead } from "./access.js";
import { settleChecks } from "./checks.js";
import { namesIn, aboutClass } from "./classes.js";
import { toClear } from "./gap.js";
import { groupOf } from "./testResults.js";
import { unitId, testId } from "./tests.js";

const staffOnly = (t) => { if (t.ctx.kind !== "staff") throw new Refused(403, "staff-only"); };
const n = (v) => (v === null ? null : Number(v)), percent = (r) => (Number(r.out_of) ? Math.round((Number(r.score) / Number(r.out_of)) * 100) : 0);
// a name for people to read, never the unit's id
const COLUMNS = "id, student_id, unit, coalesce(unit_name, (select coalesce(u.title, 'Unit ' || u.place) from units u where u.id = unit_tests.unit)) as unit_name, outcome, score, out_of, score_at_time_limit, seconds, calculator, steps, why_stopped, reached, answered, started_at, ended_at, (case when jsonb_typeof(details) = 'object' then details ->> 'questions' end)::int as questions";
// a test's subject: its unit's, or its class's if the unit isn't in the catalogue any more
const SUBJECT = "coalesce((select u.subject from units u where u.id = unit_tests.unit), (select c.subject from classes c where c.id = unit_tests.class_id), subject_for(unit_tests.student_id, unit_tests.unit))";
const latestName = (rows) => rows.findLast((r) => r.unit_name)?.unit_name || null;

// Staff: { cls, unit (or none: the last one with tests) } -> {
//   cls, units: [{ unit, name }] that anyone in the class has a test in, unit, taken: how many have finished one, attempts, stopped, average: percent, of each student's latest,
//   groups: { title: how many }, students: [{ id, name, group, toClear: topics still to clear in Mind the Gap, attempts, stopped, open: null or { startedAt }, best: { score, outOf, percent },
//   latest: { score, outOf, atLimit, seconds, at } }] }
// Everyone in the class now, with all their tests in its subject, whichever class they took them in (J, 25 Dec 2026).
export async function classView(t) {
  const { db, input } = t;
  const cls = await classToRead(t, input.cls), people = await namesIn(db, cls.id), ids = people.map((p) => p.id);
  await settleChecks(t, ids);
  const rows = (await db.query(`select ${COLUMNS} from unit_tests where student_id = any($1) and ${SUBJECT} = $2 order by ended_at, id`, [ids, cls.subject])).rows;
  const order = new Map((await db.query("select id from units order by year_group, place, id")).rows.map((r, i) => [r.id, i]));
  const units = [...Map.groupBy(rows, (r) => r.unit)].map(([unit, all]) => ({ unit, name: latestName(all) }))
    .sort((a, b) => (order.get(a.unit) ?? Infinity) - (order.get(b.unit) ?? Infinity) || a.unit.localeCompare(b.unit, "en", { numeric: true }));
  const unit = input.unit === undefined || input.unit === null ? units.at(-1)?.unit ?? null : unitId(input.unit), clear = await toClear(db, ids);
  const students = people.map((p) => {
    const mine = rows.filter((r) => r.student_id === p.id && r.unit === unit), done = mine.filter((r) => r.outcome === "finished"), last = done.at(-1), open = mine.find((r) => !r.ended_at);
    const best = done.length ? done.reduce((a, b) => (percent(b) > percent(a) ? b : a)) : null;
    return {
      ...p, group: done.length ? groupOf(done.map((r) => r.steps)) : null, toClear: clear.get(p.id)[cls.subject]?.[unit] || 0, attempts: done.length, stopped: mine.filter((r) => r.outcome === "stopped").length,
      open: open ? { startedAt: open.started_at } : null, best: best && { score: n(best.score), outOf: n(best.out_of), percent: percent(best) },
      latest: last ? { score: n(last.score), outOf: n(last.out_of), atLimit: n(last.score_at_time_limit), seconds: last.seconds, at: last.ended_at } : null,
    };
  });
  const taken = students.filter((s) => s.attempts), sum = (f) => students.reduce((a, s) => a + f(s), 0), groups = {};
  for (const s of taken) groups[s.group.title] = (groups[s.group.title] || 0) + 1;
  const mean = taken.length ? Math.round(taken.reduce((a, s) => a + (s.latest.outOf ? Math.round((s.latest.score / s.latest.outOf) * 100) : 0), 0) / taken.length) : null;
  return { cls: aboutClass(cls), units, unit, taken: taken.length, attempts: sum((s) => s.attempts), stopped: sum((s) => s.stopped), average: mean, groups, students };
}

// Staff: { student, unit (or none: every unit) } -> { student, tests, newest first: [
//   { test, unit, subject, name, state: "finished", attempt, score, outOf, atLimit, seconds, calculator, at } |
//   { state: "stopped", why, reached, questions, answered, seconds, at } | { state: "open", startedAt }] }
export async function student(t) {
  staffOnly(t);
  const { db, input } = t, st = await studentToRead(t, input.student), unit = input.unit === undefined || input.unit === null ? null : unitId(input.unit);
  const rows = (await db.query(`select ${COLUMNS}, ${SUBJECT} as subject from unit_tests where student_id = $1 and ($2::text is null or unit = $2) order by ended_at, id`, [st.id, unit])).rows, attempts = {};
  const tests = rows.map((r) => {
    const one = { test: r.id, unit: r.unit, subject: r.subject, name: r.unit_name };
    if (r.outcome === "finished") return { ...one, state: "finished", attempt: (attempts[r.unit] = (attempts[r.unit] || 0) + 1), score: n(r.score), outOf: n(r.out_of), atLimit: n(r.score_at_time_limit), seconds: r.seconds, calculator: !!r.calculator, at: r.ended_at };
    if (r.outcome === "stopped") return { ...one, state: "stopped", why: r.why_stopped, reached: r.reached, questions: r.questions, answered: r.answered, seconds: r.seconds, at: r.ended_at };
    return { ...one, state: "open", startedAt: r.started_at };
  });
  const when = (x) => x.at || x.startedAt;
  return { student: { id: st.id, name: st.name }, tests: tests.sort((a, b) => when(b) - when(a)) };
}

// Staff: { test } -> { student, test, unit, subject, name, score, outOf, at, questions: [{ lesson (null: more than one topic), level, shown: s | p | "", text, marks, got, put: [], right: [] }] }
export async function attempt(t) {
  staffOnly(t);
  const { db, input } = t, r = (await db.query(`select *, ${SUBJECT} as subject from unit_tests where id = $1 and outcome = 'finished'`, [testId(input.test)])).rows[0];
  const st = await studentToRead(t, r?.student_id); // the same answer for one that doesn't exist, isn't finished, or isn't theirs to see
  return {
    student: { id: st.id, name: st.name }, test: r.id, unit: r.unit, subject: r.subject, name: r.unit_name, score: n(r.score), outOf: n(r.out_of), at: r.ended_at,
    questions: (Array.isArray(r.details) ? r.details : []).map((x) => ({ lesson: x.l === "X" ? null : x.l, level: x.lv ?? null, shown: x.v || "", text: x.q ?? "", marks: x.m, got: x.got, put: x.a || [], right: x.r || [] })),
  };
}
