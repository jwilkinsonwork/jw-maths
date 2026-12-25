// A made-up export of one school ("Test School C"): every tab Code.gs writes, with its exact columns,
// written the way Code.gs's Export writes CSV. Made-up names only. Each awkward case the importer must handle is here:
// a renamed and moved student, a student who left, two students with the same name in one class, an unknown student,
// a class row with no Student ID, load-test rows, a level conflict, rows of every retire candidate, Mastery keyed by
// "CLASS|name", JSON cut short, two in-progress copies of one lesson, a Results row with no hand-in, a reply to a deleted note,
// a blank row and a tab Code.gs doesn't write.
import { zipSync, strToU8 } from "fflate";
import { TABS, HANDIN_LOG } from "../../import/codegs.js";

// Code.gs's exportSchool() CSV, ported exactly
export function csv(v) {
  return v.map((r) => r.map((x) => {
    x = x instanceof Date ? x.toISOString() : String(x === null || x === undefined ? "" : x);
    return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x;
  }).join(",")).join("\n");
}

const D = (s) => new Date(s); // a date cell (exported as ISO, UTC)
const BEA = "Applewick, Bea", CAL = "Brackenridge, Cal", DOT = "Cinderford, Dot", DOROTHY = "Cinderford, Dorothy", ELI = "Dunmere, Eli",
  FAY = "Eskdale, Fay", GUS = "Foxhollow, Gus", HAL = "Gorsebrook, Hal", IVY = "Hazelmere, Ivy";
export const NAMES = [BEA, CAL, DOT, DOROTHY, ELI, FAY, GUS, HAL, IVY, "Nobody, Known", "Bea Applewick"];
export const ID = { bea: "sc0000001", cal: "sc0000002", dot: "sc0000003", eli: "sc0000004", fay1: "sc0000005", fay2: "sc0000006", gus: "sc0000007", ivy: "sc0000008" };
// 20 made-up students in 8A3, so one row gone stays under the 5% brake
export const FILLERS = Array.from({ length: 20 }, (_, i) => ({ id: `sc00001${String(i).padStart(2, "0")}`, name: `Testrow${String.fromCharCode(65 + i).toLowerCase()}, Pat`, code: `c1code01${String(i).padStart(2, "0")}` }));

