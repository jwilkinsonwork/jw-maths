# SucceedEd (JW Maths): notes for Claude Code

J (Jermaine Wilkinson) is a maths teacher building SucceedEd, a KS3 maths web platform, to sell to schools. Today it runs for one school. This repo holds the lessons and today's platform code. The multi-school platform is being built next.

It starts with KS3 maths, but the long-term scope is maths, science and English from KS3 to A level. **The platform must stay subject-neutral** (see `platform/DECISIONS.md`, 26 Dec 2026).

## How J works
- Direct, critical, iterative. Honest pushback beats agreement. Keep replies short and estimates tight.
- **Never decide rules, mechanics or labels J hasn't agreed** (levels, step-up rules, progress notes, names of features). Work them out with him and flag every assumption.
- No passwords, keys or tokens in chat. A key is entered in the claude.ai/code form, which saves it as a network secret, never pasted into a message.
- No real student names anywhere: mock-ups, test data, fixtures or commits.
- Keep other schools' names off platform pages. A school's own staff may see their own school's name.
- Don't delete scheduled tasks unasked.
- **Inventory first.** At the start of every build step or part that replaces something in today's system, list every feature of today's version. Mark each one kept, changed (as a question for J) or proposed for retirement (only with J's agreement). Nothing is dropped silently.
- **Professional line icons, no emojis,** in every screen and lesson page, from one set: Lucide (J, 28 Dec 2026). Its licence text stays with the code.
- **No real pupil, staff or school data in Claude Code's workspace, and no pupil work or personal data put into AI tools.** This is also J's school's AI policy.

## Who works where (avoid clashes)
- **Lessons** are built in a separate Claude chat, which pushes to `main`. Don't edit these unless J asks: `src/make_*.py`, `src/*.lesson.js`, `src/*.checks.js`, `src/u*lib/`, `src/y*lib/` (Year 7 and 9 units), `src/psim/`, `src/*.common.js`, `src/tools/tests/test_rules.py`, `src/pmap.json`, `src/publish.py`, `src/recap_bank.json`, `dist/`.
- **Platform move** work goes in a new top-level folder, `platform/`.
- platform/design/ is the one design system. Platform sessions build and change it. The lessons chat copies its built design.css into lesson pages and never edits it; changes go through J.
- Always `git pull` before starting and push when done. Small, clear commits.
- **Big files: search, don't read whole.** `src/live/Code.gs`, `src/lesson.html` and `src/home.js` are thousands of lines each. Use grep to find the functions you need and read only those ranges, or a session's context fills up before the work starts.

## Today's platform (still live; don't break it)
- Lessons are single HTML pages built by `src/build.py <id>` and published by `src/publish.py` into `dist/` (Drive copies plus `manifest.json`). Students reach them through a Google Sites page.
- Server: Google Apps Script, `src/live/Code.gs`. **Line 8 must stay `const TEACHER_KEY_HERE = "CHANGE-THIS-WORD";`**. The real key never goes in the repo.
- Records sit in one Google Sheet per school. Live lessons use Firebase Realtime Database (project `jw-maths-live`, Belgium).
- Today's lesson pages load files from GitHub Pages (`GH_SITE` in `src/publish.py`). **Don't make this repo private** until lessons are served from Firebase Hosting, or students' lessons break.

## Agreed architecture for the multi-school platform
- New Firebase projects. Testing: **`ks-learn-dev`** (Blaze, £20 budget alert). Live: not created yet (name waits on the FigurEd trademark check). Google Analytics is off.
- **Records:** PostgreSQL (Cloud SQL, London `europe-west2`). One set of tables for all schools, every row tagged `school_id`. Database rules stop any request reading another school's rows. Every student gets a permanent `student_id`. Cloud SQL is created about 3 months before launch, or earlier once ready for real data. Until then, build against a local PostgreSQL.
- **Files** (hand-in books, handwriting, large saves): Cloud Storage in London, one folder per school.
- **Live lessons:** Firebase Realtime Database only (Belgium; RTDB has no London option). Each school has its own path so schools can be spread across several databases. Pen strokes use two speeds: near real time (8 a second) for what someone is actually watching (the student the teacher has opened large, a notepad a teacher has open, and the teacher's own board shown to the class), and every 1.5 s for everything else, including the Live screens thumbnails (the RTDB limit is about 1,000 writes/s per database).
- **Server code:** Cloud Functions (2nd gen) / Cloud Run in London.
- **Sign-in:** Firebase Auth. Students use codes; staff use school Google or Microsoft sign-in. The company console uses two-step sign-in.
- **Sites, from one codebase:** a student site, a staff site (teachers, leaders, school admins) and a company console (J only). One front door with Student / Staff / Parent login. Lesson pages are built into both the student and staff sites. Hosting deploys from GitHub on push.
- Load test with simulated schools before onboarding a second school.
- **Retired at launch (J, 21 Dec 2026):** Fix my mistakes, skip requests, Practise a lesson, daily auto-set, Outstanding work, book questions, and Revise ("My mistakes"). Don't rebuild them; their history is archived, and features come back later as teachers ask. The move and the To mark / Relearn / Redo rebuild are one switch-over.

## Build order
1. Database tables, school-separation rules, test data
2. Import from today's export, with checks
3. Sign-in (student codes, staff accounts, school Google/Microsoft, two-step for the company console)
4. Server code for student work and lessons (save, load, hand-in, unit tests, Mind the Gap)
5. Live lessons on RTDB with batched strokes. **Complete, 29 Dec 2026** (the server, database rules and page code; the finished staff screens are step 6)
6. Staff site: classes, codes, settings, permissions, reporting
7. Company console and the one front door
8. Load test
9. To mark / Relearn / Redo rebuild, lesson status grid, notifications, category rename
10. Parallel run, then switch-over (nightly copy → checks → parallel run → switch → 2-week read-only fallback → retire)

**First milestone J wants:** serve the built lesson pages from Firebase Hosting on `ks-learn-dev`, so he can check lessons on the new set-up. Saving and sign-in still go to today's Apps Script until the new back end exists.

## Where to read more
- `src/PLAN.md`: every KS3 lesson title (Years 7–9) and whether it's built. Check it, and the unit's `STATE.md`, before saying what's built or what comes next.
- `platform/DECISIONS.md`: every platform decision J has agreed, dated, plus the open ones. **Read it at the start of every session and add each new decision J agrees.**
- `platform/db/README.md`: running the database, the migrations and the separation tests locally.
- `platform/auth/README.md`: the server code, its requests, and running its tests.
- `platform/hosting/README.md`: the testing site, and J's checklist for restricting the web API key.
- `src/u1lib/STATE.md`: platform history and the 17–18 Dec 2026 architecture decisions.
- `src/u2lib/STATE.md` (and the other `u*lib/STATE.md`): lesson-build notes per unit.
- J's plan doc: "SucceedEd platform move: database and build plan" (claude.ai artifact; ask J for the link).
- The KS3 programme of study is J's file. Don't commit it to this public repo.
