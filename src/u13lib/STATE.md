# Unit 13 build state (Circles, 8 lessons)
Workflow per lesson: as Unit 12 (u12lib/STATE.md): make_u13lN.py (u13lib/common.py + kw.py + drawN.py) → u13-lN.lesson.js → u13-lN.checks.js → build → /tmp/bu/tu6.py u13-lN (render) →
/tmp/bu/tsimN (similar questions) → marking test /tmp/bu/tu13sN.py → make_tests.py u13 <lessons> → raw_bank_u13.json → test_rules (Unit 13 section) → node sim13.js → /tmp/bank/make_bank.py u13-lN →
recap_bank → publish.py (PAGES; TESTS has u13-test) → Drive upload + manifest → STATE → sync_github (copy test_rules/make_tests/sim13 to tools/tests).
Programme of study: /home/claude/ks3_pos.txt (text of KS3_Detailed_Programme_of_Study.pdf; NOT in the repo). Year 8 Unit 13 at lines ~2219–2290.
u13.common.js = u12.common.js + EXTRA_GRAPHS circ (circle diagram, aria-label "Circle diagram") + CIRC(o), OC(c, r, deg), ANG(p, q). Maths coordinates, degrees anticlockwise from east.
 circ spec: circles [{c, r, col, w, dash, fill}], pts [{n, at, lab, lp, dot, ls}], segs [{a, b, c, w, dash, t, side, ticks, tf (label position 0..1)}], arcs [{c, r, from, to, col, w, t}],
 sectors [{c, r, from, to, fill, t}], csegs [{c, r, from, to, fill, t}] (cut off by a chord), angs [{at, a, b, t, r, right, c}] (smaller angle), texts, box, aspect, pad.
Python u13lib/common.py = u12 common + oc(c, r, d), circ(**o), num(v). build.py: u13 uses mathfmt_u11. make_tests svgOf includes circ.
Do Now pointers (Y = previous lesson, W = 4 back, M = 16 back, Yr = Y7 U14 L5.. then Y7 U15):
 L1: U12 L8 / U12 L5 / U11 L5 / Y7 U14 L5 Comparing fractions I;  L2: U13 L1 / U12 L6 / U11 L6 / Y7 U14 L6 Comparing fractions II
 L3: U13 L2 / U12 L7 / U11 L7 / Y7 U14 L7 Ordering decimal fractions;  L4: U13 L3 / U12 L8 / U11 L8 / Y7 U14 L8 Mixed comparisons
 L5: U13 L4 / U13 L1 / U11 L9 / Y7 U15 L1 Modelling multiplication I;  L6: U13 L5 / U13 L2 / U11 L10 / Y7 U15 L2 Modelling multiplication II
 L7: U13 L6 / U13 L3 / U11 L11 / Y7 U15 L3 Multiplying fractions I;  L8: U13 L7 / U13 L4 / U11 L12 / Y7 U15 L4 Multiplying fractions II

## U13-L1 Anatomy of a circle (released 13 Dec 2026, 03:01)
- u13lib/draw1.py: anat(parts, lab, names), tri(theta, r, ab, at_o, at_a, names), two(r, rh), row(n, d). JS: ANATC1, TRIC1, TWOC1, ROWC1.
- Part 1 parts of a circle (radius/diameter, name the part, longest chord); Part 2 shapes from circles (base angles, perimeter of OAB, two circles through centres). Problem "The flower".
- Marking /tmp/bu/tu13s1.py all ✓. Test: o() rules; stepped s_U13L1_base/rect/per (medium), abc/hex/ring (hard); J j_U13L1_chord (medium), equi (hard); cross x_U13_ratio (needs U13-L1). sim13 L1-1 totals 26-27, none broken.
- Released: u13-l1 dea48851b43e, u13-test 8ba01f5306b4, home e5b60062e29b, recap 51aa614bd6a1, manifest.
- 12:40 fix (J): key words must ANIMATE (KWVIZ uses t: radius/diameter rotate, chord ends move, arc grows, isosceles θ swings).
  Explorer must match BOTH L.O.s, be draggable, guided first then free: new mountExplorer = own SVG (viewBox 420, R 160 = 5 cm), pointer events (touch-action none),
  drag O→circle = radius, circle→circle = chord / diameter (snaps within 7° of opposite); yellow points drag round the circle (2° steps); guided steps
  radius → diameter → chord → longest chord → two radii and a chord (isosceles, base angles live) → free drawing; wrong kinds get feedback and are removed; earlier lines fade (l.old).
  Tests: /tmp/bu/tex13.py (drives every step), /tmp/bu/tkw13.py (every key word animates), tu13s1.py (student explorer draws a radius). Released u13-l1 726cf8a8108e + manifest.
