# Platform server code (build steps 3 to 5)

Firebase Auth sign-in for the multi-school platform: student and parent codes, staff Google and Microsoft accounts, and
the company console's two-step sign-in. Decisions: `platform/DECISIONS.md`, 21 Dec 2026. The database side
(tables, limits, `start_request`) is in `platform/db` (migrations `0010`, `0011`).

Today's live sign-in (Code.gs) and the root `firebase.json` are untouched: this folder has its own `firebase.json`.

## Files
- `index.js`: the Cloud Functions (2nd gen, London):
  - `codeSignIn`: student and parent codes;
  - `beforeCreate`, `beforeSignIn`: Firebase's blocking checks for staff and company sign-ins;
  - `api`: example school-site requests;
  - `consoleApi`: an example console request, with its own database login;
  - `clearLiveLessons`: clears live data every night at midnight, UK time;
  - `removeLivePasses`: every minute, removes any live-lesson pass that should have gone (step 5; below);
  - `noticeTaughtLessons`: every minute, records lessons being taught now (step 5, part 2; below);
  - `saveMarking`: every minute, saves any marking on notepads that a teacher's page didn't (step 5, part 3c; below);
  - `saveBoards`: every minute, finishes saving shared boards that have ended; `clearSavedBoards`: every night, deletes those from the last school year (step 5, part 4d; below).
- `src/requests.js`: **the wrappers every later server function must use.**
  - `schoolRequest` checks the Firebase sign-in, then runs the handler in a transaction that starts with `start_request(account)`. The handler gets the school, role and person as `ctx`, and never a school from the request.
  - `consoleRequest` does the same for the console, and also needs the second step.
- `src/codeSignIn.js`, `src/staffCheck.js`: code sign-in, and the Google and Microsoft checks.
- `src/db.js`: the only place that opens database connections.
- `src/accounts.js`: deleting sign-in accounts along with the people they belong to.
- `src/examples.js`: step 3's example requests (`/api/me`, `/api/my-sign-ins`, `/api/report-error`, `/console/me`).
- `src/lessons.js`: saving and loading a lesson (step 4, part 1; below). `src/access.js`: which staff may act for a student.
- `src/handins.js`: handing in; `src/book.js`: the student's book; `src/results.js`: results and class figures, calculated as in Code.gs (step 4, part 2; below).
- `src/classes.js`: **which classes a student is in, and what applies to them in each.** Every request that needs a student's class, level or class settings uses it (below).
- `src/completion.js`: when a lesson counts as complete; `src/settings.js`: the settings chain for its numbers (step 4, part 3; below).
- `src/checks.js`: when work is checked for the strengths record and Mind the Gap; `src/reading.js`: how each question went; `src/strengths.js`, `src/gapRules.js` and `src/gap.js`: the two records; `src/gapMarking.js`: marking an answer; `src/due.js`: due dates (step 4, part 4; below).
- `src/tests.js`: a student's unit tests; `src/testViews.js`: what staff see of them; `src/testBuild.js`: picking the questions; `src/testMarking.js` and `src/testResults.js`: marking, and what the marks say (step 4, part 5; below).
- `src/doNow.js`: each class's Do Now; `src/doNowRules.js`: choosing its questions and the re-check cycle (step 4, part 6; below).
- `src/liveRules.js`: the live database's rules, written into `database.rules.json` by `npm run rules`; `src/live.js`: the only place that writes to it; `src/liveLessons.js`: opening and closing a lesson, and a student's last saved work for the Live class; `src/london.js`: midnight and school hours in UK time (step 5, parts 1 and 3; below).
- `src/taught.js`: when a lesson counts as taught; `src/attendance.js`: who was absent, and students who never opened a lesson (step 5, part 2; below).
- `src/boards.js`: saving, opening and deleting shared boards (step 5, part 4d; below).
- `src/marking.js`: teachers' marking on notepads, and ✓ and ✗ on exit tickets; `src/leaving.js`: leaving the lesson (step 5, part 3c; below).
- `src/home.js`: what the staff site's Home shows, and what its search looks through; `src/support.js`: "Students to support"; `src/notes.js`: which replies are new, and opening one (step 6b; below).
- `src/permissions.js`: who the school admin lets do what; `src/levels.js`: a class's level and each student's own (step 6c; below). The school's own settings are in `src/settings.js`.
- `src/files.js`: Cloud Storage, one folder per school. `storage.rules` closes it to everyone but server code.
- `public/index.html`: a plain test page that works on the emulator only. Its wording is a placeholder.
- `public/live.js`: joining a live lesson from a page, for the lesson pages to copy. `public/liveClass.js`: what the Live class shows, worked out from the live data (statuses, counts, alerts). `public/marking.js`: what a notepad's marking adds up to; `public/ink.js`: writing that travels and is drawn as it's written (step 5, part 4a; below). The server uses both. `public/liveScreens.js`: Live screens, the Grid and the notepads wall (part 4b; below). `public/liveBoards.js`: shared boards on a page, and `public/board.js`: their tools, layers and words (part 4c; below). `public/savedBoards.js`: boards that are kept, and drawing them; `public/showWork.js`: students' work on the board; `public/classAnswers.js`: the We do answers and multiple-choice votes (part 4d; below). `public/leaving.js`: noticing that a student has left.
- `test/`: the tests below.

## Classes and subjects
Decisions: `platform/DECISIONS.md`, "26 Dec 2026: subject-neutral platform".
- **A student can be in any number of classes, in any subject.** Never look for "the student's class". Ask `src/classes.js` for the class a lesson belongs to (`lessonClass`), every class they do it in (`lessonClasses`), or who is in a class (`peopleIn`, `namesIn`).
- **The class a lesson belongs to** is the one the student last opened it for, else one that has set it or been taught it, else the one they joined last. Its settings, Do Now and live lesson apply, and work is handed in to it. The rule is in the database (`lesson_classes`).
- **`cls` is optional when a student opens a lesson** (`/lesson/load`, `/live/open`). The page sends it when it knows, for example from a class's list of lessons. One they aren't in is as good as not sent.
- **Levels are for each subject** (`student_levels`). A topic's or a lesson's subject comes from `subject_for`, never from its id.
- **An id is only a name,** in one form for every subject: `MA-Y8-U5-L1`. The unit, its number, the lesson's place in it, the subject and the year are looked up (`lesson_info`).
- Every report on a class gives `cls` as `{ id, name, subject, keyStage, yearGroup, specification, tier, scienceRoute }`. `specification` is `{ id, examBoard, name, code }`, or null below GCSE. Two classes can share a name, so a list has to show the subject too.

## New lesson IDs
Decisions: `platform/DECISIONS.md`, "Lesson IDs". Built 27 Dec 2026. On the new platform, `U5-L1` is `MA-Y8-U5-L1`, a topic is `MA-Y8-U5-L1#1`, a unit is `MA-Y8-U5`, and a Do Now question is `MA-Y8-U5-L1|a0-green-1`. Nothing on today's site changes.
- `platform/db/lesson_ids.json` is the fixed list: today's name, then the new ID. The import, the loaders and the testing site all use it (`platform/db/README.md`, "Lesson IDs").
- `src/lessonIds.js` holds the form of an ID, and `lessonName`: what people see. **Replies carry the ID as data, never in words.** A screen that names a lesson (step 6) uses `lessonName`, with the numbers, year and title from `lesson_info`.
- The server refuses any ID that isn't in the new form, such as `U5-L1` (400 `lesson` or `unit`). Work saved under an old name would never be found again.

**What the lesson pages need** (lessons chat; for the new platform's pages, nothing on today's)
- **Send the new ID to the server** in place of `L.id`, in every request, and the new unit ID in place of `U5`. `platform/hosting/build_site.py` puts them on each page, straight after `<head>`:

| Tag | Example | On |
|---|---|---|
| `<meta name="lesson-version">` | `0212ade28206` | every page |
| `<meta name="lesson-id">` | `MA-Y8-U5-L1` | lessons |
| `<meta name="lesson-number">` | `1` | lessons |
| `<meta name="unit-id">` | `MA-Y8-U5` | lessons, unit tests, Mind the Gap |
| `<meta name="unit-number">` | `5` | the same |
| `<meta name="year-group">` | `8` | the same: the lesson's own year |

  With no `lesson-id`, the page isn't on the list yet: it can be looked at, but nothing can be saved.
- **Use the new ID wherever the page compares lessons,** such as `state.dnSet.lesson` in the Do Now.
- **Show "Unit 5, Lesson 1" alongside the lesson's title** wherever the page shows `L.id` today: about 19 places in `lesson.html`, including the browser tab, the first slide, the hand-in sheet and the printouts. Never show the full ID. A lesson that isn't from the class's own year shows its year as well: "Year 7, Unit 6, Lesson 1".
- **Never work anything out from an ID.** Today `UNIT` in `lesson.html` reads the unit from the start of it, so every new ID would give "Unit". `pid` in `home.js` drops the subject, so it would take `SCI-Y7-U6-L1` for maths's `Y7-U6-L1`. (Since 31 Dec 2026 it keeps Year 7 and Year 9 apart from Year 8.)
- **Link to lessons by the new address,** `/lessons/ma-y8-u5-l1`, and to a unit's questions by `/lessons/ma-y8-u5-test` and `/lessons/ma-y8-u5-gap`.
- **Before publishing a new lesson for the new platform,** ask for its line in `lesson_ids.json` (and, for a new unit, `units.json`). Until it has one, it can't be loaded, and the question loaders stop with a message naming it.
- **Correct 8 Do Now questions that name the wrong year's lesson,** one in each Unit 5 lesson (the Year 7 names, under "The strengths record", below). It doesn't hold up the import: no student's record holds them.
- **Don't change** file names, `L.id` in the lesson files, question IDs, or the topic names in `gapMap` and the banks. The platform's loaders change those as they read them.
- **Until the switch-over, don't publish another subject on today's site under a year, unit and lesson number that maths already uses.** For the reason above, its home page would mix the two up. Year 7 and Year 9 maths are fine, as `y7-u1-l1`.
- **Year 7 Do Now questions tagged "KS2 Year 6 …" come from no lesson,** so they must have no topic: leave their place in `gapMap.dn` empty (`null`).

## Saving and loading a lesson (step 4, part 1)
Every request carries the sign-in header (`Authorization: Bearer <token>`). No name, code or school is sent.

