# Builds u4-l8.json: Year 8 Unit 4 Lesson 8, Equation of a line (1) (points that fit an equation; the gradient from a graph, and matching a line to its equation)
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
def on(m, c, p): return m * p[0] + c == p[1]                       # does p lie on y = mx + c?
def grad(p, q): return F(q[1] - p[1], q[0] - p[0])
def fits(m, c, *P): return all(on(m, c, p) for p in P)
assert grad((1, 3), (4, 15)) == 4 and 3 * 5 + 4 == 19 and 2 * -3 - 7 == -13                                                                      # Do Now
# cycle 1
assert on(2, 1, (0, 1)) and on(2, 1, (1, 3)) and on(2, 1, (2, 5)) and not on(2, 1, (3, 4))                                                       # concept
assert on(2, -1, (3, 5)) and not on(3, -4, (2, 1)) and 3 * 2 - 4 == 2 and 3 * 4 - 2 == 10 and (9 - 3) / 2 == 3
assert not on(1, 2, (2, 5)) and on(3, -1, (2, 5)) and not on(2, 5, (-1, 4)) and on(-1, 3, (-1, 4))
assert on(2, -3, (4, 5)) and not on(2, -3, (5, 4)) and not on(2, -3, (2, 0)) and not on(2, -3, (0, 3))                                          # mcq 1
assert (11 + 1) / 4 == 3 and 4 * 11 - 1 == 43 and (11 - 1) / 4 == 2.5
assert on(2, -7, (5, 3)) and 2 * 3 - 7 == -1                                                                                                       # misconception 1
assert on(3, 1, (2, 7)) and not on(2, -1, (4, 6)) and 2 * 4 - 1 == 7 and 4 * 3 - 5 == 7 and 10 - 5 == 5 and on(1, 4, (2, 6)) and not on(1, 4, (6, 2))   # activity green
assert on(2, -1, (-2, -5)) and not on(-1, 5, (-3, 2)) and 5 + 3 == 8 and (11 - 2) / 3 == 3 and (-7 + 1) / 2 == -3 and not on(1, 2, (3, 4)) and on(2, -2, (3, 4))   # yellow
assert (9 - 3) / 2 == 3 and 3 * 4 - 8 == 4 and (5 - 1) / 2 == 2 and 4 - 3 == 1 and on(2, -1, (3, 5)) and on(1, 2, (3, 5))                       # red
assert not on(3, -2, (2, 3)) and on(3, -2, (0, -2)) and on(3, -2, (1, 1)) and on(3, -2, (3, 7))                                                   # hinge 1
# cycle 2
assert grad((1, 1), (3, 5)) == 2 and fits(2, -1, (1, 1), (3, 5))                                                                                   # concept
assert grad((0, 2), (4, 0)) == F(-1, 2)
assert fits(3, -2, (1, 1), (2, 4)) and not on(3, 1, (1, 1)) and on(2, -1, (1, 1))
assert fits(-2, 4, (1, 2), (3, -2)) and not on(-2, 1, (1, 2))
assert on(2, 1, (0, 1)) and not on(2, 1, (2, 4)) and grad((0, 1), (2, 4)) == F(3, 2)
assert fits(-1, 4, (1, 3), (4, 0))
assert grad((0, 1), (2, 7)) == 3 and fits(3, 1, (0, 1), (2, 7)) and not on(3, 7, (0, 1)) and not on(1, 1, (2, 7)) and not on(7, 1, (2, 7))          # mcq 2
assert on(2, 3, (1, 5)) and on(3, 2, (1, 5)) and not on(2, 5, (1, 5)) and not on(2, -3, (1, 5))
assert on(3, -1, (1, 2)) and not on(3, -1, (3, 4)) and 3 * 3 - 1 == 8 and grad((1, 2), (3, 4)) == 1                                                 # misconception 2
assert grad((1, 1), (2, 4)) == 3 and on(4, 1, (2, 9)) and on(2, 4, (1, 6)) and not on(2, 6, (1, 6)) and fits(2, 1, (0, 1), (2, 5))                  # activity green
assert grad((1, 4), (3, 10)) == 3 and fits(3, 1, (1, 4), (3, 10)) and on(2, 2, (1, 4)) and not on(2, 2, (3, 10)) and not on(3, 4, (1, 4))           # yellow
assert on(3, -1, (1, 2)) and not on(3, -1, (2, 4)) and on(-1, 5, (2, 3)) and not on(-1, 3, (2, 3)) and on(1, 1, (2, 3))
assert grad((0, 1), (2, 7)) == 3 and 7 + 2 * 3 == 13
assert 5 - 3 * 2 == -1 and 4 - 2 * 3 == -2 and (-5 - 3) / 2 == -4 and on(-2, 7, (1, 5))                                                          # red
assert all(2 * x + 1 != 2 * x + 4 for x in range(-50, 50))
# problem: the bike hire
assert (23 - 14) / (5 - 2) == 3 and fits(3, 8, (2, 14), (5, 23)) and on(5, 4, (2, 14)) and not on(5, 4, (5, 23)) and not on(3, 14, (2, 14))
assert 3 * 7 + 8 == 29 and (18.5 - 8) / 3 == 3.5
assert fits(2, 1, (1, 3), (3, 7)) and not on(2, 3, (1, 3)) and on(4, -1, (1, 3)) and not on(4, -1, (3, 7)) and on(1, 2, (1, 3)) and not on(1, 2, (3, 7))   # hinge 2
# practice
assert on(4, -1, (3, 11)) and not on(3, -2, (2, 5)) and 2 * 5 + 3 == 13 and 20 - 12 == 8 and on(1, -3, (5, 2)) and not on(1, -3, (2, 5)) and on(2, 0, (3, 6))
assert (13 - 4) / 3 == 3 and (-1 - 5) / 2 == -3 and on(-2, 3, (-2, 7)) and not on(2, -1, (-3, -8))
assert on(2, -1, (1, 1)) and not on(2, -1, (3, 4)) and fits(3, 2, (0, 2), (2, 8))
assert grad((2, 1), (4, 7)) == 3 and fits(3, -5, (2, 1), (4, 7)) and on(2, -3, (2, 1)) and not on(2, -3, (4, 7))
assert grad((1, 6), (3, 2)) == -2 and fits(-2, 8, (1, 6), (3, 2)) and not on(-2, 6, (1, 6)) and not on(-1, 8, (3, 2))
assert on(3, 1, (1, 4)) and on(3, 1, (2, 7)) and not on(3, 1, (3, 9)) and on(-2, 5, (0, 5)) and on(-2, 5, (2, 1)) and not on(-2, 5, (4, -2))
assert (13 - 1) / 3 == 4 and (-8 + 2) / 2 == -3 and on(3, -1, (2, 5)) and on(-2, 6, (1, 4)) and 2 * 5 == 5 + 5 and 3 == 4 * 3 - 9
assert fits(-3, 36, (2, 30), (6, 18)) and on(3, 1, (3, 10)) and not on(3, 1, (6, 16)) and 3 * 6 + 1 == 19
# exit
assert not on(3, -2, (4, 9)) and fits(4, -1, (1, 3), (3, 11)) and not on(4, 3, (1, 3)) and (17 - 2) / 5 == 3 and on(2, 3, (1, 5)) and not on(2, 3, (4, 10))

