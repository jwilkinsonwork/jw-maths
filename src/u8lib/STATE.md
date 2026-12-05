# Unit 8 build state (Direct and inverse proportion, 12 lessons)
Workflow per lesson: make_u8lN.py (content, u8lib/common.py + kw.py) → u8-lN.lesson.js → u8-lN.checks.js → chkshape + simcheck →
build → /tmp/bu/tu6.py u8-lN → marking test (mock build, /tmp/bu/tu8sN.py) → make_tests.py u8 <lessons> → raw_bank_u8.json → test_rules (OVR + STEPS2/GENS2) → sim8.js →
/tmp/bank/make_bank.py u8-lN → publish.py (PAGES) → delete dist files not in manifest → Drive upload (space names) + manifest + trash old → sync_github.py → build_loader.py → SendUserFile.
u8.common.js = u7.common + EXTRA_GRAPHS.ptab (proportion table: heads, rows, down arrows, across) + PT() helper; U8 = U7. Units use u7lib/mathfmt_u7.js.
Do Now pointers (Y=prev, W=4 back, M=16 back, Yr=Y7):
 L2: U8 L1 / U7 L6 Distance-time graphs / U5 L6 Rounding to one significant figure / Y7 U8 L2 Reflectional symmetry
 L3: U8 L2 / U7 L7 Displacement-time (1) / U5 L7 Estimating to check calculations / Y7 U8 L3 Classifying triangles
 L4: U8 L3 / U7 L8 Displacement-time (2) / U5 L8 Applying rounding and estimating / Y7 U8 L4 Interior angles of triangles
 L5: U8 L4 / U8 L1 / U6 L1 Parts and wholes / Y7 U8 L5 Comparing quadrilaterals
 L6: U8 L5 / U8 L2 / U6 L2 Equivalence / Y7 U8 L6 Diagonals in quadrilaterals
 L7: U8 L6 / U8 L3 / U6 L3 Sharing in a ratio / Y7 U8 L7 Internal angles in quadrilaterals
 L8: U8 L7 / U8 L4 / U6 L4 Equal proportion / Y7 U8 L8 Tessellation patterns
 L9: U8 L8 / U8 L5 / U7 L1 / Y7 U9 L1 Exploring circles;  L10: U8 L9 / U8 L6 / U7 L2 / Y7 U9 L2 Constructing triangles
 L11: U8 L10 / U8 L7 / U7 L3 / Y7 U9 L3 Impossible triangles;  L12: U8 L11 / U8 L8 / U7 L4 / Y7 U9 L4 Drawing similar triangles
Live Drive ids: manifest 1xP-vhJ0aw4SbNNggbRRBrxo7xIjz2xX3, home 1_MPz4dbbK1PSquK5TlObkKF6c51rLNVr, u8-test 1lwdmPoPm7Ubv53RrcGJhvJz6T2wB89T7,
 u8-l1 11KOquCwzpOTfzWwvc2V9bQRPsSTT6Q0k, u8-l2 1-i3iTfE4pk4vgyKgJJfot4JFpb6SyqJj, u8-l3 1gFbkEQDE30JCblqnnk6BkU_BdHsB6NGP, u8-l4 1UtkAQpVQ3n6iOxPe-MGBhQMSkjP6n0sm, u8-l5 1hwMjc3PoVXesJnfSOu_gCGa8C9jXkKn4, u8-l6 11z1KnQJjN6gXI1Obm1f1n7Vr0WXeX5ZR, u8-l7 1Gi4W5_F8WgPoHW0AYqHs0ZxMVsqjLz8F, u8-l8 1IKxIeIZCbjcWQk82p1u8_wHLdZPdIfDk, u8-l9 1ihG8etX3f97w4FafY76bCttTpBwN4QEW, u8-l10 176NMsoDXbi6dl1BDMVJ7rDfVurV73mro, u8-l11 1nvZNrN0PRXDk9dEK0cpQI__HQV7wZmNb, u8-l12 1OukvibhQbbMWWcBv1-xtw9muL17hrIeW
 U7: u7-l1 1IslRz-nqatAmbbdJJZAoGNtHIU_4Mqah u7-l2 1r7vqBkdLT57Hr1QWecet6fHa-shquRYc u7-l3 124O-kBusDyh32inSd3XQQf4TTeCDhV4I u7-l4 1yDdIv2gthJbQ9AXL6H4GfbHmW_ZRv8IM
     u7-l5 1bkI3jdqTAaBfKvxFWlmkVgzDpiGVTezs u7-l6 1Pmm_emC5NKjPG0iffOLV7g5LNBId6cTp u7-l7 1AX7NVRsglpKFVyEQ_fR4OLDb_vZrtsTM u7-l8 1lT-V7BRP88-vzeGJlR5KsusTtusbv1vK u7-test 1QnK1ptvDyGKfgjmavfmlc-2GjYI52FrZ
Done: L1–L12. UNIT 8 COMPLETE.
Test notes: each lesson needs enough types (easy 5, medium 6 with 2-3 stepped, hard 4 with 2 stepped) — add STEPS2/e_ generators. Cross-topic: x_paint_area (needs U8-L1).
Test: 'plain to compare' needs ~5+ medium stepped types across released lessons; add STP gens generously.
L4: fraction answers get alt [2dp, 3dp] via ALT() so 0.67 is accepted for 2/3.
L5: money() helper in lesson.js; tables show money as strings ("1.50"). Student marking script /tmp/bu/tu8s5.py.
L6: ptab supports 3+ columns; use "–" for blank cells ("" renders as ?). Test generators keep arithmetic integer × decimal (no decimal × decimal). Marking script tu8s6.py.
L7: curves via rl(curves=[{pts: hyp(k,x0,x1)}]) / JS HYP(); choice buttons with maths render as e.g. '÷3' (match without spaces in Playwright). Marking script tu8s7.py.
L8: STP step answers must terminate (no alt support in tests): choose pairs so a/b is a finite decimal. Marking script tu8s8.py. Next: L9 Direct and inverse (decide type + constant; missing values).
L9: build-up choice steps use kind "pick" with options [{v, t}] and ans = v. Marking script tu8s9.py. Next: L10 Generalising (y = kx, xy = k; identify from table/equation/graph).
L10: choice buttons with equations render oddly as text ('xy =k= k=k'), match with 'xy =' in Playwright. Marking script tu8s10.py. Next: L11 Speed, distance, time.
L11: marking script tu8s11.py. Next: L12 Percentage change with SDT (direct: S or T % change → D; inverse: S % up → T × 1/multiplier).
L12: marking script tu8s12.py. Full U8 test simulation L1-12: 28 marks, no broken rules.
