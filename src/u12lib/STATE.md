# Unit 12 build state (Bearings, 8 lessons)
Workflow per lesson: as Unit 11 (u11lib/STATE.md): make_u12lN.py (u12lib/common.py + kw.py) → u12-lN.lesson.js → u12-lN.checks.js → chkshape + simcheck (regex includes u12; zero answers allowed) →
build → /tmp/bu/tu6.py u12-lN → marking test (mock build, /tmp/bu/tu12sN.py) → make_tests.py u12 <lessons> → raw_bank_u12.json → test_rules (U12 section) → node sim12.js →
/tmp/bank/make_bank.py u12-lN → publish.py (PAGES; TESTS has u12-test) → Drive upload + manifest + trash old → STATE → sync_github (copy test_rules/make_tests/sim12 to tools/tests) → build_loader.
u12.common.js = u11.common.js + EXTRA_GRAPHS bear (bearing diagram) and bears (panels). BRG(b) unit vector, BRGOF(p, q) bearing of q from p, BEAR(o), BEARS(panels, o), U12ACT = U11ACT.
 bear spec: pts [{n, at, north, dot, lab, lp (label bearing)}], lines [{a, b, dash, arrow, c, t, w}], rays [{at, b, len, dash, c, arrow}], bears [{at, to, t, c, r}] (clockwise arc from north),
 angs [{at, from ("N"/"S"/"E"/"W"/name/bearing), to, t, c, r, right}] (clockwise from → to), grid {kind: polar (rings, step, labels, ringLabels, unit) | sq (x0..y1, axes) | iso (n)}, compass {at, r, eight},
 circles [{c, r, dash, fill, col}], texts, box, nl (north-line length), aspect. CSS: "Bearing diagram" max 440px (392 in columns), "Bearing diagrams" 420px.
Python u12lib/common.py: brg, go(p, b, d), brgof, bear(**o), P(n, at, **o), b3(b) "065°", bears(panels, cols, pa). build.py uses mathfmt_u11 for u12. make_tests svgOf includes bear/bears.
Test: sim12.js (copy of sim11 for out_u12-test.html). CROSS has x_U12_drone (needs U12-L1, speed/time).
Do Now pointers (Y=prev, W=4 back, M=16 back, Yr = Y7 U13 L5..L8, then Y7 U14):
 L1: U11 L12 / U11 L9 / U10 L5 / Y7 U13 L5 Highest common factor;  L2: U12 L1 / U11 L10 / U10 L6 / Y7 U13 L6 HCF and prime factorisation
 L3: U12 L2 / U11 L11 / U10 L7 / Y7 U13 L7 Lowest common multiple;  L4: U12 L3 / U11 L12 / U10 L8 / Y7 U13 L8 LCM and prime factorisation
 L5: U12 L4 / U12 L1 / U11 L1 / Y7 U14 L1;  L6: U12 L5 / U12 L2 / U11 L2 / Y7 U14 L2;  L7: U12 L6 / U12 L3 / U11 L3 / Y7 U14 L3;  L8: U12 L7 / U12 L4 / U11 L4 / Y7 U14 L4
Live Drive ids: manifest 1KLWxWdOqkMlK0HyDeg-dCngCq5UqHxlF, home 10FcNmiXbJBO1Sf4k4iF15lVK2Zgx_NPU, u12-test 1MyCvmm701D9km76kX7k-yDYloWhH09Qu (u11-test 1RiTZBAN-UXtza6hl9-TBkPBp90z3w2Xq)
 u12-l1 1CT9c4WVxBV7jEr2iLIFI46Bio0VvxPGF, u12-l2 1T1Wh8Pdof8kW1CatLT23ph9430yVqt23

## U12-L1 Introduction to bearings (published)
- L.O.1: clockwise from north, three figures, past S/W, compass points. L.O.2: walking regular polygons: + 360 ÷ n per side, past 360 take 360 off; find n.
- JS: ONEB1, ROSEB1, WALKB1(n, start, show), CPB1. Explorer: bearing dial (slider + compass buttons). Problem: drone square 125, 305, 035.
- Test: steps s_U12L1_walk/turn/half (medium), s_U12L1_last/anti/kth (hard); J j_U12L1_cp (medium), j_U12L1_hex (hard). Sim L1-1 totals 24-25, none broken. Marking tu12s1.py.

## U12-L2 Bearings and the Cartesian plane (published)
- L.O.1: quarter then half (inequalities 045° < b < 090°), exact on diagonals. L.O.2: grid-line/diagonal bearings, parallel = same or 180° apart, following a bearing on the grid.
- JS: GRIDB2(pts, lines, bears, {x0..y1, north}), ABB2(A, B, t), QUADB2, DIRB2. Explorer: move B with arrow buttons (data-m). Problem: treasure map 5, 45, 225.
- Marking test tu12s2.py: ALL tiers' cards are visible together, so use card positions (0–8) not text when the text has maths.
- Test: s_U12L2_back (medium), s_U12L2_route (hard), j_U12L2_par (medium). "all" action for two-part answers. Sim L1-2 totals 26, none broken.
