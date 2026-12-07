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
Live Drive ids (23:43 republish of every lesson): manifest 1gGfqfAGMbb7AVwjm2j1-90WedICWfDU7, home 1zrqMyScoIyw44K7FvgktbEMw4rB_UIaR, u12-test 1CZ4TzXJMisvqhCGL0pZs4LoFR64z7ZxS (u11-test 1RiTZBAN-UXtza6hl9-TBkPBp90z3w2Xq); u12-l1 115cMX0D9RPkEH3m9RNBvJI1hMOQNP_LW, l2 1Ebza0_kYFYTt6ttcEssjJy_WASROsxp7, l3 1WNruF68Joo0UgVeCoj_Ab_8vd74XJpLO, l4 1KQrZd-08HdVTRa1U59MWkQNzQM_e_m_J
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
