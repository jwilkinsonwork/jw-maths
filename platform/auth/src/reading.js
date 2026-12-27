// How each question of a saved lesson went, and which topic it's about, for the strengths record and Mind the Gap (build
// step 4, part 4). Worked out here from the saved answers, the same way the lesson page does it at a hand-in
// (test/reading_page.test.js runs both on the same work and compares them).
//
// A topic is one L.O. of one lesson: "MA-Y8-U5-L8#1". topics: the catalogue's labels for the lesson version (lesson_versions).
import { READ, went, at, obj, list } from "./completion.js";

export const COLOURS = ["green", "yellow", "red"];

// A question the class's Do Now brought back from an earlier lesson, such as "MA-Y8-U5-L3|a0-green-1": the topic it's about (MA-Y8-U5-L3#1;
// null: it doesn't say), and its level by its colour (1 to 3; null: it has none, so it's for everyone). Practice's L.O. comes
// from its lesson's labels, practiceLos: { lesson: { "tp-bronze-0": L.O. } }.
const LEVEL = { green: 1, yellow: 2, red: 3, bronze: 1, silver: 2, gold: 3 };
function broughtBack(src, practiceLos) {
  const [from, question = ""] = src.split("|"), lesson = from.toUpperCase();
  const m = /^(?:a|prob|exA|exB|mc|peer|hinge|cc)(\d+)/.exec(question), lo = m ? Number(m[1]) + 1 : practiceLos[lesson]?.[question];
  const colour = /^(?:a\d+|tp)-([a-z]+)-/.exec(question)?.[1];
  return { topic: lo && /^[A-Z0-9][A-Z0-9-]*$/.test(lesson) ? `${lesson}#${lo}` : null, level: LEVEL[colour] ?? null, up: /^a\d/.test(question) ? [`s:${question.slice(1).split("~")[0]}`] : [] };
}
// the ones in this saved work, in their places
export const swappedIn = (state, lesson) => { const s = obj(obj(state).dnSet); return s.lesson === lesson ? list(s.qs).map((q) => (typeof obj(q).src === "string" ? q.src : null)) : []; };

// went: 0 not answered, 1 right first time, 2 right later, 3 not right yet
function activity(s, k) {
  const base = at(s, k);
  const first = went(base);
  if (first === 1 || !(base.ver || list(base.hist).length)) return first;
  // "try a similar question" keeps the earlier goes in hist: right on a later one is right later, not first time
  const now = base.ver ? at(s, `${k}~${base.ver}`) : base;
  const goes = [...list(base.hist).filter((h) => h?.tried).map((h) => ({ ok: !!h.ok, first: !!h.ok && !h.wrong })), ...(went(now) ? [{ ok: went(now) < 3, first: went(now) === 1 }] : [])];
  if (!goes.length) return 0;
  return goes[0].first ? 1 : goes.some((g) => g.ok) ? 2 : 3;
}
function practice(s, k) {
  const st = at(s, k), twin = at(s, `${k}~t`), chain = !!obj(st.ch).done;
  if (Array.isArray(st.sm)) return st.ok || twin.ok || chain ? (st.ok ? 1 : 2) : st.shownAt ? 3 : 0; // written, marked against the method
  return st.ok || chain ? 2 : st.ok === undefined ? 0 : 3;
}

// state: the saved work. marks: { question: 1 | 0 }, the teacher's own.
// -> { work: [{ k, lo, colour (activity only), went }], exitA, exitB: [{ k, lo, went, submitted, teacher, type }],
//      donow: [{ k, key, src, topic or null, level or null, up, went }], types: { activity question: its kind } }
//   a Do Now question's key says which question it was, not just its place: "dn0", or "dn0 MA-Y8-U5-L3|a0-green-1" if it was brought back
export function readLesson(state, parts, topics, marks = {}, lesson = "", practiceLos = {}) {
  const s = obj(state);
  const work = [];
  for (const p of parts) if (p.type === "activity") for (const k of p.questions) work.push({ k, lo: p.lo, colour: p.colour, went: activity(s, k) });
  for (const [k, lo] of Object.entries(topics.problems || {})) work.push({ k, lo, went: went(at(s, k)) });
  for (const [k, lo] of Object.entries(topics.practice || {})) if (lo) work.push({ k, lo, went: practice(s, k) });

  // one go at each; a written one is handed in, then marked by the teacher
  const exit = (k, i, type) => {
    const teacher = Object.hasOwn(marks, k), st = at(s, k);
    return { k, lo: i + 1, type: type ?? null, teacher, submitted: teacher || READ.exitA(s, k).done, went: teacher ? (marks[k] === 1 ? 1 : 3) : st.sub && !(st.tries > 0) ? 0 : went(st) };
  };
  // a Do Now the class was given in place of the lesson's own names the question each one came from
  const swapped = swappedIn(s, lesson);
  const donow = parts.filter((p) => p.type === "donow").flatMap((p) => p.questions).map((k, i) => {
    const r = went(at(s, k), true), src = swapped[i];
    if (src) return { k, key: `${k} ${src}`, src, ...broughtBack(src, practiceLos), went: r };
    const own = (topics.donow || [])[i];
    return { k, key: k, src: null, topic: own ? own[0] : null, level: null, up: own && own[1] !== null ? [`t:${own[1]}`] : [], went: r };
  });
  return {
    work, donow, types: topics.types || {},
    exitA: (topics.exitA || []).map((type, i) => exit(`exA${i}`, i, type)),
    exitB: (topics.exitB || []).map((type, i) => exit(`exB${i}`, i, type)),
  };
}

// the questions that have been answered (for noting when: only answers from after a topic was cleared count again)
export const answeredIn = (r) => [...r.work, ...r.donow, ...r.exitA, ...r.exitB].filter((q) => q.went || q.submitted).map((q) => q.key || q.k);
