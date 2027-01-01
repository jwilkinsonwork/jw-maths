// Mind the Gap: the student's list, answering, and what staff see and change (build step 4, part 4). The rules are in
// gapRules.js, and what puts a topic on a list is in checks.js. The server chooses every question and marks every answer.
import { Refused } from "./requests.js";
import { classToRead, studentToRead, studentTaughtBy } from "./access.js";
import { lockStudent, settleChecks, gapRows, saveRow, recordClear, topicsWithQuestions } from "./checks.js";
import { namesIn, aboutClass, subjectsOf, pickSubject, levelsIn } from "./classes.js";
import { isCleared, step, pick, removeFromList, addHeld, heldFindings, newRow } from "./gapRules.js";
import { everyPartAnswered, isRight, rightAnswer } from "./gapMarking.js";
import { topicId } from "./strengths.js";
import { dismissals, openedBy } from "./due.js";

const levelOf = async (db, studentId, subject) => (await levelsIn(db, studentId, subject)).gap_level;
const subjectOf = async (db, studentId, topic) => (await db.query("select subject_for($1, $2) as id", [studentId, topic])).rows[0].id;
// this student's rows in one subject
async function rowsIn(db, studentId, subject) {
  const theirs = new Set((await db.query("select objective from gap where student_id = $1 and subject_for(student_id, objective) = $2", [studentId, subject])).rows.map((r) => r.objective));
  return new Map([...await gapRows(db, studentId)].filter(([topic]) => theirs.has(topic)));
}
const studentsOnly = (t) => { if (t.ctx.kind !== "student") throw new Refused(403, "students-only"); return t.ctx.personId; };

// the student's own: locked, brought up to date, and refused while it's off for them. In the topic's subject; with no topic,
// the subject asked for, or their first
async function mine(t, topic = null) {
  const id = studentsOnly(t);
  await lockStudent(t, id);
  await settleChecks(t, [id]);
  const subject = topic ? await subjectOf(t.db, id, topic) : pickSubject(await subjectsOf(t.db, id), t.input.subject);
  return { id, subject, gapLevel: await levelOf(t.db, id, subject), rows: await rowsIn(t.db, id, subject) };
}

const show = (topic, g, gapLevel, info) => ({
  topic, lesson: topic.split("#")[0], title: info?.title ?? null, level: g.level, reached: g.reached, run: g.s.run, cleared: isCleared(g, gapLevel),
  answered: g.s.n, right: g.s.ok, preview: info?.preview ?? [], addedAt: new Date(g.addedAt),
});

// { student (staff only), subject (or none: their first) } -> one subject's list:
//   { subject, subjects: [{ id, name, level, off, total }], level, off, total, topics: [{ topic, lesson, title, level, reached, run, cleared, answered, right, preview, addedAt, why }] }
//   subjects: every subject they have, with the same three for each, so the page can offer the others.
//   total: topics still to clear. A cleared one stays in topics until the student removes it.
//   why: what put it there, [{ why, lesson, at }], so they know what to fix (J, 25 Dec 2026): exit-wrong and MA-Y8-U5-L3, say.
//   off: Mind the Gap is switched off for them. The student then sees nothing; staff still see the list, which is paused.
//   A parent sees their child's list exactly as the child does, and can't change anything (J, 25 Dec 2026).
//   Staff also get hidden: weak topics in units with no questions yet.
export async function list(t) {
  const { ctx, db, input } = t;
  const st = await studentToRead(t, input.student), staff = ctx.kind === "staff";
  await settleChecks(t, [st.id]);
  const all = await subjectsOf(db, st.id), subject = pickSubject(all, input.subject), totals = await toClear(db, [st.id]);
  const subjects = [];
  for (const s of all) { const l = await levelOf(db, st.id, s.id); subjects.push({ ...s, level: l, off: !l, total: sum(totals.get(st.id)[s.id]) }); }
  const { level } = subjects.find((s) => s.id === subject);
  if (!level && !staff) return { subject, subjects, level, off: true, total: 0, topics: [] };
  const rows = [...await rowsIn(db, st.id, subject)].filter(([, g]) => g.listed), info = await topicsWithQuestions(db, rows.map(([topic]) => topic));
  const why = (g) => Object.entries(g.reasons).map(([k, r]) => ({ why: k, lesson: r?.lesson ?? null, at: r?.at ? new Date(r.at) : null }));
  const shown = rows.filter(([, g]) => !g.waiting).map(([topic, g]) => ({ ...show(topic, g, level, info.get(topic)), why: why(g) }));
  return {
    ...(staff && { student: { id: st.id, name: st.name } }), subject, subjects, level, off: !level, total: shown.filter((x) => !x.cleared).length, topics: shown,
    ...(staff && { hidden: rows.filter(([, g]) => g.waiting).map(([topic, g]) => ({ topic, addedAt: new Date(g.addedAt), why: why(g) })) }),
  };
}

