# Builds u11-l10.json: Year 8 Unit 11 Lesson 10, Interior and exterior angles of regular polygons
import sys, math; sys.path.insert(0, "/home/claude/web/u11lib")
from common import *
from angles import angd
from kw import KW

NAME = {3: "equilateral triangle", 4: "square", 5: "regular pentagon", 6: "regular hexagon", 7: "regular heptagon", 8: "regular octagon", 9: "regular nonagon", 10: "regular decagon", 12: "regular dodecagon"}
def rp(n, i=None, e=None, eq=True, base=True, **o):
    """Regular n-gon with a flat base; i / e: labels for the interior / exterior angle at vertex 0 (bottom left)."""
    P = reg(n, 1, rot=270 - 180 / n) if base else reg(n)
    angs = [{"at": 0, "t": i}] if i else []
    ext = [{"at": 0, "t": e, "len": 0.3}] if e else []
    return poly(P, angs=angs, ext=ext, eq=list(range(n)) if eq else [], **o)
def rpp(n, cap=None, **k):
    d = rp(n, **k)["poly"]
    if cap: d["cap"] = cap
    return d

def turtle(O, h0, n, L=1):
    P = [O]; h = h0
    for _ in range(n - 1):
        P.append([P[-1][0] + L * math.cos(math.radians(h)), P[-1][1] + L * math.sin(math.radians(h))]); h += 360 / n
    return [[round(x, 4), round(y, 4)] for x, y in P]
O = [0, 0]
DOD = turtle(O, 210, 12)          # dodecagon: corner at O between directions 210° and 360°
SQ = turtle(O, 0, 4); HX = turtle(O, 90, 6)
def edges(P): return [{"a": P[k], "b": P[(k + 1) % len(P)], "c": "#23264A"} for k in range(len(P))]
MEET = poly(DOD, extra=edges(SQ) + edges(HX), angs=[{"at": 0, "t": "?"}],
            texts=[{"at": [0.3, 0.3], "t": "90°", "c": "#E5484D"}, {"at": [-0.42, 0.24], "t": "?", "c": "#E5484D"}], dots=False)

