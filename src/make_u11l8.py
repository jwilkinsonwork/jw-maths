# Builds u11-l8.json: Year 8 Unit 11 Lesson 8, Finding missing angles in polygons
import sys, math; sys.path.insert(0, "/home/claude/web/u11lib")
from common import *
from kw import KW

def from_angles(A, L=None, check=True):
    """Polygon with interior angles A (anticlockwise, A[i] at vertex i). Sides 0..n-3 have lengths L; the last two close the shape."""
    n = len(A); assert abs(sum(A) - (n - 2) * 180) < 1e-9, (A, sum(A))
    L = L or [1] * (n - 2)
    h = [0.0]
    for i in range(1, n): h.append(h[-1] + 180 - A[i])
    d = [(math.cos(math.radians(t)), math.sin(math.radians(t))) for t in h]
    sx = sum(L[i] * d[i][0] for i in range(n - 2)); sy = sum(L[i] * d[i][1] for i in range(n - 2))
    (a1, a2), (b1, b2) = d[n - 2], d[n - 1]; det = a1 * b2 - a2 * b1
    la = (-sx * b2 + sy * b1) / det; lb = (-a1 * sy + a2 * sx) / det
    if not (la > 0.05 and lb > 0.05):
        if check: raise AssertionError((A, la, lb))
        return None
    Ls = list(L) + [la, lb]; P = [[0.0, 0.0]]
    for i in range(n - 1): P.append([P[-1][0] + Ls[i] * d[i][0], P[-1][1] + Ls[i] * d[i][1]])
    P = [[round(x, 4), round(y, 4)] for x, y in P]
    if not simple(P):
        if check: raise AssertionError(A)
        return None
    return P
def best(A, tries=400):
    """Side lengths that make the shape as even as possible (deterministic)."""
    import random as _r
    rr = _r.Random(sum((i + 1) * a for i, a in enumerate(A))); bestL, bs = None, -1
    for k in range(tries):
        L = [1] * (len(A) - 2) if k == 0 else [round(0.6 + rr.random(), 3) for _ in range(len(A) - 2)]
        try: P = from_angles(A, L, check=False)
        except AssertionError: continue
        if P is None: continue
        sd = [math.dist(P[i], P[(i + 1) % len(P)]) for i in range(len(P))]; sc = min(sd) / max(sd)
        if sc > bs: bs, bestL = sc, L
    return bestL
