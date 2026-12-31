# Builds u4-l2.json: Year 8 Unit 4 Lesson 2, Coordinate grid geometry (equations of horizontal and vertical lines; lines, points and shapes)
import sys; sys.path.insert(0, "/home/claude/web/u4lib")
from common import *
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t

# ---------- checks ----------
def through(p, q):
    """the equation of the horizontal or vertical line through two points"""
    assert p != q and (p[0] == q[0] or p[1] == q[1]); return ("x", p[0]) if p[0] == q[0] else ("y", p[1])
area = lambda x1, x2, y1, y2: abs(x2 - x1) * abs(y2 - y1)
per = lambda x1, x2, y1, y2: 2 * (abs(x2 - x1) + abs(y2 - y1))
# Do Now
assert 4 + -3 == 1 and all(10 + 2 * n < 4 * n for n in (5.1, 9)) and not 10 + 2 * 5 < 4 * 5 and 2 * (7 + 8) == 30 and 5 - (-3) == 8
# cycle 1
assert through((-2, 0), (-2, 3)) == ("x", -2) and through((0, 3), (4, 3)) == ("y", 3)
assert through((-2, 6), (-2, -1)) == ("x", -2) and through((1, -5), (7, -5)) == ("y", -5) and [p for p in [(-1, 4), (4, -1), (-1, -1), (1, -1)] if p[0] == -1] == [(-1, 4), (-1, -1)]
assert (1 + 7) / 2 == 4 and (-3 + 5) / 2 == 1 and 3 * 4 - 8 == 4 and 2 - 5 == -3 and (1 + 7) / 2 == 4 and len(range(-2, 5)) == 7
assert through((-3, 1), (5, 1)) == ("y", 1) and through((5, -2), (5, 3)) == ("x", 5)
# cycle 2
assert area(1, 6, -2, 2) == 20 and per(-3, 2, 0, 3) == 16 and area(-1, 4, 1, 3) == 10
assert area(1, 5, 2, 6) == 16 and per(-2, 4, -1, 3) == 20 and area(-2, 3, 1, 5) == 20 and area(2, 7, -1, 3) == 20 and per(2, 7, -1, 3) == 18
assert 48 / (5 - -3) == 6 and -2 + 6 == 4 and -2 + (6 - 1) == 3 and ((-1 + 7) / 2, (0 + 4) / 2) == (3, 2) and 9 - (-4) == 13
assert area(-2, 6, -1, 4) == 40 and area(-2, 6, -1, 1) == 16 and area(-2, 6, 1, 4) == 24
# practice
assert through((-3, -7), (8, -7)) == ("y", -7) and through((9, 2), (9, -4)) == ("x", 9) and (-6 + 2) / 2 == -2 and (-5 + 3) / 2 == -1
assert (area(0, 7, 0, 3), per(0, 7, 0, 3)) == (21, 20) and (area(-2, 2, -3, 1), per(-2, 2, -3, 1)) == (16, 16) and 3 - 4 == -1 and -2 + 6 == 4
assert {2 + 30 / 6, 2 - 30 / 6} == {7, -3} and {-1 + 20 / 4, -1 - 20 / 4} == {4, -6} and {1 + 5, 1 - 5} == {6, -4} and {2 + 7, 2 - 7} == {9, -5}
assert (1 + 7) / 2 == 4 and (-1 + 5) / 2 == 2 and (area(2, 4, 1, 5), area(4, 9, 1, 5)) == (8, 20) and (area(-1, 5, -2, 0), area(-1, 5, 0, 3)) == (12, 18) and len(range(-4, 5)) == 9 and len(range(-3, 6)) == 9

G5 = (-5, 5, 1)
CON1 = cg(G5, G5, lines=[LN4(vx=3, label="x = 3", lx=3.25, ly=4.2), LN4(0, -2, color="accent2", label="y = −2", lx=-4.8, ly=-1.45)], pts=[P(3, -2, color="accent1")])
ACT1 = cg(G5, G5, lines=[LN4(vx=4, label="A", lx=4.25, ly=4.3), LN4(0, 2, color="accent2", label="B", lx=-4.8, ly=2.4), LN4(vx=-3, color="accent5", label="C", lx=-2.75, ly=4.3), LN4(0, -4, color="accent4", label="D", lx=-4.8, ly=-3.6)])
REC = lambda x1, x2, y1, y2: {"pts": [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], "color": "accent4", "fill": 0.25}
CON2 = cg(G5, G5, lines=[LN4(vx=-1, dash=True), LN4(vx=4, dash=True), LN4(0, 1, color="accent2", dash=True), LN4(0, 3, color="accent2", dash=True)], polys=[REC(-1, 4, 1, 3)])

