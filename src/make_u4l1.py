# Builds u4-l1.json: Year 8 Unit 4 Lesson 1, Coordinate grids (reading and plotting in four quadrants; coordinates that share a relationship)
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
mv = lambda p, dx, dy: (p[0] + dx, p[1] + dy)
def rect4(a, b, c):
    """the fourth vertex of a rectangle with sides parallel to the axes, given three vertices in order"""
    return (a[0] + c[0] - b[0], a[1] + c[1] - b[1])
mid = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
# Do Now
assert 10 - 2 * 3 == 4 and all(10 - 2 * x > 4 for x in (2.9, 0, -5)) and not 10 - 2 * 3 > 4
assert 3 * (5 + 2) == 21 and 5 * 4 - 3 == 2 * 4 + 9 and mv((2, 5), 3, 0) == (5, 5)
# cycle 1
assert mv((0, 0), 3, -2) == (3, -2) and mv((0, 0), -4, 2) == (-4, 2) and mv((0, 0), 3, -5) == (3, -5)    # concept, mcq, hinge
assert mv((2, 3), -5, 0) == (-3, 3) and mv((-1, 4), 0, -6) == (-1, -2) and mv((4, -1), 3, 2) == (7, 1) and 4 - (-3) == 7
assert rect4((1, 1), (4, 1), (4, 4)) == (1, 4) and rect4((-2, 3), (5, 3), (5, -1)) == (-2, -1) and mid((-4, -1), (2, -1)) == (-1, -1)
assert mv((-2, 5), 4, -7) == (2, -2)
# cycle 2
assert all(x + y == 4 for x, y in [(1, 3), (2, 2), (3, 1), (4, 0)]) and all(x + y == 5 for x, y in [(1, 4), (2, 3), (6, -1)]) and all(x + y == 2 for x, y in [(0, 2), (1, 1), (5, -3)])
assert all(y == x + 2 for x, y in [(0, 2), (3, 5), (-4, -2)]) and all(y == 2 * x for x, y in [(1, 2), (3, 6), (-2, -4)])
assert 8 + -2 == 6 and 6 + 6 != 6 and -8 + 2 != 6 and 3 + 2 != 6                                              # mcq 1
assert all(y == 3 * x for x, y in [(1, 3), (2, 6), (4, 12)]) and not all(y == x + 2 for x, y in [(1, 3), (2, 6), (4, 12)])
assert [x + y for x, y in [(2, 4), (5, 1), (3, 3), (6, 1)]] == [6, 6, 6, 7] and 10 - 4 == 6
assert -3 + 7 == 4 and all(y == x + 3 for x, y in [(1, 4), (2, 5), (3, 6)])
assert [(x, y) for x in range(-20, 20) for y in range(-20, 20) if x + y == 3 and y == 2 * x] == [(1, 2)]
assert [(x, y) for x in range(-20, 20) for y in range(-20, 20) if x == y and x + y == -8] == [(-4, -4)]
assert len([(x, 5 - x) for x in range(0, 6)]) == 6 and all(y == 2 * x + 3 for x, y in [(1, 5), (2, 7), (3, 9)]) and 2 * 10 + 3 == 23
assert [(x, y) for x in range(0, 20) for y in range(0, 20) if x + y == 6 and y == x + 2] == [(2, 4)]       # problem
# practice
assert mv((-2, 3), 4, -5) == (2, -2) and mv((1, -4), -6, 3) == (-5, -1) and rect4((-3, 2), (4, 2), (4, -1)) == (-3, -1) and rect4((-1, -2), (-1, 3), (5, 3)) == (5, -2)
assert 5 - 7 == -2 and 5 - 9 == -4 and -1 - 3 == -4 and -1 - 4 == -5 and 6 - (-4) == 10 and 4 - (-5) == 9
assert all(y == x + 3 for x, y in [(-1, 2), (0, 3), (2, 5)]) and all(y == -2 * x for x, y in [(1, -2), (3, -6), (-2, 4)])
assert [(x, y) for x in range(-20, 20) for y in range(-20, 20) if x + y == 10 and y == x + 4] == [(3, 7)] and [(x, y) for x in range(-20, 20) for y in range(-20, 20) if x + y == 4 and y == 3 * x] == [(1, 3)]
assert 2 * -3 + 1 == -5 and 2 * 5 + 1 == 11 and mid((-3, 4), (5, -2)) == (1, 1) and mid((-6, -1), (2, 7)) == (-2, 3)
cnt = lambda s: len([(x, y) for x in range(0, 30) for y in range(0, 30) if x + y == s]); assert cnt(4) == 5 and cnt(7) == 8 and cnt(5) == 6
# exit tickets
assert mv((0, 0), -3, 4) == (-3, 4) and mv((0, 0), 5, -2) == (5, -2)

