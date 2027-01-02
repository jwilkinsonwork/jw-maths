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
  - Chain settings: effort threshold (default: flag working more than 20% below the markscheme amount), practice marking mode, Mind the Gap threshold (70% right first time; the 70% answered was dropped on 25 Dec 2026), Relearn section thresholds, completion numbers per colour, Relearn fire mode and optional cap.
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
- Live lessons: Firebase Realtime Database only (Belgium). Each school has its own path so schools can be spread across several databases. Pen strokes batched every 1–2 s (**replaced 27 Dec 2026:** two speeds, under "Pen strokes use two speeds").
- Server code: Cloud Functions (2nd gen) / Cloud Run, London.
- Sign-in: Firebase Auth. Students use codes; staff use school Google or Microsoft sign-in; the company console uses two-step sign-in.
- Sites from one codebase: student site, staff site, company console (J only). One front door with Student / Staff login. (30 Dec 2026: the front door adds a Parent button. See "Parents" in "Pathway map: who goes where".) Lesson pages built into both student and staff sites. Hosting deploys from GitHub on push.
- Firebase is fine for 50 schools on the paid plan (18 Dec). Load test with simulated schools before onboarding a second school.
- The repo goes private before selling, but only once lessons are served from Firebase Hosting.
- Moving the data: nightly copy → checks after each copy → parallel run → switch-over → 2-week read-only fallback → retire.
- Build order: 1 tables, separation rules, test data; 2 import with checks; 3 sign-in; 4 server code for student work; 5 live lessons; 6 staff site; 7 company console and front door; 8 load test; 9 To mark / Relearn / Redo rebuild, lesson status grid, notifications, category rename; 10 parallel run, then switch-over.
- First milestone: serve the built lesson pages from Firebase Hosting on `ks-learn-dev`.

## 26 Dec 2026: subject-neutral platform
Subject-neutral platform (J, 26 Dec 2026). Long-term, SucceedEd will cover maths, science and English from KS3 to A level, including virtual science practicals. Lessons will be built over years, not now.
- **The platform must not assume KS3 maths.** Every lesson, topic or L.O., Mind the Gap bank, unit test, class and report should carry subject, key stage, year group and, from GCSE upwards, exam board and specification (e.g. AQA, Edexcel, OCR), rather than having them implied.
- No new subjects are built now.
- An agreed rule that only fits KS3 maths is changed only after asking J.

**What J decided after the audit** (27 Dec 2026). Five fixes, built as one pull request before step 5 part 3c:
1. **Units say what they're for.** Each unit has a subject, key stage, year group, tier, and exam boards with their specifications. Lessons, topics and L.O.s, Mind the Gap banks and unit tests belong to a unit and take these from it. **One lesson can belong to several exam boards.**
2. **Classes say what they are:** subject, key stage, year group, exam board and specification, tier. The key stage is stored, never worked out, because some schools start GCSE in Year 9. Two classes can have the same name in different subjects. The import labels today's classes as maths, works the key stage out once from the year (7–9 KS3, 10–11 KS4, 12–13 KS5), and lists any class whose name gives no year.
3. **A lesson's ID is only a name.** The platform never reads a unit, year or subject out of one; it looks them up. IDs can be up to 40 characters. Today's IDs keep working (until the new lesson IDs, below: the server now refuses them).
4. **A student can be in any number of classes, in any subject,** such as 8X2 and a maths group (J's change to the plan, which had one class for each subject). **Each class keeps its own due dates, live view and settings.**
5. **Lists of topics and totals say which subject** each one belongs to.

- **Levels are separate for each subject.** A student has both levels (`level` and `gap_level`) once for each subject they do.
- **Tier is a label, and never part of a lesson ID.** A lesson can be Foundation, Higher or both. In a shared lesson, single questions or sections can be marked Higher-only, so a Foundation class doesn't see them. Each class has its tier, such as 11X1 Higher. A student can move between tiers and their history doesn't change. **Only the fields are built now:** nothing chooses or hides questions by tier yet.
- **Combined and Separate science** work the same way.
- **Lesson IDs: one format for every subject, maths included,** such as `MA-Y8-U5-L1`, `MA-Y7-U6-L1` and `SCI-Y7-U6-L1`. Nothing is renamed in today's system (`Code.gs`, `dist/`, the Drive files, the lessons chat's files), because current students depend on it. The new platform will use the new IDs, and the import will change each old ID to its new one at switch-over, so all history carries over. Question IDs inside lessons stay as they are. **J read the report and said yes** (27 Dec 2026). Built the same day, straight after part 3c, as its own pull request:
  - One fixed list gives each old name and its new one. **The import stops, and saves nothing, if it meets a lesson name that isn't on the list.** It changes the names inside saved work, tests, Do Nows and settings as well.
  - It had to be built before the first real import.
  - *Correction (27 Dec 2026):* the plan said 129 Unit 5 Do Now questions had the wrong year's names, and that the import had to wait for them. **It's 8, one in each Unit 5 lesson.** 129 is every Do Now question from a Year 7 lesson; the other 121 have no name yet. No student's record holds the 8, so the import doesn't wait for them. The lessons chat still corrects them.
  - **An ID never changes.** If a `MA-Y10-U3-L2` lesson is later taught in Year 11, only its year label changes.
  - **Students and teachers see "Unit 5, Lesson 1", alongside the lesson's title.** The full ID stays behind the scenes.
  - **A lesson from another year shows its year,** only when it isn't the class's own year: "Year 7, Unit 6, Lesson 1" in 8X2's Do Now.
  - Books already handed in stay as they were, with the old name printed in them. The published pages keep their file names.
  - What the lessons chat changes is in `platform/auth/README.md`, "New lesson IDs". How it works is in `platform/db/README.md`, "Lesson IDs".
  - *Agreed once it was built* (J, 27 Dec 2026):
    1. **The early lessons saved as just "L9" to "L12" are Year 8 Unit 4, Lessons 9 to 12** (`MA-Y8-U4-L9`). J checked them against the programme of study, and they match.
    2. **The wording is "Unit 5, Lesson 1: Rounding",** with a colon before the title. Do Now labels brought over by the import are reworded the same way.
    3. **A class with no year in its name,** such as a Maths group, always shows the lesson's year: "Year 8, Unit 5, Lesson 1".
- **Later, not now** (the audit's list, each when it's needed): section types and what counts as complete; other kinds of answer (units, words, long answers); marks out of more than 1 (step 9); grades and level names; "5 in a row" and three question levels in Mind the Gap; the unit test plan (15 questions, 30 minutes, calculator from Year 10); settings for one subject; which subjects a leader, or a teacher of another subject, can see and change (before a second subject goes live); schools that buy only some subjects (step 7); saving virtual practicals.

**A student in more than one class for a subject** (J, 27 Dec 2026). Example: Student A is in 8X2 and the Maths group.
1. **When the page can't tell which class a lesson is for,** it asks "Which class is this for?"
2. **Both classes set the same lesson with different dates:** the student sees both. Mind the Gap checks the work once, at the earlier date.
3. **Work done for the Maths group doesn't count towards 8X2's class-level rules:** "more than half have handed it in", and what its Do Now is made from.
4. **The student's own completion shows in every class they're in,** because it's one piece of work. Student A's 8X2 teacher never sees a lesson they've finished as "Not started".
5. **Each class keeps its own completion settings.** If the Maths group needs half of Green and 8X2 needs all of it, a student who does half and hands it in is Complete for the group, and Incomplete in 8X2 with the hand-in date beside it.

