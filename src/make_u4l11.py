# Builds u4-l11.json: Year 8 Unit 4 Lesson 11, Equation of a line (3) (horizontal and vertical lines; identifying, comparing and interpreting equations, including real life)
# Content adapted from J's earlier L11 (l11.json): the worked examples, misconceptions, multiple choice, hinge questions, practice and problem (the cheapest gym) are his.
import sys; sys.path.insert(0, "/home/claude/web/u4lib")
from common import *
from kw import KW
from fractions import Fraction as F

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t

# ---------- checks ----------
def grad(p, q): return F(q[1] - p[1], q[0] - p[0])
assert (-2, 5) == (-2, 5) and grad((1, 3), (3, 11)) == 4 and min(x for x in range(-9, 20) if x > 4) == 5 and -42 // 7 == -6                    # Do Now
# cycle 1
assert grad((-3, 4), (2, 4)) == 0 and grad((-1, -2), (5, -2)) == 0 and (4 - -1, 3 - 3) == (5, 0)
assert (6 - 2) * (4 - 1) == 12 and (3 - -1, 5 - 5) == (4, 0)                                                                                   # activity (vertical: run 0)
# cycle 2
assert grad((0, -1), (2, 3)) == 2 and grad((0, 2), (1, -2)) == -4                                                                                 # graphs A and B
assert sorted([3, 5, F(1, 2), 0]) == [0, F(1, 2), 3, 5] and sorted([2, 4, F(1, 3)]) == [F(1, 3), 2, 4]
assert 2 * 4 + 3 == 11 and grad((0, 2), (4, 0)) == F(-1, 2) and 2 * F(-1, 2) == -1 and (20 - 15) / F(1, 10) == 50
assert 5 * 3 + 20 == 35 and 9 * 3 == 27 and 5 * 6 + 20 == 50 and 9 * 6 == 54 and 120 - 8 * 5 == 80 and 120 / 8 == 15 and 4 * 1 + 20 == 24
# problem: the cheapest gym
assert (6 * 10, 3 * 10 + 18, 40) == (60, 48, 40) and [v for v in range(0, 30) if 3 * v + 18 < 6 * v and 3 * v + 18 < 40] == [7]
assert 20 - 2 * 0 == 20                                                                                                                             # hinge 2
# practice
assert (3 * 3 + 20 > 9 * 3) and min((5 * 3 + 20, "A"), (9 * 3, "B"), (40, "C"))[1] == "B" and min((5 * 6 + 20, "A"), (9 * 6, "B"), (40, "C"))[1] == "C"
assert min((2 * 3 + 10, "P"), (4 * 3, "Q"))[1] == "Q" and min((2 * 8 + 10, "P"), (4 * 8, "Q"))[1] == "P"
assert [min((5 * v + 20, "A"), (9 * v, "B"), (40, "C"))[1] for v in range(0, 9)] == ["B"] * 5 + ["C"] * 4
assert [v for v in range(1, 13) if 5 * v < 3 * v + 12 and 5 * v < 30] == [1, 2, 3, 4, 5] and 3 * 6 + 12 == 5 * 6 == 30
# exit
assert grad((0, -1), (1, 2)) == 3 and grad((0, 4), (2, 0)) == -2

G6 = (-6, 6, 1)
def nf(v): return int(v) if float(v).is_integer() else v
def pt(x, y, lab=True, color="accent2", left=None): x, y = nf(x), nf(y); return P(x, y, label=(f"({x}, {y})".replace("-", "−") if lab else None), color=color, left=(x > 2) if left is None else left)
def HV(h=(), v=(), pts=(), extra=None, grid=G6):
    g = cg(grid, grid, lines=[LN4(m=0, c=k, color=col, label=lab, lx=lx, ly=ly) for k, col, lab, lx, ly in h] + [LN4(vx=k, color=col, label=lab, lx=lx, ly=ly) for k, col, lab, lx, ly in v], pts=list(pts))
    if extra: g.update(extra)
    return g

