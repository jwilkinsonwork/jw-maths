// Which lessons a student has, and picking a unit test from them (build step 4, part 5). The plan and the way it's picked
// are today's (src/home.js, buildTest): test/test_build.test.js gives both the same random numbers and gets the same tests.
//
// Every test has 15 questions, as far as the lessons they've had allow:
//   5 easy, never stepped. 6 medium: 2 or 3 stepped, 2 or more worded, 1 or more on reasoning.
//   4 hard: 1 on more than one topic, 2 stepped, 1 or more on reasoning.
// A kind of question that has steps is stepped in one test and plain in the next.
export const PLAN = { easy: 5, medium: 6, hard: 4 };
export const LIMIT = 30 * 60;       // aim to finish in 30 minutes. They can go on after it
export const CALCULATOR_YEAR = 10;  // from this year on they choose whether it's a calculator test
export const LEVEL_NAMES = [null, "easy", "medium", "hard"];

// ---------- the lessons on a student's page ----------
// list: the school's setting "lessons", as the Lessons tab saves it: [{ id, year, classes: "8X2, 8X3", hide, url ... }]
// cls: { name, year } or null. published: has(lesson id). -> lesson ids ("U5-L1") in the list's order

// "Y8-U5-L1", "U5 L1" and "u5-l1" are the same lesson
export function lessonKey(id) {
  const m = /u(\d+)[\s-]*l(\d+)/i.exec(String(id ?? ""));
  return m ? `U${Number(m[1])}-L${Number(m[2])}` : null;
}
export function lessonsFor(list, cls, published) {
  const name = String(cls?.name ?? "").toUpperCase(), year = cls?.year ? String(cls.year) : "";
  const named = (classes) => { // class names can have spaces (8T/IB MA1), so they're separated by commas; older lists used spaces
    const all = String(classes).toUpperCase();
    if (all.split(/[,;]+/).map((c) => c.trim()).includes(name)) return true;
    const words = all.split(/[,;\s]+/).filter(Boolean);
    return name.split(/\s+/).every((w) => words.includes(w));
  };
  const out = new Set();
  for (const x of Array.isArray(list) ? list : []) {
    const id = lessonKey(x?.id);
    if (!id || x.hide || !(x.url || published.has(id))) continue;
    if (x.classes ? named(x.classes) : !x.year || !year || String(x.year) === year) out.add(id);
  }
  return [...out];
}
export const unitOf = (lesson) => lesson.split("-")[0];

// ---------- picking a test ----------
// questions: test_questions rows, in order: { id, kind, lesson_id, needs, level, marks, skill, worded, cross_topic, stepped, calculator }

// every kind of question they can be given, by level: { kind, lesson, questions, stepped, crossTopic, skill, worded }
export function pools(questions, lessons, calculator) {
  const out = { easy: [], medium: [], hard: [] }, found = new Map();
  const add = (q) => {
    if (!calculator && q.calculator) return;
    const level = LEVEL_NAMES[q.level], key = `${level} ${q.kind}`;
    let k = found.get(key);
    if (!k) {
      k = { kind: q.kind, lesson: q.lesson_id, questions: [], stepped: q.stepped, crossTopic: q.cross_topic, skill: q.skill, worded: q.worded };
      found.set(key, k);
      out[level].push(k);
    }
    k.questions.push(q);
  };
  const byLesson = Map.groupBy(questions, (q) => q.lesson_id);
  for (const id of lessons) for (const q of byLesson.get(id) || []) add(q);
  for (const q of byLesson.get(null) || []) if (q.needs.every((n) => lessons.includes(n))) add(q);
  return out;
}

