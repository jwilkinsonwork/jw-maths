# Year 8 Unit 4 Linear graphs: build state

- Plan (J): rebuild Unit 4 in the engine, 12 lessons, keeping his games Gradient Slash, Laser Line and Temple Escape. The old lessons L9–L12 (src/L9_…html to L12_…html, l9–l12.lesson.js) used the games: Gradient Slash in L9, Laser Line in L10, Temple Escape in L11. Where each game goes in the rebuilt lessons is to be agreed with J before L9–L11 are built.
- Shared code: u4.common.js is a copy of u3.common.js (the Units 1–3 and 6–14 helpers). The engine draws coordinate grids itself: a graph spec with xr, yr, pts, lines ({m, c} or {vx}), polys, segs, txt. Colours must be accent names (accent1…accent6): the engine ignores hex colours in grids.
- u4lib/common.py is a copy of u3lib/common.py plus cg() (a grid), P() (a point) and LN4() (a line). u4lib/kw.py holds the unit's key words with 11 translations.
- Coordinate answers use the engine's "coords" check: one exact point is {t: "coords", rule: "x = 3", both: "y = -2"}; "any points that fit" is {rule: "x + y = 6", min: 2, exclude: [...]}. Students type (x, y). Single points carry ph: "(x, y)" as the input's placeholder (the engine reads p.ph since 31 Dec; before that it always showed "e.g. (1, 4), (2, 5)").
- Unit test: the bank (make_tests.py) and the page that uses it only take number, yes/no, choice and ratio answers, and draw no grids. So coordinate and equation questions are left out of the u4 test for now (flagged to J).
- graph() tries the units' own diagram keys (EXTRA_GRAPHS) before drawing a grid, and the Unit 11 polygon panels used the key polys, which grids use for shaded shapes. u4.common.js moves the panels to polyPanels (POLYS4), so grid specs with polys draw as grids. (This broke the U4-L1 quadrant key word animation until it was fixed; U4-L1 was re-released.)