STANDING RULES for every lesson from now: animated key words; an interactive, draggable explorer covering every L.O., guided first then free exploration.

## U13-L2 Circle constructions (released 13 Dec 2026, 13:19)
- u13lib/draw2.py: meet2(d, ra, rb), cons(d, ra, rb, join, lab_r, lab_sides, both, angs), sss(c, b, a), hexc(r, step). JS: MEETC2, CONSC2(d, ra, rb, {join, both, labr, sides, angs}), SSSC2.
  Side labels sit outside: AC −1, BC +1, AD +1, BD −1, AB +1. KW added: construct, compasses, rhombus, kite.
- Explorer: ruler-and-compasses simulator (viewBox 520×420, 1 cm = 26 px; A (182, 210), B (338, 210)). Tools Compasses / Ruler / Move. Circles in creation order; crossings named C, D, E… (key j-i-s, s 0 = upper);
  crossings usable as centres. Guided: circle centre A through B → centre B through A → triangle ABC (equilateral, angles) → rhombus ACBD → drag B's circle edge → kite; then free.
  Tests: /tmp/bu/tex13b.py (every step), tkw13b.py (key words animate), tu13s2.py (marking + student explorer).
- Test: o() rules; stepped s_U13L2_kite (medium), s_U13L2_r (hard); J j_U13L2_tri (medium). sim13 L1-2 totals 29, none broken.
- Released: u13-l2 8488dd7d6ca5, u13-test 837072655e33, home dae50bc4c5e1, recap 8132a0f2749f, manifest.

## U13-L3 Circumference (released 13 Dec 2026, 13:36)
- u13lib/draw3.py: wheel(d, lab, marks), circle_d(d | r), semi(d, lab_d, lab_c, r_lab), quarter(r), sq_semi(s), dp1. JS: WHEELC3, CIRCDC3({d}|{r}), SEMIC3(d, {lc, rad, nolab}), QUARTC3(r).
  Rounded answers: NPC3(exact, w314, label) = 1 d.p. answer, also accepts 2 d.p. and the same working with π = 3.14. "In terms of π" answers are asked as "C = __π cm" (the coefficient).
  KW pi ("pi (π)") and semicircle are defined in make_u13l3.py (not kw.py).
- Explorer: rolling wheel (viewBox 720×270, 1 cm = 37 px, sizes d = 2–5). Drag the wheel; snaps at whole, half and quarter turns; full turn records d, C, C ÷ d.
  Guided: one turn → three sizes → π pattern → half turn (semicircle perimeter) → quarter turn → free. SVG needs flex:none + aspect-ratio or it squashes. Steps panel sits beside the wheel.
  Tests: /tmp/bu/tex13c.py (uses getScreenCTM), tkw13c.py, tu13s3.py (also checks 2 d.p. and π = 3.14 answers).
- Test: o() rules; stepped s_U13L3_semi (medium), s_U13L3_wheel (hard; fx uses Math.floor); J j_U13L3_rad (asks C to 1 d.p.: a π-form answer would be copyable). sim13 L1-3 totals 29, none broken.
- Released: u13-l3 6eead064ae2e, u13-test 2257b9047ffd, home c5910d366ef6, recap d40442cddb23, manifest.

## 2026-12-13 13:52 — Notepad pictures release (all lessons rebuilt, 75 files)
- Shared template lesson.html: "📋 Copy diagram onto my page" under every question diagram (svg viewBox width > 120).
  Copied diagram becomes a notepad picture (d.im) — ✥ Picture tool: drag to move, blue corner resizes, red ✕ removes.
  Ink/maths on top of a picture moves/scales with it. Clear keeps pictures. Max 3 per page; locked after marking.
  Included in sync data, RT monitor, teacher views (npCanvas) and hand-in PDF. NPIMG.bake() inlines CSS colours.