// topics still to clear, by subject and unit: Map(student id -> { maths: { U5: 3 } }). None in a subject while Mind the Gap is off for them there
const sum = (units) => Object.values(units || {}).reduce((a, b) => a + b, 0);
export async function toClear(db, studentIds) {
  const out = new Map(studentIds.map((id) => [id, {}]));
  const rows = (await db.query(
    `select g.student_id as id, coalesce(q.unit, '') as unit, subject_for(g.student_id, g.objective) as subject, count(*)::int as n from gap g left join gap_topics q on q.id = g.objective
       cross join lateral (select gap_level_for(g.student_id, g.objective) as gap_level offset 0) st
      where g.student_id = any($1) and st.gap_level > 0 and g.in_list and not g.waiting and g.reached < st.gap_level group by 1, 2, 3`, [studentIds])).rows;
  for (const r of rows) (out.get(r.id)[r.subject] ||= {})[r.unit] = r.n;
  return out;
}

const question = (topic, info, q, more) => ({ topic, lesson: topic.split("#")[0], title: info.title, question: q.id, level: q.level, text: q.question, svg: q.svg, parts: q.parts.map(({ t, l, o }) => ({ t, l: l || "", ...(o && { o }) })), ...more });
const anyOf = (l) => l[Math.floor(Math.random() * l.length)];

// Students: { topic } for one topic, or nothing (or { subject }) for a mixture of every topic on one subject's list -> the next question:
//   { topic, lesson, title, question (its id), level, text, svg, parts: [{ t, l, o }], run, recorded }. The answers aren't sent.
// They get the same question for a topic until they've answered it. With nothing on the list: questions from lessons they've
// worked on, at their Mind the Gap level, that aren't recorded (question: null if there are none). Not from one they've only opened
// by mistake, before it was marked "Don't count it".
export async function next(t) {
  const { db, input } = t;
  const asked = input.topic === undefined || input.topic === null ? null : topicId(input.topic);
  const { id, subject, gapLevel, rows } = await mine(t, asked);
  if (!gapLevel) throw new Refused(403, "off");
  const on = [...rows].filter(([, g]) => g.listed && !g.waiting).map(([topic]) => topic);
  if (asked && !on.includes(asked)) throw new Refused(404, "not-on-list");
  if (!on.length) {
    const gone = [...(await dismissals(db, [id])).keys()].map((k) => k.slice(id.length + 1)), since = (await openedBy(db, [id], gone)).map((r) => r.lesson_id);
    const from = (await db.query(
      `select q.id from gap_topics q join units u on u.id = q.unit where u.subject = $2 and lower(q.lesson_id) in (select lower(lesson_id) from lesson_checks where student_id = $1 and opened_at is not null union select lower(lesson_id) from handins where student_id = $1) and upper(q.lesson_id) <> all($3)`, [id, subject, gone.filter((l) => !since.includes(l))])).rows;
    if (!from.length) return { question: null };
    const topic = anyOf(from).id, q = await questionAt(db, topic, gapLevel, null);
    return question(topic, (await topicsWithQuestions(db, [topic])).get(topic), q, { run: null, recorded: false });
  }
  const topic = asked || anyOf(on), g = rows.get(topic), info = (await topicsWithQuestions(db, [topic])).get(topic);
  let q = g.question && (await db.query("select * from gap_questions where topic_id = $1 and id = $2 and level = $3", [topic, g.question, g.level])).rows[0];
  if (!q) {
    q = await questionAt(db, topic, g.level, g, info.slots);
    g.question = q.id;
    await saveRow(db, id, topic, g, t.now());
  }
  return question(topic, info, q, { run: g.s.run, recorded: true });
}
async function questionAt(db, topic, level, g, slots) {
  const all = (await db.query("select id, type from gap_questions where topic_id = $1 and level = $2 order by id", [topic, level])).rows;
  return (await db.query("select * from gap_questions where topic_id = $1 and id = $2", [topic, pick(g, all, slots).id])).rows[0];
}

