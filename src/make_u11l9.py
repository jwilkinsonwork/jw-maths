# Builds u11-l9.json: Year 8 Unit 11 Lesson 9, Exterior angles
import sys; sys.path.insert(0, "/home/claude/web/u11lib")
from common import *
from angles import from_angles, best
from angles import angd as _angd
def angd(A, *a, **k):
    for e in k.get("ext") or []: e.setdefault("len", 0.26)
    return _angd(A, *a, **k)
HEXL = [1.25, 1.0, 1.1, 1.0]
from kw import KW

E = lambda A: [180 - a for a in A]
def extd(A, show=None, miss=None, ilab=None, L=None, **o):
    """Diagram with the exterior angle drawn at each vertex in show (default all): labelled with its size, or '?' at miss."""
    show = range(len(A)) if show is None else show
    ext = [{"at": i, "t": "?" if i == miss else f"{180 - A[i]}°"} for i in show]
    return angd(A, lab=ilab or [None] * len(A), L=L, ext=ext, **o)

PENT = [105, 100, 120, 110, 105]
CONCEPT = angd(PENT, lab=["105°", None, None, None, None], ext=[{"at": 0, "t": "75°"}])
P1I = angd([110, 115, 95, 120, 100], lab=["110°", None, None, None, None], ext=[{"at": 0, "t": "?"}])
P1W = angd([135, 120, 110, 125, 115, 115], lab=["135°", None, None, None, None, None], ext=[{"at": 0, "t": "?"}])
P2I = angd([115, 95, 120, 110, 100], lab=["?", None, None, None, None], ext=[{"at": 0, "t": "65°"}])
P2W = angd([142, 105, 85, 120, 88], lab=["?", None, None, None, None], ext=[{"at": 0, "t": "38°"}])
TRI_I = angd([60, 50, 70], lab=[None, "50°", "70°"], ext=[{"at": 0, "t": "?"}])
TRI_W = angd([70, 45, 65], lab=[None, "45°", "65°"], ext=[{"at": 0, "t": "?"}])
HEX = [130, 115, 125, 120, 110, 120]
ACT1 = angd(HEX, L=HEXL, lab=["130°", "115°", None, None, "110°", None], ext=[{"at": 0, "t": "a"}, {"at": 1, "t": "b"}])
Q1I = extd([100, 115, 110, 105, 110], miss=4)
Q1W = extd([130, 110, 125, 115, 120, 120], miss=5)
Q2I = angd([85, 110, 75, 90], lab=[None] * 4, ext=[{"at": i, "t": "?"} for i in range(4)])
Q2W = angd([100, 120, 95, 110, 115], lab=[None] * 5, ext=[{"at": i, "t": "?"} for i in range(5)])
ACT2A = [105, 100, 120, 110, 105]; ACT2 = extd(ACT2A, miss=4)
ROBOT = [120, 105, 100, 115, 100]; ROB = extd(ROBOT, miss=2)
HEXE = extd([120, 125, 115, 110, 130, 120])