- u13.common.js circ angle labels: 1-char labels (e.g. "?") sit closer to the arc (off 0.55).
- STANDING RULE: every new lesson's question diagrams must be <svg> with a viewBox so the copy button appears.

## U13-L4 Perimeter of compound shapes (released 13 Dec 2026, 14:14)
- u13lib/draw4.py: outline(pieces, joins) — pieces in order round the outside: ("L", a, b, label) / ("A", c, r, a0, a1, label[, out]) (a1 < a0 = clockwise); fill = outline with arcs sampled;
  joins = dashed inside edges (a, b, label, side). Shapes: lsh(W, H, a, b, split, semi_top), house(w, h, s), tee(W, h1, w2, h2), rsemi(L, w, ends), window(w, h), rcut(W, H, d), sqq(s), corners(W, H, r).
  JS mirrors: OUTC4, LSHC4, HOUSEC4, TEEC4, RSEMIC4, RCUTC4, SQQC4, SQCUTC4, CORNC4. Outline pad 2.5 so side labels aren't clipped.
- u13.common.js circ: NEW polys [{p, fill, op}] (filled, drawn first, part of the fit) and sectors[].op. (u13-l1..l3 rebuilt: no visual change.)
- KW perimeter (from u7lib), compound shape, semicircle, quarter circle defined in make_u13l4.py. Animated KWVIZ: pieces slide together, dot walks round an L, arcs sweep.
- Explorer: squared-paper builder (18 × 11 cm, 32 px/cm). Tools Add squares / Remove / Semicircle on / Cut semicircle / Clear. Semicircles go along a straight outside edge (validated: no overlap,
  fits on the grid / inside the shape; dropped if later edits break them). Readout: straight + curved (π form) = perimeter. Side lengths labelled on every run.
  Guided: 6 by 4 rectangle → join a rectangle to make an L (shows 2 × (W + H)) → two hidden lengths typed in (painting locked) → semicircle on → semicircle cut (before/after: longer) → free.
  Tests: /tmp/bu/tex13d.py (every step), tkw13d.py, tu13s4.py (marking incl. 2 d.p. and π = 3.14; student explorer).
- Test: o() rules; stepped s_U13L4_lsh, s_U13L4_rsemi (medium), s_U13L4_cut (hard); J j_U13L4_join (medium), j_U13L4_semi (hard). sim13 L1-4 totals 29–30, none broken.
- Released: u13-l4 935f4104fee9, u13-l1 3c822c2b4636, u13-l2 55be01d52d63, u13-l3 7b4ecda23dfd, u13-test 2b60a6b83cdf, home b54bb2d1f0b6, recap afd38a2d59ad, manifest.

## U13-L5 Area of circles (released 13 Dec 2026, 14:28)
- u13lib/draw5.py: shaded regions with holes = one polygon (outer anticlockwise + each hole clockwise, slit-joined: holes()). circle_r(r | d), rsq() (square on the radius = r²), slices(n),
  ring(R, r, by_d), sq_circle(s), twoin(R), rect_two(r), target(radii). JS: CPTC5, HOLESC5, CIRCRC5, RINGC5, SQCC5, TWOINC5, RSQC5, SLICEMC5(n, u) (slices part-way rearranged).
- KW area, radius squared, pi (π) (area version), concentric, ring (annulus) in make_u13l5.py; all KWVIZ animate.
- Explorer (three pictures): Count squares (r = 4–12, 1 cm squares scaled; a square counts if at least half is inside → estimate ÷ r² = 3.1–3.25, table) →
  pattern (π) → Slices 4–36 + Rearrange slider / drag across (24+ slices fully rearranged: r tall, πr wide) → Ring: drag blue/red dots (whole cm) to make 27π (R 6, r 3) → free (mode buttons).
  Tests: /tmp/bu/tex13e.py, tkw13e.py, tsim13e.py, tu13s5.py.
- Test: o() rules; stepped s_U13L5_d, s_U13L5_ring (medium), s_U13L5_back, s_U13L5_sq (hard); J j_U13L5_sq (medium: doubled vs squared), j_U13L5_ring (hard: (R − r)² vs R² − r²). sim13 L1-5 totals 30, none broken.
- Released: u13-l5 cecd18e1add2, u13-test e8bb664c4b46, home 6aabcb497c13, recap 64ab31e34eff, manifest.

