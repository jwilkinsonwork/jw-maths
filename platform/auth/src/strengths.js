// The strengths record: one status for each topic (one L.O. of one lesson) a student has worked on (build step 4, part 4).
// Decisions: platform/DECISIONS.md, "How part 4 works". The weights and lines are today's (Code.gs, mastApply), with three
// changes: clearing a topic in Mind the Gap counts; an exit ticket confirms an improving topic only if a teacher marked it;
// and Do Now answers count, for half a lesson, on topics with other evidence ("How part 6 works").
import { Refused } from "./requests.js";
import { TOPIC } from "./lessonIds.js";
import { classToRead, studentToRead, studentTaughtBy } from "./access.js";
import { namesIn, aboutClass, subjectsOf, pickSubject, LESSON_CLASS } from "./classes.js";
import { settleChecks, lockStudent } from "./checks.js";

const DAY = 864e5;
const WEIGHT = { lesson: 1, exitB: 1, exit: 2, marked: 2, fix: 2, test: 3, check: 2, relearn: 1.5, revise: 0.5, donow: 0.5, teacher: 4, gap: 2 };
// what confirms an improving topic: a unit test, a teacher's mark or judgement, a clear in Mind the Gap; and from before the
// switch-over, Fix my mistakes and Revise's checks. An exit ticket counts here when a teacher marked it.
const CONFIRMS = ["test", "marked", "teacher", "gap", "fix", "check"];
const HALF = 60 * DAY;                    // evidence counts half as much when it's 60 days older than the newest
const SECURE = 0.75, NEEDS = 0.5;         // at or above: Secure. Below: Needs work
export const WEEK = 7 * DAY;              // a topic that needed work is Secure again only on something from a week or more after

export const LEVELS = [null, "Emerging", "Expected", "Exceeding"];
const NAMES = { needs: "Needs work", improving: "Improving", developing: "Developing", secure: "Secure", none: "Not checked yet" };
// "Secure (Emerging)": the level they cleared it at in Mind the Gap
export const labelOf = (status, clearedLevel) => `${NAMES[status] || NAMES.none}${clearedLevel && (status === "secure" || status === "improving") ? ` (${LEVELS[clearedLevel]})` : ""}`;

// ---------- the rules, on one topic's record ----------
// record: { act: { ref: [time, source, right, out of, 1 if a teacher marked it] }, st: status, s: score, flag: when it was
//   flagged (0: not), due, res: when it last became Secure again, hist: [[time, status, source, score]] }, as today's "State"

export const newRecord = () => ({ act: {}, st: "none", s: null, flag: 0, due: 0, res: 0, hist: [] });

function scoreOf(act) {
  const all = Object.values(act), latest = Math.max(0, ...all.map((e) => e[0]));
  let right = 0, of = 0;
  for (const [t, source, got, out] of all) {
    if (!(out > 0)) continue;
    const w = (WEIGHT[source] || 1) * 0.5 ** ((latest - t) / HALF);
    right += w * Math.min(1, got / out);
    of += w;
  }
  return of ? right / of : null;
}
const confirms = ([t, source, got, out, teacher], flag) => (CONFIRMS.includes(source) || !!teacher) && out > 0 && got / out >= SECURE && t >= flag + WEEK;

// one more piece of evidence: { t, source, right, out, ref, teacher }. The same ref again replaces the earlier one.
export function addEvidence(S, ev) {
  S.act[ev.ref] = [ev.t, ev.source, ev.right, ev.out, ...(ev.teacher ? [1] : [])];
  const s = scoreOf(S.act), was = S.st || "none";
  let st;
  if (ev.source === "teacher" && ev.out > 0) st = ev.right >= ev.out ? "secure" : "needs"; // their judgement decides, there and then
  else if (s === null) st = "none";
  else if (s < NEEDS) st = "needs";
  else if (S.flag) st = s >= SECURE && Object.values(S.act).some((e) => confirms(e, S.flag)) ? "secure" : "improving";
  else st = s >= SECURE ? "secure" : "developing";
  if (st === "needs") { if (!S.flag) S.flag = ev.t; S.due = 0; }
  if (st === "improving" && was !== "improving") S.due = ev.t + WEEK;
  if (st === "secure" && S.flag) { S.res = ev.t; S.flag = 0; S.due = 0; }
  S.s = s === null ? null : Math.round(s * 100) / 100;
  if (st !== was) S.hist.push([ev.t, st, ev.source, S.s]);
  S.st = st;
  return S;
}

