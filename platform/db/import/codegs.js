// What today's Code.gs writes: every tab of the records sheet with its columns, in order, and Code.gs's own
// rules for tidying class names and matching student names. A test (test/import_codegs.test.js) reads
// src/live/Code.gs and fails if these lists and Code.gs's differ.

export const TABS = {
  "Classes": ["Class", "Name", "Book code", "Student ID"],
  "Books": ["Handed in", "Unit", "Unit title", "Class", "Name", "Lesson", "Lesson title", "File", "Summary", "Progress"],
  "Students": ["Class", "Name", "Groups", "Parent code", "Email", "Level"],
  "Student history": ["Student ID", "Class", "Name", "From", "Until"],
  "Results": ["Time", "Class", "Name", "Lesson", "Data"],
  "Set lessons": ["ID", "Set", "Class", "Lesson", "Lesson title", "Unit", "Due", "Set by"],
  "Excused": ["Class", "Name", "Lesson", "By", "At"],
  "Marks": ["Class", "Name", "Lesson", "Question", "Verdict", "By", "At"],
  "Taught": ["Time", "Class", "Lesson"],
  "Not counted": ["Time", "Class", "Lesson", "By"],
  "Redo": ["ID", "Set", "Class", "Name", "Lesson", "Lesson title", "Parts", "Note", "Status", "Done", "Set by", "Question names"],
  "Tags": ["When", "Lesson", "Question", "Answer", "Misconception", "Why", "Class", "Student", "By", "Id", "Status", "Done"],
  "Question feedback": ["Time", "Class", "Name", "Lesson", "Chapter", "Key", "Kind", "Text", "Ink", "By", "Id", "Status", "Question", "Answer"],
  "Stuck": ["ID", "Flagged", "Class", "Name", "Lesson", "Question", "Wrong in a row", "Status", "Seen", "Question key"],
  "Notes": ["ID", "Sent", "Class", "Name (empty = whole class)", "Note", "Needs an answer", "Lesson"],
  "Note replies": ["Note ID", "Class", "Name", "Answer", "Answered", "Seen"],
  "Book questions": ["ID", "Submitted", "Class", "Name", "Lesson", "Attempt", "Question ID", "Question", "Model answer", "Final answer", "Auto check", "Handwriting file", "Status", "Feedback", "Marked"],
  "Revision": ["When", "Class", "Student", "Unit", "Lesson", "Question", "Status"],
  "Do Now sets": ["Class", "Lesson", "Made", "Mode", "Questions", "Checked"],
  "Do Now cycle": ["Class", "Question", "Lesson title", "Which question", "Status", "Times shown", "Last shown", "Last % wrong first time", "Next check", "Updated"],
  "Errors": ["Time", "Where", "Version", "Message", "Detail", "Who", "Device"],
  "Unit tests": ["ID", "Finished", "Class", "Name", "Unit", "Unit name", "Attempt", "Score", "Out of", "Score at the time limit", "Seconds", "Calculator", "Details", "Steps"],
  "Test voids": ["ID", "Stopped", "Class", "Name", "Unit", "Unit name", "Why", "Got to question", "Answered", "Questions", "Seconds", "Started"],
  "Sign-ins": ["When", "Class", "Name", "What", "Lesson", "Minutes"],
  "Leaving lessons": ["Left", "Class", "Name", "Lesson", "Section", "Kind", "Seconds", "Question", "Window narrowed", "Back"],
  "Mastery evidence": ["When", "Student ID", "Class", "Name", "Objective", "Source", "Right", "Out of", "Ref", "Detail", "By"],
  "Mastery": ["Student ID", "Class", "Name", "Objective", "Title", "Status", "Score", "Flagged", "Due", "Updated", "State"],
  "Gap": ["Student ID", "Class", "Name", "Objective", "In", "Level", "Reached", "Reasons", "Updated", "State"],
  "Gap targets": ["Class", "Name", "Target", "Updated", "By"],
  "Company actions": ["When", "Request", "Details", "Result"],
};

// The older Hand-in log is its own spreadsheet (not in the Export); it can be given as a separate CSV.
export const HANDIN_LOG = ["Time", "Lesson", "Class", "Name", "Score", "PDF"];

// The class Code.gs's load test uses: never real work.
export const LOAD_CLASS = "ZZLOAD";

// The first school (S1 in Code.gs): J's own. While its permissions page has never been saved, Code.gs gives its teachers
// these (perms() in Code.gs). Any other school's teachers get nothing until the page is saved.
export const FIRST_SCHOOL = "s1";
export const FIRST_SCHOOL_PERMS = { roles: { teacher: { students: 1, "set:gap": 1 } }, people: {} };

// Code.gs's pass mark (ruleOf() in Code.gs): 60% right, unless the class has its own ("thr" in CLASS_RULES; 0 is none).
export const PASS_MARK = 60;
export const classPassMark = (thr) => (thr === undefined || thr === null ? null : Math.max(0, Math.min(100, Math.round(+thr || 0))));

// Code.gs's mastery levels in the Gap tab ("Level" column), in order.
export const GAP_LV = ["Emerging", "Expected", "Exceeding"];

// ----- Code.gs's own tidying rules, ported exactly -----

// clean(s, n): only these characters, trimmed, at most n (default 40)
export function clean(s, n) {
  return String(s ?? "").replace(/[^\w \-'.:·()=+−/]/g, "").trim().slice(0, n || 40);
}
export function cleanCls(c) {
  return clean(c, 12).toUpperCase();
}
export function cleanName(n) {
  return String(n ?? "").replace(/[^\p{L}\p{N} \-'.,]/gu, "").replace(/\s+/g, " ").replace(/\s*,\s*/g, ", ").replace(/^[ ,]+|[ ,]+$/g, "").slice(0, 40);
}
function flip(n) {
  n = cleanName(n);
  if (!n || n.indexOf(",") >= 0) return n;
  const w = n.split(" ");
  return w.length < 2 ? n : w[w.length - 1] + ", " + w.slice(0, -1).join(" ");
}
// "Nia Cole" and "Cole, Nia" are the same student
export function nameKey(n) {
  return flip(n).toLowerCase();
}
export function cleanUser(u) {
  return String(u ?? "").trim().toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 30);
}
// the year group a class name starts with (8X2 -> 8)
export function clsYear(c) {
  const m = String(c || "").match(/^(\d{1,2})/);
  return m ? +m[1] : null;
}
export const STUDENT_ID = /^s[a-z0-9]{8}$/;
