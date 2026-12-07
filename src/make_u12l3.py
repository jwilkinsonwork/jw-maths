# Builds u12-l3.json: Year 8 Unit 12 Lesson 3, Bearings and polar grids
import sys; sys.path.insert(0, "/home/claude/web/u12lib")
from common import *
from kw import KW

O = [0, 0]
def pg(points, step=30, rings=5, lines=(), shape=False, bears_=()):
    """Polar grid centred on O. points: [(name, bearing, distance)]; shape: join the points in order."""
    pts = [P("O", O, lp=215, dot=True, ls=0.75)] + [P(n, go(O, b, d), lp=b) for n, b, d in points]
    ln = [{"a": a, "b": b, "dash": dsh} for a, b, dsh in lines]
    if shape: ln += [{"a": points[i][0], "b": points[(i + 1) % len(points)][0], "c": "#3E7BFA", "w": 1.3} for i in range(len(points))]
    return bear(grid={"kind": "polar", "rings": rings, "step": step, "labelEvery": max(step, 30), "ringLabels": True}, pts=pts, lines=ln, bears=[{"at": "O", "to": t, "t": lab} for t, lab in bears_], aspect=1.0, pad=2.1)

ACT1 = pg([("A", 60, 3), ("B", 150, 4), ("C", 210, 2), ("D", 300, 4), ("E", 90, 1)])
KITE = pg([("A", 0, 4), ("B", 90, 2), ("C", 180, 1), ("D", 270, 2)], shape=True)

