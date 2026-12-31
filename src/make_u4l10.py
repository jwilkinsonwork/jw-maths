# Builds u4-l10.json: Year 8 Unit 4 Lesson 10, Equation of a line (2) (the gradient and y-intercept from y = mx + c and from a graph; drawing a line from its equation)
# Content adapted from J's earlier L10 (l10.json): the worked examples, misconceptions, multiple choice, hinge questions and problem (the missing corner) are his.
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
def on(m, c, p): return F(m) * p[0] + c == p[1]
def grad(p, q): return F(q[1] - p[1], q[0] - p[0])
assert -1 / F(3) == F(-1, 3) and (1, 3, 5) == tuple(2 * x + 1 for x in (0, 1, 2)) and 2 * -3 + 5 < 0 and -12 / 4 == -3                         # Do Now
# cycle 1
assert on(2, 1, (0, 1)) and on(F(1, 2), -3, (0, -3)) and on(-1, 4, (0, 4)) and on(-3, -2, (0, -2))                                                 # concept
assert grad((0, 1), (1, 3)) == 2 and grad((0, 3), (2, 2)) == F(-1, 2)                                                                              # graphs L and K
assert grad((0, -2), (2, -1)) == F(1, 2) and 3 * 2 - 1 == 5 - 0 and 2 * 2 - 1 == 3 and (5 - -3) / 2 == 4                                          # activity
assert on(-2, 5, (0, 5)) and not on(2, 5, (0, 3))                                                                                                  # hinge 1
# cycle 2
assert [2 * x - 1 for x in (0, 1, 2)] == [-1, 1, 3] and on(2, 1, (1, 3)) and on(2, 1, (2, 5)) and on(2, 1, (-1, -1)) and on(3, -4, (1, -1)) and on(3, -4, (2, 2))
assert on(-1, 3, (1, 2)) and on(-2, 4, (1, 2)) and on(-2, 4, (2, 0)) and on(F(1, 2), -2, (2, -1)) and on(F(1, 2), -2, (4, 0)) and on(F(-2, 3), 3, (3, 1))
assert on(-2, 1, (1, -1)) and on(-2, 1, (2, -3))                                                                                                   # misconception 2
assert on(3, -2, (1, 1)) and on(-1, 4, (1, 3)) and 4 * 1 - 3 == 1 and on(2, -3, (1, -1)) and on(2, -3, (2, 1))                                     # activity green
assert on(3, -1, (2, 5)) and on(-1, 2, (1, 1)) and not on(-1, 2, (1, 3))
assert grad((0, 2), (1, 0)) == -2 and on(-3, 7, (2, 1)) and on(1, 2, (0, 2)) and on(-1, 2, (0, 2)) and on(F(-2, 3), 3, (3, 1)) and F(-4, 2) == -2
assert on(F(-1, 2), 4, (8, 0)) and F(1, 2) * 8 * 4 == 16 and F(1, 2) * 16 * 4 == 32 and on(F(-1, 4), 4, (16, 0))                                 # problem
assert on(-2, 3, (0, 3)) and on(-2, 3, (1, 1)) and not on(-2, 3, (1, 5))                                                                          # hinge 2
# practice
assert on(2, 1, (0, 1)) and on(2, 1, (2, 5)) and on(-3, 2, (0, 2)) and on(-3, 2, (1, -1)) and (7 - 3) / 2 == 2 and 5 * 3 - 12 == 3 and on(F(-3, 4), 2, (4, -1))
assert 5 - 2 == 3 and 1 + 4 == 5 and on(-2, 5, (2, 1)) and (9 - 1) / 2 == 4 and on(F(1, 3), 1, (3, 2)) and on(F(1, 3), 1, (-3, 0))
# exit
assert [-2 * x + 3 for x in (0, 1, 2)] == [3, 1, -1] and [F(1, 2) * x - 1 for x in (0, 2, 4)] == [-1, 0, 1]