| Request | Who | Sends | Gets |
|---|---|---|---|
| `POST /api/lesson/load` | student | `lesson`, `cls` (optional: the class it's for) | `work` (`no`, `savedAt`, `version`, `state`, `whiteboard`) or null; `copy`: `latest` or `recovered`; `otherCopies`; `redo` (empty until step 9); `need` (below) |
| `POST /api/lesson/save` | student | `lesson`, `state`, `whiteboard`, `version`, `seen` (`tabs`, `questions`, `slides`), `base`, `page`, `seq` | `saved: true, no, need` or `saved: false, why, kept: true, newest`. For a "Live blocked" student also `live: { shown, now }` |
| `POST /api/lesson/copies` | staff | `student`, `lesson` | the saved copy and every kept one (no contents) |
| `POST /api/lesson/copy` | staff | `student`, `lesson`, `id` (none: the saved copy) | that copy's work, to look at |
| `POST /api/lesson/recover` | staff | `student`, `lesson`, `id` | that copy becomes the saved one |

- `base` is the save number the page loaded (`work.no`), then the `no` of each save. `page` is a random id made each time the page opens, and `seq` counts its saves.
- `why: "older"`: a newer copy was saved elsewhere. If the student has done more since that save was sent, the page saves again first (so the kept copy has everything), then loads the saved copy and says: "This lesson was saved on another device at [time], so you're seeing that copy. Your work from this page is safe: your teacher can get it back." When `copy` is `recovered`, the page says: "Your teacher brought back this copy of your work, from [time]." `why: "late"`: a slow save overtaken by the same page's next one; nothing to tell.
- Staff here means those who teach the student's class now, and the school admin, with the `bring-back` permission (on by default). Anyone else gets 403 `not-your-student`, or `not-allowed` if the permission is off. `/lesson/copy` without an `id` also works with `hand-in-for`.
- Any reply that isn't 200 means the work wasn't saved: the page keeps it and tries again.
- `version` comes from the page's `<meta name="lesson-version">`, which `platform/hosting/build_site.py` adds.
- Over 1 MB, the work goes to a file and the row holds its path. One request can carry at most 32 MB (Cloud Run's limit).

**When it's deployed:** the bucket must be in London (`europe-west2`); `FILES_BUCKET` names it if it isn't the project's default. A save that fails after its file is stored leaves that file behind; it goes with the student's other files.

## Handing in and the student's book (step 4, part 2)

| Request | Who | Sends | Gets |
|---|---|---|---|
| `POST /api/lesson/hand-in` | student | what a save sends, plus `id` and `chapter` (`unit`, `unitTitle`, `title`, `summary`, `html`, `stats`) | `handedIn: true, id, at, no` or `handedIn: false, why` |
| `POST /api/lesson/in-progress` | student | `lesson`, `version`, `base`, `page`, `chapter` | `kept: true` or `kept: false, why` |
| `POST /api/lesson/hand-in-for` | staff | `student`, `lesson`, `id`, `no`, `version`, `chapter` | `handedIn: true, id, at, no` or `handedIn: false, why` |
| `POST /api/book/lessons` | anyone who may read the book | `student` (staff only) | `rows`: every hand-in and in-progress lesson |
| `POST /api/book/unit` | same | `unit`, `student` (staff only) | Code.gs's `readBook` reply, without each page's `html`; plus `by`, `savedAt` and, for staff, `may` |
| `POST /api/book/page` | same | `id` | `html` of that hand-in |

- `id` is made when Hand in is pressed and sent again with every retry of that press.
- `why` for a student's hand-in:
  - `older`: newer work was saved elsewhere (`newest`). This page's work is kept as a backup. Show the newer copy with the same message as a refused save; the student presses Hand in again, with a new `id`.
  - `too-long`: the work is saved (`no`) but not handed in. Say: "Your work is saved, but it's too big to hand in. Please tell your teacher."
- `why` for a teacher's hand-in: `changed` (the student has saved since: open the saved work again) or `too-long`.
- A teacher's hand-in: get the work with `/lesson/copy`, draw the book page from it view-only, then send that page with the copy's `no`. Any answers in the request are ignored.
- **`html` comes from students' browsers. The books page must clean it and show it in a sandboxed frame, as today's does.** The server stores it as sent.
- One request or reply can carry at most 32 MB, so a unit's pages are fetched one at a time. A request over that gets 413 from Google before this code runs: show the "too big" message, but save the work on its own first.
- `api` runs with 1 GB of memory and 20 requests at a time, because of the size of book pages. These are first guesses, to be set by the load test (step 8).

**What the lesson and book pages need** (lessons chat)
- Lesson pages:
  - use these addresses with the sign-in header, and send no PDF;
  - send the same `id` on every retry;
  - send in-progress copies with `base` and `page`;
  - handle `older`, `too-long` and 413;
  - replace "Open your PDF" with a link to the student's book, and change the "Hand in and save as PDF" button to "Hand in";
  - add a view-only mode that draws the book page and results from saved work, for a teacher's hand-in. The live screens' mirror is close to this.
- The books page:
  - use these addresses, and fetch each page with `/book/page`;
  - show "handed in by [teacher]" when `by` is set;
  - add the PDF's table of every question and result to the printed copy;
  - keep today's cleaning and sandboxed frame.

## When a lesson counts as complete (step 4, part 3)
The rules are one table in `src/completion.js` (`NEEDED`), by type of section. Which questions are in which section comes from the lesson's catalogue entry (`lesson_versions.content.parts`), and the numbers are settings. No lesson has rules of its own.

| Request | Who | Sends | Gets |
|---|---|---|---|
| `POST /api/completion/student` | student, parent, or staff who may read their book | `lessons` (ids, up to 200), `student` (staff only) | for each lesson `status`, `completedAt`, `handedInAt`, `level` (theirs in its subject) and `cls` (the class whose settings were used), or null for a student with no level set there |
| `POST /api/completion/class` | the class's teachers, leaders, the school admin | `cls`, `lessons` | `status`, `completedAt` and `handedInAt` for every student in the class now, by this class's settings, and `counts` per lesson |
| `POST /api/completion/settings` | staff | `cls` (none: the school's own) | each setting: the value that applies and where it's from; the company's, school's and class's own, with who and when; `changes`; `may` |
| `POST /api/completion/settings/change` | the school admin; for a class, also its teachers with `set:completion` | `values` (`{ key: value }`, null to clear), `cls` | the same as `/completion/settings` |

- `need` (from loading and saving): `{ status, level, parts, passMark, completedAt }`, or null for a student with no level set. `parts` lists only what their level needs, as `{ type, colour, need, done, of }` with both L.O.s together; it's empty once complete. **Lesson pages show this and hold no rules of their own.**
- `status`: `not-started`, `incomplete`, `complete`, `excused`, `on-paper` (the class did it on paper, and this student hasn't completed it online), `not-set` (staff only), or `unknown`. `unknown` means the work can't be judged: its lesson version isn't in the catalogue yet, or it was imported from today's platform without the saved work.
- Settings: `doneGreen`, `doneYellow`, `doneRed` (the set numbers, 10 to 100), `doneExpectedRed` (true or false), `donePassMark` (0 to 100; 0 is off). `doneDoNow` and `level` are shown but can't be changed here (`level`: "The school admin", below).
- Every save counts the work section by section into `lesson_completion`, and judges it by the settings of each class the student does that lesson in. Each class's answer is kept (`lesson_completed`). A problem with the counting never stops a save: the company gets one error a day, and the lesson is counted again when its status is next read.
- **Code that changes a student's or class's level, or one of these settings, must call `settle`** for the students it affects. It judges their unfinished lessons by the new rules. Reading statuses also does it.
- **Code that saves a teacher's mark (step 9) must count the lesson again** (`whatsNeeded`), because a mark makes a question done.
- **Parents** get `{ lessons: { id: { status } } }` and nothing else. A lesson is null when their child has no level set in its subject.

**What the lesson pages need** (lessons chat)
- Show `need` from loading and saving, in place of the page's own `CAT_RULES`. Today the rules are copied in four places: `Code.gs`, `lesson.html`, `home.js` and `outstanding.js`.

## The strengths record, Mind the Gap and due dates (step 4, part 4)
Decisions: `platform/DECISIONS.md`, "How part 4 works". A topic is one L.O. of one lesson, such as `MA-Y8-U5-L8#1`.

| Request | Who | Sends | Gets |
|---|---|---|---|
| `POST /api/gap/list` | student, parent; staff who may read their book | `student` (staff only), `subject` (none: their first) | `subject`; `subjects`: each one they do, with its `level`, `off` and `total`; and for this one `level`, `off`, `total` still to clear, and `topics`, each with `why` it's there. Staff also get `hidden` (weak topics in units with no questions yet) |
| `POST /api/gap/next` | student | `topic`; or nothing, or `subject`, for a mixture of one subject's topics | the next question, **without its answers**. The same one again until it's answered |
| `POST /api/gap/answer` | student | `topic`, `question`, `answers` (one for each part) | `right`, the answers and method if it's wrong, `run`, `level`, `reached`, `cleared`, `status` |
| `POST /api/gap/remove` | student | `topic` | takes a cleared topic off the list |
| `POST /api/gap/class` | the class's teachers, leaders, the school admin | `cls` | each student's level and counts, in the class's subject |
| `POST /api/gap/level` | staff who teach them, the school admin | `students`, `level` (0 is off), `subject` (needed if any of them does more than one, or 400 `which-subject`) | the topics flagged while it was off, for each student |
| `POST /api/gap/flagged`, `/gap/flagged/add` | the same | `student`; `topics` to add | what was flagged while it was off |
| `POST /api/gap/settings`, `/gap/settings/change` | as the completion settings, with `set:gap` | `cls`, `values` (`gapF`, `gapStays`) | as the completion settings |
| `POST /api/strengths/student` | student, parent; staff who may read their book | `student` (staff only), `subject` (none: all), `evidence` | `subjects`, and each topic's `subject`, status and `label`, such as "Secure (Emerging)". Staff also get scores and history |
| `POST /api/strengths/class` | as `/gap/class` | `cls` | each student's topics, and how many are at each status |
| `POST /api/strengths/judge` | staff who teach them, the school admin | `student`, `topic`, `value` (`secure`, `needs` or null), `note` | the student's record |
| `POST /api/due/student` | student, parent; staff who may read their book | `lessons`, `student` (staff only) | each lesson's `{ at, kind }`: `set`, `automatic`, `own` (they opened it late), or null. If more than one of their classes has a date for it, that's the first of them, and `classes` has each one's |
| `POST /api/due/class`, `/due/change` | as `/gap/class`; to change, the class's teachers and the school admin | `cls`, `lessons`; `lesson`, `due` (a time, or null for none) | the class's dates. A lesson done on paper has none, and can't be given one (409 `on-paper`) |

- **Parents** see their child's list and statuses exactly as the child does, and can't change anything.
- `why` is a list of `{ why, lesson, at }`. The screen puts it into words, such as "wrong exit ticket, Unit 5, Lesson 3". `why` is one of: `exit-wrong`, `exit-missing`, `wrong-green`, `wrong-yellow`, `wrong-red`, `unfinished-green`, `unfinished-yellow`, `unfinished-red`, `donow:<lesson>` or `test:<id>`.
- **When work is checked:** at the hand-in or when the due date passes, whichever is first, then at every save. No job runs at the due date. The check is made, as at that moment, before the next save replaces the work and before anyone reads a list or a record.
- **`schools.due_checks_from` must be set at the switch-over.** While it's empty, no work is checked at a due date, only at a hand-in. Dates before it are never acted on.
- **After every publish,** run `platform/db/scripts/lesson_catalogue.js`, `gap_banks.js`, `test_banks.js` and `do_now_bank.js`. Work from a version that isn't in the catalogue is saved, and checked once the version is there. A unit's hidden topics appear once its questions are loaded.
- A problem while checking never stops a save. The company gets one error a day, and the work is checked again when the list or record is next read.
- Loading a lesson also gives `due`, and counts as opening it.
- **Code that saves a mark (step 9) or excuses a student (step 6) must empty `lesson_checks.save_no`** for that lesson. It's then checked again before anyone next reads the list or the record.
- **A student who never opened a lesson** can still be checked at its due date (step 5, part 2; below). Their `lesson_checks` row then has `counted_at`, and no `opened_at` until they open it.
- A unit test adds evidence (source `test`) and a `test:<id>` reason when it's handed in (part 5, below).

**What the lesson pages need** (lessons chat)
- Beside the due date: "Due [date]. Your work will be checked then, even if you haven't handed it in."
- An L.O. on each built-in Do Now question, in the lesson's `gapMap.dn`: `["U4-L12#1", 0]` (the topic by today's name, which the loader changes, then the kind of question, or -1). `#0` names no L.O., so a wrong answer can't send anyone or count in strengths. 11 of the 432 have one now.
- **Before that, the Year 7 names** (J, 25 Dec 2026; the number corrected 27 Dec 2026): 129 of the built-in Do Now questions come from Year 7 lessons. 8 of them have a Year 8 name, one in each Unit 5 lesson: "Y7 U6 L1 Algebraic expressions" is `U6-L1`, which is Year 8's "Parts and wholes". They need `Y7-U6-L1`. The other 121 have no name yet. Give those Year 7 names too, never Year 8 ones. Those topics stay hidden until they have Mind the Gap questions.

## Unit tests (step 4, part 5)
Decisions: `platform/DECISIONS.md`, "How part 5 works". All addresses start `/api/test`.

| Request | Who | Sends | Gets |
|---|---|---|---|
| `POST /units` | student | nothing | `minutes`, `calculatorChoice`, `restBreaks`, and each unit: `subject`, `name`, `lessons`, `attempts`, `best`, `latest`, `group`, `toClear` (topics in Mind the Gap), `open` (a test not finished) |
| `POST /start` | student | `unit`, `page`, `calculator` | the test: `test`, `questions` **without answers**, `answers`, `seconds`, `restBreaks` |
| `POST /save` | student | `test`, `page`, `no`, `answers`, `seconds`, `atLimit` | `state`, `saved`, `seconds` |
| `POST /leave` | student | `test`, `page`, `reason`, `answers`, `seconds`, `at` | `stopped` with `why`, or `paused` |
| `POST /carry-on` | student with rest breaks | `test`, `page` | the test, with what they'd answered |
| `POST /hand-in` | student | `test`, `page`, `answers`, `seconds`, `atLimit`, `at` | the marks: `score`, `outOf`, `atLimit`, `group`, `lessons`, and `questions` with what they put, what was right and how to do the wrong ones |
| `POST /planning`, `/planning/check` | student | `unit`, `last`; `question`, `answers`, `steps`, `show` | a question with its steps and one without; whether it's right |
| `POST /class` | the class's teachers, leaders, the school admin | `cls`, `unit` | each student's attempts, best, latest, group and topics to clear, and the class's figures |
| `POST /student` | staff who may read their book | `student`, `unit` | every test, newest first: finished, stopped (why, and how far) or open (when it started) |
| `POST /attempt` | the same | `test` | one test, question by question |

- `state` in a reply is `running`, `paused`, `finished`, `stopped` or `elsewhere` (another page has the test now, so this page must stop).
- `page` is a random id (16 to 64 letters, digits or dashes) the page makes for each test. Send the same one with every retry of `/start`: it gives the same test back.
- `no` counts the page's saves from 1, so one that arrives late is left out.
- `answers` is one list for each question, with one answer for each box: text, `true` or `false`, or the place in the options. `null` is a box they haven't touched.
- `seconds` is the page's own clock, without pauses. `atLimit` is `answers` as it was when 30 minutes were up.
- `at` is the device's time, only for something kept while offline.
- `reason` is `away`, `full-screen`, `narrow`, `closed` or `left`. The server puts it into today's words.
- Refusals: 409 `carry-on` (a paused test is waiting in this unit), 403 `no-rest-breaks`, 404 `no-unit` or `no-test`, and 409 with a state (that page's test is over: make a new `page`).
- **Staff replies never say a test is paused, or that a student has rest breaks.** Keep it that way: an open test only has `startedAt`.
- **A unit has a test** once its questions are loaded (`platform/db/scripts/test_banks.js`) and one of its lessons is on the student's page (the school's `lessons` setting, from today's Lessons tab).
- A test keeps its own copy of its questions, so publishing a unit again never changes one that's being taken.
- A problem with the records never stops a hand-in. The company gets one error a day, and it's tried again before anyone next reads either record.
- **At the switch-over,** the new sites must not publish the `-test` and `-gap` pages: they hold every answer.

**What the lessons chat needs to change**
- The Export's `properties.json` needs `LESSON_LINKS`, as one list with all its pieces joined (`LESSON_LINKS`, `LESSON_LINKS_1` and so on). J has agreed this.
- 821 test questions have no L.O. (52 kinds in Unit 5 and 2 in U7-L1), and the 30 in `j-U7L1-cross` name L.O.3 when U7-L1 has two. J has agreed these. `test_banks.js` lists what's left each time it runs.
- Unit 2's test has no questions with steps, so its students are always told "Not enough tests yet".
- The home page's test screens move to these requests:
  - start, save every few seconds and after each answer, leave, carry on and hand in as above; send `/leave` with `keepalive` so it goes as the page closes;
  - keep `test`, `page` and the answers on the computer until the hand-in is confirmed; if a test is still there when the page next opens, it was closed: send `/leave` with `closed`;
  - when offline, show J's message, keep the hand-in (or the leaving) with its `at`, and send it when the wifi is back;
  - `restBreaks` decides whether the warning says a test will stop or pause;
  - point "Revise first" to Mind the Gap, using `toClear`, and take the marking, the question banks and the "last time" lists out of the page.
- The staff page's Unit tests tab uses `/class`, `/student` and `/attempt`, with "topics still to clear" in place of "Mistakes revised", and "Started Tue 10:05, not finished" for an open test.

## Do Now for each class (step 4, part 6)
Decisions: `platform/DECISIONS.md`, "How part 6 works". A question is `MA-Y8-U5-L3|a0-green-1`: its lesson, then its id there.

| Request | Who | Sends | Gets |
|---|---|---|---|
| `POST /api/do-now` | student; the class's teachers, leaders, the school admin | `lesson`, `cls` (staff only) | `cls`, `made`, `mode`, `def` (the class's usual), and `qs`: for each of the four, `null` (the lesson's own question) or `{ src, why, tag, q, a, parts, graph, line }`, as today |
| `POST /api/do-now/change` | the class's teachers, the school admin | `cls`, `lesson`, `mode` (`spaced`, `mistakes`, `mix`, or null for the usual) | the new Do Now, as above |
| `POST /api/do-now/class` | the class's teachers, leaders, the school admin | `cls` | `mode`, `threshold`, `active`, `secured`, `done`, and `reteach`: `{ question, lesson, title, label, pct, shown, at }` |
| `POST /api/do-now/retaught` | the class's teachers, the school admin | `cls`, `question` | the class again. The question comes back as a check in a week |
| `POST /api/do-now/settings`, `/do-now/settings/change` | the same (leaders can look) | `cls`, `values` (`dnMode`, `dnThr`) | as the completion settings |

- **Whoever asks first makes it,** except a leader who doesn't teach the class. They get `made: null, qs: null` ("Not made yet") until somebody has. Then it's the same for everyone until a teacher switches it, whatever is published since. One made by mistake, on the day its lesson was marked "Don't count it" or before, isn't used after that day: whoever asks next makes a new one (J, 1 Jan 2027, D1).
- `made` is when it was made, in milliseconds. `/lesson/load` and `/lesson/save` give the class's current one as `doNow`. If it isn't the one the page is showing, the page asks `/do-now` again.
- **What each student answered is read from their saved work:** `state.dnSet`, as today's page keeps it (`lesson`, and each question's `src`), and `dn0` to `dn3`. A question only counts in the class's cycle, the strengths record or Mind the Gap as the question it was, not by its place.
- The class's cycle moves on when its next Our mistakes or Mix Do Now is made, as today.
- Misconception tags (provisional until step 9) are read and ticked off in one place each, both at the top of `doNow.js`.
- Parents don't get Do Nows. Their child's topics and statuses show what came of them.
- **A class that has the lesson open is told at once** when its teacher switches the Do Now (step 5, part 3b). If the live database can't be reached, a page finds out at its next save.
- **Step 6:** the screen for the settings and the Reteach list. "Not made yet" for leaders.
- **Step 10, the parallel run:** the nightly copy must not replace a Do Now or a place in the cycle that the new platform has made for the same class.

**What the lesson pages need** (lessons chat)
- Ask `/do-now` once the student has signed in, and show the lesson's own four until it answers.
- Compare `doNow` in every load and save with the `made` it's showing, in place of today's `dnv` check, and ask again if it's different. Clear the answers to questions that changed, as today.
- Keep `state.dnSet` in the saved work exactly as now.
- Stop sending `mtdone`: the server ticks off misconception tags itself.

## Live lessons: who gets in and who's here (step 5, part 1)
Decisions: `platform/DECISIONS.md`, "25 Dec 2026: build step 5".

| Request | Who | Sends | Gets |
|---|---|---|---|
| `POST /api/live/open` | student | `lesson`, `page` (a random id, new each time the page opens), `cls` (optional) | `live`: `{ database, path, until, me, speeds }`, or null with `why` (`no-class`, `unavailable`). Records "Opened lesson". A student in more than one class for the subject who hasn't said which gets `which-class` and `classes`; nothing is recorded until they do |
| `POST /api/live/open` | teachers, leaders, the school admin | `lesson`, `classes` (those picked; none: their own) | `live`: `{ database, until, me, speeds }`; `classes`: `{ id, name, subject, may, shown, path, students }`, where `may` is `run` or `view`; `viewers`: ids and names, for "Ms Reed is viewing" |
| `POST /api/live/close` | student | `lesson`, `page` | `closed`, `minutes`. Records "Closed lesson" |
| `POST /api/live/cant-connect` | student | `lesson` | `noted`. Their teachers see it in the Live view |
| `POST /api/live/cant-connect` | staff | `classes` | `students`: today's students who can't connect, for a teacher whose own page can't either |
| `/api/live/classes` | staff | | the classes they can pick |
| `POST /api/live/connection` | the school admin | nothing, or `worked` | `database`, and the `last` check |
| `/api/live/settings`, `POST /api/live/settings/change` | the school admin (the first: any staff) | `values: { leaderWalk, offtab }` | as the completion settings |

- **The live database's address and paths come from the server.** Pages never build them, so schools can be spread over several databases later.
- **The layout** is at the top of `src/liveRules.js`: `schools/<school>/<day>/live/<class>/<lesson>/`, with `here`, `doing`, `blocked`, `students`, `open`, `class`, `to`, `marking`, `viewing` and `screen`. Anything not named there is refused.
- **`shown: true`** means they don't teach that class: a leader on a learning walk, or the school admin. The page must put their id in `viewing` first (`public/live.js` does). Until it's there, the rules let them see and change nothing.
- **A pass is removed before the reply goes out** when a request changes someone's access. This happens in `schoolRequest`, for every POST, so step 6's screens have nothing to do for it.
- If the live database doesn't answer within 3 seconds, the server leaves it alone for 30 seconds, so saving and handing in aren't slowed.

**What the lesson pages need** (lessons chat; for the new platform's pages, nothing on today's)
- Use the platform's sign-in, not the anonymous one, and stop sending the teacher key.
- Use the `ks-learn-dev` settings. **The built pages point at `jw-maths-live`**, even when they're served from the new site.
- Join as `public/live.js` does: ask `/live/open`, use the database and path it gives, and say "here". Tell `/live/close` when the page closes.
- Send `/live/cant-connect` once if it can't connect after 15 seconds, and never repeat it.
- When it's cut off, ask `/live/open` once more. A student who has moved class is let into the new one.
- Use student ids, not names. The teacher's page gets the names from `/live/open`.
- On the teacher's page: a class picker that allows more than one, "Ms Reed is viewing", and which students can't connect.

## The Live class: seeing the class (step 5, part 3a)
Decisions: `platform/DECISIONS.md`, "How part 3 works" under build step 5. The controls (3b) and marking (3c) are below. The screens come in step 6.

| Request | Who | Sends | Gets |
|---|---|---|---|
| `POST /api/live/saved` | staff who may see that class's Live class | `cls`, `lesson`, `student`, and `notepad` for one place | the student's last saved work: `savedAt` (null if nothing is saved), and `work` (everything) or `notepad` |

- It's for a student whose page can't connect, and for a notepad or answers too long to send live. A leader, or the school admin in a class they don't teach, must be showing as viewing. The student's sign-in code is taken out of old saves.
- **`doing/<student>/<page>`** is a check-in: today's `payload()` without the name, class and answers. Only what has changed is sent. The rules check every field's kind and size, and refuse any other.
- **`here/<student>/<page>/at`** is the heartbeat, every 15 seconds as today. **For the load test (step 8):** that's 4 writes a minute for each student, plus their changes.
- **Answers** are `{ at, data }`, up to 95,000 characters, or `{ at, long: true }` over that. **Notepads** go as they're written (part 4a, below), with the same limit. The rules let staff read both one student at a time only.
- **`joinLive` does the work:** reconnecting, sending again what was missed, a student who moves class, and swapping between the live copy and the saved one. `liveClass.js` turns what it gives into cards and alerts. Both are tested, so copy them rather than writing them again.

**What the lesson pages need** (lessons chat; for the new platform's pages, nothing on today's)
- Student pages: give `joinLive` a `checkIn` function that returns what `payload()` returns now. Call `changed()` where the page calls `beatSoon()`, `answers(all)` when an answer changes, and `notepad(place, give, label)` where it sends a notepad (and the pen: part 4a, below).
- `give` returns the notepad as it's sent today, with `set`, but **not cut to 95,000 characters**. A cut one can't be opened.
- When `on("cant-connect")` is called, "Ask my teacher" tells the student to put their hand up.
- Teacher's page: use `studentsOf`, `countsOf` (with `blocked` for the "Live blocked" count), `alertsOf` and `viewersOf`. Open a student's work with `look()` (and `close()` it), or `notepads()`, and say "may be a little behind" when it comes back `saved`.
- **Escape everything that comes from a student's page before showing it.** It's text they could have changed.

## The Live class: the controls (step 5, part 3b)
Decisions: `platform/DECISIONS.md`, "How part 3 works" under build step 5.

There are no new requests: a teacher's page writes to the live database itself, and the rules decide. All of it is in `public/live.js`. (One reply has changed: `/lesson/save`, for a student whose page can't connect.)

| Control | On the teacher's page | Where it goes | What the student's page is told |
|---|---|---|---|
| Lock, or unlock | `lock(true, { cls, student })` | `class/lock`, or `to/<student>/lock` | `on("lock", true)` |
| Bring class | `bring({ sec, q, lab }, cls)` | `class/go` | `on("go", { sec, q, lab })` |
| Show an answer, or hide it | `show(question, true, cls)` | `class/shown/<question>` | `on("shown", { <question>: when })` |
| "On my way", and the ✕ | `onMyWay(alert)` | `to/<student>/seen` | `on("seen")` |
| Open their notepad on their screen | `openTheirs({ cls, student, k })` | `to/<student>/pad` | `on("notepad", { k })` |
| Do Now switched | `POST /api/do-now/change` | `class/doNow` (the server writes it) | `on("do-now", made)` |

- `cls` is one class or a list. Without it, a control goes to every class that's picked. With none picked, it goes to the one class with 3 or more students in the lesson.
- **"Which class?"** If no class has 3, or more than one does, the control fails with `why: "pick"` and `classes` (`[{ id, name }]`: all of theirs, or for unlock and hide those where it's on). Ask, then call it again with `cls`.
- **Each control arrives within a few seconds or not at all.** If it doesn't, it fails and `on("not-sent", { what, why, say })` is told. **Show `say`:** it's the message. `why` is `not-connected`, or `nobody` (several classes, none picked, and nobody in the lesson at all). A leader gets `view-only`, with no message, because they have no buttons.
- **Every control is sent with `pressed/<staff id>`,** the time it was pressed. The rules refuse one that's more than 6 seconds old, because a page that loses its connection sends what it was holding when it's back.
- For a Do Now switch that fails, `notSent("do-now")` in `liveClass.js` gives the same message.
- **A lock lasts 2½ minutes** unless a teacher's page keeps it going, which it does every minute. Once it has run out it can't be kept going, only locked again: the rules see to that. Bring class works for 90 seconds, and opening a notepad for 2 minutes. All as today.
- **When a shown answer ends** is `ends` (when school ends today) or `until` (midnight), both from `/live/open`. The rules accept no other time.
- `liveClass.js` has what the screens need: `locksOf`, `shownOf` and `answeredOf` (give it to `alertsOf`).
- **For step 6's screens:** `on("still-locked")` lists the classes that aren't picked any more and are still locked. Unlock one with `lock(false, { cls })`.

**What the lesson pages need** (lessons chat; for the new platform's pages, nothing on today's)
- Student pages: give `joinLive` a `kept` that reads and writes the saved work (`state`). It keeps `goSeen` and `npPull` there, as today, so a refresh doesn't repeat anything.
- `on("lock")`: today's frosted glass. `on("go")`: `ccGoHere`. `on("notepad")`: `npPulled`. `on("seen")`: set `state.help.seen` and redraw the pill. `on("do-now")`: `DNSET.load()` if it isn't the one that's showing.
- **`on("shown")`: `applyReveals`, always, including the first time, when it's empty.** The first one clears what was in the saved work, so that a student who opens the lesson in the evening doesn't see a morning's answers. **Call `joinLive` before drawing the questions,** or the old answers show for a moment.
- **After every save, call `joined.fromSave(reply)`.** For a student who's "Live blocked", the reply has `live: { shown, marking, now }`: the answers shown to their class, and any new marking. For anyone else it does nothing.
- The names stay as today: a question's own id, `L` and the id for voting that's closed, `W` and the key for a We do answer.
- Teacher's lesson page: join with `view: false` for the buttons on the slides, and give it a `kept` in `sessionStorage`, so a class that's still locked is remembered after a refresh.

## Marking on notepads, and leaving the lesson (step 5, part 3c)
Decisions: `platform/DECISIONS.md`, "Part 3c".

| Request | Who | Sends | Gets |
|---|---|---|---|
| `POST /api/marking/save` | staff with the controls for that class | `cls`, `lesson`, `student` | `saved`: how many. The server reads the marking from the live database itself |
| `/api/marking/saved` | staff who may see that class's Live class | `cls`, `lesson`, `student`, and `notepad` for one | `marking`: `{ <notepad>: { <staff id>: { ink, mark, label } } }`, and `names` |
| `/api/book/marking` | whoever may read the student's book | `lesson`, and `student` for staff | `pages`: each marked notepad, `{ place, label, pad, marking }`, and `names` for staff. `/api/book/unit` says which lessons have any (`marked`) |
| `POST /api/lesson/left` | student | `lesson`, `cls` (optional), `clock` (this computer's time now), `away`: the trips | `done`: the ids of those the page can forget |
| `/api/lesson/left/list` | staff | `cls`, `student`, `lesson`, `since` (all optional) | `on`, `rows` as today's `offRows`, `more` |

`/lesson/load` also gives `marking` and `leaving`; `/lesson/save` gives `leaving`.

**How marking is saved**
- The teacher's page writes to `marking/<student>/<notepad>/<staff id>` in the live lesson as they write (part 4a, below), and to `unsaved/...` in the same write, every time. **The rules refuse one without the other,** so nothing can be written that isn't on the list of what's still to save.
- About 2 seconds later, or at once for ✓, ✗ and Finished, the page asks for it to be saved. Every minute `saveMarking` saves whatever is still on the list. It comes off only once it's in PostgreSQL, and only if nothing has been written on it since.
- **At midnight** anything still on the list is copied to `kept/...` before the day is cleared. `saveMarking` saves it from there when the database is back.
- An older copy never replaces a newer one. For ✓ and ✗ the time is when it was pressed; for writing, when it arrived.
- **A ✓ or ✗ becomes the row in `marks`** (`settleVerdict`): the one pressed last, of those not rubbed out. If the lesson hasn't been checked yet, only that question counts now (`afterMark` in `checks.js`).
- **A mark that's changed or rubbed out always has its effect undone:**
  - *Strengths:* from a topic's first ✓ or ✗, its `state` in `mastery` keeps `was`: the record before it, and everything counted since. Changing the mark plays those again without it (`remark` in `strengths.js`). Anything that adds to a topic's record must go through `addAll` or `addClear`, or it would be lost then.
  - *Mind the Gap:* `state.marks` in `gap` keeps how the row stood each time a mark changed it (`markChanged` in `gapRules.js`).
  - *Completion:* `uncomplete` in `completion.js` takes back a completion that the mark alone made.

**What the lesson pages need** (lessons chat; for the new platform's pages, nothing on today's)
- Student pages: `on("marking", { place, label, fb })` is today's `got()`: put `fb` in `state.npFb[place]`. It has the ✓ or ✗ stamp on it, so `exVerdict` works as now. Call `joined.fromLoad(reply)` after loading, and send `marked: joined.marked()` with every save.
- Stop sending the marking anywhere else (`fb`, `rtFb`, `pullFeedback`), and stop making the PDF.
- Teacher's page: `joined.mark({ cls, student, notepad, label }, tell)` replaces `npTeacherOne`'s sending and `openExitMark`'s. Draw `others` as they are, and let the pen and the rubber change only `mine`. Show `say`, with an icon beside it in place of today's dot and tick. If `write()` gives `false`, undo that stroke.
- `verdict("wrong")` fails with `why: "not-handed-in"` and `say`, the question to ask. If the answer is yes, call it again with `{ anyway: true }`.
- **Leaving:** use `watchLeaving` in `public/leaving.js` in place of `OFF`. Give it every reply to load and save (`heed`). While `on(true)`, show `NOTICE` on the lesson.
- **For step 6's screens:** the switch (`offtab`, in `/live/settings`) and the list. `lid` is shown apart and not counted, as today.

## Writing as it's written (step 5, part 4a)
Decisions: `platform/DECISIONS.md`, "Pen strokes use two speeds" and "How part 4a works". Notepads, marking and Live screens (4b, below) use it. So do shared boards (4c, below).

- **Two speeds,** from `/live/open` as `speeds: { near, far }`, in milliseconds. `near` is 125 (8 a second), for what somebody is watching. `far` is 1,500, for everything else. They come from `schools.live_near` and `live_every_ms` (migration `0024`), which only the company console can change: 4 to 10 a second, and every 1 to 3 seconds.
- **While a teacher has a student's notepad open,** their page says so in `open/<student>/<staff>/<look>`. The student's page then sends that notepad near real time, starting with whatever it hadn't sent. The entry goes when the notepad is closed or the teacher's page drops, and runs out after 2½ minutes if neither is noticed.
- **While nobody has it open,** a notepad goes 1.8 seconds after the student stops, as today.
- **Marking always goes near real time,** because the teacher has the notepad open.
- **What's sent** (`public/ink.js`): the whole page once, then pieces holding only what's new. The top of that file has the format. A piece carries the time of each point. It names the page it adds to, and the rules refuse it on any other.
- **If a piece is refused,** the whole page goes next. Two pages of one student's with the same notepad open put themselves right this way.
- **Drawing it:** strokes are played back at the speed they were written, about a quarter of a second behind. Nothing is guessed. After a break in the wifi, what's missing is drawn at once.
- **Joining late or reconnecting** gives the page as it is now, with the stroke being drawn so far, and then what follows.
- **The server** puts the pieces together (`inOne` in `src/live.js`) before it saves marking, so what's in PostgreSQL is the same as before.

**What the lesson pages need** (lessons chat; for the new platform's pages, nothing on today's)
- Student pages:
  - call `notepad(place, give, label)` **when a notepad is opened** as well as after each change, or a teacher who opens it won't see the strokes as they're drawn;
  - where `RTS.stroke(key, cur)` is now, call `pen(key, cur)`, and `pen(key)` when the pen lifts. Do that in the same go as adding the stroke and calling `notepad()`;
  - while a notepad is open, `const theirs = joined.writingOn(place)`, and draw what `theirs.frame(performance.now())` gives. `close()` it with the notepad. `on("marking")` still comes, once each stroke is finished: it's what goes in `state.npFb`.
- Teacher's page:
  - `look()` gives `{ frame, close }`. Draw the student's page from `frame()`. `tell` still comes, once each stroke is finished;
  - `mark()` also gives `pen(line)`, used in the same way, and `frame()` for what other teachers write.
- **Drawing with `frame()`:** call it on each frame of the screen. `changed: "all"` means clear and draw everything (`page` or `s` and `w`, then the line being drawn). `"ink"` means draw only `fresh` on top. `null` means nothing. Don't change what it gives.
- Take out today's Smoothness settings, pen buffer and catching-up code for notepads: this replaces them.

## Live screens, the Grid and the notepads wall (step 5, part 4b)
Decisions: `platform/DECISIONS.md`, "Decided for part 4" and "How part 4b works".

- **While a teacher has Live screens or the notepads wall open,** their page says so in `wall/<staff>/<look>`: `{ what: "screens" or "notepads", at }`. Every student in the class reads it, and starts sending. It's said again every minute, goes when it's closed or the page drops, and runs out after 2½ minutes.
- **A student's screen** is in `students/<student>/screen/<page>`, written as a notepad is (part 4a). It holds where they are, their whiteboard tab, and the work the lesson is drawn from. It's there only while someone has Live screens open. **Never in it:** their name, class, sign-in code, and pictures of boards. Notepads stay in their own places, so none of them goes twice.
- **How often:** every 1.5 seconds, with the screen and any notepad in one write. One student opened large is said in `open/<student>/<staff>/<look>` as `{ screen: true, at }`, and goes 8 times a second.
- **Scrolling** is noted at most every 50 ms, sent with its times, and played back at the student's own speed: about 1.7 seconds behind in a thumbnail, a quarter of a second when opened large.
- **"Still here"** (`on`) is sent every 1.5 seconds if there's nothing else to say.
- **Over 95,000 characters:** where they are still goes, and the teacher's page shows their last saved work with it. It tries again every 15 seconds.
- **Who can read a screen:** the student, the class's teachers, and a leader or school admin while they're shown as viewing. Only the student can write it.

**What the lesson pages need** (lessons chat; for the new platform's pages, nothing on today's)
- Student pages:
  - once the lesson is drawn, call `joined.screen({ view, work, board })`, three functions. `view` gives what `MIRRORSEND.view()` does, with `a` from `anchor()` and `y` added to it (how far they'd scrolled when it was measured), and `wbw`, `wbh`. `work` gives `state`. `board` gives `WB`;
  - call `moved()` when they scroll, resize, change section, open or close a notepad, scroll in one, or switch away and back. It's cheap: call it on every event;
  - call `worked()` where `stateChanged()` is, and after the whiteboard changes;
  - on the whiteboard tab, call `drawing(cur)` where `RTS.wbCur(cur)` is, and `drawing()` when the pen lifts.
- Teacher's page, Live screens:
  - `const w = joined.screens(tell)` when it opens, and `w.close()` when it closes. The students, their names and their statuses come from `studentsOf`, as in the Live class;
  - on each frame of the screen, and only for the tiles in view, draw what `w.frame({ cls, student }, performance.now())` gives. Draw the lesson again only when `work` or `pads` is a different object. Otherwise just move it. `placer()` says how far, so that both pages line up;
  - `w.large({ cls, student })` when one is opened, for previous and next too, and `w.large()` for all of them;
  - `w.marker(...)`: 1 is "Catching up", 2 is "Not responding". `connecting()` gives the bar and its words, and `awayOf()` the words over a student who's away;
  - moving pictures stand still in the thumbnails and run when a student is opened large. Explore, games and drawing are redrawn when the student moves to them, as today;
  - take out the Smoothness panel, the "Live drawing (new)" tick box, the old version that used Apps Script, and today's pen buffer and scroll glide.
- The Grid: `gridOf(students, { sort })`, `questionOf(question, students)`, then `wrongAnswers(...)` with what `joined.theirAnswers(those still wrong)` gives. No tagging of wrong answers yet (step 9).
- The notepads wall: `joined.notepadsWall(tell)`, `wallOf(students, joined.now())` for the tiles, and `removedOf(page)` for the count of removed writing. A click opens the notepad with `look()` and `mark()`, as in part 4a.
- Everything a student's page sends could have been changed by them. `frame()` keeps the numbers within reason. **Escape the words, clean a question they had (`q`) with `anbClean()`, and draw a notepad's pictures only as images,** all as today.

## Shared boards (step 5, part 4c)
Decisions: `platform/DECISIONS.md`, "Decided for part 4" and "How part 4c works". The format of a board and all its places are at the top of `src/liveRules.js`. How a page uses one is at the top of `public/liveBoards.js`.

- **A board** is in `boards/<lesson>/<board>`, beside the classes and not inside one, because students from up to 4 classes can be on it. `cls` names them, and the rules check each one.
- **Everyone writes in their own place:** a teacher for everyone (`t`), a teacher on one student's board (`p`), a student on their own (`s`), and a student who's called to the board (`c`). Each is written as a notepad is (part 4a). A teacher's grids, tables and paper are with their `t`.
- **Who can read what:** everyone on the board reads `t` and `c`. A student reads their own `s` and `p`, and everyone's `s` only while the mode is "Work together". The classes' staff read all of it, and a leader or school admin while they're shown as viewing. Nobody can list the boards in a lesson.
- **Who can write:** a student in their own `s` while they're on it, and in `c` only while they're called up. A teacher needs the controls for **all** of its classes. Nobody can write once it has ended.
- **Starting, closing, adding, taking off, calling up, clearing and changing the mode are controls** (part 3b): each arrives within 6 seconds of being pressed or not at all.
- **A student's page finds its board** from `class/board` or `to/<student>/board`. The newest counts. On a board for the whole class, a student who opens the lesson late puts themselves on it, unless they were taken off.
- **How often:** `everyOf` in `public/liveBoards.js`. Students share 20 a second where everyone sees the writing (`sharing` in `public/board.js`).
- **"Still here"** goes every 1.5 seconds if there's nothing else to say: a teacher's always, a student's only while a teacher has the board on their screen.
- **When it ends** its writing stays until midnight, so it can still be saved (part 4d, below). `deleteStudentLive` takes a deleted student's off every board.

**What the lesson pages need** (lessons chat; for the new platform's pages, nothing on today's)
- **Take out today's engine** (`SBOARD`, the teacher's board, its fallback on Apps Script). Keep the look of it: the toolbar, the panel at the side and the pop-ups. All the words come from `board.js`, with Lucide icons beside them.
- Student pages:
  - on `on("board", B)`, open it over the lesson with `B.is.heading`; `on("board", null)`: close it. `on("board-is", is)`: the heading, `say`, `lagSay` and `up` may have changed;
  - on each frame of the screen, draw what `B.frame(performance.now())` gives: the paper, the grids and tables (`objectSVG`), then each layer's strokes. `changed` works as for a notepad;
  - call `B.pen(cur)` each time the pen moves. When it lifts, in one go: `B.pen()`, then `B.write([...B.strokes(), cur])`. **Ask for `B.strokes()` again each time:** a student who's called up is on another layer;
  - for undo, keep `{ layer: B.layer(), strokes: B.strokes() }` before each change (`history()` holds 50), and put one back with `B.write(strokes, layer)`;
  - Close calls `B.shut()`, and Open it calls `B.shut(false)`. Use the words in `OPEN`.
- Teacher's page:
  - `startBoard({ students, mode, bg, title }, tell)`. With no students it's for the whole class: the Whiteboard button on a slide. Ask first if `myBoard()` gives one (`askTo.start`). `pickFrom` gives who can be chosen;
  - after a refresh, `boardsOf(value, me)` finds an open one, and `openBoard(id, tell)` goes back to it;
  - side panel: draw `B.tile(id)` for each of `B.tiles()`, at most twice a second. `B.view(id)` opens one, `B.penOn()` says whose board the pen writes on, and `viewLine(B.is)` gives the line and its buttons;
  - grids, tables and paper: `B.objects(list)` with `added`, `dragged`, `gridFrom` and `tableFrom`; `B.paper(kind)`;
  - call `B.hide()` when the teacher goes back to the Live class and leaves the board open, and `B.hide(false)` when they return. Students' pages send less while it's hidden;
  - **close Live screens and the notepads wall while a board covers them,** and open them again afterwards, or every student's page sends both;
  - `B.is.may` is "view" for a leader, and for a teacher who doesn't have all of its classes: show no tools.
- Boards in a student's work and book: part 4d, below. Don't carry today's pictures over.

## Saved boards, and showing a student's work (step 5, part 4d)
Decisions: `platform/DECISIONS.md`, "Decided for part 4" (5, 6 and 10) and "How part 4d works". Server: `src/boards.js`. Pages: `public/savedBoards.js`, `public/showWork.js` and `public/classAnswers.js`.

| Request | Who | Sends | Gets |
|---|---|---|---|
| `POST /api/board/save` | staff who teach one of its classes | `lesson`, `board`, `auto` (the page is saving all of theirs) | `saved`: the classes. The server reads the board from the live database itself. 409 `gone`, `empty` or `one-student` |
| `/api/board/saved` | the class's students and teachers | `lesson` | `boards`: `id`, `board`, `title`, `slide`, `mode`, `at`. Staff also get `cls`, `clsName`, `empty`, and `always` |
| `/api/board/open` | the same | `id` | `board`, and `layers`: each person's writing, bottom to top, without saying whose. 404 `gone` for anybody else, and once it's deleted |
| `POST /api/board/delete` | staff who teach the class | `id` | deletes that class's copy |
| `POST /api/board/always` | staff | `on` | saves every board they start, or stops |

`/live/open` also gives `savedBoards`, so a page has the list at once, even if it can't connect live.

- **What's saved** is the teacher's own screen: their writing, grids, tables and paper, what a student wrote when they were called up, and everyone's writing in "Work together". Not what a teacher wrote on one student's board.
- **Saved while it's open:** the board goes on a list in the live database (`tosave`), and `saveBoards` saves it again once it has ended, or once no teacher has it open. Anything still on the list at midnight is copied to `keptboards` before the day is cleared. No browser can read or write either.
- **Pages hear about it** through `class/saved` in the live lesson, then ask for the list again. A class's pages ask over 1.5 seconds, not all at once.
- **A board for one student** is marked `one`. It can't be saved for the class. Adding a second student takes the mark off.

**What the lesson pages need** (lessons chat; for the new platform's pages, nothing on today's)
- Student pages:
  - `on("board-book", copy)`: `state.boards = keepBoard(state.boards, copy)`, and save if it changed. It replaces today's picture of the board;
  - `on("saved-boards", { boards })`: show them in the lesson. `joined.savedBoard(id)` gives what to draw, as `B.frame()` does for a live board;
  - in the book, `bookBoards(state.boards, joined.savedBoards().boards)` gives each board, its part of the lesson, the student's own copy and the teacher's. Draw the student's own with `boardSVG(ownScene(copy))`. A copy with `img` is from today's platform: show the picture;
  - **never put a saved board's contents in a hand-in or the book's HTML.** Load it each time, because it goes when a teacher deletes it.
- Teacher's page: "Save this board" (`B.save()`, while `B.is.canSave`), "Saved" (`B.is.saved`), the switch (`alwaysSave`), and in the Live class `boardsToday()` with `saveBoard(id)`, and `deleteSaved(id)`. The words are in `SAVING`. A request that fails has its words in `say`.
- **Students' work on the board:** `showWork(...)` gives everything on it; the page draws it. For the notepads and the questions, open Live screens' `frame()` for each student, and `theirAnswers()` for the answers. Question HTML from a student's page goes through `cleanQuestion`, which `showWork` does by itself.
- **The We do answers and the multiple-choice votes:** `weDo`, `workingOf`, `votes` and `verdict`, from the students `studentsOf` gives.
  - A We do answer goes in the check-in as `wd[key] = [first answer, when, [[later answer, when]…]]`, as today, and its working in the notepads `key~s1`, `key~s2` and so on.
  - "Write on it" (`joined.mark`) shows only while the name does.

## Taught and absent (step 5, part 2)
Decisions: `platform/DECISIONS.md`, "How part 2 works" under build step 5. The screens and their wording come later (step 6).

| Request | Who | Sends | Gets |
|---|---|---|---|
| `POST /api/taught/class` | the class's teachers, leaders, the school admin | `cls` | `asks`: the taught lessons the teacher still has to answer for, each with `lesson`, `title`, `taughtAt`, `due` and the `students` who never opened it (none for a lesson with only a "Mark as taught" tap); `may`: whether they can mark |
| `POST /api/taught/lesson` | the same | `cls`, `lesson` | `taught` (`{ at, how }` or null), `paper` (it was done on paper), `undo` (the tap is the only sign it was taught, or made a dismissed lesson count again), `dismissedAt` (when "Don't count it" was pressed, if it can be undone; or null), `due`, and `students`: everyone who hasn't opened it or has a mark, with `mark` (`absent`, `here` or null), `openedAt` and `ask` |
| `POST /api/taught/absent` | the class's teachers, the school admin | `cls`, `lesson`, `marks`: `{ <student id>: "absent" or "here" }` | as `/taught/lesson` |
| `POST /api/taught/button` ("Mark as taught") | the same | `cls`, `lesson`, `taught` (true, or false to take the tap back), `paper` (true for "Done on paper"; false, or left out, for "Hand in online") | as `/taught/lesson` |
| `POST /api/taught/dont-count` ("Don't count it"; no page uses it yet) | the same | `cls`, `lesson`, `dismissed` (true, or false for its Undo) | as `/taught/lesson`. Refuses with 409: `not-taught` and `set` (it's only for a lesson that counted by itself), and `taught-since` (an Undo once "Mark as taught" has been pressed: take that back first) |

- **`noticeTaught` runs once a minute.** It asks the database which schools have students in lessons today, then looks at one school at a time. It reads who's there from the live database, never from what a page tells the server.
- **`how`** is `live` (noticed), `button` or `handed`. A lesson can have more than one, and is due from the first. Where `button` is the only one, the teacher isn't asked about anybody. Only `live` and `button` count for the Do Now, as today's live lessons do.
- **On paper** (J, 31 Dec 2026; migration `0027`) is the teacher's word, so it wins over the other signs. `classDates` in `src/due.js` gives the lesson no date for that class, so everything that reads a date follows: nobody is missing it, asked about or checked. Changed back to online, it has its date again, or 8am the next Monday if that passed in between.
- **A lesson marked "Don't count it"** (`not_counted`) isn't taught, and what had said it was is passed over (J, 1 Jan 2027). It counts as taught again when "Mark as taught" is pressed, from then; or when it's noticed live on a later London day than it was dismissed (`DISMISSED_TODAY` stops it before that). Or a teacher sets it, and then it's like any set lesson not taught yet: it counts from when it's noticed live, that day too, or handed in by more than half the class. `OVERTAKEN` in `src/due.js` is that list.
  - **Anything that says when a class did a lesson must ask `COUNTS` of each row** (`src/due.js`). `NOT_TAUGHT_SINCE` is a lesson that nothing counts for yet. The Do Now uses both, whatever work was left from the mistake, and while nothing counts it leaves the lesson out, on purpose unlike today's `Code.gs` (D4).
  - The `not_counted` row is kept, so taking "Mark as taught" back needs nothing more. **The times are what decide, so anything that writes `not_counted`, `taught` or `set_lessons` must use the server's time.**
  - For a lesson that had already been set when it was pressed, it does nothing.
- **Its Undo** (`src/dontCount.js`, migrations `0029` and `0030`) deletes the row and puts back what it changed. It's there until "Mark as taught" is pressed (`pressedSince` in `src/due.js`), even if the lesson has been noticed again since (J, 2 Jan 2027). Then it first takes away what came of that: the rows of `taught`, the checks and topics, and what was said about who was there. **So anything new that overwrites something because of a dismissal must keep the old one first,** as `keepFirst` and `keepAll` in `src/checks.js` do (in `not_counted_kept`) and `keepOld` in `src/doNow.js` (in `not_counted.do_now`). Only the first is kept. The lesson's old Do Now goes back only if nobody in the class has answered the one it has now: `isAnswered` in `src/doNow.js` looks for an answer to one of its questions, in `lesson_checks.answered`, first saved since it was made. A topic nothing has happened to since goes back exactly as it was; otherwise `putBackDismissed` in `src/gapRules.js` joins the two.
- **What came of a lesson before it was dismissed was the mistake** (J, 1 Jan 2027, D1 to D3). `DISMISSED_AT` and `IS_DISMISSED` in `src/due.js` say when a class last dismissed a lesson and whether it still is; `dismissals` says the same for students. **Anything new that reads `opened_at`, `counted_at` or an absence mark must pass over what's from before it:** ask `openedBy` or `thereSince`, or compare an absence mark with `DISMISSED_AT` and an opening with `OPENS_FROM`. That's later: the next school day (`next_school_day`, migration `0030`, which must agree with `src/london.js`), or when the lesson was set or marked as taught, if that was sooner (J, 2 Jan 2027). A student who had handed it in or finished it (`DONE_AT`) counts as there, from before the lesson was taught, so their work is checked at the class's own deadline. The rows themselves are kept, and replaced when the student opens the lesson again or is counted as having.
  - `settleChecks` takes the lesson's topics off Mind the Gap (`setAside` in `src/checks.js`, `takeOffDismissed` in `src/gapRules.js`) when the lists are next read, like every due-date check. So no request has to do it, and Undo needs nothing of its own. A topic with an answered question since it went on the list (`s.from` in its state) stays.
- **A live screen** is `screen/<staff id>/<page>` in the live database. The rules let only the class's own teachers write it, and `public/live.js` does it for them. **So a teacher's page must join only to show a live screen,** or with `view: false` for the lesson's own buttons, which doesn't say one is open.
- **Nobody is checked for a lesson they never opened, except** (`countNeverOpened`): marked Here for a taught lesson; or homework past its due date, if they aren't marked absent and were in the class when it was set. It's done when the work is next read, like every due-date check, so no job runs.
- "Never opened" also means no saved work, no hand-in and no "Opened lesson", so imported work counts as opened.
- `hours` (school hours) is a school setting: `{ "1": ["08:30", "15:30"], … }`, 1 is Monday, and a day with nothing in it is closed. A screen to change it comes in step 6.

## Run the tests
Needs Node 22, Java 25 (for the Storage and Realtime Database emulators) and a local PostgreSQL 16, as in `platform/db/README.md`.

```bash
npm install
```

```bash
DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres npm test
```

```bash
DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres npm run smoke
```

- `npm test` starts the Auth, Storage and Realtime Database emulators (project `demo-succeeded`, which can never reach real Firebase) and a fresh local database for each file. The emulator calls the sign-in checks on a test server that runs the same handlers `index.js` deploys.
- `npm run smoke` runs `index.js` itself in the Firebase Functions and Hosting emulators, and drives the test page in a browser. It writes `.secret.local` (git-ignored) with the local test database logins, and removes it afterwards.

## What the tests prove
- **Any number of classes, in any subject** (`classes.test.js`): a student in 8X2, a maths group and a science class also called 8X2.
  - Each class keeps its own due date, settings, Do Now, "taught" and live view. The same work can be complete for one class and not the other.
  - What a student does for the maths group shows to their 8X2 teacher too: a lesson they've finished is never "Not started" there, and the teacher isn't asked why they never opened it.
  - Levels, Mind the Gap, strengths, unit tests and the book are kept apart by subject.
  - The live lesson asks which class only when it could be more than one. The student's pass covers only the classes they've opened a lesson for, and goes when they leave one.
  - Moving from a Higher class to a Foundation one changes nothing they've done.
  - Ids like `MA-Y8-U5-L1` and `SCI-Y7-U6-L1` work everywhere, and today's names (`U5-L1`) are refused.
- **The school comes from the account, never the request** (`requests.test.js`).
  - A student, parent or staff member of one school names another school, student or role in the body, the query and the headers.
  - Every query still runs with their own school and account, and a write lands in their own school.
  - A request with no sign-in, a bad one, one from another project or an expired one is refused before any transaction.
  - So is a signed-in account the database doesn't know.
  - A check of the source code: nothing but the wrapper sets the school, and only `src/db.js` connects.
- **Codes** (`code_sign_in.test.js`).
  - The code alone finds the school. Case and spaces are forgiven.
  - School off, student left, or parent access off: refused.
  - Device waits, device locks and network locks answer 429 with Retry-After. A company-cleared lock lets the device in again. A known device gets past its network's lock.
  - A busy network slows every try by 5 seconds.
  - The logged network is the address Google's front end added, not what the client wrote.
  - The typed code is never stored.
- **Staff, Google and Microsoft alike** (`staff_sign_in.test.js`).
  - The right email from a personal account, another school or another organisation: refused, and no account is made.
  - An email at the school's own domain with no staff row: refused.
  - The right person: signed in, and tied to that account.
  - Once tied, another account with the same email is refused, through either provider, and the tie holds even if Firebase's one-account-per-email setting were off.
  - Refused: inactive staff, a school that's off, a school that drops the provider, unverified Google emails, two rows with one email, and password sign-ups. An anonymous account gets nothing.
- **Company console** (`console.test.js`).
  - The company account signs in.
  - School sites refuse it.
  - The console refuses it without the second step, and lets it in with one.
  - The deployed settings count only an authenticator app.
  - Staff and code sign-ins are refused.
  - 30 minutes idle signs it out.
- **Saving and loading** (`lessons.test.js`).
  - An older save never replaces a newer one. It is kept, staff can bring it back, and the copy it replaces is kept too.
  - Eight devices saving at the same instant: one is saved, seven are kept.
  - Eight random runs of devices opening, saving, retrying, losing replies and arriving late, with staff recovering copies: every piece of work the server received is still there.
  - A page that never loaded the saved work can't blank it. A failed file store leaves the last save untouched.
  - Another student, school, class, parent or leader can't reach the work. Files can't be opened directly.
  - Deleting a student or a school removes their files and nobody else's.
- **Handing in and the book** (`handins.test.js`).
  - A retry counts once, one after another or six at the same instant. A whole class of ten hands in at once, each with a retry: ten hand-ins.
  - From an older copy: not handed in, and the work is kept. Too long: not handed in, never cut, and the work is saved.
  - A teacher's hand-in stores the server's own copy, whatever answers the request carries, and counts as the student's own.
  - Each of the two permissions can be switched off without the other, for a role or one person.
  - Another student, class, school or parent can't hand in for them or read their book. A parent can't while parent access is off.
  - Results follow a student who changes class. A student who has left drops out of current class figures only: their results, history and book stay, for leaders, the school admin and their last class's teachers.
- **The same as Code.gs** (`handin_codegs.test.js`): the same made-up work is handed in to the real `src/live/Code.gs` (with pretend Google services) and to this server. Every student's book, results, class figures and history must match. The only differences allowed are the agreed ones.
- **Completion** (`completion_rules.test.js`, `completion.test.js`, `completion_page.test.js`).
  - Each level is complete at exactly what it needs, and not with one question fewer in any section.
  - Complete stays complete through a tighter number, a higher level, a save with less work, and an older copy brought back.
  - A change reaches unfinished lessons from then on, dated from the change.
  - The pass mark is off by default. Expected needs Red only when it's switched on.
  - A Do Now question with several parts counts only once every part is filled in.
  - Only the right people can change a number. A class's change touches no other class, and each shows who made it and when.
  - A lesson is judged on the version the student last worked on. Work from an unlisted version is saved, and judged once the version is listed.
  - The published lesson pages and the server count the same work the same way, question by question. The only differences allowed are the agreed ones: blank answers, Do Now questions with a part left out, and key words and concept checks that aren't all right.
- **The strengths record, Mind the Gap and due dates** (`gap_examples`, `gap_requests`, `gap_codegs`, `gap_marking`, `reading_page`, all `.test.js`).
  - Every made-up student in the 12 questions J answered (A to DD) gets the result he agreed.
  - The lesson pages and the server read the same work the same way, and today's `Code.gs` makes the same evidence from it.
  - Strengths statuses, steps in Mind the Gap and the next Monday match `Code.gs` wherever the rules haven't changed.
  - The server marks every question in the published bank as today's page does, including awkward ways of writing an answer.
  - No topic can be cleared without 5 right answers in a row: the page's marks are ignored, a question can't be chosen or answered twice, and answers aren't sent before it's marked.
  - One school never sees or changes another's. Students and parents can't change what staff can.
  - A whole class saving, handing in and being looked at in the same moment loses nothing and counts nothing twice. Looking at a list or a record never waits for a save.
- **Unit tests** (`test_build`, `test_marking`, `test_codegs`, `test_requests`, all `.test.js`).
  - Given the same lessons, history and random numbers, the server picks exactly the test today's page would, in all 12 units.
  - Every question in every published bank gets today's marks: right, wrong, blank, part right, steps right but not the end, and a wrong step followed through.
  - What's kept, and what it does to the two records, matches today's page and `Code.gs`. The only differences allowed are the agreed ones.
  - Every example J agreed comes out as he said, including questions above a student's level and the dates of offline hand-ins.
  - No answer, or anything that leads to one, is sent before the hand-in.
  - No reply to staff or parents shows who has rest breaks.
  - Lost replies, late saves, two computers, and a whole class at the same moment lose nothing and count nothing twice.
- **Do Now for each class** (`do_now`, `do_now_codegs`, both `.test.js`).
  - 40 made-up classes, each over a year or more, run in the real `Code.gs` and here: every Do Now, every question's place in the cycle, every misconception tag and the Reteach list match. The only difference allowed is the agreed one (only answers to that exact question count), which has its own test. No lesson in them is marked "Don't count it", because there the two are meant to differ (J, 1 Jan 2027). Two more tests cover that directly, each beside today's code and beside what today's would do had the mistake never happened: a dismissed lesson is left out (D4), and one marked as taught later is dated from the press.
  - Every example J agreed comes out as he said: Ava, Sam, Not set students, practice questions, the lesson's own four.
  - A whole class asking at the same moment makes one Do Now. Publishing doesn't change it, and a leader looking doesn't make it.
  - After a switch, a wrong answer to the new question counts, even if the student had cleared the topic since the old one.
  - Another class, another school and parents get nothing.
- **Live lessons** (`live_rules`, `live_access`, `live_connect`, `live_codegs`, `live_class`, `live_page`, `live_controls`, all `.test.js`).
  - Every kind of person tries to read and write every place in a class's live lesson, with real sign-ins: students, teachers, leaders, the admin and parents, from this class, another class and another school. Only what's allowed gets through.
  - A student can't read or write another student's answers or notepad, even in the same class.
  - A pass past its time is refused every new read and write, even if nothing has removed it.
  - Access goes straight away, and a page already listening is cut off: a teacher taken off a class, a student who moves or leaves, Leader learning walk turned off. The same if the change happens at the very moment they open the lesson.
  - The midnight job runs, removes every pass and the day's live data, and leaves PostgreSQL's records alone. Midnight is right in winter, in summer and on both clock-change days. A missed night is made up the next night.
  - 60 made-up mornings of opening, closing, shut lids, refreshes and second Chromebooks run in the real `Code.gs` and here: the same "Opened lesson" and "Closed lesson" rows, to the minute.
  - A leader tries every place there is to write, the controls included, before, while and after being shown as viewing: nothing gets through. Every other kind of person tries every control too: only the class's teachers get through, and the admin while they're shown.
  - J's two cases, at their real times of day: 8X2 is shown Q3's answer at 9:10. The teacher's other class does the lesson at 1pm and doesn't see it, and an 8X2 student who opens it at 7pm doesn't either, even with it in their saved work. Shown at 4pm, on a Saturday or in a holiday, that class sees it at 7pm and the other doesn't.
  - Each control on real pages: a late student, a refresh, a change of class while locked, two teachers with one class, and the teacher's page closing.
  - J's case for "which class?": one 8X1 student has the lesson open at home, and the teacher presses Lock before 8X2 log in. It asks, and the 8X1 student isn't locked, shown an answer or moved. 8X2 get it when they log in.
  - No class picked, from a live screen and from the lesson's own buttons: with 3 in both classes, or only 2 in one, each control asks. With 3 in one and 2 in the other, it goes to the first without asking, and the other sees nothing.
  - Offline: each control fails at once with its message, and nothing is sent when the wifi is back. The same if the wifi goes at the very moment they press. The rules refuse every control that arrives late.
  - A laptop that wakes up after its lock has ended doesn't lock the class again.
  - A "Live blocked" student gets the answers shown to their class with their next save, never another class's, and they go when they're hidden or school ends.
  - Check-ins, answers and notepads that are too long, the wrong kind or hold anything extra are refused. Nobody can read a whole class's answers or notepads at once.
  - Side by side with the real `Code.gs` and lesson page: 300 made-up check-ins, every status, and 25 made-up hours of a class, minute by minute, come out the same. The one difference is J's: a page on another tab is given 3 minutes, as in today's Live screens.
  - The page code itself runs against the real rules: a dropped connection, a refresh, two devices, moving class, a notepad too long to send, a blocked page, and a leader being cut off.
  - `/live/saved` refuses students, other teachers, other schools, a student not in that class, and a leader or admin who isn't showing as viewing.
- **Marking on notepads** (`marking`, `live_rules`, both `.test.js`), on real pages with real sign-ins.
  - J's cases: handed in at 10:50 and marked ✗ at 11:00; ✗ by mistake, then ✓; marked before the hand-in; and PostgreSQL out of reach from 11:58pm, through the midnight clearing, until it's back.
  - Two teachers on one notepad at once: both are kept, and each rubs out only their own. Three people's ✓ and ✗ arriving out of order: the one pressed last counts, and the one before it if that's rubbed out.
  - A teacher's page offline: the marking goes when it's back, and the browser would ask before closing the page.
  - Leaders, students, parents, other teachers and other schools can't write, change, remove or save any. Nobody can write marking that isn't on the list of what's still to save.
  - The once-a-minute job: one problem doesn't stop the rest, and an older copy never replaces a newer one.
  - A ✓ or ✗ changed or rubbed out (`marks_undone.test.js` too): Secure or Improving again, with the score, history and level; Mind the Gap as far on as they'd got; and a lesson that only the mark made complete is Incomplete again. The same for 3,000 made-up topics and 3,000 made-up Mind the Gap rows, with marks going on and off at random.
- **Writing as it's written** (`ink`, `live_ink`, `live_rules`, all `.test.js`), with today's real pen.
  - 200 made-up lessons of drawing, rubbing out, undoing, typing and marking: everyone else's page is exactly the same as the writer's, whoever opens it and whenever.
  - Every point is drawn in order, never early, at the speed it was written, and about a quarter of a second behind. On uneven wifi a stroke never jumps: it catches up between strokes.
  - Both ways at once, on real pages with the real rules: never more than 8 sendings a second, and the student and the teacher each see the other's line while it's still being drawn.
  - The wifi drops part-way through a stroke, for the student and then for the teacher: nothing is lost, doubled or out of order.
  - Joining late, part-way through a stroke; a refresh; two teachers at once; the same notepad open twice; moving class; a teacher's page that goes without closing.
  - Marking that's still in pieces at midnight is saved in the morning, all of it.
  - No student can write on another student's page, or on any marking. No leader can mark. Nobody can say they have a notepad open in someone else's name, or for a class they can't see.
  - A page that has been tampered with is never drawn, and does no harm.
  - No school login can change the speeds.
- **Live screens, the Grid and the notepads wall** (`screens`, `live_screens`, `live_rules`, all `.test.js`).
  - 150 made-up lessons of scrolling, answering, being marked, drawing and switching away: the teacher's copy is exactly the student's screen. No name, class or sign-in code is ever sent.
  - 50 minutes of made-up scrolling on uneven wifi: played back along the student's own path, never past where they stopped, and never backwards.
  - One write every 1.5 seconds for a student who's writing, scrolling and answering at once. 8 a second when they're opened large.
  - Nothing is sent before Live screens is opened, or after it's closed. Two teachers: one closing it doesn't stop it for the other. A page that goes without closing it runs out.
  - Joining late, refreshing, the wifi dropping for the student and for the teacher, the lesson open twice, "Live blocked", and a class that's dropped.
  - The Grid against today's own code, on 400 made-up classes: order, colours, wrong tries, who's on what, % right and "Reteach?". The panel for one question, on 200.
  - "Catching up" and "Not responding" against today's own code, with J's times.
  - No student can write another student's screen or read it. Nobody can say they have Live screens open in someone else's name, or for a class they can't see. A leader and a school admin see screens only while they're shown as viewing.
- **Shared boards** (`board`, `live_boards`, `live_boards_rules`, all `.test.js`).
  - The tools against today's own code: every paper, the rubber on 3,000 strokes, 4,000 made-up grids, tables, dragging, and which writing is on top. The words are the same, but for the emojis and the one sentence that J changed.
  - "I do, you do": each student sees the teacher's writing as it's drawn, and never another student's. "Work together": everyone sees everyone's. Changing between them loses nothing.
  - Called to the board and sent back, once in the middle of a line. Their own board is kept.
  - A student who opens the lesson late, in the middle of the teacher's line, gets the whole board and then the rest of the line. So does a refresh, for the student and for the teacher.
  - The wifi drops in the middle of a line, for the student and then for the teacher, while everyone goes on writing: nothing is lost or doubled on any screen.
  - A second board closes the first. Two classes on one board. Two teachers writing at once. One student on two devices. Clearing a student's writing while they're offline, and while they're writing.
  - Three students writing at once share 20 sends a second, and the teacher's pen isn't slowed.
  - No student can write on another student's board or the teacher's, on one they aren't on, on one they've been taken off, or at the front once they've been sent back. None can read another's in "I do, you do". No leader can write anywhere. Nothing crosses to another class or school. Nobody can write after it has ended.
  - A deleted student leaves nothing on any board, and everyone else's writing is still there.
- **Saved boards, and showing a student's work** (`live_saved`, `saved_page`, both `.test.js`; the database's own rule is in `platform/db/test/saved_boards.test.js`).
  - Present and absent students, and a colleague who teaches the class, open a saved board. A student or teacher of another class, a leader and a school admin who don't teach it, a parent and another school can't, and can't save or delete one.
  - Saved while it's open, then written on: all of it is there after it ends, and within a minute or two if the teacher shuts the laptop without closing it. Two classes: a copy each. Deleted: gone, and not saved again, even with "Save all my boards" on.
  - Nobody's name or id is in what a page gets. A deleted student's writing goes from every saved board. A student who moves class sees the new class's and not the old one's. Past 31 August it can't be opened, even before the nightly job runs.
  - A student's own copy has their writing, and the teacher's on their board, and nobody else's. It isn't sent again unless it changes, and nothing is lost if the wifi is down when the page goes.
  - Drawn as lines against today's real pen, point for point, with ink that varies.
  - Showing work against today's own code, on 1,500 made-up classes: the pieces, numbers, order, question and shuffles. The We do answers on 1,000 made-up lessons, and which answers count as the same on 3,000.
- **Leaving the lesson** (`leaving`, `leaving_page`, both `.test.js`).
  - Side by side with today's: 40 days of made-up trips in the real `Code.gs`, and 300 made-up mornings on the real lesson page's code, come out the same.
  - J's case: a Chromebook 20 minutes fast. A lost reply: recorded once. Only the school admin can switch it on.
- **A lesson opened by mistake and dismissed** (`dismissed.test.js`): J's 8A example for each of D1 to D4, what counts as opening it since, a Mind the Gap topic that's been started staying, and "Mark as taught" and Undo after each. Also a dismissed lesson that's then set, for each way it can count as taught; one that nobody has set, noticed live from the next school day and never that day (`taught.test.js` has both live ones, with the real live database); from when opening it counts (the next school day, or a set or a press that same day); what becomes of work handed in or finished before it was dismissed; and the Undo of "Don't count it", compared row by row with how everything was before, with the newer Do Now answered and not, and after the class has been noticed in the lesson again, beside a class where it was never pressed.
- **Taught and absent** (`taught`, `attendance`, `taught_codegs`, all `.test.js`).
  - Every example J agreed comes out as he said: half the class, 3 with their teacher, friends one after another on a Sunday, two classes in one lesson, Ava, Ben and Cal, a lesson over two days, joining later, and homework never opened.
  - A class of 28 opening at once, with the job running three times together, is recorded once. So is a teacher's tap at the same moment.
  - Leaders can look but not mark. Students, parents, other teachers and other schools get nothing, and a student's own pages never mention it.
  - Side by side with the real `Code.gs`: school hours are the same at 60,000 made-up moments, and so is "3 or more" with a live screen open. What J changed is tested as a difference.
- **Staff accounts that may be shared** (`staff_shared.test.js`): a fourth device within 15 minutes is flagged and never refused. A bad device id changes nothing.
- **Deleting accounts** (`accounts.test.js`): a deleted student's leftover accounts get nothing, and are then deleted.
- **Small parts** (`units.test.js`): network addresses, device ids, and what is read from Google's and Microsoft's tokens.
- **The deployable code** (`smoke-run.js`): `index.js` in the Functions emulator, the Hosting rewrites, both database logins, and the test page. In real browsers with the real rules: a student joins, the teacher sees them, a blocked page makes exactly one call, a check-in, a request for help and a notepad reach the teacher, every control reaches the student, a control pressed offline shows its message and isn't sent later, a blocked student gets a shown answer with their save, a shared board opens on the student's screen, each sees the other's line as it's drawn, and it closes, a leader is shown as viewing until the walk is turned off, and so is the school admin in a class they don't teach.
- **The school admin (`school_admin.test.js`, step 6c):** who may see and change school hours, parent access, permissions and levels; what's refused; that one school's changes never reach another; that locked settings can't be changed or given. Each change is followed to what it does: a lesson told when school starts and ends, a signed-in parent stopped, a teacher able or unable to change a setting, and lessons judged again.

## What the emulators can't prove: try once on ks-learn-dev
These can only be tried on ks-learn-dev once it has a database (Cloud SQL, on the agreed timing). Test Google first.
1. **Token signatures.** The emulators don't sign tokens, so the signature and audience checks (Firebase's own code) are skipped here. On ks-learn-dev, a forged token must be refused.
2. **Authenticator apps.** The emulator only has text-message codes, so the tests count those in place of an authenticator app. On ks-learn-dev, enrol an authenticator app on the company account. Check that the console accepts it and refuses a sign-in without it.
3. **The network address.** The Functions emulator passes none, so it logs `unknown`. On ks-learn-dev the log must show the real address. If it shows `unknown` or a Google address, `TRUSTED_PROXY_HOPS` is wrong (it's 1, for Cloud Run directly).
4. **What Firebase passes to the staff checks.** Firebase should pass Google's `hd` and `sub`, and Microsoft's `tid` and `oid`, in real popup sign-ins. If it doesn't, every staff sign-in is refused, which is safe but needs fixing.
5. **Console settings that the emulator can't switch off:** anonymous, email/password and phone sign-in must be off, and "one account per email address" must stay on (Firebase's default).

6. **The live database.** The emulator doesn't check a sign-in token's signature or its expiry; Firebase does. On ks-learn-dev, a forged token must be refused. `scripts/check_live_dev.js` tries this (below). **Passed, 26 Dec 2026.**
7. **The two scheduled jobs.** The tests run the jobs and check their timetables, but only Google's scheduler can run them on time. `scripts/check_live_dev.js` tries both (below). **Passed, 26 Dec 2026**, except for the every-minute job's real work, which needs PostgreSQL. Check that once Cloud SQL is there, with the four that came later: `noticeTaughtLessons`, `saveMarking`, `saveBoards` and `clearSavedBoards`.
8. **The live database's rules changed in step 5, parts 2, 3a, 3b, 3c, 4a, 4b, 4c and 4d.** Deploy `database.rules.json` to ks-learn-dev again before trying any of them there: `platform/hosting/README.md` says how. They're 84 KB since 4c. Google gives no size limit, but the real database accepts them: J published 4c's there on 29 Dec 2026. 4d's, the final ones, went on with `scripts/check_live_dev.js` the same day, and every check passed.

**Setting up the live database on ks-learn-dev:** `scripts/check_live_dev.js` does it. By hand: create it in Belgium (`europe-west1`), in locked mode, then deploy `database.rules.json` before anything else uses it.

### The script for checks 6 and 7: `scripts/check_live_dev.js`
J runs it in Google Cloud Shell, opened from ks-learn-dev in the Firebase console, so no key is made for it or shared. Choose **Authorize** if Cloud Shell asks. It will probably take 15 to 30 minutes, and won't start in the hour before midnight.
```bash
git clone --depth 1 https://github.com/jwilkinsonwork/jw-maths.git ~/live-check
```
```bash
node ~/live-check/platform/auth/scripts/check_live_dev.js
```
- **If the first line says `live-check` already exists,** that's an old copy, which would put old rules on. Don't run it: use a new name in both lines, such as `~/live-check-2`.
- **It works on ks-learn-dev only.** The project is fixed in the script and named on every command. If Cloud Shell is set to any other project, it stops.
- **What it tries on the real database:** real sign-ins, forged ones and none, on a student's answers; then a shared board, where a student may write on their own and read the teacher's, and may not read or write another student's or write on the teacher's; and the lists of boards waiting to be saved, which nobody may open (since part 4d). It also runs both jobs.
- **It asks first.** It looks, lists everything it will create, and changes nothing unless you type `yes`. It stops if any of it is there already, or if the live database isn't empty.
- **It removes** the test data, both jobs and their code, the two stand-in secrets, the API key, the test sign-ins and its helper account, whether the checks work or not, and after Ctrl-C.
- **It leaves** the live database (in Belgium, empty, with our rules), the Google services it turned on, and what Google makes for itself when code goes up.
- **If Cloud Shell closes part-way**, run it again with `clean` after it, to remove what was left.
- **The API key.** Google refuses to delete a key used in the last 7 days unless it's told to (`--no-check-existing-usage`). An older gcloud can't tell it, so the script then gives the steps for the console. After those, run it with `clean`: the helper account stays until everything else has gone.
- The results at the end are for pasting into the chat. They give the version that ran, and have no keys, sign-ins or email address in them.

`test/check_live_dev.test.js` runs it against a pretend ks-learn-dev (`test/fake_google.js`). That shows it keeps these promises, but not that Google behaves as expected.

## Icons (for the lessons chat)
The set is **Lucide** (J, 28 Dec 2026). Decisions: `platform/DECISIONS.md`, "Decided for part 4" and "Requirements for later steps".

**What the lesson pages need** (lessons chat; for the new platform's pages, nothing on today's)
- **Replace every emoji in the lesson pages with a Lucide icon:** buttons, labels, messages, status markers and decoration.
- The icons are SVG files in the npm package `lucide-static` (J's sample used 1.96.0). **Keep its `LICENSE` file beside the icons,** because the licence asks for it.
- An icon with no words beside it needs a label for screen readers.

## The design system (for the lessons chat)
Decisions: `platform/DECISIONS.md`, "Requirements for later steps" (J, 28 Dec 2026), "Design direction" and "Design system" (J, 29–30 Dec 2026).

**It's built** (30 Dec 2026): `platform/design/`. How to copy it into a lesson page, and what to take out of the page at the same time: `platform/design/README.md`. Never edit that folder from the lessons chat; ask for changes through J.

- **First, the design direction** (done, 29–30 Dec 2026)**:** before step 6 builds any screens, draft the look and the main teacher and student screens, for J to approve. What the screens must allow for (three ways of using it, phones, accessibility and SEND, line icons) is in the same place.

**What the lesson pages need** (lessons chat; for the new platform's pages, nothing on today's)
- **Use the same design system as the rest of the platform:** one central set of styles (colours, typography, spacing, Lucide icons) and reusable components (buttons, cards, menus, tiles).
- **No styles of a page's own for anything the design system covers.** The whole platform must be able to be restyled by changing the design system alone, for example by a professional designer later.
- **Question levels:** `ds-chip--level-green` and the other five, always with the level's name. Only for levels (J, 30 Dec 2026).
- **The small red** is only for "✗ Not yet", error messages and delete confirmations, never a fill (J, 30 Dec 2026).
- **Fonts** (J, 30 Dec 2026): maths stays with KaTeX 0.16.9, in KaTeX's own fonts. The sites use the same version (`platform/design/katex/`), so tell J before changing it. STIX Two Text stays only as the fallback when KaTeX can't draw something (`--ds-font-maths`). Kalam stays for handwriting. Nunito and Patrick Hand are retired. Diagram labels move from Nunito to Lexend, which is about 6% wider in words, so check they still fit.
- **Dark mode:** turn colours inside out only inside lesson content (J, 30 Dec 2026).

## Minified pages, copyright and terms (for the lessons chat)
Decision: `platform/DECISIONS.md`, "Requirements for later steps" (J, 28 Dec 2026).

**What the lesson pages need** (lessons chat; for the new platform's pages, nothing on today's)
- **Minify each page's code when it's built,** so the code sent to browsers isn't readable. Today's pages aren't minified.
- **Don't publish source maps,** because they give the readable code back.
- **Keep the licence texts** of anything that asks for it, such as Lucide's. Minifiers often strip comments.
- **Show the copyright notice and a link to the terms of use.** J hasn't agreed the wording yet.

## The staff site's Home (step 6b)
Three requests, staff only. The page is in `platform/sites/`.

| Request | Gives |
|---|---|
| `/api/home/teacher` | For each class they teach: how many students, the last taught lesson and the next one (passing over any marked "Don't count it", unless "Mark as taught" was pressed since), the last work set (its deadline, and how many have finished), whether it was done on paper, how many lessons set before it are overdue, and how many students to support. Then three replies to notes in those classes, new ones first, and how many are new. Read only |
| `/api/home/find` | The students, classes and lessons the search box looks through: a teacher's own classes, or the whole school for leaders and the school admin. Students who have left aren't in it. Read only |
| `/api/notes/reply-opened` | Records that this member of staff has opened a reply (`{ reply }`, its id), so it isn't new to them any more. Only for staff who teach the class, and the school admin |

- **"Students to support"** is J's rule of 30 and 31 Dec 2026, written out in `platform/sites/INVENTORY.md`. `countsFrom` in `src/support.js` says when a lesson starts to count as missing. `test/support.test.js` tests the rule by itself, and checks the two parts that didn't change against today's `src/analysis.js`. `test/home.test.js` tests it through the server.
- **A reply is new** until this member of staff has opened it since the student last answered (`note_replies_opened`, migration `0026`). One the import brought over counts as opened (`opened_before`, migration `0028`).
- **"Next lesson"** follows `taught`: the newest lesson that counted as taught, then the next published one in the same subject and year.
- **The testing site has no server yet,** so it shows this server's answers, recorded for made-up teachers. **If you change either request, run `npm run record` in `platform/sites`.** `npm run test:server` there fails until you do.

## The school admin (step 6c)
Inventory and questions: `platform/sites/INVENTORY_ADMIN.md`. Only what J had already agreed, and that works as today, is built. Class lists, codes, staff accounts, holidays and groups wait for J's answers.

| Request | Who | Sends | Gets |
|---|---|---|---|
| `/api/school/settings`, `POST /api/school/settings/change` | any staff look; the school admin changes | `values: { hours, parentOn }` (null to clear) | as the completion settings |
| `/api/permissions` | the school admin | | `permissions`: `{ key, what, on, locked, roles: { teacher, leader } }`, and `staff`: every active teacher and leader, with what's set for them (`own`) and what that comes to (`has`) |
| `POST /api/permissions/change` | the school admin | `permission`, then `role` (`teacher` or `leader`) or `staff` (an id), and `allowed`: true, false, or null for "as it comes" (for a person, "as their role") | as `/permissions` |
| `POST /api/levels` | the class's teachers, leaders, the school admin | `cls` | the class's `level`, and each student's: what applies (`level`) and their own (`own`, or null); `may` |
| `POST /api/levels/class` | the class's teachers, the school admin | `cls`, `level` (0 to 3, or null for the company's) | as `/levels` |
| `POST /api/levels/students` | the same | `cls`, `students` (ids, all in the class), `level` (null for the class's) | as `/levels` |

- **`hours`** is every weekday, `{ 1: ["08:30", "15:30"], … 5: [] }`: 1 is Monday, and `[]` is "No school".
- **`parentOn`** is off unless the school turns it on. The sign-in functions in the database read it, so turning it off stops a signed-in parent at their next request. It has no company default or lock yet: adding them (step 7) must change `sign_in_parent_access` too.
- **A permission can't be given once the company has locked every setting it's for.** It can still be taken away.
- **A new permission** is a line in `PERMISSIONS` (`src/access.js`). One that isn't there can't be given, even if the import brought it.
- **A level changing** checks what was already due first, at the level they had. Then it judges unfinished lessons again.

## For later steps
- **Staff pages must send the browser's device id with every request, as `X-Device`** (made once and kept by the browser, as for code sign-in). Without it a shared account can't be noticed.
- **If a query may fail and the request should carry on, put a savepoint around it** (as `leavingHours` in `src/lessons.js` does). Without one, PostgreSQL undoes the whole request, so `src/db.js` makes the request fail rather than say it was saved.
- Every school-site function uses `schoolRequest`, and every console function uses `consoleRequest`. A handler takes the school, role and person from `ctx`, never from `input`.
- Deleting a student: after the rows are gone, call `deleteStudentFiles` (`src/files.js`), `deleteStudentLive` (`src/live.js`) and `deleteSignInAccounts`. Deleting a school: `deleteSchoolFiles` and `deleteSchoolLive`.
- **Step 6:**
  - the school admin's "reset sign-in" clears `firebase_uid`, `provider_account_id`, `signed_in_with` and `bound_at`;
  - "may be shared" codes come from `codes_maybe_shared()`;
  - the school's own sign-in log (`sign_in_attempts`) is shown with names;
  - the screens for Leader learning walk and for checking a school's connection (`checkConnection` in `public/live.js`);
  - the prompt about students who never opened a taught lesson, marking them, the "Mark as taught" button, and changing school hours (`hours`);
  - marking a notepad, marking exit tickets, the switch for recording leaving and its list (part 3c);
  - J's requirements for every screen (the design direction approved first, one design system, three ways of using it, phones, accessibility and SEND, line icons): `platform/DECISIONS.md`, "Requirements for later steps";
  - a shared board's grids, tables and paper have today's colours and font written into `public/board.js`: they need to come from the design system (`platform/design/tokens.css`). (Pen colours are saved with each stroke, so changing those only changes new writing);
  - minifying the student and staff sites when they're built, and showing the copyright notice and terms of use (steps 6 and 7).
- **Step 7:**
  - the live speeds for a school (`schools.live_near` and `live_every_ms`), and who can change them: only J (part 4a). Before a school can be set slower, decide what "Catching up" does there (`platform/DECISIONS.md`, "Open");
  - exporting everything held about one student, files included;
  - the console's lock-clearing screen;
  - console changes that end access (switching a school off, or `leaderWalk` for every school) take live passes away within a minute, because `consoleRequest` doesn't do it itself;
  - `open_school` should take the company user from `console_request`, not as an argument;
  - the clean-up job for logs older than 90 days (including `staff_shared_flags`), for `absences` older than last academic year, and for `lesson_save_backups` (and their files) after 31 August each year.
- **Before the live project:** give each scheduled job its own Google account with only what it needs (`serviceAccount` in `index.js`). `clearLiveLessons` needs the live database. `removeLivePasses` needs the live database, PostgreSQL and its one secret. `saveMarking` needs the live database, PostgreSQL and its one secret, and Cloud Storage. `noticeTaughtLessons` needs PostgreSQL and its one secret, and only to read the live database. `saveBoards` needs the live database, PostgreSQL and its one secret. `clearSavedBoards` needs only PostgreSQL and its one secret. On ks-learn-dev the first two ran as the default compute account, which has wide permissions.
- Device ids are random and unsigned (they only count tries), so the device-signing secret in the plan isn't needed. Secret Manager holds just the two database logins (`APP_DATABASE_URL`, `COMPANY_DATABASE_URL`).