G5 = (-5, 5, 1)
ACT1 = cg(G5, G5, pts=[P(3, 2, "A"), P(-4, 1, "B"), P(-2, -3, "C"), P(5, -4, "D"), P(0, -2, "E")])
CON1 = cg(G5, G5, pts=[P(3, -2, "A(3, −2)"), P(-2, 3, "B(−2, 3)", "accent3", left=True)])
CON2 = cg((-1, 6, 1), (-1, 6, 1), pts=[P(1, 3), P(2, 2), P(3, 1), P(4, 0)], lines=[LN4(-1, 4, dash=True)])

Ld = {
 "id": "U4-L1", "unit": "Year 8 · Linear graphs", "title": "Coordinate grids",
 "objectives": [
  {"n": "1", "short": "Plotting points", "head": "Reading and plotting coordinates",
   "text": "I can read and plot coordinates in all four quadrants, giving the x-coordinate first.",
   "pos": "Understand that coordinates give the horizontal and vertical position of a point; be able to plot coordinates, and give the name of a plotted point", "cycle": "Part 1"},
  {"n": "2", "short": "Shared relationships", "head": "Coordinates that share a relationship",
   "text": "I can find coordinates that share a relationship, like the same x-coordinate or x + y = 6, and see that they line up.",
   "pos": "Experience finding coordinates which share a common relationship", "cycle": "Part 2"}],
 "timing": TIMING("reading and plotting coordinates", "coordinates that share a relationship"), "pace": PACE,
 "resources": "Mini whiteboards. Squared paper or printed grids. Exit ticket B slips.",
 "prereq": [
  {"title": "Negative numbers on a number line", "remind": "Left of 0 is negative.", "eg": "−3 is 3 to the left of 0"},
  {"title": "Coordinates in the first quadrant", "remind": "Across first, then up: (x, y).", "eg": "(4, 2): 4 across, 2 up"},
  {"title": "Substitution", "remind": "Replace the letter with its value.", "eg": "x = 3: x + 2 = 5"}],
 "explore": {"title": "the point plotter",
  "intro": "A guided investigation, then free play. Click the grid to plot points. First plot the points you're given, then find points that share a rule and see what happens.",
  "prompts": ["Which number tells you how far across?", "What does a negative y-coordinate mean?", "Where do points with x + y = 4 end up?", "Can you find a point that fits the rule with a negative coordinate?"]},
 "keywords": [KW["coordinates"], KW["axis"], KW["origin"], KW["quadrant"], KW["relationship"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U3 L8 Manipulating inequalities and equations", "q": "Solve 10 − 2x > 4.", "a": "x < 3"},
  {"tag": "LAST WEEK · Y8 U3 L4 Solving inequalities", "q": "Solve 3(x + 2) ≤ 21.", "a": "x ≤ 5"},
  {"tag": "LAST MONTH · Y8 U2 L5 Equating linear expressions", "q": "Solve 5x − 3 = 2x + 9.", "a": "x = 4"},
  {"tag": "LAST YEAR · Y7 U10 L1 The 2-D coordinate axes", "q": "A is at (2, 5). B is 3 to the right of A. Write the coordinates of B.", "a": "(5, 5)"}],
 "cycles": [
  {"short": "Plotting points", "title": "Reading and plotting coordinates", "los": "Objective 1", "sectionAnim": "plot",
   "concept": {"title": "Coordinates give a position",
    "points": ["(x, y): x first, how far across; then y, how far up or down.",
               "Start at the origin, (0, 0). A negative x-coordinate means left; a negative y-coordinate means down.",
               "A(3, −2) is 3 right and 2 down. B(−2, 3) is a different point."],
    "key": "Across first, then up or down: (x, y)",
    "graph": CON1,
    "notes": "The axes split the grid into four quadrants. Ask which quadrant each point is in."},
   "pairs": [
    {"change": "reading a point.",
     "method": {"title": "Read a point", "steps": [["How far across from the origin?", "4 left: x = −4"], ["How far up or down?", "3 up: y = 3"], ["Write (x, y).", "(−4, 3)"]]},
     "ido": {"q": "Write the coordinates of P.", "steps": ["4 left: x = −4", "3 up: y = 3", "P is (−4, 3)"], "graph": cg(G5, G5, pts=[P(-4, 3, "P")])},
     "wedo": {"q": "Write the coordinates of Q.", "steps": ["2 right: x = 2", "5 down: y = −5", "Q is (2, −5)"], "graph": cg(G5, G5, pts=[P(2, -5, "Q")])}},
    {"change": "plotting a point.",
     "method": {"title": "Plot a point", "steps": [["Start at the origin.", "(0, 0)"], ["Move across: right if x is positive, left if it is negative.", "x = −3: 3 left"], ["Move up or down, then mark the point.", "y = −1: 1 down"]]},
     "ido": {"q": "Plot (−3, −1).", "steps": ["Start at the origin", "x = −3: 3 left", "y = −1: 1 down. Mark it."], "graph": cg(G5, G5, pts=[P(-3, -1, "(−3, −1)")])},
     "wedo": {"q": "Plot (4, −2).", "steps": ["Start at the origin", "x = 4: 4 right", "y = −2: 2 down. Mark it."], "graph": cg(G5, G5, pts=[P(4, -2, "(4, −2)", left=True)])}},
    {"change": "a point on an axis.",
     "method": {"title": "On an axis", "steps": [["x-coordinate 0: on the y-axis.", "(0, 4)"], ["y-coordinate 0: on the x-axis.", "(−3, 0)"], ["Both 0: the origin.", "(0, 0)"]]},
     "ido": {"q": "Plot (0, 4) and (−3, 0). Which axis is each on?", "steps": ["(0, 4): no distance across, 4 up", "On the y-axis", "(−3, 0): 3 left, no distance up: on the x-axis"], "graph": cg(G5, G5, pts=[P(0, 4, "(0, 4)"), P(-3, 0, "(−3, 0)")])},
     "wedo": {"q": "Plot (0, −2) and (5, 0). Which axis is each on?", "steps": ["(0, −2): on the y-axis", "(5, 0): on the x-axis", "x = 0 on the y-axis; y = 0 on the x-axis"], "graph": cg(G5, G5, pts=[P(0, -2, "(0, −2)"), P(5, 0, "(5, 0)", left=True)])}}],
   "cloze": {"text": "Coordinates are written (x, y): the {x}-coordinate first, how far {across}, then the y-coordinate, how far up or down. The point (0, 0) is the {origin}.",
             "extra": ["y", "quadrant", "down"]},
   "mcqs": [
    {"q": "Which point is 4 left and 2 up from the origin?", "opts": ["(−4, 2)", "(2, −4)", "(4, −2)", "(−2, 4)"], "ans": "A",
     "why": ["✓ left: x = −4; up: y = 2", "x and y are swapped", "Both signs are wrong: this is 4 right, 2 down", "The 4 and 2 are swapped: 2 left, 4 up"], "notes": ""},
    {"q": "Which point is on the y-axis?", "opts": ["(0, −5)", "(−5, 0)", "(5, 5)", "(−5, −5)"], "ans": "A",
     "why": ["✓ x = 0: no distance across", "y = 0: this one is on the x-axis", "This is in the top-right quadrant", "This is 5 left and 5 down"], "notes": ""}],
   "miscons": [
    {"who": "Sami", "task": "A is 3 right and 2 down from the origin. B is 1 left and 4 up. Write their coordinates.",
     "lines": ["A = (−2, 3)", "B = (−1, 4)"], "wrong": 0,
     "why": "x comes first: 3 right gives x = 3, and 2 down gives y = −2. A = (3, −2).",
     "fix": ["A = (3, −2)", "B = (−1, 4)"], "notes": "B is right: 1 left gives x = −1, 4 up gives y = 4."}],
   "activity": {"title": "Reading and plotting", "mins": 7,
    "tiers": {"green": [
       {"q": "Write the coordinates of A.", "a": "(3, 2)"},
       {"q": "Write the coordinates of B.", "a": "(−4, 1)"},
       {"q": "Write the coordinates of C.", "a": "(−2, −3)"},
       {"q": "Write the coordinates of D.", "a": "(5, −4)"},
       {"q": "Which axis is E on? Write its coordinates.", "a": "the y-axis: (0, −2)"}],
     "yellow": [
       {"q": "Start at (2, 3). Move 5 left. Where are you now?", "a": "(−3, 3)"},
       {"q": "Start at (−1, 4). Move 6 down. Where are you now?", "a": "(−1, −2)"},
       {"q": "Which quadrant is (−3, −5) in: top left, top right, bottom left or bottom right?", "a": "bottom left"},
       {"q": "P is at (4, −1). Q is 3 right and 2 up from P. Write the coordinates of Q.", "a": "(7, 1)"},
       {"q": "How far is it from (−3, 2) to (4, 2)?", "a": "7"}],
     "red": [
       {"q": "A square has vertices (1, 1), (4, 1) and (4, 4). Find the fourth vertex.", "a": "(1, 4)"},
       {"q": "A rectangle has vertices (−2, 3), (5, 3) and (5, −1). Find the fourth vertex.", "a": "(−2, −1)"},
       {"q": "(2a − 6, 3) is on the y-axis. What is a?", "a": "3"},
       {"q": "A is (−4, −1) and B is (2, −1). Find the midpoint of AB.", "a": "(−1, −1)"},
       {"q": "(−2, 5) moves 4 right and 7 down. Where is it now, and which quadrant is that?", "a": "(2, −2): bottom right"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "Which point is 3 right and 5 down from the origin?", "opts": ["(3, −5)", "(−5, 3)", "(5, −3)", "(−3, 5)"], "ans": "A", "fs": "30",
    "why": ["✓ right: x = 3; down: y = −5", "x and y are swapped", "The 3 and 5 are swapped", "Both signs are wrong"], "notes": ""}},
  {"short": "Shared relationships", "title": "Coordinates that share a relationship", "los": "Objective 2", "sectionAnim": "rel",
   "concept": {"title": "Points that share a rule",
    "points": ["(1, 3), (2, 2), (3, 1) and (4, 0) all have x + y = 4.",
               "Plot them: they lie on a straight line.",
               "Points with the same x-coordinate line up vertically. Points with the same y-coordinate line up horizontally."],
    "key": "Points that share a relationship line up",
    "graph": CON2,
    "notes": "Ask for a point on the dashed line with a negative coordinate: (5, −1) or (−1, 5). Next lesson names lines like x = 3 and y = −2."},
   "pairs": [
    {"change": "the same coordinate.",
     "method": {"title": "Same x or same y", "steps": [["List the points.", "(2, −1), (2, 3), (2, 5)"], ["Spot what stays the same.", "x = 2 every time"], ["Plot them: they line up.", "a vertical line"]]},
     "ido": {"q": "What do (2, −1), (2, 3) and (2, 5) have in common?", "steps": ["The x-coordinate is 2 every time", "Plotted, they sit one above another", "They lie on a vertical line"], "graph": cg(G5, (-2, 6, 1), pts=[P(2, -1), P(2, 3), P(2, 5)], lines=[LN4(vx=2, dash=True)])},
     "wedo": {"q": "What do (−3, 4), (0, 4) and (5, 4) have in common?", "steps": ["The y-coordinate is 4 every time", "Plotted, they sit side by side", "They lie on a horizontal line"], "graph": cg(G5, (-2, 6, 1), pts=[P(-3, 4), P(0, 4), P(5, 4)], lines=[LN4(0, 4, dash=True)])}},
    {"change": "a sum.",
     "method": {"title": "x + y is a number", "steps": [["Choose a value for x.", "x = 1"], ["Work out y so the rule holds.", "1 + y = 5, so y = 4"], ["Write the point, then repeat.", "(1, 4), (2, 3), (6, −1)"]]},
     "ido": {"q": "Find three points where x + y = 5.", "steps": ["x = 1: y = 4, so (1, 4)", "x = 2: y = 3, so (2, 3)", "x = 6: y = −1, so (6, −1)"]},
     "wedo": {"q": "Find three points where x + y = 2, including one with a negative coordinate.", "steps": ["x = 0: y = 2, so (0, 2)", "x = 1: y = 1, so (1, 1)", "x = 5: y = −3, so (5, −3)"]}},
    {"change": "y from x.",
     "method": {"title": "Work out y from x", "steps": [["Read the rule.", "y is 2 more than x"], ["Choose x, then work out y.", "x = 3: y = 5"], ["Check a point.", "(−4, −2): −2 is 2 more than −4 ✓"]]},
     "ido": {"q": "Find three points where y is 2 more than x.", "steps": ["x = 0: (0, 2)", "x = 3: (3, 5)", "x = −4: (−4, −2)"]},
     "wedo": {"q": "Find three points where y is double x.", "steps": ["x = 1: (1, 2)", "x = 3: (3, 6)", "x = −2: (−2, −4)"]}}],
   "cloze": {"text": "Points with the same {x}-coordinate lie on a vertical line. Points where x + y is the same number lie on a {straight} line. A rule like this is a {relationship} between the coordinates.",
             "extra": ["curved", "origin", "axis"]},
   "mcqs": [
    {"q": "Which point has x + y = 6?", "opts": ["(8, −2)", "(6, 6)", "(−8, 2)", "(3, 2)"], "ans": "A",
     "why": ["✓ 8 + (−2) = 6", "6 + 6 = 12", "−8 + 2 = −6", "3 + 2 = 5"], "notes": ""},
    {"q": "Which rule do (1, 3), (2, 6) and (4, 12) share?", "opts": ["y is 3 times x", "y is 2 more than x", "x + y = 4", "y is 3 more than x"], "ans": "A",
     "why": ["✓ 3 × 1 = 3, 3 × 2 = 6, 3 × 4 = 12", "Only (1, 3) fits", "Only (1, 3) fits", "None of them fit: 1 + 3 = 4, not 3"], "notes": ""}],
   "miscons": [
    {"who": "Kai", "task": "Find three points where x + y = 3.",
     "lines": ["(1, 2)", "(2, 1)", "(4, 1)"], "wrong": 2,
     "why": "4 + 1 = 5, not 3. For x = 4, y = 3 − 4 = −1.",
     "fix": ["(1, 2)", "(2, 1)", "(4, −1)"], "notes": "Check every point: add the coordinates."}],
   "activity": {"title": "Shared relationships", "mins": 7,
    "tiers": {"green": [
       {"q": "Write a point with the same x-coordinate as (3, 1) and (3, −2).", "a": "e.g. (3, 4)"},
       {"q": "Write two points with y-coordinate −2.", "a": "e.g. (0, −2), (5, −2)"},
       {"q": "Which point doesn't have x + y = 6: (2, 4), (5, 1), (3, 3) or (6, 1)?", "a": "(6, 1)"},
       {"q": "Find two points where x + y = 7.", "a": "e.g. (3, 4), (9, −2)"},
       {"q": "(4, ?) has x + y = 10. Find the missing coordinate.", "a": "6"}],
     "yellow": [
       {"q": "Find two points where y is 3 more than x.", "a": "e.g. (0, 3) and (−5, −2)"},
       {"q": "Find the point with x-coordinate −3 where x + y = 4.", "a": "(−3, 7)"},
       {"q": "Find two points where y is double x.", "a": "e.g. (2, 4) and (−1, −2)"},
       {"q": "Which rule do (1, 4), (2, 5) and (3, 6) share: y = x + 3, y = 4x, x + y = 5 or y = x − 3?", "a": "y = x + 3"},
       {"q": "(−2, ?) is on the same horizontal line as (4, 7). Find the missing coordinate.", "a": "7"}],
     "red": [
       {"q": "Find the point where x + y = 3 and y is double x.", "a": "(1, 2)"},
       {"q": "Find the point where x = y and x + y = −8.", "a": "(−4, −4)"},
       {"q": "How many points with whole-number coordinates from 0 to 5 have x + y = 5?", "a": "6: (0, 5), (1, 4), (2, 3), (3, 2), (4, 1), (5, 0)"},
       {"q": "(1, 5), (2, 7) and (3, 9) share a rule. Find the y-coordinate when x = 10.", "a": "23"},
       {"q": "A is (2, 3) and B is (2, −4). Write a point C on the same straight line as A and B.", "a": "any point (2, y), e.g. (2, 0)"}]}},
   "problem": {"title": "The buried treasure",
    "context": "On a treasure map, the treasure is buried where x + y = 6 and the y-coordinate is 2 more than the x-coordinate.",
    "question": "(a) List three points where x + y = 6. (b) List three points where y is 2 more than x. (c) Where is the treasure?",
    "think": ["Choose x, then work out y for each rule.", "Plot both sets of points: where do they meet?", "The treasure must fit both rules."],
    "graph": cg((0, 7, 1), (0, 7, 1)),
    "answer": ["(a) For example (0, 6), (1, 5) and (2, 4).", "(b) For example (0, 2), (1, 3) and (2, 4).", "(c) The treasure is at (2, 4): it is on both lists, because 2 + 4 = 6 and 4 is 2 more than 2."],
    "notes": "Plotted, the two sets of points make two straight lines that cross at (2, 4)."},
   "hinge": {"q": "Which point is on the same vertical line as (−2, 5)?", "opts": ["(−2, −1)", "(5, −2)", "(3, 5)", "(2, 5)"], "ans": "A", "fs": "30",
    "why": ["✓ the same x-coordinate, −2", "x and y are swapped", "The same y-coordinate: that is a horizontal line", "x is 2, not −2"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Write the coordinates of the point 5 left and 1 down from the origin.", "(−5, −1)", ["5 left: x = −5", "1 down: y = −1", "(−5, −1)"],
        tw("Write the coordinates of the point 2 right and 6 down from the origin.", "(2, −6)", ["x = 2", "y = −6", "(2, −6)"])),
   item("LO1", "Which axis is (0, −6) on?", "the y-axis", ["x = 0", "no distance across", "on the y-axis"],
        tw("Which axis is (7, 0) on?", "the x-axis", ["y = 0", "no distance up or down", "on the x-axis"])),
   item("LO1", "Write the coordinates of P.", "(−4, −2)", ["4 left: x = −4", "2 down: y = −2", "(−4, −2)"],
        tw("Write the coordinates of Q.", "(3, −5)", ["x = 3", "y = −5", "(3, −5)"], graph=cg(G5, G5, pts=[P(3, -5, "Q")])),
        graph=cg(G5, G5, pts=[P(-4, -2, "P")])),
   item("LO2", "Write two points with x-coordinate 4.", "e.g. (4, 0) and (4, −3)", ["x stays 4", "y can be anything", "(4, 0), (4, −3)"],
        tw("Write two points with y-coordinate −1.", "e.g. (0, −1) and (6, −1)", ["y stays −1", "x can be anything", "(0, −1), (6, −1)"])),
   item("LO2", "Find three points where x + y = 8.", "e.g. (0, 8), (3, 5) and (10, −2)", ["x = 0: y = 8", "x = 3: y = 5", "x = 10: y = −2"],
        tw("Find three points where x + y = 1.", "e.g. (0, 1), (4, −3) and (−2, 3)", ["x = 0: y = 1", "x = 4: y = −3", "x = −2: y = 3"]))],
  "silver": [
   item("LO1", "Start at (−2, 3). Move 4 right and 5 down. Where are you now?", "(2, −2)", ["−2 + 4 = 2", "3 − 5 = −2", "(2, −2)"],
        tw("Start at (1, −4). Move 6 left and 3 up. Where are you now?", "(−5, −1)", ["1 − 6 = −5", "−4 + 3 = −1", "(−5, −1)"])),
   item("LO1", "A rectangle has vertices (−3, 2), (4, 2) and (4, −1). Find the fourth vertex.", "(−3, −1)", ["x = −3, like (−3, 2)", "y = −1, like (4, −1)", "(−3, −1)"],
        tw("A rectangle has vertices (−1, −2), (−1, 3) and (5, 3). Find the fourth vertex.", "(5, −2)", ["x = 5", "y = −2", "(5, −2)"])),
   item("LO2", "Find the missing coordinates so that x + y = 5: (7, ?) and (?, 9).", "(7, −2) and (−4, 9)", ["5 − 7 = −2", "5 − 9 = −4", "(7, −2), (−4, 9)"],
        tw("Find the missing coordinates so that x + y = −1: (3, ?) and (?, 4).", "(3, −4) and (−5, 4)", ["−1 − 3 = −4", "−1 − 4 = −5", "(3, −4), (−5, 4)"])),
   item("LO2", "Which rule do (−1, 2), (0, 3) and (2, 5) share?", "y is 3 more than x", ["−1 + 3 = 2", "0 + 3 = 3, 2 + 3 = 5", "y is 3 more than x"],
        tw("Which rule do (1, −2), (3, −6) and (−2, 4) share?", "y is −2 times x", ["−2 × 1 = −2", "−2 × 3 = −6, −2 × (−2) = 4", "y is −2 times x"])),
   item("LO1", "How far apart are (−4, 3) and (6, 3)?", "10", ["Same y-coordinate", "From −4 to 6", "10"],
        tw("How far apart are (2, −5) and (2, 4)?", "9", ["Same x-coordinate", "From −5 to 4", "9"]))],
  "gold": [
   item("LO1", "A square has two vertices at (−2, 1) and (3, 1). Find two possible positions for the other two vertices.", "(−2, 6) and (3, 6), or (−2, −4) and (3, −4)",
        ["The side is 5 long", "Go 5 up or 5 down", "Two answers"],
        tw("A square has two vertices at (1, −3) and (1, 2). Find two possible positions for the other two vertices.", "(6, −3) and (6, 2), or (−4, −3) and (−4, 2)", ["The side is 5", "Go 5 right or 5 left", "Two answers"])),
   item("LO2", "Find the point where x + y = 10 and y is 4 more than x.", "(3, 7)", ["Try x = 3: y = 7", "3 + 7 = 10 ✓", "7 is 4 more than 3 ✓"],
        tw("Find the point where x + y = 4 and y is 3 times x.", "(1, 3)", ["Try x = 1: y = 3", "1 + 3 = 4 ✓", "(1, 3)"])),
   item("LO2", "(1, 3) and (2, 5) are on a line where y is 1 more than double x. Is (−3, −5) on it too? Explain.", "Yes: 2 × (−3) + 1 = −5",
        ["Double −3 is −6", "−6 + 1 = −5", "Yes, it fits the rule"],
        tw("(1, 3) and (2, 5) are on a line where y is 1 more than double x. Is (5, 10) on it too? Explain.", "No: 2 × 5 + 1 = 11, not 10", ["Double 5 is 10", "10 + 1 = 11", "No: y would be 11"])),
   item("LO1", "M is the midpoint of A(−3, 4) and B(5, −2). Find M.", "(1, 1)", ["Halfway from −3 to 5 is 1", "Halfway from 4 to −2 is 1", "(1, 1)"],
        tw("M is the midpoint of A(−6, −1) and B(2, 7). Find M.", "(−2, 3)", ["Halfway from −6 to 2 is −2", "Halfway from −1 to 7 is 3", "(−2, 3)"])),
   item("LO2", "How many points with whole-number coordinates, neither of them negative, have x + y = 4?", "5: (0, 4), (1, 3), (2, 2), (3, 1), (4, 0)",
        ["x can be 0, 1, 2, 3 or 4", "y = 4 − x each time", "5 points"],
        tw("How many points with whole-number coordinates, neither of them negative, have x + y = 7?", "8", ["x from 0 to 7", "y = 7 − x", "8 points"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Write the coordinates of the point 3 left and 4 up from the origin.", "a": "(−3, 4)"},
           {"q": "Find two points where x + y = 6, one with a negative coordinate.", "a": "e.g. (8, −2) and (2, 4)"}],
 "exitB": [{"q": "Write the coordinates of the point 5 right and 2 down from the origin.", "a": "(5, −2)"},
           {"q": "Find two points where y is 1 more than x.", "a": "e.g. (0, 1) and (−3, −2)"}],
 "plenary": {"q": "Why does the order of the numbers in (x, y) matter? What do points that share a rule look like when you plot them?",
   "follow": "Next lesson: the equations of horizontal and vertical lines, like x = 3 and y = −2.",
   "graph": cg(G5, G5, pts=[P(3, -2, "(3, −2)"), P(-2, 3, "(−2, 3)", "accent3", left=True)]),
   "notes": "(3, −2) and (−2, 3) are different points: swapping the numbers moves the point."},
}
save(Ld, "u4-l1")
