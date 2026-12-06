# Builds u11-l1.json: Year 8 Unit 11 Lesson 1, Polygons
import sys; sys.path.insert(0, "/home/claude/web/u11lib")
from common import *
from kw import KW

TRI = [[0, 0], [4, 0], [1.5, 3]]
BLOB = "M10 70 Q20 10 60 15 Q100 25 85 70 Q50 95 10 70 Z"
SEMI = "M10 70 A40 40 0 0 1 90 70 Z"
OPEN = [[0, 0], [3, 0], [4, 2], [2, 4], [0, 3]]
CHEV = [[0, 0], [2, 1.5], [4, 0], [4, 2], [2, 3.5], [0, 2]]
BOW = [[0, 0], [3, 0], [0, 2], [3, 2]]
QUAD = [[0, 0], [4, 0.5], [3.5, 3], [0.5, 2.5]]
RHOM = [[0, 0], [3, 0], [4.5, 2.598], [1.5, 2.598]]
ARROW = [[0, 0], [2, 1], [4, 0], [2, 3]]
RECT = [[0, 0], [4, 0], [4, 2], [0, 2]]
LSH = [[0, 0], [3, 0], [3, 1], [1, 1], [1, 3], [0, 3]]
PENT = [[0, 0], [4, 0], [5, 2], [2.5, 4], [0, 2.5]]
HEX6 = [[0, 0], [3, -0.5], [5, 1.5], [4.5, 4], [1.5, 4.5], [-0.5, 2.5]]
OCT8 = [[0, 0], [2, -0.6], [4, 0], [5, 2], [4.4, 4], [2.4, 4.8], [0.4, 4.2], [-0.6, 2]]
C = lambda: pp([], curve=BLOB)

ACT1 = polys([pp(TRI), {"curve": BLOB}, pp(OPEN, open=True), pp(CHEV), pp(BOW), pp(reg(5)), {"curve": SEMI}, pp(QUAD)], cols=4)
ACT2 = polys([pp(reg(4)), pp(RHOM), pp(ARROW), pp(reg(6)), pp(RECT), pp(LSH), pp(reg(3)), pp(PENT)], cols=4)
SET1 = polys([pp(reg(4)), {"curve": BLOB}, pp(PENT), pp(BOW)], cols=2, pa=1.45)
SET2 = polys([pp(reg(6)), pp(OPEN, open=True), pp(TRI), pp(CHEV)], cols=2, pa=1.45)
LT = [[0, 0], [2, 0], [2, 1], [1, 1], [1, 3], [0, 3]]
TET = poly(LT, extra=[{"a": [0, 1], "b": [1, 1], "dash": True}, {"a": [0, 2], "b": [1, 2], "dash": True}, {"a": [1, 0], "b": [1, 1], "dash": True}], aspect=1.1)

