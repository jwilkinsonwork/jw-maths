// Marking a unit test, on the server (build step 4, part 5). The rules are today's page's (src/home.js, markParts): test/
// test_marking.test.js marks every question in the published bank both ways.
//
// A question as it was asked: { marks, shown: "s" with its steps | "p" steps left out | "" has none, content }.
// content: { parts, steps, follow, marking, weights, depends, ... }, as in the database's test_questions.content.
import { numberOf, partRight, rightAnswer, numberRightButForm } from "./gapMarking.js";

// the boxes the student sees
export const boxesOf = (q) => (q.shown === "s" ? q.content.steps : q.content.parts);

const close = (x, y) => Math.abs(x - y) <= Math.max(1e-9, Math.abs(y) * 1e-7);

// -> { got: marks, right: [which boxes are], followed: the final answer is wrong but follows from their own steps }
export function markQuestion(q, answers) {
  const { content, marks } = q, boxes = boxesOf(q), a = Array.isArray(answers) ? answers : [];
  const right = boxes.map((p, i) => partRight(p, a[i])), count = right.filter(Boolean).length;
  if (content.steps) {
    // a right final answer earns every mark, steps or not; otherwise each right step earns one
    if (right.at(-1)) return { got: marks, right, followed: false };
    if (q.shown !== "s") return { got: 0, right, followed: false };
    const followed = follows(content, a);
    return { got: count + (followed ? 1 : 0), right, followed };
  }
  if (content.marking === "each") return { got: right.reduce((n, r, i) => n + (r ? content.weights?.[i] ?? 1 : 0), 0), right, followed: false };
  if (content.marking === "dep") { // "Is Mia right?" only earns its mark with the number that shows it
    const rest = right.filter((_, i) => i !== content.depends);
    return { got: rest.filter(Boolean).length + (rest.every(Boolean) && right[content.depends] ? 1 : 0), right, followed: false };
  }
  return { got: count === boxes.length ? marks : 0, right, followed: false };
}

function follows({ steps, follow }, answers) {
  const last = steps.length - 1, s = steps.slice(0, last).map((_, i) => numberOf(answers[i])), x = numberOf(answers[last]);
  if (!follow || !Number.isFinite(x) || !s.every(Number.isFinite)) return false;
  const y = compile(follow)(s);
  return Number.isFinite(y) && close(x, y);
}

const nothing = (v) => v === undefined || v === null || v === "";
// an answer in words, and the right one
export const answerText = (p, v) => (nothing(v) ? "—" : p.t === "yn" ? (v ? "Yes" : "No") : p.t === "choice" ? (p.o || [])[v] || "—" : String(v));
export { rightAnswer, numberRightButForm };

// ---------- working a final answer out from the student's own steps ----------
// The question bank writes these as sums: "s[0] * s[1] - 5", "Math.ceil(s[1] / 2.5)". Read here a piece at a time, so what's
// in the database is never run as code. Anything else in one is an error, and the bank doesn't load.
const FUNCTIONS = { floor: Math.floor, ceil: Math.ceil, round: Math.round, abs: Math.abs, sqrt: Math.sqrt, max: Math.max, min: Math.min };
const TOKEN = /\s*(?:(\d+(?:\.\d+)?(?:e[+-]?\d+)?)|(s\[\d+\])|(Math\.[A-Za-z]+)|(\*\*|[-+*/%(),]))/y;
const compiled = new Map();
export function compile(text) {
  if (compiled.has(text)) return compiled.get(text);
  const tokens = [];
  TOKEN.lastIndex = 0;
  const all = text.trim();
  while (TOKEN.lastIndex < all.length) {
    const m = TOKEN.exec(all);
    if (!m) throw new Error(`can't read the sum ${text}`);
    tokens.push(m[0].trim());
  }
  let i = 0;
  const take = (t) => { if (tokens[i++] !== t) throw new Error(`can't read the sum ${text}`); };
  const sum = () => {
    let left = product();
    while (tokens[i] === "+" || tokens[i] === "-") { const op = tokens[i++], a = left, b = product(); left = op === "+" ? (s) => a(s) + b(s) : (s) => a(s) - b(s); }
    return left;
  };
  const product = () => {
    let left = power();
    while (["*", "/", "%"].includes(tokens[i])) { const op = tokens[i++], a = left, b = power(); left = op === "*" ? (s) => a(s) * b(s) : op === "/" ? (s) => a(s) / b(s) : (s) => a(s) % b(s); }
    return left;
  };
  const power = () => {
    if (tokens[i] === "-") { i++; const a = power(); return (s) => -a(s); }
    const a = one();
    if (tokens[i] !== "**") return a;
    i++;
    const b = power();
    return (s) => a(s) ** b(s);
  };
  const one = () => {
    const t = tokens[i++];
    if (t === "(") { const a = sum(); take(")"); return a; }
    if (t === "Math.PI") return () => Math.PI;
    if (t?.startsWith("Math.") && Object.hasOwn(FUNCTIONS, t.slice(5))) {
      const f = FUNCTIONS[t.slice(5)], args = [];
      take("(");
      do args.push(sum()); while (tokens[i] === "," && ++i);
      take(")");
      return (s) => f(...args.map((a) => a(s)));
    }
    if (t?.startsWith("s[")) { const n = Number(t.slice(2, -1)); return (s) => s[n]; }
    if (/^\d/.test(t ?? "")) return () => Number(t);
    throw new Error(`can't read the sum ${text}`);
  };
  const f = sum();
  if (i !== tokens.length) throw new Error(`can't read the sum ${text}`);
  compiled.set(text, f);
  return f;
}
