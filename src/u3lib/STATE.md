# Year 8 Unit 3: Forming and solving inequalities — STATE

## 30 Dec 2026 — U3-L1 Describing sets of numbers released
- make_u3l1.py, u3-l1.lesson.js, u3-l1.checks.js. u3lib/common.py and u3.common.js are copies of the U2 ones plus number lines for sets; u3lib/kw.py holds the Unit 3 key words (inequality, integer, set, open circle, filled circle; 11 languages).
- L.O.1 inequality notation (symbols and words, read it from x, list and count integers). L.O.2 inequalities on a number line (draw and read single and double inequalities). Problem: the ride sign (120 ≤ h < 190, count whole-cm heights). "Experience comparing equivalent inequalities" is folded into L.O.1 (3 < x is x > 3) and Red/Gold (x > 3 and x ≥ 4 for integers only).
- NEW DIAGRAM `inl` (u3.common.js, Python `inl()` in u3lib/common.py): a number line with one or more sets stacked above it. Python: `inl(lo, hi, gt(a), ge(a), lt(b), le(b), btw(a, a_open, b, b_open), step=, minor=, dots=[...], marks=[(v, "t")])`, each set can take `label="A"`. JS: `INL(from, to, [GT(a), LE(b), BTW(a, ao, b, bo, { label })], { dots, marks })`. Helpers: `INEQ3(s)` writes a set as "−2 < x ≤ 3", `INTS3(s)` lists its integers, `NEG3(v)` writes a proper minus sign. Python `ints(s)` lists integers (used for every answer check in make_u3l1.py).
- Number lines are wide: u3.common.js adds CSS (`.svgwrap:has(> svg[data-inl])`) so they use the slide or card width instead of the 430/300 px box made for square diagrams. Inside activity columns (`.tier`) the engine's own sizing is kept.
- Answer boxes for inequalities: a four-button symbol choice (< ≤ > ≥) then a number box (C3 + N3 in the lesson code, SC1 + NC1 in checks). Double inequalities are a choice of the four end-symbol combinations in a shuffled order (DOPTS3), because typed inequalities can't be marked yet. In test_rules, symbol + number questions are marked "all" (the symbol alone is guessable).
- Answers that list integers are written "4 (they are −1, 0, 1 and 2)": "4 (−1, 0 …" sets the whole thing as maths and loses the space (CNT3 in the generators).
- Activity diagram: one shared set of lines A, B and C per green tier (GRAPHQ "1-green": 2), shown under green 3–5 in the student view with U11ACT. Generators make a fresh A/B/C diagram for every retry.
- Follow-along (BUILDUP key 1): read a number line: open or filled, which way, the symbol, the number.
- Tests texC1 / tkwC1 / tsimC1 / tuC1: all pass (tuC1 needs gassrv.js on 8787 and a build with LIVE_URL=http://127.0.0.1:8787/exec NO_FIREBASE=1; rebuild normally afterwards). 42 slides, no page errors. tsimC1 flags 1-yellow-1 "a≠parts" only because its digit check can't read decimals (2.5).
- pmap.json u3-l1 added. test_rules U3-L1 (o() rules); make_tests.py now knows the `inl` diagram. Unit test bank u3: U3-L1 only (easy 78, medium 288, hard 144).
- Drive: u3-l1 9682b450e913, u3-test a8ac44e3b115, home 51a306295464, recap 80f16242071c, manifest 149n6qePK1frwmVXF4zebpO2NYepkFa4v. Superseded home 63c2db6c8228, recap e84ccf4cc9c3 and the 21 Dec manifest trashed.

## 30 Dec 2026 — U3-L2 Inequalities and substitution
- make_u3l2.py, u3-l2.lesson.js, u3-l2.checks.js. Key words added to u3lib/kw.py: substitute, satisfy, boundary, solution set, counterexample.
- L.O.1 testing values (substitute, both sides, counterexample). L.O.2 finding the solution set (boundary, test each side, write the set; the set goes down when x is taken away). Problem: the lift (90 + 35n ≤ 800, at most 20 boxes).
- u3lib/common.py `inl()` marks: a mark containing ✓ is drawn green (a ✗ stays red).
- Explorer "the inequality tester": both sides worked out live; 4 guided steps (x + 5 > 8, 3x − 1 ≤ 11, 10 − x ≥ 6, 2x + 1 < 6 with a decimal boundary), then free play (ax + b, c − ax, letters on both sides). The set is drawn above the point's label (also fixed in U3-L1's set tester).
- Lesson helpers: EX3 / SUBS3 write ax + b and its substitution; SOL3 gives the boundary and the solution set of left ? right.
- Answer boxes: yes/no for "does it satisfy"; a solution set is the symbol choice then the number (SETP3 / SET2); the counterexample box accepts any integer that breaks the claim (num with alt).
- Activity diagrams: green 1 of each part (GRAPHQ "0-green": 0 table with the answer hidden, "1-green": 0 number line with ✗/✓ marks, not the set). Practice: Bronze 5 has a table (PRACTICE_VIS).
- Follow-along (BUILDUP key 1): find the solution set: the boundary, test just above it, which side, the symbol.
- Tests: texC2 (explorer), tsimC2 (30 generators), tuC2 (marking; needs gassrv.js and the LIVE_URL build), plus a brute-force check of 3,600 generated questions against their wording (/home/claude/tools/simcheck_u3l2.py). All pass; 42 slides, no page errors.
- pmap u3-l2, test_rules U3-L2, publish entry. Unit test bank u3 now U3-L1 and U3-L2 (U3-L2: easy 144, medium 216, hard 168).