export function baseTabs() {
  const signIns = [
    [D("2026-12-01T08:40:00Z"), "8A1", "Bea Applewick", "Signed in", "", ""],
    [D("2026-12-01T08:45:00Z"), "8A1", BEA, "Opened a lesson", "U5-L1", 25],
    ["", "", "", "", "", ""],
    [D("2026-07-10T08:40:00Z"), "7A1", IVY, "Signed in", "", ""],
  ];
  for (let i = 0; i < 40; i++) signIns.push([D(`2026-12-${String(2 + (i % 20)).padStart(2, "0")}T${String(8 + Math.floor(i / 20)).padStart(2, "0")}:30:00Z`), "8A1", CAL, "Signed in", "", ""]);
  return {
    "Classes": [
      ["8A1", BEA, "c1code0001", ID.bea],
      ["8A1", CAL, "c1code0002", ID.cal],
      ["8A1", DOT, "c1code0003", ID.dot],
      ["8A1", ELI, "c1code0004", ID.eli],
      ["8A2", FAY, "c1code0005", ID.fay1],
      ["8A2", FAY, "c1code0006", ID.fay2],
      ["8A2", GUS, "c1code0007", ID.gus],
      ["8A2", HAL, "c1code0008", ""],
      ["ZZLOAD", "Load, Test", "c1loadtest", "szzload01"],
      ...FILLERS.map((f) => ["8A3", f.name, f.code, f.id]),
    ],
    "Student history": [
      [ID.bea, "8A1", BEA, D("2026-09-02T08:00:00Z"), ""],
      [ID.cal, "8A1", CAL, D("2026-09-02T08:00:00Z"), ""],
      [ID.dot, "8A2", DOROTHY, D("2026-09-02T08:00:00Z"), D("2026-10-15T08:00:00Z")],
      [ID.dot, "8A1", DOT, D("2026-10-15T08:00:00Z"), ""],
      [ID.eli, "8A1", ELI, D("2026-09-02T08:00:00Z"), ""],
      [ID.fay1, "8A2", FAY, D("2026-09-02T08:00:00Z"), ""],
      [ID.fay2, "8A2", FAY, D("2026-09-02T08:00:00Z"), ""],
      [ID.ivy, "7A1", IVY, D("2025-09-01T08:00:00Z"), D("2026-07-20T15:00:00Z")],
      ["sX", "8A1", "Bad, Id", D("2026-09-02T08:00:00Z"), ""],
      ...FILLERS.map((f) => [f.id, "8A3", f.name, D("2026-09-02T08:00:00Z"), ""]),
    ],
    "Students": [
      ["8A1", BEA, "PP, SEND", "p-c1parent01", "bea.c@example.invalid", 2],
      ["8A1", ELI, "", "", "", 3],
      ["8A1", CAL, "EAL", "", "", ""],
      ["8A1", "Nobody, Known", "PP", "", "", 1],
      ["ZZLOAD", "Load, Test", "", "", "", ""],
      ["8A2", FAY, "SEND", "", "", ""],
    ],
    "Gap targets": [
      ["8A1", BEA, 1, D("2026-11-01T10:00:00Z"), "teacherc"],
      ["8A1", ELI, 0, D("2026-11-01T10:00:00Z"), "teacherc"],
      ["8A1", CAL, 2, D("2026-11-02T10:00:00Z"), "teacherc"],
    ],
    "Books": [
      [D("2026-12-01T10:00:00Z"), "U5", "Sequences", "8A1", BEA, "U5-L1", "Lesson one", "fileBea1", "7 of 9 right first time", '{"qs":[{"k":"a1","r":1}],"version":"abc123def456","seen":{"tabs":["donow","p1"],"questions":["a1"],"slides":["s1","s2"]}}'],
      [D("2026-12-02T10:00:00Z"), "U5", "Sequences", "8A1", BEA, "U5-L2", "Lesson two", "fileBea2draftA", "In progress · 3 of 9", "{}"],
      [D("2026-12-03T10:00:00Z"), "U5", "Sequences", "8A1", BEA, "U5-L2", "Lesson two", "fileBea2draftB", "In progress · 5 of 9", "{}"],
      [D("2026-10-01T10:00:00Z"), "U5", "Sequences", "8A2", DOROTHY, "U5-L1", "Lesson one", "fileDot1", "6 of 9 right first time", '{"qs":[{"k":"a1","r":1},{"k":"a2'],
      [D("2026-12-04T10:00:00Z"), "U5", "Sequences", "8A1", "Nobody, Known", "U5-L1", "Lesson one", "fileNobody", "1 of 9", "{}"],
      [D("2026-12-04T11:00:00Z"), "U5", "Sequences", "8A1", CAL, "U5-L1", "Lesson one", "", "2 of 9", "{}"],
    ],
    "Results": [
      [D("2026-12-01T10:00:00Z"), "8A1", BEA, "U5-L1", '{"rf":7,"tot":9}'],
      [D("2026-10-01T10:00:00Z"), "8A2", DOROTHY, "U5-L1", '{"rf":6,"tot":9}'],
      [D("2026-12-02T10:00:00Z"), "8A1", CAL, "U5-L3", '{"rf":1,"tot":9}'],
      [D("2026-12-05T10:00:00Z"), "8A1", BEA, "U5-L1", '{"rf":8,"tot":9}'],
    ],
    "Set lessons": [
      ["set1", D("2026-12-01T09:00:00Z"), "8A1", "U5-L1", "Lesson one", "U5", D("2026-12-08T08:00:00Z"), "teacherc"],
      ["set2", D("2026-12-01T09:00:00Z"), "8A2", "U5-L1", "Lesson one", "U5", "", "owner"],
      ["set3", D("2026-12-01T09:00:00Z"), "ZZLOAD", "U5-L1", "Lesson one", "U5", "", "teacherc"],
    ],
    "Excused": [
      ["8A1", BEA, "U5-L2", "teacherc", D("2026-12-02T09:00:00Z")],
      ["8A1", ELI, "U5-L2", "teacherc", D("2026-12-02T09:00:00Z")],
    ],
    "Marks": [
      ["8A1", BEA, "U5-L1", "exA1", 1, "teacherc", D("2026-12-02T09:00:00Z")],
      ["8A1", "Bea Applewick", "U5-L1", "exA2", 0, "teacherc", D("2026-12-02T09:00:00Z")],
      ["8A2", DOROTHY, "U5-L1", "exA1", 1, "teacherc", D("2026-10-02T09:00:00Z")],
      ["8A2", FAY, "U5-L1", "exA1", 1, "teacherc", D("2026-12-02T09:00:00Z")],
      ["8A1", BEA, "U5-L1", "exA3", 2, "teacherc", D("2026-12-02T09:00:00Z")],
    ],
    "Taught": [
      [D("2026-12-01T09:00:00Z"), "8A1", "U5-L1"],
      [D("2026-12-01T09:00:00Z"), "8A1", "U5-L1"],
      [D("2026-12-02T09:00:00Z"), "8A2", "U5-L1"],
    ],
    "Not counted": [
      [D("2026-12-03T09:00:00Z"), "8A1", "U5-L4", "teacherc"],
    ],
    "Redo": [
      ["redo1", D("2026-12-03T09:00:00Z"), "8A1", BEA, "U5-L1", "Lesson one", "q:a1,q:a2", "Have another go", "open", "", "teacherc", '{"q:a1":"Question 1"}'],
      ["redo2", D("2026-12-04T07:00:00Z"), "8A1", CAL, "U5-L1", "Lesson one", "all", "Please do this lesson. It's set for your class and it isn't started yet.", "open", "", "auto", "{}"],
      ["redo3", D("2026-12-04T07:00:00Z"), "8A1", ELI, "U5-L1", "Lesson one", "q:a3", "Please have another go at these. They weren't right yet.", "open", "", "auto:wrong", "{}"],
    ],
    "Tags": [
      [D("2026-12-03T09:00:00Z"), "U5-L1", "a1", "45", "Counted the first term twice", "Started at term 0", "8A1", BEA, "teacherc", "tag1", "open", ""],
      [D("2026-12-03T09:05:00Z"), "U5-L1", "a2", "x + 1", "Added instead of multiplied", "", "8A1", CAL, "teacherc", "", "open", ""],
    ],
    "Question feedback": [
      [D("2026-12-03T09:00:00Z"), "8A1", BEA, "U5-L1", "ch1", "a1", "fb", "Check your second step, then try again", "", "teacherc", "qf1", "new", "Find the 10th term.", "47"],
      [D("2026-12-04T09:00:00Z"), "8A1", BEA, "U5-L1", "qf1", "a1", "reply", "I see it now", "", BEA, "qf2", "new", "", ""],
      [D("2026-12-04T09:10:00Z"), "8A1", CAL, "U5-L1", "ch1", "a2", "fix", "Fix this one", "", "teacherc", "qf3", "open", "", ""],
      [D("2026-12-05T09:00:00Z"), "8A1", CAL, "U5-L1", "qf3", "a2", "fixans", "Done", "", CAL, "qf4", "waiting", "", ""],
      [D("2026-12-05T09:10:00Z"), "8A1", ELI, "U5-L1", "ch2", "", "skip", "gave 3", "", ELI, "qf5", "asked", "", ""],
      [D("2026-12-05T09:20:00Z"), "8A1", ELI, "U5-L1", "ch2", "a4", "fixmark", "", "", "teacherc", "qf6", "right", "", ""],
    ],
    "Stuck": [
      ["stuck1", D("2026-12-04T09:00:00Z"), "8A1", CAL, "U5-L2", "Tracking question 2", 3, "open", "", "p2-2"],
    ],
    "Notes": [
      ["note1", D("2026-12-05T09:00:00Z"), "8A1", "", "Homework is on the board.", "no", ""],
      ["note2", D("2026-12-05T09:05:00Z"), "8A1", BEA, "Well done today.", "yes", "U5-L1"],
    ],
    "Note replies": [
      ["note1", "8A1", BEA, "", "", D("2026-12-05T12:00:00Z")],
      ["note2", "8A1", BEA, "Thank you", D("2026-12-05T13:00:00Z"), D("2026-12-05T12:30:00Z")],
      ["note0gone", "8A1", CAL, "Hello", D("2026-12-05T13:00:00Z"), D("2026-12-05T12:30:00Z")],
    ],
    "Book questions": [
      ["bq1", D("2026-11-10T09:00:00Z"), "8A1", BEA, "U5-L1", 1, "bqA", "Write the rule.", "4n + 3", "4n + 3", "right", "driveHw1", "correct", "Good", D("2026-11-11T09:00:00Z")],
    ],
    "Revision": [
      [D("2026-12-06T09:00:00Z"), "8A1", BEA, "U5", "U5-L1", "a1", "got"],
    ],
    "Do Now sets": [
      ["8A1", "U5-L2", D("2026-12-02T08:50:00Z"), "mistakes", '[{"src":"U5-L1|a0-green-1","why":"mistake","ver":0,"tag":"OUR MISTAKES · U5 L1 Lesson one","was":{"st":"","shown":0,"last":0,"next":0}},null,null,null]', ""],
      ["8A1", "u5-l3", D("2026-12-03T08:50:00Z"), "mix", '[{"src":"U5-L1|a0-gr', ""], // cut short
      ["8A1", "U5-L4", D("2026-12-04T08:50:00Z"), "mixed", "[null,null,null,null]", ""],
    ],
    "Do Now cycle": [
      ["8A1", "U5-L1|a0-green-1", "Lesson one", "L.O.1 green Q2", "Showing", 1, D("2026-12-02T08:50:00Z"), 40, "", D("2026-12-02T08:50:00Z")],
      ["8A1", "U5-L1|a0-red-1", "Lesson one", "L.O.1 red Q2", "", "", "", 55, "", D("2026-12-02T08:50:00Z")], // its Do Now was switched before anyone answered
      ["8A1", "U5-L1|exA0", "Lesson one", "Exit ticket A L.O.1", "Resting?", 1, "", "", "", D("2026-12-02T08:50:00Z")],
    ],
    "Errors": [
      [D("2026-12-06T09:00:00Z"), "lesson", "v1", "Test error in a lesson", "made-up stack", "", "Test browser"],
      [D("2026-12-06T09:01:00Z"), "staff", "v1", "Test error on the staff page", "", "teacherc", "Test browser"],
      [D("2026-12-06T09:02:00Z"), "home", "v1", "Test error with a typed who", "", "someone", "Test browser"],
    ],
    "Unit tests": [
      ["ut1", D("2026-12-07T10:00:00Z"), "8A1", BEA, "u5", "Sequences", 1, 14, 20, 13, 1500, "no", '[{"l":"U5-L1","m":2,"got":2}]', "[]"],
    ],
    "Test voids": [
      ["tv1", D("2026-12-07T10:05:00Z"), "8A1", CAL, "u5", "Sequences", "Left the test", 4, 3, 20, 300, D("2026-12-07T10:00:00Z")],
    ],
    "Sign-ins": signIns,
    "Leaving lessons": [
      [D("2026-12-01T09:00:00Z"), "8A1", BEA, "U5-L1", "p1", "Another tab or app", 40, "a1", "", D("2026-12-01T09:00:40Z")],
    ],
    "Mastery evidence": [
      [D("2026-12-01T10:00:00Z"), ID.bea, "8A1", BEA, "U5-L1#1", "exit", 1, 1, "E:U5-L1:exA1", "Exit ticket A", "teacherc"],
      [D("2026-12-01T10:00:00Z"), "8A2|foxhollow, gus", "8A2", GUS, "U5-L1#1", "lesson", 1, 2, "L:U5-L1", "", GUS],
      [D("2026-12-01T10:00:00Z"), ID.bea, "8A1", ELI, "U5-L1#1", "exit", 1, 1, "E:U5-L1:exA1", "", "teacherc"],
      [D("2026-12-02T10:00:00Z"), ID.eli, "8A1", ELI, "U5-L1#1", "exit", 1, 1, "E:U5-L1:exA0", "Marked by the teacher: pass", "teacherc"],
    ],
    "Mastery": [
      [ID.bea, "8A1", BEA, "U5-L1#1", "Number grid columns", "developing", 0.6, "", "", D("2026-12-01T10:00:00Z"), '{"st":"developing"}'],
      ["8A2|foxhollow, gus", "8A2", GUS, "U5-L1#1", "Number grid columns", "developing", 0.5, "", "", D("2026-12-01T10:00:00Z"), "{}"],
      [ID.eli, "8A1", ELI, "U5-L1#1", "Number grid columns", "improving", 0.8, D("2026-11-20T10:00:00Z"), "", D("2026-12-02T10:00:00Z"), JSON.stringify({ act: { "H:U5-L1#1": [1795168800000, "lesson", 3, 5], "E:U5-L1:exA0": [Date.parse("2026-12-02T10:00:00Z"), "exit", 1, 1], "E:U5-L1:exB0": [1795168800000, "exitB", 1, 1] }, st: "improving", s: 0.8, flag: 1795168800000, due: 0, res: 0, hist: [[1795168800000, "needs", "lesson", 0.4]] })],
      ["s99999999", "8A1", "Nobody, Known", "U5-L1#1", "Number grid columns", "none", "", "", "", D("2026-12-01T10:00:00Z"), "{}"],
    ],
    "Gap": [
      [ID.bea, "8A1", BEA, "U5-L1#2", "yes", "Expected", 1, "exit, test", D("2026-12-01T10:00:00Z"), '{"in":1}'],
      // Eli's target is Emerging: today a wrong exit ticket starts at Expected and counts Emerging as reached, so it can be removed at once
      [ID.eli, "8A1", ELI, "U5-L1#1", "yes", "Expected", 1, "exit", D("2026-12-02T10:00:00Z"), JSON.stringify({ in: 1, why: { exit: "U5-L1" }, lv: 1, got: 1, prov: 1, tries: 1, run: 2, typ: { "1:0": [2, 1], "0:3": [0, 2] }, up: ["t:0"], seen: ["q1", "q2"], n: 4, ok: 2, at: 1796205600000, rm: 0, hist: [[1796119200000, "in", "exit", 1]] })],
      // Cal's is Exceeding: 5 in a row at each level, then not removed yet
      [ID.cal, "8A1", CAL, "U5-L2#1", "yes", "Exceeding", 3, "dn", D("2026-12-03T10:00:00Z"), JSON.stringify({ in: 1, why: { dn: "U5-L4" }, lv: 2, got: 3, prov: 0, tries: 0, run: 0, typ: {}, up: [], seen: [], n: 11, ok: 10, at: 1796119200000, rm: 0, hist: [[1796119200000, "in", "dn", 1], [1796122800000, "up", "", 1], [1796126400000, "up", "", 2]] })],
      [ID.dot, "8A1", DOT, "U5-L1#1", "no", "Emerging", 1, "", D("2026-12-03T10:00:00Z"), JSON.stringify({ in: 0, why: {}, lv: 1, got: 1, prov: 0, tries: 0, run: 0, typ: {}, up: [], seen: [], n: 5, ok: 5, at: 1796119200000, rm: 1796205600000, hist: [[1796119200000, "in", "lesson", 0], [1796122800000, "up", "", 0], [1796205600000, "removed", "student", 1]] })],
    ],
    "Company actions": [
      [D("2026-12-06T09:00:00Z"), "rename", `cls: 8A1; name: ${BEA}; to: ${BEA}`, "done"],
      [D("2026-12-06T09:05:00Z"), "settings", "hours: 1, 2, 3, 4, 5", "done"],
    ],
  };
}

