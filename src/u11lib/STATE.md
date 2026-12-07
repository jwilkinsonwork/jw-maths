# Unit 11 build state (Angles in polygons, 12 lessons)
Workflow per lesson: same as Unit 10 (see u10lib/STATE.md): make_u11lN.py (u11lib/common.py + kw.py) → u11-lN.lesson.js → u11-lN.checks.js → chkshape + simcheck →
build → /tmp/bu/tu6.py u11-lN → marking test (mock build, /tmp/bu/tu11sN.py; mock server /tmp/bu/mock.py may need restarting) → make_tests.py u11 <lessons> → raw_bank_u11.json → test_rules (U11 section) → node sim11.js →
/tmp/bank/make_bank.py u11-lN → publish.py (PAGES, TESTS has u11-test) → delete dist files not in manifest → Drive upload (space names) + manifest + trash old → sync_github → build_loader.
u11.common.js = u10.common.js + EXTRA_GRAPHS poly (one polygon: pts maths coords, labels, angs [{at,t,c,right,r,show}] interior incl. reflex, ext [{at,t,len}] exterior angles, diags, tris shaded,
 eq ticks, sides labels, dots, hlv, extra segments, texts, open) and polys (panels A–H, each a poly spec or {curve: svg path in 0–100 box}); helpers POLY, POLYS, REG(n, r, rot), U11ACT (= U10ACT).
 CSS caps slide svg "Shapes"/"Polygon diagram" at 44vh. Python: reg(n), poly(pts, **o), polys(panels, cols), pp(pts, **o), angle_sum(n). Use cols=2 for 4-panel sets on I do slides.
build.py mathfmt list and simcheck regex include u11. make_tests svgOf includes poly/polys.
Do Now pointers (Y=prev, W=4 back, M=16 back, Yr = Y7 U12 then U13):
 L1: U10 L8 / U10 L5 / U9 L5 / Y7 U12 L1 Translation;  L2: U11 L1 / U10 L6 / U9 L6 / Y7 U12 L2 Rotation
 L3: U11 L2 / U10 L7 / U9 L7 / Y7 U12 L3 Reflection;  L4: U11 L3 / U10 L8 / U9 L8 / Y7 U12 L4 Mixed isometries
 L5: U11 L4 / U11 L1 / U9 L9 / Y7 U12 L5 Combining reflections;  L6: U11 L5 / U11 L2 / U9 L10 / Y7 U12 L6 Combining translations and reflections
 L7: U11 L6 / U11 L3 / U9 L11 / Y7 U12 L7 Enlargements;  L8: U11 L7 / U11 L4 / U9 L12 / Y7 U12 L8 Enlargements and area
 L9: U11 L8 / U11 L5 / U10 L1 / Y7 U13 L1 Indices;  L10: U11 L9 / U11 L6 / U10 L2 / Y7 U13 L2 Prime building blocks
 L11: U11 L10 / U11 L7 / U10 L3 / Y7 U13 L3 Prime factorisation;  L12: U11 L11 / U11 L8 / U10 L4 / Y7 U13 L4 Prime deductions
Live Drive ids: manifest 19_O4fr3cA8-OD5i35Mx_KgmxdfUWEP2h, home 1drYXpa8jmR5h7jSIbGbH9xeOmFL8lNf9, u11-test 1RiTZBAN-UXtza6hl9-TBkPBp90z3w2Xq
 u11-l1 1pC70Js882btCiHxwKmvFK2g7dl_GpFe_, u11-l2 1zi94JuaAHtX-j7nBSHhScn3ItMQ1NQvr, u11-l3 1yY6szPGo3iV32ksDopzVGyWakpAUIfbO, u11-l4 1KGTBS3tZF99KX-uEOY1_Pch9wCLMxJCZ, u11-l5 19k9n6jUK1KMKrJuRHWsB5nTwQhoF5kH4, u11-l6 1aaGRE6gufujHHf4Dsaq5zIy_7Dr7Gg4S, u11-l7 1L7rEiA8k1nem21lRL5quT7WDQ8U4-sbx, u11-l8 1dXSJvneEVr0HihIlAW3rcEiLlaJrZZ6V, u11-l9 1QgwWL2HcO7mFw4u2Frnc3fX6bzQn2G3S, u11-l10 1TzLZp3lUaoovWqYuxx67vr-ldQdrO6ix, u11-l11 1Ks16D_SVKIetRn8CgTRbm6TtCGwGoK-u, u11-l12 18GavwGZz70xHOOB2csXE9k9M8AuI7rx5
Done: L1–L5. NOTE: any change to u11.common.js re-hashes every u11 page: re-upload all changed u11 files.
L1 Polygons (published 2026-12-06). Lesson constants suffixed L1 (SEEDL1, POOLL1 shape pool with k poly/curve/open/cross, n, reg, cc; PANELL1; NAMEL1). Explorer: dot-grid polygon builder (close, undo; reports name, crossing, convex/concave, regular, n − 3).
 Test: U11-L1 rules; stepped s_U11L1_join/diag/total (medium), perim/back (hard); j_U11L1_diag (medium); cross x_U11_frame (needs U11-L1). Sim L1-1 totals 25, none broken. Marking tu11s1.py.
