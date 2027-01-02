// Mind the Gap's rules, on one student's row for one topic (build step 4, part 4). No database here: gap.js and checks.js
// load and save the rows. Decisions: platform/DECISIONS.md, "How part 4 works".
//
// A row: { listed, level, reached, reasons, held, waiting, addedAt, clearedAt, clearedLevel, removedAt, question, s }.
//   level: working at 1 Emerging, 2 Expected or 3 Exceeding. reached: the highest with 5 in a row since it was added.
//   reasons: { why: { lesson, at, stays } }. held: the same with their level, flagged while Mind the Gap was off.
//   s: { prov, tries, run, typ, up, seen, n, ok, last, cleared, hist, from }. n: questions answered, ever. from: what n was when it went on the list
// Times are in milliseconds.
import { COLOURS } from "./reading.js";
import { percentNeeded } from "./completion.js";

const IN_A_ROW = 5;
const LEVEL = { green: 1, yellow: 2, red: 3 };
const START = 2;     // a missing or wrong exit ticket, or a wrong Do Now, starts at Expected: a guess, so two wrong drop it to Emerging
const GUESS_TRIES = 2;

export const newRow = () => ({
  listed: false, level: null, reached: 0, reasons: {}, held: {}, waiting: false, addedAt: null, clearedAt: null, clearedLevel: null, removedAt: null, question: null,
  s: { prov: 0, tries: 0, run: 0, typ: {}, up: [], seen: [], n: 0, ok: 0, last: null, cleared: false, hist: [] },
});

// at or above their Mind the Gap level. While it's off for them (level 0): what it was
export const isCleared = (g, gapLevel) => (gapLevel ? g.reached >= gapLevel : !!g.s.cleared);
const log = (g, t, what, why, level) => { g.s.hist.push([t, what, why, level]); g.s.hist = g.s.hist.slice(-60); };

// ---------- why a topic goes on the list ----------

// The colours whose wrong answers count: those their level needs. With no level set: up to their Mind the Gap level.
const coloursFor = (level, gapLevel, settings) => COLOURS.filter((c) => (level ? percentNeeded(c, level, settings) !== null : LEVEL[c] <= gapLevel));

// What this lesson's work says about one of its own topics, now. r: readLesson's. lo: the L.O.
// person: { level, gapLevel, settings }. counts(question): whether an answer still counts (not from before the topic was cleared)
// unfinished: false if unfinished work doesn't count (excused, complete, no level set, or it's been cleared since)
// -> { found: [{ why, level, prov, up, marked }], putRight: [reasons to take off], markedWrong }
//    marked: it's there because a teacher pressed ✗. markedWrong: whether one still stands
export function lessonFindings(r, lo, person, { counts, unfinished }) {
  const { level, gapLevel, settings } = person, found = [], putRight = [];
  const activity = r.work.filter((q) => q.colour), mine = (c) => activity.filter((q) => q.colour === c && q.lo === lo);
  const enough = (right, of) => right * 100 >= settings.gapF * of;
  const first = (qs) => qs.filter((q) => q.went === 1 && counts(q.k)).length;

  // a good Yellow clears a weak Green: 70% of all of this L.O.'s Yellow right first time, not just the ones they answered
  const yellow = mine("yellow"), goodYellow = yellow.length > 0 && enough(first(yellow), yellow.length);
  if (goodYellow) putRight.push("wrong-green");
  for (const c of coloursFor(level, gapLevel, settings)) {
    const tried = mine(c).filter((q) => q.went && counts(q.k));
    if (tried.length && !enough(first(tried), tried.length) && !(c === "green" && goodYellow)) found.push({ why: `wrong-${c}`, level: LEVEL[c], prov: false, up: [] });
  }
  if (unfinished && level) {
    // a colour is short when both L.O.s together are below the set number: then each L.O. that is itself below the percent
    for (const c of COLOURS) {
      const percent = percentNeeded(c, level, settings), all = activity.filter((q) => q.colour === c), qs = mine(c);
      if (percent === null || all.filter((q) => q.went).length >= Math.ceil((all.length * percent) / 100)) continue;
      if (qs.filter((q) => q.went).length * 100 < percent * qs.length) found.push({ why: `unfinished-${c}`, level: LEVEL[c], prov: false, up: [] });
    }
    for (const q of r.exitA) if (q.lo === lo && !q.submitted) found.push({ why: "exit-missing", level: START, prov: true, up: [] });
  }
  const putRightB = r.exitB.some((q) => q.lo === lo && q.went === 1);
  if (putRightB) putRight.push("exit-wrong");
  const exits = r.exitA.filter((q) => q.lo === lo), wrong = exits.filter((q) => q.went === 3);
  for (const q of wrong) if (counts(q.k) && !putRightB) found.push({ why: "exit-wrong", level: START, prov: true, up: q.type === null ? [] : [`t:${q.type}`], marked: q.teacher });
  // a teacher's ✓ over a wrong one puts it right (J, 27 Dec 2026)
  if (!putRightB && !wrong.length && exits.some((q) => q.teacher && q.went === 1)) putRight.push("exit-wrong");
  return { found: found.sort((a, b) => a.level - b.level || a.prov - b.prov), putRight, markedWrong: wrong.some((q) => q.teacher) };
}