G6 = (-6, 6, 1)
def nf(v): return int(v) if float(v).is_integer() else v
def pt(x, y, lab=True, color="accent2", left=None): x, y = nf(x), nf(y); return P(x, y, label=(f"({x}, {y})".replace("-", "−") if lab else None), color=color, left=(x > 2) if left is None else left)
def LINE(k, c, xs=(), labels=True): return cg(G6, G6, pts=[pt(x, k * x + c, labels) for x in xs], lines=[LN4(m=k, c=c)])
def TRI(x1, y1, x2, y2):
    return {"x1": x1, "y1": y1, "x2": x2, "y2": y2, "color": "accent1", "runL": f"+{x2 - x1}", "riseL": f"+{y2 - y1}" if y2 >= y1 else f"−{y1 - y2}"}
def LINET(k, c, tris, xs=(), labels=True): g = LINE(k, c, xs, labels); g["tris"] = tris; return g

Ld = {
 "id": "U4-L8", "unit": "Year 8 · Linear graphs", "title": "Equation of a line (1)",
 "objectives": [
  {"n": "1", "short": "Points and the equation", "head": "The equation of a line: the points that fit it",
   "text": "I can check whether a point lies on a line by substituting into its equation, and find a missing coordinate.",
   "pos": "Understand a line graph has a unique equation which describes it; be able to determine whether a pair of coordinates satisfy a linear equation", "cycle": "Part 1"},
  {"n": "2", "short": "The gradient and the equation", "head": "The gradient from a graph, and matching a line to its equation",
   "text": "I can find the gradient of a line from its graph, and use it with a point on the line to match the line to its equation.",
   "pos": "Be able to identify the gradient of a graph from its graph; understand a line graph has a unique equation which describes it", "cycle": "Part 2"}],
 "timing": TIMING("the equation of a line: the points that fit it", "the gradient from a graph, and matching a line to its equation"), "pace": PACE,
 "resources": "Mini whiteboards. Squared paper or printed grids, rulers. Exit ticket B slips.",
 "prereq": [
  {"title": "Substitution", "remind": "Put the number in place of the letter, then work it out.", "eg": "x = 3: 2x − 1 = 2 × 3 − 1 = 5"},
  {"title": "Coordinates", "remind": "(x, y): the x-coordinate comes first, then the y-coordinate.", "eg": "(4, 1): x = 4 and y = 1"},
  {"title": "Gradient", "remind": "Gradient = change in y ÷ change in x. It is the coefficient of x in the equation.", "eg": "y = 3x − 2 has gradient 3"}],
 "explore": {"title": "the equation matcher",
  "intro": "A guided investigation, then free play. Choose the equation of a line, or click points that fit an equation, then see why.",
  "prompts": ["How can you tell whether a point is on a line without drawing it?", "Two different equations go through the same point. Are they the same line?", "Why is one point not enough to check an equation?", "How many points do you need to fix a straight line?"]},
 "keywords": [KW["substitute"], KW["lies on"], KW["unique"], KW["term"], KW["variable"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U4 L7 Gradient", "q": "Find the gradient of the line through (1, 3) and (4, 15).", "a": "4"},
  {"tag": "LAST WEEK · Y8 U4 L2 Coordinate grid geometry", "q": "What is the equation of the horizontal line through (5, −2)?", "a": "y = −2"},
  {"tag": "LAST MONTH · Y8 U2 L6 Solving further linear equations", "q": "Solve 3x + 4 = 19.", "a": "x = 5"},
  {"tag": "LAST YEAR · Y7 U6 L1 Algebraic expressions", "q": "Work out 2x − 7 when x = −3.", "a": "−13"}],
 "cycles": [
  {"short": "Points and the equation", "title": "The equation of a line: the points that fit it", "los": "Objective 1", "sectionAnim": "fit",
   "concept": {"title": "The equation is a rule for every point",
    "points": ["The equation of a line is the rule that every point on it obeys: y = 2x + 1 means y is double x, add 1.",
               "To check whether a point lies on a line, substitute its x-coordinate into the equation. If you get its y-coordinate, the point lies on the line.",
               "A straight line has a unique equation: a different equation gives a different line."],
    "key": "A point lies on a line when its coordinates fit the equation",
    "graph": cg(G6, G6, lines=[LN4(m=2, c=1)], pts=[pt(0, 1, left=False), pt(1, 3, left=False), pt(2, 5, left=False), P(3, 4, label="(3, 4)", color="accent1")]),
    "notes": "(2, 5) lies on y = 2x + 1 because 2 × 2 + 1 = 5. (3, 4) doesn't: 2 × 3 + 1 = 7, not 4."},
   "pairs": [
    {"change": "a point on the line.",
     "method": {"title": "Does a point lie on a line?", "steps": [["Substitute the x-coordinate.", "x = 3: 2 × 3 − 1"], ["Work out y.", "y = 5"], ["Compare it with the y-coordinate.", "5 = 5: it lies on the line"]]},
     "ido": {"q": "Does (3, 5) lie on y = 2x − 1?", "steps": ["x = 3: y = 2 × 3 − 1", "y = 5", "Yes: (3, 5) lies on the line"], "graph": LINE(2, -1, xs=(3,))},
     "wedo": {"q": "Does (2, 1) lie on y = 3x − 4?", "steps": ["x = 2: y = 3 × 2 − 4", "y = 2", "No: 2 is not 1"]}},
    {"change": "a missing coordinate.",
     "method": {"title": "Find a missing coordinate", "steps": [["Substitute the coordinate you know.", "x = 4"], ["Work out the other one.", "b = 3 × 4 − 2 = 10"], ["Write the point.", "(4, 10)"]]},
     "ido": {"q": "(4, b) lies on y = 3x − 2. Find b.", "steps": ["x = 4", "b = 3 × 4 − 2", "b = 10"]},
     "wedo": {"q": "(a, 9) lies on y = 2x + 3. Find a.", "steps": ["y = 9: 2a + 3 = 9", "2a = 6", "a = 3"]}},
    {"change": "which line.",
     "method": {"title": "Which line is the point on?", "steps": [["Substitute x = 2 into the first equation.", "2 + 2 = 4: no"], ["Substitute x = 2 into the second.", "3 × 2 − 1 = 5: yes"], ["The point lies on the line whose equation it fits.", "y = 3x − 1"]]},
     "ido": {"q": "Which line does (2, 5) lie on: y = x + 2 or y = 3x − 1?", "steps": ["y = x + 2: 2 + 2 = 4 ✗", "y = 3x − 1: 3 × 2 − 1 = 5 ✓", "(2, 5) lies on y = 3x − 1"],
             "graph": cg(G6, G6, lines=[LN4(m=1, c=2, label="y = x + 2", lx=-5.8, ly=-2.4), LN4(m=3, c=-1, color="accent1", label="y = 3x − 1", lx=0.3, ly=-4.6)], pts=[pt(2, 5, left=True)])},
     "wedo": {"q": "Which line does (−1, 4) lie on: y = 2x + 5 or y = 3 − x?", "steps": ["y = 2x + 5: −2 + 5 = 3 ✗", "y = 3 − x: 3 + 1 = 4 ✓", "(−1, 4) lies on y = 3 − x"]}}],
   "cloze": {"text": "To check whether a point lies on a line, {substitute} its x-coordinate into the equation. (2, 7) lies on y = 3x + 1 because 3 × 2 + 1 = {7}. A straight line has a {unique} equation.",
             "extra": ["plot", "6", "parallel"]},
   "mcqs": [
    {"q": "Which point lies on y = 2x − 3?", "opts": ["(4, 5)", "(5, 4)", "(2, 0)", "(0, 3)"], "ans": "A",
     "why": ["✓ 2 × 4 − 3 = 5", "x and y swapped: 2 × 5 − 3 = 7, not 4", "2 × 2 − 3 = 1, not 0", "2 × 0 − 3 = −3, not 3"], "notes": ""},
    {"q": "(a, 11) lies on y = 4x − 1. What is a?", "opts": ["3", "43", "2.5", "12"], "ans": "A",
     "why": ["✓ 4a − 1 = 11, so 4a = 12 and a = 3", "That puts 11 in for x: 4 × 11 − 1", "That is 10 ÷ 4: add the 1, don't take it away", "12 is 4a: divide by 4"], "notes": ""}],
   "miscons": [
    {"who": "Priya", "task": "Does (5, 3) lie on y = 2x − 7?",
     "lines": ["x = 3: 2 × 3 − 7 = −1", "−1 is not 5", "No, it doesn't lie on the line"], "wrong": 0,
     "why": "The x-coordinate comes first: in (5, 3), x = 5 and y = 3.",
     "fix": ["x = 5: 2 × 5 − 7 = 3", "3 is the y-coordinate", "Yes, (5, 3) lies on the line"], "notes": "Coordinates are (x, y): across first, then up."}],
   "activity": {"title": "Points and the equation", "mins": 7,
    "tiers": {"green": [
       {"q": "Does (2, 7) lie on y = 3x + 1?", "a": "Yes: 3 × 2 + 1 = 7"},
       {"q": "Does (4, 6) lie on y = 2x − 1?", "a": "No: 2 × 4 − 1 = 7"},
       {"q": "(3, b) lies on y = 4x − 5. Find b.", "a": "7"},
       {"q": "(5, b) lies on y = 10 − x. Find b.", "a": "5"},
       {"q": "Which point lies on y = x + 4: (6, 2) or (2, 6)?", "a": "(2, 6)"}],
     "yellow": [
       {"q": "Does (−2, −5) lie on y = 2x − 1?", "a": "Yes: 2 × (−2) − 1 = −5"},
       {"q": "Does (−3, 2) lie on y = 5 − x?", "a": "No: 5 − (−3) = 8"},
       {"q": "(a, 11) lies on y = 3x + 2. Find a.", "a": "3"},
       {"q": "(a, −7) lies on y = 2x − 1. Find a.", "a": "−3"},
       {"q": "Which line does (3, 4) lie on: y = x + 2 or y = 2x − 2?", "a": "y = 2x − 2"}],
     "red": [
       {"q": "(a, 3) lies on y = 9 − 2x. Find a.", "a": "3"},
       {"q": "(k, k) lies on y = 3x − 8. Find k.", "a": "4"},
       {"q": "(2, 5) lies on y = mx + 1. Find m.", "a": "2"},
       {"q": "(1, 4) lies on y = 3x + c. Find c.", "a": "1"},
       {"q": "Does (3, 5) lie on both y = 2x − 1 and y = x + 2?", "a": "Yes: both give 5"}]}},
   "hinge": {"q": "Which point is not on y = 3x − 2?", "opts": ["(2, 3)", "(0, −2)", "(1, 1)", "(3, 7)"], "ans": "A", "fs": "30",
    "why": ["✓ 3 × 2 − 2 = 4, not 3", "3 × 0 − 2 = −2: it lies on the line", "3 × 1 − 2 = 1: it lies on the line", "3 × 3 − 2 = 7: it lies on the line"], "notes": ""}},
  {"short": "The gradient and the equation", "title": "The gradient from a graph, and matching a line to its equation", "los": "Objective 2", "sectionAnim": "match",
   "concept": {"title": "One line, one equation",
    "points": ["Read the gradient from the graph: pick two points where the line crosses grid corners, then divide the change in y by the change in x.",
               "The gradient is the coefficient of x, so it narrows the equation down: a line with gradient 2 has 2x in its equation.",
               "Then check a point from the graph. One point fitting is not enough: two points fix a straight line."],
    "key": "Gradient from the graph, then check a point",
    "graph": LINET(2, -1, [TRI(1, 1, 3, 5)], xs=(1, 3)),
    "notes": "y = 2x − 1 and y = 2x + 3 both have gradient 2; only y = 2x − 1 goes through (1, 1) and (3, 5)."},
   "pairs": [
    {"change": "a graph.",
     "method": {"title": "Gradient from a graph", "steps": [["Pick two points on the line at grid corners.", "(1, 1) and (3, 5)"], ["Find the change in x and the change in y.", "+2 and +4"], ["Divide.", "4 ÷ 2 = 2"]]},
     "ido": {"q": "Find the gradient of the line.", "steps": ["(1, 1) and (3, 5)", "Across +2, up +4", "4 ÷ 2 = 2"], "graph": LINET(2, -1, [TRI(1, 1, 3, 5)], xs=(1, 3))},
     "wedo": {"q": "Find the gradient of the line.", "steps": ["(0, 2) and (4, 0)", "Across +4, down 2", "−2 ÷ 4 = −½"], "graph": LINE(-0.5, 2, xs=(0, 4))}},
    {"change": "the equation.",
     "method": {"title": "Match a line to its equation", "steps": [["Find the gradient from the graph.", "gradient 3"], ["Keep the equations with that coefficient of x.", "y = 3x + 1 or y = 3x − 2"], ["Check a point on the line.", "(1, 1): 3 × 1 − 2 = 1 ✓"]]},
     "ido": {"q": "Which is the equation of the line: y = 3x + 1, y = 3x − 2, y = 2x − 1 or y = −3x + 1?", "steps": ["Gradient: up 3 for each 1 across", "y = 3x + 1 or y = 3x − 2", "(1, 1): 3 × 1 − 2 = 1, so y = 3x − 2"], "graph": LINE(3, -2, xs=(1, 2))},
     "wedo": {"q": "Which is the equation of the line: y = −2x + 4, y = 2x + 4, y = −2x + 1 or y = 4 − x?", "steps": ["Gradient: down 2 for each 1 across", "y = −2x + 4 or y = −2x + 1", "(1, 2): −2 + 4 = 2, so y = −2x + 4"], "graph": LINE(-2, 4, xs=(1, 3))}},
    {"change": "two points.",
     "method": {"title": "Test an equation against a line", "steps": [["Check one point on the line.", "(0, 1): 2 × 0 + 1 = 1 ✓"], ["Check a second point.", "(2, 4): 2 × 2 + 1 = 5 ✗"], ["Both must fit.", "not the equation"]]},
     "ido": {"q": "Is y = 2x + 1 the equation of this line?", "steps": ["(0, 1): 2 × 0 + 1 = 1 ✓", "(2, 4): 2 × 2 + 1 = 5 ✗", "No: (2, 4) doesn't fit"], "graph": LINE(1.5, 1, xs=(0, 2))},
     "wedo": {"q": "Is y = 4 − x the equation of this line?", "steps": ["(1, 3): 4 − 1 = 3 ✓", "(4, 0): 4 − 4 = 0 ✓", "Yes: two points fix the line"], "graph": LINE(-1, 4, xs=(1, 4))}}],
   "cloze": {"text": "To find the gradient from a graph, divide the change in {y} by the change in x. A line with gradient −3 has −3 as the {coefficient} of x. One point fitting is not enough: check {two} points.",
             "extra": ["x", "term", "three"]},
   "mcqs": [
    {"q": "A line goes through (0, 1) and (2, 7). Which is its equation?", "opts": ["y = 3x + 1", "y = 3x + 7", "y = x + 1", "y = 7x + 1"], "ans": "A",
     "why": ["✓ gradient 6 ÷ 2 = 3, and (0, 1): 3 × 0 + 1 = 1", "(0, 1) doesn't fit: 3 × 0 + 7 = 7", "(2, 7) doesn't fit: 2 + 1 = 3", "7 is a y-value, not the gradient"], "notes": ""},
    {"q": "(1, 5) lies on a line with gradient 2. Which is its equation?", "opts": ["y = 2x + 3", "y = 3x + 2", "y = 2x + 5", "y = 2x − 3"], "ans": "A",
     "why": ["✓ gradient 2, and 2 × 1 + 3 = 5", "(1, 5) fits, but the gradient is 3", "Gradient 2, but 2 × 1 + 5 = 7, not 5", "Gradient 2, but 2 × 1 − 3 = −1, not 5"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "Is y = 3x − 1 the equation of the line through (1, 2) and (3, 4)?",
     "lines": ["(1, 2): 3 × 1 − 1 = 2 ✓", "The point fits", "So y = 3x − 1 is the equation"], "wrong": 2,
     "why": "One point fitting isn't enough: many lines go through (1, 2). The second point must fit too.",
     "fix": ["(1, 2): 3 × 1 − 1 = 2 ✓", "(3, 4): 3 × 3 − 1 = 8 ✗", "So y = 3x − 1 is not the equation"], "notes": "Two points fix a line. This line's gradient is 2 ÷ 2 = 1, not 3."}],
   "activity": {"title": "The gradient and the equation", "mins": 7,
    "tiers": {"green": [
       {"q": "Find the gradient of the line.", "a": "3"},
       {"q": "Does (2, 9) lie on y = 4x + 1?", "a": "Yes: 4 × 2 + 1 = 9"},
       {"q": "A line has gradient 5. Which could be its equation: y = 5x − 1 or y = x + 5?", "a": "y = 5x − 1"},
       {"q": "(1, 6) lies on a line with gradient 2. Which is its equation: y = 2x + 6 or y = 2x + 4?", "a": "y = 2x + 4"},
       {"q": "Is y = 2x + 1 the equation of the line through (0, 1) and (2, 5)?", "a": "Yes: both points fit"}],
     "yellow": [
       {"q": "A line goes through (1, 4) and (3, 10). Find its gradient.", "a": "3"},
       {"q": "A line goes through (1, 4) and (3, 10). Which is its equation: y = 2x + 2, y = 3x + 1 or y = 3x + 4?", "a": "y = 3x + 1"},
       {"q": "Is y = 3x − 1 the equation of the line through (1, 2) and (2, 4)?", "a": "No: (2, 4) gives 3 × 2 − 1 = 5"},
       {"q": "(2, 3) lies on a line with gradient −1. Which is its equation: y = x + 1, y = 5 − x or y = 3 − x?", "a": "y = 5 − x"},
       {"q": "(4, b) lies on the line through (0, 1) and (2, 7). Find b.", "a": "13"}],
     "red": [
       {"q": "A line has gradient 3 and goes through (2, 5). Find y when x = 0.", "a": "−1"},
       {"q": "The line y = 2x + c goes through (3, 4). Find c.", "a": "−2"},
       {"q": "The line y = mx + 3 goes through (2, −5). Find m.", "a": "−4"},
       {"q": "Write the equation of the line with gradient −2 that goes through (1, 5).", "a": "y = −2x + 7"},
       {"q": "Can a point lie on both y = 2x + 1 and y = 2x + 4?", "a": "No: for every x, the second y is 3 more"}]},
    "graph": {"tier": "green", **cg((-2, 4, 1), (-4, 5, 1), pts=[pt(1, 1, left=True), pt(2, 4, left=True)], lines=[LN4(m=3, c=-2)])}},
   "problem": {"title": "The bike hire",
    "context": "Hiring a bike costs a fixed fee plus the same amount for each hour. 2 hours cost £14. 5 hours cost £23.",
    "question": "(a) How much does each hour cost? (b) Which equation gives the cost, £y, for x hours: y = 5x + 4, y = 3x + 8 or y = 3x + 14? (c) Does a 7-hour hire cost £29? (d) A hire cost £18.50. How many hours was it?",
    "think": ["3 more hours cost £9 more.", "Check both hires in each equation.", "Substitute x = 7. For (d), solve 3x + 8 = 18.5."],
    "graph": cg((0, 8, 1), (0, 40, 5), pts=[pt(2, 14, left=True), pt(5, 23, left=True)], lines=[LN4(m=3, c=8)]),
    "answer": ["(a) £9 for 3 hours: £3 an hour (the gradient).", "(b) It is y = 3x + 8: 3 × 2 + 8 = 14 and 3 × 5 + 8 = 23. The equation y = 5x + 4 fits the 2-hour hire but not the 5-hour hire.", "(c) Yes: 3 × 7 + 8 = 29.", "(d) Solve 3x + 8 = 18.5: 3x = 10.5, so x = 3.5 hours."],
    "notes": "Both points must fit: y = 5x + 4 fits one hire only."},
   "hinge": {"q": "Which is the equation of the line through (1, 3) and (3, 7)?", "opts": ["y = 2x + 1", "y = 2x + 3", "y = 4x − 1", "y = x + 2"], "ans": "A", "fs": "30",
    "why": ["✓ gradient 4 ÷ 2 = 2, and 2 × 1 + 1 = 3", "Gradient 2, but 2 × 1 + 3 = 5, not 3", "(1, 3) fits, but 4 × 3 − 1 = 11, not 7", "(1, 3) fits, but 3 + 2 = 5, not 7"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Does (3, 11) lie on y = 4x − 1?", "Yes: 4 × 3 − 1 = 11", ["x = 3", "4 × 3 − 1 = 11", "Yes"],
        tw("Does (2, 5) lie on y = 3x − 2?", "No: 3 × 2 − 2 = 4", ["x = 2", "3 × 2 − 2 = 4", "No: 4 is not 5"])),
   item("LO1", "(5, b) lies on y = 2x + 3. Find b.", "13", ["x = 5", "2 × 5 + 3", "b = 13"],
        tw("(4, b) lies on y = 20 − 3x. Find b.", "8", ["x = 4", "20 − 3 × 4", "b = 8"])),
   item("LO2", "Find the gradient of the line.", "2", ["(0, 1) and (2, 5)", "Across 2, up 4", "4 ÷ 2 = 2"],
        tw("Find the gradient of the line.", "−3", ["(0, 2) and (1, −1)", "Across 1, down 3", "Gradient −3"], graph=LINE(-3, 2, xs=(0, 1))),
        graph=LINE(2, 1, xs=(0, 2))),
   item("LO1", "Which point lies on y = x − 3: (5, 2) or (2, 5)?", "(5, 2)", ["(5, 2): 5 − 3 = 2 ✓", "(2, 5): 2 − 3 = −1 ✗", "(5, 2)"],
        tw("Which point lies on y = 2x: (6, 3) or (3, 6)?", "(3, 6)", ["(6, 3): 12 ✗", "(3, 6): 6 ✓", "(3, 6)"])),
   item("LO2", "A line has gradient 4. Which could be its equation: y = 4x + 1 or y = x + 4?", "y = 4x + 1", ["Gradient: coefficient of x", "y = 4x + 1 has 4x", "y = 4x + 1"],
        tw("A line has gradient −1. Which could be its equation: y = x − 5 or y = 5 − x?", "y = 5 − x", ["The x term is −x", "Coefficient −1", "y = 5 − x"]))],
  "silver": [
   item("LO1", "(a, 13) lies on y = 3x + 4. Find a.", "3", ["13 = 3a + 4", "3a = 9", "a = 3"],
        tw("(a, −1) lies on y = 2x + 5. Find a.", "−3", ["−1 = 2a + 5", "2a = −6", "a = −3"])),
   item("LO1", "Does (−2, 7) lie on y = 3 − 2x?", "Yes: 3 − 2 × (−2) = 7", ["x = −2", "3 + 4 = 7", "Yes"],
        tw("Does (−3, −8) lie on y = 2x − 1?", "No: 2 × (−3) − 1 = −7", ["x = −3", "−6 − 1 = −7", "No: −7 is not −8"])),
   item("LO2", "Is y = 2x − 1 the equation of the line through (1, 1) and (3, 4)?", "No: (3, 4) gives 2 × 3 − 1 = 5", ["(1, 1): 1 ✓", "(3, 4): 5 ✗", "No"],
        tw("Is y = 3x + 2 the equation of the line through (0, 2) and (2, 8)?", "Yes: both points fit", ["(0, 2): 2 ✓", "(2, 8): 8 ✓", "Yes"])),
   item("LO2", "A line goes through (2, 1) and (4, 7). Which is its equation: y = 3x − 5, y = 3x + 1 or y = 2x − 3?", "y = 3x − 5", ["Gradient 6 ÷ 2 = 3", "(2, 1): 6 − 5 = 1 ✓", "y = 3x − 5"],
        tw("A line goes through (1, 6) and (3, 2). Which is its equation: y = −2x + 8, y = −2x + 6 or y = 8 − x?", "y = −2x + 8", ["Gradient −4 ÷ 2 = −2", "(1, 6): −2 + 8 = 6 ✓", "y = −2x + 8"])),
   item("LO1", "Which of (1, 4), (2, 7) and (3, 9) does not lie on y = 3x + 1?", "(3, 9): 3 × 3 + 1 = 10", ["(1, 4) ✓", "(2, 7) ✓", "(3, 9): 10 ✗"],
        tw("Which of (0, 5), (2, 1) and (4, −2) does not lie on y = 5 − 2x?", "(4, −2): 5 − 2 × 4 = −3", ["(0, 5) ✓", "(2, 1) ✓", "(4, −2): −3 ✗"]))],
  "gold": [
   item("LO2", "The line y = mx + 1 goes through (3, 13). Find m.", "4", ["13 = 3m + 1", "3m = 12", "m = 4"],
        tw("The line y = mx − 2 goes through (2, −8). Find m.", "−3", ["−8 = 2m − 2", "2m = −6", "m = −3"])),
   item("LO2", "Write the equation of the line with gradient 3 that goes through (2, 5).", "y = 3x − 1", ["y = 3x + c", "5 = 6 + c", "c = −1: y = 3x − 1"],
        tw("Write the equation of the line with gradient −2 that goes through (1, 4).", "y = −2x + 6", ["y = −2x + c", "4 = −2 + c", "c = 6: y = −2x + 6"])),
   item("LO1", "(k, 2k) lies on y = x + 5. Find k.", "5", ["2k = k + 5", "k = 5", "(5, 10)"],
        tw("(k, k) lies on y = 4x − 9. Find k.", "3", ["k = 4k − 9", "3k = 9", "k = 3"])),
   item("LO1", "Explain why y = 2x + 3 and y = 2x − 1 never meet.", "For every x, the first gives a y that is 4 more than the second, so no point fits both", ["Same gradient", "y-values always differ by 4", "No shared point"],
        tw("Explain why (1, 5) can't lie on both y = 3x + 2 and y = 3x + 1.", "At x = 1 they give 5 and 4: different y-values", ["3 + 2 = 5", "3 + 1 = 4", "Only one can fit"])),
   item("LO2", "A candle is 30 cm tall after 2 hours and 18 cm tall after 6 hours. Is h = 36 − 3t the equation of its height, h cm, after t hours?", "Yes: 36 − 6 = 30 and 36 − 18 = 18", ["t = 2: 30 ✓", "t = 6: 18 ✓", "Both fit: yes"],
        tw("A taxi costs £10 for 3 miles and £16 for 6 miles. Is c = 3m + 1 the equation of the cost, £c, for m miles?", "No: 6 miles would cost 3 × 6 + 1 = £19", ["m = 3: 10 ✓", "m = 6: 19 ✗", "No"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Does (4, 9) lie on y = 3x − 2?", "a": "No: 3 × 4 − 2 = 10"},
           {"q": "A line goes through (1, 3) and (3, 11). Which is its equation: y = 4x − 1 or y = 4x + 3?", "a": "y = 4x − 1: 4 × 1 − 1 = 3"}],
 "exitB": [{"q": "(a, 17) lies on y = 5x + 2. Find a.", "a": "3"},
           {"q": "Is y = 2x + 3 the equation of the line through (1, 5) and (4, 10)?", "a": "No: (4, 10) gives 2 × 4 + 3 = 11"}],
 "plenary": {"q": "How can you tell whether a point lies on a line, and how do you match a line on a graph to its equation?",
   "follow": "Next lesson: parallel and perpendicular line graphs.",
   "graph": LINET(2, -1, [TRI(1, 1, 3, 5)], xs=(1, 3)),
   "notes": "Substitute and compare; the gradient first, then check a point (two points fix a line)."},
}
save(Ld, "u4-l8")
