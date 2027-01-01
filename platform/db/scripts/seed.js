// Made-up test data: two schools ("Test School A", "Test School B"), each with an 8X2 and a 7Y1,
// three staff and ten students with made-up names, and rows in every table.
// The first student in each school (satest001, sbtest001) has rows in every table that is about a student,
// so the deletion tests can prove that nothing of theirs is left behind.
// Runs as an admin connection (it writes both schools). Never use real names here.
//
// Usage: DATABASE_URL=postgres://<admin>@<host>:5432/<database> node scripts/seed.js
import { fileURLToPath } from "node:url";
import pg from "pg";

const J = (v) => ({ __json: v }); // a jsonb value

async function ins(c, table, row) {
  const cols = Object.keys(row);
  const vals = cols.map((k) => (row[k] && row[k].__json !== undefined ? JSON.stringify(row[k].__json) : row[k]));
  const sql = `insert into ${table} (${cols.join(", ")}) values (${cols.map((_, i) => `$${i + 1}`).join(", ")}) returning *`;
  return (await c.query(sql, vals)).rows[0];
}

export const SCHOOLS = [
  {
    id: "testa", name: "Test School A", l: "a", tenant: "0000000a-0000-4000-8000-00000000000a",
    names: ["Quillby, Ada", "Fernhart, Bram", "Ashlow, Cleo", "Brindlecombe, Dev", "Corvane, Esme",
      "Dellowmere, Finn", "Emberlyn, Gia", "Farrowdale, Hugo", "Gallowfen, Isla", "Hartwellby, Jude"],
  },
  {
    id: "testb", name: "Test School B", l: "b", tenant: "0000000b-0000-4000-8000-00000000000b",
    names: ["Ironbrook, Kai", "Juniperlow, Lena", "Kestrelby, Milo", "Larchwyn, Nia", "Mossgrove, Omar",
      "Nettlecombe, Pia", "Oakwhistle, Quin", "Pebbleton, Rosa", "Quarrydale, Sami", "Rookwood, Tess"],
  },
];

// a small made-up lesson: which questions are in which section
const LESSON_PARTS = [{ type: "donow", questions: ["dn0", "dn1", "dn2", "dn3"] }, { type: "activity", colour: "green", lo: 1, questions: ["a0-green-0"] }];

const day = (d, h = 9) => new Date(Date.UTC(2026, 11, d, h, 0, 0)); // December 2026