// Unit tests and Do Now: a question above the student's Mind the Gap level never sends them (J, 25 Dec 2026). While Mind the
// Gap is off for them, everything is held with its level, and that's judged when it's switched back on; a topic that's on
// their paused list already takes no reason above the level they're working at.
const highest = (g, gapLevel) => gapLevel || (g.listed && !isCleared(g, gapLevel) ? g.level : 3);

// What a unit test says about one topic. wrong: the topic's questions that weren't fully right, [{ level, up }]. -> a finding, or null
export function testFinding(g, id, wrong, gapLevel) {
  const counts = wrong.filter((q) => q.level <= highest(g, gapLevel));
  return counts.length ? { why: `test:${id}`, level: Math.min(...counts.map((q) => q.level)), prov: false, up: [...new Set(counts.flatMap((q) => q.up))] } : null;
}
// What a lesson's Do Now says about one earlier topic. wrong: its questions they didn't get right first time, [{ level, up }].
// level null: the lesson's own four, and exit ticket questions, which always count. asked: the lowest level they were wrong at
// (0: one that always counts). They start at the same guess as after an exit ticket, whatever the question's colour.
export function doNowFinding(g, lesson, wrong, gapLevel) {
  const counts = wrong.filter((q) => (q.level ?? 0) <= highest(g, gapLevel));
  return counts.length ? { why: `donow:${lesson}`, level: START, prov: true, up: counts.flatMap((q) => q.up), asked: Math.min(...counts.map((q) => q.level ?? 0)) } : null;
}

const comesOff = (why) => why === "exit-missing" || why.startsWith("unfinished-"); // the rest have to be cleared

// Brings a row up to date with what a check found. found, putRight, markedWrong: as above; own: whether they're about the topic's
// own lesson (all its reasons are looked at again), only its exit tickets ("exit"), or only a Do Now somewhere else (false). answers: [{ type, level, right }], the
// lesson's own questions on this topic, which set how often each kind comes up. -> whether anything changed
export function bringUpToDate(g, { found, putRight = [], markedWrong = true, own = true, excused = false, answers = [] }, { t, lesson, gapLevel, stays, hasQuestions }) {
  const before = JSON.stringify(g);
  const cleared = isCleared(g, gapLevel);
  // a teacher's ✗ that's been changed or taken back never counted. On a topic that's been cleared, only what's held is left to look at
  if (own) for (const list of cleared ? [g.held] : [g.reasons, g.held]) if (list["exit-wrong"]?.marked && !markedWrong) delete list["exit-wrong"];
  let known = false; // an imported "lesson" reason doesn't say which: the reasons found now take its place, progress kept
  if (own && !cleared) {
    for (const list of [g.reasons, g.held]) {
      for (const [why, r] of Object.entries(list)) {
        if (own === "exit" && why !== "exit-wrong") continue;
        const still = found.some((f) => f.why === why);
        if (why === "lesson") { known ||= list === g.reasons; delete list[why]; } else if (comesOff(why) ? !still && (excused || !r.stays) : putRight.includes(why)) delete list[why];
      }
    }
  }
  const isNew = found.filter((f) => cleared ? !g.held[f.why] : !g.reasons[f.why] && !g.held[f.why]);
  const reason = (f) => ({ lesson, at: t, ...(comesOff(f.why) && stays && { stays: true }), ...(f.marked && { marked: true }) });
  if (!gapLevel && (!g.listed || cleared)) {
    for (const f of isNew) g.held[f.why] = { ...reason(f), level: f.level, prov: f.prov, up: f.up, ...(f.asked && { asked: f.asked }) };
    for (const { why, asked = 0 } of found) if (g.held[why]?.asked > asked) g.held[why].asked = asked; // wrong at a lower level since
  } else if (g.listed && !cleared) {
    for (const f of isNew) { // already on the list: a lower level takes it back down, and the run starts again
      g.reasons[f.why] = reason(f);
      if (!gapLevel || known) continue; // paused, or it was on for this already: progress stays as it is
      if (f.level < g.level) {
        Object.assign(g, { level: f.level, reached: Math.min(g.reached, f.level - 1), question: null });
        Object.assign(g.s, { prov: f.prov ? 1 : 0, tries: 0, run: 0 });
        log(g, t, "down", f.why, g.level);
      }
      g.s.up = [...g.s.up, ...f.up].slice(-12);
    }
  } else if (isNew.length) {
    putOnList(g, [...isNew.map((f) => ({ ...f, reason: reason(f) })), ...heldFindings(g, gapLevel)], { t, gapLevel, hasQuestions, answers });
  }
  offIfEmpty(g, t, gapLevel);
  return JSON.stringify(g) !== before;
}
// with every reason gone, it comes off by itself
function offIfEmpty(g, t, gapLevel, why = "put right") {
  if (!g.listed || Object.keys(g.reasons).length || isCleared(g, gapLevel)) return;
  g.listed = g.waiting = false;
  g.question = null;
  log(g, t, "out", why, g.level);
}

