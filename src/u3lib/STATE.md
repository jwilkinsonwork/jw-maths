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
- Next: U3-L3 Further inequalities.