def simple(P):
    n = len(P)
    def cr(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    def X(p1, p2, q1, q2): return cr(p1, p2, q1) * cr(p1, p2, q2) < 0 and cr(q1, q2, p1) * cr(q1, q2, p2) < 0
    for i in range(n):
        for j in range(i + 1, n):
            if j == i + 1 or (i == 0 and j == n - 1): continue
            if X(P[i], P[(i + 1) % n], P[j], P[(j + 1) % n]): return False
    return True
def angd(A, lab=None, miss=None, L=None, right=(), r=None, **o):
    """Polygon diagram from its angles. lab: labels per vertex (default 'A°'); miss: index labelled '?'; right: indices drawn as right angles."""
    P = from_angles(A, L or best(A)); angs = []
    for i, a in enumerate(A):
        if i in right: angs.append({"at": i, "right": True}); continue
        t = "?" if i == miss else (lab[i] if lab else f"{a}°")
        if t is None: continue
        g = {"at": i, "t": t}
        if r: g["r"] = r
        angs.append(g)
    return poly(P, angs=angs, **o)
def angp(A, lab=None, miss=None, L=None, cap=None, right=()):
    d = angd(A, lab, miss, L, right)["poly"]
    if cap: d["cap"] = cap
    return d

CONCEPT = angd([105, 125, 90, 115, 105], miss=4)
P1I = angd([100, 120, 95, 110, 115], miss=4)
P1W = angd([130, 115, 140, 100, 125, 110], miss=5)
ARROW = [40, 30, 260, 30]; P2I = angd(ARROW, miss=2, L=[2, 1])
W5 = [90, 90, 40, 280, 40]; P2W = angd(W5, miss=3, L=[3, 2, 1.3])
P3I = angd([90, 90, 120, 120, 120], lab=[None, None, "x", "x", "x"], right=(0, 1), L=[1.4, 1, 1])
P3W = angd([150, 105, 105, 150, 105, 105], lab=["150°", "x", "x", "150°", "x", "x"])
MIS1 = angd([120, 130, 110, 140, 100, 120], miss=5)
ACT1A = [125, 140, 110, 95, 130, 120]; ACT1 = angd(ACT1A, miss=5)
Q1I = angd([100, 110, 120, 105, 105], lab=["100°", "110°", "120°", "a", "b"])
Q1W = angd([120, 125, 135, 140, 100, 100], lab=["120°", "125°", "135°", "140°", "a", "b"])
Q2I = angd([90, 90, 120, 60], lab=[None, None, "2x", "x"], right=(0, 1), L=[2, 1.2])
Q2W = angd([100, 120, 75, 150, 95], lab=["100°", "120°", "x", "2x", "x + 20"])
Q3I = angd([120, 130, 115, 125, 110, 120], miss=5)
Q3W = angd([95, 105, 115, 120, 105], miss=4)
ACT2A = [100, 120, 70, 140, 110]; ACT2 = angd(ACT2A, lab=["100°", "120°", "x", "2x", "x + 40"])
HOUSE = angd([90, 90, 125, 110, 125], lab=[None, None, "x + 15", "x", "x + 15"], right=(0, 1), L=[1.6, 1.2, 1])

Ld = {
 "id": "U11-L8", "unit": "Year 8 · Angles in polygons", "title": "Finding missing angles in polygons",
 "objectives": [
  {"n": "1", "short": "Missing angles", "head": "Finding a missing angle",
   "text": "I can find a missing interior angle of a polygon, including reflex angles and sets of equal angles.",
   "pos": "Be able to find the missing angle in a polygon", "cycle": "Part 1"},
  {"n": "2", "short": "Statements", "head": "Statements and guesses",
   "text": "I can make statements about two or more missing angles, solve for angles written with x, and judge how good a guess is.",
   "pos": "Be able to make statements about one or more missing angles of polygons; experience guessing angles in polygons and assessing the quality of the guesses", "cycle": "Part 2"}],
 "timing": TIMING("find a missing angle in a polygon", "statements, algebra and guesses"), "pace": PACE,
 "resources": "Exit ticket B slips. Protractors (optional, for checking guesses).",
 "prereq": [
  {"title": "Angle sum", "remind": "(n − 2) × 180°.", "eg": "a pentagon: 540°"},
  {"title": "Solving equations", "remind": "Collect the x terms, then undo.", "eg": "3x + 180 = 360, so x = 60"},
  {"title": "Reflex angles", "remind": "More than 180° and less than 360°.", "eg": "the inside corner of an arrowhead"}],
 "explore": {"title": "guess the missing angle",
  "intro": "A new polygon with one angle hidden. Make a guess, then check it: the panel tells you whether the angles now add up to the angle sum.",
  "prompts": ["Was your first guess too big or too small?", "How can you make a better guess before you check?", "How can you find the angle exactly, with no guessing?", "Is the missing angle acute, obtuse or reflex? How can you tell?"]},
 "keywords": [KW["interior angle"], KW["angle sum"], KW["reflex angle"]],
 "doNow": [
  {"tag": "YESTERDAY · U11 L7 Generalising the sum of interior angles", "q": "A star has 6 points. What is its angle sum?", "a": "1800°"},
  {"tag": "LAST WEEK · U11 L4 Compounding triangles", "q": "How many triangles does a heptagon split into, using diagonals from one vertex?", "a": "5"},
  {"tag": "LAST MONTH · U9 L12 The 'average' Year 8 student", "q": "The mean height of 5 students is 152 cm. A sixth student is 158 cm tall. What is the new mean height?", "a": "153 cm"},
  {"tag": "LAST YEAR · Y7 U12 L8 Enlargements and area", "q": "A square with sides of 3 cm is enlarged by scale factor 2. What is the area of the new square?", "a": "36 cm²"}],
 "work": {"dn0": True, "dn2": True},
 "cycles": [
  {"short": "Missing angles", "title": "Finding a missing angle", "los": "Objective 1", "sectionAnim": "missing",
   "concept": {"title": "Angle sum, take away what you know",
    "points": ["Find the angle sum from the number of sides: (n − 2) × 180.",
               "Add up the angles you know, then subtract from the angle sum.",
               "Check it makes sense: is the missing angle acute, obtuse or reflex in the diagram? In a concave polygon it may be more than 180°."],
    "key": "Missing angle = angle sum − the angles you know.",
    "graph": CONCEPT,
    "notes": "540 − (105 + 125 + 90 + 115) = 540 − 435 = 105°."},
   "pairs": [
    {"change": "more sides.",
     "method": {"title": "One missing angle", "steps": [["Find the angle sum.", "(5 − 2) × 180 = 540"], ["Add the angles you know.", "100 + 120 + 95 + 110 = 425"], ["Subtract.", "540 − 425 = 115°"]]},
     "ido": {"q": "Find the missing angle of the pentagon.", "steps": ["540", "425", "115°"], "graph": P1I},
     "wedo": {"q": "Find the missing angle of the hexagon.", "steps": ["720", "610", "110°"], "graph": P1W}},
    {"change": "a concave polygon.",
     "method": {"title": "A reflex angle", "steps": [["Find the angle sum.", "360"], ["Add the angles you know.", "40 + 30 + 30 = 100"], ["Subtract. It's more than 180°: a reflex angle.", "360 − 100 = 260°"]]},
     "ido": {"q": "Find the reflex angle of the arrowhead.", "steps": ["360", "100", "260°"], "graph": P2I},
     "wedo": {"q": "Find the reflex angle of the concave pentagon.", "steps": ["540", "260", "280°"], "graph": P2W}},
    {"change": "equal angles.",
     "method": {"title": "Equal missing angles", "steps": [["Find the angle sum.", "540"], ["Take off the angles you know.", "540 − 180 = 360"], ["Share between the equal angles.", "360 ÷ 3 = 120°"]]},
     "ido": {"q": "The pentagon has two right angles and three equal angles, x. Find x.", "steps": ["540", "360", "x = 120°"], "graph": P3I},
     "wedo": {"q": "The hexagon has two angles of 150° and four equal angles, x. Find x.", "steps": ["720", "420", "x = 105°"], "graph": P3W}}],
   "cloze": {"text": "To find a missing angle, work out the angle {sum}, then {subtract} the angles you know. If several missing angles are equal, {divide} what's left between them. In a concave polygon, the missing angle may be {reflex}.",
             "extra": ["multiply", "acute", "exterior"]},
   "mcqs": [
    {"q": "A quadrilateral has angles 80°, 95° and 105°. What is the fourth angle?", "opts": ["80°", "100°", "180°", "260°"], "ans": "A",
     "why": ["✓ 360 − 280", "a guess", "Used 180 + 280? No: 460 − 280", "Used 540"], "notes": ""},
    {"q": "A hexagon has five angles that add up to 620°. What is the sixth angle?", "opts": ["100°", "80°", "260°", "180°"], "ans": "A",
     "why": ["✓ 720 − 620", "Used 700", "Used 880", "Used 800"], "notes": ""}],
   "miscons": [
    {"who": "Zoe", "task": "Find the missing angle of the hexagon.",
     "lines": ["angle sum = 6 × 180 = 1080", "120 + 130 + 110 + 140 + 100 = 600", "1080 − 600 = 480°"], "wrong": 0,
     "why": "The angle sum of a hexagon is (6 − 2) × 180 = 720°, not 6 × 180. A hexagon splits into 4 internal triangles, not 6. An answer of 480° should also look wrong: it's more than a full turn.",
     "fix": ["angle sum = (6 − 2) × 180 = 720", "120 + 130 + 110 + 140 + 100 = 600", "720 − 600 = 120°"],
     "graph": MIS1, "notes": "Sense check: an interior angle can't be more than 360°."}],
   "activity": {"title": "Finding a missing angle", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What is the angle sum of the hexagon?", "a": "720°"},
       {"q": "Use the diagram. What do the five angles you know add up to?", "a": "600°"},
       {"q": "Use the diagram. Find the missing angle.", "a": "120°"}],
     "yellow": [
       {"q": "A pentagon has angles 108°, 96°, 130° and 88°. Find the fifth angle.", "a": "118°"},
       {"q": "A concave quadrilateral has angles 25°, 35° and 40°. Find its reflex angle.", "a": "260°"},
       {"q": "A pentagon has two right angles and three equal angles. Find one of the equal angles.", "a": "120°"}],
     "red": [
       {"q": "A hexagon has two angles of 130° and four equal angles. Find one of the equal angles.", "a": "115°"},
       {"q": "An octagon has seven angles of 140°. Find the eighth angle.", "a": "100°"},
       {"q": "Six of the angles of a heptagon add up to 760°. Find the seventh angle.", "a": "140°"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "A pentagon has angles 90°, 100°, 110° and 120°. What is the fifth angle?", "opts": ["120°", "300°", "60°", "140°"], "ans": "A", "fs": "26",
    "why": ["✓ 540 − 420", "Used 720: a hexagon's angle sum", "Used 480", "a guess"], "notes": "B: wrong angle sum."}},
  {"short": "Statements", "title": "Statements and guesses", "los": "Objective 2", "sectionAnim": "algebra",
   "concept": {"title": "More than one missing angle",
    "points": ["Two missing angles: you may not find each one, but you can find their total. If they're equal, halve it.",
               "Angles written with x: add them all up, set equal to the angle sum, and solve.",
               "To check a guess, add it to the angles you know. Too big a total means the guess is too big, and by how much."],
    "key": "Everything adds up to the angle sum: use that to write an equation, find a total, or test a guess.",
    "graph": ACT2,
    "notes": "x + 2x + x + 40 + 100 + 120 = 540, so 4x + 260 = 540 and x = 70."},
   "pairs": [
    {"change": "two missing angles.",
     "method": {"title": "Two missing angles", "steps": [["Find the angle sum.", "540"], ["Take off the angles you know: that's a + b.", "a + b = 540 − 330 = 210"], ["If a = b, halve it.", "105° each"]]},
     "ido": {"q": "In the pentagon, a and b are equal. Find a.", "steps": ["540", "a + b = 210", "a = 105°"], "graph": Q1I},
     "wedo": {"q": "In the hexagon, a and b are equal. Find a.", "steps": ["720", "a + b = 200", "a = 100°"], "graph": Q1W}},
    {"change": "angles written with x.",
     "method": {"title": "Angles with x", "steps": [["Add all the angles and set equal to the angle sum.", "x + 2x + 90 + 90 = 360"], ["Simplify.", "3x + 180 = 360"], ["Solve.", "3x = 180, x = 60°"]]},
     "ido": {"q": "Find x in the quadrilateral.", "steps": ["x + 2x + 180 = 360", "3x = 180", "x = 60°"], "graph": Q2I},
     "wedo": {"q": "Find x in the pentagon.", "steps": ["4x + 240 = 540", "4x = 300", "x = 75°"], "graph": Q2W}},
    {"change": "checking a guess.",
     "method": {"title": "How good is the guess?", "steps": [["Add the guess to the angles you know.", "600 + 130 = 730"], ["Compare with the angle sum.", "730 > 720: too big by 10"], ["Correct it.", "130 − 10 = 120°"]]},
     "ido": {"q": "Ali guesses the missing angle of the hexagon is 130°. How good is his guess?", "steps": ["730", "too big by 10°", "120°"], "graph": Q3I},
     "wedo": {"q": "Bea guesses the missing angle of the pentagon is 100°. How good is her guess?", "steps": ["535", "too small by 5°", "105°"], "graph": Q3W}}],
   "cloze": {"text": "All the angles add up to the angle {sum}. With angles written with x, this gives an {equation}. If two missing angles are equal, find their {total} and halve it. A guess that makes the total too big is too {big} by the same amount.",
             "extra": ["product", "small", "diagonal"]},
   "mcqs": [
    {"q": "A pentagon has angles 100°, 110° and 120°. The other two angles are equal. What is each one?", "opts": ["105°", "210°", "70°", "120°"], "ans": "A",
     "why": ["✓ 210 ÷ 2", "Didn't halve", "Used 360", "a guess"], "notes": ""},
    {"q": "A quadrilateral has angles x, 3x, 100° and 100°. What is x?", "opts": ["40°", "160°", "120°", "90°"], "ans": "A",
     "why": ["✓ 4x = 160", "That's 4x", "That's 3x", "a guess"], "notes": ""}],
   "miscons": [
    {"who": "Omar", "task": "Find x in the quadrilateral.",
     "lines": ["x + 2x + 90 + 90 = 360", "2x + 180 = 360", "so x = 90°"], "wrong": 1,
     "why": "x + 2x is 3x, not 2x: there is one x and two more x's. Check: if x = 90, the angles would be 90, 180, 90 and 90, and 180° isn't a corner.",
     "fix": ["x + 2x + 90 + 90 = 360", "3x + 180 = 360", "3x = 180, so x = 60°"],
     "graph": Q2I, "notes": "Check by putting the answer back in: 60 + 120 + 90 + 90 = 360 ✓."}],
   "activity": {"title": "Statements and guesses", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What do the two angles without x add up to?", "a": "220°"},
       {"q": "Use the diagram. How many x's are there altogether?", "a": "4"},
       {"q": "Use the diagram. Find x.", "a": "70°"}],
     "yellow": [
       {"q": "Use the diagram. Find the largest angle of the pentagon.", "a": "140°"},
       {"q": "A hexagon has angles 110°, 130°, 140° and 150°. The other two angles are equal. Find one of them.", "a": "95°"},
       {"q": "A quadrilateral has angles x, 3x, 70° and 90°. Find x.", "a": "50°"}],
     "red": [
       {"q": "Kai guesses the missing angle of a pentagon is 110°. The other four angles add up to 420°. By how much is his guess wrong?", "a": "10°"},
       {"q": "A pentagon's angles are x, x, 2x, 2x and 3x. Find x.", "a": "60°"},
       {"q": "Two missing angles of a hexagon add up to 250°. One of them is 70° bigger than the other. Find the bigger angle.", "a": "160°"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The flower bed",
    "context": "A flower bed is a pentagon with two right angles. Its other three angles are x, x + 15 and x + 15.",
    "question": "(a) What do the three angles that aren't right angles add up to? (b) Find x. (c) Find the largest angle of the flower bed.",
    "think": ["Angle sum, then take off the right angles.", "3x + 30 = that total.", "Compare x with x + 15 and 90."],
    "graph": HOUSE,
    "answer": ["(a) 540 − 180 = 360°.", "(b) 3x + 30 = 360, so x = 110°.", "(c) 125°."],
    "notes": "Check: 90 + 90 + 125 + 110 + 125 = 540 ✓."},
   "hinge": {"q": "A quadrilateral has angles x, 2x, 3x and 60°. What is x?", "opts": ["50°", "60°", "100°", "150°"], "ans": "A", "fs": "26",
    "why": ["✓ 6x = 300", "360 ÷ 6: forgot the 60°", "That's 2x", "That's 3x"], "notes": "B: left out the 60° angle."}}],
 "tiered": {
  "bronze": [["LO1", "Shapes 1: find the missing angle in each shape.", "A 75°, B 115°, C 120°, D 250°"],
             ["LO1", "A quadrilateral has angles 85°, 95° and 100°. Find the fourth angle.", "80°"],
             ["LO2", "Shapes 2: find x in each shape.", "A 40°, B 120°, C 110°, D 88°"],
             ["LO1", "A pentagon has four angles of 100°. Find the fifth angle.", "140°"],
             ["LO2", "A quadrilateral has angles of 100° and 80°. The other two are equal. Find one of them.", "90°"]],
  "silver": [["LO1", "Six of the angles of a heptagon add up to 780°. Find the seventh.", "120°"],
             ["LO1", "An arrowhead has angles of 25°, 30° and 25°. Find its reflex angle.", "280°"],
             ["LO2", "A pentagon has angles x, 2x, 3x, 90° and 90°. Find x.", "60°"],
             ["LO2", "Sam guesses the missing angle of a hexagon is 125°. The other five add up to 610°. Is the guess too big or too small, and by how much?", "Too big by 15°"],
             ["LO1", "An octagon has six angles of 130°. The other two are equal. Find one of them.", "150°"]],
  "gold": [["LO1", "A shape is said to be a decagon with nine angles of 140°. What would the tenth angle be? What does that tell you?", "180°: not a corner, so it isn't a decagon"],
           ["LO2", "A hexagon's angles are x, x + 10, x + 20, x + 30, x + 40 and x + 50. Find the largest angle.", "145°"],
           ["LO2", "Two missing angles of a pentagon add up to 250°. One is 40° bigger than the other. Find both.", "105° and 145°"],
           ["LO1", "A pentagon has three right angles. The other two are equal. Find them. Is the pentagon concave?", "135° each; no"],
           ["LO2", "Every angle of a polygon is 150°. How many sides does it have?", "12"]]},
 "exitA": [{"q": "A pentagon has angles 95°, 110°, 120° and 105°. Find the fifth angle.", "a": "110°"},
           {"q": "A quadrilateral has angles x, 2x, 100° and 80°. Find x.", "a": "60°"}],
 "exitB": [{"q": "A hexagon has angles 115°, 130°, 125°, 110° and 120°. Find the sixth angle.", "a": "120°"},
           {"q": "A quadrilateral has angles x, 3x, 110° and 90°. Find x.", "a": "40°"}],
 "plenary": {"q": "How can you check that a missing angle you've found is sensible?",
   "follow": "Next lesson: exterior angles.",
   "graph": polys([angp([105, 125, 90, 115, 105], miss=4, cap="540 − 435"), angp(ARROW, miss=2, L=[2, 1], cap="360 − 100")], cols=2, pa=1.2),
   "notes": "Add it back in: do all the angles make the angle sum? Does its size match the diagram?"},
}
save(Ld, "u11-l8")