const upTo = (n, random) => Math.floor(random() * n);
function shuffle(a, random) {
  for (let i = a.length - 1; i > 0; i--) { const j = upTo(i + 1, random); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// one try at a test. recent: kinds they've had in their last two tests. shownLast: { kind: "s" | "p" }, how it was last shown
function oneTry(P, recent, shownLast, random) {
  const used = new Set(), perLesson = {}, picks = [];
  const at = (level) => picks.filter((p) => p.level === level), count = (level, f) => at(level).filter((p) => f(p.k)).length;
  const take = (level, ok) => {
    const from = P[level].filter((k) => !used.has(k.kind) && ok(k));
    if (!from.length) return false;
    // spread over the lessons, away from what they've just had, and otherwise by chance
    const cost = (k) => (k.lesson ? (perLesson[k.lesson] || 0) * 10 : 0) + (recent.has(k.kind) ? 6 : 0) + random() * 4;
    const k = from.reduce((a, b) => (cost(b) < cost(a) ? b : a));
    used.add(k.kind);
    if (k.lesson) perLesson[k.lesson] = (perLesson[k.lesson] || 0) + 1;
    picks.push({ level, k, q: k.questions[upTo(k.questions.length, random)], shown: "" });
    return true;
  };
  const fill = (level, enough, ok) => { while (!enough() && take(level, ok)); };

  for (let i = 0; i < PLAN.easy; i++) take("easy", (k) => !k.crossTopic);
  const steps = 2 + upTo(2, random); // how many medium ones show their steps; up to 2 more that have steps are shown without, to compare
  for (let i = 0; i < steps + 2; i++) take("medium", (k) => k.stepped && (i < steps || count("medium", (x) => x.worded) >= 2 || k.worded));
  const full = (level) => () => at(level).length >= PLAN[level];
  if (!count("medium", (k) => k.skill === "R")) take("medium", (k) => k.skill === "R");
  fill("medium", () => count("medium", (k) => k.worded) >= 2 || full("medium")(), (k) => k.worded && !k.stepped);
  fill("medium", full("medium"), (k) => !k.stepped);
  fill("medium", full("medium"), () => true);
  take("hard", (k) => k.crossTopic);
  fill("hard", () => count("hard", (k) => k.stepped) >= 3, (k) => k.stepped && !k.crossTopic);
  if (!count("hard", (k) => k.skill === "R")) take("hard", (k) => k.skill === "R" && !k.crossTopic);
  fill("hard", full("hard"), (k) => !k.crossTopic);
  while (at("hard").length > PLAN.hard) {
    const i = picks.findLastIndex((p) => p.level === "hard" && !p.k.crossTopic && p.k.skill !== "R");
    if (i < 0) break;
    picks.splice(i, 1);
  }
  // with steps or without: first the kinds that were shown without them last time
  const order = (p) => ({ p: 0, s: 2 })[shownLast[p.k.kind]] ?? 1;
  for (const [level, want] of [["medium", steps], ["hard", 2]]) {
    shuffle(at(level).filter((p) => p.k.stepped), random).sort((a, b) => order(a) - order(b)).forEach((p, i) => { p.shown = i < want ? "s" : "p"; });
  }
  // harder later, and the one on more than one topic last
  return Object.keys(PLAN).flatMap((level) => at(level).sort((a, b) => a.k.crossTopic - b.k.crossTopic || a.q.marks - b.q.marks));
}
// how far a test is from the plan
function faults(t) {
  const n = (f, level) => t.filter((p) => (!level || p.level === level) && f(p)).length, stepped = n((p) => p.shown === "s", "medium"), reasoning = (p) => p.q.skill === "R";
  return [stepped < 2 || stepped > 3, n((p) => p.q.worded, "medium") < 2, n(reasoning, "medium") < 1, n((p) => p.shown === "s", "hard") !== 2, n(reasoning, "hard") < 1,
    n((p) => p.q.cross_topic) !== 1, n((p) => p.shown === "p") < 2].filter(Boolean).length;
}

// The best of 200 tries: the most questions, then the most lessons, then the fewest faults, then a middling number of marks.
// -> [{ id, shown }] in the order they're asked, or [] if there's nothing to ask
export function buildTest(questions, lessons, { calculator = false, recent = new Set(), shownLast = {}, random = Math.random } = {}) {
  const P = pools(questions, lessons, calculator), tries = [];
  for (let i = 0; i < 200; i++) tries.push(oneTry(P, recent, shownLast, random));
  const total = (t) => t.reduce((n, p) => n + p.q.marks, 0), covers = (t) => new Set(t.filter((p) => p.k.lesson).map((p) => p.k.lesson)).size;
  const most = Math.max(...tries.map((t) => t.length)), widest = Math.max(...tries.map(covers));
  const whole = tries.filter((t) => t.length === most && covers(t) === widest), least = Math.min(...whole.map(faults));
  const good = whole.filter((t) => faults(t) === least), totals = good.map(total).sort((a, b) => a - b), middle = totals[Math.floor(totals.length / 2)];
  const from = [0, 1, Infinity].map((d) => good.filter((t) => Math.abs(total(t) - middle) <= d)).find((l) => l.length);
  return from?.length ? from[upTo(from.length, random)].map((p) => ({ id: p.q.id, shown: p.shown })) : [];
}

// ---------- practise planning: one question with its steps, then another of the same kind without ----------
// missed: kinds they've got wrong without steps in their tests. last: the kind they've just had
// -> { withSteps: id, alone: id }, or null if there are none in the lessons they've had
export function planningPair(questions, lessons, { missed = new Set(), last = null, random = Math.random } = {}) {
  const P = pools(questions, lessons, false), kinds = [...P.medium, ...P.hard].filter((k) => k.stepped && k.questions.length > 1);
  if (!kinds.length) return null;
  const others = kinds.filter((k) => k.kind !== last), wanted = others.filter((k) => missed.has(k.kind));
  const from = wanted.length && random() < 0.7 ? wanted : others.length ? others : kinds;
  const k = from[upTo(from.length, random)], a = k.questions[upTo(k.questions.length, random)];
  const different = k.questions.filter((q) => q.text !== a.text), same = different.filter((q) => q.shape === a.shape);
  const twins = same.length ? same : different;
  return twins.length ? { withSteps: a.id, alone: twins[upTo(twins.length, random)].id } : null;
}
