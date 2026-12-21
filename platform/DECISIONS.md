# Platform decisions

Every decision J has agreed for the multi-school platform, with its date.
**Read this at the start of every session.** Add each new decision here, with its date, in the same commit as the work it changes.
Open questions are at the end.

Lesson and feature design (Mind the Gap rules, the effort check, Relearn, Redo, completion levels) is recorded in `src/u1lib/STATE.md`; the parts that shape the platform are summarised in "Feature decisions" below.

## 16 Dec 2026: multi-school spec
Source: the "SucceedEd multi-school spec" doc and `src/u1lib/STATE.md`.
- Roles: Company (J), School admin, Leader, Teacher, Student / Parent. J is school 1's School admin; school 1 is his current school.
- A school's own staff see their own school's name. Other schools' names are never shown anywhere.
- The school admin grants permissions to leaders and teachers, per role or per person. A per-person grant beats the per-role one.
- Permissions: "Manage students and sign-in codes"; "Override settings" (one switch per setting marked "if granted"). A permission can only be granted where the company hasn't locked that setting.
- Settings chain: company default → school admin → leaders and teachers if granted. The company keeps overall control and can lock any setting.
  - Chain settings: effort threshold (default: flag working more than 20% below the markscheme amount), practice marking mode, Mind the Gap thresholds (70% right first time, 70% answered), Relearn section thresholds, completion numbers per colour, Relearn fire mode and optional cap.
  - School admin only: school hours, holidays, parent access, tracking when students leave the lesson.
  - Teacher: student level. Teacher per class: Do Now mode, homework due day, Relearn's final harder question.
  - Company only: lesson content, markscheme weights table, Mind the Gap level rules.
- Level 0 ("not set", e.g. severe SEN/EAL) stays: no completion expectations; the student's answers still feed Mind the Gap and Relearn.
- Support mode: the company opens one school deliberately and works in it as its admin would. Every company change in a school is logged, and that school's admin can see the log.
- Subscription: the company grants or revokes each school's access. The school can export its data until the subscription ends. After that nobody at the school can sign in; data is kept 90 days (export on request; renewing restores everything); then it is deleted permanently and the school gets a confirmation. The period goes in each school's data-protection agreement.

## 17–18 Dec 2026: architecture
Source: `CLAUDE.md`, `src/u1lib/STATE.md`, the "SucceedEd platform move: database and build plan" doc.
- Move off Apps Script, Sheets and Drive before the To mark / Relearn / Redo rebuild.
- Firebase projects: testing `ks-learn-dev` (pay as you go, £20 budget alert). Live project not created yet; its name waits on the FigurEd trademark check. Google Analytics off.
- Records: PostgreSQL on Cloud SQL, London (`europe-west2`), smallest size first. One set of tables for all schools; every row tagged `school_id`; database rules stop any request reading another school's rows; every student gets a permanent `student_id`. Cloud SQL is created about 3 months before launch, or earlier once ready for real data. Until then, build against a local PostgreSQL.
- Files (hand-in books, handwriting, large saves): Cloud Storage, London, one folder per school.
- Live lessons: Firebase Realtime Database only (Belgium). Each school has its own path so schools can be spread across several databases. Pen strokes batched every 1–2 s.
- Server code: Cloud Functions (2nd gen) / Cloud Run, London.
- Sign-in: Firebase Auth. Students use codes; staff use school Google or Microsoft sign-in; the company console uses two-step sign-in.
- Sites from one codebase: student site, staff site, company console (J only). One front door with Student / Staff login. Lesson pages built into both student and staff sites. Hosting deploys from GitHub on push.
- Firebase is fine for 50 schools on the paid plan (18 Dec). Load test with simulated schools before onboarding a second school.
- The repo goes private before selling, but only once lessons are served from Firebase Hosting.
- Moving the data: nightly copy → checks after each copy → parallel run → switch-over → 2-week read-only fallback → retire.
- Build order: 1 tables, separation rules, test data; 2 import with checks; 3 sign-in; 4 server code for student work; 5 live lessons; 6 staff site; 7 company console and front door; 8 load test; 9 To mark / Relearn / Redo rebuild, lesson status grid, notifications, category rename; 10 parallel run, then switch-over.
- First milestone: serve the built lesson pages from Firebase Hosting on `ks-learn-dev`.

