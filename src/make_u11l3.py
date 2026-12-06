# Builds u11-l3.json: Year 8 Unit 11 Lesson 3, Interior angles 2 (triangles inside polygons)
import sys; sys.path.insert(0, "/home/claude/web/u11lib")
from common import *
from kw import KW

AB = ["A", "B", "C", "D", "E", "F"]
QA = fan([(35, 100), (60, 40)])
QB = fan([(40, 110), (55, 45)])
P1I = poly(QA, labels=AB[:4], diags=[[0, 2]], angs=[{"at": 1, "t": "100°"}], arcs=[sub(QA, 0, 1, 2, "35°"), sub(QA, 2, 0, 1, "x")])
P1W = poly(QB, labels=AB[:4], diags=[[0, 2]], angs=[{"at": 1, "t": "110°"}], arcs=[sub(QB, 0, 1, 2, "40°"), sub(QB, 2, 0, 1, "x")])
P2I = poly(QA, labels=AB[:4], diags=[[0, 2]], angs=[{"at": 1, "t": "100°"}, {"at": 3, "t": "80°"}], arcs=[sub(QA, 0, 1, 2, "35°"), sub(QA, 0, 2, 3, "60°")])
P2W = poly(QB, labels=AB[:4], diags=[[0, 2]], angs=[{"at": 1, "t": "110°"}, {"at": 3, "t": "80°"}], arcs=[sub(QB, 0, 1, 2, "40°"), sub(QB, 0, 2, 3, "55°")])
R5, R6 = reg(5), reg(6)
P3I = poly(R5, labels=AB[:5], diags=[[0, 2]], arcs=[sub(R5, 0, 1, 2, "36°"), sub(R5, 0, 2, 4, "x")])
P3W = poly(R6, labels=AB[:6], diags=[[0, 2]], arcs=[sub(R6, 0, 1, 2, "30°"), sub(R6, 0, 2, 5, "x")])
Q1 = fan([(40, 95), (45, 50)])
ACT1 = poly(Q1, labels=AB[:4], diags=[[0, 2]], angs=[{"at": 1, "t": "95°"}, {"at": 3, "t": "85°"}], arcs=[sub(Q1, 0, 1, 2, "40°"), sub(Q1, 2, 3, 0, "50°")])
Q2 = fan([(50, 50), (60, 50)])
ACT2 = poly(Q2, labels=AB[:4], diags=[[0, 2]], angs=[{"at": 1, "t": "50°"}, {"at": 3, "t": "70°"}],
            arcs=[sub(Q2, 0, 1, 2, "x"), sub(Q2, 2, 0, 1, "x + 30"), sub(Q2, 0, 2, 3, "2x − 40"), sub(Q2, 2, 3, 0, "50°")])
KITE = fan([(35, 90), (35, 55)])
PENT = fan([(30, 110), (50, 65), (25, 35)])
SAM = poly(QA, labels=AB[:4], diags=[[0, 2]], angs=[{"at": 1, "t": "100°"}, {"at": 3, "t": "80°"}], arcs=[sub(QA, 0, 1, 2, "35°"), sub(QA, 0, 2, 3, "60°")])
LEO = poly(Q2, labels=AB[:4], diags=[[0, 2]], angs=[{"at": 1, "t": "50°"}], arcs=[sub(Q2, 0, 1, 2, "x"), sub(Q2, 2, 0, 1, "x + 30")])

