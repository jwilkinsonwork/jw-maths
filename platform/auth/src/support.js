// "Students to support" on the teacher Home (build step 6b): today's rule, unchanged. It's compute() in src/analysis.js, lines
// 68 to 74, and test/home_codegs.test.js runs both on the same work. In words: platform/sites/INVENTORY.md.
// Three things about it are questions for J there (Q11), so change it only when he's answered.

const pct = (a, b) => (b ? Math.round((100 * a) / b) : null);
const list = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const num = (v) => (Number.isFinite(v) ? v : 0); // the page counts these: nothing but a number is added up

// One class. students: their ids. records: each student's latest hand-in of each lesson, or the copy in progress if they
// haven't handed it in: [{ student, lesson, unit, handed, los: stats.los, exit: stats.exit }]. Any lesson in the unit that
// one student has work in counts as taught. unit: the unit to look at.
// -> { id: [reasons] } for those to support
export function toSupport(students, records, unit) {
  const inUnit = records.filter((r) => r.unit === unit), taught = new Set(inUnit.map((r) => r.lesson)).size;
  const mine = Map.groupBy(inUnit, (r) => r.student), out = {};
  for (const id of students) {
    const work = mine.get(id) || [], los = work.flatMap((r) => list(r.los)), exits = work.flatMap((r) => list(r.exit)).filter((x) => x.res);
    const sum = (key) => los.reduce((n, o) => n + num(o[key]), 0), tried = sum("tried");
    const missing = taught - work.filter((r) => r.handed).length, first = pct(sum("first"), tried), exit = pct(exits.filter((x) => x.res === 1).length, exits.length);
    const why = [];
    if (missing > 0) why.push(`${missing} lesson${missing === 1 ? "" : "s"} not handed in`);
    if (tried >= 5 && first < 50) why.push("low right-first-time");
    if (exits.length >= 2 && exit < 50) why.push("exit tickets");
    if (why.length) out[id] = why;
  }
  return out;
}
