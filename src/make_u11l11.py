# Builds u11-l11.json: Year 8 Unit 11 Lesson 11, Interior and exterior angles (consolidation)
import sys, math; sys.path.insert(0, "/home/claude/web/u11lib")
from common import *
from angles import angd
from kw import KW

def turtle(O, h0, n, L=1):
    P = [O]; h = h0
    for _ in range(n - 1):
        P.append([P[-1][0] + L * math.cos(math.radians(h)), P[-1][1] + L * math.sin(math.radians(h))]); h += 360 / n
    return [[round(x, 4), round(y, 4)] for x, y in P]
O = [0, 0]
def edges(P, dash=False): return [{"a": P[k], "b": P[(k + 1) % len(P)], "c": "#23264A", **({"dash": True} if dash else {})} for k in range(len(P))]
SQ = turtle([1, 0], 180, 4)
def meet(n, lab="?", pl=None):
    """Regular n-gon on top of the side O→(1,0), a square below it; the angle outside both at O is marked."""
    P = turtle(O, 0, n)
    return poly(P, extra=edges(SQ), angs=[{"at": 0, "t": pl or f"{180 - 360 // n}°"}],
                arcs=[{"c": O, "a": P[-1], "b": [0, -1], "t": lab}, {"c": O, "a": [0, -1], "b": [1, 0], "right": True}])
def diag(n, k=2, lab="?", show_int=True, more=()):
    """Regular n-gon ABC… with diagonal A→(vertex k); the angle at A between AB and that diagonal is marked."""
    P = turtle(O, 0, n)
    arcs = [{"c": P[0], "a": P[1], "b": P[k], "t": lab}] + list(more)
    return poly(P, labels=[chr(65 + i) for i in range(n)], diags=[[0, k]] + [[0, j] for j in () ], angs=[{"at": 1, "t": f"{180 - 360 // n}°"}] if show_int else [], arcs=arcs, eq=list(range(n)))
OCT1 = turtle(O, 0, 8); OCT2 = turtle(O, 135, 8); SQ2 = turtle(O, 270, 4)
TILE = poly(OCT1, extra=edges(OCT2) + edges(SQ2, dash=True), angs=[{"at": 0, "t": "?"}], arcs=[{"c": O, "a": [0, -1], "b": [1, 0], "t": "?", "col": "#0F9D8A"}])
SET1 = [100, 130, 90, 120, 100]

