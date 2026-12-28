// Today's lesson and unit names in an export, changed to their ids on the new platform (J, 27 Dec 2026). The names come from
// the fixed list, platform/db/lesson_ids.json. One that isn't on it is never guessed at: every one is collected, and the
// import stops with the whole list before it touches the database.
//
// Changed: the columns that hold a name, and the names inside results, tests, Do Nows, strengths, Mind the Gap and the lesson
// list. Left as they are: question ids inside a lesson, and words people typed or read (notes, feedback, error messages).
import { lessonName } from "../../auth/src/lessonIds.js";
import { clsYear } from "./codegs.js";

const LESSON_FIRST = ["E", "M", "L", "R", "F"], TOPIC_FIRST = ["H", "J", "C"]; // what a piece of evidence is about: "E:U5-L1:exA0", "H:U5-L1#1", "T:<test>:U5-L1#1"
const list = (v, f) => (Array.isArray(v) ? v.map((x) => (x && typeof x === "object" ? f(x) : x)) : v);

export function newNames(names) {
  const unlisted = new Map(); // "lesson U99-L1" -> where it's named: Map(tab -> [rows])
  const missing = (rec, what, name) => {
    const at = unlisted.get(`${what} ${name}`) || new Map();
    unlisted.set(`${what} ${name}`, at);
    if (!at.has(rec.tab)) at.set(rec.tab, []);
    if (!at.get(rec.tab).includes(rec.row)) at.get(rec.tab).push(rec.row);
    return name;
  };
  const lesson = (rec, name) => (name ? names.lesson(name) ?? missing(rec, "lesson", name) : name);
  const unit = (rec, name) => (name ? names.unit(name) ?? missing(rec, "unit", name) : name);
  const upTo = (mark, f) => (rec, s) => { const i = String(s).indexOf(mark); return i < 0 ? f(rec, s) : f(rec, s.slice(0, i)) + s.slice(i); };
  const topic = upTo("#", lesson), question = upTo("|", (rec, name) => (name === "X" ? name : lesson(rec, name))); // "U5-L1#2"; "U5-L1|a0-green-1". X: a test question on several lessons
  const evidence = (rec, ref) => {
    if (!ref) return ref;
    const [kind, ...rest] = ref.split(":");
    if (LESSON_FIRST.includes(kind) && rest.length) return [kind, lesson(rec, rest[0]), ...rest.slice(1)].join(":");
    if (TOPIC_FIRST.includes(kind) && rest.length) return [kind, topic(rec, rest[0]), ...rest.slice(1)].join(":");
    if (kind === "T" && rest.length > 1) return [kind, rest[0], topic(rec, rest[1]), ...rest.slice(2)].join(":");
    return missing(rec, "evidence", ref); // no kind that Code.gs writes
  };
  // the label over a Do Now question, as people read it: "OUR MISTAKES · U5 L1 Rounding" -> "OUR MISTAKES · Unit 5, Lesson 1: Rounding"
  const label = (cls, text) => {
    const m = typeof text === "string" ? /^((?:[^·]* · )?)((?:Y\d+ )?U\d+ L\d+)(?:\s+(.*))?$/s.exec(text) : null, id = m && names.lesson(m[2]);
    return id ? m[1] + lessonName(names.about(id), clsYear(cls), m[3]) : text;
  };

  return {
    lesson,
    // a row's own columns. The unit is the lesson's, because today an early lesson's or a Year 7 lesson's just says "Unit"
    rename(rec, v) {
      if (v.Lesson) v.Lesson = lesson(rec, v.Lesson);
      if (v.Unit) v.Unit = v.Lesson ? names.about(v.Lesson)?.unit ?? v.Unit : unit(rec, v.Unit);
      if (v.Objective) v.Objective = topic(rec, v.Objective);
      if (v.Ref) v.Ref = evidence(rec, v.Ref);
      if (rec.tab === "Do Now cycle" && v.Question) v.Question = question(rec, v.Question);
    },
    // what a cell that holds JSON says
    inside(rec, v, col, x) {
      const on = `${rec.tab} ${col}`;
      if (on === "Books Progress" && Array.isArray(x?.dn)) {
        x.dn = list(x.dn, (d) => ({ ...d, ...(d.topic && { topic: label(v.Class, d.topic) }), ...(typeof d.src === "string" && { src: question(rec, d.src) }), ...(typeof d.o === "string" && { o: topic(rec, d.o) }) }));
      }
      if (on === "Do Now sets Questions") return list(x, (q) => ({ ...q, ...(typeof q.src === "string" && { src: question(rec, q.src) }), ...(q.tag && { tag: label(v.Class, q.tag) }) }));
      if (on === "Unit tests Details") return list(x, (q) => ({ ...q, ...(q.l && q.l !== "X" && { l: lesson(rec, q.l) }) }));
      if (on === "Unit tests Steps") return Array.isArray(x) ? x.map((s) => (Array.isArray(s) && s[4] ? [...s.slice(0, 4), question(rec, String(s[4])), ...s.slice(5)] : s)) : x;
      if (on === "Mastery State" && x?.act && typeof x.act === "object") x.act = Object.fromEntries(Object.entries(x.act).map(([ref, e]) => [evidence(rec, ref), e]));
      if (on === "Gap State" && x?.why && typeof x.why === "object") x.why = Object.fromEntries(Object.entries(x.why).map(([why, l]) => [why, typeof l === "string" ? lesson(rec, l) : l]));
      return x;
    },
    // null, or why the import has to stop
    stop() {
      if (!unlisted.size) return null;
      const lines = [...unlisted].map(([name, tabs]) => `  ${name}: ${[...tabs].map(([tab, rows]) => `${tab} ${tab.endsWith(".json") ? "" : `row${rows.length > 1 ? "s" : ""} `}${rows.slice(0, 5).join(", ")}${rows.length > 5 ? ` and ${rows.length - 5} more` : ""}`).join("; ")}`);
      return `Nothing was imported: ${unlisted.size} name(s) in the export aren't on the list in platform/db/lesson_ids.json. Give each lesson and unit a line there, then run it again.\n${lines.join("\n")}`;
    },
  };
}