// cleared in Mind the Gap. Answers from before stop counting (they stay in the history). Flagged: when it became Needs work
// or, if it never did, when it went on the list. A week or more after that: Secure; sooner: Improving. Secure stays Secure.
export function clearTopic(S, { t, topic, addedAt }) {
  if (S.st !== "secure" && !S.flag) S.flag = addedAt;
  S.act = {};
  return addEvidence(S, { t, source: "gap", right: 1, out: 1, ref: `G:${topic}` });
}

// what a lesson's work says about each of its topics: classwork for each L.O. (activity, problem solving, practice), and
// each exit ticket question. counts(topic, question): whether an answer still counts (not from before the topic was cleared)
export function lessonEvidence(lesson, r, objectives = [], counts = () => true) {
  const out = [];
  const los = [...new Set([...r.work, ...r.exitA, ...r.exitB].map((q) => q.lo))].sort((a, b) => a - b);
  for (const lo of los) {
    const topic = `${lesson}#${lo}`, title = objectives[lo - 1] || null;
    const n = [0, 0, 0, 0];
    for (const q of r.work) if (q.lo === lo && q.went && counts(topic, q.k)) n[q.went]++;
    const tried = n[1] + n[2] + n[3];
    if (tried) out.push({ topic, title, source: "lesson", right: n[1] + n[2] / 2, out: tried, ref: `H:${topic}`, detail: `${n[1]} right first time, ${n[2]} after more tries, ${n[3]} not yet` });
    for (const [name, source, list] of [["A", "exit", r.exitA], ["B", "exitB", r.exitB]]) {
      for (const q of list) {
        if (q.lo !== lo || q.aside || !q.went || !counts(topic, q.k)) continue;
        const words = q.teacher ? `marked by the teacher: ${q.went === 1 ? "pass" : "not yet"}` : ["right", "right after another try", "not yet"][q.went - 1];
        out.push({ topic, title, source, right: [1, 0.5, 0][q.went - 1], out: 1, ref: `E:${lesson}:${q.k}`, teacher: q.teacher, detail: `Exit ticket ${name}: ${words}` });
      }
    }
  }
  return out;
}

// A teacher's mark that they've since rubbed out stops counting, as today. rubbed: the exit ticket questions with one. It says
// nothing about a question that's been marked again, or that the record has no teacher's mark for (addAll)
export const takenAway = (lesson, r, objectives, rubbed) => [["exit", r.exitA], ["exitB", r.exitB]].flatMap(([source, list]) => list.filter((q) => !q.aside && !q.went && rubbed.includes(q.k))
  .map((q) => ({ topic: `${lesson}#${q.lo}`, title: objectives[q.lo - 1] || null, source, right: 0, out: 0, ref: `E:${lesson}:${q.k}`, detail: "Teacher's mark taken away", away: true })));

// What a lesson's Do Now says about earlier topics: one piece of evidence for each question. As for unit tests, one that
// wasn't right first time counts only if it's at or below the student's lesson level, or their Mind the Gap level if they
// have no lesson level (Not set); a question with no level (the lesson's own four, an exit ticket) always counts, and so does
// a right answer (J, 25 Dec 2026). answered: when each was first answered.
export function doNowEvidence(lesson, r, { level, gapLevel }, counts, answered) {
  return r.donow.filter((q) => q.topic && q.went && counts(q.topic, q.key) && (q.went === 1 || (q.level ?? 0) <= (level || gapLevel))).map((q) => ({
    topic: q.topic, title: null, source: "donow", right: [1, 0.5, 0][q.went - 1], out: 1, ref: `D:${lesson}:${q.src || q.k}`, t: answered[q.key],
    detail: `Do Now in ${lesson}: ${["right", "right after another try", "not yet"][q.went - 1]}`,
  }));
}

// What a unit test says about each topic: its marks. asked: [{ topic, title, level, marks, got }]. A question that wasn't
// fully right counts only if it's at or below the student's lesson level, or their Mind the Gap level if they have no lesson
// level (Not set), as for lessons; one that was always counts (J, 25 Dec 2026).
export function testEvidence(id, asked, { level, gapLevel }) {
  const out = [], highest = level || gapLevel;
  for (const [topic, all] of Map.groupBy(asked, (q) => q.topic)) {
    const qs = all.filter((q) => q.got >= q.marks || q.level <= highest), sum = (k) => qs.reduce((n, q) => n + q[k], 0);
    if (qs.length) out.push({ topic, title: qs[0].title, source: "test", right: sum("got"), out: sum("marks"), ref: `T:${id}:${topic}`, detail: `Unit test: ${sum("got")} of ${sum("marks")} marks (${qs.length} question${qs.length === 1 ? "" : "s"})` });
  }
  return out;
}