// the export a week later: one mark changed, one sign-in and one student gone (the student from Classes and Student history)
export function changedTabs() {
  const tabs = baseTabs();
  tabs.Marks[1][4] = 1; // Bea's exA2: wrong -> right
  tabs["Sign-ins"].splice(5, 1); // one of 43 sign-ins
  for (const t of ["Classes", "Student history"]) tabs[t] = tabs[t].filter((r) => !r.includes(FILLERS[0].id));
  return tabs;
}

// the same export as another made-up school's: its own Student IDs and codes
export function asSchool(tabs, letter) {
  const swap = (x) => typeof x === "string" ? x.replace(/\bsc(\d{7})\b/g, `s${letter}$1`).replace(/\bc1(code|parent)/g, `${letter}1$1`) : x;
  return Object.fromEntries(Object.entries(tabs).map(([t, rows]) => [t, rows.map((r) => r.map(swap))]));
}

export function propsObject() {
  return {
    ACCOUNTS: [
      { u: "adminc", name: "Test Admin C", role: "admin", e: "admin.c@example.invalid", at: 0, mc: 0 },
      { u: "teacherc", name: "Test Teacher C", role: "teacher", e: "", at: 0, mc: 0 },
      { u: "leaderc", name: "Test Leader C", role: "leader", e: "", at: 0, mc: 0 },
    ],
    PERMS: { roles: { teacher: { students: 1, "set:gap": 1 }, admin: { students: 1 } }, people: { leaderc: { "set:gap": 1 }, ghost: { students: 1 } } },
    CLASS_OWNERS: { "8A1": "teacherc", "9Z9": "teacherc", "8A2": "ghost" },
    SETTINGS: { offtab: true, gapF: 65, gapD: 80, hours: { 1: ["08:30", "15:30"] } },
    CLASS_RULES: { "8A1": { level: 2, dnMode: "mix", gapD: 60 } },
    HOLIDAYS: [{ from: "2026-12-19", to: "2027-01-04", name: "Christmas" }],
    LESSON_LINKS: JSON.stringify([{ id: "U5-L1", bq: "auto", year: "8", at: 0 }, { id: "U5-L2", bq: "auto", year: "", at: 0, classes: "8A1, 8A2" }]),
  };
}

export function handinLogRows() {
  return [
    [D("2026-11-01T10:00:00Z"), "U5-L1", "8A1", BEA, 7, "https://example.invalid/pdf1"],
    [D("2026-11-01T10:05:00Z"), "U5-L1", "8A1", "Nobody, Known", 3, "https://example.invalid/pdf2"],
  ];
}

// the zip Code.gs's Export makes: one CSV per tab (header row first)
export function zipTabs(tabs, { headers = TABS, extra = { "My notes": [["Thing"], ["a"], ["b"]] } } = {}) {
  const files = {};
  for (const [tab, rows] of Object.entries(tabs)) files[`${tab}.csv`] = strToU8(csv([headers[tab] || [], ...rows]));
  for (const [tab, rows] of Object.entries(extra || {})) files[`${tab}.csv`] = strToU8(csv(rows));
  return Buffer.from(zipSync(files));
}
export const propsBuf = (o = propsObject()) => Buffer.from(JSON.stringify(o));
export const handinLogBuf = (rows = handinLogRows()) => Buffer.from(csv([HANDIN_LOG, ...rows]));