// ---------- a teacher's mark that's changed or rubbed out ----------
// J, 27 Dec 2026: that always undoes its effect, ✓ and ✗ alike: a topic it put on the list, took off, or sent back a level. So a
// row keeps how it stood each time a question's mark changed it: s.marks = { question: { right, wrong, none: { row, on, moved } } }.
//   on: whether Mind the Gap was on. moved: the change of mark that followed took it on or off the list, or changed their progress

const NAMED = (mark) => (mark === 1 ? "right" : mark === 0 ? "wrong" : "none");
const rowOf = ({ s: { marks, ...s }, ...g }) => structuredClone({ ...g, s });
const progress = (g) => [g.listed, g.reached, g.level, g.s.run];
const ahead = (a, b) => (a.reached - b.reached || a.level - b.level || a.s.run - b.s.run) > 0;
const fromElsewhere = (g) => Object.keys({ ...g.reasons, ...g.held }).filter((why) => /^(test|donow):/.test(why));

// marked: { question, was }, as checkLesson has it. update: brings the row up to date with the work, as marked now. -> whether anything changed
export function markChanged(g, r, { question, was }, { gapLevel }, update) {
  const q = [...r.exitA, ...r.exitB].find((x) => x.k === question), kept = g.s.marks?.[question];
  const before = JSON.stringify(g), row = rowOf(g), now = NAMED(q?.teacher ? (q.went === 1 ? 1 : 0) : null);
  if (kept) goBack(g, structuredClone(kept[now] || kept.none), gapLevel);
  update();
  if (g.listed && row.listed) g.addedAt = row.addedAt;
  if (JSON.stringify(rowOf(g)) === JSON.stringify(row)) return JSON.stringify(g) !== before;
  const here = { row, on: !!gapLevel, moved: String(progress(row)) !== String(progress(g)) };
  g.s.marks = { ...g.s.marks, [question]: { none: here, ...kept, [NAMED(was)]: here } }; // none: any mark before the first that's kept had changed nothing
  return true;
}
// to how it stood when it last had the mark that counts now, or before it had any
function goBack(g, { row, on, moved }, gapLevel) {
  const { marks } = g.s, had = fromElsewhere(row);
  // nothing else has happened to the topic since: exactly as it was. What this lesson's work says is looked at again next
  if (on === !!gapLevel && g.s.n === row.s.n && g.clearedAt === row.clearedAt && g.removedAt === row.removedAt && fromElsewhere(g).every((why) => had.includes(why))) {
    Object.assign(g, row, { s: { ...row.s, marks } });
  } else if (g.listed && row.listed && !isCleared(g, gapLevel) && !isCleared(row, gapLevel)) {
    // they've answered questions on it since, or something else has put it on: they keep whichever is further on
    g.reasons = { ...row.reasons, ...g.reasons };
    if (!moved || !ahead(row, g)) return;
    Object.assign(g, { level: row.level, reached: row.reached, question: null });
    Object.assign(g.s, { run: row.s.run, tries: row.s.tries, prov: row.s.prov });
  }
}