## 21 Dec 2026: build step 1, database tables
Agreed in chat with J (two rounds of review, then "Approved, with these changes"). After the build, J also agreed the groups permission name, the company deletion logging and the academic year start (marked "agreed after the build").

**Set-up**
- PostgreSQL 16 locally now; Cloud SQL is created on 16 later.
- Node.js for the migration runner and tests (`pg` library, Node's built-in test runner).
- Migrations: numbered SQL files, forward only (no undo scripts). The runner records each file and its checksum, and stops if an applied file has changed.
- Times stored in UTC, shown in UK time.

**Keeping schools apart**
- Every school table has `school_id`, with row-level security switched on and forced.
- Roles: `platform_owner` owns the tables and runs migrations, never used by server code. `platform_app` is what server code uses. `platform_company` is the company console's. No role used by server code can skip the rules.
- `platform_app` sees and writes only the school set for the current transaction. Nothing set = no rows, no writes. The school is set per transaction, never per connection.
- References between rows include the school, so a row in one school can't point at another school's student, class or staff member.
- The database rules keep schools apart only. Within a school (a teacher sees only their own classes, leaders are read-only), the rules stay in server code. Server code sets the school only from the signed-in user, never from what the request says (step 3).
- Company tables have no `school_id`: `schools`, `company_users`, `company_settings`, `lessons`.

**IDs and people**
- Schools keep today's ids (`s1`, …). Students keep today's Student IDs (`s` + 8 characters) and new students get the same format, unique across all schools. A student who moves to another school gets a new ID there. Other ids are random UUIDs.
- Classes have an academic year (the year it starts: 2026 = 2026/27). The import puts today's classes in 2026/27.
- An academic year starts on 1 September (agreed after the build).
- A class can have more than one teacher.
- A student's name is one field, as today.
- Sign-in and parent codes are stored readable, in their own table (`student_codes`), unique across all schools (the one front door must find the school from the code alone). Only the school admin and staff granted "Manage students and sign-in codes" may see them (server code, steps 3 and 6).
- **Step 3 requirement:** sign-in limits wrong guesses for every code, device and network (slow down, then lock, and log).
- Student groups (PP, SEND, EAL, HA, Rest breaks) are sensitive. They live in their own table (`student_groups`), visible only to staff with a specific permission: key `groups`, shown as "See and change student groups (PP, SEND, EAL, HA, Rest breaks)" (agreed after the build).
- `students.email` is kept. Today it is used only for "Forgot my code" reset emails; teachers (own classes) and the school admin enter it.
- One `level` per student. Its values are not fixed yet: a rule is added in a later migration once J confirms them.
- "by" columns hold a staff id; when old text can't be matched to a staff account (or the student sent it), it is kept in a `…_label` column.
- Lesson ids and objectives (`U14-L10#1`) are plain text, not checked against the lessons table.
- Statistics, state and details are stored as JSON. Saved progress is stored exactly as the page sends it; over 1 MB goes to Cloud Storage with a pointer. Hand-in books and handwriting go to Cloud Storage. Notepad ink stays in the table.
- Today's staff keys are not carried over: staff will sign in with Google or Microsoft.

**Tables for features under review**
- The retire list is **not decided**. Every current tab gets its own table; tables serving a feature on the retire list are marked "retire?" in their table comment. The `archive` table holds old data with no table of its own (e.g. the older Hand-in log) and, later, the rows of any feature J decides to retire.
- Tables step 9 is likely to redesign are **provisional**: straight copies of today's tabs with only the school, student, class and staff links added. They are `set_lessons`, `taught`, `not_counted`, `excused`, `marks`, `question_feedback`, `redo`, `tags`, `stuck`, `notes`, `note_replies`, `book_questions`, and the `students.level` column. Note that `taught` also feeds Do Now.

**Deleting**
- Deleting a student or a school removes all their database rows, archive rows included.
- `company_log` and `company_access` rows are **kept**: they lose the student or school link and any personal details (details, reason, row link), so the record of company actions survives.
- **Requirements for later steps:** delete their Cloud Storage files (step 4), live-lesson data (step 5) and sign-in accounts (step 3); the 90-day sweep does all of these in one job (step 7). Company log entries that server code writes about a student must carry the student link, so they can be cleaned (step 7).
- Known limits: a name typed inside free text (a note, feedback, a tag's "why", an access reason) can't be found automatically. Database backups keep deleted rows until the backups age out; that period goes in each school's data-protection agreement.

**Company access**
- The company role sees no school's rows until it opens that school with `open_school(school, company user, reason)`. That writes a `company_access` row first; without it there is no access.
- An opening lasts 60 minutes. One access row per opening.
- Every change the company makes while a school is open is logged automatically, row by row, in `company_log` (table, row, action, names of changed columns; no values).
- When the company deletes something, each row removed with it (for example a student's work) gets its own log entry too. Deletion entries never link to a student, so they survive the student's removal with no personal details. If the company deletes a whole school, only the one "school deleted" entry is kept. (Agreed after the build.)
- Errors: the company sees errors with no school (reported before sign-in) at any time, but a school's errors only while that school is open, like every other school table. Clearing a school's errors is logged. (This follows the two rules above; the first build let the company read every school's errors without opening the school, and the tests now catch that.)
- The company can't write, change or delete access rows. A school's admin sees their own school's access rows and log.
- The database forces this only on the company role. The company console must run on that role alone, as its own service with its own credentials (step 7); the school sites refuse company sign-ins (step 3). J's own school-admin account in school 1 is a school role, so using it isn't logged as company access.

**Log retention** (the rule is recorded now; the clean-up job comes in a later step)
- `sign_ins` and `leaving_lessons`: this academic year plus last (an academic year starts on 1 September).
- `errors`: 90 days.

**Test data**: two made-up schools ("Test School A", "Test School B"), each with an 8X2, made-up staff and student names.

## Feature decisions that shape the platform (15–16 Dec 2026)
Summary only; `src/u1lib/STATE.md` has J's full wording.
- Categories Bronze/Silver/Gold are renamed and merged with the Mind the Gap target level: one level per student drives both (the labels are still to be confirmed: see Open).
- Wrong practice answers don't feed Mind the Gap; practice has its own chain (To mark → Relearn / Redo).
- Relearn is the reteach step for practice questions; Redo is only for questions the teacher picks; a manual Redo wrong again goes to Relearn and stays there.
- Unfinished work does not go in To redo. Teacher: a class grid of lesson statuses; student: a grid of complete / incomplete / not started.
- Completion requirements per level, the effort weights table and the 20% effort threshold are as recorded in STATE.md (15–16 Dec).

## Open (not decided)
- **Level values and labels**: no fixed list yet. Today's data has the Students "Level" (0–3, class default in class rules) and Gap targets "Target". The import rule when they disagree waits on J (step 2).
- **Retire list**: Fix my mistakes, skip requests, Practise a lesson, daily auto-set, Outstanding work, book questions. STATE.md (15–16 Dec) records them as retiring; J reopened this on 21 Dec: not decided.
- **Revise ("My mistakes") vs Mind the Gap**: whether Revise stays.
- **Rest breaks in unit tests** (step 4): a student's own unit test needs to know whether they have Rest breaks, but groups are visible only with the `groups` permission. Proposed: server code reads that one fact for that student only.
- **Nightly import and the company log** (step 2): proposed one logged opening per night, without row-by-row change entries.
- Product name and domain (FigurEd: trademark and domain check).
