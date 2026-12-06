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
Live Drive ids: manifest 1ApaAZt3B-2ox_j00IXIs0gDhDncAXP1_, home 14BtJLO1dDSrctWLRUVFqAV7nRlSmYV_z, u10-test 15gV281TnMIyrTAUp2aLm-6gKG8NC3Srr, u10-l8 1w5XbQtsQ0XrGQOFS0rAOoq2oU7rxluEC, u10-l6 1lgmHcChKefYcEisiH3hIJUP2gfGv_Nu4, u10-l7 1Cf6B2b3HOqvNk0lEwmAlDKOuPjwodQ7w
 u10-l1 1QURtdnTByUAkwEGTssfaz6TiPca4q7y5, u10-l2 1LjNjV8KWB8Glev9Su85DVPd2XBkeqi-h, u10-l3 1i_yZ8XuOXZeTSpaVHSpeZGzo0DeJYK_4, u10-l4 1t0JxtfRockQM_7BJQ5ON4fb4_7otRYjr, u10-l5 1K2SG_vwnaBh99RFU11JS4qUyDX-zx526
Done: L1–L8 (unit complete).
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
L3 Correlation: SCATS (small multiples A–F, 0–10, no numbers) + U10CORR(dir, spread, n, R) in u10.common.js; Python scats()/corr(). STRONG 0.25, WEAK 1.6 spread.
 Single correlation graphs use ONEG (an SC on 0–10) — a one-panel SCATS is too tall for slides.
 Explorer: correlation slider + Guess it. Build it up uses "pick" steps.
 make_tests: svgOf includes scats; duplicates are now judged on words + graph (same words, new graph = new question). make_bank skips "the graphs" too.
 Test: most L3 questions are guessable choices (dropped). Kept: count positive (e), count strong (e), outlier x from coordinates (m), carry the trend on (h). Sim L1-3: 26 marks, none broken. Test page now ~2.7 MB (graph panels).
 J: L1 explore: tapping a chosen heading deselects it (one = univariate cards).
L4 Lines of best fit: scatter gained lines [{x1,y1,x2,y2,c,t}] (labelled extra lines) and res:true (dashed distances to lobf); SCGEO(o, px) gives the drawer's geometry for dragging.
 Explorer: drag two handles; counts above/below, total distance; Show the best line (least squares). Window pointermove (the svg is redrawn while dragging).
 make_u10l4.py side() asserts every counted cross is clearly above/below. Lesson consts must not clash with u9/u10 common (LN exists: used LNF).
 Test: L4 kept: above+below (e, all 1), mean point (e, each), total distance (e); s_U10L4_compare (m), s_U10L4_line (h), 1-red-0 y at x=0 (h). Sim L1-4: 27–28 marks, none broken.
L5 Using the line of best fit: estimates use alt lists (NEAR(v, d) in checks.js; AROUND5 in SIM) ~ a small square either way; these carry into the unit test (home.js sameVal reads alt).
 Explorer: slider x 0–14 with guide lines, shaded data range, "Start the axis at 40". Exit/objective questions without a graph must not say "graph" (the engine shows exitAGraph for any question mentioning graph/grid).
 test_rules: graph questions now keep at most 12 versions per type (test page 2.2 MB). Sim L1-5: 27–28, none broken.

L6 Median and range from scatter graphs (published 2026-12-06). Constants suffixed 6 (SEED6, MED6, RNG6, G6, KP6, KG6). Explorer: tap grid (SCGEO) to add/remove crosses, median vl/hz lines and purple range brackets. Practice: Graph 1 + Table 2 (median/range table to fill in). Test rules: L6 section after L5; generator s_U10L6_missing (stepped, medium). Marking test /tmp/bu/tu10s6.py. Sim L1-6 totals 27, no broken rules.
L7 Correlation and causation (published 2026-12-06). Constants suffixed 7 (SEED7, LN7, TREND7, DAYS7, TP7, BP7, SU7, GT7/GB7/GS7). Explorer: 40 summer days; slider picks a temperature band (ringed), checkbox shows only those days on ice creams v sunburn (pattern vanishes). Practice: Graph 1 hot drinks + Table 2 (pairs to classify). Test rules: L7 section after L6 (mostly CHO drops). Test page graph cap lowered 12 → 10 (2.7 MB). Marking test /tmp/bu/tu10s7.py.
L8 Tabulating bivariate data (published 2026-12-06). Python tw(cols, rows, hide) and JS TW8 build two-way tables with totals ("?" cells). Explorer: tap student cards into a gender × pet table; Hide some cells. Recording I do/We do tables are all "?" (answers revealed in steps). Exit tickets have no table (objective slide only shows graphs for text mentioning graph/grid). Test rules: L8 section; j_U10L8_compare (Is X right? + percentage; reason given only when wrong). make_bank now also skips "the table(s)". Sim L1-8 totals 26-27, no broken rules. Marking test /tmp/bu/tu10s8.py.