Ld = {
 "id": "U4-L2", "unit": "Year 8 · Linear graphs", "title": "Coordinate grid geometry",
 "objectives": [
  {"n": "1", "short": "Horizontal and vertical", "head": "Equations of horizontal and vertical lines",
   "text": "I can plot and name horizontal and vertical lines, like x = 3 and y = −2.",
   "pos": "Be able to plot horizontal and vertical lines on the Cartesian plane; be able to identify horizontal and vertical lines on the Cartesian plane", "cycle": "Part 1"},
  {"n": "2", "short": "Lines and shapes", "head": "Lines, points and shapes",
   "text": "I can use coordinates to say whether a point is on a line, find where lines cross, and work with the shapes they make.",
   "pos": "Understand how the equation of a line relates to the coordinates of that line", "cycle": "Part 2"}],
 "timing": TIMING("equations of horizontal and vertical lines", "lines, points and shapes"), "pace": PACE,
 "resources": "Mini whiteboards. Squared paper or printed grids. Exit ticket B slips.",
 "prereq": [
  {"title": "Coordinates in four quadrants", "remind": "x first, then y.", "eg": "(−2, 3): 2 left, 3 up"},
  {"title": "Points that share a coordinate", "remind": "The same x-coordinate: they line up vertically.", "eg": "(2, −1), (2, 3), (2, 5)"},
  {"title": "Area and perimeter of a rectangle", "remind": "Area = length × width; perimeter = all the sides added.", "eg": "4 by 3: area 12, perimeter 14"}],
 "explore": {"title": "the line namer",
  "intro": "A guided investigation, then free play. Look at the points or lines on the grid, choose the equation or the crossing point, then see the line drawn.",
  "prompts": ["Which coordinate stays the same along a vertical line?", "Why is a vertical line x = something, not y = something?", "What is the equation of the x-axis?", "Where do x = 2 and y = −3 meet, and why?"]},
 "keywords": [KW["horizontal"], KW["vertical"], KW["equation of a line"], KW["intersection"], KW["parallel"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U4 L1 Coordinate grids", "q": "Find the point with x-coordinate 4 where x + y = 1.", "a": "(4, −3)"},
  {"tag": "LAST WEEK · Y8 U3 L6 Forming and solving inequalities", "q": "Solve 10 + 2n < 4n.", "a": "n > 5"},
  {"tag": "LAST MONTH · Y8 U2 L3 Perimeter equations", "q": "A rectangle is 7 cm by x cm. Its perimeter is 30 cm. Find x.", "a": "8"},
  {"tag": "LAST YEAR · Y7 U10 L2 Line segments", "q": "How long is the line segment from (−3, 2) to (5, 2)?", "a": "8"}],
 "cycles": [
  {"short": "Horizontal and vertical", "title": "Equations of horizontal and vertical lines", "los": "Objective 1", "sectionAnim": "hv",
   "concept": {"title": "One coordinate stays the same",
    "points": ["Every point on the vertical line x = 3 has x-coordinate 3: (3, −4), (3, 0), (3, 4).",
               "Every point on the horizontal line y = −2 has y-coordinate −2.",
               "The x-axis is the line y = 0. The y-axis is the line x = 0."],
    "key": "x = a number: vertical. y = a number: horizontal.",
    "graph": CON1,
    "notes": "The marked point (3, −2) is on both lines. Ask which line is x = 0, and why."},
   "pairs": [
    {"change": "naming a line.",
     "method": {"title": "Name a line", "steps": [["Read two points on the line.", "(−2, 0), (−2, 3)"], ["Spot the coordinate that stays the same.", "x is −2 both times"], ["Write the equation.", "x = −2"]]},
     "ido": {"q": "Write the equation of line A.", "steps": ["Points on A: (−2, 0), (−2, 3)", "x is −2 every time", "x = −2"], "graph": cg(G5, G5, lines=[LN4(vx=-2, label="A", lx=-1.75, ly=4.3)])},
     "wedo": {"q": "Write the equation of line B.", "steps": ["Points on B: (0, 3), (4, 3)", "y is 3 every time", "y = 3"], "graph": cg(G5, G5, lines=[LN4(0, 3, color="accent2", label="B", lx=-4.8, ly=3.4)])}},
    {"change": "drawing a line.",
     "method": {"title": "Draw a line", "steps": [["Write points that fit the equation.", "y = −1: (−3, −1), (0, −1), (4, −1)"], ["Plot them.", "side by side"], ["Join them with a straight line.", "a horizontal line"]]},
     "ido": {"q": "Draw the line y = −1.", "steps": ["(−3, −1), (0, −1), (4, −1)", "Plot the points", "Join them: a horizontal line"], "graph": cg(G5, G5, pts=[P(-3, -1), P(0, -1), P(4, -1)], lines=[LN4(0, -1, color="accent2", label="y = −1", lx=-4.8, ly=-1.6)])},
     "wedo": {"q": "Draw the line x = 4.", "steps": ["(4, −2), (4, 0), (4, 3)", "Plot the points", "Join them: a vertical line"], "graph": cg(G5, G5, pts=[P(4, -2), P(4, 0), P(4, 3)], lines=[LN4(vx=4, label="x = 4", lx=2.3, ly=4.3)])}},
    {"change": "the axes.",
     "method": {"title": "The axes are lines", "steps": [["Points on the x-axis have y-coordinate 0.", "(−4, 0), (2, 0)"], ["So the x-axis is a line.", "y = 0"], ["Points on the y-axis have x-coordinate 0.", "x = 0"]]},
     "ido": {"q": "What is the equation of the x-axis?", "steps": ["Points on it: (−4, 0), (1, 0), (5, 0)", "y is 0 every time", "y = 0"]},
     "wedo": {"q": "What is the equation of the y-axis?", "steps": ["Points on it: (0, −3), (0, 2)", "x is 0 every time", "x = 0"]}}],
   "cloze": {"text": "The line x = 4 is {vertical}: every point on it has {x}-coordinate 4. The line y = −1 is {horizontal}.",
             "extra": ["diagonal", "y", "curved"]},
   "mcqs": [
    {"q": "Which line is vertical?", "opts": ["x = −3", "y = −3", "y = 3", "y = x"], "ans": "A",
     "why": ["✓ x = a number: vertical", "y = a number is horizontal", "y = a number is horizontal", "y = x slopes"], "notes": ""},
    {"q": "Which point is on the line y = 4?", "opts": ["(−2, 4)", "(4, −2)", "(4, 0)", "(0, −4)"], "ans": "A",
     "why": ["✓ its y-coordinate is 4", "x is 4, not y: this one is on x = 4", "This is on the x-axis, y = 0", "y is −4, not 4"], "notes": ""}],
   "miscons": [
    {"who": "Zoe", "task": "Write the equation of the line through (5, −2) and (5, 3).",
     "lines": ["The y-coordinates change", "so it is y = 5"], "wrong": 1,
     "why": "The x-coordinate stays 5, so the line is x = 5, a vertical line.",
     "fix": ["The x-coordinates stay 5", "so it is x = 5"], "notes": "Check: (5, 0) is on the line, and its x-coordinate is 5."}],
   "activity": {"title": "Horizontal and vertical lines", "mins": 7,
    "tiers": {"green": [
       {"q": "Write the equation of line A.", "a": "x = 4"},
       {"q": "Write the equation of line B.", "a": "y = 2"},
       {"q": "Write the equation of line C.", "a": "x = −3"},
       {"q": "Write the equation of line D.", "a": "y = −4"},
       {"q": "Is line D horizontal or vertical?", "a": "horizontal"}],
     "yellow": [
       {"q": "Write the equation of the line through (−2, 6) and (−2, −1).", "a": "x = −2"},
       {"q": "Write the equation of the line through (1, −5) and (7, −5).", "a": "y = −5"},
       {"q": "Write two points on the line y = 7.", "a": "e.g. (0, 7), (3, 7)"},
       {"q": "How many of (−1, 4), (4, −1), (−1, −1) and (1, −1) are on x = −1?", "a": "2: (−1, 4) and (−1, −1)"},
       {"q": "Write the equation of the line halfway between x = 1 and x = 7.", "a": "x = 4"}],
     "red": [
       {"q": "Write the equation of the line halfway between y = −3 and y = 5.", "a": "y = 1"},
       {"q": "(3a − 8, 2) is on the line x = a. Find a.", "a": "4"},
       {"q": "Line P is y = 2. Line Q is parallel to P and 5 units below it. Write the equation of Q.", "a": "y = −3"},
       {"q": "A rectangle has vertices (1, 2), (7, 2), (7, 5) and (1, 5). Write the equation of its vertical line of symmetry.", "a": "x = 4"},
       {"q": "How many points with whole-number coordinates are on x = 3 from y = −2 to y = 4, including both ends?", "a": "7"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "What is the equation of the line through (−3, 1) and (5, 1)?", "opts": ["y = 1", "x = 1", "y = −3", "x = 5"], "ans": "A", "fs": "30",
    "why": ["✓ the y-coordinate stays 1", "x changes, so it can't be x = a number", "−3 is an x-coordinate", "5 is just one point's x-coordinate"], "notes": ""}},
  {"short": "Lines and shapes", "title": "Lines, points and shapes", "los": "Objective 2", "sectionAnim": "meet",
   "concept": {"title": "Where lines meet",
    "points": ["x = 2 and y = −3 cross at (2, −3), the one point on both lines.",
               "Four lines can make a rectangle: x = −1, x = 4, y = 1 and y = 3.",
               "Its vertices are where the lines cross: (−1, 1), (4, 1), (4, 3) and (−1, 3)."],
    "key": "x = a and y = b cross at (a, b)",
    "graph": CON2,
    "notes": "The rectangle is 5 wide (from −1 to 4) and 2 high (from 1 to 3), so its area is 10."},
   "pairs": [
    {"change": "where two lines cross.",
     "method": {"title": "Where two lines cross", "steps": [["Read the vertical line: it gives x.", "x = 2"], ["Read the horizontal line: it gives y.", "y = −3"], ["Write the point.", "(2, −3)"]]},
     "ido": {"q": "Where do x = 2 and y = −3 cross?", "steps": ["On x = 2, x is 2", "On y = −3, y is −3", "They cross at (2, −3)"], "graph": cg(G5, G5, lines=[LN4(vx=2), LN4(0, -3, color="accent2")], pts=[P(2, -3, "(2, −3)")])},
     "wedo": {"q": "Where do y = 4 and x = −5 cross?", "steps": ["On x = −5, x is −5", "On y = 4, y is 4", "They cross at (−5, 4): x first"], "graph": cg(G5, G5, lines=[LN4(vx=-5), LN4(0, 4, color="accent2")], pts=[P(-5, 4, "(−5, 4)")])}},
    {"change": "a point on a line.",
     "method": {"title": "Is a point on the line?", "steps": [["Look at the equation.", "y = −2"], ["Check that coordinate of the point.", "(6, −2): y is −2"], ["The same: on the line. Different: not on it.", "on the line"]]},
     "ido": {"q": "Is (6, −2) on the line y = −2? Is (−2, 6)?", "steps": ["(6, −2): y is −2, so yes", "(−2, 6): y is 6, so no", "Only the y-coordinate matters"]},
     "wedo": {"q": "Is (3, 0) on the line x = 3? Is (0, 3)?", "steps": ["(3, 0): x is 3, so yes", "(0, 3): x is 0, so no", "Only the x-coordinate matters"]}},
    {"change": "a shape made by lines.",
     "method": {"title": "A rectangle from four lines", "steps": [["Width: the difference between the x values.", "6 − 1 = 5"], ["Height: the difference between the y values.", "2 − (−2) = 4"], ["Area or perimeter.", "5 × 4 = 20"]]},
     "ido": {"q": "The lines x = 1, x = 6, y = −2 and y = 2 make a rectangle. Find its area.", "steps": ["Width 6 − 1 = 5", "Height 2 − (−2) = 4", "Area 5 × 4 = 20"], "graph": cg(G5, G5, polys=[REC(1, 6, -2, 2)], lines=[LN4(vx=1, dash=True), LN4(0, -2, color="accent2", dash=True), LN4(0, 2, color="accent2", dash=True)])},
     "wedo": {"q": "The lines x = −3, x = 2, y = 0 and y = 3 make a rectangle. Find its perimeter.", "steps": ["Width 2 − (−3) = 5", "Height 3 − 0 = 3", "Perimeter 5 + 3 + 5 + 3 = 16"], "graph": cg(G5, G5, polys=[REC(-3, 2, 0, 3)], lines=[LN4(vx=-3, dash=True), LN4(vx=2, dash=True), LN4(0, 3, color="accent2", dash=True)])}}],
   "cloze": {"text": "The lines x = 5 and y = −1 cross at their {intersection}, (5, −1). Two vertical lines are {parallel}: they never meet. Every point on y = −1 has the same {y}-coordinate.",
             "extra": ["origin", "x", "axis"]},
   "mcqs": [
    {"q": "Where do x = −4 and y = 1 cross?", "opts": ["(−4, 1)", "(1, −4)", "(−4, −1)", "(4, 1)"], "ans": "A",
     "why": ["✓ x from the vertical line, y from the horizontal one", "x and y are swapped", "y is 1, not −1", "x is −4, not 4"], "notes": ""},
    {"q": "Which line is parallel to y = 3?", "opts": ["y = −1", "x = 3", "x = −1", "y = x"], "ans": "A",
     "why": ["✓ both are horizontal", "Vertical: it crosses y = 3", "Vertical: it crosses y = 3", "y = x slopes, so it crosses y = 3"], "notes": ""}],
   "miscons": [
    {"who": "Ravi", "task": "Find the area of the rectangle made by x = −2, x = 3, y = 1 and y = 5.",
     "lines": ["Width 3 − 2 = 1", "Height 5 − 1 = 4", "Area 1 × 4 = 4"], "wrong": 0,
     "why": "The width is from −2 to 3: 3 − (−2) = 5.",
     "fix": ["Width 3 − (−2) = 5", "Height 5 − 1 = 4", "Area 5 × 4 = 20"], "notes": "Count the squares on a grid to check: 5 across."}],
   "activity": {"title": "Lines, points and shapes", "mins": 7,
    "tiers": {"green": [
       {"q": "Where do x = 3 and y = 5 cross?", "a": "(3, 5)"},
       {"q": "Where do y = −2 and x = 4 cross?", "a": "(4, −2)"},
       {"q": "Is (2, −6) on the line y = 2?", "a": "No"},
       {"q": "Is (−3, 7) on the line x = −3?", "a": "Yes"},
       {"q": "Which line is parallel to x = 1: y = 1, x = −4 or y = −4?", "a": "x = −4"}],
     "yellow": [
       {"q": "Where do x = −1 and y = −6 cross?", "a": "(−1, −6)"},
       {"q": "The lines x = 1, x = 5, y = 2 and y = 6 make a square. Find its area.", "a": "16"},
       {"q": "The lines x = −2, x = 4, y = −1 and y = 3 make a rectangle. Find its perimeter.", "a": "20"},
       {"q": "Write the equation of the line parallel to y = 4 through (5, −3).", "a": "y = −3"},
       {"q": "Write the equations of the vertical and horizontal lines through (3, −3).", "a": "x = 3 and y = −3"}],
     "red": [
       {"q": "x = −3, x = 5, y = −2 and y = k (k > −2) make a rectangle of area 48. Find k.", "a": "4"},
       {"q": "A square has sides on x = 1, x = 6, y = −2 and a fourth side above y = −2. Find its equation.", "a": "y = 3"},
       {"q": "Find both lines of symmetry of the rectangle made by x = −1, x = 7, y = 0 and y = 4.", "a": "x = 3 and y = 2"},
       {"q": "How far apart are the parallel lines x = −4 and x = 9?", "a": "13"},
       {"q": "A(2, 5) and B(2, −1) are on a line. Write its equation, and where it crosses the x-axis.", "a": "x = 2; (2, 0)"}]}},
   "problem": {"title": "The garden plan",
    "context": "A rectangular garden is marked out on a grid by the lines x = −2, x = 6, y = −1 and y = 4. A path runs across the garden along the line y = 1.",
    "question": "(a) Write the coordinates of the garden's four corners. (b) Find the area of the garden. (c) The path splits the garden into two parts. Find the area of each part.",
    "think": ["Each corner is where a vertical line meets a horizontal one.", "Width: from −2 to 6. Height: from −1 to 4.", "Below the path: from y = −1 to y = 1. Above it: from y = 1 to y = 4."],
    "graph": cg((-3, 7, 1), (-3, 7, 1)),
    "answer": ["(a) The corners are (−2, −1), (6, −1), (6, 4) and (−2, 4).", "(b) The garden is 8 wide and 5 high: 8 × 5 = 40 square units.", "(c) Below the path 8 × 2 = 16; above it 8 × 3 = 24. Check: 16 + 24 = 40."],
    "notes": "Ask for the corners in order round the rectangle, starting bottom left."},
   "hinge": {"q": "The lines x = 2, x = 7, y = −1 and y = 3 make a rectangle. What is its area?", "opts": ["20", "15", "18", "9"], "ans": "A", "fs": "30",
    "why": ["✓ 5 wide and 4 high", "The height is 3 − (−1) = 4, not 3", "18 is the perimeter", "Added the width and height"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Write the equation of the vertical line through (6, −1).", "x = 6", ["Vertical: x stays the same", "x is 6", "x = 6"],
        tw("Write the equation of the horizontal line through (−3, 5).", "y = 5", ["Horizontal: y stays the same", "y is 5", "y = 5"])),
   item("LO1", "Write two points on the line x = −4.", "e.g. (−4, 0) and (−4, 3)", ["x stays −4", "y can be anything", "(−4, 0), (−4, 3)"],
        tw("Write two points on the line y = 0.", "e.g. (2, 0) and (−5, 0)", ["y stays 0", "x can be anything", "(2, 0), (−5, 0)"])),
   item("LO1", "Write the equation of the line shown.", "y = −3", ["Points: (0, −3), (2, −3)", "y is −3 every time", "y = −3"],
        tw("Write the equation of the line shown.", "x = 1", ["Points: (1, 0), (1, 2)", "x is 1 every time", "x = 1"], graph=cg(G5, G5, lines=[LN4(vx=1)])),
        graph=cg(G5, G5, lines=[LN4(0, -3, color="accent2")])),
   item("LO2", "Where do x = −2 and y = 6 cross?", "(−2, 6)", ["x = −2", "y = 6", "(−2, 6)"],
        tw("Where do y = −5 and x = 3 cross?", "(3, −5)", ["x = 3", "y = −5", "(3, −5)"])),
   item("LO2", "Is (4, −1) on the line x = −1? Explain.", "No: its x-coordinate is 4, not −1", ["The line needs x = −1", "This point has x = 4", "No"],
        tw("Is (−5, 2) on the line y = 2? Explain.", "Yes: its y-coordinate is 2", ["The line needs y = 2", "This point has y = 2", "Yes"]))],
  "silver": [
   item("LO1", "Write the equation of the line through (−3, −7) and (8, −7).", "y = −7", ["y stays −7", "horizontal", "y = −7"],
        tw("Write the equation of the line through (9, 2) and (9, −4).", "x = 9", ["x stays 9", "vertical", "x = 9"])),
   item("LO1", "Write the equation of the line halfway between y = −6 and y = 2.", "y = −2", ["From −6 to 2 is 8", "Half of 8 is 4", "−6 + 4 = −2"],
        tw("Write the equation of the line halfway between x = −5 and x = 3.", "x = −1", ["8 apart", "4 each side", "x = −1"])),
   item("LO2", "The lines x = 0, x = 7, y = 0 and y = 3 make a rectangle. Find its area and perimeter.", "area 21, perimeter 20", ["7 wide, 3 high", "7 × 3 = 21", "7 + 3 + 7 + 3 = 20"],
        tw("The lines x = −2, x = 2, y = −3 and y = 1 make a rectangle. Find its area and perimeter.", "area 16, perimeter 16", ["4 wide, 4 high", "4 × 4 = 16", "4 × 4 = 16"])),
   item("LO2", "Write the equations of the horizontal and vertical lines through (−6, 4).", "y = 4 and x = −6", ["Horizontal: y stays 4", "Vertical: x stays −6", "y = 4, x = −6"],
        tw("Write the equations of the horizontal and vertical lines through (5, −8).", "y = −8 and x = 5", ["y = −8", "x = 5", "y = −8, x = 5"])),
   item("LO1", "Line P is x = 3. Line Q is parallel to P and 4 units to its left. Write the equation of Q.", "x = −1", ["Parallel: also vertical", "4 left of 3", "x = −1"],
        tw("Line P is y = −2. Line Q is parallel to P and 6 units above it. Write the equation of Q.", "y = 4", ["Also horizontal", "6 above −2", "y = 4"]))],
  "gold": [
   item("LO2", "The lines x = −1, x = 5, y = 2 and y = k make a rectangle with area 30. Find two possible values of k.", "7 or −3", ["Width 6", "Height 30 ÷ 6 = 5", "2 + 5 = 7 or 2 − 5 = −3"],
        tw("The lines x = 0, x = 4, y = −1 and y = k make a rectangle with area 20. Find two possible values of k.", "4 or −6", ["Width 4", "Height 5", "−1 + 5 = 4 or −1 − 5 = −6"])),
   item("LO2", "A square has sides on x = −2, x = 3 and y = 1. Find two possible equations for its fourth side.", "y = 6 or y = −4", ["Side 3 − (−2) = 5", "5 above or 5 below y = 1", "y = 6 or y = −4"],
        tw("A square has sides on y = −1, y = 6 and x = 2. Find two possible equations for its fourth side.", "x = 9 or x = −5", ["Side 7", "7 right or 7 left of x = 2", "x = 9 or x = −5"])),
   item("LO1", "Find the point on the line y = −3 that is the same distance from (1, 0) as from (7, 0).", "(4, −3)", ["Halfway between x = 1 and x = 7 is x = 4", "On y = −3", "(4, −3)"],
        tw("Find the point on the line x = 2 that is the same distance from (0, −1) as from (0, 5).", "(2, 2)", ["Halfway between y = −1 and y = 5 is y = 2", "On x = 2", "(2, 2)"])),
   item("LO2", "The lines y = 1, y = 5, x = 2 and x = 9 make a rectangle. The line x = 4 cuts it in two. Find the area of each part.", "8 and 20", ["Height 4", "Widths 2 and 5", "4 × 2 = 8, 4 × 5 = 20"],
        tw("The lines y = −2, y = 3, x = −1 and x = 5 make a rectangle. The line y = 0 cuts it in two. Find the area of each part.", "12 and 18", ["Width 6", "Heights 2 and 3", "12 and 18"])),
   item("LO1", "How many points with whole-number coordinates lie on the line y = 2 from x = −4 to x = 4, including both ends?", "9", ["x = −4, −3, …, 4", "Count them", "9"],
        tw("How many points with whole-number coordinates lie on x = −1 from y = −3 to y = 5, including both ends?", "9", ["y = −3, …, 5", "Count them", "9"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Write the equation of the horizontal line through (3, −5).", "a": "y = −5"},
           {"q": "Where do the lines x = −2 and y = 4 cross?", "a": "(−2, 4)"}],
 "exitB": [{"q": "Write the equation of the vertical line through (−6, 1).", "a": "x = −6"},
           {"q": "Where do the lines y = −1 and x = 5 cross?", "a": "(5, −1)"}],
 "plenary": {"q": "How can you tell from its equation whether a line is horizontal or vertical? Where do x = a and y = b meet?",
   "follow": "Next lesson: inequalities on a grid, like x > 2 and y ≤ 3, and the regions they make.",
   "graph": cg(G5, G5, lines=[LN4(vx=2, label="x = 2", lx=2.25, ly=4.2), LN4(0, -1, color="accent2", label="y = −1", lx=-4.8, ly=-1.6)], pts=[P(2, -1, "(2, −1)")]),
   "notes": "x = a number is vertical and y = a number is horizontal; they meet at (a, b)."},
}
save(Ld, "u4-l2")
