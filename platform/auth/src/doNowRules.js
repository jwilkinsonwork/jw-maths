// Do Now for each class: which questions it gets, and what happens to each one afterwards (build step 4, part 6). No
// database here: doNow.js loads and saves. Decisions: platform/DECISIONS.md, "How part 6 works". The rules are today's
// (Code.gs, dnMake and the functions around it); test/do_now_codegs.test.js runs both side by side.
//
// A question is known by its lesson and its id there: "MA-Y8-U5-L3|a0-green-1". Times are in milliseconds.
//   cycle: Map(question -> { status, shown, last, pct, next, title, label }), as do_now_cycle
//   sets: [{ lesson, made, questions, checked }], every Do Now the class has had, as do_now_sets
// What changes is marked changed: true, to be saved.
const DAY = 864e5, WEEK = 7 * DAY;
const ENOUGH = 3;       // answers needed before a question is judged, or counts as a class mistake
const RECENT = 5;       // "Our mistakes" looks at the last 5 lessons the class did
const REST = 2;         // lessons a question rests for before it comes back
const LAST_TIME = 3;    // still wrong after being shown this many times: the teacher reteaches it
const CHECK_AFTER = 14 * DAY;

export const MODES = ["spaced", "mistakes", "mix"];
const WHY = { tag: "MISCONCEPTION", mistake: "OUR MISTAKES", again: "ONE MORE GO", check: "2-WEEK CHECK" };
// the mix: one question from the last lesson, one from 5 to 13 days ago, and so on
const MIX = [["LAST LESSON", null], ["LAST WEEK", [5, 13]], ["LAST MONTH", [20, 50]], ["LAST YEAR", [300, 800]]];

export const split = (question) => { const i = String(question).indexOf("|"); return i < 0 ? [question, ""] : [question.slice(0, i), question.slice(i + 1)]; };
const put = (cycle, question, x) => cycle.set(question, { status: null, shown: 0, last: 0, pct: null, next: 0, title: null, label: null, ...cycle.get(question), ...x, changed: true });

// ---------- after a Do Now: each of its questions moves on ----------

// answers(lesson, question): how each student in the class did on that question in that lesson's Do Now, [1 right first
// time | 2 later | 3 not yet]. Only answers to that exact question count (J, 25 Dec 2026).
export function moveOn({ sets, cycle }, lesson, answers, { now, threshold }) {
  for (const set of sets) {
    if (set.checked || set.lesson === lesson) continue;
    let waiting = false;
    for (const q of set.questions) {
      if (!q?.src || q.ev) continue;
      const got = answers(set.lesson, q.src), was = cycle.get(q.src) || { shown: 1 }, checking = was.status === "Checking";
      if (got.length < ENOUGH) {
        if (now - set.made <= WEEK) { waiting = true; continue; }
        put(cycle, q.src, checking ? { status: "Secured", next: now + WEEK } : { status: "Resting" }); // too few answers after a week: it comes back
      } else {
        const pct = Math.round((100 * got.filter((r) => r > 1).length) / got.length);
        if (pct >= threshold) put(cycle, q.src, { status: (was.shown || 1) >= LAST_TIME ? "Reteach" : "Resting", pct, next: 0 });
        else put(cycle, q.src, checking ? { status: "Done", pct, next: 0 } : { status: "Secured", pct, next: now + CHECK_AFTER });
      }
      q.ev = 1;
      set.changed = true;
    }
    if (!waiting) { set.checked = now; set.changed = true; }
  }
}

// ---------- which questions could go in one ----------

// "new", "check" (2 weeks after the class got it right), "again" (it's rested), or null: not now
function ready(x, sets, now) {
  if (!x?.status) return "new";
  if (x.status === "Secured") return x.next && now >= x.next ? "check" : null;
  if (x.status === "Resting") return new Set(sets.filter((s) => s.made > x.last).map((s) => s.lesson)).size >= REST ? "again" : null;
  return null; // on show, waiting for the class's answers, done with, or being retaught
}

// the lessons the class has done before this one, newest first. started: Map(lesson -> when)
export const lessonsDone = (started, lesson, now) => [...started].filter(([l, at]) => l !== lesson && at < now).sort((a, b) => b[1] - a[1]).map(([l]) => l);