Ld = {
 "id": "U11-L10", "unit": "Year 8 · Angles in polygons", "title": "Interior and exterior angles of regular polygons",
 "objectives": [
  {"n": "1", "short": "Each angle", "head": "Each angle of a regular polygon",
   "text": "I can find each interior and exterior angle of a regular polygon in two ways: sharing the angle sum (the mean), and from 360° ÷ n.",
   "pos": "Understand how to find the interior and exterior angles of regular polygons; be able to find the interior and exterior angles of different regular polygons", "cycle": "Part 1"},
  {"n": "2", "short": "Working backwards", "head": "Working backwards and generalising",
   "text": "I can find how many sides a regular polygon has from one of its angles, decide whether an angle is possible, and use algebra for any regular polygon.",
   "pos": "Understand how algebra can be used to generalise the size of interior and exterior angles of any polygon", "cycle": "Part 2"}],
 "timing": TIMING("find each angle of a regular polygon", "work backwards to the number of sides"), "pace": PACE,
 "resources": "Exit ticket B slips.",
 "prereq": [
  {"title": "The mean", "remind": "Total ÷ how many.", "eg": "the mean of 100, 120 and 140 is 120"},
  {"title": "Exterior angles", "remind": "They add up to 360°; interior + exterior = 180°.", "eg": "interior 110°, exterior 70°"},
  {"title": "Regular polygon", "remind": "All sides equal and all angles equal.", "eg": "a square"}],
 "explore": {"title": "regular polygon angles",
  "intro": "Change the number of sides. The panel shows each exterior angle, each interior angle, and the mean angle worked out from the angle sum.",
  "prompts": ["What happens to the exterior angle as the number of sides goes up?", "Can an interior angle ever reach 180°?", "Which numbers of sides give a whole-number angle?", "Why does the mean of the angles give each angle?"]},
 "keywords": [KW["regular polygon"], KW["exterior angle"], KW["interior angle"]],
 "doNow": [
  {"tag": "YESTERDAY · U11 L9 Exterior angles", "q": "The interior angle at a corner of a polygon is 140°. Find the exterior angle.", "a": "40°"},
  {"tag": "LAST WEEK · U11 L6 Sides, internal triangles and interior angles", "q": "A polygon has an angle sum of 1440°. How many sides does it have?", "a": "10"},
  {"tag": "LAST MONTH · U10 L2 Representing bivariate data", "q": "A scatter graph shows the age and the price of 10 cars. How many crosses are on the graph?", "a": "10"},
  {"tag": "LAST YEAR · Y7 U13 L2 Prime building blocks", "q": "What is the smallest prime number bigger than 20?", "a": "23"}],
 "work": {"dn1": True},
 "cycles": [
  {"short": "Each angle", "title": "Each angle of a regular polygon", "los": "Objective 1", "sectionAnim": "each",
   "concept": {"title": "Two ways to find each angle",
    "points": ["In a regular polygon every angle is the same, so each interior angle is the mean: the angle sum ÷ n.",
               "Or start outside: the n equal exterior angles share 360°, so each exterior angle is 360 ÷ n. Then each interior angle is 180 − the exterior angle.",
               "In any polygon, the mean interior angle is the angle sum ÷ n: the same as each angle of the regular polygon with that many sides."],
    "key": "Exterior = 360 ÷ n; interior = 180 − exterior = angle sum ÷ n.",
    "graph": rp(6, i="120°", e="60°"),
    "notes": "Regular hexagon: 720 ÷ 6 = 120°, or 360 ÷ 6 = 60° and 180 − 60 = 120°. Both routes give 120°."},
   "pairs": [
    {"change": "sharing the angle sum.",
     "method": {"title": "Angle sum ÷ n", "steps": [["Find the angle sum.", "(6 − 2) × 180 = 720"], ["All the angles are equal: share it out.", "720 ÷ 6"], ["Each interior angle.", "120°"]]},
     "ido": {"q": "Find each interior angle of a regular hexagon.", "steps": ["720", "720 ÷ 6", "120°"], "graph": rp(6, i="?")},
     "wedo": {"q": "Find each interior angle of a regular octagon.", "steps": ["1080", "1080 ÷ 8", "135°"], "graph": rp(8, i="?")}},
    {"change": "the exterior angle first.",
     "method": {"title": "360 ÷ n, then 180 −", "steps": [["The exterior angles share 360°.", "360 ÷ 5 = 72°"], ["Interior + exterior = 180°.", "180 − 72"], ["Each interior angle.", "108°"]]},
     "ido": {"q": "Find each exterior and interior angle of a regular pentagon.", "steps": ["72°", "180 − 72", "108°"], "graph": rp(5, i="?", e="?")},
     "wedo": {"q": "Find each exterior and interior angle of a regular decagon.", "steps": ["36°", "180 − 36", "144°"], "graph": rp(10, i="?", e="?")}},
    {"change": "the mean angle of any polygon.",
     "method": {"title": "The mean interior angle", "steps": [["Add the angles, or use the angle sum.", "540"], ["Divide by the number of angles.", "540 ÷ 5"], ["The mean: the same as a regular pentagon's angle.", "108°"]]},
     "ido": {"q": "A pentagon has angles 100°, 120°, 95°, 110° and 115°. Find the mean angle.", "steps": ["540", "540 ÷ 5", "108°"], "graph": angd([100, 120, 95, 110, 115])},
     "wedo": {"q": "A hexagon has angles 130°, 115°, 140°, 100°, 125° and 110°. Find the mean angle.", "steps": ["720", "720 ÷ 6", "120°"], "graph": angd([130, 115, 140, 100, 125, 110])}}],
   "cloze": {"text": "In a regular polygon all the angles are {equal}, so each interior angle is the angle sum {divided} by n. Each exterior angle is {360} ÷ n, and each interior angle is 180 − the {exterior} angle.",
             "extra": ["multiplied", "540", "diagonal"]},
   "mcqs": [
    {"q": "What is each exterior angle of a regular decagon?", "opts": ["36°", "144°", "1440°", "72°"], "ans": "A",
     "why": ["✓ 360 ÷ 10", "That's the interior angle", "That's the angle sum", "360 ÷ 5"], "notes": ""},
    {"q": "What is the mean interior angle of any pentagon?", "opts": ["108°", "72°", "540°", "90°"], "ans": "A",
     "why": ["✓ 540 ÷ 5", "That's 360 ÷ 5: the mean exterior angle", "That's the angle sum", "a guess"], "notes": ""}],
   "miscons": [
    {"who": "Mo", "task": "Find each interior angle of a regular hexagon.",
     "lines": ["the angles add up to 360°", "360 ÷ 6 = 60", "so each interior angle is 60°"], "wrong": 2,
     "why": "360 ÷ 6 = 60° is each exterior angle: it's the exterior angles that add up to 360°. The interior angle sits on a straight line with it: 180 − 60.",
     "fix": ["the exterior angles add up to 360°", "360 ÷ 6 = 60 is each exterior angle", "so each interior angle is 180 − 60 = 120°"],
     "graph": rp(6, i="?", e="?"), "notes": "Sense check: a hexagon's corners are obtuse, not 60°."}],
   "activity": {"title": "Each angle of a regular polygon", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. The shape is a regular nonagon. What is its angle sum?", "a": "1260°"},
       {"q": "Use the diagram. Find each exterior angle of the regular nonagon.", "a": "40°"},
       {"q": "Use the diagram. Find each interior angle of the regular nonagon.", "a": "140°"}],
     "yellow": [
       {"q": "Find each interior angle of a regular dodecagon (12 sides).", "a": "150°"},
       {"q": "Find each exterior angle of a regular polygon with 15 sides.", "a": "24°"},
       {"q": "A hexagon has angles 100°, 150°, 110°, 140°, 95° and 125°. Find the mean angle.", "a": "120°"}],
     "red": [
       {"q": "Find each interior angle of a regular polygon with 20 sides.", "a": "162°"},
       {"q": "The mean interior angle of a polygon is 144°. How many sides does it have?", "a": "10"},
       {"q": "Each interior angle of a regular polygon is 5 times each exterior angle. How many sides does it have?", "a": "12"}]},
    "graph": {"tier": "green", **rp(9, i="?", e="?")}},
   "hinge": {"q": "What is each interior angle of a regular octagon?", "opts": ["135°", "45°", "1080°", "140°"], "ans": "A", "fs": "26",
    "why": ["✓ 180 − 45", "Mo's mistake: that's the exterior angle", "That's the angle sum", "a guess"], "notes": "B: stopped at 360 ÷ 8."}},
  {"short": "Working backwards", "title": "Working backwards and generalising", "los": "Objective 2", "sectionAnim": "back",
   "concept": {"title": "From an angle to the number of sides",
    "points": ["n equal exterior angles make 360°, so n = 360 ÷ the exterior angle.",
               "Given an interior angle? Find the exterior angle first: 180 − interior. Never divide 360 by the interior angle.",
               "If 360 ÷ the exterior angle isn't a whole number, no regular polygon has that angle. With algebra: exterior = 360 ÷ n, interior = 180 − 360 ÷ n."],
    "key": "Sides = 360 ÷ exterior angle.",
    "graph": rp(12, e="30°"),
    "notes": "360 ÷ 30 = 12 sides."},
   "pairs": [
    {"change": "from the exterior angle.",
     "method": {"title": "Exterior angle to sides", "steps": [["Sides = 360 ÷ exterior angle.", "360 ÷ 30"], ["Number of sides.", "12"], ["Interior angle, if you need it.", "180 − 30 = 150°"]]},
     "ido": {"q": "Each exterior angle of a regular polygon is 30°. How many sides does it have? Find each interior angle.", "steps": ["360 ÷ 30", "12 sides", "150°"], "graph": rp(12, e="30°")},
     "wedo": {"q": "Each exterior angle of a regular polygon is 24°. How many sides does it have? Find each interior angle.", "steps": ["360 ÷ 24", "15 sides", "156°"], "graph": rp(15, e="24°")}},
    {"change": "from the interior angle.",
     "method": {"title": "Interior angle to sides", "steps": [["Exterior angle first.", "180 − 140 = 40°"], ["Sides = 360 ÷ exterior angle.", "360 ÷ 40"], ["Number of sides.", "9"]]},
     "ido": {"q": "Each interior angle of a regular polygon is 140°. How many sides does it have?", "steps": ["40°", "360 ÷ 40", "9 sides"], "graph": rp(9, i="140°", e="?")},
     "wedo": {"q": "Each interior angle of a regular polygon is 162°. How many sides does it have?", "steps": ["18°", "360 ÷ 18", "20 sides"], "graph": rp(20, i="162°", e="?")}},
    {"change": "is it possible?",
     "method": {"title": "Could it be a regular polygon?", "steps": [["Exterior angle.", "180 − 130 = 50°"], ["360 ÷ exterior angle.", "360 ÷ 50 = 7.2"], ["Whole number?", "No: there's no regular polygon with 130° angles"]]},
     "ido": {"q": "Could a regular polygon have interior angles of 130°?", "steps": ["50°", "7.2", "No"], "graph": polys([rpp(7, cap="7 sides: 128.6°"), rpp(8, cap="8 sides: 135°")], cols=2, pa=1.1)},
     "wedo": {"q": "Could a regular polygon have interior angles of 165°?", "steps": ["15°", "24", "Yes: 24 sides"], "graph": rp(24)}}],
   "cloze": {"text": "To find the number of sides, divide {360} by the exterior angle. If the answer isn't a {whole} number, no regular polygon has that angle. With algebra, each exterior angle is 360 ÷ {n} and each interior angle is {180} − 360 ÷ n.",
             "extra": ["720", "half", "x"]},
   "mcqs": [
    {"q": "Each interior angle of a regular polygon is 170°. How many sides does it have?", "opts": ["36", "2.1", "17", "10"], "ans": "A",
     "why": ["✓ 360 ÷ 10", "Ria's mistake: 360 ÷ 170", "a guess", "That's the exterior angle"], "notes": ""},
    {"q": "Which of these can't be an interior angle of a regular polygon?", "opts": ["130°", "120°", "150°", "160°"], "ans": "A",
     "why": ["✓ 360 ÷ 50 = 7.2", "6 sides", "12 sides", "18 sides"], "notes": ""}],
   "miscons": [
    {"who": "Ria", "task": "Each interior angle of a regular polygon is 150°. How many sides does it have?",
     "lines": ["sides = 360 ÷ 150", "= 2.4", "so it has about 2 sides"], "wrong": 0,
     "why": "The 360° is shared by the exterior angles, not the interior angles. Find the exterior angle first: 180 − 150 = 30°. (And a polygon can't have 2.4 sides!)",
     "fix": ["exterior angle = 180 − 150 = 30°", "sides = 360 ÷ 30", "so it has 12 sides"],
     "graph": rp(12, i="150°", e="?"), "notes": "An answer that isn't a whole number is a warning sign."}],
   "activity": {"title": "Working backwards and generalising", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Each exterior angle of this regular polygon is 30°. How many sides does it have?", "a": "12"},
       {"q": "Use the diagram. Find each interior angle of the polygon.", "a": "150°"},
       {"q": "Use the diagram. What do the interior angles of the polygon add up to?", "a": "1800°"}],
     "yellow": [
       {"q": "Each exterior angle of a regular polygon is 20°. How many sides does it have?", "a": "18"},
       {"q": "Each interior angle of a regular polygon is 156°. How many sides does it have?", "a": "15"},
       {"q": "A regular polygon has 36 sides. Find each interior angle.", "a": "170°"}],
     "red": [
       {"q": "Could a regular polygon have interior angles of 145°?", "a": "No: 360 ÷ 35 isn't a whole number"},
       {"q": "Each interior angle of a regular polygon is 7x and each exterior angle is 2x. How many sides does it have?", "a": "9"},
       {"q": "Each interior angle of a regular polygon is 168°. How many sides does it have?", "a": "30"}]},
    "graph": {"tier": "green", **rp(12, e="30°")}},
   "problem": {"title": "Tiles round a point",
    "context": "A square, a regular hexagon and a regular dodecagon (12 sides) all meet at one point, with no gaps.",
    "question": "(a) Find each interior angle of the regular hexagon. (b) Find each interior angle of the regular dodecagon. (c) What do the three angles at the point add up to?",
    "think": ["Exterior angle first: 360 ÷ 6.", "360 ÷ 12, then 180 −.", "Add the square's 90°."],
    "graph": MEET,
    "answer": ["(a) 180 − 60 = 120°.", "(b) 180 − 30 = 150°.", "(c) 90 + 120 + 150 = 360°: they fit exactly round the point."],
    "notes": "This is why these three tiles can cover a floor together."},
   "hinge": {"q": "Each exterior angle of a regular polygon is 40°. How many sides does it have?", "opts": ["9", "40", "7", "320"], "ans": "A", "fs": "26",
    "why": ["✓ 360 ÷ 40", "a guess", "a guess", "360 − 40"], "notes": ""}}],
 "tiered": {
  "bronze": [["LO1", "Shapes 1: find each interior angle of the regular polygons.", "A 60°, B 90°, C 108°, D 120°"],
             ["LO1", "Find each exterior angle of a regular octagon.", "45°"],
             ["LO2", "Each exterior angle of a regular polygon is 60°. How many sides does it have?", "6"],
             ["LO1", "Find the mean angle of any quadrilateral.", "90°"],
             ["LO2", "Shapes 2: each regular polygon's exterior angle is shown. How many sides does each have?", "A 8, B 10, C 12, D 9"]],
  "silver": [["LO1", "Find each interior angle of a regular polygon with 18 sides.", "160°"],
             ["LO2", "Each interior angle of a regular polygon is 144°. How many sides does it have?", "10"],
             ["LO2", "Could a regular polygon have exterior angles of 25°? Explain.", "No: 360 ÷ 25 = 14.4"],
             ["LO1", "The mean interior angle of a polygon is 150°. How many sides does it have?", "12"],
             ["LO1", "Show in two different ways that each interior angle of a regular hexagon is 120°.", "720 ÷ 6; 180 − 360 ÷ 6"]],
  "gold": [["LO2", "Write an expression for each interior angle of a regular polygon with n sides.", "180 − 360 ÷ n"],
           ["LO2", "Which regular polygons with fewer than 10 sides have a whole-number interior angle?", "3, 4, 5, 6, 8 and 9 sides (not 7)"],
           ["LO2", "Each interior angle of a regular polygon is 3 times each exterior angle. How many sides does it have?", "8"],
           ["LO1", "In a regular polygon, interior angle − exterior angle = 100°. How many sides does it have?", "9"],
           ["LO2", "Could a regular polygon have interior angles of 179°? How many sides would it have?", "Yes: 360"]]},
 "exitA": [{"q": "Find each interior angle of a regular octagon.", "a": "135°"},
           {"q": "Each exterior angle of a regular polygon is 18°. How many sides does it have?", "a": "20"}],
 "exitB": [{"q": "Find each interior angle of a regular decagon.", "a": "144°"},
           {"q": "Each exterior angle of a regular polygon is 15°. How many sides does it have?", "a": "24"}],
 "plenary": {"q": "Why must 360 ÷ (180 − the interior angle) be a whole number for a regular polygon to exist?",
   "follow": "Next lesson: interior and exterior angles: putting it all together.",
   "graph": polys([rpp(5, i="108°", e="72°"), rpp(9, i="140°", e="40°"), rpp(12, i="150°", e="30°")], cols=3, pa=1.0),
   "notes": "It's the number of sides: the exterior angles must fit into 360° exactly."},
}
save(Ld, "u11-l10")
