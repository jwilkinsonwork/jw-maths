// Mind the Gap: the student's list, answering, and what staff see and change (build step 4, part 4). The rules are in
// gapRules.js, and what puts a topic on a list is in checks.js. The server chooses every question and marks every answer.
import { Refused } from "./requests.js";
import { classToRead, studentToRead, studentTaughtBy } from "./access.js";
import { lockStudent, settleChecks, gapRows, saveRow, recordClear, topicsWithQuestions } from "./checks.js";
import { isCleared, step, pick, removeFromList, addHeld, heldFindings, newRow } from "./gapRules.js";
import { everyPartAnswered, isRight, rightAnswer } from "./gapMarking.js";
import { inClass, topicId } from "./strengths.js";

const levelOf = async (db, studentId) => (await db.query("select gap_level from students where id = $1", [studentId])).rows[0].gap_level;
const studentsOnly = (t) => { if (t.ctx.kind !== "student") throw new Refused(403, "students-only"); return t.ctx.personId; };

// the student's own: locked, brought up to date, and refused while it's off for them
async function mine(t) {
  const id = studentsOnly(t);
  await lockStudent(t, id);
  await settleChecks(t, [id]);
  const gapLevel = await levelOf(t.db, id);
  return { id, gapLevel, rows: await gapRows(t.db, id) };
}

const show = (topic, g, gapLevel, info) => ({
  topic, lesson: topic.split("#")[0], title: info?.title ?? null, level: g.level, reached: g.reached, run: g.s.run, cleared: isCleared(g, gapLevel),
  answered: g.s.n, right: g.s.ok, preview: info?.preview ?? [], addedAt: new Date(g.addedAt),
});

// { student (staff only) } -> { level, off, total, topics: [{ topic, lesson, title, level, reached, run, cleared, answered, right, preview, addedAt, why }] }
//   total: topics still to clear. A cleared one stays in topics until the student removes it.
//   why: what put it there, [{ why, lesson, at }], so they know what to fix (J, 25 Dec 2026): exit-wrong and U5-L3, say.
//   off: Mind the Gap is switched off for them. The student then sees nothing; staff still see the list, which is paused.
//   A parent sees their child's list exactly as the child does, and can't change anything (J, 25 Dec 2026).
//   Staff also get hidden: weak topics in units with no questions yet.
export async function list(t) {
  const { ctx, db, input } = t;
  const st = await studentToRead(t, input.student), staff = ctx.kind === "staff";
  await settleChecks(t, [st.id]);
  const level = await levelOf(db, st.id);
  if (!level && !staff) return { level, off: true, total: 0, topics: [] };
  const rows = [...await gapRows(db, st.id)].filter(([, g]) => g.listed), info = await topicsWithQuestions(db, rows.map(([topic]) => topic));
  const why = (g) => Object.entries(g.reasons).map(([k, r]) => ({ why: k, lesson: r?.lesson ?? null, at: r?.at ? new Date(r.at) : null }));
  const shown = rows.filter(([, g]) => !g.waiting).map(([topic, g]) => ({ ...show(topic, g, level, info.get(topic)), why: why(g) }));
  return {
    ...(staff && { student: { id: st.id, name: st.name } }), level, off: !level, total: shown.filter((x) => !x.cleared).length, topics: shown,
    ...(staff && { hidden: rows.filter(([, g]) => g.waiting).map(([topic, g]) => ({ topic, addedAt: new Date(g.addedAt), why: why(g) })) }),
  };
}

// topics still to clear, by unit: Map(student id -> { U5: 3 }). None while Mind the Gap is off for them
export async function toClear(db, studentIds) {
  const out = new Map(studentIds.map((id) => [id, {}]));
  const rows = (await db.query(
    `select st.id, split_part(g.objective, '-', 1) as unit, count(*)::int as n from students st join gap g on g.student_id = st.id
      where st.id = any($1) and st.gap_level > 0 and g.in_list and not g.waiting and g.reached < st.gap_level group by 1, 2`, [studentIds])).rows;
  for (const r of rows) out.get(r.id)[r.unit] = r.n;
  return out;
}

const question = (topic, info, q, more) => ({ topic, lesson: topic.split("#")[0], title: info.title, question: q.id, level: q.level, text: q.question, svg: q.svg, parts: q.parts.map(({ t, l, o }) => ({ t, l: l || "", ...(o && { o }) })), ...more });
const anyOf = (l) => l[Math.floor(Math.random() * l.length)];