// started: Map(lesson -> when the class did it), only lessons that are in the bank
// results: Map(lesson -> each student's latest results for it, [[question, 1 | 2 | 3], ...])
// tags: [{ lesson, question, at }], every misconception tag still open in the class
// bank(question): { title, label, versions: how many, name: the lesson, as people see it: "Unit 5, Lesson 3: Rounding" }, or undefined if it isn't in the bank
// -> { list: [{ src, lesson, why, pct, tags }], best first, last: the class's last lesson, started: with tagged lessons added }
export function candidates({ sets, cycle, started, results, tags, bank }, lesson, { now, threshold }) {
  const done = lessonsDone(started, lesson, now), recent = new Set(done.slice(0, RECENT)), found = new Map(), dated = new Map(started);
  const add = (l, k, x) => { const src = `${l}|${k}`; found.set(src, { src, lesson: l, pct: 0, tags: 0, recent: false, ...found.get(src), ...x }); };
  for (const l of done) {
    const tally = new Map();
    for (const student of results.get(l) || []) {
      const seen = new Set();
      for (const [question, r] of student) {
        const k = String(question ?? "").split("~")[0];
        if (!r || seen.has(k) || !bank(`${l}|${k}`)) continue;
        seen.add(k);
        const n = tally.get(k) || { of: 0, wrong: 0 };
        tally.set(k, { of: n.of + 1, wrong: n.wrong + (r > 1 ? 1 : 0) });
      }
    }
    for (const [k, { of, wrong }] of tally) {
      const pct = Math.round((100 * wrong) / of);
      if (of >= ENOUGH && pct >= threshold) add(l, k, { pct, recent: recent.has(l) });
    }
  }
  for (const { lesson: l, question, at } of tags) {
    const k = String(question ?? "").split("~")[0];
    if (l === lesson || !bank(`${l}|${k}`)) continue;
    add(l, k, { tags: (found.get(`${l}|${k}`)?.tags || 0) + 1 });
    if (!dated.has(l)) dated.set(l, at); // a tagged lesson nobody has a record of: dated by the tag
  }
  const list = [];
  for (const x of found.values()) {
    const when = ready(cycle.get(x.src), sets, now);
    if (!when || (when === "new" && !x.recent && !x.tags)) continue;
    list.push({ ...x, why: when !== "new" ? when : x.tags ? "tag" : "mistake" });
  }
  for (const [src, x] of cycle) {
    const [l] = split(src), when = ready(x, sets, now);
    if (!found.has(src) && l !== lesson && bank(src) && (when === "check" || when === "again")) list.push({ src, lesson: l, pct: x.pct || 0, tags: 0, why: when });
  }
  const rank = ["tag", "mistake", "again", "check"];
  list.sort((a, b) => rank.indexOf(a.why) - rank.indexOf(b.why) || b.tags - a.tags || b.pct - a.pct);
  return { list, last: done[0] || null, started: dated };
}

// four places, never two questions from one lesson. null: the lesson's own question
export function pick(mode, { list, last, started }, now) {
  const used = new Set(), out = [null, null, null, null];
  const take = (i, ok) => {
    const x = list.find((y) => !used.has(y.lesson) && ok(y));
    if (x) { used.add(x.lesson); out[i] = x; }
    return !!x;
  };
  if (mode === "mistakes") { for (let i = 0; i < 4 && take(i, () => true); i++); return out; }
  MIX.forEach(([, days], i) => take(i, (x) => {
    if (!days) return x.lesson === last;
    const ago = (now - (started.get(x.lesson) || 0)) / DAY;
    return ago >= days[0] && ago <= days[1];
  }));
  return out;
}

// ---------- making one ----------

// A Do Now that's being switched: the questions it had go back to how they were in the cycle
export function undo({ cycle }, set) {
  for (const q of set?.questions || []) if (q?.src && q.was && !q.ev) put(cycle, q.src, { status: q.was.st || null, shown: q.was.shown, last: q.was.last, next: q.was.next });
}
// The Do Now a class had before is used again, in place of the one that replaced it (undo that one first): its questions take their
// turns in the cycle back, unless they've moved on in another Do Now since. set: { made, questions }
export function usedAgain({ cycle }, set) {
  for (const q of set.questions) {
    if (!q?.src || !q.was || q.ev) continue;
    const now = cycle.get(q.src);
    if ((now?.shown || 0) === q.was.shown && (now?.last || 0) === q.was.last) put(cycle, q.src, { status: q.why === "check" ? "Checking" : "Showing", shown: q.was.shown + 1, last: set.made, next: 0 });
  }
}
// picked: what pick() gave -> the Do Now's four questions, and their places in the cycle
export function putOnShow({ cycle, bank }, mode, picked, now) {
  return picked.map((x, i) => {
    if (!x) return null;
    const was = cycle.get(x.src), { title, label, versions, name } = bank(x.src), shown = was?.shown || 0;
    put(cycle, x.src, { status: x.why === "check" ? "Checking" : "Showing", shown: shown + 1, last: now, pct: was?.pct ?? x.pct, next: 0, title, label });
    return {
      src: x.src, why: x.why, ver: Math.min(shown, versions - 1), tag: `${mode === "mix" ? MIX[i][0] : WHY[x.why]} · ${name}`,
      was: { st: was?.status || "", shown, last: was?.last || 0, next: was?.next || 0 },
    };
  });
}

// the teacher has retaught it: it comes back as a check in a week
export const RETAUGHT = (now) => ({ status: "Secured", next: now + WEEK });
