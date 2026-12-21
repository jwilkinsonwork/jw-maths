# Year 8 Unit 2: Forming and solving equations — STATE

## 19 Dec 2026 — U2-L1 Expressions and equations released
- make_u2l1.py, u2-l1.lesson.js (explorer "expression machine": slide x along a −30…70 number line to hit a target; steps substitute, negative x, solve 3x + 2 = 20, think backwards, find the coefficient; free play with a, b, target and halves), u2-l1.checks.js. u2lib/common.py and u2.common.js are copies of the U1 ones; u2lib/kw.py holds Unit 2 key words (11 languages).
- L.O.1 evaluating expressions (one and two variables, brackets, negatives). L.O.2 forming and solving one- and two-step equations (bar models, think of a number).
- RULE for Unit 2+: the maths formatter (u11lib/mathfmt_u11.js, shared with U1, U3, U4, U11–U14) only italicises x y m c h t d v k w n s. Use only those letters as variables. "a" in particular reads as the English word. Widening the list would change live text in other units, so it stays as is.
- Tests texB1 / tkwB1 / tsimB1 / tuB1 (marking, needs gassrv.js on 8787 and a build with LIVE_URL=http://127.0.0.1:8787/exec NO_FIREBASE=1): all pass. shotsB.py <id> screenshots every press to /tmp/shots/<id>/all.
- test_rules U2-L1 (o() rules only; no STEPS2/GENS2 yet: easy has 4 types). Unit test bank: make_tests.py u2 u2-l1, then extract the bank JSON and run test_rules.py raw.json out_u2-test.html table.csv.
- Drive: u2-l1 2c63a15a295e, u2-test b2cd8efc5bd6, home 488eb73e1339, recap bf7e91046416, manifest. Superseded home/recap/manifest trashed.
- Next: U2-L2 Equations and identities … U2-L8, then Unit 3.

## 19 Dec 2026 — U2-L2 Equations and identities released
- make_u2l2.py, u2-l2.lesson.js (explorer "identity tester": left and right expressions, slide x, tested values plotted as dots, both lines drawn once the step is decided; steps: always equal, equal once, the trap (equal at x = 4 only), never equal, decide without testing; free play k(x + p) vs ax + b with live verdict), u2-l2.checks.js.
- L.O.1 equations vs identities, ≡, completing identities. L.O.2 simplify (collect / expand) then solve; letters on both sides by trying values.
- Layout rule found: multiple-choice and hinge options longer than about 12 characters (e.g. "2(x + 4) = 2x + 8") push the right-hand column off the slide. Keep options short.
- ≡ is not a maths operator in the formatter; it renders as text between two maths runs, which looks fine.
- Tests texB2 / tkwB2 / tsimB2 / tuB2: all pass. test_rules U2-L2 (o() rules). Unit test bank now U2-L1 + U2-L2.
- Drive: u2-l2 4575460cf27e, u2-test 74053aa3da60, home 1ae01dd64593, recap 4c48973118da, manifest. Superseded trashed.
- Next: U2-L3 Perimeter equations (balancing methods, pictorial and abstract).

## 20 Dec 2026 — U2-L3 Perimeter equations released
- make_u2l3.py, u2-l3.lesson.js (explorer "balancing scales": an equation on a balance; pick a number and − from both / + to both / ÷ both / − from the left only (tips the scales; the lighter side rises) / Undo; a move log in algebra. Steps: balance it, one side only, undo a subtraction, divide first; free play with random equations and a move count), u2-l3.checks.js.
- Python helpers rect(L, W) and isos(side, base) in make_u2l3.py use poly(sides=…); JS RECT3 / ISOS3 return {poly: …} specs. They render well on full slides but are small in the green activity column (the same is true of any activity diagram).
- Tests texB3 / tkwB3 / tsimB3 / tuB3: all pass. The local test server (gassrv.js on 8787) must be running for tuB*; restart it after a session pause.
- Drive: u2-l3 6339c66b7475, u2-test 34b9acc5ffec, home f9b368150c4c, recap 2e4ff00acccc, manifest. Superseded trashed.
- Next: U2-L4 Bar modelling.

## 20 Dec 2026 — U2-L4 Bar modelling released
- make_u2l4.py (Python helpers bars(rows, total) and short(name, n) for comparison bar models; a brace on the right shows the total), u2-l4.lesson.js (explorer "bar model builder": read a story, build each person's bar from + x / + number / − number (shorter) blocks, Check my bars gives targeted feedback, then the equation appears; solve for x, then answer the question asked, with feedback when the answer given is x instead of the bar asked about. Steps: more than, times as many, less than, three people; free play random stories), u2-l4.checks.js.
- To draw a bar model inside an explorer use EXTRA_GRAPHS.bmod(spec.bmod, 300) (there is no svgOf helper).
- Tests texB4 / tkwB4 / tsimB4 / tuB4: all pass.
- Drive: u2-l4 adace99112b4, u2-test fc33ef6074ed, home a06b86bc622f, recap e96b4215b43d, manifest. Superseded trashed.
- Week 1 of Unit 2 (L1–L4) is complete. Next: U2-L5 Equating linear expressions.

## 20 Dec 2026 — U2-L5 Equating linear expressions released
- make_u2l5.py (helpers two(a, b, c, d, X): two equal bars drawn to scale for ax + b = cx + d; rect2(top, bottom, side); tri3(a, b, c)), u2-l5.lesson.js (explorer "x on both sides": both sides drawn as bars to scale with the hidden solution; − x's from both / − from both / + to both / ÷ both / − x's from left only (bars become different lengths) / Undo; a negative constant is drawn as a dashed cut-off piece. Steps: remove the x's, one side only, more x's on the right, with a subtraction; free play random), u2-l5.checks.js.
- Tests texB5 / tkwB5 / tsimB5 / tuB5: all pass.
- Drive: u2-l5 3d0da3c821a9, u2-test 99d054364a89, home 2bccaeb152fa, recap d372989ecc16, manifest. Superseded trashed.
- Next: U2-L6 Solving further linear equations (negative and fractional coefficients, unknowns on both sides).

## 20 Dec 2026 — U2-L6 Solving further linear equations released
- make_u2l6.py (every question checked with ok(lhs, rhs, x)), u2-l6.lesson.js (explorer "the crossing point": both sides plotted as lines; + x's / − x's / + / − / × / ÷ both, Undo; the crossing point stays at the solution while the lines change; feedback suggests adding x's for a negative x term and multiplying for fractions. Steps: negative x term, x on one side, a division, divisions on both sides; free play random), u2-l6.checks.js.
- Divisions are written with ÷ ("x ÷ 3"), not a/b, because the formatter turns digit pairs into fractions and x/3 would stay as plain text.
- Tests texB6 / tkwB6 / tsimB6 / tuB6: all pass.
- Drive: u2-l6 95cda2762e44, u2-test 574f48251e4c, home d0dc8bfdd231, recap 6bc58d0fd5e7, manifest. Superseded trashed.
- Next: U2-L7 Solving geometric problems (angles).

## 21 Dec 2026 — U2-L7 Solving geometric problems released
- make_u2l7.py (angle diagrams drawn to scale with the circ renderer: sline(cuts, labs) straight line, apoint(dirs, labs) angles at a point, cross(th, labs) vertically opposite, trid(A, B, labs, eqs) triangle with optional equal-side ticks, extd(A, B, labs, ext) triangle with BC carried on to D; labels of "90°" draw a right-angle square), u2-l7.lesson.js (same helpers in JS: SLINE7 / APOINT7 / CROSS7 / TRID7; explorer "fill the turn": angles written with x fill a half-turn, a full turn, or must match (vertically opposite); slider plus a typed x and Check; a gap shows the shortfall, an overlap spills red past the line; steps: straight line, at a point, vertically opposite, a triangle's angles side by side; free play random with a one-line description of the angle fact), u2-l7.checks.js, u2lib/kw7.py (new key words: angles on a straight line, angles at a point, vertically opposite angles, isosceles triangle).
- L.O.1 angle facts as equations (straight line, at a point, vertically opposite). L.O.2 triangles, isosceles base angles, quadrilaterals; problem: two expressions for the same angle (triangle and straight line).
- Angle arcs at a point use r 2.4–2.6 and triangle arcs r 2.3 (radius in font sizes) so labels clear the lines. Long labels at shallow base angles still touch the arc slightly; readable.
- Tests texB7 / tkwB7 / tsimB7 / tuB7: all pass; 42 slides, no errors. test_rules U2-L7 (o() rules). Unit test bank now U2-L1 to U2-L7.
- Drive: u2-l7 c4e2d09258d6, u2-test 43c9331d1072, home 4ce319e21863, recap f93e559ed71c, manifest. Superseded trashed.
- Next: U2-L8 Further forming and solving equations.

## 21 Dec 2026 — U2-L8 Further forming and solving equations released (Unit 2 complete)
- make_u2l8.py (every answer checked with ok(lhs, rhs, x); helper bar(k, X, c, total)), u2-l8.lesson.js (explorer "story to equation": a story, then a builder a x + b = c x + d; bars drawn to scale with the answer hidden, matching only for the story's equation (exact or sides swapped); an equivalent but already-simplified equation is told to write the story first; then x and the question's answer, which isn't always x; steps: number puzzle, ages, consecutive numbers, two taxi plans; free play random), u2-l8.checks.js, u2lib/kw8.py ("consecutive numbers").
- L.O.1 words into equations (puzzles, ages, consecutive numbers). L.O.2 two situations with x on both sides (plans, savings, tanks, equal perimeters). Problem: the school trip (two coach companies).
- Fixes during testing: bar labels gave the hidden answer away (removed); the peer-review table showed the answer row (now rows either side of it); the equation key word was static.
- BUILDUP keys are the cycle index (0-based): L8 uses 1 (the two-plans part).
- Tests texB8 / tkwB8 / tsimB8 / tuB8 pass; 42 slides, no errors. test_rules U2-L8. Unit test bank now U2-L1 to U2-L8.
- Drive: u2-l8 b6b4dcfd67c1, u2-test 17fd22f11dc8, home 63c2db6c8228, recap e84ccf4cc9c3, manifest. Superseded trashed.
- Next: Unit 3 (inequalities) L1 "Describing sets of numbers"; programme text in /home/claude/pos.txt from line 1559. Pending in Code.gs (next release, needs J to redeploy): add properties.json to Export with only ACCOUNTS (key hashes stripped), OWNER_USER, PERMS, CLASS_OWNERS, SETTINGS, CLASS_RULES, HOLIDAYS; never TEACHER_KEY. Format in platform/db/README.md.
