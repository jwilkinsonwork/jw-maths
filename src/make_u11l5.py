# Builds u11-l5.json: Year 8 Unit 11 Lesson 5, Sum of interior angles of a polygon
import sys; sys.path.insert(0, "/home/claude/web/u11lib")
from common import *
from kw import KW

AB = ["A", "B", "C", "D", "E", "F", "G"]
COLS = ["#F2B33D", "#3E7BFA", "#0F9D8A", "#E5484D", "#8E44AD"]
def split(P, **o):
    n = len(P)
    return poly(P, diags=[[0, k] for k in range(2, n - 1)], tris=[{"v": [0, k, k + 1], "c": COLS[(k - 1) % 5]} for k in range(1, n - 1)], **o)
HEX6 = [[0, 0], [3, -0.5], [5, 1.5], [4.5, 4], [1.5, 4.5], [-0.5, 2.5]]
H7 = [[0, 0], [3, -0.8], [5.5, 0.5], [6, 3], [4, 5], [1, 4.6], [-0.8, 2.4]]
LH = [[0, 0], [4, 0], [4, 1.5], [1.5, 1.5], [1.5, 3.5], [0, 3.5]]
PENT = [[0, 0], [4, 0], [5, 2], [2.5, 4], [0, 2.5]]
PCC = [[0, 0], [4, 0], [4, 3], [2, 1.2], [0, 3]]
CHEV = [[0, 0], [2, 1.5], [4, 0], [4, 2], [2, 3.5], [0, 2]]
DP = [[0, 0], [5, 0], [5, 3], [2.5, 1.5], [0, 3]]
ARR = [[0, 0], [2, 1.678], [4, 0], [2, 5.495]]
DART = [[0, 0], [2, 0.65], [4, 0], [2, 2.753]]
ACT1 = split(LH, labels=AB[:6])
ACT2 = poly(DP, labels=AB[:5], angs=[{"at": 0, "t": "p"}, {"at": 1, "t": "q", "out": True}, {"at": 2, "t": "r"}, {"at": 3, "t": "s"}], ext=[{"at": 4, "t": "t", "len": 0.3}])

