# Year 8 Unit 1 Sequences: build state
- Plan (J, 13 Dec 2026): finish Year 8 Units 1–4 (Unit 4 rebuilt in the engine, keeping his games Gradient Slash, Laser Line, Temple Escape), then all of Year 7, then Year 9. Year 8 lesson codes unchanged; Year 7/9 codes get a year prefix (y7-u1-l1). Year 7 "last year" Do Now questions use KS2 content. Before the first Year 7 lesson goes live: year groups on the home page and Lessons tab.
- Do Now pointers for Unit 1: yesterday = previous lesson (L1: Y7 U17 L8); last week = 4 back (L1–L4: Y7 U17 L5–L8); last month = 16 back (Y7 U16 L1–L8 for L1–L8); last year = the Y7 lesson at the same place (Y7 U1 L1–L4, then Y7 U2 L1–L4).
- Shared code: u1.common.js = the Units 6–14 helpers + EXTRA_GRAPHS.ngrid (number grid: cols, rows, start, hl, only, q, ring, arrows) and .seq (terms in boxes, diff arrows, pos, hl). Key words for the whole unit in u1lib/kw.py. build.py uses the Unit 11 maths formatter for u1–u4. make_tests.py svgOf now also draws ngrid/seq/pat/chain.
- Avoid "goes up in 6s" wording: the formatter sets "6s" as algebra. Write "goes up by 6 each time".
- L1 Number grid sequences: explorer "number grid" (drag a handle along a strip above the grid to set 2–12 columns; tap a column to shade it; read-out gives the column, its difference and "the d times table shifted …"; steps: the column starting 3 and its difference → 7 columns → make 3, 7, 11, 15 → make 2, 9, 16, 23 and name the shift; free play starts the grid at 0 or 1).
- 2026-12-13 19:24 release: u1-l1 73eada111f21, u1-test d800f9d027aa (new unit test), home 355b749a6b65, recap 50c5749c0dab, manifest. Checks: renders clean, explorer 4 steps + free drag, 5/5 key words, SIM 18 slots OK, marking ✓/✗, unit sim L1-1 broken rules {}. test_rules backup v85.
- 2026-12-13 19:53 PLATFORM: Live screens smoothing, in lesson.html (all 93 lessons republished + manifest). Students' pages send steadily while you watch (liveThrottle: at most every LIVE_TUNE.sendMs, the first at once) instead of after a pause: scroll/view, notepad strokes and text, whiteboard tab. The pen stroke being written is sent as new points only (/s/<uid>/cur = {id, k, c, w, ch: {seq: {p, q, t}}}; older pages' whole-stroke JSON still understood). The student opened large (mon.hot) uses LIVE_TUNE.hotMs. Heartbeat /s/<uid>/hb every LIVE_TUNE.hbMs while monitored. Teacher: lpGot/lpFrame/lpDraw play pen points back LIVE_TUNE.bufferMs behind at their written pace (finished strokes kept until the notepad copy has them: same first point); glide() eases scroll and notepad scroll; redraw within a frame (focus host every ≥60 ms); staleness per tile from the heartbeat: data-lag 1 (dashed edge, ⏳ bottom-right) after warnMs, 2 ("Not responding", greyed) after deadMs, cleared after recoverN fresh updates; hidden for tiles already "not connected". All values: LIVE_TUNE_DEF at the top of the live code (search "ALL THE VALUES TO ADJUST"), and Live screens → ⚙ Smoothness (localStorage jw-live-tune, sent to students in /mon/tune). Test: tools/tests/tsmooth.py (3 students on the mock).

## 2026-12-13 20:41 — Shared board smoothing + background-tab fix + relabelled dials (all 93 lessons + manifest)
- Shared board: live drawing ON by default (tickbox still switches it off; "jw-board-livedraw"="0").
  Lines sent every LIVE_TUNE.boardMs (60) with id i, per-chunk t (ms since start) and at (RT.now()); receiver plays back with livePlayer (bufferMs behind),
  finished line applied once playback ends (P.pend). Old pages without timing fall back to the old path.