How the fixes were built, where the decisions left something open:
- **The class a lesson belongs to.** A student has one copy of each lesson, whichever classes they're in. It belongs to the class they last opened it for. If neither they nor the page has said, it's the class that has set it or been taught it, and after that the one they joined last. That class's settings, Do Now and live lesson apply, and the work is handed in to it.
- **What each class sees.** Every class the student is in lists them, and judges the lesson by its own settings, so the same work can be complete for one class and not for the other. Complete stays complete, class by class.
- **Mind the Gap** shows one subject at a time, and says how many topics are left in each. Changing a student's Mind the Gap level needs the subject to be named if they do more than one.
- `subjects`, `specifications`, `units` and which lessons are for which specifications are company tables with no `school_id`. What each unit is for is written in `platform/db/units.json`.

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
- **Step 3 requirement:** sign-in limits wrong guesses for every code, device and network (slow down, then lock, and log). Changed in step 3: per device and per network; per code is a flag, not a lock (see "21 Dec 2026: build step 3").
- Student groups (PP, SEND, EAL, HA, Rest breaks) are sensitive. They live in their own table (`student_groups`), visible only to staff with a specific permission: key `groups`, shown as "See and change student groups (PP, SEND, EAL, HA, Rest breaks)" (agreed after the build). Default changed 30 Dec 2026: teachers see their own classes' groups. See "Student groups" in "Pathway map: who goes where".
- `students.email` is kept. Today it is used only for "Forgot my code" reset emails; teachers (own classes) and the school admin enter it.
- Two independent settings per student, `level` and `gap_level` (corrected 21 Dec 2026; migration 0009), for each subject since 27 Dec 2026 (`student_levels`). See "Feature decisions" below.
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
- Errors: the company sees errors with no school (reported before sign-in) at any time, but a school's errors only while that school is open, like every other school table. Clearing a school's errors is logged. (This follows the two rules above; the first build let the company read every school's errors without opening the school, and the tests now catch that.) Changed in step 2: the company also has a company-wide errors list with a few columns and no student or staff link (see "21 Dec 2026: build step 2").
- The company can't write, change or delete access rows. A school's admin sees their own school's access rows and log.
- The database forces this only on the company role. The company console must run on that role alone, as its own service with its own credentials (step 7); the school sites refuse company sign-ins (step 3). J's own school-admin account in school 1 is a school role, so using it isn't logged as company access.

**Log retention** (the rule is recorded now; the clean-up job comes in a later step)
- `sign_ins` and `leaving_lessons`: this academic year plus last (an academic year starts on 1 September).
- `absences` (who a teacher marked Absent or Here): the same (J, 26 Dec 2026).
- `errors`: 90 days.

**Test data**: two made-up schools ("Test School A", "Test School B"), each with an 8X2, made-up staff and student names.

## 21 Dec 2026: build step 2, import from today's export
Agreed in chat with J (plan approved, with answers to six questions).

**What it reads**
- Today's Export: one CSV per tab of the school's records sheet, exactly the tabs and columns Code.gs writes.
- An optional `properties.json`: the school's script properties (staff accounts, permissions, class owners, settings, class rules, holidays), **without key hashes**. The importer stops if it finds any, or any property named like a key, secret, token or password (Code.gs keeps `TEACHER_KEY` in the same store). The lessons chat adds `properties.json` to Code.gs's Export; platform work never edits Code.gs (it's the live server). Until then the importer is built and tested against a made-up one.
- Optional: the older Hand-in log, as a CSV, into `archive`.
- Not in step 2: book, handwriting and lesson save files (Drive), which move in their own part before the parallel run (J, 21 Dec 2026; this was to be step 4). Drive file ids are kept as `drive:<id>` pointers.

**How it writes**
- One school per run. The school's rows are written as `platform_app` with that school set, so the separation rules apply to the importer too. All or nothing.
- Company actions go to `company_log`, written under **one logged company opening per run** (reason "Import from today's export"), plus one entry recording the run. No row-by-row change entries. (Settles the open "nightly import and the company log" question.)

**Every row accounted for**
- Each source row is imported, archived, or rejected with a reason. The importer reports the counts per tab. If they don't add up, or the rows in a table don't match what it says it wrote, nothing is saved.

**Running it again**
- The same source row always becomes the same database row, so running twice adds nothing.
- Rows deleted in the sheet since the last run are deleted here too, **never students, classes or staff** (those are listed instead).
- **Only rows gone from the sheet are removed** (changed 21 Dec, after the first build). A row an earlier import made whose sheet row is still there but is rejected this time (it no longer matches a student, or a cell is now unreadable) is **kept and listed** in the report. A row whose sheet row now lands somewhere else (another table, archive, another student, or replaced by a later row) is removed. "Still there" means a row with the same identifying cells: its ID where the tab has one; Marks: class, name, lesson, question; log tabs: the whole row. The import keeps a hashed fingerprint of each row's sheet row (`import_sources`, no names) to tell.
- **Brake:** if a run would remove more than 5% of a table's rows for that school **and more than 20 rows**, it stops without saving and reports it (the 20-row floor added 21 Dec, after the first build).
- **Brake override:** a deliberate run (e.g. retiring a feature) can be let through with an override that must give a reason. The reason is recorded in `import_runs` (`brake_override`) and in the run's `company_log` entry.
- Agreed 21 Dec, after the first build: staff no longer in `properties.json` are never deleted (other rows point at them), only listed. The import doesn't delete errors cleared in today's sheet (server code has no right to delete errors; the 90-day rule clears them). A current student with no open Student history row for their class gets class history from 1 September.

**The retire list is a setting** (`retire`, still open); by default nothing is retired and the rows each feature holds are counted
- **Decided 21 Dec 2026 (J): launch lean.** All six are retired at launch: Fix my mistakes, skip requests, Practise a lesson, daily auto-set, Outstanding work, book questions. Their history goes to `archive` (nothing is deleted; the old Code.gs stays in git history as a reference). Features are added back later as teachers ask for them. **Revise ("My mistakes") is retired too** (J, 21 Dec 2026): Mind the Gap is the one place for weaknesses; the Revision tab's history goes to `archive`. The real import runs with all six in `retire`; the importer's default can stay empty until a later step changes it. Step 4 does not rebuild them.
- Retire mapping (agreed): Fix my mistakes = Question feedback kinds fix, fixans, fixmark; skip requests = kind skip; daily auto-set = Redo rows set by auto / auto:wrong; Outstanding work = Not counted (**changed 1 Jan 2027:** Not counted is always imported, as dismissed; see step 6b, fifth round); book questions = the Book questions tab; Practise a lesson = no rows of its own. **Excused is always imported, even if Outstanding work is retired**, because "what you must do" uses it. Taught is always imported (Do Now uses it). A retired feature's rows go to `archive`.
- Levels (21 Dec 2026): `level` from the Students tab "Level" as stored (blank = the class's level, left empty); `gap_level` from Gap targets as Target + 1, no row = 2 (Expected). They are independent, so there are no conflicts to list and no level setting (`levelRule` and `levelMap` are gone; a config that still has them stops the run).

**Company-wide errors list**
- The company sees every school's errors in one list (`company_errors`) without opening a school: **school, place, version, message, device and time only**. No detail, no student or staff link.
- The full error rows (detail, links) stay as before: the company sees them only while that school is open.

## 21 Dec 2026: build step 3, sign-in
Agreed in chat with J (plan approved with every recommendation accepted, plus J's additions, marked).

**Who signs in how**
- Students type their sign-in code and parents their parent code, in the same box. (30 Dec 2026: the Parent button opens this code box, and a device can keep several parent sign-ins. See "Parents" in "Pathway map: who goes where".) The code alone finds the school, the student, and whether it's the student or the parent.
- Parents are in step 3: sign-in only, and only while the school's parent access setting is on. What they see comes in steps 4 and 6.
- Staff sign in with their school's Google or Microsoft account. **Every school can use either (or both); both are built and tested equally** (J). J's own school uses Google, so Google is tried first on ks-learn-dev.
- A staff sign-in gets in only if the email matches one of that school's staff rows **and** the account belongs to that school's own Google Workspace domain or Microsoft tenant. The company records the domain or tenant when it sets the school up (the school's IT gives the tenant ID). Personal Gmail or Outlook accounts are refused even when the email matches. An email domain alone never lets anyone in.
- Staff are added (name, email, role) by the school admin (the screen comes in step 6); the company adds each school's first admin. Imported staff with no email can't sign in until one is added.
- The first good sign-in ties the staff row to that account; after that only that account works. The school admin can reset this if someone's account changes.
- One staff account belongs to one school. A person in two schools (e.g. a trust) isn't supported yet.
- The company console: a Google account used only for the company (not a school account), plus an authenticator-app code (TOTP) at every sign-in. No text messages. Two authenticators are enrolled; if both are lost, recovery is through the Google Cloud owner account.
- **The Google Cloud owner account used for company recovery must have two-step sign-in and must not be a school account** (J).
- School sites refuse company accounts. The console refuses school accounts and any sign-in without the second step.
- One Firebase user pool for everyone; the database tells company accounts apart (no separate Identity Platform tenant).

**After sign-in**
- The school, role and person come only from the signed-in account, never from the request. Every database transaction sets the school from that account and nothing else.
- A student who has left, a school that is off, or (for parent codes) parent access switched off: refused.

**Wrong-guess limits** (the numbers are company settings, so they can change without new code)
- Per device: after 5 wrong tries in 15 minutes, a wait between tries: 30 seconds, doubling each time up to 5 minutes. After 10 wrong in an hour, the device is locked for 15 minutes.
- Per network: after 100 wrong in 10 minutes, every try from that network waits 5 seconds. After 300 wrong in 10 minutes, the network is locked for 10 minutes.
- A device that has signed in properly in the last 30 days isn't stopped by a network lock, only by its own device lock (so one student can't lock out a school). **It skips the network's 5-second slow-down too** (J, 21 Dec 2026, after the first build).
- Per code: a flag, not a lock. A code that signs in on more than 8 devices in a day shows as "may be shared" to staff who manage codes (step 6); the fix is a new code. A wrong guess doesn't name a code, so a per-code lock can't apply when the code alone signs in.
- Locks end by themselves; nobody needs to unlock. The company can clear one early (a script now, the console in step 7). Teachers can't unlock in step 3.
- **The network numbers must be retuned in the load test (step 8)** (J).

**How long a sign-in lasts**
- Students and staff: until they sign out or midnight UK time, as today.
- Parents: 30 days on their device.
- Company console: the second step at every sign-in; signed out after 30 minutes idle or 8 hours.
- Changing a code signs that student (or parent) out everywhere at once, as today.

**The sign-in log**
- Every attempt: time, method, outcome, school and person (when matched), device id, network address, browser type. Never the typed code. Kept 90 days.
- **A refused staff sign-in is logged against the staff row it targeted** (e.g. that staff member's email from a personal account), so the school can see it. The email typed or used is never stored (J, 21 Dec 2026, after the first build).
- The company sees it without person links (like the company errors list). A school's admin sees their own school's attempts with names (step 6).
- Successful student sign-ins also go in `sign_ins` ("Signed in"), as today.

**Required before later milestones** (J)
- **Forgot my code:** the new platform needs its own "Forgot my code", sending from SucceedEd's own email, **before switch-over**. Students can reset a forgotten code today, so they mustn't lose that.
- **Bot check** (e.g. reCAPTCHA or App Check): required **before the first real school**.

## 21 Dec 2026: build step 4, student work and lessons
Agreed in chat with J. Built in six parts, each tested and merged separately: 1 lesson versions, save and load; 2 hand-in and the student's book; 3 completion rules, held by lesson sections; 4 strengths record and Mind the Gap; 5 unit tests; 6 Do Now.

**Lesson versions**
- Every saved piece of work and every hand-in records the lesson version it came from and what the student actually saw, so lessons can be made editable later and results compared.
- "Saw" means: the tabs they opened, the questions that came on screen, and the slides they opened.
- The lessons chat adds the lesson version and what was seen to today's hand-ins, so this year's carry them too.
- Completion rules belong to lesson sections ("the activity counts"), not to each lesson (part 3).

**Never lose work** (J)
- An older save never overwrites a newer one. The refused copy is kept as a backup that staff can recover, and the student is told which copy they're seeing. Tests prove no work is lost.

**Handing in for a student** (J; built in part 2)
- Staff who teach the class, and the school admin, can hand in a student's last saved work on their behalf. They can't edit the student's answers.
- Every such hand-in is recorded and shown as "handed in by [teacher]".
- It is a permission, on by default for class teachers. (Now one of two separate permissions: part 2, question 6, below.)

**Waiting for step 9:** Redo, Relearn, question feedback, stuck flags and tags. Until then loading a lesson returns no redo requests.

**Shared staff accounts** (J)
- A staff account signed in on more than 3 devices at the same time is flagged "may be shared", like the student-code flag. A flag, not a lock. Shown to the school admin (step 6) and the company (step 7).
- "At the same time" means used within the same 15 minutes. The 3 devices and the 15 minutes are company settings. Built straight after part 1, as a small addition to sign-in: each request carries a device id.
- How it works (confirmed by J, 21 Dec 2026): a "device" is one browser, so Chrome and Edge on one PC count as two. A flag is kept 90 days, like the sign-in log. The school admin sees who; the company sees the school, day and number of devices, and the name only by opening the school.

**How part 1 works** (confirmed by J, 21 Dec 2026)
- "Older" means the save started from an older copy than the one now saved. It doesn't go by the device's clock, which can be wrong.
- The people who can recover a backup are the class's teachers now, and the school admin. A leader who doesn't teach the class can't. (It has its own permission since part 2, question 6.)
- Recovering keeps the copy it replaces, so a recovery can be undone. Who recovered it and when is recorded.
- **Backups are kept until the end of the academic year (31 August), then deleted; and always when the student is deleted** (J). The yearly deletion is part of the clean-up job (step 7), which must exist before the first 31 August with real data. Until then server code can't delete them.
- When a save is refused, the page switches to the saved copy and tells the student, in J's words: "This lesson was saved on another device at [time], so you're seeing that copy. Your work from this page is safe: your teacher can get it back."
- When the copy is one their teacher brought back, the student is told, in J's words: "Your teacher brought back this copy of your work, from [time]."
- Work from a lesson version that isn't in the catalogue is still saved, and logged once as an error for the company.

**How part 2 works: handing in and the student's book** (agreed by J, 21 Dec 2026, as 10 questions with recommendations; question 6 as J changed it)
1. **No PDF.** A hand-in no longer makes a PDF in Drive. The printable copy is the book's own print / save as PDF button, which gains the PDF's table of every question and result (lessons chat). On the new platform the lesson pages' button says **"Hand in"** instead of "Hand in and save as PDF" (J, 21 Dec 2026; lessons chat).
2. **Retries count once.** Each press of Hand in has an id, sent again with every retry. Pressing the button again is a new hand-in, as today.
3. **Nothing is cut short.** Work that's too long is saved but not handed in, and the student is told: "Your work is saved, but it's too big to hand in. Please tell your teacher." The limits are 15 million characters for the book page (as today) and 1 million for the results (today they are cut off at 45,000). The company gets one error a day for each student and lesson.
4. **Handing in from an older copy.** The work is kept as a backup and not handed in. The page switches to the newer copy with J's part 1 message, and the student presses Hand in again.
5. **A teacher's hand-in** uses the server's own copy of the student's saved work. The teacher's page opens that work view-only and draws the book page and results from it. If the student has saved since, the teacher opens it again first. Known weak point: someone technical could alter the drawn page or results on their own computer, but the answers stored with the hand-in would show it.
6. **Two separate permissions**, each on by default for the class's teachers and the school admin, so a school can switch off the first without losing the second:
   - "Hand in a student's saved work for them" (key `hand-in-for`);
   - "Bring back a student's backup copy" (key `bring-back`).
   The school admin always has both; they can't be switched off for the admin (confirmed by J, 21 Dec 2026). A permission never reaches past the classes someone teaches. A teacher's hand-in counts the same as the student's own.
7. **Every hand-in keeps the student's answers**, with the lesson version and what was seen. Today only the book page and results are kept.
8. **Results follow a student who changes class**, as their book does today. Class figures count the students in the class now.
   **Students who have left** (J, 21 Dec 2026) stay in past results, history and exports; only current class figures leave them out. Their book stays readable by leaders, the school admin and, as today, the teachers of their last class. Any export or report built later (step 6) must include them.
9. **Lesson titles keep their punctuation.** Code.gs strips it, so 7 lessons lose a comma or question mark. Unit titles and the summary line keep theirs too.
10. **The old book files stay in Drive for now.** Moving them (and handwriting and lesson saves) is its own part, before the parallel run, because how the files leave Drive has to be agreed first.

These follow from earlier decisions, and J was told:
- Nobody can hand in without signing in, so "NAME NOT CHECKED" hand-ins go.
- An in-progress copy from an out-of-date page doesn't replace a newer one.
- Handing in doesn't mark a redo done until step 9, or feed strengths and Mind the Gap until part 4.
- The same people can read a book as today: the student, their parent while parent access is on, the class's teachers, leaders and the school admin. Class figures are for staff only.
- Once made, a hand-in can't be changed or deleted by the student or staff sites. It goes with the student or the school. The company console could still change one, and that would be logged (confirmed by J, 21 Dec 2026).

**Part 2 changes for the lessons chat**
- *Now, on today's pages:* put the lesson version and what was seen inside the results each hand-in already sends: `stats.version` (text) and `stats.seen` (`{ tabs, questions, slides }`, lists of ids). Code.gs needs no change, and the import reads both. None of the 108 published pages has a version yet. `src/publish.py` can add the `<meta name="lesson-version" content="...">` tag that `platform/hosting/build_site.py` adds (after working out the version); then `build_site.py` must not add a second one.
- *For the new platform:* see "What the lesson and book pages need" in `platform/auth/README.md`.

**How part 3 works: when a lesson counts as complete** (agreed by J, 21 Dec 2026, as 20 questions with recommendations; questions 1, 2, 3, 7 and 11 as J answered them)

What each level needs. Each rule belongs to a type of lesson section and is written once; no lesson has rules of its own. A lesson's sections are labelled with their type, colour and L.O. A section a lesson doesn't have is skipped.

| Section | 0 Not set | 1 Emerging | 2 Expected | 3 Exceeding |
|---|---|---|---|---|
| Do Now | nothing | 50% attempted | 75% attempted | all attempted |
| Key words | nothing | every word matched | same | same |
| Concept check ("concept corner"), one per L.O. | nothing | every gap right | same | same |
| Green activity and practice | nothing | set number | all | not needed |
| Yellow activity and practice | nothing | not needed | set number | all |
| Red activity and practice | nothing | not needed | not needed, unless switched on | set number |
| Exit ticket A | nothing | both submitted | same | same |

1. **Expected doesn't need Red by default.** The school admin and teachers can change that (J). When it's switched on, Expected needs Red's set number, not all of Red (J, 23 Dec 2026). This corrects the older line that said Expected is "all three tiers".
2. **Mind the Gap** (J; built in part 4): a student is sent there by **either** not finishing the questions their level requires **or** getting too many wrong in the colours their level needs. This replaces the 15–16 Dec line in `src/u1lib/STATE.md` that said completion doesn't affect Mind the Gap. "Not finished" is judged **at hand-in or the due date, whichever comes first** (J, 23 Dec 2026).
3. **Once the set number is met, unanswered questions beyond it don't count against the student.** Wrong answers still can (J).
4. "Concept corner" is the fill-the-gaps Concept check. It's done when every gap is right, with any number of tries.
5. Key words are done when every word is matched, with any number of tries.
6. "Attempted" means they pressed Check with a real answer, right or wrong. A blank answer doesn't count. **A Do Now question with several parts counts only when every part is filled in** when they press Check (J, 23 Dec 2026); until then it's unanswered, so it isn't marked wrong either. (34 of the 432 Do Now questions have several parts. Activities and exit tickets already make students fill in every part.)
7. **Completion depends on attempts only, by default: no pass mark.** The school admin and teachers can turn a pass mark on (for example 60%), because standards vary between schools (J). The pass mark is right answers out of marked answers, in the sections the student's level needs, right on any try (J, 23 Dec 2026). Key words and concept checks count towards it. **J's school keeps its 60% pass mark at switch-over** (J, 23 Dec 2026); other schools start with none.
8. A practice question is done when the student has marked their own work; seeing the answer isn't enough. From step 9 it's when their final answer is submitted. Similar questions aren't needed.
9. Too little working never stops a question counting. The effort flag stays silent.
10. Exit ticket A is done when both questions are submitted, right or wrong. The fix-it isn't needed.
11. **The set number is 70% by default**, rounded up, counting both L.O.s together (5 of 6 activity questions, 4 of 5 practice). Teachers can change it (J), to anything from 10% to 100% (J, 23 Dec 2026).
12. There is one set number per colour (Green, Yellow, Red). Each covers both activity and practice.
13. The set numbers are their own settings, not linked to the Mind the Gap or Relearn numbers.
14. Company default, then the school admin, then leaders and teachers if granted. The permission starts **on for teachers at school 1**, and **off at new schools** until their admin grants it. Only the company changes the Do Now percentages. The permission is called **"Change what counts as complete"** (key `set:completion`); like every permission, it never reaches past the classes someone teaches (J, 23 Dec 2026).
15. A level 0 student's lesson shows "Not set" to staff and nothing to the student, and is left out of class counts. A lesson that was complete before the student was set to level 0 still shows "Complete" to staff (J, 23 Dec 2026). **Parents can see their child's lesson statuses (Complete, Incomplete, Not started and Excused), view only** (J, 25 Dec 2026). They get the status and nothing else (no level, marks or counts), and nothing if their child has no level set, as the child sees.
16. Saved work is enough: a student doesn't have to hand in to be complete. Hand-in is shown separately. "Not started" means nothing answered.
17. **Complete stays complete.** When a level or a rule changes, unfinished lessons use the new one from then on. (27 Dec 2026: except when it was only complete because of a teacher's mark that's been changed or rubbed out. See "Part 3c".)
18. A lesson is judged on the version the student last worked on.
19. A teacher's pass or fail on a question makes it done. "Excused" is its own status. An excused student who completes the lesson anyway shows "Complete" (J, 23 Dec 2026).
20. Multiple choice, hinge, spot the mistake, We do, problem solving and extension aren't needed. Neither are Explore and Exit ticket B. A class with no level set is at level 1.

**Every adjustable number and rule** (J, 21 Dec 2026; for the whole platform, not only part 3): it has a clear default, shows who changed it and when, and a change applies only from then on.

**Plan changes because of part 3** (steps 6, 7 and 9 and the lessons chat agreed by J, 23 Dec 2026)
- Step 4, part 4: Mind the Gap's way in follows point 2 above, so it can't be copied from today's code, which treats Red as required at Expected. What's still to decide is under "Open".
- Step 6: the settings screens use the one history of changes (who, when, from what, to what) for every setting. Changing a student's or class's level re-checks their unfinished lessons.
- Step 7: the company console gets the Do Now percentages, the completion defaults and the locks.
- Step 9: the lesson status grid uses the statuses built in part 3. A teacher's mark re-checks the lesson. Practice counts as done when the final answer is submitted.
- Lessons chat: lesson pages show what the server says is left, and the four copies of the old rules go. The lesson catalogue is updated every time lessons are published.

**How part 4 works: the strengths record and Mind the Gap** (agreed with J as 12 questions, 23–25 Dec 2026; J OKed the build plan on 25 Dec 2026)
1. **Which unfinished questions send a student to Mind the Gap** (J, 23 Dec 2026): only activity questions in the colours their level needs, and Exit ticket A (one topic for each ticket not submitted). An unfinished Do Now, practice, key words or concept check doesn't; the lesson just stays Incomplete.
2. **Which L.O. goes on the list when a colour is short** (J, 23 Dec 2026): each L.O. that is itself below that colour's percentage. For example, with Yellow at 70% and 3 questions per L.O., a student with 3 of 3 on L.O.1 and 1 of 3 on L.O.2 gets L.O.2 only. Where a colour needs every question, any L.O. with a blank goes on. If the colour as a whole is met, neither does.
3. **"70% answered" is dropped** (J, 25 Dec 2026): the set number per colour does that job. **"70% right first time" is measured only over the questions the student answered**, so a blank never counts as wrong. It stays strict: with 3 questions, one slip (2 of 3, 67%) sends them, even if they fixed it on a later try. Schools and teachers with permission can change the 70%.
4. **Due dates** (J, 25 Dec 2026):
   - A lesson that was taught but not set keeps today's automatic due date: 8am the next Monday, skipping holidays. (It lived inside Outstanding work, which is retired; the date itself stays.) "Taught" was put here as 3 or more of the class in the lesson live at once, or more than half the class handing it in. (Changed by J, 26 Dec 2026: "How part 2 works" under build step 5, points 1 to 4.) A class set to no deadline gets no automatic date, as today.
   - **Students see the automatic date as their due date, just like a set one.** Today the student's page only knows the dates of set lessons.
   - Teachers can change or remove the due date on any lesson, set or automatic.
   - A lesson with no due date is judged only when it's handed in.
5. **Lessons never opened, and excused students** (J, 25 Dec 2026):
   - A student who was absent and never opened the lesson isn't sent to Mind the Gap for it. It stays "Not started". (26 Dec 2026: the teacher says who was absent, and homework is different: "How part 2 works" under build step 5, points 5 and 10.)
   - If they first open it after the due date, they get their own due date, 8am the next Monday after they first open it, and they see it. It skips holidays, like the automatic date.
   - Opening the lesson and answering nothing is unfinished work, so it counts.
   - An excused student isn't sent for unfinished work. Wrong answers still count.
   - **Requirement for step 5** (J): a student who was in the live lesson counts as having opened it, even if they never did, so they can't avoid Mind the Gap by not starting. The live view only knows a student is there because their lesson page is open, so **teachers mark who's absent**. Reading the school's own register is an idea for step 6 ("Ideas for later"). (Built 26 Dec 2026: step 5, part 2.)
   - The server knows a lesson was opened because the page asks for the student's saved work when it opens (`/lesson/load`), so the lessons chat has nothing extra to do for this. (Corrected 25 Dec 2026.)
6. **A student who finishes after being sent for not finishing** (J, 25 Dec 2026): a setting that schools and teachers can change.
   - Default: the topic comes off by itself once every reason for it has gone. Saved work is enough; no second hand-in. If finishing leaves them under 70% right first time, the topic stays for that. A topic that also has another reason (for example a wrong Do Now answer) stays for that one.
   - The other option, "stays until cleared": the topic stays until they reach their Mind the Gap level in it, even if they then finish the lesson.
   - Wrong answers always have to be cleared, whichever option is chosen: in Mind the Gap, or in the two ways agreed on 14 Dec 2026 (Exit ticket B right clears a wrong Exit ticket A; a good Yellow clears a weak Green).
   - It comes under today's Mind the Gap permission (`set:gap`), with the 70% right first time. If it changes, topics already on a list keep the option they were added under.
7. **Where a topic starts, and what clears it** (J, 25 Dec 2026): a topic never starts above the student's Mind the Gap level, and in Mind the Gap it always takes 5 in a row at that level to clear, however it was added (lesson, Do Now, exit ticket or unit test). Today a topic could count as cleared before anything was answered (an Emerging target with a wrong Do Now or exit ticket; an Expected target with a hard unit test question).
   - One scale everywhere: 1 Emerging, 2 Expected, 3 Exceeding. The import moves today's "Level" (0 to 2) up by one. "Reached" already uses this scale (0 = none yet), so it stays as it is.
8. **Not set (level 0) students** (J, 25 Dec 2026): wrong answers count only in colours up to their Mind the Gap level. Blanks never count, and a missing Exit ticket A doesn't send them. A wrong Do Now or exit ticket answer still does, as for everyone (for a Do Now question with a colour, only up to their Mind the Gap level: part 6, point 2). (Today's code gives the same results.)
9. **Mind the Gap switched off for a student (level 0)** (J, 25 Dec 2026): their list pauses. They don't see Mind the Gap; their topics and progress are kept; nothing new is added; a topic can still come off as in point 6; and the strengths record carries on.
   - **Requirement for step 6** (J): when a teacher switches it back on, show them the topics flagged while it was off, with an option to add them to the list. So part 4 keeps those topics, with their reasons, apart from the list.
10. **Getting back to Secure in the strengths record** (J, 25 Dec 2026): clearing a topic in Mind the Gap (5 in a row at their Mind the Gap level) a week or more after it was flagged makes it Secure. Clearing it sooner makes it Improving, until a later unit test, mark or judgement confirms it.
   - Answers from before the clear stay in the history but stop counting towards the status. (Under today's rules, full marks in a unit test 4 weeks after a bad lesson could still leave a topic at Improving.)
   - Wrong answers while practising in Mind the Gap never lower the record.
   - The level they cleared at is shown beside the status, such as "Secure (Emerging)" (J).
   - A topic that needs work only because of practice questions isn't in Mind the Gap; it waits for a unit test, a teacher or Relearn (step 9).
11. **Saved work that's never handed in** (J, 25 Dec 2026): when the due date passes, saved work counts exactly as if it had been handed in, for both Mind the Gap and the strengths record. After that first check (hand-in or due date), later saved work keeps both up to date. A lesson with no due date still counts only when it's handed in. Staff still see "not handed in".
   - Lessons chat: beside the due date the lesson page says, in J's words: "Due [date]. Your work will be checked then, even if you haven't handed it in."
12. **Units with no Mind the Gap questions yet** (J, 25 Dec 2026): weak topics are kept, hidden from the student, and appear by themselves once that unit's questions are published, unless their reasons have gone or the topic is Secure by then. **No cap:** all of a student's current gaps from the unit appear at once, so the student always sees their true total and can work towards zero with their teacher. (Today only Unit 5 has questions.)

**Agreed with the build plan** (J, 25 Dec 2026)
- **The server marks Mind the Gap answers itself**, from its own copy of each unit's questions and answers. It never trusts a mark sent by the page, because clearing a topic now makes it Secure.
- A missing Exit ticket A starts where a wrong one does: Expected, or lower if their Mind the Gap level is lower.
- A good Yellow clears a weak Green only with 70% of **all** that L.O.'s Yellow questions right first time, not just the ones answered. It never clears unfinished Green.
- A cleared topic stays on the student's list until they press "Remove from my list", as today, but no longer counts in their total.
- "Flagged" means the day a topic became Needs work or, if it never did, the day it went on the Mind the Gap list.
- Clearing a topic never lowers its status: Secure stays Secure.
- A clear counts as much as a Revise check did: 2, against 3 for a unit test. A bad test later can still pull the topic down. The other weights and the 75% and 50% lines stay as today.
- What confirms an Improving topic: a unit test, a teacher's mark or a teacher's judgement. **A teacher-marked exit ticket counts as a teacher's mark** (J). One marked by the computer doesn't confirm.
- A change of level or setting applies the next time work is checked.
- Imported statuses stay as they are. Imported topics that counted as reached without 5 in a row need the 5. **At switch-over, students should be told that some topics may need finishing again** (J).
- The lessons chat will add L.O. tags to the Do Now questions (J). Only 11 of the 432 name their L.O. now, and a wrong answer to the rest can't send anyone.
- Still open: work due before the switch-over (see "Open"). Nothing due before it is judged until J decides.

**Agreed once part 4 was built** (J, 25 Dec 2026)
- If finishing a lesson later lifts an L.O. back over 70% right first time, a topic already sent for wrong answers stays until it's cleared.
- A student gets the same Mind the Gap question until they answer it. A wrong answer shows the right one, and the first answer stands.
- A wrong answer given after a topic was cleared starts that topic again from the beginning.
- Clearing a topic early makes it Improving even if it was only Developing before.
- **Students see their own strengths statuses, and why each Mind the Gap topic was added** (for example "wrong exit ticket, U5-L3"), so they know what to fix. Scores and the full history are for staff only.
- **Parents see their child's Mind the Gap list and strengths statuses, view only, as today.** They can't change anything. They see what their child sees, including why each topic was added, and nothing while Mind the Gap is off for the child.
- A class's teachers and the school admin can change due dates, Mind the Gap levels and judgements, with no new permission. Leaders can look but not change.
- With nothing on the list, Mind the Gap gives practice from lessons the student has worked on, and none of it is recorded.

**How part 5 works: unit tests** (agreed with J as 11 questions, 25 Dec 2026; questions 2 and 7 as J answered them)
1. **The server picks and marks every test.** The page gets the questions, and the answers only once the test is handed in. The mix of 15 questions and the marking are today's. Which questions a student had last time, and which were shown with steps, now follows them from computer to computer.
2. **When the wifi drops** the student can still finish and hand in. The marks wait for the connection. The page says: "You're offline. Your test is saved on this computer and will hand itself in when you're back online. Then you'll see your marks."
   - **An offline hand-in is dated by the device's time only if that falls between the test's start (as the server recorded it) and when it arrives. Otherwise it's dated when it arrives** (J).
3. **Rest breaks.** For a student in the Rest breaks group, leaving a test pauses it instead of stopping it, with no time limit, as today. The server checks that one fact, for that student only, at the moment they leave. Only the student's own test page is told, never parents or staff.
4. **A test nobody comes back to:** staff see "Started Tue 10:05, not finished" straight away. A paused test uses the same words, so staff can't tell from it who has rest breaks.
5. **On another computer:** starting a new test stops the old one at once. A student with rest breaks can carry on a paused test on any computer.
6. **Blank answers** in a test that's handed in are wrong in both records, as today. The page warns first.
7. **Questions above a student's level** (J). Every question counts in the test's score. For the records, each wrong answer is judged against the right level:
   - Strengths record: a wrong answer lowers it only if the question is at or below their **lesson** level. A right answer always counts.
   - A student with no lesson level (Not set) is judged by their Mind the Gap level instead, as for lessons (part 4, point 8).
   - Mind the Gap: a wrong answer sends them only if the question is at or below their **Mind the Gap** level.
   - For example, an Exceeding student with Mind the Gap at Emerging gets a hard question wrong. It lowers their strengths record (hard is within Exceeding), but doesn't send them to Mind the Gap (hard is above Emerging).
8. **Changing class:** tests follow the student. Attempts carry on from where they were, and the new teacher sees them. A class's figures are the students in it now. A student who has left drops out of them; their tests are kept.
9. **"Revise first"** on the start page points to Mind the Gap instead ("You have 6 topics to work on in this unit"). In the staff table, "Mistakes revised" becomes the topics each student still has to clear.
10. **Questions with no L.O.** count in the score only, until the lessons chat adds the L.O.s. Problems on more than one topic count in the score only, as today.
11. **Parents** see lesson statuses, "Excused" included: point 15 of part 3. They don't see unit tests, as today.

*Agreed once part 5 was built* (J, 25 Dec 2026)
- A harder question with only some of its marks (such as 2 of 3) isn't fully right, so above the student's level it's left out of the strengths record.
- While Mind the Gap is off for a student, wrong test answers are flagged as in part 4. When it's switched back on, only those at or below their new Mind the Gap level are shown.
- A test handed in offline, which the server stopped because the student then started another, counts if it was handed in before the new one started.
- Leaving a test while offline is dated by the same rule as an offline hand-in.
- Staff see "Started a new test" as the reason when that's why a test stopped.

*The same as today:* 15 questions (5 easy, 6 medium, 4 hard); aim for 30 minutes, with both scores kept; any number of attempts; a calculator choice from Year 10; leaving stops the test, with no score, and it feeds neither record; the message about steps after two tests; practising planning isn't recorded; teachers see their own classes, leaders and the school admin see all.

*Lessons chat* (J, 25 Dec 2026): it will add the lesson list to the `properties.json` export, and the missing L.O.s, including `j-U7L1-cross`. The details are in `platform/auth/README.md`.

**How part 6 works: Do Now for each class** (agreed with J as 6 questions, 25 Dec 2026; question 2 as J worded it)
1. **Do Nows count in the strengths record,** at half a lesson's weight, and only on topics that already have other evidence. A Do Now never confirms an Improving topic. Right first time counts 1, right after more tries half, not yet 0; unanswered doesn't count. (Today they don't count.)
   - For example, Ava got 8 out of 9 in classwork (Secure). Four weeks later she gets one Do Now question on it wrong: Developing. At a lesson's full weight it would be Needs work.
2. **Questions above a student's level: exactly the unit test split** (J).
   - Strengths record: a wrong answer lowers it only if the question is at or below their **lesson** level (for Not set students, their **Mind the Gap** level). A right answer always counts.
   - Mind the Gap: a wrong answer sends them only if the question is at or below their **Mind the Gap** level. This replaces "as for everyone" for Do Nows in part 4, point 8.
   - A question's level is its colour: Green or Bronze, Yellow or Silver, Red or Gold. **The lesson's own four Do Now questions always count** (J), and so do exit ticket questions: neither has a colour.
   - For example, Sam is Emerging in both and gets a Red question from U5-L3 wrong. Sam's record doesn't drop, and Sam isn't sent.
3. **A practice question used in a Do Now sends a student to Mind the Gap when it's wrong,** like any other Do Now question. (Practice in the lesson itself still doesn't.)
4. **Only answers to that exact question move it on in the class's re-check cycle.** Today, whatever was answered in its place counts, even if the teacher had switched the Do Now since.
5. **A Do Now stays the same once it's made.** It keeps its own copy of its questions, so publishing a lesson doesn't change one that's being used.
6. **A leader looking doesn't make a class's Do Now.** They see "Not made yet". The class's teachers, the school admin and the class's students still make it by being the first to open it, as today.
- **Do Now settings and the Reteach list are kept,** though Outstanding work, where they are today, is retired (J). The usual Do Now (Spaced, Our mistakes or Mix) and the class mistake percentage (30% unless changed) are set class by class by the class's teachers and the school admin, with no new permission. Every change is recorded. **Their screen comes in step 6.**
- **A part 4 fault, fixed:** the server noted when each Do Now answer was given by its place, not by its question. After a teacher switched a Do Now, a wrong answer to the new question could be ignored if the student had cleared that topic in between.

*The same as today:* how questions are chosen for Our mistakes and Mix; the cycle (right: back once after 2 weeks as a check; wrong: rests for 2 lessons, then back; still wrong after 3 times: Reteach); new numbers each time; open misconception tags come first, and are ticked off when that student gets the question right first time; one student opening a later lesson at home makes that lesson's Do Now for the class; the lesson page marks the Do Now. An unfinished Do Now never sends anyone, and a wrong one starts a topic where a wrong exit ticket does.

*What follows from earlier decisions:* a class is a new class each school year, so next year's 8X2 starts a new cycle (today it would carry on last year's). The class's figures are the students in it now.

*Agreed once part 6 was built* (J, 25 Dec 2026)
- "Already have other evidence" (point 1) is judged when the lesson's work is checked (the hand-in, the due date, or a save after that).
- While Mind the Gap is off for a student, wrong Do Now answers are flagged with their level, as for unit tests. When it's switched back on, only those at or below their new level are shown.
- A student who isn't in a class gets the lesson's own four questions.
- A misconception tag given after the student's answer stays open until they next get that question right.

*Lessons chat* (J, 25 Dec 2026): it will correct the 8 Year 7 lesson names in Unit 5's Do Now maps before it adds the L.O. tags ("Y7 U6 L1" is stored as `U6-L1`, which is a Year 8 lesson; it needs `Y7-U6-L1`). What the lesson pages need is in `platform/auth/README.md`.

## 25 Dec 2026: build step 5, live lessons
Firebase Realtime Database in Belgium, tested on emulators only. Today's `jw-maths-live` isn't touched. Built in four parts (J OKed part 1; each later part gets its own questions and plan first):
1. **Who gets in and who's here:** the database's rules, "Opened lesson" and "Closed lesson", and clearing live data. Merged, and checked on ks-learn-dev, 26 Dec 2026.
2. **Taught and absent:** noticing a lesson taught live, marking who's absent, and the attendance rule. Built 26 Dec 2026, on emulators.
3. **The Live class view:** check-ins, answers, help, notepads and marking, leaving the lesson, screen lock, bring class, showing answers, Do Now switches. Built in three parts (J, 26 Dec 2026), all merged by 27 Dec 2026, on emulators.
4. **Live screens and shared boards,** with pen strokes at two speeds (below). Built in four parts, 4a to 4d, 28–29 Dec 2026, on emulators, then checked on ks-learn-dev (below).

**Build step 5 is complete** (J, 29 Dec 2026). J ran `platform/auth/scripts/check_live_dev.js` on ks-learn-dev with the final rules (script `c810914`), and **every check passed:** all 16 lines `[ok]`, "All as expected".
- The real live database has the final rules on. It let real sign-ins in, and refused forged ones, none at all, and another student's answers.
- On a shared board, a student could write on their own and read the teacher's. They were refused another student's writing, writing on the teacher's, and the lists of boards waiting to be saved.
- The midnight job cleared yesterday and kept today, and the every-minute job started on time. The every-minute job's real work still needs PostgreSQL ("Open").
- Everything temporary was removed, including the API key, which J had to delete by hand on 26 December.
- **Step 6 waits for the design direction** from the lessons chat, for J to approve ("Requirements for later steps").

**Pen strokes use two speeds** (J, 27 Dec 2026). This replaces "every 1–2 s for all".
- **Near real time for what someone is actually watching:** the student the teacher has opened large, and the teacher's own board shown to the class.
- **Every 1–2 seconds for everything else,** including the grid of thumbnails on Live screens.
- **"Near real time" is 8 a second** (J, 28 Dec 2026). The working figure was 4. Both are equally smooth; at 8 the writing is about 0.25 seconds behind instead of 0.4, for about £20 a year more for each school.
- **Measured** (28 Dec 2026) with a made-up class of 30 all writing and scrolling without a pause, against about 1,000 writes a second for each database. This replaces the sums of 27 December:

  | How often | Writes a second for each class | Classes at once on one database |
  |---|---|---|
  | Everyone every 1.5 s | 20 | 50 |
  | The same, with one student opened large and the teacher's board, 4 times a second | 27 | 37 |
  | The same, 8 times a second | 32 | 30 |
  | Everyone 4 times a second | 111 | 8 |
  | Today's speeds | 391 | 2 |

  About £230 to £250 a year for each school's downloads. These are worst cases. Check-ins and answers also use some of the limit, and the load test (step 8) will measure it. Everything measured, and what was assumed, is in `platform/plans/step-5-part-4.md`.

**Decided for part 4, before it's built** (J, 28 Dec 2026)
- **An open notepad counts as watched.** While a teacher has a student's notepad open, both directions are near real time: the student's writing reaches the teacher, and the teacher's marking and feedback reach the student, as they write. (Built in 4a. Before it, a student's notepad was sent 1.8 seconds after they stopped, and marking at most 2.5 times a second.)
- **Smooth movement on Live screens.** Everything is played back as it happened, slightly behind, and nothing is predicted.
  - *Scrolling and position on the page:* **the student's real path is played back,** in the thumbnails and when they're opened large. This replaces J's first decision the same day, dead reckoning. Measured against it, dead reckoning went past the right place in about 1 scroll in 5. The thumbnail is about 1.7 seconds behind.
  - *Pen strokes:* timed replay, like today's pen buffer. A stroke carries the time of each point, and the receiving screen redraws it at the speed it was written.
- **Joining late and reconnecting.** A student who joins part-way through, or comes back after a drop, gets the teacher's board as it is now and their own page, not only the strokes sent afterwards. Both must be tested.
- **Showing a student's work to the class:** the teacher decides whether the student's name shows. Hidden by default, as today. The rest is point 10 below.
- **Saved boards:**
  - The teacher's board is not saved by default. The teacher can save it for one lesson, or turn on saving for all their lessons, and can delete any saved board.
  - A saved board is seen only by that class's students, present or absent, and its teachers. **Leaders and the school admin can't browse them.** Students see it in that lesson.
  - It's kept until the end of that school year, then deleted.
  - Strokes are stored, not images.
- **Professional line icons, no emojis,** anywhere in the new platform's interface, as icons or decoration. One set across the platform and the lesson pages: **Lucide** (J approved it from the sample, 28 Dec 2026). Its licence text is kept with the code.
- **Every new path in the live database stays separated by school and class,** proved with tests. They include a student trying to draw on another student's page or on the teacher's board, and a leader trying to open a saved board.

**J's answers to part 4's 15 questions** (28 Dec 2026). The examples and the full inventory are in `platform/plans/step-5-part-4.md`.
1. **Near real time is 8 a second.** Everything else is every 1.5 seconds.
2. **Scrolling is played back,** not predicted (above).
3. **Speeds are set only by J, in the company console.** Teachers and school admins have no speed settings, so today's Smoothness panel goes. Limits: near real time from 4 to 10 a second, everything else from 1 to 3 seconds. One school can be set slower. The measured delay moves to the school admin's connection check.
4. **A board everyone writes on is watched, with a ceiling:** up to 20 sends a second for the whole board, shared between whoever is writing at that moment. The teacher's own pen is always near real time, on top of the 20. In "I do, you do", a student called up to the board is near real time too.
5. **Boards in a student's own book.** Their own writing, and what the teacher wrote on their board, are kept with their work, as strokes. The teacher's board shows only if the teacher saved it. Other students' writing never goes into someone's book.
6. **Saved boards.**
   - One holds what the class saw: the teacher's writing, grids, tables and paper, and everyone's writing (with no names) if they worked together. Boards for one student are never saved this way.
   - Save works while the board is open, and until midnight from the Live class.
   - With two classes together, each gets its own copy.
   - Any teacher of the class can save or delete. The school admin can't, unless they teach the class.
   - "The end of the school year" is 31 August.
   - A student who moves class sees the new class's saved boards, and not the old ones.
7. **Catching up after 4 seconds, Not responding after 8** (today 2 and 5), and still 3 good updates to clear.
8. **"Live blocked" students** are listed in the board's student picker and can't be picked. On Live screens their tile says "Live blocked" and opens their last saved work. They see a saved board in the lesson like anyone else.
9. **Who else can see a live board.** A leader on a learning walk can look at any board open in that class and can't write, while shown as viewing. The school admin can run one, as with every control.
10. **"Show name"** is a button on each piece of work. It goes back to hidden for the next piece, and the next time. The label is **"Student 1"**, not "Pupil 1".
11. **Retired:** the old fallback version of Live screens, and the "Live drawing (new)" tick box.
12. **Moving pictures in the lesson stand still in thumbnails,** and run when the student is opened large.
13. **Tagging wrong answers with a misconception** (the Grid's side panel) waits for step 9. Until then the panel shows wrong answers grouped, without tags.
14. **The two modes keep today's names:** "I do, you do" and "Work together".
15. **Icons: Lucide,** with its licence text kept with the code.

It's built in four pull requests: 4a pen strokes, 4b Live screens, 4c shared boards, 4d saved boards and showing work.

**How part 4a works: pen strokes** (built 28 Dec 2026; details in `platform/auth/README.md`, "Writing as it's written")
- Writing is sent as the whole page once, then as small pieces holding only what's new, with the time of each point. The receiving screen plays it back at the speed it was written, about a quarter of a second behind.
- When a teacher opens a student's notepad, the student's page is told and starts sending near real time, both ways, until it's closed. When nobody has it open, it's sent 1.8 seconds after the student stops, as today.
- Joining late, refreshing or losing the wifi gives the page as it is now, then what follows. Nothing is lost or doubled.
- The speeds come from the server for each school. No school login can change them. The screen for J to do it is step 7.
- What's saved in PostgreSQL hasn't changed.
- **Agreed with J, 28 Dec 2026:**
  - A notepad opened by a leader on a learning walk, or by a school admin who's shown as viewing, counts as watched too. They see it as it's drawn. A leader can only view, and can't mark.
  - Marking is always sent near real time, even if the student has moved on to another question.
  - "Live on their screen" and "Finished" use Lucide icons instead of today's dot and tick. "✓ Correct" and "✗ Not yet" on the student's page stay: they're marks, not decoration.
- **The 30-screen test passed on a school Chromebook** (J, 28 Dec 2026): 60 frames a second, "Smooth", which is the most that screen can show. J didn't say which model.

**How part 4b works: Live screens, the Grid and the notepads wall** (built 28 Dec 2026; details in `platform/auth/README.md`, "Live screens, the Grid and the notepads wall")
- While a teacher has Live screens open, every student's page sends where they are and what's on it, every 1.5 seconds. Nothing is sent when nobody has it open, and what was sent is taken away.
- One write for each student each time, with their notepad in it, however much they're doing. The student who's opened large goes 8 times a second.
- Scrolling is played back along the way the student went, at their speed. It never goes past where they stopped. A line written after a scroll is seen after it.
- A student who does nothing still says "still here" every 1.5 seconds. That's how "Catching up" (4 seconds) and "Not responding" (8) are known.
- Names and sign-in codes are never sent. Only the class's teachers can read a student's screen, and a leader or school admin while they're shown as viewing.
- The notepads wall uses the same code: each student's latest notepad every 1.5 seconds, instead of every 5.
- The Grid's colours, order, counts and "Reteach?" are the same as today's code gives, compared on 400 made-up classes.
- **Agreed with J, 28 Dec 2026:**
  1. **A student on another tab isn't marked "Catching up" or "Not responding".** The browser slows down a page nobody can see, so silence means nothing there. The tile still says "On another tab". Today they turn grey after about 5 minutes.
  2. **"Live blocked" students on the notepads wall and in the Grid.** On the wall they get a tile that says "Live blocked" and opens their last saved notepads. In the Grid they have a row with nothing filled in. (Decision 8 covers Live screens only.)
  3. **Over a "Live blocked" student who's opened large:** "Ada's page can't connect live. This is their last saved work, so it may be a little behind."

**How part 4c works: shared boards** (built 28 Dec 2026; details in `platform/auth/README.md`, "Shared boards")
- The tools, papers, grids, tables, modes, titles and messages are today's (but for point 4 below), compared with today's own code. Icons are the page's part.
- Each person writes in a place of their own, so nobody can write over anyone else. The database's rules hold all of it: in "I do, you do" a student is never sent another student's writing.
- A teacher's writing goes 8 times a second. A student's goes every 1.5 seconds while a teacher has the board on their screen, 8 times a second once theirs is opened, and otherwise when they stop.
- Where everyone sees the writing ("Work together", or called to the board), students share 20 sends a second between those writing at that moment. A teacher's pen comes on top.
- Joining late, refreshing or losing the wifi gives the whole board as it is now, then what follows. Nothing is lost or doubled.
- When a board ends, or a student is taken off it, they can't write on it from that moment. What's on it stays in the live database until midnight, so 4d can save it.
- **Agreed with J, 28 Dec 2026:**
  1. **"closed it" also shows when a student presses Close.** Today it shows only when they've left the lesson or are on another board, so a teacher can't tell that Ada has closed the board and gone back to the lesson.
  2. **A colleague who teaches the class can open the board, write on it and close it.** Neither can rub out the other's writing. Today only the page that started a board can go back to it. With two classes on the board, they need to teach both, or they can only look.
  3. **One board can have students from up to 4 classes.** Today there's no limit. The database's rules have to name each class.
  4. **"The rest of the class can't see it"** replaces "only your teacher can see it" on the student's board, and "only you can see it" for the teacher when choosing "I do, you do". A leader or school admin who's shown as viewing can look too (decision 9), so today's words wouldn't be true.
- **The real database accepts the 84 KB of rules** (J, 29 Dec 2026). J put them on ks-learn-dev from `main`, and they published with no error. That was the first real test of their size.

**How part 4d works: saved boards, and showing a student's work** (built 29 Dec 2026; details in `platform/auth/README.md`, "Saved boards")
- **Saved boards** are as decided in point 6 above. They're in PostgreSQL as strokes, one copy for each class. The database's own rule lets only that class's students and teachers open one, so a mistake in our code couldn't show one to a leader, a school admin or another class.
- A board saved while it's open is brought up to date about a minute after it ends. If the teacher shuts the laptop without closing it, that happens within a minute or two too, so the class has all of it that evening. One that's deleted isn't saved again.
- **A student's own copy** (point 5) goes in their work as strokes. For a board that was only ever for one student, it has the teacher's writing too. Pictures of boards in work from today's platform stay as they are.
- **Showing a student's work** (point 10) chooses, orders and shuffles the work exactly as today's code does. "Pupils had different numbers…" becomes "Students had…", to match the label.
- **The two class answers panels** are as today: the We do answers, and the votes on a multiple-choice question. The second was missing from part 4's inventory. It's kept, with everything it does.
- **Agreed with J, 29 Dec 2026,** all five as recommended:
  1. **A small group's saved board can be opened by the whole class.** For example, a teacher works with 4 students on a board and saves it: the other 26 can open it in that lesson. It holds only what the teacher wrote (and the group's writing, without names, if they worked together), and nothing is saved unless the teacher chooses.
  2. **A student's own copy keeps the paper, grids and tables under their writing,** even if the teacher's board isn't saved. For example, Ada plots points on a grid the teacher put up: without the grid, her points mean nothing. None of the teacher's writing for the class goes with it.
  3. **A student taken off a "Work together" board isn't on the saved copy.** For example, the teacher takes Ben off for drawing something silly, then saves: Ben's writing isn't there. It matches the teacher's own screen.
  4. **"Live blocked" students in the We do answers** are listed under "Not answered yet", marked "Live blocked". For example, Cal's page can't connect, so his answer can't arrive: without the mark it looks as if he hasn't tried.
  5. **The words:** "Save this board", "Saved", "Save all my boards" (the switch) and "Delete". Under a saved board: "Only 8X2's students and teachers can open it, in this lesson, until 31 August."

**How part 1 works** (agreed with J as 4 questions, 25 Dec 2026, with J's changes to the plan)
1. **Who opens the live view.** Teachers see their own classes. The school admin sees any class.
   - **Leader learning walk** (agreed name): a school setting, off by default, that only the school admin can turn on. While it's on, leaders can look at any class's live lesson. **They can only view:** no lock, bring class, marking or showing answers.
   - While a leader is watching, the teacher's Live view shows it, for example "Ms Reed is viewing". The database enforces this: a leader is shown nothing unless the teacher can see they're there.
   - **The school admin is shown as viewing too** (J, 26 Dec 2026), whenever they open the Live view of a class they don't teach. It's enforced in the same way. They have full controls in any class, and are shown as viewing in the ones they don't teach, whatever Leader learning walk is set to (J confirmed, 26 Dec 2026).
2. **Two classes in one lesson.** Controls reach only the classes the teacher teaches or has picked. More than one can be picked, for example two classes taught together in one room.
3. **Live data is cleared every night at midnight,** UK time, including the clock changes.
4. **A network that blocks the live database.** There's no other way round, but it's visible.
   - The connection is checked when a school is set up.
   - A student page that can't connect tells our server once, and doesn't keep asking. The teacher sees which students can't connect.
5. **Passes.** The server gives each signed-in person a pass in the live database for their school, their classes and today. Nobody can write their own.
   - **The rules also check the time:** a pass past its time can't start a new read or write. So if the midnight job fails, only pages already listening are affected.
   - **A pass goes straight away when access changes,** not at midnight: a teacher taken off a class, a student who moves class or leaves, Leader learning walk turned off.
6. **"Opened lesson" and "Closed lesson" are stored in PostgreSQL,** in the `sign_ins` table, as today's Sign-ins tab has them. They feed attendance and Mind the Gap, and the nightly clearing never touches them. **They're kept for this academic year plus last,** as agreed for `sign_ins` on 21 Dec 2026 (J, 26 Dec 2026).

*Agreed once part 1 was built* (J, 26 Dec 2026)
- A leader who teaches a class keeps a teacher's normal controls in it, and isn't shown as viewing.
- If nothing is picked, a member of staff starts with the classes they teach.
- A student who isn't in a class can open the lesson, and it's recorded, but they aren't live.
- If the live database is down, lessons still open, save and hand in, without the live parts.
- **The two checks the emulators can't do** (a forged sign-in is refused; both scheduled jobs run on time) are done on ks-learn-dev by one script that J runs in Google Cloud Shell, after a review: `platform/auth/scripts/check_live_dev.js`. It works on ks-learn-dev only, asks for `yes` first, uses made-up data and removes it and both jobs at the end. The repo's deploy key keeps its narrow permissions.

*Checked on ks-learn-dev* (J ran the script, 26 Dec 2026): **every test passed.**
- The real live database let real sign-ins in. It refused another student's data, no sign-in, and all three forged sign-ins.
- The midnight job was booked for midnight UK time. It cleared yesterday and kept today.
- The every-minute job started on time. Its real work needs PostgreSQL, so that's still to check (see "Open").
- Google wouldn't delete the script's temporary API key from the command line (`APIKEYS_DELETE_INCOMPATIBLE_WITH_USAGE`), because signing in had used it. J deleted it in the console. The script now tells Google the delete is meant. If Cloud Shell's version can't do that, it gives the exact steps for the console, then `clean`. (Tested on a pretend Google only.)
- **Cleaned up** (J, 26 Dec 2026): J ran `clean` after deleting the key. The helper account and the test data are gone, and Cloud Shell's copy of the repo is deleted.

*How it was built*
- The live database holds ids, never names. Parents and company accounts get no pass.
- A change made outside a request (such as by the import) takes a pass away within a minute.

*Lessons chat:* nothing changes on today's pages. What the new platform's pages need is in `platform/auth/README.md`.

**How part 2 works: taught and absent** (J, 26 Dec 2026, as 9 questions with recommendations; J changed questions 1 and 5 in part, and the rule for homework. Six more were agreed once it was built, as recommended; they're worked in below)

*When a lesson counts as taught*
1. **It's noticed, or the teacher says so.** It then has its automatic due date (part 4, point 4), and can count for the Do Now.
   - **More than half the class has it open at once,** in school hours. No live screen is needed.
   - **3 or more have it open at once,** in school hours, while their teacher has a live screen open.
   - **The teacher taps "Mark as taught"** (agreed label), for a lesson done on paper or on shared devices. *Since 31 Dec 2026* it offers "Hand in online" (the default) or "Done on paper". See "Step 6b", "J's decisions of 31 Dec 2026".
   - More than half the class handing it in still counts, as before. The teacher is then asked about anyone who never opened it, as for any taught lesson.
2. **"At once" means open at the same moment.** Today's code adds up everyone in the last 3 hours, even if they've closed it.
3. **School hours only,** from the school's own setting (8:30 to 3:30 on weekdays unless changed), and never in a holiday. Today's code counts any time.
4. **Only that teacher's own classes.** A leader or the school admin looking doesn't count. Today's code counts every class in the lesson.

*Who was absent*

5. **Teachers don't take a register.** They only answer for students who never opened a taught lesson: Absent or Here.
   - Nobody who never opened it is sent to Mind the Gap until the teacher answers, and the prompt keeps asking.
   - Here means they count as having opened it, so at the due date they're checked like anyone who didn't finish. Absent means they aren't.
   - **They aren't asked about a lesson that only counts because they tapped "Mark as taught".** On paper or shared devices, not opening it says nothing. So nobody who never opened it is sent, but the teacher can still mark someone Here to have them checked. If the lesson is noticed or handed in by more than half the class as well, before or after the tap, they are asked. (With a date set by hand, only being noticed by that date counts, as in point 10.)
   - A student marked Absent who opened it before the due date is checked like anyone who opened it.
6. **Late or changed answers.**
   - Changed to Absent after being sent: the topics from not finishing come off at once, whatever the clearing setting. Wrong answers stay.
   - A student who opened it late and was shown their own due date keeps that date, even if they're then marked Here. If they still haven't opened it, they're checked straight away.
7. **A lesson over two days has one mark for each student,** which the teacher can change to Here.
8. **The class's teachers and the school admin mark,** with no new permission. Leaders can look. Students and parents don't see it. Kept for this academic year plus last.
9. **A student who joined the class after it was taught** doesn't count as there, and the teacher isn't asked about them.

*Homework that was never taught*

10. **If it has a due date, a student who never opened it is checked at that date,** the same as one who didn't finish, unless they're marked absent. This replaces "never opened, so never sent".
    - Teachers aren't prompted about homework, but can mark someone Absent before or after the date. The teacher decides what counts as absent for homework set over a week: Absent simply means "don't check them for this".
    - A student who joined the class after it was set isn't checked if they never open it.

*How it was built* (J agreed these, 26 Dec 2026)
- The server looks once a minute, not each time a lesson is opened as the plan said. So it's noticed at most a minute late, and a class that's already in as school starts is counted.
- A lesson counts as homework if it wasn't taught by its due date. Taught by then, it follows the taught rule instead (point 5).
- The teacher isn't asked where the answer would change nothing: no due date, one from before the switch-over, a student with no level set, or an excused one.
- "Mark as taught" works at any time of day, and its date counts from the tap. It counts for the Do Now, as a noticed lesson does. Taking a tap back never takes back a lesson that was noticed or handed in. Work already checked stays checked.
- A due date set by hand, and only "Mark as taught" by that date: it follows the taught rule, so a student who never opened it isn't checked unless marked Here.
- A student whose page can't reach the live database counts as in the lesson from opening it to closing it.
- With nothing on their Mind the Gap list, a student's extra practice doesn't come from lessons they never opened. **This never affects topics they've been sent for.** J asked for that to be checked against point 10: a student sent for homework they never opened gets questions on every one of its topics until they've cleared them. Checked on 26 Dec 2026 with the real published lessons and questions: all 8 Unit 5 lessons, at all three levels. Topics in the other units wait, hidden, until their questions are published, as for everyone (part 4, point 12).

When and where the prompt is shown is for the screens (step 6). The server has it from the moment the lesson counts as taught.

**How part 3 works: the Live class view** (J, 26 Dec 2026, as 12 questions with recommendations; J chose the label in question 2 and changed question 5)

Split in three, each tested and merged before the next:
- **3a. Seeing the class:** check-ins and statuses, answers, notepads, help requests, students who can't connect, "is viewing", picking classes. **Built and merged 26 Dec 2026, on emulators.**
- **3b. Controls:** lock, bring class, showing answers, "On my way", opening a student's notepad on their screen, Do Now switches. **Built and merged 27 Dec 2026, on emulators.**
- **3c. What's kept:** marking on notepads, exit ticket marks, leaving the lesson.

The 12 answers. Anything not listed stays as today, including the ✕ on a help alert, which also tells the student they've been seen.
1. **Very long notepads (over 95,000 characters).** Today they're cut off, so the teacher can't open them. The teacher now gets the last saved copy, marked "may be a little behind". The same goes for answers.
2. **Students who can't connect.** Their card says **"Live blocked"** (J's label: "Not connected" already means a page that has gone quiet).
   - The teacher can still open their last saved work.
   - Lock and bring class don't reach them. "Ask my teacher" tells them to put their hand up.
3. **A leader on a learning walk** sees everything the teacher sees, answers and notepads included. They get no alert sounds and can't reply. Hiding an alert affects only their own screen.
4. **Changing class while a lock is on** (3b). The first class stays locked until it's unlocked, and the screen keeps saying so. The class now being viewed isn't locked.
5. **Shown answers** (3b; J's change). They stay until the teacher hides them **or the school's end of day** (its school hours setting), whichever comes first, not until midnight.
   - **Shown after the school day has ended** (a revision session at 4pm), they stay until the teacher hides them or midnight (J, 26 Dec 2026). So a student in that class who opens the lesson that evening does see them.
   - **Shown on a day with no school hours** (a weekend or a holiday): the same rule, until the teacher hides them or midnight (J, 26 Dec 2026).
   - **They belong only to the class they were shown to,** whenever they're shown. Two tests are required:
     - 8X2 is shown Q3's answer at 9:10. 8X1 does the same lesson at 1pm and must not see it.
     - A student from 8X2 opens the lesson at 7pm and must not see it.
6. **✓ Correct and ✗ Not yet on a written exit ticket** (3c) count straight away as a teacher's mark, for completion, strengths and Mind the Gap too. Today they reach the records only when the student's own page hands in.
7. **Two people marking one notepad** (3c). Both are kept, and each can rub out only their own. For ✓ and ✗, the latest counts.
8. **The PDF of a marked page** (3c) isn't made any more. The marking is saved with the work and shows in the book.
9. **A student who has left** (3c) sees the marking, with today's message, when they next open that lesson, and in their book. A home page notification waits for step 9.
10. **Marking is kept** (3c) as long as the work it's written on, and deleted with it.
11. **Leaving the lesson** (3c) is recorded once. Today a lost reply can record it twice. The rest stays as today: off by default, school hours only, the same labels. Only the school admin can turn it on.
12. **If the records database is down at midnight** (3c), only the marking that couldn't be saved is kept in the live database, until it's saved. It's the one exception to clearing everything at midnight.

**Six more answers, for 3b** (J, 26 Dec 2026)
1. **Which class a control goes to, when none is picked** (settled by J, 27 Dec 2026). This is for a teacher with several classes, and covers lock, bring class and showing answers. It replaces "nothing picked means all the classes they teach" for these. Viewing still starts with all of them.
   - **It goes to a class without asking only when that class has 3 or more students in the lesson,** as in the "3 or more" rule for a taught lesson, and no other class does.
   - **If no class has 3, or more than one does, the page asks which class.** It offers all of the teacher's classes, because the one they mean may not have logged in yet.
   - **If nobody at all has the lesson open,** nothing is sent, and the teacher is told to pick a class first.
   - A teacher with only one class is never asked.
   - **Required test:** one 8X1 student has the lesson open at home, and the teacher presses Lock before 8X2 log in. It must ask, and not lock the 8X1 student. The same for showing an answer.
2. **Two teachers with one class.** Either can unlock it for good, and both screens show the lock and how long it has been on. Today, the page that locked it locks it again within a minute.
3. **"Lock the answers"** (voting closed) ends when a shown answer would, and is only for that class.
4. **Shown answers for a "Live blocked" student** arrive with their next save. Hiding one reaches them the same way.
5. **A lock that ended by itself because the teacher's laptop was closed** stays ended when it's opened again. Today it comes back, even hours later.
6. **A control pressed while the teacher's own page is offline** fails straight away and is never sent late. The teacher sees a clear message that it didn't go through. Today it's sent whenever the connection comes back.

Also in the plan J OKed: a control for a class goes to that class, and anything about one student goes only to that student. Marking is seen live, saved for good within seconds, and checked every minute for any that was missed.

*How 3a was built*
- **Statuses, their words and their timings are exactly today's,** except for "Live blocked" and the 3 minutes below. They're tested side by side with the real lesson page and `Code.gs`.
- **A page on another tab** is "Not connected" after 3 minutes without a check-in, as in today's Live screens (J, 26 Dec 2026). Today's Live class waits 40 seconds, so a lesson left in the background flips between "On another tab" and "Not connected" every minute. Any other page still has 40 seconds.
- **"Live blocked" has its own count,** beside Working, Idle, Elsewhere and Gone (J, 26 Dec 2026). The page code gives the number; the screen shows it in step 6.
- A blocked student's card changes to "Left the lesson" when they close the page.
- The teacher's page never downloads a whole class's answers or notepads. It reads one student's at a time, when they're opened. The rules enforce this.
- While a saved copy is open on the teacher's screen, it's asked for again every 15 seconds.
- A student who joins the class during the lesson appears on the teacher's list by themselves, usually at once and always within a minute.

*How 3b was built* (what each control does, how long it lasts and what the student sees are today's, unless listed here or in the answers above)
- **The database's rules open each control by name,** only to someone who teaches that class, or to the school admin while they're shown as viewing. A leader, a student, a teacher of another class and another school are refused every one. A student can't see what's set for another student.
- **When a shown answer ends is a database rule too:** the end of the school day, or midnight if that has passed or there's no school. A page can't choose another time.
- **A student's page starts with no answers shown,** whatever is in their saved work, and shows only what the live lesson says. Today's page keeps shown answers in the saved work, so without this the 7pm student would have seen Q3.
- **The school admin stays shown as viewing** in a class they've left locked, until it's unlocked. This follows from two agreed rules: the first class stays locked, and they have controls only while they're shown.
- **The buttons on the lesson itself** (lock, bring class, show answers) work without a live screen open, as today. They don't count as a live screen when a lesson is noticed as taught.
- **The server tells a class that its Do Now was switched,** so it works whichever screen the teacher switches it from.
- **"Never sent late" is a database rule.** If the wifi goes just as a teacher presses, the browser keeps the press and sends it once it's back. The database refuses any control, unlocking and hiding included, that arrives more than 6 seconds after it was pressed. If the page doesn't yet know it's offline, the teacher is told within 8 seconds. Their screen then goes back to showing what's true.
- **The message** names what they pressed, for example "Bring class didn't go through. Check the internet connection and try again." J agreed the wording (27 Dec 2026).
- **Unlocking or hiding with no class picked** goes to the class where it's on, without asking, however many are in. If it's on in more than one, the rule above decides between them.
- **"In the lesson"** is counted as for a taught lesson: a page that's connected now, or a student who's "Live blocked". If 3 or more of another class dropped out in the last 40 seconds, the page asks, because it may only be the wifi.
- Locking a single student is built. Its button is on Live screens, which is part 4.

**Part 3c: marking on notepads, exit ticket marks and leaving the lesson** (J, 27 Dec 2026: plan and all seven answers)
- **Marking on notepads.** Each member of staff's marking is kept separately. Nobody overwrites anyone else's, and each person can rub out only their own. The student sees it within about a second. It's saved for good within seconds, and checked every minute.
- **✓ and ✗ on exit tickets** count straight away as a teacher's mark, for that question only: for completion, strengths and Mind the Gap. The rest of the lesson waits for the hand-in or the due date.
- **Students who have left** get the marking when they next open the lesson, and it shows in their book.
- **Leaving the lesson:** the school admin's switch, off by default. School hours only, the same labels as today, each event recorded once, and a list for staff.
- The buttons and screens come in step 6.
1. **✗ pressed by mistake, then ✓:** the topic comes off the student's Mind the Gap list, unless there's another reason for it to be there.
2. **✓ or ✗ before the student hands in:** the page asks "Student A hasn't handed this in. Mark it anyway?" If yes, it counts.
3. **Marking while the teacher's page is offline** is sent when it reconnects, as today (unlike the controls). The page warns them if they close it first. For ✓ and ✗, the last one pressed counts, not the last to arrive.
4. **Marking for a "Live blocked" student** arrives with their next save, like shown answers.
5. **A lot of marking on one page:** all of it is kept, up to today's size limit (98,000 characters) for each person. After that: "This page can't hold any more marking. Rub something out to add more."
6. **Leaving the lesson uses the server's time,** so a computer with the wrong clock makes no difference.
7. **While it's on, the lesson shows:** "Your school records when you leave this lesson."

**How 3c was built** (27 Dec 2026; the rules are J's, above)
- **As today:** what counts as leaving, its labels, and the list (a teacher sees their own classes, the school admin and leaders every class); the messages on the student's and teacher's pages; ✓ or ✗ finishes the marking on that page; a mark rubbed out no longer counts. A trip that's still going when school ends isn't kept.
- **Leaders** see marking while they're viewing, and can't add any. The school admin can mark in a class they don't teach, once they're shown as viewing it.
- **In a student's book,** staff see who marked a page. Students and parents see it as their teacher's, as today.
- **A mark that's changed or rubbed out** changes only what it did itself. A topic that was on Mind the Gap for another reason keeps that reason and the student's progress on it.
- **Marking written while a student was in a class stays** if they move class later.
- **The import brings over a school's setting for recording leaving.** A school that has it on today still has it on.

*Agreed once 3c was built* (J, 27 Dec 2026)
1. **Rubbing out or changing a mark always undoes its effect, ✓ and ✗ alike.** It's as if the mark had never been pressed. Anything else that has happened since still counts.
   - *A ✗ by mistake:* Student A was Secure on L.O.1, and is Secure again.
   - *A ✓ by mistake:* Student A was Improving, and needed a teacher's mark or a unit test to be Secure. The ✓ made the topic Secure. Rubbed out, it's Improving again.
   - *As built:* the page can't tell a mistake from a change of mind, so this applies every time. Staff can still see each mark in the topic's evidence.
   - *Mind the Gap, as built:* a topic the mark took off the list goes back on with the student's progress, and one it put on or sent back a level goes back to where it was. If the student has answered questions on it since, they keep whichever is further on. If they cleared it, it stays cleared at that level.
   - *Completion, as built:* a lesson that was only complete because of the mark goes back to Incomplete. This is the one exception to "Complete stays complete" (step 4 part 3, point 17). One that would be complete without the mark stays complete.
   - Marks brought over by the import have no record of what came before them, so changing one doesn't put the strengths record or Mind the Gap back.
2. **A ✓ or ✗ rubbed out when two teachers have marked:** the co-teacher's earlier one counts again. If nobody else has marked it, it's waiting to be marked.
3. **The notice about leaving shows only in school hours,** because nothing is recorded outside them.

**Required before switch-over** (J, 23 Dec 2026)
- [x] **The import brings in today's default teacher permissions even if the permissions page was never saved.** Done 23 Dec 2026. Today, school 1's teachers then have "Manage students and sign-in codes" (`students`) and Mind the Gap minimums (`set:gap`); the import now gives them exactly those, and says so in its report. If the page has been saved, exactly what was saved is imported. Other schools have no defaults, as today. It needs `properties.json`, as every permission does.
- [x] **The import keeps the 60% pass mark at J's school.** Done 23 Dec 2026. The school gets 60%. A class with its own number on today's platform ("Mostly wrong below") keeps it. The admin and teachers can still change it. Until somebody does, it follows today's platform; after that, a later import never overwrites it.

## Feature decisions that shape the platform (15–16 Dec 2026)
Summary only; `src/u1lib/STATE.md` has J's full wording.
- **Every student has two independent settings** (J, 21 Dec 2026; this replaces the 15–16 Dec "one level per student drives both"; `src/u1lib/STATE.md` was corrected on 21 Dec to match):
  - `level` (0–3): the standard a student must reach for a lesson to count as done; falling short sends them to Mind the Gap. 0 = Not set (nothing expected), 1 = Emerging (Green), 2 = Expected (Green and Yellow; Red only where a school or teacher switches it on), 3 = Exceeding (Yellow and Red). (Corrected 21 Dec 2026; the full rules are under "How part 3 works".) Imported from the Students tab "Level" as stored (blank = the class's level).
  - `gap_level` (0–3): the standard a student must reach to clear Mind the Gap once they've been sent there. 0 = Mind the Gap off for that student, 1 = Emerging, 2 = Expected, 3 = Exceeding. Imported from Gap targets as Target + 1; no row = 2 (Expected). Today's data has no 0: Mind the Gap can't be switched off yet; that's new-platform only.
  - They are independent: a student can be Exceeding in lessons but Emerging in Mind the Gap, or the other way round.
  - **Both are separate for each subject** (J, 27 Dec 2026).
- Wrong practice answers don't feed Mind the Gap; practice has its own chain (To mark → Relearn / Redo). The exception is a practice question brought back in a Do Now (J, 25 Dec 2026: part 6, point 3).
- Relearn is the reteach step for practice questions; Redo is only for questions the teacher picks; a manual Redo wrong again goes to Relearn and stays there.
- Unfinished work does not go in To redo. Teacher: a class grid of lesson statuses; student: a grid of complete / incomplete / not started.
- Completion requirements per level: "How part 3 works" above (21 Dec 2026), which replaces the summary in STATE.md. The effort weights table and the 20% effort threshold are as recorded in STATE.md (15–16 Dec).

## Requirements for later steps (J, 28 Dec 2026)
Nothing here is built yet. Each step's inventory and plan must cover its list.

**Step 6: the staff and student screens**
- **Three ways schools use SucceedEd,** and the screens must work for all three:
  1. full 1:1 devices in class;
  2. shared devices, with teacher-led lessons shown on the board;
  3. homework only.
- **Student pages must work well on phones.** At home that's often a student's only device.
- **Accessibility and SEND, designed in from the start:** text size, colour contrast, screen readers and dyslexia-friendly options.
- **Professional line icons, no emojis,** on every screen: Lucide.
- **The lessons chat replaces the emojis in the lesson pages** with the approved set, for the new platform. It's on its list in `platform/auth/README.md`.
- **The design direction comes first.** Before step 6 builds any screens, the lessons chat drafts the look and the main teacher and student screens, for J to approve.
- **Built on a design system:** one central set of styles (colours, typography, spacing, Lucide icons) and reusable components (buttons, cards, menus, tiles). The whole platform can then be restyled later by changing the design system, not by editing every screen.
  - **The lesson pages must use the same design system.** It's on the lessons chat's list in `platform/auth/README.md`.
  - **A professional designer may refine the look later.** The design system must make that straightforward.
  - *Built 30 Dec 2026 (step 6a):* see "Design system".
- **Step 6b: maths on the sites uses the lessons' formatter and KaTeX** (J, 30 Dec 2026). How the formatter is shared between `src/` and `platform/` is settled in 6b. Platform sessions read `src/` files but don't edit them.
  - *Found 30 Dec 2026 (facts for 6b):* the formatter has two parts. `MF.pieces` finds the maths, and `toTex` (in `src/lesson.html`) turns it into what KaTeX draws.
  - *There are three versions of `MF.pieces`,* and `src/build.py` picks one by unit: `src/u11lib/mathfmt_u11.js` for units 1–4 and 11–14, `src/u7lib/mathfmt_u7.js` for units 7–10, and `src/shared/mathfmt.js` for the rest. They don't always agree: in "3n + 2", only the first draws the n as maths. So the sites need to use the version that question's lesson uses, or the lessons move to one version. *Settled (a fact, 31 Dec 2026):* the lessons moved to one version, `src/u11lib/mathfmt_u11.js`, and `toTex` is now `src/shared/totex.js`. The sites read both.
- **The "groups" permission** is split into seeing and changing (labels to agree with J in step 6). Seeing defaults to the class's teachers and the school admin; changing stays with the school admin and staff they grant it to. PP, SEND and EAL get a school switch, off until the school admin turns it on, and the import skips them while it's off. Turning the switch off deletes the PP, SEND and EAL groups held, after a warning, asked twice and logged for the company. `student_groups` holds SEND's status: SEN support, EHCP or not set. Until step 6, the server keeps today's rule. (J, 30 Dec 2026)

**Step 7: the company console**
- **A school can export everything held about one student,** on request, as well as delete it. Families can ask for either under data protection law.

- **Health** (problem reports, versions, update check) goes here (J, 30 Dec 2026).

**Step 7: the front door** (J, 30 Dec 2026)
- The "Parent" button, and keeping several parent sign-ins on one device with "Choose your child".

**Steps 6 and 7: protecting the code**
- **The student and staff sites are minified when they're built,** so the page code sent to browsers isn't readable.
- **The site shows a copyright notice and terms of use.** Their wording isn't agreed yet.
- **The lesson pages need the same for the new platform.** Today's aren't minified. It's on the lessons chat's list in `platform/auth/README.md`.
- *What minifying does (a fact, not a decision):* it makes copying harder, but anyone can still tidy the code up and work through it. So answers, keys and rules that matter stay on the server, as now. The readable originals are also in this public repo until it goes private.

**Step 9: the To mark, Relearn and Redo rebuild** (J, 30 Dec 2026)
- Marking happens in To mark. Home only shows how many of each, with "Start marking".
- "Redos" on Home counts redos waiting for the teacher.
- Whether practice answers need their own line is decided here (see Open).
- Look again at the overdue line on the class card. One student who never finishes can keep a lesson in it; J leaves that as built until this step (31 Dec 2026).
- **Optional photos of work** (J, 31 Dec 2026; recorded now, built here):
  - Every lesson, online or on paper, shows "Add photos of your work (optional)".
  - A student can add up to 5 photos, or a PDF.
  - They go into Cloud Storage, in the school's own folder. The teacher sees them with the lesson.
  - An upload never creates a deadline or a "missing".
  - Pupil work never goes into any AI tool. This is also J's school's policy.
  - A school admin setting decides how long the photos are kept. The default is the end of the school year.

**The switch-over (step 10)**
- **Once lessons are served from Firebase Hosting on J's domain, both public copies of today's site go off when the 2-week read-only fallback ends** (J, 28 Dec 2026):
  - GitHub Pages (`jwilkinsonwork.github.io/jw-maths/`);
  - the old Firebase copy of the lesson pages (`jw-maths-live.web.app/pages/`).

## Pathway map: who goes where (J, 29–30 Dec 2026)
Source: J's pathway map whiteboard (claude.ai artifact; J has the link).

**Student site**
- One "Do next" list on Home. A live or today's lesson goes at the top. Then work due, soonest and overdue first. A lesson the teacher has asked them to finish ("Ask them to finish this") sits with work due, with a line saying their teacher asked them to finish it, and keeps the set work's deadline, as today. The ask covers only what's unfinished. Wrong answers follow Relearn and Redo, so a student is never asked twice for the same thing. It doesn't go in To redo (unfinished work doesn't: 15–16 Dec 2026). The lesson page shows exactly what's left, as today. Then To redo / Relearn. Then Mind the Gap. Unread notes from the teacher show as a banner above the list.
- When the student's class is live, Home shows a Join button.
- One page per lesson: the lesson, the student's work on it and its feedback, together. "My book" stays on the menu.
- "Mind the Gap" is always on the student menu, including the phone's bottom bar (J, 30 Dec 2026).
- Student menu: Home, Lessons, My book, My progress, Mind the Gap, Unit tests, My key words, Certificates, Help and updates. Settings sit in the profile.
- Learning streak on Home. A day counts when the student answers at least one question. School days only: weekends and holidays don't break it, and work done then still counts.
- Certificates. A student earns one when every lesson in a unit is complete at their own level. Students, parents and teachers can see them. They are printable.
- Games in every lesson, long term. Leaderboards are for the games only:
  - one for the class and one for the year group;
  - first name and initial;
  - students can opt out;
  - they reset at the start of each academic year, and a high score stays on all year unless it's beaten.

**Staff site**
- Class cards on the teacher Home, with Teach and Set work. A class's "next lesson" is the one after the last lesson marked as taught.
- "Set work" lives where the lesson is: on the class card, at the end of a live lesson, and on any lesson. Each class page has a "Set work" tab that lists what's set, where the deadline can be changed or the work unset. This replaces Set work inside Outstanding work, which is retired.
- One page per class. Its tabs are Books, Students, Class analysis, Unit tests, Mind the Gap, Sign-ins, Leaving lessons, Set work and Settings.
- Data can be compared across classes and within a class:
  - each student against the class;
  - group against group, using the groups teachers make;
  - level against level;
  - PP, SEND and EAL (see "Student groups").
- One page per student, reached by search from anywhere. It holds the student's book, progress, levels, codes, notes and analysis.
- Class settings live in the class page's "Settings" tab, with a "Use for my other classes" button. Per class: Do Now mode, homework due day and Relearn's final harder question. Where the school admin grants it: the overridable settings.
- Student levels (level and Mind the Gap level, per subject) are set on the class's Students tab and on the student page.
- A teacher's own preferences (dark mode, text size) go in their profile menu.
- "Ask them to finish this" (with "Ask all") and "Excuse" are kept. They move to the lesson status grid (step 9) and the student page.
- Cover uses both routes:
  - a teacher at the school is given the class for a lesson or a day, and the access ends by itself;
  - agency supply get a one-day code for that class's live view only. No records and no settings.

  The school admin, or staff with a cover permission, assigns cover.
- Three ways of using SucceedEd, set per class. "Homework only" hides Live. "Shared devices" adds quick sign-in and signs the student out when the lesson ends.
- Reporting: department view, Excel export, trends over time, and incomplete work for the whole year. Compare classes goes here, with a link on Home (J, 30 Dec 2026).
- Exit ticket groups and Whole-class feedback: in Class analysis, and at the end of a live lesson (J, 30 Dec 2026).
- Tools: student demo view, search everywhere, help and updates.
- Planner / schemes of learning: after launch. Mark as taught and lesson order are recorded from now, so it can be added without a rebuild.
- Leader Home shows their department, with a switch to every class their permissions allow. Lessons live now (the learning walk) sit above it.
- School admin:
  - a set-up checklist for a new school (classes, staff, codes, settings);
  - the Lessons screen (show, hide, order), which they can grant to others, for example a head of department, as a permission (J, 30 Dec 2026);
  - holidays move to the school admin's Settings (today they sit inside Outstanding work);
  - a setting for how long photos of work are kept, with the end of the school year as the default (J, 31 Dec 2026). **Not built yet:** it comes with the photos, in step 9;
  - the school admin exports or deletes one student's data on request, the company sees the log, and deletion asks twice and can't be undone.

**Parents** (J, 30 Dec 2026)
- Their own "Parent" button on the front door: Student, Staff, Parent.
- Sign-in stays as step 3: parent codes, each opening one child, and the code alone finds the school and the child. No parent accounts and no parent emails.
- A parent with more than one child types each child's code once. The device keeps each sign-in (30 days, as step 3), and "Choose your child" switches between the children signed in on it. It's skipped when there is only one.
- Changing a parent code signs out that child's parent sign-in everywhere, as step 3.
- Parents see certificates and the streak.

**Student groups: PP, SEND, EAL, HA and Rest breaks** (J, 30 Dec 2026)
- One table for all five: step 1's `student_groups`. No second set of tables. It stays separate from the student record, so a group can be switched off for a school or removed.
- SEND is held as a status only (SEN support or EHCP), never the need or diagnosis. Today's data only says SEND, so current students come across as SEND with the status not set. The school admin fills in SEN support or EHCP by hand or through the CSV import's SEND column.
- Who sees the groups: by default, teachers for their own classes and the school admin. Leaders only if granted (for example a SENCo). The school admin can change this by role or by person. This changes the default of step 1's "groups" permission. Teachers see their classes' groups but don't change them. Changing groups stays with the school admin and staff they grant it to, since the groups come from the school's own records.
- PP, SEND and EAL stay off for each school until its school admin turns them on, once that school's DPIA covers them. HA and Rest breaks don't need that switch. While a school's switch is off, the import skips PP, SEND and EAL, so nothing is held that its DPIA doesn't cover. They come in once the school admin turns it on. If a school admin turns the switch off later, the PP, SEND and EAL groups it holds are deleted. The school admin is warned first, asked twice, and it can't be undone. The company sees the log, as with data requests. The school's own system still holds them, so the CSV import can bring them back if the switch goes on again. (J, 30 Dec 2026)
- Rest breaks keeps working in unit tests either way, and staff are still never told that a test is paused rather than running.
- The groups can be compared within a class and across classes.
- They never appear on anything shown to a class: Live screens, the board or "Show name". Students and parents never see them.
- They can be removed later if J decides not to use them.

**School systems (SIMS, Arbor, Bromcom)**
- At launch: a CSV import of classes, students and staff, with PP, SEND and EAL columns, plus editing by hand. Each record keeps a space for the school system's own ID.
- Before selling to trusts: one data provider (Wonde or Groupcall) for class lists, students, staff and those statuses.
- Attendance: dropped. Timetables: later, if teachers want real lesson times on the class cards.

**Other**
- An AI assistant is an idea only, not agreed to build.

## Design direction (J, 29–30 Dec 2026)
Source: J's design canvas "SucceedEd design direction", page "Chosen direction" (claude.ai artifact; J has the link). The design system is built from this section.

- Calm and professional. The same brand on both sites with a different tone: the student site is bolder, the staff site quieter. Light mode, with a dark mode option.
- Palette "E. Indigo and mint":
  - light: ground #F5F6FC, card #FFFFFF, subtle #E9EBF7, border #DADDF0, text #111633, muted text #4B5174, menu/band/buttons #2F3A8F, accent #3DD9A4 (text on accent #0D1B2A), done #197354 (tint #DCF3EA), due and overdue #8F5A00 (tint #FBEFD9), info #2F5FB3 (tint #E4ECFA), extra #6246A8 (tint #EDE8FA);
  - dark: ground #0E1022, card #161A33, subtle #22274A, border #2D3360, text #E8EAF7, muted text #A7ACCB, menu #0B0D1C, buttons #9AA6FF (text on them #0E1022), accent #4BE3B0 (text on accent #0D1B2A), done #66BC97 (tint #163629), due #F0B85A (tint #3A2C12), info #8AB4F8 (tint #1A2B4D), extra #C4BBF6 (tint #262245).
  - *Changed 30 Dec 2026:* light "done" was #1C7C5B, 4.42:1 on its tint. #1A7656 is 4.79:1 on the tint, and 5.57:1 for white text on it.
  - *Changed 30 Dec 2026:* dark "done" was #6FD3A8, 1.12:1 against "live now", so the two looked the same. #5AAA87 is 6.13:1 on the dark card and 4.73:1 on its tint.
  - *Changed again 30 Dec 2026,* so that "done" passes under every reading overlay. With an overlay on, #1A7656 fell to 4.43:1 on its tint and #5AAA87 to 3.81:1. The tints stay.
    - Light "done" is #197354 (was #1A7656): 4.98:1 on its tint, and 5.8:1 for white text on it.
    - Dark "done" is #66BC97 (was #5AAA87, which replaced #6FD3A8 earlier the same day): 5.78:1 on its tint, 7.49:1 for dark card text on it, and 1.4:1 against "live now" (status chips always show their words).
- Lesson blocks and status chips, as drawn on the canvas (J, 30 Dec 2026):
  - done: the done colour with white text (dark mode: card-colour text);
  - missed: the due and overdue amber with white text (dark mode: card-colour text);
  - live now: the mint accent with #0D1B2A text;
  - coming up: the subtle colour with normal text.

  Every pair in the palette is 4.5:1 or better in light and dark mode.
- Red is never a main colour. Overdue uses deep amber. (30 Dec 2026: there is one small red, for "✗ Not yet" marks, error messages and delete confirmations only. See "Design system".) The status colours (done, missed, live, due) never change from screen to screen.
- Font: Lexend, everywhere. Atkinson Hyperlegible stays a student easy-read setting.
- Icons: Lucide (already agreed, 28 Dec 2026).
- The product name is shown as a placeholder until the trademark check.

**Student Home ("band with bento")**
- The top menu sits in a coloured band. The band holds the greeting, "Do next: your class is live", the lesson title, and a large "Join the lesson" button, with a drawn picture for the unit.
- A row of cards overlaps the band's lower edge: the streak, Mind the Gap (topics at target, Practise), and the unit's lessons as numbered blocks coloured done, missed, live now or coming up.
- Below: "Also to do", feedback from the teacher, and the latest certificate.
- Phone: the same band with a full-width Join button, then two tiles (streak, Mind the Gap), the unit blocks, the first "Also to do" items, and a bottom bar: Home, Lessons, Mind the Gap, My book, More.
- A colour for each unit: only the band and its picture take the unit's colour. The menu, the mint accent and the status colours stay the same in every unit. Each unit colour must keep white text at 4.5:1 or better, in light and dark mode.

**Staff site**
- A side menu: Home, Teach a lesson, To mark (with its count), Notes to students, Classes (opens out to list the teacher's classes), Reporting, Student demo view, Help and updates. The profile and settings sit at the bottom.
- Teacher Home ("soft band, split"):
  - a pale tinted band with the date, the greeting, and search for students, classes and lessons;
  - the class cards in a two-by-two grid, each with: next lesson; the last work set (how many have finished, and when it's due); "Students to support" (linked to Class analysis); Teach; Set work;
  - a right-hand column with To mark (exit tickets, stuck on practice and redos, plus "Start marking") and "Replies from students".
- Live class:
  - a quiet light header with the class, lesson, connection count, slide controls, lesson clock and "Mark as taught";
  - four views of the one screen:
    1. "Live screens" grid (the default), with the class answers summary panel beside it.
    2. One student opened large, with "Previous student", "Next student", "Write a note on their notepad", "Open their notepad" and "Work on the board".
    3. "Board" tab: "I do, you do" or "Work together", a sign showing it's on the class's screens, pens, "Save this board", and the work queued to show next shown as "Student 3", name hidden, with "Show name".
    4. A fourth tab, "Class answers": a bar for each answer with the correct one marked, right first time, the Certain / Fairly sure / Guessing split, "Show the answer", "Two wrong answers at random", "Pick a name", and who answered what.
- Not designed yet: the class page, the student page, the lesson page, and the leader, school admin, parent and company console screens.
- **The mock-ups set the direction; they are not inventories.** Step 6 still starts by listing every feature of today's screens. Nothing in today's Live class or staff area is dropped because a mock-up doesn't show it. Examples not drawn yet: call to board, the 1-to-1 board, putting a board on several students' screens, tallying the class's answers, the lesson clock against planned timings, translate, and Smoothness (company only).

## Design system (J, 30 Dec 2026)
Built in step 6a: `platform/design/`. How to use and change it: `platform/design/README.md`.

- **Where it lives:** `platform/design/`, as plain CSS with no framework: colours, type, spacing, Lucide icons with their licence, and base styles for the parts every screen uses. The student, staff and company sites load it. The lesson build copies it into each lesson page, since lessons are single self-contained files.
- **Who builds it:** platform sessions build and change it, starting with step 6a. The lessons chat then moves the lesson pages onto it, and never edits `platform/design/`; it asks for changes through J.
- **The question-level colours are part of it, as their own set:** Green, Yellow and Red for activity questions, and Bronze, Silver and Gold for practice. They're kept separate from the status colours (done, missed, live, due) and checked so a level can't be mistaken for a status. Diagram and pen colours stay with the lessons.
- **Fonts are our own files,** never Google Fonts, so no pupil's browser contacts Google for them.

**Colours**
- **One small red,** used only for "✗ Not yet" marks, error messages and delete confirmations. Light #B4233C (6.47:1 on white), dark #FF8C99 (7.7:1 on the dark card). The sign and the words stay with it. Never for fills or large areas; red is still never a main colour. Of the buttons, only the one that actually deletes is red; the one that opens "Are you sure?" and "Not yet: send it back" are plain.
- **The streak** uses the "extra" purple, **"Lesson missed"** the missed amber, and **"Asked for help"** the info blue.
- **"Done"** is #197354 in light mode and #66BC97 in dark mode, so it passes under every reading overlay (see "Design direction").
- **Locked screens** use the button colour. **"On another tab"** uses an amber tint.
- **Time's up, and behind on the lesson clock,** use amber. Ahead and on time stay plain.
- **The search box** gets the darker thin edge.

**The question-level colours: pale tints with dark names** (option B on J's design canvas)
- A level always shows its name.
- These colours are only for levels: never statuses, never the red above.

| Level | Light: tint | Light: name | Dark: tint | Dark: name |
|---|---|---|---|---|
| Green | #DCF0C2 | #3C6410 | #2C3F12 | #B9E07A |
| Yellow | #FFF0A0 | #6A5500 | #4A4300 | #FFEB7A |
| Red | #FFDADF | #A1233A | #4D1A24 | #FF9AA6 |
| Bronze | #F2D3C2 | #7B3D1F | #4A2818 | #EDA47F |
| Silver | #E1E4EA | #46505E | #353B47 | #CDD3DC |
| Gold | #F7E2A0 | #6C5000 | #4F3D00 | #F2C94C |

- Light: the name is 5.72:1 or better on its tint, and 6.95:1 or better on white.
- Dark: the name is 6.35:1 or better on its tint, and 8.31:1 or better on the dark card.
- *Found when it was built (facts, not decisions):* Yellow and Gold look alike, Silver's tint is close to "coming up", and the Red level's name is close to the small red. The name, and the "✗" and words on a mark, tell them apart, so these pairs are fine (J, 30 Dec 2026). The contrast check still fails on any new close pair.

**Dark mode**
- Dark mode keeps today's band #0B0D1C as the default.
- **An alternative dark mode uses band #2A3275** (1.62:1 against the page; white text 11.59:1; the mint button 7.13:1). It is the user's own setting, beside dark mode. Its name is open.

**Maths and fonts** (corrected 30 Dec 2026)
- **Maths is drawn by KaTeX,** in KaTeX's own fonts, exactly as the lessons draw it. A question then looks the same in a lesson, in To mark and in Class answers.
- **KaTeX 0.16.9,** the version the lessons use, is kept in `platform/design/katex/` with its MIT licence. It never loads from anyone else's server.
- **STIX Two Text is kept as the fallback only,** for when KaTeX can't draw something. STIX Two Math isn't added.
- **Nunito and Patrick Hand are retired from the platform.** Kalam stays for handwriting in lesson content. The lessons chat checks the diagram labels fit when the lessons move from Nunito to Lexend.
- *Corrected:* this section first said STIX Two Text was the maths font for every lesson. Lesson maths is drawn by KaTeX; STIX Two Text only shows when KaTeX can't draw something, and on a few graph labels.

**The student menu** shows its words without icons below 1,400 pixels wide, so its nine items fit.

**Retired:** the gold line under headings and the gold underline on tabs; dark mode by turning colours inside out, except inside lesson content; and the older colours underneath the current lesson theme (a diagram that uses one keeps it).

**For the lessons chat:** handwriting fonts stay as lesson content, and colours turn inside out in dark mode only inside lesson content.

**How the student and staff sites are built (step 6b): Preact with Vite.** Package versions are pinned, and there's a monthly check for updates and security fixes. *Built 30 Dec 2026:* see "Step 6b".

Every answer, item by item: `platform/design/INVENTORY.md`.

## Step 6b: the sites, the staff menu and Teacher Home (built 30 Dec 2026)
Built in `platform/sites/`. How to run, test and update it: `platform/sites/README.md`. Every feature of today's staff area and where it goes: `platform/sites/INVENTORY.md`.

**What was built** (facts, not new decisions)
- **One codebase, three sites:** staff, student and company, in Preact with Vite. Only staff has screens. Every package is pinned to one exact version, and the monthly check is in the README.
- **Nothing loads from outside our own site.** Each page tells the browser to refuse it, and a test fails if a page asks. The one exception is the real sign-in, which has to talk to Google.
- **Maths** sits behind one function that uses the lessons' own code, read when the site is built. `src/shared/totex.js` has been on `main` since 30 Dec 2026, so maths is drawn as in the lessons.
- **The staff side menu** in J's order, with Classes opened out as drawn, and the profile menu at the bottom (dark mode, text size, sign out). The other dark mode is built but not offered.
- **Teacher Home,** as designed. Its figures come from two new read-only server requests, `/api/home/teacher` and `/api/home/find` (`platform/auth/src/home.js`). A third, `/api/notes/reply-opened`, records that a reply was opened. Step 4 had no request for a class's last taught lesson, last set work or names to search.
- **"Not built yet" pages** for everything whose screen isn't designed. They're for the testing site only.
- **The testing site shows the staff site at `/staff/`, with three made-up teachers and no real sign-in.** ks-learn-dev only serves pages: it has no server code or database, which step 3's sign-in needs. The pages show what the real server answered for those teachers, recorded. The real sign-in is built, and tested on the emulators.
- **A lesson published without an ID now fails the database tests** (`npm run lesson-ids` in `platform/db`). Year 8 Unit 3 and its lessons already had their IDs (27 Dec 2026).

**J's answers** (J, 30 Dec 2026). The question numbers are the inventory's.
- **Marking (Q2, Q3):** Home shows counts with "Start marking". Marking on Home itself isn't rebuilt: it happens in To mark (step 9). "Redos" means redos waiting for the teacher.
- **The class card (Q4, Q5):** older overdue work is one extra line. "Handed in" and "Right first time" aren't on the card; they stay in Class analysis.
- **Compare classes (Q6)** goes in Reporting, with a link on Home.
- **Exit ticket groups and Whole-class feedback (Q7)** go in Class analysis and at the end of a live lesson.
- **The Lessons screen (Q8)** (show, hide, order) belongs to the school admin, who can grant it to others, for example a head of department, as a permission.
- **Health (Q9)** goes to the company console.
- **No Refresh button (Q10).** Home refreshes itself.
- **"Students to support" (Q11): "work missing" changes.** A lesson counts as missing only once the platform records it as taught (step 5's record) **and** its deadline has passed. If it has no deadline, once the next lesson has been taught. Excused students are left out for that lesson. The other two parts stay as today: right first time under 50% with at least 5 answers, and Exit ticket A right first time under 50% with at least 2 answered. The book questions part is retired.
- **A reply is new until the teacher opens it (Q12),** and opening one is recorded.
- **On a phone (Q13)** the staff menu is a top bar with a "Menu" button.
- **"Next lesson" (Q14):** after a unit's last lesson, the next unit's first published lesson.
- **Loading (R1):** a small spinning circle wherever something is still loading, with "Loading" for screen readers, and a still icon when the user has asked for reduced motion. It's a part of the design system. The progress bar that learns the computer's speed, and the "Ready to succeed?" and "Nearly there…" screens, are retired.
- **Also retired (R2–R6):** lessons "pasted the old way" or added by link; the load test in Health; "Build the record from earlier work"; the page growing on big screens; and code nobody can reach, including "Answer matches", "Doesn't match" and "Check by hand" on Home.

**How they were built** (facts, not new decisions; what J hasn't agreed is under Open)
- **The rule** is `platform/auth/src/support.js`, in words in the inventory. Its tests cover a student working ahead, a lesson just started, no deadline and an excused student.
- **The overdue line** counts lessons a teacher set before the last work set, past the class's deadline, that at least one student hasn't finished. Excused counts as finished.
- **Opened replies** are kept for each member of staff (migration `0026`). On Home a reply opens in place, with the note it answers. New ones come first, and "2 new" counts them all.
- **The spinner** is Lucide's `loader-circle`. Lucide's plain `loader` is a ring of spokes, not a circle.

**J's decisions of 31 Dec 2026**
- **"Students to support" stays on the old unit** until the new unit's first lesson is due.
- **A lesson marked "Don't count it"** is left out of work missing.
- **A student who joins late** is left out for lessons taught before they joined.
- **Replies brought over at the switch-over** count as already opened.
- **The overdue line:** one student who never finishes can keep a lesson in it. Left as built until step 9.
- **Accepted as built:** "the next lesson" is the next one the class was taught; a student who opens a lesson late has their own deadline; "new" is kept for each teacher; a reply opens on Home with the note it answers; "1 older lesson overdue" opens the Set work tab; the Compare classes link shows only for 2 or more classes; and the spinner is `loader-circle`.
- **Paper lessons: "Mark as taught" offers "Hand in online" (the default) or "Done on paper".** A paper lesson has no online deadline. Nobody is listed as missing for it, in "Students to support" or in the overdue line. Its status reads "on paper".
- **Optional photos of work** are recorded now and built with step 9. See "Requirements for later steps", step 9.

**How they were built** (facts, not new decisions; what J hasn't agreed is under Open)
- **"Mark as taught"** was inventoried first: `platform/sites/INVENTORY.md`, "Mark as taught". Nothing in it is retired. Migration `0027` keeps the choice.
- **For now it sits on a class's "Teach a lesson" page,** which is a "Not built yet" page, for that class's next lesson. Its real place is the top of the live lesson.
- **On the testing site** the choice is remembered until the tab is closed, but Home doesn't change, because it shows recorded answers.
- **A paper lesson still counts as taught** for the next lesson, the last taught lesson and the Do Now.
- **A step 5 fault, found by running every suite and fixed:** a saved board still open at midnight is moved aside until it's saved. If a page then said it had gone, a near-empty board appeared in the old place. The job read that one and deleted the copy kept aside, so anything written after the last save would have been lost. It now uses the copy kept aside.
- **Replies the import brings over** carry the time they were answered as "opened before" (migration `0028`). If the student answers again later, it's new again.

**J's decisions of 31 Dec 2026, second round**
- **"Mark as taught" on paper (M1, M2, M3 in the inventory): agreed as built.**
  - *M1.* A deadline goes while the lesson is on paper, and comes back with "Hand in online". If it passed in between, it's 8am the next Monday after the change, by the same rule as the automatic due date ("How part 4 works", point 4), so it skips holidays. A new deadline can't be set while the lesson is on paper.
  - *M2.* If it was noticed live too, or most of the class hands it in online, the teacher's choice wins: it stays on paper.
  - *M3.* A student who does it online anyway can hand it in. It shows as complete once it is, and as "on paper" until then. An excused student stays "excused".
- **"Students to support" and a new unit: changed.** A lesson done on paper or marked "Don't count it" moves the card on to its unit once the next lesson after it has been taught: the same rule as a lesson with no deadline. It still adds nothing to work missing. Otherwise as built: the first of the new unit's lessons to be due moves it on, whichever it is. *Reason:* as built before, a unit taught entirely on paper would leave the card on the old unit for weeks. **Changed again in the third round, below: only a lesson done on paper does this.**
- **"Mark as taught" wording: agreed.** Under "Hand in online": "Students hand it in online by the deadline." Under "Done on paper": "No online deadline. Nobody is listed as missing it." Once pressed: "Taught", then "Online, due Monday" or "On paper"; "Change" and "Undo"; "That didn't save. Try again." The day follows the due-date words, which are still under Open.
- **Year 7 and Year 9 units follow the Year 8 pattern for their IDs:** `MA-Y7-U2`, `MA-Y9-U1` and so on, with lessons `MA-Y7-U2-L1`. Today's pages for them are `y7-u2-l1`. Each unit's lines are added to `units.json` and `lesson_ids.json` before its first lesson is loaded. A page may be published before its line exists: the lesson-ID check names it, as it does for Year 8.

**How they were built** (facts, not new decisions)
- **M1 already used the automatic due date's rule** (`nextMonday` in `platform/auth/src/due.js`), holidays included. There's now a test for it.
- **Year 7 Unit 1 already had its IDs** (27 Dec 2026), so the check passed as soon as `main` was merged. So did Unit 2's 8 lessons, Unit 3's first 4, and Units 6 to 17. Unit 3's lessons 5 to 8, Units 4 and 5, and all of Year 9 have none yet.
- **Units have no name in `units.json`.** Each takes its name from its own lessons when they're loaded: "Year 7 · Place value". The Mind the Gap page named there is what a unit's page would be called. Only Year 8 Unit 5 has one, and naming one that isn't published does nothing.
- **Checked for anything that assumes Year 8, or a page name starting with "u":** the testing site, the loaders (lessons, Mind the Gap, unit tests, Do Now), the import, `platform/auth` and its measuring tools, Home's lessons and search, and the staff site. None does. Three tests did (two for the database, one for the server), and are fixed. The staff site has no lesson picker yet, only search. The one measuring tool that opens a lesson page always opens Year 8 Unit 5 Lesson 1, as its example.
- **Year 7 Do Now questions tagged "KS2 Year 6 …"** come from no lesson, so they have no topic. A test keeps it that way.

**J's decisions of 31 Dec 2026, third round**
- **"Students to support" and a new unit: only a lesson done on paper moves the card on** to its unit, once the next lesson after it has been taught. A lesson marked "Don't count it" never moves the card on. *Reason:* a later unit's lesson opened by mistake and dismissed mustn't move the card and hide students. (In the made-up school, 8A is on Unit 5 and opens a Unit 9 lesson by mistake. The card went to "Unit 9, 0" and hid its 4 students.) Everything else is as agreed in the second round: the first of the new unit's lessons to be due moves the card on, and paper lessons add nothing to work missing.
- **"Online, no deadline" is agreed,** for an online lesson with no deadline once "Mark as taught" is pressed.

**How it was built** (facts, not new decisions)
- **A dismissed lesson is ignored wherever the card's unit is chosen.** It isn't "the next lesson" that moves the card on to a unit started on paper, and it's passed over when nothing is due yet. Only a class with nothing else at all shows its unit.

**J's decision of 1 Jan 2027: a lesson marked "Don't count it" is left out of the rest of the class card**
- **"Next lesson"** is worked out from the last lesson taught that wasn't dismissed. If the last one taught was dismissed, the card offers the lesson after the last counted one, not the one after the dismissed lesson.
- **Work missing, for a lesson with no deadline:** a dismissed lesson isn't "the next lesson taught", so no student is listed early because of it.
- *Reason:* the same as the 8A case. A lesson opened by mistake mustn't steer the card.

**How it was built** (facts, not new decisions)
- **"Last taught", under "Next lesson", passes over a dismissed lesson too.** It names the lesson that "Next lesson" follows, so the two always agree.
- **A class whose only lessons were dismissed** reads "Nothing taught yet".

**J's decisions of 1 Jan 2027, second round**
- **Pressing "Mark as taught" makes a dismissed lesson count again.** The teacher saying plainly that it was taught overrides an earlier "Don't count it", just as the teacher's choice wins in M2. Setting the lesson still does this too (changed in the fifth round: once it's set, it counts as taught only when something says it was). So when 8A reaches Unit 9 and Lesson 1 is marked as taught, "Next lesson" moves on to Lesson 2, "Last taught" shows Unit 9, Lesson 1, and work missing treats the lesson like any other taught lesson.
- **Agreed as built:** "Last taught" passes over dismissed lessons, and a class whose only lessons were dismissed reads "Nothing taught yet".

**How it was built** (facts, not new decisions; what J hasn't confirmed is under Open)
- **The lesson counts from the press,** not from when it was opened by mistake. So its deadline is 8am the next Monday after the press, and nobody is late the moment it's pressed.
- **A dismissed lesson's page offers "Mark as taught".** Before, it said "Taught" if the mistake had been noticed live, so there was nothing to press.
- **Nobody is asked who was absent,** as when the press is the only sign a lesson was taught (step 5's rule). Since the fifth round it can be noticed live as well, and then the teacher is asked, as for any lesson.
- **"Done on paper" works here too.** Marked "Don't count it" again after the press, the lesson is dismissed again.
- **A fault from PR 14, found by testing Undo and fixed:** if Home was already getting its figures when something changed, it didn't ask for them again. So pressing "Mark as taught" and then Undo quickly could leave Home showing the lesson as taught for up to two minutes. It now asks again.

**J's decisions of 1 Jan 2027, third round**
- **Undo is right as built.** After "Mark as taught" on a dismissed lesson, Undo puts it back to "Don't count it".
- **The Do Now dates that lesson from the press,** not from the mistaken opening, so it's treated as a recent lesson from then. Everything else that dates a lesson is to match. Undo puts the Do Now's dating back too.
  - For example, 8A opened Unit 9, Lesson 1 by mistake weeks ago and it was dismissed, then it's marked as taught today. Tomorrow's Do Now treats it as yesterday's lesson. After Undo, it's left out again.

**How it was built** (facts, not new decisions)
- **Work left from the mistake doesn't date it either.** The Do Now also goes by when the second student started a lesson, so that had to be passed over as well.
- **Already dated from the press** (second round): the deadline, "Last taught", "Next lesson", "Students to support" and when the lesson page says it was taught. What still went by the opening was D1 to D4, decided in the fourth round.
- **A Do Now that's already been made stays as it is,** after the press or after Undo (step 4, part 6). The next one made follows the new date.
- **The platform doesn't notice the real lesson live,** because it noticed the mistake. So the teacher has to press "Mark as taught". (Changed in the fifth round: once it's been set or marked as taught, it can be noticed live again. And in the sixth: from the next school day it can be, whatever has been pressed.)

**J's decisions of 1 Jan 2027, fourth round: a lesson opened by mistake and dismissed (D1 to D4)**
- **D1. Its own Do Now.** When a dismissed lesson is next opened on a day after it was dismissed, it gets a new Do Now, made from that day. The one made on the day of the mistake isn't used again.
- **D2. Who was there.** Only an opening since the lesson was dismissed counts as a student being there. A student who opened it by mistake and then misses the real lesson is treated like a classmate who never opened it, including their own later deadline. This applies wherever an opening counts as attending.
- **D3. Mind the Gap.** When a lesson is dismissed, the topics it added come off, except a topic a student has already started. That one stays for that student, so no work disappears. A topic that another lesson also added stays. If the lesson is later marked as taught, the usual rules add topics again at its new deadline.
- **D4. Other lessons' Do Nows.** A dismissed lesson is left out, so it isn't recapped as a recent lesson. **This is a deliberate difference from today's `Code.gs`,** which takes no notice of "Don't count it" here.

**How it was built** (facts, not new decisions; what J hasn't confirmed is under Open)
- **D1 happens once.** The first person to open the lesson on a later day makes the new Do Now for the whole class, even one student at home. A page that still shows the old one is told when it next opens or saves.
- **D2. Each place that changed:**
  1. who is sent to Mind the Gap at the deadline;
  2. a student's own later deadline, on their lesson page, in the list of what's due and in Home's overdue line;
  3. homework past its deadline that a student never opened;
  4. the list of students who never opened a taught lesson, where the teacher marks "Here" or "Absent", with the time each opened it;
  5. "Here" and "Absent" themselves: only those given since the dismissal;
  6. extra practice in Mind the Gap, which never comes from a lesson the student hasn't opened (J, 26 Dec 2026).
- **D2. What counts as opening it since:** opening the page, or saving or handing in once the lesson counts again or on a later day. A page left open from the mistake goes on saving for a while, and that doesn't count. Nor does anything a teacher does to the work.
- **D3. "The topics it added"** is everything the lesson put there: not finished, wrong answers, and its Do Now's questions on earlier topics. They come off even if the class's topics stay until they're cleared. The strengths record isn't changed.
- **D3. What people see.** The topic is no longer on the student's list, and the totals the student and the teacher see go down. No message says so. A student with a question open at that moment still has the answer marked, but it isn't recorded, and the next question is from another topic.
- **D3 and Undo.** Undoing "Mark as taught" dismisses the lesson again, so the topics it added come off again, with the same exceptions.
- **D4 covers every kind of question:** last lesson, last week, last month, Our mistakes, misconceptions and the 2-week checks.
- **Tested beside today's code:** the made-up classes that are compared with today's `Code.gs` still have no dismissed lessons, because the two are now meant to differ there. Two tests cover the difference directly (D4, and the third round's date from the press). Each compares our class with today's, and with what today's would do had the mistake never happened.
- **There's no "Don't count it" button on the new platform yet,** so nothing can be dismissed there until its place is decided (under Open). Its server side was built in the fifth round.
- **A small fault from PR 14, found by the site tests and fixed:** putting away the "Mark as taught" box and pressing the button again straight after could leave it shut, so the button needed another press.

**J's decisions of 1 Jan 2027, fifth round: setting a dismissed lesson, its Undo, and old dismissals**
- **Lessons marked "Don't count it" before the switch-over are imported as dismissed,** not archived. This changes the 21 Dec mapping for those rows only. The import report lists every one it brings over, with its class, lesson, the date it was pressed and who pressed it, so J can check each. *Reason:* today's button takes a lesson the site noticed by itself out of the set-work list, so it does the same job as the new one. Some may have been pressed for a lesson that really was taught.
- **A dismissed lesson that a teacher then sets is like any set lesson that hasn't been taught yet.** It counts as taught, and is dated from that moment, when it's noticed live again (only openings since the dismissal count, as D2; from when exactly was settled in the seventh round), marked as taught, or handed in by more than half the class. Until then it doesn't count for "Last taught", "Next lesson", the Do Now or "Students to support". So a dismissed lesson can be noticed live again.
- **Three details of D1 to D4 are agreed as built:** a topic is "started" once the student has answered a question on it; work handed in while a lesson is dismissed adds nothing to Mind the Gap unless the lesson counts again; nobody is told when a topic comes off.
- **"Don't count it" has its own Undo.** It puts everything back as if the button had never been pressed, including who had opened the lesson, any Mind the Gap topics it took off (and their progress), and the Do Now. The server side is built now. The button and its screen wait for the open decision on where "Don't count it" goes.
- **D1 follows the same rule as any lesson's Do Now.** J asked for this to be checked. It already did, so nothing changed: a class's Do Now is made the first time one of its students or its teacher opens the lesson, at any time of day and at home too, and it's the same for the whole class (step 4, part 6).

**How it was built** (facts, not new decisions; what J hasn't confirmed is under Open)
- **Import.** There were no other rows for Outstanding work in the 21 Dec mapping, so `outstanding-work` on the retire list now archives nothing. After writing, the import checks that each dismissal is in the database with the class, lesson, time and person the report lists, or nothing is saved. The report also says if the lesson was set for that class: before it was pressed, when pressing it did nothing, or since.
- **Set and not taught yet.** In the made-up school, 8A's card goes on saying "Last taught: Unit 5, Lesson 5", and offers Unit 5, Lesson 6 next, until one of the three happens. Undoing "Mark as taught" puts the lesson back to set, and not taught yet.
- **Handed in by more than half the class:** only hand-ins since the dismissal count. If there were enough before the lesson was set, it counts from when it was set.
- **A dismissed lesson nobody has set or marked as taught isn't noticed live.** Otherwise a class still in the lesson opened by mistake would undo the dismissal within a minute. (Changed in the sixth round: from the next school day it can be.)
- **Undo is there until the lesson has been taught since.** (Changed in the seventh round: until "Mark as taught" is pressed.) If the teacher has pressed "Mark as taught", they undo that first. So each Undo only undoes its own button.
- **Undo keeps what's been done since.** A student who has carried on with a topic stays where they've got to, and work handed in since counts. A deadline that passed while the lesson was dismissed counts too.
- **Undo and the Do Now.** The old one comes back, and any new one made since goes, with the answers to it, as when a teacher switches the Do Now. (Changed in the sixth round: if anybody has answered the new one, it stays.) If the teacher has switched it since, their choice stays. Other lessons' Do Nows that were made in the meantime stay as they are.
- **Who can press it, and Undo it:** the class's teachers and the school admin, as with "Mark as taught". As today, it's only for a lesson that counted by itself, not for one a teacher set.
- **A fault from PR 17, found by these tests and fixed.** While any lesson in the school was still dismissed, a different one that had been marked as taught again sent nobody to Mind the Gap at its deadline.

**J's decisions of 1 Jan 2027, sixth round: a dismissed lesson noticed live again, and Undo's Do Now**
- **Agreed as built (A and B):** "Here" and "Absent" marks from the mistaken opening don't count for the real lesson. Only hand-ins made after the dismissal count towards "more than half the class" (since the seventh round, not the ones from later that same day: case f there).
- **C. A dismissed lesson that nobody has set or marked as taught can be noticed live again from the school day after the day it was dismissed:** in school hours, not in a holiday, and only openings since the dismissal count (D2). On the day of the dismissal it's never noticed, so a class still sitting in the mistaken lesson can't undo it. This replaces the fifth round's "isn't noticed live".
  - For example, 8A are still in Unit 9, Lesson 1 when it's dismissed on a Monday, and it isn't noticed that day. When they're taught it on a later day it's noticed, and its date, its deadline and the question about who was absent all come from that day.
- **D. Undo on "Don't count it" brings the old Do Now back only if nobody has answered the newer one.** If anyone has, the newer one stays, with its answers, and the old one doesn't come back. A Do Now the teacher chose always stays.

**How it was built** (facts, not new decisions; what J hasn't confirmed is under Open)
- **Set or marked as taught on the day it was dismissed,** the lesson can still be noticed live that day (fifth round). Only one that nobody has set or marked waits for the next school day.
- **Handed in by more than half the class** still doesn't bring back a dismissed lesson that nobody has set, marked as taught or been noticed in. J's rule is only about being noticed.
- **Noticed live on a later day, the lesson is taught whatever else is pressed,** as any lesson is. So if the teacher had also pressed "Mark as taught", undoing that no longer dismisses it. "Don't count it" can be pressed again, and its Undo then goes back to the lesson as it was noticed. (Since the seventh round, the first one can be undone after that too.)
- **What counts as answering the newer Do Now:** an answer in a student's saved work, first saved after that Do Now was made. An answer to the old one doesn't count, nor does one the student has cleared. An answer that hasn't reached the server yet can't be seen.
- **The rest of what Undo puts back** is the same whichever Do Now the lesson ends up with. The tests compare it row by row for the whole class, both ways.
- **Import.** The report now also says if today's site noticed a dismissed lesson live on a later day, so that it counts as taught from then. And it asks J to check that each lesson wasn't taught "then or since", because today's site writes down only the first time it notices a lesson.

**J asked: what happens to work handed in before the lesson was dismissed, once it counts again?** (1 Jan 2027, answered with two tests)
- **Nothing is lost, and finished work is complete.** The lesson's status is as the student left it, the hand-in and its date are kept, and Home counts them as finished.
- **It isn't missing either.** "Students to support" doesn't list them for that lesson, finished or not.
- **Two things didn't count by themselves,** because by D2 they hadn't opened the real lesson. What they got wrong or left out wasn't sent to Mind the Gap, and if the lesson was noticed live, the teacher was asked whether they were absent. **Changed in the seventh round:** they count as there.

**J's standing rules for "Don't count it"** (2 Jan 2027). Platform sessions settle any further case themselves with these three rules, and list each one in their report with the rule they used, so that J can overrule it. J is only asked when the rules don't decide.
1. **A dismissed lesson is treated as if the mistaken opening never happened.**
2. **Work a student finished is never lost.**
3. **Undo puts back exactly what was there.**

**J's decisions of 2 Jan 2027, seventh round: who was there, and Undo after the lesson is noticed again**
- **1. A student who handed in the lesson before it was dismissed counts as there once it counts again.** The teacher isn't asked whether they were absent. At the deadline their work is checked like anyone's who was there, so it reaches Mind the Gap as usual.
  - For example, one of 8A hands in Unit 9, Lesson 1 during the mistake, and the class is noticed in it on a later day. They aren't in the question about who was absent, and their results are checked at the new deadline.
- **2. After a dismissal, openings count as being there only from the next school day.** The exception: if the teacher sets the lesson or presses "Mark as taught" that same day, openings count from that moment. Reloading the page on the day of the dismissal, before either, doesn't count. This replaces "since the dismissal" in D2 and C.
- **3. Undo for "Don't count it" stays available until "Mark as taught" is pressed,** even after the class has been noticed in the lesson on a later day. It puts everything back as if the button had never been pressed: the lesson keeps its original date, and the later noticing adds nothing of its own.

**Cases settled with the standing rules** (2 Jan 2027, seventh round). J can overrule any of them. **J agreed case f as built** (2 Jan 2027): hand-ins made later on the day of a dismissal, before the lesson is set, don't count towards "more than half the class". It matches point 2, because openings that day don't count either. The students' finished work still counts as complete (case b).

| | Case | What happens | Rule |
|---|---|---|---|
| a | Finished before the dismissal, but never handed in | They count as there, and their work is checked at the new deadline | 2 |
| b | Handed in or finished later on the day of the dismissal, from a page still open | The same | 2 |
| c | They'd handed it in, and open it again after the new deadline | The check at the class's deadline stands. They get no later deadline of their own | 1 and 2 |
| d | The lesson counts again with no deadline (on paper, or a class with no due dates) | What they'd handed in is checked as soon as the lesson counts, as a hand-in is in any lesson | 2 |
| e | Once the lesson counts again, a member of staff hands in for a student what they did by mistake | It counts as handed in, and the student as there, as in any lesson | 2 |
| f | The class hands it in on the day of the dismissal, after it, and the teacher sets it later | Those don't count towards "more than half the class". Hand-ins count from when openings do. **Agreed** (J, 2 Jan 2027) | 1 |
| g | The lesson was handed in again by more than half the class, not noticed live | Undo is still available, and takes that away too | 3 |
| h | The teacher says "Here" or "Absent" about the later lesson, then presses Undo | What they'd said about the first one comes back | 3 |
| i | The class is noticed again, and the teacher changes the lesson to "Done on paper" or back | That isn't pressing "Mark as taught", so Undo is still available, and the change goes | 3 |
| j | It's dismissed, noticed again, and dismissed again | Each Undo undoes the last one. Then the first can be undone too | 3 |
| k | After Undo, a student has started a Mind the Gap topic that the later deadline gave them | It stays, with their progress. The rest come off | 2 |
| l | After Undo, a student opened the lesson for the first time on the later day | That's kept: they opened it late, so they have their own later deadline, as in any lesson | 3 |

**How it was built** (facts, not new decisions)
- **"The next school day"** starts at midnight, London time, and passes over weekends, holidays and any weekday the school's hours say is closed. So opening it at home that day counts, before or after school.
- **Opening it on a weekend or in a holiday before then** doesn't count, as J's rule is worded. If the student never opens it again, the teacher is asked about them, as for anyone who hadn't.
- **Migration `0030`** has the rule for the next school day, and a place to keep what a teacher had said about who was there, for Undo.
- **Undo is compared with a class where "Don't count it" was never pressed,** row by row, as well as with how everything was before.

**Placeholders, and what fills them**

| On the page now | Filled by |
|---|---|
| To mark: the three kinds, with no numbers. The menu's To mark has no count | Step 9 |
| "Start marking", and To mark | Step 9, once its screen is drawn |
| Teach, Set work, Open class, Class analysis, and students and lessons found by search | Their screens, once designed |
| Teach a lesson, Notes to students, Reporting, Student demo view, Help and updates | Their screens, once drawn |
| The testing site's sign-in and figures | A server and database on ks-learn-dev |
| Sign-in page | The front door (step 7) |
| Leaders and school admins see the teacher Home, for the classes they teach, with a line saying theirs isn't designed | Leader Home and school admin |
| "[Name]" | The product name |

## Step 6c: the school admin's work, server side (started 2 Jan 2027)
**J's instruction** (2 Jan 2027): the inventory and questions go to J before anything that isn't a plain "kept" is built. The inventory is `platform/sites/INVENTORY_ADMIN.md`. Its 15 questions and 4 proposed retirements are under Open.

**Built** (facts, not new decisions: each of these was already agreed, and works as today)
- **School hours and parent access:** any staff can see them, and only the school admin changes them (16 Dec 2026). Every change is recorded with who and when.
- **Permissions:** given by role or by person, and the person's own wins (16 Dec 2026). The admin always has them all. One can't be given once the company has locked every setting it's for.
- **A class's level, and each student's own:** changed by the class's teachers and the school admin. Leaders can look. A student's is for the subject, so it goes with them to their other classes in it (27 Dec 2026). What was already due is checked at the level they had, finished lessons stay finished, and unfinished ones are judged again.
- **No screens yet,** and no database migration.

**For step 7:** the company can lock any setting (16 Dec 2026), but not parent access yet, because signing in doesn't look for a lock. The console's part adds it.

## Outstanding work (retired): where each part goes (J, 29–30 Dec 2026)
Today's `src/outstanding.js` holds all of these:
- Set work (lesson, deadline as a date, "Next Monday" or none, unset): the Set work button and the class page's Set work tab.
- "Lessons counted" (lessons set, taught live, or handed in by more than half the class; "Don't count it"): **OPEN.** Show these in the class page's Set work tab, with "Don't count it"? J to decide.
- Students who still need to do something (status, still to do, level): the lesson status grid (step 9) and the student page.
- "Ask them to finish this", "Ask all", "Excuse": kept, in the grid and on the student page. The student sees it in Do next, with work due (see Student site). It covers only what's unfinished.
- The "Mark questions" link: To mark.
- "Auto-set unfinished work": retired (daily auto-set, 21 Dec 2026).
- The Relearn class setting and the Do Now class setting: the class page's Settings tab.
- The "Reteach, not recap" list (Do Now questions still wrong after 3 tries, with "I've retaught it", which brings the question back as a check a week later, as today): the class page's Class analysis tab. (J, 30 Dec 2026)
- Holidays: the school admin's Settings.

## Before the first school uses it (J, 28 Dec 2026)
Not code. These are J's to arrange:
- [ ] a data protection impact assessment (DPIA);
- [ ] a privacy notice for students, parents and staff;
- [ ] a data processing agreement for schools to sign.

**What the platform must provide to support them.** A working list, for J to check with whoever advises on data protection:

| They will need | Where it stands |
|---|---|
| **What data is held** about students, parents and staff, and why | To write, from `platform/db/migrations` and the file folders. One page, kept up to date with each new table |
| **Where it's held** | Records, files and server code: London. **Live lessons: Belgium,** because Google has no London option for that database. It holds ids and work, not names, and is cleared at midnight. Sign-in is Firebase Auth: where Google keeps those accounts must be checked and stated |
| **How long each kind is kept** | Agreed so far: live data until midnight; "Opened lesson", absences and leaving the lesson, this academic year plus last; errors and sign-in logs 90 days; saved boards until the end of the school year; photos of work (step 9) until the end of the school year, unless the school admin changes it; everything of a school's, 90 days after its subscription ends. **Still to agree:** a student's work, marks and strengths after they leave the school, and backups |
| **Who can see what** | Built: students, parents, teachers, leaders, school admins and company accounts, each limited by database rules. To write up as one table |
| **Which other companies handle it** (sub-processors) | Google Cloud and Firebase. Google or Microsoft for staff sign-in. Wonde or Groupcall, once the school system link is built. Any added later must be listed first |
| **Everything held about one student, exported** | Step 7. The export must also include their files |
| **One student, or one school, deleted** | The parts exist (`deleteStudentFiles`, `deleteStudentLive`, `deleteSignInAccounts`, and the same for a school). The screen is step 7. Backups need a stated time by which they've gone too |
| **Corrections:** a school can put a wrong record right | Names and classes: step 6. Marks: built (3c) |
| **A record of who looked at or changed things** | Part built: sign-in logs and company access. What else needs recording is to be agreed with whoever writes the DPIA |
| **What happens if data is lost or leaked** | Not written: who tells the school, how fast, and what the logs can show |
| **Safeguards** | Built: schools kept apart by database rules, codes, school sign-in, two-step sign-in for the company. An outside security check is worth asking about |
| **AI** | No pupil work or personal data goes into AI tools, by us or by the platform |
| **Accessibility** | Step 6. Schools often ask for a statement |

## Ideas for later (not agreed to build yet)
- **A scheme of learning, or syllabus schedule** (J, 26 Dec 2026), so teachers can see whether they're ahead, on schedule or behind. **Planner after launch** (J, 29–30 Dec 2026): see "Pathway map: who goes where", Staff site.
- **For step 6: reading absences from the school's own register system** (Arbor, SIMS, Bromcom) (J, 26 Dec 2026), so teachers don't mark anything twice. **Dropped for now** (J, 30 Dec 2026). The Wonde or Groupcall link before selling to trusts is in "Pathway map: who goes where", School systems.

**Teacher-adaptable lessons** (J, 26 Dec 2026): post-launch feature, not before switch-over.
- What it is: a bounded editor, not free editing. The pre-made lesson stays the base. Teachers adapt it from a side menu: reorder slides and questions, hide items, add questions from the banks, add MCQs, add their own questions (they must give the answer), and add plain text or image slides. A replacement for teachers making their own PowerPoints.
- Explorers, generators and build-ups are wired into specific lessons, so they can only be moved or hidden as whole slides, never taken apart.
- Recommended approach, to confirm with J: a teacher's changes are stored as edits on top of the lesson (hide, move, insert), not as a separate copy, so fixes to the base lesson still reach adapted versions.
- Needed now: every slide and question gets a permanent ID. This is lesson-chat work, already on its switch-over list, and is being brought forward because the editor depends on it.
- Live lessons must show the teacher's adapted version.
- Leaders' reports must show which version each class did, because hidden questions change what "70% done" means.

Open questions for J:
1. Who edits: individual teachers, a head of department making one version for the department, or both?
2. Does an edit apply to all of a teacher's classes, or one class at a time?
3. Do teachers' own questions count only towards completion, or also towards strengths and Mind the Gap? Can teachers tag an L.O. themselves? (Recommendation: completion only, unless tagged and approved.)
4. Can adapted versions be shared within a school? (Across schools brings moderation and ownership problems, so not early on.)

## Open (not decided)
- **Before the live project is used: an account for each scheduled job** (J, 26 Dec 2026). On ks-learn-dev the jobs ran as Google's default compute account, which has wide permissions over the project by default. Each job should get its own account, with only what it needs. There are six jobs now: part 2 added a third, part 3c a fourth, and part 4d two more.
- **Once PostgreSQL is on ks-learn-dev: check the every-minute jobs' real work** (J, 26 Dec 2026). One removes the live passes of people whose access has changed. Another, from part 2, notices taught lessons. The third, from part 3c, saves any marking that a teacher's page didn't. The fourth, from part 4d, finishes saving shared boards. Part 4d's nightly job, which deletes last year's saved boards, needs the same check.
- **"Catching up" for a school that J sets slower than every 1.5 seconds** (decide in step 7, with the screen that changes the speeds). At the slowest setting, every 3 seconds, one update that's a second late would show "Catching up" after the agreed 4 seconds. *Recommended:* the two times grow with the speed, so 8 and 16 seconds at every 3. No school is set slower now, so nothing shows it yet.
- **When the testing site gets a server and a database** (raised 29 Dec 2026). The lessons chat's changes aren't enough by themselves to try step 5 there. Every page asks our server first, and ks-learn-dev has no server code and no PostgreSQL yet. Cloud SQL is agreed for about 3 months before launch, or earlier once ready for real data. *Recommended:* create a small one on ks-learn-dev, with made-up data only, when the first new lesson pages are ready. It's charged for as long as it's on. Until then everything is tried on emulators.
- **Teacher-adaptable lessons:** four questions for J, and the recommended approach to confirm. They're under "Ideas for later".
- **How the old files leave Drive** (books, handwriting, lesson saves): to agree before that part is built.
- **Work from before the switch-over.** Nothing due before it is checked for Mind the Gap or strengths until J decides (J, 25 Dec 2026: leave for the switch-over planning). When the old lesson saves are moved, they'd be judged once by the new rules, at the level each student has then. Until they're moved, those lessons show as "unknown".
- Product name and domain (FigurEd: trademark and domain check).
- **The colour for each unit** (J, 29–30 Dec 2026): choose the colours, each keeping white text at 4.5:1 or better in light and dark mode.
- **The results colours** (J, 30 Dec 2026): objectives, percentages, Mind the Gap levels and test difficulty get one small set of their own, agreed with J when Class analysis is designed.
- **The name of the alternative dark mode setting** (J, 30 Dec 2026): J to agree.
- **Today's lesson pages ask Google for fonts** (found 30 Dec 2026), so each pupil's browser contacts Google when a lesson opens. "Save as PDF" in My book does too. The lessons chat is storing the fonts inside those pages (J, 30 Dec 2026). *A fact, 31 Dec 2026:* commit `c701487` on `main` says it has done this and re-released every lesson. This stays open until J says it's done.
- **The "Classes" menu item** (J, 29–30 Dec 2026): open out to list classes (as drawn), or go to a page of all classes?
- **The phone bottom bar** (J, 29–30 Dec 2026): Progress now sits under "More". J to confirm.
- **"Lessons counted" and "Don't count it"** (J, 29–30 Dec 2026): where they go. The server side of "Don't count it" and its Undo is ready (1 and 2 Jan 2027). See "Outstanding work (retired): where each part goes".
- **"Ask them to finish this"** (30 Dec 2026): the wording of the student's line. Today's note is "Please finish these by [date]" or "Please do this lesson by [date]. It's set for your class."
- **Step 6c, the school admin's work** (2 Jan 2027). Fifteen questions, each with a recommendation, in `platform/sites/INVENTORY_ADMIN.md`:
  - *Classes and students:* S1 saving one student at a time; S2 "Take out of this class" and "Left the school"; S3 two students with the same name; S4 who can add a student who's already in the school; S5 closing a class; S6 a new school year.
  - *Codes:* S7 made-up codes only; S8 the words on the slips.
  - *Staff:* S9 retiring usernames and keys; S10 switching someone off; S11 safeguards for admins; S12 a teacher who becomes a leader or an admin.
  - *Settings, deadlines and groups:* S13 deadlines that have already passed; S14 teachers' own groups; S15 the names for the group permissions and the school's switch.
  - *Proposed for retirement:* T1 the book question days; T2 the public list of names at sign-in; T3 "Copy my name-picker lists"; T4 the limits of 80 accounts and 40 holidays.
- **Decided in step 9: practice answers to mark** (Q1, 30 Dec 2026). Does To mark need a fourth line for them, beside exit tickets, stuck on practice and redos?
- **The name of the Lessons screen's permission** (30 Dec 2026), when its screen is designed.
- **Six side-menu screens have never been drawn** (30 Dec 2026): Teach a lesson, To mark, Notes to students, Reporting, Student demo view, Help and updates. Add them to the canvas? The full list is in the inventory, "What the canvas needs next".
- **Words on the staff site that J hasn't agreed** (30 Dec 2026):
  - due dates: "Due today", "Due tomorrow", "Due Friday", "Due 19 January", "Was due Monday", "No deadline";
  - empty cards: "Nothing taught yet", "No lesson after this one yet", "Nothing set yet", "No work yet", "No classes yet", "No replies yet";
  - on a reply: "New", and "The note:" before the note it answers;
  - "My settings" for the profile menu, and "Skip the menu" (for keyboard users);
  - the messages when a sign-in is refused (`platform/sites/src/staff/refused.js`) and "You've been signed out. Sign in to carry on."
- **Dark mode and text size are kept in the browser,** as today, so they don't follow a teacher to another computer (30 Dec 2026). Keep them with the account instead?
- **Should a published lesson with no ID turn the deploy red?** (30 Dec 2026) The check only runs with the database tests now, and nothing runs those by itself. *Recommended:* one more step at the end of the deploy workflow, so the lesson still goes up but the run shows a failure.
- **Browsers may keep an old staff site for up to an hour** (30 Dec 2026), because the rule in `firebase.json` that stops this only covers addresses ending in `.html`. It's a one-line fix outside `platform/`. *Recommended:* yes, before teachers use it.
