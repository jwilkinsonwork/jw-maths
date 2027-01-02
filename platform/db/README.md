# Platform database (build steps 1 to 5)

PostgreSQL tables for the multi-school platform, with school separation enforced by the database.
Decisions behind them: `platform/DECISIONS.md`.

## Run it locally
Needs PostgreSQL 16 and Node 22. `DATABASE_URL` is an admin connection to a local database (local only; never a real one).

```bash
npm install
```

```bash
DATABASE_URL=postgres://postgres:postgres@localhost:5432/platform_dev npm run migrate
```

```bash
DATABASE_URL=postgres://postgres:postgres@localhost:5432/platform_dev npm run seed
```

```bash
DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres npm test
```

The tests make a fresh database per test file (and drop it after), plus two local test logins, `platform_test_app` and `platform_test_company`.

## Files
- `migrations/`: numbered SQL files, forward only. Each runs once, in its own transaction, as `platform_owner` (a file whose first line is `-- run as: admin` runs as the admin). `schema_migrations` records each file's checksum; if an applied file changes, the run stops. To change a table, add a new file.
- `units.json`: what each unit is for (subject, key stage, year group, specifications, tier) and which published pages are its lessons and questions. **A new unit needs an entry here before its pages are loaded;** a page no unit claims is reported. `scripts/units.js` reads it for the four loaders below.
- `lesson_ids.json`: **the fixed list of today's lesson and unit names, and the ID each has here** (below).
- `scripts/migrate.js`, `scripts/seed.js`: run the migrations; load the two made-up test schools.
- `import/`: the importer from today's Google Sheet export (build step 2). `codegs.js` holds Code.gs's tabs, columns and matching rules; `read.js` reads the files; `plan.js` decides every row's outcome without touching the database; `importer.js` writes; `report.js` prints the report; `cli.js` runs it.
- `test/`: separation, company access, deletion, structure and migration tests, and the importer's tests against a made-up export (`test/fixtures/export.js`; `node:test`).

## Roles
- `platform_owner`: owns every table and function. Can't log in.
- `platform_app`: the server code for the student and staff sites. Sees one school at a time.
- `platform_company`: the company console. Sees no school until it opens one.
- `platform_signin` (step 3): owns the sign-in functions below, and nothing else. Can't log in. It may read only what sign-in needs (codes, staff emails, the school's sign-in set-up) and may write only the sign-in log, the locks and the account ties.
- No login may be in both `platform_app` and `platform_company`. Neither can skip row-level security.

## How schools are kept apart
- Every school table has `school_id`, with row-level security switched on and forced.
- The school is set for each transaction with `set_config('app.school_id', ..., true)`. It lasts only for that transaction, so a pooled connection can't carry it on. With no school set, nothing can be read or written.
- From step 3, server code never sets it itself: each transaction starts with `start_request(account, sign-in time)`, which finds the account's student, parent or staff row and sets the school, account, role and person from that row. `platform/auth` does this in one wrapper, and a test checks that no other server code sets the school.
- Links between rows include the school (`(school_id, student_id)` references `students (school_id, id)`), so a row can't point at another school's student, class, staff member or note.
- The company role calls `open_school(school, company user, reason)`, which writes a `company_access` row (60 minutes) and sets `app.company_access` for that transaction. A later request reuses the opening with `set_config('app.company_access', <access id>, true)`. Every change it makes is logged in `company_log`.

## Import from today's export (build step 2)
Reads one school's Export zip from today's Code.gs (one CSV per tab, dates in UTC) into the tables above. Decisions: `platform/DECISIONS.md`, 21 Dec 2026.

```bash
IMPORT_APP_URL=postgres://platform_test_app:local-test-only@localhost:5432/platform_dev IMPORT_COMPANY_URL=postgres://platform_test_company:local-test-only@localhost:5432/platform_dev node import/cli.js --school testc --export export.zip --properties properties.json --handin-log handin-log.csv --new-school-name "Test School C" --dry-run
```