Ld = {
 "id": "U11-L9", "unit": "Year 8 · Angles in polygons", "title": "Exterior angles",
 "objectives": [
  {"n": "1", "short": "Exterior angles", "head": "What an exterior angle is",
   "text": "I can identify an exterior angle of a polygon and use interior + exterior = 180° to find one from the other.",
   "pos": "Be able to identify exterior angles of polygons", "cycle": "Part 1"},
  {"n": "2", "short": "They add to 360°", "head": "Exterior angles add up to 360°",
   "text": "I can explain why the exterior angles of any polygon add up to 360°, use it to find missing angles, and make statements about sums of angles.",
   "pos": "Understand that the sum of exterior angles is 360°; be able to make statements about sums of angles based on their position in relation to a polygon", "cycle": "Part 2"}],
 "timing": TIMING("identify exterior angles", "use the 360° rule"), "pace": PACE,
 "resources": "Exit ticket B slips. Optional: a pencil to 'walk' round a shape drawn on paper.",
 "prereq": [
  {"title": "Angles on a straight line", "remind": "They add up to 180°.", "eg": "110° and 70°"},
  {"title": "A full turn", "remind": "360°.", "eg": "turning all the way round"},
  {"title": "Angle sum", "remind": "(n − 2) × 180°.", "eg": "a pentagon: 540°"}],
 "explore": {"title": "walk round the shape",
  "intro": "Walk round the polygon, turning at each corner. The turn at each corner is the exterior angle. Watch the total.",
  "prompts": ["What is the total turn after one lap?", "Does it change with a different shape?", "What about a shape with more sides?", "Why does the total come to a full turn?"]},
 "keywords": [KW["exterior angle"], KW["interior angle"], KW["angle sum"]],
 "doNow": [
  {"tag": "YESTERDAY · U11 L8 Finding missing angles in polygons", "q": "A pentagon has angles 100°, 115°, 120° and 95°. Find the fifth angle.", "a": "110°"},
  {"tag": "LAST WEEK · U11 L5 Sum of interior angles of a polygon", "q": "What is the angle sum of an octagon?", "a": "1080°"},
  {"tag": "LAST MONTH · U10 L1 Univariate and bivariate data", "q": "A table records the height and the arm span of 12 students. How many variables does it record?", "a": "2"},
  {"tag": "LAST YEAR · Y7 U13 L1 Indices", "q": "Work out 2⁵.", "a": "32"}],
 "work": {"dn0": True},
 "cycles": [
  {"short": "Exterior angles", "title": "What an exterior angle is", "los": "Objective 1", "sectionAnim": "ext",
   "concept": {"title": "Carry the side on",
    "points": ["An exterior angle is outside the polygon, between one side and the next side carried on past the corner.",
               "The interior angle and the exterior angle sit on a straight line, so they add up to 180°.",
               "Exterior angle = 180° − interior angle. Interior angle = 180° − exterior angle."],
    "key": "Interior + exterior = 180°.",
    "graph": CONCEPT,
    "notes": "105° inside, 75° outside: 105 + 75 = 180."},
   "pairs": [
    {"change": "finding the exterior angle.",
     "method": {"title": "Exterior from interior", "steps": [["Interior and exterior are on a straight line.", "they add to 180°"], ["Subtract the interior angle.", "180 − 110"], ["Exterior angle.", "70°"]]},
     "ido": {"q": "The interior angle is 110°. Find the exterior angle.", "steps": ["180°", "180 − 110", "70°"], "graph": P1I},
     "wedo": {"q": "The interior angle is 135°. Find the exterior angle.", "steps": ["180°", "180 − 135", "45°"], "graph": P1W}},
    {"change": "finding the interior angle.",
     "method": {"title": "Interior from exterior", "steps": [["Interior and exterior are on a straight line.", "they add to 180°"], ["Subtract the exterior angle.", "180 − 65"], ["Interior angle.", "115°"]]},
     "ido": {"q": "The exterior angle is 65°. Find the interior angle.", "steps": ["180°", "180 − 65", "115°"], "graph": P2I},
     "wedo": {"q": "The exterior angle is 38°. Find the interior angle.", "steps": ["180°", "180 − 38", "142°"], "graph": P2W}},
    {"change": "a triangle.",
     "method": {"title": "Exterior angle of a triangle", "steps": [["Find the third interior angle.", "180 − 50 − 70 = 60"], ["Exterior = 180 − interior.", "180 − 60"], ["Exterior angle. It equals the other two added!", "120° = 50 + 70"]]},
     "ido": {"q": "A triangle has angles of 50° and 70°. Find the exterior angle at the third corner.", "steps": ["60°", "180 − 60", "120° = 50 + 70"], "graph": TRI_I},
     "wedo": {"q": "A triangle has angles of 45° and 65°. Find the exterior angle at the third corner.", "steps": ["70°", "180 − 70", "110° = 45 + 65"], "graph": TRI_W}}],
   "cloze": {"text": "An exterior angle is between one side and the next side {carried} on past the corner. It sits on a straight line with the {interior} angle, so the two add up to {180}°. In a triangle, an exterior angle equals the {sum} of the two opposite interior angles.",
             "extra": ["360", "reflex", "product"]},
   "mcqs": [
    {"q": "An interior angle of a polygon is 124°. What is its exterior angle?", "opts": ["56°", "66°", "236°", "124°"], "ans": "A",
     "why": ["✓ 180 − 124", "Subtraction slip", "360 − 124: that's the reflex angle", "Interior, not exterior"], "notes": ""},
    {"q": "A triangle has angles of 35° and 80°. What is the exterior angle at the third corner?", "opts": ["115°", "65°", "245°", "145°"], "ans": "A",
     "why": ["✓ 35 + 80", "That's the interior angle", "360 − 115", "a guess"], "notes": ""}],
   "miscons": [
    {"who": "Ava", "task": "The interior angle at a corner is 130°. Find the exterior angle.",
     "lines": ["the angles round the corner add up to 360°", "360 − 130 = 230", "so the exterior angle is 230°"], "wrong": 0,
     "why": "230° is the reflex angle on the outside of the corner. The exterior angle is between one side and the next side carried on, so it sits on a straight line with the interior angle: 180 − 130.",
     "fix": ["interior and exterior sit on a straight line", "180 − 130 = 50", "so the exterior angle is 50°"],
     "graph": angd([130, 75, 85, 70], lab=["130°", None, None, None], ext=[{"at": 0, "t": "?"}]), "notes": "Exterior angles of a convex polygon are always less than 180°."}],
   "activity": {"title": "What an exterior angle is", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Find the exterior angle a.", "a": "50°"},
       {"q": "Use the diagram. Find the exterior angle b.", "a": "65°"},
       {"q": "Use the diagram. Find the exterior angle at the 110° corner.", "a": "70°"}],
     "yellow": [
       {"q": "An exterior angle of a polygon is 72°. What is the interior angle at that corner?", "a": "108°"},
       {"q": "A triangle has angles of 40° and 75°. Find the exterior angle at the third corner.", "a": "115°"},
       {"q": "An interior angle is 4 times its exterior angle. Find the exterior angle.", "a": "36°"}],
     "red": [
       {"q": "An interior angle is 30° more than its exterior angle. Find the interior angle.", "a": "105°"},
       {"q": "An exterior angle of a triangle is 130°. One of the two opposite interior angles is 55°. Find the other one.", "a": "75°"},
       {"q": "At a corner, the exterior angle is x and the interior angle is 3x + 20. Find x.", "a": "40°"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "An interior angle of a polygon is 128°. What is its exterior angle?", "opts": ["52°", "62°", "232°", "128°"], "ans": "A", "fs": "26",
    "why": ["✓ 180 − 128", "Subtraction slip", "Ava's mistake: 360 − 128", "That's the interior angle"], "notes": "C: used a full turn instead of a straight line."}},
  {"short": "They add to 360°", "title": "Exterior angles add up to 360°", "los": "Objective 2", "sectionAnim": "walk",
   "concept": {"title": "One lap, one full turn",
    "points": ["Walk round a polygon. At each corner you turn through the exterior angle.",
               "After one lap you face the way you started: you've turned one full turn.",
               "So the exterior angles of any polygon add up to 360°, however many sides it has."],
    "key": "Exterior angles always add up to 360°.",
    "graph": HEXE,
    "notes": "60 + 55 + 65 + 70 + 50 + 60 = 360."},
   "pairs": [
    {"change": "a missing exterior angle.",
     "method": {"title": "Missing exterior angle", "steps": [["The exterior angles add up to 360°.", "360"], ["Add the ones you know.", "80 + 65 + 70 + 75 = 290"], ["Subtract.", "360 − 290 = 70°"]]},
     "ido": {"q": "Find the missing exterior angle of the pentagon.", "steps": ["360", "290", "70°"], "graph": Q1I},
     "wedo": {"q": "Find the missing exterior angle of the hexagon.", "steps": ["360", "300", "60°"], "graph": Q1W}},
    {"change": "starting from the interior angles.",
     "method": {"title": "Check the 360° rule", "steps": [["Find each exterior angle: 180 − interior.", "95, 70, 105, 90"], ["Add them up.", "95 + 70 + 105 + 90"], ["Total.", "360° ✓"]]},
     "ido": {"q": "A quadrilateral has interior angles 85°, 110°, 75° and 90°. Find its exterior angles, and add them up.", "steps": ["95, 70, 105, 90", "95 + 70 + 105 + 90", "360°"], "graph": Q2I},
     "wedo": {"q": "A pentagon has interior angles 100°, 120°, 95°, 110° and 115°. Find its exterior angles, and add them up.", "steps": ["80, 60, 85, 70, 65", "80 + 60 + 85 + 70 + 65", "360°"], "graph": Q2W}},
    {"change": "statements about sums.",
     "method": {"title": "Interior and exterior together", "steps": [["At each corner, interior + exterior = 180°.", "7 corners: 7 × 180 = 1260"], ["Take off all the exterior angles.", "− 360"], ["The interior angles add up to:", "900°"]]},
     "ido": {"q": "A polygon has 7 sides. What do all its interior and exterior angles add up to? Use this to find its interior angle sum.", "steps": ["7 × 180 = 1260", "1260 − 360", "900°"], "graph": extd([125, 130, 135, 120, 140, 125, 125], ilab=[None] * 7)},
     "wedo": {"q": "A polygon has 10 sides. What do all its interior and exterior angles add up to? Use this to find its interior angle sum.", "steps": ["10 × 180 = 1800", "1800 − 360", "1440°"], "graph": extd([140, 150, 140, 145, 140, 145, 140, 150, 140, 150], ilab=[None] * 10)}}],
   "cloze": {"text": "Walking round a polygon, you turn through each {exterior} angle. One lap is one full {turn}, so the exterior angles always add up to {360}°. Interior and exterior angles at all n corners add up to {180}n.",
             "extra": ["540", "interior", "diagonal"]},
   "mcqs": [
    {"q": "A quadrilateral has exterior angles 90°, 85° and 100°. What is the fourth exterior angle?", "opts": ["85°", "95°", "175°", "265°"], "ans": "A",
     "why": ["✓ 360 − 275", "a guess", "Used 450", "Used 540"], "notes": ""},
    {"q": "What do the exterior angles of a decagon add up to?", "opts": ["360°", "1440°", "1800°", "3600°"], "ans": "A",
     "why": ["✓ Always 360°", "That's the interior angle sum", "10 × 180", "10 × 360"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "What do the exterior angles of a hexagon add up to?",
     "lines": ["a hexagon has 6 sides", "(6 − 2) × 180 = 720", "so its exterior angles add up to 720°"], "wrong": 2,
     "why": "720° is the sum of the interior angles. The exterior angles are the turns as you walk round: one lap is one full turn, so they add up to 360° for every polygon.",
     "fix": ["a hexagon has 6 sides", "(6 − 2) × 180 = 720 is the interior angle sum", "the exterior angles add up to 360°"],
     "graph": HEXE, "notes": "Check: 6 × 180 − 720 = 360 ✓."}],
   "activity": {"title": "Exterior angles add up to 360°", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What do the exterior angles of the pentagon add up to?", "a": "360°"},
       {"q": "Use the diagram. What do the four exterior angles you know add up to?", "a": "285°"},
       {"q": "Use the diagram. Find the missing exterior angle.", "a": "75°"}],
     "yellow": [
       {"q": "A hexagon has exterior angles 50°, 65°, 70°, 55° and 60°. Find the sixth exterior angle.", "a": "60°"},
       {"q": "A pentagon has four exterior angles of 70°. Find the interior angle at the fifth corner.", "a": "100°"},
       {"q": "A polygon has 12 sides. What do all its interior and exterior angles add up to together?", "a": "2160°"}],
     "red": [
       {"q": "The exterior angles of a quadrilateral are x, 2x, 3x and 90°. Find x.", "a": "45°"},
       {"q": "Four exterior angles of a pentagon are 65°, 70°, 80° and 85°. Find the interior angle at the fifth corner.", "a": "120°"},
       {"q": "Every exterior angle of a polygon is 40°. How many sides does it have?", "a": "9"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The robot's route",
    "context": "A robot walks round a pentagon-shaped path, turning left at each corner. Four of its turns are 60°, 75°, 65° and 80°.",
    "question": "(a) What is the robot's total turn after one lap? (b) Find its fifth turn. (c) Find the interior angle of the path at that corner.",
    "think": ["One lap is a full turn.", "Total − the turns you know.", "The turn is the exterior angle."],
    "graph": ROB,
    "answer": ["(a) 360°.", "(b) 360 − 280 = 80°.", "(c) 180 − 80 = 100°."],
    "notes": "Turns are exterior angles."},
   "hinge": {"q": "Five exterior angles of a hexagon are 50°, 60°, 70°, 55° and 65°. What is the sixth?", "opts": ["60°", "420°", "180°", "90°"], "ans": "A", "fs": "26",
    "why": ["✓ 360 − 300", "Leo's mistake: used 720", "a guess", "a guess"], "notes": "B: used the interior angle sum."}}],
 "tiered": {
  "bronze": [["LO1", "Find the exterior angle for interior angles of 100°, 145° and 162°.", "80°, 35°, 18°"],
             ["LO1", "Find the interior angle for exterior angles of 30°, 72° and 115°.", "150°, 108°, 65°"],
             ["LO2", "A quadrilateral has exterior angles 80°, 95° and 110°. Find the fourth.", "75°"],
             ["LO2", "What do the exterior angles of an octagon add up to?", "360°"],
             ["LO1", "A triangle has angles of 55° and 60°. Find the exterior angle at the third corner.", "115°"]],
  "silver": [["LO2", "A pentagon has exterior angles 60°, 70°, 75° and 85°. Find the interior angle at the fifth corner.", "110°"],
             ["LO1", "An interior angle is 5 times its exterior angle. Find both.", "30° and 150°"],
             ["LO2", "A hexagon has five exterior angles of 55°. Find the sixth exterior angle.", "85°"],
             ["LO2", "Use 'interior + exterior = 180° at each corner' to find the interior angle sum of a 9-sided polygon.", "9 × 180 − 360 = 1260°"],
             ["LO1", "An exterior angle of a triangle is 115°. The opposite interior angles are equal. Find them.", "57.5° each"]],
  "gold": [["LO2", "Every exterior angle of a polygon is 24°. How many sides does it have? Find each interior angle.", "15; 156°"],
           ["LO2", "Can a polygon have exterior angles of 100°, 100°, 100° and 100°? Explain.", "No: they'd add up to 400°, not 360°"],
           ["LO1", "Explain why an exterior angle of a triangle equals the sum of the two opposite interior angles.", "Both make 180° with the third angle"],
           ["LO2", "The exterior angles of a pentagon are x, x, 2x, 2x and 3x. Find the largest interior angle.", "180 − 40 = 140°"],
           ["LO2", "Can a convex polygon have four acute interior angles? Explain.", "No: their four exterior angles would each be over 90°, so more than 360° in total"]]},
 "exitA": [{"q": "The interior angle at a corner of a polygon is 115°. Find the exterior angle.", "a": "65°"},
           {"q": "A quadrilateral has exterior angles 85°, 95° and 70°. Find the fourth exterior angle.", "a": "110°"}],
 "exitB": [{"q": "The interior angle at a corner of a polygon is 138°. Find the exterior angle.", "a": "42°"},
           {"q": "A pentagon has exterior angles 60°, 80°, 70° and 65°. Find the fifth exterior angle.", "a": "85°"}],
 "plenary": {"q": "Why do the exterior angles of every polygon add up to 360°, but the interior angles don't always add up to the same amount?",
   "follow": "Next lesson: interior and exterior angles of regular polygons.",
   "graph": polys([extd(PENT)["poly"], extd([120, 125, 115, 110, 130, 120])["poly"]], cols=2, pa=1.2),
   "notes": "Every lap is one full turn, whatever the shape. The interior sum grows by 180° with each extra side."},
}
save(Ld, "u11-l9")
