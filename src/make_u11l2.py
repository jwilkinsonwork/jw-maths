# Builds u11-l2.json: Year 8 Unit 11 Lesson 2, Interior angles 1 (triangles)
import sys; sys.path.insert(0, "/home/claude/web/u11lib")
from common import *
from kw import KW

A1, A3, A2, A4 = "accent1", "accent3", "accent2", "accent4"
def ratio_bar(r, cols=(A1, A3, A2), top="180°"):
    segs = []
    for k, c in zip(r, cols): segs += [(1, "", c)] * k
    return bmod([("", segs)], top=top)

T1 = tri(45, 55)
D1 = [4.5, 0]
ACT1 = poly(T1, labels=["A", "B", "C"], angs=[{"at": 0, "t": "a"}, {"at": 2, "t": "c"}, {"at": 2, "t": "r", "out": True}], ext=[{"at": 1, "t": "e"}],
            extra=[{"a": D1, "b": T1[2]}], arcs=[{"c": D1, "a": [6, 0], "b": T1[2], "t": "d", "col": "#3E7BFA"}])
P1 = tri(60, 50); DP = [3.8, 0]
PAIR1I = poly(P1, angs=[{"at": 0, "t": "p"}, {"at": 2, "t": "r"}], ext=[{"at": 1, "t": "q"}], extra=[{"a": DP, "b": P1[2]}], arcs=[{"c": DP, "a": P1[2], "b": [0, 0], "t": "s", "col": "#3E7BFA", "r": 1.2}])
P2 = tri(40, 70)
PAIR1W = poly(P2, angs=[{"at": 0, "t": "t"}, {"at": 1, "t": "v"}, {"at": 2, "t": "w"}, {"at": 2, "t": "u", "out": True}])
ACT2 = bmod([("", [(1, "x", A1), (1, "x", A3), (1, "x", A3), (1, "x", A2), (8 / 7, "40°", A4)])], top="180°")