Ld = {
 "id": "U12-L3", "unit": "Year 8 · Bearings", "title": "Bearings and polar grids",
 "objectives": [
  {"n": "1", "short": "Polar grids", "head": "Positions on a polar grid",
   "text": "I can read and give a position as a distance and a bearing from the centre of a polar grid.",
   "pos": "Understand that a position can be described by a bearing and distance; be able to identify exact bearings from polar grids", "cycle": "Part 1"},
  {"n": "2", "short": "Shapes", "head": "Making shapes with bearings",
   "text": "I can describe and complete quadrilaterals whose corners are given by bearings and distances.",
   "pos": "Experience creating and describing quadrilaterals using bearings", "cycle": "Part 2"}],
 "timing": TIMING("read positions on polar grids", "make and describe shapes"), "pace": PACE,
 "resources": "Polar grid paper. Exit ticket B slips.",
 "prereq": [
  {"title": "Bearings", "remind": "Clockwise from north, three figures.", "eg": "east is 090°"},
  {"title": "Quadrilaterals", "remind": "Square, rectangle, rhombus, kite, parallelogram, trapezium.", "eg": "a kite has two pairs of equal sides next to each other"},
  {"title": "Diagonals", "remind": "A square's diagonals are equal and cross at right angles.", "eg": "a rhombus's diagonals cross at right angles"}],
 "explore": {"title": "plot points",
  "intro": "Choose a bearing and a distance, then add the point. Add four points to make a quadrilateral.",
  "prompts": ["Which bearings and distances make a square?", "What changes if one distance is different?", "How do you make a kite?", "Can you make a rectangle that isn't a square?"]},
 "keywords": [KW["polar grid"], KW["distance"], KW["bearing"]],
 "doNow": [
  {"tag": "YESTERDAY · U12 L2 Bearings and the Cartesian plane", "q": "A is at (0, 0) and B is at (−4, −4). What is the bearing of B from A?", "a": "225°"},
  {"tag": "LAST WEEK · U11 L11 Interior and exterior angles", "q": "A regular pentagon and a square share a side. Find the angle outside both at a shared corner.", "a": "162°"},
  {"tag": "LAST MONTH · U10 L7 Correlation and causation", "q": "Ice cream sales and sunburn cases have a strong positive correlation. What is the most likely reason?", "a": "Hot, sunny weather causes both"},
  {"tag": "LAST YEAR · Y7 U13 L7 Lowest common multiple", "q": "What is the lowest common multiple of 6 and 8?", "a": "24"}],
 "work": {"dn1": True},
 "cycles": [
  {"short": "Polar grids", "title": "Positions on a polar grid", "los": "Objective 1", "sectionAnim": "plot",
   "concept": {"title": "A distance and a bearing",
    "points": ["A polar grid has circles round a centre O and straight lines out from O at equal angles.",
               "The line a point is on gives its bearing from O. The circle it is on gives its distance from O.",
               "Together they describe the position exactly: \"3 units from O on a bearing of 060°\"."],
    "key": "Position = distance + bearing from the centre.",
    "graph": ACT1,
    "notes": "A is 3 units from O on a bearing of 060°."},
   "pairs": [
    {"change": "reading a position.",
     "method": {"title": "Read a position", "steps": [["Follow the line from O through the point.", "the 060° line"], ["Count the circles out from O.", "3"], ["Write the position.", "3 units on 060°"]]},
     "ido": {"q": "Describe the position of P from O.", "steps": ["060°", "3", "3 units on 060°"], "graph": pg([("P", 60, 3)])},
     "wedo": {"q": "Describe the position of Q from O.", "steps": ["210°", "4", "4 units on 210°"], "graph": pg([("Q", 210, 4)])}},
    {"change": "a finer grid.",
     "method": {"title": "Lines every 15°", "steps": [["How far apart are the lines?", "15°"], ["Count the lines clockwise from north.", "7 lines: 7 × 15"], ["Position.", "2 units on 105°"]]},
     "ido": {"q": "The lines are 15° apart. Describe the position of P from O.", "steps": ["15°", "105°", "2 units on 105°"], "graph": pg([("P", 105, 2)], step=15)},
     "wedo": {"q": "The lines are 15° apart. Describe the position of Q from O.", "steps": ["15°", "285°", "5 units on 285°"], "graph": pg([("Q", 285, 5)], step=15)}},
    {"change": "between the lines.",
     "method": {"title": "Halfway between lines", "steps": [["The lines either side.", "060° and 090°"], ["Halfway between them.", "(60 + 90) ÷ 2"], ["Bearing.", "075°"]]},
     "ido": {"q": "P is halfway between two lines, 3 units from O. Find its bearing from O.", "steps": ["060°, 090°", "halfway", "075°"], "graph": pg([("P", 75, 3)])},
     "wedo": {"q": "Q is halfway between two lines, 4 units from O. Find its bearing from O.", "steps": ["300°, 330°", "halfway", "315°"], "graph": pg([("Q", 315, 4)])}}],
   "cloze": {"text": "On a polar grid, the {line} a point is on gives its bearing from O, and the {circle} it is on gives its distance. A {distance} and a bearing together describe a position {exactly}.",
             "extra": ["roughly", "square", "angle sum"]},
   "mcqs": [
    {"q": "P is on the third circle, on the 240° line. How is P described?", "opts": ["3 units on a bearing of 240°", "240 units on a bearing of 003°", "3 units on a bearing of 120°", "2 units on a bearing of 240°"], "ans": "A",
     "why": ["✓ Distance and bearing", "Swapped", "a guess", "Miscounted the circles"], "notes": ""},
    {"q": "The lines on a polar grid are 20° apart. What is the bearing of the 5th line clockwise from north (not counting north)?", "opts": ["100°", "080°", "120°", "025°"], "ans": "A",
     "why": ["✓ 5 × 20", "Counted 4", "Counted 6", "Added"], "notes": ""}],
   "miscons": [
    {"who": "Leah", "task": "Describe the position of P from O.",
     "lines": ["P is on the 3rd circle", "the line is 2 lines after 030°", "so P is 3 units on 032°"], "wrong": 2,
     "why": "The lines are 30° apart, so 2 lines after 030° is 030 + 2 × 30 = 090°. Count in steps of the gap between the lines, not in ones.",
     "fix": ["P is on the 3rd circle", "2 lines after 030°: 30 + 60", "so P is 3 units on 090°"],
     "graph": pg([("P", 90, 3)]), "notes": "Check the gap between the lines first."}],
   "activity": {"title": "Positions on a polar grid", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What is the bearing of A from O?", "a": "060°"},
       {"q": "Use the diagram. How many units is A from O?", "a": "3"},
       {"q": "Use the diagram. What is the bearing of C from O?", "a": "210°"}],
     "yellow": [
       {"q": "Use the diagram. What is the bearing of D from O?", "a": "300°"},
       {"q": "A point is 3 units from O, halfway between the 030° and 060° lines. What is its bearing from O?", "a": "045°"},
       {"q": "On a polar grid with lines every 15°, a point is on the 7th line clockwise from north. What is its bearing from O?", "a": "105°"}],
     "red": [
       {"q": "P and Q are both 3 units from O, on bearings 040° and 220°. What is the bearing of Q from P?", "a": "220°"},
       {"q": "A is 5 units from O on a bearing of 090°. B is 5 units from O on a bearing of 270°. How far apart are A and B?", "a": "10"},
       {"q": "On a grid with lines every 12°, a point is on the 13th line clockwise from north. What is its bearing?", "a": "156°"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "The lines are 15° apart. P is on the 2nd circle, 5 lines clockwise from the 090° line. How is P described?", "opts": ["2 units on a bearing of 165°", "2 units on a bearing of 095°", "5 units on a bearing of 165°", "2 units on a bearing of 075°"], "ans": "A", "fs": "22",
    "why": ["✓ 90 + 5 × 15", "Counted in ones", "Swapped circles and lines", "Subtracted"], "notes": ""}},
  {"short": "Shapes", "title": "Making shapes with bearings", "los": "Objective 2", "sectionAnim": "shape",
   "concept": {"title": "Corners from bearings and distances",
    "points": ["Each corner of a shape can be given as a distance and a bearing from O.",
               "If O is where the diagonals cross: equal distances on bearings 90° apart make a square; equal distances with opposite corners 180° apart make a rectangle.",
               "If opposite corners are 180° apart and each opposite pair is the same distance from O, it's a parallelogram. If the diagonals also cross at right angles, it's a rhombus."],
    "key": "Look at the bearings (angles between the diagonals) and the distances (lengths of the half-diagonals).",
    "graph": KITE,
    "notes": "A 4 on 000°, B 2 on 090°, C 1 on 180°, D 2 on 270°: a kite."},
   "pairs": [
    {"change": "describing a shape.",
     "method": {"title": "Name the shape", "steps": [["Plot each corner.", "all 3 units from O"], ["Angles between the diagonals.", "90° apart"], ["Name it.", "a square"]]},
     "ido": {"q": "A, B, C and D are 3 units from O on bearings 000°, 090°, 180° and 270°. What shape is ABCD?", "steps": ["equal distances", "90° apart", "square"], "graph": pg([("A", 0, 3), ("B", 90, 3), ("C", 180, 3), ("D", 270, 3)], shape=True)},
     "wedo": {"q": "A, B, C and D are 4 units from O on bearings 030°, 150°, 210° and 330°. What shape is ABCD?", "steps": ["equal distances", "not 90° apart", "rectangle"], "graph": pg([("A", 30, 4), ("B", 150, 4), ("C", 210, 4), ("D", 330, 4)], shape=True)}},
    {"change": "a missing corner.",
     "method": {"title": "Complete the shape", "steps": [["What does the shape need?", "a rhombus: D opposite B"], ["Opposite B through O.", "090 + 180 = 270°"], ["Same distance as B.", "2 units on 270°"]]},
     "ido": {"q": "A is 4 units on 000°, B is 2 units on 090° and C is 4 units on 180°. Find D so that ABCD is a rhombus.", "steps": ["opposite B", "270°", "2 units on 270°"], "graph": pg([("A", 0, 4), ("B", 90, 2), ("C", 180, 4)])},
     "wedo": {"q": "A, B and C are 3 units from O on 045°, 135° and 225°. Find D so that ABCD is a square.", "steps": ["opposite B", "315°", "3 units on 315°"], "graph": pg([("A", 45, 3), ("B", 135, 3), ("C", 225, 3)])}},
    {"change": "the bearing between corners.",
     "method": {"title": "Bearing from corner to corner", "steps": [["Are the two points on a straight line through O?", "000° and 180°: yes"], ["Which way do you go from P to Q?", "straight down through O"], ["Bearing of Q from P.", "180°"]]},
     "ido": {"q": "P is 3 units from O on 000°. Q is 3 units from O on 180°. What is the bearing of Q from P?", "steps": ["yes", "down", "180°"], "graph": pg([("P", 0, 3), ("Q", 180, 3)], lines=[("P", "Q", True)])},
     "wedo": {"q": "P is 2 units from O on 090°. Q is 4 units from O on 270°. What is the bearing of Q from P?", "steps": ["yes", "left through O", "270°"], "graph": pg([("P", 90, 2), ("Q", 270, 4)], lines=[("P", "Q", True)])}}],
   "cloze": {"text": "Four corners the same distance from O on bearings {90}° apart make a square. Opposite corners on bearings {180}° apart lie on a straight line through O. If all four corners are the {same} distance from O, the diagonals are equal, as in a {rectangle}.",
             "extra": ["45", "kite", "different"]},
   "mcqs": [
    {"q": "A, B, C and D are 3 units from O on bearings 000°, 090°, 180° and 270°. What shape is ABCD?", "opts": ["Square", "Rectangle that isn't a square", "Kite", "Trapezium"], "ans": "A",
     "why": ["✓ Equal diagonals at right angles", "Diagonals cross at 90°", "All four distances are equal", "No"], "notes": ""},
    {"q": "P is 2 units on 060° and Q is 2 units on 240°. What is the bearing of Q from P?", "opts": ["240°", "060°", "180°", "300°"], "ans": "A",
     "why": ["✓ Straight through O", "That's P from Q", "a guess", "a guess"], "notes": ""}],
   "miscons": [
    {"who": "Sami", "task": "A, B, C and D are 4 units from O on bearings 030°, 150°, 210° and 330°. What shape is ABCD?",
     "lines": ["all four corners are 4 units from O", "so all the sides are equal", "so ABCD is a square"], "wrong": 1,
     "why": "Equal distances from O make the diagonals equal, not the sides. The diagonals cross at 60° and 120°, not 90°, so the sides aren't all equal: it's a rectangle.",
     "fix": ["all four corners are 4 units from O", "so the diagonals are equal (8 units)", "they don't cross at 90°: a rectangle"],
     "graph": pg([("A", 30, 4), ("B", 150, 4), ("C", 210, 4), ("D", 330, 4)], shape=True), "notes": "Equal distances from O ≠ equal sides."}],
   "activity": {"title": "Making shapes with bearings", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What is the bearing of D from O?", "a": "270°"},
       {"q": "Use the diagram. How many of the corners are 2 units from O?", "a": "2"},
       {"q": "Use the diagram. What shape is ABCD?", "a": "Kite"}],
     "yellow": [
       {"q": "A square has corners 3 units from O on bearings 000°, 090°, 180° and what?", "a": "270°"},
       {"q": "A rectangle has corners 4 units from O on bearings 030°, 150°, 210° and what?", "a": "330°"},
       {"q": "ABCD has corners on bearings 000°, 090°, 180° and 270° from O, at distances 4, 2, 4 and 2. What shape is it?", "a": "Rhombus"}],
     "red": [
       {"q": "P is 3 units from O on 090°. Q is 3 units from O on 270°. What is the bearing of Q from P?", "a": "270°"},
       {"q": "A kite has corners A (5 units on 000°), B (2 units on 090°) and C (1 unit on 180°). D completes the kite. How far is D from O?", "a": "2"},
       {"q": "A, B and C are all 4 units from O, on bearings 000°, 120° and 240°. What shape is ABC?", "a": "Equilateral triangle"}]},
    "graph": {"tier": "green", **KITE}},
   "problem": {"title": "The lighthouse",
    "context": "A lighthouse is at O. Boat A is 6 km from O on a bearing of 040°. Boat B is 6 km from O on a bearing of 220°. Boat C is 6 km from O on a bearing of 130°.",
    "question": "(a) What is the bearing of B from A? (b) How far apart are A and B? (c) What is the angle AOC?",
    "think": ["040 and 220 are 180° apart.", "Straight through O.", "130 − 40."],
    "graph": pg([("A", 40, 6), ("B", 220, 6), ("C", 130, 6)], step=10, rings=6, lines=[("A", "B", True), ("O", "C", True)]),
    "answer": ["(a) 220°: straight through O.", "(b) 6 + 6 = 12 km.", "(c) 130 − 40 = 90°."],
    "notes": "A, O and B are on one straight line."},
   "hinge": {"q": "Four corners are 4 units from O on bearings 040°, 140°, 220° and 320°. What shape do they make?", "opts": ["Rectangle", "Square", "Kite", "Rhombus"], "ans": "A", "fs": "26",
    "why": ["✓ Equal diagonals, not at 90°", "040° to 140° is 100°, not 90°", "All four distances are equal", "Diagonals don't cross at 90°"], "notes": ""}}],
 "tiered": {
  "bronze": [["LO1", "Grids A–D: describe the position of P from O in each grid.", "A 2 on 030°, B 4 on 135°, C 3 on 240°, D 4 on 330°"],
             ["LO1", "On a grid with lines every 30°, what is the bearing of the 4th line clockwise from north?", "120°"],
             ["LO2", "Grids E–H: name each quadrilateral.", "E square, F rectangle, G rhombus, H kite"],
             ["LO2", "A square has corners 5 units from O on 000°, 090° and 180°. Where is the fourth corner?", "5 units on 270°"],
             ["LO1", "P is halfway between the 120° and 150° lines. What is its bearing from O?", "135°"]],
  "silver": [["LO1", "On a grid with lines every 15°, P is on the 17th line clockwise from north. What is its bearing?", "255°"],
             ["LO2", "Corners on bearings 020°, 110°, 200°, 290°, all 3 units from O. What shape?", "Square"],
             ["LO2", "Corners on 000°, 090°, 180°, 270° at 5, 3, 5, 3 units. What shape?", "Rhombus"],
             ["LO2", "P is 4 units on 135°, Q is 1 unit on 315°. Bearing of Q from P?", "315°"],
             ["LO2", "Give four positions that make a rectangle that isn't a square.", "e.g. 4 units on 030°, 150°, 210°, 330°"]],
  "gold": [["LO2", "A, B, C, D are on 000°, 090°, 180°, 270° at 4, 2, 1, 2 units. What shape? Explain.", "Kite: AC is a line of symmetry"],
           ["LO2", "Where would a fourth point go to make ABCD a parallelogram: A 3 on 000°, B 2 on 060°, C 3 on 180°?", "2 units on 240°"],
           ["LO1", "Why does a position need both a distance and a bearing?", "A bearing alone gives a line, not a point"],
           ["LO2", "P is 3 units on 000° and Q is 3 units on 090°. Estimate the bearing of Q from P.", "135°"],
           ["LO2", "Five points 2 units from O on bearings 72° apart. What shape?", "Regular pentagon"]]},
 "exitA": [{"q": "P is on the 3rd circle of a polar grid, on the 120° line. Give its bearing from O.", "a": "120°"},
           {"q": "A square has corners 4 units from O on bearings 000°, 090° and 180°. What is the bearing of the fourth corner?", "a": "270°"}],
 "exitB": [{"q": "P is on the 2nd circle of a polar grid, on the 300° line. Give its bearing from O.", "a": "300°"},
           {"q": "A rectangle has corners 3 units from O on bearings 030°, 150° and 210°. What is the bearing of the fourth corner?", "a": "330°"}],
 "plenary": {"q": "Why do you need both a distance and a bearing to describe a position?",
   "follow": "Next lesson: journeys with bearings and distances.",
   "graph": ACT1,
   "notes": "A bearing gives a direction (a line); the distance picks one point on it."},
}
save(Ld, "u12-l3")