poly() gained: angs out:true (the outside/reflex angle at a vertex), arcs [{c, a, b, t, col, r, right}] (any angle at point c, anticlockwise from direction of a to b), POLYBOX(box) + POLYGEO(box, px, aspect, labels) for a fixed frame (dragging). TRI(A, B, base) in JS; tri() in Python.
L2 Interior angles 1 (published 2026-12-06). Constants suffixed L2 (SEEDL2, ANGL2, BARL2, RATIOBARL2). Explorer: drag triangle corners (pointer capture, POLYGEO), checkbox shows non-interior angles. Part 2 bar models via BMOD (bmod in Python). Explorer svg needs inline width:100% (the slide CSS sets width:auto).
 Test: stepped s_U11L2_ratio (medium), s_U11L2_expr (hard, R); j_U11L2_set (medium). Sim L1-2 totals 27-28, none broken. Marking tu11s2.py.
L3 Interior angles 2 (published 2026-12-06). Python fan(parts, L0, th0) builds a polygon split by diagonals from A (parts = [(angle at A, angle at the first far vertex)]); sub(P, i, j, k, t) = arc at vertex i from j to k. JS FANL3/SUBL3 in the lesson file.
 Explorer: pick a shape (quad–heptagon), buttons choose the vertex; shaded triangles with the parts at that vertex. CSS: polygon diagrams on title slides get a white card (.sec-graph rule in u11.common.js).
 Test: stepped s_U11L3_whole (medium, R), s_U11L3_expr (hard); j_U11L3_part (medium). Sim L1-3 totals 29, none broken. Marking tu11s3.py. shots2.py = shots.py with a 2.5 s wait (title-slide fades).
L4 Compounding triangles (published 2026-12-06). poly tris take vertex indices only (no centre point): use extra spokes instead. Tables: tbl widths=[3.4]+[1.6]*n, wide=2.6 (TTABL4 in JS).
 Explorer: sides 3–10 × split from vertex / point inside / point on a side; Record builds a results table. Test: stepped s_U11L4_sum (medium), s_U11L4_back (hard, R), s_U11L4_inside (hard); j_U11L4_claim. Sim L1-4 totals 29, none broken. Marking tu11s4.py.
J feedback 2026-12-06 (L1, applied to the whole unit): explorer closes on tapping the first dot; diagrams use the space.
 Sizing rules (u11.common.js): slide polygon/shape svgs max-height 420px (slides are scaled, so px not vh); inside I do columns 382px. Concept slides with a Shapes set switch to text-on-top, full-width row of panels (use cols = number of panels).
 polys: pa = panel aspect (1.45 for 2×2 sets on I do slides), shapes fill panels (pad 0.6), viewBox padded by 2. poly: pad option; side labels add room. Title-slide Shapes card 466px tall.
 /tmp/bu/fit.py <lid> checks every slide at 3 screen sizes for diagrams running under the footer (slide 5 title anims are a false positive).
J 2026-12-06 23:12: get all lessons up first at good quality; no games or cross-topic pages (J adds those later); revise lesson by lesson afterwards.
L5 Sum of interior angles (published 2026-12-06). SHL5 shape library (hex, lh = L-hexagon, pent, pcc, chev, dp = pentagon with a dent, h7, arr = arrowhead 30/40/30, quad, oct). Explorer: drag vertices (n 4–7), all interior angles incl. reflex, own GEO mapping with pad 1.5 (POLYGEO assumes the default pad).
 Test: L5 types overlapping L4 dropped (L4S); stepped s_U11L5_arrow (medium), s_U11L5_missing (hard, R); j_U11L5_set. Sim L1-5 totals 29-30, none broken. Marking tu11s5.py.

## U11-L6 Sides, internal triangles and interior angles (published)
- L.O.1: sides ↔ diagonals from one vertex ↔ internal triangles ↔ angle sum (one-row tables on I do / We do).
- L.O.2: compound shapes — joined regular polygons (n = a + b − 2, minus straight vertices), polyomino outlines (dashed inner edges).
- Explorer: join two shapes (data-a / data-b); [data-why] explains straight angles.
- Test: s_U11L6_join (stepped, medium), j_U11L6_sides (J, medium). Marking test /tmp/bu/tu11s6.py.

## Maths formatter (from U11-L7)
- build.py uses u11lib/mathfmt_u11.js for u11 only: same as mathfmt_u7.js but n and s are italic variables too. U7–U10 unchanged.
- KWVIZ keys must match the key word's display word lower-cased (e.g. "sum of interior angles", not "angle sum"). U11-L6 uses "angle sum", so its key word has no animation: fix when revising L6.