// Students: { topic, question, answers: [one for each part: text, true/false for yes or no, a place in the options] } ->
//   { right, answers and how (when it's wrong: the right answers, and how to do it), run, level, reached, up: the level just reached or null,
//     down: back to Emerging, cleared, status: the strengths record's words when this clears the topic }
// Marked here, whatever the page says. The same answer sent twice (a lost reply) counts once.
export async function answer(t) {
  const { db, input } = t;
  const topic = topicId(input.topic);
  const { id, gapLevel, rows } = await mine(t, topic);
  if (!gapLevel) throw new Refused(403, "off");
  const g = rows.get(topic), recorded = !!g?.listed && !g.waiting;
  if (recorded && g.question !== input.question) {
    if (g.s.last && g.s.last.question === input.question) return g.s.last.result;
    throw new Refused(409, "another-question"); // not the one they were given: the page asks for the next
  }
  const q = typeof input.question !== "string" ? null : (await db.query("select * from gap_questions where topic_id = $1 and id = $2", [topic, input.question])).rows[0];
  if (!q) throw new Refused(404, "no-question");
  if (!everyPartAnswered(q.parts, input.answers)) throw new Refused(400, "unanswered");
  const right = isRight(q.parts, input.answers);
  const said = { right, ...(!right && { answers: q.parts.map(rightAnswer), answer: q.answer, how: q.how }) };
  if (!recorded) return { ...said, recorded: false };
  const out = step(g, q, right, { t: t.now(), gapLevel });
  const status = out.cleared ? await recordClear(t, id, topic, g, (await topicsWithQuestions(db, [topic])).get(topic).title) : null;
  const result = { ...said, recorded: true, run: g.s.run, level: g.level, reached: g.reached, up: out.up, down: out.down, cleared: isCleared(g, gapLevel), status };
  g.s.last = { question: q.id, result };
  await saveRow(db, id, topic, g, t.now());
  return result;
}

// Students: { topic } -> takes a topic they've cleared off their list
export async function remove(t) {
  const topic = topicId(t.input.topic);
  const { id, gapLevel, rows } = await mine(t, topic);
  if (!gapLevel) throw new Refused(403, "off");
  const g = rows.get(topic);
  if (!g || !g.listed) return { removed: true }; // a second press
  if (g.waiting || !isCleared(g, gapLevel)) throw new Refused(409, "not-cleared");
  removeFromList(g, t.now());
  await saveRow(t.db, id, topic, g, t.now());
  return { removed: true };
}

// Staff: { cls } -> each student in the class now, in the class's subject: { id, name, level (0: off), total (still to clear), cleared (still on the list), removed, hidden, flagged }
export async function classView(t) {
  const { db, input } = t;
  const cls = await classToRead(t, input.cls), people = await namesIn(db, cls.id), ids = people.map((p) => p.id);
  await settleChecks(t, ids);
  const rows = (await db.query(
    `with st as (select x.id, coalesce(v.gap_level, 2) as gap_level from unnest($1::text[]) as x (id) left join student_levels v on v.student_id = x.id and v.subject = $2)
     select st.id, st.gap_level as level,
            count(*) filter (where g.in_list and not g.waiting and not c.cleared)::int as total, count(*) filter (where g.in_list and not g.waiting and c.cleared)::int as cleared,
            count(*) filter (where not g.in_list and g.removed_at is not null)::int as removed, count(*) filter (where g.in_list and g.waiting)::int as hidden, count(*) filter (where exists (select 1 from jsonb_each(g.held) h where st.gap_level = 0 or h.key not like 'test:%' or (h.value ->> 'level')::int <= st.gap_level))::int as flagged
       from st left join gap g on g.student_id = st.id and subject_for(g.student_id, g.objective) = $2
       left join lateral (select case when st.gap_level > 0 then g.reached >= st.gap_level else coalesce((g.state ->> 'cleared')::boolean, false) end as cleared) c on true
      group by st.id, st.gap_level`, [ids, cls.subject])).rows;
  return { cls: aboutClass(cls), students: people.map((p) => { const { id, ...n } = rows.find((r) => r.id === p.id); return { ...p, ...n }; }) };
}