- Board heartbeat: RP/x/t {hb} (teacher) or own layer {hb} (students) every hbMs; liveStale → data-lag on .sb-tile (teacher) and .sb-win (student: "your teacher's board isn't updating").
  Teacher writes RP/tune so students use the same speeds. No Firebase rule change needed (writes stay in each user's own record).
- ⚙ Smoothness panel: labels "…: wait between updates (ms)", "Bigger number = FEWER updates and LESS data", "≈ N a second"; boardMs row;
  📶 Measured delay (LIVE_LAT pen/view/board: median, 90th percentile, n), refreshed each second.
- Background tabs: real Chrome (visible, under Xvfb, driven by raw DevTools protocol — Playwright keeps pages "visible") throttled a hidden tab to 1 wake/min after ~60 s (not 5 min).
  Found: tile flipped Not connected ↔ Not on the lesson every minute (45 s presence timeout). Fix: HIDDEN_GRACE 180 s when the page's last presence said vis=hidden (also the Apps Script path).
  Retest 7 min: steady "Not on the lesson" + Not responding from 64 s; cleared 2 s after the tab came back.
- Tests: tools/tests/tboard_smooth.py, tbg2.py (needs xvfb-run, pip websockets), tpanel.py. Real Firebase latency not testable here (Google hosts blocked) → use the panel's Measured delay in class.

## 2026-12-13 21:18 — MASTERY RECORD (one status per student per objective) — all 93 lessons + home + manifest; Code.gs "13 Dec 2026 x" (J must deploy)
- Code.gs: sheets "Mastery evidence" (append-only history: When, Student ID, Class, Name, Objective "U14-L10#1", Source, Right, Out of, Ref, Detail, By) and "Mastery" (cache per student+objective, State JSON).
  mastApply = the one status function (none/needs/developing/improving/secure). Weights MAST.w; independent sources exit/marked/fix/test/check/teacher.
  Gap rule: needs → only secure again with an independent right ≥ 7 days after flagging (else improving; due = 7 days after entering improving). Teacher judgement decides at once.
  Same ref replaces (latest hand-in of a lesson, a changed mark). Writers: saveChapter (hand-in), qMark, utSubmit (items carry o), revSave, relearnSave, qAct fixmark, mcheck (Revise check), mjudge.
  Readers: GET mastery (student/parent/staff; staff + ev=1 gets evidence), GET masteryclass, mine() includes mastery. Busy lock → MDIRTY:<sid> → rebuilt on read. masteryBackfill (owner, once), masteryRebuild (rules change).
- lesson.html: qObj(k) → hand-in qs rows carry o (L.O.; practice via tiered row[0] "LO1"; Do Now 0). Unit test banks already had lo on every item (slots and STP/J generators); home sends o.
- home.js Revise (My mistakes): reads D.mastery — needs work first, then due checks (2 fresh bank questions for the objective, computer-marked, POST mcheck), then improving/developing; mistakes on secure objectives dropped;
  needs-work objectives with no own mistake get a lesson question (a{n}-yellow-0). "Got it" before the objective last became needs doesn't count (nd). Old behaviour when no record.
  FIXED old bug: .rv-acts{display:flex} overrode [hidden], so Got it / Not yet showed before Show the answer.
- analysis.js student profile: "Strengths and weaknesses" (MAST.mount): status filter, by unit, score bar, sources, since/check due/resolved, expand → history + evidence + teacher judgement (not leaders). "What to work on" and the objectives tile read the record (old calculation only if the script isn't updated). Owner: "Build the record from earlier work" (mbackfill) when empty.
- Tests: tools/tests/mast_test.js (engine), mastsrv.js (real Code.gs behind the mock, port 8788) + tmast.py (Revise → check → profile → judgement), tqobj.py. dn_test/rl_test were already broken before this (mock drift), unchanged.

## 2026-12-13 21:46 — Class objective grid (home 9d101c9f816e + manifest; Code.gs "13 Dec 2026 y")
- Code.gs masteryClass: each student now also carries o: {objective: [status, score, check overdue, flagged at]}.
- analysis.js MGRID in Class analysis (after "Strengths and areas to improve"): one class at a time (All classes → class buttons), scoped by the Unit/Lesson filters;
  students × objectives (grouped by lesson), "Need work" % row (needs ÷ students with a status), top 3 objectives needing work, Lesson order / Most needing work first,
  click a square → that student's profile opened on that objective (MAST.mount focus), Back returns. Old script → "needs the updated live class script (13 Dec 2026 y)".
- Test tools/tests/tgrid.py (mastsrv.js gained __classes).

## BACKLOG (J, 13 Dec 2026): class coverage / resume — explore later, not now
- Record per class how far each lesson got (L.O. reached; semi-automatic from the teacher's slide, confirmed at the end). "Resume at L.O.2" next period (still with a Do Now at the start).
- Use it to filter unit tests, Revise checks, practice tiers and exit tickets to what was taught; show "Not taught yet" (distinct from Not checked yet) on profile + class grid.
- Later: carry straight on into the next lesson (specific warning; skip that lesson's Do Now when crossing mid-period; cross-lesson bring = L9 channel says "go to L10", home opens it).

## 13 Dec 23:43 — U1-L2 Tracking calculations released
- make_u1l2.py → u1-l2.json; u1-l2.lesson.js (explorer "tracking grid": column handle 2–12, tap a cell → full rows shaded + c×(r−1)+k; 5 guided steps → free play with "see its whole column" = c×n−back); u1-l2.checks.js.
- u1.common.js ngrid gained fill / rowlab / heads (L1 re-rendered: grid slides pixel-identical, so L1 changed only by hash).
- Tests: tex2.py (explorer), tkw2a.py (key words), tsim2a.py (SIM; choice parts now skipped in the a≠parts check), tu1s2.py (marking incl. problem). All pass, no errors.
- test_rules: U1-L2 o() rules + STEPS2 (cell, nth, where, pos, cols[R], xt ratio[P]) + GENS2 (rows, nth). Backup test_rules.v86.py. sim1: broken rules {} for L1–1 and L1–2.
- pmap.json u1-l2; publish PAGES; recap bank u1-l2 (18 questions).
- Drive: u1-l2 2de8c63678e4, u1-l1 e743136ce585, u1-test 70caf2e92741, home 73e72e873f03, recap 9d2004d3b757, manifest. Superseded versions trashed.
- Next: U1-L3 Generalising linear sequences.

## 13 Dec 23:58 — U1-L3 Generalising linear sequences released
- make_u1l3.py, u1-l3.lesson.js (explorer "sequence bars": bar 1 = first term, bar 2 = difference, other bars free; bars drawn as first term + jump blocks; scale refits after each drag; 5 guided steps → free play), u1-l3.checks.js.
- L.O.1 linear = constant difference, grid columns linear, missing terms. L.O.2 first term + (position − 1) × difference, any term, which position.
- Tests tex3 / tkw3a / tsim3a / tu1s3: all pass, no errors. test_rules U1-L3 section + STEPS2 (gap, nth, pos, first[R], meet[P], xt pct[P]) + GENS2 (lin, jumps); backup v87. sim1 L1-1..L1-3 broken {}.
- Drive: u1-l3 8384f523b4b9, u1-test 1fd6c4402690, home e4e60aa71db7, recap cab83448e607, manifest. Superseded trashed.
- Next: U1-L4 Position-to-term rules (formalise d n + c, use and identify, reasoning). Do Now: Y = U1-L3, W = Y7 U17 L8 Percentage increase and decrease, M = Y7 U16 L4 Rule of four, Yr = Y7 U1 L4 Multiplying and dividing by 10 and 100.

## 14 Dec 00:07 — U1-L4 Position-to-term rules released
- make_u1l4.py, u1-l4.lesson.js (explorer "rule machine": × n and add sliders, bars = zero term + n blocks of d, negative add shown as a dashed cut, 0th bar, target outlines; 5 guided steps → free play), u1-l4.checks.js.
- L.O.1 use dn + c (terms, far terms, is X in / which term). L.O.2 find the rule (difference × n + zero term), check a rule, reasoning.
- Tests tex4 / tkw4a / tsim4a / tu1s4: all pass. test_rules U1-L4 + STEPS2 (term, which, rule, two[R], meet[P], xt pct decrease[P]) + GENS2 (sub, rule); backup v88. sim1 L1-1..L1-4 broken {}.
- Drive: u1-l4 8fe68595ee6d, u1-test a430e34e0cc8, home 3d8434ba749b, recap ea17714e72d9, manifest. Superseded trashed.
- Next: U1-L5 Number grid sequences (descending): descending linear sequences via number grids; form them; position-to-term rules for any linear sequence (negative multiplier); multipliers. Do Now: Y = U1-L4, W = U1-L1, M = Y7 U16 L5 Ratio and proportion, Yr = Y7 U2 L1 Multiplication.

## 14 Dec 00:17 — U1-L5 Number grid sequences (descending) released
- u1.common.js: seq shows negative terms with a true minus; ngrid o.up reverses the arrows (red, −cols). Backup u1.common.bak_l5.js. L1–L4 republished for that (hash change only).
- make_u1l5.py, u1-l5.lesson.js (explorer "upside-down grid": columns handle 3–10, 5 rows, tap a start, ↓/↑ direction, ×1/×2/×3 multiplier; 5 guided steps → free play), u1-l5.checks.js.
- L.O.1 descending: read grid columns upwards, past zero, missing terms. L.O.2 rules z − dn for any linear sequence, using them (negative terms), multipliers.
- Tests tex5 / tkw5a / tsim5a (a≠parts check now handles minus signs: use tsim5a as the template from now on) / tu1s5: all pass. test_rules U1-L5 + STEPS2 (next, gap, rule, which, mult[R], meet[P], xt ratio[P]) + GENS2 (past, zero); backup v89. sim1 L1-1..L1-5 broken {}.
- Drive: u1-l1 f3328c4fa735, u1-l2 cea962b31a25, u1-l3 d1864e09f1ea, u1-l4 d8a00768658a, u1-l5 208d5af924e8, u1-test de22a8ce830d, home d2f8bc4a1db1, recap e9b218a26419, manifest. Superseded trashed.
- Next: U1-L6 Tracking calculations (dot chains, from Y7 U6): form tracking calcs from dot-chain sequences; compare approaches. Do Now: Y = U1-L5, W = U1-L2, M = Y7 U16 L6 Ratio and proportion, Yr = Y7 U2 L2 Commutativity.

## 14 Dec 00:39 — U1-L6 Tracking calculations (dot chains) released
- New diagram EXTRA_GRAPHS.dchain registered inside u1-l6.lesson.js (lesson JS runs before buildSlides, so no u1.common.js change): {a, d, k, view: "start"|"groups", sel, tap, hideTot, kmin, nolab}; white card background; rows sized as if ≥ 4 rows. To reuse in L7/L8, copy it or move it into u1.common.js at the end of the unit.
- make_tests.py svgOf now includes s.dchain (backup make_tests.bak_l6.py).
- make_u1l6.py, u1-l6.lesson.js (explorer "dot chain builder": first chain / group sliders, grouping switch, tappable terms; 5 guided steps → free play), u1-l6.checks.js.
- L.O.1 dot chains: first + (n − 1) groups. L.O.2 comparing approaches: groups of the difference with dots missing/extra (dn + c), check they agree, choose.
- Tests tex6 / tkw6a / tsim6a / tu1s6: all pass. test_rules U1-L6 + STEPS2 (term, which, group, first[R], meet[P], xt bead cost[P]) + GENS2 (groups, rule); backup v90. sim1 L1-1..L1-6 broken {}.
- Drive: u1-l6 1e36770c6a9c, u1-test 117e27680c8d, home 63ee0f3c2659, recap c778e2a54e6d, manifest. Superseded trashed.
- Next: U1-L7 Generalising linear sequences (growing patterns): linear vs non-linear patterns; position-to-term rules from patterns; informal non-linear reasoning. Do Now: Y = U1-L6, W = U1-L3, M = Y7 U16 L7 Dividing into a ratio, Yr = Y7 U2 L3 Multiplication.

## 14 Dec 01:15 — U1-L7 Generalising linear sequences (growing patterns) released
- New diagram EXTRA_GRAPHS.tiles registered inside u1-l7.lesson.js (families FAMA7: bar{d,c}, L, plus, sq, rect{e}, stair, T, ring; options k, from, counts, hideCnt, sel, tap, plain). Each pattern gets a slot at least as wide as its label. make_tests.py svgOf now includes s.tiles.
- make_u1l7.py, u1-l7.lesson.js (explorer "pattern lab": family buttons, patterns-shown slider, table of tiles + differences; 5 guided steps → free play), u1-l7.checks.js.
- L.O.1 linear vs non-linear growing patterns. L.O.2 rules from the picture (2n + 1, 4n + 1, T-shapes), informal non-linear rules (n × n, n × (n + 1), staircases, borders).
- Tests tex7 / tkw7a / tsim7a / tu1s7: all pass. test_rules U1-L7 + STEPS2 (lin, which, T, quad[R], border[R], xt tile cost[P]) + GENS2 (lin, rule); backup v91. sim1 L1-1..L1-7 broken {}.
- Drive: u1-l7 d94d21c4eb81, u1-test 0da357c0b2ff, home 59c2189be8ed, recap 021333ab53b1, manifest. Superseded trashed.
- Next: U1-L8 Position-to-term rules → term-to-term rules: sequences from a term-to-term rule and starting number; identify term-to-term rules for a range (add, subtract, multiply, Fibonacci-like); compare types. Do Now: Y = U1-L7, W = U1-L4, M = Y7 U16 L8 Dividing into a ratio, Yr = Y7 U2 L4 Associativity.

## 14 Dec 01:51 — U1-L8 Position-to-term rules (term-to-term rules) released — YEAR 8 UNIT 1 COMPLETE (L1–L8)
- make_u1l8.py, u1-l8.lesson.js (explorer "sequence machine": add / subtract / multiply / add-the-two-before, start + amount sliders, seq diagram with labelled jumps, type + position-to-term readout; multiplying sequences show terms < 10 000 only; 5 guided steps → free play), u1-l8.checks.js.
- L.O.1 term-to-term rules + starting number (add, subtract, multiply, two-step). L.O.2 identify rules (linear, multiplying, Fibonacci-like) and compare with position-to-term rules.
- Tests tex8 / tkw8a / tsim8a / tu1s8: all pass. test_rules U1-L8 + STEPS2 (mul, two, fib, far, back[R], gap[R], xt club cost[P]) + GENS2 (double, lin); backup v92. sim1 L1-1..L1-8 broken {}.
- Drive: u1-l8 ec1ce1cd2d00, u1-test cc2ab2d3b8f3, home 12c18266e9c4, recap f3560e058e4f, manifest. Superseded trashed.
- Tidy-up for later: dchain (L6) and tiles (L7) diagrams live in their lesson.js; move them into u1.common.js only if another unit needs them (that would republish all U1 lessons).
- Next (J's plan): Y8 Units 2–3, then Unit 4 rebuilt in the engine keeping the games (Gradient Slash, Laser Line, Temple Escape), then Year 7, then Year 9.

## 14 Dec 2026: live screens show the student's own questions (engine release, all 100 lessons)
- Bug (J): the teacher's live view of a student showed a different Build-it-up question from the student's screen. The live view is a
  fresh copy of the lesson built from the student's saved work, and Build-it-up / Extension questions were made with Math.random and
  not saved, so every copy (and every reload) made new ones.
- Fix: lesson.html `seeded(key, fn)` (next to mountBuildUp). It saves a seed `state.rs` with the student's work and runs fn with a seeded
  Math.random. Build-it-up cards use key `bu:<title>:<card>`. u6Ext in u1,u5..u14 .common.js uses `ext:<level>:<S.n>`, where S.n goes up
  on New question and on a level change, so the question on screen is fixed by the saved work. Lessons with old saved work
  (no rs) get a seed on first load: their current questions change once.
- U6-L1: named counters drawn in their colours (u6.common.js bar takes o.colors; u6-l1 DOTC6/DOTS6 map; white counters keep the ink outline).
- Tests: /tmp/bu/tseed.py <lesson>: student page, then the live view built exactly as the wall does (iframe srcdoc = mirrorDoc(state)),
  then a reload. Build-up and extension match in u6-l1, u1-l8, u12-l1, u14-l1. NB a set_content page has no origin, so localStorage
  throws there and the state comes up empty: always test the live view in an iframe inside the lesson.
- Drive: 100 lessons + manifest 1krMS5ie4shAN3IlrF5TYae5v8uCXbLaE; 101 superseded files trashed. Older duplicate versions
  from earlier releases are still in the folder (harmless; the manifest names the live ones).

## 14 Dec 2026 (pm): single-student screen locks; units always in number order (all 100 lessons + home)
- Locks (lesson.html): mon/lk {on,at} is still the whole-class lock. New mon/lks {"h<mtHash(CLS|name)>": 1 locked alone | 0 left
  unlocked while the class is locked} + mon/lksAt (kept fresh every minute by the teacher's page; stale after 2½ min, like lk).
  Student: lks[me] wins over lk. CC.ind on the teacher side; ccLockOne(cls,name,lock); ccLock(on) clears lks (fresh start).
  Teacher refresh restores both. Live screens wall: a padlock on each tile (span[data-lk] inside the tile button, so mouse only),
  "🔒 Lock / 🔓 Unlock this screen" in the large view (keyboard route), 🔒 next to locked names in the list; the wall's existing
  data-cc="lock" button is the lock-all. Labels: "Lock all screens · n locked" / "Unlock all screens · m:ss · n left unlocked".
  Tests: /tmp/bu/tlock2.py (3 students; tile, lock all, unlock one, large view, both refreshes), /tmp/bu/tcc2.py (old class lock).
  Restart /tmp/bu/mock.py before each run, or students from earlier runs give duplicate tiles.
- Unit order: HOME.unitSort (home.js) sorts units by year, then the lowest unit number in their lesson ids, whatever the
  Lessons-tab order. Used by the student home page (and "All lessons", progress chart), staff Lessons library and Teach tab.
  Unit drag / ▲▼ removed from the Lessons library (lessons within a unit still move). The unit the student is on
  (latest lesson) opens first in All lessons and is the chart's starting unit.
  NB for Year 7/9: lesson ids must not clash with Year 8's (U1-L1 is taken) — the sort, pid() and the manifest key on the id.
- Drive: 100 lessons + home 64e7cd2258da + manifest 1Bte9_hVPlPKEn0TGr6-nK1zsHPr5O7Eg; this morning's 101 + old home trashed.

## 14 Dec 2026 (pm 2): the board (🖼 Show on board) shows the question (all 100 lessons)
- J: the board showed only answers. Its question bar used QTEXT, which holds only questions the teacher's own page has drawn
  (and the teacher's own numbers). Now each pupil's own question comes from their saved work: W[u].st[key].q, taking the
  version (key~n) their notepad working is on, else the base key. Note the wall's redraw of a student's screen rewrites
  w.st[k].q with exactly what the student sees, so it is their real question.
- Bar: One piece = that pupil's question; Right next to wrong = one question if A and B match, else the label + "A and B had
  different numbers" and each card shows its own question (.anb-cq); Wrong answers = the shared question, or a note that numbers
  differed. anbClean() strips anything that runs from a student-sent question (scripts, on* attributes, javascript:/data: links
  except data:image, foreignObject, iframes, forms).
- Not shown yet: a question's diagram (graph) — only its text is saved with the work.
- Test: /tmp/bu/tanbq.py (two students; same numbers; different numbers set on the board's list; planted script).
- Drive: 100 lessons + manifest 1TIJAP3qjVTjzEZXYQoZTOXlW7WXk9sxj; the 13:46 set + its manifest trashed (home unchanged).

## 14 Dec 2026 (3) — Exit ticket fix-it + next-day B (engine-wide)
- A ✗ no longer opens Exit ticket B straight away. Per wrong question i: fix-it card (exFixCard: look again = A question/answer + cycle concept; then a SIM similar question with 3 tries/hints/"Try a similar question"). Done = state.exF{i}.done.
- B question i opens only when fix-it done AND a later calendar day than the ✗ (exWrongAt: auto = time answered; written = first time the student saw the teacher ✗). B already started before this release stays open (exBStarted).
- Waiting card .exb-wait says what's needed and the date it opens. Same flow for written exits (exWCard).
- Home "Do next": "🎟 Exit ticket B: <lesson>" for auto-marked exits handed in before today with a wrong A and no B result.
- No Code.gs change. Manifest 1L0slaU6-ZiD0oT8BGXIz9Z0FUgkXdQVA, home 2c142227c6a9. Tests: /tmp/bu/texfix.py, texw.py, tu1s8.py.

## 14 Dec 2026 (4) — MIND THE GAP (in progress; J's spec agreed in chat 14 Dec)
Spec (J): student tab "Mind the Gap" (personalised; topic = subtopic = lesson objective/cycle). Fed by: Do Now wrong, exit A/B wrong, unit test wrong,
low LO-question score (proposed <60% right first time or <half answered; not yet confirmed). Removed when: unfinished lesson finished well, or
topic reaches the student's TARGET level (teacher sets per student: Emerging/Expected/Exceeding; teacher tab + student profile, synced) and student
presses "Remove from my list". Levels: 3 bars, lighter->darker theme green, named Emerging/Expected/Exceeding; up a level after 5 right in a row
in that topic (wrong resets the run; never drops a level). No repeated question, random order. Cards: lesson no., topic name, Preview pop-up
(one example per level). Mixed mode = all topics, random. No topics -> mixed across everything. After a wrong: show answer + method.
Types: each subtopic has ~3 question types; weighting per student per type per level (levels start fresh): wrong -> type x2 as often; 3 right
(not necessarily in a row) -> x0.5; 6 right -> x0.25 (floor); a wrong after that -> back to x1. Teacher profile shows type strengths; a type clears
when put right in lesson, Fix my mistakes or Mind the Gap. Trial = Unit 5 only. Mock-ups: artifact 68d52463-b6ec-43fd-af85-b1501c792543.
Done so far:
- tools/make_gap.py <unit> <lessons…>: playwright over out_<lesson>.html, SIM.make per slot (60/slot) + gap/<unit>_extra.js (GAPX extras) -> gap/<unit>_raw.json
- gap/u5_extra.js: 43 extra generators filling every empty type x level cell (keys "<ci>-<type>-<lv>").
- tools/gap_types_u5.py: TYPES[lesson] = [(labels, classifier(q))] per subtopic (49 types; L7#2 type0 relabelled "Estimate a calculation (2 or 3 numbers)").
- tools/gap_bank.py u5 -> gap/u5.json {unit, subtopics:[{id "U5-L8#1", lesson, o, name, types, preview[3], items:[{s,lv,t,q,p,a,h?,svg?,k}]}]}
  6744 items, 2.1 MB, all 147 type x level cells covered, 419 items untyped (t=-1).
Next: Code.gs (topic list per student from mastery sources + target levels + per-type tallies), home.js tab + carousel, staff.js tab + profile,
lesson-side type evidence (activity/practice slots -> types via classifier), Do Now -> lesson/objective tags, tests, release (Code.gs redeploy).
Server plan (not built yet): reuse the mastery evidence (mastAdd hooks). New sheet "Gap": per student per objective {in, why, at, got(0-3),
streak, removed, types:{lv:{t:[right,wrong,state]}}}. Entry from evidence src exit/exitB/test (right<out), lesson (right/out<0.6 or < half answered),
Do Now (needs Do Now keys -> source lesson/objective via dnBank). Removal: later "lesson" evidence >=0.6 when why=lesson; or got>=target and the
student presses Remove. Target per student: new column in "Students" sheet (not the existing "Level" column). Lesson-side type evidence: slot ->
majority type from gap/u5.json (instance-level types only inside Mind the Gap itself).
MtG rules agreed 14 Dec 21:33 (supersede earlier): adds from Do Now wrong (+ that type up; Y7->Y6 Do Nows only recorded), exit A wrong (+ wrong types up),
unit test wrong, LO activity section <70% right first time OR <70% of the questions in the sections they were given answered. Exit B right cancels an
A-caused entry; a good exit A/B never removes an activity-caused entry. Green weak -> yellow >=70% first time removes; yellow weak is NOT removed by a good
red; red weak adds only if the student's target is Exceeding; exit wrong after a good section still adds; finishing an unfinished lesson well removes.
Thresholds (70/70) set per class on the teacher MtG tab. OPEN: yellow weak with an Emerging target — add or not?
MtG starting level (14 Dec 21:42): a subtopic starts at the level of the section failed (lowest if several); failing below target = real level.
Sections only add when at or below the target (Emerging target + weak yellow = nothing; Expected target + weak red = nothing).
Unit test: level of the question got wrong. Do Now and exit ticket: start at Expected, but if they don't get 5 in a row within two tries, drop to
Emerging (try = a run ended by a wrong answer; awaiting J's confirmation of that reading). A later lower failure drops an existing topic's level.
Built 14 Dec (not released): Code.gs MtG module (end of file: gapFromStats/gapFromTest hooked in saveChapter/utSubmit; GET gap, gapclass; POST gapans,
gaprm, gaptarget, gapthr; sheets "Gap", "Gap targets"; ruleOf gains gapF/gapD) — tools/tests/gap_test.js 23/23 (mastsrv.js has __gaphandin/__gaptest/__level).
Lesson: build.py injects L.gapMap from gap/<unit>_map.json; chapterStats dn[i].o/gt or src, exit[i].gt, exitB[i].gt. Bank page out_u5-gap.html
(publish.py GAPS). home.js: "Mind the Gap" tab (gapView/gapRun/gapPick/gapStep, mg-* CSS injected). /tmp/bu/tgap.py e2e passes (mock forwards gap*).
NOTE for J: sections have 3 questions, so 70% first time = all 3 right.
Staff side built 14 Dec: analysis.js GAPT (tab + profile section [data-gapp] after [data-mast]); staff.js nav "gap" (Classes and students);
build_home.py inlines window.GAPNAMES (gap/names.json from gap_bank.py). Test /tmp/bu/tgapstaff.py passes (targets, whole class, thresholds, profile).
NOT DONE: (1) types cleared/updated from lesson questions and Fix my mistakes (plan: lesson sends gt per qs from L.gapMap slot types; server caches
slot maps per lesson for fixmark); (2) release: publish (all U5 lessons rebuilt for gapMap + home + u5-gap), Drive upload, Code.gs redeploy by J.
Ask J first: sections have 3 questions, so 70% first time means 3/3.

## 14 Dec 2026 — RELEASED: Mind the Gap (Unit 5 trial)
- 102 files live (100 lessons, u5-gap ce3822f352b9, home a72864e2ee1c); manifest 1YXY0FmH41XPB0HMycxeTRHa2PkKhBHQT. Previous batch (15:43–15:50) + manifest 1L0slaU6… trashed.
- Code.gs "14 Dec 2026 z" needs J to redeploy (Manage deployments) + run copyLessonsNow. z includes y.
- Assumptions told to J: Do Now wrong = not right first time; default target Expected; only Unit 5 topics added.
- Agreed rule: new lessons have 5 questions per section (green/yellow/red); existing lessons move 3→5 later. Thresholds proportional.
- Next: roll MtG to Units 6–14; To mark redesign build; Needs you / Class mistakes design.

## 14 Dec 2026 — AGREED (not built): To mark = practice effort check
- Silent monitoring, no minimum. Flag if student's working < markscheme amount by more than 20% (admin-adjustable, Set-up → Settings, owner/admin only).
- Flags: ticked steps + little working; wrong + little working; right + little working.
- Final answer: one attempt, locked, computer-marked. Students still self-tick in-between steps. Explain/draw/show-that keep self-marking → To mark.
- J's weights (markscheme amount): ÷ 3, fraction line 1, × 2, + 2, √ 1, − 1, each digit 1, each letter 1, power = its own characters, ( 1, ) 1, = 2 (from first message).
- Open: weights for other symbols; whether typed input uses the same weights; feedback flow (Fix my mistakes + Feedback section) to be discussed with J before deciding where book questions/fixes/relearn/skips/replies go.
- J's weights (15 Dec, completes the table): decimal point 1, comma 1, < 1, > 1, ≤ 2, ≥ 2, % 3, ° 1, π 3, ratio colon 2, ± 3, negative sign 1.
- Typed/maths-keyboard input is counted with the same weights as handwriting (typed ÷ = 3), so both are measured the same way. Handwriting is counted by pen strokes.

## 15 Dec 2026 — BUILT, NOT RELEASED: book questions retired (J's decision)
- home.js: bqState() returns null (no card, no Do next item); Feedback keeps marked ones as history ("not right" instead of "try again").
- staff.js: waiting() = [] ; To mark page is practice + fixes + stuck only (class filter); To mark nav/tile teachers only; Lessons/Settings book-question controls removed (bqDays kept as stored).
- analysis.js: KPI tile, feedback line, student table column, CSV columns, profile column + card removed.
- Code.gs unchanged (no redeploy needed); data stays in the "Book questions" sheet. BQBANK kept: Fix my mistakes, objective titles and lesson titles use it.
- Backups *.bak_nobq.js. Test /tmp/bu/tnobq.py: no mentions on any staff tab or student page, 0 errors, with an old book question in the data; tgapstaff passes.
- Release with the next batch (home only changes in dist).

## 15–16 Dec 2026 — J's decisions on the feedback clean-up (design agreed, NOT built)
- Fix my mistakes (automatic tab) RETIRES, with skip requests and "Practise a lesson". J will finish Y8 Units 1–14 so MtG covers all Year 8.
- MtG shows the original wrong question first ("Why this is here"), so it doesn't feel like extra work for no reason. Open: all wrong questions of a weak section or just the first; shown once or kept.
- Wrong practice answers do NOT feed MtG: practice has its own chain (To mark → Relearn / Redo).
- Relearn = the reteach step for PRACTICE questions only (full working). Fix it retires (merged). MtG covers exit tickets, Do Now, L.O. activities. Effort check applies INSIDE Relearn. Relearn already supports tp-<tier>-<i> keys (kind "prac", pcQ) — adjust, not redesign: "why you're here" shows their working, locked answer, group misconception; group send from To mark.
- Relearn AUTO rules: per practice SECTION; accuracy out of questions ATTEMPTED (a pass = right answer AND enough working); right answer + too little working counts against. Default fires straight away at hand-in; each teacher can change that permanently from To mark. Thresholds teacher-set per class (like MtG); later a SCHOOL admin (each school its own; not J) can override. No cap by default; optional cap.
- To mark: groups auto-made by same wrong answer; teacher drags and drops students between groups; feedback per group (can be the teacher's notepad worked example), attachable after Relearn is set.
- REDO (To redo) = only questions the teacher picks "Redo" for (a one-off question; no reteach/MtG). Same question, blank notepad, old work kept. Views: full-screen notepad (question at top); side by side: teacher worked example | active; old working + teacher feedback | active; old working | teacher worked example.
- UNFINISHED work does NOT go in To redo. Student All lessons tab: view toggle → grid of lessons: complete / incomplete / not started; small count beside the All lessons tab. The daily auto-set ("finish these"/"do this lesson") RETIRES, replaced by a small pop-up reminder, via a new student NOTIFICATIONS section (feedback, redo, relearn, incomplete lesson…).
- Teacher: class grid of lesson statuses REPLACES Outstanding work; click a lesson → who's complete / incomplete / not started. The "set number" thresholds for completion are set there (default = the class's MtG/Relearn completion parameters).
- Categories renamed Bronze/Silver/Gold → Emerging/Expected/Exceeding. (Superseded 21 Dec 2026: NOT merged with the MtG target.)
- 21 Dec 2026, J: every student has TWO independent settings. Lesson level (0 Not set/nothing expected, 1 Emerging, 2 Expected, 3 Exceeding): the standard for a lesson to count as done; falling short sends them to Mind the Gap. Mind the Gap level (0 off, 1 Emerging, 2 Expected, 3 Exceeding): the standard to clear Mind the Gap once sent there; can be lower (kindness) or higher (consequence) than the lesson level. MtG level 0 = off is new-platform only. Today's Code.gs stores the MtG target as 0–2 (= new 1–3). See platform/DECISIONS.md.
- COMPLETE (category requirements; do not affect MtG/Relearn triggers): all levels: key words (after retry) + concept corner + Exit ticket A. Emerging: ≥50% Do Now attempted, set number of Green activity and Green practice. Expected: ≥75% Do Now, all Green + set number of Yellow (activity and practice). Exceeding: 100% Do Now, all Yellow (NOT Green) + set number of Red. Explore and Exit ticket B not required.
- Effort weights (markscheme amount): ÷3, fraction line 1, ×2, +2, √1, −1, =2, digit 1, letter 1, power = its characters, ( 1, ) 1, decimal point 1, comma 1, < > 1, ≤ ≥ 2, % 3, ° 1, π 3, ratio colon 2, ± 3, negative sign 1. Typed input uses the same weights. Flag if working < markscheme amount by more than 20% (adjustable). Silent: no minimum shown to students. Flags: ticked steps + little working; wrong + little; right + little. Final answer one attempt, locked, computer-marked; students still self-tick in-between steps; explain/draw/show-that keep self-marking → To mark.
- Still open: manual Redo result → To mark? wrong again → Relearn?; who owns the 20% setting (school admin or J while calibrating); notifications list details.
- 16 Dec (J): manual Redo wrong again → goes to Relearn and STAYS there (it's on the student). Never comes back to To mark as unaddressed; teacher sees a status "sent to Relearn" and can go back to it. Relearn results are status, not To mark items.
- 16 Dec (J): MtG "Why this is here" card shows at most 2 of the wrong questions.

## 16 Dec 2026 — MULTI-SCHOOL (agreed approach: multi-school-READY now on Apps Script/Sheets, database move later)
- Every record/key carries a school ID; settings in levels (company default → school → class/teacher where allowed); roles: Company (J), School admin, Leader, Teacher, Student/Parent; one data layer so the database swap later is one layer; school built into each school's sign-in link.
- J: Company must be able to SEE AND EDIT any school's data (support, fixing students' details, bugs). Proposed safeguards (to agree): enter a school explicitly in a support mode; every company action logged and visible to that school's admin.
- Open: own school name visible to its staff?; level 0 "no category" retires?; agree roles + settings-level tables (incl. who controls the 20% effort threshold).
- 16 Dec (J): support-mode + company action log agreed. School staff see their OWN school name; other schools' names hidden. Leaders/teachers can manage students + sign-in codes IF their school admin grants it. Effort threshold, practice marking mode, MtG thresholds: school admin can override, and leaders/teachers too if the school admin grants it; COMPANY retains overall control. Level 0 STAYS ("not set": e.g. severe SEN/EAL).
- 16 Dec (J): Relearn section thresholds, completion numbers per colour, Relearn fire mode and cap ALSO follow: company default → school admin → leaders/teachers if granted; company keeps overall control.
- 16 Dec (J): Company CAN LOCK settings (schools can't override) and grants/revokes a school's overall access (paid subscription). Permissions granted by school admin BOTH per person and per role. "Not set" (level 0): NO completion expectations at all; still feeds MtG and Relearn.
- 16 Dec (J): spec doc "SucceedEd multi-school spec" https://claude.ai/artifact/5rTFfjAYrfSa19teFHgaTV. J = school 1's School admin (school 1 = his current school). Per-person grant beats per-role. Override permission = a switch per setting. Subscription: school can export until it ends; then data kept (J proposed 6 months; Claude suggested ~90 days, open) then deleted.
- 16 Dec (J): retention after a subscription ends = 90 DAYS: no sign-ins; school can request an export; renewing restores everything; then permanent deletion + confirmation to the school; period stated in each school's data-protection agreement. Spec has no open questions left.

## 16 Dec 2026 — BUILT: multi-school ready (Code.gs "16 Dec 2026 a"), released with book questions retired
- Design: each school its own records file + folders ("SucceedEd schools/<id>/…"), its own script properties ("S|<id>|NAME") and cache keys. School 1 ("s1") keeps every old name. Registry: script property SCHOOLS. Request picks school by ?sc= (pages add it) or d.sc; none = s1.
- Roles: company = TEACHER_KEY + CO_USER (first: OWNER_USER of s1); in another school the company is owner with support:true and every POST change is logged to that school's "Company actions" sheet (school admin reads it under Set-up → School). Account role "admin" = school admin (internally role owner).
- Permissions (PERMS per school): roles{teacher,leader} + people{user} (person wins). Keys: students, set:pmark, set:gap, set:effort. s1 default: teachers students + set:gap (as before). mayStudents() gates classes, codes, newcodes, rename, sidlink, parentcodes.
- Settings chain: CO_DEFAULTS (pmark box, gapF 70, gapD 70, effort 20) → school SETTINGS → class CLASS_RULES; CO_LOCKS {pmark, gap, effort} win. settings() returns resolved + school raw + defaults + locks.
- Company ops: POST t=co op list|add|rename|off|on|defaults|locks. Subscription off: no sign-ins (company still can); export (zip of CSVs, t=export); daily companySweep deletes 90 days after off (folder trashed, props deleted, Firebase S/<id> + ks/<id> removed, admins + company emailed). s1 can't be switched off.
- Live: other schools under S/<id>/L/<lesson>, teacher claims tk/<id>/<uid>, school key ks/<id> (LIVE_SECRET, given to the school's owner-role staff as jw-live-sk). Rules added by firebaseSchoolRules() from hostingCheck once a 2nd school exists. s1 unchanged (L/, t/, k).
- Pages: brand.SC_SHIM in every page head (window.__SC; fetch/sendBeacon to the script get ?sc= when not s1). Loaders for another school: SCHOOL=s2 python3 build_loader.py <id> <out> (bakes window.__SC).
- Staff UI: Set-up → Permissions, School (export + company log); Company → Schools (add, rename, go inside, end/renew, defaults + locks); support banner; Settings → Thresholds card; accounts role "School admin".
- Tests: tools/tests/gassrv.js (real Code.gs in Node, serves /exec, /page/, /rt), schools_test.js (52 checks), tschools_ui.py (23 browser checks). Build inputs restored after the container reset: /home/claude/mathfmt.js, /home/claude/tools/core.js (from built pages), /tmp/kx (katex 0.16.9), /tmp/fs (@fontsource), brand_icon_180.png; /home/claude/web is a symlink to the repo's src (sync_github.py handles it).

## 16 Dec 2026 release (multi-school ready + book questions retired)
- 101 pages (100 lessons + home a99153ab6804) uploaded to Drive at ~21:58Z; manifest d7352f1c… uploaded last; 102 superseded files trashed; u5-gap ce3822f352b9 unchanged.
- Code.gs "16 Dec 2026 a" must be redeployed via Manage deployments, then copyLessonsNow.
- Tests: schools_test 52/52, tschools_ui 23/23, gap_test 25/25, mast_test ALL PASS.

## 17 Dec 2026 architecture decisions (agreed with J, not built)
- Move off Apps Script/Sheets/Drive BEFORE the To mark / Relearn / Redo rebuild.
- Records: PostgreSQL (Cloud SQL via Firebase), London (europe-west2). Start at the smallest size, step up when real usage says so.
- Live lessons stay on Firebase Realtime Database (check its region; move to London if not).
- Server code: Cloud Functions / Cloud Run (London). Sign-in: Firebase Authentication (codes + school Google/Microsoft).
- Hosting: Firebase Hosting, deployed from GitHub on push. Drive copies, loaders and manifest retire.
- Separate sites from ONE codebase: student site, staff site (teachers, leaders, school admins), company console (J only, stricter sign-in). One public front door with a Student / Staff login that routes to each site. Lesson pages are built into both student and staff sites.
- Repo to go private before selling. Pay-as-you-go Firebase plan needed (J adds card himself); set a low budget alert.
- Product name/domain: "Succeed Education" is taken; new name being chosen.
- Scale (agreed 18 Dec): Firebase is fine for 50 schools on the paid plan. Design live lessons to send strokes in small batches (every 1-2 s) and to allow schools to be spread across several live databases (1,000 writes/s soft limit per database). Load-test against simulated multi-school traffic before onboarding a second school.
- Name: J leaning to "FigurEd" (said "figured"). Trademark + domain checks before buying. Build can start on Firebase's temporary addresses; domain needed before moving UTC students or showing other schools.

## 30 Dec 2026 — one maths formatter, toTex in its own file, fonts built in (released)
- Every lesson now uses `src/u11lib/mathfmt_u11.js` (build.py no longer picks by unit; u7lib/mathfmt_u7.js and shared/mathfmt.js are unused by lessons). Changes to it: letters in any Latin, Greek or Cyrillic script count as letters (translated key words no longer get maths pieces inside them); abbreviations like "s.f." stay text; "10s" after a number is text unless the string uses s as a variable or it's followed by an operator or a power ("2s²" stays maths); a unit after a number ("2 m", "15 m²", "cm³") is text; r is now a variable (circle lessons).
- `toTex` (with FR, SUP, SUB and the tight thousands comma) moved from lesson.html to `src/shared/totex.js` (ES module). build.py inlines it at `/*TOTEX*/`, dropping "export". The student and staff sites import the same file.
- Google Fonts removed. Nunito (latin, latin-ext, cyrillic), STIX Two Text (latin, greek, upright and italic) and Lexend 500–700 are built into each page from `src/fonts_src/` (licences in `fonts_src/licences/`); build.py now takes every font from there, not /tmp, and fails if a page still names fonts.googleapis or fonts.gstatic. My book's "Save as PDF" copies the page's own @font-face rules instead of linking Google. Pages grew by about 0.4 MB.
- Checked: all 109 lessons run every string through tex() with no KaTeX errors and no page errors; U3-L1 tests pass; a loaded lesson contacts only Firebase sign-in and Apps Script.

## 31 Dec 2026: engine release, all 119 lessons
- Coordinate answer boxes show the question's own hint when it sets one (`p.ph`), so a single-point answer says "(x, y)"; open answers keep "e.g. (1, 4), (2, 5)".
- With answers shown, an activity column's diagram shrinks to fit (min 80px) and the column scrolls if it still runs over, so nothing is cut off. Found on U3-L7 green (diagram clipped, no scroll); checked on U3-L5, U3-L7, U4-L1, U4-L2.
- Every lesson page re-released to Drive and dist/ (old copies trashed; home, recap and unit tests unchanged).