Ld = {
 "id": "U11-L5", "unit": "Year 8 · Angles in polygons", "title": "Sum of interior angles of a polygon",
 "objectives": [
  {"n": "1", "short": "Internal triangles", "head": "Internal triangles",
   "text": "I can split any polygon into internal triangles to find the sum of its interior angles.",
   "pos": "Understand that polygons can be separated into 'internal triangles' which can be used to find the sum of interior angles; experience that e.g. all hexagons have the same sum", "cycle": "Part 1"},
  {"n": "2", "short": "Interior or not?", "head": "Interior angles of any polygon",
   "text": "I can tell which angles are interior angles of a polygon, including reflex ones, and use the angle sum to find a reflex angle.",
   "pos": "Be able to identify examples and non-examples of interior angles of different polygons", "cycle": "Part 2"}],
 "timing": TIMING("split polygons into internal triangles", "decide which angles are interior angles"), "pace": PACE,
 "resources": "Exit ticket B slips.",
 "prereq": [
  {"title": "Triangles from one vertex", "remind": "A polygon with n sides splits into n − 2 triangles.", "eg": "a hexagon: 4"},
  {"title": "Reflex angles", "remind": "More than 180° but less than 360°.", "eg": "260°"},
  {"title": "Angles round a point", "remind": "They add up to 360°.", "eg": "110° and 250°"}],
 "explore": {"title": "same sum, any shape",
  "intro": "Drag the corners to change the shape. Every interior angle is shown, including reflex ones. Watch the total.",
  "prompts": ["Make the hexagon concave. Does the total change?", "Can you make a hexagon with two reflex angles? Three?", "What happens to the other angles when one gets bigger?", "Try a different number of sides."]},
 "keywords": [KW["angle sum"], KW["interior angle"], KW["reflex angle"], KW["concave"]],
 "doNow": [
  {"tag": "YESTERDAY · U11 L4 Compounding triangles", "q": "What is the angle sum of an octagon?", "a": "1080°"},
  {"tag": "LAST WEEK · U11 L1 Polygons", "q": "How many diagonals can be drawn from one vertex of a nonagon?", "a": "6"},
  {"tag": "LAST MONTH · U9 L9 Mode, median and range", "q": "Find the range of 15, 8, 12, 20, 9 and 11.", "a": "12"},
  {"tag": "LAST YEAR · Y7 U12 L5 Combining reflections", "q": "The point (2, 3) is reflected in the x-axis, then in the y-axis. Where does it end up?", "a": "(−2, −3)"}],
 "work": {"dn1": True},
 "cycles": [
  {"short": "Internal triangles", "title": "Internal triangles", "los": "Objective 1", "sectionAnim": "intri",
   "concept": {"title": "Split it into triangles",
    "points": ["Draw diagonals from one vertex to split a polygon into internal triangles. A polygon with n sides makes n − 2 of them.",
               "The triangles' angles make up exactly the polygon's interior angles, so the angle sum is (n − 2) × 180°.",
               "The shape doesn't matter: every hexagon, regular, irregular or concave, has an angle sum of 720°."],
    "key": "Angle sum = (n − 2) × 180°, whatever the shape.",
    "graph": polys([pp(reg(6), cap="720°"), pp(HEX6, cap="720°"), pp(CHEV, cap="720°"), pp(LH, cap="720°")], cols=4),
    "notes": "Four very different hexagons, one angle sum."},
   "pairs": [
    {"change": "more sides.",
     "method": {"title": "Split and count", "steps": [["Draw the diagonals from one vertex.", "3 diagonals"], ["Count the internal triangles.", "4"], ["Multiply by 180.", "720°"]]},
     "ido": {"q": "Split the hexagon into internal triangles. What is its angle sum?", "steps": ["3", "4", "720°"], "graph": split(HEX6)},
     "wedo": {"q": "Split the heptagon into internal triangles. What is its angle sum?", "steps": ["4", "5", "900°"], "graph": split(H7)}},
    {"change": "hexagons.",
     "method": {"title": "Same sides, same sum", "steps": [["Count the sides of each shape.", "5 and 5"], ["Same number of sides: same number of triangles.", "3 each"], ["So the same angle sum.", "540° each"]]},
     "ido": {"q": "What is the angle sum of each pentagon?", "steps": ["5, 5", "3 triangles", "540° each"], "graph": polys([pp(PENT, cap="convex"), pp(PCC, cap="concave")], cols=2, pa=1.2)},
     "wedo": {"q": "What is the angle sum of each hexagon?", "steps": ["6, 6", "4 triangles", "720° each"], "graph": polys([pp(reg(6), cap="regular"), pp(CHEV, cap="concave")], cols=2, pa=1.2)}},
    {"change": "a hexagon.",
     "method": {"title": "Check a set of angles", "steps": [["Add up the angles.", "100 + 110 + 120 + 95 + 115"], ["Find the angle sum for that many sides.", "pentagon: 540°"], ["Do they match?", "540 = 540: yes"]]},
     "ido": {"q": "Could 100°, 110°, 120°, 95° and 115° be the angles of a pentagon?", "steps": ["540", "540°", "yes"], "graph": poly(PENT, angs=[{"at": 0, "t": "100°"}, {"at": 1, "t": "110°"}, {"at": 2, "t": "120°"}, {"at": 3, "t": "95°"}, {"at": 4, "t": "115°"}])},
     "wedo": {"q": "Could 130°, 120°, 100°, 140°, 110° and 100° be the angles of a hexagon?", "steps": ["700", "720°", "no: 20° short"], "graph": poly(HEX6, angs=[{"at": 0, "t": "130°"}, {"at": 1, "t": "120°"}, {"at": 2, "t": "100°"}, {"at": 3, "t": "140°"}, {"at": 4, "t": "110°"}, {"at": 5, "t": "100°"}])}}],
   "cloze": {"text": "Diagonals from one vertex split a polygon into {internal} triangles. A polygon with n sides has n − 2 of them, so its angle sum is (n − 2) × {180}°. Every hexagon has an angle sum of {720}°, whatever its {shape}.",
             "extra": ["360", "540", "size"]},
   "mcqs": [
    {"q": "How many internal triangles does an octagon split into from one vertex?", "opts": ["6", "8", "5", "7"], "ans": "A",
     "why": ["✓ 8 − 2", "One per side", "8 − 3: the diagonals", "8 − 1"], "notes": "C mixes up diagonals and triangles."},
    {"q": "One pentagon is regular and another is irregular. How do their angle sums compare?", "opts": ["Both are 540°", "The regular one's is bigger", "The irregular one's is bigger", "You can't tell"], "ans": "A",
     "why": ["✓ same sides, same sum", "Regular changes the angles, not the total", "Same total", "You can: 3 × 180"], "notes": ""}],
   "miscons": [
    {"who": "Sam", "task": "Find the angle sum of this hexagon.",
     "lines": ["the hexagon is concave", "so its angle sum is less than a normal hexagon's", "it's 540°"], "wrong": 1,
     "why": "Concave or not, a hexagon still splits into 4 internal triangles from one vertex. Its angle sum is 720°, and the reflex angle is part of it.",
     "fix": ["the hexagon is concave", "it still splits into 6 − 2 = 4 triangles", "so its angle sum is 720°"],
     "graph": split(LH), "notes": "Drag a corner in the explorer to show it."}],
   "activity": {"title": "Internal triangles", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many internal triangles does the hexagon split into?", "a": "4"},
       {"q": "Use the diagram. What is the angle sum of the hexagon?", "a": "720°"},
       {"q": "How many internal triangles does a pentagon split into from one vertex?", "a": "3"}],
     "yellow": [
       {"q": "What is the angle sum of a nonagon?", "a": "1260°"},
       {"q": "Use the diagram. Five of the hexagon's angles are 90°. Find the sixth angle.", "a": "270°"},
       {"q": "What do 100°, 130°, 120°, 140°, 110° and 110° add up to? Could they be the angles of a hexagon?", "a": "710°: no"}],
     "red": [
       {"q": "Mo says a concave hexagon has a smaller angle sum than a regular hexagon. Is he right?", "a": "No: every hexagon's angles add up to 720°"},
       {"q": "A polygon's interior angles add up to 1620°. How many internal triangles does it split into from one vertex?", "a": "9"},
       {"q": "The angles of a regular octagon are all equal. Use the angle sum to find one of them.", "a": "135°"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "What is the angle sum of a concave hexagon?", "opts": ["720°", "540°", "900°", "It depends on the shape"], "ans": "A", "fs": "26",
    "why": ["✓ 4 × 180", "That's a pentagon", "That's a heptagon", "Every hexagon is 720°"], "notes": "D is Sam's misconception."}},
  {"short": "Interior or not?", "title": "Interior angles of any polygon", "los": "Objective 2", "sectionAnim": "reflexin",
   "concept": {"title": "Reflex angles can be interior angles",
    "points": ["An interior angle is the angle inside the polygon at a vertex. In a concave polygon, at least one of them is reflex.",
               "The angle outside a vertex (round the point) and the angle between a side and the next side carried on are not interior angles.",
               "To find a reflex interior angle, take the other angles from the angle sum."],
    "key": "Inside the shape, at a vertex: interior, even if it's reflex.",
    "graph": poly(DP, angs=[{"at": 0, "right": True}, {"at": 1, "right": True}, {"at": 2, "t": "60°"}, {"at": 3, "t": "240°"}, {"at": 4, "t": "60°"}]),
    "notes": "90 + 90 + 60 + 240 + 60 = 540: a pentagon."},
   "pairs": [
    {"change": "a different shape.",
     "method": {"title": "Which are interior?", "steps": [["Is the angle at a vertex?", "all of them are"], ["Is it inside the shape?", "c and d aren't"], ["Count the ones inside, reflex or not.", "a and b: 2"]]},
     "ido": {"q": "How many of the marked angles are interior angles of the pentagon?", "steps": ["yes", "c, d out", "2"], "graph": poly(PCC, angs=[{"at": 0, "t": "a"}, {"at": 3, "t": "b"}, {"at": 2, "t": "c", "out": True}], ext=[{"at": 4, "t": "d", "len": 0.3}])},
     "wedo": {"q": "How many of the marked angles are interior angles of the hexagon?", "steps": ["yes", "f is outside", "3"], "graph": poly(LH, angs=[{"at": 0, "t": "e"}, {"at": 3, "t": "g"}, {"at": 4, "t": "h"}, {"at": 2, "t": "f", "out": True}])}},
    {"change": "a pentagon.",
     "method": {"title": "Find a reflex interior angle", "steps": [["Write the angle sum.", "quadrilateral: 360°"], ["Add the angles you know.", "30 + 40 + 30 = 100"], ["Take them away.", "360 − 100 = 260°"]]},
     "ido": {"q": "This arrowhead has angles of 30°, 40° and 30°. Find its reflex angle x.", "steps": ["360°", "100", "260°"], "graph": poly(ARR, angs=[{"at": 0, "t": "30°"}, {"at": 3, "t": "40°"}, {"at": 2, "t": "30°"}, {"at": 1, "t": "x"}])},
     "wedo": {"q": "This pentagon has angles of 90°, 90°, 60° and 60°. Find its reflex angle y.", "steps": ["540°", "300", "240°"], "graph": poly(DP, angs=[{"at": 0, "right": True}, {"at": 1, "right": True}, {"at": 2, "t": "60°"}, {"at": 4, "t": "60°"}, {"at": 3, "t": "y"}])}},
    {"change": "a reflex interior angle.",
     "method": {"title": "The angle outside a vertex", "steps": [["Find the interior angle at the vertex.", "110°"], ["Angles round a point make 360°.", "360 − 110"], ["That's the angle outside: not interior.", "250°"]]},
     "ido": {"q": "The interior angle at this vertex is 110°. Find the angle w outside it.", "steps": ["110°", "360 − 110", "250°"], "graph": poly(PENT, angs=[{"at": 2, "t": "110°"}, {"at": 2, "t": "w", "out": True}])},
     "wedo": {"q": "The interior angle at the dent is 240°. Find the angle z outside it.", "steps": ["240°", "360 − 240", "120°"], "graph": poly(DP, angs=[{"at": 3, "t": "240°"}, {"at": 3, "t": "z", "out": True}])}}],
   "cloze": {"text": "An interior angle is {inside} the polygon at a vertex, even if it is {reflex}. The angle outside a vertex is {not} an interior angle. To find a reflex angle, take the others from the angle {sum}.",
             "extra": ["acute", "360", "exterior"]},
   "mcqs": [
    {"q": "Which of these is an interior angle of a concave polygon?", "opts": ["The reflex angle inside at the dent", "The angle outside a corner", "A side and the next side carried on", "An angle at a point inside the shape"], "ans": "A",
     "why": ["✓ inside, at a vertex", "Outside", "Outside", "Not at a vertex"], "notes": ""},
    {"q": "The interior angle at a vertex is 140°. What is the angle outside it, round the vertex?", "opts": ["220°", "40°", "140°", "320°"], "ans": "A",
     "why": ["✓ 360 − 140", "180 − 140", "The same angle", "a guess"], "notes": "B: used a straight line."}],
   "miscons": [
    {"who": "Leo", "task": "Find the interior angle at the dent of this arrowhead.",
     "lines": ["30 + 40 + 30 = 100", "the angle at the dent is 360 − 100 = 260°", "but that's reflex, so the interior angle must be 100°"], "wrong": 2,
     "why": "In a concave shape the interior angle at the dent is reflex. 260° is inside the shape, so it is the interior angle. 100° is outside.",
     "fix": ["30 + 40 + 30 = 100", "the angle at the dent is 360 − 100 = 260°", "it's inside the shape, so the interior angle is 260°"],
     "graph": poly(ARR, angs=[{"at": 0, "t": "30°"}, {"at": 3, "t": "40°"}, {"at": 2, "t": "30°"}, {"at": 1, "t": "?"}]), "notes": "Shade the inside of the shape: which angle is in the shading?"}],
   "activity": {"title": "Interior angles of any polygon", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many of the marked angles are interior angles of the pentagon?", "a": "3"},
       {"q": "Use the diagram. Is the reflex angle s an interior angle?", "a": "Yes: it is inside the pentagon"},
       {"q": "What is the angle sum of a pentagon?", "a": "540°"}],
     "yellow": [
       {"q": "Use the diagram. The angles at A and B are 90°, and the angles at C and E are 60°. Find s.", "a": "240°"},
       {"q": "An arrowhead has angles of 30°, 40° and 30°. Find its reflex angle.", "a": "260°"},
       {"q": "Use the diagram. Angle r is 60°. Find the angle outside the pentagon round vertex C.", "a": "300°"}],
     "red": [
       {"q": "A concave hexagon has five angles of 100°. Find the sixth angle.", "a": "220°"},
       {"q": "Use the diagram. Angle q is outside the pentagon at B, where the interior angle is 90°. What is q?", "a": "270°"},
       {"q": "Can a pentagon have three reflex angles?", "a": "No: three reflex angles add to more than 540°"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The dart",
    "context": "A dart is a concave quadrilateral. Its three acute angles are 36°, 72° and 36°.",
    "question": "(a) What do a quadrilateral's angles add up to? (b) Find the reflex angle of the dart. (c) Find the angle outside the dart at that vertex.",
    "think": ["2 triangles.", "Take the three angles away.", "Round the point: 360°."],
    "graph": poly(DART, angs=[{"at": 0, "t": "36°"}, {"at": 3, "t": "72°"}, {"at": 2, "t": "36°"}, {"at": 1, "t": "?"}]),
    "answer": ["(a) 360°.", "(b) 360 − 144 = 216°.", "(c) 360 − 216 = 144°."],
    "notes": "The angle outside the dent equals the sum of the three acute angles. Why?"},
   "hinge": {"q": "An arrowhead has angles of 25°, 50° and 25°. What is its reflex angle?", "opts": ["260°", "100°", "80°", "280°"], "ans": "A", "fs": "26",
    "why": ["✓ 360 − 100", "Leo's mistake", "180 − 100", "a guess"], "notes": "B: chose the angle outside."}}],
 "tiered": {
  "bronze": [["LO1", "Shapes 1: write the angle sum of each shape.", "A 540°, B 720°, C 1080°, D 360°"],
             ["LO1", "Shapes 1: how many internal triangles does shape C split into from one vertex?", "6"],
             ["LO2", "Shapes 1: which shapes have a reflex interior angle?", "B and D"],
             ["LO1", "What is the angle sum of a decagon?", "1440°"],
             ["LO1", "What is the angle sum of a 12-sided polygon?", "1800°"]],
  "silver": [["LO2", "Shapes 1: shape D has angles of 30°, 40° and 30°. Find its reflex angle.", "260°"],
             ["LO1", "Could 100°, 120°, 110°, 90° and 130° be the angles of a pentagon? Explain.", "No: they add to 550°, not 540°"],
             ["LO2", "Shapes 1: five of shape B's angles are 90°. Find the sixth.", "270°"],
             ["LO1", "Explain why every hexagon has the same angle sum.", "Every hexagon splits into 4 triangles"],
             ["LO2", "An interior angle is 125°. Find the angle outside it, round the vertex.", "235°"]],
  "gold": [["LO2", "Can a quadrilateral have two reflex angles? Explain.", "No: two reflex angles are more than 360°"],
           ["LO2", "A concave heptagon has six angles of 110°. Find the seventh.", "240°"],
           ["LO1", "Find the angle sum of a 100-sided polygon.", "17 640°"],
           ["LO2", "What is the greatest number of reflex angles a hexagon can have? Explain.", "3: four would be more than 720°"],
           ["LO1", "Sketch a concave pentagon. Which vertex should you split it from so that every diagonal is inside?", "The reflex vertex"]]},
 "exitA": [{"q": "What is the angle sum of a polygon with 11 sides?", "a": "1620°"},
           {"q": "An arrowhead has angles of 20°, 70° and 20°. Find its reflex angle.", "a": "250°"}],
 "exitB": [{"q": "What is the angle sum of a polygon with 13 sides?", "a": "1980°"},
           {"q": "An arrowhead has angles of 35°, 50° and 35°. Find its reflex angle.", "a": "240°"}],
 "plenary": {"q": "Why do all hexagons have the same angle sum, even concave ones?",
   "follow": "Next lesson: sides, internal triangles and angle sums of compound shapes.",
   "graph": polys([pp(reg(6), cap="720°"), pp(CHEV, cap="720°"), pp(LH, cap="720°")], cols=3),
   "notes": "Four internal triangles every time."},
}
save(Ld, "u11-l5")
