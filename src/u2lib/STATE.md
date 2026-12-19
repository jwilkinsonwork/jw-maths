# Year 8 Unit 2: Forming and solving equations — STATE

## 19 Dec 2026 — U2-L1 Expressions and equations released
- make_u2l1.py, u2-l1.lesson.js (explorer "expression machine": slide x along a −30…70 number line to hit a target; steps substitute, negative x, solve 3x + 2 = 20, think backwards, find the coefficient; free play with a, b, target and halves), u2-l1.checks.js. u2lib/common.py and u2.common.js are copies of the U1 ones; u2lib/kw.py holds Unit 2 key words (11 languages).
- L.O.1 evaluating expressions (one and two variables, brackets, negatives). L.O.2 forming and solving one- and two-step equations (bar models, think of a number).
- RULE for Unit 2+: the maths formatter (u11lib/mathfmt_u11.js, shared with U1, U3, U4, U11–U14) only italicises x y m c h t d v k w n s. Use only those letters as variables. "a" in particular reads as the English word. Widening the list would change live text in other units, so it stays as is.
- Tests texB1 / tkwB1 / tsimB1 / tuB1 (marking, needs gassrv.js on 8787 and a build with LIVE_URL=http://127.0.0.1:8787/exec NO_FIREBASE=1): all pass. shotsB.py <id> screenshots every press to /tmp/shots/<id>/all.
- test_rules U2-L1 (o() rules only; no STEPS2/GENS2 yet: easy has 4 types). Unit test bank: make_tests.py u2 u2-l1, then extract the bank JSON and run test_rules.py raw.json out_u2-test.html table.csv.
- Drive: u2-l1 2c63a15a295e, u2-test b2cd8efc5bd6, home 488eb73e1339, recap bf7e91046416, manifest. Superseded home/recap/manifest trashed.
- Next: U2-L2 Equations and identities … U2-L8, then Unit 3.
