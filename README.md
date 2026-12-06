# JW Maths

Interactive maths lessons by J. Wilkinson.

© J. Wilkinson 2026 · All rights reserved.

## What is in this repository

This is a full copy of the JW Maths project. The live site runs from Google Drive and Firebase
(https://jw-maths-live.web.app/pages/); this copy is kept up to date alongside it.

It also works as a site of its own: https://jwilkinsonwork.github.io/jw-maths/ opens the same student home page,
with its lessons and unit tests loaded from `dist/` here. Sign-in, live class and results still go through the class script.
`y8/` and `preview/` are the older Unit 4 pages, kept for reference.

- `dist/` – the built pages: every lesson, each unit test's question bank, the student home page, and `manifest.json` (the current version of each).
- `src/` – everything the pages are built from:
  - `lesson.html` – the lesson engine shared by every lesson.
  - `<lesson>.json`, `<lesson>.lesson.js`, `<lesson>.checks.js` – one lesson's content, interactive parts and answer checks; `<unit>.common.js` – code shared by a unit.
  - `home.js`, `staff.js`, `build_home.py` – the student home page (unit tests, practice, feedback) and the staff view.
  - `live/Code.gs` – the Google Apps Script (live class, hand-ins, unit test results). The teacher key is never stored here.
  - `build.py` (one lesson), `publish.py` (all pages into `dist/`), `build_loader.py` (the Google Sites embed code for a page).
  - `*_Google_Sites_embed_code.txt` – the embed code pasted into Google Sites for each page.
- `tools/tests/` – the unit test question bank tools (`make_tests.py`, `test_rules.py`) and checks.
- `tools/browser/` – a local stand-in for the class script (`mock.py`) and the browser tests used to check pages before they go live.

- `archive/` – earlier work kept for reference: the Unit 4 slide decks and PDFs, lesson write-ups and design files.

## Picking the work up again

Everything needed to carry on is in this repository: clone it, then work from `src/` (the lessons and pages) and `tools/` (tests and checks).
Each unit's build notes are in `src/<unit>lib/STATE.md` (for example `src/u10lib/STATE.md`): how its lessons are built, tested and published,
and the Drive file IDs of the live pages. The programme of study is not stored here; keep your own copy.