// Students: { topic } for one topic, or nothing for a mixture of every topic on the list -> the next question:
//   { topic, lesson, title, question (its id), level, text, svg, parts: [{ t, l, o }], run, recorded }. The answers aren't sent.
// They get the same question for a topic until they've answered it. With nothing on the list: questions from lessons they've
// worked on, at their Mind the Gap level, that aren't recorded (question: null if there are none).
export async function next(t) {
  const { db, input } = t;
  const { id, gapLevel, rows } = await mine(t);
  if (!gapLevel) throw new Refused(403, "off");
  const on = [...rows].filter(([, g]) => g.listed && !g.waiting).map(([topic]) => topic);
  const asked = input.topic === undefined || input.topic === null ? null : topicId(input.topic);
  if (asked && !on.includes(asked)) throw new Refused(404, "not-on-list");
  if (!on.length) {
    const from = (await db.query(
      `select q.id from gap_topics q where lower(q.lesson_id) in (select lower(lesson_id) from lesson_checks where student_id = $1 and opened_at is not null union select lower(lesson_id) from handins where student_id = $1)`, [id])).rows;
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
  const { id, gapLevel, rows } = await mine(t);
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
  const { id, gapLevel, rows } = await mine(t);
  if (!gapLevel) throw new Refused(403, "off");
  const g = rows.get(topic);
  if (!g || !g.listed) return { removed: true }; // a second press
  if (g.waiting || !isCleared(g, gapLevel)) throw new Refused(409, "not-cleared");
  removeFromList(g, t.now());
  await saveRow(t.db, id, topic, g, t.now());
  return { removed: true };
}

// Staff: { cls } -> each student in the class now: { id, name, level (0: off), total (still to clear), cleared (still on the list), removed, hidden, flagged }
export async function classView(t) {
  const { db, input } = t;
  const cls = await classToRead(t, input.cls), people = await inClass(db, cls.id), ids = people.map((p) => p.id);
  await settleChecks(t, ids);
  const rows = (await db.query(
    `select st.id, st.gap_level as level,
            count(*) filter (where g.in_list and not g.waiting and not c.cleared)::int as total, count(*) filter (where g.in_list and not g.waiting and c.cleared)::int as cleared,
            count(*) filter (where not g.in_list and g.removed_at is not null)::int as removed, count(*) filter (where g.in_list and g.waiting)::int as hidden, count(*) filter (where exists (select 1 from jsonb_each(g.held) h where st.gap_level = 0 or h.key not like 'test:%' or (h.value ->> 'level')::int <= st.gap_level))::int as flagged
       from students st left join gap g on g.student_id = st.id
       left join lateral (select case when st.gap_level > 0 then g.reached >= st.gap_level else coalesce((g.state ->> 'cleared')::boolean, false) end as cleared) c on true
      where st.id = any($1) group by st.id`, [ids])).rows;
  return { cls: { id: cls.id, name: cls.name }, students: people.map((p) => { const { id, ...n } = rows.find((r) => r.id === p.id); return { ...p, ...n }; }) };
}

// Staff who teach them, and the school admin: { students: [ids], level: 0 off, 1 Emerging, 2 Expected, 3 Exceeding }
//   -> { level, students: [{ id, name, flagged: [topics flagged while it was off] }] }
export async function setLevel(t) {
  const { ctx, db, input } = t;
  const { level } = input;
  if (![0, 1, 2, 3].includes(level)) throw new Refused(400, "level");
  if (!Array.isArray(input.students) || !input.students.length || input.students.length > 200) throw new Refused(400, "students");
  const people = [];
  for (const id of [...new Set(input.students)].sort()) people.push(await studentTaughtBy(t, id));
  for (const p of people) {
    await lockStudent(t, p.id);
    await settleChecks(t, [p.id]); // what was due before this is checked at the level they had
    await db.query("update students set gap_level = $2, gap_level_set_by_staff_id = $3, gap_level_set_by_label = null, gap_level_set_at = $4 where id = $1", [p.id, level, ctx.personId, new Date(t.now())]);
  }
  await settleChecks(t, people.map((p) => p.id));
  const students = [];
  for (const p of people) students.push({ ...p, flagged: await flaggedFor(db, p.id) });
  return { level, students };
}

async function flaggedFor(db, studentId) {
  const level = await levelOf(db, studentId);
  const held = [...await gapRows(db, studentId)].map(([topic, g]) => [topic, heldFindings(g, level)]).filter(([, h]) => h.length);
  const titles = new Map((await db.query("select objective, title from mastery where student_id = $1 and objective = any($2)", [studentId, held.map(([topic]) => topic)])).rows.map((r) => [r.objective, r.title]));
  const info = await topicsWithQuestions(db, held.map(([topic]) => topic));
  return held.map(([topic, h]) => ({
    topic, title: info.get(topic)?.title ?? titles.get(topic) ?? null, why: h.map(({ why, reason }) => ({ why, lesson: reason.lesson, at: new Date(reason.at) })),
  }));
}

// Staff who teach them, and the school admin: { student } -> { student, level, flagged: [{ topic, title, why }] }: the topics
// flagged while Mind the Gap was off for them. They're not on the list until somebody adds them.
export async function flagged(t) {
  const st = await studentTaughtBy(t, t.input.student);
  await settleChecks(t, [st.id]);
  return { student: st, level: await levelOf(t.db, st.id), flagged: await flaggedFor(t.db, st.id) };
}
// { student, topics: [ids] } -> puts those on the student's list, and gives what's left
export async function addFlagged(t) {
  const { db, input } = t;
  const st = await studentTaughtBy(t, input.student);
  if (!Array.isArray(input.topics) || !input.topics.length || input.topics.length > 200) throw new Refused(400, "topics");
  const topics = [...new Set(input.topics.map(topicId))];
  await lockStudent(t, st.id);
  await settleChecks(t, [st.id]);
  const gapLevel = await levelOf(db, st.id);
  if (!gapLevel) throw new Refused(409, "off");
  const rows = await gapRows(db, st.id, topics), info = await topicsWithQuestions(db, topics);
  const added = [];
  for (const topic of topics) {
    const g = rows.get(topic) || newRow();
    if (!addHeld(g, { t: t.now(), gapLevel, hasQuestions: info.has(topic) })) continue;
    await saveRow(db, st.id, topic, g, t.now());
    added.push(topic);
  }
  return { student: st, added, flagged: await flaggedFor(db, st.id) };
}
