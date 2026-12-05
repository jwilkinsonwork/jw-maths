# Unit 9 build state (Univariate data, 12 lessons)
Workflow per lesson: make_u9lN.py (content, u9lib/common.py + kw.py) → u9-lN.lesson.js → u9-lN.checks.js → chkshape + simcheck →
build → /tmp/bu/tu6.py u9-lN → marking test (mock build, /tmp/bu/tu9sN.py from tu8s5.py) → make_tests.py u9 <lessons> → raw_bank_u9.json → test_rules (OVR + STEPS2/GENS2) → sim9.js →
/tmp/bank/make_bank.py u9-lN → publish.py (PAGES, TESTS) → delete dist files not in manifest → Drive upload (space names) + manifest + trash old → sync_github.py → build_loader.py → SendUserFile.
u9.common.js = u8.common + EXTRA_GRAPHS bc (bar chart), pie, tally, cards; helpers BC, PIE, TAL, CARDS; U9 = U8. Python: bc(), pie(), tally(), cards() in u9lib/common.py.
Do Now pointers (Y=prev, W=4 back, M=16 back, Yr=Y7 continuing after Y7 U9 L4):
 L1: U8 L12 / U8 L9 / U7 L5 Speed as a rate / Y7 U9 L5 Triangle constructions
 L2: U9 L1 / U8 L10 / U7 L6 Distance-time graphs / Y7 U9 L6 Quadrilaterals in circles
 L3: U9 L2 / U8 L11 / U7 L7 Displacement-time graphs (1) / Y7 U9 L7 Constructing quadrilaterals
 L4: U9 L3 / U8 L12 / U7 L8 Displacement-time graphs (2) / Y7 U9 L8 Further constructions
 L5: U9 L4 / U9 L1 / U8 L1 / Y7 U10 L1 The 2-D coordinate axes;  L6: U9 L5 / U9 L2 / U8 L2 / Y7 U10 L2 Line segments
 L7: U9 L6 / U9 L3 / U8 L3 / Y7 U10 L3 Finding midpoints;  L8: U9 L7 / U9 L4 / U8 L4 / Y7 U10 L4 Solving geometric problems
 L9: U9 L8 / U9 L5 / U8 L5 / Y7 U10 L5 Forming shapes from midpoints;  L10: U9 L9 / U9 L6 / U8 L6 / Y7 U10 L6 Forming shapes from diagonals
 L11: U9 L10 / U9 L7 / U8 L7 / Y7 U10 L7 Equations of lines;  L12: U9 L11 / U9 L8 / U8 L8 / Y7 U10 L8 Exploring horizontal and vertical lines
Live Drive ids: manifest 1n3y53qpmxqmzuEO4bqwNtOUcKkcrupTc, home 1DQXJjAlYlG7rcTeag04Y6ZC-x5NZ9iyP, u9-test 1XrZKh0qHMvwgAUD-ajLfJA4og_1dw85h, u8-test 1lwdmPoPm7Ubv53RrcGJhvJz6T2wB89T7 (U8 lesson ids in u8lib/STATE.md)
 u9-l1 1ka1MazW9tKupK3EVQ19jiUARmlQQjKx6, u9-l2 1dnl11qGQMZFi61qO6PPgD9hFvS7VlaLt, u9-l3 1jEGlRv1T4aWvET5eRSLb2b097v5NGiS2
Done: L1–L3.
Test notes: choice-only items are dropped (CHO); U9-L1 test types come mostly from e_/m_/s_/j_ generators in test_rules.py; cross-topic x_U9_survey (needs U9-L1, in CROSS). sim9.js = sim8 on out_u9-test.
make_tests svgOf now includes bc/pie/tally/cards/tbl. simcheck allows 0 answers for u9.
L1: tbl() table diagram (one font per table, wide= aspect); CSS in u9.common.js sizes tables/charts on I do slides. Marking script tu9s1.py.
L2: tally() draws tally marks from numbers in column 1 ("?"/"–" as text). Marking script tu9s2.py. Sim L1-2: 27 marks, no broken rules.
L3: bc() bar charts (gap=False for grouped, hide/"?" for a missing bar, colors per bar). Marking script tu9s3.py. Sim L1-3: 28 marks, none broken.