// They were absent after all: what this lesson put on the list for not finishing comes off, even if topics stay until
// they're cleared (J, 26 Dec 2026). -> whether anything changed
export function takeOffUnfinished(g, lesson, t, gapLevel) {
  if (isCleared(g, gapLevel)) return false;
  const before = JSON.stringify(g);
  for (const list of [g.reasons, g.held]) for (const [why, r] of Object.entries(list)) if (comesOff(why) && r.lesson === lesson) delete list[why];
  offIfEmpty(g, t, gapLevel);
  return JSON.stringify(g) !== before;
}

// they've answered a question on it since it went on their list. An imported topic doesn't say when that was: any answer counts
const started = (g) => g.s.n > (g.s.from ?? 0);
// The lesson was marked "Don't count it": what it put on the list before then comes off, whatever the reason and the clearing
// setting. A topic they've started stays exactly as it is, so no work disappears; one that something else put on too stays for
// that (J, 1 Jan 2027, D3). goes: whether what it put there at this time does. own: the topic is one of the lesson's own. -> whether anything changed
export function takeOffDismissed(g, lesson, { goes, own, t, gapLevel }) {
  const was = JSON.stringify(g), keep = (list) => Object.fromEntries(Object.entries(list).filter(([, r]) => r?.lesson !== lesson || !goes(r.at)));
  g.held = keep(g.held);
  const reasons = keep(g.reasons);
  if (g.listed && !isCleared(g, gapLevel) && !started(g) && Object.keys(reasons).length < Object.keys(g.reasons).length) {
    g.reasons = reasons;
    if (own) delete g.s.marks; // so changing a mark later can't put it back for what has just come off
    for (const { row } of Object.values(g.s.marks || {}).flatMap((x) => Object.values(x))) {
      Object.assign(row, { reasons: keep(row.reasons), held: keep(row.held) });
      if (!row.s.cleared && !Object.keys(row.reasons).length) row.listed = false;
    }
    offIfEmpty(g, t, gapLevel, "dismissed");
  }
  return JSON.stringify(g) !== was;
}

// "Don't count it" has been taken back: the topic is as it was before that changed it (J, 1 Jan 2027, fifth round). was: its row then.
// If something has happened to it since, that's kept too: they carry on from wherever they've got to, with the reasons put back.
export function putBackDismissed(g, was, { t, gapLevel, hasQuestions }) {
  const row = structuredClone(was), has = (x) => Object.keys({ ...x.reasons, ...x.held }), had = has(row);
  if (g.clearedAt !== row.clearedAt || g.removedAt !== row.removedAt) return; // they've finished with it since: it stays finished
  if (g.s.n === row.s.n && has(g).every((why) => had.includes(why))) Object.assign(g, row); // nothing has
  else {
    g.held = { ...row.held, ...g.held };
    if (row.listed) {
      if (g.s.n === row.s.n) g.level = Math.min(g.level ?? row.level, row.level); // and they start from the lowest of its reasons, as ever
      if (!g.listed) Object.assign(g, { listed: true, waiting: row.waiting });
      Object.assign(g, { addedAt: row.addedAt, reasons: { ...row.reasons, ...g.reasons } });
      Object.assign(g.s, { from: row.s.from, marks: { ...row.s.marks, ...g.s.marks } });
    }
  }
  if (gapLevel && !g.listed) addHeld(g, { t, gapLevel, hasQuestions }); // it's been switched on for them since
}

// what's held for a topic. Once Mind the Gap is on, a unit test or a Do Now counts only if a question at or below their level was wrong
export const heldFindings = (g, gapLevel) => Object.entries(g.held).filter(([why, r]) => !gapLevel || (why.startsWith("test:") ? r.level : r.asked ?? 0) <= gapLevel)
  .map(([why, { level, prov, up, asked, ...reason }]) => ({ why, level, prov, up: up || [], reason }));

// a topic goes on (or back on) the list: it starts from the lowest of its reasons, never above their Mind the Gap level,
// and nothing counts as reached until they've had 5 in a row
function putOnList(g, findings, { t, gapLevel, hasQuestions, answers = [] }) {
  const start = [...findings].sort((a, b) => a.level - b.level || a.prov - b.prov)[0];
  Object.assign(g, {
    listed: true, level: Math.min(start.level, gapLevel), reached: 0, reasons: Object.fromEntries(findings.map((f) => [f.why, f.reason])), held: {},
    waiting: !hasQuestions, addedAt: t, removedAt: null, question: null,
  });
  Object.assign(g.s, { prov: start.prov ? 1 : 0, tries: 0, run: 0, typ: {}, up: findings.flatMap((f) => f.up).slice(-12), cleared: false, from: g.s.n });
  for (const a of answers) countType(g, a.level, a.type, a.right);
  log(g, t, "in", findings.map((f) => f.why).join(", "), g.level);
}
export function addHeld(g, x) {
  const held = heldFindings(g, x.gapLevel);
  if (!held.length) return false;
  putOnList(g, held, x);
  return true;
}

