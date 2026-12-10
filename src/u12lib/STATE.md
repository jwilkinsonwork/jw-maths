# Unit 12 build state (Bearings, 8 lessons)
Workflow per lesson: as Unit 11 (u11lib/STATE.md): make_u12lN.py (u12lib/common.py + kw.py) → u12-lN.lesson.js → u12-lN.checks.js → chkshape + simcheck (regex includes u12; zero answers allowed) →
build → /tmp/bu/tu6.py u12-lN → marking test (mock build, /tmp/bu/tu12sN.py) → make_tests.py u12 <lessons> → raw_bank_u12.json → test_rules (U12 section) → node sim12.js →
/tmp/bank/make_bank.py u12-lN → publish.py (PAGES; TESTS has u12-test) → Drive upload + manifest + trash old → STATE → sync_github (copy test_rules/make_tests/sim12 to tools/tests) → build_loader.
u12.common.js = u11.common.js + EXTRA_GRAPHS bear (bearing diagram) and bears (panels). BRG(b) unit vector, BRGOF(p, q) bearing of q from p, BEAR(o), BEARS(panels, o), U12ACT = U11ACT.
 bear spec: pts [{n, at, north, dot, lab, lp (label bearing), ls (label size)}], lines [{a, b, dash, arrow, c, t, w}], rays [{at, b, len, dash, c, arrow}], bears [{at, to, t, c, r}] (clockwise arc from north),
 angs [{at, from ("N"/"S"/"E"/"W"/name/bearing), to, t, c, r, right}] (clockwise from → to), grid {kind: polar (rings, step, labels, labelEvery, ringLabels, unit) | sq (x0..y1, axes) | iso (n)}, compass {at, r, eight},
 circles [{c, r, dash, fill, col}], texts, box, nl (north-line length), aspect. CSS: "Bearing diagram" max 440px (392 in columns), "Bearing diagrams" 420px.
Python u12lib/common.py: brg, go(p, b, d), brgof, bear(**o), P(n, at, **o), b3(b) "065°", bears(panels, cols, pa). build.py uses mathfmt_u11 for u12. make_tests svgOf includes bear/bears.
Test: sim12.js (copy of sim11 for out_u12-test.html). CROSS has x_U12_drone (needs U12-L1, speed/time).
Do Now pointers (Y=prev, W=4 back, M=16 back, Yr = Y7 U13 L5..L8, then Y7 U14):
 L1: U11 L12 / U11 L9 / U10 L5 / Y7 U13 L5 Highest common factor;  L2: U12 L1 / U11 L10 / U10 L6 / Y7 U13 L6 HCF and prime factorisation
 L3: U12 L2 / U11 L11 / U10 L7 / Y7 U13 L7 Lowest common multiple;  L4: U12 L3 / U11 L12 / U10 L8 / Y7 U13 L8 LCM and prime factorisation
 L5: U12 L4 / U12 L1 / U11 L1 / Y7 U14 L1;  L6: U12 L5 / U12 L2 / U11 L2 / Y7 U14 L2;  L7: U12 L6 / U12 L3 / U11 L3 / Y7 U14 L3;  L8: U12 L7 / U12 L4 / U11 L4 / Y7 U14 L4
Live Drive ids (00:00 08-12 republish of every lesson; home unchanged): manifest 18d8p7HVSKwXIBE17lNsvdy_cs0D-cWL6, home 1rJMy32FfEDrSmVHvS0FBZH7LP54An4vH (01:55), u12-test 1CZ4TzXJMisvqhCGL0pZs4LoFR64z7ZxS (u11-test 1RiTZBAN-UXtza6hl9-TBkPBp90z3w2Xq); u12-l1 1U2lcCN76LkY1_YdnXNucj85AMtavoinC, l2 1f9Xa4DGHq-8Rzlb0BnLDbjzQhpD6AFVA, l3 1E4wKRPvMhIAQ3hKHqAq5aPLkkBZzmfhP, l4 1ceuNoOGsxBusyAerxffIYtfBogwX_n1q
 u12-l1 1Ohghp5tmwcXQAo-s9o121wHW_XJ73gg2, u12-l2 1zsHLsaBdsm-7p1Y9UHgrgymOciAR1B9j, u12-l3 1kxgdoxjW563oVE6D1FhEOT2fSGY0jsnt, u12-l4 1gTsIHVQM2jtqUH4wFux3qwuiSEV71jdX
 2026-12-07: EVERY lesson (u5-l1 … u12-l3) was re-uploaded for the notepad maths tool, so the per-unit id lists in older STATE files are stale.
 To find current ids: search_files parentId = '1khfpVL0fAqvMf2MuCj7wpGzmat7oLb7f' and match titles "<id> <v>.html" to dist/manifest.json.

## Engine changes 2026-12-07 (second republish of every lesson, 12:20)
- Exit tickets: one go (qCard `once` for exA/exB keys: Submit (one go), then inputs, confidence and button locked; answer not shown if wrong). Test /tmp/mxt/t3.py.
- progressBar(host, label): stage(text, upTo, ms) / set / done / fail / remove. Used by hand-in (liveHandin(…, pb)) and Live screens (connecting overlay .mon-wait, then .cc-prog until every screen arrives).
- Live screens: "Screens in a row 1/2/3" (localStorage jw-wall-cols), grid-auto-rows max-content, .cc-host aspect-ratio 16/10 until the screen's real size arrives; offline tiles short. Test /tmp/mxt/twall.py (RT_TEST build /tmp/bu/l12_rt.html).
- Live class student panel: .lv-dh sticky.
- Live script 7 Dec: hostingDeploy in stages (HOSTED_HASHES, hostingMore one-off trigger, copyLessonsNow()). J must paste it into Apps Script.