## 30 Dec 2026 — U3-L3 Further inequalities
- make_u3l3.py, u3-l3.lesson.js, u3-l3.checks.js. Key words added to u3lib/kw.py: transform, translate, scale factor, equivalent, conjecture.
- L.O.1 translating (add or subtract at both ends, keep the symbols, same width; undo to get back to x). L.O.2 scaling by a positive number (multiply or divide both ends; the width is multiplied; scale then translate for 2x + 1; compare widths). Problem: the greenhouse (15 ≤ C ≤ 25, F = 1.8C + 32, so 59 ≤ F ≤ 77; 80 °F not safe; 10 °C wide is 18 °F wide).
- Gold 3 is the trap of multiplying by −1 (Kim writes −1 < −x < −3): tested with a value, corrected to −3 < −x < −1. Multiplying by a negative is otherwise left for U3-L8.
- Number lines with two labelled sets ("x" and "x + 3"): u3.common.js now widens the label margin for longer labels like "2x − 1" (single letters unchanged, so U3-L1 is the same).
- Explorer "the transformer": two number lines (x and the transformed expression), a point sent across with a line joining it to its image; 4 guided steps (x + 3, x − 5, 2x, 2x + 1), then free play (x ± k, 2x, 3x, x ÷ 2 with a translation).
- Lesson helpers: EXP3 writes a·x + b; TSET3 moves a set by a·x + b; answer boxes are the symbol and number for one boundary (ONE3), or the two ends for a double inequality (TWO3: the symbols don't change, so only the ends are asked).
- Follow-along (BUILDUP key 1): transform a set: scale each end, translate each end, then the symbols stay the same.
- Tests: texC3, tsimC3 (the only flag is the test's whole-number check on x ÷ 2 answers), tuC3, and a brute-force check of 4,500 generated questions (/home/claude/tools/simcheck_u3l3.py). All pass; 42 slides, no page errors.
- pmap u3-l3, test_rules U3-L3, publish entry. Unit test bank u3: U3-L1, U3-L2 and U3-L3 (U3-L3: easy 212, medium 240, hard 192).

## 30 Dec 2026 — U3-L4 Solving inequalities
- make_u3l4.py, u3-l4.lesson.js, u3-l4.checks.js. Key words added to u3lib/kw.py: solve, bar model, inverse operation, coefficient, integer solution (bar model, inverse operation and coefficient reuse the Unit 2 translations).
- L.O.1 bar models (take the same off both bars, share between the x bars). L.O.2 written methods (inverse operations in reverse order on both sides, brackets, x ÷ k, check a value). Problem: the coach trip (300 + 15s ≤ 900, at most 40; at £20 a student, at most 30).
- Bar models for inequalities: Python `ibar(k, c, rhs, sym)` and JS `IBAR3`: the expression's bar over the number's bar, drawn shorter for < and ≤, longer for > and ≥, with the inequality on top.
- Every step in this lesson keeps the symbol. Gold 3 (6 − 2x > 2, Ana gets x > 2) is solved by the boundary and a test value, as in U3-L2, not by dividing by a negative.
- Explorer "the bar balancer": two bars; buttons take the number off both bars and share between the x bars (sharing first is refused with a reason); the steps are logged and the solution shown on a number line. 4 guided steps (x + 6 > 10, 3x ≤ 18, 3x + 2 < 17, 4x + 1 ≥ 11 with a decimal boundary), then free play.
- Follow-along (BUILDUP key 1): solve and check: take off, divide, the symbol stays, check a value.
- Answers no longer start a sentence with a number followed by a bracket ("53 (51 = …", "(a) 300 + …"): the formatter makes it one piece of maths and the space disappears. Fixed in U3-L1 to U3-L4 (answers and generators).
- Tests: texC4, tsimC4 (flags only the test's whole-number check on decimal answers), tuC4, and a brute-force check of 4,500 generated questions (/home/claude/tools/simcheck_u3l4.py). All pass; 42 slides, no page errors.
- pmap u3-l4, test_rules U3-L4, publish entry. Unit test bank u3: U3-L1 to U3-L4 (U3-L4: easy 154, medium 216, hard 192).
- (Next was U3-L5: built 31 Dec, below.)

## 31 Dec 2026 — U3-L5 Forming inequalities
- make_u3l5.py, u3-l5.lesson.js, u3-l5.checks.js, psim/u3-l5.js. Key words added to u3lib/kw.py: perimeter (reuses the Unit 2 translations), acute angle, obtuse angle, at least, at most.
- L.O.1 perimeter and length (write the quantity with x, choose the symbol from the words, solve; a length must be positive). L.O.2 angles (third angle 180 − kx, acute < 90°, obtuse > 90°, straight line 180°, around a point 360°; add the x term to both sides so x stays positive). Problem: the garden pen (4w + 8 ≤ 40, w ≤ 8, largest area 96 m²).
- Gold 4 (Ravi: obtuse third angle when x > 30) is solved by adding 3x to both sides, not by dividing by a negative. Multiplying by a negative stays in U3-L8.
- Explorer "the shape stretcher": a slider for x redraws a rectangle, a triangle with sides in x, or a triangle with angles in x; each test is logged ✓/✗ and the set of values is shown on a number line once in, out and the boundary have been tested. 4 guided steps (rectangle perimeter < 30, triangle perimeter ≤ 26, obtuse third angle, acute top angle of an isosceles triangle), then free play.
- Polygon side labels (u3.common.js): labels on upright sides now sit beside the side, with a white halo, instead of across it. Only U3-L5 uses side labels in this unit.
- Writing: a lone "m" after maths (‘(x + 4) m’, ‘x m by 2x m’) is drawn as the letter m, so metres are written in full there; "cm" and "m²" are fine. Angle letters must be ones the formatter treats as letters (x, y, w…), not "a" (it stays upright, as in "a triangle").
- Activity columns are overflow: hidden: questions were shortened so every revealed answer fits (checked with /home/claude/tools/actfit.py). Red 13 is an equilateral-triangle perimeter; the triangle-inequality question is Gold 1.
- Practice similar questions: psim/u3-l5.js writes Silver 5 (when is kx the bigger angle), Gold 1 (third side of a triangle), Gold 2 (perimeter between two values) and Gold 4 (is the claim right?); the rest use the activity generators through pmap.
- Tests: texC5, tsimC5 (flags only the test's whole-number check on decimal answers), tuC5, a brute-force check of 4,500 generated questions (/home/claude/tools/simcheck_u3l5.py) and of 1,600 practice questions (psimcheck_u3l5.py). The brute force caught isosceles triangles that couldn't exist (2x ≤ base): fixed. All pass; 42 slides, no page errors.
- pmap u3-l5, test_rules U3-L5, publish entry. Unit test bank u3: U3-L1 to U3-L5 (U3-L5: easy 114, medium 183, hard 153).
- (Next was U3-L6: built 31 Dec, below.)

## 31 Dec 2026 — U3-L6 Forming and solving inequalities
- make_u3l6.py, u3-l6.lesson.js, u3-l6.checks.js, psim/u3-l6.js. Key words added to u3lib/kw.py: unknown, expression (both reuse the Unit 2 translations), form, context, cheaper.
- L.O.1 bar models with x on both sides (take the smaller number of x's off both bars, then the number, then share; when the bottom bar has more x's the answer reads 5 > x, which is x < 5). L.O.2 forming from a context (one amount with a letter; two amounts to compare; which deal is cheaper). Problem: the two taxis (5 + 3m < 11 + 2m, m < 6; at 10 miles taxi B is £4 cheaper).
- Every step takes off the smaller x term, so nothing is ever divided by a negative. Gold 4 (Zac keeps the symbol when the x's end up on the right) is checked by testing a value.
- Bar models with x on both sides: Python `ibar2(a, c, b, d, sym, labels)` and JS `IBAR2`: both bars made of x boxes and a number, with x drawn at a value that agrees with the symbol.
- Explorer "the bar leveller": two bars; buttons take an x off both bars, take the number off both bars, share between the x bars (each refuses with a reason when it can't be done). The scale stays fixed, so both bars visibly lose the same amount. 4 guided steps (2x + 3 > x + 7, 3x + 1 < x + 9, 5x + 4 ≤ 2x + 13, x + 12 > 3x + 2), then free play. The test solves 25 free-play inequalities and checks each answer against the start.
- Letters: g isn't one the formatter treats as a letter (it stays upright), so the gigabyte questions use n.
- Activity: part 2 has no diagram (it pushed the green column over the bottom); questions were shortened until every revealed answer fits. The green diagram in part 1 still loses a few pixels when answers are shown.
- Practice similar questions: psim/u3-l6.js writes Gold 3 (cheaper, and the cost when equal) and Gold 4 (is Zac right?); the rest use the activity generators through pmap.
- Tests: texC6, tsimC6 (flags only the test's whole-number check on decimal answers), tuC6, a brute-force check of 4,500 generated questions (/home/claude/tools/simcheck_u3l6.py) and of 800 practice questions. All pass; 42 slides, no page errors.
- pmap u3-l6, test_rules U3-L6, publish entry. Unit test bank u3: U3-L1 to U3-L6 (U3-L6: easy 120, medium 264, hard 168).
- (Next was U3-L7: built 31 Dec, below.)

## 31 Dec 2026 — U3-L7 Bar model inequalities
- make_u3l7.py, u3-l7.lesson.js, u3-l7.checks.js, psim/u3-l7.js. Key words added to u3lib/kw.py: always true, sometimes true, never true, derive (counterexample reused from U3-L2).
- L.O.1 deriving inequalities from bar models (read an inequality from two bars; add or take the same from both sides; multiply or divide both sides by the same positive number; add two inequalities). L.O.2 always, sometimes or never true (the same change: always; different changes: test values, one ✓ and one ✗ means sometimes; a change that turns it round: never). Problem: the two ropes (cut 1 m off each: A; double both: A; + 2 m and + 5 m: sometimes).
- No multiplying by a negative: that is U3-L8. Every "x > y" claim is chosen so its answer doesn't depend on the numbers being positive.
- The builder checks every always/sometimes/never answer by testing a grid of values (asn in make_u3l7.py).
- Explorer "the bar tester": x > y with two sliders (x stays bigger), a statement drawn as two bars that change as the sliders move, "Test 20 random pairs", then Always / Sometimes / Never with feedback that fits each wrong choice. 4 guided steps (x + 3 > y + 3, 2x > 2y, x + 1 > y + 4, x + 5 < y + 2), then free play. The test judges 20 free-play statements independently.
- Unit test: always/sometimes/never questions are a three-way choice, so the rules drop them, as with the four-way symbol choices. U3-L7's unit-test questions all come from L.O.1 (flagged to J).
- Practice similar questions: psim/u3-l7.js writes Gold 5 (x on both sides from a bar model); the rest use the activity generators through pmap.
- Tests: texC7, tsimC7, tuC7, a brute-force check of 4,500 generated questions on its own grid (/home/claude/tools/simcheck_u3l7.py) and of 400 practice questions. All pass; 42 slides, no page errors. The green activity diagrams lose their bottom when answers are shown (the engine fix is waiting on J).
- pmap u3-l7, test_rules U3-L7, publish entry. Unit test bank u3: U3-L1 to U3-L7 (U3-L7: easy 34, medium 120, hard 72).
- (Next was U3-L8: built 31 Dec, below.)

## 31 Dec 2026 — U3-L8 Manipulating inequalities and equations (Unit 3 complete)
- make_u3l8.py, u3-l8.lesson.js, u3-l8.checks.js, psim/u3-l8.js. Key words added to u3lib/kw.py: equation, negative coefficient, reverse (solution set and inverse operation reused).
- L.O.1 written methods: the same steps as an equation (x on both sides, brackets, undoing a division); an equation gives one value, an inequality a set. L.O.2 negative numbers: multiplying or dividing both sides by a negative reverses the symbol (shown on a number line: 4 > 2 becomes −4 < −2), or add the x term to both sides to keep x positive. Problem: the cooling drink (25 − 4t < 5, t > 5, first whole minute 6).
- Steps are written in words (Take 2x off both sides, Divide by 3), as in U3-L6, not as − 2x: shorthand.
- Explorer "the order keeper": a > b on a number line from −12 to 12, an operation applied to both numbers (+3, −4, + (−3), × 2, ÷ 2, × (−1), × (−2), ÷ (−2)); students predict "The symbol stays" or "The symbol reverses", then see the new positions. 4 guided steps, then free play. The test predicts 30 free-play operations from their sign.
- Practice similar questions: psim/u3-l8.js writes Gold 1 (two brackets), Gold 2 (integers that satisfy two inequalities), Gold 4 (is the equation's solution in the set?) and Gold 5 (cooling); the rest use the activity generators through pmap.
- Tests: texC8, tsimC8 (flags only the test's whole-number check on half boundaries), tuC8, a brute-force check of 4,500 generated questions (/home/claude/tools/simcheck_u3l8.py, solution sets compared on a grid) and of 1,600 practice questions. All pass; 42 slides, no page errors; columns fit with answers shown.
- pmap u3-l8, test_rules U3-L8, publish entry. Unit test bank u3: U3-L1 to U3-L8 (U3-L8: easy 192, medium 240, hard 240).
- Unit 3 is complete. Next: the Unit 4 rebuild in the engine (12 lessons; keep Gradient Slash, Laser Line and Temple Escape).