Ld = {
 "id": "U11-L2", "unit": "Year 8 · Angles in polygons", "title": "Interior angles 1",
 "objectives": [
  {"n": "1", "short": "Interior angles", "head": "Interior angles of a triangle",
   "text": "I can pick out the interior angles of a triangle and use the fact that they add up to 180°.",
   "pos": "Recall the sum of interior angles in a triangle; understand what is, and isn't, an interior angle", "cycle": "Part 1"},
  {"n": "2", "short": "Bar models", "head": "Missing angles with bar models",
   "text": "I can use a bar model of 180° to find angles given as a ratio or as expressions.",
   "pos": "Experience connecting geometric problems and bar models", "cycle": "Part 2"}],
 "timing": TIMING("pick out interior angles and use 180°", "use bar models to find missing angles"), "pace": PACE,
 "resources": "Exit ticket B slips. Paper triangles to tear (optional).",
 "prereq": [
  {"title": "Angles on a straight line", "remind": "They add up to 180°.", "eg": "125° and 55°"},
  {"title": "Angles round a point", "remind": "They add up to 360°.", "eg": "80° and 280°"},
  {"title": "Sharing in a ratio", "remind": "Add the parts, divide, then multiply.", "eg": "60 in 1 : 2 → 20, 40"}],
 "explore": {"title": "drag the corners",
  "intro": "Drag the corners of the triangle. The three interior angles change, but watch their total. Tick the box to show some angles that are NOT interior angles.",
  "prompts": ["Can you make one angle bigger without changing the total?", "Can you make a triangle with a reflex interior angle?", "What do the outside angles add up to?", "Which angle at a corner is the interior one?"]},
 "keywords": [KW["interior angle"], KW["reflex angle"], KW["vertex"], KW["angle sum"]],
 "doNow": [
  {"tag": "YESTERDAY · U11 L1 Polygons", "q": "How many diagonals can be drawn from one vertex of a decagon?", "a": "7"},
  {"tag": "LAST WEEK · U10 L6 Median and range from scatter graphs", "q": "Seven crosses have y values 12, 30, 18, 25, 40, 33 and 21. What is the median y value?", "a": "25"},
  {"tag": "LAST MONTH · U9 L6 Using the mean", "q": "The mean of 5 numbers is 8. What is their total?", "a": "40"},
  {"tag": "LAST YEAR · Y7 U12 L2 Rotation", "q": "A shape is turned 90° clockwise and then 180° clockwise. How far clockwise has it turned altogether?", "a": "270°"}],
 "work": {"dn2": True},
 "cycles": [
  {"short": "Interior angles", "title": "Interior angles of a triangle", "los": "Objective 1", "sectionAnim": "tri180",
   "concept": {"title": "Inside the triangle, at a vertex",
    "points": ["An interior angle is inside the shape, at a vertex, between the two sides that meet there.",
               "The three interior angles of any triangle add up to 180°.",
               "Not every angle you can see is an interior angle: the angle outside a vertex, an angle between a side and a side carried on, or an angle at a point that isn't a vertex are not interior angles."],
    "key": "Interior: inside, at a vertex, between two sides. Three of them make 180°.",
    "graph": poly(tri(55, 60), labels=["A", "B", "C"], angs=[{"at": 0, "t": "a"}, {"at": 1, "t": "b"}, {"at": 2, "t": "c"}]),
    "notes": "Tear the corners off a paper triangle and line them up: a straight line."},
   "pairs": [
    {"change": "a different set of angles.",
     "method": {"title": "Is it an interior angle?", "steps": [["Is the angle at a vertex of the triangle?", "s isn't"], ["Is it inside the triangle?", "q is outside"], ["Is it between two of the triangle's sides?", "p and r: yes"]]},
     "ido": {"q": "How many of the marked angles are interior angles of the big triangle?", "steps": ["s out", "q out", "2"], "graph": PAIR1I},
     "wedo": {"q": "How many of the marked angles are interior angles of the triangle?", "steps": ["all at vertices", "u is outside", "3"], "graph": PAIR1W}},
    {"change": "different angles.",
     "method": {"title": "The third angle", "steps": [["Add the two angles you know.", "52 + 71 = 123"], ["Take the total from 180°.", "180 − 123"], ["That's the third angle.", "57°"]]},
     "ido": {"q": "Find the angle x.", "steps": ["123", "180 − 123", "57°"], "graph": poly(tri(52, 71), angs=[{"at": 0, "t": "52°"}, {"at": 1, "t": "71°"}, {"at": 2, "t": "x"}])},
     "wedo": {"q": "Find the angle x.", "steps": ["143", "180 − 143", "37°"], "graph": poly(tri(38, 105), angs=[{"at": 0, "t": "38°"}, {"at": 1, "t": "105°"}, {"at": 2, "t": "x"}])}},
    {"change": "the other angle given.",
     "method": {"title": "Isosceles triangles", "steps": [["The two base angles are equal.", "x and x"], ["Take the top angle from 180°.", "180 − 40 = 140"], ["Share between the two base angles.", "140 ÷ 2 = 70°"]]},
     "ido": {"q": "This triangle is isosceles. Find the base angle x.", "steps": ["equal", "140", "70°"], "graph": poly(tri(70, 70), eq=[1, 2], angs=[{"at": 2, "t": "40°"}, {"at": 0, "t": "x"}])},
     "wedo": {"q": "This triangle is isosceles. Find the top angle y.", "steps": ["both 65°", "65 + 65 = 130", "180 − 130 = 50°"], "graph": poly(tri(65, 65), eq=[1, 2], angs=[{"at": 0, "t": "65°"}, {"at": 2, "t": "y"}])}}],
   "cloze": {"text": "An {interior} angle is inside a shape, at a {vertex}. The interior angles of a triangle add up to {180}°. An angle outside the triangle is {not} an interior angle.",
             "extra": ["360", "exterior", "side"]},
   "mcqs": [
    {"q": "An isosceles triangle has base angles of 70°. What is the top angle?", "opts": ["40°", "110°", "70°", "20°"], "ans": "A",
     "why": ["✓ 180 − 140", "180 − 70: used one base angle", "That's a base angle", "90 − 70"], "notes": "B: forgot there are two base angles."},
    {"q": "Which set of angles could be the interior angles of a triangle?", "opts": ["50°, 60°, 70°", "90°, 90°, 10°", "60°, 60°, 70°", "100°, 50°, 40°"], "ans": "A",
     "why": ["✓ 180°", "190°", "190°", "190°"], "notes": "Each wrong set adds to 190°."}],
   "miscons": [
    {"who": "Sam", "task": "Find the angle x.",
     "lines": ["the angles are 50° and 120°", "50 + 120 = 170", "so x = 180 − 170 = 10°"], "wrong": 0,
     "why": "The 120° angle is outside the triangle: it's between side AB carried on and side BC. The interior angle at B is 180 − 120 = 60°.",
     "fix": ["the interior angle at B is 180 − 120 = 60°", "50 + 60 = 110", "so x = 180 − 110 = 70°"],
     "graph": poly(tri(50, 60), labels=["A", "B", "C"], angs=[{"at": 0, "t": "50°"}, {"at": 2, "t": "x"}], ext=[{"at": 1, "t": "120°"}]), "notes": "Is the 120° inside the triangle?"}],
   "activity": {"title": "Interior angles of a triangle", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many of the marked angles are interior angles of triangle ABC?", "a": "2"},
       {"q": "Two angles of a triangle are 50° and 60°. What is the third angle?", "a": "70°"},
       {"q": "Use the diagram. Angle a is 45° and angle c is 80°. What is the interior angle at B?", "a": "55°"}],
     "yellow": [
       {"q": "Use the diagram. Is angle e an interior angle of triangle ABC?", "a": "No: it is outside the triangle"},
       {"q": "An isosceles triangle has a top angle of 50°. What is each base angle?", "a": "65°"},
       {"q": "Use the diagram. Angle c is 80°. What is the reflex angle r?", "a": "280°"}],
     "red": [
       {"q": "Use the diagram. Angle a is 45° and angle c is 80°. What is angle e?", "a": "125°"},
       {"q": "Mo says a triangle can have two obtuse angles. Is he right?", "a": "No: two obtuse angles add to more than 180°"},
       {"q": "A right-angled triangle is also isosceles. What size is each of its other two angles?", "a": "45°"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "Two angles of a triangle are 35° and 95°. What is the third angle?", "opts": ["50°", "230°", "60°", "130°"], "ans": "A", "fs": "26",
    "why": ["✓ 180 − 130", "360 − 130", "a guess", "the two added"], "notes": "B: used 360°."}},
  {"short": "Bar models", "title": "Missing angles with bar models", "los": "Objective 2", "sectionAnim": "bar180",
   "concept": {"title": "180° as a bar",
    "points": ["Draw the three angles as one bar worth 180°.",
               "For a ratio, every part is an equal box: 1 : 2 : 3 makes 6 boxes, so each box is 180 ÷ 6 = 30°.",
               "For expressions, line up the x boxes and the extra numbers: x, x and x + 30 is three x boxes and 30, so 3x = 150 and x = 50."],
    "key": "Total the boxes, share out the 180°.",
    "graph": bmod([("", [(1, "30°", A1), (2, "60°", A3), (3, "90°", A2)])], top="180°"),
    "notes": "Angles in the ratio 1 : 2 : 3 are 30°, 60° and 90°."},
   "pairs": [
    {"change": "a different ratio.",
     "method": {"title": "Angles in a ratio", "steps": [["Add the parts.", "1 + 2 + 3 = 6"], ["One part = 180 ÷ the total.", "180 ÷ 6 = 30°"], ["Multiply each part.", "30°, 60°, 90°"]]},
     "ido": {"q": "A triangle's angles are in the ratio 1 : 2 : 3. Find the largest angle.", "steps": ["6", "30°", "90°"], "graph": ratio_bar([1, 2, 3])},
     "wedo": {"q": "A triangle's angles are in the ratio 2 : 3 : 4. Find the largest angle.", "steps": ["9", "20°", "80°"], "graph": ratio_bar([2, 3, 4])}},
    {"change": "different expressions.",
     "method": {"title": "Angles as expressions", "steps": [["Count the x boxes and the numbers in the bar.", "3 x's and 30"], ["Take the numbers from 180.", "3x = 150"], ["Divide.", "x = 50"]]},
     "ido": {"q": "A triangle's angles are x, x and x + 30. Find x.", "steps": ["3x + 30", "3x = 150", "50°"], "graph": bmod([("", [(1, "x", A1), (1, "x", A3), (1, "x", A2), (0.6, "30°", A4)])], top="180°")},
     "wedo": {"q": "A triangle's angles are x, 2x and x + 40. Find x.", "steps": ["4x + 40", "4x = 140", "35°"], "graph": ACT2}},
    {"change": "a different fixed angle.",
     "method": {"title": "One angle given", "steps": [["Take the known angle from 180.", "180 − 90 = 90"], ["Share the rest using the boxes.", "p + 2p = 3p = 90"], ["Find the smallest.", "p = 30°"]]},
     "ido": {"q": "One angle of a triangle is 90°. Another is twice the third. Find the smallest angle.", "steps": ["90", "3p = 90", "30°"], "graph": bmod([("", [(3, "90°", A4), (1, "p", A1), (1, "p", A3), (1, "p", A3)])], top="180°")},
     "wedo": {"q": "One angle of a triangle is 45°. Another is 4 times the third. Find the smallest angle.", "steps": ["135", "5p = 135", "27°"], "graph": bmod([("", [(5 / 3, "45°", A4), (1, "p", A1)] + [(1, "p", A3)] * 4)], top="180°")}}],
   "cloze": {"text": "Draw the three angles as a bar worth {180}°. For angles in the ratio 1 : 2 : 3 there are {6} equal boxes, so each box is {30}°.",
             "extra": ["360", "3", "60"]},
   "mcqs": [
    {"q": "A triangle's angles are x, x and x + 30. What is x?", "opts": ["50°", "60°", "70°", "40°"], "ans": "A",
     "why": ["✓ 3x = 150", "Ignored the 30", "Added the 30", "a guess"], "notes": ""},
    {"q": "A triangle's angles are in the ratio 2 : 3 : 4. What is the smallest angle?", "opts": ["40°", "20°", "60°", "80°"], "ans": "A",
     "why": ["✓ 2 × 20", "One part, not two", "180 ÷ 3", "The largest"], "notes": "B: found one part but stopped."}],
   "miscons": [
    {"who": "Leo", "task": "A triangle's angles are in the ratio 1 : 2 : 3. Find them.",
     "lines": ["1 + 2 + 3 = 6 parts", "180 ÷ 3 = 60", "so the angles are 60°, 120° and 180°"], "wrong": 1,
     "why": "Leo divided by the number of angles (3), not by the number of parts (6). His angles add up to 360°.",
     "fix": ["1 + 2 + 3 = 6 parts", "180 ÷ 6 = 30", "so the angles are 30°, 60° and 90°"],
     "graph": ratio_bar([1, 2, 3]), "notes": "Check: do the answers add to 180°?"}],
   "activity": {"title": "Missing angles with bar models", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the bar model. The angles are x, 2x and x + 40. How many x boxes are there?", "a": "4"},
       {"q": "Use the bar model. The whole bar is 180°. What is 4x?", "a": "140°"},
       {"q": "Use the bar model. Find x.", "a": "35°"}],
     "yellow": [
       {"q": "A triangle's angles are in the ratio 1 : 1 : 2. Find the largest angle.", "a": "90°"},
       {"q": "A triangle's angles are x, x + 10 and x + 20. Find x.", "a": "50°"},
       {"q": "A triangle's angles are in the ratio 2 : 3 : 5. Find the smallest angle.", "a": "36°"}],
     "red": [
       {"q": "One angle of a triangle is 40°. The other two are in the ratio 3 : 4. Find the largest angle.", "a": "80°"},
       {"q": "A triangle's angles are x, 2x and 3x − 30. Find the largest angle.", "a": "75°"},
       {"q": "A triangle's angles are in the ratio 1 : 1 : 4. Find the largest angle.", "a": "120°"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The roof",
    "context": "The end of a roof is an isosceles triangle. The angle at the top is 3 times each angle at the bottom.",
    "question": "(a) Draw a bar model. How many equal boxes make 180°? (b) Find each bottom angle. (c) Find the top angle.",
    "think": ["Bottom, bottom, and top = 3 bottoms.", "180 ÷ the number of boxes.", "3 × a bottom angle."],
    "graph": poly(tri(36, 36), eq=[1, 2], angs=[{"at": 0, "t": "b"}, {"at": 1, "t": "b"}, {"at": 2, "t": "3b"}]),
    "answer": ["(a) 1 + 1 + 3 = 5 boxes.", "(b) 180 ÷ 5 = 36°.", "(c) 3 × 36 = 108°."],
    "notes": "Check: 36 + 36 + 108 = 180."},
   "hinge": {"q": "A triangle's angles are in the ratio 1 : 2 : 3. What is the largest angle?", "opts": ["90°", "60°", "120°", "30°"], "ans": "A", "fs": "26",
    "why": ["✓ 3 × 30", "180 ÷ 3", "Used 360°", "One part"], "notes": "B: Leo's mistake."}}],
 "tiered": {
  "bronze": [["LO1", "Diagram 1: find angle C.", "70°"],
             ["LO1", "Diagram 1: find the angle e outside the triangle.", "118°"],
             ["LO1", "Two angles of a triangle are 90° and 35°. Find the third.", "55°"],
             ["LO1", "What size is each angle of an equilateral triangle?", "60°"],
             ["LO2", "A triangle's angles are in the ratio 1 : 2 : 3. Find each angle.", "30°, 60°, 90°"]],
  "silver": [["LO1", "An isosceles triangle has one angle of 100°. Find the other two.", "40° and 40°"],
             ["LO1", "An isosceles triangle has one angle of 40°. Find the other two. (There are two answers.)", "70° and 70°, or 40° and 100°"],
             ["LO2", "A triangle's angles are x, 2x and 3x. Find x.", "30°"],
             ["LO2", "A triangle's angles are x + 15, x + 25 and x + 50. Find x.", "30°"],
             ["LO1", "Diagram 1: show that e = A + C.", "118 = 48 + 70"]],
  "gold": [["LO2", "A triangle's angles are 2x − 10, x + 40 and 3x. Find the largest angle.", "75°"],
           ["LO1", "Explain why a triangle can't have a reflex interior angle.", "A reflex angle is over 180°: too big for the total"],
           ["LO2", "A triangle's angles are in the ratio 1 : 2 : k. The largest is 90°. Find k.", "3"],
           ["LO1", "Explain why the angle outside at B (on the side carried on) equals A + C.", "Both equal 180° − B"],
           ["LO2", "Which has the bigger smallest angle: angles in the ratio 1 : 2 : 3, or 2 : 3 : 4?", "2 : 3 : 4 (40° v 30°)"]]},
 "exitA": [{"q": "Two angles of a triangle are 47° and 68°. Find the third angle.", "a": "65°"},
           {"q": "A triangle's angles are in the ratio 1 : 3 : 5. Find the largest angle.", "a": "100°"}],
 "exitB": [{"q": "Two angles of a triangle are 53° and 72°. Find the third angle.", "a": "55°"},
           {"q": "A triangle's angles are in the ratio 2 : 3 : 7. Find the largest angle.", "a": "105°"}],
 "plenary": {"q": "How do you know which angles are interior angles? Why does a bar model help with ratios?",
   "follow": "Next lesson: finding triangles inside bigger polygons.",
   "graph": poly(tri(55, 60), labels=["A", "B", "C"], angs=[{"at": 0, "t": "a"}, {"at": 1, "t": "b"}, {"at": 2, "t": "c"}], ext=[{"at": 1, "t": "not interior", "c": "#9AA5BF"}]),
   "notes": "Inside, at a vertex, between two sides."},
}
save(Ld, "u11-l2")