// Staff who teach them, and the school admin: { students: [ids], level: 0 off, 1 Emerging, 2 Expected, 3 Exceeding, subject }
//   subject: may be left out while none of them has more than one. -> { subject, level, students: [{ id, name, flagged: [topics flagged while it was off] }] }
export async function setLevel(t) {
  const { ctx, db, input } = t;
  const { level } = input;
  if (![0, 1, 2, 3].includes(level)) throw new Refused(400, "level");
  if (!Array.isArray(input.students) || !input.students.length || input.students.length > 200) throw new Refused(400, "students");
  const people = [];
  for (const id of [...new Set(input.students)].sort()) people.push(await studentTaughtBy(t, id));
  const theirs = [];
  for (const p of people) theirs.push(await subjectsOf(db, p.id));
  if (!input.subject && new Set(theirs.flat().map((s) => s.id)).size > 1) throw new Refused(400, "which-subject");
  const subject = pickSubject(theirs[0], input.subject);
  for (const s of theirs) pickSubject(s, subject);
  for (const p of people) {
    await lockStudent(t, p.id);
    await settleChecks(t, [p.id]); // what was due before this is checked at the level they had
    await db.query(
      `insert into student_levels (school_id, student_id, subject, gap_level, gap_level_set_by_staff_id, gap_level_set_at) values (app_school_id(), $1, $5, $2, $3, $4)
       on conflict (student_id, subject) do update set gap_level = excluded.gap_level, gap_level_set_by_staff_id = excluded.gap_level_set_by_staff_id, gap_level_set_by_label = null, gap_level_set_at = excluded.gap_level_set_at`,
      [p.id, level, ctx.personId, new Date(t.now()), subject]);
  }
  await settleChecks(t, people.map((p) => p.id));
  const students = [];
  for (const p of people) students.push({ ...p, flagged: await flaggedFor(db, p.id, subject) });
  return { subject, level, students };
}

async function flaggedFor(db, studentId, subject) {
  const level = await levelOf(db, studentId, subject);
  const held = [...await rowsIn(db, studentId, subject)].map(([topic, g]) => [topic, heldFindings(g, level)]).filter(([, h]) => h.length);
  const titles = new Map((await db.query("select objective, title from mastery where student_id = $1 and objective = any($2)", [studentId, held.map(([topic]) => topic)])).rows.map((r) => [r.objective, r.title]));
  const info = await topicsWithQuestions(db, held.map(([topic]) => topic));
  return held.map(([topic, h]) => ({
    topic, title: info.get(topic)?.title ?? titles.get(topic) ?? null, why: h.map(({ why, reason }) => ({ why, lesson: reason.lesson, at: new Date(reason.at) })),
  }));
}

// Staff who teach them, and the school admin: { student, subject (or none: their first) } -> { student, subject, level, flagged: [{ topic, title, why }] }: the topics
// flagged while Mind the Gap was off for them. They're not on the list until somebody adds them.
export async function flagged(t) {
  const st = await studentTaughtBy(t, t.input.student);
  await settleChecks(t, [st.id]);
  const subject = pickSubject(await subjectsOf(t.db, st.id), t.input.subject);
  return { student: st, subject, level: await levelOf(t.db, st.id, subject), flagged: await flaggedFor(t.db, st.id, subject) };
}
// { student, topics: [ids], all in one subject } -> puts those on the student's list, and gives what's left in it
export async function addFlagged(t) {
  const { db, input } = t;
  const st = await studentTaughtBy(t, input.student);
  if (!Array.isArray(input.topics) || !input.topics.length || input.topics.length > 200) throw new Refused(400, "topics");
  const topics = [...new Set(input.topics.map(topicId))];
  await lockStudent(t, st.id);
  await settleChecks(t, [st.id]);
  const subject = await subjectOf(db, st.id, topics[0]), gapLevel = await levelOf(db, st.id, subject);
  if (!gapLevel) throw new Refused(409, "off");
  const rows = await rowsIn(db, st.id, subject), info = await topicsWithQuestions(db, topics);
  const added = [];
  for (const topic of topics) {
    const g = rows.get(topic) || newRow();
    if (!addHeld(g, { t: t.now(), gapLevel, hasQuestions: info.has(topic) })) continue;
    await saveRow(db, st.id, topic, g, t.now());
    added.push(topic);
  }
  return { student: st, subject, added, flagged: await flaggedFor(db, st.id, subject) };
}