## U13-L6 Area of sectors (released 13 Dec 2026, 14:58)
- u13lib/draw6.py: sector(r, th, start, cut, t_lab) (cut = the major sector shaded), pizza(n, eaten), ring_sector(Ro, ri, th). JS: SECTC6(r, th, {start, cut, nolab, tl}), PIZZAC6, FRC6(a, b) (simplified fraction in ¹⁄₄ form).
- Choice answers with fractions: CHECKS opts use the ¹⁄₄ glyphs (the page sets them as stacked fractions).
- KW sector, angle at the centre, arc, proportional, major sector (all animate).
- Explorer: drag the red dot (angle, 5° steps) and blue dot (radius 2–7 cm); panel: θ/360 = fraction, πr², sector area (π form and 1 d.p.); table of the last 5 sectors.
  Guided: quarter → third → eighth → 60° then 120° (double the angle, double the area) → any sector with area 10π (e.g. r 6 → 100°, r 4 → 225°) → free. Tests: tex13f.py, tkw13f.py, tsim13f.py, tu13s6.py.
- Test: o() rules; stepped s_U13L6_frac, s_U13L6_major (medium), s_U13L6_back (hard); J j_U13L6_sq (medium: π × r vs π × r²), j_U13L6_double (hard: ×8). sim13 L1-6 totals 29.
- Released: u13-l6 cdc3c52cb209, u13-test bf71a0653fcc, home eaad4465af2f, recap d52f61c3209f, manifest.

## U13-L7 Area and perimeter of compound shapes (1) (released 13 Dec 2026, 15:17 with L8: u13-l7 f3a9502738b4)
- u13lib/draw7.py: sqcut(s, r), tri_semi(a, b, c) (semicircle on the hypotenuse), leaf(s); uses draw4.outline/rsemi/corners and draw6.sector/ring_sector. JS: OUTC7, RSEMIC7, CORNC7, TRISC7, LEAFC7, SECTC7.
- L.O.1 area (semicircle added, quarter circle cut out, four corners = one circle); L.O.2 arc length and sector perimeter, triangle + semicircle (area and perimeter), the leaf. Problem: fan window (£ to the penny).
- Explorer: Corners (10 × 7 rectangle, radius 1–3: drag the four quarter pieces onto the target → one circle; type the area left) → Sector (drag angle/radius; arc + two radii; semicircle; radius 6 with perimeter 12 + 2π → 60°) → free.
  Tests: tex13g.py, tkw13g.py, tsim13g.py, tu13s7.py. Test: stepped s_U13L7_rsemi, s_U13L7_sect (medium), s_U13L7_corners (hard); J j_U13L7_corners, j_U13L7_perim. sim13 L1-7 totals 29. pmap + PAGES done.

## U13-L8 Area and perimeter of compound shapes (2): running tracks (released 13 Dec 2026, 15:17) — UNIT 13 COMPLETE
- u13lib/draw8.py: stadium(L, d, lanes, w, shade inside|lanes|lane1|none, lab_w) (lanes drawn wider than to scale). JS: STADC8, STPC8, HOLC8. fix() turns "100 m" into "100 metres" in diagram labels.
- L.O.1 laps (2L + πd), outer lanes, stagger 2πw per lane; L.O.2 area inside (L × d + πr²), lane area (2Lw + ring), from the lap to the area. Problem: real athletics track (84.4 m, r 36.5 m, 1.22 m lanes).
- Explorer: track designer (drag blue = straight 40–110 m, red = bend radius 20–40 m; lanes 1–4 of 1 m). Guided: lap within 1 m of 400 → 3 lanes (+6.3 m each) → change straights ≥ 5 m (stagger unchanged) → type lane 1's area → free.
  Tests: tex13h.py, tkw13h.py, tsim13h.py, tu13s8.py. Test: stepped s_U13L8_lap, s_U13L8_area (medium), s_U13L8_lane (hard); J j_U13L8_bends, j_U13L8_stagger. sim13 L1-8 totals 29–30.
- Released: u13-l7 f3a9502738b4, u13-l8 342883725769, u13-test 68c17820eaee, home ad4e89ada730, recap 6e2d83fbae6e, manifest.