## U11-L7 Generalising the sum of interior angles (published)
- L.O.1: split from a point inside (n triangles − 360) and from a point on a side (n − 1 triangles − 180); algebra 180n − 360 = 180(n − 2).
- L.O.2: unconventional polygons: stars (2k sides), crowns (2k + 1), staircases (2s + 2), plus/E/H/U shapes; generalise patterns.
- JS helpers: BASE7(n) (side 0 flat at the bottom), SPLIT7(P, "vertex"|"inside"|"side"), STAR7(k, r), STARR7, CROWN7(k), STAIRS7(s), SHAPES7.
- Explorer: split three ways (data-n, data-h). Problem: 8-point star with 45° tips → 16, 2520, 270.
- Test: s_U11L7_inside (medium), s_U11L7_star (hard), j_U11L7_side (medium). Marking test /tmp/bu/tu11s7.py (choices matched by regex).

## U11-L8 Finding missing angles in polygons (published)
- L.O.1: one missing angle (angle sum − known), reflex angles in concave shapes, equal missing angles.
- L.O.2: two missing angles (total, halve), angles with x (equation), judging a guess (too big/small by how much).
- Diagrams drawn FROM the angles: Python from_angles(A, L)/best(A)/angd(A, lab=, miss=, right=, L=); JS FROMANG8, BEST8 (even side lengths), ANGD8, RANDANG8 (random convex sets), XSET8 (angles with x templates). Shapes are accurate to the stated angles.
- Explorer: guess the missing angle (New shape / guess input / Check / Show the answer). Problem: flower bed 360, 110, 125.
- Test: s_U11L8_x (medium, find x then the largest angle), j_U11L8_guess (medium). Marking test /tmp/bu/tu11s8.py.

## Home Refresh fix (7 Dec)
- location.reload() inside the Google Sites embed frame gives a BLANK frame (the frame has no address of its own; Sites writes the HTML in).
- home.js relaunch(): fetch the newest home page (Firebase manifest, then script ?t=lessonsrc&id=home, then this device's IndexedDB copy), store it in jw-pages, then location.replace(blob URL). Same origin, so sign-in and sessionStorage carry over. Used by ↻ Refresh, the class-list "Try again" and the home "newer version" banner.
- Still using location.reload(): the loader's own "Try again" (only before any page shows), and the engine's reloads in lessons opened as standalone Sites pages (lesson.html can't change). Lessons opened from the home page are blob frames, where reload works.
- Test harness: /tmp/sitetest (outer.html writes the page into an address-less iframe like Sites; t.py old|new).

## U11-L9 Exterior angles (published)
- Python helpers now shared: u11lib/angles.py (from_angles, best, simple, angd). L9 wraps angd so ext lines get len 0.26 (shorter extension = bigger shape).
- JS: L8 helpers copied with suffix 9 (ANGD9 takes o.ext), EXTD9(A, {show, miss, lab}). Explorer: walk round the shape (data-new, data-step, data-lap).
- L.O.1: exterior = 180 − interior; triangle exterior = sum of opposite interiors. L.O.2: exterior angles add to 360°; 180n − 360 statement.
- Problem: robot route 360, 80, 100. Test: s_U11L9_last (medium), j_U11L9_sum (medium). Marking test /tmp/bu/tu11s9.py.

## U11-L10 Interior and exterior angles of regular polygons (published)
- L.O.1: each angle = angle sum ÷ n (the mean) or 360 ÷ n then 180 −; mean angle of any polygon. L.O.2: sides = 360 ÷ exterior; possible or not; algebra.
- Python rp(n, i=, e=) regular polygon with flat base and equal-side ticks; turtle() for the tiles-round-a-point problem (90 + 120 + 150 = 360).
- JS RP10(n, {i, e}); explorer slider 3–24 sides (data-n, data-d).
- Test: s_U11L10_sum (medium: exterior, sides, angle sum), j_U11L10_possible (medium, balanced yes/no). Marking test /tmp/bu/tu11s10.py.

## U11-L11 Interior and exterior angles, consolidation (published)
- L.O.1: regular polygon + square meeting (270 − interior), isosceles triangle from a diagonal (BAC, ACD, CAD = 180 ÷ n), algebra interior/exterior. L.O.2: sets of angles: total vs (k − 2) × 180, exterior sets = 360, choose angles that fit, "all a except one b".
- Python turtle/meet/diag in make_u11l11.py; JS TURTLE11, MEET11, DIAG11 + L8 helpers with suffix 11. Explorer: polygon or not? (data-new, data-y, data-no).
- Problem: octagon floor tiles 135, 90, 4. Test: s_U11L11_diag (medium, ACD), j_U11L11_set (medium). Marking test /tmp/bu/tu11s11.py.

## U11-L12 Angle notation (published) — UNIT 11 COMPLETE (12 lessons)
- L.O.1: ∠ABC (vertex in the middle), named angles in triangles/quadrilaterals, parts of corners (QUAD12 / quad(): ABCD with diagonal AC built from the six triangle angles).
- L.O.2: ∠ABC, ∠AOB = 360 ÷ n, ∠OAB = (180 − ∠AOB) ÷ 2, ∠ACE, ∠ACD (REGC12 regular polygon with centre O).
- Explorer: name the angle (click 3 letters). Problem: regular pentagon diagonals AC, BD cross at X: 108, 36, 108.
- Test: s_U11L12_oab (medium), j_U11L12_name (medium). Marking test /tmp/bu/tu11s12.py. Full unit sim: totals 29, no rules broken.
- Next unit: Unit 12 Bearings.
