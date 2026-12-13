# Builds u12-l7.json: Year 8 Unit 12 Lesson 7, Bearing intersections
# L.O.1 where two bearings meet (at most once; parallel bearings never meet; the triangle the two bearings make; compass points)
# L.O.2 finding a position from its bearings from two other points (on a square grid)
import sys; sys.path.insert(0, "/home/claude/web/u12lib")
from common import *
from draw7 import cross, gridx
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t

ACT1 = cross(50, 320)
ACT2 = gridx([0, 0], [6, 0], 45, 315)

Ld = {
 "id": "U12-L7", "unit": "Year 8 · Bearings", "title": "Bearing intersections",
 "objectives": [
  {"n": "1", "short": "Meeting", "head": "Where two bearings meet",
   "text": "I can explain why lines on two bearings from different points meet at most once, and find the angles in the triangle they make.",
   "pos": "Understand two bearings from separate positions will intersect at most one time; experience visualising the intersection of bearings as they relate to compass points", "cycle": "Part 1"},
  {"n": "2", "short": "Position", "head": "Finding a position",
   "text": "I can find the exact position of a point from its bearings from two other points.",
   "pos": "Be able to find an exact position from its bearing from 2 other positions", "cycle": "Part 2"}],
 "timing": TIMING("where two bearings meet", "finding a position"), "pace": PACE,
 "resources": "Squared paper. Exit ticket B slips.",
 "prereq": [
  {"title": "Compass points", "remind": "NE is 045°, SE is 135°, SW is 225° and NW is 315°.", "eg": "north-west is 315°"},
  {"title": "Angles in a triangle", "remind": "The three angles of a triangle add up to 180°.", "eg": "40° and 60° leave 80°"},
  {"title": "Coordinates", "remind": "Across first, then up: (x, y).", "eg": "(3, 2) is 3 right and 2 up"}],
 "explore": {"title": "two bearings meeting",
  "intro": "B is due east of A. Turn the line from A and the line from B. The panel shows whether they meet, and the angles of the triangle when they do.",
  "prompts": ["Can you make the two lines meet twice?", "Make the two bearings the same. What happens?", "When they meet, add the angle at A and the angle at B. What do you notice?", "Make the lines point away from each other. Do they ever meet?"]},
 "keywords": [KW["intersection"], KW["compass point"], KW["parallel lines"]],
 "doNow": [
  {"tag": "YESTERDAY · U12 L6 Generalising A from B and B from A", "q": "The bearing of B from A is 075°. Find the bearing of A from B.", "a": "255°"},
  {"tag": "LAST WEEK · U12 L3 Bearings and polar grids", "q": "A square has corners 5 units from O on bearings 045°, 135° and 225°. What is the bearing of the fourth corner?", "a": "315°"},
  {"tag": "LAST MONTH · U11 L3 Interior angles 2", "q": "In triangle ABC inside a pentagon, angle ABC is 108° and angle BAC is 36°. Find angle BCA.", "a": "36°"},
  {"tag": "LAST YEAR · Y7 U14 L3 Fair shares", "q": "4 chocolate bars are shared equally between 5 children. What fraction of a bar does each child get?", "a": "4/5"}],
 "cycles": [
  {"short": "Meeting", "title": "Where two bearings meet", "los": "Objective 1", "sectionAnim": "meet",
   "concept": {"title": "Two lines, one crossing",
    "points": ["A bearing from A is a straight line out of A. A bearing from B is a straight line out of B.",
               "Two straight lines cross at most once. If the bearings are the same, the lines are parallel and never meet.",
               "Where they meet, A, B and C make a triangle. Measure its angles from the line AB, not from north."],
    "key": "Two bearings from different points meet at most once.",
    "graph": cross(50, 310),
    "notes": "Angle CAB = 90 − 50 = 40°, angle CBA = 310 − 270 = 40°, so angle ACB = 100°."},
   "pairs": [
    {"change": "compass points.",
     "method": {"title": "Sketch with compass points", "steps": [["The bearing of C from A.", "045°"], ["The bearing of C from B.", "315°"], ["Where the two lines cross.", "C is north of the middle of AB"]]},
     "ido": {"q": "B is due east of A. C is north-east of A and north-west of B. Where is C?", "steps": ["045°", "315°", "C is north of the middle of AB"], "graph": cross(45, 315)},
     "wedo": {"q": "B is due east of A. C is south-east of A and south-west of B. Where is C?", "steps": ["135°", "225°", "C is south of the middle of AB"], "graph": cross(135, 225)}},
    {"change": "the angles in the triangle.",
     "method": {"title": "Angles in the triangle", "steps": [["Angle CAB: from AB (east) to AC.", "90 − 50 = 40°"], ["Angle CBA: from BA (west) to BC.", "310 − 270 = 40°"], ["Angle ACB: angles in a triangle.", "180 − 40 − 40 = 100°"]]},
     "ido": {"q": "B is due east of A. C is on a bearing of 050° from A and 310° from B. Find angle ACB.", "steps": ["90 − 50 = 40°", "310 − 270 = 40°", "180 − 40 − 40 = 100°"], "graph": cross(50, 310)},
     "wedo": {"q": "B is due east of A. C is on a bearing of 030° from A and 300° from B. Find angle ACB.", "steps": ["90 − 30 = 60°", "300 − 270 = 30°", "180 − 60 − 30 = 90°"], "graph": cross(30, 300)}},
    {"change": "do they meet?",
     "method": {"title": "Do they meet?", "steps": [["The angle at A, between AB and the line from A.", "90 − 70 = 20°"], ["The angle at B, between BA and the line from B.", "90 + 20 = 110°"], ["Less than 180° in total: they meet once. 180°: parallel, never.", "130°: yes, once"]]},
     "ido": {"q": "B is due east of A. Does a line on 070° from A meet a line on 020° from B?", "steps": ["90 − 70 = 20°", "90 + 20 = 110°", "130°: yes, once"], "graph": cross(70, 20)},
     "wedo": {"q": "B is due east of A. Does a line on 040° from A meet a line on 040° from B?", "steps": ["90 − 40 = 50°", "90 + 40 = 130°", "180°: parallel, never"]}}],
   "cloze": {"text": "Two lines from different points meet at {most} once. If the two bearings are the {same}, the lines are {parallel} and never meet. For the angles in the triangle, measure from the line {AB}, not from north.",
             "extra": ["twice", "north", "different"]},
   "mcqs": [
    {"q": "Lines on two bearings start at different points A and B. At most how many times can they meet?", "opts": ["Once", "Twice", "Never", "As many times as you like"], "ans": "A",
     "why": ["✓ Two straight lines cross at most once", "Straight lines can't cross back", "They can meet, unless they're parallel", "Only if they're the same line"], "notes": ""},
    {"q": "B is due east of A. C is south-east of A and south-west of B. Where is C?", "opts": ["South of the middle of AB", "North of the middle of AB", "Due south of A", "Due east of B"], "ans": "A",
     "why": ["✓ 135° from A and 225° from B: a mirror image", "South-east is below AB", "Due south of A would be 180°", "East of B is 090° from B"], "notes": "Sketch it."}],
   "miscons": [
    {"who": "Leo", "task": "B is due east of A. C is on a bearing of 060° from A and 330° from B. Find angle ACB.",
     "lines": ["angle CAB = 60°", "angle CBA = 330 − 270 = 60°", "angle ACB = 180 − 60 − 60 = 60°"], "wrong": 0,
     "why": "060° is measured from north, but angle CAB is between AB (east) and AC. So angle CAB = 90 − 60 = 30°.",
     "fix": ["angle CAB = 90 − 60 = 30°", "angle CBA = 330 − 270 = 60°", "angle ACB = 180 − 30 − 60 = 90°"],
     "graph": cross(60, 330), "notes": "The bearing and the triangle's angle share the line AC, not the line AB."}],
   "activity": {"title": "Where two bearings meet", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. B is due east of A. Find angle CAB.", "a": "40°"},
       {"q": "Use the diagram. Find angle CBA.", "a": "50°"},
       {"q": "Use the diagram. Find angle ACB.", "a": "90°"}],
     "yellow": [
       {"q": "B is due east of A. C is north-east of A and north-west of B. Find angle ACB.", "a": "90°"},
       {"q": "B is due east of A. C is on a bearing of 070° from A and 300° from B. Find angle ACB.", "a": "130°"},
       {"q": "B is due east of A. Does a line on 040° from A meet a line on 040° from B?", "a": "No: they're parallel"}],
     "red": [
       {"q": "B is due east of A. A line on 080° from A meets a line on 010° from B at C. Find angle ACB.", "a": "70°"},
       {"q": "B is due east of A. C is on a bearing of x° from A and 300° from B. Angle ACB = 90°. Find x.", "a": "30"},
       {"q": "B is due north of A. C is on a bearing of 030° from A and 120° from B. Find angle ACB.", "a": "90°"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "B is due east of A. Which pair of lines never meet?", "opts": ["045° from A and 045° from B", "045° from A and 315° from B", "060° from A and 300° from B", "080° from A and 010° from B"], "ans": "A", "fs": "24",
    "why": ["✓ The same bearing: parallel", "They meet north of AB", "They meet north of AB", "20° + 100° = 120°: they meet"], "notes": "The same bearing from two points: parallel lines."}},
  {"short": "Position", "title": "Finding a position", "los": "Objective 2", "sectionAnim": "grid",
   "concept": {"title": "Where the lines cross",
    "points": ["On a grid, draw the line from each point on its bearing.",
               "045° goes 1 right and 1 up each step. 315° goes 1 left and 1 up. 090° and 270° go along, 000° and 180° go up and down.",
               "C is the one point on both lines: read its coordinates where they cross."],
    "key": "Two bearings from two points fix one exact position.",
    "graph": gridx([0, 0], [6, 0], 45, 315),
    "notes": "From A: (1, 1), (2, 2), (3, 3). From B: (5, 1), (4, 2), (3, 3). They cross at (3, 3)."},
   "pairs": [
    {"change": "two diagonal bearings.",
     "method": {"title": "Step along both lines", "steps": [["From A on 045°: 1 right, 1 up.", "(1, 1), (2, 2), (3, 3)"], ["From B on 315°: 1 left, 1 up.", "(5, 1), (4, 2), (3, 3)"], ["Where they cross.", "C (3, 3)"]]},
     "ido": {"q": "A is at (0, 0) and B is at (6, 0). C is on a bearing of 045° from A and 315° from B. Find C.", "steps": ["(1, 1), (2, 2), (3, 3)", "(5, 1), (4, 2), (3, 3)", "C (3, 3)"], "graph": gridx([0, 0], [6, 0], 45, 315)},
     "wedo": {"q": "A is at (0, 0) and B is at (8, 0). C is on a bearing of 135° from A and 225° from B. Find C.", "steps": ["(1, −1), (2, −2), (3, −3), (4, −4)", "(7, −1), (6, −2), (5, −3), (4, −4)", "C (4, −4)"], "graph": gridx([0, 0], [8, 0], 135, 225)}},
    {"change": "one straight bearing.",
     "method": {"title": "A straight bearing and a diagonal", "steps": [["From A on 000°: straight up, so x stays 0.", "x = 0"], ["From B on 315°: 1 left, 1 up.", "(3, 1), (2, 2), (1, 3), (0, 4)"], ["Where they cross.", "C (0, 4)"]]},
     "ido": {"q": "A is at (0, 0) and B is at (4, 0). C is on a bearing of 000° from A and 315° from B. Find C.", "steps": ["x = 0", "(3, 1), (2, 2), (1, 3), (0, 4)", "C (0, 4)"], "graph": gridx([0, 0], [4, 0], 0, 315)},
     "wedo": {"q": "A is at (0, 0) and B is at (2, 6). C is on a bearing of 090° from A and 135° from B. Find C.", "steps": ["y = 0", "(3, 5), (4, 4) … (8, 0)", "C (8, 0)"], "graph": gridx([0, 0], [2, 6], 90, 135)}},
    {"change": "a bearing from the new point.",
     "method": {"title": "A bearing from C", "steps": [["Find C first.", "C (3, 3)"], ["C is 315° from B, so B from C is the bearing back.", "315 − 180"], ["The bearing of B from C.", "135°"]]},
     "ido": {"q": "A is at (0, 0) and B is at (6, 0). C is on a bearing of 045° from A and 315° from B. Find the bearing of B from C.", "steps": ["C (3, 3)", "315 − 180", "135°"]},
     "wedo": {"q": "A is at (0, 0) and B is at (8, 0). C is on a bearing of 135° from A and 225° from B. Find the bearing of A from C.", "steps": ["C (4, −4)", "135 + 180", "315°"]}}],
   "cloze": {"text": "On a grid, 045° goes 1 {right} and 1 up each step. 315° goes 1 {left} and 1 up. The position is where the two lines {cross}: the only point on {both} lines.",
             "extra": ["down", "parallel", "twice"]},
   "mcqs": [
    {"q": "A is at (0, 0). Which point is on a bearing of 045° from A?", "opts": ["(3, 3)", "(3, 0)", "(0, 3)", "(3, −3)"], "ans": "A",
     "why": ["✓ 1 right, 1 up, three times", "That's 090° (due east)", "That's 000° (due north)", "That's 135° (south-east)"], "notes": ""},
    {"q": "B is at (6, 0). Which point is on a bearing of 315° from B?", "opts": ["(4, 2)", "(8, 2)", "(4, −2)", "(6, 2)"], "ans": "A",
     "why": ["✓ 2 left, 2 up", "That's 045° (north-east)", "That's 225° (south-west)", "That's 000° (due north)"], "notes": "315° is north-west: left and up."}],
   "miscons": [
    {"who": "Maya", "task": "A is at (0, 0) and B is at (6, 0). C is on a bearing of 045° from A and 315° from B. Find C.",
     "lines": ["from A on 045°: (1, 1), (2, 2), (3, 3)", "from B on 315°: (7, 1), (8, 2), (9, 3)", "the lines never meet"], "wrong": 1,
     "why": "315° is north-west: 1 LEFT and 1 up each step. From B: (5, 1), (4, 2), (3, 3).",
     "fix": ["from A on 045°: (1, 1), (2, 2), (3, 3)", "from B on 315°: (5, 1), (4, 2), (3, 3)", "they cross at C (3, 3)"],
     "graph": gridx([0, 0], [6, 0], 45, 315), "notes": "Say the compass point first: 315° is NW."}],
   "activity": {"title": "Finding a position", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Write the coordinates of C.", "a": "(3, 3)"},
       {"q": "Use the diagram. What is the bearing of C from B?", "a": "315°"},
       {"q": "Use the diagram. What is the bearing of B from C?", "a": "135°"}],
     "yellow": [
       {"q": "A is at (0, 0) and B is at (8, 0). C is on a bearing of 045° from A and 315° from B. Find C.", "a": "(4, 4)"},
       {"q": "A is at (0, 0) and B is at (5, 3). C is due north of A and due west of B. Find C.", "a": "(0, 3)"},
       {"q": "A is at (0, 0) and B is at (4, 0). C is on a bearing of 000° from A and 315° from B. Find C.", "a": "(0, 4)"}],
     "red": [
       {"q": "A is at (1, 1) and B is at (7, 3). C is on a bearing of 045° from A and 270° from B. Find C.", "a": "(3, 3)"},
       {"q": "A is at (0, 0) and B is at (6, 0). C is on a bearing of 045° from A and 315° from B. What is the bearing of A from C?", "a": "225°"},
       {"q": "A is at (0, 0) and B is at (2, 8). C is on a bearing of 090° from A and 135° from B. Find C.", "a": "(10, 0)"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The lost hiker",
    "context": "Two rangers are at A (0, 0) and B (9, 1). Each square is 1 km. The lost hiker is on a bearing of 045° from A and 315° from B.",
    "question": "(a) Find the hiker's x-coordinate. (b) Find the hiker's y-coordinate. (c) Find the bearing of B from the hiker.",
    "think": ["Step along each line on squared paper: 045° is 1 right, 1 up; 315° is 1 left, 1 up.", "Where do the two lines cross?", "The bearing of B from the hiker is the bearing back of 315°."],
    "graph": gridx([0, 0], [9, 1], 45, 315, showC=False, lines=False),
    "answer": ["(a) From A: (1, 1), (2, 2) … From B: (8, 2), (7, 3), (6, 4), (5, 5). They cross at x = 5.", "(b) y = 5.", "(c) 315 − 180 = 135°."],
    "notes": "Check: (5, 5) is 5 right and 5 up from A, and 4 left and 4 up from B."},
   "hinge": {"q": "A is at (0, 0) and B is at (4, 0). C is on a bearing of 045° from A and 315° from B. Where is C?", "opts": ["(2, 2)", "(4, 4)", "(2, −2)", "(0, 4)"], "ans": "A", "fs": "26",
    "why": ["✓ (1, 1), (2, 2) from A; (3, 1), (2, 2) from B", "That's on the line from A, but not from B", "That's south: 135° and 225°", "That's 000° from A"], "notes": "Step along both lines."}}],
 "tiered": {
  "bronze": [
   item("LO1", "B is due east of A. C is north-east of A and north-west of B. Write the bearing of C from A and the bearing of C from B.", "045° and 315°",
        ["North-east: 045°", "North-west: 315°"],
        tw("B is due east of A. C is south-east of A and south-west of B. Write the bearing of C from A and the bearing of C from B.", "135° and 225°", ["South-east: 135°", "South-west: 225°"])),
   item("LO1", "Use the diagram. B is due east of A. Find angle ACB.", "100°",
        ["Angle CAB = 90 − 50 = 40°", "Angle CBA = 310 − 270 = 40°", "Angle ACB = 180 − 40 − 40 = 100°"],
        tw("Use the diagram. B is due east of A. Find angle ACB.", "90°", ["Angle CAB = 90 − 30 = 60°", "Angle CBA = 300 − 270 = 30°", "Angle ACB = 180 − 60 − 30 = 90°"], cross(30, 300)),
        cross(50, 310)),
   item("LO2", "A is at (0, 0) and B is at (6, 0). C is on a bearing of 045° from A and 315° from B. Find the coordinates of C.", "(3, 3)",
        ["From A: (1, 1), (2, 2), (3, 3)", "From B: (5, 1), (4, 2), (3, 3)", "C (3, 3)"],
        tw("A is at (0, 0) and B is at (10, 0). C is on a bearing of 045° from A and 315° from B. Find the coordinates of C.", "(5, 5)", ["From A: (1, 1) … (5, 5)", "From B: (9, 1) … (5, 5)", "C (5, 5)"])),
   item("LO2", "A is at (0, 0) and B is at (4, 2). C is due east of A and due south of B. Find C.", "(4, 0)",
        ["Due east of A: y = 0", "Due south of B: x = 4", "C (4, 0)"],
        tw("A is at (0, 0) and B is at (5, 4). C is due north of A and due west of B. Find C.", "(0, 4)", ["Due north of A: x = 0", "Due west of B: y = 4", "C (0, 4)"])),
   item("LO1", "Can lines on two bearings from different points meet twice? Explain.", "No: two straight lines cross at most once.",
        ["Says no", "The lines are straight, so they keep the same direction", "Once they've crossed, they move apart"],
        tw("B is due east of A. Do lines on 050° from A and 050° from B meet? Explain.", "No: the same bearing means parallel lines, which never meet.", ["Says no", "The same bearing: parallel", "Parallel lines never meet"]))],
  "silver": [
   item("LO1", "B is due east of A. C is on a bearing of 070° from A and 300° from B. Find angle ACB.", "130°",
        ["Angle CAB = 90 − 70 = 20°", "Angle CBA = 300 − 270 = 30°", "Angle ACB = 180 − 20 − 30 = 130°"],
        tw("B is due east of A. C is on a bearing of 020° from A and 340° from B. Find angle ACB.", "40°", ["Angle CAB = 90 − 20 = 70°", "Angle CBA = 340 − 270 = 70°", "Angle ACB = 180 − 70 − 70 = 40°"])),
   item("LO2", "A is at (0, 0) and B is at (2, 6). C is on a bearing of 090° from A and 135° from B. Find C.", "(8, 0)",
        ["From A on 090°: y = 0", "From B on 135°: (3, 5), (4, 4) … (8, 0)", "C (8, 0)"],
        tw("A is at (0, 0) and B is at (1, 5). C is on a bearing of 090° from A and 135° from B. Find C.", "(6, 0)", ["From A on 090°: y = 0", "From B on 135°: (2, 4), (3, 3) … (6, 0)", "C (6, 0)"])),
   item("LO1", "B is due east of A. Does a line on 080° from A meet a line on 010° from B? Explain.", "Yes: the angles at A and B are 10° and 100°, which add up to less than 180°.",
        ["Angle at A = 90 − 80 = 10°", "Angle at B = 90 + 10 = 100°", "10 + 100 = 110, less than 180, so they meet once"],
        tw("B is due east of A. Does a line on 030° from A meet a line on 060° from B? Explain.", "No: the angles at A and B are 60° and 150°, which add up to more than 180°.",
           ["Angle at A = 90 − 30 = 60°", "Angle at B = 90 + 60 = 150°", "60 + 150 = 210, more than 180, so they never meet"])),
   item("LO2", "A is at (0, 0) and B is at (6, 0). C is on a bearing of 045° from A and 315° from B. Find the bearing of A from C.", "225°",
        ["C (3, 3)", "A from C is the bearing back of 045°", "045 + 180 = 225°"],
        tw("A is at (0, 0) and B is at (6, 0). C is on a bearing of 045° from A and 315° from B. Find the bearing of B from C.", "135°", ["C (3, 3)", "B from C is the bearing back of 315°", "315 − 180 = 135°"])),
   item("LO1", "B is due north of A. C is on a bearing of 040° from A and 130° from B. Find angle ACB.", "90°",
        ["Angle CAB = 40° (AB points north)", "Angle ABC = 180 − 130 = 50°", "Angle ACB = 180 − 40 − 50 = 90°"],
        tw("B is due north of A. C is on a bearing of 050° from A and 110° from B. Find angle ACB.", "60°", ["Angle CAB = 50° (AB points north)", "Angle ABC = 180 − 110 = 70°", "Angle ACB = 180 − 50 − 70 = 60°"]))],
  "gold": [
   item("LO1", "B is due east of A. C is on a bearing of 060° from A and x° from B. Angle ACB = 80°. Find x.", "340",
        ["Angle CAB = 90 − 60 = 30°", "Angle CBA = 180 − 30 − 80 = 70°", "x = 270 + 70 = 340"],
        tw("B is due east of A. C is on a bearing of 040° from A and x° from B. Angle ACB = 70°. Find x.", "330", ["Angle CAB = 90 − 40 = 50°", "Angle CBA = 180 − 50 − 70 = 60°", "x = 270 + 60 = 330"])),
   item("LO2", "A is at (1, 2) and B is at (9, 2). C is on a bearing of 045° from A and 315° from B. D is at (5, 10). Find the bearing of C from D.", "180°",
        ["C (5, 6)", "D is directly above C", "The bearing of C from D is 180°"],
        tw("A is at (0, 1) and B is at (8, 1). C is on a bearing of 045° from A and 315° from B. D is at (10, 5). Find the bearing of C from D.", "270°", ["C (4, 5)", "D is directly to the right of C", "The bearing of C from D is 270°"])),
   item("LO1", "B is 6 km due east of A. Lines on 045° from A and 315° from B meet at C. How far north of AB is C? Explain.", "3 km: C is above the middle of AB and the triangle has two 45° angles, so it's as tall as half of AB.",
        ["C is above the middle of AB", "Angles CAB and CBA are both 45°", "So C is 3 km north of AB (half of 6)"],
        tw("B is 10 km due east of A. Lines on 045° from A and 315° from B meet at C. How far north of AB is C? Explain.", "5 km: C is above the middle of AB and the triangle has two 45° angles, so it's as tall as half of AB.",
           ["C is above the middle of AB", "Angles CAB and CBA are both 45°", "So C is 5 km north of AB (half of 10)"])),
   item("LO1", "B is due east of A. Ben says lines on 060° from A and 060° from B meet a long way off. Is he right? Explain.", "No: the same bearing means parallel lines, which never meet.",
        ["Says no", "The same bearing: the lines are parallel", "Parallel lines never meet, however far they go"],
        tw("B is due east of A. Ella says lines on 120° from A and 120° from B meet south of AB. Is she right? Explain.", "No: the same bearing means parallel lines, which never meet.", ["Says no", "The same bearing: the lines are parallel", "Parallel lines never meet"])),
   item("LO2", "A is at (0, 0), B is at (8, 0) and D is at (0, 8). C is on a bearing of 045° from A and 315° from B. Is C on a bearing of 135° from D? Explain.", "Yes: C is (4, 4), and from D on 135°: (1, 7), (2, 6), (3, 5), (4, 4).",
        ["C (4, 4)", "From D on 135°: 1 right, 1 down: (1, 7), (2, 6), (3, 5), (4, 4)", "Yes: all three lines meet at C"],
        tw("A is at (0, 0), B is at (8, 0) and D is at (0, 6). C is on a bearing of 045° from A and 315° from B. Is C on a bearing of 135° from D? Explain.", "No: C is (4, 4), but from D on 135° the line reaches (4, 2).",
           ["C (4, 4)", "From D on 135°: (1, 5), (2, 4), (3, 3), (4, 2)", "No: the line from D misses C"]))]},
 "exitWritten": True,
 "exitA": [{"q": "B is due east of A. C is on a bearing of 060° from A and 300° from B. Find angle ACB.", "a": "120°"},
           {"q": "A is at (0, 0) and B is at (10, 0). C is on a bearing of 045° from A and 315° from B. Find the coordinates of C.", "a": "(5, 5)"}],
 "exitB": [{"q": "B is due east of A. C is on a bearing of 030° from A and 320° from B. Find angle ACB.", "a": "70°"},
           {"q": "A is at (0, 0) and B is at (4, 6). C is due east of A and on a bearing of 135° from B. Find the coordinates of C.", "a": "(10, 0)"}],
 "plenary": {"q": "Why can lines on two bearings from different points meet at most once?",
   "follow": "Next lesson: bearings and loci.",
   "graph": cross(50, 310),
   "notes": "Straight lines keep the same direction: once they've crossed, they only move apart. The same bearing gives parallel lines, which never meet."},
}
save(Ld, "u12-l7")
