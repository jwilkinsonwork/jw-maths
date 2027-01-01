// "Students to support" on the teacher Home (build step 6b). Decisions: platform/DECISIONS.md, "Step 6b", Q11. In words:
// platform/sites/INVENTORY.md. Any one of these lists a student:
//   work missing    a lesson that counts as missing (countsFrom, below) and they haven't handed in. Not one that was done on paper
//                   or marked "Don't count it", that they're excused from, or that was taught before they joined (home.js)
//   first tries     under 50% right first time, with at least 5 answers
//   exit tickets    Exit ticket A under 50% right first time, with at least 2 answered
// The last two are compute() in src/analysis.js, unchanged. Its fourth, book questions, is retired.

const pct = (a, b) => (b ? Math.round((100 * a) / b) : null);
const list = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const num = (v) => (Number.isFinite(v) ? v : 0); // the page counts these: nothing but a number is added up

// The moment a lesson not handed in starts to count as missing, or null if it doesn't yet (J, 30 Dec 2026): once it's been taught
// and its deadline has passed. With no deadline, once the next lesson has been taught: the next one this class was taught,
// whichever it was, but not one marked "Don't count it" (J, 1 Jan 2027). taught: when each of the class's lessons first counted
// as taught, without those, { lesson: ms }. due: its deadline in ms, or null
export function countsFrom(lesson, taught, due) {
  const at = taught.get(lesson);
  if (at === undefined) return null;
  if (due !== null) return Math.max(at, due);
  const later = [...taught.values()].filter((x) => x > at);
  return later.length ? Math.min(...later) : null;
}

// One class, in one unit. students: their ids. records: each student's latest hand-in of each of the unit's lessons, or the copy
// in progress if they haven't handed it in: [{ student, lesson, handed, los: stats.los, exit: stats.exit }].
// expected(id): the lessons that count as missing for this student if they haven't handed them in.
// -> { id: [reasons] } for those to support
export function toSupport(students, records, expected) {
  const mine = Map.groupBy(records, (r) => r.student), out = {};
  for (const id of students) {
    const work = mine.get(id) || [], los = work.flatMap((r) => list(r.los)), exits = work.flatMap((r) => list(r.exit)).filter((x) => x.res);
    const sum = (key) => los.reduce((n, o) => n + num(o[key]), 0), tried = sum("tried"), handed = new Set(work.filter((r) => r.handed).map((r) => r.lesson));
    const missing = expected(id).filter((l) => !handed.has(l)).length, first = pct(sum("first"), tried), exit = pct(exits.filter((x) => x.res === 1).length, exits.length);
    const why = [];
    if (missing > 0) why.push(`${missing} lesson${missing === 1 ? "" : "s"} not handed in`);
    if (tried >= 5 && first < 50) why.push("low right-first-time");
    if (exits.length >= 2 && exit < 50) why.push("exit tickets");
    if (why.length) out[id] = why;
  }
  return out;
}