- `IMPORT_APP_URL` is a login in `platform_app` (it writes the school's rows, under the same rules as server code). `IMPORT_COMPANY_URL` is a login in `platform_company` (it adds a new school, makes the run's one logged opening, and writes Company actions and the run's entry to `company_log`). The local test logins above exist once the tests have run.
- `--dry-run` does everything inside a transaction and rolls it back. It can't add a school.
- `--brake-override "<reason>"` lets a deliberate run past the brake (e.g. retiring a feature). It needs a reason, which is recorded in `import_runs.brake_override` and in the run's `company_log` entry.
- `--properties`, `--handin-log` and `--config` are optional. The report (text and JSON) goes to `--report-dir` (default `import-reports/`, not committed: it can hold staff usernames). Exit code 0 means saved (or a dry run that passed); 1 means stopped, nothing saved.
- `--config` is a JSON file: `retire` (features whose rows go to archive: `fix-my-mistakes`, `skip-requests`, `daily-auto-set`, `outstanding-work`, `book-questions`, `practise-a-lesson`), `academicYear`, `yearStart`. `outstanding-work` has no rows of its own now: Excused and Not counted are always imported.

**properties.json** (to be added to the Export by the lessons chat): one JSON object holding only these script properties for the school being exported, under their plain names (without the `S|<school>|` prefix): `ACCOUNTS`, `OWNER_USER`, `PERMS`, `CLASS_OWNERS`, `SETTINGS`, `CLASS_RULES`, `HOLIDAYS`, `LESSON_LINKS` (the lessons on students' pages, with all its pieces joined into one list; unit tests are made from it). A value may be the stored JSON text or the parsed value. `ACCOUNTS` entries must not have `s` or `h` (key hashes), and no property named like a key, secret, token or password may be in the file: the run stops before touching the database if either is there. Any other property is listed as rejected.

If the permissions page was never saved, leave `PERMS` out or make it null. For `s1` (J's school) the import then gives teachers what `Code.gs` gives them: `students` and `set:gap` (`FIRST_SCHOOL_PERMS` in `import/codegs.js`, checked against `Code.gs` by a test). The report says when it has done this: if the page **has** been saved, the file is missing `PERMS` and needs exporting again. Other schools get none. With no properties.json at all, permissions are left as they are.

**What a run does**
1. Reads and plans every row before touching the database. A tab with the wrong columns, a bad setting, a key in properties.json or **a lesson name that isn't on the list** stops it here.
2. Each row gets one outcome: imported (into which table), archived, or rejected with a reason. Per tab, imported + archived + rejected must equal the rows in the tab, or the run stops.
3. Writes the school's rows in one transaction. Ids come from the row's content (a UUID whose version digit is 5), so a second run updates rows in place and adds nothing. Students keep their Code.gs Student ID.
4. Rows an earlier import made that this one didn't: removed only when their sheet row is gone, or now lands somewhere else (another table, archive, another student). If the sheet row is still there but rejected this time (e.g. it no longer matches a student), the row is kept and listed in the report. Students, classes and staff are never removed (listed instead), nor are errors. `import_sources` holds, for each row the import made, a hashed fingerprint of its sheet row (the tab and the cells that identify the row), which is how a run tells.
5. The brake: if the removals would take more than 5% of a table's rows for the school and more than 20 rows, the run stops and nothing is saved, unless it was given `--brake-override` with a reason.
6. Checks that every row it planned is in the database and that no row it made is left over (except those kept), then saves and records the run in `import_runs`.

**Lessons marked "Don't count it"** (the Not counted tab) come over as dismissed (J, 1 Jan 2027). The report lists each one under its own heading: class, lesson, when it was pressed and by whom, its row, whether the lesson was set for that class before or since, and whether today's site noticed it live on a later day, so that it counts as taught from then. **J checks each one,** because some may have been pressed for a lesson that really was taught, or that was taught since: today's site only writes down the first time it notices a lesson. The run stops if one isn't in the database just as it's listed. During the parallel run today's sheet is the record, so one undone on the new platform comes back with the next import, until its row is taken out of the sheet.

Levels: `student_levels.level` comes from the Students tab "Level" as stored (blank = the class's level, left empty) and `student_levels.gap_level` from Gap targets as Target + 1 (no row = 2), both for maths. They are independent settings, so nothing is compared.

Everything from today's platform is maths. A class's key stage comes from its year group, once, and the report lists the classes whose names give no year.

## Lesson IDs
Migration `0023`. Decisions: `platform/DECISIONS.md`, "Lesson IDs".
- `lesson_ids.json` gives each of today's names its ID: `U5-L1` is `MA-Y8-U5-L1`, `Y7-U6-L1` is `MA-Y7-U6-L1`. The files in `dist/` and today's records keep today's names. An ID on the list never changes.
- **Year 7 and Year 9 follow the Year 8 pattern** (J, 31 Dec 2026): `Y7-U2-L1` is `MA-Y7-U2-L1`, `Y9-U1-L1` is `MA-Y9-U1-L1`. Their pages are `y7-u2-l1` and `y9-u1-l1`.
- **A new lesson needs a line here before its page is loaded or its records are imported,** and a new unit an entry in `units.json` too. `lesson_catalogue.js` lists a page with no ID and leaves it out. The three question loaders stop at one, and change nothing.
- **`npm run lesson-ids` fails if a lesson in `dist/manifest.json` has no ID,** and says which line to add. It needs no database, and `npm test` runs it too.
- `scripts/names.js` reads the list, for the four loaders and the import. It stops if two lessons share an ID, an ID is in the wrong form, or its unit isn't in `units.json`.
- Every lesson on the list is in `lessons`, published or not, so work on one that was never published still has its unit and year. **A lesson is published when it has a `version`.**
- The database refuses a unit, lesson, topic or question under one of today's names. Migration `0023` clears the company's lists that used them (the loaders put them back). It changes no school's rows: no real import had been run.
- **The import** changes every name it brings in, wherever it is: the lesson and unit columns, topics, what evidence came from, and inside saved results, tests, Do Nows, Mind the Gap reasons and the lesson list (`import/names.js`). The names over old Do Now questions are reworded the same way.
  - A name that isn't on the list stops it, with nothing saved. The message lists every such name, with its tab and rows, so one dry run finds them all.
  - What people typed or read stays as it was: notes, error messages and the pages of books already handed in.
  - Fingerprints of sheet rows are taken from the row as it is in the sheet, so a second run still finds them.

## Subjects, units and classes
Migration `0021`. Decisions: `platform/DECISIONS.md`, "26 Dec 2026: subject-neutral platform".
- `subjects`, `specifications` (an exam board's course, such as AQA's GCSE Mathematics) and `units` are the company's, the same for every school. `unit_specifications` and `lesson_specifications` say which specifications a unit or a lesson is for. A lesson can be for several boards.
- **`lesson_info`** is the one place to look up what a lesson is: its unit, its place in it, subject, key stage, year group, tier and specifications.
- `classes` says its own subject, key stage, year group, specification, tier and science route.
- `student_levels`: a student's two levels, for each subject. No row means their class's level, and Expected in Mind the Gap.
- **`class_students`**: who is in which class now. A student can be in any number.
- `lesson_classes(student, lesson)`: the classes a student does a lesson in, the one it belongs to first. `subject_for`, `gap_level_for` and `completed_for` go with it.
- `higher_only`, `separate_only` and `tier` are fields only: nothing reads them yet.

## Sign-in (build step 3)
Decisions: `platform/DECISIONS.md`, 21 Dec 2026. Server code: `platform/auth`.
- Tables: `sign_in_orgs` (each school's Google Workspace domains and Microsoft tenants), `sign_in_attempts` (every attempt; never the typed code; 90 days), `sign_in_locks` (device and network locks), `console_sessions` (the console's 30-minute idle rule). Staff and company rows record the sign-in account they're tied to (`firebase_uid`) and the Google or Microsoft account's own id (`provider_account_id`); clear both, with `signed_in_with` and `bound_at`, to let someone tie a new account.
- Functions (all owned by `platform_signin`): `code_sign_in` (the limits, the code, the log), `staff_sign_in` (Firebase's blocking checks for Google and Microsoft), `start_request` (every school-site transaction), `console_request` (every console transaction), `codes_maybe_shared` (codes used on more than 8 devices in a day), `sign_in_limits`.
- The limit numbers are the `sign_in_limits` row in `company_settings`, so they can change without new code (to be retuned in the load test, step 8).
- To clear a lock early as the company (a script until the console exists, step 7): `update sign_in_locks set cleared_at = now(), cleared_by = <company user id> where id = <lock id>`.

## Staff accounts that may be shared (step 4)
- `staff_devices`: when each staff account last used each device. `staff_shared_flags`: a row for each day an account was used on more than 3 devices within the same 15 minutes. A flag, never a lock.
- The request wrapper calls `staff_device_seen` with the page's `X-Device` header. The two numbers are in `sign_in_limits` (`shared_staff_devices`, `shared_staff_minutes`).
- The school admin's screen (step 6) reads `staff_shared_flags`. The console (step 7) reads `company_staff_shared_flags`, which gives the school but not the person.

## Saved lessons (build step 4, part 1)
Server code: `platform/auth/src/lessons.js`.
- `lesson_progress`: the saved copy, its save number, its lesson version, and what was seen by version. `lesson_save_backups`: every copy that was refused, or replaced by a recovery. Server code can't delete backups; they go with the student, and after 31 August each year (the step 7 clean-up job).
- `lesson_versions`: what each published version held (tabs, slides, question ids, and `parts`: which questions are in which section, by type, colour and L.O.). `scripts/lesson_catalogue.js` fills it by opening the pages in `dist/` in a browser. Run it after lessons are published: work from a version that isn't in it is saved, but can't be judged as complete. A slide has no id of its own yet, so it is recorded by its place in that version (`s1`, `s2`, ...).

```bash
DATABASE_URL=postgres://postgres:postgres@localhost:5432/platform_dev node scripts/lesson_catalogue.js
```

## Hand-ins (build step 4, part 2)
Server code: `platform/auth/src/handins.js` and `book.js`.
- `handins` holds every hand-in, and one in-progress copy per student and lesson (`draft`). A hand-in made on the new platform has a `handin_key` (the page's id, once per student and lesson), the lesson version, what was seen, the answers (`work_path`), and `by_staff_id` if a teacher handed it in.
- The school sites can't change or delete a row with a `handin_key`. Imported rows and in-progress copies can change.
- The import reads the lesson version and what was seen from the results (`stats.version`, `stats.seen`) once today's pages send them. Older hand-ins have none.
- **For step 10:** if students use both systems during the parallel run, the nightly import can meet an in-progress copy the new platform already made for the same student and lesson, and the run would stop. Decide then which one wins.

## Completion, and who changed a setting (build step 4, part 3)
Server code: `platform/auth/src/completion.js` and `settings.js`.
- `lesson_completion`: one row per student per lesson. How much of each section is done.
- `lesson_completed`: when it became complete for each class they do it in, at which level and by which numbers. The database never lets a completion be taken back.
- The defaults are rows in `company_settings`: `level`, `doneGreen`, `doneYellow`, `doneRed`, `doneExpectedRed`, `donePassMark`, `doneDoNow`.
- `setting_changes`: every change to any row of `settings`, for every setting, written by the database itself: from what, to what, who and when. Nobody can edit it. "Who" is the signed-in member of staff, `company` (with the school open) or `import`.
- `company_setting_changes`: the same for the company's defaults and locks. Schools can see what changed and when, not which company user.
- The import switches `set:completion` on for teachers at `s1` (J's school) if nobody has set it. Other schools start without it.
- The import also keeps today's pass mark at `s1` (`donePassMark`): 60 for the school, and a class's own (`thr` in `CLASS_RULES`) where it has one. It follows today's platform until somebody changes that pass mark on the new one, or clears it; after that the import leaves it alone. Other schools start with no pass mark.

## The strengths record and Mind the Gap (build step 4, part 4)
Server code: `platform/auth/src/checks.js`, `strengths.js`, `gap.js`, `gapRules.js` and `due.js`.
- `gap_topics`, `gap_questions`: Mind the Gap's questions and answers, the same for every school. `scripts/gap_banks.js` loads them from the published pages in `dist/`. Run it every time one is published. A unit has questions once it has rows here.

```bash
DATABASE_URL=postgres://postgres:postgres@localhost:5432/platform_dev node scripts/gap_banks.js
```

- `lesson_checks`: when each student first opened a lesson, when their work was first checked and why, and when each question was first answered.
- `gap`: one row per student per topic. Levels are 1 Emerging, 2 Expected and 3 Exceeding. `held` is what was flagged while Mind the Gap was off for them, and `waiting` means the unit has no questions yet.
- `mastery` and `mastery_evidence`: the strengths record and its history.
- `lesson_versions.content.topics`: which topic each question is about, from `scripts/lesson_catalogue.js`. A version recorded before this gains it on the next run.
- `schools.due_checks_from`: no due date before this is acted on, and none at all while it's empty. Set it at the switch-over.
- New defaults in `company_settings`: `gapF` (70), `gapStays` (false), `due` (`monday` or `none`).
- The import (`import/gap.js`) moves levels up by one, and counts a level as reached only if the row's history shows 5 in a row at it. The report says how many topics now need finishing. "70% answered" (`gapD`) is dropped and listed.

## Unit tests (build step 4, part 5)
Server code: `platform/auth/src/tests.js`, `testViews.js`, `testBuild.js`, `testMarking.js` and `testResults.js`.
- `test_questions`: every question a unit test can ask, with its answers, the same for every school. `scripts/test_banks.js` loads them from the published pages in `dist/`. Run it every time one is published. It lists the kinds with no L.O.; those count in the score only.

```bash
DATABASE_URL=postgres://postgres:postgres@localhost:5432/platform_dev node scripts/test_banks.js
```

- `unit_tests` now also holds a test while it's being taken (`running` or `paused`): its questions, the answers so far and the clock. A student has one open test in a unit and one running at a time.
- `recorded_at` is when a test went into the strengths record and Mind the Gap. Imported tests don't have it, and are never counted again: the import brings the records themselves.
- `attempt` is today's number, on imported tests only. Attempts are now counted when they're shown.
- The import writes units by their ID, `MA-Y8-U5` (today's sheet has `u5`), and the lesson list as the school setting `lessons`.
- `units.title`: the unit's name, from `scripts/lesson_catalogue.js`.

## Do Now for each class (build step 4, part 6)
Server code: `platform/auth/src/doNow.js` and `doNowRules.js`.
- `do_now_questions`: every question a Do Now can bring back from an earlier lesson, with new numbers and answers, the same for every school. `scripts/do_now_bank.js` loads them from the published bank in `dist/`. Run it every time lessons are published.

```bash
DATABASE_URL=postgres://postgres:postgres@localhost:5432/platform_dev node scripts/do_now_bank.js
```

- `do_now_sets`: one Do Now for each class and lesson, with its own copy of its questions. Imported ones have no copy, so they're read from `do_now_questions`.
- `do_now_cycle`: where each question a class has been given again has got to: Showing, Checking, Secured, Resting, Done or Reteach.
- `lesson_checks.do_now`: how each student did on the questions their Do Now brought back, read by the server at each save.
- New defaults in `company_settings`: `dnMode` (`spaced`) and `dnThr` (30). A class's own come from today's class rules in the import.
- The import refuses a Do Now or a cycle row with a mode or status today's code never writes, and lists it.

## Live lessons (build step 5, part 1)
Server code: `platform/auth/src/live.js`, `liveLessons.js` and `liveRules.js`. Migration `0019`.
- **`sign_ins` is the record of lessons opened and closed** ("Opened lesson", "Closed lesson" with the minutes), as today, kept for this academic year plus last. Nothing in the live database is needed to read it.
- `lesson_visits`: each student's latest visit to a lesson, for working out what goes in `sign_ins`. Reused, so never the record.
- `live_passes`: who has a pass in the live database. **Triggers mark a pass for removal whenever access changes**, whatever makes the change: `class_staff`, `enrolments`, a student's leaving date, codes, staff accounts, a school being switched off, and `leaderWalk`. The server then removes it. Giving a pass and changing access wait for each other, one school at a time.
- **A new way of losing access needs its own trigger here,** and its own test in `platform/auth/test/live_access.test.js`.
- `connection_checks`: each check that a school's network lets lessons reach the live database.
- New default in `company_settings`: `leaderWalk` (Leader learning walk, off).

## Taught and absent (build step 5, part 2)
Server code: `platform/auth/src/taught.js` and `attendance.js`. Migration `0020`.
- `taught.how` can now be `button` (a teacher tapped "Mark as taught"; who is in `by_staff_id`), as well as `live` and `handed`. A class can have one row of each for a lesson.
- `absences`: one Absent or Here for each student, class and lesson. **Absent means only that they aren't checked for that lesson.** It isn't the school's register. Kept for this academic year plus last.
- `lesson_checks.counted_at`: the due date a student was checked at without having opened the lesson. `opened_at` is now empty until they open it.
- **`schools_in_lessons()` and `start_school_job(school)`** let the once-a-minute job into a school without anyone signed in: only a school with a student's live pass for today, one at a time, and never from inside a request.
- New default in `company_settings`: `hours`, school hours (8:30 to 3:30 on weekdays). A school's own come from the import.

## Marking on notepads, and leaving the lesson (build step 5, part 3c)
Server code: `platform/auth/src/marking.js` and `leaving.js`. Migration `0022`.
- `notepad_marking`: one row for each member of staff on each of a student's notepads in a lesson. It hangs on `lesson_progress`, so it's kept as long as the work and deleted with it. If the member of staff is deleted, the marking stays without a name.
- **The mark that counts is the row in `marks`,** worked out from these. Read `marks` for how a question went.
- `leaving_lessons.event_id`: made by the student's page, so a trip that's sent twice is recorded once. Imported rows have none.
- **`start_marking_job(school, student)`** lets the once-a-minute job into one student's school, with nobody signed in. Never from inside a request.
- New default in `company_settings`: `offtab` (recording when students leave a lesson, off). A school's own comes from the import.

## Live speeds (step 5, part 4a)
Migration `0024`: `schools.live_near` (sends a second for what somebody is watching, 4 to 10) and `live_every_ms` (everything else, 1,000 to 3,000). Empty means the platform's own: 8, and 1,500. The database refuses anything outside J's limits. Only the company role can change `schools`.

## Saved boards (step 5, part 4d)
Migration `0025`. Decisions: `platform/DECISIONS.md`, "Decided for part 4" and "How part 4d works".
- `saved_boards`: one row for each class a shared board was saved for. `saved_board_ink`: each person's writing on it, bottom to top, as strokes. It never says whose it is to a page.
- **Only the class can read them:** besides the school rule, a second one (`only_the_class`, using `in_this_class`) needs the signed-in person to teach the class or be in it now. A leader or school admin who doesn't teach it sees no rows.
- `staff.save_boards`: they save all the boards they start.
- `keep_until`: 31 August. `clear_old_saved_boards()` deletes the ones past it, in every school, each night.
- **`start_board_job(school, board)`** lets the once-a-minute job finish one saved board, with nobody signed in. Never from inside a request.
- Deleting a student deletes their writing on every saved board. Deleting a member of staff leaves theirs, without a name.

## Opened replies (step 6b)
Migration `0026`: `note_replies_opened`, one row for each reply a member of staff has opened, with when. A reply with no row for someone, or an answer newer than the row, is new to them. It goes when the student, the reply or the member of staff goes.

Migration `0028`: `note_replies.opened_before`. Only the import fills it in, so replies from today's system aren't new to anyone.

## Lessons done on paper (step 6b)
Migration `0027`: `taught.paper` and `taught.online_from`, on the row a teacher's "Mark as taught" makes. Rules: `platform/auth/README.md`, "Taught and absent".

## "Don't count it" and its Undo (step 6b)
Migration `0029`: what a dismissal changed, kept so that Undo can put it back. `not_counted_kept` has one row for each student it changed something for: when they'd opened the lesson, when they were checked, and their row of `gap` for each topic that came off. `not_counted.do_now` is the lesson's Do Now from before, if a new one has been made since. They go with the dismissal, and a student's rows with the student.

Migration `0030` (J, 2 Jan 2027): `next_school_day(school, time)`, the midnight that starts the next day the school is open, which is when opening a dismissed lesson counts again; and `not_counted_kept.absence`, what the teacher had said about the student before saying something else since. Rules: `platform/auth/README.md`, "Taught and absent".

## Adding a table
1. Add a new migration file. Give the table `school_id text not null references schools (id) on delete cascade`.
2. Link to people with the school included: `foreign key (school_id, student_id) references students (school_id, id) on delete cascade` (classes, staff and notes the same way).
3. Call `select protect_school_table('your_table');` (school rules, grants and the company change log).
4. Add a `comment on table`: its source, what it serves, and its status.
5. Add rows to `scripts/seed.js` for both schools (and in `studentRows` if it has `student_id`).

The tests read the table list from the database, so a new table is checked automatically: a table missing any of the above makes them fail.

## Limits (for later steps)
- The database can't tell real server code from other code holding a `platform_app` login: such a login could still call `set_config` or `start_request` for any account. The guard is that only `platform/auth`'s wrapper calls `start_request`, with the account from a verified Firebase sign-in, and nothing else sets the school (step 3's tests). Keep the database logins in Secret Manager, given only to the functions that need them.
- The database separates schools, not people. Who may see what inside a school (a teacher's own classes, codes, groups, email) is checked by server code.
- Deleting a student or a school here removes their database rows only. Their Cloud Storage files and live-lesson data are deleted by the functions listed in `platform/auth/README.md`, "For later steps".
- Log clean-up (sign-ins, leaving lessons, errors) is recorded as a rule on the tables; the job comes later.
