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
Live Drive ids: manifest 1Vjp6V4Ey7kyAgheTjMEvBAZAB4R8S90Q, home 1jj0WAkDw799p-IQlj4NFeMxIBxKMI9iu, u9-test 1cJLB-VfplCj-BO9sMd39MMRYg7upmC_P, u8-test 1lwdmPoPm7Ubv53RrcGJhvJz6T2wB89T7 (U8 lesson ids in u8lib/STATE.md)
 u9-l1 1tgoOga5R5FW7zL62SfdZxk_snteZT9uq, u9-l2 1K3LRNxeOGOdbDmA6eI2rWAHFAFQU8ecX, u9-l3 10MzIuG7KkoKFLRmH_XqptQqtxL-DQa-M, u9-l4 1Pij--Nry5NbB7LrTfLrp4BVT6dD5s-45, u9-l5 12chBI8bdxL278HhMUAUR2ZeImdx5Mpys, u9-l6 1mRUuBZTLnf5UtmJzjxCc6jK11fNp4DSs, u9-l7 1DIWl3MLpXCL6Ry-bVzR4xEH8hlDJiCDZ, u9-l8 10qRmILjGay29ge8o6z9q57lEbxJXZITa, u9-l9 1dQKhPKT4_0qPw28edRBrdpZ_caQagLok, u9-l10 1onpB4VKwKu2RdbTHdqFqOGsZndYsU49V, u9-l11 1cG2bSguGUOngGRZrmPbw9OBCU4oscgxD, u9-l12 1rUtAzTg4M30fq1z4SJZz2OvILywxCNx7
Done: L1–L12 (UNIT 9 COMPLETE).
Test notes: choice-only items are dropped (CHO); U9-L1 test types come mostly from e_/m_/s_/j_ generators in test_rules.py; cross-topic x_U9_survey (needs U9-L1, in CROSS). sim9.js = sim8 on out_u9-test.
make_tests svgOf now includes bc/pie/tally/cards/tbl. simcheck allows 0 answers for u9.
L1: tbl() table diagram (one font per table, wide= aspect); CSS in u9.common.js sizes tables/charts on I do slides. Marking script tu9s1.py.
L2: tally() draws tally marks from numbers in column 1 ("?"/"–" as text). Marking script tu9s2.py. Sim L1-2: 27 marks, no broken rules.
L3: bc() bar charts (gap=False for grouped, hide/"?" for a missing bar, colors per bar). Marking script tu9s3.py. Sim L1-3: 28 marks, none broken.
L4: pies() side-by-side pie charts (u9.common.js PIES, common.py pies). Bars coloured to match pie sectors: colors=[None]*4. NOTE: any change to u9.common.js changes EVERY u9 page hash: re-upload all changed u9 files. Lesson-level const names must not clash with globals (TR, FR were taken). Marking tu9s4.py. Sim L1-4: 29 marks, none broken.
L5: towers = bc(..., cubes=True, line={y, t:'mean'}, hide=[i]); TW() helper in lesson.js. BUILDUP keyed 1 (Part 2). Marking tu9s5.py. Sim L1-5: 30 marks, none broken.
L6: bmod() bar model (u9.common.js BMOD, common.py bmod): one box per seg, width ∝ w; rows [(label, [(w, text, colour)])], brace text right. (The old U6 'bar' spec draws n unit cells per seg: don't use it for means.) STP fx is JS: use Math.abs, not abs. Marking tu9s6.py. Sim L1-6: 30 marks, none broken.
L7: new towers coloured accent4 (orange). Stepped = two-group mean; J = 'average the means' (right only when groups are equal size). Marking tu9s7.py. Sim L1-7: 30-31 marks, none broken.
L8: FT()/FTJ() frequency tables with optional value×frequency column, Total row, hide 'fx'/'tot', hl rows. Marking tu9s8.py. Sim L1-8: 29-30 marks, none broken.
L9: cards() for mode/median (hl middle, cross ends). Marking tu9s9.py. Sim L1-9: 29 marks, none broken.
L10: tbl widths=[...] to stop crowded heads. Explorer: cards + before/now table. Marking tu9s10.py. Sim L1-10: 29-30 marks, none broken.
L11: BARD/RTD (bar chart + running-total table) helpers in lesson.js. Exact-mean checks: use (Σvf × 10^k) % n, never Number.isInteger(R2(...)×k). Marking tu9s11.py. Sim L1-11: 30 marks, none broken.
L12: synthesis lesson; most slots dropped from the test as duplicates of earlier lessons. Marking tu9s12.py. Sim L1-12: 30-31 marks, none broken.
6 Dec: Lessons tab rebuilt as a lesson library (staff.js lessonsTab/libBuild): catalogue lessons by unit, show/hide switches (saved as rows with hide:1), drag/▲▼ order of units and lessons, class chips + book questions per unit with per-lesson override. Code.gs saveLinks: hide flag, compact rows, list saved in pieces (LESSON_LINKS_N). Student list and Teach tab follow saved order; numbers = position. Browser test /tmp/bu/tlib.py (mock: hides flag; OLDLINKS=1 simulates old script).
