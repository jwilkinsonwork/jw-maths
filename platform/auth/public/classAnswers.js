// The class's answers on the board (build step 5, part 4d): the We do tally, and the votes on a multiple-choice question. For the lesson's
// own slides to copy, and used by the tests, which compare it with today's lesson page. Nothing here draws anything or talks to anything:
// the answers come with each student's check-in (studentsOf in liveClass.js). Decisions: platform/DECISIONS.md, "How part 4d works".
//
//   weDo        a We do: the answers that have been sent, grouped, and who hasn't sent one
//   workingOf   one student's working for it, on the board
//   votes       a multiple-choice question: how many chose each
//   verdict     and whether to move on
//
// Showing an answer to the class, and closing the voting, are joinLive's show(): "W" and the question, the question, and "L" and the question.

const words = (v) => String(v ?? "").trim();
// the same answer, however it was typed: 1,200 and 1200, "x = 3" and "3", "approx 4.0" and 4
export function same(answer) {
  const s = String(answer || "").toLowerCase().replace(/[−–]/g, "-").replace(/≈|~|approx\w*|about/g, "").replace(/(\d),(?=\d{3}(\D|$))/g, "$1").trim(), n = s.match(/-?\d+(\.\d+)?/g);
  return n ? n.map(Number).join(",") : s.replace(/[^a-z0-9]+/g, " ").trim();
}

// classes: [{ c: a class, as /live/open gave it, students: studentsOf() for it }], the ones that are picked, or only one of them.
// key: the We do's id. since: Start fresh was pressed then (Date.now()). names: Show names is on. shown: a Set of ids: those whose names have been
// shown one at a time, and stay until they're hidden
// -> { sent: [{ i, id, cls, name, label, named, answer, at, later: [[answer, at]] }], in the order they came,
//      groups: [{ answer, n, wide: % , who: [places in sent] }], the most common first,
//      none: { n, wide, who: [{ id, cls, label, named, out: not in the lesson yet, blocked }] } or null, say }
export function weDo({ classes, key, since = 0, names = false, shown = new Set() }) {
  const here = classes.flatMap((x) => x.students), named = (id) => names || shown.has(id);
  const sent = here.map((s) => ({ s, v: s.wd?.[key] })).filter(({ v }) => v && words(v[0]) && v[1] >= since).sort((a, b) => a.v[1] - b.v[1])
    .map(({ s, v }, i) => ({ i, id: s.id, cls: s.cls, name: s.name, named: named(s.id), label: named(s.id) ? s.name : `Student ${i + 1}`, answer: v[0], at: v[1], later: Array.isArray(v[2]) ? v[2] : [] }));
  const done = new Set(sent.map((x) => x.id)), joined = new Set(here.map((s) => s.id));
  // in the lesson and not sent, then on the class list and not in the lesson. Of all the classes, only those with somebody in it
  const waiting = [...here.filter((s) => !done.has(s.id)).map((s) => ({ id: s.id, cls: s.cls, name: s.name, out: false, blocked: !!s.blocked })),
    ...classes.filter((x) => classes.length === 1 || x.students.length).flatMap(({ c }) => c.students.filter((s) => !joined.has(s.id)).map((s) => ({ id: s.id, cls: c.id, name: s.name, out: true, blocked: false })))]
    .sort((a, b) => a.out - b.out || a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
  const by = Object.create(null); // as many of each: whole numbers first, the smallest first, which is how an object keeps them
  for (const x of sent) (by[same(x.answer)] ??= { answer: x.answer, who: [] }).who.push(x.i);
  const all = Object.values(by).sort((a, b) => b.who.length - a.who.length), most = Math.max(1, ...all.map((g) => g.who.length));
  return {
    sent, groups: all.map((g) => ({ ...g, n: g.who.length, wide: (g.who.length / most) * 100 })),
    none: waiting.length ? { n: waiting.length, wide: (waiting.length / Math.max(most, waiting.length)) * 100,
      who: waiting.map(({ name, ...x }, i) => ({ ...x, named: named(x.id), label: named(x.id) ? name : `Student ${sent.length + i + 1}` })) } : null,
    say: `${sent.length} of ${sent.length + waiting.length} sent`,
  };
}

const holds = (pad) => (pad && (pad.s?.length || words(pad.t)) ? pad : null);
export const TRIES = 4, TRY_AGAIN = 3000; // their working can be a few seconds behind their answer: ask this many times, this far apart
// One of sent, large. pads: all of that student's notepads, as notepads() gives them, or null while they're being asked for. tries: how many times
// they have been. -> { label, place: "2 of 9", first, last, answer, at, pad, say, again: ask again soon, canWrite, later: [{ answer, at, pad }] }
// canWrite: "Write on it" shows only while the name does. It marks the notepad key, with mark()
export function workingOf(tally, i, key, pads, tries = 1) {
  const x = tally.sent[i], of = (place) => holds(pads?.[place]?.data), pad = of(`${key}~s1`) ?? of(key), again = !!pads && !pad && tries < TRIES;
  return {
    label: x.label, place: `${i + 1} of ${tally.sent.length}`, first: i === 0, last: i === tally.sent.length - 1, answer: x.answer, at: x.at, pad, again, canWrite: x.named,
    say: pad ? "" : !pads ? "Loading their working…" : again ? "Their working hasn't come through yet. Trying again…" : "No working in their notepad for this We do.",
    later: x.later.map(([answer, at], n) => ({ answer, at, pad: of(`${key}~s${n + 2}`) })),
  };
}

// ---------- a multiple-choice question ----------

// students: from studentsOf(). id: the question's. n: how many choices it has. since: Start fresh was pressed then
// -> { counts: [how many chose each], who: [their names, by choice], in, of, say }
export function votes({ students, id, n, since = 0 }) {
  const who = Array.from({ length: n }, () => []);
  for (const s of students) { const v = s.mc?.[id]; if (v && v[0] < n && v[1] >= since) who[v[0]].push(s.name); }
  for (const w of who) w.sort((a, b) => a.localeCompare(b));
  const counts = who.map((w) => w.length), all = counts.reduce((a, b) => a + b, 0);
  return { counts, who, in: all, of: students.length, say: `${all} of ${students.length} student${students.length === 1 ? "" : "s"} have answered` };
}
const ENOUGH = 75; // % right to move on, as today
// counts: the votes, or as they were counted by hand. right: which choice is. -> null (nobody has answered) or { go: move on, say, right: %,
// wrong: the one or two most common wrong choices: [{ i, n }] }
export function verdict(counts, right) {
  const all = counts.reduce((a, b) => a + b, 0);
  if (!all) return null;
  const pct = Math.round((counts[right] / all) * 100), go = pct >= ENOUGH;
  return { go, say: go ? "Move on" : "Reteach", right: pct, wrong: counts.map((n, i) => ({ i, n })).filter((x) => x.i !== right && x.n > 0).sort((a, b) => b.n - a.n).slice(0, 2) };
}