// ---------- their level changing, and a unit's questions arriving ----------

// -> true if this clears the topic (their Mind the Gap level was lowered to one they've had 5 in a row at)
export function settleRow(g, { t, gapLevel }) {
  if (!g.listed || g.waiting || !gapLevel) return false;
  if (g.reached >= gapLevel) return g.s.cleared ? false : clear(g, { t, gapLevel });
  g.s.cleared = false; // their level has gone up since: there's more to reach
  if (g.level > gapLevel) Object.assign(g, { level: gapLevel, question: null }, { s: { ...g.s, run: 0, tries: 0 } });
  return false;
}
// the unit's questions are here now: the topic appears, unless it's become Secure
export function arrive(g, { t, gapLevel, secure }) {
  g.waiting = false;
  if (secure) { g.listed = false; g.reasons = {}; log(g, t, "out", "secure", g.level); return; }
  if (gapLevel) g.level = Math.min(g.level, gapLevel);
}
function clear(g, { t, gapLevel }) {
  g.s.cleared = true;
  Object.assign(g, { clearedAt: t, clearedLevel: gapLevel, held: {} });
  log(g, t, "cleared", "", gapLevel);
  return true;
}

// ---------- answering ----------

// how often a kind of question comes up: twice as often after a wrong answer, less after 3 right, less again after 6
function countType(g, level, type, right) {
  if (type === null || type === undefined) return;
  const e = (g.s.typ[`${level}:${type}`] ||= [0, 1]);
  if (right) { e[0]++; e[1] = e[0] >= 6 ? 0.25 : e[0] >= 3 ? 0.5 : e[1]; } else if (e[1] < 1) { e[0] = 0; e[1] = 1; } else e[1] = 2;
}

// one answer. -> { up: the level just reached or null, down, cleared: true if this answer cleared the topic }
export function step(g, { id, type }, right, { t, gapLevel }) {
  countType(g, g.level, type, right);
  const s = g.s, out = { up: null, down: false, cleared: false };
  s.n++;
  if (right) s.ok++;
  s.seen = [...s.seen, id].slice(-400);
  g.question = null;
  if (right) {
    if (++s.run >= IN_A_ROW) {
      out.up = g.level;
      g.reached = Math.max(g.reached, g.level);
      log(g, t, "up", "", g.level);
      g.level = Math.min(3, g.level + 1);
      Object.assign(s, { run: 0, prov: 0, tries: 0 });
      if (g.reached >= gapLevel && !s.cleared) out.cleared = clear(g, { t, gapLevel });
    }
  } else {
    s.run = 0;
    if (s.prov && g.level === START && ++s.tries >= GUESS_TRIES) {
      Object.assign(g, { level: 1, reached: 0 });
      Object.assign(s, { prov: 0, tries: 0 });
      out.down = true;
      log(g, t, "down", "tries", 1);
    }
  }
  return out;
}

// which question next: a kind at random, by weight, then one of that kind they haven't had. questions: [{ id, type }] at their level
export function pick(g, questions, slots = {}, random = Math.random) {
  for (const u of g ? g.s.up : []) { // the kinds that put it on the list come first
    const type = u.startsWith("t:") ? Number(u.slice(2)) : slots[u.slice(2)];
    if (type >= 0) g.s.typ[`${g.level}:${type}`] ||= [0, 2];
  }
  if (g) g.s.up = [];
  const types = [...new Set(questions.map((q) => q.type))], weight = (type) => (g && type !== null ? g.s.typ[`${g.level}:${type}`]?.[1] : null) ?? 1;
  let x = random() * types.reduce((n, type) => n + weight(type), 0);
  const type = types.find((y) => (x -= weight(y)) < 0) ?? types.at(-1);
  const seen = new Set(g ? g.s.seen : []), fresh = questions.filter((q) => !seen.has(q.id));
  const from = [fresh.filter((q) => q.type === type), fresh, questions].find((l) => l.length);
  return from[Math.floor(random() * from.length)];
}

export function removeFromList(g, t) {
  Object.assign(g, { listed: false, reasons: {}, removedAt: t, question: null });
  log(g, t, "removed", "student", g.level);
}
