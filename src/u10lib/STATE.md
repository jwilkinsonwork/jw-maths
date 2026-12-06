# Unit 10 build state (Bivariate data, 8 lessons)
Workflow per lesson: same as Unit 9 (see u9lib/STATE.md): make_u10lN.py (u10lib/common.py + kw.py) → u10-lN.lesson.js → u10-lN.checks.js → chkshape + simcheck →
build → /tmp/bu/tu6.py u10-lN → marking test (mock build, /tmp/bu/tu10sN.py) → make_tests.py u10 <lessons> → raw_bank_u10.json → test_rules (U10 section) → node sim10.js →
/tmp/bank/make_bank.py u10-lN → publish.py (PAGES, TESTS has u10-test) → delete dist files not in manifest → Drive upload (space names) + manifest + trash old → sync_github → build_loader.
u10.common.js = u9.common + EXTRA_GRAPHS scatter (pts, xt, yt, xmin/xmax/ymin/ymax, xstep/ystep, hl, out, lobf {x1,y1,x2,y2}, guide [{x}|{y}], vl/hz [{x|y, t}], q [[x,y]] "?" rings, trunc false to hide zigzags) + SC(pts, o); tbl gains hc (highlight columns). U10 = U9. Python: sc(), tbl(hc=).
build.py uses LID.split('-')[0] (u10 fix). simcheck allows ^u10. make_tests svgOf includes scatter.
Shared engine (lesson.html) NOT changed: estimate answers use alt: [list of accepted values] (changing lesson.html re-hashes every lesson page).
Do Now pointers (Y=prev, W=4 back, M=16 back, Yr=Y7 U11 L1..8):
 L1: U9 L12 / U9 L9 / U8 L9 / Y7 U11 L1 Describing perimeters;  L2: U10 L1 / U9 L10 / U8 L10 / Y7 U11 L2 Describing area
 L3: U10 L2 / U9 L11 / U8 L11 / Y7 U11 L3 Cutting and combining shapes;  L4: U10 L3 / U9 L12 / U8 L12 / Y7 U11 L4 Exploring rectangles
 L5: U10 L4 / U10 L1 / U9 L1 / Y7 U11 L5 Rectilinear shapes;  L6: U10 L5 / U10 L2 / U9 L2 / Y7 U11 L6 Areas of parallelograms
 L7: U10 L6 / U10 L3 / U9 L3 / Y7 U11 L7 Area of triangles;  L8: U10 L7 / U10 L4 / U9 L4 / Y7 U11 L8 Further triangles
Live Drive ids: manifest 1qLb3T0Nnn0BvLuv2H78NXxUDjKY_REvJ, home 1GKGJ_hVvYRwNLGdXPJ8x4ZaKRflQ8yXx, u10-test 1vJ1d5yXIlSzF6hl8CejGcW1zGAsdk3I_
 u10-l1 1M8MyAVRAYw9C_A22fhYSNeMHACNgI3GB, u10-l2 1cqWAuKExGkHNEZLyuPg7wO5XOaDji83K
Done: L1, L2.
L1: tables only (no scatter yet). Explorer = class data table, tap headings (1 col univariate cards, 2 cols bivariate + scatter preview, Break the pairs shuffles). I do tables max 5 rows (6 overflow).
 Test: U10-L1 rules + e_U10L1_reverse/values, s_U10L1_rate/diff/both (medium), s_U10L1_mean/predict (hard), j_U10L1_type, cross x_U10_cars. Marking tu10s1.py. Sim L1: 25 marks, none broken.
L2: scatter graphs. scatter gained minor {x,y} (small squares), darker grid; I do scatter graphs capped by CSS (.slide:has(.sbw-btn) max-height 43vh).
 U10ACT(fn) (u10.common.js): puts the shared activity graph under each listed base question in the student view (engine only shows it on GRAPHQ's one) — no engine change.
 Book bank skips questions that say "the graph", so EXT medium/hard list the crosses as coordinates.
 Test: U10-L2 rules + s_U10L2_squares/value (medium), s_U10L2_scale (hard). Generators are text-only (no SVG in Python); graph questions come from lesson slots. Sim L1-2: 26 marks, none broken. Marking tu10s2.py.
6 Dec feedback: explorer hosts are .explorer-host, which the engine's click-to-advance doesn't exclude: Unit 10 explorers stop click propagation themselves.
 L1 explorer = pick two headings (x then y), always two, Swap axes, Break the pairs.
 Loader (build_loader.py): exact progress bar from manifest size while streaming the page (bak: build_loader.bak1.py). J must re-paste the home embed once.
 Home: ↻ Refresh in staff and student bars (location.reload inside the Sites frame; sign-in kept in localStorage; staff tab restored via sessionStorage jw-reload). ↻ Reload lesson in the lesson bar. Spinners: section.wait/p.wait/.ldg (bak6 files).
 Sign-in waits ("Opening the staff area…", students "Opening your lessons…") use HOME.waitBar: a filling bar timed on this device's last 5 waits (localStorage jw-wait-ms).
 "Checking whether you're signed in…" keeps the spinning circle (J asked).
