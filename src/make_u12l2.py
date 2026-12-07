# Builds u12-l2.json: Year 8 Unit 12 Lesson 2, Bearings and the Cartesian plane
import sys; sys.path.insert(0, "/home/claude/web/u12lib")
from common import *
from kw import KW

def grid(pts, lines=(), bears_=(), box=None, north=("A",), x0=None, x1=None, y0=None, y1=None, **o):
    """Points on a square grid. pts: [(name, [x, y], label direction)]; lines: [(a, b, dash)]; bears_: [(at, to, t)]."""
    xs = [p[1][0] for p in pts]; ys = [p[1][1] for p in pts]
    g = {"kind": "sq", "x0": x0 if x0 is not None else min(xs) - 1, "x1": x1 if x1 is not None else max(xs) + 1, "y0": y0 if y0 is not None else min(ys) - 1, "y1": y1 if y1 is not None else max(ys) + 2}
    return bear(grid=g, pts=[P(n, at, north=n in north, lp=lp) for n, at, lp in pts], lines=[{"a": a, "b": b, "dash": d} for a, b, d in lines],
                bears=[{"at": at, "to": to, "t": t} for at, to, t in bears_], nl=1.2, **o)
def ab(A, B, t="?", **o): return grid([("A", A, 225), ("B", B, round(brgof(A, B)))], [("A", "B", False)], [("A", "B", t)], **o)

QUAD = grid([("A", [0, 0], 225), ("B", [3, 2], 45), ("C", [2, -3], 135), ("D", [-4, 0], 270), ("E", [-2, 3], 315)], [], [], x0=-5, x1=5, y0=-4, y1=5)
PAR = grid([("A", [0, 0], 270), ("B", [3, 3], 45), ("C", [1, -3], 180), ("D", [4, 0], 90), ("E", [-4, 2], 315), ("F", [-4, -2], 225)],
           [("A", "B", False), ("C", "D", False), ("E", "F", False)], [], north=("A", "C", "E"), x0=-5, x1=5, y0=-4, y1=5)