## 31 Dec 2026 — U4-L1 Coordinate grids
- make_u4l1.py, u4-l1.lesson.js, u4-l1.checks.js, psim/u4-l1.js. Key words: coordinates, axis, origin, quadrant, relationship.
- L.O.1 reading and plotting coordinates in four quadrants (read a point; plot a point; points on an axis). L.O.2 coordinates that share a relationship (the same x or y; x + y = a number; y worked out from x). Problem: the buried treasure (x + y = 6 and y is 2 more than x: (2, 4)).
- Explorer "the point plotter": click the grid. 3 points to plot (with feedback for swapped coordinates and wrong signs), then 3 points where x + y = 4, after which the line through them appears; free play mixes points to plot and rules (x + y = s, the same x, the same y, y is c more than x, y is k times x). Only the latest point is labelled.
- Activity: part 1 green reads points from one grid; part 2 has no diagram (it pushed the green column over when answers were shown).
- Practice similar questions: psim/u4-l1.js writes Gold 1 (the square's other two vertices, on a given side), Gold 2 (x + y = s and y is c more than x) and Gold 3 (is a point on a line described in words?); the rest use the activity generators through pmap.
- Tests: texD1 (explorer: guided steps with wrong clicks, 20 free-play tasks solved from the task text), tsimD1, tuD1 (student-mode marking, including open "any two points" answers), a brute-force check of 4,500 generated questions that re-derives every answer from the question text and marks it with the engine's own checker (/home/claude/tools/simcheck_u4l1.py), and 1,200 practice questions (/home/claude/tools/psimcheck_u4l1.py). All pass; 42 slides, no page errors; columns fit with answers shown.
- pmap u4-l1, test_rules U4-L1, publish entries (u4-l1 and u4-test). Unit test bank u4: U4-L1 only number questions so far (easy 64, medium 48, hard 86).
- (Next was U4-L2: built 31 Dec, below.)

## 31 Dec 2026 — U4-L2 Coordinate grid geometry
- make_u4l2.py, u4-l2.lesson.js, u4-l2.checks.js, psim/u4-l2.js. Key words: horizontal, vertical, equation of a line, intersection, parallel.
- L.O.1 equations of horizontal and vertical lines (name a line from two points; draw a line; the axes are y = 0 and x = 0). L.O.2 lines, points and shapes (where x = a and y = b cross; is a point on a line; rectangles made by four lines: width, height, area, perimeter). Problem: the garden plan (x = −2, x = 6, y = −1, y = 4 with a path on y = 1: corners, area 40, parts 16 and 24).
- Equations are typed and marked with the engine's "eq" check (x = 3 and 3 = x both count).
- Explorer "the line namer": choose the equation of three plotted points or of a drawn line, or the point where two lines cross, from four options; each wrong option has its own feedback (wrong variable, wrong sign, swapped coordinates), then the line or crossing point is drawn. 4 guided steps, then free play.
- Practice similar questions: psim/u4-l2.js writes Gold 1 (both values of k from the area); the rest use the activity generators through pmap.
- Tests: texD2, tsimD2, tuD2, a brute-force check of 4,500 generated questions re-derived from their text and marked with the engine's own checker (/home/claude/tools/simcheck_u4l2.py), and 400 practice questions. All pass; 42 slides, no page errors; columns fit with answers shown.
- pmap u4-l2, test_rules U4-L2, publish entry. Unit test bank u4: U4-L1 to U4-L2 (U4-L2: easy 40, medium 96, hard 96; number questions only).
- (Next was U4-L3: built 31 Dec, below.)

## 31 Dec 2026 — U4-L3 Coordinate grid inequalities
- make_u4l3.py, u4-l3.lesson.js, u4-l3.checks.js, psim/u4-l3.js. Key words: region, boundary, inequality, dashed line, solid line.
- L.O.1 regions from one inequality (x > a and x ≤ a; y ≥ b and y < b; naming a shaded region: boundary, solid or dashed, which side). L.O.2 regions from two inequalities (strips like −2 < x ≤ 3; the overlap of x ≥ −1 and y < 3; is a point in the region; changing a limit changes the region). Problem: the safe zone (−3 ≤ x ≤ 5 and −1 < y ≤ 4).
- The wanted region is shaded (the convention the lesson teaches). Boundaries are drawn as segments, dashed for < and >, because the engine draws vertical lines solid only.
- Inequality answers: choose the variable and symbol from eight options ("x <" … "y ≥") and type the number; strips: type "from", choose "≤ x <" (eight options), type "to". No typed inequality symbols.
- Explorer "the region reader": a shaded region; choose the inequality (or, for two inequalities, the point inside) from four options, each wrong one with its own feedback (solid or dashed, which side, which variable, outside the strip; for points, which inequality fails). 4 guided steps, then free play.
- Practice similar questions: psim/u4-l3.js writes Gold 1 (a limit from the area) and Gold 5 (can two regions overlap, and how many whole numbers are in both); the rest use the activity generators through pmap.
- Tests: texD3, tsimD3, tuD3, a brute-force check of 4,500 generated questions re-derived from their text and graphs and marked with the engine's checker (/home/claude/tools/simcheck_u4l3.py; it caught a wrong range in 0-yellow-4, fixed), and 800 practice questions. All pass; 42 slides, no page errors; columns fit with answers shown.
- pmap u4-l3, test_rules U4-L3, publish entry. Unit test bank u4: U4-L1 to U4-L3 (U4-L3: easy 44, medium 204, hard 224).
- (Next was U4-L4: built 31 Dec, below.)

## 31 Dec 2026 — U4-L4 Lattice points
- make_u4l4.py, u4-l4.lesson.js, u4-l4.checks.js, psim/u4-l4.js. Key words: lattice point, integer, satisfy, vertex, rectangle (integer, satisfy and vertex reuse the translations from other units).
- L.O.1 lattice points in a region (is a point a lattice point in the region; list them; count them: x values times y values). L.O.2 writing inequalities for a region (a rectangle or square from its vertices, edges included or not; the smallest rectangle round given points; the same integers with < instead of ≤). Problem: the orchard (a tree at every lattice point of 0 ≤ x ≤ 6, 0 ≤ y ≤ 4: 35 trees, 20 on the edge, the rest 1 ≤ x ≤ 5 and 1 ≤ y ≤ 3).
- Lists of lattice points are typed, like (1, 2), (2, 2), in any order. They are marked by a set check: {t: "coords", set: [[x, y], ...], min} (every point typed must be in the set, and at least min different ones, all of them by default). The engine's coords check needs a line, so u4.common.js adds set answers by wrapping checkPart, for Unit 4 pages only. Fold it into the engine's checkPart at the next engine release. The unit test and the Do Now recap bank leave coordinate answers out, so the wrapper is never needed outside Unit 4 pages.
- Rectangles are answered as From, the inequality (eight options), To for x, then the same for y.
- Explorer "the lattice point finder": click every lattice point in a shaded region (a wrong click says which inequality fails, including "on the dashed edge"; when all are found it shows x values × y values), or choose the region with exactly the dots shown from four options (swapped x and y, the wrong symbol, one limit out by one). 4 guided steps, then free play.
- Build it up (part 1): counting lattice points (how many x values, how many y values, multiply), with nudges for off-by-one answers.
- Activity: part 1 green Q4 lists the lattice points of a shaded region (the activity grid). Part 2 has no grid: with one, the columns ran over when answers were shown. Part 2 wording was tightened so every column fits.
- Practice similar questions: psim/u4-l4.js writes Gold 3 (integers between two numbers with < and with ≤) and Gold 5 (lattice points inside, or on the edges of, an n by n square); the rest use the activity generators through pmap.
- Tests: texD4 (explorer: guided steps with a wrong click or pick first, then 20 free-play tasks solved from the task text), tsimD4, tuD4 (student-mode marking, including set answers in any order, one missing and one extra), a brute-force check of 4,500 generated questions re-derived from their text and graphs and marked with the engine's checker (/home/claude/tools/simcheck_u4l4.py), 800 practice questions and 900 extension questions. All pass; 42 slides, no page errors; columns fit with answers shown.
- pmap u4-l4, test_rules U4-L4, publish entry. Unit test bank u4: U4-L1 to U4-L4 (U4-L4: easy 154, medium 192, hard 240; list questions left out).
- (Next was U4-L5: built 31 Dec, below.)

## 31 Dec 2026 — U4-L5 Relating ordinates
- make_u4l5.py, u4-l5.lesson.js, u4-l5.checks.js, psim/u4-l5.js. Key words: ordinate, table of values, plot, straight line, linear.
- L.O.1 coordinates from a relationship (tables of values for one-step and two-step rules; working backwards from y to x; does a point fit). L.O.2 drawing the graph of a relationship (table, plot, rule the line; read the rule from a line or from points; points on a line, where it crosses the axes, where two lines cross). Problem: the taxi fare (£3 plus £2 a mile: y = 2x + 3; 6 miles for £15).
- Rules are written in words first, always the same way: "y is 3 more than x", "y is 4 less than x", "y is double x", "y is 3 times x", "y is double x, subtract 1", "y is 3 times x, add 2", and x + y = 5. Then as y = x + 3, y = 2x − 1 and so on.
- Answers: tables are a number for each x; points use the engine's coords check (one exact point, or "any two points on the line"); rules are typed and marked with the eq check (any equivalent form counts); "which rule" questions are four-option choices.
- No Draw graphs tab (DRAWQ = false): the engine's assisted drawing steps use the y-intercept and the gradient (rise and run), which come in U4-L7 and U4-L8. Questions that say "Draw the graph of y = …" still get the engine's Draw it button (We do 1, activity part 2 yellow 5, Silver 5). The Draw it overlay's Assisted mode and hints also use that language (flagged to J: a table-of-values assisted mode would suit U4-L5 and U4-L6).
- Explorer "the rule plotter": click 3 points that fit a rule in words (a wrong click says what the rule gives for that x, and points out sign slips), then the line appears; or choose the rule a line shows from four options, each wrong one shown failing at a point on the line. 4 guided steps, then free play.
- Build it up (part 1): does a point fit the rule (put x in; is that the y-coordinate; fits or doesn't).
- Practice similar questions: psim/u4-l5.js writes Silver 3 (where a line crosses each axis), Gold 2 ((a, a + d) fits y = kx), Gold 3 (can three points be on one of these straight lines: equal steps) and Gold 5 (a rule from three points, typed); the rest use the activity generators through pmap.
- Tests: texD5 (explorer: guided steps with a wrong click or pick first, then 20 free-play tasks), tsimD5, tuD5 (student-mode marking, including "any two points", a rule in another form and the Draw it buttons), a brute-force check of 4,500 generated questions re-derived from their text and graphs and marked with the engine's checker (/home/claude/tools/simcheck_u4l5.py), 1,200 practice questions and 900 extension questions. All pass; 42 slides, no page errors; columns fit with answers shown.
- pmap u4-l5, test_rules U4-L5, publish entry. Unit test bank u4: U4-L1 to U4-L5 (U4-L5: easy 120, medium 120, hard 136; questions that need the line, coordinates, equations or drawing are left out).
- (Next was U4-L6: built 31 Dec, below.)

## 31 Dec 2026 — U4-L6 Linear graphs
- make_u4l6.py, u4-l6.lesson.js, u4-l6.checks.js, psim/u4-l6.js. Key words: non-linear, curve, difference, constant, predict.
- L.O.1 linear and non-linear graphs (straight line or curve from a graph or plotted points; y = x² and its tables; where y = x² meets a straight line, or crosses the x-axis). L.O.2 patterns in the coordinates of a linear graph (a constant step in y; predicting points forwards and backwards; x going up in steps of 2 or 3; one point breaking the pattern). Problem: the candle (24 cm, down 3 cm an hour: 9 cm after 5 hours, burnt out after 8).
- The word gradient is not used yet (U4-L7): the lesson says "the step in y each time x goes up 1". Curves are drawn as many short segments (the engine's grids draw straight lines only).
- Points where graphs meet, and x-axis crossings of y = x² − n², are typed as a list and marked with the Unit 4 set check.
- No Draw graphs tab, for the same reason as U4-L5.
- Explorer "linear or not?": decide whether plotted points (with their table) are linear (steps shown in the feedback; then the line or curve is drawn), or click where the next or previous point of a linear graph goes. 4 guided steps, then free play (straight lines, curves y = x² + c and y = 2^x + c, and straight lines with one point moved).
- Build it up (part 2): predict a point (the step, how many steps, add them on).
- Practice similar questions: psim/u4-l6.js writes Silver 5 (which point breaks the pattern, and its right y-value), Gold 2 (is it linear: the steps), Gold 3 (the rule through two points, typed) and Gold 5 ((a, …) on a line through (0, c)); the rest use the activity generators through pmap.
- Tests: texD6, tsimD6, tuD6, a brute-force check of 4,500 generated questions re-derived from their text and graphs (/home/claude/tools/simcheck_u4l6.py; it caught "y = -4x" written with a hyphen, fixed), 1,200 practice questions and 900 extension questions. All pass; 42 slides, no page errors; columns fit with answers shown.
- pmap u4-l6, test_rules U4-L6, publish entry. Unit test bank u4: U4-L1 to U4-L6 (U4-L6: easy 96, medium 168, hard 140).
- Next: U4-L7 Gradient.