G6 = (-6, 6, 1)
def nf(v): return int(v) if float(v).is_integer() else v
def pt(x, y, lab=True, color="accent2", left=None): x, y = nf(x), nf(y); return P(x, y, label=(f"({x}, {y})".replace("-", "−") if lab else None), color=color, left=(x > 2) if left is None else left)
def LINE(k, c, xs=(), labels=True, **o): return cg(G6, G6, pts=[pt(x, k * x + c, labels) for x in xs], lines=[LN4(m=k, c=c, **o)])
def TRI(x1, y1, x2, y2, color="accent1"):
    return {"x1": x1, "y1": y1, "x2": x2, "y2": y2, "color": color, "runL": f"+{x2 - x1}", "riseL": f"+{y2 - y1}" if y2 >= y1 else f"−{y1 - y2}"}
def LINET(k, c, tris, xs=(), labels=True): g = LINE(k, c, xs, labels); g["tris"] = tris; return g
def CPT(c, color="accent2"): return P(0, c, color=color)        # the y-intercept dot

Ld = {
 "id": "U4-L10", "unit": "Year 8 · Linear graphs", "title": "Equation of a line (2)",
 "objectives": [
  {"n": "1", "short": "Gradient and y-intercept", "head": "The gradient and y-intercept of y = mx + c",
   "text": "I can read the gradient and the y-intercept of a line from its equation, whatever order it is written in, and from its graph.",
   "pos": "Experience relating the gradient and y-intercept to the equation of a linear relationship; be able to identify the gradient and y-intercept from a linear graph and from a linear equation", "cycle": "Part 1"},
  {"n": "2", "short": "Drawing a line", "head": "Drawing a line from its equation",
   "text": "I can draw a line from its equation: plot the y-intercept, then step with the gradient.",
   "pos": "Be able to draw a linear graph from its equation", "cycle": "Part 2"}],
 "timing": TIMING("the gradient and y-intercept of y = mx + c", "drawing a line from its equation"), "pace": PACE,
 "resources": "Mini whiteboards. Squared paper or printed grids, rulers. Exit ticket B slips.",
 "prereq": [
  {"title": "Gradient from two points", "remind": "Gradient = change in y ÷ change in x.", "eg": "(0, 1) to (2, 5): 4 ÷ 2 = 2"},
  {"title": "Plot a coordinate", "remind": "(x, y): go across first, then up or down. Negative x is left, negative y is down.", "eg": "(2, −3): 2 right, then 3 down"},
  {"title": "Substitute into an equation", "remind": "Replace x with the number, then work out y.", "eg": "y = 2x + 1 when x = 3: y = 7"}],
 "explore": {"title": "the y = mx + c explorer",
  "intro": "Drag the dots, use the sliders or type an equation. Work through the six challenges. They tick off when your line is right.",
  "prompts": ["Which number moves the line up and down? Which one turns it?", "How can you tell from the equation where a line crosses the y-axis?", "What do all lines with a negative gradient have in common?", "Challenges 4 and 5: how did you work out the gradient from the two crosses?"]},
 "keywords": [KW["gradient"], KW["y-intercept"], KW["coefficient"], KW["linear equation"], KW["plot"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U4 L9 Parallel and perpendicular line graphs", "q": "What gradient is perpendicular to y = 3x + 1? Give it as a fraction.", "a": "−⅓"},
  {"tag": "LAST WEEK · Y8 U4 L6 Linear graphs", "q": "Which set of points lies on a straight line: (0, 1), (1, 3), (2, 5) or (0, 1), (1, 2), (2, 4)?", "a": "The first: y goes up by 2 every time"},
  {"tag": "LAST MONTH · Y8 U3 L2 Inequalities and substitution", "q": "Does x = −3 satisfy 2x + 5 > 0?", "a": "No: 2 × (−3) + 5 = −1"},
  {"tag": "LAST YEAR · Y7 U5 L9 Further Multiplication", "q": "Work out −12 ÷ 4.", "a": "−3"}],
 "cycles": [
  {"short": "Gradient and y-intercept", "title": "The gradient and y-intercept of y = mx + c", "los": "Objective 1", "sectionAnim": "intercept",
   "concept": {"title": "What do m and c tell you?",
    "points": ["A: y = 2x + 1. B: y = ½x − 3. C: y = −x + 4. D: y = −3x − 2.",
               "Match each equation to how steep its line is and where it crosses the y-axis (the dots).",
               "On the y-axis x = 0, so y = m × 0 + c = c. The line crosses the y-axis at (0, c): the y-intercept."],
    "key": "In y = mx + c, m is the gradient and c is the y-intercept",
    "graph": cg(G6, G6, lines=[LN4(m=2, c=1, label="A", lx=2.2, ly=5.4), LN4(m=0.5, c=-3, color="accent1", label="B", lx=-3.8, ly=-4.4), LN4(m=-1, c=4, color="accent2", label="C", lx=2.6, ly=2.0), LN4(m=-3, c=-2, color="accent4", label="D", lx=-2.4, ly=4.8)],
                pts=[CPT(1, "accent3"), CPT(-3, "accent1"), CPT(4, "accent2"), CPT(-2, "accent4")]),
    "notes": "Give pairs a minute to match each equation to its steepness and crossing point before revealing the key idea."},
   "pairs": [
    {"change": "an equation.",
     "method": {"title": "Read m and c from an equation", "steps": [["Check it reads y = mx + c.", "y = 4x − 3"], ["m is the number multiplying x, sign included.", "m = 4"], ["c is the number on its own, sign included.", "c = −3"], ["The line crosses the y-axis at (0, c).", "crosses at (0, −3)"]]},
     "ido": {"q": "Write the gradient and y-intercept of y = 4x − 3.", "steps": ["m multiplies x: m = 4", "c is on its own: c = −3", "It crosses the y-axis at (0, −3)"], "graph": cg(G6, G6, lines=[LN4(m=4, c=-3)], pts=[pt(0, -3, left=True)])},
     "wedo": {"q": "Write the gradient and y-intercept of y = −2x + 5.", "steps": ["m = −2", "c = 5", "It crosses at (0, 5)"]}},
    {"change": "a different order.",
     "method": {"title": "When the terms are in a different order", "steps": [["Find the x-term and read its coefficient, sign included.", "y = 6 − x: the x-term is −x"], ["−x means −1x.", "m = −1"], ["The number on its own is c.", "c = 6"]]},
     "ido": {"q": "Write the gradient and y-intercept of y = 6 − x.", "steps": ["The x-term is −x, so m = −1", "c = 6", "It crosses at (0, 6)"]},
     "wedo": {"q": "Write the gradient and y-intercept of y = −4 + ½x.", "steps": ["The x-term is ½x, so m = ½", "c = −4", "It crosses at (0, −4)"]}},
    {"change": "a graph.",
     "method": {"title": "Read m and c from a graph", "steps": [["c: where the line crosses the y-axis.", "crosses at (0, 1), so c = 1"], ["Draw a triangle between two grid points on the line.", "1 across, 2 up"], ["m = change in y ÷ change in x. Going down means negative.", "m = 2 ÷ 1 = 2"], ["Write the equation.", "y = 2x + 1"]]},
     "ido": {"q": "Write the gradient and y-intercept of line L.", "steps": ["c = 1", "Triangle: 1 across, 2 up, so m = 2", "y = 2x + 1"], "graph": LINET(2, 1, [TRI(0, 1, 1, 3)], xs=(0, 1))},
     "wedo": {"q": "Write the gradient and y-intercept of line K.", "steps": ["c = 3", "2 across, 1 down, so m = −½", "y = −½x + 3"], "graph": LINE(-0.5, 3, xs=(0, 2))}}],
   "cloze": {"text": "In y = mx + c, the number multiplying {x} is the {gradient}. The number on its own, {c}, is the {y-intercept}: where the line crosses the {y-axis}. So y = 5 − 2x has gradient {−2}, not 5.",
             "extra": ["x-axis", "5", "steepness"]},
   "mcqs": [
    {"q": "What is the gradient of y = 7 − 3x?", "opts": ["−3", "7", "3", "−7"], "ans": "A",
     "why": ["✓ the coefficient of x, sign included", "That's c, the number on its own", "The sign belongs to the x-term", "That mixes up the two numbers"], "notes": "A reads the first number; B drops the sign; D mixes the numbers up."},
    {"q": "Which graph shows y = −2x + 3?", "graphs": [{"lines": [{"m": -2, "c": 3}]}, {"lines": [{"m": 2, "c": 3}]}, {"lines": [{"m": -2, "c": -3}]}, {"lines": [{"m": 3, "c": -2}]}], "ans": "A",
     "why": ["✓ down 2 for each 1 across, crossing at (0, 3)", "It goes up: gradient 2", "Wrong y-intercept: it crosses at (0, −3)", "m and c swapped"], "notes": "B ignores the sign; C uses −3 for c; D swaps m and c."}],
   "miscons": [
    {"who": "Leo", "task": "Write the gradient and y-intercept of y = 8 − 3x.",
     "lines": ["y = 8 − 3x", "m is the first number, so m = 8", "c is the last number, so c = −3", "The line crosses the y-axis at (0, −3)"], "wrong": 1,
     "why": "m is the coefficient of x, wherever the x-term sits. The first number here is c. Line 3 follows from this mistake.",
     "fix": ["The x-term is −3x, so m = −3", "The number on its own is 8, so c = 8", "It crosses the y-axis at (0, 8)"], "notes": "Ask: which number is attached to x? Rewriting it as y = −3x + 8 first helps."}],
   "activity": {"title": "Gradient and y-intercept", "mins": 7,
    "tiers": {"green": [
       {"q": "y = 3x + 2. Write the gradient m and the y-intercept c.", "a": "m = 3, c = 2"},
       {"q": "y = −5x + 1. The sign belongs to the number. Write m and c.", "a": "m = −5, c = 1"},
       {"q": "y = 2x − 7. Where does the line cross the y-axis?", "a": "(0, −7)"},
       {"q": "Write the equation of the line with gradient 4 and y-intercept 1.", "a": "y = 4x + 1"},
       {"q": "Which line crosses the y-axis at (0, 3): y = 3x + 1 or y = x + 3?", "a": "y = x + 3"}],
     "yellow": [
       {"q": "Write m and c for y = 4 − x.", "a": "m = −1, c = 4"},
       {"q": "Write m and c for the line on the grid.", "a": "m = ½, c = −2"},
       {"q": "Write the equation of the line with gradient −2 and y-intercept 5.", "a": "y = −2x + 5"},
       {"q": "Write m and c for y = −3 + 2x.", "a": "m = 2, c = −3"},
       {"q": "Which has the bigger y-intercept: y = 2x + 5 or y = 5x + 2?", "a": "y = 2x + 5"}],
     "red": [
       {"q": "Kai says y = 3 + 2x and y = 2x + 3 are different lines. Is he right?", "a": "No: both have m = 2 and c = 3"},
       {"q": "Line L has the same y-intercept as y = 5x − 4 and the same gradient as y = 7 − 2x. Write the equation of L.", "a": "y = −2x − 4"},
       {"q": "Use the gradient of y = 2x − 1 to find y when x = 2.", "a": "3: from (0, −1), two steps of +2"},
       {"q": "Write the equation of the line parallel to y = 3x − 5 with y-intercept 2.", "a": "y = 3x + 2"},
       {"q": "A line has y-intercept −3 and goes through (2, 5). Find its gradient.", "a": "4: up 8 while across 2"}]},
    "graph": {"tier": "yellow", **cg(G6, G6, lines=[LN4(m=0.5, c=-2)], pts=[pt(0, -2, lab=False), pt(2, -1, lab=False), pt(4, 0, lab=False)])}},
   "hinge": {"q": "Line L is y = 5 − 2x. Which statement is true?", "opts": ["Gradient −2, crosses the y-axis at (0, 5)", "Gradient 5, y-intercept −2", "Gradient 2, crosses the y-axis at (0, 5)", "Gradient −2, crosses at (5, 0)"], "ans": "A", "fs": "22",
    "why": ["✓ m is the coefficient of x; c is the number on its own", "That reads the numbers in order", "The sign of the x-term was dropped", "The y-intercept is written the wrong way round"], "notes": "Reteach if more than a quarter miss it: rewrite as y = −2x + 5 and circle the x-term."}},
  {"short": "Drawing a line", "title": "Drawing a line from its equation", "los": "Objective 2", "sectionAnim": "draw",
   "concept": {"title": "Start at c, step with m",
    "points": ["y = 2x − 1: plot the y-intercept (0, −1).",
               "Gradient 2: go 1 across and 2 up. Plot the point. Repeat.",
               "Join the points with a ruler and extend the line to the edge of the grid."],
    "key": "Plot c on the y-axis, then step with m: 1 across, m up (down if m is negative)",
    "graph": LINET(2, -1, [TRI(0, -1, 1, 1), TRI(1, 1, 2, 3)], xs=(0, 1, 2), labels=False),
    "notes": "Model the staircase on the board: always plot c first, then count squares. Ask: what would 'down' look like?"},
   "pairs": [
    {"change": "a positive gradient.",
     "method": {"title": "Draw a line from y = mx + c", "steps": [["Plot the y-intercept (0, c).", "y = 2x + 1: plot (0, 1)"], ["Step with the gradient: 1 across, m up.", "(1, 3), then (2, 5)"], ["Step backwards too: 1 left, m down.", "(−1, −1)"], ["Join with a ruler across the whole grid.", "a straight line"]]},
     "ido": {"q": "Draw y = 2x + 1.", "steps": ["Plot (0, 1)", "1 across, 2 up: (1, 3), (2, 5)", "Back: (−1, −1); join with a ruler"], "graph": LINET(2, 1, [TRI(0, 1, 1, 3), TRI(1, 3, 2, 5)], xs=(-1, 0, 1, 2), labels=False)},
     "wedo": {"q": "Draw y = 3x − 4.", "steps": ["Plot (0, −4)", "1 across, 3 up: (1, −1), (2, 2)", "Join with a ruler"]}},
    {"change": "a negative gradient.",
     "method": {"title": "Negative gradients go down", "steps": [["Plot the y-intercept.", "y = −x + 3: plot (0, 3)"], ["m = −1: 1 across, 1 down.", "(1, 2), (2, 1), (3, 0)"], ["Check: a negative gradient goes down from left to right.", "the line falls ✓"]]},
     "ido": {"q": "Draw y = −x + 3.", "steps": ["Plot (0, 3)", "1 across, 1 down: (1, 2), (2, 1)", "Join with a ruler"], "graph": LINE(-1, 3, xs=(0, 1, 2, 3), labels=False)},
     "wedo": {"q": "Draw y = −2x + 4.", "steps": ["Plot (0, 4)", "1 across, 2 down: (1, 2), (2, 0)", "Join with a ruler"]}},
    {"change": "a fraction gradient.",
     "method": {"title": "Fraction gradients", "steps": [["Plot the y-intercept.", "y = ½x − 2: plot (0, −2)"], ["Read the fraction as up over across.", "½: 2 across, 1 up"], ["Step and plot, then join with a ruler.", "(2, −1), (4, 0)"]]},
     "ido": {"q": "Draw y = ½x − 2.", "steps": ["Plot (0, −2)", "2 across, 1 up: (2, −1), (4, 0)", "Join with a ruler"], "graph": LINET(0.5, -2, [TRI(0, -2, 2, -1), TRI(2, -1, 4, 0)], xs=(0, 2, 4), labels=False)},
     "wedo": {"q": "Draw y = −⅔x + 3.", "steps": ["Plot (0, 3)", "3 across, 2 down: (3, 1)", "Join with a ruler"]}}],
   "cloze": {"text": "To draw y = mx + c, first plot the {y-intercept} at (0, c). Then use the {gradient}: go {1} across and m up. If m is {negative}, go down instead. Plot a few points and join them with a {ruler}, right across the grid.",
             "extra": ["x-intercept", "2", "positive"]},
   "mcqs": [
    {"q": "Where should you start when you draw y = 3x − 2?", "opts": ["(0, −2)", "(0, 3)", "(−2, 0)", "(3, 0)"], "ans": "A",
     "why": ["✓ the y-intercept (0, c)", "That uses m, not c", "The coordinates are the wrong way round", "That puts m on the x-axis"], "notes": "B starts at m; C writes (c, 0); D mixes both."},
    {"q": "Which graph shows y = −x + 2?", "graphs": [{"lines": [{"m": -1, "c": 2}]}, {"lines": [{"m": 1, "c": 2}]}, {"lines": [{"m": -1, "c": -2}]}, {"lines": [{"m": 2, "c": -1}]}], "ans": "A",
     "why": ["✓ crosses at (0, 2), 1 down for each 1 across", "It goes up: the sign was ignored", "Wrong y-intercept", "m and c swapped"], "notes": "B ignores the sign; C uses −2 for c; D swaps m and c."}],
   "miscons": [
    {"who": "Mia", "task": "Draw y = −2x + 1.", "graph": cg(G6, G6, lines=[LN4(m=2, c=1, label="Mia's line", lx=2.4, ly=3.4)], pts=[pt(0, 1, lab=False), pt(1, 3, lab=False), pt(2, 5, lab=False)]),
     "lines": ["Start at the y-intercept: (0, 1)", "Gradient −2: go 1 across and 2 up", "Plot (1, 3) and (2, 5)", "Join with a ruler"], "wrong": 1,
     "why": "A negative gradient goes down. Lines 3 and 4 follow from this.",
     "fix": ["1 across, 2 down: plot (1, −1) and (2, −3)", "Join with a ruler: the line falls"], "notes": "Ask: should y = −2x + 1 go up or down from left to right? Check one point by substitution: x = 1 gives y = −1."}],
   "activity": {"title": "Drawing a line", "mins": 7,
    "tiers": {"green": [
       {"q": "y = 2x + 1. Where does the line cross the y-axis?", "a": "(0, 1)"},
       {"q": "y = 3x − 2. Start at (0, −2). Go 1 across and 3 up. Which point do you reach?", "a": "(1, 1)"},
       {"q": "y = −x + 4. Start at (0, 4). Go 1 across and 1 down. Which point do you reach?", "a": "(1, 3)"},
       {"q": "y = 4x − 3. Find y when x = 1.", "a": "1"},
       {"q": "Draw y = 2x − 3.", "a": "Start at (0, −3), then 1 across, 2 up: (1, −1), (2, 1)"}],
     "yellow": [
       {"q": "Draw y = 3x − 1. Write three points you plotted.", "a": "e.g. (0, −1), (1, 2), (2, 5)"},
       {"q": "Draw y = −2x + 3. Write three points you plotted.", "a": "e.g. (0, 3), (1, 1), (2, −1)"},
       {"q": "Draw y = ½x − 2. Write three points you plotted.", "a": "e.g. (0, −2), (2, −1), (4, 0)"},
       {"q": "Which pair of points is on y = −x + 2: (0, 2) and (1, 1), or (0, 2) and (1, 3)?", "a": "(0, 2) and (1, 1)"},
       {"q": "A line starts at (0, −1) and goes 2 across and 1 up each step. Write its gradient and y-intercept.", "a": "m = ½, c = −1"}],
     "red": [
       {"q": "Sam was asked to draw y = −½x + 2. Sam's line goes through (0, 2) and (1, 0). What gradient did Sam use?", "a": "−2: for −½ go 2 across and 1 down, to (2, 1)"},
       {"q": "Without drawing, does y = −3x + 7 pass through (2, 1)?", "a": "Yes: −3 × 2 + 7 = 1"},
       {"q": "The lines y = x + 2 and y = −x + 2 are drawn on the same grid. Where do they meet?", "a": "(0, 2): they have the same y-intercept"},
       {"q": "Draw y = −⅔x + 3. Write the point on it where x = 3.", "a": "(3, 1)"},
       {"q": "The line y = mx + 4 crosses the x-axis at (2, 0). Find m.", "a": "−2: down 4 while across 2"}]}},
   "problem": {"title": "The missing corner",
    "context": "The sketch shows the line y = −½x + 4. It meets the y-axis at A and the x-axis at B. O is the origin. The sketch has no scale, so you can't measure from it.",
    "question": "(a) Work out the area of triangle OAB. (b) Another line y = mx + 4 makes a triangle with the axes that has double the area. Find a negative value of m that works.",
    "think": ["Which corner can you read straight from the equation?", "How far is it from A down to the x-axis? How could the gradient tell you how far across that takes you?", "If the height stays the same, what has to happen to the base to double the area?"],
    "graph": cg((-2, 10, 1), (-2, 6, 1), sketch=True, lines=[LN4(m=-0.5, c=4)], pts=[P(0, 4, label="A", color="accent3"), P(8, 0, label="B", color="accent3", left=True), P(0, 0, label="O", color="accent2", left=True)]),
    "answer": ["A = (0, 4): that's c, so the height of the triangle is 4.", "Gradient −½: down 1 for every 2 across. To come down 4 you go 8 across, so B = (8, 0).", "(a) Area = ½ × 8 × 4 = 16.", "(b) Double the area is 32. The height is still 4, so the base must be 16: B moves to (16, 0).", "Down 4 over 16 across, so m = −¼. (m = ¼ also works: the line goes left to (−16, 0).)"],
    "notes": "The equation gives A straight away; the gradient gives B."},
   "hinge": {"q": "Which two points are both on y = −2x + 3?", "opts": ["(0, 3) and (1, 1)", "(0, 3) and (1, 5)", "(3, 0) and (1, 1)", "(0, −2) and (1, 1)"], "ans": "A", "fs": "22",
    "why": ["✓ start at (0, 3), then 1 across, 2 down", "That went up instead of down", "The y-intercept is written as (3, 0)", "That started at m instead of c"], "notes": "Reteach if more than a quarter miss it: model the staircase again with a negative gradient."}}],
 "tiered": {
  "bronze": [
   item("LO1", "Write m and c for y = 5x + 2.", "m = 5, c = 2", ["The x-term is 5x", "m = 5", "c = 2"],
        tw("Write m and c for y = x − 6.", "m = 1, c = −6", ["x means 1x", "m = 1", "c = −6"])),
   item("LO1", "Write the equation of the line with gradient 3 and y-intercept −5.", "y = 3x − 5", ["m = 3", "c = −5", "y = 3x − 5"],
        tw("Write the equation of the line with gradient −1 and y-intercept 4.", "y = −x + 4", ["m = −1", "c = 4", "y = −x + 4"])),
   item("LO1", "Write the gradient and y-intercept of the line.", "m = 2, c = 1", ["Crosses at (0, 1): c = 1", "1 across, 2 up", "m = 2"],
        tw("Write the gradient and y-intercept of the line.", "m = −3, c = 2", ["Crosses at (0, 2): c = 2", "1 across, 3 down", "m = −3"], graph=LINE(-3, 2, xs=(0, 1))),
        graph=LINE(2, 1, xs=(0, 1))),
   item("LO2", "Draw y = 2x − 1.", "Through (0, −1), (1, 1) and (2, 3)", ["Plot (0, −1)", "1 across, 2 up", "Join with a ruler"],
        tw("Draw y = 3x + 1.", "Through (0, 1), (1, 4) and (−1, −2)", ["Plot (0, 1)", "1 across, 3 up", "Join with a ruler"])),
   item("LO2", "Draw y = −x + 4.", "Through (0, 4), (1, 3) and (4, 0)", ["Plot (0, 4)", "1 across, 1 down", "Join with a ruler"],
        tw("Draw y = −2x + 2.", "Through (0, 2), (1, 0) and (2, −2)", ["Plot (0, 2)", "1 across, 2 down", "Join with a ruler"]))],
  "silver": [
   item("LO1", "Write m and c for y = 6 − 2x.", "m = −2, c = 6", ["The x-term is −2x", "m = −2", "c = 6"],
        tw("Write m and c for y = −3 + ½x.", "m = ½, c = −3", ["The x-term is ½x", "m = ½", "c = −3"])),
   item("LO1", "Write the equation of the line.", "y = −2x − 1", ["c = −1", "1 across, 2 down: m = −2", "y = −2x − 1"],
        tw("Write the equation of the line.", "y = ⅓x + 2", ["c = 2", "3 across, 1 up: m = ⅓", "y = ⅓x + 2"], graph=LINE(1 / 3, 2, xs=(0, 3))),
        graph=LINE(-2, -1, xs=(0, 1))),
   item("LO1", "Which is steeper: y = 4 − 5x or y = 3x + 10?", "y = 4 − 5x: 5 is bigger than 3 (the sign only gives the direction)", ["Gradients −5 and 3", "Ignore the signs: 5 and 3", "y = 4 − 5x"],
        tw("Which is steeper: y = 2x + 7 or y = 1 − 6x?", "y = 1 − 6x: 6 is bigger than 2", ["Gradients 2 and −6", "Ignore the signs", "y = 1 − 6x"])),
   item("LO2", "Draw y = ⅓x + 1.", "Through (0, 1), (3, 2) and (−3, 0)", ["Plot (0, 1)", "3 across, 1 up", "Join with a ruler"],
        tw("Draw y = −½x + 3.", "Through (0, 3), (2, 2) and (4, 1)", ["Plot (0, 3)", "2 across, 1 down", "Join with a ruler"])),
   item("LO2", "Draw y = 3x + 2 and y = −3x + 2 on the same grid. What do you notice?", "Both cross the y-axis at (0, 2); each is a reflection of the other in the y-axis", ["Both start at (0, 2)", "Gradients 3 and −3", "Mirror images"],
        tw("Draw y = x + 1 and y = x − 3 on the same grid. What do you notice?", "They are parallel: both have gradient 1, crossing the y-axis 4 apart", ["Gradients 1 and 1", "Intercepts 1 and −3", "Parallel"]))],
  "gold": [
   item("LO1", "A line has y-intercept 3 and passes through (2, 7). Find its equation.", "y = 2x + 3", ["c = 3", "Up 4 while across 2: m = 2", "y = 2x + 3"],
        tw("A line has y-intercept 1 and passes through (2, 9). Find its equation.", "y = 4x + 1", ["c = 1", "Up 8 while across 2: m = 4", "y = 4x + 1"])),
   item("LO1", "Jo says y = 2x is not in the form y = mx + c. Is she right?", "No: c = 0, so the line passes through the origin", ["y = 2x + 0", "m = 2, c = 0", "It goes through (0, 0)"],
        tw("Ali says y = 5 is not in the form y = mx + c. Is he right?", "No: m = 0 and c = 5, a horizontal line", ["y = 0x + 5", "m = 0, c = 5", "Horizontal"])),
   item("LO1", "Write the equation of a line steeper than y = 2x + 1 that crosses the y-axis at the same point.", "Any y = mx + 1 with m > 2 or m < −2, e.g. y = 3x + 1", ["Same c: 1", "Steeper: bigger m, ignoring the sign", "e.g. y = 3x + 1"],
        tw("Write the equation of a line parallel to y = −x + 5 that crosses the y-axis below the origin.", "Any y = −x + c with c < 0, e.g. y = −x − 2", ["Same m: −1", "c below 0", "e.g. y = −x − 2"])),
   item("LO2", "Draw y = −¾x + 2. Which grid point does it reach first to the right of the y-axis?", "(4, −1)", ["Plot (0, 2)", "4 across, 3 down", "(4, −1)"],
        tw("Draw y = ⅖x − 1. Which grid point does it reach first to the right of the y-axis?", "(5, 1)", ["Plot (0, −1)", "5 across, 2 up", "(5, 1)"])),
   item("LO2", "The line y = 2x + c passes through (1, 5). Find c, then draw the line.", "c = 3, so y = 2x + 3", ["5 = 2 × 1 + c", "c = 3", "Plot (0, 3), then 1 across, 2 up"],
        tw("The line y = −2x + c passes through (2, 1). Find c, then draw the line.", "c = 5, so y = −2x + 5", ["1 = −4 + c", "c = 5", "Plot (0, 5), then 1 across, 2 down"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Write the gradient and y-intercept of y = 7 − 3x.", "a": "Gradient −3, y-intercept 7"},
           {"q": "Draw y = −2x + 3. Write the value of y when x = 0, x = 1 and x = 2.", "a": "y = 3, 1 and −1: start at (0, 3), then 1 across, 2 down"}],
 "exitB": [{"q": "Write the gradient and y-intercept of y = 4 − 5x.", "a": "Gradient −5, y-intercept 4"},
           {"q": "Draw y = ½x − 1. Write the value of y when x = 0, x = 2 and x = 4.", "a": "y = −1, 0 and 1: start at (0, −1), then 2 across, 1 up"}],
 "plenary": {"q": "Three lines all have c = 1 but different gradients. What do they have in common on a graph? What would three lines with the same m but different c have in common?",
   "follow": "Next lesson: the equation of a line (3), with horizontal and vertical lines and real-life graphs.",
   "graph": cg(G6, G6, lines=[LN4(m=2, c=1), LN4(m=-1, c=1, color="accent1"), LN4(m=0.5, c=1, color="accent2")], pts=[CPT(1, "accent3")]),
   "notes": "Same c: they all cross the y-axis at (0, 1). Same m: they are parallel (U4-L9)."},
}
save(Ld, "u4-l10")
