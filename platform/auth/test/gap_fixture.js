// Made-up lessons, work and Mind the Gap questions for the part 4 tests, in the shapes the real ones have.
import { lessonParts } from "./completion_fixture.js";

export const PARTS = lessonParts();
const tier = { green: "bronze", yellow: "silver", red: "gold" };
// which topic each question is about: practice 1-3 is L.O.1 and 4-5 is L.O.2; one problem, on L.O.2
export const topicsOf = ({ donow = [null, null, null, null] } = {}) => ({
  objectives: ["First thing", "Second thing"],
  practice: Object.fromEntries(Object.values(tier).flatMap((name) => [0, 1, 2, 3, 4].map((i) => [`tp-${name}-${i}`, i < 3 ? 1 : 2]))),
  problems: { prob1: 2 }, donow,
  types: Object.fromEntries([0, 1].flatMap((lo) => Object.keys(tier).flatMap((c) => [0, 1, 2].map((i) => [`a${lo}-${c}-${i}`, i % 2])))),
  exitA: [0, 1], exitB: [0, 1],
});

// Work written as one character a question: 1 right first time, 2 right after another try, 3 not right yet, . not answered.
// Sections: green1 is Green on L.O.1; also donow, words, concept, "practice green", exitA, exitB, prob
const one = { 1: { tries: 1, ok: true, log: [{ v: ["7"], ok: true }] }, 2: { tries: 2, ok: true, log: [{ v: ["8"], ok: false }, { v: ["7"], ok: true }] }, 3: { tries: 1, ok: false, log: [{ v: ["8"], ok: false }] } };
const marked = (ok) => ({ sm: [1, ok ? 1 : 0], tries: 1, ok, shownAt: 1, markedAt: 2 }); // practice is written, then marked by the student against the method
const keyOf = (section, i) => {
  const m = /^(green|yellow|red)([12])$/.exec(section);
  if (m) return `a${m[2] - 1}-${m[1]}-${i}`;
  if (section.startsWith("practice ")) return `tp-${tier[section.slice(9)]}-${i}`;
  return { donow: `dn${i}`, words: "kwmatch", concept: `cc${i}`, exitA: `exA${i}`, exitB: `exB${i}`, prob: "prob1" }[section];
};
export const did = (sections) => Object.fromEntries(Object.entries(sections).flatMap(([section, marks]) =>
  [...marks].flatMap((c, i) => (c === "." ? [] : [[keyOf(section, i), section.startsWith("practice") ? marked(c === "1") : structuredClone(one[c])]]))));
const START = { donow: "1111", words: "1", concept: "11", exitA: "11" };
const colour = (c) => ({ [`${c}1`]: "111", [`${c}2`]: "111", [`practice ${c}`]: "11111" });
// everything a level needs, right first time: a test changes only the part it's about
export const EMERGING = { ...START, ...colour("green") }, EXPECTED = { ...EMERGING, ...colour("yellow") }, EXCEEDING = { ...START, ...colour("yellow"), ...colour("red") };

// a unit's questions: 8 at each level of each topic, "10 + 3 = ?" with one box, two kinds
export const bankOf = (unit, lessons) => ({
  unit,
  topics: lessons.flatMap((lesson) => [1, 2].map((lo) => ({
    id: `${lesson}#${lo}`, lesson, title: ["First thing", "Second thing"][lo - 1], types: ["Adding", "Adding more"], slots: { "0-green-0": 0, "1-green-0": 0, "0-green-1": 1, "1-green-1": 1 }, preview: ["10 + 3"],
    questions: [1, 2, 3].flatMap((level) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({
      id: `${level}${i}`, level, type: i % 2, question: `${level * 10} + ${i} = ?`, svg: null, parts: [{ t: "num", l: "", v: level * 10 + i }], answer: String(level * 10 + i), how: "Add them.",
    }))),
  }))),
});