Ld = {
 "id": "U11-L11", "unit": "Year 8 · Angles in polygons", "title": "Interior and exterior angles",
 "objectives": [
  {"n": "1", "short": "Mixed problems", "head": "Missing angles, mixed together",
   "text": "I can find missing angles where regular polygons meet, inside regular polygons, and where angles are written with algebra.",
   "pos": "Be able to find missing angles of polygons", "cycle": "Part 1"},
  {"n": "2", "short": "Sets of angles", "head": "Could these angles make a polygon?",
   "text": "I can decide whether a set of angles could be the interior (or exterior) angles of one polygon, and choose angles that fit together.",
   "pos": "Experience finding groups of angles that could be part of the same polygon", "cycle": "Part 2"}],
 "timing": TIMING("mixed missing angles", "sets of angles that make a polygon"), "pace": PACE,
 "resources": "Exit ticket B slips.",
 "prereq": [
  {"title": "Regular polygon angles", "remind": "Exterior 360 ÷ n; interior 180 − exterior.", "eg": "regular hexagon: 60° and 120°"},
  {"title": "Angles round a point", "remind": "They add up to 360°.", "eg": "120 + 90 + 150"},
  {"title": "Isosceles triangle", "remind": "The two base angles are equal.", "eg": "top 108°, base angles 36° each"}],
 "explore": {"title": "polygon or not?",
  "intro": "You get a set of angles. Decide: could they be the interior angles of one polygon? Then check: the shape is drawn if they can.",
  "prompts": ["How do you know how many sides the polygon would have?", "What must the angles add up to?", "Can a set add up correctly and still not work?", "Change one angle to make it work."]},
 "keywords": [KW["interior angle"], KW["exterior angle"], KW["regular polygon"]],
 "doNow": [
  {"tag": "YESTERDAY · U11 L10 Interior and exterior angles of regular polygons", "q": "Find each interior angle of a regular nonagon.", "a": "140°"},
  {"tag": "LAST WEEK · U11 L7 Generalising the sum of interior angles", "q": "A star has 8 points. What is its angle sum?", "a": "2520°"},
  {"tag": "LAST MONTH · U10 L3 Correlation", "q": "Of 6 scatter graphs, 2 show positive correlation and 3 show negative correlation. How many show no correlation?", "a": "1"},
  {"tag": "LAST YEAR · Y7 U13 L3 Prime factorisation", "q": "What is the largest prime factor of 60?", "a": "5"}],
 "work": {"dn0": True, "dn1": True},
 "cycles": [
  {"short": "Mixed problems", "title": "Missing angles, mixed together", "los": "Objective 1", "sectionAnim": "meet",
   "concept": {"title": "Use what you know about each shape",
    "points": ["Where shapes meet at a point, the angles round the point add up to 360°.",
               "A diagonal of a regular polygon makes an isosceles triangle: two sides of the polygon are equal, so the base angles are equal.",
               "Angles written with x: interior + exterior = 180° gives an equation. Solve it, then use 360 ÷ exterior for the sides."],
    "key": "Find each shape's angles first, then use 360° round a point, 180° in a triangle or 180° on a line.",
    "graph": meet(6),
    "notes": "360 − 120 − 90 = 150°."},
   "pairs": [
    {"change": "shapes meeting at a point.",
     "method": {"title": "Regular polygons meeting", "steps": [["Each polygon's interior angle.", "120° and 90°"], ["Add them.", "120 + 90 = 210"], ["Round a point is 360°.", "360 − 210 = 150°"]]},
     "ido": {"q": "A regular hexagon and a square share a side. Find the angle marked ?.", "steps": ["120°, 90°", "210", "150°"], "graph": meet(6)},
     "wedo": {"q": "A regular pentagon and a square share a side. Find the angle marked ?.", "steps": ["108°, 90°", "198", "162°"], "graph": meet(5)}},
    {"change": "a diagonal.",
     "method": {"title": "Isosceles triangle in a regular polygon", "steps": [["Interior angle at B.", "108°"], ["Triangle ABC is isosceles (AB = BC).", "180 − 108 = 72"], ["Share between the two base angles.", "72 ÷ 2 = 36°"]]},
     "ido": {"q": "ABCDE is a regular pentagon. Find angle BAC.", "steps": ["108°", "72", "36°"], "graph": diag(5)},
     "wedo": {"q": "ABCDEF is a regular hexagon. Find angle BAC.", "steps": ["120°", "60", "30°"], "graph": diag(6)}},
    {"change": "angles written with x.",
     "method": {"title": "Algebra with interior and exterior", "steps": [["Interior + exterior = 180°.", "(5x − 10) + (x + 10) = 180"], ["Solve.", "6x = 180, x = 30"], ["Exterior angle, then sides.", "40°: 360 ÷ 40 = 9 sides"]]},
     "ido": {"q": "Each exterior angle of a regular polygon is x + 10 and each interior angle is 5x − 10. How many sides does it have?", "steps": ["6x = 180", "x = 30", "9 sides"], "graph": poly(reg(9, rot=270 - 20), ext=[{"at": 0, "t": "x + 10", "len": 0.3}], angs=[{"at": 0, "t": "5x − 10"}], eq=list(range(9)))},
     "wedo": {"q": "Each exterior angle of a regular polygon is x + 5 and each interior angle is 6x. How many sides does it have?", "steps": ["7x + 5 = 180", "x = 25", "12 sides"], "graph": poly(reg(12, rot=270 - 15), ext=[{"at": 0, "t": "x + 5", "len": 0.3}], angs=[{"at": 0, "t": "6x"}], eq=list(range(12)))}}],
   "cloze": {"text": "Where shapes meet, the angles round the point add up to {360}°. A diagonal of a regular polygon makes an {isosceles} triangle. Interior + exterior = {180}°, and the number of sides is 360 ÷ the {exterior} angle.",
             "extra": ["540", "equilateral", "interior"]},
   "mcqs": [
    {"q": "A regular octagon and a square share a side. What is the angle outside both at a shared corner?", "opts": ["135°", "225°", "45°", "90°"], "ans": "A",
     "why": ["✓ 360 − 135 − 90", "135 + 90", "Used the exterior angle", "a guess"], "notes": ""},
    {"q": "ABCDEF is a regular hexagon. What is angle BAC?", "opts": ["30°", "60°", "120°", "15°"], "ans": "A",
     "why": ["✓ (180 − 120) ÷ 2", "Didn't halve", "That's the interior angle", "Halved twice"], "notes": ""}],
   "miscons": [
    {"who": "Jay", "task": "ABCDE is a regular pentagon. Find angle BAC.",
     "lines": ["the interior angle at B is 108°", "180 − 108 = 72", "so angle BAC is 72°"], "wrong": 2,
     "why": "72° is what's left for the two base angles together. Triangle ABC is isosceles (AB = BC), so the two base angles share it: 72 ÷ 2.",
     "fix": ["the interior angle at B is 108°", "180 − 108 = 72", "72 ÷ 2 = 36°"],
     "graph": diag(5), "notes": "Check: 108 + 36 + 36 = 180 ✓."}],
   "activity": {"title": "Missing angles, mixed together", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What is each interior angle of the regular hexagon?", "a": "120°"},
       {"q": "Use the diagram. What is each angle of the square?", "a": "90°"},
       {"q": "Use the diagram. Find the angle marked ?.", "a": "150°"}],
     "yellow": [
       {"q": "ABCDE is a regular pentagon. Find angle BAC.", "a": "36°"},
       {"q": "A regular octagon and a square share a side. Find the angle outside both at a shared corner.", "a": "135°"},
       {"q": "Each exterior angle of a regular polygon is x + 10 and each interior angle is 5x − 10. Find x.", "a": "30"}],
     "red": [
       {"q": "ABCDEF is a regular hexagon. Find angle ACD.", "a": "90°"},
       {"q": "Two regular octagons and one other regular polygon meet at a point with no gaps. How many sides does the other polygon have?", "a": "4"},
       {"q": "ABCDE is a regular pentagon. The diagonals AC and AD are drawn. Find angle CAD.", "a": "36°"}]},
    "graph": {"tier": "green", **meet(6, pl="?")}},
   "hinge": {"q": "A regular hexagon and a square share a side. What is the angle outside both at a shared corner?", "opts": ["150°", "210°", "30°", "60°"], "ans": "A", "fs": "26",
    "why": ["✓ 360 − 120 − 90", "120 + 90: forgot to subtract", "Used the exterior angle", "a guess"], "notes": ""}},
  {"short": "Sets of angles", "title": "Could these angles make a polygon?", "los": "Objective 2", "sectionAnim": "sets",
   "concept": {"title": "Check the total",
    "points": ["A set of k angles can only be the interior angles of a polygon with k sides, so they must add up to (k − 2) × 180.",
               "A set of exterior angles of one polygon must add up to 360°.",
               "To choose angles that fit together, work out the total you need, then find the ones that make it."],
    "key": "k interior angles: total (k − 2) × 180. Exterior angles: total 360.",
    "graph": angd(SET1),
    "notes": "100 + 130 + 90 + 120 + 100 = 540 = (5 − 2) × 180 ✓."},
   "pairs": [
    {"change": "interior angles.",
     "method": {"title": "Could they be a polygon's angles?", "steps": [["Count the angles: that's the number of sides.", "5 angles: a pentagon"], ["The total it needs.", "(5 − 2) × 180 = 540"], ["Add them up and compare.", "540 ✓: yes"]]},
     "ido": {"q": "Could 100°, 130°, 90°, 120° and 100° be the angles of one polygon?", "steps": ["pentagon", "540", "540: yes"], "graph": angd(SET1)},
     "wedo": {"q": "Five angles of a hexagon are 150°, 110°, 120°, 95° and 130°. Could the sixth angle be 105°?", "steps": ["hexagon", "720", "the sixth must be 115°: no"], "graph": angd([150, 110, 120, 95, 130, 115], miss=5)}},
    {"change": "exterior angles.",
     "method": {"title": "Could they be exterior angles?", "steps": [["Exterior angles of one polygon add up to:", "360°"], ["Add them up.", "80 + 75 + 90 + 60 + 55"], ["Compare.", "360 ✓: yes"]]},
     "ido": {"q": "Could 80°, 75°, 90°, 60° and 55° be the exterior angles of one polygon?", "steps": ["360°", "360", "yes"], "graph": angd([100, 105, 90, 120, 125], lab=[None] * 5, ext=[{"at": i, "t": f"{180 - a}°", "len": 0.26} for i, a in enumerate([100, 105, 90, 120, 125])])},
     "wedo": {"q": "Three exterior angles of a quadrilateral are 70°, 85° and 95°. Could the fourth be 100°?", "steps": ["360°", "70 + 85 + 95 = 250", "the fourth must be 110°: no"], "graph": angd([110, 95, 85, 70], lab=[None] * 4, ext=[{"at": i, "t": t, "len": 0.26} for i, t in enumerate(["70°", "85°", "95°", "?"])])}},
    {"change": "choosing angles.",
     "method": {"title": "Choose angles that fit", "steps": [["The total you need.", "quadrilateral: 360"], ["Find the ones that make it.", "60 + 80 + 100 + 120"], ["Check.", "= 360 ✓: leave out 140°"]]},
     "ido": {"q": "Choose four of 60°, 80°, 100°, 120° and 140° to be the angles of a quadrilateral.", "steps": ["360", "60 + 80 + 100 + 120", "leave out 140°"], "graph": angd([60, 120, 80, 100])},
     "wedo": {"q": "Choose five of 85°, 100°, 110°, 115°, 130° and 140° to be the angles of a pentagon.", "steps": ["540", "all six: 680", "680 − 540 = 140: leave out 140°"], "graph": angd([85, 100, 110, 115, 130])}}],
   "cloze": {"text": "A set of k angles can be the interior angles of a polygon only if they add up to ({k} − 2) × 180. Exterior angles of one polygon add up to {360}°. To choose angles, find the {total} you need, then {leave} out any that don't fit.",
             "extra": ["540", "double", "n + 2"]},
   "mcqs": [
    {"q": "Could 100°, 110°, 120° and 40° be the angles of a quadrilateral?", "opts": ["No: they add up to 370°", "Yes: they add up to 360°", "Yes: they're all less than 180°", "No: 40° is too small"], "ans": "A",
     "why": ["✓ 370 ≠ 360", "Adding slip", "Each must be less than 360°, but the total matters", "40° is fine"], "notes": ""},
    {"q": "Six angles add up to 720°. What polygon could they be the angles of?", "opts": ["A hexagon", "A pentagon", "An octagon", "None"], "ans": "A",
     "why": ["✓ (6 − 2) × 180 = 720", "5 angles", "8 angles", "720 works for 6"], "notes": ""}],
   "miscons": [
    {"who": "Eve", "task": "Could 120°, 110°, 100° and 90° be the angles of one polygon?",
     "lines": ["the angles are all less than 180°", "so they could make a polygon", "it would be a quadrilateral"], "wrong": 1,
     "why": "Being less than 180° isn't enough. Four angles must add up to 360° to be a quadrilateral, and 120 + 110 + 100 + 90 = 420°.",
     "fix": ["4 angles: a quadrilateral needs 360°", "120 + 110 + 100 + 90 = 420", "420 ≠ 360, so no"],
     "graph": angd([90, 110, 70, 90], lab=[None] * 4), "notes": "Always check the total."}],
   "activity": {"title": "Could these angles make a polygon?", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What do the five angles add up to?", "a": "540°"},
       {"q": "What should the angles of a pentagon add up to?", "a": "540°"},
       {"q": "How many sides does a polygon with an angle sum of 900° have?", "a": "7"}],
     "yellow": [
       {"q": "Six angles are 150°, 110°, 120°, 95°, 130° and 105°. They are meant to be the angles of a hexagon. By how much is their total out?", "a": "10°"},
       {"q": "Five exterior angles of one polygon are 80°, 75°, 90°, 60° and x. Find x.", "a": "55°"},
       {"q": "Six angles add up to 750°. They are meant to be the angles of a hexagon. By how much is their total too big?", "a": "30°"}],
     "red": [
       {"q": "Four of 60°, 80°, 100°, 120° and 140° are the angles of a quadrilateral. Which angle is left out?", "a": "140°"},
       {"q": "All the interior angles of a polygon are 140°, except one which is 100°. How many sides does it have?", "a": "8"},
       {"q": "Five of 85°, 100°, 110°, 115°, 130° and 140° are the angles of a pentagon. Which angle is left out?", "a": "140°"}]},
    "graph": {"tier": "green", **angd(SET1)}},
   "problem": {"title": "Octagon floor tiles",
    "context": "A floor is tiled with regular octagons. Two octagons meet at a corner, leaving a gap that is filled with another regular polygon.",
    "question": "(a) Find each interior angle of a regular octagon. (b) Find the angle left in the gap at the corner. (c) How many sides does the regular polygon in the gap have?",
    "think": ["360 ÷ 8, then 180 −.", "Round a point is 360°.", "Which regular polygon has that angle?"],
    "graph": TILE,
    "answer": ["(a) 180 − 45 = 135°.", "(b) 360 − 135 − 135 = 90°.", "(c) 4: a square."],
    "notes": "Octagons and squares together cover a floor with no gaps."},
   "hinge": {"q": "Could 100°, 110°, 120° and 40° be the angles of a quadrilateral?", "opts": ["No: they add up to 370°", "Yes: they add up to 360°", "Yes: they're all less than 180°", "No: 40° is too small"], "ans": "A", "fs": "22",
    "why": ["✓", "Adding slip", "Eve's mistake: the total is what matters", "40° is fine"], "notes": "C: checked each angle, not the total."}}],
 "tiered": {
  "bronze": [["LO1", "Shapes 1: find each angle marked ?.", "A 150°, B 162°, C 135°, D 210°"],
             ["LO2", "Could 90°, 90°, 90° and 90° be the angles of a quadrilateral?", "Yes: 360°"],
             ["LO2", "Could 80°, 100°, 90°, 70° and 20° be the exterior angles of one polygon?", "Yes: 360°"],
             ["LO1", "ABCDEF is a regular hexagon. Find angle ABC.", "120°"],
             ["LO1", "Shapes 2: find each angle marked ?.", "A 36°, B 30°, C 22.5°, D 18°"]],
  "silver": [["LO1", "ABCDEFGH is a regular octagon. Find angle BAC.", "22.5°"],
             ["LO1", "A regular hexagon and a regular dodecagon share a side. Find the angle outside both at a shared corner.", "90°"],
             ["LO2", "Choose four of 75°, 85°, 95°, 105° and 115° to make a quadrilateral.", "Leave out 115°: 75 + 85 + 95 + 105 = 360"],
             ["LO2", "Could 140°, 140°, 140°, 140°, 140° and 140° be a polygon's angles? Explain.", "No: 840 ≠ 720"],
             ["LO1", "Each exterior angle of a regular polygon is 2x and each interior angle is 4x. How many sides?", "6"]],
  "gold": [["LO2", "All the angles of a polygon are 150°, except one which is 90°. How many sides does it have?", "10"],
           ["LO1", "ABCDE is a regular pentagon. Diagonals AC and BD cross at X. Find angle AXB.", "108°"],
           ["LO2", "Six angles of a heptagon are equal. The seventh is 150°. Find the equal angles.", "125°"],
           ["LO1", "Can three regular pentagons meet at a point with no gap? Explain.", "No: 3 × 108 = 324, not 360"],
           ["LO2", "Find a set of five different whole-number angles that could be a pentagon's angles, all between 100° and 115°.", "e.g. 100, 105, 110, 112, 113"]]},
 "exitA": [{"q": "A regular hexagon and a square share a side. Find the angle outside both at a shared corner.", "a": "150°"},
           {"q": "Five angles are 100°, 120°, 110°, 95° and 125°. They are meant to be the angles of a pentagon. By how much is their total out?", "a": "10°"}],
 "exitB": [{"q": "A regular pentagon and a square share a side. Find the angle outside both at a shared corner.", "a": "162°"},
           {"q": "Five angles are 105°, 115°, 100°, 120° and 110°. They are meant to be the angles of a pentagon. By how much is their total out?", "a": "10°"}],
 "plenary": {"q": "How can you tell quickly whether a set of angles could belong to one polygon?",
   "follow": "Next lesson: angle notation.",
   "graph": polys([angd(SET1)["poly"], meet(6)["poly"]], cols=2, pa=1.2),
   "notes": "Count the angles, find the total they need, and compare."},
}
save(Ld, "u11-l11")
