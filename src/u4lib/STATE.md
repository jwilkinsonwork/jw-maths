# Year 8 Unit 4 Linear graphs: build state

- Plan (J): rebuild Unit 4 in the engine, 12 lessons, keeping his games Gradient Slash, Laser Line and Temple Escape. The old lessons L9–L12 (src/L9_…html to L12_…html, l9–l12.lesson.js) used the games: Gradient Slash in L9, Laser Line in L10, Temple Escape in L11. Where each game goes in the rebuilt lessons is to be agreed with J before L9–L11 are built.
- Shared code: u4.common.js is a copy of u3.common.js (the Units 1–3 and 6–14 helpers). The engine draws coordinate grids itself: a graph spec with xr, yr, pts, lines ({m, c} or {vx}), polys, segs, txt. Colours must be accent names (accent1…accent6): the engine ignores hex colours in grids.
- u4lib/common.py is a copy of u3lib/common.py plus cg() (a grid), P() (a point) and LN4() (a line). u4lib/kw.py holds the unit's key words with 11 translations.
- Coordinate answers use the engine's "coords" check: one exact point is {t: "coords", rule: "x = 3", both: "y = -2"}; "any points that fit" is {rule: "x + y = 6", min: 2, exclude: [...]}. Students type (x, y). The input's placeholder is fixed by the engine as "e.g. (1, 4), (2, 5)" (two points) even for one point; single points carry ph: "(x, y)", which the engine ignores until coords reads p.ph (flagged to J).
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
- Next: U4-L3 Coordinate grid inequalities (pairs of inequalities as regions).