Ld = {
 "id": "U12-L2", "unit": "Year 8 · Bearings", "title": "Bearings and the Cartesian plane",
 "objectives": [
  {"n": "1", "short": "Estimating", "head": "Estimating bearings",
   "text": "I can estimate a bearing using the compass points around it, and describe it with an inequality such as 045° < bearing < 090°.",
   "pos": "Be able to estimate bearings using cardinal (and intercardinal) directions; understand how inequalities can describe bearings", "cycle": "Part 1"},
  {"n": "2", "short": "Exact and parallel", "head": "Exact bearings and parallel lines",
   "text": "I can find exact bearings along grid lines and diagonals, and use bearings to spot parallel lines.",
   "pos": "Experience opportunities to reason, such as identifying parallel lines", "cycle": "Part 2"}],
 "timing": TIMING("estimate bearings on a grid", "exact bearings and parallel lines"), "pace": PACE,
 "resources": "Squared paper. Exit ticket B slips.",
 "prereq": [
  {"title": "Coordinates", "remind": "(x, y): across, then up.", "eg": "(3, −2) is 3 right and 2 down"},
  {"title": "Compass points as bearings", "remind": "N 000°, NE 045°, E 090°, SE 135°, S 180°, SW 225°, W 270°, NW 315°.", "eg": "SW is 225°"},
  {"title": "Inequalities", "remind": "a < x < b means x is between a and b.", "eg": "45 < 60 < 90"}],
 "explore": {"title": "move the point",
  "intro": "Move B around the grid. The panel shows the bearing of B from A, which two compass points it is between, and the inequality.",
  "prompts": ["Where is B when the bearing is exactly 045°?", "What do all the points between 090° and 180° have in common?", "When is the bearing between 000° and 045°?", "How can you tell the bearing is more than 180°?"]},
 "keywords": [KW["bearing"], KW["compass point"], KW["parallel lines"]],
 "doNow": [
  {"tag": "YESTERDAY · U12 L1 Introduction to bearings", "q": "What is the bearing of south-east?", "a": "135°"},
  {"tag": "LAST WEEK · U11 L10 Interior and exterior angles of regular polygons", "q": "Each exterior angle of a regular polygon is 30°. How many sides does it have?", "a": "12"},
  {"tag": "LAST MONTH · U10 L6 Median and range from scatter graphs", "q": "The x values of 7 points are 2, 3, 3, 5, 6, 8 and 9. What is the median x value?", "a": "5"},
  {"tag": "LAST YEAR · Y7 U13 L6 HCF and prime factorisation", "q": "60 = 2² × 3 × 5 and 84 = 2² × 3 × 7. What is the HCF of 60 and 84?", "a": "12"}],
 "work": {"dn3": True},
 "cycles": [
  {"short": "Estimating", "title": "Estimating bearings", "los": "Objective 1", "sectionAnim": "quarters",
   "concept": {"title": "Which quarter, then which half",
    "points": ["Up and right of A: the bearing is between 000° and 090°. Down and right: 090° to 180°. Down and left: 180° to 270°. Up and left: 270° to 360°.",
               "Compare across and up (or down). Equal amounts put it exactly on a compass point like 045°. Otherwise it's on one side of it.",
               "Write the range as an inequality: 045° < bearing < 090°."],
    "key": "Quarter first (N, E, S, W), then compare across with up or down.",
    "graph": QUAD,
    "notes": "B: 3 right, 2 up: 045° < bearing < 090° (about 056°)."},
   "pairs": [
    {"change": "estimating a bearing.",
     "method": {"title": "Estimate a bearing", "steps": [["Which quarter? Right and up.", "000° to 090°"], ["More across (3) than up (2): past NE.", "045° to 090°"], ["Estimate.", "about 056°"]]},
     "ido": {"q": "Estimate the bearing of B from A.", "steps": ["000°–090°", "045°–090°", "about 056°"], "graph": ab([1, 1], [4, 3])},
     "wedo": {"q": "Estimate the bearing of B from A.", "steps": ["090°–180°", "135°–180°", "about 158°"], "graph": ab([2, 4], [4, -1])}},
    {"change": "an inequality.",
     "method": {"title": "Describe it with an inequality", "steps": [["Which quarter? Left and up.", "270° to 360°"], ["More up (4) than across (2): closer to N.", "past NW"], ["Inequality.", "315° < bearing < 360°"]]},
     "ido": {"q": "Write an inequality for the bearing of B from A.", "steps": ["270°–360°", "past NW", "315° < bearing < 360°"], "graph": ab([3, 0], [1, 4])},
     "wedo": {"q": "Write an inequality for the bearing of B from A.", "steps": ["180°–270°", "past SW", "225° < bearing < 270°"], "graph": ab([5, 3], [1, 1])}},
    {"change": "exactly on a compass point.",
     "method": {"title": "Equal across and up", "steps": [["Across and up (or down).", "3 right, 3 up"], ["Equal: exactly halfway between N and E.", "NE"], ["Bearing.", "045°"]]},
     "ido": {"q": "Find the bearing of B from A.", "steps": ["3 right, 3 up", "NE", "045°"], "graph": ab([1, 1], [4, 4])},
     "wedo": {"q": "Find the bearing of B from A.", "steps": ["3 right, 3 down", "SE", "135°"], "graph": ab([1, 5], [4, 2])}}],
   "cloze": {"text": "If B is up and to the right of A, the bearing of B from A is between 000° and {090}°. If it is equally far across and up, the bearing is exactly {045}°. Down and to the left gives a bearing between 180° and {270}°. An {inequality} like 045° < bearing < 090° describes the range.",
             "extra": ["180", "equation", "135"]},
   "mcqs": [
    {"q": "B is 5 right and 1 down from A. Which is true?", "opts": ["090° < bearing < 135°", "045° < bearing < 090°", "135° < bearing < 180°", "180° < bearing < 270°"], "ans": "A",
     "why": ["✓ Down and right, more across", "That's up and right", "That would be more down than across", "That's left"], "notes": ""},
    {"q": "A is at (0, 0) and B is at (−2, −2). What is the bearing of B from A?", "opts": ["225°", "045°", "135°", "315°"], "ans": "A",
     "why": ["✓ SW", "The bearing of A from B", "That's SE", "That's NW"], "notes": ""}],
   "miscons": [
    {"who": "Ivy", "task": "B is 2 right and 4 down from A. Estimate the bearing of B from A.",
     "lines": ["B is right of A", "so the bearing is between 000° and 090°", "about 030°"], "wrong": 1,
     "why": "Right on its own isn't enough: B is also down. Down and right is between east (090°) and south (180°).",
     "fix": ["B is right and down of A", "so the bearing is between 090° and 180°", "more down than across: about 153°"],
     "graph": ab([1, 4], [3, 0]), "notes": "Check both directions: across and up/down."}],
   "activity": {"title": "Estimating bearings", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. B is up and to the right of A. The bearing of B from A is between 000° and what?", "a": "090°"},
       {"q": "Use the diagram. C is down and to the right of A. The bearing of C from A is between 090° and what?", "a": "180°"},
       {"q": "Use the diagram. D is straight to the left of A. What is the bearing of D from A?", "a": "270°"}],
     "yellow": [
       {"q": "A is at (0, 0) and B is at (3, 3). What is the bearing of B from A?", "a": "045°"},
       {"q": "A is at (0, 0) and B is at (−2, 2). What is the bearing of B from A?", "a": "315°"},
       {"q": "B is 4 right and 1 up from A. Its bearing from A is between 045° and what?", "a": "090°"}],
     "red": [
       {"q": "A is at (1, 2) and B is at (4, −1). What is the bearing of B from A?", "a": "135°"},
       {"q": "A is at (0, 0) and B is at (5, 2). Is the bearing of B from A more or less than 045°?", "a": "More than 045°"},
       {"q": "From A(2, 3), a boat sails on a bearing of 225° until it reaches the x-axis. What is its x-coordinate there?", "a": "−1"}]},
    "graph": {"tier": "green", **QUAD}},
   "hinge": {"q": "B is 1 left and 4 up from A. Which is true?", "opts": ["315° < bearing < 360°", "270° < bearing < 315°", "000° < bearing < 045°", "180° < bearing < 270°"], "ans": "A", "fs": "22",
    "why": ["✓ Up and left, more up", "More across than up", "That's right of north", "That's down"], "notes": ""}},
  {"short": "Exact and parallel", "title": "Exact bearings and parallel lines", "los": "Objective 2", "sectionAnim": "par",
   "concept": {"title": "Same bearing, parallel lines",
    "points": ["Along a grid line the bearing is exact: up 000°, right 090°, down 180°, left 270°. Along a diagonal (equal across and up or down) it's 045°, 135°, 225° or 315°.",
               "Lines on the same bearing are parallel. So are lines on bearings 180° apart: they point opposite ways along the same direction.",
               "To follow a bearing on the grid, step along the matching line: 045° is one right and one up each time."],
    "key": "Equal bearings (or 180° apart) mean parallel lines.",
    "graph": PAR,
    "notes": "AB and CD are both on 045°: parallel."},
   "pairs": [
    {"change": "a grid line.",
     "method": {"title": "Bearing along a grid line", "steps": [["How does B move from A?", "4 left"], ["Which compass point?", "W"], ["Bearing.", "270°"]]},
     "ido": {"q": "Find the bearing of B from A.", "steps": ["4 left", "W", "270°"], "graph": ab([5, 1], [1, 1])},
     "wedo": {"q": "Find the bearing of B from A.", "steps": ["3 down", "S", "180°"], "graph": ab([2, 4], [2, 1])}},
    {"change": "parallel lines.",
     "method": {"title": "Are they parallel?", "steps": [["Bearing of each line.", "AB 135°, CD 315°"], ["Same, or 180° apart?", "315 − 135 = 180"], ["Conclusion.", "parallel"]]},
     "ido": {"q": "AB is on a bearing of 135°. CD is on a bearing of 315°. Are AB and CD parallel?", "steps": ["135°, 315°", "180 apart", "yes"], "graph": grid([("A", [0, 3], 225), ("B", [3, 0], 45), ("C", [5, 1], 135), ("D", [2, 4], 315)], [("A", "B", False), ("C", "D", False)], [("A", "B", "135°"), ("C", "D", "315°")], north=("A", "C"))},
     "wedo": {"q": "AB is on a bearing of 045°. CD is on a bearing of 225°. EF is on a bearing of 135°. Which lines are parallel?", "steps": ["045°, 225°, 135°", "225 − 45 = 180", "AB and CD"], "graph": grid([("A", [0, 0], 225), ("B", [2, 2], 45), ("C", [5, 3], 45), ("D", [3, 1], 225), ("E", [0, 5], 225), ("F", [2, 3], 45)], [("A", "B", False), ("C", "D", False), ("E", "F", False)], [], north=())}},
    {"change": "following a bearing.",
     "method": {"title": "Follow a bearing on the grid", "steps": [["What does the bearing mean on the grid?", "045°: 1 right, 1 up"], ["Take the steps.", "3 steps from (2, 1)"], ["Where you end up.", "(5, 4)"]]},
     "ido": {"q": "From A(2, 1), go 3 diagonal steps on a bearing of 045°. Where do you end up?", "steps": ["1 right, 1 up", "3 steps", "(5, 4)"], "graph": grid([("A", [2, 1], 225), ("B", [5, 4], 45)], [("A", "B", True)], [("A", "B", "045°")], x0=0, x1=7, y0=0, y1=6)},
     "wedo": {"q": "From A(6, 2), go 2 diagonal steps on a bearing of 315°. Where do you end up?", "steps": ["1 left, 1 up", "2 steps", "(4, 4)"], "graph": grid([("A", [6, 2], 135), ("B", [4, 4], 315)], [("A", "B", True)], [("A", "B", "315°")], x0=0, x1=7, y0=0, y1=6)}}],
   "cloze": {"text": "Along a grid line going right, the bearing is {090}°. Equal across and down to the right is {135}°. Two lines on the same bearing are {parallel}, and so are lines whose bearings differ by {180}°.",
             "extra": ["perpendicular", "045", "90"]},
   "mcqs": [
    {"q": "AB is on a bearing of 060°. Which bearing gives a line parallel to AB?", "opts": ["240°", "150°", "300°", "120°"], "ans": "A",
     "why": ["✓ 60 + 180", "60 + 90: perpendicular", "a guess", "Doubled"], "notes": ""},
    {"q": "From A(0, 0), go 2 diagonal steps on a bearing of 135°. Where do you end up?", "opts": ["(2, −2)", "(2, 2)", "(−2, −2)", "(−2, 2)"], "ans": "A",
     "why": ["✓ Right and down", "That's 045°", "That's 225°", "That's 315°"], "notes": ""}],
   "miscons": [
    {"who": "Raj", "task": "AB is on a bearing of 070°. CD is on a bearing of 250°. Are they parallel?",
     "lines": ["070° and 250° are different bearings", "so AB and CD point different ways", "so they aren't parallel"], "wrong": 2,
     "why": "250 − 70 = 180: the lines point opposite ways along the same direction, like the two directions on a straight road. Opposite directions are still parallel.",
     "fix": ["070° and 250° are 180° apart", "so they point opposite ways along the same direction", "so they are parallel"],
     "graph": bear(pts=[P("A", [0, 0], north=True), P("B", go([0, 0], 70, 3), lp=70), P("C", [1, -2], north=True, lp=135), P("D", go([1, -2], 250, 2), lp=250)],
                   lines=[{"a": "A", "b": "B"}, {"a": "C", "b": "D"}], bears=[{"at": "A", "to": "B", "t": "070°"}, {"at": "C", "to": "D", "t": "250°"}], nl=1.2),
     "notes": "Parallel: same bearing or 180° apart."}],
   "activity": {"title": "Exact bearings and parallel lines", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What is the bearing of B from A?", "a": "045°"},
       {"q": "Use the diagram. What is the bearing of D from C?", "a": "045°"},
       {"q": "Use the diagram. What is the bearing of F from E?", "a": "180°"}],
     "yellow": [
       {"q": "Use the diagram. Which line is parallel to AB?", "a": "CD"},
       {"q": "A line PQ is on a bearing of 135°. Lines parallel to PQ are on 135° or on what other bearing?", "a": "315°"},
       {"q": "From A(2, 1), go 3 diagonal steps on a bearing of 045°. Where do you end up?", "a": "(5, 4)"}],
     "red": [
       {"q": "From A(6, 2), go on a bearing of 315° until x = 2. What is the y-coordinate there?", "a": "6"},
       {"q": "AB and CD are parallel. AB is on a bearing of 070°. CD points the other way. What is the bearing of D from C?", "a": "250°"},
       {"q": "Q is 4 squares from P on a bearing of 090°. R is 4 squares from Q on a bearing of 000°. What is the bearing of R from P?", "a": "045°"}]},
    "graph": {"tier": "green", **PAR}},
   "problem": {"title": "The treasure map",
    "context": "A pirate starts at S(1, 1). She walks 4 squares on a bearing of 090°, then 4 squares on a bearing of 000°, and finds the treasure at T.",
    "question": "(a) What is the x-coordinate of T? (b) What is the bearing of T from S? (c) What bearing should she walk on to go straight back to S?",
    "think": ["090° is right; 000° is up.", "Equal across and up.", "The opposite direction: 180° more."],
    "graph": grid([("S", [1, 1], 225), ("M", [5, 1], 135), ("T", [5, 5], 45)], [("S", "M", True), ("M", "T", True), ("S", "T", True)], [], north=("S",), x0=0, x1=7, y0=0, y1=7),
    "answer": ["(a) T is (5, 5): x = 5.", "(b) 4 right, 4 up: 045°.", "(c) 045 + 180 = 225°."],
    "notes": "The way back is the opposite direction."},
   "hinge": {"q": "AB is on a bearing of 120°. Which bearing gives a line parallel to AB?", "opts": ["300°", "210°", "030°", "240°"], "ans": "A", "fs": "26",
    "why": ["✓ 120 + 180", "120 + 90: perpendicular", "a guess", "Doubled"], "notes": ""}}],
 "tiered": {
  "bronze": [["LO1", "Shapes 1: for each diagram, which two compass points is the bearing of B from A between?", "A N–NE, B E–SE, C S–SW, D NW–N"],
             ["LO1", "A is at (0, 0) and B is at (0, −5). What is the bearing of B from A?", "180°"],
             ["LO2", "Shapes 2: write the bearing of each line.", "A 045°, B 090°, C 225°, D 315°"],
             ["LO1", "B is 3 left and 3 up from A. What is the bearing of B from A?", "315°"],
             ["LO2", "Which bearing is parallel to 040°, other than 040°?", "220°"]],
  "silver": [["LO1", "A is at (2, 2) and B is at (7, 4). Write an inequality for the bearing of B from A.", "045° < bearing < 090°"],
             ["LO1", "A is at (0, 0) and B is at (−1, −4). Estimate the bearing of B from A.", "about 194°"],
             ["LO2", "From A(1, 5), go 4 diagonal steps on a bearing of 135°. Where do you end up?", "(5, 1)"],
             ["LO2", "AB is on 100°. CD is on 280°. EF is on 010°. Which lines are parallel?", "AB and CD"],
             ["LO1", "Give a point B so that the bearing of B from (0, 0) is between 180° and 225°.", "e.g. (−1, −3)"]],
  "gold": [["LO2", "P(0, 0), Q(4, 0), R(4, 4) and S(0, 4) make a square. Find the bearings of Q from P, R from Q, S from R and P from S.", "090°, 000°, 270°, 180°"],
           ["LO1", "Why is the bearing of B from A exactly 045° when B is equally far right and up?", "The line bisects the right angle between N and E"],
           ["LO2", "From (0, 0), go 2 steps on 045°, then 2 steps on 135°. What is the bearing of your end point from (0, 0)?", "090°"],
           ["LO1", "Point B has a bearing between 000° and 045° from A(0, 0) and B is 2 units up. Give the possible x-values.", "0 < x < 2"],
           ["LO2", "Explain why lines on bearings 030° and 210° are parallel.", "They point opposite ways along the same direction"]]},
 "exitA": [{"q": "A is at (0, 0) and B is at (−3, −3). What is the bearing of B from A?", "a": "225°"},
           {"q": "AB is on a bearing of 050°. What other bearing is parallel to AB?", "a": "230°"}],
 "exitB": [{"q": "A is at (0, 0) and B is at (4, −4). What is the bearing of B from A?", "a": "135°"},
           {"q": "AB is on a bearing of 110°. What other bearing is parallel to AB?", "a": "290°"}],
 "plenary": {"q": "How can you check a bearing is sensible just by looking at where B is compared with A?",
   "follow": "Next lesson: bearings and distances on polar grids.",
   "graph": QUAD,
   "notes": "Quarter first, then compare across with up or down."},
}
save(Ld, "u12-l2")