## Notepad maths (engine, lesson.html, 2026-12-07)
- √x Maths tool in every notepad: tap the page → MathLive math-field (type / ^ sqrt *, or LaTeX; ⌨ Keys = KS3 virtual keyboard) → stored as d.mt [{x, y baseline, tex, z, c, lk}].
- MX module (before NP): KaTeX lays out "\\displaystyle "+tex in a hidden box; glyphs, border rules and SVG paths are drawn onto canvas (open pad, teacher views, live wall, PDF all via NP.paint).
- MathLive 0.111.4 lives in ml_lib/mathlive.min.js, embedded by build.py as inert <script type="text/plain" id="ml-src" data-ml> (≈850 KB per lesson); started on first use, fontsDirectory/soundsDirectory null (uses the page's KaTeX fonts).
- 13:05 republish: maths items drag (in Maths mode: press-drag a drawn item; ✥ Move grip on the open box, before/during typing); taps on the page keep the open box and start a new one; drops snap to the nearest line on lined paper. Items handled by object (mHit/mEdit(obj)/skipM = object). Test /tmp/mxt/t4.py.
- Synced in both pad payloads (mt), rubber/undo/clear/teacher-lock handle maths; edits in place aren't kept as "gone". Tests: /tmp/mxt/t1.py.

- 13:32 republish: maths keyboard works inside Google Sites. MathLive in an iframe sends its keyboard to the parent page (which has no keyboard), so the field uses math-virtual-keyboard-policy "sandboxed" and the keyboard is placed in the notepad window (.np-win). ⌨ Keys toggles it (remembered in npSet.mkb; default on for touch screens). Test /tmp/mxt/t5.py (cross-origin iframe via http 8790/8791). Manifest 1GRW--cZqTYYZ4QyYVTrm3gOtKZizMGPl; u12-l1 1gbpO-ZcvJ…, l2 13yUWTJh…, l3 1GWknc4W….
- Code.gs "7 Dec 2026 b": propGet/propSet (script properties read once per request), records() opened once per request from a remembered id (rec:records), hand-in folders via folderPath, Hand-in log via knownFile (rec:handinlog), utRows skips column 13, readBook progress from rowStats. Stand-in test /tmp/gas/stub.js + run.js (old vs new: Drive searches 54→11, sheet opens 20→2, same results).

- 14:26 republish: smoother handwriting. PEN module (before NP; INK is the handwriting-recognition module): PEN.draw curves through points (corner rounding capped at R=4 units so long straight lines keep sharp corners), ink width per point in s.q (width×20; no q = even line, so old work draws as before but smoother); PEN.recorder (steady pen: speed-adaptive smoothing tau = 4+10·e^(−v/400) ms; ink: stylus pressure or speed); PEN.tidy on pen-up (Douglas–Peucker 0.3 units, keeps width changes); PEN.points = coalesced events. Notepad draws the stroke being written on canvas.live. Settings: npSet.steady "on"/"off", npSet.ink "ink"/"even" (defaults on/ink). Eraser keeps q aligned. Shared boards and the teacher's marking pen draw with PEN.draw. Tests /tmp/mxt/t6.py (saved data, rubber, settings), t7.py (old vs new pictures, compare.png).

- 15:36 republish: (1) Live tally lag fixed. Students on the live database only check in with the script every 90 s, and the tally read its counts from the script. Now rtMergeLive also merges p.mc, and the tally subscribes to rtPresence (recount 250 ms after a change). Test /tmp/mxt/t8.py: 0.6 s. (2) MCQ/hinge answers were A in 377 of 426. build.py now runs mcq_order.order(L, LID) for u* lessons: deterministic balanced positions (seed lesson id), right answer moved, other options keep their order, why[] and graphs move too, notes relettered (option letters only; "A circle" left alone), m.was = where each option came from. Lessons are still WRITTEN with the right answer at A; the build does the rest. Engine mcMigrate() moves saved picks (state[key].pick, log[].i, mcp) using state.mcOrd[key] (the order each was saved in); renderSec calls mcMigrate(false). Distribution now A 103, B 99, C 100, D 100. Add "keepOrder": true to an MCQ to stop it being moved.

- 20:36 republish (every lesson + new u12-l4): WRITTEN QUESTIONS (pilot on U12-L4; roll out to all 67 after J reviews).
  * Practice (L.tiered rows [lo, q, a, x], written when x.ms = mark-scheme rows; x.twin {q, a, ms, graph}; x.graph): wCard. Write in the notepad → "I've finished: show me the answer" (needs NP.hasWork) → page locked (NP.lock(key, true): lk on strokes/maths, tl on text, d.cr = 1 blue pen), answer + mark scheme shown → student ticks ✓/✗ each row (st.sm), corrects in 🔵 blue pen (CORR #1E6FFF; locked original stays) → Done marking (st.ok, st.w0/w1 = NP.amount before/after reveal, st.tries, st.log). Short of full marks → twin card key `${key}~t`; twin short too → ✋ Ask my teacher.
  * Exit ticket (L.exitWritten): writtenExit(); exWCard: confidence (required) → "Hand in (one go)" → locked, beatSoon(900, true) so the script's np index has the page. Teacher marks; ✗ on exA{i} opens exB{i} in the lesson. Verdict = fb.w item {s "✓ Correct"/"✗ Not yet", k: 1} (no Code.gs change). exVerdict(key).
  * Teacher: Live class "✓ Mark exit tickets" (data-exm) → openExitMark: bumps RT /mon (every student checks in), waits 4 s, npFetch per student (4 at a time), tile per exA/exB page with ✓/✗/✏️; count of pages to mark. Rows show self-marked n/m, twin n/m, flags for little working before the answer / most writing after.
  * Notepad payloads (script + RT) now carry cr and tl. exitHTML and the worksheet draw each exit item's own graph; worksheet practice draws x.graph.
  * Tests: /tmp/mxt/t10.py (RT_TEST build /tmp/bu/u12l4_rt.html; restart /tmp/bu/mock.py first: it keeps state).

- 21:51 (u12-l4 only; included in every lesson from 22:04): written practice shows the student's own locked page ("Your work", npCanvas, refreshed on the new "npclose" event) side by side with the answer + mark scheme (.wq-side, stacks under 820px). badges() keeps a button's label when it has data-lab (the "🔵 Correct it in blue pen" button was being renamed "📝 Notepad").

- 22:04 republish (every lesson): notepad paper "Isometric" (npSet.style "iso"): dot rows across the page, spacing = line gap (g), rows g·√3/2 apart, odd rows shifted g/2, so lines through dots run 030/090/150 like the U12 diagrams. paperCSS returns size too (two radial-gradient layers); paint() draws the same dots for teacher views, wall and PDF. Notepad payloads to the live database now carry set (state.npSet) and the wall falls back to w.st.npSet, so teacher views show the student's paper (they used to fall back to lined). Test /tmp/mxt/t11.py.

- 22:51 republish (every lesson): (1) notepad paper "Geoboard dots" (npSet.style "dots"): square grid of dots, spacing = line gap. (2) pvFor(q): a tiered question that names a PRACTICE_VIS item ("Shapes 1:", "Graph 1", "Use bar model 1", "Tables 1 and 2", or, when there is one item, "Grids A–D", "Card A", "which card", "each diagram") shows that diagram in its card (.pv-q, 420px) and so in its notepad (the 📝 handler copies every .pv-q; .np-q now up to 36vh, svg 30vh). Written cards with their own x.graph skip it. Check: /tmp/mxt/pvcheck.py (evaluates pvFor on every lesson in dist).

- 23:13 republish (every lesson): WRITTEN PRACTICE IN ALL 68 LESSONS. Mark schemes for every tiered question of U5-L1 … U12-L3 (1005) live in web/ms/u5.txt … u11.txt (u11.txt also holds u12-l1..l3): "## <lid>" then "b0 | point ‖ point ‖ answer". ms_merge.py: load()/attach(L, LID); build.py calls it after mcq_order, so each row [lo, q, a] becomes [lo, q, a, {ms}] and the card is a wCard. `python3 ms_merge.py` checks every lesson has one per question. No twins yet outside U12-L4: short of full marks → "Write your corrections in blue beside the mark scheme. Still not sure? Ask your teacher." + ✋ Ask my teacher.
  * Blue pen beside the mark scheme: NP.inline(key, host, width) draws the locked page (full height, npCanvas crop=false) with a top canvas that takes blue strokes straight away (PEN.recorder/tidy, CORR), saves, syncs (script + RT) and redraws; .wq-undo removes the last unlocked stroke. The mark scheme stays visible. "📝 Open the full notepad" (data-lab keeps its label) for typing/maths.
  * Exit tickets outside U12-L4 are still auto-marked (exitWritten only in U12-L4).

## U12-L4 Finding your bearings (published, written-question pilot)
- L.O.1 describing journeys on an isometric grid (legs = distance + bearing on 030/090/150/…); L.O.2 doing and undoing (reverse order, each bearing ±180°), closed equilateral journeys (+120° per corner).
- make_u12l4.py (u12lib/kw4.py adds journey, isometric grid): jy(start, legs, names, back, extra, north, labs) with fit() box, shift() offset way-back lines, no repeated label when the journey closes; ends() = which point you end at. JS twins in u12-l4.lesson.js: FITBOXB4, SHIFTB4, JYB4.
- Every tiered item has ms + twin. exitWritten: true; exit items carry their own graph.
- Test: s_U12L4_closed (hard, step = 120° turn), j_U12L4_order (medium, reverse order; asks total distance back). Slots kept: 0-green-0 (all), 1-green-0, 0-yellow-1, 0-yellow-2, 0-red-2. Sim L1-4 totals 26-27, none broken. make_bank skips exit items that have a graph.

## U12-L1 Introduction to bearings (published)
- L.O.1: clockwise from north, three figures, past S/W, compass points. L.O.2: walking regular polygons: + 360 ÷ n per side, past 360 take 360 off; find n.
- JS: ONEB1, ROSEB1, WALKB1(n, start, show), CPB1. Explorer: bearing dial (slider + compass buttons). Problem: drone square 125, 305, 035.
- Test: steps s_U12L1_walk/turn/half (medium), s_U12L1_last/anti/kth (hard); J j_U12L1_cp (medium), j_U12L1_hex (hard). Sim L1-1 totals 24-25, none broken. Marking tu12s1.py.

## U12-L2 Bearings and the Cartesian plane (published)
- L.O.1: quarter then half (inequalities 045° < b < 090°), exact on diagonals. L.O.2: grid-line/diagonal bearings, parallel = same or 180° apart, following a bearing on the grid.
- JS: GRIDB2(pts, lines, bears, {x0..y1, north}), ABB2(A, B, t), QUADB2, DIRB2. Explorer: move B with arrow buttons (data-m). Problem: treasure map 5, 45, 225.
- Marking test tu12s2.py: ALL tiers' cards are visible together, so use card positions (0–8) not text when the text has maths.
- Test: s_U12L2_back (medium), s_U12L2_route (hard), j_U12L2_par (medium). "all" action for two-part answers. Sim L1-2 totals 26, none broken.

## U12-L3 Bearings and polar grids (published)
- L.O.1: position = distance (circle) + bearing (line); lines every 15°/20°/12° (count × gap); halfway between lines. L.O.2: quadrilaterals from corners about O (square, rectangle, rhombus, kite, parallelogram); fourth corner; corners 180° apart lie on a line through O.
- JS: PGB3(pts [[n, b, d]], {shape, step, rings, lines}) (labelEvery max(step, 30)), SHAPESB3, GOB3, B3B3. Explorer: bearing slider + distance buttons, Add point (data-add), joins shape at 3+ points. Problem: lighthouse 220, 12, 90.
- Practice: one 8-panel grid (A–D positions, E–H shapes). Marking tu12s3.py.
- Test: s_U12L3_rect (medium, B then D opposite), s_U12L3_kite (hard, D from B via collinear B-O-D), j_U12L3_shape (medium). Sim L1-3 totals 27, none broken.

- 23:43 republish (every lesson + home): FORGOTTEN BOOK CODES. Code.gs (needs pasting + Manage deployments + run testEmail once to allow MailApp): Students sheet column 5 "Email" (extras().email; writeExtras keeps rows with an email); POST t:"emails" {key, rows:[{cls,name,email}]} (teacher; okEmail; returns bad[], rows=codeRows(w)); POST t:"forgot" {cls,name} -> 6-digit code by MailApp to the stored email (errors noemail/wait (1 a minute)/many (3 an hour)/quota/name; cache rst|cls|name = {h: sha256, until: 15 min, n}; returns masked email); POST t:"reset" {cls,name,token,code} (5 wrong tries kills it; writeCode shared with setCode; "taken" reported as "choose"; blank code = made up). codes/setcode/rename now return codeRows (with email). Engine: books.js emails(roster) bulk paste (name + email per line, any order; class on the line breaks ties; words() sorted-word match) and per-row Add/Change email on Book codes; BOOKS.forgot(p, done) overlay (send -> reset code + new code -> "Sign in with it" calls done(code)); "Forgot your code?" on the lesson gate (lesson.html), home sign-in (home.js, students only) and My work. Teacher Change code unchanged (override). Mock: emails/forgot/reset (reset code always 123456). Test /tmp/mxt/t14_reset.py.
- 00:00 (08-12) republish (every lesson): J's screenshot at 23:49 showed the 22:51 build (old "Correct it in blue pen"), i.e. the 23:13/23:43 batches hadn't reached hosting yet (a full copy of 69 x 3 MB takes several 4-minute runs; a newer manifest restarts it). Changes: workPrev(key, box) shows the notepad read-only in the card (.wq-prev, tap to open the notepad) before "I've finished" (practice) and before "Hand in" (written exit tickets); inline pad has ✏️ Blue pen / 🧽 Rubber (removes the student's unlocked strokes within 14px) / ↶ Undo, hint line under; the full notepad opened after the answer shows the answer and mark scheme beside the question (.np-qms grid, .np-ms). Test /tmp/mxt/t15.py (u12-l4 and u5-l1).
- 00:25 (08-12) home only: EMAIL SENDER. Code.gs: property MAIL {from, name, replyTo}; mailSettings() (+ me = owner's address), mailRoute: owner | alias (GmailApp.getAliases has it) | fallback (MailApp from owner, replyTo = from); sendMail(to, subject, body) used by forgotCode and testEmail; POST t:"mail" (owner; saves, returns route) and t:"mailtest" (owner; sends to from/owner). staffData gives out_.mail to the owner only (settings() stays public, so the address isn't in it). Uses GmailApp, so authorising asks for full Gmail access. staff.js Settings tab: "Emails to students" card (Send from, Sender name, Replies go to, Send me a test, Save and check with the Send mail as instructions when it falls back). Test /tmp/mxt/t16_mail.py.
- 01:28 (08-12) every lesson + home: CODES AND KEYS. Book codes: rndCode(10) from a-z/2-9 without i l o 0 1, at least 2 letters and 2 digits (newCode; parent codes "p-" + it). Student reset (t:"reset") always makes a new code (no choosing). POST t:"newcodes" {cls} (mayEdit): new codes for a whole class; Book codes screen has "New codes for <class>" (press twice to confirm). Staff accounts: e (email), mc (key set by the owner, must change). keyOK: 8+ chars, a letter and a number. POST t:"mykey" (teacher/leader, current key + newKey), t:"sforgot" {user} (always ok:true; emails a 6-digit code via sendMail if the account has e), t:"sreset" {user, token, newKey}. staffData mustChange. staff.js: "Forgot your key?" on staff sign-in, "🔑 My key" for non-owners, banner when mc, Accounts tab email column, 12-char temporary keys, "Reset their key". Owner's key (TEACHER_KEY) unchanged. Tests /tmp/mxt/t17_keys.py, t18_newcodes.py, t14_reset.py.
- 01:55 (08-12) every lesson + home: REDO AND STUDENT PROGRESS CHART. Code.gs: sheet "Redo" (REDO_HEAD: ID, Set, Class, Name, Lesson, Lesson title, Parts, Note, Status open/done/cancelled/replaced, Done, Set by); POST t:"redo" {cls,name,lesson,title,parts[],note} (mayEdit; replaces an open one for that lesson), t:"redocancel" {id}; handin() marks open redos for that lesson done; loadWork returns redo (open, this lesson); mine returns redo (open + done); readBook returns redo + canSet. Parts: all | donow | p1..pN | practice | exit | ext. Engine: secOfKey(k), REDO module (apply clears state keys, np/npFb for those parts, ext, tier; state.redoDone[id], state.redoCut[part] so older teacher feedback isn't pulled back; then saves, pushes and reloads once; #redobar banner with "Go to …"). chapterStats v3: los[].qn (questions in the part), prac {qn, tried, first, later, not}. books.js: redoPanel on each chapter page (whole lesson / ticked parts + note; status, change, cancel). home.js: "To redo" section (open + done in last 14 days, Redo it opens the lesson); "My progress" SVG bar chart per unit (chartUnits adds book lessons not in the lesson list), First try / Final answers: % = right ÷ max(questions, tried) over L.O. parts + practice + exit tickets; unanswered count as not right. Test /tmp/mxt/t19_redo.py (use reload, not goto with the same URL).

## 02:25 publish (8 Dec) — redo tab, hand-in history, question-level redo
- Live ids: manifest 1CVUeJShVBqd32eGpB-3s8U6t6vDJtZ4g, home 10j1wHtX5aW6tLN9mZK947xUmURYGQKtI (home-8cc4034b8e3d). Previous batch (01:55) trashed.
- Student home: "To redo" section always shown; To do (n) / Redone (n) filter; empty text "Nothing to redo. Well done!"; "See it in my book".
- Book: every hand-in of a lesson kept as a version (Hand-in i of n), Newest first / Oldest first, tags Latest / First hand-in / ↻ Redo; older ones lazy-load via GET t:"chapterv".
- Redo form: whole lesson / some parts / some questions (from latest hand-in's stats.qs); quick ticks "Tick the wrong ones", "Tick the not tried", Clear. q:<key> parts; Redo sheet column 12 "Question names".
- chapterStats v4 qs r: self-marked practice uses st.ok for "first time" (was always 2).
- Fix: .wq-row > span (descendant rule broke KaTeX in mark-scheme rows; "+" sat over the No button).
- Code.gs changed (no new scopes): J must paste + Manage deployments → new version.
- Test: /tmp/mxt/t20_redoq.py.

## 03:18 publish (8 Dec) — Outstanding work + Mark by question
- Live ids: manifest 1QPrr526cIGKLrLxR-C0_ednNbOjTJXNW, home 1zyqL-QlbS5kqXCvkYE7MW_UEp6sKpK-d (home-36cb17295a35). 02:21 batch trashed.
- Stats v5: chapterStats().req = [[key, done, right 1/0/-1, by a|s|t]] for kwmatch, cc*, a*-tier-*, tp-tier-* (all tiers), exA*. reqItems() in lesson.html.
- Levels 0 none (cc, kw, exit only) / 1 green+bronze / 2 +yellow+silver / 3 +red+gold. Class default (CLASS_RULES property: level default 1, due monday|none, thr default 60); student override = Students sheet col 6 "Level".
- Sheets: "Set lessons" (SET_HEAD), "Excused", "Marks" (teacher pass/fail per question; wins over computer/self). Property HOLIDAYS [{from,to,name}].
- nextMonday(ms): next Monday 08:00 London after the set date, skipping Mondays inside holidays.
- Endpoints: GET outstanding, qview (q = question key); POST setlesson, unsetlesson, setdue, classrule, level, holidays (owner), excuse, qmark (q = question key). Lesson ids uppercased.
- Staff tab "Outstanding work" = web/outstanding.js (DUE). Lesson teacher menu "✓ Mark by question" = MARKQ in lesson.html; staff link opens <lesson url>#markq=<CLS>.
- BOOKS.api exported (get, post, overlay, key).
- Tests: /tmp/mxt/t21_due.py, t22_markq.py. Note qview reads saved work (20–35 s save interval).
- Not done yet (phase 3): "Ask them to finish this" one-click redo of missing/failed; student-side target + checklist before hand-in.

## 08:01 publish (8 Dec) — part 3: finish requests + student target
- Live ids: manifest 1qD4FSzsQJ8FB9wtfRjuthTPzPAKuv-eJ, home 1oaY-8S5qTX-G6ax86nDlOO8BotRVRX8o (home-57980c21dc21). 03:14 batch trashed.
- Staff Outstanding: "Ask them to finish this" per row (redo with q: parts = missing + wrong; "all" if not started; note "Please finish these by …"), "Ask all N to finish" (two clicks, POST redomany). Rows show "↻ Asked to finish <date>" from outstanding.redo.
- loadWork returns need {set, due, level, thr, excused} (needFor). Lesson NEEDUI: #needbar under the redo bar (target, due, n of m done, what's left with Go buttons); hand-in warns if short (Keep working / Hand in anyway). Redo bar says "finish" when the note starts "Please finish"/"Please do this lesson".
- Test: /tmp/mxt/t23_finish.py.

## 13:14 publish (8 Dec) — renamed to SucceedEd
- Live ids: manifest 1PfGc9RQREeKMWcWK9iC3KjKtDTNpUIEF, home 1u6jSXYg350q2uuVE-LCsy64LGHu8sBkR (home-17a991e6b98d). 08:00 batch trashed.
- Visible name "JW Maths" → "SucceedEd" in home, staff, lessons, books, loaders (future pastes), analysis CSV, emails, sign-in title, default sender name.
- KEPT on purpose (renaming breaks lookups / loses data): Drive folders "JW Maths hand-ins / saves / books / book questions / lesson pages", "JW Maths records" sheet, Firebase-rules backups, jw-maths-live URLs, repo jw-maths, localStorage jw-* keys.

## 2026-12-08 14:29 — student home redesigned (design D, "Combined")
- home.js: signed-in pages now have a teal side menu (Home, All lessons, To redo, My book, Fix my mistakes, Key words, How am I doing, Unit tests, Feedback; parents get the first four). `NAV` + `go(k)`; `page(inner, who, plain)`.
- Home: greeting + "this week" ring (average completion of set lessons still to do or due from now), dark set-work card (earliest unfinished set lesson: due date, target level, amber bar, what's left by group, Carry on/Start, "Also set this week" chips), compact "Also to do" (book questions, notes, tests, fixes, missed lessons), then To redo + notes | My progress.
- "All lessons" and "To redo" are their own views now; "Do next" tool grid removed (tools live in the menu).
- Progress per set lesson comes from the newest own row's stats.req filtered by `D.due.level` (same rules as outstanding.js needs()).
- Code.gs mine() returns `due {level, thr, sets[]}` (excused lessons removed) → needs paste + Manage deployments.
- Font: Lexend (fonts_src/lexend-latin-{400,600,700}). Dark mode re-inverts .side and .duecard.
- lesson.html: first "In progress" draft now goes after ~1 minute of work (was 5), so home + Outstanding work see progress sooner.
- Live: manifest 1rIBMNwbT4sQiM3Bfiu6-RwjzPAC7lxEH, home e24cd95b7b12 (1tTyPBjrriCY6QmU-XX1rff6ZmjAMA6c0). 13:14 batch trashed.
- Tests: t24_home (new: student, phone, dark, parent, all menu items) + t19 t20 t21 t22 t23 t3 t10 t12 t14 t17 pass.

## 2026-12-08 15:24 — new logo (H from the logo canvas)
- Logo H: teal rounded square, white tick, raised amber dot; wordmark "Succeed" + raised "Ed" (like a power). Canvas: https://claude.ai/artifact/LScNEtuJ66JmZkttprhYfn
- home.js: MARK(px,bg) / BRAND(px), HOME.brand() for staff.js. Class `sxmk` (NOT `mk`: that's an existing badge style with padding). CSS .brand/.logo/.wm in build_home.py.
- brand_icon.svg + brand_icon_180.png + brand.py (ICON_LINKS: SVG tab icon, apple-touch-icon, theme-color) added to home, books, loader and every lesson page.
- Live: manifest 1lj3qgbFlcUnsTN7qvlKpW6ag3T8yvMft, home c4098c1edc66 (1nx8dp_EkHjlD4TCpC86bYo-IJqwU2Jkw). 14:25 batch trashed. Code.gs unchanged.

## 2026-12-08 16:53 — sign-in pages: design A (split screen on squared paper)
- Canvas: https://claude.ai/artifact/QHpP89qSqePGNpsdJkugNV (A = live; B/C/D kept as alternatives; splash idea dropped).
- home.js: split(role, inner) (roles student/parent/staff: headline + 3 icon points), selBox, pwBox (Show/Hide), exported as HOME.split / HOME.pwBox. access() uses it; staff.js askKey + forgotKey use it. All old ids kept (hC hN hK data-go data-forgot data-teach data-mode tu tk fu ft fk fk2).
- No school name on sign-in ("belongs to J, not the school"). Parent copy: "the parent code their teacher gave you".
- Phone: teal band (logo + headline, points hidden), dark button in the band.
- Book-code forgot is still the BOOKS.forgot overlay (not redesigned yet).
- Live: manifest 1is1rsqbuJ_WGswlcztjaL9ZAaUvTE0go, home 056e6831763f (1H8g9eh0o-f7fa2XS-VmCjUUpYi-UQmjv); old home+manifest trashed; lessons unchanged.
- Tests: t25_signin (new), t24 t14 t17 t21 t19 t23 pass.

## 2026-12-08 17:12 — book-code reset in the sign-in layout; wrong code shown under the field
- home.js forgotView(p, "ask"|"code"|"done"): full screens in split("student"); 6 digit boxes (type, paste, backspace, arrows); same forgot/reset calls as before; "Sign in with it" → access(…, {cls, name, code}) signs straight in. Lessons still use BOOKS.forgot (overlay).
- access(note, bad, mode, pre): pre fills class + name (and signs in when pre.code).
- Wrong book/parent code: message under the field (#hK-e), red border, cleared on typing.
- NB tests: t14 uses /tmp/bu/fghome.html and t17 keyhome.html — copy out_home.html to both (plus duehome/redohome) after each build.
- Live: manifest 1eMUHgPLEfel6vhy7uI0E5sCUExUiBanW, home b40433b8626c (1__jdFQkOWCRyM9-K10O9HAq30tLO0PNM); previous home+manifest trashed.

## 2026-12-08 17:25 — book view: "✕ Close" → "← Back"
- books.js overlay header button now "← Back" (home, lessons, books page). Full publish: manifest 18bRkBDUG2vo0qva6AhmEgGQ7c3QwHNYM, home 70c6b6b46fab (1O8EcR5P-9L-L8E6pZteybRDUv_7onLgr); 15:20 lesson batch + 17:12 home/manifest trashed.
- t26_back (new) passes.

## 2026-12-08 18:17 — Practice: 3 right in a row (all 68 lessons)
- Written practice short of full marks now starts a chain of similar questions (PCHAIN in lesson.html) until 3 right in a row. Replaces the single twin (u12-l4 twins no longer used).
- Questions come from the lesson's own SIM generators: web/pmap.json maps each practice question (tier-i) to 1–4 activity slots in the same L.O. (built by /tmp/pq/match.py: text similarity + tier preference; extra slots only where variety was low). build.py injects L.pmap.
- Marking: Settings → "Practice: similar questions" (pmark box|self, default box). Box = answer box checked by the page, one go, working in the notepad first. Self = wCard against "method written out" + "final answer".
- After 1 wrong in a row: hint; after 2: How-to steps; after 3: flag (POST t:"stuck" → "Stuck" sheet, one open row per question) + live help pill if live; student sees "Your teacher has been told".
- Staff: To mark tab shows "Stuck on practice" with Seen (t:"stuckseen"); count added to the tab.
- Hand-in row: "then 3 similar questions right in a row (n tried)"; reqItems counts a finished chain as right.
- Code.gs changed (settings.pmark, needFor.pm, Stuck sheet, stuck/stuckseen). Needs pasting + Manage deployments.
- Checked: all 1,020 practice keys generate ≥6 different questions in 8, model answers pass checkPart; test t27_chain.py.
- Live: manifest 1-eLoASzt2cNBcy0oR6F3ckOa8giusDjE, home cd46892a3975; 17:21–17:24 batch trashed.

## 2026-12-08 19:10 — Notepad preview, hand-in links, own generators for 299 practice questions
- Notepad work shows under every question (npPrevFor, on npclose / tab change / load), just above the answer box. Written cards already did this.
- Hand-in table rows link to their question (tr[data-hgo] → jumpTo: opens the tab, scrolls, flashes). cc/peer/bu/kwmatch now carry data-key so the jump finds them.
- psim/<lid>.js (injected by build.py after <lid>.lesson.js): PSIM["tier-i"] = (v) => {q, a, parts?, ms?, hint?}. PG helpers in lesson.html (rng, int, pick, num/text/choice/yn parts, bank, mix, mean/median/range...). PCHAIN prefers PSIM over L.pmap. Questions with no parts are always self-marked.
- 299 of the 300 weakly matched practice questions (sim < .35 in /tmp/pq/low.txt) now have their own generator; u5-l2 silver-1 left on the activity match (already the same question type). Checker: /tmp/pq/psimchk.py <lids>; all-lessons: /tmp/pq/chk2.py (1020 keys, ≥5 different questions in 8).
- No Code.gs change. Live: manifest 1jeilNNjFtOXqsEd7a_V5IikntAGbdC10; lessons uploaded 19:06–19:10; home still cd46892a3975; 18:13–18:17 lesson batch trashed.

## 2026-12-08 19:36 — FIX: book view hid every hand-in
- Cause: the home redesign added a global `.open` button class (build_home.py). books.js marks an expanded hand-in `section.bk-ver.open`, so it became a 40px dark inline-grid button: every hand-in (old ones too) looked empty. Also hit redo statuses (`.bk-rs.open`, redo `li.open`) and `.bq.open`.
- Fix: home button class renamed `.opn` (build_home.py CSS, home.js and staff.js markup). RULE: never style bare generic class names (open, done, hidden, on, active...) globally in the home page; books.js and lessons share its document.
- Book chapter now lists each practice similar question (`tp-…~cN`) with ✓/✗ under its practice question, and the run status.
- Test added: /tmp/mxt/t30_book.py (opens a student's book chapter and checks the open hand-in is full-size).
- Live: manifest 1Z_dY8aX30-A8zQvEEWCq0d8y93OGyUpX, home c344fa3921ff, lessons 19:31–19:35; older batch trashed.
- 19:44 LESSON: a release is NOT live when the Drive upload finishes. Loaders read the Firebase Hosting copy's manifest first; the script copies the newest Drive manifest there on its 10-minute hostingCheck (several 1-minute runs when many pages change). Until then everyone gets the previous pages. After an urgent fix: ask J to run copyLessonsNow in the editor, and only say "live" once it logs "Done". Trashing old Drive files does not stop Firebase serving them.

## 2026-12-08 20:14 — home only: latest-lesson card stays after hand-in, with a progress bar
- J: the "carry on" card vanished once the class's latest lesson was handed in (latestCard returned "" when done), and it never had a progress bar.
- home.js: progOf(id, lv, thr) (shared with setWork, same logic); latestCard always shows the latest lesson with a bar (questions done at the class's set level, default green), "x of y done · still to do …", "Handed in. Well done!" / "Look again" once handed in.
- Staff and student views are ONE home page (?teacher opens staff): any CSS added for students reaches the staff book view too.
- Test: /tmp/mxt/t31_latest.py.
- Drive: home 803435f161d2 (1Ef9dBnY284kY6lm0SnB5K_HrO45oJNY_), manifest 1EojuKEDY4KXTPeKp6h48hVfddDt_0vzU. Lessons unchanged. Firebase copy of the 19:35 lessons was still running (copied 18:58); old home c344fa and manifest 1Z_dY8 kept until the copy logs Done, then trash them.

## 2026-12-08 20:58 — home only: staff area redesigned (J approved the mockup)
- Mockup: artifact 9300c35a-3ad8-4ab1-af5f-f3f339785f50 ("SucceedEd staff home mockup").
- staff.js: side menu in groups (NAVG/TABS; Home, Teach a lesson / Marking and feedback / Classes and students / Set-up owner-only) reusing the student .shell/.side; new Home tab (homeTab): Needs you tiles (to mark, stuck, open redo requests, overdue lessons), Stuck on practice, Next to mark, My classes (latest lesson, handed in x of n, right first time, Open books / Class analysis), Work set table. Default tab is now home.
- Data: S (staff) + ANALYSIS.data() (shares the sign-in prefetch) + DUE.summary() (outstanding). "Department view" renamed "Class analysis" (ANALYSIS.setClass presets the class).
- Shelf preselect (class / name search) is done from staff.js after BOOKS.shelf draws: books.js is inside EVERY lesson, so touching it re-versions all 68 lessons and means a ~1 hour Firebase copy. Keep home-only changes out of books.js.
- CSS: sh-* names only.
- Test: /tmp/mxt/t32_staffhome.py (home tiles/classes/sets, every menu page, student view, shelf preselect, staff book view full-size).
- Drive: home 5cbd74c1b574 (1EaZHCJDqJXni1qeh8wd7BvdHb8uwC7eK), manifest 1S_Mqrq83Q83mGE8aUgY-KAT7roWBk3nD. Superseded but not yet trashed (wait for the copy): home c344fa3921ff, home 803435f161d2 (1Ef9dBnY…), manifests 1Z_dY8…, 1EojuKED….

## 2026-12-08 21:25 — READY, NOT PUBLISHED (lessons): repeat checks + U5-L5 red Q3
- J saw 89 identical "3rd s.f.: 1 ✓" checks in Marsden's U5-L5 book (held-down key / repeated clicks on Check).
- lesson.html: Check with the same answer as the last logged check is not logged again; a note under the answer says "You've already checked this answer. Change it to check again." (sameNote). Book (qRecord): consecutive identical checks shown as one row "1–89 … (the same answer checked 89 times)". Old saved chapters keep their old tables.
- U5-L5 L.O.2 red Q3 rewritten (it stated a step and repeated Q2's skill): "Mia says the 3rd significant figure of 0.40016 is 1. Is Mia right? Justify." (No, 3rd s.f. 0). checks.js, SIM 1-red-2 generator (Is X right? Justify, yes ~40%), hint updated. Practice gold-2 has its own PSIM, so unaffected.
- Noticed, not changed: U5-L5 L.O.1 red Q3 has a yes/no part "Is the middle 0 a placeholder?" (breaks the yes/no rule).
- Test: /tmp/mxt/t33_same.py, t33b.py; lesson regressions pass.
- Held back so the home copy (book fix + staff home) finishes first: the next publish.py run re-versions ALL lessons (lesson.html changed). Publish once J confirms the 20:58 home is live.
- 21:45 added to the held lesson release: U5-L5 L.O.1 red Q3 rewritten as "Is X right? Justify" (placeholder zeros; SIM 0-red-2 mixes right/wrong claims, zero/zeros wording). safescroll.js (in lessons via /*SAFESCROLL*/ in build.py, and in the home page): every scrollIntoView scrolls only its own page, under the lesson's fixed top bar and sticky tabs; long smooth jumps jump most of the way first. Cause of J's cut-off top bar after hand-in row jumps: the browser's scrollIntoView also scrolled the home page and Google Sites around the lesson (proved with /tmp/bu/outer.html: outer scrolled 380px before, 0 after). Tests: t34_jumpscroll.py (+ t34_old.py shows the old behaviour), t28, t33, home and lesson regressions pass.
- STILL HELD: publish after J confirms the 20:58 home (staff home) is live.

## 2026-12-08 23:15 — IN PROGRESS: teacher actions on book questions (J's choices: both buttons; old working kept on the notepad; draw+type feedback; practice not fully right → to mark)
Done so far (held, unpublished): sign-in loading overlay (HOME.loading, ld-* CSS, student/parent/staff sign-in); book lists practice from every colour with work (ptiers in gather), section "Practice questions", mark scheme with their ticks + answer in the book (st.ms / QTEXT.ms).
Design for the rest:
- Code.gs sheet "Question feedback" (QF): Time, Class, Name, Lesson, Chapter(file id), Key, Kind (fb|fix|redo|ok|fixans), Text, Ink(JSON strokes, 800-unit page = notepad units), By, Id, Status, Question, Answer. POST t:"qact" (teacher, mayEdit) adds a row (redo also makes a normal redo row parts ["q:<key>"]). readBook chapters get qact rows for that chapter; mine() gets the student's fb/fix rows; GET t:"qfb" (student code) gives a lesson's fb rows for the lesson to merge into state.npFb[k] (strokes + words).
- Chapter HTML: blk() gets data-k so books.js can add tools per question (staff only): Feedback (PAD over the notepad PNG: pad.js opts.img), Fix my mistakes, Redo in the lesson, Fine as it is.
- Lesson redo of a single question keeps state.np[k] + npFb, unlocks the notepad, clears the answer/marks.
- To mark: practice req items ok 0 (from ANALYSIS chapters stats) without a QF row for that chapter+key; opens the student's book at the chapter.

## 2026-12-08 23:38 — RELEASED (Drive): lessons + home + NEW Code.gs (J must paste and redeploy)
- Everything held tonight plus: teacher actions on book questions (QF sheet "Question feedback"; qAct/fixAnswer/qfb in Code.gs; books.js qTools/act; pad.js opts.img; home Fix my mistakes "From your teacher" + Feedback items + nav count; staff to-mark: practice not fully right + fix answers, markFix dialog); book lists practice from every colour under "Practice questions" with the mark scheme ticks; sign-in loading overlay.
- Gotcha: the chapter iframe is sandboxed (no scripts), so a <canvas> inside it shows as nothing: feedback ink is drawn in the parent and shown as an <img> data URL.
- Tests: t35_qact.py (end to end), plus all lesson/home regressions.
- Drive: manifest 1B7i2Ba25MZP7xQreOdFll7qk_TzhLiPI (built 23:33), home 0105283f31d9 (1zYOo9bl9ikKSrF4USzJGQ1Efxkz4qWbP), 68 lessons 23:33–23:37. NOT yet trashed: the 19:31–19:35 lesson batch, homes c344fa/803435/5cbd74 and manifests 1Z_dY8/1EojuKED/1S_Mqrq8 — trash after the Firebase copy logs Done.
- Code.gs SCRIPT_VERSION "8 Dec 2026 (question feedback, Fix my mistakes and redo from the book)"; sent to J as JW_Maths_live_class_Code.txt.
- 23:48 home only: "Staff area" label under the wordmark (sh-wm) instead of a pill beside it. home b2efd6b52dad (18S03WDLRcsbtflWW4gfRi1ltRaWYVVQJ), manifest 1NnXnJPx7VsGX_gCI2NWtZQUQ3-jbjUcE (lessons same as 23:33). Home 0105283f31d9 and manifest 1B7i2B… now superseded too.

## 2026-12-09 00:22 — taught lessons count in Outstanding work (home + NEW Code.gs again)
- J: a lesson counts when taught live to the class (3+ of its students in the live lesson; recorded by noteTaught in the t:"live" poll into sheet "Taught"), when set, or when more than half the class has handed it in. Absent students still count (Excuse exists). Previewing an untaught lesson doesn't count.
- Code.gs: taughtSets() adds virtual sets id "t:<cls>|<lesson>" (due = class rule, next Monday after taught), auto: "live"|"handed"; unsetlesson on them writes sheet "Not counted"; setdue on them creates a real set. SCRIPT_VERSION "9 Dec 2026 (taught lessons count in Outstanding work)".
- outstanding.js: "Lessons counted for <class>", "Taught live"/"Most of the class handed in" note, "Don't count it". Staff home section renamed "Lessons to complete".
- Test: /tmp/mxt/t36_taught.py (mock mirrors the handed-in rule; the live rule is untested in the mock).
- Drive: home 868ddb786bdb (1v0HSnUEGhVUcgl9NBxD4zHp85ZQez4Hd), manifest 1fHuN2i2oXQJHX0pc7nixHyR5bmnxYpZW. Superseded, still to trash after the copy: homes b2efd6/0105283/5cbd74/803435/c344fa, manifests 1NnXnJ…/1B7i2B…/1S_Mqrq…/1EojuK…/1Z_dY8…, the 19:31–19:35 lesson batch.

## 2026-12-09 01:15 — READY, NOT PUBLISHED (lessons): whiteboard snapshots
- J: the student's Whiteboard tab (not I do / We do boards) keeps separate pictures: 1 minute after it's first used, again 1 minute after each later use, and just before Clear; no duplicate when nothing changed; the board at hand-in last. lesson.html WBS (state.wbLog = { n, s: strokes by id, snaps: [{from,to,ids,why}] }, max 40), myBoardHTML → "Whiteboard n · hh:mm–hh:mm".
- Test: /tmp/mxt/t37_wbsnap.py (Playwright clock).
- Held so tonight's Firebase copy (manifest 00:21) finishes first. Next publish re-versions all lessons.
- J's next idea (not started): students peer-mark each other's I do / We do.
- 01:20 PEER MARKING SPEC (J's answers, not built): during a live We do / I do, the teacher presses "Swap and mark"; the system pairs students at random (live class, never their own); the marker sees the partner's notepad working for that question and WRITES ON IT (draw only, no checklist, no typed WWW/EBI); it goes back to the owner as feedback only (doesn't count towards results). Anonymous to students ("A classmate marked this"); the teacher copy of the book records who marked whom. Needs live-class plumbing (Code.gs + lesson + book).

## 2026-12-09 01:18 — home only: book tools on OLDER hand-ins (J: "you have not done what I asked")
- books.js legacyKeys(): hand-ins made before data-k markers get keys from block titles (tp-bronze-2 loose working; "Practice · Bronze Q1"; "L.O.n · Activity Qm (tier)" assuming 3 per tier; "Exit ticket A · Qn"; similar-question suffixes) and only where there's a notepad picture. Test: /tmp/mxt/t38_legacy.py (mock POST striphk strips markers).
- Released home-only with an interim manifest (live lessons unchanged; dist restored from HEAD + new home): home dcff75f65f2d (1nmEmqoeGRqQ-BDw0LOVsecGoBtM1ZWjf), manifest 1fnc1VbupJuWO1jmApgbldr-QIyHyVHAq.
- STILL HELD for the next lesson release: whiteboard snapshots (lesson.html). books.js change also reaches lessons then.

## 2026-12-09 10:30 — FULL PUBLISH: book tools confirmations, folding, fixed answers in the book
- J's 10:10 asks: (1) book-question buttons now flash a clear message and stay marked ("✓ Sent to Fix my mistakes" etc.); (2) Fix my mistakes cards show the question (HOME.lessonQ reads the lesson's `const L = {...}` with string-aware brace matching — lesson data is multi-line in builds); the student's fixed answer + working + mark show as "Fixed later" under the old work in the book and PDF; (3) books/PDF fold by lesson part (details.qt-part, Open/Close every part).
- Also in this release (held since last night): whiteboard snapshots, U5-L5 changes, safescroll.
- Drive: manifest 1S5-fts9mRsZAy_0JPiwQK6LtbXK1UsuV, home 72513da1fc0a (1q1KOqMtnqozxkq7GOJtBdTp5eWx3gUaK), 68 lessons 10:26–10:30.
- Code.gs "9 Dec 2026 b (fixed answers in the book)" sent to J — needs paste + key + Manage deployments → New version.
- Superseded, trash after the Firebase copy shows this manifest: homes dcff75/868ddb/b2efd6/0105283/5cbd74/803435/c344fa, all older manifests, lesson batches 23:33–23:37 and 19:31–19:35.
- Tests: t39_book2, t40_lq, t38, t32, t30, t31, t24, t21, t36, t28, t33, t37 all pass.
- NEXT: PDF book mockup (student + teacher) on the Design canvas; peer marking later.

## 2026-12-09 14:27 — FULL PUBLISH: every lesson part always in the book + "Ask them to finish this part"
- lesson.html workbookHTML: a Practice part is always listed (secs.splice before Exit ticket) and an empty part says "Nothing done in this part." (data-empty). gather() untouched (other code indexes its rows).
- lesson.html REDO.apply: a request whose note starts "Please finish" no longer wipes whole parts; only q: keys it names restart (no redoCut either). The bar doesn't say "Those parts have started again" for finish requests.
- books.js: addMissing() adds an empty Practice part to old hand-ins (before Exit ticket); partTools() puts "Not started" / "N not done" / "All done" on each part's summary, and for staff an "Ask them to finish this part" button (t:"redo", parts merged with any open request in lesson order, note "Please finish X and Y."). Parts: donow, q:kwmatch, pN, practice, exit, ext. Shows "✓ Asked to finish · date" when an open request covers the part. No Code.gs change.
- Tests t41_parts (book buttons + student keeps practice work), t42_empty; t39/t38/t19/t30/t32/t28/t33/t37/t24 pass.
- Drive: manifest 1HOSGMweoHi1CklQwvKeXyhVWRyUuyZcn, home a47cd38d2d16 (1b4Le0KnL6mAp_ion9xgjnHgYbwxevL18), lessons 14:23–14:27. Superseded (trash after copy): the 10:26–10:30 batch + home 72513da… + manifest 1S5-fts9….
- CORRECTION to what I told J at 14:03: staff accounts with roles already exist (owner, teacher = own classes via classOwners, leader = sees all). The class/student picker can use them; no new sign-in needed.

## 2026-12-09 15:21 — FULL PUBLISH: on-screen book summary, class figures, class/student picker, PDF student + teacher copies
- Code.gs "9 Dec 2026 c": sheet "Results" (Time, Class, Name, Lesson, Data) — one row per student per lesson (latest hand-in), written by saveResult() in saveChapter (non-draft). compactOf(stats): rf, tot, tq, min, sec{part:{f,t,q,m}}, q{key:[r,tries,gap s]}. resultRows() cached 10 min ("results"). fillResults(cls, lesson) backfills old hand-ins from Books stats the first time (property RF:cls|lesson). classStats(cls, lesson) cached "cst:" 10 min (cleared on hand-in): n, rf median %, min median, tq median, sec{f avg, m median, q}, q{key: % first}. historyOf(cls,name). readBook adds c.cs per chapter + b.hist (staff only). GET t=roster → rosterFor(w): classes visible to w with owner, students {name, h: lesson→at, p: lesson→pct, need: fixans waiting, wait: fix open}.
- lesson.html chapterStats qs now carry n (tries), t0/t1 (first/last answer), g (seconds since the answer before).
- books.js: summaryHTML/standsOut/wireSummary (tiles, last-5 sparkline, What stands out, "Set a redo of <weak part>"), sidebar %s, partTools with question dots, class comparison, time, "N to mark", one-line partLine; per question "Class: x% right first time" + quick-answer flag; "Open only parts with mistakes or gaps"; picker() bar (class/student custom listboxes, sort A–Z/needs you first, Previous/Next, search); pdfBook(b, teacher) → staff choose Student copy / Teacher copy (teacher notes per question, lessons table, waiting list).
- Drive: manifest 1zO1HaTQEuv-DjbI88IlPIt-LWP4yvFX_, home 38312e829664 (1v8-Fl9q8NCEmC0Jd1uMiZ9I-7jCnRS0b), lessons 15:17–15:21. Superseded: 14:23–14:27 batch, home a47cd38…, manifest 1HOSGMwe…; 10:26–10:30 batch etc.
- Tests t43_summary (summary, parts, picker, both PDFs), all earlier tests pass (t39 now picks Student copy from the PDF menu).
- Not built: swap-and-mark record (peer marking isn't built yet), whiteboard snapshot count on the teacher cover.

## 2026-12-09 17:27 — HOME-ONLY RELEASE: asking to skip a Fix my mistakes question
- Fix my mistakes (auto list from lesson stats): "I understand it now" no longer clears it; it's "I understand it now: ask to skip it" → POST t=skipask → QF row kind "skip", ch = the mistake id (qhash of lesson|question), status asked. Card shows waiting / refused (+ teacher's note) / "✓ Your teacher let you skip it" (then fixed locally). Getting a new one right still fixes it without the teacher.
- Staff To mark: "Asked to skip" rows (fixToMark includes skip asked) → skipAnswer dialog → qact kind skipok/skipno (of = skip id) sets skip status allowed/refused; skipno text is the note.
- Code.gs "9 Dec 2026 d" (skipAsk, qAct kinds skipok/skipno) — sent to J.
- Drive: home aa6b7f64396f (1LdPq6tI1-AwqP5PX9pAMPSAsQJoSF3Mp), interim manifest 1ye7MuLI2wPlieZD-pRJy1eK97qEjt5dj (lessons unchanged from 15:17 batch).
- Tests t44_skip (refuse), t44b_skip (allow); t39/t24/t21/t32/t35/t43 pass.

## 2026-12-09 17:51 — FULL PUBLISH: Feedback page cards open; reply and redo right there
- home.js Feedback page: each item with a lesson + question is a <details> card (fbd). Opening it calls BOOKS.question (fetches the book once, cached 2 min) and shows that question's block as the book shows it (work, teacher's ink, marks, later boxes). Actions: fb/notepad → "Reply on my work" (PAD over their marked work + text → POST qreply kind reply); fix → "Answer it now" (goes to Fix my mistakes, scrolls to .fx-teach [data-fixid]); redo → "Do it again here" (PAD + answer → qreply kind redoans) or "Do it in the lesson instead"; all → "Open my book at this question". New items: "Redone/Fixed question ✓ right / not yet", "Your teacher read your reply" (+ their word back).
- Code.gs "9 Dec 2026 e": qReply (reply → status new; redoans → source redo status answered, row waiting), qAct replyseen, fixmark also marks redo/redoans and drops the q:k part from the open Redo row when right (redoDropPart), roster need counts these, student home qf ink stripped to a flag (home lighter).
- books.js: reply boxes (Their reply / Your reply, ✓ Read by the teacher + note) and "Done again" boxes under the question; exported question(host, o).
- staff.js To mark: "Redone" rows (markFix) and "Reply" rows → replyView dialog (their ink + text, optional word back, ✓ Seen → qact replyseen).
- Performance: nothing extra loads until a card is opened; replies are one small save; home payload smaller (no ink).
- Drive: manifest 1mNrUmFvmQ8YWzd_yRSLKQ1mXyBDML8yJ, home d582612007de (1-iQjOcL2C9ledDsR3QQVvDAa2AnM-cTz), 68 lessons 17:47–17:51. Superseded (trash after copy): 15:17–15:21 batch, homes 38312e…/aa6b7f…, manifests 1zO1Ha…, 1ye7Mu….
- Tests t45_fbreply (student reply + redo here → teacher To mark → seen/marked → student sees outcome, Redo list cleared, book shows both); t39/t43/t44/t44b/t42 pass.

## 2026-12-09 18:23 — FULL PUBLISH: Fix my mistakes reach the teacher, stray practice working rehomed, MCQ lock + vote count
- J (17:58): (1) not notified of Fix my mistakes answers; (2) practice working shown under "Other working" with no question (old hand-in U5-L6, 8 Dec); (3) lock MCQ votes before the class sees the live counts, plus a count of votes in.
- staff.js: menu "To mark" badge now counts fix/redo answers, replies and skip requests (fixToMark) too; To mark page lists them straight away (practice joins when analysis loads); home "See all" shows when >3; staff data refreshes when the tab comes back after 2 min, and on the "sd-marked" event.
- books.js: waiting fixed/redone answers in the book get inline "✓ Right / ✗ Not yet: send it back" + comment for staff (qact fixmark, same as markFix). rehome(): blocks under "Other working" (raw key titles tp-*/a*-*/exA* or "Practice · Bronze Qn") move into their part in question order, get a proper title and the question's words (HOME.lessonQ; similar questions say their wording wasn't kept); empty "Nothing done" removed; "Other working" removed when empty. texPlain/mathPlain copied in.
- lesson.html: tally panel has a vote bar (🗳 Votes in: n of m, counting from when the panel opens; no per-option counts) and "🔒 Lock the answers" / "🔓 Unlock (locked at hh:mm)". The lock is sent like a reveal under id "L"+question id (RT mon/rev and POST reveal), so no Code.gs change. Student cards: locked → options disabled, "🔒 Your teacher locked the answers. Your answer: B." / "Voting has closed". Start fresh unlocks. MC_LOCK keeps state per session.
- Code.gs unchanged since "9 Dec 2026 e" (J still needs to deploy e).
- Drive: manifest 1BAG3P5pMr6_PX6lXSoWgd1QLiWKuuPbF, home 2b179a1166e6 (12KhrcQlTUodStk1BBwG0DLOM3mIh_cHQ), lessons 18:20–18:23. Superseded: the 17:47–17:51 batch, home d58261…, manifest 1mNrUm….
- Tests: t46_stray (mock POST mkstray), t47_fixnote (badge, To mark page, inline mark), t48_lock (2 students, lock, live); t38/t39/t41–t45 pass. Mock dist needs u12-l4 in /tmp/bu/dist/manifest.json for lessonQ.

## 2026-12-09 19:44 — FULL PUBLISH: Bronze / Silver / Gold categories + auto-set (Code.gs "9 Dec 2026 f")
- J (19:15): put students in Bronze/Silver/Gold; auto-set unfinished work after N days (adjustable), by button or automatically.
- Rules (the existing per-student "level" 0–3, renamed: No category, Bronze, Silver, Gold; class default unchanged = 1):
  everyone: Do Now (new in reqItems), key words, concept checks (kept), exit ticket A.
  Bronze: all green + all bronze practice. Silver: all green + all yellow + ≥1 red (anywhere in the lesson) + all bronze + all silver + ≥1 gold attempted. Gold: all yellow + all red + all silver + all gold (green optional).
  Same CAT_RULES/catReq in lesson.html (NEEDUI, MARKQ via catHas), home.js (progOf, TARGET), outstanding.js (judge, missText), Code.gs (autoAsk). "At least one" = a done one if any, else the first one.
- Auto-set: class rule `ask` (days, 0 off, max 14) in Outstanding work → class card "Auto-set unfinished work" (select + "Ask now" → POST t=autoask). autoAsk(): counted lessons (set + taught) at least N days old; per student not excused, no open redo for it, never auto-asked for it before → Redo row by "auto" (parts q:keys with labels, or "all" if not started). Runs daily from 7am London from hostingCheck (autoAskDaily, property AUTOASK_DAY / AUTOASK_LAST) — no new trigger. Outstanding shows "↻ Auto-set <date>".
- Students' lesson bar: "You're in Silver, so you need …". Didn't lock tier choice (J didn't follow that question; students still pick practice tiers).
- Drive: manifest 12qW7k_axMVCkIBwa9F6Sde6rqgwviloz, home d30631de5abc (1Bdmtd8lw2qAg2mWS51TR5CKBDgY_w7MW), lessons 19:40–19:44. Superseded: 18:20–18:23 batch, home 2b179a…, manifest 1BAG3P….
- Tests: t49_cat (mock autoask), t21 (details now open by default), t22, t23, t36, t39, t43, t45, t47, t48 pass.

## 2026-12-09 20:34 — FULL PUBLISH: Silver's "at least one red" is per L.O. (Code.gs "9 Dec 2026 g")
- J confirmed: one red per L.O.; concept checks and Do Now required. catReq groups "at least one" rules by the rule's capture (R = /^a(\d+)-red-/ → per L.O.; practice gold has no capture → per lesson). Same in lesson.html, home.js, outstanding.js, Code.gs, mock.
- Drive: manifest 12PFVNc48nkDzIevULZQSnnXiMqDmaPZ-, home f545903d3e63 (1n3JncuYHhv5SoZhutDKwNpTmlF2x02hh), lessons 20:31–20:34. Superseded: 19:40–19:44 batch, home d30631…, manifest 12qW7k….
- Asked J whether "Mostly wrong" (done everything, under the class pass mark) should also be auto-set.

## 2026-12-09 20:44 — HOME-ONLY: auto-set also asks Mostly wrong students to retry (Code.gs "9 Dec 2026 h")
- autoAsk: a student who has done everything their category needs but whose marked answers are under the class pass mark (Math.round(100*right/(right+wrong)) < thr, teacher marks override) gets one Redo by "auto:wrong" for just the wrong ones ("Please have another go at these. They weren't right yet."). Separate once-per-lesson allowance from the "finish" request (by "auto"); an open request blocks both. Outstanding shows both as "↻ Auto-set". Logic tested in node with stubs (/tmp/autoask_test.js): finish → retry once → nothing repeated.
- Drive: home 2132a0bc249e (1TQaHbOh3LxYl2ufMOODqQaU3opEKlcZ5), interim manifest 14bumoJGY7ewEiZUfVUskEWFSJhw86D7M (lessons = 20:31 batch).

## 2026-12-09 21:09 — FULL PUBLISH (lessons only): STEP 1 of the board plan, boards open instantly
- J's 3-step plan (20:54): 1) faster opening now; 2) live drawing over the live database behind a switch (off by default) with fallback; 3) additive RTDB rules for board paths only.
- Step 1 (lesson.html): boardStarter() runs the script's gb start in the background; teacherBoard wraps io/ctl so requests wait for it (and retry it); whoIsHere() takes who's here from RTDB /p (RT.once, 1.5 s cap) with the script as fallback; slide boards open at once and set mon.b after the start succeeds; students open a whole-class board straight from mon.b (SBOARD.check in the RT mon handler); boards for chosen students write L/<lid>/ts/<uid>/int = b via rtTellBoard (cleared at remove/end; TOLD map). No rules or Code.gs change needed.
- Timing with the mock at 1.5 s per script call (/tmp/bu/tslide_time.py, SCRIPT_DELAY env in mock): teacher 3.3 s → 0.3 s; students 5.4 s → 1.7 s.
- Board tests pass: tslide, tboard10, tgroup, tlate, trejoin. tboard (old u5l1_live.html) and tgroup_rt (old typed-name join) fail the same on the old build: outdated.
- Drive: 68 lessons 21:05–21:09, manifest 1SaPRfxSsalZ5zaFyqEy7z2ruLcg-RBFo (home unchanged 2132a0bc249e).
- NEXT: step 2+3.

## 2026-12-09 21:30 — FULL PUBLISH + Code.gs "i": STEPS 2 and 3 of the board plan, Live drawing (switch, off by default)
- lesson.html BOARD.open: opts.rtb = board id → RP = L/<lid>/bd/<b>. Teacher header checkbox "⚡ Live drawing (new)" (data-rtd, remembered in localStorage jw-board-livedraw, default off) writes RP/on; students follow RP/on. rtSend(n) from push(): only new lines (update s/<i>), full copy with new g after undo/rub/clear/wipe; rtLine streams the line being drawn as k/q/<chunk> every 100 ms. Teacher entries RP/x/<enc(n)>; students RP/u/<uid> (s: layer) and RP/c/<uid> (c: layer, at the board). Teacher listens kids(u), kids(c); students listen x/t, x/o, x/<p:me>, kids(c), and kids(u) only in Work together. Poll skips a layer the database brought in the last 8 s (rtFresh), so the script's slightly older copy can't flicker it back. Script still gets every layer (books, reloads, late joiners). Teacher's close deletes RP. Backup: lesson.bak_rtd.html.
- Code.gs "i": boardRules() added to fbRules (L/$lid/bd: read auth != null; u/$uid and c/$uid write own uid, n must be a string). firebaseBoardRules() ADDS just that node to the rules that are live (reads them, saves the old copy to Drive as "JW Maths Firebase rules before …", writes back; property BD_RULES so once). Runs from hostingCheck. Tested with /tmp/bdrules_test.js: everything else unchanged. Backup Code.bak22.gs.
- Mock: /rt now stores lists as numbered keys and returns them as lists (like the real database).
- Tests (mock at 1.5 s per script call): /tmp/bu/tlive.py — OFF 1.7 s; ON teacher's line on a student's screen 0.2 s while the pen is still down; student's line on the teacher's thumbnail 0.6 s; undo 0.1 s, no flicker after the script catches up; switching off falls back. tlive2.py — Work together live between students, copy mode keeps them private, late joiner, reload. Old board tests pass with it off AND on (tslide, tboard10, tgroup, tlate, trejoin; *_on.py).
- Drive: 68 lessons 21:26–21:30, manifest 1tJyjxphu-J0lblEMFM_9B5_pt17V9Bbm (home unchanged 2132a0bc249e).
- Until J deploys Code.gs "i" (and the 10-minute check adds the rule), students can't read the board's database copy, so ticking the box changes nothing for them: the board works as before.

## 2026-12-09 22:30 — FULL PUBLISH: on-screen book rebuilt to the AGREED MOCK-UP (canvas aa741ba9…, page "On-screen book")
- J (21:39): "that's not the mock up we agreed on for the onscreen book". Mock-up boards: ScreenBook (lesson overview, teacher), PartOpen (L.O.2 opened), Finder.
- books.js book(): pages = What to work on + one per lesson (Contents/cover page dropped, bottom Previous/Next dropped; arrow keys still work). Opens on the LATEST lesson unless a lesson/0 is asked for (numeric 1 = first lesson, n>=2 = lesson n-1, from the student's My work buttons). Sidebar .bk2: "What to work on / Gaps across the unit", "Lessons | Right first time" header, % right-aligned (red when 10+ below their usual).
- summaryHTML(c, b, staff, nv): one card .bk-sum — h1 title, "Handed in Weekday D Month at hh:mm", trend line 158x40, six tiles (Right first time, Exit ticket, Time in lesson, Tries per question, Answered in under 10 s, Needs you), What stands out, actions (Set a redo of X, Mark <tier> question n [data-markk → opens part, scrolls, highlights], the redo panel's "Ask them to redo this lesson" in the same row). Students: title, line, Right first time + Exit ticket tiles only.
- decorate(): when !X.print → screenLook(doc, X): removes the printed intro (Answering from…, h2, explanation, old fold bar); adds Question by question header (Open every part ↔ Close every part, Open only parts with mistakes), the dot key, column headers (students: Part / Each question / Right first time). Each part row: chevron, title + sub (Do Now "N questions from earlier topics", "Part n", practice tiers), dots (qs + the hinge after the multiple choice; key words from the first-join table), f of n + class (x of m, or % when the hinge makes n differ), time + class, Needs you tags (Not started / N not done / Hinge wrong / N to mark / N fixes waiting), partLine. "Ask them to finish this part" moved inside the opened part. shapeQ(): each question = number + dot (dot agrees with the tries shown), question text, Class % + "Answered in N s", working thumbnail 210px (click to enlarge), tries as chips (1st/2nd… answer ✓/× and seconds per try from data-ts, clock time for older hand-ins), notes, teacher's words / Fixed later / replies, the four action buttons.
- lesson.html blk(): data-ts = each check's timestamp (new hand-ins only).
- PDF (print path) unchanged. partLine/standsOut sentences end with a full stop; "The gap is L.O.2: 5 of 9 (56%), against 66% for the class" (was "class average of 11.8").
- Dev harness: /tmp/mxt/mkbook.py (realistic U5-L5 hand-in for Holt, Jamie 8T + classmates + earlier lessons; saves holt_unit.txt/holt_code.txt), /tmp/mxt/viewbook.py <tag> [full] [part] [student]. Comparison pictures sent to J: book_vs_mockup.png, part_vs_mockup.png.
- Tests updated for the new layout (data-p numbering, .sx-qh, .sx-t b, .sx-cl, open part before .qt-ask): t19, t20, t39, t41, t43 pass; t30, t31, t35, t38, t42, t45, t46, t47, t28, t34 pass.
- Drive: 69 files 22:26–22:30 (home fbc0b7011d5f 1bsHiDaRL--_TcGEYvkonz7JYdnoXS3GW), manifest 1ibt_YoleLPhc-VQ1nKmks_ixv69HTVIY. Code.gs unchanged since "i".
- Not built from the mock-up (no data for it): "Same mistake 4 times" tag; a written explanation per question ("Second try counted a leading zero").
- 23:13 home+lessons: shelf link 'All their work →' → 'Profile →'. manifest 1SMBoxsQO_cMKCnWs8s1VG7x6dQPxBia_, home a8b7a83a078a.
- 23:41 Books tab redesign (approved mock-up, canvas page "books"): staff.js booksTab() renders inside the staff area from the prefetched ANALYSIS data (no t:"shelf"/t:"codes" calls; background ANALYSIS.reload after 2 min). Class tabs, unit select, 4 tiles, sort, search all classes, rows with lesson squares/spark/needs chips/Open book/Profile. Needs chips go straight to the marking place: prac → book at the question (focusK, part open); fixans/redoans → markFix; skip → skipAnswer; reply → replyView; bq → To mark row; stuck → To mark stuck. books.js admin(what, back) for Class lists / Book codes with "← Books"; book back says "← Books". analysis.js reload()+peek(). Tests t32/t39 now click .bkt-row [data-book]; tbooks.py covers the tab.
- Drive: 69 files 23:37–23:41 (home 355622f6136d 1mM3DwlENwGLvfOW8-MdW0lUAteowUGWq), manifest 1ZbhEIGbFKGVz5ZEDw1J4jPU89OtPBkNp. Code.gs unchanged since "i".
- 10 Dec 06:36 home: Books tab keeps itself fresh while open: every 2 min re-fetches analysis + staff data and redraws (keeps scroll). Skipped while a book/dialog is open, while typing in the search, when the browser tab is hidden; stops when you leave Books. analysis.js stamps _at on fetch (prefetch, data, reload). Test /tmp/mxt/tbkfresh.py (window.__bkEvery shortens the period).
- Drive: home 30238b42514a 1MAKEc_wjF5mTtZDlm2gylrjmR0k6P2dy, manifest 1qLSnVgHXQFawI7Dgan0gq_QpTVhTU6jR. Lessons unchanged.
- PENDING DECISION (10 Dec, J asked to keep this until adopted or rejected; nothing built): (1) sign-in timestamps (sign-ins + lesson opens + last active, server time); (2) off-tab tracking: each time the page is hidden (visibilitychange only; window blur is noisy inside Google Sites), with left-at/back-at/duration/lesson/question, per-lesson and averaged views, time-of-day pattern view, editable school hours per weekday (classify at view time; term dates gap), batch events into existing saves (Apps Script concurrency), threshold for blips. J's purpose for out-of-hours: spot students who mess about in class then have AI do the work at home. Better signals for that: off-tab right before an answer, answer time, paste into answer boxes, empty notepad with a right answer, class vs home accuracy gap. Needs the school DPO's view (DPIA, privacy notice, retention) before switching on.
- PENDING refined (10 Dec 08:08): not for AI detection. Count off-tab only in school times and only while on L.O. tabs, Practice, Exit ticket; also extended minimising and split screen. Existing live presence (lesson.html ~5324/5346: vis, focus, idle beats) already detects hidden/unfocused in real time; the feature = log those transitions with section+duration. Lid close vs other tab: hidden + timers still ticking = other tab; no ticks (device asleep) = lid closed, log separately, don't count. Split screen: visible but unfocused for a long time, plus window narrower than the screen (outerWidth vs screen.availWidth; confirm on a Chromebook inside the Sites iframe).
- PENDING update (10 Dec 08:12): out of hours = no activity recording. Instead an in-school vs out-of-hours performance comparison per student (right first time etc. from existing timestamped checks), flagged when the gap is big. Needs like-for-like comparison (same section types/tiers), minimum question counts, gap judged against the class's usual gap, and the evidence shown to the teacher.
- PENDING full scope (J, 10 Dec 08:47; still not built): off-tab counting in school hours on EVERY lesson tab; spells away + split screen; lid closes logged separately, not counted; in-school vs out-of-hours comparison; unit tests: switching tab or closing the lid closes the test and voids the attempt (J said voided/deleted; suggested keeping a record that a void happened).
- PENDING agreed (10 Dec 08:50): unit-test voids keep a record (question reached, time, reason), no score; tests run full screen, leaving full screen voids (check Google Sites embed allows fullscreen on a Chromebook first); warning screen before starting; per-student exemption (rest breaks: pause stops the timer). Still awaiting J's go-ahead to build.
- 10 Dec 09:05 STEP 1 BUILT (unit tests in one go). home.js: tests v:3 (v2 in-progress tests unchanged); warning on the start page; Start requests full screen (goFull); if full screen isn't allowed (Sites embed may block it) the window must not be narrow (outerWidth < 80% of screen.availWidth) to start. guard(): hidden page, leaving full screen, narrowing the window (when not full screen) → stop; pagehide marks the state; a v3 test still in localStorage when home() renders = closed/refreshed → leftovers() voids it. Menu/Home/Refresh/Sign out need a second press during a test (.ut-leave warning). Void: no score, questions added to the history, record queued in jw-voidq:<cls|name> and sent as t:"utvoid" (retried on every home render). Rest breaks (D.rest from mine(), group "Rest breaks" on the Students page): stop → testPaused (clock excludes pauses via st.paused/leftAt), Carry on re-enters full screen. Code.gs "10 Dec 2026 j": utVoid + sheet "Test voids" (dedup on started), utList returns voids, mine() returns rest. Staff Unit tests tab: Stopped column, stopped attempts in red in See attempts, summary count. Test: /tmp/bu/tvoid.py (wraph.html = no fullscreen embed, wraphfs.html = allow="fullscreen"); /tmp/bu/puthome.py builds the home into the test server.
- Drive: home a7fe1e8fac18 1ULVp05IMCT_IxZKLha7_KG_0AAO3CSG_, manifest 1v8QGBIb6lzvIKAAB8ugxiNZN3kUkPlOu. J must deploy Code.gs "j" (includes "i"). Until then stopped-test records wait on the student's device and rest breaks are off.
- 10 Dec 09:10 STEP 2 BUILT (in school vs out of hours). analysis.js: inSchool(ms) from school hours (STAFF_DATA.settings.hours, else A.settings.hours, else Mon–Fri 08:30–15:30) and A.holidays (the Outstanding work holidays); kindOf(question key) = Do Now / L.O. green|yellow|red / Practice bronze|silver|gold / Exit ticket; homeGap(chapters) = right first time (q.r===1 of q.r>0, by q.t0) standardised over kinds present both ways (weight min(nIn,nOut)); enough = 15+ each way; class norm = median gap of students with enough (3+ students, else 0); flag = gap − max(0,norm) ≥ 25 and out-of-hours ≥ 80%. Shown: profile card (homeCard), Class analysis card listing flagged students, Books chip "Much better out of hours" (ANALYSIS.homeFlag). Settings: School hours editor (per weekday start/end or No school). Code.gs "10 Dec 2026 k": settings().hours via schoolHours(), saveSettings takes hours, analysisData returns settings + holidays. Tests: /tmp/hg/t.js (maths), /tmp/bu/thours.py (UI).
- Drive: home eeaf6bc99b78 1l4dAfZWjxwH6qYHr_1IlMzdRYvgxcvvp, manifest 1HqhejMly7X8eJkKaKNcr0770VN63mYLZ. J must deploy Code.gs "k" (includes j and i). Until then: default school hours, no holidays in the comparison, Settings can't save hours.
- 10 Dec 09:26 STEP 3 BUILT, SWITCHED OFF (leaving lessons). lesson.html OFF module (before window.__live): records only while the last check-in said offon (owner switch on AND school hours now). Kinds: "tab" (page hidden; a 1 s ticker runs while hidden), "lid" (hidden ≥5 s and the longest gap between ticks ≥ 80% of the time = page asleep; kept apart, not counted), "win" (window blur while visible, focus not moved into one of the lesson's own iframes, lasting ≥ 60 s; nw = window narrower than 80% of the screen). Each: t0, t1, sec (current student tab), q (question text in view), nw. Queued in localStorage jw-off:<lesson>, sent with the check-in (off + code), forgotten when the reply lists them in offok; a forced check-in after each event. Code.gs "10 Dec 2026 l": settings().offtab (Settings switch, default off), schoolAt(ms) in the script time zone (hours + holidays), offStore() in beat() (checks the book code, drops out-of-hours events) → sheet "Leaving lessons"; GET t=offtab → rows. Staff: new tab "Leaving lessons" (class, lesson or average per lesson, flag thresholds kept in localStorage jw-leave, every event per student, day×hour grid, by section); Settings switch "Record when students leave a lesson". Test: /tmp/bu/toff.py (NO_FIREBASE build /tmp/bu/l5_off.html).
- Drive: 69 files 09:22–09:26 (home b4f58f7f40a9 1QFe8lUzJKBWfZZqDaHhArmxSUzB8J7RZ), manifest 1pvKyKnUWlS6aFFjqAvbg0nUb0PcWQLzX. J must deploy Code.gs "l" (includes k, j, i). Leaving lessons stays off until J switches it on in Settings (after the school's DPO agrees).