// rows in every table that is about a student
async function studentRows(c, sc, st, cls, teacher, classNote, dismissed) {
  const s = { school_id: sc, student_id: st.id };
  await ins(c, "sign_ins", { ...s, class_id: cls.id, what: "Signed in", at: day(1) });
  await ins(c, "sign_ins", { ...s, class_id: cls.id, what: "Opened lesson", lesson_id: "MA-Y8-U1-L1", at: day(1, 10) });
  await ins(c, "sign_ins", { ...s, class_id: cls.id, what: "Closed lesson", lesson_id: "MA-Y8-U1-L1", minutes: 25, at: day(1, 11) });
  await ins(c, "lesson_visits", { ...s, class_id: cls.id, lesson_id: "MA-Y8-U1-L1", started_at: day(1, 10), seen_at: day(1, 10), left_at: day(1, 11) });
  await ins(c, "live_passes", { ...s, person: st.id, uid: `stu_${st.id}`, day: "2026-12-01", until_at: day(2, 0) });
  await ins(c, "leaving_lessons", { ...s, class_id: cls.id, lesson_id: "MA-Y8-U1-L1", section: "p1", kind: "Another tab or app", seconds: 40, question: "a1", window_narrowed: false, left_at: day(1, 10), back_at: day(1, 11) });
  await ins(c, "lesson_progress", { ...s, lesson_id: "MA-Y8-U1-L1", state: JSON.stringify({ qs: [], np: {} }), whiteboard: "", saved_at: day(2) });
  await ins(c, "notepad_marking", { ...s, class_id: cls.id, lesson_id: "MA-Y8-U1-L1", place: "exA1", by_staff_id: teacher.id, label: "Exit ticket A2", ink: J({ s: [], w: [{ x: 40, y: 60, s: "Check the sign", c: "#C62828" }] }), ink_at: day(6), finished: true, verdict: 1, verdict_at: day(6), saved_at: day(6) });
  const board = await ins(c, "saved_boards", { school_id: sc, class_id: cls.id, lesson_id: "MA-Y8-U1-L1", board: `bseed${sc}${st.id.slice(-3)}`, title: "I do 1", mode: "collab", started_at: day(1, 10), saved_by_staff_id: teacher.id, read_at: day(1, 11), finished: true, empty: false, keep_until: "2027-08-31" });
  await ins(c, "saved_board_ink", { school_id: sc, saved_board_id: board.id, place: 0, staff_id: teacher.id, ink: "AAAAA" });
  await ins(c, "saved_board_ink", { ...s, saved_board_id: board.id, place: 1, ink: "AAAAA" });
  await ins(c, "lesson_save_backups", { ...s, lesson_id: "MA-Y8-U1-L1", why: "older", state: JSON.stringify({ qs: [1], np: {} }), whiteboard: "", version: "test", seen: J({ test: { tabs: ["p1"], questions: [], slides: ["s1"] } }), based_on: 0, newest_then: 1, saved_at: day(2, 8) });
  await ins(c, "lesson_checks", { ...s, lesson_id: "MA-Y8-U1-L1", opened_at: day(1), checked_at: day(2), checked_why: "handed-in", save_no: 1 });
  await ins(c, "lesson_checks", { ...s, lesson_id: "MA-Y8-U1-L5", counted_at: day(7), checked_at: day(7), checked_why: "due", save_no: 0 }); // never opened, but there
  await ins(c, "absences", { ...s, class_id: cls.id, lesson_id: "MA-Y8-U1-L5", mark: "here", by_staff_id: teacher.id, at: day(4) });
  await ins(c, "not_counted_kept", { ...s, not_counted_id: dismissed.id, opened_at: day(2) });
  await ins(c, "lesson_completion", { ...s, lesson_id: "MA-Y8-U1-L1", version: "test", save_no: 1, started: true, counts: J(LESSON_PARTS.map((p) => ({ type: p.type, colour: p.colour, lo: p.lo, of: p.questions.length, done: p.questions.length, right: 0, wrong: 0 }))) });
  await ins(c, "lesson_completed", { ...s, lesson_id: "MA-Y8-U1-L1", class_id: cls.id, completed_at: day(2), level: 1, rules: J({ doneGreen: 70 }) });
  await ins(c, "handins", { ...s, class_id: cls.id, lesson_id: "MA-Y8-U1-L1", unit: "MA-Y8-U1", unit_title: "Sequences", lesson_title: "Number grid sequences", draft: false, summary: "7 of 9 right first time", stats: J({ rf: 7, tot: 9 }), results: J({ rf: 7, tot: 9 }), book_path: `${sc}/books/${st.id}/ma-y8-u1-l1.html`, handed_in_at: day(2) });
  await ins(c, "handins", { ...s, class_id: cls.id, lesson_id: "MA-Y8-U1-L2", unit: "MA-Y8-U1", lesson_title: "Tracking calculations", draft: true, summary: "In progress", stats: J({}), handed_in_at: day(3) });
  await ins(c, "handins", { ...s, class_id: cls.id, lesson_id: "MA-Y8-U1-L3", unit: "MA-Y8-U1", unit_title: "Sequences", lesson_title: "Generalising linear sequences", draft: false, summary: "2 of 9 right first time", stats: J({ qs: [] }), results: J({ rf: 2, tot: 9 }), book_path: `${sc}/books/${st.id}/MA-Y8-U1-L3/made-up.html`,
    handin_key: `test-hand-in-${st.id}`, version: "test", page_version: "test", seen: J({ test: { tabs: ["p1"], questions: [], slides: ["s1"] } }), save_no: 1, work_path: `${sc}/books/${st.id}/MA-Y8-U1-L3/made-up.json`, work_saved_at: day(3), by_staff_id: teacher.id, handed_in_at: day(4) });
  await ins(c, "unit_tests", { ...s, class_id: cls.id, unit: "MA-Y8-U1", unit_name: "Sequences", attempt: 1, outcome: "finished", score: 14, out_of: 20, score_at_time_limit: 13, seconds: 1500, calculator: false, details: J([{ q: 1, ok: 1 }]), steps: J([]), started_at: day(4), ended_at: day(4, 10) });
  await ins(c, "unit_tests", { ...s, class_id: cls.id, unit: "MA-Y8-U1", unit_name: "Sequences", attempt: 2, outcome: "stopped", why_stopped: "Left the test", reached: 4, answered: 3, seconds: 300, started_at: day(5) });
  await ins(c, "excused", { ...s, lesson_id: "MA-Y8-U1-L3", by_staff_id: teacher.id, at: day(5) });
  const mark = await ins(c, "marks", { ...s, class_id: cls.id, lesson_id: "MA-Y8-U1-L1", question: "exA1", verdict: 1, by_staff_id: teacher.id, at: day(6) });
  await ins(c, "import_sources", { ...s, table_name: "marks", row_id: mark.id, source: "made-up" });
  await ins(c, "question_feedback", { ...s, class_id: cls.id, lesson_id: "MA-Y8-U1-L1", question_key: "p1-3", kind: "fb", text: "Check your second step.", ink: "", status: "new", question: "Find the 10th term.", answer: "47", by_staff_id: teacher.id, at: day(6) });
  await ins(c, "question_feedback", { ...s, class_id: cls.id, lesson_id: "MA-Y8-U1-L1", question_key: "p1-3", kind: "reply", text: "I see it now.", status: "new", by_label: st.name, at: day(7) });
  await ins(c, "redo", { ...s, class_id: cls.id, lesson_id: "MA-Y8-U1-L1", lesson_title: "Number grid sequences", parts: ["q:p1-3"], question_names: J({ "q:p1-3": "Question 3" }), note: "Have another go.", status: "open", set_by_staff_id: teacher.id, set_at: day(7) });
  await ins(c, "tags", { ...s, class_id: cls.id, lesson_id: "MA-Y8-U1-L1", question: "p1-3", answer: "45", misconception: "Counted the first term twice", why: "Started from term 0", status: "open", by_staff_id: teacher.id, at: day(8) });
  await ins(c, "stuck", { ...s, class_id: cls.id, lesson_id: "MA-Y8-U1-L2", question: "Tracking question 2", question_key: "p2-2", wrong_in_a_row: 3, status: "open", flagged_at: day(8) });
  const own = await ins(c, "notes", { school_id: sc, class_id: cls.id, student_id: st.id, lesson_id: "MA-Y8-U1-L1", text: "Well done on today's lesson.", needs_answer: true, sent_by_staff_id: teacher.id, sent_at: day(9) });
  const reply = await ins(c, "note_replies", { ...s, note_id: own.id, answer: "Thank you", answered_at: day(9, 12), seen_at: day(9, 11) });
  await ins(c, "note_replies_opened", { ...s, reply_id: reply.id, staff_id: teacher.id, opened_at: day(9, 13) });
  await ins(c, "note_replies", { ...s, note_id: classNote.id, seen_at: day(9, 11) });
  await ins(c, "book_questions", { ...s, class_id: cls.id, lesson_id: "MA-Y8-U1-L1", attempt: 1, question_id: "bq1", question: "Write the rule.", model_answer: "4n + 3", final_answer: "4n + 3", auto_check: "right", handwriting_path: `${sc}/handwriting/${st.id}/bq1.png`, status: "correct", feedback: "Good", marked_at: day(10), submitted_at: day(9) });
  await ins(c, "mastery_evidence", { ...s, class_id: cls.id, objective: "MA-Y8-U1-L1#1", source: "exit", got_right: 1, out_of: 1, ref: "E:MA-Y8-U1-L1:exA1", detail: "Exit ticket A", by_label: "computer", at: day(10) });
  await ins(c, "mastery", { ...s, objective: "MA-Y8-U1-L1#1", title: "Number grid columns", status: "developing", score: 0.6, state: J({ act: {}, st: "developing", s: 0.6, flag: 0, due: 0, res: 0, hist: [] }), updated_at: day(10) });
  await ins(c, "gap", { ...s, objective: "MA-Y8-U1-L1#2", in_list: true, level: 2, reached: 0, reasons: J({ "exit-wrong": { lesson: "MA-Y8-U1-L1", at: day(10).getTime() } }), state: J({ prov: 1, tries: 0, run: 0, typ: {}, up: [], seen: [], n: 0, ok: 0, hist: [] }), added_at: day(10), waiting: true, updated_at: day(10) });
  await ins(c, "revision", { ...s, class_id: cls.id, unit: "MA-Y8-U1", lesson_id: "MA-Y8-U1-L1", question: "p1-3", status: "got", at: day(11) });
  await ins(c, "errors", { ...s, place: "lesson", version: "test", message: "Test error", detail: "made up", device: "test browser", at: day(11) });
  await ins(c, "archive", { ...s, class_id: cls.id, source: "Hand-in log", row: J({ Name: st.name, Lesson: "MA-Y8-U1-L1", Score: 7 }) });
  await ins(c, "sign_in_attempts", { ...s, method: "code", kind: "student", outcome: "ok", device: `test-device-${st.id}`, network: "192.0.2.10", browser: "test browser", at: day(11) });
}

