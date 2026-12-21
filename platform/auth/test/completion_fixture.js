// Made-up lessons and work for the completion tests, in the shapes the lesson page saves.
export const defaults = { level: 1, doneGreen: 70, doneYellow: 70, doneRed: 70, doneExpectedRed: false, donePassMark: 0, doneDoNow: [50, 75, 100] };

const n = (count, name) => Array.from({ length: count }, (_, i) => name(i));
// a lesson with the shape most have: 4 Do Now, 2 L.O.s with 3 questions a colour, 5 practice a colour, 2 exit questions
export const lessonParts = ({ perColour = 3 } = {}) => [
  { type: "donow", questions: n(4, (i) => `dn${i}`) },
  { type: "keywords", questions: ["kwmatch"] },
  ...[0, 1].flatMap((lo) => [
    { type: "concept", lo: lo + 1, questions: [`cc${lo}`] },
    ...["green", "yellow", "red"].map((colour) => ({ type: "activity", colour, lo: lo + 1, questions: n(perColour, (i) => `a${lo}-${colour}-${i}`) })),
  ]),
  ...[["bronze", "green"], ["silver", "yellow"], ["gold", "red"]].map(([tier, colour]) => ({ type: "practice", colour, questions: n(5, (i) => `tp-${tier}-${i}`) })),
  { type: "exitA", questions: n(2, (i) => `exA${i}`) },
];

// saved work with the first so many questions of each section done: { donow: 2, "activity green": 5 ... }.
// wrong: sections where every answer is wrong
export function work(parts, amounts, { wrong = [] } = {}) {
  const state = {};
  for (const [section, amount] of Object.entries(amounts)) {
    const [type, colour] = section.split(" ");
    const questions = parts.filter((p) => p.type === type && p.colour === colour).flatMap((p) => p.questions).slice(0, amount);
    const ok = !wrong.includes(section);
    for (const k of questions) state[k] = { tries: 1, ok, log: [{ t: 1, v: [ok ? "7" : "8"], ok }], ...(type === "practice" && { markedAt: 2 }) };
  }
  return state;
}