// ---------- in the database ----------

const CHANGES = ["lesson", "exit", "exitB", "donow"]; // a lesson's own work: the same ref again is the same work, further on
const ms = (d) => (d ? d.getTime() : 0);
async function records(db, studentId, topics) {
  const rows = (await db.query("select objective, title, state, cleared_at, cleared_level from mastery where student_id = $1 and objective = any($2) for update", [studentId, topics])).rows;
  return new Map(rows.map((r) => [r.objective, { title: r.title, S: r.state?.act ? r.state : newRecord(), clearedAt: r.cleared_at, clearedLevel: r.cleared_level }]));
}
async function store(db, studentId, topic, { title, S, clearedAt, clearedLevel }, t) {
  const at = (v) => (v ? new Date(v) : null);
  await db.query(
    `insert into mastery (school_id, student_id, objective, title, status, score, flagged_at, due, state, updated_at, cleared_at, cleared_level)
     values (app_school_id(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     on conflict (student_id, objective) do update set title = coalesce(mastery.title, excluded.title), status = excluded.status, score = excluded.score, flagged_at = excluded.flagged_at,
       due = excluded.due, state = excluded.state, updated_at = greatest(mastery.updated_at, excluded.updated_at), cleared_at = excluded.cleared_at, cleared_level = excluded.cleared_level`,
    [studentId, topic, title || null, S.st, S.s, at(S.flag), at(S.due), JSON.stringify(S), new Date(t), clearedAt, clearedLevel]);
}
// the history: one row for each piece of evidence. Work on a lesson that changes again the same day updates its row.
async function remember(db, studentId, evs, by) {
  const had = (await db.query(
    `select distinct on (ref) ref, id, at from mastery_evidence where student_id = $1 and ref = any($2) and source = any($3) and by_staff_id is null and by_label is null
      order by ref, at desc`, [studentId, evs.map((e) => e.ref), CHANGES])).rows;
  const day = (t) => new Date(t).toISOString().slice(0, 10);
  for (const e of evs) {
    const same = had.find((h) => h.ref === e.ref && !e.teacher && CHANGES.includes(e.source) && day(ms(h.at)) === day(e.t));
    if (same) await db.query("update mastery_evidence set got_right = $2, out_of = $3, detail = $4, at = $5 where id = $1", [same.id, e.right, e.out, e.detail, new Date(e.t)]);
    else {
      await db.query(
        `insert into mastery_evidence (school_id, student_id, class_id, objective, source, got_right, out_of, ref, detail, by_staff_id, by_label, at)
         values (app_school_id(), $1, ${LESSON_CLASS("$1", "split_part($2, '#', 1)")}, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [studentId, e.topic, e.source, e.right, e.out, e.ref, e.detail || null, by?.staff || null, by?.label || null, new Date(e.t)]);
    }
  }
}

// ---------- a teacher's mark that's changed or rubbed out ----------
// J, 27 Dec 2026: that always undoes its effect, ✓ and ✗ alike. The topic is as if the mark had never been pressed. So from the
// first ✓ or ✗ on an exit ticket question, the record keeps how things were just before it, and everything that has counted since:
//   S.was: { S, clearedAt, clearedLevel, since: [[event, ...], ...] }, one list for each time the record was added to
// A mark that doesn't stand now is off: true. The evidence staff can look at still shows every mark (remember).

const isMark = (e) => !!e.teacher && e.out > 0;
// a Do Now question counts only on a topic that has something else to go on: one right answer doesn't make a new topic Secure
const hasOther = (act) => Object.values(act).some(([, source, , out]) => source !== "donow" && out > 0);
const copyOf = ({ S: { was, ...S }, clearedAt, clearedLevel }) => ({ S: structuredClone(S), clearedAt: ms(clearedAt), clearedLevel });

// r: { S, clearedAt, clearedLevel }. events: evidence, or { t, clear: true, level, topic, addedAt } when it's cleared in Mind the Gap
export function play(r, events) {
  if (!r.S.was && events.some(isMark)) r.S.was = { ...copyOf(r), since: [] };
  for (const e of events) {
    if (e.off) continue;
    if (e.clear) { clearTopic(r.S, e); r.clearedAt = new Date(e.t); r.clearedLevel = e.level; }
    else if (e.source !== "donow" || hasOther(r.S.act)) addEvidence(r.S, e);
  }
  if (r.S.st === "needs") r.clearedAt = r.clearedLevel = null; // it needs work again: the level they once cleared no longer says anything
  r.S.was?.since.push(events.map(({ t, source, right, out, ref, teacher, off, clear, level, topic, addedAt }) => (clear ? { t, clear, level, topic, addedAt } : { t, source, right, out, ref, teacher, off })));
}
// marks: Map(ref of an exit ticket question -> the teacher's mark that stands now: 1, 0 or null). A mark that comes back (the one
// after it was rubbed out) counts from when it was first given. -> whether that changed anything
export function remark(r, marks) {
  const { was } = r.S;
  let changed = false;
  const since = (was?.since || []).map((events) => events.map((e) => {
    if (!isMark(e) || !marks.has(e.ref)) return e;
    const off = marks.get(e.ref) !== e.right;
    if (off !== !!e.off) changed = true;
    return { ...e, off: off || undefined };
  }));
  if (!changed) return false;
  r.S = was.S; r.clearedAt = was.clearedAt ? new Date(was.clearedAt) : null; r.clearedLevel = was.clearedLevel;
  for (const events of since) play(r, events);
  return true;
}
// the teacher's marks in this work, for addAll. t: when the work is judged. -> [{ topic, ref, right: 1, 0 or null, t }]
export const marksIn = (lesson, r, t) => [...r.exitA, ...r.exitB].filter((q) => !q.aside)
  .map((q) => ({ topic: `${lesson}#${q.lo}`, ref: `E:${lesson}:${q.k}`, right: q.teacher ? (q.went === 1 ? 1 : 0) : null, t }));

// evs: [{ topic, title, source, right, out, ref, teacher, detail, t, past }]. Evidence that says what the record already has is left out.
// A Do Now's is left out too while the topic has no other evidence.
// past: from before the topic was cleared in Mind the Gap, so it goes in the history but doesn't count.
// marks: as marksIn gives them. If one has changed, the topic first goes back to how it would be without the mark before.
export async function addAll({ db }, studentId, evs, { by = null, marks = [] } = {}) {
  const topics = [...new Set([...evs, ...marks].map((e) => e.topic))];
  if (!topics.length) return;
  const had = await records(db, studentId, topics);
  const saysMore = (e) => {
    const act = had.get(e.topic)?.S.act || {}, was = act[e.ref];
    if (e.away) return !!was?.[4] && was[3] > 0;
    if (e.source === "donow" && !hasOther(act)) return false;
    return !(was && CHANGES.includes(e.source) && was[2] === e.right && was[3] === e.out && !!was[4] === !!e.teacher);
  };
  const isNew = evs.filter(saysMore).sort((a, b) => a.t - b.t);
  const changed = new Map(), stands = new Map(marks.map((m) => [m.ref, m.right]));
  for (const [topic, r] of had) if (remark(r, stands)) changed.set(topic, marks[0].t);
  // the history has the change of mark either way; without the mark before it, the record may already say what's left
  for (const [topic, events] of Map.groupBy(isNew.filter((e) => !e.past && saysMore(e)), (e) => e.topic)) {
    const r = had.get(topic) || { title: null, S: newRecord(), clearedAt: null, clearedLevel: null };
    had.set(topic, r);
    r.title ||= events.find((e) => e.title)?.title;
    play(r, events);
    changed.set(topic, events.at(-1).t);
  }
  for (const [topic, t] of changed) await store(db, studentId, topic, had.get(topic), t);
  await remember(db, studentId, isNew, by);
}

export async function addClear({ db }, studentId, { topic, title, t, addedAt, level }) {
  const r = (await records(db, studentId, [topic])).get(topic) || { title, S: newRecord() };
  play(r, [{ t, clear: true, level, topic, addedAt }]);
  await store(db, studentId, topic, r, t);
  await remember(db, studentId, [{ topic, source: "gap", right: 1, out: 1, ref: `G:${topic}`, detail: `Cleared in Mind the Gap at ${LEVELS[level]}`, t }]);
  return labelOf(r.S.st, level);
}

export const secureNow = async (db, studentId, topics) => new Set((await db.query(
  "select objective from mastery where student_id = $1 and objective = any($2) and status = 'secure'", [studentId, topics])).rows.map((r) => r.objective));

// ---------- requests ----------

const show = (r) => ({
  topic: r.objective, subject: r.subject, title: r.title, status: r.status || "none", label: labelOf(r.status, r.cleared_level), clearedLevel: r.cleared_level,
  flaggedAt: r.flagged_at, updatedAt: r.updated_at,
});

// { student (staff only), subject (or none: all) } -> { student, subjects: [{ id, name }], topics: [{ topic, subject, title, status, label, clearedLevel, flaggedAt, updatedAt }] }.
// Staff who may read the student's book also get each topic's score, its changes of status, and (with evidence: true) what
// it rests on. Students see their own statuses, and parents their child's, without those (J, 25 Dec 2026).
export async function student(t) {
  const { ctx, db, input } = t;
  const st = await studentToRead(t, input.student);
  await settleChecks(t, [st.id]);
  const subjects = await subjectsOf(db, st.id), only = input.subject === undefined || input.subject === null ? null : pickSubject(subjects, input.subject);
  const rows = (await db.query("select * from (select *, subject_for(student_id, objective) as subject from mastery where student_id = $1) m where $2::text is null or subject = $2 order by objective", [st.id, only])).rows;
  if (ctx.kind !== "staff") return { subjects, topics: rows.map(show) };
  const topics = new Set(rows.map((r) => r.objective)), evidence = input.evidence ? (await db.query(
    `select e.objective as topic, e.source, e.got_right, e.out_of, e.detail, e.at, coalesce(s.name, e.by_label) as by from mastery_evidence e
       left join staff s on s.school_id = e.school_id and s.id = e.by_staff_id where e.student_id = $1 order by e.at, e.id`, [st.id])).rows : null;
  return {
    student: { id: st.id, name: st.name }, subjects,
    topics: rows.map((r) => ({ ...show(r), score: r.score === null ? null : Number(r.score), history: (r.state?.hist || []).map(([at, status, source, score]) => ({ at: new Date(at), status, source, score })) })),
    ...(evidence && { evidence: evidence.filter((e) => !only || topics.has(e.topic)).map((e) => ({ topic: e.topic, source: e.source, right: Number(e.got_right), outOf: Number(e.out_of), detail: e.detail, at: e.at, by: e.by })) }),
  };
}

// Staff: { cls } -> each student in the class now, how many of its subject's topics are at each status, and each topic's status
export async function classView(t) {
  const { db, input } = t;
  const cls = await classToRead(t, input.cls);
  const people = await namesIn(db, cls.id);
  await settleChecks(t, people.map((p) => p.id));
  const rows = (await db.query("select * from (select *, subject_for(student_id, objective) as subject from mastery where student_id = any($1)) m where subject = $2 order by objective", [people.map((p) => p.id), cls.subject])).rows;
  return {
    cls: aboutClass(cls),
    students: people.map((p) => {
      const mine = rows.filter((r) => r.student_id === p.id), counts = { needs: 0, improving: 0, developing: 0, secure: 0, none: 0 };
      for (const r of mine) counts[r.status || "none"]++;
      return { ...p, counts, topics: mine.map(show) };
    }),
  };
}

export function topicId(v) {
  const id = typeof v === "string" ? v.trim().toUpperCase() : "";
  if (!TOPIC.test(id)) throw new Refused(400, "topic");
  return id;
}

// Staff who teach the student's class, and the school admin: { student, topic, value: "secure" | "needs" | null (take it
// back), note } -> as student() gives. Their judgement decides there and then; later evidence can move it again.
export async function judge(t) {
  const { ctx, input } = t;
  const st = await studentTaughtBy(t, input.student);
  const topic = topicId(input.topic);
  if (![null, "secure", "needs"].includes(input.value)) throw new Refused(400, "value");
  const note = typeof input.note === "string" ? input.note.replaceAll("\0", "").toWellFormed().trim().slice(0, 200) : "";
  await lockStudent(t, st.id);
  await settleChecks(t, [st.id]); // work that was due before this counts from before it
  const secure = input.value === "secure";
  await addAll(t, st.id, [{
    topic, source: "teacher", right: secure ? 1 : 0, out: input.value === null ? 0 : 1, ref: `J:${topic}`, t: t.now(),
    detail: input.value === null ? "Teacher's judgement taken back" : `Teacher: ${secure ? "secure" : "needs work"}${note ? ` · ${note}` : ""}`,
  }], { by: { staff: ctx.personId } });
  return student({ ...t, input: { ...input, subject: null } });
}
