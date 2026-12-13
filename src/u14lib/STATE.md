# Unit 14 Volume and surface area of prisms: state

## Shared code
- u14lib/common.py: u13 common + solid(**o).
- u14lib/kw.py: key words with 11 translations (face, edge, vertex, prism, pyramid, net, cube, opposite faces, cuboid, dimensions, 3-D, surface area, cross-section, congruent, cylinder, volume, cubic units, apex).
- u14lib/draw14.py: cuboid, prism (cross-section in x–z, extruded along y), pyramid, regpoly, nprism, npyramid, cylinder. Faces wound anticlockwise seen from outside.
- u14.common.js: V3, VIEW3, NORM3, SOLIDGEO, SHADE3, EXTRA_GRAPHS.solid / .cyl, SOLID(), CUBOID3, PRISM3, PYRAMID3, REGPOLY3, NPRISM3, NPYRAMID3, NETFOLD3 (folds a net about hinges), SQNET3 (unit-square nets → hinge tree).
- Tests: /tmp/tests sim14.js, test_rules "Unit 14" section (copied to tools/tests).

## Do Now pointers
Y = previous lesson, W = 4 back, M = 16 back (U12 L1–L8 then U13 L1–L4 for L1–L12), Yr = Y7 U15 (L5 dividing fractions by integers onwards).

## Lessons
- L1 Faces, edges and vertices: explorer "turning solids round" (drag to rotate; tap faces/edges/vertices; cuboid 6/12/8 → triangular prism → F + V − E = 2 → free play). Released (see log).
- 2026-12-13 16:01 release: u14-l1 a196db40e34b, u14-test b49ee16cf4b9, home cecd1c5c19a8, recap 6c9ef5b3e87e, manifest. Checks: renders clean, explorer all 5 steps + free play, 5/5 key words animate, SIM 18 slots OK, marking ✓/✗, unit sim broken rules {} (totals 26).
- L2 Nets of cubes: explorer "folding nets" (tap squares on a grid, slider folds via NETFOLD3; steps: fold the cross → predict then fold a 2 by 2-block non-net → tap the face opposite the blue → make your own non-cross net → free play: find all 11, counted by canonical form). New shared code: EXTRA_GRAPHS.net (flat nets: cells/faces, labs, hl, em edge marks, dims, caps, fold → part-folded solid), NET(), solid option k (fixed scale); Python sqnet, nets, sqfold/sqinfo/sqmeet (fold check, opposite faces, meeting edges: matches the JS fold).
- 2026-12-13 16:13 release: u14-l2 740fc7591d99, u14-l1 8de05717c356 (shared renderer changed), u14-test c19de6bec9cf, home bd6ce5591ead, recap 500490c9c363, manifest. Checks: renders clean, explorer all 4 steps + free play, 5/5 key words animate, SIM 18 slots OK, marking ✓/✗, unit sim L1-2 broken rules {}.
- L3 Nets of cuboids: explorer "build a box" (length/width/height steppers 1–8, lid on back/front/left/right; steps: make 5×3×2 → unfold and refold → read an unlabelled net on squared paper (any order) → move the lid to two other places → free play). New shared code: CUBNET3(l, w, h, lid) (JS) / cubnet_rects, cubnet (Python, same layout: faces 0 base, 1 back, 2 front, 3 left, 4 right, 5 lid; dims labelled once each); net option fop; net pad 2.7 when dims. Python cuboid() height label now on edge [0, 4] (front-left) so it doesn't sit on the right face.
- 2026-12-13 16:46 release: u14-l3 819febfdbd57, u14-l1 51a9b341273b, u14-l2 9ddfc58d8f82 (shared renderer), u14-test 16907343d4f9, home 1a8204c6e9ab, recap b69bbf17d474, manifest. Checks: renders clean, explorer all 4 steps + free play, 5/5 key words animate, SIM 18 slots OK, marking ✓/✗, unit sim L1-3 broken rules {}.
- L4 Surface area of cuboids: explorer "wrap a box" (steppers 1–12; faces coloured by matching pair; steps: tap all 6 net faces for a running total (4×3×2 = 52) → type the three face areas and the surface area (5×3×2: 62; catches 31) → find a different box with surface area 52 (8×2×1) → set the height of a 5×3 box to make 94 (h = 4) → free play). Python sanet() / JS SANETD4 label net faces with areas (no units on the faces: questions say "in cm²"). Solid paint mode now tints back faces that have a colour (fc/hf) at 50% instead of cream, so flat nets show their colours.
- 2026-12-13 16:55 release: u14-l4 d7c0e684679a, u14-l1 7e2560e25386, u14-l2 a12f292588c6, u14-l3 4feece482f94 (shared renderer), u14-test 47c0e0bc8846, home a20838ec71a6, recap 1cd1e6e1cd29, manifest. Checks: renders clean, explorer all 4 steps + free play, 5/5 key words, SIM 18 slots OK, marking ✓/✗, unit sim L1-4 broken rules {}.