async function seedSchool(c, S, co) {
  const sc = S.id, L = S.l.toUpperCase();
  await ins(c, "schools", { id: sc, name: S.name });
  const admin = await ins(c, "staff", { school_id: sc, name: `Test Admin ${L}`, username: `admin${S.l}`, email: `admin.${S.l}@example.invalid`, role: "admin" });
  const leader = await ins(c, "staff", { school_id: sc, name: `Test Leader ${L}`, username: `leader${S.l}`, role: "leader" });
  const teacher = await ins(c, "staff", { school_id: sc, name: `Test Teacher ${L}`, username: `teacher${S.l}`, role: "teacher" });
  const c8 = await ins(c, "classes", { school_id: sc, name: "8X2", subject: "maths", key_stage: 3, year_group: 8, academic_year: 2026 });
  const c7 = await ins(c, "classes", { school_id: sc, name: "7Y1", subject: "maths", key_stage: 3, year_group: 7, academic_year: 2026 });
  const c7old = await ins(c, "classes", { school_id: sc, name: "7X2", subject: "maths", key_stage: 3, year_group: 7, academic_year: 2025 });
  await ins(c, "class_staff", { school_id: sc, class_id: c8.id, staff_id: teacher.id });
  await ins(c, "class_staff", { school_id: sc, class_id: c8.id, staff_id: admin.id });
  await ins(c, "class_staff", { school_id: sc, class_id: c7.id, staff_id: admin.id });
  await ins(c, "permissions", { school_id: sc, role: "teacher", permission: "students", allowed: true });
  await ins(c, "permissions", { school_id: sc, staff_id: leader.id, permission: "groups", allowed: false });
  await ins(c, "settings", { school_id: sc, scope: "school", key: "offtab", value: J(true) });
  await ins(c, "settings", { school_id: sc, scope: "class", class_id: c8.id, key: "dnMode", value: J("mix") });
  await ins(c, "settings", { school_id: sc, scope: "staff", staff_id: teacher.id, key: "pmark", value: J("box") });

  const students = [];
  for (let i = 0; i < S.names.length; i++) {
    const n = String(i + 1).padStart(3, "0");
    const cls = i < 6 ? c8 : c7;
    const st = await ins(c, "students", { id: `s${S.l}test${n}`, school_id: sc, name: S.names[i], email: i === 0 ? `pupil.${S.l}${n}@example.invalid` : null });
    st.cls = cls;
    students.push(st);
    await ins(c, "student_levels", { school_id: sc, student_id: st.id, subject: "maths", level: i % 4, level_set_by_staff_id: teacher.id, level_set_at: day(1), gap_level: (i + 2) % 4, gap_level_set_by_staff_id: teacher.id, gap_level_set_at: day(1) });
    await ins(c, "student_codes", { school_id: sc, student_id: st.id, sign_in_code: `${S.l}code${n}xx`, parent_code: `${S.l}prnt${n}xx` });
    await ins(c, "enrolments", { school_id: sc, student_id: st.id, class_id: cls.id, name_then: st.name, from_at: new Date(Date.UTC(2026, 8, 1)) });
  }
  const [rich, second] = students;
  await ins(c, "enrolments", { school_id: sc, student_id: rich.id, class_id: c7old.id, name_then: rich.name, from_at: new Date(Date.UTC(2025, 8, 1)), until_at: new Date(Date.UTC(2026, 6, 20)) });
  await ins(c, "student_groups", { school_id: sc, student_id: rich.id, group_name: "SEND", set_by_staff_id: teacher.id });
  await ins(c, "student_groups", { school_id: sc, student_id: rich.id, group_name: "Rest breaks", set_by_staff_id: teacher.id });
  await ins(c, "student_groups", { school_id: sc, student_id: second.id, group_name: "PP", set_by_label: "import" });

  // class-level rows
  await ins(c, "set_lessons", { school_id: sc, class_id: c8.id, lesson_id: "MA-Y8-U1-L1", lesson_title: "Number grid sequences", unit: "MA-Y8-U1", due: day(14), set_by_staff_id: teacher.id, set_at: day(1) });
  await ins(c, "do_now_sets", { school_id: sc, class_id: c8.id, lesson_id: "MA-Y8-U1-L2", mode: "mix", questions: J([{ src: "MA-Y8-U1-L1|a0-green-1", why: "mistake", ver: 0, tag: "LAST LESSON · Unit 1, Lesson 1: Number grid sequences", was: { st: "", shown: 0, last: 0, next: 0 } }, null, null, null]), made_at: day(2) });
  await ins(c, "do_now_cycle", { school_id: sc, class_id: c8.id, question: "MA-Y8-U1-L1|a0-green-1", lesson_title: "Number grid sequences", which_question: "L.O.1 green Q2", status: "Secured", times_shown: 2, last_shown: day(2), last_pct_wrong: 20, next_check: day(16), updated_at: day(2) });
  await ins(c, "taught", { school_id: sc, class_id: c8.id, lesson_id: "MA-Y8-U1-L1", at: day(1) });
  await ins(c, "taught", { school_id: sc, class_id: c8.id, lesson_id: "MA-Y8-U1-L5", at: day(4), how: "button", by_staff_id: teacher.id });
  const dismissed = await ins(c, "not_counted", { school_id: sc, class_id: c8.id, lesson_id: "MA-Y8-U1-L4", by_staff_id: teacher.id, at: day(3) });
  const classNote = await ins(c, "notes", { school_id: sc, class_id: c8.id, text: "Homework is on the board.", needs_answer: false, sent_by_staff_id: teacher.id, sent_at: day(4) });
  await ins(c, "errors", { school_id: sc, staff_id: teacher.id, place: "staff", version: "test", message: "Staff page test error", at: day(4) });
  await ins(c, "archive", { school_id: sc, class_id: c8.id, source: "Hand-in log", row: J({ Lesson: "MA-Y8-U1-L1", Class: "8X2", Handed: 24 }) });
  await ins(c, "import_runs", { school_id: sc, export_sha256: "made-up", config: J({ retire: [] }), counts: J({ tabs: {} }), ran_at: day(13) });
  // sign-in (step 3): the school's own Google Workspace domain and Microsoft tenant (made up), and a staff sign-in
  await ins(c, "sign_in_orgs", { school_id: sc, provider: "google", org: `test${S.l}.example.invalid` });
  await ins(c, "sign_in_orgs", { school_id: sc, provider: "microsoft", org: S.tenant });
  await ins(c, "sign_in_attempts", { school_id: sc, staff_id: teacher.id, method: "google", kind: "staff", outcome: "not-school-account", network: "192.0.2.20", browser: "test browser", at: day(12) });
  await ins(c, "staff_devices", { school_id: sc, staff_id: teacher.id, device: `test-staff-device-${sc}`, browser: "test browser", last_seen_at: day(12) });
  await ins(c, "staff_shared_flags", { school_id: sc, staff_id: teacher.id, day: "2026-12-12", devices: 5, first_at: day(12), last_at: day(12) });

  await ins(c, "connection_checks", { school_id: sc, by_staff_id: admin.id, worked: true, at: day(1) });

  // the first two students have rows in every student table
  await studentRows(c, sc, rich, rich.cls, teacher, classNote, dismissed);
  await studentRows(c, sc, second, second.cls, teacher, classNote, dismissed);

  // company access and company log (made up), including entries about the first student
  const access = await ins(c, "company_access", { school_id: sc, company_user_id: co.id, reason: "Fixing the 8X2 class list", opened_at: day(12), expires_at: day(12, 10) });
  await ins(c, "company_log", { school_id: sc, company_user_id: co.id, access_id: access.id, student_id: rich.id, table_name: "enrolments", row_id: "made-up", action: "rename", details: `Company changed ${rich.name}'s class`, result: "done", at: day(12) });
  await ins(c, "company_log", { school_id: sc, company_user_id: co.id, access_id: access.id, action: "settings", details: "Changed the school hours", result: "done", at: day(12) });

  return { id: sc, name: S.name, admin, leader, teacher, classes: { c8, c7, c7old }, students, rich, second, access };
}