Ld = {
 "id": "U11-L1", "unit": "Year 8 · Angles in polygons", "title": "Polygons",
 "objectives": [
  {"n": "1", "short": "What is a polygon?", "head": "What is a polygon?",
   "text": "I can decide whether a shape is a polygon, and name polygons by their number of sides.",
   "pos": "Be able to identify examples of polygons; be able to use basic terminology related to angles and polygons", "cycle": "Part 1"},
  {"n": "2", "short": "Describe and sort", "head": "Describe and sort polygons",
   "text": "I can describe polygons as regular or irregular and convex or concave, and count the diagonals from one vertex.",
   "pos": "Use terminology related to angles and polygons; experience comparing and sorting different polygons", "cycle": "Part 2"}],
 "timing": TIMING("decide what is and isn't a polygon, and name polygons", "describe and sort polygons"), "pace": PACE,
 "resources": "Exit ticket B slips. Rulers.",
 "prereq": [
  {"title": "Types of angle", "remind": "Acute < 90°, right = 90°, obtuse between 90° and 180°, reflex between 180° and 360°.", "eg": "200° is reflex"},
  {"title": "Shape names", "remind": "Triangle 3, quadrilateral 4, pentagon 5, hexagon 6 sides.", "eg": "a square is a quadrilateral"},
  {"title": "Perimeter", "remind": "The distance all the way round a shape.", "eg": "a square of side 5 cm: 20 cm"}],
 "explore": {"title": "polygon builder",
  "intro": "Tap the dots to make the corners of a shape, then press Close. The panel tells you what you've made.",
  "prompts": ["Make a hexagon. Can you make one that's concave?", "Can you make a shape whose sides cross? Is it still a polygon?", "Make a pentagon with exactly two reflex angles.", "How many diagonals can you draw from one vertex of your shape?"]},
 "keywords": [KW["polygon"], KW["vertex"], KW["diagonal"], KW["regular polygon"], KW["concave"]],
 "doNow": [
  {"tag": "YESTERDAY · U10 L8 Tabulating bivariate data", "q": "In a two-way table, a row reads 14, ? and 9, with a row total of 35. Find the missing value.", "a": "12"},
  {"tag": "LAST WEEK · U10 L5 Using the line of best fit", "q": "A line of best fit goes through (0, 20) and (10, 70). Estimate y when x = 4.", "a": "40"},
  {"tag": "LAST MONTH · U9 L5 The mean", "q": "Find the mean of 4, 7, 9 and 12.", "a": "8"},
  {"tag": "LAST YEAR · Y7 U12 L1 Translation", "q": "The point (2, 3) is translated by 4 right and 1 down. Where does it end up?", "a": "(6, 2)"}],
 "work": {"dn2": True, "dn3": True},
 "cycles": [
  {"short": "What is a polygon?", "title": "What is a polygon?", "los": "Objective 1", "sectionAnim": "ispoly",
   "concept": {"title": "Polygons: closed, straight, not crossing",
    "points": ["A polygon is a flat, closed shape made only of straight sides.",
               "The sides meet only at the vertices: they don't cross each other.",
               "Polygons are named by their number of sides: triangle 3, quadrilateral 4, pentagon 5, hexagon 6, heptagon 7, octagon 8, nonagon 9, decagon 10."],
    "key": "Closed, straight sides, no crossing: it's a polygon.",
    "graph": polys([pp(TRI, cap="polygon"), {"curve": BLOB, "cap": "curved"}, pp(OPEN, open=True, cap="not closed"), pp(BOW, cap="sides cross")], cols=4),
    "notes": "Only A is a polygon. Ask which rule each of B, C and D breaks."},
   "pairs": [
    {"change": "a different set of shapes.",
     "method": {"title": "Is it a polygon?", "steps": [["Are all the sides straight?", "B is curved: out"], ["Is it closed, with no sides crossing?", "D's sides cross: out"], ["Count what's left.", "A and C: 2"]]},
     "ido": {"q": "How many of these shapes are polygons?", "steps": ["B out", "D out", "2"], "graph": SET1},
     "wedo": {"q": "How many of these shapes are polygons?", "steps": ["all straight", "B is open: out", "3"], "graph": SET2}},
    {"change": "a different number of sides.",
     "method": {"title": "Name a polygon", "steps": [["Count the sides (or the vertices: it's the same number).", "6"], ["Match the number to its name.", "6: hexagon"], ["It doesn't need to look regular.", "still a hexagon"]]},
     "ido": {"q": "What is this polygon called?", "steps": ["6 sides", "hexagon", "irregular hexagon"], "graph": poly(HEX6, dots=True)},
     "wedo": {"q": "What is this polygon called?", "steps": ["8 sides", "octagon", "irregular octagon"], "graph": poly(OCT8, dots=True)}},
    {"change": "different polygons.",
     "method": {"title": "Sides and vertices", "steps": [["Write the sides of each polygon.", "pentagon 5, hexagon 6"], ["A polygon has as many vertices as sides.", "5 and 6 vertices"], ["Add them.", "11"]]},
     "ido": {"q": "How many sides do a pentagon and a hexagon have altogether?", "steps": ["5 and 6", "same for vertices", "11"], "graph": polys([pp(PENT, dots=True, cap="pentagon"), pp(HEX6, dots=True, cap="hexagon")], cols=2, pa=1.2)},
     "wedo": {"q": "How many vertices do three quadrilaterals and an octagon have altogether?", "steps": ["4, 4, 4 and 8", "same as sides", "20"], "graph": polys([pp(QUAD, dots=True), pp(RECT, dots=True), pp(RHOM, dots=True), pp(OCT8, dots=True)], cols=2, pa=1.45)}}],
   "cloze": {"text": "A polygon is a flat, {closed} shape made only of {straight} sides that don't {cross}. A polygon with 8 sides is an {octagon}.",
             "extra": ["curved", "hexagon", "open"]},
   "mcqs": [
    {"q": "What is a polygon with 9 sides called?", "opts": ["Nonagon", "Octagon", "Decagon", "Heptagon"], "ans": "A",
     "why": ["✓", "8 sides", "10 sides", "7 sides"], "notes": "Link to words: nona- (9), octo- (8), deca- (10)."},
    {"q": "Which of these is not a polygon?", "opts": ["A circle", "A square", "A triangle", "A hexagon"], "ans": "A",
     "why": ["✓ it has a curved edge", "4 straight sides", "3 straight sides", "6 straight sides"], "notes": "A circle has no straight sides at all."}],
   "miscons": [
    {"who": "Sam", "task": "Is this shape a quadrilateral?",
     "lines": ["it has 4 straight sides", "it is closed", "so it is a quadrilateral"], "wrong": 2,
     "why": "The sides cross each other in the middle, so it isn't a polygon at all, and a quadrilateral has to be a polygon.",
     "fix": ["it has 4 straight sides", "it is closed", "but its sides cross, so it isn't a polygon"],
     "graph": poly(BOW, dots=True), "notes": "Where do the sides meet? Only at vertices in a polygon."}],
   "activity": {"title": "What is a polygon?", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many of the shapes are polygons?", "a": "4"},
       {"q": "Use the diagram. How many sides does shape D have?", "a": "6"},
       {"q": "A polygon has 8 sides. What is it called?", "a": "Octagon"}],
     "yellow": [
       {"q": "Use the diagram. Why is shape C not a polygon?", "a": "It isn't closed"},
       {"q": "How many vertices do a heptagon and a nonagon have altogether?", "a": "16"},
       {"q": "Use the diagram. What is the total number of sides of all the polygons?", "a": "18"}],
     "red": [
       {"q": "A regular polygon has a perimeter of 56 cm. Each side is 7 cm. How many sides does it have?", "a": "8 (an octagon)"},
       {"q": "Ben says a closed shape made of 5 straight sides that cross over each other is a pentagon. Is he right?", "a": "No: the sides must not cross"},
       {"q": "Two hexagons are joined along one side, with no overlap. How many sides does the new shape have?", "a": "10"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "Which of these is a polygon?", "opts": ["5 straight sides, closed, not crossing", "A semicircle", "4 straight sides that cross", "3 straight lines with a gap"], "ans": "A", "fs": "26",
    "why": ["✓", "One side is curved", "Sides cross", "Not closed"], "notes": "Each wrong answer breaks a different rule."}},
  {"short": "Describe and sort", "title": "Describe and sort polygons", "los": "Objective 2", "sectionAnim": "sortpoly",
   "concept": {"title": "Regular, convex, concave",
    "points": ["A regular polygon has all its sides equal and all its angles equal. Otherwise it is irregular.",
               "A convex polygon has every interior angle less than 180°. A concave polygon has at least one reflex angle: a corner that points inwards.",
               "A diagonal joins two vertices that aren't next to each other. From one vertex of an n-sided polygon you can draw n − 3 diagonals."],
    "key": "Regular: equal sides AND equal angles. Concave: a reflex angle.",
    "graph": polys([pp(reg(6), cap="regular"), pp(RHOM, cap="irregular"), pp(ARROW, cap="concave")], cols=3),
    "notes": "The rhombus has equal sides but not equal angles, so it's irregular."},
   "pairs": [
    {"change": "a different shape.",
     "method": {"title": "Regular or irregular?", "steps": [["Are all the sides equal?", "yes: 4 ticks"], ["Are all the angles equal?", "no: 60° and 120°"], ["Both yes? Regular. Otherwise irregular.", "irregular"]]},
     "ido": {"q": "Is this rhombus regular or irregular?", "steps": ["yes", "no", "irregular"], "graph": poly(RHOM, eq=[0, 1, 2, 3], angs=[{"at": 0, "t": "60°"}, {"at": 1, "t": "120°"}])},
     "wedo": {"q": "Is this rectangle regular or irregular?", "steps": ["no: 5 cm and 3 cm", "yes: all 90°", "irregular"], "graph": poly([[0, 0], [5, 0], [5, 3], [0, 3]], angs=[{"at": i, "right": True} for i in range(4)], sides=[{"i": 0, "t": "5 cm"}, {"i": 1, "t": "3 cm"}])}},
    {"change": "a different shape.",
     "method": {"title": "Convex or concave?", "steps": [["Look at each interior angle.", "4 angles"], ["Is any of them more than 180°?", "yes: 233°"], ["Any reflex angle? Concave. None? Convex.", "concave"]]},
     "ido": {"q": "Is this shape convex or concave?", "steps": ["4 angles", "yes", "concave"], "graph": poly(ARROW, angs=[{"at": 1, "t": "233°"}])},
     "wedo": {"q": "Is this shape convex or concave?", "steps": ["5 angles", "no", "convex"], "graph": poly(PENT, angs=[{"at": i} for i in range(5)])}},
    {"change": "more sides.",
     "method": {"title": "Diagonals from one vertex", "steps": [["Count the vertices.", "6"], ["You can't join a vertex to itself or its two neighbours.", "6 − 3"], ["That leaves n − 3 diagonals.", "3"]]},
     "ido": {"q": "How many diagonals can be drawn from one vertex of a hexagon?", "steps": ["6", "6 − 3", "3"], "graph": poly(reg(6), diags=[[0, 2], [0, 3], [0, 4]], hlv=[0])},
     "wedo": {"q": "How many diagonals can be drawn from one vertex of an octagon?", "steps": ["8", "8 − 3", "5"], "graph": poly(reg(8), hlv=[0])}}],
   "cloze": {"text": "A {regular} polygon has all sides equal and all angles equal. A {concave} polygon has at least one reflex angle. A {diagonal} joins two vertices that aren't next to each other.",
             "extra": ["convex", "side", "obtuse"]},
   "mcqs": [
    {"q": "Which of these shapes is always regular?", "opts": ["An equilateral triangle", "A rectangle", "A rhombus", "An isosceles triangle"], "ans": "A",
     "why": ["✓ equal sides and equal angles", "Sides not all equal", "Angles not all equal", "Only two sides equal"], "notes": "C is the misconception in the peer review."},
    {"q": "A polygon has an interior angle of 200°. What must it be?", "opts": ["Concave", "Convex", "Regular", "A triangle"], "ans": "A",
     "why": ["✓ a reflex angle", "Convex: all under 180°", "Regular polygons are convex", "A triangle's angles add to 180°"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "Is this rhombus a regular polygon?",
     "lines": ["all 4 sides are the same length", "it is closed with straight sides", "so it is a regular polygon"], "wrong": 2,
     "why": "Equal sides isn't enough. A regular polygon needs equal angles too, and this rhombus has angles of 60° and 120°.",
     "fix": ["all 4 sides are the same length", "it is closed with straight sides", "but its angles aren't equal, so it is irregular"],
     "graph": poly(RHOM, eq=[0, 1, 2, 3], angs=[{"at": 0, "t": "60°"}, {"at": 1, "t": "120°"}]), "notes": "What would make it regular? A square."}],
   "activity": {"title": "Describe and sort polygons", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many of the shapes are regular?", "a": "3"},
       {"q": "Use the diagram. How many of the shapes are concave?", "a": "2"},
       {"q": "How many diagonals can be drawn from one vertex of a pentagon?", "a": "2"}],
     "yellow": [
       {"q": "Use the diagram. Shape B has 4 equal sides. Why is it not regular?", "a": "Its angles are not all equal"},
       {"q": "How many diagonals can be drawn from one vertex of a decagon?", "a": "7"},
       {"q": "Use the diagram. How many of the shapes are both irregular and convex?", "a": "3"}],
     "red": [
       {"q": "From one vertex of a polygon you can draw 9 diagonals. How many sides does the polygon have?", "a": "12"},
       {"q": "Can a triangle be concave?", "a": "No: its angles add to 180°, so none can be reflex"},
       {"q": "How many diagonals does a hexagon have altogether?", "a": "9"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "Four squares",
    "context": "Four squares are joined edge to edge to make this L shape.",
    "question": "(a) How many sides does the L shape have? (b) How many of its interior angles are reflex? (c) Is it convex or concave?",
    "think": ["Trace the outside edge only: the dashed lines aren't sides.", "Which corner points inwards?", "Any reflex angle makes it concave."],
    "graph": TET,
    "answer": ["(a) 6 sides: it's a hexagon.", "(b) 1 reflex angle (270°).", "(c) Concave."],
    "notes": "Extension: which shapes made of four squares are convex? (Only the 2 × 2 square and the 1 × 4 strip.)"},
   "hinge": {"q": "A polygon has all its sides equal. Is it regular?", "opts": ["Only if all its angles are equal too", "Yes, always", "Only if it has 4 sides", "No, never"], "ans": "A", "fs": "26",
    "why": ["✓", "A rhombus isn't", "A rhombus has 4 sides and isn't", "A square is"], "notes": "B: the rhombus trap again."}}],
 "tiered": {
  "bronze": [["LO1", "Shapes 1: which of shapes A–H is not a polygon?", "F"],
             ["LO1", "Shapes 1: how many sides does shape D have? Name it.", "8: an octagon"],
             ["LO1", "Shapes 1: how many vertices does shape H have?", "10"],
             ["LO2", "Shapes 1: which shapes are regular?", "A and D"],
             ["LO2", "Shapes 1: which shapes are concave?", "C and H"]],
  "silver": [["LO2", "Shapes 1: how many diagonals can be drawn from one vertex of shape D?", "5"],
             ["LO2", "Shapes 1: shape B has two pairs of equal sides. Is it regular? Why?", "No: its sides aren't all equal"],
             ["LO1", "Shapes 1: what is the total number of sides of shapes A, B and E?", "12"],
             ["LO2", "Shapes 1: sort the polygons into convex and concave.", "Convex: A, B, D, E, G. Concave: C, H"],
             ["LO1", "Shapes 1: what is the name of a polygon with as many sides as shape H?", "Decagon"]],
  "gold": [["LO2", "Explain why a regular polygon can never be concave.", "Its angles are all equal, so if one were reflex they all would be: too big to close"],
           ["LO2", "Shapes 1: how many diagonals does shape D have altogether?", "20"],
           ["LO1", "Can a polygon have exactly 2 sides? Explain.", "No: two straight sides can't make a closed shape"],
           ["LO2", "Sketch a concave hexagon with exactly 2 reflex angles.", "e.g. a shape with two notches"],
           ["LO2", "A polygon has 35 diagonals altogether. How many sides does it have?", "10"]]},
 "exitA": [{"q": "How many sides do a pentagon and an octagon have altogether?", "a": "13"},
           {"q": "How many diagonals can be drawn from one vertex of a nonagon?", "a": "6"}],
 "exitB": [{"q": "How many sides do a quadrilateral and a decagon have altogether?", "a": "14"},
           {"q": "How many diagonals can be drawn from one vertex of a heptagon?", "a": "4"}],
 "plenary": {"q": "What three things make a shape a polygon? What makes a polygon regular?",
   "follow": "Next lesson: the angles inside a triangle.",
   "graph": polys([pp(reg(5), cap="regular"), pp(CHEV, cap="concave"), pp(BOW, cap="not a polygon")], cols=3),
   "notes": "Closed, straight sides, no crossing. Regular: equal sides and equal angles."},
}
save(Ld, "u11-l1")
