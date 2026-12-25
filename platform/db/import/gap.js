// Today's Mind the Gap rows (the Gap tab) in the new platform's shape. Agreed with J, 24-25 Dec 2026 (platform/DECISIONS.md):
//   - levels go from 0-2 to 1-3 (1 Emerging, 2 Expected, 3 Exceeding);
//   - "reached" keeps only the levels they really had 5 in a row at. Today a topic that starts at Expected counts Emerging
//     as reached, so some topics can be removed without answering anything: those now need finishing.
import { GAP_LV } from "./codegs.js";

const REASONS = { exit: "exit-wrong", dn: "donow", test: "test", lesson: "lesson" }; // "lesson" doesn't say which colour: kept until that lesson is next checked
const whyNow = (why, lesson) => (why === "dn" && lesson ? `donow:${lesson}` : REASONS[why] || why);
const whole = (v, least, most) => (Number.isFinite(+v) ? Math.max(least, Math.min(most, Math.round(+v))) : least);
const isTime = (v) => Number.isFinite(v) && v > 0;

// the highest level with 5 in a row since the topic was last added, from the topic's own history: [[time, what, why, level from 0]]
function reallyReached(hist) {
  const from = hist.findLastIndex((h) => h[1] === "in");
  let reached = 0;
  const when = {};
  for (const [t, what, , level] of hist.slice(Math.max(0, from))) {
    if (what === "up") { reached = Math.max(reached, level + 1); when[level + 1] = t; }
    if (what === "down") reached = Math.min(reached, level);
  }
  return { reached, when, addedAt: from < 0 ? null : hist[from][0] };
}

// row: { listed, level: the Level cell, reasons: the Reasons cell, state: the State cell read as JSON, or not an object when it
// can't be read }. updated: ms or null. gapLevel: the student's Mind the Gap level. hasQuestions: whether the topic has any.
// -> the gap table's columns
export function gapRow({ listed, level, reasons, state, updated }, { gapLevel, hasQuestions }) {
  const S = state && typeof state === "object" && !Array.isArray(state) ? state : {};
  const hist = (Array.isArray(S.hist) ? S.hist : []).filter((h) => Array.isArray(h) && isTime(h[0]) && [0, 1, 2].includes(h[3]));
  const { reached, when, addedAt } = reallyReached(hist);
  const since = addedAt ?? (isTime(S.at) ? S.at : updated), at = (ms) => (isTime(ms) ? new Date(ms).toISOString() : null);

  const why = S.why && typeof S.why === "object" ? S.why : Object.fromEntries(reasons.split(",").map((x) => x.trim()).filter(Boolean).map((x) => [x, 1]));
  const lastly = (name) => hist.findLast((h) => h[2] === name && (h[1] === "in" || h[1] === "down"))?.[0] ?? since;
  const now = listed ? Object.fromEntries(Object.entries(why).map(([name, lesson]) => {
    const l = typeof lesson === "string" && lesson ? lesson.toUpperCase() : null;
    return [whyNow(name, l), { lesson: l, at: lastly(name) }];
  })) : {};

  const cleared = gapLevel > 0 && reached >= gapLevel, clearedAt = cleared ? when[gapLevel] ?? when[reached] : null;
  const typ = {};
  for (const [k, v] of Object.entries(S.typ && typeof S.typ === "object" ? S.typ : {})) {
    const m = /^([0-2]):(\d+)$/.exec(k);
    if (m && Array.isArray(v)) typ[`${+m[1] + 1}:${m[2]}`] = [whole(v[0], 0, 99), [0.25, 0.5, 1, 2].includes(+v[1]) ? +v[1] : 1];
  }
  const strings = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);
  const n = GAP_LV.indexOf(level);
  return {
    in_list: listed, level: n < 0 ? null : n + 1, reached, reasons: now, held: null, waiting: !!listed && !hasQuestions, question: null,
    added_at: at(since), cleared_at: at(clearedAt), cleared_level: clearedAt ? gapLevel : null, removed_at: at(S.rm),
    state: {
      prov: S.prov ? 1 : 0, tries: whole(S.tries ?? 0, 0, 9), run: whole(S.run ?? 0, 0, 4), typ, up: strings(S.up).slice(-12), seen: strings(S.seen).slice(-400),
      n: whole(S.n ?? 0, 0, 1e6), ok: whole(S.ok ?? 0, 0, 1e6), last: null, cleared,
      hist: hist.map(([t, what, name, l]) => [t, what, REASONS[name] || name || "", l + 1]),
    },
  };
}

// Mastery: the exit tickets a teacher marked are noted in the state, because those can confirm an improving topic and the
// ones the computer marked can't (J, 25 Dec 2026). marked: Map "student id|objective|ref" -> [times], from Mastery evidence
export function noteTeacherMarks(state, studentId, objective, marked) {
  if (!state || typeof state !== "object" || !state.act || typeof state.act !== "object") return state;
  const act = Object.fromEntries(Object.entries(state.act).map(([ref, e]) => {
    const times = Array.isArray(e) && ["exit", "exitB"].includes(e[1]) ? marked.get(`${studentId}|${objective}|${ref}`) : null;
    return [ref, times?.some((t) => Math.abs(t - e[0]) < 1000) ? [...e.slice(0, 4), 1] : e];
  }));
  return { ...state, act };
}