export async function seed(c) {
  await c.query("begin");
  try {
    const co = await ins(c, "company_users", { name: "Company Test User", email: "company@example.invalid" });
    for (const [key, value] of [["effort", 20], ["pmark", "box"]]) {
      await ins(c, "company_settings", { key, value: J(value), locked: false });
    }
    await ins(c, "units", { id: "MA-Y8-U1", subject: "maths", key_stage: 3, year_group: 8, place: 1, title: "Sequences" });
    for (const [i, title] of ["Number grid sequences", "Tracking calculations", "Generalising linear sequences"].entries()) {
      const id = `ma-y8-u1-l${i + 1}`;
      await ins(c, "lessons", { id, unit: "MA-Y8-U1", place: i + 1, title, version: "test" });
      await ins(c, "lesson_versions", { lesson_id: id, version: "test", content: J({ sections: ["p1"], slides: [{ key: "s1", title: "Slide 1" }], questions: LESSON_PARTS.flatMap((p) => p.questions), parts: LESSON_PARTS }) });
    }
    const a = await seedSchool(c, SCHOOLS[0], co);
    const b = await seedSchool(c, SCHOOLS[1], co);
    await ins(c, "errors", { place: "sign-in page", version: "test", message: "Error before sign-in (no school)" });
    await ins(c, "sign_in_attempts", { method: "code", outcome: "wrong", device: "test-device-unknown", network: "192.0.2.30", browser: "test browser" });
    await c.query("commit");
    return { companyUser: co, a, b };
  } catch (e) {
    await c.query("rollback");
    throw e;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("Set DATABASE_URL to an admin connection, e.g. postgres://postgres:postgres@localhost:5432/platform_dev");
    process.exit(1);
  }
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    await seed(client);
    console.log("Test data added: Test School A (testa), Test School B (testb).");
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}