Ld = {
 "id": "U11-L3", "unit": "Year 8 · Angles in polygons", "title": "Interior angles 2",
 "objectives": [
  {"n": "1", "short": "Triangles inside", "head": "Triangles inside polygons",
   "text": "I can find angles in the triangles made by a diagonal, and put the parts together to find a polygon's interior angle.",
   "pos": "Be able to identify interior angles of a triangle (inside larger polygons)", "cycle": "Part 1"},
  {"n": "2", "short": "Equations", "head": "Form and solve equations",
   "text": "I can form and solve equations from the angles in a triangle inside a polygon.",
   "pos": "Experience reasoning within geometry to form equations", "cycle": "Part 2"}],
 "timing": TIMING("find angles in triangles made by diagonals", "form and solve equations"), "pace": PACE,
 "resources": "Exit ticket B slips.",
 "prereq": [
  {"title": "Angles in a triangle", "remind": "They add up to 180°.", "eg": "100° and 35°: the third is 45°"},
  {"title": "Diagonals", "remind": "A diagonal joins two vertices that aren't next to each other.", "eg": "AC in quadrilateral ABCD"},
  {"title": "Solving equations", "remind": "Collect the x terms, then undo.", "eg": "2x + 80 = 180, so x = 50"}],
 "explore": {"title": "split the polygon",
  "intro": "Pick a polygon, then tap a vertex to draw every diagonal from it. Each triangle is shaded and its three angles are shown. What do you notice about the angles at the vertex you tapped?",
  "prompts": ["How many triangles does a pentagon split into from one vertex?", "Do the parts at the vertex you tapped add up to its interior angle?", "Add up all the triangles' angles. What do you get?", "Try a different vertex. Does the total change?"]},
 "keywords": [KW["interior angle"], KW["diagonal"], KW["vertex"]],
 "doNow": [
  {"tag": "YESTERDAY · U11 L2 Interior angles 1", "q": "A triangle's angles are in the ratio 1 : 2 : 6. Find the largest angle.", "a": "120°"},
  {"tag": "LAST WEEK · U10 L7 Correlation and causation", "q": "A line of best fit goes through (0, 10) and (10, 60). How much does y go up for each 1 that x goes up?", "a": "5"},
  {"tag": "LAST MONTH · U9 L7 A changing mean", "q": "The mean of 4 numbers is 10. A fifth number, 20, is added. What is the new mean?", "a": "12"},
  {"tag": "LAST YEAR · Y7 U12 L3 Reflection", "q": "The point (3, 5) is reflected in the y-axis. Where does it end up?", "a": "(−3, 5)"}],
 "work": {"dn1": True, "dn3": True},
 "cycles": [
  {"short": "Triangles inside", "title": "Triangles inside polygons", "los": "Objective 1", "sectionAnim": "split",
   "concept": {"title": "A diagonal makes triangles",
    "points": ["A diagonal splits a polygon into smaller polygons. In a quadrilateral, one diagonal makes two triangles.",
               "Each triangle's angles add up to 180°, so you can find a missing angle inside it.",
               "The diagonal also splits two of the polygon's interior angles into parts. The whole interior angle is the sum of its parts."],
    "key": "Find the angle inside the triangle; add the parts for the polygon's angle.",
    "graph": poly(QA, labels=AB[:4], diags=[[0, 2]], tris=[{"v": [0, 1, 2]}, {"v": [0, 2, 3], "c": "#3E7BFA"}]),
    "notes": "Angle BCA is part of the angle at C. Angle ACD is the other part."},
   "pairs": [
    {"change": "different angles.",
     "method": {"title": "An angle inside one triangle", "steps": [["Find the triangle the angle is in.", "triangle ABC"], ["Add the two angles you know in it.", "100 + 35 = 135"], ["Take from 180°.", "x = 45°"]]},
     "ido": {"q": "Find the angle x (angle BCA).", "steps": ["ABC", "135", "45°"], "graph": P1I},
     "wedo": {"q": "Find the angle x (angle BCA).", "steps": ["ABC", "150", "30°"], "graph": P1W}},
    {"change": "different angles.",
     "method": {"title": "A whole interior angle", "steps": [["Find the part in the first triangle.", "BCA = 180 − 100 − 35 = 45°"], ["Find the part in the second triangle.", "ACD = 180 − 80 − 60 = 40°"], ["Add the parts.", "45 + 40 = 85°"]]},
     "ido": {"q": "Find the interior angle of the quadrilateral at C.", "steps": ["45°", "40°", "85°"], "graph": P2I},
     "wedo": {"q": "Find the interior angle of the quadrilateral at C.", "steps": ["30°", "45°", "75°"], "graph": P2W}},
    {"change": "a hexagon.",
     "method": {"title": "Split angles", "steps": [["Write the whole interior angle.", "108°"], ["Take away the part you know.", "108 − 36"], ["That's the other part.", "x = 72°"]]},
     "ido": {"q": "The regular pentagon's interior angle at A is 108°. Find x.", "steps": ["108°", "108 − 36", "72°"], "graph": P3I},
     "wedo": {"q": "The regular hexagon's interior angle at A is 120°. Find x.", "steps": ["120°", "120 − 30", "90°"], "graph": P3W}}],
   "cloze": {"text": "A {diagonal} splits a quadrilateral into two triangles. The angles in each triangle add up to {180}°. The diagonal splits an interior angle into parts, and the whole angle is the {sum} of its parts.",
             "extra": ["360", "side", "difference"]},
   "mcqs": [
    {"q": "In triangle ABC, angle B is 100° and angle BAC is 35°. What is angle BCA?", "opts": ["45°", "135°", "65°", "55°"], "ans": "A",
     "why": ["✓ 180 − 135", "That's 100 + 35", "180 − 100 − 15?", "90 − 35"], "notes": ""},
    {"q": "A diagonal from A splits a 120° interior angle into 30° and another angle. What is the other angle?", "opts": ["90°", "150°", "60°", "30°"], "ans": "A",
     "why": ["✓ 120 − 30", "Added", "Halved 120", "Assumed equal parts"], "notes": "D: the parts aren't always equal."}],
   "miscons": [
    {"who": "Sam", "task": "Find the interior angle of the quadrilateral at C.",
     "lines": ["in triangle ABC: 180 − 100 − 35 = 45", "so angle BCA = 45°", "so the quadrilateral's angle at C is 45°"], "wrong": 2,
     "why": "The diagonal splits the angle at C into two parts. Sam has only found one of them: he needs angle ACD from the other triangle too.",
     "fix": ["in triangle ABC: 180 − 100 − 35 = 45", "in triangle ACD: 180 − 80 − 60 = 40", "the whole angle at C is 45 + 40 = 85°"],
     "graph": SAM, "notes": "Point to the two parts of the angle at C."}],
   "activity": {"title": "Triangles inside polygons", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Find angle BCA.", "a": "45°"},
       {"q": "Use the diagram. Find angle DAC.", "a": "45°"},
       {"q": "Use the diagram. How many triangles does the diagonal AC split the quadrilateral into?", "a": "2"}],
     "yellow": [
       {"q": "Use the diagram. Find the whole interior angle at A.", "a": "85°"},
       {"q": "Use the diagram. Find the whole interior angle at C.", "a": "95°"},
       {"q": "A regular pentagon has interior angles of 108°. A diagonal splits one of them into 36° and x. Find x.", "a": "72°"}],
     "red": [
       {"q": "Use the diagram. What do the four interior angles of the quadrilateral add up to?", "a": "360°"},
       {"q": "Triangle ABC is inside a polygon. Angle BAC is 30° and angle ABC is twice angle BCA. Find angle BCA.", "a": "50°"},
       {"q": "Use the diagram. Is angle BAC an interior angle of the quadrilateral?", "a": "No: it is only part of the angle at A"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "A diagonal splits an interior angle of 110° into 45° and x. What is x?", "opts": ["65°", "155°", "70°", "135°"], "ans": "A", "fs": "26",
    "why": ["✓ 110 − 45", "Added", "a guess", "180 − 45"], "notes": "D: used a straight line."}},
  {"short": "Equations", "title": "Form and solve equations", "los": "Objective 2", "sectionAnim": "eqn",
   "concept": {"title": "Angles as expressions",
    "points": ["When angles are written with x, the angles in each triangle still add up to 180°.",
               "Write the equation: add the angles in the triangle and set the total equal to 180.",
               "Solve for x, then put x back in to find each angle. Check the triangle adds up to 180°."],
    "key": "Angles in a triangle = 180: write it, solve it, substitute.",
    "graph": ACT2,
    "notes": "In triangle ABC: x + (x + 30) + 50 = 180."},
   "pairs": [
    {"change": "different expressions.",
     "method": {"title": "An equation from a triangle", "steps": [["Add the angles in the triangle.", "x + 2x + 60"], ["Set equal to 180 and simplify.", "3x + 60 = 180"], ["Solve.", "x = 40"]]},
     "ido": {"q": "A triangle inside a polygon has angles x, 2x and 60°. Find x.", "steps": ["x + 2x + 60", "3x = 120", "40°"]},
     "wedo": {"q": "A triangle inside a polygon has angles x, x + 20 and 70°. Find x.", "steps": ["x + x + 20 + 70", "2x = 90", "45°"]}},
    {"change": "a hexagon.",
     "method": {"title": "A regular polygon's diagonal", "steps": [["The triangle has two equal sides, so it's isosceles.", "AB = BC"], ["Take the polygon's angle from 180.", "180 − 108 = 72"], ["Share between the two equal angles.", "36°"]]},
     "ido": {"q": "ABCDE is a regular pentagon with interior angles of 108°. Find angle BAC.", "steps": ["isosceles", "72", "36°"], "graph": poly(R5, labels=AB[:5], diags=[[0, 2]], eq=[0, 1], angs=[{"at": 1, "t": "108°"}], arcs=[sub(R5, 0, 1, 2, "?")])},
     "wedo": {"q": "ABCDEF is a regular hexagon with interior angles of 120°. Find angle BAC.", "steps": ["isosceles", "60", "30°"], "graph": poly(R6, labels=AB[:6], diags=[[0, 2]], eq=[0, 1], angs=[{"at": 1, "t": "120°"}], arcs=[sub(R6, 0, 1, 2, "?")])}},
    {"change": "expressions for every angle.",
     "method": {"title": "Two triangles make 360°", "steps": [["A quadrilateral splits into two triangles.", "2 × 180 = 360"], ["Add the angles and set equal to 360.", "90 + 100 + 2x = 360"], ["Solve.", "x = 85"]]},
     "ido": {"q": "A quadrilateral has angles 90°, 100°, x and x. Find x.", "steps": ["360", "2x = 170", "85°"]},
     "wedo": {"q": "A quadrilateral has angles x, 2x, 3x and 4x. Find x.", "steps": ["360", "10x = 360", "36°"]}}],
   "cloze": {"text": "The angles in a triangle add up to {180}°, even when they're written with x. Write the {equation}, solve it, then {substitute} x back in. A quadrilateral splits into two triangles, so its angles add up to {360}°.",
             "extra": ["90", "expand", "540"]},
   "mcqs": [
    {"q": "A triangle's angles are x + 20, x + 40 and 2x. What is x?", "opts": ["30°", "40°", "20°", "45°"], "ans": "A",
     "why": ["✓ 4x + 60 = 180", "4x = 160?", "a guess", "180 ÷ 4"], "notes": "D: forgot the 60."},
    {"q": "ABCDE is a regular pentagon (interior angles 108°). What is angle BAC?", "opts": ["36°", "72°", "54°", "108°"], "ans": "A",
     "why": ["✓ (180 − 108) ÷ 2", "Didn't halve", "108 ÷ 2", "The whole angle"], "notes": "C: halved the wrong angle."}],
   "miscons": [
    {"who": "Leo", "task": "Find x.",
     "lines": ["x + x + 30 + 50 = 180", "x + 80 = 180", "x = 100"], "wrong": 1,
     "why": "x + x is 2x, not x. Leo lost one of the x's when he simplified.",
     "fix": ["x + x + 30 + 50 = 180", "2x + 80 = 180", "x = 50"],
     "graph": LEO, "notes": "Check: does 100 + 130 + 50 make 180? No."}],
   "activity": {"title": "Form and solve equations", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. In triangle ABC, what do x and x + 30 add up to?", "a": "130°"},
       {"q": "Use the diagram. Find x.", "a": "50°"},
       {"q": "Use the diagram. Find angle BCA.", "a": "80°"}],
     "yellow": [
       {"q": "Use the diagram. Angle CAD is 2x − 40. Find angle CAD.", "a": "60°"},
       {"q": "ABCDE is a regular pentagon with interior angles of 108°. Find angle BAC.", "a": "36°"},
       {"q": "A quadrilateral has angles x, 2x, 3x and 4x. Find x.", "a": "36°"}],
     "red": [
       {"q": "Use the diagram. Find the whole interior angle at C.", "a": "130°"},
       {"q": "ABCDEF is a regular hexagon with interior angles of 120°. Diagonals AC and AD are drawn. AD is a line of symmetry. Find angle CAD.", "a": "30°"},
       {"q": "A pentagon is split into three triangles by diagonals from one vertex. What do its interior angles add up to?", "a": "540°"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The kite",
    "context": "ABCD is a kite. Its diagonal AC is a line of symmetry, so it cuts the angles at A and C in half. The angle at A is 70° and the angle at C is 110°.",
    "question": "(a) Find angle BAC. (b) Find angle BCA. (c) Find angle ABC.",
    "think": ["Half of the angle at A.", "Half of the angle at C.", "Triangle ABC adds up to 180°."],
    "graph": poly(KITE, labels=AB[:4], diags=[[0, 2]], angs=[{"at": 0, "t": "70°"}, {"at": 2, "t": "110°"}, {"at": 1, "t": "?"}]),
    "answer": ["(a) 70 ÷ 2 = 35°.", "(b) 110 ÷ 2 = 55°.", "(c) 180 − 35 − 55 = 90°."],
    "notes": "So the angles at B and D are right angles: 70 + 110 + 90 + 90 = 360."},
   "hinge": {"q": "A triangle has angles x, 2x and 30°. What is x?", "opts": ["50°", "75°", "60°", "30°"], "ans": "A", "fs": "26",
    "why": ["✓ 3x = 150", "Ignored the 2x", "180 ÷ 3", "Copied the 30"], "notes": ""}}],
 "tiered": {
  "bronze": [["LO1", "Diagram 1: find angle BCA.", "40°"],
             ["LO1", "Diagram 1: find angle ADC.", "65°"],
             ["LO1", "Diagram 1: find angle ADE.", "35°"],
             ["LO1", "Diagram 1: how many triangles do the two diagonals make?", "3"],
             ["LO2", "A triangle has angles x, x and 50°. Find x.", "65°"]],
  "silver": [["LO1", "Diagram 1: find the whole interior angle at A.", "105°"],
             ["LO1", "Diagram 1: find the whole interior angle at C.", "105°"],
             ["LO1", "Diagram 1: find the whole interior angle at D.", "100°"],
             ["LO2", "A triangle has angles 2x, 3x and 4x. Find each angle.", "40°, 60°, 80°"],
             ["LO2", "A quadrilateral has angles 90°, 120°, x and 2x. Find x.", "50°"]],
  "gold": [["LO1", "Diagram 1: add up all five interior angles of the pentagon.", "540°"],
           ["LO1", "Explain why your answer to the last question is 3 × 180°.", "Three triangles, each 180°, make up the pentagon's angles"],
           ["LO2", "ABCDEFGH is a regular octagon with interior angles of 135°. Find angle BAC.", "22.5°"],
           ["LO2", "A quadrilateral has angles x, x + 10, x + 20 and x + 30. Find the largest angle.", "105°"],
           ["LO2", "A diagonal splits a quadrilateral into a triangle with angles x, 2x and 3x, and a triangle with angles y, y and y. Find x and y.", "x = 30°, y = 60°"]]},
 "exitA": [{"q": "In triangle ABC inside a quadrilateral, angle ABC is 105° and angle BAC is 40°. Find angle BCA.", "a": "35°"},
           {"q": "A triangle inside a polygon has angles x, 3x and 40°. Find x.", "a": "35°"}],
 "exitB": [{"q": "In triangle ABC inside a quadrilateral, angle ABC is 100° and angle BAC is 50°. Find angle BCA.", "a": "30°"},
           {"q": "A triangle inside a polygon has angles x, 4x and 40°. Find x.", "a": "28°"}],
 "plenary": {"q": "How does a diagonal help you find the angles of a polygon?",
   "follow": "Next lesson: building polygons out of triangles.",
   "graph": poly(PENT, labels=AB[:5], diags=[[0, 2], [0, 3]], tris=[{"v": [0, 1, 2]}, {"v": [0, 2, 3], "c": "#3E7BFA"}, {"v": [0, 3, 4], "c": "#0F9D8A"}]),
   "notes": "Three triangles inside a pentagon: 3 × 180° = 540°."},
}
save(Ld, "u11-l3")