Ld = {
 "id": "U4-L11", "unit": "Year 8 · Linear graphs", "title": "Equation of a line (3)",
 "objectives": [
  {"n": "1", "short": "Horizontal and vertical lines", "head": "Gradients of horizontal and vertical lines",
   "text": "I can find the equation and gradient of horizontal and vertical lines: y = k has gradient 0, and the gradient of x = k is undefined.",
   "pos": "Understand the gradient of a horizontal line is 0 and vertical is infinite; be able to identify the equation of a linear graph", "cycle": "Part 1"},
  {"n": "2", "short": "Identify, compare, interpret", "head": "Identify, compare and interpret equations",
   "text": "I can write the equation of a line from its graph, compare how steep lines are, and say what m and c mean in real life.",
   "pos": "Be able to identify the equation of a linear graph; experience comparing linear graphs; experience connecting linear graphs to real-life situations", "cycle": "Part 2"}],
 "timing": TIMING("gradients of horizontal and vertical lines", "identify, compare and interpret equations"), "pace": PACE,
 "resources": "Mini whiteboards. Squared paper or printed grids, rulers. Exit ticket B slips.",
 "prereq": [
  {"title": "y = mx + c", "remind": "m is the gradient (the coefficient of x); c is where the line crosses the y-axis.", "eg": "y = 5 − 2x: m = −2, c = 5"},
  {"title": "Gradient from two points", "remind": "Gradient = change in y ÷ change in x.", "eg": "(1, 3) to (3, 11): 8 ÷ 2 = 4"},
  {"title": "Dividing by 0", "remind": "Dividing by 0 has no answer: no number times 0 gives 5.", "eg": "5 ÷ 0: no answer"}],
 "explore": {"title": "the steepness explorer",
  "intro": "Drag P and Q to make lines of every steepness, then open the real-life tab. Work through the challenges. They tick off when your line is right.",
  "prompts": ["Drag Q until the line is flat. What are the rise and the gradient?", "Make the line vertical. Why does the gradient say undefined?", "Real-life tab: change the fixed charge. What happens to the line? What about the price per mile?", "When is each taxi firm cheaper? How can you tell from the graph?"]},
 "keywords": [KW["horizontal"], KW["vertical"], KW["undefined"], KW["steepness"], KW["rate of change"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U4 L10 Equation of a line (2)", "q": "Write the gradient m and the y-intercept c of y = 5 − 2x.", "a": "m = −2, c = 5"},
  {"tag": "LAST WEEK · Y8 U4 L7 Gradient", "q": "Find the gradient of the line through (1, 3) and (3, 11).", "a": "4: 8 ÷ 2"},
  {"tag": "LAST MONTH · Y8 U3 L1 Describing sets of numbers", "q": "What is the smallest integer that satisfies x > 4?", "a": "5"},
  {"tag": "LAST YEAR · Y7 U5 L9 Further Multiplication", "q": "−6 × 7 = −42. Work out −42 ÷ 7.", "a": "−6"}],
 "cycles": [
  {"short": "Horizontal and vertical lines", "title": "Gradients of horizontal and vertical lines", "los": "Objective 1", "sectionAnim": "flat",
   "concept": {"title": "Flat lines and straight-up lines",
    "points": ["Every point on y = 3 has y-coordinate 3. The rise is 0, so the gradient is 0 ÷ run = 0.",
               "Every point on x = −2 has x-coordinate −2. The run is 0, and you can't divide by 0: the gradient is undefined.",
               "Gradients 1, 10, 100, 1000 … get steeper and steeper, but never reach vertical."],
    "key": "y = k: gradient 0. x = k: gradient undefined, so it can't be written as y = mx + c",
    "graph": HV(h=[(3, "accent3", "y = 3", 2.2, 3.5)], v=[(-2, "accent1", "x = −2", -5.6, -4.6)], pts=[pt(-4, 3, lab=False), pt(1, 3, lab=False), pt(4, 3, lab=False), pt(-2, -3, lab=False, color="accent1"), pt(-2, 1, lab=False, color="accent1")]),
    "notes": "Ask: what do the three points on y = 3 have in common? And the points on x = −2?"},
   "pairs": [
    {"change": "a horizontal line.",
     "method": {"title": "Equation of a horizontal line", "steps": [["Find the rise between the two points.", "4 − 4 = 0"], ["Find the run.", "2 − (−3) = 5"], ["Gradient = rise ÷ run.", "0 ÷ 5 = 0"], ["Gradient 0 means horizontal: every point has the same y.", "y = 4"]]},
     "ido": {"q": "Find the gradient and the equation of the line through (−3, 4) and (2, 4).", "steps": ["Rise = 4 − 4 = 0", "Run = 2 − (−3) = 5", "Gradient = 0 ÷ 5 = 0", "Horizontal, every y is 4: y = 4"], "graph": HV(h=[(4, "accent3", None, None, None)], pts=[pt(-3, 4, left=True), pt(2, 4)])},
     "wedo": {"q": "Find the gradient and the equation of the line through (−1, −2) and (5, −2).", "steps": ["Rise = 0, run = 6", "Gradient = 0", "y = −2"]}},
    {"change": "a vertical line.",
     "method": {"title": "Equation of a vertical line", "steps": [["Find the rise between the two points.", "4 − (−2) = 6"], ["Find the run.", "3 − 3 = 0"], ["You can't divide by 0, so the gradient is undefined.", "6 ÷ 0: undefined"], ["Undefined means vertical: every point has the same x.", "x = 3"]]},
     "ido": {"q": "Find the gradient and the equation of the line through (3, −2) and (3, 4).", "steps": ["Rise = 4 − (−2) = 6", "Run = 3 − 3 = 0", "6 ÷ 0: undefined", "Vertical, every x is 3: x = 3"], "graph": HV(v=[(3, "accent3", None, None, None)], pts=[pt(3, -2), pt(3, 4)])},
     "wedo": {"q": "Find the gradient and the equation of the line through (−4, −3) and (−4, 4).", "steps": ["Rise = 7, run = 0", "Gradient undefined", "x = −4"]}},
    {"change": "a graph.",
     "method": {"title": "Read horizontal and vertical lines from a graph", "steps": [["Horizontal: read where it crosses the y-axis.", "P crosses at (0, 2): y = 2"], ["Vertical: read where it crosses the x-axis.", "Q crosses at (−3, 0): x = −3"], ["They meet where x is the vertical's number and y is the horizontal's.", "(−3, 2)"]]},
     "ido": {"q": "Write the equations of lines P and Q on the grid. Where do they meet?", "steps": ["P is horizontal through (0, 2): y = 2", "Q is vertical through (−3, 0): x = −3", "They meet at (−3, 2)"], "graph": HV(h=[(2, "accent3", "P", 4.6, 2.5)], v=[(-3, "accent1", "Q", -2.7, -5.2)])},
     "wedo": {"q": "Write the equations of lines R and S on the grid. Where do they meet?", "steps": ["R: y = −1", "S: x = 4", "They meet at (4, −1)"], "graph": HV(h=[(-1, "accent3", "R", -5.6, -1.6)], v=[(4, "accent1", "S", 4.3, 5.2)])}}],
   "cloze": {"text": "Every point on a {horizontal} line has the same {y}-coordinate, so its equation is y = k and its gradient is {0}. Every point on a vertical line has the same {x}-coordinate, so its equation is x = k. Its run is 0 and you can't divide by 0, so its gradient is {undefined}.",
             "extra": ["vertical", "1", "negative"]},
   "mcqs": [
    {"q": "What is the gradient of y = −6?", "opts": ["0", "−6", "Undefined", "6"], "ans": "A",
     "why": ["✓ horizontal: rise 0, so gradient 0", "That's where it crosses the y-axis", "That's a vertical line", "That reads the number as the gradient"], "notes": "B and D read the number as the gradient; C mixes up horizontal and vertical."},
    {"q": "Which is the equation of the vertical line through (4, 1)?", "opts": ["x = 4", "y = 4", "x = 1", "y = 1"], "ans": "A",
     "why": ["✓ every point has x = 4", "Right number, wrong letter", "The wrong coordinate", "That's the horizontal line through (4, 1)"], "notes": "B swaps the letter; C uses the wrong coordinate; D is the horizontal line."}],
   "miscons": [
    {"who": "Ruby", "task": "Find the gradient and the equation of the line through (2, 1) and (2, 6).",
     "lines": ["Rise = 6 − 1 = 5", "Run = 2 − 2 = 0", "Gradient = 5 ÷ 0 = 0", "Gradient 0 means horizontal", "Answer: gradient 0, y = 1"], "wrong": 2,
     "why": "You can't divide by 0: 5 ÷ 0 has no answer, so the gradient is undefined. Lines 4 and 5 follow from this mistake.",
     "fix": ["5 ÷ 0: undefined", "Both points have x = 2, so the line is vertical", "Answer: gradient undefined, x = 2"], "notes": "Ask: what number times 0 gives 5? There isn't one, which is why 5 ÷ 0 has no answer."}],
   "activity": {"title": "Horizontal and vertical lines", "mins": 7,
    "tiers": {"green": [
       {"q": "The points (−2, 3), (0, 3) and (5, 3) are on one line. Write its equation.", "a": "y = 3: every y-coordinate is 3"},
       {"q": "The points (−1, 0), (−1, 4) and (−1, −2) are on one line. Write its equation.", "a": "x = −1: every x-coordinate is −1"},
       {"q": "What is the gradient of y = 7?", "a": "0: rise 0"},
       {"q": "Is the line x = 2 horizontal or vertical?", "a": "Vertical"},
       {"q": "Write the equation of the horizontal line through (4, −5).", "a": "y = −5"}],
     "yellow": [
       {"q": "Which line goes through (1, 6) and (4, 6)?", "a": "y = 6"},
       {"q": "Which line goes through (−3, 2) and (−3, −5)?", "a": "x = −3"},
       {"q": "Write the equations of lines P and Q on the grid. Where do they meet?", "a": "P: y = 3, Q: x = −2; meet at (−2, 3)"},
       {"q": "What is the gradient of the line through (5, −1) and (5, 3): 0, undefined or 4?", "a": "Undefined: run 0"},
       {"q": "Where do the lines x = 4 and y = −1 meet?", "a": "(4, −1)"}],
     "red": [
       {"q": "A rectangle has corners (−2, 1), (4, 1), (4, 5) and (−2, 5). Write the equations of its left and right sides.", "a": "Left x = −2, right x = 4"},
       {"q": "Write the equation of the line through (2, 7) that is parallel to y = −3.", "a": "y = 7"},
       {"q": "Write the equation of the line through (2, 7) that is perpendicular to y = −3.", "a": "x = 2"},
       {"q": "Which is steeper: y = 5x or x = 5?", "a": "x = 5: it's vertical, steeper than any line with a gradient"},
       {"q": "The lines y = 2, y = 6, x = 1 and x = 4 make a rectangle. What is its area?", "a": "12: 4 by 3"}]},
    "graph": {"tier": "yellow", **HV(h=[(3, "accent3", "P", 3.2, 3.4)], v=[(-2, "accent1", "Q", -1.7, -3.5)], grid=(-4, 4, 1))}},
   "hinge": {"q": "What is the gradient of the line through (2, −1) and (2, 5)?", "opts": ["Undefined", "0", "6", "2"], "ans": "A", "fs": "26",
    "why": ["✓ run 0: the vertical line x = 2", "That divided by 0 and called it 0", "That's only the rise", "That reads the x-coordinate"], "notes": "Reteach with Ruby's working if more than a quarter miss it: run = 0, and 6 ÷ 0 has no answer."}},
  {"short": "Identify, compare, interpret", "title": "Identify, compare and interpret equations", "los": "Objective 2", "sectionAnim": "compare",
   "concept": {"title": "Read it, compare it, use it",
    "points": ["Identify: read c where the line crosses the y-axis, then find m with a triangle.",
               "Compare: steepness is the size of m. The sign only gives the direction, so −5 is steeper than 3.",
               "Real life: m is a rate (£ per mile) and c is the starting amount (a fixed charge)."],
    "key": "Bigger size of m: steeper. In real life, m is the rate of change and c is the starting value",
    "graph": cg(G6, G6, lines=[LN4(m=3, c=1, label="A", lx=1.7, ly=5.4), LN4(m=-5, c=0, color="accent1", label="B", lx=-1.6, ly=5.4), LN4(m=0.5, c=4, color="accent2", label="C", lx=-5.6, ly=2.6), LN4(m=0, c=-2, color="accent4", label="D", lx=4.2, ly=-1.5)]),
    "notes": "Ask: A is y = 3x + 1, B is y = −5x, C is y = ½x + 4, D is y = −2. Which is steepest? Which is flattest?"},
   "pairs": [
    {"change": "a graph.",
     "method": {"title": "Write the equation of a line from its graph", "steps": [["Read c where the line crosses the y-axis.", "(0, −1), so c = −1"], ["Draw a triangle between two grid points on the line.", "2 across, 4 up"], ["m = rise ÷ run. Going down means negative.", "m = 4 ÷ 2 = 2"], ["Put m and c into y = mx + c.", "y = 2x − 1"]]},
     "ido": {"q": "Write the equation of line A.", "steps": ["Crosses at (0, −1): c = −1", "2 across, 4 up: m = 4 ÷ 2 = 2", "y = 2x − 1"], "graph": cg(G6, G6, lines=[LN4(m=2, c=-1, label="A", lx=2.9, ly=5.4)], pts=[pt(0, -1, left=True), pt(2, 3, left=True)], tris=[{"x1": 0, "y1": -1, "x2": 2, "y2": 3, "color": "accent1", "runL": "+2", "riseL": "+4"}])},
     "wedo": {"q": "Write the equation of line B.", "steps": ["c = 2", "1 across, 4 down: m = −4", "y = −4x + 2"], "graph": cg(G6, G6, lines=[LN4(m=-4, c=2, label="B", lx=-0.7, ly=5.4)], pts=[pt(0, 2), pt(1, -2)])}},
    {"change": "steepness.",
     "method": {"title": "Compare how steep lines are", "steps": [["Write the gradient of each line.", "3, −5, ½, 0"], ["Ignore the signs: compare the sizes.", "3, 5, ½, 0"], ["Horizontal (gradient 0) is the least steep. Vertical is the steepest of all.", "y = 2 first"], ["Order by size.", "y = 2, y = ½x + 4, y = 3x + 1, y = −5x"]]},
     "ido": {"q": "Order from least steep to steepest: y = 3x + 1, y = −5x, y = ½x + 4, y = 2.", "steps": ["Gradients 3, −5, ½, 0", "Sizes 3, 5, ½, 0", "y = 2, y = ½x + 4, y = 3x + 1, y = −5x"]},
     "wedo": {"q": "Order from least steep to steepest: y = −2x, y = 4x − 3, y = −⅓x + 1, x = 3.", "steps": ["Sizes 2, 4, ⅓; x = 3 is vertical", "Vertical is the steepest", "y = −⅓x + 1, y = −2x, y = 4x − 3, x = 3"]}},
    {"change": "real life.",
     "method": {"title": "Write a real-life equation", "steps": [["Find the amount paid once, at the start: that's c.", "£3 fixed charge: c = 3"], ["Find the rate (per mile, per hour): that's m.", "£2 per mile: m = 2"], ["Write the equation using the real letters.", "C = 2d + 3"], ["Say what m and c mean in words.", "£2 a mile; £3 to start"]]},
     "ido": {"q": "A taxi charges £3 plus £2 per mile. Write an equation for the cost C of a d-mile journey. What do m and c mean?", "steps": ["C = 2d + 3", "m = 2: £2 for each mile", "c = 3: the £3 fixed charge"]},
     "wedo": {"q": "A plumber charges £40 plus £25 per hour. Write an equation for the cost C of an h-hour job. What do m and c mean?", "steps": ["C = 25h + 40", "m = 25: £25 per hour", "c = 40: the £40 call-out charge"]}}],
   "cloze": {"text": "To compare lines, look at the {gradient}. The bigger its size, the {steeper} the line; a {negative} gradient just means it goes down. In a real-life equation like C = 2d + 3, the 2 is the {rate} (£2 per mile) and the 3 is the {starting} amount.",
             "extra": ["y-intercept", "flatter", "positive"]},
   "mcqs": [
    {"q": "Which line is steepest?", "opts": ["y = −5x", "y = 3x + 1", "y = ½x + 4", "y = 2"], "ans": "A",
     "why": ["✓ size 5 is the biggest", "3 is smaller than 5: the sign doesn't count", "½ is shallow", "Horizontal: gradient 0"], "notes": "B means the student thinks the sign matters for steepness."},
    {"q": "A gym costs C = 6v + 15, where v is the number of visits. What does the 6 represent?", "opts": ["The cost per visit", "The joining fee", "The number of visits", "The total cost"], "ans": "A",
     "why": ["✓ m is the rate: £6 for each visit", "That's c, the 15", "That's v", "That's C"], "notes": "B swaps m and c; C and D confuse the gradient with a variable."}],
   "miscons": [
    {"who": "Noah", "task": "A phone contract costs C = 0.1t + 12, where t is the number of texts. What does the 12 mean? Find the cost for 50 texts.",
     "lines": ["C = 0.1t + 12", "The 12 is the gradient", "So each text costs £12", "50 texts: 50 × 12 = £600", "Answer: £600"], "wrong": 1,
     "why": "The gradient multiplies t, so it's 0.1. The 12 is c: it's paid once, a fixed £12 a month. Lines 3 to 5 follow from this mistake.",
     "fix": ["Each text costs £0.10; £12 is the fixed charge", "C = 0.1 × 50 + 12 = 5 + 12", "Answer: £17"], "notes": "Ask: which number is attached to t? Does £600 sound sensible for a phone bill?"}],
   "activity": {"title": "Identify, compare, interpret", "mins": 7,
    "tiers": {"green": [
       {"q": "Which is steeper: y = 2x or y = 5x?", "a": "y = 5x: 5 is bigger than 2"},
       {"q": "A taxi costs C = 2d + 3, where d is miles. What is the cost per mile, in pounds?", "a": "2"},
       {"q": "A taxi costs C = 2d + 3. What does a 4-mile journey cost, in pounds?", "a": "11: 2 × 4 + 3"},
       {"q": "What is the fixed charge in C = 2d + 3, in pounds?", "a": "3"},
       {"q": "Which is steeper: y = −6x + 1 or y = 4x?", "a": "y = −6x + 1: 6 is bigger than 4"}],
     "yellow": [
       {"q": "Order from least steep to steepest: y = 3x, y = −4x + 1, y = ½x.", "a": "y = ½x, y = 3x, y = −4x + 1"},
       {"q": "Write the equation of line A on the grid.", "a": "y = 2x − 1"},
       {"q": "A gym charges C = 4v + 20 for v visits. What is the joining fee, in pounds?", "a": "20"},
       {"q": "In C = 4v + 20, what is the cost per visit?", "a": "£4"},
       {"q": "A bath has V = 120 − 8t litres after t minutes. How much is left after 5 minutes?", "a": "80 litres"}],
     "red": [
       {"q": "Line B goes through (0, 2) and (4, 0). Is it perpendicular to y = 2x − 1?", "a": "Yes: B's gradient is −½, and 2 × (−½) = −1"},
       {"q": "A phone contract is £15 a month plus 10p a text. How many texts can you send for £20?", "a": "50: £5 left at 10p each"},
       {"q": "Plan A: C = 5v + 20. Plan B: C = 9v. Which plan is cheaper for 3 visits?", "a": "Plan B: £27 (Plan A is £35)"},
       {"q": "Plan A: C = 5v + 20. Plan B: C = 9v. Which plan is cheaper for 6 visits?", "a": "Plan A: £50 (Plan B is £54)"},
       {"q": "A bath has V = 120 − 8t litres after t minutes. After how many minutes is it empty?", "a": "15"}]},
    "graph": {"tier": "yellow", **cg((-4, 4, 1), (-4, 4, 1), lines=[LN4(m=2, c=-1, label="A", lx=2.9, ly=3.6)], pts=[pt(0, -1, lab=False), pt(2, 3, lab=False)])}},
   "problem": {"title": "The cheapest gym",
    "context": "Three gym plans are shown on the graph. Plan A: pay for each visit. Plan B: a joining fee, then a lower price per visit. Plan C: one price for the month, however often you go.",
    "question": "(a) Jo goes to the gym 10 times a month. Which plan is cheapest for Jo? (b) Sam says Plan B is never the cheapest, for anyone. Is Sam right? (c) For how many visits is Plan B the cheapest?",
    "think": ["What is the gradient of Plan C, and what does that tell you?", "Can you write each plan as an equation? Read c and the cost per visit from the graph.", "Plan B has to beat both other plans. Check whole numbers of visits near where the lines cross."],
    "graph": cg((0, 12, 1), (0, 80, 10), lines=[LN4(m=6, c=0, label="A", lx=9.6, ly=66), LN4(m=3, c=18, color="accent1", label="B", lx=10.8, ly=56), LN4(m=0, c=40, color="accent2", label="C", lx=10.8, ly=33)], xTitle="visits", yTitle="£"),
    "answer": ["Equations from the graph: A is C = 6v, B is C = 3v + 18, C is C = 40 (gradient 0: the cost doesn't change).", "(a) 10 visits: A costs £60, B costs £48, C costs £40. Plan C is cheapest.", "(b) No. B beats A when 3v + 18 < 6v, so after 6 visits. B beats C when 3v + 18 < 40, so up to 7 visits.", "(c) 7 visits: A £42, B £39, C £40. Plan B is cheapest only at 7 visits."],
    "notes": "Plan C's gradient is 0: the cost doesn't depend on the number of visits."},
   "hinge": {"q": "A candle's height is h = 20 − 2t cm, where t is the number of hours it has burned. What does the 20 represent?", "opts": ["Its height at the start", "How fast it burns", "Hours until it burns out", "Its height after 2 hours"], "ans": "A", "fs": "22",
    "why": ["✓ c is the starting amount, when t = 0", "That's the 2 (the rate)", "That's 10 hours", "That's 16 cm"], "notes": "A new context on purpose, so students apply 'c is the starting amount' rather than recall the taxi answer."}}],
 "tiered": {
  "bronze": [
   item("LO1", "Write the gradient of y = 4 and of x = 3.", "0; undefined", ["y = 4: horizontal, 0", "x = 3: vertical", "Undefined"],
        tw("Write the gradient of y = −2 and of x = −1.", "0; undefined", ["y = −2: horizontal, 0", "x = −1: vertical", "Undefined"])),
   item("LO1", "Write the equation of the line through (1, 5) and (4, 5).", "y = 5", ["Same y: 5", "Horizontal", "y = 5"],
        tw("Write the equation of the line through (−2, 1) and (−2, 6).", "x = −2", ["Same x: −2", "Vertical", "x = −2"])),
   item("LO1", "Write the equations of lines C and D on the practice graphs.", "C: y = −3. D: x = 4", ["C is horizontal through (0, −3)", "D is vertical through (4, 0)", "y = −3; x = 4"],
        tw("Write the equations of the horizontal line through (0, 2) and the vertical line through (−5, 0).", "y = 2; x = −5", ["Horizontal: y = 2", "Vertical: x = −5", "y = 2; x = −5"])),
   item("LO2", "Write the equation of line A on the practice graphs.", "y = 2x − 1", ["c = −1", "1 across, 2 up: m = 2", "y = 2x − 1"],
        tw("Write the equation of the line through (0, 3) and (1, 1).", "y = −2x + 3", ["c = 3", "1 across, 2 down: m = −2", "y = −2x + 3"])),
   item("LO2", "A taxi charges £3 plus £2 a mile. Write the equation. What do the 3 and the 2 mean?", "C = 2d + 3. The 3 is the fixed £3 charge; the 2 is £2 per mile", ["c = 3: fixed", "m = 2: per mile", "C = 2d + 3"],
        tw("A plumber charges £40 plus £25 an hour. Write the equation. What do the 40 and the 25 mean?", "C = 25h + 40. The 40 is the call-out charge; the 25 is £25 per hour", ["c = 40", "m = 25", "C = 25h + 40"]))],
  "silver": [
   item("LO2", "Write the equations of lines A, B and E on the practice graphs. Which two are parallel? Which two are perpendicular?", "A: y = 2x − 1, B: y = −½x + 2, E: y = 2x + 3. Parallel: A and E. Perpendicular: A and B (and E and B)", ["Gradients 2, −½, 2", "Same: parallel", "Multiply to −1: perpendicular"],
        tw("For y = 3x + 1, y = −⅓x and y = 3x − 4: which two are parallel, and which are perpendicular?", "Parallel: y = 3x + 1 and y = 3x − 4. Perpendicular: y = −⅓x with either of them", ["Gradients 3, −⅓, 3", "Same: parallel", "3 × (−⅓) = −1"])),
   item("LO2", "Order from least steep to steepest: y = 3x, y = −4x + 1, y = ½x, y = 5, x = 2.", "y = 5, y = ½x, y = 3x, y = −4x + 1, x = 2", ["Sizes 3, 4, ½, 0", "x = 2 is vertical: steepest", "Order by size"],
        tw("Order from least steep to steepest: y = −2x, y = x + 4, y = −3, y = 6x, x = −1.", "y = −3, y = x + 4, y = −2x, y = 6x, x = −1", ["Sizes 2, 1, 0, 6", "x = −1 is vertical", "Order by size"])),
   item("LO2", "Plan A: C = 5v + 20. Plan B: C = 9v. Plan C: C = 40. Which is cheapest for 3 visits? For 6 visits?", "3 visits: B (£27). 6 visits: C (£40)", ["3 visits: 35, 27, 40", "6 visits: 50, 54, 40", "B, then C"],
        tw("Plan P: C = 2m + 10. Plan Q: C = 4m. Which is cheaper for 3 months? For 8 months?", "3 months: Q (£12). 8 months: P (£26)", ["3 months: 16 and 12", "8 months: 26 and 32", "Q, then P"])),
   item("LO2", "A phone contract is £15 a month plus 10p a text. Write the equation. What are m and c here?", "C = 0.1t + 15. m = £0.10 per text; c = the £15 monthly charge", ["c = 15", "m = 0.1", "C = 0.1t + 15"],
        tw("A taxi charges £2.50 plus £1.50 a mile. Write the equation. What are m and c here?", "C = 1.5d + 2.5. m = £1.50 per mile; c = the £2.50 fixed charge", ["c = 2.5", "m = 1.5", "C = 1.5d + 2.5"])),
   item("LO1", "Lewis says the gradient of x = 3 is 0 \"because it doesn't slope\". Explain why he is wrong.", "Gradient 0 means horizontal. x = 3 is vertical: the run is 0, so the gradient is rise ÷ 0, which is undefined", ["x = 3 is vertical", "Run 0", "Rise ÷ 0: undefined"],
        tw("Ana says y = 4 has gradient 4. Explain why she is wrong.", "y = 4 is horizontal: the rise is 0, so the gradient is 0. The 4 is where it crosses the y-axis", ["y = 4 is horizontal", "Rise 0", "Gradient 0"]))],
  "gold": [
   item("LO2", "Write the equations of all six practice lines, then every parallel and perpendicular pair, including any the gradient rule can't show.", "A: y = 2x − 1, B: y = −½x + 2, C: y = −3, D: x = 4, E: y = 2x + 3, F: y = −3x + 1. Parallel: A and E. Perpendicular: A and B, E and B, and C and D (horizontal and vertical, which the gradient rule can't show because D has no gradient)", ["Six equations", "Same gradient: A and E", "Horizontal meets vertical at 90°"],
        tw("For y = 2, x = −1, y = 3x and y = −⅓x + 4, find every parallel and perpendicular pair.", "Perpendicular: y = 2 and x = −1; y = 3x and y = −⅓x + 4. No pair is parallel", ["Horizontal and vertical: 90°", "3 × (−⅓) = −1", "No equal gradients"])),
   item("LO2", "Plan A: C = 5v + 20. Plan B: C = 9v. Plan C: C = 40. For how many visits is each plan cheapest? Is any plan never the cheapest?", "0 to 4 visits: B. 5 or more visits: C. A is never the cheapest (at 4 visits it ties with C at £40, but B is £36)", ["B < C up to 4 visits", "C from 5 visits", "A never"],
        tw("Plan P: C = 3m + 12. Plan Q: C = 5m. Plan R: C = 30. For how many months is each plan cheapest?", "1 to 5 months: Q. At 6 months all three cost £30. 7 months or more: R. P is never cheapest on its own", ["Q < P and R for m < 6", "All £30 at 6", "R from 7"])),
   item("LO1", "Write the gradients of y = x, y = 10x, y = 100x and y = 1000x. Why do some people call the gradient of a vertical line infinite, and why do mathematicians say undefined?", "1, 10, 100, 1000. The gradient grows without limit as the line nears vertical, so vertical is 'infinitely steep'; but infinity isn't a number and rise ÷ 0 can't be worked out, so it's undefined", ["1, 10, 100, 1000", "Grows without limit", "Rise ÷ 0: undefined"],
        tw("Write the gradients of y = 2x, y = 0.2x and y = 0.02x. What happens as the gradient gets closer to 0?", "2, 0.2, 0.02: the line gets flatter, closer to horizontal (gradient 0)", ["2, 0.2, 0.02", "Flatter each time", "Towards horizontal"])),
   item("LO2", "A cyclist starts 5 km from home and rides away at 12 km per hour. Write d in terms of t. What would a horizontal section on her graph mean? Why can't there be a vertical one?", "d = 12t + 5. Horizontal: she has stopped. Vertical: her distance would change with no time passing, which is impossible", ["d = 12t + 5", "Horizontal: stopped", "Vertical: impossible"],
        tw("A bath holds 120 litres and drains 8 litres a minute. Write V in terms of t. What would a horizontal section on its graph mean?", "V = 120 − 8t. Horizontal: the water level isn't changing (the plug is in)", ["V = 120 − 8t", "Gradient −8", "Horizontal: no change"])),
   item("LO1", "Write the equations of the four lines that make a square of side 4 with one corner at (1, 1), drawn above and to the right of it.", "y = 1, y = 5, x = 1, x = 5", ["Bottom y = 1, top y = 5", "Left x = 1, right x = 5", "Four equations"],
        tw("Write the equations of the four lines that make a rectangle 6 wide and 2 tall with its bottom-left corner at (−3, −1).", "y = −1, y = 1, x = −3, x = 3", ["Bottom y = −1, top y = 1", "Left x = −3, right x = 3", "Four equations"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Line P goes through (−3, 4) and (5, 4). Line Q goes through (2, −1) and (2, 6). Write the equation and the gradient of each line.", "a": "P: y = 4, gradient 0. Q: x = 2, gradient undefined"},
           {"q": "Line L goes through (0, −1) and (1, 2). Write its equation. Is it steeper than y = −2x + 5? Explain.", "a": "y = 3x − 1. Yes: 3 is bigger than 2"}],
 "exitB": [{"q": "Line R goes through (−2, −3) and (6, −3). Line S goes through (−4, 1) and (−4, 5). Write the equation and the gradient of each line.", "a": "R: y = −3, gradient 0. S: x = −4, gradient undefined"},
           {"q": "Line L goes through (0, 4) and (2, 0). Write its equation. Is it steeper than y = 3x − 1? Explain.", "a": "y = −2x + 4. No: 2 is smaller than 3"}],
 "plenary": {"q": "What does a gradient of 0 mean on a cost graph? Could a cost graph ever be vertical?",
   "follow": "Next lesson: shared coordinates, where lines meet and which lines never meet.",
   "graph": cg((0, 12, 1), (0, 80, 10), lines=[LN4(m=6, c=0), LN4(m=3, c=18, color="accent1"), LN4(m=0, c=40, color="accent2")]),
   "notes": "Gradient 0: the cost doesn't change, like Plan C. Vertical: the cost would change with no visits at all, which makes no sense, so no."},
}
save(Ld, "u4-l11")
