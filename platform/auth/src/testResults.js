// What a marked unit test says (build step 4, part 5): the rows that are kept, as today's Code.gs keeps them, what the
// student is shown, and which group their stepped and plain questions put them in. No database here.
import { boxesOf, markQuestion, answerText, rightAnswer, numberRightButForm } from "./testMarking.js";
import { LEVEL_NAMES, LIMIT } from "./testBuild.js";

const slotOf = (q) => q.kind.slice(q.kind.indexOf("|") + 1);

// t: { questions, answers, answers_at_limit, seconds } -> { score, outOf, atLimit: what they'd got at 30 minutes, over, marked: [{ got, right, followed }] }
export function markTest(t) {
  const marked = t.questions.map((q, i) => markQuestion(q, t.answers[i])), sum = (l) => l.reduce((a, b) => a + b, 0);
  const score = sum(marked.map((m) => m.got)), over = t.seconds > LIMIT;
  const then = over && t.answers_at_limit ? sum(t.questions.map((q, i) => markQuestion(q, t.answers_at_limit[i]).got)) : score;
  return { score, outOf: sum(t.questions.map((q) => q.marks)), atLimit: then, over, marked };
}

// today's "Details" and "Steps" columns
export const detailsOf = (questions, answers, marked) => questions.map((q, i) => ({
  l: q.lesson || "X", o: q.lo ?? 0, s: slotOf(q), lv: LEVEL_NAMES[q.level], v: q.shown, m: q.marks, got: marked[i].got, q: q.content.text.slice(0, 400),
  a: boxesOf(q).map((p, j) => answerText(p, answers[i]?.[j]).slice(0, 40)), r: boxesOf(q).map((p) => String(rightAnswer(p)).slice(0, 40)),
}));
export const stepsOf = (questions, marked) => questions.map((q, i) => {
  const boxes = boxesOf(q), miss = q.shown === "s" ? boxes.findIndex((p, j) => j < boxes.length - 1 && !marked[i].right[j]) : -1;
  return [LEVEL_NAMES[q.level], q.shown, marked[i].got === q.marks ? 1 : 0, miss < 0 ? "" : boxes[miss].sk || "", q.kind];
});

// each question as the student sees it once the test is marked: what they put, what was right, and how to do any they got wrong
export const reviewOf = (questions, answers, marked) => questions.map((q, i) => {
  const { got, right, followed } = marked[i], c = q.content, boxes = boxesOf(q), wrong = got < q.marks;
  return {
    lesson: q.lesson, text: c.text, svg: c.svg, got, of: q.marks, level: LEVEL_NAMES[q.level], shown: q.shown,
    parts: boxes.map((p, j) => ({
      l: p.l || "", put: answerText(p, answers[i]?.[j]), right: right[j], ...(!right[j] && { answer: String(rightAnswer(p)) }),
      ...(numberRightButForm(p, answers[i]?.[j]) && { form: p.k }), ...(followed && j === boxes.length - 1 && { followed: true }),
    })),
    // "the Yes/No (or the choice) only counts when the number that shows it is right"
    ...(wrong && c.marking === "dep" && { depends: c.parts[c.depends]?.t === "choice" ? "choice" : "yn" }),
    ...(wrong && { hint: c.hint, working: c.working, answer: c.answer, example: c.parts[0].t === "ex" }),
  };
});
// marks for each lesson, in order, with problems on more than one topic last (lesson: null). place: Map(lesson -> its place in the unit)
export function byLesson(questions, marked, place = new Map()) {
  const out = new Map();
  questions.forEach((q, i) => {
    const b = out.get(q.lesson) || { lesson: q.lesson, got: 0, of: 0 };
    out.set(q.lesson, { ...b, got: b.got + marked[i].got, of: b.of + q.marks });
  });
  const n = (b) => (b.lesson ? place.get(b.lesson) ?? 1e6 : Infinity);
  return [...out.values()].sort((a, b) => (n(a) === n(b) ? String(a.lesson).localeCompare(String(b.lesson), "en", { numeric: true }) : n(a) - n(b)));
}

// how far a test that stopped had got: questions they'd put something in, even if they took it out again
export function reachedIn(answers) {
  const touched = answers.flatMap((a, i) => ((a || []).some((v) => v !== null && v !== undefined) ? [i + 1] : []));
  return { reached: touched.at(-1) ?? 0, answered: touched.length };
}

// What a student's stepped and plain questions show, over all their tests in a unit. all: each finished test's "Steps" rows
// -> { group, title, text, stepped and plain: percent fully right, step }. The lines and the words are today's.
export function groupOf(all) {
  const tests = all.filter((rows) => rows?.length), rows = tests.flat();
  const of = (v) => rows.filter((r) => r[1] === v), S = of("s"), P = of("p"), rate = (l) => (l.length ? l.filter((r) => r[2]).length / l.length : 0), s = rate(S), p = rate(P);
  const say = (group, title, text, step = null) => ({ group, title, text, stepped: Math.round(s * 100), plain: Math.round(p * 100), step });
  if (tests.length < 2 || S.length < 4 || P.length < 4) return say("wait", "Not enough tests yet", `After ${tests.length < 2 ? "another test" : "one more test"} you'll see what to work on.`);
  const missed = {};
  for (const r of S) if (r[3]) missed[r[3]] = (missed[r[3]] || 0) + 1;
  const top = Object.keys(missed).sort((a, b) => missed[b] - missed[a])[0];
  if (s >= 0.75 && p >= 0.75) return say("secure", "Secure", "You get multi-step questions right with or without the steps. You can plan them on your own.");
  if (s >= 0.6 && s - p >= 0.3) return say("planning", "Work on planning", "You get questions right when they're broken into steps, but not when you have to plan the steps yourself. You know the maths: practise planning the steps.");
  if (top && missed[top] >= 3) return say("step", "One step keeps going wrong", `You often go wrong at the same step: ${top}. Look at that step in the lesson again.`, top);
  if (s < 0.5) return say("content", "Go back over the lessons", "You're losing marks even when the steps are shown, so go back over the lessons in your marks by lesson.");
  return say("mixed", "No clear pattern yet", "Your marks don't point to one thing to work on yet. Keep going.");
}
